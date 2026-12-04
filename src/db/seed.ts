/**
 * @license
 * Akhanei (এখানেই) — Idempotent Non-Destructive PostgreSQL Seeder
 * Inserts initial categories, products, classifieds, rentals, lost & found announcements,
 * directory, blood donors, commission rules, ledger, SEO configs, and settings ONLY when missing.
 */

import { count, eq } from './sqlite-orm.ts';
import { db } from './index.ts';
import {
  users,
  categories,
  digitalProducts,
  classifiedListings,
  rentalListings,
  lostFoundAnnouncements,
  businessDirectory,
  bloodDonors,
  commissionRules,
  adBookings,
  advertiserKyc,
  financialLedger,
  searchHistoryRecords,
  seoConfigs,
  systemSettingsTable,
  homepageSectionsTable,
  adPlacementsTable,
  userRoleAssignments
} from './schema.ts';
import {
  INITIAL_USERS,
  INITIAL_PRODUCTS,
  INITIAL_CLASSIFIEDS,
  INITIAL_RENTALS,
  INITIAL_DIRECTORY,
  INITIAL_BLOOD_DONORS,
  INITIAL_COMMISSION_RULES,
  INITIAL_AD_BOOKINGS,
  INITIAL_AD_PLACEMENTS,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_KYC_DOCS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_SEARCH_HISTORY,
  INITIAL_SETTINGS
} from '../data/mockInitialData.ts';
import { buildInitialDynamicCategories } from '../data/masterCategories.ts';
import {
  INITIAL_LOST_FOUND_DEMOS,
  ENRICHED_CLASSIFIED_SAMPLES,
  ENRICHED_RENTAL_SAMPLES,
  INITIAL_SEO_CONFIGS
} from '../data/lostFoundAndEnrichedSamples.ts';
import {
  NICHE_DIGITAL_PRODUCTS,
  NICHE_CLASSIFIED_LISTINGS,
  NICHE_RENTAL_LISTINGS,
  NICHE_LOST_FOUND_POSTS
} from '../data/nicheCatalogBatch.ts';
import {
  EXTRA_DIGITAL_PRODUCTS,
  EXTRA_CLASSIFIED_LISTINGS,
  EXTRA_RENTAL_LISTINGS,
  EXTRA_LOST_FOUND_POSTS,
  EXTRA_BUSINESS_DIRECTORY
} from '../data/extraThirtyPostsBatch.ts';
import {
  BATCH2_DIGITAL_PRODUCTS,
  BATCH2_CLASSIFIED_LISTINGS,
  BATCH2_RENTAL_LISTINGS,
  BATCH2_LOST_FOUND_POSTS,
  BATCH2_BUSINESS_DIRECTORY
} from '../data/batchTwoThirtyPosts.ts';

let seedPromise: Promise<void> | null = null;

function slugify(input: string, fallback: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean ? `${clean}-${fallback}` : fallback;
}

const LEGACY_RENTAL_CAT_MAP: Record<string, string> = {
  room_seat: 'house_accommodation',
  house_flat: 'house_accommodation',
  land_warehouse_space: 'land_space_structures',
  shop_hotel_business: 'shop_commercial_business',
  vehicle_bike: 'vehicles_transport',
  digital_tech: 'digital_assets_services',
  livestock_pets: 'livestock_pets_animals',
  other_rental: 'other_legal_rentals'
};

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      // 1. Users (non-destructive onConflictDoNothing)
      const [{ value: userCount }] = await db.select({ value: count() }).from(users);
      if (userCount === 0) {
        await db
          .insert(users)
          .values(
            INITIAL_USERS.map(u => ({
              uid: u.id,
              name: u.name,
              email: u.email,
              phone: u.phone,
              role: u.role,
              roles: u.roles,
              walletBalancePaisa: u.walletBalancePaisa,
              isKycVerified: u.isKycVerified,
              vendorStatus: u.vendorStatus || null,
              advertiserKycStatus: u.advertiserKycStatus || null,
              referralCode: u.referralCode
            }))
          )
          .onConflictDoNothing();
      }

      // 2. Unified Dynamic Categories (New, Used, Rental A-W)
      const [{ value: catCount }] = await db.select({ value: count() }).from(categories);
      if (catCount === 0) {
        const dynamicCats = buildInitialDynamicCategories();
        await db
          .insert(categories)
          .values(
            dynamicCats.map(c => ({
              slug: c.slug,
              parentSlug: c.parentSlug || null,
              listingType: c.listingType,
              nameBn: c.nameBn,
              nameEn: c.nameEn,
              iconName: c.iconName,
              imageUrl: c.imageUrl || null,
              sortOrder: c.sortOrder,
              isActive: c.isActive,
              customFields: c.customFields,
              pricingMethods: c.pricingMethods || [],
              seoTitle: c.nameBn,
              seoDescription: c.nameEn
            }))
          )
          .onConflictDoNothing();
      }

      // 3. Digital Products (Initial + Niche + Extra + Batch 2)
      const [{ value: prodCount }] = await db.select({ value: count() }).from(digitalProducts);
      const productsToEnsure =
        prodCount === 0
          ? [...INITIAL_PRODUCTS, ...NICHE_DIGITAL_PRODUCTS, ...EXTRA_DIGITAL_PRODUCTS, ...BATCH2_DIGITAL_PRODUCTS]
          : [...EXTRA_DIGITAL_PRODUCTS, ...BATCH2_DIGITAL_PRODUCTS];
      await db
        .insert(digitalProducts)
        .values(
          productsToEnsure.map(p => ({
            externalId: p.id,
            vendorId: p.vendorId,
            vendorName: p.vendorName,
            isPlatformOwned: p.isPlatformOwned,
            title: p.title,
            slug: p.slug,
            category: p.category,
            description: p.description,
            features: p.features,
            version: p.version,
            coverImage: p.coverImage,
            previewImages: p.previewImages,
            livePreviewUrl: p.livePreviewUrl || null,
            pricePaisa: p.pricePaisa,
            discountPricePaisa: p.discountPricePaisa || null,
            licenseTiers: p.licenseTiers,
            fileSizeMb: p.fileSizeMb,
            fileFormat: p.fileFormat,
            status: p.status,
            salesCount: p.salesCount,
            rating: p.rating,
            reviewsCount: p.reviewsCount,
            commissionOverridePercent: p.commissionOverridePercent ?? null,
            resellAllowed: p.resellAllowed,
            dropshipAllowed: p.dropshipAllowed,
            isDemo: p.isDemo ?? false
          }))
        )
        .onConflictDoNothing();

      await db
        .update(digitalProducts)
        .set({ previewImages: ['/assets/images/bengali_typography_poster_1794512638603.jpg'] })
        .where(eq(digitalProducts.externalId, 'prod_3'));

      // 4. Classified Listings (Initial + Enriched + Niche + Extra + Batch 2)
      const [{ value: adCount }] = await db.select({ value: count() }).from(classifiedListings);
      const adsToEnsure =
        adCount === 0
          ? [...INITIAL_CLASSIFIEDS, ...ENRICHED_CLASSIFIED_SAMPLES, ...NICHE_CLASSIFIED_LISTINGS, ...EXTRA_CLASSIFIED_LISTINGS, ...BATCH2_CLASSIFIED_LISTINGS]
          : [...EXTRA_CLASSIFIED_LISTINGS, ...BATCH2_CLASSIFIED_LISTINGS];
      await db
        .insert(classifiedListings)
        .values(
          adsToEnsure.map(a => ({
            externalId: a.id,
            listingType:
              a.listingType ||
              (a.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT'),
            userId: a.userId,
            sellerName: a.sellerName,
            sellerPhone: a.sellerPhone,
            sellerWhatsApp: a.sellerWhatsApp,
            title: a.title,
            slug: a.slug || slugify(a.title, a.id),
            category: a.category,
            subcategory: a.subcategory || null,
            brand: a.brand || null,
            model: a.model || null,
            purchaseYear: a.purchaseYear || null,
            usageDuration: a.usageDuration || null,
            defects: a.defects || null,
            videoUrl: a.videoUrl || null,
            division: a.division,
            district: a.district,
            upazila: a.upazila,
            pricePaisa: a.pricePaisa,
            isNegotiable: a.isNegotiable,
            condition: a.condition,
            description: a.description,
            images: a.images,
            status: a.status,
            isFeatured: a.isFeatured,
            isTopAd: a.isTopAd,
            isUrgent: a.isUrgent,
            isPublished: a.isPublished !== false,
            isDemo: a.isDemo ?? true,
            viewCount: a.viewCount,
            expiresAt: a.expiresAt
          }))
        )
        .onConflictDoNothing();

      // 5. Rental Listings (Initial + Enriched A-W + Extra + Batch 2)
      const [{ value: rentCount }] = await db.select({ value: count() }).from(rentalListings);
      const rentalsToEnsure =
        rentCount === 0
          ? [...INITIAL_RENTALS, ...ENRICHED_RENTAL_SAMPLES, ...NICHE_RENTAL_LISTINGS, ...EXTRA_RENTAL_LISTINGS, ...BATCH2_RENTAL_LISTINGS]
          : [...EXTRA_RENTAL_LISTINGS, ...BATCH2_RENTAL_LISTINGS];
      await db
        .insert(rentalListings)
        .values(
          rentalsToEnsure.map(r => ({
            externalId: r.id,
            listingType: 'RENTAL',
            userId: r.userId,
            ownerName: r.ownerName,
            ownerPhone: r.ownerPhone,
            ownerWhatsApp: r.ownerWhatsApp,
            ownerEmail: r.ownerEmail || null,
            ownerAddress: r.ownerAddress || null,
            ownerNidLast4: r.ownerNidLast4 || null,
            title: r.title,
            slug: r.slug || slugify(r.title, r.id),
            category: LEGACY_RENTAL_CAT_MAP[r.category] || r.category,
            subcategory: r.subcategory || null,
            subTypeLabel: r.subTypeLabel,
            division: r.division,
            district: r.district,
            upazila: r.upazila,
            rentAmountPaisa: r.rentAmountPaisa,
            rentBasis: r.rentBasis,
            pricingTerm: r.pricingTerm,
            advanceType: r.advanceType || 'negotiable',
            advanceAmountPaisa: r.advanceAmountPaisa || null,
            securityDepositPaisa: r.securityDepositPaisa || null,
            isDepositRefundable: r.isDepositRefundable ?? true,
            minDurationLabel: r.minDurationLabel || null,
            deliveryChargePaisa: r.deliveryChargePaisa || null,
            installationChargePaisa: r.installationChargePaisa || null,
            damagePolicy: r.damagePolicy || null,
            lateReturnPolicy: r.lateReturnPolicy || null,
            rentalAgreement: r.rentalAgreement || null,
            advanceNote: r.advanceNote,
            description: r.description,
            images: r.images,
            isPublished: r.isPublished,
            isDemo: r.isDemo ?? true,
            status: r.status,
            isFeatured: r.isFeatured,
            viewCount: r.viewCount
          }))
        )
        .onConflictDoNothing();

      // 6. Lost & Found Announcements (Initial + Niche + Extra + Batch 2)
      const [{ value: lfCount }] = await db.select({ value: count() }).from(lostFoundAnnouncements);
      const lfsToEnsure =
        lfCount === 0
          ? [...INITIAL_LOST_FOUND_DEMOS, ...NICHE_LOST_FOUND_POSTS, ...EXTRA_LOST_FOUND_POSTS, ...BATCH2_LOST_FOUND_POSTS]
          : [...EXTRA_LOST_FOUND_POSTS, ...BATCH2_LOST_FOUND_POSTS];
      await db
        .insert(lostFoundAnnouncements)
        .values(
          lfsToEnsure.map(lf => ({
            externalId: lf.id,
            slug: lf.slug,
            userId: lf.userId,
            publisherName: lf.publisherName,
            publisherPhone: lf.publisherPhone,
            showPhonePublicly: lf.showPhonePublicly,
            alternativeContact: lf.alternativeContact || null,
            reportType: lf.reportType,
            title: lf.title,
            category: lf.category,
            subcategory: lf.subcategory || null,
            division: lf.division,
            district: lf.district,
            upazila: lf.upazila,
            areaLandmark: lf.areaLandmark,
            incidentDate: lf.incidentDate || null,
            isDateUnknown: lf.isDateUnknown,
            description: lf.description,
            images: lf.images,
            blurSensitiveImages: lf.blurSensitiveImages,
            status: lf.status,
            isFeatured: lf.isFeatured,
            isDemo: lf.isDemo,
            approvedBy: lf.approvedBy || null,
            approvedAt: lf.approvedAt || null,
            recoveredAt: lf.recoveredAt || null,
            recoveryNote: lf.recoveryNote || null,
            approvalHistory: lf.approvalHistory,
            reportsCount: lf.reportsCount
          }))
        )
        .onConflictDoNothing();

      // 7. Business Directory, Blood Donors, Commission Rules, Ad Bookings, KYC, Ledger
      const [{ value: dirCount }] = await db.select({ value: count() }).from(businessDirectory);
      const dirsToEnsure =
        dirCount === 0
          ? [...INITIAL_DIRECTORY, ...EXTRA_BUSINESS_DIRECTORY, ...BATCH2_BUSINESS_DIRECTORY]
          : [...EXTRA_BUSINESS_DIRECTORY, ...BATCH2_BUSINESS_DIRECTORY];
      await db
        .insert(businessDirectory)
        .values(
          dirsToEnsure.map(d => ({
            externalId: d.id,
            businessName: d.businessName,
            category: d.category,
            division: d.division,
            district: d.district,
            address: d.address,
            phone: d.phone,
            whatsapp: d.whatsapp,
            email: d.email,
            website: d.website || null,
            description: d.description,
            logoUrl: d.logoUrl || null,
            isVerified: d.isVerified,
            isPremium: d.isPremium,
            establishedYear: d.establishedYear,
            rating: d.rating,
            reviewsCount: d.reviewsCount
          }))
        )
        .onConflictDoNothing();

      const [{ value: bloodCount }] = await db.select({ value: count() }).from(bloodDonors);
      if (bloodCount === 0) {
        await db
          .insert(bloodDonors)
          .values(
            INITIAL_BLOOD_DONORS.map(b => ({
              externalId: b.id,
              name: b.name,
              bloodGroup: b.bloodGroup,
              phone: b.phone,
              division: b.division,
              district: b.district,
              upazila: b.upazila,
              lastDonationDate: b.lastDonationDate,
              isAvailable: b.isAvailable,
              totalDonations: b.totalDonations
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: commCount }] = await db.select({ value: count() }).from(commissionRules);
      if (commCount === 0) {
        await db
          .insert(commissionRules)
          .values(
            INITIAL_COMMISSION_RULES.map(c => ({
              externalId: c.id,
              scope: c.scope,
              targetId: c.targetId || null,
              targetName: c.targetName,
              ratePercent: c.ratePercent,
              effectiveFrom: c.effectiveFrom,
              notes: c.notes,
              isActive: c.isActive
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: abCount }] = await db.select({ value: count() }).from(adBookings);
      if (abCount === 0) {
        await db
          .insert(adBookings)
          .values(
            INITIAL_AD_BOOKINGS.map(b => ({
              externalId: b.id,
              bookingCode: b.bookingCode,
              advertiserId: b.advertiserId,
              advertiserName: b.advertiserName,
              placementId: b.placementId,
              placementName: b.placementName,
              startDate: b.startDate,
              endDate: b.endDate,
              totalDays: b.totalDays,
              totalPricePaisa: b.totalPricePaisa,
              bannerImageUrl: b.bannerImageUrl,
              targetUrl: b.targetUrl,
              status: b.status,
              impressions: b.impressions,
              clicks: b.clicks,
              paymentMethod: b.paymentMethod,
              transactionReference: b.transactionReference
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: kycCount }] = await db.select({ value: count() }).from(advertiserKyc);
      if (kycCount === 0) {
        await db
          .insert(advertiserKyc)
          .values(
            INITIAL_KYC_DOCS.map(k => ({
              externalId: k.id,
              advertiserId: k.advertiserId,
              advertiserName: k.advertiserName,
              companyName: k.companyName || null,
              idType: k.idType,
              documentNumber: k.documentNumber,
              documentFileUrl: k.documentFileUrl,
              status: k.status,
              reviewedBy: k.reviewedBy || null,
              reviewedAt: k.reviewedAt || null
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: ledCount }] = await db.select({ value: count() }).from(financialLedger);
      if (ledCount === 0) {
        await db
          .insert(financialLedger)
          .values(
            INITIAL_LEDGER_ENTRIES.map(l => ({
              externalId: l.id,
              entryType: l.entryType,
              debitAccount: l.debitAccount,
              creditAccount: l.creditAccount,
              amountPaisa: l.amountPaisa,
              referenceId: l.referenceId,
              notes: l.notes,
              isAudited: l.isAudited
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: shCount }] = await db.select({ value: count() }).from(searchHistoryRecords);
      if (shCount === 0) {
        await db
          .insert(searchHistoryRecords)
          .values(
            INITIAL_SEARCH_HISTORY.map(s => ({
              externalId: s.id,
              dateKey: s.dateKey,
              seekerName: s.seekerName,
              seekerPhone: s.seekerPhone,
              seekerDistrict: s.seekerDistrict,
              section: s.section,
              query: s.query,
              combinedQueries: s.combinedQueries,
              matchedCount: s.matchedCount,
              combinedResultIds: s.combinedResultIds,
              combinedResultTitles: s.combinedResultTitles
            }))
          )
          .onConflictDoNothing();
      }

      // 8. SEO Configs & System Settings
      const [{ value: seoCount }] = await db.select({ value: count() }).from(seoConfigs);
      if (seoCount === 0) {
        await db
          .insert(seoConfigs)
          .values(
            INITIAL_SEO_CONFIGS.map(s => ({
              pageKey: s.pageKey,
              seoTitle: s.seoTitle,
              metaDescription: s.metaDescription,
              focusKeyword: s.focusKeyword,
              canonicalUrl: s.canonicalUrl,
              ogImage: s.ogImage,
              robotsDirective: s.robotsDirective,
              socialShareText: s.socialShareText || null
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: sysCount }] = await db.select({ value: count() }).from(systemSettingsTable);
      if (sysCount === 0) {
        await db
          .insert(systemSettingsTable)
          .values({
            configKey: 'primary_settings',
            payload: INITIAL_SETTINGS as unknown as Record<string, unknown>
          })
          .onConflictDoNothing();
      } else {
        const [existingRow] = await db
          .select()
          .from(systemSettingsTable)
          .where(eq(systemSettingsTable.configKey, 'primary_settings'))
          .limit(1);
        if (existingRow?.payload) {
          const cur = existingRow.payload as Record<string, unknown>;
          const nextPayload: Record<string, unknown> = { ...cur };
          let changed = false;
          if (!cur.platformName || /এখানেই|akhanei/i.test(String(cur.platformName))) {
            nextPayload.platformName = 'এতটুকু (Etotuku)';
            changed = true;
          }
          if (!cur.primaryDomain || /akhanei/i.test(String(cur.primaryDomain))) {
            nextPayload.primaryDomain = 'https://etotuku.com';
            changed = true;
          }
          if (!cur.supportPortalUrl || /akhanei/i.test(String(cur.supportPortalUrl))) {
            nextPayload.supportPortalUrl = 'https://etotuku.com';
            changed = true;
          }
          if (!cur.contactEmail || /akhanei/i.test(String(cur.contactEmail))) {
            nextPayload.contactEmail = 'info@etotuku.com';
            changed = true;
          }
          if (!cur.facebookUrl || /akhanei/i.test(String(cur.facebookUrl))) {
            nextPayload.facebookUrl = 'https://www.facebook.com/etotukubd';
            changed = true;
          }
          if (!cur.youtubeUrl || /akhanei/i.test(String(cur.youtubeUrl))) {
            nextPayload.youtubeUrl = 'https://www.youtube.com/@etotukubd';
            changed = true;
          }
          if (!cur.tagline || String(cur.tagline).includes('এখানেই') || String(cur.tagline).includes('তার সব')) {
            nextPayload.tagline = 'আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!';
            changed = true;
          }
          if (
            typeof cur.emergencyBroadcast === 'string' &&
            (/এখানেই|akhanei|01711\s*353\s*363|ইমেইল:/i.test(cur.emergencyBroadcast))
          ) {
            nextPayload.emergencyBroadcast = cur.emergencyBroadcast
              .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
              .replace(/এখানেই|Akhanei/gi, 'এতটুকু (Etotuku)')
              .replace(/akhanei\.shob@gmail\.com|info\.akhanei@gmail\.com/gi, '')
              .replace(/\s*ইমেইল\s*:\s*[^।|]*[।|]?/gi, '')
              .replace(/\s*কল করুন\s*:\s*01711\s*353\s*363[।.]?/gi, '')
              .trim();
            changed = true;
          }
          if (changed) {
            await db
              .update(systemSettingsTable)
              .set({ payload: nextPayload, updatedAt: new Date() })
              .where(eq(systemSettingsTable.configKey, 'primary_settings'));
          }
        }
      }

      // 9. Homepage CMS Sections, Ad Placements & Initial Role Assignments
      const [{ value: secCount }] = await db.select({ value: count() }).from(homepageSectionsTable);
      if (secCount === 0) {
        await db
          .insert(homepageSectionsTable)
          .values(
            INITIAL_HOMEPAGE_SECTIONS.map(sec => ({
              externalId: sec.id,
              sectionKey: sec.sectionKey,
              title: sec.title,
              isEnabled: sec.isEnabled,
              sortOrder: sec.order,
              description: sec.description
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: placeCount }] = await db.select({ value: count() }).from(adPlacementsTable);
      if (placeCount === 0) {
        await db
          .insert(adPlacementsTable)
          .values(
            INITIAL_AD_PLACEMENTS.map(p => ({
              externalId: p.id,
              slug: p.slug,
              name: p.name,
              locationDescription: p.locationDescription,
              widthPx: p.widthPx,
              heightPx: p.heightPx,
              pricePerDayPaisa: p.pricePerDayPaisa,
              maxConcurrentAds: p.maxConcurrentAds,
              isActive: p.isActive
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: uraCount }] = await db.select({ value: count() }).from(userRoleAssignments);
      if (uraCount === 0) {
        await db
          .insert(userRoleAssignments)
          .values(
            INITIAL_USERS.map(u => ({
              externalId: `ura_${u.id}`,
              uid: u.id,
              role: u.role,
              sectionScope: u.role === 'master_super_admin' || u.role === 'admin' ? 'global' : 'section_scoped',
              status: 'approved',
              grantedBy: 'usr_master_admin',
              note: 'Initial platform role assignment'
            }))
          )
          .onConflictDoNothing();
      }
    } catch (err) {
      seedPromise = null;
      console.error('Database seed warning:', err);
    }
  })();

  return seedPromise;
}
