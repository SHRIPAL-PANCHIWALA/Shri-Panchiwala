import fs from 'node:fs';
import path from 'node:path';
import { ASSETS, BLOG_POSTS, PROJECTS } from '../data/portfolioData.ts';

export interface SitemapProjectInput {
  slug: string;
  title: string;
  coverImage?: string;
  createdAt?: Date | string | null;
}

export interface SitemapPostInput {
  slug: string;
  title: string;
  image?: string;
  date?: string;
  createdAt?: Date | string | null;
}

export interface SitemapBuildInput {
  baseUrl: string;
  isDatabaseLive: boolean;
  settingsUpdatedAt?: Date | string | null;
  projects?: SitemapProjectInput[];
  posts?: SitemapPostInput[];
}

export interface SitemapGenerationResult {
  sitemapXml: string;
  sitemapIndexXml: string;
  stats: {
    staticRoutes: number;
    caseStudies: number;
    blogPosts: number;
    totalUrls: number;
    source: 'database' | 'bundled-fallback';
  };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatIsoDate(value?: Date | string | null, fallbackDate?: string): string {
  const today = fallbackDate || new Date().toISOString().split('T')[0];
  if (!value) return today;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? today : value.toISOString().split('T')[0];
  }

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  return today;
}

function normalizeImageUrl(baseUrl: string, imagePath?: string): string | undefined {
  if (!imagePath) return undefined;
  const trimmed = imagePath.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${baseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, '');
}

export function buildSitemapArtifacts(input: SitemapBuildInput): SitemapGenerationResult {
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const today = new Date().toISOString().split('T')[0];
  const siteLastMod = formatIsoDate(input.settingsUpdatedAt, today);
  const portraitUrl = `${baseUrl}${ASSETS.johnPortrait}`;

  const projectItems: SitemapProjectInput[] = input.isDatabaseLive
    ? input.projects ?? []
    : PROJECTS.map((p) => ({ slug: p.id, title: p.title }));

  const postItems: SitemapPostInput[] = input.isDatabaseLive
    ? input.posts ?? []
    : BLOG_POSTS.map((p) => ({
        slug: p.id,
        title: p.title,
        image: p.image,
        date: p.date,
      }));

  // Deduplicate slugs safely while preserving order
  const seenProjectSlugs = new Set<string>();
  const uniqueProjects = projectItems.filter((item) => {
    const cleanSlug = item.slug.trim();
    if (!cleanSlug || seenProjectSlugs.has(cleanSlug)) return false;
    seenProjectSlugs.add(cleanSlug);
    return true;
  });

  const seenPostSlugs = new Set<string>();
  const uniquePosts = postItems.filter((item) => {
    const cleanSlug = item.slug.trim();
    if (!cleanSlug || seenPostSlugs.has(cleanSlug)) return false;
    seenPostSlugs.add(cleanSlug);
    return true;
  });

  const staticRoutes: Array<{
    loc: string;
    lastmod: string;
    changefreq: string;
    priority: string;
    images?: Array<{ loc: string; title: string }>;
  }> = [
    {
      loc: `${baseUrl}/`,
      lastmod: siteLastMod,
      changefreq: 'weekly',
      priority: '1.0',
      images: [
        {
          loc: portraitUrl,
          title: 'Shripal Panchiwala — Product Designer, UX/UI & Brand Design Portfolio',
        },
      ],
    },
    { loc: `${baseUrl}/about`, lastmod: siteLastMod, changefreq: 'monthly', priority: '0.9' },
    { loc: `${baseUrl}/work`, lastmod: siteLastMod, changefreq: 'weekly', priority: '0.9' },
    { loc: `${baseUrl}/services`, lastmod: siteLastMod, changefreq: 'monthly', priority: '0.9' },
    { loc: `${baseUrl}/geo`, lastmod: siteLastMod, changefreq: 'weekly', priority: '0.8' },
    { loc: `${baseUrl}/blog`, lastmod: siteLastMod, changefreq: 'weekly', priority: '0.85' },
    { loc: `${baseUrl}/contact`, lastmod: siteLastMod, changefreq: 'monthly', priority: '0.85' },
    { loc: `${baseUrl}/privacy`, lastmod: siteLastMod, changefreq: 'yearly', priority: '0.4' },
    { loc: `${baseUrl}/terms`, lastmod: siteLastMod, changefreq: 'yearly', priority: '0.4' },
  ];

  const caseStudyRoutes = uniqueProjects.map((project) => {
    const imgUrl = normalizeImageUrl(baseUrl, project.coverImage);
    return {
      loc: `${baseUrl}/work/${encodeURIComponent(project.slug.trim())}`,
      lastmod: formatIsoDate(project.createdAt, siteLastMod),
      changefreq: 'monthly',
      priority: '0.8',
      images: imgUrl ? [{ loc: imgUrl, title: project.title }] : undefined,
    };
  });

  const blogPostRoutes = uniquePosts.map((post) => {
    const imgUrl = normalizeImageUrl(baseUrl, post.image);
    const postLastMod = post.createdAt
      ? formatIsoDate(post.createdAt, siteLastMod)
      : formatIsoDate(post.date, siteLastMod);

    return {
      loc: `${baseUrl}/blog/${encodeURIComponent(post.slug.trim())}`,
      lastmod: postLastMod,
      changefreq: 'monthly',
      priority: '0.75',
      images: imgUrl ? [{ loc: imgUrl, title: post.title }] : undefined,
    };
  });

  const allEntries = [...staticRoutes, ...caseStudyRoutes, ...blogPostRoutes];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allEntries
  .map((entry) => {
    const imageXml =
      entry.images && entry.images.length > 0
        ? '\n' +
          entry.images
            .map(
              (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
            )
            .join('\n')
        : '';

    return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageXml}
  </url>`;
  })
  .join('\n')}
</urlset>
`;

  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(`${baseUrl}/sitemap.xml`)}</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>
`;

  return {
    sitemapXml,
    sitemapIndexXml,
    stats: {
      staticRoutes: staticRoutes.length,
      caseStudies: caseStudyRoutes.length,
      blogPosts: blogPostRoutes.length,
      totalUrls: allEntries.length,
      source: input.isDatabaseLive ? 'database' : 'bundled-fallback',
    },
  };
}

export function writeSitemapFilesToDir(
  targetDir: string,
  artifacts: SitemapGenerationResult
): void {
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'sitemap.xml'), artifacts.sitemapXml, 'utf8');
  fs.writeFileSync(
    path.join(targetDir, 'sitemap-index.xml'),
    artifacts.sitemapIndexXml,
    'utf8'
  );
}
