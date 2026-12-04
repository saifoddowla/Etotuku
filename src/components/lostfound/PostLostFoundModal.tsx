/**
 * @license
 * Akhanei (এখানেই) — Lost & Found Submission Modal ("হারানো ও প্রাপ্তি সংবাদ")
 * Strictly enforces user login before submission and marks new items as 'pending' for Admin approval.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LOST_FOUND_CATEGORIES } from '../../data/masterCategories';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { LostFoundCategory } from '../../types';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { PlusCircle, ShieldAlert, Lock, LogIn } from 'lucide-react';

interface PostLostFoundModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostLostFoundModal: React.FC<PostLostFoundModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    idToken,
    createLostFound,
    setAuthModalMode,
    setIsAuthModalOpen
  } = useApp();

  const [reportType, setReportType] = useState<'lost' | 'found'>('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LostFoundCategory>('documents');
  const [subcategory, setSubcategory] = useState('nid');
  const [division, setDivision] = useState('Rajshahi');
  const [district, setDistrict] = useState('Bogura');
  const [upazila, setUpazila] = useState('Bogura Sadar');
  const [areaLandmark, setAreaLandmark] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [isDateUnknown, setIsDateUnknown] = useState(false);
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>(['/assets/images/digital_creative_bundle_1794403414409.jpg']);
  const [blurSensitiveImages, setBlurSensitiveImages] = useState(true);
  const [showPhonePublicly, setShowPhonePublicly] = useState(true);
  const [publisherPhone, setPublisherPhone] = useState(currentUser?.phone || '');
  const [alternativeContact, setAlternativeContact] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianConfirmed, setGuardianConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isMinorOrPerson =
    category === 'personal' ||
    /শিশু|বাচ্চা|ছাত্র|ছাত্রী|ব্যক্তি|নিখোঁজ|বয়স্ক|ছেলে|মেয়ে|child|minor|person|missing/i.test(`${title} ${description}`);

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#post-lost-found') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    onClose();
  };

  const divisions = Object.keys(BANGLADESH_GEO);
  const districts = Object.keys(BANGLADESH_GEO[division] || {});
  const upazilas = BANGLADESH_GEO[division]?.[district] || [];
  const activeCatMeta = LOST_FOUND_CATEGORIES.find(c => c.id === category) || LOST_FOUND_CATEGORIES[0];

  const handleCategoryChange = (nextCat: LostFoundCategory) => {
    setCategory(nextCat);
    const found = LOST_FOUND_CATEGORIES.find(c => c.id === nextCat);
    if (found) {
      setSubcategory(found.subcategories[0]?.slug || '');
      if (images.length === 1 && images[0].startsWith('/assets/images/')) {
        setImages([found.defaultImage]);
      }
      setBlurSensitiveImages(nextCat === 'documents' || nextCat === 'valuables');
    }
  };

  const handleDivisionChange = (newDiv: string) => {
    setDivision(newDiv);
    const newDists = Object.keys(BANGLADESH_GEO[newDiv] || {});
    const firstDist = newDists[0] || '';
    setDistrict(firstDist);
    const firstUps = BANGLADESH_GEO[newDiv]?.[firstDist] || [];
    setUpazila(firstUps[0] || '');
  };

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const newUps = BANGLADESH_GEO[division]?.[newDist] || [];
    setUpazila(newUps[0] || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !title.trim() || !areaLandmark.trim() || !description.trim()) return;
    if (isMinorOrPerson && (!guardianName.trim() || !guardianPhone.trim() || !guardianConfirmed)) {
      return;
    }
    setIsSubmitting(true);
    const created = await createLostFound({
      publisherName: currentUser.name,
      publisherPhone: publisherPhone.trim() || currentUser.phone,
      showPhonePublicly: isMinorOrPerson ? false : showPhonePublicly,
      alternativeContact: alternativeContact.trim() || undefined,
      reportType,
      title: title.trim(),
      category,
      subcategory,
      division,
      district,
      upazila,
      areaLandmark: areaLandmark.trim(),
      incidentDate: isDateUnknown ? undefined : incidentDate,
      isDateUnknown,
      description: description.trim(),
      images,
      blurSensitiveImages: isMinorOrPerson ? true : blurSensitiveImages,
      ...(isMinorOrPerson
        ? {
            isMinorOrPerson: true,
            guardianName: guardianName.trim(),
            guardianPhone: guardianPhone.trim(),
            guardianConfirmed
          }
        : {})
    });
    setIsSubmitting(false);
    if (!created) return;
    setTitle('');
    setAreaLandmark('');
    setDescription('');
    setGuardianName('');
    setGuardianPhone('');
    setGuardianConfirmed(false);
    handleClose();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="max-w-2xl"
      badge={
        currentUser ? (
          <span className="inline-block rounded bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
            হারানো ও প্রাপ্তি সংবাদ ফর্ম
          </span>
        ) : undefined
      }
      title={currentUser ? 'নতুন হারানো বা প্রাপ্তি বিজ্ঞপ্তি জমা দিন' : 'লগইন / রেজিস্ট্রেশন প্রয়োজন'}
      subtitle={
        currentUser
          ? 'জমা দেওয়ার পর অ্যাডমিন যাচাই করে অনুমোদন দিলে সাইটে প্রকাশিত হবে।'
          : 'হারানো বা প্রাপ্তি বিজ্ঞপ্তি দিতে নিবন্ধিত একাউন্টে প্রবেশ করুন।'
      }
    >
      {/* Mandatory Login Gate */}
      {!currentUser ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            বিজ্ঞপ্তি দিতে লগইন / রেজিস্ট্রেশন বাধ্যতামূলক
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-md mx-auto">
            ভুয়া তথ্য প্রতিরোধ ও নিরাপদ হস্তান্তর নিশ্চিত করতে কেবল নিবন্ধিত ব্যবহারকারীরা হারানো বা প্রাপ্তি বিজ্ঞপ্তি জমা দিতে পারবেন। প্রতিটি পোস্ট অ্যাডমিনের অনুমোদনের পর প্রকাশিত হবে।
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                handleClose();
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="min-h-[42px] flex items-center gap-2 rounded-xl bg-sky-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-sky-800"
            >
              <LogIn className="h-4 w-4" /> লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => {
                handleClose();
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              নতুন অ্যাকাউন্ট খুলুন
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type: Lost vs Found */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setReportType('lost')}
                  className={`rounded-xl border py-2.5 text-xs font-extrabold transition-colors ${
                    reportType === 'lost'
                      ? 'border-red-600 bg-red-600 text-white shadow'
                      : 'border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  হারিয়ে গেছে (Lost)
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('found')}
                  className={`rounded-xl border py-2.5 text-xs font-extrabold transition-colors ${
                    reportType === 'found'
                      ? 'border-blue-700 bg-blue-700 text-white shadow'
                      : 'border-slate-300 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  পাওয়া গেছে (Found)
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  সংক্ষিপ্ত শিরোনাম *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="যেমন: জাতীয় পরিচয়পত্র হারিয়েছে (বগুড়া সাতমাথা) / মানিব্যাগ পাওয়া গেছে"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* Category A-G & Subcategory */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ক্যাটাগরি (A–G) *</label>
                  <select
                    value={category}
                    onChange={e => handleCategoryChange(e.target.value as LostFoundCategory)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {LOST_FOUND_CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.code}. {c.nameBn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">সুনির্দিষ্ট আইটেম</label>
                  <select
                    value={subcategory}
                    onChange={e => setSubcategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {activeCatMeta.subcategories.map(sub => (
                      <option key={sub.slug} value={sub.slug}>
                        {sub.nameBn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Location + Landmark */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">স্থান (বিভাগ → জেলা → উপজেলা) *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={division}
                    onChange={e => handleDivisionChange(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {divisions.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <select
                    value={district}
                    onChange={e => handleDistrictChange(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {districts.map(dist => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                  <select
                    value={upazila}
                    onChange={e => setUpazila(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {upazilas.map(up => (
                      <option key={up} value={up}>{up}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={areaLandmark}
                  onChange={e => setAreaLandmark(e.target.value)}
                  placeholder="নির্দিষ্ট এলাকা / ল্যান্ডমার্ক (যেমন: সাতমাথা মোড় / বাস টার্মিনাল রোড)"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* Incident Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">ঘটনার তারিখ</label>
                  <input
                    type="date"
                    disabled={isDateUnknown}
                    value={incidentDate}
                    onChange={e => setIncidentDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDateUnknown}
                    onChange={e => setIsDateUnknown(e.target.checked)}
                    className="rounded text-sky-700"
                  />
                  <span>সঠিক তারিখ জানা নেই</span>
                </label>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিস্তারিত বিবরণ ও শনাক্তকরণের চিহ্ন *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="রঙ, ব্র্যান্ড, কোনো চিহ্ন বা নাম থাকলে লিখুন (সংবেদনশীল পূর্ণ নম্বর/তথ্য গোপন রাখা উত্তম)..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* Multi-Image Uploader with Blur Option */}
              <MultiImageUploader
                images={images}
                onChange={setImages}
                maxImages={5}
                entityType="lost_found"
                idToken={idToken}
                isBlurred={blurSensitiveImages}
                onToggleBlur={setBlurSensitiveImages}
                showBlurToggle
                presets={LOST_FOUND_CATEGORIES.slice(0, 6).map(c => ({ label: c.nameBn, url: c.defaultImage }))}
              />

              {/* Minor / Missing Person Guardian Consent */}
              {isMinorOrPerson && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30 space-y-3">
                  <div className="flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                    <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold">শিশু / নিখোঁজ ব্যক্তি সুরক্ষা ও অভিভাবক সম্মতি বাধ্যতামূলক</p>
                      <p className="mt-0.5">
                        স্বয়ংক্রিয়ভাবে ছবি ঝাপসা (Blur) রাখা হবে এবং ব্যক্তিগত ফোন নম্বর জনসম্মুখে গোপন থাকবে।
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">অভিভাবকের পূর্ণ নাম *</label>
                      <input
                        type="text"
                        required
                        value={guardianName}
                        onChange={e => setGuardianName(e.target.value)}
                        placeholder="মা/বাবা বা আইনগত অভিভাবকের নাম"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">অভিভাবকের ফোন নম্বর *</label>
                      <input
                        type="text"
                        required
                        value={guardianPhone}
                        onChange={e => setGuardianPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-bold text-amber-950 dark:text-amber-200 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={guardianConfirmed}
                      onChange={e => setGuardianConfirmed(e.target.checked)}
                      className="rounded text-amber-700"
                    />
                    <span>আমি অভিভাবকের সম্মতি ও প্রদত্ত তথ্যের সত্যতা নিশ্চিত করছি *</span>
                  </label>
                </div>
              )}

              {/* Contact & Privacy */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">যোগাযোগের ফোন নম্বর</label>
                    <input
                      type="text"
                      value={publisherPhone}
                      onChange={e => setPublisherPhone(e.target.value)}
                      placeholder="আপনার মোবাইল নম্বর"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিকল্প যোগাযোগ মাধ্যম (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      value={alternativeContact}
                      onChange={e => setAlternativeContact(e.target.value)}
                      placeholder="যেমন: স্থানীয় থানা / সাপোর্ট ডেস্ক"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={isMinorOrPerson}
                    checked={isMinorOrPerson ? false : showPhonePublicly}
                    onChange={e => setShowPhonePublicly(e.target.checked)}
                    className="rounded text-sky-700"
                  />
                  <span>
                    {isMinorOrPerson
                      ? 'সুরক্ষা নীতিমালার কারণে ফোন নম্বর গোপন রাখা হয়েছে'
                      : 'আমার ফোন নম্বরটি বিজ্ঞপ্তিতে প্রদর্শন করুন (বন্ধ রাখলে শুধুমাত্র বিকল্প তথ্য দেখাবে)'}
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-sky-900 dark:bg-sky-950/30 dark:border-sky-900 dark:text-sky-200">
                <ShieldAlert className="h-4 w-4 text-sky-700 shrink-0" />
                <span>বিজ্ঞপ্তিটি অ্যাডমিনের মডারেশন কিউতে জমা হবে এবং অনুমোদনের পরই লাইভ হবে।</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-700 py-3 text-xs font-extrabold text-white shadow-md hover:bg-sky-800 disabled:opacity-50"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{isSubmitting ? 'জমা হচ্ছে...' : 'অনুমোদনের জন্য বিজ্ঞপ্তি জমা দিন'}</span>
              </button>
        </form>
      )}
    </ResponsiveModal>
  );
};
