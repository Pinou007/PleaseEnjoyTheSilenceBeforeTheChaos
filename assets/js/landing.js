/**
 * Landing Page & Instant Fullscreen Live Controller (`index.html`)
 * - Clicking Start enters browser Fullscreen immediately, unlocks audio synchronously,
 *   pushes `live.html` to browser history, and renders the live clock + curve + loaded filename.
 */

import './ui-shell.js';
import { t } from './i18n.js';
import { estimateServerClockOffsetMs, getLiveScheduleSnapshot } from './time-sync.js';
import { ChaosAudioEngine } from './audio-engine.js';

const connectBtn = document.getElementById('connect-btn');
const previewClock = document.getElementById('preview-clock');
const liveStage = document.getElementById('live-stage');
const liveTimeEl = document.getElementById('live-time');
const liveCurveEl = document.getElementById('live-curve');
const loadedFileEl = document.getElementById('live-loaded-file');
const liveBackBtn = document.getElementById('live-back-btn');

const audioEngine = new ChaosAudioEngine();
const waveBins = new Uint8Array(64);

const state = {
  sounds: [],
  clockOffsetMs: 0,
  isLive: false,
  lastLoadedLabel: '',
};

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

function renderLoop() {
  const utcNowMs = Date.now() + state.clockOffsetMs;
  const clockStr = new Date(utcNowMs).toISOString().slice(11, 19);

  if (previewClock) previewClock.textContent = clockStr;

  if (state.isLive && liveStage) {
    if (liveTimeEl) liveTimeEl.textContent = clockStr;

    let isChaos = false;
    if (state.sounds.length > 0) {
      const snap = getLiveScheduleSnapshot(utcNowMs, state.sounds);
      isChaos = Boolean(snap.activeEvent);

      if (snap.activeEvent) {
        const label = `Load: ${snap.activeEvent.sound.key || snap.activeEvent.sound.url}`;
        if (state.lastLoadedLabel !== label) {
          state.lastLoadedLabel = label;
          if (loadedFileEl) loadedFileEl.textContent = label;
        }
        audioEngine.triggerEvent(snap.activeEvent, utcNowMs);
      } else if (!state.lastLoadedLabel && loadedFileEl) {
        loadedFileEl.textContent = t('liveWaitingFile');
      }
    }

    liveStage.classList.toggle('is-chaos', isChaos);
    drawCurve(isChaos, utcNowMs);
  }

  window.requestAnimationFrame(renderLoop);
}

function enterFullscreenLive() {
  audioEngine.init();
  audioEngine.tryUnlock();
  if (state.sounds.length > 0) audioEngine.preloadLocal(state.sounds);

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }

  connectBtn?.classList.add('is-connecting');
  window.setTimeout(() => {
    connectBtn?.classList.remove('is-connecting');
    state.isLive = true;
    if (liveStage) liveStage.classList.remove('is-hidden');
    if (window.location.pathname !== '/live.html') {
      window.history.pushState({ live: true }, '', 'live.html');
    }
  }, 150);
}

function exitLive() {
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  window.location.href = '/';
}

async function init() {
  connectBtn?.addEventListener('click', enterFullscreenLive);
  liveBackBtn?.addEventListener('click', exitLive);
  window.addEventListener('popstate', () => {
    if (state.isLive) exitLive();
  });

  const [, offset] = await Promise.all([loadSoundPool(), estimateServerClockOffsetMs()]);
  state.clockOffsetMs = offset;
  window.requestAnimationFrame(renderLoop);
}

init();
