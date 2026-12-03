import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('azlanDesktop', {
  isDesktop: true,
  platform: process.platform,
  saveFile: (payload) => ipcRenderer.invoke('desktop:save-file', payload)
});