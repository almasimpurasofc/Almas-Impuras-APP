/* Mapa próprio · início da página. */
function novaTela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
const mini = c => novaTela(156, Math.round(156 * c.height / c.width), (x, w, h) => x.drawImage(c, 0, 0, w, h)).toDataURL('image/webp', .8);
const coloca = (im, cx, cy, x = {}) => { const e = E.imagens.get(im), w = e.casas * G, h = w * e.h / e.w; return { t: 'img', camada: e.camada, im, nome: e.nome, w, h, x: cx, y: cy, trav: e.camada === 'mapa', ...(e.etq ? { etq: e.etq } : {}), ...x }; };
/* cenas antigas feitas com as imagens de exemplo (ids d-*) continuam abrindo; elas não aparecem mais no acervo */
async function usaExemplos() {
  if (!E.cenas.some(c => [...c.itens.values()].some(i => i.im && i.im.startsWith('d-'))) && ![...E.imagens.values()].some(e => e.modelo && JSON.stringify(e.modelo).includes('"d-'))) return;
  try { await carrega('app/exemplos.js'); await material(); for (const e of E.imagens.values()) if (e.fixa) e.fora = true; } catch (e) { console.warn('exemplos', e); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { gravaJa(); guardaCopia(true); } else suja(); });
(async () => {
  if (!gl) { janela('<h2>Sem placa de vídeo</h2><p>Este navegador não liberou o WebGL 2, de que o mapa precisa. Tente no Chrome atualizado.</p>'); return; }
  poeIndicada();
  monta(); new ResizeObserver(mede).observe(tela.parentNode); mede(); await abreBd();
  for (const e of await pede('imagens', 'readonly', l => l.getAll()) || []) registraImagem(e); const C = await pede('cenas', 'readonly', l => l.getAll()) || [];
E.cenas = C.map(desembala); if (typeof cenaInicial === 'function') await material(); else await usaExemplos(); let u = ''; try { u = localStorage.getItem('mapa:cena') || ''; } catch (e) { /* sem espaço */ } await preparaSalas(await pede('salas', 'readonly', l => l.getAll()) || [], u); U.painel = lerLocal('mapa:painel', true); docaUi(); desenhaUi(); document.fonts && document.fonts.ready.then(() => { TT.clear(); MT.clear(); suja(); }); window.pronto = true; const s = salaDoEndereco(); const cod = codDoEndereco(); if (cod) { inicio(); $('#troca').className = ''; entraRede(cod); } else if (s) entraSala(s, true); else { inicio(); $('#troca').className = ''; } if (Vtt.fila) Vtt.fila(); ligaApp(); varreRede(); setTimeout(() => { if (noInicio()) sincSalas(); }, 2500);
})();
