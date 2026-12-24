/* Mapa próprio · cenas e teste de desempenho, só em mapa/teste.html (testes automáticos). Nada daqui vai para o mapa publicado. */
const casa = (i, j, n = 1) => [(i - 15 + n / 2) * G, (j - 10 + n / 2) * G];
function cenaInicial() {
  const c = cenaVazia('Masmorra de teste'); abreCena(c); const N = Object.keys(HEROIS);
  poe([coloca('d-masmorra', 0, 0), ...N.slice(0, 5).map((n, k) => coloca('d-' + n, ...casa(4 + k % 3, 3 + (k / 3 | 0) * 2))), coloca('d-Ogro', ...casa(14, 13, 2)), coloca('d-Bandido', ...casa(12, 11), { etq: 'Bandido 1' }), coloca('d-Bandido', ...casa(18, 12), { etq: 'Bandido 2' }), coloca('d-Morto-vivo', ...casa(25, 14)), coloca('d-Baú', ...casa(24, 16)), coloca('d-Fogueira', ...casa(4, 14)), coloca('d-Barril', ...casa(3, 17)), coloca('d-Barril', ...casa(4, 17))]);
  E.feito = []; enquadra([-1500, -1000, 1500, 1000]); desenhaUi();
}
/* paredes da masmorra de teste, tiradas da planta: cada lado de chão que dá para pedra */
function paredesDaMasmorra() {
  const ch = new Set(); for (const [x, y, w, h] of SALAS) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) ch.add(i + ',' + j); const on = (i, j) => ch.has(i + ',' + j), L = [], w = (i, j) => [(i - 15) * G, (j - 10) * G];
  for (let j = 0; j <= 20; j++) for (let i = 0, a = -1; i <= 30; i++) { const m = i < 30 && on(i, j) !== on(i, j - 1); if (m && a < 0) a = i; if (!m && a >= 0) { L.push([w(a, j), w(i, j)]); a = -1; } }
  for (let i = 0; i <= 30; i++) for (let j = 0, a = -1; j <= 20; j++) { const m = j < 20 && on(i, j) !== on(i - 1, j); if (m && a < 0) a = j; if (!m && a >= 0) { L.push([w(i, a), w(i, j)]); a = -1; } }
  return [...L.map(p => novaPar(p, 'parede')), ...[[10, 4, 1], [20, 4, 1], [5, 8, 0], [15, 7, 0], [8, 14, 1], [20, 15, 1], [25, 10, 0]].map(([i, j, v], k) => ({ ...novaPar([w(i, j), v ? w(i, j + 1) : w(i + 1, j)], 'porta'), aberta: k === 0, tranca: k === 5, secreta: k === 6 }))];
}
function cenaEscura() {
  const c = cenaVazia('Masmorra no escuro'); c.luz = { on: true, amb: 0, lembra: true }; abreCena(c); const luz = (i, j, k, x) => ({ t: 'luz', camada: 'parede', x: casa(i, j)[0], y: casa(i, j)[1], luz: { ...LUZES[k][2], ...x } });
  poe([coloca('d-masmorra', 0, 0), ...paredesDaMasmorra(), coloca('d-Amalia', ...casa(6, 5), { visao: { esc: 0 }, luz: { ...LUZES[1][2] } }), coloca('d-Dorn', ...casa(5, 4), { visao: { esc: 12 } }), coloca('d-Eli', ...casa(7, 4), { visao: { esc: 0 } }),
    coloca('d-Ogro', ...casa(14, 13, 2)), coloca('d-Bandido', ...casa(14, 4), { etq: 'Bandido 1' }), coloca('d-Bandido', ...casa(18, 12), { etq: 'Bandido 2' }), coloca('d-Morto-vivo', ...casa(25, 14)), coloca('d-Baú', ...casa(24, 16)), coloca('d-Fogueira', ...casa(4, 14), { luz: { r: 3, f: 7, cor: '#ff9a4d' } }), luz(18, 5, 0), luz(12, 11, 1, { r: 3, f: 6 }), luz(17, 16, 3, { r: 3, f: 6 }), luz(25, 4, 3, { cor: '#6fd6e8', r: 3, f: 5 })]);
  E.feito = []; enquadra([-1500, -1000, 1500, 1000]); mudou(); avisa('Toque numa porta para abrir. O olho, no alto, mostra o que os jogadores veem.');
}
function cenaPesada() {
  const c = cenaVazia('Cena pesada'); abreCena(c); const r = acaso(5), N = geral() ? ['Lobo', 'Morto-vivo'] : Object.keys(HEROIS), L = [coloca('d-masmorra', 0, 0)], ocup = new Set(); let n = 0;
  while (n < 60) { const s = SALAS[r() * 6 | 0], i = s[0] + r() * s[2] | 0, j = s[1] + r() * s[3] | 0; if (ocup.has(i + ',' + j)) continue; ocup.add(i + ',' + j); L.push(coloca('d-' + (n % 3 ? N[n % N.length] : 'Bandido'), ...casa(i, j), U.ext ? { meta: { ...(n % 3 ? { 'br.almasimpuras/ficha': { v: 1, pv: 4 + n % 17, pvm: 20, pvt: 0, pm: 3 + n % 11, pmm: 14, ca: 12 + n % 7 } } : {}), ...(n % 10 === 0 ? { 'br.almasimpuras/aura': { e: ['fogo', 'raio', 'agua', 'trevas', 'cura', 'gelo'][n / 10 | 0], f: 'circulo', n: 1 + n % 3, por: '', at: 1 } } : {}) } } : n % 5 === 0 ? { aura: { cor: CORES[(n / 5 | 0) % 8], r: 1 + n % 3 } } : {})); n++; }
  for (let k = 0; k < 24; k++) { const a = [(r() - .5) * 2600, (r() - .5) * 1700]; L.push(comCentro({ t: 'des', camada: 'desenho', forma: 'livre', pts: Array.from({ length: 40 }, (_, q) => [a[0] + q * 9, a[1] + Math.sin(q * .4 + k) * 40]), fechado: false, cor: CORES[k % 8], esp: 7, preen: 0 })); }
  for (const s of SALAS.filter((_, k) => k !== 2 && k !== 3)) { const [a, b] = [(s[0] - 15) * G, (s[1] - 10) * G]; L.push(comCentro({ t: 'nev', camada: 'nevoa', corte: true, esp: 0, pts: [[a, b], [a + s[2] * G, b], [a + s[2] * G, b + s[3] * G], [a, b + s[3] * G]] })); }
  c.nevoaCheia = true; poe(L); E.feito = []; enquadra([-1500, -1000, 1500, 1000]); mudou(); avisa('Cena pesada: 60 tokens' + (U.ext ? ', 40 com ficha e barras, 6 auras animadas' : ', 12 auras') + ', névoa e desenhos');
}
/* ---------- teste de desempenho: o mesmo passeio sempre, para comparar aparelhos e qualidades ---------- */
function testeDesempenho() {
  const c0 = { ...cam() }, L = [...itens().values()].filter(i => i.camada === 'personagem' && !i.trav).slice(0, 12), b = caixaMundo([...itens().values()].filter(i => i.t !== 'nev')), Q = [], CP = [], EL = []; let ini = 0; const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, rx = (b[2] - b[0]) / 2, ry = (b[3] - b[1]) / 2; E.sel.clear(); fechaPopups(); desenhaUi(); avisa('Teste em andamento…');
  V.teste = (agora, d) => {
    if (!ini) ini = agora; const t = (agora - ini) / 1000, c = cam(); if (d && t > .5) { Q.push(d); CP.push(V.cpu); EL.push(V.esc); }
    c.z = Math.exp(Math.log(.45) + (Math.sin(t * .9) + 1) / 2 * Math.log(4)); c.x = mx + Math.sin(t * .8) * rx * .7; c.y = my + Math.cos(t * 1.1) * ry * .7; mexeAte = agora + 200;
    E.arrasto = new Map(L.map((i, k) => [i.id, { x: i.x + Math.sin(t * 2 + k) * G, y: i.y + Math.cos(t * 2 + k) * G }]));
    if (t > 12.5) { V.teste = null; E.arrasto = null; Object.assign(c, c0); suja(); const m = Q.reduce((a, b) => a + b, 0) / Q.length, o = [...Q].sort((a, b) => b - a), p1 = o.slice(0, Math.max(1, Math.round(o.length * .01))).reduce((a, b, _, l) => a + b / l.length, 0), e = EL.reduce((a, b) => a + b, 0) / EL.length, r = { media: Math.round(1000 / m), pior: Math.round(1000 / p1), trava: Q.filter(d => d > 50).length, cpu: Math.round(CP.reduce((a, b) => a + b, 0) / CP.length * 10) / 10, tela: `${Math.round(V.w * e)} × ${Math.round(V.h * e)}`, qual: { auto: 'Automática', nitido: 'Nítida', equilibrado: 'Equilibrada', maximo: 'Máximo desempenho' }[V.qual] }; V.resultado = r;
      janela(`<h2>Resultado do teste</h2><table><tr><td>Quadros por segundo</td><td>${r.media}</td></tr><tr><td>Nos piores momentos</td><td>${r.pior}</td></tr><tr><td>Travadas (mais de 50 ms)</td><td>${r.trava}</td></tr><tr><td>Preparo de cada quadro</td><td>${String(r.cpu).replace('.', ',')} ms</td></tr><tr><td>Resolução média</td><td>${r.tela}</td></tr><tr><td>Qualidade</td><td>${r.qual}</td></tr><tr><td>Cena</td><td>${esc(E.cena.nome)}</td></tr></table><div class="pes"><button class="bt cheio" data-fecha>Fechar</button></div>`); }
  }; V.quadros = []; suja(1);
}
