/* Mapa próprio · a extensão Almas Impuras dentro do mapa. As páginas dela (pasta ext/, montada por ferramentas/extensao.mjs) abrem em janelas
   da mesma origem e falam com window.__obr (obr.js). Aqui ficam a porta para os itens do mapa e a parte visível: botões, menu, janelas e ferramentas. */
const EXT = 'ext/', LG = Math.PI / 180;

/* ---------- itens do mapa <-> itens da extensão ---------- */
const KD = new WeakMap(), semTexto = { type: 'PLAIN', plainText: '', richText: [], width: 'AUTO', height: 'AUTO', style: {} };
const urlDe = i => { const e = E.imagens.get(i.im); return e ? e.url || e.mini : ''; };
function kitDe(i) {
  let k = KD.get(i); if (k && (i.t !== 'img' || k.image.url === urlDe(i))) return k;   // a figura pode ter chegado, ou mudado, depois
  const c = { id: i.id, name: i.nome || i.etq || '', position: { x: i.x, y: i.y }, rotation: i.r / LG, scale: { x: i.s, y: i.s }, visible: i.vis, locked: !!i.trav, zIndex: i.z, layer: CAMADA_KIT[i.camada] || 'PROP', metadata: i.meta || {}, createdUserId: i.quem || '', lastModified: i.lm || '', lastModifiedUserId: i.lmq || '', attachedTo: i.preso, disableHit: i.semToque, disableAttachmentBehavior: i.sem, description: i.desc };
  if (i.t === 'kit') { k = { ...i.k, ...c }; if (i.k.scale && i.k.scale.x) k.scale.y = i.s * i.k.scale.y / i.k.scale.x; }
  else if (i.t === 'img') { const e = E.imagens.get(i.im) || { w: 100, h: 100 }; k = { ...c, type: 'IMAGE', image: { url: urlDe(i), mime: 'image/png', width: e.w, height: e.h }, grid: { dpi: e.w / (i.w / G), offset: { x: e.w / 2, y: e.h / 2 } }, textItemType: 'LABEL', text: { ...semTexto, plainText: i.etq || '' } }; }
  else if (i.t === 'txt') k = { ...c, type: 'TEXT', text: { ...semTexto, plainText: i.txt } };
  else k = { ...c, type: 'CURVE', points: i.pts.map(([x, y]) => ({ x, y })), style: { fillColor: i.cor || '#000', fillOpacity: i.preen || 0, strokeColor: i.cor || '#000', strokeOpacity: 1, strokeWidth: i.esp || 0, strokeDash: [], tension: 0, closed: !!i.fechado } };
  for (const n in k) if (k[n] === undefined) delete k[n]; KD.set(i, k); return k;
}
/* cópia que a extensão faz de um token (encontro, duplicata) traz a miniatura dele: vale a figura inteira */
const daMini = u => typeof u === 'string' && u.startsWith('data:') ? [...E.imagens.values()].find(e => e.mini === u && !e.url && (e.blob || e.tela || e.anim)) : null;
/* a figura de um token chegou ou mudou: a extensão relê */
function imagemNova(id) { if (window.pronto && [...itens().values()].some(i => { const k = i.im === id && KD.get(i); return k && k.image.url !== urlDe(i); })) { listaKit.o = null; avisaItens(); } }
/* até a 0.50.0.1, mudar a vida de um token podia trocar a figura dele por nada ('url:') ou pela miniatura ('url:data:…'). O aparelho de quem tem a mesa acha a certa e devolve */
const semFigura = im => typeof im === 'string' && /^url:(data:|$)/.test(im);
function figuraDe(i) {
  const tem = e => e && !e.url && (e.blob || e.tela || e.anim) ? e : null, a = ((i.meta || {})[FICHA] || {}).app, f = a && a.fid && E.imagens.get('app:' + a.fid), nomes = [i.nome, i.etq].filter(Boolean).flatMap(n => [n, String(n).replace(/\s+\d+$/, '')]).map(chaveTxt);
  return tem(daMini(i.im.slice(4))) || tem(f && noLugar(f)) || tem(f) || (i.ims || []).map(x => tem(E.imagens.get(x.im || x))).find(Boolean) || [...E.imagens.values()].filter(e => tem(e) && !e.modelo && e.camada !== 'mapa' && nomes.includes(chaveTxt(e.nome || ''))).sort((x, y) => (y.camada === i.camada) - (x.camada === i.camada) || !!x.fora - !!y.fora || (y.uso || 0) - (x.uso || 0))[0] || null;
}
function consertaFiguras() { if (!E.sala || visita()) return 0; const P = []; for (const i of itens().values()) if (i.t === 'img' && semFigura(i.im)) { const e = figuraDe(i); if (e) { const n = { ...i, im: e.id, h: i.w * e.h / e.w }; delete n.pxi; P.push([i.id, n]); } } if (P.length) aplica(P); return P.length; }
const igualK = (a, b) => a === b || Hs.igual(a, b);
function deKit(k, v) {
  const c = { id: k.id, nome: k.name, vis: k.visible !== false, trav: !!k.locked, z: k.zIndex, camada: DE_KIT[k.layer] || 'acessorio', r: (k.rotation || 0) * LG, s: k.scale.x, x: k.position.x, y: k.position.y, meta: k.metadata, preso: k.attachedTo, quem: k.createdUserId, semToque: k.disableHit || undefined, sem: k.disableAttachmentBehavior, desc: k.description, lm: k.lastModified, lmq: k.lastModifiedUserId };
  if (v) { const a = kitDe(v), g = (n, x) => { if (igualK(k[n], a[n])) { if (v[x] === undefined) delete c[x]; else c[x] = v[x]; } }; g('name', 'nome'); g('locked', 'trav'); g('disableHit', 'semToque'); g('disableAttachmentBehavior', 'sem'); g('description', 'desc'); g('attachedTo', 'preso'); g('createdUserId', 'quem'); }   // só vai o que a extensão mudou
  if (v && v.t === 'img') return { ...v, ...c };   // a extensão nunca troca a figura de um token que já existe: a dela pode ser a de antes, ou nenhuma
  if (k.type === 'IMAGE') {
    const e = daMini(k.image.url);
    const q = G / k.grid.dpi, lx = (k.image.width / 2 - k.grid.offset.x) * q * k.scale.x, ly = (k.image.height / 2 - k.grid.offset.y) * q * k.scale.y, C = Math.cos(c.r), S = Math.sin(c.r);
    return { ...v, ...c, t: 'img', ...(e ? { im: e.id } : { im: imagemUrl(k.image), pxi: [k.image.width, k.image.height] }), w: k.image.width * q, h: k.image.height * q, x: c.x + lx * C - ly * S, y: c.y + lx * S + ly * C };
  }
  if (v && v.t !== 'kit') return { ...v, ...c }; return { ...c, t: 'kit', k };
}

/* ---------- porta ---------- */
/* Hs.artesItens: dentro do aplicativo, os desenhos dos itens vêm da pasta dele (itens-grade.js da extensão) */
let avisaIt = false, listaKit = { o: null, l: [] };
const Hs = window.__obr = criaObr({
  dpi: G, eu: guardado('mapa:eu', null) || (() => { const n = novoId(); guardar('mapa:eu', n); return n; })(), salaId: 'mapa', sala: {}, jogadores: [], ferrAtiva: 'mapa:mover',
  get papel() { return E.papel === 'mestre' ? 'GM' : 'PLAYER'; }, get nome() { return RD.papel ? RD.nome : E.papel === 'mestre' ? 'Mestre' : 'Jogador'; }, get cena() { return E.cena.meta || {}; }, get sel() { return [...E.sel]; },
  get itens() { const o = ordenados(); if (listaKit.o !== o) listaKit = { o, l: o.filter(i => !daParede(i) && i.t !== 'nota' && i.camada !== 'teto').map(kitDe) }; return listaKit.l; },
  get escala() { const g = E.cena.grade; return { raw: g.escala + g.un, parsed: { multiplier: g.escala, unit: g.un, digits: (String(g.escala).split('.')[1] || '').length } }; },
  grava(pares) {
    const antes = [], depois = [], vai = new Set(pares.map(p => p[0]));
    for (const [id, k] of pares) {
      const v = itens().get(id) || null; if (!k) { if (v) for (const f of comPresos([id])) if (!depois.some(d => d[0] === f)) { antes.push([f, itens().get(f)]); depois.push([f, null]); } continue; }
      const n = deKit(k, v); antes.push([id, v]); depois.push([id, n]);
      if (v && (v.x !== n.x || v.y !== n.y)) for (const f of comPresos([id])) if (!vai.has(f)) { vai.add(f); const p = itens().get(f); if ((p.sem || []).includes('POSITION')) continue; antes.push([f, p]); depois.push([f, { ...p, x: p.x + n.x - v.x, y: p.y + n.y - v.y }]); }
    }
    if (depois.length) registra(antes, depois);
  },
  poeSel(ids) { E.sel = new Set(ids.filter(i => itens().has(i))); mudou(); },
  poeSala(u, sai) { const s = { ...Hs.sala, ...u }; for (const k of sai) delete s[k]; Hs.sala = s; if (visita()) { if (!RD.de) contaMeta({ k: 'meta', em: 'sala', u, x: sai }); } else { todos({ k: 'sala', u, x: sai }); agendaNuvem(); if (E.sala) { guardar(chaveSala(E.sala), s); mexeu(); } } Hs.emite('sala', s); },
  poeCena(u, sai) { const m = { ...Hs.cena, ...u }; for (const k of sai) delete m[k]; const antes = naIni(E.cena.meta); E.cena.meta = m; if (visita() && !RD.de) contaMeta({ k: 'meta', em: 'cena', c: E.cena.id, u, x: sai }); grava(); contaIni(antes, naIni(m)); Hs.emite('cena', m); },
  envia(c, data, destino) { const eu = Hs.conexao || 'eu'; if (/\/efx$/.test(c)) recolheLado(); if (destino !== 'REMOTE') queueMicrotask(() => Hs.emite('msg:' + c, { data, connectionId: eu })); if (destino === 'LOCAL' || !RD.papel) return; const o = { k: 'msg', c, d: data, de: eu }; visita() ? (fala(mestreQ(), o), aosColegas(o)) : todos(o); },
  limites(k, ids) { const l = Hs.filtra(Hs.lista(k), ids).map(i => ({ t: 'kit', k: i, x: i.position.x, y: i.position.y, r: i.rotation * LG, s: i.scale.x })); const [a, b, c, d] = l.length ? caixaMundo(l) : [0, 0, 0, 0]; return { min: { x: a, y: b }, max: { x: c, y: d }, width: c - a, height: d - b, center: { x: (a + c) / 2, y: (b + d) / 2 } }; },
  ui: {
    altura: () => innerHeight, largura: () => innerWidth, zoom: () => cam().z, posicao: () => ({ x: V.w / 2 - cam().x * cam().z, y: V.h / 2 - cam().y * cam().z }), enquadra: () => enquadra(caixaMundo([...itens().values()].filter(i => i.t !== 'nev'))),
    redesenha: () => suja(), avisa: m => avisa(m.startsWith('Ficha de Almas Impuras ativada') ? 'Ficha ativada. As estatísticas já estão abertas.' : m), menus() { if (!Hs.ui.m) { Hs.ui.m = 1; setTimeout(() => { Hs.ui.m = 0; desenhaUi(); }, 30); } },
    ferramenta(id) { const n = id.startsWith('mapa:') ? id.slice(5) : 'ext:' + id; if (Ferr.nome !== n) { fimPoligono(); Ferr.regua = null; Ferr.nome = n; } desenhaUi(); },
    previa(l) { E.arrastando = !!l; if (!l) { E.arrasto = null; menuSel(); return suja(); } const m = new Map(); for (const k of l) { const v = itens().get(k.id); if (!v) continue; const n = deKit(k, v); for (const f of comPresos([k.id], true)) { const p = itens().get(f); m.set(f, { x: p.x + n.x - v.x, y: p.y + n.y - v.y }); } m.set(k.id, { x: n.x, y: n.y, r: n.r, s: n.s }); } E.arrasto = m; $('#menusel').hidden = true; suja(1); },
    abrePopover: o => abreJan(o, 'pop'), fechaPopover: fechaJan, tamanhoPopover: tamanhoJan, abreModal: o => abreJan(o, 'modal'), fechaModal: fechaJan,
    abreAcao(w) { const a = acaoDe(w); if (a) abreAcao(a); }, fechaAcao(w) { fechaJan('acao'); void w; }, selo() { }, tamanhoAcao: (w, l, a) => tamanhoJan('acao', l, a)
  }
});
const avisaItens = () => { if (avisaIt) return; avisaIt = true; queueMicrotask(() => { avisaIt = false; Hs.emite('itens', Hs.itens); }); };
let selAntes = '', papelAntes = 'mestre', gradeAntes = null;
/* chamado por mudou(): conta à extensão o que mudou na seleção, no papel e na grade */
function avisaExtensao() { const s = [...E.sel].join(); if (s !== selAntes || papelAntes !== E.papel) { selAntes = s; papelAntes = E.papel; queueMicrotask(Hs.avisaJogador); } if (gradeAntes !== E.cena.grade) { const j = gradeAntes; gradeAntes = E.cena.grade; if (j) Hs.emite('grade', { dpi: G, scale: Hs.escala.raw }); } }
function trocouCena() { for (const q of [...PN]) if (q.tok) soltaQuadro(q); imagensDaCena(); setTimeout(consertaFiguras, 400); Hs.locais = []; Hs.versao++; gradeAntes = E.cena.grade; Hs.emite('pronta', false); setTimeout(() => { Hs.emite('pronta', true); Hs.emite('cena', Hs.cena); }, 60); } // sem avisar os itens junto: a extensão já os lê ao receber "pronta", e os dois avisos no mesmo instante se atropelam

/* imagem que a extensão pôs por endereço: volta a ser conhecida quando a cena gravada abre */
function imagensDaCena() { for (const i of itens().values()) if (i.pxi && !E.imagens.has(i.im)) imagemUrl({ url: i.im.slice(4), width: i.pxi[0], height: i.pxi[1] }); }

/* ---------- janelas da extensão ---------- */
/* o toque no painel leva o teclado para ele: desfazer e refazer continuam valendo para o mapa, menos dentro de um campo */
const prontaJan = q => q.addEventListener('load', () => { q.classList.add('ok'); MOU.janela(q); soDesenho(q); try { q.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { fechaPopups(); return fechaJan('acao'); } if (!(e.ctrlKey || e.metaKey) || !/^[zy]$/i.test(e.key) || e.target.closest?.('input,textarea,select,[contenteditable]')) return; e.preventDefault(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, ctrlKey: true, shiftKey: e.shiftKey, bubbles: true })); }); } catch (e) { /* página de outra origem */ } });
/* abas da extensão só com o desenho, como as barras do mapa */
function soDesenho(q) { try { const d = q.contentDocument, L = d.querySelectorAll('.abas.nave button'); if (!L.length) return; const s = d.createElement('style'); s.textContent = '.abas.nave button{font-size:0!important;gap:0!important;flex-grow:1!important}.abas.nave svg{width:27px!important;height:27px!important;fill:none!important;stroke:#e9c98d!important;stroke-width:1.4!important;stroke-linecap:round;stroke-linejoin:round}.abas.nave .d{opacity:.5}.abas.nave .r{fill:#b81f38!important;stroke:none!important}.abas.nave .on svg{stroke:#fff3dc!important}.abas.nave .on .r{fill:#ffd37a!important}'; d.head.append(s); for (const b of L) { b.title = b.textContent.trim(); const v = b.querySelector('svg'), k = XA[b.dataset.aba]; if (v && k) v.outerHTML = ic(k); b.setAttribute('aria-label', b.title); } } catch (e) { /* página de outra origem */ } }
const JAN = new Map(); let acT = 0; let ACOES = [];
/* tamanho: a largura e a altura que a extensão pede, como no Owlbear, sem nunca tomar a tela (pedido do dono). Onde a tela é estreita, a janela
   inteira diminui (k), em vez de espremer o conteúdo */
const TIT = 42, titJan = o => o.ac && !o.ac.semTitulo ? TIT : 0, fixaJan = () => !!JAN.get('acao')?.fixa;
function caixaJan(o, tipo, tam) {
  if (o.fullScreen) return [innerWidth, innerHeight, 1]; const W = o.width || 360, H = o.height || 400, cel = innerWidth <= 760;
  if (tam) { const w = tam[0] - (o.ac ? 2 : 0), h = tam[1] - titJan(o) - (o.ac ? 2 : 0); return [w, h, Math.min(1, Math.max(.55, w / W))]; } // o jogador escolheu o tamanho: mais estreita que o pedido, encolhe inteira
  if (!o.ac && tipo === 'pop') return [Math.min(W, innerWidth - 20), Math.min(H, innerHeight - 84), 1];
  const k = Math.min(1, Math.max(.72, innerWidth * .8 / W)), w = Math.min(W * k, innerWidth - 20); return [Math.round(w), Math.round(Math.min(H * k, innerHeight * (cel ? .66 : .82) - titJan(o))), k];
}
const chaveJan = j => j.o.ac ? j.o.ac.titulo : j.tipo === 'modal' && !j.o.fullScreen ? j.o.id : '';
function medeJan(j) { const n = chaveJan(j), [w, h, k] = caixaJan(j.o, j.tipo, n && (j.tam === undefined ? tamDe(n) : j.tam && cabeTam(...j.tam))), s = j.q.style; s.width = w / k + 'px'; s.height = h / k + 'px'; s.transform = k < 1 ? `scale(${k})` : ''; s.marginRight = w - w / k + 'px'; s.marginBottom = h - h / k + 'px'; if (j.o.ac) j.f.style.width = w + 2 + 'px'; if (j.cx) { j.cx.style.width = w + 'px'; j.cx.style.height = h + 'px'; } return [w, h + titJan(j.o)]; }
/* presa pela direita ou pela base (transformOrigin), a janela cresce para o outro lado */
function lugarJan(j, w, h) { const o = j.o, f = j.f, p = j.pos || (o.ac && guardado(lugarDe(o), null)); if (p) return void poeEm(f, ...p); const a = o.anchorPosition || { left: 10, top: 64 }, t = o.transformOrigin || {}, k = o.anchorPosition && o.transformOrigin ? 0 : 10; f.style.left = lim(a.left - (t.horizontal === 'RIGHT' ? w : 0), 0, Math.max(0, innerWidth - w - k)) + 'px'; f.style.top = lim(a.top - (t.vertical === 'BOTTOM' ? h : 0), 0, Math.max(0, innerHeight - h - k)) + 'px'; }
function abreJan(o, tipo) {
  fechaJan(o.id); const f = document.createElement('div'), q = document.createElement('iframe'), j = { f, q, o, tipo }; f.className = 'xjan ' + tipo; q.src = o.url; q.title = o.titulo || 'Almas Impuras'; if (o.ac) { f.classList.add('acao'); clearTimeout(acT); document.body.classList.add('com-acao'); }
  if (titJan(o)) { f.innerHTML = `<header title="Arraste para mover"><b>${esc(o.titulo)}</b><button type="button" class="ico" title="Fechar" aria-label="Fechar">${ic('fecha')}</button></header>`; $('button', f).onclick = () => fechaJan('acao'); $('header', f).addEventListener('pointerdown', e => { if (!e.target.closest('button')) leva(f, e, f, naPagina, p => moveu(j, p)); }); }
  if (tipo === 'modal' && !o.fullScreen) { j.cx = document.createElement('div'); j.cx.className = 'cxj'; j.cx.append(q); f.append(j.cx); } else f.append(q); if (chaveJan(j)) (j.cx || f).insertAdjacentHTML('beforeend', PEGAS); document.body.append(f); JAN.set(o.id, j); const [w, h] = medeJan(j);
  if (tipo === 'modal') f.addEventListener('pointerdown', e => { if (e.target === f && !o.disablePointerEvents) fechaJan(o.id); }); else lugarJan(j, w, h); if (o.disablePointerEvents) f.style.pointerEvents = 'none'; if (o.hideBackdrop) f.style.background = 'none';
  prontaJan(q); q.addEventListener('load', () => alcaJan(j));
}
/* a janela levada para outro lugar fica aberta enquanto se mexe no mapa, até o ✕ ou o botão dela, e volta a abrir ali */
const lugarDe = o => 'mapa:jan:' + o.ac.titulo;
function soltaCx(j) { const r = j.cx.getBoundingClientRect(); Object.assign(j.cx.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px' }); }
function moveu(j, p) { j.pos = p; if (!j.o.ac) return; j.fixa = true; document.body.classList.remove('com-acao'); guardar(lugarDe(j.o), p); }
/* páginas que já trazem o próprio título: arrasta-se por ele. O Painel do Turno tem o arraste dele */
function alcaJan(j) {
  try {
    const d = j.q.contentDocument, sel = j.o.ac ? '.ini-topo' : j.tipo === 'modal' ? 'header.tk' : /conjurar\.html/.test(j.o.url) ? 'main' : ''; if (!sel || j.o.fullScreen || titJan(j.o)) return;
    const s = d.createElement('style'); s.textContent = `${sel}{touch-action:none;cursor:var(--m-aberta,grab);-webkit-user-select:none;user-select:none}`; d.head.append(s);
    const el = j.cx || j.f, em = v => { const r = j.q.getBoundingClientRect(), k = r.width / j.q.offsetWidth; return [r.left + v.clientX * k, r.top + v.clientY * k]; };
    d.addEventListener('pointerdown', e => { if (!e.target.closest(sel) || e.target.closest('button,input,select,label,form,a,summary')) return; if (j.cx) soltaCx(j); leva(el, e, d.documentElement, em, p => moveu(j, p)); });
  } catch (e) { /* página de outra origem */ }
}
function fechaJan(id) { const j = JAN.get(id); if (!j) return; JAN.delete(id); j.f.remove(); if (id !== 'acao') return; clearTimeout(acT); acT = setTimeout(() => document.body.classList.remove('com-acao'), 400); $$('[data-xacao]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); } // sem redesenhar a barra: o toque que fecha pode estar num botão dela
function tamanhoJan(id, w, h) { const j = JAN.get(id); if (!j) return; if (w) j.o.width = w; if (h) j.o.height = h; const [a, b] = medeJan(j); if (j.tipo === 'pop') lugarJan(j, a, b); }
addEventListener('resize', () => { for (const [id, j] of JAN) if (j.o.ac || j.cx || j.pos && j.tipo === 'pop') { tamanhoJan(id); if (j.cx && j.cx.style.position) poeEm(j.cx, j.cx.offsetLeft, j.cx.offsetTop); } });
const acaoDe = w => ACOES.find(a => [a.fundo, JAN.get('acao')?.o.ac === a && JAN.get('acao').q].some(q => q && q.contentWindow === w));
function abreAcao(a) { const j = JAN.get('acao'); if (j && j.o.ac === a) return fechaJan('acao'); const b = $(`[data-xacao="${ACOES.indexOf(a)}"]`), r = b ? b.getBoundingClientRect() : { left: 10, bottom: 56 }; abreJan({ id: 'acao', ac: a, titulo: a.titulo, url: a.url, width: a.w, height: a.h, anchorPosition: { left: innerWidth <= 760 ? 10 : Math.max(10, r.left - 4), top: r.bottom + 10 } }, 'pop'); desenhaUi(); }
/* tocar num token troca o alvo e arrastar anda pelo mapa, com a janela aberta; tocar num lugar vazio fecha a que não foi movida (as que a extensão
   abre sozinha ficam). Com outra ferramenta na mão, o primeiro toque já fecha */
const tocouVazio = () => { if (!fixaJan()) fechaJan('acao'); };
tela.addEventListener('pointerdown', () => { if (Ferr.nome !== 'mover') tocouVazio(); }, true);

/* ---------- botões, menu e ferramentas ---------- */
/* ícones da extensão refeitos no estilo do mapa, pelo nome do arquivo dela */
const XI = { reta: 'reta', cone: 'magia', emanacao: 'emana', circulo: 'circ', quadrado: 'quad', retangulo: 'ret', explosao: 'explode', livre: 'pol', limpar: 'borracha', caminhar: 'caminho', olho: 'olho', 'olho-fechado': 'olhono', regua: 'metros', ponto: 'marca', area: 'magia', alvo: 'mira', iniciativa: 'espadas', bolsa: 'bolsa', ficha: 'ficha', auras: 'aura' }, XA = { pers: 'conta', magias: 'raio', ajustes: 'ajustes', mestre: 'coroa', sobre: 'sobre' };
const icx = (u, t) => { const k = String(u).split('/').pop().replace(/\.svg.*$/, ''); return XI[k] ? ic(XI[k]) + (t || '') : k === 'icone' ? ORN + (t || '') : icx0(u, t); }, icx0 = (u, t) => `<i class="xic" style="--u:url('${esc(u)}')" aria-hidden="true"></i>${t || ''}`;
/* nome curto e desenho nosso para o que a extensão põe nas barras; o que não estiver aqui usa o ícone dela */
const XR = { 'Almas Impuras': ['Almas', ''], 'Iniciativa': ['Iniciativa', 'espadas'], 'Auras': ['Auras', 'aura'], 'Ficha': ['Ficha', 'ficha'], 'areas': ['Áreas', 'magia'], 'regua': ['Régua', 'metros'], 'marcar': ['Marcar', 'marca'] };
const xbt = (k, id, tit, icone, on, r) => `<button type="button" data-${k}="${esc(id)}" data-n="${esc(r ? r[0] : tit)}" title="${esc(tit)}" aria-label="${esc(tit)}" class="rt${on ? ' on' : ''}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}>${r ? r[1] ? ic(r[1]) : ORN : icx(icone)}</button>`;
const INI = 'br.almasimpuras/ini', naIni = m => ((m || {})[INI] || {}).lista || [];
const botoesAcoes = () => ACOES.map((a, n) => xbt('xacao', n, a.titulo, a.icone, JAN.get('acao')?.o.ac === a, XR[a.titulo]).replace('</button>', a.titulo === 'Iniciativa' && naIni(E.cena.meta).length ? `<b class="selo">${naIni(E.cena.meta).length}</b></button>` : '</button>')).join('');
const botaoFerr = t => { const i = t && Hs.iconeFerr(t); return i ? xbt('xferr', t.id, i.label, i.icon, Hs.ferrAtiva === t.id, XR[t.id.split('/').pop()]) : ''; };
const botoesFerr = () => Object.values(Hs.ferramentas).filter(t => t.id !== REGUA).map(botaoFerr).join('');
function botoesModos() { if (!Ferr.nome.startsWith('ext:')) return ''; const M = Object.values(Hs.modos).map(m => [m, Hs.iconeFerr(m)]).filter(x => x[1]), A = Object.values(Hs.acoesF).map(a => [a, Hs.iconeFerr(a)]).filter(x => x[1]); if (M.length < 2 && !A.length) return ''; return M.map(([m, i]) => xbt('xmodo', m.id, i.label, i.icon, m.id === Hs.modoAtivo)).join('') + (A.length ? '<hr>' + A.map(([a, i]) => xbt('xacf', a.id, i.label, i.icon)).join('') : ''); }
/* quem entrou ou saiu da iniciativa, seja pelo menu do token, pela janela dela ou pelo aplicativo */
function contaIni(antes, agora) {
  const n = l => l.length === 1 ? l[0].n : l.length + ' personagens', s = l => l.length > 1, E1 = agora.filter(x => !antes.some(y => y.id === x.id)), S1 = antes.filter(x => !agora.some(y => y.id === x.id)); if (!E1.length && !S1.length) return;
  const a = ACOES.find(a => a.titulo === 'Iniciativa'), ver = a && JAN.get('acao')?.o.ac !== a && E1.length; avisa(E1.length ? `${n(E1)} ${s(E1) ? 'entraram' : 'entrou'} na iniciativa` : !agora.length && s(S1) ? 'Iniciativa encerrada' : `${n(S1)} ${s(S1) ? 'saíram' : 'saiu'} da iniciativa`, ver ? 'Ver ordem' : '', () => abreAcao(a)); desenhaUi();
}
let menusVivos = []; if (window.NO_APP) Hs.artesItens = new URL('../itens/', location.href).href;
function botoesMenu(L) {
  const S = L.map(kitDe); menusVivos = Hs.menus.map(m => [m, Hs.iconeMenu(m, S)]).filter(x => x[1]);
  return menusVivos.filter(([m]) => !m.embed).sort(([a], [b]) => b.id.endsWith('/ativar') - a.id.endsWith('/ativar')).map(([m, i]) => {
    const k = m.id.split('/').pop(), l = naIni(E.cena.meta), at = `data-xmenu="${esc(m.id)}"`, den = k === 'ini-menu' && L.every(i => l.some(x => x.tok === i.id));
    if (k === 'ini-menu') return { barra: xbt('xmenu', m.id, den ? 'Tirar da iniciativa' : 'Entrar na iniciativa', '', den, [den ? 'Em combate' : 'Iniciativa', 'espadas']), linha: ln(at, ic('espadas'), 'Iniciativa', den ? 'Em combate' : '', den) };
    return k === 'ativar' ? { barra: xbt('xmenu', m.id, i.label, i.icon, undefined, ['Ativar ficha', 'ativar']), linha: ln(at, ic('ativar'), 'Ativar a ficha', '') } : { barra: xbt('xmenu', m.id, i.label, i.icon), linha: ln(at, icx(i.icon), esc(i.label), '') };
  });
}
/* Painel da extensão preso ao menu do token. Cada token usa um quadro próprio e os dois últimos ficam guardados; mais um fica pronto, parado
   na pergunta "qual token?" (selDe), e só recebe a resposta quando o próximo token é tocado: assim a ficha abre sem tela vazia. */
const PN = [];
function novoQuadro(url) {
  const q = document.createElement('iframe'); q.title = 'Estatísticas'; q.hidden = true; q.dono = url; q.src = url; prontaJan(q);
  q.addEventListener('load', () => {
    const d = q.contentDocument, p = d && d.getElementById('painel'); if (!p) return; const s = d.createElement('style'); s.textContent = 'html{background:none}html,body.embed:not(.av){overflow:hidden;overscroll-behavior:auto}body.embed:not(.av) .painel{min-height:0;border:0;background:none;padding:4px 3px 2px}'; d.head.append(s);
    new q.contentWindow.ResizeObserver(() => { q.alt = Math.ceil(p.getBoundingClientRect().height);   /* para cima: meio pixel a menos dava ao quadro uma rolagem só dele, que prendia o dedo e cortava a última linha */
      if (!q.vivo && p.querySelector('.bls')) { q.vivo = true; $('#ms-x').classList.remove('espera'); } if (!q.hidden) altoPainel(q); }).observe(p);
  });
  $('#ms-x').append(q); PN.push(q); return q;
}
const soltaQuadro = q => { PN.splice(PN.indexOf(q), 1); q.remove(); };
Hs.selDe = w => { const q = w.frameElement; return !q || !q.dono ? Hs.sel.slice() : q.tok ? [q.tok] : new Promise(r => { q.dado = r; }); };
/* se o conteúdo pede de volta, na hora, a altura menor que acabou de ter, é uma barra de rolagem aparecendo e sumindo: fica a maior, senão a ficha
   muda de tamanho sem parar (vídeo do dono, 2026-12-29) */
function altoPainel(q) { const h = Math.max(120, q.alt || 220), t = performance.now(); if (q.h === h) return; if (h < q.h && h === q.hAntes && t - q.hEm < 250) return; q.hAntes = q.h; q.hEm = t; q.h = h; q.style.height = h + 'px'; } // inteiro: quem rola é a lateral
let preparo = 0;
function preparaQuadro() { clearTimeout(preparo); preparo = setTimeout(() => { const m = Hs.menus.find(m => m.embed); if (m && U.painel && !PN.some(q => !q.tok)) novoQuadro(m.embed.url); }, 1200); }
function embutido(L) {
  const cx = $('#ms-x'), e = U.lado && U.painel && menusVivos.find(([m]) => m.embed); cx.hidden = !e; if (!e) return false; const id = L[0].id;
  for (const q of [...PN]) if (q.tok && !itens().has(q.tok)) soltaQuadro(q);
  let q = PN.find(q => q.tok === id); if (!q) { q = PN.find(q => !q.tok) || novoQuadro(e[0].embed.url); q.tok = id; if (q.dado) q.dado([id]); const v = PN.filter(p => p.tok); if (v.length > 2) soltaQuadro(v[0]); preparaQuadro(); }
  PN.push(...PN.splice(PN.indexOf(q), 1)); for (const p of PN) p.hidden = p !== q; cx.classList.toggle('espera', !q.vivo); altoPainel(q); return true;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xacao],[data-xferr],[data-xmodo],[data-xacf],[data-xmenu]'); if (!b) return; const d = b.dataset;
  if (d.xacao) abreAcao(ACOES[+d.xacao]); else if (d.xferr) { const t = Hs.ferramentas[d.xferr]; if (!t.onClick || t.onClick(Hs.contexto(), t.id) !== false) Hs.ativa(t.id); } else if (d.xmodo) { const m = Hs.modos[d.xmodo]; if (!m.onClick || m.onClick(Hs.contexto(), m.id) !== false) Hs.ativa(Hs.ferrAtiva, m.id); } else if (d.xacf) Hs.acoesF[d.xacf].onClick?.(Hs.contexto(), d.xacf);
  else { const m = Hs.menus.find(x => x.id === d.xmenu), L = [...E.sel].map(i => itens().get(i)).filter(Boolean).map(kitDe), r = b.getBoundingClientRect(); m.onClick?.({ items: Hs.copia(L), selectionBounds: Hs.limites('itens', L.map(i => i.id)), activeTool: Hs.ferrAtiva }, m.id); void r; }
});

/* ---------- toque nas ferramentas da extensão ---------- */
const evento = (e, w) => { const i = acha(w[0], w[1], 2 / cam().z, i => i.t !== 'nev' && i.t !== 'nota' && !daParede(i) && i.camada !== 'teto'); return { pointerPosition: { x: w[0], y: w[1] }, target: i ? kitDe(i) : undefined, altKey: !!e.altKey, shiftKey: !!e.shiftKey, ctrlKey: !!e.ctrlKey, metaKey: !!e.metaKey, transformer: false }; };
const Toque = {
  desce(e, p, w) { Hs.chama('onToolDown', evento(e, w)); return { t: 'ext', p, w, e0: evento(e, w) }; },
  move(e, a, p, w) { if (!a.moveu && Math.hypot(p[0] - a.p[0], p[1] - a.p[1]) < (e.pointerType === 'touch' ? 9 : 4)) return; if (!a.moveu) { a.moveu = true; Hs.chama('onToolDragStart', { ...a.e0 }); } a.u = w; Hs.chama('onToolDragMove', evento(e, w)); suja(1); },
  sobe(e, a, w) { const v = evento(e, w); if (a.moveu) { Hs.chama('onToolDragEnd', v); Hs.chama('onToolUp', v); return; } Hs.chama('onToolUp', v); const r = Hs.chama('onToolClick', v); Promise.resolve(r).then(x => { if (x === true && v.target) Hs.poeSel([v.target.id]); }); },
  cancela() { Hs.chama('onToolDragCancel', { pointerPosition: { x: 0, y: 0 } }); },
  sobre(e, w) { Hs.chama('onToolMove', evento(e, w)); if (e.pointerType === 'mouse') { const c = Hs.modos[Hs.modoAtivo]?.cursors?.[0]?.cursor || ''; cursAgora = c; tela.style.cursor = c && curs(c); } },
  duplo(e, w) { Hs.chama('onToolDoubleClick', evento(e, w)); }
};

/* ---------- liga ---------- */
async function ligaExtensao() {
  const sala = E.sala; if (U.ext) return false; if (geral()) return ligaGeral();
  const M = (await Promise.all(['manifest', 'manifest-iniciativa', 'manifest-auras', 'manifest-ficha'].map(n => fetch(EXT + n + '.json').then(r => r.ok ? r.json() : null).catch(() => null)))).filter(Boolean); if (!M.length || E.sala !== sala || U.ext) return false;
  const local = u => EXT + u.split('/').pop(), icone = u => EXT + u.split('/Almas-Impuras-Owlbear/')[1];
  ACOES = M.map(m => { const a = { titulo: m.action.title, semTitulo: m.action.title === 'Iniciativa', // esta página já traz título e ✕
     icone: new URL(icone(m.action.icon), location.href).href, url: local(m.action.popover), w: m.action.width, h: m.action.height }; if (m.background_url) { const q = a.fundo = document.createElement('iframe'); q.className = 'xfundo'; q.tabIndex = -1; q.setAttribute('aria-hidden', 'true'); q.src = local(m.background_url); document.body.append(q); } return a; });
  U.ext = true; desenhaUi(); setTimeout(preparaQuadro, 1500); return true;
}
/* ao sair da sala, as páginas da extensão fecham (cada uma se desliga sozinha) e o que elas puseram nas barras sai junto */
function desligaExtensao() {
  if (!U.ext) return; clearTimeout(preparo); U.ext = false; for (const id of [...JAN.keys()]) fechaJan(id); for (const q of [...PN]) soltaQuadro(q); for (const a of ACOES) if (a.fundo) a.fundo.remove(); ACOES = []; menusVivos = [];
  for (const k in Hs.ouv) delete Hs.ouv[k]; Hs.menus = []; for (const o of [Hs.ferramentas, Hs.modos, Hs.acoesF]) for (const k in o) delete o[k]; Hs.locais = []; Hs.versao++; Hs.ferrAtiva = 'mapa:mover'; Hs.modoAtivo = undefined; selAntes = ''; papelAntes = 'mestre'; gradeAntes = null;
}
