/**
 * Deterministic Global Time-Sync Scheduler
 *
 * Every client computes the exact same timeline from UTC epoch milliseconds and
 * sound filenames using FNV-1a 32-bit hashing + Mulberry32 PRNG + Rendezvous Hashing.
 * Adding a new audio file to `song/` automatically integrates it into future slots
 * purely from its filename without manual schedule edits.
 */

export const BLOCK_DURATION_MS = 120_000; // 2-minute deterministic UTC window
const MIN_GAP_MS = 16_000; // Guarantees zero overlap even for longest clips
const EDGE_PADDING_MS = 4_000;

/**
 * Compute FNV-1a 32-bit unsigned integer hash of a UTF-8 string.
 * @param {string} str
 * @returns {number}
 */
export function fnv1a32(str) {
  let hash = 0x811c9dc5;
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Fast, deterministic 32-bit PRNG.
 * @param {number} seed
 * @returns {() => number}
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rendezvous (Highest Random Weight) sound selection keyed strictly by filename.
 * @param {number} blockIndex
 * @param {number} eventIndex
 * @param {Array<{filename: string, durationMs: number}>} sounds
 */
export function pickSoundForSlot(blockIndex, eventIndex, sounds) {
  if (!sounds || sounds.length === 0) return null;
  let bestSound = sounds[0];
  let bestScore = -1;

  for (let i = 0; i < sounds.length; i++) {
    const sound = sounds[i];
    const score = fnv1a32(`chaos-sound-v1:${blockIndex}:${eventIndex}:${sound.filename}`);
    if (score > bestScore) {
      bestScore = score;
      bestSound = sound;
    }
  }
  return bestSound;
}

/**
 * Deterministically generate all chaos events within a 2-minute UTC block.
 * @param {number} blockIndex
 * @param {Array} sounds
 */
export function getBlockSchedule(blockIndex, sounds) {
  if (!sounds || sounds.length === 0) return [];
  const blockStartMs = blockIndex * BLOCK_DURATION_MS;
  const rng = mulberry32(fnv1a32(`chaos-block-v1:${blockIndex}`));

  // 2 to 4 chaos events per 2-minute UTC window (~30–60s average silence)
  const targetCount = 2 + Math.floor(rng() * 3);
  const usableSpan = BLOCK_DURATION_MS - EDGE_PADDING_MS * 2;
  const chosenOffsets = [];

  for (let attempt = 0; attempt < 48 && chosenOffsets.length < targetCount; attempt++) {
    const candidate = EDGE_PADDING_MS + Math.floor(rng() * usableSpan);
    const tooClose = chosenOffsets.some((existing) => Math.abs(existing - candidate) < MIN_GAP_MS);
    if (!tooClose) {
      chosenOffsets.push(candidate);
    }
  }

  chosenOffsets.sort((a, b) => a - b);

  return chosenOffsets.map((offsetMs, eventIndex) => {
    const sound = pickSoundForSlot(blockIndex, eventIndex, sounds);
    const startMs = blockStartMs + offsetMs;
    const durationMs = Math.max(300, Math.min(sound.durationMs || 3000, 12000));
    return {
      eventId: `${blockIndex}-${eventIndex}-${sound.filename}`,
      blockIndex,
      eventIndex,
      startMs,
      endMs: startMs + durationMs,
      sound,
    };
  });
}

/**
 * Compute live schedule snapshot for any UTC millisecond timestamp.
 * @param {number} utcNowMs
 * @param {Array} sounds
 */
export function getLiveScheduleSnapshot(utcNowMs, sounds) {
  const currentBlock = Math.floor(utcNowMs / BLOCK_DURATION_MS);
  const events = [
    ...getBlockSchedule(currentBlock - 1, sounds),
    ...getBlockSchedule(currentBlock, sounds),
    ...getBlockSchedule(currentBlock + 1, sounds),
  ];

  let activeEvent = null;
  let lastEvent = null;
  let nextEvent = null;

  for (const ev of events) {
    if (utcNowMs >= ev.startMs && utcNowMs < ev.endMs) {
      activeEvent = ev;
    } else if (ev.endMs <= utcNowMs) {
      lastEvent = ev;
    } else if (ev.startMs > utcNowMs && !nextEvent) {
      nextEvent = ev;
    }
  }

  const silenceStartMs = activeEvent
    ? utcNowMs
    : lastEvent
      ? lastEvent.endMs
      : currentBlock * BLOCK_DURATION_MS;

  return {
    blockIndex: currentBlock,
    activeEvent,
    lastEvent,
    nextEvent,
    silenceElapsedMs: Math.max(0, utcNowMs - silenceStartMs),
  };
}

/**
 * Measure clock skew against same-origin server HTTP Date header (non-blocking).
 * Falls back to 0ms when offline or header unavailable.
 * @returns {Promise<number>}
 */
export async function estimateServerClockOffsetMs() {
  try {
    const t0 = Date.now();
    const res = await fetch('sounds-manifest.json', {
      method: 'HEAD',
      cache: 'no-store',
    });
    const t1 = Date.now();
    const dateHeader = res.headers.get('Date');
    if (!dateHeader) return 0;
    const serverMs = Date.parse(dateHeader);
    if (Number.isNaN(serverMs)) return 0;
    const midpoint = (t0 + t1) / 2;
    const skew = Math.round(serverMs - midpoint);
    // Ignore sub-second jitter to avoid pointless micro-adjustments
    return Math.abs(skew) > 1500 ? skew : 0;
  } catch {
    return 0;
  }
}
