/**
 * @license
 * Akhanei (এখানেই) — Customer Dashboard, Saved Listings, Full CRUD Ad Manager & Download Vault
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassifiedAd, ClassifiedCondition, LostFoundAnnouncement, RentalListing, RentBasis, RentPricingTerm } from '../../types';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { downloadWatermarkedDocument } from '../../utils/watermarkedDownload';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { ResponsiveModal } from '../common/ResponsiveModal';
import {
  Download,
  ShoppingBag,
  ShieldCheck,
  Clock,
  FileCode,
  MessageSquare,
  User as UserIcon,
  LogIn,
  Megaphone,
  Building2,
  ToggleLeft,
  ToggleRight,
  SearchCheck,
  Bookmark,
  CheckCircle2,
  Trash2,
  Pencil,
  Tag,
  Store,
  Lock,
  RefreshCw,
  ShieldAlert,
  Bell,
  BellRing,
  TrendingDown
} from 'lucide-react';

export const UserDashboard: React.FC = () => {
  const {
    currentUser,
    idToken,
    orders,
    products,
    classifiedAds,
    toggleClassifiedPublish,
    updateClassifiedAd,
    deleteClassifiedAd,
    toggleClassifiedSold,
    rentals,
    toggleRentalPublish,
    updateRentalAd,
    deleteRentalAd,
    lostFoundAnnouncements,
    markLostFoundRecovered,
    updateLostFound,
    deleteLostFound,
    savedListings,
    toggleSaveListing,
    buyerInquiries,
    rentalInquiries,
    directoryListings,
    createDirectoryBusiness,
    updateDirectoryBusiness,
    adBookings,
    withdrawals,
    refundRequests,
    submitRefundRequest,
    userRoleAssignments,
    applyForCapability,
    setCurrentView,
    openListing,
    setAuthModalMode,
    setIsAuthModalOpen,
    showNotification,
    priceAlerts,
    openPriceAlertFor,
    removePriceAlert,
    dismissTriggeredAlert,
    setSelectedProductId
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'vault' | 'ads' | 'rentals' | 'lost_found' | 'saved' | 'price_alerts' | 'inquiries' | 'business' | 'profile'
  >('vault');

  // Filter & inline delete confirmation states
  const [adTypeFilter, setAdTypeFilter] = useState<'ALL' | 'NEW_PRODUCT' | 'USED_PRODUCT'>('ALL');
  const [lfTypeFilter, setLfTypeFilter] = useState<'all' | 'lost' | 'found' | 'recovered'>('all');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Edit Classified Modal State
  const [editingAd, setEditingAd] = useState<ClassifiedAd | null>(null);
  const [adTitle, setAdTitle] = useState('');
  const [adPriceBdt, setAdPriceBdt] = useState('');
  const [adCondition, setAdCondition] = useState<ClassifiedCondition>('used');
  const [adDesc, setAdDesc] = useState('');
  const [adImages, setAdImages] = useState<string[]>([]);

  // Edit Rental Modal State
  const [editingRental, setEditingRental] = useState<RentalListing | null>(null);
  const [rentTitle, setRentTitle] = useState('');
  const [rentBdt, setRentBdt] = useState('');
  const [rentBasis, setRentBasis] = useState<RentBasis>('monthly');
  const [rentTerm, setRentTerm] = useState<RentPricingTerm>('negotiable');
  const [rentAdvanceNote, setRentAdvanceNote] = useState('');
  const [rentDesc, setRentDesc] = useState('');
  const [rentImages, setRentImages] = useState<string[]>([]);

  // Edit Lost & Found Modal State
  const [editingLf, setEditingLf] = useState<LostFoundAnnouncement | null>(null);
  const [lfTitle, setLfTitle] = useState('');
  const [lfLandmark, setLfLandmark] = useState('');
  const [lfDesc, setLfDesc] = useState('');
  const [lfImages, setLfImages] = useState<string[]>([]);

  // My Business Profile Form State
  const existingBusiness = currentUser
    ? directoryListings.find(b => b.ownerUid === currentUser.id)
    : undefined;
  const divisionKeys = Object.keys(BANGLADESH_GEO);
  const [bizName, setBizName] = useState('');
  const [bizCategory, setBizCategory] = useState('ইলেকট্রনিক্স ও আইটি');
  const [bizDivision, setBizDivision] = useState(divisionKeys[0] || 'Dhaka');
  const [bizDistrict, setBizDistrict] = useState('Dhaka');
  const [bizAddress, setBizAddress] = useState('');
  const [bizPhone, setBizPhone] = useState('');
  const [bizWhatsapp, setBizWhatsapp] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [bizWebsite, setBizWebsite] = useState('');
  const [bizEstYear, setBizEstYear] = useState(String(new Date().getFullYear()));
  const [bizDesc, setBizDesc] = useState('');
  const [bizLogoImages, setBizLogoImages] = useState<string[]>([]);
  const [bizSaving, setBizSaving] = useState(false);
  const [bizNotice, setBizNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (existingBusiness) {
      setBizName(existingBusiness.businessName);
      setBizCategory(existingBusiness.category);
      setBizDivision(existingBusiness.division || divisionKeys[0] || 'Dhaka');
      setBizDistrict(existingBusiness.district || 'Dhaka');
      setBizAddress(existingBusiness.address);
      setBizPhone(existingBusiness.phone);
      setBizWhatsapp(existingBusiness.whatsapp || existingBusiness.phone);
      setBizEmail(existingBusiness.email || '');
      setBizWebsite(existingBusiness.website || '');
      setBizEstYear(String(existingBusiness.establishedYear || new Date().getFullYear()));
      setBizDesc(existingBusiness.description);
      setBizLogoImages(existingBusiness.logoUrl ? [existingBusiness.logoUrl] : []);
    } else if (currentUser) {
      setBizPhone(prev => prev || currentUser.phone || '');
      setBizWhatsapp(prev => prev || currentUser.phone || '');
      setBizEmail(prev => prev || currentUser.email || '');
    }
  }, [existingBusiness?.id, currentUser?.id]);

  // Strict Logged-Out Auth Prompt
  if (!currentUser) {
    return (
      <div className="py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-md dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <UserIcon className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              গ্রাহক ড্যাশবোর্ড ও ডাউনলোড ভল্ট
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              আপনার ক্রয়কৃত ডিজিটাল পণ্য ডাউনলোড করতে, বিজ্ঞাপন, ভাড়া, সংরক্ষিত তালিকা ও হারানো বিজ্ঞপ্তি পরিচালনা করতে আপনার অ্যাকাউন্টে লগইন বা নিবন্ধন করুন।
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
              <LogIn className="h-4 w-4" /> লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              নতুন অ্যাকাউন্ট খুলুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(o => o.customerId === currentUser.id);
  const userAds = classifiedAds.filter(a => a.userId === currentUser.id);
  const userRentals = rentals.filter(r => r.userId === currentUser.id);
  const userLostFound = lostFoundAnnouncements.filter(l => l.userId === currentUser.id);
  const userInquiries = buyerInquiries.filter(
    inq => inq.sellerId === currentUser.id || inq.buyerPhone === currentUser.phone
  );
  const userRentalInquiries = rentalInquiries.filter(
    rinq => rinq.ownerId === currentUser.id || rinq.seekerPhone === currentUser.phone
  );

  const filteredUserAds = userAds.filter(ad => {
    if (adTypeFilter === 'ALL') return true;
    const type = ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT');
    return type === adTypeFilter;
  });

  const filteredUserLf = userLostFound.filter(item => {
    const recovered = item.status === 'recovery_completed' || item.status === 'returned_to_owner';
    if (lfTypeFilter === 'recovered') return recovered;
    if (lfTypeFilter === 'lost') return !recovered && item.reportType === 'lost';
    if (lfTypeFilter === 'found') return !recovered && item.reportType === 'found';
    return true;
  });

  // Collect all downloadable tokens for user (enforcing verified payment gating)
  const allDownloads = userOrders.flatMap(o => {
    const orderVerified =
      o.paymentStatus === 'verified' || o.paymentStatus === 'successful';
    return o.downloadTokens.map(tok => {
      const prod = products.find(p => p.id === tok.productId);
      const tokenVerified =
        orderVerified && !tok.locked && tok.token !== 'LOCKED_PENDING_VERIFICATION';
      return {
        ...tok,
        product: prod,
        orderId: o.id,
        orderNumber: o.orderNumber,
        paymentStatus: o.paymentStatus,
        isVerified: tokenVerified,
        purchasedAt: o.createdAt
      };
    });
  });

  const [downloadingVaultKey, setDownloadingVaultKey] = useState<string | null>(null);
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundSubmitting, setRefundSubmitting] = useState(false);
  const [capNote, setCapNote] = useState('');
  const [capApplying, setCapApplying] = useState<string | null>(null);

  const handleVaultDownload = async (
    dl: (typeof allDownloads)[number],
    mode: 'license' | 'receipt'
  ) => {
    if (!dl.isVerified) {
      showNotification('পেমেন্ট যাচাই সম্পন্ন না হওয়া পর্যন্ত ডাউনলোড লক করা আছে।');
      return;
    }
    const title = dl.product?.title || 'ডিজিটাল পণ্য';
    const key = `${dl.productId}-${mode}`;
    setDownloadingVaultKey(key);

    const res = await downloadWatermarkedDocument({
      filenameBase: `${title}_${mode}_${dl.orderNumber}`,
      badgeText:
        mode === 'license'
          ? 'এতটুকু (ETOTUKU) · AUTHORIZED DIGITAL DELIVERY VAULT'
          : 'এতটুকু (ETOTUKU) · VERIFIED ORDER RECEIPT',
      title: mode === 'license' ? 'ডিজিটাল লাইসেন্স ও ডেলিভারি সনদ' : 'অফিসিয়াল অর্ডার ও পেমেন্ট রসিদ',
      subtitle: `গ্রাহক: ${currentUser.name} (${currentUser.email})`,
      rows: [
        { label: 'পণ্যের নাম', value: title },
        { label: 'অর্ডার নম্বর', value: `#${dl.orderNumber}` },
        { label: 'অনুমোদিত টোকেন', value: dl.token },
        { label: 'ডাউনলোড সীমা ও ভার্সন', value: `${dl.maxDownloads} বার · v${dl.product?.version || '1.0'}` },
        { label: 'ক্রয়ের তারিখ', value: new Date(dl.purchasedAt).toLocaleString('en-GB') }
      ],
      footerNote: 'এতটুকু (etotuku.com) ডিজিটাল ভল্ট কর্তৃক অনুমোদিত ও সংরক্ষিত।'
    });

    setDownloadingVaultKey(null);
    if (res.success) {
      showNotification(
        mode === 'license'
          ? 'ডিজিটাল ডেলিভারি সনদ ডাউনলোড হয়েছে।'
          : 'অর্ডার রসিদ ডাউনলোড হয়েছে।'
      );
    } else {
      showNotification(res.error || 'ডাউনলোড করা যায়নি।');
    }
  };

  const openEditAd = (ad: ClassifiedAd) => {
    setEditingAd(ad);
    setAdTitle(ad.title);
    setAdPriceBdt(String(Math.round(ad.pricePaisa / 100)));
    setAdCondition(ad.condition);
    setAdDesc(ad.description);
    setAdImages(ad.images || []);
  };

  const saveEditAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAd || !adTitle.trim()) return;
    const pricePaisa = Math.max(0, Math.round(Number(adPriceBdt || 0) * 100));
    await updateClassifiedAd(editingAd.id, {
      title: adTitle.trim(),
      pricePaisa,
      condition: adCondition,
      description: adDesc,
      images: adImages.length > 0 ? adImages : editingAd.images
    });
    setEditingAd(null);
  };

  const openEditRental = (r: RentalListing) => {
    setEditingRental(r);
    setRentTitle(r.title);
    setRentBdt(String(Math.round(r.rentAmountPaisa / 100)));
    setRentBasis(r.rentBasis);
    setRentTerm(r.pricingTerm);
    setRentAdvanceNote(r.advanceNote || '');
    setRentDesc(r.description);
    setRentImages(r.images || []);
  };

  const saveEditRental = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRental || !rentTitle.trim()) return;
    const rentAmountPaisa = Math.max(0, Math.round(Number(rentBdt || 0) * 100));
    await updateRentalAd(editingRental.id, {
      title: rentTitle.trim(),
      rentAmountPaisa,
      rentBasis,
      pricingTerm: rentTerm,
      advanceNote: rentAdvanceNote,
      description: rentDesc,
      images: rentImages.length > 0 ? rentImages : editingRental.images
    });
    setEditingRental(null);
  };

  const openEditLf = (item: LostFoundAnnouncement) => {
    setEditingLf(item);
    setLfTitle(item.title);
    setLfLandmark(item.areaLandmark);
    setLfDesc(item.description);
    setLfImages(item.images || []);
  };

  const saveEditLf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLf || !lfTitle.trim()) return;
    await updateLostFound(editingLf.id, {
      title: lfTitle.trim(),
      areaLandmark: lfLandmark.trim() || editingLf.areaLandmark,
      description: lfDesc,
      images: lfImages.length > 0 ? lfImages : editingLf.images,
      ...(editingLf.status === 'needs_info' ? { status: 'pending' } : {})
    });
    setEditingLf(null);
  };

  const userAdBookings = adBookings.filter(b => b.advertiserId === currentUser.id);
  const userWithdrawals = withdrawals.filter(w => w.userId === currentUser.id);

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !bizAddress.trim() || !bizPhone.trim() || !bizDesc.trim()) return;
    setBizSaving(true);
    setBizNotice(null);
    const payload = {
      businessName: bizName.trim(),
      category: bizCategory.trim(),
      division: bizDivision,
      district: bizDistrict,
      address: bizAddress.trim(),
      phone: bizPhone.trim(),
      whatsapp: bizWhatsapp.trim() || bizPhone.trim(),
      email: bizEmail.trim() || currentUser.email,
      website: bizWebsite.trim() || undefined,
      description: bizDesc.trim(),
      logoUrl: bizLogoImages[0] || undefined,
      establishedYear: Number(bizEstYear) || new Date().getFullYear()
    };

    if (existingBusiness) {
      const res = await updateDirectoryBusiness(existingBusiness.id, payload);
      setBizNotice(
        res.success
          ? { type: 'ok', text: 'আপনার ব্যবসা প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।' }
          : { type: 'err', text: res.error || 'ব্যবসা প্রোফাইল আপডেট করা যায়নি।' }
      );
    } else {
      const res = await createDirectoryBusiness({
        ...payload,
        ownerUid: currentUser.id,
        rating: 5,
        reviewsCount: 0,
        createdAt: new Date().toISOString()
      });
      setBizNotice(
        res.success
          ? { type: 'ok', text: 'আপনার ব্যবসা ডিরেক্টরিতে যুক্ত হয়েছে! অ্যাডমিন যাচাইয়ের পর ভেরিফাইড ব্যাজ প্রদর্শিত হবে।' }
          : { type: 'err', text: res.error || 'ব্যবসা যুক্ত করা যায়নি।' }
      );
    }
    setBizSaving(false);
  };

  const SIDEBAR_ITEMS = [
    { id: 'vault', label: `ডাউনলোড ভল্ট (${allDownloads.length})`, icon: Download },
    { id: 'ads', label: `আমার বিজ্ঞাপন (${userAds.length})`, icon: Megaphone },
    { id: 'rentals', label: `আমার ভাড়ার বিজ্ঞাপন (${userRentals.length})`, icon: Building2 },
    { id: 'lost_found', label: `হারানো ও প্রাপ্তি (${userLostFound.length})`, icon: SearchCheck },
    { id: 'saved', label: `সংরক্ষিত তালিকা (${savedListings.length})`, icon: Bookmark },
    { id: 'price_alerts', label: `প্রাইস অ্যালার্ট (${priceAlerts.length})`, icon: BellRing },
    { id: 'inquiries', label: `অনুসন্ধান ও মেসেজ (${userInquiries.length + userRentalInquiries.length})`, icon: MessageSquare },
    { id: 'business', label: 'আমার ব্যবসা প্রোফাইল', icon: Store },
    { id: 'profile', label: 'অ্যাকাউন্ট তথ্য', icon: UserIcon }
  ] as const;

  return (
    <div className="py-8 space-y-6">
      {/* User Greeting Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            গ্রাহক অ্যাকাউন্ট ও ডাউনলোড ভল্ট
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            স্বাগতম, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 font-mono">
            {currentUser.phone} · {currentUser.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('marketplace')}
          className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-700 shadow-sm transition-colors shrink-0 whitespace-nowrap"
        >
          <ShoppingBag className="h-4 w-4" /> মার্কেটপ্লেস ব্রাউজ করুন
        </button>
      </div>

      {/* Left Vertical Sidebar + Content */}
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

        <div className="flex-1 min-w-0 w-full">
          {activeTab === 'vault' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5 text-blue-700" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      অনুমোদিত ডিজিটাল ডাউনলোড ভল্ট ({allDownloads.length}টি)
                    </h2>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সুরক্ষিত সাইন করা ডাউনলোড লিংক, ৩০ দিনের ভ্যালিডিটি টোকেনসহ সংরক্ষিত।
                  </p>
                </div>

                <span className="flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                  <ShieldCheck className="h-4 w-4" /> ১০০% স্ক্যানকৃত নিরাপদ ফাইল
                </span>
              </div>

              {allDownloads.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <Download className="mx-auto h-12 w-12 text-slate-400" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    আপনার ডাউনলোড ভল্ট বর্তমানে খালি
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 max-w-sm mx-auto">
                    আপনার ক্রয়কৃত যেকোনো সফটওয়্যার, টেমপ্লেট বা ই-বুক এখানে তাৎক্ষণিকভাবে সিকিউর ডাউনলোড লিংক আকারে যুক্ত হবে।
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentView('marketplace')}
                    className="mt-2 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    ডিজিটাল মার্কেটপ্লেস দেখুন
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {allDownloads.map((dl, i) => (
                    <div
                      key={`${dl.productId}-${i}`}
                      className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400 shrink-0">
                          <FileCode className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {dl.product?.title || 'ডিজিটাল পণ্য'}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-mono mt-0.5">
                            <span>টোকেন: {dl.token.slice(0, 14)}...</span>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" /> মেয়াদ ৩০ দিন
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {dl.isVerified ? (
                          <>
                            <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                              যাচাইকৃত
                            </span>
                            <span className="text-xs text-slate-700 dark:text-slate-300 font-mono mr-1">
                              সীমা: {dl.maxDownloads} বার
                            </span>
                            <button
                              type="button"
                              disabled={downloadingVaultKey !== null}
                              onClick={() => handleVaultDownload(dl, 'receipt')}
                              className="flex items-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 transition-colors whitespace-nowrap dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>{downloadingVaultKey === `${dl.productId}-receipt` ? 'ডাউনলোড হচ্ছে...' : 'রসিদ ডাউনলোড করুন'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={downloadingVaultKey !== null}
                              onClick={() => handleVaultDownload(dl, 'license')}
                              className="flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                            >
                              <Download className="h-4 w-4" />
                              <span>{downloadingVaultKey === `${dl.productId}-license` ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
                            </button>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                            <Lock className="h-3.5 w-3.5" />
                            {dl.paymentStatus === 'rejected'
                              ? 'পেমেন্ট বাতিল হয়েছে'
                              : dl.paymentStatus === 'refunded'
                              ? 'অর্ডার রিফান্ডকৃত'
                              : 'পেমেন্ট যাচাই অপেক্ষমান (ডাউনলোড লক)'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Order History & Refund Requests */}
              {userOrders.length > 0 && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <RefreshCw className="h-4 w-4 text-orange-600" /> অর্ডার ইতিহাস ও রিফান্ড আবেদন ({userOrders.length}টি)
                  </h3>
                  <div className="space-y-2.5">
                    {userOrders.map(order => {
                      const existingRefund = refundRequests.find(
                        r => r.referenceType === 'order' && r.referenceId === order.id
                      );
                      const isVerifiedOrder =
                        order.paymentStatus === 'verified' || order.paymentStatus === 'successful';
                      return (
                        <div
                          key={order.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                                #{order.orderNumber}
                              </span>
                              <span className="mx-2 text-slate-400">·</span>
                              <span className="font-bold text-orange-600 tabular-nums">
                                ৳{(order.totalAmountPaisa / 100).toLocaleString()}
                              </span>
                              <span className="mx-2 text-slate-400">·</span>
                              <span className="font-mono uppercase text-slate-700 dark:text-slate-300">
                                {order.paymentMethod} ({order.transactionReference})
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                                  order.paymentStatus === 'verified' || order.paymentStatus === 'successful'
                                    ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                                    : order.paymentStatus === 'rejected'
                                    ? 'bg-red-100 text-red-900'
                                    : order.paymentStatus === 'refunded'
                                    ? 'bg-purple-100 text-purple-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {order.paymentStatus === 'verified' || order.paymentStatus === 'successful'
                                  ? 'যাচাইকৃত'
                                  : order.paymentStatus === 'rejected'
                                  ? 'বাতিল'
                                  : order.paymentStatus === 'refunded'
                                  ? 'রিফান্ড সম্পন্ন'
                                  : 'যাচাই অপেক্ষমান'}
                              </span>

                              {existingRefund ? (
                                <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                  রিফান্ড স্ট্যাটাস:{' '}
                                  {existingRefund.status === 'approved'
                                    ? 'অনুমোদিত'
                                    : existingRefund.status === 'rejected'
                                    ? 'প্রত্যাখ্যাত'
                                    : 'রিফান্ড পর্যালোচনাধীন'}
                                </span>
                              ) : (
                                isVerifiedOrder && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRefundOrderId(refundOrderId === order.id ? null : order.id);
                                      setRefundReason('');
                                    }}
                                    className="rounded-lg border border-orange-300 px-2.5 py-1 text-[11px] font-bold text-orange-700 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400"
                                  >
                                    রিফান্ড আবেদন
                                  </button>
                                )
                              )}
                            </div>
                          </div>

                          {refundOrderId === order.id && (
                            <form
                              onSubmit={async e => {
                                e.preventDefault();
                                if (!refundReason.trim()) return;
                                setRefundSubmitting(true);
                                const res = await submitRefundRequest('order', order.id, refundReason.trim());
                                setRefundSubmitting(false);
                                if (res.success) {
                                  setRefundOrderId(null);
                                  setRefundReason('');
                                }
                              }}
                              className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
                            >
                              <input
                                type="text"
                                required
                                value={refundReason}
                                onChange={e => setRefundReason(e.target.value)}
                                placeholder="রিফান্ড আবেদনের কারণ লিখুন (যেমন: ডাবল পেমেন্ট / ভুল প্যাকেজ)..."
                                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                              <button
                                type="submit"
                                disabled={refundSubmitting}
                                className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-60 shrink-0"
                              >
                                {refundSubmitting ? 'পাঠানো হচ্ছে...' : 'জমা দিন'}
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  আপনার পোস্টকৃত বিজ্ঞাপনসমূহ ({userAds.length}টি)
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'ALL' as const, label: 'সব' },
                    { id: 'NEW_PRODUCT' as const, label: 'নতুন পণ্য' },
                    { id: 'USED_PRODUCT' as const, label: 'ব্যবহৃত পণ্য' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdTypeFilter(tab.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        adTypeFilter === tab.id
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredUserAds.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                  এই তালিকায় আপনার কোনো ক্লাসিফায়েড বিজ্ঞাপন নেই। গাড়ি, ফ্ল্যাট, জমি বা ল্যাপটপের বিজ্ঞাপন দিতে উপরের &quot;ফ্রি বিজ্ঞাপন দিন&quot; বাটনে ক্লিক করুন।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUserAds.map(ad => {
                    const delKey = `ad_${ad.id}`;
                    return (
                      <div key={ad.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveMediaUrl(ad.images?.[0])}
                            alt={ad.title}
                            width={64}
                            height={52}
                            loading="eager"
                            onError={handleMediaError}
                            className="h-13 w-16 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                              {ad.isSold && (
                                <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                                  বিক্রি সম্পন্ন
                                </span>
                              )}
                              <span
                                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                                  ad.status === 'approved' ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {ad.status === 'approved' ? 'অনুমোদিত' : 'রিভিউ চলছে'}
                              </span>
                            </div>
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{ad.title}</h4>
                            <p className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                              ৳{(ad.pricePaisa / 100).toLocaleString()} · {ad.district}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleClassifiedSold(ad.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap ${
                              ad.isSold
                                ? 'bg-slate-800 text-white'
                                : 'border border-amber-500 text-amber-800 hover:bg-amber-50 dark:text-amber-300'
                            }`}
                          >
                            <Tag className="h-3.5 w-3.5" />
                            <span>{ad.isSold ? 'পুনরায় বিক্রয়যোগ্য করুন' : 'বিক্রি সম্পন্ন'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleClassifiedPublish(ad.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                              ad.isPublished !== false
                                ? 'bg-blue-700 text-white'
                                : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {ad.isPublished !== false ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                            <span>{ad.isPublished !== false ? 'চালু (ON)' : 'বন্ধ (OFF)'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditAd(ad)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" /> এডিট
                          </button>

                          {confirmDeleteKey === delKey ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteClassifiedAd(ad.id);
                                  setConfirmDeleteKey(null);
                                }}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white whitespace-nowrap"
                              >
                                নিশ্চিত মুছুন
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              title="মুছে ফেলুন"
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rentals' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  আমার ভাড়ার বিজ্ঞাপনসমূহ ({userRentals.length}টি) — সম্পাদনা ও প্রকাশ নিয়ন্ত্রণ
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('rentals')}
                  className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 whitespace-nowrap"
                >
                  ভাড়া মার্কেটপ্লেস দেখুন →
                </button>
              </div>

              {userRentals.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                  আপনি এখনও কোনো ভাড়ার বিজ্ঞাপন দেননি। রুম, বাড়ি, ফ্ল্যাট, গাড়ি বা ওয়েবসাইট ভাড়ার বিজ্ঞাপন দিন।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {userRentals.map(r => {
                    const delKey = `rent_${r.id}`;
                    return (
                      <div key={r.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveMediaUrl(r.images?.[0])}
                            alt={r.title}
                            width={64}
                            height={52}
                            loading="eager"
                            onError={handleMediaError}
                            className="h-13 w-16 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{r.title}</h4>
                            <p className="text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                              ৳{(r.rentAmountPaisa / 100).toLocaleString()} · {r.subTypeLabel} · {r.district}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleRentalPublish(r.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap ${
                              r.isPublished
                                ? 'bg-blue-700 text-white'
                                : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {r.isPublished ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                            <span>{r.isPublished ? 'প্রকাশ চালু (ON)' : 'হাইড / বন্ধ (OFF)'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditRental(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" /> এডিট
                          </button>

                          {confirmDeleteKey === delKey ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteRentalAd(r.id);
                                  setConfirmDeleteKey(null);
                                }}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white whitespace-nowrap"
                              >
                                নিশ্চিত মুছুন
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              title="মুছে ফেলুন"
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'lost_found' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    আমার হারানো ও প্রাপ্তি বিজ্ঞপ্তিসমূহ ({userLostFound.length}টি)
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    মালিকের কাছে হস্তান্তর বা উদ্ধার সম্পন্ন হলে বাটনে ক্লিক করুন — তখন এটি সক্রিয় তালিকা থেকে সরে যাবে।
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all' as const, label: 'সব' },
                    { id: 'lost' as const, label: 'হারানো' },
                    { id: 'found' as const, label: 'পাওয়া গেছে' },
                    { id: 'recovered' as const, label: 'উদ্ধার সম্পন্ন' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLfTypeFilter(tab.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        lfTypeFilter === tab.id
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCurrentView('lost_found')}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 whitespace-nowrap"
                  >
                    পাতা দেখুন →
                  </button>
                </div>
              </div>

              {filteredUserLf.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-8 text-center">
                  আপনার নির্বাচিত তালিকায় কোনো হারানো বা প্রাপ্তি বিজ্ঞপ্তি নেই।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUserLf.map(item => {
                    const delKey = `lf_${item.id}`;
                    const lastLog = item.approvalHistory?.[item.approvalHistory.length - 1];
                    return (
                      <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveMediaUrl(item.images?.[0])}
                            alt={item.title}
                            width={64}
                            height={52}
                            loading="eager"
                            onError={handleMediaError}
                            className="h-13 w-16 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`rounded px-2 py-0.5 text-xs font-bold ${item.reportType === 'lost' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                {item.reportType === 'lost' ? 'হারানো' : 'পাওয়া গেছে'}
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-xs font-bold ${
                                  item.status === 'needs_info'
                                    ? 'bg-orange-100 text-orange-900'
                                    : item.status === 'rejected'
                                    ? 'bg-red-100 text-red-900'
                                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {item.status === 'published' || item.status === 'approved'
                                  ? 'প্রকাশিত'
                                  : item.status === 'recovery_completed' || item.status === 'returned_to_owner'
                                  ? 'উদ্ধার সম্পন্ন (আর্কাইভ)'
                                  : item.status === 'needs_info'
                                  ? 'তথ্য সংযোজন প্রয়োজন'
                                  : item.status === 'closed'
                                  ? 'বন্ধ (Closed)'
                                  : item.status === 'rejected'
                                  ? 'বাতিল'
                                  : 'অপেক্ষমান (Pending)'}
                              </span>
                            </div>
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mt-1 truncate">{item.title}</h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {item.areaLandmark}, {item.district}
                            </p>
                            {item.status === 'needs_info' && lastLog?.note && (
                              <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">
                                মডারেশন নোট: {lastLog.note}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditLf(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5" /> এডিট
                          </button>

                          {item.status !== 'recovery_completed' && item.status !== 'returned_to_owner' && item.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => markLostFoundRecovered(item.id, 'পোস্টদাতা কর্তৃক উদ্ধার সম্পন্ন হিসেবে চিহ্নিত')}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 whitespace-nowrap"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>উদ্ধার সম্পন্ন</span>
                            </button>
                          )}

                          {confirmDeleteKey === delKey ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteLostFound(item.id);
                                  setConfirmDeleteKey(null);
                                }}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white whitespace-nowrap"
                              >
                                নিশ্চিত মুছুন
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              title="মুছে ফেলুন"
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                আপনার সংরক্ষিত তালিকা / বুকমার্ক ({savedListings.length}টি)
              </h2>

              {savedListings.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-8 text-center">
                  এখনও কোনো পণ্য বা ভাড়ার বিজ্ঞাপন সেভ করা হয়নি।
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {savedListings.map(item => (
                    <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {item.listingType === 'RENTAL'
                            ? 'ভাড়া'
                            : item.listingType === 'USED_PRODUCT'
                            ? 'ব্যবহৃত পণ্য'
                            : item.listingType === 'LOST_FOUND'
                            ? 'হারানো ও প্রাপ্তি'
                            : 'মার্কেটপ্লেস'}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">{item.listingTitle}</h4>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.listingType === 'RENTAL') {
                              const found = rentals.find(r => r.id === item.listingId);
                              openListing('rentals', found?.slug || item.listingId);
                            } else if (item.listingType === 'LOST_FOUND') {
                              const found = lostFoundAnnouncements.find(l => l.id === item.listingId);
                              openListing('lost_found', found?.slug || item.listingId);
                            } else if (item.listingType === 'DIGITAL') {
                              setCurrentView('marketplace');
                            } else {
                              const found = classifiedAds.find(a => a.id === item.listingId);
                              openListing(
                                'classifieds',
                                found?.slug || item.listingId,
                                item.listingType === 'NEW_PRODUCT' ? 'NEW_PRODUCT' : 'USED_PRODUCT'
                              );
                            }
                          }}
                          className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 whitespace-nowrap"
                        >
                          দেখুন →
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveListing(item.listingType, item.listingId, item.listingTitle)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                          title="তালিকা থেকে সরান"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'price_alerts' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <BellRing className="h-5 w-5 text-amber-600" />
                    <span>আমার অ্যাড প্রাইস অ্যালার্টসমূহ ({priceAlerts.length}টি)</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    দাম কমলেই সাথে সাথে অ্যালার্ট ও নোটিফিকেশন পাবেন।
                  </p>
                </div>
              </div>

              {priceAlerts.length === 0 ? (
                <div className="py-10 text-center space-y-2.5">
                  <Bell className="mx-auto h-10 w-10 text-slate-400" />
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    এখনও কোনো পণ্যে প্রাইস অ্যালার্ট সেট করা হয়নি।
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentView('classifieds', { subFilter: 'USED_PRODUCT' })}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    বিজ্ঞাপন দেখুন
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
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
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={resolveMediaUrl(alert.imageUrl)}
                            alt={alert.listingTitle}
                            onError={handleMediaError}
                            className="h-12 w-14 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                          />
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {alert.isTriggered ? (
                                <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                  <TrendingDown className="h-3 w-3" /> দাম কমেছে!
                                </span>
                              ) : (
                                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                                  সক্রিয় পর্যবেক্ষণ
                                </span>
                              )}
                              <span className="text-[11px] text-slate-500">
                                {alert.listingType === 'DIGITAL' ? 'মার্কেটপ্লেস' : 'বিজ্ঞাপন'}
                              </span>
                            </div>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              {alert.listingTitle}
                            </h4>
                            <p className="text-xs tabular-nums text-slate-700 dark:text-slate-300">
                              বর্তমান: <strong className="text-orange-600">৳{Math.round(livePricePaisa / 100).toLocaleString()}</strong>
                              {' · '}
                              টার্গেট:{' '}
                              <strong className="text-blue-700 dark:text-blue-400">
                                {alert.alertMode === 'any_drop'
                                  ? `< ৳${Math.round(alert.initialPricePaisa / 100).toLocaleString()}`
                                  : `৳${Math.round(alert.targetPricePaisa / 100).toLocaleString()}`}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (alert.listingType === 'DIGITAL') {
                                setSelectedProductId(alert.listingId);
                              } else {
                                openListing('classifieds', alert.listingSlug || alert.listingId, alert.listingType);
                              }
                            }}
                            className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                          >
                            দেখুন →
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
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                          >
                            এডিট
                          </button>
                          {alert.isTriggered && (
                            <button
                              type="button"
                              onClick={() => dismissTriggeredAlert(alert.id)}
                              className="rounded-lg border border-emerald-300 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300"
                            >
                              পঠিত
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removePriceAlert(alert.id)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  আপনার অনুসন্ধান, ক্রেতা ও ভাড়া সংক্রান্ত বার্তা ({userInquiries.length + userRentalInquiries.length}টি)
                </h2>
              </div>

              {userInquiries.length === 0 && userRentalInquiries.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                  কোনো অনুসন্ধান মেসেজ পাওয়া যায়নি।
                </p>
              ) : (
                <div className="space-y-5">
                  {userInquiries.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-400">
                        পণ্য ক্রয়-বিক্রয় অনুসন্ধান ({userInquiries.length})
                      </h3>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {userInquiries.map(inq => (
                          <div key={inq.id} className="py-3 space-y-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{inq.adTitle}</p>
                            <p className="text-xs text-slate-700 dark:text-slate-300">{inq.message}</p>
                            <p className="text-xs font-mono text-blue-700 dark:text-blue-400">
                              ক্রেতা: {inq.buyerName} ({inq.buyerPhone})
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {userRentalInquiries.length > 0 && (
                    <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                        ভাড়া ও অগ্রিম আলোচনা ({userRentalInquiries.length})
                      </h3>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {userRentalInquiries.map(rinq => (
                          <div key={rinq.id} className="py-3 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white">{rinq.rentalTitle}</p>
                              {typeof rinq.proposedRentPaisa === 'number' && (
                                <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                                  প্রস্তাবিত ভাড়া: ৳{(rinq.proposedRentPaisa / 100).toLocaleString()}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300">{rinq.message}</p>
                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                              শর্ত: {rinq.advanceAgreement}
                            </p>
                            <p className="text-xs font-mono text-blue-700 dark:text-blue-400">
                              ভাড়াগ্রহীতা: {rinq.seekerName} ({rinq.seekerPhone}) · {rinq.seekerDistrict}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'business' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Store className="h-5 w-5 text-blue-700" /> আমার ব্যবসা ডিরেক্টরি প্রোফাইল
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                      আপনার দোকান, এজেন্সি বা প্রতিষ্ঠানের তথ্য এতটুকু (Etotuku) বিজনেস ডিরেক্টরিতে যুক্ত বা আপডেট করুন।
                    </p>
                  </div>
                  {existingBusiness && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                          existingBusiness.isVerified
                            ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {existingBusiness.isVerified ? '✓ যাচাইকৃত ব্যবসা' : 'যাচাইয়ের অপেক্ষায়'}
                      </span>
                      {existingBusiness.isPremium && (
                        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-900">
                          প্রিমিয়াম
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {bizNotice && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs font-bold ${
                      bizNotice.type === 'ok'
                        ? 'bg-blue-50 text-blue-900 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-800'
                        : 'bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-800'
                    }`}
                  >
                    {bizNotice.text}
                  </div>
                )}

                <form onSubmit={handleSaveBusiness} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">প্রতিষ্ঠানের নাম *</label>
                      <input
                        type="text"
                        required
                        value={bizName}
                        onChange={e => setBizName(e.target.value)}
                        placeholder="যেমন: পদ্মা ডিজিটাল সলিউশনস"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">ব্যবসার ধরন / ক্যাটাগরি *</label>
                      <select
                        value={bizCategory}
                        onChange={e => setBizCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="ইলেকট্রনিক্স ও আইটি">ইলেকট্রনিক্স ও আইটি</option>
                        <option value="সফটওয়্যার ও এজেন্সি">সফটওয়্যার ও এজেন্সি</option>
                        <option value="রিটেইল ও সুপারশপ">রিটেইল ও সুপারশপ</option>
                        <option value="লজিস্টিকস ও কুরিয়ার">লজিস্টিকস ও কুরিয়ার</option>
                        <option value="রেন্টাল ও প্রোপার্টি সার্ভিস">রেন্টাল ও প্রোপার্টি সার্ভিস</option>
                        <option value="ফ্যাশন ও লাইফস্টাইল">ফ্যাশন ও লাইফস্টাইল</option>
                        <option value="স্বাস্থ্যসেবা ও ফার্মেসি">স্বাস্থ্যসেবা ও ফার্মেসি</option>
                        <option value="অন্যান্য সেবা">অন্যান্য সেবা</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">বিভাগ *</label>
                      <select
                        value={bizDivision}
                        onChange={e => {
                          const div = e.target.value;
                          setBizDivision(div);
                          const firstDist = Object.keys(BANGLADESH_GEO[div] || {})[0] || '';
                          setBizDistrict(firstDist);
                        }}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        {divisionKeys.map(div => (
                          <option key={div} value={div}>
                            {div}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">জেলা *</label>
                      <select
                        value={bizDistrict}
                        onChange={e => setBizDistrict(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        {Object.keys(BANGLADESH_GEO[bizDivision] || {}).map(dist => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">পূর্ণাঙ্গ ঠিকানা *</label>
                      <input
                        type="text"
                        required
                        value={bizAddress}
                        onChange={e => setBizAddress(e.target.value)}
                        placeholder="বাড়ি/মার্কেট, রোড নম্বর, এলাকা..."
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">ফোন নম্বর *</label>
                      <input
                        type="text"
                        required
                        value={bizPhone}
                        onChange={e => setBizPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">হোয়াটসঅ্যাপ নম্বর</label>
                      <input
                        type="text"
                        value={bizWhatsapp}
                        onChange={e => setBizWhatsapp(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">ইমেইল</label>
                      <input
                        type="email"
                        value={bizEmail}
                        onChange={e => setBizEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">ওয়েবসাইট ও স্থাপিত সাল</label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={bizWebsite}
                          onChange={e => setBizWebsite(e.target.value)}
                          placeholder="https://..."
                          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                        <input
                          type="number"
                          min="1950"
                          max={new Date().getFullYear()}
                          value={bizEstYear}
                          onChange={e => setBizEstYear(e.target.value)}
                          className="w-24 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-bold text-slate-800 dark:text-slate-200">প্রতিষ্ঠান সম্পর্কে বিবরণ *</label>
                      <textarea
                        rows={3}
                        required
                        value={bizDesc}
                        onChange={e => setBizDesc(e.target.value)}
                        placeholder="আপনার প্রতিষ্ঠানের প্রধান পণ্য ও সেবাসমূহের সংক্ষিপ্ত বিবরণ লিখুন..."
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>

                  <MultiImageUploader
                    images={bizLogoImages}
                    onChange={setBizLogoImages}
                    maxImages={1}
                    idToken={idToken}
                    entityType="directory"
                    label="ব্যবসার লোগো বা প্রোফাইল ছবি"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setCurrentView('directory')}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                    >
                      পাবলিক ডিরেক্টরি দেখুন →
                    </button>
                    <button
                      type="submit"
                      disabled={bizSaving}
                      className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 disabled:opacity-60"
                    >
                      {bizSaving
                        ? 'সংরক্ষণ হচ্ছে...'
                        : existingBusiness
                        ? 'ব্যবসা প্রোফাইল আপডেট করুন'
                        : 'ব্যবসা ডিরেক্টরিতে যুক্ত করুন'}
                    </button>
                  </div>
                </form>
              </div>

              {/* User's Paid Ad Bookings Overview */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    আমার পেইড বিজ্ঞাপন ক্যাম্পেইন ({userAdBookings.length}টি)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentView('advertise')}
                    className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    নতুন বিজ্ঞাপন বুক করুন →
                  </button>
                </div>
                {userAdBookings.length === 0 ? (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    আপনার কোনো পেইড ব্যানার ক্যাম্পেইন নেই। ব্যবসায়িক প্রসারের জন্য স্লট বুক করতে পারেন।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {userAdBookings.map(b => (
                      <div key={b.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{b.placementName} ({b.bookingCode})</p>
                          <p className="font-mono text-slate-600 dark:text-slate-400">
                            {b.startDate} ~ {b.endDate} · ৳{(b.totalPricePaisa / 100).toLocaleString()}
                          </p>
                        </div>
                        <span className="rounded bg-slate-100 px-2.5 py-0.5 font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {b.status === 'active'
                            ? 'সক্রিয়'
                            : b.status === 'rejected'
                            ? 'বাতিল'
                            : b.status === 'awaiting_payment'
                            ? 'পেমেন্ট যাচাই অপেক্ষমান'
                            : 'পর্যালোচনাধীন'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                অ্যাকাউন্ট প্রোফাইল ও নিরাপত্তা
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">নাম</span>
                  <p className="font-bold text-slate-900 dark:text-white mt-0.5">{currentUser.name}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">মোবাইল নম্বর</span>
                  <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">{currentUser.phone}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">ইমেইল এড্রেস</span>
                  <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">{currentUser.email}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">রেফারেল কোড</span>
                  <p className="font-mono font-bold text-blue-700 dark:text-blue-400 mt-0.5">{currentUser.referralCode}</p>
                </div>
              </div>

              {userWithdrawals.length > 0 && (
                <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    সাম্প্রতিক উত্তোলন অনুরোধসমূহ ({userWithdrawals.length}টি)
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {userWithdrawals.map(w => (
                      <div key={w.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          ৳{(w.amountPaisa / 100).toLocaleString()} · {w.paymentMethod.toUpperCase()} ({w.accountDetails})
                        </span>
                        <span className="rounded bg-slate-100 px-2.5 py-0.5 font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {w.status === 'approved' ? 'পরিশোধিত' : w.status === 'rejected' ? 'প্রত্যাখ্যাত' : 'অপেক্ষমান'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Roles & Portal Capability Requests */}
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-blue-700" /> অ্যাক্টিভ রোল ও পোর্টাল সক্ষমতা অনুমোদন
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([currentUser.role, ...(currentUser.roles || [])])).map(r => (
                    <span
                      key={r}
                      className="rounded-lg bg-blue-100 px-2.5 py-1 font-mono text-xs font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300"
                    >
                      {r.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>

                <input
                  type="text"
                  value={capNote}
                  onChange={e => setCapNote(e.target.value)}
                  placeholder="সক্ষমতা আবেদনের সাথে সংক্ষিপ্ত নোট দিন (ঐচ্ছিক)..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {(
                    [
                      { role: 'approved_vendor', label: 'ভেন্ডর (Vendor)' },
                      { role: 'reseller', label: 'রিসেলার (Reseller)' },
                      { role: 'advertiser', label: 'বিজ্ঞাপনদাতা (Advertiser)' },
                      { role: 'affiliate_marketer', label: 'অ্যাফিলিয়েট (Affiliate)' }
                    ] as const
                  ).map(item => {
                    const userAllRoles = [currentUser.role, ...(currentUser.roles || [])];
                    const hasRole = userAllRoles.includes(item.role);
                    const pendingReq = userRoleAssignments.find(
                      a => a.uid === currentUser.id && a.role === item.role && a.status === 'pending'
                    );
                    return (
                      <div
                        key={item.role}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                      >
                        <span className="font-bold text-slate-900 dark:text-white">{item.label}</span>
                        {hasRole ? (
                          <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                            সক্রিয়
                          </span>
                        ) : pendingReq ? (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                            অপেক্ষমান
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={capApplying !== null}
                            onClick={async () => {
                              setCapApplying(item.role);
                              await applyForCapability(item.role, capNote);
                              setCapApplying(null);
                            }}
                            className="rounded-lg bg-blue-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                          >
                            {capApplying === item.role ? 'অপেক্ষা...' : 'আবেদন করুন'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('change_password');
                  setIsAuthModalOpen(true);
                }}
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 dark:bg-blue-700"
              >
                পাসওয়ার্ড পরিবর্তন করুন
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Classified Ad Modal */}
      <ResponsiveModal
        isOpen={Boolean(editingAd)}
        onClose={() => setEditingAd(null)}
        maxWidthClass="max-w-xl"
        title="বিজ্ঞাপন সম্পাদনা করুন"
      >
        {editingAd && (
          <form onSubmit={saveEditAd} className="space-y-4">

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">শিরোনাম *</label>
              <input
                type="text"
                required
                value={adTitle}
                onChange={e => setAdTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">মূল্য (৳) *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={adPriceBdt}
                  onChange={e => setAdPriceBdt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">পণ্যের অবস্থা</label>
                <select
                  value={adCondition}
                  onChange={e => setAdCondition(e.target.value as ClassifiedCondition)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="new">একদম নতুন</option>
                  <option value="like_new">নতুনের মতো</option>
                  <option value="excellent">খুব ভালো</option>
                  <option value="good">ভালো</option>
                  <option value="fair">মোটামুটি</option>
                  <option value="reconditioned">রিকন্ডিশন্ড</option>
                  <option value="used">ব্যবহৃত</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিবরণ *</label>
              <textarea
                rows={3}
                required
                value={adDesc}
                onChange={e => setAdDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <MultiImageUploader
              images={adImages}
              onChange={setAdImages}
              idToken={idToken}
              entityType="classified"
              label="বিজ্ঞাপনের ছবি সম্পাদনা / প্রতিস্থাপন করুন"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAd(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                পরিবর্তন সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}
      </ResponsiveModal>

      {/* Edit Rental Modal */}
      <ResponsiveModal
        isOpen={Boolean(editingRental)}
        onClose={() => setEditingRental(null)}
        maxWidthClass="max-w-xl"
        title="ভাড়ার বিজ্ঞাপন সম্পাদনা করুন"
      >
        {editingRental && (
          <form onSubmit={saveEditRental} className="space-y-4">

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">শিরোনাম *</label>
              <input
                type="text"
                required
                value={rentTitle}
                onChange={e => setRentTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ভাড়া (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={rentBdt}
                  onChange={e => setRentBdt(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ভাড়ার মেয়াদ</label>
                <select
                  value={rentBasis}
                  onChange={e => setRentBasis(e.target.value as RentBasis)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="hourly">প্রতি ঘণ্টা</option>
                  <option value="daily">দৈনিক</option>
                  <option value="weekly">সাপ্তাহিক</option>
                  <option value="monthly">মাসিক</option>
                  <option value="yearly">বাৎসরিক</option>
                  <option value="event">ইভেন্ট</option>
                  <option value="seasonal">সিজনাল</option>
                  <option value="custom">কাস্টম</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">মূল্য শর্ত</label>
                <select
                  value={rentTerm}
                  onChange={e => setRentTerm(e.target.value as RentPricingTerm)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="fixed">ফিক্সড</option>
                  <option value="negotiable">আলোচনা সাপেক্ষে</option>
                  <option value="expected_price">প্রত্যাশিত মূল্য</option>
                  <option value="contact_for_price">যোগাযোগ সাপেক্ষে</option>
                  <option value="free">বিনামূল্যে</option>
                  <option value="no_advance">অগ্রিম ছাড়া</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">অগ্রিম / ডিপোজিট নোট</label>
              <input
                type="text"
                value={rentAdvanceNote}
                onChange={e => setRentAdvanceNote(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিস্তারিত বিবরণ *</label>
              <textarea
                rows={3}
                required
                value={rentDesc}
                onChange={e => setRentDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <MultiImageUploader
              images={rentImages}
              onChange={setRentImages}
              idToken={idToken}
              entityType="rental"
              label="ভাড়ার ছবি সম্পাদনা / প্রতিস্থাপন করুন"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingRental(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                পরিবর্তন সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}
      </ResponsiveModal>

      {/* Edit Lost & Found Modal */}
      <ResponsiveModal
        isOpen={Boolean(editingLf)}
        onClose={() => setEditingLf(null)}
        maxWidthClass="max-w-xl"
        title="হারানো / প্রাপ্তি বিজ্ঞপ্তি সম্পাদনা করুন"
      >
        {editingLf && (
          <form onSubmit={saveEditLf} className="space-y-4">

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">শিরোনাম *</label>
              <input
                type="text"
                required
                value={lfTitle}
                onChange={e => setLfTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">স্থান / ল্যান্ডমার্ক *</label>
              <input
                type="text"
                required
                value={lfLandmark}
                onChange={e => setLfLandmark(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিস্তারিত বিবরণ *</label>
              <textarea
                rows={3}
                required
                value={lfDesc}
                onChange={e => setLfDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <MultiImageUploader
              images={lfImages}
              onChange={setLfImages}
              idToken={idToken}
              entityType="lost_found"
              label="ছবি সম্পাদনা / প্রতিস্থাপন করুন"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingLf(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-700 px-5 py-2 text-xs font-bold text-white hover:bg-sky-800"
              >
                আপডেট সংরক্ষণ করুন
              </button>
            </div>
          </form>
        )}
      </ResponsiveModal>
    </div>
  );
};
