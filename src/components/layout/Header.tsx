/**
 * @license
 * Etotuku (এতটুকু) — Redesigned Enlarged Top Header, Emergency Broadcast Marquee & Mobile Navigation
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import {
  ShoppingBag,
  PlusCircle,
  Moon,
  Sun,
  LayoutDashboard,
  Store,
  User,
  LogIn,
  LogOut,
  Megaphone,
  Droplets,
  SearchCheck,
  Menu,
  X,
  MoreVertical,
  Lock,
  Building2,
  ShieldCheck,
  Sparkles,
  Tag,
  ShoppingCart,
  GraduationCap,
  Bell,
  BellRing
} from 'lucide-react';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenPostAd: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCart, onOpenPostAd }) => {
  const {
    currentView,
    setCurrentView,
    cart,
    currentUser,
    isStaffMember,
    logout,
    setIsAuthModalOpen,
    setAuthModalMode,
    setIsStaffLoginModalOpen,
    setIsPostRentalModalOpen,
    setIsPostLostFoundModalOpen,
    setActivePolicyModal,
    systemSettings,
    isDarkMode,
    toggleDarkMode,
    priceAlerts,
    setIsPriceAlertsModalOpen
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const cartItemCount = cart.length;
  const triggeredAlertsCount = priceAlerts.filter(a => a.isTriggered).length;
  const activeAlertsCount = priceAlerts.filter(a => a.isActive).length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  // 4 Highlighted Buttons in Menu Bar: নতুন, পুরাতন, ক্রয়, বিক্রয়
  const highlightedHubButtons = [
    {
      id: 'hub_new',
      label: 'নতুন',
      icon: Sparkles,
      activeCls: 'bg-blue-700 text-white shadow-sm ring-2 ring-blue-300 dark:ring-blue-700',
      idleCls:
        'bg-blue-50 text-blue-900 border border-blue-300 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800'
    },
    {
      id: 'hub_used',
      label: 'পুরাতন',
      icon: Tag,
      activeCls: 'bg-orange-600 text-white shadow-sm ring-2 ring-orange-300 dark:ring-orange-700',
      idleCls:
        'bg-orange-50 text-orange-950 border border-orange-300 hover:bg-orange-100 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800'
    },
    {
      id: 'hub_buy',
      label: 'ক্রয়',
      icon: ShoppingCart,
      activeCls: 'bg-sky-700 text-white shadow-sm ring-2 ring-sky-300 dark:ring-sky-700',
      idleCls:
        'bg-sky-50 text-sky-900 border border-sky-300 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800'
    },
    {
      id: 'hub_sell',
      label: 'বিক্রয়',
      icon: Store,
      activeCls: 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-300 dark:ring-amber-700',
      idleCls:
        'bg-amber-50 text-amber-950 border border-amber-300 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
    }
  ];

  const navItems = [
    { id: 'home', label: 'হোম' },
    { id: 'marketplace', label: 'মার্কেটপ্লেস' },
    { id: 'rentals', label: 'ভাড়া হবে' },
    { id: 'lost_found', label: 'হারানো-প্রাপ্তি' },
    { id: 'blood_donors', label: 'রক্তদাতা', isBlood: true },
    { id: 'directory', label: 'ডিরেক্টরি' },
    { id: 'affiliate', label: 'আয় করুন' }
  ];

  const handleNavClick = (id: string) => {
    if (id === 'marketplace') {
      setCurrentView('marketplace', { marketCategory: 'all' });
    } else if (id === 'classifieds') {
      setCurrentView('classifieds', { subFilter: 'all', category: 'all', condition: 'all' });
    } else {
      setCurrentView(id);
    }
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  const handleOpenDashboard = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (currentUser.role === 'master_super_admin') {
      setCurrentView('master_root');
    } else if (isStaffMember) {
      setCurrentView('admin');
    } else if (currentUser.role === 'approved_vendor') {
      setCurrentView('vendor_portal');
    } else if (currentUser.role === 'advertiser') {
      setCurrentView('advertise');
    } else if (currentUser.role === 'affiliate_marketer') {
      setCurrentView('affiliate');
    } else {
      setCurrentView('user_dashboard');
    }
  };

  const handleOpenStaffPortal = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (currentUser && currentUser.role === 'master_super_admin') {
      setCurrentView('master_root');
    } else if (currentUser && isStaffMember) {
      setCurrentView('admin');
    } else {
      setIsStaffLoginModalOpen(true);
    }
  };

  const cleanBroadcastText = (systemSettings.emergencyBroadcast || '')
    .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
    .replace(/akhanei/gi, 'Etotuku')
    .replace(/এখানেই/g, 'এতটুকু')
    .replace(/\s*ইমেইল\s*:?\s*\S+@\S+\.?/gi, '')
    .trim();

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-blue-200/80 bg-white/95 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 transition-colors">
      {/* 1. Right-to-Left Scrolling Emergency Broadcast Bar (No Email on Right Side) */}
      <div className="bg-gradient-to-r from-[#1D4ED8] via-blue-800 to-slate-900 text-white text-xs font-semibold py-2 px-3 sm:px-4 overflow-hidden marquee-container">
        <div className="mx-auto max-w-7xl flex items-center gap-2.5 sm:gap-3 overflow-hidden">
          <span className="inline-flex items-center gap-1 rounded-md bg-orange-600 px-2.5 py-0.5 text-[11px] sm:text-xs font-extrabold text-white shrink-0 z-10 shadow-sm">
            <Megaphone className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>জরুরি</span>
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="animate-marquee-rtl text-xs tracking-wide">
              {cleanBroadcastText ||
                'জরুরি ঘোষণা: এতটুকু (Etotuku)-তে স্বাগতম! ৬৪ জেলায় নতুন ও ব্যবহৃত পণ্য, সব ধরনের ভাড়া সার্ভিস, হারানো ও প্রাপ্তি সংবাদ এবং রক্তদাতা ডিরেক্টরি চলছে।'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Enlarged Main Brand & Primary Actions Header */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
        {/* Brand Logo + এতটুকু Etotuku Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          aria-label="এতটুকু (Etotuku) হোম পেইজে যান"
          className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 group text-left"
        >
          <div className="flex h-12 w-12 sm:h-16 sm:w-16 xl:h-[68px] xl:w-[68px] items-center justify-center rounded-2xl border border-red-200/80 bg-white p-1 shadow-md transition-transform group-hover:scale-[1.03] shrink-0">
            <img
              src={BRAND_LOGO_IMAGE}
              alt="এতটুকু (Etotuku)"
              width={68}
              height={68}
              data-no-watermark="true"
              onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="leading-tight min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-lg sm:text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap">
                এতটুকু
              </span>
              <span className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] sm:text-xs font-extrabold tracking-wide text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300 whitespace-nowrap">
                Etotuku
              </span>
            </div>
            <p className="hidden sm:block text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 whitespace-nowrap">
              www.etotuku.com · আপনার যা প্রয়োজন সব এতটুকুতেই!
            </p>
          </div>
        </button>

        {/* Actions Zone: Post Free Ad -> Login/Dashboard -> Cart Icon -> Dark/Light Toggle -> Mobile Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Highlighted Post Free Ad CTA */}
          <button
            type="button"
            onClick={onOpenPostAd}
            className="hidden md:flex min-h-[42px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-md shadow-orange-500/20 hover:from-orange-700 hover:to-orange-600 transition-all whitespace-nowrap shrink-0"
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span>ফ্রি বিজ্ঞাপন দিন</span>
          </button>

          {/* 1. Auth State: Login / Registration BEFORE Cart Icon */}
          {!currentUser ? (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="min-h-[40px] sm:min-h-[44px] flex items-center gap-1.5 rounded-xl bg-blue-700 px-2.5 sm:px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">লগইন</span>
              <span className="hidden sm:inline">লগইন / রেজিস্ট্রেশন</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenDashboard}
                className="min-h-[40px] sm:min-h-[44px] flex items-center gap-1.5 rounded-xl border border-blue-600 bg-blue-50 px-2.5 sm:px-3.5 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 transition-colors whitespace-nowrap"
              >
                {isStaffMember ? (
                  <LayoutDashboard className="h-4 w-4 text-blue-700 shrink-0" />
                ) : currentUser.role === 'approved_vendor' ? (
                  <Store className="h-4 w-4 text-blue-700 shrink-0" />
                ) : (
                  <User className="h-4 w-4 text-blue-700 shrink-0" />
                )}
                <span className="hidden md:inline max-w-[110px] truncate">{currentUser.name}</span>
                <span className="md:hidden">ড্যাশবোর্ড</span>
              </button>

              <button
                type="button"
                onClick={logout}
                title="লগআউট করুন"
                aria-label="লগআউট করুন"
                className="hidden sm:flex min-h-[44px] items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300 transition-colors whitespace-nowrap"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden 2xl:inline">লগআউট</span>
              </button>
            </div>
          )}

          {/* Price Alerts Center Bell */}
          <button
            type="button"
            onClick={() => setIsPriceAlertsModalOpen(true)}
            aria-label="প্রাইস অ্যালার্ট"
            title={
              triggeredAlertsCount > 0
                ? `${triggeredAlertsCount}টি পণ্যের দাম কমেছে!`
                : `প্রাইস অ্যালার্ট (${activeAlertsCount}টি চালু)`
            }
            className={`relative min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border p-2 transition-colors shrink-0 ${
              triggeredAlertsCount > 0
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-amber-50 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {triggeredAlertsCount > 0 ? (
              <BellRing className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-300" />
            ) : (
              <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
            )}
            {(triggeredAlertsCount > 0 || activeAlertsCount > 0) && (
              <span
                className={`absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-sm ${
                  triggeredAlertsCount > 0 ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              >
                {triggeredAlertsCount > 0 ? triggeredAlertsCount : activeAlertsCount}
              </span>
            )}
          </button>

          {/* 2. Cart Icon Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="শপিং কার্ট"
            className="relative min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 bg-white p-2 text-slate-800 hover:bg-blue-50 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors shrink-0"
          >
            <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5 text-blue-700 dark:text-blue-400" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-[11px] font-bold text-white shadow-sm">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* 3. Dark / Light Mode Button */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
            title={isDarkMode ? 'লাইট মোড' : 'ডার্ক মোড'}
            className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 bg-white p-2 text-slate-800 hover:bg-blue-50 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
          >
            {isDarkMode ? <Sun className="h-4 w-4 sm:h-5 sm:w-5 text-orange-400" /> : <Moon className="h-4 w-4 sm:h-5 sm:w-5 text-blue-700" />}
          </button>

          {/* Mobile 3-Dot Quick Actions Menu Trigger */}
          <div className="relative xl:hidden" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(prev => !prev);
                setMobileMenuOpen(false);
              }}
              aria-label="দ্রুত অপশন মেনু (থ্রি ডট)"
              aria-expanded={moreMenuOpen}
              className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 top-13 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-1">
                <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
                  দ্রুত অ্যাকশন মেনু
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenPostAd();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/40"
                >
                  <PlusCircle className="h-4 w-4 shrink-0" />
                  <span>ফ্রি বিজ্ঞাপন দিন</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setIsPostRentalModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                >
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>ভাড়ার বিজ্ঞাপন দিন</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setIsPostLostFoundModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-sky-800 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/40"
                >
                  <SearchCheck className="h-4 w-4 shrink-0" />
                  <span>হারানো ও প্রাপ্তি পোস্ট করুন</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <User className="h-4 w-4 shrink-0" />
                  <span>{currentUser ? 'আমার ড্যাশবোর্ড / প্রোফাইল' : 'ক্রেতা / বিক্রেতা লগইন'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenStaffPortal}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-slate-900 hover:bg-slate-100 dark:text-amber-300 dark:hover:bg-slate-800"
                >
                  <Lock className="h-4 w-4 text-orange-600 shrink-0" />
                  <span>অথরাইজেশন / স্টাফ লগইন</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  onClick={() => {
                    setActivePolicyModal('privacy');
                    setMoreMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ShieldCheck className="h-4 w-4 text-blue-700 shrink-0" />
                  <span>গোপনীয়তা নীতি ও শর্তাবলী</span>
                </button>

                {currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>লগআউট করুন</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Mobile / Tablet 3-Line Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(prev => !prev);
              setMoreMenuOpen(false);
            }}
            className="xl:hidden min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 transition-colors shrink-0"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন (থ্রি লাইন)'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 3. Desktop Tier-2 Spacious Navigation Bar */}
      <div className="hidden xl:block border-t border-slate-100 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/60">
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-6 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
        >
          <div className="flex items-center gap-1.5">
            {highlightedHubButtons.map(btn => {
              const Icon = btn.icon;
              const active = currentView === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleNavClick(btn.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all ${
                    active ? btn.activeCls : btn.idleCls
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{btn.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNavClick('tutorconnect')}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all shadow-sm ${
                currentView === 'tutorconnect'
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>টিউটর কানেক্ট</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1.5 px-3 rounded-lg transition-colors ${
                  currentView === item.id
                    ? item.isBlood
                      ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300'
                      : 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800'
                }`}
              >
                {item.isBlood && <Droplets className="h-3.5 w-3.5 text-orange-600" />}
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('advertise')}
              className={`whitespace-nowrap shrink-0 py-1.5 px-3 rounded-lg transition-colors ${
                currentView === 'advertise'
                  ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800'
              }`}
            >
              বিজ্ঞাপন দিন
            </button>
          </div>
        </nav>
      </div>

      {/* Tablet & Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-3 sm:px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900 xl:hidden max-h-[calc(100dvh-124px)] overflow-y-auto overscroll-contain space-y-3 shadow-xl">
          {/* 4 Highlighted Buttons in Mobile Menu */}
          <div className="grid grid-cols-4 gap-1.5">
            {highlightedHubButtons.map(btn => {
              const Icon = btn.icon;
              const active = currentView === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleNavClick(btn.id)}
                  className={`min-h-[42px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[11px] font-extrabold transition-all ${
                    active ? btn.activeCls : btn.idleCls
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`min-h-[42px] flex items-center gap-1.5 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                  currentView === item.id
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {item.isBlood && <Droplets className="h-3.5 w-3.5 text-red-500 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('tutorconnect')}
              className="min-h-[42px] col-span-2 sm:col-span-1 flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-left text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span className="truncate">টিউটর কানেক্ট (টিউটর)</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('advertise')}
              className={`min-h-[42px] flex items-center gap-1.5 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                currentView === 'advertise'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <span className="truncate">বিজ্ঞাপন দিন</span>
            </button>
          </div>

          <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onOpenPostAd();
                setMobileMenuOpen(false);
              }}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>ফ্রি বিজ্ঞাপন দিন</span>
            </button>
            <button
              type="button"
              onClick={handleOpenStaffPortal}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white dark:bg-slate-800"
            >
              <Lock className="h-3.5 w-3.5 text-orange-400" />
              <span>অথরাইজেশন / স্টাফ প্রবেশ</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
