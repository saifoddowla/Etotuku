/**
 * @license
 * Akhanei.Com — TutorConnect Dedicated Standalone Footer
 */

import React from 'react';
import { Mail, ShieldCheck, Home, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE } from '../../utils/media';
import type { TutorSubRoute } from './TutorHeader';

interface TutorFooterProps {
  onNavigateSubRoute: (route: TutorSubRoute) => void;
  onOpenPostModal: () => void;
}

export const TutorFooter: React.FC<TutorFooterProps> = ({
  onNavigateSubRoute,
  onOpenPostModal
}) => {
  const { setCurrentView, setActivePolicyModal } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand & Scope */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-0.5 overflow-hidden shrink-0">
              <img src={BRAND_LOGO_IMAGE} alt="এতটুকু Etotuku" className="h-full w-full object-contain" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">টিউটর দিচ্ছি / টিউটর নিচ্ছি</h3>
              <p className="text-[11px] font-semibold text-slate-400">এতটুকু · Etotuku TutorConnect</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            বাংলাদেশের ৬৪ জেলা ও ৪৯৫+ উপজেলায় ১ম থেকে ১১শ শ্রেণির (Class 1–11) বাংলা মাধ্যম, ইংলিশ ভার্সন, ইংলিশ মিডিয়াম ও মাদ্রাসার শিক্ষার্থীদের জন্য যাচাইকৃত হোম ও অনলাইন টিউটর মার্কেটপ্লেস।
          </p>
          <a
            href="mailto:info@etotuku.com"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-orange-300 hover:text-orange-200"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>info@etotuku.com</span>
          </a>
        </div>

        {/* TutorConnect Links */}
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">টিউটর কানেক্ট সেবা</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('tutors')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ArrowRight className="h-3 w-3 text-blue-400" /> যাচাইকৃত টিউটর খুঁজুন
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('tuition-board')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ArrowRight className="h-3 w-3 text-blue-400" /> চলমান টিউশন বোর্ড
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenPostModal}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ArrowRight className="h-3 w-3 text-orange-400" /> অভিভাবক টিউশন পোস্ট
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('how-it-works')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ArrowRight className="h-3 w-3 text-blue-400" /> কীভাবে কাজ করে
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('verification')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ArrowRight className="h-3 w-3 text-blue-400" /> টিউটর ভেরিফিকেশন নীতিমালা
              </button>
            </li>
          </ul>
        </div>

        {/* Cross-Platform Hubs */}
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">ইকোসিস্টেম নেভিগেশন</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => setCurrentView('home')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <Home className="h-3.5 w-3.5 text-orange-400" /> মূল ওয়েবসাইট (এতটুকু Etotuku)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('dashboard')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> টিউটর / অভিভাবক ড্যাশবোর্ড
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActivePolicyModal('privacy')}
                className="hover:text-white flex items-center gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> গোপনীয়তা ও শিশু সুরক্ষা নীতি
              </button>
            </li>
          </ul>
        </div>

        {/* Strict Safety Notice */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>১০০% সুরক্ষিত ও সম্মতি-ভিত্তিক</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            ১ম–১১শ শ্রেণির অপ্রাপ্তবয়স্ক শিক্ষার্থীদের সুরক্ষায় অভিভাবকের সম্মতি বাধ্যতামূলক এবং ব্যক্তিগত ফোন নম্বর পাবলিক বোর্ডে প্রদর্শিত হয় না। টিউটরের এনআইডি ও সনদ AES-256 এনক্রিপশনে সংরক্ষিত থাকে।
          </p>
          <p className="text-[11px] font-bold text-slate-500">
            * দ্বাদশ শ্রেণি বা বিশ্ববিদ্যালয় ভর্তি টিউশন এই সেকশনে অনুমোদিত নয়।
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 text-center text-[11px] text-slate-500">
        © ২০২৬ এতটুকু (Etotuku) — টিউটর দিচ্ছি / টিউটর নিচ্ছি (TutorConnect)। সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
};
