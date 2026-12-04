/**
 * @license
 * Akhanei (এখানেই) — Master Type Definitions (V3.0 — Full-Stack PostgreSQL + Rental + Used + Lost & Found + SEO)
 */

export type UserRole =
  | 'master_super_admin'
  | 'super_admin'
  | 'admin'
  | 'section_admin_tutor'
  | 'operations_manager'
  | 'finance_manager'
  | 'vendor_manager'
  | 'advertisement_manager'
  | 'kyc_verification_officer'
  | 'customer_support'
  | 'content_moderator'
  | 'approved_vendor'
  | 'affiliate_marketer'
  | 'reseller'
  | 'advertiser'
  | 'classified_seller'
  | 'tutor'
  | 'guardian'
  | 'teacher'
  | 'student'
  | 'customer'
  | 'guest_visitor';

export type ListingType = 'NEW_PRODUCT' | 'USED_PRODUCT' | 'RENTAL' | 'LOST_FOUND' | 'DIGITAL';

export type LicenseTier =
  | 'personal'
  | 'commercial'
  | 'resell_rights'
  | 'master_resell_rights';

export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'sslcommerz' | 'bank_transfer' | 'wallet_balance';
export type PaymentStatus =
  | 'initiated'
  | 'pending'
  | 'pending_manual_verification'
  | 'successful'
  | 'verified'
  | 'rejected'
  | 'failed'
  | 'refunded';

export type ModerationStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'suspended' | 'expired';

export type KYCStatus = 'not_submitted' | 'pending' | 'under_review' | 'approved' | 'rejected' | 'resubmission_required';

export interface User {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  roles: UserRole[];
  avatarUrl?: string;
  walletBalancePaisa: number;
  isKycVerified: boolean;
  vendorStatus?: ModerationStatus;
  advertiserKycStatus?: KYCStatus;
  referralCode: string;
  referredBy?: string;
  createdAt: string;
}

export interface PermissionMatrix {
  canViewReports: boolean;
  canManageUsers: boolean;
  canManageStaffRoles: boolean;
  canApproveVendors: boolean;
  canPublishPlatformProducts: boolean;
  canConfigureCommissions: boolean;
  canAuditFinancialLedger: boolean;
  canApproveWithdrawals: boolean;
  canModerateClassifieds: boolean;
  canModerateLostFound: boolean;
  canVerifyAdvertiserKYC: boolean;
  canManageAdPlacements: boolean;
  canApproveCampaigns: boolean;
  canManageHomepageCMS: boolean;
  canManageCategories: boolean;
  canManageSEO: boolean;
  canExecuteBackupRestore: boolean;
  canModifySystemSettings: boolean;
}

export interface DynamicCategory {
  id: string;
  slug: string;
  parentSlug?: string | null;
  listingType: ListingType;
  nameBn: string;
  nameEn: string;
  iconName: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
  customFields: string[];
  pricingMethods?: string[];
  subcategories?: { slug: string; nameBn: string; nameEn: string }[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface DigitalProduct {
  id: string;
  vendorId: string;
  vendorName: string;
  isPlatformOwned: boolean;
  title: string;
  slug: string;
  category: 'templates' | 'themes' | 'scripts' | 'graphics' | 'ebooks' | 'ai_prompts' | 'new_goods' | 'dropshipping';
  description: string;
  features: string[];
  version: string;
  coverImage: string;
  previewImages: string[];
  livePreviewUrl?: string;
  pricePaisa: number;
  discountPricePaisa?: number;
  licenseTiers: {
    tier: LicenseTier;
    pricePaisa: number;
    description: string;
    downloadLimit: number;
  }[];
  fileSizeMb: number;
  fileFormat: string;
  status: ModerationStatus;
  salesCount: number;
  rating: number;
  reviewsCount: number;
  commissionOverridePercent?: number;
  resellAllowed: boolean;
  dropshipAllowed: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: DigitalProduct;
  selectedLicense: LicenseTier;
  pricePaisa: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  licenseTier: LicenseTier;
  unitPricePaisa: number;
  appliedCommissionRate: number;
  platformCommissionPaisa: number;
  vendorEarningPaisa: number;
  affiliateId?: string;
  affiliateCommissionPaisa?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmountPaisa: number;
  commissionPaisa?: number;
  vendorEarningPaisa?: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionReference: string;
  verifiedBy?: string;
  verifiedAt?: string;
  downloadTokens: {
    productId: string;
    token: string;
    expiresAt: string;
    downloadCount: number;
    maxDownloads: number;
    locked?: boolean;
  }[];
  createdAt: string;
}

export interface FinancialLedgerEntry {
  id: string;
  entryType: 'sale' | 'commission_split' | 'affiliate_payout' | 'vendor_withdrawal' | 'ad_booking_revenue' | 'refund_reversal';
  debitAccount: string;
  creditAccount: string;
  amountPaisa: number;
  referenceId: string;
  notes: string;
  timestamp: string;
  isAudited: boolean;
}

export interface CommissionRule {
  id: string;
  scope: 'global' | 'category' | 'vendor' | 'product';
  targetId?: string;
  targetName: string;
  ratePercent: number;
  effectiveFrom: string;
  notes: string;
  isActive: boolean;
}

export type ClassifiedCondition =
  | 'new'
  | 'like_new'
  | 'excellent'
  | 'good'
  | 'fair'
  | 'needs_repair'
  | 'reconditioned'
  | 'used'
  | 'for_parts'
  | 'na';

export interface ClassifiedAd {
  id: string;
  listingType?: 'NEW_PRODUCT' | 'USED_PRODUCT';
  userId: string;
  sellerName: string;
  sellerPhone: string;
  sellerWhatsApp: string;
  title: string;
  slug?: string;
  category: string;
  subcategory?: string;
  brand?: string;
  model?: string;
  purchaseYear?: string;
  usageDuration?: string;
  defects?: string;
  videoUrl?: string;
  division: string;
  district: string;
  upazila: string;
  pricePaisa: number;
  isNegotiable: boolean;
  condition: ClassifiedCondition;
  description: string;
  images: string[];
  status: ModerationStatus;
  isFeatured: boolean;
  isTopAd: boolean;
  isUrgent: boolean;
  isPublished?: boolean;
  isDemo?: boolean;
  isSold?: boolean;
  viewCount: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  expiresAt: string;
}

export type RentalCategory = string;

export type RentPricingTerm =
  | 'fixed'
  | 'negotiable'
  | 'expected_price'
  | 'contact_for_price'
  | 'free'
  | 'advance_negotiable'
  | 'no_advance';

export type RentBasis =
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'event'
  | 'seasonal'
  | 'custom';

export type RentalAdvanceType =
  | 'no_advance'
  | 'negotiable'
  | 'fixed_advance'
  | 'refundable_deposit'
  | 'no_deposit'
  | 'deposit_negotiable'
  | 'other_terms';

export interface RentalListing {
  id: string;
  listingType?: 'RENTAL';
  userId: string;
  ownerName: string;
  ownerPhone: string;
  ownerWhatsApp: string;
  ownerEmail?: string;
  ownerAddress?: string;
  ownerNidLast4?: string;
  title: string;
  slug?: string;
  category: RentalCategory;
  subcategory?: string;
  subTypeLabel: string;
  division: string;
  district: string;
  upazila: string;
  rentAmountPaisa: number;
  rentBasis: RentBasis;
  pricingTerm: RentPricingTerm;
  advanceType?: RentalAdvanceType;
  advanceAmountPaisa?: number;
  securityDepositPaisa?: number;
  isDepositRefundable?: boolean;
  minDurationLabel?: string;
  deliveryChargePaisa?: number;
  installationChargePaisa?: number;
  damagePolicy?: string;
  lateReturnPolicy?: string;
  rentalAgreement?: string;
  advanceNote: string;
  description: string;
  images: string[];
  isPublished: boolean;
  isDemo?: boolean;
  status: ModerationStatus;
  isFeatured: boolean;
  viewCount: number;
  seoTitle?: string;
  seoDescription?: string;
  videoUrl?: string;
  customSpecs?: Record<string, string>;
  createdAt: string;
}

export interface RentalInquiry {
  id: string;
  rentalId: string;
  rentalTitle: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  seekerName: string;
  seekerPhone: string;
  seekerDistrict: string;
  proposedRentPaisa?: number;
  advanceAgreement: string;
  message: string;
  createdAt: string;
}

// Lost & Found Community Module
export type LostFoundCategory =
  | 'documents'
  | 'valuables'
  | 'electronics'
  | 'vehicles'
  | 'pets'
  | 'personal'
  | 'other';

export type LostFoundStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'needs_info'
  | 'rejected'
  | 'published'
  | 'recovery_completed'
  | 'returned_to_owner'
  | 'closed'
  | 'expired';

export interface LostFoundApprovalLog {
  action: string;
  actorName: string;
  actorRole: string;
  note?: string;
  timestamp: string;
}

export interface LostFoundAnnouncement {
  id: string;
  slug: string;
  userId: string;
  publisherName: string;
  publisherPhone: string;
  showPhonePublicly: boolean;
  alternativeContact?: string;
  reportType: 'lost' | 'found';
  title: string;
  category: LostFoundCategory;
  subcategory?: string;
  division: string;
  district: string;
  upazila: string;
  areaLandmark: string;
  incidentDate?: string;
  isDateUnknown: boolean;
  description: string;
  images: string[];
  blurSensitiveImages: boolean;
  status: LostFoundStatus;
  isFeatured: boolean;
  isDemo: boolean;
  approvedBy?: string;
  approvedAt?: string;
  recoveredAt?: string;
  recoveryNote?: string;
  approvalHistory: LostFoundApprovalLog[];
  reportsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  uploaderUid: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  isPrivate: boolean;
  isBlurred: boolean;
  entityType?: string;
  entityId?: string;
  url: string;
  isBroken: boolean;
  createdAt: string;
}

export interface SavedListing {
  id: string;
  userId: string;
  listingType: 'NEW_PRODUCT' | 'USED_PRODUCT' | 'RENTAL' | 'LOST_FOUND' | 'DIGITAL';
  listingId: string;
  listingTitle: string;
  createdAt: string;
}

export interface SeoConfigItem {
  pageKey: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  ogImage: string;
  robotsDirective: string;
  socialShareText?: string;
  updatedAt?: string;
}

export interface SeekerSessionProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  preferredDistrict: string;
  intentNote?: string;
  confirmedAt: string;
  termKey: string;
}

export interface SearchHistoryRecord {
  id: string;
  dateKey: string;
  timestamp: string;
  seekerName: string;
  seekerPhone: string;
  seekerDistrict: string;
  section: 'rentals' | 'used_goods' | 'classifieds' | 'marketplace' | 'blood_donors' | 'lost_found';
  query: string;
  combinedQueries: string[];
  matchedCount: number;
  combinedResultIds: string[];
  combinedResultTitles: string[];
}

export interface BusinessDirectoryListing {
  id: string;
  ownerUid?: string;
  businessName: string;
  category: string;
  division: string;
  district: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  description: string;
  logoUrl?: string;
  isVerified: boolean;
  isPremium: boolean;
  establishedYear: number;
  rating: number;
  reviewsCount: number;
  createdAt: string;
}

export interface AdPlacement {
  id: string;
  slug: string;
  name: string;
  locationDescription: string;
  widthPx: number;
  heightPx: number;
  pricePerDayPaisa: number;
  maxConcurrentAds: number;
  isActive: boolean;
}

export interface AdBooking {
  id: string;
  bookingCode: string;
  advertiserId: string;
  advertiserName: string;
  placementId: string;
  placementName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalPricePaisa: number;
  bannerImageUrl: string;
  targetUrl: string;
  status: 'awaiting_payment' | 'awaiting_creative_review' | 'approved' | 'scheduled' | 'active' | 'completed' | 'rejected' | 'cancelled';
  rejectionReason?: string;
  impressions: number;
  clicks: number;
  paymentMethod: PaymentMethod;
  transactionReference: string;
  createdAt: string;
}

export interface AdvertiserKYC {
  id: string;
  advertiserId: string;
  advertiserName: string;
  companyName?: string;
  idType: 'nid' | 'trade_license' | 'tin_certificate';
  documentNumber: string;
  documentFileUrl: string;
  status: KYCStatus;
  submissionDate: string;
  reviewedBy?: string;
  rejectionReason?: string;
  reviewedAt?: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: 'approved_vendor' | 'affiliate_marketer' | 'reseller';
  amountPaisa: number;
  paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer';
  accountDetails: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected';
  rejectionReason?: string;
  transactionReference?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface HomepageSectionConfig {
  id: string;
  title: string;
  sectionKey: string;
  isEnabled: boolean;
  order: number;
  description: string;
}

export interface SystemSettings {
  platformName: string;
  tagline: string;
  primaryDomain: string;
  emergencyBroadcast: string;
  facebookUrl: string;
  youtubeUrl: string;
  supportPortalUrl: string;
  contactPhone: string;
  contactWhatsApp: string;
  contactEmail: string;
  merchantBkash: string;
  merchantNagad: string;
  merchantRocket: string;
  globalCommissionPercent: number;
  minWithdrawalPaisa: number;
  vatTaxPercent: number;
  isCommissionActive: boolean;
  allowAutoPublishRentals: boolean;
  maintenanceMode: boolean;
}

export interface BackupArchive {
  id: string;
  filename: string;
  sizeBytes: number;
  itemCounts: {
    users: number;
    products: number;
    orders: number;
    ledgerEntries: number;
    classifiedAds: number;
    rentals?: number;
    lostFound?: number;
    categories?: number;
    searchHistory?: number;
    adBookings: number;
    directoryListings: number;
  };
  checksumSha256: string;
  createdAt: string;
  manifestData: Record<string, unknown>;
}

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export interface BloodDonor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  lastDonationDate: string;
  isAvailable: boolean;
  totalDonations: number;
}

export interface BuyerSellerInquiry {
  id: string;
  adId: string;
  adTitle: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  message: string;
  createdAt: string;
}

export interface LiveActivityItem {
  id: string;
  type: 'new_upload' | 'new_sale' | 'new_purchase' | 'new_seller' | 'new_classified';
  title: string;
  userName: string;
  userLocation: string;
  timestamp: string;
  category: string;
  amountPaisa?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface CategoryFinancialStat {
  categoryKey: string;
  categoryName: string;
  incomePaisa: number;
  expensePaisa: number;
  netProfitPaisa: number;
  transactionCount: number;
}

export interface UserRoleAssignment {
  id: string;
  uid: string;
  role: UserRole;
  sectionScope: string;
  status: 'pending' | 'approved' | 'revoked';
  requestedNote?: string;
  grantedBy?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  moduleType: 'order' | 'ad_booking' | 'classified_promo' | 'rental_featured';
  referenceId: string;
  payerUid: string;
  gateway: string;
  amountPaisa: number;
  feePaisa: number;
  netPaisa: number;
  status: 'initiated' | 'pending_manual_verification' | 'verified' | 'rejected' | 'refunded';
  txRef: string;
  merchantTarget: string;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface RefundRequest {
  id: string;
  referenceType: 'order' | 'ad_booking';
  referenceId: string;
  requesterUid: string;
  amountPaisa: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  ledgerReversalId?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorRole: string;
  action: string;
  targetTable: string;
  targetId: string;
  beforeJson?: Record<string, unknown> | null;
  afterJson?: Record<string, unknown> | null;
  createdAt: string;
}

export interface GuardianConsent {
  id: string;
  targetType: string;
  targetId: string;
  guardianName: string;
  guardianPhone: string;
  consentVerified: boolean;
  verifiedBy?: string;
  createdAt: string;
}

export interface BloodDonationRequest {
  id: string;
  requesterUid?: string;
  patientName: string;
  bloodGroup: BloodGroup;
  hospital: string;
  division: string;
  district: string;
  contactPhone: string;
  unitsNeeded: number;
  urgencyNote?: string;
  status: 'open' | 'fulfilled' | 'closed';
  createdAt: string;
}

export interface GatewayStatus {
  sslcommerzConfigured: boolean;
  bkashConfigured: boolean;
  nagadConfigured: boolean;
  rocketConfigured: boolean;
  firebaseAdminReady: boolean;
  cloudSqlConnected: boolean;
  autoPaymentActive: boolean;
}

export interface BackupValidationResult {
  valid: boolean;
  schemaVersion: string;
  checksumValid: boolean;
  filename: string;
  counts: Record<string, number>;
  warnings: string[];
}

export interface RecentlyViewedItem {
  id: string;
  itemType: 'DIGITAL' | 'NEW_PRODUCT' | 'USED_PRODUCT' | 'RENTAL';
  title: string;
  slug?: string;
  category: string;
  pricePaisa: number;
  imageUrl: string;
  subtitle: string;
  viewedAt: string;
}

export type PriceAlertListingType = 'DIGITAL' | 'NEW_PRODUCT' | 'USED_PRODUCT';
export type PriceAlertMode = 'target_price' | 'any_drop';

export interface PriceAlert {
  id: string;
  userId: string;
  listingType: PriceAlertListingType;
  listingId: string;
  listingTitle: string;
  listingSlug?: string;
  imageUrl?: string;
  initialPricePaisa: number;
  currentPricePaisa: number;
  targetPricePaisa: number;
  alertMode: PriceAlertMode;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
  isTriggered: boolean;
  triggeredAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PriceAlertTarget {
  listingType: PriceAlertListingType;
  listingId: string;
  listingTitle: string;
  listingSlug?: string;
  imageUrl?: string;
  currentPricePaisa: number;
}

