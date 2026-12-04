/**
 * @license
 * Akhanei.Com — TutorConnect Dedicated Standalone Header (Hidden Main Header on /tutorconnect*)
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  Search,
  ClipboardList,
  PlusCircle,
  HelpCircle,
  LayoutDashboard,
  Home,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE } from '../../utils/media';

export type TutorSubRoute =
  | 'home'
  | 'tutors'
  | 'tuition-board'
  | 'how-it-works'
  | 'verification'
  | 'dashboard';

interface TutorHeaderProps {
  activeSubRoute: TutorSubRoute;
  onNavigateSubRoute: (route: TutorSubRoute) => void;
  onOpenPostModal: () => void;
}

export const TutorHeader: React.FC<TutorHeaderProps> = ({
  activeSubRoute,
  onNavigateSubRoute,
  onOpenPostModal
}) => {
  const {
    currentUser,
    logout,
    setCurrentView,
    setIsAuthModalOpen,
    setAuthModalMode,
    isDarkMode,
    toggleDarkMode
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { id: TutorSubRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'tutors', label: 'টিউটর খুঁজুন', icon: Search },
    { id: 'tuition-board', label: 'টিউশন বোর্ড', icon: ClipboardList },
    { id: 'how-it-works', label: 'কীভাবে কাজ করে', icon: HelpCircle },
    { id: 'verification', label: 'ভেরিফিকেশন', icon: ShieldCheck }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95 transition-colors">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 lg:px-6 py-2">
        {/* Left: Standalone TutorConnect Brand */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => onNavigateSubRoute('home')}
            className="flex items-center gap-1.5 sm:gap-2 text-left group min-w-0"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-white border border-red-200 p-0.5 shadow-sm overflow-hidden shrink-0">
              <img
                src={BRAND_LOGO_IMAGE}
                alt="এতটুকু Etotuku"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="leading-tight min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  টিউটর কানেক্ট
                </span>
                <span className="hidden md:inline-block rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-800 dark:bg-orange-950/80 dark:text-orange-300 whitespace-nowrap">
                  ১ম–১১শ শ্রেণি
                </span>
              </div>
              <p className="hidden sm:block text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                টিউটর দিচ্ছি / টিউটর নিচ্ছি · এতটুকু Etotuku
              </p>
            </div>
          </button>
        </div>

        {/* Center: Desktop Single-Line / Safe-Wrap Navigation */}
        <nav className="hidden xl:flex flex-1 min-w-0 flex-wrap items-center justify-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span>মূল সাইট</span>
          </button>

          {navLinks.map(item => {
            const Icon = item.icon;
            const active = activeSubRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSubRoute(item.id)}
                className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 transition-colors ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'hover:bg-blue-50 hover:text-blue-800 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenPostModal}
            className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-orange-600 px-2.5 py-1.5 font-extrabold text-white shadow-sm hover:bg-orange-700 transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5 shrink-0" />
            <span>টিউশন পোস্ট করুন</span>
          </button>
        </nav>

        {/* Right: Central Auth Triggers (Strictly "লগইন করুন" / "রেজিস্ট্রেশন করুন") + Dashboard + Theme */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {!currentUser ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="min-h-[34px] sm:min-h-[36px] rounded-xl border border-blue-600 bg-white px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-blue-800 hover:bg-blue-50 dark:border-blue-500 dark:bg-slate-900 dark:text-blue-300 whitespace-nowrap"
              >
                লগইন করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('register');
                  setIsAuthModalOpen(true);
                }}
                className="min-h-[34px] sm:min-h-[36px] rounded-xl bg-blue-700 px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-white hover:bg-blue-800 whitespace-nowrap shadow-sm"
              >
                রেজিস্ট্রেশন করুন
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => onNavigateSubRoute('dashboard')}
                className={`min-h-[34px] sm:min-h-[36px] flex items-center gap-1 rounded-xl px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold transition-colors whitespace-nowrap ${
                  activeSubRoute === 'dashboard'
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'border border-blue-600 bg-blue-50 text-blue-900 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-200'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                <span>ড্যাশবোর্ড</span>
              </button>
              <button
                type="button"
                onClick={logout}
                aria-label="লগআউট"
                title="সেশন থেকে লগআউট করুন"
                className="hidden sm:flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">লগআউট</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'লাইট মোড' : 'ডার্ক মোড'}
            className="min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-orange-400" /> : <Moon className="h-4 w-4 text-blue-700" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(p => !p)}
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            className="xl:hidden min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-3 py-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-950 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCurrentView('home');
              }}
              className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <Home className="h-3.5 w-3.5" />
              <span>মূল সাইট</span>
            </button>
            {navLinks.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigateSubRoute(item.id);
                  }}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold ${
                    activeSubRoute === item.id
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPostModal();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2.5 text-xs font-extrabold text-white"
            >
              <PlusCircle className="h-4 w-4" />
              <span>টিউশন পোস্ট করুন</span>
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
              >
                লগআউট
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
