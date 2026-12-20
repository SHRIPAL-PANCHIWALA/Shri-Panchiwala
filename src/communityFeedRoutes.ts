import type { Express, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import {
  DEFAULT_BEHANCE_ITEMS,
  DEFAULT_DRIBBBLE_ITEMS,
  type CommunityPlatformItem,
} from './data/portfolioData.ts';
import { getPublicSiteBundle } from './db/repository.ts';
import { requireAdmin } from './middleware/auth.ts';

interface CommunityFeedCache {
  fetchedAt: number;
  behanceItems: CommunityPlatformItem[];
  dribbbleItems: CommunityPlatformItem[];
  behanceLive: boolean;
  dribbbleLive: boolean;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const SAFE_HANDLE_RE = /^[A-Za-z0-9._-]{2,64}$/;

let feedCache: CommunityFeedCache | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractBehanceUsername(urlOrHandle: string): string {
  const clean = (urlOrHandle || '').trim().replace(/^@/, '');
  if (SAFE_HANDLE_RE.test(clean)) return clean;
  try {
    const parsed = new URL(urlOrHandle);
    if (!/(^|\.)behance\.net$/i.test(parsed.hostname)) return 'shrimanojpanchiwala';
    const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return SAFE_HANDLE_RE.test(seg) ? seg : 'shrimanojpanchiwala';
  } catch {
    return 'shrimanojpanchiwala';
  }
}

function extractDribbbleUsername(urlOrHandle: string): string {
  const clean = (urlOrHandle || '').trim().replace(/^@/, '');
  if (SAFE_HANDLE_RE.test(clean)) return clean;
  try {
    const parsed = new URL(urlOrHandle);
    if (!/(^|\.)dribbble\.com$/i.test(parsed.hostname)) return 'shri2';
    const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return SAFE_HANDLE_RE.test(seg) ? seg : 'shri2';
  } catch {
    return 'shri2';
  }
}

async function fetchBehanceRssItems(username: string): Promise<CommunityPlatformItem[]> {
  const safeUser = extractBehanceUsername(username);
  const url = `https://www.behance.net/feeds/user?username=${encodeURIComponent(safeUser)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      Accept: 'application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Behance RSS returned HTTP ${res.status}`);
  }
  const xml = await res.text();
  const matches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  const items: CommunityPlatformItem[] = [];
  for (const m of matches.slice(0, 24)) {
    const block = m[1];
    const titleRaw =
      block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1] ||
      block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ||
      '';
    const linkRaw =
      block.match(/<link><!\[CDATA\[([\s\S]*?)\]\]><\/link>/)?.[1] ||
      block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ||
      '';
    const imgRaw =
      block.match(/src="([^"]+)"/)?.[1] || block.match(/src='([^']+)'/)?.[1] || '';

    const title = decodeHtmlEntities(titleRaw).trim();
    const link = decodeHtmlEntities(linkRaw).trim();
    if (!title || !/^https:\/\/www\.behance\.net\//i.test(link)) continue;

    const idMatch = link.match(/\/gallery\/(\d+)/);
    const upgradedImg = /^https:\/\/mir-s3-cdn-cf\.behance\.net\//i.test(imgRaw)
      ? imgRaw.replace('/projects/404/', '/projects/808/')
      : '';

    items.push({
      id: idMatch ? `behance-${idMatch[1]}` : `behance-${items.length + 1}`,
      title: title.slice(0, 140),
      category: 'Behance Case Study',
      url: link.slice(0, 400),
      imageUrl: upgradedImg.slice(0, 1000),
    });
  }
  return items;
}

async function fetchDribbbleProfileShots(username: string): Promise<CommunityPlatformItem[]> {
  const safeUser = extractDribbbleUsername(username);
  const url = `https://dribbble.com/${encodeURIComponent(safeUser)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Dribbble profile returned HTTP ${res.status}`);
  }
  const html = await res.text();
  const blocks = [...html.matchAll(/<li[^>]*id="screenshot-(\d+)"[\s\S]*?<\/li>/g)];
  const items: CommunityPlatformItem[] = [];
  for (const m of blocks.slice(0, 24)) {
    const id = m[1];
    const block = m[0];
    const titleRaw =
      block.match(/class="shot-title"[^>]*>([^<]+)</)?.[1] ||
      block.match(/alt="([^"]+)"/)?.[1] ||
      '';
    const href = block.match(/href="(\/shots\/[^"]+)"/)?.[1] || '';
    const imgRaw =
      block.match(/data-src="([^"]+)"/)?.[1] ||
      block.match(/src="(https:\/\/cdn\.dribbble\.com[^"]+)"/)?.[1] ||
      '';

    const title = decodeHtmlEntities(titleRaw).trim();
    if (!title || !href) continue;

    const cleanImg = decodeHtmlEntities(imgRaw)
      .replace(/resize=\d+x\d+/i, 'resize=800x600')
      .trim();

    items.push({
      id: `dribbble-${id}`,
      title: title.slice(0, 140),
      category: 'Dribbble Shot',
      url: `https://dribbble.com${href}`.slice(0, 400),
      imageUrl: /^https:\/\/cdn\.dribbble\.com\//i.test(cleanImg)
        ? cleanImg.slice(0, 1000)
        : '',
    });
  }
  return items;
}

async function resolveCommunityFeed(forceRefresh = false): Promise<CommunityFeedCache> {
  if (!forceRefresh && feedCache && Date.now() - feedCache.fetchedAt < CACHE_TTL_MS) {
    return feedCache;
  }

  let behanceUser = 'shrimanojpanchiwala';
  let dribbbleUser = 'shri2';
  try {
    const bundle = await getPublicSiteBundle();
    behanceUser = extractBehanceUsername(
      bundle.settings.behanceUrl ||
        bundle.extendedContent.figmaCommunity?.behanceHandle ||
        behanceUser
    );
    dribbbleUser = extractDribbbleUsername(
      bundle.settings.dribbbleUrl ||
        bundle.extendedContent.figmaCommunity?.dribbbleHandle ||
        dribbbleUser
    );
  } catch {
    // Use verified default handles if DB bundle read fails transiently
  }

  const [behanceRes, dribbbleRes] = await Promise.allSettled([
    fetchBehanceRssItems(behanceUser),
    fetchDribbbleProfileShots(dribbbleUser),
  ]);

  const behanceLive =
    behanceRes.status === 'fulfilled' && behanceRes.value.length > 0;
  const dribbbleLive =
    dribbbleRes.status === 'fulfilled' && dribbbleRes.value.length > 0;

  feedCache = {
    fetchedAt: Date.now(),
    behanceItems: behanceLive
      ? behanceRes.value
      : feedCache?.behanceItems?.length
        ? feedCache.behanceItems
        : DEFAULT_BEHANCE_ITEMS,
    dribbbleItems: dribbbleLive
      ? dribbbleRes.value
      : feedCache?.dribbbleItems?.length
        ? feedCache.dribbbleItems
        : DEFAULT_DRIBBBLE_ITEMS,
    behanceLive,
    dribbbleLive,
  };

  return feedCache;
}

export function registerCommunityFeedRoutes(app: Express): void {
  const publicFeedLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get('/api/public/community-feed', publicFeedLimiter, async (_req: Request, res: Response) => {
    try {
      const feed = await resolveCommunityFeed(false);
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      res.json(feed);
    } catch {
      res.json({
        fetchedAt: Date.now(),
        behanceItems: DEFAULT_BEHANCE_ITEMS,
        dribbbleItems: DEFAULT_DRIBBBLE_ITEMS,
        behanceLive: false,
        dribbbleLive: false,
      });
    }
  });

  app.post('/api/admin/community/sync', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const feed = await resolveCommunityFeed(true);
      res.json(feed);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to sync community feeds right now.',
      });
    }
  });
}
