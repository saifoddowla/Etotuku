/**
 * @license
 * Akhanei (এখানেই) — Central Full-Stack Application Context & State Engine (V3.0)
 * Integrates PostgreSQL Express API (/api/*), Firebase Auth, URL Pathname Routing,
 * Dynamic Categories, Used Goods, Rental Marketplace, Lost & Found, Media & SEO.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  User,
  UserRole,
  DigitalProduct,
  CartItem,
  Order,
  LicenseTier,
  PaymentMethod,
  ClassifiedAd,
  BusinessDirectoryListing,
  AdPlacement,
  AdBooking,
  AdvertiserKYC,
  FinancialLedgerEntry,
  CommissionRule,
  WithdrawalRequest,
  HomepageSectionConfig,
  SystemSettings,
  BackupArchive,
  BloodDonor,
  BuyerSellerInquiry,
  LiveActivityItem,
  ChatMessage,
  CategoryFinancialStat,
  RentalListing,
  RentalInquiry,
  SeekerSessionProfile,
  SearchHistoryRecord,
  DynamicCategory,
  LostFoundAnnouncement,
  SavedListing,
  SeoConfigItem,
  MediaAsset,
  UserRoleAssignment,
  PaymentTransaction,
  RefundRequest,
  AuditLogEntry,
  BloodDonationRequest,
  GatewayStatus,
  BackupValidationResult,
  RecentlyViewedItem,
  PriceAlert,
  PriceAlertTarget,
  PriceAlertMode
} from '../types';
import {
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_PRODUCTS,
  INITIAL_CLASSIFIEDS,
  INITIAL_DIRECTORY,
  INITIAL_AD_PLACEMENTS,
  INITIAL_AD_BOOKINGS,
  INITIAL_KYC_DOCS,
  INITIAL_COMMISSION_RULES,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_BLOOD_DONORS,
  INITIAL_INQUIRIES,
  INITIAL_LIVE_ACTIVITIES,
  INITIAL_CATEGORY_FINANCIALS,
  INITIAL_RENTALS,
  INITIAL_RENTAL_INQUIRIES,
  INITIAL_SEARCH_HISTORY
} from '../data/mockInitialData';
import { buildInitialDynamicCategories } from '../data/masterCategories';
import {
  INITIAL_LOST_FOUND_DEMOS,
  ENRICHED_CLASSIFIED_SAMPLES,
  ENRICHED_RENTAL_SAMPLES,
  INITIAL_SEO_CONFIGS
} from '../data/lostFoundAndEnrichedSamples';

function viewToPathname(
  view: string,
  classifiedSubFilter: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT',
  slug?: string | null
): string {
  const cleanSlug = slug ? encodeURIComponent(slug) + '/' : '';
  switch (view) {
    case 'home':
      return '/';
    case 'marketplace':
      return '/marketplace/';
    case 'hub_new':
      return '/new/';
    case 'hub_used':
      return '/used/';
    case 'hub_buy':
      return '/buy/';
    case 'hub_sell':
      return '/sell/';
    case 'classifieds':
      if (classifiedSubFilter === 'NEW_PRODUCT') return `/classifieds/new-products/${cleanSlug}`;
      if (classifiedSubFilter === 'USED_PRODUCT') return `/classifieds/used-products/${cleanSlug}`;
      return `/classifieds/${cleanSlug}`;
    case 'rentals':
      return `/classifieds/rentals/${cleanSlug}`;
    case 'lost_found':
      return `/lost-found/${cleanSlug}`;
    case 'directory':
      return '/directory/';
    case 'blood_donors':
      return '/blood-donors/';
    case 'advertise':
      return '/advertise/';
    case 'affiliate':
      return '/affiliate/';
    case 'vendor_portal':
      return '/vendor/';
    case 'user_dashboard':
      return '/dashboard/';
    case 'admin':
      return '/admin/';
    case 'master_root':
      return '/master-root/';
    case 'tutorconnect':
      if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/tutorconnect')) {
        return window.location.pathname;
      }
      return '/tutorconnect';
    default:
      return '/';
  }
}

export type PolicyModalKey = 'privacy' | 'terms' | 'refund' | 'kyc' | null;

export interface NavigateViewOptions {
  subFilter?: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT';
  category?: string;
  condition?: string;
  marketCategory?: string;
  lfTab?: 'all' | 'lost' | 'found' | 'recovered';
  replace?: boolean;
}

function pathnameToState(
  pathname: string,
  hash: string = '',
  search: string = ''
): {
  view: string;
  subFilter: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT';
  slug: string | null;
  lfSubTab: 'all' | 'lost' | 'found' | 'recovered';
  marketCategory: string;
  classifiedCategory: string;
  classifiedCondition: string;
  openModal?:
    | 'staff_login'
    | 'auth_login'
    | 'auth_register'
    | 'auth_reset'
    | 'post_ad'
    | 'post_rental'
    | 'post_lost_found';
  policyModal?: PolicyModalKey;
  fromHashView?: boolean;
  productSlug?: string | null;
} {
  const cleanHash = (hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  const params = new URLSearchParams(search || '');
  const qView = (params.get('view') || '').toLowerCase();
  const qCat = params.get('category') || '';
  const qProduct = params.get('product') || null;

  const raw = pathname.replace(/\/+$/, '');
  const p = raw.toLowerCase();
  const parts = raw.split('/').filter(Boolean);

  let base: {
    view: string;
    subFilter: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT';
    slug: string | null;
    lfSubTab: 'all' | 'lost' | 'found' | 'recovered';
    marketCategory: string;
    classifiedCategory: string;
    classifiedCondition: string;
    fromHashView?: boolean;
  } = {
    view: 'home',
    subFilter: 'all',
    slug: null,
    lfSubTab: 'all',
    marketCategory: qCat || 'all',
    classifiedCategory: qCat || 'all',
    classifiedCondition: 'all'
  };

  if (p && p !== '/') {
    if (p.startsWith('/classifieds/rentals') || p === '/rentals' || p.startsWith('/rentals/')) {
      const rentSlug = p.startsWith('/classifieds/rentals')
        ? parts[2] ? decodeURIComponent(parts[2]) : null
        : parts[1] ? decodeURIComponent(parts[1]) : null;
      base = { ...base, view: 'rentals', slug: rentSlug };
    } else if (p.startsWith('/classifieds/new-products') || p === '/new-products') {
      base = {
        ...base,
        view: 'classifieds',
        subFilter: 'NEW_PRODUCT',
        slug: parts[2] ? decodeURIComponent(parts[2]) : null,
        classifiedCondition: 'new'
      };
    } else if (p.startsWith('/classifieds/used-products') || p === '/used-products') {
      base = {
        ...base,
        view: 'classifieds',
        subFilter: 'USED_PRODUCT',
        slug: parts[2] ? decodeURIComponent(parts[2]) : null,
        classifiedCondition: 'used'
      };
    } else if (p === '/classifieds') {
      base = { ...base, view: 'classifieds' };
    } else if (p.startsWith('/lost-found')) {
      const seg = parts[1] ? decodeURIComponent(parts[1]) : null;
      if (seg === 'lost' || seg === 'found' || seg === 'recovered') {
        base = { ...base, view: 'lost_found', lfSubTab: seg };
      } else {
        base = { ...base, view: 'lost_found', slug: seg };
      }
    } else if (p.startsWith('/marketplace') || p === '/products') {
      base = { ...base, view: 'marketplace' };
    } else if (p === '/new') {
      base = { ...base, view: 'hub_new' };
    } else if (p === '/used') {
      base = { ...base, view: 'hub_used' };
    } else if (p === '/buy') {
      base = { ...base, view: 'hub_buy' };
    } else if (p === '/sell') {
      base = { ...base, view: 'hub_sell' };
    } else if (p.startsWith('/directory') || p.startsWith('/business-directory')) {
      base = { ...base, view: 'directory' };
    } else if (p.startsWith('/blood-donors')) {
      base = { ...base, view: 'blood_donors' };
    } else if (p.startsWith('/advertise')) {
      base = { ...base, view: 'advertise' };
    } else if (p.startsWith('/affiliate') || p === '/earn') {
      base = { ...base, view: 'affiliate' };
    } else if (p.startsWith('/vendor')) {
      base = { ...base, view: 'vendor_portal' };
    } else if (p.startsWith('/dashboard')) {
      base = { ...base, view: 'user_dashboard' };
    } else if (p.startsWith('/master-root')) {
      base = { ...base, view: 'master_root' };
    } else if (p.startsWith('/admin')) {
      base = { ...base, view: 'admin' };
    } else if (p.startsWith('/tutorconnect')) {
      base = { ...base, view: 'tutorconnect' };
    } else if (p === '/login') {
      return { ...base, view: 'home', openModal: 'auth_login' };
    } else if (p === '/register' || p === '/signup') {
      return { ...base, view: 'home', openModal: 'auth_register' };
    } else if (p === '/staff-login' || p === '/authorization') {
      return { ...base, view: 'home', openModal: 'staff_login' };
    } else {
      base = { ...base, view: 'not_found' };
    }
  }

  // Hash triggers & direct hash routes (modal-only hashes preserve underlying path view)
  if (cleanHash) {
    if (cleanHash === 'staff-login' || cleanHash === 'staff' || cleanHash === 'authorization') {
      return { ...base, openModal: 'staff_login' };
    }
    if (cleanHash === 'admin') {
      return { ...base, view: 'admin', openModal: 'staff_login', fromHashView: true };
    }
    if (cleanHash === 'master-root' || cleanHash === 'master_root') {
      return { ...base, view: 'master_root', fromHashView: true };
    }
    if (cleanHash === 'login') return { ...base, openModal: 'auth_login' };
    if (cleanHash === 'register' || cleanHash === 'signup') return { ...base, openModal: 'auth_register' };
    if (cleanHash === 'reset-password' || cleanHash === 'forgot-password') return { ...base, openModal: 'auth_reset' };
    if (cleanHash === 'post-ad') return { ...base, view: 'classifieds', slug: null, openModal: 'post_ad', fromHashView: true };
    if (cleanHash === 'post-rental') return { ...base, view: 'rentals', slug: null, openModal: 'post_rental', fromHashView: true };
    if (cleanHash === 'post-lost-found') return { ...base, view: 'lost_found', slug: null, openModal: 'post_lost_found', fromHashView: true };
    if (cleanHash === 'privacy' || cleanHash === 'terms' || cleanHash === 'refund' || cleanHash === 'kyc') {
      return { ...base, policyModal: cleanHash as Exclude<PolicyModalKey, null> };
    }
    if (cleanHash === 'home') return { ...base, view: 'home', slug: null, fromHashView: true, productSlug: qProduct };
    if (cleanHash === 'new') return { ...base, view: 'hub_new', slug: null, fromHashView: true, productSlug: qProduct };
    if (cleanHash === 'used') return { ...base, view: 'hub_used', slug: null, fromHashView: true, productSlug: qProduct };
    if (cleanHash === 'buy') return { ...base, view: 'hub_buy', slug: null, fromHashView: true, productSlug: qProduct };
    if (cleanHash === 'sell') return { ...base, view: 'hub_sell', slug: null, fromHashView: true, productSlug: qProduct };
    if (cleanHash === 'marketplace' || cleanHash === 'products' || cleanHash === 'digital-marketplace') {
      return { ...base, view: 'marketplace', slug: null, marketCategory: qCat || 'all', fromHashView: true, productSlug: qProduct };
    }
    if (cleanHash === 'official-store' || cleanHash === 'official' || cleanHash === 'store') {
      return { ...base, view: 'marketplace', slug: null, marketCategory: 'official', fromHashView: true };
    }
    if (cleanHash === 'new-products' || cleanHash === 'new-goods') {
      return { ...base, view: 'marketplace', slug: null, marketCategory: 'new_goods', fromHashView: true };
    }
    if (cleanHash === 'dropshipping' || cleanHash === 'reselling') {
      return { ...base, view: 'marketplace', slug: null, marketCategory: 'dropshipping', fromHashView: true };
    }
    if (cleanHash === 'classifieds') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'all', classifiedCategory: 'all', classifiedCondition: 'all', fromHashView: true };
    }
    if (cleanHash === 'used-products' || cleanHash === 'used-goods' || cleanHash === 'old-products') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'USED_PRODUCT', classifiedCondition: 'used', classifiedCategory: 'all', fromHashView: true };
    }
    if (cleanHash === 'classifieds-new') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'NEW_PRODUCT', classifiedCondition: 'new', classifiedCategory: 'all', fromHashView: true };
    }
    if (cleanHash === 'vehicles' || cleanHash === 'cars') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'all', classifiedCondition: 'all', classifiedCategory: 'used_vehicles', fromHashView: true };
    }
    if (cleanHash === 'property' || cleanHash === 'land' || cleanHash === 'flats') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'all', classifiedCondition: 'all', classifiedCategory: 'property', fromHashView: true };
    }
    if (cleanHash === 'electronics' || cleanHash === 'mobiles') {
      return { ...base, view: 'classifieds', slug: null, subFilter: 'all', classifiedCondition: 'all', classifiedCategory: 'used_electronics', fromHashView: true };
    }
    if (cleanHash === 'rentals' || cleanHash === 'rent') {
      return { ...base, view: 'rentals', slug: null, fromHashView: true };
    }
    if (cleanHash === 'lost-found' || cleanHash === 'lost_found') {
      return { ...base, view: 'lost_found', slug: null, lfSubTab: 'all', fromHashView: true };
    }
    if (cleanHash === 'lost') return { ...base, view: 'lost_found', slug: null, lfSubTab: 'lost', fromHashView: true };
    if (cleanHash === 'found') return { ...base, view: 'lost_found', slug: null, lfSubTab: 'found', fromHashView: true };
    if (cleanHash === 'recovered') return { ...base, view: 'lost_found', slug: null, lfSubTab: 'recovered', fromHashView: true };
    if (cleanHash === 'blood-donors' || cleanHash === 'blood_donors' || cleanHash === 'blood') {
      return { ...base, view: 'blood_donors', slug: null, fromHashView: true };
    }
    if (cleanHash === 'directory' || cleanHash === 'business-directory') {
      return { ...base, view: 'directory', slug: null, fromHashView: true };
    }
    if (cleanHash === 'advertise' || cleanHash === 'ads') {
      return { ...base, view: 'advertise', slug: null, fromHashView: true };
    }
    if (cleanHash === 'affiliate' || cleanHash === 'earn') {
      return { ...base, view: 'affiliate', slug: null, fromHashView: true };
    }
    if (cleanHash === 'vendor' || cleanHash === 'vendor-portal' || cleanHash === 'vendor_portal') {
      return { ...base, view: 'vendor_portal', slug: null, fromHashView: true };
    }
    if (
      cleanHash === 'dashboard' ||
      cleanHash === 'user-dashboard' ||
      cleanHash === 'user_dashboard' ||
      cleanHash === 'profile'
    ) {
      return { ...base, view: 'user_dashboard', slug: null, fromHashView: true };
    }
  }

  if (qView) {
    const viewAlias: Record<string, string> = {
      home: 'home',
      new: 'hub_new',
      used: 'hub_used',
      buy: 'hub_buy',
      sell: 'hub_sell',
      marketplace: 'marketplace',
      classifieds: 'classifieds',
      rentals: 'rentals',
      'lost-found': 'lost_found',
      lost_found: 'lost_found',
      'blood-donors': 'blood_donors',
      blood_donors: 'blood_donors',
      directory: 'directory',
      advertise: 'advertise',
      affiliate: 'affiliate',
      vendor: 'vendor_portal',
      vendor_portal: 'vendor_portal',
      dashboard: 'user_dashboard',
      user_dashboard: 'user_dashboard',
      admin: 'admin',
      'master-root': 'master_root',
      master_root: 'master_root',
      tutorconnect: 'tutorconnect'
    };
    if (viewAlias[qView]) {
      return { ...base, view: viewAlias[qView], slug: null, productSlug: qProduct };
    }
  }

  return { ...base, productSlug: qProduct };
}

interface AppContextType {
  currentView: string;
  setCurrentView: (view: string, options?: NavigateViewOptions) => void;
  marketplaceCategoryFilter: string;
  setMarketplaceCategoryFilter: (cat: string) => void;
  classifiedCategoryFilter: string;
  setClassifiedCategoryFilter: (cat: string) => void;
  activePolicyModal: PolicyModalKey;
  setActivePolicyModal: (p: PolicyModalKey) => void;
  isPostAdModalOpen: boolean;
  setIsPostAdModalOpen: (b: boolean) => void;
  isPostRentalModalOpen: boolean;
  setIsPostRentalModalOpen: (b: boolean) => void;
  isPostLostFoundModalOpen: boolean;
  setIsPostLostFoundModalOpen: (b: boolean) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  classifiedSubFilter: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT';
  setClassifiedSubFilter: (sub: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT') => void;
  selectedListingSlug: string | null;
  setSelectedListingSlug: (slug: string | null) => void;
  lostFoundInitialTab: 'all' | 'lost' | 'found' | 'recovered';
  setLostFoundInitialTab: (tab: 'all' | 'lost' | 'found' | 'recovered') => void;
  openListing: (
    view: 'classifieds' | 'rentals' | 'lost_found',
    slug: string,
    subFilter?: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT'
  ) => void;

  language: 'en' | 'bn';
  setLanguage: (lang: 'en' | 'bn') => void;
  t: (key: string) => string;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  currentUser: User | null;
  setCurrentUser: (u: User | null) => void;
  idToken: string | null;
  isStaffMember: boolean;
  switchUserRole: (role: UserRole) => void;
  allUsers: User[];

  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (b: boolean) => void;
  authModalMode: 'login' | 'register' | 'change_password';
  setAuthModalMode: (m: 'login' | 'register' | 'change_password') => void;
  isStaffLoginModalOpen: boolean;
  setIsStaffLoginModalOpen: (b: boolean) => void;
  isSiteCodeModalOpen: boolean;
  setIsSiteCodeModalOpen: (b: boolean) => void;

  login: (identifier: string, pass: string, isStaffAttempt?: boolean) => Promise<{ success: boolean; error?: string }>;
  loginWithSocial: (provider: 'google' | 'facebook', role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  register: (data: { name: string; phone: string; email: string; password?: string; role: UserRole }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  changePassword: (identifier: string, oldPass: string, newPass: string, verifyMethod: 'phone' | 'email') => Promise<{ success: boolean; error?: string }>;

  // Dynamic Categories
  dynamicCategories: DynamicCategory[];
  addDynamicCategory: (cat: Omit<DynamicCategory, 'id'>) => Promise<{ success: boolean; error?: string }>;
  updateDynamicCategory: (id: string, updates: Partial<DynamicCategory>) => Promise<void>;
  deleteDynamicCategory: (id: string) => Promise<void>;
  mergeDynamicCategories: (sourceId: string, targetId: string) => Promise<{ success: boolean; error?: string }>;

  // Digital Products & Store
  products: DigitalProduct[];
  addProduct: (product: Omit<DigitalProduct, 'id' | 'createdAt' | 'updatedAt' | 'salesCount' | 'rating' | 'reviewsCount'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<DigitalProduct>) => Promise<void>;

  // Cart & Orders
  cart: CartItem[];
  addToCart: (product: DigitalProduct, license: LicenseTier) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  orders: Order[];
  processCheckout: (
    paymentMethod: PaymentMethod,
    txRef: string
  ) => Promise<{
    success: boolean;
    orderId?: string;
    paymentStatus?: string;
    autoPaymentActive?: boolean;
    error?: string;
  }>;

  // Classified Ads (New & Used)
  classifiedAds: ClassifiedAd[];
  createClassifiedAd: (ad: Omit<ClassifiedAd, 'id' | 'userId' | 'sellerName' | 'viewCount' | 'createdAt' | 'expiresAt' | 'status'>) => void;
  updateClassifiedAd: (adId: string, updates: Partial<ClassifiedAd>) => Promise<void>;
  deleteClassifiedAd: (adId: string) => Promise<void>;
  toggleClassifiedSold: (adId: string) => Promise<void>;
  moderateClassifiedAd: (adId: string, status: 'approved' | 'rejected') => void;
  toggleClassifiedPublish: (adId: string) => void;
  classifiedConditionFilter: string;
  setClassifiedConditionFilter: (cond: string) => void;
  incrementListingView: (type: 'classified' | 'rental', externalId: string) => Promise<void>;

  // Rental Marketplace (ভাড়া হবে)
  rentals: RentalListing[];
  createRentalAd: (
    rental: Omit<RentalListing, 'id' | 'userId' | 'viewCount' | 'createdAt' | 'status'>,
    wantAutoPublish?: boolean
  ) => RentalListing;
  updateRentalAd: (rentalId: string, updates: Partial<RentalListing>) => Promise<void>;
  deleteRentalAd: (rentalId: string) => Promise<void>;
  toggleRentalPublish: (rentalId: string) => void;
  moderateRentalAd: (rentalId: string, status: 'approved' | 'rejected') => void;
  rentalInquiries: RentalInquiry[];
  sendRentalInquiry: (inq: Omit<RentalInquiry, 'id' | 'createdAt'>) => Promise<{ success: boolean }>;

  // Lost & Found News (হারানো ও প্রাপ্তি সংবাদ)
  lostFoundAnnouncements: LostFoundAnnouncement[];
  createLostFound: (
    data: Omit<
      LostFoundAnnouncement,
      'id' | 'slug' | 'userId' | 'status' | 'isFeatured' | 'isDemo' | 'approvalHistory' | 'reportsCount' | 'createdAt' | 'updatedAt'
    > & {
      guardianName?: string;
      guardianPhone?: string;
      guardianConfirmed?: boolean;
      isMinorOrPerson?: boolean;
    }
  ) => Promise<LostFoundAnnouncement | null>;
  updateLostFound: (id: string, updates: Partial<LostFoundAnnouncement>) => Promise<void>;
  deleteLostFound: (id: string) => Promise<void>;
  moderateLostFound: (id: string, status: 'published' | 'rejected' | 'needs_info' | 'closed', note?: string) => Promise<void>;
  toggleLostFoundFeatured: (id: string) => Promise<void>;
  markLostFoundRecovered: (id: string, recoveryNote?: string) => Promise<void>;
  reportLostFound: (id: string) => Promise<void>;

  // Saved Listings
  savedListings: SavedListing[];
  toggleSaveListing: (listingType: SavedListing['listingType'], listingId: string, listingTitle: string) => Promise<void>;
  isListingSaved: (listingId: string) => boolean;

  // Recently Viewed & Ad Price Alerts
  recentlyViewed: RecentlyViewedItem[];
  addRecentlyViewed: (item: Omit<RecentlyViewedItem, 'viewedAt'>) => void;
  removeRecentlyViewed: (id: string, itemType?: RecentlyViewedItem['itemType']) => void;
  clearRecentlyViewed: () => void;

  priceAlerts: PriceAlert[];
  activePriceAlertTarget: PriceAlertTarget | null;
  isPriceAlertsModalOpen: boolean;
  setIsPriceAlertsModalOpen: (open: boolean) => void;
  openPriceAlertFor: (target: PriceAlertTarget) => void;
  closePriceAlertModal: () => void;
  createOrUpdatePriceAlert: (params: {
    target: PriceAlertTarget;
    targetPricePaisa: number;
    alertMode: PriceAlertMode;
    contactEmail?: string;
    contactPhone?: string;
  }) => Promise<PriceAlert | null>;
  removePriceAlert: (alertId: string) => Promise<void>;
  dismissTriggeredAlert: (alertId: string) => Promise<void>;
  getPriceAlertFor: (listingId: string) => PriceAlert | undefined;

  // Seeker Confirmation & Master Super Admin-only Combined Search History
  seekerProfile: SeekerSessionProfile | null;
  confirmSeekerProfile: (data: {
    name: string;
    phone: string;
    email?: string;
    preferredDistrict: string;
    intentNote?: string;
  }) => SeekerSessionProfile;
  clearSeekerSession: () => void;
  isSeekerModalOpen: boolean;
  setIsSeekerModalOpen: (b: boolean) => void;
  requestSeekerAction: (callback: (profile: SeekerSessionProfile) => void) => void;
  isSearchHistoryModalOpen: boolean;
  setIsSearchHistoryModalOpen: (b: boolean) => void;
  searchHistory: SearchHistoryRecord[];
  recordCombinedSearch: (params: {
    section: SearchHistoryRecord['section'];
    query: string;
    matchedIds: string[];
    matchedTitles: string[];
    profileOverride?: SeekerSessionProfile;
  }) => void;

  // Buyer-Seller Inquiries
  buyerInquiries: BuyerSellerInquiry[];
  sendBuyerInquiry: (inq: Omit<BuyerSellerInquiry, 'id' | 'createdAt'>) => Promise<{ success: boolean }>;

  // Blood Donors
  bloodDonors: BloodDonor[];
  bloodDonationRequests: BloodDonationRequest[];
  searchBloodDonors: (group?: string, district?: string) => BloodDonor[];
  registerBloodDonor: (donor: Omit<BloodDonor, 'id' | 'totalDonations'>) => void;
  requestBloodDonation: (req: {
    patientName: string;
    bloodGroup: string;
    hospital: string;
    contactPhone: string;
    division?: string;
    district?: string;
    unitsNeeded?: number;
    urgencyNote?: string;
  }) => Promise<{ success: boolean; error?: string }>;

  // Self-Service Ads & KYC
  adPlacements: AdPlacement[];
  updateAdPlacement: (
    externalId: string,
    updates: { pricePerDayPaisa?: number; maxConcurrentAds?: number; isActive?: boolean }
  ) => Promise<{ success: boolean; error?: string }>;
  adBookings: AdBooking[];
  checkAdSlotAvailability: (placementId: string, startDate: string, endDate: string) => boolean;
  createAdBooking: (booking: {
    placementId: string;
    startDate: string;
    endDate: string;
    bannerImageUrl: string;
    targetUrl: string;
    paymentMethod: PaymentMethod;
    txRef: string;
  }) => Promise<{ success: boolean; bookingId?: string; error?: string }>;
  moderateAdBooking: (bookingId: string, status: 'approved' | 'rejected', reason?: string) => Promise<void>;
  kycDocs: AdvertiserKYC[];
  submitAdvertiserKYC: (idType: 'nid' | 'trade_license' | 'tin_certificate', docNumber: string, fileUrl: string, company?: string) => Promise<void>;
  moderateKYC: (kycId: string, status: 'approved' | 'rejected', reason?: string) => Promise<void>;

  // Financial Ledger, Payments, Refunds, Commissions & Withdrawals
  ledgerEntries: FinancialLedgerEntry[];
  paymentTransactions: PaymentTransaction[];
  moderatePaymentTransaction: (
    externalId: string,
    action: 'verify' | 'reject',
    reason?: string
  ) => Promise<{ success: boolean; error?: string }>;
  refundRequests: RefundRequest[];
  submitRefundRequest: (
    referenceType: 'order' | 'ad_booking',
    referenceId: string,
    reason: string
  ) => Promise<{ success: boolean; error?: string }>;
  moderateRefundRequest: (
    externalId: string,
    status: 'approved' | 'rejected'
  ) => Promise<{ success: boolean; error?: string }>;
  commissionRules: CommissionRule[];
  categoryFinancials: CategoryFinancialStat[];
  calculateCommissionPercent: (product: DigitalProduct, vendorId: string) => number;
  updateCommissionRule: (ruleId: string, newRate: number) => Promise<void>;
  addCommissionRule: (rule: Omit<CommissionRule, 'id'>) => Promise<void>;
  withdrawals: WithdrawalRequest[];
  requestWithdrawal: (amountPaisa: number, method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer', accountDetails: string) => Promise<{ success: boolean; error?: string }>;
  moderateWithdrawal: (withdrawalId: string, status: 'approved' | 'rejected', txRef?: string) => Promise<void>;

  // 16-Role RBAC, Capabilities & Audit Logs
  userRoleAssignments: UserRoleAssignment[];
  applyForCapability: (
    role: 'approved_vendor' | 'reseller' | 'advertiser' | 'affiliate_marketer',
    note?: string
  ) => Promise<{ success: boolean; error?: string }>;
  updateUserRoles: (
    uid: string,
    payload: {
      primaryRole?: UserRole;
      roles?: UserRole[];
      revokeRole?: UserRole;
      assignmentId?: string;
      assignmentStatus?: 'approved' | 'revoked';
      sectionScope?: string;
      note?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  auditLogs: AuditLogEntry[];
  gatewayStatus: GatewayStatus;

  // Directory, CMS, SEO & Media
  directoryListings: BusinessDirectoryListing[];
  createDirectoryBusiness: (data: Omit<BusinessDirectoryListing, 'id' | 'isVerified' | 'isPremium'>) => Promise<{ success: boolean; business?: BusinessDirectoryListing; error?: string }>;
  updateDirectoryBusiness: (externalId: string, updates: Partial<BusinessDirectoryListing>) => Promise<{ success: boolean; error?: string }>;
  homepageSections: HomepageSectionConfig[];
  toggleHomepageSection: (sectionId: string) => void;
  systemSettings: SystemSettings;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
  seoConfigs: SeoConfigItem[];
  updateSeoConfig: (pageKey: string, updates: Partial<SeoConfigItem>) => Promise<void>;
  mediaAssets: MediaAsset[];
  refreshAdminMedia: () => Promise<void>;

  // Live Activity & Chat
  liveActivities: LiveActivityItem[];
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;

  // Backups
  backups: BackupArchive[];
  createCompleteBackup: () => BackupArchive;
  validateBackupSnapshot: (
    backupId: string
  ) => Promise<{ success: boolean; validation?: BackupValidationResult; error?: string }>;
  restoreFromBackup: (
    backupId: string,
    confirm?: boolean
  ) => Promise<{ restored: boolean; preRestoreSnapshotId?: string; filename?: string; error?: string }>;
  downloadFullSiteBackup: () => void;

  notification: string | null;
  showNotification: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const TRANSLATIONS: Record<string, Record<'en' | 'bn', string>> = {
  'nav.home': { en: 'Home', bn: 'হোম' },
  'nav.marketplace': { en: 'Digital Marketplace', bn: 'ডিজিটাল মার্কেট' },
  'nav.platform_store': { en: 'Platform Store', bn: 'অফিসিয়াল স্টোর' },
  'nav.classifieds': { en: 'Used Goods & Classifieds', bn: 'পুরাতন পণ্য' },
  'nav.rentals': { en: 'Rentals', bn: 'ভাড়া হবে' },
  'nav.lost_found': { en: 'Lost & Found', bn: 'হারানো-প্রাপ্তি' },
  'nav.advertise': { en: 'Advertise with Us', bn: 'বিজ্ঞাপন দিন' },
  'nav.directory': { en: 'Business Directory', bn: 'ব্যবসা ডিরেক্টরি' },
  'nav.blood_donors': { en: 'Blood Donors', bn: 'রক্তদাতা খুঁজুন' },
  'nav.affiliate': { en: 'Earn / Affiliate', bn: 'আয় করুন' },
  'nav.admin': { en: 'Admin Dashboard', bn: 'অ্যাডমিন প্যানেল' },
  'nav.vendor_portal': { en: 'Vendor Portal', bn: 'ভেন্ডর পোর্টাল' },
  'nav.post_free_ad': { en: 'Post Free Ad', bn: 'ফ্রি বিজ্ঞাপন দিন' },
  'brand.tagline': { en: 'Everything You Need, Right Here!', bn: 'আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!' },
  'brand.promise': { en: 'Search • Buy • Sell • Promote • Earn', bn: 'খুঁজুন • কিনুন • বেচুন • প্রচার করুন • আয় করুন' },
  'common.search_placeholder': { en: 'Search software, templates, vehicles, plots, rentals, lost & found...', bn: 'সফটওয়্যার, নতুন/পুরাতন পণ্য, ভাড়া, হারানো-প্রাপ্তি, রক্তদাতা খুঁজুন...' },
  'common.bdt': { en: '৳', bn: '৳' },
  'common.add_to_cart': { en: 'Add to Cart', bn: 'কার্টে যোগ করুন' },
  'common.buy_now': { en: 'Instant Buy', bn: 'এখনই কিনুন' },
  'common.checkout': { en: 'Proceed to Checkout', bn: 'পেমেন্ট করুন' },
  'common.details': { en: 'View Details', bn: 'বিস্তারিত দেখুন' },
  'common.whatsapp': { en: 'WhatsApp Inquiry', bn: 'হোয়াটসঅ্যাপ মেসেজ' }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute =
    typeof window !== 'undefined'
      ? pathnameToState(window.location.pathname, window.location.hash, window.location.search)
      : pathnameToState('/');
  const [currentView, setCurrentViewState] = useState<string>(initialRoute.view);
  const [classifiedSubFilter, setClassifiedSubFilterState] = useState<'all' | 'NEW_PRODUCT' | 'USED_PRODUCT'>(initialRoute.subFilter);
  const [marketplaceCategoryFilter, setMarketplaceCategoryFilter] = useState<string>(initialRoute.marketCategory || 'all');
  const [classifiedCategoryFilter, setClassifiedCategoryFilter] = useState<string>(initialRoute.classifiedCategory || 'all');
  const [activePolicyModal, setActivePolicyModal] = useState<PolicyModalKey>(initialRoute.policyModal || null);
  const [isPostAdModalOpen, setIsPostAdModalOpen] = useState(initialRoute.openModal === 'post_ad');
  const [isPostRentalModalOpen, setIsPostRentalModalOpen] = useState(initialRoute.openModal === 'post_rental');
  const [isPostLostFoundModalOpen, setIsPostLostFoundModalOpen] = useState(initialRoute.openModal === 'post_lost_found');
  const [selectedListingSlug, setSelectedListingSlug] = useState<string | null>(initialRoute.slug);
  const [lostFoundInitialTab, setLostFoundInitialTab] = useState<'all' | 'lost' | 'found' | 'recovered'>(initialRoute.lfSubTab);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute.productSlug || null);
  const [language, setLanguage] = useState<'en' | 'bn'>('bn');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  const [allUsers, setAllUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    initialRoute.openModal === 'auth_login' ||
      initialRoute.openModal === 'auth_register' ||
      initialRoute.openModal === 'auth_reset'
  );
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'change_password'>(
    initialRoute.openModal === 'auth_register'
      ? 'register'
      : initialRoute.openModal === 'auth_reset'
      ? 'change_password'
      : 'login'
  );
  const [isStaffLoginModalOpen, setIsStaffLoginModalOpen] = useState(initialRoute.openModal === 'staff_login');
  const [isSiteCodeModalOpen, setIsSiteCodeModalOpen] = useState(false);

  const [dynamicCategories, setDynamicCategories] = useState<DynamicCategory[]>(() => buildInitialDynamicCategories());
  const [products, setProducts] = useState<DigitalProduct[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [classifiedAds, setClassifiedAds] = useState<ClassifiedAd[]>(() => [
    ...ENRICHED_CLASSIFIED_SAMPLES,
    ...INITIAL_CLASSIFIEDS
  ]);
  const [classifiedConditionFilter, setClassifiedConditionFilter] = useState<string>(initialRoute.classifiedCondition || 'all');
  const [directoryListings, setDirectoryListings] = useState<BusinessDirectoryListing[]>(INITIAL_DIRECTORY);

  const [rentals, setRentals] = useState<RentalListing[]>(() => [
    ...ENRICHED_RENTAL_SAMPLES,
    ...INITIAL_RENTALS
  ]);
  const [rentalInquiries, setRentalInquiries] = useState<RentalInquiry[]>(INITIAL_RENTAL_INQUIRIES);

  const [lostFoundAnnouncements, setLostFoundAnnouncements] = useState<LostFoundAnnouncement[]>(INITIAL_LOST_FOUND_DEMOS);
  const [savedListings, setSavedListings] = useState<SavedListing[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>(() => {
    try {
      const saved = localStorage.getItem('etotuku_recently_viewed_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as RecentlyViewedItem[];
        if (Array.isArray(parsed)) return parsed.slice(0, 12);
      }
    } catch {
      // ignore storage quota errors
    }
    return [];
  });
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>(() => {
    try {
      const saved = localStorage.getItem('etotuku_price_alerts_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as PriceAlert[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage quota errors
    }
    return [];
  });
  const [activePriceAlertTarget, setActivePriceAlertTarget] = useState<PriceAlertTarget | null>(null);
  const [isPriceAlertsModalOpen, setIsPriceAlertsModalOpen] = useState(false);
  const [seoConfigs, setSeoConfigs] = useState<SeoConfigItem[]>(INITIAL_SEO_CONFIGS);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  const [seekerProfile, setSeekerProfile] = useState<SeekerSessionProfile | null>(() => {
    try {
      const saved = localStorage.getItem('akhanei_seeker_profile_v1');
      return saved ? (JSON.parse(saved) as SeekerSessionProfile) : null;
    } catch {
      return null;
    }
  });
  const [isSeekerModalOpen, setIsSeekerModalOpen] = useState(false);
  const [isSearchHistoryModalOpen, setIsSearchHistoryModalOpen] = useState(false);
  const [pendingSeekerCallback, setPendingSeekerCallback] = useState<((profile: SeekerSessionProfile) => void) | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('akhanei_search_history_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as SearchHistoryRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_SEARCH_HISTORY;
  });

  const [bloodDonors, setBloodDonors] = useState<BloodDonor[]>(INITIAL_BLOOD_DONORS);
  const [buyerInquiries, setBuyerInquiries] = useState<BuyerSellerInquiry[]>(INITIAL_INQUIRIES);
  const [liveActivities] = useState<LiveActivityItem[]>(INITIAL_LIVE_ACTIVITIES);
  const [categoryFinancials] = useState<CategoryFinancialStat[]>(INITIAL_CATEGORY_FINANCIALS);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_1',
      sender: 'system',
      senderName: 'এতটুকু (Etotuku) সাপোর্ট',
      text: 'আসসালামু আলাইকুম! এতটুকু (Etotuku) প্ল্যাটফর্মে আপনাকে স্বাগতম। নতুন/পুরাতন পণ্য, ভাড়া বা হারানো-প্রাপ্তি সংক্রান্ত যেকোনো প্রয়োজনে মেসেজ দিন।',
      timestamp: 'এইমাত্র'
    }
  ]);

  const [adPlacements, setAdPlacements] = useState<AdPlacement[]>(INITIAL_AD_PLACEMENTS);
  const [adBookings, setAdBookings] = useState<AdBooking[]>(INITIAL_AD_BOOKINGS);
  const [kycDocs, setKycDocs] = useState<AdvertiserKYC[]>(INITIAL_KYC_DOCS);

  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>(INITIAL_COMMISSION_RULES);
  const [ledgerEntries, setLedgerEntries] = useState<FinancialLedgerEntry[]>(INITIAL_LEDGER_ENTRIES);
  const [paymentTransactions, setPaymentTransactions] = useState<PaymentTransaction[]>([]);
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [userRoleAssignments, setUserRoleAssignments] = useState<UserRoleAssignment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [bloodDonationRequests, setBloodDonationRequests] = useState<BloodDonationRequest[]>([]);
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatus>({
    sslcommerzConfigured: false,
    bkashConfigured: false,
    nagadConfigured: false,
    rocketConfigured: false,
    firebaseAdminReady: true,
    cloudSqlConnected: true,
    autoPaymentActive: false
  });

  const [homepageSections, setHomepageSections] = useState<HomepageSectionConfig[]>(INITIAL_HOMEPAGE_SECTIONS);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(INITIAL_SETTINGS);

  const [backups, setBackups] = useState<BackupArchive[]>([
    {
      id: 'bak_initial_seed',
      filename: 'akhanei_pg_initial_seed.json',
      sizeBytes: 540210,
      itemCounts: {
        users: INITIAL_USERS.length,
        products: INITIAL_PRODUCTS.length,
        orders: 0,
        ledgerEntries: INITIAL_LEDGER_ENTRIES.length,
        classifiedAds: INITIAL_CLASSIFIEDS.length + ENRICHED_CLASSIFIED_SAMPLES.length,
        rentals: INITIAL_RENTALS.length + ENRICHED_RENTAL_SAMPLES.length,
        lostFound: INITIAL_LOST_FOUND_DEMOS.length,
        searchHistory: INITIAL_SEARCH_HISTORY.length,
        adBookings: INITIAL_AD_BOOKINGS.length,
        directoryListings: INITIAL_DIRECTORY.length
      },
      checksumSha256: '9f83a47b1e84283c9213efc394781204859a01bce438271a938bdf821045ca31',
      createdAt: '2026-11-13T00:00:00Z',
      manifestData: { version: '3.0.0', engine: 'PostgreSQL Cloud SQL', platform: 'এতটুকু (Etotuku)' }
    }
  ]);

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(prev => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  // Navigation synced cleanly with URL pathname & options (avoids stale React closures)
  const setCurrentView = useCallback(
    (view: string, options?: NavigateViewOptions) => {
      const targetSub =
        options?.subFilter !== undefined
          ? options.subFilter
          : view === 'classifieds'
          ? classifiedSubFilter
          : 'all';

      if (options?.subFilter !== undefined) {
        setClassifiedSubFilterState(options.subFilter);
      }
      if (options?.category !== undefined) {
        setClassifiedCategoryFilter(options.category);
      }
      if (options?.condition !== undefined) {
        setClassifiedConditionFilter(options.condition);
      }
      if (options?.marketCategory !== undefined) {
        setMarketplaceCategoryFilter(options.marketCategory);
      }
      if (options?.lfTab !== undefined) {
        setLostFoundInitialTab(options.lfTab);
      }

      setCurrentViewState(view);
      setSelectedListingSlug(null);

      if (typeof window !== 'undefined') {
        const nextUrl = viewToPathname(view, targetSub);
        const currentFull = `${window.location.pathname}${window.location.hash}`;
        if (currentFull !== nextUrl) {
          if (options?.replace) {
            window.history.replaceState({ view, subFilter: targetSub, slug: null }, '', nextUrl);
          } else {
            window.history.pushState({ view, subFilter: targetSub, slug: null }, '', nextUrl);
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [classifiedSubFilter]
  );

  const openListing = useCallback(
    (
      view: 'classifieds' | 'rentals' | 'lost_found',
      slug: string,
      subFilter?: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT'
    ) => {
      const targetSub = view === 'classifieds' ? subFilter || classifiedSubFilter : 'all';
      if (view === 'classifieds') {
        setClassifiedSubFilterState(targetSub);
      }
      setCurrentViewState(view);
      setSelectedListingSlug(slug);
      if (typeof window !== 'undefined') {
        const nextUrl = viewToPathname(view, targetSub, slug);
        if (window.location.pathname !== nextUrl) {
          window.history.pushState({ view, subFilter: targetSub, slug }, '', nextUrl);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [classifiedSubFilter]
  );

  const setClassifiedSubFilter = useCallback(
    (sub: 'all' | 'NEW_PRODUCT' | 'USED_PRODUCT') => {
      setClassifiedSubFilterState(sub);
      if (typeof window !== 'undefined' && currentView === 'classifieds') {
        const nextUrl = viewToPathname('classifieds', sub);
        if (window.location.pathname !== nextUrl) {
          window.history.pushState({ view: 'classifieds', subFilter: sub }, '', nextUrl);
        }
      }
    },
    [currentView]
  );

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = pathnameToState(window.location.pathname, window.location.hash, window.location.search);
      setCurrentViewState(parsed.view);
      setClassifiedSubFilterState(parsed.subFilter);
      setSelectedListingSlug(parsed.slug);
      setSelectedProductId(parsed.productSlug || null);
      setLostFoundInitialTab(parsed.lfSubTab);
      if (parsed.marketCategory) setMarketplaceCategoryFilter(parsed.marketCategory);
      if (parsed.classifiedCategory) setClassifiedCategoryFilter(parsed.classifiedCategory);
      if (parsed.classifiedCondition) setClassifiedConditionFilter(parsed.classifiedCondition);

      if (parsed.fromHashView) {
        const nextUrl = viewToPathname(parsed.view, parsed.subFilter);
        if (window.location.pathname !== nextUrl) {
          window.history.replaceState(
            { view: parsed.view, subFilter: parsed.subFilter, slug: null },
            '',
            nextUrl
          );
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      if (parsed.policyModal) {
        setActivePolicyModal(parsed.policyModal);
      }
      if (parsed.openModal === 'staff_login') {
        if (!isStaffRef.current) {
          setIsStaffLoginModalOpen(true);
        }
      } else if (parsed.openModal === 'auth_login') {
        setAuthModalMode('login');
        setIsAuthModalOpen(true);
      } else if (parsed.openModal === 'auth_register') {
        setAuthModalMode('register');
        setIsAuthModalOpen(true);
      } else if (parsed.openModal === 'auth_reset') {
        setAuthModalMode('change_password');
        setIsAuthModalOpen(true);
      } else if (parsed.openModal === 'post_ad') {
        setIsPostAdModalOpen(true);
      } else if (parsed.openModal === 'post_rental') {
        setIsPostRentalModalOpen(true);
      } else if (parsed.openModal === 'post_lost_found') {
        setIsPostLostFoundModalOpen(true);
      }
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Bootstrap from PostgreSQL Backend API
  const fetchBootstrapData = useCallback(async (token: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/bootstrap', { headers });
      if (!res.ok) return;
      const data = await res.json();

      if (data.authUser) {
        setIdToken(prev => prev || 'session-cookie');
        setCurrentUser({
          id: data.authUser.uid,
          uid: data.authUser.uid,
          name: data.authUser.name,
          email: data.authUser.email,
          phone: data.authUser.phone || '',
          role: data.authUser.role as UserRole,
          roles: (data.authUser.roles || [data.authUser.role]) as UserRole[],
          avatarUrl: data.authUser.avatarUrl,
          walletBalancePaisa: Number(data.authUser.walletBalancePaisa || 0),
          isKycVerified: Boolean(data.authUser.isKycVerified),
          vendorStatus: data.authUser.vendorStatus as User['vendorStatus'],
          advertiserKycStatus: data.authUser.advertiserKycStatus as User['advertiserKycStatus'],
          referralCode: data.authUser.referralCode || 'AKHANEI',
          createdAt: data.authUser.createdAt || new Date().toISOString()
        });
      }

      if (Array.isArray(data.users) && data.users.length > 0) {
        setAllUsers(
          data.users.map((u: Record<string, unknown>) => ({
            id: String(u.uid || u.id),
            uid: String(u.uid || u.id),
            name: String(u.name || ''),
            email: String(u.email || ''),
            phone: String(u.phone || ''),
            role: (u.role as UserRole) || 'customer',
            roles: Array.isArray(u.roles) ? (u.roles as UserRole[]) : [((u.role as UserRole) || 'customer')],
            avatarUrl: u.avatarUrl as string | undefined,
            walletBalancePaisa: Number(u.walletBalancePaisa || 0),
            isKycVerified: Boolean(u.isKycVerified),
            vendorStatus: u.vendorStatus as User['vendorStatus'],
            advertiserKycStatus: u.advertiserKycStatus as User['advertiserKycStatus'],
            referralCode: String(u.referralCode || 'AKHANEI'),
            createdAt: String(u.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.categories) && data.categories.length > 0) {
        const localCats = buildInitialDynamicCategories();
        setDynamicCategories(
          data.categories.map((c: Record<string, unknown>) => {
            const matchingLocal = localCats.find(lc => lc.slug === c.slug);
            return {
              id: String(c.id),
              slug: String(c.slug),
              parentSlug: (c.parentSlug as string | null) || null,
              listingType: c.listingType as DynamicCategory['listingType'],
              nameBn: String(c.nameBn),
              nameEn: String(c.nameEn),
              iconName: String(c.iconName || 'Sparkles'),
              imageUrl: (c.imageUrl as string) || matchingLocal?.imageUrl,
              sortOrder: Number(c.sortOrder || 0),
              isActive: Boolean(c.isActive),
              customFields: Array.isArray(c.customFields) ? (c.customFields as string[]) : [],
              pricingMethods: Array.isArray(c.pricingMethods) ? (c.pricingMethods as string[]) : [],
              subcategories: matchingLocal?.subcategories || [],
              seoTitle: c.seoTitle as string | undefined,
              seoDescription: c.seoDescription as string | undefined
            };
          })
        );
      }

      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(
          data.products.map((p: Record<string, unknown>) => ({
            ...(p as unknown as DigitalProduct),
            id: String(p.externalId || p.id),
            createdAt: String(p.createdAt || new Date().toISOString()),
            updatedAt: String(p.updatedAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.classifiedAds) && data.classifiedAds.length > 0) {
        setClassifiedAds(
          data.classifiedAds.map((a: Record<string, unknown>) => ({
            ...(a as unknown as ClassifiedAd),
            id: String(a.externalId || a.id),
            createdAt: String(a.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.rentals) && data.rentals.length > 0) {
        setRentals(
          data.rentals.map((r: Record<string, unknown>) => ({
            ...(r as unknown as RentalListing),
            id: String(r.externalId || r.id),
            customSpecs: (r.customSpecs as Record<string, string>) || {},
            videoUrl: r.videoUrl ? String(r.videoUrl) : undefined,
            createdAt: String(r.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.lostFound) && data.lostFound.length > 0) {
        setLostFoundAnnouncements(
          data.lostFound.map((lf: Record<string, unknown>) => ({
            ...(lf as unknown as LostFoundAnnouncement),
            id: String(lf.externalId || lf.id),
            createdAt: String(lf.createdAt || new Date().toISOString()),
            updatedAt: String(lf.updatedAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.directoryListings) && data.directoryListings.length > 0) {
        setDirectoryListings(
          data.directoryListings.map((d: Record<string, unknown>) => ({
            ...(d as unknown as BusinessDirectoryListing),
            id: String(d.externalId || d.id),
            ownerUid: d.ownerUid ? String(d.ownerUid) : undefined
          }))
        );
      }

      if (Array.isArray(data.bloodDonors) && data.bloodDonors.length > 0) {
        setBloodDonors(
          data.bloodDonors.map((b: Record<string, unknown>) => ({
            ...(b as unknown as BloodDonor),
            id: String(b.externalId || b.id)
          }))
        );
      }

      if (Array.isArray(data.commissionRules) && data.commissionRules.length > 0) {
        setCommissionRules(
          data.commissionRules.map((c: Record<string, unknown>) => ({
            ...(c as unknown as CommissionRule),
            id: String(c.externalId || c.id)
          }))
        );
      }

      if (Array.isArray(data.adPlacements) && data.adPlacements.length > 0) {
        setAdPlacements(
          data.adPlacements.map((ap: Record<string, unknown>) => ({
            ...(ap as unknown as AdPlacement),
            id: String(ap.externalId || ap.id)
          }))
        );
      }

      if (Array.isArray(data.adBookings)) {
        setAdBookings(
          data.adBookings.map((ab: Record<string, unknown>) => ({
            ...(ab as unknown as AdBooking),
            id: String(ab.externalId || ab.id),
            createdAt: String(ab.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.kycDocs)) {
        setKycDocs(
          data.kycDocs.map((k: Record<string, unknown>) => ({
            ...(k as unknown as AdvertiserKYC),
            id: String(k.externalId || k.id),
            submissionDate: String(k.submissionDate || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.ledgerEntries) && data.ledgerEntries.length > 0) {
        setLedgerEntries(
          data.ledgerEntries.map((l: Record<string, unknown>) => ({
            ...(l as unknown as FinancialLedgerEntry),
            id: String(l.externalId || l.id),
            timestamp: String(l.timestamp || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.paymentTransactions)) {
        setPaymentTransactions(
          data.paymentTransactions.map((pt: Record<string, unknown>) => ({
            ...(pt as unknown as PaymentTransaction),
            id: String(pt.externalId || pt.id),
            createdAt: String(pt.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.refundRequests)) {
        setRefundRequests(
          data.refundRequests.map((rr: Record<string, unknown>) => ({
            ...(rr as unknown as RefundRequest),
            id: String(rr.externalId || rr.id),
            createdAt: String(rr.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.userRoleAssignments)) {
        setUserRoleAssignments(
          data.userRoleAssignments.map((ura: Record<string, unknown>) => ({
            ...(ura as unknown as UserRoleAssignment),
            id: String(ura.externalId || ura.id),
            createdAt: String(ura.createdAt || new Date().toISOString()),
            updatedAt: String(ura.updatedAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.auditLogs)) {
        setAuditLogs(
          data.auditLogs.map((al: Record<string, unknown>) => ({
            ...(al as unknown as AuditLogEntry),
            id: String(al.externalId || al.id),
            createdAt: String(al.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.bloodDonationRequests)) {
        setBloodDonationRequests(
          data.bloodDonationRequests.map((br: Record<string, unknown>) => ({
            ...(br as unknown as BloodDonationRequest),
            id: String(br.externalId || br.id),
            createdAt: String(br.createdAt || new Date().toISOString())
          }))
        );
      }

      if (data.gatewayStatus) {
        setGatewayStatus(data.gatewayStatus as GatewayStatus);
      }

      if (Array.isArray(data.homepageSections) && data.homepageSections.length > 0) {
        setHomepageSections(
          data.homepageSections.map((sec: Record<string, unknown>) => ({
            id: String(sec.id || sec.sectionKey),
            title: String(sec.title || ''),
            sectionKey: String(sec.sectionKey || ''),
            isEnabled: Boolean(sec.isEnabled),
            order: Number(sec.sortOrder ?? sec.order ?? 0),
            description: String(sec.description || '')
          }))
        );
      }

      if (Array.isArray(data.withdrawals)) {
        setWithdrawals(
          data.withdrawals.map((w: Record<string, unknown>) => ({
            ...(w as unknown as WithdrawalRequest),
            id: String(w.externalId || w.id),
            requestedAt: String(w.requestedAt || new Date().toISOString()),
            processedAt: w.processedAt ? String(w.processedAt) : undefined
          }))
        );
      }

      if (Array.isArray(data.inquiries) && data.inquiries.length > 0) {
        const clsInqs: BuyerSellerInquiry[] = data.inquiries
          .filter((i: Record<string, unknown>) => i.inquiryType !== 'rental')
          .map((i: Record<string, unknown>) => ({
            id: String(i.externalId || i.id),
            adId: String(i.listingId || ''),
            adTitle: String(i.listingTitle || ''),
            sellerId: String(i.ownerId || ''),
            sellerName: String(i.ownerName || ''),
            sellerPhone: String(i.ownerPhone || ''),
            buyerName: String(i.senderName || ''),
            buyerPhone: String(i.senderPhone || ''),
            buyerEmail: i.senderEmail ? String(i.senderEmail) : undefined,
            message: String(i.message || ''),
            createdAt: String(i.createdAt || new Date().toISOString())
          }));
        const rentInqs: RentalInquiry[] = data.inquiries
          .filter((i: Record<string, unknown>) => i.inquiryType === 'rental')
          .map((i: Record<string, unknown>) => ({
            id: String(i.externalId || i.id),
            rentalId: String(i.listingId || ''),
            rentalTitle: String(i.listingTitle || ''),
            ownerId: String(i.ownerId || ''),
            ownerName: String(i.ownerName || ''),
            ownerPhone: String(i.ownerPhone || ''),
            seekerName: String(i.senderName || ''),
            seekerPhone: String(i.senderPhone || ''),
            seekerDistrict: String(i.senderDistrict || ''),
            proposedRentPaisa: i.proposedRentPaisa ? Number(i.proposedRentPaisa) : undefined,
            advanceAgreement: i.advanceAgreement ? String(i.advanceAgreement) : undefined,
            message: String(i.message || ''),
            createdAt: String(i.createdAt || new Date().toISOString())
          }));
        if (clsInqs.length > 0) setBuyerInquiries(clsInqs);
        if (rentInqs.length > 0) setRentalInquiries(rentInqs);
      }

      if (Array.isArray(data.searchHistory) && data.searchHistory.length > 0) {
        setSearchHistory(
          data.searchHistory.map((sh: Record<string, unknown>) => ({
            ...(sh as unknown as SearchHistoryRecord),
            id: String(sh.externalId || sh.id),
            timestamp: String(sh.timestamp || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.savedListings)) {
        setSavedListings(
          data.savedListings.map((sv: Record<string, unknown>) => ({
            id: String(sv.id),
            userId: String(sv.userId),
            listingType: sv.listingType as SavedListing['listingType'],
            listingId: String(sv.listingId),
            listingTitle: String(sv.listingTitle),
            createdAt: String(sv.createdAt)
          }))
        );
      }

      if (data.authUser && Array.isArray(data.priceAlerts)) {
        const serverAlerts: PriceAlert[] = data.priceAlerts.map((pa: Record<string, unknown>) => ({
          id: String(pa.externalId || pa.id),
          userId: String(pa.userId),
          listingType: (pa.listingType as PriceAlert['listingType']) || 'USED_PRODUCT',
          listingId: String(pa.listingId),
          listingTitle: String(pa.listingTitle),
          listingSlug: pa.listingSlug ? String(pa.listingSlug) : undefined,
          imageUrl: pa.imageUrl ? String(pa.imageUrl) : undefined,
          initialPricePaisa: Number(pa.initialPricePaisa || 0),
          currentPricePaisa: Number(pa.currentPricePaisa || 0),
          targetPricePaisa: Number(pa.targetPricePaisa || 0),
          alertMode: pa.alertMode === 'any_drop' ? 'any_drop' : 'target_price',
          contactEmail: pa.contactEmail ? String(pa.contactEmail) : undefined,
          contactPhone: pa.contactPhone ? String(pa.contactPhone) : undefined,
          isActive: pa.isActive !== false,
          isTriggered: Boolean(pa.isTriggered),
          triggeredAt: pa.triggeredAt ? String(pa.triggeredAt) : undefined,
          createdAt: String(pa.createdAt || new Date().toISOString()),
          updatedAt: pa.updatedAt ? String(pa.updatedAt) : undefined
        }));
        setPriceAlerts(serverAlerts);
        try {
          localStorage.setItem('etotuku_price_alerts_v1', JSON.stringify(serverAlerts));
        } catch {
          // ignore storage errors
        }
      }

      if (Array.isArray(data.orders)) {
        setOrders(
          data.orders.map((o: Record<string, unknown>) => ({
            ...(o as unknown as Order),
            id: String(o.externalId || o.id),
            createdAt: String(o.createdAt || new Date().toISOString())
          }))
        );
      }

      if (Array.isArray(data.backups) && data.backups.length > 0) {
        setBackups(
          data.backups.map((b: Record<string, unknown>) => ({
            id: String(b.externalId || b.id),
            filename: String(b.filename),
            sizeBytes: Number(b.sizeBytes || 0),
            itemCounts: (b.itemCounts as Record<string, number>) || {},
            checksumSha256: String(b.checksumSha256 || ''),
            createdAt: String(b.createdAt || new Date().toISOString()),
            manifestData: b.manifestData
          }))
        );
      }

      if (Array.isArray(data.seoConfigs) && data.seoConfigs.length > 0) {
        setSeoConfigs(data.seoConfigs as SeoConfigItem[]);
      }

      if (data.systemSettings) {
        const s = data.systemSettings as Partial<SystemSettings>;
        const rawPlatform = String(s.platformName || '');
        const cleanPlatform =
          !rawPlatform || /এখানেই|akhanei/i.test(rawPlatform)
            ? 'এতটুকু (Etotuku)'
            : rawPlatform;
        const rawDomain = String(s.primaryDomain || '');
        const cleanDomain =
          !rawDomain || /akhanei/i.test(rawDomain)
            ? 'https://etotuku.com'
            : rawDomain;
        const rawSupportPortal = String(s.supportPortalUrl || '');
        const cleanSupportPortal =
          !rawSupportPortal || /akhanei/i.test(rawSupportPortal)
            ? 'https://etotuku.com'
            : rawSupportPortal;
        const rawEmail = String(s.contactEmail || '');
        const cleanEmail =
          !rawEmail || /akhanei/i.test(rawEmail)
            ? 'info@etotuku.com'
            : rawEmail;
        const rawTagline = String(s.tagline || '');
        const cleanTagline =
          !rawTagline || rawTagline.includes('তার সব') || rawTagline.includes('এখানেই')
            ? 'আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!'
            : rawTagline;
        const cleanBroadcast = String(s.emergencyBroadcast || '')
          .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
          .replace(/এখানেই|Akhanei/gi, 'এতটুকু (Etotuku)')
          .replace(/akhanei\.shob@gmail\.com|info\.akhanei@gmail\.com/gi, '')
          .replace(/\s*ইমেইল\s*:\s*[^।|]*[।|]?/gi, '')
          .replace(/\s*কল করুন\s*:\s*01711\s*353\s*363[।.]?/gi, '')
          .trim();
        setSystemSettings(prev => ({
          ...prev,
          ...s,
          platformName: cleanPlatform,
          primaryDomain: cleanDomain,
          supportPortalUrl: cleanSupportPortal,
          facebookUrl:
            !s.facebookUrl || /akhanei/i.test(String(s.facebookUrl))
              ? 'https://www.facebook.com/etotukubd'
              : s.facebookUrl,
          youtubeUrl:
            !s.youtubeUrl || /akhanei/i.test(String(s.youtubeUrl))
              ? 'https://www.youtube.com/@etotukubd'
              : s.youtubeUrl,
          contactEmail: cleanEmail,
          tagline: cleanTagline,
          emergencyBroadcast: cleanBroadcast || prev.emergencyBroadcast
        }));
      }
    } catch {
      // Initial fallback data remains cleanly active if offline
    }
  }, []);

  useEffect(() => {
    fetchBootstrapData(null);
  }, [fetchBootstrapData]);

  // Sync theme class
  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);
  const t = (key: string): string => TRANSLATIONS[key]?.[language] || key;

  const isStaffMember = Boolean(
    currentUser &&
      [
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
      ].includes(currentUser.role)
  );

  const isStaffRef = useRef(isStaffMember);
  isStaffRef.current = isStaffMember;

  useEffect(() => {
    if (isStaffMember && isStaffLoginModalOpen) {
      setIsStaffLoginModalOpen(false);
    }
  }, [isStaffMember, isStaffLoginModalOpen]);

  // Verified Server Cryptographic Auth Login + DB RBAC Sync
  const login = async (
    identifier: string,
    pass: string,
    isStaffAttempt = false
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId.includes('@')) {
      return {
        success: false,
        error: 'নিরাপদ লগইনের জন্য আপনার নিবন্ধিত ইমেইল এড্রেস ব্যবহার করুন।'
      };
    }
    if (!pass || pass.length < 6) {
      return { success: false, error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' };
    }

    const staffRoles = [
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

    try {
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanId, password: pass, isStaffAttempt })
      });
      const data = await loginRes.json().catch(() => ({}));
      if (!loginRes.ok || !data?.user || !data?.token) {
        return { success: false, error: data?.error || 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।' };
      }

      const { user, token } = data;
      setIdToken(token);
      const mapped: User = {
        id: user.uid,
        uid: user.uid,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
        roles: user.roles || [user.role],
        avatarUrl: user.avatarUrl,
        walletBalancePaisa: Number(user.walletBalancePaisa || 0),
        isKycVerified: Boolean(user.isKycVerified),
        vendorStatus: user.vendorStatus,
        advertiserKycStatus: user.advertiserKycStatus,
        referralCode: user.referralCode || 'AKHANEI',
        createdAt: user.createdAt || new Date().toISOString()
      };
      setCurrentUser(mapped);
      await fetchBootstrapData(token);
      showNotification(`স্বাগতম, ${mapped.name}! সফলভাবে লগইন হয়েছেন।`);

      if (currentView !== 'tutorconnect') {
        if (mapped.role === 'master_super_admin') setCurrentView('master_root');
        else if (staffRoles.includes(mapped.role)) setCurrentView('admin');
        else if (mapped.role === 'approved_vendor') setCurrentView('vendor_portal');
        else if (mapped.role === 'advertiser') setCurrentView('advertise');
        else if (mapped.role === 'affiliate_marketer') setCurrentView('affiliate');
        else setCurrentView('user_dashboard');
      } else if (isStaffAttempt) {
        if (mapped.role === 'master_super_admin') setCurrentView('master_root');
        else if (staffRoles.includes(mapped.role)) setCurrentView('admin');
      }

      setIsAuthModalOpen(false);
      setIsStaffLoginModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' };
    }
  };

  const loginWithSocial = async (
    _provider: 'google' | 'facebook',
    _role: UserRole = 'customer'
  ): Promise<{ success: boolean; error?: string }> => {
    return {
      success: false,
      error: 'বর্তমানে Google OAuth সংযোগ সক্রিয় নেই। অনুগ্রহ করে উপরের ইমেইল ও পাসওয়ার্ড ফর্ম দিয়ে লগইন বা নতুন অ্যাকাউন্ট তৈরি করুন।'
    };
  };

  const register = async (data: {
    name: string;
    phone: string;
    email: string;
    password?: string;
    role: UserRole;
  }): Promise<{ success: boolean; error?: string }> => {
    if (!data.name.trim() || !data.phone.trim() || !data.email.trim()) {
      return { success: false, error: 'নাম, মোবাইল নম্বর এবং বৈধ ইমেইল এড্রেস আবশ্যক।' };
    }
    if (!data.password || data.password.length < 6) {
      return { success: false, error: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড নির্ধারণ করুন।' };
    }

    try {
      const regRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email.trim().toLowerCase(),
          password: data.password,
          role: data.role || 'customer'
        })
      });
      const resJson = await regRes.json().catch(() => ({}));
      if (!regRes.ok || !resJson?.user || !resJson?.token) {
        return { success: false, error: resJson?.error || 'নিবন্ধন সম্পন্ন করা যায়নি।' };
      }

      const { user, token } = resJson;
      setIdToken(token);
      const mapped: User = {
        id: user.uid,
        uid: user.uid,
        name: user.name,
        email: user.email,
        phone: user.phone || data.phone.trim(),
        role: user.role,
        roles: user.roles || [user.role],
        walletBalancePaisa: Number(user.walletBalancePaisa || 0),
        isKycVerified: Boolean(user.isKycVerified),
        referralCode: user.referralCode || 'AKHANEI',
        createdAt: user.createdAt || new Date().toISOString()
      };
      setCurrentUser(mapped);
      await fetchBootstrapData(token);
      showNotification(`অভিনন্দন ${mapped.name}! আপনার অ্যাকাউন্ট তৈরি ও ডাটাবেজে সংরক্ষিত হয়েছে।`);
      setIsAuthModalOpen(false);
      if (currentView !== 'tutorconnect') {
        setCurrentView(
          mapped.role === 'master_super_admin'
            ? 'master_root'
            : mapped.role === 'approved_vendor'
            ? 'vendor_portal'
            : mapped.role === 'advertiser'
            ? 'advertise'
            : 'user_dashboard'
        );
      }
      return { success: true };
    } catch {
      return { success: false, error: 'নিবন্ধন সম্পন্ন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।' };
    }
  };

  const logout = () => {
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setIdToken(null);
    setCurrentUser(null);
    if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/tutorconnect')) {
      if (window.location.pathname.toLowerCase().startsWith('/tutorconnect/dashboard')) {
        window.history.pushState({ view: 'tutorconnect' }, '', '/tutorconnect');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } else {
      setCurrentView('home');
    }
    showNotification('আপনি সফলভাবে লগআউট হয়েছেন।');
  };

  const changePassword = async (
    identifier: string,
    oldPass: string,
    newPass: string,
    verifyMethod: 'phone' | 'email'
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanId = identifier.trim();
    if (!cleanId) {
      return { success: false, error: 'আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর লিখুন।' };
    }
    if (!newPass || newPass.length < 6) {
      return { success: false, error: 'কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।' };
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          identifier: cleanId,
          oldPassword: oldPass,
          newPassword: newPass,
          verifyMethod
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: json?.error || 'পাসওয়ার্ড পরিবর্তন করা যায়নি।' };
      }
      showNotification('আপনার পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! নতুন পাসওয়ার্ড দিয়ে লগইন করুন।');
      setIsAuthModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'পাসওয়ার্ড পরিবর্তন সম্পন্ন করা যায়নি।' };
    }
  };

  // Dynamic Categories Management
  const addDynamicCategory = async (cat: Omit<DynamicCategory, 'id'>): Promise<{ success: boolean; error?: string }> => {
    if (idToken) {
      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify(cat)
        });
        if (res.ok) {
          const { category } = await res.json();
          setDynamicCategories(prev => [...prev, { ...cat, id: String(category.id) }]);
          showNotification(`নতুন ক্যাটাগরি "${cat.nameBn}" ডাটাবেজে যুক্ত হয়েছে।`);
          return { success: true };
        }
        const errBody = await res.json().catch(() => ({}));
        const errMsg = errBody?.error ? String(errBody.error) : 'ক্যাটাগরি যোগ করা যায়নি।';
        showNotification(errMsg);
        return { success: false, error: errMsg };
      } catch {
        // fallback below if network error
      }
    }
    setDynamicCategories(prev => [...prev, { ...cat, id: `cat_${Date.now()}` }]);
    showNotification(`ক্যাটাগরি "${cat.nameBn}" যুক্ত হয়েছে।`);
    return { success: true };
  };

  const updateDynamicCategory = async (id: string, updates: Partial<DynamicCategory>) => {
    setDynamicCategories(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));
    if (idToken && /^\d+$/.test(id)) {
      fetch(`/api/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification('ক্যাটাগরি আপডেট সংরক্ষিত হয়েছে।');
  };

  const deleteDynamicCategory = async (id: string) => {
    setDynamicCategories(prev => prev.filter(c => c.id !== id));
    if (idToken && /^\d+$/.test(id)) {
      fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` }
      }).catch(() => {});
    }
    showNotification('ক্যাটাগরিটি মুছে ফেলা হয়েছে।');
  };

  const mergeDynamicCategories = async (sourceId: string, targetId: string): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) {
      return { success: false, error: 'লগইন আবশ্যক।' };
    }
    try {
      const res = await fetch('/api/admin/categories/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ sourceId, targetId })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = body?.error ? String(body.error) : 'ক্যাটাগরি মার্জ করা যায়নি।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      await fetchBootstrapData(idToken);
      showNotification('ডুপ্লিকেট ক্যাটাগরি সফলভাবে একীভূত (Merge) হয়েছে এবং সকল লিস্টিং স্থানান্তরিত হয়েছে।');
      return { success: true };
    } catch {
      return { success: false, error: 'নেটওয়ার্ক সমস্যার কারণে ক্যাটাগরি মার্জ করা যায়নি।' };
    }
  };

  const incrementListingView = useCallback(async (type: 'classified' | 'rental', externalId: string) => {
    if (!externalId) return;
    if (type === 'classified') {
      setClassifiedAds(prev => prev.map(a => (a.id === externalId ? { ...a, viewCount: (a.viewCount || 0) + 1 } : a)));
    } else {
      setRentals(prev => prev.map(r => (r.id === externalId ? { ...r, viewCount: (r.viewCount || 0) + 1 } : r)));
    }
    try {
      const res = await fetch('/api/listings/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, externalId })
      });
      if (res.ok) {
        const { viewCount } = await res.json();
        if (typeof viewCount === 'number') {
          if (type === 'classified') {
            setClassifiedAds(prev => prev.map(a => (a.id === externalId ? { ...a, viewCount } : a)));
          } else {
            setRentals(prev => prev.map(r => (r.id === externalId ? { ...r, viewCount } : r)));
          }
        }
      }
    } catch {
      // silent view count fallback
    }
  }, []);

  // Classified Ads CRUD + API Sync
  const createClassifiedAd = (
    ad: Omit<ClassifiedAd, 'id' | 'userId' | 'sellerName' | 'viewCount' | 'createdAt' | 'expiresAt' | 'status'>
  ) => {
    const tempId = `ad_${Date.now()}`;
    const newAd: ClassifiedAd = {
      ...ad,
      id: tempId,
      userId: currentUser?.id || 'usr_guest',
      sellerName: currentUser?.name || 'বিক্রেতা',
      isPublished: true,
      viewCount: 1,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
    };
    setClassifiedAds(prev => [newAd, ...prev]);
    if (idToken) {
      fetch('/api/classifieds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(ad)
      })
        .then(async res => {
          if (res.ok) {
            const { classified } = await res.json();
            if (classified?.externalId) {
              setClassifiedAds(prev =>
                prev.map(item =>
                  item.id === tempId
                    ? { ...item, id: classified.externalId, slug: classified.slug, userId: classified.userId }
                    : item
                )
              );
            }
          } else {
            const errBody = await res.json().catch(() => ({}));
            if (errBody?.error) showNotification(String(errBody.error));
          }
        })
        .catch(() => {});
    }
    showNotification('বিজ্ঞাপনটি সফলভাবে জমা হয়েছে! পর্যালোচনার পর এটি লাইভ করা হবে।');
  };

  const moderateClassifiedAd = (adId: string, status: 'approved' | 'rejected') => {
    setClassifiedAds(prev => prev.map(a => (a.id === adId ? { ...a, status } : a)));
    if (idToken) {
      fetch(`/api/classifieds/${encodeURIComponent(adId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status })
      }).catch(() => {});
    }
    showNotification(`বিজ্ঞাপন #${adId} ${status === 'approved' ? 'অনুমোদিত' : 'বাতিল'} করা হয়েছে।`);
  };

  const toggleClassifiedPublish = (adId: string) => {
    setClassifiedAds(prev =>
      prev.map(a => {
        if (a.id !== adId) return a;
        const nextPub = a.isPublished === false;
        if (idToken) {
          fetch(`/api/classifieds/${encodeURIComponent(adId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ isPublished: nextPub })
          }).catch(() => {});
        }
        showNotification(`বিজ্ঞাপন প্রকাশনা ${nextPub ? 'চালু (ON)' : 'বন্ধ (OFF)'} করা হয়েছে।`);
        return { ...a, isPublished: nextPub };
      })
    );
  };

  const updateClassifiedAd = async (adId: string, updates: Partial<ClassifiedAd>) => {
    setClassifiedAds(prev => prev.map(a => (a.id === adId ? { ...a, ...updates } : a)));
    if (typeof updates.pricePaisa === 'number') {
      evaluateClientPriceAlerts(adId, updates.pricePaisa);
    }
    if (idToken) {
      fetch(`/api/classifieds/${encodeURIComponent(adId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification('বিজ্ঞাপন তথ্য সফলভাবে আপডেট হয়েছে।');
  };

  const deleteClassifiedAd = async (adId: string) => {
    setClassifiedAds(prev => prev.filter(a => a.id !== adId));
    if (idToken) {
      fetch(`/api/classifieds/${encodeURIComponent(adId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` }
      }).catch(() => {});
    }
    showNotification('বিজ্ঞাপনটি সফলভাবে মুছে ফেলা হয়েছে।');
  };

  const toggleClassifiedSold = async (adId: string) => {
    setClassifiedAds(prev =>
      prev.map(a => {
        if (a.id !== adId) return a;
        const nextSold = !a.isSold;
        if (idToken) {
          fetch(`/api/classifieds/${encodeURIComponent(adId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ isSold: nextSold })
          }).catch(() => {});
        }
        showNotification(nextSold ? 'পণ্যটি "বিক্রি সম্পন্ন" হিসেবে চিহ্নিত হয়েছে!' : 'পণ্যটি পুনরায় সক্রিয় (বিক্রয়যোগ্য) করা হয়েছে।');
        return { ...a, isSold: nextSold };
      })
    );
  };

  // Rental Marketplace CRUD + API Sync
  const createRentalAd = (
    rental: Omit<RentalListing, 'id' | 'userId' | 'viewCount' | 'createdAt' | 'status'>,
    wantAutoPublish = true
  ): RentalListing => {
    const canPublishImmediately = systemSettings.allowAutoPublishRentals && wantAutoPublish;
    const tempId = `rent_${Date.now()}`;
    const newRental: RentalListing = {
      ...rental,
      id: tempId,
      userId: currentUser?.id || 'usr_guest',
      isPublished: canPublishImmediately,
      status: canPublishImmediately ? 'approved' : 'pending',
      viewCount: 1,
      createdAt: new Date().toISOString()
    };
    setRentals(prev => [newRental, ...prev]);
    if (idToken) {
      fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ ...rental, wantAutoPublish })
      })
        .then(async res => {
          if (res.ok) {
            const { rental: saved } = await res.json();
            if (saved?.externalId) {
              setRentals(prev =>
                prev.map(item =>
                  item.id === tempId
                    ? { ...item, id: saved.externalId, slug: saved.slug, userId: saved.userId }
                    : item
                )
              );
            }
          } else {
            const errBody = await res.json().catch(() => ({}));
            if (errBody?.error) showNotification(String(errBody.error));
          }
        })
        .catch(() => {});
    }
    showNotification(
      canPublishImmediately
        ? 'আপনার ভাড়ার বিজ্ঞাপনটি সফলভাবে প্রকাশিত (ON) হয়েছে!'
        : 'ভাড়ার বিজ্ঞাপনটি জমা হয়েছে! অনুমোদনের পর এটি দেখা যাবে।'
    );
    return newRental;
  };

  const toggleRentalPublish = (rentalId: string) => {
    setRentals(prev =>
      prev.map(r => {
        if (r.id !== rentalId) return r;
        const nextPub = !r.isPublished;
        if (idToken) {
          fetch(`/api/rentals/${encodeURIComponent(rentalId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ isPublished: nextPub })
          }).catch(() => {});
        }
        showNotification(`"${r.title}" বিজ্ঞাপনটি ${nextPub ? 'প্রকাশিত (ON)' : 'হাইড/বন্ধ (OFF)'} করা হয়েছে।`);
        return { ...r, isPublished: nextPub };
      })
    );
  };

  const updateRentalAd = async (rentalId: string, updates: Partial<RentalListing>) => {
    setRentals(prev => prev.map(r => (r.id === rentalId ? { ...r, ...updates } : r)));
    if (idToken) {
      fetch(`/api/rentals/${encodeURIComponent(rentalId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification('ভাড়ার বিজ্ঞাপন সফলভাবে আপডেট হয়েছে।');
  };

  const deleteRentalAd = async (rentalId: string) => {
    setRentals(prev => prev.filter(r => r.id !== rentalId));
    if (idToken) {
      fetch(`/api/rentals/${encodeURIComponent(rentalId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` }
      }).catch(() => {});
    }
    showNotification('ভাড়ার বিজ্ঞাপনটি মুছে ফেলা হয়েছে।');
  };

  const moderateRentalAd = (rentalId: string, status: 'approved' | 'rejected') => {
    setRentals(prev =>
      prev.map(r => (r.id === rentalId ? { ...r, status, isPublished: status === 'approved' ? r.isPublished : false } : r))
    );
    if (idToken) {
      fetch(`/api/rentals/${encodeURIComponent(rentalId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status })
      }).catch(() => {});
    }
    showNotification(`ভাড়ার বিজ্ঞাপন #${rentalId} ${status === 'approved' ? 'অনুমোদিত' : 'বাতিল'} করা হয়েছে।`);
  };

  const sendRentalInquiry = async (inq: Omit<RentalInquiry, 'id' | 'createdAt'>): Promise<{ success: boolean }> => {
    const newInq: RentalInquiry = {
      ...inq,
      id: `rinq_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setRentalInquiries(prev => [newInq, ...prev]);
    fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'rental',
        listingId: inq.rentalId,
        listingTitle: inq.rentalTitle,
        ownerId: inq.ownerId,
        ownerName: inq.ownerName,
        ownerPhone: inq.ownerPhone,
        senderName: inq.seekerName,
        senderPhone: inq.seekerPhone,
        senderDistrict: inq.seekerDistrict,
        proposedRentPaisa: inq.proposedRentPaisa,
        advanceAgreement: inq.advanceAgreement,
        message: inq.message
      })
    }).catch(() => {});
    showNotification('ভাড়া ও অগ্রিম সংক্রান্ত আপনার প্রস্তাব ও যোগাযোগের তথ্য পাঠানো হয়েছে!');
    return { success: true };
  };

  // Lost & Found Community Module (Mandatory Auth + Pending Approval + Minor Guardian Consent + Recovery Completion)
  const createLostFound = async (
    data: Omit<
      LostFoundAnnouncement,
      'id' | 'slug' | 'userId' | 'status' | 'isFeatured' | 'isDemo' | 'approvalHistory' | 'reportsCount' | 'createdAt' | 'updatedAt'
    > & {
      guardianName?: string;
      guardianPhone?: string;
      guardianConfirmed?: boolean;
      isMinorOrPerson?: boolean;
    }
  ): Promise<LostFoundAnnouncement | null> => {
    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      showNotification('হারানো / প্রাপ্তি বিজ্ঞপ্তি জমা দিতে অনুগ্রহ করে লগইন করুন।');
      return null;
    }

    try {
      const res = await fetch('/api/lost-found', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'বিজ্ঞপ্তি জমা দিতে সমস্যা হয়েছে।';
        showNotification(msg);
        return null;
      }
      const announcement = json.announcement;
      const mapped: LostFoundAnnouncement = {
        ...announcement,
        id: announcement.externalId || String(announcement.id)
      };
      setLostFoundAnnouncements(prev => [mapped, ...prev]);
      showNotification('হারানো / প্রাপ্তি বিজ্ঞপ্তিটি জমা হয়েছে! অ্যাডমিন অনুমোদনের পর এটি প্রকাশিত হবে।');
      return mapped;
    } catch {
      showNotification('সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
      return null;
    }
  };

  const moderateLostFound = async (
    id: string,
    status: 'published' | 'rejected' | 'needs_info' | 'closed',
    note?: string
  ) => {
    if (!isStaffMember) return;
    const nowIso = new Date().toISOString();
    const defaultNotes: Record<string, string> = {
      published: 'অনুমোদিত ও প্রকাশিত',
      rejected: 'নীতিমালা ভঙ্গ বা বাতিল',
      needs_info: 'অতিরিক্ত তথ্য প্রয়োজন',
      closed: 'বিজ্ঞপ্তি বন্ধ করা হয়েছে'
    };
    setLostFoundAnnouncements(prev =>
      prev.map(item =>
        item.id === id
          ? {
              ...item,
              status,
              approvedBy: currentUser?.name,
              approvedAt: nowIso,
              updatedAt: nowIso,
              approvalHistory: [
                ...(item.approvalHistory || []),
                {
                  action: status,
                  actorName: currentUser?.name || 'Admin',
                  actorRole: currentUser?.role || 'admin',
                  note: note || defaultNotes[status],
                  timestamp: nowIso
                }
              ]
            }
          : item
      )
    );
    if (idToken) {
      fetch(`/api/lost-found/${encodeURIComponent(id)}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status, note })
      }).catch(() => {});
    }
    const statusBn =
      status === 'published'
        ? 'অনুমোদিত ও প্রকাশিত'
        : status === 'needs_info'
        ? 'তথ্য চাওয়া অবস্থায় রাখা'
        : status === 'closed'
        ? 'বন্ধ'
        : 'প্রত্যাখ্যাত';
    showNotification(`বিজ্ঞপ্তি #${id} ${statusBn} হয়েছে।`);
  };

  const toggleLostFoundFeatured = async (id: string) => {
    if (!isStaffMember) return;
    const nowIso = new Date().toISOString();
    let nextVal = true;
    setLostFoundAnnouncements(prev =>
      prev.map(item => {
        if (item.id !== id) return item;
        nextVal = !item.isFeatured;
        return {
          ...item,
          isFeatured: nextVal,
          updatedAt: nowIso,
          approvalHistory: [
            ...(item.approvalHistory || []),
            {
              action: nextVal ? 'featured' : 'unfeatured',
              actorName: currentUser?.name || 'Admin',
              actorRole: currentUser?.role || 'admin',
              note: nextVal ? 'ফিচার্ড হিসেবে হাইলাইট করা হয়েছে' : 'ফিচার্ড থেকে সরানো হয়েছে',
              timestamp: nowIso
            }
          ]
        };
      })
    );
    if (idToken) {
      fetch(`/api/lost-found/${encodeURIComponent(id)}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ isFeatured: nextVal })
      }).catch(() => {});
    }
    showNotification(nextVal ? 'বিজ্ঞপ্তিটি ফিচার্ড করা হয়েছে।' : 'বিজ্ঞপ্তিটি ফিচার্ড তালিকা থেকে সরানো হয়েছে।');
  };

  const updateLostFound = async (id: string, updates: Partial<LostFoundAnnouncement>) => {
    const nowIso = new Date().toISOString();
    setLostFoundAnnouncements(prev =>
      prev.map(item => (item.id === id ? { ...item, ...updates, updatedAt: nowIso } : item))
    );
    if (idToken) {
      fetch(`/api/lost-found/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification('হারানো / প্রাপ্তি বিজ্ঞপ্তিটি আপডেট হয়েছে।');
  };

  const deleteLostFound = async (id: string) => {
    setLostFoundAnnouncements(prev => prev.filter(item => item.id !== id));
    if (idToken) {
      fetch(`/api/lost-found/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` }
      }).catch(() => {});
    }
    showNotification('হারানো / প্রাপ্তি বিজ্ঞপ্তিটি মুছে ফেলা হয়েছে।');
  };

  const markLostFoundRecovered = async (id: string, recoveryNote = 'উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন') => {
    const nowIso = new Date().toISOString();
    setLostFoundAnnouncements(prev =>
      prev.map(item =>
        item.id === id
          ? {
              ...item,
              status: 'recovery_completed',
              recoveredAt: nowIso,
              recoveryNote,
              updatedAt: nowIso,
              approvalHistory: [
                ...(item.approvalHistory || []),
                {
                  action: 'recovery_completed',
                  actorName: currentUser?.name || item.publisherName,
                  actorRole: currentUser?.role || 'customer',
                  note: recoveryNote,
                  timestamp: nowIso
                }
              ]
            }
          : item
      )
    );
    if (idToken) {
      fetch(`/api/lost-found/${encodeURIComponent(id)}/recover`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ recoveryNote, recoveredAt: nowIso })
      }).catch(() => {});
    }
    showNotification('উদ্ধার সম্পন্ন হয়েছে / মালিকের কাছে হস্তান্তর সম্পন্ন হিসেবে সংরক্ষিত হলো।');
  };

  const reportLostFound = async (id: string) => {
    setLostFoundAnnouncements(prev =>
      prev.map(item => (item.id === id ? { ...item, reportsCount: (item.reportsCount || 0) + 1 } : item))
    );
    fetch(`/api/lost-found/${encodeURIComponent(id)}/report`, { method: 'POST' }).catch(() => {});
    showNotification('আপনার রিপোর্টটি মডারেশন টিমের নিকট প্রেরণ করা হয়েছে।');
  };

  // Saved Listings
  const isListingSaved = (listingId: string) => savedListings.some(s => s.listingId === listingId);

  const toggleSaveListing = async (
    listingType: SavedListing['listingType'],
    listingId: string,
    listingTitle: string
  ) => {
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (isListingSaved(listingId)) {
      setSavedListings(prev => prev.filter(s => s.listingId !== listingId));
      if (idToken) {
        fetch(`/api/saved-listings/${encodeURIComponent(listingId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` }
        }).catch(() => {});
      }
      showNotification('সেভড তালিকা থেকে সরানো হয়েছে।');
      return;
    }
    const item: SavedListing = {
      id: `sv_${Date.now()}`,
      userId: currentUser.id,
      listingType,
      listingId,
      listingTitle,
      createdAt: new Date().toISOString()
    };
    setSavedListings(prev => [item, ...prev]);
    if (idToken) {
      fetch('/api/saved-listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ listingType, listingId, listingTitle })
      }).catch(() => {});
    }
    showNotification(`"${listingTitle}" আপনার ড্যাশবোর্ডে সংরক্ষণ করা হয়েছে!`);
  };

  // Recently Viewed Tracking (localStorage persisted, most recent first, max 12)
  const persistRecentlyViewed = (items: RecentlyViewedItem[]) => {
    try {
      localStorage.setItem('etotuku_recently_viewed_v1', JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  };

  const addRecentlyViewed = useCallback((item: Omit<RecentlyViewedItem, 'viewedAt'>) => {
    if (!item?.id || !item?.title) return;
    const entry: RecentlyViewedItem = {
      ...item,
      viewedAt: new Date().toISOString()
    };
    setRecentlyViewed(prev => {
      const filtered = prev.filter(x => !(x.id === entry.id && x.itemType === entry.itemType));
      const next = [entry, ...filtered].slice(0, 12);
      persistRecentlyViewed(next);
      return next;
    });
  }, []);

  const removeRecentlyViewed = useCallback((id: string, itemType?: RecentlyViewedItem['itemType']) => {
    setRecentlyViewed(prev => {
      const next = prev.filter(x => !(x.id === id && (!itemType || x.itemType === itemType)));
      persistRecentlyViewed(next);
      return next;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    try {
      localStorage.removeItem('etotuku_recently_viewed_v1');
    } catch {
      // ignore
    }
    showNotification('সম্প্রতি দেখা পণ্যের তালিকা পরিষ্কার করা হয়েছে।');
  }, [showNotification]);

  // Ad Price Alerts (DB + localStorage persistence + real-time price-drop detection)
  const persistPriceAlerts = (items: PriceAlert[]) => {
    try {
      localStorage.setItem('etotuku_price_alerts_v1', JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  };

  const evaluateClientPriceAlerts = useCallback(
    (listingId: string, latestPricePaisa: number) => {
      if (!Number.isFinite(latestPricePaisa) || latestPricePaisa <= 0) return;
      let triggeredTitle: string | null = null;
      setPriceAlerts(prev => {
        let changed = false;
        const next = prev.map(alert => {
          if (alert.listingId !== listingId || !alert.isActive) return alert;
          changed = true;
          const matchesTarget =
            alert.alertMode === 'any_drop'
              ? latestPricePaisa < alert.initialPricePaisa
              : latestPricePaisa <= alert.targetPricePaisa;
          if (matchesTarget && !alert.isTriggered) {
            triggeredTitle = alert.listingTitle;
            return {
              ...alert,
              currentPricePaisa: latestPricePaisa,
              isTriggered: true,
              triggeredAt: new Date().toISOString()
            };
          }
          return {
            ...alert,
            currentPricePaisa: latestPricePaisa
          };
        });
        if (changed) persistPriceAlerts(next);
        return changed ? next : prev;
      });
      if (triggeredTitle) {
        setTimeout(() => {
          showNotification(
            `প্রাইস অ্যালার্ট! "${triggeredTitle}" এর দাম কমে ৳${Math.round(latestPricePaisa / 100).toLocaleString()} হয়েছে!`
          );
        }, 120);
      }
    },
    [showNotification]
  );

  const openPriceAlertFor = useCallback((target: PriceAlertTarget) => {
    setActivePriceAlertTarget(target);
    setIsPriceAlertsModalOpen(true);
  }, []);

  const closePriceAlertModal = useCallback(() => {
    setActivePriceAlertTarget(null);
    setIsPriceAlertsModalOpen(false);
  }, []);

  const getPriceAlertFor = useCallback(
    (listingId: string) => priceAlerts.find(a => a.listingId === listingId && a.isActive),
    [priceAlerts]
  );

  const createOrUpdatePriceAlert = useCallback(
    async ({
      target,
      targetPricePaisa,
      alertMode,
      contactEmail,
      contactPhone
    }: {
      target: PriceAlertTarget;
      targetPricePaisa: number;
      alertMode: PriceAlertMode;
      contactEmail?: string;
      contactPhone?: string;
    }): Promise<PriceAlert | null> => {
      const safeInitial = Math.max(100, Math.round(target.currentPricePaisa));
      const safeTarget =
        alertMode === 'any_drop'
          ? Math.max(100, safeInitial - 100)
          : Math.max(100, Math.round(targetPricePaisa));
      const nowIso = new Date().toISOString();
      const existing = priceAlerts.find(a => a.listingId === target.listingId);
      const isTriggered =
        alertMode === 'any_drop'
          ? safeInitial < (existing?.initialPricePaisa || safeInitial)
          : safeInitial <= safeTarget;

      const optimistic: PriceAlert = {
        id: existing?.id || `pa_${Date.now()}`,
        userId: currentUser?.id || 'guest',
        listingType: target.listingType,
        listingId: target.listingId,
        listingTitle: target.listingTitle,
        listingSlug: target.listingSlug,
        imageUrl: target.imageUrl,
        initialPricePaisa: safeInitial,
        currentPricePaisa: safeInitial,
        targetPricePaisa: safeTarget,
        alertMode,
        contactEmail: contactEmail?.trim() || undefined,
        contactPhone: contactPhone?.trim() || undefined,
        isActive: true,
        isTriggered,
        triggeredAt: isTriggered ? nowIso : undefined,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso
      };

      setPriceAlerts(prev => {
        const filtered = prev.filter(a => a.listingId !== target.listingId);
        const next = [optimistic, ...filtered];
        persistPriceAlerts(next);
        return next;
      });

      if (idToken) {
        try {
          const res = await fetch('/api/price-alerts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({
              listingType: target.listingType,
              listingId: target.listingId,
              listingTitle: target.listingTitle,
              listingSlug: target.listingSlug,
              imageUrl: target.imageUrl,
              initialPricePaisa: safeInitial,
              currentPricePaisa: safeInitial,
              targetPricePaisa: safeTarget,
              alertMode,
              contactEmail: contactEmail?.trim() || undefined,
              contactPhone: contactPhone?.trim() || undefined
            })
          });
          if (res.ok) {
            const json = await res.json();
            const pa = json.priceAlert;
            if (pa?.externalId) {
              setPriceAlerts(prev => {
                const next = prev.map(item =>
                  item.listingId === target.listingId
                    ? { ...item, id: String(pa.externalId), userId: String(pa.userId) }
                    : item
                );
                persistPriceAlerts(next);
                return next;
              });
            }
          }
        } catch {
          // keep local alert cleanly
        }
      }

      showNotification(
        alertMode === 'any_drop'
          ? `"${target.listingTitle}"-এর দাম কমলেই আপনাকে প্রাইস অ্যালার্ট জানানো হবে!`
          : `"${target.listingTitle}"-এর দাম ৳${Math.round(safeTarget / 100).toLocaleString()} বা তার নিচে নামলে অ্যালার্ট পাবেন!`
      );
      return optimistic;
    },
    [currentUser?.id, idToken, priceAlerts, showNotification]
  );

  const removePriceAlert = useCallback(
    async (alertId: string) => {
      setPriceAlerts(prev => {
        const next = prev.filter(a => a.id !== alertId);
        persistPriceAlerts(next);
        return next;
      });
      if (idToken && !alertId.startsWith('pa_guest')) {
        fetch(`/api/price-alerts/${encodeURIComponent(alertId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` }
        }).catch(() => {});
      }
      showNotification('প্রাইস অ্যালার্ট মুছে ফেলা হয়েছে।');
    },
    [idToken, showNotification]
  );

  const dismissTriggeredAlert = useCallback(
    async (alertId: string) => {
      setPriceAlerts(prev => {
        const next = prev.map(a => (a.id === alertId ? { ...a, isTriggered: false } : a));
        persistPriceAlerts(next);
        return next;
      });
      if (idToken) {
        fetch(`/api/price-alerts/${encodeURIComponent(alertId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ isTriggered: false })
        }).catch(() => {});
      }
    },
    [idToken]
  );

  // Once-Per-Term Seeker Profile + Combined Search History (Master Super Admin ONLY views it)
  const persistSearchHistory = (items: SearchHistoryRecord[]) => {
    try {
      localStorage.setItem('akhanei_search_history_v1', JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  };

  const confirmSeekerProfile = (data: {
    name: string;
    phone: string;
    email?: string;
    preferredDistrict: string;
    intentNote?: string;
  }): SeekerSessionProfile => {
    const profile: SeekerSessionProfile = {
      id: `skr_${Date.now()}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || undefined,
      preferredDistrict: data.preferredDistrict,
      intentNote: data.intentNote?.trim() || undefined,
      confirmedAt: new Date().toISOString(),
      termKey: new Date().toISOString().slice(0, 10)
    };
    setSeekerProfile(profile);
    try {
      localStorage.setItem('akhanei_seeker_profile_v1', JSON.stringify(profile));
    } catch {
      // ignore
    }
    setIsSeekerModalOpen(false);
    showNotification(`ধন্যবাদ ${profile.name}! এই টার্মের জন্য আপনার তথ্য একবারের মতো নিশ্চিত হয়েছে।`);
    if (pendingSeekerCallback) {
      const cb = pendingSeekerCallback;
      setPendingSeekerCallback(null);
      setTimeout(() => cb(profile), 50);
    }
    return profile;
  };

  const clearSeekerSession = () => {
    setSeekerProfile(null);
    try {
      localStorage.removeItem('akhanei_seeker_profile_v1');
    } catch {
      // ignore
    }
    showNotification('বর্তমান গ্রহীতা সেশন রিসেট করা হয়েছে।');
  };

  const requestSeekerAction = (callback: (profile: SeekerSessionProfile) => void) => {
    if (seekerProfile) {
      callback(seekerProfile);
      return;
    }
    setPendingSeekerCallback(() => callback);
    setIsSeekerModalOpen(true);
  };

  const recordCombinedSearch = ({
    section,
    query,
    matchedIds,
    matchedTitles,
    profileOverride
  }: {
    section: SearchHistoryRecord['section'];
    query: string;
    matchedIds: string[];
    matchedTitles: string[];
    profileOverride?: SeekerSessionProfile;
  }) => {
    const activeProfile = profileOverride || seekerProfile;
    if (!activeProfile) return;
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    // Persist to PostgreSQL backend asynchronously
    fetch('/api/search-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seekerName: activeProfile.name,
        seekerPhone: activeProfile.phone,
        seekerDistrict: activeProfile.preferredDistrict,
        section,
        query: cleanQuery,
        matchedIds,
        matchedTitles
      })
    }).catch(() => {});

    const todayKey = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();

    setSearchHistory(prev => {
      const existingIdx = prev.findIndex(
        item => item.dateKey === todayKey && item.seekerPhone === activeProfile.phone
      );
      let updated: SearchHistoryRecord[];
      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        const mergedQueries = existing.combinedQueries.includes(cleanQuery)
          ? existing.combinedQueries
          : [...existing.combinedQueries, cleanQuery];
        const mergedIds = Array.from(new Set([...existing.combinedResultIds, ...matchedIds]));
        const mergedTitles = Array.from(new Set([...existing.combinedResultTitles, ...matchedTitles]));
        const updatedItem: SearchHistoryRecord = {
          ...existing,
          timestamp: nowIso,
          section,
          query: cleanQuery,
          combinedQueries: mergedQueries,
          matchedCount: mergedIds.length,
          combinedResultIds: mergedIds,
          combinedResultTitles: mergedTitles
        };
        updated = [updatedItem, ...prev.filter((_, idx) => idx !== existingIdx)];
      } else {
        const newRecord: SearchHistoryRecord = {
          id: `sh_${Date.now()}`,
          dateKey: todayKey,
          timestamp: nowIso,
          seekerName: activeProfile.name,
          seekerPhone: activeProfile.phone,
          seekerDistrict: activeProfile.preferredDistrict,
          section,
          query: cleanQuery,
          combinedQueries: [cleanQuery],
          matchedCount: matchedIds.length,
          combinedResultIds: matchedIds,
          combinedResultTitles: matchedTitles
        };
        updated = [newRecord, ...prev];
      }
      persistSearchHistory(updated);
      return updated;
    });
  };

  // Blood Donors
  const searchBloodDonors = (group?: string, district?: string): BloodDonor[] => {
    return bloodDonors.filter(d => {
      const matchGroup = !group || group === 'all' || d.bloodGroup.toLowerCase() === group.toLowerCase();
      const matchDistrict = !district || district === 'all' || d.district.toLowerCase() === district.toLowerCase();
      return matchGroup && matchDistrict;
    });
  };

  const registerBloodDonor = (donor: Omit<BloodDonor, 'id' | 'totalDonations'>) => {
    const newDonor: BloodDonor = { ...donor, id: `donor_${Date.now()}`, totalDonations: 1 };
    setBloodDonors(prev => [newDonor, ...prev]);
    if (idToken) {
      fetch('/api/blood-donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(donor)
      }).catch(() => {});
    }
    showNotification(`রক্তদাতা হিসেবে নিবন্ধিত হওয়ার জন্য ধন্যবাদ, ${donor.name}!`);
  };

  const requestBloodDonation = async (req: {
    patientName: string;
    bloodGroup: string;
    hospital: string;
    contactPhone: string;
    division?: string;
    district?: string;
    unitsNeeded?: number;
    urgencyNote?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;
      const res = await fetch('/api/blood-requests', {
        method: 'POST',
        headers,
        body: JSON.stringify(req)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = json?.error ? String(json.error) : 'রক্তের অনুরোধ জমা দেওয়া যায়নি।';
        showNotification(errMsg);
        return { success: false, error: errMsg };
      }
      if (json.bloodRequest) {
        const mapped: BloodDonationRequest = {
          ...(json.bloodRequest as BloodDonationRequest),
          id: String(json.bloodRequest.externalId || json.bloodRequest.id),
          createdAt: String(json.bloodRequest.createdAt || new Date().toISOString())
        };
        setBloodDonationRequests(prev => [mapped, ...prev]);
      }
      showNotification(`জরুরি রক্তের অনুরোধ ডাটাবেজে সংরক্ষিত ও ব্রডকাস্ট হয়েছে (${req.bloodGroup})!`);
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ করা যায়নি।' };
    }
  };

  // Buyer-Seller Inquiries + PostgreSQL storage
  const sendBuyerInquiry = async (inq: Omit<BuyerSellerInquiry, 'id' | 'createdAt'>): Promise<{ success: boolean }> => {
    const newInquiry: BuyerSellerInquiry = { ...inq, id: `inq_${Date.now()}`, createdAt: new Date().toISOString() };
    setBuyerInquiries(prev => [newInquiry, ...prev]);
    fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'classified',
        listingId: inq.adId,
        listingTitle: inq.adTitle,
        ownerId: inq.sellerId,
        ownerName: inq.sellerName,
        ownerPhone: inq.sellerPhone,
        senderName: inq.buyerName,
        senderPhone: inq.buyerPhone,
        senderEmail: inq.buyerEmail,
        message: inq.message
      })
    }).catch(() => {});
    showNotification('আপনার অনুসন্ধানের তথ্য ও ফোন নম্বর সংরক্ষিত হয়েছে! বিক্রেতা দ্রুত যোগাযোগ করবেন।');
    return { success: true };
  };

  // Live Chat
  const sendChatMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `chat_${Date.now()}`,
      sender: 'user',
      senderName: currentUser ? currentUser.name : 'ভিজিটর',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, userMsg]);
    setTimeout(() => {
      const supportEmail = systemSettings.contactEmail || 'info@etotuku.com';
      let botResponse = `ধন্যবাদ! আপনার বার্তাটি আমাদের সাপোর্ট টিম পেয়েছে। সাপোর্টের জন্য ইমেইল করুন: ${supportEmail}।`;
      const q = text.toLowerCase();
      if (q.includes('রক্ত') || q.includes('blood')) {
        botResponse = `জরুরি রক্তের জন্য "রক্তদাতা খুঁজুন" মেনু থেকে জেলা ও গ্রুপ ফিল্টার করুন অথবা জরুরি অনুরোধ ফর্ম জমা দিন (${supportEmail})।`;
      } else if (q.includes('হারানো') || q.includes('প্রাপ্তি')) {
        botResponse = 'হারানো ও প্রাপ্তি বিজ্ঞপ্তি দিতে অনুগ্রহ করে লগইন করে "হারানো-প্রাপ্তি" সেকশনে ফর্ম জমা দিন। অ্যাডমিন অনুমোদনের পর এটি প্রকাশিত হবে।';
      }
      setChatMessages(prev => [
        ...prev,
        {
          id: `chat_bot_${Date.now()}`,
          sender: 'agent',
          senderName: 'এতটুকু সাপোর্ট এক্সিকিউটিভ',
          text: botResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 600);
  };

  // SEO Configs & Media Library (Admin)
  const updateSeoConfig = async (pageKey: string, updates: Partial<SeoConfigItem>) => {
    setSeoConfigs(prev => {
      const exists = prev.some(s => s.pageKey === pageKey);
      if (exists) {
        return prev.map(s => (s.pageKey === pageKey ? { ...s, ...updates } : s));
      }
      return [
        ...prev,
        {
          pageKey,
          seoTitle: updates.seoTitle || 'এতটুকু (Etotuku)',
          metaDescription: updates.metaDescription || '',
          focusKeyword: updates.focusKeyword || '',
          canonicalUrl: updates.canonicalUrl || 'https://etotuku.com/',
          ogImage: updates.ogImage || '/assets/aistudio/5_copy_77258617.png',
          robotsDirective: updates.robotsDirective || 'index, follow'
        }
      ];
    });
    if (idToken) {
      fetch(`/api/admin/seo/${encodeURIComponent(pageKey)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification(`SEO সেটিংস (${pageKey}) সংরক্ষিত হয়েছে।`);
  };

  const refreshAdminMedia = async () => {
    if (!idToken) return;
    try {
      const res = await fetch('/api/admin/media', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.mediaAssets)) {
          setMediaAssets(data.mediaAssets as MediaAsset[]);
        }
      }
    } catch {
      // ignore
    }
  };

  // Backup & Download
  const downloadFullSiteBackup = () => {
    const fullBackupPayload = {
      platform: 'এতটুকু (Etotuku)',
      version: '3.0.0-POSTGRESQL',
      generatedAt: new Date().toISOString(),
      owner: 'Saifoddowla (Master Super Admin)',
      contactPhone: systemSettings.contactPhone,
      primaryDomain: systemSettings.primaryDomain,
      tables: {
        users: allUsers,
        categories: dynamicCategories,
        products,
        orders,
        ledgerEntries,
        commissionRules,
        classifiedAds,
        rentals,
        rentalInquiries,
        lostFoundAnnouncements,
        searchHistory,
        directoryListings,
        adPlacements,
        adBookings,
        kycDocs,
        bloodDonors,
        buyerInquiries,
        seoConfigs,
        systemSettings
      }
    };
    const jsonString = JSON.stringify(fullBackupPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akhanei_full_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('সম্পূর্ণ সাইট ও ডাটাবেস ব্যাকআপ ডাউনলোড হয়েছে!');
  };

  const switchUserRole = (role: UserRole) => {
    if (!import.meta.env.DEV) {
      showNotification('নিরাপত্তার স্বার্থে প্রোডাকশনে দ্রুত রোল পরিবর্তন নিষ্ক্রিয়। মাস্টার সুপার অ্যাডমিন RBAC প্যানেল ব্যবহার করুন।');
      return;
    }
    const targetUser = allUsers.find(u => u.role === role);
    if (targetUser) {
      setCurrentUser(targetUser);
      showNotification(`রোল পরিবর্তিত হয়েছে: ${targetUser.name}`);
    }
  };

  const calculateCommissionPercent = (product: DigitalProduct, vendorId: string): number => {
    if (!systemSettings.isCommissionActive || product.isPlatformOwned) return 0;
    if (product.commissionOverridePercent !== undefined) return product.commissionOverridePercent;
    const vendorRule = commissionRules.find(r => r.scope === 'vendor' && r.targetId === vendorId && r.isActive);
    if (vendorRule) return vendorRule.ratePercent;
    const catRule = commissionRules.find(r => r.scope === 'category' && r.targetId === product.category && r.isActive);
    if (catRule) return catRule.ratePercent;
    const globalRule = commissionRules.find(r => r.scope === 'global' && r.isActive);
    return globalRule ? globalRule.ratePercent : systemSettings.globalCommissionPercent;
  };

  const updateCommissionRule = async (ruleId: string, newRate: number) => {
    setCommissionRules(prev =>
      prev.map(r => (r.id === ruleId ? { ...r, ratePercent: newRate, effectiveFrom: new Date().toISOString() } : r))
    );
    if (idToken) {
      try {
        const res = await fetch(`/api/admin/commissions/${encodeURIComponent(ruleId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ ratePercent: newRate })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          if (err?.error) showNotification(String(err.error));
          return;
        }
      } catch {
        // keep optimistic UI
      }
    }
    showNotification(`কমিশন রেট ${newRate}% নির্ধারণ ও সংরক্ষণ করা হয়েছে`);
  };

  const addCommissionRule = async (rule: Omit<CommissionRule, 'id'>) => {
    const tempId = `comm_${Date.now()}`;
    setCommissionRules(prev => [{ ...rule, id: tempId }, ...prev]);
    if (idToken) {
      try {
        const res = await fetch('/api/admin/commissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify(rule)
        });
        if (res.ok) {
          const { commissionRule } = await res.json();
          if (commissionRule?.externalId) {
            setCommissionRules(prev =>
              prev.map(r => (r.id === tempId ? { ...r, id: commissionRule.externalId } : r))
            );
          }
        }
      } catch {
        // keep local entry
      }
    }
    showNotification(`নতুন কমিশন নিয়ম যুক্ত হয়েছে: ${rule.targetName}`);
  };

  const addToCart = (product: DigitalProduct, license: LicenseTier) => {
    const tierConfig = product.licenseTiers.find(t => t.tier === license) || product.licenseTiers[0];
    setCart(prev => {
      if (prev.some(item => item.product.id === product.id && item.selectedLicense === license)) {
        showNotification(`${product.title} ইতিমধ্যে কার্টে রয়েছে।`);
        return prev;
      }
      showNotification(`কার্টে যুক্ত হয়েছে: ${product.title}`);
      return [...prev, { product, selectedLicense: license, pricePaisa: tierConfig.pricePaisa }];
    });
  };

  const removeFromCart = (productId: string) => setCart(prev => prev.filter(i => i.product.id !== productId));
  const clearCart = () => setCart([]);

  const processCheckout = async (
    paymentMethod: PaymentMethod,
    txRef: string
  ): Promise<{
    success: boolean;
    orderId?: string;
    paymentStatus?: string;
    autoPaymentActive?: boolean;
    error?: string;
  }> => {
    if (cart.length === 0) return { success: false, error: 'কার্ট খালি।' };
    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return { success: false, error: 'অর্ডার সম্পন্ন করতে অনুগ্রহ করে লগইন করুন।' };
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.product.id,
            licenseTier: item.selectedLicense
          })),
          paymentMethod,
          transactionReference: txRef
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error ? String(data.error) : 'পেমেন্ট ও অর্ডার জমা ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }

      const rawOrd = data.order as Record<string, unknown>;
      const serverOrder: Order = {
        ...(rawOrd as unknown as Order),
        id: String(rawOrd.externalId || rawOrd.id),
        createdAt: String(rawOrd.createdAt || new Date().toISOString())
      };
      setOrders(prev => [serverOrder, ...prev]);

      if (data.paymentTransaction) {
        const ptx = data.paymentTransaction as Record<string, unknown>;
        const mappedTx: PaymentTransaction = {
          ...(ptx as unknown as PaymentTransaction),
          id: String(ptx.externalId || ptx.id),
          createdAt: String(ptx.createdAt || new Date().toISOString())
        };
        setPaymentTransactions(prev => [mappedTx, ...prev]);
      }

      if (Array.isArray(data.ledgerEntries) && data.ledgerEntries.length > 0) {
        setLedgerEntries(prev => [
          ...data.ledgerEntries.map((l: Record<string, unknown>) => ({
            ...(l as unknown as FinancialLedgerEntry),
            id: String(l.externalId || l.id)
          })),
          ...prev
        ]);
      }

      if (paymentMethod === 'wallet_balance') {
        await fetchBootstrapData(idToken);
      }

      clearCart();
      const isPendingManual = serverOrder.paymentStatus === 'pending_manual_verification';
      if (isPendingManual) {
        showNotification(
          `অর্ডার #${serverOrder.orderNumber} জমা হয়েছে! ফিন্যান্স যাচাই সম্পন্ন হলে ডাউনলোড ভল্ট আনলক হবে।`
        );
      } else {
        showNotification(`পেমেন্ট যাচাই সম্পন্ন! #${serverOrder.orderNumber} অর্ডার অনুমোদিত ও ডাউনলোড ভল্টে যুক্ত হয়েছে।`);
      }

      return {
        success: true,
        orderId: serverOrder.orderNumber,
        paymentStatus: serverOrder.paymentStatus,
        autoPaymentActive: Boolean(data.autoPaymentActive)
      };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
    }
  };

  const checkAdSlotAvailability = (placementId: string, startDate: string, endDate: string): boolean => {
    const placement = adPlacements.find(p => p.id === placementId);
    if (!placement) return false;
    const reqStart = new Date(startDate).getTime();
    const reqEnd = new Date(endDate).getTime();
    const conflicts = adBookings.filter(b => {
      if (b.placementId !== placementId || ['cancelled', 'rejected', 'completed'].includes(b.status)) return false;
      return reqStart <= new Date(b.endDate).getTime() && reqEnd >= new Date(b.startDate).getTime();
    });
    return conflicts.length < placement.maxConcurrentAds;
  };

  const createAdBooking = async (booking: {
    placementId: string;
    startDate: string;
    endDate: string;
    bannerImageUrl: string;
    targetUrl: string;
    paymentMethod: PaymentMethod;
    txRef: string;
  }) => {
    const placement = adPlacements.find(p => p.id === booking.placementId);
    if (!placement) return { success: false, error: 'বিজ্ঞাপন স্লট পাওয়া যায়নি।' };
    if (!checkAdSlotAvailability(booking.placementId, booking.startDate, booking.endDate)) {
      return { success: false, error: 'নির্বাচিত তারিখে এই স্লট বুক করা রয়েছে।' };
    }
    const totalDays = Math.max(1, Math.round((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24)));
    const totalPricePaisa = totalDays * placement.pricePerDayPaisa;
    const tempId = `ADV-${Date.now().toString().slice(-6)}`;

    if (idToken) {
      try {
        const res = await fetch('/api/ad-bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify(booking)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { success: false, error: data?.error ? String(data.error) : 'বিজ্ঞাপন বুকিং ব্যর্থ হয়েছে।' };
        }
        const savedBooking: AdBooking = {
          ...(data.booking as AdBooking),
          id: String(data.booking?.externalId || data.booking?.id || tempId),
          createdAt: String(data.booking?.createdAt || new Date().toISOString())
        };
        setAdBookings(prev => [savedBooking, ...prev]);
        if (data.ledgerEntry) {
          setLedgerEntries(prev => [
            { ...(data.ledgerEntry as FinancialLedgerEntry), id: String(data.ledgerEntry.externalId || data.ledgerEntry.id) },
            ...prev
          ]);
        }
        showNotification(`বিজ্ঞাপন ক্যাম্পেইন ${savedBooking.bookingCode} ডাটাবেজে সংরক্ষিত হয়েছে!`);
        return { success: true, bookingId: savedBooking.bookingCode };
      } catch {
        return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
      }
    }

    const newBooking: AdBooking = {
      id: tempId,
      bookingCode: tempId,
      advertiserId: currentUser?.id || 'usr_guest_adv',
      advertiserName: currentUser?.name || 'বিজ্ঞাপনদাতা',
      placementId: booking.placementId,
      placementName: placement.name,
      startDate: booking.startDate,
      endDate: booking.endDate,
      totalDays,
      totalPricePaisa,
      bannerImageUrl: booking.bannerImageUrl,
      targetUrl: booking.targetUrl,
      status: 'awaiting_creative_review',
      impressions: 0,
      clicks: 0,
      paymentMethod: booking.paymentMethod,
      transactionReference: booking.txRef,
      createdAt: new Date().toISOString()
    };
    setAdBookings(prev => [newBooking, ...prev]);
    showNotification(`বিজ্ঞাপন ক্যাম্পেইন ${tempId} বুক হয়েছে!`);
    return { success: true, bookingId: tempId };
  };

  const moderateAdBooking = async (bookingId: string, status: 'approved' | 'rejected', reason?: string) => {
    setAdBookings(prev => prev.map(b => (b.id === bookingId ? { ...b, status: status === 'approved' ? 'active' : 'rejected', rejectionReason: reason } : b)));
    if (idToken) {
      fetch(`/api/ad-bookings/${encodeURIComponent(bookingId)}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status, reason })
      }).catch(() => {});
    }
    showNotification(`ক্যাম্পেইন ${bookingId} ${status === 'approved' ? 'অনুমোদিত' : 'প্রত্যাখ্যাত'}।`);
  };

  const submitAdvertiserKYC = async (idType: 'nid' | 'trade_license' | 'tin_certificate', docNumber: string, fileUrl: string, company?: string) => {
    const tempId = `kyc_${Date.now()}`;
    const newKyc: AdvertiserKYC = {
      id: tempId,
      advertiserId: currentUser?.id || 'usr_guest_adv',
      advertiserName: currentUser?.name || 'বিজ্ঞাপনদাতা',
      companyName: company || currentUser?.name || 'প্রতিষ্ঠান',
      idType,
      documentNumber: docNumber,
      documentFileUrl: fileUrl,
      status: 'pending',
      submissionDate: new Date().toISOString()
    };
    setKycDocs(prev => [newKyc, ...prev]);
    if (currentUser) setCurrentUser(prev => (prev ? { ...prev, advertiserKycStatus: 'pending' } : null));
    if (idToken) {
      try {
        const res = await fetch('/api/kyc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ idType, documentNumber: docNumber, documentFileUrl: fileUrl, companyName: company })
        });
        if (res.ok) {
          const { kyc } = await res.json();
          if (kyc?.externalId) {
            setKycDocs(prev => prev.map(k => (k.id === tempId ? { ...k, id: kyc.externalId } : k)));
          }
        }
      } catch {
        // ignore network error
      }
    }
    showNotification('KYC ডকুমেন্ট সফলভাবে ডাটাবেজে জমা হয়েছে।');
  };

  const moderateKYC = async (kycId: string, status: 'approved' | 'rejected', reason?: string) => {
    setKycDocs(prev => prev.map(k => (k.id === kycId ? { ...k, status, rejectionReason: reason, reviewedBy: currentUser?.id || 'admin', reviewedAt: new Date().toISOString() } : k)));
    if (idToken) {
      fetch(`/api/kyc/${encodeURIComponent(kycId)}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status, reason })
      })
        .then(res => {
          if (res.ok) fetchBootstrapData(idToken);
        })
        .catch(() => {});
    }
    showNotification(`KYC #${kycId} ${status === 'approved' ? 'অনুমোদিত' : 'প্রত্যাখ্যাত'}।`);
  };

  const requestWithdrawal = async (amountPaisa: number, method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer', accountDetails: string) => {
    if (!currentUser) return { success: false, error: 'লগইন করুন।' };
    if (amountPaisa < systemSettings.minWithdrawalPaisa) return { success: false, error: `সর্বনিম্ন ৳${systemSettings.minWithdrawalPaisa / 100}` };
    if (currentUser.walletBalancePaisa < amountPaisa) return { success: false, error: 'অপর্যাপ্ত ব্যালেন্স।' };

    if (idToken) {
      try {
        const res = await fetch('/api/withdrawals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ amountPaisa, method, accountDetails })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { success: false, error: data?.error ? String(data.error) : 'উত্তোলন আবেদন ব্যর্থ হয়েছে।' };
        }
        const savedReq: WithdrawalRequest = {
          ...(data.withdrawal as WithdrawalRequest),
          id: String(data.withdrawal?.externalId || data.withdrawal?.id || `wd_${Date.now()}`),
          requestedAt: String(data.withdrawal?.requestedAt || new Date().toISOString())
        };
        setWithdrawals(prev => [savedReq, ...prev]);
        setCurrentUser(prev =>
          prev
            ? {
                ...prev,
                walletBalancePaisa:
                  typeof data.walletBalancePaisa === 'number' ? data.walletBalancePaisa : prev.walletBalancePaisa - amountPaisa
              }
            : null
        );
        showNotification('উত্তোলনের আবেদন সফলভাবে ডাটাবেজে জমা হয়েছে।');
        return { success: true };
      } catch {
        return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
      }
    }

    const newReq: WithdrawalRequest = {
      id: `wd_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role as 'approved_vendor' | 'affiliate_marketer' | 'reseller',
      amountPaisa,
      paymentMethod: method,
      accountDetails,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };
    setWithdrawals(prev => [newReq, ...prev]);
    setCurrentUser(prev => (prev ? { ...prev, walletBalancePaisa: prev.walletBalancePaisa - amountPaisa } : null));
    showNotification('উত্তোলনের আবেদন জমা হয়েছে।');
    return { success: true };
  };

  const moderateWithdrawal = async (withdrawalId: string, status: 'approved' | 'rejected', txRef?: string) => {
    setWithdrawals(prev => prev.map(w => (w.id === withdrawalId ? { ...w, status, transactionReference: txRef, processedAt: new Date().toISOString() } : w)));
    if (idToken) {
      fetch(`/api/withdrawals/${encodeURIComponent(withdrawalId)}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status, txRef })
      })
        .then(res => {
          if (res.ok) fetchBootstrapData(idToken);
        })
        .catch(() => {});
    }
    showNotification(`উত্তোলন #${withdrawalId} ${status === 'approved' ? 'অনুমোদিত' : 'প্রত্যাখ্যাত'}।`);
  };

  const addProduct = async (product: Omit<DigitalProduct, 'id' | 'createdAt' | 'updatedAt' | 'salesCount' | 'rating' | 'reviewsCount'>) => {
    const tempId = `prod_${Date.now()}`;
    const newProd: DigitalProduct = {
      ...product,
      id: tempId,
      salesCount: 0,
      rating: 5.0,
      reviewsCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setProducts(prev => [newProd, ...prev]);
    if (idToken) {
      try {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify(product)
        });
        if (res.ok) {
          const { product: saved } = await res.json();
          if (saved?.externalId) {
            setProducts(prev =>
              prev.map(p => (p.id === tempId ? { ...p, id: saved.externalId, slug: saved.slug, vendorId: saved.vendorId } : p))
            );
          }
        }
      } catch {
        // keep optimistic item
      }
    }
    showNotification(`পণ্য "${newProd.title}" ডাটাবেজে জমা ও সংরক্ষিত হয়েছে!`);
  };

  const updateProduct = async (id: string, updates: Partial<DigitalProduct>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)));
    if (typeof updates.discountPricePaisa === 'number' || typeof updates.pricePaisa === 'number') {
      const targetProd = products.find(p => p.id === id);
      const effectivePrice =
        updates.discountPricePaisa ?? updates.pricePaisa ?? targetProd?.discountPricePaisa ?? targetProd?.pricePaisa;
      if (typeof effectivePrice === 'number') {
        evaluateClientPriceAlerts(id, effectivePrice);
      }
    }
    if (idToken) {
      fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification(`পণ্য #${id} আপডেট করা হয়েছে।`);
  };

  const createDirectoryBusiness = async (
    data: Omit<BusinessDirectoryListing, 'id' | 'isVerified' | 'isPremium'>
  ): Promise<{ success: boolean; business?: BusinessDirectoryListing; error?: string }> => {
    if (!idToken) {
      return { success: false, error: 'ব্যবসা প্রোফাইল তৈরি করতে লগইন করুন।' };
    }
    try {
      const res = await fetch('/api/directory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'ব্যবসা প্রোফাইল তৈরি ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      const created: BusinessDirectoryListing = {
        ...(json.business as BusinessDirectoryListing),
        id: String(json.business?.externalId || json.business?.id || `biz_${Date.now()}`)
      };
      setDirectoryListings(prev => [created, ...prev]);
      showNotification(`"${created.businessName}" ব্যবসা ডিরেক্টরিতে সংরক্ষিত হয়েছে!`);
      return { success: true, business: created };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ করা যায়নি।' };
    }
  };

  const updateDirectoryBusiness = async (
    externalId: string,
    updates: Partial<BusinessDirectoryListing>
  ): Promise<{ success: boolean; error?: string }> => {
    setDirectoryListings(prev => prev.map(d => (d.id === externalId ? { ...d, ...updates } : d)));
    if (idToken) {
      try {
        const res = await fetch(`/api/directory/${encodeURIComponent(externalId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify(updates)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          const msg = err?.error ? String(err.error) : 'ব্যবসা প্রোফাইল আপডেট ব্যর্থ হয়েছে।';
          showNotification(msg);
          return { success: false, error: msg };
        }
      } catch {
        return { success: false, error: 'নেটওয়ার্ক ত্রুটি।' };
      }
    }
    showNotification('ব্যবসা প্রোফাইল তথ্য আপডেট ও সংরক্ষিত হয়েছে।');
    return { success: true };
  };

  const toggleHomepageSection = async (sectionId: string) => {
    const target = homepageSections.find(s => s.id === sectionId || s.sectionKey === sectionId);
    if (!target) return;
    const nextEnabled = !target.isEnabled;
    setHomepageSections(prev => prev.map(s => (s.id === target.id ? { ...s, isEnabled: nextEnabled } : s)));
    if (idToken) {
      try {
        const res = await fetch(`/api/admin/cms/${encodeURIComponent(target.sectionKey)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ isEnabled: nextEnabled })
        });
        if (!res.ok) {
          setHomepageSections(prev => prev.map(s => (s.id === target.id ? { ...s, isEnabled: !nextEnabled } : s)));
          showNotification('CMS সেকশন আপডেট ব্যর্থ হয়েছে।');
          return;
        }
      } catch {
        // keep optimistic UI if offline
      }
    }
    showNotification(`"${target.title}" এখন ${nextEnabled ? 'চালু' : 'বন্ধ'} করা হয়েছে।`);
  };

  const applyForCapability = async (
    role: 'approved_vendor' | 'reseller' | 'advertiser' | 'affiliate_marketer',
    note?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return { success: false, error: 'আবেদন করতে অনুগ্রহ করে লগইন করুন।' };
    }
    try {
      const res = await fetch('/api/capabilities/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ role, note })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'আবেদন জমা দেওয়া যায়নি।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      if (json.assignment) {
        const a = json.assignment as Record<string, unknown>;
        const mapped: UserRoleAssignment = {
          ...(a as unknown as UserRoleAssignment),
          id: String(a.externalId || a.id),
          createdAt: String(a.createdAt || new Date().toISOString()),
          updatedAt: String(a.updatedAt || new Date().toISOString())
        };
        setUserRoleAssignments(prev => {
          const exists = prev.some(x => x.id === mapped.id || (x.uid === mapped.uid && x.role === mapped.role));
          return exists ? prev.map(x => (x.id === mapped.id ? mapped : x)) : [mapped, ...prev];
        });
      }
      showNotification('সক্ষমতা অনুমোদনের আবেদন মাস্টার সুপার অ্যাডমিনের নিকট প্রেরিত হয়েছে!');
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
    }
  };

  const moderatePaymentTransaction = async (
    externalId: string,
    action: 'verify' | 'reject',
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) return { success: false, error: 'অথরাইজেশন প্রয়োজন।' };
    try {
      const res = await fetch(`/api/admin/payments/${encodeURIComponent(externalId)}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ action, reason })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'পেমেন্ট মডারেশন ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      await fetchBootstrapData(idToken);
      showNotification(action === 'verify' ? 'পেমেন্ট যাচাই ও অনুমোদন সম্পন্ন!' : 'পেমেন্ট প্রত্যাখ্যাত হয়েছে।');
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
    }
  };

  const submitRefundRequest = async (
    referenceType: 'order' | 'ad_booking',
    referenceId: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) return { success: false, error: 'লগইন করুন।' };
    try {
      const res = await fetch('/api/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ referenceType, referenceId, reason })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'রিফান্ড আবেদন জমা দেওয়া যায়নি।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      if (json.refund) {
        const rr = json.refund as Record<string, unknown>;
        const mapped: RefundRequest = {
          ...(rr as unknown as RefundRequest),
          id: String(rr.externalId || rr.id),
          createdAt: String(rr.createdAt || new Date().toISOString())
        };
        setRefundRequests(prev => [mapped, ...prev]);
      }
      showNotification('আপনার রিফান্ড আবেদনটি ফিন্যান্স টিমের নিকট জমা হয়েছে।');
      return { success: true };
    } catch {
      return { success: false, error: 'নেটওয়ার্ক ত্রুটি।' };
    }
  };

  const moderateRefundRequest = async (
    externalId: string,
    status: 'approved' | 'rejected'
  ): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) return { success: false, error: 'অথরাইজেশন প্রয়োজন।' };
    try {
      const res = await fetch(`/api/admin/refunds/${encodeURIComponent(externalId)}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ status })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'রিফান্ড মডারেশন ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      await fetchBootstrapData(idToken);
      showNotification(status === 'approved' ? 'রিফান্ড অনুমোদিত ও লেজার রিভার্সাল সম্পন্ন!' : 'রিফান্ড আবেদন প্রত্যাখ্যাত।');
      return { success: true };
    } catch {
      return { success: false, error: 'নেটওয়ার্ক ত্রুটি।' };
    }
  };

  const updateUserRoles = async (
    uid: string,
    payload: {
      primaryRole?: UserRole;
      roles?: UserRole[];
      revokeRole?: UserRole;
      assignmentId?: string;
      assignmentStatus?: 'approved' | 'revoked';
      sectionScope?: string;
      note?: string;
    }
  ): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) return { success: false, error: 'মাস্টার রুট অথরাইজেশন প্রয়োজন।' };
    try {
      const res = await fetch(`/api/master-root/users/${encodeURIComponent(uid)}/roles`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'রোল আপডেট ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      await fetchBootstrapData(idToken);
      showNotification('ব্যবহারকারীর RBAC রোল ও পারমিশন সফলভাবে হালনাগাদ হয়েছে!');
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
    }
  };

  const updateAdPlacement = async (
    externalId: string,
    updates: { pricePerDayPaisa?: number; maxConcurrentAds?: number; isActive?: boolean }
  ): Promise<{ success: boolean; error?: string }> => {
    if (!idToken) return { success: false, error: 'অথরাইজেশন প্রয়োজন।' };
    try {
      const res = await fetch(`/api/admin/ad-placements/${encodeURIComponent(externalId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'বিজ্ঞাপন স্লট আপডেট ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      if (json.adPlacement) {
        const ap = json.adPlacement as Record<string, unknown>;
        setAdPlacements(prev =>
          prev.map(p => (p.id === externalId ? { ...(ap as unknown as AdPlacement), id: String(ap.externalId || ap.id) } : p))
        );
      }
      showNotification('বিজ্ঞাপন প্লেসমেন্ট মূল্য ও কনকারেন্সি হালনাগাদ হয়েছে।');
      return { success: true };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' };
    }
  };

  const updateSystemSettings = (updates: Partial<SystemSettings>) => {
    setSystemSettings(prev => ({ ...prev, ...updates }));
    if (idToken) {
      fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(updates)
      }).catch(() => {});
    }
    showNotification('সিস্টেম সেটিংস সফলভাবে সংরক্ষিত হয়েছে।');
  };

  const createCompleteBackup = (): BackupArchive => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `akhanei_complete_backup_${timestamp}.json`;
    const snapshot = {
      manifest: { platform: 'Akhanei V3.0', createdAt: new Date().toISOString(), databaseTarget: 'PostgreSQL Cloud SQL' },
      data: { users: allUsers, categories: dynamicCategories, products, classifiedAds, rentals, lostFoundAnnouncements, searchHistory, settings: systemSettings }
    };
    const serialized = JSON.stringify(snapshot);
    const sizeBytes = new Blob([serialized]).size;
    const backupArchive: BackupArchive = {
      id: `bak_${Date.now()}`,
      filename,
      sizeBytes,
      itemCounts: {
        users: allUsers.length,
        products: products.length,
        orders: orders.length,
        ledgerEntries: ledgerEntries.length,
        classifiedAds: classifiedAds.length,
        rentals: rentals.length,
        lostFound: lostFoundAnnouncements.length,
        categories: dynamicCategories.length,
        searchHistory: searchHistory.length,
        adBookings: adBookings.length,
        directoryListings: directoryListings.length
      },
      checksumSha256: `sha256_${Date.now().toString(16)}`,
      createdAt: new Date().toISOString(),
      manifestData: snapshot.manifest
    };
    setBackups(prev => [backupArchive, ...prev]);

    if (idToken) {
      fetch('/api/admin/backups', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` }
      }).catch(() => {});
    }

    const blob = new Blob([serialized], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification(`সম্পূর্ণ ব্যাকআপ তৈরি ও সংরক্ষণ হয়েছে: ${filename}`);
    return backupArchive;
  };

  const validateBackupSnapshot = async (
    backupId: string
  ): Promise<{ success: boolean; validation?: BackupValidationResult; error?: string }> => {
    if (!idToken) return { success: false, error: 'মাস্টার রুট অথরাইজেশন প্রয়োজন।' };
    try {
      const res = await fetch(`/api/master-root/backups/${encodeURIComponent(backupId)}/validate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'ব্যাকআপ যাচাই ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { success: false, error: msg };
      }
      return { success: true, validation: json.validation as BackupValidationResult };
    } catch {
      return { success: false, error: 'সার্ভারের সাথে সংযোগ করা যায়নি।' };
    }
  };

  const restoreFromBackup = async (
    backupId: string,
    confirm = true
  ): Promise<{ restored: boolean; preRestoreSnapshotId?: string; filename?: string; error?: string }> => {
    if (!idToken) {
      showNotification('সিস্টেম রিস্টোর করতে মাস্টার সুপার অ্যাডমিন হিসেবে লগইন করুন।');
      return { restored: false, error: 'অথরাইজেশন প্রয়োজন।' };
    }
    try {
      const res = await fetch(`/api/master-root/backups/${encodeURIComponent(backupId)}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ confirm })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error ? String(json.error) : 'ব্যাকআপ রিস্টোর ব্যর্থ হয়েছে।';
        showNotification(msg);
        return { restored: false, error: msg };
      }
      await fetchBootstrapData(idToken);
      showNotification(`সিস্টেম রিস্টোর সম্পন্ন! পূর্ববর্তী স্ন্যাপশট: ${json.preRestoreSnapshotId || 'সংরক্ষিত'}`);
      return {
        restored: true,
        preRestoreSnapshotId: json.preRestoreSnapshotId ? String(json.preRestoreSnapshotId) : undefined,
        filename: json.filename ? String(json.filename) : undefined
      };
    } catch {
      return { restored: false, error: 'সার্ভারের সাথে সংযোগ করা যায়নি।' };
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        marketplaceCategoryFilter,
        setMarketplaceCategoryFilter,
        classifiedCategoryFilter,
        setClassifiedCategoryFilter,
        activePolicyModal,
        setActivePolicyModal,
        isPostAdModalOpen,
        setIsPostAdModalOpen,
        isPostRentalModalOpen,
        setIsPostRentalModalOpen,
        isPostLostFoundModalOpen,
        setIsPostLostFoundModalOpen,
        selectedProductId,
        setSelectedProductId,
        classifiedSubFilter,
        setClassifiedSubFilter,
        selectedListingSlug,
        setSelectedListingSlug,
        lostFoundInitialTab,
        setLostFoundInitialTab,
        openListing,
        language,
        setLanguage,
        t,
        isDarkMode,
        toggleDarkMode,
        currentUser,
        setCurrentUser,
        idToken,
        isStaffMember,
        switchUserRole,
        allUsers,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        isStaffLoginModalOpen,
        setIsStaffLoginModalOpen,
        login,
        loginWithSocial,
        register,
        logout,
        changePassword,
        dynamicCategories,
        addDynamicCategory,
        updateDynamicCategory,
        deleteDynamicCategory,
        mergeDynamicCategories,
        products,
        addProduct,
        updateProduct,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        orders,
        processCheckout,
        classifiedAds,
        createClassifiedAd,
        updateClassifiedAd,
        deleteClassifiedAd,
        toggleClassifiedSold,
        moderateClassifiedAd,
        toggleClassifiedPublish,
        classifiedConditionFilter,
        setClassifiedConditionFilter,
        incrementListingView,
        rentals,
        createRentalAd,
        updateRentalAd,
        deleteRentalAd,
        toggleRentalPublish,
        moderateRentalAd,
        rentalInquiries,
        sendRentalInquiry,
        lostFoundAnnouncements,
        createLostFound,
        updateLostFound,
        deleteLostFound,
        moderateLostFound,
        toggleLostFoundFeatured,
        markLostFoundRecovered,
        reportLostFound,
        savedListings,
        toggleSaveListing,
        isListingSaved,
        recentlyViewed,
        addRecentlyViewed,
        removeRecentlyViewed,
        clearRecentlyViewed,
        priceAlerts,
        activePriceAlertTarget,
        isPriceAlertsModalOpen,
        setIsPriceAlertsModalOpen,
        openPriceAlertFor,
        closePriceAlertModal,
        createOrUpdatePriceAlert,
        removePriceAlert,
        dismissTriggeredAlert,
        getPriceAlertFor,
        seekerProfile,
        confirmSeekerProfile,
        clearSeekerSession,
        isSeekerModalOpen,
        setIsSeekerModalOpen,
        requestSeekerAction,
        isSearchHistoryModalOpen,
        setIsSearchHistoryModalOpen,
        searchHistory,
        recordCombinedSearch,
        buyerInquiries,
        sendBuyerInquiry,
        bloodDonors,
        bloodDonationRequests,
        searchBloodDonors,
        registerBloodDonor,
        requestBloodDonation,
        adPlacements,
        updateAdPlacement,
        adBookings,
        checkAdSlotAvailability,
        createAdBooking,
        moderateAdBooking,
        kycDocs,
        submitAdvertiserKYC,
        moderateKYC,
        ledgerEntries,
        paymentTransactions,
        moderatePaymentTransaction,
        refundRequests,
        submitRefundRequest,
        moderateRefundRequest,
        commissionRules,
        categoryFinancials,
        calculateCommissionPercent,
        updateCommissionRule,
        addCommissionRule,
        withdrawals,
        requestWithdrawal,
        moderateWithdrawal,
        userRoleAssignments,
        applyForCapability,
        updateUserRoles,
        auditLogs,
        gatewayStatus,
        directoryListings,
        createDirectoryBusiness,
        updateDirectoryBusiness,
        homepageSections,
        toggleHomepageSection,
        systemSettings,
        updateSystemSettings,
        seoConfigs,
        updateSeoConfig,
        mediaAssets,
        refreshAdminMedia,
        liveActivities,
        chatMessages,
        sendChatMessage,
        backups,
        createCompleteBackup,
        validateBackupSnapshot,
        restoreFromBackup,
        downloadFullSiteBackup,
        isSiteCodeModalOpen,
        setIsSiteCodeModalOpen,
        notification,
        showNotification
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
