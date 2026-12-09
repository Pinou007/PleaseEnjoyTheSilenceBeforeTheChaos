/**
 * Electron Background Companion Application
 *
 * - Forces autoplay-policy=no-user-gesture-required so audio plays immediately with zero clicks.
 * - Disables background throttling so UTC chaos triggers stay accurate when minimized.
 * - Minimizes to System Tray on window close so chaos keeps running in the background.
 * - Loads live production URL with automatic fallback to local site/song server.
 */

const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const LIVE_URL = 'https://please-enjoy-the-silence-before-the-chaos.pinou007.fr/';
const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');
const SITE_DIR = path.join(PROJECT_ROOT, '.source', 'site');
const SONG_DIR = path.join(PROJECT_ROOT, 'song');
const ICON_PATH = path.join(SITE_DIR, 'assets', 'icons', 'icon-192.png');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/opus',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.webm': 'audio/webm',
};

// Required before app.whenReady()
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let localServer = null;

function resolveSafeStaticPath(requestPath) {
  const cleanUrl = decodeURIComponent(requestPath.split('?')[0]);
  if (cleanUrl.startsWith('/song/')) {
    const rel = cleanUrl.slice('/song/'.length);
    const target = path.resolve(SONG_DIR, rel);
    if (!target.startsWith(SONG_DIR + path.sep)) return null;
    return target;
  }
  const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
  const target = path.resolve(SITE_DIR, rel);
  if (target !== SITE_DIR && !target.startsWith(SITE_DIR + path.sep)) return null;
  return target;
}

function startLocalFallbackServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveSafeStaticPath(req.url || '/');
      if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        const notFoundPage = path.join(SITE_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(notFoundPage).pipe(res);
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      localServer = server;
      resolve(`http://127.0.0.1:${addr.port}/`);
    });
  });
}

async function createWindow() {
  const icon = nativeImage.createFromPath(ICON_PATH);

  mainWindow = new BrowserWindow({
    width: 1080,
    height: 760,
    minWidth: 420,
    minHeight: 540,
    title: 'Please enjoy the silence before the chaos',
    icon,
    backgroundColor: '#090b0f',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  // Security: disallow unapproved popups or external navigation
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const forceLocal = process.argv.includes('--local');
  const localUrl = await startLocalFallbackServer();

  if (forceLocal) {
    await mainWindow.loadURL(localUrl);
  } else {
    try {
      await mainWindow.loadURL(LIVE_URL);
    } catch {
      await mainWindow.loadURL(localUrl);
    }
  }

  // Keep running silently in system tray when user closes the window
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Please enjoy the silence before the chaos — Live in background');

  const buildMenu = () =>
    Menu.buildFromTemplate([
      {
        label: 'Show Window',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        },
      },
      {
        label: 'Hide to Background',
        click: () => {
          if (mainWindow) mainWindow.hide();
        },
      },
      {
        label: 'Start on System Login',
        type: 'checkbox',
        checked: app.getLoginItemSettings().openAtLogin,
        click: (menuItem) => {
          app.setLoginItemSettings({ openAtLogin: menuItem.checked });
        },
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

  tray.setContextMenu(buildMenu());
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
}

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    createTray();
    await createWindow();
  });

  app.on('before-quit', () => {
    isQuitting = true;
    if (localServer) localServer.close();
  });

  app.on('window-all-closed', (event) => {
    // Keep app alive in system tray on all platforms
    event.preventDefault();
  });
}
