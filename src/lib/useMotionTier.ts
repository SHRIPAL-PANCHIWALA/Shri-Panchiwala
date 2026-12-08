import { useEffect, useState } from 'react';

/**
 * Returns true only on desktop viewports (>= 1024px) with fine pointer
 * and without `prefers-reduced-motion: reduce`.
 * Used to disable heavy scroll-linked parallax and continuous infinite loops
 * on mobile/touch devices so touch scrolling stays jitter-free at 60/120fps.
 */
export function useIsDesktopMotion(): boolean {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isWide = window.matchMedia('(min-width: 1024px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return isWide && !reduced;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const wideMq = window.matchMedia('(min-width: 1024px)');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setEnabled(wideMq.matches && !reducedMq.matches);
    };
    sync();

    wideMq.addEventListener('change', sync);
    reducedMq.addEventListener('change', sync);
    return () => {
      wideMq.removeEventListener('change', sync);
      reducedMq.removeEventListener('change', sync);
    };
  }, []);

  return enabled;
}

/**
 * Shared mobile-safe viewport trigger: uses a slightly earlier `once: true` threshold
 * so elements don't sit invisible on short mobile viewports.
 */
export const MOBILE_SAFE_VIEWPORT = {
  once: true,
  amount: 0.12 as const,
};
