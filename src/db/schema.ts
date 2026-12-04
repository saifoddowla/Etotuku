/**
 * @license
 * Akhanei (এখানেই) — Database Schema (SQLite via sqlite-orm compatibility layer)
 */

import {
  pgTable,
  serial,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  doublePrecision
} from './sqlite-orm.ts';

// 1. Users & Role-Based Access Control
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  passwordHash: text('password_hash').notNull().default(''),
  role: text('role').notNull().default('customer'),
  roles: jsonb('roles').$type<string[]>().notNull().default(['customer']),
  avatarUrl: text('avatar_url'),
  walletBalancePaisa: bigint('wallet_balance_paisa', { mode: 'number' }).notNull().default(0),
  isKycVerified: boolean('is_kyc_verified').notNull().default(false),
  vendorStatus: text('vendor_status'),
  advertiserKycStatus: text('advertiser_kyc_status'),
  referralCode: text('referral_code').notNull().default('AKHANEI'),
  referredBy: text('referred_by'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 2. Dynamic Unified Category Hierarchy (New, Used, Rental, Lost & Found, Digital)
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  parentSlug: text('parent_slug'),
  listingType: text('listing_type').notNull(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  iconName: text('icon_name').notNull().default('Sparkles'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  customFields: jsonb('custom_fields').$type<string[]>().notNull().default([]),
  pricingMethods: jsonb('pricing_methods').$type<string[]>().notNull().default([]),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 3. Digital Products, New Store Goods & Dropshipping
export const digitalProducts = pgTable('digital_products', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  vendorId: text('vendor_id').notNull(),
  vendorName: text('vendor_name').notNull(),
  isPlatformOwned: boolean('is_platform_owned').notNull().default(false),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  version: text('version').notNull().default('1.0.0'),
  coverImage: text('cover_image').notNull(),
  previewImages: jsonb('preview_images').$type<string[]>().notNull().default([]),
  livePreviewUrl: text('live_preview_url'),
  pricePaisa: bigint('price_paisa', { mode: 'number' }).notNull(),
  discountPricePaisa: bigint('discount_price_paisa', { mode: 'number' }),
  licenseTiers: jsonb('license_tiers').$type<unknown[]>().notNull().default([]),
  fileSizeMb: doublePrecision('file_size_mb').notNull().default(0),
  fileFormat: text('file_format').notNull().default('ZIP'),
  status: text('status').notNull().default('approved'),
  salesCount: integer('sales_count').notNull().default(0),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewsCount: integer('reviews_count').notNull().default(0),
  commissionOverridePercent: doublePrecision('commission_override_percent'),
  resellAllowed: boolean('resell_allowed').notNull().default(true),
  dropshipAllowed: boolean('dropship_allowed').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 4. Unified Classifieds (NEW_PRODUCT & USED_PRODUCT)
export const classifiedListings = pgTable('classified_listings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  listingType: text('listing_type').notNull().default('USED_PRODUCT'),
  userId: text('user_id').notNull(),
  sellerName: text('seller_name').notNull(),
  sellerPhone: text('seller_phone').notNull(),
  sellerWhatsApp: text('seller_whatsapp').notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  brand: text('brand'),
  model: text('model'),
  purchaseYear: text('purchase_year'),
  usageDuration: text('usage_duration'),
  defects: text('defects'),
  videoUrl: text('video_url'),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  pricePaisa: bigint('price_paisa', { mode: 'number' }).notNull(),
  isNegotiable: boolean('is_negotiable').notNull().default(true),
  condition: text('condition').notNull().default('used'),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('approved'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isTopAd: boolean('is_top_ad').notNull().default(false),
  isUrgent: boolean('is_urgent').notNull().default(false),
  isPublished: boolean('is_published').notNull().default(true),
  isSold: boolean('is_sold').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  viewCount: integer('view_count').notNull().default(0),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: text('expires_at').notNull()
});

// 5. Rental Marketplace (RENTAL — 23 Master Categories & Flexible Pricing)
export const rentalListings = pgTable('rental_listings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  listingType: text('listing_type').notNull().default('RENTAL'),
  userId: text('user_id').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerPhone: text('owner_phone').notNull(),
  ownerWhatsApp: text('owner_whatsapp').notNull(),
  ownerEmail: text('owner_email'),
  ownerAddress: text('owner_address'),
  ownerNidLast4: text('owner_nid_last4'),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  subTypeLabel: text('sub_type_label').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  rentAmountPaisa: bigint('rent_amount_paisa', { mode: 'number' }).notNull().default(0),
  rentBasis: text('rent_basis').notNull().default('monthly'),
  pricingTerm: text('pricing_term').notNull().default('negotiable'),
  advanceType: text('advance_type').notNull().default('negotiable'),
  advanceAmountPaisa: bigint('advance_amount_paisa', { mode: 'number' }),
  securityDepositPaisa: bigint('security_deposit_paisa', { mode: 'number' }),
  isDepositRefundable: boolean('is_deposit_refundable').notNull().default(true),
  minDurationLabel: text('min_duration_label'),
  deliveryChargePaisa: bigint('delivery_charge_paisa', { mode: 'number' }),
  installationChargePaisa: bigint('installation_charge_paisa', { mode: 'number' }),
  damagePolicy: text('damage_policy'),
  lateReturnPolicy: text('late_return_policy'),
  rentalAgreement: text('rental_agreement'),
  advanceNote: text('advance_note').notNull().default('আলোচনা সাপেক্ষে'),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  isPublished: boolean('is_published').notNull().default(true),
  isDemo: boolean('is_demo').notNull().default(false),
  status: text('status').notNull().default('approved'),
  isFeatured: boolean('is_featured').notNull().default(false),
  viewCount: integer('view_count').notNull().default(0),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  videoUrl: text('video_url'),
  customSpecs: jsonb('custom_specs').$type<Record<string, string>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 6. Lost & Found Community Announcements
export const lostFoundAnnouncements = pgTable('lost_found_announcements', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull(),
  userId: text('user_id').notNull(),
  publisherName: text('publisher_name').notNull(),
  publisherPhone: text('publisher_phone').notNull(),
  showPhonePublicly: boolean('show_phone_publicly').notNull().default(true),
  alternativeContact: text('alternative_contact'),
  reportType: text('report_type').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  division: text('division').notNull().default('Rajshahi'),
  district: text('district').notNull().default('Bogura'),
  upazila: text('upazila').notNull().default('Bogura Sadar'),
  areaLandmark: text('area_landmark').notNull(),
  incidentDate: text('incident_date'),
  isDateUnknown: boolean('is_date_unknown').notNull().default(false),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  blurSensitiveImages: boolean('blur_sensitive_images').notNull().default(false),
  status: text('status').notNull().default('pending'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  approvedBy: text('approved_by'),
  approvedAt: text('approved_at'),
  recoveredAt: text('recovered_at'),
  recoveryNote: text('recovery_note'),
  approvalHistory: jsonb('approval_history').$type<unknown[]>().notNull().default([]),
  reportsCount: integer('reports_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 7. Persistent Media Assets
export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uploaderUid: text('uploader_uid').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  isPrivate: boolean('is_private').notNull().default(false),
  isBlurred: boolean('is_blurred').notNull().default(false),
  entityType: text('entity_type'),
  entityId: text('entity_id'),
  url: text('url').notNull(),
  dataBase64: text('data_base64'),
  isBroken: boolean('is_broken').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 8. Inquiries & Saved Listings
export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  inquiryType: text('inquiry_type').notNull(),
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  ownerId: text('owner_id').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerPhone: text('owner_phone').notNull(),
  senderName: text('sender_name').notNull(),
  senderPhone: text('sender_phone').notNull(),
  senderEmail: text('sender_email'),
  senderDistrict: text('sender_district'),
  proposedRentPaisa: bigint('proposed_rent_paisa', { mode: 'number' }),
  advanceAgreement: text('advance_agreement'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const savedListings = pgTable('saved_listings', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  listingType: text('listing_type').notNull(),
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const priceAlerts = pgTable('price_alerts', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: text('user_id').notNull(),
  listingType: text('listing_type').notNull(),
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  listingSlug: text('listing_slug'),
  imageUrl: text('image_url'),
  initialPricePaisa: bigint('initial_price_paisa', { mode: 'number' }).notNull(),
  currentPricePaisa: bigint('current_price_paisa', { mode: 'number' }).notNull(),
  targetPricePaisa: bigint('target_price_paisa', { mode: 'number' }).notNull(),
  alertMode: text('alert_mode').notNull().default('target_price'),
  contactEmail: text('contact_email'),
  contactPhone: text('contact_phone'),
  isActive: boolean('is_active').notNull().default(true),
  isTriggered: boolean('is_triggered').notNull().default(false),
  triggeredAt: text('triggered_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 9. Orders, Financial Ledger, Commission & Withdrawals
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  orderNumber: text('order_number').notNull(),
  customerId: text('customer_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  items: jsonb('items').$type<unknown[]>().notNull().default([]),
  totalAmountPaisa: bigint('total_amount_paisa', { mode: 'number' }).notNull(),
  commissionPaisa: bigint('commission_paisa', { mode: 'number' }).notNull().default(0),
  vendorEarningPaisa: bigint('vendor_earning_paisa', { mode: 'number' }).notNull().default(0),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').notNull().default('pending_manual_verification'),
  transactionReference: text('transaction_reference').notNull(),
  verifiedBy: text('verified_by'),
  verifiedAt: text('verified_at'),
  downloadTokens: jsonb('download_tokens').$type<unknown[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const financialLedger = pgTable('financial_ledger', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  entryType: text('entry_type').notNull(),
  debitAccount: text('debit_account').notNull(),
  creditAccount: text('credit_account').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  referenceId: text('reference_id').notNull(),
  notes: text('notes').notNull(),
  isAudited: boolean('is_audited').notNull().default(false),
  timestamp: timestamp('timestamp').defaultNow().notNull()
});

export const commissionRules = pgTable('commission_rules', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  scope: text('scope').notNull(),
  targetId: text('target_id'),
  targetName: text('target_name').notNull(),
  ratePercent: doublePrecision('rate_percent').notNull(),
  effectiveFrom: text('effective_from').notNull(),
  notes: text('notes').notNull(),
  isActive: boolean('is_active').notNull().default(true)
});

export const withdrawalRequests = pgTable('withdrawal_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userRole: text('user_role').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  paymentMethod: text('payment_method').notNull(),
  accountDetails: text('account_details').notNull(),
  status: text('status').notNull().default('pending'),
  rejectionReason: text('rejection_reason'),
  transactionReference: text('transaction_reference'),
  requestedAt: timestamp('requested_at').defaultNow().notNull(),
  processedAt: timestamp('processed_at')
});

// 10. Advertising, KYC, Business Directory & Blood Donors
export const adBookings = pgTable('ad_bookings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  bookingCode: text('booking_code').notNull(),
  advertiserId: text('advertiser_id').notNull(),
  advertiserName: text('advertiser_name').notNull(),
  placementId: text('placement_id').notNull(),
  placementName: text('placement_name').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  totalDays: integer('total_days').notNull(),
  totalPricePaisa: bigint('total_price_paisa', { mode: 'number' }).notNull(),
  bannerImageUrl: text('banner_image_url').notNull(),
  targetUrl: text('target_url').notNull(),
  status: text('status').notNull().default('awaiting_creative_review'),
  rejectionReason: text('rejection_reason'),
  impressions: integer('impressions').notNull().default(0),
  clicks: integer('clicks').notNull().default(0),
  paymentMethod: text('payment_method').notNull(),
  transactionReference: text('transaction_reference').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const advertiserKyc = pgTable('advertiser_kyc', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  advertiserId: text('advertiser_id').notNull(),
  advertiserName: text('advertiser_name').notNull(),
  companyName: text('company_name'),
  idType: text('id_type').notNull(),
  documentNumber: text('document_number').notNull(),
  documentFileUrl: text('document_file_url').notNull(),
  status: text('status').notNull().default('pending'),
  reviewedBy: text('reviewed_by'),
  rejectionReason: text('rejection_reason'),
  submissionDate: timestamp('submission_date').defaultNow().notNull(),
  reviewedAt: text('reviewed_at')
});

export const businessDirectory = pgTable('business_directory', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  ownerUid: text('owner_uid'),
  businessName: text('business_name').notNull(),
  category: text('category').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp').notNull(),
  email: text('email').notNull(),
  website: text('website'),
  description: text('description').notNull(),
  logoUrl: text('logo_url'),
  isVerified: boolean('is_verified').notNull().default(false),
  isPremium: boolean('is_premium').notNull().default(false),
  establishedYear: integer('established_year').notNull().default(2015),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewsCount: integer('reviews_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const bloodDonors = pgTable('blood_donors', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: text('user_id'),
  name: text('name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  phone: text('phone').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  lastDonationDate: text('last_donation_date').notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
  totalDonations: integer('total_donations').notNull().default(0)
});

// 11. Search History, SEO Metadata, System Settings & Backup Snapshots
export const searchHistoryRecords = pgTable('search_history_records', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  dateKey: text('date_key').notNull(),
  seekerName: text('seeker_name').notNull(),
  seekerPhone: text('seeker_phone').notNull(),
  seekerDistrict: text('seeker_district').notNull(),
  section: text('section').notNull(),
  query: text('query').notNull(),
  combinedQueries: jsonb('combined_queries').$type<string[]>().notNull().default([]),
  matchedCount: integer('matched_count').notNull().default(0),
  combinedResultIds: jsonb('combined_result_ids').$type<string[]>().notNull().default([]),
  combinedResultTitles: jsonb('combined_result_titles').$type<string[]>().notNull().default([]),
  timestamp: timestamp('timestamp').defaultNow().notNull()
});

export const seoConfigs = pgTable('seo_configs', {
  id: serial('id').primaryKey(),
  pageKey: text('page_key').notNull().unique(),
  seoTitle: text('seo_title').notNull(),
  metaDescription: text('meta_description').notNull(),
  focusKeyword: text('focus_keyword').notNull().default(''),
  canonicalUrl: text('canonical_url').notNull(),
  ogImage: text('og_image').notNull(),
  robotsDirective: text('robots_directive').notNull().default('index, follow'),
  socialShareText: text('social_share_text'),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const systemSettingsTable = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  configKey: text('config_key').notNull().unique(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const backupSnapshots = pgTable('backup_snapshots', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  filename: text('filename').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  itemCounts: jsonb('item_counts').$type<Record<string, number>>().notNull(),
  checksumSha256: text('checksum_sha256').notNull(),
  manifestData: jsonb('manifest_data').$type<Record<string, unknown>>().notNull(),
  createdBy: text('created_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 12. Role Capabilities, Payment Verification, Refunds, Audit Logs, Guardian Consents, CMS & Ad Placements
export const userRoleAssignments = pgTable('user_role_assignments', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uid: text('uid').notNull(),
  role: text('role').notNull(),
  sectionScope: text('section_scope').notNull().default('global'),
  status: text('status').notNull().default('pending'),
  requestedNote: text('requested_note'),
  grantedBy: text('granted_by'),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const paymentTransactions = pgTable('payment_transactions', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  moduleType: text('module_type').notNull(),
  referenceId: text('reference_id').notNull(),
  payerUid: text('payer_uid').notNull(),
  gateway: text('gateway').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  feePaisa: bigint('fee_paisa', { mode: 'number' }).notNull().default(0),
  netPaisa: bigint('net_paisa', { mode: 'number' }).notNull(),
  status: text('status').notNull().default('pending_manual_verification'),
  txRef: text('tx_ref').notNull(),
  merchantTarget: text('merchant_target').notNull().default(''),
  verifiedBy: text('verified_by'),
  verifiedAt: text('verified_at'),
  rejectionReason: text('rejection_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const refundRequests = pgTable('refund_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  referenceType: text('reference_type').notNull(),
  referenceId: text('reference_id').notNull(),
  requesterUid: text('requester_uid').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  reason: text('reason').notNull(),
  status: text('status').notNull().default('pending'),
  reviewedBy: text('reviewed_by'),
  reviewedAt: text('reviewed_at'),
  ledgerReversalId: text('ledger_reversal_id'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  actorUid: text('actor_uid').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetTable: text('target_table').notNull(),
  targetId: text('target_id').notNull(),
  beforeJson: jsonb('before_json').$type<Record<string, unknown> | null>(),
  afterJson: jsonb('after_json').$type<Record<string, unknown> | null>(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const guardianConsents = pgTable('guardian_consents', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull(),
  consentVerified: boolean('consent_verified').notNull().default(false),
  verifiedBy: text('verified_by'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const homepageSectionsTable = pgTable('homepage_sections', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  sectionKey: text('section_key').notNull().unique(),
  title: text('title').notNull(),
  isEnabled: boolean('is_enabled').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  description: text('description').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const adPlacementsTable = pgTable('ad_placements', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  locationDescription: text('location_description').notNull(),
  widthPx: integer('width_px').notNull(),
  heightPx: integer('height_px').notNull(),
  pricePerDayPaisa: bigint('price_per_day_paisa', { mode: 'number' }).notNull(),
  maxConcurrentAds: integer('max_concurrent_ads').notNull().default(1),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const bloodDonationRequests = pgTable('blood_donation_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  requesterUid: text('requester_uid'),
  patientName: text('patient_name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  hospital: text('hospital').notNull(),
  division: text('division').notNull().default('Dhaka'),
  district: text('district').notNull().default('Dhaka'),
  contactPhone: text('contact_phone').notNull(),
  unitsNeeded: integer('units_needed').notNull().default(1),
  urgencyNote: text('urgency_note'),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 13. TutorConnect (টিউটর দিচ্ছি / টিউটর নিচ্ছি) — Class 1–11 Only
export const tutorProfiles = pgTable('tutor_profiles', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uid: text('uid').notNull().unique(),
  fullName: text('full_name').notNull(),
  headline: text('headline').notNull(),
  bio: text('bio').notNull(),
  gender: text('gender').notNull().default('male'),
  avatarUrl: text('avatar_url'),
  phone: text('phone').notNull().default(''),
  email: text('email').notNull().default(''),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  localArea: text('local_area').notNull().default(''),
  curricula: jsonb('curricula').$type<string[]>().notNull().default([]),
  classes: jsonb('classes').$type<string[]>().notNull().default([]),
  subjects: jsonb('subjects').$type<string[]>().notNull().default([]),
  tuitionModes: jsonb('tuition_modes').$type<string[]>().notNull().default(['Home']),
  expectedSalaryBdt: integer('expected_salary_bdt').notNull().default(4000),
  experienceYears: integer('experience_years').notNull().default(1),
  educationQualification: text('education_qualification').notNull().default(''),
  institution: text('institution').notNull().default(''),
  availabilityDays: jsonb('availability_days').$type<string[]>().notNull().default([]),
  isVerified: boolean('is_verified').notNull().default(false),
  verificationStatus: text('verification_status').notNull().default('unverified'),
  isPublished: boolean('is_published').notNull().default(true),
  ratingAvg: doublePrecision('rating_avg').notNull().default(5.0),
  reviewsCount: integer('reviews_count').notNull().default(0),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tuitionPosts = pgTable('tuition_posts', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  guardianUid: text('guardian_uid').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull().default(''),
  studentLabel: text('student_label').notNull().default('শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)'),
  isMinorStudent: boolean('is_minor_student').notNull().default(true),
  consentRecordId: text('consent_record_id').notNull(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  classes: jsonb('classes').$type<string[]>().notNull().default([]),
  curriculum: text('curriculum').notNull().default('বাংলা মাধ্যম'),
  preferredTutorGender: text('preferred_tutor_gender').notNull().default('any'),
  daysPerWeek: integer('days_per_week').notNull().default(4),
  tuitionMode: text('tuition_mode').notNull().default('Home'),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  localArea: text('local_area').notNull().default(''),
  salaryMinBdt: integer('salary_min_bdt').notNull().default(3000),
  salaryMaxBdt: integer('salary_max_bdt').notNull().default(5000),
  requiredQualifications: text('required_qualifications').notNull().default(''),
  instructions: text('instructions').notNull().default(''),
  status: text('status').notNull().default('active'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  applicantsCount: integer('applicants_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tuitionApplications = pgTable('tuition_applications', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  postId: text('post_id').notNull(),
  tutorProfileId: text('tutor_profile_id').notNull(),
  tutorUid: text('tutor_uid').notNull(),
  tutorName: text('tutor_name').notNull(),
  expectedSalaryBdt: integer('expected_salary_bdt').notNull(),
  availabilityNote: text('availability_note').notNull().default(''),
  coverMessage: text('cover_message').notNull().default(''),
  status: text('status').notNull().default('applied'),
  demoAt: text('demo_at'),
  demoMode: text('demo_mode'),
  demoNote: text('demo_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tutorVerificationDocs = pgTable('tutor_verification_docs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  tutorUid: text('tutor_uid').notNull(),
  tutorName: text('tutor_name').notNull(),
  docType: text('doc_type').notNull(),
  originalFileName: text('original_file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  vaultFileKey: text('vault_file_key').notNull(),
  encryptionIv: text('encryption_iv').notNull(),
  encryptionAuthTag: text('encryption_auth_tag').notNull(),
  status: text('status').notNull().default('pending'),
  reviewedBy: text('reviewed_by'),
  rejectionReason: text('rejection_reason'),
  retentionUntil: text('retention_until').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tutorGuardianConsents = pgTable('tutor_guardian_consents', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  postId: text('post_id').notNull(),
  guardianUid: text('guardian_uid').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull(),
  studentClass: text('student_class').notNull(),
  relationship: text('relationship').notNull().default('guardian'),
  consentAccepted: boolean('consent_accepted').notNull().default(true),
  emergencyPolicyAccepted: boolean('emergency_policy_accepted').notNull().default(true),
  status: text('status').notNull().default('verified'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorReviews = pgTable('tutor_reviews', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  tutorUid: text('tutor_uid').notNull(),
  tutorProfileId: text('tutor_profile_id').notNull(),
  reviewerUid: text('reviewer_uid').notNull(),
  reviewerName: text('reviewer_name').notNull(),
  postId: text('post_id'),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorNotifications = pgTable('tutor_notifications', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  recipientUid: text('recipient_uid').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('info'),
  linkPath: text('link_path').notNull().default('/tutorconnect/dashboard'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorPaymentSubmissions = pgTable('tutor_payment_submissions', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  payerUid: text('payer_uid').notNull(),
  payerName: text('payer_name').notNull(),
  purpose: text('purpose').notNull(),
  referenceId: text('reference_id').notNull().default(''),
  amountBdt: integer('amount_bdt').notNull().default(0),
  gateway: text('gateway').notNull(),
  trxId: text('trx_id').notNull(),
  status: text('status').notNull().default('pending_manual_verification'),
  reviewedBy: text('reviewed_by'),
  reviewNote: text('review_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});
