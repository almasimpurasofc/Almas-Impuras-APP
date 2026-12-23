/* Ponte entre a ficha e o Windows: diz que roda como aplicativo e abre links (download da atualização) no navegador. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('almasApp', { plataforma: 'Windows', abrir: url => ipcRenderer.send('abrir', String(url)),
  mapa: url => ipcRenderer.send('mapa', String(url || '')), aoMapa: f => ipcRenderer.on('mapa', (_e, d) => f(d)) });
