/**
 * Electron Desktop & Background Tray Application (v1.1.0)
 *
 * - Boots reliably on a local embedded static server (never crashes on DNS/TLS errors).
 * - Supports both Standard Desktop mode and Background Startup mode (`--background` or *Background*.exe).
 * - Persists user settings (`startAtLogin`, `startInBackground`, `backgroundAudioEnabled`) in userData/settings.json.
 * - Exposes System Tray menu (`▲` taskbar icon) + native Settings window.
 */

const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const BUNDLED_WEB = path.join(__dirname, 'web');
const DEV_ROOT = path.resolve(__dirname, '..', '..');
const WEB_ROOT = fs.existsSync(path.join(BUNDLED_WEB, 'index.html')) ? BUNDLED_WEB : DEV_ROOT;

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
let settingsWindow = null;
let tray = null;
let isQuitting = false;
let localServer = null;
let localBaseUrl = null;

function isBackgroundFlavorExe() {
  const exeName = path.basename(process.execPath).toLowerCase();
  return exeName.includes('background') || process.argv.includes('--background');
}

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function loadSettings() {
  const bgDefault = isBackgroundFlavorExe();
  const defaults = {
    startAtLogin: false,
    startInBackground: bgDefault,
    backgroundAudioEnabled: true,
  };
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

let currentSettings = null;

function saveSettings(next) {
  currentSettings = { ...currentSettings, ...next };
  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    fs.writeFileSync(getSettingsPath(), JSON.stringify(currentSettings, null, 2), 'utf8');
  } catch {
    // Ignore write failure
  }

  try {
    app.setLoginItemSettings({
      openAtLogin: Boolean(currentSettings.startAtLogin),
      args: ['--background'],
    });
  } catch {
    // Ignore login item errors in unpackaged/unsupported environments
  }

  applyAudioToggleToWindow();
  refreshTrayMenu();
  return currentSettings;
}

function loadAppIcon() {
  try {
    const chosen = process.platform === 'win32' && fs.existsSync(ICO_ICON) ? ICO_ICON : PNG_ICON;
    const img = nativeImage.createFromPath(chosen);
    if (!img.isEmpty()) return img;
  } catch {
    // Fallback empty icon if missing
  }
  return nativeImage.createEmpty();
}

function resolveSafeStaticPath(requestPath) {
  const cleanUrl = decodeURIComponent((requestPath || '/').split('?')[0]);
  const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
  const target = path.resolve(WEB_ROOT, rel);
  if (target !== WEB_ROOT && !target.startsWith(WEB_ROOT + path.sep)) return null;
  return target;
}

function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveSafeStaticPath(req.url);
      if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        const fallback = path.join(WEB_ROOT, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        if (fs.existsSync(fallback)) {
          fs.createReadStream(fallback).pipe(res);
        } else {
          res.end('404');
        }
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
  const muted = !currentSettings.backgroundAudioEnabled;
  mainWindow.webContents.setAudioMuted(muted);
}

async function createMainWindow() {
  const startHidden = process.argv.includes('--background') || currentSettings.startInBackground;
  const icon = loadAppIcon();

  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 400,
    minHeight: 480,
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

  const targetPage = startHidden ? '/live.html' : '/index.html';
  await mainWindow.loadURL(`${localBaseUrl}${targetPage}`);
  applyAudioToggleToWindow();

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function openSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.show();
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 480,
    height: 430,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: 'Settings — Please enjoy the silence before the chaos',
    icon: loadAppIcon(),
    backgroundColor: '#09090b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, 'settings.html'));
}

function refreshTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    {
      label: 'Open App Window',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Open Live Stream',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.loadURL(`${localBaseUrl}/live.html`).catch(() => {});
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Settings...',
      click: openSettingsWindow,
    },
    { type: 'separator' },
    {
      label: 'Start at Windows Login',
      type: 'checkbox',
      checked: Boolean(currentSettings.startAtLogin),
      click: (item) => saveSettings({ startAtLogin: item.checked }),
    },
    {
      label: 'Start Hidden in Background',
      type: 'checkbox',
      checked: Boolean(currentSettings.startInBackground),
      click: (item) => saveSettings({ startInBackground: item.checked }),
    },
    {
      label: 'Background Audio Active',
      type: 'checkbox',
      checked: Boolean(currentSettings.backgroundAudioEnabled),
      click: (item) => saveSettings({ backgroundAudioEnabled: item.checked }),
    },
    { type: 'separator' },
    {
      label: 'Quit',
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
  ipcMain.on('chaos:open-live', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.loadURL(`${localBaseUrl}/live.html`).catch(() => {});
      mainWindow.show();
      mainWindow.focus();
    }
  });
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
