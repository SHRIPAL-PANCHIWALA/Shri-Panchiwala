import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  RefreshCw,
  Unlink,
  AlertCircle,
} from 'lucide-react';

interface UpworkStatusResponse {
  configured: boolean;
  connected: boolean;
  callbackUrl: string;
  lastSyncedAt: string | null;
  syncedCount: number;
}

interface UpworkSyncResponse {
  synced: boolean;
  fetchedCount: number;
  totalTestimonials: number;
  lastSyncedAt: string;
  warnings?: string[];
  message?: string;
}

interface UpworkTestimonialsCardProps {
  authorizedFetch: <T = Record<string, unknown>>(
    url: string,
    options?: RequestInit
  ) => Promise<T>;
  onSynced: () => Promise<void> | void;
}

function isTrustedOAuthOrigin(origin: string): boolean {
  return origin === window.location.origin;
}

function formatSyncTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function UpworkTestimonialsCard({
  authorizedFetch,
  onSynced,
}: UpworkTestimonialsCardProps) {
  const [status, setStatus] = useState<UpworkStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [contractIdsInput, setContractIdsInput] = useState('');
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'ok' | 'warn' | 'error';
    text: string;
  } | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const loadStatus = useCallback(async () => {
    try {
      const data = await authorizedFetch<UpworkStatusResponse>('/api/upwork/status', {
        credentials: 'include',
      });
      setStatus(data);
    } catch (err) {
      setStatus({
        configured: false,
        connected: false,
        callbackUrl: `${window.location.origin}/auth/callback`,
        lastSyncedAt: null,
        syncedCount: 0,
      });
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to check Upwork status.',
      });
    } finally {
      setLoadingStatus(false);
    }
  }, [authorizedFetch]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setFeedback({
          tone: 'ok',
          text: 'Upwork account connected. You can now sync real client testimonials.',
        });
        loadStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setFeedback({
          tone: 'error',
          text:
            typeof event.data?.error === 'string' && event.data.error.trim()
              ? event.data.error
              : 'Upwork authorization failed. Please try again.',
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [loadStatus, stopPolling]);

  const handleConnect = async () => {
    setFeedback(null);
    setConnecting(true);
    try {
      const data = await authorizedFetch<{ url: string }>('/api/upwork/auth/url', {
        credentials: 'include',
      });
      if (!data.url) {
        throw new Error('Could not generate Upwork authorization URL.');
      }

      // Open Upwork's OAuth authorization URL directly (never a container route)
      const popup = window.open(data.url, 'upwork_oauth', 'width=600,height=720');
      if (!popup) {
        setConnecting(false);
        setFeedback({
          tone: 'error',
          text: 'Please allow popups for this site to connect your Upwork account.',
        });
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        // Re-check status in case a COOP policy severed window.opener
        try {
          const latest = await authorizedFetch<UpworkStatusResponse>('/api/upwork/status', {
            credentials: 'include',
          });
          setStatus(latest);
          if (latest.connected) {
            setFeedback({
              tone: 'ok',
              text: 'Upwork account connected. Click Sync Testimonials to fetch reviews.',
            });
          }
        } catch {
          // Ignore transient status error on manual close
        }
      }, 500);
    } catch (err) {
      setConnecting(false);
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to start Upwork connection.',
      });
    }
  };

  const handleSync = async () => {
    setFeedback(null);
    setSyncing(true);
    try {
      const contractIds = contractIdsInput
        .split(/[\s,;]+/)
        .map((id) => id.trim())
        .filter(Boolean);

      const result = await authorizedFetch<UpworkSyncResponse>('/api/upwork/sync', {
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ contractIds }),
      });

      setFeedback({
        tone: result.synced ? 'ok' : 'warn',
        text:
          result.message ||
          (result.synced
            ? `Synced ${result.fetchedCount} verified Upwork review(s).`
            : 'No written client feedback was returned for this query.'),
      });

      await loadStatus();
      if (result.synced) {
        await onSynced();
      }
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Failed to sync testimonials from Upwork.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    setFeedback(null);
    setDisconnecting(true);
    try {
      await authorizedFetch('/api/upwork/disconnect', {
        method: 'POST',
        credentials: 'include',
      });
      setFeedback({ tone: 'ok', text: 'Upwork session disconnected.' });
      await loadStatus();
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Could not disconnect Upwork.',
      });
    } finally {
      setDisconnecting(false);
    }
  };

  const callbackUrl = status?.callbackUrl || `${window.location.origin}/auth/callback`;
  const lastSyncLabel = formatSyncTime(status?.lastSyncedAt || null);

  const handleCopyCallback = async () => {
    try {
      await navigator.clipboard.writeText(callbackUrl);
      setCopiedCallback(true);
      window.setTimeout(() => setCopiedCallback(false), 1800);
    } catch {
      setCopiedCallback(false);
    }
  };

  return (
    <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-base font-medium text-white">
              Upwork API Sync
            </h3>
            {!loadingStatus && (
              <span
                className={`text-[11px] font-semibold uppercase tracking-[0.06em] ${
                  status?.connected
                    ? 'text-[#7DE917]'
                    : status?.configured
                    ? 'text-sky-300'
                    : 'text-[#9CA2AF]'
                }`}
              >
                {status?.connected
                  ? 'Connected'
                  : status?.configured
                  ? 'Ready to connect'
                  : 'Credentials needed'}
              </span>
            )}
          </div>
          <p className="text-xs text-[#9CA2AF] max-w-xl leading-relaxed">
            Connect your Upwork account via OAuth 2.0 to import genuine contract feedback and plot client locations on the homepage 3D globe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!status?.connected ? (
            <button
              type="button"
              disabled={connecting || loadingStatus || !status?.configured}
              onClick={handleConnect}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7DE917] px-4 py-2.5 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-45 cursor-pointer transition-colors"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              {connecting ? 'Connecting...' : 'Connect Upwork'}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={syncing}
                onClick={handleSync}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7DE917] px-4 py-2.5 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-50 cursor-pointer transition-colors"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {syncing ? 'Syncing...' : 'Sync Testimonials'}
              </button>
              <button
                type="button"
                disabled={disconnecting}
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1B1E25] px-3.5 py-2.5 text-xs font-medium text-white/80 hover:border-rose-400/50 hover:text-rose-300 disabled:opacity-50 cursor-pointer transition-colors"
              >
                <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                {disconnecting ? 'Disconnecting...' : 'Disconnect'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Callback URL & optional Contract IDs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/[0.06] bg-[#1B1E25] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/70">
              OAuth Callback URL
            </label>
            <button
              type="button"
              onClick={handleCopyCallback}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7DE917] hover:text-[#93F334] cursor-pointer"
            >
              {copiedCallback ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
          <code className="block break-all text-[11px] font-mono text-white/80">
            {callbackUrl}
          </code>
          <p className="text-[11px] text-[#9CA2AF]">
            Register this URL in your Upwork Developer app and set{' '}
            <span className="font-mono text-white/80">UPWORK_CLIENT_ID</span> and{' '}
            <span className="font-mono text-white/80">UPWORK_CLIENT_SECRET</span> in Settings &gt; Secrets.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#1B1E25] p-4 space-y-2">
          <label
            htmlFor="upwork-contract-ids"
            className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-white/70"
          >
            Specific Contract IDs (Optional)
          </label>
          <textarea
            id="upwork-contract-ids"
            rows={2}
            value={contractIdsInput}
            onChange={(e) => setContractIdsInput(e.target.value)}
            placeholder="e.g. 38492011, 39104522"
            className="w-full rounded-xl border border-white/[0.08] bg-[#14161B] px-3 py-2 text-xs font-mono text-white placeholder:text-white/30 focus:border-[#7DE917] focus:outline-none"
          />
          <p className="text-[11px] text-[#9CA2AF]">
            Leave blank to auto-query recent accepted contracts, or paste specific IDs if your Upwork API tier limits list access.
          </p>
        </div>
      </div>

      {lastSyncLabel && (
        <p className="text-[11px] text-[#9CA2AF]">
          Last sync: <span className="text-white/80">{lastSyncLabel}</span> ·{' '}
          {status?.syncedCount ?? 0} review(s) fetched this session.
        </p>
      )}

      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
            feedback.tone === 'ok'
              ? 'border-[#7DE917]/35 bg-[#7DE917]/10 text-[#d8ffad]'
              : feedback.tone === 'warn'
              ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
              : 'border-rose-400/35 bg-rose-500/10 text-rose-200'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
