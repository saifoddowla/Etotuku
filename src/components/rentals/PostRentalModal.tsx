/**
 * @license
 * Akhanei (এখানেই) — Rental Advertisement Submission Modal
 * Covers 23 Master Rental Categories A–W, Subcategories, 8 Durations, 7 Pricing/Advance Terms,
 * Security Deposit/Delivery/Installation/Policies, Full Advertiser Details, MultiImageUploader & Publish ON/OFF.
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { MASTER_RENTAL_CATEGORIES } from '../../data/masterCategories';
import { RentalAdvanceType, RentalCategory, RentBasis, RentPricingTerm } from '../../types';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { PlusCircle, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';

interface PostRentalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GALLERY_PRESETS = [
  { label: 'ফার্নিশড রুম / সিট', url: '/assets/images/rental_furnished_room_bd_1794560616248.jpg' },
  { label: 'ফ্যামিলি ফ্ল্যাট / বাড়ি', url: '/assets/images/classified_flat_living_dhanmondi_1794560621662.jpg' },
  { label: 'গুদাম / সামিয়ানা', url: '/assets/images/rental_warehouse_storage_bd_1794560616530.jpg' },
  { label: 'বাণিজ্যিক জমি / প্লট', url: '/assets/images/classified_land_plot_dhaka_1794560619850.jpg' },
  { label: 'দোকান / শোরুম', url: '/assets/images/rental_retail_shop_market_1794560617103.jpg' },
  { label: 'হোটেল / রিসোর্ট রুম', url: '/assets/images/rental_hotel_resort_room_1794560617826.jpg' },
  { label: 'মোটর সাইকেল / গাড়ি', url: '/assets/images/classified_suv_honda_vezel_1794560618333.jpg' },
  { label: 'ক্যামেরা / ইভেন্ট গিয়ার', url: '/assets/images/classified_mirrorless_camera_kit_1794560619601.jpg' },
  { label: 'ওয়েবসাইট / সফটওয়্যার', url: '/assets/images/rental_website_domain_saas_1794560618557.jpg' },
  { label: 'পশু-পাখি ও গবাদিপশু', url: '/assets/images/rental_livestock_farm_birds_1794560619165.jpg' }
];

export const PostRentalModal: React.FC<PostRentalModalProps> = ({ isOpen, onClose }) => {
  const { createRentalAd, currentUser, idToken, systemSettings, dynamicCategories } = useApp();

  const [category, setCategory] = useState<RentalCategory>(MASTER_RENTAL_CATEGORIES[0].id);
  const [subcategory, setSubcategory] = useState<string>(MASTER_RENTAL_CATEGORIES[0].subcategories[0]?.slug || '');
  const [subTypeLabel, setSubTypeLabel] = useState(MASTER_RENTAL_CATEGORIES[0].subcategories[0]?.nameBn || 'রুম ভাড়া');
  const [title, setTitle] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Mirpur');
  const [rentBdt, setRentBdt] = useState('');
  const [rentBasis, setRentBasis] = useState<RentBasis>('monthly');
  const [pricingTerm, setPricingTerm] = useState<RentPricingTerm>('negotiable');
  const [advanceType, setAdvanceType] = useState<RentalAdvanceType>('negotiable');
  const [advanceBdt, setAdvanceBdt] = useState('');
  const [securityDepositBdt, setSecurityDepositBdt] = useState('');
  const [isDepositRefundable, setIsDepositRefundable] = useState<boolean>(true);
  const [deliveryChargeBdt, setDeliveryChargeBdt] = useState('');
  const [installationChargeBdt, setInstallationChargeBdt] = useState('');
  const [minDurationLabel, setMinDurationLabel] = useState('');
  const [damagePolicy, setDamagePolicy] = useState('');
  const [lateReturnPolicy, setLateReturnPolicy] = useState('');
  const [rentalAgreement, setRentalAgreement] = useState('');
  const [advanceNote, setAdvanceNote] = useState('সম্ভাব্য অগ্রিম আলোচনা সাপেক্ষে নির্ধারণ করা যাবে');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([MASTER_RENTAL_CATEGORIES[0].defaultImage]);

  // Full Rental Advertiser Details
  const [ownerName, setOwnerName] = useState(currentUser?.name || '');
  const [ownerPhone, setOwnerPhone] = useState(currentUser?.phone || '');
  const [ownerWhatsApp, setOwnerWhatsApp] = useState(currentUser?.phone?.replace(/\s+/g, '') || '');
  const [ownerEmail, setOwnerEmail] = useState(currentUser?.email || '');
  const [ownerAddress, setOwnerAddress] = useState('');
  const [ownerNidLast4, setOwnerNidLast4] = useState('');

  // Contextual Specs & Video Preview
  const [customSpecs, setCustomSpecs] = useState<Record<string, string>>({});
  const [videoUrl, setVideoUrl] = useState('');

  // Advertiser Publish ON/OFF Preference
  const [wantAutoPublish, setWantAutoPublish] = useState<boolean>(true);
  const [isFeatured, setIsFeatured] = useState<boolean>(false);

  const contextualSpecFields = useMemo(() => {
    if (['house_accommodation', 'land_space_structures', 'shop_commercial_business', 'building_special_parts'].includes(category)) {
      return [
        { key: 'আয়তন / সাইজ (স্কয়ার ফিট / শতাংশ)', placeholder: 'যেমন: ১২০০ বর্গফুট / ৫ কাঠা' },
        { key: 'রুম / বেডরুম সংখ্যা', placeholder: 'যেমন: ৩ বেড, ২ বাথ / খোলা স্পেস' },
        { key: 'তলা / ফ্লোর অবস্থান', placeholder: 'যেমন: ৪র্থ তলা / গ্রাউন্ড ফ্লোর' },
        { key: 'ফার্নিশিং ও পার্কিং সুবিধা', placeholder: 'যেমন: সেমি-ফার্নিশড, গ্যারেজ ও লিফট আছে' }
      ];
    }
    if (category === 'vehicles_transport') {
      return [
        { key: 'ব্র্যান্ড ও মডেল', placeholder: 'যেমন: Toyota Axio / Honda CB' },
        { key: 'মডেল বছর', placeholder: 'যেমন: ২০১৯' },
        { key: 'জ্বালানি ও ট্রান্সমিশন', placeholder: 'যেমন: অকটেন/সিএনজি · অটোমেটিক' },
        { key: 'ড্রাইভার সুবিধা', placeholder: 'যেমন: ড্রাইভারসহ / ড্রাইভার ছাড়া' }
      ];
    }
    if (
      [
        'camera_photography',
        'home_electronics_appliances',
        'sound_light_entertainment',
        'agri_farm_rural',
        'construction_industrial',
        'sports_gym_hobby',
        'medical_healthcare',
        'factory_workshop_equipment',
        'education_office_training'
      ].includes(category)
    ) {
      return [
        { key: 'ব্র্যান্ড ও মডেল', placeholder: 'যেমন: Sony Alpha / Caterpillar / Honda' },
        { key: 'ক্ষমতা / পাওয়ার / ধারণক্ষমতা', placeholder: 'যেমন: ৫ কিলোওয়াট / ৪কে রেজোলিউশন' },
        { key: 'কন্ডিশন ও সাথে কী কী পাবেন', placeholder: 'যেমন: একদম নতুনের মতো, ব্যাটারি ও কেসসহ' }
      ];
    }
    if (['shamiana_pandal_events', 'decorator_inauguration', 'drama_cinema_cultural'].includes(category)) {
      return [
        { key: 'অতিথি / ইউনিট ধারণক্ষমতা', placeholder: 'যেমন: ৫০০ জন / সম্পূর্ণ প্যাকেজ' },
        { key: 'প্যান্ডেল ও লাইটিং কভারেজ', placeholder: 'যেমন: ওয়াটারপ্রুফ প্যান্ডেল ও এলইডি' },
        { key: 'সেটআপ ও ডেলিভারি অন্তর্ভুক্ত?', placeholder: 'যেমন: হ্যাঁ, আমাদের টিম সেটআপ করে দেবে' }
      ];
    }
    return [
      { key: 'ব্র্যান্ড / মডেল / ধরন', placeholder: 'প্রযোজ্য হলে উল্লেখ করুন' },
      { key: 'অতিরিক্ত শর্ত বা অন্তর্ভুক্ত সামগ্রী', placeholder: 'যেমন: সাথে আনুষঙ্গিক সরঞ্জাম থাকবে' }
    ];
  }, [category]);

  const rentalCategories = useMemo(() => {
    const dynRentals = dynamicCategories.filter(c => c.listingType === 'RENTAL' && c.isActive);
    const seen = new Set(MASTER_RENTAL_CATEGORIES.map(c => c.id));
    const extras = dynRentals
      .filter(d => !seen.has(d.id.replace(/^cat_/, '')) && !MASTER_RENTAL_CATEGORIES.some(m => m.slug === d.slug))
      .map(d => ({
        id: d.slug,
        slug: d.slug,
        nameBn: d.nameBn,
        defaultImage: d.imageUrl || GALLERY_PRESETS[0].url,
        subcategories: d.subcategories || []
      }));
    return [...MASTER_RENTAL_CATEGORIES, ...extras];
  }, [dynamicCategories]);

  const activeSubcategories = useMemo(() => {
    const found = rentalCategories.find(c => c.id === category || c.slug === category);
    return found?.subcategories || [];
  }, [category, rentalCategories]);

  if (!isOpen) return null;

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = Object.keys(BANGLADESH_GEO[division] || {});
  const upazilas = BANGLADESH_GEO[division]?.[district] || [];

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    setCustomSpecs({});
    const meta = rentalCategories.find(c => c.id === newCat);
    if (meta) {
      const firstSub = meta.subcategories[0];
      setSubcategory(firstSub?.slug || '');
      setSubTypeLabel(firstSub?.nameBn || meta.nameBn);
      if (images.length === 1 && images[0].startsWith('/assets/images/')) {
        setImages([meta.defaultImage]);
      }
    }
  };

  const handleSubcategoryChange = (subSlug: string) => {
    setSubcategory(subSlug);
    const subMeta = activeSubcategories.find(s => s.slug === subSlug);
    if (subMeta) {
      setSubTypeLabel(subMeta.nameBn);
    }
  };

  const handleDivisionChange = (newDiv: string) => {
    setDivision(newDiv);
    const newDists = Object.keys(BANGLADESH_GEO[newDiv] || {});
    const firstDist = newDists[0] || '';
    setDistrict(firstDist);
    const firstUps = BANGLADESH_GEO[newDiv]?.[firstDist] || [];
    setUpazila(firstUps[0] || '');
  };

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const newUps = BANGLADESH_GEO[division]?.[newDist] || [];
    setUpazila(newUps[0] || '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rentBdt || !ownerName.trim() || !ownerPhone.trim()) return;

    createRentalAd(
      {
        listingType: 'RENTAL',
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerWhatsApp: ownerWhatsApp.trim(),
        ownerEmail: ownerEmail.trim() || undefined,
        ownerAddress: ownerAddress.trim() || `${upazila}, ${district}`,
        ownerNidLast4: ownerNidLast4.trim() || undefined,
        title: title.trim(),
        category,
        subcategory: subcategory || undefined,
        subTypeLabel,
        division,
        district,
        upazila,
        rentAmountPaisa: Math.max(0, Math.round((parseFloat(rentBdt) || 0) * 100)),
        rentBasis,
        pricingTerm,
        advanceType,
        advanceAmountPaisa: advanceBdt ? Math.max(0, Math.round((parseFloat(advanceBdt) || 0) * 100)) : 0,
        securityDepositPaisa: securityDepositBdt ? Math.max(0, Math.round((parseFloat(securityDepositBdt) || 0) * 100)) : 0,
        isDepositRefundable,
        minDurationLabel: minDurationLabel.trim() || undefined,
        deliveryChargePaisa: deliveryChargeBdt ? Math.max(0, Math.round((parseFloat(deliveryChargeBdt) || 0) * 100)) : 0,
        installationChargePaisa: installationChargeBdt ? Math.max(0, Math.round((parseFloat(installationChargeBdt) || 0) * 100)) : 0,
        damagePolicy: damagePolicy.trim() || undefined,
        lateReturnPolicy: lateReturnPolicy.trim() || undefined,
        rentalAgreement: rentalAgreement.trim() || undefined,
        advanceNote: advanceNote.trim(),
        description: description.trim(),
        images: images.length > 0 ? images : [GALLERY_PRESETS[0].url],
        videoUrl: videoUrl.trim() || undefined,
        customSpecs: Object.fromEntries(
          Object.entries(customSpecs).filter(([, val]) => val && val.trim())
        ),
        isFeatured,
        isPublished: wantAutoPublish
      },
      wantAutoPublish
    );

    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#post-rental') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    onClose();
  };

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#post-rental') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    onClose();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="max-w-3xl"
      badge={
        <span className="inline-block rounded bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
          ভাড়া হবে · ২৩টি মাস্টার ক্যাটাগরি (A–W)
        </span>
      }
      title="বাসা, দোকান, গাড়ি, ক্যামেরা, ইভেন্ট ও ডেকোরেটর বা যেকোনো বৈধ সামগ্রী ভাড়ার বিজ্ঞাপন দিন"
      subtitle="ভাড়াদাতার পূর্ণাঙ্গ তথ্য, ডিপোজিট শর্তাবলী ও একাধিক ছবি যুক্ত করে প্রকাশের অনুমতি (ON / OFF) নিয়ন্ত্রণ করুন।"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category, Subcategory & Label */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                মাস্টার ক্যাটাগরি (A–W) *
              </label>
              <select
                value={category}
                onChange={e => handleCategoryChange(e.target.value)}
                aria-label="ভাড়ার ক্যাটাগরি"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {rentalCategories.map(opt => (
                  <option key={opt.id} value={opt.id}>
                    {opt.nameBn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                সাব-ক্যাটাগরি
              </label>
              <select
                value={subcategory}
                onChange={e => handleSubcategoryChange(e.target.value)}
                aria-label="সাব-ক্যাটাগরি"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {activeSubcategories.length === 0 ? (
                  <option value="">সাধারণ ভাড়া আইটেম</option>
                ) : (
                  activeSubcategories.map(sub => (
                    <option key={sub.slug} value={sub.slug}>
                      {sub.nameBn}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                সংক্ষিপ্ত ট্যাগ / ধরন *
              </label>
              <input
                type="text"
                required
                value={subTypeLabel}
                onChange={e => setSubTypeLabel(e.target.value)}
                placeholder="যেমন: ২ বেড ফ্ল্যাট / জেনারেটর / ক্যামেরা"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              বিজ্ঞাপনের শিরোনাম *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="যেমন: ধানমন্ডি ২ বেডের ফ্ল্যাট / বিয়ের স্টেজ ও প্যান্ডেল প্যাকেজ / Sony A7 IV কিট ভাড়া"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Pricing, Basis & Advance Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                ভাড়ার টাকা (৳) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={rentBdt}
                onChange={e => setRentBdt(e.target.value)}
                placeholder="যেমন: 12000"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                ভাড়ার সময়কাল *
              </label>
              <select
                value={rentBasis}
                onChange={e => setRentBasis(e.target.value as RentBasis)}
                aria-label="ভাড়ার সময়কাল"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="hourly">প্রতি ঘণ্টা</option>
                <option value="daily">প্রতি দিন</option>
                <option value="weekly">প্রতি সপ্তাহ</option>
                <option value="monthly">প্রতি মাস</option>
                <option value="yearly">বাৎসরিক লিজ</option>
                <option value="event">ইভেন্ট / প্রোগ্রাম ভিত্তিক</option>
                <option value="seasonal">সিজনাল চুক্তি</option>
                <option value="custom">কাস্টম মেয়াদ</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                মূল্য নির্ধারণ পদ্ধতি *
              </label>
              <select
                value={pricingTerm}
                onChange={e => setPricingTerm(e.target.value as RentPricingTerm)}
                aria-label="মূল্য নির্ধারণ পদ্ধতি"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="negotiable">আলোচনা সাপেক্ষে</option>
                <option value="fixed">ফিক্সড ভাড়া</option>
                <option value="expected_price">সম্ভাব্য/প্রত্যাশিত ভাড়া</option>
                <option value="contact_for_price">ভাড়ার জন্য যোগাযোগ করুন</option>
                <option value="free">বিনামূল্যে / কমিউনিটি সেবা</option>
                <option value="advance_negotiable">সম্ভাব্য অগ্রিম যোগ্য</option>
                <option value="no_advance">অগ্রিম ছাড়া</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                অগ্রিম / ডিপোজিটের ধরন
              </label>
              <select
                value={advanceType}
                onChange={e => setAdvanceType(e.target.value as RentalAdvanceType)}
                aria-label="অগ্রিম ও ডিপোজিট"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="negotiable">অগ্রিম আলোচনা সাপেক্ষে</option>
                <option value="no_advance">অগ্রিম প্রয়োজন নেই</option>
                <option value="fixed_advance">নির্ধারিত অগ্রিম প্রযোজ্য</option>
                <option value="refundable_deposit">ফেরতযোগ্য সিকিউরিটি ডিপোজিট</option>
                <option value="no_deposit">কোনো জামানত নেই</option>
                <option value="deposit_negotiable">ডিপোজিট আলোচনা সাপেক্ষে</option>
                <option value="other_terms">অন্যান্য শর্তাবলী</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">অগ্রিম টাকা (৳ ঐচ্ছিক)</label>
              <input
                type="number"
                min="0"
                value={advanceBdt}
                onChange={e => setAdvanceBdt(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">সিকিউরিটি ডিপোজিট (৳)</label>
              <input
                type="number"
                min="0"
                value={securityDepositBdt}
                onChange={e => setSecurityDepositBdt(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ডেলিভারি / ইনস্টলেশন (৳)</label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min="0"
                  value={deliveryChargeBdt}
                  onChange={e => setDeliveryChargeBdt(e.target.value)}
                  placeholder="ডেলিভারি"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  min="0"
                  value={installationChargeBdt}
                  onChange={e => setInstallationChargeBdt(e.target.value)}
                  placeholder="সেটআপ"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ন্যূনতম মেয়াদ / ফেরতযোগ্য?</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={minDurationLabel}
                  onChange={e => setMinDurationLabel(e.target.value)}
                  placeholder="যেমন: ১ দিন"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <label className="flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDepositRefundable}
                    onChange={e => setIsDepositRefundable(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>ফেরতযোগ্য</span>
                </label>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                ভাড়া ও অগ্রিম সংক্রান্ত বিস্তারিত নোট
              </label>
              <input
                type="text"
                value={advanceNote}
                onChange={e => setAdvanceNote(e.target.value)}
                placeholder="যেমন: ১ মাসের সম্ভাব্য অগ্রিম যোগ্য, ইউটিলিটি আলাদা / আলোচনা সাপেক্ষে"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Policies & Agreement (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={damagePolicy}
              onChange={e => setDamagePolicy(e.target.value)}
              placeholder="ক্ষতিপূরণ নীতিমালা (ঐচ্ছিক)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={lateReturnPolicy}
              onChange={e => setLateReturnPolicy(e.target.value)}
              placeholder="বিলম্বিত ফেরত শর্ত (ঐচ্ছিক)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={rentalAgreement}
              onChange={e => setRentalAgreement(e.target.value)}
              placeholder="ভাড়া চুক্তি শর্ত (যেমন: NID কপি প্রযোজ্য)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={division}
              onChange={e => handleDivisionChange(e.target.value)}
              aria-label="বিভাগ"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {divisions.map(div => (
                <option key={div} value={div}>
                  {div} বিভাগ
                </option>
              ))}
            </select>
            <select
              value={district}
              onChange={e => handleDistrictChange(e.target.value)}
              aria-label="জেলা"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {districts.map(dist => (
                <option key={dist} value={dist}>
                  {dist} জেলা
                </option>
              ))}
            </select>
            <select
              value={upazila}
              onChange={e => setUpazila(e.target.value)}
              aria-label="উপজেলা"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {upazilas.map(up => (
                <option key={up} value={up}>
                  {up}
                </option>
              ))}
            </select>
          </div>

          {/* MultiImageUploader */}
          <MultiImageUploader
            images={images}
            onChange={setImages}
            maxImages={6}
            presets={GALLERY_PRESETS}
            entityType="rental"
            idToken={idToken}
            label="বিজ্ঞাপনের প্রফেশনাল ছবি আপলোড / নির্বাচন করুন (সর্বোচ্চ ৬টি)"
          />

          {/* Contextual Category-Specific Technical Specs */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">
              ক্যাটাগরি-ভিত্তিক অতিরিক্ত বৈশিষ্ট্য / স্পেসিফিকেশন (ঐচ্ছিক)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {contextualSpecFields.map(field => (
                <div key={field.key} className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {field.key}
                  </label>
                  <input
                    type="text"
                    value={customSpecs[field.key] || ''}
                    onChange={e => setCustomSpecs(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>
            <div className="space-y-1 pt-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                ভিডিও ট্যুর / প্রিভিউ লিংক (YouTube / Facebook — ঐচ্ছিক)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={e => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              বিস্তারিত বিবরণ ও সুবিধাসমূহ *
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="সুযোগ-সুবিধা, আয়তন, শর্তাবলী ও দেখার সময় উল্লেখ করুন..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Full Advertiser Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-3">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-blue-700" /> ভাড়া দাতা / বিজ্ঞাপনদাতার পূর্ণাঙ্গ তথ্য
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={ownerName}
                onChange={e => setOwnerName(e.target.value)}
                placeholder="মালিকের পূর্ণ নাম *"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={ownerPhone}
                onChange={e => setOwnerPhone(e.target.value)}
                placeholder="ফোন নম্বর * (017...)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                value={ownerWhatsApp}
                onChange={e => setOwnerWhatsApp(e.target.value)}
                placeholder="হোয়াটসঅ্যাপ নম্বর *"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="email"
                value={ownerEmail}
                onChange={e => setOwnerEmail(e.target.value)}
                placeholder="ইমেইল (ঐচ্ছিক)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={ownerAddress}
                onChange={e => setOwnerAddress(e.target.value)}
                placeholder="বাসা / অফিসের ঠিকানা"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                maxLength={4}
                value={ownerNidLast4}
                onChange={e => setOwnerNidLast4(e.target.value)}
                placeholder="NID শেষ ৪ ডিজিট (যাচাইয়ের জন্য)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Publish Permission ON / OFF Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50/70 p-3.5 dark:border-orange-900/50 dark:bg-orange-950/20">
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                বিজ্ঞাপন প্রকাশনা অনুমতি (ON / OFF সুইচ)
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {systemSettings.allowAutoPublishRentals
                  ? 'সরাসরি প্রকাশ চালু আছে: ON রাখলে জমা দেওয়ার সাথে সাথেই সাইটে লাইভ হবে।'
                  : 'অ্যাডমিন অনুমোদন সাপেক্ষ: জমা দেওয়ার পর অ্যাডমিন ON করলে প্রকাশিত হবে।'}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setWantAutoPublish(prev => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors ${
                  wantAutoPublish
                    ? 'bg-blue-700 text-white shadow'
                    : 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                }`}
              >
                {wantAutoPublish ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                <span>{wantAutoPublish ? 'প্রকাশ চালু (ON)' : 'হাইড / বন্ধ (OFF)'}</span>
              </button>

              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="rounded text-orange-600"
                />
                <span>ফিচার্ড</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-extrabold text-white shadow-md hover:bg-blue-800 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>ভাড়ার বিজ্ঞাপন প্রকাশ / জমা দিন</span>
          </button>
        </form>
      </ResponsiveModal>
  );
};
