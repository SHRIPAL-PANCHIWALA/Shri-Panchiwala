# Shri Design — Shripal Panchiwala Official Personal Brand & Portfolio

Production-ready full-stack personal branding and product design portfolio for **Shripal Panchiwala** (**Shri Design**, Ahmedabad, India), powered by **React 19 + TypeScript + Tailwind CSS**, an **Express + Drizzle ORM + PostgreSQL (Cloud SQL)** backend, **Firebase Google Authentication with RBAC**, and **Google SEO structured data**.

---

## Architecture Overview

- **Frontend (`src/`)**: React SPA with Framer Motion choreography, semantic HTML5 sections, `<BreadcrumbNav />`, dynamic `<SeoHead />` JSON-LD injector (`Person`, `WebSite`, `ProfilePage`, `Article`, `BreadcrumbList`), and a protected Admin CMS (`/#admin`).
- **Backend (`server.ts`)**: Express server on port `3000` handling:
  - `/robots.txt` and dynamic `/sitemap.xml` pulled live from PostgreSQL projects & published blog posts
  - `/api/health`
  - `/api/public/content`
  - `/api/contact` (Zod validation, input sanitization, honeypot, anti-bot verification sum, privacy consent, rate limiting, PostgreSQL storage, and optional SMTP notification)
  - `/api/newsletter` (PostgreSQL subscriber persistence)
  - `/api/auth/me` & `/api/admin/*` (Firebase ID token verification + PostgreSQL `admin` role RBAC + audit logging)
  - `/api/admin/upload` (PNG/JPEG/WEBP magic-byte verification, max 2 MB, UUID filenames stored safely inside `public/uploads`)
- **Database (`src/db/`)**: PostgreSQL managed via Drizzle ORM (`users`, `site_settings`, `projects`, `blog_posts`, `enquiries`, `newsletter_subscribers`, `audit_logs`).

---

## Environment Variables (`.env`)

Copy `.env.example` to `.env` and populate server secrets (never prefix private credentials with `VITE_`):

- `APP_URL`: Public canonical production origin (e.g., `https://shripalpanchiwala.com`)
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`: PostgreSQL connection credentials
- `ADMIN_EMAILS`: Comma-separated Google account emails granted `admin` role (`shripanchiwala2801@gmail.com,modishri6@gmail.com`)
- `IP_HASH_SALT`: Random server-side salt for anonymizing IP addresses in audit logs & enquiries
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_NOTIFY_TO`: Optional SMTP mail transport for contact notifications
- `VITE_GA_MEASUREMENT_ID`, `VITE_GTM_ID`, `VITE_GSC_VERIFICATION`: Public Google Analytics 4 / Tag Manager / Search Console verification tags (also editable via the Admin CMS SEO tab)

---

## Local Development & Production Commands

```bash
npm install
npm run dev      # Runs Express + Vite middleware on http://localhost:3000
npm run lint     # TypeScript typecheck (tsc --noEmit)
npm run build    # Compiles optimized production bundle into dist/
npm start        # Serves Express API + dist/ production bundle
```

---

## Security Implementation & Pre-Launch Testing Checklist

1. **HTTP Security Headers (`helmet`)**:
   - CSP restricts script, style, font, image, and connection origins while allowing Google Sign-In and optional Google Analytics.
   - `Strict-Transport-Security` (HSTS) enabled in production (`max-age=31536000; includeSubDomains; preload`).
   - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `x-powered-by` disabled, and `frame-ancestors` configured cleanly.
2. **Parameterized Database Queries (`drizzle-orm`)**:
   - All queries bind parameters safely via Drizzle ORM; raw string SQL interpolation is never used.
3. **Authentication & Role-Based Access Control (RBAC)**:
   - Admin routes (`/api/admin/*`) verify the Firebase ID token via `firebase-admin` and enforce `role === 'admin'` in PostgreSQL `users`.
   - Unauthorized requests return `401` / `403`.
4. **Input Validation, XSS & Spam Protection**:
   - All payloads validate against strict `zod` schemas, strip control chars / HTML tags on plain-text fields, and reject honeypot or invalid challenge submissions.
   - `express-rate-limit` throttles `/api/` globally (180 req/15m) and form endpoints (`/api/contact`, `/api/newsletter`) strictly (12 req/15m).
5. **Secure Image Uploads**:
   - Inspects actual binary magic bytes (`PNG`, `JPEG`, `WEBP`), enforces `< 2 MB`, generates random UUID filenames, and confines writes via canonical `path.resolve` checks.
6. **Audit Logging**:
   - Admin actions (`AUTH_SESSION_CHECK`, `UPDATE_SITE_SETTINGS`, `CREATE_PROJECT`, `DELETE_PROJECT`, `PUBLISH_BLOG_POST`, `UPDATE_ENQUIRY_STATUS`, `UPLOAD_APPROVED_IMAGE`) log into `audit_logs` with hashed IP metadata.

### How to Test Security Before Launch

- **Unauthenticated Admin Access**: `curl -i https://your-domain.com/api/admin/overview` -> Must return `401 Unauthorized`.
- **Contact Form Validation & Spam Guard**: `curl -X POST https://your-domain.com/api/contact -H "Content-Type: application/json" -d '{"fullName":"Test"}'` -> Must return `400`. Submitting with `websiteUrl` filled -> Must return `400`.
- **Rate Limit Verification**: Send 13 rapid requests to `/api/newsletter` -> 13th must return `429 Too Many Requests`.
- **Header Inspection**: Check response headers with `curl -I https://your-domain.com/api/health` for `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
- **Bundle Secret Scan**: Confirm `dist/` contains zero `SQL_PASSWORD`, `SMTP_PASS`, or private keys.

---

## Google Search Console & Custom Domain Deployment

1. **Deploy Hosting**:
   - Point `vercel.json` or your Node/Cloud Run container (`npm run build && npm start`) to your custom domain (`https://shripalpanchiwala.com`) with HTTPS/TLS forced at the edge.
   - Set `APP_URL=https://shripalpanchiwala.com` and `NODE_ENV=production`.
2. **Google Search Console Verification**:
   - Add your domain property in [Google Search Console](https://search.google.com/search-console).
   - Either add the DNS TXT record provided by Google or paste the verification token into **Admin CMS -> Google SEO** (`gscVerification`), then click **Verify**.
3. **Submit Sitemap**:
   - Submit `https://your-domain.com/sitemap.xml` inside Google Search Console -> **Sitemaps**.
   - Confirm `https://your-domain.com/robots.txt` is reachable and lists `Allow: /` and `Disallow: /api/`.
4. **Structured Data Test**:
   - Inspect your live URLs in Google's [Rich Results Test](https://search.google.com/test/rich-results) to verify `Person`, `WebSite`, `ProfilePage`, `Article`, and `BreadcrumbList` schemas.

## Security rollout

- Use server-only secrets. For an unclaimed installation without ADMIN_PASSCODE, set ADMIN_INITIAL_PASSWORD to a unique random 16–128 character password, enter it in both setup fields over HTTPS, then remove the variable and redeploy. Existing password logins need no setup. Configure a separate persistent ADMIN_SESSION_SECRET with at least 32 random bytes. Changing it invalidates current sessions.
- Hosted PostgreSQL URLs require a valid server certificate and matching hostname. For private CAs, provide the trusted CA file through sslrootcert or NODE_EXTRA_CA_CERTS. The separate SQL_HOST configuration is intended for a trusted local socket or secure proxy.
- Before applying row-level security to existing databases, verify the backend role owns the tables or has explicit policies for the required operations. Review existing policies for unintended access. Run the ALTER TABLE block at the end of supabase/schema.sql as the table owner in a transaction. Verify public pages, forms and admin login after rollout. The runtime schema initializer skips existing databases.
- Deploy firestore.rules separately if Firestore is enabled. Contact and newsletter submissions use the server API. Direct public Firestore writes are denied.
