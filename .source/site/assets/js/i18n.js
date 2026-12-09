/**
 * Bilingual Internationalization Module (English default, French optional).
 * Zero tracking; stores only non-personal UI language preference in localStorage.
 */

const STORAGE_KEY = 'pe_chaos_lang';

export const TRANSLATIONS = {
  en: {
    brandName: 'Silence Before Chaos',
    statusSyncing: 'LIVE • SYNCING',
    statusWaitingInteraction: 'LIVE • TAP OR SCROLL TO UNLOCK AUDIO',
    statusLive: 'LIVE • UNMUTABLE • UNSTOPPABLE',
    statusChaos: 'CHAOS IN PROGRESS',
    heroEyebrowLeft: 'GLOBAL DETERMINISTIC UTC STREAM',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroSubtitle:
      'One global synchronized silence shared by everyone at the exact same UTC second, broken without warning by loud sounds. No start button. No mute. No stop.',
    waveformSilence: 'SILENCE',
    waveformChaos: 'CHAOS STRIKE',
    labelUtcClock: 'UTC Sync Clock',
    labelSilenceElapsed: 'Time in Silence',
    labelPoolSize: 'Active Sound Pool',
    labelLastChaos: 'Last Chaos Sound',
    labelBackgroundTheme: 'Ambient Backdrop',
    valueNoneYet: 'Waiting for first strike',
    valueSoundsCount: '{count} sounds loaded',
    unmutableNotice:
      'Audio lock active: mute, pause, and stop controls are intentionally disabled.',
    syncRuleNotice: 'Schedule driven deterministically by UTC time + filename hash.',
    soundsHeading: 'Sound Arsenal',
    soundsSubtitle:
      'Automatically discovered from the repository sound folder. Drop any new audio file in song/ and it joins the global schedule.',
    searchLabel: 'Filter sounds by name',
    searchPlaceholder: 'Filter sounds...',
    soundsEmpty: 'No sound matches your filter.',
    badgePlaying: 'PLAYING NOW',
    badgeReady: 'ARMED',
    appsHeading: 'Companion Applications',
    appsSubtitle:
      'Keep the global chaos alive in the background even when your browser tab is closed.',
    desktopTag: 'DESKTOP • WINDOWS / MACOS / LINUX',
    desktopTitle: 'Desktop Background App (Electron)',
    desktopDesc:
      'Lightweight wrapper around this exact live stream with system tray persistence and zero browser autoplay blocks.',
    desktopFeat1: 'Starts directly without any user click required',
    desktopFeat2: 'Minimizes to system tray and runs silently in the background',
    desktopFeat3: 'Always synchronized to the exact same global UTC sound',
    desktopBtn: 'View Desktop App Setup',
    mobileTag: 'MOBILE • ANDROID / IOS (PWA + WRAPPER)',
    mobileTitle: 'Mobile Background App',
    mobileDesc:
      'Installable Progressive Web App with offline audio cache, MediaSession keepalive, and native Android Capacitor wrapper.',
    mobileFeat1: 'Install directly to your home screen as a standalone app',
    mobileFeat2: 'Background audio keepalive and cached sound arsenal',
    mobileFeat3: 'Includes Android native project in .source/app/mobile',
    mobileInstallBtn: 'Install App (PWA)',
    mobileGuideBtn: 'Mobile Setup Guide',
    footerTagline: 'Synchronized global audio experiment. Strictly unmutable.',
    footerPrivacy: 'Privacy & GDPR',
    footerTest404: '404 Page',
    privacyTitle: 'Privacy & GDPR Compliance',
    privacyBody1:
      'This application is built strictly with privacy by design and data minimization.',
    privacyBody2:
      'Zero cookies, zero analytics, zero third-party trackers, and zero personal data are collected or transmitted. Only your optional EN/FR interface language preference is stored locally in your browser.',
    privacyClose: 'Close',
    errorTitle: 'Silence too deep — Page not found',
    errorDesc:
      'Even the chaos algorithm could not find this route. Returning to the live stream automatically.',
    errorCountdown: 'Redirecting to home in {seconds}s...',
    errorHomeBtn: 'Return to Silence Now',
  },
  fr: {
    brandName: 'Silence Avant Chaos',
    statusSyncing: 'EN DIRECT • SYNCHRONISATION',
    statusWaitingInteraction: 'EN DIRECT • TOUCHEZ OU SCROLLEZ POUR ACTIVER LE SON',
    statusLive: 'EN DIRECT • NON MUABLE • NON ARRÊTABLE',
    statusChaos: 'CHAOS EN COURS',
    heroEyebrowLeft: 'FLUX MONDIAL DÉTERMINISTE UTC',
    heroTitle: 'Profitez du silence avant le chaos.',
    heroSubtitle:
      'Un silence mondial synchronisé partagé par tout le monde à la même seconde UTC, brisé sans prévenir par des sons forts. Aucun bouton démarrer. Impossible à couper.',
    waveformSilence: 'SILENCE',
    waveformChaos: 'IMPACT CHAOS',
    labelUtcClock: 'Horloge Sync UTC',
    labelSilenceElapsed: 'Durée du Silence',
    labelPoolSize: 'Catalogue Actif',
    labelLastChaos: 'Dernier Son Chaos',
    labelBackgroundTheme: 'Fond Ambiant',
    valueNoneYet: 'En attente du prochain impact',
    valueSoundsCount: '{count} sons chargés',
    unmutableNotice:
      'Verrouillage audio actif : les contrôles muet, pause et arrêt sont volontairement désactivés.',
    syncRuleNotice: 'Programmation calculée automatiquement selon l’heure UTC et le nom du fichier.',
    soundsHeading: 'Catalogue des Sons',
    soundsSubtitle:
      'Détectés automatiquement depuis le dossier des sons. Ajoutez n’importe quel fichier audio dans song/ et il rejoint le direct.',
    searchLabel: 'Filtrer les sons par nom',
    searchPlaceholder: 'Filtrer les sons...',
    soundsEmpty: 'Aucun son ne correspond à votre recherche.',
    badgePlaying: 'EN COURS',
    badgeReady: 'PRÊT',
    appsHeading: 'Applications Compagnons',
    appsSubtitle:
      'Gardez le chaos actif en arrière-plan même lorsque l’onglet du navigateur est fermé.',
    desktopTag: 'BUREAU • WINDOWS / MACOS / LINUX',
    desktopTitle: 'Application Bureau Arrière-Plan (Electron)',
    desktopDesc:
      'Application légère reprenant exactement ce site en direct, avec icône dans la zone de notification et lecture automatique sans blocage navigateur.',
    desktopFeat1: 'Démarre immédiatement sans aucun clic utilisateur requis',
    desktopFeat2: 'Se réduit en arrière-plan dans la barre des tâches système',
    desktopFeat3: 'Toujours synchronisée sur le même son mondial UTC',
    desktopBtn: 'Voir l’installation Bureau',
    mobileTag: 'MOBILE • ANDROID / IOS (PWA + WRAPPER)',
    mobileTitle: 'Application Mobile Arrière-Plan',
    mobileDesc:
      'Progressive Web App installable avec cache audio hors-ligne, maintien MediaSession et wrapper Android natif Capacitor.',
    mobileFeat1: 'Installable directement sur l’écran d’accueil comme une app',
    mobileFeat2: 'Maintien audio en arrière-plan et sons mis en cache',
    mobileFeat3: 'Projet Android natif inclus dans .source/app/mobile',
    mobileInstallBtn: 'Installer l’App (PWA)',
    mobileGuideBtn: 'Guide d’installation Mobile',
    footerTagline: 'Expérience audio mondiale synchronisée. Strictement impossible à couper.',
    footerPrivacy: 'Confidentialité & RGPD',
    footerTest404: 'Page 404',
    privacyTitle: 'Confidentialité & Conformité RGPD',
    privacyBody1:
      'Cette application est conçue selon les principes de protection des données dès la conception et de minimisation stricte.',
    privacyBody2:
      'Aucun cookie, aucun outil d’analyse, aucun traceur tiers et aucune donnée personnelle ne sont collectés ni transmis. Seule votre préférence de langue EN/FR est conservée localement dans votre navigateur.',
    privacyClose: 'Fermer',
    errorTitle: 'Silence trop profond — Page introuvable',
    errorDesc:
      'Même l’algorithme du chaos n’a pas trouvé cette page. Retour automatique vers le direct.',
    errorCountdown: 'Redirection vers l’accueil dans {seconds}s...',
    errorHomeBtn: 'Retourner au Silence maintenant',
  },
};

/**
 * Determine initial language (default strictly English unless user explicitly chose French).
 * @returns {'en'|'fr'}
 */
export function getInitialLanguage() {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'fr' || paramLang === 'en') return paramLang;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'en';
}

export function saveLanguage(lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function t(lang, key, vars = {}) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(`{${k}}`, String(v));
  }
  return text;
}

/**
 * Apply translations safely to all elements carrying [data-i18n], [data-i18n-placeholder], or [data-i18n-aria].
 * @param {'en'|'fr'} lang
 */
export function applyTranslations(lang) {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(lang, key);
  }
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(lang, key));
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(lang, key));
  }
}
