/**
 * @license
 * Akhanei.com — Classified & Used Product Submission Modal
 * Supports New vs Used Goods, Master Subcategories, 8 Used Conditions, Brand/Model/Purchase Year/Defects & Multi-Image Uploader.
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import {
  NEW_PRODUCT_CATEGORIES,
  USED_PRODUCT_CATEGORIES,
  USED_CONDITION_OPTIONS
} from '../../data/masterCategories';
import { ClassifiedCondition } from '../../types';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { PlusCircle, Sparkles } from 'lucide-react';

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AD_IMAGE_PRESETS = [
  { label: 'গাড়ি / সেডান', url: '/assets/images/verified_sedan_dhaka_1794510852874.jpg' },
  { label: 'এসইউভি গাড়ি', url: '/assets/images/classified_suv_honda_vezel_1794560618333.jpg' },
  { label: 'মোটরসাইকেল', url: '/assets/images/commuter_motorcycle_bd_1794512640210.jpg' },
  { label: 'ফ্ল্যাট / বাড়ি', url: '/assets/images/classified_flat_living_dhanmondi_1794560621662.jpg' },
  { label: 'জমি / প্লট', url: '/assets/images/classified_land_plot_dhaka_1794560619850.jpg' },
  { label: 'পুরাতন ল্যাপটপ', url: '/assets/images/used_laptop_smartphone_1794510852197.jpg' },
  { label: 'আইফোন / মোবাইল', url: '/assets/images/classified_iphone_pro_box_1794560619762.jpg' },
  { label: 'ক্যামেরা গিয়ার', url: '/assets/images/classified_mirrorless_camera_kit_1794560619601.jpg' },
  { label: 'ফার্নিচার / সোফা', url: '/assets/images/classified_modern_sofa_set_1794560620441.jpg' },
  { label: 'বাসা বদল / সার্ভিস', url: '/assets/images/classified_shifting_truck_bd_1794560621428.jpg' }
];

export const PostAdModal: React.FC<PostAdModalProps> = ({ isOpen, onClose }) => {
  const { createClassifiedAd, currentUser, idToken, dynamicCategories } = useApp();

  const [listingType, setListingType] = useState<'USED_PRODUCT' | 'NEW_PRODUCT'>('USED_PRODUCT');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('used_electronics');
  const [subcategory, setSubcategory] = useState<string>('used-laptops');
  const [condition, setCondition] = useState<ClassifiedCondition>('good');

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [purchaseYear, setPurchaseYear] = useState('');
  const [usageDuration, setUsageDuration] = useState('');
  const [defects, setDefects] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Gulshan');
  const [priceBdt, setPriceBdt] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [description, setDescription] = useState('');
  const [sellerPhone, setSellerPhone] = useState(currentUser?.phone || '');
  const [sellerWhatsApp, setSellerWhatsApp] = useState(currentUser?.phone || '');

  const [isFeatured, setIsFeatured] = useState(false);
  const [isTopAd, setIsTopAd] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [images, setImages] = useState<string[]>(['/assets/images/used_laptop_smartphone_1794510852197.jpg']);

  const availableCategories = useMemo(() => {
    const base = listingType === 'USED_PRODUCT' ? USED_PRODUCT_CATEGORIES : NEW_PRODUCT_CATEGORIES;
    const dyn = dynamicCategories.filter(c => c.listingType === listingType && c.isActive);
    const seen = new Set(base.map(b => b.id));
    const extras = dyn
      .filter(d => !seen.has(d.id.replace(/^cat_/, '')) && !base.some(b => b.slug === d.slug))
      .map(d => ({
        id: d.slug,
        slug: d.slug,
        nameBn: d.nameBn,
        defaultImage: d.imageUrl || '/assets/images/used_laptop_smartphone_1794510852197.jpg',
        subcategories: d.subcategories || []
      }));
    return [...base, ...extras];
  }, [listingType, dynamicCategories]);

  const activeSubcategories = useMemo(() => {
    const found = availableCategories.find(c => c.id === category || c.slug === category);
    return found?.subcategories || [];
  }, [category, availableCategories]);

  const handleClose = () => {
    onClose();
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#post-ad') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = Object.keys(BANGLADESH_GEO[division] || {});
  const upazilas = BANGLADESH_GEO[division]?.[district] || [];

  const handleListingTypeSwitch = (nextType: 'USED_PRODUCT' | 'NEW_PRODUCT') => {
    setListingType(nextType);
    const list = nextType === 'USED_PRODUCT' ? USED_PRODUCT_CATEGORIES : NEW_PRODUCT_CATEGORIES;
    setCategory(list[0].id);
    setSubcategory(list[0].subcategories[0]?.slug || '');
    setCondition(nextType === 'USED_PRODUCT' ? 'good' : 'new');
    if (images.length === 1 && images[0].startsWith('/assets/images/')) {
      setImages([list[0].defaultImage]);
    }
  };

  const handleCategoryChange = (catId: string) => {
    setCategory(catId);
    const found = availableCategories.find(c => c.id === catId || c.slug === catId);
    setSubcategory(found?.subcategories[0]?.slug || '');
  };

  const handleDivisionChange = (newDiv: string) => {
    setDivision(newDiv);
    const newDistricts = Object.keys(BANGLADESH_GEO[newDiv] || {});
    const firstDist = newDistricts[0] || '';
    setDistrict(firstDist);
    const firstUpazilas = BANGLADESH_GEO[newDiv]?.[firstDist] || [];
    setUpazila(firstUpazilas[0] || '');
  };

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const newUpazilas = BANGLADESH_GEO[division]?.[newDist] || [];
    setUpazila(newUpazilas[0] || '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !priceBdt || !description) return;

    createClassifiedAd({
      listingType,
      sellerPhone,
      sellerWhatsApp,
      title,
      category,
      subcategory: subcategory || undefined,
      brand: brand.trim() || undefined,
      model: model.trim() || undefined,
      purchaseYear: purchaseYear.trim() || undefined,
      usageDuration: usageDuration.trim() || undefined,
      defects: defects.trim() || undefined,
      videoUrl: videoUrl.trim() || undefined,
      division,
      district,
      upazila,
      pricePaisa: Math.max(0, Math.round((parseFloat(priceBdt) || 0) * 100)),
      isNegotiable,
      condition,
      description,
      images: images.length > 0 ? images : [AD_IMAGE_PRESETS[0].url],
      isFeatured,
      isTopAd,
      isUrgent
    });

    handleClose();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="max-w-2xl"
      badge={
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
          ফ্রি বিজ্ঞাপন পোস্ট করুন
        </span>
      }
      title="দেশব্যাপী ৬৪ জেলায় আপনার পণ্যের বিজ্ঞাপন প্রকাশ করুন"
      subtitle="নতুন কিংবা ব্যবহৃত পণ্য সরাসরি ক্রেতাদের কাছে বিক্রি করতে সঠিক তথ্য ও একাধিক ছবি যুক্ত করুন।"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
          {/* Listing Type Switch: Used vs New */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleListingTypeSwitch('USED_PRODUCT')}
              className={`rounded-xl border py-2.5 text-xs font-extrabold transition-all ${
                listingType === 'USED_PRODUCT'
                  ? 'border-amber-600 bg-amber-600 text-white shadow'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              ব্যবহৃত ও পুরাতন পণ্য (Used)
            </button>
            <button
              type="button"
              onClick={() => handleListingTypeSwitch('NEW_PRODUCT')}
              className={`rounded-xl border py-2.5 text-xs font-extrabold transition-all ${
                listingType === 'NEW_PRODUCT'
                  ? 'border-blue-700 bg-blue-700 text-white shadow'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              নতুন পণ্য (Brand New)
            </button>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              বিজ্ঞাপনের শিরোনাম: *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="যেমন: ব্যবহৃত MacBook Pro M2, টয়োটা প্রিমিও ২০২১, সেগুন কাঠের খাট..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Category, Subcategory & Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">মূল ক্যাটাগরি: *</label>
              <select
                value={category}
                onChange={e => handleCategoryChange(e.target.value)}
                aria-label="ক্যাটাগরি নির্বাচন করুন"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                {availableCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameBn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">সাব-ক্যাটাগরি:</label>
              <select
                value={subcategory}
                onChange={e => setSubcategory(e.target.value)}
                aria-label="সাব-ক্যাটাগরি"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                {activeSubcategories.length === 0 ? (
                  <option value="">সাধারণ</option>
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
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">পণ্যের অবস্থা:</label>
              <select
                value={condition}
                onChange={e => setCondition(e.target.value as ClassifiedCondition)}
                aria-label="পণ্যের অবস্থা নির্বাচন করুন"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                {listingType === 'NEW_PRODUCT' ? (
                  <>
                    <option value="new">একদম নতুন (ইনট্যাক্ট)</option>
                    <option value="reconditioned">রিকন্ডিশন্ড</option>
                  </>
                ) : (
                  USED_CONDITION_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.labelBn} ({opt.labelEn})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Used / Product Specs: Brand, Model, Purchase Year, Usage Duration */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <input
              type="text"
              value={brand}
              onChange={e => setBrand(e.target.value)}
              placeholder="ব্র্যান্ড (যেমন: Apple)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={model}
              onChange={e => setModel(e.target.value)}
              placeholder="মডেল (যেমন: 15 Pro)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={purchaseYear}
              onChange={e => setPurchaseYear(e.target.value)}
              placeholder="ক্রয়ের বছর (যেমন: 2024)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={usageDuration}
              onChange={e => setUsageDuration(e.target.value)}
              placeholder="ব্যবহারের সময়কাল (যেমন: ৮ মাস)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            {listingType === 'USED_PRODUCT' && (
              <input
                type="text"
                value={defects}
                onChange={e => setDefects(e.target.value)}
                placeholder="যদি কোনো স্ক্র্যাচ/ত্রুটি থাকে উল্লেখ করুন (না থাকলে 'কোনো ত্রুটি নেই')"
                className="col-span-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            )}
          </div>

          {/* Cascading Location Hierarchy: Division -> District -> Upazila */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              অবস্থান (বিভাগ → জেলা → উপজেলা/থানা): *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={division}
                onChange={e => handleDivisionChange(e.target.value)}
                aria-label="বিভাগ নির্বাচন করুন"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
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
                aria-label="জেলা নির্বাচন করুন"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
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
                aria-label="উপজেলা বা থানা নির্বাচন করুন"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                {upazilas.map(up => (
                  <option key={up} value={up}>
                    {up}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price, Negotiable & Video URL */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">মূল্য (টাকা ৳): *</label>
              <input
                type="number"
                required
                min="0"
                value={priceBdt}
                onChange={e => setPriceBdt(e.target.value)}
                placeholder="যেমন: 45000"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">ভিডিও লিংক (ঐচ্ছিক)</label>
              <input
                type="url"
                value={videoUrl}
                onChange={e => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="pt-5 flex items-center gap-2">
              <input
                type="checkbox"
                id="isNegotiable"
                checked={isNegotiable}
                onChange={e => setIsNegotiable(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              />
              <label htmlFor="isNegotiable" className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                দাম আলোচনা সাপেক্ষ
              </label>
            </div>
          </div>

          {/* Multi-Image Uploader */}
          <MultiImageUploader
            images={images}
            onChange={setImages}
            maxImages={6}
            presets={AD_IMAGE_PRESETS}
            entityType="classified"
            idToken={idToken}
            label="পণ্যের আসল ছবি আপলোড বা নির্বাচন করুন (সর্বোচ্চ ৬টি)"
          />

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">বিজ্ঞাপনের বিস্তারিত বিবরণ: *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="পণ্যের বৈশিষ্ট্য, কাগজপত্র, অবস্থা ও দেখার সময় উল্লেখ করুন..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                যোগাযোগের ফোন নম্বর: *
              </label>
              <input
                type="text"
                required
                value={sellerPhone}
                onChange={e => setSellerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                হোয়াটসঅ্যাপ নম্বর: *
              </label>
              <input
                type="text"
                required
                value={sellerWhatsApp}
                onChange={e => setSellerWhatsApp(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Optional Paid Promotion Package */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/30 space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-xs text-amber-900 dark:text-amber-200">
              <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>ঐচ্ছিক প্রমোশন প্যাকেজ (দ্রুত বিক্রি করার জন্য)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="rounded text-orange-600"
                />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">ফিচার্ড অ্যাড</span>
                  <span className="block text-xs text-orange-700 font-mono">+৳৫০০ / ১৫ দিন</span>
                </div>
              </label>

              <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTopAd}
                  onChange={e => setIsTopAd(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">টপ অ্যাড</span>
                  <span className="block text-xs text-blue-700 font-mono">+৳৩০০ / ৭ দিন</span>
                </div>
              </label>

              <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={e => setIsUrgent(e.target.checked)}
                  className="rounded text-red-600"
                />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">জরুরি ব্যাজ</span>
                  <span className="block text-xs text-red-700 font-mono">+৳১৫০ / ৭ দিন</span>
                </div>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              <span>যাচাইয়ের জন্য বিজ্ঞাপন জমা দিন</span>
            </button>
            <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 text-center">
              বিজ্ঞাপনটি সাইবার নিরাপত্তা ও নীতিমালা অনুযায়ী মডারেশন টিম যাচাই করে দ্রুত অনুমোদন করবে।
            </p>
          </div>
        </form>
      </ResponsiveModal>
  );
};
