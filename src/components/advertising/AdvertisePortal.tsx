/**
 * @license
 * Akhanei (এখানেই) — Self-Service Paid Advertising Booking & Advertiser KYC Portal (Left Vertical Sidebar)
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { PaymentMethod } from '../../types';
import {
  Calendar,
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Sparkles,
  BarChart3
} from 'lucide-react';

export const AdvertisePortal: React.FC = () => {
  const {
    adPlacements,
    adBookings,
    checkAdSlotAvailability,
    createAdBooking,
    currentUser,
    idToken,
    kycDocs,
    submitAdvertiserKYC,
    systemSettings,
    setAuthModalMode,
    setIsAuthModalOpen,
    showNotification,
    t
  } = useApp();

  const [activeTab, setActiveTab] = useState<'book' | 'kyc' | 'campaigns'>('book');
  const [selectedPlacementId, setSelectedPlacementId] = useState<string>(adPlacements[0]?.id || '');
  const [startDate, setStartDate] = useState('2026-03-01');
  const [endDate, setEndDate] = useState('2026-03-15');
  const [bannerImageUrl, setBannerImageUrl] = useState('/assets/images/hero_marketplace_banner_1794403414177.jpg');
  const [targetUrl, setTargetUrl] = useState('https://etotuku.com');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('sslcommerz');
  const [txRef, setTxRef] = useState(`ADV-${Math.floor(10000000 + Math.random() * 90000000)}`);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // KYC Form State
  const [kycIdType, setKycIdType] = useState<'nid' | 'trade_license' | 'tin_certificate'>('trade_license');
  const [kycDocNumber, setKycDocNumber] = useState('');
  const [kycCompany, setKycCompany] = useState('');
  const [kycImages, setKycImages] = useState<string[]>([]);

  const selectedPlacement = adPlacements.find(p => p.id === selectedPlacementId) || adPlacements[0];

  // Calculate Duration & Pricing
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const calculatedDays = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
  const calculatedTotalPaisa = calculatedDays * (selectedPlacement ? selectedPlacement.pricePerDayPaisa : 0);

  // Check Availability
  const isSlotAvailable = checkAdSlotAvailability(selectedPlacementId, startDate, endDate);

  // Current user's KYC status (null-safe)
  const userKyc = currentUser ? kycDocs.find(k => k.advertiserId === currentUser.id) : undefined;
  const isKycApproved = Boolean(userKyc?.status === 'approved' || currentUser?.isKycVerified);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!isSlotAvailable) return;

    setIsSubmitting(true);
    const res = await createAdBooking({
      placementId: selectedPlacementId,
      startDate,
      endDate,
      bannerImageUrl,
      targetUrl,
      paymentMethod,
      txRef
    });
    setIsSubmitting(false);
    if (!res.success) {
      showNotification(res.error || 'বিজ্ঞাপন স্লট বুক করা যায়নি।');
      return;
    }
    setTxRef(`ADV-${Math.floor(10000000 + Math.random() * 90000000)}`);
    setActiveTab('campaigns');
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!kycDocNumber) return;

    await submitAdvertiserKYC(
      kycIdType,
      kycDocNumber,
      kycImages[0] || '/assets/images/hero_marketplace_banner_1794403414177.jpg',
      kycCompany || currentUser.name
    );
  };

  const SIDEBAR_ITEMS = [
    { id: 'book', label: 'বিজ্ঞাপন স্লট ও বুকিং', icon: Calendar },
    { id: 'kyc', label: 'KYC ভেরিফিকেশন', icon: ShieldCheck },
    { id: 'campaigns', label: `চলমান ক্যাম্পেইন (${adBookings.length})`, icon: BarChart3 }
  ] as const;

  return (
    <div className="py-8 space-y-6 text-[#0F172A] dark:text-slate-100">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-orange-50 p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 border border-blue-200 px-3.5 py-1 text-xs font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">
            <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span>হাই-ইমপ্যাক্ট ডিরেক্ট স্পনসরশিপ প্লেসমেন্ট নেটওয়ার্ক</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            এতটুকু (Etotuku)-তে বিজ্ঞাপন দিন
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            লক্ষাধিক বাংলাদেশি সক্রিয় ডিজিটাল ক্রেতা, ডেভেলপার, ক্লাসিফায়েড ব্যবহারকারী এবং ব্যবসা প্রতিষ্ঠানের কাছে পৌঁছান। রিয়েল-টাইম স্লট বুকিং, স্বচ্ছ মূল্য তালিকা এবং সরাসরি ক্যাম্পেইন অ্যানালিটিক্স।
          </p>

          <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-800 dark:text-slate-200 font-semibold">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
              <span>জিরো ডাবল-বুকিং নিশ্চয়তা</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-orange-600" />
              <span>ভেরিফায়েড বিজ্ঞাপনদাতা KYC</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-blue-700" />
              <span>লাইভ ইমপ্রেশন ও ক্লিক</span>
            </div>
          </div>
        </div>
      </div>

      {/* Left Vertical Sidebar + Workspace */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-68 shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-28">
          <nav className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map(item => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {!currentUser && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 p-2 space-y-2">
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                স্লট বুকিং বা KYC জমা দিতে লগইন করুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="w-full rounded-xl bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-700"
              >
                বিজ্ঞাপনদাতা লগইন
              </button>
            </div>
          )}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* KYC PANEL */}
          {activeTab === 'kyc' && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-blue-700" />
                    <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                      বিজ্ঞাপনদাতা পরিচয় ও KYC কমপ্লায়েন্স
                    </h2>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    প্ল্যাটফর্মের স্বচ্ছতা বজায় রাখতে বিজ্ঞাপনদাতাদের অবশ্যই ট্রেড লাইসেন্স বা জাতীয় পরিচয়পত্র জমা দিতে হবে।
                  </p>
                </div>

                <div>
                  {isKycApproved ? (
                    <span className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-700" /> KYC ভেরিফায়েড (সক্রিয়)
                    </span>
                  ) : userKyc?.status === 'pending' ? (
                    <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                      <AlertTriangle className="h-3.5 w-3.5" /> পর্যালোচনাধীন
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                      তথ্য প্রয়োজন
                    </span>
                  )}
                </div>
              </div>

              {!isKycApproved && (
                <form onSubmit={handleKycSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ডকুমেন্টের ধরন</label>
                    <select
                      value={kycIdType}
                      onChange={e => setKycIdType(e.target.value as typeof kycIdType)}
                      aria-label="Document Type"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="trade_license">ট্রেড লাইসেন্স (Trade License)</option>
                      <option value="nid">জাতীয় পরিচয়পত্র (National ID)</option>
                      <option value="tin_certificate">টিআইএন সার্টিফিকেট (TIN)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">কোম্পানি বা প্রতিষ্ঠানের নাম</label>
                    <input
                      type="text"
                      placeholder="যেমন: এপেক্স কমিউনিকেশনস লি."
                      value={kycCompany}
                      onChange={e => setKycCompany(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ডকুমেন্ট রেজিস্ট্রেশন নম্বর *</label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: TRAD/DSCC/019482/2026"
                      value={kycDocNumber}
                      onChange={e => setKycDocNumber(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <MultiImageUploader
                      images={kycImages}
                      onChange={setKycImages}
                      maxImages={1}
                      entityType="kyc"
                      isPrivate={true}
                      idToken={idToken}
                      label="NID / ট্রেড লাইসেন্স / TIN ডকুমেন্টের ছবি আপলোড (সুরক্ষিত ও প্রাইভেট)"
                    />
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                      সুরক্ষা: KYC ডকুমেন্ট সর্বদা প্রাইভেট থাকে এবং শুধুমাত্র যাচাই কর্মকর্তা ও মাস্টার সুপার অ্যাডমিন দেখতে পারেন।
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors shadow-sm"
                    >
                      <Upload className="h-3.5 w-3.5" /> KYC জমা দিন
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* BOOKING PANEL */}
          {activeTab === 'book' && (
            <>
              {currentUser &&
                !isKycApproved &&
                !['master_super_admin', 'admin', 'advertisement_manager'].includes(currentUser.role) && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:bg-amber-950/30 dark:border-amber-800">
                    <div className="flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
                      <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold">বিজ্ঞাপন স্লট বুকিংয়ের আগে Advertiser KYC অনুমোদন প্রয়োজন</p>
                        <p className="mt-0.5">
                          নিরাপত্তা নীতিমালা অনুযায়ী, পেইড ব্যানার বুক করতে আপনার ট্রেড লাইসেন্স বা NID যাচাই সম্পন্ন থাকতে হবে।
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('kyc')}
                      className="rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-800 shrink-0"
                    >
                      KYC ভেরিফিকেশন ট্যাবে যান →
                    </button>
                  </div>
                )}

              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                    ১. বিজ্ঞাপনের স্লট নির্বাচন করুন
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    ডেস্কটপ ও মোবাইল উভয় স্ক্রিনের জন্য সেরা ও সর্বাধিক দৃষ্টিগ্রাহ্য স্লট বেছে নিন।
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adPlacements.map(placement => {
                    const isSelected = selectedPlacementId === placement.id;
                    return (
                      <div
                        key={placement.id}
                        onClick={() => setSelectedPlacementId(placement.id)}
                        className={`cursor-pointer rounded-xl border p-4 transition-all ${
                          isSelected
                            ? 'border-blue-700 bg-blue-50/70 shadow-md ring-2 ring-blue-500/20 dark:bg-blue-950/30'
                            : 'border-[#E2E8F0] bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs font-bold rounded bg-slate-100 px-2 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            {placement.widthPx} × {placement.heightPx} px
                          </span>
                          <span className="text-xs font-extrabold text-[#F97316] tabular-nums">
                            {t('common.bdt')}{(placement.pricePerDayPaisa / 100).toLocaleString()}/দিন
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-1">
                          {placement.name}
                        </h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                          {placement.locationDescription}
                        </p>

                        <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-slate-800 flex justify-between text-xs text-slate-700 dark:text-slate-300 font-semibold">
                          <span>সর্বোচ্চ সমান্তরাল: {placement.maxConcurrentAds}</span>
                          <span className="text-blue-700 dark:text-blue-400 font-bold">সক্রিয়</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-6 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                    ২. প্রচারণার সময়সূচী ও স্লট যাচাই
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    আমাদের ডেটাবেস ইঞ্জিন স্বয়ংক্রিয়ভাবে কোনো কনফ্লিক্ট বা ডাবল-বুকিং ছাড়া স্লট নিশ্চিত করে।
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিজ্ঞাপন শুরুর তারিখ:</label>
                      <input
                        type="date"
                        required
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিজ্ঞাপন সমাপ্তির তারিখ:</label>
                      <input
                        type="date"
                        required
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-950">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">স্লটের বর্তমান অবস্থা:</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {isSlotAvailable ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                            <CheckCircle2 className="h-4 w-4" /> বুকিংয়ের জন্য খালি আছে
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
                            <AlertTriangle className="h-4 w-4" /> স্লট পূর্ণ হয়ে গেছে
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">টার্গেট ল্যান্ডিং URL:</label>
                      <input
                        type="url"
                        required
                        value={targetUrl}
                        onChange={e => setTargetUrl(e.target.value)}
                        placeholder="https://yourbrand.com/campaign"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <MultiImageUploader
                        images={bannerImageUrl ? [bannerImageUrl] : []}
                        onChange={imgs => setBannerImageUrl(imgs[0] || '')}
                        maxImages={1}
                        entityType="ad_banner"
                        idToken={idToken}
                        presets={[
                          { label: 'মার্কেটপ্লেস ব্যানার', url: '/assets/images/hero_marketplace_banner_1794403414177.jpg' },
                          { label: 'ক্লাসিফায়েড ব্যানার', url: '/assets/images/classifieds_feature_banner_1794403415036.jpg' }
                        ]}
                        label="বিজ্ঞাপন ব্যানার ক্রিয়েটিভ আপলোড করুন *"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        সময়কাল: <strong className="text-slate-900 dark:text-white tabular-nums">{calculatedDays} দিন</strong> ({selectedPlacement?.name})
                      </p>
                      <p className="text-xl font-extrabold text-[#F97316] tabular-nums">
                        মোট বিল: {t('common.bdt')}{(calculatedTotalPaisa / 100).toLocaleString()}
                      </p>
                    </div>

                    <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
                      <select
                        value={paymentMethod}
                        onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                        aria-label="Payment Gateway"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="sslcommerz">SSLCOMMERZ গেটওয়ে</option>
                        <option value="bkash">
                          বিকাশ মার্চেন্ট {systemSettings.merchantBkash ? `(${systemSettings.merchantBkash})` : ''}
                        </option>
                        <option value="nagad">
                          নগদ মার্চেন্ট {systemSettings.merchantNagad ? `(${systemSettings.merchantNagad})` : ''}
                        </option>
                        <option value="rocket">
                          রকেট মার্চেন্ট {systemSettings.merchantRocket ? `(${systemSettings.merchantRocket})` : ''}
                        </option>
                      </select>

                      <input
                        type="text"
                        required
                        minLength={4}
                        value={txRef}
                        onChange={e => setTxRef(e.target.value)}
                        aria-label="Transaction Reference (TrxID)"
                        placeholder="TrxID রেফারেন্স লিখুন *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 w-44 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />

                      <button
                        type="submit"
                        disabled={!isSlotAvailable || isSubmitting}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 disabled:opacity-50 transition-colors"
                      >
                        {isSubmitting ? 'স্লট বুকিং হচ্ছে...' : 'বুকিং ও পেমেন্ট জমা দিন'} <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ACTIVE CAMPAIGNS TABLE */}
          {activeTab === 'campaigns' && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                  আপনার বুক করা বিজ্ঞাপন ক্যাম্পেইনসমূহ
                </h2>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                  {adBookings.length}টি সক্রিয় / নির্ধারিত
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">ক্যাম্পেইন আইডি</th>
                      <th className="py-2.5 px-3">প্লেসমেন্ট</th>
                      <th className="py-2.5 px-3">সময়সীমা</th>
                      <th className="py-2.5 px-3">মোট খরচ</th>
                      <th className="py-2.5 px-3">ইমপ্রেশন</th>
                      <th className="py-2.5 px-3">ক্লিক</th>
                      <th className="py-2.5 px-3">স্ট্যাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                    {adBookings.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">{b.bookingCode}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{b.placementName}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                          {b.startDate} থেকে {b.endDate} ({b.totalDays} দিন)
                        </td>
                        <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                          ৳{(b.totalPricePaisa / 100).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {b.impressions.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {b.clicks.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
                              b.status === 'active'
                                ? 'bg-blue-100 text-blue-900'
                                : b.status === 'awaiting_creative_review'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {b.status === 'active'
                              ? 'সক্রিয়'
                              : b.status === 'awaiting_payment'
                              ? 'পেমেন্ট যাচাই অপেক্ষমান'
                              : b.status === 'awaiting_creative_review'
                              ? 'ক্রিয়েটিভ রিভিউধীন'
                              : b.status === 'rejected'
                              ? 'বাতিল'
                              : b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
