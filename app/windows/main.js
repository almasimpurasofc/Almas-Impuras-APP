/* Almas Impuras · Ficha para Windows (Electron).
   A ficha é o mesmo site (index.html montado pelo build.py e copiado para app/android/www), servido de dentro do
   aplicativo pelo endereço app://ficha/ para que as fichas (localStorage) fiquem guardadas sempre no mesmo lugar.
   F11: tela cheia · F5: recarregar · Ctrl+Shift+I: ferramentas de desenvolvedor. Links externos abrem no navegador. */
const { app, BrowserWindow, protocol, net, shell, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const PASTA = app.isPackaged ? path.join(process.resourcesPath, 'site') : path.join(__dirname, '..', 'android', 'www');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu');   // notebook com duas placas de vídeo: o mapa usa a mais forte
if (!app.requestSingleInstanceLock()) app.quit();

/* tamanho e posição da janela guardados entre aberturas */
const ARQ = () => path.join(app.getPath('userData'), 'janela.json');
let cfg = { largura: 1100, altura: 820, max: false };
try { Object.assign(cfg, JSON.parse(fs.readFileSync(ARQ(), 'utf8'))); } catch (e) { /* primeira vez */ }
const salvar = () => { try { fs.writeFileSync(ARQ(), JSON.stringify(cfg)); } catch (e) { /* sem disco */ } };

let win = null;
function criar() {
  win = new BrowserWindow({
    width: cfg.largura, height: cfg.altura, minWidth: 380, minHeight: 500, show: false,
    backgroundColor: '#14040a', title: 'Almas Impuras · Ficha', icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true }
  });
  Menu.setApplicationMenu(null);
  win.webContents.session.setSpellCheckerLanguages(['pt-BR']);
  win.once('ready-to-show', () => { if (cfg.max) win.maximize(); win.show(); });
  win.loadURL('app://ficha/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('app://')) { ev.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.webContents.on('before-input-event', (ev, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); ev.preventDefault(); }
    else if (i.key === 'F5') { win.webContents.reload(); ev.preventDefault(); }
    else if (i.control && i.shift && i.key.toLowerCase() === 'i') win.webContents.toggleDevTools();
  });
  const guarda = () => { if (!win.isMaximized() && !win.isFullScreen()) [cfg.largura, cfg.altura] = win.getSize(); cfg.max = win.isMaximized(); salvar(); };
  win.on('closed', () => app.quit());   // fechar a ficha fecha o mapa junto
  win.on('resized', guarda); win.on('maximize', guarda); win.on('unmaximize', guarda);
}

/* mapa do Owlbear (0.22.0): segunda janela do aplicativo. Sem preload: o site não enxerga a ficha. Fica viva mesmo minimizada
   (a iniciativa do mapa continua chegando à ficha). Links que não são do Owlbear e abrem janela nova vão para o navegador. */
let mapa = null;
const ehOwl = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)owlbear\.(rodeo|app)$/.test(x.hostname); } catch (e) { return false; } };
const avisaMapa = () => { if (win && !win.isDestroyed()) win.webContents.send('mapa', { ligado: !!mapa, visivel: !!mapa && mapa.isVisible() && !mapa.isMinimized(), url: mapa ? mapa.webContents.getURL() : '' }); };
const salaDe = u => { try { const p = new URL(u).pathname.split('/').filter(Boolean); return p[0] === 'room' ? p[1] : p.join('/'); } catch (e) { return ''; } };
ipcMain.on('mapa', (_e, url) => {
  const u = url && ehOwl(url) ? url : '';
  if (mapa) { if (u && salaDe(u) !== salaDe(mapa.webContents.getURL())) mapa.loadURL(u); if (mapa.isMinimized()) mapa.restore(); mapa.show(); mapa.focus(); return; }
  mapa = new BrowserWindow({ width: 1200, height: 820, minWidth: 380, minHeight: 500, backgroundColor: '#0d0608', title: 'Mapa · Owlbear Rodeo', icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true,
    webPreferences: { partition: 'persist:mapa', contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  const w = mapa.webContents;
  w.session.setPermissionRequestHandler((_w, p, ok) => ok(['fullscreen', 'clipboard-sanitized-write', 'pointerLock'].includes(p)));
  w.setWindowOpenHandler(({ url: x }) => { if (ehOwl(x)) w.loadURL(x); else if (/^https?:/.test(x)) shell.openExternal(x); return { action: 'deny' }; });
  w.on('will-navigate', (ev, x) => { if (!/^https:/.test(x)) ev.preventDefault(); });
  w.on('before-input-event', (ev, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') { mapa.setFullScreen(!mapa.isFullScreen()); ev.preventDefault(); } else if (i.key === 'F5') { w.reload(); ev.preventDefault(); } });
  w.on('did-navigate', avisaMapa); w.on('did-navigate-in-page', avisaMapa);
  mapa.on('closed', () => { mapa = null; avisaMapa(); });
  mapa.loadURL(u || 'https://www.owlbear.rodeo/');
});

ipcMain.on('abrir', (_e, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', req => {
    const { pathname } = new URL(req.url);
    const alvo = path.normalize(path.join(PASTA, decodeURIComponent(pathname)));
    if (!alvo.startsWith(PASTA)) return new Response('proibido', { status: 403 });
    return net.fetch(pathToFileURL(alvo).toString());
  });
  criar();
});
app.on('window-all-closed', () => app.quit());
