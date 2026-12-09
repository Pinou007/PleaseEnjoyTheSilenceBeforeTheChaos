/**
 * Zero-dependency SVG and PNG icon generator for PWA & Electron app.
 * Generates minimalist, sober monochrome-plus-crimson icons.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const ICONS_DIR = path.join(PROJECT_ROOT, '.source', 'site', 'assets', 'icons');

const SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Silence Before Chaos">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0d12"/>
      <stop offset="100%" stop-color="#171b26"/>
    </linearGradient>
    <linearGradient id="pulse" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e5e7eb"/>
      <stop offset="50%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#e5e7eb"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <rect x="24" y="24" width="464" height="464" rx="92" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2"/>
  <path d="M84 256 L176 256 L208 214 L236 312 L264 136 L292 368 L320 220 L344 256 L428 256" fill="none" stroke="url(#pulse)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="264" cy="136" r="10" fill="#ef4444"/>
</svg>
`;

/**
 * Compute CRC32 for PNG chunk generation.
 */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

/**
 * Render an anti-aliased minimal waveform PNG icon at any square resolution.
 * @param {number} size
 * @returns {Buffer}
 */
function renderPngIcon(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.22;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      // Rounded square mask
      const dx = Math.max(0, Math.abs(x + 0.5 - cx) - (size / 2 - radius));
      const dy = Math.max(0, Math.abs(y + 0.5 - cy) - (size / 2 - radius));
      const dist = Math.hypot(dx, dy);
      if (dist > radius) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
        continue;
      }

      // Subtle diagonal dark gradient
      const t = (x + y) / (2 * size);
      let r = Math.round(11 + t * 12);
      let g = Math.round(13 + t * 14);
      let b = Math.round(18 + t * 20);
      let a = 255;

      // Normalized coordinates [0, 1]
      const nx = x / size;
      const ny = y / size;

      // Silence-to-chaos waveform glyph
      const inBand = nx >= 0.16 && nx <= 0.84;
      if (inBand) {
        let waveY = 0.5;
        let isSpike = false;
        if (nx >= 0.36 && nx <= 0.64) {
          isSpike = true;
          const p = (nx - 0.36) / 0.28; // 0..1
          waveY = 0.5 - Math.sin(p * Math.PI * 5) * Math.sin(p * Math.PI) * 0.26;
        }
        const thickness = size * 0.022;
        const dWave = Math.abs(ny - waveY) * size;
        if (dWave <= thickness) {
          if (isSpike) {
            r = 239;
            g = 68;
            b = 68;
          } else {
            r = 229;
            g = 231;
            b = 235;
          }
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });
  await fs.writeFile(path.join(ICONS_DIR, 'icon.svg'), SVG_ICON, 'utf8');
  for (const size of [192, 512]) {
    await fs.writeFile(path.join(ICONS_DIR, `icon-${size}.png`), renderPngIcon(size));
  }
  await fs.writeFile(path.join(ICONS_DIR, 'apple-touch-icon.png'), renderPngIcon(180));
  console.log('Generated SVG and PNG icons in', ICONS_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
