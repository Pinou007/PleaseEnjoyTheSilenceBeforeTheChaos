/**
 * Download Page Controller (`download.html`)
 * Promotes visitor's detected OS and initializes rotating ad slots.
 */

import './ui-shell.js';
import { initAdSlots } from './ads.js';

function detectPlatform() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (ua.includes('android')) return 'android';
  if (platform.includes('win') || ua.includes('windows')) return 'windows';
  if (platform.includes('linux') || ua.includes('linux')) return 'linux';
  return 'windows';
}

const grid = document.getElementById('download-grid');
if (grid) {
  const detected = detectPlatform();
  const cards = Array.from(grid.querySelectorAll('[data-os]'));
  const featured = cards.find((c) => c.dataset.os === detected);

  if (featured) {
    featured.classList.add('is-featured');
    grid.prepend(featured);
  }
}

initAdSlots(document);
