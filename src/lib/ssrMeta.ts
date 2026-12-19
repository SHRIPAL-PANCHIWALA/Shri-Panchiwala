import type { Request } from 'express';
import {
  BLOG_POSTS,
  CORE_SERVICES,
  DEFAULT_CLIENT_SITE_SETTINGS,
  PROJECTS,
  safeExternalUrl,
  type BlogPost,
  type ProjectItem,
} from '../data/portfolioData.ts';
import { getPublicSiteBundle, type SiteSettingsRecord } from '../db/repository.ts';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function resolveRequestBaseUrl(req: Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, '')}`;
  }
  const proto =
    (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() ||
    req.protocol ||
    'https';
  const host =
    (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() ||
    req.headers.host ||
    'localhost:3000';
  return `${proto}://${host}`;
}

function replaceMetaByNameOrProperty(
  html: string,
  attr: 'name' | 'property',
  key: string,
  content: string
): string {
  const escapedContent = escapeHtmlAttr(content);
  const regex = new RegExp(
    `<meta\\b([^>]*\\b${attr}=["']${key}["'][^>]*)>`,
    'i'
  );
  if (regex.test(html)) {
    return html.replace(regex, `<meta ${attr}="${key}" content="${escapedContent}" />`);
  }
  return html.replace(
    '</head>',
    `  <meta ${attr}="${key}" content="${escapedContent}" />\n  </head>`
  );
}

function replaceLinkRel(
  html: string,
  rel: string,
  href: string,
  hreflang?: string
): string {
  const escapedHref = escapeHtmlAttr(href);
  const regex = hreflang
    ? new RegExp(`<link\\b[^>]*\\brel=["']${rel}["'][^>]*\\bhreflang=["']${hreflang}["'][^>]*>`, 'i')
    : new RegExp(`<link\\b(?![^>]*\\bhreflang=)[^>]*\\brel=["']${rel}["'][^>]*>`, 'i');

  const tag = hreflang
    ? `<link rel="${rel}" hreflang="${hreflang}" href="${escapedHref}" />`
    : `<link rel="${rel}" href="${escapedHref}" />`;

  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

function buildRouteMeta(
  cleanPath: string,
  baseUrl: string,
  settings: SiteSettingsRecord,
  projects: ProjectItem[],
  posts: BlogPost[],
  isKnownRoute: boolean
) {
  const brandName = settings.brandName?.trim() || 'Shri Design';
  const defaultShareImg = `${baseUrl}/assets/og-share-placeholder-1200x630.png`;

  let title = settings.seoTitle?.trim()
    ? settings.seoTitle.toLowerCase().includes(brandName.toLowerCase())
      ? settings.seoTitle
      : `${settings.seoTitle} | ${brandName}`
    : `${settings.fullName} — Product & UX/UI Designer | ${brandName}`;
  let description =
    settings.seoDescription ||
    `${settings.fullName} is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.`;
  let ogType = 'website';
  let robots =
    'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  let bingbot = 'index, follow';
  let imageUrl = defaultShareImg;
  let imageAlt = `${brandName} portfolio share preview banner for ${settings.fullName}`;
  let canonicalPath = cleanPath || '/';
  const breadcrumbItems: Array<{ name: string; item: string }> = [
    { name: 'Home', item: `${baseUrl}/` },
  ];

  let detailProject: ProjectItem | undefined;
  let detailPost: BlogPost | undefined;
  let routePage = 'home';

  if (!isKnownRoute) {
    routePage = 'not-found';
    title = `Page Not Found (404) | ${brandName}`;
    description = `The requested page could not be found on ${brandName}. Return to the portfolio homepage or browse case studies and services.`;
    robots = 'noindex, nofollow, noarchive';
    bingbot = 'noindex, nofollow';
  } else if (cleanPath === '/geo') {
    routePage = 'geo';
    title = `GEO & AEO Visibility Tracker | ${brandName}`;
    description =
      'Track brand visibility, citations, competitors, and Search Readiness Optimization (SRO) scores across live Google Search grounded AI responses.';
    breadcrumbItems.push({ name: 'GEO & AEO Tracker', item: `${baseUrl}/geo` });
  } else if (cleanPath === '/about') {
    routePage = 'about';
    ogType = 'profile';
    title = `About ${settings.fullName} — Product & UX Designer | ${brandName}`;
    description = `Learn how ${settings.fullName} combines UX research, product systems, and Framer builds in ${settings.location}. View career milestones and core capabilities.`;
    breadcrumbItems.push({ name: 'About', item: `${baseUrl}/about` });
  } else if (cleanPath === '/work') {
    routePage = 'work';
    title = `Product & UX Case Studies | ${brandName}`;
    description = `Browse selected SaaS, fintech, agency, and mobile product design case studies by ${settings.fullName}. Each breakdown covers UX strategy and outcomes.`;
    breadcrumbItems.push({ name: 'Work', item: `${baseUrl}/work` });
  } else if (cleanPath.startsWith('/work/')) {
    const slug = decodeURIComponent(cleanPath.slice('/work/'.length)).trim();
    detailProject = projects.find((p) => p.id === slug);
    if (detailProject) {
      routePage = 'work-detail';
      title = `${detailProject.title} Case Study | ${brandName}`;
      description = detailProject.summary;
      const customImg =
        detailProject.coverImage?.trim() || detailProject.caseStudyImages?.[0]?.url?.trim();
      if (customImg) {
        imageUrl = customImg.startsWith('http')
          ? customImg
          : `${baseUrl}${customImg.startsWith('/') ? '' : '/'}${customImg}`;
        imageAlt = `${detailProject.title} — ${detailProject.tagline}`;
      }
      breadcrumbItems.push({ name: 'Work', item: `${baseUrl}/work` });
      breadcrumbItems.push({
        name: detailProject.title,
        item: `${baseUrl}/work/${encodeURIComponent(detailProject.id)}`,
      });
    }
  } else if (cleanPath === '/services') {
    routePage = 'services';
    title = `Product, UX/UI & Framer Services | ${brandName}`;
    description = `Partner with ${settings.fullName} for Product Design, UX/UI sprints, brand systems, and responsive Framer builds tailored for SaaS teams.`;
    breadcrumbItems.push({ name: 'Services', item: `${baseUrl}/services` });
  } else if (cleanPath === '/blog') {
    routePage = 'blog';
    title = `Product Design & UX Blog | ${brandName}`;
    description = `Read practical essays on UX workflows, Figma design systems, typography, and Client-First web architecture by ${settings.fullName}.`;
    breadcrumbItems.push({ name: 'Blog', item: `${baseUrl}/blog` });
  } else if (cleanPath.startsWith('/blog/')) {
    const slug = decodeURIComponent(cleanPath.slice('/blog/'.length)).trim();
    detailPost = posts.find((p) => p.id === slug);
    if (detailPost) {
      routePage = 'blog-detail';
      ogType = 'article';
      title = `${detailPost.title} | ${brandName}`;
      description = detailPost.excerpt;
      if (detailPost.image?.trim()) {
        imageUrl = detailPost.image.startsWith('http')
          ? detailPost.image
          : `${baseUrl}${detailPost.image.startsWith('/') ? '' : '/'}${detailPost.image}`;
        imageAlt = `${detailPost.title} article cover`;
      }
      breadcrumbItems.push({ name: 'Blog', item: `${baseUrl}/blog` });
      breadcrumbItems.push({
        name: detailPost.title,
        item: `${baseUrl}/blog/${encodeURIComponent(detailPost.id)}`,
      });
    }
  } else if (cleanPath === '/contact') {
    routePage = 'contact';
    title = `Contact & Project Enquiries | ${brandName}`;
    description = `Start a product design, UX audit, or Framer build with ${settings.fullName} in ${settings.location}. Replies are sent within one business day.`;
    breadcrumbItems.push({ name: 'Contact', item: `${baseUrl}/contact` });
  } else if (cleanPath === '/thank-you') {
    routePage = 'thank-you';
    title = `Enquiry Received — Thank You | ${brandName}`;
    description = `Thank you for contacting ${settings.fullName} at ${brandName}. Your project brief has been saved and will be answered within one business day.`;
    robots = 'noindex, nofollow, noarchive';
    bingbot = 'noindex, nofollow';
  } else if (cleanPath === '/privacy') {
    routePage = 'privacy';
    title = `Privacy Policy & Data Protection | ${brandName}`;
    description = `Read how ${brandName} collects, stores, and protects contact enquiries, newsletter emails, and analytics consent preferences.`;
    breadcrumbItems.push({ name: 'Privacy', item: `${baseUrl}/privacy` });
  } else if (cleanPath === '/terms') {
    routePage = 'terms';
    title = `Terms of Service | ${brandName}`;
    description = `Review the portfolio terms of use, intellectual property rights, and project collaboration guidelines for ${brandName}.`;
    breadcrumbItems.push({ name: 'Terms', item: `${baseUrl}/terms` });
  } else if (cleanPath === '/admin' || cleanPath === '/login') {
    routePage = 'admin';
    title = `Private Workspace | ${brandName}`;
    description = 'Private owner workspace for managing portfolio case studies, blog articles, and enquiries.';
    robots = 'noindex, nofollow, noarchive';
    bingbot = 'noindex, nofollow';
    canonicalPath = '/admin';
  }

  const canonicalUrl = `${baseUrl}${canonicalPath === '/' ? '/' : canonicalPath}`;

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

  const personEntity = {
    '@type': 'Person',
    '@id': `${baseUrl}/#person`,
    name: settings.fullName,
    alternateName: [brandName, `${settings.fullName} - Product Designer`],
    jobTitle: 'Product Designer, UX/UI Designer & UX Researcher',
    url: `${baseUrl}/`,
    image: `${baseUrl}/assets/aistudio/shripal_portrait-960w.webp`,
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
      'Naapbooks Limited',
      'VizMan Suite',
      'Jalpaan POS',
      'InsiderQ',
      'Ezeo',
    ],
  };

  const websiteEntity = {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: `${settings.fullName} Official Portfolio`,
    alternateName: brandName,
    description: settings.seoDescription,
    url: `${baseUrl}/`,
    publisher: { '@id': `${baseUrl}/#person` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/work?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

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

  if (routePage === 'geo') {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${baseUrl}/geo#app`,
      name: 'GEO & AEO AI Visibility Tracker',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      url: `${baseUrl}/geo`,
      description,
      creator: { '@id': `${baseUrl}/#person` },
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
  } else if (routePage === 'home' || routePage === 'about') {
    graph.push({
      '@type': 'ProfilePage',
      mainEntity: { '@id': `${baseUrl}/#person` },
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

  if (routePage === 'home' || routePage === 'services') {
    graph.push({
      '@type': 'ProfessionalService',
      '@id': `${baseUrl}/#service`,
      name: `${brandName} — ${settings.fullName}`,
      url: `${baseUrl}/services`,
      provider: { '@id': `${baseUrl}/#person` },
      areaServed: ['India'],
      serviceType: CORE_SERVICES.map((svc) => svc.title),
    });
  }

  if (routePage === 'work-detail' && detailProject) {
    graph.push({
      '@type': 'CreativeWork',
      name: detailProject.title,
      headline: detailProject.tagline,
      description: detailProject.summary,
      genre: detailProject.category,
      image: imageUrl,
      creator: { '@id': `${baseUrl}/#person` },
      url: canonicalUrl,
    });
  }

  if (routePage === 'blog-detail' && detailPost) {
    graph.push({
      '@type': 'Article',
      headline: detailPost.title,
      description: detailPost.excerpt,
      image: imageUrl,
      datePublished: detailPost.date,
      dateModified: '2026-12-12',
      author: { '@id': `${baseUrl}/#person` },
      publisher: { '@id': `${baseUrl}/#person` },
      mainEntityOfPage: canonicalUrl,
    });
  }

  return {
    title,
    description,
    ogType,
    robots,
    bingbot,
    canonicalUrl,
    imageUrl,
    imageAlt,
    siteName: `${brandName} — ${settings.fullName}`,
    jsonLd: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replace(/</g, '\\u003c'),
  };
}

export async function renderRouteMetaHtml(
  templateHtml: string,
  req: Request,
  isKnownRoute: boolean
): Promise<string> {
  const baseUrl = resolveRequestBaseUrl(req);
  const cleanPath = (req.path || '/').replace(/\/+$/, '') || '/';

  let settings: SiteSettingsRecord = DEFAULT_CLIENT_SITE_SETTINGS;
  let projects: ProjectItem[] = PROJECTS;
  let posts: BlogPost[] = BLOG_POSTS;

  try {
    const bundle = await getPublicSiteBundle();
    settings = bundle.settings;
    if (bundle.projects.length > 0) projects = bundle.projects;
    if (bundle.posts.length > 0) posts = bundle.posts;
  } catch {
    // Use bundled defaults cleanly if DB unavailable
  }

  const meta = buildRouteMeta(
    cleanPath,
    baseUrl,
    settings,
    projects,
    posts,
    isKnownRoute
  );

  let html = templateHtml;
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );
  html = replaceMetaByNameOrProperty(html, 'name', 'description', meta.description);
  html = replaceMetaByNameOrProperty(
    html,
    'name',
    'keywords',
    settings.seoKeywords || DEFAULT_CLIENT_SITE_SETTINGS.seoKeywords
  );
  html = replaceMetaByNameOrProperty(html, 'name', 'robots', meta.robots);
  html = replaceMetaByNameOrProperty(html, 'name', 'googlebot', meta.robots);
  html = replaceMetaByNameOrProperty(html, 'name', 'bingbot', meta.bingbot);

  html = replaceLinkRel(html, 'canonical', meta.canonicalUrl);
  html = replaceLinkRel(html, 'alternate', meta.canonicalUrl, 'en');
  html = replaceLinkRel(html, 'alternate', meta.canonicalUrl, 'x-default');

  html = replaceMetaByNameOrProperty(html, 'property', 'og:title', meta.title);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:description', meta.description);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:type', meta.ogType);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:url', meta.canonicalUrl);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:site_name', meta.siteName);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:image', meta.imageUrl);
  html = replaceMetaByNameOrProperty(html, 'property', 'og:image:alt', meta.imageAlt);

  html = replaceMetaByNameOrProperty(html, 'name', 'twitter:title', meta.title);
  html = replaceMetaByNameOrProperty(html, 'name', 'twitter:description', meta.description);
  html = replaceMetaByNameOrProperty(html, 'name', 'twitter:image', meta.imageUrl);
  html = replaceMetaByNameOrProperty(html, 'name', 'twitter:image:alt', meta.imageAlt);

  html = html.replace(
    /<script id="dynamic-json-ld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="dynamic-json-ld" type="application/ld+json">${meta.jsonLd}</script>`
  );

  const safeHref = (raw: string, fallback: string) =>
    /^https?:\/\//i.test(raw) || raw.startsWith('/') ? raw : fallback;
  const safeEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
    settings.email || ''
  )
    ? settings.email
    : 'modishri6@gmail.com';
  const headingText =
    cleanPath === '/'
      ? `${settings.fullName} — ${settings.heroHeadline || 'Product Designer from India'}`
      : meta.title.split('|')[0]?.trim() || settings.fullName;
  const introText =
    cleanPath === '/'
      ? settings.heroSummary || meta.description
      : meta.description;
  const brandLabel = escapeHtmlText(settings.brandName || 'Shri Design');
  const portraitSrc = escapeHtmlAttr(
    safeHref('/assets/aistudio/shripal_portrait-960w.webp', '/assets/aistudio/shripal_portrait-960w.webp')
  );
  const projectLinksHtml = projects
    .slice(0, 6)
    .map(
      (p) =>
        `<li><a href="/work/${escapeHtmlAttr(encodeURIComponent(p.id))}">${escapeHtmlText(
          p.title
        )}</a> — ${escapeHtmlText(p.tagline)}</li>`
    )
    .join('');

  const fallbackHtml = `<div class="min-h-screen bg-[#0B0C0F] text-[#E5E7EB] px-6 py-10">
      <div class="mx-auto max-w-5xl space-y-10">
        <header class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <a href="/" class="text-lg font-semibold tracking-tight text-white">${brandLabel}</a>
          <nav aria-label="Primary navigation" class="flex flex-wrap gap-5 text-sm text-[#9CA2AF]">
            <a href="/about" class="hover:text-white">About</a>
            <a href="/work" class="hover:text-white">Work</a>
            <a href="/services" class="hover:text-white">Services</a>
            <a href="/blog" class="hover:text-white">Blog</a>
            <a href="/contact" class="hover:text-white">Contact</a>
          </nav>
        </header>
        <main class="space-y-10">
          <section class="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-center">
            <div class="space-y-4">
              <h1 class="text-4xl font-semibold tracking-tight text-white">${escapeHtmlText(headingText)}</h1>
              <p class="max-w-2xl text-base leading-relaxed text-[#9CA2AF]">${escapeHtmlText(introText)}</p>
              <div class="flex flex-wrap items-center gap-4 pt-2">
                <a href="/contact" class="inline-block rounded-lg bg-[#7DE917] px-5 py-2.5 text-sm font-semibold text-[#0B0C0F]">Start a Project</a>
                <a href="/work" class="inline-block rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white">View Case Studies</a>
              </div>
            </div>
            <img src="${portraitSrc}" alt="${escapeHtmlAttr(
              `${settings.fullName}, Product Designer and UX/UI Designer`
            )}" width="160" height="160" class="h-40 w-40 rounded-2xl object-cover border border-white/10" />
          </section>
          <section class="space-y-3">
            <h2 class="text-xl font-semibold text-white">Core Services &amp; Selected Work</h2>
            <p class="max-w-3xl text-sm leading-relaxed text-[#9CA2AF]">${escapeHtmlText(
              settings.aboutStory ||
                'Product Design, UX/UI Design, UX Research, Graphic & Brand Design, and No-Code Framer Development for SaaS, fintech, and enterprise product teams.'
            )}</p>
            ${projectLinksHtml ? `<ul class="space-y-1.5 text-sm text-[#9CA2AF]">${projectLinksHtml}</ul>` : ''}
          </section>
        </main>
        <footer class="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-[#9CA2AF]">
          <p>Contact: <a href="mailto:${escapeHtmlAttr(safeEmail)}" class="text-[#7DE917]">${escapeHtmlText(
            safeEmail
          )}</a> · ${escapeHtmlText(settings.location || 'Ahmedabad, Gujarat, India')}</p>
          <div class="flex gap-5">
            <a href="/privacy" class="hover:text-white">Privacy Policy</a>
            <a href="/terms" class="hover:text-white">Terms of Service</a>
          </div>
        </footer>
      </div>
    </div>`;

  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<script\b[^>]*src=["']\/src\/main\.tsx["']|<script\b[^>]*type=["']module["'])/i,
    `<div id="root">${fallbackHtml}</div>\n    `
  );

  return html;
}
