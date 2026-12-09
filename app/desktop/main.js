/**
 * Electron Desktop Application (v1.2.0 — Single Installer)
 *
 * - Always opens directly on `live.html` (no Back or Download buttons inside the app).
 * - Built-in Settings (`settings.html`) & Tray controls for:
 *   - Start at Windows Login
 *   - Background Mode (Start Hidden in System Tray)
 *   - Background Audio Active toggle
 *   - Sound Intensity (20%–200%)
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
let settingsWindow = null;
let tray = null;
let isQuitting = false;
let localServer = null;
let localBaseUrl = null;
let currentSettings = null;

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function loadSettings() {
  const defaults = {
    startAtLogin: false,
    startInBackground: false,
    backgroundAudioEnabled: true,
    intensity: 1.0,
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
  if (typeof currentSettings.intensity === 'number') {
    currentSettings.intensity = Math.min(2.0, Math.max(0.2, currentSettings.intensity));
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
  if (mainWindow && !mainWindow.isDestroyed() && typeof next.intensity === 'number') {
    mainWindow.webContents.send('chaos:intensity-changed', currentSettings.intensity);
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

function openSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.show();
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 490,
    height: 470,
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
  const pct = Math.round((currentSettings.intensity ?? 1.0) * 100);
  const menu = Menu.buildFromTemplate([
    {
      label: 'Open Live View',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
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
      label: 'Background Mode (Start Hidden)',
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
    {
      label: `Sound Intensity (${pct}%)`,
      submenu: [
        { label: '50% (Quiet)', type: 'radio', checked: pct <= 60, click: () => saveSettings({ intensity: 0.5 }) },
        { label: '100% (Normal)', type: 'radio', checked: pct > 60 && pct <= 125, click: () => saveSettings({ intensity: 1.0 }) },
        { label: '150% (Loud)', type: 'radio', checked: pct > 125 && pct <= 175, click: () => saveSettings({ intensity: 1.5 }) },
        { label: '200% (Maximum Chaos)', type: 'radio', checked: pct > 175, click: () => saveSettings({ intensity: 2.0 }) },
      ],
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
  ipcMain.on('chaos:open-settings', openSettingsWindow);
  ipcMain.on('chaos:open-live', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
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
