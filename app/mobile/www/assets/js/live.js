/**
 * Dedicated Live Page (`live.html`)
 * Displays passing time, minimal curve, Back button, and the currently loaded sound filename.
 */

import { initThemeControl } from './theme.js';
import { initLanguageSelector, t } from './i18n.js';
import { estimateServerClockOffsetMs, getLiveScheduleSnapshot } from './time-sync.js';
import { ChaosAudioEngine } from './audio-engine.js';

initThemeControl();
initLanguageSelector();

const audioEngine = new ChaosAudioEngine();
const waveBins = new Uint8Array(64);
const state = {
  sounds: [],
  clockOffsetMs: 0,
  lastLoadedLabel: '',
};

const liveTimeEl = document.getElementById('live-time');
const liveCurveEl = document.getElementById('live-curve');
const loadedFileEl = document.getElementById('live-loaded-file');
const unlockHintEl = document.getElementById('live-unlock-hint');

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
      for (const s of manifest.sounds || []) {
        merged.set(s.key || s.url, s);
      }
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
    // Optional file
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

function updateUnlockHint() {
  if (unlockHintEl) {
    unlockHintEl.classList.toggle('is-hidden', audioEngine.unlocked);
  }
}

function renderLoop() {
  const utcNowMs = Date.now() + state.clockOffsetMs;
  if (liveTimeEl) {
    liveTimeEl.textContent = new Date(utcNowMs).toISOString().slice(11, 19);
  }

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
  audioEngine.onUnlockChange = updateUnlockHint;
  audioEngine.init();
  updateUnlockHint();

  const [, offset] = await Promise.all([
    loadSoundPool(),
    estimateServerClockOffsetMs(),
  ]);
  state.clockOffsetMs = offset;
  if (state.sounds.length > 0) {
    audioEngine.preloadLocal(state.sounds);
  }

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    // Request fullscreen gently if invoked in an interactive context
    window.addEventListener(
      'pointerdown',
      () => {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      },
      { once: true, passive: true }
    );
  }

  window.requestAnimationFrame(renderLoop);
}

init();
