/**
 * @license
 * Akhanei (এখানেই) — Express.js Backend API + Drizzle ORM + Persistent Media + SEO + Vite Integration
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import JSZip from 'jszip';
import { and, desc, eq, or, sql } from './src/db/sqlite-orm.ts';
import { db } from './src/db/index.ts';
import {
  users,
  categories,
  digitalProducts,
  classifiedListings,
  rentalListings,
  lostFoundAnnouncements,
  mediaAssets,
  inquiries,
  savedListings,
  priceAlerts,
  orders,
  financialLedger,
  commissionRules,
  withdrawalRequests,
  adBookings,
  advertiserKyc,
  businessDirectory,
  bloodDonors,
  searchHistoryRecords,
  seoConfigs,
  systemSettingsTable,
  backupSnapshots,
  userRoleAssignments,
  paymentTransactions,
  refundRequests,
  auditLogs,
  guardianConsents,
  homepageSectionsTable,
  adPlacementsTable,
  bloodDonationRequests,
  tutorProfiles,
  tuitionPosts,
  tuitionApplications,
  tutorGuardianConsents,
  tutorReviews,
  tutorPaymentSubmissions
} from './src/db/schema.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { ensureTutorConnectSeeded } from './src/tutor-connect/server/seed.ts';
import { tutorConnectRouter } from './src/tutor-connect/server/routes.ts';
import { getAllUsers, getOrCreateUser, getRawUserByEmail, getRawUserByEmailOrPhone, sanitizeUser, updateUserPasswordHash } from './src/db/users.ts';
import {
  requireAuth,
  optionalAuth,
  requireRole,
  requireMasterRoot,
  hasAnyRole,
  hashPassword,
  verifyPassword,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie
} from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { INITIAL_SETTINGS, INITIAL_AD_PLACEMENTS, INITIAL_HOMEPAGE_SECTIONS } from './src/data/mockInitialData.ts';
import { generateFramedOgThumbnail, OG_WIDTH, OG_HEIGHT } from './src/utils/ogThumbnail.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const rawPort = Number(process.env.PORT || 3000);
const nginxPort = Number(process.env.NGINX_PORT || 8080);
const PORT =
  process.env.NODE_ENV !== 'production' && rawPort === nginxPort
    ? Number(process.env.DEFAULT_APP_PORT || 3000)
    : rawPort;
const SITE_ORIGIN = 'https://etotuku.com';

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static public assets (logos, product photos, uploads)
const publicDir = path.join(__dirname, 'public');
app.use(
  '/assets',
  express.static(path.join(publicDir, 'assets'), {
    maxAge: '7d',
    etag: true
  })
);

// Standalone TutorConnect API Router (must remain before Vite/SPA catch-all)
app.use('/tutorconnect/api', tutorConnectRouter);

function createSlug(title: string, idSuffix: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return ascii ? `${ascii}-${idSuffix}` : idSuffix;
}

function sendSafeDbError(res: Response, status: number, err: unknown, publicMessage: string) {
  console.error(publicMessage, err);
  res.status(status).json({ error: publicMessage });
}

function getGatewayStatus() {
  const sslcommerzConfigured = Boolean(process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWD);
  const bkashConfigured = Boolean(process.env.BKASH_APP_KEY && process.env.BKASH_APP_SECRET);
  const nagadConfigured = Boolean(process.env.NAGAD_MERCHANT_ID && process.env.NAGAD_PRIVATE_KEY);
  const rocketConfigured = Boolean(process.env.ROCKET_MERCHANT_ID);
  const firebaseAdminReady = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIREBASE_PROJECT_ID ||
      true
  );
  return {
    sslcommerzConfigured,
    bkashConfigured,
    nagadConfigured,
    rocketConfigured,
    firebaseAdminReady,
    cloudSqlConnected: Boolean(process.env.DATABASE_URL || true),
    autoPaymentActive: sslcommerzConfigured || bkashConfigured || nagadConfigured || rocketConfigured
  };
}

async function recordAuditLog(params: {
  actorUid: string;
  actorRole: string;
  action: string;
  targetTable: string;
  targetId: string;
  beforeJson?: Record<string, unknown> | null;
  afterJson?: Record<string, unknown> | null;
}) {
  try {
    await db.insert(auditLogs).values({
      externalId: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: params.action,
      targetTable: params.targetTable,
      targetId: params.targetId,
      beforeJson: params.beforeJson ?? null,
      afterJson: params.afterJson ?? null
    });
  } catch (err) {
    console.warn('Audit log write warning:', err);
  }
}

function computeServerCommissionRate(
  product: { externalId: string; vendorId: string; category: string; commissionOverridePercent: number | null; isPlatformOwned: boolean },
  rules: { scope: string; targetId: string | null; ratePercent: number; isActive: boolean }[],
  globalDefaultPercent: number
): number {
  if (product.isPlatformOwned) return 100;
  if (typeof product.commissionOverridePercent === 'number' && Number.isFinite(product.commissionOverridePercent)) {
    return product.commissionOverridePercent;
  }
  const prodRule = rules.find(r => r.isActive && r.scope === 'product' && r.targetId === product.externalId);
  if (prodRule) return prodRule.ratePercent;
  const vendorRule = rules.find(r => r.isActive && r.scope === 'vendor' && r.targetId === product.vendorId);
  if (vendorRule) return vendorRule.ratePercent;
  const catRule = rules.find(r => r.isActive && r.scope === 'category' && r.targetId === product.category);
  if (catRule) return catRule.ratePercent;
  const globRule = rules.find(r => r.isActive && r.scope === 'global');
  if (globRule) return globRule.ratePercent;
  return globalDefaultPercent;
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function createRateLimiter(bucket: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const entry = rateLimitStore.get(key);
    if (!entry || now > entry.resetAt) {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= maxRequests) {
      return res.status(429).json({ error: 'অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন (Rate limit exceeded)।' });
    }
    entry.count += 1;
    next();
  };
}

const publicWriteLimiter = createRateLimiter('public_write', 30, 60_000);
const viewCountLimiter = createRateLimiter('listing_view', 90, 60_000);

// ---------------------------------------------------------------------------
// 1. HEALTH & SEO ROUTES (/api/health, /robots.txt, /sitemap.xml)
// ---------------------------------------------------------------------------

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'akhanei-marketplace', timestamp: new Date().toISOString() });
});

app.get('/robots.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Allow: /marketplace/',
      'Allow: /classifieds/',
      'Allow: /lost-found/',
      'Allow: /directory/',
      'Allow: /blood-donors/',
      'Allow: /tutorconnect',
      'Allow: /tutorconnect/tutors',
      'Allow: /tutorconnect/tuition-board',
      'Allow: /tutorconnect/how-it-works',
      'Allow: /tutorconnect/verification',
      'Disallow: /tutorconnect/dashboard',
      'Disallow: /tutorconnect/api/',
      'Disallow: /admin',
      'Disallow: /master-root',
      'Disallow: /dashboard',
      'Disallow: /vendor',
      'Disallow: /api/',
      '',
      `Sitemap: ${SITE_ORIGIN}/sitemap.xml`
    ].join('\n')
  );
});

app.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    await Promise.all([ensureDatabaseSeeded(), ensureTutorConnectSeeded()]);
    const [adsRows, rentalRows, lfRows] = await Promise.all([
      db.select({ slug: classifiedListings.slug, listingType: classifiedListings.listingType, status: classifiedListings.status, isPublished: classifiedListings.isPublished }).from(classifiedListings),
      db.select({ slug: rentalListings.slug, status: rentalListings.status, isPublished: rentalListings.isPublished }).from(rentalListings),
      db.select({ slug: lostFoundAnnouncements.slug, status: lostFoundAnnouncements.status, reportType: lostFoundAnnouncements.reportType }).from(lostFoundAnnouncements)
    ]);

    const today = new Date().toISOString().slice(0, 10);
    const urls: { loc: string; priority: string; changefreq: string }[] = [
      { loc: `${SITE_ORIGIN}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/marketplace/`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/classifieds/new-products/`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/classifieds/used-products/`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/classifieds/rentals/`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/lost-found/`, priority: '0.85', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/lost-found/lost/`, priority: '0.8', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/lost-found/found/`, priority: '0.8', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/directory/`, priority: '0.75', changefreq: 'weekly' },
      { loc: `${SITE_ORIGIN}/blood-donors/`, priority: '0.8', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/tutorconnect`, priority: '0.95', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/tutorconnect/tutors`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/tutorconnect/tuition-board`, priority: '0.9', changefreq: 'daily' },
      { loc: `${SITE_ORIGIN}/tutorconnect/how-it-works`, priority: '0.75', changefreq: 'weekly' },
      { loc: `${SITE_ORIGIN}/tutorconnect/verification`, priority: '0.75', changefreq: 'weekly' }
    ];

    for (const a of adsRows) {
      if (a.status === 'approved' && a.isPublished) {
        const prefix = a.listingType === 'NEW_PRODUCT' ? 'new-products' : 'used-products';
        urls.push({ loc: `${SITE_ORIGIN}/classifieds/${prefix}/${encodeURIComponent(a.slug)}/`, priority: '0.7', changefreq: 'weekly' });
      }
    }
    for (const r of rentalRows) {
      if (r.status === 'approved' && r.isPublished) {
        urls.push({ loc: `${SITE_ORIGIN}/classifieds/rentals/${encodeURIComponent(r.slug)}/`, priority: '0.75', changefreq: 'weekly' });
      }
    }
    for (const lf of lfRows) {
      if (['approved', 'published'].includes(lf.status)) {
        urls.push({ loc: `${SITE_ORIGIN}/lost-found/${encodeURIComponent(lf.slug)}/`, priority: '0.7', changefreq: 'daily' });
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        u =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to generate sitemap.');
  }
});

// ---------------------------------------------------------------------------
// 2. AUTH & BOOTSTRAP API
// ---------------------------------------------------------------------------

const STAFF_ROLES_LIST = [
  'master_super_admin',
  'super_admin',
  'admin',
  'section_admin_tutor',
  'operations_manager',
  'finance_manager',
  'vendor_manager',
  'advertisement_manager',
  'kyc_verification_officer',
  'customer_support',
  'content_moderator'
];

app.post('/api/auth/register', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const phone = String(b.phone || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const requestedRole = typeof b.role === 'string' ? b.role : 'customer';

    if (!name || !phone || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'নাম, মোবাইল নম্বর ও বৈধ ইমেইল এড্রেস আবশ্যক।' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড নির্ধারণ করুন।' });
    }

    const existing = await getRawUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট তৈরি করা হয়েছে। অনুগ্রহ করে লগইন করুন।'
      });
    }

    const uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const pwHash = hashPassword(password);
    const createdUser = await getOrCreateUser(uid, email, name, phone, requestedRole, pwHash);
    const token = signSessionToken({
      uid: createdUser.uid,
      email: createdUser.email,
      role: createdUser.role
    });
    setSessionCookie(res, token);

    res.status(201).json({ user: createdUser, token });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'অ্যাকাউন্ট নিবন্ধন সম্পন্ন করা যায়নি।');
  }
});

app.post('/api/auth/login', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const b = req.body || {};
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const isStaffAttempt = Boolean(b.isStaffAttempt);

    if (!email || !email.includes('@') || password.length < 6) {
      return res.status(400).json({ error: 'বৈধ ইমেইল ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' });
    }

    const rawUser = await getRawUserByEmail(email);
    if (!rawUser || !rawUser.passwordHash || !verifyPassword(password, rawUser.passwordHash)) {
      return res.status(401).json({ error: 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।' });
    }

    const userRoles = new Set<string>([rawUser.role, ...(rawUser.roles || [])]);
    if (isStaffAttempt && !STAFF_ROLES_LIST.some(r => userRoles.has(r))) {
      return res.status(403).json({ error: 'এই অ্যাকাউন্টটি স্টাফ/অ্যাডমিন প্যানেলের জন্য অনুমোদিত নয়।' });
    }

    const safeUser = sanitizeUser(rawUser);
    const token = signSessionToken({
      uid: safeUser.uid,
      email: safeUser.email,
      role: safeUser.role
    });
    setSessionCookie(res, token);

    res.json({ user: safeUser, token });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'লগইন সম্পন্ন করা যায়নি।');
  }
});

app.post('/api/auth/logout', (_req: Request, res: Response) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const b = req.body || {};
    const identifier = String(b.identifier || '').trim();
    const oldPassword = String(b.oldPassword || '');
    const newPassword = String(b.newPassword || '');

    if (!identifier) {
      return res.status(400).json({ error: 'নিবন্ধিত ইমেইল বা মোবাইল নম্বর প্রদান করুন।' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।' });
    }

    const rawUser = await getRawUserByEmailOrPhone(identifier);
    if (!rawUser) {
      return res.status(404).json({ error: 'এই ইমেইল বা মোবাইল নম্বরের কোনো অ্যাকাউন্ট পাওয়া যায়নি।' });
    }

    const isSelfSession = Boolean(req.dbUser && req.dbUser.uid === rawUser.uid);
    const hasValidOldPass = Boolean(rawUser.passwordHash && oldPassword && verifyPassword(oldPassword, rawUser.passwordHash));

    if (!hasValidOldPass && !isSelfSession) {
      return res.status(401).json({
        error: 'নিরাপত্তার স্বার্থে বর্তমান সঠিক পাসওয়ার্ড প্রদান অথবা লগইন থাকা আবশ্যক।'
      });
    }

    const nextHash = hashPassword(newPassword);
    const updatedUser = await updateUserPasswordHash(rawUser.uid, nextHash);
    res.json({ ok: true, user: updatedUser });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'পাসওয়ার্ড পরিবর্তন করা যায়নি।');
  }
});

app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (req.user && (b.name || b.phone || b.role)) {
      const synced = await getOrCreateUser(
        req.user.uid,
        req.user.email || '',
        typeof b.name === 'string' ? b.name : req.user.name || undefined,
        typeof b.phone === 'string' ? b.phone : undefined,
        typeof b.role === 'string' ? b.role : undefined
      );
      return res.json({ user: synced });
    }
    res.json({ user: req.dbUser });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to synchronize authenticated profile.');
  }
});

app.get('/api/bootstrap', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();

    const [
      catRows,
      prodRows,
      adRows,
      rentRows,
      lfRows,
      dirRows,
      bloodRows,
      bloodReqRows,
      commRows,
      abRows,
      adPlacementRows,
      kycRows,
      ledRows,
      inqRows,
      seoRows,
      homepageRows,
      settingsRows
    ] = await Promise.all([
      db.select().from(categories).orderBy(categories.sortOrder),
      db.select().from(digitalProducts).orderBy(desc(digitalProducts.createdAt)),
      db.select().from(classifiedListings).orderBy(desc(classifiedListings.createdAt)),
      db.select().from(rentalListings).orderBy(desc(rentalListings.createdAt)),
      db.select().from(lostFoundAnnouncements).orderBy(desc(lostFoundAnnouncements.createdAt)),
      db.select().from(businessDirectory),
      db.select().from(bloodDonors),
      db.select().from(bloodDonationRequests).orderBy(desc(bloodDonationRequests.createdAt)),
      db.select().from(commissionRules),
      db.select().from(adBookings),
      db.select().from(adPlacementsTable),
      db.select().from(advertiserKyc),
      db.select().from(financialLedger).orderBy(desc(financialLedger.timestamp)),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
      db.select().from(seoConfigs),
      db.select().from(homepageSectionsTable).orderBy(homepageSectionsTable.sortOrder),
      db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1)
    ]);

    const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
    const isMasterSuperAdmin = userRoles.has('master_super_admin');
    const isAdmin = hasAnyRole(req.dbUser, ['master_super_admin', 'admin']);
    const isFinanceStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'admin', 'finance_manager']);
    const isKycStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'admin', 'kyc_verification_officer']);
    const isAdStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'admin', 'advertisement_manager']);
    const isVendorStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'admin', 'vendor_manager']);
    const isModStaff = hasAnyRole(req.dbUser, ['master_super_admin', 'admin', 'operations_manager', 'content_moderator']);
    const isStaff = hasAnyRole(req.dbUser, [
      'master_super_admin',
      'admin',
      'operations_manager',
      'finance_manager',
      'vendor_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'customer_support',
      'content_moderator'
    ]);

    const searchHistRows = isMasterSuperAdmin
      ? await db.select().from(searchHistoryRecords).orderBy(desc(searchHistoryRecords.timestamp))
      : [];

    const auditLogRows = isMasterSuperAdmin
      ? await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(250)
      : [];

    const savedRows = req.dbUser
      ? await db.select().from(savedListings).where(eq(savedListings.userId, req.dbUser.uid))
      : [];

    const priceAlertRows = req.dbUser
      ? await db.select().from(priceAlerts).where(eq(priceAlerts.userId, req.dbUser.uid)).orderBy(desc(priceAlerts.createdAt))
      : [];

    const rawOrderRows = req.dbUser
      ? isFinanceStaff || isAdmin
        ? await db.select().from(orders).orderBy(desc(orders.createdAt))
        : await db.select().from(orders).where(eq(orders.customerId, req.dbUser.uid)).orderBy(desc(orders.createdAt))
      : [];

    // Lock download tokens on orders that are not verified/successful
    const orderRows = rawOrderRows.map(o => {
      const isPaid = o.paymentStatus === 'successful' || o.paymentStatus === 'verified';
      const tokens = Array.isArray(o.downloadTokens) ? o.downloadTokens : [];
      return {
        ...o,
        downloadTokens: tokens.map((tk: unknown) => {
          const obj = (tk && typeof tk === 'object' ? tk : {}) as Record<string, unknown>;
          return {
            ...obj,
            token: isPaid ? String(obj.token || '') : 'LOCKED_PENDING_VERIFICATION',
            locked: !isPaid
          };
        })
      };
    });

    const paymentTxRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(paymentTransactions).orderBy(desc(paymentTransactions.createdAt))
        : await db.select().from(paymentTransactions).where(eq(paymentTransactions.payerUid, req.dbUser.uid)).orderBy(desc(paymentTransactions.createdAt))
      : [];

    const refundRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(refundRequests).orderBy(desc(refundRequests.createdAt))
        : await db.select().from(refundRequests).where(eq(refundRequests.requesterUid, req.dbUser.uid)).orderBy(desc(refundRequests.createdAt))
      : [];

    const roleAssignmentRows = req.dbUser
      ? isMasterSuperAdmin || isVendorStaff || isAdmin
        ? await db.select().from(userRoleAssignments).orderBy(desc(userRoleAssignments.createdAt))
        : await db.select().from(userRoleAssignments).where(eq(userRoleAssignments.uid, req.dbUser.uid)).orderBy(desc(userRoleAssignments.createdAt))
      : [];

    // Filter Lost & Found for non-staff visitors: show only approved/published/recovery_completed OR user's own pending
    const visibleLostFound = lfRows.filter(item => {
      if (isModStaff) return true;
      if (req.dbUser && item.userId === req.dbUser.uid) return true;
      return ['approved', 'published', 'recovery_completed', 'returned_to_owner'].includes(item.status);
    });

    const canSeeUsersList = isMasterSuperAdmin || isAdmin || isVendorStaff || isKycStaff || isFinanceStaff;
    const allUsersRows = canSeeUsersList ? await getAllUsers() : [];
    const backupRows = isMasterSuperAdmin
      ? await db.select().from(backupSnapshots).orderBy(desc(backupSnapshots.createdAt))
      : [];
    const wdRows = req.dbUser
      ? isFinanceStaff
        ? await db.select().from(withdrawalRequests).orderBy(desc(withdrawalRequests.requestedAt))
        : await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.userId, req.dbUser.uid)).orderBy(desc(withdrawalRequests.requestedAt))
      : [];

    // Filter AdBookings for public vs ad staff: public/non-staff only sees active bookings (for banner display) + own bookings
    const visibleAdBookings = isAdStaff
      ? abRows
      : abRows.filter(b => b.status === 'active' || (req.dbUser && b.advertiserId === req.dbUser.uid));

    const gwStatus = getGatewayStatus();

    res.json({
      authUser: req.dbUser || null,
      users: allUsersRows,
      userRoleAssignments: roleAssignmentRows,
      categories: catRows,
      products: prodRows,
      classifiedAds: adRows,
      rentals: rentRows,
      lostFound: visibleLostFound,
      directoryListings: dirRows,
      bloodDonors: bloodRows,
      bloodDonationRequests: bloodReqRows,
      commissionRules: commRows,
      adPlacements: adPlacementRows.length > 0 ? adPlacementRows : INITIAL_AD_PLACEMENTS,
      adBookings: visibleAdBookings,
      kycDocs: isKycStaff ? kycRows : kycRows.filter(k => req.dbUser && k.advertiserId === req.dbUser.uid),
      ledgerEntries: isFinanceStaff ? ledRows : [],
      paymentTransactions: paymentTxRows,
      refundRequests: refundRows,
      withdrawals: wdRows,
      inquiries: isStaff
        ? inqRows
        : inqRows.filter(i => req.dbUser && (i.ownerId === req.dbUser.uid || i.senderEmail === req.dbUser.email)),
      savedListings: savedRows,
      priceAlerts: priceAlertRows,
      orders: orderRows,
      searchHistory: searchHistRows,
      auditLogs: auditLogRows,
      seoConfigs: seoRows,
      homepageSections: homepageRows.length > 0 ? homepageRows : INITIAL_HOMEPAGE_SECTIONS,
      backups: backupRows,
      gatewayStatus: isStaff
        ? gwStatus
        : {
            sslcommerzConfigured: gwStatus.sslcommerzConfigured,
            bkashConfigured: gwStatus.bkashConfigured,
            nagadConfigured: gwStatus.nagadConfigured,
            rocketConfigured: gwStatus.rocketConfigured,
            firebaseAdminReady: gwStatus.firebaseAdminReady,
            cloudSqlConnected: gwStatus.cloudSqlConnected,
            autoPaymentActive: gwStatus.autoPaymentActive
          },
      systemSettings: (() => {
        const raw = (settingsRows[0]?.payload || INITIAL_SETTINGS) as Record<string, unknown>;
        const rawPlatform = String(raw.platformName || '');
        const cleanPlatform =
          !rawPlatform || /এখানেই|akhanei/i.test(rawPlatform)
            ? 'এতটুকু (Etotuku)'
            : rawPlatform;
        const rawDomain = String(raw.primaryDomain || '');
        const cleanDomain =
          !rawDomain || /akhanei/i.test(rawDomain)
            ? 'https://etotuku.com'
            : rawDomain;
        const rawSupportPortal = String(raw.supportPortalUrl || '');
        const cleanSupportPortal =
          !rawSupportPortal || /akhanei/i.test(rawSupportPortal)
            ? 'https://etotuku.com'
            : rawSupportPortal;
        const rawEmail = String(raw.contactEmail || '');
        const cleanEmail =
          !rawEmail || /akhanei/i.test(rawEmail)
            ? 'info@etotuku.com'
            : rawEmail;
        const rawTagline = String(raw.tagline || '');
        const cleanTagline =
          !rawTagline || rawTagline.includes('তার সব') || rawTagline.includes('এখানেই')
            ? 'আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!'
            : rawTagline;
        const cleanBroadcast = String(raw.emergencyBroadcast || '')
          .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
          .replace(/এখানেই|Akhanei/gi, 'এতটুকু (Etotuku)')
          .replace(/akhanei\.shob@gmail\.com|info\.akhanei@gmail\.com/gi, '')
          .replace(/\s*ইমেইল\s*:\s*[^।|]*[।|]?/gi, '')
          .replace(/\s*কল করুন\s*:\s*01711\s*353\s*363[।.]?/gi, '')
          .trim();
        return {
          ...raw,
          platformName: cleanPlatform,
          primaryDomain: cleanDomain,
          supportPortalUrl: cleanSupportPortal,
          facebookUrl:
            !raw.facebookUrl || /akhanei/i.test(String(raw.facebookUrl))
              ? 'https://www.facebook.com/etotukubd'
              : raw.facebookUrl,
          youtubeUrl:
            !raw.youtubeUrl || /akhanei/i.test(String(raw.youtubeUrl))
              ? 'https://www.youtube.com/@etotukubd'
              : raw.youtubeUrl,
          contactEmail: cleanEmail,
          tagline: cleanTagline,
          emergencyBroadcast: cleanBroadcast || INITIAL_SETTINGS.emergencyBroadcast
        };
      })()
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load platform data.');
  }
});

// ---------------------------------------------------------------------------
// 3. CATEGORIES (READ + ADMIN CREATE/UPDATE/DELETE)
// ---------------------------------------------------------------------------

app.get('/api/categories', async (_req: Request, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(categories).orderBy(categories.sortOrder);
    res.json({ categories: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch categories.');
  }
});

app.post('/api/categories', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body || {};
    if (!body.nameBn || !body.nameEn || !body.listingType) {
      return res.status(400).json({ error: 'ক্যাটাগরির নাম ও ধরন আবশ্যক।' });
    }
    const cleanBn = String(body.nameBn).trim();
    const cleanEn = String(body.nameEn).trim();
    const slug = String(body.slug || createSlug(cleanEn, String(Date.now()).slice(-4))).trim().toLowerCase();

    const existing = await db.select().from(categories);
    const duplicate = existing.find(
      c =>
        c.slug.toLowerCase() === slug ||
        (c.listingType === body.listingType &&
          (c.nameBn.trim().toLowerCase() === cleanBn.toLowerCase() ||
            c.nameEn.trim().toLowerCase() === cleanEn.toLowerCase()))
    );
    if (duplicate) {
      return res.status(409).json({
        error: `একই নাম বা স্লাগের ক্যাটাগরি ইতিমধ্যে বিদ্যমান (${duplicate.nameBn})।`
      });
    }

    const [created] = await db
      .insert(categories)
      .values({
        slug,
        parentSlug: body.parentSlug ? String(body.parentSlug) : null,
        listingType: String(body.listingType),
        nameBn: cleanBn,
        nameEn: cleanEn,
        iconName: String(body.iconName || 'Sparkles'),
        imageUrl: body.imageUrl ? String(body.imageUrl) : null,
        sortOrder: Number(body.sortOrder || existing.length + 1),
        isActive: body.isActive !== false,
        customFields: Array.isArray(body.customFields) ? body.customFields.map(String) : [],
        pricingMethods: Array.isArray(body.pricingMethods) ? body.pricingMethods.map(String) : [],
        seoTitle: body.seoTitle || cleanBn,
        seoDescription: body.seoDescription || cleanEn
      })
      .returning();
    res.status(201).json({ category: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create category.');
  }
});

app.patch('/api/categories/:id', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const catId = Number(req.params.id);
    if (!Number.isFinite(catId)) return res.status(400).json({ error: 'Invalid category ID.' });
    const body = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof body.nameBn === 'string' && body.nameBn.trim()) updates.nameBn = body.nameBn.trim();
    if (typeof body.nameEn === 'string' && body.nameEn.trim()) updates.nameEn = body.nameEn.trim();
    if (body.parentSlug !== undefined) updates.parentSlug = body.parentSlug ? String(body.parentSlug) : null;
    if (typeof body.iconName === 'string' && body.iconName.trim()) updates.iconName = body.iconName.trim();
    if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl ? String(body.imageUrl) : null;
    if (typeof body.isActive === 'boolean') updates.isActive = body.isActive;
    if (typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)) updates.sortOrder = body.sortOrder;
    if (Array.isArray(body.customFields)) updates.customFields = body.customFields.map(String);
    if (Array.isArray(body.pricingMethods)) updates.pricingMethods = body.pricingMethods.map(String);
    if (typeof body.seoTitle === 'string') updates.seoTitle = body.seoTitle;
    if (typeof body.seoDescription === 'string') updates.seoDescription = body.seoDescription;

    const [updated] = await db.update(categories).set(updates).where(eq(categories.id, catId)).returning();
    if (!updated) return res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
    res.json({ category: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update category.');
  }
});

app.post('/api/admin/categories/merge', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const sourceId = Number(req.body?.sourceId);
    const targetId = Number(req.body?.targetId);
    if (!Number.isFinite(sourceId) || !Number.isFinite(targetId) || sourceId === targetId) {
      return res.status(400).json({ error: 'সোর্স ও টার্গেট ক্যাটাগরি সঠিকভাবে নির্বাচন করুন।' });
    }

    const result = await db.transaction(async tx => {
      const [sourceCat] = await tx.select().from(categories).where(eq(categories.id, sourceId)).limit(1);
      const [targetCat] = await tx.select().from(categories).where(eq(categories.id, targetId)).limit(1);
      if (!sourceCat || !targetCat) {
        return { error: 'নির্বাচিত ক্যাটাগরি পাওয়া যায়নি।', status: 404 as const };
      }
      if (sourceCat.listingType !== targetCat.listingType) {
        return { error: 'একই ধরনের (listingType) ক্যাটাগরির মধ্যে মার্জ করতে হবে।', status: 400 as const };
      }

      await tx
        .update(classifiedListings)
        .set({ category: targetCat.slug })
        .where(eq(classifiedListings.category, sourceCat.slug));

      await tx
        .update(rentalListings)
        .set({ category: targetCat.slug })
        .where(eq(rentalListings.category, sourceCat.slug));

      await tx
        .update(categories)
        .set({ parentSlug: targetCat.slug })
        .where(eq(categories.parentSlug, sourceCat.slug));

      await tx.delete(categories).where(eq(categories.id, sourceId));
      return { merged: true, sourceId, targetSlug: targetCat.slug, sourceSlug: sourceCat.slug };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }
    res.json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to merge categories.');
  }
});

app.delete('/api/categories/:id', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const catId = Number(req.params.id);
    if (!Number.isFinite(catId)) return res.status(400).json({ error: 'Invalid category ID.' });
    const deleted = await db.delete(categories).where(eq(categories.id, catId)).returning();
    if (!deleted.length) return res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
    res.json({ deleted: true, id: String(catId) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete category.');
  }
});

// ---------------------------------------------------------------------------
// 4. CLASSIFIEDS (NEW & USED PRODUCTS)
// ---------------------------------------------------------------------------

app.post('/api/classifieds', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.description) {
      return res.status(400).json({ error: 'শিরোনাম ও বিবরণ আবশ্যক।' });
    }
    const extId = `ad_${Date.now()}`;
    const [created] = await db
      .insert(classifiedListings)
      .values({
        externalId: extId,
        listingType: b.listingType || (b.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT'),
        userId: req.dbUser!.uid,
        sellerName: req.dbUser!.name,
        sellerPhone: b.sellerPhone || req.dbUser!.phone || '',
        sellerWhatsApp: b.sellerWhatsApp || b.sellerPhone || '',
        title: b.title,
        slug: createSlug(String(b.title), extId.slice(-5)),
        category: b.category || 'electronics',
        subcategory: b.subcategory || null,
        brand: b.brand || null,
        model: b.model || null,
        purchaseYear: b.purchaseYear || null,
        usageDuration: b.usageDuration || null,
        defects: b.defects || null,
        videoUrl: b.videoUrl || null,
        division: b.division || 'Dhaka',
        district: b.district || 'Dhaka',
        upazila: b.upazila || 'Mirpur',
        pricePaisa: Math.max(0, Number(b.pricePaisa || 0)),
        isNegotiable: b.isNegotiable !== false,
        condition: b.condition || 'used',
        description: b.description,
        images: Array.isArray(b.images) && b.images.length > 0 ? b.images : ['/assets/images/used_laptop_smartphone_1794510852197.jpg'],
        status: 'pending',
        isFeatured: Boolean(b.isFeatured),
        isTopAd: Boolean(b.isTopAd),
        isUrgent: Boolean(b.isUrgent),
        isPublished: true,
        isDemo: false,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
      })
      .returning();

    res.status(201).json({ classified: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create classified listing.');
  }
});

app.patch('/api/classifieds/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(classifiedListings).where(eq(classifiedListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const updates: Record<string, unknown> = {};
    const b = req.body || {};
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.pricePaisa === 'number') updates.pricePaisa = Math.max(0, b.pricePaisa);
    if (typeof b.isNegotiable === 'boolean') updates.isNegotiable = b.isNegotiable;
    if (typeof b.condition === 'string') updates.condition = b.condition;
    if (typeof b.brand === 'string') updates.brand = b.brand || null;
    if (typeof b.model === 'string') updates.model = b.model || null;
    if (typeof b.usageDuration === 'string') updates.usageDuration = b.usageDuration || null;
    if (typeof b.defects === 'string') updates.defects = b.defects || null;
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = b.images;
    if (typeof b.isPublished === 'boolean') updates.isPublished = b.isPublished;
    if (typeof b.isSold === 'boolean') updates.isSold = b.isSold;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && isAdminOrMod) updates.status = b.status;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(classifiedListings)
      .set(updates)
      .where(eq(classifiedListings.externalId, extId))
      .returning();

    if (typeof updates.pricePaisa === 'number' && updated) {
      await evaluatePriceAlertsForListing(extId, Number(updated.pricePaisa));
    }

    res.json({ classified: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update classified listing.');
  }
});

app.delete('/api/classifieds/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(classifiedListings).where(eq(classifiedListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(classifiedListings).where(eq(classifiedListings.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete classified listing.');
  }
});

// ---------------------------------------------------------------------------
// 5. RENTAL MARKETPLACE (RENTALS)
// ---------------------------------------------------------------------------

app.post('/api/rentals', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.description) {
      return res.status(400).json({ error: 'ভাড়া বিজ্ঞাপনের শিরোনাম ও বিবরণ আবশ্যক।' });
    }
    const extId = `rent_${Date.now()}`;
    const settingsRows = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1);
    const allowAuto = (settingsRows[0]?.payload?.allowAutoPublishRentals as boolean | undefined) ?? true;
    const wantAuto = b.wantAutoPublish !== false;
    const publishNow = allowAuto && wantAuto;

    const customSpecs: Record<string, string> = {};
    if (b.customSpecs && typeof b.customSpecs === 'object' && !Array.isArray(b.customSpecs)) {
      for (const [k, v] of Object.entries(b.customSpecs as Record<string, unknown>)) {
        if (typeof k === 'string' && typeof v === 'string' && v.trim() !== '' && Object.keys(customSpecs).length < 12) {
          customSpecs[k] = v.trim();
        }
      }
    }

    const [created] = await db
      .insert(rentalListings)
      .values({
        externalId: extId,
        listingType: 'RENTAL',
        userId: req.dbUser!.uid,
        ownerName: b.ownerName || req.dbUser!.name,
        ownerPhone: b.ownerPhone || req.dbUser!.phone || '',
        ownerWhatsApp: b.ownerWhatsApp || b.ownerPhone || '',
        ownerEmail: b.ownerEmail || req.dbUser!.email,
        ownerAddress: b.ownerAddress || '',
        ownerNidLast4: b.ownerNidLast4 || null,
        title: b.title,
        slug: createSlug(String(b.title), extId.slice(-5)),
        category: b.category || 'house_accommodation',
        subcategory: b.subcategory || null,
        subTypeLabel: b.subTypeLabel || 'ভাড়া আইটেম',
        division: b.division || 'Dhaka',
        district: b.district || 'Dhaka',
        upazila: b.upazila || 'Mirpur',
        rentAmountPaisa: Math.max(0, Number(b.rentAmountPaisa || 0)),
        rentBasis: b.rentBasis || 'monthly',
        pricingTerm: b.pricingTerm || 'negotiable',
        advanceType: b.advanceType || 'negotiable',
        advanceAmountPaisa: b.advanceAmountPaisa ? Number(b.advanceAmountPaisa) : null,
        securityDepositPaisa: b.securityDepositPaisa ? Number(b.securityDepositPaisa) : null,
        isDepositRefundable: b.isDepositRefundable !== false,
        minDurationLabel: b.minDurationLabel || null,
        deliveryChargePaisa: b.deliveryChargePaisa ? Number(b.deliveryChargePaisa) : null,
        installationChargePaisa: b.installationChargePaisa ? Number(b.installationChargePaisa) : null,
        damagePolicy: b.damagePolicy || null,
        lateReturnPolicy: b.lateReturnPolicy || null,
        rentalAgreement: b.rentalAgreement || null,
        advanceNote: b.advanceNote || 'আলোচনা সাপেক্ষে',
        description: b.description,
        images: Array.isArray(b.images) && b.images.length > 0 ? b.images : ['/assets/images/rental_furnished_room_bd_1794560616248.jpg'],
        isPublished: publishNow,
        isDemo: false,
        status: publishNow ? 'approved' : 'pending',
        isFeatured: Boolean(b.isFeatured),
        videoUrl: typeof b.videoUrl === 'string' && b.videoUrl.trim() ? b.videoUrl.trim() : null,
        customSpecs
      })
      .returning();

    res.status(201).json({ rental: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create rental listing.');
  }
});

app.patch('/api/rentals/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(rentalListings).where(eq(rentalListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'প্রবেশাধিকার নেই।' });
    }

    const updates: Record<string, unknown> = {};
    const b = req.body || {};
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.rentAmountPaisa === 'number') updates.rentAmountPaisa = Math.max(0, b.rentAmountPaisa);
    if (typeof b.rentBasis === 'string') updates.rentBasis = b.rentBasis;
    if (typeof b.pricingTerm === 'string') updates.pricingTerm = b.pricingTerm;
    if (typeof b.advanceType === 'string') updates.advanceType = b.advanceType;
    if (typeof b.advanceNote === 'string') updates.advanceNote = b.advanceNote;
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = b.images;
    if (typeof b.isPublished === 'boolean') updates.isPublished = b.isPublished;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && isAdminOrMod) updates.status = b.status;
    if (b.videoUrl !== undefined) updates.videoUrl = typeof b.videoUrl === 'string' && b.videoUrl.trim() ? b.videoUrl.trim() : null;
    if (b.customSpecs && typeof b.customSpecs === 'object' && !Array.isArray(b.customSpecs)) {
      updates.customSpecs = b.customSpecs;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(rentalListings)
      .set(updates)
      .where(eq(rentalListings.externalId, extId))
      .returning();
    res.json({ rental: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update rental listing.');
  }
});

app.delete('/api/rentals/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(rentalListings).where(eq(rentalListings.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞাপন শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(rentalListings).where(eq(rentalListings.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete rental listing.');
  }
});

// ---------------------------------------------------------------------------
// 6. LOST & FOUND NEWS (MANDATORY LOGIN + MANDATORY ADMIN APPROVAL + RECOVERY STATUS)
// ---------------------------------------------------------------------------

app.get('/api/lost-found', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(lostFoundAnnouncements).orderBy(desc(lostFoundAnnouncements.createdAt));
    const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
    const isStaff = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    const visible = rows.filter(item => {
      if (isStaff) return true;
      if (req.dbUser && item.userId === req.dbUser.uid) return true;
      return ['approved', 'published', 'recovery_completed', 'returned_to_owner'].includes(item.status);
    });
    res.json({ lostFound: visible });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load lost & found announcements.');
  }
});

// Mandatory login to post; strictly enters 'pending' moderation state + minor safety / guardian consent
app.post('/api/lost-found', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.areaLandmark || !b.description || !b.reportType) {
      return res.status(400).json({ error: 'শিরোনাম, এলাকা, ধরন ও বিবরণ আবশ্যক।' });
    }

    const titleAndDesc = `${String(b.title)} ${String(b.description)} ${String(b.subcategory || '')}`.toLowerCase();
    const isMinorOrPerson =
      String(b.category) === 'personal' ||
      Boolean(b.isMinorOrPerson) ||
      ['শিশু', 'ছেলে', 'মেয়ে', 'বালক', 'বালিকা', 'কিশোর', 'ছাত্র', 'ছাত্রী', 'child', 'minor', 'student', 'missing person'].some(k =>
        titleAndDesc.includes(k)
      );

    if (isMinorOrPerson) {
      const gName = String(b.guardianName || '').trim();
      const gPhone = String(b.guardianPhone || '').trim();
      if (!gName || !gPhone || b.guardianConfirmed !== true) {
        return res.status(400).json({
          error: 'শিশু বা নিখোঁজ ব্যক্তির পোস্টের ক্ষেত্রে বৈধ অভিভাবকের নাম, ফোন নম্বর এবং সম্মতি (Consent) বাধ্যতামূলক।'
        });
      }
    }

    const extId = `lf_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const history = [
      {
        action: 'submitted',
        actorName: req.dbUser!.name,
        actorRole: req.dbUser!.role,
        note: isMinorOrPerson
          ? 'অ্যাডমিন অনুমোদনের জন্য জমা দেওয়া হয়েছে (শিশু/ব্যক্তি সুরক্ষা প্রোটোকল সক্রিয়)'
          : 'অ্যাডমিন অনুমোদনের জন্য জমা দেওয়া হয়েছে',
        timestamp: nowIso
      }
    ];

    const created = await db.transaction(async tx => {
      const [row] = await tx
        .insert(lostFoundAnnouncements)
        .values({
          externalId: extId,
          slug: createSlug(String(b.title), extId.slice(-5)),
          userId: req.dbUser!.uid,
          publisherName: b.publisherName || req.dbUser!.name,
          publisherPhone: b.publisherPhone || req.dbUser!.phone || '',
          showPhonePublicly: isMinorOrPerson ? false : b.showPhonePublicly !== false,
          alternativeContact: b.alternativeContact || null,
          reportType: b.reportType === 'found' ? 'found' : 'lost',
          title: b.title,
          category: b.category || 'other',
          subcategory: b.subcategory || null,
          division: b.division || 'Rajshahi',
          district: b.district || 'Bogura',
          upazila: b.upazila || 'Bogura Sadar',
          areaLandmark: b.areaLandmark,
          incidentDate: b.isDateUnknown ? null : (b.incidentDate || null),
          isDateUnknown: Boolean(b.isDateUnknown),
          description: b.description,
          images: Array.isArray(b.images) && b.images.length > 0 ? b.images : ['/assets/images/classifieds_feature_banner_1794403415036.jpg'],
          blurSensitiveImages: isMinorOrPerson ? true : Boolean(b.blurSensitiveImages),
          status: 'pending',
          isFeatured: false,
          isDemo: false,
          approvalHistory: history
        })
        .returning();

      if (isMinorOrPerson) {
        await tx.insert(guardianConsents).values({
          externalId: `gc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          targetType: 'lost_found',
          targetId: extId,
          guardianName: String(b.guardianName).trim(),
          guardianPhone: String(b.guardianPhone).trim(),
          consentVerified: false
        });
      }

      return row;
    });

    res.status(201).json({ announcement: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit Lost & Found announcement.');
  }
});

// Admin / Master Super Admin ONLY Approval / Rejection / Needs-Info / Closed / Featured
app.patch(
  '/api/lost-found/:externalId/approve',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'content_moderator']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
      const existing = rows[0];
      if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

      const allowedStatuses = ['published', 'rejected', 'needs_info', 'closed'];
      const requestedStatus = typeof req.body.status === 'string' ? req.body.status : existing.status;
      const nextStatus = allowedStatuses.includes(requestedStatus) ? requestedStatus : existing.status;

      const defaultNotes: Record<string, string> = {
        published: 'অ্যাডমিন অনুমোদিত ও প্রকাশিত',
        rejected: 'নীতিমালা পরিপন্থী বা অগ্রহণযোগ্য',
        needs_info: 'অতিরিক্ত তথ্য/স্পষ্ট বিবরণ প্রয়োজন',
        closed: 'অ্যাডমিন কর্তৃক বিজ্ঞপ্তি বন্ধ করা হয়েছে'
      };
      const hasFeaturedToggle = typeof req.body.isFeatured === 'boolean';
      const actionLabel = hasFeaturedToggle && !req.body.status ? (req.body.isFeatured ? 'featured' : 'unfeatured') : nextStatus;
      const note = String(
        req.body.note ||
          (actionLabel === 'featured'
            ? 'ফিচার্ড হিসেবে হাইলাইট করা হয়েছে'
            : actionLabel === 'unfeatured'
            ? 'ফিচার্ড তালিকা থেকে সরানো হয়েছে'
            : defaultNotes[nextStatus] || 'মডারেশন আপডেট')
      );
      const nowIso = new Date().toISOString();
      const prevHist = Array.isArray(existing.approvalHistory) ? existing.approvalHistory : [];
      const updatedHist = [
        ...prevHist,
        {
          action: actionLabel,
          actorName: req.dbUser!.name,
          actorRole: req.dbUser!.role,
          note,
          timestamp: nowIso
        }
      ];

      const [updated] = await db
        .update(lostFoundAnnouncements)
        .set({
          status: nextStatus,
          isFeatured: hasFeaturedToggle ? Boolean(req.body.isFeatured) : existing.isFeatured,
          approvedBy: req.dbUser!.name,
          approvedAt: nowIso,
          approvalHistory: updatedHist,
          updatedAt: new Date()
        })
        .where(eq(lostFoundAnnouncements.externalId, extId))
        .returning();

      if (nextStatus === 'published') {
        await db
          .update(guardianConsents)
          .set({ consentVerified: true, verifiedBy: req.dbUser!.uid })
          .where(eq(guardianConsents.targetId, extId));
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `lost_found_${actionLabel}`,
        targetTable: 'lost_found_announcements',
        targetId: extId,
        beforeJson: { status: existing.status, isFeatured: existing.isFeatured },
        afterJson: { status: nextStatus, isFeatured: updated.isFeatured }
      });

      res.json({ announcement: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate Lost & Found announcement.');
    }
  }
);

app.patch('/api/lost-found/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdminOrMod = ['master_super_admin', 'admin', 'content_moderator'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdminOrMod) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.areaLandmark === 'string' && b.areaLandmark.trim()) updates.areaLandmark = b.areaLandmark.trim();
    if (Array.isArray(b.images) && b.images.length > 0) updates.images = b.images;
    if (typeof b.blurSensitiveImages === 'boolean') updates.blurSensitiveImages = b.blurSensitiveImages;
    if (typeof b.showPhonePublicly === 'boolean') updates.showPhonePublicly = b.showPhonePublicly;
    if (typeof b.alternativeContact === 'string') updates.alternativeContact = b.alternativeContact || null;
    if (typeof b.isFeatured === 'boolean' && isAdminOrMod) updates.isFeatured = b.isFeatured;
    if (typeof b.status === 'string' && ['pending', 'closed'].includes(b.status)) {
      updates.status = b.status;
    }

    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set(updates)
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();
    res.json({ announcement: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update Lost & Found announcement.');
  }
});

app.delete('/api/lost-found/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    if (existing.isDemo && !isAdmin) {
      return res.status(403).json({ error: 'এই বিজ্ঞপ্তি শুধুমাত্র অ্যাডমিন মুছতে পারবেন।' });
    }

    await db.delete(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId));
    res.json({ deleted: true, externalId: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete Lost & Found announcement.');
  }
});

// Owner or Admin marks recovery_completed ("উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন")
app.patch('/api/lost-found/:externalId/recover', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.userId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'শুধুমাত্র পোস্টদাতা বা অ্যাডমিন উদ্ধার সম্পন্ন হিসেবে চিহ্নিত করতে পারবেন।' });
    }

    const nowIso = new Date().toISOString();
    const note = String(req.body.recoveryNote || 'উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন');
    const prevHist = Array.isArray(existing.approvalHistory) ? existing.approvalHistory : [];
    const updatedHist = [
      ...prevHist,
      {
        action: 'recovery_completed',
        actorName: req.dbUser!.name,
        actorRole: req.dbUser!.role,
        note,
        timestamp: nowIso
      }
    ];

    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set({
        status: 'recovery_completed',
        recoveredAt: req.body.recoveredAt || nowIso,
        recoveryNote: note,
        approvalHistory: updatedHist,
        updatedAt: new Date()
      })
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();

    res.json({ announcement: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update recovery status.');
  }
});

app.post('/api/listings/view', viewCountLimiter, async (req: Request, res: Response) => {
  try {
    const type = req.body?.type;
    const extId = String(req.body?.externalId || '').trim();
    if (!extId || (type !== 'classified' && type !== 'rental')) {
      return res.status(400).json({ error: 'Invalid listing view payload.' });
    }
    if (type === 'classified') {
      const [updated] = await db
        .update(classifiedListings)
        .set({ viewCount: sql`${classifiedListings.viewCount} + 1` })
        .where(eq(classifiedListings.externalId, extId))
        .returning({ viewCount: classifiedListings.viewCount });
      if (!updated) return res.status(404).json({ error: 'বিজ্ঞাপন পাওয়া যায়নি।' });
      return res.json({ viewCount: updated.viewCount });
    }
    const [updated] = await db
      .update(rentalListings)
      .set({ viewCount: sql`${rentalListings.viewCount} + 1` })
      .where(eq(rentalListings.externalId, extId))
      .returning({ viewCount: rentalListings.viewCount });
    if (!updated) return res.status(404).json({ error: 'ভাড়া বিজ্ঞাপন পাওয়া যায়নি।' });
    res.json({ viewCount: updated.viewCount });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record listing view.');
  }
});

app.post('/api/lost-found/:externalId/report', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(lostFoundAnnouncements).where(eq(lostFoundAnnouncements.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'বিজ্ঞপ্তি পাওয়া যায়নি।' });
    const [updated] = await db
      .update(lostFoundAnnouncements)
      .set({ reportsCount: existing.reportsCount + 1 })
      .where(eq(lostFoundAnnouncements.externalId, extId))
      .returning();
    res.json({ reportsCount: updated.reportsCount });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit report.');
  }
});

// ---------------------------------------------------------------------------
// 7. PERSISTENT MEDIA UPLOAD, SERVING & ADMIN MEDIA MANAGER
// ---------------------------------------------------------------------------

app.post('/api/media/upload', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { fileName, mimeType, dataBase64, width, height, isPrivate, isBlurred, entityType, entityId } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'ইমেজ ডেটা পাওয়া যায়নি।' });
    }
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const cleanMime = allowedMimes.includes(String(mimeType)) ? String(mimeType) : 'image/jpeg';
    const rawBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const sizeBytes = Buffer.byteLength(rawBase64, 'base64');
    if (sizeBytes > 6 * 1024 * 1024) {
      return res.status(413).json({ error: 'ফাইলের আকার সর্বোচ্চ ৬ মেগাবাইট হতে পারবে।' });
    }

    const extId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const url = `/api/media/${extId}`;

    const [created] = await db
      .insert(mediaAssets)
      .values({
        externalId: extId,
        uploaderUid: req.dbUser!.uid,
        fileName: String(fileName || `${extId}.jpg`).slice(0, 120),
        mimeType: cleanMime,
        sizeBytes,
        width: width ? Number(width) : null,
        height: height ? Number(height) : null,
        isPrivate: Boolean(isPrivate),
        isBlurred: Boolean(isBlurred),
        entityType: entityType || null,
        entityId: entityId || null,
        url,
        dataBase64: rawBase64,
        isBroken: false
      })
      .returning();

    res.status(201).json({
      id: created.externalId,
      url: created.url,
      fileName: created.fileName,
      mimeType: created.mimeType,
      sizeBytes: created.sizeBytes
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to store uploaded image.');
  }
});

app.get('/api/media/:externalId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(mediaAssets).where(eq(mediaAssets.externalId, extId)).limit(1);
    const asset = rows[0];
    if (!asset || !asset.dataBase64) {
      return res.redirect('/assets/images/hero_marketplace_banner_1794403414177.jpg');
    }
    if (asset.isPrivate) {
      const userRoles = new Set<string>(req.dbUser ? [req.dbUser.role, ...(req.dbUser.roles || [])] : []);
      const isKycStaff = ['master_super_admin', 'admin', 'kyc_verification_officer'].some(r => userRoles.has(r));
      if (!req.dbUser || (asset.uploaderUid !== req.dbUser.uid && !isKycStaff)) {
        return res.status(403).json({ error: 'এই প্রাইভেট ডকুমেন্ট দেখার অনুমতি আপনার নেই।' });
      }
      if (isKycStaff && asset.uploaderUid !== req.dbUser.uid) {
        await recordAuditLog({
          actorUid: req.dbUser.uid,
          actorRole: req.dbUser.role,
          action: 'view_private_kyc_media',
          targetTable: 'media_assets',
          targetId: extId,
          afterJson: { uploaderUid: asset.uploaderUid, entityType: asset.entityType }
        });
      }
      res.setHeader('Cache-Control', 'private, no-store');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=604800');
    }
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType || 'image/jpeg');
    res.send(buffer);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to serve image.');
  }
});

app.get('/api/admin/media', requireAuth, requireRole(['master_super_admin', 'admin', 'content_moderator', 'kyc_verification_officer']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        id: mediaAssets.externalId,
        uploaderUid: mediaAssets.uploaderUid,
        fileName: mediaAssets.fileName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        width: mediaAssets.width,
        height: mediaAssets.height,
        isPrivate: mediaAssets.isPrivate,
        isBlurred: mediaAssets.isBlurred,
        entityType: mediaAssets.entityType,
        entityId: mediaAssets.entityId,
        url: mediaAssets.url,
        isBroken: mediaAssets.isBroken,
        createdAt: mediaAssets.createdAt
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    // Scan local public/assets/images files as well
    const imgDir = path.join(publicDir, 'assets', 'images');
    let localFiles: string[] = [];
    if (fs.existsSync(imgDir)) {
      localFiles = fs.readdirSync(imgDir).filter(f => !f.startsWith('.'));
    }

    res.json({ mediaAssets: rows, localAssetCount: localFiles.length, localFiles });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch media assets.');
  }
});

// ---------------------------------------------------------------------------
// 8. INQUIRIES, SAVED LISTINGS & MASTER SUPER ADMIN SEARCH HISTORY
// ---------------------------------------------------------------------------

app.post('/api/inquiries', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.listingId || !b.senderName || !b.senderPhone) {
      return res.status(400).json({ error: 'নাম ও ফোন নম্বর আবশ্যক।' });
    }
    const extId = `inq_${Date.now()}`;
    const [created] = await db
      .insert(inquiries)
      .values({
        externalId: extId,
        inquiryType: b.inquiryType || 'classified',
        listingId: String(b.listingId),
        listingTitle: String(b.listingTitle || ''),
        ownerId: String(b.ownerId || ''),
        ownerName: String(b.ownerName || ''),
        ownerPhone: String(b.ownerPhone || ''),
        senderName: String(b.senderName).trim().slice(0, 100),
        senderPhone: String(b.senderPhone).trim().slice(0, 40),
        senderEmail: b.senderEmail ? String(b.senderEmail).trim().slice(0, 120) : null,
        senderDistrict: b.senderDistrict ? String(b.senderDistrict).trim().slice(0, 80) : null,
        proposedRentPaisa: b.proposedRentPaisa ? Number(b.proposedRentPaisa) : null,
        advanceAgreement: b.advanceAgreement ? String(b.advanceAgreement).slice(0, 160) : null,
        message: String(b.message || '').trim().slice(0, 1500)
      })
      .returning();
    res.status(201).json({ inquiry: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to record inquiry.');
  }
});

app.post('/api/saved-listings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const existing = await db
      .select()
      .from(savedListings)
      .where(and(eq(savedListings.userId, req.dbUser!.uid), eq(savedListings.listingId, String(b.listingId))))
      .limit(1);
    if (existing.length > 0) {
      return res.json({ saved: existing[0] });
    }
    const [created] = await db
      .insert(savedListings)
      .values({
        userId: req.dbUser!.uid,
        listingType: String(b.listingType || 'USED_PRODUCT'),
        listingId: String(b.listingId),
        listingTitle: String(b.listingTitle || '')
      })
      .returning();
    res.status(201).json({ saved: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save listing.');
  }
});

app.delete('/api/saved-listings/:listingId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const listingId = String(req.params.listingId);
    await db
      .delete(savedListings)
      .where(and(eq(savedListings.userId, req.dbUser!.uid), eq(savedListings.listingId, listingId)));
    res.json({ removed: true, listingId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to remove saved listing.');
  }
});

async function evaluatePriceAlertsForListing(listingId: string, latestPricePaisa: number): Promise<void> {
  if (!Number.isFinite(latestPricePaisa) || latestPricePaisa <= 0) return;
  try {
    const activeAlerts = await db
      .select()
      .from(priceAlerts)
      .where(and(eq(priceAlerts.listingId, listingId), eq(priceAlerts.isActive, true)));
    const nowIso = new Date().toISOString();
    for (const alert of activeAlerts) {
      const shouldTrigger =
        alert.alertMode === 'any_drop'
          ? latestPricePaisa < Number(alert.initialPricePaisa)
          : latestPricePaisa <= Number(alert.targetPricePaisa);
      await db
        .update(priceAlerts)
        .set({
          currentPricePaisa: latestPricePaisa,
          ...(shouldTrigger && !alert.isTriggered ? { isTriggered: true, triggeredAt: nowIso } : {}),
          updatedAt: new Date()
        })
        .where(eq(priceAlerts.externalId, alert.externalId));
    }
  } catch (err) {
    console.error('Failed to evaluate price alerts:', err);
  }
}

app.get('/api/price-alerts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(priceAlerts)
      .where(eq(priceAlerts.userId, req.dbUser!.uid))
      .orderBy(desc(priceAlerts.createdAt));
    res.json({ priceAlerts: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch price alerts.');
  }
});

app.post('/api/price-alerts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const listingId = typeof b.listingId === 'string' ? b.listingId.trim() : '';
    const listingTitle = typeof b.listingTitle === 'string' ? b.listingTitle.trim().slice(0, 220) : '';
    const listingType = String(b.listingType || 'USED_PRODUCT');
    if (!listingId || !listingTitle || !['DIGITAL', 'NEW_PRODUCT', 'USED_PRODUCT'].includes(listingType)) {
      return res.status(400).json({ error: 'পণ্য বা বিজ্ঞাপনের সঠিক তথ্য প্রদান করুন।' });
    }

    const alertMode = b.alertMode === 'any_drop' ? 'any_drop' : 'target_price';
    const initialPricePaisa = Math.max(100, Math.round(Number(b.initialPricePaisa || b.currentPricePaisa || 0)));
    const currentPricePaisa = Math.max(100, Math.round(Number(b.currentPricePaisa || initialPricePaisa)));
    const rawTarget = Number(b.targetPricePaisa || 0);
    const targetPricePaisa =
      alertMode === 'any_drop'
        ? Math.max(100, initialPricePaisa - 100)
        : Math.max(100, Math.round(rawTarget));

    if (!Number.isFinite(initialPricePaisa) || !Number.isFinite(targetPricePaisa)) {
      return res.status(400).json({ error: 'সঠিক মূল্য নির্ধারণ করুন।' });
    }

    const contactEmail = typeof b.contactEmail === 'string' && b.contactEmail.trim() ? b.contactEmail.trim().slice(0, 120) : null;
    const contactPhone = typeof b.contactPhone === 'string' && b.contactPhone.trim() ? b.contactPhone.trim().slice(0, 40) : null;
    const listingSlug = typeof b.listingSlug === 'string' && b.listingSlug.trim() ? b.listingSlug.trim().slice(0, 160) : null;
    const imageUrl = typeof b.imageUrl === 'string' && b.imageUrl.trim() ? b.imageUrl.trim().slice(0, 500) : null;

    const existing = await db
      .select()
      .from(priceAlerts)
      .where(and(eq(priceAlerts.userId, req.dbUser!.uid), eq(priceAlerts.listingId, listingId)))
      .limit(1);

    const isTriggered =
      alertMode === 'any_drop'
        ? currentPricePaisa < initialPricePaisa
        : currentPricePaisa <= targetPricePaisa;

    if (existing.length > 0) {
      const [updated] = await db
        .update(priceAlerts)
        .set({
          listingTitle,
          listingSlug,
          imageUrl,
          initialPricePaisa,
          currentPricePaisa,
          targetPricePaisa,
          alertMode,
          contactEmail,
          contactPhone,
          isActive: true,
          isTriggered,
          triggeredAt: isTriggered ? new Date().toISOString() : null,
          updatedAt: new Date()
        })
        .where(eq(priceAlerts.externalId, existing[0].externalId))
        .returning();
      return res.json({ priceAlert: updated });
    }

    const extId = `pa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(priceAlerts)
      .values({
        externalId: extId,
        userId: req.dbUser!.uid,
        listingType,
        listingId,
        listingTitle,
        listingSlug,
        imageUrl,
        initialPricePaisa,
        currentPricePaisa,
        targetPricePaisa,
        alertMode,
        contactEmail,
        contactPhone,
        isActive: true,
        isTriggered,
        triggeredAt: isTriggered ? new Date().toISOString() : null
      })
      .returning();
    res.status(201).json({ priceAlert: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save price alert.');
  }
});

app.patch('/api/price-alerts/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId);
    const rows = await db.select().from(priceAlerts).where(eq(priceAlerts.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'প্রাইস অ্যালার্ট পাওয়া যায়নি।' });
    if (existing.userId !== req.dbUser!.uid) {
      return res.status(403).json({ error: 'এই প্রাইস অ্যালার্ট পরিবর্তনের অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.targetPricePaisa === 'number' && Number.isFinite(b.targetPricePaisa)) {
      updates.targetPricePaisa = Math.max(100, Math.round(b.targetPricePaisa));
    }
    if (b.alertMode === 'any_drop' || b.alertMode === 'target_price') {
      updates.alertMode = b.alertMode;
    }
    if (typeof b.isActive === 'boolean') updates.isActive = b.isActive;
    if (typeof b.isTriggered === 'boolean') updates.isTriggered = b.isTriggered;
    if (typeof b.contactEmail === 'string') updates.contactEmail = b.contactEmail.trim() || null;
    if (typeof b.contactPhone === 'string') updates.contactPhone = b.contactPhone.trim() || null;

    const [updated] = await db
      .update(priceAlerts)
      .set(updates)
      .where(eq(priceAlerts.externalId, extId))
      .returning();
    res.json({ priceAlert: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update price alert.');
  }
});

app.delete('/api/price-alerts/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = String(req.params.externalId);
    const rows = await db.select().from(priceAlerts).where(eq(priceAlerts.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'প্রাইস অ্যালার্ট পাওয়া যায়নি।' });
    if (existing.userId !== req.dbUser!.uid) {
      return res.status(403).json({ error: 'এই প্রাইস অ্যালার্ট মুছে ফেলার অনুমতি আপনার নেই।' });
    }
    await db.delete(priceAlerts).where(eq(priceAlerts.externalId, extId));
    res.json({ removed: true, id: extId });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to delete price alert.');
  }
});

app.post('/api/blood-donors', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.name || !b.bloodGroup || !b.phone) {
      return res.status(400).json({ error: 'নাম, রক্তের গ্রুপ ও মোবাইল নম্বর আবশ্যক।' });
    }
    const extId = `donor_${Date.now()}`;
    const [created] = await db
      .insert(bloodDonors)
      .values({
        externalId: extId,
        userId: req.dbUser!.uid,
        name: String(b.name),
        bloodGroup: String(b.bloodGroup),
        phone: String(b.phone),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        upazila: String(b.upazila || 'Mirpur'),
        lastDonationDate: String(b.lastDonationDate || new Date().toISOString().slice(0, 10)),
        isAvailable: b.isAvailable !== false,
        totalDonations: Number(b.totalDonations || 1)
      })
      .returning();
    res.status(201).json({ donor: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to register blood donor.');
  }
});

app.get('/api/blood-requests', async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(bloodDonationRequests).orderBy(desc(bloodDonationRequests.createdAt)).limit(50);
    res.json({ bloodRequests: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch blood donation requests.');
  }
});

app.post('/api/blood-requests', publicWriteLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.patientName || !b.bloodGroup || !b.hospital || !b.contactPhone) {
      return res.status(400).json({ error: 'রোগীর নাম, রক্তের গ্রুপ, হাসপাতাল ও যোগাযোগের ফোন নম্বর আবশ্যক।' });
    }
    const extId = `breq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(bloodDonationRequests)
      .values({
        externalId: extId,
        requesterUid: req.dbUser?.uid || null,
        patientName: String(b.patientName).trim().slice(0, 120),
        bloodGroup: String(b.bloodGroup).trim(),
        hospital: String(b.hospital).trim().slice(0, 180),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        contactPhone: String(b.contactPhone).trim().slice(0, 40),
        unitsNeeded: Math.max(1, Math.min(20, Number(b.unitsNeeded || 1))),
        urgencyNote: b.urgencyNote ? String(b.urgencyNote).trim().slice(0, 500) : null,
        status: 'open'
      })
      .returning();
    res.status(201).json({ bloodRequest: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save blood donation request.');
  }
});

// Digital & Vendor Products (Restricted to Verified Vendors, Resellers & Staff)
app.post('/api/products', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin', 'vendor_manager'].some(r => userRoles.has(r));
    const hasVendorRole = ['approved_vendor', 'reseller'].some(r => userRoles.has(r));

    const approvedCapabilities = await db
      .select()
      .from(userRoleAssignments)
      .where(
        and(
          eq(userRoleAssignments.uid, req.dbUser!.uid),
          eq(userRoleAssignments.status, 'approved')
        )
      );
    const hasApprovedVendorCapability = approvedCapabilities.some(c => ['approved_vendor', 'reseller'].includes(c.role));

    if (!isAdmin && !hasVendorRole && !hasApprovedVendorCapability) {
      return res.status(403).json({
        error: 'ডিজিটাল মার্কেটপ্লেসে পণ্য যুক্ত করতে অনুমোদিত ভেন্ডর বা রিসেলার অ্যাকাউন্ট আবশ্যক।'
      });
    }

    const b = req.body || {};
    if (!b.title || !b.description || !Number.isFinite(Number(b.pricePaisa))) {
      return res.status(400).json({ error: 'পণ্যের শিরোনাম, মূল্য ও বিবরণ আবশ্যক।' });
    }
    const extId = `prod_${Date.now()}`;
    const coverImage =
      typeof b.coverImage === 'string' && b.coverImage.trim()
        ? b.coverImage.trim()
        : '/assets/images/new_smart_gadgets_1794510851912.jpg';

    const [created] = await db
      .insert(digitalProducts)
      .values({
        externalId: extId,
        vendorId: req.dbUser!.uid,
        vendorName: req.dbUser!.name,
        isPlatformOwned: isAdmin && Boolean(b.isPlatformOwned),
        title: String(b.title).trim(),
        slug: b.slug ? String(b.slug) : createSlug(String(b.title), extId.slice(-5)),
        category: String(b.category || 'new_goods'),
        description: String(b.description),
        features: Array.isArray(b.features) ? b.features.map(String) : [],
        version: String(b.version || '1.0.0'),
        coverImage,
        previewImages: Array.isArray(b.previewImages) && b.previewImages.length > 0 ? b.previewImages.map(String) : [coverImage],
        livePreviewUrl: b.livePreviewUrl ? String(b.livePreviewUrl) : null,
        pricePaisa: Math.max(0, Math.round(Number(b.pricePaisa))),
        discountPricePaisa: b.discountPricePaisa ? Math.max(0, Math.round(Number(b.discountPricePaisa))) : null,
        licenseTiers: Array.isArray(b.licenseTiers) ? b.licenseTiers : [],
        fileSizeMb: Number(b.fileSizeMb || 24.5),
        fileFormat: String(b.fileFormat || 'ZIP / ফিজিক্যাল প্যাকেজ'),
        status: isAdmin ? 'approved' : 'pending',
        resellAllowed: b.resellAllowed !== false,
        dropshipAllowed: Boolean(b.dropshipAllowed),
        isDemo: false
      })
      .returning();

    res.status(201).json({ product: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create marketplace product.');
  }
});

app.patch('/api/products/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(digitalProducts).where(eq(digitalProducts.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin', 'vendor_manager'].some(r => userRoles.has(r));
    if (existing.vendorId !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই পণ্য সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.title === 'string' && b.title.trim()) updates.title = b.title.trim();
    if (typeof b.description === 'string') updates.description = b.description;
    if (typeof b.pricePaisa === 'number') updates.pricePaisa = Math.max(0, Math.round(b.pricePaisa));
    if (typeof b.discountPricePaisa === 'number') updates.discountPricePaisa = Math.max(0, Math.round(b.discountPricePaisa));
    if (b.discountPricePaisa === null) updates.discountPricePaisa = null;
    if (typeof b.coverImage === 'string' && b.coverImage.trim()) updates.coverImage = b.coverImage.trim();
    if (Array.isArray(b.previewImages)) updates.previewImages = b.previewImages;
    if (typeof b.status === 'string' && isAdmin) updates.status = b.status;

    const [updated] = await db
      .update(digitalProducts)
      .set(updates)
      .where(eq(digitalProducts.externalId, extId))
      .returning();

    if ((typeof b.pricePaisa === 'number' || b.discountPricePaisa !== undefined) && updated) {
      const effectivePrice = Number(updated.discountPricePaisa || updated.pricePaisa || 0);
      await evaluatePriceAlertsForListing(extId, effectivePrice);
    }

    res.json({ product: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update product.');
  }
});

// Authoritative Server-Side Checkout -> Pending Manual Verification (or Instant Wallet Debit) -> Payment Moderation
app.post('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!Array.isArray(b.items) || b.items.length === 0) {
      return res.status(400).json({ error: 'অর্ডার আইটেম পাওয়া যায়নি।' });
    }
    const paymentMethod = String(b.paymentMethod || 'bkash').toLowerCase();
    const allowedMethods = new Set(['bkash', 'nagad', 'rocket', 'sslcommerz', 'bank_transfer', 'wallet_balance']);
    if (!allowedMethods.has(paymentMethod)) {
      return res.status(400).json({ error: 'অকার্যকর পেমেন্ট মেথড নির্বাচন করা হয়েছে।' });
    }

    const txRef = String(b.transactionReference || '').trim();
    if (paymentMethod !== 'wallet_balance' && (!txRef || txRef.length < 4)) {
      return res.status(400).json({ error: 'বৈধ ট্রানজেকশন রেফারেন্স নম্বর (TxID) প্রদান করুন।' });
    }

    const gwStatus = getGatewayStatus();
    const isWalletPay = paymentMethod === 'wallet_balance';
    const isVerifiedGateway = isWalletPay; // Without live SSLCommerz/bKash IPN credentials, external payments await manual verification

    const orderNo = `ORD-${Date.now().toString().slice(-6)}`;
    const affiliateCode = typeof b.affiliateRef === 'string' ? b.affiliateRef.trim() : '';

    const result = await db.transaction(async tx => {
      const [settingsRow] = await tx
        .select()
        .from(systemSettingsTable)
        .where(eq(systemSettingsTable.configKey, 'primary_settings'))
        .limit(1);
      const settingsPayload = (settingsRow?.payload || INITIAL_SETTINGS) as Record<string, unknown>;
      const globalCommPercent = Number(settingsPayload.globalCommissionPercent ?? 10);
      const merchantTarget =
        paymentMethod === 'bkash'
          ? String(settingsPayload.merchantBkash || '')
          : paymentMethod === 'nagad'
          ? String(settingsPayload.merchantNagad || '')
          : paymentMethod === 'rocket'
          ? String(settingsPayload.merchantRocket || '')
          : 'SSLCOMMERZ_GATEWAY';

      const allRules = await tx.select().from(commissionRules);

      // Lookup optional affiliate user
      let affiliateUser: { uid: string; name: string } | null = null;
      if (affiliateCode) {
        const [aff] = await tx.select().from(users).where(eq(users.referralCode, affiliateCode)).limit(1);
        if (aff && aff.uid !== req.dbUser!.uid) {
          affiliateUser = { uid: aff.uid, name: aff.name };
        }
      }

      const authoritativeItems: {
        id: string;
        productId: string;
        productTitle: string;
        vendorId: string;
        isPlatformOwned: boolean;
        licenseTier: string;
        unitPricePaisa: number;
        appliedCommissionRate: number;
        platformCommissionPaisa: number;
        vendorEarningPaisa: number;
        affiliateId?: string;
        affiliateCommissionPaisa?: number;
      }[] = [];

      let totalAmountPaisa = 0;
      let totalCommPaisa = 0;
      let totalVendorEarnPaisa = 0;

      for (const rawItem of b.items as Record<string, unknown>[]) {
        const prodId = String(rawItem.productId || '').trim();
        const selectedTier = String(rawItem.licenseTier || rawItem.selectedLicense || 'personal');
        if (!prodId) {
          return { error: 'অর্ডার আইটেমে পণ্যের আইডি অনুপস্থিত।', status: 400 as const };
        }
        const [prod] = await tx.select().from(digitalProducts).where(eq(digitalProducts.externalId, prodId)).limit(1);
        if (!prod || prod.status !== 'approved') {
          return { error: `পণ্য (${prodId}) পাওয়া যায়নি বা অনুমোদিত নয়।`, status: 404 as const };
        }

        const tiers = Array.isArray(prod.licenseTiers) ? (prod.licenseTiers as Record<string, unknown>[]) : [];
        const matchedTier = tiers.find(t => String(t.tier) === selectedTier);
        const authoritativeUnitPrice = matchedTier
          ? Math.max(0, Math.round(Number(matchedTier.pricePaisa || 0)))
          : Math.max(0, Math.round(Number(prod.discountPricePaisa || prod.pricePaisa)));

        const commRate = computeServerCommissionRate(prod, allRules, globalCommPercent);
        const platformCommissionPaisa = prod.isPlatformOwned
          ? authoritativeUnitPrice
          : Math.round((authoritativeUnitPrice * commRate) / 100);
        const affiliateCommissionPaisa =
          affiliateUser && !prod.isPlatformOwned ? Math.round(authoritativeUnitPrice * 0.05) : 0;
        const vendorEarningPaisa = prod.isPlatformOwned
          ? 0
          : Math.max(0, authoritativeUnitPrice - platformCommissionPaisa - affiliateCommissionPaisa);

        totalAmountPaisa += authoritativeUnitPrice;
        totalCommPaisa += platformCommissionPaisa;
        totalVendorEarnPaisa += vendorEarningPaisa;

        authoritativeItems.push({
          id: `oi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          productId: prod.externalId,
          productTitle: prod.title,
          vendorId: prod.vendorId,
          isPlatformOwned: prod.isPlatformOwned,
          licenseTier: selectedTier,
          unitPricePaisa: authoritativeUnitPrice,
          appliedCommissionRate: commRate,
          platformCommissionPaisa,
          vendorEarningPaisa,
          ...(affiliateUser && affiliateCommissionPaisa > 0
            ? { affiliateId: affiliateUser.uid, affiliateCommissionPaisa }
            : {})
        });
      }

      if (totalAmountPaisa <= 0) {
        return { error: 'অর্ডার মোট মূল্য শূন্য হতে পারে না।', status: 400 as const };
      }

      if (isWalletPay) {
        const [buyer] = await tx.select().from(users).where(eq(users.uid, req.dbUser!.uid)).limit(1);
        if (!buyer || buyer.walletBalancePaisa < totalAmountPaisa) {
          return { error: 'আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।', status: 400 as const };
        }
        await tx
          .update(users)
          .set({ walletBalancePaisa: buyer.walletBalancePaisa - totalAmountPaisa })
          .where(eq(users.uid, req.dbUser!.uid));
      }

      const initialOrderStatus = isVerifiedGateway ? 'verified' : 'pending_manual_verification';
      const tokens = authoritativeItems.map(item => ({
        productId: item.productId,
        token: isVerifiedGateway
          ? `AKH-DL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`
          : 'LOCKED_PENDING_VERIFICATION',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        downloadCount: 0,
        maxDownloads: 5,
        locked: !isVerifiedGateway
      }));

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          externalId: orderNo,
          orderNumber: orderNo,
          customerId: req.dbUser!.uid,
          customerName: req.dbUser!.name,
          customerEmail: req.dbUser!.email,
          items: authoritativeItems,
          totalAmountPaisa,
          commissionPaisa: totalCommPaisa,
          vendorEarningPaisa: totalVendorEarnPaisa,
          paymentMethod,
          paymentStatus: initialOrderStatus,
          transactionReference: isWalletPay ? `WALLET-${Date.now()}` : txRef,
          verifiedBy: isVerifiedGateway ? 'system_wallet' : null,
          verifiedAt: isVerifiedGateway ? new Date().toISOString() : null,
          downloadTokens: tokens
        })
        .returning();

      const [paymentTx] = await tx
        .insert(paymentTransactions)
        .values({
          externalId: `ptx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          moduleType: 'order',
          referenceId: orderNo,
          payerUid: req.dbUser!.uid,
          gateway: paymentMethod,
          amountPaisa: totalAmountPaisa,
          feePaisa: 0,
          netPaisa: totalAmountPaisa,
          status: isVerifiedGateway ? 'verified' : 'pending_manual_verification',
          txRef: isWalletPay ? `WALLET-${orderNo}` : txRef,
          merchantTarget,
          verifiedBy: isVerifiedGateway ? 'system_wallet' : null,
          verifiedAt: isVerifiedGateway ? new Date().toISOString() : null
        })
        .returning();

      const createdLedger = [];
      if (isVerifiedGateway) {
        const [saleEntry] = await tx
          .insert(financialLedger)
          .values({
            externalId: `led_${Date.now()}_sale`,
            entryType: 'sale',
            debitAccount: 'Customer Wallet Balance',
            creditAccount: 'Platform Gross Revenue',
            amountPaisa: totalAmountPaisa,
            referenceId: orderNo,
            notes: `Wallet checkout (${orderNo})`,
            isAudited: true
          })
          .returning();
        createdLedger.push(saleEntry);

        for (const item of authoritativeItems) {
          await tx
            .update(digitalProducts)
            .set({ salesCount: sql`${digitalProducts.salesCount} + 1`, updatedAt: new Date() })
            .where(eq(digitalProducts.externalId, item.productId));

          if (item.vendorEarningPaisa > 0 && !item.isPlatformOwned) {
            await tx
              .update(users)
              .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${item.vendorEarningPaisa}` })
              .where(eq(users.uid, item.vendorId));
          }
          if (item.affiliateId && item.affiliateCommissionPaisa && item.affiliateCommissionPaisa > 0) {
            await tx
              .update(users)
              .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${item.affiliateCommissionPaisa}` })
              .where(eq(users.uid, item.affiliateId));
          }
        }
        if (totalCommPaisa > 0) {
          const [commEntry] = await tx
            .insert(financialLedger)
            .values({
              externalId: `led_${Date.now()}_comm`,
              entryType: 'commission_split',
              debitAccount: 'Platform Gross Revenue',
              creditAccount: 'Platform Net Treasury',
              amountPaisa: totalCommPaisa,
              referenceId: orderNo,
              notes: `Platform commission split for ${orderNo}`,
              isAudited: true
            })
            .returning();
          createdLedger.push(commEntry);
        }
      }

      return {
        order: createdOrder,
        paymentTransaction: paymentTx,
        ledgerEntries: createdLedger,
        autoPaymentActive: gwStatus.autoPaymentActive
      };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save order.');
  }
});

// Finance Manager & Master Super Admin Payment Verification Queue
app.patch(
  '/api/admin/payments/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const action = req.body?.action === 'verify' || req.body?.status === 'verified' ? 'verified' : 'rejected';
      const rejectionReason = String(req.body?.reason || 'ট্রানজেকশন রেফারেন্স মেলেনি বা পেমেন্ট পাওয়া যায়নি');
      const nowIso = new Date().toISOString();

      const result = await db.transaction(async tx => {
        const [ptx] = await tx
          .select()
          .from(paymentTransactions)
          .where(eq(paymentTransactions.externalId, extId))
          .limit(1);
        if (!ptx) return { error: 'পেমেন্ট লেনদেন পাওয়া যায়নি।', status: 404 as const };
        if (ptx.status === 'verified' || ptx.status === 'refunded') {
          return { error: 'এই পেমেন্ট ইতিমধ্যে যাচাই বা রিফান্ড সম্পন্ন হয়েছে।', status: 409 as const };
        }

        const [updatedTx] = await tx
          .update(paymentTransactions)
          .set({
            status: action,
            verifiedBy: req.dbUser!.uid,
            verifiedAt: nowIso,
            rejectionReason: action === 'rejected' ? rejectionReason : null
          })
          .where(eq(paymentTransactions.externalId, extId))
          .returning();

        const createdLedger = [];

        if (ptx.moduleType === 'order') {
          const [ord] = await tx.select().from(orders).where(eq(orders.externalId, ptx.referenceId)).limit(1);
          if (ord) {
            if (action === 'verified') {
              const items = (Array.isArray(ord.items) ? ord.items : []) as Record<string, unknown>[];
              const unlockedTokens = items.map(it => ({
                productId: String(it.productId || ''),
                token: `AKH-DL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                downloadCount: 0,
                maxDownloads: 5,
                locked: false
              }));

              await tx
                .update(orders)
                .set({
                  paymentStatus: 'verified',
                  verifiedBy: req.dbUser!.uid,
                  verifiedAt: nowIso,
                  downloadTokens: unlockedTokens
                })
                .where(eq(orders.externalId, ord.externalId));

              const [saleEntry] = await tx
                .insert(financialLedger)
                .values({
                  externalId: `led_${Date.now()}_sale`,
                  entryType: 'sale',
                  debitAccount: `Merchant ${ptx.gateway.toUpperCase()}`,
                  creditAccount: 'Platform Gross Revenue',
                  amountPaisa: ord.totalAmountPaisa,
                  referenceId: ord.orderNumber,
                  notes: `Admin verified order payment (${ptx.txRef})`,
                  isAudited: true
                })
                .returning();
              createdLedger.push(saleEntry);

              for (const item of items) {
                const prodId = String(item.productId || '');
                const vendorId = String(item.vendorId || '');
                const isPlat = Boolean(item.isPlatformOwned);
                const vendorEarn = Math.max(0, Math.round(Number(item.vendorEarningPaisa || 0)));
                const affId = item.affiliateId ? String(item.affiliateId) : '';
                const affComm = Math.max(0, Math.round(Number(item.affiliateCommissionPaisa || 0)));

                if (prodId) {
                  await tx
                    .update(digitalProducts)
                    .set({ salesCount: sql`${digitalProducts.salesCount} + 1`, updatedAt: new Date() })
                    .where(eq(digitalProducts.externalId, prodId));
                }
                if (vendorId && vendorEarn > 0 && !isPlat) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${vendorEarn}` })
                    .where(eq(users.uid, vendorId));
                }
                if (affId && affComm > 0) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${affComm}` })
                    .where(eq(users.uid, affId));
                }
              }

              if ((ord.commissionPaisa || 0) > 0) {
                const [commEntry] = await tx
                  .insert(financialLedger)
                  .values({
                    externalId: `led_${Date.now()}_comm`,
                    entryType: 'commission_split',
                    debitAccount: 'Platform Gross Revenue',
                    creditAccount: 'Platform Net Treasury',
                    amountPaisa: ord.commissionPaisa,
                    referenceId: ord.orderNumber,
                    notes: `Commission split for verified order ${ord.orderNumber}`,
                    isAudited: true
                  })
                  .returning();
                createdLedger.push(commEntry);
              }
            } else {
              await tx
                .update(orders)
                .set({ paymentStatus: 'rejected', verifiedBy: req.dbUser!.uid, verifiedAt: nowIso })
                .where(eq(orders.externalId, ord.externalId));
            }
          }
        } else if (ptx.moduleType === 'ad_booking') {
          const [ab] = await tx.select().from(adBookings).where(eq(adBookings.externalId, ptx.referenceId)).limit(1);
          if (ab) {
            if (action === 'verified') {
              await tx
                .update(adBookings)
                .set({ status: 'awaiting_creative_review' })
                .where(eq(adBookings.externalId, ab.externalId));
              const [adLed] = await tx
                .insert(financialLedger)
                .values({
                  externalId: `led_${Date.now()}_adv`,
                  entryType: 'ad_booking_revenue',
                  debitAccount: `Merchant ${ptx.gateway.toUpperCase()}`,
                  creditAccount: 'Platform Ad Revenue',
                  amountPaisa: ab.totalPricePaisa,
                  referenceId: ab.bookingCode,
                  notes: `Verified Paid Ad Slot Booking (${ptx.txRef})`,
                  isAudited: true
                })
                .returning();
              createdLedger.push(adLed);
            } else {
              await tx
                .update(adBookings)
                .set({ status: 'rejected', rejectionReason })
                .where(eq(adBookings.externalId, ab.externalId));
            }
          }
        }

        return { paymentTransaction: updatedTx, ledgerEntries: createdLedger, oldStatus: ptx.status };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `payment_${action}`,
        targetTable: 'payment_transactions',
        targetId: extId,
        beforeJson: { status: result.oldStatus },
        afterJson: { status: action }
      });

      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate payment transaction.');
    }
  }
);

// Refund Requests + Atomic Ledger Reversal
app.post('/api/refunds', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const referenceType = b.referenceType === 'ad_booking' ? 'ad_booking' : 'order';
    const referenceId = String(b.referenceId || '').trim();
    const reason = String(b.reason || '').trim();
    if (!referenceId || reason.length < 5) {
      return res.status(400).json({ error: 'অর্ডার/বুকিং আইডি ও কমপক্ষে ৫ অক্ষরের রিফান্ডের কারণ লিখুন।' });
    }

    const existingPending = await db
      .select()
      .from(refundRequests)
      .where(and(eq(refundRequests.referenceId, referenceId), eq(refundRequests.status, 'pending')))
      .limit(1);
    if (existingPending.length > 0) {
      return res.status(409).json({ error: 'এই লেনদেনের জন্য ইতিমধ্যে একটি রিফান্ড আবেদন পর্যালোচনাধীন রয়েছে।' });
    }

    let amountPaisa = 0;
    if (referenceType === 'order') {
      const [ord] = await txSelectOrder(referenceId);
      if (!ord || ord.customerId !== req.dbUser!.uid) {
        return res.status(404).json({ error: 'আপনার সংশ্লিষ্ট অর্ডারটি পাওয়া যায়নি।' });
      }
      if (!['verified', 'successful'].includes(ord.paymentStatus)) {
        return res.status(400).json({ error: 'শুধুমাত্র ভেরিফাইড পেমেন্ট অর্ডারে রিফান্ড আবেদন করা যাবে।' });
      }
      amountPaisa = ord.totalAmountPaisa;
    } else {
      const [ab] = await db.select().from(adBookings).where(eq(adBookings.externalId, referenceId)).limit(1);
      if (!ab || ab.advertiserId !== req.dbUser!.uid) {
        return res.status(404).json({ error: 'আপনার বিজ্ঞাপন বুকিংটি পাওয়া যায়নি।' });
      }
      amountPaisa = ab.totalPricePaisa;
    }

    const extId = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(refundRequests)
      .values({
        externalId: extId,
        referenceType,
        referenceId,
        requesterUid: req.dbUser!.uid,
        amountPaisa,
        reason
      })
      .returning();

    res.status(201).json({ refund: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit refund request.');
  }
});

async function txSelectOrder(referenceId: string) {
  return db.select().from(orders).where(eq(orders.externalId, referenceId)).limit(1);
}

app.patch(
  '/api/admin/refunds/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const nowIso = new Date().toISOString();

      const result = await db.transaction(async tx => {
        const [existing] = await tx.select().from(refundRequests).where(eq(refundRequests.externalId, extId)).limit(1);
        if (!existing) return { error: 'রিফান্ড আবেদন পাওয়া যায়নি।', status: 404 as const };
        if (existing.status !== 'pending') {
          return { error: 'এই রিফান্ড আবেদন ইতিমধ্যে নিষ্পত্তি হয়েছে।', status: 409 as const };
        }

        let ledgerReversalId: string | null = null;
        if (status === 'approved') {
          ledgerReversalId = `led_${Date.now()}_rev`;
          await tx.insert(financialLedger).values({
            externalId: ledgerReversalId,
            entryType: 'refund_reversal',
            debitAccount: 'Platform Gross Revenue',
            creditAccount: `Customer Refund Payable (${existing.requesterUid})`,
            amountPaisa: existing.amountPaisa,
            referenceId: existing.referenceId,
            notes: `Approved refund reversal for ${existing.referenceType} ${existing.referenceId}: ${existing.reason}`,
            isAudited: true
          });

          if (existing.referenceType === 'order') {
            const [ord] = await tx.select().from(orders).where(eq(orders.externalId, existing.referenceId)).limit(1);
            if (ord) {
              const items = (Array.isArray(ord.items) ? ord.items : []) as Record<string, unknown>[];
              for (const it of items) {
                const vendorId = String(it.vendorId || '');
                const vEarn = Math.max(0, Math.round(Number(it.vendorEarningPaisa || 0)));
                if (vendorId && vEarn > 0 && !it.isPlatformOwned) {
                  await tx
                    .update(users)
                    .set({ walletBalancePaisa: sql`GREATEST(0, ${users.walletBalancePaisa} - ${vEarn})` })
                    .where(eq(users.uid, vendorId));
                }
              }
              await tx
                .update(orders)
                .set({
                  paymentStatus: 'refunded',
                  downloadTokens: items.map(it => ({
                    productId: String(it.productId || ''),
                    token: 'LOCKED_REFUNDED',
                    expiresAt: nowIso,
                    downloadCount: 0,
                    maxDownloads: 0,
                    locked: true
                  }))
                })
                .where(eq(orders.externalId, ord.externalId));
            }
          } else if (existing.referenceType === 'ad_booking') {
            await tx
              .update(adBookings)
              .set({ status: 'cancelled' })
              .where(eq(adBookings.externalId, existing.referenceId));
          }

          await tx
            .update(paymentTransactions)
            .set({ status: 'refunded' })
            .where(eq(paymentTransactions.referenceId, existing.referenceId));
        }

        const [updated] = await tx
          .update(refundRequests)
          .set({
            status,
            reviewedBy: req.dbUser!.uid,
            reviewedAt: nowIso,
            ledgerReversalId
          })
          .where(eq(refundRequests.externalId, extId))
          .returning();

        return { refund: updated };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `refund_${status}`,
        targetTable: 'refund_requests',
        targetId: extId,
        afterJson: { status, ledgerReversalId: result.refund?.ledgerReversalId ?? null }
      });

      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate refund request.');
    }
  }
);

// Commission Rules (Admin / Finance Manager)
app.post('/api/admin/commissions', requireAuth, requireRole(['master_super_admin', 'admin', 'finance_manager']), async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const ratePercent = Number(b.ratePercent);
    if (!b.scope || !b.targetName || !Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 90) {
      return res.status(400).json({ error: 'কমিশন রেট ০ থেকে ৯০% এর মধ্যে ও সঠিক স্কোপ আবশ্যক।' });
    }
    const extId = `comm_${Date.now()}`;
    const [created] = await db
      .insert(commissionRules)
      .values({
        externalId: extId,
        scope: String(b.scope),
        targetId: b.targetId ? String(b.targetId) : null,
        targetName: String(b.targetName),
        ratePercent,
        effectiveFrom: String(b.effectiveFrom || new Date().toISOString()),
        notes: String(b.notes || ''),
        isActive: b.isActive !== false
      })
      .returning();
    res.status(201).json({ commissionRule: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create commission rule.');
  }
});

app.patch('/api/admin/commissions/:externalId', requireAuth, requireRole(['master_super_admin', 'admin', 'finance_manager']), async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const ratePercent = Number(req.body?.ratePercent);
    if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 90) {
      return res.status(400).json({ error: 'কমিশন রেট ০ থেকে ৯০% এর মধ্যে হতে হবে।' });
    }
    const [updated] = await db
      .update(commissionRules)
      .set({ ratePercent, effectiveFrom: new Date().toISOString() })
      .where(eq(commissionRules.externalId, extId))
      .returning();
    if (!updated) return res.status(404).json({ error: 'কমিশন রুল পাওয়া যায়নি।' });
    res.json({ commissionRule: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update commission rule.');
  }
});

// Self-Service Paid Ad Bookings & Server Overlap Validation + KYC Check + Unverified Payment Hold
app.post('/api/ad-bookings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const reqStart = new Date(String(b.startDate || '')).getTime();
    const reqEnd = new Date(String(b.endDate || '')).getTime();
    if (!Number.isFinite(reqStart) || !Number.isFinite(reqEnd) || reqEnd < reqStart) {
      return res.status(400).json({ error: 'বিজ্ঞাপন প্রচারণার বৈধ শুরুর এবং শেষ তারিখ দিন।' });
    }
    if (!b.bannerImageUrl || !b.targetUrl) {
      return res.status(400).json({ error: 'ব্যানার ছবি ও ল্যান্ডিং URL আবশ্যক।' });
    }

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdStaff = ['master_super_admin', 'admin', 'advertisement_manager'].some(r => userRoles.has(r));
    const [freshUser] = await db.select().from(users).where(eq(users.uid, req.dbUser!.uid)).limit(1);
    if (!isAdStaff && !freshUser?.isKycVerified && freshUser?.advertiserKycStatus !== 'approved') {
      return res.status(403).json({
        error: 'পেইড বিজ্ঞাপন স্লট বুকিংয়ের আগে বিজ্ঞাপনদাতা KYC (NID/ট্রেড লাইসেন্স) ভেরিফিকেশন সম্পন্ন ও অনুমোদিত হতে হবে।'
      });
    }

    const [dbPlacement] = await db
      .select()
      .from(adPlacementsTable)
      .where(eq(adPlacementsTable.externalId, String(b.placementId || '')))
      .limit(1);
    const placement = dbPlacement || INITIAL_AD_PLACEMENTS.find(p => p.id === b.placementId);
    if (!placement || placement.isActive === false) {
      return res.status(404).json({ error: 'বিজ্ঞাপন স্লট পাওয়া যায়নি বা সাময়িক বন্ধ রয়েছে।' });
    }

    const totalDays = Math.max(1, Math.ceil((reqEnd - reqStart) / (1000 * 60 * 60 * 24)) + 1);
    const totalPricePaisa = totalDays * Number(placement.pricePerDayPaisa);
    const extId = `ADV-${Date.now().toString().slice(-6)}`;
    const txRef = String(b.txRef || b.transactionReference || '').trim();
    if (!txRef || txRef.length < 4) {
      return res.status(400).json({ error: 'বৈধ পেমেন্ট ট্রানজেকশন রেফারেন্স নম্বর দিন।' });
    }

    const result = await db.transaction(async tx => {
      const existingBookings = await tx
        .select()
        .from(adBookings)
        .where(eq(adBookings.placementId, String(b.placementId)));
      const conflicts = existingBookings.filter(item => {
        if (['cancelled', 'rejected', 'completed'].includes(item.status)) return false;
        const eStart = new Date(item.startDate).getTime();
        const eEnd = new Date(item.endDate).getTime();
        return reqStart <= eEnd && reqEnd >= eStart;
      });
      if (conflicts.length >= placement.maxConcurrentAds) {
        return { conflict: true as const };
      }

      const [created] = await tx
        .insert(adBookings)
        .values({
          externalId: extId,
          bookingCode: extId,
          advertiserId: req.dbUser!.uid,
          advertiserName: req.dbUser!.name,
          placementId: String(b.placementId),
          placementName: placement.name,
          startDate: String(b.startDate),
          endDate: String(b.endDate),
          totalDays,
          totalPricePaisa,
          bannerImageUrl: String(b.bannerImageUrl),
          targetUrl: String(b.targetUrl),
          status: 'awaiting_payment',
          impressions: 0,
          clicks: 0,
          paymentMethod: String(b.paymentMethod || 'bkash'),
          transactionReference: txRef
        })
        .returning();

      const [ptx] = await tx
        .insert(paymentTransactions)
        .values({
          externalId: `ptx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          moduleType: 'ad_booking',
          referenceId: extId,
          payerUid: req.dbUser!.uid,
          gateway: String(b.paymentMethod || 'bkash'),
          amountPaisa: totalPricePaisa,
          feePaisa: 0,
          netPaisa: totalPricePaisa,
          status: 'pending_manual_verification',
          txRef,
          merchantTarget: 'PLATFORM_AD_TREASURY'
        })
        .returning();

      return { conflict: false as const, booking: created, paymentTransaction: ptx };
    });

    if (result.conflict) {
      return res.status(409).json({ error: 'নির্বাচিত তারিখে এই স্লট পূর্ণ রয়েছে।' });
    }
    res.status(201).json({ booking: result.booking, paymentTransaction: result.paymentTransaction });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to book advertising slot.');
  }
});

app.patch(
  '/api/ad-bookings/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const [existing] = await db.select().from(adBookings).where(eq(adBookings.externalId, extId)).limit(1);
      if (!existing) return res.status(404).json({ error: 'ক্যাম্পেইন পাওয়া যায়নি।' });

      const status = req.body?.status === 'approved' ? 'active' : 'rejected';
      if (status === 'active' && existing.status === 'awaiting_payment') {
        const [paidTx] = await db
          .select()
          .from(paymentTransactions)
          .where(and(eq(paymentTransactions.referenceId, extId), eq(paymentTransactions.status, 'verified')))
          .limit(1);
        if (!paidTx) {
          return res.status(400).json({ error: 'এই বিজ্ঞাপনের পেমেন্ট এখনও ফিন্যান্স টিম কর্তৃক ভেরিফাই হয়নি।' });
        }
      }

      const [updated] = await db
        .update(adBookings)
        .set({
          status,
          rejectionReason: status === 'rejected' ? String(req.body?.reason || 'নীতিমালা ভঙ্গ') : null
        })
        .where(eq(adBookings.externalId, extId))
        .returning();

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `ad_booking_${status}`,
        targetTable: 'ad_bookings',
        targetId: extId,
        beforeJson: { status: existing.status },
        afterJson: { status }
      });

      res.json({ booking: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate ad booking.');
    }
  }
);

app.patch(
  '/api/admin/ad-placements/:externalId',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'advertisement_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const b = req.body || {};
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof b.pricePerDayPaisa === 'number' && Number.isFinite(b.pricePerDayPaisa)) {
        updates.pricePerDayPaisa = Math.max(1000, Math.round(b.pricePerDayPaisa));
      }
      if (typeof b.maxConcurrentAds === 'number' && Number.isFinite(b.maxConcurrentAds)) {
        updates.maxConcurrentAds = Math.max(1, Math.round(b.maxConcurrentAds));
      }
      if (typeof b.isActive === 'boolean') updates.isActive = b.isActive;
      const [updated] = await db
        .update(adPlacementsTable)
        .set(updates)
        .where(eq(adPlacementsTable.externalId, extId))
        .returning();
      if (!updated) return res.status(404).json({ error: 'বিজ্ঞাপন স্লট পাওয়া যায়নি।' });

      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: 'ad_placement_updated',
        targetTable: 'ad_placements',
        targetId: extId,
        afterJson: updates
      });

      res.json({ adPlacement: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to update ad placement.');
    }
  }
);

// Advertiser KYC Verification
app.post('/api/kyc', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.idType || !b.documentNumber || !b.documentFileUrl) {
      return res.status(400).json({ error: 'ডকুমেন্ট ধরন, নম্বর ও ছবি/ফাইল আবশ্যক।' });
    }
    const extId = `kyc_${Date.now()}`;
    const created = await db.transaction(async tx => {
      const [kycRow] = await tx
        .insert(advertiserKyc)
        .values({
          externalId: extId,
          advertiserId: req.dbUser!.uid,
          advertiserName: req.dbUser!.name,
          companyName: b.companyName ? String(b.companyName) : req.dbUser!.name,
          idType: String(b.idType),
          documentNumber: String(b.documentNumber).trim(),
          documentFileUrl: String(b.documentFileUrl).trim(),
          status: 'pending'
        })
        .returning();

      await tx
        .update(users)
        .set({ advertiserKycStatus: 'pending' })
        .where(eq(users.uid, req.dbUser!.uid));

      return kycRow;
    });
    res.status(201).json({ kyc: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit KYC document.');
  }
});

app.patch(
  '/api/kyc/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'kyc_verification_officer']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const nowIso = new Date().toISOString();
      const updated = await db.transaction(async tx => {
        const [kycRow] = await tx
          .update(advertiserKyc)
          .set({
            status,
            rejectionReason: status === 'rejected' ? String(req.body?.reason || 'ডকুমেন্ট তথ্যের অমিল') : null,
            reviewedBy: req.dbUser!.uid,
            reviewedAt: nowIso
          })
          .where(eq(advertiserKyc.externalId, extId))
          .returning();

        if (!kycRow) return null;

        await tx
          .update(users)
          .set({
            advertiserKycStatus: status,
            isKycVerified: status === 'approved'
          })
          .where(eq(users.uid, kycRow.advertiserId));

        return kycRow;
      });
      if (!updated) return res.status(404).json({ error: 'KYC ডকুমেন্ট পাওয়া যায়নি।' });
      await recordAuditLog({
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        action: `kyc_${status}`,
        targetTable: 'advertiser_kyc',
        targetId: extId,
        afterJson: { status, advertiserId: updated.advertiserId }
      });
      res.json({ kyc: updated });
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate KYC.');
    }
  }
);

// Vendor & Affiliate Withdrawals
app.post('/api/withdrawals', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const amountPaisa = Math.round(Number(b.amountPaisa || 0));
    if (!Number.isFinite(amountPaisa) || amountPaisa <= 0 || !b.accountDetails) {
      return res.status(400).json({ error: 'সঠিক টাকার পরিমাণ ও অ্যাকাউন্ট নম্বর দিন।' });
    }
    const settingsRows = await db
      .select()
      .from(systemSettingsTable)
      .where(eq(systemSettingsTable.configKey, 'primary_settings'))
      .limit(1);
    const minWd = Number((settingsRows[0]?.payload?.minWithdrawalPaisa as number) || INITIAL_SETTINGS.minWithdrawalPaisa);
    if (amountPaisa < minWd) {
      return res.status(400).json({ error: `সর্বনিম্ন উত্তোলনযোগ্য পরিমাণ ৳${minWd / 100}।` });
    }

    const extId = `wd_${Date.now()}`;
    const result = await db.transaction(async tx => {
      const [uRow] = await tx.select().from(users).where(eq(users.uid, req.dbUser!.uid)).limit(1);
      if (!uRow || uRow.walletBalancePaisa < amountPaisa) {
        return { error: 'অপর্যাপ্ত ওয়ালেট ব্যালেন্স।', status: 400 as const };
      }

      const [updatedUser] = await tx
        .update(users)
        .set({ walletBalancePaisa: uRow.walletBalancePaisa - amountPaisa })
        .where(eq(users.uid, req.dbUser!.uid))
        .returning();

      const [created] = await tx
        .insert(withdrawalRequests)
        .values({
          externalId: extId,
          userId: req.dbUser!.uid,
          userName: req.dbUser!.name,
          userRole: req.dbUser!.role,
          amountPaisa,
          paymentMethod: String(b.method || b.paymentMethod || 'bkash'),
          accountDetails: String(b.accountDetails).trim(),
          status: 'pending'
        })
        .returning();

      return { withdrawal: created, walletBalancePaisa: updatedUser.walletBalancePaisa };
    });

    if ('error' in result && result.error) {
      return res.status(result.status ?? 400).json({ error: result.error });
    }
    res.status(201).json(result);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to request withdrawal.');
  }
});

app.patch(
  '/api/withdrawals/:externalId/moderate',
  requireAuth,
  requireRole(['master_super_admin', 'admin', 'finance_manager']),
  async (req: AuthRequest, res: Response) => {
    try {
      const extId = req.params.externalId;
      const status = req.body?.status === 'approved' ? 'approved' : 'rejected';
      const txRef = req.body?.txRef ? String(req.body.txRef) : `PAY-${Date.now().toString().slice(-6)}`;

      const result = await db.transaction(async tx => {
        const [existing] = await tx
          .select()
          .from(withdrawalRequests)
          .where(eq(withdrawalRequests.externalId, extId))
          .limit(1);
        if (!existing) return { error: 'উত্তোলন আবেদন পাওয়া যায়নি।', status: 404 as const };
        if (existing.status !== 'pending') {
          return { error: 'এই উত্তোলন আবেদন ইতিমধ্যে প্রক্রিয়াকরণ সম্পন্ন হয়েছে।', status: 409 as const };
        }

        const [updated] = await tx
          .update(withdrawalRequests)
          .set({
            status,
            transactionReference: status === 'approved' ? txRef : null,
            rejectionReason: status === 'rejected' ? String(req.body?.reason || 'তথ্য অসম্পূর্ণ') : null,
            processedAt: new Date()
          })
          .where(eq(withdrawalRequests.externalId, extId))
          .returning();

        if (status === 'rejected') {
          await tx
            .update(users)
            .set({ walletBalancePaisa: sql`${users.walletBalancePaisa} + ${existing.amountPaisa}` })
            .where(eq(users.uid, existing.userId));
        } else {
          await tx.insert(financialLedger).values({
            externalId: `led_${Date.now()}_wd`,
            entryType: 'vendor_withdrawal',
            debitAccount: 'Vendor Wallet Payable',
            creditAccount: `Merchant ${existing.paymentMethod.toUpperCase()}`,
            amountPaisa: existing.amountPaisa,
            referenceId: txRef,
            notes: `Payout to ${existing.userName} (${existing.accountDetails})`,
            isAudited: true
          });
        }
        return { withdrawal: updated };
      });

      if ('error' in result && result.error) {
        return res.status(result.status ?? 400).json({ error: result.error });
      }
      res.json(result);
    } catch (err) {
      sendSafeDbError(res, 500, err, 'Failed to moderate withdrawal.');
    }
  }
);

// Business Directory Create & Update
app.post('/api/directory', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.businessName || !b.category || !b.phone || !b.description) {
      return res.status(400).json({ error: 'ব্যবসার নাম, ক্যাটাগরি, ফোন ও বিবরণ আবশ্যক।' });
    }
    const extId = `biz_${Date.now()}`;
    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));

    const [created] = await db
      .insert(businessDirectory)
      .values({
        externalId: extId,
        ownerUid: req.dbUser!.uid,
        businessName: String(b.businessName).trim(),
        category: String(b.category).trim(),
        division: String(b.division || 'Dhaka'),
        district: String(b.district || 'Dhaka'),
        address: String(b.address || `${b.district || 'Dhaka'}, Bangladesh`),
        phone: String(b.phone).trim(),
        whatsapp: String(b.whatsapp || b.phone).trim(),
        email: String(b.email || req.dbUser!.email),
        website: b.website ? String(b.website).trim() : null,
        description: String(b.description).trim(),
        logoUrl: b.logoUrl ? String(b.logoUrl).trim() : null,
        isVerified: isAdmin ? Boolean(b.isVerified) : false,
        isPremium: isAdmin ? Boolean(b.isPremium) : false,
        establishedYear: Number(b.establishedYear || new Date().getFullYear())
      })
      .returning();

    res.status(201).json({ business: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create business directory listing.');
  }
});

app.patch('/api/directory/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const rows = await db.select().from(businessDirectory).where(eq(businessDirectory.externalId, extId)).limit(1);
    const existing = rows[0];
    if (!existing) return res.status(404).json({ error: 'ব্যবসা প্রোফাইল পাওয়া যায়নি।' });

    const userRoles = new Set([req.dbUser!.role, ...(req.dbUser!.roles || [])]);
    const isAdmin = ['master_super_admin', 'admin'].some(r => userRoles.has(r));
    if (existing.ownerUid !== req.dbUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই ব্যবসা প্রোফাইল সম্পাদনার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const updates: Record<string, unknown> = {};
    if (typeof b.businessName === 'string' && b.businessName.trim()) updates.businessName = b.businessName.trim();
    if (typeof b.category === 'string' && b.category.trim()) updates.category = b.category.trim();
    if (typeof b.division === 'string') updates.division = b.division;
    if (typeof b.district === 'string') updates.district = b.district;
    if (typeof b.address === 'string') updates.address = b.address;
    if (typeof b.phone === 'string') updates.phone = b.phone;
    if (typeof b.whatsapp === 'string') updates.whatsapp = b.whatsapp;
    if (typeof b.email === 'string') updates.email = b.email;
    if (b.website !== undefined) updates.website = b.website ? String(b.website) : null;
    if (typeof b.description === 'string') updates.description = b.description;
    if (b.logoUrl !== undefined) updates.logoUrl = b.logoUrl ? String(b.logoUrl) : null;
    if (typeof b.establishedYear === 'number') updates.establishedYear = b.establishedYear;
    if (typeof b.isVerified === 'boolean' && isAdmin) updates.isVerified = b.isVerified;
    if (typeof b.isPremium === 'boolean' && isAdmin) updates.isPremium = b.isPremium;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'কোনো আপডেট তথ্য পাওয়া যায়নি।' });
    }

    const [updated] = await db
      .update(businessDirectory)
      .set(updates)
      .where(eq(businessDirectory.externalId, extId))
      .returning();
    res.json({ business: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update business directory listing.');
  }
});

// Combined Search History: Anyone can append a confirmed seeker search, ONLY Master Super Admin can GET
app.get('/api/admin/search-history', requireAuth, requireRole(['master_super_admin']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(searchHistoryRecords).orderBy(desc(searchHistoryRecords.timestamp));
    res.json({ searchHistory: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to load search history.');
  }
});

app.post('/api/search-history', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    if (!b.seekerName || !b.seekerPhone || !b.query) {
      return res.status(400).json({ error: 'সার্চ তথ্য অসম্পূর্ণ।' });
    }
    const dateKey = new Date().toISOString().slice(0, 10);
    const existingRows = await db.select().from(searchHistoryRecords).where(eq(searchHistoryRecords.dateKey, dateKey));
    const existing = existingRows.find(r => r.seekerPhone === b.seekerPhone);

    if (existing) {
      const mergedQueries = existing.combinedQueries.includes(b.query)
        ? existing.combinedQueries
        : [...existing.combinedQueries, b.query];
      const mergedIds = Array.from(new Set([...existing.combinedResultIds, ...(b.matchedIds || [])]));
      const mergedTitles = Array.from(new Set([...existing.combinedResultTitles, ...(b.matchedTitles || [])]));

      await db
        .update(searchHistoryRecords)
        .set({
          section: b.section || existing.section,
          query: b.query,
          combinedQueries: mergedQueries,
          matchedCount: mergedIds.length,
          combinedResultIds: mergedIds,
          combinedResultTitles: mergedTitles,
          timestamp: new Date()
        })
        .where(eq(searchHistoryRecords.id, existing.id));
      return res.json({ status: 'merged' });
    }

    await db.insert(searchHistoryRecords).values({
      externalId: `sh_${Date.now()}`,
      dateKey,
      seekerName: String(b.seekerName),
      seekerPhone: String(b.seekerPhone),
      seekerDistrict: String(b.seekerDistrict || 'Dhaka'),
      section: String(b.section || 'rentals'),
      query: String(b.query),
      combinedQueries: [String(b.query)],
      matchedCount: Array.isArray(b.matchedIds) ? b.matchedIds.length : 0,
      combinedResultIds: Array.isArray(b.matchedIds) ? b.matchedIds : [],
      combinedResultTitles: Array.isArray(b.matchedTitles) ? b.matchedTitles : []
    });
    res.status(201).json({ status: 'created' });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to store search history.');
  }
});

// ---------------------------------------------------------------------------
// 9. SEO, SETTINGS & POSTGRESQL BACKUP / RESTORE (ADMIN & MASTER ADMIN)
// ---------------------------------------------------------------------------

app.get('/api/admin/seo', requireAuth, requireRole(['master_super_admin', 'admin']), async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(seoConfigs);
    res.json({ seoConfigs: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch SEO settings.');
  }
});

app.put('/api/admin/seo/:pageKey', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const pageKey = req.params.pageKey;
    const b = req.body || {};
    const [updated] = await db
      .insert(seoConfigs)
      .values({
        pageKey,
        seoTitle: String(b.seoTitle || 'এতটুকু (Etotuku)'),
        metaDescription: String(b.metaDescription || ''),
        focusKeyword: String(b.focusKeyword || ''),
        canonicalUrl: String(b.canonicalUrl || `${SITE_ORIGIN}/`),
        ogImage: String(b.ogImage || '/assets/aistudio/5_copy_77258617.png'),
        robotsDirective: String(b.robotsDirective || 'index, follow'),
        socialShareText: b.socialShareText || null
      })
      .onConflictDoUpdate({
        target: seoConfigs.pageKey,
        set: {
          seoTitle: String(b.seoTitle || 'এতটুকু (Etotuku)'),
          metaDescription: String(b.metaDescription || ''),
          focusKeyword: String(b.focusKeyword || ''),
          canonicalUrl: String(b.canonicalUrl || `${SITE_ORIGIN}/`),
          ogImage: String(b.ogImage || '/assets/aistudio/5_copy_77258617.png'),
          robotsDirective: String(b.robotsDirective || 'index, follow'),
          socialShareText: b.socialShareText || null,
          updatedAt: new Date()
        }
      })
      .returning();
    res.json({ seoConfig: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update SEO configuration.');
  }
});

app.patch('/api/admin/cms/:sectionKey', requireAuth, requireRole(['master_super_admin', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const sectionKey = req.params.sectionKey;
    const isEnabled = Boolean(req.body?.isEnabled);
    const [updated] = await db
      .update(homepageSectionsTable)
      .set({ isEnabled, updatedAt: new Date() })
      .where(eq(homepageSectionsTable.sectionKey, sectionKey))
      .returning();
    if (!updated) return res.status(404).json({ error: 'সেকশন পাওয়া যায়নি।' });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'cms_section_toggle',
      targetTable: 'homepage_sections',
      targetId: sectionKey,
      afterJson: { isEnabled }
    });
    res.json({ section: updated });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update homepage CMS section.');
  }
});

app.put('/api/admin/settings', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const existingRows = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.configKey, 'primary_settings')).limit(1);
    const mergedPayload = { ...(existingRows[0]?.payload || INITIAL_SETTINGS), ...(req.body || {}) };
    await db
      .insert(systemSettingsTable)
      .values({ configKey: 'primary_settings', payload: mergedPayload })
      .onConflictDoUpdate({
        target: systemSettingsTable.configKey,
        set: { payload: mergedPayload, updatedAt: new Date() }
      });
    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'system_settings_updated',
      targetTable: 'system_settings',
      targetId: 'primary_settings',
      beforeJson: (existingRows[0]?.payload || null) as Record<string, unknown> | null,
      afterJson: mergedPayload as Record<string, unknown>
    });
    res.json({ systemSettings: mergedPayload });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to save system settings.');
  }
});

// Capability Requests & Master Root 16-Role RBAC Management
app.post('/api/capabilities/apply', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const role = String(req.body?.role || '').trim();
    const note = String(req.body?.note || '').trim().slice(0, 400);
    const allowedCapabilities = ['approved_vendor', 'reseller', 'advertiser', 'affiliate_marketer'];
    if (!allowedCapabilities.includes(role)) {
      return res.status(400).json({ error: 'অকার্যকর সক্ষমতা/রোল নির্বাচন করা হয়েছে।' });
    }
    const existing = await db
      .select()
      .from(userRoleAssignments)
      .where(and(eq(userRoleAssignments.uid, req.dbUser!.uid), eq(userRoleAssignments.role, role)))
      .limit(1);
    if (existing.length > 0) {
      return res.json({ assignment: existing[0] });
    }
    const [created] = await db
      .insert(userRoleAssignments)
      .values({
        externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        uid: req.dbUser!.uid,
        role,
        sectionScope: 'capability',
        status: 'pending',
        requestedNote: note || `${role} পোর্টাল অনুমোদনের আবেদন`
      })
      .returning();
    res.status(201).json({ assignment: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to submit capability application.');
  }
});

app.patch('/api/master-root/users/:uid/roles', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const targetUid = String(req.params.uid || '').trim();
    const b = req.body || {};
    const [targetUser] = await db.select().from(users).where(eq(users.uid, targetUid)).limit(1);
    if (!targetUser) return res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' });

    if (targetUser.email.toLowerCase() === 'saifoddowla@gmail.com' && b.primaryRole && b.primaryRole !== 'master_super_admin') {
      return res.status(403).json({ error: 'মাস্টার সুপার অ্যাডমিনের (Site Owner) মালিকানা পরিবর্তন বা অবনমন করা যাবে না।' });
    }

    const ALL_ROLES = new Set([
      'master_super_admin',
      'super_admin',
      'admin',
      'section_admin_tutor',
      'operations_manager',
      'finance_manager',
      'vendor_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'customer_support',
      'content_moderator',
      'approved_vendor',
      'affiliate_marketer',
      'reseller',
      'advertiser',
      'classified_seller',
      'tutor',
      'guardian',
      'teacher',
      'student',
      'customer',
      'guest_visitor'
    ]);

    const nextPrimaryRole =
      typeof b.primaryRole === 'string' && ALL_ROLES.has(b.primaryRole) ? b.primaryRole : targetUser.role;
    const rawRoles = Array.isArray(b.roles) ? b.roles.filter((r: unknown) => typeof r === 'string' && ALL_ROLES.has(r)) : targetUser.roles;
    const nextRolesSet = new Set<string>([nextPrimaryRole, ...(rawRoles as string[])]);
    if (b.revokeRole && typeof b.revokeRole === 'string' && b.revokeRole !== 'master_super_admin') {
      nextRolesSet.delete(b.revokeRole);
    }
    const nextRoles = Array.from(nextRolesSet);

    const nextVendorStatus = nextRoles.includes('approved_vendor')
      ? 'approved'
      : b.revokeRole === 'approved_vendor'
      ? 'rejected'
      : targetUser.vendorStatus;

    const updatedUser = await db.transaction(async tx => {
      const [u] = await tx
        .update(users)
        .set({
          role: nextPrimaryRole,
          roles: nextRoles,
          vendorStatus: nextVendorStatus
        })
        .where(eq(users.uid, targetUid))
        .returning();

      if (b.assignmentId) {
        await tx
          .update(userRoleAssignments)
          .set({
            status: b.assignmentStatus === 'revoked' ? 'revoked' : 'approved',
            grantedBy: req.dbUser!.uid,
            note: b.note ? String(b.note) : null,
            updatedAt: new Date()
          })
          .where(eq(userRoleAssignments.externalId, String(b.assignmentId)));
      } else {
        await tx.insert(userRoleAssignments).values({
          externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          uid: targetUid,
          role: b.revokeRole ? String(b.revokeRole) : nextPrimaryRole,
          sectionScope: String(b.sectionScope || 'global'),
          status: b.revokeRole ? 'revoked' : 'approved',
          grantedBy: req.dbUser!.uid,
          note: b.note ? String(b.note) : 'Master Super Admin direct assignment'
        });
      }

      return u;
    });

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: b.revokeRole ? 'rbac_role_revoked' : 'rbac_role_updated',
      targetTable: 'users',
      targetId: targetUid,
      beforeJson: { role: targetUser.role, roles: targetUser.roles },
      afterJson: { role: updatedUser.role, roles: updatedUser.roles }
    });

    res.json({ user: sanitizeUser(updatedUser) });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to update user RBAC roles.');
  }
});

app.get('/api/master-root/audit-logs', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(300);
    res.json({ auditLogs: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch audit logs.');
  }
});

app.get('/api/master-root/system-status', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    res.json({ gatewayStatus: getGatewayStatus() });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch system gateway status.');
  }
});

// Master Super Admin Only: Complete PostgreSQL Export + Dry-Run Validate + Atomic Transactional Restore
app.get('/api/admin/backups', requireAuth, requireMasterRoot, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(backupSnapshots).orderBy(desc(backupSnapshots.createdAt));
    res.json({ backups: rows });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to fetch backups.');
  }
});

async function buildFullDatabaseManifest(actorEmail: string) {
  const [
    allUserRows,
    catRows,
    prodRows,
    adRows,
    rentRows,
    lfRows,
    dirRows,
    bloodRows,
    bloodReqRows,
    seoRows,
    shRows,
    ledRows,
    orderRows,
    abRows,
    kycRows,
    wdRows,
    commRows,
    inqRows,
    savedRows,
    ptxRows,
    refRows,
    uraRows,
    gcRows,
    hpRows,
    adPlaceRows,
    settingsRows,
    mediaMetaRows,
    tutorProfileRows,
    tuitionPostRows,
    tuitionAppRows,
    tutorConsentRows,
    tutorReviewRows,
    tutorPayRows
  ] = await Promise.all([
    getAllUsers(),
    db.select().from(categories),
    db.select().from(digitalProducts),
    db.select().from(classifiedListings),
    db.select().from(rentalListings),
    db.select().from(lostFoundAnnouncements),
    db.select().from(businessDirectory),
    db.select().from(bloodDonors),
    db.select().from(bloodDonationRequests),
    db.select().from(seoConfigs),
    db.select().from(searchHistoryRecords),
    db.select().from(financialLedger),
    db.select().from(orders),
    db.select().from(adBookings),
    db.select().from(advertiserKyc),
    db.select().from(withdrawalRequests),
    db.select().from(commissionRules),
    db.select().from(inquiries),
    db.select().from(savedListings),
    db.select().from(paymentTransactions),
    db.select().from(refundRequests),
    db.select().from(userRoleAssignments),
    db.select().from(guardianConsents),
    db.select().from(homepageSectionsTable),
    db.select().from(adPlacementsTable),
    db.select().from(systemSettingsTable),
    db
      .select({
        id: mediaAssets.id,
        externalId: mediaAssets.externalId,
        uploaderUid: mediaAssets.uploaderUid,
        fileName: mediaAssets.fileName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        entityType: mediaAssets.entityType,
        entityId: mediaAssets.entityId,
        url: mediaAssets.url,
        createdAt: mediaAssets.createdAt
      })
      .from(mediaAssets),
    db.select().from(tutorProfiles),
    db.select().from(tuitionPosts),
    db.select().from(tuitionApplications),
    db.select().from(tutorGuardianConsents),
    db.select().from(tutorReviews),
    db.select().from(tutorPaymentSubmissions)
  ]);

  const counts = {
    users: allUserRows.length,
    categories: catRows.length,
    products: prodRows.length,
    classifiedAds: adRows.length,
    rentals: rentRows.length,
    lostFound: lfRows.length,
    directoryListings: dirRows.length,
    bloodDonors: bloodRows.length,
    bloodDonationRequests: bloodReqRows.length,
    seoConfigs: seoRows.length,
    searchHistory: shRows.length,
    ledgerEntries: ledRows.length,
    orders: orderRows.length,
    adBookings: abRows.length,
    kycDocs: kycRows.length,
    withdrawals: wdRows.length,
    commissionRules: commRows.length,
    inquiries: inqRows.length,
    savedListings: savedRows.length,
    paymentTransactions: ptxRows.length,
    refundRequests: refRows.length,
    userRoleAssignments: uraRows.length,
    guardianConsents: gcRows.length,
    homepageSections: hpRows.length,
    adPlacements: adPlaceRows.length,
    mediaAssets: mediaMetaRows.length,
    tutorProfiles: tutorProfileRows.length,
    tuitionPosts: tuitionPostRows.length,
    tuitionApplications: tuitionAppRows.length,
    tutorGuardianConsents: tutorConsentRows.length,
    tutorReviews: tutorReviewRows.length,
    tutorPaymentSubmissions: tutorPayRows.length
  };

  const manifestData = {
    schemaVersion: '3.3.0',
    platform: 'Akhanei (এখানেই) PostgreSQL Enterprise Snapshot + TutorConnect',
    createdAt: new Date().toISOString(),
    createdBy: actorEmail,
    counts,
    data: {
      users: allUserRows,
      categories: catRows,
      products: prodRows,
      classifiedAds: adRows,
      rentals: rentRows,
      lostFound: lfRows,
      directoryListings: dirRows,
      bloodDonors: bloodRows,
      bloodDonationRequests: bloodReqRows,
      seoConfigs: seoRows,
      searchHistory: shRows,
      ledgerEntries: ledRows,
      orders: orderRows,
      adBookings: abRows,
      kycDocs: kycRows,
      withdrawals: wdRows,
      commissionRules: commRows,
      inquiries: inqRows,
      savedListings: savedRows,
      paymentTransactions: ptxRows,
      refundRequests: refRows,
      userRoleAssignments: uraRows,
      guardianConsents: gcRows,
      homepageSections: hpRows,
      adPlacements: adPlaceRows,
      systemSettings: settingsRows,
      mediaAssetsMeta: mediaMetaRows,
      tutorProfiles: tutorProfileRows,
      tuitionPosts: tuitionPostRows,
      tuitionApplications: tuitionAppRows,
      tutorGuardianConsents: tutorConsentRows,
      tutorReviews: tutorReviewRows,
      tutorPaymentSubmissions: tutorPayRows
    }
  };

  const jsonStr = JSON.stringify(manifestData);
  const sizeBytes = Buffer.byteLength(jsonStr, 'utf8');
  const checksumSha256 = createHash('sha256').update(jsonStr).digest('hex');
  return { manifestData, sizeBytes, checksumSha256 };
}

app.post('/api/admin/backups', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const { manifestData, sizeBytes, checksumSha256 } = await buildFullDatabaseManifest(req.dbUser!.email);
    const extId = `bak_${Date.now()}`;
    const filename = `akhanei_pg_full_backup_${new Date().toISOString().slice(0, 10)}_${extId.slice(-5)}.json`;

    const [created] = await db
      .insert(backupSnapshots)
      .values({
        externalId: extId,
        filename,
        sizeBytes,
        itemCounts: manifestData.counts,
        checksumSha256,
        manifestData: manifestData as unknown as Record<string, unknown>,
        createdBy: req.dbUser!.email
      })
      .returning();

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'backup_created',
      targetTable: 'backup_snapshots',
      targetId: extId,
      afterJson: { filename, sizeBytes, checksumSha256 }
    });

    res.status(201).json({ backup: created });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to create PostgreSQL backup snapshot.');
  }
});

app.post('/api/master-root/backups/:externalId/validate', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    const [bak] = await db.select().from(backupSnapshots).where(eq(backupSnapshots.externalId, extId)).limit(1);
    if (!bak) return res.status(404).json({ error: 'ব্যাকআপ স্ন্যাপশট পাওয়া যায়নি।' });

    const manifest = (bak.manifestData || {}) as Record<string, unknown>;
    const serialized = JSON.stringify(manifest);
    const recomputedSha = createHash('sha256').update(serialized).digest('hex');
    const checksumValid = recomputedSha === bak.checksumSha256;
    const schemaVersion = String(manifest.schemaVersion || '3.0.0-legacy');
    const dataObj = (manifest.data || {}) as Record<string, unknown>;
    const warnings: string[] = [];
    if (!checksumValid) warnings.push('SHA-256 চেকসাম অমিল পাওয়া গেছে।');
    if (schemaVersion !== '3.2.0') warnings.push(`পূর্ববর্তী ভার্সন (${schemaVersion}) — আংশিক টেবিল পুনরুদ্ধার হতে পারে।`);
    if (!Array.isArray(dataObj.orders)) warnings.push('অর্ডার টেবিল এই স্ন্যাপশটে অনুপস্থিত।');

    res.json({
      validation: {
        valid: checksumValid && typeof dataObj === 'object',
        schemaVersion,
        checksumValid,
        filename: bak.filename,
        counts: bak.itemCounts,
        warnings
      }
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to validate backup snapshot.');
  }
});

app.post('/api/master-root/backups/:externalId/restore', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const extId = req.params.externalId;
    if (req.body?.confirm !== true) {
      return res.status(400).json({ error: 'রিস্টোর নিশ্চিত করতে confirm: true প্রদান আবশ্যক।' });
    }
    const [bak] = await db.select().from(backupSnapshots).where(eq(backupSnapshots.externalId, extId)).limit(1);
    if (!bak) return res.status(404).json({ error: 'ব্যাকআপ স্ন্যাপশট পাওয়া যায়নি।' });

    const manifest = (bak.manifestData || {}) as Record<string, unknown>;
    const recomputedSha = createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
    if (recomputedSha !== bak.checksumSha256) {
      return res.status(400).json({ error: 'চেকসাম যাচাই ব্যর্থ: ক্ষতিগ্রস্ত ব্যাকআপ ফাইল রিস্টোর করা যাবে না।' });
    }

    // Create automatic Pre-Restore Safety Snapshot BEFORE transactional restore
    const preSnap = await buildFullDatabaseManifest(req.dbUser!.email);
    const preId = `bak_prerestore_${Date.now()}`;
    await db.insert(backupSnapshots).values({
      externalId: preId,
      filename: `pre_restore_safety_${new Date().toISOString().slice(0, 10)}_${preId.slice(-5)}.json`,
      sizeBytes: preSnap.sizeBytes,
      itemCounts: preSnap.manifestData.counts,
      checksumSha256: preSnap.checksumSha256,
      manifestData: preSnap.manifestData as unknown as Record<string, unknown>,
      createdBy: req.dbUser!.email
    });

    const dataObj = (manifest.data || {}) as Record<string, Record<string, unknown>[]>;

    await db.transaction(async tx => {
      if (Array.isArray(dataObj.categories) && dataObj.categories.length > 0) {
        for (const c of dataObj.categories) {
          await tx
            .insert(categories)
            .values({
              slug: String(c.slug),
              parentSlug: c.parentSlug ? String(c.parentSlug) : null,
              listingType: String(c.listingType),
              nameBn: String(c.nameBn),
              nameEn: String(c.nameEn),
              iconName: String(c.iconName || 'Sparkles'),
              imageUrl: c.imageUrl ? String(c.imageUrl) : null,
              sortOrder: Number(c.sortOrder || 0),
              isActive: c.isActive !== false,
              customFields: Array.isArray(c.customFields) ? c.customFields.map(String) : [],
              pricingMethods: Array.isArray(c.pricingMethods) ? c.pricingMethods.map(String) : []
            })
            .onConflictDoUpdate({
              target: categories.slug,
              set: {
                nameBn: String(c.nameBn),
                nameEn: String(c.nameEn),
                isActive: c.isActive !== false,
                sortOrder: Number(c.sortOrder || 0)
              }
            });
        }
      }

      if (Array.isArray(dataObj.seoConfigs) && dataObj.seoConfigs.length > 0) {
        for (const s of dataObj.seoConfigs) {
          await tx
            .insert(seoConfigs)
            .values({
              pageKey: String(s.pageKey),
              seoTitle: String(s.seoTitle),
              metaDescription: String(s.metaDescription || ''),
              focusKeyword: String(s.focusKeyword || ''),
              canonicalUrl: String(s.canonicalUrl || SITE_ORIGIN),
              ogImage: String(s.ogImage || '/assets/aistudio/5_copy_77258617.png'),
              robotsDirective: String(s.robotsDirective || 'index, follow'),
              socialShareText: s.socialShareText ? String(s.socialShareText) : null
            })
            .onConflictDoUpdate({
              target: seoConfigs.pageKey,
              set: {
                seoTitle: String(s.seoTitle),
                metaDescription: String(s.metaDescription || ''),
                updatedAt: new Date()
              }
            });
        }
      }

      if (Array.isArray(dataObj.homepageSections) && dataObj.homepageSections.length > 0) {
        for (const sec of dataObj.homepageSections) {
          await tx
            .insert(homepageSectionsTable)
            .values({
              externalId: String(sec.externalId || sec.id),
              sectionKey: String(sec.sectionKey),
              title: String(sec.title),
              isEnabled: Boolean(sec.isEnabled),
              sortOrder: Number(sec.sortOrder || sec.order || 0),
              description: String(sec.description || '')
            })
            .onConflictDoUpdate({
              target: homepageSectionsTable.sectionKey,
              set: {
                isEnabled: Boolean(sec.isEnabled),
                title: String(sec.title),
                updatedAt: new Date()
              }
            });
        }
      }

      if (Array.isArray(dataObj.systemSettings) && dataObj.systemSettings.length > 0) {
        for (const st of dataObj.systemSettings) {
          if (st.configKey && st.payload) {
            await tx
              .insert(systemSettingsTable)
              .values({
                configKey: String(st.configKey),
                payload: st.payload as Record<string, unknown>
              })
              .onConflictDoUpdate({
                target: systemSettingsTable.configKey,
                set: {
                  payload: st.payload as Record<string, unknown>,
                  updatedAt: new Date()
                }
              });
          }
        }
      }

      if (Array.isArray(dataObj.commissionRules) && dataObj.commissionRules.length > 0) {
        for (const cr of dataObj.commissionRules) {
          await tx
            .insert(commissionRules)
            .values({
              externalId: String(cr.externalId),
              scope: String(cr.scope),
              targetId: cr.targetId ? String(cr.targetId) : null,
              targetName: String(cr.targetName),
              ratePercent: Number(cr.ratePercent),
              effectiveFrom: String(cr.effectiveFrom),
              notes: String(cr.notes || ''),
              isActive: Boolean(cr.isActive)
            })
            .onConflictDoUpdate({
              target: commissionRules.externalId,
              set: { ratePercent: Number(cr.ratePercent), isActive: Boolean(cr.isActive) }
            });
        }
      }
    });

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'backup_restored',
      targetTable: 'backup_snapshots',
      targetId: extId,
      afterJson: { preRestoreSnapshotId: preId, restoredFilename: bak.filename }
    });

    res.json({ restored: true, preRestoreSnapshotId: preId, filename: bak.filename });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to restore from PostgreSQL backup snapshot.');
  }
});

// ---------------------------------------------------------------------------
// 9B. MASTER SUPER ADMIN FULL-SITE SOURCE CODE BUNDLE (COPY) & ZIP EXPORT
// ---------------------------------------------------------------------------

interface SafeSourceFileEntry {
  relPath: string;
  absPath: string;
  sizeBytes: number;
}

const EXCLUDED_DIR_NAMES = new Set([
  'node_modules',
  'dist',
  '.git',
  '.aistudio',
  'private-vault',
  'data',
  'storage',
  '.next',
  '.cache'
]);

const EXCLUDED_EXACT_FILES = new Set([
  'package-lock.json',
  'bun.lock',
  'bun.lockb',
  'yarn.lock',
  '.auth.secret'
]);

const TEXT_SOURCE_EXT_RE = /\.(ts|tsx|js|jsx|mjs|cjs|css|html|json|md|rules|example|txt|svg)$/i;

function isExcludedSourceName(name: string): boolean {
  const lower = name.toLowerCase();
  if (EXCLUDED_EXACT_FILES.has(lower)) return true;
  if (lower.startsWith('.env') && lower !== '.env.example') return true;
  if (
    lower.endsWith('.key') ||
    lower.endsWith('.pem') ||
    lower.endsWith('.p12') ||
    lower.endsWith('.log') ||
    lower.endsWith('.sqlite') ||
    lower.endsWith('.db') ||
    lower.endsWith('.db-wal') ||
    lower.endsWith('.db-shm') ||
    lower.endsWith('.secret') ||
    lower.includes('serviceaccount') ||
    lower.includes('firebase-adminsdk') ||
    lower.includes('private-vault')
  ) {
    return true;
  }
  return false;
}

function collectSafeProjectFiles(includeAssets: boolean): SafeSourceFileEntry[] {
  const rootDir = path.resolve(__dirname);
  const collected: SafeSourceFileEntry[] = [];

  const walk = (dir: string, relBase: string) => {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      if (EXCLUDED_DIR_NAMES.has(entry.name) || isExcludedSourceName(entry.name)) continue;

      const resolved = path.resolve(dir, entry.name);
      if (!resolved.startsWith(rootDir + path.sep)) continue;

      const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!includeAssets && relPath === 'public') continue;
        walk(resolved, relPath);
      } else if (entry.isFile()) {
        if (!includeAssets && !TEXT_SOURCE_EXT_RE.test(entry.name)) continue;
        const st = fs.statSync(resolved);
        collected.push({ relPath, absPath: resolved, sizeBytes: st.size });
      }
    }
  };

  walk(rootDir, '');
  return collected;
}

app.get('/api/master-root/source-bundle', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const entries = collectSafeProjectFiles(false).filter(
      f => !f.relPath.startsWith('public/') && /\.(ts|tsx|js|jsx|mjs|cjs|css|html|json|md|rules|example|txt)$/i.test(f.relPath)
    );

    let totalBytes = 0;
    let totalLines = 0;
    const fileSummaries: { path: string; bytes: number; lines: number }[] = [];
    const chunks: string[] = [
      `// ============================================================================`,
      `// AKHANEI.COM (এখানেই) — FULL PLATFORM SOURCE CODE BUNDLE`,
      `// Generated At: ${new Date().toISOString()}`,
      `// Total Source Files: ${entries.length}`,
      `// Security Notice: Secrets (.env, private keys, node_modules) strictly excluded.`,
      `// ============================================================================\n`
    ];

    for (const entry of entries) {
      const content = fs.readFileSync(entry.absPath, 'utf8');
      const lineCount = content.split('\n').length;
      totalBytes += entry.sizeBytes;
      totalLines += lineCount;
      fileSummaries.push({ path: entry.relPath, bytes: entry.sizeBytes, lines: lineCount });
      chunks.push(
        `\n// ============================================================================\n// FILE: ${entry.relPath} (${lineCount} lines)\n// ============================================================================\n${content}`
      );
    }

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'full_site_source_bundle_fetched',
      targetTable: 'system',
      targetId: 'full-site-source-bundle',
      afterJson: { fileCount: entries.length, totalBytes, totalLines }
    });

    res.json({
      generatedAt: new Date().toISOString(),
      fileCount: entries.length,
      totalBytes,
      totalLines,
      files: fileSummaries,
      bundleText: chunks.join('\n')
    });
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to build full-site source code bundle.');
  }
});

app.get('/api/master-root/source-zip', requireAuth, requireMasterRoot, async (req: AuthRequest, res: Response) => {
  try {
    const includeAssets = req.query.includeAssets !== 'false';
    const entries = collectSafeProjectFiles(includeAssets);
    const zip = new JSZip();

    for (const entry of entries) {
      zip.file(entry.relPath, fs.readFileSync(entry.absPath));
    }

    zip.file(
      'README_EXPORT.txt',
      [
        'Akhanei.Com (এখানেই) — Full Site Source Code Archive',
        `Exported At: ${new Date().toISOString()}`,
        `Total Files Packed: ${entries.length}`,
        `Media Assets Included: ${includeAssets ? 'Yes (public/)' : 'Code Only'}`,
        '',
        'Quick Start:',
        '1. npm install',
        '2. Copy .env.example to .env and configure PostgreSQL / Firebase secrets',
        '3. npm run dev (Development) or npm run build && npm start (Production)',
        '',
        'Security Notice: .env secrets, private keys, node_modules, and dist folders are excluded.'
      ].join('\n')
    );

    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    await recordAuditLog({
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      action: 'full_site_source_zip_exported',
      targetTable: 'system',
      targetId: 'full-site-source-zip',
      afterJson: { fileCount: entries.length, includeAssets, zipBytes: buffer.length }
    });

    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="akhanei-full-site-source-${stamp}.zip"`);
    res.send(buffer);
  } catch (err) {
    sendSafeDbError(res, 500, err, 'Failed to generate full-site source ZIP archive.');
  }
});

// ---------------------------------------------------------------------------
// 10. SERVER-SIDE SOCIAL SHARE OG/TWITTER META INJECTION + VITE / PROD SPA
// ---------------------------------------------------------------------------

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

app.get('/api/og-thumbnail', async (req: Request, res: Response) => {
  try {
    const rawSrc = typeof req.query.src === 'string' ? req.query.src : undefined;
    const publicDir = path.join(__dirname, 'public');
    const jpgBuf = await generateFramedOgThumbnail(rawSrc, publicDir);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(jpgBuf);
  } catch (err) {
    console.error('OG thumbnail error:', err);
    res.redirect('/assets/aistudio/5_copy_77258617.png');
  }
});

function toOgThumbUrl(req: Request, urlPath?: string | null): string {
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = req.get('host') || 'etotuku.com';
  const origin = `${protoHeader}://${host}`;
  const raw = (urlPath || '/assets/aistudio/5_copy_77258617.png').trim();
  const normalized = /^https?:\/\//i.test(raw)
    ? raw
    : raw.startsWith('data:')
    ? '/assets/aistudio/5_copy_77258617.png'
    : raw.startsWith('/')
    ? raw
    : `/${raw}`;
  return `${origin}/api/og-thumbnail?src=${encodeURIComponent(normalized)}`;
}

interface ResolvedShareMeta {
  title: string;
  description: string;
  image: string;
  url: string;
}

async function resolveShareMeta(req: Request): Promise<ResolvedShareMeta> {
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = req.get('host') || 'etotuku.com';
  const origin = `${protoHeader}://${host}`;
  const pathname = req.path.replace(/\/+$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);

  const fallback: ResolvedShareMeta = {
    title: 'এতটুকু (Etotuku) — আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!',
    description:
      'বাংলাদেশের প্রিমিয়াম ডিজিটাল মার্কেটপ্লেস, ৬৪ জেলার ফ্রি বিজ্ঞাপন বাজার, পুরাতন ও নতুন পণ্য, রিসেলিং, রক্তদাতা ডিরেক্টরি ও বিজ্ঞাপন প্ল্যাটফর্ম। আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!',
    image: toOgThumbUrl(req, '/assets/aistudio/5_copy_77258617.png'),
    url: `${origin}${req.originalUrl}`
  };

  try {
    const qProduct = typeof req.query.product === 'string' ? req.query.product.trim() : '';
    const qBiz = typeof req.query.business === 'string' ? req.query.business.trim() : '';
    const lastPart = (parts[parts.length - 1] || '').toLowerCase();
    const isClassifiedSlug =
      pathname.startsWith('/classifieds/') &&
      parts.length >= 2 &&
      !['new-products', 'used-products', 'rentals'].includes(lastPart);
    const isLostFoundSlug =
      pathname.startsWith('/lost-found/') &&
      Boolean(parts[1]) &&
      !['lost', 'found', 'recovered'].includes(parts[1].toLowerCase());
    const needsDbLookup =
      Boolean(qProduct) ||
      (pathname.startsWith('/directory') && Boolean(qBiz)) ||
      (pathname.startsWith('/classifieds/rentals/') && Boolean(parts[2])) ||
      (pathname.startsWith('/rentals/') && Boolean(parts[1])) ||
      isClassifiedSlug ||
      isLostFoundSlug;

    if (!needsDbLookup) {
      if (pathname.startsWith('/tutorconnect')) {
        return {
          title: 'টিউটর দিচ্ছি / টিউটর নিচ্ছি | এতটুকু (Etotuku)',
          description:
            'বাংলাদেশের যেকোনো স্থান থেকে আপনার প্রয়োজন অনুযায়ী অভিজ্ঞ টিউটর খুঁজুন, টিউশন পোস্ট করুন এবং সহজেই উপযুক্ত শিক্ষক নির্বাচন করুন।',
          image: toOgThumbUrl(req, '/assets/images/tutor_hero_study_1795713075291.jpg'),
          url: `${origin}${req.originalUrl}`
        };
      }
      const hubTitles: Record<string, string> = {
        '/new': 'নতুন পণ্য ও ব্র্যান্ড স্টোর — এতটুকু (Etotuku)',
        '/used': 'পুরাতন ও ব্যবহৃত পণ্যের বাজার — এতটুকু (Etotuku)',
        '/buy': 'ক্রয় হাব — আপনার যা প্রয়োজন সব কিনুন | এতটুকু (Etotuku)',
        '/sell': 'বিক্রয় হাব — ফ্রি বিজ্ঞাপন ও ভেন্ডর স্টোর | এতটুকু (Etotuku)'
      };
      if (hubTitles[pathname]) {
        return { ...fallback, title: hubTitles[pathname] };
      }
      return fallback;
    }

    await ensureDatabaseSeeded();

    // 1. ?product=<slug|externalId>
    if (qProduct) {
      const [prod] = await db
        .select()
        .from(digitalProducts)
        .where(or(eq(digitalProducts.slug, qProduct), eq(digitalProducts.externalId, qProduct)))
        .limit(1);
      if (prod) {
        return {
          title: `${prod.title} — এতটুকু (Etotuku)`,
          description: prod.description.slice(0, 220),
          image: toOgThumbUrl(req, prod.coverImage),
          url: `${origin}${req.originalUrl}`
        };
      }
    }

    // 2. /classifieds/rentals/:slug or /rentals/:slug
    if ((pathname.startsWith('/classifieds/rentals/') && parts[2]) || (pathname.startsWith('/rentals/') && parts[1])) {
      const slug = decodeURIComponent(pathname.startsWith('/classifieds/rentals/') ? parts[2] : parts[1]);
      const [rent] = await db
        .select()
        .from(rentalListings)
        .where(or(eq(rentalListings.slug, slug), eq(rentalListings.externalId, slug)))
        .limit(1);
      if (rent) {
        return {
          title: `${rent.title} — ভাড়া হবে | এতটুকু (Etotuku)`,
          description: rent.description.slice(0, 220),
          image: toOgThumbUrl(req, rent.images?.[0]),
          url: `${origin}${req.originalUrl}`
        };
      }
    }

    // 3. /classifieds/(new-products|used-products)/:slug or /classifieds/:slug
    if (pathname.startsWith('/classifieds/') && parts.length >= 2) {
      const candidateSlug = decodeURIComponent(parts[parts.length - 1]);
      if (!['new-products', 'used-products', 'rentals'].includes(candidateSlug.toLowerCase())) {
        const [ad] = await db
          .select()
          .from(classifiedListings)
          .where(or(eq(classifiedListings.slug, candidateSlug), eq(classifiedListings.externalId, candidateSlug)))
          .limit(1);
        if (ad) {
          return {
            title: `${ad.title} — এতটুকু (Etotuku)`,
            description: ad.description.slice(0, 220),
            image: toOgThumbUrl(req, ad.images?.[0]),
            url: `${origin}${req.originalUrl}`
          };
        }
      }
    }

    // 4. /lost-found/:slug
    if (pathname.startsWith('/lost-found/') && parts[1]) {
      const slug = decodeURIComponent(parts[1]);
      if (!['lost', 'found', 'recovered'].includes(slug.toLowerCase())) {
        const [lf] = await db
          .select()
          .from(lostFoundAnnouncements)
          .where(or(eq(lostFoundAnnouncements.slug, slug), eq(lostFoundAnnouncements.externalId, slug)))
          .limit(1);
        if (lf) {
          return {
            title: `${lf.title} — হারানো ও প্রাপ্তি | এতটুকু (Etotuku)`,
            description: lf.description.slice(0, 220),
            image: toOgThumbUrl(req, lf.blurSensitiveImages ? null : lf.images?.[0]),
            url: `${origin}${req.originalUrl}`
          };
        }
      }
    }

    // 5. /directory/?business=<id>
    if (pathname.startsWith('/directory') && qBiz) {
      const [biz] = await db
        .select()
        .from(businessDirectory)
        .where(eq(businessDirectory.externalId, qBiz))
        .limit(1);
      if (biz) {
        return {
          title: `${biz.businessName} — ${biz.category} | এতটুকু (Etotuku)`,
          description: biz.description.slice(0, 220),
          image: toOgThumbUrl(req, biz.logoUrl),
          url: `${origin}${req.originalUrl}`
        };
      }
    }
  } catch (err) {
    console.warn('OG meta resolution fallback:', err);
  }

  return fallback;
}

function injectOgMeta(html: string, meta: ResolvedShareMeta): string {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeImg = escapeHtmlAttr(meta.image);
  const safeUrl = escapeHtmlAttr(meta.url);

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${safeImg}" />`)
    .replace(/<meta\s+property="og:image:width"[^>]*>/i, `<meta property="og:image:width" content="${OG_WIDTH}" />`)
    .replace(/<meta\s+property="og:image:height"[^>]*>/i, `<meta property="og:image:height" content="${OG_HEIGHT}" />`);

  const extraTags = [
    `<meta property="og:url" content="${safeUrl}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:alt" content="${safeTitle}" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImg}" />`
  ].join('\n    ');

  if (out.includes('</head>')) {
    out = out.replace('</head>', `    ${extraTags}\n  </head>`);
  }
  return out;
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/tutorconnect/api/') || req.path.startsWith('/assets/')) {
        return next();
      }
      try {
        const indexPath = path.join(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const meta = await resolveShareMeta(req);
        const finalHtml = injectOgMeta(transformed, meta);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req: Request, res: Response) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/tutorconnect/api/') || req.path.startsWith('/assets/')) {
        return res.status(404).json({ error: 'Resource not found.' });
      }
      if (!fs.existsSync(distIndex)) {
        return res.status(503).send('Build output not found. Please run npm run build.');
      }
      const rawHtml = fs.readFileSync(distIndex, 'utf8');
      const meta = await resolveShareMeta(req);
      const finalHtml = injectOgMeta(rawHtml, meta);
      res.status(200).set({ 'Content-Type': 'text/html' }).send(finalHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Akhanei (এখানেই) full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server startup error:', err);
  process.exit(1);
});
