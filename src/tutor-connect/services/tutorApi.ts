/**
 * @license
 * Akhanei.Com — TutorConnect Client API Service
 * Connects cleanly to /tutorconnect/api/* using unified Central Auth Bearer tokens.
 */

import type {
  TutorProfile,
  TuitionPost,
  TuitionApplication,
  TutorVerificationDocMeta,
  TutorReview,
  TutorDashboardData,
  TutorPaymentPolicy,
  TutorPaymentSubmission
} from '../shared/types';
import type { AcademicClassOption } from '../shared/constants';

export interface TutorLocationMetaResponse {
  divisions: string[];
  tree: Record<string, Record<string, string[]>>;
  allowedClasses: AcademicClassOption[];
  curricula: string[];
  tuitionModes: { id: string; labelBn: string }[];
  subjects: string[];
  availabilityDays: string[];
  policy: TutorPaymentPolicy;
}

export interface TutorFilterParams {
  q?: string;
  division?: string;
  district?: string;
  upazila?: string;
  localArea?: string;
  class?: string;
  subject?: string;
  curriculum?: string;
  mode?: string;
  gender?: string;
  maxSalary?: string | number;
  verifiedOnly?: boolean;
}

async function apiFetch<T>(
  path: string,
  token?: string | null,
  init: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(init.headers as Record<string, string> | undefined)
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/tutorconnect/api${path}`, { ...init, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.error || 'সার্ভারের সাথে যোগাযোগ করতে সমস্যা হয়েছে।');
  }
  return json as T;
}

export const tutorApi = {
  getMetaLocations: () => apiFetch<TutorLocationMetaResponse>('/meta/locations'),

  getLocalAreas: (upazila: string) =>
    apiFetch<{ areas: string[] }>(`/meta/local-areas?upazila=${encodeURIComponent(upazila)}`),

  getTutors: (filters: TutorFilterParams = {}, token?: string | null) => {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== false) {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ tutors: TutorProfile[] }>(`/tutors${suffix}`, token);
  },

  getTutorDetail: (externalId: string, token?: string | null) =>
    apiFetch<{ tutor: TutorProfile; reviews: TutorReview[] }>(`/tutors/${encodeURIComponent(externalId)}`, token),

  getPosts: (filters: TutorFilterParams = {}, token?: string | null) => {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== false) {
        qs.set(k, String(v));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ posts: TuitionPost[] }>(`/posts${suffix}`, token);
  },

  getDashboard: (token: string) => apiFetch<TutorDashboardData>('/dashboard', token),

  toggleCapability: (token: string, capability: 'tutor' | 'guardian', enable = true) =>
    apiFetch<{ success: boolean; roles: string[] }>('/profile/capability', token, {
      method: 'POST',
      body: JSON.stringify({ capability, enable })
    }),

  saveTutorProfile: (token: string, payload: Record<string, unknown>) =>
    apiFetch<{ tutorProfile: TutorProfile; roles: string[] }>('/profile/tutor', token, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  uploadVerificationDoc: (
    token: string,
    payload: {
      docType: 'nid' | 'student_id' | 'academic_certificate';
      originalFileName: string;
      mimeType: string;
      base64Payload: string;
    }
  ) =>
    apiFetch<{ doc: TutorVerificationDocMeta }>('/verification/docs', token, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  deleteVerificationDoc: (token: string, externalId: string) =>
    apiFetch<{ success: boolean }>(`/verification/docs/${encodeURIComponent(externalId)}`, token, {
      method: 'DELETE'
    }),

  createTuitionPost: (token: string, payload: Record<string, unknown>) =>
    apiFetch<{ post: TuitionPost; roles: string[] }>('/posts', token, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  updateTuitionPost: (token: string, externalId: string, payload: Record<string, unknown>) =>
    apiFetch<{ post: TuitionPost }>(`/posts/${encodeURIComponent(externalId)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  deleteTuitionPost: (token: string, externalId: string) =>
    apiFetch<{ success: boolean }>(`/posts/${encodeURIComponent(externalId)}`, token, {
      method: 'DELETE'
    }),

  applyToPost: (
    token: string,
    postId: string,
    payload: { expectedSalaryBdt: number; availabilityNote: string; coverMessage: string }
  ) =>
    apiFetch<{ application: TuitionApplication }>(`/posts/${encodeURIComponent(postId)}/apply`, token, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  updateApplicationStatus: (
    token: string,
    appId: string,
    payload: {
      status: 'withdrawn' | 'shortlisted' | 'demo_scheduled' | 'hired' | 'rejected';
      demoAt?: string;
      demoMode?: string;
      demoNote?: string;
    }
  ) =>
    apiFetch<{ application: TuitionApplication }>(`/applications/${encodeURIComponent(appId)}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  submitReview: (
    token: string,
    payload: { tutorProfileId: string; rating: number; comment: string; postId?: string }
  ) =>
    apiFetch<{ review: TutorReview; ratingAvg: number; reviewsCount: number }>('/reviews', token, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  markNotificationRead: (token: string, externalId: string) =>
    apiFetch<{ success: boolean }>(`/notifications/${encodeURIComponent(externalId)}/read`, token, {
      method: 'POST'
    }),

  submitPayment: (
    token: string,
    payload: {
      purpose: 'verification_fee' | 'featured_post' | 'platform_commission';
      gateway: 'bkash' | 'nagad' | 'rocket' | 'sslcommerz';
      trxId: string;
      amountBdt: number;
      referenceId?: string;
    }
  ) =>
    apiFetch<{ submission: TutorPaymentSubmission }>('/payments/submit', token, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Admin & Master Root endpoints
  getAdminOverview: (token: string) =>
    apiFetch<{
      tutors: TutorProfile[];
      posts: TuitionPost[];
      verificationDocs: TutorVerificationDocMeta[];
      applicationsCount: number;
      consentsCount: number;
      payments: TutorPaymentSubmission[];
      policy: TutorPaymentPolicy;
      auditLogs: Array<{
        externalId: string;
        actorUid: string;
        actorRole: string;
        action: string;
        targetTable: string;
        targetId: string;
        createdAt: string;
      }>;
    }>('/admin/overview', token),

  viewDecryptedDoc: (token: string, docId: string) =>
    apiFetch<{
      id: string;
      tutorName: string;
      docType: string;
      originalFileName: string;
      mimeType: string;
      dataUrl: string;
    }>(`/admin/docs/${encodeURIComponent(docId)}/view`, token),

  reviewVerificationDoc: (
    token: string,
    docId: string,
    decision: 'approved' | 'rejected',
    rejectionReason?: string
  ) =>
    apiFetch<{ doc: TutorVerificationDocMeta }>(`/admin/docs/${encodeURIComponent(docId)}/review`, token, {
      method: 'PATCH',
      body: JSON.stringify({ decision, rejectionReason })
    }),

  moderatePost: (
    token: string,
    postId: string,
    payload: { status?: string; isFeatured?: boolean }
  ) =>
    apiFetch<{ post: TuitionPost }>(`/admin/posts/${encodeURIComponent(postId)}/moderate`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  updateMasterPolicy: (token: string, policy: Partial<TutorPaymentPolicy>) =>
    apiFetch<{ policy: TutorPaymentPolicy }>('/master-root/policy', token, {
      method: 'PUT',
      body: JSON.stringify(policy)
    }),

  moderatePaymentSubmission: (
    token: string,
    paymentId: string,
    status: 'verified' | 'rejected' | 'refunded',
    reviewNote?: string
  ) =>
    apiFetch<{ payment: TutorPaymentSubmission }>(`/master-root/payments/${encodeURIComponent(paymentId)}`, token, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewNote })
    })
};
