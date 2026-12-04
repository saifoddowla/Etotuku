/**
 * @license
 * Akhanei (এখানেই) — Lost & Found Community Public-Service Module ("হারানো ও প্রাপ্তি সংবাদ")
 * Enforces mandatory login before posting, admin-approved publishing, blur toggle for sensitive documents,
 * and automatic hiding of recovered items from active feeds.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LOST_FOUND_CATEGORIES } from '../../data/masterCategories';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { LostFoundAnnouncement, LostFoundCategory } from '../../types';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';
import { Pagination } from '../common/Pagination';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { ShareContentButton } from '../common/ShareContentButton';
import {
  Search,
  MapPin,
  PlusCircle,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
  CheckCircle2,
  Phone,
  Flag,
  Calendar,
  FileWarning,
  Info,
  Download
} from 'lucide-react';

interface LostFoundViewProps {
  onOpenPostLostFound: () => void;
}

export const LostFoundView: React.FC<LostFoundViewProps> = ({ onOpenPostLostFound }) => {
  const {
    lostFoundAnnouncements,
    selectedListingSlug,
    setSelectedListingSlug,
    lostFoundInitialTab,
    currentUser,
    isStaffMember,
    markLostFoundRecovered,
    reportLostFound,
    setAuthModalMode,
    setIsAuthModalOpen,
    requestSeekerAction,
    recordCombinedSearch,
    showNotification
  } = useApp();

  const [reportTab, setReportTab] = useState<'all' | 'lost' | 'found' | 'recovered'>(lostFoundInitialTab || 'all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | LostFoundCategory>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 6;
  const [unblurredIds, setUnblurredIds] = useState<string[]>([]);
  const [activeItem, setActiveItem] = useState<LostFoundAnnouncement | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [downloadingLfImage, setDownloadingLfImage] = useState(false);

  useEffect(() => {
    setReportTab(lostFoundInitialTab);
  }, [lostFoundInitialTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [reportTab, selectedCategory, selectedDivision, selectedDistrict, searchQuery]);

  useEffect(() => {
    if (!selectedListingSlug) return;
    const matched = lostFoundAnnouncements.find(
      item => item.slug === selectedListingSlug || item.id === selectedListingSlug
    );
    if (matched) {
      setActiveItem(matched);
      setActiveImageIdx(0);
    }
  }, [selectedListingSlug, lostFoundAnnouncements]);

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = selectedDivision !== 'all' ? Object.keys(BANGLADESH_GEO[selectedDivision] || {}) : [];

  const isRecovered = (status: LostFoundAnnouncement['status']) =>
    status === 'recovery_completed' || status === 'returned_to_owner';

  const visibleAnnouncements = lostFoundAnnouncements.filter(item => {
    const isOwnerOrStaff = isStaffMember || (currentUser && currentUser.id === item.userId);
    const isPublishedPublicly = item.status === 'published' || item.status === 'approved' || isRecovered(item.status);
    if (!isPublishedPublicly && !isOwnerOrStaff) return false;

    if (reportTab === 'recovered') {
      if (!isRecovered(item.status)) return false;
    } else {
      // Active feed excludes recovered items automatically
      if (isRecovered(item.status)) return false;
      if (reportTab === 'lost' && item.reportType !== 'lost') return false;
      if (reportTab === 'found' && item.reportType !== 'found') return false;
    }

    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (selectedDivision !== 'all' && item.division !== selectedDivision) return false;
    if (selectedDistrict !== 'all' && item.district !== selectedDistrict) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.areaLandmark.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.upazila.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(visibleAnnouncements.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAnnouncements = visibleAnnouncements.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleOpenPost = () => {
    if (!currentUser) {
      showNotification('হারানো বা প্রাপ্তি বিজ্ঞপ্তি পোস্ট করতে অনুগ্রহ করে লগইন বা রেজিস্ট্রেশন করুন।');
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    onOpenPostLostFound();
  };

  const handleConfirmSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const label = searchQuery.trim() || `হারানো ও প্রাপ্তি (${selectedDistrict === 'all' ? 'সারা দেশ' : selectedDistrict})`;
    requestSeekerAction(profile => {
      recordCombinedSearch({
        section: 'lost_found',
        query: label,
        matchedIds: visibleAnnouncements.map(i => i.id),
        matchedTitles: visibleAnnouncements.slice(0, 6).map(i => i.title),
        profileOverride: profile
      });
      showNotification(`সার্চ "${label}" হিস্টোরিতে সংরক্ষিত হয়েছে।`);
    });
  };

  const toggleUnblur = (id: string) => {
    setUnblurredIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const closeDetailModal = () => {
    setActiveItem(null);
    setSelectedListingSlug(null);
    if (typeof window !== 'undefined' && window.location.pathname !== '/lost-found/') {
      window.history.replaceState({ view: 'lost_found', slug: null }, '', '/lost-found/');
    }
  };

  const recoveredCount = lostFoundAnnouncements.filter(i => isRecovered(i.status)).length;

  return (
    <div className="py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-orange-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-900 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-sky-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
              <FileWarning className="h-3.5 w-3.5" /> জনসেবা ও কমিউনিটি মডিউল
            </span>
            <span className="text-xs font-bold text-blue-800 dark:text-blue-300">
              অ্যাডমিন অনুমোদন সাপেক্ষে প্রকাশিত · উদ্ধার সম্পন্ন হলে স্বয়ংক্রিয়ভাবে আর্কাইভ হয়
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            হারানো ও প্রাপ্তি সংবাদ (Lost &amp; Found News)
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            জাতীয় পরিচয়পত্র, পাসপোর্ট, শিক্ষাগত সনদ, মানিব্যাগ, মোবাইল, মোটরসাইকেল বা পোষা প্রাণী হারিয়ে গেলে বা খুঁজে পেলে লগইন করে সহজেই বিজ্ঞপ্তি দিন। প্রকৃত মালিক উপযুক্ত প্রমাণ দেখিয়ে সংগ্রহ করতে পারবেন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenPost}
            className="flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-sky-800 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>{currentUser ? 'হারানো / প্রাপ্তি বিজ্ঞপ্তি দিন' : 'লগইন করে বিজ্ঞপ্তি দিন'}</span>
          </button>
        </div>
      </div>

      {/* Community Verification Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p>
          <strong>নিরাপত্তা ও গোপনীয়তা নীতি:</strong> প্রতিটি হারানো বা প্রাপ্তি বিজ্ঞপ্তি মাস্টার সুপার অ্যাডমিন / অ্যাডমিন যাচাই করে অনুমোদন দেওয়ার পর প্রকাশিত হয়। পরিচয়পত্র বা কাগজপত্রের সংবেদনশীল ছবি প্রাথমিকভাবে ঝাপসা (Blur) রাখা হয়। হস্তান্তর করার আগে প্রকৃত মালিকানা যথাযথভাবে যাচাই করুন।
        </p>
      </div>

      {/* Tabs: All / Lost / Found / Recovered */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'সকল সক্রিয় বিজ্ঞপ্তি' },
            { id: 'lost', label: 'হারিয়ে গেছে (Lost)' },
            { id: 'found', label: 'পাওয়া গেছে (Found)' },
            { id: 'recovered', label: `উদ্ধার সম্পন্ন (${recoveredCount})` }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReportTab(tab.id as typeof reportTab)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                reportTab === tab.id
                  ? tab.id === 'lost'
                    ? 'bg-red-600 text-white shadow'
                    : tab.id === 'found'
                    ? 'bg-blue-700 text-white shadow'
                    : tab.id === 'recovered'
                    ? 'bg-slate-800 text-white shadow'
                    : 'bg-sky-700 text-white shadow'
                  : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Location Filter */}
      <form
        onSubmit={handleConfirmSearch}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="NID, পাসপোর্ট, মানিব্যাগ, বগুড়া সাতমাথা, বিড়াল, চাবি..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedDivision}
            onChange={e => {
              setSelectedDivision(e.target.value);
              setSelectedDistrict('all');
            }}
            aria-label="বিভাগ"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="all">সকল বিভাগ</option>
            {divisions.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={selectedDistrict}
            onChange={e => setSelectedDistrict(e.target.value)}
            disabled={selectedDivision === 'all'}
            aria-label="জেলা"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="all">সকল জেলা</option>
            {districts.map(dist => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 transition-colors"
          >
            খুঁজুন ও সেভ
          </button>
        </div>
      </form>

      {/* Category A–G Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap shrink-0 ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white dark:bg-sky-700'
              : 'bg-white text-slate-800 border border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
          }`}
        >
          সব ক্যাটাগরি (A–G)
        </button>
        {LOST_FOUND_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat.id
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            {cat.code}. {cat.nameBn}
          </button>
        ))}
      </div>

      {/* Announcements Grid */}
      {visibleAnnouncements.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            নির্বাচিত ফিল্টারে কোনো হারানো বা প্রাপ্তি বিজ্ঞপ্তি পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={handleOpenPost}
            className="rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-800"
          >
            নতুন বিজ্ঞপ্তি পোস্ট করুন
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedAnnouncements.map(item => {
            const recovered = isRecovered(item.status);
            const isBlurred = item.blurSensitiveImages && !unblurredIds.includes(item.id);
            const isPending = item.status === 'pending';
            const canRecover = !recovered && (isStaffMember || (currentUser && currentUser.id === item.userId));
            const catMeta = LOST_FOUND_CATEGORIES.find(c => c.id === item.category);

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveMediaUrl(item.images?.[0], catMeta?.defaultImage)}
                    alt={item.title}
                    width={400}
                    height={300}
                    loading="eager"
                    decoding="async"
                    data-blurred={isBlurred ? 'true' : 'false'}
                    onError={e => handleMediaError(e, catMeta?.defaultImage)}
                    className={`h-full w-full object-cover transition-all ${isBlurred ? 'blur-lg scale-105' : ''}`}
                  />

                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded px-2.5 py-0.5 text-xs font-extrabold text-white shadow ${
                        recovered
                          ? 'bg-blue-700'
                          : item.reportType === 'lost'
                          ? 'bg-red-600'
                          : 'bg-blue-700'
                      }`}
                    >
                      {recovered
                        ? 'উদ্ধার সম্পন্ন হয়েছে'
                        : item.reportType === 'lost'
                        ? 'হারিয়ে গেছে (Lost)'
                        : 'পাওয়া গেছে (Found)'}
                    </span>
                    {item.isFeatured && (
                      <span className="rounded bg-indigo-700 px-2 py-0.5 text-[11px] font-bold text-white shadow">
                        ফিচার্ড
                      </span>
                    )}
                    {isPending && (
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-amber-300 shadow">
                        অনুমোদনের অপেক্ষায়
                      </span>
                    )}
                    {item.status === 'needs_info' && (
                      <span className="rounded bg-orange-600 px-2 py-0.5 text-[11px] font-bold text-white shadow">
                        তথ্য সংযোজন প্রয়োজন
                      </span>
                    )}
                  </div>

                  {item.blurSensitiveImages && (
                    <button
                      type="button"
                      onClick={() => toggleUnblur(item.id)}
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-900"
                    >
                      {isBlurred ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{isBlurred ? 'সংবেদনশীল ছবি দেখুন' : 'আবার ঝাপসা করুন'}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1 truncate font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                      {item.upazila}, {item.district}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-mono text-slate-500 shrink-0">
                      <Calendar className="h-3 w-3" />
                      {item.isDateUnknown ? 'তারিখ অজানা' : item.incidentDate || item.createdAt.slice(0, 10)}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-xs font-semibold text-sky-800 dark:text-sky-300 line-clamp-1">
                    এলাকা: {item.areaLandmark}
                  </p>

                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {recovered && item.recoveryNote && (
                    <div className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-bold text-blue-900 dark:bg-blue-950/40 dark:border-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="line-clamp-2">{item.recoveryNote}</span>
                    </div>
                  )}

                  <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveItem(item);
                        setActiveImageIdx(0);
                        setSelectedListingSlug(item.slug || item.id);
                      }}
                      className="flex-1 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 transition-colors"
                    >
                      বিস্তারিত ও যোগাযোগ
                    </button>

                    {canRecover && (
                      <button
                        type="button"
                        onClick={() => markLostFoundRecovered(item.id)}
                        className="rounded-lg border border-blue-600 bg-blue-50 px-2.5 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                      >
                        উদ্ধার সম্পন্ন ✓
                      </button>
                    )}

                    <ShareContentButton
                      compact
                      title={item.title}
                      path={`/lost-found/${encodeURIComponent(item.slug || item.id)}/`}
                      imageUrl={item.images?.[0] || catMeta?.defaultImage}
                      description={item.description}
                    />

                    <button
                      type="button"
                      onClick={() => reportLostFound(item.id)}
                      title="রিপোর্ট / ফ্ল্যাগ করুন"
                      className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-300"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={visibleAnnouncements.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={setCurrentPage}
            itemLabel="বিজ্ঞপ্তি"
          />
        </>
      )}

      {/* Detail Modal */}
      <ResponsiveModal
        isOpen={Boolean(activeItem)}
        onClose={closeDetailModal}
        maxWidthClass="max-w-2xl"
        badge={
          activeItem ? (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded px-2.5 py-0.5 text-xs font-extrabold text-white ${
                  isRecovered(activeItem.status)
                    ? 'bg-blue-700'
                    : activeItem.reportType === 'lost'
                    ? 'bg-red-600'
                    : 'bg-blue-700'
                }`}
              >
                {isRecovered(activeItem.status)
                  ? 'উদ্ধার সম্পন্ন হয়েছে / হস্তান্তর সম্পন্ন'
                  : activeItem.reportType === 'lost'
                  ? 'হারিয়ে গেছে (Lost Notice)'
                  : 'পাওয়া গেছে (Found Notice)'}
              </span>
              {activeItem.approvedBy && (
                <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> অনুমোদিত: {activeItem.approvedBy}
                </span>
              )}
            </div>
          ) : undefined
        }
        title={activeItem?.title}
      >
        {activeItem && (
          <div className="space-y-4">

            {/* Gallery */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              <img
                src={resolveMediaUrl(activeItem.images[activeImageIdx] || activeItem.images[0])}
                alt={activeItem.title}
                data-blurred={activeItem.blurSensitiveImages && !unblurredIds.includes(activeItem.id) ? 'true' : 'false'}
                onError={handleMediaError}
                className={`h-full w-full object-cover ${
                  activeItem.blurSensitiveImages && !unblurredIds.includes(activeItem.id) ? 'blur-lg' : ''
                }`}
              />
              {activeItem.blurSensitiveImages && (
                <button
                  type="button"
                  onClick={() => toggleUnblur(activeItem.id)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/85 px-3 py-1.5 text-xs font-bold text-white"
                >
                  {unblurredIds.includes(activeItem.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>{unblurredIds.includes(activeItem.id) ? 'ঝাপসা করুন' : 'স্পষ্ট ছবি দেখুন'}</span>
                </button>
              )}
            </div>

            {activeItem.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {activeItem.images.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`rounded-lg border overflow-hidden ${
                      idx === activeImageIdx ? 'border-sky-600 ring-2 ring-sky-500/40' : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={resolveMediaUrl(url)}
                      alt={`ছবি ${idx + 1}`}
                      onError={handleMediaError}
                      className="h-12 w-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <ShareContentButton
                title={activeItem.title}
                path={`/lost-found/${encodeURIComponent(activeItem.slug || activeItem.id)}/`}
                imageUrl={activeItem.images[activeImageIdx] || activeItem.images[0]}
                description={activeItem.description}
              />
              <button
                type="button"
                disabled={downloadingLfImage}
                onClick={async () => {
                  if (activeItem.blurSensitiveImages && !unblurredIds.includes(activeItem.id)) {
                    showNotification('সংবেদনশীল ছবি ডাউনলোড করতে প্রথমে "স্পষ্ট ছবি দেখুন" বাটনে ক্লিক করুন।');
                    return;
                  }
                  setDownloadingLfImage(true);
                  const res = await downloadWatermarkedImage(
                    activeItem.images[activeImageIdx] || activeItem.images[0] || '',
                    activeItem.slug || activeItem.title
                  );
                  setDownloadingLfImage(false);
                  showNotification(
                    res.success
                      ? 'বিজ্ঞপ্তির ছবি ডাউনলোড হয়েছে।'
                      : res.error || 'ছবি ডাউনলোড করা যায়নি।'
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 transition-colors dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloadingLfImage ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-bold text-slate-600 dark:text-slate-400">স্থান / ল্যান্ডমার্ক:</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeItem.areaLandmark} ({activeItem.upazila}, {activeItem.district})
                </p>
              </div>
              <div>
                <span className="font-bold text-slate-600 dark:text-slate-400">ঘটনার তারিখ:</span>
                <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeItem.isDateUnknown ? 'তারিখ অজানা' : activeItem.incidentDate || activeItem.createdAt.slice(0, 10)}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeItem.description}
            </p>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/30 space-y-2">
              <p className="text-xs font-extrabold text-blue-900 dark:text-blue-300">
                পোস্টদাতা ও যোগাযোগের তথ্য: {activeItem.publisherName}
              </p>
              {activeItem.showPhonePublicly ? (
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${activeItem.publisherPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs font-bold text-white"
                  >
                    <Phone className="h-3.5 w-3.5" /> {activeItem.publisherPhone}
                  </a>
                  {activeItem.alternativeContact && (
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      বিকল্প: {activeItem.alternativeContact}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  পোস্টদাতার ব্যক্তিগত ফোন নম্বর গোপন রাখা হয়েছে। {activeItem.alternativeContact || 'অ্যাডমিন সাপোর্ট ইমেইল (info@etotuku.com) এর মাধ্যমে যোগাযোগ করুন।'}
                </p>
              )}
            </div>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
