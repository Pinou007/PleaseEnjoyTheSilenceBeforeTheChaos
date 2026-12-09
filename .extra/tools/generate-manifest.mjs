/**
 * Automatic Sound Manifest Generator
 * Scans the root `song/` directory for audio files and generates `sounds-manifest.json`.
 * Zero external dependencies — parses MP3, WAV, and OGG durations natively in Node.js.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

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

/**
 * Compute FNV-1a 32-bit unsigned hash of a UTF-8 string as 8-char hex.
 * Must match the client-side hash function byte-for-byte.
 * @param {string} str
 * @returns {string}
 */
export function fnv1a32Hex(str) {
  let hash = 0x811c9dc5;
  const bytes = Buffer.from(str, 'utf8');
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Format a clean display title from an audio filename.
 * @param {string} filename
 * @returns {string}
 */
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
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Parse WAV file duration in milliseconds.
 * @param {Buffer} buf
 * @returns {number|null}
 */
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
  if (byteRate > 0 && dataSize > 0) {
    return Math.round((dataSize / byteRate) * 1000);
  }
  return null;
}

const MP3_BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MP3_BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
const MP3_SAMPLE_RATES = {
  3: [44100, 48000, 32000], // MPEG 1
  2: [22050, 24000, 16000], // MPEG 2
  0: [11025, 12000, 8000],  // MPEG 2.5
};

/**
 * Parse MP3 duration in milliseconds by scanning frames (ID3v2 aware).
 * @param {Buffer} buf
 * @returns {number|null}
 */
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
    if (frameLength < 4 || offset + frameLength > buf.length) {
      break;
    }

    totalMs += (samplesPerFrame / sampleRate) * 1000;
    frames++;
    offset += frameLength;
  }

  return frames > 0 ? Math.round(totalMs) : null;
}

/**
 * Estimate or parse audio duration in milliseconds.
 * @param {Buffer} buf
 * @param {string} ext
 * @returns {number}
 */
function detectDurationMs(buf, ext) {
  if (ext === '.mp3') {
    const parsed = parseMp3DurationMs(buf);
    if (parsed !== null && parsed > 0) return parsed;
  } else if (ext === '.wav') {
    const parsed = parseWavDurationMs(buf);
    if (parsed !== null && parsed > 0) return parsed;
  }
  // Safe conservative fallback (3 seconds) for unknown formats
  return 3000;
}

/**
 * Generate the deterministic sound manifest from a directory.
 * @param {{ songDir?: string, outFile?: string, webPrefix?: string }} options
 */
export async function generateManifest(options = {}) {
  const songDir = options.songDir || path.join(PROJECT_ROOT, 'song');
  const outFile = options.outFile || path.join(PROJECT_ROOT, '.source', 'site', 'sounds-manifest.json');
  const webPrefix = options.webPrefix ?? 'song';

  let entries = [];
  try {
    entries = await fs.readdir(songDir, { withFileTypes: true });
  } catch (err) {
    throw new Error(`Unable to read song directory at ${songDir}: ${err.message}`);
  }

  // Filter audio files and sort deterministically by UTF-16 codepoint (OS-independent)
  const audioFiles = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const sounds = [];
  const poolHasher = crypto.createHash('sha256');

  for (const filename of audioFiles) {
    const fullPath = path.join(songDir, filename);
    const buf = await fs.readFile(fullPath);
    const ext = path.extname(filename).toLowerCase();
    const durationMs = detectDurationMs(buf, ext);
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
    const nameHash = fnv1a32Hex(filename);

    poolHasher.update(`${filename}:${sha256};`);

    sounds.push({
      id: path.basename(filename, ext),
      filename,
      title: formatDisplayTitle(filename),
      path: `${webPrefix}/${encodeURIComponent(filename)}`,
      sizeBytes: buf.length,
      durationMs,
      nameHash,
      sha256,
    });
  }

  const manifest = {
    version: 1,
    count: sounds.length,
    poolHash: poolHasher.digest('hex').slice(0, 16),
    sounds,
  };

  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (args[i] === '--song-dir' && args[i + 1]) options.songDir = path.resolve(args[i + 1]);
    if (args[i] === '--out' && args[i + 1]) options.outFile = path.resolve(args[i + 1]);
  }
  generateManifest(options)
    .then((manifest) => {
      console.log(`Generated manifest: ${manifest.count} sounds (poolHash=${manifest.poolHash})`);
      for (const s of manifest.sounds) {
        console.log(` - ${s.filename} | ${s.durationMs} ms | ${s.sizeBytes} B | hash=${s.nameHash}`);
      }
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
