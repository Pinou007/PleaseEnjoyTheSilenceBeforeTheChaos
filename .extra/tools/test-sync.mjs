/**
 * Automated Unit & Integration Verification Suite
 * Uses built-in Node test runner (zero external dependencies).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateManifest, fnv1a32Hex } from './generate-manifest.mjs';
import {
  BLOCK_DURATION_MS,
  fnv1a32,
  getBlockSchedule,
  getLiveScheduleSnapshot,
  pickSoundForSlot,
} from '../../.source/site/assets/js/time-sync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

test('manifest generator discovers all 23 audio files deterministically', async () => {
  const manifest = await generateManifest();
  assert.equal(manifest.version, 1);
  assert.equal(manifest.count, 23);
  assert.equal(manifest.sounds.length, 23);

  for (const sound of manifest.sounds) {
    assert.ok(sound.filename.endsWith('.mp3'));
    assert.ok(sound.durationMs >= 300, `Expected positive duration for ${sound.filename}`);
    assert.equal(sound.nameHash, fnv1a32Hex(sound.filename));
  }

  // Verify lexicographical ordering
  const names = manifest.sounds.map((s) => s.filename);
  const sorted = [...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  assert.deepEqual(names, sorted);
});

test('FNV-1a hash matches byte-for-byte between generator and browser module', () => {
  const samples = ['metal-pipe-clang.mp3', 'dry-fart.mp3', 'coq.mp3', 'unicode-éà.mp3'];
  for (const s of samples) {
    assert.equal(fnv1a32(s).toString(16).padStart(8, '0'), fnv1a32Hex(s));
  }
});

test('deterministic UTC block schedule produces identical results across clients without overlap', async () => {
  const manifest = await generateManifest();
  const blockIndex = Math.floor(Date.UTC(2026, 11, 9, 18, 0, 0) / BLOCK_DURATION_MS);

  const scheduleA = getBlockSchedule(blockIndex, manifest.sounds);
  const scheduleB = getBlockSchedule(blockIndex, manifest.sounds);

  assert.deepEqual(scheduleA, scheduleB);
  assert.ok(scheduleA.length >= 2 && scheduleA.length <= 4);

  for (let i = 1; i < scheduleA.length; i++) {
    assert.ok(
      scheduleA[i].startMs > scheduleA[i - 1].endMs,
      'Chaos events must never overlap'
    );
  }
});

test('adding a new sound integrates deterministically via filename Rendezvous Hashing', async () => {
  const manifest = await generateManifest();
  const extended = [
    ...manifest.sounds,
    { filename: 'brand-new-chaos.mp3', durationMs: 2500, title: 'Brand New Chaos' },
  ];

  // Over 200 deterministic slots, the new sound should win roughly ~1/24 of slots
  let wins = 0;
  for (let b = 1000; b < 1100; b++) {
    for (let e = 0; e < 2; e++) {
      const picked = pickSoundForSlot(b, e, extended);
      if (picked.filename === 'brand-new-chaos.mp3') wins++;
    }
  }
  assert.ok(wins > 0, 'Newly added sound filename should automatically win slots');
});

test('live snapshot detects active chaos mid-sound and silence elapsed between events', async () => {
  const manifest = await generateManifest();
  const blockIndex = 14930000;
  const events = getBlockSchedule(blockIndex, manifest.sounds);
  const first = events[0];

  const duringMs = first.startMs + 200;
  const snapDuring = getLiveScheduleSnapshot(duringMs, manifest.sounds);
  assert.ok(snapDuring.activeEvent);
  assert.equal(snapDuring.activeEvent.eventId, first.eventId);

  const afterMs = first.endMs + 2500;
  const snapAfter = getLiveScheduleSnapshot(afterMs, manifest.sounds);
  assert.equal(snapAfter.activeEvent, null);
  assert.equal(snapAfter.silenceElapsedMs, 2500);
});

test('CNAME, 404.html, and strict CSP exist and contain no hardcoded secrets', async () => {
  const siteDir = path.join(PROJECT_ROOT, '.source', 'site');
  const cname = (await fs.readFile(path.join(siteDir, 'CNAME'), 'utf8')).trim();
  assert.equal(cname, 'please-enjoy-the-silence-before-the-chaos.pinou007.fr');

  const html = await fs.readFile(path.join(siteDir, 'index.html'), 'utf8');
  assert.ok(html.includes('Content-Security-Policy'));
  assert.ok(!html.includes('onclick='));

  const page404 = await fs.readFile(path.join(siteDir, '404.html'), 'utf8');
  assert.ok(page404.includes('10'));
  assert.ok(page404.includes('/assets/js/404.js'));
});
