/**
 * Bug Report Form Controller (`report.html`)
 * Builds a pre-filled GitHub New Issue URL from user input and opens GitHub.
 */

import './ui-shell.js';

const REPO_ISSUES_NEW = 'https://github.com/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/issues/new';
const form = document.getElementById('bug-report-form');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const topic = document.getElementById('report-topic')?.value || 'Bug';
    const rawTitle = (document.getElementById('report-title')?.value || '').trim();
    const rawDesc = (document.getElementById('report-desc')?.value || '').trim();

    const title = `[${topic}] ${rawTitle || 'Feedback'}`;
    const envBlock = [
      rawDesc,
      '',
      '---',
      `Language: ${document.documentElement.lang || 'en'}`,
      `Screen: ${window.innerWidth}x${window.innerHeight}`,
      `User-Agent: ${navigator.userAgent}`,
    ].join('\n');

    const url = `${REPO_ISSUES_NEW}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(envBlock)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}
