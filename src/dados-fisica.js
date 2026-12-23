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
    const X = o.x, Z = o.z, N = o.dados.length, lado = sorte() < .5 ? -1 : 1, r = (a, b) => a + (b - a) * sorte(), T = 3;
    const alvo = [r(-.25, .25) * X, 0, r(-.45, .05) * Z], cols = Math.ceil(Math.sqrt(N));
    // saem juntos da mão, da borda de baixo para dentro da mesa
    const B = o.dados.map((d, i) => { const s = d.sol, c = i % cols, l = Math.floor(i / cols), e = 2.5;
      const p = [lado * X * .55 + (c - (cols - 1) / 2) * e + r(-.2, .2), 2.6 + l * 1.5 + r(0, .8), Z + 2.4 + l * e * .8 + r(0, .6)], k = r(.9, 1.15) * (N > 2 ? 4.2 + 1.12 * Z + l * .9 : 9.5 + 1.9 * Z) / Math.hypot(alvo[0] - p[0], alvo[2] - p[2]);
      const h = Math.hypot(sorte() - .5, sorte() - .5, sorte() - .5) || 1; let q = [r(-1, 1), r(-1, 1), r(-1, 1), r(-1, 1)]; const m = Math.hypot(...q) || 1; q = q.map(x => x / m);
      const ab = N > 2 ? .55 : 0, ax = alvo[0] + r(-ab, ab) * X; const v = [(ax - p[0]) * k * r(1 - ab * .5, 1), r(-4, 6), (alvo[2] - p[2]) * k * r(1 - ab * .8, 1)];
      // giro de quem é lançado para a frente, mais um tanto torto
      return { s, p, q, v, w: [v[2] / s.raio * r(.7, 1.3) + r(-7, 7), r(-9, 9), -v[0] / s.raio * r(.7, 1.3) + r(-7, 7)], m: new Float64Array(9), im: 1, ii: 1 / s.I, dentro: false, parado: 0, ub: -1, h }; });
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
        if (!b.dentro) { b.v[2] -= 110 * DT; if (Math.abs(b.p[0]) > X - 2) b.v[0] -= Math.sign(b.p[0]) * 110 * DT; }   // quem esbarrou na entrada ainda leva o embalo da mão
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
