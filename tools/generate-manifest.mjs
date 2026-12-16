/**
 * Automatic Sound Manifest Generator
 * Combines local audio files from `song/` and external URLs from `sounds-urls.txt`
 * into `sounds.json` at the repository root.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const SUPPORTED_EXTENSIONS = new Set([
  '.mp3',
  '.wav',
  '.ogg',
  '.opus',
  '.m4a',
  '.aac',
  '.flac',
  '.webm',
]);

export function fnv1a32Hex(str) {
  let hash = 0x811c9dc5;
  const bytes = Buffer.from(str, 'utf8');
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function formatDisplayTitle(filename) {
  const base = path.basename(filename, path.extname(filename));
  const cleaned = base
    .replace(/[_-][A-Za-z0-9]{6,8}$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return base;
  return cleaned
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function parseWavDurationMs(buf) {
  if (buf.length < 44) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    return null;
  }
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ' && offset + 20 <= buf.length) {
      byteRate = buf.readUInt32LE(offset + 16);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return byteRate > 0 && dataSize > 0 ? Math.round((dataSize / byteRate) * 1000) : null;
}

const MP3_BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MP3_BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
const MP3_SAMPLE_RATES = {
  3: [44100, 48000, 32000],
  2: [22050, 24000, 16000],
  0: [11025, 12000, 8000],
};

function parseMp3DurationMs(buf) {
  let offset = 0;
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    const size =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    offset = 10 + size;
  }

  let totalMs = 0;
  let frames = 0;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset++;
      continue;
    }
    const header = buf.readUInt32BE(offset);
    const versionBits = (header >> 19) & 0x3;
    const layerBits = (header >> 17) & 0x3;
    const bitrateIdx = (header >> 12) & 0xf;
    const sampleRateIdx = (header >> 10) & 0x3;
    const paddingBit = (header >> 9) & 0x1;

    if (versionBits === 1 || layerBits !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset++;
      continue;
    }
    const sampleRate = MP3_SAMPLE_RATES[versionBits]?.[sampleRateIdx];
    const bitrateKbps = versionBits === 3 ? MP3_BITRATES_V1_L3[bitrateIdx] : MP3_BITRATES_V2_L3[bitrateIdx];
    if (!sampleRate || !bitrateKbps) {
      offset++;
      continue;
    }
    const samplesPerFrame = versionBits === 3 ? 1152 : 576;
    const frameLength = Math.floor(((samplesPerFrame / 8) * (bitrateKbps * 1000)) / sampleRate) + paddingBit;
    if (frameLength < 4 || offset + frameLength > buf.length) break;

    totalMs += (samplesPerFrame / sampleRate) * 1000;
    frames++;
    offset += frameLength;
  }
  return frames > 0 ? Math.round(totalMs) : null;
}

function detectDurationMs(buf, ext) {
  if (ext === '.mp3') {
    const parsed = parseMp3DurationMs(buf);
    if (parsed !== null && parsed > 0) return Math.max(400, parsed);
  } else if (ext === '.wav') {
    const parsed = parseWavDurationMs(buf);
    if (parsed !== null && parsed > 0) return Math.max(400, parsed);
  }
  return 3000;
}

/**
 * Parse `sounds-urls.txt` lines (`URL` or `Title | URL`).
 * Only accepts valid https:// or http:// URLs.
 */
export function parseSoundUrlsText(text) {
  const entries = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    let title = '';
    let urlStr = line;
    if (line.includes('|')) {
      const parts = line.split('|');
      title = parts[0].trim();
      urlStr = parts.slice(1).join('|').trim();
    }
    try {
      const parsed = new URL(urlStr);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      const urlFilename = path.basename(parsed.pathname) || parsed.hostname;
      entries.push({
        key: parsed.toString(),
        title: title || formatDisplayTitle(urlFilename),
        url: parsed.toString(),
      });
    } catch {
      // Ignore malformed lines safely
    }
  }
  return entries;
}

export async function generateManifest(options = {}) {
  const songDir = options.songDir || path.join(PROJECT_ROOT, 'song');
  const urlsFile = options.urlsFile || path.join(PROJECT_ROOT, 'sounds-urls.txt');
  const outFile = options.outFile || path.join(PROJECT_ROOT, 'sounds.json');

  const sounds = [];
  const poolHasher = crypto.createHash('sha256');

  let dirEntries = [];
  try {
    dirEntries = await fs.readdir(songDir, { withFileTypes: true });
  } catch {
    dirEntries = [];
  }

  const audioFiles = dirEntries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  for (const filename of audioFiles) {
    const fullPath = path.join(songDir, filename);
    const buf = await fs.readFile(fullPath);
    const ext = path.extname(filename).toLowerCase();
    const durationMs = detectDurationMs(buf, ext);
    const nameHash = fnv1a32Hex(filename);
    const lower = filename.toLowerCase();
    let category = 'memes';
    if (lower.startsWith('animals-')) category = 'animals';
    else if (lower.startsWith('games-')) category = 'games';
    else if (lower.startsWith('loud-') || lower.includes('scream') || lower.includes('horn') || lower.includes('pipe') || lower.includes('boom')) category = 'loud';
    else if (lower.startsWith('ambient-') || lower.includes('noise') || lower.includes('rain') || lower.includes('wind')) category = 'ambient';

    poolHasher.update(`local:${filename};`);
    sounds.push({
      id: path.basename(filename, ext),
      key: filename,
      title: formatDisplayTitle(filename),
      url: `song/${encodeURIComponent(filename)}`,
      durationMs,
      nameHash,
      category,
      source: 'local',
    });
  }

  try {
    const urlsText = await fs.readFile(urlsFile, 'utf8');
    const externalEntries = parseSoundUrlsText(urlsText).sort((a, b) =>
      a.key < b.key ? -1 : a.key > b.key ? 1 : 0
    );
    for (const item of externalEntries) {
      const nameHash = fnv1a32Hex(item.key);
      poolHasher.update(`remote:${item.key};`);
      sounds.push({
        id: nameHash,
        key: item.key,
        title: item.title,
        url: item.url,
        durationMs: 3500,
        nameHash,
        source: 'url',
      });
    }
  } catch {
    // sounds-urls.txt optional
  }

  const manifest = {
    version: 1,
    count: sounds.length,
    poolHash: poolHasher.digest('hex').slice(0, 16),
    sounds,
  };

  await fs.writeFile(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  generateManifest()
    .then((m) => console.log(`Generated sounds.json with ${m.count} entries (poolHash=${m.poolHash})`))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
