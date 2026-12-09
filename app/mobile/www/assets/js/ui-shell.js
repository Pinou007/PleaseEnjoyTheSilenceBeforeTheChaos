/**
 * Shared UI Shell: Mobile Burger Menu, Footer Theme/Language Controls, and 404 Redirect.
 */

import { initThemeControl } from './theme.js';
import { initLanguageSelector } from './i18n.js';

function initBurgerMenu() {
  const burger = document.getElementById('burger-btn');
  const nav = document.getElementById('header-nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !burger.contains(e.target) && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
}

initThemeControl();
initLanguageSelector();
initBurgerMenu();

if (document.body.dataset.page === '404') {
  window.setTimeout(() => {
    window.location.replace('/');
  }, 10_000);
}
