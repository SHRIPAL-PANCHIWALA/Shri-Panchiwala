import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { auditLogs, users } from './schema.ts';

const DEFAULT_OWNER_EMAILS = ['shripanchiwala2801@gmail.com'];
export const OWNER_CREDENTIAL_UID = '__owner_credential__';
export const SITE_CONFIG_UID = '__cms_site_config__';

export function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  const envList = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const allowlist = Array.from(new Set([...DEFAULT_OWNER_EMAILS, ...envList]));
  return allowlist.includes(normalized);
}

export function getPrimaryOwnerEmail(): string {
  return DEFAULT_OWNER_EMAILS[0];
}

export async function getClaimedOwnerCredential(): Promise<{
  email: string;
  passwordHash: string;
} | null> {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, OWNER_CREDENTIAL_UID))
      .limit(1);
    const row = rows[0];
    if (!row || !row.email.includes('|')) return null;
    const sepIdx = row.email.indexOf('|');
    const storedEmail = row.email.slice(0, sepIdx).trim().toLowerCase();
    const passwordHash = row.email.slice(sepIdx + 1).trim();
    if (!storedEmail || !passwordHash.startsWith('scrypt$')) return null;
    return { email: storedEmail, passwordHash };
  } catch (err) {
    console.error('Failed to read owner credential record:', err);
    return null;
  }
}

export async function claimOwnerPasswordAtomically(
  email: string,
  passwordHash: string
): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${normalizedEmail}|${passwordHash}`;
  const inserted = await db
    .insert(users)
    .values({
      uid: OWNER_CREDENTIAL_UID,
      email: payload,
      role: 'credential',
    })
    .onConflictDoNothing({ target: users.uid })
    .returning();
  return inserted.length > 0;
}

export async function updateClaimedOwnerPassword(
  email: string,
  passwordHash: string
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${normalizedEmail}|${passwordHash}`;
  await db
    .insert(users)
    .values({
      uid: OWNER_CREDENTIAL_UID,
      email: payload,
      role: 'credential',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: { email: payload, role: 'credential' },
    });
}

export async function getOrCreateUser(uid: string, email: string) {
  if (uid === OWNER_CREDENTIAL_UID || uid === SITE_CONFIG_UID) {
    throw new Error('Reserved system identifier');
  }
  const normalizedEmail = (email || '').trim().toLowerCase();
  const allowedAdmin = isConfiguredAdminEmail(normalizedEmail);
  const targetRole = allowedAdmin ? 'admin' : 'viewer';

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const user = existing[0];
      if (user.role !== targetRole || user.email !== normalizedEmail) {
        const updated = await db
          .update(users)
          .set({ email: normalizedEmail, role: targetRole })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return user;
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: uid || 'owner-fallback-uid',
        email: normalizedEmail,
        role: targetRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail, role: targetRole },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.warn('Database user sync fallback used due to error:', error);
    return {
      id: 1,
      uid: uid || 'owner-fallback-uid',
      email: normalizedEmail,
      role: targetRole,
    };
  }
}

export async function writeAuditLog(entry: {
  actorUid?: string;
  actorEmail?: string;
  action: string;
  targetResource: string;
  ipHash?: string;
  details?: string;
}) {
  try {
    await db.insert(auditLogs).values({
      actorUid: entry.actorUid ?? '',
      actorEmail: entry.actorEmail ?? '',
      action: entry.action,
      targetResource: entry.targetResource,
      ipHash: entry.ipHash ?? '',
      details: entry.details ?? '',
    });
  } catch (error) {
    console.error('Audit log write failed:', error);
  }
}
