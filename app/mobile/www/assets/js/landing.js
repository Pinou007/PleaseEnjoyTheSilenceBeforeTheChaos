/**
 * Landing Page & Instant Fullscreen Live Controller (`index.html`)
 */

import './ui-shell.js';
import { t } from './i18n.js';
import { estimateServerClockOffsetMs, getLiveScheduleSnapshot } from './time-sync.js';
import { ChaosAudioEngine } from './audio-engine.js';
import { initAdSlots } from './ads.js';

const connectBtn = document.getElementById('connect-btn');
const navStartBtn = document.getElementById('nav-start-btn');
const confirmDialog = document.getElementById('start-confirm-dialog');
const confirmCheckbox = document.getElementById('confirm-checkbox');
const confirmAcceptBtn = document.getElementById('confirm-accept-btn');
const confirmCancelBtn = document.getElementById('confirm-cancel-btn');

const liveStage = document.getElementById('live-stage');
const liveCurveEl = document.getElementById('live-curve');
const loadedFileEl = document.getElementById('live-loaded-file');
const liveBackBtn = document.getElementById('live-back-btn');
const liveFsBtn = document.getElementById('live-fs-btn');

const volumeWrap = document.getElementById('volume-wrap');
const volumeBtn = document.getElementById('volume-btn');
const volumeRange = document.getElementById('volume-range');
const volumeValEl = document.getElementById('volume-value');

const audioEngine = new ChaosAudioEngine();
const waveBins = new Uint8Array(64);

const state = {
  sounds: [],
  clockOffsetMs: 0,
  isLive: false,
  lastLoadedLabel: '',
  adsInitialized: false,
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

function triggerShake() {
  if (!liveStage) return;
  liveStage.classList.remove('is-shaking');
  void liveStage.offsetWidth;
  liveStage.classList.add('is-shaking');
  window.setTimeout(() => liveStage.classList.remove('is-shaking'), 520);
}

function syncVolumeUI() {
  const pct = Math.round(audioEngine.volume * 100);
  if (volumeRange) volumeRange.value = String(pct);
  if (volumeValEl) volumeValEl.textContent = `${pct}%`;
}

function updateFullscreenBtnLabel() {
  if (!liveFsBtn) return;
  const label = liveFsBtn.querySelector('[data-fs-label]');
  if (label) {
    label.textContent = document.fullscreenElement ? t('btnFullscreenExit') : t('btnFullscreenEnter');
  }
}

function renderLoop() {
  const utcNowMs = Date.now() + state.clockOffsetMs;

  if (state.isLive && liveStage) {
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

function openStartConfirm() {
  if (confirmCheckbox) confirmCheckbox.checked = false;
  if (confirmAcceptBtn) confirmAcceptBtn.disabled = true;
  if (confirmDialog && typeof confirmDialog.showModal === 'function') {
    confirmDialog.showModal();
  }
}

function startConfirmedLive() {
  if (confirmCheckbox && !confirmCheckbox.checked) return;
  try {
    window.localStorage.setItem('chaos_consent_accepted', '1');
  } catch {
    // Ignore storage restriction
  }
  confirmDialog?.close();

  audioEngine.onChaosStrike = triggerShake;
  audioEngine.init();
  audioEngine.tryUnlock();
  if (state.sounds.length > 0) audioEngine.preloadLocal(state.sounds);

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }

  state.isLive = true;
  if (liveStage) {
    liveStage.classList.remove('is-hidden');
    if (!state.adsInitialized) {
      state.adsInitialized = true;
      initAdSlots(liveStage);
    }
  }
  updateFullscreenBtnLabel();
  if (window.location.pathname !== '/live.html') {
    window.history.pushState({ live: true }, '', 'live.html');
  }
}

function exitLive() {
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  window.location.href = '/';
}

async function init() {
  syncVolumeUI();

  volumeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    volumeWrap?.classList.toggle('is-open');
  });

  document.addEventListener('click', (e) => {
    if (volumeWrap && !volumeWrap.contains(e.target)) {
      volumeWrap.classList.remove('is-open');
    }
  });

  volumeRange?.addEventListener('input', (e) => {
    audioEngine.setVolume(Number(e.target.value) / 100);
    syncVolumeUI();
  });

  connectBtn?.addEventListener('click', () => {
    connectBtn.classList.add('is-connecting');
    window.setTimeout(() => {
      connectBtn.classList.remove('is-connecting');
      openStartConfirm();
    }, 120);
  });

  navStartBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    openStartConfirm();
  });

  confirmCheckbox?.addEventListener('change', () => {
    if (confirmAcceptBtn) confirmAcceptBtn.disabled = !confirmCheckbox.checked;
  });

  confirmAcceptBtn?.addEventListener('click', startConfirmedLive);
  confirmCancelBtn?.addEventListener('click', () => confirmDialog?.close());

  liveBackBtn?.addEventListener('click', exitLive);
  liveFsBtn?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreenBtnLabel);

  window.addEventListener('popstate', () => {
    if (state.isLive) exitLive();
  });

  const [, offset] = await Promise.all([loadSoundPool(), estimateServerClockOffsetMs()]);
  state.clockOffsetMs = offset;

  if (new URLSearchParams(window.location.search).get('start') === '1') {
    openStartConfirm();
  }

  window.requestAnimationFrame(renderLoop);
}

init();
