/**
 * Deterministic UTC Time-Sync Scheduler
 *
 * Divides UTC time into 60-second blocks (`BLOCK_DURATION_MS = 60_000`).
 * Within each minute, 3 to 5 chaos events fire at deterministic timestamps
 * spaced at least 11 seconds apart. Sound selection uses Rendezvous Hashing
 * keyed by `sound.key` (filename or URL) so everyone worldwide hears the
 * exact same sound at the exact same millisecond.
 */

export const BLOCK_DURATION_MS = 60_000;
const MIN_GAP_MS = 11_000;
const EDGE_PADDING_MS = 2_000;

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

export function pickSoundForSlot(blockIndex, eventIndex, sounds) {
  if (!sounds || sounds.length === 0) return null;
  let bestSound = sounds[0];
  let bestScore = -1;

  for (let i = 0; i < sounds.length; i++) {
    const s = sounds[i];
    const key = s.key || s.filename || s.url || String(i);
    const score = fnv1a32(`chaos-slot-v2:${blockIndex}:${eventIndex}:${key}`);
    if (score > bestScore) {
      bestScore = score;
      bestSound = s;
    }
  }
  return bestSound;
}

export function getBlockSchedule(blockIndex, sounds) {
  if (!sounds || sounds.length === 0) return [];
  const blockStartMs = blockIndex * BLOCK_DURATION_MS;
  const rng = mulberry32(fnv1a32(`chaos-minute-v2:${blockIndex}`));

  // 3 to 5 chaos triggers per minute (~12–20s average silence)
  const targetCount = 3 + Math.floor(rng() * 3);
  const usableSpan = BLOCK_DURATION_MS - EDGE_PADDING_MS * 2;
  const offsets = [];

  for (let attempt = 0; attempt < 64 && offsets.length < targetCount; attempt++) {
    const candidate = EDGE_PADDING_MS + Math.floor(rng() * usableSpan);
    if (!offsets.some((existing) => Math.abs(existing - candidate) < MIN_GAP_MS)) {
      offsets.push(candidate);
    }
  }

  offsets.sort((a, b) => a - b);

  return offsets.map((offsetMs, eventIndex) => {
    const sound = pickSoundForSlot(blockIndex, eventIndex, sounds);
    const startMs = blockStartMs + offsetMs;
    const durationMs = Math.max(400, Math.min(sound.durationMs || 3500, 10000));
    const key = sound.key || sound.filename || sound.url;
    return {
      eventId: `${blockIndex}-${eventIndex}-${key}`,
      blockIndex,
      eventIndex,
      startMs,
      endMs: startMs + durationMs,
      sound,
    };
  });
}

export function getLiveScheduleSnapshot(utcNowMs, sounds) {
  const currentBlock = Math.floor(utcNowMs / BLOCK_DURATION_MS);
  const events = [
    ...getBlockSchedule(currentBlock - 1, sounds),
    ...getBlockSchedule(currentBlock, sounds),
    ...getBlockSchedule(currentBlock + 1, sounds),
  ];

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
