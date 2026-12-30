/* Mapa próprio · paredes, portas, luz e visão por personagem.
   Itens (camada 'parede', nunca vistos pela extensão):
     par {pts,fechado,tipo:'parede'|'porta'|'janela'|'cortina',aberta,tranca,secreta} · luz {luz:{r,f,cor,ang,dir,tremula,borda}} (ang = abertura da lanterna em graus, dir em radianos, borda 'dura' ou suave)
   Token: i.luz (a mesma coisa) e i.visao {esc} (enxerga; esc = casas de visão no escuro). Raios em casas.
   Cena: cena.luz {on,amb 0..1,lembra}. O explorado fica fora da cena, na loja 'explorado' do aparelho.
   Como desenha: cada olho e cada luz vira um polígono (só refeito quando ele, uma porta ou uma parede muda). Os polígonos vão para uma
   máscara com metade da resolução (rgb = luz, a = o que alguém do grupo vê) e uma passada multiplica o mapa por ela. */
const TIPOS_PAR = { parede: ['Parede', '#f6ebdd'], porta: ['Porta', '#ffb052'], janela: ['Janela', '#74c7ff'], cortina: ['Cortina', '#c795ff'] };
const veda = i => i.tipo === 'porta' ? !i.aberta : i.tipo !== 'janela', barra = i => i.tipo === 'porta' ? !i.aberta : i.tipo !== 'cortina';
const daParede = i => i.t === 'par' || i.t === 'luz';
const LZ = { v: 0, lista: [], ve: [], anda: [], caixa: [0, 0, 1, 1], ordem: null, cache: new Map(), olhos: [], luzes: [], fbo: null, exp: null, expDe: '', esq: 0 };
const luzCena = () => E.cena.luz || { on: false, amb: 0, lembra: true };
const luzLigada = () => !!luzCena().on;

/* ---------- paredes -> segmentos ---------- */
function cruza(ax, ay, bx, by, cx, cy, dx, dy) {   // onde A-B encontra C-D, como fração de A-B (ou -1)
  const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, k = rx * sy - ry * sx; if (Math.abs(k) < 1e-9) return -1;
  const t = ((cx - ax) * sy - (cy - ay) * sx) / k, u = ((cx - ax) * ry - (cy - ay) * rx) / k; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
}
function segmentos(L) { const o = []; for (const i of L) { const p = i.pts.map(q => paraMundo(i, q[0], q[1])); for (let k = 0; k < p.length - (i.fechado ? 0 : 1); k++) { const a = p[k], b = p[(k + 1) % p.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .5) o.push([a[0], a[1], b[0], b[1]]); } } return o; }
/* paredes que se cruzam no meio viram pedaços: assim todo canto é ponta de alguém */
function parte(S) {
  const cortes = S.map(() => []); for (let i = 0; i < S.length; i++) { const a = S[i], x0 = Math.min(a[0], a[2]), x1 = Math.max(a[0], a[2]), y0 = Math.min(a[1], a[3]), y1 = Math.max(a[1], a[3]); for (let j = i + 1; j < S.length; j++) { const b = S[j]; if (Math.min(b[0], b[2]) > x1 || Math.max(b[0], b[2]) < x0 || Math.min(b[1], b[3]) > y1 || Math.max(b[1], b[3]) < y0) continue; const t = cruza(...a, ...b); if (t < 0) continue; if (t > 1e-4 && t < 1 - 1e-4) cortes[i].push(t); const u = cruza(...b, ...a); if (u > 1e-4 && u < 1 - 1e-4) cortes[j].push(u); } }
  return S.flatMap((s, i) => { const c = cortes[i]; if (!c.length) return [s]; const q = [0, ...c.sort((a, b) => a - b), 1], o = []; for (let k = 1; k < q.length; k++) o.push([s[0] + (s[2] - s[0]) * q[k - 1], s[1] + (s[3] - s[1]) * q[k - 1], s[0] + (s[2] - s[0]) * q[k], s[1] + (s[3] - s[1]) * q[k]]); return o; });
}
function paredes() {
  const o = ordenados(); if (LZ.ordem === o) return LZ; LZ.ordem = o; const L = o.filter(i => i.t === 'par');
  if (LZ.cena !== E.cena || L.length !== LZ.lista.length || L.some((i, k) => i !== LZ.lista[k])) { LZ.cena = E.cena; LZ.lista = L; LZ.ve = parte(segmentos(L.filter(veda))); LZ.anda = segmentos(L.filter(barra)); LZ.v++; }
  const M = o.filter(i => i.camada === 'mapa' && i.t === 'img'), c = caixaMundo(M.length ? M : o.filter(i => i.t !== 'nev').slice(0, 400)), n = c[0] > c[2] ? [-1500, -1000, 1500, 1000] : [c[0] - 2 * G, c[1] - 2 * G, c[2] + 2 * G, c[3] + 2 * G]; if (n.some((v, k) => v !== LZ.caixa[k])) { LZ.caixa = n; LZ.v++; }
  return LZ;
}
/* caminho livre entre dois pontos? */
const livre = (a, b) => { for (const s of paredes().anda) if (cruza(a[0], a[1], b[0], b[1], s[0], s[1], s[2], s[3]) >= 0) return false; return true; };

/* ---------- polígono do que se vê a partir de um ponto ---------- */
/* raios só para as pontas das paredes; cada raio testa apenas as paredes da sua fatia do círculo */
const FATIAS = 96, VOLTA = Math.PI * 2;
function poligonoVisto(x, y, cx, S) {
  const X0 = cx[0] - x, Y0 = cx[1] - y, X1 = cx[2] - x, Y1 = cx[3] - y, L = [];
  const poe1 = (ax, ay, bx, by) => { const k = ax * by - ay * bx; if (Math.abs(k) < 1e-6) return; L.push(k > 0 ? [ax, ay, bx, by] : [bx, by, ax, ay]); };
  poe1(X0, Y0, X1, Y0); poe1(X1, Y0, X1, Y1); poe1(X1, Y1, X0, Y1); poe1(X0, Y1, X0, Y0);
  for (const s of S) {   // recorta no quadro
    let ax = s[0] - x, ay = s[1] - y; const dx = s[2] - s[0], dy = s[3] - s[1]; let a = 0, b = 1, fora = false;
    for (const [p, q] of [[-dx, ax - X0], [dx, X1 - ax], [-dy, ay - Y0], [dy, Y1 - ay]]) { if (p === 0) { if (q < 0) { fora = true; break; } } else { const t = q / p; if (p < 0) { if (t > a) a = t; } else if (t < b) b = t; } } if (fora || a >= b) continue;
    poe1(ax + dx * a, ay + dy * a, ax + dx * b, ay + dy * b);
  }
  const F = Array.from({ length: FATIAS }, () => []), R = [], fatia = a => Math.floor((a + Math.PI) / VOLTA * FATIAS);
  for (const s of L) { const a = Math.atan2(s[1], s[0]), b = Math.atan2(s[3], s[2]); R.push(a - 2e-5, a, a + 2e-5, b - 2e-5, b, b + 2e-5); let i = fatia(a - 1e-4), f = fatia(b + 1e-4); if (b < a) f += FATIAS; for (; i <= f; i++) F[(i % FATIAS + FATIAS) % FATIAS].push(s); }
  R.sort((a, b) => a - b); const o = []; let ant = -9;
  for (const a of R) {
    if (a - ant < 1e-6) continue; ant = a; const dx = Math.cos(a), dy = Math.sin(a); let m = 1e9;
    for (const [ax, ay, bx, by] of F[(fatia(a) % FATIAS + FATIAS) % FATIAS]) { const ex = bx - ax, ey = by - ay, k = dx * ey - dy * ex; if (k < 1e-12) continue; const t = (ax * ey - ay * ex) / k; if (t <= 0 || t >= m) continue; const u = (ax * dy - ay * dx) / k; if (u > -1e-6 && u < 1 + 1e-6) m = t; }
    if (m < 1e9) o.push([dx * m, dy * m]);
  }
  return o;
}
const FOLGA = 7;   // a luz entra um pouco na parede, para o desenho dela aparecer
/* guarda o polígono (e a malha na placa) de cada fonte até algo mudar */
function visto(id, x, y, cx) {
  const ch = `${x}|${y}|${LZ.v}|${cx}`; let c = LZ.cache.get(id); if (c && c.ch === ch) return c;
  const p = poligonoVisto(x, y, cx, LZ.ve), d = new Float32Array(p.length * 2 + 4); p.forEach(([a, b], k) => { const q = 1 + FOLGA / (Math.hypot(a, b) || 1); d[k * 2 + 2] = a * q; d[k * 2 + 3] = b * q; }); if (p.length) { d[p.length * 2 + 2] = d[2]; d[p.length * 2 + 3] = d[3]; }
  if (!c) { c = { v: gl.createVertexArray(), b: gl.createBuffer() }; LZ.cache.set(id, c); gl.bindVertexArray(c.v); gl.bindBuffer(gl.ARRAY_BUFFER, c.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  gl.bindBuffer(gl.ARRAY_BUFFER, c.b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); Object.assign(c, { ch, p, x, y, n: d.length / 2 }); LZ.contas = (LZ.contas || 0) + 1; return c;
}
const caixaDe = (x, y, r) => { const c = LZ.caixa; return [Math.max(c[0], x - r), Math.max(c[1], y - r), Math.min(c[2], x + r), Math.min(c[3], y + r)]; };
const naVista = (c, x, y) => c.p.length > 2 && noPoligono(c.p, x - c.x, y - c.y);
/* olhos e luzes deste instante, com os polígonos em dia */
function fontes() {
  paredes(); const olhos = [], luzes = [], usados = new Set(), c = LZ.caixa, cabe = i => i.x > c[0] && i.x < c[2] && i.y > c[1] && i.y < c[3];
  for (const i0 of ordenados()) {
    if (!i0.visao && !i0.luz) continue; const i = vivo(i0); if (!cabe(i)) continue;
    if (i.visao) { usados.add('o' + i.id); olhos.push({ i, c: visto('o' + i.id, i.x, i.y, c) }); }
    if (i.luz && (i.t !== 'luz' || i.vis)) { const l = i.luz, r = Math.max(l.r, l.f) * G + (i.t === 'img' ? Math.max(i.w, i.h) * i.s / 2 : 0); if (r <= 0) continue; usados.add('l' + i.id); luzes.push({ i, l, r, cl: r - Math.max(l.r, l.f) * G + l.r * G, dir: (l.dir || 0) + (i.t === 'img' ? i.r : 0), c: visto('l' + i.id, i.x, i.y, caixaDe(i.x, i.y, r)) }); }
  }
  for (const [k, q] of LZ.cache) if (!usados.has(k)) { gl.deleteVertexArray(q.v); gl.deleteBuffer(q.b); LZ.cache.delete(k); }
  LZ.olhos = olhos; LZ.luzes = luzes; LZ.vistos = new Map(); return LZ;
}
const escuroDe = o => (o.i.visao.esc || 0) * G, claridade = () => lim(luzCena().amb || 0, 0, 1);
function iluminado(x, y) { if (claridade() > .08) return true; return LZ.luzes.some(l => { const d = Math.hypot(x - l.i.x, y - l.i.y); if (d > l.r) return false; if (l.l.ang && l.l.ang < 360 && Math.abs(((Math.atan2(y - l.i.y, x - l.i.x) - l.dir) % VOLTA + VOLTA * 1.5) % VOLTA - Math.PI) > l.l.ang * Math.PI / 360) return false; return naVista(l.c, x, y); }); }
/* um ponto está à vista do grupo? */
const pontoVisto = (x, y) => LZ.olhos.some(o => (Math.hypot(x - o.i.x, y - o.i.y) <= Math.max(escuroDe(o), G * .75) || iluminado(x, y)) && naVista(o.c, x, y));
/* o que o jogador não vê: tokens fora da vista somem inteiros, com as barras e auras deles */
function escondido(i) {
  if (E.papel === 'mestre' || !luzLigada() || !i || i.visao || !(i.camada === 'personagem' || i.camada === 'montaria' || i.camada === 'acessorio')) return false; if (i.preso) { const d = itens().get(i.preso); if (d) return escondido(d); }
  const j = LZ.vistos && LZ.vistos.get(i.id); if (j !== undefined && !E.arrasto && !MV.size) return j; const v = vivo(i), r = Math.min(i.w || G, i.h || G) * i.s * .42; let o = !pontoVisto(v.x, v.y); for (let k = 0; o && k < 8; k++) o = !pontoVisto(v.x + Math.cos(k * .785) * r, v.y + Math.sin(k * .785) * r); if (LZ.vistos) LZ.vistos.set(i.id, o); return o;
}
/* desenho solto da extensão (magia, área) em lugar que ninguém vê */
function localEscondido(k) { if (E.papel === 'mestre' || !luzLigada()) return false; if (k.attachedTo) return escondido(itens().get(k.attachedTo)); const b = caixaKit(k), x = k.position.x, y = k.position.y, sx = k.scale.x, sy = k.scale.y; return ![[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8]].some(([a, c]) => pontoVisto(x + (b[0] + (b[2] - b[0]) * a) * sx, y + (b[1] + (b[3] - b[1]) * c) * sy)); }

/* ---------- desenho ---------- */
const VL = 'in vec2 a;uniform vec4 m;uniform vec2 o;out vec2 v;void main(){v=a;gl_Position=vec4(m.x*a.x+m.z*a.y+o.x,m.y*a.x+m.w*a.y+o.y,0.,1.);}', VQ = 'in vec2 a;out vec2 u;void main(){u=a+.5;gl_Position=vec4(a*2.,0.,1.);}';
function montaLuz() {
  // c = claro, r = alcance; entre os dois, penumbra. d/w = direção e meia abertura (cone)
  P.foco = prog(VL, `in vec2 v;out vec4 f;uniform vec3 k;uniform float c,r,d,w,e,h;
    void main(){float q=length(v);if(q>r)discard;float i=h>.5?mix(1.,e,step(c+.5,q))*(1.-smoothstep(r-3.,r,q)):mix(1.,e,smoothstep(c*.45,c*1.15+1.,q))*(1.-smoothstep(r*.72,r,q));
    if(w<3.14){float a=abs(mod(atan(v.y,v.x)-d+9.42477796,6.28318531)-3.14159265);i*=1.-(h>.5?smoothstep(w-.012,w,a):smoothstep(w-.07,w+.02,a));}f=vec4(k*i,1.);}`, 'm o k c r d w e h');
  P.veu = prog(VQ, `in vec2 u;out vec4 f;uniform sampler2D t,x;uniform vec2 px;uniform vec4 z;uniform vec2 g;
    vec4 b(vec2 q){return texture(t,q)*.28+(texture(t,q+px*vec2(1.5,.5))+texture(t,q+px*vec2(-.5,1.5))+texture(t,q+px*vec2(-1.5,-.5))+texture(t,q+px*vec2(.5,-1.5)))*.18;}
    void main(){vec4 m=b(u);vec3 l=min(m.rgb,1.);if(g.x>.5){f=vec4(mix(vec3(.46,.47,.54),vec3(1.),l)*mix(.66,1.,m.a),1.);return;}
    vec2 w=z.xy+u*z.zw;float e=w.x<0.||w.y<0.||w.x>1.||w.y>1.?0.:texture(x,w).r*g.y;f=vec4(max(l*m.a,vec3(.16,.175,.235)*e),1.);}`, 't x px z g');
  P.guarda = prog(VQ, 'in vec2 u;out vec4 f;uniform sampler2D t;void main(){vec4 m=texture(t,u);f=vec4(m.a*step(.1,max(m.r,max(m.g,m.b))),0.,0.,1.);}', 't');
  LZ.fbo = LZ.exp = LZ.tmp = null; LZ.expDe = ''; LZ.cache.clear();
}
function alvo(w, h) { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
const jogaFora = a => { if (a) { gl.deleteTexture(a.t); gl.deleteFramebuffer(a.f); } };
const TINTA = new Map(), tinta = h => { let c = TINTA.get(h); if (!c) { const [r, g, b] = cor(h), m = Math.max(r, g, b, .01); TINTA.set(h, c = [r, g, b].map(v => .62 + .38 * v / m)); } return c; };
/* desenha luzes e vistas no alvo atual, com a câmera KX/KY corrente (o = canto) */
function mascara(olhos, tudo, agora) {
  const a = claridade(), quad3 = (c, k, cl, r, e, d = 0, w = 4, dura = 0) => { usa(P.foco); gl.uniform1f(P.foco.h, dura); gl.uniform4f(P.foco.m, KX, 0, 0, KY); gl.uniform2f(P.foco.o, (c.x - LZ.ox) * KX, (c.y - LZ.oy) * KY); gl.uniform3f(P.foco.k, ...k); gl.uniform1f(P.foco.c, cl); gl.uniform1f(P.foco.r, r); gl.uniform1f(P.foco.e, e); gl.uniform1f(P.foco.d, d); gl.uniform1f(P.foco.w, w); gl.bindVertexArray(c.v); gl.drawArrays(gl.TRIANGLE_FAN, 0, c.n); };
  gl.clearColor(a ** 1.3, a ** 1.2, a, tudo ? 1 : 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); let anima = false;
  gl.colorMask(true, true, true, false);
  for (const l of LZ.luzes) { let k = tinta(l.l.cor || '#ffd9a0'), t = 1; if (l.l.tremula) { anima = true; const s = agora / 1000 + l.i.z * 1.7; t = 1 + .035 * Math.sin(s * 7.3) + .025 * Math.sin(s * 12.7 + 1); k = k.map(v => v * (.94 + .06 * Math.sin(s * 9.1))); } quad3(l.c, k, Math.max(1, l.cl * t), l.r * t, .42, l.dir, l.l.ang && l.l.ang < 360 ? l.l.ang * Math.PI / 360 : 4, l.l.borda === 'dura' ? 1 : 0); }
  for (const o of olhos) { const e = escuroDe(o); if (e > 0) quad3(o.c, [.5, .52, .58], e, e + G * .5, .6); quad3(o.c, [.42, .42, .45], G * .4, G * .95, .5); }
  if (!tudo) { gl.colorMask(false, false, false, true); for (const o of olhos) quad3(o.c, [1, 1, 1], 1e6, 1e6, 1); }
  gl.colorMask(true, true, true, true); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return anima;
}
function naTelaDeNovo() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); }
/* pedido do dono: quem carrega a luz ou enxerga aparece sempre inteiro, mesmo fora do facho; os outros tokens à vista não ficam cortados pela sombra */
function tokensInteiros(x0, y0, x1, y1) {
  const M = E.papel === 'mestre', T = [...itens().values()].filter(t => t.camada === 'teto' && t.vis); for (const i0 of ordenados()) {
    if (i0.t !== 'img' || i0.camada === 'mapa' || !i0.vis) continue; const dono = i0.visao || i0.luz; if (!dono && (M || (i0.camada !== 'personagem' && i0.camada !== 'montaria')) || escondido(i0)) continue;
    const i = vivo(i0), R = Math.max(i.w, i.h) * i.s; if (i.x + R < x0 || i.x - R > x1 || i.y + R < y0 || i.y - R > y1 || T.some(t => telhado(t) === 1 && dentro(t, i.x, i.y))) continue; const t = textura(i.im) || semTex(i); if (!t) continue;
    usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t); const g = !GE.foto && GE.get(i.id), ar = !GE.foto && LEV.get(i.id), k = (g ? g.k : 1) * (ar ? ar.k || 1 : 1); matriz(P.img, i.x, i.y, i.r + (ar ? ar.g : 0), i.w * i.s * k, i.h * i.s * k); gl.uniform1f(P.img.k, (dono ? 1 : .45) * (g ? g.a : 1)); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
/* ponto de girar a lanterna: aparece com o item sozinho na seleção */
function alcaLuz(i) { if (!i || i.trav || !i.luz || !(i.luz.ang < 360) || !mexeEm(i) || E.sel.size !== 1 || !(Ferr.nome === 'mover' || paredeSel())) return null; const a = (i.luz.dir || 0) + (i.t === 'img' ? i.r : 0), b = i.t === 'img' ? Math.max(i.w, i.h) * i.s / 2 : 0, d = b + 80 / cam().z; return { de: [i.x + Math.cos(a) * b, i.y + Math.sin(a) * b], p: [i.x + Math.cos(a) * d, i.y + Math.sin(a) * d], a }; }
/* chamado por pinta(): devolve verdadeiro se há chama tremulando */
function pintaLuz(x0, y0, x1, y1, agora) {
  const M = E.papel === 'mestre', w = Math.max(2, tela.width >> 1), h = Math.max(2, tela.height >> 1); if (!LZ.fbo || LZ.fbo.w !== w || LZ.fbo.h !== h) { jogaFora(LZ.fbo); LZ.fbo = alvo(w, h); }
  // mestre: vê tudo; com um personagem que enxerga selecionado, o que ele não vê fica mais escuro
  const sel = M ? LZ.olhos.filter(o => E.sel.has(o.i.id)) : LZ.olhos; explora();
  LZ.ox = cam().x; LZ.oy = cam().y; gl.bindFramebuffer(gl.FRAMEBUFFER, LZ.fbo.f); gl.viewport(0, 0, w, h); const anima = mascara(sel, M && !sel.length, agora); naTelaDeNovo();
  usa(P.veu); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, LZ.exp ? LZ.exp.t : LZ.fbo.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, LZ.fbo.t); gl.uniform1i(P.veu.t, 0); gl.uniform1i(P.veu.x, 1);
  const q = LZ.quadro || LZ.caixa, W = q[2] - q[0], H = q[3] - q[1]; gl.uniform2f(P.veu.px, 1 / w, 1 / h); gl.uniform4f(P.veu.z, (x0 - q[0]) / W, (y1 - q[1]) / H, (x1 - x0) / W, (y0 - y1) / H); gl.uniform2f(P.veu.g, M ? 1 : 0, luzCena().lembra !== false && LZ.exp ? 1 : 0);
  gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); atual = null; return anima;
}

/* ---------- memória do que já foi explorado ---------- */
let expT = 0;
function explora() {
  if (luzCena().lembra === false) return; const ch = E.cena.id + '|' + LZ.caixa;
  if (LZ.expDe !== ch) { if (expT) { clearTimeout(expT); guardaExp(); } LZ.expDe = ch; LZ.quadro = LZ.caixa.slice(); LZ.pintado = ''; jogaFora(LZ.exp); jogaFora(LZ.tmp); const [a, b, c, d] = LZ.quadro, k = 1024 / Math.max(c - a, d - b), w = Math.max(8, Math.round((c - a) * k)), h = Math.max(8, Math.round((d - b) * k)); LZ.exp = alvo(w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); LZ.tmp = alvo(w, h); naTelaDeNovo(); lembraDe(E.cena.id, ch, LZ.exp); }
  // enquanto um token é arrastado nada se grava: vale onde ele foi solto
  const s = LZ.olhos.map(o => o.c.ch + (o.i.visao.esc || 0)).join() + LZ.luzes.map(l => l.c.ch + l.r + l.dir + (l.l.ang || 0)).join() + claridade(); if (E.arrasto || MV.size || s === LZ.pintado || !LZ.olhos.length) return; LZ.pintado = s;
  const [a, b, c, d] = LZ.quadro, kx = KX, ky = KY; KX = 2 / (c - a); KY = 2 / (d - b); LZ.ox = (a + c) / 2; LZ.oy = (b + d) / 2;
  gl.bindFramebuffer(gl.FRAMEBUFFER, LZ.tmp.f); gl.viewport(0, 0, LZ.tmp.w, LZ.tmp.h); mascara(LZ.olhos, false, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, LZ.exp.f); usa(P.guarda); gl.bindTexture(gl.TEXTURE_2D, LZ.tmp.t); gl.uniform1i(P.guarda.t, 0); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  naTelaDeNovo(); KX = kx; KY = ky; clearTimeout(expT); expT = setTimeout(guardaExp, 1500);
}
function guardaExp() { expT = 0; const e = LZ.exp; if (!e || !LZ.expDe) return; const ch = LZ.expDe, id = ch.split('|')[0], p = new Uint8Array(e.w * e.h * 4), o = new Uint8Array(e.w * e.h); gl.bindFramebuffer(gl.FRAMEBUFFER, e.f); gl.readPixels(0, 0, e.w, e.h, gl.RGBA, gl.UNSIGNED_BYTE, p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (let k = 0; k < o.length; k++) o[k] = p[k * 4]; pede('explorado', 'readwrite', l => l.put({ id, ch, w: e.w, h: e.h, o })); }
async function lembraDe(id, ch, e) {
  const g = await pede('explorado', 'readonly', l => l.get(id)); if (!g || g.ch !== ch || g.w !== e.w || g.h !== e.h || LZ.exp !== e) return; const p = new Uint8Array(g.o.length * 4); for (let k = 0; k < g.o.length; k++) { p[k * 4] = g.o[k]; p[k * 4 + 3] = 255; }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, e.w, e.h, gl.RGBA, gl.UNSIGNED_BYTE, p); LZ.pintado = ''; suja();
}
function esqueceExp() { clearTimeout(expT); expT = 0; LZ.expDe = ''; const id = E.cena.id; pede('explorado', 'readwrite', l => l.delete(id)).then(() => { LZ.expDe = ''; suja(); }); }

/* ---------- telhado: some quando alguém está embaixo ---------- */
function telhado(i) { const M = E.papel === 'mestre'; for (const t of itens().values()) if (t.camada === 'personagem' && (t.visao || (M && E.sel.has(t.id)))) { const v = vivo(t); if (dentro(i, v.x, v.y)) return .1; } return 1; }

/* ---------- portas ---------- */
const meioDe = i => { const n = i.pts.length, a = paraMundo(i, ...i.pts[0]), b = paraMundo(i, ...i.pts[n - 1]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const portaA = (x, y, folga) => { const M = E.papel === 'mestre', r = 15 / cam().z + folga * .6; let m = null, q = r; for (const i of paredes().lista) { if (i.tipo !== 'porta' || (!M && !mostraPorta(i))) continue; const [a, b] = meioDe(i), d = Math.hypot(a - x, b - y); if (d < q) { q = d; m = i; } } return m; };
/* a porta fica em cima da parede: quem olha de um dos lados já a vê */
function vePorta(i) { const [x, y] = meioDe(i), a = paraMundo(i, ...i.pts[0]), b = paraMundo(i, ...i.pts[i.pts.length - 1]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * 12, ny = (b[0] - a[0]) / d * 12; return pontoVisto(x + nx, y + ny) || pontoVisto(x - nx, y - ny); }
/* o jogador não pode saber de porta que a névoa cobre */
function coberto(x, y) { let c = !!E.cena.nevoaCheia; for (const i of ordenados()) if (i.t === 'nev' && i.vis && dentro(i, x, y)) c = !i.corte; return c; }
const mostraPorta = i => !i.secreta && !coberto(...meioDe(i)) && (!luzLigada() || vePorta(i));
function tocaPorta(i) { if (E.papel !== 'mestre' && i.tranca) { avisa('A porta está trancada'); return; } muda([i.id], v => ({ aberta: !v.aberta, tranca: v.aberta ? v.tranca : false })); }
function portaPop(i) {
  const r = naTela(...meioDe(i)); popDe = null; popup(null, [['abre', i.aberta ? 'Fechar' : 'Abrir'], ['tranca', i.tranca ? 'Destrancar' : 'Trancar'], ['secreta', i.secreta ? 'Mostrar aos jogadores' : 'Tornar secreta']].map(([k, n]) => `<button class="op" data-porta="${k}" data-id="${i.id}">${n}</button>`).join(''), 'Porta', [r[0], r[1] + 16]);
}
$('#popup').addEventListener('click', e => { const b = e.target.closest('[data-porta]'); if (!b) return; const k = b.dataset.porta; muda([b.dataset.id], v => k === 'abre' ? { aberta: !v.aberta, tranca: false } : k === 'tranca' ? { tranca: !v.tranca, aberta: false } : { secreta: !v.secreta }); fechaPopups(); const p = itens().get(b.dataset.id); avisa(k === 'abre' ? p.aberta ? 'Porta aberta' : 'Porta fechada' : k === 'tranca' ? p.tranca ? 'Porta trancada' : 'Porta destrancada' : p.secreta ? 'Porta secreta: os jogadores veem uma parede' : 'Os jogadores já veem a porta'); });
const ICP = { fechada: 'M7 21V5a2 2 0 012-2h6a2 2 0 012 2v16M4 21h16M14 12v1', aberta: 'M8 21V4.500L16 3v18M8 21H4M20 21h-4M16 5h2.500v16M13 12v1', tranca: 'M7 11h10v9H7zM9 11V8a3 3 0 016 0v3M12 15v2', luz: 'M12 3c1 4 5 5.500 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 1.500 1 2 1.500 2C11 8.500 10.500 6 12 3z' };
/* sinal redondo com ícone, do mesmo tamanho em qualquer zoom */
function sinal(nome, x, y, fundo, alfa = 1) {
  const ch = 'ic|' + nome + '|' + fundo; let t = TT.get(ch); if (!t) { const cv = novaTela(96, 96, c => { c.beginPath(); c.arc(48, 48, 44, 0, 7); c.fillStyle = fundo; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1a0c0a'; c.stroke(); c.translate(18, 18); c.scale(2.5, 2.5); c.lineWidth = 2; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1a0c0a'; c.stroke(new Path2D(ICP[nome])); }); t = { t: sobe(cv) }; TT.set(ch, t); } t.uso = V.ultimo;
  const d = 28 / cam().z; usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t.t); matriz(P.img, x, y, 0, d, d); gl.uniform1f(P.img.k, alfa); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const naParede = () => Ferr.nome === 'parede';
/* linhas das paredes (só com a ferramenta aberta), sinais das portas e das luzes */
function pintaParedes(x0, y0, x1, y1) {
  const M = E.papel === 'mestre', u = 1 / cam().z, T = M && naParede(); if (!T && G * cam().z < 22) return;
  for (const i0 of ordenados()) {
    if (!daParede(i0)) continue; const i = vivo(i0); if (T && i.t === 'par') { const p = i.pts.map(q => paraMundo(i, q[0], q[1])), c = i.secreta ? '#ff86b8' : TIPOS_PAR[i.tipo][1]; fita(p, 6.5 * u, p[0][0], p[0][1], '#1a0c0a', .7, i.fechado); fita(p, 3 * u, p[0][0], p[0][1], c, i.aberta ? .45 : 1, i.fechado); for (const q of p) disco(q[0], q[1], 3.6 * u, c, 1); }
    if (i.t === 'luz') { if (T) sinal('luz', i.x, i.y, i.vis ? '#ffd98a' : '#8b8077'); continue; }
    if (i.tipo !== 'porta' ) continue; const [x, y] = meioDe(i); if (x < x0 - 50 || x > x1 + 50 || y < y0 - 50 || y > y1 + 50 || (!M && !mostraPorta(i))) continue;
    sinal(i.tranca && (M || i.sabida) ? 'tranca' : i.aberta ? 'aberta' : 'fechada', x, y, i.secreta ? '#ff9cc6' : i.aberta ? '#cdbfae' : '#ffc67a', i.aberta ? .75 : 1);
  }
  const s = T && E.sel.size === 1 && itens().get([...E.sel][0]); if (s && s.t === 'par') for (const q of vivo(s).pts.map(q => paraMundo(vivo(s), q[0], q[1]))) { disco(q[0], q[1], 8 * u, '#1a0c0a', .8); disco(q[0], q[1], 6 * u, '#ffffff', 1); }
}

/* ---------- pôr paredes ---------- */
/* ponta existente perto do toque vale mais que a grade: os cantos se fecham sozinhos */
function pontaPerto(w, e, menos) { const r = (e && e.pointerType === 'touch' ? 18 : 11) / cam().z; let m = null, q = r; for (const i of paredes().lista) if (i.id !== menos) for (const p of i.pts) { const a = paraMundo(i, p[0], p[1]), d = Math.hypot(a[0] - w[0], a[1] - w[1]); if (d < q) { q = d; m = a; } } return m || (encaixeLivre(e) ? w : encaixaPonto(w[0], w[1])); }
const novaPar = (pts, tipo, fechado) => comCentro({ t: 'par', camada: 'parede', tipo, pts, fechado: !!fechado, esp: 8, r: 0, s: 1, vis: true });
/* porta ou janela em cima de uma parede reta: abre o vão, tirando aquele pedaço da parede */
function abreVao(a, b) {
  const antes = [], novos = [], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, n = Math.sqrt(q), pr = p => ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / q, ds = p => Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / n;
  for (const i of paredes().lista) {
    if (i.tipo === 'porta') continue; const p = i.pts.map(z => paraMundo(i, z[0], z[1])); if (i.fechado) p.push(p[0]); const saem = []; let atual1 = [p[0]], mexeu = false;
    for (let k = 1; k < p.length; k++) {
      const c = p[k - 1], d = p[k], t0 = pr(c), t1 = pr(d), lo = Math.max(0, Math.min(t0, t1)), hi = Math.min(1, Math.max(t0, t1)); if (ds(c) > 9 || ds(d) > 9 || (hi - lo) * n < 2) { atual1.push(d); continue; }
      mexeu = true; const no = t => [c[0] + (d[0] - c[0]) * (t - t0) / (t1 - t0), c[1] + (d[1] - c[1]) * (t - t0) / (t1 - t0)], e = no(t0 < t1 ? lo : hi), f = no(t0 < t1 ? hi : lo); if (Math.hypot(e[0] - c[0], e[1] - c[1]) > 1) atual1.push(e); if (atual1.length > 1) saem.push(atual1); atual1 = [f]; if (Math.hypot(f[0] - d[0], f[1] - d[1]) > 1) atual1.push(d);
    }
    if (atual1.length > 1) saem.push(atual1); if (!mexeu) continue; if (i.fechado && saem.length > 1) { const u = saem[saem.length - 1], z = saem[0]; if (Math.hypot(u[u.length - 1][0] - z[0][0], u[u.length - 1][1] - z[0][1]) < 1) { saem.pop(); saem[0] = u.concat(z.slice(1)); } }
    antes.push(i); novos.push(...saem.map(l => novaPar(l, i.tipo)));
  }
  return { antes, novos };
}
/* tudo num passo só do desfazer */
function poePar(item) { const p = item.pts, reta = p.length === 2 && (item.tipo === 'porta' || item.tipo === 'janela'), v = reta ? abreVao([item.x + p[0][0], item.y + p[0][1]], [item.x + p[1][0], item.y + p[1][1]]) : { antes: [], novos: [] }; let z = topo(); const N = [...v.novos, item].map(n => ({ id: novoId(), z: z++, trav: false, ...n })); registra([...v.antes.map(i => [i.id, i]), ...N.map(n => [n.id, null])], [...v.antes.map(i => [i.id, null]), ...N.map(n => [n.id, n])]); return N[N.length - 1].id; }
/* as quatro primeiras são as de sempre; r = luz clara, f = até onde vai a penumbra */
const LUZES = [['vela', 'Vela', { r: 1, f: 2, cor: '#ffc56e' }], ['tocha', 'Tocha', { r: 4, f: 8, cor: '#ffa94d' }], ['lanterna', 'Lanterna', { r: 8, f: 14, cor: '#ffe0a3', ang: 70 }], ['magia', 'Luz mágica', { r: 6, f: 12, cor: '#cfe2ff' }], ['lampiao', 'Lampião', { r: 5, f: 10, cor: '#ffd98a' }], ['fogueira', 'Fogueira', { r: 6, f: 12, cor: '#ff9a4a', tremula: true }], ['cristal', 'Cristal', { r: 2, f: 5, cor: '#8be0cf' }], ['luar', 'Luar', { r: 10, f: 20, cor: '#a9c2ff' }]];
let MINHASL = guardado('mapa:luzes', []);   // luzes guardadas pelo jogador, neste aparelho: [[id, nome, luz]]
const igualLuz = (a, b) => ['r', 'f', 'cor', 'borda'].every(k => (a[k] || '') === (b[k] || '')) && (a.ang || 360) === (b.ang || 360) && !a.tremula === !b.tremula, acharLuz = k => [...LUZES, ...MINHASL].find(l => l[0] === k);
const segL = (at, v, l) => `<div class="seg" role="group">${l.map(([k, i, n]) => `<button type="button" data-vz="${at}" data-v="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${ic(i)}<span>${n}</span></button>`).join('')}</div>`;
const passoL = (at, n, v) => `<div class="passo"><span>${n}</span><button type="button" data-vz="passo" data-p="${at}" data-n="-1" aria-label="Diminuir ${n.toLowerCase()}">${ic('menos')}</button><label><input type="text" inputmode="decimal" data-vz="${at}" value="${textoDist(v).split(' ')[0]}" aria-label="${n}"><small>${esc(E.cena.grade.un)}</small></label><button type="button" data-vz="passo" data-p="${at}" data-n="1" aria-label="Aumentar ${n.toLowerCase()}">${ic('mais')}</button></div>`;
const graus = r => ((Math.round((r || 0) * 180 / Math.PI) + 90) % 360 + 360) % 360;   // 0° = para cima
function visaoPop(de, u) {
  const l = u.luz, e = u.t === 'img', v = u.visao, op1 = ([k, n, o]) => `<button class="op ${l && igualLuz(l, o) ? 'on' : ''}" data-vz="luz" data-k="${esc(k)}"><span><b>${esc(n)}</b><small>${o.ang < 360 ? o.ang + '° · ' : ''}${textoDist(o.r)} + ${textoDist(o.f - o.r)}</small></span></button>`; popDe = null;
  popup(de, (e ? `<h3>Visão</h3><button class="op ${v ? 'on' : ''}" data-vz="ve"><span><b>${v ? 'Enxerga pelo grupo' : 'Não enxerga'}</b><small>${v ? 'Os jogadores veem o que este token vê' : 'Toque para os jogadores verem por ele'}</small></span></button>${v ? `<label>Visão no escuro<select data-vz="esc">${[0, 6, 12, 24].map(n => `<option value="${n}"${(v.esc || 0) === n ? ' selected' : ''}>${n ? textoDist(n) : 'Não tem'}</option>`).join('')}</select></label>` : ''}` : '')
    + `<h3>Luzes prontas</h3><div class="duas">${LUZES.map(op1).join('')}</div>${MINHASL.length ? `<h3>Suas luzes</h3>${MINHASL.map(x => `<div class="dn">${op1(x)}<button type="button" class="ico" data-vz="tiral" data-k="${x[0]}" title="Excluir ${esc(x[1])}" aria-label="Excluir ${esc(x[1])}">${ic('fecha')}</button></div>`).join('')}` : ''}`
    + (l ? `<h3>Personalizar</h3>${passoL('r', 'Luz clara', l.r)}${passoL('f', 'Penumbra até', l.f)}${segL('forma', l.ang < 360 ? 'facho' : 'volta', [['volta', 'sol', 'Em volta'], ['facho', 'lanterna', 'Lanterna']])}
      ${l.ang < 360 ? `<label class="fx"><span>Abertura</span><input type="range" min="10" max="350" step="5" value="${l.ang}" data-vz="ang"><output>${l.ang}°</output></label><label class="fx"><span>Direção</span><input type="range" min="0" max="355" step="5" value="${graus(l.dir)}" data-vz="dir"><output>${graus(l.dir)}°</output></label><p class="nota">No mapa, arraste o ponto da luz para girar.</p>` : ''}
      ${segL('borda', l.borda === 'dura' ? 'dura' : 'suave', [['suave', 'bsuave', 'Borda suave'], ['dura', 'bdura', 'Borda dura']])}${e ? '' : segL('tipo', v ? 've' : 'so', [['so', 'tocha', 'Só ilumina'], ['ve', 'visao', 'Também enxerga']]) + `<p class="nota">${v ? 'Os jogadores veem esta área mesmo sem ninguém por perto.' : 'Os jogadores só a veem se um personagem enxergar até aqui.'}</p>`}
      <label>Chama tremulando<input type="checkbox" data-vz="tremula"${l.tremula ? ' checked' : ''}></label><div class="cores">${['#ffa94d', '#ffd98a', '#ffffff', '#cfe2ff', '#6fb4ff', '#8be08f', '#c795ff', '#ff6b5e'].map(c => `<button type="button" data-vz="cor" data-c="${c}" class="${c === l.cor ? 'on' : ''}" style="background:${c}" aria-label="Luz ${c}"></button>`).join('')}</div><label>Outra cor<input type="color" data-vz="cor" value="${l.cor || '#ffd9a0'}"></label><button class="op" data-vz="guarda">Guardar esta luz</button>${e ? '<button class="op" data-vz="apaga">Apagar a luz</button>' : ''}` : ''), 'Visão e luz');
}
const selVis = () => { const i = itens().get([...E.sel][0]); return i && (i.t === 'img' || i.t === 'luz') ? i : null; };
const luzCom = (o, n) => { const l = { ...o.luz, ...n }; l.r = lim(l.r, 0, 60); l.f = lim(l.f, .5, 90); if ('r' in n) l.f = Math.max(l.f, l.r); else if ('f' in n) l.r = Math.min(l.r, l.f); for (const k in l) if (l[k] === undefined || l[k] === false) delete l[k]; return { luz: l }; };
const mudaLuz = n => muda([...E.sel], o => o.luz ? luzCom(o, n) : null), semVer = () => luzLigada() ? '' : '. Para valer, ligue Visão em Paredes';
$('#popup').addEventListener('click', e => {
  const b = e.target.closest('button[data-vz]'), i = b && selVis(); if (!i) return; const k = b.dataset.vz, d = b.dataset, s = [...E.sel];
  const abre = () => { const u = selVis(); if (!u) return; if (u.t !== 'luz') { U.lado = true; menuSel(); } const q = $('#menusel [data-a=visao]'); if (q) visaoPop(q, u); };
  // ajustes: a janela continua aberta
  if (k === 'cor') { mudaLuz({ cor: d.c }); return abre(); } if (k === 'passo') { mudaLuz({ [d.p]: Math.max(0, Math.round((i.luz[d.p] + +d.n) * 2) / 2) }); return abre(); }
  if (k === 'forma') { mudaLuz(d.v === 'facho' ? { ang: 70, dir: i.luz.dir ?? -Math.PI / 2 } : { ang: undefined }); return abre(); } if (k === 'borda') { mudaLuz({ borda: d.v === 'dura' ? 'dura' : undefined }); return abre(); } if (k === 'tipo') { muda(s, () => ({ visao: d.v === 've' ? { esc: 0 } : undefined })); return abre(); }
  if (k === 'tiral') { MINHASL = MINHASL.filter(x => x[0] !== d.k); guardar('mapa:luzes', MINHASL); return abre(); }
  if (k === 'guarda') return void pergunta('<h2>Guardar a luz</h2><input type="text" class="largo" id="lnome" placeholder="Nome" maxlength="24" autocomplete="off"><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="lok">Guardar</button></div>', j => { const vai = () => { const n = $('#lnome').value.trim(); if (!n) return $('#lnome').focus(); const { dir, ...l } = i.luz; MINHASL.push([novoId(), n, l]); guardar('mapa:luzes', MINHASL); j.remove(); abre(); avisa(`${n} guardada nas suas luzes`); }; $('#lok').onclick = vai; $('#lnome').onkeydown = x => { if (x.key === 'Enter') vai(); }; });
  // escolher uma pronta fecha a janelinha e conta o que mudou; Ajustar volta a ela, já com os controles da luz
  muda(s, v => k === 've' ? { visao: i.visao ? undefined : { esc: 0 } } : k === 'luz' ? { luz: { ...acharLuz(d.k)[2], dir: v.luz && v.luz.dir !== undefined ? v.luz.dir : -Math.PI / 2 } } : { luz: undefined });
  fechaPopups(); const n = quem([i]), fim = semVer(); if (k === 've') avisa((i.visao ? `Os jogadores deixam de ver por ${n}` : `Os jogadores veem por ${n}`) + (i.visao ? '' : fim)); else if (k === 'luz') avisa(`${n}: luz acesa (${b.querySelector('b').textContent})${fim}`, 'Ajustar', abre); else avisa(`${n}: luz apagada`);
});
const valorL = (k, t) => k === 'ang' ? { ang: +t.value } : k === 'dir' ? { dir: (+t.value - 90) * Math.PI / 180 } : null;
/* arrastar os controles mostra na hora; ao soltar vira um passo só do desfazer */
$('#popup').addEventListener('input', e => { const k = e.target.dataset.vz, i = k && selVis(), n = i && i.luz && valorL(k, e.target); if (!n) return; e.target.nextElementSibling.textContent = e.target.value + '°'; E.arrasto = new Map([[i.id, { luz: { ...i.luz, ...n } }]]); suja(1); });
$('#popup').addEventListener('change', e => {
  const t = e.target, k = t.dataset.vz, i = k && selVis(); if (!i) return; if (k === 'esc') return muda([...E.sel], o => ({ visao: { ...o.visao, esc: +t.value } })); const n = valorL(k, t); if (n) { E.arrasto = null; return mudaLuz(n); } if (k === 'tremula') return mudaLuz({ tremula: t.checked });
  if (k === 'cor') mudaLuz({ cor: t.value }); else { const x = parseFloat(t.value.replace(',', '.')); if (x >= 0) mudaLuz({ [k]: x / (E.cena.grade.escala || 1) }); } const q = $('#menusel [data-a=visao]'); if (q) visaoPop(q, selVis());
});
$('#popup').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.passo')) e.target.blur(); });
function cenaLuz(n) { E.cena.luz = { ...luzCena(), ...n }; mudou(); }
function luzPop(de) { const l = luzCena(); popup(de, `<button class="op ${l.on ? 'on' : ''}" data-lz="on"><span><b>${l.on ? 'Ligada' : 'Desligada'}</b><small>Os jogadores só veem o que os personagens enxergam</small></span></button><label>Claridade do lugar<input type="range" min="0" max="1" step="0.05" value="${l.amb || 0}" data-lz="amb"></label><label>Lembrar o explorado<input type="checkbox" data-lz="lembra"${l.lembra !== false ? ' checked' : ''}></label><button class="op" data-lz="esquece">Apagar o explorado</button>`, 'Visão dinâmica'); }
$('#popup').addEventListener('click', e => { const b = e.target.closest('button[data-lz]'); if (!b) return; if (b.dataset.lz === 'esquece') { esqueceExp(); fechaPopups(); avisa('O mapa voltou a ser desconhecido'); return; } const liga = !luzLigada(); cenaLuz({ on: liga }); fechaPopups(); avisa(!liga ? 'Visão dinâmica desligada' : [...itens().values()].some(i => i.visao) ? 'Visão dinâmica ligada' : 'Ligada. Agora marque quem enxerga: token › Visão e luz'); });
$('#popup').addEventListener('input', e => { const k = e.target.dataset.lz; if (k) cenaLuz({ [k]: e.target.type === 'checkbox' ? e.target.checked : +e.target.value }); });

/* ---------- mapas prontos no formato Universal VTT (.dd2vtt, .uvtt, .df2vtt): imagem, grade, paredes, portas e luzes ---------- */
async function leUvtt(f) {
  const nao = t => { throw { vtt: t }; }; let d; try { d = JSON.parse(await f.text()); } catch (e) { nao('Não consegui ler ' + f.name); } const R = d.resolution || {}, T = R.map_size, O = R.map_origin || { x: 0, y: 0 }; if (!d.image || !T || !(T.x > 0) || !(T.y > 0)) nao('Este arquivo não tem o mapa dentro');
  let blob, b; try { const cru = atob(d.image.replace(/^data:[^,]*,/, '')), by = new Uint8Array(cru.length); for (let k = 0; k < cru.length; k++) by[k] = cru.charCodeAt(k); blob = new Blob([by], { type: 'image/' + (by[0] === 0x89 ? 'png' : by[0] === 0xff ? 'jpeg' : 'webp') }); b = await createImageBitmap(blob); } catch (e) { nao('A imagem deste mapa não abriu'); }
  const k = 160 / Math.max(b.width, b.height), m = novaTela(Math.max(1, b.width * k), Math.max(1, b.height * k), (x, w, h) => x.drawImage(b, 0, 0, w, h)), w = b.width, h = b.height; b.close();
  const ok = p => p && Number.isFinite(p.x) && Number.isFinite(p.y), no = p => [p.x - O.x, p.y - O.y], linhas = l => (l || []).filter(p => Array.isArray(p) && p.filter(ok).length > 1).map(p => p.filter(ok).map(no)), corU = c => /^[0-9a-f]{8}$/i.test(c || '') ? '#' + c.slice(2) : /^[0-9a-f]{6}$/i.test(c || '') ? '#' + c : '#ffd9a0';
  return { nome: f.name.replace(/\.\w+$/, ''), camada: 'mapa', blob, w, h, mini: m.toDataURL('image/webp', .8), casas: T.x, como: 'medida', vtt: { l: T.x, par: [...linhas(d.line_of_sight), ...linhas(d.objects_line_of_sight)], porta: (d.portals || []).filter(p => p.bounds && p.bounds.length > 1 && p.bounds.every(ok)).map(p => ({ p: p.bounds.slice(0, 2).map(no), aberta: p.closed === false })), luz: (d.lights || []).filter(l => ok(l.position) && l.range > 0).map(l => ({ p: no(l.position), r: l.range, cor: corU(l.color) })), amb: d.environment && d.environment.ambient_light && !d.environment.baked_lighting ? .15 : .5 } };
}
/* paredes, portas e luzes guardadas com o mapa (em casas), postas junto com ele a partir do canto X, Y */
function itensVtt(ent, X, Y) {
  const v = ent.vtt, k = ent.casas / v.l, no = p => [X + p[0] * k * G, Y + p[1] * k * G], n = (q, a, b) => q + ' ' + (q === 1 ? a : b);
  return { L: [...v.par.map(p => novaPar(p.map(no), 'parede')), ...v.porta.map(q => ({ ...novaPar(q.p.map(no), 'porta'), aberta: q.aberta })), ...v.luz.map(l => { const [x, y] = no(l.p); return { t: 'luz', camada: 'parede', x, y, luz: { r: Math.round(l.r * k * 5) / 10, f: Math.round(l.r * k * 10) / 10, cor: l.cor } }; })],
    luz: () => { if (v.par.length) E.cena.luz = { ...luzCena(), on: true, amb: v.amb }; }, txt: `Mapa com ${n(v.par.length, 'parede', 'paredes')}, ${n(v.porta.length, 'porta', 'portas')} e ${n(v.luz.length, 'luz', 'luzes')}` };
}
