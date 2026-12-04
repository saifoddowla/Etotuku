/**
 * @license
 * Akhanei.Com — TutorConnect Idempotent PostgreSQL Seeder (Class 1–11 Only)
 */

import { count, eq } from '../../db/sqlite-orm.ts';
import { db } from '../../db/index.ts';
import {
  tutorProfiles,
  tuitionPosts,
  tutorGuardianConsents,
  tutorReviews,
  systemSettingsTable
} from '../../db/schema.ts';
import type { TutorPaymentPolicy } from '../shared/types.ts';

export const DEFAULT_TUTOR_POLICY: TutorPaymentPolicy = {
  tutorConnectEnabled: true,
  verificationFeeEnabled: false,
  verificationFeeBdt: 0,
  featuredFeeEnabled: false,
  featuredFeeBdt: 0,
  commissionEnabled: false,
  commissionPercent: 0,
  requireAdminModerationForPosts: false,
  retentionDays: 90,
  authorizedPaymentChannels: {
    bkash: false,
    nagad: false,
    rocket: false,
    sslcommerz: false
  }
};

let tutorSeedPromise: Promise<void> | null = null;

export async function ensureTutorConnectSeeded(): Promise<void> {
  if (tutorSeedPromise) return tutorSeedPromise;

  tutorSeedPromise = (async () => {
    try {
      const existingPolicy = await db
        .select()
        .from(systemSettingsTable)
        .where(eq(systemSettingsTable.configKey, 'tutor_connect_policy'))
        .limit(1);

      if (existingPolicy.length === 0) {
        await db
          .insert(systemSettingsTable)
          .values({
            configKey: 'tutor_connect_policy',
            payload: DEFAULT_TUTOR_POLICY as unknown as Record<string, unknown>
          })
          .onConflictDoNothing();
      }

      const [{ value: tutorCount }] = await db.select({ value: count() }).from(tutorProfiles);
      if (tutorCount === 0) {
        await db
          .insert(tutorProfiles)
          .values([
            {
              externalId: 'tut_farhana_dhk',
              uid: 'demo_tutor_farhana',
              fullName: 'ফারহানা আক্তার',
              headline: 'গণিত, বিজ্ঞান ও ইংরেজি বিশেষজ্ঞ (৬ষ্ঠ–১০ম শ্রেণি)',
              bio: 'ঢাকা বিশ্ববিদ্যালয় থেকে ফলিত গণিতে স্নাতকোত্তর। গত ৬ বছর ধরে বাংলা মাধ্যম ও ইংলিশ ভার্সনের ৬ষ্ঠ থেকে ১০ম শ্রেণির শিক্ষার্থীদের যত্নসহকারে হোম ও অনলাইন টিউশন করাচ্ছি।',
              gender: 'female',
              avatarUrl: '/assets/images/tutor_hero_study_1795713075291.jpg',
              phone: '০১৭০০-০০০১০১ (যাচাইকৃত)',
              email: 'farhana.tutor@akhanei.com',
              division: 'Dhaka',
              district: 'Dhaka',
              upazila: 'Dhanmondi',
              localArea: 'ধানমন্ডি ২৭',
              curricula: ['বাংলা মাধ্যম', 'ইংলিশ ভার্সন'],
              classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
              subjects: ['গণিত', 'উচ্চতর গণিত', 'সাধারণ বিজ্ঞান', 'ইংরেজি'],
              tuitionModes: ['Home', 'Online', 'Both'],
              expectedSalaryBdt: 6500,
              experienceYears: 6,
              educationQualification: 'এম.এস.সি (ফলিত গণিত)',
              institution: 'ঢাকা বিশ্ববিদ্যালয়',
              availabilityDays: ['শনি', 'সোম', 'বুধ', 'বৃহঃ'],
              isVerified: true,
              verificationStatus: 'approved',
              isPublished: true,
              ratingAvg: 4.9,
              reviewsCount: 2,
              isDemo: true
            },
            {
              externalId: 'tut_rakib_mirpur',
              uid: 'demo_tutor_rakib',
              fullName: 'মোঃ রাকিবুল হাসান',
              headline: 'পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিত টিউটর (৮ম–১১শ শ্রেণি)',
              bio: 'বুয়েট তড়িৎ প্রকৌশল বিভাগের ৪র্থ বর্ষের শিক্ষার্থী। বাংলা মাধ্যম ও ইংলিশ ভার্সন শিক্ষার্থীদের বেসিক শক্তিশালী করতে অনলাইন হোয়াইটবোর্ড ও হোম টিউশন করাই।',
              gender: 'male',
              avatarUrl: '/assets/images/tutor_online_session_1795713076823.jpg',
              phone: '০১৭০০-০০০১০২ (যাচাইকৃত)',
              email: 'rakib.tutor@akhanei.com',
              division: 'Dhaka',
              district: 'Dhaka',
              upazila: 'Mirpur',
              localArea: 'মিরপুর ১০',
              curricula: ['বাংলা মাধ্যম', 'ইংলিশ ভার্সন'],
              classes: ['Class 8', 'Class 9', 'Class 10', 'Class 11'],
              subjects: ['পদার্থবিজ্ঞান', 'রসায়ন', 'উচ্চতর গণিত', 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)'],
              tuitionModes: ['Home', 'Online'],
              expectedSalaryBdt: 7500,
              experienceYears: 4,
              educationQualification: 'বি.এস.সি (ইইই চলমান)',
              institution: 'বুয়েট (BUET)',
              availabilityDays: ['রবি', 'মঙ্গল', 'বৃহঃ', 'শুক্র'],
              isVerified: true,
              verificationStatus: 'approved',
              isPublished: true,
              ratingAvg: 4.8,
              reviewsCount: 1,
              isDemo: true
            },
            {
              externalId: 'tut_nusrat_ctg',
              uid: 'demo_tutor_nusrat',
              fullName: 'নুসরাত জাহান তাবাসসুম',
              headline: 'ইংলিশ মিডিয়াম ও প্রাইমারি কেয়ার টিউটর (১ম–৮ম শ্রেণি)',
              bio: 'চট্টগ্রাম বিশ্ববিদ্যালয়ে ইংরেজি সাহিত্যে অধ্যয়নরত। ১ম থেকে ৮ম শ্রেণির ইংলিশ মিডিয়াম ও ইংলিশ ভার্সন শিক্ষার্থীদের ইংরেজি রিডিং, গ্রামার ও গণিতে বিশেষ যত্ন নেওয়া হয়।',
              gender: 'female',
              avatarUrl: '/assets/images/tutor_verified_avatar_1795713080258.jpg',
              phone: '০১৭০০-০০০১০৩ (যাচাইকৃত)',
              email: 'nusrat.tutor@akhanei.com',
              division: 'Chittagong',
              district: 'Chittagong',
              upazila: 'Panchlaish',
              localArea: 'পাঁচলাইশ',
              curricula: ['ইংলিশ মিডিয়াম', 'ইংলিশ ভার্সন'],
              classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
              subjects: ['ইংরেজি', 'গণিত', 'সাধারণ বিজ্ঞান', 'সকল বিষয় (All Subjects)'],
              tuitionModes: ['Home', 'Online', 'Both'],
              expectedSalaryBdt: 6000,
              experienceYears: 3,
              educationQualification: 'বি.এ অনার্স (ইংরেজি)',
              institution: 'চট্টগ্রাম বিশ্ববিদ্যালয়',
              availabilityDays: ['শনি', 'রবি', 'সোম', 'বুধ'],
              isVerified: true,
              verificationStatus: 'approved',
              isPublished: true,
              ratingAvg: 5.0,
              reviewsCount: 1,
              isDemo: true
            },
            {
              externalId: 'tut_mahmud_sylhet',
              uid: 'demo_tutor_mahmud',
              fullName: 'মাওলানা মাহমুদুল করিম',
              headline: 'মাদ্রাসা ও সাধারণ শিক্ষা বিষয়ক টিউটর (১ম–১০ম শ্রেণি)',
              bio: 'আরবি, কুরআন তিলাওয়াত (তাজবীদসহ), বাংলা, ইংরেজি এবং দাখিল স্তরের গণিত ও ইসলাম শিক্ষা বিষয়ে ৭ বছরের বাস্তব অভিজ্ঞতা।',
              gender: 'male',
              avatarUrl: '/assets/images/tutor_mahmud_portrait_1796073001.jpg',
              phone: '০১৭০০-০০০১০৪ (যাচাইকৃত)',
              email: 'mahmud.tutor@akhanei.com',
              division: 'Sylhet',
              district: 'Sylhet',
              upazila: 'Sylhet Sadar',
              localArea: 'জিন্দাবাজার',
              curricula: ['মাদ্রাসা', 'বাংলা মাধ্যম'],
              classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
              subjects: ['আরবি ও কুরআন শিক্ষা', 'ইসলাম ও নৈতিক শিক্ষা', 'বাংলা', 'গণিত'],
              tuitionModes: ['Home', 'Online'],
              expectedSalaryBdt: 4500,
              experienceYears: 7,
              educationQualification: 'কামিল (হাদিস ও আরবি)',
              institution: 'সিলেট সরকারি আলিয়া মাদ্রাসা',
              availabilityDays: ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ'],
              isVerified: true,
              verificationStatus: 'approved',
              isPublished: true,
              ratingAvg: 4.9,
              reviewsCount: 1,
              isDemo: true
            }
          ])
          .onConflictDoNothing();

        await db
          .insert(tutorReviews)
          .values([
            {
              externalId: 'rev_demo_1',
              tutorUid: 'demo_tutor_farhana',
              tutorProfileId: 'tut_farhana_dhk',
              reviewerUid: 'demo_guardian_1',
              reviewerName: 'তানজিনা আহমেদ (অভিভাবক)',
              rating: 5,
              comment: 'আমার মেয়ের ৯ম শ্রেণির গণিতের ভীতি একদম কেটে গেছে। অত্যন্ত নিয়মিত ও যত্নশীল শিক্ষক।'
            },
            {
              externalId: 'rev_demo_2',
              tutorUid: 'demo_tutor_rakib',
              tutorProfileId: 'tut_rakib_mirpur',
              reviewerUid: 'demo_guardian_2',
              reviewerName: 'মোঃ সাইফুল ইসলাম (অভিভাবক)',
              rating: 5,
              comment: 'পদার্থবিজ্ঞানের প্রতিটি অধ্যায় হাতে-কলমে বুঝিয়ে দেন। অসাধারণ পড়ানোর ধরন।'
            }
          ])
          .onConflictDoNothing();
      }

      // Ensure Mahmud gets his unique portrait even on pre-seeded DBs
      await db
        .update(tutorProfiles)
        .set({ avatarUrl: '/assets/images/tutor_mahmud_portrait_1796073001.jpg' })
        .where(eq(tutorProfiles.externalId, 'tut_mahmud_sylhet'));

      // Extra TutorConnect Profile (Post #29 of 30) — Strictly Class 1–8
      await db
        .insert(tutorProfiles)
        .values([
          {
            externalId: 'tut_extra_329',
            uid: 'demo_tutor_sadia_khl',
            fullName: 'সাদিয়া ইসলাম মিম',
            headline: 'প্রাথমিক ও মাধ্যমিক বাংলা, ইংরেজি ও সাধারণ বিজ্ঞান টিউটর (১ম–৮ম শ্রেণি)',
            bio: 'খুলনা বিশ্ববিদ্যালয়ের ইংরেজি ও শিক্ষা গবেষণা বিভাগের স্নাতক। ১ম থেকে ৮ম শ্রেণির বাংলা মাধ্যম ও ইংলিশ ভার্সনের শিক্ষার্থীদের সৃজনশীল লেখা, গণিত ও ইংরেজি বেসিক মজবুত করতে যত্নসহকারে পড়াই।',
            gender: 'female',
            avatarUrl: '/assets/images/tutor_sadia_portrait_1796073002.jpg',
            phone: '০১৭০০-০০০৩২৯ (যাচাইকৃত)',
            email: 'sadia.tutor@akhanei.com',
            division: 'Khulna',
            district: 'Khulna',
            upazila: 'Sonadanga',
            localArea: 'সোনাডাঙ্গা আবাসিক এলাকা',
            curricula: ['বাংলা মাধ্যম', 'ইংলিশ ভার্সন'],
            classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8'],
            subjects: ['বাংলা', 'ইংরেজি', 'গণিত', 'সাধারণ বিজ্ঞান'],
            tuitionModes: ['Home', 'Online', 'Both'],
            expectedSalaryBdt: 5000,
            experienceYears: 4,
            educationQualification: 'বি.এ অনার্স (ইংরেজি)',
            institution: 'খুলনা বিশ্ববিদ্যালয়',
            availabilityDays: ['শনি', 'সোম', 'বুধ', 'বৃহঃ'],
            isVerified: true,
            verificationStatus: 'approved',
            isPublished: true,
            ratingAvg: 4.95,
            reviewsCount: 3,
            isDemo: false
          },
          {
            externalId: 'tut_batch2_429',
            uid: 'demo_tutor_tanvir_dhk',
            fullName: 'তানভীর মাহমুদ',
            headline: 'পদার্থবিজ্ঞান ও গণিত বিশেষজ্ঞ টিউটর (৬ষ্ঠ–১০ম শ্রেণি)',
            bio: 'ঢাকা বিশ্ববিদ্যালয়ের পদার্থবিজ্ঞান বিভাগ থেকে স্নাতকোত্তর সম্পন্ন। ৬ষ্ঠ থেকে ১০ম শ্রেণির বাংলা মাধ্যম ও ইংলিশ ভার্সনের শিক্ষার্থীদের সৃজনশীল গাণিতিক সমস্যা ও বোর্ড পরীক্ষার প্রস্তুতিতে ৬ বছরের অভিজ্ঞতা।',
            gender: 'male',
            avatarUrl: '/assets/images/tutor_tanvir_portrait_429.jpg',
            phone: '০১৭০০-০০০৪২৯ (যাচাইকৃত)',
            email: 'tanvir.tutor@akhanei.com',
            division: 'Dhaka',
            district: 'Dhaka',
            upazila: 'Uttara',
            localArea: 'সেক্টর ১০, উত্তরা',
            curricula: ['বাংলা মাধ্যম', 'ইংলিশ ভার্সন'],
            classes: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
            subjects: ['পদার্থবিজ্ঞান', 'গণিত', 'উচ্চতর গণিত', 'সাধারণ বিজ্ঞান'],
            tuitionModes: ['Home', 'Online', 'Both'],
            expectedSalaryBdt: 7000,
            experienceYears: 6,
            educationQualification: 'এম.এস.সি (পদার্থবিজ্ঞান)',
            institution: 'ঢাকা বিশ্ববিদ্যালয়',
            availabilityDays: ['শনি', 'রবি', 'মঙ্গল', 'বৃহঃ'],
            isVerified: true,
            verificationStatus: 'approved',
            isPublished: true,
            ratingAvg: 4.9,
            reviewsCount: 4,
            isDemo: false
          }
        ])
        .onConflictDoNothing();

      const [{ value: postCount }] = await db.select({ value: count() }).from(tuitionPosts);
      if (postCount === 0) {
        const seededPosts = [
          {
            externalId: 'post_dhk_math_09',
            guardianUid: 'demo_guardian_1',
            guardianName: 'তানজিনা আহমেদ',
            guardianPhone: '01700000201',
            studentLabel: '৯ম শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
            isMinorStudent: true,
            consentRecordId: 'cons_seed_1',
            title: 'ধানমন্ডিতে ৯ম শ্রেণির গণিত ও ইংরেজির জন্য অভিজ্ঞ নারী টিউটর প্রয়োজন',
            subject: 'গণিত',
            classes: ['Class 9'],
            curriculum: 'বাংলা মাধ্যম',
            preferredTutorGender: 'female',
            daysPerWeek: 4,
            tuitionMode: 'Home',
            division: 'Dhaka',
            district: 'Dhaka',
            upazila: 'Dhanmondi',
            localArea: 'ধানমন্ডি ২৭',
            salaryMinBdt: 6000,
            salaryMaxBdt: 7500,
            requiredQualifications: 'স্বনামধন্য বিশ্ববিদ্যালয়ের শিক্ষার্থী বা স্নাতক, অভিজ্ঞ',
            instructions: 'বিকাল ৪:৩০ থেকে ৬:০০টার মধ্যে বাসায় এসে পড়াতে হবে। প্রথমে ২ দিন ডেমো ক্লাস।',
            status: 'active',
            isFeatured: true,
            isDemo: true,
            applicantsCount: 2
          },
          {
            externalId: 'post_uttara_ev_05',
            guardianUid: 'demo_guardian_2',
            guardianName: 'মাহমুদুর রহমান',
            guardianPhone: '01700000202',
            studentLabel: '৫ম শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
            isMinorStudent: true,
            consentRecordId: 'cons_seed_2',
            title: 'উত্তরা সেক্টর-৭ এ ইংলিশ ভার্সন ৫ম শ্রেণির সকল বিষয়ের টিউটর চাই',
            subject: 'সকল বিষয় (All Subjects)',
            classes: ['Class 5'],
            curriculum: 'ইংলিশ ভার্সন',
            preferredTutorGender: 'any',
            daysPerWeek: 5,
            tuitionMode: 'Home',
            division: 'Dhaka',
            district: 'Dhaka',
            upazila: 'Uttara',
            localArea: 'সেক্টর ৫–৯',
            salaryMinBdt: 5000,
            salaryMaxBdt: 6500,
            requiredQualifications: 'ইংলিশ ভার্সন ব্যাকগ্রাউন্ড অগ্রাধিকার পাবে',
            instructions: 'সন্ধ্যা ৬টায় পড়াতে হবে। হাতের লেখা ও ইংরেজি কথোপকথনে গুরুত্ব দিতে হবে।',
            status: 'active',
            isFeatured: true,
            isDemo: true,
            applicantsCount: 1
          },
          {
            externalId: 'post_online_phy_11',
            guardianUid: 'demo_guardian_3',
            guardianName: 'ফারুক হোসেন',
            guardianPhone: '01700000203',
            studentLabel: 'একাদশ শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
            isMinorStudent: true,
            consentRecordId: 'cons_seed_3',
            title: 'একাদশ (Class 11) পদার্থবিজ্ঞান ও উচ্চতর গণিতের অনলাইন টিউটর প্রয়োজন',
            subject: 'পদার্থবিজ্ঞান',
            classes: ['Class 11'],
            curriculum: 'বাংলা মাধ্যম',
            preferredTutorGender: 'male',
            daysPerWeek: 3,
            tuitionMode: 'Online',
            division: 'Rajshahi',
            district: 'Rajshahi',
            upazila: 'Boalia',
            localArea: 'উপশহর',
            salaryMinBdt: 4500,
            salaryMaxBdt: 6000,
            requiredQualifications: 'বুয়েট / রুয়েট / কুয়েট / চুয়েট বা বিজ্ঞান বিভাগের অভিজ্ঞ টিউটর',
            instructions: 'জুম বা গুগল মিটে ডিজিটাল হোয়াইটবোর্ড ব্যবহার করে ক্লাস নিতে হবে।',
            status: 'active',
            isFeatured: false,
            isDemo: true,
            applicantsCount: 3
          },
          {
            externalId: 'post_madrasa_07',
            guardianUid: 'demo_guardian_4',
            guardianName: 'আবদুল করিম',
            guardianPhone: '01700000204',
            studentLabel: '৭ম শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
            isMinorStudent: true,
            consentRecordId: 'cons_seed_4',
            title: 'সিলেটে মাদ্রাসা ৭ম শ্রেণির আরবি, কুরআন ও ইংরেজি টিউটর প্রয়োজন',
            subject: 'আরবি ও কুরআন শিক্ষা',
            classes: ['Class 7'],
            curriculum: 'মাদ্রাসা',
            preferredTutorGender: 'male',
            daysPerWeek: 5,
            tuitionMode: 'Both',
            division: 'Sylhet',
            district: 'Sylhet',
            upazila: 'Sylhet Sadar',
            localArea: 'আম্বরখানা',
            salaryMinBdt: 4000,
            salaryMaxBdt: 5000,
            requiredQualifications: 'ফাজিল / কামিল অথবা বিশ্ববিদ্যালয়ের আরবি বিভাগের শিক্ষার্থী',
            instructions: 'তাজবীদসহ কুরআন ও দাখিল সিলেবাস অনুযায়ী ইংরেজি গাইড করতে হবে।',
            status: 'active',
            isFeatured: false,
            isDemo: true,
            applicantsCount: 1
          }
        ];

        await db.insert(tuitionPosts).values(seededPosts).onConflictDoNothing();
        await db
          .insert(tutorGuardianConsents)
          .values(
            seededPosts.map(p => ({
              externalId: p.consentRecordId,
              postId: p.externalId,
              guardianUid: p.guardianUid,
              guardianName: p.guardianName,
              guardianPhone: p.guardianPhone,
              studentClass: p.classes[0],
              relationship: 'guardian',
              consentAccepted: true,
              emergencyPolicyAccepted: true,
              status: 'verified'
            }))
          )
          .onConflictDoNothing();
      }

      // Extra Tuition Post (Post #30 of 30) — Strictly Class 6
      const extraPost = {
        externalId: 'post_extra_330',
        guardianUid: 'demo_guardian_5',
        guardianName: 'ডা. শিরীন আক্তার',
        guardianPhone: '01700000330',
        studentLabel: '৬ষ্ঠ শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
        isMinorStudent: true,
        consentRecordId: 'cons_extra_330',
        title: 'বগুড়া জলেশ্বরীতলায় ৬ষ্ঠ শ্রেণির গণিত, বিজ্ঞান ও ইংরেজির জন্য হোম টিউটর প্রয়োজন',
        subject: 'গণিত ও ইংরেজি',
        classes: ['Class 6'],
        curriculum: 'ইংলিশ ভার্সন',
        preferredTutorGender: 'female',
        daysPerWeek: 4,
        tuitionMode: 'Home',
        division: 'Rajshahi',
        district: 'Bogra',
        upazila: 'Bogra Sadar',
        localArea: 'জলেশ্বরীতলা রোড',
        salaryMinBdt: 4500,
        salaryMaxBdt: 5500,
        requiredQualifications: 'সরকারি মেডিকেল বা বিশ্ববিদ্যালয়ের অভিজ্ঞ শিক্ষার্থী অগ্রাধিকার পাবে',
        instructions: 'বিকাল ৫টায় পড়াতে হবে। সাপ্তাহিক ক্লাস টেস্ট ও নোট অনুশীলনের ব্যবস্থা থাকতে হবে।',
        status: 'active',
        isFeatured: true,
        isDemo: false,
        applicantsCount: 1
      };
      await db.insert(tuitionPosts).values([extraPost]).onConflictDoNothing();
      await db
        .insert(tutorGuardianConsents)
        .values([
          {
            externalId: extraPost.consentRecordId,
            postId: extraPost.externalId,
            guardianUid: extraPost.guardianUid,
            guardianName: extraPost.guardianName,
            guardianPhone: extraPost.guardianPhone,
            studentClass: extraPost.classes[0],
            relationship: 'guardian',
            consentAccepted: true,
            emergencyPolicyAccepted: true,
            status: 'verified'
          }
        ])
        .onConflictDoNothing();

      // Batch 2 Tuition Post (Post #30 of Batch 2) — Strictly Class 8
      const batch2Post = {
        externalId: 'post_batch2_430',
        guardianUid: 'demo_guardian_6',
        guardianName: 'নাজমুল হক চৌধুরী',
        guardianPhone: '01700000430',
        studentLabel: '৮ম শ্রেণির শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)',
        isMinorStudent: true,
        consentRecordId: 'cons_batch2_430',
        title: 'চট্টগ্রাম হালিশহরে ৮ম শ্রেণির গণিত, বিজ্ঞান ও ইংরেজি হোম টিউটর প্রয়োজন',
        subject: 'গণিত ও বিজ্ঞান',
        classes: ['Class 8'],
        curriculum: 'বাংলা মাধ্যম',
        preferredTutorGender: 'male',
        daysPerWeek: 4,
        tuitionMode: 'Home',
        division: 'Chittagong',
        district: 'Chittagong',
        upazila: 'Halishahar',
        localArea: 'হালিশহর কে-ব্লক',
        salaryMinBdt: 5000,
        salaryMaxBdt: 6000,
        requiredQualifications: 'চুয়েট বা চট্টগ্রাম বিশ্ববিদ্যালয়ের বিজ্ঞান বিভাগের অভিজ্ঞ শিক্ষার্থী',
        instructions: 'সন্ধ্যা ৬:৩০ থেকে ৮:০০টা পর্যন্ত বাসায় এসে পড়াতে হবে। সপ্তাহে ১ দিন মডেল টেস্ট নিতে হবে।',
        status: 'active',
        isFeatured: true,
        isDemo: false,
        applicantsCount: 2
      };
      await db.insert(tuitionPosts).values([batch2Post]).onConflictDoNothing();
      await db
        .insert(tutorGuardianConsents)
        .values([
          {
            externalId: batch2Post.consentRecordId,
            postId: batch2Post.externalId,
            guardianUid: batch2Post.guardianUid,
            guardianName: batch2Post.guardianName,
            guardianPhone: batch2Post.guardianPhone,
            studentClass: batch2Post.classes[0],
            relationship: 'guardian',
            consentAccepted: true,
            emergencyPolicyAccepted: true,
            status: 'verified'
          }
        ])
        .onConflictDoNothing();
    } catch (err) {
      console.error('TutorConnect seed error:', err);
    }
  })();

  return tutorSeedPromise;
}
