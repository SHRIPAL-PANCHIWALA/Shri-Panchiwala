import crypto from 'node:crypto';
import { isConfiguredAdminEmail } from '../db/users.ts';

declare global {
  var _ownerSessionSecret: string | undefined;
}

const TOKEN_PREFIX = 'owner.';
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!global._ownerSessionSecret) {
    global._ownerSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return global._ownerSessionSecret;
}

export function hashOwnerPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyOwnerPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function signOwnerSessionToken(payload: { uid: string; email: string }): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const body = {
    uid: payload.uid,
    email: payload.email.trim().toLowerCase(),
    role: 'admin',
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${TOKEN_PREFIX}${payloadB64}.${sigB64}`;
}

export function isOwnerSessionToken(token: string): boolean {
  return token.startsWith(TOKEN_PREFIX);
}

export function verifyOwnerSessionToken(token: string): {
  uid: string;
  email: string;
  emailVerified: boolean;
} {
  if (!token.startsWith(TOKEN_PREFIX)) {
    throw new Error('Invalid owner session token prefix');
  }
  const rest = token.slice(TOKEN_PREFIX.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx <= 0) {
    throw new Error('Malformed owner session token');
  }
  const payloadB64 = rest.slice(0, dotIdx);
  const sigB64 = rest.slice(dotIdx + 1);

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest();
  const actualSig = Buffer.from(sigB64, 'base64url');
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    throw new Error('Invalid owner session signature');
  }

  const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
    uid?: string;
    email?: string;
    role?: string;
    exp?: number;
  };
  const nowSec = Math.floor(Date.now() / 1000);
  if (!parsed.exp || parsed.exp <= nowSec) {
    throw new Error('Owner session expired. Please sign in again.');
  }
  if (parsed.role !== 'admin' || !parsed.email || !isConfiguredAdminEmail(parsed.email)) {
    throw new Error('Access denied: Invalid owner session.');
  }
  return {
    uid: parsed.uid || 'owner-password-admin',
    email: parsed.email.trim().toLowerCase(),
    emailVerified: true,
  };
}
