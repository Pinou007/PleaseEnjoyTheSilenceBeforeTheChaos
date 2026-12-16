(function () {
  try {
    var stored = localStorage.getItem('chaos_theme') || 'system';
    var resolved = stored === 'system'
      ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : stored;
    document.documentElement.setAttribute('data-theme', resolved === 'light' ? 'light' : 'dark');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
