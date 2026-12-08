import { useEffect } from 'react';
import { BlogPost, ProjectItem } from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';

export type ActiveRoutePage =
  | 'home'
  | 'contact'
  | 'services'
  | 'about'
  | 'work'
  | 'work-detail'
  | 'blog'
  | 'blog-detail'
  | 'admin';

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

export function SeoHead({
  activePage,
  settings,
  detailProject,
  detailPost,
}: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const hashRouteMap: Record<ActiveRoutePage, string> = {
      home: '/',
      about: '/#about',
      work: '/#work',
      'work-detail': detailProject ? `/#work/${detailProject.id}` : '/#work',
      services: '/#services',
      blog: '/#blog',
      'blog-detail': detailPost ? `/#blog/${detailPost.id}` : '/#blog',
      contact: '/#contact',
      admin: '/#admin',
    };

    const canonicalUrl = `${origin}${hashRouteMap[activePage]}`;

    let title = settings.seoTitle;
    let description = settings.seoDescription;
    let robots = 'index, follow';

    if (activePage === 'about') {
      title = `About ${settings.fullName} — Biography & Product Design Profile`;
      description = `Learn about ${settings.fullName}, Product Designer & UX Research specialist in ${settings.location}. Explore skills, career timeline, and design philosophy.`;
    } else if (activePage === 'work') {
      title = `${settings.fullName} Portfolio — Case Studies & Design Projects`;
      description = `Selected UI/UX, fintech, SaaS, and Webflow case studies by ${settings.fullName} (${settings.brandName}).`;
    } else if (activePage === 'work-detail' && detailProject) {
      title = `${detailProject.title} Case Study — ${settings.fullName} Portfolio`;
      description = detailProject.summary;
    } else if (activePage === 'services') {
      title = `Design, Webflow & UX Research Services — ${settings.fullName}`;
      description = `Explore product design, brand identity, Webflow development, and UX research capabilities offered by ${settings.fullName} in ${settings.location}.`;
    } else if (activePage === 'blog') {
      title = `Blog & Design Insights — ${settings.fullName} | ${settings.brandName}`;
      description = `Practical essays on UI/UX design, typography systems, Figma workflows, and product sprints by ${settings.fullName}.`;
    } else if (activePage === 'blog-detail' && detailPost) {
      title = `${detailPost.title} — ${settings.fullName}`;
      description = detailPost.excerpt;
    } else if (activePage === 'contact') {
      title = `Contact ${settings.fullName} — Start a Design Project or Enquiry`;
      description = `Get in touch with ${settings.fullName} in ${settings.location} (${settings.email}) for product design, UX research, or Webflow projects.`;
    } else if (activePage === 'admin') {
      title = `Private Workspace — ${settings.brandName}`;
      description = 'Private owner workspace.';
      robots = 'noindex, nofollow, noarchive';
    }

    const shareImagePath =
      activePage === 'blog-detail' && detailPost
        ? detailPost.image
        : '/src/assets/images/john_carter_portrait_1796313607221.jpg';
    const shareImageUrl = shareImagePath.startsWith('http')
      ? shareImagePath
      : `${origin}${shareImagePath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', settings.seoKeywords);
    setMetaTag('name', 'robots', robots);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', shareImageUrl);
    setMetaTag('property', 'og:site_name', `${settings.brandName} — ${settings.fullName}`);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', shareImageUrl);

    if (settings.gscVerification) {
      setMetaTag('name', 'google-site-verification', settings.gscVerification);
    }

    let canonicalLink = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Structured JSON-LD Schema.org graph tailored to active route
    const personEntity = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: settings.fullName,
      alternateName: `${settings.fullName} - Product Designer`,
      jobTitle: 'Product Designer & UX Research Specialist',
      url: origin,
      email: `mailto:${settings.email}`,
      telephone: settings.phone,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      sameAs: [settings.dribbbleUrl, settings.behanceUrl, settings.linkedinUrl],
      knowsAbout: [
        'Product Design',
        'UI/UX Design',
        'UX Research',
        'Brand Design',
        'Graphic Design',
        'Webflow Development',
      ],
    };

    const websiteEntity = {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: `${settings.fullName} Official Website`,
      alternateName: settings.brandName,
      url: origin,
      publisher: { '@id': `${origin}/#person` },
    };

    const breadcrumbItems: Array<{ name: string; item: string }> = [
      { name: 'Home', item: `${origin}/` },
    ];
    if (activePage === 'about') {
      breadcrumbItems.push({ name: 'About', item: `${origin}/#about` });
    } else if (activePage === 'work') {
      breadcrumbItems.push({ name: 'Work', item: `${origin}/#work` });
    } else if (activePage === 'work-detail' && detailProject) {
      breadcrumbItems.push({ name: 'Work', item: `${origin}/#work` });
      breadcrumbItems.push({
        name: detailProject.title,
        item: `${origin}/#work/${detailProject.id}`,
      });
    } else if (activePage === 'services') {
      breadcrumbItems.push({ name: 'Services', item: `${origin}/#services` });
    } else if (activePage === 'blog') {
      breadcrumbItems.push({ name: 'Blog', item: `${origin}/#blog` });
    } else if (activePage === 'blog-detail' && detailPost) {
      breadcrumbItems.push({ name: 'Blog', item: `${origin}/#blog` });
      breadcrumbItems.push({
        name: detailPost.title,
        item: `${origin}/#blog/${detailPost.id}`,
      });
    } else if (activePage === 'contact') {
      breadcrumbItems.push({ name: 'Contact', item: `${origin}/#contact` });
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
      });
    }

    if (activePage === 'blog-detail' && detailPost) {
      graph.push({
        '@type': 'Article',
        headline: detailPost.title,
        description: detailPost.excerpt,
        image: detailPost.image.startsWith('http')
          ? detailPost.image
          : `${origin}${detailPost.image}`,
        datePublished: detailPost.date,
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
  }, [activePage, settings, detailProject, detailPost]);

  // Inject GA4 or GTM only if configured with valid public IDs
  useEffect(() => {
    const gaId = settings.gaMeasurementId?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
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

  return null;
}
