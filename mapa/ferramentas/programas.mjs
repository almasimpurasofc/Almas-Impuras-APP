/* Levanta todos os programas de efeito da extensão do Owlbear, com os valores que ela usa de verdade.
   node mapa/ferramentas/programas.mjs <pasta da extensão> <saida.json>   (precisa das dependências da extensão instaladas)
   Roda as animações com um relógio de mentira e guarda, de cada programa, amostras no começo, no meio e no fim. */
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const ext = resolve(process.argv[2]), { build } = createRequire(ext + '/package.json')('esbuild');
const mods = { animacoes: 'animar,continuos,POEIRA', efeitos: 'BIBLIOTECA,TIPOS,EFX_SKSL,planejaEfx,shaderDe,uniformesEfx,coresEfx', divina: 'DIVINA_SKSL,TIPOS_DV', aura: 'planejaAura,AURA_SKSL as SURTO,AURA_EL', auras: 'AURA_SKSL as AURAS,EFEITOS,planoAura',
  voo: 'ASAS,planejaVoo,estilosVoo', ferida: 'FERIDA_SKSL,planejaFerida', barras: 'BARRA_SKSL,BARRA_PARADA_SKSL,ESCUDO_SKSL,skslBarra,desenhoBarra,desenhoEscudo', 'vfx-modificadores': 'shadersMod,planejaMod', 'vfx-criados': 'VISUAIS_CR,programaCriado,ehCriado,PECAS,coresCr',
  'efeitos-criados': 'animarCriado,continuosCriados', 'vfx-classes': 'ehClasse,programaClasse,nomesClasse', 'vfx-samurai': 'continuosSamurai', 'vfx-fogo': 'continuosFogo,fogo', 'vfx-terra': 'continuosTerra,terra,disparo', 'vfx-trevas': 'continuosTrevas,trevas', 'vfx-luz': 'continuosLuz,luz',
  'vfx-natureza': 'continuosNatureza', 'vfx-agua': 'continuosAgua,agua', 'vfx-ar': 'ar,vento,tornozelos,LUFADA', 'vfx-armas': 'VELOZ,velozAtivo,armas', areas: 'magiaDe', 'tipos-criados': 'TIPOS_CR' };
const b = await build({ stdin: { contents: Object.entries(mods).map(([m, n]) => `export {${n}} from './src/${m}.js';`).join('\n'), resolveDir: ext }, alias: { '@owlbear-rodeo/sdk': resolve(ext, 'teste/obr-falso.js') }, bundle: true, platform: 'node', format: 'esm', write: false });
globalThis.window = { top: {} }; globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
const M = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].text).toString('base64'));
const Ob = window.top.__obr, reg = new Map(), semDesenho = [];
let hora = 0; globalThis.performance = { now: () => hora }; const espera = globalThis.setTimeout; globalThis.setTimeout = (f, m) => { hora += m || 1; f(); };
const num = u => Object.fromEntries((u || []).map(({ name, value }) => [name, typeof value === 'number' ? [value] : Object.values(value)]));
/* amostras: as 3 mais espalhadas de prog, por programa e janela */
function guarda(nome, sk, w, h, uni, mistura = 'SRC_OVER') {
  if (!sk) throw Error('programa não encontrado: ' + nome); let r = reg.get(sk); if (!r) reg.set(sk, r = { nome, sk, am: [] });
  const u = num(uni), p = u.prog ? u.prog[0] : -9, ja = r.am.filter(a => a.nome === nome); if (ja.length >= 4 && p === -9 || r.am.length >= 24) return;
  if (p !== -9 && ![.12, .38, .66, .9].some((q, k) => p >= q && p < q + .09 && !ja.some(a => a.faixa === k) && ((u._f = k), true)) && !(p < 0 && ja.length < 3)) return;
  const faixa = u._f; delete u._f; r.am.push({ nome, w, h, u, faixa, mistura });
}
const itens = l => { for (const i of l) if (i.type === 'EFFECT') guarda(i.name, i.sksl, i.width, i.height, i.uniforms, i.blendMode); };
Ob.ouv.locais = [itens];
const programa = k => M.ehCriado(k) ? M.programaCriado(k) : M.ehClasse(k) ? M.programaClasse(k, true) : M.continuosSamurai[k] || M.shadersMod[k] || M.continuosFogo[k] || M.continuosTerra[k] || M.continuosTrevas[k] || M.continuosLuz[k] || M.continuosNatureza[k] || M.continuosAgua[k] ||
  { [M.VELOZ]: M.velozAtivo, [M.LUFADA]: M.vento, tornozelos: M.tornozelos, poeira: M.POEIRA, asas: M.ASAS, efx: M.EFX_SKSL, divina: M.DIVINA_SKSL, ferida: M.FERIDA_SKSL }[k] || (k === undefined && M.SURTO);
const plano = (o, n) => { for (const i of o) if (i.tipo === 'aura') guarda(n + ' · ' + (i.sksl || 'surto'), programa(i.sksl), i.w, i.h ?? i.w, i.uni); };
const d = 150, t = { id: 'a', position: { x: 225, y: 525 }, visible: true, metadata: {} }, mapa = new Map([['b', { ...t, id: 'b', position: { x: 975, y: 525 } }], ['a', t]]), g = { cx: 225, cy: 525, r: 75 };
const anel = () => [];
for (const e of M.BIBLIOTECA) for (const x of e.n.startsWith('Invocar Espírito') ? ['Terra', 'Céus', 'Mar'].flatMap(besta => ['Terra', 'Ar', 'Água', 'Fogo'].map(mana => ({ besta, mana }))) : [{}]) {
  const ev = { ...e, id: 'v', alvos: M.magiaDe(e.n) || x.besta ? [] : ['b'], pontos: [{ x: 900, y: 450 }, { x: 300, y: 900 }], ...x };
  const antes = reg.size, n0 = [...reg.values()].reduce((s, r) => s + r.am.length, 0);
  for (const extra of [{}, { espinhos: true }, { encerrarTrevas: true }, { encerrarAgua: true }]) await M.animar(t, { ...ev, ...extra }, mapa, d, {}).catch(er => { if (!Object.keys(extra).length) throw er; });
  if (e.cont) { const o = []; M.continuos(o, t, { efx: [ev] }, mapa, d, {}, new Map()); plano(o, e.n); }
  if (reg.size === antes && n0 === [...reg.values()].reduce((s, r) => s + r.am.length, 0)) semDesenho.push(e.n);
}
for (const { id } of [...M.TIPOS, ...M.TIPOS_DV]) for (const el of ['Neutro', 'Fogo']) { const o = []; M.planejaEfx(o, { id: 'a' }, { efx: [{ id: 'x', n: 'X', k: id, el, criado: true }] }, g, {}); plano(o, 'tipo ' + id); for (const p of [.2, .5, .8]) guarda('uso ' + id, M.shaderDe(id) === 'divina' ? M.DIVINA_SKSL : M.EFX_SKSL, 200, 200, M.uniformesEfx(id, M.coresEfx(el), p, .6, 1)); }
for (const k of M.VISUAIS_CR) for (const area of [null, { f: 'circulo', o: [6, 3], R: 3 }, { f: 'cone', o: [2, 3], ang: 0, R: 4 }]) await M.animarCriado(t, { k, el: 'Fogo', alvos: ['b'], area }, mapa, d, {});
for (const k of ['', ...M.VISUAIS_CR]) for (const el of ['Água', 'Trevas']) for (const area of [null, { f: 'circulo', o: [6, 3], R: 3 }]) { const o = []; M.continuosCriados(o, t, { efx: [{ id: 'c', criado: true, dirigido: true, k, el, alvos: ['b'], area }] }, mapa, d, {}); plano(o, 'criado ' + k); }
const els = Object.keys(M.AURA_EL); els.forEach((e, i) => { for (const qual of ['alta', 'normal']) { const o = []; M.planejaAura(o, t, { surto: { el: [e, els[(i + 1) % els.length]] } }, g, { qual }, anel); plano(o, 'Surto ' + e); } });
for (const e in M.EFEITOS) for (const f of ['circulo', 'quadrado']) { const p = M.planoAura('a', g, { x: 1, y: 3, n: 1 }, { e, f, n: 2 }, d); guarda('aura ' + e + ' ' + f, M.AURAS, p.w, p.w, p.uni); }
for (const e of Object.keys(M.shadersMod)) for (const k of ['forca', 'fraco', 'escudo']) { const o = []; try { M.planejaMod(o, t, { elementais: [{ id: 'm', el: e, k }], curaVisual: 1, barreiraVisual: 'Água', efx: [] }, g, {}); } catch { } plano(o.filter(i => programa(i.sksl)), 'modificador'); }
{ const o = []; M.planejaFerida(o, t, { pv: 0, pvm: 10, morte: { s: 0, f: 1 } }, g, { qual: 'alta' }, anel); plano(o, 'Morrendo'); }
for (const luz of [0, 1]) guarda('Asas', M.ASAS, 327, 327, [{ name: 'luz', value: luz }]);
for (const ritmo of [0, 1, 2]) for (const fr of [.1, .5, 1]) { const q = { x: 0, y: 0, ra: 90, rb: 100, lado: 'esq', arco: 130, fr, bw: 2, opac: .95, ritmo, cor: '#c8283a', trilho: '#160a10', borda: '#d8b25a' }, x = M.desenhoBarra(q, fr); guarda('barra', M.skslBarra(q), x.w, x.h, x.uni); }
// programas que nenhum caso acima mostrou: ainda assim têm de compilar
const soltos = []; for (const [n, o] of Object.entries({ agua: M.agua, ar: M.ar, fogo: M.fogo, terra: M.terra, trevas: M.trevas, luz: M.luz, armas: M.armas, cSamurai: M.continuosSamurai, mod: M.shadersMod, cFogo: M.continuosFogo, cTerra: M.continuosTerra, cTrevas: M.continuosTrevas, cLuz: M.continuosLuz, cNatureza: M.continuosNatureza, cAgua: M.continuosAgua,
  classes: Object.fromEntries(M.nomesClasse.flatMap(n => [[n, M.programaClasse(n)], [n + ' ativo', M.programaClasse(n, true)]])), avulsos: [M.POEIRA, M.EFX_SKSL, M.DIVINA_SKSL, M.SURTO, M.AURAS, M.ASAS, M.FERIDA_SKSL, M.BARRA_SKSL, M.BARRA_PARADA_SKSL, M.ESCUDO_SKSL, M.vento, M.tornozelos, M.velozAtivo, M.disparo] }))
  for (const [k, v] of Object.entries(o)) for (const s of [v].flat(3)) if (typeof s === 'string' && s.includes('half4 main') && !reg.has(s)) { reg.set(s, { nome: n + ' · ' + k, sk: s, am: [] }); soltos.push(n + ' · ' + k); }
writeFileSync(process.argv[3], JSON.stringify([...reg.values()]));
console.log(`${reg.size} programas, ${[...reg.values()].reduce((s, r) => s + r.am.length, 0)} amostras, ${soltos.length} sem amostra: ${soltos.join('; ')}\nsem efeito próprio (desenho em traço): ${semDesenho.join('; ')}`);
espera(() => process.exit(0), 50);
