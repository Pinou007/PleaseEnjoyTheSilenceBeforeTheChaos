/**
 * Zero-dependency icon generator for Web, Windows (.ico), Electron, and Android.
 * Generates high-contrast white-background rounded-square PNG & ICO icons
 * with a crisp dark broken waveform and vivid crimson center spike.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ICONS_DIR = path.join(PROJECT_ROOT, 'assets', 'icons');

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

function renderPngIcon(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const radius = size * 0.22;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = Math.max(0, Math.abs(x + 0.5 - cx) - (size / 2 - radius));
      const dy = Math.max(0, Math.abs(y + 0.5 - cx) - (size / 2 - radius));
      const dist = Math.hypot(dx, dy);
      if (dist > radius) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
        continue;
      }

      // Crisp clean white background with subtle dark border
      let r = 250;
      let g = 250;
      let b = 250;
      const a = 255;

      if (dist > radius - Math.max(1.5, size * 0.02)) {
        r = 212;
        g = 212;
        b = 216;
      }

      const nx = x / size;
      const ny = y / size;
      const inGap = nx > 0.45 && nx < 0.55;
      if (nx >= 0.12 && nx <= 0.88 && !inGap) {
        let waveY = 0.5;
        let isSpike = false;
        if (nx >= 0.34 && nx <= 0.66) {
          isSpike = true;
          const p = (nx - 0.34) / 0.32;
          waveY = 0.5 - Math.sin(p * Math.PI * 5) * Math.sin(p * Math.PI) * 0.28;
        }
        const thickness = Math.max(1.5, size * 0.032);
        if (Math.abs(ny - waveY) * size <= thickness) {
          if (isSpike) {
            r = 220;
            g = 38;
            b = 38;
          } else {
            r = 24;
            g = 24;
            b = 27;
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
  ihdr[8] = 8;
  ihdr[9] = 6;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildIcoFromPngs(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);

  const dirSize = entries.length * 16;
  let offset = 6 + dirSize;
  const dirBuffers = [];
  const dataBuffers = [];

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(16);
    dir[0] = size >= 256 ? 0 : size;
    dir[1] = size >= 256 ? 0 : size;
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirBuffers.push(dir);
    dataBuffers.push(png);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirBuffers, ...dataBuffers]);
}

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });
  for (const size of [192, 512]) {
    await fs.writeFile(path.join(ICONS_DIR, `icon-${size}.png`), renderPngIcon(size));
  }
  await fs.writeFile(path.join(ICONS_DIR, 'apple-touch-icon.png'), renderPngIcon(180));

  const ico = buildIcoFromPngs([
    { size: 48, png: renderPngIcon(48) },
    { size: 256, png: renderPngIcon(256) },
  ]);
  await fs.writeFile(path.join(ICONS_DIR, 'icon.ico'), ico);
  console.log('Generated white-background PNG and ICO icons in', ICONS_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
