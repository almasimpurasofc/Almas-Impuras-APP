/* Mapa próprio · desenho em WebGL2. Só desenha quando algo muda (suja()); com animação na tela, a cada quadro.
   Resolução: Nítido, Equilibrado, Máximo ou Automática. A automática baixa a resolução enquanto o mapa se mexe, se o aparelho
   não acompanha, e volta ao nítido quando ele para. */
const tela = $('#tela');
const gl = tela.getContext('webgl2', { alpha: false, antialias: true, stencil: true, depth: false, powerPreference: 'high-performance' });
const V = { w: 1, h: 1, dpr: 1, esc: 1, qual: 'auto', nivel: 0, anima: false, quadros: [], ultimo: 0, cpu: 0, itens: 0 };
const cor = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const FUNDO = cor('#17100f');

function prog(vs, fs, nomes) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = { p }; nomes.split(' ').forEach(n => { u[n] = gl.getUniformLocation(p, n); }); return u;
}
let P = {}, quad = null, tmp = null;
/* m = (a,b,c,d) e o = deslocamento: local -> tela (-1..1) */
const VS = 'in vec2 a;uniform vec4 m;uniform vec2 o;out vec2 v;void main(){v=a;gl_Position=vec4(m.x*a.x+m.z*a.y+o.x,m.y*a.x+m.w*a.y+o.y,0.,1.);}';
function monta() {
  P.img = prog(VS, 'in vec2 v;out vec4 f;uniform sampler2D t;uniform float k;void main(){f=texture(t,v+.5,-.7)*k;}', 'm o t k');
  P.cor = prog(VS, 'out vec4 f;uniform vec4 c;void main(){f=vec4(c.rgb*c.a,c.a);}', 'm o c');
  P.hex = prog(VS, `in vec2 v;out vec4 f;uniform vec4 c;uniform float px,e,g,h,l;
    void main(){vec2 p=h>.5?v.yx:v;vec2 s=vec2(g,g*1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 q=abs(dot(a,a)<dot(b,b)?a:b);
    float n=q.x*.5+q.y*.8660254,d=g*.5-max(q.x,n),L=g*.57735027,s0=q.x>n?q.y:abs(-q.x*.8660254+q.y*.5);float k=1.-smoothstep(e*.5-px*.5,e*.5+px*.5,d);
    if(l>.5&&l<1.5)k*=1.-smoothstep(-px,px,abs(fract(s0/L*3.+.25)-.5)*L/3.-L/12.);if(l>1.5){float z=L/6.;k=1.-smoothstep(-px*.5,px*.5,length(vec2(d,(fract(s0/z+.5)-.5)*z))-max(e*.75,px));}f=vec4(c.rgb*c.a,c.a)*k;}`, 'm o c px e g h l');
  // grade reta: quadrada ou isométrica, com tracejado e pontilhado (u,v = coordenadas em casas)
  P.reta = prog(VS, `in vec2 v;out vec4 f;uniform vec4 c;uniform vec2 ax;uniform float px,e,l,iso,g;
    void main(){vec2 q=iso>.5?vec2(v.x/ax.x+v.y/ax.y,v.y/ax.y-v.x/ax.x)*.5:v/g;float L=iso>.5?length(ax):g,H=iso>.5?2.*ax.x*ax.y/L:g;vec2 r=abs(fract(q+.5)-.5),d=r*H;float k=0.;
    for(int i=0;i<2;i++){float a=i==0?d.x:d.y,s=(i==0?q.y:q.x);float m=1.-smoothstep(e*.5-px*.5,e*.5+px*.5,a);if(l>.5&&l<1.5)m*=1.-smoothstep(-px,px,abs(fract(s*4.+.5)-.5)*L*.25-L*.07);if(l>1.5){float z=L*.125;m=1.-smoothstep(-px*.5,px*.5,length(vec2(a,(fract(s*8.+.5)-.5)*z))-max(e*.75,px));}k=max(k,m);}f=vec4(c.rgb*c.a,c.a)*k;}`, 'm o c ax px e l iso g');
  P.aura = prog(VS, `in vec2 v;out vec4 f;uniform vec4 c;uniform float t;
    void main(){float r=length(v)*2.;if(r>1.)discard;float a=atan(v.y,v.x);float w=.5+.5*sin(a*5.+t*1.6+sin(r*9.-t*2.2)*1.4);
    float k=smoothstep(1.,.86,r)*(.16+.26*w*smoothstep(.15,.9,r))+smoothstep(.055,0.,abs(r-.93))*(.55+.25*sin(t*2.+a*3.));f=vec4(c.rgb*k,k*.75);}`, 'm o c t');
  montaLuz(); montaClima(); quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tmp = { v: gl.createVertexArray(), b: gl.createBuffer() }; gl.bindVertexArray(tmp.v); gl.bindBuffer(gl.ARRAY_BUFFER, tmp.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}

/* ---------- resolução ---------- */
const NIVEIS = [2, 1.6, 1.3, 1, .8];
/* qualidade indicada para o aparelho (pedido do dono): a força da placa de vídeo diz quantos pontos ela desenha com folga, e a tela diz quantos seriam em cada qualidade.
   Quem escolheu na janela fica com a escolha ('mapa:qual'); a indicação guardada ('mapa:qpre') só desce, uma vez por qualidade, se o mapa ficar lento de verdade */
const ESC_Q = { nitido: 2.5, equilibrado: 1.5, maximo: 1 };
function forcaDaPlaca(n, mem = 8, nucleos = 8) {
  n = String(n || ''); let f, m; const teto = v => mem <= 3 ? Math.min(v, 1) : v;
  if (/swiftshader|llvmpipe|softpipe|basic render/i.test(n)) return 0;
  if ((m = n.match(/adreno\D*(\d{3})/i))) { const v = +m[1]; f = v >= 725 || (v >= 640 && v < 700 && ![642, 643, 644].includes(v)) ? 3 : v >= 700 || v >= 618 || v === 540 || v === 530 ? 2 : 1; }
  else if (/immortalis/i.test(n)) f = 3; else if ((m = n.match(/mali-?([gt])(\d+)(?:\D+mc?p?(\d+))?/i))) { const v = +m[2], c = +m[3] || 0; f = /t/i.test(m[1]) ? 1 : v >= 710 || v === 78 || v === 77 || (v === 615 && c > 4) ? 3 : [57, 68, 72, 76, 610, 615].includes(v) ? 2 : 1; }
  else if ((m = n.match(/xclipse\D*(\d{3})/i))) f = +m[1] >= 900 ? 3 : 2; else if (/powervr|videocore|tegra/i.test(n)) f = 1; else if (/apple|nvidia|geforce|rtx|radeon rx|radeon pro|\barc\b/i.test(n)) f = 3; else if (/intel|radeon|amd/i.test(n)) f = 2;
  else f = mem >= 8 && nucleos >= 8 ? 3 : mem >= 4 ? 2 : 1; return teto(f);
}
function indicada(n = nomeDaPlaca(), w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, mem = navigator.deviceMemory, nucleos = navigator.hardwareConcurrency) { const teto = [1e6, 1.3e6, 2.7e6, 7e6][forcaDaPlaca(n, mem, nucleos)]; return ['nitido', 'equilibrado'].find(k => w * h * Math.min(dpr, ESC_Q[k]) ** 2 <= teto) || 'maximo'; }
let placa; function nomeDaPlaca() { if (placa !== undefined) return placa; try { const x = gl.getExtension('WEBGL_debug_renderer_info'); placa = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''; } catch (e) { placa = ''; } return placa; }
function poeIndicada() { const q = guardado('mapa:qual', ''); V.minha = q === 'auto' || q in ESC_Q; if (V.minha) return void (V.qual = q); const p = guardado('mapa:qpre', ''); V.qual = p in ESC_Q ? p : indicada(); }
let lentos = [];
function vigiaIndicada(d) { lentos.push(d); if (lentos.length < 150) return; const m = lentos.reduce((a, b) => a + b, 0) / lentos.length; lentos = []; if (m < 27) return; V.qual = V.qual === 'nitido' ? 'equilibrado' : 'maximo'; guardar('mapa:qpre', V.qual); }
function escalaAlvo(mexendo) {
  const d = Math.min(devicePixelRatio || 1, 2.5); if (V.qual === 'nitido') return d; if (V.qual === 'equilibrado') return Math.min(d, 1.5); if (V.qual === 'maximo') return Math.min(d, 1);
  return mexendo ? Math.min(d, NIVEIS[V.nivel]) : Math.min(d, 2);
}
function mede() { const r = tela.parentNode.getBoundingClientRect(); V.w = Math.max(1, r.width); V.h = Math.max(1, r.height); poeEscala(escalaAlvo(false)); suja(); }
function poeEscala(e) { const w = Math.round(V.w * e), h = Math.round(V.h * e); V.esc = e; if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } }

/* ---------- câmera ---------- */
const cam = () => E.cena.cam;
const daTela = (x, y) => [(x - V.w / 2) / cam().z + cam().x, (y - V.h / 2) / cam().z + cam().y];
const naTela = (x, y) => [(x - cam().x) * cam().z + V.w / 2, (y - cam().y) * cam().z + V.h / 2];
function zoomEm(px, py, f) { const [x, y] = daTela(px, py), c = cam(); c.z = lim(c.z * f, .04, 8); c.x = x - (px - V.w / 2) / c.z; c.y = y - (py - V.h / 2) / c.z; suja(1); }
function enquadra(cx) { if (!cx || cx[0] > cx[2]) cx = [-500, -400, 500, 400]; const c = cam(); c.x = (cx[0] + cx[2]) / 2; c.y = (cx[1] + cx[3]) / 2; c.z = lim(Math.min(V.w * .92 / Math.max(1, cx[2] - cx[0]), (V.h - 90) / Math.max(1, cx[3] - cx[1])), .04, 4); suja(1); }

/* ---------- texturas ---------- */
const TX = new Map(), MAXTEX = () => Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), (navigator.deviceMemory || 4) >= 8 ? 8192 : 4096);
function sobe(fonte) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(self.ImageBitmap && fonte instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
/* token nunca some: sem figura (não veio, ou o arquivo não abre), um vulto no lugar */
let vulto = null;
function semTex(i) {
  if (!['personagem', 'montaria'].includes(i.camada)) return null; const t = TX.get(i.im); if (E.imagens.has(i.im) && !(t && t.falhou)) return null;
  return vulto || (vulto = sobe(novaTela(256, 256, x => {
    const g = x.createRadialGradient(128, 96, 10, 128, 128, 118); g.addColorStop(0, '#4a2228'); g.addColorStop(1, '#160d0f'); const aro = (r, l, c) => { x.beginPath(); x.arc(128, 128, r, 0, 7); x.lineWidth = l; x.strokeStyle = c; x.stroke(); };
    x.beginPath(); x.arc(128, 128, 116, 0, 7); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.fillStyle = '#c9a45c'; x.globalAlpha = .55; x.beginPath(); x.ellipse(128, 104, 33, 39, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(128, 226, 72, 70, 0, 0, 7); x.fill(); x.restore(); aro(116, 7, '#8d6c35'); aro(104, 2, '#8d6c3599');
  })));
}
function textura(id) {
  const e = E.imagens.get(id), q = e && e.anim && texAnim(id, e); if (q) return q; let t = TX.get(id); if (t) return t.t; if (!e) return null; TX.set(id, t = { t: null });
  (async () => {
    let f = e.tela; const mi = !f && !e.url && !e.blob && e.mini; if (mi) { f = new Image(); f.src = mi; await f.decode(); } if (!f && e.url && !e.blob) { f = new Image(); f.src = e.url; await f.decode(); } if (!f) { const m = MAXTEX(), k = Math.min(1, m / Math.max(e.w, e.h)), b = e.blob; f = await createImageBitmap(b, k < 1 ? { resizeWidth: Math.round(e.w * k), resizeHeight: Math.round(e.h * k), resizeQuality: 'high', premultiplyAlpha: 'premultiply' } : { premultiplyAlpha: 'premultiply' }); }
    if (TX.get(id) !== t) return; t.t = sobe(f); if (f.close) f.close(); suja();
  })().catch(() => { t.falhou = true; if (e.mini && e.blob) { const f = new Image(); f.src = e.mini; f.decode().then(() => { if (TX.get(id) === t && !t.t) { t.t = sobe(f); suja(); } }, () => { }); } if (e.url && !e.blob) setTimeout(() => { if (TX.get(id) === t) { TX.delete(id); suja(); } }, 15000); });   // imagem de endereço sem rede: tenta de novo
  return null;
}
/* textos viram textura; a nitidez acompanha o zoom em degraus */
const TT = new Map(), FONTE = "600 %px 'Montserrat',system-ui,sans-serif", mc = document.createElement('canvas').getContext('2d'), MT = new Map();
function medeTexto(i) { const k = i.txt + '|' + i.tam; let d = MT.get(k); if (!d) { mc.font = FONTE.replace('%', 100); const ls = i.txt.split('\n'); d = { w: Math.max(...ls.map(l => mc.measureText(l).width), 10) * i.tam / 100 + i.tam * .3, h: ls.length * i.tam * 1.25 + i.tam * .2 }; if (MT.size > 500) MT.clear(); MT.set(k, d); } return d; }
function texTexto(txt, c, px, contorno) {
  const p = [16, 24, 32, 48, 64, 96, 128, 192, 256].find(n => n >= px) || 256, k = txt + '|' + c + '|' + p + '|' + contorno; let t = TT.get(k); if (t) { t.uso = V.ultimo; return t; }
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), ls = txt.split('\n'); x.font = FONTE.replace('%', p); const w = Math.max(...ls.map(l => x.measureText(l).width), 10);
  cv.width = Math.min(4096, Math.ceil(w + p * .3)); cv.height = Math.ceil(ls.length * p * 1.25 + p * .2); x.font = FONTE.replace('%', p); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  ls.forEach((l, n) => { const y = p * .1 + (n + .5) * p * 1.25; if (contorno) { x.strokeStyle = contorno; x.lineWidth = p * .24; x.strokeText(l, cv.width / 2, y); } x.fillStyle = c; x.fillText(l, cv.width / 2, y); });
  t = { t: sobe(cv), w: cv.width / p, h: cv.height / p, uso: V.ultimo }; TT.set(k, t);
  if (TT.size > 400) { const v = [...TT].sort((a, b) => a[1].uso - b[1].uso).slice(0, 150); v.forEach(([k2, o]) => { gl.deleteTexture(o.t); TT.delete(k2); }); }
  return t;
}

/* ---------- malhas de desenhos e névoa ---------- */
function traco(pts, esp, fechado) {
  const o = [], r = esp / 2, n = pts.length, seg = 10; const leque = (x, y) => { for (let k = 0; k < seg; k++) { const a = k / seg * 6.2832, b = (k + 1) / seg * 6.2832; o.push(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r); } };
  for (let k = 0; k < n - (fechado ? 0 : 1); k++) { const a = pts[k], b = pts[(k + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, nx = -dy / q * r, ny = dx / q * r; o.push(a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny, b[0] + nx, b[1] + ny, b[0] + nx, b[1] + ny, a[0] - nx, a[1] - ny, b[0] - nx, b[1] - ny); }
  for (let k = 0; k < n; k++) leque(pts[k][0], pts[k][1]); return o;
}
function preenche(pts) {   // triangula um polígono simples (corte de orelhas)
  const n = pts.length; if (n < 3) return []; let area = 0; for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  const ix = area > 0 ? pts.map((_, i) => i) : pts.map((_, i) => n - 1 - i), o = [], cz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guarda = n * n;
  while (ix.length > 2 && guarda-- > 0) {
    let achou = false; for (let k = 0; k < ix.length; k++) { const a = pts[ix[(k + ix.length - 1) % ix.length]], b = pts[ix[k]], c = pts[ix[(k + 1) % ix.length]]; if (cz(a, b, c) <= 0) continue; let livre = true; for (const q of ix) { const p = pts[q]; if (p === a || p === b || p === c) continue; if (cz(a, b, p) >= 0 && cz(b, c, p) >= 0 && cz(c, a, p) >= 0) { livre = false; break; } } if (livre) { o.push(...a, ...b, ...c); ix.splice(k, 1); achou = true; break; } }
    if (!achou) { const k = ix.length - 1; o.push(...pts[ix[k]], ...pts[ix[0]], ...pts[ix[1]]); ix.splice(0, 1); }   // polígono que se cruza: segue sem travar
  }
  return o;
}
const MA = new WeakMap(), lixo = new FinalizationRegistry(b => { gl.deleteVertexArray(b.v); gl.deleteBuffer(b.b); });
function malha(pts, chave, faz) { let m = MA.get(pts); if (!m) MA.set(pts, m = {}); if (!m[chave]) { const d = new Float32Array(faz()), v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); m[chave] = { v, n: d.length / 2 }; lixo.register(pts, { v, b }); } return m[chave]; }

/* ---------- quadro ---------- */
let atual = null, sujo = false, raf = 0, mexeAte = 0;
const usa = p => { if (atual !== p) { gl.useProgram(p.p); atual = p; } };
let KX = 1, KY = 1;
function matriz(p, x, y, r, sx, sy) { const c = Math.cos(r), s = Math.sin(r); gl.uniform4f(p.m, c * sx * KX, s * sx * KY, -s * sy * KX, c * sy * KY); gl.uniform2f(p.o, (x - cam().x) * KX, (y - cam().y) * KY); }
function soltos(verts, x, y, k, c, a) { usa(P.cor); gl.bindVertexArray(tmp.v); gl.bindBuffer(gl.ARRAY_BUFFER, tmp.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STREAM_DRAW); matriz(P.cor, x, y, 0, k, k); gl.uniform4f(P.cor.c, ...cor(c), a); gl.drawArrays(gl.TRIANGLES, 0, verts.length / 2); }
function pintaTexto(txt, c, x, y, tam, r, contorno, alfa = 1) { const px = tam * cam().z * V.esc; if (px < 5) return; const t = texTexto(txt, c, px, contorno); usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t.t); matriz(P.img, x, y, r, t.w * tam, t.h * tam); gl.uniform1f(P.img.k, alfa); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function pintaForma(i, alfa) { if (i.fechado && i.preen > 0) { const m = malha(i.pts, 'p', () => preenche(i.pts)); usa(P.cor); matriz(P.cor, i.x, i.y, i.r, i.s, i.s); gl.uniform4f(P.cor.c, ...cor(i.cor), i.preen * alfa); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); } if (i.esp) { const m = malha(i.pts, 't' + i.esp + i.fechado, () => traco(i.pts, i.esp, i.fechado)); usa(P.cor); matriz(P.cor, i.x, i.y, i.r, i.s, i.s); gl.uniform4f(P.cor.c, ...cor(i.cor), alfa); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); } }
function pintaGrade(vx0, vy0, vx1, vy1) {
  const g = E.cena.grade; if (!g.ver || G * cam().z < 7) return; const px = 1 / (cam().z * V.esc), e = Math.max(g.esp, px), a = g.op * lim((G * cam().z - 7) / 8, 0, 1);
  const iso = EIXO[g.tipo], tr = { tracejada: 1, pontilhada: 2 }[g.traco] || 0;
  if (iso || (g.tipo === 'quadrada' && tr)) { const [pa, pb] = iso ? [iso[0] * 2, iso[1] * 2] : [G, G], ox = Math.floor(vx0 / pa) * pa, oy = Math.floor(vy0 / pb) * pb, W = vx1 - ox, H = vy1 - oy; usa(P.reta); matriz(P.reta, ox, oy, 0, 1, 1); gl.uniform4f(P.reta.c, ...cor(g.cor), a); gl.uniform2f(P.reta.ax, ...(iso || [G, G])); gl.uniform1f(P.reta.px, px); gl.uniform1f(P.reta.e, e); gl.uniform1f(P.reta.l, tr); gl.uniform1f(P.reta.iso, iso ? 1 : 0); gl.uniform1f(P.reta.g, G); gl.bindVertexArray(tmp.v); gl.bindBuffer(gl.ARRAY_BUFFER, tmp.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, W, 0, 0, H, W, H]), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return; }
  if (g.tipo === 'quadrada') { const o = [], q = (x0, y0, x1, y1) => o.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1), bx = Math.floor(vx0 / G) * G, by = Math.floor(vy0 / G) * G; for (let x = 0; bx + x <= vx1; x += G) q(x - e / 2, vy0 - by, x + e / 2, vy1 - by); for (let y = 0; by + y <= vy1; y += G) q(vx0 - bx, y - e / 2, vx1 - bx, y + e / 2); soltos(o, bx, by, 1, g.cor, a); return; }
  usa(P.hex); const T = G * R3, bx = Math.floor(vx0 / T) * T, by = Math.floor(vy0 / T) * T, w = vx1 - bx, h = vy1 - by, p = g.tipo === 'hexh';
  // quadro inteiro, com coordenadas perto de zero (o período do hexágono é G × G√3)
  const ox = p ? Math.floor(vx0 / T) * T : Math.floor(vx0 / G) * G, oy = p ? Math.floor(vy0 / G) * G : Math.floor(vy0 / T) * T, d = p ? [T / 2, G / 2] : [G / 2, T / 2];
  matriz(P.hex, ox - d[0], oy - d[1], 0, 1, 1); gl.uniform4f(P.hex.c, ...cor(g.cor), a); gl.uniform1f(P.hex.px, px); gl.uniform1f(P.hex.e, e * 1); gl.uniform1f(P.hex.g, G); gl.uniform1f(P.hex.h, p ? 1 : 0); gl.uniform1f(P.hex.l, tr);
  gl.bindVertexArray(tmp.v); gl.bindBuffer(gl.ARRAY_BUFFER, tmp.b); const W = w + 3 * T, H = h + 3 * T; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, W, 0, 0, H, W, H]), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function pintaAuras(agora, x0, y0, x1, y1, mestre) {
  let teve = false; for (const i0 of ordenados()) { if (!i0.aura || (!i0.vis && !mestre) || escondido(i0)) continue; const i = vivo(i0), d = i.aura.r * G * 2 + Math.max(i.w, i.h) * i.s, m = d / 2; if (i.x + m < x0 || i.x - m > x1 || i.y + m < y0 || i.y - m > y1) continue; teve = true; usa(P.aura); matriz(P.aura, i.x, i.y, 0, d, d); gl.uniform4f(P.aura.c, ...cor(i.aura.cor), 1); gl.uniform1f(P.aura.t, agora / 1000 % 6283 + (i.z % 7)); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  return teve;
}
function pinta(agora) {
  const c = cam(); KX = 2 * c.z / V.w; KY = -2 * c.z / V.h; atual = null; gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(...FUNDO, 1); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.STENCIL_TEST);
  const mx = V.w / 2 / c.z, my = V.h / 2 / c.z, x0 = c.x - mx, x1 = c.x + mx, y0 = c.y - my, y1 = c.y + my, mestre = E.papel === 'mestre'; const luz = luzLigada(), clima = andaClima(agora), mapas = clima && mapasDoClima(), corte = luz || clima ? NIVEL.acessorio - .01 : 1e99; if (luz) fontes(); let gradeFeita = false, aurasFeitas = false, n = 0, anim = false; const nev = [];
  // desenhos da extensão entram na ordem das camadas, entre os itens da cena
  const loc = locaisEmOrdem(); let ql = 0; V.locais = 0; V.espera = false; const locaisAte = (nv, z) => { for (; ql < loc.length && (loc[ql].n < nv || (loc[ql].n === nv && loc[ql].z <= z)); ql++) if (pintaLocal(loc[ql], x0, y0, x1, y1, agora)) anim = true; };
  if (GE.size && despede(true, agora)) anim = true;
  for (const i0 of ordenados()) {
    if (NIVEL[i0.camada] > 0 && !gradeFeita) locaisAte(.5, 1e99);
    if (!gradeFeita && NIVEL[i0.camada] > 0) { pintaGrade(x0, y0, x1, y1); gradeFeita = true; }
    // as auras ficam por baixo de todos os tokens, não só do dono
    if (!aurasFeitas && NIVEL[i0.camada] >= NIVEL.montaria) { aurasFeitas = true; if (clima) { locaisAte(NIVEL.montaria, -1e99); climaBaixo(clima, mapas, x0, y0, x1, y1, agora); } if (pintaAuras(agora, x0, y0, x1, y1, mestre)) anim = true; }
    if (i0.t === 'nev') { nev.push(i0); continue; } if (daParede(i0) || (!i0.vis && !mestre) || (luz && escondido(i0))) continue; locaisAte(Math.min(corte, NIVEL[i0.camada]), i0.z - .5);
    const i = vivo(i0), b = caixaLocal(i), R = Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])) * i.s; if (i.x + R < x0 || i.x - R > x1 || i.y + R * 1.4 < y0 || i.y - R > y1) continue; n++;
    const alfa = (i.vis ? 1 : .42) * (i.camada === 'teto' ? telhado(i) : 1);
    if (i.t === 'img') { const t = textura(i.im) || semTex(i); if (t) { const g = GE.size ? gesto(i.id, i, agora) : null, ar = LEV.size || MV.size || E.arrasto ? noAr(i, agora) : null, k = (g ? g.k : 1) * (ar ? ar.k : 1), gr = ar ? ar.g : 0; if (g) { anim = true; ondaDe(g, i); } if (ar) { if (ar.vive) anim = true; sombraDe(ar, i); } usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t); matriz(P.img, i.x, i.y, i.r + gr, i.w * i.s * k, i.h * i.s * k); gl.uniform1f(P.img.k, g ? alfa * g.a : alfa); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    else if (i.t === 'des') pintaForma(i, alfa); else if (i.t === 'txt') pintaTexto(i.txt, i.cor, i.x, i.y, i.tam * i.s, i.r, '#1a0c0acc', alfa); else if (i.t === 'nota') pintaNota(i, i.vis ? 1 : .72);
    else if (i.t === 'kit' && pintaKit(i.k, i.x, i.y, i.r, i.s, i.s, alfa, agora)) anim = true;
  }
  if (!gradeFeita) { locaisAte(.5, 1e99); pintaGrade(x0, y0, x1, y1); }
  if (GE.size && despede(false, agora)) anim = true;
  if (clima) { if (!aurasFeitas) climaBaixo(clima, mapas, x0, y0, x1, y1, agora); locaisAte(corte, 1e99); climaCima(clima, mapas, agora); }
  // a luz fica por cima dos tokens e por baixo das barras, das magias e da névoa
  if (luz) { locaisAte(corte, 1e99); if (pintaLuz(x0, y0, x1, y1, agora)) anim = true; tokensInteiros(x0, y0, x1, y1); } locaisAte(NIVEL.nevoa, 1e99);
  V.itens = n;
  // névoa: o estêncil junta as formas (cobrir = 1, revelar = 0) e uma passada só pinta o resultado
  const nova = Ferr.previa && Ferr.previa.t === 'nev' ? Ferr.previa : null;
  if (nev.length || E.cena.nevoaCheia || nova) {
    if (E.cena.nevoaCheia) { gl.clearStencil(1); gl.clear(gl.STENCIL_BUFFER_BIT); }
    gl.enable(gl.STENCIL_TEST); gl.colorMask(false, false, false, false); gl.stencilOp(gl.REPLACE, gl.REPLACE, gl.REPLACE); usa(P.cor);
    for (const i0 of nova ? nev.concat(nova) : nev) { if (!i0.vis) continue; const i = vivo(i0), m = i.esp ? malha(i.pts, 't' + i.esp, () => traco(i.pts, i.esp, false)) : malha(i.pts, 'p', () => preenche(i.pts)); gl.stencilFunc(gl.ALWAYS, i.corte ? 0 : 1, 1); matriz(P.cor, i.x, i.y, i.r, i.s, i.s); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
    gl.colorMask(true, true, true, true); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.stencilFunc(gl.EQUAL, 1, 1); soltos([x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1].map((v, k) => v - (k % 2 ? c.y : c.x)), c.x, c.y, 1, '#0b0708', mestre ? .55 : 1); gl.disable(gl.STENCIL_TEST);
    if (mestre && Ferr.nome === 'nevoa') for (const i0 of nev) { const i = vivo(i0); if (i.esp) continue; soltos(traco(i.pts.map(p => [p[0] * i.s, p[1] * i.s]).map(p => [p[0] * Math.cos(i.r) - p[1] * Math.sin(i.r), p[0] * Math.sin(i.r) + p[1] * Math.cos(i.r)]), 2 / c.z, true), i.x, i.y, 1, i.corte ? '#9be28b' : '#e9c27a', .9); }
  }
  locaisAte(1e99, 1e99);
  if (Ferr.previa && Ferr.previa.t === 'des') pintaForma(Ferr.previa, 1); if (Ferr.traco) { const q = Ferr.traco, u = 1 / c.z; fita(q.pts, 7 * u, q.pts[0][0], q.pts[0][1], '#1a0c0a', .7, q.fechado); fita(q.pts, 3.6 * u, q.pts[0][0], q.pts[0][1], q.cor, 1, q.fechado); for (const p of q.pts) disco(p[0], p[1], 5 * u, q.cor, 1); }
  pintaParedes(x0, y0, x1, y1); pintaPorCima(agora); if (pintaPonteiro(agora)) anim = true; if (pintaOlhos(agora)) anim = true; V.anima = anim || V.espera;
}
const fita = (p, e, x, y, c, a, f) => soltos(traco(p.map(q => [q[0] - x, q[1] - y]), e, f), x, y, 1, c, a);
function disco(x, y, r, c, a) { const o = []; for (let k = 0; k < 20; k++) { const p = k / 20 * 6.2832, q = (k + 1) / 20 * 6.2832; o.push(0, 0, Math.cos(p) * r, Math.sin(p) * r, Math.cos(q) * r, Math.sin(q) * r); } soltos(o, x, y, 1, c, a); }
/* seleção, alças, régua e seleção em área */
function pintaPorCima() {
  const u = 1 / cam().z, L = [...E.sel].map(id => itens().get(id)).filter(Boolean).map(vivo);
  for (const i of L) { if (i.t === 'par') continue; const q = cantos(i); fita(q, 3.6 * u, i.x, i.y, '#1a0c0a', .7, true); fita(q, 1.8 * u, i.x, i.y, i.trav ? '#b9a28c' : '#e9c27a', 1, true); }
  if (L.length === 1 && !L[0].trav && !E.arrastando && Ferr.nome === 'mover' && L[0].t !== 'nota' && mexeEm(L[0])) { const a = alcas(L[0]); fita([a.meio, a.gira], 1.8 * u, L[0].x, L[0].y, '#e9c27a', 1); for (const p of [...a.cantos, a.gira]) { disco(p[0], p[1], 7.5 * u, '#1a0c0a', .8); disco(p[0], p[1], 5.6 * u, '#fbeed3', 1); } }
  const f = L.length === 1 && alcaLuz(L[0]); if (f) { const c = L[0].luz.cor || '#ffd9a0'; fita([f.de, f.p], 5 * u, L[0].x, L[0].y, '#1a0c0a', .7); fita([f.de, f.p], 2 * u, L[0].x, L[0].y, c, 1); sinal('luz', f.p[0], f.p[1], '#ffd98a'); }
  const r = Ferr.regua; if (r) { const p = r.pts; fita(p, 7 * u, p[0][0], p[0][1], '#1a0c0a', .65); fita(p, 3.4 * u, p[0][0], p[0][1], '#ffffff', 1); for (const q of p) { disco(q[0], q[1], 7 * u, '#1a0c0a', .65); disco(q[0], q[1], 4.6 * u, '#ffffff', 1); } const f = p[p.length - 1]; pintaTexto(r.txt, '#ffffff', f[0], f[1] - 34 * u, 20 * u, 0, '#1a0c0a'); }
  const s = Ferr.area; if (s) { const q = [[s[0], s[1]], [s[2], s[1]], [s[2], s[3]], [s[0], s[3]]]; soltos(preenche(q.map(p => [p[0] - s[0], p[1] - s[1]])), s[0], s[1], 1, '#e9c27a', .14); fita(q, 1.6 * u, s[0], s[1], '#e9c27a', 1, true); }
}
function alcas(i) { const q = cantos(i), m = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], a = i.r - Math.PI / 2, d = 34 / cam().z; return { cantos: q, meio: m, gira: [m[0] + Math.cos(a) * d, m[1] + Math.sin(a) * d] }; }
function pintaPonteiro(agora) { const s = pintaOlhem(agora); return Ferr.laser.length > 0 && riscaLaser(Ferr.laser, '#ff4a5e', agora) || s; }
function riscaLaser(p, c, agora) { const u = 1 / cam().z; while (p.length && agora - p[0][2] > 700) p.shift(); for (let k = 1; k < p.length; k++) { if (p[k][3]) continue; const f = 1 - (agora - p[k][2]) / 700; fita([p[k - 1], p[k]], 9 * f * u, p[k][0], p[k][1], c, .9 * f); } if (p.length) { const f = p[p.length - 1]; disco(f[0], f[1], 7 * u, c, 1); disco(f[0], f[1], 3 * u, '#ffffff', 1); } return p.length > 0; }

/* ---------- laço ---------- */
function suja(mexendo) { if (V.pausa) { sujo = true; return; } if (mexendo) mexeAte = performance.now() + 350; sujo = true; if (!raf) { V.ultimo = 0; raf = requestAnimationFrame(quadro); } }
let soma = 0, conta = 0, bons = 0, ritmo = 16.7, espera = 40, subiu = false;
function quadro(agora) {
  raf = 0; if (V.pausa) { V.ultimo = 0; return; } if (!E.sala || E.casa) { sujo = false; V.ultimo = 0; return; } // no início não há o que desenhar
  const mexendo = performance.now() < mexeAte || V.anima, d = V.ultimo ? agora - V.ultimo : 0; V.ultimo = agora;
  if (!sujo && !mexendo && !V.teste) { if (V.qual === 'auto' && V.esc !== escalaAlvo(false)) { poeEscala(escalaAlvo(false)); pinta(agora); } aoParar(); return; }
  if (d) { V.quadros.push(d); if (V.quadros.length > 240) V.quadros.shift(); }
  // automática: mira no ritmo da própria tela (60, 90, 120 Hz). Média de 12 quadros acima dele baixa um nível; abaixo de 1 ponto por ponto,
  // só se não chegar nem a 55 quadros. Muito tempo folgado sobe um nível, e o que falhou logo depois de subir demora mais a tentar de novo.
  if (V.qual === 'auto' && mexendo && d && d < 250) { soma += d; if (d < ritmo) ritmo = Math.max(d, 8); if (++conta >= 12) { const m = soma / conta, pede = lim(ritmo * 1.35, 11.5, 18.2); soma = conta = 0; ritmo += .25; if (m > (NIVEIS[V.nivel] > 1 ? pede : 18.2) && V.nivel < NIVEIS.length - 1) { V.nivel++; espera = Math.min(400, bons < 12 && subiu ? espera * 2 : espera); subiu = false; bons = 0; } else if (m < pede && ++bons > espera && V.nivel > 0) { V.nivel--; bons = 0; subiu = true; } } }
  if (!V.minha && V.qual !== 'maximo' && V.qual !== 'auto' && mexendo && d && d < 250) vigiaIndicada(d);
  const alvo = escalaAlvo(mexendo); if (alvo !== V.esc && (mexendo || !V.anima)) poeEscala(alvo);
  if (V.teste) V.teste(agora, d);
  sujo = false; const t = performance.now(); pinta(agora); V.cpu = V.cpu * .9 + (performance.now() - t) * .1; aoQuadro(agora); raf = requestAnimationFrame(quadro);
}
tela.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; });
tela.addEventListener('webglcontextrestored', () => { TX.clear(); vulto = null; for (const id of [...AN.keys()]) soltaAnim(id); TT.clear(); FX.clear(); for (const i of [...itens().values(), ...(window.__obr ? window.__obr.locais : [])]) { const c = i.commands || (i.k && i.k.commands); if (c) MA.delete(c); } for (const i of itens().values()) if (i.pts) i.pts = i.pts.slice(); monta(); raf = 0; suja(); });
