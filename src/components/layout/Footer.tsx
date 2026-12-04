/**
 * @license
 * Etotuku (এতটুকু) — Redesigned Comprehensive Footer with New Branding, Clean Links & Staff Access
 */

import React from 'react';
import { useApp, PolicyModalKey } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import {
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Lock,
  ShieldCheck,
  Droplets,
  ArrowUp
} from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    setCurrentView,
    systemSettings,
    setIsStaffLoginModalOpen,
    activePolicyModal,
    setActivePolicyModal,
    currentUser,
    isStaffMember
  } = useApp();

  const POLICY_CONTENT: Record<Exclude<PolicyModalKey, null>, { title: string; body: string }> = {
    privacy: {
      title: 'গোপনীয়তা নীতি (Privacy Policy)',
      body: 'এতটুকু (Etotuku) আপনার ব্যক্তিগত তথ্য, মোবাইল নম্বর, ইমেইল এবং লেনদেনের বিবরণ সর্বোচ্চ এনক্রিপশনের মাধ্যমে সুরক্ষিত রাখে। ক্রেতা ও বিক্রেতার সম্মতি ছাড়া কোনো ব্যক্তিগত তথ্য তৃতীয় পক্ষের নিকট শেয়ার করা হয় না।'
    },
    terms: {
      title: 'ব্যবহারের শর্তাবলী (Terms of Service)',
      body: 'এতটুকু (Etotuku) প্ল্যাটফর্মে বৈধ নতুন পণ্য, পুরাতন পণ্য, ডিজিটাল সফটওয়্যার ও রিসেলিং পণ্য ক্রয়-বিক্রয় করা যাবে। যেকোনো অবৈধ বা প্রতারণামূলক বিজ্ঞাপন আমাদের মডারেশন টিম কর্তৃক তাৎক্ষণিকভাবে বাতিল ও একাউন্ট স্থগিত করা হবে।'
    },
    refund: {
      title: 'রিফান্ড ও ক্রয় সুরক্ষা নীতিমালা',
      body: 'ডিজিটাল পণ্যে ত্রুটি থাকলে বা প্রতিশ্রুত ফাইল না পাওয়া গেলে ৭ দিনের মধ্যে প্রমাণসহ ক্লেইম করলে পূর্ণাঙ্গ রিফান্ড প্রদান করা হয়। ক্লাসিফায়েড ও পুরাতন পণ্যের ক্ষেত্রে সরাসরি পণ্য দেখে যাচাই করে মূল্য পরিশোধের পরামর্শ দেওয়া হয়।'
    },
    kyc: {
      title: 'বিজ্ঞাপনদাতা ও ভেন্ডর KYC কমপ্লায়েন্স',
      body: 'পেইড বিজ্ঞাপন স্লট বুকিং ও ভেরিফায়েড ভেন্ডর হিসেবে ব্যবসা পরিচালনার জন্য জাতীয় পরিচয়পত্র (NID), ট্রেড লাইসেন্স অথবা টিআইএন (TIN) সনদপত্র যাচাইকরণ বাধ্যতামূলক।'
    }
  };

  const closePolicy = () => {
    setActivePolicyModal(null);
    if (
      typeof window !== 'undefined' &&
      ['#privacy', '#terms', '#refund', '#kyc'].includes(window.location.hash.toLowerCase())
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const contactEmail =
    systemSettings.contactEmail &&
    !systemSettings.contactEmail.toLowerCase().includes('akhanei')
      ? systemSettings.contactEmail
      : 'info@etotuku.com';

  return (
    <footer className="border-t-4 border-blue-700 bg-gradient-to-b from-slate-50 via-white to-slate-100/80 text-slate-800 dark:border-blue-600 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 dark:text-slate-200 transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-3.5 text-left group"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200/80 bg-white p-1.5 shadow-sm transition-transform group-hover:scale-[1.03] shrink-0">
                <img
                  src={BRAND_LOGO_IMAGE}
                  alt="এতটুকু (Etotuku)"
                  width={64}
                  height={64}
                  data-no-watermark="true"
                  onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                    এতটুকু
                  </span>
                  <span className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-extrabold text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
                    Etotuku
                  </span>
                </div>
                <p className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 mt-0.5">
                  www.etotuku.com
                </p>
              </div>
            </button>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-md leading-relaxed">
              আপনার যা প্রয়োজন সব- এতটুকুতেই! বাংলাদেশের দীর্ঘদিনের বিশ্বস্ত ও প্রাণবন্ত ডিজিটাল মার্কেটপ্লেস, ৬৪ জেলার পুরাতন ও নতুন পণ্যের বিজ্ঞাপন বাজার, রিসেলিং নেটওয়ার্ক, রক্তদাতা ডিরেক্টরি ও বিজ্ঞাপন প্ল্যাটফর্ম।
            </p>

            <div className="space-y-2 text-xs text-slate-800 dark:text-slate-200 font-medium">
              <a
                href={`tel:${systemSettings.contactPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 font-mono hover:text-blue-700 dark:hover:text-blue-400"
              >
                <Phone className="h-4 w-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>কল / হোয়াটসঅ্যাপ / বিকাশ: {systemSettings.contactPhone}</span>
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2 font-mono hover:text-blue-700 dark:hover:text-blue-400"
              >
                <Mail className="h-4 w-4 text-orange-600 shrink-0" />
                <span>{contactEmail}</span>
              </a>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>গুলশান-২, ঢাকা ১২১২, বাংলাদেশ</span>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCurrentView('lost_found', { lfTab: 'all' })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-blue-800 transition-colors"
              >
                <span>হারানো ও প্রাপ্তি সংবাদ (জনসেবা)</span>
              </button>
            </div>
          </div>

          {/* Col 1: Marketplace */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              পণ্য ও মার্কেটপ্লেস
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'official' })}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  সাইট ওনার ও অফিসিয়াল স্টোর
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'new_goods' })}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  নতুন ব্র্যান্ড পণ্য ও গ্যাজেটস
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'scripts' })}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  ডিজিটাল সফটওয়্যার ও ই-বুক
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'dropshipping' })}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  রিসেলিং ও ড্রপশিপিং ক্যাটালগ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('directory')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  যাচাইকৃত ব্যবসা ডিরেক্টরি
                </button>
              </li>
            </ul>
          </div>

          {/* Col 2: Classifieds & Social Service */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              পুরাতন পণ্য ও সেবা (৬৪ জেলা)
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView('classifieds', {
                      subFilter: 'all',
                      condition: 'all',
                      category: 'used_vehicles'
                    })
                  }
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  পুরাতন ও রিকন্ডিশন্ড গাড়ি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView('classifieds', {
                      subFilter: 'all',
                      condition: 'all',
                      category: 'property'
                    })
                  }
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  জমি, প্লট ও ফ্ল্যাট বাজার
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView('classifieds', {
                      subFilter: 'all',
                      condition: 'all',
                      category: 'used_electronics'
                    })
                  }
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  পুরাতন ল্যাপটপ ও মোবাইল
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('rentals')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left font-bold"
                >
                  ভাড়া হবে (রুম, ফ্ল্যাট, গাড়ি ও সব আইটেম)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('lost_found', { lfTab: 'all' })}
                  className="hover:text-sky-700 dark:hover:text-sky-400 transition-colors text-left font-bold"
                >
                  হারানো ও প্রাপ্তি সংবাদ (Lost &amp; Found)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('blood_donors')}
                  className="inline-flex items-center gap-1 font-bold text-red-700 hover:underline dark:text-red-400 text-left"
                >
                  <Droplets className="h-3.5 w-3.5" /> জরুরি রক্তদাতা ডিরেক্টরি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.history.pushState(null, '', '/tutorconnect');
                    }
                    setCurrentView('tutorconnect');
                  }}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left font-bold"
                >
                  টিউটর কানেক্ট (টিউটর দিচ্ছি / নিচ্ছি)
                </button>
              </li>
              <li>
                <a
                  href={
                    systemSettings.facebookUrl && !systemSettings.facebookUrl.includes('akhanei')
                      ? systemSettings.facebookUrl
                      : 'https://www.facebook.com/etotuku'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-400"
                >
                  <span>অফিসিয়াল ফেসবুক পেজ</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Business & Authorization */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              ব্যবসা, আয় ও প্যানেল
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('advertise')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  বিজ্ঞাপন দিন (KYC স্লট)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('affiliate')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  অ্যাফিলিয়েট প্রোগ্রাম (৳ আয় করুন)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('vendor_portal')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  ভেরিফায়েড ভেন্ডর প্যানেল
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('user_dashboard')}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left"
                >
                  ক্রেতা / ব্যবহারকারী প্যানেল
                </button>
              </li>
              <li>
                <a
                  href={
                    systemSettings.youtubeUrl && !systemSettings.youtubeUrl.includes('akhanei')
                      ? systemSettings.youtubeUrl
                      : 'https://www.youtube.com/@etotuku'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-400"
                >
                  <span>ইউটিউব চ্যানেল</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Methods & Interactive Policy Links */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white">অনুমোদিত পেমেন্ট মাধ্যম:</span>
            <span className="rounded bg-blue-50 px-2.5 py-1 text-blue-900 font-bold border border-blue-200">SSLCOMMERZ</span>
            <span className="rounded bg-orange-50 px-2.5 py-1 text-orange-800 font-bold border border-orange-200">bKash</span>
            <span className="rounded bg-orange-50 px-2.5 py-1 text-orange-800 font-bold border border-orange-200">Nagad</span>
            <span className="rounded bg-blue-50 px-2.5 py-1 text-blue-800 font-bold border border-blue-200">Rocket</span>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-slate-800 font-bold border border-slate-300">ব্যাংক ট্রান্সফার</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
            <button type="button" onClick={() => setActivePolicyModal('privacy')} className="hover:text-blue-700 underline-offset-2 hover:underline">
              গোপনীয়তা নীতি
            </button>
            <span>·</span>
            <button type="button" onClick={() => setActivePolicyModal('terms')} className="hover:text-blue-700 underline-offset-2 hover:underline">
              শর্তাবলী
            </button>
            <span>·</span>
            <button type="button" onClick={() => setActivePolicyModal('refund')} className="hover:text-blue-700 underline-offset-2 hover:underline">
              রিফান্ড নীতিমালা
            </button>
            <span>·</span>
            <button type="button" onClick={() => setActivePolicyModal('kyc')} className="hover:text-blue-700 underline-offset-2 hover:underline">
              KYC কমপ্লায়েন্স
            </button>
          </div>
        </div>

        {/* Bottom Copyright & Discrete Hidden Authorization Portal Trigger */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200/80 pt-4 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} —{' '}
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="font-bold text-blue-700 hover:underline dark:text-blue-400"
            >
              এতটুকু (www.etotuku.com) · Etotuku
            </button>
            । সর্বস্বত্ব সংরক্ষিত।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              aria-label="একদম উপরে ফিরে যান"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-blue-800 transition-colors"
            >
              <ArrowUp className="h-4 w-4" />
              <span>উপরে যান</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentUser && isStaffMember) {
                  setCurrentView('admin');
                } else {
                  setIsStaffLoginModalOpen(true);
                }
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-blue-900 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-blue-700 transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-orange-600" />
              <span>অথরাইজেশন / স্টাফ প্রবেশ (গোপন প্যানেল)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Viewport-Safe Policy Modal */}
      <ResponsiveModal
        isOpen={Boolean(activePolicyModal)}
        onClose={closePolicy}
        maxWidthClass="max-w-lg"
        badge={
          <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-extrabold uppercase">প্ল্যাটফর্ম নীতিমালা</span>
          </div>
        }
        title={activePolicyModal ? POLICY_CONTENT[activePolicyModal].title : ''}
        footer={
          <button
            type="button"
            onClick={closePolicy}
            className="w-full min-h-[42px] rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
          >
            বুঝেছি ও বন্ধ করুন
          </button>
        }
      >
        {activePolicyModal && (
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {POLICY_CONTENT[activePolicyModal].body}
          </p>
        )}
      </ResponsiveModal>
    </footer>
  );
};
