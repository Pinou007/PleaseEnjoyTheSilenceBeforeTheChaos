/**
 * Local Static Server mirroring GitHub Pages behavior + automatic song/ watching.
 * Serves `.source/site/` at `/` and root `song/` at `/song/`.
 * Returns `404.html` with HTTP 404 for unknown routes.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateManifest } from './generate-manifest.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const SITE_DIR = path.join(PROJECT_ROOT, '.source', 'site');
const SONG_DIR = path.join(PROJECT_ROOT, 'song');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/opus',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.webm': 'audio/webm',
};

export function resolveSafePath(urlPath) {
  const clean = decodeURIComponent((urlPath || '/').split('?')[0]);
  if (clean.startsWith('/song/')) {
    const rel = clean.slice('/song/'.length);
    const target = path.resolve(SONG_DIR, rel);
    if (!target.startsWith(SONG_DIR + path.sep)) return null;
    return target;
  }
  const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '');
  const target = path.resolve(SITE_DIR, rel);
  if (target !== SITE_DIR && !target.startsWith(SITE_DIR + path.sep)) return null;
  return target;
}

async function start() {
  await generateManifest();

  const port = Number(process.env.PORT || 4173);
  const server = http.createServer((req, res) => {
    const target = resolveSafePath(req.url);
    if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      const notFound = path.join(SITE_DIR, '404.html');
      res.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      });
      fs.createReadStream(notFound).pipe(res);
      return;
    }

    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(target).pipe(res);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Local preview server running at http://127.0.0.1:${port}/`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  start().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
