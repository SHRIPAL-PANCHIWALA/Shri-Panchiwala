import { useEffect } from 'react';
import {
  BlogPost,
  CORE_SERVICES,
  ProjectItem,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { trackVirtualPageView } from '../lib/analytics';
import { toOptimizedAssetSrc } from './ResponsiveImage';

export type ActiveRoutePage =
  | 'home'
  | 'contact'
  | 'thank-you'
  | 'services'
  | 'about'
  | 'work'
  | 'work-detail'
  | 'blog'
  | 'blog-detail'
  | 'privacy'
  | 'terms'
  | 'geo'
  | 'admin'
  | 'not-found';

interface SeoHeadProps {
  activePage: ActiveRoutePage;
  settings: SiteSettingsRecord;
  detailProject?: ProjectItem;
  detailPost?: BlogPost;
}

function setMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function removeMetaTag(attr: 'name' | 'property', key: string) {
  const el = document.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function setLinkTag(rel: string, href: string, hreflang?: string, type?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let link = document.querySelector(selector) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    if (hreflang) link.setAttribute('hreflang', hreflang);
    document.head.appendChild(link);
  }
  if (type) link.setAttribute('type', type);
  link.setAttribute('href', href);
}

function withBrandSuffix(baseTitle: string, brandName: string): string {
  const cleanBrand = brandName.trim() || 'Shri Design';
  if (baseTitle.toLowerCase().includes(cleanBrand.toLowerCase())) {
    return baseTitle;
  }
  return `${baseTitle} | ${cleanBrand}`;
}

export function SeoHead({
  activePage,
  settings,
  detailProject,
  detailPost,
}: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const brandName = settings.brandName?.trim() || 'Shri Design';
    const routeMap: Record<ActiveRoutePage, string> = {
      home: '/',
      about: '/about',
      work: '/work',
      'work-detail': detailProject
        ? `/work/${encodeURIComponent(detailProject.id)}`
        : '/work',
      services: '/services',
      blog: '/blog',
      'blog-detail': detailPost
        ? `/blog/${encodeURIComponent(detailPost.id)}`
        : '/blog',
      contact: '/contact',
      'thank-you': '/thank-you',
      privacy: '/privacy',
      terms: '/terms',
      geo: '/geo',
      admin: '/admin',
      'not-found': window.location.pathname || '/404',
    };

    const routePath = routeMap[activePage];
    const canonicalUrl = `${origin}${routePath}`;

    const DEFAULT_SHARE_IMAGE = '/assets/og-share-placeholder-1200x630.png';
    let title = withBrandSuffix(
      settings.seoTitle || `${settings.fullName} — Product & UX/UI Designer`,
      brandName
    );
    let description =
      settings.seoDescription ||
      `${settings.fullName} is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.`;
    let robots =
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let ogType = 'website';
    let shareImageAlt = `${brandName} portfolio share preview banner for ${settings.fullName}`;

    if (activePage === 'about') {
      title = `About ${settings.fullName} — Product & UX Designer | ${brandName}`;
      description = `Learn how ${settings.fullName} combines UX research, product systems, and Framer builds in ${settings.location}. View career milestones and core capabilities.`;
      ogType = 'profile';
    } else if (activePage === 'work') {
      title = `Product & UX Case Studies | ${brandName}`;
      description = `Browse selected SaaS, fintech, agency, and mobile product design case studies by ${settings.fullName}. Each breakdown covers UX strategy and outcomes.`;
    } else if (activePage === 'work-detail' && detailProject) {
      title = `${detailProject.title} Case Study | ${brandName}`;
      description = detailProject.summary;
      if (detailProject.coverImage?.trim() || detailProject.caseStudyImages?.[0]?.url) {
        shareImageAlt = `${detailProject.title} — ${detailProject.tagline}`;
      }
    } else if (activePage === 'services') {
      title = `Product, UX/UI & Framer Services | ${brandName}`;
      description = `Partner with ${settings.fullName} for Product Design, UX/UI sprints, brand systems, and responsive Framer builds tailored for SaaS teams.`;
    } else if (activePage === 'blog') {
      title = `Product Design & UX Blog | ${brandName}`;
      description = `Read practical essays on UX workflows, Figma design systems, typography, and Client-First web architecture by ${settings.fullName}.`;
    } else if (activePage === 'blog-detail' && detailPost) {
      title = `${detailPost.title} | ${brandName}`;
      description = detailPost.excerpt;
      ogType = 'article';
      if (detailPost.image?.trim()) {
        shareImageAlt = `${detailPost.title} article cover`;
      }
    } else if (activePage === 'contact') {
      title = `Contact & Project Enquiries | ${brandName}`;
      description = `Start a product design, UX audit, or Framer build with ${settings.fullName} in ${settings.location}. Replies are sent within one business day.`;
    } else if (activePage === 'thank-you') {
      title = `Enquiry Received — Thank You | ${brandName}`;
      description = `Thank you for contacting ${settings.fullName} at ${brandName}. Your project brief has been saved and will be answered within one business day.`;
      robots = 'noindex, nofollow, noarchive';
    } else if (activePage === 'privacy') {
      title = `Privacy Policy & Data Protection | ${brandName}`;
      description = `Read how ${brandName} collects, stores, and protects contact enquiries, newsletter emails, and analytics consent preferences.`;
    } else if (activePage === 'terms') {
      title = `Terms of Service | ${brandName}`;
      description = `Review the portfolio terms of use, intellectual property rights, and project collaboration guidelines for ${brandName}.`;
    } else if (activePage === 'geo') {
      title = `GEO & AEO Visibility Tracker | ${brandName}`;
      description = `Track brand visibility, citations, competitors, and Search Readiness Optimization (SRO) scores across live Google Search grounded AI responses.`;
    } else if (activePage === 'admin') {
      title = `Private Workspace | ${brandName}`;
      description = 'Private owner workspace for managing portfolio case studies, blog articles, and enquiries.';
      robots = 'noindex, nofollow, noarchive';
    } else if (activePage === 'not-found') {
      title = `Page Not Found (404) | ${brandName}`;
      description = `The requested page could not be found on ${brandName}. Return to the portfolio homepage or browse case studies and services.`;
      robots = 'noindex, nofollow, noarchive';
    }

    const customProjectSlide =
      activePage === 'work-detail' && detailProject && !detailProject.coverImage?.trim()
        ? detailProject.caseStudyImages?.[0]
        : undefined;
    const customProjectImage =
      activePage === 'work-detail' && detailProject
        ? detailProject.coverImage?.trim() || customProjectSlide?.url?.trim()
        : undefined;
    const pageSpecificImage =
      activePage === 'blog-detail' && detailPost
        ? detailPost.image?.trim()
        : customProjectImage;
    const usingDefaultShareImage = !pageSpecificImage;
    const rawShareImagePath = pageSpecificImage || DEFAULT_SHARE_IMAGE;
    const shareImagePath = toOptimizedAssetSrc(rawShareImagePath);
    const shareImageUrl = shareImagePath.startsWith('http')
      ? shareImagePath
      : `${origin}${shareImagePath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', settings.seoKeywords);
    setMetaTag('name', 'author', settings.fullName);
    setMetaTag('name', 'last-modified', '2026-12-12');
    setMetaTag('property', 'article:published_time', '2024-06-18T00:00:00Z');
    setMetaTag('property', 'article:modified_time', '2026-12-12T00:00:00Z');
    setMetaTag('name', 'robots', robots);
    setMetaTag('name', 'googlebot', robots);
    setMetaTag(
      'name',
      'bingbot',
      activePage === 'admin' || activePage === 'thank-you' || activePage === 'not-found'
        ? 'noindex, nofollow'
        : 'index, follow'
    );

    // GEO Location Meta Tags
    setMetaTag('name', 'geo.region', 'IN-GJ');
    setMetaTag('name', 'geo.placename', 'Ahmedabad, Gujarat, India');
    setMetaTag('name', 'geo.position', '23.0225;72.5714');
    setMetaTag('name', 'ICBM', '23.0225, 72.5714');

    // Open Graph & Social Meta Tags
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:locale', 'en_US');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', shareImageUrl);
    setMetaTag('property', 'og:image:alt', shareImageAlt);
    if (usingDefaultShareImage) {
      setMetaTag('property', 'og:image:type', 'image/png');
      setMetaTag('property', 'og:image:width', '1200');
      setMetaTag('property', 'og:image:height', '630');
    } else if (customProjectSlide?.width && customProjectSlide?.height) {
      removeMetaTag('property', 'og:image:type');
      setMetaTag('property', 'og:image:width', String(customProjectSlide.width));
      setMetaTag('property', 'og:image:height', String(customProjectSlide.height));
    } else {
      removeMetaTag('property', 'og:image:type');
      removeMetaTag('property', 'og:image:width');
      removeMetaTag('property', 'og:image:height');
    }
    setMetaTag('property', 'og:site_name', `${brandName} — ${settings.fullName}`);

    // Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', shareImageUrl);
    setMetaTag('name', 'twitter:image:alt', shareImageAlt);

    if (settings.gscVerification) {
      setMetaTag('name', 'google-site-verification', settings.gscVerification);
    }

    setLinkTag('canonical', canonicalUrl);
    setLinkTag('alternate', canonicalUrl, 'en');
    setLinkTag('alternate', canonicalUrl, 'x-default');
    setLinkTag('sitemap', `${origin}/sitemap.xml`, undefined, 'application/xml');

    const verifiedSameAs = Array.from(
      new Set([
        safeExternalUrl(settings.dribbbleUrl, 'https://dribbble.com/shri2'),
        safeExternalUrl(
          settings.behanceUrl,
          'https://www.behance.net/shrimanojpanchiwala'
        ),
        safeExternalUrl(
          settings.linkedinUrl,
          'https://www.linkedin.com/in/shripal-panchiwala/'
        ),
        'https://www.figma.com/@shri3354',
        'https://github.com/SHRIPAL-PANCHIWALA',
        'https://www.instagram.com/shripal_28__19/',
      ])
    );

    const portraitUrl = `${origin}/assets/aistudio/shripal_portrait-960w.webp`;

    const personEntity = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: settings.fullName,
      alternateName: [brandName, `${settings.fullName} - Product Designer`],
      jobTitle: 'Product Designer, UX/UI Designer & UX Researcher',
      url: `${origin}/`,
      image: portraitUrl,
      email: `mailto:${settings.email}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      sameAs: verifiedSameAs,
      alumniOf: {
        '@type': 'Organization',
        name: 'Naapbooks Limited',
      },
      knowsAbout: [
        'Product Design',
        'UX/UI Design',
        'Graphic & Brand Design',
        'No-Code Development',
        'Framer Development',
        'UX Research',
        'SaaS Product Design',
        'Design Systems',
        'Interaction Design',
        'Naapbooks Limited',
        'VizMan Suite',
        'Jalpaan POS',
        'InsiderQ',
        'Ezeo',
      ],
    };

    const websiteEntity = {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: `${settings.fullName} Official Portfolio`,
      alternateName: brandName,
      description: settings.seoDescription,
      url: `${origin}/`,
      publisher: { '@id': `${origin}/#person` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/work?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const breadcrumbItems: Array<{ name: string; item: string }> = [
      { name: 'Home', item: `${origin}/` },
    ];
    if (activePage === 'about') {
      breadcrumbItems.push({ name: 'About', item: `${origin}/about` });
    } else if (activePage === 'work') {
      breadcrumbItems.push({ name: 'Work', item: `${origin}/work` });
    } else if (activePage === 'work-detail' && detailProject) {
      breadcrumbItems.push({ name: 'Work', item: `${origin}/work` });
      breadcrumbItems.push({
        name: detailProject.title,
        item: `${origin}/work/${encodeURIComponent(detailProject.id)}`,
      });
    } else if (activePage === 'services') {
      breadcrumbItems.push({ name: 'Services', item: `${origin}/services` });
    } else if (activePage === 'blog') {
      breadcrumbItems.push({ name: 'Blog', item: `${origin}/blog` });
    } else if (activePage === 'blog-detail' && detailPost) {
      breadcrumbItems.push({ name: 'Blog', item: `${origin}/blog` });
      breadcrumbItems.push({
        name: detailPost.title,
        item: `${origin}/blog/${encodeURIComponent(detailPost.id)}`,
      });
    } else if (activePage === 'contact') {
      breadcrumbItems.push({ name: 'Contact', item: `${origin}/contact` });
    } else if (activePage === 'thank-you') {
      breadcrumbItems.push({ name: 'Contact', item: `${origin}/contact` });
      breadcrumbItems.push({ name: 'Thank You', item: `${origin}/thank-you` });
    } else if (activePage === 'geo') {
      breadcrumbItems.push({ name: 'GEO & AEO Tracker', item: `${origin}/geo` });
    } else if (activePage === 'privacy') {
      breadcrumbItems.push({ name: 'Privacy', item: `${origin}/privacy` });
    } else if (activePage === 'terms') {
      breadcrumbItems.push({ name: 'Terms', item: `${origin}/terms` });
    }

    const graph: Record<string, unknown>[] = [
      personEntity,
      websiteEntity,
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems.map((b, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: b.name,
          item: b.item,
        })),
      },
    ];

    if (activePage === 'geo') {
      graph.push({
        '@type': 'WebApplication',
        '@id': `${origin}/geo#app`,
        name: 'GEO & AEO AI Visibility Tracker',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        url: `${origin}/geo`,
        description,
        creator: { '@id': `${origin}/#person` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Google Search Grounded AI Mention & Citation Tracking',
          'Visibility Score, Rank Position & Sentiment Analysis',
          'Competitor Discovery & Domain Attribution',
          'Live SRO (Search Readiness Optimization) Page Auditor',
        ],
      });
    } else if (activePage === 'about' || activePage === 'home') {
      graph.push({
        '@type': 'ProfilePage',
        mainEntity: { '@id': `${origin}/#person` },
        url: canonicalUrl,
        name: title,
        description,
        dateCreated: '2024-06-18',
        dateModified: '2026-12-12',
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.speakable-summary'],
        },
      });
    }

    if (activePage === 'home' || activePage === 'services') {
      graph.push({
        '@type': 'ProfessionalService',
        '@id': `${origin}/#service`,
        name: `${brandName} — ${settings.fullName}`,
        url: `${origin}/services`,
        provider: { '@id': `${origin}/#person` },
        areaServed: ['India'],
        serviceType: CORE_SERVICES.map((svc) => svc.title),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Product & Brand Design Services',
          itemListElement: CORE_SERVICES.map((svc) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: svc.title,
              description: svc.description,
            },
          })),
        },
      });
    }

    if (activePage === 'work-detail' && detailProject) {
      const workImageRaw =
        detailProject.coverImage?.trim() || detailProject.caseStudyImages?.[0]?.url;
      const workImage = workImageRaw ? toOptimizedAssetSrc(workImageRaw) : undefined;
      graph.push({
        '@type': 'CreativeWork',
        name: detailProject.title,
        headline: detailProject.tagline,
        description: detailProject.summary,
        genre: detailProject.category,
        datePublished: '2025-10-01',
        ...(workImage
          ? {
              image: workImage.startsWith('http')
                ? workImage
                : `${origin}${workImage}`,
            }
          : {}),
        creator: { '@id': `${origin}/#person` },
        url: canonicalUrl,
      });
    }

    if (activePage === 'blog-detail' && detailPost) {
      const postImage = toOptimizedAssetSrc(detailPost.image);
      graph.push({
        '@type': 'Article',
        headline: detailPost.title,
        description: detailPost.excerpt,
        image: postImage.startsWith('http') ? postImage : `${origin}${postImage}`,
        datePublished: detailPost.date,
        dateModified: '2026-12-12',
        author: { '@id': `${origin}/#person` },
        publisher: { '@id': `${origin}/#person` },
        mainEntityOfPage: canonicalUrl,
      });
    }

    let ldScript = document.getElementById('dynamic-json-ld') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'dynamic-json-ld';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });

    if (activePage !== 'admin' && activePage !== 'not-found') {
      trackVirtualPageView({
        pagePath: routePath,
        pageTitle: title,
        pageLocation: canonicalUrl,
      });
    }
  }, [activePage, settings, detailProject, detailPost]);

  // Inject GA4 or GTM only if configured with strictly validated public IDs
  useEffect(() => {
    const gaId = settings.gaMeasurementId?.trim();
    if (!gaId || !/^G-[A-Z0-9]{4,20}$/i.test(gaId)) return;
    if (document.getElementById('ga4-script-loader')) return;

    const script = document.createElement('script');
    script.id = 'ga4-script-loader';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.id = 'ga4-inline-init';
    inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}', { send_page_view: false });`;
    document.head.appendChild(inline);
  }, [settings.gaMeasurementId]);

  useEffect(() => {
    const gtmId = settings.gtmId?.trim();
    if (!gtmId || !/^GTM-[A-Z0-9]{4,20}$/i.test(gtmId)) return;
    if (
      document.getElementById('gtm-script-loader') ||
      document.querySelector(`script[src*="gtm.js?id=${encodeURIComponent(gtmId)}"]`)
    ) {
      return;
    }

    const script = document.createElement('script');
    script.id = 'gtm-script-loader';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }, [settings.gtmId]);

  return null;
}
