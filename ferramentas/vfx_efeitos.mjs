/* Gera src/efeitos-vfx.js: os desenhos (shaders) da extensão do Owlbear usados na prévia de "Criar efeito".
   Uso, na raiz do APP:  node ferramentas/vfx_efeitos.mjs [pasta da extensão, padrão ../almas-impuras-owlbear]
   Rodar de novo quando mudar src/vfx-criados.js, src/areas.js (celulas), src/vfx-modificadores.js, src/efeitos.js, src/auras.js ou src/vfx-bordas.js da extensão. */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const app = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ext = resolve(process.argv[2] || resolve(app, '../almas-impuras-owlbear'));
const le = f => import(pathToFileURL(resolve(ext, 'src', f)));
const { shadersMod } = await le('vfx-modificadores.js');
const { EFX_SKSL, TIPOS, coresEfx, FORA, RAIO_CRIADO } = await le('efeitos.js');
const { AURA_SKSL, EFEITOS } = await le('auras.js');
const { ELEMENTOS_MOD } = await le('modificadores.js');
const { PECAS, janelaArea, roteiro, coresCr } = await le('vfx-criados.js');
const { hexRGB } = await le('aura.js');
// SkSL → GLSL ES 1.0. smoothstep próprio: com bordas decrescentes o do GLSL é indefinido em alguns celulares.
const glsl = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  .replace(/half4 main\((?:float2|vec2) coord\)/, 'vec4 pinta(vec2 coord)')
  .replace(/\b(?:float|half)([234])\b/g, 'vec$1').replace(/\bhalf\b/g, 'float').replace(/\bsmoothstep\b/g, 'ss')
  .replace(/\bvec4\((0\.?)\)/g, 'vec4(0.)').split('\n').map(l => l.trim()).filter(Boolean).join('\n');
const sk = { efx: glsl(EFX_SKSL), aura: glsl(AURA_SKSL), interior: glsl(shadersMod.interior), seta: glsl(shadersMod.seta) };
// efeitos criados (0.34.0 da extensão): moldes + um corpo por visual; roteiro e janelaArea são as funções da própria extensão
const cr = { pre: glsl(PECAS.pre), casas: glsl(PECAS.casas), viagem: glsl(PECAS.viagem), tipo: PECAS.tipo,
  molde: Object.fromEntries(Object.entries(PECAS.molde).map(([k, s]) => [k, glsl(s)])), corpos: Object.fromEntries(Object.entries(PECAS.corpos).map(([k, s]) => [k, glsl(s)])) };
// os 8 elementos dividem o mesmo molde: guarda só as linhas que mudam
const els = ELEMENTOS_MOD.map(e => glsl(shadersMod[e]).split('\n'));
let a = 0, z = 0; const igual = f => els.every(l => f(l) === f(els[0]));
const giro = els.map(l => l.find(x => x.startsWith('float giroBase=')));
const semGiro = els.map((l, i) => l.map(x => x === giro[i] ? '@G' : x));
const ig = f => semGiro.every(l => f(l) === f(semGiro[0]));
while (ig(l => l[a])) a++;
while (ig(l => l[l.length - 1 - z])) z++;
const base = semGiro[0], molde = [...base.slice(0, a), '@M', ...base.slice(base.length - z)].join('\n');
const mat = Object.fromEntries(ELEMENTOS_MOD.map((e, i) => [e, [giro[i], semGiro[i].slice(a, semGiro[i].length - z).join('\n')]]));
for (const [i, e] of ELEMENTOS_MOD.entries())
  if (molde.replace('@G', () => mat[e][0]).replace('@M', () => mat[e][1]) !== els[i].join('\n')) throw Error('molde: ' + e);
const v = h => hexRGB(h).map(x => +(+x).toFixed(4));
const cores = Object.fromEntries(['Neutro', ...ELEMENTOS_MOD].map(e => [e, coresEfx(e).map(v)]));
const coresC = Object.fromEntries(['Neutro', ...ELEMENTOS_MOD].map(e => [e, coresCr(e).map(v)]));
const auras = Object.fromEntries(Object.entries(EFEITOS).map(([k, x]) => [k, [x[2], v(x[3]), v(x[4]), v(x[5])]]));
const tipos = Object.fromEntries(TIPOS.map(t => [t.id, t.k]));
writeFileSync(resolve(app, 'src/efeitos-vfx.js'), `/* GERADO por ferramentas/vfx_efeitos.mjs a partir da extensão do Owlbear: não editar à mão. */
window.EFC_VFX = ${JSON.stringify({ sk, cr, coresC, molde, mat, cores, auras, tipos, fora: FORA, raio: RAIO_CRIADO })};
EFC_VFX.janelaArea = ${janelaArea.toString()};
EFC_VFX.roteiro = ${roteiro.toString()};
`);
console.log('src/efeitos-vfx.js ok');
