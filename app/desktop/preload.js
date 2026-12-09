const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chaosCompanion', {
  isDesktopApp: true,
  platform: process.platform,
  getSettings: () => ipcRenderer.invoke('chaos:get-settings'),
  updateSettings: (patch) => ipcRenderer.invoke('chaos:update-settings', patch),
  onVolumeChange: (cb) => {
    ipcRenderer.on('chaos:volume-changed', (_event, value) => cb(value));
  },
  onOpenSettings: (cb) => {
    ipcRenderer.on('chaos:open-settings', () => cb());
  },
  hideToTray: () => ipcRenderer.send('chaos:hide-to-tray'),
  quitApp: () => ipcRenderer.send('chaos:quit-app'),
});
