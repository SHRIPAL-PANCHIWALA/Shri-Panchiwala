import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { auditLogs, users } from './schema.ts';

const DEFAULT_OWNER_EMAILS = ['shripanchiwala2801@gmail.com'];

export function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  const envList = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const allowlist = envList.length > 0 ? envList : DEFAULT_OWNER_EMAILS;
  const match = allowlist.includes(normalized);
  console.log(`[Auth check] Email: "${normalized}", Allowed: ${match}, Allowlist:`, allowlist);
  return match;
}

export async function getOrCreateUser(uid: string, email: string) {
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
