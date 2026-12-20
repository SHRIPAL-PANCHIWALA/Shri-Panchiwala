import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { put } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import {
  addNewsletterSubscriber,
  createBlogPostRecord,
  createContactEnquiry,
  createProjectRecord,
  createTrustedCompanyRecord,
  deleteBlogPostRecord,
  deleteEnquiryRecord,
  deleteNewsletterSubscriberRecord,
  deleteProjectRecord,
  deleteTrustedCompanyRecord,
  ensureInitialSeedData,
  getAdminOverview,
  getPublicSiteBundle,
  getSitemapSourceData,
  hashClientIp,
  toggleBlogPublishedRecord,
  updateBlogPostRecord,
  updateEnquiryStatusRecord,
  updateExtendedSiteContentRecord,
  updateProjectRecord,
  updateSiteSettingsRecord,
} from './db/repository.ts';
import {
  claimOwnerPasswordAtomically,
  getClaimedOwnerCredential,
  getOrCreateUser,
  isConfiguredAdminEmail,
  updateClaimedOwnerPassword,
  writeAuditLog,
} from './db/users.ts';
import {
  constantTimeEquals,
  hashOwnerPassword,
  signOwnerSessionToken,
  verifyOwnerPasswordHash,
} from './lib/ownerAuth.ts';
import {
  buildSitemapArtifacts,
  writeSitemapFilesToDir,
} from './lib/sitemapGenerator.ts';
import { renderRouteMetaHtml } from './lib/ssrMeta.ts';
import {
  type AuthRequest,
  requireAdmin,
  verifyAdminFromAuthHeader,
} from './middleware/auth.ts';
import { registerGeoRoutes } from './geoRoutes.ts';
import { registerUpworkRoutes } from './upworkRoutes.ts';
import { registerAnalyticsRoutes } from './analyticsRoutes.ts';
import { registerCommunityFeedRoutes } from './communityFeedRoutes.ts';

export const UPLOAD_DIR = path.resolve(process.cwd(), 'public/uploads');
const UPLOAD_TMP_DIR = path.resolve(process.cwd(), '.upload-tmp');
const MAX_CASE_MEDIA_BYTES = 100 * 1024 * 1024; // 100 MB
const MEDIA_CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB binary chunks (under Cloud Run 32 MiB request cap)

interface ChunkUploadSession {
  uploadId: string;
  uid: string;
  filename: string;
  totalSize: number;
  bytesReceived: number;
  nextChunkIndex: number;
  tempPath: string;
  createdAt: number;
}

const uploadSessions = new Map<string, ChunkUploadSession>();

function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

function hasVercelBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

function hasSupabaseStorage(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function getStorageProviderName(): 'vercel-blob' | 'supabase-storage' | 'local-disk' {
  if (hasVercelBlobToken()) return 'vercel-blob';
  if (hasSupabaseStorage()) return 'supabase-storage';
  return 'local-disk';
}

function getDatabaseProviderName(): 'supabase-postgres' | 'vercel-postgres' | 'cloud-sql' {
  if (process.env.SQL_HOST) return 'cloud-sql';
  const dbUrl =
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL ||
    '';
  if (process.env.SUPABASE_DB_URL || dbUrl.includes('supabase.co') || dbUrl.includes('supabase.com')) {
    return 'supabase-postgres';
  }
  return 'vercel-postgres';
}

async function ensureSupabaseBucketExists(
  supabaseUrl: string,
  serviceRoleKey: string,
  bucket: string
): Promise<void> {
  const cleanUrl = supabaseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
    },
    body: JSON.stringify({ id: bucket, name: bucket, public: true }),
  });
  if (!res.ok && res.status !== 409) {
    const bodyText = await res.text().catch(() => '');
    if (!bodyText.toLowerCase().includes('already exists')) {
      throw new Error(`Supabase storage bucket check failed (${res.status}).`);
    }
  }
}

async function createSupabaseSignedUploadUrl(params: {
  filename: string;
}): Promise<{ uploadUrl: string; publicUrl: string }> {
  const supabaseUrl = process.env.SUPABASE_URL!.replace(/\/+$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-media').trim();
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  const extMatch = safeName.match(/\.(png|jpg|jpeg|webp|gif)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'png';
  const objectPath = `uploads/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  await ensureSupabaseBucketExists(supabaseUrl, serviceRoleKey, bucket);

  const signRes = await fetch(
    `${supabaseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${objectPath}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
      },
      body: JSON.stringify({}),
    }
  );

  const signData = (await signRes.json().catch(() => ({}))) as {
    url?: string;
    message?: string;
    error?: string;
  };
  if (!signRes.ok || !signData.url) {
    throw new Error(signData.message || signData.error || 'Could not create Supabase signed upload URL.');
  }

  const relativePath = signData.url.startsWith('/') ? signData.url : `/${signData.url}`;
  const uploadUrl = signData.url.startsWith('http')
    ? signData.url
    : `${supabaseUrl}/storage/v1${relativePath}`;
  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;

  return { uploadUrl, publicUrl };
}

function cleanupExpiredUploadSessions(maxAgeMs = 30 * 60 * 1000) {
  if (isVercelRuntime()) return;
  const now = Date.now();
  for (const [id, session] of uploadSessions.entries()) {
    if (now - session.createdAt > maxAgeMs) {
      uploadSessions.delete(id);
      try {
        if (fs.existsSync(session.tempPath)) {
          fs.unlinkSync(session.tempPath);
        }
      } catch {
        // Ignore cleanup errors for expired temp files
      }
    }
  }
  try {
    if (fs.existsSync(UPLOAD_TMP_DIR)) {
      for (const entry of fs.readdirSync(UPLOAD_TMP_DIR)) {
        const fullPath = path.resolve(UPLOAD_TMP_DIR, entry);
        if (!fullPath.startsWith(UPLOAD_TMP_DIR + path.sep)) continue;
        const stat = fs.statSync(fullPath);
        if (now - stat.mtimeMs > maxAgeMs) {
          fs.unlinkSync(fullPath);
        }
      }
    }
  } catch {
    // Ignore stale temp cleanup errors
  }
}

function sanitizePlainText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim();
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, '')}`;
  }
  const proto =
    (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() ||
    req.protocol ||
    'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

async function generateLiveSitemapArtifacts(baseUrl: string) {
  try {
    const sourceData = await getSitemapSourceData();
    return buildSitemapArtifacts({
      baseUrl,
      isDatabaseLive: true,
      settingsUpdatedAt: sourceData.settingsUpdatedAt,
      projects: sourceData.projects,
      posts: sourceData.posts,
    });
  } catch {
    return buildSitemapArtifacts({
      baseUrl,
      isDatabaseLive: false,
    });
  }
}

async function syncStaticSitemapsInBackground(_req: Request): Promise<void> {
  // Sitemaps and robots.txt are generated dynamically at request time via
  // /sitemap.xml, /sitemap-index.xml, /robots.txt, and /llms.txt so the
  // active production domain (e.g. Vercel or custom domain) is always used.
  return;
}

function detectImageType(buffer: Buffer): 'png' | 'jpg' | 'webp' | 'gif' | null {
  if (buffer.length < 12) return null;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  if (isPng) return 'png';

  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (isJpg) return 'jpg';

  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  if (isWebp) return 'webp';

  const header6 = buffer.subarray(0, 6).toString('ascii');
  if (header6 === 'GIF87a' || header6 === 'GIF89a') return 'gif';

  return null;
}

function mimeTypeForExt(ext: 'png' | 'jpg' | 'webp' | 'gif'): string {
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'jpg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
  }
}

async function sendEnquiryNotificationEmail(payload: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 587);
  const notifyTo = process.env.CONTACT_NOTIFY_TO || 'modishri6@gmail.com';

  if (!host || !user || !pass) {
    return { sent: false, mode: 'stored-only' as const };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Shri Design Contact" <${user}>`,
    to: notifyTo,
    replyTo: payload.email,
    subject: `[Shri Design Enquiry] ${payload.subject}`,
    text: [
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone || 'Not provided'}`,
      `Subject: ${payload.subject}`,
      '',
      payload.message,
    ].join('\n'),
  });

  return { sent: true, mode: 'smtp' as const };
}

const contactSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(180),
  phone: z.string().max(40).optional().default(''),
  company: z.string().max(120).optional().default(''),
  service: z.string().max(120).optional().default(''),
  subject: z.string().min(2).max(160),
  message: z.string().min(10).max(3000),
  consentAccepted: z.literal(true),
  websiteUrl: z.string().max(500).optional().default(''),
  formElapsedMs: z.number().int().min(0).max(86_400_000).optional(),
  challengeExpected: z.number().int().min(2).max(30).optional(),
  challengeAnswer: z.number().int().min(2).max(30).optional(),
});

const newsletterSchema = z.object({
  email: z.string().email().max(180),
  websiteUrl: z.string().max(500).optional().default(''),
  formElapsedMs: z.number().int().min(0).max(86_400_000).optional(),
});

const httpUrlSchema = z
  .string()
  .trim()
  .max(260)
  .refine((val) => /^https?:\/\/.+/i.test(val), {
    message: 'URL must start with http:// or https://',
  });

const settingsSchema = z.object({
  brandName: z.string().min(2).max(80).optional(),
  fullName: z.string().min(2).max(120).optional(),
  roleTitle: z.string().min(2).max(140).optional(),
  heroGreeting: z.string().min(2).max(140).optional(),
  heroHeadline: z.string().min(2).max(180).optional(),
  heroSummary: z.string().min(10).max(500).optional(),
  aboutHeadline: z.string().min(10).max(240).optional(),
  aboutStory: z.string().min(10).max(800).optional(),
  email: z.string().email().max(180).optional(),
  phone: z.string().max(40).optional(),
  location: z.string().min(2).max(120).optional(),
  dribbbleUrl: httpUrlSchema.optional(),
  behanceUrl: httpUrlSchema.optional(),
  linkedinUrl: httpUrlSchema.optional(),
  seoTitle: z.string().min(10).max(140).optional(),
  seoDescription: z.string().min(30).max(260).optional(),
  seoKeywords: z.string().min(10).max(1200).optional(),
  gaMeasurementId: z
    .string()
    .trim()
    .regex(/^$|^G-[A-Z0-9]{4,20}$/i, 'Invalid GA4 Measurement ID')
    .optional(),
  gtmId: z
    .string()
    .trim()
    .regex(/^$|^GTM-[A-Z0-9]{4,20}$/i, 'Invalid GTM ID')
    .optional(),
  gscVerification: z
    .string()
    .trim()
    .regex(/^$|^[A-Za-z0-9_-]{8,120}$/, 'Invalid Search Console token')
    .optional(),
});

const safeImagePathSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/uploads/') ||
      val.startsWith('/src/assets/') ||
      val.startsWith('/assets/') ||
      /^https:\/\/.+/i.test(val),
    { message: 'Image must be an approved upload or HTTPS URL.' }
  );

const caseStudyMediaSchema = z.object({
  url: safeImagePathSchema.refine((v) => v.length > 0, {
    message: 'Image URL is required.',
  }),
  caption: z.string().max(240).optional().default(''),
  width: z.number().int().min(0).max(50000).nullish(),
  height: z.number().int().min(0).max(250000).nullish(),
  sizeBytes: z.number().int().min(0).max(MAX_CASE_MEDIA_BYTES).nullish(),
});

const projectWriteSchema = z.object({
  title: z.string().trim().min(2).max(120),
  quarter: z.string().trim().min(2).max(40),
  category: z.enum(['Fintech', 'SaaS', 'Agency', 'Mobile']),
  summary: z.string().trim().min(10).max(1200),
  tagline: z.string().trim().min(2).max(140),
  client: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  icon: z.string().max(16).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  fontName: z.string().max(80).optional(),
  featured: z.boolean().optional(),
  headlineMockup: z.string().max(200).optional(),
  sublineMockup: z.string().max(300).optional(),
  deliverables: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  outcomes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(40),
      })
    )
    .max(8)
    .optional(),
  challenge: z.string().max(4000).optional(),
  solution: z.string().max(4000).optional(),
  overviewPoints: z.array(z.string().trim().min(1).max(600)).max(20).optional(),
  executionNotes: z.array(z.string().trim().min(1).max(1200)).max(20).optional(),
  resultsSummary: z.string().max(2500).optional(),
  resultHighlights: z.array(z.string().trim().min(1).max(600)).max(20).optional(),
  coverImage: safeImagePathSchema.optional(),
  caseStudyImages: z.array(caseStudyMediaSchema).max(40).optional(),
  liveUrl: z
    .string()
    .trim()
    .max(500)
    .refine((val) => val === '' || /^https?:\/\/.+/i.test(val), {
      message: 'Live URL must start with http:// or https://',
    })
    .optional(),
});

function formatZodValidationDetails(error: z.ZodError): string {
  const details = error.issues.slice(0, 3).map((issue) => {
    const field = issue.path.length > 0 ? issue.path.join('.') : 'payload';
    return `${field}: ${issue.message}`;
  });
  return details.join('; ');
}

const blogCreateSchema = z.object({
  title: z.string().min(5).max(180),
  excerpt: z.string().min(15).max(400),
  category: z.enum(['Articles', 'Resources', 'News']),
  readTime: z.string().min(3).max(40),
  image: safeImagePathSchema.refine((v) => v.length >= 5, {
    message: 'Image URL is required.',
  }),
  bodyParagraph: z.string().min(20).max(6000),
  pullQuote: z.string().min(5).max(400),
  takeaways: z.array(z.string().min(1).max(300)).max(12).optional(),
  seoTitle: z.string().max(140).optional(),
  seoDescription: z.string().max(260).optional(),
  published: z.boolean().optional(),
});

const serviceDetailSchema = z.object({
  name: z.string().min(1).max(120),
  summary: z.string().min(1).max(400),
  timeline: z.string().min(1).max(80),
});

const coreServiceSchema = z.object({
  id: z.enum(['product-design', 'ux-ui-design', 'graphic-brand-design', 'nocode-development']),
  number: z.string().min(1).max(10),
  title: z.string().min(1).max(80),
  titleTop: z.string().max(40).optional().default(''),
  titleBottom: z.string().max(40).optional().default(''),
  description: z.string().min(5).max(500),
  timeline: z.string().min(1).max(80),
  idealFor: z.string().min(1).max(180),
  icon: z.enum(['product', 'uxui', 'brand', 'nocode']),
  deliverables: z.array(serviceDetailSchema).min(1).max(12),
});

const testimonialSchema = z.object({
  id: z.string().min(1).max(80),
  quote: z.string().min(5).max(800),
  name: z.string().min(1).max(120),
  role: z.string().min(1).max(140),
  avatar: safeImagePathSchema.optional().default(''),
  location: z.string().max(120).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

const showcasePreviewSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().min(1).max(100),
  subtitle: z.string().min(1).max(140),
  category: z.string().min(1).max(60),
  theme: z.enum(['light', 'dark', 'violet', 'lime']),
  metrics: z.array(z.string().min(1).max(40)).max(6),
  description: z.string().min(5).max(500),
});

const careerTrackSchema = z.object({
  org: z.string().min(1).max(120),
  role: z.string().min(1).max(120),
  period: z.string().min(1).max(120),
  badgeType: z.enum(['studio', 'brand', 'research']),
  summary: z.string().min(5).max(1200),
  focusAreas: z.array(z.string().min(1).max(60)).max(12),
});

const extendedSiteContentSchema = z.object({
  logoUrl: safeImagePathSchema.optional(),
  availabilityText: z.string().min(2).max(120).optional(),
  showAvailabilityDot: z.boolean().optional(),
  heroPortraitUrl: safeImagePathSchema.optional(),
  deskWorkspaceUrl: safeImagePathSchema.optional(),
  heroStickers: z.array(z.string().min(1).max(40)).max(6).optional(),
  heroShowcases: z.array(showcasePreviewSchema).max(6).optional(),
  aboutIntro: z.string().min(5).max(600).optional(),
  aboutHighlights: z.array(z.string().min(1).max(80)).max(12).optional(),
  aboutOutro: z.string().min(5).max(600).optional(),
  yearsExperience: z.number().int().min(1).max(60).optional(),
  aboutSkills: z
    .array(
      z.object({
        title: z.string().min(1).max(80),
        description: z.string().min(5).max(400),
      })
    )
    .max(12)
    .optional(),
  careerTracks: z.array(careerTrackSchema).max(12).optional(),
  servicesBadge: z.string().min(1).max(80).optional(),
  servicesHeadline: z.string().min(2).max(120).optional(),
  servicesSummary: z.string().min(5).max(500).optional(),
  featuredBrands: z.array(z.string().min(1).max(60)).max(12).optional(),
  coreServices: z.array(coreServiceSchema).min(1).max(8).optional(),
  testimonialsHeading: z.string().min(2).max(140).optional(),
  testimonials: z.array(testimonialSchema).max(20).optional(),
  ctaTitle: z.string().min(2).max(120).optional(),
  ctaDescription: z.string().min(5).max(500).optional(),
  ctaButtonText: z.string().min(1).max(50).optional(),
  footerServicesLine: z.string().min(2).max(220).optional(),
  footerInviteTitle: z.string().min(2).max(160).optional(),
  footerBio: z.string().min(5).max(500).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().min(3).max(200),
        answer: z.string().min(5).max(800),
      })
    )
    .max(20)
    .optional(),
  sectionVisibility: z
    .object({
      heroShowcases: z.boolean(),
      about: z.boolean(),
      projects: z.boolean(),
      featuredBrands: z.boolean(),
      services: z.boolean(),
      testimonials: z.boolean(),
      ctaBanner: z.boolean(),
    })
    .optional(),
  figmaCommunity: z
    .object({
      profileUrl: z
        .string()
        .trim()
        .max(300)
        .refine(
          (v) => v === '' || /^https?:\/\//i.test(v),
          'Profile URL must start with https:// or http://'
        ),
      profileHandle: z.string().trim().max(80),
      secondaryProfileUrl: z
        .string()
        .trim()
        .max(300)
        .refine(
          (v) => v === '' || /^https?:\/\//i.test(v),
          'Secondary profile URL must start with https:// or http://'
        )
        .optional(),
      secondaryProfileHandle: z.string().trim().max(80).optional(),
      lastUpdated: z.string().trim().max(120),
      weeklyViews: z.number().int().min(0).max(10_000_000),
      weeklyUsages: z.number().int().min(0).max(10_000_000),
      resources: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1).max(140),
            views: z.number().int().min(0).max(100_000_000),
            viewsDelta: z.number().int().min(0).max(10_000_000).optional(),
            usages: z.number().int().min(0).max(100_000_000),
            usagesDelta: z.number().int().min(0).max(10_000_000).optional(),
            saves: z.number().int().min(0).max(10_000_000),
            comments: z.number().int().min(0).max(10_000_000),
            url: z
              .string()
              .trim()
              .max(400)
              .refine(
                (v) => v === '' || /^https?:\/\//i.test(v),
                'Resource URL must start with https:// or http://'
              )
              .optional(),
            imageUrl: safeImagePathSchema.optional(),
            profileHandle: z.string().trim().max(80).optional(),
          })
        )
        .max(24),
      behanceHandle: z.string().trim().max(80).optional(),
      behanceItems: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1).max(140),
            category: z.string().trim().max(80).optional(),
            url: z
              .string()
              .trim()
              .max(400)
              .refine(
                (v) => v === '' || /^https?:\/\//i.test(v),
                'Item URL must start with https:// or http://'
              )
              .optional(),
            imageUrl: safeImagePathSchema.optional(),
            views: z.number().int().min(0).max(100_000_000).optional(),
            likes: z.number().int().min(0).max(10_000_000).optional(),
          })
        )
        .max(24)
        .optional(),
      dribbbleHandle: z.string().trim().max(80).optional(),
      dribbbleItems: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1).max(140),
            category: z.string().trim().max(80).optional(),
            url: z
              .string()
              .trim()
              .max(400)
              .refine(
                (v) => v === '' || /^https?:\/\//i.test(v),
                'Item URL must start with https:// or http://'
              )
              .optional(),
            imageUrl: safeImagePathSchema.optional(),
            views: z.number().int().min(0).max(100_000_000).optional(),
            likes: z.number().int().min(0).max(10_000_000).optional(),
          })
        )
        .max(24)
        .optional(),
    })
    .optional(),
});

const trustedCompanyWriteSchema = z.object({
  name: z.string().min(1).max(120),
  logoUrl: safeImagePathSchema,
  websiteUrl: z.string().max(300).optional().default(''),
  category: z.string().max(80).optional().default('Partner'),
  sortOrder: z.number().int().min(-1000).max(1000).optional().default(0),
});

const uploadSchema = z.object({
  filename: z.string().min(1).max(120),
  dataUrl: z.string().min(20).max(3_200_000),
});

const mediaInitSchema = z.object({
  filename: z.string().min(1).max(180),
  mimeType: z.enum([
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
  ]),
  totalSize: z.number().int().min(12).max(MAX_CASE_MEDIA_BYTES),
});

const STATIC_SPA_ROUTES = new Set([
  '/',
  '/about',
  '/work',
  '/services',
  '/blog',
  '/contact',
  '/thank-you',
  '/privacy',
  '/terms',
  '/geo',
  '/admin',
  '/login',
]);

export async function isKnownSpaPageRoute(rawPath: string): Promise<boolean> {
  const cleanPath = (rawPath.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  if (STATIC_SPA_ROUTES.has(cleanPath)) return true;

  if (cleanPath.startsWith('/work/')) {
    const slug = decodeURIComponent(cleanPath.slice('/work/'.length)).trim();
    if (!slug || slug.includes('/')) return false;
    try {
      const bundle = await getPublicSiteBundle();
      return bundle.projects.some((p) => p.id === slug);
    } catch {
      return false;
    }
  }

  if (cleanPath.startsWith('/blog/')) {
    const slug = decodeURIComponent(cleanPath.slice('/blog/'.length)).trim();
    if (!slug || slug.includes('/')) return false;
    try {
      const bundle = await getPublicSiteBundle();
      return bundle.posts.some((p) => p.id === slug);
    } catch {
      return false;
    }
  }

  return false;
}

export function createApp() {
  const isProduction = process.env.NODE_ENV === 'production';
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Attach traceable X-Request-Id on every request/response for safe diagnostics
  app.use((req: Request, res: Response, next: NextFunction) => {
    const incoming = req.headers['x-request-id'];
    const validIncoming =
      typeof incoming === 'string' && /^[A-Za-z0-9._-]{8,64}$/.test(incoming.trim())
        ? incoming.trim()
        : '';
    const requestId = validIncoming || crypto.randomUUID();
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });

  // Enforce HTTPS in production behind reverse proxies (skipping local dev)
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!isProduction) return next();
    const hostHeader = ((req.headers['x-forwarded-host'] as string) || req.headers.host || '')
      .split(',')[0]
      .trim();
    const hostname = hostHeader.split(':')[0].toLowerCase();
    const isLocalHost =
      !hostname ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0';
    if (isLocalHost) return next();

    const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)
      ?.split(',')[0]
      ?.trim()
      ?.toLowerCase();
    if (forwardedProto === 'http') {
      return res.redirect(301, `https://${hostHeader}${req.originalUrl}`);
    }
    return next();
  });

  app.use(
    helmet({
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: isProduction
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            "'unsafe-eval'",
            'https://apis.google.com',
            'https://cdn.jsdelivr.net',
            'https://www.googletagmanager.com',
            'https://www.google-analytics.com',
          ],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          workerSrc: ["'self'", 'blob:'],
          connectSrc: [
            "'self'",
            ...(!isProduction ? ['ws:', 'wss:'] : []),
            'https://identitytoolkit.googleapis.com',
            'https://securetoken.googleapis.com',
            'https://www.googleapis.com',
            'https://www.googletagmanager.com',
            'https://www.google-analytics.com',
            'https://*.google-analytics.com',
            'https://*.analytics.google.com',
            'https://*.firebaseapp.com',
            'https://vercel.com',
            'https://*.vercel-storage.com',
            'https://blob.vercel-storage.com',
            'https://*.supabase.co',
          ],
          frameSrc: [
            "'self'",
            'https://*.firebaseapp.com',
            'https://accounts.google.com',
          ],
          frameAncestors: [
            "'self'",
            'https://aistudio.google.com',
            'https://*.google.com',
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          upgradeInsecureRequests: isProduction ? [] : null,
        },
      },
    })
  );

  if (!isVercelRuntime()) {
    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.mkdirSync(UPLOAD_TMP_DIR, { recursive: true });
      cleanupExpiredUploadSessions();
      setInterval(() => cleanupExpiredUploadSessions(), 10 * 60 * 1000).unref();
    } catch (err) {
      console.warn('Local upload directory setup skipped:', err);
    }
  }

  app.use(express.json({ limit: '3mb' }));

  const globalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 240,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith('/admin/media/'),
    message: { error: 'Too many requests. Please wait a few minutes and try again.' },
  });

  const formLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many submissions from your network. Please wait before trying again.',
    },
  });

  const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith('/media/'),
    message: {
      error: 'Too many authentication attempts. Please try again later.',
    },
  });

  const mediaUploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many media upload requests. Please wait a moment and retry.',
    },
  });

  // Prevent search engines from indexing API endpoints, admin routes, or conversion pages
  app.use(['/api', '/admin', '/thank-you'], (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    next();
  });

  app.use('/api/', globalApiLimiter);
  app.use('/api/auth', adminLimiter);
  app.use('/api/admin', adminLimiter);
  app.use('/api/admin/media', mediaUploadLimiter);

  // Dynamic robots.txt for Google, Bing, and AI Search Engine (GEO/AEO) discovery
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /login',
        'Disallow: /thank-you',
        '',
        'User-agent: Googlebot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: Bingbot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: ChatGPT-User',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: PerplexityBot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: ClaudeBot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        'User-agent: Applebot',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        'Disallow: /thank-you',
        '',
        `Sitemap: ${baseUrl}/sitemap-index.xml`,
        `Sitemap: ${baseUrl}/sitemap.xml`,
        `# LLMs discovery: ${baseUrl}/llms.txt`,
      ].join('\n')
    );
  });

  // Convenience redirect for crawlers requesting /sitemap
  app.get('/sitemap', (_req: Request, res: Response) => {
    res.redirect(301, '/sitemap.xml');
  });

  // Automated XML Sitemap Index for Googlebot & Bingbot
  app.get('/sitemap-index.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const artifacts = await generateLiveSitemapArtifacts(baseUrl);
    res
      .setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
      .type('application/xml; charset=utf-8')
      .send(artifacts.sitemapIndexXml);
  });

  // Automated Dynamic XML Sitemap covering portfolio routes, live case studies, and blog posts
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const artifacts = await generateLiveSitemapArtifacts(baseUrl);
    res
      .setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
      .type('application/xml; charset=utf-8')
      .send(artifacts.sitemapXml);
  });

  // Dynamic llms.txt for Generative Engine Optimization (GEO) & Answer Engine Optimization (AEO)
  app.get('/llms.txt', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    let fullName = 'Shripal Panchiwala';
    let brandName = 'SHRIPAL®';
    let location = 'Ahmedabad, Gujarat, India';
    let email = 'modishri6@gmail.com';
    let dribbbleUrl = 'https://dribbble.com/shri2';
    let behanceUrl = 'https://www.behance.net/shrimanojpanchiwala';
    let linkedinUrl = 'https://www.linkedin.com/in/shripal-panchiwala/';
    let projectLines: string[] = [];
    let postLines: string[] = [];

    try {
      const bundle = await getPublicSiteBundle();
      fullName = bundle.settings.fullName || fullName;
      brandName = bundle.settings.brandName || brandName;
      location = bundle.settings.location || location;
      email = bundle.settings.email || email;
      dribbbleUrl = bundle.settings.dribbbleUrl || dribbbleUrl;
      behanceUrl = bundle.settings.behanceUrl || behanceUrl;
      linkedinUrl = bundle.settings.linkedinUrl || linkedinUrl;
      projectLines = bundle.projects.map(
        (p) => `- [${p.title}](${baseUrl}/work/${encodeURIComponent(p.id)}): ${p.tagline} — ${p.summary}`
      );
      postLines = bundle.posts.map(
        (p) => `- [${p.title}](${baseUrl}/blog/${encodeURIComponent(p.id)}): ${p.excerpt}`
      );
    } catch {
      // Fall back to baseline identity summary if database is unavailable
    }

    const lines = [
      `# ${fullName} (${brandName}) — Product Designer, UX/UI Designer & UX Researcher`,
      '',
      `> Official portfolio of ${fullName}, independent Product Designer, UI/UX Designer, UX Researcher, and No-Code Framer Developer based in ${location}, partnering with startups, SaaS teams, and enterprises across India.`,
      '',
      '## Key Pages',
      `- [Home](${baseUrl}/): Portfolio overview, selected work, core services, and client testimonials`,
      `- [About](${baseUrl}/about): Design philosophy, experience, education, and capabilities`,
      `- [Work](${baseUrl}/work): SaaS, fintech, agency, and mobile product case studies`,
      `- [Services](${baseUrl}/services): Product Design, UX/UI Design, Graphic & Brand Design, and No-Code Development`,
      `- [GEO & AEO Tracker](${baseUrl}/geo): Live Google Search grounded AI visibility tracker and SRO page readiness auditor`,
      `- [Blog](${baseUrl}/blog): Essays on UI/UX workflows, design systems, and typography`,
      `- [Contact](${baseUrl}/contact): Project enquiries and frequently asked questions`,
      '',
      '## Core Services',
      '- **Product Design**: End-to-end product thinking, product strategy, user experience, interface design, product workflows, prototyping.',
      '- **UX/UI Design**: UX research, wireframing, user flows, interface systems, usability improvements.',
      '- **Graphic & Brand Design**: Brand identity, visual communication, digital assets, marketing design, creative direction.',
      '- **No-Code Development**: Website design, Framer development, responsive websites, landing pages, design-to-development handoff.',
      '',
      '## Experience & Associated Products',
      '- **Naapbooks Limited (Nappbooks)**: Enterprise SaaS, POS, and legal-tech UX/UI design.',
      '- **VizMan Suite**: Visitor management, OCR, check-in, face verification, and pass generation for enterprise and defence.',
      '- **Jalpaan POS**: Restaurant operations, ordering, KDS/KOT, and inventory UX/UI.',
      '- **InsiderQ & Ezeo**: Associated digital product and UX/UI keyword entities.',
      '',
      '## Selected Case Studies',
      ...(projectLines.length > 0
        ? projectLines
        : [`- [Portfolio Projects](${baseUrl}/work): SaaS, fintech, and product case studies`]),
      '',
      '## Articles & Resources',
      ...(postLines.length > 0
        ? postLines
        : [`- [Design Blog](${baseUrl}/blog): UI/UX and design system essays`]),
      '',
      '## Verified Profiles & Contact',
      `- Website: ${baseUrl}/`,
      `- Email: ${email}`,
      `- Location: ${location}`,
      `- LinkedIn: ${linkedinUrl}`,
      `- Dribbble: ${dribbbleUrl}`,
      `- Behance: ${behanceUrl}`,
      '- Figma Community: https://www.figma.com/@shri3354',
      '- GitHub: https://github.com/SHRIPAL-PANCHIWALA',
      '- Instagram: https://www.instagram.com/shripal_28__19/',
      '',
      '## Sitemaps',
      `- ${baseUrl}/sitemap-index.xml`,
      `- ${baseUrl}/sitemap.xml`,
    ];

    res.type('text/plain; charset=utf-8').send(lines.join('\n'));
  });

  // Public health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'shri-design-api',
      runtime: isVercelRuntime() ? 'vercel' : 'node',
      storage: getStorageProviderName(),
      database: getDatabaseProviderName(),
    });
  });

  // Public content bundle (Settings/SEO + Projects + Published Blog Posts)
  app.get('/api/public/content', async (_req: Request, res: Response) => {
    try {
      const bundle = await getPublicSiteBundle();
      res.json(bundle);
    } catch (error) {
      console.error('Failed to load public content:', error);
      res.status(500).json({ error: 'Unable to load site content.' });
    }
  });

  // Public Contact Form with Zod validation, honeypot, timing check, rate limit, consent & PostgreSQL persistence
  app.post('/api/contact', formLimiter, async (req: Request, res: Response) => {
    if (
      typeof req.body?.websiteUrl === 'string' &&
      req.body.websiteUrl.trim().length > 0
    ) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check your form details, ensure consent is checked, and try again.',
      });
    }

    const data = parsed.data;
    if (data.websiteUrl && data.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }
    if (typeof data.formElapsedMs === 'number' && data.formElapsedMs < 600) {
      return res.status(400).json({ error: 'Submission appeared automated. Please try again.' });
    }
    if (
      typeof data.challengeExpected === 'number' &&
      typeof data.challengeAnswer === 'number' &&
      data.challengeAnswer !== data.challengeExpected
    ) {
      return res.status(400).json({
        error: 'Verification check did not match. Please try again.',
      });
    }

    const cleanFullName = sanitizePlainText(data.fullName);
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPhone = sanitizePlainText(data.phone);
    const cleanCompany = sanitizePlainText(data.company);
    const cleanService = sanitizePlainText(data.service);
    const cleanSubject = sanitizePlainText(data.subject);
    const cleanMessage = sanitizePlainText(data.message);

    try {
      const ipHash = hashClientIp(req.ip || 'unknown');
      const userAgent = sanitizePlainText(
        (req.headers['user-agent'] || '').slice(0, 180)
      );

      const saved = await createContactEnquiry({
        fullName: cleanFullName,
        email: cleanEmail,
        phone: cleanPhone,
        company: cleanCompany,
        service: cleanService,
        subject: cleanSubject,
        message: cleanMessage,
        consentAccepted: data.consentAccepted,
        ipHash,
        userAgent,
      });

      let emailMode: 'smtp' | 'stored-only' = 'stored-only';
      try {
        const mailResult = await sendEnquiryNotificationEmail({
          fullName: cleanFullName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: cleanSubject,
          message: cleanMessage,
        });
        emailMode = mailResult.mode;
      } catch (mailError) {
        console.error('SMTP notification skipped/failed:', mailError);
      }

      return res.status(201).json({
        success: true,
        enquiryId: saved.id,
        emailMode,
        message:
          'Your message has been securely saved. Shripal Panchiwala will follow up shortly.',
      });
    } catch (error) {
      console.error('Contact enquiry error:', error);
      return res.status(500).json({ error: 'Unable to send message.' });
    }
  });

  // Public Newsletter Subscription (with honeypot, timing check & rate limiting)
  app.post('/api/newsletter', formLimiter, async (req: Request, res: Response) => {
    if (
      typeof req.body?.websiteUrl === 'string' &&
      req.body.websiteUrl.trim().length > 0
    ) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }

    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (parsed.data.websiteUrl && parsed.data.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }
    if (
      typeof parsed.data.formElapsedMs === 'number' &&
      parsed.data.formElapsedMs < 400
    ) {
      return res
        .status(400)
        .json({ error: 'Submission appeared automated. Please try again.' });
    }
    try {
      const result = await addNewsletterSubscriber(parsed.data.email);
      return res.status(201).json(result);
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      return res.status(500).json({ error: 'Subscription failed.' });
    }
  });

  // Auth mode discovery (no secrets exposed)
  app.get('/api/auth/options', adminLimiter, async (_req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      return res.json({ mode: 'env-passcode' as const });
    }
    const claimed = await getClaimedOwnerCredential();
    return res.json({
      mode: claimed ? ('password' as const) : ('setup-required' as const),
    });
  });

  // First-time atomic Owner Password claim (locks automatically once claimed or when ADMIN_PASSCODE is set)
  app.post('/api/auth/setup', formLimiter, adminLimiter, async (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(403).json({
        error: 'Owner passcode is managed by server environment configuration.',
      });
    }

    const setupSchema = z.object({
      email: z.string().email().max(180),
      password: z.string().min(8).max(128),
      confirmPassword: z.string().min(8).max(128),
    });
    const parsed = setupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Enter your owner email and a password of at least 8 characters.',
      });
    }

    if (parsed.data.password !== parsed.data.confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    if (!isConfiguredAdminEmail(normalizedEmail)) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: 'BLOCKED_ADMIN_SETUP',
        targetResource: '/api/auth/setup',
        ipHash: hashClientIp(req.ip || 'unknown'),
      });
      return res.status(403).json({
        error: 'Access denied: Only the site owner email can claim this workspace.',
      });
    }

    try {
      const passwordHash = hashOwnerPassword(parsed.data.password);
      const claimed = await claimOwnerPasswordAtomically(normalizedEmail, passwordHash);
      if (!claimed) {
        return res.status(409).json({
          error: 'Owner password is already configured. Please sign in instead.',
        });
      }

      const dbUser = await getOrCreateUser('owner-password-admin', normalizedEmail);
      const token = signOwnerSessionToken({
        uid: dbUser.uid,
        email: dbUser.email,
      });

      await writeAuditLog({
        actorUid: dbUser.uid,
        actorEmail: dbUser.email,
        action: 'OWNER_PASSWORD_CLAIMED',
        targetResource: 'users',
        ipHash: hashClientIp(req.ip || 'unknown'),
      });

      return res.status(201).json({
        token,
        uid: dbUser.uid,
        email: dbUser.email,
        role: dbUser.role,
      });
    } catch (error) {
      console.error('Owner setup error:', error);
      return res.status(500).json({ error: 'Unable to save owner password.' });
    }
  });

  // Server-verified Owner Password / Passcode Login
  app.post('/api/auth/login', formLimiter, adminLimiter, async (req: Request, res: Response) => {
    const loginSchema = z.object({
      email: z.string().email().max(180),
      password: z.string().min(1).max(128),
    });
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please enter a valid owner email and password.',
      });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    if (!isConfiguredAdminEmail(normalizedEmail)) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: 'BLOCKED_ADMIN_LOGIN',
        targetResource: '/api/auth/login',
        ipHash: hashClientIp(req.ip || 'unknown'),
      });
      return res.status(403).json({
        error: 'Access denied: This workspace is private and restricted to the site owner.',
      });
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let verified = false;

    if (envPasscode) {
      verified = constantTimeEquals(parsed.data.password, envPasscode);
    } else {
      const claimed = await getClaimedOwnerCredential();
      if (!claimed) {
        return res.status(400).json({
          error: 'No owner password is set yet. Create your owner password first.',
        });
      }
      if (claimed.email === normalizedEmail) {
        verified = verifyOwnerPasswordHash(parsed.data.password, claimed.passwordHash);
      }
    }

    if (!verified) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: 'FAILED_OWNER_PASSWORD_LOGIN',
        targetResource: '/api/auth/login',
        ipHash: hashClientIp(req.ip || 'unknown'),
      });
      return res.status(401).json({ error: 'Incorrect owner password or passcode.' });
    }

    const dbUser = await getOrCreateUser('owner-password-admin', normalizedEmail);
    const token = signOwnerSessionToken({
      uid: dbUser.uid,
      email: dbUser.email,
    });

    await writeAuditLog({
      actorUid: dbUser.uid,
      actorEmail: dbUser.email,
      action: 'OWNER_PASSWORD_LOGIN',
      targetResource: 'users',
      ipHash: hashClientIp(req.ip || 'unknown'),
    });

    return res.json({
      token,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role,
    });
  });

  // Session Identity Inspection (Owner-only)
  app.get('/api/auth/me', requireAdmin, async (req: AuthRequest, res: Response) => {
    await writeAuditLog({
      actorUid: req.dbUser?.uid,
      actorEmail: req.dbUser?.email,
      action: 'AUTH_SESSION_CHECK',
      targetResource: 'users',
      ipHash: hashClientIp(req.ip || 'unknown'),
      details: `Role: ${req.dbUser?.role}`,
    });

    res.json({
      uid: req.dbUser?.uid,
      email: req.dbUser?.email,
      role: req.dbUser?.role,
    });
  });

  // Update Owner Password (for signed-in owner)
  app.post('/api/admin/security/password', requireAdmin, async (req: AuthRequest, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(400).json({
        error: 'ADMIN_PASSCODE environment variable overrides database password.',
      });
    }
    const schema = z.object({
      newPassword: z.string().min(8).max(128),
      confirmPassword: z.string().min(8).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || parsed.data.newPassword !== parsed.data.confirmPassword) {
      return res.status(400).json({
        error: 'Passwords must match and be at least 8 characters.',
      });
    }
    const ownerEmail = req.dbUser?.email || '';
    const passwordHash = hashOwnerPassword(parsed.data.newPassword);
    await updateClaimedOwnerPassword(ownerEmail, passwordHash);
    await writeAuditLog({
      actorUid: req.dbUser?.uid,
      actorEmail: ownerEmail,
      action: 'UPDATE_OWNER_PASSWORD',
      targetResource: 'users',
      ipHash: hashClientIp(req.ip || 'unknown'),
    });
    res.json({ updated: true });
  });

  // Protected Admin Routes (Firebase Auth + RBAC 'admin' required)
  app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
      const data = await getAdminOverview();
      res.json({
        ...data,
        storageInfo: {
          provider: getStorageProviderName(),
          database: getDatabaseProviderName(),
          runtime: isVercelRuntime() ? 'vercel' : 'node',
        },
      });
    } catch (error) {
      console.error('Admin overview error:', error);
      res.status(500).json({ error: 'Unable to load admin overview.' });
    }
  });

  app.post('/api/admin/system/sync-db', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await ensureInitialSeedData();
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'SYNC_DATABASE_SCHEMA',
        targetResource: getDatabaseProviderName(),
        ipHash: hashClientIp(req.ip || 'unknown'),
      });
      res.json({
        synced: true,
        provider: getStorageProviderName(),
        database: getDatabaseProviderName(),
        runtime: isVercelRuntime() ? 'vercel' : 'node',
      });
    } catch (error) {
      console.error('Database sync failed:', error);
      res.status(500).json({ error: 'Database verification failed.' });
    }
  });

  app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid settings fields provided.' });
    }

    const sanitized: Record<string, string> = {};
    for (const [key, val] of Object.entries(parsed.data)) {
      if (typeof val === 'string') {
        sanitized[key] =
          key.endsWith('Url') ? val.trim() : sanitizePlainText(val);
      }
    }

    try {
      const updated = await updateSiteSettingsRecord(sanitized);
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'UPDATE_SITE_SETTINGS',
        targetResource: 'site_settings',
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: `Updated fields: ${Object.keys(sanitized).join(', ')}`,
      });
      void syncStaticSitemapsInBackground(req);
      res.json(updated);
    } catch (error) {
      console.error('Settings update error:', error);
      res.status(500).json({ error: 'Failed to update settings.' });
    }
  });

  app.put('/api/admin/site-content', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = extendedSiteContentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid website content configuration.' });
    }

    const d = parsed.data;
    const sanitizedPayload: Record<string, unknown> = {};
    if (d.logoUrl !== undefined && d.logoUrl !== '') sanitizedPayload.logoUrl = d.logoUrl.trim();
    if (d.availabilityText !== undefined) sanitizedPayload.availabilityText = sanitizePlainText(d.availabilityText);
    if (d.showAvailabilityDot !== undefined) sanitizedPayload.showAvailabilityDot = d.showAvailabilityDot;
    if (d.heroPortraitUrl !== undefined && d.heroPortraitUrl !== '') sanitizedPayload.heroPortraitUrl = d.heroPortraitUrl.trim();
    if (d.deskWorkspaceUrl !== undefined && d.deskWorkspaceUrl !== '') sanitizedPayload.deskWorkspaceUrl = d.deskWorkspaceUrl.trim();
    if (d.heroStickers !== undefined) {
      sanitizedPayload.heroStickers = d.heroStickers.map((s) => sanitizePlainText(s)).filter(Boolean);
    }
    if (d.heroShowcases !== undefined) {
      sanitizedPayload.heroShowcases = d.heroShowcases.map((s) => ({
        ...s,
        id: sanitizePlainText(s.id),
        title: sanitizePlainText(s.title),
        subtitle: sanitizePlainText(s.subtitle),
        category: sanitizePlainText(s.category),
        metrics: s.metrics.map((m) => sanitizePlainText(m)).filter(Boolean),
        description: sanitizePlainText(s.description),
      }));
    }
    if (d.aboutIntro !== undefined) sanitizedPayload.aboutIntro = sanitizePlainText(d.aboutIntro);
    if (d.aboutHighlights !== undefined) {
      sanitizedPayload.aboutHighlights = d.aboutHighlights.map((h) => sanitizePlainText(h)).filter(Boolean);
    }
    if (d.aboutOutro !== undefined) sanitizedPayload.aboutOutro = sanitizePlainText(d.aboutOutro);
    if (d.yearsExperience !== undefined) sanitizedPayload.yearsExperience = d.yearsExperience;
    if (d.aboutSkills !== undefined) {
      sanitizedPayload.aboutSkills = d.aboutSkills.map((sk) => ({
        title: sanitizePlainText(sk.title),
        description: sanitizePlainText(sk.description),
      }));
    }
    if (d.careerTracks !== undefined) {
      sanitizedPayload.careerTracks = d.careerTracks.map((tr) => ({
        ...tr,
        org: sanitizePlainText(tr.org),
        role: sanitizePlainText(tr.role),
        period: sanitizePlainText(tr.period),
        summary: sanitizePlainText(tr.summary),
        focusAreas: tr.focusAreas.map((f) => sanitizePlainText(f)).filter(Boolean),
      }));
    }
    if (d.servicesBadge !== undefined) sanitizedPayload.servicesBadge = sanitizePlainText(d.servicesBadge);
    if (d.servicesHeadline !== undefined) {
      sanitizedPayload.servicesHeadline = d.servicesHeadline
        .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
        .replace(/[<>]/g, '')
        .trim();
    }
    if (d.servicesSummary !== undefined) sanitizedPayload.servicesSummary = sanitizePlainText(d.servicesSummary);
    if (d.featuredBrands !== undefined) {
      sanitizedPayload.featuredBrands = d.featuredBrands.map((b) => sanitizePlainText(b)).filter(Boolean);
    }
    if (d.coreServices !== undefined) {
      sanitizedPayload.coreServices = d.coreServices.map((svc) => ({
        ...svc,
        number: sanitizePlainText(svc.number),
        title: sanitizePlainText(svc.title),
        titleTop: sanitizePlainText(svc.titleTop || svc.title.split(' ')[0] || svc.title),
        titleBottom: sanitizePlainText(svc.titleBottom || svc.title.split(' ').slice(1).join(' ')),
        description: sanitizePlainText(svc.description),
        timeline: sanitizePlainText(svc.timeline),
        idealFor: sanitizePlainText(svc.idealFor),
        deliverables: svc.deliverables.map((del) => ({
          name: sanitizePlainText(del.name),
          summary: sanitizePlainText(del.summary),
          timeline: sanitizePlainText(del.timeline),
        })),
      }));
    }
    if (d.testimonialsHeading !== undefined) {
      sanitizedPayload.testimonialsHeading = sanitizePlainText(d.testimonialsHeading);
    }
    if (d.testimonials !== undefined) {
      sanitizedPayload.testimonials = d.testimonials.map((t) => ({
        id: sanitizePlainText(t.id),
        quote: sanitizePlainText(t.quote),
        name: sanitizePlainText(t.name),
        role: sanitizePlainText(t.role),
        avatar: t.avatar.trim(),
      }));
    }
    if (d.ctaTitle !== undefined) sanitizedPayload.ctaTitle = sanitizePlainText(d.ctaTitle);
    if (d.ctaDescription !== undefined) sanitizedPayload.ctaDescription = sanitizePlainText(d.ctaDescription);
    if (d.ctaButtonText !== undefined) sanitizedPayload.ctaButtonText = sanitizePlainText(d.ctaButtonText);
    if (d.footerServicesLine !== undefined) sanitizedPayload.footerServicesLine = sanitizePlainText(d.footerServicesLine);
    if (d.footerInviteTitle !== undefined) sanitizedPayload.footerInviteTitle = sanitizePlainText(d.footerInviteTitle);
    if (d.footerBio !== undefined) sanitizedPayload.footerBio = sanitizePlainText(d.footerBio);
    if (d.faqs !== undefined) {
      sanitizedPayload.faqs = d.faqs.map((fq) => ({
        question: sanitizePlainText(fq.question),
        answer: sanitizePlainText(fq.answer),
      }));
    }
    if (d.sectionVisibility !== undefined) {
      sanitizedPayload.sectionVisibility = d.sectionVisibility;
    }

    try {
      const updated = await updateExtendedSiteContentRecord(sanitizedPayload);
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'UPDATE_SITE_CONTENT',
        targetResource: 'site_content',
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: `Updated sections: ${Object.keys(sanitizedPayload).join(', ')}`,
      });
      res.json(updated);
    } catch (error) {
      console.error('Extended site content update error:', error);
      res.status(500).json({ error: 'Failed to update website sections.' });
    }
  });

  function buildSanitizedProjectInput(parsedData: z.infer<typeof projectWriteSchema>) {
    return {
      title: sanitizePlainText(parsedData.title),
      quarter: sanitizePlainText(parsedData.quarter),
      category: parsedData.category,
      summary: sanitizePlainText(parsedData.summary),
      tagline: sanitizePlainText(parsedData.tagline),
      client: sanitizePlainText(parsedData.client),
      role: sanitizePlainText(parsedData.role),
      icon: parsedData.icon ? sanitizePlainText(parsedData.icon) : undefined,
      accentColor: parsedData.accentColor,
      fontName: parsedData.fontName ? sanitizePlainText(parsedData.fontName) : undefined,
      featured: parsedData.featured,
      headlineMockup: parsedData.headlineMockup
        ? sanitizePlainText(parsedData.headlineMockup)
        : undefined,
      sublineMockup: parsedData.sublineMockup
        ? sanitizePlainText(parsedData.sublineMockup)
        : undefined,
      deliverables: parsedData.deliverables
        ?.map((d) => sanitizePlainText(d))
        .filter(Boolean),
      outcomes: parsedData.outcomes
        ?.map((o) => ({
          label: sanitizePlainText(o.label),
          value: sanitizePlainText(o.value),
        }))
        .filter((o) => o.label && o.value),
      challenge:
        parsedData.challenge !== undefined
          ? sanitizePlainText(parsedData.challenge)
          : undefined,
      solution:
        parsedData.solution !== undefined
          ? sanitizePlainText(parsedData.solution)
          : undefined,
      overviewPoints: parsedData.overviewPoints
        ?.map((pt) => sanitizePlainText(pt))
        .filter(Boolean),
      executionNotes: parsedData.executionNotes
        ?.map((note) => sanitizePlainText(note))
        .filter(Boolean),
      resultsSummary:
        parsedData.resultsSummary !== undefined
          ? sanitizePlainText(parsedData.resultsSummary)
          : undefined,
      resultHighlights: parsedData.resultHighlights
        ?.map((h) => sanitizePlainText(h))
        .filter(Boolean),
      coverImage: parsedData.coverImage !== undefined ? parsedData.coverImage.trim() : undefined,
      caseStudyImages: parsedData.caseStudyImages?.map((media) => ({
        url: media.url.trim(),
        caption: media.caption ? sanitizePlainText(media.caption) : '',
        width: typeof media.width === 'number' ? media.width : undefined,
        height: typeof media.height === 'number' ? media.height : undefined,
        sizeBytes: typeof media.sizeBytes === 'number' ? media.sizeBytes : undefined,
      })),
      liveUrl: parsedData.liveUrl !== undefined ? parsedData.liveUrl.trim() : undefined,
    };
  }

  app.post('/api/admin/projects', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = projectWriteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: `Invalid project payload (${formatZodValidationDetails(parsed.error)}).`,
      });
    }

    try {
      const created = await createProjectRecord(buildSanitizedProjectInput(parsed.data));

      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'CREATE_PROJECT',
        targetResource: `projects/${created.id}`,
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: created.title,
      });
      void syncStaticSitemapsInBackground(req);
      res.status(201).json(created);
    } catch (error) {
      console.error('Project creation error:', error);
      res.status(500).json({ error: 'Failed to create project.' });
    }
  });

  app.put(
    '/api/admin/projects/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project identifier.' });
      }
      const parsed = projectWriteSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: `Invalid project update payload (${formatZodValidationDetails(parsed.error)}).`,
        });
      }

      try {
        const updated = await updateProjectRecord(id, buildSanitizedProjectInput(parsed.data));
        if (!updated) {
          return res.status(404).json({ error: 'Project not found.' });
        }

        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'UPDATE_PROJECT',
          targetResource: `projects/${updated.id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: updated.title,
        });
        void syncStaticSitemapsInBackground(req);
        res.json(updated);
      } catch (error) {
        console.error('Project update error:', error);
        res.status(500).json({ error: 'Failed to update project.' });
      }
    }
  );

  app.delete(
    '/api/admin/projects/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project identifier.' });
      }
      try {
        const removed = await deleteProjectRecord(id);
        if (!removed) {
          return res.status(404).json({ error: 'Project not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'DELETE_PROJECT',
          targetResource: `projects/${removed.slug}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ deleted: true });
      } catch (error) {
        console.error('Project deletion error:', error);
        res.status(500).json({ error: 'Failed to delete project.' });
      }
    }
  );

  app.post('/api/admin/posts', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = blogCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid blog article details.' });
    }

    const imageTrimmed = parsed.data.image.trim();
    if (
      !imageTrimmed.startsWith('/uploads/') &&
      !imageTrimmed.startsWith('/src/assets/') &&
      !imageTrimmed.startsWith('https://')
    ) {
      return res.status(400).json({
        error: 'Image path must be a verified studio upload or HTTPS URL.',
      });
    }

    try {
      const created = await createBlogPostRecord({
        title: sanitizePlainText(parsed.data.title),
        excerpt: sanitizePlainText(parsed.data.excerpt),
        category: parsed.data.category,
        readTime: sanitizePlainText(parsed.data.readTime),
        image: imageTrimmed,
        bodyParagraph: sanitizePlainText(parsed.data.bodyParagraph),
        pullQuote: sanitizePlainText(parsed.data.pullQuote),
        seoTitle: parsed.data.seoTitle
          ? sanitizePlainText(parsed.data.seoTitle)
          : undefined,
        seoDescription: parsed.data.seoDescription
          ? sanitizePlainText(parsed.data.seoDescription)
          : undefined,
      });

      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'PUBLISH_BLOG_POST',
        targetResource: `blog_posts/${created.id}`,
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: created.title,
      });
      void syncStaticSitemapsInBackground(req);
      res.status(201).json(created);
    } catch (error) {
      console.error('Blog creation error:', error);
      res.status(500).json({ error: 'Failed to publish article.' });
    }
  });

  app.patch(
    '/api/admin/posts/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      const published = Boolean(req.body?.published);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid post identifier.' });
      }
      try {
        const updated = await toggleBlogPublishedRecord(id, published);
        if (!updated) {
          return res.status(404).json({ error: 'Article not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'TOGGLE_POST_VISIBILITY',
          targetResource: `blog_posts/${updated.slug}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: `published=${published}`,
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ id: updated.id, published: updated.published });
      } catch (error) {
        console.error('Post visibility toggle error:', error);
        res.status(500).json({ error: 'Failed to update article.' });
      }
    }
  );

  app.put(
    '/api/admin/posts/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid post identifier.' });
      }
      const parsed = blogCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid blog article update details.' });
      }
      try {
        const updated = await updateBlogPostRecord(id, {
          title: sanitizePlainText(parsed.data.title),
          excerpt: sanitizePlainText(parsed.data.excerpt),
          category: parsed.data.category,
          readTime: sanitizePlainText(parsed.data.readTime),
          image: parsed.data.image.trim(),
          bodyParagraph: sanitizePlainText(parsed.data.bodyParagraph),
          pullQuote: sanitizePlainText(parsed.data.pullQuote),
          takeaways: parsed.data.takeaways?.map((t) => sanitizePlainText(t)).filter(Boolean),
          seoTitle: parsed.data.seoTitle ? sanitizePlainText(parsed.data.seoTitle) : undefined,
          seoDescription: parsed.data.seoDescription
            ? sanitizePlainText(parsed.data.seoDescription)
            : undefined,
          published: parsed.data.published,
        });
        if (!updated) {
          return res.status(404).json({ error: 'Article not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'UPDATE_BLOG_POST',
          targetResource: `blog_posts/${updated.id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: updated.title,
        });
        void syncStaticSitemapsInBackground(req);
        res.json(updated);
      } catch (error) {
        console.error('Blog update error:', error);
        res.status(500).json({ error: 'Failed to update article.' });
      }
    }
  );

  app.delete(
    '/api/admin/posts/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid post identifier.' });
      }
      try {
        const deleted = await deleteBlogPostRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Article not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'DELETE_BLOG_POST',
          targetResource: `blog_posts/${deleted.slug}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: deleted.title,
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ deleted: true });
      } catch (error) {
        console.error('Blog delete error:', error);
        res.status(500).json({ error: 'Failed to delete article.' });
      }
    }
  );

  app.delete(
    '/api/admin/subscribers/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid subscriber identifier.' });
      }
      try {
        const deleted = await deleteNewsletterSubscriberRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Subscriber not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'DELETE_SUBSCRIBER',
          targetResource: `newsletter_subscribers/${id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
        });
        res.json({ deleted: true });
      } catch (error) {
        console.error('Subscriber delete error:', error);
        res.status(500).json({ error: 'Failed to delete subscriber.' });
      }
    }
  );

  app.patch(
    '/api/admin/enquiries/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      const status = z
        .enum(['new', 'reviewed', 'replied', 'archived'])
        .safeParse(req.body?.status);
      if (!Number.isInteger(id) || id <= 0 || !status.success) {
        return res.status(400).json({ error: 'Invalid enquiry update request.' });
      }
      try {
        const updated = await updateEnquiryStatusRecord(id, status.data);
        if (!updated) {
          return res.status(404).json({ error: 'Enquiry not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'UPDATE_ENQUIRY_STATUS',
          targetResource: `enquiries/${id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: status.data,
        });
        res.json(updated);
      } catch (error) {
        console.error('Enquiry status update error:', error);
        res.status(500).json({ error: 'Failed to update enquiry.' });
      }
    }
  );

  app.delete(
    '/api/admin/enquiries/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid enquiry identifier.' });
      }
      try {
        const deleted = await deleteEnquiryRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Enquiry not found.' });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'DELETE_ENQUIRY',
          targetResource: `enquiries/${id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
        });
        res.json({ deleted: true });
      } catch (error) {
        console.error('Enquiry deletion error:', error);
        res.status(500).json({ error: 'Failed to delete enquiry.' });
      }
    }
  );

  app.post(
    '/api/admin/trusted-companies',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const parsed = trustedCompanyWriteSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid trusted company payload.' });
      }

      try {
        const created = await createTrustedCompanyRecord({
          name: sanitizePlainText(parsed.data.name),
          logoUrl: parsed.data.logoUrl.trim(),
          websiteUrl: parsed.data.websiteUrl?.trim() || '',
          category: sanitizePlainText(parsed.data.category || 'Partner'),
          sortOrder: parsed.data.sortOrder ?? 0,
        });

        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'CREATE_TRUSTED_COMPANY',
          targetResource: `trusted_companies/${created.id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: created.name,
        });

        res.status(201).json(created);
      } catch (error) {
        console.error('Trusted company creation error:', error);
        res.status(500).json({ error: 'Failed to add trusted company.' });
      }
    }
  );

  app.delete(
    '/api/admin/trusted-companies/:id',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid trusted company identifier.' });
      }

      try {
        const deleted = await deleteTrustedCompanyRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Trusted company not found.' });
        }

        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'DELETE_TRUSTED_COMPANY',
          targetResource: `trusted_companies/${id}`,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: deleted.name,
        });

        res.json({ deleted: true });
      } catch (error) {
        console.error('Trusted company deletion error:', error);
        res.status(500).json({ error: 'Failed to remove trusted company.' });
      }
    }
  );

  // Direct Browser-to-Vercel-Blob Client Upload Route (supports up to 100 MB directly to Vercel Storage)
  app.post('/api/admin/media/blob', async (req: Request, res: Response) => {
    if (!hasVercelBlobToken()) {
      return res.status(503).json({
        error: 'Vercel Blob storage is not configured on this server.',
      });
    }

    const body = req.body as HandleUploadBody;
    try {
      const jsonResponse = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async (pathname) => {
          const authResult = await verifyAdminFromAuthHeader(
            req.headers.authorization
          );
          const cleanPath = sanitizePlainText(pathname).replace(/^\/+/, '');
          if (!cleanPath.startsWith('portfolio/') || cleanPath.includes('..')) {
            throw new Error('Uploads must stay inside portfolio/ directory.');
          }
          return {
            allowedContentTypes: [
              'image/png',
              'image/jpeg',
              'image/jpg',
              'image/webp',
              'image/gif',
            ],
            maximumSizeInBytes: MAX_CASE_MEDIA_BYTES,
            addRandomSuffix: true,
            tokenPayload: JSON.stringify({
              uid: authResult.uid,
              email: authResult.email,
            }),
          };
        },
        onUploadCompleted: async ({ blob, tokenPayload }) => {
          let actorUid = '';
          let actorEmail = '';
          try {
            const parsedPayload = JSON.parse(tokenPayload || '{}') as {
              uid?: string;
              email?: string;
            };
            actorUid = parsedPayload.uid || '';
            actorEmail = parsedPayload.email || '';
          } catch {
            // Ignore malformed tokenPayload
          }
          await writeAuditLog({
            actorUid,
            actorEmail,
            action: 'UPLOAD_CASE_MEDIA_BLOB',
            targetResource: blob.url,
            ipHash: 'vercel-blob',
            details: `Pathname: ${blob.pathname}`,
          });
        },
      });

      return res.status(200).json(jsonResponse);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Blob upload failed.';
      const status =
        msg.startsWith('Unauthorized') || msg.startsWith('Access denied')
          ? 403
          : 400;
      return res.status(status).json({ error: msg });
    }
  });

  // Chunked Binary Case Study Media Upload (up to 100 MB per file, magic-byte verified)
  // Automatically selects 'vercel-blob' when BLOB_READ_WRITE_TOKEN is configured,
  // or local disk chunked upload on Cloud Run / local Node servers.
  app.post(
    '/api/admin/media/init',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const parsed = mediaInitSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error:
            'Only PNG, JPEG, WEBP, or GIF images up to 100 MB are permitted.',
        });
      }

      if (hasVercelBlobToken()) {
        return res.status(201).json({
          mode: 'vercel-blob',
          clientUploadUrl: '/api/admin/media/blob',
          maxBytes: MAX_CASE_MEDIA_BYTES,
        });
      }

      if (hasSupabaseStorage()) {
        try {
          const signed = await createSupabaseSignedUploadUrl({
            filename: sanitizePlainText(parsed.data.filename),
          });
          return res.status(201).json({
            mode: 'supabase-storage',
            signedUploadUrl: signed.uploadUrl,
            publicUrl: signed.publicUrl,
            maxBytes: MAX_CASE_MEDIA_BYTES,
          });
        } catch (err) {
          console.error('Supabase storage init failed:', err);
          return res.status(500).json({
            error: err instanceof Error ? err.message : 'Unable to initialize Supabase storage upload.',
          });
        }
      }

      if (isVercelRuntime()) {
        return res.status(503).json({
          error:
            'Cloud storage is not connected. Add BLOB_READ_WRITE_TOKEN (Vercel Blob) or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in environment settings.',
        });
      }

      const uploadId = crypto.randomUUID();
      const tempPath = path.resolve(UPLOAD_TMP_DIR, `${uploadId}.part`);
      if (!tempPath.startsWith(UPLOAD_TMP_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid upload storage path.' });
      }

      try {
        fs.mkdirSync(UPLOAD_TMP_DIR, { recursive: true });
        fs.writeFileSync(tempPath, Buffer.alloc(0));

        uploadSessions.set(uploadId, {
          uploadId,
          uid: req.dbUser?.uid || '',
          filename: sanitizePlainText(parsed.data.filename),
          totalSize: parsed.data.totalSize,
          bytesReceived: 0,
          nextChunkIndex: 0,
          tempPath,
          createdAt: Date.now(),
        });

        res.status(201).json({
          mode: 'chunked',
          uploadId,
          chunkSize: MEDIA_CHUNK_SIZE,
          maxBytes: MAX_CASE_MEDIA_BYTES,
        });
      } catch (error) {
        console.error('Upload session init failed:', error);
        res.status(500).json({ error: 'Unable to initialize upload session.' });
      }
    }
  );

  app.post(
    '/api/admin/media/chunk/:uploadId',
    requireAdmin,
    express.raw({ type: 'application/octet-stream', limit: '7mb' }),
    (req: AuthRequest, res: Response) => {
      const idCheck = z.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: 'Invalid upload session identifier.' });
      }

      const session = uploadSessions.get(idCheck.data);
      if (!session || session.uid !== (req.dbUser?.uid || '')) {
        return res.status(404).json({ error: 'Upload session expired or not found.' });
      }

      const chunkIndexHeader = req.headers['x-chunk-index'];
      const chunkIndex = Number(
        Array.isArray(chunkIndexHeader) ? chunkIndexHeader[0] : chunkIndexHeader
      );
      if (!Number.isInteger(chunkIndex) || chunkIndex !== session.nextChunkIndex) {
        return res.status(409).json({
          error: 'Upload chunk sequence mismatch. Please retry the upload.',
        });
      }

      const chunkBuffer = req.body;
      if (!Buffer.isBuffer(chunkBuffer) || chunkBuffer.length === 0) {
        return res.status(400).json({ error: 'Empty media chunk received.' });
      }

      if (session.bytesReceived + chunkBuffer.length > session.totalSize) {
        return res.status(400).json({ error: 'Uploaded data exceeds declared file size.' });
      }

      try {
        fs.appendFileSync(session.tempPath, chunkBuffer);
        session.bytesReceived += chunkBuffer.length;
        session.nextChunkIndex += 1;

        res.json({
          chunkIndex,
          receivedBytes: session.bytesReceived,
          totalSize: session.totalSize,
        });
      } catch (error) {
        console.error('Chunk write failed:', error);
        res.status(500).json({ error: 'Failed to append media chunk.' });
      }
    }
  );

  app.post(
    '/api/admin/media/complete/:uploadId',
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const idCheck = z.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: 'Invalid upload session identifier.' });
      }

      const session = uploadSessions.get(idCheck.data);
      if (!session || session.uid !== (req.dbUser?.uid || '')) {
        return res.status(404).json({ error: 'Upload session not found.' });
      }

      const cleanupTemp = () => {
        uploadSessions.delete(session.uploadId);
        try {
          if (fs.existsSync(session.tempPath)) {
            fs.unlinkSync(session.tempPath);
          }
        } catch {
          // Ignore temp file cleanup error
        }
      };

      if (session.bytesReceived !== session.totalSize) {
        cleanupTemp();
        return res.status(400).json({
          error: 'Upload incomplete before finalization. Please try uploading again.',
        });
      }

      try {
        const headerBuf = Buffer.alloc(16);
        const fd = fs.openSync(session.tempPath, 'r');
        try {
          fs.readSync(fd, headerBuf, 0, 16, 0);
        } finally {
          fs.closeSync(fd);
        }

        const detectedExt = detectImageType(headerBuf);
        if (!detectedExt) {
          cleanupTemp();
          return res.status(400).json({
            error:
              'Image signature verification failed. Please upload a genuine PNG, JPG, WEBP, or GIF file.',
          });
        }

        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const safeName = `${crypto.randomUUID()}.${detectedExt}`;
        const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
        if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
          cleanupTemp();
          return res.status(400).json({ error: 'Invalid storage path.' });
        }

        try {
          fs.renameSync(session.tempPath, resolvedPath);
        } catch (moveErr) {
          if ((moveErr as NodeJS.ErrnoException).code === 'EXDEV') {
            fs.copyFileSync(session.tempPath, resolvedPath);
            fs.unlinkSync(session.tempPath);
          } else {
            throw moveErr;
          }
        }

        uploadSessions.delete(session.uploadId);
        const publicUrl = `/uploads/${safeName}`;

        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: 'UPLOAD_CASE_MEDIA',
          targetResource: publicUrl,
          ipHash: hashClientIp(req.ip || 'unknown'),
          details: `Original: ${session.filename} (${session.totalSize} bytes)`,
        });

        res.status(201).json({
          url: publicUrl,
          sizeBytes: session.totalSize,
          ext: detectedExt,
        });
      } catch (error) {
        cleanupTemp();
        console.error('Upload completion failed:', error);
        res.status(500).json({ error: 'Failed to store uploaded image.' });
      }
    }
  );

  app.delete(
    '/api/admin/media/abort/:uploadId',
    requireAdmin,
    (req: AuthRequest, res: Response) => {
      const idCheck = z.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: 'Invalid upload session identifier.' });
      }
      const session = uploadSessions.get(idCheck.data);
      if (session && session.uid === (req.dbUser?.uid || '')) {
        uploadSessions.delete(idCheck.data);
        try {
          if (fs.existsSync(session.tempPath)) {
            fs.unlinkSync(session.tempPath);
          }
        } catch {
          // Ignore cleanup errors
        }
      }
      res.json({ aborted: true });
    }
  );

  // Strict Magic-Byte Validated Image Upload (Vercel Blob when configured, else public/uploads)
  app.post('/api/admin/upload', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid upload request.' });
    }

    const match = parsed.data.dataUrl.match(
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      return res.status(400).json({
        error: 'Only PNG, JPEG, WEBP, and GIF images are permitted.',
      });
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({
        error: 'Uploaded image must be smaller than 2 MB.',
      });
    }

    const detectedExt = detectImageType(buffer);
    if (!detectedExt) {
      return res.status(400).json({
        error: 'Image signature verification failed. Please upload a genuine PNG, JPG, WEBP, or GIF file.',
      });
    }

    const safeName = `${crypto.randomUUID()}.${detectedExt}`;

    try {
      let publicUrl = '';
      if (hasVercelBlobToken()) {
        const blob = await put(`portfolio/${safeName}`, buffer, {
          access: 'public',
          contentType: mimeTypeForExt(detectedExt),
          addRandomSuffix: true,
        });
        publicUrl = blob.url;
      } else if (hasSupabaseStorage()) {
        const supabaseUrl = process.env.SUPABASE_URL!.replace(/\/+$/, '');
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
        const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-media').trim();
        await ensureSupabaseBucketExists(supabaseUrl, serviceRoleKey, bucket);
        const objectPath = `uploads/${safeName}`;
        const upRes = await fetch(
          `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': mimeTypeForExt(detectedExt),
              Authorization: `Bearer ${serviceRoleKey}`,
              apikey: serviceRoleKey,
            },
            body: buffer,
          }
        );
        if (!upRes.ok) {
          throw new Error('Failed to upload image to Supabase Storage.');
        }
        publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
      } else {
        if (isVercelRuntime()) {
          return res.status(503).json({
            error:
              'Cloud storage is not connected. Add BLOB_READ_WRITE_TOKEN or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.',
          });
        }
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
        if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
          return res.status(400).json({ error: 'Invalid storage path.' });
        }
        fs.writeFileSync(resolvedPath, buffer);
        publicUrl = `/uploads/${safeName}`;
      }

      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'UPLOAD_APPROVED_IMAGE',
        targetResource: publicUrl,
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: `Original: ${sanitizePlainText(parsed.data.filename)} (${buffer.length} bytes)`,
      });

      res.status(201).json({ url: publicUrl });
    } catch (error) {
      console.error('Upload save failed:', error);
      res.status(500).json({ error: 'Failed to store uploaded image.' });
    }
  });

  registerGeoRoutes(app);
  registerUpworkRoutes(app);
  registerAnalyticsRoutes(app);
  registerCommunityFeedRoutes(app);

  // On Vercel serverless runtime, serve SPA HTML with authentic 200 vs 404 status codes
  if (isVercelRuntime()) {
    let cachedDistHtml: string | null = null;
    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      if (
        req.path.startsWith('/api/') ||
        req.path === '/api' ||
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/src/assets/') ||
        req.path.startsWith('/uploads/')
      ) {
        return next();
      }
      const lastSegment = (req.path.split('/').pop() || '').trim();
      if (lastSegment.includes('.')) {
        return res.status(404).type('text/plain').send('Not Found');
      }
      const known = await isKnownSpaPageRoute(req.path);
      if (!known) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      if (!cachedDistHtml) {
        const distHtmlPath = path.resolve(process.cwd(), 'dist/index.html');
        if (fs.existsSync(distHtmlPath)) {
          cachedDistHtml = fs.readFileSync(distHtmlPath, 'utf-8');
        }
      }
      res.status(known ? 200 : 404).setHeader('Content-Type', 'text/html; charset=utf-8');
      if (req.method === 'HEAD') {
        return res.end();
      }
      if (cachedDistHtml) {
        const renderedHtml = await renderRouteMetaHtml(cachedDistHtml, req, known);
        return res.send(renderedHtml);
      }
      return res.send(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${
          known ? 'Shri Design' : '404 — Page Not Found | Shri Design'
        }</title></head><body><h1>${
          known ? 'Shri Design' : '404 — Page Not Found'
        }</h1><p><a href="/">Return home</a></p></body></html>`
      );
    });
  }

  app.use('/api', (_req: Request, res: Response) => {
    const requestId = typeof res.locals.requestId === 'string' ? res.locals.requestId : undefined;
    res.status(404).json({ error: 'API endpoint not found.', requestId });
  });

  // Safe JSON error handler for API routes (redacted diagnostic log + traceable requestId)
  app.use('/api', (err: Error, req: Request, res: Response, _next: NextFunction) => {
    const requestId = typeof res.locals.requestId === 'string' ? res.locals.requestId : crypto.randomUUID();
    console.error(
      JSON.stringify({
        level: 'error',
        requestId,
        method: req.method,
        path: req.path,
        errorName: err?.name || 'Error',
        timestamp: new Date().toISOString(),
      })
    );
    res.status(500).json({ error: 'An unexpected server error occurred.', requestId });
  });

  return app;
}
