/* Página de fundo das salas de "Outros sistemas" (mapa/src/sistema.js). Nada aqui conhece Almas Impuras: só desenha o que o mestre criou.
   Reaproveita os desenhos da extensão (barras em arco, visuais e auras dos efeitos criados, régua e ponto no mapa), sem mudar o código dela.
   Lê de cada token meta['mapa/ficha'] = { ver, b: [barras], c: [contadores], a: [efeitos em curso] } e da cena meta['mapa/ordem'] (de quem é a vez).
   O visual ao usar um efeito chega pelo aviso 'mapa/usa' = { tok, k, cor, n, alvos: [ids], area }. Vira ext/geral.js. */
import OBR, { buildEffect, buildPath, buildText, Command } from '@owlbear-rodeo/sdk';
import { geoToken, ponto } from '@extensao/geometria.js';
import { skslBarra, desenhoBarra, nivel } from '@extensao/barras.js';
import { TIPOS, EFX_SKSL, planejaEfx } from '@extensao/efeitos.js';
import { TIPOS_CR } from '@extensao/tipos-criados.js';
import { temVisual, programaCriado, ehCriado, janelaArea, roteiro, areaSegura } from '@extensao/vfx-criados.js';
import { EFEITOS as AURAS, AURA_SKSL, planoAura } from '@extensao/auras.js';
import { blocoToken } from '@extensao/areas.js';
import { hexRGB } from '@extensao/aura.js';
import { reproduzirLote, limparVfx } from '@extensao/vfx.js';
import { regua } from '@extensao/regua.js';
import { marcador } from '@extensao/ponto.js';

const FICHA = 'mapa/ficha', ORDEM = 'mapa/ordem', USA = 'mapa/usa', TAG = 'mapa/geral', H = window.parent.__obr;
const C = { qual: 'alta', efxv: true }, TRILHO = '#160a10', BORDA = '#d8b25a', ARCO = 130;
let papel = 'PLAYER', dpi = 100, cena = {}, itens = [], pronta = false, espia = null;   // espia = prévia do editor de efeitos

/* listas para o editor de efeitos do mapa */
const CONT = { cura: 'Brilho que sobe', escudo: 'Barreira', forca: 'Símbolos subindo', fraco: 'Símbolos descendo', tele: 'Redemoinho', invoca: 'Círculo de runas', transf: 'Anel de garras', impacto: 'Faíscas', arma: 'Arco de energia' };
H.catalogo = {
  ao: [...TIPOS.filter(t => CONT[t.id]), ...TIPOS_CR].map(t => [t.id, t.n]).sort((a, b) => a[1].localeCompare(b[1], 'pt')),
  dura: [...Object.entries(CONT), ...TIPOS_CR.filter(t => t.cont).map(t => [t.id, t.cont])].sort((a, b) => a[1].localeCompare(b[1], 'pt')),
  auras: Object.entries(AURAS).map(([k, v]) => [k, v[0].replace(' arcano', '')])
};

/* ---------- cores ---------- */
const v3 = h => { const [x, y, z] = hexRGB(h); return { x, y, z }; }, hx = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const cor = (c, d = '#d8b25a') => /^#[0-9a-f]{6}$/i.test(c) ? c : d, clara = (c, t) => hx(hexRGB(c).map(v => v + (1 - v) * t));
const par = c => { const b = cor(c), m = Math.max(...hexRGB(b)); return [m < .35 ? clara(b, .3) : b, clara(b, .62)]; };
const pinta = (uni, c) => uni.map(u => u.name === 'ca' ? { ...u, value: v3(par(c)[0]) } : u.name === 'cb' ? { ...u, value: v3(par(c)[1]) } : u);
const uniformes = (uni, c, prog, opac) => pinta(Object.entries({ k: 0, ...uni, ca: 0, cb: 0, prog, opac }).map(([name, v]) => ({ name, value: Array.isArray(v) ? { x: v[0], y: v[1] } : v })), c);

/* ---------- plano: o que deve existir agora ---------- */
const presoA = (b, tok) => tok ? b.attachedTo(tok).disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']) : b;
const base = (b, p) => presoA(b, p.tok).id(p.id).name('Sistema').layer(p.camada || 'ATTACHMENT').zIndex(p.z).locked(true).disableHit(true).disableAutoZIndex(true).metadata({ [TAG]: true });
const letra = p => base(buildText(), p).plainText(p.txt).textType('PLAIN').width(p.w).height(p.fs * 1.4).fontSize(p.fs).fontWeight(700).textAlign('CENTER').textAlignVertical('MIDDLE').padding(0)
  .fillColor(p.cor).strokeColor('#000000').strokeOpacity(.85).strokeWidth(Math.max(1, p.fs * .1)).position({ x: p.x - p.w / 2, y: p.y - p.fs * .7 }).build();
const FAZ = {
  barra(p, fr = p.fr) { const q = desenhoBarra(p, fr); return base(buildEffect(), p).effectType('STANDALONE').blendMode('SRC_OVER').width(q.w).height(q.h).position({ x: q.x, y: q.y }).sksl(skslBarra(p)).uniforms(q.uni).build(); },
  texto: letra,
  bola(p) { const c = []; for (let i = 0; i < 24; i++) { const [a, b] = ponto(p.r, i * 15); c.push([i ? Command.LINE : Command.MOVE, a, b]); } c.push([Command.CLOSE]); return base(buildPath(), p).commands(c).fillColor(p.cor).fillOpacity(.95).strokeColor('#1a0a05').strokeOpacity(1).strokeWidth(p.bw).position({ x: p.x, y: p.y }).build(); },
  placa(p) { const { w, h, k } = p, r = h / 2, L = Command.LINE, c = [[Command.MOVE, r, 0], [L, w - r, 0]], arco = (x, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + Math.PI * i / 6; c.push([L, x + r * Math.cos(a), r + r * Math.sin(a)]); } };
    arco(w - r, -Math.PI / 2); c.push([L, w / 2 + k, h], [L, w / 2, h + k], [L, w / 2 - k, h], [L, r, h]); arco(r, Math.PI / 2); c.push([Command.CLOSE]);
    return base(buildPath(), p).commands(c).fillColor('#1c0a10').fillOpacity(.92).strokeColor('#f2d08a').strokeOpacity(1).strokeWidth(Math.max(1.5, h * .08)).position({ x: p.x, y: p.y }).build(); },
  efeito: p => base(buildEffect(), p).effectType('STANDALONE').blendMode('SRC_OVER').width(p.w).height(p.w).position({ x: p.x, y: p.y }).sksl(p.sksl === 'aura' ? AURA_SKSL : ehCriado(p.sksl) ? programaCriado(p.sksl) : EFX_SKSL).uniforms(p.uni).build()
};
const token = t => ['CHARACTER', 'MOUNT', 'PROP'].includes(t.layer), num = v => Number.isFinite(+v) ? +v : 0, lista = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
/* o que este aparelho pode ver do token: 'tudo', 'barra' (sem números nem contadores) ou 'nada' */
const ve = (t, f) => !t.visible && papel !== 'GM' ? 'nada' : papel === 'GM' || !f.ver || f.ver === 'usa' ? 'tudo' : f.ver;
function plano() {
  const out = [], o = cena[ORDEM], vez = o && o.on && lista(o.l)[o.vez];
  for (const t of itens) {
    const f = t.metadata && t.metadata[FICHA], daVez = vez && vez.tok === t.id; if (!token(t) || !f && !daVez) continue;
    if (!t.visible && papel !== 'GM') continue; const g = geoToken(t, dpi), r = g.r, tok = t.id, no = { tok, x: g.cx, y: g.cy, dx: g.cx - t.position.x, dy: g.cy - t.position.y };
    if (daVez) { const txt = 'Vez de ' + String(t.name || vez.n || 'alguém').slice(0, 24), fs = Math.max(9, r * .19), w = fs * (.62 * txt.length + 1.6), h = fs * 1.5, k = fs * .4, y = g.cy - r * 1.14 - k - h; out.push({ ...no, id: 'g:vez:p', tipo: 'placa', x: g.cx - w / 2, y, w, h, k, z: 8 }, { ...no, id: 'g:vez:n', tipo: 'texto', txt, fs, w, x: g.cx, y: y + h / 2, cor: '#f2d08a', z: 9 }); }
    if (!f) continue; const v = ve(t, f); if (v === 'nada') continue;
    const esp = r * .1, r1 = r * .9, r2 = r1 + esp, fina = esp * .55, vao = esp * .25, bw = Math.max(1, r * .014), n = { esq: 0, dir: 0 };
    for (const b of lista(f.b).slice(0, 10)) {
      if (!(num(b.m) > 0)) continue; const lado = b.lado === 'dir' ? 'dir' : 'esq', k = n[lado]++, fr = Math.max(0, Math.min(1, num(b.v) / b.m)), c = cor(b.cor), ra = k ? r2 + vao + (k - 1) * (fina + vao) : r1;
      out.push({ ...no, id: `${tok}:b:${b.id}`, tipo: 'barra', lado, arco: ARCO, ra, rb: k ? ra + fina : r2, fr, ritmo: 0, cor: fr <= .25 ? clara(c, .25) : c, opac: .95, bw, trilho: TRILHO, borda: BORDA, z: 2 });
      if (!k && v === 'tudo') { const txt = num(b.v) + '/' + num(b.m), w = r * .74, fs = Math.min(r * .2, w / (.72 * txt.length + .2)); out.push({ ...no, id: `${tok}:n:${b.id}`, tipo: 'texto', txt, fs, w, x: g.cx + (lado === 'esq' ? -1 : 1) * r * .6, y: g.cy + r2 + r * .08, cor: clara(c, .45), z: 6 }); }
    }
    if (v === 'tudo') { const l = lista(f.c).filter(c => c.ver !== false).slice(0, 5), rm = (r1 + r2) / 2, rc = r * .12, passo = 2.35 * rc / rm * 180 / Math.PI;
      l.forEach((c, i) => { const [x, y] = ponto(rm, 270 + (i - (l.length - 1) / 2) * passo), q = { ...no, x: g.cx + x, y: g.cy + y }, txt = String(num(c.v)); out.push({ ...q, id: `${tok}:c:${c.id}`, tipo: 'bola', r: rc, bw: Math.max(1, r * .018), cor: cor(c.cor), z: 5 }, { ...q, id: `${tok}:m:${c.id}`, tipo: 'texto', txt, fs: rc * Math.min(1.05, 2.4 / Math.max(1, txt.length)), w: rc * 4, cor: '#ffffff', z: 6 }); }); }
    (espia && espia.tok === tok && espia.at ? [...lista(f.a).slice(0, 11), espia.at] : lista(f.a).slice(0, 12)).forEach((e, i) => {
      const area = areaSegura(e.area), id = `${tok}:e:${e.id}`;
      if (area) { const j = janelaArea(area), k = temVisual(e.anim) ? e.anim : 'nevoa'; out.push({ id: id + ':area', tipo: 'efeito', x: j.x * dpi, y: j.y * dpi, w: j.l * dpi, camada: 'DRAWING', sksl: 'cra-' + k, uni: uniformes(j.uni, e.cor, -1, temVisual(e.anim) ? .8 : .45), z: .2 }); return; }
      if (temVisual(e.anim)) { const l = []; planejaEfx(l, t, { mana: [], efx: [{ id: e.id, k: e.anim, el: 'Neutro', criado: true }] }, g, C, i, id); for (const p of l) out.push({ ...no, ...p, tipo: 'efeito', uni: pinta(p.uni, e.cor) }); }
      const a = e.aura; if (a && Object.hasOwn(AURAS, a.e)) { const p = planoAura(tok, g, null, { e: a.e, f: 'circulo', n: Math.max(.5, Math.min(30, num(a.n) || 1)) }, dpi); out.push({ ...no, ...p, id: id + ':aura', tipo: 'efeito', camada: 'DRAWING', sksl: 'aura', z: 0 }); }
    });
  }
  return out;
}

/* ---------- aplica só o que mudou; o preso no token anda com ele, então vale a posição relativa ---------- */
const feitos = new Map(); let rodando = false, deNovo = false;
const assina = p => { const { x, y, dx, dy, fr, ...o } = p; return JSON.stringify(dx === undefined ? { ...o, x, y } : { ...o, x: Math.round((x - p.dx) * 10), y: Math.round((y - p.dy) * 10) }); };
/* posição relativa ao ponto do token (o que o token andar não conta) */
const relativo = (p, t) => t ? { ...p, dx: t.position.x, dy: t.position.y } : p;
async function reconcilia() {
  if (!pronta) return; if (rodando) { deNovo = true; return; } rodando = true;
  try { do {
    deNovo = false; const por = new Map(itens.map(i => [i.id, i])), quer = new Map(plano().map(p => [p.id, { p, s: assina(relativo(p, p.dx === undefined ? null : por.get(p.tok))) }])), sai = [], novos = [];
    for (const [id, a] of feitos) { const q = quer.get(id); if (!q || q.s !== a.s) { sai.push(id); feitos.delete(id); } }
    for (const [id, q] of quer) { const a = feitos.get(id); if (!a) { novos.push(FAZ[q.p.tipo](q.p)); feitos.set(id, q); } else if (a.p.fr !== q.p.fr) { const de = a.p.fr; feitos.set(id, q); enche(id, de, q); } }
    if (sai.length) await OBR.scene.local.deleteItems(sai.filter(id => !quer.has(id) || !novos.some(i => i.id === id))); if (novos.length) await OBR.scene.local.addItems(novos);
  } while (deNovo); } catch (e) { console.warn('[Sistema]', e); feitos.clear(); } finally { rodando = false; }
}
/* a barra corre até o valor novo e deixa um rastro claro do que perdeu */
function enche(id, de, q) {
  const t0 = performance.now(), ate = q.p.fr, dur = 520, tm = setInterval(() => {
    if (feitos.get(id) !== q) return clearInterval(tm); const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - (1 - k) ** 3, a = de + (ate - de) * e, u = nivel(a, Math.max(de, a), ate < de ? .85 * (1 - k) : 0);
    OBR.scene.local.updateItems([id], l => { for (const i of l) i.uniforms = i.uniforms.map(x => x.name === 'nivel' ? u : x); }, true); if (k >= 1) clearInterval(tm);
  }, 33);
}

/* ---------- números que sobem quando uma barra muda ---------- */
let antes = null, nF = 0;
function sobe(t, txt, c, n = 0) {
  const g = geoToken(t, dpi), fs = g.r * .28, w = fs * 10, id = 'g:f' + ++nF, y0 = g.cy - g.r * 1.5 - n * fs * 1.3, t0 = performance.now(); OBR.scene.local.addItems([letra({ id, tok: t.id, txt, fs, w, x: g.cx, y: y0, cor: c, z: 30 })]);
  const tm = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1500); if (k >= 1) { clearInterval(tm); return OBR.scene.local.deleteItems([id]); } const o = k < .6 ? 1 : 1 - (k - .6) / .4; OBR.scene.local.updateItems([id], l => { for (const i of l) { i.text.style.fillOpacity = o; i.text.style.strokeOpacity = .85 * o; } }, true); }, 60);
}
function mudancas() {
  const agora = new Map(); for (const t of itens) { const f = t.metadata && t.metadata[FICHA]; if (f && token(t)) agora.set(t.id, new Map(lista(f.b).map(b => [b.id, num(b.v)]))); }
  if (antes) for (const t of itens) { const a = antes.get(t.id), f = a && t.metadata[FICHA]; if (!f || ve(t, f) !== 'tudo') continue; let n = 0; for (const b of lista(f.b)) { const d = a.has(b.id) ? num(b.v) - a.get(b.id) : 0; if (d) sobe(t, `${d > 0 ? '+' : '−'}${Math.abs(d)} ${String(b.n || '').slice(0, 14)}`, clara(cor(b.cor), .45), n++); } }
  antes = agora;
}

/* ---------- ao usar um efeito ---------- */
const casa = t => { const g = geoToken(t, dpi); return { x: g.cx / dpi, y: g.cy / dpi, r: g.r / dpi, id: t.id }; };
async function anima(e) {
  const t = itens.find(i => i.id === e.tok); if (!t || !t.visible && papel !== 'GM') return; if (e.n) sobe(t, String(e.n).slice(0, 24), par(e.cor)[1]); if (!temVisual(e.k)) return;
  const area = areaSegura(e.area), alvos = lista(itens.filter(i => (e.alvos || []).includes(i.id) && (i.visible || papel === 'GM'))).map(casa); if ((e.alvos || []).length && !alvos.length && !area) return;
  for (const [ms, l] of roteiro(e.k, casa(t), alvos, area, janelaArea)) for (let i = 0; i < l.length; i += 12) await reproduzirLote(OBR.scene.local, l.slice(i, i + 12).map(x => ({
    item: presoA(buildEffect(), x.tok).id('g:u' + ++nF).name('Efeito').effectType('STANDALONE').blendMode('SRC_OVER').width(x.l * dpi).height(x.l * dpi).position({ x: x.x * dpi, y: x.y * dpi }).layer(area && x.sk !== 'crv' ? 'DRAWING' : 'ATTACHMENT').locked(true).disableHit(true).sksl(programaCriado(x.sk)).uniforms(uniformes(x.uni, e.cor, 0, 1)).build() })), ms, false);
}

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); const le = async () => { dpi = await OBR.scene.grid.getDpi(); cena = await OBR.scene.getMetadata(); itens = await OBR.scene.items.getItems(); antes = null; mudancas(); pronta = true; reconcilia(); };
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; reconcilia(); } });
  OBR.scene.items.onChange(l => { if (!pronta) return; itens = l; mudancas(); reconcilia(); }); OBR.scene.onMetadataChange(m => { cena = m; reconcilia(); });
  OBR.scene.onReadyChange(ok => { pronta = false; feitos.clear(); limparVfx(); if (ok) le(); });
  OBR.broadcast.onMessage(USA, ({ data }) => { if (data && typeof data === 'object') anima(data).catch(console.warn); });
  OBR.broadcast.onMessage('mapa/espia', ({ data }) => { espia = data; reconcilia(); });
  regua({ terreno: () => null, dpi: () => dpi, podeMover: () => true, blocos: () => itens.filter(t => (t.visible || papel === 'GM') && ['CHARACTER', 'MOUNT'].includes(t.layer)).map(t => ({ ...blocoToken(t, dpi), token: t, id: t.id, z: 0 })) });
  marcador({ papel: () => papel, dpi: () => dpi, cfg: () => C, itens: () => itens }).catch(console.warn);
  if (await OBR.scene.isReady()) le();
});
