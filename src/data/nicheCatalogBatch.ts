/**
 * @license
 * Etotuku (এখানেই / এতটুকু) — Niche Catalog Batch (Digital, Classifieds, Rentals, Lost & Found)
 */

import {
  DigitalProduct,
  ClassifiedAd,
  RentalListing,
  LostFoundAnnouncement
} from '../types/index.ts';

export const NICHE_DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'prod_niche_1',
    vendorId: 'usr_vendor_tech',
    vendorName: 'বাংলার টেক স্টুডিও',
    isPlatformOwned: false,
    title: 'দর্জি ও বুটিক শপ কাস্টমার মেজারমেন্ট ও অর্ডার ইআরপি (Tailor ERP)',
    slug: 'tailor-boutique-erp-software',
    category: 'scripts',
    description: 'কাস্টমারের মাপ, ডেলিভারি তারিখ ও এসএমএস নোটিফিকেশনসহ আধুনিক টেইলারিং ম্যানেজমেন্ট সফটওয়্যার।',
    features: ['কাস্টম মেজারমেন্ট কার্ড', 'অ্যাডভান্স ও বকেয়া বিলিং', 'ক্লাউড ব্যাকআপ সুবিধা'],
    version: '2.1.0',
    coverImage: '/assets/images/dp_tailor_erp_301_1796073025.jpg',
    previewImages: ['/assets/images/dp_tailor_erp_301_1796073025.jpg'],
    pricePaisa: 249900,
    discountPricePaisa: 189900,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 189900, description: '১টি শোরুম/দোকানের জন্য', downloadLimit: 5 },
      { tier: 'commercial', pricePaisa: 399900, description: 'একাধিক ব্রাঞ্চ ও রিসেল লাইসেন্স', downloadLimit: 25 }
    ],
    fileSizeMb: 28.4,
    fileFormat: 'ZIP / Web App',
    status: 'approved',
    salesCount: 138,
    rating: 4.8,
    reviewsCount: 37,
    resellAllowed: true,
    dropshipAllowed: false,
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-03-14T10:00:00Z'
  },
  {
    id: 'prod_niche_2',
    vendorId: 'usr_master_admin',
    vendorName: 'এতটুকু অফিসিয়াল টিম',
    isPlatformOwned: true,
    title: 'আধুনিক ফার্মেসি পস, মেয়াদোত্তীর্ণ ওষুধ অ্যালার্ট ও স্টক ম্যানেজমেন্ট সিস্টেম',
    slug: 'pharmacy-pos-expiry-alert-system',
    category: 'scripts',
    description: 'বারকোড স্ক্যানার, ব্যাচ-ভিত্তিক মেয়াদ অ্যালার্ট ও সাপ্লায়ার হিসাবসহ পূর্ণাঙ্গ ফার্মেসি সফটওয়্যার।',
    features: ['৩০ দিন আগেই এক্সপায়ারি অ্যালার্ট', 'জেনেরিক নেম সার্চ', 'দৈনিক লাভ-ক্ষতি সামারি'],
    version: '3.0.1',
    coverImage: '/assets/images/dp_pharmacy_pos_401.jpg',
    previewImages: ['/assets/images/dp_pharmacy_pos_401.jpg'],
    pricePaisa: 349900,
    discountPricePaisa: 279900,
    licenseTiers: [
      { tier: 'personal', pricePaisa: 279900, description: '১টি ফার্মেসির জন্য লাইসেন্স', downloadLimit: 5 }
    ],
    fileSizeMb: 36.2,
    fileFormat: 'ZIP / Installer',
    status: 'approved',
    salesCount: 214,
    rating: 4.9,
    reviewsCount: 59,
    resellAllowed: true,
    dropshipAllowed: false,
    createdAt: '2026-03-04T11:00:00Z',
    updatedAt: '2026-03-15T11:00:00Z'
  }
];

export const NICHE_CLASSIFIED_LISTINGS: ClassifiedAd[] = [
  {
    id: 'ad_niche_1',
    listingType: 'USED_PRODUCT',
    userId: 'usr_seller_rahim',
    sellerName: 'মমিনুল ইসলাম',
    sellerPhone: '01733998811',
    sellerWhatsApp: '8801733998811',
    title: 'ব্যবহৃত Veloce Outrage গিয়ার বাইসাইকেল (অ্যালুমিনিয়াম ফ্রেম)',
    slug: 'used-veloce-outrage-bicycle-rajshahi',
    category: 'used_vehicles',
    subcategory: 'used-bicycles',
    brand: 'Veloce',
    model: 'Outrage 602',
    purchaseYear: '2025',
    usageDuration: '৭ মাস',
    division: 'Rajshahi',
    district: 'Rajshahi',
    upazila: 'Boalia',
    pricePaisa: 1650000,
    isNegotiable: true,
    condition: 'like_new',
    description: 'শিম্যানো অরিজিনাল গিয়ার ও হাইড্রোলিক ডিস্ক ব্রেকসহ খুব কম ব্যবহৃত সাইকেল।',
    images: ['/assets/images/used_veloce_gear_bicycle_1796073010.jpg'],
    status: 'approved',
    isFeatured: false,
    isTopAd: false,
    isUrgent: false,
    isPublished: true,
    viewCount: 140,
    createdAt: '2026-03-13T10:00:00Z',
    expiresAt: '2026-09-13T10:00:00Z'
  }
];

export const NICHE_RENTAL_LISTINGS: RentalListing[] = [
  {
    id: 'rent_niche_1',
    listingType: 'RENTAL',
    userId: 'usr_seller_rahim',
    ownerName: 'হাসিব এগ্রো সার্ভিস',
    ownerPhone: '01744112299',
    ownerWhatsApp: '8801744112299',
    ownerAddress: 'শেরপুর, বগুড়া',
    title: 'ধান কাটার অত্যাধুনিক কম্বাইন হারভেস্টার মেশিন ঘণ্টা ও দৈনিক ভাড়া',
    slug: 'combine-harvester-machine-rent-bogura',
    category: 'agri_farm_rural',
    subcategory: 'combine-harvester',
    subTypeLabel: 'কম্বাইন হারভেস্টার ও ট্রাক্টর',
    division: 'Rajshahi',
    district: 'Bogura',
    upazila: 'Sherpur',
    rentAmountPaisa: 220000,
    rentBasis: 'hourly',
    pricingTerm: 'negotiable',
    advanceType: 'no_advance',
    advanceNote: 'বিঘা বা ঘণ্টা হিসেবে কাজের পর ভাড়া পরিশোধ',
    description: 'অপারেটরসহ দ্রুত ধান কাটা ও মাড়াই করার জন্য কম্বাইন হারভেস্টার। বগুড়া ও আশেপাশের জেলায় সার্ভিস দেওয়া হয়।',
    images: ['/assets/images/rent_combine_harvester_field_423.jpg'],
    isPublished: true,
    isDemo: false,
    status: 'approved',
    isFeatured: false,
    viewCount: 185,
    createdAt: '2026-03-10T07:30:00Z'
  }
];

export const NICHE_LOST_FOUND_POSTS: LostFoundAnnouncement[] = [
  {
    id: 'lf_niche_1',
    slug: 'found-brta-driving-license-mirpur-10',
    userId: 'usr_customer_demo',
    publisherName: 'জাহিদ হাসান',
    publisherPhone: '01817665544',
    showPhonePublicly: true,
    reportType: 'found',
    title: 'BRTA স্মার্ট ড্রাইভিং লাইসেন্স কার্ড পাওয়া গেছে (মিরপুর ১০ গোলচত্বর)',
    category: 'documents',
    subcategory: 'driving-license',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Mirpur',
    areaLandmark: 'মিরপুর ১০ মেট্রো স্টেশনের নিচে',
    incidentDate: '2026-03-15',
    isDateUnknown: false,
    description: 'ফুটওভার ব্রিজের পাশে একটি স্মার্ট ড্রাইভিং লাইসেন্স পাওয়া গেছে। সঠিক নাম ও জন্মতারিখ জানিয়ে সংগ্রহ করুন।',
    images: ['/assets/images/lf_driving_license_card_1796073023.jpg'],
    blurSensitiveImages: true,
    status: 'published',
    isFeatured: false,
    isDemo: false,
    approvalHistory: [
      { action: 'approved', actorName: 'এতটুকু মডারেশন', actorRole: 'admin', timestamp: '2026-03-15T15:00:00Z' }
    ],
    reportsCount: 0,
    createdAt: '2026-03-15T14:30:00Z',
    updatedAt: '2026-03-15T15:00:00Z'
  }
];
