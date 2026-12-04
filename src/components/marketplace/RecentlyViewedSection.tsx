/**
 * @license
 * Etotuku (এতটুকু) — Recently Viewed Products & Classifieds Section for Home View
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { DigitalProduct, RecentlyViewedItem } from '../../types';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { LogoWatermark } from '../common/LogoWatermark';
import {
  Clock,
  X,
  Trash2,
  Bell,
  BellRing,
  ArrowRight,
  TrendingDown,
  Sparkles,
  ShoppingBag
} from 'lucide-react';

interface RecentlyViewedSectionProps {
  onSelectProduct: (product: DigitalProduct) => void;
}

const TYPE_BADGE: Record<RecentlyViewedItem['itemType'], { label: string; cls: string }> = {
  DIGITAL: { label: 'ডিজিটাল', cls: 'bg-blue-700 text-white' },
  NEW_PRODUCT: { label: 'নতুন পণ্য', cls: 'bg-emerald-700 text-white' },
  USED_PRODUCT: { label: 'পুরাতন পণ্য', cls: 'bg-amber-600 text-white' },
  RENTAL: { label: 'ভাড়া হবে', cls: 'bg-indigo-700 text-white' }
};

function formatRelativeBn(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'এইমাত্র দেখা';
  if (mins < 60) return `${mins} মি. আগে`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ঘণ্টা আগে`;
  const days = Math.floor(hrs / 24);
  return `${days} দিন আগে`;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({ onSelectProduct }) => {
  const {
    recentlyViewed,
    removeRecentlyViewed,
    clearRecentlyViewed,
    products,
    classifiedAds,
    rentals,
    openListing,
    setCurrentView,
    openPriceAlertFor,
    getPriceAlertFor
  } = useApp();

  const handleOpenItem = (item: RecentlyViewedItem) => {
    if (item.itemType === 'DIGITAL') {
      const matched = products.find(p => p.id === item.id || p.slug === item.slug);
      if (matched) {
        onSelectProduct(matched);
      } else {
        setCurrentView('marketplace', { marketCategory: 'all' });
      }
      return;
    }
    if (item.itemType === 'RENTAL') {
      const matched = rentals.find(r => r.id === item.id || r.slug === item.slug);
      openListing('rentals', matched?.slug || item.slug || item.id);
      return;
    }
    const matched = classifiedAds.find(a => a.id === item.id || a.slug === item.slug);
    openListing(
      'classifieds',
      matched?.slug || item.slug || item.id,
      item.itemType === 'NEW_PRODUCT' ? 'NEW_PRODUCT' : 'USED_PRODUCT'
    );
  };

  return (
    <section
      aria-label="সম্প্রতি দেখা পণ্যসমূহ"
      className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-blue-50/35 to-orange-50/30 p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-blue-700 to-indigo-700 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
              <Clock className="h-3.5 w-3.5" /> সম্প্রতি দেখা (Recently Viewed)
            </span>
            {recentlyViewed.length > 0 && (
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                সর্বশেষ {recentlyViewed.length}টি আইটেম
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1.5">
            আপনার সম্প্রতি দেখা পণ্য ও বিজ্ঞাপন
          </h2>
          <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">
            আগে দেখা যেকোনো পণ্য, পুরাতন বিজ্ঞাপন বা ভাড়া আইটেমে এক ক্লিকেই ফিরে যান এবং প্রাইস অ্যালার্ট সেট করুন।
          </p>
        </div>

        {recentlyViewed.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-800 dark:text-red-300 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>সব মুছুন</span>
            </button>
          </div>
        )}
      </div>

      {recentlyViewed.length === 0 ? (
        <div className="rounded-xl border border-dashed border-blue-300 bg-white/80 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 dark:border-slate-700 dark:bg-slate-950/60">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                এখনও কোনো পণ্য দেখা হয়নি
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                মার্কেটপ্লেস, পুরাতন পণ্য বা ভাড়া সেকশন থেকে যেকোনো আইটেম ওপেন করলেই তা দ্রুত ফিরে আসার জন্য এখানে যুক্ত হয়ে যাবে।
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('marketplace', { marketCategory: 'all' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>পণ্য দেখুন</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('classifieds', { subFilter: 'USED_PRODUCT' })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300 transition-colors"
            >
              <span>পুরাতন পণ্য</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentlyViewed.slice(0, 8).map(item => {
            // Hydrate live latest price & image if available in state
            const liveProd =
              item.itemType === 'DIGITAL' ? products.find(p => p.id === item.id) : undefined;
            const liveAd =
              item.itemType === 'NEW_PRODUCT' || item.itemType === 'USED_PRODUCT'
                ? classifiedAds.find(a => a.id === item.id)
                : undefined;
            const liveRental =
              item.itemType === 'RENTAL' ? rentals.find(r => r.id === item.id) : undefined;

            const livePricePaisa = liveProd
              ? liveProd.discountPricePaisa || liveProd.pricePaisa
              : liveAd
              ? liveAd.pricePaisa
              : liveRental
              ? liveRental.rentAmountPaisa
              : item.pricePaisa;

            const liveTitle = liveProd?.title || liveAd?.title || liveRental?.title || item.title;
            const liveImage =
              liveProd?.coverImage || liveAd?.images?.[0] || liveRental?.images?.[0] || item.imageUrl;
            const hasPriceDrop = livePricePaisa > 0 && item.pricePaisa > 0 && livePricePaisa < item.pricePaisa;
            const badge = TYPE_BADGE[item.itemType];
            const alertListingType = item.itemType === 'RENTAL' ? null : item.itemType;
            const activeAlert = alertListingType ? getPriceAlertFor(item.id) : undefined;

            return (
              <div
                key={`${item.itemType}-${item.id}`}
                onClick={() => handleOpenItem(item)}
                className="group relative cursor-pointer flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveMediaUrl(liveImage)}
                    alt={liveTitle}
                    width={360}
                    height={225}
                    loading="lazy"
                    decoding="async"
                    onError={handleMediaError}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <LogoWatermark size="sm" />

                  <span className={`absolute top-2 left-2 z-10 rounded px-2 py-0.5 text-[11px] font-extrabold shadow ${badge.cls}`}>
                    {badge.label}
                  </span>

                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      removeRecentlyViewed(item.id, item.itemType);
                    }}
                    aria-label="তালিকা থেকে সরান"
                    title="তালিকা থেকে সরান"
                    className="absolute top-2 right-2 z-20 rounded-full bg-slate-950/75 p-1 text-white hover:bg-red-600 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  {hasPriceDrop && (
                    <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
                      <TrendingDown className="h-3 w-3" /> দাম কমেছে!
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      <span className="truncate">{item.subtitle}</span>
                      <span className="shrink-0">{formatRelativeBn(item.viewedAt)}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white line-clamp-1 mt-1 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      {liveTitle}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-orange-600 tabular-nums">
                        ৳{Math.round(livePricePaisa / 100).toLocaleString()}
                      </span>
                      {hasPriceDrop && (
                        <span className="text-[11px] text-slate-400 line-through tabular-nums">
                          ৳{Math.round(item.pricePaisa / 100).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {alertListingType && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          openPriceAlertFor({
                            listingType: alertListingType,
                            listingId: item.id,
                            listingTitle: liveTitle,
                            listingSlug: item.slug,
                            imageUrl: liveImage,
                            currentPricePaisa: livePricePaisa
                          });
                        }}
                        title={activeAlert ? 'প্রাইস অ্যালার্ট চালু আছে' : 'প্রাইস অ্যালার্ট সেট করুন'}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                          activeAlert
                            ? activeAlert.isTriggered
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {activeAlert ? <BellRing className="h-3 w-3" /> : <Bell className="h-3 w-3" />}
                        <span>{activeAlert ? 'অ্যালার্ট চালু' : 'প্রাইস অ্যালার্ট'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
