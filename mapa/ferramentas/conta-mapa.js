/* Entra na montagem da extensão como ext/conta.js: o mapa usa a mesma conta, a mesma leitura e o mesmo formato de ficha que ela. */
import { conta, entra, sai, leConta, leTexto, fichasConta, paraToken, tipoFicha, nomeFicha, classes } from '@extensao/app-ficha.js';
import { FICHA_PADRAO } from '@extensao/comum.js';
export { conta, entra, sai, leConta, leTexto, fichasConta, tipoFicha, nomeFicha, classes };
/* igual ao "vincular" da janela Ficha do app (app-pagina.js, aplica) */
export function fichaPara(x, uid, eu) {
  if (x.token) { const t = { ...FICHA_PADRAO(), ...x.token, hist: [] }; if (t.app) { delete t.app.uid; delete t.app.por; } return t; }
  const g = FICHA_PADRAO(), r = paraToken(x, g); Object.assign(g, r); g.app = { ...r.app, uid: uid || '', por: uid ? eu : '', sinc: Date.now() }; return g;
}
