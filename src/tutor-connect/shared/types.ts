/**
 * @license
 * Akhanei.Com — TutorConnect Shared TypeScript Interfaces
 */

export type TuitionMode = 'Home' | 'Online' | 'Both';
export type CurriculumType = 'বাংলা মাধ্যম' | 'ইংলিশ ভার্সন' | 'ইংলিশ মিডিয়াম' | 'মাদ্রাসা';

export interface TutorProfile {
  id: string;
  uid: string;
  fullName: string;
  headline: string;
  bio: string;
  gender: 'male' | 'female';
  avatarUrl?: string | null;
  phone?: string;
  email?: string;
  division: string;
  district: string;
  upazila: string;
  localArea: string;
  curricula: string[];
  classes: string[];
  subjects: string[];
  tuitionModes: string[];
  expectedSalaryBdt: number;
  experienceYears: number;
  educationQualification: string;
  institution: string;
  availabilityDays: string[];
  isVerified: boolean;
  verificationStatus: 'unverified' | 'pending' | 'approved' | 'rejected';
  isPublished: boolean;
  ratingAvg: number;
  reviewsCount: number;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TuitionPost {
  id: string;
  guardianUid: string;
  guardianName: string;
  guardianPhone?: string; // Redacted on public endpoints
  studentLabel: string;
  isMinorStudent: boolean;
  consentRecordId: string;
  title: string;
  subject: string;
  classes: string[];
  curriculum: string;
  preferredTutorGender: 'any' | 'male' | 'female';
  daysPerWeek: number;
  tuitionMode: TuitionMode;
  division: string;
  district: string;
  upazila: string;
  localArea: string;
  salaryMinBdt: number;
  salaryMaxBdt: number;
  requiredQualifications: string;
  instructions: string;
  status: 'active' | 'paused' | 'filled' | 'pending_moderation' | 'rejected' | 'closed';
  isFeatured: boolean;
  applicantsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TuitionApplication {
  id: string;
  postId: string;
  postTitle?: string;
  postLocation?: string;
  postClassLabel?: string;
  postCurriculum?: string;
  tutorProfileId: string;
  tutorUid: string;
  tutorName: string;
  tutorQualification?: string;
  tutorVerified?: boolean;
  expectedSalaryBdt: number;
  availabilityNote: string;
  coverMessage: string;
  status: 'applied' | 'shortlisted' | 'demo_scheduled' | 'hired' | 'rejected' | 'withdrawn';
  demoAt?: string | null;
  demoMode?: string | null;
  demoNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TutorVerificationDocMeta {
  id: string;
  tutorUid: string;
  tutorName: string;
  docType: 'nid' | 'student_id' | 'academic_certificate';
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'pending' | 'approved' | 'rejected' | 'deleted';
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  retentionUntil: string;
  createdAt: string;
}

export interface GuardianConsentRecord {
  id: string;
  postId: string;
  guardianUid: string;
  guardianName: string;
  guardianPhone: string;
  studentClass: string;
  relationship: 'father' | 'mother' | 'legal_guardian' | 'guardian';
  consentAccepted: boolean;
  emergencyPolicyAccepted: boolean;
  status: 'verified' | 'revoked';
  createdAt: string;
}

export interface TutorReview {
  id: string;
  tutorUid: string;
  tutorProfileId: string;
  reviewerUid: string;
  reviewerName: string;
  postId?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface TutorNotification {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  type: string;
  linkPath: string;
  isRead: boolean;
  createdAt: string;
}

export interface TutorPaymentPolicy {
  tutorConnectEnabled: boolean;
  verificationFeeEnabled: boolean;
  verificationFeeBdt: number;
  featuredFeeEnabled: boolean;
  featuredFeeBdt: number;
  commissionEnabled: boolean;
  commissionPercent: number;
  requireAdminModerationForPosts: boolean;
  retentionDays: number;
  authorizedPaymentChannels: {
    bkash: boolean;
    nagad: boolean;
    rocket: boolean;
    sslcommerz: boolean;
  };
}

export interface TutorPaymentSubmission {
  id: string;
  payerUid: string;
  payerName: string;
  purpose: 'verification_fee' | 'featured_post' | 'platform_commission';
  referenceId: string;
  amountBdt: number;
  gateway: 'bkash' | 'nagad' | 'rocket' | 'sslcommerz';
  trxId: string;
  status: 'pending_manual_verification' | 'verified' | 'rejected' | 'refunded';
  reviewedBy?: string | null;
  reviewNote?: string | null;
  createdAt: string;
}

export interface TutorDashboardData {
  capabilities: {
    isTutor: boolean;
    isGuardian: boolean;
    isSectionAdminTutor: boolean;
    isMasterRoot: boolean;
    activeRoles: string[];
  };
  tutorProfile: TutorProfile | null;
  verificationDocs: TutorVerificationDocMeta[];
  availablePosts: TuitionPost[];
  myApplications: TuitionApplication[];
  myTuitionPosts: TuitionPost[];
  receivedApplications: TuitionApplication[];
  consents: GuardianConsentRecord[];
  reviews: TutorReview[];
  notifications: TutorNotification[];
  paymentPolicy: TutorPaymentPolicy;
  myPaymentSubmissions: TutorPaymentSubmission[];
}
