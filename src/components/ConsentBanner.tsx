import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import {
  AnalyticsConsentState,
  getSavedAnalyticsConsent,
  updateAnalyticsConsent,
} from '../lib/analytics';

interface ConsentBannerProps {
  forceOpen?: boolean;
  onCloseForceOpen?: () => void;
  onOpenPrivacy: () => void;
}

export function ConsentBanner({
  forceOpen = false,
  onCloseForceOpen,
  onOpenPrivacy,
}: ConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const [savedState, setSavedState] = useState<AnalyticsConsentState | null>(null);

  useEffect(() => {
    const existing = getSavedAnalyticsConsent();
    setSavedState(existing);
    if (existing === null) {
      const timer = window.setTimeout(() => setVisible(true), 450);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setSavedState(getSavedAnalyticsConsent());
      setVisible(true);
    }
  }, [forceOpen]);

  if (!visible) return null;

  const handleChoice = (choice: AnalyticsConsentState) => {
    updateAnalyticsConsent(choice);
    setSavedState(choice);
    setVisible(false);
    onCloseForceOpen?.();
  };

  return (
    <aside
      role="dialog"
      aria-label="Privacy and analytics preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 sm:max-w-[420px] rounded-[22px] border border-white/[0.12] bg-[#14161B]/95 p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.68)] backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#7DE917]/35 bg-[#7DE917]/15 text-[#7DE917]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-white">
              Privacy &amp; Analytics Consent
            </h2>
            {savedState && (
              <p className="text-[11px] text-[#7DE917]">
                Current status: {savedState === 'granted' ? 'Analytics enabled' : 'Essential only'}
              </p>
            )}
          </div>
        </div>
        {savedState && (
          <button
            type="button"
            onClick={() => {
              setVisible(false);
              onCloseForceOpen?.();
            }}
            aria-label="Close privacy preferences"
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/55 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mt-3 text-xs leading-[1.6] text-[#9CA2AF]">
        We use Google Analytics 4 solely to understand which portfolio pages help visitors most. For visitors in the EU, UK, and Switzerland, analytics cookies stay off until you choose Accept.{' '}
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            setVisible(false);
            onCloseForceOpen?.();
            onOpenPrivacy();
          }}
          className="font-medium text-white underline underline-offset-2 hover:text-[#7DE917]"
        >
          Read Privacy Policy
        </a>
        .
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice('granted')}
          className="flex-1 min-w-[130px] rounded-full bg-[#7DE917] px-4 py-2 text-xs font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => handleChoice('denied')}
          className="flex-1 min-w-[130px] rounded-full border border-white/[0.14] bg-[#1B1E25] px-4 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
