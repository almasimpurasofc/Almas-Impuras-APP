/* Mapa próprio · dentro do aplicativo da ficha (pasta vtt/, montada com window.NO_APP):
   - embutido: num quadro por cima da ficha (src/mapa.js do aplicativo). A ficha manda as margens da tela, pausa o que não está à vista e o Voltar do aparelho;
   - inteiro: página própria (modo mapa do Android, janela do Windows, site). O botão da ficha volta para o aplicativo. */
const NO_APP = !!window.NO_APP, EMBUTIDO = (() => { try { return NO_APP && parent !== window && !!parent.Mapa; } catch (e) { return false; } })();
function voltaFicha() { gravaJa(); try { Capacitor.Plugins.TelaMapa.desliga().catch(() => {}); } catch (e) { /* fora do Android */ } if (EMBUTIDO) parent.Mapa.fecha(); else if (window.almasApp && almasApp.ficha) almasApp.ficha(); else location.href = '../index.html'; }
/* o que o Voltar do aparelho fecha, do mais de cima para o de baixo; false = não havia nada, quem chamou decide */
function voltaUm() {
  if ($('#entra') && !visita()) { fechaRede(); inicioSe(); return true; }
  if (!$('#janela').hidden) { fechaJanela(); return true; } if (!$('#popup').hidden) { fechaPopups(); return true; } if (typeof FP !== 'undefined' && FP.el && !FP.el.hidden) { fechaPf(); return true; } if (VI.m) { fechaVisor(); return true; }
  const j = [...JAN.keys()].pop(); if (j !== undefined) { fechaJan(j); return true; } if (AC.busca !== null) { abreBusca(); return true; } if (E.sel.size) { E.sel.clear(); mudou(); return true; } if (!noInicio()) { saiSala(); return true; } return false;
}
window.Vtt = {
  avisa: t => avisa(String(t).slice(0, 160)),
  volta: voltaUm,
  pausa(sim) { V.pausa = !!sim; document.documentElement.classList.toggle('fora', !!sim); if (sim) { gravaJa(); desligaViva(); } else { mede(); suja(); if (window.pronto) { refazApp(); if (NO_APP) daFichaAberta(); if (noInicio()) ligaViva(); } } },
  margens(m) { for (const k in m) document.documentElement.style.setProperty('--s' + k, m[k]); },
  /* mapa do mestre de uma mesa em que eu jogo */
  entra(cod, nome) { const abre = () => { cod = limpaCod(cod); if (!cod) return; if (RD.cod !== cod || !RD.papel) entraRede(cod, nome); }; window.pronto ? abre() : (Vtt.fila = abre); },
  /* sala ligada a uma mesa do aplicativo: abre a que existe ou cria */
  mesa(id, nome) { const abre = () => { const s = SL.l.find(s => s.mesa === id) || null, c = !s && (GC.lista || []).find(h => !h.x && h.mesa === id); if (c) return chegaSala(null, c.id); if (!s) return entraSala(novaSala(nome || 'Mesa', { mesa: id })); if (s !== E.sala || E.casa) chegaSala(s); }; window.pronto ? abre() : (Vtt.fila = abre); }
};
/* Android: tela cheia e acesa enquanto o mapa está à frente (TelaMapaPlugin.java). Embutido, quem pede é a ficha */
if (NO_APP && !EMBUTIDO && window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins) {
  const P = Capacitor.Plugins; if (P.TelaMapa) P.TelaMapa.liga().catch(() => {}); if (P.App) P.App.addListener('backButton', () => { if (!voltaUm()) voltaFicha(); }); if (P.App) P.App.addListener('appUrlOpen', e => { const c = /^almasimpuras:\/\/sala\//i.test(e && e.url) && limpaCod(e.url); if (c) Vtt.entra(c); });
}
/* aberto já para uma mesa (?mesa=…&nome=…), ou pedido depois pela janela do Windows */
{ const q = new URLSearchParams(location.search), m = q.get('mesa'), c = q.get('entra'); if (NO_APP && (m || c)) { c ? Vtt.entra(c, q.get('nome')) : Vtt.mesa(m, q.get('nome')); history.replaceState(null, '', location.pathname + location.hash); } }
if (NO_APP && window.almasApp && almasApp.aoMesa) almasApp.aoMesa(m => m && (m.entra ? Vtt.entra(m.entra, m.nome) : Vtt.mesa(m.id, m.nome)));
