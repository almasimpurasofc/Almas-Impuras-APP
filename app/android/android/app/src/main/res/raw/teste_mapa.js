/* Teste de desempenho do modo mapa (ModoMapa.java › testar). Roda na página do Owlbear, no aparelho do dono: só conta tempo e chamadas
   de desenho, não lê nada da sala, e desfaz tudo no fim. Fases: calma, parado (5 s), espera (até arrastar o mapa), mover (8 s), fim.
   le() → {fase, resta, linhas:[[nome, valor]], resumo}. Teste: teste/desempenho_mapa.py */
(() => {
  if (window.__ait && window.__ait.fase !== 'fim') return 1;
  const R = window.requestAnimationFrame, volta = [], agora = () => performance.now();
  const s = { js: 0, des: 0, prog: 0, env: 0, alvo: 0, tela: null, ctx: null }, F = { parado: [], mover: [] }, long = { n: 0, ms: 0, ext: 0 };
  const q = window.__ait = { fase: 'calma', t0: agora() }, DUR = { calma: 1200, parado: 5000, espera: 25000, mover: 8000 };
  const troca = (o, k, f) => { const d = o && Object.getOwnPropertyDescriptor(o, k); if (!d || typeof d.value !== 'function' || !d.configurable && !d.writable) return; const v = d.value; o[k] = f(v); volta.push(() => { o[k] = v; }); };
  // tempo gasto pelo código da página em cada quadro
  window.requestAnimationFrame = function (f) { return R.call(window, t => { const a = agora(); try { return f(t); } finally { s.js += agora() - a; } }); };
  volta.push(() => { window.requestAnimationFrame = R; });
  for (const c of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    const p = c && c.prototype, conta = (l, k, f) => l.forEach(n => troca(p, n, v => function (...a) { s[k]++; if (f) f(this); return v.apply(this, a); }));
    conta(['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements'], 'des', g => { const w = g.drawingBufferWidth, h = g.drawingBufferHeight; if (!s.tela || w * h > s.tela[0] * s.tela[1]) { s.tela = [w, h]; s.ctx = g; } });
    conta(['useProgram'], 'prog'); conta(['bindFramebuffer'], 'alvo'); conta(['texImage2D', 'texSubImage2D', 'bufferData', 'bufferSubData'], 'env');
  }
  if (window.GPUQueue) troca(GPUQueue.prototype, 'submit', v => function (...a) { s.des++; return v.apply(this, a); });
  let obs; try { obs = new PerformanceObserver(l => { for (const e of l.getEntries()) if (q.fase === 'mover') { long.n++; long.ms += e.duration; if ((e.attribution || []).some(a => a.containerSrc)) long.ext++; } }); obs.observe({ type: 'longtask' }); } catch (e) { /* sem suporte */ }
  const vai = f => { q.fase = f; q.t0 = agora(); }, anda = e => { if (q.fase === 'espera' && (e.type === 'touchmove' || e.buttons)) vai('mover'); };
  for (const t of ['pointermove', 'touchmove']) { window.addEventListener(t, anda, { capture: true, passive: true }); volta.push(() => window.removeEventListener(t, anda, true)); }
  let ult = 0;
  const quadro = t => {
    const d = ult ? t - ult : 0, l = F[q.fase]; ult = t;
    if (l && d > 0 && agora() - q.t0 > 150) l.push([d, s.js, s.des, s.prog, s.alvo, s.env]);
    s.js = s.des = s.prog = s.alvo = s.env = 0;
    if (agora() - q.t0 > DUR[q.fase]) { if (q.fase === 'calma') vai('parado'); else if (q.fase === 'parado') vai('espera'); else return fim(); }
    R.call(window, quadro);
  };
  const m = (l, k) => l.reduce((a, x) => a + x[k], 0) / l.length, n1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  function conta(l) {
    if (l.length < 3) return null; const d = m(l, 0), com = l.filter(x => x[2]), o = l.map(x => x[0]).sort((a, b) => b - a);
    return { fps: Math.round(1000 / d), d, pior: Math.round(1000 / o[Math.floor(o.length * .05)]), js: m(l, 1), pinta: Math.round(com.length / l.length * 1000 / d), des: com.length ? Math.round(m(com, 2)) : 0, prog: com.length ? Math.round(m(com, 3)) : 0, alvo: com.length ? Math.round(m(com, 4)) : 0, env: com.length ? Math.round(m(com, 5)) : 0 };
  }
  function fim() {
    while (volta.length) volta.pop()(); if (obs) obs.disconnect();
    const p = conta(F.parado), v = conta(F.mover), L = [], T = [], at = s.ctx && s.ctx.getContextAttributes && s.ctx.getContextAttributes(), qd = [...document.querySelectorAll('iframe')], nos = qd.filter(i => /almas-impuras/i.test(i.src)).length;
    if (p) L.push(['Parado: quadros por segundo', '' + p.fps], ['Parado: redesenhos por segundo', '' + p.pinta], ['Parado: código da página', n1(p.js) + ' ms']);
    if (v) L.push(['Movendo: quadros por segundo', '' + v.fps], ['Movendo: piores momentos', '' + v.pior], ['Movendo: tempo por quadro', n1(v.d) + ' ms'], ['Movendo: código da página', n1(v.js) + ' ms'], ['Travadas longas', long.n + ' (' + Math.round(long.ms) + ' ms, ' + long.ext + ' de extensão)']);
    const x = v || p; if (x) L.push(['Desenhos por quadro', '' + x.des], ['Trocas de programa', '' + x.prog], ['Trocas de alvo', '' + x.alvo], ['Envios à memória de vídeo', '' + x.env]);
    L.push(['Tela do mapa', s.tela ? s.tela.join(' × ') + (at && at.antialias ? ' · suavizada' : '') : 'não encontrada'], ['Pontos por pixel', n1(devicePixelRatio)], ['Janelas de extensões', qd.length + ' (' + nos + ' de Almas Impuras)']);
    if (p) T.push(p.pinta > p.fps * .2 ? 'Parado, alguma coisa está animando: o mapa é redesenhado ' + p.pinta + ' vezes por segundo.' : 'Parado, o mapa descansa.');
    if (v && v.fps >= 55) T.push('Em movimento, está fluido.'); else if (v) T.push(v.js > v.d * .6 ? 'Em movimento, o peso maior está no processador.' : 'Em movimento, o peso maior está fora do código da página, em geral na placa de vídeo.'); else T.push('O mapa não foi arrastado: falta a medida em movimento.');
    q.linhas = L; q.resumo = T.join(' '); q.fase = 'fim';
  }
  q.le = () => ({ fase: q.fase, resta: Math.max(0, Math.ceil((DUR[q.fase] - (agora() - q.t0)) / 1000)) || 0, linhas: q.linhas || [], resumo: q.resumo || '' });
  R.call(window, quadro); return 1;
})()
