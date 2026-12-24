/* Mapa próprio · gestos: animações curtas ao tocar nos ícones, abrir pastas e janelas, e pôr ou tirar imagens da mesa (pedido do dono).
   Só transform, opacity e clip-path, sempre abaixo de meio segundo, e nada fica rodando com o mapa parado.
   Desliga em Desempenho (mapa:gestos) e quando o aparelho pede menos movimento.
   - ícones: gesto por botão (GESTO), tocado depois do clique porque as barras são refeitas;
   - doca e gerenciador: antesDe(lista) guarda onde cada cartão estava; depois do redesenho, quem ficou desliza e quem é novo surge;
   - mesa: GE = itens chegando, saindo ou trocando de imagem. aplica() avisa em surge() e pinta() lê em gesto(). */
let gestosOn = guardado('mapa:gestos', true); const parado = () => !gestosOn || calmo() || !document.body.animate, SUAVE = 'cubic-bezier(.2,.75,.25,1)', MOLA = 'cubic-bezier(.3,1.5,.5,1)';
function ligaGestos(on) { gestosOn = on; guardar('mapa:gestos', on); document.body.classList.toggle('sem-gestos', !on); if (!on) { GE.clear(); suja(); } }
document.body.classList.toggle('sem-gestos', !gestosOn);

/* ---------- ícones ---------- */
const MOV = {
  pulso: [{ transform: 'scale(.78)' }, { transform: 'scale(1.16)', offset: .55 }, { transform: 'none' }], gira: [{ transform: 'rotate(-150deg) scale(.8)' }, { transform: 'rotate(10deg) scale(1.08)', offset: .75 }, { transform: 'none' }],
  volta: [{ transform: 'rotate(70deg)' }, { transform: 'rotate(-14deg)', offset: .7 }, { transform: 'none' }], vai: [{ transform: 'rotate(-70deg)' }, { transform: 'rotate(14deg)', offset: .7 }, { transform: 'none' }],
  pisca: [{ transform: 'none' }, { transform: 'scaleY(.08)', offset: .4 }, { transform: 'scaleY(1.12)', offset: .8 }, { transform: 'none' }], treme: [0, -13, 11, -7, 0].map(g => ({ transform: `rotate(${g}deg)` })),
  pula: [{ transform: 'none' }, { transform: 'translateY(-6px) scaleY(1.06)', offset: .4 }, { transform: 'scaleY(.9)', offset: .75 }, { transform: 'none' }], cresce: [{ transform: 'scale(1.4)' }, { transform: 'none' }], encolhe: [{ transform: 'scale(.62)' }, { transform: 'none' }]
}, GESTO = { dados: 'gira', visao: 'pisca', luzcena: 'pisca', oculta: 'pisca', papel: 'pisca', corte: 'pisca', desfaz: 'volta', refaz: 'vai', trava: 'treme', apaga: 'treme', porta: 'treme', casa: 'pula', ficha: 'pula', acervo: 'pula', gerente: 'pula', cenas: 'pula', enviar: 'pula', gente: 'pula', mais: 'cresce', caber: 'cresce', tela: 'cresce', menos: 'encolhe' };
const anda = (el, q, ms, o = {}) => el.animate(q, { duration: ms, easing: SUAVE, ...o });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || parado()) return; const c = b.closest('.pilula[id],#popup,.gerente'); if (!c || b.classList.contains('it')) return;
  const k = Object.keys(b.dataset).find(k => !['n', 'h', 'k'].includes(k)); if (!k) return; const onde = c.id ? '#' + c.id : '.gerente', q = `${onde} [data-${k.replace(/[A-Z]/g, l => '-' + l.toLowerCase())}="${CSS.escape(b.dataset[k])}"]`;
  requestAnimationFrame(() => { const n = b.isConnected ? b : $(q), d = n && $('svg,.xic,.amostra', n); if (d) anda(d, MOV[GESTO[b.dataset.a] || 'pulso'], 300, { easing: 'ease-out' }); });
}, true);
/* botões ou cartões que chegam um atrás do outro */
function chegam(L, dx = 0, dy = 0, passo = 16) { if (!parado()) [...L].slice(0, 24).forEach((el, k) => anda(el, [{ transform: `translate(${dx}px,${dy}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 190, { delay: k * passo, fill: 'backwards' })); }
/* janela que abre: só na hora em que aparece, nunca quando é redesenhada */
const abreSuave = el => { if (el && !parado()) anda(el, [{ transform: 'translateY(14px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], 190); };

/* ---------- cartões da doca e do gerenciador ---------- */
const FL = new Map(), CARTOES = '[data-im],[data-pasta],[data-cena],[data-gim],[data-gpasta],.it.nova', chaveDe = el => { const d = el.dataset; return d.im || d.pasta || d.cena || d.gim || (d.gpasta && 'p' + d.gpasta) || 'nova'; };
/* chame antes de refazer a lista. vista = o que está aberto (aba, coleção, pasta); mudou a vista, os cartões entram pelo lado "sentido" */
function antesDe(raiz, lista, vista, sentido = 0) {
  if (parado() || FL.has(raiz)) return; const l = $(lista, raiz), m = new Map(); if (l) for (const el of $$(CARTOES, l)) m.set(chaveDe(el), el.getBoundingClientRect());
  const aba = $('nav .on', raiz), f = { m, vista: raiz.dataset.vista, havia: !!l, aba: aba && aba.getBoundingClientRect(), dentro: l ? $$('.dentro', l).filter(x => !x.parentElement.closest('.dentro')).map(x => ({ k: x.previousElementSibling?.dataset.pasta, x, r: x.getBoundingClientRect() })) : [] };
  raiz.dataset.vista = vista; FL.set(raiz, f); queueMicrotask(() => { FL.delete(raiz); if (raiz.isConnected && !raiz.hidden) depoisDe(raiz, $(lista, raiz), f, vista, sentido); });
}
function depoisDe(raiz, l, f, vista, sentido) {
  const aba = $('nav .on', raiz); if (aba && f.aba && f.aba.width) { const r = aba.getBoundingClientRect(), d = f.aba.left - r.left; if (Math.abs(d) > 2) anda(aba, [{ transform: `translateX(${d}px) scaleX(${f.aba.width / r.width})` }, { transform: 'none' }], 220, { pseudoElement: '::after' }); }
  if (!l) return; const R = l.getBoundingClientRect(), vista1 = r => r.right > R.left - 40 && r.left < R.right + 40 && r.bottom > R.top - 40 && r.top < R.bottom + 40, L = [...$$(CARTOES, l)].map(el => ({ el, k: chaveDe(el), r: el.getBoundingClientRect() }));
  if (f.vista !== vista || !f.havia) { chegam(L.filter(c => vista1(c.r)).map(c => c.el), sentido * 26, sentido ? 0 : 14, 14); return; }
  let n = 0; for (const { el, k, r } of L) {
    const a = f.m.get(k); if (!a) { if (vista1(r)) anda(el, [{ transform: 'translateX(-14px) scale(.55)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, { delay: 40 + Math.min(n++, 12) * 26, fill: 'backwards', easing: MOLA }); continue; }
    const dx = a.left - r.left, dy = a.top - r.top; if ((Math.abs(dx) > 1 || Math.abs(dy) > 1) && (vista1(r) || vista1(a))) anda(el, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 240);
  }
  for (const x of $$('.dentro', l)) { const p = x.previousElementSibling; if (!p || f.dentro.some(d => d.k === p.dataset.pasta) || x.parentElement.closest('.dentro')) continue; anda(x, [{ clipPath: 'inset(0 100% 0 0 round 16px)' }, { clipPath: 'inset(0 0 0 0 round 16px)' }], 240); }
  /* pasta fechada: o miolo antigo recolhe para dentro dela */
  for (const { k, x, r } of f.dentro) { const p = [...$$('[data-pasta]', l)].find(p => p.dataset.pasta === k); if (!p || p.classList.contains('aberta')) continue; const q = p.getBoundingClientRect(), w = Math.min(r.width, R.width);
    for (const y of [x, ...$$('*', x)]) for (const a of [...y.attributes]) if (a.name.startsWith('data-') || a.name === 'id') y.removeAttribute(a.name); x.setAttribute('aria-hidden', 'true'); x.inert = true; Object.assign(x.style, { position: 'absolute', margin: 0, overflow: 'hidden', width: w + 'px', left: q.right + 6 - R.left + l.scrollLeft + 'px', top: r.top - R.top + 'px', pointerEvents: 'none' });
    l.append(x); anda(x, [{ clipPath: 'inset(0 0 0 0 round 16px)', opacity: 1 }, { clipPath: 'inset(0 100% 0 0 round 16px)', opacity: .2 }], 200).finished.catch(() => {}).then(() => x.remove()); }
}

/* ---------- mesa ---------- */
const GE = new Map(), DUR = { chega: 420, some: 200, troca: 240 };
/* chamada por aplica() antes de valer; vale também para o que chega da sala online e para desfazer */
function surge(pares) {
  if (parado() || V.pausa || noInicio() || document.hidden || V.teste) return; let n = 0;
  for (const [id, v] of pares) { const a = itens().get(id), i = v || a; if (!i || i.t !== 'img' || n > 15) continue; const tipo = !a ? 'chega' : !v ? 'some' : v.im !== a.im ? 'troca' : ''; if (!tipo) continue; n++;
    if (tipo === 'some') { if ((!a.vis && E.papel !== 'mestre') || escondido(a)) continue; } GE.set(id, { tipo, i: tipo === 'some' ? vivo(a) : null, cena: E.cena, em: performance.now(), k: 1, a: 1 }); }
}
/* escala (k) e transparência (a) do item agora; o relógio só começa quando a imagem está pronta */
function gesto(id, i, agora) {
  const g = !GE.foto && GE.get(id); if (!g) return null; if (g.cena !== E.cena) { GE.delete(id); return null; } if (!g.t0) { if (performance.now() - g.em > 4000) { GE.delete(id); return null; } g.t0 = agora; }
  const t = lim((agora - g.t0) / DUR[g.tipo], 0, 1), mapa = i.camada === 'mapa', s = 1 - t; if (t >= 1) { GE.delete(id); return null; }
  if (g.tipo === 'chega') { g.a = Math.min(1, t * (mapa ? 1.6 : 3.2)); g.k = mapa ? 1 - .06 * s ** 3 : 1 + .42 * s * s * Math.cos(t * 5); } else if (g.tipo === 'some') { g.a = s; g.k = mapa ? 1 : 1 - .38 * t * t; } else g.k = 1 - .16 * Math.sin(t * Math.PI);
  g.t = t; return g;
}
/* andar com um token (pedido do dono, simples): ele se ergue ao ser pego, balança de leve para o lado do movimento e pousa macio.
   Vale para o próprio arraste e para o que outra pessoa move (MV); nada muda no item, só no desenho. LEV: h = quanto está no ar, g = balanço, p = pouso (1 → 0) */
const LEV = new Map(), ERGUE = .09;
function noAr(i, agora) {
  if (i.camada === 'mapa' || i.camada === 'teto') return null; const m = E.arrasto && !assenta && E.arrasto.get(i.id), leva = !!(m && m.x !== undefined) || (!E.arrasto || !E.arrasto.has(i.id)) && MV.has(i.id); let l = LEV.get(i.id);
  if (!l) { if (!leva || parado() || GE.foto) return null; LEV.set(i.id, l = { h: 0, v: 0, g: 0, w: 0, p: 0, x: i.x, y: i.y, t: agora, cena: E.cena }); }
  if (GE.foto || l.cena !== E.cena || agora - l.t > 1500) { if (!GE.foto) LEV.delete(i.id); return null; }
  const dt = Math.min(.05, Math.max(.001, (agora - l.t) / 1000)), T = i.w * i.s, vx = (i.x - l.x) / dt / T; if (agora > l.t) {
    const alvo = leva ? 1 : 0, gA = leva ? lim(vx * .035, -.16, .16) : 0;   // molas curtas: sobem e voltam sem tranco
    l.v += ((alvo - l.h) * 260 - l.v * 25) * dt; l.h += l.v * dt; l.w += ((gA - l.g) * 170 - l.w * 19) * dt; l.g += l.w * dt; if (l.leva && !leva) l.p = 1; l.leva = leva; l.p = Math.max(0, l.p - dt / .42); l.x = i.x; l.y = i.y; l.t = agora; }
  l.k = 1 + ERGUE * l.h; l.vive = !(Math.abs(l.h - (leva ? 1 : 0)) < .004 && Math.abs(l.v) < .02 && Math.abs(l.g) < .002 && Math.abs(l.w) < .01 && !l.p); if (!l.vive && !leva) LEV.delete(i.id); return l;
}
/* sombra macia embaixo do token no ar e, ao pousar, uma onda fina */
function sombraDe(l, i) {
  const R = Math.max(i.w, i.h) * i.s * .42, h = Math.max(0, l.h); if (h > .02) for (let k = 0; k < 5; k++) disco(i.x + R * .1 * h, i.y + R * .24 * h, R * (1.16 - k * .1 + .04 * h), '#050102', .11 * h);
  if (l.p > 0 && !l.leva) { const q = 1 - l.p, r = R * (1.05 + .5 * (1 - (1 - q) ** 2)), p = []; for (let k = 0; k < 36; k++) p.push([i.x + Math.cos(k * .17453) * r, i.y + Math.sin(k * .17453) * r]); fita(p, Math.max(1.5 / cam().z, G * .035 * l.p), i.x, i.y, '#e9c27a', .5 * l.p, true); }
}
/* onda dourada onde o token pousa */
function ondaDe(g, i) { if (g.tipo !== 'chega' || i.camada === 'mapa' || i.camada === 'teto' || g.t < .22) return; const q = (g.t - .22) / .78, R = Math.max(i.w, i.h) * i.s * (.4 + .26 * (1 - (1 - q) ** 2)), p = []; for (let k = 0; k < 40; k++) p.push([i.x + Math.cos(k * .15708) * R, i.y + Math.sin(k * .15708) * R]); fita(p, Math.max(2 / cam().z, G * .05 * (1 - q)), i.x, i.y, '#e9c27a', .75 * (1 - q), true); }
/* os que estão saindo continuam na tela por um instante: mapas por baixo de tudo, o resto por cima */
function despede(mapas, agora) {
  if (GE.foto) return false; let vive = false; for (const [id, g] of [...GE]) { if (g.tipo !== 'some' || (g.i.camada === 'mapa') !== mapas) continue; const i = g.i, t = textura(i.im); if (!t || !gesto(id, i, agora)) { GE.delete(id); continue; }
    usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t); matriz(P.img, i.x, i.y, i.r, i.w * i.s * g.k, i.h * i.s * g.k); gl.uniform1f(P.img.k, g.a * (i.vis ? 1 : .42)); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); vive = true; } return vive;
}
/* para as fotos da cena: tudo já no lugar, sem interromper o que está se movendo na tela */
function pintaPronto() { GE.foto = true; try { pinta(performance.now()); } finally { GE.foto = false; } }
