import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };
import { hashClientIp } from '../db/repository.ts';
import {
  getOrCreateUser,
  isConfiguredAdminEmail,
  writeAuditLog,
} from '../db/users.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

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
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as T;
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

  const certs = await fetchGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown Firebase signing key ID');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = Buffer.from(
    sigB64.replace(/-/g, '+').replace(/_/g, '/'),
    'base64'
  );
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
    throw new Error('JWT audience mismatch');
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error('JWT issuer mismatch');
  }
  if (!payload.exp || payload.exp <= nowSec) {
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

  let email = '';
  let uid = '';
  let emailVerified = false;

  try {
    const decodedToken = await adminAuth.verifyIdToken(token, false);
    email = decodedToken.email || '';
    uid = decodedToken.uid || '';
    emailVerified = decodedToken.email_verified === true;
  } catch (adminErr) {
    console.warn('Verifying Firebase JWT via Google X.509 certificates:', adminErr instanceof Error ? adminErr.message : adminErr);
    const verified = await verifyFirebaseJwtWithPublicCerts(token);
    email = verified.email;
    uid = verified.uid;
    emailVerified = verified.email_verified;
  }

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
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
  }

  try {
    let email = '';
    let uid = '';
    let emailVerified = false;

    try {
      const decodedToken = await adminAuth.verifyIdToken(token, false);
      email = decodedToken.email || '';
      uid = decodedToken.uid || '';
      emailVerified = decodedToken.email_verified === true;
    } catch {
      const verified = await verifyFirebaseJwtWithPublicCerts(token);
      email = verified.email;
      uid = verified.uid;
      emailVerified = verified.email_verified;
    }

    if (!email || !emailVerified) {
      return res.status(403).json({ error: 'Access denied: Verified account required' });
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
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, async () => {
    const email = req.dbUser?.email || req.user?.email || '';
    const isOwner =
      Boolean(req.dbUser) &&
      req.dbUser?.role === 'admin' &&
      req.user?.email_verified === true &&
      isConfiguredAdminEmail(email);

    if (!isOwner) {
      await writeAuditLog({
        actorUid: req.user?.uid,
        actorEmail: email || 'unknown',
        action: 'BLOCKED_ADMIN_ACCESS',
        targetResource: req.originalUrl || '/api/admin',
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: 'Unauthorized account attempted to access private Admin CMS',
      });
      return res.status(403).json({
        error: 'Access denied: This workspace is private and restricted to the site owner.',
      });
    }
    next();
  });
};
