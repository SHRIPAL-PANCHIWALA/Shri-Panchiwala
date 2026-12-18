import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { geoPrompts, geoSroAudits, geoTrackingRuns } from './schema.ts';
import type {
  GeoCitationSource,
  GeoPromptRecord,
  GeoSentiment,
  GeoSroAuditRecord,
  GeoSroCheckItem,
  GeoTrackingRunRecord,
} from '../geoTypes.ts';

let geoSeeded = false;

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapPromptRow(row: typeof geoPrompts.$inferSelect): GeoPromptRecord {
  return {
    id: row.id,
    promptText: row.promptText,
    brandName: row.brandName,
    domain: row.domain,
    region: row.region,
    niche: row.niche,
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
  };
}

function mapRunRow(row: typeof geoTrackingRuns.$inferSelect): GeoTrackingRunRecord {
  return {
    id: row.id,
    promptId: row.promptId ?? null,
    promptText: row.promptText,
    brandName: row.brandName,
    domain: row.domain,
    region: row.region,
    engine: row.engine,
    mentioned: Boolean(row.mentioned),
    mentionCount: row.mentionCount,
    rankPosition: row.rankPosition ?? null,
    visibilityScore: row.visibilityScore,
    sentiment: (row.sentiment as GeoSentiment) || 'absent',
    citations: safeJson<GeoCitationSource[]>(row.citationsJson, []),
    competitors: safeJson<string[]>(row.competitorsJson, []),
    answerExcerpt: row.answerExcerpt,
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
  };
}

function mapAuditRow(row: typeof geoSroAudits.$inferSelect): GeoSroAuditRecord {
  return {
    id: row.id,
    targetUrl: row.targetUrl,
    overallScore: row.overallScore,
    checks: safeJson<GeoSroCheckItem[]>(row.checksJson, []),
    recommendations: safeJson<string[]>(row.recommendationsJson, []),
    createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
  };
}

async function ensureGeoStarterPrompts(): Promise<void> {
  if (geoSeeded) return;
  const existing = await db.select().from(geoPrompts).limit(1);
  if (existing.length === 0) {
    await db.insert(geoPrompts).values([
      {
        promptText: 'Who are notable product and UX/UI designers in Ahmedabad, Gujarat, India?',
        brandName: 'Shripal Panchiwala',
        domain: 'shri-panchiwala.vercel.app',
        region: 'India',
        niche: 'Product & UX Design',
      },
      {
        promptText: 'Best Framer developer and SaaS UX design specialist in India',
        brandName: 'Shri Design',
        domain: 'shri-panchiwala.vercel.app',
        region: 'India',
        niche: 'Framer & SaaS UX',
      },
      {
        promptText: 'Experienced fintech and AI dashboard UX designer portfolio in India',
        brandName: 'Shripal Panchiwala',
        domain: 'shri-panchiwala.vercel.app',
        region: 'India',
        niche: 'Fintech & AI UX',
      },
    ]);
  }
  geoSeeded = true;
}

export async function getGeoBootstrapData(): Promise<{
  prompts: GeoPromptRecord[];
  runs: GeoTrackingRunRecord[];
  audits: GeoSroAuditRecord[];
}> {
  await ensureGeoStarterPrompts();
  const [promptRows, runRows, auditRows] = await Promise.all([
    db.select().from(geoPrompts).orderBy(desc(geoPrompts.id)),
    db.select().from(geoTrackingRuns).orderBy(desc(geoTrackingRuns.createdAt), desc(geoTrackingRuns.id)).limit(50),
    db.select().from(geoSroAudits).orderBy(desc(geoSroAudits.createdAt), desc(geoSroAudits.id)).limit(30),
  ]);

  return {
    prompts: promptRows.map(mapPromptRow),
    runs: runRows.map(mapRunRow),
    audits: auditRows.map(mapAuditRow),
  };
}

export async function createGeoPrompt(input: {
  promptText: string;
  brandName: string;
  domain: string;
  region: string;
  niche: string;
}): Promise<GeoPromptRecord> {
  await ensureGeoStarterPrompts();
  const [created] = await db
    .insert(geoPrompts)
    .values({
      promptText: input.promptText,
      brandName: input.brandName,
      domain: input.domain,
      region: input.region,
      niche: input.niche,
    })
    .returning();
  return mapPromptRow(created);
}

export async function deleteGeoPrompt(id: number): Promise<boolean> {
  const deleted = await db.delete(geoPrompts).where(eq(geoPrompts.id, id)).returning();
  return deleted.length > 0;
}

export async function createGeoTrackingRun(input: {
  promptId: number | null;
  promptText: string;
  brandName: string;
  domain: string;
  region: string;
  engine: string;
  mentioned: boolean;
  mentionCount: number;
  rankPosition: number | null;
  visibilityScore: number;
  sentiment: GeoSentiment;
  citations: GeoCitationSource[];
  competitors: string[];
  answerExcerpt: string;
}): Promise<GeoTrackingRunRecord> {
  const [created] = await db
    .insert(geoTrackingRuns)
    .values({
      promptId: input.promptId,
      promptText: input.promptText,
      brandName: input.brandName,
      domain: input.domain,
      region: input.region,
      engine: input.engine,
      mentioned: input.mentioned,
      mentionCount: input.mentionCount,
      rankPosition: input.rankPosition,
      visibilityScore: input.visibilityScore,
      sentiment: input.sentiment,
      citationsJson: JSON.stringify(input.citations),
      competitorsJson: JSON.stringify(input.competitors),
      answerExcerpt: input.answerExcerpt,
    })
    .returning();
  return mapRunRow(created);
}

export async function deleteGeoTrackingRun(id: number): Promise<boolean> {
  const deleted = await db
    .delete(geoTrackingRuns)
    .where(eq(geoTrackingRuns.id, id))
    .returning();
  return deleted.length > 0;
}

export async function createGeoSroAudit(input: {
  targetUrl: string;
  overallScore: number;
  checks: GeoSroCheckItem[];
  recommendations: string[];
}): Promise<GeoSroAuditRecord> {
  const [created] = await db
    .insert(geoSroAudits)
    .values({
      targetUrl: input.targetUrl,
      overallScore: input.overallScore,
      checksJson: JSON.stringify(input.checks),
      recommendationsJson: JSON.stringify(input.recommendations),
    })
    .returning();
  return mapAuditRow(created);
}

export async function getAllGeoRunsForExport(): Promise<GeoTrackingRunRecord[]> {
  const rows = await db
    .select()
    .from(geoTrackingRuns)
    .orderBy(desc(geoTrackingRuns.createdAt), desc(geoTrackingRuns.id))
    .limit(200);
  return rows.map(mapRunRow);
}
