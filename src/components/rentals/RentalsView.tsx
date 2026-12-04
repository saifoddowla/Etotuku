/**
 * @license
 * Akhanei (এখানেই) — Full Rental Marketplace ("ভাড়া হবে")
 * Supports 23 Master Rental Categories A–W + Subcategories + Legacy Key Mapping,
 * 5+ Pricing Methods, 8 Durations, 7 Advance/Deposit Terms, Detail Modal with Terms & Policies,
 * Saved Bookmarking, Publish ON/OFF & Honest Negotiation Modal.
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { MASTER_RENTAL_CATEGORIES } from '../../data/masterCategories';
import { RentalCategory, RentalListing, RentBasis, RentPricingTerm } from '../../types';
import { resolveMediaUrl, handleMediaError, formatWhatsAppUrl, normalizeExternalUrl } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';
import { Pagination } from '../common/Pagination';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { ShareContentButton } from '../common/ShareContentButton';
import { LogoWatermark } from '../common/LogoWatermark';
import {
  Sparkles,
  Search,
  MapPin,
  PlusCircle,
  Phone,
  MessageCircle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  Handshake,
  UserCheck,
  Send,
  Bookmark,
  Eye,
  ChevronLeft,
  ChevronRight,
  FileText,
  Download
} from 'lucide-react';

interface RentalsViewProps {
  onOpenPostRental: () => void;
}

const LEGACY_RENTAL_MAP: Record<string, string> = {
  room_seat: 'house_accommodation',
  house_flat: 'house_accommodation',
  land_warehouse_space: 'land_space_structures',
  shop_hotel_business: 'shop_commercial_business',
  vehicle_bike: 'vehicles_transport',
  digital_tech: 'digital_assets_services',
  livestock_pets: 'livestock_pets_animals',
  other_rental: 'other_legal_rentals'
};

const PRICING_TERM_LABELS: Record<string, string> = {
  fixed: 'ফিক্সড ভাড়া',
  negotiable: 'আলোচনা সাপেক্ষে',
  expected_price: 'সম্ভাব্য/প্রত্যাশিত ভাড়া',
  contact_for_price: 'ভাড়ার জন্য যোগাযোগ করুন',
  free: 'বিনামূল্যে / কমিউনিটি সেবা',
  advance_negotiable: 'সম্ভাব্য অগ্রিম যোগ্য',
  no_advance: 'অগ্রিম ছাড়া'
};

const RENT_BASIS_LABELS: Record<string, string> = {
  hourly: 'ঘণ্টা',
  daily: 'দৈনিক',
  weekly: 'সাপ্তাহিক',
  monthly: 'মাসিক',
  yearly: 'বাৎসরিক',
  event: 'ইভেন্ট/প্রোগ্রাম',
  seasonal: 'সিজনাল',
  custom: 'কাস্টম মেয়াদ'
};

const ADVANCE_TYPE_LABELS: Record<string, string> = {
  no_advance: 'অগ্রিম প্রয়োজন নেই',
  negotiable: 'অগ্রিম আলোচনা সাপেক্ষে',
  fixed_advance: 'নির্ধারিত অগ্রিম প্রযোজ্য',
  refundable_deposit: 'ফেরতযোগ্য সিকিউরিটি ডিপোজিট',
  no_deposit: 'কোনো জামানত/ডিপোজিট নেই',
  deposit_negotiable: 'ডিপোজিট আলোচনা সাপেক্ষে',
  other_terms: 'অন্যান্য শর্তাবলী প্রযোজ্য'
};

export const RentalsView: React.FC<RentalsViewProps> = ({ onOpenPostRental }) => {
  const {
    rentals,
    dynamicCategories,
    selectedListingSlug,
    setSelectedListingSlug,
    toggleRentalPublish,
    toggleSaveListing,
    isListingSaved,
    currentUser,
    isStaffMember,
    seekerProfile,
    requestSeekerAction,
    recordCombinedSearch,
    sendRentalInquiry,
    incrementListingView,
    addRecentlyViewed,
    showNotification
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'all' | RentalCategory>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedPricingTerm, setSelectedPricingTerm] = useState<'all' | RentPricingTerm>('all');
  const [selectedRentBasis, setSelectedRentBasis] = useState<'all' | RentBasis>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedUpazila, setSelectedUpazila] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'price_asc' | 'price_desc'>('latest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showHiddenMine, setShowHiddenMine] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [downloadingRentalImage, setDownloadingRentalImage] = useState<boolean>(false);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedCategory,
    selectedSubcategory,
    selectedPricingTerm,
    selectedRentBasis,
    selectedDivision,
    selectedDistrict,
    selectedUpazila,
    sortBy,
    searchQuery,
    showHiddenMine
  ]);

  // Detail Modal State
  const [detailRental, setDetailRental] = useState<RentalListing | null>(null);
  const [detailImgIdx, setDetailImgIdx] = useState<number>(0);

  useEffect(() => {
    if (!selectedListingSlug) return;
    const matched = rentals.find(
      r => r.slug === selectedListingSlug || r.id === selectedListingSlug
    );
    if (matched) {
      setDetailRental(matched);
      setDetailImgIdx(0);
    }
  }, [selectedListingSlug, rentals]);

  useEffect(() => {
    if (!detailRental?.id) return;
    addRecentlyViewed({
      id: detailRental.id,
      itemType: 'RENTAL',
      title: detailRental.title,
      slug: detailRental.slug,
      category: detailRental.category,
      pricePaisa: detailRental.rentAmountPaisa,
      imageUrl: detailRental.images?.[0] || '/assets/images/rental_flat_dhaka.jpg',
      subtitle: `${detailRental.upazila}, ${detailRental.district}`
    });
  }, [detailRental?.id]);

  // Rent & Advance Negotiation Modal state
  const [activeRental, setActiveRental] = useState<RentalListing | null>(null);
  const [proposedRentBdt, setProposedRentBdt] = useState<string>('');
  const [advanceAgreement, setAdvanceAgreement] = useState<string>('সম্ভাব্য অগ্রিম আলোচনা সাপেক্ষে দিতে প্রস্তুত');
  const [negotiationMsg, setNegotiationMsg] = useState<string>('');
  const [unlockedRentalIds, setUnlockedRentalIds] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = selectedDivision !== 'all' ? Object.keys(BANGLADESH_GEO[selectedDivision] || {}) : [];
  const upazilas =
    selectedDivision !== 'all' && selectedDistrict !== 'all'
      ? BANGLADESH_GEO[selectedDivision]?.[selectedDistrict] || []
      : [];

  // Combine 23 Master Rental Categories A–W + dynamic RENTAL categories
  const rentalCategories = useMemo(() => {
    const dynRentals = dynamicCategories.filter(c => c.listingType === 'RENTAL' && c.isActive);
    const seen = new Set(MASTER_RENTAL_CATEGORIES.map(c => c.id));
    const extras = dynRentals
      .filter(d => !seen.has(d.id.replace(/^cat_/, '')) && !MASTER_RENTAL_CATEGORIES.some(m => m.slug === d.slug))
      .map(d => ({
        id: d.slug,
        slug: d.slug,
        nameBn: d.nameBn,
        subcategories: d.subcategories || []
      }));
    return [...MASTER_RENTAL_CATEGORIES, ...extras];
  }, [dynamicCategories]);

  const activeSubcategories = useMemo(() => {
    if (selectedCategory === 'all') return [];
    const found = rentalCategories.find(c => c.id === selectedCategory || c.slug === selectedCategory);
    return found?.subcategories || [];
  }, [selectedCategory, rentalCategories]);

  const filteredRentals = rentals.filter(item => {
    const canManageThis = isStaffMember || (currentUser && currentUser.id === item.userId);
    if (!item.isPublished && !(showHiddenMine && canManageThis)) return false;
    if (item.status === 'rejected') return false;

    if (selectedCategory !== 'all') {
      const mappedLegacy = LEGACY_RENTAL_MAP[item.category];
      const matchesCat =
        item.category === selectedCategory ||
        mappedLegacy === selectedCategory;
      if (!matchesCat) return false;
    }

    if (selectedSubcategory !== 'all' && item.subcategory !== selectedSubcategory) return false;
    if (selectedPricingTerm !== 'all' && item.pricingTerm !== selectedPricingTerm) return false;
    if (selectedRentBasis !== 'all' && item.rentBasis !== selectedRentBasis) return false;
    if (selectedDivision !== 'all' && item.division !== selectedDivision) return false;
    if (selectedDistrict !== 'all' && item.district !== selectedDistrict) return false;
    if (selectedUpazila !== 'all' && item.upazila !== selectedUpazila) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subTypeLabel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.upazila.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sortedRentals = useMemo(() => {
    const list = [...filteredRentals];
    if (sortBy === 'popular') {
      return list.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    }
    if (sortBy === 'price_asc') {
      return list.sort((a, b) => a.rentAmountPaisa - b.rentAmountPaisa);
    }
    if (sortBy === 'price_desc') {
      return list.sort((a, b) => b.rentAmountPaisa - a.rentAmountPaisa);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [filteredRentals, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedRentals.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRentals = sortedRentals.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  // Search confirmation triggers once-per-term seeker gate & combines results into searchHistory
  const handleConfirmAndSaveSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const catLabel = rentalCategories.find(c => c.id === selectedCategory)?.nameBn || 'ভাড়া';
    const queryLabel =
      searchQuery.trim() ||
      `${selectedCategory === 'all' ? 'সকল ভাড়া' : catLabel} (${selectedDistrict === 'all' ? 'সারা দেশ' : selectedDistrict})`;

    requestSeekerAction(profile => {
      recordCombinedSearch({
        section: 'rentals',
        query: queryLabel,
        matchedIds: filteredRentals.map(r => r.id),
        matchedTitles: filteredRentals.slice(0, 6).map(r => r.title),
        profileOverride: profile
      });
      showNotification(`সার্চ "${queryLabel}" আপনার কম্বাইন্ড হিস্টোরিতে (${filteredRentals.length}টি ফলাফলসহ) যুক্ত হয়েছে!`);
    });
  };

  // Contact & Rent/Advance Negotiation gated behind once-per-term seeker confirmation
  const handleOpenNegotiation = (rental: RentalListing) => {
    requestSeekerAction(() => {
      setActiveRental(rental);
      setProposedRentBdt(Math.round(rental.rentAmountPaisa / 100).toString());
      setAdvanceAgreement(
        rental.pricingTerm === 'no_advance'
          ? 'অগ্রিম ছাড়া সরাসরি ভাড়া নিতে চাই'
          : rental.pricingTerm === 'fixed'
          ? 'নির্ধারিত ফিক্সড ভাড়া ও শর্তে সম্মত'
          : 'সম্ভাব্য অগ্রিম ও ভাড়া আলোচনা সাপেক্ষে ঠিক করতে চাই'
      );
      setNegotiationMsg(
        `আসসালামু আলাইকুম ${rental.ownerName}, আমি "${rental.title}" ভাড়া নিতে আগ্রহী। ভাড়া, মেয়াদ ও শর্তাবলী নিয়ে আলোচনা করতে চাই।`
      );
    });
  };

  const handleSubmitNegotiation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRental || !seekerProfile) return;
    setIsSending(true);
    await sendRentalInquiry({
      rentalId: activeRental.id,
      rentalTitle: activeRental.title,
      ownerId: activeRental.userId,
      ownerName: activeRental.ownerName,
      ownerPhone: activeRental.ownerPhone,
      seekerName: seekerProfile.name,
      seekerPhone: seekerProfile.phone,
      seekerDistrict: seekerProfile.preferredDistrict,
      proposedRentPaisa: proposedRentBdt ? Math.round(parseFloat(proposedRentBdt) * 100) : activeRental.rentAmountPaisa,
      advanceAgreement,
      message: negotiationMsg.trim()
    });
    recordCombinedSearch({
      section: 'rentals',
      query: activeRental.subTypeLabel,
      matchedIds: [activeRental.id],
      matchedTitles: [activeRental.title],
      profileOverride: seekerProfile
    });
    setUnlockedRentalIds(prev => (prev.includes(activeRental.id) ? prev : [...prev, activeRental.id]));
    setIsSending(false);
    setActiveRental(null);
  };

  const openDetailModal = (rental: RentalListing) => {
    setDetailRental(rental);
    setDetailImgIdx(0);
    setSelectedListingSlug(rental.slug || rental.id);
    incrementListingView('rental', rental.id);
  };

  const closeDetailModal = () => {
    setDetailRental(null);
    setSelectedListingSlug(null);
    if (typeof window !== 'undefined' && window.location.pathname !== '/classifieds/rentals/') {
      window.history.replaceState({ view: 'rentals', slug: null }, '', '/classifieds/rentals/');
    }
  };

  return (
    <div className="py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-orange-50 p-6 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
              ভাড়া হবে · ২৩টি মাস্টার ক্যাটাগরি (A–W)
            </span>
            <span className="text-xs font-bold text-orange-700 dark:text-orange-400">
              ফিক্সড • আলোচনা সাপেক্ষে • সম্ভাব্য অগ্রিম যোগ্য • ডিপোজিট শর্ত
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            ভাড়া হবে — বাসা, দোকান, গাড়ি, ক্যামেরা, ইভেন্ট ও ডেকোরেটর, যন্ত্রপাতি ও যেকোনো বৈধ সামগ্রী
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-3xl">
            রুম, ফ্ল্যাট, জমি, গুদাম, গাড়ি, ডেকোরেটর, সামিয়ানা, সাউন্ড সিস্টেম, ক্যামেরা, কৃষি-নির্মাণ যন্ত্র, সফটওয়্যার ও গবাদিপশুসহ যেকোনো বৈধ সামগ্রী আলোচনা সাপেক্ষে ভাড়া দিন বা নিন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPostRental}
            className="flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-orange-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            <span>ভাড়ার বিজ্ঞাপন দিন</span>
          </button>
        </div>
      </div>

      {/* Confirmed Seeker Status Strip */}
      {seekerProfile && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 dark:border-blue-900/50 dark:bg-blue-950/30">
          <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
            <UserCheck className="h-4 w-4" />
            নিশ্চিতকৃত গ্রহীতা ({seekerProfile.name}, {seekerProfile.phone}) — এই টার্মে পুনরায় তথ্য চাওয়া হবে না।
          </span>
        </div>
      )}

      {/* Search & Filters */}
      <form
        onSubmit={handleConfirmAndSaveSearch}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="রুম, ফ্ল্যাট, ক্যামেরা, সামিয়ানা, গাড়ি, ওয়েবসাইট..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedPricingTerm}
              onChange={e => setSelectedPricingTerm(e.target.value as 'all' | RentPricingTerm)}
              aria-label="ভাড়ার মূল্য পদ্ধতি"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">সব মূল্য পদ্ধতি</option>
              {Object.entries(PRICING_TERM_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedRentBasis}
              onChange={e => setSelectedRentBasis(e.target.value as 'all' | RentBasis)}
              aria-label="ভাড়ার সময়কাল"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="all">সব মেয়াদ/সময়কাল</option>
              {Object.entries(RENT_BASIS_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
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
              aria-label="বিভাগ"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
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
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
            >
              সার্চ কনফার্ম ও সেভ
            </button>
          </div>
        </div>

        {/* District, Upazila, Subcategory & Sort Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <select
            value={selectedDistrict}
            onChange={e => {
              setSelectedDistrict(e.target.value);
              setSelectedUpazila('all');
            }}
            disabled={selectedDivision === 'all'}
            aria-label="জেলা"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">সকল জেলা</option>
            {districts.map(dist => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>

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
            <option value="all">সকল সাব-ক্যাটাগরি (ক্যাটাগরি সিলেক্ট করলে চালু হবে)</option>
            {activeSubcategories.map(sub => (
              <option key={sub.slug} value={sub.slug}>
                {sub.nameBn}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'latest' | 'popular' | 'price_asc' | 'price_desc')}
            aria-label="সাজান"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="latest">সর্বশেষ (Latest)</option>
            <option value="popular">জনপ্রিয় (Most Viewed)</option>
            <option value="price_asc">ভাড়া: কম থেকে বেশি</option>
            <option value="price_desc">ভাড়া: বেশি থেকে কম</option>
          </select>
        </div>
      </form>

      {/* Master Category Chips A–W & Hidden Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedSubcategory('all');
            }}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>সকল ভাড়া ({rentals.filter(r => r.isPublished).length})</span>
          </button>

          {rentalCategories.map(cat => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory('all');
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors shrink-0 ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                <span>{cat.nameBn}</span>
              </button>
            );
          })}
        </div>

        {(isStaffMember || currentUser) && (
          <button
            type="button"
            onClick={() => setShowHiddenMine(prev => !prev)}
            className="text-xs font-bold text-orange-700 hover:underline dark:text-orange-400 shrink-0"
          >
            {showHiddenMine ? 'শুধু লাইভ (ON) দেখুন' : 'বন্ধ (OFF) বিজ্ঞাপনগুলোও দেখুন'}
          </button>
        )}
      </div>

      {/* Rentals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedRentals.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              নির্বাচিত ক্যাটাগরি বা অনুসন্ধানে কোনো ভাড়ার বিজ্ঞাপন পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={onOpenPostRental}
              className="mt-3 rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-700"
            >
              প্রথম ভাড়ার বিজ্ঞাপন পোস্ট করুন
            </button>
          </div>
        ) : (
          paginatedRentals.map(rental => {
            const isUnlocked = unlockedRentalIds.includes(rental.id);
            const canTogglePublish = isStaffMember || (currentUser && currentUser.id === rental.userId);
            const saved = isListingSaved(rental.id);
            return (
              <div
                key={rental.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
              >
                <div
                  onClick={() => openDetailModal(rental)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer group"
                >
                  <img
                    src={resolveMediaUrl(rental.images?.[0])}
                    alt={rental.title}
                    width={400}
                    height={300}
                    loading="eager"
                    decoding="async"
                    onError={handleMediaError}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <LogoWatermark size="sm" />

                  <div className="relative z-10 absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                    <span className="rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">
                      {rental.subTypeLabel}
                    </span>
                    {!rental.isPublished && (
                      <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                        বন্ধ (OFF)
                      </span>
                    )}
                  </div>

                  {/* Save Bookmark */}
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      toggleSaveListing('RENTAL', rental.id, rental.title);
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

                  <div className="absolute bottom-2.5 right-2.5 rounded bg-slate-900/85 backdrop-blur px-2.5 py-0.5 text-xs font-bold text-white">
                    {PRICING_TERM_LABELS[rental.pricingTerm] || 'আলোচনা সাপেক্ষে'}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 mb-1.5">
                    <span className="flex items-center gap-1 truncate font-medium">
                      <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                      {rental.upazila}, {rental.district}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {rental.ownerName}
                    </span>
                  </div>

                  <h3
                    onClick={() => openDetailModal(rental)}
                    className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 mb-1.5 cursor-pointer hover:text-blue-700"
                  >
                    {rental.title}
                  </h3>

                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed mb-2.5">
                    {rental.description}
                  </p>

                  <div className="rounded-lg bg-amber-50/80 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-200 mb-3">
                    অগ্রিম ও শর্ত: {rental.advanceNote}
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-base font-extrabold text-orange-700 dark:text-orange-400 tabular-nums">
                          {rental.pricingTerm === 'contact_for_price'
                            ? 'আলোচনা সাপেক্ষে'
                            : rental.pricingTerm === 'free'
                            ? 'বিনামূল্যে'
                            : `৳${(rental.rentAmountPaisa / 100).toLocaleString()}`}
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1">
                          / {RENT_BASIS_LABELS[rental.rentBasis] || 'চুক্তি'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <ShareContentButton
                          compact
                          title={rental.title}
                          path={`/classifieds/rentals/${encodeURIComponent(rental.slug || rental.id)}/`}
                          imageUrl={rental.images?.[0]}
                          description={rental.description}
                        />
                        <button
                          type="button"
                          onClick={() => openDetailModal(rental)}
                          className="rounded-lg border border-slate-300 bg-white p-2 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          title="বিস্তারিত দেখুন"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenNegotiation(rental)}
                          className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors shrink-0"
                        >
                          <Handshake className="h-3.5 w-3.5" />
                          <span>যোগাযোগ / আলোচনা</span>
                        </button>
                      </div>
                    </div>

                    {canTogglePublish && (
                      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          প্রকাশ স্ট্যাটাস:
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRentalPublish(rental.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            rental.isPublished
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {rental.isPublished ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                          <span>{rental.isPublished ? 'চালু (ON)' : 'বন্ধ (OFF)'}</span>
                        </button>
                      </div>
                    )}

                    {isUnlocked && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2 text-xs dark:border-blue-900 dark:bg-blue-950/40">
                        <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> যোগাযোগের তথ্য উন্মুক্ত!
                        </span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${rental.ownerPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-1 text-xs font-mono font-bold text-white"
                          >
                            <Phone className="h-3 w-3" /> {rental.ownerPhone}
                          </a>
                          <a
                            href={formatWhatsAppUrl(
                              rental.ownerWhatsApp,
                              `আসসালামু আলাইকুম ${rental.ownerName}, এতটুকু (Etotuku)-তে "${rental.title}" ভাড়া সম্পর্কে কথা বলতে চাই।`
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
        totalItems={sortedRentals.length}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
        itemLabel="ভাড়ার বিজ্ঞাপন"
      />

      {/* Rental Detail Modal (Gallery, Deposit, Policies, Agreement, Honest Negotiation CTA) */}
      <ResponsiveModal
        isOpen={Boolean(detailRental)}
        onClose={closeDetailModal}
        maxWidthClass="max-w-2xl"
        badge={
          detailRental ? (
            <span className="rounded bg-blue-700 px-2 py-0.5 text-[11px] font-extrabold text-white">
              {detailRental.subTypeLabel}
            </span>
          ) : undefined
        }
        title={detailRental?.title}
        subtitle={
          detailRental
            ? `${detailRental.upazila}, ${detailRental.district} (${detailRental.division})`
            : undefined
        }
      >
        {detailRental && (
          <div className="space-y-4">

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              <img
                src={resolveMediaUrl(detailRental.images?.[detailImgIdx] || detailRental.images?.[0])}
                alt={detailRental.title}
                onError={handleMediaError}
                className="h-full w-full object-cover"
              />
              <LogoWatermark size="md" />
              {detailRental.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setDetailImgIdx(prev => (prev === 0 ? detailRental.images.length - 1 : prev - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white"
                    aria-label="আগের ছবি"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailImgIdx(prev => (prev + 1) % detailRental.images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white"
                    aria-label="পরের ছবি"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {detailRental.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto">
                {detailRental.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDetailImgIdx(i)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      detailImgIdx === i ? 'border-blue-600' : 'border-transparent opacity-70'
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
                disabled={downloadingRentalImage}
                onClick={async () => {
                  setDownloadingRentalImage(true);
                  const res = await downloadWatermarkedImage(
                    detailRental.images?.[detailImgIdx] || detailRental.images?.[0] || '',
                    detailRental.slug || detailRental.title
                  );
                  setDownloadingRentalImage(false);
                  showNotification(
                    res.success
                      ? 'ভাড়ার বিজ্ঞাপনের ছবি ডাউনলোড হয়েছে।'
                      : res.error || 'ছবি ডাউনলোড করা যায়নি।'
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 transition-colors dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloadingRentalImage ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {detailRental.subTypeLabel}
                </span>
                <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                  {PRICING_TERM_LABELS[detailRental.pricingTerm] || detailRental.pricingTerm}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {detailRental.viewCount || 1} বার দেখা হয়েছে
                </span>
              </div>

              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{detailRental.title}</h2>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-orange-600" /> {detailRental.ownerAddress || `${detailRental.upazila}, ${detailRental.district}`} ({detailRental.division})
              </p>

              <p className="text-xl font-extrabold text-orange-600 tabular-nums">
                {detailRental.pricingTerm === 'contact_for_price'
                  ? 'যোগাযোগ ও আলোচনা সাপেক্ষে'
                  : detailRental.pricingTerm === 'free'
                  ? 'বিনামূল্যে'
                  : `৳${(detailRental.rentAmountPaisa / 100).toLocaleString()} / ${RENT_BASIS_LABELS[detailRental.rentBasis] || ''}`}
              </p>

              {detailRental.customSpecs && Object.keys(detailRental.customSpecs).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-blue-200 bg-blue-50/50 p-3 text-xs dark:border-blue-900/50 dark:bg-blue-950/20">
                  {Object.entries(detailRental.customSpecs).map(([specKey, specVal]) => (
                    <div key={specKey}>
                      <span className="text-slate-600 dark:text-slate-400">{specKey}</span>
                      <p className="font-bold text-slate-900 dark:text-white">{specVal}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Commercial & Legal Rental Terms Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">অগ্রিম / ডিপোজিট ধরন</span>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {ADVANCE_TYPE_LABELS[detailRental.advanceType || 'negotiable'] || detailRental.advanceNote}
                  </p>
                </div>
                {detailRental.securityDepositPaisa ? (
                  <div>
                    <span className="text-slate-600 dark:text-slate-400">সিকিউরিটি ডিপোজিট</span>
                    <p className="font-bold font-mono text-slate-900 dark:text-white">
                      ৳{(detailRental.securityDepositPaisa / 100).toLocaleString()}{' '}
                      {detailRental.isDepositRefundable !== false ? '(ফেরতযোগ্য)' : ''}
                    </p>
                  </div>
                ) : null}
                {detailRental.minDurationLabel && (
                  <div>
                    <span className="text-slate-600 dark:text-slate-400">ন্যূনতম ভাড়ার মেয়াদ</span>
                    <p className="font-bold text-slate-900 dark:text-white">{detailRental.minDurationLabel}</p>
                  </div>
                )}
                {(detailRental.deliveryChargePaisa || detailRental.installationChargePaisa) ? (
                  <div>
                    <span className="text-slate-600 dark:text-slate-400">ডেলিভারি / সেটআপ চার্জ</span>
                    <p className="font-bold font-mono text-slate-900 dark:text-white">
                      ডেলিভারি ৳{((detailRental.deliveryChargePaisa || 0) / 100).toLocaleString()} · ইনস্টলেশন ৳{((detailRental.installationChargePaisa || 0) / 100).toLocaleString()}
                    </p>
                  </div>
                ) : null}
                <div className="col-span-full">
                  <span className="text-slate-600 dark:text-slate-400">অগ্রিম ও ভাড়া নোট: </span>
                  <span className="font-bold text-slate-900 dark:text-white">{detailRental.advanceNote}</span>
                </div>
                {detailRental.damagePolicy && (
                  <div className="col-span-full">
                    <span className="text-slate-600 dark:text-slate-400">ক্ষতিপূরণ নীতিমালা: </span>
                    <span className="text-slate-800 dark:text-slate-200">{detailRental.damagePolicy}</span>
                  </div>
                )}
                {detailRental.lateReturnPolicy && (
                  <div className="col-span-full">
                    <span className="text-slate-600 dark:text-slate-400">বিলম্বিত ফেরত শর্ত: </span>
                    <span className="text-slate-800 dark:text-slate-200">{detailRental.lateReturnPolicy}</span>
                  </div>
                )}
                {detailRental.rentalAgreement && (
                  <div className="col-span-full flex items-start gap-1.5 text-blue-800 dark:text-blue-300">
                    <FileText className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>চুক্তিনামা: {detailRental.rentalAgreement}</span>
                  </div>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {detailRental.description}
              </p>

              {detailRental.videoUrl && (
                <a
                  href={normalizeExternalUrl(detailRental.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
                >
                  ভিডিও প্রিভিউ / ট্যুর দেখুন ↗
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-700 dark:text-slate-300">
                ভাড়াদাতা: <strong className="text-slate-900 dark:text-white">{detailRental.ownerName}</strong>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ShareContentButton
                  title={detailRental.title}
                  path={`/classifieds/rentals/${encodeURIComponent(detailRental.slug || detailRental.id)}/`}
                  imageUrl={detailRental.images?.[detailImgIdx] || detailRental.images?.[0]}
                  description={detailRental.description}
                />
                <button
                  type="button"
                  onClick={() => toggleSaveListing('RENTAL', detailRental.id, detailRental.title)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-white"
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{isListingSaved(detailRental.id) ? 'সংরক্ষিত ✓' : 'সেভ করুন'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailRental;
                    closeDetailModal();
                    handleOpenNegotiation(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                >
                  <Handshake className="h-4 w-4" />
                  <span>যোগাযোগ ও ভাড়া আলোচনা করুন</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* Honest Rent & Advance Negotiation Inquiry Modal */}
      <ResponsiveModal
        isOpen={Boolean(activeRental && seekerProfile)}
        onClose={() => setActiveRental(null)}
        maxWidthClass="max-w-md"
        badge={
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 dark:text-blue-400">
            <Handshake className="h-4 w-4" /> ভাড়া ও সম্ভাব্য অগ্রিম আলোচনা প্রস্তাব
          </span>
        }
        title={activeRental?.title}
        subtitle={
          seekerProfile
            ? `গ্রহীতা: ${seekerProfile.name} (${seekerProfile.phone}) — সরাসরি মালিকের সাথে চূড়ান্ত চুক্তি হবে।`
            : undefined
        }
      >
        {activeRental && seekerProfile && (
          <div>

            <form onSubmit={handleSubmitNegotiation} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  আপনার প্রস্তাবিত ভাড়া (৳ / {RENT_BASIS_LABELS[activeRental.rentBasis] || 'চুক্তি'})
                </label>
                <input
                  type="number"
                  min="0"
                  value={proposedRentBdt}
                  onChange={e => setProposedRentBdt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  অগ্রিম ও মূল্য শর্ত আলোচনা
                </label>
                <select
                  value={advanceAgreement}
                  onChange={e => setAdvanceAgreement(e.target.value)}
                  aria-label="অগ্রিম ও মূল্য শর্ত"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="সম্ভাব্য অগ্রিম আলোচনা সাপেক্ষে দিতে প্রস্তুত">সম্ভাব্য অগ্রিম আলোচনা সাপেক্ষে দিতে প্রস্তুত</option>
                  <option value="নির্ধারিত ফিক্সড ভাড়া ও শর্তে সম্মত">নির্ধারিত ফিক্সড ভাড়া ও শর্তে সম্মত</option>
                  <option value="ফেরতযোগ্য ডিপোজিট শর্তে ভাড়া নিতে চাই">ফেরতযোগ্য ডিপোজিট শর্তে ভাড়া নিতে চাই</option>
                  <option value="অগ্রিম ছাড়া সরাসরি ভাড়া নিতে চাই">অগ্রিম ছাড়া সরাসরি ভাড়া নিতে চাই</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  মালিকের জন্য বার্তা *
                </label>
                <textarea
                  rows={3}
                  required
                  value={negotiationMsg}
                  onChange={e => setNegotiationMsg(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{isSending ? 'পাঠানো হচ্ছে...' : 'প্রস্তাব পাঠান ও মালিকের নম্বর দেখুন'}</span>
              </button>
            </form>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
