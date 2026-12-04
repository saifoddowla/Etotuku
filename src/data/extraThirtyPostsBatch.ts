/**
 * @license
 * Etotuku (এখানেই / এতটুকু) — Extra Batch Seed Posts
 */

import {
  DigitalProduct,
  ClassifiedAd,
  RentalListing,
  LostFoundAnnouncement,
  BusinessDirectoryListing
} from '../types/index.ts';

export const EXTRA_DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'prod_ext_1',
    vendorId: 'usr_vendor_tech',
    vendorName: 'বাংলার টেক স্টুডিও',
    isPlatformOwned: false,
    title: 'এডুব্যাংলা স্কুল ও কোচিং ম্যানেজমেন্ট ফুল ইআরপি সিস্টেম',
    slug: 'edubangla-school-coaching-erp-system',
    category: 'scripts',
    description: 'হাজিরা, ফি কালেকশন, এসএমএস এবং ফলাফল কার্ড জেনারেশনসহ শিক্ষাপ্রতিষ্ঠান ম্যানেজমেন্ট সফটওয়্যার।',
    features: ['অটোমেটিক আইডি ও অ্যাডমিট কার্ড', 'অভিভাবক পোর্টাল', 'বাংলা-ইংরেজি রিপোর্ট'],
    version: '3.2.0',
    coverImage: '/assets/images/edubangla_school_erp_1794989911313.jpg',
    previewImages: ['/assets/images/edubangla_school_erp_1794989911313.jpg'],
    pricePaisa: 399900,
    discountPricePaisa: 299900,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 299900, description: '১টি প্রতিষ্ঠানের জন্য', downloadLimit: 5 }
    ],
    fileSizeMb: 54.0,
    fileFormat: 'ZIP / Node + SQLite',
    status: 'approved',
    salesCount: 112,
    rating: 4.8,
    reviewsCount: 29,
    resellAllowed: true,
    dropshipAllowed: false,
    createdAt: '2026-03-03T10:00:00Z',
    updatedAt: '2026-03-14T10:00:00Z'
  },
  {
    id: 'prod_ext_2',
    vendorId: 'usr_vendor_gadgets',
    vendorName: 'ঢাকা স্মার্ট গ্যাজেট হাব',
    isPlatformOwned: false,
    title: 'স্মার্ট ওয়াইফাই ডোর লক ও সিকিউরিটি সেন্সর কিট (ফিঙ্গারপ্রিন্ট + অ্যাপ)',
    slug: 'smart-wifi-door-lock-security-kit',
    category: 'new_goods',
    description: 'বাসা ও অফিসের নিরাপত্তায় মোবাইল অ্যাপ, পিন এবং ফিঙ্গারপ্রিন্ট সুবিধাসম্পন্ন স্মার্ট ডোর লক।',
    features: ['টুইয়া / স্মার্ট লাইফ অ্যাপ কন্ট্রোল', 'ইমার্জেন্সি USB-C পাওয়ার', '১২ মাস ওয়ারেন্টি'],
    version: '2026',
    coverImage: '/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg',
    previewImages: ['/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg'],
    pricePaisa: 890000,
    discountPricePaisa: 750000,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 750000, description: 'কমপ্লিট কিট + ইনস্টলেশন গাইড', downloadLimit: 5 }
    ],
    fileSizeMb: 2.0,
    fileFormat: 'Physical Smart Kit',
    status: 'approved',
    salesCount: 89,
    rating: 4.7,
    reviewsCount: 24,
    resellAllowed: true,
    dropshipAllowed: true,
    createdAt: '2026-03-06T12:00:00Z',
    updatedAt: '2026-03-16T12:00:00Z'
  }
];

export const EXTRA_CLASSIFIED_LISTINGS: ClassifiedAd[] = [
  {
    id: 'ad_ext_1',
    listingType: 'NEW_PRODUCT',
    userId: 'usr_vendor_gadgets',
    sellerName: 'অফিস ফার্নিচার স্টুডিও',
    sellerPhone: '01755001122',
    sellerWhatsApp: '8801755001122',
    title: 'নতুন এর্গোনমিক মেশ অফিস ও গেমিং চেয়ার (অ্যাডজাস্টেবল হেডরেস্ট)',
    slug: 'new-ergonomic-mesh-office-chair-dhaka',
    category: 'new_furniture',
    subcategory: 'ergonomic-chairs',
    brand: 'ErgoBD',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Badda',
    pricePaisa: 1150000,
    isNegotiable: false,
    condition: 'new',
    description: 'দীর্ঘসময় কম্পিউটারে কাজের জন্য আরামদায়ক ব্যাক সাপোর্টযুক্ত নতুন এর্গোনমিক অফিস চেয়ার।',
    images: ['/assets/images/new_ergonomic_office_chair_408.jpg'],
    status: 'approved',
    isFeatured: true,
    isTopAd: false,
    isUrgent: false,
    isPublished: true,
    viewCount: 215,
    createdAt: '2026-03-11T10:00:00Z',
    expiresAt: '2026-09-11T10:00:00Z'
  },
  {
    id: 'ad_ext_2',
    listingType: 'USED_PRODUCT',
    userId: 'usr_seller_rahim',
    sellerName: 'শামীম রেজা',
    sellerPhone: '01922334455',
    sellerWhatsApp: '8801922334455',
    title: 'ব্যবহৃত Yamaha F310 অ্যাকোস্টিক গিটার ও প্যাডেড ব্যাগ',
    slug: 'used-yamaha-f310-acoustic-guitar',
    category: 'used_fashion_lifestyle',
    subcategory: 'used-instruments',
    brand: 'Yamaha',
    model: 'F310',
    purchaseYear: '2025',
    usageDuration: '৫ মাস',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Mohammadpur',
    pricePaisa: 1350000,
    isNegotiable: true,
    condition: 'like_new',
    description: 'খুব কম ব্যবহৃত অরিজিনাল ইয়ামাহা গিটার। সাথে গিটার ব্যাগ ও ক্যাপো দেওয়া হবে।',
    images: ['/assets/images/used_yamaha_acoustic_guitar_1796073014.jpg'],
    status: 'approved',
    isFeatured: false,
    isTopAd: false,
    isUrgent: false,
    isPublished: true,
    viewCount: 160,
    createdAt: '2026-03-13T16:00:00Z',
    expiresAt: '2026-09-13T16:00:00Z'
  }
];

export const EXTRA_RENTAL_LISTINGS: RentalListing[] = [
  {
    id: 'rent_ext_1',
    listingType: 'RENTAL',
    userId: 'usr_vendor_tech',
    ownerName: 'কনসার্ট অ্যান্ড সাউন্ড বিডি',
    ownerPhone: '01844556677',
    ownerWhatsApp: '8801844556677',
    ownerAddress: 'নাসিরাবাদ, চট্টগ্রাম',
    title: 'JBL সাউন্ড সিস্টেম, ওয়্যারলেস মাইক ও সাইলেন্ট জেনারেটর ইভেন্ট ভাড়া',
    slug: 'jbl-sound-system-generator-rent-ctg',
    category: 'sound_light_entertainment',
    subcategory: 'jbl-sound-system',
    subTypeLabel: 'JBL সাউন্ড সিস্টেম ও মাইক',
    division: 'Chattogram',
    district: 'Chattogram',
    upazila: 'Nasirabad',
    rentAmountPaisa: 950000,
    rentBasis: 'event',
    pricingTerm: 'negotiable',
    advanceType: 'fixed_advance',
    advanceAmountPaisa: 250000,
    advanceNote: 'সাউন্ড ইঞ্জিনিয়ারসহ সেটআপ',
    description: 'কনসার্ট, বিয়ে ও সেমিনারের জন্য অরিজিনাল জেবিএল স্পিকার, মিক্সার ও সাউন্ডপ্রুফ জেনারেটর।',
    images: ['/assets/images/jbl_sound_generator_rent_1794989944537.jpg'],
    isPublished: true,
    status: 'approved',
    isFeatured: true,
    viewCount: 230,
    createdAt: '2026-03-12T10:00:00Z'
  }
];

export const EXTRA_LOST_FOUND_POSTS: LostFoundAnnouncement[] = [
  {
    id: 'lf_ext_1',
    slug: 'lost-green-pet-parrot-dhanmondi',
    userId: 'usr_customer_demo',
    publisherName: 'রাফিয়া সুলতানা',
    publisherPhone: '01799887755',
    showPhonePublicly: true,
    reportType: 'lost',
    title: 'কথা বলা সবুজ টিয়া পাখি উড়ে গেছে (ধানমন্ডি লেক সংলগ্ন)',
    category: 'pets',
    subcategory: 'pet-bird',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    areaLandmark: 'ধানমন্ডি রবীন্দ্র সরোবর সংলগ্ন',
    incidentDate: '2026-03-15',
    isDateUnknown: false,
    description: 'পোষা সবুজ টিয়া পাখিটি শনিবার সকালে বারান্দা থেকে উড়ে গেছে। কারো কাছে নিরাপদ থাকলে অনুগ্রহ করে জানান।',
    images: ['/assets/images/lf_green_pet_parrot_1796073022.jpg'],
    blurSensitiveImages: false,
    status: 'published',
    isFeatured: true,
    isDemo: false,
    approvalHistory: [
      { action: 'approved', actorName: 'এতটুকু মডারেশন', actorRole: 'admin', timestamp: '2026-03-15T18:00:00Z' }
    ],
    reportsCount: 0,
    createdAt: '2026-03-15T17:30:00Z',
    updatedAt: '2026-03-15T18:00:00Z'
  }
];

export const EXTRA_BUSINESS_DIRECTORY: BusinessDirectoryListing[] = [
  {
    id: 'biz_ext_1',
    businessName: 'বরেন্দ্র কোল্ড স্টোরেজ ও এগ্রো সাপ্লাই',
    category: 'কৃষি ও কোল্ড স্টোরেজ',
    division: 'Rajshahi',
    district: 'Bogura',
    address: 'শিবগঞ্জ হাইওয়ে, বগুড়া',
    phone: '01715-223344',
    whatsapp: '8801715223344',
    email: 'agro@etotuku.com',
    description: 'আলু, বীজ ও মৌসুমি সবজি সংরক্ষণের জন্য আধুনিক তাপমাত্রা নিয়ন্ত্রিত কোল্ড স্টোরেজ সুবিধা।',
    logoUrl: '/assets/images/biz_barendra_cold_logo_1794989950795.jpg',
    isVerified: true,
    isPremium: false,
    establishedYear: 2018,
    rating: 4.8,
    reviewsCount: 64,
    createdAt: '2026-02-18T09:00:00Z'
  },
  {
    id: 'biz_ext_2',
    businessName: 'সুন্দরবন রিয়েলটি ও প্রপার্টি কনসালটেন্টস',
    category: 'রিয়েল এস্টেট ও প্রপার্টি',
    division: 'Khulna',
    district: 'Khulna',
    address: 'শিব বাড়ি মোড়, খুলনা',
    phone: '01918-776655',
    whatsapp: '8801918776655',
    email: 'realty@etotuku.com',
    description: 'খুলনা ও ঢাকায় যাচাইকৃত জমির প্লট, ফ্ল্যাট এবং বাণিজ্যিক স্পেস ক্রয়-বিক্রয় ও ভাড়ার বিশ্বস্ত পার্টনার।',
    logoUrl: '/assets/images/biz_sundarban_realty_logo_1794989951827.jpg',
    isVerified: true,
    isPremium: true,
    establishedYear: 2020,
    rating: 4.9,
    reviewsCount: 83,
    createdAt: '2026-02-24T10:00:00Z'
  }
];
