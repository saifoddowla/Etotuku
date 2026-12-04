/**
 * @license
 * Akhanei.Com — TutorConnect (টিউটর দিচ্ছি / টিউটর নিচ্ছি) Express API Router
 * Mounted at /tutorconnect/api — Single Central Auth (Firebase + PostgreSQL), Strict Class 1–11 Hard Gate,
 * AES-256-GCM Encrypted Private Doc Vault, Minor Consent Protection & Master Root Controls.
 */

import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { and, desc, eq } from '../../db/sqlite-orm.ts';
import { db } from '../../db/index.ts';
import {
  users,
  tutorProfiles,
  tuitionPosts,
  tuitionApplications,
  tutorVerificationDocs,
  tutorGuardianConsents,
  tutorReviews,
  tutorNotifications,
  tutorPaymentSubmissions,
  systemSettingsTable,
  auditLogs
} from '../../db/schema.ts';
import {
  requireAuth,
  optionalAuth,
  requireRole,
  requireMasterRoot,
  hasAnyRole
} from '../../middleware/auth.ts';
import type { AuthRequest } from '../../middleware/auth.ts';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  TUITION_MODES,
  SUBJECT_OPTIONS,
  AVAILABILITY_DAYS,
  getBangladeshiLocations,
  getLocalAreasForUpazila,
  validateAcademicClassScope,
  containsRejectedAcademicText
} from '../shared/constants.ts';
import type {
  TutorProfile,
  TuitionPost,
  TuitionApplication,
  TutorVerificationDocMeta,
  GuardianConsentRecord,
  TutorReview,
  TutorNotification,
  TutorPaymentPolicy,
  TutorPaymentSubmission
} from '../shared/types.ts';
import {
  encryptAndStorePrivateDoc,
  decryptPrivateDocToBase64,
  deletePrivateVaultFile
} from './vault.ts';
import { ensureTutorConnectSeeded, DEFAULT_TUTOR_POLICY } from './seed.ts';

export const tutorConnectRouter = express.Router();

const TUTOR_ADMIN_ROLES = ['master_super_admin', 'super_admin', 'admin', 'section_admin_tutor'];

async function getTutorPolicy(): Promise<TutorPaymentPolicy> {
  await ensureTutorConnectSeeded();
  const rows = await db
    .select()
    .from(systemSettingsTable)
    .where(eq(systemSettingsTable.configKey, 'tutor_connect_policy'))
    .limit(1);
  if (rows.length === 0) return DEFAULT_TUTOR_POLICY;
  const payload = (rows[0].payload || {}) as Partial<TutorPaymentPolicy>;
  return {
    ...DEFAULT_TUTOR_POLICY,
    ...payload,
    authorizedPaymentChannels: {
      ...DEFAULT_TUTOR_POLICY.authorizedPaymentChannels,
      ...(payload.authorizedPaymentChannels || {})
    }
  };
}

async function writeTutorAuditLog(params: {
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
      externalId: `aud_tc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: params.action,
      targetTable: params.targetTable,
      targetId: params.targetId,
      beforeJson: params.beforeJson ?? null,
      afterJson: params.afterJson ?? null
    });
  } catch (err) {
    console.warn('TutorConnect audit log warning:', err);
  }
}

async function createTutorNotification(params: {
  recipientUid: string;
  title: string;
  message: string;
  type?: string;
  linkPath?: string;
}) {
  try {
    await db.insert(tutorNotifications).values({
      externalId: `tnot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      recipientUid: params.recipientUid,
      title: params.title,
      message: params.message,
      type: params.type || 'info',
      linkPath: params.linkPath || '/tutorconnect/dashboard',
      isRead: false
    });
  } catch (err) {
    console.warn('TutorConnect notification write warning:', err);
  }
}

function mapTutorRow(
  r: typeof tutorProfiles.$inferSelect,
  includePrivateContact = false
): TutorProfile {
  return {
    id: r.externalId,
    uid: r.uid,
    fullName: r.fullName,
    headline: r.headline,
    bio: r.bio,
    gender: r.gender === 'female' ? 'female' : 'male',
    avatarUrl: r.avatarUrl,
    phone: includePrivateContact ? r.phone : undefined,
    email: includePrivateContact ? r.email : undefined,
    division: r.division,
    district: r.district,
    upazila: r.upazila,
    localArea: r.localArea,
    curricula: r.curricula || [],
    classes: r.classes || [],
    subjects: r.subjects || [],
    tuitionModes: r.tuitionModes || ['Home'],
    expectedSalaryBdt: r.expectedSalaryBdt,
    experienceYears: r.experienceYears,
    educationQualification: r.educationQualification,
    institution: r.institution,
    availabilityDays: r.availabilityDays || [],
    isVerified: r.isVerified,
    verificationStatus: (r.verificationStatus || 'unverified') as TutorProfile['verificationStatus'],
    isPublished: r.isPublished,
    ratingAvg: r.ratingAvg,
    reviewsCount: r.reviewsCount,
    isDemo: r.isDemo,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString()
  };
}

function mapPostRow(
  p: typeof tuitionPosts.$inferSelect,
  includePrivateGuardianPhone = false
): TuitionPost {
  return {
    id: p.externalId,
    guardianUid: p.guardianUid,
    guardianName: p.guardianName,
    guardianPhone: includePrivateGuardianPhone ? p.guardianPhone : undefined,
    studentLabel: p.studentLabel,
    isMinorStudent: p.isMinorStudent,
    consentRecordId: p.consentRecordId,
    title: p.title,
    subject: p.subject,
    classes: p.classes || [],
    curriculum: p.curriculum,
    preferredTutorGender: (p.preferredTutorGender || 'any') as TuitionPost['preferredTutorGender'],
    daysPerWeek: p.daysPerWeek,
    tuitionMode: (p.tuitionMode || 'Home') as TuitionPost['tuitionMode'],
    division: p.division,
    district: p.district,
    upazila: p.upazila,
    localArea: p.localArea,
    salaryMinBdt: p.salaryMinBdt,
    salaryMaxBdt: p.salaryMaxBdt,
    requiredQualifications: p.requiredQualifications,
    instructions: p.instructions,
    status: (p.status || 'active') as TuitionPost['status'],
    isFeatured: p.isFeatured,
    applicantsCount: p.applicantsCount,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString()
  };
}

function mapDocRow(d: typeof tutorVerificationDocs.$inferSelect): TutorVerificationDocMeta {
  return {
    id: d.externalId,
    tutorUid: d.tutorUid,
    tutorName: d.tutorName,
    docType: d.docType as TutorVerificationDocMeta['docType'],
    originalFileName: d.originalFileName,
    mimeType: d.mimeType,
    sizeBytes: d.sizeBytes,
    status: d.status as TutorVerificationDocMeta['status'],
    reviewedBy: d.reviewedBy,
    rejectionReason: d.rejectionReason,
    retentionUntil: d.retentionUntil,
    createdAt: d.createdAt.toISOString()
  };
}

// ---------------------------------------------------------------------------
// 1. PUBLIC METADATA & DISCOVERY (CLASS 1–11 HARD GATE + BANGLADESH LOCATIONS)
// ---------------------------------------------------------------------------

tutorConnectRouter.get('/meta/locations', async (_req: Request, res: Response) => {
  try {
    const [policy] = await Promise.all([getTutorPolicy()]);
    const geo = getBangladeshiLocations();
    res.json({
      divisions: geo.divisions,
      tree: geo.tree,
      allowedClasses: ALLOWED_CLASSES,
      curricula: CURRICULA_OPTIONS,
      tuitionModes: TUITION_MODES,
      subjects: SUBJECT_OPTIONS,
      availabilityDays: AVAILABILITY_DAYS,
      policy
    });
  } catch (err) {
    console.error('TutorConnect meta error:', err);
    res.status(500).json({ error: 'লোকেশন ও একাডেমিক মেটাডাটা লোড করা যায়নি।' });
  }
});

tutorConnectRouter.get('/meta/local-areas', (req: Request, res: Response) => {
  const upazila = String(req.query.upazila || '').trim();
  res.json({ areas: getLocalAreasForUpazila(upazila) });
});

tutorConnectRouter.get('/tutors', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureTutorConnectSeeded();
    const rows = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.isPublished, true))
      .orderBy(desc(tutorProfiles.isVerified), desc(tutorProfiles.ratingAvg));

    const q = String(req.query.q || '').trim().toLowerCase();
    const division = String(req.query.division || '').trim();
    const district = String(req.query.district || '').trim();
    const upazila = String(req.query.upazila || '').trim();
    const localArea = String(req.query.localArea || '').trim().toLowerCase();
    const classFilter = String(req.query.class || '').trim();
    const subject = String(req.query.subject || '').trim().toLowerCase();
    const curriculum = String(req.query.curriculum || '').trim();
    const mode = String(req.query.mode || '').trim();
    const gender = String(req.query.gender || '').trim();
    const maxSalary = Number(req.query.maxSalary || 0);
    const verifiedOnly = req.query.verifiedOnly === 'true';

    const canViewAdminContacts = hasAnyRole(req.dbUser, TUTOR_ADMIN_ROLES);

    const filtered = rows
      .filter(r => {
        if (division && r.division !== division) return false;
        if (district && r.district !== district) return false;
        if (upazila && r.upazila !== upazila) return false;
        if (localArea && !r.localArea.toLowerCase().includes(localArea)) return false;
        if (classFilter && !(r.classes || []).includes(classFilter)) return false;
        if (curriculum && !(r.curricula || []).includes(curriculum)) return false;
        if (mode && !(r.tuitionModes || []).includes(mode) && !(r.tuitionModes || []).includes('Both')) {
          return false;
        }
        if (gender && r.gender !== gender) return false;
        if (maxSalary > 0 && r.expectedSalaryBdt > maxSalary) return false;
        if (verifiedOnly && !r.isVerified) return false;
        if (
          subject &&
          !(r.subjects || []).some(s => s.toLowerCase().includes(subject)) &&
          !r.headline.toLowerCase().includes(subject)
        ) {
          return false;
        }
        if (q) {
          const hay = `${r.fullName} ${r.headline} ${r.institution} ${r.localArea} ${r.upazila} ${r.district} ${(r.subjects || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map(r => mapTutorRow(r, canViewAdminContacts || req.dbUser?.uid === r.uid));

    res.json({ tutors: filtered });
  } catch (err) {
    console.error('TutorConnect get tutors error:', err);
    res.status(500).json({ error: 'টিউটর তালিকা লোড করা যায়নি।' });
  }
});

tutorConnectRouter.get('/tutors/:externalId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureTutorConnectSeeded();
    const externalId = String(req.params.externalId || '').trim();
    const [tutor] = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.externalId, externalId))
      .limit(1);
    if (!tutor) return res.status(404).json({ error: 'টিউটর প্রোফাইল পাওয়া যায়নি।' });

    const reviewsRows = await db
      .select()
      .from(tutorReviews)
      .where(eq(tutorReviews.tutorProfileId, tutor.externalId))
      .orderBy(desc(tutorReviews.createdAt));

    const canSeeContact =
      hasAnyRole(req.dbUser, TUTOR_ADMIN_ROLES) || req.dbUser?.uid === tutor.uid;

    res.json({
      tutor: mapTutorRow(tutor, canSeeContact),
      reviews: reviewsRows.map(
        (rv): TutorReview => ({
          id: rv.externalId,
          tutorUid: rv.tutorUid,
          tutorProfileId: rv.tutorProfileId,
          reviewerUid: rv.reviewerUid,
          reviewerName: rv.reviewerName,
          postId: rv.postId,
          rating: rv.rating,
          comment: rv.comment,
          createdAt: rv.createdAt.toISOString()
        })
      )
    });
  } catch (err) {
    console.error('TutorConnect tutor detail error:', err);
    res.status(500).json({ error: 'টিউটর প্রোফাইল তথ্য লোড করা যায়নি।' });
  }
});

tutorConnectRouter.get('/posts', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureTutorConnectSeeded();
    const rows = await db.select().from(tuitionPosts).orderBy(desc(tuitionPosts.isFeatured), desc(tuitionPosts.createdAt));

    const q = String(req.query.q || '').trim().toLowerCase();
    const division = String(req.query.division || '').trim();
    const district = String(req.query.district || '').trim();
    const upazila = String(req.query.upazila || '').trim();
    const localArea = String(req.query.localArea || '').trim().toLowerCase();
    const classFilter = String(req.query.class || '').trim();
    const subject = String(req.query.subject || '').trim().toLowerCase();
    const curriculum = String(req.query.curriculum || '').trim();
    const mode = String(req.query.mode || '').trim();
    const maxSalary = Number(req.query.maxSalary || 0);

    const isAdmin = hasAnyRole(req.dbUser, TUTOR_ADMIN_ROLES);

    const filtered = rows
      .filter(p => {
        if (p.status !== 'active' && !isAdmin && p.guardianUid !== req.dbUser?.uid) return false;
        if (division && p.division !== division) return false;
        if (district && p.district !== district) return false;
        if (upazila && p.upazila !== upazila) return false;
        if (localArea && !p.localArea.toLowerCase().includes(localArea)) return false;
        if (classFilter && !(p.classes || []).includes(classFilter)) return false;
        if (curriculum && p.curriculum !== curriculum) return false;
        if (mode && p.tuitionMode !== mode && p.tuitionMode !== 'Both') return false;
        if (maxSalary > 0 && p.salaryMinBdt > maxSalary) return false;
        if (subject && !p.subject.toLowerCase().includes(subject) && !p.title.toLowerCase().includes(subject)) {
          return false;
        }
        if (q) {
          const hay = `${p.title} ${p.subject} ${p.curriculum} ${p.localArea} ${p.upazila} ${p.district}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      // STRICT MINOR SAFETY: Never leak guardian phone number on public board!
      .map(p => mapPostRow(p, isAdmin || req.dbUser?.uid === p.guardianUid));

    res.json({ posts: filtered });
  } catch (err) {
    console.error('TutorConnect get posts error:', err);
    res.status(500).json({ error: 'টিউশন বোর্ড লোড করা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 2. AUTHENTICATED USER PROFILE, CAPABILITIES & TUTOR PROFILE
// ---------------------------------------------------------------------------

tutorConnectRouter.get('/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const [tutor] = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.uid, dbUser.uid))
      .limit(1);
    const docs = await db
      .select()
      .from(tutorVerificationDocs)
      .where(eq(tutorVerificationDocs.tutorUid, dbUser.uid))
      .orderBy(desc(tutorVerificationDocs.createdAt));

    const userRoles = new Set([dbUser.role, ...(dbUser.roles || [])]);
    res.json({
      user: {
        uid: dbUser.uid,
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone,
        role: dbUser.role,
        roles: Array.from(userRoles)
      },
      tutorProfile: tutor ? mapTutorRow(tutor, true) : null,
      verificationDocs: docs.filter(d => d.status !== 'deleted').map(mapDocRow)
    });
  } catch (err) {
    console.error('TutorConnect get profile error:', err);
    res.status(500).json({ error: 'প্রোফাইল তথ্য লোড করা যায়নি।' });
  }
});

tutorConnectRouter.post('/profile/capability', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const capability = String(req.body?.capability || '').trim();
    // Strictly allow TutorConnect marketplace capabilities; NEVER merge Coaching ERP 'teacher' or admin roles!
    if (capability !== 'tutor' && capability !== 'guardian') {
      return res.status(400).json({ error: 'অননুমোদিত ক্যাপাবিলিটি। শুধুমাত্র tutor অথবা guardian সক্রিয় করা যাবে।' });
    }
    const enable = req.body?.enable !== false;
    const currentSet = new Set([dbUser.role, ...(dbUser.roles || [])]);
    if (enable) {
      currentSet.add(capability);
    } else if (dbUser.role !== capability) {
      currentSet.delete(capability);
    }
    const nextRoles = Array.from(currentSet);
    await db.update(users).set({ roles: nextRoles }).where(eq(users.uid, dbUser.uid));
    res.json({ success: true, roles: nextRoles });
  } catch (err) {
    console.error('Capability toggle error:', err);
    res.status(500).json({ error: 'ক্যাপাবিলিটি আপডেট করা যায়নি।' });
  }
});

tutorConnectRouter.put('/profile/tutor', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const b = req.body || {};

    const classCheck = validateAcademicClassScope(b.classes);
    if (!classCheck.valid) {
      return res.status(400).json({ error: classCheck.error });
    }

    const fullName = String(b.fullName || dbUser.name || '').trim();
    const headline = String(b.headline || '').trim();
    const bio = String(b.bio || '').trim();
    const educationQualification = String(b.educationQualification || '').trim();
    const institution = String(b.institution || '').trim();
    const division = String(b.division || '').trim();
    const district = String(b.district || '').trim();
    const upazila = String(b.upazila || '').trim();
    const localArea = String(b.localArea || '').trim();

    if (!fullName || !headline || !division || !district || !upazila) {
      return res.status(400).json({ error: 'নাম, হেডলাইন এবং বিভাগ/জেলা/উপজেলা পূরণ করা বাধ্যতামূলক।' });
    }

    if (
      containsRejectedAcademicText(`${headline} ${bio}`)
    ) {
      return res.status(400).json({
        error:
          'টিউটর কানেক্ট শুধুমাত্র ১ম থেকে ১১শ শ্রেণির টিউশনের জন্য। প্রোফাইল বিবরণে দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয় ভর্তি বা বিসিএস/অনার্স টিউশন যুক্ত করা যাবে না।'
      });
    }

    const curricula = Array.isArray(b.curricula) && b.curricula.length > 0
      ? b.curricula.map((c: unknown) => String(c))
      : ['বাংলা মাধ্যম'];
    const subjects = Array.isArray(b.subjects) && b.subjects.length > 0
      ? b.subjects.map((s: unknown) => String(s))
      : ['সকল বিষয় (All Subjects)'];
    const tuitionModes = Array.isArray(b.tuitionModes) && b.tuitionModes.length > 0
      ? b.tuitionModes.map((m: unknown) => String(m))
      : ['Home'];
    const availabilityDays = Array.isArray(b.availabilityDays)
      ? b.availabilityDays.map((d: unknown) => String(d))
      : ['শনি', 'সোম', 'বুধ'];

    const expectedSalaryBdt = Math.max(500, Math.min(200000, Number(b.expectedSalaryBdt || 4000)));
    const experienceYears = Math.max(0, Math.min(50, Number(b.experienceYears || 0)));
    const gender = b.gender === 'female' ? 'female' : 'male';
    const phone = String(b.phone || dbUser.phone || '').trim();
    const email = String(b.email || dbUser.email || '').trim();
    const isPublished = b.isPublished !== false;
    const avatarUrl = typeof b.avatarUrl === 'string' && b.avatarUrl.trim() ? b.avatarUrl.trim() : '/assets/images/tutor_verified_avatar_1795713080258.jpg';

    const existing = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.uid, dbUser.uid))
      .limit(1);

    let saved: typeof tutorProfiles.$inferSelect;
    if (existing.length > 0) {
      const [updated] = await db
        .update(tutorProfiles)
        .set({
          fullName,
          headline,
          bio,
          gender,
          avatarUrl,
          phone,
          email,
          division,
          district,
          upazila,
          localArea,
          curricula,
          classes: classCheck.normalized,
          subjects,
          tuitionModes,
          expectedSalaryBdt,
          experienceYears,
          educationQualification,
          institution,
          availabilityDays,
          isPublished,
          updatedAt: new Date()
        })
        .where(eq(tutorProfiles.uid, dbUser.uid))
        .returning();
      saved = updated;
    } else {
      const [inserted] = await db
        .insert(tutorProfiles)
        .values({
          externalId: `tut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          uid: dbUser.uid,
          fullName,
          headline,
          bio,
          gender,
          avatarUrl,
          phone,
          email,
          division,
          district,
          upazila,
          localArea,
          curricula,
          classes: classCheck.normalized,
          subjects,
          tuitionModes,
          expectedSalaryBdt,
          experienceYears,
          educationQualification,
          institution,
          availabilityDays,
          isPublished,
          isVerified: false,
          verificationStatus: 'unverified',
          ratingAvg: 5.0,
          reviewsCount: 0,
          isDemo: false
        })
        .returning();
      saved = inserted;
    }

    // Safely add 'tutor' capability without modifying existing Coaching ERP or admin roles
    const nextRoles = Array.from(new Set([dbUser.role, ...(dbUser.roles || []), 'tutor']));
    await db.update(users).set({ roles: nextRoles }).where(eq(users.uid, dbUser.uid));

    res.json({ tutorProfile: mapTutorRow(saved, true), roles: nextRoles });
  } catch (err) {
    console.error('Tutor profile upsert error:', err);
    res.status(500).json({ error: 'টিউটর প্রোফাইল সংরক্ষণ করা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 3. ENCRYPTED PRIVATE DOCUMENT VAULT (AES-256-GCM OUTSIDE public/)
// ---------------------------------------------------------------------------

tutorConnectRouter.post('/verification/docs', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const b = req.body || {};
    const docType = String(b.docType || 'nid').trim();
    if (!['nid', 'student_id', 'academic_certificate'].includes(docType)) {
      return res.status(400).json({ error: 'সঠিক ডকুমেন্ট ধরন নির্বাচন করুন (NID / Student ID / Academic Certificate)।' });
    }
    const originalFileName = String(b.originalFileName || 'document.png').trim().slice(0, 120);
    const mimeType = String(b.mimeType || 'image/png').trim();
    const base64Payload = String(b.base64Payload || '').trim();
    if (!base64Payload) {
      return res.status(400).json({ error: 'অনুগ্রহ করে ডকুমেন্ট ফাইল আপলোড করুন।' });
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(mimeType)) {
      return res.status(400).json({ error: 'শুধুমাত্র JPG, PNG, WebP অথবা PDF ফাইল আপলোড করা যাবে।' });
    }

    const encrypted = encryptAndStorePrivateDoc({
      base64Payload,
      tutorUid: dbUser.uid,
      docType
    });

    const policy = await getTutorPolicy();
    const retentionDate = new Date(Date.now() + (policy.retentionDays || 90) * 86_400_000)
      .toISOString()
      .slice(0, 10);

    const [doc] = await db
      .insert(tutorVerificationDocs)
      .values({
        externalId: `tdoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        tutorUid: dbUser.uid,
        tutorName: dbUser.name,
        docType,
        originalFileName,
        mimeType,
        sizeBytes: encrypted.sizeBytes,
        vaultFileKey: encrypted.vaultFileKey,
        encryptionIv: encrypted.ivHex,
        encryptionAuthTag: encrypted.authTagHex,
        status: 'pending',
        retentionUntil: retentionDate
      })
      .returning();

    await db
      .update(tutorProfiles)
      .set({ verificationStatus: 'pending', updatedAt: new Date() })
      .where(eq(tutorProfiles.uid, dbUser.uid));

    await writeTutorAuditLog({
      actorUid: dbUser.uid,
      actorRole: dbUser.role,
      action: 'tutor_doc_uploaded_encrypted',
      targetTable: 'tutor_verification_docs',
      targetId: doc.externalId,
      afterJson: { docType, sizeBytes: encrypted.sizeBytes, retentionUntil: retentionDate }
    });

    res.status(201).json({ doc: mapDocRow(doc) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'ডকুমেন্ট এনক্রিপশন ও আপলোড ব্যর্থ হয়েছে।';
    res.status(400).json({ error: msg });
  }
});

tutorConnectRouter.delete('/verification/docs/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const externalId = String(req.params.externalId || '').trim();
    const [doc] = await db
      .select()
      .from(tutorVerificationDocs)
      .where(eq(tutorVerificationDocs.externalId, externalId))
      .limit(1);
    if (!doc) return res.status(404).json({ error: 'ডকুমেন্ট পাওয়া যায়নি।' });

    const isAdmin = hasAnyRole(dbUser, TUTOR_ADMIN_ROLES);
    if (doc.tutorUid !== dbUser.uid && !isAdmin) {
      return res.status(403).json({ error: 'এই ডকুমেন্ট মুছে ফেলার অনুমতি নেই।' });
    }

    deletePrivateVaultFile(doc.vaultFileKey);
    await db
      .update(tutorVerificationDocs)
      .set({ status: 'deleted', updatedAt: new Date() })
      .where(eq(tutorVerificationDocs.externalId, externalId));

    await writeTutorAuditLog({
      actorUid: dbUser.uid,
      actorRole: dbUser.role,
      action: 'tutor_doc_deleted',
      targetTable: 'tutor_verification_docs',
      targetId: externalId
    });

    res.json({ success: true });
  } catch (err) {
    console.error('TutorConnect doc delete error:', err);
    res.status(500).json({ error: 'ডকুমেন্ট মুছে ফেলা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 4. TUITION POSTS (GUARDIAN CONSENT + CLASS 1–11 HARD GATE + MINOR SAFETY)
// ---------------------------------------------------------------------------

tutorConnectRouter.post('/posts', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const b = req.body || {};

    const classCheck = validateAcademicClassScope(b.classes);
    if (!classCheck.valid) {
      return res.status(400).json({ error: classCheck.error });
    }

    const title = String(b.title || '').trim();
    const subject = String(b.subject || '').trim();
    const curriculum = String(b.curriculum || 'বাংলা মাধ্যম').trim();
    const tuitionMode = ['Home', 'Online', 'Both'].includes(String(b.tuitionMode)) ? String(b.tuitionMode) : 'Home';
    const division = String(b.division || '').trim();
    const district = String(b.district || '').trim();
    const upazila = String(b.upazila || '').trim();
    const localArea = String(b.localArea || '').trim();
    const guardianName = String(b.guardianName || dbUser.name || '').trim();
    const guardianPhone = String(b.guardianPhone || dbUser.phone || '').trim();
    const relationship = String(b.relationship || 'guardian').trim();
    const requiredQualifications = String(b.requiredQualifications || '').trim();
    const instructions = String(b.instructions || '').trim();

    if (
      containsRejectedAcademicText(`${title} ${subject} ${requiredQualifications} ${instructions}`)
    ) {
      return res.status(400).json({
        error:
          'টিউশন পোস্টে দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয়, অনার্স, মাস্টার্স বা ভর্তি কোচিং অনুমোদিত নয়। শুধুমাত্র ১ম–১১শ শ্রেণির পোস্ট করা যাবে।'
      });
    }

    if (!title || !subject || !division || !district || !upazila || !guardianName || !guardianPhone) {
      return res.status(400).json({ error: 'শিরোনাম, বিষয়, এলাকা এবং অভিভাবকের নাম ও ফোন নম্বর বাধ্যতামূলক।' });
    }

    if (b.consentAccepted !== true || b.emergencyPolicyAccepted !== true) {
      return res.status(400).json({
        error: '১ম–১১শ শ্রেণির অপ্রাপ্তবয়স্ক শিক্ষার্থীর টিউশন পোস্ট প্রকাশের জন্য অভিভাবকের ডিজিটাল সম্মতি (Guardian Consent) বাধ্যতামূলক।'
      });
    }

    const policy = await getTutorPolicy();
    const postExternalId = `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const consentExternalId = `cons_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const salaryMinBdt = Math.max(500, Number(b.salaryMinBdt || 3000));
    const salaryMaxBdt = Math.max(salaryMinBdt, Number(b.salaryMaxBdt || salaryMinBdt + 1500));
    const daysPerWeek = Math.max(1, Math.min(7, Number(b.daysPerWeek || 4)));

    const initialStatus = policy.requireAdminModerationForPosts ? 'pending_moderation' : 'active';

    const created = await db.transaction(async tx => {
      await tx.insert(tutorGuardianConsents).values({
        externalId: consentExternalId,
        postId: postExternalId,
        guardianUid: dbUser.uid,
        guardianName,
        guardianPhone,
        studentClass: classCheck.normalized[0],
        relationship,
        consentAccepted: true,
        emergencyPolicyAccepted: true,
        status: 'verified'
      });

      const [postRow] = await tx
        .insert(tuitionPosts)
        .values({
          externalId: postExternalId,
          guardianUid: dbUser.uid,
          guardianName,
          guardianPhone,
          studentLabel: String(b.studentLabel || `${classCheck.normalized[0]} শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)`),
          isMinorStudent: true,
          consentRecordId: consentExternalId,
          title,
          subject,
          classes: classCheck.normalized,
          curriculum,
          preferredTutorGender: ['any', 'male', 'female'].includes(String(b.preferredTutorGender))
            ? String(b.preferredTutorGender)
            : 'any',
          daysPerWeek,
          tuitionMode,
          division,
          district,
          upazila,
          localArea,
          salaryMinBdt,
          salaryMaxBdt,
          requiredQualifications,
          instructions,
          status: initialStatus,
          isFeatured: false,
          isDemo: false,
          applicantsCount: 0
        })
        .returning();

      return postRow;
    });

    // Add 'guardian' capability safely
    const nextRoles = Array.from(new Set([dbUser.role, ...(dbUser.roles || []), 'guardian']));
    await db.update(users).set({ roles: nextRoles }).where(eq(users.uid, dbUser.uid));

    await writeTutorAuditLog({
      actorUid: dbUser.uid,
      actorRole: dbUser.role,
      action: 'tuition_post_created_with_guardian_consent',
      targetTable: 'tuition_posts',
      targetId: created.externalId,
      afterJson: { classes: classCheck.normalized, consentRecordId: consentExternalId, status: initialStatus }
    });

    res.status(201).json({ post: mapPostRow(created, true), roles: nextRoles });
  } catch (err) {
    console.error('Create tuition post error:', err);
    res.status(500).json({ error: 'টিউশন পোস্ট প্রকাশ করা যায়নি।' });
  }
});

tutorConnectRouter.patch('/posts/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const externalId = String(req.params.externalId || '').trim();
    const [existing] = await db
      .select()
      .from(tuitionPosts)
      .where(eq(tuitionPosts.externalId, externalId))
      .limit(1);
    if (!existing) return res.status(404).json({ error: 'টিউশন পোস্ট পাওয়া যায়নি।' });

    if (existing.guardianUid !== dbUser.uid && !hasAnyRole(dbUser, TUTOR_ADMIN_ROLES)) {
      return res.status(403).json({ error: 'এই পোস্ট সম্পাদনা করার অনুমতি আপনার নেই।' });
    }

    const b = req.body || {};
    const nextClasses = b.classes ? validateAcademicClassScope(b.classes) : null;
    if (nextClasses && !nextClasses.valid) {
      return res.status(400).json({ error: nextClasses.error });
    }

    const nextStatus =
      typeof b.status === 'string' && ['active', 'paused', 'filled', 'closed'].includes(b.status)
        ? b.status
        : existing.status;

    const [updated] = await db
      .update(tuitionPosts)
      .set({
        title: b.title ? String(b.title).trim() : existing.title,
        salaryMinBdt: b.salaryMinBdt ? Math.max(500, Number(b.salaryMinBdt)) : existing.salaryMinBdt,
        salaryMaxBdt: b.salaryMaxBdt ? Math.max(500, Number(b.salaryMaxBdt)) : existing.salaryMaxBdt,
        classes: nextClasses ? nextClasses.normalized : existing.classes,
        instructions: typeof b.instructions === 'string' ? b.instructions.trim() : existing.instructions,
        status: nextStatus,
        updatedAt: new Date()
      })
      .where(eq(tuitionPosts.externalId, externalId))
      .returning();

    res.json({ post: mapPostRow(updated, true) });
  } catch (err) {
    console.error('Update tuition post error:', err);
    res.status(500).json({ error: 'টিউশন পোস্ট আপডেট করা যায়নি।' });
  }
});

tutorConnectRouter.delete('/posts/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const externalId = String(req.params.externalId || '').trim();
    const [existing] = await db
      .select()
      .from(tuitionPosts)
      .where(eq(tuitionPosts.externalId, externalId))
      .limit(1);
    if (!existing) return res.status(404).json({ error: 'টিউশন পোস্ট পাওয়া যায়নি।' });

    if (existing.guardianUid !== dbUser.uid && !hasAnyRole(dbUser, TUTOR_ADMIN_ROLES)) {
      return res.status(403).json({ error: 'এই পোস্ট মুছে ফেলার অনুমতি আপনার নেই।' });
    }

    await db.delete(tuitionApplications).where(eq(tuitionApplications.postId, externalId));
    await db.delete(tuitionPosts).where(eq(tuitionPosts.externalId, externalId));
    res.json({ success: true });
  } catch (err) {
    console.error('Delete tuition post error:', err);
    res.status(500).json({ error: 'টিউশন পোস্ট মুছে ফেলা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 5. APPLICATIONS (APPLY, WITHDRAW, SHORTLIST, SCHEDULE DEMO, HIRE, REJECT)
// ---------------------------------------------------------------------------

tutorConnectRouter.post('/posts/:externalId/apply', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const postId = String(req.params.externalId || '').trim();
    const [post] = await db
      .select()
      .from(tuitionPosts)
      .where(eq(tuitionPosts.externalId, postId))
      .limit(1);
    if (!post) return res.status(404).json({ error: 'টিউশন পোস্ট পাওয়া যায়নি।' });
    if (post.status !== 'active') {
      return res.status(400).json({ error: 'এই টিউশন পোস্টটি বর্তমানে আবেদনের জন্য সক্রিয় নয়।' });
    }
    if (post.guardianUid === dbUser.uid) {
      return res.status(400).json({ error: 'আপনি নিজের টিউশন পোস্টে টিউটর হিসেবে আবেদন করতে পারবেন না।' });
    }

    const [tutor] = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.uid, dbUser.uid))
      .limit(1);

    if (!tutor) {
      return res.status(400).json({
        error: 'আবেদন করার আগে ড্যাশবোর্ড থেকে আপনার টিউটর প্রোফাইল (১ম–১১শ শ্রেণি) সম্পূর্ণ করুন।'
      });
    }

    const existingApps = await db
      .select()
      .from(tuitionApplications)
      .where(and(eq(tuitionApplications.postId, postId), eq(tuitionApplications.tutorUid, dbUser.uid)));

    if (existingApps.some(a => a.status !== 'withdrawn')) {
      return res.status(409).json({ error: 'আপনি ইতিমধ্যেই এই টিউশনে আবেদন করেছেন।' });
    }

    const expectedSalaryBdt = Math.max(500, Number(req.body?.expectedSalaryBdt || tutor.expectedSalaryBdt || 4000));
    const availabilityNote = String(req.body?.availabilityNote || 'আলোচনা সাপেক্ষে সপ্তাহে নির্ধারিত দিন').trim();
    const coverMessage = String(req.body?.coverMessage || '').trim();

    const [appRow] = await db
      .insert(tuitionApplications)
      .values({
        externalId: `tapp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        postId: post.externalId,
        tutorProfileId: tutor.externalId,
        tutorUid: dbUser.uid,
        tutorName: tutor.fullName,
        expectedSalaryBdt,
        availabilityNote,
        coverMessage,
        status: 'applied'
      })
      .returning();

    await db
      .update(tuitionPosts)
      .set({ applicantsCount: post.applicantsCount + 1, updatedAt: new Date() })
      .where(eq(tuitionPosts.externalId, post.externalId));

    await createTutorNotification({
      recipientUid: post.guardianUid,
      title: 'নতুন টিউটর আবেদন এসেছে',
      message: `${tutor.fullName} আপনার "${post.title}" টিউশনে আবেদন করেছেন (প্রত্যাশিত সম্মানী: ৳${expectedSalaryBdt})।`,
      type: 'application_received',
      linkPath: '/tutorconnect/dashboard'
    });

    res.status(201).json({
      application: {
        id: appRow.externalId,
        postId: appRow.postId,
        tutorProfileId: appRow.tutorProfileId,
        tutorUid: appRow.tutorUid,
        tutorName: appRow.tutorName,
        expectedSalaryBdt: appRow.expectedSalaryBdt,
        availabilityNote: appRow.availabilityNote,
        coverMessage: appRow.coverMessage,
        status: appRow.status,
        createdAt: appRow.createdAt.toISOString(),
        updatedAt: appRow.updatedAt.toISOString()
      }
    });
  } catch (err) {
    console.error('Tuition apply error:', err);
    res.status(500).json({ error: 'টিউশন আবেদন জমা দেওয়া যায়নি।' });
  }
});

tutorConnectRouter.patch('/applications/:externalId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const externalId = String(req.params.externalId || '').trim();
    const [appRow] = await db
      .select()
      .from(tuitionApplications)
      .where(eq(tuitionApplications.externalId, externalId))
      .limit(1);
    if (!appRow) return res.status(404).json({ error: 'আবেদনটি পাওয়া যায়নি।' });

    const [post] = await db
      .select()
      .from(tuitionPosts)
      .where(eq(tuitionPosts.externalId, appRow.postId))
      .limit(1);
    if (!post) return res.status(404).json({ error: 'সংশ্লিষ্ট টিউশন পোস্ট পাওয়া যায়নি।' });

    const nextStatus = String(req.body?.status || '').trim();
    const isTutorOwner = appRow.tutorUid === dbUser.uid;
    const isGuardianOwner = post.guardianUid === dbUser.uid || hasAnyRole(dbUser, TUTOR_ADMIN_ROLES);

    if (nextStatus === 'withdrawn') {
      if (!isTutorOwner) {
        return res.status(403).json({ error: 'শুধুমাত্র আবেদনকারী টিউটর আবেদন প্রত্যাহার করতে পারবেন।' });
      }
    } else if (['shortlisted', 'demo_scheduled', 'hired', 'rejected'].includes(nextStatus)) {
      if (!isGuardianOwner) {
        return res.status(403).json({ error: 'শুধুমাত্র সংশ্লিষ্ট অভিভাবক এই সিদ্ধান্ত নিতে পারবেন।' });
      }
    } else {
      return res.status(400).json({ error: 'অননুমোদিত আবেদন স্ট্যাটাস।' });
    }

    const demoAt = req.body?.demoAt ? String(req.body.demoAt).trim() : appRow.demoAt;
    const demoMode = req.body?.demoMode ? String(req.body.demoMode).trim() : appRow.demoMode;
    const demoNote = req.body?.demoNote ? String(req.body.demoNote).trim() : appRow.demoNote;

    const [updated] = await db
      .update(tuitionApplications)
      .set({
        status: nextStatus,
        demoAt,
        demoMode,
        demoNote,
        updatedAt: new Date()
      })
      .where(eq(tuitionApplications.externalId, externalId))
      .returning();

    if (nextStatus === 'hired') {
      await db
        .update(tuitionPosts)
        .set({ status: 'filled', updatedAt: new Date() })
        .where(eq(tuitionPosts.externalId, post.externalId));
    }

    const statusLabelMap: Record<string, string> = {
      shortlisted: 'শর্টলিস্টেড হয়েছেন',
      demo_scheduled: 'ডেমো ক্লাস নির্ধারিত হয়েছে',
      hired: 'নিয়োগ চূড়ান্ত হয়েছে (Hired)',
      rejected: 'আবেদনটি গৃহীত হয়নি'
    };

    if (nextStatus !== 'withdrawn') {
      await createTutorNotification({
        recipientUid: appRow.tutorUid,
        title: `টিউশন আবেদনের আপডেট: ${statusLabelMap[nextStatus] || nextStatus}`,
        message: `"${post.title}" টিউশনে আপনার আবেদন ${statusLabelMap[nextStatus] || nextStatus}${demoAt ? ` (সময়: ${demoAt})` : ''}।`,
        type: `application_${nextStatus}`,
        linkPath: '/tutorconnect/dashboard'
      });
    }

    res.json({ application: updated });
  } catch (err) {
    console.error('Application status update error:', err);
    res.status(500).json({ error: 'আবেদনের অবস্থা আপডেট করা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 6. REVIEWS, DASHBOARD & NOTIFICATIONS
// ---------------------------------------------------------------------------

tutorConnectRouter.post('/reviews', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const tutorProfileId = String(req.body?.tutorProfileId || '').trim();
    const rating = Math.max(1, Math.min(5, Math.round(Number(req.body?.rating || 5))));
    const comment = String(req.body?.comment || '').trim();
    const postId = req.body?.postId ? String(req.body.postId).trim() : null;

    if (!tutorProfileId || !comment) {
      return res.status(400).json({ error: 'টিউটর ও রিভিউ মন্তব্য প্রদান করুন।' });
    }

    const [tutor] = await db
      .select()
      .from(tutorProfiles)
      .where(eq(tutorProfiles.externalId, tutorProfileId))
      .limit(1);
    if (!tutor) return res.status(404).json({ error: 'টিউটর পাওয়া যায়নি।' });
    if (tutor.uid === dbUser.uid) {
      return res.status(400).json({ error: 'আপনি নিজের প্রোফাইলে রিভিউ দিতে পারবেন না।' });
    }

    const [created] = await db
      .insert(tutorReviews)
      .values({
        externalId: `trev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        tutorUid: tutor.uid,
        tutorProfileId: tutor.externalId,
        reviewerUid: dbUser.uid,
        reviewerName: `${dbUser.name} (অভিভাবক)`,
        postId,
        rating,
        comment
      })
      .returning();

    const allReviews = await db
      .select()
      .from(tutorReviews)
      .where(eq(tutorReviews.tutorProfileId, tutor.externalId));
    const avg =
      allReviews.length > 0
        ? Number((allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1))
        : 5.0;

    await db
      .update(tutorProfiles)
      .set({ ratingAvg: avg, reviewsCount: allReviews.length, updatedAt: new Date() })
      .where(eq(tutorProfiles.externalId, tutor.externalId));

    res.status(201).json({ review: created, ratingAvg: avg, reviewsCount: allReviews.length });
  } catch (err) {
    console.error('Review submit error:', err);
    res.status(500).json({ error: 'রিভিউ সংরক্ষণ করা যায়নি।' });
  }
});

tutorConnectRouter.get('/dashboard', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureTutorConnectSeeded();
    const dbUser = req.dbUser!;
    const rolesSet = new Set([dbUser.role, ...(dbUser.roles || [])]);
    const policy = await getTutorPolicy();

    const [
      tutorRows,
      docRows,
      allPostRows,
      myAppRows,
      consentRows,
      reviewRows,
      notifRows,
      payRows
    ] = await Promise.all([
      db.select().from(tutorProfiles).where(eq(tutorProfiles.uid, dbUser.uid)).limit(1),
      db
        .select()
        .from(tutorVerificationDocs)
        .where(eq(tutorVerificationDocs.tutorUid, dbUser.uid))
        .orderBy(desc(tutorVerificationDocs.createdAt)),
      db.select().from(tuitionPosts).orderBy(desc(tuitionPosts.createdAt)),
      db
        .select()
        .from(tuitionApplications)
        .where(eq(tuitionApplications.tutorUid, dbUser.uid))
        .orderBy(desc(tuitionApplications.createdAt)),
      db
        .select()
        .from(tutorGuardianConsents)
        .where(eq(tutorGuardianConsents.guardianUid, dbUser.uid))
        .orderBy(desc(tutorGuardianConsents.createdAt)),
      db
        .select()
        .from(tutorReviews)
        .where(eq(tutorReviews.tutorUid, dbUser.uid))
        .orderBy(desc(tutorReviews.createdAt)),
      db
        .select()
        .from(tutorNotifications)
        .where(eq(tutorNotifications.recipientUid, dbUser.uid))
        .orderBy(desc(tutorNotifications.createdAt))
        .limit(40),
      db
        .select()
        .from(tutorPaymentSubmissions)
        .where(eq(tutorPaymentSubmissions.payerUid, dbUser.uid))
        .orderBy(desc(tutorPaymentSubmissions.createdAt))
    ]);

    const myPosts = allPostRows.filter(p => p.guardianUid === dbUser.uid);
    const myPostIds = new Set(myPosts.map(p => p.externalId));
    const postById = new Map(allPostRows.map(p => [p.externalId, p]));

    const allAppsForMyPosts =
      myPostIds.size > 0
        ? (await db.select().from(tuitionApplications).orderBy(desc(tuitionApplications.createdAt))).filter(a =>
            myPostIds.has(a.postId)
          )
        : [];

    const allTutors = await db.select().from(tutorProfiles);
    const tutorByUid = new Map(allTutors.map(t => [t.uid, t]));

    const mapApp = (a: typeof tuitionApplications.$inferSelect): TuitionApplication => {
      const p = postById.get(a.postId);
      const t = tutorByUid.get(a.tutorUid);
      return {
        id: a.externalId,
        postId: a.postId,
        postTitle: p?.title,
        postLocation: p ? `${p.localArea ? `${p.localArea}, ` : ''}${p.upazila}, ${p.district}` : undefined,
        postClassLabel: p?.classes?.join(', '),
        postCurriculum: p?.curriculum,
        tutorProfileId: a.tutorProfileId,
        tutorUid: a.tutorUid,
        tutorName: a.tutorName,
        tutorQualification: t ? `${t.educationQualification} (${t.institution})` : undefined,
        tutorVerified: t?.isVerified,
        expectedSalaryBdt: a.expectedSalaryBdt,
        availabilityNote: a.availabilityNote,
        coverMessage: a.coverMessage,
        status: a.status as TuitionApplication['status'],
        demoAt: a.demoAt,
        demoMode: a.demoMode,
        demoNote: a.demoNote,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString()
      };
    };

    const tutorProfile = tutorRows[0] ? mapTutorRow(tutorRows[0], true) : null;

    res.json({
      capabilities: {
        isTutor: rolesSet.has('tutor') || Boolean(tutorProfile),
        isGuardian: rolesSet.has('guardian') || myPosts.length > 0,
        isSectionAdminTutor: hasAnyRole(dbUser, TUTOR_ADMIN_ROLES),
        isMasterRoot: hasAnyRole(dbUser, ['master_super_admin']) || dbUser.email.toLowerCase() === 'saifoddowla@gmail.com',
        activeRoles: Array.from(rolesSet)
      },
      tutorProfile,
      verificationDocs: docRows.filter(d => d.status !== 'deleted').map(mapDocRow),
      availablePosts: allPostRows
        .filter(p => p.status === 'active' && p.guardianUid !== dbUser.uid)
        .slice(0, 30)
        .map(p => mapPostRow(p, false)),
      myApplications: myAppRows.map(mapApp),
      myTuitionPosts: myPosts.map(p => mapPostRow(p, true)),
      receivedApplications: allAppsForMyPosts.map(mapApp),
      consents: consentRows.map(
        (c): GuardianConsentRecord => ({
          id: c.externalId,
          postId: c.postId,
          guardianUid: c.guardianUid,
          guardianName: c.guardianName,
          guardianPhone: c.guardianPhone,
          studentClass: c.studentClass,
          relationship: c.relationship as GuardianConsentRecord['relationship'],
          consentAccepted: c.consentAccepted,
          emergencyPolicyAccepted: c.emergencyPolicyAccepted,
          status: c.status as GuardianConsentRecord['status'],
          createdAt: c.createdAt.toISOString()
        })
      ),
      reviews: reviewRows.map(
        (rv): TutorReview => ({
          id: rv.externalId,
          tutorUid: rv.tutorUid,
          tutorProfileId: rv.tutorProfileId,
          reviewerUid: rv.reviewerUid,
          reviewerName: rv.reviewerName,
          postId: rv.postId,
          rating: rv.rating,
          comment: rv.comment,
          createdAt: rv.createdAt.toISOString()
        })
      ),
      notifications: notifRows.map(
        (n): TutorNotification => ({
          id: n.externalId,
          recipientUid: n.recipientUid,
          title: n.title,
          message: n.message,
          type: n.type,
          linkPath: n.linkPath,
          isRead: n.isRead,
          createdAt: n.createdAt.toISOString()
        })
      ),
      paymentPolicy: policy,
      myPaymentSubmissions: payRows.map(
        (py): TutorPaymentSubmission => ({
          id: py.externalId,
          payerUid: py.payerUid,
          payerName: py.payerName,
          purpose: py.purpose as TutorPaymentSubmission['purpose'],
          referenceId: py.referenceId,
          amountBdt: py.amountBdt,
          gateway: py.gateway as TutorPaymentSubmission['gateway'],
          trxId: py.trxId,
          status: py.status as TutorPaymentSubmission['status'],
          reviewedBy: py.reviewedBy,
          reviewNote: py.reviewNote,
          createdAt: py.createdAt.toISOString()
        })
      )
    });
  } catch (err) {
    console.error('TutorConnect dashboard error:', err);
    res.status(500).json({ error: 'টিউটর কানেক্ট ড্যাশবোর্ড লোড করা যায়নি।' });
  }
});

tutorConnectRouter.post('/notifications/:externalId/read', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const externalId = String(req.params.externalId || '').trim();
    await db
      .update(tutorNotifications)
      .set({ isRead: true })
      .where(and(eq(tutorNotifications.externalId, externalId), eq(tutorNotifications.recipientUid, dbUser.uid)));
    res.json({ success: true });
  } catch (err) {
    console.error('Read notification error:', err);
    res.status(500).json({ error: 'নোটিফিকেশন আপডেট করা যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 7. PAYMENTS (FREE / POLICY-GATED + NEVER AUTO-PAID)
// ---------------------------------------------------------------------------

tutorConnectRouter.post('/payments/submit', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    const policy = await getTutorPolicy();
    const b = req.body || {};
    const purpose = String(b.purpose || '').trim();
    const gateway = String(b.gateway || '').trim() as keyof TutorPaymentPolicy['authorizedPaymentChannels'];
    const trxId = String(b.trxId || '').trim();
    const amountBdt = Math.max(0, Number(b.amountBdt || 0));

    if (
      (purpose === 'verification_fee' && !policy.verificationFeeEnabled) ||
      (purpose === 'featured_post' && !policy.featuredFeeEnabled) ||
      (purpose === 'platform_commission' && !policy.commissionEnabled)
    ) {
      return res.status(403).json({
        error: 'বর্তমানে টিউটর কানেক্টে এই ফি সম্পূর্ণ বিনামূল্যে (৳০) অথবা মাস্টার রুট অ্যাডমিন কর্তৃক নিষ্ক্রিয় রয়েছে।'
      });
    }

    if (!policy.authorizedPaymentChannels[gateway]) {
      return res.status(403).json({
        error: `পেমেন্ট চ্যানেল "${gateway}" বর্তমানে অনুমোদিত বা সক্রিয় নয়। শুধুমাত্র মাস্টার সুপার অ্যাডমিন অনুমোদিত চ্যানেল ব্যবহার করা যাবে।`
      });
    }

    if (!trxId || trxId.length < 5 || amountBdt <= 0) {
      return res.status(400).json({ error: 'বৈধ ট্রানজ্যাকশন আইডি (TrxID) এবং পরিমাণ উল্লেখ করুন।' });
    }

    // STRICT: Manual TrxID NEVER auto-marks Paid or Successful! Always pending_manual_verification.
    const [row] = await db
      .insert(tutorPaymentSubmissions)
      .values({
        externalId: `tpay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        payerUid: dbUser.uid,
        payerName: dbUser.name,
        purpose,
        referenceId: String(b.referenceId || '').trim(),
        amountBdt,
        gateway,
        trxId,
        status: 'pending_manual_verification'
      })
      .returning();

    res.status(201).json({
      submission: {
        id: row.externalId,
        payerUid: row.payerUid,
        payerName: row.payerName,
        purpose: row.purpose as TutorPaymentSubmission['purpose'],
        referenceId: row.referenceId,
        amountBdt: row.amountBdt,
        gateway: row.gateway as TutorPaymentSubmission['gateway'],
        trxId: row.trxId,
        status: row.status as TutorPaymentSubmission['status'],
        reviewedBy: row.reviewedBy,
        reviewNote: row.reviewNote,
        createdAt: row.createdAt.toISOString()
      }
    });
  } catch (err) {
    console.error('TutorConnect payment submit error:', err);
    res.status(500).json({ error: 'পেমেন্ট তথ্য জমা দেওয়া যায়নি।' });
  }
});

// ---------------------------------------------------------------------------
// 8. SECTION ADMIN & MASTER SUPER ADMIN (/master-root) ROUTES
// ---------------------------------------------------------------------------

tutorConnectRouter.get(
  '/admin/overview',
  requireAuth,
  requireRole(TUTOR_ADMIN_ROLES),
  async (_req: AuthRequest, res: Response) => {
    try {
      await ensureTutorConnectSeeded();
      const [tutors, posts, docs, apps, consents, payments, policy, tcAudits] = await Promise.all([
        db.select().from(tutorProfiles).orderBy(desc(tutorProfiles.createdAt)),
        db.select().from(tuitionPosts).orderBy(desc(tuitionPosts.createdAt)),
        db.select().from(tutorVerificationDocs).orderBy(desc(tutorVerificationDocs.createdAt)),
        db.select().from(tuitionApplications).orderBy(desc(tuitionApplications.createdAt)),
        db.select().from(tutorGuardianConsents).orderBy(desc(tutorGuardianConsents.createdAt)),
        db.select().from(tutorPaymentSubmissions).orderBy(desc(tutorPaymentSubmissions.createdAt)),
        getTutorPolicy(),
        db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(150)
      ]);

      res.json({
        tutors: tutors.map(t => mapTutorRow(t, true)),
        posts: posts.map(p => mapPostRow(p, true)),
        verificationDocs: docs.filter(d => d.status !== 'deleted').map(mapDocRow),
        applicationsCount: apps.length,
        consentsCount: consents.length,
        payments: payments.map(
          (py): TutorPaymentSubmission => ({
            id: py.externalId,
            payerUid: py.payerUid,
            payerName: py.payerName,
            purpose: py.purpose as TutorPaymentSubmission['purpose'],
            referenceId: py.referenceId,
            amountBdt: py.amountBdt,
            gateway: py.gateway as TutorPaymentSubmission['gateway'],
            trxId: py.trxId,
            status: py.status as TutorPaymentSubmission['status'],
            reviewedBy: py.reviewedBy,
            reviewNote: py.reviewNote,
            createdAt: py.createdAt.toISOString()
          })
        ),
        policy,
        auditLogs: tcAudits.filter(
          a =>
            a.targetTable.startsWith('tutor_') ||
            a.targetTable.startsWith('tuition_') ||
            a.action.includes('tutor') ||
            a.action.includes('tuition')
        )
      });
    } catch (err) {
      console.error('TutorConnect admin overview error:', err);
      res.status(500).json({ error: 'টিউটর কানেক্ট অ্যাডমিন ডাটা লোড করা যায়নি।' });
    }
  }
);

tutorConnectRouter.get(
  '/admin/docs/:externalId/view',
  requireAuth,
  requireRole(TUTOR_ADMIN_ROLES),
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const externalId = String(req.params.externalId || '').trim();
      const [doc] = await db
        .select()
        .from(tutorVerificationDocs)
        .where(eq(tutorVerificationDocs.externalId, externalId))
        .limit(1);
      if (!doc || doc.status === 'deleted') {
        return res.status(404).json({ error: 'ডকুমেন্ট পাওয়া যায়নি বা মুছে ফেলা হয়েছে।' });
      }

      const dataUrl = decryptPrivateDocToBase64({
        vaultFileKey: doc.vaultFileKey,
        ivHex: doc.encryptionIv,
        authTagHex: doc.encryptionAuthTag,
        mimeType: doc.mimeType
      });

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: 'tutor_doc_viewed_by_admin',
        targetTable: 'tutor_verification_docs',
        targetId: doc.externalId,
        afterJson: { tutorUid: doc.tutorUid, docType: doc.docType }
      });

      res.json({
        id: doc.externalId,
        tutorName: doc.tutorName,
        docType: doc.docType,
        originalFileName: doc.originalFileName,
        mimeType: doc.mimeType,
        dataUrl
      });
    } catch (err) {
      console.error('Admin decrypt doc error:', err);
      res.status(500).json({ error: 'এনক্রিপ্টেড ডকুমেন্ট ডিক্রিপ্ট করা যায়নি।' });
    }
  }
);

tutorConnectRouter.patch(
  '/admin/docs/:externalId/review',
  requireAuth,
  requireRole(TUTOR_ADMIN_ROLES),
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const externalId = String(req.params.externalId || '').trim();
      const decision = String(req.body?.decision || '').trim();
      const rejectionReason = String(req.body?.rejectionReason || '').trim();

      if (decision !== 'approved' && decision !== 'rejected') {
        return res.status(400).json({ error: 'সিদ্ধান্ত অবশ্যই approved অথবা rejected হতে হবে।' });
      }

      const [doc] = await db
        .select()
        .from(tutorVerificationDocs)
        .where(eq(tutorVerificationDocs.externalId, externalId))
        .limit(1);
      if (!doc) return res.status(404).json({ error: 'ডকুমেন্ট পাওয়া যায়নি।' });

      const [updatedDoc] = await db
        .update(tutorVerificationDocs)
        .set({
          status: decision,
          reviewedBy: dbUser.email,
          rejectionReason: decision === 'rejected' ? rejectionReason || 'অস্পষ্ট বা অসম্পূর্ণ ডকুমেন্ট' : null,
          updatedAt: new Date()
        })
        .where(eq(tutorVerificationDocs.externalId, externalId))
        .returning();

      await db
        .update(tutorProfiles)
        .set({
          isVerified: decision === 'approved',
          verificationStatus: decision,
          updatedAt: new Date()
        })
        .where(eq(tutorProfiles.uid, doc.tutorUid));

      await createTutorNotification({
        recipientUid: doc.tutorUid,
        title: decision === 'approved' ? 'টিউটর ভেরিফিকেশন অনুমোদিত হয়েছে' : 'ভেরিফিকেশন ডকুমেন্ট পুনরায় জমা দিন',
        message:
          decision === 'approved'
            ? 'অভিনন্দন! আপনার পরিচয় ও শিক্ষাগত ডকুমেন্ট যাচাই সম্পন্ন হয়েছে এবং আপনার প্রোফাইলে Verified ব্যাজ যুক্ত হয়েছে।'
            : `আপনার ডকুমেন্ট যাচাইকৃত হয়নি। কারণ: ${rejectionReason || 'তথ্য অস্পষ্ট'}`,
        type: 'verification_update',
        linkPath: '/tutorconnect/dashboard'
      });

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: `tutor_verification_${decision}`,
        targetTable: 'tutor_verification_docs',
        targetId: externalId,
        beforeJson: { status: doc.status },
        afterJson: { status: decision, tutorUid: doc.tutorUid }
      });

      res.json({ doc: mapDocRow(updatedDoc) });
    } catch (err) {
      console.error('Admin doc review error:', err);
      res.status(500).json({ error: 'ভেরিফিকেশন রিভিউ সংরক্ষণ করা যায়নি।' });
    }
  }
);

tutorConnectRouter.patch(
  '/admin/posts/:externalId/moderate',
  requireAuth,
  requireRole(TUTOR_ADMIN_ROLES),
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const externalId = String(req.params.externalId || '').trim();
      const [existing] = await db
        .select()
        .from(tuitionPosts)
        .where(eq(tuitionPosts.externalId, externalId))
        .limit(1);
      if (!existing) return res.status(404).json({ error: 'পোস্ট পাওয়া যায়নি।' });

      const nextStatus =
        typeof req.body?.status === 'string' &&
        ['active', 'rejected', 'closed', 'paused'].includes(req.body.status)
          ? req.body.status
          : existing.status;
      const nextFeatured =
        typeof req.body?.isFeatured === 'boolean' ? req.body.isFeatured : existing.isFeatured;

      const [updated] = await db
        .update(tuitionPosts)
        .set({ status: nextStatus, isFeatured: nextFeatured, updatedAt: new Date() })
        .where(eq(tuitionPosts.externalId, externalId))
        .returning();

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: 'tuition_post_moderated',
        targetTable: 'tuition_posts',
        targetId: externalId,
        beforeJson: { status: existing.status, isFeatured: existing.isFeatured },
        afterJson: { status: nextStatus, isFeatured: nextFeatured }
      });

      res.json({ post: mapPostRow(updated, true) });
    } catch (err) {
      console.error('Admin post moderate error:', err);
      res.status(500).json({ error: 'টিউশন পোস্ট মডারেশন ব্যর্থ হয়েছে।' });
    }
  }
);

// Master Super Admin ONLY: Fee, Commission & Authorized Payment Channel Controls
tutorConnectRouter.get(
  '/master-root/policy',
  requireAuth,
  requireMasterRoot,
  async (_req: AuthRequest, res: Response) => {
    const policy = await getTutorPolicy();
    res.json({ policy });
  }
);

tutorConnectRouter.put(
  '/master-root/policy',
  requireAuth,
  requireMasterRoot,
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const prev = await getTutorPolicy();
      const b = req.body || {};

      const nextPolicy: TutorPaymentPolicy = {
        tutorConnectEnabled: b.tutorConnectEnabled !== undefined ? Boolean(b.tutorConnectEnabled) : prev.tutorConnectEnabled,
        verificationFeeEnabled: b.verificationFeeEnabled !== undefined ? Boolean(b.verificationFeeEnabled) : prev.verificationFeeEnabled,
        verificationFeeBdt: Math.max(0, Number(b.verificationFeeBdt ?? prev.verificationFeeBdt)),
        featuredFeeEnabled: b.featuredFeeEnabled !== undefined ? Boolean(b.featuredFeeEnabled) : prev.featuredFeeEnabled,
        featuredFeeBdt: Math.max(0, Number(b.featuredFeeBdt ?? prev.featuredFeeBdt)),
        commissionEnabled: b.commissionEnabled !== undefined ? Boolean(b.commissionEnabled) : prev.commissionEnabled,
        commissionPercent: Math.max(0, Math.min(50, Number(b.commissionPercent ?? prev.commissionPercent))),
        requireAdminModerationForPosts:
          b.requireAdminModerationForPosts !== undefined
            ? Boolean(b.requireAdminModerationForPosts)
            : prev.requireAdminModerationForPosts,
        retentionDays: Math.max(7, Math.min(365, Number(b.retentionDays ?? prev.retentionDays))),
        authorizedPaymentChannels: {
          bkash: Boolean(b.authorizedPaymentChannels?.bkash ?? prev.authorizedPaymentChannels.bkash),
          nagad: Boolean(b.authorizedPaymentChannels?.nagad ?? prev.authorizedPaymentChannels.nagad),
          rocket: Boolean(b.authorizedPaymentChannels?.rocket ?? prev.authorizedPaymentChannels.rocket),
          sslcommerz: Boolean(b.authorizedPaymentChannels?.sslcommerz ?? prev.authorizedPaymentChannels.sslcommerz)
        }
      };

      await db
        .insert(systemSettingsTable)
        .values({
          configKey: 'tutor_connect_policy',
          payload: nextPolicy as unknown as Record<string, unknown>
        })
        .onConflictDoUpdate({
          target: systemSettingsTable.configKey,
          set: {
            payload: nextPolicy as unknown as Record<string, unknown>,
            updatedAt: new Date()
          }
        });

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: 'tutor_connect_policy_updated',
        targetTable: 'system_settings',
        targetId: 'tutor_connect_policy',
        beforeJson: prev as unknown as Record<string, unknown>,
        afterJson: nextPolicy as unknown as Record<string, unknown>
      });

      res.json({ policy: nextPolicy });
    } catch (err) {
      console.error('Master Root policy update error:', err);
      res.status(500).json({ error: 'টিউটর কানেক্ট পলিসি আপডেট করা যায়নি।' });
    }
  }
);

tutorConnectRouter.patch(
  '/master-root/payments/:externalId',
  requireAuth,
  requireMasterRoot,
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const externalId = String(req.params.externalId || '').trim();
      const nextStatus = String(req.body?.status || '').trim();
      if (!['verified', 'rejected', 'refunded'].includes(nextStatus)) {
        return res.status(400).json({ error: 'অবৈধ পেমেন্ট সিদ্ধান্ত।' });
      }

      const [existing] = await db
        .select()
        .from(tutorPaymentSubmissions)
        .where(eq(tutorPaymentSubmissions.externalId, externalId))
        .limit(1);
      if (!existing) return res.status(404).json({ error: 'পেমেন্ট রেকর্ড পাওয়া যায়নি।' });

      const [updated] = await db
        .update(tutorPaymentSubmissions)
        .set({
          status: nextStatus,
          reviewedBy: dbUser.email,
          reviewNote: req.body?.reviewNote ? String(req.body.reviewNote).trim() : null,
          updatedAt: new Date()
        })
        .where(eq(tutorPaymentSubmissions.externalId, externalId))
        .returning();

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: `tutor_payment_${nextStatus}`,
        targetTable: 'tutor_payment_submissions',
        targetId: externalId,
        beforeJson: { status: existing.status },
        afterJson: { status: nextStatus }
      });

      res.json({
        payment: {
          id: updated.externalId,
          payerUid: updated.payerUid,
          payerName: updated.payerName,
          purpose: updated.purpose as TutorPaymentSubmission['purpose'],
          referenceId: updated.referenceId,
          amountBdt: updated.amountBdt,
          gateway: updated.gateway as TutorPaymentSubmission['gateway'],
          trxId: updated.trxId,
          status: updated.status as TutorPaymentSubmission['status'],
          reviewedBy: updated.reviewedBy,
          reviewNote: updated.reviewNote,
          createdAt: updated.createdAt.toISOString()
        }
      });
    } catch (err) {
      console.error('Master Root payment moderate error:', err);
      res.status(500).json({ error: 'পেমেন্ট যাচাই সম্পন্ন করা যায়নি।' });
    }
  }
);

// Master Super Admin ONLY: Clean Source Package Export (.zip) excluding secrets, vault files, node_modules, and PII
tutorConnectRouter.get(
  '/master-root/export-zip',
  requireAuth,
  requireMasterRoot,
  async (req: AuthRequest, res: Response) => {
    try {
      const dbUser = req.dbUser!;
      const zip = new JSZip();
      const rootDir = process.cwd();
      const moduleDir = path.join(rootDir, 'src', 'tutor-connect');

      const addDirSafe = (diskDir: string, zipPrefix: string) => {
        if (!fs.existsSync(diskDir)) return;
        const entries = fs.readdirSync(diskDir, { withFileTypes: true });
        for (const entry of entries) {
          const full = path.join(diskDir, entry.name);
          const relZip = path.posix.join(zipPrefix, entry.name);
          // Strict security filter: never include .env, keys, private vault files, or node_modules
          if (
            entry.name.startsWith('.env') ||
            entry.name.includes('.key') ||
            entry.name.includes('private-vault') ||
            entry.name === 'node_modules' ||
            entry.name === 'dist'
          ) {
            continue;
          }
          if (entry.isDirectory()) {
            addDirSafe(full, relZip);
          } else if (entry.isFile()) {
            zip.file(relZip, fs.readFileSync(full));
          }
        }
      };

      addDirSafe(moduleDir, 'src/tutor-connect');

      for (const relFile of ['package.json', '.env.example', 'tsconfig.json']) {
        const p = path.join(rootDir, relFile);
        if (fs.existsSync(p)) {
          zip.file(relFile, fs.readFileSync(p));
        }
      }

      zip.file(
        'README.txt',
        [
          'Akhanei.Com — TutorConnect (টিউটর দিচ্ছি / টিউটর নিচ্ছি) Clean Source Package',
          `Exported At: ${new Date().toISOString()}`,
          'Scope: Standalone Tutor Marketplace (Class 1–11 Only, Central Auth Ready)',
          'Security Notice: Contains NO .env secrets, NO private vault keys/documents, and NO user PII.'
        ].join('\n')
      );

      const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

      await writeTutorAuditLog({
        actorUid: dbUser.uid,
        actorRole: dbUser.role,
        action: 'tutor_connect_clean_zip_exported',
        targetTable: 'system',
        targetId: 'tutor-connect-clean-source'
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="akhanei-tutorconnect-clean-source.zip"');
      res.send(buffer);
    } catch (err) {
      console.error('Export zip error:', err);
      res.status(500).json({ error: 'ক্লিন সোর্স প্যাকেজ (.zip) তৈরি করা যায়নি।' });
    }
  }
);
