import { useEffect } from 'react';
import {
  BlogPost,
  CONTACT_FAQ_ITEMS,
  CORE_SERVICES,
  FaqItem,
  ProjectItem,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { toOptimizedAssetSrc } from './ResponsiveImage';

export type ActiveRoutePage =
  | 'home'
  | 'contact'
  | 'services'
  | 'about'
  | 'work'
  | 'work-detail'
  | 'blog'
  | 'blog-detail'
  | 'privacy'
  | 'terms'
  | 'admin';

interface SeoHeadProps {
  activePage: ActiveRoutePage;
  settings: SiteSettingsRecord;
  faqs?: FaqItem[];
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

export function SeoHead({
  activePage,
  settings,
  faqs = CONTACT_FAQ_ITEMS,
  detailProject,
  detailPost,
}: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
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
      privacy: '/privacy',
      terms: '/terms',
      admin: '/admin',
    };

    const canonicalUrl = `${origin}${routeMap[activePage]}`;

    let title = settings.seoTitle;
    let description = settings.seoDescription;
    let robots =
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let ogType = 'website';

    if (activePage === 'about') {
      title = `About ${settings.fullName} — UX Research & Product Design`;
      description = `Learn about ${settings.fullName} (${settings.brandName}), Product Designer, UX/UI Designer & UX Researcher in ${settings.location}.`;
      ogType = 'profile';
    } else if (activePage === 'work') {
      title = `${settings.fullName} Portfolio — SaaS, Fintech & Product Case Studies`;
      description = `Selected Product Design, UX/UI Design, Brand Design, and No-Code case studies by ${settings.fullName} (${settings.brandName}).`;
    } else if (activePage === 'work-detail' && detailProject) {
      title = `${detailProject.title} Case Study — ${settings.fullName} Portfolio`;
      description = detailProject.summary;
    } else if (activePage === 'services') {
      title = `Product Design, UX/UI & Brand Services — ${settings.fullName}`;
      description = `Explore Product Design, UX/UI Design, Brand Design, and No-Code Framer Development services by ${settings.fullName} in ${settings.location}.`;
    } else if (activePage === 'blog') {
      title = `Blog & Design Insights — ${settings.fullName} | ${settings.brandName}`;
      description = `Practical essays on Product Design, UI/UX workflows, design systems, and Framer builds by ${settings.fullName}.`;
    } else if (activePage === 'blog-detail' && detailPost) {
      title = `${detailPost.title} — ${settings.fullName}`;
      description = detailPost.excerpt;
      ogType = 'article';
    } else if (activePage === 'contact') {
      title = `Contact ${settings.fullName} — Start a Product Design Project`;
      description = `Get in touch with ${settings.fullName} in ${settings.location} (${settings.email}) for Product Design, UX/UI Design, Brand Design, or Framer sites.`;
    } else if (activePage === 'privacy') {
      title = `Privacy Policy — ${settings.fullName} | ${settings.brandName}`;
      description = `Privacy policy and enquiry data handling guidelines for ${settings.fullName} (${settings.brandName}).`;
    } else if (activePage === 'terms') {
      title = `Terms of Service — ${settings.fullName} | ${settings.brandName}`;
      description = `Terms of use and design collaboration guidelines for ${settings.fullName} (${settings.brandName}).`;
    } else if (activePage === 'admin') {
      title = `Private Workspace — ${settings.brandName}`;
      description = 'Private owner workspace.';
      robots = 'noindex, nofollow, noarchive';
    }

    const customProjectImage =
      activePage === 'work-detail' && detailProject
        ? detailProject.coverImage?.trim() || detailProject.caseStudyImages?.[0]?.url
        : undefined;
    const rawShareImagePath =
      activePage === 'blog-detail' && detailPost
        ? detailPost.image
        : customProjectImage || '/assets/aistudio/shripal_portrait-960w.webp';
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
      activePage === 'admin' ? 'noindex, nofollow' : 'index, follow'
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
    setMetaTag('property', 'og:site_name', `${settings.brandName} — ${settings.fullName}`);

    // Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', shareImageUrl);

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

    // Structured JSON-LD Schema.org graph tailored for Search, GEO, AEO & Voice
    const personEntity = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: settings.fullName,
      alternateName: [settings.brandName, `${settings.fullName} - Product Designer`],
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
      ],
    };

    const websiteEntity = {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: `${settings.fullName} Official Portfolio`,
      alternateName: settings.brandName,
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

    if (activePage === 'about' || activePage === 'home') {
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
          cssSelector: ['h1', '.speakable-summary', '#faq h3', '#faq p'],
        },
      });
    }

    if (activePage === 'home' || activePage === 'services') {
      graph.push({
        '@type': 'ProfessionalService',
        '@id': `${origin}/#service`,
        name: `${settings.brandName} — ${settings.fullName}`,
        url: `${origin}/services`,
        provider: { '@id': `${origin}/#person` },
        areaServed: ['Worldwide', 'India', 'United States', 'United Kingdom', 'Europe'],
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

    if (activePage === 'home' || activePage === 'contact') {
      const activeFaqs = faqs.length > 0 ? faqs : CONTACT_FAQ_ITEMS;
      graph.push({
        '@type': 'FAQPage',
        mainEntity: activeFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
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
  }, [activePage, settings, faqs, detailProject, detailPost]);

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
    inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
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
