/**
 * Automated Unit & Integration Verification Suite
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateManifest, fnv1a32Hex, parseSoundUrlsText } from './generate-manifest.mjs';
import {
  BLOCK_DURATION_MS,
  fnv1a32,
  getBlockSchedule,
  getLiveScheduleSnapshot,
  pickSoundForSlot,
} from '../assets/js/time-sync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('manifest generator discovers 32+ audio files deterministically', async () => {
  const manifest = await generateManifest();
  assert.equal(manifest.version, 1);
  assert.ok(manifest.count >= 32);
  for (const s of manifest.sounds) {
    assert.ok(s.durationMs >= 300);
    assert.equal(s.nameHash, fnv1a32Hex(s.key));
  }
});

test('parseSoundUrlsText handles URLs and custom titles safely', () => {
  const parsed = parseSoundUrlsText(`
    # comment
    https://example.com/boom.mp3
    Vine Boom | https://example.com/vine.ogg
    javascript:alert(1)
  `);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].url, 'https://example.com/boom.mp3');
  assert.equal(parsed[1].title, 'Vine Boom');
});

test('FNV-1a matches between Node manifest tool and browser engine', () => {
  for (const sample of ['metal-pipe-clang.mp3', 'https://example.com/a.mp3']) {
    assert.equal(fnv1a32(sample).toString(16).padStart(8, '0'), fnv1a32Hex(sample));
  }
});

test('UTC minute schedule is deterministic and never overlaps', async () => {
  const manifest = await generateManifest();
  const blockIndex = Math.floor(Date.UTC(2026, 11, 9, 18, 30, 0) / BLOCK_DURATION_MS);

  const a = getBlockSchedule(blockIndex, manifest.sounds);
  const b = getBlockSchedule(blockIndex, manifest.sounds);
  assert.deepEqual(a, b);
  assert.equal(a.length, 2);

  for (let i = 1; i < a.length; i++) {
    assert.ok(a[i].startMs - a[i - 1].startMs >= 90_000);
    assert.ok(a[i].startMs > a[i - 1].endMs);
  }
});

test('never schedules the same sound twice in a row across blocks', async () => {
  const manifest = await generateManifest();
  let previousKey = null;
  for (let b = 5900000; b < 5900200; b++) {
    const events = getBlockSchedule(b, manifest.sounds, previousKey);
    for (const ev of events) {
      const key = ev.sound.key || ev.sound.url;
      assert.notEqual(key, previousKey);
      previousKey = key;
    }
  }
});

test('new sound key integrates via Rendezvous Hashing automatically', async () => {
  const manifest = await generateManifest();
  const pool = [...manifest.sounds, { key: 'https://cdn.example/new.mp3', durationMs: 2500 }];
  let hits = 0;
  for (let b = 2000; b < 2100; b++) {
    for (let e = 0; e < 3; e++) {
      if (pickSoundForSlot(b, e, pool).key === 'https://cdn.example/new.mp3') hits++;
    }
  }
  assert.ok(hits > 0);
});

test('root files CNAME, index.html, download.html, privacy.html, and 404.html are valid', async () => {
  const cname = (await fs.readFile(path.join(PROJECT_ROOT, 'CNAME'), 'utf8')).trim();
  assert.equal(cname, 'please-enjoy-the-silence-before-the-chaos.pinou007.fr');

  for (const page of ['index.html', 'live.html', 'download.html', 'privacy.html', 'report.html', '404.html']) {
    const content = await fs.readFile(path.join(PROJECT_ROOT, page), 'utf8');
    assert.ok(content.includes('Content-Security-Policy'), `${page} missing CSP`);
    assert.ok(!content.includes('style='), `${page} should not have inline styles`);
    assert.ok(!content.includes('onclick='), `${page} should not have inline onclick`);
  }

  const page404 = await fs.readFile(path.join(PROJECT_ROOT, '404.html'), 'utf8');
  assert.ok(page404.includes('http-equiv="refresh" content="10;url=/"'));
  assert.ok(!page404.includes('Redirecting'), '404.html must not display countdown text');
});

test('live snapshot captures active chaos mid-sound', async () => {
  const manifest = await generateManifest();
  const blockIndex = 5900000;
  const prevPrev = getBlockSchedule(blockIndex - 2, manifest.sounds, null);
  const prevLast = prevPrev.at(-1)?.sound.key || null;
  const prev = getBlockSchedule(blockIndex - 1, manifest.sounds, prevLast);
  const currExcluded = prev.at(-1)?.sound.key || null;
  const events = getBlockSchedule(blockIndex, manifest.sounds, currExcluded);
  const ev = events[0];
  const snap = getLiveScheduleSnapshot(ev.startMs + 150, manifest.sounds);
  assert.equal(snap.activeEvent?.eventId, ev.eventId);
});
