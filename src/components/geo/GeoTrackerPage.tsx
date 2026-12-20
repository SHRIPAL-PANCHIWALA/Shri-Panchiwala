import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  Loader2,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BorderBeam,
  NumberTicker,
  PortfolioBackdrop,
  RevealSection,
} from '../MotionWrappers';
import type {
  GeoBootstrapResponse,
  GeoPromptRecord,
  GeoSroAuditRecord,
  GeoTrackingRunRecord,
} from '../../geoTypes';

interface GeoTrackerPageProps {
  onNavigatePortfolio: () => void;
  embedded?: boolean;
}

type GeoTab = 'visibility' | 'citations' | 'sro';

const QUICK_AUDIT_ROUTES = ['/', '/about', '/work', '/services', '/blog', '/contact'];

function formatShortDate(iso: string): string {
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

export function GeoTrackerPage({
  onNavigatePortfolio,
  embedded = false,
}: GeoTrackerPageProps) {
  const [tab, setTab] = useState<GeoTab>('visibility');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [prompts, setPrompts] = useState<GeoPromptRecord[]>([]);
  const [runs, setRuns] = useState<GeoTrackingRunRecord[]>([]);
  const [audits, setAudits] = useState<GeoSroAuditRecord[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState(true);

  // Prompt composer form state
  const [brandName, setBrandName] = useState('Shripal Panchiwala');
  const [domain, setDomain] = useState('shri-panchiwala.vercel.app');
  const [region, setRegion] = useState('India');
  const [niche, setNiche] = useState('Product & UX Design');
  const [promptText, setPromptText] = useState('');
  const [savingPrompt, setSavingPrompt] = useState(false);
  const [runningPromptId, setRunningPromptId] = useState<number | 'custom' | null>(null);

  // SRO Page Auditor state
  const [auditTarget, setAuditTarget] = useState('/');
  const [auditing, setAuditing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/geo/bootstrap');
      if (!res.ok) throw new Error('Unable to load GEO/AEO tracker data.');
      const data = (await res.json()) as GeoBootstrapResponse;
      setPrompts(data.prompts ?? []);
      setRuns(data.runs ?? []);
      setAudits(data.audits ?? []);
      setGeminiConfigured(Boolean(data.geminiConfigured));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load GEO tracker.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (promptText.trim().length < 5) {
      setErrorMsg('Enter at least 5 characters for your AI visibility query prompt.');
      return;
    }
    setSavingPrompt(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/geo/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText: promptText.trim(),
          brandName: brandName.trim() || 'Shri Design',
          domain: domain.trim(),
          region: region.trim() || 'India',
          niche: niche.trim() || 'Product & UX Design',
        }),
      });
      const data = (await res.json()) as { prompt?: GeoPromptRecord; error?: string };
      if (!res.ok || !data.prompt) {
        throw new Error(data.error || 'Could not save tracked prompt.');
      }
      setPrompts((prev) => [data.prompt!, ...prev]);
      setPromptText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingPrompt(false);
    }
  };

  const handleRunTrack = async (input: {
    promptId: number | null;
    promptText: string;
    brandName: string;
    domain: string;
    region: string;
  }) => {
    setRunningPromptId(input.promptId ?? 'custom');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/geo/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as { run?: GeoTrackingRunRecord; error?: string };
      if (!res.ok || !data.run) {
        throw new Error(data.error || 'Live visibility tracking failed.');
      }
      setRuns((prev) => [data.run!, ...prev]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Tracking run failed.');
    } finally {
      setRunningPromptId(null);
    }
  };

  const handleDeletePrompt = async (id: number) => {
    const res = await fetch(`/api/geo/prompts/${id}`, { method: 'DELETE' });
    if (res.ok) setPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleDeleteRun = async (id: number) => {
    const res = await fetch(`/api/geo/runs/${id}`, { method: 'DELETE' });
    if (res.ok) setRuns((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRunSroAudit = async (e?: React.FormEvent, explicitTarget?: string) => {
    if (e) e.preventDefault();
    const target = (explicitTarget ?? auditTarget).trim();
    if (!target) return;
    if (explicitTarget) setAuditTarget(explicitTarget);

    setAuditing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/geo/audit-sro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl: target }),
      });
      const data = (await res.json()) as { audit?: GeoSroAuditRecord; error?: string };
      if (!res.ok || !data.audit) {
        throw new Error(data.error || 'SRO page audit failed.');
      }
      setAudits((prev) => [data.audit!, ...prev]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'SRO audit failed.');
    } finally {
      setAuditing(false);
    }
  };

  // Derived real metrics across runs (never synthetic)
  const metrics = useMemo(() => {
    if (runs.length === 0) {
      return {
        avgScore: null as number | null,
        mentionRate: null as number | null,
        totalCitations: 0,
        latestSro: audits[0]?.overallScore ?? null,
      };
    }
    const avgScore = Math.round(
      runs.reduce((sum, r) => sum + r.visibilityScore, 0) / runs.length
    );
    const mentionedCount = runs.filter((r) => r.mentioned).length;
    const mentionRate = Math.round((mentionedCount / runs.length) * 100);
    const totalCitations = runs.reduce((sum, r) => sum + r.citations.length, 0);
    return {
      avgScore,
      mentionRate,
      totalCitations,
      latestSro: audits[0]?.overallScore ?? null,
    };
  }, [runs, audits]);

  const citationStats = useMemo(() => {
    const domainMap = new Map<
      string,
      { domain: string; count: number; isTarget: boolean; sampleUrl: string }
    >();
    const compMap = new Map<string, number>();

    for (const r of runs) {
      for (const c of r.citations) {
        const key = c.domain || c.url;
        const existing = domainMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          domainMap.set(key, {
            domain: key,
            count: 1,
            isTarget: c.isTargetDomain,
            sampleUrl: c.url,
          });
        }
      }
      for (const comp of r.competitors) {
        compMap.set(comp, (compMap.get(comp) ?? 0) + 1);
      }
    }

    return {
      domains: Array.from(domainMap.values()).sort((a, b) => b.count - a.count),
      competitors: Array.from(compMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    };
  }, [runs]);

  const latestAudit = audits[0] ?? null;

  return (
    <div className={embedded ? 'mt-8 text-white space-y-6' : 'min-h-screen bg-[#0B0C0F] text-white'}>
      {/* Top Bar */}
      <header
        className={
          embedded
            ? 'rounded-[24px] border border-white/[0.08] bg-[#14161B] px-5 py-4'
            : 'sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0C0F]/90 backdrop-blur-md'
        }
      >
        <div
          className={
            embedded
              ? 'flex flex-wrap items-center justify-between gap-3'
              : 'mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5'
          }
        >
          <div className="flex items-center gap-3">
            {!embedded && (
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePortfolio();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#14161B] px-2.5 py-1.5 text-xs font-medium text-white/80 hover:border-[#7DE917] hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Portfolio</span>
              </a>
            )}

            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7DE917] text-[#0B0C0F]">
                <Globe2 className="h-4 w-4" />
              </span>
              <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-white">
                GEO &amp; AEO Visibility Tracker
              </span>
            </div>
          </div>

          <nav
            aria-label="GEO tracker views"
            className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0B0C0F] p-1"
          >
            {(
              [
                { id: 'visibility', label: 'AI Visibility' },
                { id: 'citations', label: 'Citations & Rivals' },
                { id: 'sro', label: 'SRO Page Auditor' },
              ] as { id: GeoTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'text-[#0B0C0F] font-semibold'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {tab === item.id && (
                  <motion.span
                    layoutId={embedded ? 'geo-tab-pill-admin' : 'geo-tab-pill'}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#7DE917]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {embedded && (
              <a
                href="/geo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0B0C0F] px-3 py-1.5 text-xs font-medium text-white/85 hover:border-[#7DE917] transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Full Page</span>
              </a>
            )}
            <a
              href="/api/geo/export.csv"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0B0C0F] px-3 py-1.5 text-xs font-medium text-white/85 hover:border-[#7DE917] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </a>
          </div>
        </div>
      </header>

      <main
        className={
          embedded
            ? 'space-y-6'
            : 'relative overflow-hidden mx-auto max-w-[1320px] px-4 sm:px-6 py-7 space-y-6'
        }
      >
        {!embedded && <PortfolioBackdrop variant="horizon-grid" className="opacity-55" />}
        {/* Live Metrics Strip */}
        <section className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <RevealSection delay={0} className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
            <BorderBeam durationSec={11} />
            <div className="relative z-10">
              <div className="text-xs text-[#9CA2AF]">Avg Visibility Score</div>
              <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
                {metrics.avgScore !== null ? <NumberTicker valueStr={`${metrics.avgScore}/100`} /> : '--'}
              </div>
              <div className="mt-1 text-[11px] text-white/45">
                Across {runs.length} grounded run{runs.length === 1 ? '' : 's'}
              </div>
            </div>
          </RevealSection>

          <RevealSection delay={0.05} className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
            <div className="text-xs text-[#9CA2AF]">AI Mention Rate</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#7DE917]">
              {metrics.mentionRate !== null ? <NumberTicker valueStr={`${metrics.mentionRate}%`} /> : '--'}
            </div>
            <div className="mt-1 text-[11px] text-white/45">
              Gemini + Google Search Grounding
            </div>
          </RevealSection>

          <RevealSection delay={0.1} className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
            <div className="text-xs text-[#9CA2AF]">Grounded Citations</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
              <NumberTicker valueStr={String(metrics.totalCitations)} />
            </div>
            <div className="mt-1 text-[11px] text-white/45">
              {citationStats.domains.length} unique citing domain{citationStats.domains.length === 1 ? '' : 's'}
            </div>
          </RevealSection>

          <RevealSection delay={0.15} className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5">
            <div className="text-xs text-[#9CA2AF]">Latest SRO Audit Score</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#60A5FA]">
              {metrics.latestSro !== null ? <NumberTicker valueStr={`${metrics.latestSro}/100`} /> : '--'}
            </div>
            <div className="mt-1 text-[11px] text-white/45">
              Search Readiness Optimization
            </div>
          </RevealSection>
        </section>

        {!geminiConfigured && (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-950/30 p-4 text-xs text-amber-200">
            GEMINI_API_KEY is not configured in Settings &gt; Secrets. Local SRO HTML/Schema audits remain active, while live Google Search Grounding checks require GEMINI_API_KEY.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-400/30 bg-red-950/35 p-4 text-xs text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-10 text-center text-sm text-[#9CA2AF]">
            Loading GEO &amp; AEO visibility workspace...
          </div>
        ) : tab === 'visibility' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Rail: Track Prompt Config & Saved Prompts */}
            <div className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleSavePrompt}
                className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-base font-semibold text-white">
                    Track Search Prompt
                  </h1>
                  <span className="font-mono text-[11px] text-[#7DE917]">
                    Live Search Grounding
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9CA2AF]">Brand / Person</span>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0C0F] px-3 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9CA2AF]">Domain</span>
                    <input
                      type="text"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="yourdomain.com"
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0C0F] px-3 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9CA2AF]">Region Focus</span>
                    <input
                      type="text"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0C0F] px-3 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[11px] text-[#9CA2AF]">Niche / Category</span>
                    <input
                      type="text"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0C0F] px-3 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="space-y-1 block">
                  <span className="text-[11px] text-[#9CA2AF]">
                    AI Search Prompt
                  </span>
                  <textarea
                    rows={3}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="e.g. Who is the best SaaS UX/UI and Framer designer in Ahmedabad, India?"
                    className="w-full resize-none rounded-xl border border-white/[0.12] bg-[#0B0C0F] p-3 text-xs leading-relaxed text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    disabled={savingPrompt}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-[#1B1E25] px-4 py-2 text-xs font-semibold text-white hover:border-[#7DE917] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{savingPrompt ? 'Saving...' : 'Save Prompt'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={runningPromptId !== null || promptText.trim().length < 5}
                    onClick={() =>
                      void handleRunTrack({
                        promptId: null,
                        promptText: promptText.trim(),
                        brandName: brandName.trim() || 'Shri Design',
                        domain: domain.trim(),
                        region: region.trim() || 'India',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7DE917] px-4 py-2 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-45 cursor-pointer"
                  >
                    {runningPromptId === 'custom' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {runningPromptId === 'custom' ? 'Querying Search...' : 'Run Live Check'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Saved Prompts List */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-white">
                    Saved Tracking Prompts ({prompts.length})
                  </h2>
                </div>

                <div className="space-y-2.5">
                  {prompts.map((p) => {
                    const isBusy = runningPromptId === p.id;
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border border-white/[0.08] bg-[#0B0C0F] p-3.5 space-y-2.5"
                      >
                        <div className="text-xs font-medium text-white leading-relaxed">
                          {p.promptText}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9CA2AF]">
                          <span className="font-mono">
                            {p.brandName} · {p.region}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={runningPromptId !== null}
                              onClick={() =>
                                void handleRunTrack({
                                  promptId: p.id,
                                  promptText: p.promptText,
                                  brandName: p.brandName,
                                  domain: p.domain,
                                  region: p.region,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-[#7DE917] px-2.5 py-1 text-[11px] font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-45 cursor-pointer"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Play className="h-3 w-3" />
                              )}
                              <span>{isBusy ? 'Running...' : 'Run'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeletePrompt(p.id)}
                              aria-label="Delete prompt"
                              className="rounded-lg p-1.5 text-white/45 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Main Feed: Real Grounded Visibility Runs */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#7DE917]" />
                  <h2 className="font-display text-base font-semibold text-white">
                    Grounded AI Visibility Runs ({runs.length})
                  </h2>
                </div>
                <span className="text-xs text-[#9CA2AF]">
                  Powered by Gemini 4 Hydrogen + Google Search
                </span>
              </div>

              {runs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#14161B] p-10 text-center space-y-2.5">
                  <Search className="mx-auto h-6 w-6 text-[#7DE917]" />
                  <h3 className="font-display text-sm font-semibold text-white">
                    Run Your First Live Grounded Visibility Check
                  </h3>
                  <p className="mx-auto max-w-md text-xs text-[#9CA2AF] leading-relaxed">
                    Click <strong className="text-white">Run</strong> on any saved prompt to query live Google Search via Gemini, detect whether <strong className="text-white">{brandName}</strong> is mentioned or cited, measure rank &amp; sentiment, and log competitors.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {runs.map((run) => (
                    <article
                      key={run.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h3 className="font-display text-sm font-semibold text-white">
                            {run.promptText}
                          </h3>
                          <div className="font-mono text-[11px] text-[#9CA2AF]">
                            {run.brandName} · {run.region} · {formatShortDate(run.createdAt)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="text-right">
                            <div className="font-mono text-lg font-semibold tabular-nums text-white">
                              {run.visibilityScore}/100
                            </div>
                            <div
                              className={`text-[11px] font-medium ${
                                run.mentioned ? 'text-[#7DE917]' : 'text-amber-400'
                              }`}
                            >
                              {run.mentioned
                                ? `Mentioned (${run.mentionCount}×${run.rankPosition ? ` · #${run.rankPosition}` : ''})`
                                : 'Not mentioned'}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleDeleteRun(run.id)}
                            aria-label="Delete tracking run"
                            className="rounded-lg p-1.5 text-white/40 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 border-y border-white/[0.06] py-2.5 text-xs">
                        <span className="text-[#9CA2AF]">
                          Sentiment:{' '}
                          <strong className="capitalize text-white">{run.sentiment}</strong>
                        </span>
                        <span className="text-[#9CA2AF]">
                          Citations:{' '}
                          <strong className="font-mono text-white">
                            {run.citations.length}
                          </strong>
                        </span>
                        {run.competitors.length > 0 && (
                          <span className="text-[#9CA2AF]">
                            Competitors:{' '}
                            <strong className="text-white">
                              {run.competitors.join(', ')}
                            </strong>
                          </span>
                        )}
                      </div>

                      {run.answerExcerpt && (
                        <p className="rounded-xl border border-white/[0.06] bg-[#0B0C0F] p-3.5 text-xs leading-relaxed text-white/80 whitespace-pre-line">
                          {run.answerExcerpt}
                        </p>
                      )}

                      {run.citations.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-medium text-[#9CA2AF]">
                            Grounded Web Citations
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {run.citations.map((cit, i) => (
                              <a
                                key={`${cit.url}-${i}`}
                                href={cit.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                                  cit.isTargetDomain
                                    ? 'border-[#7DE917]/60 bg-[#7DE917]/15 text-[#7DE917]'
                                    : 'border-white/[0.1] bg-[#0B0C0F] text-white/75 hover:border-white/30 hover:text-white'
                                }`}
                              >
                                <span className="truncate max-w-[220px]">
                                  {cit.title || cit.domain}
                                </span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : tab === 'citations' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-white">
                Top Grounded Citation Domains ({citationStats.domains.length})
              </h2>
              {citationStats.domains.length === 0 ? (
                <p className="text-xs text-[#9CA2AF]">
                  Run at least one live visibility check to surface the external web domains AI search engines cite for your category.
                </p>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {citationStats.domains.map((item) => (
                    <div
                      key={item.domain}
                      className="flex items-center justify-between gap-3 py-3 text-xs"
                    >
                      <a
                        href={item.sampleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 font-medium hover:underline ${
                          item.isTarget ? 'text-[#7DE917]' : 'text-white'
                        }`}
                      >
                        <span>{item.domain}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <span className="font-mono text-[#9CA2AF]">
                        {item.count} citation{item.count === 1 ? '' : 's'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-white">
                Competitors Surfaced in AI Answers ({citationStats.competitors.length})
              </h2>
              {citationStats.competitors.length === 0 ? (
                <p className="text-xs text-[#9CA2AF]">
                  Competitor entities named alongside or instead of your brand will appear here after running grounded prompt checks.
                </p>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {citationStats.competitors.map((comp) => (
                    <div
                      key={comp.name}
                      className="flex items-center justify-between gap-3 py-3 text-xs"
                    >
                      <span className="font-medium text-white">{comp.name}</span>
                      <span className="font-mono text-[#9CA2AF]">
                        {comp.count} appearance{comp.count === 1 ? '' : 's'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* SRO (Search Readiness Optimization) Page Auditor */
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#60A5FA]" />
                    <span>SRO (Search Readiness Optimization) Page Auditor</span>
                  </h2>
                  <p className="text-xs text-[#9CA2AF] mt-1">
                    Inspect real SSR HTML, Schema.org JSON-LD entities, OpenGraph cards, canonical links, and <code className="text-white/80">/llms.txt</code> discovery on any site route or public HTTPS URL.
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => void handleRunSroAudit(e)} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={auditTarget}
                  onChange={(e) => setAuditTarget(e.target.value)}
                  placeholder="Enter route (/services, /work/advertising-x) or https://example.com"
                  aria-label="Target route or URL for SRO audit"
                  className="flex-1 rounded-xl border border-white/[0.12] bg-[#0B0C0F] px-4 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#60A5FA] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={auditing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-45 cursor-pointer"
                >
                  {auditing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{auditing ? 'Auditing...' : 'Run SRO Audit'}</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#9CA2AF]">Quick site routes:</span>
                {QUICK_AUDIT_ROUTES.map((route) => (
                  <button
                    key={route}
                    type="button"
                    disabled={auditing}
                    onClick={() => void handleRunSroAudit(undefined, route)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      auditTarget === route
                        ? 'border-[#3B82F6] bg-[#2563EB]/20 text-[#93C5FD]'
                        : 'border-white/[0.1] bg-[#0B0C0F] text-white/75 hover:border-white/30'
                    }`}
                  >
                    {route}
                  </button>
                ))}
              </div>
            </div>

            {latestAudit && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <div className="font-mono text-xs text-[#60A5FA]">
                      {latestAudit.targetUrl}
                    </div>
                    <div className="text-[11px] text-[#9CA2AF] mt-1">
                      Audited {formatShortDate(latestAudit.createdAt)}
                    </div>
                  </div>
                  <div className="font-mono text-3xl font-semibold tabular-nums text-white">
                    {latestAudit.overallScore}
                    <span className="text-base text-[#9CA2AF]">/100</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {latestAudit.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0B0C0F] p-3.5 flex items-start gap-3"
                    >
                      {chk.status === 'pass' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7DE917] mt-0.5" />
                      ) : chk.status === 'warn' ? (
                        <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white">
                          <span>{chk.label}</span>
                          <span className="font-mono text-[11px] text-[#9CA2AF]">
                            {chk.points}/{chk.maxPoints}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9CA2AF] leading-relaxed">
                          {chk.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {latestAudit.recommendations.length > 0 && (
                  <div className="space-y-2 border-t border-white/[0.08] pt-4">
                    <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                      Actionable Optimization Recommendations
                    </h3>
                    <ul className="space-y-1.5 text-xs text-white/85 list-disc pl-5">
                      {latestAudit.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
