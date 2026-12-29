/* Mapa próprio · ferramentas e gestos. Um dedo usa a ferramenta; dois dedos (ou roda/botão do meio/espaço) sempre movem e aproximam o mapa. */
const MODOS = {
  mover: [['selecionar', 'Mover', 'mover']], area: [['area', 'Selecionar área', 'area']],
  desenho: [['livre', 'Pincel', 'pincel'], ['linha', 'Linha', 'linha'], ['ret', 'Retângulo', 'ret'], ['circ', 'Círculo', 'circ'], ['tri', 'Triângulo', 'tri'], ['hex', 'Hexágono', 'hex'], ['pol', 'Polígono', 'pol'], ['apagar', 'Borracha', 'borracha']],
  nevoa: [['ret', 'Retângulo', 'ret'], ['circ', 'Círculo', 'circ'], ['pol', 'Polígono', 'pol'], ['livre', 'Pincel', 'pincel'], ['selecionar', 'Mover formas', 'mover', 'Mover'], ['apagar', 'Borracha', 'borracha']],
  parede: [['parede', 'Parede', 'pol'], ['sala', 'Sala', 'ret'], ['porta', 'Porta', 'porta'], ['janela', 'Janela', 'janela'], ['cortina', 'Cortina: tapa a vista, deixa passar', 'cortina', 'Cortina'], ['luz', 'Luz', 'tocha'], ['selecionar', 'Editar paredes e luzes', 'mover', 'Editar'], ['apagar', 'Borracha', 'borracha']],
  texto: [['texto', 'Texto', 'texto']], nota: [['nota', 'Nota', 'nota']], ponteiro: [['laser', 'Ponteiro', 'ponteiro'], ['olhem', 'Olhem aqui: a tela de todos vai para onde você tocar', 'olhem', 'Olhem aqui']],
};
const Ferr = { nome: 'mover', modo: { mover: 'selecionar', area: 'area', desenho: 'livre', nevoa: 'ret', parede: 'parede', texto: 'texto', nota: 'nota', ponteiro: 'laser' }, cor: '#e14b4b', esp: 8, preen: .25, corte: true, espNev: 100, previa: null, traco: null, regua: null, area: null, laser: [], pol: null };
const modoAtual = () => Ferr.modo[Ferr.nome];
/* a régua é uma só, a da extensão: nada de régua própria aqui */
const REGUA = 'br.almasimpuras/regua';
function ferramenta(n) { if (n === 'medir') { if (Hs.ferramentas[REGUA]) { fimPoligono(); E.sel.clear(); Hs.ativa(REGUA); mudou(); } return; } if (E.papel !== 'mestre' && (n === 'nevoa' || n === 'parede' || n === 'nota')) return; fimPoligono(); Ferr.nome = n; Ferr.regua = null; E.sel = new Set([...E.sel].filter(id => (n === 'mover' || n === 'area' || n === 'parede' || n === 'nevoa') && pegavel(itens().get(id)))); Hs.ativa('mapa:' + n); mudou(); }
const nevoaSel = () => Ferr.nome === 'nevoa' && modoAtual() === 'selecionar';
const paredeSel = () => Ferr.nome === 'parede' && modoAtual() === 'selecionar';
const pegavel = i => !!i && (nevoaSel() ? i.t === 'nev' : paredeSel() ? daParede(i) : i.t !== 'nev' && !daParede(i)) && (mexeEm(i) || i.camada === 'personagem' || i.camada === 'montaria' || i.camada === 'acessorio');

const aVista = i => (i.vis || E.papel === 'mestre') && !escondido(i);   // o que está no escuro ou escondido não se seleciona em grupo

/* ---------- formas ---------- */
function forma(tipo, a, b) {
  if (tipo === 'linha') return [a, b]; if (tipo === 'ret') return [a, [b[0], a[1]], b, [a[0], b[1]]];
  const r = Math.hypot(b[0] - a[0], b[1] - a[1]), n = tipo === 'circ' ? 56 : tipo === 'hex' ? 6 : 3, z = tipo === 'circ' ? 0 : Math.atan2(b[1] - a[1], b[0] - a[0]); return Array.from({ length: n }, (_, k) => [a[0] + Math.cos(z + k / n * 6.2832) * r, a[1] + Math.sin(z + k / n * 6.2832) * r]);
}
/* pontos do mundo -> item com centro próprio (para girar e redimensionar em volta do meio) */
function comCentro(o) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of o.pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } const x = (a + c) / 2, y = (b + d) / 2; return { ...o, x, y, pts: o.pts.map(p => [p[0] - x, p[1] - y]) }; }
const base = (pts, tipo) => { const f = tipo === 'livre' || tipo === 'linha'; return Ferr.nome === 'nevoa' ? { t: 'nev', camada: 'nevoa', pts, esp: f ? Ferr.espNev : 0, corte: Ferr.corte, x: 0, y: 0, r: 0, s: 1, vis: true } : { t: 'des', camada: 'desenho', forma: tipo, pts, fechado: !f, cor: Ferr.cor, esp: Ferr.esp, preen: f ? 0 : Ferr.preen, x: 0, y: 0, r: 0, s: 1, vis: true }; };
function fimPoligono(guarda, fecha) { const p = Ferr.pol; Ferr.pol = null; if (p && Ferr.nome === 'parede') { Ferr.traco = null; if (guarda && p.length > 1) poePar(novaPar(p, modoAtual() === 'cortina' ? 'cortina' : 'parede', fecha)); suja(); } else if (p) { Ferr.previa = null; if (guarda && p.length > 2) poe(comCentro(base(p, 'pol'))); suja(); } avisoPol(); }
function avisoPol() { $('#polbar').hidden = !Ferr.pol; $('#polbar .cheio').textContent = Ferr.nome === 'parede' ? 'Pronto' : 'Fechar forma'; }
function tracoPar(ponta) { const l = Ferr.pol; if (!l) return; Ferr.traco = { pts: ponta ? l.concat([ponta]) : l.slice(), cor: TIPOS_PAR[modoAtual() === 'cortina' ? 'cortina' : 'parede'][1] }; suja(1); }
/* ponto para porta e janela: em cima da parede mais perto */
function sobreParede(w, e) { const p = pontaPerto(w, e), S = paredes().lista.filter(i => i.tipo !== 'porta').flatMap(i => segmentos([i])), d = (q, s) => distSeg(q[0], q[1], [s[0], s[1]], [s[2], s[3]]); if (S.some(s => d(p, s) < 1)) return p; let m = null, k = 20 / cam().z; for (const s of S) { const n = d(w, s); if (n < k) { k = n; m = s; } } if (!m) return p; const dx = m[2] - m[0], dy = m[3] - m[1], t = lim(((w[0] - m[0]) * dx + (w[1] - m[1]) * dy) / (dx * dx + dy * dy), 0, 1); return [m[0] + dx * t, m[1] + dy * t]; }

/* onde o item vai parar. Ímã medido no vídeo do Owlbear (REFERENCIA.md): perto do centro da casa ou do cruzamento das linhas ele gruda;
   longe dos dois, fica onde foi solto. Mapas e paredes encaixam sempre. Ctrl/Alt inverte. pode(x, y) = o caminho até ali está livre */
const IMA = .25;
function encaixado(i, dx, dy, solto, pode) {
  if (solto || i.t === 'nota') return [dx, dy]; let a, q;
  if (daParede(i)) { a = i.t === 'luz' ? [i.x, i.y] : paraMundo(i, ...i.pts[0]); q = encaixaPonto(a[0] + dx, a[1] + dy); }
  else if (i.t === 'img' && i.camada !== 'mapa') {
    const x = i.x + dx, y = i.y + dy, d = p => Math.hypot(p[0] - x, p[1] - y), l = [encaixa(x, y, ...casasDe(i)), encaixa(x, y, 1), ...(/^hex/.test(E.cena.grade.tipo) ? [] : [encaixa(x, y, 2)])].filter(p => d(p) <= IMA * G && (!pode || pode(p))).sort((a, b) => d(a) - d(b)); return l.length ? [l[0][0] - i.x, l[0][1] - i.y] : [dx, dy];
  }
  else { const c = caixaMundo([i]), o = i.camada === 'mapa' && i.gx ? [i.gx[0] * i.s, i.gx[1] * i.s] : [0, 0]; a = [c[0] + o[0], c[1] + o[1]]; q = i.camada === 'mapa' ? [Math.round((a[0] + dx) / G) * G, Math.round((a[1] + dy) / G) * G] : encaixaPonto(a[0] + dx, a[1] + dy); }
  return [q[0] - a[0], q[1] - a[1]];
}
/* ao soltar, o token desliza até a casa e só então a mudança vale */
let assenta = null;
function acabaAssento() { const f = assenta; if (f) { assenta = null; f(); } }
function pousa(a) {
  const m = E.arrasto; if (!m || !a.livre) return fimArrasto(a); const [dx, dy] = a.fimD, de = new Map(a.de.map(v => [v.id, m.get(v.id)])), z = new Map(a.de.map(v => [v.id, { x: v.x + dx, y: v.y + dy }])), t0 = performance.now(), D = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 170;
  const fim = () => { E.arrasto = z; fimArrasto(a); }; assenta = fim;
  const passo = () => { if (assenta !== fim) return; const t = Math.min(1, (performance.now() - t0) / D), e = 1 - (1 - t) ** 3; if (t >= 1) return acabaAssento(); E.arrasto = new Map([...z].map(([id, q]) => { const p = de.get(id); return [id, { x: p.x + (q.x - p.x) * e, y: p.y + (q.y - p.y) * e }]; })); suja(1); requestAnimationFrame(passo); }; Ferr.regua = null; requestAnimationFrame(passo);
}
/* o mapa continua um pouco depois de solto */
let embalo = 0;
const rastro = [];
const marca = (dx, dy) => { rastro.push([performance.now(), dx, dy]); if (rastro.length > 12) rastro.shift(); };
function solto() {
  const n = performance.now(), l = rastro.filter(r => n - r[0] < 90); rastro.length = 0; if (l.length < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const dt = Math.max(16, n - l[0][0]); let vx = l.reduce((a, r) => a + r[1], 0) / dt, vy = l.reduce((a, r) => a + r[2], 0) / dt; if (Math.hypot(vx, vy) < .25) return;
  const eu = ++embalo; let u = n; const passo = () => { if (eu !== embalo) return; const t = performance.now(), d = Math.min(40, t - u), c = cam(); u = t; c.x -= vx * d / c.z; c.y -= vy * d / c.z; const k = Math.exp(-d / 190); vx *= k; vy *= k; suja(1); if (Math.hypot(vx, vy) > .02) requestAnimationFrame(passo); }; requestAnimationFrame(passo);
}

/* ---------- gestos ---------- */
const dedos = new Map(); let G0 = null, acao = null, espaco = false, segura = 0;
const pos = e => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function encaixeLivre(e) { return !E.cena.grade.encaixe !== !!(e && (e.ctrlKey || e.altKey)); }
tela.addEventListener('pointerdown', e => {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); fechaPopups();
  embalo++; rastro.length = 0; acabaAssento(); const p = pos(e); try { tela.setPointerCapture(e.pointerId); } catch (x) { /* teste */ } dedos.set(e.pointerId, p);
  if (dedos.size === 2) { if (acao && acao.volta && performance.now() - acao.em < 400) acao.volta(); cancela(); const [a, b] = [...dedos.values()]; G0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
  if (dedos.size > 2) return; const w = daTela(...p), rato = e.pointerType === 'mouse';
  if (e.button === 1 || espaco || (rato && e.button === 2)) { acao = { t: 'pan', p, clique: e.button === 2 ? w : null, ini: p }; return; }
  comeca(e, p, w);
});
function comeca(e, p, w) {
  const f = Ferr.nome, m = modoAtual(), folga = (e.pointerType === 'touch' ? 14 : 5) / cam().z;
  if (f.startsWith('ext:')) { acao = Toque.desce(e, p, w); return; }
  if (paredeSel() && E.sel.size === 1) { const i = itens().get([...E.sel][0]); if (i && i.t === 'par' && !i.trav) { const k = i.pts.findIndex(q => { const a = paraMundo(i, q[0], q[1]); return Math.hypot(a[0] - w[0], a[1] - w[1]) < (e.pointerType === 'touch' ? 22 : 11) / cam().z; }); if (k >= 0) { acao = { t: 'ponta', i, k }; return; } } }
  const al = E.sel.size === 1 && alcaLuz(itens().get([...E.sel][0])); if (al && Math.hypot(al.p[0] - w[0], al.p[1] - w[1]) < (e.pointerType === 'touch' ? 24 : 15) / cam().z) { acao = { t: 'facho', i: itens().get([...E.sel][0]) }; return; }
  if (f === 'mover' || f === 'area' || nevoaSel() || paredeSel()) {
    if (E.sel.size === 1 && !paredeSel()) { const i = itens().get([...E.sel][0]); if (i && !i.trav && i.t !== 'nota' && mexeEm(i)) { const a = alcas(i), perto = q => Math.hypot(q[0] - w[0], q[1] - w[1]) < (e.pointerType === 'touch' ? 24 : 12) / cam().z; if (perto(a.gira)) { acao = { t: 'gira', i, a0: Math.atan2(w[1] - i.y, w[0] - i.x) }; return; } if (a.cantos.some(perto)) { acao = { t: 'escala', i, d0: Math.hypot(w[0] - i.x, w[1] - i.y) }; return; } } }
    if (m === 'area' && !E.sel.has((acha(w[0], w[1], folga, i => !i.trav && pegavel(i)) || {}).id)) { acao = { t: 'area', w }; Ferr.area = [...w, ...w]; return; }
    const i = acha(w[0], w[1], folga, i => !i.trav && pegavel(i)), soma = e.shiftKey || e.ctrlKey || e.metaKey;
    acao = { t: 'toque', p, w, i, soma, pan: p, porta: f === 'mover' && !i ? portaA(w[0], w[1], folga) : null, nota: f === 'mover' && !soma ? acha(w[0], w[1], folga / 2, i => i.t === 'nota') : null };
    if (acao.nota && i && i !== acao.nota) acao.nota = null; clearTimeout(segura); if (acao.porta && E.papel === 'mestre') segura = setTimeout(() => { if (acao && acao.t === 'toque' && !acao.moveu) { portaPop(acao.porta); acao = { t: 'nada' }; } }, 480);
    if (i && e.shiftKey && e.pointerType === 'mouse') acao.pan = null; return;
  }
  if (f === 'parede' && m !== 'apagar') {
    if (m === 'luz') { acao = { t: 'luz', p, w: encaixeLivre(e) ? w : encaixaPonto(w[0], w[1]) }; return; }   // só ao soltar: o primeiro dedo de uma pinça não pode deixar uma luz no mapa
    if (m === 'parede' || m === 'cortina') { const s = pontaPerto(w, e), l = Ferr.pol || (Ferr.pol = []), junto = q => q && Math.hypot(q[0] - s[0], q[1] - s[1]) < 12 / cam().z; if (l.length > 2 && junto(l[0])) { acao = null; return fimPoligono(true, true); } if (l.length > 1 && junto(l[l.length - 1])) { acao = null; return fimPoligono(true); } acao = { t: 'parede', p }; if (!junto(l[l.length - 1])) { l.push(s); desfazPonto(); } tracoPar(); avisoPol(); return; }
    acao = { t: 'vao', a: m === 'sala' ? pontaPerto(w, e) : sobreParede(w, e), m }; return;
  }
  const s = encaixeLivre(e) ? w : encaixaPonto(w[0], w[1]);
  if (f === 'ponteiro' && m === 'olhem' && hospeda()) { acao = { t: 'olhem', p, w }; return; }
  if (f === 'ponteiro') { Ferr.laser.push([w[0], w[1], performance.now(), true]); OLHAR.laser.push([w[0], w[1], 0, true]); acao = { t: 'laser' }; suja(1); return; }
  if (f === 'texto' || f === 'nota') { acao = { t: f, p, w }; return; }
  if (m === 'apagar') { acao = { t: 'apaga', ids: new Set(), em: performance.now(), volta() { for (let k = this.ids.size; k > 0; k--) desfaz(); } }; apaga(w, folga); return; }
  if (m === 'pol') { const l = Ferr.pol || (Ferr.pol = []); if (l.length > 2 && Math.hypot(l[0][0] - s[0], l[0][1] - s[1]) < 18 / cam().z) return fimPoligono(true); l.push(s); poligono(s); acao = { t: 'pol' }; desfazPonto(); avisoPol(); return; }
  if (m === 'livre') { acao = { t: 'livre', pts: [w] }; Ferr.previa = base([w], 'livre'); suja(1); return; }
  acao = { t: 'forma', a: s, m }; Ferr.previa = null;
}
/* dois dedos para aproximar o mapa no meio de uma forma: o ponto que o primeiro dedo pôs sai */
function desfazPonto() { acao.em = performance.now(); acao.volta = () => { const l = Ferr.pol; if (!l) return; l.pop(); if (!l.length) { Ferr.pol = Ferr.previa = Ferr.traco = null; } else if (Ferr.nome === 'parede') tracoPar(); else poligono(l[l.length - 1]); avisoPol(); }; }
function poligono(ponta) { const l = Ferr.pol; if (!l) return; const p = l.concat([ponta]); Ferr.previa = Ferr.nome === 'nevoa' ? (l.length > 2 ? base(l.slice(), 'pol') : null) : { ...base(p, 'linha'), cor: Ferr.cor, esp: Math.max(2, Ferr.esp) }; if (Ferr.nome === 'nevoa') Ferr.regua = null; suja(1); }
function apaga(w, folga) { const t = Ferr.nome === 'nevoa' ? 'nev' : 'des', i = acha(w[0], w[1], folga, i => (Ferr.nome === 'parede' ? daParede(i) : i.t === t) && !i.trav && !acao.ids.has(i.id)); if (i) { acao.ids.add(i.id); tira([i.id]); } }
/* o que o mouse diz (só no computador): seta no vazio, dedo sobre o que dá para pegar, mão aberta nos pontos de girar e de luz, mão fechada ao arrastar */
let cursAgora = '', ratoU = null;
const cursorDeNovo = () => { if (ratoU && !dedos.size && !Ferr.nome.startsWith('ext:')) cursorSobre({ pointerType: 'mouse' }, ratoU); };   // trocou a ferramenta ou a seleção com o mouse parado
const PEGA = { pan: 1, arrasta: 1, gira: 1, facho: 1, ponta: 1 };
function cursorSobre(e, w) {
  if (e.pointerType !== 'mouse') return; ratoU = w; const f = Ferr.nome, folga = 5 / cam().z, seleciona = f === 'mover' || f === 'area' || nevoaSel() || paredeSel(); let c = '';
  if (espaco) c = 'grab'; else if (MIRA.f) c = 'crosshair'; else if (!seleciona) c = f === 'nota' ? 'pointer' : f === 'texto' ? 'text' : 'crosshair'; else {
    const i = E.sel.size === 1 && itens().get([...E.sel][0]), perto = (q, r) => Math.hypot(q[0] - w[0], q[1] - w[1]) < r / cam().z, al = i && alcaLuz(i);
    if (al && perto(al.p, 15)) c = 'grab'; else if (i && !i.trav && mexeEm(i) && !paredeSel()) { const a = alcas(i), k = a.cantos.findIndex(q => perto(q, 12)); if (perto(a.gira, 12)) c = 'grab'; else if (k >= 0) { const q = a.cantos[k]; c = (q[0] - i.x) * (q[1] - i.y) > 0 ? 'nwse-resize' : 'nesw-resize'; } }
    if (!c && acha(w[0], w[1], folga, i => !i.trav && pegavel(i)) || !c && f === 'mover' && portaA(w[0], w[1], folga)) c = 'pointer'; if (!c && f === 'area') c = 'crosshair';
  }
  if (cursAgora !== c) { cursAgora = c; tela.style.cursor = c && curs(c); }
}
function cursorDeAcao() { if (acao && PEGA[acao.t] && cursAgora !== 'grabbing') tela.style.cursor = curs(cursAgora = 'grabbing'); }
tela.addEventListener('pointermove', e => {
  const p = pos(e); if (!dedos.has(e.pointerId)) { if (Ferr.pol && Ferr.nome === 'parede') tracoPar(pontaPerto(daTela(...p), e)); else if (Ferr.pol) poligono(encaixeLivre(e) ? daTela(...p) : encaixaPonto(...daTela(...p))); else if (Ferr.nome.startsWith('ext:')) Toque.sobre(e, daTela(...p)); else cursorSobre(e, daTela(...p)); return; }
  if (e.pointerType === 'mouse') queueMicrotask(cursorDeAcao);
  dedos.set(e.pointerId, p);
  if (dedos.size >= 2 && G0) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = cam(); marca(m[0] - G0.m[0], m[1] - G0.m[1]); c.x -= (m[0] - G0.m[0]) / c.z; c.y -= (m[1] - G0.m[1]) / c.z; zoomEm(m[0], m[1], d / G0.d); G0 = { d, m }; return; }
  if (!acao) return; const w = daTela(...p), c = cam();
  switch (acao.t) {
    case 'ext': Toque.move(e, acao, p, w); break;
    case 'pan': marca(p[0] - acao.p[0], p[1] - acao.p[1]); c.x -= (p[0] - acao.p[0]) / c.z; c.y -= (p[1] - acao.p[1]) / c.z; acao.p = p; suja(1); break;
    case 'toque': {
      const acao0 = acao.p;
      if (!acao.moveu && Math.hypot(p[0] - acao.p[0], p[1] - acao.p[1]) < (e.pointerType === 'touch' ? 9 : 4)) break; acao.moveu = true; clearTimeout(segura);
      if (!acao.i || MIRA.f) { acao = { t: 'pan', p }; c.x -= (p[0] - acao0[0]) / c.z; c.y -= (p[1] - acao0[1]) / c.z; suja(1); break; }
      // arrastar não seleciona: o menu do token só abre com um toque
      if (!E.sel.has(acao.i.id)) { if (acao.soma) E.sel.add(acao.i.id); else if (E.sel.size) { E.sel.clear(); mudou(); } }
      const ids = comPresos((E.sel.size ? [...E.sel] : [acao.i.id]).filter(id => { const v = itens().get(id); return v && !v.trav; }), true); acao = { t: 'arrasta', i: acao.i, w: acao.w, ids, de: ids.map(id => itens().get(id)).filter(Boolean) }; E.arrastando = true; menuSel();
    } // segue arrastando
    case 'arrasta': {
      let dx = w[0] - acao.w[0], dy = w[1] - acao.w[1]; const i = acao.i; acao.livre = true;   // segue o dedo; o encaixe é só ao soltar
      let cam2 = [[i.x, i.y], [i.x + dx, i.y + dy]];
      if (E.papel !== 'mestre' && paredes().anda.length) {   // o jogador contorna as paredes: o dedo faz o caminho, a régua soma as voltas
        const l = acao.passo || (acao.passo = [[i.x, i.y]]), z = [i.x + dx, i.y + dy], u = acao.fim || l[0]; if (livre(l[l.length - 1], z)) acao.fim = z; else if (livre(u, z) && (u[0] !== z[0] || u[1] !== z[1])) { l.push(u); acao.fim = z; }
        while (l.length > 1 && livre(l[l.length - 2], acao.fim || u)) l.pop(); const f = acao.fim || l[0]; dx = f[0] - i.x; dy = f[1] - i.y; cam2 = l.concat([f]);
      }
      let d = encaixado(i, dx, dy, encaixeLivre(e), E.papel === 'mestre' ? null : c => livre([i.x + dx, i.y + dy], c)); if (E.papel !== 'mestre' && !livre([i.x + dx, i.y + dy], [i.x + d[0], i.y + d[1]])) d = [dx, dy]; acao.fimD = d; const medida = cam2.slice(0, -1).concat([[i.x + d[0], i.y + d[1]]]);
      E.arrasto = new Map(acao.de.map(v => [v.id, { x: v.x + dx, y: v.y + dy }])); if (i.t === 'img' && i.camada !== 'mapa') Ferr.regua = { pts: cam2, txt: textoDist(medida.reduce((n, q, k) => k ? n + casasEntre(medida[k - 1], q) : 0, 0)) }; suja(1); break;
    }
    case 'parede': if (acao.moveu || Math.hypot(p[0] - acao.p[0], p[1] - acao.p[1]) > 10) { acao.moveu = true; tracoPar(acao.b = pontaPerto(w, e)); } break;
    case 'vao': { const a = acao.a, b = acao.b = acao.m === 'sala' ? pontaPerto(w, e) : sobreParede(w, e), sala = acao.m === 'sala'; Ferr.traco = { pts: sala ? forma('ret', a, b) : [a, b], fechado: sala, cor: TIPOS_PAR[sala ? 'parede' : acao.m][1] }; suja(1); break; }
    case 'ponta': { const i = acao.i, q = pontaPerto(w, e, i.id), pts = i.pts.map(z => paraMundo(i, z[0], z[1])); pts[acao.k] = q; acao.pts = pts; Ferr.traco = { pts, fechado: i.fechado, cor: TIPOS_PAR[i.tipo][1] }; suja(1); break; }
    case 'facho': { const i = acao.i; let a = Math.atan2(w[1] - i.y, w[0] - i.x); if (!encaixeLivre(e)) a = Math.round(a / (Math.PI / 36)) * Math.PI / 36; E.arrasto = new Map([[i.id, { luz: { ...i.luz, dir: a - (i.t === 'img' ? i.r : 0) } }]]); E.arrastando = true; menuSel(); suja(1); break; }
    case 'gira': { let r = acao.i.r + Math.atan2(w[1] - acao.i.y, w[0] - acao.i.x) - acao.a0; if (!encaixeLivre(e)) r = Math.round(r / (Math.PI / 12)) * Math.PI / 12; E.arrasto = new Map([[acao.i.id, { r }]]); E.arrastando = true; menuSel(); suja(1); break; }
    case 'escala': { const i = acao.i; let s = i.s * Math.hypot(w[0] - i.x, w[1] - i.y) / acao.d0; if (!encaixeLivre(e) && i.t === 'img' && i.camada !== 'mapa') { const n = Math.max(i.w, i.h) * s / G; s = (n < .75 ? .5 : Math.round(n)) * G / Math.max(i.w, i.h); } E.arrasto = new Map([[i.id, { s: lim(s, .05, 60) }]]); E.arrastando = true; menuSel(); suja(1); break; }
    case 'area': Ferr.area = [...acao.w, ...w]; suja(1); break;
    case 'laser': Ferr.laser.push([w[0], w[1], performance.now()]); OLHAR.laser.push([w[0], w[1]]); suja(1); break;
    case 'apaga': apaga(w, 14 / c.z); break;
    case 'livre': { const l = acao.pts, u = l[l.length - 1]; if (Math.hypot(u[0] - w[0], u[1] - w[1]) > 3 / c.z) { l.push(w); Ferr.previa = base(l.slice(), 'livre'); suja(1); } break; }
    case 'forma': { const b = encaixeLivre(e) ? w : encaixaPonto(...w); acao.b = b; const pts = forma(acao.m, acao.a, b); Ferr.previa = base(pts, acao.m); const n = acao.m === 'ret' ? null : Math.hypot(b[0] - acao.a[0], b[1] - acao.a[1]) / G; Ferr.dica = n == null ? `${textoDist(Math.abs(b[0] - acao.a[0]) / G)} × ${textoDist(Math.abs(b[1] - acao.a[1]) / G)}` : textoDist(n); suja(1); break; }
  }
});
let ultToque = null;
function solta(e) {
  if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); clearTimeout(segura); if (e.pointerType === 'mouse') { const w = daTela(...pos(e)); setTimeout(() => { if (!dedos.size) Ferr.nome.startsWith('ext:') ? Toque.sobre(e, w) : cursorSobre(e, w); }); } if (G0) { if (dedos.size < 2) { if (!dedos.size) solto(); G0 = null; acao = dedos.size ? { t: 'nada' } : null; } suja(); menuSel(); return; }
  const a = acao; acao = null; if (!a || dedos.size) return;
  switch (a.t) {
    case 'ext': Toque.sobe(e, a, daTela(...pos(e))); break;
    case 'pan': if (!a.clique) solto(); if (a.clique && Math.hypot(a.p[0] - a.ini[0], a.p[1] - a.ini[1]) < 4) { const po = Ferr.nome === 'mover' && portaA(a.clique[0], a.clique[1], 4 / cam().z); if (po && E.papel === 'mestre') { portaPop(po); break; } const q = acha(a.clique[0], a.clique[1], 4 / cam().z, pegavel); E.sel.clear(); U.calado = false; if (q) E.sel.add(q.id); mudou(); } break;
    case 'toque': {
      if (MIRA.f) { MIRA.toca(a.i, a.w); break; } if (!a.i) tocouVazio(); if (a.nota) { abreNota(a.nota); break; }
      if (a.porta) { tocaPorta(a.porta); break; } U.calado = false; const agora = performance.now(), duplo = !a.i && ultToque && agora - ultToque[0] < 360 && Math.hypot(a.p[0] - ultToque[1][0], a.p[1] - ultToque[1][1]) < 26; ultToque = a.i || duplo ? null : [agora, a.p];
      if (duplo) { const q = acha(a.w[0], a.w[1], 6 / cam().z, pegavel); E.sel.clear(); if (q) E.sel.add(q.id); mudou(); break; }   // travado (mapa): toque duplo
      if (a.i) { if (a.soma) E.sel.has(a.i.id) ? E.sel.delete(a.i.id) : E.sel.add(a.i.id); else { E.sel.clear(); E.sel.add(a.i.id); } } else if (!a.soma) E.sel.clear(); mudou(); break; }
    case 'arrasta': U.calado = true; pousa(a); break;
    case 'gira': case 'escala': case 'facho': fimArrasto(a); break;
    case 'area': { const [x0, y0, x1, y1] = Ferr.area, q = [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]; Ferr.area = null; U.calado = false; E.sel.clear(); for (const i of itens().values()) if (!i.trav && pegavel(i) && aVista(i)) { const b = caixaMundo([i]); if (b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) E.sel.add(i.id); } mudou(); break; }
    case 'parede': if (a.moveu && a.b && Ferr.pol) { const l = Ferr.pol, j = q => Math.hypot(q[0] - a.b[0], q[1] - a.b[1]) < 1; if (l.length > 2 && j(l[0])) fimPoligono(true, true); else { if (!j(l[l.length - 1])) l.push(a.b); tracoPar(); } } break;
    case 'vao': Ferr.traco = null; if (a.b && Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]) > 8 / cam().z) { if (a.m !== 'sala') poePar(novaPar([a.a, a.b], a.m)); else if (a.a[0] !== a.b[0] && a.a[1] !== a.b[1]) poePar(novaPar(forma('ret', a.a, a.b), 'parede', true)); } suja(); break;
    case 'ponta': Ferr.traco = null; if (a.pts) { const c = comCentro({ pts: a.pts }); muda([a.i.id], () => ({ pts: c.pts, x: c.x, y: c.y, r: 0, s: 1 })); } suja(); break;
    case 'luz': { const [id] = poe({ t: 'luz', camada: 'parede', x: a.w[0], y: a.w[1], luz: { ...LUZES[1][2] } }); Ferr.modo.parede = 'selecionar'; seleciona([id]); if (!luzLigada()) avisa('Para valer, ligue a Visão dinâmica'); break; }
    case 'texto': pedeTexto(a.w); break; case 'nota': notaJan(a.w); break; case 'olhem': if (Math.hypot(...pos(e).map((v, k) => v - a.p[k])) < 24) olhemAqui(a.w); break;
    case 'livre': { const l = simplifica(a.pts, .8 / cam().z); Ferr.previa = null; poe(comCentro(base(l, 'livre'))); break; }
    case 'forma': Ferr.previa = null; if (a.b && Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]) > 6 / cam().z && (a.m !== 'ret' || (a.b[0] !== a.a[0] && a.b[1] !== a.a[1]))) poe(comCentro(base(forma(a.m, a.a, a.b), a.m))); else suja(); break;
  }
  menuSel();
}
function fimArrasto(a) {
  const m = E.arrasto; E.arrasto = null; E.arrastando = false; Ferr.regua = null; if (!m) { suja(); return; }
  muda([...m.keys()], v => { const n = m.get(v.id); if ((n.x === undefined || (n.x === v.x && n.y === v.y)) && (n.r === undefined || n.r === v.r) && (n.s === undefined || n.s === v.s) && !n.luz) return null;
    // acessório solto em cima de um personagem fica preso nele; solto fora, desprende
    if (a.t === 'arrasta' && v.camada === 'acessorio' && v.id === a.i.id) { let p = null; const o = ordenados(); for (let k = o.length - 1; k >= 0 && !p; k--) if ((o[k].camada === 'personagem' || o[k].camada === 'montaria') && dentro(o[k], n.x, n.y)) p = o[k].id; return { ...n, preso: p || undefined }; } return n; }); mudou();
}
function cancela() { clearTimeout(segura); if (E.arrasto && conversa()) olhouDeNovo(); if (acao && acao.t === 'ext') Toque.cancela(); acao = null; E.arrasto = null; E.arrastando = false; Ferr.previa = Ferr.pol ? Ferr.previa : null; if (!Ferr.pol) Ferr.traco = null; Ferr.area = null; if (Ferr.nome === 'mover') Ferr.regua = null; suja(); }
tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', e => { if (dedos.delete(e.pointerId)) { G0 = null; cancela(); menuSel(); } });
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e), k = e.deltaMode === 1 ? 30 : 1; if (e.ctrlKey || Math.abs(e.deltaY) >= 40 || e.deltaMode) zoomEm(p[0], p[1], Math.exp(-lim(e.deltaY * k, -240, 240) * (e.ctrlKey ? .01 : .0016))); else { cam().x += e.deltaX / cam().z; cam().y += e.deltaY / cam().z; suja(1); } }, { passive: false });
tela.addEventListener('dblclick', e => { if (Ferr.pol) return fimPoligono(true); if (Ferr.nome.startsWith('ext:')) return Toque.duplo(e, daTela(...pos(e))); const w = daTela(...pos(e)), i = acha(w[0], w[1], 4 / cam().z, i => pegavel(i) && !i.trav); if (i && i.t === 'txt' && mexeEm(i)) pedeTexto([i.x, i.y], i); });

/* ---------- teclado ---------- */
addEventListener('keydown', e => {
  if (noInicio()) { if (e.key === 'Escape' && !$('#janela').hidden) fechaJanela(); return; }
  if (e.target.closest('input,textarea,select')) { if (e.key === 'Escape' && e.target.id === 'busca') abreBusca(); return; } if (!$('#janela').hidden) { if (e.key === 'Escape' && !$('#janela').dataset.preso) fechaJanela(); return; } const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), s = [...E.sel], M = E.papel === 'mestre', D = M || (s.length > 0 && s.every(id => meu(itens().get(id)))), Q = podePor(); let ok = true;
  if (Ferr.nome.startsWith('ext:')) { Hs.chama('onKeyDown', { key: e.key, code: e.code, altKey: e.altKey, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, repeat: e.repeat }); if (k === 'escape' || k === 'enter') return e.preventDefault(); }
  if (k === ' ') { espaco = true; if (!acao) tela.style.cursor = curs(cursAgora = 'grab'); } else if (c && k === 'z') e.shiftKey ? refaz() : desfaz(); else if (c && k === 'y') refaz();
  else if (c && k === 'c') E.copia = s.map(id => itens().get(id)).filter(Boolean); else if (c && k === 'v' && Q) { if (E.copia.length) seleciona(duplica(E.copia)); } else if (c && k === 'd' && D && Q) FAZ.dup();
  else if (c && k === 'k' && Q) abreBusca(); else if (c && k === 'i' && Q) gerente(); else if (c && k === 'a') seleciona([...itens().values()].filter(i => !i.trav && pegavel(i) && aVista(i)).map(i => i.id));
  else if (c || e.altKey) ok = false;
  else if ((k === 'delete' || k === 'backspace') && D) FAZ.apaga(); else if (k === 'escape') { MIRA.sai(); if (Ferr.pol) fimPoligono(); Ferr.regua = null; E.sel.clear(); fechaPopups(); mudou(); } else if (k === 'enter' && Ferr.pol) fimPoligono(true);
  else if (/^arrow/.test(k) && s.length) { const p = E.cena.grade.encaixe && !e.shiftKey ? G : 10, d = { arrowleft: [-p, 0], arrowright: [p, 0], arrowup: [0, -p], arrowdown: [0, p] }[k]; if (M || s.every(id => { const i = itens().get(id); return livre([i.x, i.y], [i.x + d[0], i.y + d[1]]); })) muda(comPresos(s.filter(id => !itens().get(id).trav), true), i => ({ x: i.x + d[0], y: i.y + d[1] })); }
  else if (k === 'h' && M) FAZ.oculta(); else if (k === 'l' && D) FAZ.trava();
  else if (k === '+' || k === '=') zoomEm(V.w / 2, V.h / 2, 1.25); else if (k === '-') zoomEm(V.w / 2, V.h / 2, .8); else if (k === '0') enquadra(caixaMundo([...itens().values()]));
  else { const t = { v: 'mover', s: 'area', m: 'medir', d: 'desenho', f: 'nevoa', p: 'parede', t: 'texto', n: 'nota', q: 'ponteiro' }[k]; if (t) ferramenta(t); else ok = false; }
  if (ok) e.preventDefault();
});
addEventListener('keyup', e => { if (e.key === ' ') { espaco = false; if (!acao) tela.style.cursor = cursAgora = ''; } });
function seleciona(ids, calado) { U.calado = !!calado; E.sel = new Set(ids); mudou(); }
