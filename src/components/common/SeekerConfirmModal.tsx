/**
 * @license
 * Akhanei (এখানেই) — Once-Per-Term Seeker Confirmation Modal
 * Collects minimal seeker contact details once per term so subsequent searches & contacts require zero re-entry.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { ResponsiveModal } from './ResponsiveModal';
import { ShieldCheck, UserCheck, Sparkles, Phone, MapPin } from 'lucide-react';

export const SeekerConfirmModal: React.FC = () => {
  const {
    isSeekerModalOpen,
    setIsSeekerModalOpen,
    confirmSeekerProfile,
    currentUser
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [preferredDistrict, setPreferredDistrict] = useState('Dhaka');
  const [intentNote, setIntentNote] = useState('ভাড়া ও পুরাতন/নতুন পণ্য অনুসন্ধান');

  useEffect(() => {
    if (isSeekerModalOpen && currentUser) {
      setName(prev => prev || currentUser.name);
      setPhone(prev => prev || currentUser.phone);
      setEmail(prev => prev || currentUser.email);
    }
  }, [isSeekerModalOpen, currentUser]);

  const allDistricts = Object.values(BANGLADESH_GEO).flatMap(dMap => Object.keys(dMap));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    confirmSeekerProfile({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      preferredDistrict,
      intentNote
    });
  };

  return (
    <ResponsiveModal
      isOpen={isSeekerModalOpen}
      onClose={() => setIsSeekerModalOpen(false)}
      maxWidthClass="max-w-md"
      badge={
        <div className="inline-flex items-center gap-1.5 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-900 dark:bg-blue-950 dark:text-blue-300">
          <UserCheck className="h-3.5 w-3.5" /> গ্রহীতা কনফার্মেশন (প্রতি টার্মে মাত্র ১ বার)
        </div>
      }
      title="আপনার সামান্য পরিচিতি নিশ্চিত করুন"
      subtitle="একবার তথ্য দিলে এই পুরো টার্মে আর পুনরায় তথ্য চাওয়া হবে না এবং আপনার সার্চ ও যোগাযোগের ফলাফল সংরক্ষিত থাকবে।"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
            আপনার নাম *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="যেমন: তানভিরুল ইসলাম"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
            <Phone className="h-3.5 w-3.5 text-blue-700" /> মোবাইল নম্বর *
          </label>
          <input
            type="text"
            required
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-orange-600" /> পছন্দের জেলা *
            </label>
            <select
              value={preferredDistrict}
              onChange={e => setPreferredDistrict(e.target.value)}
              aria-label="পছন্দের জেলা"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {allDistricts.map(dist => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              ইমেইল (ঐচ্ছিক)
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seeker@gmail.com"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
            কি খুঁজছেন / সংক্ষিপ্ত নোট
          </label>
          <input
            type="text"
            value={intentNote}
            onChange={e => setIntentNote(e.target.value)}
            placeholder="যেমন: মিরপুরে ফ্যামিলি ফ্ল্যাট ভাড়া বা পুরাতন ল্যাপটপ"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200 flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
          <span>
            একবার নিশ্চিত করলে পরবর্তী যেকোনো সার্চ, ভাড়া আলোচনা ও বিক্রেতার সাথে সরাসরি যোগাযোগ স্বয়ংক্রিয়ভাবে চলবে।
          </span>
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-extrabold text-white shadow-md hover:bg-blue-800 transition-colors"
        >
          <Sparkles className="h-4 w-4" />
          <span>নিশ্চিত করুন ও এগিয়ে যান</span>
        </button>
      </form>
    </ResponsiveModal>
  );
};
