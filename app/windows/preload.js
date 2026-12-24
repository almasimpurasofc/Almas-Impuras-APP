/* Ponte entre as páginas do aplicativo (ficha e mapa) e o Windows: diz que roda como aplicativo, abre links no navegador e troca de janela. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('almasApp', { plataforma: 'Windows', abrir: url => ipcRenderer.send('abrir', String(url)),
  mapa: m => ipcRenderer.send('mapa', m || null), aoMapa: f => ipcRenderer.on('mapa', (_e, d) => f(d)),
  ficha: () => ipcRenderer.send('ficha'), aoMesa: f => ipcRenderer.on('mesa', (_e, d) => f(d)) });
