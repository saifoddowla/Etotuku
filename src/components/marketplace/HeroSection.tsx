/**
 * @license
 * Akhanei (এখানেই) — Vibrant Marketplace Hero Section
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { LogoWatermark } from '../common/LogoWatermark';
import {
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Download,
  Users,
  Droplets,
  Building2,
  Tag,
  TrendingUp,
  Flame,
  X,
  ArrowUpRight,
  Layers
} from 'lucide-react';

interface HeroSectionProps {
  onSearch: (query: string) => void;
}

interface TrendingCategoryItem {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  source: 'marketplace' | 'classified_new' | 'classified_used' | 'rental';
  itemCount: number;
  popularity: number;
  imageUrl?: string;
}

interface TrendingSearchItem {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  kind: 'product' | 'classified' | 'rental';
  classifiedSubFilter?: 'NEW_PRODUCT' | 'USED_PRODUCT';
  pricePaisa: number;
  statLabel: string;
  badge: string;
  image?: string;
  score: number;
  searchBlob: string;
}

const MARKETPLACE_CATEGORY_META: Record<string, { nameBn: string; nameEn: string }> = {
  new_goods: { nameBn: 'নতুন ব্র্যান্ড পণ্য', nameEn: 'New Brand Goods' },
  dropshipping: { nameBn: 'রিসেলিং ও ড্রপশিপিং', nameEn: 'Reselling & Dropshipping' },
  scripts: { nameBn: 'ওয়েব ও মোবাইল স্ক্রিপ্ট', nameEn: 'Web & Mobile Scripts' },
  templates: { nameBn: 'বিজনেস ও ট্যাক্স এক্সেল', nameEn: 'Business & Tax Excel' },
  graphics: { nameBn: 'বাংলা ফন্ট ও আর্ট', nameEn: 'Bangla Fonts & Graphics' },
  ebooks: { nameBn: 'ই-কমার্স ই-বুক', nameEn: 'E-commerce E-books' },
  ai_prompts: { nameBn: 'মার্কেটিং এআই প্রম্পট', nameEn: 'Marketing AI Prompts' },
  themes: { nameBn: 'ওয়েব থিম ও UI', nameEn: 'Web Themes & UI' }
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const {
    setCurrentView,
    setSelectedProductId,
    openListing,
    seekerProfile,
    recordCombinedSearch,
    products,
    classifiedAds,
    rentals,
    dynamicCategories,
    t
  } = useApp();
  const [searchInput, setSearchInput] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const normalizedQuery = searchInput.trim().toLowerCase();

  // Compute live popular categories dynamically from active products, classifieds, rentals & dynamicCategories
  const allPopularCategories = useMemo<TrendingCategoryItem[]>(() => {
    const list: TrendingCategoryItem[] = [];

    // 1. Marketplace / Digital / Dropshipping categories grouped from live products
    const marketGroups = new Map<
      string,
      { count: number; popularity: number; topImage?: string; topSales: number }
    >();
    products.forEach(p => {
      if (p.status !== 'approved') return;
      const prev = marketGroups.get(p.category) || {
        count: 0,
        popularity: 0,
        topImage: p.coverImage,
        topSales: -1
      };
      const score = (p.salesCount || 0) * 10 + (p.reviewsCount || 0) * 2 + (p.isPlatformOwned ? 25 : 0);
      marketGroups.set(p.category, {
        count: prev.count + 1,
        popularity: prev.popularity + score + 20,
        topImage: (p.salesCount || 0) > prev.topSales ? p.coverImage : prev.topImage,
        topSales: Math.max(prev.topSales, p.salesCount || 0)
      });
    });

    marketGroups.forEach((stats, catKey) => {
      const meta = MARKETPLACE_CATEGORY_META[catKey];
      list.push({
        id: `market_${catKey}`,
        slug: catKey,
        nameBn: meta?.nameBn || catKey,
        nameEn: meta?.nameEn || catKey,
        source: 'marketplace',
        itemCount: stats.count,
        popularity: stats.popularity,
        imageUrl: stats.topImage
      });
    });

    // 2. Active Classified & Rental categories aggregated from live listings
    const approvedAds = classifiedAds.filter(a => a.status === 'approved' && a.isPublished !== false);
    const approvedRentals = rentals.filter(r => r.status === 'approved' && r.isPublished !== false);

    dynamicCategories
      .filter(c => c.isActive !== false)
      .forEach(cat => {
        const cleanId = cat.id.replace(/^cat_/, '');
        if (cat.listingType === 'NEW_PRODUCT' || cat.listingType === 'USED_PRODUCT') {
          const matchingAds = approvedAds.filter(
            ad =>
              ad.category === cat.slug ||
              ad.category === cleanId ||
              (cleanId === 'used_vehicles' && ad.category === 'vehicles') ||
              (cleanId === 'used_electronics' && (ad.category === 'electronics' || ad.category === 'mobiles')) ||
              (cleanId === 'used_furniture' && ad.category === 'furniture')
          );
          if (matchingAds.length > 0) {
            const pop = matchingAds.reduce(
              (sum, ad) =>
                sum +
                25 +
                (ad.viewCount || 0) +
                (ad.isTopAd ? 100 : 0) +
                (ad.isFeatured ? 80 : 0),
              0
            );
            list.push({
              id: cat.id,
              slug: cat.slug,
              nameBn: cat.nameBn,
              nameEn: cat.nameEn,
              source: cat.listingType === 'NEW_PRODUCT' ? 'classified_new' : 'classified_used',
              itemCount: matchingAds.length,
              popularity: pop,
              imageUrl: matchingAds[0]?.images?.[0] || cat.imageUrl
            });
          }
        } else if (cat.listingType === 'RENTAL') {
          const matchingRentals = approvedRentals.filter(
            r => r.category === cat.slug || r.category === cleanId
          );
          if (matchingRentals.length > 0) {
            const pop = matchingRentals.reduce(
              (sum, r) => sum + 25 + (r.viewCount || 0) + (r.isFeatured ? 90 : 0),
              0
            );
            list.push({
              id: cat.id,
              slug: cat.slug,
              nameBn: cat.nameBn,
              nameEn: cat.nameEn,
              source: 'rental',
              itemCount: matchingRentals.length,
              popularity: pop,
              imageUrl: matchingRentals[0]?.images?.[0] || cat.imageUrl
            });
          }
        }
      });

    return list.sort((a, b) => b.popularity - a.popularity || b.itemCount - a.itemCount);
  }, [products, classifiedAds, rentals, dynamicCategories]);

  const trendingCategories = useMemo(() => {
    if (!normalizedQuery) {
      return allPopularCategories.slice(0, 6);
    }
    return allPopularCategories
      .filter(
        c =>
          c.nameBn.toLowerCase().includes(normalizedQuery) ||
          c.nameEn.toLowerCase().includes(normalizedQuery) ||
          c.slug.toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 6);
  }, [allPopularCategories, normalizedQuery]);

  // Compute live trending products, classifieds & rentals dynamically
  const allTrendingItems = useMemo<TrendingSearchItem[]>(() => {
    const items: TrendingSearchItem[] = [];

    products.forEach(p => {
      if (p.status !== 'approved') return;
      const catMeta = MARKETPLACE_CATEGORY_META[p.category];
      items.push({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: `${p.vendorName} · ${catMeta?.nameBn || p.category}`,
        kind: 'product',
        pricePaisa: p.discountPricePaisa || p.pricePaisa,
        statLabel: `${(p.salesCount || 0).toLocaleString()} বিক্রি`,
        badge: catMeta?.nameBn || 'স্টোর পণ্য',
        image: p.coverImage,
        score: (p.salesCount || 0) * 12 + (p.reviewsCount || 0) * 3 + (p.isPlatformOwned ? 45 : 0),
        searchBlob: `${p.title} ${p.vendorName} ${p.category} ${catMeta?.nameBn || ''} ${catMeta?.nameEn || ''} ${p.description} ${(p.features || []).join(' ')}`.toLowerCase()
      });
    });

    classifiedAds.forEach(ad => {
      if (ad.status !== 'approved' || ad.isPublished === false) return;
      const isUsed = ad.listingType === 'USED_PRODUCT' || ad.condition !== 'new';
      items.push({
        id: ad.id,
        slug: ad.slug || ad.id,
        title: ad.title,
        subtitle: `${ad.upazila}, ${ad.district}${ad.brand ? ` · ${ad.brand}` : ''}`,
        kind: 'classified',
        classifiedSubFilter: isUsed ? 'USED_PRODUCT' : 'NEW_PRODUCT',
        pricePaisa: ad.pricePaisa,
        statLabel: `${(ad.viewCount || 0).toLocaleString()} ভিউ`,
        badge: isUsed ? 'ব্যবহৃত পণ্য' : 'নতুন পণ্য',
        image: ad.images?.[0],
        score:
          (ad.viewCount || 0) +
          (ad.isTopAd ? 220 : 0) +
          (ad.isFeatured ? 150 : 0) +
          (ad.isUrgent ? 80 : 0),
        searchBlob: `${ad.title} ${ad.category} ${ad.brand || ''} ${ad.model || ''} ${ad.district} ${ad.upazila} ${ad.description}`.toLowerCase()
      });
    });

    rentals.forEach(r => {
      if (r.status !== 'approved' || !r.isPublished) return;
      items.push({
        id: r.id,
        slug: r.slug || r.id,
        title: r.title,
        subtitle: `${r.upazila}, ${r.district} · ${r.subTypeLabel}`,
        kind: 'rental',
        pricePaisa: r.rentAmountPaisa,
        statLabel: `${(r.viewCount || 0).toLocaleString()} ভিউ`,
        badge: 'ভাড়া হবে',
        image: r.images?.[0],
        score: (r.viewCount || 0) + (r.isFeatured ? 180 : 0),
        searchBlob: `${r.title} ${r.subTypeLabel} ${r.category} ${r.district} ${r.upazila} ${r.description}`.toLowerCase()
      });
    });

    return items.sort((a, b) => b.score - a.score);
  }, [products, classifiedAds, rentals]);

  const trendingItems = useMemo(() => {
    if (!normalizedQuery) {
      return allTrendingItems.slice(0, 6);
    }
    return allTrendingItems
      .filter(item => item.searchBlob.includes(normalizedQuery))
      .sort((a, b) => {
        const aTitleMatch = a.title.toLowerCase().includes(normalizedQuery) ? 1 : 0;
        const bTitleMatch = b.title.toLowerCase().includes(normalizedQuery) ? 1 : 0;
        if (aTitleMatch !== bTitleMatch) return bTitleMatch - aTitleMatch;
        return b.score - a.score;
      })
      .slice(0, 6);
  }, [allTrendingItems, normalizedQuery]);

  // Real-time clickable keyword chips derived from top categories & products
  const trendingKeywords = useMemo(() => {
    const terms: string[] = [];
    const seen = new Set<string>();
    const addTerm = (raw: string) => {
      const cleaned = raw.trim();
      if (!cleaned) return;
      const lower = cleaned.toLowerCase();
      if (seen.has(lower)) return;
      seen.add(lower);
      terms.push(cleaned);
    };

    if (!normalizedQuery) {
      allPopularCategories.slice(0, 3).forEach(c => addTerm(c.nameBn));
      allTrendingItems.slice(0, 5).forEach(item => {
        const shortTitle = item.title.split(/[-–—|,(]/)[0].trim();
        addTerm(shortTitle.length > 26 ? shortTitle.slice(0, 26).trim() : shortTitle);
      });
    } else {
      trendingCategories.forEach(c => addTerm(c.nameBn));
      trendingItems.forEach(item => {
        const shortTitle = item.title.split(/[-–—|,(]/)[0].trim();
        addTerm(shortTitle.length > 28 ? shortTitle.slice(0, 28).trim() : shortTitle);
      });
    }
    return terms.slice(0, 5);
  }, [allPopularCategories, allTrendingItems, trendingCategories, trendingItems, normalizedQuery]);

  const executeSearch = (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    setSearchInput(q);
    setIsDropdownOpen(false);
    const ql = q.toLowerCase();

    const matchedProducts = products.filter(
      p =>
        p.status === 'approved' &&
        (p.title.toLowerCase().includes(ql) ||
          p.description.toLowerCase().includes(ql) ||
          p.category.toLowerCase().includes(ql) ||
          p.vendorName.toLowerCase().includes(ql) ||
          (MARKETPLACE_CATEGORY_META[p.category]?.nameBn || '').toLowerCase().includes(ql) ||
          (MARKETPLACE_CATEGORY_META[p.category]?.nameEn || '').toLowerCase().includes(ql))
    );
    const matchedAds = classifiedAds.filter(
      a =>
        a.status === 'approved' &&
        a.isPublished !== false &&
        (a.title.toLowerCase().includes(ql) ||
          a.category.toLowerCase().includes(ql) ||
          (a.brand || '').toLowerCase().includes(ql) ||
          (a.model || '').toLowerCase().includes(ql) ||
          a.description.toLowerCase().includes(ql))
    );
    const matchedRentals = rentals.filter(
      r =>
        r.status === 'approved' &&
        r.isPublished &&
        (r.title.toLowerCase().includes(ql) ||
          r.subTypeLabel.toLowerCase().includes(ql) ||
          r.category.toLowerCase().includes(ql) ||
          r.description.toLowerCase().includes(ql))
    );

    if (seekerProfile) {
      const matched = [...matchedProducts, ...matchedAds, ...matchedRentals];
      recordCombinedSearch({
        section:
          matchedProducts.length > 0
            ? 'marketplace'
            : matchedAds.length > 0
            ? 'classifieds'
            : matchedRentals.length > 0
            ? 'rentals'
            : 'marketplace',
        query: q,
        matchedIds: matched.map(m => m.id),
        matchedTitles: matched.slice(0, 6).map(m => m.title)
      });
    }

    if (matchedProducts.length > 0) {
      onSearch(q);
      return;
    }
    if (matchedAds.length > 0) {
      const firstAd = matchedAds[0];
      const isUsed = firstAd.listingType === 'USED_PRODUCT' || firstAd.condition !== 'new';
      setCurrentView('classifieds', {
        subFilter: matchedAds.every(a => (a.listingType || (a.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) === (isUsed ? 'USED_PRODUCT' : 'NEW_PRODUCT'))
          ? isUsed
            ? 'USED_PRODUCT'
            : 'NEW_PRODUCT'
          : 'all',
        condition: 'all',
        category: matchedAds.every(a => a.category === firstAd.category) ? firstAd.category : 'all'
      });
      return;
    }
    if (matchedRentals.length > 0) {
      setCurrentView('rentals');
      return;
    }

    onSearch(q);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchInput);
  };

  const handleCategorySelect = (cat: TrendingCategoryItem) => {
    setIsDropdownOpen(false);
    if (cat.source === 'marketplace') {
      onSearch('');
      setCurrentView('marketplace', { marketCategory: cat.slug });
    } else if (cat.source === 'classified_new') {
      setCurrentView('classifieds', {
        subFilter: 'NEW_PRODUCT',
        condition: 'new',
        category: cat.slug
      });
    } else if (cat.source === 'classified_used') {
      setCurrentView('classifieds', {
        subFilter: 'USED_PRODUCT',
        condition: 'used',
        category: cat.slug
      });
    } else {
      setCurrentView('rentals');
    }
  };

  const handleTrendingItemSelect = (item: TrendingSearchItem) => {
    setIsDropdownOpen(false);
    if (item.kind === 'product') {
      setSelectedProductId(item.id);
    } else if (item.kind === 'classified') {
      openListing('classifieds', item.slug || item.id, item.classifiedSubFilter || 'all');
    } else {
      openListing('rentals', item.slug || item.id);
    }
  };

  return (
    <div className="relative overflow-x-clip bg-gradient-to-b from-blue-50/75 via-[#F8FAFC] to-orange-50/45 py-10 lg:py-16 border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Column: Headline & Search */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-extrabold text-blue-900">
              <Sparkles className="h-3.5 w-3.5 text-blue-700" />
              <span>২০১২ থেকে আস্থার সাথে · বাংলাদেশের বিশ্বস্ত ডিজিটাল ও পণ্য মার্কেটপ্লেস</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl leading-tight">
              {t('brand.tagline')}
              <span className="block bg-gradient-to-r from-blue-700 via-blue-600 to-orange-600 bg-clip-text text-transparent mt-1.5 text-2xl sm:text-3xl lg:text-[2.15rem]">
                {t('brand.promise')}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-800 max-w-xl leading-relaxed font-medium">
              পুরাতন ও ব্যবহৃত পণ্য, রুম-বাড়ি-ফ্ল্যাট-জমি-গুদাম-গাড়ি-ওয়েবসাইট-ডোমেইন-গবাদিপশু ভাড়া, নতুন ব্র্যান্ড পণ্য, ডিজিটাল সফটওয়্যার, রিসেলিং/ড্রপশিপিং ও ৬৪ জেলার রক্তদাতা ডিরেক্টরি।
            </p>

            {/* Prominent Search Bar + Real-Time Trending Searches Dropdown */}
            <div ref={searchContainerRef} className="relative max-w-xl z-40">
              <form
                onSubmit={handleSearchSubmit}
                className="flex w-full items-center rounded-xl border-2 border-orange-500 bg-white p-1.5 shadow-lg shadow-orange-500/10"
              >
                <Search className="ml-3 h-5 w-5 text-slate-600 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchInput}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={e => {
                    setSearchInput(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  placeholder={t('common.search_placeholder')}
                  aria-label={t('common.search_placeholder')}
                  aria-expanded={isDropdownOpen}
                  aria-autocomplete="list"
                  className="w-full bg-transparent px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-600 focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setIsDropdownOpen(true);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="অনুসন্ধান মুছুন"
                    className="mr-1 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-lg bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors shrink-0"
                >
                  অনুসন্ধান
                </button>
              </form>

              {/* Real-Time Trending Searches Dropdown */}
              {isDropdownOpen && (
                <div
                  role="listbox"
                  aria-label="ট্রেন্ডিং অনুসন্ধান"
                  className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 overflow-hidden dark:border-slate-700 dark:bg-slate-900"
                >
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-orange-50 via-white to-blue-50 px-4 py-2.5 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-600 text-white shadow-sm">
                        <Flame className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                        {normalizedQuery
                          ? `রিয়েল-টাইম অনুসন্ধান: "${searchInput.trim()}"`
                          : 'ট্রেন্ডিং অনুসন্ধান (রিয়েল-টাইম)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(false)}
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      বন্ধ করুন
                    </button>
                  </div>

                  <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {/* Quick Popular Keywords */}
                    {trendingKeywords.length > 0 && (
                      <div className="p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                          <TrendingUp className="h-3.5 w-3.5 text-orange-600" />
                          <span>জনপ্রিয় কীওয়ার্ড</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {trendingKeywords.map(term => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => executeSearch(term)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-orange-500"
                            >
                              <Search className="h-3 w-3 text-orange-600 shrink-0" />
                              <span className="truncate max-w-[180px]">{term}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Trending Categories */}
                    {trendingCategories.length > 0 && (
                      <div className="p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                          <Layers className="h-3.5 w-3.5 text-blue-700" />
                          <span>জনপ্রিয় ক্যাটাগরি সমূহ</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {trendingCategories.map(cat => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => handleCategorySelect(cat)}
                              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-left hover:border-blue-400 hover:bg-blue-50/70 transition-colors dark:border-slate-700/80 dark:bg-slate-800/70 dark:hover:border-blue-500"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {cat.imageUrl ? (
                                  <img
                                    src={resolveMediaUrl(cat.imageUrl)}
                                    alt={cat.nameBn}
                                    onError={handleMediaError}
                                    className="h-8 w-8 rounded-lg object-cover border border-slate-200 shrink-0 dark:border-slate-700"
                                  />
                                ) : (
                                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 shrink-0">
                                    <Tag className="h-4 w-4" />
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <p className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                                    {cat.nameBn}
                                  </p>
                                  <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate">
                                    {cat.itemCount.toLocaleString()}টি সক্রিয় আইটেম
                                  </p>
                                </div>
                              </div>
                              <ArrowUpRight className="h-3.5 w-3.5 text-blue-700 shrink-0 dark:text-blue-400" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Trending Products & Hot Listings */}
                    {trendingItems.length > 0 && (
                      <div className="p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                          <Flame className="h-3.5 w-3.5 text-orange-600" />
                          <span>ট্রেন্ডিং ও জনপ্রিয় পণ্য</span>
                        </div>
                        <div className="space-y-1.5">
                          {trendingItems.map(item => (
                            <button
                              key={`${item.kind}_${item.id}`}
                              type="button"
                              onClick={() => handleTrendingItemSelect(item)}
                              className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-orange-50/80 transition-colors dark:hover:bg-slate-800/80"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={resolveMediaUrl(item.image)}
                                  alt={item.title}
                                  onError={handleMediaError}
                                  className="h-10 w-10 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0 dark:border-slate-700"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                                    {item.title}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                                    <span className="rounded bg-blue-50 px-1.5 py-0.5 font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                      {item.badge}
                                    </span>
                                    <span className="truncate">{item.subtitle}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-xs font-extrabold text-orange-600 font-mono">
                                  {item.pricePaisa > 0
                                    ? `৳${(item.pricePaisa / 100).toLocaleString()}`
                                    : 'আলোচনা সাপেক্ষে'}
                                </p>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                  {item.statLabel}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Empty state when typed query yields no direct items */}
                    {trendingCategories.length === 0 && trendingItems.length === 0 && (
                      <div className="p-5 text-center space-y-2">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          "{searchInput.trim()}" অনুযায়ী সরাসরি কোনো ট্রেন্ডিং ফলাফল পাওয়া যায়নি।
                        </p>
                        <button
                          type="button"
                          onClick={() => executeSearch(searchInput)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-700 transition-colors"
                        >
                          <Search className="h-3.5 w-3.5" />
                          <span>মার্কেটপ্লেসে খুঁজুন</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Footer CTA when typing */}
                  {normalizedQuery && (trendingCategories.length > 0 || trendingItems.length > 0) && (
                    <button
                      type="button"
                      onClick={() => executeSearch(searchInput)}
                      className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-blue-700 hover:bg-blue-50 transition-colors dark:border-slate-800 dark:bg-slate-800/70 dark:text-blue-400 dark:hover:bg-slate-800"
                    >
                      <span>"{searchInput.trim()}" লিখে সব ফলাফল দেখুন</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Quick Navigation Tags */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-800">
              <span className="font-extrabold text-slate-900">দ্রুত যান:</span>
              <button
                type="button"
                onClick={() => setCurrentView('rentals')}
                className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 font-bold text-white shadow-sm hover:bg-blue-800 transition-colors"
              >
                <Building2 className="h-3.5 w-3.5" /> ভাড়া হবে (রুম, ফ্ল্যাট, গাড়ি, ওয়েব)
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentView('classifieds', {
                    subFilter: 'USED_PRODUCT',
                    condition: 'used',
                    category: 'all'
                  })
                }
                className="inline-flex items-center gap-1 rounded-md bg-amber-100 border border-amber-300 px-2.5 py-1.5 font-bold text-amber-950 hover:bg-amber-200 transition-colors"
              >
                <Tag className="h-3.5 w-3.5 text-amber-800" /> ব্যবহৃত ও পুরাতন পণ্য
              </button>
              <button
                type="button"
                onClick={() => {
                  onSearch('');
                  setCurrentView('marketplace', { marketCategory: 'new_goods' });
                }}
                className="rounded-md bg-white border border-slate-300 px-2.5 py-1.5 font-semibold hover:border-blue-600 hover:text-blue-800 transition-colors"
              >
                নতুন পণ্য
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('blood_donors')}
                className="inline-flex items-center gap-1 rounded-md bg-red-50 border border-red-200 px-2.5 py-1.5 font-bold text-red-700 hover:bg-red-100 transition-colors"
              >
                <Droplets className="h-3.5 w-3.5" /> রক্তদাতা খুঁজুন
              </button>
            </div>

            {/* Trust Indicators Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-300 pt-5 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-700 shrink-0" />
                <span className="text-slate-900 font-bold">যাচাইকৃত ভেন্ডর ও KYC</span>
              </div>
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-orange-600 shrink-0" />
                <span className="text-slate-900 font-bold">তাৎক্ষণিক ডাউনলোড ভল্ট</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-700 shrink-0" />
                <span className="text-slate-900 font-bold">৬৪ জেলার বিজ্ঞাপন ও ভাড়া</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Asset in Clean Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-white group">
              <div className="relative overflow-hidden">
                <img
                  src="/assets/images/hero_marketplace_banner_1794403414177.jpg"
                  alt="এতটুকু (Etotuku) ডিজিটাল মার্কেটপ্লেস"
                  loading="eager"
                  decoding="async"
                  onError={handleMediaError}
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <LogoWatermark size="md" />
              </div>
              <div className="p-5 space-y-3 bg-white">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-blue-100 text-blue-900 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider">
                    অফিসিয়াল রিলিজ
                  </span>
                  <span className="text-sm font-extrabold text-orange-600 font-mono">
                    ৳৬,৫০০
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] line-clamp-1">
                    এতটুকু (Etotuku) কমপ্লিট মাল্টিভেন্ডর মার্কেটপ্লেস সিস্টেম
                  </h3>
                  <p className="text-xs text-slate-700 line-clamp-1 mt-0.5 font-medium">
                    ফুল TypeScript React, Express, PostgreSQL সাথে বিকাশ, নগদ ও রকেট পেমেন্ট।
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCurrentView('marketplace', { marketCategory: 'all' })}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors shadow-sm"
                  >
                    <span>এক্সপ্লোর করুন</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView('advertise')}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    এখানে বিজ্ঞাপন দিন
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
