/**
 * Dedicated Live Page (`live.html`)
 * - Shows ONLY the minimal live curve + loaded sound filename (no UTC clock).
 * - Inside native desktop/mobile app wrappers, hides the Back button and enables Settings access.
 * - Supports intensity adjustment (20%–200%), screen shake, and phone vibration.
 */

import { initThemeControl, getStoredThemePreference, updateThemeButtonLabel } from './theme.js';
import { initLanguageSelector, t } from './i18n.js';
import { estimateServerClockOffsetMs, getLiveScheduleSnapshot } from './time-sync.js';
import { ChaosAudioEngine } from './audio-engine.js';

initLanguageSelector(() => updateThemeButtonLabel(getStoredThemePreference()));
initThemeControl();

const audioEngine = new ChaosAudioEngine();
const waveBins = new Uint8Array(64);
const state = {
  sounds: [],
  clockOffsetMs: 0,
  lastLoadedLabel: '',
};

const isNativeApp = Boolean(
  window.chaosCompanion?.isDesktopApp ||
    (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
);

const backBtn = document.getElementById('live-back-btn');
const settingsBtn = document.getElementById('app-settings-btn');
const liveCurveEl = document.getElementById('live-curve');
const loadedFileEl = document.getElementById('live-loaded-file');
const unlockHintEl = document.getElementById('live-unlock-hint');
const intensityInput = document.getElementById('intensity-range');
const intensityValEl = document.getElementById('intensity-value');

if (isNativeApp && backBtn) {
  backBtn.classList.add('is-hidden');
}

if (window.chaosCompanion?.isDesktopApp && settingsBtn) {
  settingsBtn.classList.remove('is-hidden');
  settingsBtn.addEventListener('click', () => {
    window.chaosCompanion.openSettings?.();
  });
}

function parseUrlsTxt(text) {
  const results = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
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
      results.push({
        key: parsed.toString(),
        title: title || parsed.pathname.split('/').pop() || parsed.hostname,
        url: parsed.toString(),
        durationMs: 3500,
        source: 'url',
      });
    } catch {
      // Skip invalid URL
    }
  }
  return results;
}

async function loadSoundPool() {
  const merged = new Map();
  try {
    const res = await fetch('sounds.json', { cache: 'no-cache' });
    if (res.ok) {
      const manifest = await res.json();
      for (const s of manifest.sounds || []) merged.set(s.key || s.url, s);
    }
  } catch {
    // Fallback to sounds-urls.txt
  }

  try {
    const res = await fetch('sounds-urls.txt', { cache: 'no-cache' });
    if (res.ok) {
      const txt = await res.text();
      for (const item of parseUrlsTxt(txt)) {
        if (!merged.has(item.key)) merged.set(item.key, item);
      }
    }
  } catch {
    // Optional
  }

  state.sounds = Array.from(merged.values()).sort((a, b) =>
    a.key < b.key ? -1 : a.key > b.key ? 1 : 0
  );
}

function drawCurve(isChaos, nowMs) {
  if (!liveCurveEl) return;
  const ctx = liveCurveEl.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = liveCurveEl.clientWidth;
  const height = liveCurveEl.clientHeight;
  if (width === 0 || height === 0) return;

  if (liveCurveEl.width !== width * dpr || liveCurveEl.height !== height * dpr) {
    liveCurveEl.width = width * dpr;
    liveCurveEl.height = height * dpr;
  }

  audioEngine.sampleWave(waveBins, isChaos, nowMs);

  const styles = getComputedStyle(document.documentElement);
  const strokeColor = styles
    .getPropertyValue(isChaos ? '--curve-chaos' : '--curve-idle')
    .trim();

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.lineWidth = isChaos ? 2.8 : 1.75;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = strokeColor || (isChaos ? '#ef4444' : '#71717a');

  const sliceWidth = width / (waveBins.length - 1);
  for (let i = 0; i < waveBins.length; i++) {
    const v = (waveBins[i] - 128) / 128;
    const x = i * sliceWidth;
    const y = height / 2 + v * (height * 0.42);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      const prevX = (i - 1) * sliceWidth;
      const prevV = (waveBins[i - 1] - 128) / 128;
      const prevY = height / 2 + prevV * (height * 0.42);
      ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2);
    }
  }
  ctx.lineTo(width, height / 2);
  ctx.stroke();
  ctx.restore();
}

function triggerShake() {
  document.body.classList.remove('is-shaking');
  void document.body.offsetWidth;
  document.body.classList.add('is-shaking');
  window.setTimeout(() => document.body.classList.remove('is-shaking'), 520);
}

function syncIntensityUI() {
  const pct = Math.round(audioEngine.intensity * 100);
  if (intensityInput) intensityInput.value = String(pct);
  if (intensityValEl) intensityValEl.textContent = `${pct}%`;
}

function updateUnlockHint() {
  if (unlockHintEl) {
    unlockHintEl.classList.toggle('is-hidden', audioEngine.unlocked || isNativeApp);
  }
}

function renderLoop() {
  const utcNowMs = Date.now() + state.clockOffsetMs;

  let isChaos = false;
  if (state.sounds.length > 0) {
    const snap = getLiveScheduleSnapshot(utcNowMs, state.sounds);
    isChaos = Boolean(snap.activeEvent);

    if (snap.activeEvent) {
      const fileLabel = `Load: ${snap.activeEvent.sound.key || snap.activeEvent.sound.url}`;
      if (state.lastLoadedLabel !== fileLabel) {
        state.lastLoadedLabel = fileLabel;
        if (loadedFileEl) loadedFileEl.textContent = fileLabel;
      }
      audioEngine.triggerEvent(snap.activeEvent, utcNowMs);
    } else if (!state.lastLoadedLabel && loadedFileEl) {
      loadedFileEl.textContent = t('liveWaitingFile');
    }
  }

  document.body.classList.toggle('is-chaos', isChaos);
  updateUnlockHint();
  drawCurve(isChaos, utcNowMs);
  window.requestAnimationFrame(renderLoop);
}

async function init() {
  if (window.chaosCompanion?.getSettings) {
    try {
      const s = await window.chaosCompanion.getSettings();
      if (s && typeof s.intensity === 'number') {
        audioEngine.setIntensity(s.intensity);
      }
    } catch {
      // Ignore bridge error
    }
    window.chaosCompanion.onIntensityChange?.((val) => {
      audioEngine.setIntensity(val);
      syncIntensityUI();
    });
  }

  syncIntensityUI();
  intensityInput?.addEventListener('input', (e) => {
    const next = audioEngine.setIntensity(Number(e.target.value) / 100);
    syncIntensityUI();
    window.chaosCompanion?.updateSettings?.({ intensity: next });
  });

  audioEngine.onUnlockChange = updateUnlockHint;
  audioEngine.onChaosStrike = triggerShake;
  audioEngine.init();
  updateUnlockHint();

  const [, offset] = await Promise.all([loadSoundPool(), estimateServerClockOffsetMs()]);
  state.clockOffsetMs = offset;
  if (state.sounds.length > 0) {
    audioEngine.preloadLocal(state.sounds);
  }

  window.requestAnimationFrame(renderLoop);
}

init();
