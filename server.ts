import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  addNewsletterSubscriber,
  createBlogPostRecord,
  createContactEnquiry,
  createProjectRecord,
  deleteEnquiryRecord,
  deleteProjectRecord,
  getAdminOverview,
  getPublicSiteBundle,
  hashClientIp,
  toggleBlogPublishedRecord,
  updateEnquiryStatusRecord,
  updateSiteSettingsRecord,
} from './src/db/repository.ts';
import { writeAuditLog } from './src/db/users.ts';
import { AuthRequest, requireAdmin } from './src/middleware/auth.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const UPLOAD_DIR = path.resolve(process.cwd(), 'public/uploads');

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
  const proto =
    (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() ||
    req.protocol ||
    'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function detectImageType(buffer: Buffer): 'png' | 'jpg' | 'webp' | null {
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

  return null;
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
  websiteUrl: z.string().max(0).optional().default(''),
  challengeExpected: z.number().int().min(2).max(30),
  challengeAnswer: z.number().int().min(2).max(30),
});

const newsletterSchema = z.object({
  email: z.string().email().max(180),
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
  phone: z.string().min(6).max(40).optional(),
  location: z.string().min(2).max(120).optional(),
  dribbbleUrl: z.string().url().max(260).optional(),
  behanceUrl: z.string().url().max(260).optional(),
  linkedinUrl: z.string().url().max(260).optional(),
  seoTitle: z.string().min(10).max(140).optional(),
  seoDescription: z.string().min(30).max(260).optional(),
  seoKeywords: z.string().min(10).max(400).optional(),
  gaMeasurementId: z.string().max(40).optional(),
  gtmId: z.string().max(40).optional(),
  gscVerification: z.string().max(120).optional(),
});

const projectCreateSchema = z.object({
  title: z.string().min(2).max(120),
  quarter: z.string().min(2).max(30),
  category: z.enum(['Fintech', 'SaaS', 'Agency', 'Mobile']),
  summary: z.string().min(10).max(500),
  tagline: z.string().min(2).max(120),
  client: z.string().min(2).max(120),
  role: z.string().min(2).max(120),
  icon: z.string().max(8).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  featured: z.boolean().optional(),
});

const blogCreateSchema = z.object({
  title: z.string().min(5).max(180),
  excerpt: z.string().min(15).max(400),
  category: z.enum(['Articles', 'Resources', 'News']),
  readTime: z.string().min(3).max(40),
  image: z.string().min(5).max(300),
  bodyParagraph: z.string().min(20).max(4000),
  pullQuote: z.string().min(10).max(400),
  seoTitle: z.string().max(140).optional(),
  seoDescription: z.string().max(260).optional(),
});

const uploadSchema = z.object({
  filename: z.string().min(1).max(120),
  dataUrl: z.string().min(20).max(3_200_000),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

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
            'https://www.google-analytics.com',
            'https://*.firebaseapp.com',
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

  app.use(express.json({ limit: '3mb' }));

  const globalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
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
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many authentication attempts. Please try again later.',
    },
  });

  app.use('/api/', globalApiLimiter);
  app.use('/api/auth', adminLimiter);
  app.use('/api/admin', adminLimiter);

  // Dynamic robots.txt for Google Search Console indexing
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /admin',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic XML sitemap backed by live PostgreSQL content
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];

    let projectSlugs: string[] = [];
    let postSlugs: string[] = [];

    try {
      const bundle = await getPublicSiteBundle();
      projectSlugs = bundle.projects.map((p) => p.id);
      postSlugs = bundle.posts.map((p) => p.id);
    } catch {
      projectSlugs = [];
      postSlugs = [];
    }

    const urls = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly' },
      { loc: `${baseUrl}/#about`, priority: '0.9', changefreq: 'monthly' },
      { loc: `${baseUrl}/#work`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/#services`, priority: '0.85', changefreq: 'monthly' },
      { loc: `${baseUrl}/#blog`, priority: '0.85', changefreq: 'weekly' },
      { loc: `${baseUrl}/#contact`, priority: '0.85', changefreq: 'monthly' },
      ...projectSlugs.map((slug) => ({
        loc: `${baseUrl}/#work/${encodeURIComponent(slug)}`,
        priority: '0.8',
        changefreq: 'monthly',
      })),
      ...postSlugs.map((slug) => ({
        loc: `${baseUrl}/#blog/${encodeURIComponent(slug)}`,
        priority: '0.75',
        changefreq: 'monthly',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Public health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'shri-design-api' });
  });

  // Public content bundle (Settings/SEO + Projects + Published Blog Posts)
  app.get('/api/public/content', async (_req: Request, res: Response) => {
    try {
      const bundle = await getPublicSiteBundle();
      res.json(bundle);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load site content.';
      res.status(500).json({ error: message });
    }
  });

  // Public Contact Form with Zod validation, honeypot, anti-bot challenge, consent & PostgreSQL persistence
  app.post('/api/contact', formLimiter, async (req: Request, res: Response) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check your form details, ensure consent is checked, and try again.',
      });
    }

    const data = parsed.data;
    if (data.websiteUrl && data.websiteUrl.length > 0) {
      return res.status(400).json({ error: 'Spam check failed.' });
    }
    if (data.challengeAnswer !== data.challengeExpected) {
      return res.status(400).json({
        error: 'Verification check did not match. Please answer the quick sum.',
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
      const message =
        error instanceof Error ? error.message : 'Unable to send message.';
      return res.status(500).json({ error: message });
    }
  });

  // Public Newsletter Subscription
  app.post('/api/newsletter', formLimiter, async (req: Request, res: Response) => {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    try {
      const result = await addNewsletterSubscriber(parsed.data.email);
      return res.status(201).json(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Subscription failed.';
      return res.status(500).json({ error: message });
    }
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

  // Protected Admin Routes (Firebase Auth + RBAC 'admin' required)
  app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
      const data = await getAdminOverview();
      res.json(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load admin overview.';
      res.status(500).json({ error: message });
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
      res.json(updated);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to update settings.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/projects', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = projectCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid project payload.' });
    }

    try {
      const created = await createProjectRecord({
        title: sanitizePlainText(parsed.data.title),
        quarter: sanitizePlainText(parsed.data.quarter),
        category: parsed.data.category,
        summary: sanitizePlainText(parsed.data.summary),
        tagline: sanitizePlainText(parsed.data.tagline),
        client: sanitizePlainText(parsed.data.client),
        role: sanitizePlainText(parsed.data.role),
        icon: parsed.data.icon ? sanitizePlainText(parsed.data.icon) : undefined,
        accentColor: parsed.data.accentColor,
        featured: parsed.data.featured,
      });

      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: 'CREATE_PROJECT',
        targetResource: `projects/${created.id}`,
        ipHash: hashClientIp(req.ip || 'unknown'),
        details: created.title,
      });
      res.status(201).json(created);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to create project.';
      res.status(500).json({ error: message });
    }
  });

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
        res.json({ deleted: true });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete project.';
        res.status(500).json({ error: message });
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
      res.status(201).json(created);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to publish article.';
      res.status(500).json({ error: message });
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
        res.json({ id: updated.id, published: updated.published });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to update article.';
        res.status(500).json({ error: message });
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
        const message =
          error instanceof Error ? error.message : 'Failed to update enquiry.';
        res.status(500).json({ error: message });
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
        const message =
          error instanceof Error ? error.message : 'Failed to delete enquiry.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Strict Magic-Byte Validated Image Upload confined to public/uploads
  app.post('/api/admin/upload', requireAdmin, async (req: AuthRequest, res: Response) => {
    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid upload request.' });
    }

    const match = parsed.data.dataUrl.match(
      /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      return res.status(400).json({
        error: 'Only PNG, JPEG, and WEBP images are permitted.',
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
        error: 'Image signature verification failed. Please upload a genuine PNG, JPG, or WEBP file.',
      });
    }

    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const safeName = `${crypto.randomUUID()}.${detectedExt}`;
      const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
      if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid storage path.' });
      }

      fs.writeFileSync(resolvedPath, buffer);
      const publicUrl = `/uploads/${safeName}`;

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

  // Safe JSON error handler for API routes
  app.use('/api', (err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  if (!isProduction) {
    if (fs.existsSync(UPLOAD_DIR)) {
      app.use('/uploads', express.static(UPLOAD_DIR));
    }
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        ws: disableHmr ? false : undefined,
      },
      appType: 'spa',
    });

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
      process.exit(1);
    });

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(UPLOAD_DIR)) {
      app.use('/uploads', express.static(UPLOAD_DIR));
    }
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shri Design server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
