export type AnalyticsConsentState = 'granted' | 'denied';

export const CONSENT_STORAGE_KEY = 'shri_consent_v1';
const LAST_LEAD_EVENT_KEY = 'shri_last_lead_ref';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function getSavedAnalyticsConsent(): AnalyticsConsentState | null {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return null;
  } catch {
    return null;
  }
}

export function isEuUkSwissTimeZone(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return tz.startsWith('Europe/');
  } catch {
    return false;
  }
}

export function updateAnalyticsConsent(state: AnalyticsConsentState): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // Ignore storage quota / private-mode restrictions
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: state,
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  } else {
    window.dataLayer.push([
      'consent',
      'update',
      {
        analytics_storage: state,
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ]);
  }

  window.dataLayer.push({
    event: 'consent_preference_updated',
    analytics_consent: state,
  });
}

export function trackVirtualPageView(params: {
  pagePath: string;
  pageTitle: string;
  pageLocation: string;
}): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: params.pagePath,
      page_title: params.pageTitle,
      page_location: params.pageLocation,
    });
  }
  window.dataLayer.push({
    event: 'virtual_page_view',
    page_path: params.pagePath,
    page_title: params.pageTitle,
    page_location: params.pageLocation,
  });
}

export interface LeadSubmissionSummary {
  enquiryId?: number | null;
  name?: string;
  email?: string;
  service?: string;
  company?: string;
  submittedAt: number;
}

const LEAD_SUMMARY_KEY = 'shri_last_enquiry_summary';

export function savePendingLeadSummary(summary: LeadSubmissionSummary): void {
  try {
    window.sessionStorage.setItem(LEAD_SUMMARY_KEY, JSON.stringify(summary));
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function readPendingLeadSummary(): LeadSubmissionSummary | null {
  try {
    const raw = window.sessionStorage.getItem(LEAD_SUMMARY_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LeadSubmissionSummary;
  } catch {
    return null;
  }
}

export function trackThankYouKeyEvent(summary: LeadSubmissionSummary | null): void {
  if (typeof window === 'undefined') return;
  const dedupeToken = summary
    ? `${summary.enquiryId ?? 'ok'}-${summary.submittedAt}`
    : 'thank-you-direct';

  try {
    if (window.sessionStorage.getItem(LAST_LEAD_EVENT_KEY) === dedupeToken) {
      return;
    }
    window.sessionStorage.setItem(LAST_LEAD_EVENT_KEY, dedupeToken);
  } catch {
    // Continue even if sessionStorage is disabled
  }

  const serviceLabel = summary?.service?.trim() || 'Design Collaboration';

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'contact_form',
      event_label: serviceLabel,
      service_selected: serviceLabel,
      value: 1,
    });
  }

  window.dataLayer.push({
    event: 'generate_lead',
    form_name: 'project_enquiry',
    service_selected: serviceLabel,
    enquiry_ref: summary?.enquiryId ? `INQ-${summary.enquiryId}` : undefined,
    page_path: '/thank-you',
  });
}
