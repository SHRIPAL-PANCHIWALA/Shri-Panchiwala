import 'dotenv/config';
import path from 'node:path';
import { pool } from '../src/db/index.ts';
import { getSitemapSourceData } from '../src/db/repository.ts';
import {
  buildSitemapArtifacts,
  writeSitemapFilesToDir,
} from '../src/lib/sitemapGenerator.ts';

async function main() {
  const baseUrl =
    process.env.APP_URL ||
    process.env.SITE_URL ||
    process.env.VITE_APP_URL ||
    'https://shri-panchiwala.vercel.app';

  const hasDbConfig = Boolean(
    (process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_DB_NAME) ||
      process.env.SUPABASE_DB_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL
  );

  let isDatabaseLive = false;
  let sourceData: Awaited<ReturnType<typeof getSitemapSourceData>> | null = null;

  if (hasDbConfig) {
    try {
      sourceData = await getSitemapSourceData();
      isDatabaseLive = true;
    } catch (error) {
      console.warn(
        '[sitemap] Database unreachable during script run; falling back to bundled portfolio routes.',
        error instanceof Error ? error.message : ''
      );
    }
  }

  const artifacts = buildSitemapArtifacts({
    baseUrl,
    isDatabaseLive,
    settingsUpdatedAt: sourceData?.settingsUpdatedAt,
    projects: sourceData?.projects,
    posts: sourceData?.posts,
  });

  const publicDir = path.resolve(process.cwd(), 'public');
  writeSitemapFilesToDir(publicDir, artifacts);

  const distDir = path.resolve(process.cwd(), 'dist');
  if (process.argv.includes('--with-dist')) {
    writeSitemapFilesToDir(distDir, artifacts);
  }

  console.log(
    `[sitemap] Generated ${artifacts.stats.totalUrls} URLs (${artifacts.stats.staticRoutes} portfolio routes, ${artifacts.stats.caseStudies} case studies, ${artifacts.stats.blogPosts} blog posts) from ${artifacts.stats.source} -> public/sitemap.xml & public/sitemap-index.xml`
  );
}

main()
  .catch((err) => {
    console.error('[sitemap] Failed to generate XML sitemaps:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end().catch(() => {});
  });
