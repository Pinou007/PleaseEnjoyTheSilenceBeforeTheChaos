/**
 * Hybrid Unmutable Audio Engine with Intensity Control & Vibration
 *
 * - Supports adjustable sound intensity (0.2x to 2.0x boost) while staying unmutable.
 * - Triggers hardware mobile vibration (`navigator.vibrate`) + screen shake callback on chaos strikes.
 * - Pre-decodes same-origin `song/*.mp3` + falls back to HTMLAudioElement for external URLs.
 */

const INTENSITY_KEY = 'chaos_intensity';

function createSilentWavDataUri() {
  const sampleRate = 8000;
  const numSamples = 2000;
  const buf = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples, true);
  for (let i = 44; i < 44 + numSamples; i++) view.setUint8(i, 128);

  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `data:audio/wav;base64,${btoa(bin)}`;
}

export function getSavedIntensity() {
  try {
    const val = Number(window.localStorage.getItem(INTENSITY_KEY));
    if (Number.isFinite(val) && val >= 0.2 && val <= 2.0) return val;
  } catch {
    // Ignore storage error
  }
  return 1.0;
}

export class ChaosAudioEngine {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.gain = null;
    this.analyser = null;
    this.player = null;
    this.keepalive = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.playedIds = new Set();
    this.unlocked = false;
    this.isPlayingHtmlFallback = false;
    this.intensity = getSavedIntensity();
    this.onUnlockChange = null;
    this.onChaosStrike = null;
    this.silentWav = createSilentWavDataUri();
  }

  setIntensity(value) {
    const clamped = Math.min(2.0, Math.max(0.2, Number(value) || 1.0));
    this.intensity = clamped;
    try {
      window.localStorage.setItem(INTENSITY_KEY, String(clamped));
    } catch {
      // Ignore storage error
    }
    if (this.gain) {
      this.gain.gain.value = clamped;
    }
    if (this.player) {
      this.player.volume = Math.min(1.0, clamped);
    }
    return clamped;
  }

  init() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx && !this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -10;
      this.compressor.ratio.value = 8;

      this.gain = this.ctx.createGain();
      this.gain.gain.value = this.intensity;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;

      this.gain.connect(this.compressor);
      this.compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (!this.player) {
      this.player = new Audio(this.silentWav);
      this.player.volume = Math.min(1.0, this.intensity);
      this.player.muted = false;
      this.player.setAttribute('playsinline', '');
      this.player.addEventListener('ended', () => {
        this.isPlayingHtmlFallback = false;
      });
      this.player.addEventListener('pause', () => {
        if (this.isPlayingHtmlFallback) this.player.play().catch(() => {});
      });
      this.player.addEventListener('volumechange', () => {
        if (this.player.muted) this.player.muted = false;
        if (this.player.volume < 0.2) this.player.volume = Math.min(1.0, this.intensity);
      });
    }

    if (!this.keepalive) {
      this.keepalive = new Audio(this.silentWav);
      this.keepalive.loop = true;
      this.keepalive.volume = 1.0;
      this.keepalive.muted = false;
      this.keepalive.setAttribute('playsinline', '');
      this.keepalive.addEventListener('pause', () => {
        if (this.unlocked) this.keepalive.play().catch(() => {});
      });
      this.keepalive.addEventListener('volumechange', () => {
        if (this.keepalive.muted) this.keepalive.muted = false;
        if (this.keepalive.volume < 1.0) this.keepalive.volume = 1.0;
      });
    }

    this.#lockMediaSession();
    this.tryUnlock();
    this.#attachUnlockListeners();
    this.#startGuard();
  }

  async tryUnlock() {
    try {
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.keepalive && this.keepalive.paused) {
        await this.keepalive.play().catch(() => {});
      }
      const running = !this.ctx || this.ctx.state === 'running';
      if (running !== this.unlocked) {
        this.unlocked = running;
        if (typeof this.onUnlockChange === 'function') {
          this.onUnlockChange(this.unlocked);
        }
      }
      return running;
    } catch {
      return false;
    }
  }

  #attachUnlockListeners() {
    const unlock = () => {
      if (this.player && this.player.paused && !this.isPlayingHtmlFallback) {
        this.player.play().then(() => this.player.pause()).catch(() => {});
      }
      this.tryUnlock();
    };
    for (const evt of ['pointerdown', 'keydown', 'touchstart', 'mousedown']) {
      window.addEventListener(evt, unlock, { passive: true, capture: true });
    }
  }

  #lockMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Please enjoy the silence before the chaos',
        artist: 'Live Stream',
      });
      navigator.mediaSession.setActionHandler('pause', () => {});
      navigator.mediaSession.setActionHandler('stop', () => {});
    } catch {
      // Ignore unsupported MediaSession actions
    }
  }

  #startGuard() {
    if (this._guardStarted) return;
    this._guardStarted = true;
    window.setInterval(() => {
      if (this.gain && this.gain.gain.value !== this.intensity) {
        this.gain.gain.value = this.intensity;
      }
      if (this.ctx && this.ctx.state === 'running' && !this.unlocked) {
        this.unlocked = true;
        if (typeof this.onUnlockChange === 'function') this.onUnlockChange(true);
      }
      if (this.keepalive) {
        if (this.keepalive.muted) this.keepalive.muted = false;
        if (this.keepalive.volume < 1) this.keepalive.volume = 1.0;
        if (this.unlocked && this.keepalive.paused) {
          this.keepalive.play().catch(() => {});
        }
      }
    }, 500);
  }

  #triggerPhysicalFeedback() {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([120, 40, 200, 40, 240]);
      } catch {
        // Ignore blocked vibration
      }
    }
    if (typeof this.onChaosStrike === 'function') {
      this.onChaosStrike();
    }
  }

  async preloadLocal(sounds) {
    if (!this.ctx) return;
    const queue = sounds.filter((s) => s.source !== 'url');
    const workers = Array.from({ length: 4 }, async () => {
      while (queue.length > 0) {
        const s = queue.shift();
        if (s) await this.ensureDecoded(s).catch(() => {});
      }
    });
    await Promise.allSettled(workers);
  }

  async ensureDecoded(sound) {
    if (!this.ctx) return null;
    if (this.buffers.has(sound.key)) return this.buffers.get(sound.key);
    if (this.loading.has(sound.key)) return this.loading.get(sound.key);

    const p = (async () => {
      const res = await fetch(sound.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arr = await res.arrayBuffer();
      const decoded = await this.ctx.decodeAudioData(arr);
      this.buffers.set(sound.key, decoded);
      return decoded;
    })();

    this.loading.set(sound.key, p);
    try {
      return await p;
    } finally {
      this.loading.delete(sound.key);
    }
  }

  async triggerEvent(event, utcNowMs) {
    if (!event || this.playedIds.has(event.eventId)) return;
    this.playedIds.add(event.eventId);
    if (this.playedIds.size > 200) {
      const oldest = this.playedIds.values().next().value;
      this.playedIds.delete(oldest);
    }

    const ready = await this.tryUnlock();
    if (!ready) {
      this.playedIds.delete(event.eventId);
      return;
    }

    const offsetSec = Math.max(0, (utcNowMs - event.startMs) / 1000);

    if (this.ctx && event.sound.source !== 'url') {
      try {
        const buffer = await this.ensureDecoded(event.sound);
        if (buffer && offsetSec < buffer.duration) {
          const src = this.ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(this.gain);
          src.start(0, offsetSec);
          this.#triggerPhysicalFeedback();
          return;
        }
      } catch {
        // Fall back to HTMLAudioElement
      }
    }

    if (this.player) {
      try {
        this.isPlayingHtmlFallback = true;
        this.player.src = event.sound.url;
        this.player.muted = false;
        this.player.volume = Math.min(1.0, this.intensity);
        if (offsetSec > 0.15) {
          this.player.addEventListener(
            'loadedmetadata',
            () => {
              if (Number.isFinite(this.player.duration) && offsetSec < this.player.duration) {
                this.player.currentTime = offsetSec;
              }
            },
            { once: true }
          );
        }
        await this.player.play();
        this.#triggerPhysicalFeedback();
      } catch {
        this.isPlayingHtmlFallback = false;
      }
    }
  }

  sampleWave(out, isChaosActive, nowMs) {
    if (this.analyser && !this.isPlayingHtmlFallback) {
      this.analyser.getByteTimeDomainData(out);
      let maxDev = 0;
      for (let i = 0; i < out.length; i++) {
        const d = Math.abs(out[i] - 128);
        if (d > maxDev) maxDev = d;
      }
      if (maxDev > 1) return;
    }

    const t = nowMs / 1000;
    for (let i = 0; i < out.length; i++) {
      if (isChaosActive) {
        const phase = t * 22 + i * 0.45;
        const amp = 46 * (0.6 + 0.4 * Math.sin(t * 7 + i * 0.2));
        out[i] = Math.max(0, Math.min(255, Math.round(128 + Math.sin(phase) * amp)));
      } else {
        const micro = Math.sin(t * 1.4 + i * 0.16) * 2.5;
        out[i] = Math.round(128 + micro);
      }
    }
  }
}
