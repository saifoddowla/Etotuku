/**
 * @license
 * Etotuku (এখানেই / এতটুকু) — Batch 2 Catalog Seed Posts
 */

import {
  DigitalProduct,
  ClassifiedAd,
  RentalListing,
  LostFoundAnnouncement,
  BusinessDirectoryListing
} from '../types/index.ts';

export const BATCH2_DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'prod_b2_1',
    vendorId: 'usr_vendor_tech',
    vendorName: 'বাংলার টেক স্টুডিও',
    isPlatformOwned: false,
    title: 'আধুনিক ই-লার্নিং ও অনলাইন কোর্স প্ল্যাটফর্ম থিম (Next.js + Video Vault)',
    slug: 'elearning-online-course-platform-theme',
    category: 'themes',
    description: 'ভিডিও কোর্স, কুইজ, সার্টিফিকেট এবং স্টুডেন্ট ড্যাশবোর্ডসহ পূর্ণাঙ্গ এডটেক ওয়েবসাইট টেমপ্লেট।',
    features: ['অটো সার্টিফিকেট জেনারেটর', 'লাইভ ও রেকর্ডেড ক্লাস সাপোর্ট', 'মোবাইল রেসপনসিভ UI'],
    version: '2.5.0',
    coverImage: '/assets/images/dp_elearning_theme_402.jpg',
    previewImages: ['/assets/images/dp_elearning_theme_402.jpg'],
    pricePaisa: 320000,
    discountPricePaisa: 245000,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 245000, description: '১টি একাডেমির জন্য লাইসেন্স', downloadLimit: 5 },
      { tier: 'commercial', pricePaisa: 520000, description: 'এজেন্সি ও মাল্টি-ক্লায়েন্ট লাইসেন্স', downloadLimit: 25 }
    ],
    fileSizeMb: 31.8,
    fileFormat: 'ZIP / React + TS',
    status: 'approved',
    salesCount: 147,
    rating: 4.8,
    reviewsCount: 38,
    resellAllowed: true,
    dropshipAllowed: false,
    createdAt: '2026-03-08T10:00:00Z',
    updatedAt: '2026-03-17T10:00:00Z'
  },
  {
    id: 'prod_b2_2',
    vendorId: 'usr_master_admin',
    vendorName: 'এতটুকু অফিসিয়াল টিম',
    isPlatformOwned: true,
    title: 'গার্মেন্টস মার্চেন্ডাইজিং, কস্টিং ও প্রোডাকশন শিট মাস্টার বান্ডেল',
    slug: 'garments-merchandising-costing-excel-bundle',
    category: 'templates',
    description: 'ফ্যাব্রিক কনসাম্পশন, এলসি কস্টিং এবং শিপিং ডকুমেন্টেশন অটোমেশনের প্রফেশনাল এক্সেল সুইট।',
    features: ['নিট ও ওভেন কস্টিং শিট', 'টাইম অ্যান্ড অ্যাকশন (TNA) ক্যালেন্ডার', 'অটোমেটিক প্যাকিং লিস্ট'],
    version: '3.0.0',
    coverImage: '/assets/images/dp_garments_sheet_403.jpg',
    previewImages: ['/assets/images/dp_garments_sheet_403.jpg'],
    pricePaisa: 140000,
    discountPricePaisa: 95000,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 95000, description: 'ব্যক্তিগত ও মার্চেন্ডাইজার ব্যবহার', downloadLimit: 10 }
    ],
    fileSizeMb: 12.6,
    fileFormat: 'XLSX / Macro Free',
    status: 'approved',
    salesCount: 234,
    rating: 4.9,
    reviewsCount: 62,
    resellAllowed: false,
    dropshipAllowed: false,
    createdAt: '2026-03-09T12:00:00Z',
    updatedAt: '2026-03-18T12:00:00Z'
  }
];

export const BATCH2_CLASSIFIED_LISTINGS: ClassifiedAd[] = [
  {
    id: 'ad_b2_1',
    listingType: 'USED_PRODUCT',
    userId: 'usr_seller_rahim',
    sellerName: 'জুবায়ের আলম',
    sellerPhone: '01788991100',
    sellerWhatsApp: '8801788991100',
    title: 'ব্যবহৃত Casio Edifice ক্রোনোগ্রাফ ঘড়ি (অরিজিনাল বক্স ও রসিদসহ)',
    slug: 'used-casio-edifice-chronograph-watch-dhaka',
    category: 'used_fashion_lifestyle',
    subcategory: 'used-watches',
    brand: 'Casio',
    model: 'Edifice EFV-540D',
    purchaseYear: '2025',
    usageDuration: '৪ মাস',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Gulshan',
    pricePaisa: 980000,
    isNegotiable: true,
    condition: 'like_new',
    description: 'শো-রুম থেকে কেনা ১০০% অরিজিনাল ক্যাসিও এডিফিস স্টেইনলেস স্টিল ঘড়ি।',
    images: ['/assets/images/used_casio_edifice_watch_415.jpg'],
    status: 'approved',
    isFeatured: false,
    isTopAd: false,
    isUrgent: false,
    isPublished: true,
    viewCount: 132,
    createdAt: '2026-03-14T11:00:00Z',
    expiresAt: '2026-09-14T11:00:00Z'
  },
  {
    id: 'ad_b2_2',
    listingType: 'NEW_PRODUCT',
    userId: 'usr_vendor_gadgets',
    sellerName: 'স্পোর্টস ও ফিটনেস বিডি',
    sellerPhone: '01855667799',
    sellerWhatsApp: '8801855667799',
    title: 'নতুন ৩০ কেজি অ্যাডজাস্টেবল ডাম্বেল ও হোম ফিটনেস সেট',
    slug: 'new-30kg-adjustable-dumbbell-fitness-set',
    category: 'new_sports_fitness',
    subcategory: 'gym-dumbbell',
    brand: 'FitPro BD',
    division: 'Dhaka',
    district: 'Narayanganj',
    upazila: 'Narayanganj Sadar',
    pricePaisa: 480000,
    isNegotiable: false,
    condition: 'new',
    description: 'হোম ওয়ার্কআউটের জন্য ডাম্বেল ও বারবেল কনভার্টারসহ ৩০ কেজির সম্পূর্ণ ফিটনেস সেট।',
    images: ['/assets/images/new_dumbbell_fitness_set_410.jpg'],
    status: 'approved',
    isFeatured: false,
    isTopAd: false,
    isUrgent: false,
    isPublished: true,
    viewCount: 175,
    createdAt: '2026-03-15T13:00:00Z',
    expiresAt: '2026-09-15T13:00:00Z'
  }
];

export const BATCH2_RENTAL_LISTINGS: RentalListing[] = [
  {
    id: 'rent_b2_1',
    listingType: 'RENTAL',
    userId: 'usr_seller_rahim',
    ownerName: 'কামাল অ্যান্ড ব্রাদার্স',
    ownerPhone: '01722998844',
    ownerWhatsApp: '8801722998844',
    ownerAddress: 'বসুন্ধরা আবাসিক এলাকা, ঢাকা',
    title: 'ইভেন্ট ও সেমিনারের জন্য স্ট্যান্ডিং এসি (৪ টন) ও ৬৫" স্মার্ট টিভি ভাড়া',
    slug: 'standing-ac-65inch-smart-tv-rent-bashundhara',
    category: 'home_electronics_appliances',
    subcategory: 'standing-ac-tv',
    subTypeLabel: 'ইভেন্ট স্ট্যান্ডিং এসি ও স্মার্ট টিভি',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Bashundhara',
    rentAmountPaisa: 550000,
    rentBasis: 'daily',
    pricingTerm: 'negotiable',
    advanceType: 'deposit_negotiable',
    advanceNote: 'ইনস্টলেশন ও পরিবহন সুবিধা আলোচনা সাপেক্ষে',
    description: 'ইনডোর প্রোগ্রাম, ওয়েডিং হল ও কর্পোরেট স্টলের জন্য ৪ টন স্ট্যান্ডিং এসি এবং এলইডি টিভি।',
    images: ['/assets/images/rent_smart_tv_standing_ac_421.jpg'],
    isPublished: true,
    status: 'approved',
    isFeatured: false,
    viewCount: 145,
    createdAt: '2026-03-14T09:00:00Z'
  }
];

export const BATCH2_LOST_FOUND_POSTS: LostFoundAnnouncement[] = [
  {
    id: 'lf_b2_1',
    slug: 'found-silver-tablet-smart-watch-gulshan',
    userId: 'usr_customer_demo',
    publisherName: 'তানজিমুল ইসলাম',
    publisherPhone: '01677889911',
    showPhonePublicly: true,
    reportType: 'found',
    title: 'সিলভার রঙের ট্যাবলেট পাওয়া গেছে (গুলশান ২ সার্কেল)',
    category: 'electronics',
    subcategory: 'smartphone',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Gulshan',
    areaLandmark: 'গুলশান ২ গোলচত্বর সংলগ্ন ক্যাফে',
    incidentDate: '2026-03-16',
    isDateUnknown: false,
    description: 'ক্যাফে টেবিলে ফেলে যাওয়া একটি সিলভার কালার ট্যাবলেট পাওয়া গেছে। লক স্ক্রিন ও সিরিয়াল নম্বর মিলিয়ে মালিক সংগ্রহ করুন।',
    images: ['/assets/images/lf_found_silver_tablet_425.jpg'],
    blurSensitiveImages: false,
    status: 'published',
    isFeatured: false,
    isDemo: false,
    approvalHistory: [
      { action: 'approved', actorName: 'এতটুকু মডারেশন', actorRole: 'admin', timestamp: '2026-03-16T14:00:00Z' }
    ],
    reportsCount: 0,
    createdAt: '2026-03-16T13:00:00Z',
    updatedAt: '2026-03-16T14:00:00Z'
  }
];

export const BATCH2_BUSINESS_DIRECTORY: BusinessDirectoryListing[] = [
  {
    id: 'biz_b2_1',
    businessName: 'খুলনা অ্যাকোয়া অ্যান্ড সি-ফুড এক্সপোর্ট',
    category: 'মৎস্য ও হিমায়িত খাদ্য রপ্তানি',
    division: 'Khulna',
    district: 'Khulna',
    address: 'রূপসা ঘাট রোড, খুলনা',
    phone: '01733-556677',
    whatsapp: '8801733556677',
    email: 'aqua@etotuku.com',
    description: 'চিংড়ি ও মিঠাপানির মাছ প্রসেসিং এবং সারা দেশে ফ্রোজেন সাপ্লাই চেইন সেবা।',
    logoUrl: '/assets/images/biz_khulna_aqua_427.jpg',
    isVerified: true,
    isPremium: false,
    establishedYear: 2016,
    rating: 4.7,
    reviewsCount: 47,
    createdAt: '2026-02-28T11:00:00Z'
  },
  {
    id: 'biz_b2_2',
    businessName: 'ময়মনসিংহ সোলার এনার্জি অ্যান্ড ইঞ্জিনিয়ারিং',
    category: 'সোলার পাওয়ার ও গ্রিন এনার্জি',
    division: 'Mymensingh',
    district: 'Mymensingh',
    address: 'চরপাড়া মোড়, ময়মনসিংহ',
    phone: '01822-998877',
    whatsapp: '8801822998877',
    email: 'solar@etotuku.com',
    description: 'বাড়ি, খামার ও শিল্প প্রতিষ্ঠানে সোলার প্যানেল, ইনভার্টার এবং সোলার সেচ পাম্প স্থাপনকারী প্রতিষ্ঠান।',
    logoUrl: '/assets/images/biz_mymensingh_solar_428.jpg',
    isVerified: true,
    isPremium: false,
    establishedYear: 2021,
    rating: 4.8,
    reviewsCount: 39,
    createdAt: '2026-03-02T12:00:00Z'
  }
];
