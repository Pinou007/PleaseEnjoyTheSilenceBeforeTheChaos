/**
 * System-First Theme Button (Cycles System -> Light -> Dark -> System)
 */

import { t } from './i18n.js';

const THEME_KEY = 'chaos_theme_pref';
const CYCLE_ORDER = ['system', 'light', 'dark'];
const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

export function getStoredThemePreference() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (CYCLE_ORDER.includes(saved)) return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'system';
}

export function resolveEffectiveTheme(pref) {
  if (pref === 'light' || pref === 'dark') return pref;
  return mediaQuery && mediaQuery.matches ? 'light' : 'dark';
}

export function updateThemeButtonLabel(pref) {
  const btn = document.getElementById('theme-cycle-btn');
  if (!btn) return;
  const label = btn.querySelector('[data-theme-label]');
  const key = pref === 'light' ? 'themeLight' : pref === 'dark' ? 'themeDark' : 'themeSystem';
  if (label) label.textContent = t(key);

  for (const icon of btn.querySelectorAll('[data-theme-icon]')) {
    icon.classList.toggle('is-hidden', icon.getAttribute('data-theme-icon') !== pref);
  }
  btn.dataset.themePref = pref;
}

export function applyThemePreference(pref) {
  const safePref = CYCLE_ORDER.includes(pref) ? pref : 'system';
  const effective = resolveEffectiveTheme(safePref);
  document.documentElement.setAttribute('data-theme', effective);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', effective === 'light' ? '#fafafa' : '#09090b');
  }

  try {
    window.localStorage.setItem(THEME_KEY, safePref);
  } catch {
    // Ignore storage restriction
  }

  updateThemeButtonLabel(safePref);
}

export function initThemeControl() {
  let currentPref = getStoredThemePreference();
  applyThemePreference(currentPref);

  if (mediaQuery && mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', () => {
      if (getStoredThemePreference() === 'system') {
        applyThemePreference('system');
      }
    });
  }

  const btn = document.getElementById('theme-cycle-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const idx = CYCLE_ORDER.indexOf(currentPref);
      currentPref = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
      applyThemePreference(currentPref);
    });
  }
}
