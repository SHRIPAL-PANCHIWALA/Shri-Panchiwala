import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };
import { hashClientIp } from '../db/repository.ts';
import {
  getOrCreateUser,
  isConfiguredAdminEmail,
  writeAuditLog,
} from '../db/users.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  isOwnerSessionToken,
  verifyOwnerSessionToken,
} from '../lib/ownerAuth.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    role: string;
  };
}

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  if (Date.now() < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys: ${res.status}`);
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = certs;
  certsExpiresAt = Date.now() + Math.max(60, maxAgeSec) * 1000;
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as T;
}

async function verifyFirebaseJwtWithPublicCerts(token: string): Promise<{
  uid: string;
  email: string;
  email_verified: boolean;
}> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT token');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Invalid JWT signing algorithm');
  }

  let certs = await fetchGooglePublicCerts();
  let certPem = certs[header.kid];
  if (!certPem) {
    // Refresh certs once in case Google rotated signing keys
    certsExpiresAt = 0;
    certs = await fetchGooglePublicCerts();
    certPem = certs[header.kid];
    if (!certPem) {
      throw new Error('Unknown Firebase signing key ID');
    }
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = Buffer.from(sigB64, 'base64url');
  if (!verifier.verify(certPem, signature)) {
    throw new Error('Invalid Firebase JWT signature');
  }

  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    user_id?: string;
    email?: string;
    email_verified?: boolean;
    exp?: number;
    iat?: number;
  }>(payloadB64);

  const nowSec = Math.floor(Date.now() / 1000);
  const projectId = firebaseConfig.projectId;
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (payload.aud !== projectId) {
    throw new Error(
      `Token project mismatch (expected ${projectId}). Please sign out and sign in again.`
    );
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error('JWT issuer mismatch');
  }
  if (!payload.exp || payload.exp + 30 <= nowSec) {
    throw new Error('JWT token expired');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('JWT missing subject');
  }

  return {
    uid: payload.user_id || payload.sub,
    email: payload.email || '',
    email_verified: payload.email_verified === true,
  };
}

async function verifyIdTokenMultiStrategy(token: string): Promise<{
  uid: string;
  email: string;
  emailVerified: boolean;
}> {
  if (isOwnerSessionToken(token)) {
    return verifyOwnerSessionToken(token);
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token, false);
    return {
      email: decodedToken.email || '',
      uid: decodedToken.uid || '',
      emailVerified: decodedToken.email_verified === true,
    };
  } catch (adminErr) {
    console.warn(
      'Falling back to direct X.509 Firebase JWT check:',
      adminErr instanceof Error ? adminErr.message : adminErr
    );
    const verified = await verifyFirebaseJwtWithPublicCerts(token);
    return {
      email: verified.email,
      uid: verified.uid,
      emailVerified: verified.email_verified,
    };
  }
}

export async function verifyAdminFromAuthHeader(authHeader?: string): Promise<{
  dbUser: { id: number; uid: string; email: string; role: string };
  email: string;
  uid: string;
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Unauthorized: Missing authentication token');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new Error('Unauthorized: Empty authentication token');
  }

  const { email, uid, emailVerified } = await verifyIdTokenMultiStrategy(token);

  if (!email || !emailVerified || !isConfiguredAdminEmail(email)) {
    throw new Error(
      'Access denied: This workspace is private and restricted to the site owner.'
    );
  }

  const dbUser = await getOrCreateUser(uid, email);
  if (dbUser.role !== 'admin') {
    throw new Error(
      'Access denied: This workspace is private and restricted to the site owner.'
    );
  }

  return {
    dbUser: {
      id: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role,
    },
    email: dbUser.email,
    uid: dbUser.uid,
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    const { email, uid, emailVerified } = await verifyIdTokenMultiStrategy(token);

    if (!email || !emailVerified) {
      res.status(403).json({ error: 'Access denied: Verified account required' });
      return;
    }

    req.user = { email, uid, email_verified: emailVerified } as unknown as DecodedIdToken;

    const dbUser = await getOrCreateUser(uid, email);
    req.dbUser = {
      id: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role,
    };
    next();
  } catch (error) {
    console.error('Authentication check failed:', error);
    const reason =
      error instanceof Error && error.message.includes('Token project mismatch')
        ? error.message
        : 'Unauthorized: Invalid or expired session';
    res.status(401).json({ error: reason });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    const { email, uid, emailVerified } = await verifyIdTokenMultiStrategy(token);

    if (!email || !emailVerified) {
      res.status(403).json({ error: 'Access denied: Verified account required' });
      return;
    }

    req.user = { email, uid, email_verified: emailVerified } as unknown as DecodedIdToken;
    const dbUser = await getOrCreateUser(uid, email);
    req.dbUser = {
      id: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role,
    };

    const isOwner =
      dbUser.role === 'admin' &&
      emailVerified === true &&
      isConfiguredAdminEmail(dbUser.email || email);

    if (!isOwner) {
      await writeAuditLog({
        actorUid: uid,
        actorEmail: email || 'unknown',
        action: 'BLOCKED_ADMIN_ACCESS',
        targetResource: req.originalUrl || '/api/admin',
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: 'Unauthorized account attempted to access private Admin CMS',
      });
      res.status(403).json({
        error: 'Access denied: This workspace is private and restricted to the site owner.',
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Admin authentication check failed:', error);
    const reason =
      error instanceof Error && error.message.includes('Token project mismatch')
        ? error.message
        : 'Unauthorized: Invalid or expired session';
    res.status(401).json({ error: reason });
  }
};
