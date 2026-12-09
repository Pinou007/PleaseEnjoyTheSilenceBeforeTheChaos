/**
 * 404 Auto-Redirect Handler
 * Displays bilingual 404 countdown for 10 seconds before returning to `/`.
 */

import { applyTranslations, getInitialLanguage, saveLanguage, t } from './i18n.js';

const REDIRECT_SECONDS = 10;
let lang = getInitialLanguage();
let remaining = REDIRECT_SECONDS;

const countdownEl = document.getElementById('countdown-text');
const fillEl = document.getElementById('countdown-fill');
const langEnBtn = document.getElementById('lang-en');
const langFrBtn = document.getElementById('lang-fr');

function render() {
  applyTranslations(lang);
  langEnBtn?.setAttribute('aria-pressed', String(lang === 'en'));
  langFrBtn?.setAttribute('aria-pressed', String(lang === 'fr'));
  if (countdownEl) {
    countdownEl.textContent = t(lang, 'errorCountdown', { seconds: remaining });
  }
  if (fillEl) {
    const ratio = Math.max(0, remaining / REDIRECT_SECONDS);
    fillEl.style.transform = `scaleX(${ratio})`;
  }
}

langEnBtn?.addEventListener('click', () => {
  lang = 'en';
  saveLanguage('en');
  render();
});

langFrBtn?.addEventListener('click', () => {
  lang = 'fr';
  saveLanguage('fr');
  render();
});

render();

const timer = window.setInterval(() => {
  remaining -= 1;
  if (remaining <= 0) {
    window.clearInterval(timer);
    window.location.replace('/');
    return;
  }
  render();
}, 1000);
