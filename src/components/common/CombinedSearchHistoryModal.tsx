/**
 * @license
 * Akhanei (এখানেই) — Combined Multi-Search History & Date-Wise Seeker Activity Modal
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ResponsiveModal } from './ResponsiveModal';
import { History, Calendar, Search, UserCheck, RotateCcw, Layers, CheckCircle2 } from 'lucide-react';

export const CombinedSearchHistoryModal: React.FC = () => {
  const {
    currentUser,
    isSearchHistoryModalOpen,
    setIsSearchHistoryModalOpen,
    seekerProfile,
    clearSeekerSession,
    setIsSeekerModalOpen,
    searchHistory,
    setCurrentView
  } = useApp();

  const [selectedDateKey, setSelectedDateKey] = useState<string>('all');

  const isOpen = Boolean(isSearchHistoryModalOpen && currentUser?.role === 'master_super_admin');

  const uniqueDates = Array.from(new Set(searchHistory.map(h => h.dateKey))).sort((a, b) =>
    b.localeCompare(a)
  );

  const visibleRecords =
    selectedDateKey === 'all'
      ? searchHistory
      : searchHistory.filter(h => h.dateKey === selectedDateKey);

  const myCombinedRecords = seekerProfile
    ? searchHistory.filter(h => h.seekerPhone === seekerProfile.phone)
    : [];

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={() => setIsSearchHistoryModalOpen(false)}
      maxWidthClass="max-w-3xl"
      badge={
        <div className="inline-flex items-center gap-1.5 rounded bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-900 dark:bg-orange-950 dark:text-orange-300">
          <Layers className="h-3.5 w-3.5" /> কম্বাইন্ড সার্চ হিস্টোরি ও তারিখভিত্তিক রেকর্ড
        </div>
      }
      title="সমন্বিত সার্চ হিস্টোরি ও গ্রহীতা প্রোফাইল"
      subtitle="একই গ্রহীতা একাধিকবার সার্চ করলে পূর্বের ও নতুন সার্চ ফলাফলগুলো একত্রিত (Combined) হয়ে তারিখ অনুযায়ী সংরক্ষিত থাকে।"
    >
      <div className="space-y-4">
        {/* Active Seeker Term Status */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {seekerProfile ? (
            <>
              <div className="space-y-0.5 text-xs">
                <div className="flex items-center gap-1.5 font-extrabold text-blue-900 dark:text-blue-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>সক্রিয় নিশ্চিতকৃত গ্রহীতা: {seekerProfile.name}</span>
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-mono">
                  মোবাইল: {seekerProfile.phone} · জেলা: {seekerProfile.preferredDistrict} · টার্ম: {seekerProfile.termKey}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSeekerSession}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" /> নতুন গ্রহীতা হিসেবে পরিবর্তন
              </button>
            </>
          ) : (
            <>
              <div className="text-xs text-slate-800 dark:text-slate-200">
                <strong>কোনো গ্রহীতা তথ্য এখনও নিশ্চিত করা হয়নি।</strong> একবার নিশ্চিত করলে এই টার্মে আর তথ্য দিতে হবে না।
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsSearchHistoryModalOpen(false);
                  setIsSeekerModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800 shrink-0"
              >
                <UserCheck className="h-3.5 w-3.5" /> গ্রহীতা তথ্য দিন
              </button>
            </>
          )}
        </div>

        {/* Date Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Calendar className="h-4 w-4 text-orange-600" />
            <span>তারিখ অনুযায়ী ফিল্টার ({visibleRecords.length}টি রেকর্ড):</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDateKey('all')}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                selectedDateKey === 'all'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              সব তারিখ
            </button>
            {uniqueDates.map(dk => (
              <button
                key={dk}
                type="button"
                onClick={() => setSelectedDateKey(dk)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                  selectedDateKey === dk
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {dk}
              </button>
            ))}
          </div>
        </div>

        {/* Records List */}
        <div className="space-y-3">
          {myCombinedRecords.length > 0 && selectedDateKey === 'all' && (
            <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-3.5 dark:border-orange-900/50 dark:bg-orange-950/20">
              <span className="text-xs font-extrabold text-orange-800 dark:text-orange-300">
                আপনার সক্রিয় টার্মের মোট কম্বাইন্ড সার্চ: {myCombinedRecords.reduce((acc, r) => acc + r.combinedQueries.length, 0)}টি শব্দ ও {myCombinedRecords.reduce((acc, r) => acc + r.combinedResultTitles.length, 0)}টি ম্যাচকৃত ফলাফল
              </span>
            </div>
          )}

          {visibleRecords.map(rec => (
            <div
              key={rec.id}
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white dark:bg-blue-700">
                    {rec.dateKey}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {rec.seekerName}
                  </span>
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    ({rec.seekerPhone})
                  </span>
                </div>
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  জেলা: {rec.seekerDistrict}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Search className="h-3.5 w-3.5 text-orange-600" />
                  একত্রিত সার্চ কিওয়ার্ডসমূহ ({rec.combinedQueries.length}টি):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {rec.combinedQueries.map((q, i) => (
                    <span
                      key={i}
                      className="rounded-md border border-orange-200 bg-white px-2.5 py-0.5 text-xs font-bold text-orange-800 dark:border-orange-900 dark:bg-slate-900 dark:text-orange-300"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <History className="h-3.5 w-3.5 text-blue-700" />
                  সমন্বিত সার্চ ফলাফল ({rec.combinedResultTitles.length}টি):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {rec.combinedResultTitles.map((title, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsSearchHistoryModalOpen(false);
                        setCurrentView(rec.section === 'rentals' ? 'rentals' : 'classifieds');
                      }}
                      className="text-left rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-800 truncate dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      • {title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ResponsiveModal>
  );
};
