/**
 * Main Application Entrypoint
 * Connects live UTC schedule, audio engine, ambient background, sound arsenal UI,
 * bilingual EN/FR switcher, PWA install prompt, and GDPR privacy dialog.
 */

import { applyTranslations, getInitialLanguage, saveLanguage, t } from './i18n.js';
import { estimateServerClockOffsetMs, getLiveScheduleSnapshot } from './time-sync.js';
import { BackgroundEngine } from './background-engine.js';
import { ChaosAudioEngine } from './audio-engine.js';

const state = {
  lang: getInitialLanguage(),
  sounds: [],
  clockOffsetMs: 0,
  filterQuery: '',
  activeSoundFilename: null,
  lastChaosTitle: null,
  deferredInstallPrompt: null,
};

const bgEngine = new BackgroundEngine();
const audioEngine = new ChaosAudioEngine();

const els = {
  statusPill: document.getElementById('status-pill'),
  statusText: document.getElementById('status-text'),
  utcClock: document.getElementById('utc-clock'),
  silenceElapsed: document.getElementById('silence-elapsed'),
  poolSize: document.getElementById('pool-size'),
  lastChaos: document.getElementById('last-chaos'),
  bgTheme: document.getElementById('bg-theme'),
  waveformLabel: document.getElementById('waveform-label'),
  waveformCanvas: document.getElementById('waveform-canvas'),
  soundGrid: document.getElementById('sound-grid'),
  soundSearch: document.getElementById('sound-search'),
  langEnBtn: document.getElementById('lang-en'),
  langFrBtn: document.getElementById('lang-fr'),
  pwaInstallBtn: document.getElementById('pwa-install-btn'),
  privacyOpenBtn: document.getElementById('privacy-open-btn'),
  privacyDialog: document.getElementById('privacy-dialog'),
  privacyCloseBtn: document.getElementById('privacy-close-btn'),
};

const freqBins = new Uint8Array(64);

function formatDurationMs(ms) {
  return `${(ms / 1000).toFixed(2)}s`;
}

function formatClock(ms) {
  const d = new Date(ms);
  return d.toISOString().slice(11, 19) + ' UTC';
}

function formatElapsed(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateLanguageUI() {
  applyTranslations(state.lang);
  els.langEnBtn.setAttribute('aria-pressed', String(state.lang === 'en'));
  els.langFrBtn.setAttribute('aria-pressed', String(state.lang === 'fr'));
  if (els.poolSize) {
    els.poolSize.textContent = t(state.lang, 'valueSoundsCount', {
      count: state.sounds.length,
    });
  }
  if (!state.lastChaosTitle && els.lastChaos) {
    els.lastChaos.textContent = t(state.lang, 'valueNoneYet');
  }
  renderSoundGrid();
}

function renderSoundGrid() {
  if (!els.soundGrid) return;
  const query = state.filterQuery.trim().toLowerCase();
  const filtered = state.sounds.filter(
    (s) =>
      s.title.toLowerCase().includes(query) ||
      s.filename.toLowerCase().includes(query)
  );

  els.soundGrid.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = t(state.lang, 'soundsEmpty');
    els.soundGrid.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const sound of filtered) {
    const isPlaying = sound.filename === state.activeSoundFilename;
    const card = document.createElement('article');
    card.className = isPlaying ? 'sound-card is-playing' : 'sound-card';
    card.dataset.filename = sound.filename;

    const top = document.createElement('div');
    top.className = 'sound-card-top';

    const title = document.createElement('h3');
    title.className = 'sound-title';
    title.textContent = sound.title;

    const badge = document.createElement('span');
    badge.className = 'sound-badge';
    badge.textContent = isPlaying
      ? t(state.lang, 'badgePlaying')
      : t(state.lang, 'badgeReady');

    top.append(title, badge);

    const meta = document.createElement('div');
    meta.className = 'sound-meta';

    const filenameSpan = document.createElement('span');
    filenameSpan.className = 'sound-filename';
    filenameSpan.title = sound.filename;
    filenameSpan.textContent = sound.filename;

    const durationSpan = document.createElement('span');
    durationSpan.textContent = `${formatDurationMs(sound.durationMs)} • #${sound.nameHash}`;

    meta.append(filenameSpan, durationSpan);
    card.append(top, meta);
    fragment.appendChild(card);
  }

  els.soundGrid.appendChild(fragment);
}

function updateActiveCardHighlight(nextFilename) {
  if (state.activeSoundFilename === nextFilename) return;
  state.activeSoundFilename = nextFilename;
  for (const card of els.soundGrid.querySelectorAll('.sound-card')) {
    const isPlaying = card.dataset.filename === nextFilename;
    card.classList.toggle('is-playing', isPlaying);
    const badge = card.querySelector('.sound-badge');
    if (badge) {
      badge.textContent = isPlaying
        ? t(state.lang, 'badgePlaying')
        : t(state.lang, 'badgeReady');
    }
  }
}

function drawWaveform(isChaos) {
  const canvas = els.waveformCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  audioEngine.sampleFrequencyData(freqBins);

  const barCount = 48;
  const gap = 4;
  const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);

  for (let i = 0; i < barCount; i++) {
    const val = freqBins[i] || 0;
    const norm = val / 255;
    const barHeight = Math.max(2, norm * (height * 0.78));
    const x = i * (barWidth + gap);
    const y = (height - barHeight) / 2;

    ctx.fillStyle = isChaos
      ? `rgba(239, 68, 68, ${0.45 + norm * 0.55})`
      : 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(x, y, barWidth, barHeight);
  }
  ctx.restore();
}

function updateStatusPill(isChaos) {
  if (!els.statusPill || !els.statusText) return;
  els.statusPill.classList.toggle('is-chaos', isChaos);
  els.statusPill.classList.toggle('is-pending', !isChaos && !audioEngine.unlocked);

  if (isChaos) {
    els.statusText.textContent = t(state.lang, 'statusChaos');
  } else if (!audioEngine.unlocked) {
    els.statusText.textContent = t(state.lang, 'statusWaitingInteraction');
  } else {
    els.statusText.textContent = t(state.lang, 'statusLive');
  }
}

function tick() {
  const utcNowMs = Date.now() + state.clockOffsetMs;
  if (els.utcClock) {
    els.utcClock.textContent = formatClock(utcNowMs);
  }

  if (state.sounds.length > 0) {
    const snapshot = getLiveScheduleSnapshot(utcNowMs, state.sounds);
    const isChaos = Boolean(snapshot.activeEvent);

    const themeName = bgEngine.update(utcNowMs, isChaos);
    if (els.bgTheme) {
      els.bgTheme.textContent = isChaos ? `${themeName} • CHAOS` : themeName;
    }

    if (els.silenceElapsed) {
      els.silenceElapsed.textContent = isChaos
        ? '00:00'
        : formatElapsed(snapshot.silenceElapsedMs);
    }

    if (els.waveformLabel) {
      els.waveformLabel.textContent = isChaos
        ? `${t(state.lang, 'waveformChaos')}: ${snapshot.activeEvent.sound.title}`
        : t(state.lang, 'waveformSilence');
    }

    if (snapshot.activeEvent) {
      state.lastChaosTitle = snapshot.activeEvent.sound.title;
      if (els.lastChaos) els.lastChaos.textContent = state.lastChaosTitle;
      updateActiveCardHighlight(snapshot.activeEvent.sound.filename);
      audioEngine.triggerEvent(snapshot.activeEvent, utcNowMs);
    } else {
      updateActiveCardHighlight(null);
      if (snapshot.lastEvent && !state.lastChaosTitle) {
        state.lastChaosTitle = snapshot.lastEvent.sound.title;
        if (els.lastChaos) els.lastChaos.textContent = state.lastChaosTitle;
      }
    }

    updateStatusPill(isChaos);
    drawWaveform(isChaos);
  } else {
    bgEngine.update(utcNowMs, false);
    updateStatusPill(false);
    drawWaveform(false);
  }

  window.requestAnimationFrame(tick);
}

function bindEvents() {
  els.langEnBtn?.addEventListener('click', () => {
    state.lang = 'en';
    saveLanguage('en');
    updateLanguageUI();
  });

  els.langFrBtn?.addEventListener('click', () => {
    state.lang = 'fr';
    saveLanguage('fr');
    updateLanguageUI();
  });

  els.soundSearch?.addEventListener('input', (e) => {
    state.filterQuery = e.target.value || '';
    renderSoundGrid();
  });

  els.privacyOpenBtn?.addEventListener('click', () => {
    els.privacyDialog?.showModal();
  });

  els.privacyCloseBtn?.addEventListener('click', () => {
    els.privacyDialog?.close();
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    if (els.pwaInstallBtn) els.pwaInstallBtn.hidden = false;
  });

  els.pwaInstallBtn?.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    els.pwaInstallBtn.hidden = true;
  });
}

async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('sw.js');
    } catch {
      // Service worker registration optional if unsupported
    }
  }
}

async function bootstrap() {
  bindEvents();
  updateLanguageUI();
  audioEngine.onUnlockChange = () => updateStatusPill(bgEngine.isChaos);
  audioEngine.init();
  registerServiceWorker();

  try {
    const [manifestRes, clockOffsetMs] = await Promise.all([
      fetch('sounds-manifest.json', { cache: 'no-cache' }),
      estimateServerClockOffsetMs(),
    ]);
    state.clockOffsetMs = clockOffsetMs;

    if (manifestRes.ok) {
      const manifest = await manifestRes.json();
      state.sounds = Array.isArray(manifest.sounds) ? manifest.sounds : [];
      updateLanguageUI();
      audioEngine.preloadAll(state.sounds);
    }
  } catch {
    // Graceful degradation if manifest unavailable
  }

  window.requestAnimationFrame(tick);
}

bootstrap();
