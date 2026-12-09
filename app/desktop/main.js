/**
 * Electron Background Desktop Application
 * - Launches directly into synchronized audio playback with zero click required.
 * - Minimizes to System Tray so chaos continues in the background.
 * - Bundles offline web/song fallback inside packaged builds (`web/`) and also loads live CNAME site.
 */

const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const LIVE_URL = 'https://please-enjoy-the-silence-before-the-chaos.pinou007.fr/live.html';
const BUNDLED_WEB = path.join(__dirname, 'web');
const DEV_ROOT = path.resolve(__dirname, '..', '..');
const WEB_ROOT = fs.existsSync(path.join(BUNDLED_WEB, 'index.html')) ? BUNDLED_WEB : DEV_ROOT;
const ICON_PATH = path.join(WEB_ROOT, 'assets', 'icons', 'icon-192.png');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let localServer = null;

function resolveSafeStaticPath(requestPath) {
  const cleanUrl = decodeURIComponent((requestPath || '/').split('?')[0]);
  const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
  const target = path.resolve(WEB_ROOT, rel);
  if (target !== WEB_ROOT && !target.startsWith(WEB_ROOT + path.sep)) return null;
  return target;
}

function startLocalFallbackServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const target = resolveSafeStaticPath(req.url);
      if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(path.join(WEB_ROOT, '404.html')).pipe(res);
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
      localServer = server;
      resolve(`http://127.0.0.1:${server.address().port}/live.html`);
    });
  });
}

async function createWindow() {
  const icon = nativeImage.createFromPath(ICON_PATH);
  mainWindow = new BrowserWindow({
    width: 980,
    height: 680,
    minWidth: 400,
    minHeight: 480,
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

  const forceLocal = process.argv.includes('--local');
  const localUrl = await startLocalFallbackServer();

  mainWindow.webContents.on('did-fail-load', (_event, errorCode) => {
    if (errorCode !== -3 && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.loadURL(localUrl).catch(() => {});
    }
  });

  if (forceLocal) {
    await mainWindow.loadURL(localUrl);
  } else {
    try {
      await mainWindow.loadURL(LIVE_URL);
    } catch {
      await mainWindow.loadURL(localUrl);
    }
  }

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
  tray.setToolTip('Please enjoy the silence before the chaos');

  const menu = Menu.buildFromTemplate([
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
      label: 'Start on Login',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => {
        app.setLoginItemSettings({ openAtLogin: item.checked });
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

  tray.setContextMenu(menu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
}

if (!app.requestSingleInstanceLock()) {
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
    event.preventDefault();
  });
}
