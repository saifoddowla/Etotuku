/**
 * @license
 * Etotuku (এতটুকু) — Frequently Asked Questions (FAQ) Section for Home View
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChevronDown, HelpCircle, PlusCircle, Store, ArrowRight } from 'lucide-react';

type FaqCategory = 'all' | 'buyer' | 'seller' | 'safety';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq_buy_digital',
    category: 'buyer',
    categoryLabel: 'ক্রেতা গাইড',
    question: 'এতটুকু (Etotuku) থেকে ডিজিটাল পণ্য বা নতুন পণ্য কীভাবে কিনব?',
    answer:
      'পছন্দের পণ্যটি বেছে নিয়ে "কার্ট" বা "কিনুন" বাটনে ক্লিক করে বিকাশ, নগদ, রকেট বা ওয়ালেট ব্যালেন্সের মাধ্যমে অর্ডার সম্পন্ন করুন। ডিজিটাল পণ্য পেমেন্ট ভেরিফিকেশনের পরপরই আপনার ইউজার ড্যাশবোর্ডের ডাউনলোড ভল্টে সক্রিয় হয়ে যায় এবং ফিজিক্যাল পণ্য কুরিয়ারে পৌঁছে দেওয়া হয়।'
  },
  {
    id: 'faq_used_rental_deal',
    category: 'buyer',
    categoryLabel: 'ক্রেতা গাইড',
    question: 'পুরাতন পণ্য ও ভাড়া বিজ্ঞাপনের মালিকদের সাথে সরাসরি যোগাযোগ করা যায় কি?',
    answer:
      'হ্যাঁ, প্রতিটি ক্লাসিফায়েড ও রেন্টাল বিজ্ঞাপনে সরাসরি ফোন কল, হোয়াটসঅ্যাপ ও মেসেজ পাঠানোর অপশন রয়েছে। পুরাতন পণ্য কেনা বা বাসা/গাড়ি ভাড়া নেওয়ার আগে সরাসরি দেখে ও কাগজপত্র যাচাই করে মূল্য পরিশোধ করার পরামর্শ দেওয়া হয়।'
  },
  {
    id: 'faq_price_alert',
    category: 'buyer',
    categoryLabel: 'ক্রেতা গাইড',
    question: 'প্রাইস অ্যালার্ট (Price Alert) ফিচারটি কীভাবে কাজ করে?',
    answer:
      'যেকোনো পণ্য বা বিজ্ঞাপনের পাশে থাকা ঘণ্টা (Bell) আইকনে ক্লিক করে আপনার পছন্দের দাম নির্ধারণ করে রাখতে পারবেন। বিক্রেতা দাম কমালে বা আপনার নির্ধারিত দামের নিচে নামলে হেডারের অ্যালার্ট আইকন ও ড্যাশবোর্ডে তাৎক্ষণিক নোটিফিকেশন পাবেন।'
  },
  {
    id: 'faq_post_free_ad',
    category: 'seller',
    categoryLabel: 'বিক্রেতা ও ভেন্ডর',
    question: 'পুরাতন পণ্য বা ভাড়ার বিজ্ঞাপন পোস্ট করতে কি কোনো ফি লাগে?',
    answer:
      'সাধারণ ফ্রি বিজ্ঞাপন ও ভাড়ার বিজ্ঞাপন ৬৪ জেলার যেকোনো প্রান্ত থেকে সম্পূর্ণ বিনামূল্যে প্রকাশ করা যায়। তবে অতিরিক্ত দৃশ্যমানতার জন্য চাইলে ফিচার্ড বা টপ-অ্যাড প্রোমোশন স্লট নিতে পারবেন।'
  },
  {
    id: 'faq_vendor_resell',
    category: 'seller',
    categoryLabel: 'বিক্রেতা ও ভেন্ডর',
    question: 'ভেন্ডর স্টোর বা ড্রপশিপিং/অ্যাফিলিয়েট হিসেবে কীভাবে আয় শুরু করব?',
    answer:
      'অ্যাকাউন্টে লগইন করে "ভেন্ডর পোর্টাল" বা "অ্যাফিলিয়েট" মেনু থেকে আবেদন করুন। অনুমোদনের পর আপনি নিজস্ব ডিজিটাল/নতুন পণ্য আপলোড করতে পারবেন অথবা অন্য ভেন্ডরদের রিসেলযোগ্য পণ্য বিক্রি করে স্বচ্ছ কমিশন সরাসরি বিকাশ/নগদে উত্তোলন করতে পারবেন।'
  },
  {
    id: 'faq_safety_kyc',
    category: 'safety',
    categoryLabel: 'নিরাপত্তা ও পেমেন্ট',
    question: 'এতটুকু (Etotuku) প্ল্যাটফর্মে ভেন্ডর রেটিং ও নিরাপত্তা যাচাই কীভাবে হয়?',
    answer:
      'প্রতিটি ভেন্ডর ও বিজনেস ডিরেক্টরি তালিকার সাথে ক্রেতাদের দেয়া ৫-স্টার রেটিং ও রিভিউ সংখ্যা প্রদর্শিত থাকে। এছাড়া পেইড বিজ্ঞাপনদাতা ও বিজনেস অ্যাকাউন্টের জন্য এনআইডি (NID) বা ট্রেড লাইসেন্স KYC যাচাইকরণ বাধ্যতামূলক এবং ডিজিটাল পণ্যে ৭ দিনের রিফান্ড সুরক্ষা নীতি রয়েছে।'
  }
];

export const FAQSection: React.FC = () => {
  const { setCurrentView, setIsPostAdModalOpen } = useApp();
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleFaqs = useMemo(() => {
    if (activeCategory === 'all') return FAQ_ITEMS;
    return FAQ_ITEMS.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  const handleCategoryChange = (cat: FaqCategory) => {
    setActiveCategory(cat);
    const firstMatch = cat === 'all' ? FAQ_ITEMS[0] : FAQ_ITEMS.find(item => item.category === cat);
    if (firstMatch) {
      setOpenFaqId(firstMatch.id);
    }
  };

  return (
    <section
      id="etotuku-faq"
      aria-label="এতটুকু সাধারণ জিজ্ঞাসা"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            <HelpCircle className="h-4 w-4 shrink-0" />
            <span>সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white text-balance">
            এতটুকু (Etotuku) মার্কেটপ্লেস সম্পর্কে সাধারণ প্রশ্ন ও উত্তর
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
            পণ্য ক্রয়, ফ্রি বিজ্ঞাপন প্রকাশ, ভেন্ডর অ্যাকাউন্ট, প্রাইস অ্যালার্ট ও নিরাপদ লেনদেন সংক্রান্ত প্রয়োজনীয় সব তথ্য।
          </p>
        </div>

        {/* Category Segmented Controls */}
        <div
          role="tablist"
          aria-label="প্রশ্নোত্তর বিভাগ"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 shrink-0"
        >
          {[
            { id: 'all' as const, label: 'সব প্রশ্ন' },
            { id: 'buyer' as const, label: 'ক্রেতা গাইড' },
            { id: 'seller' as const, label: 'বিক্রেতা ও ভেন্ডর' },
            { id: 'safety' as const, label: 'নিরাপত্তা ও পেমেন্ট' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.id}
              onClick={() => handleCategoryChange(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === tab.id
                  ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-900 dark:text-blue-300'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion Items */}
      <div className="divide-y divide-slate-200/80 dark:divide-slate-800 mt-1">
        {visibleFaqs.map((item, idx) => {
          const isOpen = openFaqId === item.id;
          const panelId = `faq-panel-${item.id}`;
          return (
            <div key={item.id} className="py-1">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                className="w-full flex items-center justify-between gap-4 py-3.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg px-1"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    <span className="tabular-nums font-mono">0{idx + 1}.</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.categoryLabel}</span>
                  </div>
                  <span className="block text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {item.question}
                  </span>
                </div>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-blue-700 dark:text-blue-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="pb-4 pl-1 pr-6 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Action Bar */}
      <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          আরও কিছু জানতে চান অথবা এখনই কেনাবেচা শুরু করতে প্রস্তুত?
        </p>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPostAdModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-700 transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>ফ্রি বিজ্ঞাপন দিন</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('vendor_portal')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Store className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span>ভেন্ডর পোর্টাল</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
