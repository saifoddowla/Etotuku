/**
 * @license
 * Etotuku (এতটুকু) — Marketplace 5-Star Vendor & Product Rating Display
 */

import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  reviewsCount?: number;
  size?: 'xs' | 'sm' | 'md';
  showScore?: boolean;
  showReviewsLabel?: boolean;
  className?: string;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewsCount,
  size = 'xs',
  showScore = true,
  showReviewsLabel = false,
  className = ''
}) => {
  const safeRating = Math.max(0, Math.min(5, Number.isFinite(rating) ? rating : 0));
  const iconCls =
    size === 'md' ? 'h-4 w-4' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-3 w-3';
  const textCls =
    size === 'md' ? 'text-sm' : size === 'sm' ? 'text-xs' : 'text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${textCls} ${className}`}
      aria-label={`ভেন্ডর রেটিং ৫ এর মধ্যে ${safeRating.toFixed(1)}`}
      title={`রেটিং ${safeRating.toFixed(1)} / 5.0`}
    >
      <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
        {[1, 2, 3, 4, 5].map(starIndex => {
          const fillRatio = Math.max(0, Math.min(1, safeRating - (starIndex - 1)));
          const widthCls =
            fillRatio >= 0.85
              ? 'w-full'
              : fillRatio >= 0.65
              ? 'w-3/4'
              : fillRatio >= 0.35
              ? 'w-1/2'
              : fillRatio >= 0.15
              ? 'w-1/4'
              : '';

          return (
            <span key={starIndex} className={`relative inline-block ${iconCls}`}>
              <Star className={`${iconCls} text-slate-300 dark:text-slate-600`} />
              {widthCls && (
                <span className={`absolute inset-y-0 left-0 overflow-hidden ${widthCls}`}>
                  <Star className={`${iconCls} fill-amber-400 text-amber-500`} />
                </span>
              )}
            </span>
          );
        })}
      </span>

      {showScore && (
        <span className="font-bold text-[#0F172A] dark:text-white tabular-nums">
          {safeRating.toFixed(1)}
        </span>
      )}

      {typeof reviewsCount === 'number' && (
        <span className="text-slate-600 dark:text-slate-400 tabular-nums font-medium">
          ({reviewsCount}{showReviewsLabel ? ' রিভিউ' : ''})
        </span>
      )}
    </span>
  );
};
