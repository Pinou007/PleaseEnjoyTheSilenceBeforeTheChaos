/**
 * Dedicated Live Page (`live.html`)
 * - Centered minimal curve + loaded filename.
 * - Topbar pictos: Back (hidden in native apps), Share, Volume (0%–100% click popover),
 *   Fullscreen toggle, and Full-Page Settings (inside desktop/mobile app).
 */

import { initThemeControl, getStoredThemePreference, updateThemeButtonLabel } from './theme.js';
import { initLanguageSelector, applyLanguage, t } from './i18n.js';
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
  session: localStorage.getItem('chaos_session') || new URLSearchParams(window.location.search).get('session') || 'all',
  channel: localStorage.getItem('chaos_channel') || new URLSearchParams(window.location.search).get('channel') || 'slow',
};

const isNativeApp = Boolean(
  window.chaosCompanion?.isDesktopApp ||
    (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
);

const liveTopbar = document.getElementById('live-topbar');
const liveCenter = document.getElementById('live-center');
const backBtn = document.getElementById('live-back-btn');
const fsBtn = document.getElementById('live-fs-btn');
const shareBtn = document.getElementById('live-share-btn');
const settingsBtn = document.getElementById('app-settings-btn');
const settingsView = document.getElementById('app-settings-view');
const settingsBackBtn = document.getElementById('app-settings-back');

const optLogin = document.getElementById('opt-login');
const optBg = document.getElementById('opt-bg');
const optAudio = document.getElementById('opt-audio');
const appLangSelect = document.getElementById('app-lang-select');

const liveCurveEl = document.getElementById('live-curve');
const loadedFileEl = document.getElementById('live-loaded-file');
const unlockHintEl = document.getElementById('live-unlock-hint');

const volumeWrap = document.getElementById('volume-wrap');
const volumeBtn = document.getElementById('volume-btn');
const volumeRange = document.getElementById('volume-range');
const volumeValEl = document.getElementById('volume-value');

if (isNativeApp && backBtn) {
  backBtn.classList.add('is-hidden');
}

function updateFullscreenIcon() {
  if (!fsBtn) return;
  const isFs = Boolean(document.fullscreenElement);
  const enterIcon = fsBtn.querySelector('[data-fs-icon="enter"]');
  const exitIcon = fsBtn.querySelector('[data-fs-icon="exit"]');
  enterIcon?.classList.toggle('is-hidden', isFs);
  exitIcon?.classList.toggle('is-hidden', !isFs);
  fsBtn.setAttribute('aria-label', isFs ? t('btnFullscreenExit') : t('btnFullscreenEnter'));
}

function openSettingsPage() {
  liveTopbar?.classList.add('is-hidden');
  liveCenter?.classList.add('is-hidden');
  settingsView?.classList.remove('is-hidden');
}

function closeSettingsPage() {
  settingsView?.classList.add('is-hidden');
  liveTopbar?.classList.remove('is-hidden');
  liveCenter?.classList.remove('is-hidden');
}

async function initFullPageSettings() {
  if (!settingsBtn || !settingsView) return;
  settingsBtn.classList.remove('is-hidden');

  const isDesktop = Boolean(window.chaosCompanion?.isDesktopApp);
  for (const row of settingsView.querySelectorAll('[data-desktop-only]')) {
    row.classList.toggle('is-hidden', !isDesktop);
  }

  const loadIntoUI = async () => {
    if (appLangSelect) appLangSelect.value = document.documentElement.lang || 'en';
    if (isDesktop && window.chaosCompanion?.getSettings) {
      const s = await window.chaosCompanion.getSettings();
      if (optLogin) optLogin.checked = Boolean(s.startAtLogin);
      if (optBg) optBg.checked = Boolean(s.startInBackground);
      if (optAudio) optAudio.checked = Boolean(s.backgroundAudioEnabled);
    }
  };

  const saveFromUI = async () => {
    if (!isDesktop || !window.chaosCompanion?.updateSettings) return;
    await window.chaosCompanion.updateSettings({
      startAtLogin: Boolean(optLogin?.checked),
      startInBackground: Boolean(optBg?.checked),
      backgroundAudioEnabled: Boolean(optAudio?.checked),
      volume: audioEngine.volume,
      lang: document.documentElement.lang || 'en',
    });
  };

  settingsBtn.addEventListener('click', async () => {
    await loadIntoUI();
    openSettingsPage();
  });

  settingsBackBtn?.addEventListener('click', closeSettingsPage);

  optLogin?.addEventListener('change', saveFromUI);
  optBg?.addEventListener('change', saveFromUI);
  optAudio?.addEventListener('change', saveFromUI);
  appLangSelect?.addEventListener('change', async (e) => {
    applyLanguage(e.target.value);
    updateThemeButtonLabel(getStoredThemePreference());
    updateFullscreenIcon();
    await saveFromUI();
  });

  // Sync detected OS/browser language to Electron tray on initial boot
  await saveFromUI();

  window.chaosCompanion?.onOpenSettings?.(async () => {
    await loadIntoUI();
    openSettingsPage();
  });

  window.chaosCompanion?.onVolumeChange?.((val) => {
    audioEngine.setVolume(val);
    syncVolumeUI();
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
    // Fallback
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

function syncVolumeUI() {
  const pct = Math.round(audioEngine.volume * 100);
  if (volumeRange) volumeRange.value = String(pct);
  if (volumeValEl) volumeValEl.textContent = `${pct}%`;
}

function updateUnlockHint() {
  if (unlockHintEl) {
    unlockHintEl.classList.toggle('is-hidden', audioEngine.unlocked || isNativeApp);
  }
}

function checkAudioScheduleTick() {
  const utcNowMs = Date.now() + state.clockOffsetMs;
  let isChaos = false;
  if (state.sounds.length > 0) {
    const snap = getLiveScheduleSnapshot(utcNowMs, state.sounds, {
      category: state.session,
      channel: state.channel,
    });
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
  return { utcNowMs, isChaos };
}

function startBackgroundAudioTicker() {
  try {
    const workerCode = 'setInterval(() => postMessage(1), 150);';
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));
    worker.onmessage = () => checkAudioScheduleTick();
  } catch {
    window.setInterval(() => checkAudioScheduleTick(), 200);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      audioEngine.unlock();
      checkAudioScheduleTick();
    }
  });
}

function renderLoop() {
  const { utcNowMs, isChaos } = checkAudioScheduleTick();
  drawCurve(isChaos, utcNowMs);
  const sessionSelect = document.getElementById('session-select');
  const channelSelect = document.getElementById('channel-select');
  if (sessionSelect) {
    sessionSelect.value = state.session;
    sessionSelect.addEventListener('change', () => {
      state.session = sessionSelect.value;
      localStorage.setItem('chaos_session', state.session);
      state.lastLoadedLabel = '';
    });
  }
  if (channelSelect) {
    channelSelect.value = state.channel;
    channelSelect.addEventListener('change', () => {
      state.channel = channelSelect.value;
      localStorage.setItem('chaos_channel', state.channel);
      state.lastLoadedLabel = '';
    });
  }

  const liveStreamWrap = document.getElementById('live-stream-wrap');
  const liveStreamBtn = document.getElementById('live-stream-btn');
  liveStreamBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    liveStreamWrap?.classList.toggle('is-open');
  });
  document.addEventListener('click', (e) => {
    if (liveStreamWrap && !liveStreamWrap.contains(e.target)) {
      liveStreamWrap.classList.remove('is-open');
    }
  });

  startBackgroundAudioTicker();
  window.requestAnimationFrame(renderLoop);

  if (isNativeApp) {
    fetch('https://api.github.com/repos/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((rel) => {
        const latest = String(rel?.tag_name || '').replace(/^v/, '');
        if (latest && latest !== '1.6.0') {
          const banner = document.getElementById('update-banner');
          const link = document.getElementById('update-banner-link');
          if (banner && link) {
            link.href = rel.html_url || 'https://github.com/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest';
            banner.classList.remove('is-hidden');
          }
        }
      })
      .catch(() => {});
  }
}

async function init() {
  if (window.chaosCompanion?.getSettings) {
    try {
      const s = await window.chaosCompanion.getSettings();
      if (s && typeof s.volume === 'number') audioEngine.setVolume(s.volume);
    } catch {
      // Ignore bridge error
    }
  }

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
    const next = audioEngine.setVolume(Number(e.target.value) / 100);
    syncVolumeUI();
    window.chaosCompanion?.updateSettings?.({ volume: next });
  });

  shareBtn?.addEventListener('click', async () => {
    const shareUrl = 'https://please-enjoy-the-silence-before-the-chaos.pinou007.fr/';
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Please enjoy the silence before the chaos',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback
      }
    }
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
  });

  fsBtn?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreenIcon);
  updateFullscreenIcon();

  await initFullPageSettings();

  audioEngine.onUnlockChange = updateUnlockHint;
  audioEngine.onChaosStrike = triggerShake;
  audioEngine.init();
  updateUnlockHint();

  const [, offset] = await Promise.all([loadSoundPool(), estimateServerClockOffsetMs()]);
  state.clockOffsetMs = offset;
  if (state.sounds.length > 0) {
    audioEngine.preloadLocal(state.sounds);
  }

  const sessionSelect = document.getElementById('session-select');
  const channelSelect = document.getElementById('channel-select');
  if (sessionSelect) {
    sessionSelect.value = state.session;
    sessionSelect.addEventListener('change', () => {
      state.session = sessionSelect.value;
      localStorage.setItem('chaos_session', state.session);
      state.lastLoadedLabel = '';
    });
  }
  if (channelSelect) {
    channelSelect.value = state.channel;
    channelSelect.addEventListener('change', () => {
      state.channel = channelSelect.value;
      localStorage.setItem('chaos_channel', state.channel);
      state.lastLoadedLabel = '';
    });
  }

  const liveStreamWrap = document.getElementById('live-stream-wrap');
  const liveStreamBtn = document.getElementById('live-stream-btn');
  liveStreamBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    liveStreamWrap?.classList.toggle('is-open');
  });
  document.addEventListener('click', (e) => {
    if (liveStreamWrap && !liveStreamWrap.contains(e.target)) {
      liveStreamWrap.classList.remove('is-open');
    }
  });

  startBackgroundAudioTicker();
  window.requestAnimationFrame(renderLoop);

  if (isNativeApp) {
    fetch('https://api.github.com/repos/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((rel) => {
        const latest = String(rel?.tag_name || '').replace(/^v/, '');
        if (latest && latest !== '1.6.0') {
          const banner = document.getElementById('update-banner');
          const link = document.getElementById('update-banner-link');
          if (banner && link) {
            link.href = rel.html_url || 'https://github.com/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest';
            banner.classList.remove('is-hidden');
          }
        }
      })
      .catch(() => {});
  }
}

init();
