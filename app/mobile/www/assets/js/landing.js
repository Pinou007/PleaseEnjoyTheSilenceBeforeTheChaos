/**
 * Landing Page Script (`index.html`)
 * Handles Connect click animation -> navigates to `live.html`, and animates the preview card clock.
 */

import './ui-shell.js';

const connectBtn = document.getElementById('connect-btn');
const previewClock = document.getElementById('preview-clock');

function updatePreviewClock() {
  if (previewClock) {
    previewClock.textContent = new Date().toISOString().slice(11, 19);
  }
}

updatePreviewClock();
window.setInterval(updatePreviewClock, 1000);

if (connectBtn) {
  connectBtn.addEventListener('click', () => {
    connectBtn.classList.add('is-connecting');
    window.setTimeout(() => {
      window.location.href = 'live.html';
    }, 180);
  });
}
