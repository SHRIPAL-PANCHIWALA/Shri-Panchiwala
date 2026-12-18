export type GeoSentiment = 'positive' | 'neutral' | 'negative' | 'absent';

export interface GeoCitationSource {
  url: string;
  title: string;
  domain: string;
  isTargetDomain: boolean;
}

export interface GeoPromptRecord {
  id: number;
  promptText: string;
  brandName: string;
  domain: string;
  region: string;
  niche: string;
  createdAt: string;
}

export interface GeoTrackingRunRecord {
  id: number;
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
  createdAt: string;
}

export interface GeoSroCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  points: number;
  maxPoints: number;
}

export interface GeoSroAuditRecord {
  id: number;
  targetUrl: string;
  overallScore: number;
  checks: GeoSroCheckItem[];
  recommendations: string[];
  createdAt: string;
}

export interface GeoBootstrapResponse {
  prompts: GeoPromptRecord[];
  runs: GeoTrackingRunRecord[];
  audits: GeoSroAuditRecord[];
  geminiConfigured: boolean;
}
