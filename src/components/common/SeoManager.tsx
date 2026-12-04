/**
 * @license
 * Akhanei (এখানেই) — Dynamic SEO, Canonical, Robots, OpenGraph & Schema.org JSON-LD Manager
 */

import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';

const PRIVATE_VIEWS = new Set(['admin', 'user_dashboard', 'vendor_portal']);

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoManager: React.FC = () => {
  const {
    currentView,
    classifiedSubFilter,
    selectedListingSlug,
    selectedProductId,
    seoConfigs,
    systemSettings,
    products,
    classifiedAds,
    rentals,
    lostFoundAnnouncements,
    directoryListings
  } = useApp();

  useEffect(() => {
    const baseDomain = (
      (typeof window !== 'undefined' && window.location.origin) ||
      systemSettings.primaryDomain ||
      'https://etotuku.com'
    ).replace(/\/+$/, '');

    const pageKey =
      currentView === 'classifieds' && classifiedSubFilter === 'USED_PRODUCT'
        ? 'classifieds'
        : currentView;

    const matchedSeo =
      seoConfigs.find(s => s.pageKey === pageKey) ||
      seoConfigs.find(s => s.pageKey === 'global');

    const titleMap: Record<string, string> = {
      home: 'এতটুকু (Etotuku) — আপনার যা প্রয়োজন সব- এতটুকুতেই!',
      marketplace: 'ডিজিটাল মার্কেটপ্লেস ও ড্রপশিপিং স্টোর | এতটুকু (Etotuku)',
      hub_new: 'নতুন পণ্য ও ডিজিটাল কালেকশন | এতটুকু (Etotuku)',
      hub_used: 'পুরাতন ও ব্যবহৃত পণ্য বাজার | এতটুকু (Etotuku)',
      hub_buy: 'ক্রয় কেন্দ্র — সব পণ্য ও সেবা | এতটুকু (Etotuku)',
      hub_sell: 'বিক্রয় কেন্দ্র — ফ্রি বিজ্ঞাপন ও স্টোর | এতটুকু (Etotuku)',
      classifieds:
        classifiedSubFilter === 'NEW_PRODUCT'
          ? 'নতুন পণ্য বিজ্ঞাপন বাজার (৬৪ জেলা) | এতটুকু (Etotuku)'
          : 'ব্যবহৃত ও পুরাতন পণ্য বিক্রয় (Used Products BD) | এতটুকু (Etotuku)',
      rentals: 'ভাড়া হবে — রুম, ফ্ল্যাট, জমি, গাড়ি, সামিয়ানা, ক্যামেরা ও ওয়েবসাইট ভাড়া | এতটুকু',
      lost_found: 'হারানো ও প্রাপ্তি সংবাদ (Lost & Found BD) | এতটুকু (Etotuku)',
      directory: 'যাচাইকৃত ব্যবসা ডিরেক্টরি (Business Directory BD) | এতটুকু (Etotuku)',
      blood_donors: 'জরুরি রক্তদাতা ডিরেক্টরি (৬৪ জেলা) | এতটুকু (Etotuku)',
      advertise: 'বিজ্ঞাপন দিন (সেলফ-সার্ভিস স্লট বুকিং) | এতটুকু (Etotuku)',
      affiliate: 'অ্যাফিলিয়েট ও রিসেলার প্রোগ্রাম | এতটুকু (Etotuku)',
      admin: 'মাস্টার কন্ট্রোল প্যানেল | এতটুকু (Etotuku)',
      user_dashboard: 'ব্যবহারকারী ড্যাশবোর্ড | এতটুকু (Etotuku)',
      vendor_portal: 'ভেন্ডর পোর্টাল | এতটুকু (Etotuku)',
      tutorconnect: 'টিউটর দিচ্ছি / টিউটর নিচ্ছি | এতটুকু (Etotuku)',
      not_found: 'পাতা খুঁজে পাওয়া যায়নি (404) | এতটুকু (Etotuku)'
    };

    const canonicalMap: Record<string, string> = {
      home: `${baseDomain}/`,
      marketplace: `${baseDomain}/marketplace/`,
      hub_new: `${baseDomain}/new/`,
      hub_used: `${baseDomain}/used/`,
      hub_buy: `${baseDomain}/buy/`,
      hub_sell: `${baseDomain}/sell/`,
      classifieds:
        classifiedSubFilter === 'NEW_PRODUCT'
          ? `${baseDomain}/classifieds/new-products/`
          : `${baseDomain}/classifieds/used-products/`,
      rentals: `${baseDomain}/classifieds/rentals/`,
      lost_found: `${baseDomain}/lost-found/`,
      directory: `${baseDomain}/directory/`,
      blood_donors: `${baseDomain}/blood-donors/`,
      advertise: `${baseDomain}/advertise/`,
      affiliate: `${baseDomain}/affiliate/`,
      tutorconnect: `${baseDomain}/tutorconnect`
    };

    const activeProduct = selectedProductId
      ? products.find(p => p.id === selectedProductId || p.slug === selectedProductId)
      : undefined;
    const activeAd =
      currentView === 'classifieds' && selectedListingSlug
        ? classifiedAds.find(a => a.slug === selectedListingSlug || a.id === selectedListingSlug)
        : undefined;
    const activeRental =
      currentView === 'rentals' && selectedListingSlug
        ? rentals.find(r => r.slug === selectedListingSlug || r.id === selectedListingSlug)
        : undefined;
    const activeLf =
      currentView === 'lost_found' && selectedListingSlug
        ? lostFoundAnnouncements.find(l => l.slug === selectedListingSlug || l.id === selectedListingSlug)
        : undefined;

    let title = (matchedSeo?.seoTitle || titleMap[currentView] || titleMap.home)
      .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
      .replace(/Akhanei\.Com/gi, 'Etotuku')
      .replace(/এখানেই/g, 'এতটুকু');
    let description = (
      currentView === 'tutorconnect'
        ? 'বাংলাদেশের যেকোনো স্থান থেকে আপনার প্রয়োজন অনুযায়ী অভিজ্ঞ টিউটর খুঁজুন, টিউশন পোস্ট করুন এবং সহজেই উপযুক্ত শিক্ষক নির্বাচন করুন।'
        : matchedSeo?.metaDescription ||
          'বাংলাদেশের ৬৪ জেলার নতুন ও ব্যবহৃত পণ্য, ২৩টি ক্যাটাগরিতে ভাড়া হবে, হারানো ও প্রাপ্তি সংবাদ এবং ডিজিটাল মার্কেটপ্লেস। আপনার যা প্রয়োজন সব- এতটুকুতেই!'
    )
      .replace(/এখানেই\s*\(Akhanei\)/gi, 'এতটুকু (Etotuku)')
      .replace(/এখানেই/g, 'এতটুকু');
    const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    let canonical =
      currentView === 'tutorconnect'
        ? `${baseDomain}${currentPathname.startsWith('/tutorconnect') ? currentPathname : '/tutorconnect'}`
        : matchedSeo?.canonicalUrl || canonicalMap[currentView] || `${baseDomain}/`;
    const isPrivate =
      PRIVATE_VIEWS.has(currentView) ||
      currentView === 'not_found' ||
      currentPathname.toLowerCase().startsWith('/tutorconnect/dashboard');
    const robots = isPrivate ? 'noindex, nofollow' : matchedSeo?.robotsDirective || 'index, follow';

    let rawOgImg =
      currentView === 'tutorconnect'
        ? '/assets/images/tutor_hero_study_1795713075291.jpg'
        : matchedSeo?.ogImage && !matchedSeo.ogImage.includes('akhanei')
        ? matchedSeo.ogImage
        : '/assets/aistudio/5_copy_77258617.png';
    if (activeProduct) {
      title = `${activeProduct.title} | এতটুকু (Etotuku)`;
      description = activeProduct.description.slice(0, 155);
      canonical = `${baseDomain}/marketplace/?product=${encodeURIComponent(activeProduct.slug || activeProduct.id)}`;
      if (activeProduct.coverImage && !activeProduct.coverImage.startsWith('data:')) {
        rawOgImg = activeProduct.coverImage;
      }
    } else if (activeAd) {
      title = activeAd.seoTitle || `${activeAd.title} — ৳${Math.round(activeAd.pricePaisa / 100).toLocaleString()} | এতটুকু`;
      description = activeAd.seoDescription || activeAd.description.slice(0, 155);
      const subPrefix =
        (activeAd.listingType || (activeAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) === 'NEW_PRODUCT'
          ? 'new-products'
          : 'used-products';
      canonical = `${baseDomain}/classifieds/${subPrefix}/${encodeURIComponent(activeAd.slug || activeAd.id)}/`;
      if (activeAd.images[0] && !activeAd.images[0].startsWith('data:')) rawOgImg = activeAd.images[0];
    } else if (activeRental) {
      title = activeRental.seoTitle || `${activeRental.title} — ভাড়া হবে (${activeRental.district}) | এতটুকু`;
      description = activeRental.seoDescription || activeRental.description.slice(0, 155);
      canonical = `${baseDomain}/classifieds/rentals/${encodeURIComponent(activeRental.slug || activeRental.id)}/`;
      if (activeRental.images[0] && !activeRental.images[0].startsWith('data:')) rawOgImg = activeRental.images[0];
    } else if (activeLf) {
      title = `${activeLf.title} (${activeLf.district}) | হারানো ও প্রাপ্তি — এতটুকু`;
      description = activeLf.description.slice(0, 155);
      canonical = `${baseDomain}/lost-found/${encodeURIComponent(activeLf.slug || activeLf.id)}/`;
      if (activeLf.images[0] && !activeLf.blurSensitiveImages && !activeLf.images[0].startsWith('data:')) {
        rawOgImg = activeLf.images[0];
      }
    }

    const resolvedImgPath = rawOgImg.startsWith('http')
      ? rawOgImg
      : rawOgImg.startsWith('/')
      ? rawOgImg
      : `/${rawOgImg}`;
    const ogOrigin =
      typeof window !== 'undefined' && window.location.origin ? window.location.origin : baseDomain;
    const ogImage = `${ogOrigin}/api/og-thumbnail?src=${encodeURIComponent(resolvedImgPath)}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    if (matchedSeo?.focusKeyword) {
      upsertMeta('name', 'keywords', matchedSeo.focusKeyword);
    }
    upsertLink('canonical', canonical);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:site_name', 'এতটুকু (Etotuku)');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    // Schema.org JSON-LD (Organization, WebSite, BreadcrumbList, View/Item-Specific Schema + ImageObject)
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${baseDomain}/#organization`,
        name: 'এতটুকু (Etotuku)',
        url: `${baseDomain}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${baseDomain}/assets/aistudio/5_copy_77258617.png`,
          caption: 'এতটুকু (Etotuku) Official Marketplace Logo'
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: systemSettings.contactPhone,
          email: 'info@etotuku.com',
          contactType: 'customer service',
          areaServed: 'BD'
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${baseDomain}/#website`,
        url: `${baseDomain}/`,
        name: 'এতটুকু (Etotuku)',
        description: systemSettings.tagline,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseDomain}/classifieds/used-products/?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: `${baseDomain}/` },
          ...(currentView !== 'home' && currentView !== 'not_found'
            ? [{ '@type': 'ListItem', position: 2, name: title.split('|')[0].trim(), item: canonical }]
            : [])
        ]
      }
    ];

    if (currentView === 'classifieds') {
      const targetAds = activeAd ? [activeAd] : classifiedAds.slice(0, 5);
      targetAds.forEach(ad => {
        const imgUrl = ad.images[0]
          ? ad.images[0].startsWith('http')
            ? ad.images[0]
            : `${baseDomain}${ad.images[0]}`
          : undefined;
        graph.push({
          '@type': 'Product',
          name: ad.title,
          description: ad.description,
          image: imgUrl
            ? { '@type': 'ImageObject', url: imgUrl, caption: ad.title }
            : undefined,
          brand: ad.brand ? { '@type': 'Brand', name: ad.brand } : undefined,
          itemCondition:
            ad.condition === 'new'
              ? 'https://schema.org/NewCondition'
              : 'https://schema.org/UsedCondition',
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: Math.round(ad.pricePaisa / 100),
            availability: ad.isSold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock'
          }
        });
      });
    } else if (currentView === 'rentals') {
      const targetRentals = activeRental ? [activeRental] : rentals.slice(0, 5);
      targetRentals.forEach(r => {
        const imgUrl = r.images[0]
          ? r.images[0].startsWith('http')
            ? r.images[0]
            : `${baseDomain}${r.images[0]}`
          : undefined;
        graph.push({
          '@type': 'Service',
          serviceType: `Rental: ${r.subTypeLabel}`,
          name: r.title,
          description: r.description,
          image: imgUrl ? { '@type': 'ImageObject', url: imgUrl, caption: r.title } : undefined,
          areaServed: `${r.upazila}, ${r.district}, Bangladesh`,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: Math.round(r.rentAmountPaisa / 100)
          }
        });
      });
    } else if (currentView === 'lost_found') {
      if (activeLf) {
        graph.push({
          '@type': 'NewsArticle',
          headline: activeLf.title,
          articleBody: activeLf.description,
          datePublished: activeLf.createdAt,
          contentLocation: `${activeLf.areaLandmark}, ${activeLf.upazila}, ${activeLf.district}, Bangladesh`
        });
      } else {
        graph.push({
          '@type': 'ItemList',
          name: 'হারানো ও প্রাপ্তি সংবাদ (Lost & Found Bangladesh)',
          numberOfItems: lostFoundAnnouncements.length
        });
      }
    } else if (currentView === 'directory') {
      directoryListings.slice(0, 6).forEach(biz => {
        graph.push({
          '@type': 'LocalBusiness',
          name: biz.businessName,
          description: biz.description,
          telephone: biz.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: biz.address,
            addressLocality: biz.district,
            addressRegion: biz.division,
            addressCountry: 'BD'
          },
          url: biz.website || canonical
        });
      });
    }

    let ldScript = document.getElementById('akhanei-jsonld-schema') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'akhanei-jsonld-schema';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
  }, [
    currentView,
    classifiedSubFilter,
    selectedListingSlug,
    selectedProductId,
    seoConfigs,
    systemSettings,
    products,
    classifiedAds,
    rentals,
    lostFoundAnnouncements,
    directoryListings
  ]);

  return null;
};
