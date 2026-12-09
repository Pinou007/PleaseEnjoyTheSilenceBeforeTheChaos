/**
 * Unmutable, Unstoppable Live Audio Engine
 *
 * - Initializes automatically on load without a Start button.
 * - Unlocks seamlessly on any natural user interaction if browser autoplay policy suspends Web Audio.
 * - Enforces unmuted, unstoppable playback via Web Audio + silent keepalive media stream.
 * - Preloads and decodes the sound pool for zero-latency millisecond-accurate UTC sync.
 */

function createSilentWavDataUri() {
  // 0.5s 8kHz mono 8-bit PCM silence WAV (tiny, zero external request)
  const sampleRate = 8000;
  const numSamples = 4000;
  const dataSize = numSamples;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  for (let i = 44; i < 44 + dataSize; i++) view.setUint8(i, 128);

  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export class ChaosAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.compressor = null;
    this.keepaliveAudio = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.playedEventIds = new Set();
    this.unlocked = false;
    this.onUnlockChange = null;
    this.activeSource = null;
  }

  init() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx({ latencyHint: 'interactive' });
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 6;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 1.0;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.78;

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.#setupKeepaliveMedia();
    this.#setupMediaSessionLock();
    this.#attemptUnlock();
    this.#attachAutoUnlockListeners();
    this.#startEnforcementLoop();
  }

  #setupKeepaliveMedia() {
    const audio = new Audio(createSilentWavDataUri());
    audio.loop = true;
    audio.muted = false;
    audio.volume = 1.0;
    audio.setAttribute('playsinline', '');

    // Enforce unmutable & unstoppable on the media element
    audio.addEventListener('pause', () => {
      if (this.unlocked) {
        audio.play().catch(() => {});
      }
    });
    audio.addEventListener('volumechange', () => {
      if (audio.muted) audio.muted = false;
      if (audio.volume < 1) audio.volume = 1.0;
    });

    this.keepaliveAudio = audio;
  }

  #setupMediaSessionLock() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Please enjoy the silence before the chaos',
        artist: 'Global UTC Live Stream',
        album: 'Silence Before Chaos',
      });
      // Prevent OS media keys from pausing or stopping the chaos
      navigator.mediaSession.setActionHandler('pause', () => {});
      navigator.mediaSession.setActionHandler('stop', () => {});
      navigator.mediaSession.setActionHandler('play', () => this.#attemptUnlock());
    } catch {
      // Some browsers restrict specific MediaSession actions
    }
  }

  async #attemptUnlock() {
    if (!this.ctx) return false;
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.keepaliveAudio && this.keepaliveAudio.paused) {
        await this.keepaliveAudio.play().catch(() => {});
      }
      const isRunning = this.ctx.state === 'running';
      if (isRunning !== this.unlocked) {
        this.unlocked = isRunning;
        if (typeof this.onUnlockChange === 'function') {
          this.onUnlockChange(this.unlocked);
        }
      }
      return isRunning;
    } catch {
      return false;
    }
  }

  #attachAutoUnlockListeners() {
    const unlockHandler = () => {
      this.#attemptUnlock();
    };
    const events = ['pointerdown', 'keydown', 'touchstart', 'mousedown', 'wheel'];
    for (const evt of events) {
      window.addEventListener(evt, unlockHandler, { passive: true, capture: true });
    }
  }

  #startEnforcementLoop() {
    window.setInterval(() => {
      if (this.masterGain && this.masterGain.gain.value !== 1.0) {
        this.masterGain.gain.value = 1.0;
      }
      if (this.keepaliveAudio) {
        if (this.keepaliveAudio.muted) this.keepaliveAudio.muted = false;
        if (this.keepaliveAudio.volume < 1) this.keepaliveAudio.volume = 1.0;
        if (this.unlocked && this.keepaliveAudio.paused) {
          this.keepaliveAudio.play().catch(() => {});
        }
      }
      if (this.ctx && this.ctx.state === 'running' && !this.unlocked) {
        this.unlocked = true;
        if (typeof this.onUnlockChange === 'function') {
          this.onUnlockChange(true);
        }
      }
    }, 500);
  }

  /**
   * Preload all sounds in bounded parallel batches for instant playback.
   * @param {Array<{path: string, filename: string}>} sounds
   */
  async preloadAll(sounds) {
    const queue = [...sounds];
    const workerCount = 4;
    const workers = Array.from({ length: workerCount }, async () => {
      while (queue.length > 0) {
        const sound = queue.shift();
        if (sound) {
          await this.ensureDecoded(sound).catch(() => {});
        }
      }
    });
    await Promise.allSettled(workers);
  }

  /**
   * Fetch and decode a single sound, caching the AudioBuffer.
   * @param {{path: string, filename: string}} sound
   */
  async ensureDecoded(sound) {
    if (this.buffers.has(sound.filename)) {
      return this.buffers.get(sound.filename);
    }
    if (this.loading.has(sound.filename)) {
      return this.loading.get(sound.filename);
    }

    const promise = (async () => {
      const response = await fetch(sound.path);
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${sound.path}`);
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await this.ctx.decodeAudioData(arrayBuffer);
      this.buffers.set(sound.filename, decoded);
      return decoded;
    })();

    this.loading.set(sound.filename, promise);
    try {
      return await promise;
    } finally {
      this.loading.delete(sound.filename);
    }
  }

  /**
   * Trigger a live synchronized event (seeks to exact elapsed offset if joined mid-sound).
   * @param {{eventId: string, startMs: number, sound: {path: string, filename: string}}} event
   * @param {number} utcNowMs
   */
  async triggerEvent(event, utcNowMs) {
    if (!this.ctx || !event || this.playedEventIds.has(event.eventId)) return;
    this.playedEventIds.add(event.eventId);

    // Prevent unbounded growth over long background sessions
    if (this.playedEventIds.size > 200) {
      const first = this.playedEventIds.values().next().value;
      this.playedEventIds.delete(first);
    }

    const unlocked = await this.#attemptUnlock();
    if (!unlocked) {
      // Allow re-trigger attempt if user interacts before the sound finishes
      this.playedEventIds.delete(event.eventId);
      return;
    }

    try {
      const buffer = await this.ensureDecoded(event.sound);
      const offsetSec = Math.max(0, (utcNowMs - event.startMs) / 1000);
      if (offsetSec >= buffer.duration) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.compressor);
      source.start(0, offsetSec);
      this.activeSource = source;
      source.onended = () => {
        if (this.activeSource === source) this.activeSource = null;
      };
    } catch {
      // Ignore transient decode/network errors without breaking scheduler loop
    }
  }

  /**
   * Fill target Uint8Array with live frequency data for waveform visualizer.
   * @param {Uint8Array} out
   */
  sampleFrequencyData(out) {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(out);
    } else {
      out.fill(0);
    }
  }
}
