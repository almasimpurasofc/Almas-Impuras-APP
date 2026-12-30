/* Mapa próprio do Almas Impuras · núcleo: itens, camadas, seleção, desfazer, cenas e gravação no aparelho.
   Unidade do mundo: G = 100 por casa. Item: {id,t,camada,x,y,r,s,z,vis,trav,...}
     img {im,w,h,nome,preso,aura,luz,visao} · des {forma,pts,fechado,cor,esp,preen} · nev {pts,esp,corte} · txt {txt,cor,tam}
   Os itens nunca são alterados no lugar: muda() troca o objeto inteiro. É isso que faz o desfazer hoje e a sala online depois. */
const G = 100;
/* pequenas preferências do aparelho */
const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem espaço */ } };
const CAMADAS = [['mapa', 'Mapa'], ['desenho', 'Desenho'], ['objeto', 'Objeto'], ['montaria', 'Montaria'], ['personagem', 'Personagem'], ['acessorio', 'Acessório'], ['teto', 'Telhado'], ['texto', 'Texto'], ['nevoa', 'Névoa'], ['parede', 'Paredes']];
const NIVEL = Object.fromEntries(CAMADAS.map(([k], i) => [k, i]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

const cenaVazia = nome => ({ id: novoId(), nome, itens: new Map(), nevoaCheia: false, grade: { tipo: 'quadrada', cor: '#000000', op: .35, esp: 2, ver: true, encaixe: true, escala: 1.5, un: 'm' }, cam: { x: 0, y: 0, z: 1 } });
const E = { cena: cenaVazia('Cena'), cenas: [], sel: new Set(), imagens: new Map(), papel: 'mestre', sala: null, arrasto: null, copia: [], feito: [], refeito: [] };

/* ---------- ordem de desenho ---------- */
let ordem = null;
const itens = () => E.cena.itens;
function ordenados() { return ordem || (ordem = [...itens().values()].sort((a, b) => NIVEL[a.camada] - NIVEL[b.camada] || a.z - b.z)); }
const topo = () => { let m = 0; for (const i of itens().values()) m = Math.max(m, i.z); return m + 1; };
/* item como está sendo visto: durante o arrasto, com o deslocamento provisório */
const vivo = i => { const a = movido(i.id); return a ? Object.assign({}, i, a) : i; };

/* ---------- mudanças e desfazer ---------- */
function aplica(pares) { const H = window.__obr, L = RD.papel && pares.map(([id, v]) => [id, itens().get(id) || null, v || null]); if (H) H.acompanha(pares.filter(([id, v]) => itens().has(id)).map(([id, v]) => [id, itens().get(id), v])); surge(pares); for (const [id, v] of pares) { if (v) itens().set(id, v); else { itens().delete(id); E.sel.delete(id); } } ordem = null; if (H) avisaItens(); if (L) redeOp(L); mudou(); }
function registra(antes, depois) { E.feito.push({ antes, depois }); if (E.feito.length > 200) E.feito.shift(); E.refeito = []; aplica(depois); }
function muda(ids, fn) {
  const antes = [], depois = [];
  for (const id of ids) { const v = itens().get(id); if (!v) continue; const n = fn(v); if (!n) continue; antes.push([id, v]); depois.push([id, Object.assign({}, v, n)]); }
  if (depois.length) registra(antes, depois);
}
function poe(novos) { novos = [].concat(novos); let z = topo(); const d = novos.map(n => { const i = Object.assign({ id: novoId(), x: 0, y: 0, r: 0, s: 1, vis: true, trav: false, z: z++ }, n, visita() ? { quem: Hs.eu } : null); return [i.id, i]; }); registra(d.map(([id]) => [id, null]), d); return d.map(([id]) => id); }
function tira(ids) { const t = comPresos(ids).filter(id => itens().has(id)); if (t.length) registra(t.map(id => [id, itens().get(id)]), t.map(id => [id, null])); }
function desfaz() { const p = E.feito.pop(); if (!p) return; E.refeito.push(p); E.sel.clear(); aplica(desvira(p.depois, p.antes)); }
function refaz() { const p = E.refeito.pop(); if (!p) return; E.feito.push(p); E.sel.clear(); aplica(desvira(p.antes, p.depois)); }
/* com outras pessoas na sala, desfazer devolve só o que esta mudança mexeu, e não o item inteiro: o que os outros fizeram nele depois fica */
const desvira = (de, para) => !RD.papel ? para : para.map(([id, v], k) => { const a = (de[k] || [])[1], n = itens().get(id); return v && a ? [id, n ? juntaDif(n, difere(a, v)) : null] : [id, v]; });
/* acessórios presos e personagens em cima da montaria andam junto */
function comPresos(ids, montaria) {
  const s = new Set(ids);
  for (let mais = true; mais;) { mais = false; for (const i of itens().values()) if (i.preso && s.has(i.preso) && !s.has(i.id)) { s.add(i.id); mais = true; } }
  if (montaria) for (const id of [...s]) { const m = itens().get(id); if (m && m.camada === 'montaria') for (const i of itens().values()) if (i.camada === 'personagem' && !i.trav && !s.has(i.id) && dentro(m, i.x, i.y)) { s.add(i.id); comPresos([i.id]).forEach(x => s.add(x)); } }
  return [...s];
}
function duplica(lista, dx = G / 2, dy = G / 2) {
  const de = new Map(lista.map(i => [i.id, novoId()])); let z = topo();
  return poe(lista.map(i => Object.assign({}, i, { id: de.get(i.id), x: i.x + dx, y: i.y + dy, z: z++, preso: i.preso ? de.get(i.preso) || i.preso : undefined, ...(i.lembra && (E.imagens.get(i.lembra) || {}).unico ? { lembra: undefined } : {}) })));   // o token único continua sendo só o primeiro
}

/* ---------- geometria ---------- */
function paraLocal(i, x, y) { const c = Math.cos(-i.r), s = Math.sin(-i.r), dx = x - i.x, dy = y - i.y; return [(dx * c - dy * s) / i.s, (dx * s + dy * c) / i.s]; }
function paraMundo(i, x, y) { const c = Math.cos(i.r), s = Math.sin(i.r); return [i.x + (x * c - y * s) * i.s, i.y + (x * s + y * c) * i.s]; }
const CX = new WeakMap();   // caixa local dos pontos, guardada por lista de pontos
function caixaLocal(i) {
  if (i.t === 'img') return [-i.w / 2, -i.h / 2, i.w / 2, i.h / 2];
  if (i.t === 'kit') return caixaKit(i.k); if (i.t === 'nota') return caixaNota(); if (i.t === 'luz') return [-26, -26, 26, 26];
  if (i.t === 'txt') { const d = medeTexto(i); return [-d.w / 2, -d.h / 2, d.w / 2, d.h / 2]; }
  let c = CX.get(i.pts); if (!c) { c = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of i.pts) { if (x < c[0]) c[0] = x; if (y < c[1]) c[1] = y; if (x > c[2]) c[2] = x; if (y > c[3]) c[3] = y; } CX.set(i.pts, c); }
  const e = (i.esp || 0) / 2; return [c[0] - e, c[1] - e, c[2] + e, c[3] + e];
}
function cantos(i) { const [a, b, c, d] = caixaLocal(i); return [[a, b], [c, b], [c, d], [a, d]].map(p => paraMundo(i, p[0], p[1])); }
function caixaMundo(lista) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const i of lista) for (const [x, y] of cantos(i)) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; }
function distSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, t = q ? lim(((px - a[0]) * dx + (py - a[1]) * dy) / q, 0, 1) : 0; return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
function noPoligono(p, x, y) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; }
function dentro(i, x, y, folga = 0) {
  const [lx, ly] = paraLocal(i, x, y), c = caixaLocal(i), f = folga / i.s;
  if (lx < c[0] - f || ly < c[1] - f || lx > c[2] + f || ly > c[3] + f) return false;
  if (i.t === 'img' || i.t === 'txt' || i.t === 'luz' || i.t === 'nota') return true;
  if (i.t === 'kit') { if (i.k.type !== 'PATH') return true; const { subs } = contornos(i.k.commands), e = (i.k.style.strokeWidth || 0) / 2 + f; let d = false; for (const { p } of subs) if (noPoligono(p, lx, ly)) d = !d; return (d && i.k.style.fillOpacity > 0) || subs.some(({ p, f: fe }) => p.some((a, k) => (fe || k < p.length - 1) && distSeg(lx, ly, a, p[(k + 1) % p.length]) <= e)); }
  const fechado = i.t === 'nev' ? !i.esp : i.fechado; if (fechado && (i.t === 'nev' || i.preen > 0) && noPoligono(i.pts, lx, ly)) return true;
  const e = (i.esp || 0) / 2 + f; for (let k = 0; k < i.pts.length - (i.fechado ? 0 : 1); k++) if (distSeg(lx, ly, i.pts[k], i.pts[(k + 1) % i.pts.length]) <= e) return true;
  return i.pts.length === 1 && Math.hypot(lx - i.pts[0][0], ly - i.pts[0][1]) <= e;
}
function acha(x, y, folga, filtro) { const o = ordenados(); for (let k = o.length - 1; k >= 0; k--) { const i = o[k]; if (i.semToque || (!i.vis && E.papel !== 'mestre') || escondido(i)) continue; if (filtro(i) && dentro(i, x, y, folga)) return i; } return null; }
function simplifica(p, tol) {
  if (p.length < 3) return p; const fica = new Uint8Array(p.length); fica[0] = fica[p.length - 1] = 1; const pilha = [[0, p.length - 1]];
  while (pilha.length) { const [a, b] = pilha.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = distSeg(p[i][0], p[i][1], p[a], p[b]); if (d > m) { m = d; k = i; } } if (m > tol) { fica[k] = 1; pilha.push([a, k], [k, b]); } }
  return p.filter((_, i) => fica[i]);
}

/* ---------- grade: encaixe e medida ---------- */
const R3 = Math.sqrt(3);
/* hexágono: G = distância entre lados paralelos. 'hexv' = ponta para cima; 'hexh' = lado para cima */
function hexDe(x, y, tipo) { if (tipo === 'hexh') [x, y] = [y, x]; const T = G / R3; let q = (x * R3 / 3 - y / 3) / T, r = (y * 2 / 3) / T, a = Math.round(q), b = Math.round(r), c = Math.round(-q - r); const da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c + q + r); if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c; return [a, b]; }
function hexCentro(q, r, tipo) { const T = G / R3, x = T * R3 * (q + r / 2), y = T * 1.5 * r; return tipo === 'hexh' ? [y, x] : [x, y]; }
/* casas ocupadas em cada direção (girado de lado, largura e altura trocam) */
const casasDe = i => { const deitado = Math.abs(Math.sin(i.r || 0)) > .75, w = i.w * i.s / G, h = i.h * i.s / G; return deitado ? [h, w] : [w, h]; };
/* isométrica: casa em losango. 'iso' = 30°, com lado G; 'dim' = duas vezes mais larga que alta. (u,v) = coordenadas em casas */
const EIXO = { iso: [G * R3 / 2, G / 2], dim: [G, G / 2] }, deIso = (x, y, t) => { const [a, b] = EIXO[t]; return [(x / a + y / b) / 2, (y / b - x / a) / 2]; }, paraIso = (u, v, t) => { const [a, b] = EIXO[t]; return [(u - v) * a, (u + v) * b]; };
function encaixa(x, y, casas = 1, casasY = casas) {
  const g = E.cena.grade; if (EIXO[g.tipo]) { const d = Math.max(1, Math.round(casas)) % 2 ? .5 : 0, [u, v] = deIso(x, y, g.tipo); return paraIso(Math.round(u - d) + d, Math.round(v - d) + d, g.tipo); } if (g.tipo !== 'quadrada') return hexCentro(...hexDe(x, y, g.tipo), g.tipo);
  const um = (v, c) => { const n = Math.max(1, Math.floor(c + .4)), m = c < .75 ? G / 2 : G, d = c < .75 ? G / 4 : n % 2 ? G / 2 : 0; return Math.round((v - d) / m) * m + d; };
  return [um(x, casas), um(y, casasY)];
}
const encaixaPonto = (x, y) => EIXO[E.cena.grade.tipo] ? paraIso(...deIso(x, y, E.cena.grade.tipo).map(v => Math.round(v * 2) / 2), E.cena.grade.tipo) : E.cena.grade.tipo === 'quadrada' ? [Math.round(x / (G / 2)) * G / 2, Math.round(y / (G / 2)) * G / 2] : [x, y];
function casasEntre(a, b) {
  const g = E.cena.grade; if (EIXO[g.tipo]) { a = deIso(...a, g.tipo).map(v => v * G); b = deIso(...b, g.tipo).map(v => v * G); }
  else if (g.tipo !== 'quadrada') { const [q, r] = hexDe(...a, g.tipo), [s, t] = hexDe(...b, g.tipo); return (Math.abs(q - s) + Math.abs(r - t) + Math.abs(q + r - s - t)) / 2; }
  const dx = Math.abs(a[0] - b[0]) / G, dy = Math.abs(a[1] - b[1]) / G;
  const x = Math.round(dx), y = Math.round(dy); return Hs.medida(Math.max(x, y), Math.min(x, y));   // grade.diag: 'alt' diagonal alternativa (padrão) | 'tab' tabuleiro
}
const textoDist = n => { const g = E.cena.grade, v = Math.round(n * g.escala * 10) / 10; return String(v).replace('.', ',') + ' ' + g.un; };

/* ---------- gravação no aparelho (IndexedDB; sem ele, o mapa vive só enquanto a página está aberta) ---------- */
let bd = null, gravaT = 0;
const abreBd = () => new Promise(ok => { try { const r = indexedDB.open('ai-mapa', 4); r.onupgradeneeded = () => { for (const n of ['cenas', 'imagens', 'explorado', 'salas', 'copias']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); }; r.onblocked = () => { $('#troca').innerHTML = `<div>${ORN}<h2>Feche as outras abas do mapa</h2><p>Esta versão precisa atualizar o que está guardado.</p></div>`; }; r.onsuccess = () => { bd = r.result; bd.onversionchange = () => { bd.close(); bd = null; }; ok(bd); }; r.onerror = () => ok(null); } catch (e) { ok(null); } });
const pede = (loja, modo, fn) => new Promise(ok => { if (!bd) return ok(null); try { const t = bd.transaction(loja, modo), r = fn(t.objectStore(loja)); if (modo === 'readwrite' && t.commit) t.commit(); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => { if (t.error && t.error.name === 'QuotaExceededError' && Date.now() - (pede.cheia || 0) > 60000) { pede.cheia = Date.now(); avisa('A memória do aparelho encheu: a última mudança do mapa não foi guardada.'); } ok(null); }; } catch (e) { ok(null); } });
const embala = c => ({ ...c, itens: [...c.itens.values()] });
const desembala = c => ({ ...cenaVazia(c.nome), ...c, itens: new Map(c.itens.map(i => [i.id, i])) });
function grava() { clearTimeout(gravaT); if (visita()) return guardaCopia(); if (hospeda() && !grava.r) { grava.r = true; queueMicrotask(() => { grava.r = false; redeCab(); }); } if (E.sala) mexeu(); if (E.sala) { const t = Date.now(); grava.de = grava.de || t; gravaT = setTimeout(() => { grava.de = 0; gravaLembrados(); pede('cenas', 'readwrite', l => l.put(embala(E.cena))); }, Math.max(0, Math.min(800, grava.de + 4000 - t))); } }   // mudando sem parar, guarda a cada 4 s
const gravaJa = () => { clearTimeout(gravaT); grava.de = 0; if (!E.cenas.includes(E.cena)) return; gravaLembrados(); pede('cenas', 'readwrite', l => l.put(embala(E.cena))); };
function abreCena(c) { if (E.cenas.includes(E.cena)) { if (c !== E.cena) fotoDaCena(); gravaJa(); } E.cena = c; if (E.sala) { c.sala = c.sala || E.sala.id; E.sala.cena = c.id; if (window.pronto) gravaSala(E.sala); } telaTroca(c); if (!E.cenas.includes(c)) E.cenas.push(c); E.sel.clear(); E.feito = []; E.refeito = []; E.arrasto = null; ordem = null; limpaAnim(); if (window.__obr) trocouCena(); mudou(); redeCena(); }

/* ---------- imagens ---------- */
/* ent = {id,nome,camada,blob|url,w,h (px da imagem original),casas (largura em casas)} */
function registraImagem(ent, guarda) { ent.id = ent.id || novoId(); E.imagens.set(ent.id, ent); if (guarda) pede('imagens', 'readwrite', l => l.put(ent)); imagemNova(ent.id); return ent; }
