import crypto from 'node:crypto';
import { asc, count, desc, eq } from 'drizzle-orm';
import { db, pool } from './index.ts';
import {
  auditLogs,
  blogPosts,
  enquiries,
  newsletterSubscribers,
  projects,
  siteSettings,
  trustedCompanies,
  users,
} from './schema.ts';
import { SITE_CONFIG_UID } from './users.ts';
import {
  BLOG_POSTS,
  CONTACT_INFO,
  DEFAULT_EXTENDED_SITE_CONTENT,
  PROJECTS,
  SOCIAL_LINKS,
} from '../data/portfolioData.ts';
import type {
  BlogPost,
  CaseStudyMediaItem,
  ExtendedSiteContent,
  ProjectItem,
} from '../data/portfolioData.ts';

export interface TrustedCompanyRecord {
  id: number;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  category: string;
  sortOrder: number;
}

const DEFAULT_TRUSTED_COMPANIES = [
  {
    name: 'Logoipsum',
    logoUrl: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
    websiteUrl: 'https://logoipsum.com',
    category: 'Enterprise SaaS',
    sortOrder: 1,
  },
  {
    name: 'FinScale',
    logoUrl: '/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg',
    websiteUrl: 'https://finscale.example',
    category: 'Fintech',
    sortOrder: 2,
  },
  {
    name: 'CloudFlow University',
    logoUrl: '/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg',
    websiteUrl: 'https://cloudflow.example',
    category: 'Education Platform',
    sortOrder: 3,
  },
  {
    name: 'ApexLabs',
    logoUrl: '/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg',
    websiteUrl: 'https://apexlabs.example',
    category: 'AI Infrastructure',
    sortOrder: 4,
  },
  {
    name: 'Synapse',
    logoUrl: '/src/assets/images/blog_sprint_team_review_1796320183683.jpg',
    websiteUrl: 'https://synapse.example',
    category: 'Mobile App',
    sortOrder: 5,
  },
];

export interface SiteSettingsRecord {
  id?: number;
  brandName: string;
  fullName: string;
  roleTitle: string;
  heroGreeting: string;
  heroHeadline: string;
  heroSummary: string;
  aboutHeadline: string;
  aboutStory: string;
  email: string;
  phone: string;
  location: string;
  dribbbleUrl: string;
  behanceUrl: string;
  linkedinUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  gaMeasurementId: string;
  gtmId: string;
  gscVerification: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  brandName: 'Shri Design',
  fullName: CONTACT_INFO.fullName,
  roleTitle: CONTACT_INFO.roleTitle,
  heroGreeting: "Hi, I'm Shripal Panchiwala",
  heroHeadline: 'Product Designer from India',
  heroSummary:
    'I am a Product Designer and UX/UI Designer from India helping SaaS and fintech teams craft simple digital products, clear brand systems, and fast Framer sites.',
  aboutHeadline:
    "Hello! I'm a passionate Product Designer, with over 3 years of experience, based in Ahmedabad",
  aboutStory:
    'Based in Ahmedabad, India, I lead design work across Product Design, UX/UI Design, Brand Design, UX research, and No-Code Framer builds for global product teams.',
  email: CONTACT_INFO.email,
  phone: CONTACT_INFO.phone,
  location: CONTACT_INFO.location,
  dribbbleUrl: SOCIAL_LINKS[0].url,
  behanceUrl: SOCIAL_LINKS[1].url,
  linkedinUrl: SOCIAL_LINKS[2].url,
  seoTitle: 'Shripal Panchiwala — Product & UX/UI Designer | Shri Design',
  seoDescription:
    'Shripal Panchiwala is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.',
  seoKeywords:
    'Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer, Naapbooks, Naapbooks Limited, Nappbooks, VizMan, Vizman Visitor Management, Jalpaan, Jalpaan POS, InsiderQ, Ezeo',
  gaMeasurementId: process.env.VITE_GA_MEASUREMENT_ID || '',
  gtmId: process.env.VITE_GTM_ID || 'GTM-M3TC24SK',
  gscVerification: process.env.VITE_GSC_VERIFICATION || '',
};

let seedPromise: Promise<void> | null = null;

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function hashClientIp(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(`${ip}:${process.env.IP_HASH_SALT || 'shri-design-salt'}`)
    .digest('hex')
    .slice(0, 16);
}

async function ensureSchemaTables(): Promise<void> {
  try {
    const check = await pool.query<{
      site_settings: string | null;
      geo_prompts: string | null;
      geo_tracking_runs: string | null;
      geo_sro_audits: string | null;
      site_analytics_events: string | null;
    }>(
      `SELECT
        to_regclass('public.site_settings') AS site_settings,
        to_regclass('public.geo_prompts') AS geo_prompts,
        to_regclass('public.geo_tracking_runs') AS geo_tracking_runs,
        to_regclass('public.geo_sro_audits') AS geo_sro_audits,
        to_regclass('public.site_analytics_events') AS site_analytics_events`
    );
    const row = check.rows[0];
    if (
      row?.site_settings &&
      row?.geo_prompts &&
      row?.geo_tracking_runs &&
      row?.geo_sro_audits &&
      row?.site_analytics_events
    ) {
      return;
    }
    if (row?.site_settings && process.env.SQL_HOST) {
      console.warn(
        'Missing optional DB tables on Cloud SQL; skipping runtime DDL for least-privilege user. Run schema migration to create:',
        Object.entries(row)
          .filter(([, exists]) => !exists)
          .map(([name]) => name)
          .join(', ')
      );
      return;
    }
  } catch {
    // Proceed to fallback DDL attempt only if check fails
  }

  try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      uid TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      brand_name TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      hero_greeting TEXT NOT NULL,
      hero_headline TEXT NOT NULL,
      hero_summary TEXT NOT NULL,
      about_headline TEXT NOT NULL,
      about_story TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      location TEXT NOT NULL,
      dribbble_url TEXT NOT NULL,
      behance_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      seo_keywords TEXT NOT NULL,
      ga_measurement_id TEXT NOT NULL DEFAULT '',
      gtm_id TEXT NOT NULL DEFAULT '',
      gsc_verification TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      quarter TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      tagline TEXT NOT NULL,
      headline_mockup TEXT NOT NULL,
      subline_mockup TEXT NOT NULL,
      backdrop_type TEXT NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      icon TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      font_name TEXT NOT NULL,
      client TEXT NOT NULL,
      role TEXT NOT NULL,
      deliverables_json TEXT NOT NULL,
      outcomes_json TEXT NOT NULL,
      challenge TEXT NOT NULL,
      solution TEXT NOT NULL,
      overview_points_json TEXT NOT NULL,
      execution_notes_json TEXT NOT NULL,
      results_summary TEXT NOT NULL,
      result_highlights_json TEXT NOT NULL,
      cover_image TEXT NOT NULL DEFAULT '',
      case_study_images_json TEXT NOT NULL DEFAULT '[]',
      live_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS blog_posts (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      read_time TEXT NOT NULL,
      image TEXT NOT NULL,
      secondary_image TEXT NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      lead_heading TEXT NOT NULL,
      paragraphs_json TEXT NOT NULL,
      speed_heading TEXT NOT NULL,
      speed_intro TEXT NOT NULL,
      speed_points_json TEXT NOT NULL,
      speed_outro TEXT NOT NULL,
      middle_paragraph TEXT NOT NULL,
      features_heading TEXT NOT NULL,
      features_paragraph TEXT NOT NULL,
      pull_quote TEXT NOT NULL,
      quote_followup TEXT NOT NULL,
      wrap_up_heading TEXT NOT NULL,
      wrap_up_paragraph TEXT NOT NULL,
      takeaways_json TEXT NOT NULL,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS enquiries (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      consent_accepted BOOLEAN NOT NULL DEFAULT TRUE,
      status TEXT NOT NULL DEFAULT 'new',
      ip_hash TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      actor_uid TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      target_resource TEXT NOT NULL,
      ip_hash TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS trusted_companies (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Partner',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS geo_prompts (
      id SERIAL PRIMARY KEY,
      prompt_text TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      domain TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT 'India',
      niche TEXT NOT NULL DEFAULT 'Product & UX Design',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS geo_tracking_runs (
      id SERIAL PRIMARY KEY,
      prompt_id INTEGER,
      prompt_text TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      domain TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT 'India',
      engine TEXT NOT NULL DEFAULT 'gemini-4-hydrogen + Google Search',
      mentioned BOOLEAN NOT NULL DEFAULT FALSE,
      mention_count INTEGER NOT NULL DEFAULT 0,
      rank_position INTEGER,
      visibility_score INTEGER NOT NULL DEFAULT 0,
      sentiment TEXT NOT NULL DEFAULT 'absent',
      citations_json TEXT NOT NULL DEFAULT '[]',
      competitors_json TEXT NOT NULL DEFAULT '[]',
      answer_excerpt TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS geo_sro_audits (
      id SERIAL PRIMARY KEY,
      target_url TEXT NOT NULL,
      overall_score INTEGER NOT NULL DEFAULT 0,
      checks_json TEXT NOT NULL DEFAULT '[]',
      recommendations_json TEXT NOT NULL DEFAULT '[]',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS site_analytics_events (
      id SERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      path TEXT NOT NULL,
      visitor_hash TEXT NOT NULL DEFAULT '',
      referrer_host TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT 'Desktop',
      browser TEXT NOT NULL DEFAULT 'Other',
      error_message TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_site_analytics_created_at
      ON site_analytics_events (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_site_analytics_event_type
      ON site_analytics_events (event_type);
  `);
  } catch (error) {
    const code = (error as { code?: string; cause?: { code?: string } })?.code ||
      (error as { cause?: { code?: string } })?.cause?.code;
    if (code === '42501') {
      console.warn('Skipping runtime DDL: database user lacks CREATE privilege on schema public.');
      return;
    }
    throw error;
  }
}

export async function ensureInitialSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        await ensureSchemaTables();
        const [{ value: settingsCount }] = await db
          .select({ value: count() })
          .from(siteSettings);
        if (Number(settingsCount) === 0) {
          await db.insert(siteSettings).values({
            brandName: DEFAULT_SITE_SETTINGS.brandName,
            fullName: DEFAULT_SITE_SETTINGS.fullName,
            roleTitle: DEFAULT_SITE_SETTINGS.roleTitle,
            heroGreeting: DEFAULT_SITE_SETTINGS.heroGreeting,
            heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
            heroSummary: DEFAULT_SITE_SETTINGS.heroSummary,
            aboutHeadline: DEFAULT_SITE_SETTINGS.aboutHeadline,
            aboutStory: DEFAULT_SITE_SETTINGS.aboutStory,
            email: DEFAULT_SITE_SETTINGS.email,
            phone: DEFAULT_SITE_SETTINGS.phone,
            location: DEFAULT_SITE_SETTINGS.location,
            dribbbleUrl: DEFAULT_SITE_SETTINGS.dribbbleUrl,
            behanceUrl: DEFAULT_SITE_SETTINGS.behanceUrl,
            linkedinUrl: DEFAULT_SITE_SETTINGS.linkedinUrl,
            seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
            seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
            seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
            gaMeasurementId: DEFAULT_SITE_SETTINGS.gaMeasurementId,
            gtmId: DEFAULT_SITE_SETTINGS.gtmId,
            gscVerification: DEFAULT_SITE_SETTINGS.gscVerification,
          });
        } else {
          await db
            .update(siteSettings)
            .set({ phone: '' })
            .where(eq(siteSettings.phone, '+916355460666'));
          await db
            .update(siteSettings)
            .set({
              seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
              updatedAt: new Date(),
            })
            .where(
              eq(
                siteSettings.seoKeywords,
                'Shripal Panchiwala, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Shripal Panchiwala Biography, Shripal Panchiwala Contact, Shripal Panchiwala Portfolio, Product Designer India'
              )
            );
          await db
            .update(siteSettings)
            .set({
              seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
              updatedAt: new Date(),
            })
            .where(
              eq(
                siteSettings.seoKeywords,
                'Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer'
              )
            );
        }

        const [{ value: projectCount }] = await db
          .select({ value: count() })
          .from(projects);
        if (Number(projectCount) === 0) {
          for (let i = 0; i < PROJECTS.length; i += 1) {
            const p = PROJECTS[i];
            await db
              .insert(projects)
              .values({
                slug: p.id,
                title: p.title,
                quarter: p.quarter,
                category: p.category,
                summary: p.summary,
                tagline: p.tagline,
                headlineMockup: p.headlineMockup,
                sublineMockup: p.sublineMockup,
                backdropType: p.backdropType,
                featured: p.featured,
                icon: p.icon,
                accentColor: p.accentColor,
                fontName: p.fontName,
                client: p.client,
                role: p.role,
                deliverablesJson: JSON.stringify(p.deliverables),
                outcomesJson: JSON.stringify(p.outcomes),
                challenge: p.challenge,
                solution: p.solution,
                overviewPointsJson: JSON.stringify(p.overviewPoints),
                executionNotesJson: JSON.stringify(p.executionNotes),
                resultsSummary: p.resultsSummary,
                resultHighlightsJson: JSON.stringify(p.resultHighlights),
                sortOrder: i,
              })
              .onConflictDoNothing({ target: projects.slug });
          }
        }

        const [{ value: postCount }] = await db
          .select({ value: count() })
          .from(blogPosts);
        if (Number(postCount) === 0) {
          for (const post of BLOG_POSTS) {
            await db
              .insert(blogPosts)
              .values({
                slug: post.id,
                title: post.title,
                excerpt: post.excerpt,
                category: post.category,
                date: post.date,
                readTime: post.readTime,
                image: post.image,
                secondaryImage: post.secondaryImage,
                featured: post.featured,
                leadHeading: post.leadHeading,
                paragraphsJson: JSON.stringify(post.paragraphs),
                speedHeading: post.speedHeading,
                speedIntro: post.speedIntro,
                speedPointsJson: JSON.stringify(post.speedPoints),
                speedOutro: post.speedOutro,
                middleParagraph: post.middleParagraph,
                featuresHeading: post.featuresHeading,
                featuresParagraph: post.featuresParagraph,
                pullQuote: post.pullQuote,
                quoteFollowup: post.quoteFollowup,
                wrapUpHeading: post.wrapUpHeading,
                wrapUpParagraph: post.wrapUpParagraph,
                takeawaysJson: JSON.stringify(post.takeaways),
                seoTitle: `${post.title} | Shripal Panchiwala`,
                seoDescription: post.excerpt,
                published: true,
              })
              .onConflictDoNothing({ target: blogPosts.slug });
          }
        }

        const [{ value: tcCount }] = await db
          .select({ value: count() })
          .from(trustedCompanies);
        if (Number(tcCount) === 0) {
          for (const tc of DEFAULT_TRUSTED_COMPANIES) {
            await db.insert(trustedCompanies).values(tc).onConflictDoNothing();
          }
        }
      } catch (error) {
        seedPromise = null;
        throw error;
      }
    })();
  }
  return seedPromise;
}

function mapDbProject(row: typeof projects.$inferSelect): ProjectItem & { dbId: number } {
  return {
    dbId: row.id,
    id: row.slug,
    title: row.title,
    quarter: row.quarter,
    category: (row.category as ProjectItem['category']) || 'SaaS',
    summary: row.summary,
    tagline: row.tagline,
    headlineMockup: row.headlineMockup,
    sublineMockup: row.sublineMockup,
    backdropType: (row.backdropType as ProjectItem['backdropType']) || 'invstor',
    featured: row.featured,
    icon: row.icon,
    accentColor: row.accentColor,
    fontName: row.fontName,
    client: row.client,
    role: row.role,
    deliverables: safeJsonParse<string[]>(row.deliverablesJson, []),
    outcomes: safeJsonParse<{ label: string; value: string }[]>(row.outcomesJson, []),
    challenge: row.challenge,
    solution: row.solution,
    overviewPoints: safeJsonParse<string[]>(row.overviewPointsJson, []),
    executionNotes: safeJsonParse<string[]>(row.executionNotesJson, []),
    resultsSummary: row.resultsSummary,
    resultHighlights: safeJsonParse<string[]>(row.resultHighlightsJson, []),
    coverImage: row.coverImage || '',
    caseStudyImages: safeJsonParse<CaseStudyMediaItem[]>(row.caseStudyImagesJson, []),
    liveUrl: row.liveUrl || '',
  };
}

function mapDbBlogPost(
  row: typeof blogPosts.$inferSelect
): BlogPost & { dbId: number; published: boolean; seoTitle: string; seoDescription: string } {
  return {
    dbId: row.id,
    id: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: (row.category as BlogPost['category']) || 'Articles',
    date: row.date,
    readTime: row.readTime,
    image: row.image,
    secondaryImage: row.secondaryImage,
    featured: row.featured,
    leadHeading: row.leadHeading,
    paragraphs: safeJsonParse<string[]>(row.paragraphsJson, []),
    speedHeading: row.speedHeading,
    speedIntro: row.speedIntro,
    speedPoints: safeJsonParse<string[]>(row.speedPointsJson, []),
    speedOutro: row.speedOutro,
    middleParagraph: row.middleParagraph,
    featuresHeading: row.featuresHeading,
    featuresParagraph: row.featuresParagraph,
    pullQuote: row.pullQuote,
    quoteFollowup: row.quoteFollowup,
    wrapUpHeading: row.wrapUpHeading,
    wrapUpParagraph: row.wrapUpParagraph,
    takeaways: safeJsonParse<string[]>(row.takeawaysJson, []),
    published: row.published,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  };
}

function mergeExtendedContent(raw?: Partial<ExtendedSiteContent> | null): ExtendedSiteContent {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_EXTENDED_SITE_CONTENT;
  }
  return {
    ...DEFAULT_EXTENDED_SITE_CONTENT,
    ...raw,
    heroStickers:
      Array.isArray(raw.heroStickers) && raw.heroStickers.length > 0
        ? raw.heroStickers
        : DEFAULT_EXTENDED_SITE_CONTENT.heroStickers,
    heroShowcases:
      Array.isArray(raw.heroShowcases) && raw.heroShowcases.length > 0
        ? raw.heroShowcases
        : DEFAULT_EXTENDED_SITE_CONTENT.heroShowcases,
    aboutHighlights:
      Array.isArray(raw.aboutHighlights) && raw.aboutHighlights.length > 0
        ? raw.aboutHighlights
        : DEFAULT_EXTENDED_SITE_CONTENT.aboutHighlights,
    aboutSkills:
      Array.isArray(raw.aboutSkills) && raw.aboutSkills.length > 0
        ? raw.aboutSkills
        : DEFAULT_EXTENDED_SITE_CONTENT.aboutSkills,
    careerTracks:
      Array.isArray(raw.careerTracks) && raw.careerTracks.length > 0
        ? raw.careerTracks
        : DEFAULT_EXTENDED_SITE_CONTENT.careerTracks,
    featuredBrands:
      Array.isArray(raw.featuredBrands) && raw.featuredBrands.length > 0
        ? raw.featuredBrands
        : DEFAULT_EXTENDED_SITE_CONTENT.featuredBrands,
    coreServices:
      Array.isArray(raw.coreServices) && raw.coreServices.length > 0
        ? raw.coreServices
        : DEFAULT_EXTENDED_SITE_CONTENT.coreServices,
    testimonials: Array.isArray(raw.testimonials)
      ? raw.testimonials.filter(
          (t) =>
            !(
              (t.id === 'sophie-moore' && t.name === 'Sophie Moore') ||
              (t.id === 'david-chen' && t.name === 'David Chen') ||
              (t.id === 'elena-brooks' && t.name === 'Elena Brooks')
            )
        )
      : [],
    faqs:
      Array.isArray(raw.faqs) && raw.faqs.length > 0
        ? raw.faqs.map((faq) =>
            faq.question.toLowerCase().includes('international') ||
            faq.answer.toLowerCase().includes('united states')
              ? {
                  question: 'Do you work with product teams across India?',
                  answer:
                    'Yes — based in Ahmedabad, I collaborate with founders, startups, and product teams across India using Figma, async Loom walkthroughs, and regular sprint reviews.',
                }
              : faq
          )
        : DEFAULT_EXTENDED_SITE_CONTENT.faqs,
    sectionVisibility: {
      ...DEFAULT_EXTENDED_SITE_CONTENT.sectionVisibility,
      ...(raw.sectionVisibility && typeof raw.sectionVisibility === 'object'
        ? raw.sectionVisibility
        : {}),
    },
    figmaCommunity:
      raw.figmaCommunity && typeof raw.figmaCommunity === 'object'
        ? {
            ...DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!,
            ...raw.figmaCommunity,
            secondaryProfileUrl:
              raw.figmaCommunity.secondaryProfileUrl ||
              DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.secondaryProfileUrl,
            secondaryProfileHandle:
              raw.figmaCommunity.secondaryProfileHandle ||
              DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.secondaryProfileHandle,
            resources: Array.isArray(raw.figmaCommunity.resources)
              ? raw.figmaCommunity.resources.map((item) => {
                  const defaultMatch =
                    DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.resources.find(
                      (def) => def.id === item.id || def.title === item.title
                    );
                  return {
                    ...item,
                    imageUrl: item.imageUrl || defaultMatch?.imageUrl || '',
                    profileHandle:
                      item.profileHandle ||
                      defaultMatch?.profileHandle ||
                      raw.figmaCommunity?.profileHandle ||
                      '@shri3354',
                  };
                })
              : DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.resources,
            behanceHandle:
              raw.figmaCommunity.behanceHandle ||
              DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.behanceHandle,
            behanceItems:
              Array.isArray(raw.figmaCommunity.behanceItems) &&
              raw.figmaCommunity.behanceItems.length > 0
                ? raw.figmaCommunity.behanceItems
                : DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.behanceItems,
            dribbbleHandle:
              raw.figmaCommunity.dribbbleHandle ||
              DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.dribbbleHandle,
            dribbbleItems:
              Array.isArray(raw.figmaCommunity.dribbbleItems) &&
              raw.figmaCommunity.dribbbleItems.length > 0
                ? raw.figmaCommunity.dribbbleItems
                : DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity!.dribbbleItems,
          }
        : DEFAULT_EXTENDED_SITE_CONTENT.figmaCommunity,
  };
}

export async function getExtendedSiteContentRecord(): Promise<ExtendedSiteContent> {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, SITE_CONFIG_UID))
      .limit(1);
    const rawJson = rows[0]?.email;
    if (!rawJson) return DEFAULT_EXTENDED_SITE_CONTENT;
    const parsed = safeJsonParse<Partial<ExtendedSiteContent>>(rawJson, {});
    return mergeExtendedContent(parsed);
  } catch (error) {
    console.warn('Extended site content fallback used:', error);
    return DEFAULT_EXTENDED_SITE_CONTENT;
  }
}

export async function updateExtendedSiteContentRecord(
  data: Partial<ExtendedSiteContent>
): Promise<ExtendedSiteContent> {
  try {
    await ensureInitialSeedData();
    const current = await getExtendedSiteContentRecord();
    const merged = mergeExtendedContent({
      ...current,
      ...data,
      sectionVisibility: {
        ...current.sectionVisibility,
        ...(data.sectionVisibility || {}),
      },
    });
    const serialized = JSON.stringify(merged);
    await db
      .insert(users)
      .values({
        uid: SITE_CONFIG_UID,
        email: serialized,
        role: 'config',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: serialized, role: 'config' },
      });
    return merged;
  } catch (error) {
    console.error('Failed to save extended site content:', error);
    throw new Error('Failed to save extended website configuration.', { cause: error });
  }
}

export async function getPublicSiteBundle() {
  try {
    await ensureInitialSeedData();
    const [settingsRows, projectRows, postRows, trustedRows, extendedContent] =
      await Promise.all([
        db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
        db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
        db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.published, true))
          .orderBy(desc(blogPosts.featured), asc(blogPosts.id)),
        db
          .select()
          .from(trustedCompanies)
          .orderBy(asc(trustedCompanies.sortOrder), asc(trustedCompanies.id)),
        getExtendedSiteContentRecord(),
      ]);

    const rawSettings = settingsRows[0] ?? DEFAULT_SITE_SETTINGS;
    return {
      settings: {
        ...rawSettings,
        phone: '',
      },
      extendedContent,
      projects: projectRows.map(mapDbProject),
      posts: postRows.map(mapDbBlogPost),
      trustedCompanies: trustedRows,
    };
  } catch (error) {
    console.error('Failed to load public site bundle:', error);
    throw new Error('Unable to load portfolio content.', { cause: error });
  }
}

export async function getSitemapSourceData() {
  await ensureInitialSeedData();
  const [settingsRows, projectRows, postRows] = await Promise.all([
    db
      .select({ updatedAt: siteSettings.updatedAt })
      .from(siteSettings)
      .orderBy(asc(siteSettings.id))
      .limit(1),
    db
      .select({
        slug: projects.slug,
        title: projects.title,
        coverImage: projects.coverImage,
        caseStudyImagesJson: projects.caseStudyImagesJson,
        createdAt: projects.createdAt,
      })
      .from(projects)
      .orderBy(asc(projects.sortOrder), asc(projects.id)),
    db
      .select({
        slug: blogPosts.slug,
        title: blogPosts.title,
        image: blogPosts.image,
        date: blogPosts.date,
        createdAt: blogPosts.createdAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.published, true))
      .orderBy(desc(blogPosts.featured), asc(blogPosts.id)),
  ]);

  return {
    settingsUpdatedAt: settingsRows[0]?.updatedAt ?? null,
    projects: projectRows.map((p) => {
      const media = safeJsonParse<CaseStudyMediaItem[]>(p.caseStudyImagesJson, []);
      return {
        slug: p.slug,
        title: p.title,
        coverImage: p.coverImage || media[0]?.url || undefined,
        createdAt: p.createdAt,
      };
    }),
    posts: postRows,
  };
}

export async function createContactEnquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subject: string;
  message: string;
  consentAccepted: boolean;
  ipHash: string;
  userAgent: string;
}) {
  try {
    const inserted = await db
      .insert(enquiries)
      .values({
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        company: input.company,
        service: input.service,
        subject: input.subject,
        message: input.message,
        consentAccepted: input.consentAccepted,
        status: 'new',
        ipHash: input.ipHash,
        userAgent: input.userAgent,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to store contact enquiry:', error);
    throw new Error('Failed to submit enquiry. Please try again later.', {
      cause: error,
    });
  }
}

export async function addNewsletterSubscriber(email: string) {
  try {
    const inserted = await db
      .insert(newsletterSubscribers)
      .values({ email: email.trim().toLowerCase() })
      .onConflictDoNothing({ target: newsletterSubscribers.email })
      .returning();

    return { subscribed: true, created: inserted.length > 0 };
  } catch (error) {
    console.error('Failed to save newsletter subscriber:', error);
    throw new Error('Unable to process newsletter subscription.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureInitialSeedData();
    const [
      settingsRows,
      projectRows,
      postRows,
      enquiryRows,
      subscriberRows,
      logRows,
      trustedRows,
      extendedContent,
    ] = await Promise.all([
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1).catch(() => []),
      db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)).catch(() => []),
      db.select().from(blogPosts).orderBy(desc(blogPosts.id)).catch(() => []),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).catch(() => []),
      db
        .select()
        .from(newsletterSubscribers)
        .orderBy(desc(newsletterSubscribers.createdAt))
        .catch(() => []),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40).catch(() => []),
      db.select().from(trustedCompanies).orderBy(asc(trustedCompanies.sortOrder), asc(trustedCompanies.id)).catch(() => []),
      getExtendedSiteContentRecord(),
    ]);

    return {
      settings: settingsRows[0] ?? DEFAULT_SITE_SETTINGS,
      extendedContent,
      projects: (projectRows || []).map(mapDbProject),
      posts: (postRows || []).map(mapDbBlogPost),
      enquiries: enquiryRows || [],
      subscribers: subscriberRows || [],
      auditLogs: logRows || [],
      trustedCompanies: trustedRows || [],
    };
  } catch (error) {
    console.error('Failed to fetch admin dashboard data:', error);
    throw new Error('Unable to load admin workspace data.', { cause: error });
  }
}

export async function updateSiteSettingsRecord(data: Partial<SiteSettingsRecord>) {
  try {
    await ensureInitialSeedData();
    const existing = await db.select().from(siteSettings).limit(1);
    if (existing.length === 0) {
      const created = await db
        .insert(siteSettings)
        .values({ ...DEFAULT_SITE_SETTINGS, ...data })
        .returning();
      return created[0];
    }

    const updated = await db
      .update(siteSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(siteSettings.id, existing[0].id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error('Failed to update site settings:', error);
    throw new Error('Failed to save site settings.', { cause: error });
  }
}

export interface ProjectWriteInput {
  title: string;
  quarter: string;
  category: 'Fintech' | 'SaaS' | 'Agency' | 'Mobile';
  summary: string;
  tagline: string;
  client: string;
  role: string;
  icon?: string;
  accentColor?: string;
  fontName?: string;
  featured?: boolean;
  headlineMockup?: string;
  sublineMockup?: string;
  deliverables?: string[];
  outcomes?: { label: string; value: string }[];
  challenge?: string;
  solution?: string;
  overviewPoints?: string[];
  executionNotes?: string[];
  resultsSummary?: string;
  resultHighlights?: string[];
  coverImage?: string;
  caseStudyImages?: CaseStudyMediaItem[];
  liveUrl?: string;
}

export async function createProjectRecord(input: ProjectWriteInput) {
  try {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${slugBase || 'project'}-${Date.now().toString(36).slice(-4)}`;

    const deliverables =
      input.deliverables && input.deliverables.length > 0
        ? input.deliverables
        : ['UX Research', 'Brand & UI Design', 'Design System'];
    const outcomes =
      input.outcomes && input.outcomes.length > 0
        ? input.outcomes
        : [
            { label: 'Adoption Lift', value: '+42%' },
            { label: 'Core Vitals', value: '99 / 100' },
            { label: 'Timeline', value: '4 Weeks' },
          ];
    const overviewPoints =
      input.overviewPoints && input.overviewPoints.length > 0
        ? input.overviewPoints
        : [
            'Mapped end-to-end user journeys and primary task friction points.',
            'Created responsive design system tokens ready for engineering handoff.',
          ];
    const executionNotes =
      input.executionNotes && input.executionNotes.length > 0
        ? input.executionNotes
        : [
            'Paired editorial typography with crisp interactive states across mobile and desktop.',
          ];
    const resultHighlights =
      input.resultHighlights && input.resultHighlights.length > 0
        ? input.resultHighlights
        : ['Clean modular architecture ready for iterative scaling.'];

    const created = await db
      .insert(projects)
      .values({
        slug,
        title: input.title,
        quarter: input.quarter,
        category: input.category,
        summary: input.summary,
        tagline: input.tagline,
        headlineMockup: input.headlineMockup || input.title,
        sublineMockup: input.sublineMockup || input.summary,
        backdropType: 'invstor',
        featured: Boolean(input.featured),
        icon: input.icon || '✨',
        accentColor: input.accentColor || '#7DE917',
        fontName: input.fontName || 'Plus Jakarta Sans',
        client: input.client,
        role: input.role,
        deliverablesJson: JSON.stringify(deliverables),
        outcomesJson: JSON.stringify(outcomes),
        challenge: input.challenge || input.summary,
        solution:
          input.solution ||
          'Structured information architecture, modular Figma components, and high-trust visual craft tailored to user outcomes.',
        overviewPointsJson: JSON.stringify(overviewPoints),
        executionNotesJson: JSON.stringify(executionNotes),
        resultsSummary:
          input.resultsSummary ||
          'Delivered a clean, conversion-ready product experience backed by user validation.',
        resultHighlightsJson: JSON.stringify(resultHighlights),
        coverImage: input.coverImage || '',
        caseStudyImagesJson: JSON.stringify(input.caseStudyImages || []),
        liveUrl: input.liveUrl || '',
        sortOrder: 0,
      })
      .returning();

    return mapDbProject(created[0]);
  } catch (error) {
    console.error('Failed to create project:', error);
    throw new Error('Failed to create portfolio project.', { cause: error });
  }
}

export async function updateProjectRecord(dbId: number, input: ProjectWriteInput) {
  try {
    const existingRows = await db
      .select()
      .from(projects)
      .where(eq(projects.id, dbId))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) return null;

    const updated = await db
      .update(projects)
      .set({
        title: input.title,
        quarter: input.quarter,
        category: input.category,
        summary: input.summary,
        tagline: input.tagline,
        headlineMockup: input.headlineMockup ?? existing.headlineMockup,
        sublineMockup: input.sublineMockup ?? existing.sublineMockup,
        featured: Boolean(input.featured),
        icon: input.icon || existing.icon,
        accentColor: input.accentColor || existing.accentColor,
        fontName: input.fontName || existing.fontName,
        client: input.client,
        role: input.role,
        deliverablesJson:
          input.deliverables !== undefined
            ? JSON.stringify(input.deliverables)
            : existing.deliverablesJson,
        outcomesJson:
          input.outcomes !== undefined
            ? JSON.stringify(input.outcomes)
            : existing.outcomesJson,
        challenge: input.challenge ?? existing.challenge,
        solution: input.solution ?? existing.solution,
        overviewPointsJson:
          input.overviewPoints !== undefined
            ? JSON.stringify(input.overviewPoints)
            : existing.overviewPointsJson,
        executionNotesJson:
          input.executionNotes !== undefined
            ? JSON.stringify(input.executionNotes)
            : existing.executionNotesJson,
        resultsSummary: input.resultsSummary ?? existing.resultsSummary,
        resultHighlightsJson:
          input.resultHighlights !== undefined
            ? JSON.stringify(input.resultHighlights)
            : existing.resultHighlightsJson,
        coverImage: input.coverImage !== undefined ? input.coverImage : existing.coverImage,
        caseStudyImagesJson:
          input.caseStudyImages !== undefined
            ? JSON.stringify(input.caseStudyImages)
            : existing.caseStudyImagesJson,
        liveUrl: input.liveUrl !== undefined ? input.liveUrl : existing.liveUrl,
      })
      .where(eq(projects.id, dbId))
      .returning();

    return updated[0] ? mapDbProject(updated[0]) : null;
  } catch (error) {
    console.error('Failed to update project:', error);
    throw new Error('Failed to update portfolio project.', { cause: error });
  }
}

export async function deleteProjectRecord(dbId: number) {
  try {
    const deleted = await db
      .delete(projects)
      .where(eq(projects.id, dbId))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Failed to delete project:', error);
    throw new Error('Failed to remove portfolio project.', { cause: error });
  }
}

export async function createBlogPostRecord(input: {
  title: string;
  excerpt: string;
  category: 'Articles' | 'Resources' | 'News';
  readTime: string;
  image: string;
  bodyParagraph: string;
  pullQuote: string;
  seoTitle?: string;
  seoDescription?: string;
}) {
  try {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${slugBase || 'article'}-${Date.now().toString(36).slice(-4)}`;
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const created = await db
      .insert(blogPosts)
      .values({
        slug,
        title: input.title,
        excerpt: input.excerpt,
        category: input.category,
        date: today,
        readTime: input.readTime || '5 min read',
        image: input.image || '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
        secondaryImage: '/src/assets/images/blog_font_pairing_notebook_1796320184060.jpg',
        featured: false,
        leadHeading: input.title,
        paragraphsJson: JSON.stringify([input.excerpt, input.bodyParagraph]),
        speedHeading: 'Practical design workflow insights',
        speedIntro: input.bodyParagraph,
        speedPointsJson: JSON.stringify([
          'Validate core user goals before committing high-fidelity polish.',
          'Keep typography, spacing, and tokens consistent across screens.',
        ]),
        speedOutro:
          'Consistent fundamentals compound over every sprint and product launch.',
        middleParagraph: input.bodyParagraph,
        featuresHeading: 'Key takeaways for product teams',
        featuresParagraph: input.excerpt,
        pullQuote: input.pullQuote || `"${input.excerpt}"`,
        quoteFollowup:
          'Intentional design systems reduce rework and improve product clarity.',
        wrapUpHeading: 'Wrapping up',
        wrapUpParagraph: input.excerpt,
        takeawaysJson: JSON.stringify([
          'Anchor decisions in real user research.',
          'Maintain clean semantic tokens and accessible contrast.',
        ]),
        seoTitle: input.seoTitle || `${input.title} | Shripal Panchiwala`,
        seoDescription: input.seoDescription || input.excerpt,
        published: true,
      })
      .returning();

    return mapDbBlogPost(created[0]);
  } catch (error) {
    console.error('Failed to publish blog article:', error);
    throw new Error('Failed to publish blog article.', { cause: error });
  }
}

export async function updateBlogPostRecord(
  dbId: number,
  input: {
    title: string;
    excerpt: string;
    category: 'Articles' | 'Resources' | 'News';
    readTime: string;
    image: string;
    bodyParagraph: string;
    pullQuote: string;
    takeaways?: string[];
    seoTitle?: string;
    seoDescription?: string;
    published?: boolean;
  }
) {
  try {
    const existingRows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, dbId))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) return null;

    const updated = await db
      .update(blogPosts)
      .set({
        title: input.title,
        excerpt: input.excerpt,
        category: input.category,
        readTime: input.readTime || existing.readTime,
        image: input.image || existing.image,
        leadHeading: input.title,
        paragraphsJson: JSON.stringify([input.excerpt, input.bodyParagraph]),
        speedIntro: input.bodyParagraph,
        middleParagraph: input.bodyParagraph,
        featuresParagraph: input.excerpt,
        pullQuote: input.pullQuote || existing.pullQuote,
        wrapUpParagraph: input.excerpt,
        takeawaysJson:
          input.takeaways && input.takeaways.length > 0
            ? JSON.stringify(input.takeaways)
            : existing.takeawaysJson,
        seoTitle: input.seoTitle ?? existing.seoTitle,
        seoDescription: input.seoDescription ?? existing.seoDescription,
        published: input.published !== undefined ? input.published : existing.published,
      })
      .where(eq(blogPosts.id, dbId))
      .returning();

    return updated[0] ? mapDbBlogPost(updated[0]) : null;
  } catch (error) {
    console.error('Failed to update blog article:', error);
    throw new Error('Failed to update blog article.', { cause: error });
  }
}

export async function deleteBlogPostRecord(dbId: number) {
  try {
    const deleted = await db
      .delete(blogPosts)
      .where(eq(blogPosts.id, dbId))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Failed to delete blog article:', error);
    throw new Error('Failed to delete blog article.', { cause: error });
  }
}

export async function toggleBlogPublishedRecord(dbId: number, published: boolean) {
  try {
    const updated = await db
      .update(blogPosts)
      .set({ published })
      .where(eq(blogPosts.id, dbId))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Failed to update article status:', error);
    throw new Error('Failed to update blog post visibility.', { cause: error });
  }
}

export async function deleteNewsletterSubscriberRecord(id: number) {
  try {
    const deleted = await db
      .delete(newsletterSubscribers)
      .where(eq(newsletterSubscribers.id, id))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Failed to delete newsletter subscriber:', error);
    throw new Error('Failed to remove subscriber.', { cause: error });
  }
}

export async function updateEnquiryStatusRecord(id: number, status: string) {
  try {
    const updated = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Failed to update enquiry status:', error);
    throw new Error('Failed to update enquiry status.', { cause: error });
  }
}

export async function deleteEnquiryRecord(id: number) {
  try {
    const deleted = await db
      .delete(enquiries)
      .where(eq(enquiries.id, id))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Failed to delete enquiry:', error);
    throw new Error('Failed to remove enquiry record.', { cause: error });
  }
}

export async function getTrustedCompaniesRecord() {
  try {
    await ensureInitialSeedData();
    const rows = await db
      .select()
      .from(trustedCompanies)
      .orderBy(asc(trustedCompanies.sortOrder), asc(trustedCompanies.id));
    return rows;
  } catch (error) {
    console.error('Failed to fetch trusted companies:', error);
    return [];
  }
}

export async function createTrustedCompanyRecord(input: {
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  category?: string;
  sortOrder?: number;
}) {
  try {
    const inserted = await db
      .insert(trustedCompanies)
      .values({
        name: input.name.trim(),
        logoUrl: input.logoUrl.trim(),
        websiteUrl: input.websiteUrl?.trim() || '',
        category: input.category?.trim() || 'Partner',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Failed to create trusted company:', error);
    throw new Error('Failed to add trusted company.', { cause: error });
  }
}

export async function deleteTrustedCompanyRecord(id: number) {
  try {
    const deleted = await db
      .delete(trustedCompanies)
      .where(eq(trustedCompanies.id, id))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Failed to delete trusted company:', error);
    throw new Error('Failed to delete trusted company.', { cause: error });
  }
}
