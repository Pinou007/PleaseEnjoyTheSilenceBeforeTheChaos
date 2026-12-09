const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chaosCompanion', {
  isDesktopApp: true,
  platform: process.platform,
  getSettings: () => ipcRenderer.invoke('chaos:get-settings'),
  updateSettings: (patch) => ipcRenderer.invoke('chaos:update-settings', patch),
  openLive: () => ipcRenderer.send('chaos:open-live'),
  hideToTray: () => ipcRenderer.send('chaos:hide-to-tray'),
  quitApp: () => ipcRenderer.send('chaos:quit-app'),
});
