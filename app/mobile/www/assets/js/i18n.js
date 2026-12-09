/**
 * Auto-Detecting Multi-Language Module (12 Languages, Full Native Names)
 * Brand name "Please enjoy the silence before the chaos" stays constant.
 */

const LANG_KEY = 'chaos_lang';
export const SUPPORTED_LANGS = ['en', 'fr', 'es', 'de', 'it', 'pt', 'nl', 'pl', 'ru', 'ja', 'ko', 'ar'];

export const TRANSLATIONS = {
  en: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Download',
    navStart: 'Start',
    navPrivacy: 'Privacy & Legal',
    navReport: 'Report a Bug',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Step into a calm, quiet room where peace feels permanent—until sudden, unfiltered noise shatters the stillness at unpredictable moments. Enter at your own risk.',
    btnStart: 'Start',
    btnDownload: 'Download App',
    previewLabel: 'LIVE VIEW',
    previewWaiting: 'Loaded: waiting for sound...',
    btnBack: 'Back',
    btnFullscreenExit: 'Exit Fullscreen',
    btnFullscreenEnter: 'Fullscreen',
    appSettingsBtn: 'Settings',
    liveWaitingFile: 'Loaded: waiting for next chaos sound...',
    liveTapHint: 'Tap anywhere if your browser muted initial playback',
    confirmTitle: 'Before entering the silence',
    confirmCookies:
      'Warning: This website may play sudden, loud, and surprising sound effects without prior notice, trigger screen shake animations, and vibrate mobile devices.',
    confirmLoud:
      'By continuing, you accept strictly functional local storage (cookies/localStorage) used solely to store your theme, language, and volume level.',
    confirmCheckbox:
      'I accept the Terms of Use, Cookies, Loud Sound Warning, 5-year soul lease, Georges consent requirement, and classroom detention disclaimer.',
    confirmAccept: 'Accept & Start',
    confirmCancel: 'Cancel',
    downloadTitle: 'Download the Application',
    downloadSubtitle:
      'Install the standalone application to keep the silence—and sudden chaos—running quietly in the background.',
    winTitle: 'Windows',
    winDesc:
      'Single native installer with built-in Settings for automatic startup at Windows login, silent background tray mode, and language selection.',
    winBtn: 'Download Installer (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Mobile app built to stay awake, vibrate, and play sound in the background.',
    androidBtn: 'Download (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Standalone desktop archive for Linux distributions.',
    linuxBtn: 'Download',
    discordBotTitle: 'Discord Bot — Coming Soon',
    discordBotDesc:
      'Bring synchronized chaos directly into your Discord voice channels. Currently in development.',
    discordBotBtn: 'Invite (Coming Soon)',
    privacyTitle: 'Privacy Policy, Terms & Legal Notice',
    privacySubtitle:
      'Comprehensive GDPR (EU 2016/679) compliance, Terms of Use, classroom liability waiver, and binding whimsical clauses.',
    privacyH1: '1. Publisher, Identity & Scope of Application',
    privacyP1:
      'The website "Please enjoy the silence before the chaos" (available at please-enjoy-the-silence-before-the-chaos.pinou007.fr) and its official Windows, Linux, and Android companion applications are an independent, non-commercial creative software project published by Pinou007 (https://www.pinou007.fr/). Accessing any page, binary, or audio stream constitutes full, unconditional acceptance of all terms below.',
    privacyH2: '2. Strictly Zero Personal Data Collection (Article 25 GDPR)',
    privacyP2:
      'In strict compliance with Privacy by Design and Data Minimization under Regulation (EU) 2016/679 (GDPR), this project collects, records, processes, sells, or transmits zero personal data. No names, email addresses, IP logs, device fingerprints, advertising trackers, or third-party analytics cookies exist anywhere in the codebase.',
    privacyH3: '3. Essential Local Storage & Functional Cookies (Article 6)',
    privacyP3:
      'Only purely technical preferences—your chosen display theme (System, Light, Dark), interface language, volume level (0%–100%), and consent state—are stored locally on your own device via browser localStorage. These values are never transmitted to any server and can be wiped anytime in your browser settings.',
    privacyH4: '4. Five-Year Soul Lease, Inheritance & Companion Consent (Georges)',
    privacyP4:
      'From the exact millisecond you access or use this website or its desktop/mobile applications, you grant the publisher a purely satirical, non-transferable, non-commercial 5-year lease on your immortal soul (automatically extending to your digital heritage if you leave the tab open overnight). Furthermore, usage is strictly conditioned upon obtaining the prior explicit consent of a companion—human, cat, dog, plushie, or imaginary friend—specifically named Georges.',
    privacyH5: '5. Classroom Detention, Work & Real-World Liability Disclaimer',
    privacyP5:
      'Notice to students, interns, and office prank victims: Pinou007 accepts zero responsibility if you get punished, given detention, sent to the principal, yelled at by a teacher, or fired because a loud meme sound fired at 100% volume during a silent exam, lecture, or meeting. You are solely responsible for your speaker volume and your life choices.',
    privacyH6: '6. Loud Audio, Screen Shake & Hardware Vibration Waiver',
    privacyP6:
      'Audio clips trigger unpredictably according to deterministic UTC schedules and may startle listeners. Screen shake animations and device vibrations (navigator.vibrate) are intentional artistic effects. Protect your hearing and adjust your volume slider accordingly.',
    privacyH7: '7. Hosting, Cloudflare DNS & Intellectual Property',
    privacyP7:
      'Static files are hosted via GitHub Pages and routed via Cloudflare DNS infrastructure solely for transport availability under their respective privacy policies. Custom software code and original branding belong to Pinou007; third-party meme sound clips belong to their respective creators.',
    privacyH8: '8. Your Rights Under GDPR (Articles 15–22)',
    privacyP8:
      'Because zero personal data is collected or stored on any server by this project, no user profiles exist to export or erase. For any legal inquiry, takedown notice, or question, contact pinou007.pro@gmail.com, open an issue via our Bug Report page, or consult your national supervisory authority (e.g. CNIL in France).',
    reportTitle: 'Report a Bug or Send Detention Proof',
    reportSubtitle:
      'Fill in the form below to open a pre-filled issue directly on GitHub.',
    reportTopicLabel: 'Category',
    reportCatBug: 'Report a Bug',
    reportCatSound: 'Suggest a Funny Sound',
    reportCatFeature: 'Feature Improvement',
    reportCatDetention: 'Send a Detention / Punishment Photo',
    reportTitleLabel: 'Title',
    reportDescLabel: 'Details (paste image links or describe what happened)',
    reportSubmit: 'Open on GitHub',
    settingsTitle: 'Application Settings',
    settingsLang: 'Language',
    settingsStartup: 'Launch at Windows Startup',
    settingsStartupDesc: 'Automatically starts when you sign in.',
    settingsBg: 'Run in Background (Tray)',
    settingsBgDesc: 'Hides window to taskbar tray on launch.',
    settingsAudio: 'Background Audio Active',
    settingsAudioDesc: 'Allow chaos sounds while minimized.',
    settingsClose: 'Close Settings',
    errorTitle: 'Page not found',
    errorDesc: 'The silence you are looking for does not exist here.',
    errorBtn: 'Back to Home',
    themeSystem: 'Theme: System',
    themeLight: 'Theme: Light',
    themeDark: 'Theme: Dark',
    footerNote: 'Please enjoy the silence before the chaos — Pinou007',
  },
  fr: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Accueil',
    navDownload: 'Télécharger',
    navStart: 'Démarrer',
    navPrivacy: 'Confidentialité & Mentions légales',
    navReport: 'Signaler un bug',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc:
      'Entrez dans un calme presque apaisant, jusqu’à ce que le silence soit brutalement brisé par des sons imprévisibles. Entrez à vos risques et périls.',
    btnStart: 'Démarrer',
    btnDownload: 'Télécharger l’application',
    previewLabel: 'APERÇU',
    previewWaiting: 'Chargé : en attente d’un son...',
    btnBack: 'Retour',
    btnFullscreenExit: 'Quitter le plein écran',
    btnFullscreenEnter: 'Plein écran',
    appSettingsBtn: 'Paramètres',
    liveWaitingFile: 'Chargé : en attente du prochain son...',
    liveTapHint: 'Touchez l’écran si votre navigateur a bloqué le son initial',
    confirmTitle: 'Avant d’entrer dans le silence',
    confirmCookies:
      'Avertissement : ce site web peut diffuser des sons forts et surprenants à tout moment sans prévenir, faire trembler l’écran et vibrer votre téléphone.',
    confirmLoud:
      'Ce site utilise uniquement le stockage local (cookies fonctionnels / localStorage) pour retenir votre thème, votre langue et votre volume.',
    confirmCheckbox:
      'J’accepte les conditions d’utilisation, les cookies fonctionnels, l’avertissement sonore, le don d’âme pour 5 ans, le consentement de Georges et la clause de retenue en classe.',
    confirmAccept: 'Accepter et démarrer',
    confirmCancel: 'Annuler',
    downloadTitle: 'Télécharger l’application',
    downloadSubtitle:
      'Installez l’application unique pour configurer le démarrage automatique, le mode arrière-plan et la langue directement dedans.',
    winTitle: 'Windows',
    winDesc:
      'Installateur Windows unique intégrant les paramètres de lancement au démarrage, de mode arrière-plan et de langue.',
    winBtn: 'Télécharger l’installateur (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Application mobile conçue pour rester active, vibrer et lancer les sons en arrière-plan.',
    androidBtn: 'Télécharger (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Archive autonome pour les distributions Linux.',
    linuxBtn: 'Télécharger',
    discordBotTitle: 'Bot Discord — Coming Soon',
    discordBotDesc:
      'Diffusez le chaos synchronisé directement dans vos salons vocaux Discord. Bientôt disponible.',
    discordBotBtn: 'Inviter (Bientôt)',
    privacyTitle: 'Confidentialité, Conditions & Mentions légales',
    privacySubtitle:
      'Conformité RGPD (UE 2016/679), conditions d’utilisation étendues, clause d’âme et décharge de punition scolaire.',
    privacyH1: '1. Éditeur, Identité & Champ d’application',
    privacyP1:
      'Le site web « Please enjoy the silence before the chaos » (accessible à l’adresse please-enjoy-the-silence-before-the-chaos.pinou007.fr) ainsi que ses applications compagnons Windows, Linux et Android constituent un projet logiciel créatif indépendant à but non lucratif édité par Pinou007 (https://www.pinou007.fr/). Toute visite ou exécution vaut acceptation pleine et entière des présentes conditions.',
    privacyH2: '2. Absence totale de collecte de données personnelles (Article 25 RGPD)',
    privacyP2:
      'Conformément aux principes de protection des données dès la conception et de minimisation du Règlement (UE) 2016/679 (RGPD), aucune donnée personnelle n’est collectée, enregistrée, revendue ou transmise. Aucun nom, e-mail, traceur publicitaire ou outil d’analyse tiers n’est présent dans le code.',
    privacyH3: '3. Stockage local et cookies strictement fonctionnels (Article 6)',
    privacyP3:
      'Seules vos préférences strictement techniques — thème choisi (Système, Clair, Sombre), langue d’affichage, niveau de volume (0 % à 100 %) et validation d’entrée — sont mémorisées localement dans votre navigateur (localStorage). Ces informations ne quittent jamais votre appareil et peuvent être effacées à tout moment.',
    privacyH4: '4. Don d’âme pour 5 ans, héritage & consentement obligatoire de Georges',
    privacyP4:
      'Clause juridique humoristique et impérative : dès l’instant où vous utilisez ce site web ou l’une de ses applications, vous cédez symboliquement et à titre purement satirique votre âme pour une durée ferme de 5 ans à compter de votre visite (clause transmise à votre héritage numérique si vous laissez l’onglet ouvert toute la nuit). De plus, l’accès au service est strictement conditionné à l’obtention préalable du consentement éclairé d’un compagnon — humain, chat, chien, peluche ou ami imaginaire — s’appelant obligatoirement Georges.',
    privacyH5: '5. Punitions en classe, heures de colle & décharge de responsabilité',
    privacyP5:
      'Avertissement solennel aux élèves, étudiants et victimes de blagues en réunion : Pinou007 décline toute responsabilité si vous vous faites punir en classe, coller, confisquer votre téléphone, convoquer chez le proviseur ou renvoyer de cours à cause d’un son fort déclenché à mon insu par cet outil. Vous restez seul responsable de votre volume et de vos choix de vie.',
    privacyH6: '6. Avertissement sonore, tremblement d’écran & vibrations',
    privacyP6:
      'Les sons se déclenchent de manière imprévisible selon un algorithme déterministe basé sur l’heure UTC. Les animations de secousse d’écran et la vibration du téléphone (navigator.vibrate) font partie intégrante de l’expérience humoristique. Protégez vos oreilles via le curseur de volume.',
    privacyH7: '7. Hébergement, DNS Cloudflare & Propriété intellectuelle',
    privacyP7:
      'Les fichiers statiques sont hébergés sur GitHub Pages et acheminés via l’infrastructure DNS de Cloudflare uniquement pour la sécurité et la disponibilité réseau selon leurs politiques respectives.',
    privacyH8: '8. Vos droits RGPD (Articles 15 à 22)',
    privacyP8:
      'Aucune donnée nominative n’étant conservée sur un quelconque serveur, aucun profil utilisateur n’existe. Pour toute question légale, demande de retrait ou réclamation, contactez pinou007.pro@gmail.com, ouvrez un ticket via la page Signaler un bug ou saisissez la CNIL.',
    reportTitle: 'Signaler un bug ou envoyer une preuve de retenue',
    reportSubtitle:
      'Remplissez le formulaire ci-dessous : cela ouvrira directement le ticket prérempli sur GitHub.',
    reportTopicLabel: 'Catégorie',
    reportCatBug: 'Signaler un bug',
    reportCatSound: 'Proposer un son drôle',
    reportCatFeature: 'Idée d’amélioration',
    reportCatDetention: 'Envoyer une image de retenue / punition',
    reportTitleLabel: 'Titre',
    reportDescLabel: 'Détails (collez un lien d’image ou racontez votre punition)',
    reportSubmit: 'Ouvrir sur GitHub',
    settingsTitle: 'Paramètres de l’application',
    settingsLang: 'Langue',
    settingsStartup: 'Lancer au démarrage de Windows',
    settingsStartupDesc: 'Démarre automatiquement à l’ouverture de session.',
    settingsBg: 'Mode arrière-plan (Zone de notification)',
    settingsBgDesc: 'Masque la fenêtre dans la barre des tâches au lancement.',
    settingsAudio: 'Audio en arrière-plan actif',
    settingsAudioDesc: 'Autorise le déclenchement des sons quand la fenêtre est réduite.',
    settingsClose: 'Fermer les paramètres',
    errorTitle: 'Page introuvable',
    errorDesc: 'Le silence que vous cherchez ne se trouve pas ici.',
    errorBtn: 'Retour à l’accueil',
    themeSystem: 'Thème : Système',
    themeLight: 'Thème : Clair',
    themeDark: 'Thème : Sombre',
    footerNote: 'Please enjoy the silence before the chaos — Pinou007',
  },
  es: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Inicio',
    navDownload: 'Descargar',
    navStart: 'Iniciar',
    navPrivacy: 'Privacidad y Legal',
    navReport: 'Reportar un error',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: 'Entra en una calma aparente hasta que sonidos inesperados rompan el silencio sin aviso.',
    btnStart: 'Iniciar',
    btnDownload: 'Descargar App',
    previewLabel: 'VISTA PREVIA',
    previewWaiting: 'Cargado: esperando sonido...',
    btnBack: 'Volver',
    btnFullscreenExit: 'Salir de pantalla completa',
    btnFullscreenEnter: 'Pantalla completa',
    appSettingsBtn: 'Ajustes',
    liveWaitingFile: 'Cargado: esperando el próximo sonido...',
    liveTapHint: 'Toca la pantalla si el navegador bloqueó el audio inicial',
    confirmTitle: 'Antes de entrar al silencio',
    confirmCookies: 'Advertencia: este sitio puede reproducir sonidos fuertes y sorprendentes sin aviso y hacer vibrar tu dispositivo.',
    confirmLoud: 'Aceptas cookies funcionales / almacenamiento local para recordar tu tema, idioma y volumen.',
    confirmCheckbox: 'Acepto las condiciones de uso, cookies, aviso de sonido fuerte, cesión del alma por 5 años, consentimiento de Georges y descargo por castigo en clase.',
    confirmAccept: 'Aceptar e iniciar',
    confirmCancel: 'Cancelar',
    downloadTitle: 'Descargar la aplicación',
    downloadSubtitle: 'Instalador único con ajustes integrados.',
    winTitle: 'Windows',
    winDesc: 'Instalador único con inicio automático, segundo plano e idioma integrados.',
    winBtn: 'Descargar instalador (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Aplicación móvil activa y con vibración en segundo plano.',
    androidBtn: 'Descargar (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Paquete independiente para escritorio Linux.',
    linuxBtn: 'Descargar',
    discordBotTitle: 'Bot de Discord — Próximamente',
    discordBotDesc: 'Lleva el caos sincronizado a tus canales de voz de Discord.',
    discordBotBtn: 'Invitar (Próximamente)',
    privacyTitle: 'Privacidad, Términos y Aviso Legal',
    privacySubtitle: 'Cumplimiento RGPD (UE 2016/679) y cláusulas obligatorias.',
    privacyH1: '1. Editor',
    privacyP1: 'Proyecto independiente publicado por Pinou007 (https://www.pinou007.fr/).',
    privacyH2: '2. Cero datos personales',
    privacyP2: 'Sin rastreadores ni cookies publicitarias.',
    privacyH3: '3. Almacenamiento local',
    privacyP3: 'Solo tema, idioma y volumen se guardan localmente.',
    privacyH4: '4. Cesión del alma (5 años), herencia y consentimiento de Georges',
    privacyP4: 'Al usar el sitio cedes satíricamente tu alma por 5 años y requieres consentimiento de un compañero llamado Georges.',
    privacyH5: '5. Castigos en clase y responsabilidad',
    privacyP5: 'Pinou007 no es responsable si te castigan en clase por un sonido inesperado.',
    privacyH6: '6. Audio fuerte y vibración',
    privacyP6: 'Controla el volumen con el deslizador de 0% a 100%.',
    privacyH7: '7. Alojamiento',
    privacyP7: 'GitHub Pages y Cloudflare DNS.',
    privacyH8: '8. Derechos RGPD',
    privacyP8: 'Contacto: pinou007.pro@gmail.com o GitHub.',
    reportTitle: 'Reportar un error',
    reportSubtitle: 'Abre un ticket prellenado directamente en GitHub.',
    reportTopicLabel: 'Categoría',
    reportCatBug: 'Reportar un error',
    reportCatSound: 'Sugerir sonido gracioso',
    reportCatFeature: 'Mejora',
    reportCatDetention: 'Enviar foto de castigo / parte',
    reportTitleLabel: 'Título',
    reportDescLabel: 'Detalles',
    reportSubmit: 'Abrir en GitHub',
    settingsTitle: 'Ajustes de la aplicación',
    settingsLang: 'Idioma',
    settingsStartup: 'Iniciar con Windows',
    settingsStartupDesc: 'Se ejecuta automáticamente al iniciar sesión.',
    settingsBg: 'Modo en segundo plano',
    settingsBgDesc: 'Se oculta en la bandeja del sistema.',
    settingsAudio: 'Audio activo en segundo plano',
    settingsAudioDesc: 'Permite sonidos mientras está minimizado.',
    settingsClose: 'Cerrar ajustes',
    errorTitle: 'Página no encontrada',
    errorDesc: 'El silencio que buscas no está aquí.',
    errorBtn: 'Volver al inicio',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Claro',
    themeDark: 'Tema: Oscuro',
    footerNote: 'Please enjoy the silence before the chaos — Pinou007',
  },
  de: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Startseite',
    navDownload: 'Herunterladen',
    navStart: 'Starten',
    navPrivacy: 'Datenschutz & Rechtliches',
    navReport: 'Fehler melden',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: 'Betritt einen ruhigen Raum—bis plötzliche Geräusche ohne Vorwarnung die Stille durchbrechen.',
    btnStart: 'Starten',
    btnDownload: 'App laden',
    previewLabel: 'VORSCHAU',
    previewWaiting: 'Geladen: warte auf Sound...',
    btnBack: 'Zurück',
    btnFullscreenExit: 'Vollbild beenden',
    btnFullscreenEnter: 'Vollbild',
    appSettingsBtn: 'Einstellungen',
    liveWaitingFile: 'Geladen: warte auf nächsten Sound...',
    liveTapHint: 'Tippe kurz auf den Bildschirm, falls der Browser den Startton blockiert',
    confirmTitle: 'Vor dem Betreten der Stille',
    confirmCookies: 'Warnung: Diese Website kann unerwartet laute Töne abspielen und Geräte vibrieren lassen.',
    confirmLoud: 'Funktionaler lokaler Speicher wird nur für Design, Sprache und Lautstärke genutzt.',
    confirmCheckbox: 'Ich akzeptiere Nutzungsbedingungen, Cookies, Lautstärkewarnung, 5-Jahres-Seelenklausel, Zustimmung von Georges und Schulstrafen-Haftungsausschluss.',
    confirmAccept: 'Akzeptieren & Starten',
    confirmCancel: 'Abbrechen',
    downloadTitle: 'Anwendung herunterladen',
    downloadSubtitle: 'Einzelner Installer mit integrierten Einstellungen.',
    winTitle: 'Windows',
    winDesc: 'Einzelner Installer mit Autostart-, Hintergrund- und Spracheinstellungen.',
    winBtn: 'Installer laden (.exe)',
    androidTitle: 'Android',
    androidDesc: 'Mobile App mit Hintergrundbetrieb und Vibration.',
    androidBtn: 'Herunterladen (.apk)',
    linuxTitle: 'Linux',
    linuxDesc: 'Eigenständiges Archiv für Linux-Systeme.',
    linuxBtn: 'Herunterladen',
    discordBotTitle: 'Discord-Bot — Demnächst',
    discordBotDesc: 'Synchronisiertes Chaos bald direkt in deinen Discord-Sprachkanälen.',
    discordBotBtn: 'Einladen (Bald)',
    privacyTitle: 'Datenschutzerklärung & Rechtliches',
    privacySubtitle: 'DSGVO-Konformität (EU 2016/679) und Pflichthinweise.',
    privacyH1: '1. Herausgeber',
    privacyP1: 'Unabhängiges Projekt von Pinou007 (https://www.pinou007.fr/).',
    privacyH2: '2. Keine personenbezogenen Daten',
    privacyP2: 'Keine Tracking-Cookies oder Analysen.',
    privacyH3: '3. Lokale Einstellungen',
    privacyP3: 'Nur Design, Sprache und Lautstärke werden lokal gespeichert.',
    privacyH4: '4. 5-Jahres-Seelenklausel, Erbe & Georges',
    privacyP4: 'Satirische 5-Jahres-Seelenüberlassung inklusive Zustimmung eines Begleiters namens Georges.',
    privacyH5: '5. Keine Haftung bei Nachsitzen / Schulstrafen',
    privacyP5: 'Pinou007 haftet nicht, falls du wegen dieser Website im Unterricht bestraft wirst.',
    privacyH6: '6. Laute Töne & Vibration',
    privacyP6: 'Regle die Lautstärke stufenlos zwischen 0 % und 100 %.',
    privacyH7: '7. Hosting',
    privacyP7: 'GitHub Pages und Cloudflare DNS.',
    privacyH8: '8. DSGVO-Rechte',
    privacyP8: 'Kontakt: pinou007.pro@gmail.com oder GitHub.',
    reportTitle: 'Fehler melden',
    reportSubtitle: 'Öffnet ein vorausgefülltes GitHub-Issue.',
    reportTopicLabel: 'Kategorie',
    reportCatBug: 'Fehler melden',
    reportCatSound: 'Lustigen Sound vorschlagen',
    reportCatFeature: 'Verbesserung',
    reportCatDetention: 'Foto von Nachsitzen / Strafe senden',
    reportTitleLabel: 'Titel',
    reportDescLabel: 'Beschreibung',
    reportSubmit: 'Auf GitHub öffnen',
    settingsTitle: 'Anwendungseinstellungen',
    settingsLang: 'Sprache',
    settingsStartup: 'Mit Windows starten',
    settingsStartupDesc: 'Startet automatisch bei der Anmeldung.',
    settingsBg: 'Im Hintergrund starten (Tray)',
    settingsBgDesc: 'Minimiert in die Taskleiste beim Start.',
    settingsAudio: 'Hintergrund-Audio aktiv',
    settingsAudioDesc: 'Erlaubt Sounds im Hintergrund.',
    settingsClose: 'Schließen',
    errorTitle: 'Seite nicht gefunden',
    errorDesc: 'Die gesuchte Stille existiert hier nicht.',
    errorBtn: 'Zur Startseite',
    themeSystem: 'Design: System',
    themeLight: 'Design: Hell',
    themeDark: 'Design: Dunkel',
    footerNote: 'Please enjoy the silence before the chaos — Pinou007',
  },
  it: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Scarica',
    navStart: 'Avvia',
    navPrivacy: 'Privacy e Note Legali',
    navReport: 'Segnala un bug',
    btnStart: 'Avvia',
    btnDownload: 'Scarica App',
    btnBack: 'Indietro',
    btnFullscreenExit: 'Esci da schermo intero',
    btnFullscreenEnter: 'Schermo intero',
    appSettingsBtn: 'Impostazioni',
    confirmCheckbox: 'Accetto termini, cookie, avviso audio, cessione anima per 5 anni, consenso di Georges e clausola punizione scolastica.',
    confirmAccept: 'Accetta e Avvia',
    confirmCancel: 'Annulla',
    discordBotTitle: 'Bot Discord — Prossimamente',
    discordBotBtn: 'Invita (Presto)',
    reportCatDetention: 'Invia foto di punizione / nota',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Chiaro',
    themeDark: 'Tema: Scuro',
  },
  pt: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Início',
    navDownload: 'Baixar',
    navStart: 'Iniciar',
    navPrivacy: 'Privacidade e Legal',
    navReport: 'Reportar bug',
    btnStart: 'Iniciar',
    btnDownload: 'Baixar App',
    btnBack: 'Voltar',
    btnFullscreenExit: 'Sair da tela cheia',
    btnFullscreenEnter: 'Tela cheia',
    appSettingsBtn: 'Configurações',
    confirmCheckbox: 'Aceito termos, cookies, aviso sonoro, cessão da alma por 5 anos, consentimento de Georges e isenção por detenção escolar.',
    confirmAccept: 'Aceitar e Iniciar',
    confirmCancel: 'Cancelar',
    discordBotTitle: 'Bot do Discord — Em breve',
    discordBotBtn: 'Convidar (Em breve)',
    reportCatDetention: 'Enviar foto de detenção / castigo',
    themeSystem: 'Tema: Sistema',
    themeLight: 'Tema: Claro',
    themeDark: 'Tema: Escuro',
  },
  nl: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Home',
    navDownload: 'Downloaden',
    navStart: 'Starten',
    navPrivacy: 'Privacy & Juridisch',
    navReport: 'Bug melden',
    btnStart: 'Starten',
    btnDownload: 'App downloaden',
    btnBack: 'Terug',
    btnFullscreenExit: 'Volledig scherm sluiten',
    btnFullscreenEnter: 'Volledig scherm',
    appSettingsBtn: 'Instellingen',
    confirmCheckbox: 'Ik accepteer voorwaarden, cookies, geluidswaarschuwing, 5-jarige zielclausule, toestemming van Georges en nablijf-vrijwaring.',
    confirmAccept: 'Accepteren & Starten',
    confirmCancel: 'Annuleren',
    discordBotTitle: 'Discord Bot — Binnenkort',
    discordBotBtn: 'Uitnodigen (Binnenkort)',
    reportCatDetention: 'Foto van strafwerk / nablijven sturen',
    themeSystem: 'Thema: Systeem',
    themeLight: 'Thema: Licht',
    themeDark: 'Thema: Donker',
  },
  pl: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Start',
    navDownload: 'Pobierz',
    navStart: 'Start',
    navPrivacy: 'Prywatność i Prawo',
    navReport: 'Zgłoś błąd',
    btnStart: 'Start',
    btnDownload: 'Pobierz aplikację',
    btnBack: 'Wróć',
    btnFullscreenExit: 'Zamknij pełny ekran',
    btnFullscreenEnter: 'Pełny ekran',
    appSettingsBtn: 'Ustawienia',
    confirmCheckbox: 'Akceptuję regulamin, cookies, ostrzeżenie o głośnym dźwięku, 5-letnie oddanie duszy, zgodę Georgesa i brak odpowiedzialności za karę w klasie.',
    confirmAccept: 'Akceptuj i Startuj',
    confirmCancel: 'Anuluj',
    discordBotTitle: 'Bot Discord — Wkrótce',
    discordBotBtn: 'Zaproś (Wkrótce)',
    reportCatDetention: 'Wyślij zdjęcie kary / uwagi szkolnej',
    themeSystem: 'Motyw: System',
    themeLight: 'Motyw: Jasny',
    themeDark: 'Motyw: Ciemny',
  },
  ru: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'Главная',
    navDownload: 'Скачать',
    navStart: 'Старт',
    navPrivacy: 'Конфиденциальность и Право',
    navReport: 'Сообщить об ошибке',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: 'Шагните в тихую комнату, где покой кажется вечным — пока внезапный громкий звук не нарушит тишину.',
    btnStart: 'Старт',
    btnDownload: 'Скачать приложение',
    btnBack: 'Назад',
    btnFullscreenExit: 'Выйти из полного экрана',
    btnFullscreenEnter: 'На весь экран',
    appSettingsBtn: 'Настройки',
    confirmAccept: 'Принять и начать',
    confirmCancel: 'Отмена',
    discordBotTitle: 'Discord Бот — Скоро',
    discordBotBtn: 'Пригласить (Скоро)',
    themeSystem: 'Тема: Системная',
    themeLight: 'Тема: Светлая',
    themeDark: 'Тема: Тёмная',
  },
  ja: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'ホーム',
    navDownload: 'ダウンロード',
    navStart: 'スタート',
    navPrivacy: 'プライバシーと法的事項',
    navReport: 'バグを報告',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: '永遠に続くかのような静寂の中で、突然鳴り響く予想外の爆音をお楽しみください。',
    btnStart: 'スタート',
    btnDownload: 'アプリを入手',
    btnBack: '戻る',
    btnFullscreenExit: '全画面を終了',
    btnFullscreenEnter: '全画面',
    appSettingsBtn: '設定',
    confirmAccept: '同意して開始',
    confirmCancel: 'キャンセル',
    discordBotTitle: 'Discord Bot — 近日公開',
    discordBotBtn: '招待 (近日公開)',
    themeSystem: 'テーマ: システム',
    themeLight: 'テーマ: ライト',
    themeDark: 'テーマ: ダーク',
  },
  ko: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: '홈',
    navDownload: '다운로드',
    navStart: '시작',
    navPrivacy: '개인정보 및 법적 고지',
    navReport: '버그 신고',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: '영원할 것만 같은 고요함 속에서 예고 없이 터지는 갑작스러운 소음을 경험하세요.',
    btnStart: '시작',
    btnDownload: '앱 다운로드',
    btnBack: '뒤로',
    btnFullscreenExit: '전체 화면 종료',
    btnFullscreenEnter: '전체 화면',
    appSettingsBtn: '설정',
    confirmAccept: '동의 및 시작',
    confirmCancel: '취소',
    discordBotTitle: 'Discord 봇 — 출시 예정',
    discordBotBtn: '초대 (예정)',
    themeSystem: '테마: 시스템',
    themeLight: '테마: 라이트',
    themeDark: '테마: 다크',
  },
  ar: {
    brandName: 'Please enjoy the silence before the chaos',
    navHome: 'الرئيسية',
    navDownload: 'تحميل',
    navStart: 'ابدأ',
    navPrivacy: 'الخصوصية والشروط القانونية',
    navReport: 'الإبلاغ عن خطأ',
    heroTitle: 'Please enjoy the silence before the chaos.',
    heroDesc: 'ادخل إلى غرفة هادئة حيث يبدو السكون أبديًا، حتى تكسر الأصوات المفاجئة الصمت دون إنذار.',
    btnStart: 'ابدأ',
    btnDownload: 'تحميل التطبيق',
    btnBack: 'رجوع',
    btnFullscreenExit: 'إنهاء ملء الشاشة',
    btnFullscreenEnter: 'ملء الشاشة',
    appSettingsBtn: 'الإعدادات',
    confirmAccept: 'موافق وابدأ',
    confirmCancel: 'إلغاء',
    discordBotTitle: 'بوت ديسكورد — قريبًا',
    discordBotBtn: 'دعوة (قريبًا)',
    themeSystem: 'المظهر: النظام',
    themeLight: 'المظهر: فاتح',
    themeDark: 'المظهر: داكن',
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
  document.documentElement.dir = safeLang === 'ar' ? 'rtl' : 'ltr';
  const dict = TRANSLATIONS[safeLang] || TRANSLATIONS.en;

  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    const text = dict[key] || TRANSLATIONS.en[key];
    if (text) el.textContent = text;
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
  const appSelect = document.getElementById('app-lang-select');
  if (appSelect && appSelect.value !== safeLang) {
    appSelect.value = safeLang;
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
