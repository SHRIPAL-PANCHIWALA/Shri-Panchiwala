import crypto from 'node:crypto';
import { desc, gte, lt } from 'drizzle-orm';
import type { Express, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from './db/index.ts';
import { ensureInitialSeedData, getPublicSiteBundle } from './db/repository.ts';
import { siteAnalyticsEvents } from './db/schema.ts';
import { requireAdmin, type AuthRequest } from './middleware/auth.ts';

const collectEventSchema = z.object({
  eventType: z.enum(['pageview', 'error']),
  path: z.string().trim().min(1).max(200),
  referrer: z.string().trim().max(400).optional().default(''),
  errorMessage: z.string().trim().max(300).optional().default(''),
});

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|lighthouse|pagespeed|headlesschrome|gtmetrix|uptime|pingdom|curl|wget/i;

function sanitizeRoutePath(raw: string): string {
  const withoutQuery = raw.split('?')[0].split('#')[0].trim();
  if (!withoutQuery.startsWith('/')) return '/';
  const cleaned = withoutQuery.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
  return cleaned.slice(0, 160);
}

function extractReferrerHost(raw: string, requestHost: string): string {
  if (!raw.trim()) return 'Direct';
  try {
    const parsed = new URL(raw);
    if (!/^https?:$/i.test(parsed.protocol)) return 'Direct';
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const selfHost = requestHost.split(':')[0].replace(/^www\./i, '').toLowerCase();
    if (!host || host === selfHost) return 'Direct';
    return host.slice(0, 100);
  } catch {
    return 'Direct';
  }
}

function parseDeviceType(ua: string): 'Desktop' | 'Mobile' | 'Tablet' {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return 'Tablet';
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
  return 'Other';
}

function readHeaderString(req: Request, name: string): string {
  const val = req.headers[name];
  if (Array.isArray(val)) return (val[0] || '').trim();
  return typeof val === 'string' ? val.trim() : '';
}

function safeCountryCode(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  return clean.length === 2 ? clean : 'Unknown';
}

function safeRegionCode(raw: string): string {
  return raw.replace(/[^A-Za-z0-9 -]/g, '').trim().slice(0, 40);
}

function computeDailyVisitorHash(ip: string, ua: string): string {
  const dayKey = new Date().toISOString().slice(0, 10);
  const salt = process.env.ANALYTICS_SALT || process.env.ADMIN_SESSION_SECRET || 'shri-analytics-salt';
  return crypto
    .createHash('sha256')
    .update(`${dayKey}|${salt}|${ip}|${ua.slice(0, 120)}`)
    .digest('hex')
    .slice(0, 24);
}

function safeErrorText(raw: string): string {
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/https?:\/\/\S+/g, '[url]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .trim()
    .slice(0, 240);
}

function parseDaysParam(raw: unknown): number {
  const num = Number(raw);
  if (num === 1 || num === 7 || num === 30 || num === 90) return num;
  return 7;
}

export function registerAnalyticsRoutes(app: Express): void {
  const collectLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many analytics events.' },
  });

  app.post('/api/analytics/collect', collectLimiter, async (req: Request, res: Response) => {
    const parsed = collectEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid analytics event.' });
    }

    const ua = readHeaderString(req, 'user-agent');
    if (BOT_UA_PATTERN.test(ua)) {
      return res.status(204).end();
    }

    const cleanPath = sanitizeRoutePath(parsed.data.path);
    // Avoid inflating public traffic counts with owner CMS pageviews
    if (
      parsed.data.eventType === 'pageview' &&
      (cleanPath === '/admin' || cleanPath === '/login' || cleanPath.startsWith('/admin/'))
    ) {
      return res.status(204).end();
    }

    const reqHost =
      readHeaderString(req, 'x-forwarded-host').split(',')[0] ||
      readHeaderString(req, 'host');
    const countryHeader =
      readHeaderString(req, 'x-vercel-ip-country') ||
      readHeaderString(req, 'cf-ipcountry');
    const regionHeader =
      readHeaderString(req, 'x-vercel-ip-country-region') ||
      readHeaderString(req, 'cf-region-code');

    const ip =
      readHeaderString(req, 'x-forwarded-for').split(',')[0].trim() ||
      req.ip ||
      'unknown';

    try {
      await ensureInitialSeedData();
      await db.insert(siteAnalyticsEvents).values({
        eventType: parsed.data.eventType,
        path: cleanPath,
        visitorHash: computeDailyVisitorHash(ip, ua),
        referrerHost: extractReferrerHost(parsed.data.referrer, reqHost),
        country: safeCountryCode(countryHeader),
        region: safeRegionCode(regionHeader),
        deviceType: parseDeviceType(ua),
        browser: parseBrowser(ua),
        errorMessage:
          parsed.data.eventType === 'error' ? safeErrorText(parsed.data.errorMessage) : '',
      });
      return res.status(204).end();
    } catch (err) {
      console.error('Analytics collect error:', err instanceof Error ? err.name : 'Error');
      return res.status(204).end();
    }
  });

  app.get('/api/admin/analytics/summary', requireAdmin, async (req: AuthRequest, res: Response) => {
    const days = parseDaysParam(req.query.days);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    try {
      await ensureInitialSeedData();
      const [rows, bundle] = await Promise.all([
        db
          .select()
          .from(siteAnalyticsEvents)
          .where(gte(siteAnalyticsEvents.createdAt, since))
          .orderBy(desc(siteAnalyticsEvents.createdAt))
          .limit(5000),
        getPublicSiteBundle().catch(() => null),
      ]);

      let totalPageviews = 0;
      let totalErrors = 0;
      const visitorSet = new Set<string>();
      const dailyMap = new Map<string, { views: number; visitors: Set<string>; errors: number }>();
      const pageMap = new Map<string, number>();
      const refMap = new Map<string, number>();
      const countryMap = new Map<string, { country: string; region: string; views: number }>();
      const deviceMap = new Map<string, number>();
      const browserMap = new Map<string, number>();
      const recentErrors: Array<{
        id: number;
        path: string;
        message: string;
        country: string;
        device: string;
        createdAt: string;
      }> = [];

      // Pre-populate daily buckets for clean chart timeline
      const bucketCount = days === 1 ? 1 : Math.min(days, 30);
      for (let i = bucketCount - 1; i >= 0; i -= 1) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        dailyMap.set(d, { views: 0, visitors: new Set<string>(), errors: 0 });
      }

      for (const row of rows) {
        const dayKey = row.createdAt
          ? row.createdAt.toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);
        if (!dailyMap.has(dayKey)) {
          dailyMap.set(dayKey, { views: 0, visitors: new Set<string>(), errors: 0 });
        }
        const day = dailyMap.get(dayKey)!;

        if (row.eventType === 'pageview') {
          totalPageviews += 1;
          day.views += 1;
          if (row.visitorHash) {
            visitorSet.add(row.visitorHash);
            day.visitors.add(row.visitorHash);
          }
          pageMap.set(row.path, (pageMap.get(row.path) ?? 0) + 1);
          const ref = row.referrerHost || 'Direct';
          refMap.set(ref, (refMap.get(ref) ?? 0) + 1);
          const cKey = `${row.country || 'Unknown'}|${row.region || ''}`;
          const existingCountry = countryMap.get(cKey);
          if (existingCountry) {
            existingCountry.views += 1;
          } else {
            countryMap.set(cKey, {
              country: row.country || 'Unknown',
              region: row.region || '',
              views: 1,
            });
          }
          deviceMap.set(row.deviceType || 'Desktop', (deviceMap.get(row.deviceType || 'Desktop') ?? 0) + 1);
          browserMap.set(row.browser || 'Other', (browserMap.get(row.browser || 'Other') ?? 0) + 1);
        } else if (row.eventType === 'error') {
          totalErrors += 1;
          day.errors += 1;
          if (recentErrors.length < 20) {
            recentErrors.push({
              id: row.id,
              path: row.path,
              message: row.errorMessage || 'Runtime error',
              country: row.country || 'Unknown',
              device: row.deviceType || 'Desktop',
              createdAt: row.createdAt ? row.createdAt.toISOString() : new Date().toISOString(),
            });
          }
        }
      }

      const toPercentList = (map: Map<string, number>, keyName: 'device' | 'browser') => {
        const total = Math.max(1, totalPageviews);
        return Array.from(map.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([label, views]) => ({
            [keyName]: label,
            views,
            percent: totalPageviews > 0 ? Math.round((views / total) * 100) : 0,
          }));
      };

      res.json({
        days,
        totalPageviews,
        uniqueVisitors: visitorSet.size,
        totalErrors,
        errorRate:
          totalPageviews + totalErrors > 0
            ? Number(((totalErrors / (totalPageviews + totalErrors)) * 100).toFixed(1))
            : 0,
        dailySeries: Array.from(dailyMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, bucket]) => ({
            date,
            views: bucket.views,
            visitors: bucket.visitors.size,
            errors: bucket.errors,
          })),
        topPages: Array.from(pageMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 12)
          .map(([path, views]) => ({ path, views })),
        topReferrers: Array.from(refMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([referrer, views]) => ({ referrer, views })),
        topCountries: Array.from(countryMap.values())
          .sort((a, b) => b.views - a.views)
          .slice(0, 12),
        devices: toPercentList(deviceMap, 'device'),
        browsers: toPercentList(browserMap, 'browser'),
        recentErrors,
        integrations: {
          gaMeasurementId: bundle?.settings.gaMeasurementId || '',
          gtmId: bundle?.settings.gtmId || '',
        },
        sampleCapped: rows.length >= 5000,
      });
    } catch (err) {
      console.error('Admin analytics summary error:', err instanceof Error ? err.name : 'Error');
      res.status(500).json({ error: 'Unable to load site analytics.' });
    }
  });

  app.delete('/api/admin/analytics/prune', requireAdmin, async (req: AuthRequest, res: Response) => {
    const days = Math.max(7, Math.min(365, Number(req.query.days) || 90));
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    try {
      await ensureInitialSeedData();
      const deleted = await db
        .delete(siteAnalyticsEvents)
        .where(lt(siteAnalyticsEvents.createdAt, cutoff))
        .returning({ id: siteAnalyticsEvents.id });
      res.json({ deletedCount: deleted.length, olderThanDays: days });
    } catch (err) {
      console.error('Admin analytics prune error:', err instanceof Error ? err.name : 'Error');
      res.status(500).json({ error: 'Unable to prune old analytics events.' });
    }
  });
}
