/**
 * Assemble complete static GitHub Pages output into `_site/`.
 * Combines `.source/site/`, `song/`, and freshly generated `sounds-manifest.json`.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateManifest } from './generate-manifest.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

const SITE_SRC = path.join(PROJECT_ROOT, '.source', 'site');
const SONG_SRC = path.join(PROJECT_ROOT, 'song');
const OUT_DIR = path.join(PROJECT_ROOT, '_site');

async function main() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.cp(SITE_SRC, OUT_DIR, { recursive: true });
  await fs.cp(SONG_SRC, path.join(OUT_DIR, 'song'), { recursive: true });
  const manifest = await generateManifest({
    songDir: SONG_SRC,
    outFile: path.join(OUT_DIR, 'sounds-manifest.json'),
  });
  console.log(`Built _site/ with ${manifest.count} sounds.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
