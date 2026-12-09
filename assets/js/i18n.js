/**
 * Auto-Detecting Multi-Language Module (8 Languages, Full Language Names)
 * Brand name "Please enjoy the silence before the chaos" always stays identical.
 */

const LANG_KEY = 'chaos_lang';
export const SUPPORTED_LANGS = ['en', 'fr', 'es', 'de', 'it', 'pt', 'nl', 'pl'];

export const TRANSLATIONS = {
  en: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Download',
    navPrivacy: 'Privacy & Legal',
    navDocs: 'Docs',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Step into a calm, quiet room where peace feels permanent—until sudden, unfiltered noise shatters the stillness at unpredictable moments. Enter at your own risk; once inside, the volume stays open.',
    btnStart: 'Start',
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
    winDesc: 'Native Windows application with system tray persistence and optional auto-start at login.',
    winBtn: 'Download Installer (.exe)',
    winBgBtn: 'Background Startup Edition (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Mobile app built to stay awake and play sound in the background.',
    androidBtn: 'Download (.apk)',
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
      'To preserve your display comfort, only your optional interface language and theme choice (System, Light, Dark) are stored locally in your browser via localStorage. This technical state never leaves your device and can be cleared anytime in browser settings.',
    privacyH4: '4. Hosting & Third-Party Infrastructure',
    privacyP4:
      'Static files are served via GitHub Pages and routed through Cloudflare DNS/CDN infrastructure, which may process standard transient network routing metadata solely for transport security and DDoS protection under their respective privacy policies.',
    privacyH5: '5. Your Rights Under GDPR (Articles 15–22)',
    privacyP5:
      'Because no personal data is collected or stored by this application, no user profiles exist to export or erase. Should you have any privacy inquiry or wish to lodge a complaint, you may contact the publisher via GitHub or consult your national supervisory authority (such as the CNIL in France).',
    errorTitle: 'Page not found',
    errorDesc: 'The silence you are looking for does not exist here.',
    errorBtn: 'Back to Home',
    themeSystem: 'Theme: System',
    themeLight: 'Theme: Light',
    themeDark: 'Theme: Dark',
    footerNote: 'Please enjoy the silence before the chaos — Created by Pinou007.',
  },
  fr: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Accueil',
    navDownload: 'Télécharger',
    navPrivacy: 'Confidentialité & Mentions légales',
    navDocs: 'Documentation',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Entrez dans un calme presque apaisant, jusqu’à ce que le silence soit brutalement brisé par des sons imprévisibles. Une fois à l’intérieur, impossible de couper le son ou de mettre en pause.',
    btnStart: 'Démarrer',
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
    winDesc: 'Application Windows native avec zone de notification et option de lancement automatique au démarrage.',
    winBtn: 'Télécharger l’installateur (.exe)',
    winBgBtn: 'Version Arrière-plan Démarrage (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Application mobile conçue pour rester active en arrière-plan.',
    androidBtn: 'Télécharger (.apk)',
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
      'Seuls votre choix de thème (Système, Clair, Sombre) et votre langue d’affichage sont conservés localement dans votre navigateur (localStorage). Ces paramètres ne quittent jamais votre appareil et peuvent être effacés à tout moment.',
    privacyH4: '4. Hébergement & Infrastructure réseau',
    privacyP4:
      'Les fichiers statiques sont hébergés sur GitHub Pages et acheminés via Cloudflare afin d’assurer la sécurité TLS et la disponibilité technique du service, selon leurs propres politiques de confidentialité.',
    privacyH5: '5. Vos droits RGPD (Articles 15 à 22)',
    privacyP5:
      'Aucune donnée nominative n’étant collectée, aucun profil utilisateur n’existe. Pour toute question légale ou réclamation, vous pouvez contacter l’éditeur via le dépôt GitHub du projet ou saisir la CNIL.',
    errorTitle: 'Page introuvable',
    errorDesc: 'Le silence que vous cherchez ne se trouve pas ici.',
    errorBtn: 'Retour à l’accueil',
    themeSystem: 'Thème : Système',
    themeLight: 'Thème : Clair',
    themeDark: 'Thème : Sombre',
    footerNote: 'Please enjoy the silence before the chaos — Créé par Pinou007.',
  },
  es: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Inicio',
    navDownload: 'Descargar',
    navPrivacy: 'Privacidad y Legal',
    navDocs: 'Documentación',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Adéntrate en una calma aparente hasta que el silencio se rompa sin previo aviso con sonidos inesperados. Una vez dentro, no podrás silenciar ni detener la experiencia.',
    btnStart: 'Iniciar',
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
    winDesc: 'Aplicación nativa con ejecución en bandeja y opción de inicio automático.',
    winBtn: 'Descargar instalador (.exe)',
    winBgBtn: 'Edición Segundo Plano (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Aplicación móvil diseñada para permanecer activa en segundo plano.',
    androidBtn: 'Descargar (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Paquete independiente para escritorio Linux.',
    linuxBtn: 'Descargar',
    privacyTitle: 'Política de Privacidad y Aviso Legal',
    privacySubtitle: 'Cumplimiento del RGPD (UE 2016/679) y minimización de datos.',
    privacyH1: '1. Editor y Responsable',
    privacyP1: 'Proyecto creativo independiente publicado por Pinou007.',
    privacyH2: '2. Cero recopilación de datos personales',
    privacyP2: 'No se recopilan correos, nombres, analíticas ni cookies de seguimiento.',
    privacyH3: '3. Preferencias locales',
    privacyP3: 'Solo el tema y el idioma se almacenan localmente en tu navegador.',
    privacyH4: '4. Infraestructura de alojamiento',
    privacyP4: 'Alojado en GitHub Pages y enrutado mediante Cloudflare.',
    privacyH5: '5. Derechos del usuario',
    privacyP5: 'Contacto a través del repositorio oficial de GitHub.',
    errorTitle: 'Página no encontrada',
    errorDesc: 'El silencio que buscas no está aquí.',
    errorBtn: 'Volver al inicio',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Claro',
    themeDark: 'Tema: Oscuro',
    footerNote: 'Please enjoy the silence before the chaos — Creado por Pinou007.',
  },
  de: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Startseite',
    navDownload: 'Herunterladen',
    navPrivacy: 'Datenschutz & Rechtliches',
    navDocs: 'Dokumentation',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Betritt einen ruhigen Raum scheinbarer Stille—bis plötzliche Geräusche ohne Vorwarnung alles durchbrechen. Einmal gestartet, lässt sich der Ton nicht mehr stummschalten.',
    btnStart: 'Starten',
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
    winDesc: 'Nativer Windows-Installer mit System-Tray und Autostart-Option.',
    winBtn: 'Installer laden (.exe)',
    winBgBtn: 'Hintergrund-Edition (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Mobile App für den aktiven Hintergrundbetrieb.',
    androidBtn: 'Herunterladen (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Eigenständiges Archiv für Linux-Systeme.',
    linuxBtn: 'Herunterladen',
    privacyTitle: 'Datenschutzerklärung & Impressum',
    privacySubtitle: 'DSGVO-Konformität (EU 2016/679) und Datensparsamkeit.',
    privacyH1: '1. Herausgeber',
    privacyP1: 'Unabhängiges Projekt von Pinou007.',
    privacyH2: '2. Keine Erhebung personenbezogener Daten',
    privacyP2: 'Es werden keine Cookies oder Tracking-Analysen erhoben.',
    privacyH3: '3. Lokale Browsereinstellungen',
    privacyP3: 'Nur Design-Modus und Sprache werden lokal im Browser gespeichert.',
    privacyH4: '4. Hosting & Infrastruktur',
    privacyP4: 'Bereitgestellt über GitHub Pages und Cloudflare.',
    privacyH5: '5. Betroffenenrechte (DSGVO)',
    privacyP5: 'Kontakt über das GitHub-Repository.',
    errorTitle: 'Seite nicht gefunden',
    errorDesc: 'Die gesuchte Stille existiert hier nicht.',
    errorBtn: 'Zur Startseite',
    themeSystem: 'Design: System',
    themeLight: 'Design: Hell',
    themeDark: 'Design: Dunkel',
    footerNote: 'Please enjoy the silence before the chaos — Von Pinou007.',
  },
  it: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Scarica',
    navPrivacy: 'Privacy e Note Legali',
    navDocs: 'Documenti',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Entra in una stanza silenziosa dove la quiete sembra eterna—finché rumori improvvisi non spezzano la calma senza preavviso.',
    btnStart: 'Avvia',
    btnDownload: 'Scarica App',
    previewLabel: 'ANTEPRIMA',
    previewWaiting: 'Caricato: in attesa di suono...',
    btnBack: 'Indietro',
    liveWaitingFile: 'Caricato: in attesa del prossimo suono...',
    liveTapHint: 'Tocca lo schermo se il browser ha bloccato l’audio iniziale',
    downloadTitle: 'Scarica l’applicazione',
    downloadSubtitle: 'Installa l’app nativa per mantenere il caos attivo in background.',
    winTitle: 'Windows',
    winDesc: 'Installer nativo con icona nella barra e avvio automatico opzionale.',
    winBtn: 'Scarica Installer (.exe)',
    winBgBtn: 'Edizione Background (.exe)',
    androidTitle: 'Android',
    androidDesc: 'App mobile attiva in background.',
    androidBtn: 'Scarica (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Archivio standalone per distribuzioni Linux.',
    linuxBtn: 'Scarica',
    privacyTitle: 'Privacy e Note Legali',
    privacySubtitle: 'Conformità GDPR (UE 2016/679).',
    privacyH1: '1. Editore',
    privacyP1: 'Progetto indipendente pubblicato da Pinou007.',
    privacyH2: '2. Nessuna raccolta di dati personali',
    privacyP2: 'Zero cookie e zero tracciamento.',
    privacyH3: '3. Preferenze locali',
    privacyP3: 'Solo tema e lingua vengono salvati localmente nel browser.',
    privacyH4: '4. Infrastruttura',
    privacyP4: 'Ospitato su GitHub Pages con instradamento Cloudflare.',
    privacyH5: '5. Diritti GDPR',
    privacyP5: 'Contatto tramite repository GitHub ufficiale.',
    errorTitle: 'Pagina non trovata',
    errorDesc: 'Il silenzio che cerchi non esiste qui.',
    errorBtn: 'Torna alla Home',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Chiaro',
    themeDark: 'Tema: Scuro',
    footerNote: 'Please enjoy the silence before the chaos — Creato da Pinou007.',
  },
  pt: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Início',
    navDownload: 'Baixar',
    navPrivacy: 'Privacidade e Legal',
    navDocs: 'Documentação',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Entre em uma sala tranquila onde a paz parece permanente—até que ruídos repentinos quebrem o silêncio sem aviso.',
    btnStart: 'Iniciar',
    btnDownload: 'Baixar App',
    previewLabel: 'PRÉVIA',
    previewWaiting: 'Carregado: aguardando som...',
    btnBack: 'Voltar',
    liveWaitingFile: 'Carregado: aguardando próximo som...',
    liveTapHint: 'Toque na tela se o navegador bloqueou o som inicial',
    downloadTitle: 'Baixar o Aplicativo',
    downloadSubtitle: 'Instale o aplicativo nativo para manter o caos rodando em segundo plano.',
    winTitle: 'Windows',
    winDesc: 'Instalador nativo com bandeja do sistema e inicialização automática opcional.',
    winBtn: 'Baixar Instalador (.exe)',
    winBgBtn: 'Edição Segundo Plano (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Aplicativo móvel ativo em segundo plano.',
    androidBtn: 'Baixar (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Arquivo independente para distribuições Linux.',
    linuxBtn: 'Baixar',
    privacyTitle: 'Privacidade e Aviso Legal',
    privacySubtitle: 'Conformidade com RGPD.',
    privacyH1: '1. Publicador',
    privacyP1: 'Projeto independente publicado por Pinou007.',
    privacyH2: '2. Zero coleta de dados pessoais',
    privacyP2: 'Sem cookies ou rastreadores.',
    privacyH3: '3. Preferências locais',
    privacyP3: 'Apenas tema e idioma são armazenados localmente no navegador.',
    privacyH4: '4. Infraestrutura',
    privacyP4: 'Hospedado no GitHub Pages via Cloudflare.',
    privacyH5: '5. Direitos do usuário',
    privacyP5: 'Contato via repositório oficial no GitHub.',
    errorTitle: 'Página não encontrada',
    errorDesc: 'O silêncio que você procura não está aqui.',
    errorBtn: 'Voltar ao Início',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Claro',
    themeDark: 'Tema: Escuro',
    footerNote: 'Please enjoy the silence before the chaos — Por Pinou007.',
  },
  nl: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Downloaden',
    navPrivacy: 'Privacy & Juridisch',
    navDocs: 'Documentatie',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Stap binnen in een stille ruimte waar rust blijvend lijkt—tot onverwachte geluiden de stilte plotseling doorbreken.',
    btnStart: 'Starten',
    btnDownload: 'App downloaden',
    previewLabel: 'VOORBEELD',
    previewWaiting: 'Geladen: wachten op geluid...',
    btnBack: 'Terug',
    liveWaitingFile: 'Geladen: wachten op volgend geluid...',
    liveTapHint: 'Tik op het scherm als je browser het eerste geluid blokkeerde',
    downloadTitle: 'Applicatie downloaden',
    downloadSubtitle: 'Installeer de native app zodat de chaos op de achtergrond blijft draaien.',
    winTitle: 'Windows',
    winDesc: 'Native Windows-installatieprogramma met systeemvak en automatische start.',
    winBtn: 'Installer downloaden (.exe)',
    winBgBtn: 'Achtergrond-editie (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Mobiele app die actief blijft op de achtergrond.',
    androidBtn: 'Downloaden (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Zelfstandig archief voor Linux.',
    linuxBtn: 'Downloaden',
    privacyTitle: 'Privacybeleid & Juridisch',
    privacySubtitle: 'AVG (GDPR) naleving en gegevensminimalisatie.',
    privacyH1: '1. Uitgever',
    privacyP1: 'Onafhankelijk project door Pinou007.',
    privacyH2: '2. Geen persoonsgegevens',
    privacyP2: 'Geen cookies of trackers.',
    privacyH3: '3. Lokale voorkeuren',
    privacyP3: 'Alleen thema en taal worden lokaal opgeslagen.',
    privacyH4: '4. Hosting',
    privacyP4: 'Gehost op GitHub Pages en Cloudflare.',
    privacyH5: '5. Rechten',
    privacyP5: 'Contact via de officiële GitHub-repository.',
    errorTitle: 'Pagina niet gevonden',
    errorDesc: 'De stilte die je zoekt bestaat hier niet.',
    errorBtn: 'Terug naar Home',
    themeSystem: 'Thema: Systeem',
    themeLight: 'Thema: Licht',
    themeDark: 'Thema: Donker',
    footerNote: 'Please enjoy the silence before the chaos — Door Pinou007.',
  },
  pl: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Start',
    navDownload: 'Pobierz',
    navPrivacy: 'Prywatność i Prawo',
    navDocs: 'Dokumentacja',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Wejdź do spokojnego pokoju, gdzie cisza wydaje się wieczna—aż nagłe, nieoczekiwane dźwięki przerwą ją bez ostrzeżenia.',
    btnStart: 'Start',
    btnDownload: 'Pobierz aplikację',
    previewLabel: 'PODGLĄD',
    previewWaiting: 'Załadowano: oczekiwanie na dźwięk...',
    btnBack: 'Wróć',
    liveWaitingFile: 'Załadowano: oczekiwanie na kolejny dźwięk...',
    liveTapHint: 'Dotknij ekranu, jeśli przeglądarka zablokowała początkowy dźwięk',
    downloadTitle: 'Pobierz aplikację',
    downloadSubtitle: 'Zainstaluj natywną aplikację, aby działała cicho w tle.',
    winTitle: 'Windows',
    winDesc: 'Natywny instalator z zasobnikiem systemowym i opcją autostartu.',
    winBtn: 'Pobierz instalator (.exe)',
    winBgBtn: 'Wersja w tle (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Aplikacja mobilna działająca w tle.',
    androidBtn: 'Pobierz (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Samodzielne archiwum dla systemu Linux.',
    linuxBtn: 'Pobierz',
    privacyTitle: 'Polityka prywatności i informacje prawne',
    privacySubtitle: 'Zgodność z RODO (UE 2016/679).',
    privacyH1: '1. Wydawca',
    privacyP1: 'Niezależny projekt stworzony przez Pinou007.',
    privacyH2: '2. Brak zbierania danych osobowych',
    privacyP2: 'Brak plików cookie i narzędzi śledzących.',
    privacyH3: '3. Preferencje lokalne',
    privacyP3: 'Tylko motyw i język są zapisywane lokalnie w przeglądarce.',
    privacyH4: '4. Infrastruktura',
    privacyP4: 'GitHub Pages oraz Cloudflare.',
    privacyH5: '5. Prawa użytkownika',
    privacyP5: 'Kontakt poprzez oficjalne repozytorium GitHub.',
    errorTitle: 'Nie znaleziono strony',
    errorDesc: 'Cisza, której szukasz, nie istnieje tutaj.',
    errorBtn: 'Powrót na stronę główną',
    themeSystem: 'Motyw: System',
    themeLight: 'Motyw: Jasny',
    themeDark: 'Motyw: Ciemny',
    footerNote: 'Please enjoy the silence before the chaos — Autor: Pinou007.',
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

export function initLanguageSelector(onAfterChange) {
  const initial = getInitialLanguage();
  applyLanguage(initial);

  const select = document.getElementById('lang-select');
  if (select) {
    select.addEventListener('change', (e) => {
      applyLanguage(e.target.value);
      if (typeof onAfterChange === 'function') onAfterChange();
    });
  }
}
