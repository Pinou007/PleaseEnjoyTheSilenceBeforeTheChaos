/**
 * Rotating Ad Slot Manager
 * Fetches `ads.json` and rotates non-intrusive house/sponsor cards across
 * visible `[data-ad-slot]` containers every 5s to 60s.
 */

const MIN_MS = 5000;
const MAX_MS = 60000;

function pickNextAd(ads, currentId) {
  if (!ads || ads.length === 0) return null;
  if (ads.length === 1) return ads[0];
  const candidates = ads.filter((a) => a.id !== currentId);
  return candidates[Math.floor(Math.random() * candidates.length)] || ads[0];
}

function renderAdIntoSlot(slot, ad) {
  if (!slot || !ad) return;
  slot.dataset.adId = ad.id;
  slot.replaceChildren();

  const link = document.createElement('a');
  link.className = 'ad-card';
  link.href = ad.href || '/';
  if (ad.href && ad.href.startsWith('http')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  const tag = document.createElement('span');
  tag.className = 'ad-tag';
  tag.textContent = ad.tag || 'AD';

  const title = document.createElement('strong');
  title.className = 'ad-title';
  title.textContent = ad.title || '';

  const text = document.createElement('span');
  text.className = 'ad-text';
  text.textContent = ad.text || '';

  link.append(tag, title, text);
  slot.appendChild(link);
}

export async function initAdSlots(rootSelector = document) {
  const slots = Array.from(rootSelector.querySelectorAll('[data-ad-slot]'));
  if (slots.length === 0) return;

  let config;
  try {
    const res = await fetch('ads.json', { cache: 'no-cache' });
    if (!res.ok) return;
    config = await res.json();
  } catch {
    return;
  }

  const ads = Array.isArray(config?.ads) ? config.ads : [];
  if (ads.length === 0) return;

  const minMs = Math.max(MIN_MS, Number(config.minIntervalMs) || 5000);
  const maxMs = Math.min(MAX_MS, Math.max(minMs, Number(config.maxIntervalMs) || 60000));

  for (const slot of slots) {
    const first = pickNextAd(ads, null);
    renderAdIntoSlot(slot, first);

    const scheduleNext = () => {
      const delay = minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
      window.setTimeout(() => {
        const next = pickNextAd(ads, slot.dataset.adId);
        renderAdIntoSlot(slot, next);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
  }
}
