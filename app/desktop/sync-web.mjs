import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const DEST = path.join(__dirname, 'web');

async function main() {
  await fs.rm(DEST, { recursive: true, force: true });
  await fs.mkdir(DEST, { recursive: true });
  for (const file of ['index.html', 'live.html', 'download.html', 'privacy.html', 'report.html', '404.html', 'sounds.json', 'sounds-urls.txt', 'ads.json']) {
    await fs.copyFile(path.join(ROOT, file), path.join(DEST, file));
  }
  await fs.cp(path.join(ROOT, 'assets'), path.join(DEST, 'assets'), { recursive: true });
  await fs.cp(path.join(ROOT, 'song'), path.join(DEST, 'song'), { recursive: true });
  console.log('Synced web assets into app/desktop/web');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
