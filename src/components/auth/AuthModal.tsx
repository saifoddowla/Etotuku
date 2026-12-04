/**
 * @license
 * Akhanei.com — Unified Customer, Vendor & Advertiser Authentication Modal
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { UserRole } from '../../types';
import {
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound,
  Phone,
  Mail,
  X
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    login,
    loginWithSocial,
    register,
    changePassword
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');

  // Change password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verifyMethod, setVerifyMethod] = useState<'phone' | 'email'>('phone');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setIsAuthModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      ['#login', '#register', '#signup', '#reset-password', '#forgot-password'].includes(
        window.location.hash.toLowerCase()
      )
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await login(identifier, password, false);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await register({
      name,
      phone,
      email,
      password,
      role: selectedRole
    });
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword !== confirmPassword) {
      setErrorMsg('নতুন পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।');
      return;
    }
    setIsSubmitting(true);
    const res = await changePassword(identifier, oldPassword, newPassword, verifyMethod);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isAuthModalOpen}
      onClose={handleClose}
      maxWidthClass="max-w-md"
      zIndexClass="z-[90]"
      bodyClassName="p-4 sm:p-5"
      title={
        authModalMode === 'login'
          ? 'অ্যাকাউন্টে প্রবেশ করুন'
          : authModalMode === 'register'
          ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
          : 'পাসওয়ার্ড পরিবর্তন ও পুনরুদ্ধার'
      }
      subtitle={
        authModalMode === 'login'
          ? 'ক্রেতা, বিক্রেতা, রিসেলার বা বিজ্ঞাপনদাতা হিসেবে লগইন করুন'
          : authModalMode === 'register'
          ? 'এতটুকু (Etotuku) প্ল্যাটফর্মের সদস্য হোন'
          : 'মোবাইল নম্বর বা ইমেইলের মাধ্যমে নিশ্চিতকরণ'
      }
      footer={
        <button
          type="button"
          onClick={handleClose}
          className="w-full min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-4 w-4" />
          <span>বন্ধ করুন</span>
        </button>
      }
    >
      {/* Modal Brand Logo */}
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

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <button
          type="button"
          onClick={() => {
            setAuthModalMode('login');
            setErrorMsg(null);
          }}
          className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
            authModalMode === 'login'
              ? 'bg-white shadow text-blue-700 dark:bg-slate-900 dark:text-blue-400'
              : 'hover:text-slate-900'
          }`}
        >
          <LogIn className="h-4 w-4" /> লগইন
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthModalMode('register');
            setErrorMsg(null);
          }}
          className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
            authModalMode === 'register'
              ? 'bg-white shadow text-blue-700 dark:bg-slate-900 dark:text-blue-400'
              : 'hover:text-slate-900'
          }`}
        >
          <UserPlus className="h-4 w-4" /> রেজিস্ট্রেশন
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* 1. LOGIN FORM */}
      {authModalMode === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              নিবন্ধিত ইমেইল এড্রেস *
            </label>
            <input
              type="email"
              required
              placeholder="user@etotuku.com"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                  setAuthModalMode('change_password');
                  setErrorMsg(null);
                }}
                className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="আপনার গোপন পাসওয়ার্ড"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            <span>{isSubmitting ? 'প্রবেশ করা হচ্ছে...' : 'লগইন করুন'}</span>
          </button>
        </form>
      )}

      {/* 2. REGISTRATION FORM */}
      {authModalMode === 'register' && (
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">পূর্ণ নাম *</label>
            <input
              type="text"
              required
              placeholder="যেমন: মোস্তাফিজুর রহমান"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">মোবাইল নম্বর *</label>
              <input
                type="text"
                required
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ইমেইল এড্রেস *</label>
              <input
                type="email"
                required
                placeholder="user@etotuku.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">আপনার ভূমিকা / ধরন *</label>
            <select
              value={selectedRole}
              onChange={e => setSelectedRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="customer">সাধারণ গ্রাহক ও ক্রেতা</option>
              <option value="guardian">অভিভাবক (টিউটর খুঁজছি — ১ম–১১শ শ্রেণি)</option>
              <option value="tutor">টিউটর (হোম / অনলাইন পাঠদান)</option>
              <option value="student">শিক্ষার্থী (১ম–১১শ শ্রেণি)</option>
              <option value="approved_vendor">ডিজিটাল ও নতুন পণ্য বিক্রেতা / ভেন্ডর</option>
              <option value="reseller">রিসেলার ও ড্রপশিপিং ব্যবসায়ী</option>
              <option value="classified_seller">পুরাতন পণ্য বিক্রেতা (গাড়ি, ফ্ল্যাট, গ্যাজেটস)</option>
              <option value="advertiser">কর্পোরেট বিজ্ঞাপনদাতা (KYC স্লট)</option>
              <option value="affiliate_marketer">অ্যাফিলিয়েট মার্কেটার (আয় করার জন্য)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">পাসওয়ার্ড নির্ধারণ করুন *</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-2 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isSubmitting ? 'নিবন্ধন সম্পন্ন হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করুন'}</span>
          </button>
        </form>
      )}

      {/* 3. CHANGE / RESET PASSWORD FORM */}
      {authModalMode === 'change_password' && (
        <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5">
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300">
            নিরাপত্তার স্বার্থে পাসওয়ার্ড পরিবর্তনের জন্য মোবাইল নম্বর অথবা ইমেইলের সত্যতা যাচাইকরণ বাধ্যতামূলক।
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              যাচাইকরণের মাধ্যম নির্বাচন করুন *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVerifyMethod('phone')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold border ${
                  verifyMethod === 'phone'
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Phone className="h-3.5 w-3.5" /> মোবাইল নম্বর
              </button>
              <button
                type="button"
                onClick={() => setVerifyMethod('email')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold border ${
                  verifyMethod === 'email'
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Mail className="h-3.5 w-3.5" /> ইমেইল এড্রেস
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {verifyMethod === 'phone' ? 'আপনার নিবন্ধিত মোবাইল নম্বর *' : 'আপনার নিবন্ধিত ইমেইল *'}
            </label>
            <input
              type={verifyMethod === 'phone' ? 'text' : 'email'}
              required
              placeholder={verifyMethod === 'phone' ? '01XXXXXXXXX' : 'user@etotuku.com'}
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বর্তমান পাসওয়ার্ড (জানা থাকলে)</label>
            <input
              type="password"
              placeholder="পুরাতন পাসওয়ার্ড লিখুন"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">নতুন পাসওয়ার্ড *</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                required
                placeholder="কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(prev => !prev)}
                className="absolute right-3 top-2 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                aria-label="Toggle password visibility"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">নতুন পাসওয়ার্ড নিশ্চিত করুন *</label>
            <input
              type={showNewPassword ? 'text' : 'password'}
              required
              placeholder="পুনরায় নতুন পাসওয়ার্ড লিখুন"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            <span>{isSubmitting ? 'যাচাই করা হচ্ছে...' : 'পাসওয়ার্ড নিশ্চিত ও পরিবর্তন করুন'}</span>
          </button>
        </form>
      )}

      {/* Real Google OAuth Sign-In */}
      {authModalMode !== 'change_password' && (
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-center text-xs font-semibold text-slate-500 mb-3">
            অথবা ১ ক্লিকে Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={async () => {
              setErrorMsg(null);
              setIsSubmitting(true);
              const res = await loginWithSocial('google', selectedRole);
              setIsSubmitting(false);
              if (!res.success && res.error) setErrorMsg(res.error);
            }}
            className="w-full min-h-[42px] flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 disabled:opacity-50"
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
            <span>Google (Gmail) দিয়ে নিরাপদ সাইন ইন</span>
          </button>
        </div>
      )}
    </ResponsiveModal>
  );
};
