/* Mapa próprio · ver o que os outros estão fazendo (pedido do dono, como no Foundry): o mouse ou o dedo de cada um com o nome, o token andando
   enquanto é arrastado, a régua dele, o ponteiro e o nome em cima do que ele selecionou. Só existe com a sala online (rede.js).
   Vai umas 20 vezes por segundo, só enquanto há movimento, pelo canal que pode perder; a seleção e o "parou" vão pelo canal garantido.
   Recado: {k:'olho', c: cena, n: ordem, p: [x, y] ou nada, t: 1 = dedo, a: [[id, x, y, r?, s?]], g: régua, l: pontos do ponteiro} e {k:'sel', l: ids}.
   MV = itens que estão deslizando na tela (vivo() lê daqui); VZ = o que cada pessoa mostra. Cursor e nomes são HTML por cima do mapa (#outros), sem toques. */
const OLHAR = { meu: guardado('mapa:olho', true), ver: guardado('mapa:olhar', true), rol: guardado('mapa:rolver', true), dad: guardado('mapa:dadosver', true), p: null, toque: false, t: 0, ult: 0, n: 0, foi: '', laser: [] }, VZ = new Map(), MV = new Map();
const movido = id => { const a = E.arrasto && E.arrasto.get(id); if (a) return a; const m = MV.get(id); return m && m.v; };

/* ---------- o que eu faço ---------- */
const RITMO = 50, conversa = () => RD.papel && (visita() || RD.q.size);
tela.addEventListener('pointermove', e => { if (conversa() && (e.isPrimary || !OLHAR.p)) olhou(pos(e), e.pointerType !== 'mouse'); });
tela.addEventListener('pointerdown', e => { if (conversa() && e.isPrimary) olhou(pos(e), e.pointerType !== 'mouse'); });
for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, e => { if (e.pointerType !== 'mouse' && e.isPrimary) paraOlho(); else olhou(OLHAR.p, false); });
tela.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') paraOlho(); });
function olhou(p, toque) { OLHAR.p = p; OLHAR.toque = toque; if (conversa() && !OLHAR.t) OLHAR.t = setTimeout(contaOlho, Math.max(0, RITMO - (performance.now() - OLHAR.ult))); }
const paraOlho = () => { if (OLHAR.p) olhou(null, OLHAR.toque); };
const N1 = v => Math.round(v * 10) / 10;
function contaOlho() {
  OLHAR.t = 0; OLHAR.ult = performance.now(); if (!conversa() || noInicio()) return; const m = { k: 'olho', c: E.cena.id }, w = OLHAR.meu && OLHAR.p && daTela(...OLHAR.p); if (w) { m.p = w.map(N1); if (OLHAR.toque) m.t = 1; }
  if (OLHAR.meu && E.arrasto && !assenta) { m.a = [...E.arrasto].filter(([, q]) => q.x !== undefined || q.r !== undefined).slice(0, 60).map(([id, q]) => [id, q.x === undefined ? null : N1(q.x), q.y === undefined ? null : N1(q.y), q.r === undefined ? null : Math.round(q.r * 1e3) / 1e3]); if (Ferr.regua) m.g = { p: Ferr.regua.pts.map(q => q.map(N1)), t: Ferr.regua.txt }; }
  if (OLHAR.meu && OLHAR.laser.length) m.l = OLHAR.laser.splice(0).slice(-12).map(q => [N1(q[0]), N1(q[1]), q[3] ? 1 : 0]); else OLHAR.laser.length = 0;
  const s = JSON.stringify(m), some = !m.p && !m.a; if (s === OLHAR.foi && !m.a) return; OLHAR.foi = s; m.n = ++OLHAR.n; todosOlho({ ...m, de: RD.eu }, null, some); if (E.arrasto && OLHAR.meu) olhouDeNovo();
}
/* parado com o token na mão: repete de vez em quando, para quem perdeu o último recado */
const olhouDeNovo = () => { if (!OLHAR.t) OLHAR.t = setTimeout(contaOlho, 250); };
function contaSel(sempre) { if (!conversa()) return; const l = OLHAR.meu ? [...E.sel].slice(0, 60) : [], s = l.join(); if (s === OLHAR.sel && !sempre) return; OLHAR.sel = s; todosOlho({ k: 'sel', l, de: RD.eu }, null, true); }
/* quem manda: o jogador, ao mestre; o mestre, a todos, sem o que está escondido */
function todosOlho(m, menos, certo) {
  if (visita()) return solitario() ? aosColegas(m, !certo) : certo && !(mestreQ().conta && m.k === 'olho') ? fala(mestreQ(), m) : olhoPor(mestreQ(), m); if (!hospeda()) return; const vale = id => daVer(itens().get(id)), o = { ...m };
  if (menos && !Array.isArray(o.a)) delete o.a; if (o.a) { o.a = o.a.slice(0, 60).filter(a => Array.isArray(a) && vale(a[0]) && (!menos || podeJog(menos, ['m', a[0], { d: { x: 0 }, x: [] }], itens().get(a[0])))); if (!o.a.length) { delete o.a; delete o.g; } } if (menos) m.a = o.a; if (o.k === 'sel') { o.l = (Array.isArray(o.l) ? o.l : []).slice(0, 60).filter(vale); if (menos) m.l = o.l; }
  const t = JSON.stringify(o); certo = certo || o.k === 'sel' || !o.p && !o.a; for (const q of RD.q.values()) if (q.dentro && q !== menos) certo && !(q.conta && o.k === 'olho') ? fala(q, o) : olhoPor(q, o, t);
}

/* ---------- o que os outros fazem ---------- */
const deVZ = con => { let v = VZ.get(con); if (!v) VZ.set(con, v = { sel: [], n: 0, laser: [], a: [] }); return v; }, par2 = p => Array.isArray(p) && numero(p[0]) && numero(p[1]);
function chegaOlho(m) {
  if (!m.de || m.de === RD.eu || !RD.papel || !E.cena) return; const v = deVZ(m.de);
  if (m.k === 'sel') { v.sel = (m.l || []).filter(x => typeof x === 'string'); const j = Hs.jogadores.find(p => p.connectionId === m.de); if (j && !Hs.igual(j.selection, v.sel)) { j.selection = v.sel; Hs.emite('party', Hs.jogadores); } suja(); return; }
  if (!OLHAR.ver || m.c !== E.cena.id) { v.p = null; v.g = null; return poeOlhos(); } const agora = performance.now(); if (m.n < v.n && v.n - m.n < 500 && agora - v.at < 1500) return; v.n = m.n; v.at = agora; v.toque = !!m.t;
  if (par2(m.p)) { if (!v.p || Math.hypot(v.p[0] - m.p[0], v.p[1] - m.p[1]) * cam().z > 1600) v.p = m.p.slice(0, 2); v.q = m.p.slice(0, 2); v.fora = 0; } else if (v.p && !v.fora) v.fora = agora;
  const a = Array.isArray(m.a) ? m.a : [], ids = new Set(a.map(x => x[0])); for (const id of v.a) if (!ids.has(id)) { const q = MV.get(id); if (q && q.de === m.de) q.solto = agora; }
  for (const [id, x, y, r] of a) { const i = itens().get(id); if (!i || E.arrasto && E.arrasto.has(id)) continue; const q = MV.get(id) || { v: { x: i.x, y: i.y, r: i.r } }; q.de = m.de; q.at = agora; q.solto = 0; q.fim = false; q.x = numero(x) ? x : i.x; q.y = numero(y) ? y : i.y; q.r = numero(r) ? r : i.r; MV.set(id, q); }
  v.a = [...ids]; v.g = m.g && Array.isArray(m.g.p) && m.g.p.length > 1 && m.g.p.every(par2) && a.length ? { p: m.g.p.slice(0, 40), t: String(m.g.t || '').slice(0, 30), i: a[0][0] } : null; if (v.g || v.tinhaG) suja(1); v.tinhaG = !!v.g;
  if (Array.isArray(m.l)) { for (const q of m.l.slice(0, 12)) if (par2(q)) v.laser.push([q[0], q[1], agora, q[2]]); suja(1); } andaOlhos();
}
/* a mudança chegou: o token continua de onde está sendo visto até o lugar certo, em vez de pular */
function desliza(P) {
  if (calmo() || document.hidden || V.pausa) { for (const [id] of P) MV.delete(id); return; }
  for (const [id, n] of P) { const a = itens().get(id); if (!a || !n || daParede(a) || a.x === n.x && a.y === n.y && a.r === n.r || E.arrasto && E.arrasto.has(id)) { if (!n) MV.delete(id); else { const q = MV.get(id); if (q && q.solto) Object.assign(q, { x: n.x, y: n.y, r: n.r, fim: true }); } continue; } const q = MV.get(id) || { v: { x: a.x, y: a.y, r: a.r } }; if (Math.hypot(q.v.x - n.x, q.v.y - n.y) > 60 * G) { MV.delete(id); continue; } Object.assign(q, { x: n.x, y: n.y, r: n.r, fim: true, solto: 0, at: performance.now() }); MV.set(id, q); }
  if (MV.size) andaOlhos();
}
/* o lugar do último toque fica à vista por dois segundos: um toque rápido, no celular, mal aparecia para os outros */
const FICA = v => v.toque ? 2000 : 300;
let olhoRaf = 0, olhoAt = 0;
function andaOlhos() { if (!olhoRaf) { olhoAt = performance.now(); olhoRaf = requestAnimationFrame(passoOlhos); } }
const volta1 = d => Math.atan2(Math.sin(d), Math.cos(d));
function passoOlhos(agora) {
  olhoRaf = 0; const dt = Math.min(100, Math.max(1, agora - olhoAt)), k = 1 - Math.exp(-dt / 55); olhoAt = agora; let vive = false, mexe = false;
  for (const [id, q] of MV) {
    const i = itens().get(id); if (!i) { MV.delete(id); mexe = true; continue; } if (!q.fim && (q.solto && agora - q.solto > 700 || agora - q.at > 1600)) Object.assign(q, { x: i.x, y: i.y, r: i.r, fim: true });   // soltou e nada mudou, ou a pessoa sumiu: volta para o lugar
    const v = q.v, dx = q.x - v.x, dy = q.y - v.y, dr = volta1(q.r - v.r), perto = Math.hypot(dx, dy) < .4 && Math.abs(dr) < .004; if (perto) { if (q.fim) { MV.delete(id); mexe = true; continue; } if (dx || dy || dr) { q.v = { x: q.x, y: q.y, r: q.r }; mexe = true; } } else { q.v = { x: v.x + dx * k, y: v.y + dy * k, r: v.r + dr * k }; mexe = true; } vive = true;
  }
  for (const v of VZ.values()) if (v.p) { const f = v.fora && agora - v.fora; if (f > FICA(v) + 600) { v.p = null; continue; } const dx = v.q[0] - v.p[0], dy = v.q[1] - v.p[1]; if (Math.hypot(dx, dy) * cam().z > .3) { v.p = [v.p[0] + dx * k, v.p[1] + dy * k]; vive = true; } else v.p = v.q.slice(); if (f) vive = true; }
  if (mexe) suja(1); poeOlhos(); if (vive) olhoRaf = requestAnimationFrame(passoOlhos);
}
function olhosGente() { const L = new Set(RD.gente.map(p => p.con)); for (const c of VZ.keys()) if (!L.has(c)) VZ.delete(c); $$('#outros [data-con]').forEach(d => d.remove()); poeOlhos(); const n = RD.gente.length; if (n > (OLHAR.gn || 0) && OLHAR.p) { OLHAR.foi = ''; olhou(OLHAR.p, OLHAR.toque); } OLHAR.gn = n; }   /* quem acabou de chegar vê o mouse que está parado */
function olhosLimpa() { VZ.clear(); if (MV.size) { MV.clear(); suja(); } OLHAR.foi = ''; OLHAR.sel = undefined; const d = $('#outros'); if (d) d.remove(); }

/* ---------- na tela ---------- */
const camadaO = () => $('#outros') || (() => { const d = document.createElement('div'); d.id = 'outros'; d.setAttribute('aria-hidden', 'true'); $('#mesa').append(d); return d; })();
const setaO = (c, s) => s && s !== 'sistema' && Object.hasOwn(MOU.S, s) ? MOU.svg(s, 'seta', 30) : `<svg width="26" height="26" viewBox="0 0 32 32"><path d="M4 3.500V24.500L9.800 19.400L13.300 27.400L17.600 25.500L14 17.700L21.800 17.200Z" fill="${c}" stroke="#140a0a" stroke-width="2.600" stroke-linejoin="round" paint-order="stroke"/></svg>`;
/* chamada a cada quadro do mapa e a cada passo dos cursores */
function poeOlhos() {
  if (!RD.papel || !VZ.size || !E.sala) { const d = $('#outros'); if (d && d.childElementCount) d.textContent = ''; return; } const raiz = camadaO(), nomes = new Map();
  for (const p of RD.gente) {
    if (p.con === RD.eu) continue; const v = VZ.get(p.con); let d = raiz.querySelector(`[data-con="${CSS.escape(p.con)}"]`); if (!v) { if (d) d.remove(); continue; } const c = corBoa(p.cor, '#e9c27a');
    if (OLHAR.ver && v.p) { if (!d) { d = document.createElement('div'); d.className = 'olho'; d.dataset.con = p.con; d.style.setProperty('--c', c); d.innerHTML = `<i class="o-m">${setaO(c, p.sk)}</i><i class="o-t"></i><b>${esc(p.nome)}</b>`; raiz.append(d); } const [x, y] = naTela(...v.p); d.classList.toggle('toque', v.toque); d.classList.toggle('sai', !!v.fora && performance.now() - v.fora > FICA(v)); d.classList.toggle('leva', v.a.length > 0); d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; d.hidden = x < -40 || y < -40 || x > V.w + 40 || y > V.h + 40; } else if (d) d.remove();
    if (OLHAR.ver) for (const id of new Set([...v.sel, ...v.a.slice(0, 1)])) { const l = nomes.get(id) || []; l.push([p.nome + (v.g && v.g.i === id && v.g.t ? ' · ' + v.g.t : ''), c]); nomes.set(id, l); }
  }
  const usa = new Set(); for (const [id, l] of nomes) {
    const i = itens().get(id); if (!i || (!i.vis && E.papel !== 'mestre') || escondido(i)) continue; const b = caixaMundo([vivo(i)]), [x, y] = naTela((b[0] + b[2]) / 2, b[1]); if (x < -80 || y < -10 || x > V.w + 80 || y > V.h + 40) continue; usa.add(id);
    let d = raiz.querySelector(`[data-tok="${CSS.escape(id)}"]`); const h = l.map(([n, c]) => `<b style="--c:${c}">${esc(n)}</b>`).join(''); if (!d) { d = document.createElement('div'); d.className = 'nt'; d.dataset.tok = id; raiz.append(d); } if (d.dataset.h !== h) { d.innerHTML = h; d.dataset.h = h; } d.style.transform = `translate(${x.toFixed(1)}px,${(y - 7).toFixed(1)}px) translate(-50%,-100%)`;
  }
  for (const d of raiz.querySelectorAll('[data-tok]')) if (!usa.has(d.dataset.tok)) d.remove();
}
/* contorno do que os outros selecionaram, régua e ponteiro deles, na cor de cada um. Chamada no fim de pinta(); true = ainda há o que animar */
function pintaOlhos(agora) {
  if (!RD.papel || !OLHAR.ver) return false; const u = 1 / cam().z; let anima = false;
  for (const p of RD.gente) {
    const v = p.con !== RD.eu && VZ.get(p.con); if (!v) continue; const c = corBoa(p.cor, '#e9c27a');
    for (const id of new Set([...v.sel, ...v.a.slice(0, 1)])) { const i0 = itens().get(id); if (!i0 || i0.t === 'par' || (!i0.vis && E.papel !== 'mestre') || escondido(i0)) continue; const i = vivo(i0), q = cantos(i); fita(q, 3.4 * u, i.x, i.y, '#140a0a', .6, true); fita(q, 1.8 * u, i.x, i.y, c, 1, true); }
    const g = v.g, d = g && itens().get(g.i); if (d && (d.vis || E.papel === 'mestre') && !escondido(d)) { const l = g.p; fita(l, 6 * u, l[0][0], l[0][1], '#140a0a', .6); fita(l, 3 * u, l[0][0], l[0][1], c, 1); for (const q of [l[0], l[l.length - 1]]) { disco(q[0], q[1], 6.500 * u, '#140a0a', .6); disco(q[0], q[1], 4.200 * u, c, 1); } }
    if (v.laser.length && riscaLaser(v.laser, c, agora)) anima = true;
  }
  return anima;
}

/* ---------- rolagens dos outros ---------- */
function mandaRol(m) { if (!conversa()) return; m.de = RD.eu; if (visita()) { if (!OLHAR.rol) m.so = 1; fala(mestreQ(), m); if (OLHAR.rol) aosColegas(m); } else if (OLHAR.rol) todos(m); }
/* o lance começou: os outros veem os mesmos dados caindo, com o saco de quem rolou */
const contaLance = (id, G, saco) => mandaRol({ k: 'lance', id, G: G.map(g => ({ s: g.s, v: g.v.map(d => [d.l, d.val, d.c, d.fora ? 1 : 0, d.ex ? 1 : 0]) })), p: saco });
const gruposBons = G => Array.isArray(G) && G.length <= 12 && G.every(g => g && (g.s === 1 || g.s === -1) && Array.isArray(g.v) && g.v.length <= 80 && g.v.every(d => Array.isArray(d) && d.length >= 3 && d.slice(0, 5).every(x => numero(x)))), chaveL = (de, id) => de + '|' + String(id).slice(0, 24);
function chegaLance(m) {
  if (m.de === RD.eu || !OLHAR.dad || noInicio() || document.hidden || V.pausa || !m.id || LANCES.has(chaveL(m.de, m.id)) || !gruposBons(m.G) || !m.G.every(g => g.v.every(d => Number.isInteger(d[0]) && Number.isInteger(d[1]) && d[1] >= 1 && d[1] <= d[0]))) return;
  const p = RD.gente.find(p => p.con === m.de); poeLance(chaveL(m.de, m.id), m.G, { id: m.de, nome: p ? p.nome : 'Alguém', cor: corBoa(p && p.cor, '#e9c27a'), saco: m.p });
}
function contaRol(r) { mandaRol({ k: 'rol', r: { id: r.id, T: r.T, mod: r.mod, G: r.G, total: r.total, t: r.t } }); }
function chegaRol(m) {
  const r = m.r, n = x => numero(x); if (!r || m.de === RD.eu || !n(r.total) || !n(r.mod) || !Array.isArray(r.T) || !gruposBons(r.G)) return;
  const T = r.T.slice(0, 12).filter(t => t && Number.isInteger(t.n) && Number.isInteger(t.l) && t.n >= 1 && t.n <= 40 && t.l >= 1 && t.l <= 1000 && (!t.f || Array.isArray(t.f) && /^[a-z]$/.test(t.f[0]) && Number.isInteger(t.f[1]))); if (T.length !== r.T.length) return; const p = RD.gente.find(p => p.con === m.de), l = r.id && LANCES.get(chaveL(m.de, r.id));
  const poe = () => { if (!E.sala) return; ROL.unshift({ lz: l && l.lz, id: novoId(), at: Date.now(), t: String(r.t || '').slice(0, 80), T, mod: r.mod, G: r.G, total: r.total, n: p ? p.nome : 'Alguém', cor: p && corBoa(p.cor, ''), so: !!m.so }); ROL.length = Math.min(ROL.length, 40); guardar('mapa:rolagens', ROL); DZ.ab = true; cartasUi(true); };
  if (l && l.est !== 'fim') l.carta = poe; else poe();   // os dados ainda estão caindo: o resultado espera
}
$('#popup').addEventListener('change', e => { const d = e.target.dataset; if (d.gx !== undefined && hospeda()) { E.sala.livre = e.target.checked; gravaSala(E.sala); agendaNuvem(); } if (d.gp !== undefined && hospeda()) { E.sala.por = e.target.checked; gravaSala(E.sala); todos({ k: 'regras', s: regrasDe(E.sala) }); agendaNuvem(); avisa(E.sala.por ? 'Os jogadores podem pôr mapas e tokens' : 'Só você põe mapas e tokens'); } if (d.gm !== undefined) { OLHAR.meu = e.target.checked; guardar('mapa:olho', OLHAR.meu); OLHAR.foi = ''; contaSel(true); contaOlho(); } if (d.gv !== undefined) { OLHAR.ver = e.target.checked; guardar('mapa:olhar', OLHAR.ver); suja(); poeOlhos(); } if (d.gl !== undefined) { OLHAR.dad = e.target.checked; guardar('mapa:dadosver', OLHAR.dad); } if (d.gr !== undefined) { OLHAR.rol = e.target.checked; guardar('mapa:rolver', OLHAR.rol); } });

/* ---------- "Olhem aqui" (pedido do dono): o mestre toca num ponto e a tela de todos desliza até ele, com um sinal no lugar ----------
   Recado {k:'vem', c: cena, x, y, z, w, h: a tela do mestre, p: 1 = tocou num ponto}. Sem p, é "Trazer todos para cá" (a tela inteira do mestre).
   Quem está mexendo no mapa não é puxado à força: qualquer toque para a viagem. */
const OLHEM = { s: null, raf: 0 };
function olhemAqui(w) {
  if (!hospeda()) return; const c = cam(), [x, y] = w || [c.x, c.y]; todos({ k: 'vem', c: E.cena.id, x: N1(x), y: N1(y), z: c.z, w: V.w, h: V.h, ...(w ? { p: 1 } : {}) });
  if (w) sinalAqui(x, y, RD.cor); avisa([...RD.q.values()].some(q => q.dentro) ? 'Todos estão vendo este lugar' : 'Nenhum jogador ligado agora');
}
function chegaVem(m) {
  if (m.c !== E.cena.id || ![m.x, m.y, m.z, m.w, m.h].every(numero) || !(m.z > 0 && m.w > 0 && m.h > 0)) return; const z = lim(m.z * Math.min(V.w / m.w, V.h / m.h) * (m.p ? 1.15 : 1), .02, 8), p = RD.gente.find(p => p.con === 'mestre');
  viaja(m.x, m.y, z); if (m.p) sinalAqui(m.x, m.y, corBoa(p && p.cor, '#e9c27a')); avisa(`${nomePes('mestre')}: olhem aqui`);
}
function sinalAqui(x, y, c) { OLHEM.s = { x, y, c, t: performance.now() }; suja(1); }
/* a câmera desliza: afasta um pouco no meio do caminho quando é longe, como quem levanta os olhos do mapa */
function viaja(x, y, z) {
  cancelAnimationFrame(OLHEM.raf); const c = cam(), a = { x: c.x, y: c.y, z: c.z }, d = Math.hypot(x - a.x, y - a.y) * Math.min(a.z, z); if (calmo() || document.hidden || V.pausa || (d < 2 && Math.abs(z / a.z - 1) < .01)) { c.x = x; c.y = y; c.z = z; return suja(1); }
  const T = Math.min(1500, 520 + d * .5), sobe = Math.min(.55, d / 5200), t0 = performance.now(), cena = E.cena.id;
  const anda = agora => { if (E.cena.id !== cena || dedos.size) return; const k = Math.min(1, Math.max(0, (agora - t0) / T)), e = k * k * k * (k * (k * 6 - 15) + 10); c.x = a.x + (x - a.x) * e; c.y = a.y + (y - a.y) * e; c.z = lim(Math.exp(Math.log(a.z) + (Math.log(z) - Math.log(a.z)) * e) * (1 - sobe * Math.sin(Math.PI * e)), .02, 8); suja(1); if (k < 1) OLHEM.raf = requestAnimationFrame(anda); };
  OLHEM.raf = requestAnimationFrame(anda);
}
tela.addEventListener('wheel', () => cancelAnimationFrame(OLHEM.raf), { passive: true });
/* o sinal: três anéis que se abrem, um atrás do outro, e o losango do brasão que gira devagar no ponto. 3,4 s */
const anelO = (x, y, r, esp, c, a) => { const l = []; for (let k = 0; k <= 40; k++) l.push([x + Math.cos(k / 40 * 6.2832) * r, y + Math.sin(k / 40 * 6.2832) * r]); fita(l, esp, x, y, c, a, true); };
function pintaOlhem(agora) {
  const s = OLHEM.s; if (!s) return false; const t = (agora - s.t) / 1000, u = 1 / cam().z; if (t > 3.4) { OLHEM.s = null; return false; } const some = Math.min(1, (3.4 - t) / .7), chega = Math.min(1, t / .35);
  for (let k = 0; k < 6; k++) { const q = (t - .25 - k * .5) / 1.3; if (q <= 0 || q >= 1) continue; const r = (16 + 74 * (1 - (1 - q) ** 2)) * u, f = (1 - q) * some; anelO(s.x, s.y, r, 6 * u * f, '#140a0a', .45 * f); anelO(s.x, s.y, r, 3 * u * f, s.c, .95 * f); }
  const g = t * .9, r = (13 + 3 * Math.sin(t * 4)) * u * (2 - chega), l = [0, 1, 2, 3].map(k => [s.x + Math.cos(g + k * 1.5708) * r, s.y + Math.sin(g + k * 1.5708) * r]); fita([...l, l[0]], 5.5 * u, s.x, s.y, '#140a0a', .6 * chega * some, true); fita([...l, l[0]], 2.6 * u, s.x, s.y, s.c, chega * some, true); disco(s.x, s.y, 4.200 * u, '#fff3d2', chega * some);
  return true;
}
