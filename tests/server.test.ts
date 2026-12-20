import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/serverApp.ts';
import { renderRouteMetaHtml } from '../src/lib/ssrMeta.ts';
import type { Request } from 'express';

let server: http.Server;
let baseUrl: string;

before(async () => {
  const app = createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Could not determine test server address');
  }
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

describe('Shri Design server controls', () => {
  it('returns healthy status and traceable X-Request-Id header', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const reqId = res.headers.get('x-request-id');
    assert.ok(reqId && reqId.length >= 8, 'Expected X-Request-Id header');
    const body = (await res.json()) as { status?: string };
    assert.equal(body.status, 'ok');
  });

  it('returns safe JSON 404 with requestId for unknown API endpoints', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`, {
      headers: { 'X-Request-Id': 'test-req-123456' },
    });
    assert.equal(res.status, 404);
    const body = (await res.json()) as { error?: string; requestId?: string };
    assert.equal(body.error, 'API endpoint not found.');
    assert.equal(body.requestId, 'test-req-123456');
  });

  it('rejects unauthenticated and forged-token access to protected owner/admin routes (B05)', async () => {
    const protectedRoutes: Array<{ method: string; path: string }> = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/admin/overview' },
      { method: 'PUT', path: '/api/admin/settings' },
      { method: 'GET', path: '/api/upwork/status' },
      { method: 'POST', path: '/api/upwork/sync' },
      { method: 'POST', path: '/api/upwork/disconnect' },
    ];
    for (const route of protectedRoutes) {
      const unauth = await fetch(`${baseUrl}${route.path}`, { method: route.method });
      assert.equal(unauth.status, 401, `Expected 401 on unauth ${route.method} ${route.path}`);

      const forged = await fetch(`${baseUrl}${route.path}`, {
        method: route.method,
        headers: { Authorization: 'Bearer invalid.forged.token' },
      });
      assert.equal(forged.status, 401, `Expected 401 on forged token ${route.method} ${route.path}`);
    }
  });

  it('rejects malformed, honeypot, and oversized inputs before side effects (P03)', async () => {
    const badContact = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', message: 'hi' }),
    });
    assert.equal(badContact.status, 400);

    const oversizedContact = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Valid Name',
        email: 'valid@example.com',
        subject: 'Boundary test',
        message: 'A'.repeat(3500),
        consentAccepted: true,
      }),
    });
    assert.equal(oversizedContact.status, 400);

    const honeypotContact = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Bot User',
        email: 'bot@example.com',
        subject: 'Spam check',
        message: 'Testing honeypot rejection properly.',
        consentAccepted: true,
        websiteUrl: 'https://spam.example',
      }),
    });
    assert.equal(honeypotContact.status, 400);

    const badNewsletter = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad' }),
    });
    assert.equal(badNewsletter.status, 400);
  });

  it('rejects Upwork OAuth callbacks with invalid state safely (HTTP 400)', async () => {
    for (const callbackPath of ['/auth/callback', '/auth/callback/']) {
      const res = await fetch(`${baseUrl}${callbackPath}?code=test&state=invalid`);
      assert.equal(res.status, 400);
      const html = await res.text();
      assert.ok(html.includes('OAUTH_AUTH_ERROR'));
    }
  });

  it('serves expected security headers from helmet middleware (B18)', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
    assert.equal(res.headers.get('x-powered-by'), null);
    const csp = res.headers.get('content-security-policy') || '';
    assert.ok(csp.includes("object-src 'none'"), 'CSP should block object embeds');
    assert.ok(csp.includes("base-uri 'self'"), 'CSP should restrict base-uri');
    assert.ok(csp.includes('frame-ancestors'), 'CSP should declare frame-ancestors');
    assert.equal(res.headers.get('access-control-allow-origin'), null);

    const vercelConfig = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8')
    ) as {
      headers?: Array<{ headers?: Array<{ key: string; value: string }> }>;
      rewrites?: Array<{ source: string; destination: string }>;
    };
    const headerKeys = new Set(
      (vercelConfig.headers?.[0]?.headers || []).map((h) => h.key.toLowerCase())
    );
    assert.ok(headerKeys.has('content-security-policy'), 'vercel.json must set CSP');
    assert.ok(headerKeys.has('x-frame-options'), 'vercel.json must set X-Frame-Options');
    assert.ok(headerKeys.has('strict-transport-security'), 'vercel.json must set HSTS');
    assert.ok(
      !(vercelConfig.rewrites || []).some((r) => r.source === '/robots.txt'),
      'robots.txt should be served statically rather than rewritten to /api/index'
    );

    const robots = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
    assert.match(robots, /User-agent:\s*\*/i);
    assert.match(robots, /Sitemap:\s*https:\/\/shri-panchiwala\.vercel\.app\/sitemap\.xml/i);
  });

  it('enforces secret hygiene and Firestore policy guardrails (P08, B05)', () => {
    const gitignore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf-8');
    assert.match(gitignore, /\.env\*/);
    assert.match(gitignore, /\*\.pem/);
    assert.match(gitignore, /\*\.key/);

    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf-8');
    assert.match(rules, /email_verified\s*==\s*true/);
    assert.match(rules, /hasOnly\(\['fullName'/);
    assert.match(rules, /allow read, update, delete:\s*if isOwner\(\);/);

    assert.ok(fs.existsSync(path.resolve(process.cwd(), 'bun.lock')), 'Lockfile must exist (P09)');
  });

  it('preserves backward-compatible schema keys and unique constraints (P10)', () => {
    const sql = fs.readFileSync(path.resolve(process.cwd(), 'supabase/schema.sql'), 'utf-8');
    assert.match(sql, /CREATE TABLE IF NOT EXISTS users/);
    assert.match(sql, /uid TEXT NOT NULL UNIQUE/);
    assert.match(sql, /slug TEXT NOT NULL UNIQUE/);
    assert.match(sql, /email TEXT NOT NULL UNIQUE/);
    const schemaTs = fs.readFileSync(path.resolve(process.cwd(), 'src/db/schema.ts'), 'utf-8');
    assert.match(schemaTs, /primaryKey\(\)/);
    assert.match(schemaTs, /\.unique\(\)/);
  });

  it('renders semantic non-JS fallback content with H1, copy, CTA, contact, links, and image alt', async () => {
    const template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    const mockReq = {
      path: '/',
      protocol: 'https',
      headers: { host: 'shri-panchiwala.vercel.app' },
    } as unknown as Request;
    const html = await renderRouteMetaHtml(template, mockReq, true);

    assert.match(html, /<h1\b[^>]*>[\s\S]*?<\/h1>/i);
    assert.match(html, /href="\/contact"/i);
    assert.match(html, /href="mailto:/i);
    assert.match(html, /href="\/work"/i);
    assert.match(html, /<img\b[^>]*alt="[^"]{5,}"/i);
    assert.match(html, /name="keywords"[^>]*Naapbooks/i);
  });

  it('keeps serverless auth middleware free of firebase-admin/jwks-rsa ESM crashes', () => {
    const authSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/middleware/auth.ts'),
      'utf-8'
    );
    assert.doesNotMatch(authSource, /from\s+['"]firebase-admin/);
    assert.doesNotMatch(authSource, /firebase-admin\.ts/);
    assert.match(authSource, /verifyFirebaseJwtWithPublicCerts/);
  });

  it('protects admin analytics endpoints and validates collect payloads', async () => {
    const unauthSummary = await fetch(`${baseUrl}/api/admin/analytics/summary`);
    assert.equal(unauthSummary.status, 401);

    const unauthPrune = await fetch(`${baseUrl}/api/admin/analytics/prune`, {
      method: 'DELETE',
    });
    assert.equal(unauthPrune.status, 401);

    const badCollect = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'invalid', path: '' }),
    });
    assert.equal(badCollect.status, 400);
  });
});
