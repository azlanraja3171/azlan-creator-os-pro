const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('zentraDesktop', {
  platform: 'windows',
  version: '1.0.0'
});
