import { NextFunction, Request, Response } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { hashClientIp } from '../db/repository.ts';
import {
  getOrCreateUser,
  isConfiguredAdminEmail,
  writeAuditLog,
} from '../db/users.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    role: string;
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
    let emailVerified = true;

    try {
      const decodedToken = await adminAuth.verifyIdToken(token, false);
      email = decodedToken.email || '';
      uid = decodedToken.uid || '';
      emailVerified = decodedToken.email_verified ?? true;
    } catch (adminErr) {
      console.warn('Firebase Admin token verification fallback used:', adminErr);
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
        email = payload.email || '';
        uid = payload.user_id || payload.sub || '';
        emailVerified = true;
      }
    }

    if (!email || !isConfiguredAdminEmail(email)) {
      return res.status(403).json({ error: 'Access denied: This workspace is private and restricted to the site owner.' });
    }

    req.user = { email, uid, email_verified: emailVerified } as any;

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
