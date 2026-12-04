/**
 * @license
 * Akhanei (এখানেই) — Digital, New Goods & Dropshipping Product Card Component
 */

import React from 'react';
import { DigitalProduct } from '../../types';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { LogoWatermark } from '../common/LogoWatermark';
import { ShareContentButton } from '../common/ShareContentButton';
import { RatingStars } from '../common/RatingStars';
import { ShoppingBag, Download, ShieldCheck, Check, Bell, BellRing } from 'lucide-react';

interface DigitalProductCardProps {
  product: DigitalProduct;
  onSelect: (product: DigitalProduct) => void;
}

const getCategoryLabel = (cat: DigitalProduct['category']) => {
  switch (cat) {
    case 'scripts':
      return 'স্ক্রিপ্ট';
    case 'templates':
      return 'টেমপ্লেট';
    case 'graphics':
      return 'বাংলা ফন্ট';
    case 'ebooks':
      return 'ই-বুক';
    case 'ai_prompts':
      return 'এআই প্রম্পট';
    case 'new_goods':
      return 'নতুন পণ্য';
    case 'dropshipping':
      return 'রিসেলিং / ড্রপশিপিং';
    default:
      return 'ডিজিটাল';
  }
};

export const DigitalProductCard: React.FC<DigitalProductCardProps> = ({ product, onSelect }) => {
  const { addToCart, cart, openPriceAlertFor, getPriceAlertFor, t } = useApp();

  const isPurchasedInCart = cart.some(item => item.product.id === product.id);
  const activePricePaisa = product.discountPricePaisa || product.pricePaisa;
  const activeAlert = getPriceAlertFor(product.id);

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      {/* Product Image Preview */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer"
      >
        <img
          src={resolveMediaUrl(product.coverImage)}
          alt={product.title}
          width={400}
          height={300}
          loading="eager"
          decoding="async"
          onError={handleMediaError}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <LogoWatermark size="sm" />

        {/* Official Platform Badge or Vendor Category Tag */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-20">
          {product.isPlatformOwned ? (
            <span className="flex items-center gap-1 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white shadow">
              <ShieldCheck className="h-3.5 w-3.5" /> অফিসিয়াল এতটুকু
            </span>
          ) : (
            <span className="rounded bg-slate-900/85 backdrop-blur px-2.5 py-0.5 text-xs font-bold text-white">
              {getCategoryLabel(product.category)}
            </span>
          )}
        </div>

        {/* Version Badge */}
        <div className="absolute bottom-2.5 right-2.5 rounded bg-black/70 backdrop-blur px-2 py-0.5 text-xs font-mono font-bold text-white">
          v{product.version}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex flex-1 flex-col p-4">
        {/* Unboxed Metadata (NO PILLS) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700 dark:text-slate-300 mb-1.5">
          <span className="truncate max-w-[130px] font-bold text-slate-900 dark:text-white">
            {product.vendorName}
          </span>
          <span aria-hidden="true">·</span>
          <RatingStars rating={product.rating} reviewsCount={product.reviewsCount} size="xs" />
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-0.5 tabular-nums text-xs font-semibold">
            <Download className="h-3 w-3" /> {product.salesCount}
          </span>
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelect(product)}
          className="text-sm font-extrabold text-[#0F172A] dark:text-white hover:text-blue-700 transition-colors line-clamp-2 cursor-pointer mb-2"
        >
          {product.title}
        </h3>

        {/* Features Preview */}
        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 mb-4 leading-relaxed">
          {product.description}
        </p>

        {/* License & Resell Notice */}
        <div className="mt-auto pt-2 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
          <span className="font-bold text-blue-700 dark:text-blue-400">
            {product.dropshipAllowed ? '✓ ড্রপশিপিং ও রিসেল' : product.resellAllowed ? '✓ রিসেল সুবিধা' : 'ব্যক্তিগত ব্যবহার'}
          </span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{product.fileFormat}</span>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-[#F97316] tabular-nums">
                {t('common.bdt')}{(activePricePaisa / 100).toLocaleString()}
              </span>
              {product.discountPricePaisa && (
                <span className="text-xs text-slate-600 dark:text-slate-400 line-through tabular-nums">
                  {t('common.bdt')}{(product.pricePaisa / 100).toLocaleString()}
                </span>
              )}
            </div>
            <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">তাৎক্ষণিক এক্সেস</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                openPriceAlertFor({
                  listingType: 'DIGITAL',
                  listingId: product.id,
                  listingTitle: product.title,
                  listingSlug: product.slug,
                  imageUrl: product.coverImage,
                  currentPricePaisa: activePricePaisa
                });
              }}
              title={activeAlert ? 'প্রাইস অ্যালার্ট চালু আছে' : 'প্রাইস অ্যালার্ট সেট করুন'}
              aria-label="প্রাইস অ্যালার্ট সেট করুন"
              className={`rounded-lg p-1.5 transition-colors ${
                activeAlert
                  ? 'border border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {activeAlert ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
            </button>
            <ShareContentButton
              compact
              title={product.title}
              path={`/marketplace/?product=${encodeURIComponent(product.slug || product.id)}`}
              imageUrl={product.coverImage}
              description={product.description}
            />
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              বিস্তারিত
            </button>
            <button
              type="button"
              onClick={() => addToCart(product, 'personal')}
              disabled={isPurchasedInCart}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${
                isPurchasedInCart
                  ? 'bg-orange-600 text-white cursor-default'
                  : 'bg-blue-700 text-white hover:bg-blue-700 active:scale-95'
              }`}
            >
              {isPurchasedInCart ? (
                <>
                  <Check className="h-3.5 w-3.5" /> যুক্ত
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" /> কার্ট
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
