/* Mapa próprio · o personagem do livro atrás do início, vivo como na abertura do aplicativo (app/viva.js = vivo.js + herois.js de lá).
   Segue o personagem escolhido em Configurações do aplicativo; no padrão, um diferente a cada vez. A imagem parada fica embaixo: aparece antes e
   é a que fica com pouco movimento pedido no aparelho ou no modo Desempenho do aplicativo. Numa sala, o desenho dele é desligado. */
const VIVA = { h: null, a: null, n: 0, largo: matchMedia('(min-width:900px)') };   // largo: a arte inteira, com o cenário continuando dos lados
const vivaParada = () => calmo() || lerLocal('ficha:cfg', {}).desempenho === 'on';
async function ligaViva() {
  const d = $('#inicio .i-arte'); if (!d || VIVA.a || VIVA.n) return; const n = VIVA.n = performance.now();
  try {
    await carrega('app/viva.js'); if (VIVA.n !== n) return; const h = VIVA.h || (VIVA.h = Herois.escolhe()), im = $('img', d);
    if (im.getAttribute('src') !== h.img) { im.style.objectPosition = h.pos; im.src = h.img; Herois.cenario(d, h); $('small', d).textContent = h.credito || ''; }
    if (vivaParada()) return void (VIVA.n = 0); const cv = document.createElement('canvas'), fraco = (navigator.deviceMemory || 8) <= 3; im.after(cv);
    const a = await Vivo.monta(cv, { ...h, inteiro: () => VIVA.largo.matches, dpr: fraco ? 1 : 0, fps: fraco ? 30 : 60 }); if (!a || VIVA.n !== n) { if (a) a.para(); cv.remove(); return; } VIVA.a = a; cv.classList.add('on');
  } catch (e) { $$('#inicio .i-arte canvas').forEach(c => c.remove()); } finally { if (VIVA.n === n) VIVA.n = 0; }
}
function desligaViva() { VIVA.n = 0; if (VIVA.a) VIVA.a.para(); VIVA.a = null; $$('#inicio .i-arte canvas').forEach(c => c.remove()); }
