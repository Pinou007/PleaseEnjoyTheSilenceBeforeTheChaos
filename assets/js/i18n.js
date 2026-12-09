/**
 * Auto-Detecting Multi-Language Module (EN, FR, ES, DE)
 * Project title "Please enjoy the silence before the chaos" remains constant.
 */

const LANG_KEY = 'chaos_lang';
export const SUPPORTED_LANGS = ['en', 'fr', 'es', 'de'];

export const TRANSLATIONS = {
  en: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Download',
    navPrivacy: 'Privacy & Legal',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Step into a calm, quiet room where peace feels permanent—until sudden, unfiltered noise shatters the stillness at unpredictable moments. Enter at your own risk; once inside, the volume stays open.',
    btnConnect: 'Connect',
    btnDownload: 'Download App',
    previewLabel: 'LIVE VIEW',
    previewWaiting: 'Loaded: waiting for sound...',
    btnBack: 'Back',
    liveWaitingFile: 'Loaded: waiting for next chaos sound...',
    liveTapHint: 'Tap anywhere if your browser muted initial playback',
    downloadTitle: 'Download the Application',
    downloadSubtitle:
      'Install the standalone application to keep the silence—and sudden chaos—running quietly in the background.',
    winTitle: 'Windows',
    winDesc: 'Native installer with automatic background tray persistence.',
    winBtn: 'Download .exe',
    androidTitle: 'Android',
    androidDesc: 'Mobile app built to stay awake and play sound in the background.',
    androidBtn: 'Download .apk',
    linuxTitle: 'Linux',
    linuxDesc: 'Standalone desktop archive for Linux distributions.',
    linuxBtn: 'Download',
    privacyTitle: 'Privacy Policy & Legal Notice',
    privacySubtitle: 'GDPR (EU 2016/679) compliance, data minimization, and legal disclosures.',
    privacyH1: '1. Publisher & Data Controller',
    privacyP1:
      'This web application ("Please enjoy the silence before the chaos") is a non-commercial independent creative software project published by Pinou007.',
    privacyH2: '2. Strictly Zero Personal Data Collection',
    privacyP2:
      'In strict accordance with the principle of Privacy by Design (Article 25 of the GDPR), this service collects, processes, stores, and transmits zero personal data. No IP addresses, user accounts, emails, behavioral analytics, cookies, or tracking pixels are used.',
    privacyH3: '3. Local Browser Preferences (Article 6)',
    privacyP3:
      'To preserve your display comfort, only your optional interface language (EN, FR, ES, DE) and theme choice (System, Light, Dark) are stored locally in your browser via localStorage. This technical state never leaves your device and can be cleared anytime in browser settings.',
    privacyH4: '4. Hosting & Third-Party Infrastructure',
    privacyP4:
      'Static files are served via GitHub Pages and routed through Cloudflare DNS/CDN infrastructure, which may process standard transient network routing metadata solely for transport security and DDoS protection under their respective privacy policies.',
    privacyH5: '5. Your Rights Under GDPR (Articles 15–22)',
    privacyP5:
      'Because no personal data is collected or stored by this application, no user profiles exist to export or erase. Should you have any privacy inquiry or wish to lodge a complaint, you may contact the publisher via the project repository on GitHub or consult your national supervisory authority (such as the CNIL in France).',
    errorTitle: 'Page not found',
    errorDesc: 'The silence you are looking for does not exist here.',
    errorBtn: 'Back to Home',
    themeSystem: 'Theme: System',
    themeLight: 'Theme: Light',
    themeDark: 'Theme: Dark',
    footerNote: 'Please enjoy the silence before the chaos.',
  },
  fr: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Accueil',
    navDownload: 'Télécharger',
    navPrivacy: 'Confidentialité & Mentions légales',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Entrez dans un calme presque apaisant, jusqu’à ce que le silence soit brutalement brisé par des sons imprévisibles. Une fois connecté, impossible de couper le son ou de mettre en pause.',
    btnConnect: 'Se connecter',
    btnDownload: 'Télécharger l’application',
    previewLabel: 'APERÇU',
    previewWaiting: 'Chargé : en attente d’un son...',
    btnBack: 'Retour',
    liveWaitingFile: 'Chargé : en attente du prochain son...',
    liveTapHint: 'Touchez l’écran si votre navigateur a bloqué le son initial',
    downloadTitle: 'Télécharger l’application',
    downloadSubtitle:
      'Installez l’application dédiée pour laisser le calme — et le chaos soudain — tourner en arrière-plan.',
    winTitle: 'Windows',
    winDesc: 'Installateur natif avec maintien discret dans la zone de notification.',
    winBtn: 'Télécharger .exe',
    androidTitle: 'Android',
    androidDesc: 'Application mobile conçue pour rester active en arrière-plan.',
    androidBtn: 'Télécharger .apk',
    linuxTitle: 'Linux',
    linuxDesc: 'Archive autonome pour les distributions Linux.',
    linuxBtn: 'Télécharger',
    privacyTitle: 'Politique de confidentialité & Mentions légales',
    privacySubtitle: 'Conformité RGPD (UE 2016/679), minimisation des données et informations légales.',
    privacyH1: '1. Éditeur & Responsable de traitement',
    privacyP1:
      'Cette application (« Please enjoy the silence before the chaos ») est un projet logiciel créatif indépendant à but non lucratif édité par Pinou007.',
    privacyH2: '2. Absence totale de collecte de données personnelles',
    privacyP2:
      'Conformément au principe de protection dès la conception (Article 25 du RGPD), ce service ne collecte, ne traite ni ne transmet aucune donnée personnelle. Aucun cookie publicitaire, aucun outil de suivi ni aucune adresse IP ne sont enregistrés par l’application.',
    privacyH3: '3. Préférences locales du navigateur',
    privacyP3:
      'Seuls votre choix de thème (Système, Clair, Sombre) et votre langue d’affichage sont conservés localement dans le stockage de votre navigateur (localStorage). Ces paramètres ne quittent jamais votre appareil et peuvent être effacés à tout moment.',
    privacyH4: '4. Hébergement & Infrastructure réseau',
    privacyP4:
      'Les fichiers statiques sont hébergés sur GitHub Pages et acheminés via Cloudflare afin d’assurer la sécurité TLS et la disponibilité technique du service, selon leurs propres politiques de confidentialité.',
    privacyH5: '5. Vos droits RGPD (Articles 15 à 22)',
    privacyP5:
      'Aucune donnée nominative n’étant collectée, aucun profil utilisateur n’existe. Pour toute question légale ou réclamation, vous pouvez contacter l’éditeur via le dépôt GitHub du projet ou saisir l’autorité de contrôle compétente (la CNIL en France).',
    errorTitle: 'Page introuvable',
    errorDesc: 'Le silence que vous cherchez ne se trouve pas ici.',
    errorBtn: 'Retour à l’accueil',
    themeSystem: 'Thème : Système',
    themeLight: 'Thème : Clair',
    themeDark: 'Thème : Sombre',
    footerNote: 'Please enjoy the silence before the chaos.',
  },
  es: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Inicio',
    navDownload: 'Descargar',
    navPrivacy: 'Privacidad y Legal',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Adéntrate en una calma aparente hasta que el silencio se rompa sin previo aviso con sonidos inesperados. Una vez dentro, no podrás silenciar ni detener la experiencia.',
    btnConnect: 'Conectar',
    btnDownload: 'Descargar App',
    previewLabel: 'VISTA PREVIA',
    previewWaiting: 'Cargado: esperando sonido...',
    btnBack: 'Volver',
    liveWaitingFile: 'Cargado: esperando el próximo sonido...',
    liveTapHint: 'Toca la pantalla si el navegador bloqueó el audio inicial',
    downloadTitle: 'Descargar la aplicación',
    downloadSubtitle:
      'Instala la aplicación nativa para mantener el silencio y el caos funcionando en segundo plano.',
    winTitle: 'Windows',
    winDesc: 'Instalador nativo con ejecución discreta en segundo plano.',
    winBtn: 'Descargar .exe',
    androidTitle: 'Android',
    androidDesc: 'Aplicación móvil diseñada para permanecer activa en segundo plano.',
    androidBtn: 'Descargar .apk',
    linuxTitle: 'Linux',
    linuxDesc: 'Paquete independiente para escritorio Linux.',
    linuxBtn: 'Descargar',
    privacyTitle: 'Política de Privacidad y Aviso Legal',
    privacySubtitle: 'Cumplimiento del RGPD (UE 2016/679) y minimización de datos.',
    privacyH1: '1. Editor y Responsable',
    privacyP1:
      'Esta aplicación («Please enjoy the silence before the chaos») es un proyecto creativo independiente publicado por Pinou007.',
    privacyH2: '2. Cero recopilación de datos personales',
    privacyP2:
      'No se recopilan correos, nombres, analíticas ni cookies de seguimiento. Todos los cálculos de audio son locales.',
    privacyH3: '3. Preferencias locales',
    privacyP3:
      'Solo el tema (Sistema, Claro u Oscuro) y el idioma se almacenan localmente en tu navegador.',
    privacyH4: '4. Infraestructura de alojamiento',
    privacyP4:
      'Los archivos estáticos se alojan en GitHub Pages y se enrutan mediante Cloudflare para seguridad TLS.',
    privacyH5: '5. Derechos del usuario',
    privacyP5:
      'Puedes borrar el almacenamiento local en cualquier momento o contactar al autor mediante el repositorio oficial de GitHub.',
    errorTitle: 'Página no encontrada',
    errorDesc: 'El silencio que buscas no está aquí.',
    errorBtn: 'Volver al inicio',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Claro',
    themeDark: 'Tema: Oscuro',
    footerNote: 'Please enjoy the silence before the chaos.',
  },
  de: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Startseite',
    navDownload: 'Herunterladen',
    navPrivacy: 'Datenschutz & Rechtliches',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Betritt einen ruhigen Raum scheinbarer Stille—bis plötzliche Geräusche ohne Vorwarnung alles durchbrechen. Einmal verbunden, lässt sich der Ton nicht mehr stummschalten.',
    btnConnect: 'Verbinden',
    btnDownload: 'App laden',
    previewLabel: 'VORSCHAU',
    previewWaiting: 'Geladen: warte auf Sound...',
    btnBack: 'Zurück',
    liveWaitingFile: 'Geladen: warte auf nächsten Sound...',
    liveTapHint: 'Tippe kurz auf den Bildschirm, falls der Browser den Startton blockiert',
    downloadTitle: 'Anwendung herunterladen',
    downloadSubtitle:
      'Installiere die native App, damit das Chaos unbemerkt im Hintergrund weiterläuft.',
    winTitle: 'Windows',
    winDesc: 'Nativer Installer mit System-Tray-Hintergrundbetrieb.',
    winBtn: '.exe laden',
    androidTitle: 'Android',
    androidDesc: 'Mobile App für den aktiven Hintergrundbetrieb.',
    androidBtn: '.apk laden',
    linuxTitle: 'Linux',
    linuxDesc: 'Eigenständiges Archiv für Linux-Systeme.',
    linuxBtn: 'Herunterladen',
    privacyTitle: 'Datenschutzerklärung & Impressum',
    privacySubtitle: 'DSGVO-Konformität (EU 2016/679) und Datensparsamkeit.',
    privacyH1: '1. Herausgeber',
    privacyP1:
      'Diese Anwendung („Please enjoy the silence before the chaos“) ist ein unabhängiges Projekt von Pinou007.',
    privacyH2: '2. Keine Erhebung personenbezogener Daten',
    privacyP2:
      'Es werden keine Namen, E-Mails, Cookies oder Tracking-Analysen erhoben.',
    privacyH3: '3. Lokale Browsereinstellungen',
    privacyP3:
      'Nur Design-Modus (System, Hell, Dunkel) und Sprache werden lokal im Browser gespeichert.',
    privacyH4: '4. Hosting & Infrastruktur',
    privacyP4:
      'Statische Inhalte werden über GitHub Pages und Cloudflare bereitgestellt.',
    privacyH5: '5. Betroffenenrechte (DSGVO)',
    privacyP5:
      'Da keine personenbezogenen Daten gespeichert werden, bestehen keine Nutzerprofile. Kontakt über das GitHub-Repository.',
    errorTitle: 'Seite nicht gefunden',
    errorDesc: 'Die gesuchte Stille existiert hier nicht.',
    errorBtn: 'Zur Startseite',
    themeSystem: 'Design: System',
    themeLight: 'Design: Hell',
    themeDark: 'Design: Dunkel',
    footerNote: 'Please enjoy the silence before the chaos.',
  },
};

export function detectSystemLanguage() {
  const candidates = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const raw of candidates) {
    const code = String(raw).toLowerCase().slice(0, 2);
    if (SUPPORTED_LANGS.includes(code)) return code;
  }
  return 'en';
}

export function getInitialLanguage() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (SUPPORTED_LANGS.includes(q)) return q;
    const saved = window.localStorage.getItem(LANG_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // Ignore storage restriction
  }
  return detectSystemLanguage();
}

export function applyLanguage(lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
  document.documentElement.lang = safeLang;
  const dict = TRANSLATIONS[safeLang] || TRANSLATIONS.en;

  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key]) {
      el.textContent = dict[key];
    }
  }

  try {
    window.localStorage.setItem(LANG_KEY, safeLang);
  } catch {
    // Ignore storage restriction
  }

  const select = document.getElementById('lang-select');
  if (select && select.value !== safeLang) {
    select.value = safeLang;
  }
}

export function t(key) {
  const lang = document.documentElement.lang || getInitialLanguage();
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

export function initLanguageSelector() {
  const initial = getInitialLanguage();
  applyLanguage(initial);

  const select = document.getElementById('lang-select');
  if (select) {
    select.addEventListener('change', (e) => {
      applyLanguage(e.target.value);
    });
  }
}
