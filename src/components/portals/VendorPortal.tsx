/**
 * @license
 * Akhanei (এখানেই) — Approved Vendor, New Goods & Dropshipping Portal (Left Vertical Sidebar)
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { RatingStars } from '../common/RatingStars';
import {
  Store,
  PlusCircle,
  Package,
  BarChart3,
  LogIn,
  ShieldAlert,
  Clock
} from 'lucide-react';

export const VendorPortal: React.FC = () => {
  const {
    products,
    addProduct,
    currentUser,
    idToken,
    userRoleAssignments,
    applyForCapability,
    t,
    setAuthModalMode,
    setIsAuthModalOpen
  } = useApp();

  const [applyNote, setApplyNote] = useState('');
  const [applyingRole, setApplyingRole] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'upload'>('overview');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<
    'scripts' | 'templates' | 'graphics' | 'ebooks' | 'ai_prompts' | 'new_goods' | 'dropshipping'
  >('new_goods');
  const [newPriceBdt, setNewPriceBdt] = useState('');
  const [newVersion, setNewVersion] = useState('1.0.0');
  const [newFormat, setNewFormat] = useState('ZIP / ফিজিক্যাল প্যাকেজ');
  const [newDesc, setNewDesc] = useState('');
  const [productImages, setProductImages] = useState<string[]>([
    '/assets/images/new_smart_gadgets_1794510851912.jpg'
  ]);
  const [resellAllowed, setResellAllowed] = useState(true);
  const [dropshipAllowed, setDropshipAllowed] = useState(true);

  if (!currentUser) {
    return (
      <div className="py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-md dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
            <Store className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              বিক্রেতা, রিসেলার ও ভেন্ডর পোর্টাল
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              নতুন পণ্য, ডিজিটাল সফটওয়্যার বা ড্রপশিপিং ক্যাটালগ যুক্ত করতে এবং বিক্রয় হিসাব দেখতে আপনার ভেন্ডর বা রিসেলার অ্যাকাউন্টে লগইন করুন।
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-xs font-bold text-white shadow hover:bg-blue-800 transition-colors"
            >
              <LogIn className="h-4 w-4" /> বিক্রেতা লগইন
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              নতুন ভেন্ডর নিবন্ধন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userRoles = Array.from(new Set([currentUser.role, ...(currentUser.roles || [])]));
  const canAccessVendor =
    userRoles.some(r =>
      ['master_super_admin', 'admin', 'vendor_manager', 'approved_vendor', 'reseller'].includes(r)
    ) || currentUser.vendorStatus === 'approved';

  const pendingVendorAssignment = userRoleAssignments.find(
    a =>
      a.uid === currentUser.id &&
      (a.role === 'approved_vendor' || a.role === 'reseller') &&
      a.status === 'pending'
  );

  if (!canAccessVendor) {
    return (
      <div className="py-10">
        <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                ভেন্ডর ও রিসেলার পোর্টাল অনুমোদন প্রয়োজন
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                মার্কেটপ্লেসে ডিজিটাল বা নতুন পণ্য প্রকাশ করতে আপনার অ্যাকাউন্টে <strong>Approved Vendor</strong> অথবা <strong>Reseller</strong> সক্ষমতা সক্রিয় থাকতে হবে।
              </p>
            </div>
          </div>

          {pendingVendorAssignment ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs font-bold text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200 flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                আপনার <strong>{pendingVendorAssignment.role === 'approved_vendor' ? 'ভেন্ডর' : 'রিসেলার'}</strong> অনুমোদনের আবেদন পর্যালোচনাধীন রয়েছে। অ্যাডমিন অনুমোদনের সাথে সাথে পোর্টালটি খুলে যাবে।
              </span>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  ব্যবসা বা পণ্যের বিবরণ (ঐচ্ছিক নোট)
                </label>
                <input
                  type="text"
                  value={applyNote}
                  onChange={e => setApplyNote(e.target.value)}
                  placeholder="যেমন: আমি নতুন স্মার্ট গ্যাজেট / সফটওয়্যার বিক্রি করতে চাই..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={applyingRole !== null}
                  onClick={async () => {
                    setApplyingRole('approved_vendor');
                    await applyForCapability('approved_vendor', applyNote);
                    setApplyingRole(null);
                  }}
                  className="rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-700 disabled:opacity-60"
                >
                  {applyingRole === 'approved_vendor' ? 'আবেদন পাঠানো হচ্ছে...' : 'ভেন্ডর (Vendor) হিসেবে আবেদন করুন'}
                </button>
                <button
                  type="button"
                  disabled={applyingRole !== null}
                  onClick={async () => {
                    setApplyingRole('reseller');
                    await applyForCapability('reseller', applyNote);
                    setApplyingRole(null);
                  }}
                  className="rounded-xl border border-blue-700 bg-blue-50 px-5 py-2.5 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 dark:border-blue-600 dark:bg-blue-950/40 dark:text-blue-200"
                >
                  {applyingRole === 'reseller' ? 'আবেদন পাঠানো হচ্ছে...' : 'রিসেলার (Reseller) হিসেবে আবেদন করুন'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Vendor's uploaded products (plus platform fallback if master super admin)
  const vendorProducts = products.filter(p => p.vendorId === currentUser.id);
  const totalSalesCount = vendorProducts.reduce((sum, p) => sum + p.salesCount, 0);
  const totalVendorReviews = vendorProducts.reduce((sum, p) => sum + (p.reviewsCount || 0), 0);
  const avgVendorRating =
    vendorProducts.length > 0
      ? vendorProducts.reduce((sum, p) => sum + (p.rating || 0), 0) / vendorProducts.length
      : 5;

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPriceBdt || !newDesc) return;

    const pricePaisa = Math.round(parseFloat(newPriceBdt) * 100);
    const defaultImg =
      newCategory === 'new_goods'
        ? '/assets/images/new_smart_gadgets_1794510851912.jpg'
        : newCategory === 'dropshipping'
        ? '/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg'
        : '/assets/images/digital_creative_bundle_1794403414409.jpg';
    const chosenImages = productImages.length > 0 ? productImages : [defaultImg];

    await addProduct({
      vendorId: currentUser.id,
      vendorName: currentUser.name,
      isPlatformOwned: currentUser.role === 'master_super_admin',
      title: newTitle,
      slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: newCategory,
      description: newDesc,
      features: [
        'যাচাইকৃত গুণগত মান ও ওয়ারেন্টি',
        '১২ মাসের ফ্রি সাপোর্ট ও আপডেট',
        'সারাদেশে দ্রুত ডেলিভারি / তাৎক্ষণিক ডাউনলোড'
      ],
      version: newVersion,
      coverImage: chosenImages[0],
      previewImages: chosenImages,
      pricePaisa,
      licenseTiers: [
        {
          tier: 'personal',
          pricePaisa,
          description: 'একক ব্যক্তিগত / খুচরা ক্রয়',
          downloadLimit: 5
        },
        {
          tier: 'commercial',
          pricePaisa: pricePaisa * 2,
          description: 'বাণিজ্যিক / পাইকারি রিসেল লাইসেন্স',
          downloadLimit: 25
        }
      ],
      fileSizeMb: 24.5,
      fileFormat: newFormat,
      status: 'approved',
      resellAllowed,
      dropshipAllowed
    });

    setActiveTab('products');
    setNewTitle('');
    setNewPriceBdt('');
    setNewDesc('');
    setProductImages([defaultImg]);
  };

  const SIDEBAR_ITEMS = [
    { id: 'overview', label: 'ওভারভিউ ও আয়', icon: BarChart3 },
    { id: 'products', label: `আমার পণ্যসমূহ (${vendorProducts.length})`, icon: Package },
    { id: 'upload', label: 'নতুন পণ্য আপলোড', icon: PlusCircle }
  ] as const;

  return (
    <div className="py-8 space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Store className="h-5 w-5 text-orange-600" />
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              ভেন্ডর ও রিসেলার পোর্টাল — {currentUser.name}
            </h1>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <RatingStars rating={avgVendorRating} reviewsCount={totalVendorReviews} size="sm" showReviewsLabel />
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
            নতুন পণ্য, ডিজিটাল সফটওয়্যার ও ড্রপশিপিং ক্যাটালগ প্রকাশ করুন এবং আপনার বিক্রয় আয় পরিচালনা করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          <span>নতুন পণ্য যুক্ত করুন</span>
        </button>
      </div>

      {/* Left Vertical Sidebar + Right Content */}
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
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">মোট আপলোডকৃত পণ্য</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
                  {vendorProducts.length}টি
                </p>
                <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">
                  {vendorProducts.filter(p => p.status === 'approved').length}টি অনুমোদিত
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">মোট সফল বিক্রয়</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
                  {totalSalesCount}টি
                </p>
                <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">সারাদেশে গ্রাহক সংখ্যা</span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">বর্তমান প্রদেয় নেট ব্যালেন্স</span>
                <p className="text-2xl font-extrabold text-orange-600 dark:text-orange-400 tabular-nums mt-1">
                  {t('common.bdt')}{(currentUser.walletBalancePaisa / 100).toLocaleString()}
                </p>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">বিকাশ/নগদে উত্তোলনের যোগ্য</span>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <form
              onSubmit={handleProductSubmit}
              className="rounded-2xl border border-orange-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4"
            >
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  মার্কেটপ্লেসে নতুন পণ্য বা ডিজিটাল আইটেম যুক্ত করুন
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  অনুমোদিত ভেন্ডর ও রিসেলারদের আইটেম সাথে সাথে আমাদের লাইভ মার্কেটপ্লেসে প্রদর্শিত হয়।
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">পণ্যের শিরোনাম *</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="যেমন: স্মার্ট গেমিং ও অফিস ল্যাপটপ বান্ডেল অথবা পিওএস সফটওয়্যার"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ক্যাটাগরি *</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as typeof newCategory)}
                    aria-label="Product Category"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="new_goods">নতুন পণ্য (ব্র্যান্ড নিউ ইলেকট্রনিক্স ও গ্যাজেট)</option>
                    <option value="dropshipping">রিসেলিং ও ড্রপশিপিং পণ্য</option>
                    <option value="scripts">ওয়েব ও মোবাইল স্ক্রিপ্ট</option>
                    <option value="templates">বিজনেস ও ট্যাক্স টেমপ্লেট</option>
                    <option value="graphics">বাংলা ফন্ট ও গ্রাফিক্স</option>
                    <option value="ebooks">ই-বুক ও টিউটোরিয়াল</option>
                    <option value="ai_prompts">মার্কেটিং এআই প্রম্পট</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">মূল্য (টাকা ৳) *</label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={newPriceBdt}
                    onChange={e => setNewPriceBdt(e.target.value)}
                    placeholder="যেমন: 2500"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ভার্সন / মডেল</label>
                  <input
                    type="text"
                    value={newVersion}
                    onChange={e => setNewVersion(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ফরম্যাট / ধরন</label>
                  <input
                    type="text"
                    value={newFormat}
                    onChange={e => setNewFormat(e.target.value)}
                    placeholder="ZIP, PDF, বক্স প্যাকেজ..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">পণ্যের বিস্তারিত বিবরণ *</label>
                <textarea
                  required
                  rows={3}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="প্যাকেজে কী অন্তর্ভুক্ত আছে, ওয়ারেন্টি, ডেলিভারি বা ইনস্টলেশন নির্দেশিকা..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <MultiImageUploader
                images={productImages}
                onChange={setProductImages}
                maxImages={4}
                entityType="product"
                idToken={idToken}
                presets={[
                  { label: 'স্মার্ট গ্যাজেট', url: '/assets/images/new_smart_gadgets_1794510851912.jpg' },
                  { label: 'ড্রপশিপিং বক্স', url: '/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg' },
                  { label: 'ডিজিটাল বান্ডেল', url: '/assets/images/digital_creative_bundle_1794403414409.jpg' }
                ]}
                label="পণ্যের কভার ও প্রিভিউ ছবি আপলোড করুন (সর্বোচ্চ ৪টি)"
              />

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={resellAllowed}
                    onChange={e => setResellAllowed(e.target.checked)}
                    className="rounded text-orange-600"
                  />
                  <span>অনুমোদিত রিসেল সুবিধা (Resell Rights)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={dropshipAllowed}
                    onChange={e => setDropshipAllowed(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>ড্রপশিপিং সাপোর্ট (Dropshipping Ready)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-700 shadow-sm"
                >
                  মার্কেটপ্লেসে প্রকাশ করুন
                </button>
              </div>
            </form>
          )}

          {(activeTab === 'products' || activeTab === 'overview') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                আপনার প্রকাশিত আইটেমসমূহ ({vendorProducts.length}টি)
              </h2>

              {vendorProducts.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                  আপনি এখনও কোনো পণ্য আপলোড করেননি। বাম পাশের &quot;নতুন পণ্য আপলোড&quot; মেনু থেকে শুরু করুন।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {vendorProducts.map(p => (
                    <div
                      key={p.id}
                      className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveMediaUrl(p.coverImage)}
                          alt={p.title}
                          width={56}
                          height={56}
                          loading="eager"
                          onError={handleMediaError}
                          className="h-14 w-14 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{p.title}</h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                            <span className="font-mono">v{p.version}</span>
                            <span>·</span>
                            <span>{p.category}</span>
                            <span>·</span>
                            <span className="text-blue-700 dark:text-blue-400 font-bold">{p.salesCount}টি বিক্রয়</span>
                            <span>·</span>
                            <RatingStars rating={p.rating} reviewsCount={p.reviewsCount} size="xs" />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-base font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
                            ৳{(p.pricePaisa / 100).toLocaleString()}
                          </span>
                          <span className="block text-xs text-slate-700 dark:text-slate-300 font-mono">{p.fileFormat}</span>
                        </div>

                        <span
                          className={`rounded px-2.5 py-0.5 text-xs font-bold uppercase ${
                            p.status === 'approved'
                              ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                              : p.status === 'rejected'
                              ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300'
                              : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {p.status === 'approved' ? 'অনুমোদিত' : p.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমান'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
