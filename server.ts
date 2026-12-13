import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { createApp, isKnownSpaPageRoute, UPLOAD_DIR } from './src/serverApp.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function isHtmlPageNavigation(req: Request): boolean {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const reqPath = req.path || '/';
  if (
    reqPath.startsWith('/api/') ||
    reqPath === '/api' ||
    reqPath.startsWith('/uploads/') ||
    reqPath.startsWith('/assets/') ||
    reqPath.startsWith('/src/') ||
    reqPath.startsWith('/@') ||
    reqPath.startsWith('/node_modules/')
  ) {
    return false;
  }
  const lastSegment = reqPath.split('/').pop() || '';
  if (lastSegment.includes('.')) return false;
  return true;
}

async function startServer() {
  const app = createApp();

  // Always serve uploaded case study & blog media reliably in both dev and production
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, { dotfiles: 'ignore', maxAge: '7d', etag: true })
  );

  if (!isProduction) {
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
        if (isHtmlPageNavigation(req)) {
          const known = await isKnownSpaPageRoute(req.path);
          if (!known) {
            res
              .status(404)
              .setHeader('Content-Type', 'text/html; charset=utf-8')
              .setHeader('X-Robots-Tag', 'noindex, nofollow');
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            const template = fs.readFileSync(
              path.resolve(process.cwd(), 'index.html'),
              'utf-8'
            );
            const html = await vite.transformIndexHtml(req.originalUrl, template);
            res.end(html);
            return;
          }
        }
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d', dotfiles: 'ignore' }));
    app.get('*', async (req: Request, res: Response) => {
      const known = await isKnownSpaPageRoute(req.path);
      if (!known) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      if (req.method === 'HEAD') {
        res.status(known ? 200 : 404).end();
        return;
      }
      res.status(known ? 200 : 404).sendFile(path.join(distDir, 'index.html'));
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
