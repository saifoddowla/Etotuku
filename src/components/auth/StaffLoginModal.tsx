/**
 * @license
 * Akhanei (এখানেই) — Separate Hidden Authorization & Staff Login Panel
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { Eye, EyeOff, Lock, ShieldCheck, KeyRound, AlertTriangle, X } from 'lucide-react';

export const StaffLoginModal: React.FC = () => {
  const {
    isStaffLoginModalOpen,
    setIsStaffLoginModalOpen,
    login,
    loginWithSocial,
    setAuthModalMode,
    setIsAuthModalOpen
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setIsStaffLoginModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      ['#staff-login', '#staff', '#authorization', '#admin'].includes(window.location.hash.toLowerCase())
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await login(identifier, password, true);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isStaffLoginModalOpen}
      onClose={handleClose}
      maxWidthClass="max-w-md"
      zIndexClass="z-[90]"
      bodyClassName="p-4 sm:p-5"
      badge={
        <span className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-blue-950 dark:text-blue-300">
          <Lock className="h-3 w-3 text-orange-400" />
          <span>অথরাইজেশন ও স্টাফ প্রবেশ</span>
        </span>
      }
      title="মাস্টার সুপার অ্যাডমিন ও ম্যানেজার লগইন"
      subtitle="অনুমোদিত সাইট ওনার, অ্যাডমিন, ফিন্যান্স ও মডারেশন গেটওয়ে"
      footer={
        <button
          type="button"
          onClick={handleClose}
          className="w-full min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-4 w-4" />
          <span>বন্ধ করুন (Close)</span>
        </button>
      }
    >
      <div className="flex justify-center mb-4">
        <img
          src={BRAND_LOGO_IMAGE}
          alt="এতটুকু (Etotuku)"
          width={160}
          height={56}
          onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
          className="h-12 sm:h-16 w-auto max-w-[180px] rounded-xl object-contain shadow-sm"
        />
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleStaffLogin} className="space-y-3.5">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
            অথরাইজড ইমেইল এড্রেস *
          </label>
          <input
            type="email"
            required
            autoComplete="username"
            placeholder="authorized@etotuku.com"
            value={identifier}
            onChange={e => setIdentifier(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              পাসওয়ার্ড *
            </label>
            <button
              type="button"
              onClick={() => {
                setIsStaffLoginModalOpen(false);
                setAuthModalMode('change_password');
                setIsAuthModalOpen(true);
              }}
              className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
            >
              পাসওয়ার্ড পরিবর্তন / রিসেট
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="গোপন পাসওয়ার্ড লিখুন"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 pr-10 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-900 dark:text-slate-300"
              aria-label="পাসওয়ার্ড দেখুন বা লুকান"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>{isSubmitting ? 'অথরাইজেশন যাচাই হচ্ছে...' : 'ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন'}</span>
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={async () => {
            setErrorMsg(null);
            setIsSubmitting(true);
            const res = await loginWithSocial('google', 'customer');
            setIsSubmitting(false);
            if (!res.success && res.error) setErrorMsg(res.error);
          }}
          className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-50 shadow-sm transition-colors disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Google (Owner / Admin OAuth) দিয়ে প্রবেশ করুন</span>
        </button>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 flex items-start gap-2">
          <KeyRound className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
          <span>
            সার্ভার-সাইড এনক্রিপ্টেড সেশন টোকেন ও RBAC যাচাইয়ের পর অনুমোদিত কর্মকর্তারাই প্রশাসনিক ড্যাশবোর্ডে প্রবেশ করতে পারবেন।
          </span>
        </div>
      </form>
    </ResponsiveModal>
  );
};
