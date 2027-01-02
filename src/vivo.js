/* Arte viva (0.24.0): cada ilustração é um boneco articulado. O personagem foi recortado do fundo em peças (heroi/<id>-c.webp, lugares em herois-atlas.js)
   e o fundo foi completado por trás dele (heroi/<id>-f.webp), por isso nada em volta estica quando ele se mexe.
   Cada peça é uma malha presa a ossos (herois.js): osso(id, pai, de, até, movimento) e corda(...) para cabelo e tecido, que recebem o vento
   e chegam atrasados em relação ao corpo. 1º passo: fundo e peças numa textura (alfa = personagem). 2º passo: luz e clima (L) por cima. */
window.Vivo = (() => {
/* ---------- movimento: tudo é função do tempo em segundos, sem estado ---------- */
const sen = Math.sin, rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, sua = f => f * f * (3 - 2 * f);
const ruido = (t, s) => { const i = Math.floor(t), f = sua(t - i); return (rnd(i + s * 57) * (1 - f) + rnd(i + 1 + s * 57) * f) * 2 - 1; };                       // vai e vem suave, -1 a 1
const pose = (t, per, s, vel = .7) => { t += rnd(s) * per; const i = Math.floor(t / per), f = Math.min(1, (t - i * per) / vel), e = 1 - Math.pow(1 - f, 3) * Math.cos(f * 2.2);   // muda de pose, passa um pouco e assenta
  const v = k => rnd(k * 3.7 + s * 91) * 2 - 1; return v(i - 1) + (v(i) - v(i - 1)) * e; };
const pulso = (t, per, dur, s) => { const i = Math.floor(t / per), a = rnd(i + s * 33) * (per - dur), f = (t - i * per - a) / dur; return f > 0 && f < 1 ? Math.sin(f * Math.PI) : 0; };   // acontece uma vez a cada `per` segundos
const vento = t => Math.max(0, Math.min(1, .5 + .28 * sen(t * .61 + 1) + .2 * sen(t * 1.33 + 4) + .12 * sen(t * 2.7)));
const M = { sen, ruido, pose, pulso, vento, rnd, sua };
/* pisca a cada 2 a 5 s, às vezes duas vezes */
const pisca = t => { const per = 3.4, i = Math.floor(t / per), a = .4 + rnd(i + 5) * 2.2, d = t - i * per - a, um = x => x < 0 || x > .3 ? 0 : x < .08 ? sua(x / .08) : x < .13 ? 1 : 1 - sua((x - .13) / .17); return Math.max(um(d), rnd(i + 77) > .7 ? um(d - .36) : 0); };

/* ---------- esqueleto ---------- */
const G = Math.PI / 180;
function esqueleto(def) {
  const B = {}, L = [];
  const poe = o => { o.p = B[o.pai] || null; B[o.id] = o; L.push(o); return o; };
  const api = {
    osso: (id, pai, de, ate, mov) => poe({ id, pai, a: de, b: ate, mov }),
    /* k: a amplitude por junta (graus), v velocidade, o onda entre juntas, s semente, l quanto o vento empurra, d atraso, c0 rigidez da raiz */
    corda: (id, pai, ps, k = {}) => { const c = { a: 3, v: 1.7, o: .7, s: 0, l: 0, d: 1.6, ...k }; for (let i = 0; i < ps.length - 1; i++) poe({ id: id + i, pai: i ? id + (i - 1) : pai, a: ps[i], b: ps[i + 1], corda: c, i, raiz: pai, n: ps.length - 1 }); }
  };
  def(api, M);
  const ang = (b, t) => { let a = 0; for (; b; b = b.p) if (b.mov) a += b.mov(t).r || 0; return a; };
  function move(t, forca, solto) {
    for (const b of L) {
      let r = 0, x = 0, y = 0, sx = 1, sy = 1; b.luz = 0; b.alfa = 1;
      if (b.mov) { const m = b.mov(t); r = m.r || 0; x = m.x || 0; y = m.y || 0; sx = m.sx || 1; sy = m.sy || 1; b.alfa = m.alfa === undefined ? 1 : m.alfa; }
      else if (b.corda) {
        const c = b.corda, i = b.i, g = (i + .6) / b.n, w = vento(t - i * .16 - c.s * .05) * forca, q = t * c.v - i * c.o + c.s;
        const on = .56 * sen(q) + .3 * sen(q * 1.71 + 1.3 - i * c.o * .4) + .14 * sen(q * 2.9 + c.s * 2);
        const z = B[b.raiz], at = z && c.d ? ang(z, t - .1 - i * .11) - ang(z, t - i * .11) : 0;
        r = (c.a * (.45 + .55 * g) * on * (.4 + .85 * w) + c.l * w * g) * solto + c.d * at; b.luz = on * (.3 + .7 * w) * Math.min(1, c.a / 5) * (i ? 1 : .4);
      }
      const co = Math.cos(r * G), si = Math.sin(r * G), jx = b.a[0], jy = b.a[1], A = co * sx, C = si * sx, D = -si * sy, E = co * sy, X = jx + x - A * jx - D * jy, Y = jy + y - C * jx - E * jy, p = b.p && b.p.m;
      const m = b.m || (b.m = new Float64Array(6));
      if (p) { m[0] = p[0] * A + p[2] * C; m[1] = p[1] * A + p[3] * C; m[2] = p[0] * D + p[2] * E; m[3] = p[1] * D + p[3] * E; m[4] = p[0] * X + p[2] * Y + p[4]; m[5] = p[1] * X + p[3] * Y + p[5]; }
      else { m[0] = A; m[1] = C; m[2] = D; m[3] = E; m[4] = X; m[5] = Y; }
    }
  }
  return { B, L, move };
}
const dist2 = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], n = vx * vx + vy * vy, k = n ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / n)) : 0, dx = x - a[0] - vx * k, dy = y - a[1] - vy * k; return dx * dx + dy * dy; };
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* os rostos de uma peça: um só (vira, osso 'cabeca') ou vários (rostos, cada um com o seu osso `cab`), como nos casais das raças */
const rostosDe = d => d.rostos || (d.vira ? [{ ...d.vira, cab: 'cabeca' }] : []);
/* malha de uma peça: só os quadradinhos que têm desenho; cada ponto segue os 4 ossos mais próximos */
function malha(r, at, esq, d, im) {
  const [, x0, y0, w, h, ax, ay] = r, P = d.solta ? Math.max(4, Math.min(8, Math.max(w, h) / 14)) : Math.max(8, Math.min(15, Math.max(w, h) / 16)), nx = Math.max(2, Math.ceil(w / P)), ny = Math.max(2, Math.ceil(h / P));
  const cv = document.createElement('canvas'); cv.width = nx * 2; cv.height = ny * 2; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(im, ax, ay, w, h, 0, 0, nx * 2, ny * 2); const px = c.getImageData(0, 0, nx * 2, ny * 2).data;
  const tem = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= ny) return false; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) if (px[((j * 2 + b) * nx * 2 + i * 2 + a) * 4 + 3] > 0) return true; return false; };
  const ids = d.o.flatMap(o => o.endsWith('*') ? esq.L.filter(b => b.id.startsWith(o.slice(0, -1)) && /^\d+$/.test(b.id.slice(o.length - 1))) : [esq.B[o]]).filter(Boolean);
  const rostos = rostosDe(d).filter(v => esq.B[v.cab]);
  const mapa = new Map(), V = [], I = [], W = [], K = [];
  const ponto = (i, j) => { const k = j * (nx + 1) + i; if (mapa.has(k)) return mapa.get(k); const x = x0 + w * i / nx, y = y0 + h * j / ny, n = V.length / 4; mapa.set(k, n);
    V.push(x, y, (ax + w * i / nx) / at[0], (ay + h * j / ny) / at[1]);
    let l = ids.map(b => [b, 1 / Math.pow(dist2(x, y, b.a, b.b) + 16, d.e || 2)]).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, b) => a + b[1], 0);
    const puxa = (b, k) => { if (!b || k <= 0) return; l = l.filter(e => e[0] !== b || (k = k + (1 - k) * e[1] / s, 0)).sort((a, e) => e[1] - a[1]).slice(0, 3); const r = l.reduce((a, e) => a + e[1], 0) || 1; l = l.map(e => [e[0], e[1] / r * (1 - k)]); l.push([b, k]); s = 1; };
    if (!d.solta) for (const v of rostos) { if (v.zona) { puxa(esq.B[v.cab], v.zona(x, y)); continue; } const q = Math.hypot((x - v.c[0]) / v.r[0], (y - v.c[1]) / v.r[1]); puxa(esq.B[v.cab], suave((1.35 - q) / .5)); }     // o rosto é rígido: cabelo solto não o puxa
    if (d.pesc) { const c = esq.B.cabeca.a; puxa(esq.B.cabeca, .9 * suave((c[1] + d.pesc[0] - y) / (d.pesc[0] + d.pesc[1])) * suave((d.pesc[2] * 1.5 - Math.abs(x - c[0])) / (d.pesc[2] * .5))); }     // pescoço: embaixo segue os ombros, em cima segue a cabeça
    if (d.pousa) puxa(esq.B[d.pousa.o], d.pousa.k(x, y));     // cabelo apoiado no ombro acompanha o ombro
    for (let q = 0; q < 4; q++) { K.push(l[q] ? esq.L.indexOf(l[q][0]) : 0); W.push(l[q] ? l[q][1] / s : 0); } return n; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!tem(i, j) && !tem(i - 1, j) && !tem(i + 1, j) && !tem(i, j - 1) && !tem(i, j + 1)) continue; const a = ponto(i, j), b = ponto(i + 1, j), e = ponto(i, j + 1), f = ponto(i + 1, j + 1); I.push(a, b, e, b, f, e); }
  return { d, V: new Float32Array(V), W: new Float32Array(W), K: new Uint16Array(K), I: new Uint16Array(I), out: new Float32Array(V.length / 4 * 7), rostos };
}

/* ---------- desenho ---------- */
const COMUM = `precision highp float;uniform float u,z;
#define T 6.2831853
float S(float n,float f){return sin(T*n*u+f);}
float ell(vec2 d,float a,vec2 r){float c=cos(a),s=sin(a);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y)/r;return dot(d,d);}
`;
const VSP = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FSF = `varying vec2 v;uniform vec4 q;uniform vec2 cam;uniform sampler2D I;uniform float chao;
void main(){vec2 p=q.xy+v*q.zw,E=vec2(864.,1152.),s=p+cam*(1.-smoothstep(250.,chao,p.y));vec3 c;
  /*F*/
  c=texture2D(I,s/E).rgb;/*G*/
  gl_FragColor=vec4(c,0.);}`;
const VSM = 'attribute vec2 p,t,o;attribute float l;uniform vec4 q;varying vec2 w,s;varying float k;void main(){w=t;s=o;k=l;vec2 a=(p-q.xy)/q.zw*2.-1.;gl_Position=vec4(a.x,-a.y,0.,1.);}';
const FSM = `varying vec2 w,s;varying float k;uniform sampler2D A,P;uniform vec4 o1,o2;uniform float pis,pi2,alfa,bri,pk;
/* pálpebra pintada: P tem à esquerda a pele sem o olho e à direita as distâncias (R até a linha de cima, G até a linha fechada, B grossura dos cílios) */
vec3 olho(vec3 c,vec2 p,float f,vec4 o,float d){   // P com dois rostos: um embaixo do outro (pk = .5)
  vec2 t=(p-o.xy)/o.zw;if(f<.01||t.x<.01||t.y<.01||t.x>.99||t.y>.99)return c;t.y=(t.y+d)*pk;
  vec3 pele=texture2D(P,vec2(t.x*.5,t.y)).rgb,k=texture2D(P,vec2(.5+t.x*.5,t.y)).rgb;if(k.b<.02)return c;
  vec2 e=(k.rg-.5)*32.;float y=mix(e.x,e.y,f),g=k.b*2.;          // y: distância até a borda da pálpebra
  pele*=1.-.16*f*smoothstep(-4.5,0.,y)-.13*f*smoothstep(1.,.2,abs(e.x+.6));
  c*=1.-.62*f*smoothstep(5.,.5,y)*smoothstep(-.4,.4,y)*smoothstep(.6,-.6,e.y)*smoothstep(.02,.12,k.b);   // sombra da pálpebra na íris
  c=mix(c,pele,smoothstep(.02,.12,k.b)*(1.-smoothstep(-.35,.35,y)));
  return mix(c,vec3(.125,.055,.06),smoothstep(g+.45,g-.45,abs(y))*smoothstep(.1,.3,k.b)*.92);}
void main(){vec4 t=texture2D(A,w);if(t.a<.004)discard;vec3 c=t.rgb/t.a;
  if(o1.z>0.&&pis>.01)c=olho(c,s,pis,o1,0.);if(o2.z>0.&&pi2>.01)c=olho(c,s,pi2,o2,1.);
  float lu=dot(c,vec3(.3,.59,.11));c*=1.+clamp(k,-1.,1.)*.17*(.35+.65*smoothstep(.02,.5,lu));
  if(bri>0.){float f=fract(z*2.)*2100.-450.;c+=vec3(1.,.93,.78)*bri*smoothstep(.24,.66,lu)*exp(-pow((s.x+s.y*.5-f)/58.,2.));}
  gl_FragColor=vec4(c*t.a,t.a)*alfa;}`;
const FSL = `varying vec2 v;uniform vec4 q;uniform vec2 cam;uniform sampler2D I;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 g=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(g),h2(g+vec2(1.,0.)),f.x),mix(h2(g+vec2(0.,1.)),h2(g+vec2(1.,1.)),f.x),f.y);}
float nevoa(vec2 p,vec2 v){p-=z*v;float n=vn(p)*.52+vn(p*2.1+3.1-z*v*.35)*.3+vn(p*4.3+7.7-z*v*.8)*.18;return n;}
float neve(vec2 p,float esc,vec2 v,float seed,float raio){   // flocos, grãos e ciscos: v = células por volta (y negativo cai)
  p*=esc;p-=z*vec2(v.x,-v.y);p.x+=.28*sin(p.y*.8+seed+T*u);vec2 g=floor(p),f=fract(p)-.5;float n=h2(g+seed*17.);vec2 c=(vec2(h2(g+seed*31.+2.),h2(g+seed*13.+5.))-.5)*.62;
  float w=raio*(.35+n*.9);return step(.42,n)*smoothstep(w,w*.25,length(f-c))*(.45+.55*n);}
vec4 folha(vec2 p,float esc,vec2 v,float seed){              // máscara, cor, luz
  p*=esc;p-=z*vec2(v.x,-v.y);p.x+=.35*sin(p.y*1.3+seed);vec2 g=floor(p),f=fract(p)-.5;float n=h2(g+seed*11.);vec2 c=(vec2(h2(g+seed*23.),h2(g+seed*7.+4.))-.5)*.5;
  float an=T*(n*3.+z*(2.+floor(n*3.))*(n>.75?-1.:1.)),tomba=.38+.62*abs(sin(an*1.3+n*9.));vec2 e=f-c;e=vec2(cos(an)*e.x+sin(an)*e.y,(-sin(an)*e.x+cos(an)*e.y)/tomba)/(.125+.06*n);
  float w=1.-e.x*e.x;w=max(w,0.);float m=step(.68,n)*smoothstep(0.,.35,w*.42-abs(e.y));return vec4(m,fract(n*13.),(.62+.5*tomba)*(1.-.35*smoothstep(.09,.0,abs(e.y))),n);}
vec2 bolha(vec2 p,float esc,vec2 v,float seed){             // aro e brilho
  p*=esc;p+=z*vec2(-v.x,v.y);p.x+=.16*sin(p.y*2.+seed+T*2.*u);vec2 g=floor(p),f=fract(p)-.5;float n=h2(g+seed*19.);vec2 e=f-(vec2(h2(g+seed),h2(g+seed*3.+1.))-.5)*.5;float R=.05+.13*n*n,l=length(e);
  float on=step(.76,n);return on*vec2(smoothstep(R,R*.86,l)*(smoothstep(R*.45,R,l)*.8+.08),smoothstep(R*.26,R*.05,length(e-vec2(-.36,-.4)*R)));}
float vapor(vec2 p,vec2 o,vec2 w,float n){float f=fract(u*n+.2)*1.6;if(f>1.)return 0.;vec2 e=p-o-w*f;float R=mix(7.,44.,f);return exp(-dot(e,e)/(R*R))*smoothstep(0.,.18,f)*smoothstep(1.,.35,f)*(.5+.9*vn(p*.05-w*f*.03));}
void main(){vec2 p=q.xy+v*q.zw;vec4 t=texture2D(I,vec2(v.x,1.-v.y));vec3 c=t.rgb;float ch=t.a,raj=.62+.38*S(1.,-.6);
  /*L*/
  gl_FragColor=vec4(c,1.);}`;
const PRUIDO = FSL.slice(FSL.indexOf('float h2('), FSL.indexOf('float neve('));
const carrega = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = s; });
/* montar sem prender a tela: as imagens se decodificam fora dela, os shaders se compilam em paralelo e a malha é feita aos poucos. o.vale() falso = desistiu */
const solta = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); }), quadro = () => new Promise(ok => { const f = setTimeout(ok, 60); requestAnimationFrame(() => { clearTimeout(f); ok(); }); });
const crua = (im, alfa) => im && window.createImageBitmap ? createImageBitmap(im, { premultiplyAlpha: alfa ? 'premultiply' : 'none' }).catch(() => im) : Promise.resolve(im);
const aquece = o => [o.fundo, o.folha, o.palpebra].filter(Boolean).forEach(s => { const i = new Image(); i.src = s; });
/* cv: canvas; o: personagem de herois.js {fundo, folha, palpebra, olhos, esq, pecas, L, F, G, foco:[x,y], largura, dpr, fps, manual, guarda} */
async function monta(cv, o) {
  const g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: !!o.guarda }); if (!g) return null; const pz = g.getExtension('KHR_parallel_shader_compile'), vale = () => !o.vale || o.vale(), fora = () => { g.getExtension('WEBGL_lose_context')?.loseContext(); return null; };
  const atlas = o.atlas || HeroisAtlas[o.id], [fundo, folha, pal] = await Promise.all([carrega(o.fundo), carrega(o.folha), o.palpebra ? carrega(o.palpebra) : null].map((c, i) => c && c.then(im => crua(im, i === 1)))); if (!vale()) return fora();
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; };
  const prog = (vs, fs) => { const p = g.createProgram(), U = {}; g.attachShader(p, sh(g.VERTEX_SHADER, vs)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(p); return { p, u: n => n in U ? U[n] : (U[n] = g.getUniformLocation(p, n)), a: n => g.getAttribLocation(p, n) }; };
  const pf = prog(VSP, COMUM + PRUIDO + FSF.replace('/*F*/', () => o.F || '').replace('/*G*/', () => o.G || '')), pm = prog(VSM, COMUM + FSM), pl = prog(VSP, COMUM + FSL.replace('/*L*/', () => o.L || ''));
  if (pz) for (let i = 0; i < 240 && [pf, pm, pl].some(x => !g.getProgramParameter(x.p, pz.COMPLETION_STATUS_KHR)); i++) await quadro();
  for (const x of [pf, pm, pl]) { if (!pz) await solta(); if (!g.getProgramParameter(x.p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(x.p) || g.getAttachedShaders(x.p).map(s => g.getShaderInfoLog(s)).join(' ')); } if (!vale()) return fora();
  const tex = (im, alfa) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, w] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, w);
    if (im) { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!alfa); const f = alfa ? g.RGBA : g.RGB; g.texImage2D(g.TEXTURE_2D, 0, f, f, g.UNSIGNED_BYTE, im); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); } return t; };
  const tI = tex(fundo); await solta(); const tA = tex(folha, true); await solta(); const tP = pal && tex(pal), tF = tex(), fb = g.createFramebuffer();
  const esq = esqueleto(o.esq), peca = [], dyn = g.createBuffer(); for (const r of atlas[2]) if (o.pecas[r[0]]) { await solta(); if (!vale()) return fora(); peca.push(malha(r, atlas, esq, o.pecas[r[0]], folha)); } [fundo, folha, pal].forEach(b => b && b.close && b.close());
  for (const m of peca) { m.ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, m.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.I, g.STATIC_DRAW); }
  const tri = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, tri); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const liga = (t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); };
  function cheia(p, dentro) { g.bindBuffer(g.ARRAY_BUFFER, tri); const l = p.a('p'); for (let i = 0; i < 4; i++) if (i !== l) g.disableVertexAttribArray(i); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); g.disable(g.BLEND); g.drawArrays(g.TRIANGLES, 0, 3); }
  const NADA = [0, 0, 0, 0], [O1, O2] = Array.isArray((o.olhos || [])[0]) ? o.olhos : [o.olhos || NADA];
  let vivo = true, px = 0, py = 0, tx = 0, ty = 0, ult = 0, lento = 0, corte = 1, FW = 0, FH = 0;
  function deforma(m, t, cx, cy) {
    const { V, W, K, out, d } = m, n = V.length / 4, B = esq.L, RO = rostosDe(d).map(vi => [vi, vi.x(t), vi.y(t)]), pr = d.prof || 0;
    for (let i = 0; i < n; i++) {
      let x = V[i * 4], y = V[i * 4 + 1], X = 0, Y = 0, l = 0; const x0 = x, y0 = y;
      for (const [vi, gx, gy] of RO) { const a = (x0 - vi.c[0]) / vi.r[0], b = (y0 - vi.c[1]) / vi.r[1], f = 1 - a * a - b * b; if (f > 0) { x += gx * f; y += gy * f; } }     // rosto vira: o meio anda mais que a borda
      for (let q = i * 4; q < i * 4 + 4; q++) { const w = W[q]; if (!w) continue; const b = B[K[q]], e = b.m; X += w * (e[0] * x + e[2] * y + e[4]); Y += w * (e[1] * x + e[3] * y + e[5]); l += w * b.luz; }
      const j = i * 7; out[j] = X + cx * pr; out[j + 1] = Y + cy * pr; out[j + 2] = V[i * 4 + 2]; out[j + 3] = V[i * 4 + 3]; out[j + 4] = x0; out[j + 5] = y0; out[j + 6] = l;
    }
  }
  /* t em segundos */
  function pinta(t) {
    const dpr = (o.dpr || Math.min(2, window.devicePixelRatio || 1)) * corte, Wc = Math.round(cv.clientWidth * dpr) || cv.width, Hc = Math.round(cv.clientHeight * dpr) || cv.height;
    if (cv.width !== Wc || cv.height !== Hc) { cv.width = Wc; cv.height = Hc; }
    if (FW !== Wc || FH !== Hc) { FW = Wc; FH = Hc; liga(tF, 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, Wc, Hc, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tF, 0); }
    const m = 14, zo = 1 - .012 * (1 + sen(t * .23)); let w = Math.min(864 - 2 * m, o.inteiro && o.inteiro() ? 864 : o.largura || 620) * zo, hh = w * Hc / Wc; if (hh > 1152 - 2 * m) { hh = 1152 - 2 * m; w = hh * Wc / Hc; }
    const x = Math.max(m, Math.min(864 - m - w, (o.foco || [440, 0])[0] + (o.passeio || 0) * Math.cos(t * .2) - w / 2)), y = Math.max(m, Math.min(1152 - m - hh, (o.foco || [440, 0])[1]));
    px += (tx - px) * .06; py += (ty - py) * .06; const cx = px + 5 * sen(t * .31), cy = py + 2.4 * sen(t * .24 + 1), u = t / 12;
    const base = p => { g.useProgram(p.p); g.uniform4f(p.u('q'), x, y, w, hh); g.uniform1f(p.u('u'), u % 1); g.uniform1f(p.u('z'), u % 256); };
    g.viewport(0, 0, Wc, Hc); g.bindFramebuffer(g.FRAMEBUFFER, fb);
    base(pf); liga(tI, 0); g.uniform1i(pf.u('I'), 0); g.uniform2f(pf.u('cam'), cx * .8, cy * .8); g.uniform1f(pf.u('chao'), o.chao || 1000); cheia(pf);
    esq.move(t, o.vento === undefined ? 1 : o.vento, o.solto || 1.2);
    base(pm); liga(tA, 0); g.uniform1i(pm.u('A'), 0); if (tP) liga(tP, 1); g.uniform1i(pm.u('P'), 1); g.uniform1f(pm.u('pis'), pisca(t)); g.uniform1f(pm.u('pi2'), pisca(t * .93 + 61.7)); g.uniform1f(pm.u('pk'), O2 ? .5 : 1); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindBuffer(g.ARRAY_BUFFER, dyn);
    const at = ['p', 't', 'o', 'l'].map(n => pm.a(n));
    for (const e of peca) {
      const al = e.d.o.length === 1 && esq.B[e.d.o[0]] ? esq.B[e.d.o[0]].alfa : 1; if (al < .01) continue;
      deforma(e, t, cx, cy); g.bufferData(g.ARRAY_BUFFER, e.out, g.DYNAMIC_DRAW); at.forEach((l, i) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, i < 3 ? 2 : 1, g.FLOAT, false, 28, i * 8); });
      g.uniform4fv(pm.u('o1'), e.d.olho && tP ? O1 : NADA); g.uniform4fv(pm.u('o2'), e.d.olho && tP && O2 ? O2 : NADA); g.uniform1f(pm.u('alfa'), al); g.uniform1f(pm.u('bri'), e.d.brilho || 0);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e.ib); g.drawElements(g.TRIANGLES, e.I.length, g.UNSIGNED_SHORT, 0);
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null); base(pl); liga(tF, 0); g.uniform1i(pl.u('I'), 0); g.uniform2f(pl.u('cam'), cx, cy); cheia(pl);
  }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let pausado = false; function laco(t) { if (!vivo) return; requestAnimationFrame(laco); if (pausado || document.hidden || !cv.offsetParent || t - ult < 1000 / (o.fps || 60) - 3) return;
    const d = t - ult, meta = 1000 / (o.fps || 60); ult = t; if (d < 400) lento += d > meta * 1.7 ? 1 : lento > 0 ? -.5 : 0; if (lento > 14 && corte > .5) { corte *= .75; lento = 0; }   // aparelho não acompanha: menos pontos, mesma fluidez
    pinta(quieto.matches ? 1 : t / 1000); }
  if (!o.manual) { pinta(quieto.matches ? 1 : performance.now() / 1000); requestAnimationFrame(laco); addEventListener('pointermove', olha, { passive: true }); }
  function olha(e) { tx = (e.clientX / innerWidth - .5) * -11; ty = (e.clientY / innerHeight - .5) * -7; }
  return { pinta, pausa(s) { pausado = s; }, para() { vivo = false; removeEventListener('pointermove', olha); g.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
return { monta, aquece, carrega, M };
})();
