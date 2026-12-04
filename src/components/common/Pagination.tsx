/**
 * @license
 * Akhanei (এখানেই) — Reusable Accessible Pagination Control
 */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  scrollToTop?: boolean;
}

const toBanglaDigits = (value: number): string =>
  value.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  itemLabel = 'আইটেম',
  scrollToTop = true
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(safePage * itemsPerPage, totalItems);

  const handleSelectPage = (page: number) => {
    if (page < 1 || page > totalPages || page === safePage) return;
    onPageChange(page);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Build compact page list with ellipsis for large page counts
  const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (safePage > 3) pages.push('ellipsis-left');
    const windowStart = Math.max(2, safePage - 1);
    const windowEnd = Math.min(totalPages - 1, safePage + 1);
    for (let i = windowStart; i <= windowEnd; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push('ellipsis-right');
    pages.push(totalPages);
  }

  return (
    <nav
      aria-label="পৃষ্ঠা নেভিগেশন"
      className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        মোট <strong className="text-slate-900 dark:text-white">{toBanglaDigits(totalItems)}</strong>টি {itemLabel}-এর মধ্যে{' '}
        <strong className="text-blue-700 dark:text-blue-400">
          {toBanglaDigits(startIdx)}–{toBanglaDigits(endIdx)}
        </strong>{' '}
        নম্বর প্রদর্শিত হচ্ছে (পৃষ্ঠা {toBanglaDigits(safePage)}/{toBanglaDigits(totalPages)})
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectPage(safePage - 1)}
          disabled={safePage === 1}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>পূর্ববর্তী</span>
        </button>

        {pages.map(item =>
          typeof item === 'string' ? (
            <span
              key={item}
              className="px-2 py-1 text-xs font-bold text-slate-500 dark:text-slate-400 select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => handleSelectPage(item)}
              aria-current={item === safePage ? 'page' : undefined}
              className={`min-w-[34px] rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
                item === safePage
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {toBanglaDigits(item)}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handleSelectPage(safePage + 1)}
          disabled={safePage === totalPages}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <span>পরবর্তী</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
};
