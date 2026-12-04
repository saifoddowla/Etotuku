/**
 * @license
 * Akhanei (এখানেই) — Database User Helpers (Upsert, Password Security & Safe Error Handling)
 */

import { and, eq, or } from './sqlite-orm.ts';
import { db } from './index.ts';
import { users, userRoleAssignments } from './schema.ts';

const MASTER_OWNER_EMAIL = 'saifoddowla@gmail.com';

const ALLOWED_SELF_ROLES = new Set([
  'customer',
  'classified_seller',
  'guardian',
  'tutor',
  'student'
]);

const REQUESTABLE_CAPABILITY_ROLES = new Set([
  'approved_vendor',
  'reseller',
  'advertiser',
  'affiliate_marketer',
  'teacher'
]);

export function sanitizeUser<T extends Record<string, any> | null | undefined>(
  user: T
): T extends null | undefined ? null : Omit<T, 'passwordHash'> {
  if (!user) return null as any;
  const { passwordHash: _omitted, ...safe } = user;
  return safe as any;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  name?: string,
  phone?: string,
  requestedRole?: string,
  passwordHash?: string
) {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const isMasterOwner = normalizedEmail === MASTER_OWNER_EMAIL;
    const displayName = (name || normalizedEmail.split('@')[0] || 'এতটুকু ব্যবহারকারী').trim();
    const safeRole = isMasterOwner
      ? 'master_super_admin'
      : requestedRole && ALLOWED_SELF_ROLES.has(requestedRole)
      ? requestedRole
      : 'customer';

    const existing = await db
      .select()
      .from(users)
      .where(or(eq(users.uid, uid), eq(users.email, normalizedEmail)))
      .limit(1);

    if (existing.length > 0) {
      const found = existing[0];
      const updates: Record<string, unknown> = {};
      if (isMasterOwner && found.role !== 'master_super_admin') {
        updates.role = 'master_super_admin';
        updates.roles = ['master_super_admin', 'admin'];
        updates.isKycVerified = true;
      }
      if (phone && !found.phone) {
        updates.phone = phone.trim();
      }
      if (name && found.name !== name.trim() && found.name === normalizedEmail.split('@')[0]) {
        updates.name = name.trim();
      }
      if (passwordHash && !found.passwordHash) {
        updates.passwordHash = passwordHash;
      }
      if (Object.keys(updates).length > 0) {
        const updated = await db
          .update(users)
          .set(updates)
          .where(eq(users.uid, found.uid))
          .returning();
        return sanitizeUser(updated[0]);
      }
      return sanitizeUser(found);
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        name: displayName,
        email: normalizedEmail || `${uid}@etotuku.com`,
        phone: (phone || '').trim(),
        passwordHash: passwordHash || '',
        role: safeRole,
        roles: isMasterOwner ? ['master_super_admin', 'admin'] : [safeRole],
        walletBalancePaisa: 0,
        isKycVerified: isMasterOwner,
        vendorStatus: requestedRole === 'approved_vendor' ? 'pending' : null,
        referralCode: `ETK-${uid.slice(-6).toUpperCase()}`
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail || `${uid}@etotuku.com`,
          name: displayName
        }
      })
      .returning();

    const createdUser = result[0];

    if (!isMasterOwner && requestedRole && REQUESTABLE_CAPABILITY_ROLES.has(requestedRole)) {
      const existingReq = await db
        .select()
        .from(userRoleAssignments)
        .where(and(eq(userRoleAssignments.uid, uid), eq(userRoleAssignments.role, requestedRole)))
        .limit(1);
      if (existingReq.length === 0) {
        await db
          .insert(userRoleAssignments)
          .values({
            externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            uid,
            role: requestedRole,
            sectionScope: 'capability',
            status: 'pending',
            requestedNote: 'নিবন্ধনের সময় সক্ষমতা/পোর্টাল অনুমোদনের আবেদন'
          })
          .onConflictDoNothing();
      }
    }

    return sanitizeUser(createdUser);
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ? sanitizeUser(rows[0]) : null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getRawUserByEmail(email: string) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) return null;
  const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
  if (rows[0]) return rows[0];
  // Case-insensitive scan fallback for pre-seeded rows
  const all = await db.select().from(users);
  return all.find(u => String(u.email || '').trim().toLowerCase() === normalized) || null;
}

export async function getRawUserByEmailOrPhone(identifier: string) {
  const clean = (identifier || '').trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const all = await db.select().from(users);
  return (
    all.find(
      u =>
        String(u.email || '').trim().toLowerCase() === lower ||
        String(u.phone || '').replace(/\s+/g, '') === clean.replace(/\s+/g, '')
    ) || null
  );
}

export async function updateUserPasswordHash(uid: string, passwordHash: string) {
  const updated = await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.uid, uid))
    .returning();
  return updated[0] ? sanitizeUser(updated[0]) : null;
}

export async function getAllUsers() {
  try {
    const rows = await db.select().from(users);
    return rows.map(r => sanitizeUser(r));
  } catch (error) {
    console.error('Database query failed in getAllUsers:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
