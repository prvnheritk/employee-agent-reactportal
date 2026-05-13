/**
 * Production static-file server for Heroku / Node hosts.
 *
 * - Serves the Vite build output (`dist/`) with sensible cache headers.
 * - SPA fallback: any unknown route returns `index.html` so React Router can
 *   handle deep-links.
 * - Adds gzip compression and a tiny `/healthz` endpoint for platform probes.
 *
 * For Salesforce Experience Cloud or any other static host (S3 + CloudFront,
 * GitHub Pages, etc.) you don't need this file — just upload `dist/`.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const port = process.env.PORT ? Number(process.env.PORT) : 8080;

const app = express();

app.disable('x-powered-by');
app.use(compression());

app.get('/healthz', (_req, res) => res.status(200).send('ok'));

app.use(
  express.static(distDir, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[reactapp] serving ${distDir} on :${port}`);
});
