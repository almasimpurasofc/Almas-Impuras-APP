/* Monta a extensão do Owlbear para rodar dentro do mapa próprio. O código dela não muda: só troca o kit pelo nosso (src/obr-sdk.js).
   node mapa/ferramentas/extensao.mjs [pasta da extensão, padrão ../almas-impuras-owlbear]            -> mapa/ext
   node mapa/ferramentas/extensao.mjs <pasta da extensão> --teste <pasta de saída>                    -> a mesa de teste dela sobre a nossa camada */
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const aqui = dirname(fileURLToPath(import.meta.url)), ext = resolve(process.argv[2] || resolve(aqui, '../../../almas-impuras-owlbear')), t = process.argv.indexOf('--teste'), teste = t > 0;
const { build, loadConfigFromFile } = await import(pathToFileURL(createRequire(ext + '/package.json').resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js')).href);
const mode = teste ? 'teste' : 'production', { config } = await loadConfigFromFile({ command: 'build', mode }, resolve(ext, 'vite.config.js'), ext);
config.resolve = { alias: { '@owlbear-rodeo/sdk': resolve(aqui, teste ? 'obr-teste.js' : '../src/obr-sdk.js'), '@extensao': resolve(ext, 'src') } };
// o mapa conversa com a conta do app por este módulo, com nome fixo; geral.js é o fundo das salas de outros sistemas
if (!teste) { const r = config.build.rollupOptions; r.input['conta-mapa'] = resolve(aqui, 'conta-mapa.js'); r.input.geral = resolve(aqui, 'geral.js'); r.preserveEntrySignatures = 'strict'; r.output = { ...r.output, entryFileNames: c => c.name === 'conta-mapa' ? 'conta.js' : c.name === 'geral' ? 'geral.js' : 'assets/[name]-[hash].js' }; }
// régua: conta a diagonal e escreve a distância como a grade da cena manda (Hs.medida e Hs.rotuloDist, em sistema.js), igual à medida de quando se arrasta o token
const troca = (t, l) => { for (const [a, b] of l) { if (t.split(a).length !== 2) throw Error('regua.js mudou: ' + a); t = t.replace(a, () => b); } return t; };
if (!teste) config.plugins = [...(config.plugins || []), { name: 'regua-da-grade', enforce: 'pre', transform: (t, id) => id.endsWith('/src/regua.js') ? troca(t, [['dist35(maior,menor)', '(parent.__obr?.medida||dist35)(maior,menor)'], ['metrosVoo = q => String', 'metrosVoo = q => parent.__obr?.rotuloDist ? parent.__obr.rotuloDist(q) : String']]) : null }];
await build({ ...config, root: ext, configFile: false, mode, logLevel: 'warn', build: { ...config.build, outDir: teste ? resolve(process.argv[t + 1]) : resolve(aqui, '../ext'), emptyOutDir: true } });
if (!teste) writeFileSync(resolve(aqui, '../ext/geral.html'), '<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="UTF-8"><title>Sistema (fundo)</title></head>\n<body><script type="module" src="./geral.js"></script></body></html>\n');
console.log('extensão montada');
