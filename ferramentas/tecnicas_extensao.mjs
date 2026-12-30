/* Gera src/tecnicas.js: Artimanhas, talentos e ações de combate (textos, contas e animações) iguais aos da extensão do Owlbear.
   Uso, na raiz do APP:  node ferramentas/tecnicas_extensao.mjs [pasta da extensão, padrão ../almas-impuras-owlbear]
   Rodar de novo quando mudar src/tecnicas.js, src/vfx-tecnicas.js ou o molde de src/vfx-classes.js da extensão. */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const app = resolve(dirname(fileURLToPath(import.meta.url)), '..'), ext = resolve(process.argv[2] || resolve(app, '../almas-impuras-owlbear'));
const le = f => import(pathToFileURL(resolve(ext, 'src', f)));
const { programaClasse } = await le('vfx-classes.js'), { estilosTecnicas, tingidasTecnicas } = await le('vfx-tecnicas.js');
const glsl = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  .replace(/half4 main\((?:float2|vec2) coord\)/, 'vec4 pinta(vec2 coord)')
  .replace(/\b(?:float|half)([234])\b/g, 'vec$1').replace(/\bhalf\b/g, 'float').replace(/\bsmoothstep\b/g, 'ss')
  .replace(/\bvec4\((0\.?)\)/g, 'vec4(0.)').split('\n').map(l => l.trim()).filter(Boolean).join('\n');
let molde = ''; const corpos = {};
for (const [n, [ms, cor, corpo]] of Object.entries(estilosTecnicas)) {
  const p = programaClasse(n), t = `t=prog*${(ms / 1000).toFixed(3)};`;
  if (p.split(corpo).length !== 2 || p.split(t).length !== 2) throw Error(n);
  const m = glsl(p.replace(corpo, () => '\n@C\n').replace(t, () => 't=prog*@T;'));
  if (molde && m !== molde) throw Error('molde diferente: ' + n); molde = m;
  corpos[n] = [ms, tingidasTecnicas.includes(n) ? 0 : cor.split(',').map(Number), glsl(corpo)];
}
const fonte = readFileSync(resolve(ext, 'src/tecnicas.js'), 'utf8'), nomes = [...fonte.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
if (/^import /m.test(fonte)) throw Error('tecnicas.js não pode importar nada');
writeFileSync(resolve(app, 'src/tecnicas.js'), `/* GERADO por ferramentas/tecnicas_extensao.mjs a partir da extensão do Owlbear: não editar à mão. */
window.Tecnicas = (function () {
${fonte.replace(/^export /gm, '')}
return { ${nomes.join(', ')}, vfx: ${JSON.stringify({ molde, corpos })} };
})();
`);
console.log('src/tecnicas.js ok ·', Object.keys(corpos).length, 'técnicas');
