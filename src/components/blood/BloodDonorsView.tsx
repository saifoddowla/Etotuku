/**
 * @license
 * Akhanei (এখানেই) — Blood Donor Directory & Emergency Recipient Contact View
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import { BloodGroup } from '../../types';
import { Pagination } from '../common/Pagination';
import {
  Droplets,
  Phone,
  MapPin,
  Search,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Calendar,
  HeartHandshake
} from 'lucide-react';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const BloodDonorsView: React.FC = () => {
  const {
    bloodDonationRequests,
    searchBloodDonors,
    registerBloodDonor,
    requestBloodDonation
  } = useApp();

  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [activeMode, setActiveMode] = useState<'search' | 'register' | 'emergency'>('search');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedGroup, selectedDivision, selectedDistrict, activeMode]);

  // Donor registration form
  const [donorName, setDonorName] = useState('');
  const [donorGroup, setDonorGroup] = useState<BloodGroup>('O+');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorDivision, setDonorDivision] = useState('Dhaka');
  const [donorDistrict, setDonorDistrict] = useState('Dhaka');
  const [donorUpazila, setDonorUpazila] = useState('Dhanmondi');

  // Emergency blood request form
  const [patientName, setPatientName] = useState('');
  const [reqGroup, setReqGroup] = useState<BloodGroup>('O+');
  const [hospital, setHospital] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqDivision, setReqDivision] = useState('Dhaka');
  const [reqDistrict, setReqDistrict] = useState('Dhaka');
  const [unitsNeeded, setUnitsNeeded] = useState(1);
  const [urgencyNote, setUrgencyNote] = useState('');

  const divisions = Object.keys(BANGLADESH_GEO);
  const filterDistricts =
    selectedDivision !== 'all' ? Object.keys(BANGLADESH_GEO[selectedDivision] || {}) : [];
  const donorDistricts = Object.keys(BANGLADESH_GEO[donorDivision] || {});
  const donorUpazilas = BANGLADESH_GEO[donorDivision]?.[donorDistrict] || [];
  const reqDistricts = Object.keys(BANGLADESH_GEO[reqDivision] || {});

  const matchedDonors = searchBloodDonors(selectedGroup, selectedDistrict).filter(
    d => selectedDivision === 'all' || d.division === selectedDivision
  );

  const totalPages = Math.max(1, Math.ceil(matchedDonors.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDonors = matchedDonors.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const handleRegisterDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName || !donorPhone) return;
    registerBloodDonor({
      name: donorName,
      bloodGroup: donorGroup,
      phone: donorPhone,
      division: donorDivision,
      district: donorDistrict,
      upazila: donorUpazila,
      lastDonationDate: new Date().toISOString().slice(0, 10),
      isAvailable: true
    });
    setDonorName('');
    setDonorPhone('');
    setActiveMode('search');
  };

  const handleEmergencyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !hospital || !reqPhone) return;
    const res = await requestBloodDonation({
      patientName,
      bloodGroup: reqGroup,
      hospital,
      contactPhone: reqPhone,
      division: reqDivision,
      district: reqDistrict,
      unitsNeeded: Number(unitsNeeded) || 1,
      urgencyNote: urgencyNote.trim() || undefined
    });
    if (res.success) {
      setPatientName('');
      setHospital('');
      setReqPhone('');
      setUnitsNeeded(1);
      setUrgencyNote('');
      setActiveMode('search');
    }
  };

  return (
    <div className="py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 via-white to-orange-50 p-6 shadow-sm dark:border-red-900/50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-400">
              <Droplets className="h-4 w-4" />
              <span>সামাজিক দায়বদ্ধতা · ৬৪ জেলা ভেরিফায়েড ব্লাড ব্যাংক নেটওয়ার্ক</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              জরুরি রক্তদাতা অনুসন্ধান ও যোগাযোগ ডিরেক্টরি
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              সারা বাংলাদেশের ৬৪ জেলা ও উপজেলা ভিত্তিক স্বেচ্ছাসেবী রক্তদাতাদের সাথে সরাসরি ফোন ও হোয়াটসঅ্যাপে যোগাযোগ করুন অথবা নিজে রক্তদাতা হিসেবে নিবন্ধন করুন।
            </p>
          </div>

          {/* Action Mode Tabs */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveMode('search')}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                activeMode === 'search'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Search className="h-4 w-4" /> রক্তদাতা খুঁজুন
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('emergency')}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                activeMode === 'emergency'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'border border-orange-300 bg-white text-orange-700 hover:bg-orange-50 dark:border-slate-700 dark:bg-slate-800 dark:text-orange-400'
              }`}
            >
              <AlertCircle className="h-4 w-4" /> জরুরি রক্তের আবেদন
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('register')}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                activeMode === 'register'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'border border-blue-300 bg-white text-blue-800 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400'
              }`}
            >
              <UserPlus className="h-4 w-4" /> রক্তদাতা হিসেবে নিবন্ধন
            </button>
          </div>
        </div>
      </div>

      {/* MODE 1: SEARCH & LIST */}
      {activeMode === 'search' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="md:col-span-4 space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                রক্তের গ্রুপ নির্বাচন করুন
              </label>
              <select
                value={selectedGroup}
                onChange={e => setSelectedGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-red-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="all">সকল রক্তের গ্রুপ</option>
                {BLOOD_GROUPS.map(g => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                বিভাগ
              </label>
              <select
                value={selectedDivision}
                onChange={e => {
                  setSelectedDivision(e.target.value);
                  setSelectedDistrict('all');
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-red-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="all">সকল ৮টি বিভাগ</option>
                {divisions.map(div => (
                  <option key={div} value={div}>
                    {div} বিভাগ
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                জেলা
              </label>
              <select
                value={selectedDistrict}
                onChange={e => setSelectedDistrict(e.target.value)}
                disabled={selectedDivision === 'all'}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-red-600 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="all">
                  {selectedDivision === 'all' ? 'প্রথমে বিভাগ বেছে নিন' : `${selectedDivision}-এর সকল জেলা`}
                </option>
                {filterDistricts.map(dist => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {matchedDonors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <Droplets className="mx-auto h-10 w-10 text-red-500 mb-3" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                নির্বাচিত ফিল্টারে কোনো রক্তদাতা পাওয়া যায়নি
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                অনুগ্রহ করে সকল জেলা নির্বাচন করুন অথবা জরুরি রক্তের আবেদন পোস্ট করুন।
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedDonors.map(donor => (
                <div
                  key={donor.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {donor.name}
                        </h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          <span>
                            {donor.upazila}, {donor.district}
                          </span>
                        </p>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-sm font-extrabold text-white shadow-sm shrink-0">
                        {donor.bloodGroup}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <HeartHandshake className="h-3.5 w-3.5 text-blue-600" />
                          মোট রক্তদান:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {donor.totalDonations} বার
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-600" />
                          সর্বশেষ দান:
                        </span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {donor.lastDonationDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {donor.isAvailable ? 'রক্তদানে প্রস্তুত' : 'বিশ্রামে আছেন'}
                    </span>

                    <a
                      href={`tel:${donor.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors font-mono"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{donor.phone}</span>
                    </a>
                  </div>
                </div>
              ))}
              </div>
              <Pagination
                currentPage={safePage}
                totalItems={matchedDonors.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
                itemLabel="রক্তদাতা"
              />
            </>
          )}
          {/* Live Emergency Blood Requests Feed */}
          {bloodDonationRequests.length > 0 && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-5 dark:border-orange-900/40 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-orange-600" /> সাম্প্রতিক জরুরি রক্তের আবেদনসমূহ ({bloodDonationRequests.length}টি)
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveMode('emergency')}
                  className="text-xs font-bold text-orange-700 hover:underline dark:text-orange-400"
                >
                  + নতুন আবেদন পাঠান
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {bloodDonationRequests.slice(0, 6).map(req => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-orange-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                          রোগী: {req.patientName}
                        </h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                          {req.hospital} · {req.district}, {req.division}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-xs font-extrabold text-white shrink-0">
                        {req.bloodGroup}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-orange-700 dark:text-orange-400">
                        প্রয়োজন: {req.unitsNeeded} ব্যাগ
                      </span>
                      <a
                        href={`tel:${req.contactPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 font-mono font-bold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        <Phone className="h-3 w-3" /> {req.contactPhone}
                      </a>
                    </div>
                    {req.urgencyNote && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        নোট: {req.urgencyNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* MODE 2: REGISTER AS BLOOD DONOR */}
      {activeMode === 'register' && (
        <form
          onSubmit={handleRegisterDonor}
          className="max-w-2xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            স্বেচ্ছাসেবী রক্তদাতা হিসেবে নাম নিবন্ধন করুন
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">আপনার পূর্ণ নাম *</label>
              <input
                type="text"
                required
                value={donorName}
                onChange={e => setDonorName(e.target.value)}
                placeholder="যেমন: রাকিবুল ইসলাম"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">রক্তের গ্রুপ *</label>
              <select
                value={donorGroup}
                onChange={e => setDonorGroup(e.target.value as BloodGroup)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {BLOOD_GROUPS.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিভাগ *</label>
              <select
                value={donorDivision}
                onChange={e => {
                  const div = e.target.value;
                  setDonorDivision(div);
                  const firstDist = Object.keys(BANGLADESH_GEO[div] || {})[0] || '';
                  setDonorDistrict(firstDist);
                  setDonorUpazila(BANGLADESH_GEO[div]?.[firstDist]?.[0] || '');
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {divisions.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">জেলা *</label>
              <select
                value={donorDistrict}
                onChange={e => {
                  const dist = e.target.value;
                  setDonorDistrict(dist);
                  setDonorUpazila(BANGLADESH_GEO[donorDivision]?.[dist]?.[0] || '');
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {donorDistricts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">উপজেলা / থানা *</label>
              <select
                value={donorUpazila}
                onChange={e => setDonorUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {donorUpazilas.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">যোগাযোগের মোবাইল নম্বর *</label>
            <input
              type="text"
              required
              value={donorPhone}
              onChange={e => setDonorPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-700 py-3 text-xs font-bold text-white shadow hover:bg-blue-800 transition-colors"
          >
            রক্তদাতা ডিরেক্টরিতে যুক্ত হোন
          </button>
        </form>
      )}

      {/* MODE 3: EMERGENCY REQUEST */}
      {activeMode === 'emergency' && (
        <form
          onSubmit={handleEmergencyRequest}
          className="max-w-2xl mx-auto rounded-2xl border border-orange-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            জরুরি রক্তের প্রয়োজনে আবেদন পাঠান
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">রোগীর নাম *</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                placeholder="রোগীর পূর্ণ নাম"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">প্রয়োজনীয় রক্তের গ্রুপ *</label>
              <select
                value={reqGroup}
                onChange={e => setReqGroup(e.target.value as BloodGroup)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {BLOOD_GROUPS.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">হাসপাতাল ও ঠিকানা *</label>
              <input
                type="text"
                required
                value={hospital}
                onChange={e => setHospital(e.target.value)}
                placeholder="যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">যোগাযোগকারীর মোবাইল নম্বর *</label>
              <input
                type="text"
                required
                value={reqPhone}
                onChange={e => setReqPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">বিভাগ *</label>
              <select
                value={reqDivision}
                onChange={e => {
                  const div = e.target.value;
                  setReqDivision(div);
                  const firstDist = Object.keys(BANGLADESH_GEO[div] || {})[0] || '';
                  setReqDistrict(firstDist);
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {divisions.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">জেলা *</label>
              <select
                value={reqDistrict}
                onChange={e => setReqDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {reqDistricts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">প্রয়োজনীয় ব্যাগ (Units) *</label>
              <input
                type="number"
                min={1}
                max={10}
                required
                value={unitsNeeded}
                onChange={e => setUnitsNeeded(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">জরুরি নোট / কখন প্রয়োজন (ঐচ্ছিক)</label>
            <input
              type="text"
              value={urgencyNote}
              onChange={e => setUrgencyNote(e.target.value)}
              placeholder="যেমন: আজ বিকেল ৫টার মধ্যে জরুরি অপারেশনের জন্য প্রয়োজন..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors"
          >
            জরুরি রক্তের আবেদন ব্রডকাস্ট করুন
          </button>
        </form>
      )}
    </div>
  );
};
