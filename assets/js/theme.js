/**
 * System-First Theme Switcher (System default -> Light / Dark)
 * Automatically follows OS preference until the user picks a specific theme.
 */

const THEME_KEY = 'chaos_theme_pref';
const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

export function getStoredThemePreference() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'system' || saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'system';
}

export function resolveEffectiveTheme(pref) {
  if (pref === 'light' || pref === 'dark') return pref;
  return mediaQuery && mediaQuery.matches ? 'light' : 'dark';
}

export function applyThemePreference(pref) {
  const safePref = pref === 'light' || pref === 'dark' ? pref : 'system';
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

  const select = document.getElementById('theme-select');
  if (select && select.value !== safePref) {
    select.value = safePref;
  }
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

  const select = document.getElementById('theme-select');
  if (select) {
    select.addEventListener('change', (e) => {
      currentPref = e.target.value;
      applyThemePreference(currentPref);
    });
  }
}
