/**
 * @license
 * Akhanei (এখানেই) — Unified Classifieds & Used Goods Marketplace
 * Supports New vs Used Product sub-tabs, 6 Used Categories + 14 New Categories, Subcategories,
 * 8 Used Conditions, Brand/Model/Price filters, Multi-Image Detail Modal, Saved Bookmarking & Buyer Inquiry Capture.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import {
  NEW_PRODUCT_CATEGORIES,
  USED_PRODUCT_CATEGORIES,
  USED_CONDITION_OPTIONS
} from '../../data/masterCategories';
import { ClassifiedAd } from '../../types';
import { resolveMediaUrl, handleMediaError, formatWhatsAppUrl, normalizeExternalUrl } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';
import { Pagination } from '../common/Pagination';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { ShareContentButton } from '../common/ShareContentButton';
import { LogoWatermark } from '../common/LogoWatermark';
import {
  MapPin,
  MessageCircle,
  Phone,
  Flame,
  Search,
  Filter,
  PlusCircle,
  Send,
  CheckCircle2,
  UserCheck,
  ToggleLeft,
  ToggleRight,
  Bookmark,
  Eye,
  Tag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Video,
  Download,
  Bell,
  BellRing
} from 'lucide-react';

interface ClassifiedsViewProps {
  onOpenPostAd: () => void;
}

const CONDITION_LABELS_BN: Record<string, string> = {
  new: 'একদম নতুন',
  like_new: 'নতুনের মতো',
  excellent: 'খুব ভালো',
  good: 'ভালো',
  fair: 'মোটামুটি',
  needs_repair: 'মেরামত প্রয়োজন',
  reconditioned: 'রিকন্ডিশন্ড',
  used: 'পুরাতন / ব্যবহৃত',
  for_parts: 'খুচরা যন্ত্রাংশের জন্য',
  na: 'প্রপার্টি / সেবা'
};

const LEGACY_CATEGORY_MAP: Record<string, string[]> = {
  vehicles: ['vehicles', 'used_vehicles', 'new_automotive'],
  used_vehicles: ['vehicles', 'used_vehicles', 'new_automotive'],
  electronics: ['electronics', 'used_electronics', 'new_electronics', 'new_gadgets'],
  used_electronics: ['electronics', 'mobiles', 'used_electronics', 'new_electronics', 'new_gadgets'],
  mobiles: ['mobiles', 'used_electronics', 'new_electronics'],
  furniture: ['furniture', 'used_furniture', 'new_furniture', 'new_home_kitchen'],
  used_furniture: ['furniture', 'used_furniture', 'new_furniture', 'new_home_kitchen'],
  agriculture: ['agriculture', 'used_agriculture', 'new_agriculture'],
  used_agriculture: ['agriculture', 'used_agriculture', 'new_agriculture'],
  property: ['property'],
  jobs: ['jobs'],
  services: ['services'],
  pets: ['pets']
};

export const ClassifiedsView: React.FC<ClassifiedsViewProps> = ({ onOpenPostAd }) => {
  const {
    classifiedAds,
    classifiedSubFilter,
    setClassifiedSubFilter,
    classifiedCategoryFilter,
    setClassifiedCategoryFilter,
    classifiedConditionFilter,
    setClassifiedConditionFilter,
    selectedListingSlug,
    setSelectedListingSlug,
    dynamicCategories,
    toggleClassifiedPublish,
    sendBuyerInquiry,
    toggleSaveListing,
    isListingSaved,
    currentUser,
    isStaffMember,
    seekerProfile,
    requestSeekerAction,
    recordCombinedSearch,
    incrementListingView,
    addRecentlyViewed,
    openPriceAlertFor,
    getPriceAlertFor,
    showNotification,
    t
  } = useApp();

  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedUpazila, setSelectedUpazila] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'price_asc' | 'price_desc'>('latest');
  const [selectedCategory, setSelectedCategory] = useState<string>(classifiedCategoryFilter || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedCondition, setSelectedCondition] = useState<string>(classifiedConditionFilter || 'all');
  const [downloadingAdImage, setDownloadingAdImage] = useState(false);
  const [brandFilter, setBrandFilter] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [
    classifiedSubFilter,
    selectedDivision,
    selectedDistrict,
    selectedUpazila,
    sortBy,
    selectedCategory,
    selectedSubcategory,
    selectedCondition,
    brandFilter,
    minPrice,
    maxPrice,
    searchQuery
  ]);

  // Sync with context filters when navigating from homepage, footer, or hash routes
  useEffect(() => {
    setSelectedCategory(classifiedCategoryFilter || 'all');
    setSelectedSubcategory('all');
  }, [classifiedCategoryFilter]);

  useEffect(() => {
    if (classifiedConditionFilter === 'used') {
      setSelectedCondition('any_used');
    } else if (classifiedConditionFilter) {
      setSelectedCondition(classifiedConditionFilter);
    }
  }, [classifiedConditionFilter]);

  // Detail Modal & Image Gallery state
  const [detailAd, setDetailAd] = useState<ClassifiedAd | null>(null);
  const [detailImgIdx, setDetailImgIdx] = useState<number>(0);

  useEffect(() => {
    if (!selectedListingSlug) return;
    const matched = classifiedAds.find(
      a => a.slug === selectedListingSlug || a.id === selectedListingSlug
    );
    if (matched) {
      setDetailAd(matched);
      setDetailImgIdx(0);
    }
  }, [selectedListingSlug, classifiedAds]);

  useEffect(() => {
    if (!detailAd?.id) return;
    const effectiveType =
      detailAd.listingType || (detailAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT');
    addRecentlyViewed({
      id: detailAd.id,
      itemType: effectiveType,
      title: detailAd.title,
      slug: detailAd.slug,
      category: detailAd.category,
      pricePaisa: detailAd.pricePaisa,
      imageUrl: detailAd.images?.[0] || '/assets/images/classifieds_feature_banner_1794403415036.jpg',
      subtitle: `${detailAd.upazila}, ${detailAd.district}`
    });
  }, [detailAd?.id]);

  // Buyer Inquiry Modal State
  const [inquiryAd, setInquiryAd] = useState<ClassifiedAd | null>(null);
  const [buyerName, setBuyerName] = useState(seekerProfile?.name || currentUser?.name || '');
  const [buyerPhone, setBuyerPhone] = useState(seekerProfile?.phone || currentUser?.phone || '');
  const [buyerEmail, setBuyerEmail] = useState(seekerProfile?.email || currentUser?.email || '');
  const [buyerMessage, setBuyerMessage] = useState('');
  const [unlockedAdIds, setUnlockedAdIds] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = selectedDivision !== 'all' ? Object.keys(BANGLADESH_GEO[selectedDivision] || {}) : [];
  const upazilas =
    selectedDivision !== 'all' && selectedDistrict !== 'all'
      ? BANGLADESH_GEO[selectedDivision]?.[selectedDistrict] || []
      : [];

  // Dynamic + Master Category list depending on sub-tab
  const activeCategories = useMemo(() => {
    const dynNew = dynamicCategories.filter(c => c.listingType === 'NEW_PRODUCT' && c.isActive);
    const dynUsed = dynamicCategories.filter(c => c.listingType === 'USED_PRODUCT' && c.isActive);

    const mergeList = (base: typeof USED_PRODUCT_CATEGORIES, dyn: typeof dynUsed) => {
      const seen = new Set(base.map(b => b.id));
      const extras = dyn
        .filter(d => !seen.has(d.id.replace(/^cat_/, '')) && !base.some(b => b.slug === d.slug))
        .map(d => ({
          id: d.slug,
          slug: d.slug,
          nameBn: d.nameBn,
          subcategories: d.subcategories || []
        }));
      return [...base, ...extras];
    };

    if (classifiedSubFilter === 'USED_PRODUCT') {
      return mergeList(USED_PRODUCT_CATEGORIES, dynUsed);
    }
    if (classifiedSubFilter === 'NEW_PRODUCT') {
      return mergeList(NEW_PRODUCT_CATEGORIES, dynNew);
    }
    return [
      ...mergeList(USED_PRODUCT_CATEGORIES, dynUsed),
      ...mergeList(NEW_PRODUCT_CATEGORIES, dynNew),
      { id: 'property', slug: 'property', nameBn: 'জমি ও প্রপার্টি', subcategories: [] },
      { id: 'jobs', slug: 'jobs', nameBn: 'চাকরি ও ক্যারিয়ার', subcategories: [] },
      { id: 'services', slug: 'services', nameBn: 'প্রফেশনাল সেবা', subcategories: [] }
    ];
  }, [classifiedSubFilter, dynamicCategories]);

  const activeSubcategories = useMemo(() => {
    if (selectedCategory === 'all') return [];
    const found = activeCategories.find(c => c.id === selectedCategory || c.slug === selectedCategory);
    return found?.subcategories || [];
  }, [selectedCategory, activeCategories]);

  const filteredAds = classifiedAds.filter(ad => {
    const canManage = isStaffMember || (currentUser && currentUser.id === ad.userId);
    if (ad.isPublished === false && !canManage) return false;
    if (ad.status !== 'approved') return false;

    const effectiveType = ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT');
    if (classifiedSubFilter === 'NEW_PRODUCT' && effectiveType !== 'NEW_PRODUCT' && ad.condition !== 'new') {
      return false;
    }
    if (classifiedSubFilter === 'USED_PRODUCT' && effectiveType !== 'USED_PRODUCT' && ad.condition === 'new') {
      return false;
    }

    if (selectedDivision !== 'all' && ad.division !== selectedDivision) return false;
    if (selectedDistrict !== 'all' && ad.district !== selectedDistrict) return false;
    if (selectedUpazila !== 'all' && ad.upazila !== selectedUpazila) return false;

    if (selectedCategory !== 'all') {
      const acceptable = LEGACY_CATEGORY_MAP[selectedCategory] || [selectedCategory];
      if (!acceptable.includes(ad.category) && ad.category !== selectedCategory) return false;
    }

    if (selectedSubcategory !== 'all' && ad.subcategory !== selectedSubcategory) return false;

    if (selectedCondition !== 'all') {
      if (selectedCondition === 'any_used') {
        if (ad.condition === 'new' || ad.condition === 'na') return false;
      } else if (ad.condition !== selectedCondition) {
        return false;
      }
    }

    if (brandFilter.trim()) {
      const bf = brandFilter.toLowerCase();
      const matchesBrandOrModel =
        (ad.brand || '').toLowerCase().includes(bf) ||
        (ad.model || '').toLowerCase().includes(bf) ||
        ad.title.toLowerCase().includes(bf);
      if (!matchesBrandOrModel) return false;
    }

    const priceBdt = ad.pricePaisa / 100;
    if (minPrice && !isNaN(Number(minPrice)) && priceBdt < Number(minPrice)) return false;
    if (maxPrice && !isNaN(Number(maxPrice)) && priceBdt > Number(maxPrice)) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        ad.title.toLowerCase().includes(q) ||
        ad.description.toLowerCase().includes(q) ||
        (ad.brand || '').toLowerCase().includes(q) ||
        (ad.model || '').toLowerCase().includes(q) ||
        ad.district.toLowerCase().includes(q) ||
        ad.upazila.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sortedAds = useMemo(() => {
    const list = [...filteredAds];
    if (sortBy === 'popular') {
      return list.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    }
    if (sortBy === 'price_asc') {
      return list.sort((a, b) => a.pricePaisa - b.pricePaisa);
    }
    if (sortBy === 'price_desc') {
      return list.sort((a, b) => b.pricePaisa - a.pricePaisa);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [filteredAds, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedAds.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAds = sortedAds.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const handleConfirmClassifiedSearch = () => {
    const queryLabel =
      searchQuery.trim() ||
      `${classifiedSubFilter === 'USED_PRODUCT' ? 'ব্যবহৃত ও পুরাতন পণ্য' : classifiedSubFilter === 'NEW_PRODUCT' ? 'নতুন পণ্য' : 'বিজ্ঞাপন বাজার'} (${selectedDistrict === 'all' ? 'সারা দেশ' : selectedDistrict})`;
    requestSeekerAction(profile => {
      recordCombinedSearch({
        section: classifiedSubFilter === 'USED_PRODUCT' || selectedCondition === 'any_used' ? 'used_goods' : 'classifieds',
        query: queryLabel,
        matchedIds: filteredAds.map(a => a.id),
        matchedTitles: filteredAds.slice(0, 6).map(a => a.title),
        profileOverride: profile
      });
      showNotification(`সার্চ "${queryLabel}" আপনার কম্বাইন্ড হিস্টোরিতে সংরক্ষিত হয়েছে!`);
    });
  };

  const handleOpenInquiry = (ad: ClassifiedAd) => {
    requestSeekerAction(profile => {
      setInquiryAd(ad);
      setBuyerName(profile.name || currentUser?.name || '');
      setBuyerPhone(profile.phone || currentUser?.phone || '');
      setBuyerEmail(profile.email || currentUser?.email || '');
      setBuyerMessage(`আমি "${ad.title}" পণ্যটি ক্রয়ে আগ্রহী। বিস্তারিত জানতে যোগাযোগ করতে চাই।`);
    });
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryAd || !buyerName.trim() || !buyerPhone.trim()) return;
    setIsSending(true);
    await sendBuyerInquiry({
      adId: inquiryAd.id,
      adTitle: inquiryAd.title,
      sellerId: inquiryAd.userId,
      sellerName: inquiryAd.sellerName,
      sellerPhone: inquiryAd.sellerPhone,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      buyerEmail: buyerEmail.trim() || undefined,
      message: buyerMessage.trim()
    });
    setUnlockedAdIds(prev => (prev.includes(inquiryAd.id) ? prev : [...prev, inquiryAd.id]));
    setIsSending(false);
    setInquiryAd(null);
  };

  const openDetailModal = (ad: ClassifiedAd) => {
    setDetailAd(ad);
    setDetailImgIdx(0);
    setSelectedListingSlug(ad.slug || ad.id);
    incrementListingView('classified', ad.id);
  };

  const closeDetailModal = () => {
    setDetailAd(null);
    setSelectedListingSlug(null);
    if (typeof window !== 'undefined') {
      const targetPath =
        classifiedSubFilter === 'NEW_PRODUCT'
          ? '/classifieds/new-products/'
          : classifiedSubFilter === 'USED_PRODUCT'
          ? '/classifieds/used-products/'
          : '/classifieds/';
      if (window.location.pathname !== targetPath) {
        window.history.replaceState({ view: 'classifieds', subFilter: classifiedSubFilter, slug: null }, '', targetPath);
      }
    }
  };

  return (
    <div className="py-8 space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-orange-700 dark:text-orange-400">
            <span>দেশব্যাপী ক্লাসিফায়েড ও পুরাতন পণ্য বাজার</span>
            <span>·</span>
            <span>৬৪ জেলা ও উপজেলা</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {classifiedSubFilter === 'USED_PRODUCT'
              ? 'ব্যবহৃত ও পুরাতন পণ্যের বাজার'
              : classifiedSubFilter === 'NEW_PRODUCT'
              ? 'নতুন পণ্যের বিজ্ঞাপন বাজার'
              : 'পুরাতন ও নতুন পণ্যের বিজ্ঞাপন বাজার'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
            গাড়ি, মোটরসাইকেল, ল্যাপটপ, মোবাইল, ফার্নিচার ও জমি সরাসরি বিক্রেতার সাথে যাচাই করে ক্রয়-বিক্রয় করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPostAd}
            className="flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>ফ্রি বিজ্ঞাপন দিন</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs: All | New Products | Used & Pre-owned */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: 'সব বিজ্ঞাপন', icon: Flame },
          { id: 'USED_PRODUCT' as const, label: 'ব্যবহৃত ও পুরাতন পণ্য', icon: Tag },
          { id: 'NEW_PRODUCT' as const, label: 'নতুন পণ্য', icon: Sparkles }
        ].map(tab => {
          const Icon = tab.icon;
          const active = classifiedSubFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setClassifiedSubFilter(tab.id);
                setSelectedCategory('all');
                setClassifiedCategoryFilter('all');
                setSelectedSubcategory('all');
                if (tab.id === 'USED_PRODUCT') {
                  setSelectedCondition('any_used');
                } else if (tab.id === 'NEW_PRODUCT') {
                  setSelectedCondition('new');
                } else {
                  setSelectedCondition('all');
                  setClassifiedConditionFilter('all');
                }
              }}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all ${
                active
                  ? tab.id === 'USED_PRODUCT'
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-blue-700 text-white shadow'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="গাড়ি, জমি, ল্যাপটপ বা ফোন খুঁজুন..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedCondition}
              onChange={e => {
                setSelectedCondition(e.target.value);
                setClassifiedConditionFilter(e.target.value);
              }}
              aria-label="পণ্যের অবস্থা"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">সব অবস্থা</option>
              <option value="any_used">সকল ব্যবহৃত পণ্য</option>
              <option value="new">একদম নতুন (New)</option>
              {USED_CONDITION_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.labelBn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedDivision}
              onChange={e => {
                setSelectedDivision(e.target.value);
                setSelectedDistrict('all');
                setSelectedUpazila('all');
              }}
              aria-label="বিভাগ নির্বাচন করুন"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">সকল বিভাগ</option>
              {divisions.map(div => (
                <option key={div} value={div}>
                  {div} বিভাগ
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedDistrict}
              onChange={e => {
                setSelectedDistrict(e.target.value);
                setSelectedUpazila('all');
              }}
              disabled={selectedDivision === 'all'}
              aria-label="জেলা নির্বাচন করুন"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-orange-500 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">সব জেলা</option>
              {districts.map(dist => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleConfirmClassifiedSearch}
              className="w-full rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
            >
              সার্চ কনফার্ম ও সেভ
            </button>
          </div>
        </div>

        {/* Secondary Filter Row: Upazila, Subcategory, Brand/Model, Price Range & Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <select
            value={selectedUpazila}
            onChange={e => setSelectedUpazila(e.target.value)}
            disabled={selectedDistrict === 'all'}
            aria-label="উপজেলা"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">সব উপজেলা / থানা</option>
            {upazilas.map(up => (
              <option key={up} value={up}>
                {up}
              </option>
            ))}
          </select>

          <select
            value={selectedSubcategory}
            onChange={e => setSelectedSubcategory(e.target.value)}
            disabled={activeSubcategories.length === 0}
            aria-label="সাব-ক্যাটাগরি"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">সকল সাব-ক্যাটাগরি</option>
            {activeSubcategories.map(sub => (
              <option key={sub.slug} value={sub.slug}>
                {sub.nameBn}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={brandFilter}
            onChange={e => setBrandFilter(e.target.value)}
            placeholder="ব্র্যান্ড বা মডেল (যেমন: Apple, Yamaha)"
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
            placeholder="সর্বনিম্ন মূল্য (৳)"
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            placeholder="সর্বোচ্চ মূল্য (৳)"
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'latest' | 'popular' | 'price_asc' | 'price_desc')}
            aria-label="সাজান"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="latest">সর্বশেষ (Latest)</option>
            <option value="popular">জনপ্রিয় (Most Viewed)</option>
            <option value="price_asc">দাম: কম থেকে বেশি</option>
            <option value="price_desc">দাম: বেশি থেকে কম</option>
          </select>
        </div>
      </div>

      {/* Horizontal Category Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setClassifiedCategoryFilter('all');
            setSelectedSubcategory('all');
          }}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-all shrink-0 ${
            selectedCategory === 'all'
              ? 'bg-orange-600 text-white shadow-sm'
              : 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>সকল ক্যাটাগরি</span>
        </button>

        {activeCategories.map(cat => {
          const isSelected = selectedCategory === cat.id || selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                setClassifiedCategoryFilter(cat.id);
                setSelectedSubcategory('all');
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-all shrink-0 ${
                isSelected
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              <span>{cat.nameBn}</span>
            </button>
          );
        })}
      </div>

      {/* Classifieds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedAds.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8">
            <Filter className="mx-auto h-10 w-10 text-slate-600 mb-2" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">কোনো বিজ্ঞাপন পাওয়া যায়নি</p>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 max-w-sm mx-auto">
              অনুগ্রহ করে অন্য জেলা, মূল্যসীমা বা ক্যাটাগরি ফিল্টার করে দেখুন অথবা প্রথম বিজ্ঞাপনটি পোস্ট করুন!
            </p>
            <button
              type="button"
              onClick={onOpenPostAd}
              className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
            >
              এখনই ফ্রি বিজ্ঞাপন দিন
            </button>
          </div>
        ) : (
          paginatedAds.map(ad => {
            const isUnlocked = unlockedAdIds.includes(ad.id);
            const saved = isListingSaved(ad.id);
            const effectiveType = ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT');
            return (
              <div
                key={ad.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Image Preview */}
                <div
                  onClick={() => openDetailModal(ad)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer group"
                >
                  <img
                    src={resolveMediaUrl(ad.images?.[0], '/assets/images/classifieds_feature_banner_1794403415036.jpg')}
                    alt={ad.title}
                    width={400}
                    height={300}
                    loading="eager"
                    decoding="async"
                    onError={e => handleMediaError(e, '/assets/images/classifieds_feature_banner_1794403415036.jpg')}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <LogoWatermark size="sm" />

                  <div className="relative z-10 absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                    {ad.isSold && (
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white shadow">
                        বিক্রি সম্পন্ন
                      </span>
                    )}
                    {ad.isUrgent && (
                      <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                        জরুরি
                      </span>
                    )}
                    {ad.isFeatured && (
                      <span className="rounded bg-amber-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                        ফিচার্ড
                      </span>
                    )}
                    {ad.isTopAd && (
                      <span className="rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-white shadow">
                        ভেরিফায়েড
                      </span>
                    )}
                  </div>

                  {/* Save Bookmark Button */}
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      toggleSaveListing(effectiveType, ad.id, ad.title);
                    }}
                    aria-label="সংরক্ষণ করুন"
                    className={`absolute top-2.5 right-2.5 rounded-lg p-1.5 shadow transition-colors ${
                      saved
                        ? 'bg-orange-600 text-white'
                        : 'bg-white/90 text-slate-800 hover:bg-white dark:bg-slate-900/90 dark:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>

                  <div className="absolute bottom-2.5 right-2.5 rounded bg-slate-900/80 backdrop-blur px-2.5 py-0.5 text-xs font-bold text-white">
                    {CONDITION_LABELS_BN[ad.condition] || 'পুরাতন পণ্য'}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 mb-1.5">
                    <span className="flex items-center gap-1 truncate font-medium">
                      <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                      {ad.upazila}, {ad.district}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                      {ad.sellerName}
                    </span>
                  </div>

                  <h3
                    onClick={() => openDetailModal(ad)}
                    className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 mb-1 cursor-pointer hover:text-orange-600"
                  >
                    {ad.title}
                  </h3>

                  {(ad.brand || ad.model || ad.usageDuration) && (
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      {ad.brand && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {ad.brand} {ad.model || ''}
                        </span>
                      )}
                      {ad.usageDuration && (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                          ব্যবহার: {ad.usageDuration}
                        </span>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed mb-3">
                    {ad.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-base font-extrabold text-orange-700 dark:text-orange-400 tabular-nums">
                          {t('common.bdt')}{(ad.pricePaisa / 100).toLocaleString()}
                        </span>
                        {ad.isNegotiable && (
                          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                            দাম আলোচনা সাপেক্ষ
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            openPriceAlertFor({
                              listingType: effectiveType,
                              listingId: ad.id,
                              listingTitle: ad.title,
                              listingSlug: ad.slug,
                              imageUrl: ad.images?.[0],
                              currentPricePaisa: ad.pricePaisa
                            });
                          }}
                          title={getPriceAlertFor(ad.id) ? 'প্রাইস অ্যালার্ট চালু আছে' : 'প্রাইস অ্যালার্ট সেট করুন'}
                          aria-label="প্রাইস অ্যালার্ট সেট করুন"
                          className={`rounded-lg p-2 transition-colors ${
                            getPriceAlertFor(ad.id)
                              ? 'border border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-amber-50 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                          }`}
                        >
                          {getPriceAlertFor(ad.id) ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                        </button>
                        <ShareContentButton
                          compact
                          title={ad.title}
                          path={`/classifieds/${effectiveType === 'NEW_PRODUCT' ? 'new-products' : 'used-products'}/${encodeURIComponent(ad.slug || ad.id)}/`}
                          imageUrl={ad.images?.[0]}
                          description={ad.description}
                        />
                        <button
                          type="button"
                          onClick={() => openDetailModal(ad)}
                          className="rounded-lg border border-slate-300 bg-white p-2 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          title="বিস্তারিত দেখুন"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenInquiry(ad)}
                          className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>কিনতে চাই</span>
                        </button>
                      </div>
                    </div>

                    {(isStaffMember || (currentUser && currentUser.id === ad.userId)) && (
                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                        <span className="font-bold text-slate-800 dark:text-slate-200">প্রকাশ স্ট্যাটাস:</span>
                        <button
                          type="button"
                          onClick={() => toggleClassifiedPublish(ad.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            ad.isPublished !== false
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {ad.isPublished !== false ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                          <span>{ad.isPublished !== false ? 'চালু (ON)' : 'বন্ধ (OFF)'}</span>
                        </button>
                      </div>
                    )}

                    {isUnlocked && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2 text-xs dark:border-blue-900 dark:bg-blue-950/40">
                        <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> তথ্য সংরক্ষিত!
                        </span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${ad.sellerPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-1 text-xs font-mono font-bold text-white"
                          >
                            <Phone className="h-3 w-3" /> {ad.sellerPhone}
                          </a>
                          <a
                            href={formatWhatsAppUrl(
                              ad.sellerWhatsApp,
                              `আসসালামু আলাইকুম ${ad.sellerName}, আমি এতটুকু (Etotuku)-তে আপনার "${ad.title}" বিজ্ঞাপনটি দেখে যোগাযোগ করছি।`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded bg-blue-700 px-2 py-1 text-xs font-bold text-white"
                          >
                            <MessageCircle className="h-3 w-3" /> WhatsApp
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Pagination
        currentPage={safePage}
        totalItems={sortedAds.length}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
        itemLabel="বিজ্ঞাপন"
      />

      {/* Product Detail Modal (Gallery + Used Specs + Bookmark + Inquiry) */}
      <ResponsiveModal
        isOpen={Boolean(detailAd)}
        onClose={closeDetailModal}
        maxWidthClass="max-w-2xl"
        badge={
          detailAd ? (
            <span className="rounded bg-amber-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
              {CONDITION_LABELS_BN[detailAd.condition] || 'পুরাতন পণ্য'}
            </span>
          ) : undefined
        }
        title={detailAd?.title}
        subtitle={
          detailAd
            ? `${detailAd.upazila}, ${detailAd.district}, ${detailAd.division}`
            : undefined
        }
      >
        {detailAd && (
          <div className="space-y-4">

            {/* Gallery */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              <img
                src={resolveMediaUrl(detailAd.images?.[detailImgIdx] || detailAd.images?.[0])}
                alt={detailAd.title}
                onError={handleMediaError}
                className="h-full w-full object-cover"
              />
              <LogoWatermark size="md" />
              {detailAd.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setDetailImgIdx(prev => (prev === 0 ? detailAd.images.length - 1 : prev - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
                    aria-label="আগের ছবি"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailImgIdx(prev => (prev + 1) % detailAd.images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
                    aria-label="পরের ছবি"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {detailAd.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {detailAd.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDetailImgIdx(i)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      detailImgIdx === i ? 'border-orange-600' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={resolveMediaUrl(img)} alt="" onError={handleMediaError} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={downloadingAdImage}
                onClick={async () => {
                  setDownloadingAdImage(true);
                  const res = await downloadWatermarkedImage(
                    detailAd.images?.[detailImgIdx] || detailAd.images?.[0] || '',
                    detailAd.slug || detailAd.title
                  );
                  setDownloadingAdImage(false);
                  showNotification(
                    res.success
                      ? 'বিজ্ঞাপনের ছবি ডাউনলোড হয়েছে।'
                      : res.error || 'ছবি ডাউনলোড করা যায়নি।'
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 transition-colors dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloadingAdImage ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-amber-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {CONDITION_LABELS_BN[detailAd.condition] || 'পুরাতন পণ্য'}
                </span>
                {detailAd.isSold && (
                  <span className="rounded bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                    বিক্রি সম্পন্ন
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-orange-600" /> {detailAd.upazila}, {detailAd.district}, {detailAd.division}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {detailAd.viewCount || 1} বার দেখা হয়েছে
                </span>
              </div>

              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{detailAd.title}</h2>
              <p className="text-xl font-extrabold text-orange-600 tabular-nums">
                {t('common.bdt')}{(detailAd.pricePaisa / 100).toLocaleString()}
                {detailAd.isNegotiable && (
                  <span className="ml-2 text-xs font-bold text-blue-700 dark:text-blue-400">(আলোচনা সাপেক্ষে)</span>
                )}
              </p>

              {/* Used Goods Metadata Grid */}
              {(detailAd.brand || detailAd.model || detailAd.purchaseYear || detailAd.usageDuration || detailAd.defects) && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                  {detailAd.brand && (
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">ব্র্যান্ড</span>
                      <p className="font-bold text-slate-900 dark:text-white">{detailAd.brand}</p>
                    </div>
                  )}
                  {detailAd.model && (
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">মডেল</span>
                      <p className="font-bold text-slate-900 dark:text-white">{detailAd.model}</p>
                    </div>
                  )}
                  {detailAd.purchaseYear && (
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">ক্রয়ের বছর</span>
                      <p className="font-bold text-slate-900 dark:text-white">{detailAd.purchaseYear}</p>
                    </div>
                  )}
                  {detailAd.usageDuration && (
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">ব্যবহারের সময়</span>
                      <p className="font-bold text-slate-900 dark:text-white">{detailAd.usageDuration}</p>
                    </div>
                  )}
                  {detailAd.defects && (
                    <div className="col-span-full pt-1 border-t border-slate-200 dark:border-slate-800">
                      <span className="text-red-700 dark:text-red-400 font-bold">ত্রুটি / নোট: </span>
                      <span className="text-slate-800 dark:text-slate-200">{detailAd.defects}</span>
                    </div>
                  )}
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {detailAd.description}
              </p>

              {detailAd.videoUrl && (
                <a
                  href={normalizeExternalUrl(detailAd.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
                >
                  <Video className="h-4 w-4" /> পণ্যের ভিডিও রিভিউ দেখুন
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-700 dark:text-slate-300">
                বিক্রেতা: <strong className="text-slate-900 dark:text-white">{detailAd.sellerName}</strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ShareContentButton
                  title={detailAd.title}
                  path={`/classifieds/${(detailAd.listingType || (detailAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) === 'NEW_PRODUCT' ? 'new-products' : 'used-products'}/${encodeURIComponent(detailAd.slug || detailAd.id)}/`}
                  imageUrl={detailAd.images?.[detailImgIdx] || detailAd.images?.[0]}
                  description={detailAd.description}
                />
                <button
                  type="button"
                  onClick={() =>
                    openPriceAlertFor({
                      listingType:
                        detailAd.listingType || (detailAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT'),
                      listingId: detailAd.id,
                      listingTitle: detailAd.title,
                      listingSlug: detailAd.slug,
                      imageUrl: detailAd.images?.[0],
                      currentPricePaisa: detailAd.pricePaisa
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    getPriceAlertFor(detailAd.id)
                      ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'border-slate-300 text-slate-800 hover:bg-amber-50 dark:border-slate-700 dark:text-white'
                  }`}
                >
                  {getPriceAlertFor(detailAd.id) ? (
                    <BellRing className="h-4 w-4 text-amber-600" />
                  ) : (
                    <Bell className="h-4 w-4 text-orange-600" />
                  )}
                  <span>{getPriceAlertFor(detailAd.id) ? 'অ্যালার্ট চালু ✓' : 'প্রাইস অ্যালার্ট'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleSaveListing(
                      detailAd.listingType || (detailAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT'),
                      detailAd.id,
                      detailAd.title
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-white"
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{isListingSaved(detailAd.id) ? 'সংরক্ষিত ✓' : 'সেভ করুন'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = detailAd;
                    closeDetailModal();
                    handleOpenInquiry(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                >
                  <Send className="h-4 w-4" />
                  <span>বিক্রেতার সাথে যোগাযোগ করুন</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* Buyer-to-Seller Inquiry & Phone Number Storage Modal */}
      <ResponsiveModal
        isOpen={Boolean(inquiryAd)}
        onClose={() => setInquiryAd(null)}
        maxWidthClass="max-w-md"
        badge={
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 dark:text-blue-400">
            <UserCheck className="h-4 w-4" /> বিক্রেতার সাথে নিরাপদ যোগাযোগ
          </span>
        }
        title={inquiryAd?.title}
        subtitle="আপনার নাম ও ফোন নম্বর জমা দিন। আপনার তথ্য সংরক্ষিত থাকবে এবং বিক্রেতার সরাসরি ফোন নম্বর উন্মুক্ত হবে।"
      >
        {inquiryAd && (
          <div>

            <form onSubmit={handleInquirySubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  আপনার পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={e => setBuyerName(e.target.value)}
                  placeholder="যেমন: তানভির আহমেদ"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  আপনার মোবাইল নম্বর (যোগাযোগের জন্য) *
                </label>
                <input
                  type="text"
                  required
                  value={buyerPhone}
                  onChange={e => setBuyerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  ইমেইল এড্রেস (ঐচ্ছিক)
                </label>
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={e => setBuyerEmail(e.target.value)}
                  placeholder="buyer@gmail.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  আপনার বার্তা / প্রস্তাব *
                </label>
                <textarea
                  rows={3}
                  required
                  value={buyerMessage}
                  onChange={e => setBuyerMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{isSending ? 'সংরক্ষণ হচ্ছে...' : 'বার্তা পাঠান ও বিক্রেতার নম্বর দেখুন'}</span>
              </button>
            </form>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
