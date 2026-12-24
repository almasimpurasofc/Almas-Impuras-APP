/* Monta a extensão do Owlbear para rodar dentro do mapa próprio. O código dela não muda: só troca o kit pelo nosso (src/obr-sdk.js).
   node mapa/ferramentas/extensao.mjs [pasta da extensão, padrão ../almas-impuras-owlbear]            -> mapa/ext
   node mapa/ferramentas/extensao.mjs <pasta da extensão> --teste <pasta de saída>                    -> a mesa de teste dela sobre a nossa camada */
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url)), ext = resolve(process.argv[2] || resolve(aqui, '../../../almas-impuras-owlbear')), t = process.argv.indexOf('--teste'), teste = t > 0;
const { build, loadConfigFromFile } = await import(pathToFileURL(createRequire(ext + '/package.json').resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js')).href);
const mode = teste ? 'teste' : 'production', { config } = await loadConfigFromFile({ command: 'build', mode }, resolve(ext, 'vite.config.js'), ext);
config.resolve = { alias: { '@owlbear-rodeo/sdk': resolve(aqui, teste ? 'obr-teste.js' : '../src/obr-sdk.js'), '@extensao': resolve(ext, 'src') } };
// o mapa conversa com a conta do app por este módulo, com nome fixo
if (!teste) { const r = config.build.rollupOptions; r.input['conta-mapa'] = resolve(aqui, 'conta-mapa.js'); r.preserveEntrySignatures = 'strict'; r.output = { ...r.output, entryFileNames: c => c.name === 'conta-mapa' ? 'conta.js' : 'assets/[name]-[hash].js' }; }
await build({ ...config, root: ext, configFile: false, mode, logLevel: 'warn', build: { ...config.build, outDir: teste ? resolve(process.argv[t + 1]) : resolve(aqui, '../ext'), emptyOutDir: true } });
console.log('extensão montada');
