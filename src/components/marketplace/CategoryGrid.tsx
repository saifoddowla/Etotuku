/**
 * @license
 * Akhanei (এখানেই) — Vibrant Marketplace Category Grid
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Code2,
  FileSpreadsheet,
  Type,
  BookOpen,
  Sparkles,
  Palette,
  Car,
  Home,
  Laptop,
  PackageCheck,
  Repeat,
  Droplets,
  Building2,
  Tag
} from 'lucide-react';

interface CategoryGridProps {
  onSelectCategory: (cat: string) => void;
  activeCategory: string;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory, activeCategory }) => {
  const { setCurrentView, setClassifiedConditionFilter } = useApp();

  const DIGITAL_CATEGORIES = [
    { id: 'all', name: 'সকল পণ্য ও সেবা', icon: Sparkles, color: 'from-orange-600 to-amber-500', count: '১,৮৫০+' },
    { id: 'new_goods', name: 'নতুন ব্র্যান্ড পণ্য', icon: PackageCheck, color: 'from-blue-600 to-sky-500', count: '৪২০+' },
    { id: 'dropshipping', name: 'রিসেলিং ও ড্রপশিপিং', icon: Repeat, color: 'from-indigo-600 to-blue-500', count: '৫০০+' },
    { id: 'scripts', name: 'ওয়েব ও মোবাইল স্ক্রিপ্ট', icon: Code2, color: 'from-blue-700 to-cyan-500', count: '৩৮০+' },
    { id: 'templates', name: 'বিজনেস ও ট্যাক্স এক্সেল', icon: FileSpreadsheet, color: 'from-orange-500 to-blue-600', count: '২৪০+' },
    { id: 'graphics', name: 'বাংলা ফন্ট ও আর্ট', icon: Type, color: 'from-violet-600 to-purple-500', count: '১৯০+' },
    { id: 'ebooks', name: 'ই-কমার্স ই-বুক', icon: BookOpen, color: 'from-rose-600 to-pink-500', count: '১৫০+' },
    { id: 'ai_prompts', name: 'মার্কেটিং এআই প্রম্পট', icon: Palette, color: 'from-amber-600 to-orange-500', count: '৪১০+' }
  ];

  return (
    <div className="py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            ক্যাটাগরি সমূহ দেখুন
          </h2>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
            নতুন পণ্য, পুরাতন পণ্য, রিসেলিং/ড্রপশিপিং, ডিজিটাল সফটওয়্যার ও দেশব্যাপী ক্লাসিফায়েড বিজ্ঞাপন
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setCurrentView('classifieds', {
              subFilter: 'all',
              condition: 'all',
              category: 'all'
            })
          }
          className="text-xs font-extrabold text-orange-700 hover:text-orange-800 dark:text-orange-400 transition-colors self-start sm:self-auto"
        >
          ৬৪ জেলার পুরাতন ও নতুন বিজ্ঞাপন →
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {DIGITAL_CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const isSelected = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`group flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all text-center ${
                isSelected
                  ? 'border-orange-600 bg-orange-50 shadow-md shadow-orange-500/10 dark:border-orange-500 dark:bg-orange-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.color} text-white shadow-sm mb-2 group-hover:scale-110 transition-transform`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                {cat.name}
              </span>
              <span className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 font-mono font-semibold">
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick Jump Bar for Physical Classified Categories, Rentals & Blood Donors */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/80">
        <span className="font-extrabold text-slate-900 dark:text-white px-2">বিশেষ বিভাগ:</span>
        <button
          type="button"
          onClick={() => setCurrentView('rentals')}
          className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 font-extrabold text-white shadow-sm hover:bg-blue-800 transition-colors"
        >
          <Building2 className="h-3.5 w-3.5" /> ভাড়া হবে (সব ধরনের আইটেম)
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrentView('classifieds', {
              subFilter: 'USED_PRODUCT',
              condition: 'used',
              category: 'all'
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-3 py-1.5 font-extrabold text-amber-950 shadow-sm hover:bg-amber-200 transition-colors"
        >
          <Tag className="h-3.5 w-3.5 text-amber-800" /> ব্যবহৃত ও পুরাতন পণ্য
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrentView('classifieds', {
              subFilter: 'all',
              condition: 'all',
              category: 'used_vehicles'
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-slate-800 shadow-sm hover:text-orange-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Car className="h-3.5 w-3.5 text-blue-600" /> গাড়ি ও বাইক
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrentView('classifieds', {
              subFilter: 'all',
              condition: 'all',
              category: 'property'
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-slate-800 shadow-sm hover:text-orange-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Home className="h-3.5 w-3.5 text-orange-600" /> জমি ও ফ্ল্যাট
        </button>
        <button
          type="button"
          onClick={() =>
            setCurrentView('classifieds', {
              subFilter: 'all',
              condition: 'all',
              category: 'used_electronics'
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-slate-800 shadow-sm hover:text-orange-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Laptop className="h-3.5 w-3.5 text-purple-600" /> ইলেকট্রনিক্স ও মোবাইল
        </button>
        <button
          type="button"
          onClick={() => setCurrentView('blood_donors')}
          className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white shadow-sm hover:bg-red-700 transition-colors"
        >
          <Droplets className="h-3.5 w-3.5" /> জরুরি রক্তদাতা অনুসন্ধান
        </button>
      </div>
    </div>
  );
};
