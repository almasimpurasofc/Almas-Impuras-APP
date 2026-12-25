/* As imagens fora do documento, com o Firestore de verdade (emulador) e as regras publicadas (mapa/firestore.rules). O conta.js roda inteiro aqui.
   Na pasta do emulador: npx firebase emulators:exec --project demo-ai --only firestore "node <APP>/teste/imagens_regras.mjs" */
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const A = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), req = createRequire(path.join(process.cwd(), 'x.js')), { initializeTestEnvironment } = req('@firebase/rules-unit-testing');
const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':'); let ruim = 0; const confere = (n, ok, x = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (ok ? '' : ' — ' + x)); if (!ok) ruim++; };
const T = await initializeTestEnvironment({ projectId: 'demo-ai', firestore: { host, port: +port, rules: fs.readFileSync(A + '/mapa/firestore.rules', 'utf8') } }); await T.clearFirestore();
const codigo = ['imagens', 'conta'].map(n => fs.readFileSync(`${A}/src/${n}.js`, 'utf8')).join('\nconst Imagens=window.Imagens;\n'), espera = ms => new Promise(ok => setTimeout(ok, ms));
async function aparelho(B) {
  const db = T.authenticatedContext('eu').firestore(), g = {}, w = { firebase: { apps: [1], auth: () => ({ onAuthStateChanged: f => setTimeout(() => f({ uid: 'eu' }), 10) }), firestore: () => db } }, doc = { createElement: () => { const s = {}; setTimeout(() => s.onload && s.onload(), 1); return s; }, head: { appendChild() { }, append() { } } };
  new Function('window', 'document', 'localStorage', 'navigator', 'addEventListener', codigo + ';')(w, doc, { getItem: k => g[k] ?? null, setItem: (k, v) => { g[k] = v; }, removeItem: k => { delete g[k]; } }, { onLine: true }, () => { });
  w.Conta.bind({ get: () => B, resumo: x => ({ at: x.atualizado }), imagens() { }, merge: R => { for (const [i, x] of Object.entries(R.fichas)) if (!B.fichas[i] || x.atualizado > B.fichas[i].atualizado) B.fichas[i] = x; } });
  for (let i = 0; i < 100 && !w.Conta.synced(); i++) { if (w.Conta.error()) throw Error(w.Conta.error()); await espera(100); } return { B, C: w.Conta };
}
const foto = i => 'data:image/webp;base64,' + String(i).padStart(4, 'x').repeat(12000), B = { v: 3, fichas: {} }; for (let i = 0; i < 60; i++) B.fichas['f' + i] = { id: 'f' + i, atualizado: 5, f: { nome: 'n' + i }, foto: foto(i) };
const conta = async () => { let n; await T.withSecurityRulesDisabled(async c => { n = (await c.firestore().collection('users/eu/fichaWall').get()).docs.filter(d => d.id.startsWith('im_')).length; }); return n; };
const P = await aparelho(B); confere('60 fichas com foto (quase 3 MB) sobem de uma vez', await conta() === 60 && P.C.espaco().usa < 20000, await conta());
const Q = await aparelho({ v: 3, fichas: {} }); confere('outro aparelho recebe todas iguais', Object.keys(Q.B.fichas).length === 60 && Object.keys(B.fichas).every(i => Q.B.fichas[i].foto === B.fichas[i].foto));
Object.assign(B.fichas.f1, { foto: foto('y'), atualizado: 9 }); delete B.fichas.f2.foto; B.fichas.f2.atualizado = 9; await P.C.sync(); confere('trocar e tirar apagam as antigas', await conta() === 59, await conta());
for (let i = 0; i < 40 && Q.B.fichas.f1.foto !== foto('y'); i++) await espera(100); confere('ao vivo, a foto nova chega no outro', Q.B.fichas.f1.foto === foto('y') && !Q.B.fichas.f2.foto && !Q.B.fichas.f2._im);
const X = T.authenticatedContext('outra').firestore(); confere('outra conta não lê as fotos', await X.collection('users/eu/fichaWall').get().then(() => false, e => e.code === 'permission-denied'));
await T.cleanup(); console.log(ruim ? 'FALHAS: ' + ruim : 'OK · imagens com o Firestore e as regras publicadas'); process.exit(ruim ? 1 : 0);
