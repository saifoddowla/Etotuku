/**
 * @license
 * Akhanei (এখানেই) — Verified Business Directory View
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError, formatWhatsAppUrl, normalizeExternalUrl } from '../../utils/media';
import { Pagination } from '../common/Pagination';
import { ShareContentButton } from '../common/ShareContentButton';
import { RatingStars } from '../common/RatingStars';
import {
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  Search,
  X
} from 'lucide-react';

export const BusinessDirectoryView: React.FC = () => {
  const { directoryListings } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [highlightedBizId, setHighlightedBizId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('business');
    } catch {
      return null;
    }
  });
  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    const syncBizParam = () => {
      try {
        const bParam = new URLSearchParams(window.location.search).get('business');
        setHighlightedBizId(bParam);
        if (bParam) {
          const idx = directoryListings.findIndex(b => b.id === bParam);
          if (idx >= 0) {
            setCurrentPage(Math.floor(idx / ITEMS_PER_PAGE) + 1);
            setTimeout(() => {
              document.getElementById(`biz-card-${bParam}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
          }
        }
      } catch {
        // ignore URL parse error
      }
    };
    syncBizParam();
    window.addEventListener('popstate', syncBizParam);
    return () => window.removeEventListener('popstate', syncBizParam);
  }, [directoryListings]);

  const clearHighlight = () => {
    setHighlightedBizId(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('business');
      window.history.replaceState({}, '', url.pathname + url.search);
    } catch {
      // ignore
    }
  };

  const filtered = directoryListings.filter(biz => {
    const q = searchTerm.toLowerCase();
    return (
      biz.businessName.toLowerCase().includes(q) ||
      biz.category.toLowerCase().includes(q) ||
      biz.district.toLowerCase().includes(q) ||
      biz.description.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBusinesses = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  return (
    <div className="py-8 space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider">
              যাচাইকৃত এন্টারপ্রাইজ নেটওয়ার্ক
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
            বাংলাদেশ বিজনেস ডিরেক্টরি
          </h1>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            দেশব্যাপী ভেরিফায়েড কোম্পানি, সফটওয়্যার এজেন্সি, লজিস্টিকস প্রোভাইডার ও মার্চেন্টদের তালিকা খুঁজুন।
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {highlightedBizId && (
            <button
              type="button"
              onClick={clearHighlight}
              className="inline-flex items-center gap-1 rounded-xl border border-orange-300 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100 shrink-0"
            >
              <X className="h-3.5 w-3.5" /> হাইলাইট সরান
            </button>
          )}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-600" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="কোম্পানির নাম বা ক্যাটাগরি দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {paginatedBusinesses.map(biz => {
          const isHighlighted = highlightedBizId === biz.id;
          return (
            <div
              key={biz.id}
              id={`biz-card-${biz.id}`}
              className={`flex flex-col justify-between rounded-xl border p-5 shadow-sm hover:shadow-md transition-all dark:bg-slate-900 ${
                isHighlighted
                  ? 'border-orange-500 ring-2 ring-orange-500/30 bg-orange-50/40 dark:border-orange-500'
                  : 'border-slate-200 bg-white dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    {biz.logoUrl ? (
                      <img
                        src={resolveMediaUrl(biz.logoUrl)}
                        alt={biz.businessName}
                        width={40}
                        height={40}
                        loading="eager"
                        onError={handleMediaError}
                        className="h-10 w-10 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400 font-bold shrink-0">
                        <Building2 className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{biz.businessName}</span>
                        {biz.isVerified && (
                          <span title="যাচাইকৃত ব্যবসা">
                            <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                          </span>
                        )}
                      </h3>
                      <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">{biz.category}</span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <RatingStars rating={biz.rating} reviewsCount={biz.reviewsCount} size="xs" />
                  </div>
                </div>

                <p className="text-xs text-slate-800 dark:text-slate-200 line-clamp-3 mb-4 leading-relaxed">
                  {biz.description}
                </p>

                <div className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                    <span className="truncate">{biz.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono font-semibold">
                    <Phone className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                    <a href={`tel:${biz.phone.replace(/\s+/g, '')}`} className="hover:text-blue-700 hover:underline">
                      {biz.phone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                  স্থাপিত: {biz.establishedYear}
                </span>

                <div className="flex items-center gap-2">
                  <ShareContentButton
                    compact
                    title={`${biz.businessName} — ${biz.category}`}
                    path={`/directory/?business=${encodeURIComponent(biz.id)}`}
                    imageUrl={biz.logoUrl}
                    description={biz.description}
                  />
                  <a
                    href={formatWhatsAppUrl(
                      biz.whatsapp || biz.phone,
                      `আসসালামু আলাইকুম ${biz.businessName}, আমি এতটুকু (Etotuku) ডিরেক্টরি থেকে যোগাযোগ করছি।`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> হোয়াটসঅ্যাপ
                  </a>
                  {biz.website && (
                    <a
                      href={normalizeExternalUrl(biz.website)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-slate-300 p-1.5 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                      title="ওয়েবসাইট দেখুন"
                    >
                      <Globe className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Pagination
        currentPage={safePage}
        totalItems={filtered.length}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
        itemLabel="ব্যবসা প্রতিষ্ঠান"
      />
    </div>
  );
};
