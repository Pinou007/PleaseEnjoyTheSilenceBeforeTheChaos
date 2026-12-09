/**
 * Electron Desktop Application (v1.3.0 — Full Name, Single Installer, In-Window Settings)
 */

const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const BUNDLED_WEB = path.join(__dirname, 'web');
const DEV_ROOT = path.resolve(__dirname, '..', '..');
const WEB_ROOT = fs.existsSync(path.join(BUNDLED_WEB, 'live.html')) ? BUNDLED_WEB : DEV_ROOT;

const PNG_ICON = path.join(WEB_ROOT, 'assets', 'icons', 'icon-192.png');
const ICO_ICON = path.join(WEB_ROOT, 'assets', 'icons', 'icon.ico');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/opus',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.webm': 'audio/webm',
};

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let localServer = null;
let localBaseUrl = null;
let currentSettings = null;

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function loadSettings() {
  const sysLang = (app.getLocale() || 'en').slice(0, 2).toLowerCase();
  const defaults = {
    startAtLogin: false,
    startInBackground: false,
    backgroundAudioEnabled: true,
    volume: 1.0,
    lang: TRAY_I18N[sysLang] ? sysLang : 'en',
  };
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function saveSettings(next) {
  currentSettings = { ...currentSettings, ...next };
  if (typeof currentSettings.volume === 'number') {
    currentSettings.volume = Math.min(1.0, Math.max(0.0, currentSettings.volume));
  }

  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    fs.writeFileSync(getSettingsPath(), JSON.stringify(currentSettings, null, 2), 'utf8');
  } catch {
    // Ignore write failure
  }

  try {
    const loginArgs = currentSettings.startInBackground ? ['--background'] : [];
    app.setLoginItemSettings({
      openAtLogin: Boolean(currentSettings.startAtLogin),
      args: loginArgs,
    });
  } catch {
    // Ignore unsupported platform errors
  }

  applyAudioToggleToWindow();
  if (mainWindow && !mainWindow.isDestroyed() && typeof next.volume === 'number') {
    mainWindow.webContents.send('chaos:volume-changed', currentSettings.volume);
  }
  refreshTrayMenu();
  return currentSettings;
}

function loadAppIcon() {
  try {
    const chosen = process.platform === 'win32' && fs.existsSync(ICO_ICON) ? ICO_ICON : PNG_ICON;
    const img = nativeImage.createFromPath(chosen);
    if (!img.isEmpty()) return img;
  } catch {
    // Fallback empty icon
  }
  return nativeImage.createEmpty();
}

function resolveSafeStaticPath(requestPath) {
  const cleanUrl = decodeURIComponent((requestPath || '/').split('?')[0]);
  const rel = cleanUrl === '/' ? 'live.html' : cleanUrl.replace(/^\/+/, '');
  const target = path.resolve(WEB_ROOT, rel);
  if (target !== WEB_ROOT && !target.startsWith(WEB_ROOT + path.sep)) return null;
  return target;
}

function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveSafeStaticPath(req.url);
      if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('404');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(target).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      localServer = server;
      localBaseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve(localBaseUrl);
    });
  });
}

function applyAudioToggleToWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.setAudioMuted(!currentSettings.backgroundAudioEnabled);
}

async function createMainWindow() {
  const startHidden = process.argv.includes('--background') || Boolean(currentSettings.startInBackground);
  const icon = loadAppIcon();

  mainWindow = new BrowserWindow({
    width: 960,
    height: 660,
    minWidth: 400,
    minHeight: 460,
    show: !startHidden,
    title: 'Please enjoy the silence before the chaos',
    icon,
    backgroundColor: '#09090b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  await mainWindow.loadURL(`${localBaseUrl}/live.html`);
  applyAudioToggleToWindow();

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function openSettingsInWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.show();
  mainWindow.focus();
  mainWindow.webContents.send('chaos:open-settings');
}

const TRAY_I18N = {
  en: { open: 'Open Live View', settings: 'Settings', startup: 'Start at Windows Login', bg: 'Background Mode', audio: 'Background Audio Active', volume: 'Volume', quit: 'Quit' },
  fr: { open: 'Ouvrir le direct', settings: 'Paramètres', startup: 'Lancer au démarrage de Windows', bg: 'Mode arrière-plan', audio: 'Audio en arrière-plan actif', volume: 'Volume', quit: 'Quitter' },
  es: { open: 'Abrir en vivo', settings: 'Configuración', startup: 'Iniciar con Windows', bg: 'Modo segundo plano', audio: 'Audio en segundo plano activo', volume: 'Volumen', quit: 'Salir' },
  de: { open: 'Live-Ansicht öffnen', settings: 'Einstellungen', startup: 'Mit Windows starten', bg: 'Hintergrundmodus', audio: 'Hintergrund-Audio aktiv', volume: 'Lautstärke', quit: 'Beenden' },
  it: { open: 'Apri Live', settings: 'Impostazioni', startup: 'Avvia con Windows', bg: 'Modalità background', audio: 'Audio in background attivo', volume: 'Volume', quit: 'Esci' },
  pt: { open: 'Abrir ao vivo', settings: 'Configurações', startup: 'Iniciar com o Windows', bg: 'Modo segundo plano', audio: 'Áudio em segundo plano ativo', volume: 'Volume', quit: 'Sair' },
  nl: { open: 'Live-weergave openen', settings: 'Instellingen', startup: 'Starten met Windows', bg: 'Achtergrondmodus', audio: 'Achtergrondaudio actief', volume: 'Volume', quit: 'Afsluiten' },
  pl: { open: 'Otwórz podgląd na żywo', settings: 'Ustawienia', startup: 'Uruchamiaj z Windows', bg: 'Tryb w tle', audio: 'Dźwięk w tle aktywny', volume: 'Głośność', quit: 'Zakończ' },
  ru: { open: 'Открыть эфир', settings: 'Настройки', startup: 'Запускать с Windows', bg: 'Фоновый режим', audio: 'Фоновый звук активен', volume: 'Громкость', quit: 'Выход' },
  ja: { open: 'ライブ画面を開く', settings: '設定', startup: 'Windows起動時に開始', bg: 'バックグラウンドモード', audio: 'バックグラウンド音声有効', volume: '音量', quit: '終了' },
  ko: { open: '실시간 화면 열기', settings: '설정', startup: 'Windows 시작 시 실행', bg: '백그라운드 모드', audio: '백그라운드 오디오 활성', volume: '볼륨', quit: '종료' },
  ar: { open: 'فتح البث المباشر', settings: 'الإعدادات', startup: 'التشغيل مع Windows', bg: 'وضع الخلفية', audio: 'تشغيل الصوت في الخلفية', volume: 'مستوى الصوت', quit: 'خروج' },
};

function getTrayStrings() {
  const code = String(currentSettings?.lang || 'en').slice(0, 2).toLowerCase();
  return TRAY_I18N[code] || TRAY_I18N.en;
}

function refreshTrayMenu() {
  if (!tray) return;
  const t = getTrayStrings();
  const pct = Math.round((currentSettings.volume ?? 1.0) * 100);
  const menu = Menu.buildFromTemplate([
    {
      label: t.open,
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: t.settings,
      click: openSettingsInWindow,
    },
    { type: 'separator' },
    {
      label: t.startup,
      type: 'checkbox',
      checked: Boolean(currentSettings.startAtLogin),
      click: (item) => saveSettings({ startAtLogin: item.checked }),
    },
    {
      label: t.bg,
      type: 'checkbox',
      checked: Boolean(currentSettings.startInBackground),
      click: (item) => saveSettings({ startInBackground: item.checked }),
    },
    {
      label: t.audio,
      type: 'checkbox',
      checked: Boolean(currentSettings.backgroundAudioEnabled),
      click: (item) => saveSettings({ backgroundAudioEnabled: item.checked }),
    },
    {
      label: `${t.volume} (${pct}%)`,
      submenu: [
        { label: '0%', type: 'radio', checked: pct === 0, click: () => saveSettings({ volume: 0.0 }) },
        { label: '25%', type: 'radio', checked: pct > 0 && pct <= 35, click: () => saveSettings({ volume: 0.25 }) },
        { label: '50%', type: 'radio', checked: pct > 35 && pct <= 65, click: () => saveSettings({ volume: 0.5 }) },
        { label: '100%', type: 'radio', checked: pct > 65, click: () => saveSettings({ volume: 1.0 }) },
      ],
    },
    { type: 'separator' },
    {
      label: t.quit,
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
}

function createTray() {
  const icon = loadAppIcon().resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Please enjoy the silence before the chaos');
  refreshTrayMenu();

  tray.on('double-click', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function setupIpc() {
  ipcMain.handle('chaos:get-settings', () => currentSettings);
  ipcMain.handle('chaos:update-settings', (_event, patch) => saveSettings(patch || {}));
  ipcMain.on('chaos:hide-to-tray', () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.hide();
  });
  ipcMain.on('chaos:quit-app', () => {
    isQuitting = true;
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    currentSettings = loadSettings();
    setupIpc();
    await startLocalServer();
    createTray();
    await createMainWindow();
  });

  app.on('before-quit', () => {
    isQuitting = true;
    if (localServer) {
      try {
        localServer.close();
      } catch {
        // Ignore close errors
      }
    }
  });

  app.on('window-all-closed', (event) => {
    event.preventDefault();
  });
}
