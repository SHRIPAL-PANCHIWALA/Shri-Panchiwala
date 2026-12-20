import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Globe2,
  Monitor,
  RefreshCw,
  Trash2,
  Users,
  Eye,
  ExternalLink,
  Info,
} from 'lucide-react';

interface AnalyticsSummary {
  days: number;
  totalPageviews: number;
  uniqueVisitors: number;
  totalErrors: number;
  errorRate: number;
  dailySeries: Array<{
    date: string;
    views: number;
    visitors: number;
    errors: number;
  }>;
  topPages: Array<{ path: string; views: number }>;
  topReferrers: Array<{ referrer: string; views: number }>;
  topCountries: Array<{ country: string; region: string; views: number }>;
  devices: Array<{ device: string; views: number; percent: number }>;
  browsers: Array<{ browser: string; views: number; percent: number }>;
  recentErrors: Array<{
    id: number;
    path: string;
    message: string;
    country: string;
    device: string;
    createdAt: string;
  }>;
  integrations: {
    gaMeasurementId: string;
    gtmId: string;
  };
  sampleCapped?: boolean;
}

interface AdminAnalyticsTabProps {
  authorizedFetch: <T = any>(url: string, options?: RequestInit) => Promise<T>;
  onOpenGeoTab: () => void;
}

const RANGE_OPTIONS: Array<{ value: 1 | 7 | 30 | 90; label: string }> = [
  { value: 1, label: '24h' },
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
];

function formatDayLabel(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[1]}/${parts[2]}`;
}

function formatErrorTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function AdminAnalyticsTab({
  authorizedFetch,
  onOpenGeoTab,
}: AdminAnalyticsTabProps) {
  const [days, setDays] = useState<1 | 7 | 30 | 90>(7);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [pruning, setPruning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await authorizedFetch<AnalyticsSummary>(
        `/api/admin/analytics/summary?days=${days}`
      );
      setSummary(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [authorizedFetch, days]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handlePrune = async () => {
    setPruning(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await authorizedFetch<{ deletedCount: number; olderThanDays: number }>(
        '/api/admin/analytics/prune?days=90',
        { method: 'DELETE' }
      );
      setNotice(
        `Removed ${res.deletedCount} analytics event(s) older than ${res.olderThanDays} days.`
      );
      await loadSummary();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to prune old events.');
    } finally {
      setPruning(false);
    }
  };

  const maxDailyViews = Math.max(
    1,
    ...(summary?.dailySeries.map((d) => d.views) || [1])
  );
  const maxPageViews = Math.max(1, ...(summary?.topPages.map((p) => p.views) || [1]));
  const maxRefViews = Math.max(1, ...(summary?.topReferrers.map((r) => r.views) || [1]));
  const maxCountryViews = Math.max(1, ...(summary?.topCountries.map((c) => c.views) || [1]));

  return (
    <div className="mt-8 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-medium text-white">
            Site Analytics
          </h2>
          <p className="mt-1 text-xs text-[#9CA2AF]">
            First-party traffic, errors, countries, referrers, and devices recorded directly from your live Vercel site and preview builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#14161B] p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDays(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  days === opt.value
                    ? 'bg-[#7DE917] text-[#0B0C0F]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadSummary}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#14161B] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#7DE917]/50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onOpenGeoTab}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#7DE917]/30 bg-[#7DE917]/10 px-3.5 py-2 text-xs font-semibold text-[#7DE917] hover:bg-[#7DE917]/20 cursor-pointer"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>Open GEO &amp; AEO</span>
          </button>
        </div>
      </div>

      {/* Info Banner explaining AI Studio vs Vercel analytics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-sky-400/20 bg-sky-500/10 px-4 py-3 text-xs text-sky-100/90">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-sky-300 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Why AI Studio Analytics looks empty:</strong> AI Studio&apos;s built-in Analytics tab only tracks apps published/shared on AI Studio URLs—not external Vercel traffic. This dashboard records real visits from <span className="font-mono text-white">shri-panchiwala.vercel.app</span> directly in your PostgreSQL database (no cookies or raw IPs stored).
            {summary?.integrations.gtmId && (
              <span className="ml-1.5 text-sky-200">
                GTM active: <span className="font-mono">{summary.integrations.gtmId}</span>.
              </span>
            )}
            {summary?.integrations.gaMeasurementId && (
              <span className="ml-1.5 text-sky-200">
                GA4 active: <span className="font-mono">{summary.integrations.gaMeasurementId}</span>.
              </span>
            )}
          </p>
        </div>
        <a
          href="https://vercel.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-sky-200 hover:text-white"
        >
          <span>Vercel Dashboard</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200">
          {notice}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA2AF]">
            <span>Pageviews</span>
            <Eye className="h-4 w-4 text-[#7DE917]" />
          </div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {summary ? summary.totalPageviews.toLocaleString() : '—'}
          </div>
          <div className="mt-1 text-[11px] text-white/45">
            Last {days === 1 ? '24 hours' : `${days} days`}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA2AF]">
            <span>Unique Visitors</span>
            <Users className="h-4 w-4 text-sky-300" />
          </div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {summary ? summary.uniqueVisitors.toLocaleString() : '—'}
          </div>
          <div className="mt-1 text-[11px] text-white/45">
            Daily salted anonymous hash
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA2AF]">
            <span>Client Errors</span>
            <AlertTriangle className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {summary ? summary.totalErrors.toLocaleString() : '—'}
          </div>
          <div className="mt-1 text-[11px] text-white/45">
            {summary ? `${summary.errorRate}% of recorded events` : 'JS & promise errors'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
          <div className="flex items-center justify-between text-xs text-[#9CA2AF]">
            <span>Countries</span>
            <BarChart3 className="h-4 w-4 text-purple-300" />
          </div>
          <div className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {summary
              ? new Set(
                  summary.topCountries
                    .map((c) => c.country)
                    .filter((code) => code && code !== 'Unknown')
                ).size
              : '—'}
          </div>
          <div className="mt-1 text-[11px] text-white/45">
            Via Vercel / CDN geo headers
          </div>
        </div>
      </div>

      {/* Daily Visits Bar Chart */}
      <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              Visits Over Time
            </h3>
            <p className="text-[11px] text-[#9CA2AF]">
              Public portfolio pageviews (owner `/admin` visits are excluded).
            </p>
          </div>
          {summary?.sampleCapped && (
            <span className="text-[11px] text-amber-300">Showing latest 5,000 events</span>
          )}
        </div>

        {loading && !summary ? (
          <div className="h-44 flex items-center justify-center text-xs text-[#9CA2AF]">
            Loading analytics...
          </div>
        ) : summary && summary.dailySeries.length > 0 ? (
          <div className="flex items-end gap-1.5 h-44 pt-4">
            {summary.dailySeries.map((day) => {
              const heightPct = day.views > 0 ? Math.max(8, Math.round((day.views / maxDailyViews) * 100)) : 2;
              return (
                <div
                  key={day.date}
                  className="group flex-1 flex flex-col items-center justify-end gap-1.5 min-w-0 h-full"
                  title={`${day.date}: ${day.views} views, ${day.visitors} unique, ${day.errors} errors`}
                >
                  <span className="text-[10px] font-mono text-white/50 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {day.views}
                  </span>
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      day.views > 0
                        ? 'bg-[#7DE917]/80 group-hover:bg-[#7DE917]'
                        : 'bg-white/[0.06]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[9px] font-mono text-white/40 truncate max-w-full">
                    {formatDayLabel(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-xs text-[#9CA2AF]">
            No visits recorded yet in this range. Open your live site or wait for visitors to populate this chart.
          </div>
        )}
      </div>

      {/* Breakdowns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
          <h3 className="font-display text-sm font-semibold text-white">Top Pages</h3>
          {summary && summary.topPages.length > 0 ? (
            <div className="space-y-2.5">
              {summary.topPages.map((row) => (
                <div key={row.path} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-white/85 truncate">{row.path}</span>
                    <span className="font-mono text-[#7DE917] tabular-nums shrink-0">
                      {row.views}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-[#7DE917]/70 rounded-full"
                      style={{ width: `${Math.max(4, Math.round((row.views / maxPageViews) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA2AF]">No pageview data yet.</p>
          )}
        </div>

        {/* Referrers */}
        <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
          <h3 className="font-display text-sm font-semibold text-white">Top Referrers</h3>
          {summary && summary.topReferrers.length > 0 ? (
            <div className="space-y-2.5">
              {summary.topReferrers.map((row) => (
                <div key={row.referrer} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-white/85 truncate">{row.referrer}</span>
                    <span className="font-mono text-sky-300 tabular-nums shrink-0">
                      {row.views}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-sky-400/70 rounded-full"
                      style={{ width: `${Math.max(4, Math.round((row.views / maxRefViews) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA2AF]">No referrer data yet.</p>
          )}
        </div>

        {/* Countries / Regions */}
        <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
          <h3 className="font-display text-sm font-semibold text-white">Countries / Regions</h3>
          {summary && summary.topCountries.length > 0 ? (
            <div className="space-y-2.5">
              {summary.topCountries.map((row, idx) => (
                <div key={`${row.country}-${row.region}-${idx}`} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-white/85 truncate">
                      {row.country}
                      {row.region ? ` · ${row.region}` : ''}
                    </span>
                    <span className="font-mono text-purple-300 tabular-nums shrink-0">
                      {row.views}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-purple-400/70 rounded-full"
                      style={{ width: `${Math.max(4, Math.round((row.views / maxCountryViews) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA2AF]">
              Country headers populate automatically on Vercel production deployments.
            </p>
          )}
        </div>

        {/* Devices & Browsers */}
        <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Monitor className="h-4 w-4 text-[#7DE917]" />
            <h3 className="font-display text-sm font-semibold text-white">
              Devices &amp; Browsers
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                Devices
              </div>
              {summary && summary.devices.length > 0 ? (
                summary.devices.map((d) => (
                  <div key={d.device} className="flex items-center justify-between text-xs">
                    <span className="text-white/85">{d.device}</span>
                    <span className="font-mono text-white/60 tabular-nums">
                      {d.percent}% ({d.views})
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#9CA2AF]">—</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                Browsers
              </div>
              {summary && summary.browsers.length > 0 ? (
                summary.browsers.map((b) => (
                  <div key={b.browser} className="flex items-center justify-between text-xs">
                    <span className="text-white/85">{b.browser}</span>
                    <span className="font-mono text-white/60 tabular-nums">
                      {b.percent}% ({b.views})
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#9CA2AF]">—</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Errors & Maintenance */}
      <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              Recent Client Errors
            </h3>
            <p className="text-[11px] text-[#9CA2AF]">
              Runtime errors &amp; unhandled promise rejections reported safely (URLs and tokens redacted).
            </p>
          </div>
          <button
            type="button"
            disabled={pruning}
            onClick={handlePrune}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs font-medium text-white/75 hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{pruning ? 'Cleaning...' : 'Prune > 90d'}</span>
          </button>
        </div>

        {summary && summary.recentErrors.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {summary.recentErrors.map((err) => (
              <div key={err.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono text-rose-300 break-words">{err.message}</div>
                  <div className="text-[11px] text-[#9CA2AF]">
                    <span className="font-mono">{err.path}</span> · {err.device} · {err.country}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-white/45 shrink-0">
                  {formatErrorTime(err.createdAt)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#9CA2AF]">
            No client-side errors recorded in this time window.
          </p>
        )}
      </div>
    </div>
  );
}
