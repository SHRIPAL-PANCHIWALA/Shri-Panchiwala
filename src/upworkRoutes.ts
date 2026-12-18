import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import { z } from 'zod';
import {
  getExtendedSiteContentRecord,
  hashClientIp,
  updateExtendedSiteContentRecord,
} from './db/repository.ts';
import { writeAuditLog } from './db/users.ts';
import { type AuthRequest, requireAdmin } from './middleware/auth.ts';
import type { TestimonialItem } from './data/portfolioData.ts';

const UPWORK_AUTHORIZE_URL = 'https://www.upwork.com/ab/account-security/oauth2/authorize';
const UPWORK_TOKEN_URL = 'https://www.upwork.com/api/v3/oauth2/token';
const UPWORK_GRAPHQL_URL = 'https://api.upwork.com/graphql';

const STATE_COOKIE_NAME = 'upwork_oauth_state_nonce';
const SESSION_COOKIE_NAME = 'upwork_oauth_session';

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours (aligns with Upwork API caching rules)
const MAX_SESSIONS = 200;

interface PendingStateEntry {
  nonceHash: string;
  expiresAt: number;
}

interface UpworkSessionEntry {
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
  expiresAt: number;
  lastSyncedAt: string | null;
  syncedCount: number;
}

const globalStore = globalThis as typeof globalThis & {
  __upworkPendingStates?: Map<string, PendingStateEntry>;
  __upworkSessions?: Map<string, UpworkSessionEntry>;
};

const pendingStates = (globalStore.__upworkPendingStates ??= new Map());
const upworkSessions = (globalStore.__upworkSessions ??= new Map());

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true, // Required for SameSite=None
  sameSite: 'none' as const, // Required inside the AI Studio cross-origin iframe
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

// Approximate centroids for mapping Upwork client country/city strings onto the 3D Globe
const LOCATION_COORDS: Record<string, [number, number]> = {
  // Cities / hubs
  'san francisco': [37.7749, -122.4194],
  'new york': [40.7128, -74.006],
  'los angeles': [34.0522, -118.2437],
  austin: [30.2672, -97.7431],
  seattle: [47.6062, -122.3321],
  chicago: [41.8781, -87.6298],
  boston: [42.3601, -71.0589],
  miami: [25.7617, -80.1918],
  london: [51.5072, -0.1276],
  manchester: [53.4808, -2.2426],
  toronto: [43.6532, -79.3832],
  vancouver: [49.2827, -123.1207],
  berlin: [52.52, 13.405],
  munich: [48.1351, 11.582],
  amsterdam: [52.3676, 4.9041],
  paris: [48.8566, 2.3522],
  dublin: [53.3498, -6.2603],
  zurich: [47.3769, 8.5417],
  stockholm: [59.3293, 18.0686],
  madrid: [40.4168, -3.7038],
  barcelona: [41.3874, 2.1686],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  melbourne: [-37.8136, 144.9631],
  tokyo: [35.6762, 139.6503],
  ahmedabad: [23.0225, 72.5714],
  mumbai: [19.076, 72.8777],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  delhi: [28.6139, 77.209],
  hyderabad: [17.385, 78.4867],
  pune: [18.5204, 73.8567],
  // Countries
  'united states': [39.8283, -98.5795],
  usa: [39.8283, -98.5795],
  us: [39.8283, -98.5795],
  'united kingdom': [55.3781, -3.436],
  uk: [55.3781, -3.436],
  gb: [55.3781, -3.436],
  canada: [56.1304, -106.3468],
  ca: [56.1304, -106.3468],
  australia: [-25.2744, 133.7751],
  au: [-25.2744, 133.7751],
  germany: [51.1657, 10.4515],
  de: [51.1657, 10.4515],
  netherlands: [52.1326, 5.2913],
  nl: [52.1326, 5.2913],
  france: [46.2276, 2.2137],
  fr: [46.2276, 2.2137],
  ireland: [53.1424, -7.6921],
  ie: [53.1424, -7.6921],
  switzerland: [46.8182, 8.2275],
  ch: [46.8182, 8.2275],
  sweden: [60.1282, 18.6435],
  se: [60.1282, 18.6435],
  spain: [40.4637, -3.7492],
  es: [40.4637, -3.7492],
  italy: [41.8719, 12.5674],
  it: [41.8719, 12.5674],
  'united arab emirates': [23.4241, 53.8478],
  uae: [23.4241, 53.8478],
  india: [20.5937, 78.9629],
  in: [20.5937, 78.9629],
  japan: [36.2048, 138.2529],
  jp: [36.2048, 138.2529],
  brazil: [-14.235, -51.9253],
  br: [-14.235, -51.9253],
  israel: [31.0461, 34.8516],
  il: [31.0461, 34.8516],
  poland: [51.9194, 19.1451],
  pl: [51.9194, 19.1451],
  norway: [60.472, 8.4689],
  denmark: [56.2639, 9.5018],
  finland: [61.9241, 25.7482],
  'new zealand': [-40.9006, 174.886],
};

function resolveCoords(city?: string, country?: string): { lat?: number; lng?: number } {
  const cityKey = (city || '').trim().toLowerCase();
  if (cityKey && LOCATION_COORDS[cityKey]) {
    return { lat: LOCATION_COORDS[cityKey][0], lng: LOCATION_COORDS[cityKey][1] };
  }
  const countryKey = (country || '').trim().toLowerCase();
  if (countryKey && LOCATION_COORDS[countryKey]) {
    return { lat: LOCATION_COORDS[countryKey][0], lng: LOCATION_COORDS[countryKey][1] };
  }
  return {};
}

function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  return Boolean(originHeader && originHeader === getExpectedOrigin());
}

function getRedirectUri(): string {
  return `${getAppUrl()}/auth/callback`;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function createOAuthState(): { state: string; nonce: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  pendingStates.set(state, {
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });
  return { state, nonce };
}

function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): boolean {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return false;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

function saveUpworkSession(
  sessionId: string,
  data: { accessToken: string; refreshToken?: string; expiresIn?: number }
): void {
  const now = Date.now();
  for (const [key, entry] of upworkSessions.entries()) {
    if (entry.expiresAt <= now) upworkSessions.delete(key);
  }
  while (upworkSessions.size >= MAX_SESSIONS) {
    const oldestKey = upworkSessions.keys().next().value;
    if (!oldestKey) break;
    upworkSessions.delete(oldestKey);
  }
  upworkSessions.set(sessionId, {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    tokenExpiresAt:
      typeof data.expiresIn === 'number' && data.expiresIn > 0
        ? now + data.expiresIn * 1000
        : undefined,
    expiresAt: now + SESSION_TTL_MS,
    lastSyncedAt: null,
    syncedCount: 0,
  });
}

function getUpworkSession(sessionId: string | undefined): UpworkSessionEntry | null {
  if (!sessionId) return null;
  const entry = upworkSessions.get(sessionId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    upworkSessions.delete(sessionId);
    return null;
  }
  return entry;
}

function deleteUpworkSession(sessionId: string | undefined): void {
  if (sessionId) upworkSessions.delete(sessionId);
}

function isUpworkConfigured(): boolean {
  return Boolean(
    process.env['UPWORK_CLIENT_ID']?.trim() &&
      process.env['UPWORK_CLIENT_SECRET']?.trim()
  );
}

function sanitizeSafeHttpsUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function renderOAuthCallbackHtml(success: boolean, errorMessage?: string): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS' }
    : { type: 'OAUTH_AUTH_ERROR', error: errorMessage || 'Authentication failed' };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Upwork connected successfully. This window will close automatically.'
    : 'Upwork connection failed. You can close this window and try again.';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Upwork OAuth Callback</title>
  </head>
  <body style="background:#0B0C0F;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/admin';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}

interface UpworkTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

async function refreshUpworkAccessToken(session: UpworkSessionEntry): Promise<string> {
  if (!session.refreshToken) {
    throw new Error('Upwork session expired. Please reconnect your Upwork account.');
  }
  const clientId = process.env['UPWORK_CLIENT_ID']?.trim() || '';
  const clientSecret = process.env['UPWORK_CLIENT_SECRET']?.trim() || '';
  if (!clientId || !clientSecret) {
    throw new Error('UPWORK_CLIENT_ID or UPWORK_CLIENT_SECRET is missing.');
  }

  const tokenResp = await fetch(UPWORK_TOKEN_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: session.refreshToken,
    }),
    signal: AbortSignal.timeout(10000),
  });

  const tokenData = (await tokenResp.json().catch(() => ({}))) as UpworkTokenResponse;
  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description ||
        tokenData.error ||
        'Could not refresh Upwork access token. Please reconnect.'
    );
  }

  session.accessToken = tokenData.access_token;
  if (tokenData.refresh_token) session.refreshToken = tokenData.refresh_token;
  if (typeof tokenData.expires_in === 'number' && tokenData.expires_in > 0) {
    session.tokenExpiresAt = Date.now() + tokenData.expires_in * 1000;
  }
  return session.accessToken;
}

async function ensureValidAccessToken(session: UpworkSessionEntry): Promise<string> {
  if (
    session.tokenExpiresAt &&
    Date.now() >= session.tokenExpiresAt - 60_000 &&
    session.refreshToken
  ) {
    return refreshUpworkAccessToken(session);
  }
  return session.accessToken;
}

interface GraphQLResult<T> {
  data?: T;
  errors?: Array<{ message?: string }>;
}

async function executeUpworkGraphQL<T>(
  accessToken: string,
  query: string,
  variables?: Record<string, unknown>
): Promise<{ status: number; body: GraphQLResult<T> }> {
  const response = await fetch(UPWORK_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ query, variables: variables || {} }),
    signal: AbortSignal.timeout(12000),
  });

  const body = (await response.json().catch(() => ({}))) as GraphQLResult<T>;
  return { status: response.status, body };
}

const syncBodySchema = z.object({
  contractIds: z
    .array(
      z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9_-]{3,40}$/, 'Invalid contract ID format')
    )
    .max(30)
    .optional()
    .default([]),
});

interface ContractNode {
  id?: string;
  title?: string;
  clientOrganization?: {
    name?: string;
    country?: string;
    city?: string;
  };
  feedback?: {
    clientFeedback?: {
      comment?: string;
      score?: number | string;
    };
    freelancerFeedback?: {
      comment?: string;
      score?: number | string;
    };
  };
}

function mapContractToTestimonial(contract: ContractNode, fallbackId: string): TestimonialItem | null {
  const comment = sanitizeText(contract.feedback?.clientFeedback?.comment, 800);
  if (!comment || comment.length < 8) return null;

  const id = sanitizeText(contract.id || fallbackId, 60).replace(/[^A-Za-z0-9_-]/g, '');
  const orgName = sanitizeText(contract.clientOrganization?.name, 80);
  const title = sanitizeText(contract.title, 90);
  const scoreRaw = contract.feedback?.clientFeedback?.score;
  const scoreNum =
    typeof scoreRaw === 'number'
      ? scoreRaw
      : typeof scoreRaw === 'string' && scoreRaw.trim()
      ? Number(scoreRaw)
      : NaN;
  const scoreSuffix =
    Number.isFinite(scoreNum) && scoreNum > 0 ? ` · ${scoreNum.toFixed(1)}/5` : '';

  const city = sanitizeText(contract.clientOrganization?.city, 60);
  const country = sanitizeText(contract.clientOrganization?.country, 60);
  const location = [city, country].filter(Boolean).join(', ') || undefined;
  const coords = resolveCoords(city, country);

  return {
    id: `upwork-${id || fallbackId}`,
    quote: comment,
    name: orgName || 'Verified Upwork Client',
    role: `${title || 'Upwork Contract'}${scoreSuffix}`.slice(0, 140),
    avatar: sanitizeSafeHttpsUrl(''),
    location,
    lat: coords.lat,
    lng: coords.lng,
  };
}

const CONTRACT_FEEDBACK_QUERY = `
  query GetContractFeedback($id: ID!) {
    contract(id: $id) {
      id
      title
      clientOrganization {
        name
        city
        country
      }
      feedback {
        clientFeedback {
          comment
          score
        }
      }
    }
  }
`;

const LIST_CONTRACTS_QUERY = `
  query GetFreelancerContracts {
    user {
      id
      name
    }
    vendorProposals(filter: { status_eq: ACCEPTED }, pagination: { first: 20 }) {
      edges {
        node {
          contract {
            id
            title
            clientOrganization {
              name
              city
              country
            }
            feedback {
              clientFeedback {
                comment
                score
              }
            }
          }
        }
      }
    }
  }
`;

export function registerUpworkRoutes(app: Express): void {
  // 1. Status endpoint (Admin-only, never leaks secrets or tokens)
  app.get('/api/upwork/status', requireAdmin, (req: AuthRequest, res: Response) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    const session = getUpworkSession(sid);

    res.json({
      configured: isUpworkConfigured(),
      connected: Boolean(session),
      callbackUrl: getRedirectUri(),
      lastSyncedAt: session?.lastSyncedAt ?? null,
      syncedCount: session?.syncedCount ?? 0,
    });
  });

  // 2. Build Upwork OAuth authorization URL & bind CSRF state to HttpOnly cookie
  app.get('/api/upwork/auth/url', requireAdmin, (_req: AuthRequest, res: Response) => {
    const clientId = process.env['UPWORK_CLIENT_ID']?.trim();
    const clientSecret = process.env['UPWORK_CLIENT_SECRET']?.trim();
    if (!clientId || !clientSecret) {
      res.status(500).json({
        error: 'UPWORK_CLIENT_ID and UPWORK_CLIENT_SECRET are not configured in Settings > Secrets.',
      });
      return;
    }

    const { state, nonce } = createOAuthState();
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: STATE_TTL_MS,
    });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: getRedirectUri(),
      state,
    });

    res.json({ url: `${UPWORK_AUTHORIZE_URL}?${params.toString()}` });
  });

  // 3. OAuth Callback handler (register BOTH with and without trailing slash)
  app.get(['/auth/callback', '/auth/callback/'], async (req: Request, res: Response) => {
    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const cookies = parseCookies(req.headers.cookie);
    const stateNonce = cookies[STATE_COOKIE_NAME];

    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

    if (error || !code || !consumeOAuthState(state, stateNonce)) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            error || 'Invalid or expired Upwork OAuth state. Please try connecting again.'
          )
        );
      return;
    }

    const clientId = process.env['UPWORK_CLIENT_ID']?.trim() || '';
    const clientSecret = process.env['UPWORK_CLIENT_SECRET']?.trim() || '';
    if (!clientId || !clientSecret) {
      res
        .status(500)
        .type('html')
        .send(renderOAuthCallbackHtml(false, 'Upwork API credentials are not configured.'));
      return;
    }

    try {
      const tokenResp = await fetch(UPWORK_TOKEN_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: getRedirectUri(),
        }),
        signal: AbortSignal.timeout(10000),
      });

      const tokenData = (await tokenResp.json().catch(() => ({}))) as UpworkTokenResponse;
      if (!tokenResp.ok || !tokenData.access_token) {
        throw new Error(
          tokenData.error_description || tokenData.error || 'Upwork token exchange failed'
        );
      }

      const sessionId = crypto.randomBytes(32).toString('hex');
      saveUpworkSession(sessionId, {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in,
      });

      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: SESSION_TTL_MS,
      });
      res.type('html').send(renderOAuthCallbackHtml(true));
    } catch (err) {
      console.error('Upwork OAuth callback error:', err);
      // Avoid 502/503/504: AI Studio's Nginx proxy intercepts them with warmup.html.
      res
        .status(500)
        .type('html')
        .send(renderOAuthCallbackHtml(false, 'Upwork token exchange failed. Please retry.'));
    }
  });

  // 4. Sync real testimonials from Upwork GraphQL API (Admin + exact Origin check)
  app.post('/api/upwork/sync', requireAdmin, async (req: AuthRequest, res: Response) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }

    const parsedBody = syncBodySchema.safeParse(req.body || {});
    if (!parsedBody.success) {
      res.status(400).json({
        error: 'Contract IDs must be alphanumeric values separated by commas or newlines.',
      });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    const session = getUpworkSession(sid);
    if (!session) {
      res.status(401).json({
        error: 'Upwork is not connected. Click "Connect Upwork" to authorize first.',
      });
      return;
    }

    try {
      let accessToken = await ensureValidAccessToken(session);
      const fetched: TestimonialItem[] = [];
      const seenIds = new Set<string>();
      const warnings: string[] = [];

      const contractIds = parsedBody.data.contractIds;

      if (contractIds.length > 0) {
        for (const contractId of contractIds) {
          let result = await executeUpworkGraphQL<{ contract?: ContractNode }>(
            accessToken,
            CONTRACT_FEEDBACK_QUERY,
            { id: contractId }
          );

          if (result.status === 401 && session.refreshToken) {
            accessToken = await refreshUpworkAccessToken(session);
            result = await executeUpworkGraphQL<{ contract?: ContractNode }>(
              accessToken,
              CONTRACT_FEEDBACK_QUERY,
              { id: contractId }
            );
          }

          if (result.body.errors?.length) {
            warnings.push(
              `Contract ${contractId}: ${result.body.errors[0]?.message || 'Query error'}`
            );
            continue;
          }

          const contract = result.body.data?.contract;
          if (!contract) {
            warnings.push(`Contract ${contractId}: No data returned.`);
            continue;
          }

          const mapped = mapContractToTestimonial(contract, contractId);
          if (mapped && !seenIds.has(mapped.id)) {
            seenIds.add(mapped.id);
            fetched.push(mapped);
          } else if (!mapped) {
            warnings.push(`Contract ${contractId}: No client written feedback found yet.`);
          }
        }
      } else {
        let listResult = await executeUpworkGraphQL<{
          vendorProposals?: { edges?: Array<{ node?: { contract?: ContractNode } }> };
        }>(accessToken, LIST_CONTRACTS_QUERY);

        if (listResult.status === 401 && session.refreshToken) {
          accessToken = await refreshUpworkAccessToken(session);
          listResult = await executeUpworkGraphQL<{
            vendorProposals?: { edges?: Array<{ node?: { contract?: ContractNode } }> };
          }>(accessToken, LIST_CONTRACTS_QUERY);
        }

        if (listResult.body.errors?.length) {
          warnings.push(
            listResult.body.errors[0]?.message ||
              'Upwork restricted listing contracts automatically. Enter specific Contract IDs below and retry.'
          );
        }

        const edges = listResult.body.data?.vendorProposals?.edges || [];
        for (let i = 0; i < edges.length; i += 1) {
          const contract = edges[i]?.node?.contract;
          if (!contract) continue;
          const mapped = mapContractToTestimonial(contract, `auto-${i + 1}`);
          if (mapped && !seenIds.has(mapped.id)) {
            seenIds.add(mapped.id);
            fetched.push(mapped);
          }
        }
      }

      const nowIso = new Date().toISOString();
      session.lastSyncedAt = nowIso;
      session.syncedCount = fetched.length;

      let totalTestimonials = 0;
      if (fetched.length > 0) {
        const current = await getExtendedSiteContentRecord();
        const manualReviews = (current.testimonials || []).filter(
          (t) => !t.id.startsWith('upwork-')
        );
        const mergedTestimonials = [...fetched, ...manualReviews].slice(0, 20);
        await updateExtendedSiteContentRecord({ testimonials: mergedTestimonials });
        totalTestimonials = mergedTestimonials.length;
      } else {
        const current = await getExtendedSiteContentRecord();
        totalTestimonials = (current.testimonials || []).length;
      }

      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'UPWORK_TESTIMONIALS_SYNC',
        targetResource: 'extended_site_content',
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: `Synced ${fetched.length} verified Upwork reviews (${warnings.length} warnings).`,
      });

      res.json({
        synced: fetched.length > 0,
        fetchedCount: fetched.length,
        totalTestimonials,
        lastSyncedAt: nowIso,
        warnings,
        message:
          fetched.length > 0
            ? `Synced ${fetched.length} verified Upwork testimonial${fetched.length === 1 ? '' : 's'}.`
            : warnings[0] ||
              'Connected to Upwork, but no written client feedback was returned. You can paste specific Contract IDs to fetch individual reviews.',
      });
    } catch (err) {
      console.error('Upwork sync error:', err);
      const message =
        err instanceof Error ? err.message : 'Unable to sync testimonials from Upwork.';
      res.status(500).json({ error: message });
    }
  });

  // 5. Disconnect Upwork session (Admin + exact Origin check)
  app.post('/api/upwork/disconnect', requireAdmin, (req: AuthRequest, res: Response) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    deleteUpworkSession(sid);
    res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
    res.json({ ok: true });
  });
}
