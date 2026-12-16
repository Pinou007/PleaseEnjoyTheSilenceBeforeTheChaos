import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SONG_DIR = path.resolve(__dirname, '..', 'song');

const PAGES = [
  { url: 'https://www.myinstants.com/en/index/us/?page=1', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/index/us/?page=2', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/index/us/?page=3', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/index/us/?page=4', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/index/us/?page=5', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/categories/memes/?page=1', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/categories/memes/?page=2', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/categories/memes/?page=3', cat: 'memes' },
  { url: 'https://www.myinstants.com/en/categories/games/?page=1', cat: 'games' },
  { url: 'https://www.myinstants.com/en/categories/games/?page=2', cat: 'games' },
  { url: 'https://www.myinstants.com/en/categories/sound%20effects/?page=1', cat: 'loud' },
  { url: 'https://www.myinstants.com/en/categories/sound%20effects/?page=2', cat: 'loud' },
  { url: 'https://www.myinstants.com/en/search/?name=animal', cat: 'animals' },
  { url: 'https://www.myinstants.com/en/search/?name=cat', cat: 'animals' },
  { url: 'https://www.myinstants.com/en/search/?name=dog', cat: 'animals' },
  { url: 'https://www.myinstants.com/en/search/?name=goat', cat: 'animals' },
  { url: 'https://www.myinstants.com/en/search/?name=ambient', cat: 'ambient' },
  { url: 'https://www.myinstants.com/en/search/?name=white%20noise', cat: 'ambient' },
];

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

async function main() {
  await fs.mkdir(SONG_DIR, { recursive: true });
  const existing = new Set(await fs.readdir(SONG_DIR));
  const seenUrls = new Set();
  const candidates = [];

  for (const page of PAGES) {
    try {
      const res = await fetch(page.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      });
      if (!res.ok) continue;
      const html = await res.text();
      const regex = /play\('(\/media\/sounds\/[^']+\.mp3)'/g;
      let match;
      while ((match = regex.exec(html)) !== null) {
        const rel = match[1];
        if (seenUrls.has(rel)) continue;
        seenUrls.add(rel);
        const base = path.basename(rel, '.mp3');
        const slug = slugify(base);
        if (!slug) continue;
        const filename = `${page.cat}-${slug}.mp3`;
        if (!existing.has(filename)) {
          candidates.push({ url: `https://www.myinstants.com${rel}`, filename });
        }
      }
    } catch {
      // Skip failed page
    }
  }

  console.log(`Found ${candidates.length} new sound candidates. Downloading up to 220...`);
  const targets = candidates.slice(0, 220);
  let downloaded = 0;

  // Download in batches of 10
  for (let i = 0; i < targets.length; i += 10) {
    const batch = targets.slice(i, i + 10);
    await Promise.all(
      batch.map(async (item) => {
        try {
          const res = await fetch(item.url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
          });
          if (!res.ok) return;
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length < 2048 || buf.length > 1_500_000) return;
          await fs.writeFile(path.join(SONG_DIR, item.filename), buf);
          downloaded++;
        } catch {
          // Ignore individual download error
        }
      })
    );
  }

  const total = (await fs.readdir(SONG_DIR)).filter((f) => f.endsWith('.mp3')).length;
  console.log(`Downloaded ${downloaded} new sounds. Total sounds in song/: ${total}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
