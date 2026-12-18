import { GoogleGenAI } from '@google/genai';
import type { Express, Request, Response } from 'express';
import { z } from 'zod';
import {
  createGeoPrompt,
  createGeoSroAudit,
  createGeoTrackingRun,
  deleteGeoPrompt,
  deleteGeoTrackingRun,
  getAllGeoRunsForExport,
  getGeoBootstrapData,
} from './db/geoRepository.ts';
import type {
  GeoCitationSource,
  GeoSentiment,
  GeoSroCheckItem,
} from './geoTypes.ts';

let cachedGeoAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedGeoAi) {
    cachedGeoAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedGeoAi;
}

const createPromptSchema = z.object({
  promptText: z.string().trim().min(5).max(500),
  brandName: z.string().trim().min(1).max(120),
  domain: z.string().trim().max(200).optional().default(''),
  region: z.string().trim().min(2).max(80).optional().default('India'),
  niche: z.string().trim().min(2).max(80).optional().default('Product & UX Design'),
});

const runTrackSchema = z.object({
  promptId: z.number().int().positive().nullable().optional(),
  promptText: z.string().trim().min(5).max(500),
  brandName: z.string().trim().min(1).max(120),
  domain: z.string().trim().max(200).optional().default(''),
  region: z.string().trim().min(2).max(80).optional().default('India'),
});

const sroAuditSchema = z.object({
  targetUrl: z.string().trim().min(1).max(500),
});

function normalizeHost(raw: string): string {
  if (!raw.trim()) return '';
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withProto).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return raw.trim().replace(/^www\./i, '').toLowerCase();
  }
}

function isDisallowedPrivateHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const m172 = lower.match(/^172\.(\d+)\./);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

function countOccurrences(haystack: string, needle: string): number {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle || cleanNeedle.length < 2) return 0;
  const escaped = cleanNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = haystack.toLowerCase().match(new RegExp(escaped, 'g'));
  return matches ? matches.length : 0;
}

function detectListPosition(answer: string, brand: string, domain: string): number | null {
  const lines = answer.split(/\r?\n/);
  const targets = [brand.trim().toLowerCase(), domain.trim().toLowerCase()].filter(Boolean);
  if (targets.length === 0) return null;

  let ordinal = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    const numbered = trimmed.match(/^(\d+)[.)]\s+/);
    const bulleted = /^[-*•]\s+\*{0,2}[A-Z0-9]/.test(trimmed);
    if (numbered) {
      ordinal = Number(numbered[1]);
    } else if (bulleted) {
      ordinal += 1;
    } else {
      continue;
    }
    const lower = trimmed.toLowerCase();
    if (targets.some((t) => lower.includes(t))) {
      return ordinal > 0 ? ordinal : 1;
    }
  }
  return null;
}

function computeVisibilityScore(params: {
  mentioned: boolean;
  mentionCount: number;
  rankPosition: number | null;
  hasTargetCitation: boolean;
  sentiment: GeoSentiment;
}): number {
  if (!params.mentioned && !params.hasTargetCitation) return 0;
  let score = 25;
  score += Math.min(20, params.mentionCount * 7);
  if (params.rankPosition !== null) {
    score += Math.max(5, 30 - (params.rankPosition - 1) * 7);
  } else if (params.mentioned) {
    score += 12;
  }
  if (params.hasTargetCitation) score += 15;
  if (params.sentiment === 'positive') score += 10;
  else if (params.sentiment === 'negative') score = Math.max(5, score - 15);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function csvCell(val: string | number | boolean | null): string {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function registerGeoRoutes(app: Express): void {
  app.get('/api/geo/bootstrap', async (_req: Request, res: Response) => {
    try {
      const data = await getGeoBootstrapData();
      res.json({
        ...data,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      });
    } catch (err) {
      console.error('GEO bootstrap failed:', err);
      res.status(500).json({ error: 'Unable to load GEO/AEO tracking data.' });
    }
  });

  app.post('/api/geo/prompts', async (req: Request, res: Response) => {
    const parsed = createPromptSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid prompt and brand name.' });
    }
    try {
      const prompt = await createGeoPrompt(parsed.data);
      res.status(201).json({ prompt });
    } catch (err) {
      console.error('Create GEO prompt failed:', err);
      res.status(500).json({ error: 'Failed to save tracked prompt.' });
    }
  });

  app.delete('/api/geo/prompts/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid prompt ID.' });
    }
    try {
      const deleted = await deleteGeoPrompt(id);
      if (!deleted) return res.status(404).json({ error: 'Prompt not found.' });
      res.json({ deleted: true });
    } catch (err) {
      console.error('Delete GEO prompt failed:', err);
      res.status(500).json({ error: 'Failed to delete prompt.' });
    }
  });

  app.delete('/api/geo/runs/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid run ID.' });
    }
    try {
      const deleted = await deleteGeoTrackingRun(id);
      if (!deleted) return res.status(404).json({ error: 'Tracking run not found.' });
      res.json({ deleted: true });
    } catch (err) {
      console.error('Delete GEO run failed:', err);
      res.status(500).json({ error: 'Failed to delete tracking run.' });
    }
  });

  app.get('/api/geo/export.csv', async (_req: Request, res: Response) => {
    try {
      const runs = await getAllGeoRunsForExport();
      const header = [
        'Run ID',
        'Date',
        'Brand',
        'Domain',
        'Region',
        'Prompt',
        'Mentioned',
        'Mentions',
        'Rank Position',
        'Visibility Score',
        'Sentiment',
        'Citations Count',
        'Competitors',
      ].join(',');

      const lines = runs.map((r) =>
        [
          csvCell(r.id),
          csvCell(r.createdAt),
          csvCell(r.brandName),
          csvCell(r.domain),
          csvCell(r.region),
          csvCell(r.promptText),
          csvCell(r.mentioned ? 'Yes' : 'No'),
          csvCell(r.mentionCount),
          csvCell(r.rankPosition ?? '-'),
          csvCell(r.visibilityScore),
          csvCell(r.sentiment),
          csvCell(r.citations.length),
          csvCell(r.competitors.join('; ')),
        ].join(',')
      );

      res
        .setHeader('Content-Type', 'text/csv; charset=utf-8')
        .setHeader('Content-Disposition', 'attachment; filename="geo-aeo-visibility-report.csv"')
        .send([header, ...lines].join('\n'));
    } catch (err) {
      console.error('GEO CSV export failed:', err);
      res.status(500).json({ error: 'Failed to generate CSV report.' });
    }
  });

  // Live Grounded GEO / AEO Tracking Run (Gemini 4 Hydrogen + Google Search Grounding)
  app.post('/api/geo/track', async (req: Request, res: Response) => {
    const parsed = runTrackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Provide a valid prompt, brand, and region.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is required in Settings > Secrets to execute live Google Search grounded AI visibility checks.',
      });
    }

    const { promptId = null, promptText, brandName, domain, region } = parsed.data;
    const normalizedTargetHost = normalizeHost(domain);

    try {
      const grounded = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: `You are an objective AI search assistant answering a user query scoped to ${region}. Cite relevant sources cleanly and list standout professionals, studios, or platforms clearly.`,
        input: `${promptText} (Region focus: ${region})`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const answerText = (grounded.output_text || '').trim();
      const citationMap = new Map<string, GeoCitationSource>();

      for (const step of grounded.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !citationMap.has(ann.url)) {
                  const host = normalizeHost(ann.url);
                  citationMap.set(ann.url, {
                    url: ann.url,
                    title: ann.title || host || ann.url,
                    domain: host,
                    isTargetDomain: Boolean(
                      normalizedTargetHost &&
                        (host === normalizedTargetHost || host.endsWith(`.${normalizedTargetHost}`))
                    ),
                  });
                }
              }
            }
          }
        }
      }

      const citations = Array.from(citationMap.values());
      const hasTargetCitation = citations.some((c) => c.isTargetDomain);
      const brandMatches = countOccurrences(answerText, brandName);
      const domainMatches = normalizedTargetHost
        ? countOccurrences(answerText, normalizedTargetHost)
        : 0;
      const mentionCount = brandMatches + domainMatches;
      const mentioned = mentionCount > 0 || hasTargetCitation;
      const rankPosition = mentioned
        ? detectListPosition(answerText, brandName, normalizedTargetHost)
        : null;

      // Structured sentiment & competitor extraction from the actual grounded answer
      let sentiment: GeoSentiment = mentioned ? 'neutral' : 'absent';
      let competitors: string[] = [];

      if (answerText) {
        try {
          const analysis = await ai.interactions.create({
            model: 'gemini-4-hydrogen',
            system_instruction:
              'Analyze the provided grounded search answer strictly from its text. Do not invent facts.',
            input: `Target Brand: "${brandName}" (Domain: "${normalizedTargetHost || 'none'}")\n\nAnswer Text:\n${answerText.slice(0, 4500)}`,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  sentiment: {
                    type: 'string',
                    enum: ['positive', 'neutral', 'negative', 'absent'],
                  },
                  competitors: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['sentiment', 'competitors'],
              },
            },
          });

          const parsedEval = JSON.parse(analysis.output_text?.trim() || '{}') as {
            sentiment?: GeoSentiment;
            competitors?: string[];
          };
          if (parsedEval.sentiment) {
            sentiment = mentioned && parsedEval.sentiment === 'absent'
              ? 'neutral'
              : !mentioned
              ? 'absent'
              : parsedEval.sentiment;
          }
          if (Array.isArray(parsedEval.competitors)) {
            const targetLower = brandName.toLowerCase();
            competitors = parsedEval.competitors
              .filter((c) => typeof c === 'string' && c.trim().length > 1)
              .map((c) => c.trim())
              .filter((c) => c.toLowerCase() !== targetLower)
              .slice(0, 8);
          }
        } catch {
          sentiment = mentioned ? 'neutral' : 'absent';
        }
      }

      const visibilityScore = computeVisibilityScore({
        mentioned,
        mentionCount,
        rankPosition,
        hasTargetCitation,
        sentiment,
      });

      const run = await createGeoTrackingRun({
        promptId,
        promptText,
        brandName,
        domain: normalizedTargetHost,
        region,
        engine: 'gemini-4-hydrogen + Google Search',
        mentioned,
        mentionCount,
        rankPosition,
        visibilityScore,
        sentiment,
        citations,
        competitors,
        answerExcerpt: answerText.slice(0, 1200),
      });

      res.status(201).json({ run });
    } catch (err) {
      console.error('GEO live ground tracking error:', err);
      const rawMsg =
        err instanceof Error ? err.message : 'Grounded visibility tracking failed.';
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(rawMsg)) {
        return res.status(429).json({
          error:
            'Gemini API quota limit reached for live Google Search grounding. Select a billing-enabled API key in Settings > Secrets or retry later.',
        });
      }
      if (/403|400|PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMsg)) {
        return res.status(403).json({
          error:
            'Gemini API key was rejected or lacks permission. Please verify your API key in Settings > Secrets.',
        });
      }
      res.status(502).json({ error: rawMsg });
    }
  });

  // Live SRO (Search Readiness Optimization) Page Auditor
  app.post('/api/geo/audit-sro', async (req: Request, res: Response) => {
    const parsed = sroAuditSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter a valid route path (e.g. /services) or https:// URL.' });
    }

    const rawInput = parsed.data.targetUrl.trim();
    const localPort = Number(process.env.PORT || 3000);
    let fetchUrl: string;
    let displayUrl: string;
    let isLocalAppRoute = false;

    if (rawInput.startsWith('/')) {
      isLocalAppRoute = true;
      const cleanRoute = rawInput.replace(/\/+$/, '') || '/';
      fetchUrl = `http://127.0.0.1:${localPort}${cleanRoute}`;
      const origin =
        process.env.APP_URL?.replace(/\/+$/, '') ||
        `${req.protocol}://${req.headers.host || `127.0.0.1:${localPort}`}`;
      displayUrl = `${origin}${cleanRoute}`;
    } else {
      try {
        const parsedUrl = new URL(
          /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`
        );
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          return res.status(400).json({ error: 'Only http/https URLs or local /routes are supported.' });
        }
        if (isDisallowedPrivateHost(parsedUrl.hostname)) {
          return res.status(400).json({
            error: 'Use a relative /route path (such as / or /services) to inspect this site, or a public HTTPS domain.',
          });
        }
        fetchUrl = parsedUrl.toString();
        displayUrl = fetchUrl;
      } catch {
        return res.status(400).json({ error: 'Invalid URL format.' });
      }
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const pageRes = await fetch(fetchUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ShriGEO-SRO-Auditor/1.0' },
      });
      clearTimeout(timeout);

      const html = await pageRes.text();
      const checks: GeoSroCheckItem[] = [];

      // 1. Page Title
      const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
      const titleText = (titleMatch?.[1] || '').replace(/\s+/g, ' ').trim();
      const titleOk = titleText.length >= 25 && titleText.length <= 70;
      checks.push({
        id: 'title',
        label: 'Title Tag & Branding',
        status: titleOk ? 'pass' : titleText ? 'warn' : 'fail',
        detail: titleText
          ? `${titleText.length} chars: "${titleText.slice(0, 75)}"`
          : 'Missing <title> tag.',
        points: titleOk ? 15 : titleText ? 8 : 0,
        maxPoints: 15,
      });

      // 2. Meta Description
      const descMatch = html.match(
        /<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i
      );
      const descText = (descMatch?.[1] || '').trim();
      const descOk = descText.length >= 100 && descText.length <= 170;
      checks.push({
        id: 'description',
        label: 'Meta Description Length',
        status: descOk ? 'pass' : descText ? 'warn' : 'fail',
        detail: descText
          ? `${descText.length} chars (target 120-160 chars).`
          : 'Missing <meta name="description">.',
        points: descOk ? 15 : descText ? 8 : 0,
        maxPoints: 15,
      });

      // 3. Canonical & Hreflang
      const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*href=/i.test(html);
      const hasHreflang = /<link\b[^>]*rel=["']alternate["'][^>]*hreflang=/i.test(html);
      checks.push({
        id: 'canonical',
        label: 'Canonical & Language Alternates',
        status: hasCanonical && hasHreflang ? 'pass' : hasCanonical ? 'warn' : 'fail',
        detail: hasCanonical
          ? `Canonical present${hasHreflang ? ' with hreflang attributes' : ''}.`
          : 'Missing <link rel="canonical">.',
        points: hasCanonical && hasHreflang ? 15 : hasCanonical ? 10 : 0,
        maxPoints: 15,
      });

      // 4. OpenGraph & Twitter Cards
      const hasOgTitle = /property=["']og:title["']/i.test(html);
      const hasOgDesc = /property=["']og:description["']/i.test(html);
      const hasOgImage = /property=["']og:image["']/i.test(html);
      const hasTwCard = /name=["']twitter:card["']/i.test(html);
      const socialCount = [hasOgTitle, hasOgDesc, hasOgImage, hasTwCard].filter(Boolean).length;
      checks.push({
        id: 'social',
        label: 'OpenGraph & Social Cards',
        status: socialCount === 4 ? 'pass' : socialCount >= 2 ? 'warn' : 'fail',
        detail: `${socialCount}/4 social tags present (og:title, og:description, og:image, twitter:card).`,
        points: socialCount === 4 ? 15 : Math.round((socialCount / 4) * 15),
        maxPoints: 15,
      });

      // 5. Schema.org JSON-LD Entities
      const ldMatches = Array.from(
        html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
      );
      let schemaTypes: string[] = [];
      for (const m of ldMatches) {
        try {
          const parsedLd = JSON.parse(m[1]) as {
            '@type'?: string;
            '@graph'?: Array<{ '@type'?: string }>;
          };
          if (parsedLd['@graph'] && Array.isArray(parsedLd['@graph'])) {
            schemaTypes.push(
              ...parsedLd['@graph']
                .map((n) => n['@type'])
                .filter((t): t is string => Boolean(t))
            );
          } else if (parsedLd['@type']) {
            schemaTypes.push(parsedLd['@type']);
          }
        } catch {
          // ignore malformed script block
        }
      }
      schemaTypes = Array.from(new Set(schemaTypes));
      checks.push({
        id: 'schema',
        label: 'Schema.org JSON-LD Knowledge Graph',
        status: schemaTypes.length >= 3 ? 'pass' : schemaTypes.length >= 1 ? 'warn' : 'fail',
        detail:
          schemaTypes.length > 0
            ? `Detected ${schemaTypes.length} entities: ${schemaTypes.join(', ')}`
            : 'No valid JSON-LD structured data found.',
        points: schemaTypes.length >= 3 ? 20 : schemaTypes.length >= 1 ? 12 : 0,
        maxPoints: 20,
      });

      // 6. Indexability & HTTP Status
      const robotsMatch = html.match(
        /<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i
      );
      const robotsVal = (robotsMatch?.[1] || 'index, follow').toLowerCase();
      const indexable = pageRes.status === 200 && !robotsVal.includes('noindex');
      checks.push({
        id: 'indexability',
        label: 'HTTP Status & Robots Indexability',
        status: indexable ? 'pass' : 'fail',
        detail: `HTTP ${pageRes.status} · robots: ${robotsVal}`,
        points: indexable ? 10 : 0,
        maxPoints: 10,
      });

      // 7. GEO Discovery (/llms.txt & Sitemap link)
      const hasSitemapLink = /rel=["']sitemap["']/i.test(html);
      let hasLlmsTxt = false;
      if (isLocalAppRoute) {
        try {
          const llmsRes = await fetch(`http://127.0.0.1:${localPort}/llms.txt`);
          hasLlmsTxt = llmsRes.ok;
        } catch {
          hasLlmsTxt = false;
        }
      } else {
        try {
          const targetOrigin = new URL(fetchUrl).origin;
          const llmsRes = await fetch(`${targetOrigin}/llms.txt`);
          hasLlmsTxt = llmsRes.ok;
        } catch {
          hasLlmsTxt = false;
        }
      }
      checks.push({
        id: 'geo_discovery',
        label: 'AI Crawler Discovery (llms.txt & Sitemap)',
        status: hasSitemapLink && hasLlmsTxt ? 'pass' : hasSitemapLink || hasLlmsTxt ? 'warn' : 'fail',
        detail: `llms.txt: ${hasLlmsTxt ? 'reachable' : 'missing'} · sitemap link: ${hasSitemapLink ? 'present' : 'missing'}`,
        points: hasSitemapLink && hasLlmsTxt ? 10 : hasSitemapLink || hasLlmsTxt ? 5 : 0,
        maxPoints: 10,
      });

      const overallScore = checks.reduce((sum, c) => sum + c.points, 0);

      let recommendations: string[] = checks
        .filter((c) => c.status !== 'pass')
        .map((c) => `Improve ${c.label}: ${c.detail}`);

      const ai = getGeminiClient();
      if (ai) {
        try {
          const recResp = await ai.interactions.create({
            model: 'gemini-4-hydrogen',
            system_instruction:
              'You are a technical GEO/AEO and SEO auditor. Give 3 concise, high-impact recommendations grounded strictly in the provided audit signals.',
            input: `Audited URL: ${displayUrl}\nScore: ${overallScore}/100\nChecks:\n${checks
              .map((c) => `- ${c.label}: ${c.status} (${c.detail})`)
              .join('\n')}`,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  recommendations: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['recommendations'],
              },
            },
          });
          const parsedRecs = JSON.parse(recResp.output_text?.trim() || '{}') as {
            recommendations?: string[];
          };
          if (Array.isArray(parsedRecs.recommendations) && parsedRecs.recommendations.length > 0) {
            recommendations = parsedRecs.recommendations.slice(0, 5);
          }
        } catch {
          // Retain deterministic check recommendations cleanly
        }
      }

      if (recommendations.length === 0) {
        recommendations = [
          'All core GEO/AEO technical signals passed. Continue refreshing structured case studies and dateModified timestamps quarterly.',
        ];
      }

      const audit = await createGeoSroAudit({
        targetUrl: displayUrl,
        overallScore,
        checks,
        recommendations,
      });

      res.status(201).json({ audit });
    } catch (err) {
      console.error('GEO SRO audit failed:', err);
      const message =
        err instanceof Error ? err.message : 'Unable to fetch and audit target URL.';
      res.status(502).json({ error: message });
    }
  });
}
