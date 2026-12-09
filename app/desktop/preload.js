const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('chaosCompanion', {
  isDesktopApp: true,
  platform: process.platform,
});
