/* Entra na montagem da extensão como ext/conta.js: o mapa usa a mesma conta, a mesma leitura e o mesmo formato de ficha que ela. */
import { conta, entra, sai, leConta as leBanco, comFotos, leTexto, fichasConta, paraToken, tipoFicha, nomeFicha, classes } from '@extensao/app-ficha.js';
import { FICHA_PADRAO } from '@extensao/comum.js';
export { conta, entra, sai, leTexto, fichasConta, tipoFicha, nomeFicha, classes };
/* com as fotos (o app guarda à parte desde a 0.36.0). Sem internet no meio, falha: o token não é redesenhado sem a foto */
export async function leConta() { const r = await leBanco(); await comFotos(Object.values(r.B.fichas || {}), true); return r; }
/* quem chega por um link pode criar a conta ali mesmo. Se ela já existe com esta senha, só entra */
export async function cria(email, senha) {
  try { return await entra(email, senha); } catch (e) { if (!/invalid-credential|user-not-found|wrong-password|invalid-login/.test(e.code || '')) throw e; }
  const [app, a] = await Promise.all(['app', 'auth'].map(n => import(/* @vite-ignore */ 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '.js')));
  await a.createUserWithEmailAndPassword(a.getAuth(app.getApps().find(x => x.name === 'ai-owlbear')), email, senha); return entra(email, senha);
}
/* igual ao "vincular" da janela Ficha do app (app-pagina.js, aplica) */
/* loc = ficha sem conta, deste aparelho: acompanha a ficha aberta no aplicativo (sinc.js da extensão) */
export function fichaPara(x, uid, eu, loc) {
  if (x.token) { const t = { ...FICHA_PADRAO(), ...x.token, hist: [] }; if (t.app) { delete t.app.uid; delete t.app.por; } return t; }
  const g = FICHA_PADRAO(), r = paraToken(x, g); Object.assign(g, r); g.app = { ...r.app, uid: uid || '', por: uid ? eu : '', ...(loc && !uid ? { loc: eu } : {}), sinc: Date.now() }; return g;
}
/* convite da sala online (mapa/src/rede.js): donos/{código} diz de quem é a caixa e caixas/{código}/itens recebe os recados. São as mesmas regras do
   Firestore dos amigos: qualquer conta deposita, só o dono lê e apaga. Por aqui passam só o pedido de entrada e a resposta; o mapa vai direto de
   um aparelho para o outro. */
import { observarConta } from '@extensao/app-ficha.js';
import { nuvem, salas } from './nuvem-conta.js';
let pronto = null;
export function sinal() {
  return pronto || (pronto = (async () => {
    const c = conta(); if (!c || !c.live) throw new Error('Entre na conta do aplicativo.'); (await observarConta(c.uid, () => { }, () => { }))();   // liga a sessão guardada
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(/* @vite-ignore */ 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '.js')));
    const p = app.getApps().find(x => x.name === 'ai-owlbear'), auth = a.getAuth(p), db = f.getFirestore(p), dono = cod => f.doc(db, 'donos', cod), caixa = cod => f.collection(db, 'caixas', cod, 'itens');
    return {
      uid: () => auth.currentUser?.uid || '', nuvem: nuvem(f, db, () => auth.currentUser.uid), salas: salas(f, db, () => auth.currentUser.uid), async dono(cod) { const d = await f.getDoc(dono(cod)); return d.exists() ? d.data() : null; },
      async registra(cod) { const d = await f.getDoc(dono(cod)), uid = auth.currentUser.uid; if (d.exists()) return d.data().uid === uid; await f.setDoc(dono(cod), { uid, criado: Date.now(), app: 'ficha-mapa' }); return true; },
      manda: (cod, x) => f.addDoc(caixa(cod), { ...x, quando: Date.now() }),
      /* vivo = chegou depois de a caixa já estar aberta (não é recado velho, mesmo com o relógio de quem mandou errado) */
      ouve(cod, tem, falha) { let vivo = false; return f.onSnapshot(caixa(cod), s => { const v = vivo; vivo = true; for (const c of s.docChanges()) if (c.type === 'added') { const d = c.doc.data(); f.deleteDoc(c.doc.ref).catch(() => { }); tem(d, v); } }, falha); }
    };
  })().catch(e => { pronto = null; throw e; }));
}
