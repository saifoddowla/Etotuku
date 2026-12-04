/**
 * @license
 * Etotuku (এতটুকু) — Ad & Product Price Alert Creation and Management Modal
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PriceAlert, PriceAlertMode } from '../../types';
import { ResponsiveModal } from './ResponsiveModal';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import {
  Bell,
  BellRing,
  TrendingDown,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Plus,
  Mail,
  Phone
} from 'lucide-react';

export const PriceAlertModal: React.FC = () => {
  const {
    isPriceAlertsModalOpen,
    activePriceAlertTarget,
    closePriceAlertModal,
    openPriceAlertFor,
    setIsPriceAlertsModalOpen,
    priceAlerts,
    createOrUpdatePriceAlert,
    removePriceAlert,
    dismissTriggeredAlert,
    getPriceAlertFor,
    currentUser,
    seekerProfile,
    products,
    classifiedAds,
    openListing,
    setSelectedProductId,
    setCurrentView
  } = useApp();

  const [viewMode, setViewMode] = useState<'create' | 'list'>('list');
  const [alertMode, setAlertMode] = useState<PriceAlertMode>('target_price');
  const [targetBdt, setTargetBdt] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const existingForTarget = activePriceAlertTarget
    ? getPriceAlertFor(activePriceAlertTarget.listingId)
    : undefined;

  useEffect(() => {
    if (!isPriceAlertsModalOpen) return;
    if (activePriceAlertTarget) {
      setViewMode('create');
      const currentBdt = Math.max(1, Math.round(activePriceAlertTarget.currentPricePaisa / 100));
      const existing = priceAlerts.find(a => a.listingId === activePriceAlertTarget.listingId);
      if (existing) {
        setAlertMode(existing.alertMode);
        setTargetBdt(String(Math.max(1, Math.round(existing.targetPricePaisa / 100))));
        setContactEmail(existing.contactEmail || currentUser?.email || seekerProfile?.email || '');
        setContactPhone(existing.contactPhone || currentUser?.phone || seekerProfile?.phone || '');
      } else {
        setAlertMode('target_price');
        // Default suggested 10% below current price
        setTargetBdt(String(Math.max(1, Math.round(currentBdt * 0.9))));
        setContactEmail(currentUser?.email || seekerProfile?.email || '');
        setContactPhone(currentUser?.phone || seekerProfile?.phone || '');
      }
    } else {
      setViewMode('list');
    }
  }, [isPriceAlertsModalOpen, activePriceAlertTarget, currentUser, seekerProfile, priceAlerts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePriceAlertTarget) return;
    setIsSaving(true);
    const parsedTargetPaisa = Math.max(100, Math.round(Number(targetBdt || 0) * 100));
    await createOrUpdatePriceAlert({
      target: activePriceAlertTarget,
      targetPricePaisa: parsedTargetPaisa,
      alertMode,
      contactEmail,
      contactPhone
    });
    setIsSaving(false);
    setViewMode('list');
  };

  const handleNavigateToListing = (alert: PriceAlert) => {
    closePriceAlertModal();
    if (alert.listingType === 'DIGITAL') {
      const matched = products.find(p => p.id === alert.listingId || p.slug === alert.listingSlug);
      if (matched) {
        setSelectedProductId(matched.id);
      } else {
        setCurrentView('marketplace');
      }
      return;
    }
    const matchedAd = classifiedAds.find(a => a.id === alert.listingId || a.slug === alert.listingSlug);
    openListing(
      'classifieds',
      matchedAd?.slug || alert.listingSlug || alert.listingId,
      alert.listingType
    );
  };

  const triggeredCount = priceAlerts.filter(a => a.isTriggered).length;

  return (
    <ResponsiveModal
      isOpen={isPriceAlertsModalOpen}
      onClose={closePriceAlertModal}
      maxWidthClass="max-w-lg"
      badge={
        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
          <BellRing className="h-3.5 w-3.5" /> অ্যাড প্রাইস অ্যালার্ট
        </span>
      }
      title={
        viewMode === 'create' && activePriceAlertTarget
          ? 'দাম কমার অ্যালার্ট সেট করুন'
          : `আপনার প্রাইস অ্যালার্ট তালিকা (${priceAlerts.length}টি)`
      }
      subtitle={
        viewMode === 'create' && activePriceAlertTarget
          ? 'পছন্দের পণ্য বা বিজ্ঞাপনের দাম আপনার কাঙ্ক্ষিত সীমায় নামলেই সাথে সাথে নোটিফিকেশন পাবেন।'
          : 'সংরক্ষিত সব বিজ্ঞাপনের বর্তমান মূল্য ও দাম কমার অ্যালার্ট এখান থেকে পরিচালনা করুন।'
      }
    >
      {viewMode === 'create' && activePriceAlertTarget ? (
        <div className="space-y-4">
          {/* Target Listing Summary */}
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <img
              src={resolveMediaUrl(activePriceAlertTarget.imageUrl)}
              alt={activePriceAlertTarget.listingTitle}
              onError={handleMediaError}
              className="h-14 w-16 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                {activePriceAlertTarget.listingTitle}
              </h3>
              <p className="text-xs font-bold text-orange-600 mt-0.5 tabular-nums">
                বর্তমান মূল্য: ৳{Math.round(activePriceAlertTarget.currentPricePaisa / 100).toLocaleString()}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Alert Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAlertMode('target_price')}
                className={`rounded-xl border p-3 text-left transition-all ${
                  alertMode === 'target_price'
                    ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-500/30 dark:bg-blue-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  টার্গেট দাম অনুযায়ী
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  নির্দিষ্ট টাকার নিচে নামলে অ্যালার্ট দিন
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAlertMode('any_drop')}
                className={`rounded-xl border p-3 text-left transition-all ${
                  alertMode === 'any_drop'
                    ? 'border-orange-600 bg-orange-50/70 ring-1 ring-orange-500/30 dark:bg-orange-950/40'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  যেকোনো দাম কমলে
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  বিক্রেতা ১ টাকাও কমালেই জানিয়ে দিন
                </p>
              </button>
            </div>

            {alertMode === 'target_price' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    আপনার কাঙ্ক্ষিত দাম (৳ টাকা) *
                  </label>
                  {Number(targetBdt) > 0 &&
                    Number(targetBdt) < Math.round(activePriceAlertTarget.currentPricePaisa / 100) && (
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        সাশ্রয়: ৳
                        {(
                          Math.round(activePriceAlertTarget.currentPricePaisa / 100) - Number(targetBdt)
                        ).toLocaleString()}
                      </span>
                    )}
                </div>

                <input
                  type="number"
                  min={1}
                  required
                  value={targetBdt}
                  onChange={e => setTargetBdt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-extrabold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />

                {/* Quick Discount Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mr-1">
                    দ্রুত বাছাই:
                  </span>
                  {[5, 10, 20, 30].map(pct => {
                    const currentBdt = Math.max(1, Math.round(activePriceAlertTarget.currentPricePaisa / 100));
                    const presetVal = Math.max(1, Math.round(currentBdt * (1 - pct / 100)));
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setTargetBdt(String(presetVal))}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-800 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
                      >
                        -{pct}% (৳{presetVal.toLocaleString()})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Contact Preferences */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Phone className="h-3.5 w-3.5 text-blue-600" /> মোবাইল নম্বর (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Mail className="h-3.5 w-3.5 text-orange-600" /> ইমেইল (ঐচ্ছিক)
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={e => setContactEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                {existingForTarget && (
                  <button
                    type="button"
                    onClick={async () => {
                      await removePriceAlert(existingForTarget.id);
                      setViewMode('list');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> অ্যালার্ট বন্ধ করুন
                  </button>
                )}
                {priceAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className="text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    সব অ্যালার্ট ({priceAlerts.length})
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:from-orange-700 hover:to-amber-700 disabled:opacity-60 transition-all"
              >
                <BellRing className="h-4 w-4" />
                <span>
                  {isSaving
                    ? 'সংরক্ষণ হচ্ছে...'
                    : existingForTarget
                    ? 'প্রাইস অ্যালার্ট আপডেট করুন'
                    : 'প্রাইস অ্যালার্ট চালু করুন'}
                </span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {triggeredCount > 0 && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <TrendingDown className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>অভিনন্দন! আপনার {triggeredCount}টি পছন্দের পণ্যের দাম কমে আপনার টার্গেটে পৌঁছেছে!</span>
            </div>
          )}

          {priceAlerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3 dark:border-slate-700">
              <Bell className="mx-auto h-10 w-10 text-slate-400" />
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                এখনও কোনো প্রাইস অ্যালার্ট সেট করা হয়নি
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
                যেকোনো বিজ্ঞাপন বা মার্কেটপ্লেস পণ্যে থাকা "প্রাইস অ্যালার্ট" বাটনে ক্লিক করে দাম কমার নোটিফিকেশন চালু করুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsPriceAlertsModalOpen(false);
                  setCurrentView('classifieds', { subFilter: 'USED_PRODUCT' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                <Plus className="h-3.5 w-3.5" /> বিজ্ঞাপন ব্রাউজ করুন
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {priceAlerts.map(alert => {
                const liveProd =
                  alert.listingType === 'DIGITAL'
                    ? products.find(p => p.id === alert.listingId)
                    : undefined;
                const liveAd =
                  alert.listingType !== 'DIGITAL'
                    ? classifiedAds.find(a => a.id === alert.listingId)
                    : undefined;
                const livePricePaisa = liveProd
                  ? liveProd.discountPricePaisa || liveProd.pricePaisa
                  : liveAd
                  ? liveAd.pricePaisa
                  : alert.currentPricePaisa;

                return (
                  <div
                    key={alert.id}
                    className={`rounded-xl border p-3 transition-all ${
                      alert.isTriggered
                        ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={resolveMediaUrl(alert.imageUrl)}
                        alt={alert.listingTitle}
                        onError={handleMediaError}
                        className="h-14 w-16 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                              alert.isTriggered
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {alert.isTriggered ? 'দাম কমেছে! অ্যালার্ট ট্রিগার্ড' : 'পর্যবেক্ষণে আছে'}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {alert.alertMode === 'any_drop' ? 'যেকোনো দাম কমা' : 'টার্গেট প্রাইস'}
                          </span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                          {alert.listingTitle}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                          <span className="font-bold text-orange-600">
                            বর্তমান: ৳{Math.round(livePricePaisa / 100).toLocaleString()}
                          </span>
                          <span className="font-semibold text-blue-700 dark:text-blue-400">
                            টার্গেট:{' '}
                            {alert.alertMode === 'any_drop'
                              ? `< ৳${Math.round(alert.initialPricePaisa / 100).toLocaleString()}`
                              : `৳${Math.round(alert.targetPricePaisa / 100).toLocaleString()}`}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          <button
                            type="button"
                            onClick={() => handleNavigateToListing(alert)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-800"
                          >
                            <span>পণ্য দেখুন</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openPriceAlertFor({
                                listingType: alert.listingType,
                                listingId: alert.listingId,
                                listingTitle: alert.listingTitle,
                                listingSlug: alert.listingSlug,
                                imageUrl: alert.imageUrl,
                                currentPricePaisa: livePricePaisa
                              })
                            }
                            className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                          >
                            টার্গেট বদলান
                          </button>

                          {alert.isTriggered && (
                            <button
                              type="button"
                              onClick={() => dismissTriggeredAlert(alert.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
                            >
                              <CheckCircle2 className="h-3 w-3" /> পঠিত
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => removePriceAlert(alert.id)}
                            title="মুছে ফেলুন"
                            className="ml-auto rounded-lg border border-red-200 p-1 text-red-600 hover:bg-red-50 dark:border-red-900"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </ResponsiveModal>
  );
};
