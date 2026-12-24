/* Física dos dados (0.23.0): corpos rígidos convexos numa mesa com borda, por impulsos sequenciais. Sem Three e sem tela (teste/dados.mjs).
   O lance inteiro é calculado antes de aparecer; por isso dá para saber onde cada dado para e quando cada batida acontece.
   solido(verts, faces): verts [[x,y,z]], faces [{n,d,v:[índices]}] centradas na origem. simula({dados:[{sol}], x, z, sorte}) devolve
   {n, dt, q:[Float32Array por dado, 7 números por quadro: posição e quatérnio], batidas:[{t,i,f,tipo:'mesa'|'borda'|'dado',x}], fim}. */
window.FisicaDados = (() => {
  const G = 120, DT = 1 / 300, PASSO = 3, IT = 8, MU = .3, E0 = .52, LENTO = 1.3;   // unidade ≈ 1 cm; gravidade um pouco mais branda que a real, para o olho acompanhar
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function solido(verts, faces) {
    // inércia: os dados têm a mesma em qualquer eixo; soma dos tetraedros (centro, a, b, c) com massa 1
    let V = 0, C = 0; const ar = new Map();
    for (const f of faces) for (let k = 1; k + 1 < f.v.length; k++) { const a = verts[f.v[0]], b = verts[f.v[k]], c = verts[f.v[k + 1]], v = Math.abs(pt(a, cruz(b, c))) / 6;
      V += v; C += v / 10 * (pt(a, a) + pt(b, b) + pt(c, c) + pt(a, b) + pt(a, c) + pt(b, c)); }
    for (const f of faces) f.v.forEach((a, k) => { const b = f.v[(k + 1) % f.v.length], id = Math.min(a, b) + '_' + Math.max(a, b); if (!ar.has(id)) ar.set(id, [a, b]); });
    // pontos de toque entre dados: vértices e o meio das arestas (três pontos nos dados de arestas longas)
    const pts = verts.map(v => v.slice()); for (const [a, b] of ar.values()) for (const t of verts.length > 10 ? [.5] : [.25, .5, .75]) pts.push(verts[a].map((x, i) => x + (verts[b][i] - x) * t));
    return { verts, faces, pts, raio: Math.max(...verts.map(v => Math.hypot(...v))), I: 2 * C / (3 * V) };
  }
  const matriz = (q, m) => { const [x, y, z, w] = q; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y); m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x); m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y); };
  const gira = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const volta = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];

  // gerador: calcula em fatias, para a tela não travar com muitos dados num celular simples
  function* tenta(o, sorte) {
    const X = o.x, Z = o.z, N = o.dados.length, lado = sorte() < .5 ? -1 : 1, r = (a, b) => a + (b - a) * sorte(), T = o.alto ? N > 12 ? 7 : 4.5 : 3;
    const alvo = [r(-.25, .25) * X, 0, r(-.45, .05) * Z], cols = Math.ceil(Math.sqrt(N));
    // saem juntos da mão, da borda de baixo para dentro da mesa
    const B = o.dados.map((d, i) => { const s = d.sol, c = i % cols, l = Math.floor(i / cols), e = 2.5;
      const p = [lado * X * .55 + (c - (cols - 1) / 2) * e + r(-.2, .2), 2.6 + l * 1.5 + r(0, .8), Z + 2.4 + l * e * .8 + r(0, .6)], k = r(.9, 1.15) * (N > 2 ? 4.2 + 1.12 * Z + l * .9 : 9.5 + 1.9 * Z) / Math.hypot(alvo[0] - p[0], alvo[2] - p[2]);
      const h = Math.hypot(sorte() - .5, sorte() - .5, sorte() - .5) || 1; let q = [r(-1, 1), r(-1, 1), r(-1, 1), r(-1, 1)]; const m = Math.hypot(...q) || 1; q = q.map(x => x / m);
      const ab = N > 2 ? .55 : 0, ax = alvo[0] + r(-ab, ab) * X; const v = [(ax - p[0]) * k * r(1 - ab * .5, 1), r(-4, 6), (alvo[2] - p[2]) * k * r(1 - ab * .8, 1)];
      // giro de quem é lançado para a frente, mais um tanto torto
      return { s, p, q, v, w: [v[2] / s.raio * r(.7, 1.3) + r(-7, 7), r(-9, 9), -v[0] / s.raio * r(.7, 1.3) + r(-7, 7)], m: new Float64Array(9), im: 1, ii: 1 / s.I, dentro: false, parado: 0, ub: -1, h }; });
    if (o.alto) { const cs = Math.max(1, Math.min(cols, Math.floor(2 * X / 2.8))); B.forEach((b, i) => { const c = i % cs, l = Math.floor(i / cs), vy = r(5, 11), y = o.alto + l * 2.7 + c * .8 + r(0, .5), t = (vy + Math.sqrt(vy * vy + 2 * G * y)) / G;
      b.p = [lado * X * .3 + (c - (cs - 1) / 2) * 2.7 + r(-.2, .2), y, o.saida + l * .5 + r(0, .5)]; const a = [r(-.6, .6) * X, r(-.35, .55) * Z];
      b.v = [(a[0] - b.p[0]) / t, vy, (a[1] - b.p[2]) / t]; b.w = [r(-20, -9), r(-12, 12), r(-15, 15)]; }); }
    const passos = Math.round(T / DT), quad = [], batidas = []; let fim = 0, toques = 0;
    const grava = () => quad.push(B.map(b => [b.p[0], b.p[1], b.p[2], b.q[0], b.q[1], b.q[2], b.q[3]]));
    grava();
    for (let n = 1; n <= passos; n++) {
      if (n % 12 === 0) yield;
      const C = [];
      for (const b of B) {
        if (b.parado < .16) { b.v[1] -= G * DT; const a = 1 - .25 * DT, g = 1 - .55 * DT; b.v[0] *= a; b.v[2] *= a; b.w[0] *= g; b.w[1] *= g * (1 - 1.2 * DT); b.w[2] *= g; }
        matriz(b.q, b.m); b.pts = b.s.verts.map(v => gira(b.m, v));
        if (!b.dentro && Math.abs(b.p[0]) < X - b.s.raio && b.p[2] < Z - b.s.raio) b.dentro = true;
        if (!b.dentro && (!o.alto || b.p[1] < 7)) { if (!o.alto || b.p[2] > Z - 2) b.v[2] -= 110 * DT; if (Math.abs(b.p[0]) > X - 2) b.v[0] -= Math.sign(b.p[0]) * 110 * DT; }   // quem esbarrou na entrada ainda leva o embalo da mão
        for (const c of b.pts) {
          const y = b.p[1] + c[1]; if (y < .02) C.push({ a: b, ra: c, n: [0, 1, 0], d: -y, k: 'mesa' });
          if (b.dentro && b.parado < .16) { const x = b.p[0] + c[0], z = b.p[2] + c[2];
            if (Math.abs(x) > X) C.push({ a: b, ra: c, n: [-Math.sign(x), 0, 0], d: Math.abs(x) - X, k: 'borda' });
            if (Math.abs(z) > Z) C.push({ a: b, ra: c, n: [0, 0, -Math.sign(z)], d: Math.abs(z) - Z, k: 'borda' }); }
        }
      }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = B[i], b = B[j], dx = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], D = pt(dx, dx), R = a.s.raio + b.s.raio; if (D > R * R || (a.parado >= .16 && b.parado >= .16)) continue;
        // pontos de um dentro do outro, empurrados pela face mais próxima
        for (const [u, w, s] of [[a, b, 1], [b, a, -1]]) for (const l of u.s.pts) {
          const g = gira(u.m, l), rel = [g[0] - s * dx[0], g[1] - s * dx[1], g[2] - s * dx[2]]; if (pt(rel, rel) > w.s.raio * w.s.raio) continue;
          const loc = volta(w.m, rel); let mx = -1e9, fn = null; for (const f of w.s.faces) { const e = pt(loc, f.n) - f.d; if (e > mx) { mx = e; fn = f.n; if (e > 0) break; } }
          if (mx < 0) C.push({ a: u, b: w, ra: g, rb: rel, n: gira(w.m, fn), d: -mx, k: 'dado' });
        }
      }
      const vel = (b, r) => { const c = cruz(b.w, r); return [b.v[0] + c[0], b.v[1] + c[1], b.v[2] + c[2]]; };
      const imp = (b, r, J, s) => { const c = cruz(r, J); for (let k = 0; k < 3; k++) { b.v[k] += s * J[k] * b.im; b.w[k] += s * c[k] * b.ii; } };
      const relv = c => { const u = vel(c.a, c.ra); if (c.b) { const w = vel(c.b, c.rb); u[0] -= w[0]; u[1] -= w[1]; u[2] -= w[2]; } return u; };
      const massa = (c, n) => { let k = c.a.im; const x = cruz(c.ra, n); k += pt(x, x) * c.a.ii; if (c.b) { const y = cruz(c.rb, n); k += c.b.im + pt(y, y) * c.b.ii; } return 1 / k; };
      for (const c of C) {
        const vn = pt(relv(c), c.n); c.vn = vn; if (c.b && vn < -1.2) c.a.parado = c.b.parado = 0; c.alvo = vn < -5 ? -vn * (c.k === 'mesa' ? E0 : c.k === 'borda' ? .55 : .4) : 0; c.alvo += Math.min(6, Math.max(0, c.d - .012) * .16 / DT); if (c.k === 'mesa' && c.d < 0) c.alvo = vn < -5 ? c.alvo : c.d / DT;
        c.mn = massa(c, c.n); c.jn = 0; c.jt = [0, 0, 0];
      }
      for (let k = 0; k < IT; k++) for (const c of C) {
        let u = relv(c), dj = (c.alvo - pt(u, c.n)) * c.mn; const j = Math.max(0, c.jn + dj); dj = j - c.jn; c.jn = j;
        if (dj) { const J = [c.n[0] * dj, c.n[1] * dj, c.n[2] * dj]; imp(c.a, c.ra, J, 1); if (c.b) imp(c.b, c.rb, J, -1); }
        u = relv(c); const vn = pt(u, c.n), t = [u[0] - vn * c.n[0], u[1] - vn * c.n[1], u[2] - vn * c.n[2]], vt = Math.hypot(...t); if (vt < 1e-6) continue;
        const e = [t[0] / vt, t[1] / vt, t[2] / vt], mt = massa(c, e), nj = [c.jt[0] - t[0] * mt, c.jt[1] - t[1] * mt, c.jt[2] - t[2] * mt], L = Math.hypot(...nj), M = (c.b ? .1 : MU) * c.jn, f = L > M ? M / L : 1;
        const J = [nj[0] * f - c.jt[0], nj[1] * f - c.jt[1], nj[2] * f - c.jt[2]]; c.jt = [nj[0] * f, nj[1] * f, nj[2] * f]; imp(c.a, c.ra, J, 1); if (c.b) imp(c.b, c.rb, J, -1);
      }
      // batidas para o som: a chegada mais forte de cada dado neste passo
      for (const c of C) if (c.vn < -2.2 && c.jn > .5) { const i = B.indexOf(c.a), t = n * DT, f = c.jn, u = c.a.bat; if (!u || t - u.t > .026) batidas.push(c.a.bat = { t, i, f, tipo: c.k, x: c.a.p[0] / X }); else if (f > u.f) { u.f = f; u.tipo = c.k; } }
      let todos = true;
      for (const b of B) {
        if (b.parado >= .16) continue;
        const { v, w, q, p } = b; for (let k = 0; k < 3; k++) p[k] += v[k] * DT;
        const [x, y, z, s] = q, h = DT / 2; q[0] += h * (w[0] * s + w[1] * z - w[2] * y); q[1] += h * (w[1] * s + w[2] * x - w[0] * z); q[2] += h * (w[2] * s + w[0] * y - w[1] * x); q[3] += h * (-w[0] * x - w[1] * y - w[2] * z);
        const m = Math.hypot(...q); for (let k = 0; k < 4; k++) q[k] /= m;
        if (pt(v, v) < .09 && pt(w, w) < .12) b.parado += DT; else b.parado = 0;
        if (b.parado < .16) todos = false; else { b.v = [0, 0, 0]; b.w = [0, 0, 0]; }
      }
      // parou torto, encostado em outro: um empurrãozinho e segue rolando
      if (todos) for (const b of B) { let mn = 1; for (const f of b.s.faces) mn = Math.min(mn, gira(b.m, f.n)[1]); if (mn > -.9995 || b.p[1] > b.s.raio) { if (++toques > 24) return null; todos = false; b.parado = 0;
        let x = 0, z = 0; for (const c of B) if (c !== b) { const dx = b.p[0] - c.p[0], dz = b.p[2] - c.p[2], D = dx * dx + dz * dz; if (D < 16) { x += dx / D; z += dz / D; } } const L = Math.hypot(x, z) || 1; b.v = [x / L * 7 + r(-2, 2), 5, z / L * 7 + r(-2, 2)]; b.w = [r(-5, 5), r(-3, 3), r(-5, 5)]; } }
      if (n % PASSO === 0 || todos) grava();
      if (todos) { fim = n * DT; break; }
    }
    // vale se todos pararam dentro da mesa e com uma face inteira apoiada (nada de dado torto encostado em outro)
    if (!fim) return null;
    for (const b of B) { if (!b.dentro || b.p[1] > b.s.raio) return null; matriz(b.q, b.m); let mn = 1; for (const f of b.s.faces) mn = Math.min(mn, gira(b.m, f.n)[1]); if (mn > -.9995) return null; }
    const q = B.map((_, i) => { const a = new Float32Array(quad.length * 7); quad.forEach((k, n) => a.set(k[i], n * 7)); return a; });
    return { n: quad.length, dt: DT * PASSO * LENTO, q, batidas: batidas.sort((a, b) => a.t - b.t).map(b => ({ ...b, t: b.t * LENTO })), fim: fim * LENTO };
  }
  function* passos(o) { const s = o.sorte || Math.random; for (let k = 0; k < 14; k++) { const r = yield* tenta(o, s); if (r) { r.tentativas = k + 1; return r; } } return null; }
  const simula = o => { const g = passos(o); let r; do r = g.next(); while (!r.done); return r.value; };
  return { solido, simula, passos, matriz, gira };
})();

/* Dados 3D da ficha (botão de dado no canto, sobre a barra de baixo): d100, d20, d12, d10, d8, d6, d4 e d3, com modificador.
   0.23.0: o lance é física de verdade (dados-fisica.js: quica, rola, bate na borda e nos outros) numa mesa de madeira, com batidas gravadas
   de dados reais (dados/batidas.mp3, CC0) em cada toque. O valor continua sorteado (crypto): a física diz qual face para em cima e o dado é
   virado por uma simetria dele mesmo antes do lance, para essa face ter o número sorteado. d4: vale a ponta de cima (a face que fica embaixo).
   d100 = dezenas (00–90) + unidades (0–9); d3 = d6 com 1–3. Desenho só durante a rolagem e uma vez ao parar. */
(function () {
  'use strict';
  const TIPOS = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', 'd3'];
  let T = null, carregando = null, R = null; // Three e a cena
  let pool = {}, mod = 0, hist = [], rolando = false, rotulo = '', depois = null;
  const sorte = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- estilos: dados de resina translúcida, um por elemento (inspirados em dados de resina artesanais) ----------
     casca = vidro colorido (opacidade op), nucleo = o que fica preso dentro (veu: redemoinhos e nuvens; folha: lascas de
     folha metalizada; nebulosa: nuvem e estrelas), num = cor dos números, iri = brilho furta-cor da superfície */
  const ESTILOS = {
    'Padrão': { nome: 'Carmesim', casca: '#c0182f', op: 0.52, nucleo: 'folha', cores: ['#5a0612', '#ff3a52'], folha: ['#ffd77a', '#e6b75a', '#fff1c4', '#b8862c'], num: 'ouro', iri: 0.15 },
    Fogo: { nome: 'Brasa', casca: '#ff6a1a', op: 0.46, nucleo: 'veu', cores: ['#ff3a0a', '#ffb02a', '#ffe08a', '#7a1404'], pontos: '#ffe9a8', num: 'ouro', iri: 0.2 },
    'Água': { nome: 'Maré', casca: '#cfe6ff', op: 0.4, nucleo: 'veu', cores: ['#0a3aa8', '#ffffff', '#2a6ae8', '#ffffff'], fios: '#ffffff', pontos: '#ffffff', num: 'cobre', iri: 0.1 },
    Terra: { nome: 'Jade', casca: '#7fe0b4', op: 0.5, nucleo: 'veu', cores: ['#f2fff8', '#3ac080', '#bff5dc', '#0a1a14'], num: 'cobre', iri: 0.05 },
    Ar: { nome: 'Bruma', casca: '#e8fdff', op: 0.3, nucleo: 'veu', cores: ['#ffffff', '#bff0f0', '#ffffff', '#8ad8e0'], fios: '#ffffff', num: 'prata', iri: 0.35 },
    Eletricidade: { nome: 'Relâmpago', casca: '#8a2cff', op: 0.55, nucleo: 'folha', folha: ['#3aff9a', '#2ad8ff', '#a8ff5a', '#18c0a0', '#e0fff4'], num: 'prata', iri: 0.6 },
    Luz: { nome: 'Holograma', casca: '#fff8ea', op: 0.22, nucleo: 'folha', folha: 'holo', num: 'ouro', iri: 1 },
    Trevas: { nome: 'Abismo', casca: '#2c0c78', op: 0.66, nucleo: 'folha', folha: 'holo', num: 'ouro', iri: 0.8 },
    'Criação': { nome: 'Nebulosa', casca: '#1c1458', op: 0.6, nucleo: 'nebulosa', cores: ['#ff5ab4', '#7a5aff', '#3ad8ff'], num: 'prata', iri: 0.45 }
  };
  const NUM = { ouro: ['#fff3c4', '#e6b75a', '#a8762c', '#1a0806'], cobre: ['#ffd8b8', '#d47e4e', '#8a3c1e', '#200a04'], prata: ['#ffffff', '#dfe4ee', '#8a93a6', '#0c1018'] };
  const prefEstilo = () => { try { return localStorage.getItem('ficha:dado') || 'auto'; } catch (e) { return 'auto'; } };
  const nomeEstilo = () => { const p = prefEstilo(); return p !== 'auto' && ESTILOS[p] ? p : (ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão'); };
  const amostra = e => `background:radial-gradient(circle at 34% 30%,#fffc 0 6%,transparent 22%),radial-gradient(circle at 60% 64%,${e.nucleo === 'folha' ? (e.folha === 'holo' ? '#ff7ad8,#7ad8ff 30%,#ffe07a 55%' : e.folha[0] + ',' + e.folha[1] + ' 40%') : e.cores[0] + ',' + e.cores[1] + ' 45%'},transparent 75%),${e.casca}`;

  /* ---------- janela ---------- */
  const botao = document.createElement('button');
  botao.className = 'dadobtn'; botao.id = 'dadobtn'; botao.setAttribute('aria-label', 'Rolar dados');
  botao.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7M7.5 9.5 3 17M16.5 9.5 21 17"/></svg>';
  document.body.appendChild(botao);
  const caixa = document.createElement('div'); caixa.id = 'dados'; caixa.hidden = true;
  caixa.innerHTML = `<div class="dd-box caixa"><div class="dd-topo"><h2 class="titulo">Dados</h2><button class="dd-x dd-som" data-dd="som" id="ddSom"></button><button class="dd-x" data-dd="fechar" aria-label="Fechar">✕</button></div>
    <div class="dd-mesa" id="ddMesa"><canvas id="ddTela"></canvas><p class="dd-dica" id="ddDica">Toque nos dados abaixo para escolher e depois em Rolar.</p></div><div class="dd-res vazio" id="ddRes"><small>Escolha os dados e role</small></div>
    <div class="dd-estilos" id="ddEstilos" role="radiogroup" aria-label="Estilo dos dados"></div>
    <div class="dd-tipos">${TIPOS.map(t => `<button class="dd-tipo" data-dd="mais" data-tipo="${t}"><b>${t}</b><i data-n="${t}"></i></button>`).join('')}</div>
    <div class="dd-linha"><span class="dd-pool" id="ddPool"></span><div class="dd-mod"><button data-dd="mod" data-v="-1" aria-label="Menos">−</button><input id="ddMod" type="number" inputmode="numeric" value="0" aria-label="Modificador"><button data-dd="mod" data-v="1" aria-label="Mais">+</button></div></div>
    <div class="g g2"><button class="btn o" data-dd="limpar">Limpar</button><button class="btn main" data-dd="rolar" id="ddRolar">Rolar</button></div>
    <div class="dd-hist" id="ddHist"></div></div>`;
  document.body.appendChild(caixa);
  const $d = s => caixa.querySelector(s);

  function desenhaPool() {
    TIPOS.forEach(t => { const i = caixa.querySelector(`[data-n="${t}"]`); i.textContent = pool[t] ? pool[t] : ''; i.parentNode.classList.toggle('on', !!pool[t]); });
    const partes = TIPOS.filter(t => pool[t]).map(t => pool[t] + t);
    $d('#ddPool').textContent = partes.length ? partes.join(' + ') + (mod ? (mod > 0 ? ' + ' : ' − ') + Math.abs(mod) : '') : 'Nenhum dado escolhido';
    $d('#ddRolar').disabled = !partes.length || rolando;
  }
  function desenhaEstilos() {
    const p = prefEstilo(), tema = ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão';
    $d('#ddEstilos').innerHTML = [['auto', 'Do tema', ESTILOS[tema]], ...Object.keys(ESTILOS).map(k => [k, ESTILOS[k].nome, ESTILOS[k]])]
      .map(([k, n, e]) => `<button class="dd-est${p === k ? ' on' : ''}" data-dd="estilo" data-e="${k}" role="radio" aria-checked="${p === k}" title="${k === 'auto' ? 'Segue o tema (' + tema + ')' : k}"><i style="${amostra(e)}"></i><span>${n}</span></button>`).join('');
  }
  function desenhaSom() { const b = $d('#ddSom'), on = Som.ligado(); b.setAttribute('aria-label', on ? 'Tirar o som dos dados' : 'Ligar o som dos dados'); b.setAttribute('aria-pressed', on); b.title = b.getAttribute('aria-label');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>' + (on ? '<path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/>' : '<path d="m16 9.5 5 5m0-5-5 5"/>') + '</svg>'; }
  function desenhaHist() { $d('#ddHist').innerHTML = hist.map(h => `<span><b>${h.total}</b> ${h.txt}</span>`).join(''); }

  botao.addEventListener('click', abrir);
  caixa.addEventListener('click', e => {
    if (e.target === caixa) { fechar(); return; }
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const a = b.dataset.dd;
    if (a === 'fechar') fechar();
    if (a === 'som') { try { localStorage.setItem('ficha:som', Som.ligado() ? '0' : '1'); } catch (er) { /* sem espaço */ } if (Som.ligado()) { Som.prepara(); Som.toca('mesa', { g: .7 }); } else Som.para(); desenhaSom(); }
    if (a === 'depois' && depois && !rolando) { rolarCom(depois); return; }
    if ((a === 'mais' || a === 'limpar' || a === 'mod') && !rolando) { rotulo = ''; depois = null; }
    if (a === 'mais' && !rolando) { const t = b.dataset.tipo, tot = Object.values(pool).reduce((s, v) => s + v, 0); if (tot >= 12) { tt('Até 12 dados por vez.'); return; } pool[t] = (pool[t] || 0) + 1; desenhaPool(); }
    if (a === 'limpar' && !rolando) { pool = {}; mod = 0; $d('#ddMod').value = 0; desenhaPool(); }
    if (a === 'mod') { mod += +b.dataset.v; $d('#ddMod').value = mod; desenhaPool(); }
    if (a === 'rolar') rolar();
    if (a === 'estilo') { try { localStorage.setItem('ficha:dado', b.dataset.e); } catch (er) { /* sem espaço */ } if (window.Prefs) Prefs.sobe(); desenhaEstilos(); if (R && !rolando) reestiliza(); }
  });
  // segurar um tipo de dado tira um (no celular não há clique direito)
  let segura = null;
  caixa.addEventListener('pointerdown', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; segura = setTimeout(() => { segura = 'feito'; const t = b.dataset.tipo; if (pool[t]) { pool[t]--; if (!pool[t]) delete pool[t]; desenhaPool(); } }, 450); });
  caixa.addEventListener('pointerup', e => { if (segura === 'feito') { e.preventDefault(); e.stopPropagation(); } clearTimeout(segura); segura = null; }, true);
  caixa.addEventListener('contextmenu', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; e.preventDefault(); });
  $d('#ddMod').addEventListener('input', e => { mod = Math.trunc(+e.target.value || 0); desenhaPool(); });

  function abrir() {
    caixa.hidden = false; document.body.classList.add('dados-abertos'); desenhaPool(); desenhaHist(); desenhaEstilos(); desenhaSom(); Som.busca();
    if (caixa.animate && !(window.Config && Config.calmo())) $d('.dd-box').animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    carregar().then(() => { prepara(); if (!R.dados.length) vitrine(); else if (R.estilo !== nomeEstilo()) reestiliza(); render(); }).catch(() => { $d('#ddDica').textContent = 'Não consegui carregar os dados 3D neste aparelho.'; });
  }
  function fechar() { Som.para(); caixa.hidden = true; document.body.classList.remove('dados-abertos'); }
  if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { if (!caixa.hidden && !(window.Mapa && Mapa.aberto())) fechar(); });

  /* ---------- som: batidas gravadas de dados de verdade ----------
     MAPA vem de ferramentas/sons_dados.py: [começo do espaço, duração]; o começo exato de cada batida é achado depois de decodificar */
  const Som = (() => {
    const MAPA = { mesa: [[0, .2], [.45, .15], [.85, .122], [1.2, .134], [1.6, .137], [2, .121], [2.35, .116], [2.7, .111], [3.05, .121], [3.4, .1]], baque: [[3.75, .12], [4.1, .147], [4.5, .15], [4.9, .148]], dado: [[5.3, .042], [5.6, .044], [5.9, .04], [6.2, .1]], mao: [[6.55, 1.4], [8.2, 1.3]] };
    let bruto = null, A = null, buf = null, saida = null, vivos = new Set(), ult = {};
    const ligado = () => { try { return localStorage.getItem('ficha:som') !== '0'; } catch (e) { return true; } };
    const busca = () => bruto || (bruto = fetch('../dados/batidas.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => { bruto = null; return null; }));
    async function prepara() {          // só pode acordar o áudio num toque
      if (!ligado()) return null;
      try {
        if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); const c = A.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .002; c.release.value = .12; saida = A.createGain(); saida.gain.value = .9; saida.connect(c); c.connect(A.destination); }
        if (A.state !== 'running') A.resume();
        if (!buf) { const b = await busca(); if (!b) return null; const x = await A.decodeAudioData(b.slice(0)); const d = x.getChannelData(0), sr = x.sampleRate;
          for (const k in MAPA) for (const m of MAPA[k]) { let i = Math.floor((m[0] + .04) * sr); const f = i + Math.floor(.2 * sr); while (i < f && Math.abs(d[i]) < .05) i++; m[2] = Math.max(0, i / sr - .002); }
          buf = x; }
        return A;
      } catch (e) { return null; }
    }
    // toca um som; em = instante no relógio do áudio, g = força 0..1, v = velocidade (dado menor soa mais agudo), x = lado da mesa
    function toca(k, o) {
      if (!A || !buf) return; const L = MAPA[k]; let n = sorte(L.length); if (n === ult[k]) n = (n + 1) % L.length; ult[k] = n;
      const [, dur, ini] = L[n], s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), v = (o.v || 1) * (.95 + sorte(100) / 1000), t = o.em || A.currentTime;
      s.buffer = buf; s.playbackRate.value = v; f.type = 'lowpass'; f.frequency.value = 1500 + 15000 * Math.pow(o.g, .75); g.gain.value = o.g;
      s.connect(f); f.connect(g); if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.x || 0)) * .55; g.connect(p); p.connect(saida); } else g.connect(saida);
      s.start(t, ini, o.dur || dur); if (o.dur) { g.gain.setValueAtTime(o.g, t + o.dur - .06); g.gain.linearRampToValueAtTime(.0001, t + o.dur); } vivos.add(s); s.onended = () => vivos.delete(s); return s;
    }
    const VOZ = { d4: 1.16, d6: 1, d3: 1, d8: 1.1, d10: 1.04, d10x: 1.02, d12: .95, d20: .92 };
    // agenda todas as batidas do lance; t0 = instante do áudio em que a física começa
    function lance(r, dados, t0) {
      if (!A || !buf) return; const cheio = Math.max(1, Math.sqrt(dados.length / 2));
      for (const b of r.batidas) { const g = Math.min(1, Math.pow(b.f / 36, .8)); if (g < .035) continue; const v = VOZ[dados[b.i].vis] || 1, em = t0 + b.t, x = b.x;
        if (b.tipo === 'dado') { toca('dado', { g: Math.min(1, g * 1.25) / cheio, v, em, x }); continue; }
        toca('mesa', { g: g / cheio, v: b.tipo === 'borda' ? v * .9 : v, em, x }); if (g > .3 || b.tipo === 'borda') toca('baque', { g: g * .55 / cheio, v, em, x }); }
    }
    const para = () => { for (const s of vivos) { try { s.stop(); } catch (e) { /* já parou */ } } vivos.clear(); };
    return { ligado, busca, prepara, toca, lance, para, relogio: () => A && buf ? { agora: A.currentTime, atraso: Math.min(.25, A.outputLatency || A.baseLatency || 0) } : null };
  })();

  /* ---------- Three.js ---------- */
  function carregar() {
    if (T) return Promise.resolve(T);
    if (!carregando) carregando = import('../../three.module.min.js').then(m => { T = m; return m; });
    return carregando;
  }
  function prepara() {
    if (R) { tamanho(); return; }
    const tela = $d('#ddTela');
    const renderer = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 120);
    scene.add(new T.AmbientLight(0xffe8d0, .75));
    const sol = new T.DirectionalLight(0xfff1dc, 2.6); sol.position.set(-6, 13, 1); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.camera.near = 1; sol.shadow.camera.far = 40; sol.shadow.radius = 3.5; sol.shadow.bias = -.0006;
    scene.add(sol);
    const ouro = new T.PointLight(0xffc46a, 18, 30); ouro.position.set(5, 6, -3); scene.add(ouro);
    // reflexos: um "estúdio" pequeno (fundo escuro e três janelas de luz) vira o mapa de ambiente; é o que faz a resina brilhar nas arestas
    const pm = new T.PMREMGenerator(renderer), est = new T.Scene();
    est.add(new T.Mesh(new T.SphereGeometry(10, 16, 8), new T.MeshBasicMaterial({ color: 0x140c10, side: T.BackSide })));
    [[new T.Color(7, 6.6, 6), 0, 8, 2, 9, 5], [new T.Color(5, 3.6, 2.2), 7, 3, -4, 4, 6], [new T.Color(2.4, 3, 4.4), -7, 2, -3, 3, 7]].forEach(([c, x, y, z, w, h]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); });
    scene.environment = pm.fromScene(est, 0.035).texture; pm.dispose();
    // mesa: tampo e borda de madeira (textura CC0 do Poly Haven); sem a imagem, fica a cor lisa
    const mad = new T.TextureLoader().load('../dados/mesa.webp', () => { if (!caixa.hidden && !rolando) render(); }); mad.wrapS = mad.wrapT = T.RepeatWrapping; mad.colorSpace = T.SRGBColorSpace; mad.anisotropy = 4;
    const tampoM = new T.MeshStandardMaterial({ map: mad, color: 0xa06f54, roughness: .62, metalness: 0, envMapIntensity: .07 }), bordaM = new T.MeshStandardMaterial({ map: mad, color: 0x6a4238, roughness: .4, envMapIntensity: .25 }), friso = new T.MeshStandardMaterial({ color: 0xd9a84e, roughness: .3, metalness: .9 });
    const chao = new T.Mesh(new T.PlaneGeometry(1, 1), tampoM); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    const borda = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), bordaM), f = new T.Mesh(new T.BoxGeometry(1, 1, 1), friso); m.castShadow = m.receiveShadow = true; scene.add(m, f); return [m, f]; });
    // sombra de contato, bem embaixo de cada dado
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'), sg = sx.createRadialGradient(32, 32, 4, 32, 32, 31); sg.addColorStop(0, '#000d'); sg.addColorStop(.55, '#0007'); sg.addColorStop(1, '#0000'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
    const contato = { geo: new T.PlaneGeometry(1, 1), tex: new T.CanvasTexture(sc) };
    R = { contato, renderer, scene, camera, sol, chao, borda, dados: [], modelos: {}, vista: null };
    arena(1); vista();
    addEventListener('resize', () => { if (!caixa.hidden) { tamanho(); render(); } });
  }
  // tamanho da mesa para n dados, na proporção da janela; a borda que se vê é a parede em que os dados batem
  function arena(n) {
    const m = $d('#ddMesa'), as = Math.max(.6, Math.min(2.6, (m.clientWidth || 340) / (m.clientHeight || 320))) * .84, A = 13.5 + n * 3.7, X = Math.sqrt(A * as), Z = X / as;
    R.X = X; R.Z = Z; R.chao.scale.set(X * 2 + 1.4, Z * 2 + 1.4, 1); const p = R.chao.geometry.attributes.uv; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([u, v], i) => p.setXY(i, u * X / 5, v * Z / 5)); p.needsUpdate = true;
    const e = .55, h = 1.05; R.borda.forEach(([m, f], i) => { const lado = i < 2 ? 1 : 0, s = i % 2 ? 1 : -1; m.scale.set(lado ? e : X * 2 + e * 2, h, lado ? Z * 2 : e); m.position.set(lado ? s * (X + e / 2) : 0, h / 2, lado ? 0 : s * (Z + e / 2));
      f.scale.set(lado ? .07 : X * 2 + .14, .05, lado ? Z * 2 + .14 : .07); f.position.set(lado ? s * (X + .1) : 0, h + .01, lado ? 0 : s * (Z + .1)); });
    const c = R.sol.shadow.camera, k = Math.max(X, Z) + 3; Object.assign(c, { left: -k, right: k, top: k, bottom: -k }); c.updateProjectionMatrix();
  }
  // câmera de quem está sentado à mesa: olha para o centro c e recua até caber a área (hx × hz)
  const DIR = [0, .9, .44];
  function mira(cx, cz, hx, hz, h) {
    const c = R.camera, d = Math.hypot(...DIR), v = new T.Vector3(); c.near = .1; let a = 3, b = 90;
    const cabe = k => { c.position.set(cx + DIR[0] * k / d, DIR[1] * k / d, cz + DIR[2] * k / d); c.lookAt(cx, 0, cz); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, h]) { v.set(cx + sx * hx, y, cz + sz * hz).project(c); if (Math.abs(v.x) > .985 || Math.abs(v.y) > .985 || v.z > 1) return false; } return true; };
    c.updateProjectionMatrix(); for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cabe(m)) b = m; else a = m; } cabe(b); return [cx, cz, b];
  }
  const poe = v => { const d = Math.hypot(...DIR); R.camera.position.set(v[0] + DIR[0] * v[2] / d, DIR[1] * v[2] / d, v[1] + DIR[2] * v[2] / d); R.camera.lookAt(v[0], 0, v[1]); };
  const toda = () => mira(0, 0, R.X + .5, R.Z + .5, .6);
  // de perto dos dados que pararam (sem sair da mesa)
  function perto() { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; R.dados.forEach(({ g }) => { a = Math.min(a, g.position.x); b = Math.max(b, g.position.x); c = Math.min(c, g.position.z); d = Math.max(d, g.position.z); });
    const T1 = toda(), hx = Math.max(2.1, (b - a) / 2 + 1.7), hz = Math.max(2.1, (d - c) / 2 + 1.7), lim = (v, L) => L > 0 ? Math.max(-L, Math.min(L, v)) : 0;
    const P = mira(lim((a + b) / 2, R.X + .5 - hx), lim((c + d) / 2, R.Z - .2 - hz), hx, hz, 1.6); return P[2] < T1[2] ? P : T1; }
  function vista() { R.vista = R.dados.length ? perto() : R.amostra ? mira(0, 0, 2.3, 2.1, 1.8) : toda(); poe(R.vista); }
  function tamanho() {
    const m = $d('#ddMesa'), w = m.clientWidth, h = m.clientHeight; if (!w || !h) return;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix(); if (!rolando) vista();
  }
  const render = () => { if (!R) return; const l = R.dados.map(d => d.g); if (R.amostra) l.push(R.amostra);
    for (const g of l) { const s = g.userData.contato, y = g.position.y - g.userData.m.raio, e = g.userData.m.sol.raio * (2.1 + y * .5); s.position.set(g.position.x, .012, g.position.z); s.scale.set(e, e, 1); s.material.opacity = .8 * Math.exp(-Math.max(0, y) * 1.3); if (s.parent !== R.scene) R.scene.add(s); }
    R.renderer.render(R.scene, R.camera); };
  const tira = g => { R.scene.remove(g); R.scene.remove(g.userData.contato); };

  /* ---------- geometrias e faces ---------- */
  // agrupa os triângulos de um poliedro em faces (mesma normal): normal, centro, vértices e uma direção "para cima" do número
  function facesDe(geo) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, faces = [];
    for (let i = 0; i < p.count; i += 3) {
      const a = new T.Vector3().fromBufferAttribute(p, i), b = new T.Vector3().fromBufferAttribute(p, i + 1), c = new T.Vector3().fromBufferAttribute(p, i + 2);
      const n = new T.Vector3().subVectors(c, b).cross(new T.Vector3().subVectors(a, b)).normalize();
      let f = faces.find(x => x.n.dot(n) > 0.999);
      if (!f) { f = { n, vs: [] }; faces.push(f); }
      for (const v of [a, b, c]) if (!f.vs.some(w => w.distanceTo(v) < 1e-4)) f.vs.push(v);
    }
    faces.forEach(f => { f.c = f.vs.reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(f.vs.length); if (f.n.dot(f.c) < 0) f.n.negate(); f.up = new T.Vector3().subVectors(f.vs[0], f.c).normalize(); f.d = f.c.dot(f.n); });
    return { geo: g, faces };
  }
  // d10: trapezoedro pentagonal (10 faces em forma de pipa), montado à mão
  function d10() {
    const h = 1.15, a = 0.12, r = 1.0, topo = new T.Vector3(0, h, 0), base = new T.Vector3(0, -h, 0), anel = [];
    for (let i = 0; i < 10; i++) { const ang = i * Math.PI / 5; anel.push(new T.Vector3(Math.cos(ang) * r, i % 2 ? -a : a, Math.sin(ang) * r)); }
    const pos = [], faces = [];
    const tri = (x, y, z) => pos.push(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z);
    for (let k = 0; k < 5; k++) {
      const u0 = anel[2 * k], dn = anel[2 * k + 1], u1 = anel[(2 * k + 2) % 10];
      tri(topo, u1, dn); tri(topo, dn, u0); // pipa de cima: ponta no topo
      faces.push({ vs: [topo, u0, dn, u1], tip: topo });
      const d0 = anel[2 * k + 1], up = anel[(2 * k + 2) % 10], d1 = anel[(2 * k + 3) % 10];
      tri(base, d0, up); tri(base, up, d1); // pipa de baixo: ponta embaixo
      faces.push({ vs: [base, d0, up, d1], tip: base });
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    faces.forEach(f => {
      f.c = f.vs.reduce((s, v) => s.clone().add(v), new T.Vector3()).divideScalar(4);
      const n1 = new T.Vector3().subVectors(f.vs[1], f.vs[0]).cross(new T.Vector3().subVectors(f.vs[3], f.vs[0]));
      f.n = n1.dot(f.c) < 0 ? n1.negate().normalize() : n1.normalize();
      // o número aponta para a ponta da pipa, centrado um pouco abaixo dela
      f.up = new T.Vector3().subVectors(f.tip, f.c).projectOnPlane(f.n).normalize();
      f.c = f.c.clone().lerp(f.vs[2], 0.12);
      f.d = f.c.dot(f.n);
    });
    return { geo, faces };
  }
  function modelo(tipo) {
    if (R.modelos[tipo]) return R.modelos[tipo];
    let m;
    if (tipo === 'd4') m = facesDe(new T.TetrahedronGeometry(1.25));
    else if (tipo === 'd6' || tipo === 'd3') { m = facesDe(new T.BoxGeometry(1.45, 1.45, 1.45)); m.faces.forEach(f => { f.up = new T.Vector3().addVectors(f.vs[0], f.vs[1]).multiplyScalar(.5).sub(f.c); if (f.up.length() < .1) f.up = new T.Vector3().addVectors(f.vs[0], f.vs[2]).multiplyScalar(.5).sub(f.c); f.up.normalize(); }); }
    else if (tipo === 'd8') m = facesDe(new T.OctahedronGeometry(1.15));
    else if (tipo === 'd12') m = facesDe(new T.DodecahedronGeometry(1.15));
    else if (tipo === 'd20') m = facesDe(new T.IcosahedronGeometry(1.2));
    else m = d10();
    m.geo.computeVertexNormals(); solido(m);
    // rótulos de cada face
    const n = m.faces.length;
    // como nos dados de verdade, faces opostas somam sempre o mesmo (d6: 7, d20: 21, d10: 9); no d4 vale a ponta oposta à face
    const par = m.faces.map(f => m.faces.findIndex(g => g.n.dot(f.n) < -.99)), rot = Array(n).fill(0); let k = 1;
    m.faces.forEach((_, i) => { if (rot[i]) return; if (par[i] < 0) { rot[i] = i + 1; return; } const a = k % 2 ? k : n + 1 - k; rot[i] = a; rot[par[i]] = n + 1 - a; k++; });
    m.rot = tipo === 'd3' ? rot.map(v => v > 3 ? 7 - v : v) : tipo === 'd10' ? rot.map(v => String(v - 1)) : rot;
    m.raio = Math.min(...m.faces.map(f => f.d));
    m.lado = tipo === 'd4' ? 0.62 : tipo === 'd6' || tipo === 'd3' ? 0.9 : tipo === 'd8' ? 0.62 : tipo === 'd12' ? 0.62 : tipo === 'd20' ? 0.48 : 0.55;
    return R.modelos[tipo] = m;
  }
  // o mesmo poliedro para a física: vértices, faces em ordem e as rotações que levam o dado nele mesmo
  function solido(m) {
    const V = [], id = v => { let i = V.findIndex(w => w.distanceTo(v) < 1e-3); if (i < 0) { V.push(v.clone()); i = V.length - 1; } return i; };
    const F = m.faces.map(f => { const c = f.vs.reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(f.vs.length), u = f.vs[0].clone().sub(c).normalize(), w = f.n.clone().cross(u), g = v => Math.atan2(v.clone().sub(c).dot(w), v.clone().sub(c).dot(u));
      return { n: f.n.toArray(), d: f.vs[0].dot(f.n), v: f.vs.slice().sort((a, b) => g(a) - g(b)).map(id) }; });
    m.V = V; m.F = F; m.sol = FisicaDados.solido(V.map(v => v.toArray()), F);
  }
  // rotações do dado que põem a face a no lugar da face b (uma para cada jeito de encaixar)
  function simetrias(m, a, b) {
    const base = (f, i) => { const n = m.faces[f].n, u = m.V[m.F[f].v[i]].clone().projectOnPlane(n).normalize(); return new T.Matrix4().makeBasis(u, n.clone().cross(u), n.clone()); }, out = [], A = base(a, 0).invert();
    for (let i = 0; i < m.F[b].v.length; i++) { const M = base(b, i).multiply(A); if (m.V.every(v => { const w = v.clone().applyMatrix4(M); return m.V.some(x => x.distanceTo(w) < 5e-3); })) out.push(new T.Quaternion().setFromRotationMatrix(M)); }
    return out;
  }
  const texCache = {};
  // número gravado: cor do metal do estilo (ouro, cobre ou prata), contorno escuro e um brilho em cima
  function textura(txt, metal) {
    const k = String(txt), ch = k + '|' + metal; if (texCache[ch]) return texCache[ch];
    const [c0, c1, c2, borda] = NUM[metal] || NUM.ouro;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = `400 ${k.length > 2 ? 52 : k.length > 1 ? 64 : 80}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = borda; x.strokeText(k, 64, 68);
    const gr = x.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
    x.fillStyle = gr; x.fillText(k, 64, 68);
    if (k === '6' || k === '9') { x.fillStyle = borda; x.fillRect(40, 102, 48, 10); x.fillStyle = gr; x.fillRect(42, 104, 44, 6); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return texCache[ch] = t;
  }
  // o que fica preso dentro da resina, desenhado numa faixa 512×256 que envolve o núcleo (repete nas bordas para não ter emenda)
  const rnd = (a, b) => a + Math.random() * (b - a);
  function nucleoTex(nome) {
    if (texCache['n|' + nome]) return texCache['n|' + nome];
    const E = ESTILOS[nome], W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const embrulha = f => { for (const dx of [-W, 0, W]) { x.save(); x.translate(dx, 0); f(); x.restore(); } };
    const mancha = (cor, cx, cy, r, a) => embrulha(() => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, cor); g.addColorStop(1, cor + '00');
      x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.globalAlpha = 1; });
    const curva = (cor, larg, a, blur) => { const p = [rnd(0, W), rnd(0, H)], q = [p[0] + rnd(-220, 220), p[1] + rnd(-120, 120)];
      embrulha(() => { x.globalAlpha = a; x.strokeStyle = cor; x.lineWidth = larg; x.lineCap = 'round'; x.shadowColor = cor; x.shadowBlur = blur;
        x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(p[0] + rnd(-160, 160), p[1] + rnd(-90, 90), q[0] + rnd(-160, 160), q[1] + rnd(-90, 90), q[0], q[1]); x.stroke();
        x.shadowBlur = 0; x.globalAlpha = 1; }); };
    if (E.nucleo === 'veu') {
      const [a, b, cc, d] = E.cores;
      for (let i = 0; i < 16; i++) mancha(i % 3 ? a : cc, rnd(0, W), rnd(0, H), rnd(50, 130), rnd(.55, .95));
      for (let i = 0; i < 7; i++) mancha(b, rnd(0, W), rnd(0, H), rnd(40, 100), rnd(.6, .9));
      if (d) for (let i = 0; i < 3; i++) mancha(d, rnd(0, W), rnd(H * .55, H), rnd(60, 110), .85);
      for (let i = 0; i < 12; i++) curva(i % 2 ? a : b, rnd(8, 22), rnd(.35, .7), 14);
      if (E.fios) for (let i = 0; i < 46; i++) curva(E.fios, rnd(.8, 2.2), rnd(.45, .85), 2);
      if (E.pontos) for (let i = 0; i < 34; i++) { const r = rnd(1.5, 6); embrulha(() => { x.fillStyle = E.pontos; x.globalAlpha = rnd(.7, 1); x.beginPath(); x.arc(rnd(0, W), rnd(0, H), r, 0, 7); x.fill(); x.globalAlpha = 1; }); }
    } else if (E.nucleo === 'nebulosa') {
      E.cores.forEach((cor, k) => { for (let i = 0; i < 6; i++) mancha(cor, rnd(0, W), rnd(H * .15, H * .85), rnd(50, 120), rnd(.35, .7) - k * .05); });
      for (let i = 0; i < 160; i++) { const r = Math.random() < .1 ? rnd(1.6, 2.6) : rnd(.5, 1.3), px = rnd(0, W), py = rnd(0, H);
        embrulha(() => { x.fillStyle = '#fff'; x.shadowColor = '#bfe8ff'; x.shadowBlur = r * 4; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.shadowBlur = 0; }); }
    } else {
      // folha metalizada: lascas irregulares; "holo" troca de cor ao longo de cada lasca, como as folhas furta-cor
      if (E.cores) for (let i = 0; i < 10; i++) mancha(E.cores[i % 2], rnd(0, W), rnd(0, H), rnd(60, 120), .5);
      for (let i = 0; i < 190; i++) {
        const cx = rnd(0, W), cy = rnd(10, H - 10), r = rnd(5, 26), n = 3 + (Math.random() * 3 | 0), a0 = rnd(0, 7), pts = [];
        for (let k = 0; k < n; k++) { const an = a0 + k * 6.283 / n + rnd(-.4, .4), rr = r * rnd(.45, 1.15); pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .8]); }
        let fill;
        if (E.folha === 'holo') { const h = rnd(0, 360), g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
          g.addColorStop(0, `hsl(${h},95%,72%)`); g.addColorStop(.5, `hsl(${(h + 70) % 360},95%,80%)`); g.addColorStop(1, `hsl(${(h + 150) % 360},95%,68%)`); fill = g; }
        else fill = E.folha[i % E.folha.length];
        embrulha(() => { x.globalAlpha = rnd(.55, .95); x.fillStyle = fill; x.beginPath(); pts.forEach(([px, py], k) => k ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath(); x.fill();
          x.globalAlpha = .9; x.strokeStyle = '#ffffffaa'; x.lineWidth = .7; x.stroke(); x.globalAlpha = 1; });
      }
      for (let i = 0; i < 26; i++) curva(E.folha === 'holo' ? '#ffffff' : E.folha[0], rnd(.6, 1.4), .7, 3);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4;
    return texCache['n|' + nome] = t;
  }
  // núcleo: uma nuvem arredondada no meio do dado (cabe dentro da esfera inscrita), assim as bordas ficam de vidro limpo e a
  // inclusão parece estar lá dentro, com profundidade, como nos dados de resina
  const nucleos = {};
  function nucleoGeo(tipo, m) {
    if (nucleos[tipo]) return nucleos[tipo];
    const g = new T.IcosahedronGeometry(m.raio * (tipo === 'd4' ? 1.05 : 0.93), 3), p = g.attributes.position, v = new T.Vector3();
    // deforma um pouco (sem ser bola perfeita) e corta o que passaria das faces
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.07 * Math.sin(v.x * 4.1 + v.y * 2.3) * Math.cos(v.z * 3.7 - v.y * 1.9);
      v.multiplyScalar(k); for (const f of m.faces) { const d = v.dot(f.n); if (d > f.d * 0.9) v.addScaledVector(f.n, f.d * 0.9 - d); } p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
    return nucleos[tipo] = g;
  }
  function criaDado(tipo, rotTipo) {
    const m = modelo(tipo === 'd10x' ? 'd10' : tipo), rot = rotTipo === 'd10x' ? m.rot.map(v => v + '0') : m.rot;
    const nome = nomeEstilo(), E = ESTILOS[nome], folha = E.nucleo === 'folha';
    const g = new T.Group();
    // dentro: as inclusões (um pouco de luz própria, para aparecerem através da resina)
    const tex = nucleoTex(nome);
    const nucleo = new T.Mesh(nucleoGeo(tipo === 'd10x' ? 'd10' : tipo, m), new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex,
      emissiveIntensity: folha ? 0.34 : 0.2, transparent: true, roughness: folha ? 0.25 : 0.5, metalness: folha ? 0.5 : 0, iridescence: folha ? 1 : 0, iridescenceIOR: 1.8 }));
    nucleo.renderOrder = 1; g.add(nucleo);
    // fora: a casca de resina, translúcida, com verniz e reflexos
    const cor = new T.Color(E.casca); if (rotTipo === 'd10x') cor.multiplyScalar(0.78);
    const corpo = new T.Mesh(m.geo, new T.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: E.op, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
      iridescence: E.iri || 0, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 620], specularIntensity: 1, envMapIntensity: 1.6, flatShading: true, depthWrite: false }));
    corpo.castShadow = true; corpo.renderOrder = 2; g.add(corpo);
    // d4: cada face mostra três números, um por ponta; o da ponta de cima é o resultado
    const nums = tipo === 'd4' ? m.faces.flatMap(f => f.vs.map(v => ({ n: f.n, c: f.c.clone().lerp(v, .47), up: v.clone().sub(f.c), t: 1 + m.F.findIndex(g => !g.v.some(i => m.V[i].distanceTo(v) < 1e-3)) })))
      : m.faces.map((f, i) => ({ n: f.n, c: f.c, up: f.up, t: rot[i] }));
    nums.forEach(f => {
      const s = m.lado * (tipo === 'd6' || tipo === 'd3' ? 1.05 : 1.38);
      const plano = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: textura(f.t, E.num), transparent: true, roughness: 0.3, metalness: 0.75, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
      plano.position.copy(f.c).addScaledVector(f.n, 0.004); plano.renderOrder = 3;
      // orienta o plano: normal da face e o "para cima" do número
      const z = f.n.clone(), y = f.up.clone().projectOnPlane(z).normalize(), x = new T.Vector3().crossVectors(y, z);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      g.add(plano);
    });
    const contato = new T.Mesh(R.contato.geo, new T.MeshBasicMaterial({ map: R.contato.tex, transparent: true, depthWrite: false })); contato.rotation.x = -Math.PI / 2; contato.renderOrder = -1;
    g.userData = { m, rot, contato };
    return g;
  }
  // troca o estilo dos dados que estão na mesa (mesma posição e mesma face para cima)
  function reestiliza() {
    if (!R) return;
    R.estilo = nomeEstilo();
    if (!R.dados.length) { vitrine(); render(); return; }
    R.dados.forEach(d => { const g = criaDado(d.vis, d.vis); g.position.copy(d.g.position); g.quaternion.copy(d.g.quaternion); tira(d.g); R.scene.add(g); d.g = g; });
    render();
  }
  // mesa vazia: um d20 de amostra no meio, com o 20 para cima, para ver o estilo
  function vitrine() {
    R.estilo = nomeEstilo();
    if (R.amostra) tira(R.amostra);
    const g = criaDado('d20', 'd20'), m = g.userData.m;
    g.quaternion.copy(qFinal(m, m.rot.indexOf(20))); g.position.set(0, m.raio, 0);
    R.scene.add(g); R.amostra = g; arena(1); tamanho();
  }

  /* ---------- rolar ---------- */
  function qFinal(m, fi) {
    const up = new T.Vector3(0, 1, 0), f = m.faces[fi];
    const q = new T.Quaternion().setFromUnitVectors(f.n, up);
    // gira em volta do eixo vertical para o número ficar de pé para a câmera (que olha de -z para +z na tela), com um leve desvio
    const u = f.up.clone().applyQuaternion(q); u.y = 0; u.normalize();
    // girar θ em volta de +Y soma θ ao ângulo atan2(x, z); o alvo (0,0,-1) tem ângulo π
    const ang = Math.PI - Math.atan2(u.x, u.z);
    return new T.Quaternion().setFromAxisAngle(up, ang + (sorte(31) - 15) * Math.PI / 180).multiply(q);
  }
  async function rolar() {
    if (rolando) return;
    rolando = true; const somP = Som.prepara(); await carregar(); prepara();
    desenhaPool(); $d('#ddDica').hidden = true;
    const res0 = $d('#ddRes'); res0.classList.add('vazio'); res0.innerHTML = '<small>Rolando…</small>';
    R.dados.forEach(d => tira(d.g)); R.dados = [];
    if (R.amostra) { tira(R.amostra); R.amostra = null; }
    R.estilo = nomeEstilo();
    // cada dado: tipo, valor sorteado e face
    const lista = [];
    TIPOS.forEach(t => { for (let k = 0; k < (pool[t] || 0); k++) {
      if (t === 'd100') { const dez = sorte(10), uni = sorte(10), r10 = v => modelo('d10').rot.indexOf(String(v)); lista.push({ t, vis: 'd10x', fi: r10(dez), val: dez * 10 }, { t, vis: 'd10', fi: r10(uni), val: uni, par: true }); }
      else if (t === 'd10') { const v = sorte(10); lista.push({ t, vis: 'd10', fi: modelo('d10').rot.indexOf(String(v)), val: v === 0 ? 10 : v }); }
      else if (t === 'd3') { const v = sorte(3); const m = modelo('d3').rot; lista.push({ t, vis: 'd3', fi: sorte(2) ? m.indexOf(v + 1) : m.lastIndexOf(v + 1), val: v + 1 }); }
      else { const n = +t.slice(1), v = sorte(n); lista.push({ t, vis: t, fi: modelo(t).rot.indexOf(v + 1), val: v + 1 }); }
    } });
    arena(lista.length); R.vista = toda(); poe(R.vista); render();
    // os dados chacoalham na mão enquanto o lance é calculado (em fatias curtas, para a tela não travar)
    const relogio = await Promise.race([somP, new Promise(ok => setTimeout(ok, 700))]) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .55 : .3;
    if (relogio) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05, v: lista.length > 1 ? 1 : 1.12 });
    const g = FisicaDados.passos({ dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, sorte: () => sorte(4294967295) / 4294967296 });
    let r = g.next(); while (!r.done) { const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); }
    const L = r.value || parados(lista), falta = maos * 1000 - (performance.now() - ini); if (relogio && falta > 0) await new Promise(ok => setTimeout(ok, falta));
    const up = new T.Vector3(0, 1, 0), v = new T.Vector3();
    lista.forEach((d, i) => {
      d.g = criaDado(d.vis, d.vis); const m = d.g.userData.m, q = L.q[i], n = (L.n - 1) * 7, fq = new T.Quaternion(q[n + 3], q[n + 4], q[n + 5], q[n + 6]);
      // face que a física deixou valendo e, das rotações que põem nela o número sorteado, a que o deixa mais de pé para quem olha
      const s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2; m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
      let bom = -9; for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; d.sim = k; } }
      d.q = q; R.scene.add(d.g); R.dados.push(d);
    });
    const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt;
    const quadro = t => {
      const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
      for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f);
        qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); }
      ordena();
    };
    // imagem e som no mesmo relógio (o som sai um pouco depois de pedido: a imagem espera por ele)
    const rel = Som.ligado() ? Som.relogio() : null; if (rel) Som.lance(L, lista, rel.agora + .05);
    const t0 = performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
    await new Promise(fim => { const passo = () => { const t = (performance.now() - t0) / 1000; quadro(t); render(); if (t >= tFim || caixa.hidden) { quadro(tFim); fim(); } else requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
    mostra(lista); aproxima();
  }
  // sem lance possível (nunca visto nos testes): dados já parados em fila
  function parados(l) { const n = Math.ceil(Math.sqrt(l.length)); return { n: 2, dt: .05, batidas: [], q: l.map((d, i) => { const m = modelo(d.vis === 'd10x' ? 'd10' : d.vis), f = m.faces[0].n.clone(), q = new T.Quaternion().setFromUnitVectors(f, new T.Vector3(0, d.vis === 'd4' ? -1 : 1, 0)), a = [(i % n - (n - 1) / 2) * 2.6, m.raio, (Math.floor(i / n) - (n - 1) / 2) * 2.6, q.x, q.y, q.z, q.w]; return Float32Array.from([...a, ...a]); }) }; }
  // de trás para a frente: um dado translúcido não deixa ver os números do que está atrás por cima dele
  function ordena() { const c = R.camera.position; R.dados.slice().sort((a, b) => b.g.position.distanceToSquared(c) - a.g.position.distanceToSquared(c)).forEach((d, k) => d.g.children.forEach((m, i) => { m.renderOrder = k * 4 + (i < 2 ? i + 1 : 3); })); }
  function aproxima() {
    const a = R.vista.slice(), b = perto(), t0 = performance.now(), D = window.Config && Config.calmo() ? 1 : 520; R.vista = b;
    const passo = () => { if (rolando || caixa.hidden || R.vista !== b) return; const t = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - t, 3); poe(a.map((x, i) => x + (b[i] - x) * e)); ordena(); render(); if (t < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo);
  }
  // regra do dono (0.23.0.1): no d20, 20 natural vale 25 e 1 natural vale −5; o número da face de cima também muda
  let regra20 = true; const conta = d => regra20 && d.t === 'd20' ? (d.val === 20 ? 25 : d.val === 1 ? -5 : d.val) : d.val;
  function mostra(lista) {
    for (const d of R.dados) if (conta(d) !== d.val) { const f = d.g.children[2 + d.fi]; f.material.map = textura(String(conta(d)).replace('-', '−'), ESTILOS[R.estilo].num); f.material.needsUpdate = true; d.face = f; }
    // resultado
    const grupos = {}; R.dados.forEach(d => { (grupos[d.t] = grupos[d.t] || []).push(d); });
    const valores = []; let soma = 0;
    TIPOS.forEach(t => { const g = grupos[t]; if (!g) return;
      if (t === 'd100') for (let i = 0; i < g.length; i += 2) { let v = g[i].val + g[i + 1].val; if (v === 0) v = 100; valores.push([t, v]); soma += v; }
      else g.forEach(d => { valores.push([t, d.val]); soma += conta(d); }); });
    const total = soma + mod, so20 = valores.length === 1 && valores[0][0] === 'd20';
    const txt = valores.map(([t, v]) => t === 'd20' && v === 20 ? 'd20 25 (20 natural)' : t === 'd20' && v === 1 ? 'd20 −5 (1 natural)' : `${t} ${v}`).join(' · ') + (mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : '');
    const res = $d('#ddRes');
    res.innerHTML = `${rotulo ? `<span class="dd-rot">${esc(rotulo)}</span>` : ''}<b class="dd-total">${total}</b><small>${esc(txt)}</small>${so20 && valores[0][1] === 20 ? '<em class="dd-crit">Acerto crítico!</em>' : so20 && valores[0][1] === 1 ? '<em class="dd-falha">Falha crítica</em>' : ''}${depois ? `<button class="btn o dd-depois" data-dd="depois">${esc(depois.botao || 'Rolar de novo')}</button>` : ''}`;
    res.classList.remove('vazio');
    if (res.animate && !(window.Config && Config.calmo())) res.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    hist.unshift({ total, txt: (rotulo ? rotulo + ': ' : '') + txt }); hist = hist.slice(0, 8); desenhaHist();
    // o modo sessão guarda as rolagens da sessão
    dispatchEvent(new CustomEvent('ficha:rolagem', { detail: { rotulo, total, txt, crit: so20 && valores[0][1] === 20, falha: so20 && valores[0][1] === 1 } }));
    rolando = false; desenhaPool();
  }
  /* conferência (testes): o rótulo da face que ficou para cima em cada dado */
  const conferir = () => R ? R.dados.map(d => { const m = d.g.userData.m; let melhor = -2, i = -1;
    const s = d.vis === 'd4' ? -1 : 1; m.faces.forEach((f, k) => { const y = s * f.n.clone().applyQuaternion(d.g.quaternion).y; if (y > melhor) { melhor = y; i = k; } });
    return { t: d.vis, val: d.val, topo: d.g.userData.rot[i], esperado: d.g.userData.rot[d.fi] }; }) : [];
  /* rolagem pronta (da ficha ou do modo sessão): pool {d20:1}, mod, rotulo e, opcional, depois = outra rolagem oferecida num botão
     (ex.: o dano depois do ataque) */
  async function rolarCom(o) {
    if (rolando) return;
    pool = Object.assign({}, o.pool); mod = o.mod | 0; rotulo = o.rotulo || ''; depois = o.depois || null;
    if (caixa.hidden) abrir();
    $d('#ddMod').value = mod; desenhaPool();
    await carregar(); rolar();
  }
  /* Dados sobre o mapa: trecho encaixado por mapa/build.py dentro de src/dados3d.js (usa o mesmo motor, resinas, sons e física).
     Tela transparente por cima do mapa e por baixo das barras; os dados entram por baixo, batem nas bordas da área livre e só deixam a sombra.
     Lance do alto (pedido do dono): grandes perto de quem olha, caem girando, quicam, levantam faíscas e tremem o mapa; efeitos em golpes().
     Só desenha durante o lance e uma vez ao parar. sorteia(n) = crypto; rola(lista [{l lados, val, fora}], area em pixels). */
  const Mesa = (() => {
    const MAX = 20, FIS = { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 2, 3: 1 }, tela = $d('#ddTela'); let pronta = null, vez = 0, some = 0, ult = null, guarda = null, ocupado = false, base = null, aneis = [], pontos = null; const mapa = document.querySelector('#tela');
    const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    function liga() {
      return pronta || (pronta = carregar().then(() => { prepara(); tela.id = 'dadosmesa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela); R.chao.visible = false; R.borda.forEach(b => b.forEach(m => { m.visible = false; }));
        R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); const s = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .42 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.scene.add(s); R.camera.near = 1; R.camera.far = 400; R.sol.position.multiplyScalar(7); R.sol.shadow.camera.near = 20; R.sol.shadow.camera.far = 180; faz(); aquece(); }).catch(e => { pronta = null; throw e; }));
    }
    // um dado escondido segura os programas da placa de vídeo prontos: o primeiro lance não engasga
    function aquece() { if (guarda) limpaDado(guarda); R.estilo = nomeEstilo(); arruma({ x: 0, y: 0, w: innerWidth, h: innerHeight }, 1); guarda = dado('d20'); R.dados = [{ g: guarda }]; guarda.position.set(0, 1, 0); tela.style.opacity = 0; render(); R.dados = []; R.scene.remove(guarda.userData.contato); guarda.visible = false; render(); }
    function limpaDado(g) { tira(g); g.children.forEach((m, i) => { m.material.dispose(); if (i > 1 && m.geometry !== g.userData.m.geo) m.geometry.dispose(); }); g.userData.contato.material.dispose(); }
    // sobre o mapa, a resina precisa de um fundo próprio: a parte de trás do dado, escura e sem transparência
    function dado(vis) { const g = criaDado(vis, vis), c = new T.Color(ESTILOS[R.estilo].casca).multiplyScalar(.2), f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: c, side: T.BackSide })); g.add(f); R.scene.add(g);
      // número maior e com luz própria, miolo mais escuro: sobre o mapa o valor precisa ser lido de longe
      g.children.forEach((p, i) => { const m = p.material; if (!i) { m.color.setScalar(.5); m.emissiveIntensity *= .45; } else if (i > 1 && m.map) { p.scale.setScalar(vis === 'd20' ? 1.42 : vis === 'd4' ? 1.15 : 1.25); m.metalness = .35; m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .6; } }); return g; }
    function arruma(a, n) {
      const W = innerWidth, H = innerHeight, c = R.camera; let px = Math.max(26, Math.min(38, Math.min(W, H) / 13)); const mz = n > 12 ? 10 : 7.5, X = () => Math.max(3.6, Math.min(11, a.w / 2 / px)), Z = () => Math.max(3.6, Math.min(mz, a.h / 2 / px)), pede = (9 + 3.1 * n) * (1 + Math.max(0, n - 12) * .13); while (X() * Z() < pede && px > 13) px *= .96;
      R.X = X(); R.Z = Z(); R.renderer.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix();
      const D = H / (2 * px * Math.tan(Math.PI / 12)), x = (W / 2 - a.x - a.w / 2) / px, z = (H / 2 - a.y - a.h / 2) / px; c.position.set(x, D * .985, z + D * .17); c.lookAt(x, 0, z); base = c.position.clone();
      // altura e ponto de saída: fora da tela, por baixo, mais ou menos no meio do caminho até os olhos
      R.alto = D * .56; R.saida = z + .17 * R.alto + H / 2 / px * (1 - R.alto / D) + 2;
      const s = R.sol.shadow.camera, k = Math.max(R.X, R.Z) + 6; Object.assign(s, { left: -k, right: k, top: k, bottom: -k }); s.updateProjectionMatrix();
    }
    const lista3 = l => { const o = []; for (const d of l) { if (!FIS[d.l] || o.length + FIS[d.l] > MAX) continue; const rot = t => modelo(t).rot, v = d.val;
      if (d.l === 100) o.push({ t: 'd100', vis: 'd10x', fi: rot('d10').indexOf(String(Math.floor(v % 100 / 10))), val: v, fora: d.fora }, { t: 'd100', vis: 'd10', fi: rot('d10').indexOf(String(v % 10)), val: v, fora: d.fora });
      else o.push({ t: 'd' + d.l, vis: 'd' + d.l, fi: d.l === 10 ? rot('d10').indexOf(String(v % 10)) : rot('d' + d.l).indexOf(v), val: v, fora: d.fora }); } return o; };
    function limpa(ja) { clearTimeout(some); if (!R || !R.dados.length) return; const v = vez, fim = () => { if (v !== vez) return; R.dados.forEach(d => limpaDado(d.g)); R.dados = []; render(); }; tela.style.opacity = 0; if (ja) fim(); else setTimeout(fim, 420); }
    /* ---------- batidas que se veem ---------- */
    function faz() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 20, 64, 64, 63); g.addColorStop(0, '#fff0'); g.addColorStop(.62, '#fff2'); g.addColorStop(.86, '#ffff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(2, 2);
      for (let i = 0; i < 14; i++) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, color: 0xffd58a })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = -1; R.scene.add(m); aneis.push(m); }
      const f = document.createElement('canvas'); f.width = f.height = 32; const y = f.getContext('2d'), k = y.createRadialGradient(16, 16, 1, 16, 16, 15); k.addColorStop(0, '#fff'); k.addColorStop(.35, '#ffe2a0'); k.addColorStop(1, '#ff9a3000'); y.fillStyle = k; y.fillRect(0, 0, 32, 32);
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(14 * 9 * 3), 3)); pontos = new T.Points(b, new T.PointsMaterial({ map: new T.CanvasTexture(f), size: .55, transparent: true, depthWrite: false })); pontos.frustumCulled = false; pontos.visible = false; pontos.renderOrder = 200; R.scene.add(pontos);
    }
    // as 14 primeiras batidas fortes na mesa: lugar, hora e força
    const golpesDe = (L, lista) => L.batidas.filter(b => b.tipo === 'mesa' && b.f > 20).slice(0, 14).map((b, n) => { const k = Math.min(L.n - 1, Math.round(b.t / L.dt)) * 7, q = L.q[b.i]; return { t: b.t, x: q[k], z: q[k + 2], f: Math.min(1, b.f / 95), s: n * 1.7 }; });
    // tudo é conta do tempo t: serve igual para rever; devolve se ainda há algo se mexendo
    function golpes(G, t, cor = 0xffd58a, k = 1) {
      const p = pontos.geometry.attributes.position; let tx = 0, tz = 0, vivo = false; p.array.fill(-999);
      aneis.forEach((m, i) => { const g = G[i], d = g ? t - g.t : -1, D = .42 * k; m.visible = d >= 0 && d < D; if (d >= 0 && d < .7 * k) { vivo = true; for (let j = 0; j < 9; j++) { const a = g.s + j * .698, v = (5 + (j * 7 % 5) * 2.2) * g.f * k, e = d * 1.15; if (d < .6 * k) p.setXYZ(i * 9 + j, g.x + Math.cos(a) * (.7 + v * e), Math.max(.06, (9 + (j * 5 % 4) * 3) * g.f * e - 26 * e * e), g.z + Math.sin(a) * (.7 + v * e)); } }
        if (d >= 0 && d < .5) { const f = g.f * g.f * Math.exp(-d * 11); tx += f * Math.sin(d * 74 + g.s); tz += f * Math.cos(d * 66); }
        if (!m.visible) return; const e = 1 - Math.pow(1 - d / D, 3); m.position.set(g.x, .02 + i * .001, g.z); m.scale.setScalar(.7 + e * (1.3 + 2 * g.f) * k); m.material.opacity = (1 - d / D) * .85 * g.f; m.material.color.set(g.cor || cor); });
      p.needsUpdate = true; pontos.visible = vivo; tx = Math.max(-1, Math.min(1, tx)); tz = Math.max(-1, Math.min(1, tz)); R.camera.position.set(base.x + tx * .22, base.y, base.z + tz * .22); mapa.style.transform = Math.abs(tx) + Math.abs(tz) > .02 ? `translate3d(${(tx * 5).toFixed(1)}px,${(tz * 5).toFixed(1)}px,0)` : ''; return vivo;
    }
    const quieto = () => { semMarcas(); aneis.forEach(m => { m.visible = false; }); if (pontos) pontos.visible = false; mapa.style.transform = ''; if (base) R.camera.position.copy(base); };
    /* ---------- valor máximo e mínimo (pedido do dono): cada dado reage no fim do lance ----------
       bom: salta, dá uma volta no ar e cai sobre um sol dourado; ruim: treme, apaga e racha a mesa em carmim. reage(lados, valor) = 'bom' | 'ruim' | '' vem do mapa */
    let reage = (l, v) => v === l ? 'bom' : v === 1 ? 'ruim' : '', chao = null;
    function marcas() {
      if (chao) return chao; const S = 256, tela2 = f => { const c = document.createElement('canvas'); c.width = c.height = S; f(c.getContext('2d')); return new T.CanvasTexture(c); }, M = S / 2;
      const sol = tela2(x => { x.translate(M, M); const g = x.createRadialGradient(0, 0, 6, 0, 0, M); g.addColorStop(0, '#fff6d8f0'); g.addColorStop(.3, '#ffd45ad0'); g.addColorStop(.7, '#f0932a66'); g.addColorStop(1, '#c0581000'); x.fillStyle = g; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? M * .66 : M, w = i % 2 ? .045 : .075; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); x.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); x.fill(); } const h = x.createRadialGradient(0, 0, 4, 0, 0, M * .55); h.addColorStop(0, '#fff3c8c0'); h.addColorStop(1, '#ffc44a00'); x.fillStyle = h; x.beginPath(); x.arc(0, 0, M * .55, 0, 7); x.fill(); });
      const racha = tela2(x => { x.translate(M, M); const g = x.createRadialGradient(0, 0, 10, 0, 0, M); g.addColorStop(0, '#180206f0'); g.addColorStop(.45, '#2a040ab0'); g.addColorStop(1, '#2a040a00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, M, 0, 7); x.fill(); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
        const traco = (a, d0, d1, w) => { const p = [[Math.cos(a) * d0, Math.sin(a) * d0]]; for (let d = d0; d < d1; d += 12) { a += (r() - .5) * .55; const u = p[p.length - 1]; p.push([u[0] + Math.cos(a) * 12, u[1] + Math.sin(a) * 12]); if (w > 2.4 && r() < .3) traco(a + (r() < .5 ? .8 : -.8), Math.hypot(...p[p.length - 1]), Math.min(d1, d + 50), w * .5); } for (const [c, l] of [['#ff2a4a66', w * 3.2], ['#d0203c', w], ['#ffb0a0', w * .35]]) { x.strokeStyle = c; x.lineWidth = l; x.lineJoin = x.lineCap = 'round'; x.beginPath(); p.forEach((q, k) => x[k ? 'lineTo' : 'moveTo'](...q)); x.stroke(); } };
        for (let i = 0; i < 9; i++) traco(i * .698 + r() * .4, 20, M * (.62 + r() * .3), 4.2); });
      const geo = new T.PlaneGeometry(2, 2), faz1 = map => { const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }); return { mat, l: Array.from({ length: MAX }, () => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = -2; R.scene.add(m); return m; }) }; };
      return chao = { bom: faz1(sol), ruim: faz1(racha) };
    }
    const semMarcas = () => { if (chao) for (const k of ['bom', 'ruim']) chao[k].l.forEach(m => { m.visible = false; }); };
    function extremos(eu) {
      const L = R.dados.map(d => ({ d, r: d.fora ? '' : reage(+d.t.slice(1), d.val) })).filter(x => x.r); if (!L.length || calmo()) return; const C = marcas(), DUR = 1.9, t0 = performance.now(), q0 = L.map(x => x.d.g.quaternion.clone()), p0 = L.map(x => x.d.g.position.clone()), eixo = new T.Vector3(0, 1, 0), gira = new T.Quaternion();
      const G = L.slice(0, 7).flatMap(({ d, r }, n) => (r === 'bom' ? [.04, .62] : [.02, .2]).map((t, i) => ({ t, x: d.g.position.x, z: d.g.position.z, f: r === 'bom' ? .9 : .7, s: n * 2 + i, cor: r === 'bom' ? 0xffd45a : 0xd0203c }))); if (navigator.vibrate && Som.ligado()) navigator.vibrate(L.some(x => x.r === 'bom') ? [30, 50, 60] : 120);
      const luz = L.map(x => x.d.g.children.map(m => m.material.emissiveIntensity));
      const passo = () => {
        if (eu !== vez) return semMarcas(); const t = (performance.now() - t0) / 1000, fim = t >= DUR; golpes(G, t, 0xffd45a, 1.5);
        const n = { bom: 0, ruim: 0 }; L.forEach(({ d, r }, i) => { const g = d.g, m = C[r].l[n[r]++], raio = d.vis === 'd20' || d.vis === 'd12' ? 3.5 : 3; m.visible = !fim; m.position.set(p0[i].x, .012 + i * .0007, p0[i].z);
          if (r === 'bom') { const u = Math.min(1, t / .62), h = 4 * u * (1 - u); g.position.y = p0[i].y + 2.6 * h; g.quaternion.copy(q0[i]).premultiply(gira.setFromAxisAngle(eixo, Math.PI * 2 * (1 - (1 - u) ** 2))); m.rotation.z = t * .9 + i; m.scale.setScalar(raio * (.35 + .65 * (1 - Math.exp(-6 * t))) * (1 + .05 * Math.sin(t * 9))); }
          else { const a = .16 * Math.exp(-3.2 * t); g.position.set(p0[i].x + a * Math.sin(t * 61 + i), p0[i].y, p0[i].z + a * Math.cos(t * 53)); m.rotation.z = i * 1.3; m.scale.setScalar(raio * .92 * (1 - Math.exp(-13 * t))); }
          g.children.forEach((c, k) => { const b = luz[i][k]; if (b) c.material.emissiveIntensity = b * (fim ? 1 : r === 'bom' ? 1 + 1.1 * Math.exp(-2.2 * t) : 1 - .6 * Math.exp(-3 * t) * (.6 + .4 * Math.sin(t * 40))); }); if (fim) { g.position.copy(p0[i]); g.quaternion.copy(q0[i]); } });
        const some1 = 1 - Math.max(0, (t - DUR * .6) / (DUR * .4)); C.bom.mat.opacity = Math.min(1, t * 7) * some1; C.ruim.mat.opacity = Math.min(1, t * 9) * some1; ordena(); if (fim) quieto(); render(); if (!fim) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    async function lanca(lista, area, L) {
      const eu = ++vez; ocupado = true; clearTimeout(some); mapa.style.transform = ''; const somP = Som.prepara(); await liga(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== nomeEstilo()) aquece();
      arruma(area, lista.length); render(); tela.style.transition = 'none'; tela.style.opacity = 1; void tela.offsetWidth; tela.style.transition = '';
      const rel0 = await Promise.race([somP, new Promise(ok => setTimeout(ok, 500))]) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .45 : .25; if (rel0) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05 });
      if (!L) { const o = { dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, alto: R.alto, saida: R.saida, sorte: () => sorte(4294967295) / 4294967296 };
        // do alto; se a pilha não assentar, o lance rasteiro do aplicativo; só em último caso, parados
        for (const alto of [R.alto, 0]) { const g = FisicaDados.passos({ ...o, alto }); let r = g.next(); while (!r.done) { if (eu !== vez) return false; const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); } L = r.value; if (L) break; } L = L || parados(lista); }
      const falta = maos * 1000 - (performance.now() - ini); if (rel0 && falta > 0) await new Promise(ok => setTimeout(ok, falta)); if (eu !== vez) return false;
      const v = new T.Vector3();
      lista.forEach((d, i) => { const o = { ...d, g: dado(d.vis), q: L.q[i] }, m = o.g.userData.m, n = (L.n - 1) * 7, fq = new T.Quaternion(o.q[n + 3], o.q[n + 4], o.q[n + 5], o.q[n + 6]), s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2, bom = -9;
        m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
        for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; o.sim = k; } } R.dados.push(o); });
      const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt, quadro = t => { const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
        for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f); qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); } ordena(); };
      const rel = Som.ligado() ? Som.relogio() : null; if (rel && !calmo()) Som.lance(L, lista, rel.agora + .05);
      const G = calmo() ? [] : golpesDe(L, lista); let tremeu = false;
      const t0 = calmo() ? -1e9 : performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
      await new Promise(fim => { const passo = () => { if (eu !== vez) return fim(); const t = (performance.now() - t0) / 1000; quadro(Math.min(t, tFim)); if (t >= tFim) return fim(); golpes(G, t); if (!tremeu && G[0] && t >= G[0].t) { tremeu = true; if (navigator.vibrate && Som.ligado()) navigator.vibrate(18); } render(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
      if (eu !== vez) return false;
      // regra do dono: no d20, 20 natural mostra 25 e 1 natural mostra −5; o dado que não conta fica apagado
      for (const d of R.dados) { const n = conta(d);
        if (d.vis !== 'd4') d.g.children.forEach((p, i) => { if (i > 1 && p.material.map) { const vale = i === 2 + d.fi; p.material.opacity = vale ? 1 : .38; p.material.emissiveIntensity = vale ? 1 : .2; if (vale) p.scale.multiplyScalar(1.12); } }); if (n !== d.val) { const m = d.g.children[2 + d.fi].material; m.map = m.emissiveMap = textura(String(n).replace('-', '−'), ESTILOS[R.estilo].num); m.needsUpdate = true; }
        if (d.fora) d.g.children.forEach(m => { m.material.color.multiplyScalar(.3); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= .25; if (m.material.envMapIntensity) m.material.envMapIntensity *= .25; }); }
      quieto(); render(); extremos(eu); ult = { lista, L }; ocupado = false; some = setTimeout(() => limpa(), 3000); return true;
    }
    const rola = (l, area) => { const t = lista3(l); return t.length ? lanca(t, area) : Promise.resolve(true); };
    addEventListener('resize', () => limpa(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) Som.para(); });
    // para os testes: só a conta do lance, sem mostrar
    const prova = (n, a) => { arruma(a, n); return FisicaDados.simula({ dados: Array(n).fill({ sol: modelo('d6').sol }), x: R.X, z: R.Z, alto: R.alto, saida: R.saida }); };
    return { regra(v, f) { regra20 = v; reage = f; }, prova, MAX, FIS, liga, sorteia: n => sorte(n) + 1, conta: (l, v) => conta({ t: 'd' + l, val: v }), rola: async (l, a) => { await liga(); return rola(l, a); }, rever: a => ult ? lanca(ult.lista, a, ult.L) : Promise.resolve(false), limpa, para() { vez++; ocupado = false; Som.para(); quieto(); limpa(true); }, get ocupado() { return ocupado; }, naMesa: () => R ? R.dados.length : 0,
      estilos: () => [['auto', 'Carmesim', ESTILOS['Padrão']], ...Object.keys(ESTILOS).filter(k => k !== 'Padrão').map(k => [k, ESTILOS[k].nome, ESTILOS[k]])].map(([k, n, e]) => ({ k, n, fundo: amostra(e), on: (prefEstilo() === 'Padrão' ? 'auto' : prefEstilo()) === k })), estilo(k) { try { localStorage.setItem('ficha:dado', k); } catch (e) { /* sem espaço */ } },
      som(v) { if (v === undefined) return Som.ligado(); try { localStorage.setItem('ficha:som', v ? '1' : '0'); } catch (e) { /* sem espaço */ } if (v) Som.prepara().then(() => Som.toca('mesa', { g: .7 })); else Som.para(); } };
  })();
  window.Dados3D = { mesa: Mesa, abrir, fechar, conferir, rolarCom, som: { ligado: Som.ligado } };
})();
