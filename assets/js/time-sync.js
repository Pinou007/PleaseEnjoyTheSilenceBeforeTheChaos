/**
 * Deterministic UTC Time-Sync Scheduler
 *
 * - Divides UTC time into 5-minute blocks (`BLOCK_DURATION_MS = 300_000`).
 * - Schedules 2 chaos events per 5-minute block with a minimum 90-second gap
 *   (`MIN_GAP_MS = 90_000`), creating ~2–2.5 minutes of silence between strikes.
 * - Guarantees the same sound never plays twice in a row (even across block boundaries).
 */

export const CHANNEL_PRESETS = {
  slow: { blockDurationMs: 300_000, minGapMs: 90_000, targetCount: 2, edgePaddingMs: 10_000 },
  normal: { blockDurationMs: 180_000, minGapMs: 35_000, targetCount: 3, edgePaddingMs: 8_000 },
  fast: { blockDurationMs: 60_000, minGapMs: 14_000, targetCount: 3, edgePaddingMs: 4_000 },
};

export const BLOCK_DURATION_MS = CHANNEL_PRESETS.slow.blockDurationMs;
const MIN_GAP_MS = CHANNEL_PRESETS.slow.minGapMs;
const EDGE_PADDING_MS = CHANNEL_PRESETS.slow.edgePaddingMs;

export function fnv1a32(str) {
  let hash = 0x811c9dc5;
  const bytes = new TextEncoder().encode(str);
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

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

export function pickSoundForSlot(blockIndex, eventIndex, sounds, excludedKey = null) {
  if (!sounds || sounds.length === 0) return null;
  let bestSound = sounds[0];
  let bestScore = -1;

  for (let i = 0; i < sounds.length; i++) {
    const s = sounds[i];
    const key = s.key || s.filename || s.url || String(i);
    if (sounds.length > 1 && excludedKey && key === excludedKey) continue;
    const score = fnv1a32(`chaos-slot-v4:${blockIndex}:${eventIndex}:${key}`);
    if (score > bestScore) {
      bestScore = score;
      bestSound = s;
    }
  }
  return bestSound;
}

function getRawBlockOffsets(blockIndex, channel = 'slow') {
  const preset = CHANNEL_PRESETS[channel] || CHANNEL_PRESETS.slow;
  const rng = mulberry32(fnv1a32(`chaos-window-v4:${channel}:${blockIndex}`));
  const targetCount = preset.targetCount;
  const usableSpan = preset.blockDurationMs - preset.edgePaddingMs * 2;
  const offsets = [];

  for (let attempt = 0; attempt < 64 && offsets.length < targetCount; attempt++) {
    const candidate = preset.edgePaddingMs + Math.floor(rng() * usableSpan);
    if (!offsets.some((existing) => Math.abs(existing - candidate) < preset.minGapMs)) {
      offsets.push(candidate);
    }
  }
  offsets.sort((a, b) => a - b);
  return offsets;
}

export function filterSoundsBySession(sounds, category = 'all') {
  if (!sounds || sounds.length === 0) return [];
  if (!category || category === 'all') return sounds;
  const filtered = sounds.filter((s) => s.category === category);
  return filtered.length >= 2 ? filtered : sounds;
}

export function getBlockSchedule(blockIndex, sounds, initialExcludedKey = null, channel = 'slow') {
  if (!sounds || sounds.length === 0) return [];
  const preset = CHANNEL_PRESETS[channel] || CHANNEL_PRESETS.slow;
  const blockStartMs = blockIndex * preset.blockDurationMs;
  const offsets = getRawBlockOffsets(blockIndex, channel);

  let prevKey = initialExcludedKey;
  return offsets.map((offsetMs, eventIndex) => {
    const sound = pickSoundForSlot(blockIndex, eventIndex, sounds, prevKey);
    const key = sound.key || sound.filename || sound.url;
    prevKey = key;
    const startMs = blockStartMs + offsetMs;
    const durationMs = Math.max(400, Math.min(sound.durationMs || 3500, 10000));
    return {
      eventId: `${channel}-${blockIndex}-${eventIndex}-${key}`,
      blockIndex,
      eventIndex,
      startMs,
      endMs: startMs + durationMs,
      sound,
    };
  });
}

export function getLiveScheduleSnapshot(utcNowMs, sounds, options = {}) {
  const channel = options.channel || 'slow';
  const category = options.category || 'all';
  const pool = filterSoundsBySession(sounds, category);
  const preset = CHANNEL_PRESETS[channel] || CHANNEL_PRESETS.slow;

  const currentBlock = Math.floor(utcNowMs / preset.blockDurationMs);
  const prevPrevBlock = getBlockSchedule(currentBlock - 2, pool, null, channel);
  const prevLastKey = prevPrevBlock.length > 0 ? (prevPrevBlock[prevPrevBlock.length - 1].sound.key || prevPrevBlock[prevPrevBlock.length - 1].sound.url) : null;

  const prevEvents = getBlockSchedule(currentBlock - 1, pool, prevLastKey, channel);
  const currExcluded = prevEvents.length > 0 ? (prevEvents[prevEvents.length - 1].sound.key || prevEvents[prevEvents.length - 1].sound.url) : null;
  const currEvents = getBlockSchedule(currentBlock, pool, currExcluded, channel);
  const nextExcluded = currEvents.length > 0 ? (currEvents[currEvents.length - 1].sound.key || currEvents[currEvents.length - 1].sound.url) : null;
  const nextEvents = getBlockSchedule(currentBlock + 1, sounds, nextExcluded);

  const events = [...prevEvents, ...currEvents, ...nextEvents];

  let activeEvent = null;
  let lastEvent = null;
  for (const ev of events) {
    if (utcNowMs >= ev.startMs && utcNowMs < ev.endMs) {
      activeEvent = ev;
    } else if (ev.endMs <= utcNowMs) {
      lastEvent = ev;
    }
  }

  return {
    blockIndex: currentBlock,
    activeEvent,
    lastEvent,
  };
}

export async function estimateServerClockOffsetMs() {
  try {
    const t0 = Date.now();
    const res = await fetch('sounds.json', { method: 'HEAD', cache: 'no-store' });
    const t1 = Date.now();
    const dateHeader = res.headers.get('Date');
    if (!dateHeader) return 0;
    const serverMs = Date.parse(dateHeader);
    if (Number.isNaN(serverMs)) return 0;
    const skew = Math.round(serverMs - (t0 + t1) / 2);
    return Math.abs(skew) > 1500 ? skew : 0;
  } catch {
    return 0;
  }
}
