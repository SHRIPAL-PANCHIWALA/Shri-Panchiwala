const COLLECT_ENDPOINT = '/api/analytics/collect';
const MAX_ERRORS_PER_SESSION = 5;

let lastTrackedPath = '';
let errorsReported = 0;
let errorListenersInstalled = false;

function sendAnalyticsEvent(payload: {
  eventType: 'pageview' | 'error';
  path: string;
  referrer?: string;
  errorMessage?: string;
}): void {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const sent = navigator.sendBeacon(COLLECT_ENDPOINT, blob);
      if (sent) return;
    }
    void fetch(COLLECT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt rendering or navigation
  }
}

export function trackPageView(pathname: string): void {
  if (typeof window === 'undefined') return;
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0] || '/';
  if (cleanPath === lastTrackedPath) return;
  lastTrackedPath = cleanPath;

  if (cleanPath === '/admin' || cleanPath === '/login' || cleanPath.startsWith('/admin/')) {
    return;
  }

  sendAnalyticsEvent({
    eventType: 'pageview',
    path: cleanPath,
    referrer: document.referrer || '',
  });
}

export function installClientErrorTracker(): () => void {
  if (typeof window === 'undefined' || errorListenersInstalled) {
    return () => {};
  }
  errorListenersInstalled = true;

  const onError = (event: ErrorEvent) => {
    if (errorsReported >= MAX_ERRORS_PER_SESSION) return;
    const message = (event.message || 'Unhandled script error').trim();
    if (!message || /resizeobserver loop/i.test(message)) return;
    errorsReported += 1;
    sendAnalyticsEvent({
      eventType: 'error',
      path: window.location.pathname || '/',
      errorMessage: message.slice(0, 240),
    });
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    if (errorsReported >= MAX_ERRORS_PER_SESSION) return;
    const reason = event.reason;
    const message =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
        ? reason
        : 'Unhandled promise rejection';
    if (!message) return;
    errorsReported += 1;
    sendAnalyticsEvent({
      eventType: 'error',
      path: window.location.pathname || '/',
      errorMessage: message.slice(0, 240),
    });
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    errorListenersInstalled = false;
  };
}
