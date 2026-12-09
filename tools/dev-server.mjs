/**
 * Local Static Server mirroring GitHub Pages root deployment.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateManifest } from './generate-manifest.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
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

const BLOCKED_PREFIXES = ['/.git', '/.agent', '/.sauvegard', '/app/', '/tools/', '/docs/'];

export function resolveSafePath(urlPath) {
  const clean = decodeURIComponent((urlPath || '/').split('?')[0]);
  if (BLOCKED_PREFIXES.some((p) => clean.startsWith(p))) return null;
  const rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '');
  const target = path.resolve(PROJECT_ROOT, rel);
  if (target !== PROJECT_ROOT && !target.startsWith(PROJECT_ROOT + path.sep)) return null;
  return target;
}

async function start() {
  await generateManifest();

  const port = Number(process.env.PORT || 4174);
  const server = http.createServer((req, res) => {
    const target = resolveSafePath(req.url);
    if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      const notFound = path.join(PROJECT_ROOT, '404.html');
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
      'Cache-Control': 'no-store',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(target).pipe(res);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Preview server listening at http://127.0.0.1:${port}/`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  start().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
