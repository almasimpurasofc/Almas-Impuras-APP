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

/* Peles dos dados (0.30.0): material procedural de cada design, desenhado pela placa de vídeo no espaço do próprio dado (sem emenda entre as faces).
   Um dado por elemento e os especiais. Entram em ESTILOS (dados3d.js) com `pele`; as resinas antigas continuam com casca e núcleo.
   No GLSL: p = ponto do dado, b = distância até a aresta, t = tempo; sai C (cor), A (opacidade), G (luz própria), rug e met. Só anda enquanto a cena é desenhada. */
const DadosPele = (() => {
  'use strict';
  const LISTA = {
    'el:Fogo': { nome: 'Fogo', gr: 'el', num: 'fogo', fx: 'Fogo', runa: 'F', casca: '#3a1208', k: 1 },
    'el:Água': { nome: 'Água', gr: 'el', num: 'prata', fx: 'Água', runa: 'A', casca: '#0b4a9a', k: 2, verniz: 1 },
    'el:Terra': { nome: 'Terra', gr: 'el', num: 'ouro', fx: 'Terra', runa: 'T', casca: '#4a3620', k: 3 },
    'el:Ar': { nome: 'Ar', gr: 'el', num: 'azul', fx: 'Ar', runa: 'R', casca: '#bfe6ea', k: 4, verniz: .6 },
    'el:Eletricidade': { nome: 'Eletricidade', gr: 'el', num: 'raio', fx: 'Eletricidade', runa: 'E', casca: '#1c0e44', k: 5, verniz: 1 },
    'el:Luz': { nome: 'Luz', gr: 'el', num: 'sol', fx: 'Luz', runa: 'L', casca: '#f6e8c2', k: 6, verniz: 1 },
    'el:Trevas': { nome: 'Trevas', gr: 'el', num: 'lilas', fx: 'Trevas', runa: 'S', casca: '#12071f', k: 7, verniz: .5 },
    'el:Criação': { nome: 'Criação', gr: 'el', num: 'prata', fx: 'Criação', runa: 'C', casca: '#160f42', k: 8, verniz: 1 },
    osso: { nome: 'Osso', gr: 'es', num: 'tinta', fx: 'Almas', casca: '#cdbb93', k: 9 },
    ouro: { nome: 'Ouro velho', gr: 'es', num: 'tinta', fx: 'Festa', casca: '#b07c26', k: 10 },
    ferro: { nome: 'Ferro', gr: 'es', num: 'prata', fx: 'Clássica', casca: '#3c3e44', k: 11 },
    madeira: { nome: 'Madeira', gr: 'es', num: 'ouro', fx: 'Pétalas', casca: '#5c361a', k: 12, verniz: .5 },
    gelo: { nome: 'Gelo', gr: 'es', num: 'azul', fx: 'Gelo', casca: '#a8d8ee', k: 13, verniz: 1 },
    sangue: { nome: 'Sangue', gr: 'es', num: 'marfim', fx: 'Sangue', casca: '#5c0612', k: 14, verniz: 1 },
    ametista: { nome: 'Ametista', gr: 'es', num: 'ouro', fx: 'Arcana', casca: '#4a1a80', k: 15, verniz: 1 },
    pergaminho: { nome: 'Pergaminho', gr: 'es', num: 'vinho', fx: 'Arcana', casca: '#d9c08c', k: 16 }
  };
  const BASE = `
float h1(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+19.7),h1(p+47.3));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s/.9375;}
vec3 vo(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.,d=0.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec3 g=vec3(w,y,z),o=h3(i+g);vec3 r=g+o-f;float q=dot(r,r);if(q<a){b=a;a=q;d=o.x;}else if(q<b)b=q;}return vec3(sqrt(a),sqrt(b),d);}
vec3 L(vec3 c){return pow(c,vec3(2.2));}
`;
  // k = design; cen = perto do meio da face (onde fica o número), are = aresta
  const CORPO = { 1: `vec3 v=vo(p*2.1+vec3(3.));float l=1.-smoothstep(.01,.12,v.y-v.x),q=fb(p*1.7+vec3(0.,-t*.35,t*.12));
 C=mix(L(vec3(.07,.04,.035)),L(vec3(.24,.12,.08)),fb(p*6.));float r=l*(.55+.9*q)*(.8+.2*sin(t*1.7+v.z*6.));r*=mix(1.,.3,cen);
 G=mix(L(vec3(1.,.2,.02)),L(vec3(1.,.78,.25)),smoothstep(.3,1.05,r))*r*2.6+L(vec3(1.,.42,.08))*are*(.5+.7*q)*1.3+L(vec3(1.,.25,.04))*smoothstep(.55,.8,q)*.16;rug=.82;`,
    2: `vec3 w=p*1.5+vec3(fb(p*1.6+t*.18),fb(p*1.6+4.-t*.15),t*.12);vec3 v=vo(w*1.5);float ca=pow(1.-smoothstep(0.,.3,v.y-v.x),2.),q=fb(p*1.3-t*.1);
 C=mix(L(vec3(.01,.12,.36)),L(vec3(.06,.48,.82)),q);G=L(vec3(.45,.88,1.))*ca*mix(.85,.22,cen)+L(vec3(.02,.2,.5))*.35;float bo=smoothstep(.17,.13,vo(p*4.3+vec3(0.,-t*.4,0.)).x)*step(.62,vo(p*4.3+vec3(0.,-t*.4,0.)).z);G+=L(vec3(.7,.95,1.))*bo*.3;
 float es=are*(.55+.6*n3(p*7.+t*.3));C=mix(C,vec3(.85,.95,1.),es*.8);G+=vec3(.4,.6,.7)*es*.35;rug=.07;`,
    3: `float q=fb(p*2.2),e=fb(p*vec3(1.4,6.5,1.4)+q*1.5);C=mix(L(vec3(.2,.14,.09)),L(vec3(.44,.32,.21)),e);C*=.72+.5*n3(p*14.);float m=smoothstep(.5,.62,fb(p*2.6+11.)+are*.16);C=mix(C,mix(L(vec3(.1,.19,.06)),L(vec3(.3,.42,.13)),n3(p*19.)),m*mix(1.,.45,cen));
 float ve=1.-smoothstep(.006,.022,abs(fb(p*1.5+3.)-.5));ve*=1.-m*.6;C=mix(C,L(vec3(1.,.74,.32)),ve);met=ve;G=L(vec3(1.,.66,.2))*ve*.24+L(vec3(.4,.8,.2))*m*are*.12;rug=mix(.92,.3,ve);C*=1.-are*.35;`,
    4: `vec3 w=p*1.1+vec3(0.,t*.12,0.);vec3 d=vec3(fb(w),fb(w+5.2),fb(w+9.1));float q=fb(p*1.3+d*2.4-vec3(t*.16,0.,0.)),s=smoothstep(.42,.72,q);C=mix(L(vec3(.45,.78,.84)),vec3(.96),s);C=mix(C,L(vec3(.72,.92,.95)),cen*.4);
 G=vec3(.55,.75,.8)*s*.16+vec3(.8,.95,1.)*are*.22;A=mix(.78,.96,s);A=max(A,are);rug=.22;`,
    5: `float q=fb(p*1.5+vec3(t*.12,0.,-t*.08));C=mix(L(vec3(.04,.02,.12)),L(vec3(.24,.11,.5)),q);vec3 w=p*1.55+.5*vec3(n3(p*5.),n3(p*5.+8.),n3(p*5.+15.));float a1=abs(n3(w)-.5),a2=abs(n3(w*1.35+21.)-.5);
 float k1=.45+.55*pow(.5+.5*sin(t*3.1+n3(p*.9)*9.),2.),k2=.35+.65*pow(.5+.5*sin(t*4.3+2.+n3(p*.9+5.)*9.),3.);float r=(.011/(a1+.009))*k1+(.008/(a2+.008))*k2;r*=mix(1.,.3,cen);
 G=L(vec3(.45,.85,1.))*min(r,1.6)+L(vec3(.5,.2,1.))*min(r*1.7,1.)*.35+L(vec3(.4,.75,1.))*are*.9;rug=.12;`,
    6: `float q=fb(p*1.2+t*.05),s=fb(p*3.+q*2.);C=mix(L(vec3(.86,.77,.6)),vec3(.86,.84,.79),s);vec3 ir=.5+.5*cos(6.283*(q*1.6+p.y*.25+t*.04+vec3(0.,.33,.67)));C=mix(C,C*(.72+.5*ir),.38);
 float o=smoothstep(.0,.35,are)+(1.-smoothstep(.0,.012,abs(b-.115)));o=clamp(o,0.,1.);C=mix(C,L(vec3(1.,.77,.34)),o);met=o;rug=mix(.3,.2,o);G=L(vec3(1.,.86,.52))*(o*.22+.02)+ir*.015;`,
    7: `vec3 d=vec3(fb(p*1.3+t*.1),fb(p*1.3+6.-t*.08),fb(p*1.3+12.));float q=fb(p*1.5+d*2.6+vec3(0.,-t*.16,0.)),s=smoothstep(.48,.86,q);C=mix(L(vec3(.02,.01,.04)),L(vec3(.16,.05,.3)),s);
 G=L(vec3(.55,.2,1.))*pow(s,1.6)*mix(1.25,.4,cen)+L(vec3(.85,.3,1.))*are*(.35+.55*q);rug=.34;`,
    8: `vec3 d=vec3(fb(p*1.2+t*.06),fb(p*1.2+7.),fb(p*1.2+13.-t*.05));float q=fb(p*1.3+d*1.9),w=fb(p*1.6-d*1.5+20.);C=L(vec3(.04,.03,.14));G=L(vec3(1.,.3,.72))*pow(smoothstep(.45,.85,q),1.5)*.95+L(vec3(.2,.6,1.))*pow(smoothstep(.45,.85,w),1.5)*.9;G*=mix(1.,.45,cen);
 for(int i=0;i<2;i++){vec3 g=p*(i==0?7.:12.)+float(i)*9.,c=floor(g),o=h3(c);float e=length(fract(g)-.2-.6*o);G+=vec3(.85,.93,1.)*smoothstep(.17,.0,e)*step(.72,o.z)*(.55+.45*sin(t*2.4+o.x*40.))*1.5;}
 float o=are;C=mix(C,L(vec3(1.,.76,.36)),o);met=o;G+=L(vec3(1.,.74,.4))*o*.3;rug=.12;`,
    9: `float q=fb(p*2.),f=fb(p*vec3(9.,2.,9.));C=mix(L(vec3(.62,.53,.37)),L(vec3(.87,.81,.67)),q*.6+f*.5);float po=smoothstep(.2,.08,vo(p*8.).x)*step(.55,fb(p*1.7+4.));C*=1.-.6*po;float tr=1.-smoothstep(0.,.022,abs(fb(p*1.9+8.)-.47));C*=1.-.62*tr*(1.-cen*.7);C=mix(C,L(vec3(.45,.3,.16)),are*.62);rug=.58;`,
    10: `float q=fb(p*3.2),d=fb(p*1.4+5.);C=mix(L(vec3(.72,.46,.13)),L(vec3(1.,.82,.42)),q);float pa=smoothstep(.52,.72,d)*(1.-are*.6);C=mix(C,L(vec3(.24,.17,.07)),pa*.62);met=1.-pa*.45;rug=.24+.3*pa+.14*n3(p*11.);C=mix(C,L(vec3(1.,.9,.58)),are*.7);ond=.34;`,
    11: `float r=n3(vec3(p.x*2.+p.y*3.,p.y*42.,p.z*2.)),r2=n3(vec3(p.x*46.,p.y*3.+p.z*2.,p.z*3.));C=mix(L(vec3(.22,.23,.26)),L(vec3(.44,.46,.5)),r*.5+r2*.5);float fe=smoothstep(.6,.74,fb(p*2.4+3.));C=mix(C,L(vec3(.42,.2,.1)),fe*.6);met=.95-fe*.6;rug=.36+.2*r+fe*.3;C=mix(C,L(vec3(.85,.87,.92)),are*.75);`,
    12: `vec3 w=p+.16*vec3(fb(p*1.6),0.,fb(p*1.6+5.));float r=length(w.xz*vec2(1.,1.25)-vec2(.5,.3)),a=.5+.5*sin(r*34.+fb(p*3.)*3.5),f=n3(p*vec3(26.,3.,26.));C=mix(L(vec3(.32,.17,.08)),L(vec3(.62,.38,.19)),a*.7+f*.35);C*=.82+.3*fb(p*1.3);C=mix(C,L(vec3(.17,.08,.035)),are*.7);rug=.42;`,
    13: `float q=fb(p*1.7);vec3 v=vo(p*1.35+q*.6);float l=1.-smoothstep(0.,.05,v.y-v.x),n=smoothstep(.5,.8,fb(p*3.+2.));C=mix(L(vec3(.24,.56,.8)),L(vec3(.66,.86,.96)),q);C=mix(C,vec3(.95),l*mix(.9,.25,cen));C=mix(C,vec3(.85),n*.32);G=L(vec3(.6,.88,1.))*(l*.4*(1.-cen*.7)+are*.35+.05);A=mix(.76,.97,max(max(l,n),are));C=mix(C,vec3(1.),are*.8);rug=.1+.35*n;`,
    14: `vec3 d=vec3(fb(p*1.4+t*.07),fb(p*1.4+6.),fb(p*1.4+12.-t*.06));float q=fb(p*1.5+d*2.);C=mix(L(vec3(.2,.005,.02)),L(vec3(.72,.03,.08)),smoothstep(.3,.75,q));G=L(vec3(.75,.02,.05))*pow(smoothstep(.55,.85,q),2.)*.45;float ve=1.-smoothstep(0.,.03,abs(fb(p*2.1+d)-.5));C*=1.-.55*ve;C*=1.-are*.45;rug=.04;`,
    15: `vec3 v=vo(p*1.9),u=vo(p*3.3+7.);float f=v.z*.65+u.z*.35;C=mix(L(vec3(.18,.05,.36)),L(vec3(.68,.36,.96)),f*f*1.15);float l=1.-smoothstep(0.,.04,v.y-v.x);G=L(vec3(.62,.3,1.))*(pow(f,3.)*.32*(.75+.25*sin(t*1.3+f*30.))+l*.22+are*.35);C=mix(C,L(vec3(.88,.7,1.)),max(l*.35,are*.55));rug=.07+.2*u.z;`,
    16: `float q=fb(p*1.8),f=n3(p*vec3(30.,5.,30.))*.5+n3(p*vec3(5.,34.,5.))*.5;C=mix(L(vec3(.8,.66,.42)),L(vec3(.96,.88,.69)),q*.7+f*.35);float m=smoothstep(.56,.7,fb(p*1.5+9.));C=mix(C,L(vec3(.62,.43,.22)),m*.4);float qe=smoothstep(.2,.0,b+.1*(fb(p*7.)-.5));C=mix(C,L(vec3(.3,.14,.06)),qe*.85);rug=.86;` };
  const relogio = { value: 0 };
  function material(T, E, tom) {
    const m = new T.MeshPhysicalMaterial({ color: new T.Color(tom, tom, tom), emissive: 0xffffff, emissiveIntensity: 1, transparent: true, roughness: .5, metalness: 0, clearcoat: E.verniz || .15, clearcoatRoughness: .08, envMapIntensity: .8 });
    m.customProgramCacheKey = () => 'pele' + E.k; m.onBeforeCompile = s => { s.uniforms.uPt = relogio;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aB;varying vec3 vPp;varying float vBb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPp=position;vBb=aB;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPt;varying vec3 vPp;varying float vBb;' + BASE)
        .replace('#include <color_fragment>', `#include <color_fragment>
 vec3 C=vec3(.5),G=vec3(0.);float A=1.,rug=.5,met=0.,ond=0.;{vec3 p=vPp;float b=vBb,t=uPt,cen=smoothstep(.1,.32,b),are=1.-smoothstep(.0,.075,b);${CORPO[E.k]}}diffuseColor.rgb*=C;diffuseColor.a*=A;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
        // aresta chanfrada: a normal vira para fora perto da borda e pega um fio de luz
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vNf),0.)).xyz),.75*(1.-smoothstep(0.,.1,vBb))));if(ond>0.)normal=normalize(normal+ond*(vec3(n3(vPp*5.),n3(vPp*5.+9.),n3(vPp*5.+17.))-.5));')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=G;').replace('uniform float uPt;', 'uniform float uPt;varying vec3 vNf;');
      s.vertexShader = s.vertexShader.replace('attribute float aB;', 'attribute float aB;varying vec3 vNf;').replace('vPp=position;', 'vPp=position;vNf=(modelMatrix*vec4(normalize(position),0.)).xyz;'); };
    return m;
  }
  // malha em leque: cada face sai do seu meio, com a distância até a aresta em cada ponto
  function geometria(T, m) {
    const P = [], N = [], B = [], v = new T.Vector3(), a = new T.Vector3(), poe = (q, n, b) => { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); B.push(b); };
    m.F.forEach(f => { const V = f.v.map(i => m.V[i]), c = V.reduce((s, q) => s.add(q), new T.Vector3()).divideScalar(V.length), n = new T.Vector3(...f.n);
      V.forEach((q, i) => { const w = V[(i + 1) % V.length]; a.subVectors(w, q); const d = v.subVectors(c, q).cross(a).length() / a.length(); poe(c, n, d); poe(q, n, 0); poe(w, n, 0); }); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 1)); return g;
  }
  let fonte = null; const runas = url => fonte || (fonte = (async () => { try { const f = new FontFace('Almas Runas', `url(${url})`); await f.load(); document.fonts.add(f); } catch (e) { /* sem as runas, só o número */ } })());
  return { LISTA, material, geometria, relogio, runas };
})();
if (typeof window !== 'undefined') window.DadosPele = DadosPele;

/* Acerto crítico e falha crítica dos dados (0.30.0): uma cena por elemento e as extras, todas de menos de três segundos.
   Tudo é conta do tempo dentro da placa de vídeo (nada de quadros nem de laço): um desenho no chão (CHAO) e partículas (PART).
   Cores saem já multiplicadas pela opacidade: opacidade 0 = luz somada (fogo, raios), 1 = matéria (fumaça, sangue, sombra).
   DadosFx(T, cena) → { poe(tipo, 'bom'|'ruim', x, z, raio, y), passo(t, altura em pixels), limpa(), aquece(tipos) }; corpo(tipo, modo, t) = o que o dado faz. */
const DadosFx = (() => {
  'use strict';
  const D = 2.7;
  // tipo: [número no chão, cor da luz do acerto, cor da luz da falha, jeito de o dado se mexer]
  const TIPOS = {
    'Clássica': { k: 0, luz: 0xffc34a, sombra: 0xd0203c, corpo: 'salto', d: 'Sol dourado · mesa rachada' },
    Fogo: { k: 1, luz: 0xff7a1e, sombra: 0xff3a08, corpo: 'salto', d: 'Coroa de chamas e brasas · carvão que se apaga' },
    'Água': { k: 2, luz: 0x4ab4ff, sombra: 0x0a3a80, corpo: 'boia', d: 'Ondas e respingos · redemoinho' },
    Terra: { k: 3, luz: 0xa8c840, sombra: 0x8a5a2a, corpo: 'pesa', d: 'Raízes e folhas · fenda e poeira' },
    Ar: { k: 4, luz: 0xbff4f4, sombra: 0x90a4a8, corpo: 'flutua', d: 'Vento em espiral · bruma que se desfaz' },
    Eletricidade: { k: 5, luz: 0x7ad8ff, sombra: 0xffe08a, corpo: 'salto', d: 'Relâmpagos · curto-circuito' },
    Luz: { k: 6, luz: 0xfff0b4, sombra: 0xc89a3a, corpo: 'flutua', d: 'Raios de sol · eclipse' },
    Trevas: { k: 7, luz: 0x9a3cff, sombra: 0x4a0a90, corpo: 'flutua', d: 'Vórtice sombrio · sombras que engolem' },
    'Criação': { k: 8, luz: 0xff7ad0, sombra: 0xff8a4a, corpo: 'flutua', d: 'Nebulosa e estrelas · buraco negro' },
    Gelo: { k: 9, luz: 0xa8e4ff, sombra: 0x5aa0c8, corpo: 'pesa', d: 'Cristais que crescem · gelo que estilhaça' },
    Sangue: { k: 10, luz: 0xff2a3c, sombra: 0x7a0410, corpo: 'pesa', d: 'Respingo · poça que se espalha' },
    'Pétalas': { k: 11, luz: 0xffa8c8, sombra: 0x8a6a50, corpo: 'flutua', d: 'Cerejeira ao vento · flores murchas' },
    Festa: { k: 12, luz: 0xffd45a, sombra: 0x8a8a92, corpo: 'salto', d: 'Fogos e confetes · festa que acabou' },
    Arcana: { k: 13, luz: 0xc89aff, sombra: 0xff3a5a, corpo: 'flutua', d: 'Círculo mágico · círculo que se parte' },
    Almas: { k: 14, luz: 0x9af0e0, sombra: 0xb0102c, corpo: 'flutua', d: 'Almas que sobem · névoa carmim' }
  };
  const BASE = `precision highp float;varying vec2 vU;uniform float uT,uS;
#define PI 3.14159265
#define TAU 6.2831853
float h1(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float h1(vec2 p){return h1(vec3(p,1.7));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s/.9375;}
vec4 vo(vec2 x){vec2 i=floor(x),f=fract(x),m=vec2(0.);float a=9.,b=9.,d=0.;for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec2 g=vec2(w,y),o=vec2(h1(i+g),h1(i+g+31.));vec2 r=g+o-f;float q=dot(r,r);if(q<a){b=a;a=q;d=h1(i+g+77.);}else if(q<b)b=q;}a=sqrt(a);b=sqrt(b);return vec4(a,b,d,b-a);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float an(float r,float R,float w){return ss(w,w*.25,abs(r-R));}
float pol(vec2 p,float n,float R,float g,float w){float a=atan(p.y,p.x)+g,s=TAU/n;float b=mod(a,s)-s*.5;return ss(w,w*.25,abs(length(p)*cos(b)-R*cos(s*.5)));}
`;
  // no chão: p = lugar (−1..1, o dado no meio), r = distância, a = ângulo, e = quanto já se abriu, q = 3D sem emenda no ângulo; sai M (matéria, com opacidade) e L (luz)
  const Q = (k, r, z) => `fb(vec3(cos(a)*${k},sin(a)*${k},${r})+${z || 'uS'})`;
  const RAIOS = (n, vel, longe) => `for(int i=0;i<${n};i++){float fi=float(i),tt=t*${vel}+fi*.37,k=floor(tt),f=fract(tt),g=h1(vec3(fi,k,uS))*TAU,dv=(n3(vec3(r*6.,k*7.+fi*3.,uS))-.5)*1.1*ss(0.,.6,r)+(n3(vec3(r*22.,k*3.+fi,uS+4.))-.5)*.16;float d=abs(mod(a-g-dv+PI,TAU)-PI)*r,le=${longe}+.4*h1(vec3(fi,k,9.)),I=exp(-f*3.4)*ss(0.,.06,f)*ss(le,le-.22,r)*ss(.1,.2,r);`;
  const CHAO = {
    0: `float ra=pow(.5+.5*cos(a*9.+t*.7),5.)*.75+pow(.5+.5*cos(a*9.-t*.45+.5),12.);M=vec4(.28,.12,.0,.42*ss(1.,.25,r)*e);L=mix(vec3(1.,.52,.1),vec3(1.,.9,.6),exp(-r*3.4))*(exp(-r*3.)*1.25+ra*ss(e,.12,r)*.8);L+=vec3(1.,.86,.5)*exp(-pow((r-e*.86)*18.,2.))*(1.-e)*3.;`,
    1: `float n=${Q('1.9', 'r*3.1-t*2.3')},n2=${Q('4.2', 'r*6.-t*3.6', 'uS+9.')},al=e*(1.-.72*ss(D*.5,D,t));float f=(.86*al-r)*1.25+(n-.5)*2.05+(n2-.5)*.95;f*=ss(.06,.32,r);float I=ss(.02,.42,f);
 L=mix(mix(vec3(.55,.03,.0),vec3(1.,.34,.02),ss(.1,.55,f)),vec3(1.,.8,.32),ss(.62,1.25,f))*I*(.55+.75*n2)*1.2;L+=vec3(1.,.36,.06)*exp(-r*3.6)*.65*al;float br=ss(.12,.0,vo(p*8.+uS).w)*ss(.62,.3,r);L+=vec3(1.,.34,.04)*br*.55*al*(.6+.6*n);M=vec4(.09,.02,.0,.62*ss(.95,.25,r+(n-.5)*.4)*e);`,
    2: `float w=0.,es=0.;for(int i=0;i<4;i++){float ti=t-float(i)*.3;if(ti>0.){float x=r-ti*.56-.12,z=exp(-ti*1.15);w+=sin(x*36.)*exp(-x*x*70.)*z;es+=exp(-pow((x-.02+.05*(n3(vec3(cos(a)*5.,sin(a)*5.,ti*2.+float(i)))-.5))*42.,2.))*z;}}
 float di=ss(e*1.02,e*.7,r+.05*w);vec4 v=vo(p*3.8+.75*vec2(n3(vec3(p*3.6,t*.6)),n3(vec3(p*3.6,t*.6+9.)))+uS);float ca=pow(1.-ss(0.,.34,v.w),2.6);M=vec4(mix(vec3(.02,.16,.42),vec3(.08,.5,.82),ss(.9,.1,r)+w*.4),di*.72);L=vec3(.55,.88,1.)*(max(w,0.)*.85+ca*di*.26*(.4+n3(vec3(p*3.,t*.7))))+vec3(.9,.97,1.)*es*.7*ss(1.,.8,r);`,
    3: `float ga=n3(vec3(p*3.,uS))*.24;vec4 v=vo(p*3.6+uS+.25*vec2(n3(vec3(p*6.,1.)),n3(vec3(p*6.,5.))));float cr=ss(e*1.12,e*1.12-.3,r+ga),li=ss(.13,.03,v.w)*cr,mu=ss(.5,.66,fb(vec3(p*5.,uS+3.)))*cr;
 M=vec4(mix(mix(vec3(.2,.13,.07),vec3(.36,.25,.14),v.z),mix(vec3(.16,.28,.07),vec3(.45,.62,.17),n3(vec3(p*17.,2.))),mu),cr*ss(.98,.62,r+ga)*.92);M.rgb*=.7+.3*ss(0.,.2,v.w);L=mix(vec3(.45,.85,.14),vec3(1.,.8,.25),n3(vec3(p*3.,t*.5)))*li*(.62+.38*sin(t*2.6+v.z*7.-r*6.))*1.05;`,
    4: `float s=a+log(r+.06)*2.3-t*2.1,n=fb(vec3(cos(s)*2.3,sin(s)*2.3,r*2.2+uS)),n2=fb(vec3(cos(s*1.+1.)*5.,sin(s+1.)*5.,r*3.-t*.4+uS)),v=ss(.48,.74,n)*ss(.1,.28,r)*ss(e*1.05,e*.62,r),fi=ss(.6,.78,n2)*ss(.14,.3,r)*ss(e,e*.7,r);M=vec4(mix(vec3(.62,.86,.9),vec3(1.),n),v*.78);L=vec3(.75,.96,1.)*(v*.16+fi*.45)+vec3(.6,.9,.95)*exp(-r*4.)*.3;`,
    5: `M=vec4(.03,.01,.12,.6*ss(1.,.2,r)*e);${RAIOS(9, '3.1', '.66')}L+=(vec3(.85,.97,1.)*.0075/(d+.0042)+vec3(.35,.55,1.)*.022/(d+.028))*I;}float x=r-.2-t*.85;L+=vec3(.5,.85,1.)*exp(-x*x*260.)*exp(-t*2.6)*1.5;float n=${Q('3.', 'r*3.-t*1.8')};L+=vec3(.35,.4,1.)*exp(-r*4.2)*(.5+n)*e;L*=.55+.45*ss(D,D*.5,t);`,
    6: `float n=${Q('1.5', 't*.25')},ra=pow(.5+.5*cos(a*7.+t*.42+n*3.),3.)*.6+pow(.5+.5*cos(a*12.-t*.3-n*4.),7.)*.7,x=r-.66*e;M=vec4(.34,.22,.05,.38*ss(1.,.3,r)*e);L=mix(vec3(1.,.76,.32),vec3(1.,.97,.86),exp(-r*2.6))*(exp(-r*2.7)*1.35+ra*ss(1.02*e,.1,r)*.72);
 L+=(.5+.5*cos(TAU*(x*4.6+vec3(0.,.33,.67))))*exp(-x*x*190.)*.3;L+=vec3(1.,.92,.66)*an(r,.4*e,.012)*.8;`,
    7: `float s=a+log(r+.05)*2.7+t*1.5,n=fb(vec3(cos(s)*1.9,sin(s)*1.9,r*1.7+uS)),n2=fb(vec3(cos(s)*4.4,sin(s)*4.4,r*3.+uS+5.)),di=ss(e*.98,e*.42,r+(n-.5)*.62);M=vec4(.025,.004,.06,di*.95);float br=ss(.44,.8,n)*di;L=vec3(.5,.14,1.)*br*br*1.5+vec3(.95,.55,1.)*ss(.62,.82,n2)*br*.8;L+=vec3(.6,.2,1.)*di*(1.-di)*1.9*(.6+.6*n);`,
    8: `vec2 u=mat2(cos(r*2.2-t*.35),sin(r*2.2-t*.35),-sin(r*2.2-t*.35),cos(r*2.2-t*.35))*p;float n=fb(vec3(u*2.6,uS+t*.12)),m=fb(vec3(u*2.6+8.,uS-t*.1)),di=ss(e,e*.45,r+(n-.5)*.4);M=vec4(.03,.02,.12,di*.88);L=(vec3(1.,.28,.72)*pow(ss(.42,.8,n),1.4)+vec3(.18,.62,1.)*pow(ss(.42,.8,m),1.4))*di*1.05;
 for(int i=0;i<2;i++){vec2 g=u*(i==0?11.:19.),c=floor(g);float o=h1(c+uS),b=length(fract(g)-.25-.5*vec2(h1(c+3.),h1(c+8.)));L+=vec3(.9,.95,1.)*ss(.16,.0,b)*step(.72,o)*(.4+.6*pow(.5+.5*sin(t*3.+o*50.),2.))*di*1.3;}
 float g1=ss(-.2,1.,cos(a-t*1.6)),g2=ss(-.2,1.,cos(a+t*1.15+2.));L+=vec3(1.,.82,.5)*(an(r,.52*e,.011)*g1+an(r,.76*e,.009)*g2)*1.1;`,
    9: `float s=TAU/6.,b=abs(mod(a+uS*.1,s)-s*.5);vec2 q=vec2(cos(b),sin(b))*r;float g=ss(e*1.02,e*1.02-.12,r),x=q.x*6.5,f=fract(x),la=.17*(1.-.55*q.x),I=ss(.016,.004,q.y);float y=(1.-f)*.15;I+=ss(.02,.005,abs(q.y-y*1.))*step(q.y,la)*ss(.12,.2,r)*.85;b=abs(mod(a+s*.5+uS*.1,s)-s*.5);q=vec2(cos(b),sin(b))*r;I+=(ss(.012,.003,q.y)*.7+ss(.016,.004,abs(q.y-(1.-fract(q.x*8.))*.08))*step(q.y,.085)*.6)*ss(.72,.62,r)*ss(.12,.2,r);
 float n=fb(vec3(p*5.,uS)),ge=ss(e,e*.55,r+(n-.5)*.5);M=vec4(mix(vec3(.55,.82,.95),vec3(.95,.99,1.),n),ge*.62);M=mix(M,vec4(1.),clamp(I,0.,1.)*g*.95);L=vec3(.55,.85,1.)*(I*g*.5+exp(-r*4.)*.3)+vec3(1.)*pow(ss(.75,1.,h1(floor(p*34.)+floor(uS))),2.)*ge*pow(.5+.5*sin(t*5.+h1(floor(p*34.))*40.),6.)*.8;`,
    10: `float g=1.-exp(-t*9.),n=n3(vec3(cos(a)*2.6,sin(a)*2.6,uS)),n2=n3(vec3(cos(a)*8.,sin(a)*8.,uS+3.)),R=g*(.3+.62*pow(n,1.7)+.13*n2),m=ss(R,R-.022,r);vec4 v=vo(p*6.+uS);float go=ss(.0,.03,.3*v.z*ss(.2,.8,r)-v.x*.5+.02)*step(.45,v.z)*ss(g*1.,g*.9,r);m=max(m,go);
 float al=R-r,re=ss(.0,.03,al)*ss(.1,.035,al)*(.5+.5*cos(a-2.1));M=vec4(mix(vec3(.24,.0,.02),vec3(.6,.02,.05),n3(vec3(p*3.,uS))),m*.95);L=vec3(1.,.5,.5)*re*.6+vec3(1.,.75,.75)*go*ss(.08,.0,length(fract(p*6.+uS)-.4))*.3;`,
    11: `float s=a+log(r+.08)*1.9-t*1.25,n=fb(vec3(cos(s)*2.,sin(s)*2.,r*2.+uS)),v=ss(.5,.78,n)*ss(.1,.3,r)*ss(e,e*.6,r);M=vec4(1.,.8,.88,v*.4);L=vec3(1.,.55,.72)*(exp(-r*3.4)*.55*e+v*.22);`,
    12: `for(int i=0;i<6;i++){float fi=float(i),ti=t-fi*.24;if(ti>0.){vec2 c=i==0?vec2(0.):vec2(cos(fi*2.4+uS),sin(fi*2.4+uS))*(.34+.08*mod(fi,3.)),q=p-c;float d=length(q),g=atan(q.y,q.x),R=(i==0?.62:.34)*(1.-exp(-ti*3.6)),n=i==0?16.:11.;float z=pow(.5+.5*cos(g*n+fi),7.);vec3 co=.5+.5*cos(TAU*(fi*.21+.08+vec3(0.,.33,.67)));
 L+=mix(co,vec3(1.,.95,.8),.3)*(exp(-pow((d-R)*24.,2.))*z*3.4+z*ss(R,0.,d)*ss(0.,R+.01,d)*.95+exp(-d*d*220.)*exp(-ti*6.)*2.)*exp(-ti*1.35);}}M=vec4(.05,.03,.1,.45*ss(1.,.3,r)*e);`,
    13: `float va=ss(0.,.12,t*1.5-mod(a+PI*.5,TAU)/TAU);float g=a*30./TAU,ce=floor(g),ff=fract(g),gl=step(.32,h1(vec2(ce,uS)))*(ss(.18,.08,abs(ff-.3-.4*h1(vec2(ce,3.))))+ss(.012,.004,abs(r-.86-.03*h1(vec2(ce,5.))))*step(abs(ff-.5),.34));
 float I=an(r,.95,.014)+an(r,.79,.011)+gl*step(.815,r)*step(r,.925)+pol(p,3.,.78,t*.5,.013)+pol(p,3.,.78,t*.5+PI/3.,.013)+an(r,.46,.01)+pol(p,8.,.46,-t*.7,.009)*.8;I+=ss(.03,.015,abs(length(vec2(mod(a+t*.5,PI/3.)-PI/6.,(r-.785)*1.27)*.9)-.045))*.9;
 M=vec4(.09,.02,.2,.62*ss(1.,.5,r)*e);L=mix(vec3(.72,.42,1.),vec3(1.,.86,.55),.5+.5*sin(a*2.+t))*I*va*1.25+vec3(.5,.22,1.)*(exp(-r*3.)*.5+.12*ss(1.,.7,r))*e;`,
    14: `float s=a+log(r+.08)*1.6-t*.85,n=fb(vec3(cos(s)*1.7,sin(s)*1.7,r*2.4-t*.5+uS)),n2=fb(vec3(p*4.,t*.5+uS)),v=ss(.4,.8,n)*ss(e,e*.5,r+(n2-.5)*.3);M=vec4(.05,.16,.17,.6*ss(e,e*.3,r+(n2-.5)*.4));L=vec3(.42,.95,.86)*v*.75+vec3(.85,1.,.96)*pow(v,4.)*.6+vec3(.35,.85,.8)*exp(-r*3.4)*.4;`,
    // falhas
    20: `float g=1.-exp(-t*7.);vec4 v=vo(p*3.4+uS+.2*vec2(n3(vec3(p*7.,1.)),n3(vec3(p*7.,4.))));float cr=ss(g,g-.25,r+.3*v.z),li=ss(.12*(1.1-r),.02,v.w)*cr;M=vec4(vec3(.05,.0,.012)*(.6+v.z),(ss(.95,.15,r)*.72+li*.5)*g);L=mix(vec3(.85,.05,.14),vec3(1.,.5,.42),ss(.05,.0,v.w))*li*(.35+.95*exp(-t*1.5));`,
    21: `float g=1.-exp(-t*6.),n=fb(vec3(p*4.,uS)),di=ss(.86*g,.5*g,r+(n-.5)*.5);vec4 v=vo(p*6.2+uS+.3*n);float fr=exp(-t*1.05)*(.7+.5*n3(vec3(p*3.,t*2.6))),li=ss(.16,.02,v.w)*di;M=vec4(mix(vec3(.03,.02,.02),vec3(.14,.11,.1),v.z*n*1.5),di*.93);L=mix(vec3(1.,.16,.02),vec3(1.,.66,.2),fr*fr)*li*fr*1.5+vec3(1.,.25,.04)*di*(1.-di)*2.4*fr;`,
    22: `float R=(1.-exp(-t*4.))*(.98-.34*ss(.6,D,t)),s=a+3.1*log(r+.05)+t*3.4,n=fb(vec3(cos(s)*2.2,sin(s)*2.2,r*1.4+uS)),n2=fb(vec3(cos(s)*6.,sin(s)*6.,r*2.+uS+3.)),di=ss(R,R-.14,r+(n-.5)*.16);M=vec4(mix(vec3(.0,.02,.08),vec3(.05,.24,.44),ss(.1,.8,r)*(.5+n*.8)),di*.94);L=vec3(.6,.82,.95)*ss(.62,.76,n2)*di*ss(.1,.5,r)*.55+vec3(.4,.65,.8)*exp(-pow((r-R+.06)*20.,2.))*.35;`,
    23: `float g=1.-exp(-t*6.);vec4 v=vo(p*2.7+uS+.35*vec2(n3(vec3(p*6.,2.)),n3(vec3(p*6.,7.))));float cr=ss(g,g-.3,r+.35*v.z),li=ss(.2*(1.05-r),.03,v.w)*cr,n=fb(vec3(p*3.2-normalize(p+.001)*t*.35,uS+t*.2)),x=r-.25-.6*(1.-exp(-t*1.8)),po=exp(-x*x*11.)*ss(.3,.75,n)*exp(-t*.55);M=vec4(mix(vec3(.3,.21,.13),vec3(.42,.32,.21),v.z),cr*ss(.95,.5,r)*.72);M=mix(M,vec4(.035,.02,.012,1.),li);M=mix(M,vec4(.66,.54,.39,.85),clamp(po,0.,1.)*.95);`,
    24: `float R=.3+.75*(1.-exp(-t*1.6)),n=fb(vec3(p*2.6-normalize(p+.001)*t*.4,uS+t*.25)),n2=fb(vec3(p*5.5,uS+4.-t*.3)),v=ss(R,R*.35,r)*ss(.24,.66,n*.75+n2*.3)*exp(-max(t-.7,0.)*.7);M=vec4(mix(vec3(.55,.62,.65),vec3(.86,.91,.93),n2),v*.92*ss(0.,.3,t));`,
    25: `float n=fb(vec3(p*4.,uS));M=vec4(.03,.028,.035,.85*ss(.72,.2,r+(n-.5)*.5)*(1.-exp(-t*7.)));float on=ss(.32,.55,n3(vec3(t*5.5,uS,1.)))*exp(-t*.55);${RAIOS(6, '4.3', '.4')}L+=(vec3(1.,.95,.75)*.0075/(d+.004)+vec3(1.,.62,.2)*.02/(d+.03))*I*on;}L+=vec3(1.,.7,.3)*exp(-r*5.)*on*.5;`,
    26: `float R=.62-.16*ss(0.,D,t),g=1.-exp(-t*5.),n=${Q('2.2', 'r*2.-t*.35')},ra=pow(.5+.5*cos(a*9.+n*6.),3.);M=vec4(.015,.01,.02,g*max(ss(R+.022,R-.022,r),.6*ss(1.,.4,r)));float fo=max(r-R,0.);L=mix(vec3(1.,.55,.12),vec3(1.,.93,.72),exp(-fo*16.))*ss(R-.03,R+.004,r)*(exp(-fo*20.)*1.3+exp(-fo*5.5)*(.25+.55*ra*n))*g*(1.-.75*ss(.7,D*.9,t));`,
    27: `float g=1.-exp(-t*2.3),n=${Q('3.4', 'r*1.1+t*.45')},n2=${Q('7.', 'r*2.+t*.7', 'uS+6.')},f=r-(1.02-g*1.05)+(n-.5)*1.05+(n2-.5)*.25,m=ss(-.02,.16,f)*ss(1.,.62,r+(n2-.5)*.4);M=vec4(.018,.004,.04,m*.96);L=vec3(.55,.16,1.)*exp(-pow(f*11.,2.))*ss(1.,.7,r)*(.5+.6*n2);`,
    28: `float R=.33*(1.-.45*ss(.8,D,t)),s=a+2.4*log(r+.03)+t*3.2,n=fb(vec3(cos(s)*2.4,sin(s)*2.4,r*1.6+uS)),g=1.-exp(-t*4.),fo=max(r-R,0.);M=vec4(.012,.005,.03,g*max(ss(R+.015,R-.01,r),.86*ss(.98,.35,r)));L=mix(vec3(1.,.3,.6),vec3(1.,.72,.34),exp(-fo*7.))*step(R-.01,r)*exp(-fo*4.2)*ss(.34,.74,n)*g*1.35+vec3(1.,.9,.75)*exp(-abs(r-R)*46.)*g;L*=1.-.5*ss(1.2,D,t);`,
    29: `vec2 q=p*3.3+uS;vec4 v=vo(q);float g=1.-exp(-t*8.),ca=ss(1.5+v.z*1.1,.9+v.z*1.1,t),di=ss(.92*g,.86*g,r+.16*v.z),li=ss(.09+.1*ss(.2,1.6,t),.02,v.w);M=vec4(mix(vec3(.42,.7,.86),vec3(.92,.98,1.),v.z*.8+.2*n3(vec3(p*7.,1.))),di*ca*.82);M.a*=1.-li*.55;L=vec3(.8,.95,1.)*ss(.13,.07,v.w)*ss(.02,.07,v.w)*di*ca*.45;`,
    30: `float g=1.-exp(-t*1.5),n=n3(vec3(cos(a)*1.4,sin(a)*1.4,uS)),R=g*(.5+.42*n),al=R-r,w=sin((r-t*.32)*34.)*exp(-r*2.5)*exp(-t*.7);M=vec4(mix(vec3(.1,.0,.01),vec3(.3,.006,.025),ss(.0,.3,al)+w*.4),ss(0.,.02,al)*.97);L=vec3(.9,.4,.4)*ss(.0,.03,al)*ss(.09,.03,al)*(.5+.5*cos(a-2.1))*.4+vec3(.7,.15,.18)*max(w,0.)*ss(0.,.05,al)*.5;`,
    31: `float n=fb(vec3(p*3.,uS+t*.15));M=vec4(mix(vec3(.13,.09,.07),vec3(.26,.19,.14),n),.66*ss(.95,.25,r+(n-.5)*.4)*e);`,
    32: `float n=fb(vec3(p*3.-vec2(0.,t*.2),uS+t*.2));M=vec4(mix(vec3(.12,.12,.14),vec3(.36,.36,.4),n),.7*ss(.9,.2,r+(n-.5)*.5)*e);L=vec3(1.,.6,.3)*exp(-r*7.)*exp(-t*3.)*1.4;`,
    33: `float k=floor(a*9./TAU+.5),h=h1(vec2(k,uS)),q=ss(.35,1.9,t),r2=r-q*(.05+.24*h),a2=a+q*(h-.5)*.35,ap=ss(2.5-h*.9,1.5-h*.9,t),g=a2*30./TAU,ce=floor(g),ff=fract(g),gl=step(.32,h1(vec2(ce,uS)))*ss(.18,.08,abs(ff-.3-.4*h1(vec2(ce,3.))));vec2 p2=vec2(cos(a2),sin(a2))*r2;
 float I=an(r2,.8,.014)+an(r2,.66,.011)+gl*step(.685,r2)*step(r2,.775)+pol(p2,3.,.65,0.,.013)+pol(p2,3.,.65,PI/3.,.013)+an(r2,.4,.01);M=vec4(.1,.0,.03,.6*ss(1.,.4,r)*e);L=mix(vec3(.8,.5,1.),vec3(1.,.14,.22),ss(.1,.7,t))*I*ap*ss(0.,.2,t)*(.75+.25*sin(t*17.+h*30.))*1.15;`,
    34: `float s=a+log(r+.08)*2.+t*1.1,n=fb(vec3(cos(s)*1.8,sin(s)*1.8,r*2.+t*.5+uS)),di=ss(e,e*.4,r+(n-.5)*.5);M=vec4(mix(vec3(.05,.0,.01),vec3(.42,.015,.05),ss(.4,.8,n)),di*.86);L=vec3(.95,.08,.16)*pow(ss(.5,.85,n),2.)*di*.7;`
  };
  /* partículas: m = movimento (sobe, jato, volta, puxa, fumo, cai), f = desenho, n = quantas, c = cores, w = tamanho, v = força, mat = matéria (1) ou luz (0) */
  const PART = {
    0: [{ m: 'jato', f: 'faisca', n: 40, c: ['#fff0b8', '#ffc84a', '#ff9a2a'], w: .34, v: 1 }], 20: [{ m: 'jato', f: 'lasca', n: 22, c: ['#2a0a10', '#6a1420', '#c0283c'], w: .34, v: .75, mat: 1 }],
    1: [{ m: 'sobe', f: 'brasa', n: 150, c: ['#ffe28a', '#ff9a26', '#ff4a0c'], w: .36, v: 1 }, { m: 'fumo', f: 'fumaca', n: 7, c: ['#2a1a16', '#1c1210', '#3a221a'], w: 2.6, v: .9, mat: 1, a: .3 }],
    21: [{ m: 'fumo', f: 'fumaca', n: 13, c: ['#4a4442', '#2c2828', '#6a615c'], w: 2.9, v: 1.1, mat: 1, a: .62 }, { m: 'cai', f: 'brasa', n: 30, c: ['#ffb24a', '#ff5a18', '#c02408'], w: .24, v: .8 }],
    2: [{ m: 'jato', f: 'gota', n: 64, c: ['#ffffff', '#a8dcff', '#4aa4f0'], w: .34, v: 1.15, mat: .75 }], 22: [{ m: 'puxa', f: 'gota', n: 40, c: ['#bfe4ff', '#5aa0d8', '#2a5a98'], w: .24, v: 1, mat: .7 }],
    3: [{ m: 'volta', f: 'folha', n: 34, c: ['#b8d84a', '#6aa02c', '#e8c04a'], w: .52, v: 1, mat: 1 }, { m: 'jato', f: 'lasca', n: 22, c: ['#8a6a44', '#5a4228', '#a88a5c'], w: .32, v: .7, mat: 1 }],
    23: [{ m: 'jato', f: 'lasca', n: 34, c: ['#7a5c3c', '#4a3622', '#9a7c54'], w: .42, v: .85, mat: 1 }, { m: 'fumo', f: 'fumaca', n: 10, c: ['#a08560', '#7a6242', '#b8a07a'], w: 2.7, v: .5, mat: 1, a: .45 }],
    4: [{ m: 'volta', f: 'pena', n: 22, c: ['#ffffff', '#d8f4f6', '#a8dce4'], w: .72, v: 1.25, mat: 1 }, { m: 'sobe', f: 'brasa', n: 26, c: ['#ffffff', '#c8f8ff', '#9ae4f0'], w: .2, v: 1.1 }], 24: [{ m: 'cai', f: 'pena', n: 20, c: ['#c8d2d4', '#98a6aa', '#e0e8ea'], w: .66, v: .5, mat: 1 }],
    5: [{ m: 'jato', f: 'faisca', n: 60, c: ['#ffffff', '#8ae4ff', '#9a7aff'], w: .3, v: 1.3 }], 25: [{ m: 'jato', f: 'faisca', n: 26, c: ['#fff6d0', '#ffc85a', '#ff8a2a'], w: .24, v: .8 }, { m: 'fumo', f: 'fumaca', n: 9, c: ['#3a3a42', '#26262c', '#5a5a64'], w: 2.4, v: 1, mat: 1, a: .5 }],
    6: [{ m: 'sobe', f: 'estrela', n: 44, c: ['#ffffff', '#fff0b8', '#ffd46a'], w: .5, v: .75 }], 26: [{ m: 'cai', f: 'brasa', n: 26, c: ['#fff0c0', '#d8a848', '#8a6420'], w: .22, v: .6 }],
    7: [{ m: 'puxa', f: 'brasa', n: 60, c: ['#e0b0ff', '#9a3cff', '#5a14c0'], w: .28, v: 1 }, { m: 'fumo', f: 'fumaca', n: 8, c: ['#1a0a30', '#0c0418', '#30124e'], w: 2.6, v: .7, mat: 1, a: .55 }], 27: [{ m: 'puxa', f: 'fumaca', n: 16, c: ['#0c0418', '#1a0a2e', '#28104a'], w: 1.7, v: .8, mat: 1, a: .6 }],
    8: [{ m: 'volta', f: 'estrela', n: 46, c: ['#ffffff', '#ff9ad8', '#8ad8ff'], w: .56, v: 1.1 }], 28: [{ m: 'puxa', f: 'estrela', n: 46, c: ['#ffffff', '#ffb27a', '#ff7ab8'], w: .42, v: 1.2 }],
    9: [{ m: 'sobe', f: 'floco', n: 36, c: ['#ffffff', '#d4f2ff', '#a4dcf8'], w: .4, v: .5, mat: .6 }], 29: [{ m: 'jato', f: 'lasca', n: 46, c: ['#ffffff', '#bfe8fa', '#7ac0e0'], w: .46, v: 1.05, mat: .8 }],
    10: [{ m: 'jato', f: 'gota', n: 46, c: ['#e01c30', '#a00a1a', '#6a0410'], w: .36, v: 1, mat: 1 }], 30: [{ m: 'jato', f: 'gota', n: 12, c: ['#7a0814', '#4a020a', '#a01020'], w: .3, v: .4, mat: 1 }],
    11: [{ m: 'volta', f: 'petala', n: 58, c: ['#ffd8e6', '#ff9cbf', '#fff2f6'], w: .5, v: 1.1, mat: 1 }], 31: [{ m: 'cai', f: 'petala', n: 30, c: ['#8a6a54', '#5c4436', '#a88468'], w: .5, v: .55, mat: 1 }],
    12: [{ m: 'jato', f: 'confete', n: 90, c: ['#ff4a6a', '#ffd23c', '#3cc8ff'], w: .36, v: 1.25, mat: 1 }], 32: [{ m: 'cai', f: 'confete', n: 22, c: ['#8a8a92', '#5c5c64', '#aaa49a'], w: .32, v: .6, mat: 1 }, { m: 'fumo', f: 'fumaca', n: 8, c: ['#4a4a52', '#34343a', '#6a6a72'], w: 2.3, v: .8, mat: 1, a: .45 }],
    13: [{ m: 'sobe', f: 'estrela', n: 40, c: ['#ffffff', '#d8a8ff', '#ffdc8a'], w: .42, v: .8 }], 33: [{ m: 'jato', f: 'faisca', n: 30, c: ['#ffd0d8', '#ff4a6a', '#b01a3a'], w: .26, v: .7 }],
    14: [{ m: 'sobe', f: 'alma', n: 20, c: ['#eafffa', '#a4f0e2', '#6acfc4'], w: 1.6, v: 1.2 }, { m: 'sobe', f: 'brasa', n: 26, c: ['#eafffa', '#a4f0e2', '#6acfc4'], w: .18, v: .9 }], 34: [{ m: 'puxa', f: 'brasa', n: 40, c: ['#ff9aa8', '#e0203c', '#7a0818'], w: .24, v: .9 }, { m: 'fumo', f: 'fumaca', n: 8, c: ['#4a0612', '#2a020a', '#6a0c1c'], w: 2.5, v: .5, mat: 1, a: .5 }]
  };
  // cada movimento: u = vida da partícula (0 a 1), R = sorte de cada uma; sai P (lugar), al (opacidade), gi (giro), w (tamanho)
  const MOVE = {
    sobe: `ini=R.x*1.35;vi=.8+R.y*.75;float g=R.z*TAU,ra=.75+R.w*1.5;float v=e2(u);g+=sin(u*5.+R.x*9.)*.45+v*.8;ra*=1.+.5*v;P=vec3(cos(g)*ra+sin(u*9.+R.w*20.)*.12,.1+v*(3.2+3.6*R.y)*uV,sin(g)*ra+cos(u*8.+R.z*20.)*.12);al=smoothstep(0.,.12,u)*smoothstep(1.,.45,u);w*=1.-.55*u;gi=R.x*TAU+u*2.;`,
    jato: `ini=R.x*.12;vi=.85+R.y*.75;float g=R.z*TAU,s=u*vi,ve=(1.6+3.4*R.w)*uV,vy=(4.4+4.8*R.y)*uV;float d=ve*(1.-exp(-s*1.7))/1.7*1.35+.7;P=vec3(cos(g)*d,max(.06,.4+vy*s-6.4*s*s),sin(g)*d);al=smoothstep(0.,.05,u)*smoothstep(1.,.62,u);gi=-g-1.5708+R.x*uSolto;w*=1.-.3*u;`,
    volta: `ini=R.x*.5;vi=1.5+R.y*.65;float v=e2(u),g=R.z*TAU+v*(2.6+2.*R.w),ra=(.8+2.5*v*(.45+.55*R.w))*mix(1.,uV,.4);P=vec3(cos(g)*ra,.25+sin(u*PI*.92)*(1.1+1.9*R.y)*uV+sin(u*11.+R.x*9.)*.1,sin(g)*ra);al=smoothstep(0.,.14,u)*smoothstep(1.,.66,u);gi=R.x*TAU+u*(4.+4.*R.y);`,
    puxa: `ini=R.x*1.15;vi=.75+R.y*.7;float v=u*u*(1.6-.6*u),g=R.z*TAU+v*(2.8+R.w),ra=mix(1.7+1.7*R.w,.45,v);P=vec3(cos(g)*ra,.12+R.y*1.1*(1.-v)*uV+.3*v,sin(g)*ra);al=smoothstep(0.,.25,u)*smoothstep(1.,.86,u);gi=-g;w*=1.-.45*v;`,
    fumo: `ini=R.x*.8;vi=1.3+R.y*.6;float g=R.z*TAU,v=e2(u),ra=.35+R.w*.9+v*.9;P=vec3(cos(g)*ra,.3+v*(1.8+1.6*R.y)*uV,sin(g)*ra);al=smoothstep(0.,.28,u)*smoothstep(1.,.35,u);gi=R.x*TAU+u*1.1;w*=.55+.75*v;`,
    cai: `ini=R.x*.9;vi=1.1+R.y*.7;float g=R.z*TAU,ra=.7+R.w*2.*uV+u*.4;P=vec3(cos(g)*ra+sin(u*6.+R.x*12.)*.22,max(.06,(2.+1.8*R.y)*(1.-u*u*.65-u*.35)),sin(g)*ra+cos(u*5.+R.y*12.)*.16);al=smoothstep(0.,.15,u)*smoothstep(1.,.7,u);gi=R.x*TAU+sin(u*7.+R.w*9.)*1.2;`
  };
  // cada desenho, no quadrado −1..1 (q); I = forma
  const FORMA = {
    brasa: `float d=length(q);I=exp(-d*d*7.)+.32*exp(-d*3.2);co=mix(co,vec3(1.,.97,.85),exp(-d*d*26.)*.8);I*=.72+.28*sin(uT*17.+vR.x*50.);I*=smoothstep(1.,.7,d);`,
    faisca: `float d=length(q*vec2(3.4,.85));I=exp(-d*d*4.5);co=mix(co,vec3(1.),exp(-d*d*16.)*.75);`,
    gota: `vec2 g=q*vec2(1.5,1.);g.x*=1.+.55*g.y;float d=length(g);I=smoothstep(.72,.6,d);co=mix(co*.72,vec3(1.),smoothstep(.3,.05,length(g-vec2(-.16,.18))));co*=.8+.3*(1.-d);`,
    folha: `float y=q.y*.95,l=(1.-y*y)*.42;I=smoothstep(l+.03,l-.03,abs(q.x))*step(abs(y),1.);co*=.72+.42*step(0.,q.x)+.0;co=mix(co*.6,co,smoothstep(.015,.05,abs(q.x)));co*=.8+.25*sin((q.y+abs(q.x))*16.)*.4+.1;`,
    petala: `vec2 g=q;g.x*=1.+.55*cos(uT*4.+vR.y*20.)*.5+.3;float y=g.y,l=.62*sqrt(max(0.,1.-y*y))*(.62+.38*y);l-=smoothstep(.75,1.,y)*(1.-smoothstep(0.,.18,abs(g.x)))*.5;I=smoothstep(l+.03,l-.04,abs(g.x));co=mix(co*.82,co,smoothstep(-.9,.5,y));co=mix(co,co*.86,smoothstep(.05,.0,abs(g.x))*.6);`,
    pena: `float y=q.y,l=.26*(1.-pow(abs(y),3.))*(.7+.3*y),x=q.x-.12*y*y;I=smoothstep(l+.05,l-.04,abs(x));I*=.72+.28*sin((y*1.3-abs(x)*1.6)*26.);I=max(I,smoothstep(.03,.012,abs(x))*step(abs(y),.98));`,
    estrela: `float d=length(q);vec2 g=abs(q);I=exp(-d*d*30.)*1.1+exp(-g.x*24.)*exp(-g.y*3.6)+exp(-g.y*24.)*exp(-g.x*3.6);I*=smoothstep(1.,.55,d)*(.55+.45*sin(uT*6.+vR.x*50.));co=mix(co,vec3(1.),exp(-d*d*20.)*.8);`,
    lasca: `float a=atan(q.y,q.x),d=length(q),n=5.,s=6.2832/n,b=mod(a+vR.y*3.,s)-s*.5,l=.5+.32*fract(sin(floor((a+vR.y*3.)/s)*12.9+vR.x*70.)*43.7);float f=d*cos(b)-l*cos(s*.5);I=smoothstep(.03,-.03,f);co*=.62+.6*fract(sin(floor((a+vR.y*3.)/s)*7.3+vR.z*50.)*91.);`,
    confete: `float f=cos(uT*(7.+vR.y*6.)+vR.x*30.);vec2 g=q/vec2(.38,.62*max(.12,abs(f)));I=smoothstep(1.,.86,max(abs(g.x),abs(g.y)));co*=.62+.5*step(0.,f);`,
    floco: `float a=atan(q.y,q.x),r=length(q),s=1.0472,b=abs(mod(a,s)-s*.5);vec2 g=vec2(cos(b),sin(b))*r;I=smoothstep(.09,.03,g.y)*step(r,.95)+smoothstep(.08,.03,abs(g.y-(.72-g.x)*.6))*step(g.y,.28)*step(.42,g.x)*step(g.x,.72);I=clamp(I,0.,1.);`,
    fumaca: `float d=length(q),n=n2(q*1.7+vR.xy*20.+vU*.7)*.6+n2(q*3.6+vR.yz*30.)*.4;I=smoothstep(1.,.05,d+(n-.5)*.9);I*=I*(.55+.75*n);co*=.75+.55*n;`,
    alma: `vec2 g=q;g.x+=sin(g.y*3.2+uT*4.+vR.x*20.)*.17*(1.-g.y)*.8;float y=g.y,l=.3*smoothstep(1.,.5,y)*smoothstep(-1.,.55,y);float n=n2(vec2(g.x*4.,g.y*2.2+uT*1.6)+vR.xy*20.);I=exp(-pow(g.x/(l+.05),2.)*1.6)*smoothstep(-1.,.1,y)*smoothstep(1.,.55,y)*(.55+.7*n);vec2 o=vec2(abs(g.x)-.12,y-.42);I*=1.-.85*smoothstep(.1,.04,length(o*vec2(1.,.8)));`
  };
  const VERT = `attribute vec4 R;uniform float uT,uV,uH,uSolto,uW,uD;varying vec4 vR;varying float vA,vG,vU;varying vec3 vC;uniform vec3 uC1,uC2,uC3;
#define PI 3.14159265
#define TAU 6.2831853
float e2(float x){return 1.-(1.-x)*(1.-x);}
void main(){float ini,vi,al=1.,gi=0.,w=uW*(.6+.8*R.w);vec3 P=vec3(0.);float u=0.;INI u=clamp((uT-ini)/vi,0.,1.);{MOVE}al*=step(ini,uT)*step(uT,ini+vi)*smoothstep(uD,uD-.3,uT);
vR=R;vA=al;vG=gi;vU=u;vC=R.y<.34?uC1:R.y<.7?uC2:uC3;vec4 q=modelViewMatrix*vec4(P,1.);gl_Position=projectionMatrix*q;gl_PointSize=al>0.?w*uH*projectionMatrix[1][1]/-q.z:0.;}`;
  const FRAG = `precision highp float;varying vec4 vR;varying float vA,vG,vU;varying vec3 vC;uniform float uT,uMat,uA;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.11);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=(gl_PointCoord-.5)*2.;q.y=-q.y;float c=cos(vG),s=sin(vG);q=mat2(c,s,-s,c)*q;vec3 co=vC;float I=0.;{FORMA}I=clamp(I,0.,1.5)*vA*uA;if(I<.003)discard;gl_FragColor=vec4(co*I,min(I,1.)*uMat);}`;
  // e²: subida e descida sem trancos (velocidade zero nas pontas)
  const suave = x => (x = Math.max(0, Math.min(1, x)), x * x * x * (x * (x * 6 - 15) + 10));
  const lomba = (t, a, b, c, d) => suave((t - a) / (b - a)) * (1 - suave((t - c) / (d - c)));
  /* o que o dado faz: y (altura), giro, treme, esc (tamanho), luz (vezes a luz própria) */
  function corpo(tipo, modo, t) {
    const c = (TIPOS[tipo] || TIPOS['Clássica']).corpo;
    if (modo === 'ruim') { const a = Math.exp(-3.4 * t) * suave(t / .06), af = lomba(t, .05, .6, 1.7, 2.5); return { y: 0, giro: 0, treme: (c === 'pesa' ? .2 : .13) * a, esc: 1 - .07 * af, luz: 1 - .62 * af }; }
    const luz = 1 + 1.2 * lomba(t, 0, .35, 1.2, 2.5);
    if (c === 'flutua') return { y: 1.5 * lomba(t, 0, .85, 1.35, 2.25) + .1 * Math.sin(t * 4) * lomba(t, .5, 1, 1.2, 1.9), giro: Math.PI * 2 * suave(t / 2.15), treme: 0, esc: 1 + .08 * lomba(t, 0, .7, 1.3, 2.2), luz };
    if (c === 'boia') return { y: .95 * lomba(t, 0, .5, .8, 2.2) + .16 * Math.sin(t * 6) * lomba(t, .3, .8, 1.1, 2.1), giro: Math.PI * 2 * suave(t / 2), treme: 0, esc: 1 + .06 * lomba(t, 0, .5, 1, 2.1), luz };
    if (c === 'pesa') { const u = Math.min(1, t / .62), q = 4 * u * (1 - u), s = Math.max(0, t - .62); return { y: 1.5 * q, giro: Math.PI * 2 * suave(t / .62), treme: s ? .07 * Math.exp(-9 * s) : 0, esc: 1 + .07 * lomba(t, 0, .3, .62, 1.6), luz }; }
    const u = Math.min(1, t / .78), q = 4 * u * (1 - u), v = Math.max(0, Math.min(1, (t - .78) / .3)); return { y: 1.75 * q + .22 * 4 * v * (1 - v), giro: Math.PI * 2 * suave(t / .78), treme: 0, esc: 1 + .08 * lomba(t, 0, .35, .9, 2), luz };
  }
  // quando o dado volta à mesa (anel, faíscas e tremor de golpes(), no mapa)
  const pouso = (tipo, modo) => modo === 'ruim' ? [.02] : { salto: [.78], pesa: [.62] }[(TIPOS[tipo] || TIPOS['Clássica']).corpo] || [];
  function motor(T, cena) {
    const quad = new T.PlaneGeometry(2, 2), nuvens = {}, vivos = [], mistura = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
    const nuvem = n => { if (nuvens[n]) return nuvens[n]; const g = new T.BufferGeometry(), r = new Float32Array(n * 4); for (let i = 0; i < n; i++) { r[i * 4] = Math.random(); r[i * 4 + 1] = Math.random(); r[i * 4 + 2] = (i + Math.random()) / n; r[i * 4 + 3] = Math.random(); } g.setAttribute('R', new T.BufferAttribute(r, 4)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); return nuvens[n] = g; };
    const cor = h => { const c = parseInt(h.slice(1), 16); return new T.Vector3((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); };
    const chaoM = k => new T.ShaderMaterial({ ...mistura, uniforms: { uT: { value: 0 }, uS: { value: Math.random() * 40 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: BASE + `const float D=${D.toFixed(2)};void main(){vec2 p=vU;float r=length(p),t=uT;if(r>=1.)discard;float a=atan(p.y,p.x),e=1.-exp(-t*4.2);vec4 M=vec4(0.);vec3 L=vec3(0.);{${CHAO[k]}}float f=ss(D,D*.68,t)*ss(1.,.88,r)*ss(0.,.05,t);M.a=clamp(M.a,0.,1.)*f;gl_FragColor=vec4(M.rgb*M.a+clamp(L,0.,3.)*f,M.a);}` });
    const partM = p => new T.ShaderMaterial({ ...mistura, uniforms: { uT: { value: 0 }, uV: { value: p.v }, uH: { value: 800 }, uW: { value: p.w }, uD: { value: D }, uSolto: { value: p.f === 'gota' || p.f === 'faisca' ? 0 : 6.28 }, uMat: { value: p.mat || 0 }, uA: { value: p.a || 1 }, uC1: { value: cor(p.c[0]) }, uC2: { value: cor(p.c[1]) }, uC3: { value: cor(p.c[2]) } },
      // o começo e a vida saem antes, para a vida já valer no resto da conta
      vertexShader: VERT.replace('INI', () => MOVE[p.m].match(/^ini=[^;]+;vi=[^;]+;/)[0]).replace('MOVE', () => MOVE[p.m].replace(/^ini=[^;]+;vi=[^;]+;/, '')), fragmentShader: FRAG.replace('FORMA', () => FORMA[p.f]) });
    const num = (tipo, modo) => (TIPOS[tipo] || TIPOS['Clássica']).k + (modo === 'ruim' ? 20 : 0);
    function poe(tipo, modo, x, z, raio) {
      const k = num(tipo, modo), g = new T.Group(), c = new T.Mesh(quad, chaoM(k)); c.rotation.x = -Math.PI / 2; c.rotation.z = Math.random() * .8 - .4; c.position.y = .016 + vivos.length * .0008; c.scale.setScalar(raio); c.renderOrder = -2; g.add(c);
      for (const p of PART[k] || []) { const q = new T.Points(nuvem(p.n), partM(p)); q.frustumCulled = false; q.renderOrder = 300; q.scale.setScalar(raio / 3.6); g.add(q); }
      g.position.set(x, 0, z); cena.add(g); vivos.push(g); return g;
    }
    function passo(t, altura) { for (const g of vivos) for (const o of g.children) { o.material.uniforms.uT.value = t; if (o.material.uniforms.uH) o.material.uniforms.uH.value = altura * .5 * o.scale.x; } }
    function limpa() { for (const g of vivos.splice(0)) { cena.remove(g); for (const o of g.children) o.material.dispose(); } }
    return { poe, passo, limpa };
  }
  motor.TIPOS = TIPOS; motor.D = D; motor.corpo = corpo; motor.pouso = pouso; motor.suave = suave; motor.lomba = lomba;
  return motor;
})();
if (typeof window !== 'undefined') window.DadosFx = DadosFx;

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
    'Criação': { nome: 'Nebulosa', casca: '#1c1458', op: 0.6, nucleo: 'nebulosa', cores: ['#ff5ab4', '#7a5aff', '#3ad8ff'], num: 'prata', iri: 0.45 },
    ...DadosPele.LISTA   // 0.30.0: um design por elemento e os especiais (material em dados-pele.js)
  };
  const NUM = { ouro: ['#fff3c4', '#e6b75a', '#a8762c', '#1a0806'], cobre: ['#ffd8b8', '#d47e4e', '#8a3c1e', '#200a04'], prata: ['#ffffff', '#dfe4ee', '#8a93a6', '#0c1018'], marfim: ['#fffdf4', '#f3e7cc', '#cdb890', '#1c0206'], tinta: ['#33241a', '#1a100a', '#0a0503', '#f6ecd4'], vinho: ['#a01830', '#70101f', '#42060f', '#f8ead0'],
    fogo: ['#fffde8', '#ffdc5a', '#ff8a24', '#1c0602'], raio: ['#ffffff', '#c4f8ff', '#4acaff', '#0a0622'], azul: ['#1c5478', '#0f3854', '#082236', '#f4fdff'], sol: ['#a8700e', '#7c4c08', '#4e2c02', '#fffaf0'], lilas: ['#ffffff', '#e0c8ff', '#a268ff', '#0c0418'], verde: ['#f4ffd8', '#b4e04a', '#5a9a1c', '#0c1602'] };
  const TINTA = /tinta|vinho|azul|sol/;
  const NOMES_NUM = { ouro: 'Ouro', prata: 'Prata', cobre: 'Cobre', marfim: 'Marfim', tinta: 'Nanquim', vinho: 'Vinho', fogo: 'Fogo', raio: 'Raio', azul: 'Azul', sol: 'Bronze', lilas: 'Lilás', verde: 'Verde' };
  /* saco de dados do jogador (0.30.0): {por: {d20: design}, num, bom, ruim, salvos: [{n, d, por, num, bom, ruim}], at}; o design geral continua em 'ficha:dado' */
  // alheio = saco de outra pessoa da sala do mapa, só enquanto o dado dela é montado (com())
  let alheio = null; const com = (s, f) => { const a = alheio; alheio = s || null; try { return f(); } finally { alheio = a; } };
  const saco = () => { if (alheio) return alheio; try { return JSON.parse(localStorage.getItem('ficha:saco')) || {}; } catch (e) { return {}; } };
  const poeSaco = s => { s.at = Date.now(); try { localStorage.setItem('ficha:saco', JSON.stringify(s)); } catch (e) { /* sem espaço */ } if (window.Prefs) Prefs.sobe(); };
  const prefEstilo = () => { if (alheio) return alheio.d; try { return localStorage.getItem('ficha:dado') || 'auto'; } catch (e) { return 'auto'; } };
  const nomeEstilo = () => { const p = prefEstilo(); return p !== 'auto' && ESTILOS[p] ? p : (ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão'); };
  // design, cor dos números e animações de um tipo de dado
  const doDado = t => { const s = saco(), d = s.por && ESTILOS[s.por[t]] ? s.por[t] : nomeEstilo(), E = ESTILOS[d]; return { d, E, num: NUM[s.num] ? s.num : E.num }; };
  const efeito = (t, modo) => { const v = saco()[modo], E = doDado(t).E; return v === 'nada' || DadosFx.TIPOS[v] ? v : E.fx || (DadosFx.TIPOS[Object.keys(ESTILOS).find(k => ESTILOS[k] === E)] ? Object.keys(ESTILOS).find(k => ESTILOS[k] === E) : 'Clássica'); };
  // o que vai para os outros da sala e o que é aceito deles: só nomes que existem aqui
  const TEM = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const meuSaco = () => { const s = saco(); return { d: nomeEstilo(), por: s.por || {}, num: s.num || '', bom: s.bom || '', ruim: s.ruim || '' }; };
  const sacoBom = p => { p = p && typeof p === 'object' ? p : {}; const fx = v => v === 'nada' || TEM(DadosFx.TIPOS, v) ? v : '', por = {}; for (const t of TIPOS) if (p.por && TEM(ESTILOS, p.por[t])) por[t] = p.por[t]; return { d: TEM(ESTILOS, p.d) ? p.d : 'Padrão', por, num: TEM(NUM, p.num) ? p.num : '', bom: fx(p.bom), ruim: fx(p.ruim) }; };
  // muda quando qualquer coisa do saco muda: os dados da mesa se refazem
  const marcaSaco = () => { const s = saco(); return JSON.stringify([nomeEstilo(), s.por || 0, s.num || 0]); };
  const amostra = e => `background:radial-gradient(circle at 34% 30%,#fffc 0 6%,transparent 22%),radial-gradient(circle at 60% 64%,${e.nucleo === 'folha' ? (e.folha === 'holo' ? '#ff7ad8,#7ad8ff 30%,#ffe07a 55%' : e.folha[0] + ',' + e.folha[1] + ' 40%') : e.cores[0] + ',' + e.cores[1] + ' 45%'},transparent 75%),${e.casca}`;

  /* ---------- janela ---------- */
  const botao = document.createElement('button');
  botao.className = 'dadobtn'; botao.id = 'dadobtn'; botao.setAttribute('aria-label', 'Rolar dados');
  botao.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7M7.5 9.5 3 17M16.5 9.5 21 17"/></svg>';
  document.body.appendChild(botao);
  const caixa = document.createElement('div'); caixa.id = 'dados'; caixa.hidden = true;
  caixa.innerHTML = `<div class="dd-box caixa"><div class="dd-topo"><h2 class="titulo">Dados</h2><button class="dd-x dd-som" data-dd="som" id="ddSom"></button><button class="dd-x" data-dd="fechar" aria-label="Fechar">✕</button></div>
    <div class="dd-mesa" id="ddMesa"><canvas id="ddTela"></canvas><p class="dd-dica" id="ddDica">Toque nos dados abaixo para escolher e depois em Rolar.</p></div><div class="dd-res vazio" id="ddRes"><small>Escolha os dados e role</small></div>
    <button type="button" class="dd-abre" data-dd="saco" id="ddSaco" aria-expanded="false"></button><div id="ddSacoCx" hidden></div>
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
  // miniaturas prontas (dados/amostras.webp, feitas por ferramentas/dados_amostras.py): uma por design, na ordem de ESTILOS
  const ORDEM = Object.keys(ESTILOS), AM = '../dados/amostras.webp', foto = k => `background:url(${AM}) ${(ORDEM.indexOf(k) * 100 / (ORDEM.length - 1)).toFixed(3)}% 0/${ORDEM.length * 100}% 100% no-repeat`;
  const nomeDe3 = (k, E) => k === 'auto' ? 'Do tema' : E.nome;
  /* ---------- o saco de dados: a mesma tela na bandeja do aplicativo e na janela do mapa ----------
     monta(caixa, {ver(tipo, modo), mudou()}): quem recebe mostra a prévia do seu jeito. Nada aqui rola dado. */
  const Saco = (() => {
    const DE = ['d20', 'd12', 'd10', 'd100', 'd8', 'd6', 'd4', 'd3']; let quem = '', al = null, op = null;
    const GR = [['el', 'Elementos'], ['es', 'Especiais'], ['re', 'Resinas']];
    const atual = () => { const s = saco(); return quem ? (s.por && s.por[quem]) || '' : prefEstilo(); };
    const opFx = (modo, s) => [['', 'Do dado'], ...Object.keys(DadosFx.TIPOS).map(k => [k, k]), ['nada', 'Nenhuma']].map(([k, n]) => `<button type="button" data-sc="${modo}" data-v="${k}" class="${(s[modo] || '') === k ? 'on' : ''}" aria-pressed="${(s[modo] || '') === k}"${k && k !== 'nada' ? ` title="${DadosFx.TIPOS[k].d.split(' · ')[modo === 'bom' ? 0 : 1]}"` : ''}>${k && k !== 'nada' ? `<i style="--k:#${DadosFx.TIPOS[k][modo === 'bom' ? 'luz' : 'sombra'].toString(16).padStart(6, '0')}"></i>` : ''}${n}</button>`).join('');
    function desenha() {
      if (!al) return; const s = saco(), at = atual(), por = s.por || {}, sv = s.salvos || [], rol = [...al.querySelectorAll('[data-rol]')].map(e => e.scrollLeft);
      const des = (k, E, n = E.nome) => `<button type="button" data-sc="des" data-v="${k}" class="${at === k ? 'on' : ''}" aria-pressed="${at === k}"><i style="${foto(ESTILOS[k] ? k : nomeEstilo())}"></i><span>${n}</span></button>`;
      const grupo = g => (g === 're' ? (quem ? '' : `<button type="button" data-sc="des" data-v="auto" class="${at === 'auto' ? 'on' : ''}" aria-pressed="${at === 'auto'}"><i style="${foto(ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão')}"></i><span>${op.auto || 'Do tema'}</span></button>`) : '') + ORDEM.filter(k => (ESTILOS[k].gr || 're') === g).map(k => des(k, ESTILOS[k])).join('');
      al.innerHTML = `<div class="dd-sc"><div class="dd-sc-q" data-rol role="group" aria-label="Qual dado mudar">${[['', 'Todos'], ...DE.map(d => [d, d])].map(([k, n]) => `<button type="button" data-sc="quem" data-v="${k}" class="${quem === k ? 'on' : ''}" aria-pressed="${quem === k}"><i style="${foto(k && ESTILOS[por[k]] ? por[k] : nomeEstilo())}"></i><span>${n}</span></button>`).join('')}</div>
        <div class="dd-sc-ver"><button type="button" data-sc="ver" data-v="bom">Ver acerto crítico</button><button type="button" data-sc="ver" data-v="ruim">Ver falha crítica</button></div>
        ${quem ? `<p class="dd-sc-p">Só o ${quem} muda. ${por[quem] ? '<button type="button" data-sc="igual">Voltar a ser igual aos outros</button>' : 'Agora ele é igual aos outros.'}</p>` : Object.keys(por).length ? `<p class="dd-sc-p">${Object.keys(por).join(', ')} com design próprio. <button type="button" data-sc="iguais">Deixar todos iguais</button></p>` : ''}
        ${GR.map(([g, n]) => `<h4>${n}</h4><div class="dd-sc-g">${grupo(g)}</div>`).join('')}
        <h4>Números</h4><div class="dd-sc-n">${[['', 'Do dado'], ...Object.keys(NOMES_NUM).map(k => [k, NOMES_NUM[k]])].map(([k, n]) => `<button type="button" data-sc="num" data-v="${k}" class="${(s.num || '') === k ? 'on' : ''}" aria-pressed="${(s.num || '') === k}"><b${k ? ` style="background:linear-gradient(${NUM[k][0]},${NUM[k][1]} 50%,${NUM[k][2]});-webkit-text-stroke:0 #000;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 1px ${NUM[k][3]}) drop-shadow(0 0 1px ${NUM[k][3]})"` : ''}>20</b><span>${n}</span></button>`).join('')}</div>
        <h4>Acerto crítico</h4><div class="dd-sc-f">${opFx('bom', s)}</div><h4>Falha crítica</h4><div class="dd-sc-f">${opFx('ruim', s)}</div>
        <h4>Meus sacos</h4><form class="dd-sc-s"><input type="text" maxlength="24" placeholder="Nome deste saco" aria-label="Nome deste saco"><button type="submit">Guardar</button></form>
        ${sv.length ? `<div class="dd-sc-l">${sv.map((v, i) => `<span class="${mesmo(v, s) ? 'on' : ''}"><button type="button" data-sc="usa" data-v="${i}"><i style="${foto(ESTILOS[v.d] ? v.d : nomeEstilo())}"></i>${escH(v.n)}</button><button type="button" data-sc="apaga" data-v="${i}" aria-label="Apagar ${escH(v.n)}">✕</button></span>`).join('')}</div>` : ''}</div>`;
      al.querySelectorAll('[data-rol]').forEach((e, i) => { e.scrollLeft = rol[i] || 0; });
    }
    const escH = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const mesmo = (v, s) => v.d === prefEstilo() && JSON.stringify(v.por || {}) === JSON.stringify(s.por || {}) && (v.num || '') === (s.num || '') && (v.bom || '') === (s.bom || '') && (v.ruim || '') === (s.ruim || '');
    const geral = k => { try { localStorage.setItem('ficha:dado', k); } catch (e) { /* sem espaço */ } };
    function toca(b) {
      const a = b.dataset.sc, v = b.dataset.v, s = saco(); s.por = s.por || {}; let ver = '';
      if (a === 'quem') { quem = v; desenha(); op.ver(quem || 'd20', ''); return; }
      if (a === 'ver') { op.ver(quem || 'd20', v); return; }
      if (a === 'des') { if (quem) s.por[quem] = v; else geral(v); }
      if (a === 'igual') delete s.por[quem]; if (a === 'iguais') s.por = {};
      if (a === 'num') s.num = v; if (a === 'bom' || a === 'ruim') { s[a] = v; ver = v === 'nada' ? '' : a; }
      if (a === 'usa') { const q = s.salvos[+v]; geral(q.d); Object.assign(s, { por: { ...q.por }, num: q.num || '', bom: q.bom || '', ruim: q.ruim || '' }); }
      if (a === 'apaga') s.salvos.splice(+v, 1);
      poeSaco(s); desenha(); op.mudou(); if (a !== 'apaga') op.ver(quem || 'd20', ver);
    }
    function guarda(n) { const s = saco(), v = { n: n.trim() || 'Saco ' + ((s.salvos || []).length + 1), d: prefEstilo(), por: { ...s.por }, num: s.num || '', bom: s.bom || '', ruim: s.ruim || '' }; s.salvos = [v, ...(s.salvos || []).filter(x => x.n !== v.n)].slice(0, 12); poeSaco(s); desenha(); }
    function monta(cx, o) { al = cx; op = o; quem = ''; if (!cx.dataset.sco) { cx.dataset.sco = 1; cx.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) { e.stopPropagation(); toca(b); } }); cx.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); guarda(cx.querySelector('.dd-sc-s input').value); }); cx.addEventListener('keydown', e => e.stopPropagation()); } desenha(); }
    return { monta, desenha, get quem() { return quem; } };
  })();
  function desenhaEstilos() { const b = $d('#ddSaco'), k = nomeEstilo(), n = Object.keys(saco().por || {}).length, on = !$d('#ddSacoCx').hidden; b.setAttribute('aria-expanded', on); b.innerHTML = `<i style="${foto(k)}"></i><span><b>Saco de dados</b><small>${on ? 'Toque para fechar' : ESTILOS[k].nome + (n ? ` e ${n} com design próprio` : '')}</small></span><svg viewBox="0 0 24 24"><path d="${on ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'}"/></svg>`; }
  // a bandeja abre o saco no lugar da montagem, com a mesa e o dado de amostra à vista
  function abreSaco(on) { const c = $d('#ddSacoCx'); c.hidden = !on; $d('.dd-box').classList.toggle('no-saco', on); if (R && !on && !rolando) paraFx(); if (R) { tamanho(); render(); } desenhaEstilos(); if (on) Saco.monta(c, { ver: verDado, mudou() { desenhaEstilos(); if (R && !rolando) reestiliza(); } }); else if (R && !rolando) { paraFx(); if (R.amostra) { vitrine(); render(); } } }
  /* mostra um dado (não é rolagem): o de valor máximo ou, na falha, o 1; modo '' = só o dado */
  const alvoDe = (t, modo) => { const vis = t === 'd100' ? 'd10x' : t, max = t === 'd100' ? '90' : t === 'd10' ? '0' : +t.slice(1), min = t === 'd100' ? '00' : t === 'd10' ? '1' : 1; return { t, vis, v: modo === 'ruim' ? min : max }; };
  async function verDado(t, modo) { if (rolando) return; await carregar(); prepara(); R.dados.forEach(d => tira(d.g)); R.dados = []; vitrine(alvoDe(t, modo)); render(); if (modo && !semMov()) encena([{ g: R.amostra, r: modo, k: efeito(t, modo) }], { vivo: () => !caixa.hidden && !rolando, raio: 3.4 }); }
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
    if (a === 'saco' && !rolando) abreSaco($d('#ddSacoCx').hidden);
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
    carregar().then(() => { prepara(); if (!R.dados.length) vitrine(); else if (R.estilo !== marcaSaco()) reestiliza(); render(); }).catch(() => { $d('#ddDica').textContent = 'Não consegui carregar os dados 3D neste aparelho.'; });
  }
  function fechar() { Som.para(); if (!$d('#ddSacoCx').hidden) abreSaco(false); caixa.hidden = true; document.body.classList.remove('dados-abertos'); }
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
    return { vivo: () => !!A && A.state === 'running', ligado, busca, prepara, toca, lance, para, relogio: () => A && buf ? { agora: A.currentTime, atraso: Math.min(.25, A.outputLatency || A.baseLatency || 0) } : null };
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
    const ouro = new T.PointLight(0xffc46a, 18, 30); ouro.position.set(5, 6, -3); scene.add(ouro); DadosPele.runas('../fontes/livro/AlmasImpuras-Simbolos.woff2');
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
    R = { contato, renderer, scene, camera, sol, ouro, fx: DadosFx(T, scene), chao, borda, dados: [], modelos: {}, vista: null };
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
  const render = () => { if (!R) return; DadosPele.relogio.value = performance.now() / 1000 % 3600; const l = R.dados.map(d => d.g); if (R.amostra) l.push(R.amostra);
    for (const g of l) { const s = g.userData.contato, y = g.position.y - g.userData.m.raio, e = g.userData.m.sol.raio * (2.1 + y * .5); s.position.set(g.position.x, .012, g.position.z); s.scale.set(e, e, 1); s.material.opacity = .8 * Math.exp(-Math.max(0, y) * 1.3) * (g.userData.luzChao ?? 1); if (s.parent !== R.scene) R.scene.add(s); }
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
  function textura(txt, metal, runa) {
    const k = String(txt), ch = k + '|' + metal + '|' + (runa || ''); if (texCache[ch]) return texCache[ch];
    const [c0, c1, c2, borda] = NUM[metal] || NUM.ouro;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = `400 ${k.length > 2 ? 52 : k.length > 1 ? 64 : 80}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const gr = x.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
    // a runa do elemento atrás do número, só na face do valor máximo
    if (runa) { x.save(); x.font = "118px 'Almas Runas'"; x.globalAlpha = .42; x.fillStyle = gr; x.fillText(runa, 64, 68); x.restore(); }
    x.lineJoin = 'round'; x.strokeStyle = borda;
    // tinta escura sobre dado claro: traço cheio e só um halo claro em volta
    if (TINTA.test(metal)) { x.globalAlpha = .5; x.lineWidth = 9; x.strokeText(k, 64, 68); x.globalAlpha = 1; x.strokeStyle = gr; x.lineWidth = 3; } else x.lineWidth = 9;
    x.strokeText(k, 64, 68);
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
  // número gravado de uma face, com a cor e a runa do dado
  const numDe = (g, txt, fi) => textura(txt, g.userData.num, fi === g.userData.alto && g.userData.runa);
  function criaDado(tipo, rotTipo, t = tipo) {
    const m = modelo(tipo === 'd10x' ? 'd10' : tipo), rot = rotTipo === 'd10x' ? m.rot.map(v => v + '0') : m.rot;
    const { d: nome, E, num } = doDado(t), folha = E.nucleo === 'folha', maior = rotTipo === 'd10x' ? '90' : tipo === 'd10' ? '0' : String(Math.max(...rot)), alto = tipo === 'd3' ? -1 : rot.findIndex(v => String(v) === maior), runa = document.fonts && document.fonts.check("20px 'Almas Runas'") && E.runa;
    const tinta = TINTA.test(num), g = new T.Group(); if (E.k) m.pele = m.pele || DadosPele.geometria(T, m);
    // dentro: as inclusões (um pouco de luz própria, para aparecerem através da resina)
    const tex = E.k ? null : nucleoTex(nome);
    const nucleo = E.k ? new T.Mesh(m.geo, new T.MeshBasicMaterial()) : new T.Mesh(nucleoGeo(tipo === 'd10x' ? 'd10' : tipo, m), new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex,
      emissiveIntensity: folha ? 0.34 : 0.2, transparent: true, roughness: folha ? 0.25 : 0.5, metalness: folha ? 0.5 : 0, iridescence: folha ? 1 : 0, iridescenceIOR: 1.8 }));
    nucleo.renderOrder = 1; nucleo.visible = !E.k; g.add(nucleo);
    // fora: a casca de resina, translúcida, com verniz e reflexos
    const cor = new T.Color(E.casca); if (rotTipo === 'd10x') cor.multiplyScalar(0.78);
    const corpo = E.k ? new T.Mesh(m.pele, DadosPele.material(T, E, rotTipo === 'd10x' ? .7 : 1)) : new T.Mesh(m.geo, new T.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: E.op, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
      iridescence: E.iri || 0, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 620], specularIntensity: 1, envMapIntensity: 1.6, flatShading: true, depthWrite: false }));
    corpo.castShadow = true; corpo.renderOrder = 2; g.add(corpo);
    // d4: cada face mostra três números, um por ponta; o da ponta de cima é o resultado
    const nums = tipo === 'd4' ? m.faces.flatMap(f => f.vs.map(v => ({ n: f.n, c: f.c.clone().lerp(v, .47), up: v.clone().sub(f.c), t: 1 + m.F.findIndex(g => !g.v.some(i => m.V[i].distanceTo(v) < 1e-3)) })))
      : m.faces.map((f, i) => ({ n: f.n, c: f.c, up: f.up, t: rot[i] }));
    nums.forEach((f, i) => {
      const s = m.lado * (tipo === 'd6' || tipo === 'd3' ? 1.05 : 1.38);
      const plano = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: textura(f.t, num, i === alto && tipo !== 'd4' && runa), transparent: true, roughness: tinta ? .95 : 0.3, metalness: tinta ? 0 : 0.75, envMapIntensity: tinta ? .1 : 1.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
      plano.position.copy(f.c).addScaledVector(f.n, 0.004); plano.renderOrder = 3;
      // orienta o plano: normal da face e o "para cima" do número
      const z = f.n.clone(), y = f.up.clone().projectOnPlane(z).normalize(), x = new T.Vector3().crossVectors(y, z);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      g.add(plano);
    });
    const contato = new T.Mesh(R.contato.geo, new T.MeshBasicMaterial({ map: R.contato.tex, transparent: true, depthWrite: false })); contato.rotation.x = -Math.PI / 2; contato.renderOrder = -1;
    g.userData = { m, rot, contato, num, runa, alto };
    return g;
  }
  // troca o estilo dos dados que estão na mesa (mesma posição e mesma face para cima)
  function reestiliza() {
    if (!R) return; paraFx();
    R.estilo = marcaSaco();
    if (!R.dados.length) { vitrine(); render(); return; }
    R.dados.forEach(d => { const g = criaDado(d.vis, d.vis, d.t); g.position.copy(d.g.position); g.quaternion.copy(d.g.quaternion); tira(d.g); R.scene.add(g); d.g = g; trocaNum(d); });
    render();
  }
  // mesa vazia: um d20 de amostra no meio, com o 20 para cima, para ver o estilo
  function vitrine(o = { vis: 'd20', t: 'd20', v: 20 }) {
    paraFx();
    R.estilo = marcaSaco();
    if (R.amostra) tira(R.amostra);
    const g = criaDado(o.vis, o.vis, o.t), m = g.userData.m;
    g.quaternion.copy(qFinal(m, Math.max(0, m.rot.findIndex(v => v + (o.vis === 'd10x' ? '0' : '') === String(o.v))), o.vis === 'd4')); g.position.set(0, m.raio, 0); g.userData.tipo = o.t;
    if (o.t === 'd20' && conta({ t: 'd20', val: +o.v }) !== +o.v) trocaNum({ g, t: 'd20', vis: 'd20', val: +o.v, fi: m.rot.indexOf(+o.v) });
    R.scene.add(g); R.amostra = g; arena(1); tamanho();
  }

  /* ---------- rolar ---------- */
  function qFinal(m, fi, d4) {
    const up = new T.Vector3(0, 1, 0), f = m.faces[fi];
    const q = new T.Quaternion().setFromUnitVectors(f.n, d4 ? new T.Vector3(0, -1, 0) : up);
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
    paraFx(); R.dados.forEach(d => tira(d.g)); R.dados = [];
    if (R.amostra) { tira(R.amostra); R.amostra = null; }
    R.estilo = marcaSaco();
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
      d.g = criaDado(d.vis, d.vis, d.t); const m = d.g.userData.m, q = L.q[i], n = (L.n - 1) * 7, fq = new T.Quaternion(q[n + 3], q[n + 4], q[n + 5], q[n + 6]);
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
    mostra(lista); aproxima(); reageApp();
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
  const trocaNum = d => { if (conta(d) === d.val || d.vis === 'd4') return; const m = d.g.children[2 + d.fi].material; m.map = numDe(d.g, String(conta(d)).replace('-', '−'), d.fi); if (m.emissiveMap) m.emissiveMap = m.map; m.needsUpdate = true; };
  /* ---------- acerto crítico e falha crítica (0.30.0) ----------
     L = [{g, r: 'bom' | 'ruim', k: tipo do efeito}]; tudo é conta do tempo e termina exatamente onde começou. o = {vivo(), cada(t), fim(), raio} */
  let vezFx = 0, luzFx = null;
  function paraFx() { vezFx++; if (R && R.fx) R.fx.limpa(); if (luzFx) { luzFx(); luzFx = null; } }
  function encena(L, o = {}) {
    paraFx(); L = L.filter(x => x.r && x.k !== 'nada'); if (!L.length || !R) return false; const eu = vezFx, F = R.fx, D = DadosFx.D, eixo = new T.Vector3(0, 1, 0), gira = new T.Quaternion(), t0 = performance.now(), ps = Math.max(.72, 1 - .03 * Math.max(0, L.length - 3));
    const B = L.map(({ g, r, k }) => { const m = g.userData.m; F.poe(k, r, g.position.x, g.position.z, (o.raio || 3.7) * ps * (m.sol.raio / 1.2 * .4 + .6)); return { g, r, k, p: g.position.clone(), q: g.quaternion.clone(), e: g.children.map(c => c.material.emissiveIntensity) }; });
    const O = R.ouro, l0 = { c: O.color.clone(), i: O.intensity, p: O.position.clone() }, um = B[0], cor = new T.Color(DadosFx.TIPOS[um.k][um.r === 'bom' ? 'luz' : 'sombra']);
    const volta = () => { O.color.copy(l0.c); O.intensity = l0.i; O.position.copy(l0.p); for (const b of B) { b.g.position.copy(b.p); b.g.quaternion.copy(b.q); b.g.scale.setScalar(1); b.g.userData.luzChao = 1; b.g.children.forEach((c, i) => { if (b.e[i] !== undefined) c.material.emissiveIntensity = b.e[i]; }); } }; luzFx = volta;
    const passo = () => {
      if (eu !== vezFx) return; if (o.vivo && !o.vivo()) return paraFx(); const t = (performance.now() - t0) / 1000; if (t >= D) { paraFx(); if (o.cada) o.cada(D, true); render(); if (o.fim) o.fim(); return; }
      B.forEach((b, i) => { const c = DadosFx.corpo(b.k, b.r, t); b.g.position.set(b.p.x + c.treme * Math.sin(t * 57 + i), b.p.y + c.y, b.p.z + c.treme * Math.cos(t * 49 + i)); b.g.quaternion.copy(b.q); if (c.giro) b.g.quaternion.premultiply(gira.setFromAxisAngle(eixo, c.giro)); b.g.scale.setScalar(c.esc); b.g.userData.luzChao = 1 - .75 * DadosFx.lomba(t, 0, .3, D - .6, D); b.g.children.forEach((m, j) => { if (b.e[j] !== undefined) m.material.emissiveIntensity = b.e[j] * c.luz; }); });
      const v = DadosFx.lomba(t, 0, .22, .9, D * .95) * (um.r === 'bom' ? 1 : .6); O.color.copy(l0.c).lerp(cor, Math.min(1, v * 1.6)); O.intensity = l0.i * (1 + 2.6 * v); O.position.copy(l0.p).lerp(eixo.set(um.p.x, 4.2, um.p.z - 1.6), Math.min(1, v * 1.4)); eixo.set(0, 1, 0);
      F.passo(t, R.renderer.domElement.height); if (o.cada) o.cada(t); if (R.dados.length) ordena(); render(); requestAnimationFrame(passo); };
    requestAnimationFrame(passo); return true;
  }
  const semMov = () => matchMedia('(prefers-reduced-motion:reduce)').matches, calmoApp = () => semMov() || !!(window.Config && Config.desempenho() === 'on');
  // na bandeja do aplicativo: valor máximo = acerto, 1 = falha (no d100, os dois dados juntos)
  function reageApp() {
    if (calmoApp()) return; const L = []; R.dados.forEach((d, i) => { let v = d.val; const n = +d.t.slice(1); if (d.t === 'd100') v = (d.par ? R.dados[i - 1].val + d.val : d.val + R.dados[i + 1].val) || 100; const r = v === n ? 'bom' : v === 1 ? 'ruim' : ''; if (r) L.push({ g: d.g, r, k: efeito(d.t, r) }); });
    encena(L, { vivo: () => !caixa.hidden && !rolando, raio: 3.4 });
  }
  function mostra(lista) {
    R.dados.forEach(trocaNum);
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
    if (caixa.hidden) abrir(); if (!$d('#ddSacoCx').hidden) abreSaco(false);
    $d('#ddMod').value = mod; desenhaPool();
    await carregar(); rolar();
  }
  // só para ferramentas/dados_amostras.py: o d20 do design k sozinho, com fundo transparente
  async function retrato(k) { await carregar(); prepara(); localStorage.setItem('ficha:dado', k); vitrine(); const s = [R.chao, R.sol, ...R.borda.flat()], g = R.amostra; [R.chao, ...R.borda.flat()].forEach(m => { m.visible = false; }); g.userData.luzChao = 0; g.quaternion.copy(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -.16)).multiply(qFinal(g.userData.m, g.userData.m.rot.indexOf(20)));
    const f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: new T.Color(ESTILOS[k].casca).multiplyScalar(.3), side: T.BackSide })); g.add(f); render(); const u = R.renderer.domElement.toDataURL(); s.forEach(m => { m.visible = true; }); return u; }
  /* Dados sobre o mapa: trecho encaixado por mapa/build.py dentro de src/dados3d.js (usa o mesmo motor, resinas, sons e física).
     Tela transparente por cima do mapa e por baixo das barras; os dados entram por baixo, batem nas bordas da área livre e só deixam a sombra.
     Lance do alto (pedido do dono): grandes perto de quem olha, caem girando, quicam, levantam faíscas e tremem o mapa; efeitos em golpes().
     Só desenha durante o lance e uma vez ao parar. sorteia(n) = crypto; rola(lista [{l lados, val, fora, de}], area em pixels).
     de = {id, nome, cor, saco}: dado de outra pessoa da sala, com o desenho dela, um anel da cor dela e o nome por cima (#dadosnomes) quando para. */
  const Mesa = (() => {
    const MAX = 20, FIS = { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 2, 3: 1 }, tela = $d('#ddTela'); let pronta = null, vez = 0, some = 0, ult = null, guarda = null, ocupado = false, base = null, aneis = [], pontos = null; const mapa = document.querySelector('#tela');
    const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    function liga() {
      return pronta || (pronta = carregar().then(() => { prepara(); tela.id = 'dadosmesa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela); R.chao.visible = false; R.borda.forEach(b => b.forEach(m => { m.visible = false; }));
        R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); const s = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .42 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.scene.add(s); R.camera.near = 1; R.camera.far = 400; R.sol.position.multiplyScalar(7); R.sol.shadow.camera.near = 20; R.sol.shadow.camera.far = 180; faz(); aquece(); }).catch(e => { pronta = null; throw e; }));
    }
    // um dado escondido segura os programas da placa de vídeo prontos: o primeiro lance não engasga
    function aquece() { if (guarda) limpaDado(guarda); R.estilo = marcaSaco(); arruma({ x: 0, y: 0, w: innerWidth, h: innerHeight }, 1); guarda = dado('d20'); R.dados = [{ g: guarda }]; guarda.position.set(0, 1, 0); tela.style.opacity = 0; render(); R.dados = []; R.scene.remove(guarda.userData.contato); guarda.visible = false; render(); }
    function limpaDado(g) { tira(g); if (g.userData.marca) { R.scene.remove(g.userData.marca); g.userData.marca.material.dispose(); } g.children.forEach((m, i) => { m.material.dispose(); if (i > 1 && m.geometry !== g.userData.m.geo) m.geometry.dispose(); }); g.userData.contato.material.dispose(); }
    // sobre o mapa, a resina precisa de um fundo próprio: a parte de trás do dado, escura e sem transparência
    function dado(vis, t = vis) { const g = criaDado(vis, vis, t), c = new T.Color(doDado(t).E.casca).multiplyScalar(.2), f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: c, side: T.BackSide })); g.add(f); R.scene.add(g);
      // número maior e com luz própria, miolo mais escuro: sobre o mapa o valor precisa ser lido de longe
      g.children.forEach((p, i) => { const m = p.material; if (!i) { m.color.setScalar(.5); m.emissiveIntensity *= .45; } else if (i > 1 && m.map) { p.scale.setScalar(vis === 'd20' ? 1.42 : vis === 'd4' ? 1.15 : 1.25); m.metalness = .35; m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .6; } }); return g; }
    function arruma(a, n) {
      topo = a.y;
      const W = innerWidth, H = innerHeight, c = R.camera; let px = Math.max(26, Math.min(38, Math.min(W, H) / 13)); const mz = n > 12 ? 10 : 7.5, X = () => Math.max(3.6, Math.min(11, a.w / 2 / px)), Z = () => Math.max(3.6, Math.min(mz, a.h / 2 / px)), pede = (9 + 3.1 * n) * (1 + Math.max(0, n - 12) * .13); while (X() * Z() < pede && px > 13) px *= .96;
      R.X = X(); R.Z = Z(); R.renderer.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix();
      const D = H / (2 * px * Math.tan(Math.PI / 12)), x = (W / 2 - a.x - a.w / 2) / px, z = (H / 2 - a.y - a.h / 2) / px; c.position.set(x, D * .985, z + D * .17); c.lookAt(x, 0, z); base = c.position.clone();
      // altura e ponto de saída: fora da tela, por baixo, mais ou menos no meio do caminho até os olhos
      R.alto = D * .56; R.saida = z + .17 * R.alto + H / 2 / px * (1 - R.alto / D) + 2;
      const s = R.sol.shadow.camera, k = Math.max(R.X, R.Z) + 6; Object.assign(s, { left: -k, right: k, top: k, bottom: -k }); s.updateProjectionMatrix();
    }
    // nome de quem rolou em cima do dado mais alto de cada pessoa, e um anel da cor dela embaixo de cada dado
    const nomes = document.createElement('div'); nomes.id = 'dadosnomes'; nomes.setAttribute('aria-hidden', 'true'); document.body.append(nomes);
    let topo = 0;   // o nome não vai para trás da barra do alto: perto dela, fica embaixo do dado
    // no acerto e na falha crítica o mapa escurece em volta do dado: num mapa claro, o efeito sumia
    const veu = document.createElement('div'); veu.id = 'dadosveu'; veu.setAttribute('aria-hidden', 'true'); document.body.append(veu); let veuT = 0;
    const semVeu = () => { clearTimeout(veuT); veu.classList.remove('on'); };
    function poeVeu(L) { const v = new T.Vector3(); let x = 0, y = 0; for (const { g } of L) { v.set(g.position.x, 0, g.position.z).project(R.camera); x += (v.x + 1) / 2 * innerWidth / L.length; y += (1 - v.y) / 2 * innerHeight / L.length; } veu.style.setProperty('--x', x.toFixed(0) + 'px'); veu.style.setProperty('--y', y.toFixed(0) + 'px'); veu.classList.add('on'); clearTimeout(veuT); veuT = setTimeout(semVeu, 2350); }
    const semNomes = () => { nomes.textContent = ''; };
    function assina() {
      semNomes(); const P = new Map(), v = new T.Vector3(); for (const d of R.dados) { if (!d.de) continue; const m = new T.Mesh(aneis[0].geometry, new T.MeshBasicMaterial({ map: aneis[0].material.map, transparent: true, depthWrite: false, color: new T.Color(d.de.cor) })); m.rotation.x = -Math.PI / 2; m.position.set(d.g.position.x, .016, d.g.position.z); m.scale.setScalar(d.g.userData.m.sol.raio * 1.38); m.renderOrder = -1; R.scene.add(m); d.g.userData.marca = m;
        const r = d.g.userData.m.sol.raio * 1.2, em = z => { v.set(d.g.position.x, 0, d.g.position.z + z).project(R.camera); return (1 - v.y) / 2 * innerHeight; }, y = em(-r), y2 = em(r), x = (v.x + 1) / 2 * innerWidth, p = P.get(d.de.id); if (!p || y < p.y) P.set(d.de.id, { x, y, y2, de: d.de }); }
      for (const p of P.values()) { const b = document.createElement('b'); b.textContent = p.de.nome; const alto = p.y - 34 < topo; if (alto) b.className = 'baixo'; b.style.cssText = `left:${Math.max(40, Math.min(innerWidth - 40, p.x)).toFixed(0)}px;top:${(alto ? p.y2 + 6 : p.y - 6).toFixed(0)}px;--k:${p.de.cor}`; nomes.append(b); }
    }
    const lista3 = l => { const o = []; for (const d of l) { if (!FIS[d.l] || o.length + FIS[d.l] > MAX) continue; const rot = t => modelo(t).rot, v = d.val;
      if (d.l === 100) o.push({ t: 'd100', vis: 'd10x', fi: rot('d10').indexOf(String(Math.floor(v % 100 / 10))), val: v, fora: d.fora, de: d.de }, { t: 'd100', vis: 'd10', fi: rot('d10').indexOf(String(v % 10)), val: v, fora: d.fora, de: d.de });
      else o.push({ t: 'd' + d.l, vis: 'd' + d.l, fi: d.l === 10 ? rot('d10').indexOf(String(v % 10)) : rot('d' + d.l).indexOf(v), val: v, fora: d.fora, de: d.de }); } return o; };
    function limpa(ja) { clearTimeout(some); semNomes(); semVeu(); if (!R || !R.dados.length) return; const v = vez, fim = () => { if (v !== vez) return; paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; render(); }; tela.style.opacity = 0; if (ja) fim(); else setTimeout(fim, 420); }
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
    let treme = true;   // o lance dos outros não sacode o mapa de quem está mexendo nele
    function golpes(G, t, cor = 0xffd58a, k = 1) {
      const p = pontos.geometry.attributes.position; let tx = 0, tz = 0, vivo = false; p.array.fill(-999);
      aneis.forEach((m, i) => { const g = G[i], d = g ? t - g.t : -1, D = .42 * k; m.visible = d >= 0 && d < D; if (d >= 0 && d < .7 * k) { vivo = true; for (let j = 0; j < 9; j++) { const a = g.s + j * .698, v = (5 + (j * 7 % 5) * 2.2) * g.f * k, e = d * 1.15; if (d < .6 * k) p.setXYZ(i * 9 + j, g.x + Math.cos(a) * (.7 + v * e), Math.max(.06, (9 + (j * 5 % 4) * 3) * g.f * e - 26 * e * e), g.z + Math.sin(a) * (.7 + v * e)); } }
        if (d >= 0 && d < .5) { const f = g.f * g.f * Math.exp(-d * 11); tx += f * Math.sin(d * 74 + g.s); tz += f * Math.cos(d * 66); }
        if (!m.visible) return; const e = 1 - Math.pow(1 - d / D, 3); m.position.set(g.x, .02 + i * .001, g.z); m.scale.setScalar(.7 + e * (1.3 + 2 * g.f) * k); m.material.opacity = (1 - d / D) * .85 * g.f; m.material.color.set(g.cor || cor); });
      p.needsUpdate = true; pontos.visible = vivo; tx = Math.max(-1, Math.min(1, tx)); tz = Math.max(-1, Math.min(1, tz)); R.camera.position.set(base.x + tx * .22, base.y, base.z + tz * .22); mapa.style.transform = treme && Math.abs(tx) + Math.abs(tz) > .02 ? `translate3d(${(tx * 5).toFixed(1)}px,${(tz * 5).toFixed(1)}px,0)` : ''; return vivo;
    }
    const quieto = () => { aneis.forEach(m => { m.visible = false; }); if (pontos) pontos.visible = false; mapa.style.transform = ''; if (base) R.camera.position.copy(base); };
    /* ---------- valor máximo e mínimo (pedido do dono): cada dado reage no fim do lance, com o efeito do saco do jogador (dados-fx.js) ----------
       reage(lados, valor) = 'bom' | 'ruim' | '' vem do mapa; ao pousar, o anel e as faíscas de golpes() na cor do efeito */
    let reage = (l, v) => v === l ? 'bom' : v === 1 ? 'ruim' : '';
    function cena(eu, L) {
      L = L.filter(x => x.r && x.k !== 'nada'); if (!L.length || calmo()) return; const cor = x => DadosFx.TIPOS[x.k][x.r === 'bom' ? 'luz' : 'sombra'];
      const G = L.flatMap((x, n) => DadosFx.pouso(x.k, x.r).map((t, i) => ({ t, x: x.g.position.x, z: x.g.position.z, f: x.r === 'bom' ? .8 : .55, s: n * 2 + i, cor: cor(x) }))).slice(0, 14); if (treme && navigator.vibrate && Som.ligado()) navigator.vibrate(L.some(x => x.r === 'bom') ? [30, 50, 60] : 120);
      poeVeu(L); encena(L, { raio: L.length > 3 ? 3.4 : 4.5, vivo: () => eu === vez, cada: (t, fim) => { golpes(G, t, 0xffd45a, 1.5); if (fim) quieto(); } });
    }
    const extremos = eu => cena(eu, R.dados.map(d => { const r = d.fora ? '' : reage(+d.t.slice(1), d.val); return { g: d.g, r, k: r && com(d.de && d.de.saco, () => efeito(d.t, r)) }; }));
    // prévia do saco de dados: um dado parado no meio da área livre, com ou sem o efeito. Não é rolagem: nada é sorteado nem anotado
    async function mostra(t, modo, area) {
      if (ocupado) return; const eu = ++vez; clearTimeout(some); await liga(); if (eu !== vez) return; paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== marcaSaco()) aquece(); arruma(area, 1); quieto(); semNomes(); semVeu(); treme = true;
      const o = alvoDe(t, modo), g = dado(o.vis, o.t), m = g.userData.m, fi = m.rot.findIndex(v => String(v) === String(o.vis === 'd10x' ? String(o.v)[0] : o.v)); g.quaternion.copy(qFinal(m, fi, o.vis === 'd4')); g.position.set(0, m.raio, 0); const d = { t: o.t, vis: o.vis, val: +o.v, fi, g }; if (o.t === 'd20') trocaNum(d); R.dados = [d];
      tela.style.opacity = 1; ordena(); render(); if (modo) cena(eu, [{ g, r: modo, k: efeito(t, modo) }]); some = setTimeout(() => limpa(), 3000);
    }
    async function lanca(lista, area, L) {
      const eu = ++vez, meu = lista.some(d => !d.de); ocupado = true; clearTimeout(some); semNomes(); semVeu(); mapa.style.transform = ''; treme = meu; const somP = Som.prepara(); await liga(); paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== marcaSaco()) aquece();
      arruma(area, lista.length); render(); tela.style.transition = 'none'; tela.style.opacity = 1; void tela.offsetWidth; tela.style.transition = '';
      const rel0 = await Promise.race([somP, new Promise(ok => setTimeout(ok, 500))]) && (meu || Som.vivo()) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .45 : .25; if (rel0) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05 });
      if (!L) { const o = { dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, alto: R.alto, saida: R.saida, sorte: () => sorte(4294967295) / 4294967296 };
        // do alto; se a pilha não assentar, o lance rasteiro do aplicativo; só em último caso, parados
        for (const alto of [R.alto, 0]) { const g = FisicaDados.passos({ ...o, alto }); let r = g.next(); while (!r.done) { if (eu !== vez) return false; const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); } L = r.value; if (L) break; } L = L || parados(lista); }
      const falta = maos * 1000 - (performance.now() - ini); if (rel0 && falta > 0) await new Promise(ok => setTimeout(ok, falta)); if (eu !== vez) return false;
      const v = new T.Vector3();
      lista.forEach((d, i) => { const o = { ...d, g: com(d.de && d.de.saco, () => dado(d.vis, d.t)), q: L.q[i] }, m = o.g.userData.m, n = (L.n - 1) * 7, fq = new T.Quaternion(o.q[n + 3], o.q[n + 4], o.q[n + 5], o.q[n + 6]), s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2, bom = -9;
        m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
        for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; o.sim = k; } } R.dados.push(o); });
      const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt, quadro = t => { const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
        for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f); qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); } ordena(); };
      const rel = Som.ligado() && (meu || Som.vivo()) ? Som.relogio() : null; if (rel && !calmo()) Som.lance(L, lista, rel.agora + .05);
      const G = calmo() ? [] : golpesDe(L, lista); let tremeu = false;
      const t0 = calmo() ? -1e9 : performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
      await new Promise(fim => { const passo = () => { if (eu !== vez) return fim(); const t = (performance.now() - t0) / 1000; quadro(Math.min(t, tFim)); if (t >= tFim) return fim(); golpes(G, t); if (!tremeu && G[0] && t >= G[0].t) { tremeu = true; if (meu && navigator.vibrate && Som.ligado()) navigator.vibrate(18); } render(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
      if (eu !== vez) return false;
      // regra do dono: no d20, 20 natural mostra 25 e 1 natural mostra −5; o dado que não conta fica apagado
      for (const d of R.dados) { const n = conta(d);
        if (d.vis !== 'd4') d.g.children.forEach((p, i) => { if (i > 1 && p.material.map) { const vale = i === 2 + d.fi; p.material.opacity = vale ? 1 : .38; p.material.emissiveIntensity = vale ? 1 : .2; if (vale) p.scale.multiplyScalar(1.12); } }); if (n !== d.val) trocaNum(d);
        if (d.fora) d.g.children.forEach(m => { m.material.color.multiplyScalar(.3); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= .25; if (m.material.envMapIntensity) m.material.envMapIntensity *= .25; }); }
      quieto(); assina(); render(); extremos(eu); ult = { lista, L }; ocupado = false; some = setTimeout(() => limpa(), 3000); return true;
    }
    const rola = (l, area) => { const t = lista3(l); return t.length ? lanca(t, area) : Promise.resolve(true); };
    addEventListener('resize', () => limpa(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) Som.para(); });
    // para os testes: só a conta do lance, sem mostrar
    const prova = (n, a) => { arruma(a, n); return FisicaDados.simula({ dados: Array(n).fill({ sol: modelo('d6').sol }), x: R.X, z: R.Z, alto: R.alto, saida: R.saida }); };
    return { meuSaco, sacoBom, regra(v, f) { regra20 = v; reage = f; }, prova, MAX, FIS, liga, sorteia: n => sorte(n) + 1, conta: (l, v) => conta({ t: 'd' + l, val: v }), rola: async (l, a) => { await liga(); return rola(l, a); }, rever: a => ult ? lanca(ult.lista, a, ult.L) : Promise.resolve(false), limpa, mostra, para() { vez++; ocupado = false; if (R) paraFx(); Som.para(); quieto(); limpa(true); semNomes(); semVeu(); }, get ocupado() { return ocupado; }, naMesa: () => R ? R.dados.length : 0, olha: () => R.dados.map(d => ({ t: d.t, val: d.val, nome: d.de && d.de.nome, saco: d.de && d.de.saco })),
      som(v) { if (v === undefined) return Som.ligado(); try { localStorage.setItem('ficha:som', v ? '1' : '0'); } catch (e) { /* sem espaço */ } if (v) Som.prepara().then(() => Som.toca('mesa', { g: .7 })); else Som.para(); } };
  })();
  window.Dados3D = { mesa: Mesa, abrir, fechar, conferir, rolarCom, ver: verDado, saco: Saco, designs: ORDEM, retrato, som: { ligado: Som.ligado } };
})();
