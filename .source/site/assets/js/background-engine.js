/**
 * Sober Dynamic Ambient Background Engine
 * Smoothly shifts CSS design tokens across curated dark palettes synchronized
 * to UTC time blocks, and flashes high-contrast chaos accents on sound strikes.
 */

const AMBIENT_THEMES = [
  {
    name: 'Obsidian Slate',
    base: '#090b0f',
    glowA: 'rgba(59, 130, 246, 0.12)',
    glowB: 'rgba(100, 116, 139, 0.10)',
  },
  {
    name: 'Midnight Indigo',
    base: '#080912',
    glowA: 'rgba(99, 102, 241, 0.14)',
    glowB: 'rgba(56, 189, 248, 0.08)',
  },
  {
    name: 'Abyssal Pine',
    base: '#070d0c',
    glowA: 'rgba(16, 185, 129, 0.11)',
    glowB: 'rgba(52, 211, 153, 0.07)',
  },
  {
    name: 'Nocturne Plum',
    base: '#0d0811',
    glowA: 'rgba(168, 85, 247, 0.12)',
    glowB: 'rgba(236, 72, 153, 0.07)',
  },
  {
    name: 'Deep Graphite',
    base: '#0b0b0d',
    glowA: 'rgba(148, 163, 184, 0.13)',
    glowB: 'rgba(71, 85, 105, 0.11)',
  },
  {
    name: 'Amber Void',
    base: '#0d0a07',
    glowA: 'rgba(245, 158, 11, 0.11)',
    glowB: 'rgba(180, 83, 9, 0.08)',
  },
];

export class BackgroundEngine {
  constructor() {
    this.currentThemeIndex = -1;
    this.isChaos = false;
  }

  /**
   * Synchronize ambient theme to UTC time (~changes every 30s) and chaos state.
   * @param {number} utcNowMs
   * @param {boolean} chaosActive
   * @returns {string} Active theme name
   */
  update(utcNowMs, chaosActive) {
    const slot = Math.floor(utcNowMs / 30_000);
    const themeIndex = Math.abs(slot) % AMBIENT_THEMES.length;
    const theme = AMBIENT_THEMES[themeIndex];

    if (themeIndex !== this.currentThemeIndex) {
      this.currentThemeIndex = themeIndex;
      const root = document.documentElement.style;
      root.setProperty('--bg-base', theme.base);
      root.setProperty('--bg-glow-a', theme.glowA);
      root.setProperty('--bg-glow-b', theme.glowB);
    }

    if (chaosActive !== this.isChaos) {
      this.isChaos = chaosActive;
      document.body.classList.toggle('is-chaos', chaosActive);
    }

    return theme.name;
  }
}
