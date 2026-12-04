/**
 * @license
 * Akhanei.Com — TutorConnect How-It-Works & Verification Policy Subpages
 */

import React from 'react';
import { ShieldCheck, Lock, CheckCircle2, FileCheck2, Users, ArrowRight } from 'lucide-react';
import type { TutorSubRoute } from './TutorHeader';

interface GuideProps {
  mode: 'how-it-works' | 'verification';
  onNavigateSubRoute: (route: TutorSubRoute) => void;
  onOpenPostModal: () => void;
}

export const TutorGuideAndVerificationView: React.FC<GuideProps> = ({
  mode,
  onNavigateSubRoute,
  onOpenPostModal
}) => {
  if (mode === 'verification') {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> টিউটর ভেরিফিকেশন ও নিরাপত্তা নীতিমালা
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            এনক্রিপ্টেড ডকুমেন্ট যাচাইকরণ ও অভিভাবক সুরক্ষা
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            টিউটর দিচ্ছি / টিউটর নিচ্ছি সেকশনে প্রতিটি টিউটর ও অভিভাবকের নিরাপত্তা নিশ্চিত করতে আধুনিক এনক্রিপশন ও কঠোর অ্যাক্সেস নিয়ন্ত্রণ অনুসরণ করা হয়।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <Lock className="h-6 w-6 text-blue-700" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              ১. AES-256-GCM ভল্ট সুরক্ষা
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              এনআইডি, বিশ্ববিদ্যালয় স্টুডেন্ট আইডি এবং একাডেমিক সনদ কখনোই পাবলিক ফোল্ডারে (`public/`) রাখা হয় না। প্রতিটি ফাইল AES-256-GCM অ্যালগরিদমে এনক্রিপ্ট হয়ে প্রাইভেট ভল্টে থাকে।
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <FileCheck2 className="h-6 w-6 text-orange-600" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              ২. অডিট লগ ও ডিলিট সুবিধা
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              শুধুমাত্র অনুমোদিত সেকশন অ্যাডমিন বা মাস্টার সুপার অ্যাডমিন ডকুমেন্ট যাচাই করতে পারেন এবং প্রতিটি ভিউ অ্যাকশন অডিট লগে সংরক্ষিত হয়। টিউটর যেকোনো সময় নিজের ডকুমেন্ট মুছে ফেলতে পারবেন।
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <CheckCircle2 className="h-6 w-6 text-emerald-700" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              ৩. ১ম–১১শ শ্রেণি ও শিশু সুরক্ষা
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              অপ্রাপ্তবয়স্ক শিক্ষার্থীর কোনো ব্যক্তিগত ফোন নম্বর বা পরিচয় পাবলিক বোর্ডে প্রদর্শিত হয় না। অভিভাবকের ডিজিটাল সম্মতি (GuardianConsentRecord) ছাড়া কোনো টিউশন পোস্ট প্রকাশিত হয় না।
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              আপনার টিউটর প্রোফাইল ভেরিফাই করতে চান?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              ড্যাশবোর্ডে প্রবেশ করে মাত্র ১ মিনিটে আপনার ডকুমেন্ট জমা দিন (বর্তমান ভেরিফিকেশন ফি: ৳০)।
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSubRoute('dashboard')}
            className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-blue-800 shrink-0"
          >
            ড্যাশবোর্ডে যান →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-1 text-xs font-extrabold text-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
          <Users className="h-4 w-4" /> ব্যবহার নির্দেশিকা
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          টিউটর কানেক্ট কীভাবে কাজ করে
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          ১ম থেকে ১১শ শ্রেণির (বাংলা মাধ্যম, ইংলিশ ভার্সন, ইংলিশ মিডিয়াম ও মাদ্রাসা) অভিভাবক ও টিউটরদের জন্য ধাপে ধাপে সম্পূর্ণ প্রক্রিয়া।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-extrabold text-blue-700 dark:text-blue-400">অভিভাবকদের জন্য প্রক্রিয়া</h2>
          <ol className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <li><strong className="font-mono text-orange-600 mr-1.5">01.</strong> একক কেন্দ্রীয় অ্যাকাউন্টে লগইন বা রেজিস্ট্রেশন করুন।</li>
            <li><strong className="font-mono text-orange-600 mr-1.5">02.</strong> শ্রেণি (১ম–১১শ), বিষয়, মাধ্যম, এলাকা এবং সম্মতি দিয়ে টিউশন পোস্ট করুন অথবা ডিরেক্টরি থেকে টিউটর খুঁজুন।</li>
            <li><strong className="font-mono text-orange-600 mr-1.5">03.</strong> ড্যাশবোর্ডে প্রাপ্ত আবেদনগুলো দেখে যোগ্য টিউটরদের শর্টলিস্ট ও ডেমো ক্লাস নির্ধারণ করুন।</li>
            <li><strong className="font-mono text-orange-600 mr-1.5">04.</strong> ডেমো ক্লাস শেষে নিয়োগ চূড়ান্ত করুন এবং পরবর্তীতে টিউটরের প্রোফাইলে রিভিউ দিন।</li>
          </ol>
          <button
            type="button"
            onClick={onOpenPostModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-700"
          >
            <span>টিউশন পোস্ট করুন</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">টিউটরদের জন্য প্রক্রিয়া</h2>
          <ol className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
            <li><strong className="font-mono text-blue-700 mr-1.5">01.</strong> লগইন করে টিউটর ড্যাশবোর্ডে প্রবেশ করুন এবং টিউটর ক্যাপাবিলিটি চালু করুন।</li>
            <li><strong className="font-mono text-blue-700 mr-1.5">02.</strong> আপনার শিক্ষাগত যোগ্যতা, এলাকা এবং ১ম–১১শ শ্রেণির পছন্দের বিষয় যুক্ত করে প্রোফাইল তৈরি করুন।</li>
            <li><strong className="font-mono text-blue-700 mr-1.5">03.</strong> Verified ব্যাজ পেতে এনআইডি/স্টুডেন্ট আইডি/সনদ এনক্রিপ্টেড ভল্টে আপলোড করুন।</li>
            <li><strong className="font-mono text-blue-700 mr-1.5">04.</strong> টিউশন বোর্ডে উপযুক্ত টিউশনে আবেদন করুন এবং ডেমো/নিয়োগ নোটিফিকেশন ট্র্যাক করুন।</li>
          </ol>
          <button
            type="button"
            onClick={() => onNavigateSubRoute('dashboard')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-800"
          >
            <span>টিউটর ড্যাশবোর্ড খুলুন</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
