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

/* GERADO por ferramentas/herois/empacota.py: folha [largura, altura, [[peça, x, y, larg, alt na arte, x, y na folha], ... de trás para a frente]] */
window.HeroisAtlas={"naim":[1280,643,[["capa",303,129,548,482,412,0],["saia",360,755,291,234,964,0],["corpo",262,519,408,612,0,0],["aba",513,724,194,191,964,448],["gola",364,407,221,206,964,238],["tranca",443,377,124,151,412,486],["cabeca",369,390,137,150,540,486]]],"caelrion":[1024,1010,[["arco2",69,570,236,314,672,0],["faixa",80,351,312,205,320,733],["corpo",286,123,316,1006,0,0],["tunica",186,378,348,453,320,0],["cabelo",281,34,255,186,757,582],["cabeca",346,19,146,174,636,772],["franja",379,46,92,92,786,772],["arco3",537,745,231,260,757,318],["arco1",419,236,433,272,320,457]]],"eli":[1024,1218,[["penas",475,571,365,400,634,460],["corpo",79,227,630,925,0,0],["pano",99,632,295,456,634,0],["cabeca",86,141,340,338,634,864],["braco",132,360,411,285,0,929]]],"zinnie":[1024,1200,[["capatras",153,602,290,242,480,679],["rabo",557,251,123,189,834,256],["corpo",36,257,824,675,0,0],["manto",343,326,476,300,0,679],["laco2",474,325,143,252,828,0],["cabelo",450,267,65,160,834,627],["cabeca",450,231,186,174,834,449],["franja",494,272,78,137,903,627],["laco",565,221,72,115,903,768],["rifle",34,522,830,213,0,983],["corvo",21,436,94,115,834,887]]],"jafivh":[1024,997,[["panotras",350,695,201,239,707,0],["corpo",201,135,427,993,0,0],["tabardo",320,497,140,351,563,0],["espada",512,189,128,917,431,0],["braco",541,241,188,181,707,243],["cabelo",291,86,209,136,758,428],["cabeca",319,55,191,163,563,428],["franja",378,70,81,85,758,568]]],"amalia":[1024,1759,[["cortE",0,0,315,513,0,944],["cortD",518,0,346,940,0,0],["capa",479,354,156,327,740,1305],["corpo",0,319,637,833,350,0],["perna",259,586,253,464,740,837],["mecha",324,409,83,271,900,1305],["cabeca",337,209,225,294,0,1461],["maoR",291,336,119,119,229,1534],["mao",464,470,154,98,352,1534],["planta",0,376,386,693,350,837]]],"dorn":[1280,785,[["penas",562,68,130,158,837,496],["corpo",157,109,645,781,0,0],["escudo",489,307,328,492,649,0],["machado",72,431,280,308,981,330],["cabeca",357,116,184,162,649,496],["barba",295,202,195,326,981,0]]],"calliope":[1280,1302,[["capa",524,385,234,380,724,397],["aguia",0,219,322,393,724,0],["corpo",0,7,720,1087,0,0],["braco",503,227,191,224,962,546],["cabelo",317,172,109,258,1050,284],["cabeca",316,115,223,204,962,774],["morcego",276,570,257,197,808,982],["coelho",458,531,185,280,1050,0],["mariposa",526,204,82,76,1189,284],["galho",0,0,804,207,0,1091]]],"frilah":[1792,987,[["pele",6,169,839,983,0,0],["corpo",106,267,585,876,843,0],["bracoE",165,463,171,121,1432,523],["martelo",529,410,252,306,1432,0],["trancaE",178,284,196,93,1432,648],["cabeca",295,142,208,209,1432,310]]],"kanzai":[1280,953,[["mantotras",223,356,507,755,261,0],["corpo",333,201,257,949,0,0],["manto",246,92,435,434,772,0],["maoD",591,369,99,196,937,438],["espada",473,356,162,127,772,710],["cinto",372,440,161,268,772,438],["maoE",395,127,121,167,1040,438],["cabelo",323,62,149,123,261,759],["cabeca",323,26,128,152,1040,609],["franja",358,49,36,71,1211,0]]]};

/* Personagens do livro na abertura (0.24.0): um por classe, os do capítulo de Classes. Só entram aqui personagens do livro, nunca o do jogador.
   Arquivos (ferramentas/herois/): heroi/<id>.webp arte parada, -f fundo sem o personagem, -c peças recortadas (lugares em herois-atlas.js), -p pálpebras, -t miniatura.
   esq(E, M) monta os ossos em coordenadas da arte 864×1152; pecas diz a que ossos cada peça obedece; F/G mexem só no fundo; L = luz e clima. Funções em vivo.js. */
window.Herois = (() => {
const f = (id, p) => ({ id, img: `../heroi/${id}.webp`, fundo: `../heroi/${id}-f.webp`, folha: `../heroi/${id}-c.webp`, palpebra: p.olhos ? `../heroi/${id}-p.webp` : '', largura: 600, ...p });
/* respiração: o peito abre e sobe um pouco; r = balanço próprio */
const peito = (M, s, r = .6, k = 1) => t => ({ r: r * M.ruido(t * .33, s), x: 2.2 * k * M.ruido(t * .27, s + 1), y: -2.2 * k * M.sen(t * 1.55), sx: 1 + .005 * k * M.sen(t * 1.55), sy: 1 + .015 * k * M.sen(t * 1.55) });
const cabeca = (M, s, r = 2.6, per = 4.2) => t => ({ r: 1.25 * r * M.pose(t, per, s, 1) + .7 * M.ruido(t * .5, s + 3), y: .7 * M.sen(t * 1.55 - .5) });
const vira = (c, r, s, k = 3, per = 4.2) => ({ c, r, x: t => k * Vivo.M.pose(t, per, s, 1), y: t => k * .45 * Vivo.M.pose(t, per * 1.3, s + 9, 1.2) });
const L = [
  f('amalia', { solto: 1.6, classe: 'Guerreiro', nome: 'Amalia Gowen, a Princesa de Crimson', olhos: [382, 292, 86, 48], foco: [440, 40], largura: 560, pos: '51% 4%', chao: 1050, vento: .75,
    esq(E, M) {
      E.osso('trono', '', [470, 760], [560, 1130]); E.osso('tronco', '', [465, 640], [450, 400], peito(M, 1, .9));
      E.osso('ombroE', 'tronco', [345, 440], [300, 520]); E.osso('ombroD', 'tronco', [560, 440], [600, 530]);
      E.osso('cabeca', 'tronco', [440, 385], [425, 235], t => ({ r: 2.3 * M.pose(t, 5, 2, 1.2) + .5 * M.ruido(t * .5, 5) }));
      E.osso('maoR', 'cabeca', [372, 350], [372, 410], t => ({ r: 1.5 * M.ruido(t * .4, 8) }));
      E.osso('mao', 'tronco', [598, 535], [490, 495], t => ({ r: 4 * M.pose(t, 3.4, 11, .8) + 1.6 * M.sen(t * 1.9) }));
      E.osso('perna', '', [500, 625], [395, 870], t => ({ r: 1.1 * M.sen(t * 1.25) })); E.osso('pe', 'perna', [385, 890], [290, 1020], t => ({ r: 5.5 * M.sen(t * 2.5 + .6) * (.35 + .65 * M.vento(t * .7)) }));
      E.corda('mechaL', 'cabeca', [[500, 330], [525, 385], [525, 440]], { a: 4, s: 2 }); E.corda('mecha', 'tronco', [[378, 415], [368, 500], [350, 600], [345, 690]], { a: 4, s: 1, v: 1.4 });
      E.corda('capa', 'tronco', [[555, 395], [605, 470], [585, 540], [560, 640]], { a: 3, s: 4 });
      E.corda('ce', '', [[90, -20], [100, 170], [80, 340], [40, 520]], { a: 1.6, v: 1.1, s: 1 }); E.corda('cx', '', [[240, -20], [245, 130], [190, 280], [110, 440]], { a: 1.8, v: 1.1, s: 1.6 });
      E.corda('cda', '', [[620, -20], [650, 170], [720, 340], [815, 480]], { a: .8, v: 1, s: 3 }); E.corda('cdb', '', [[800, -20], [810, 240], [820, 480]], { a: .5, v: 1, s: 3.5 }); E.corda('cdc', '', [[822, 485], [812, 700], [810, 920]], { a: 1.9, v: 1.2, s: 4 });
      const p = { v: 1.5, o: .5, d: 0, l: .8 }; E.corda('pa', '', [[40, 1040], [55, 800], [30, 560], [20, 385]], { a: 1.5, s: 0, ...p }); E.corda('pb', 'pa0', [[55, 800], [110, 630], [230, 525], [345, 530]], { a: 2, s: 1, ...p }); E.corda('pc', 'pa0', [[55, 800], [180, 690], [300, 680], [395, 742]], { a: 2, s: 2, ...p }); E.corda('pd', 'pa0', [[55, 850], [160, 800], [265, 865]], { a: 2.2, s: 3, ...p }); E.corda('pe', 'pa1', [[50, 700], [130, 560], [245, 450]], { a: 2, s: 4, ...p }); E.corda('pf', 'pa0', [[45, 900], [100, 890], [160, 965]], { a: 2, s: 5, ...p });
    },
    pecas: { cortE: { o: ['ce*', 'cx*'], prof: -.4 }, cortD: { o: ['cda*', 'cdb*', 'cdc*'], prof: -.4 }, capa: { o: ['tronco', 'capa*'] }, corpo: { o: ['trono', 'tronco', 'ombroE', 'ombroD'], brilho: .1, pesc: [35, 12, 40] }, perna: { o: ['perna', 'pe'] }, mecha: { o: ['mecha*'] }, cabeca: { o: ['cabeca', 'mechaL*'], olho: 1, vira: vira([432, 315], [70, 90], 2, 3, 5) }, maoR: { o: ['maoR', 'ombroE'], brilho: .3 }, mao: { o: ['mao'] }, planta: { o: ['pa*', 'pb*', 'pc*', 'pd*', 'pe*', 'pf*'], prof: .9 } },
    L: `float vela=.5+.25*S(5.,0.)+.17*S(11.,1.)+.08*S(17.,2.);c*=1.+vec3(.20,.10,.02)*(vela-.35)*smoothstep(760.,120.,length((p-vec2(120.,760.))*vec2(1.,.8)));
      float cone=smoothstep(1.,0.,abs(p.x-432.-(p.y*.05))/(95.+p.y*.36))*smoothstep(-60.,120.,p.y)*smoothstep(980.,260.,p.y),raio=.72+.16*sin(p.x*.045+T*u)+.12*sin(p.x*.093-T*2.*u+2.);c+=vec3(1.,.86,.62)*cone*raio*(.070+.018*S(1.,.5));
      float pp=neve(p-cam*.9,.021,vec2(.6,3.),1.,.05)+.8*neve(p-cam*.5,.034,vec2(.5,4.),9.,.05)+.6*neve(p-cam*1.7,.0135,vec2(.4,2.),5.,.045);c+=vec3(1.,.83,.52)*pp*(.10+.75*cone)*smoothstep(.8,1.3,ell(p-vec2(428.,318.),0.,vec2(56.,66.)));` }),
  f('naim', { solto: 1.15, classe: 'Assassino', nome: 'Naim, o Sem Destino', foco: [500, 300], pos: '62% 30%', chao: 1000, vento: 1.15,
    esq(E, M) {
      E.osso('peE', '', [345, 930], [285, 1055]); E.osso('peD', '', [462, 960], [470, 1115]);
      E.osso('quadril', '', [420, 1000], [440, 740], t => ({ r: .8 * M.ruido(t * .3, 1), y: -.8 * M.sen(t * 1.6) })); E.osso('coxa', 'quadril', [360, 770], [335, 880]); E.osso('coxaD', 'quadril', [470, 790], [462, 890]);
      E.osso('tronco', 'quadril', [455, 710], [470, 565], peito(M, 2, .9)); E.osso('cabeca', 'tronco', [462, 545], [430, 435], cabeca(M, 5, 1.7));
      E.corda('bracoD', 'tronco', [[562, 600], [568, 680], [575, 750]], { a: .9, s: 3 });
      const v = { v: 3.1, o: .85, d: .8 }; E.corda('ca', 'tronco', [[470, 540], [390, 420], [345, 310], [375, 210], [470, 138]], { a: 7, s: 0, l: 2, ...v }); E.corda('cb', 'tronco', [[480, 530], [450, 390], [440, 270]], { a: 5, s: .4, l: 1, ...v });
      E.corda('cc', 'tronco', [[490, 540], [560, 430], [625, 400], [700, 450], [790, 495], [835, 425]], { a: 6.5, s: 1.1, l: -1.5, ...v }); E.corda('cd', 'tronco', [[500, 555], [570, 545], [650, 550], [740, 565], [820, 520]], { a: 6, s: 1.4, l: -1.5, ...v });
      E.corda('sa', 'quadril', [[540, 770], [560, 850], [550, 930]], { a: 5, s: 2, l: -3, v: 2.8, o: .7 }); E.corda('sb', 'quadril', [[570, 770], [610, 830], [640, 880]], { a: 5, s: 2.3, l: -3, v: 2.8, o: .7 }); E.corda('sc', 'quadril', [[430, 790], [435, 870]], { a: 3, s: 1, v: 2.4 });
      E.corda('aa', 'quadril', [[540, 750], [610, 745], [665, 765], [700, 825]], { a: 7, s: 3, l: -4, v: 3.3, o: .8 }); E.corda('ab', 'quadril', [[560, 780], [620, 810], [655, 850], [664, 905]], { a: 7, s: 3.5, l: -4, v: 3.3, o: .8 });
      E.corda('tr', 'cabeca', [[495, 505], [545, 495], [556, 440], [535, 400], [500, 385]], { a: 9, s: 1, l: 4, v: 3.4, o: .9, d: 2 }); E.corda('coc', 'cabeca', [[402, 444], [394, 422], [408, 400]], { a: 11, s: 2, v: 3.2, l: 3 });
    },
    pecas: { capa: { o: ['ca*', 'cb*', 'cc*', 'cd*'], e: 1.6 }, saia: { o: ['sa*', 'sb*', 'sc*'] }, corpo: { o: ['peE', 'peD', 'quadril', 'coxa', 'coxaD', 'tronco', 'bracoD*'] }, aba: { o: ['aa*', 'ab*'] }, gola: { o: ['tronco'], pesc: [0, 45, 34] }, tranca: { o: ['tr*'] }, cabeca: { o: ['cabeca', 'coc*'], vira: vira([430, 485], [55, 65], 5, 1.5) } },
    L: `float chao=smoothstep(800.,1060.,p.y),po1=nevoa((p-cam*1.5)*vec2(.0045,.011),vec2(9.,0.)),po2=nevoa((p-cam*.5)*vec2(.006,.016)+7.,vec2(6.,.5));
      c=mix(c,vec3(.95,.86,.76),chao*(1.-.6*ch)*smoothstep(.5,.85,po2)*.55*(.5+.5*raj));c=mix(c,vec3(.97,.89,.8),smoothstep(840.,1130.,p.y)*smoothstep(.48,.86,po1)*.5*(.45+.55*raj));
      float gr=neve((p-cam*1.7)*vec2(.4,1.),.03,vec2(16.,-2.),3.,.12)+.8*neve((p-cam)*vec2(.45,1.),.05,vec2(20.,-3.),8.,.12);c=mix(c,vec3(.72,.55,.42),gr*.5*smoothstep(300.,900.,p.y));` }),
  f('frilah', { solto: 1.35, classe: 'Berserker', nome: 'Frilah Ludiood', olhos: [347, 241, 88, 48], foco: [425, 130], pos: '49% 12%', chao: 1000,
    esq(E, M) {
      E.osso('peE', '', [230, 900], [180, 1090]); E.osso('peD', '', [555, 880], [580, 1110]); E.osso('quadril', '', [420, 760], [430, 620], t => ({ r: .5 * M.ruido(t * .3, 1), y: -.8 * M.sen(t * 1.5) })); E.osso('coxaE', 'quadril', [340, 690], [250, 800]); E.osso('coxaD', 'quadril', [500, 640], [530, 770]);
      E.osso('tronco', 'quadril', [425, 590], [400, 350], peito(M, 3, .9, 1.4)); E.osso('ombroD', 'tronco', [500, 360], [575, 420]); E.osso('cabeca', 'tronco', [405, 340], [395, 180], cabeca(M, 4, 3.2, 3.8));
      E.osso('bracoE', 'tronco', [318, 520], [195, 545], t => ({ r: 3 * M.pose(t, 3.2, 6, .6) + .6 * M.sen(t * 1.5), sx: 1 + .02 * M.pulso(t, 5, 1, 3) })); E.osso('martelo', 'tronco', [575, 420], [660, 520], t => ({ r: 1.6 * M.pose(t, 4.6, 9, .9) + .6 * M.sen(t * 1.5) })); E.osso('cabo', 'martelo', [660, 520], [715, 700]);
      const v = { v: 2, o: .7, d: .5 }; E.corda('pa', 'tronco', [[330, 400], [190, 470], [90, 580], [45, 665]], { a: 2.6, s: 0, ...v }); E.corda('pb', 'tronco', [[380, 560], [220, 720], [120, 850], [130, 920]], { a: 2.6, s: 1, ...v }); E.corda('pc', 'tronco', [[420, 600], [400, 780], [410, 920], [420, 1045]], { a: 2.6, s: 2, ...v }); E.corda('pd', 'tronco', [[500, 560], [650, 720], [740, 860], [700, 960]], { a: 2.6, s: 3, ...v }); E.corda('pe', 'tronco', [[500, 400], [690, 380], [800, 530], [830, 670]], { a: 2.4, s: 4, ...v }); E.corda('pf', 'tronco', [[480, 380], [560, 260], [640, 230]], { a: 1.8, s: 5, ...v });
      E.corda('ta', 'cabeca', [[328, 335], [275, 335], [230, 347], [188, 362]], { a: 6, s: 1, v: 2.3 }); E.corda('tb', 'cabeca', [[450, 285], [462, 340]], { a: 4, s: 2 });
    },
    pecas: { pele: { o: ['pa*', 'pb*', 'pc*', 'pd*', 'pe*', 'pf*', 'tronco'], e: 1.6 }, corpo: { o: ['peE', 'peD', 'quadril', 'coxaE', 'coxaD', 'tronco', 'ombroD'], pesc: [28, 18, 42] }, bracoE: { o: ['bracoE'] }, martelo: { o: ['martelo', 'cabo'] }, trancaE: { o: ['ta*'] }, cabeca: { o: ['cabeca', 'tb*'], olho: 1, vira: vira([390, 265], [75, 90], 4, 3.5, 3.8) } },
    L: `float fd=1.-ch;c=mix(c,vec3(.72,.84,.93),fd*smoothstep(.42,.85,nevoa((p-cam*.4)*vec2(.0035,.007),vec2(-4.,.6)))*.42*smoothstep(150.,520.,p.y));
      c=mix(c,vec3(.9,.95,1.),fd*neve(p+cam*.4,.03,vec2(-5.,-9.),2.,.13)*.75);c=mix(c,vec3(.93,.97,1.),vapor(p,vec2(392.,312.),vec2(-46.,-34.),3.)*.42);
      c=mix(c,vec3(.95,.98,1.),(neve(p-cam*1.3,.0185,vec2(-5.,-8.),5.,.11)*.9+neve(p-cam*1.9,.0095,vec2(-4.,-6.),9.,.085)*.55)*smoothstep(.9,1.6,ell(p-vec2(400.,265.),0.,vec2(70.,75.))));
      c=mix(c,vec3(.86,.93,.98),smoothstep(860.,1130.,p.y)*smoothstep(.45,.9,nevoa((p-cam*1.6)*vec2(.005,.012),vec2(-9.,0.)))*.55);` }),
  f('zinnie', { classe: 'Caçador', nome: 'Zinnie Amice', olhos: [465, 307, 66, 38], foco: [430, 170], passeio: 110, pos: '66% 14%', chao: 850, vento: .85,
    esq(E, M) {
      E.osso('chao1', '', [420, 870], [800, 850]); E.osso('chao2', '', [470, 670], [700, 760]); E.osso('tronco', '', [600, 690], [575, 410], peito(M, 2, .7)); E.osso('bracoD', 'tronco', [760, 480], [780, 600]); E.osso('bracoE', 'tronco', [460, 480], [400, 570]);
      E.osso('cabeca', 'tronco', [560, 398], [530, 250], cabeca(M, 7, 3.2)); E.corda('rabo', 'cabeca', [[603, 300], [628, 345], [640, 402]], { a: 12, s: 1, v: 2.1, l: -3 }); E.corda('la', 'cabeca', [[606, 292], [590, 260], [580, 230]], { a: 8, s: 2, v: 2.2 }); E.corda('lb', 'cabeca', [[606, 292], [618, 262], [626, 234]], { a: 8, s: 3, v: 2.2 }); E.corda('ha', 'cabeca', [[461, 298], [462, 330], [465, 370], [472, 416]], { a: 7, s: 4, v: 2, l: -3 }); E.corda('fa', 'cabeca', [[534, 294], [540, 330], [538, 365], [527, 402]], { a: 6, s: 2.6, v: 2, l: -3 });
      E.corda('ln', 'tronco', [[560, 470], [560, 510], [560, 550]], { a: 4, s: 2 }); E.osso('peitilho', 'tronco', [555, 400], [558, 470]);
      E.corda('ma', 'tronco', [[540, 440], [450, 490], [395, 590]], { a: 1.8, s: 1 }); E.corda('mb', 'tronco', [[600, 440], [720, 470], [808, 500]], { a: 1.4, s: 2 });
      E.corda('cp', '', [[385, 670], [345, 750], [260, 790], [160, 820]], { a: 3.4, s: 0, d: 0 });
      E.osso('rifle', '', [720, 640], [50, 545], t => ({ r: .55 * M.ruido(t * .35, 4) + .22 * M.sen(t * 1.55 - .4), y: -.7 * M.sen(t * 1.55) }));
      E.osso('corvo', 'rifle', [72, 540], [70, 480], t => { const h = M.pulso(t, 5.5, .35, 2); return { r: 5 * M.pose(t, 2.3, 3, .25) * .5, y: -13 * h, x: 4 * M.pose(t, 5.5, 8, .3), sy: 1 + .06 * h + .012 * M.sen(t * 4) }; }); E.osso('corvoC', 'corvo', [84, 468], [92, 445], t => ({ r: 15 * M.pose(t, 1.5, 5, .16) })); E.corda('corvoR', 'corvo', [[62, 510], [32, 540]], { a: 3, s: 0, v: 4 });
    },
    pecas: { capatras: { o: ['cp*'] }, rabo: { o: ['rabo*'] }, corpo: { o: ['chao1', 'chao2', 'tronco', 'bracoD', 'bracoE'], pesc: [28, 20, 40] }, manto: { o: ['tronco', 'ma*', 'mb*'] }, laco2: { o: ['peitilho', 'ln*'], brilho: .25 }, cabelo: { o: ['ha*'], solta: 1 }, cabeca: { o: ['cabeca'], vira: vira([510, 325], [70, 90], 7, 3.5) }, franja: { o: ['fa*'], solta: 1, vira: vira([510, 325], [70, 90], 7, 3.5) }, laco: { o: ['la*', 'lb*'] }, rifle: { o: ['rifle'], brilho: .18 }, corvo: { o: ['corvo', 'corvoC', 'corvoR*'] } },
    L: `float fd=1.-ch,n1=nevoa((p+cam*.4)*vec2(.0028,.0062),vec2(3.,.2)),n2=nevoa((p-cam*1.6)*vec2(.0038,.0085)+4.,vec2(5.,0.));
      c=mix(c,vec3(.79,.82,.87),fd*smoothstep(.36,.82,n1)*.62*smoothstep(1000.,420.,p.y));c=mix(c,vec3(.8,.82,.85),smoothstep(.5,.9,n2)*smoothstep(700.,960.,p.y)*smoothstep(1400.,980.,p.y)*.38);
      c=mix(c,vec3(.93,.95,.98),vapor(p,vec2(462.,358.),vec2(-52.,-22.),3.)*.32);c=mix(c,vec3(.95,.93,.86),neve(p-cam*1.4,.013,vec2(3.,1.),4.,.05)*.7*smoothstep(.9,1.6,ell(p-vec2(500.,325.),0.,vec2(62.,75.))));` }),
  f('caelrion', { solto: 1.15, classe: 'Elementar', nome: 'Caelrion Tharal, Autoproclamado Deus', olhos: [365, 94, 32, 26], foco: [440, 10], pos: '50% 0%', chao: 4000,
    esq(E, M) {
      E.osso('ar', '', [440, 560], [440, 500], t => ({ y: 13 * M.sen(t * 1.02), x: 6 * M.sen(t * .53 + 1), r: 1.5 * M.sen(t * .67) })); E.osso('tronco', 'ar', [440, 400], [430, 215], peito(M, 3, 1)); E.osso('cabeca', 'tronco', [428, 195], [420, 60], cabeca(M, 6, 2.6));
      E.corda('perna', 'ar', [[440, 420], [445, 640], [445, 860], [440, 970], [440, 1115]], { a: 2, v: 1.05, o: .55, l: .6, d: 2.2 }); E.corda('barraE', 'ar', [[340, 560], [320, 700], [345, 825]], { a: 2.4, v: 1.6, s: 2 }); E.corda('barraD', 'ar', [[520, 500], [545, 680], [530, 880]], { a: 1.6, v: 1.4, s: 1 });
      const v = { v: 2.1, o: .75, d: 2.4 }; E.corda('ta', 'ar', [[400, 400], [390, 510], [325, 640], [255, 735], [195, 828]], { a: 5.5, s: 0, l: 2, ...v }); E.corda('tb', 'ar', [[500, 395], [480, 520], [420, 620]], { a: 3, s: .4, ...v });
      const w = { v: 2.9, o: .9, d: 3 }; E.corda('fa', 'ar', [[335, 432], [255, 400], [185, 384], [125, 410]], { a: 9, s: 0, l: 3, ...w }); E.corda('fb', 'ar', [[332, 450], [230, 450], [165, 442], [115, 487]], { a: 9, s: .8, l: 3, ...w }); E.corda('fc', 'ar', [[325, 468], [225, 465], [150, 490], [130, 540], [88, 548]], { a: 9, s: 1.7, l: 3, ...w });
      E.corda('ha', 'cabeca', [[372, 75], [352, 112], [322, 128], [288, 156]], { a: 14, s: 1, l: 5, ...w }); E.corda('hb', 'cabeca', [[366, 108], [362, 140], [358, 175], [360, 212]], { a: 6, s: 2, v: 2.2, l: 2 }); E.corda('hc', 'cabeca', [[474, 84], [484, 130], [500, 168], [530, 186]], { a: 7, s: 3, v: 2, l: 3 });
      const fr = { v: 2.3, o: .7, l: 3 }; E.corda('ja', 'cabeca', [[425, 60], [414, 86], [399, 104], [385, 120]], { a: 7, s: 0, ...fr }); E.corda('jb', 'cabeca', [[440, 64], [426, 92], [413, 112], [406, 135]], { a: 7, s: .7, ...fr }); E.corda('jc', 'cabeca', [[455, 74], [442, 98], [430, 112], [429, 131]], { a: 7, s: 1.4, ...fr });
      /* as três lâminas de vento giram em volta dele e se refazem */
      const lam = (id, c, s, per, g) => E.osso(id, 'ar', c, c, t => { const q = t / per + s, k = q - Math.floor(q), a = M.sua(Math.min(1, k / .2)) * M.sua(Math.min(1, (1 - k) / .22)); return { r: g * (k - .42) * 1.0, sx: .93 + .13 * k, sy: .93 + .13 * k, y: 10 - 22 * k, alfa: a }; });
      lam('l1', [560, 420], 0, 6.4, 62); lam('l2', [300, 720], .38, 6.4, 58); lam('l3', [600, 830], .7, 6.4, 66);
    },
    pecas: { arco2: { o: ['l2'], prof: -.3 }, faixa: { o: ['fa*', 'fb*', 'fc*'] }, corpo: { o: ['tronco', 'perna*', 'barraE*', 'barraD*'], pesc: [22, 25, 40] }, tunica: { o: ['ta*', 'tb*'] }, cabelo: { o: ['ha*', 'hb*', 'hc*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([410, 115], [70, 95], 6, 3) }, franja: { o: ['ja*', 'jb*', 'jc*'], solta: 1, vira: vira([410, 115], [70, 95], 6, 3) }, arco3: { o: ['l3'], prof: .6 }, arco1: { o: ['l1'], prof: .8 } },
    F: `vec2 fl=vec2(30.,3.)*smoothstep(1.,1.5,length((s-vec2(565.,200.))/vec2(62.,58.)));float f1=fract(z*.55),f2=fract(z*.55+.5);`,
    G: `c=mix(texture2D(I,(s-fl*(f2-.5))/E).rgb,texture2D(I,(s-fl*(f1-.5))/E).rgb,1.-abs(2.*f1-1.));`,
    L: `float lua=length((p+cam*.8)-vec2(565.,200.));c+=vec3(.75,.88,1.)*(exp(-lua*lua/26000.)*.11+exp(-lua/210.)*.05)*(.75+.4*S(2.,.6))*(1.-.75*ch);
      float bz=nevoa((p-cam*1.5)*vec2(.0035,.007),vec2(4.,.4));c=mix(c,vec3(.74,.8,.92),smoothstep(.5,.92,bz)*smoothstep(640.,1050.,p.y)*.4*(1.-.5*ch));
      float mo=neve(p-cam*1.5,.0105,vec2(1.,3.),3.,.05)+.6*neve(p+cam*.6,.019,vec2(1.,4.),7.,.045);c+=vec3(.7,.9,1.)*mo*smoothstep(.9,1.6,ell(p-vec2(405.,115.),0.,vec2(62.,72.)))*(.45+.3*S(3.,p.x*.02));` }),
  f('dorn', { classe: 'Escudeiro', nome: 'Dorn Escudocinzento, Capitão da 3ª Divisão de Tavérion', credito: 'Arte: Bob Kehl', foco: [455, 60], pos: '47% 6%', chao: 900, vento: 1.1,
    esq(E, M) {
      E.osso('pes', '', [290, 750], [530, 850]); E.osso('tronco', '', [470, 740], [500, 260], peito(M, 2, .7, 1.5)); E.osso('cabeca', 'tronco', [490, 215], [440, 150], cabeca(M, 3, 3, 4.6));
      const v = { v: 2.1, o: .7, d: 1.4 }; E.corda('ba', 'cabeca', [[425, 210], [385, 280], [345, 350], [335, 420], [335, 510]], { a: 6.5, s: 0, l: 3, ...v }); E.corda('bb', 'cabeca', [[440, 215], [425, 270], [400, 340]], { a: 6.5, s: .5, l: 2, ...v });
      E.corda('pna', 'tronco', [[622, 178], [603, 125], [570, 76]], { a: 7, s: 0, v: 3.6, l: -4, o: .6 }); E.corda('pnb', 'tronco', [[626, 176], [645, 130], [638, 90]], { a: 7, s: 1, v: 3.6, l: -4, o: .6 }); E.corda('tira', 'tronco', [[295, 375], [255, 405], [235, 430]], { a: 8, s: 2, v: 3 });
      E.osso('machado', 'tronco', [300, 560], [110, 580], t => ({ r: 1.8 * M.pose(t, 4.2, 5, 1) + .6 * M.sen(t * 1.55 - .5) })); E.osso('escudo', 'tronco', [560, 380], [640, 700], t => ({ r: .7 * M.pose(t, 5.2, 8, 1) - .25 * M.sen(t * 1.55 - .6) }));
    },
    pecas: { penas: { o: ['pna*', 'pnb*'] }, corpo: { o: ['pes', 'tronco', 'tira*'], brilho: .15 }, escudo: { o: ['escudo'], brilho: .3 }, machado: { o: ['machado'], brilho: .35 }, cabeca: { o: ['cabeca'], vira: vira([440, 180], [65, 60], 3, 2.5, 4.6) }, barba: { o: ['ba*', 'bb*'] } },
    L: `float fd=1.-ch;c=mix(c,vec3(.8,.87,.97),fd*smoothstep(.42,.86,nevoa((p+cam*.4)*vec2(.0034,.0075),vec2(-5.,.4)))*.4);c=mix(c,vec3(.95,.97,1.),vapor(p,vec2(392.,208.),vec2(-62.,-16.),3.)*.4);
      c=mix(c,vec3(.97,.98,1.),fd*neve(p+cam*.4,.028,vec2(-8.,-7.),2.,.12)*.85+neve(p-cam*1.3,.0175,vec2(-8.,-6.),5.,.1)*.9+neve(p-cam*1.9,.0095,vec2(-7.,-4.),9.,.08)*.5);
      c=mix(c,vec3(.92,.95,1.),smoothstep(700.,1080.,p.y)*smoothstep(.46,.9,nevoa((p-cam*1.6)*vec2(.0048,.013),vec2(-13.,0.)))*.62*(.5+.5*raj));` }),
  f('calliope', { solto: 1.6, classe: 'Discípulo de Gaia', nome: 'Calliope Faela', olhos: [389, 202, 76, 42], foco: [455, 70], pos: '50% 6%', chao: 760, vento: .8,
    esq(E, M) {
      E.osso('perna1', '', [430, 700], [280, 740]); E.osso('perna2', '', [280, 780], [240, 1070]); E.osso('perna3', '', [380, 800], [330, 960]); E.osso('maoE', '', [345, 545], [295, 560]);
      E.osso('quadril', '', [480, 660], [480, 560]); E.osso('tronco', '', [480, 570], [440, 330], peito(M, 2, .9)); E.osso('ombro', 'tronco', [580, 330], [610, 400]);
      E.osso('cabeca', 'tronco', [428, 292], [420, 140], cabeca(M, 3, 3.4)); E.corda('hb', 'cabeca', [[350, 228], [346, 258], [342, 302]], { a: 9.5, s: 2, v: 2 }); E.corda('hc', 'cabeca', [[388, 216], [386, 280], [394, 340], [402, 418]], { a: 6, s: 3, v: 1.9 });
      E.osso('braco', 'tronco', [642, 408], [580, 270], t => ({ r: 1.8 * M.ruido(t * .4, 6) + .5 * M.sen(t * 1.3) })); E.osso('cotovelo', 'tronco', [590, 350], [645, 410]);
      /* a mariposa fica pousada na mão (pedido do dono, não voa): abre e fecha as asas devagar e às vezes dá um tremor */
      E.osso('mariposa', 'braco', [568, 246], [568, 215], t => { const f = .5 + .5 * M.sen(t * 1.15 - .6 * M.sen(t * .37)), q = M.pulso(t, 5.3, .9, 4) * (.5 - .5 * Math.cos(t * 24)), k = .2 * f * f + .13 * q;
        return { sx: 1 - k, sy: 1 + .12 * k, r: 1.3 * M.ruido(t * .5, 9) }; });
      E.corda('capa', 'tronco', [[612, 440], [640, 560], [680, 680], [745, 735]], { a: 1.7, s: 1, d: .4 });
      E.osso('aPes', '', [120, 578], [250, 538]); E.osso('aguia', '', [150, 530], [170, 390], t => ({ r: 1.3 * M.ruido(t * .4, 12), sy: 1 + .012 * M.sen(t * 1.9), sx: 1 + .02 * M.pulso(t, 7, 1.1, 3) * (1 + .5 * M.sen(t * 30)) })); E.osso('aguiaC', 'aguia', [225, 345], [235, 270], t => ({ r: 9 * M.pose(t, 2.7, 13, .3), x: 2.5 * M.pose(t, 2.7, 14, .3) })); E.osso('aguiaR', 'aguia', [110, 430], [20, 540], t => ({ r: 1.5 * M.sen(t * 1.1) }));
      E.corda('crista', 'aguiaC', [[235, 268], [240, 235]], { a: 4, s: 0, v: 3 });
      E.osso('morcego', 'perna1', [400, 730], [410, 640], t => ({ r: 1.6 * M.ruido(t * .5, 15), sy: 1 + .02 * M.sen(t * 2.4) })); E.osso('mCab', 'morcego', [420, 660], [435, 625], t => ({ r: 6 * M.pose(t, 2.9, 16, .35) })); E.osso('mOr1', 'mCab', [405, 635], [350, 625], t => ({ r: 13 * M.pulso(t, 3.1, .3, 6) })); E.osso('mOr2', 'mCab', [425, 620], [418, 582], t => ({ r: -13 * M.pulso(t, 2.6, .3, 7) })); E.osso('mAsa', 'morcego', [430, 700], [290, 745], t => ({ r: 2.6 * M.sen(t * 1.3) + 5 * M.pulso(t, 6, .9, 8) }));
      E.osso('coelho', 'perna1', [540, 790], [545, 700], t => ({ sy: 1 + .014 * M.sen(t * 3), r: .8 * M.ruido(t * .5, 20) })); E.osso('cCab', 'coelho', [560, 660], [540, 600], t => { const m = .5 + .5 * M.pose(t, 3.6, 21, .3); return { r: 4 * M.pose(t, 3.3, 22, .4) + .8 * m * M.sen(t * 15), y: 1.1 * m * M.sen(t * 15) }; }); E.osso('cOr1', 'cCab', [568, 592], [602, 545], t => ({ r: 4 * M.sen(t * 1.2) + 17 * M.pulso(t, 3.7, .32, 23) })); E.osso('cOr2', 'cCab', [588, 612], [632, 580], t => ({ r: 4 * M.sen(t * 1.2 - .6) - 15 * M.pulso(t, 4.3, .32, 24) }));
      E.corda('galho', '', [[640, 5], [460, 15], [300, 50], [150, 95], [10, 150]], { a: 1.1, v: 1.3, o: .5, d: 0 }); E.corda('gf1', 'galho0', [[575, 20], [548, 100]], { a: 6, s: 1, v: 2.4, d: 0 }); E.corda('gf2', 'galho2', [[262, 70], [140, 195]], { a: 2, s: 2, v: 1.8, d: 0 }); E.corda('gf3', 'galho3', [[40, 120], [30, 195]], { a: 6, s: 3, v: 2.4, d: 0 });
    },
    pecas: { capa: { o: ['capa*'] }, aguia: { o: ['aPes', 'aguia', 'aguiaC', 'aguiaR', 'crista*'] }, corpo: { o: ['perna1', 'perna2', 'perna3', 'maoE', 'quadril', 'tronco', 'ombro'], pesc: [45, 10, 40] }, braco: { o: ['braco', 'cotovelo'] }, cabelo: { o: ['hb*', 'hc*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([428, 215], [80, 95], 3, 3) }, morcego: { o: ['morcego', 'mCab', 'mOr1', 'mOr2', 'mAsa'] }, coelho: { o: ['coelho', 'cCab', 'cOr1', 'cOr2'] }, mariposa: { o: ['mariposa'] }, galho: { o: ['galho*', 'gf1*', 'gf2*', 'gf3*'], prof: .9 } },
    L: `float mancha=nevoa(p*vec2(.0042,.0036),vec2(.9,.5));c*=1.+vec3(.36,.27,.12)*(mancha-.48);
      float fx=smoothstep(1.,0.,abs(p.x-760.+p.y*.62)/(130.+p.y*.2))*smoothstep(1000.,100.,p.y);c+=vec3(1.,.82,.5)*fx*(.075+.03*S(2.,p.x*.03));
      c+=vec3(1.,.86,.55)*(neve(p-cam*.8,.024,vec2(1.,2.),2.,.05)+.8*neve(p-cam*1.5,.014,vec2(1.,1.),6.,.045))*(.35+.8*fx)*smoothstep(.9,1.6,ell(p-vec2(425.,225.),0.,vec2(62.,72.)));
      vec4 f1=folha(p-cam*1.3,.0078,vec2(1.,-3.),3.),f2=folha(p+cam*.6,.0125,vec2(1.,-4.),8.);
      c=mix(c,mix(vec3(.62,.2,.05),vec3(.95,.62,.14),f2.y)*f2.z,f2.x*(1.-ch));c=mix(c,mix(vec3(.7,.24,.05),vec3(1.,.7,.18),f1.y)*f1.z,f1.x*smoothstep(.9,1.4,ell(p-vec2(425.,225.),0.,vec2(75.,85.))));` }),
  f('eli', { classe: 'Monge', nome: 'Eli Clark', foco: [390, 110], pos: '38% 10%', chao: 1100, vento: .8,
    esq(E, M) {
      E.osso('pe', '', [610, 960], [580, 1130]); E.osso('perna', '', [330, 730], [470, 930]); E.osso('joelho', '', [180, 640], [540, 660], t => ({ y: -.6 * M.sen(t * 1.4) })); E.osso('manto', '', [560, 760], [640, 880]);
      E.osso('tronco', '', [520, 640], [380, 320], peito(M, 2, 1, 1.5)); E.osso('costas', 'tronco', [600, 560], [600, 300]); E.osso('frente', 'tronco', [230, 610], [180, 480]);
      E.osso('cabeca', 'tronco', [340, 330], [240, 190], t => ({ r: 2 * M.pose(t, 5, 4, 1.3) + .8 * M.ruido(t * .4, 7), y: 1.5 * M.sen(t * 1.4 - .6) })); E.corda('capuz', 'cabeca', [[150, 250], [115, 370], [85, 475]], { a: 5.5, s: 1, v: 1.7 });
      E.osso('ante', 'tronco', [520, 632], [400, 450], t => ({ r: 1.3 * M.ruido(t * .45, 9) })); E.osso('mao', 'ante', [375, 430], [280, 440], t => ({ r: 3 * M.sen(t * .9) + 1.5 * M.ruido(t * .6, 10) }));
      const d = { v: 1.7, o: .55, d: .6, a: 5.5 }; E.corda('d1', 'mao', [[262, 425], [190, 435], [145, 490]], { s: 0, ...d }); E.corda('d2', 'mao', [[258, 455], [195, 485], [158, 527]], { s: .7, ...d }); E.corda('d3', 'mao', [[268, 480], [222, 520], [204, 558]], { s: 1.4, ...d }); E.corda('d4', 'mao', [[292, 490], [273, 530], [264, 565]], { s: 2.1, ...d }); E.osso('d5', 'mao', [300, 410], [260, 420]);
      const w = { v: 1.35, o: .7, d: .3 }; E.corda('na', 'joelho', [[190, 660], [180, 800], [175, 900], [215, 1000], [230, 1130]], { a: 3.2, s: 0, ...w }); E.corda('nb', 'joelho', [[260, 670], [285, 820], [330, 930], [375, 1055]], { a: 3.2, s: .7, ...w });
      E.corda('pa', 'manto', [[590, 640], [660, 740], [740, 850], [835, 1025]], { a: 2.2, s: 0, ...w }); E.corda('pb', 'manto', [[620, 700], [680, 820], [710, 935]], { a: 2.2, s: .8, ...w });
    },
    pecas: { penas: { o: ['pa*', 'pb*'] }, corpo: { o: ['pe', 'perna', 'joelho', 'manto', 'tronco', 'costas', 'frente'] }, pano: { o: ['na*', 'nb*'] }, cabeca: { o: ['cabeca', 'capuz*'], vira: vira([225, 300], [110, 130], 4, 3.5, 5) }, braco: { o: ['ante', 'mao', 'd1*', 'd2*', 'd3*', 'd4*', 'd5'] } },
    F: `float ag=smoothstep(560.,760.,p.y)+smoothstep(190.,60.,p.x)*smoothstep(330.,430.,p.y)+smoothstep(700.,800.,p.x)*smoothstep(420.,520.,p.y);ag=min(ag,1.);s+=ag*vec2(3.6*sin(p.y*.034+p.x*.012+T*2.*u)+1.7*sin(p.y*.08-T*3.*u),3.2*sin(p.x*.031-T*2.*u)+1.5*sin(p.x*.07+p.y*.03+T*5.*u));`,
    L: `float ag=(1.-ch)*smoothstep(400.,760.,p.y),q1=nevoa(p*.011,vec2(2.,-3.)),q2=nevoa(p*.016+5.,vec2(-3.,2.)),caus=pow(1.-min(1.,abs(q1-q2)*4.2),6.);c+=vec3(.35,.95,1.)*caus*(ag*.3+smoothstep(650.,1100.,p.y)*.1+ch*.05);
      vec2 e2=abs((p+cam*.7)-vec2(127.,190.));float est=length(e2);c+=vec3(.6,1.,.98)*(exp(-est/46.)*.55+exp(-e2.y*.5-e2.x/70.)*.4+exp(-e2.x*.5-e2.y/90.)*.3)*(.55+.3*S(3.,0.)+.15*S(7.,1.));
      float ra=smoothstep(1.,0.,abs(p.x-150.-p.y*.34)/(40.+p.y*.24))*smoothstep(900.,60.,p.y);c+=vec3(.35,.85,.9)*ra*(.09+.04*sin(p.x*.06+T*u));
      vec2 b1=bolha(p-cam*1.6,.0082,vec2(0.,2.),3.),b2=bolha(p-cam*.7,.016,vec2(0.,3.),7.),b3=bolha(p-cam*1.2,.027,vec2(0.,5.),12.);c+=vec3(.55,.95,1.)*(b1.x*.5+b2.x*.55+b3.x*.6)+vec3(1.)*(b1.y+b2.y+b3.y)*.8;
      c+=vec3(.6,1.,1.)*neve(p-cam*1.2,.03,vec2(1.,3.),5.,.05)*.6;` }),
  f('jafivh', { solto: 1.5, classe: 'Paladino', nome: 'Jafivh Coestoul', olhos: [398, 125, 70, 26], foco: [430, 30], pos: '49% 2%', chao: 1000,
    esq(E, M) {
      E.osso('peE', '', [340, 880], [290, 1055]); E.osso('peD', '', [545, 860], [555, 1080]); E.osso('quadril', '', [440, 980], [430, 560], t => ({ r: .45 * M.ruido(t * .28, 1), y: -.6 * M.sen(t * 1.5) }));
      E.osso('tronco', 'quadril', [430, 520], [420, 230], peito(M, 2, .7)); E.osso('cabeca', 'tronco', [425, 212], [425, 70], cabeca(M, 5, 3.4));
      E.corda('ha', 'cabeca', [[385, 114], [345, 135], [298, 168]], { a: 11, s: 0, v: 2.6, l: 4, o: .8 }); E.corda('hb', 'cabeca', [[392, 126], [374, 168], [352, 208]], { a: 9, s: 1, v: 2.4, l: 4 }); E.corda('hc', 'cabeca', [[472, 110], [478, 160], [470, 212]], { a: 7, s: 2, v: 2.2, l: 3 }); E.corda('fa', 'cabeca', [[440, 88], [420, 108], [398, 140]], { a: 4.5, s: .6, v: 2.4 });
      E.corda('bE', 'tronco', [[300, 330], [280, 460], [250, 570], [245, 690]], { a: 1.1, s: 3, v: 1.4 }); E.osso('ombroD', 'tronco', [545, 240], [610, 260]); E.osso('cotov', 'tronco', [620, 250], [700, 335], t => ({ x: .8 * M.sen(t * 1.5) })); E.osso('mao', '', [690, 355], [575, 380]); E.osso('espada', '', [577, 210], [588, 1090]);
      E.corda('ta', 'quadril', [[390, 510], [385, 620], [378, 730], [372, 838]], { a: 3.6, s: 0, v: 1.9 }); E.corda('tb', 'quadril', [[430, 520], [438, 650], [435, 790]], { a: 3.4, s: .5, v: 1.9 }); E.corda('pt', 'quadril', [[450, 730], [448, 810], [455, 890]], { a: 6, s: 2, v: 2.2, l: -2 });
    },
    pecas: { panotras: { o: ['pt*'] }, corpo: { o: ['peE', 'peD', 'quadril', 'tronco', 'ombroD', 'bE*'], brilho: .3, pesc: [26, 20, 40] }, tabardo: { o: ['ta*', 'tb*'], brilho: .2 }, espada: { o: ['espada'], brilho: .7 }, braco: { o: ['ombroD', 'cotov', 'mao'], brilho: .3 }, cabelo: { o: ['ha*', 'hb*', 'hc*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([432, 140], [60, 85], 5, 3.5) }, franja: { o: ['fa*'], solta: 1, vira: vira([432, 140], [60, 85], 5, 3.5) } },
    L: `float fd=1.-ch;c=mix(c,vec3(.42,.58,.68),fd*smoothstep(.42,.88,nevoa((p+cam*.4)*vec2(.0032,.006),vec2(2.5,.3)))*.4);
      float sol=smoothstep(1.,.1,ell(p-vec2(395.,325.),0.,vec2(74.,52.))),our=smoothstep(.05,.2,c.r-c.b);c+=vec3(1.,.75,.3)*sol*our*(.16+.2*(.5+.5*S(2.,0.)))+vec3(1.,.7,.25)*sol*.05*(.5+.5*S(2.,0.));
      c=mix(c,vec3(.85,.92,.97),vapor(p,vec2(432.,176.),vec2(26.,-30.),3.)*.32);
      c=mix(c,vec3(.93,.97,1.),fd*neve(p+cam*.4,.03,vec2(1.,-5.),2.,.1)*.6+(neve(p-cam*1.3,.019,vec2(1.,-4.),5.,.1)*.85+neve(p-cam*1.9,.0098,vec2(1.,-3.),9.,.08)*.5)*smoothstep(.9,1.6,ell(p-vec2(432.,140.),0.,vec2(55.,60.))));
      c=mix(c,vec3(.72,.82,.88),smoothstep(840.,1140.,p.y)*smoothstep(.46,.9,nevoa((p-cam*1.6)*vec2(.0045,.011),vec2(5.,0.)))*.42);` }),
  f('kanzai', { classe: 'Samurai', nome: 'Kanzai Seiji, Capitão Geral de Tavérion', olhos: [345, 82, 66, 34], foco: [430, 10], pos: '50% 0%', chao: 1000,
    esq(E, M) {
      E.osso('peE', '', [405, 980], [405, 1125]); E.osso('peD', '', [500, 930], [515, 1040]); E.osso('quadril', '', [450, 1000], [450, 520], t => ({ r: .8 * M.sen(t * .75), y: -.8 * M.sen(t * 1.5) }));
      E.osso('tronco', 'quadril', [445, 480], [425, 220], peito(M, 2, .9)); E.osso('cabeca', 'tronco', [398, 185], [385, 50], cabeca(M, 8, 2.8, 4.6));
      E.corda('ha', 'cabeca', [[434, 114], [440, 140], [452, 162], [482, 166]], { a: 11, s: 0, v: 2.1, l: -3 }); E.corda('hb', 'cabeca', [[336, 82], [334, 125], [342, 182]], { a: 10, s: 1, v: 2.1, l: -3 }); E.corda('fa', 'cabeca', [[374, 60], [384, 80], [384, 98], [375, 115]], { a: 9, s: 2, v: 2.2, l: -3 });
      E.osso('maoE', 'tronco', [440, 270], [480, 180], t => { const k = .35 + .65 * M.vento(t * .8 + 3); return { r: 3 * k * M.sen(t * 2.3), x: 1.6 * k * M.sen(t * 2.3 + 1), y: 1.4 * k * M.sen(t * 2.3) }; });
      E.osso('mangaE', 'tronco', [330, 230], [320, 340]); E.corda('me', 'tronco', [[300, 330], [300, 400], [305, 460]], { a: 2.6, s: 0 }); E.osso('ombroD', 'tronco', [540, 230], [590, 310]); E.corda('md', 'tronco', [[610, 330], [645, 400], [620, 510]], { a: 2.6, s: 1 }); E.corda('mao', 'tronco', [[640, 420], [655, 480], [645, 550]], { a: 3.6, s: 1.4, v: 1.5 }); E.osso('gola', 'tronco', [420, 230], [430, 420]);
      const v = { v: 1.8, o: .7 }; E.corda('ra', 'quadril', [[320, 430], [290, 600], [265, 770], [238, 945]], { a: 4.6, s: 0, l: 1.5, ...v }); E.corda('rb', 'quadril', [[350, 440], [335, 650], [335, 800], [340, 925]], { a: 3.4, s: .5, l: 1, ...v }); E.corda('rc', 'quadril', [[570, 460], [610, 610], [655, 750], [715, 895]], { a: 4.6, s: 1.4, l: -2, ...v }); E.corda('rd', 'quadril', [[555, 480], [565, 660], [585, 860]], { a: 3.4, s: 1.8, l: -1.2, ...v });
      E.corda('ba', 'quadril', [[440, 470], [430, 545], [433, 620], [434, 698]], { a: 6, s: 0, v: 2.1 }); E.corda('bb', 'quadril', [[452, 475], [456, 560], [455, 665]], { a: 6, s: .7, v: 2.1 }); E.osso('faixaC', 'quadril', [385, 460], [525, 458]); E.osso('katana', 'quadril', [530, 440], [620, 375], t => ({ r: 1.2 * M.sen(t * .75 - .5) }));
    },
    pecas: { mantotras: { o: ['ra*', 'rb*', 'rc*', 'rd*'] }, corpo: { o: ['peE', 'peD', 'quadril', 'tronco'] }, manto: { o: ['mangaE', 'me*', 'ombroD', 'md*', 'gola'], pesc: [34, 42, 44] }, maoD: { o: ['mao*'] }, espada: { o: ['katana'], brilho: .3 }, cinto: { o: ['faixaC', 'ba*', 'bb*'], e: 3 }, maoE: { o: ['maoE'] }, cabelo: { o: ['ha*', 'hb*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([385, 105], [60, 80], 8, 3, 4.6) }, franja: { o: ['fa*'], solta: 1, vira: vira([385, 105], [60, 80], 8, 3, 4.6) } },
    L: `float mancha=nevoa(p*vec2(.0046,.0056),vec2(1.1,.6));c*=1.+vec3(.3,.23,.12)*(mancha-.5)*(1.-.55*ch);
      float fx=smoothstep(1.,0.,abs(p.x-60.-p.y*.5)/(120.+p.y*.22))*smoothstep(1000.,60.,p.y);c+=vec3(1.,.86,.6)*fx*(.07+.025*S(2.,p.x*.03));c+=vec3(1.,.9,.65)*neve(p-cam*1.2,.018,vec2(1.,1.),4.,.045)*(.25+.7*fx);
      vec4 f1=folha(p-cam*1.4,.0072,vec2(3.,-3.),4.),f2=folha(p+cam*.6,.0118,vec2(3.,-4.),9.);
      c=mix(c,mix(vec3(.72,.2,.06),vec3(.95,.55,.12),f2.y)*f2.z,f2.x*(1.-ch));c=mix(c,mix(vec3(.75,.18,.05),vec3(.98,.6,.12),f1.y)*f1.z,f1.x*smoothstep(.9,1.4,ell(p-vec2(385.,110.),0.,vec2(75.,85.))));` })
];
const lista = () => L, um = id => L.find(h => h.id === id);
const pref = () => { try { const c = JSON.parse(localStorage.getItem('ficha:cfg') || '{}'); return um(c.heroi) ? c.heroi : 'aleatorio'; } catch (e) { return 'aleatorio'; } };
/* aleatório: nunca repete o da última abertura */
function escolhe() {
  const p = pref(); if (p !== 'aleatorio') return um(p);
  let u = ''; try { u = localStorage.getItem('ficha:heroi') || ''; } catch (e) { /* sem armazenamento */ }
  const r = L.filter(h => h.id !== u), h = r[Math.floor(Math.random() * r.length)]; try { localStorage.setItem('ficha:heroi', h.id); } catch (e) { /* sem armazenamento */ } return h;
}
/* tela larga: a arte (3:4) fica inteira e o cenário dela, sem o personagem, continua espelhado dos dois lados (CSS .cen) */
function cenario(el, h) { let c = el.querySelector('.cen'); if (!c) { c = document.createElement('i'); c.className = 'cen'; c.innerHTML = '<b></b><b></b><b></b>'; el.prepend(c); } c.style.setProperty('--arte', `url("${h.fundo}")`); }
return { lista, um, pref, escolhe, cenario };
})();
