/* Arte viva (0.22.0): uma ilustração parada + mapas de quem se mexe e da profundidade, num shader só; laço perfeito de 12 s.
   0.23.0: a cena da Amalia continua igual; os outros personagens (herois.js) usam MAIN2 com o seu trecho de movimento (D) e de luz (L).
   heroi/m1.webp: R cabelo, G cortina, B planta. m2.webp: R respiração, G capa e tecidos soltos, B profundidade. palpebra.webp: pele sem os olhos (esq.) e distâncias da pálpebra (dir.). */
window.Vivo = (() => {
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const TOPO = `precision highp float;varying vec2 v;uniform sampler2D I,A,B,P;uniform float u;uniform vec4 q;uniform vec2 par;uniform vec4 o1;
#define T 6.2831853
float S(float n,float f){return sin(T*n*u+f);}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ell(vec2 d,float a,vec2 r){float c=cos(a),s=sin(a);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y)/r;return dot(d,d);}
/* pálpebra pintada: P tem à esquerda a pele sem o olho e à direita as distâncias (R até a linha de cima, G até a linha fechada, B grossura dos cílios) */
vec3 olho(vec3 c,vec2 p,float f){
  vec2 t=(p-o1.xy)/o1.zw;if(f<.01||t.x<.01||t.y<.01||t.x>.99||t.y>.99)return c;
  vec3 pele=texture2D(P,vec2(t.x*.5,t.y)).rgb,k=texture2D(P,vec2(.5+t.x*.5,t.y)).rgb;if(k.b<.02)return c;
  vec2 e=(k.rg-.5)*32.;float y=mix(e.x,e.y,f),g=k.b*2.;          // y: distância até a borda da pálpebra
  pele*=1.-.16*f*smoothstep(-4.5,0.,y)-.13*f*smoothstep(1.,.2,abs(e.x+.6));
  c*=1.-.62*f*smoothstep(5.,.5,y)*smoothstep(-.4,.4,y)*smoothstep(.6,-.6,e.y)*smoothstep(.02,.12,k.b);   // sombra da pálpebra na íris
  c=mix(c,pele,smoothstep(.02,.12,k.b)*(1.-smoothstep(-.35,.35,y)));
  return mix(c,vec3(.125,.055,.06),smoothstep(g+.45,g-.45,abs(y))*smoothstep(.1,.3,k.b)*.92);}
float po(vec2 p,float esc,float vel,float seed){              // poeira dourada no feixe de luz
  p*=esc;p.y+=u*vel;p.x+=.35*sin(T*u+p.y*.9+seed);vec2 g=floor(p),f=fract(p)-.5;g.y=mod(g.y,vel);
  float r=h(g+seed);vec2 c=(vec2(h(g+seed+3.),h(g+seed+7.))-.5)*.7;
  return step(.62,r)*smoothstep(.055*(.4+r),0.,length(f-c))*max(0.,.45+.55*S(2.,r*40.));}
`;
const MAIN = `void main(){
  vec2 p=q.xy+v*q.zw, uv=p/vec2(864.,1152.);
  float prof=texture2D(B,uv).b;
  vec2 cam=par+vec2(3.2*S(1.,0.),2.*S(1.,1.7));
  vec2 b=p-cam*(prof-.45);                                    // câmera com profundidade
  vec3 a=texture2D(A,b/vec2(864.,1152.)).rgb;vec2 r=texture2D(B,b/vec2(864.,1152.)).rg;
  float raj=.62+.38*S(1.,-.6);                                // rajada de vento
  vec2 d=vec2(0.);
  float k=b.y*.021;
  d+=a.r*raj*vec2(9.*S(2.,-k)+3.4*S(5.,-k*2.1+1.),1.8*S(3.,-k));
  float f1=b.x*.042+b.y*.010,f2=b.x*.075-b.y*.013,oc=S(2.,-f1)+.45*S(3.,-f2+2.);
  d+=a.g*(.55+.45*raj)*vec2(7.*oc,2.*S(2.,-f1+1.2));
  float dist=length(b-vec2(25.,1040.));
  d+=a.b*raj*(vec2(b.y-1040.,-(b.x-25.))/900.)*(9.*S(2.,-dist*.006)+2.8*S(7.,-dist*.03+b.y*.02));
  float ar=.5-.5*S(3.,1.57);
  d+=r.r*vec2(-(b.x-430.)*.0042*smoothstep(330.,420.,b.y),2.5)*ar;
  d+=r.g*raj*vec2(4.8*S(2.,-b.y*.03+1.)+1.9*S(5.,-b.y*.05),1.1*S(3.,-b.y*.02));
  vec2 s=b+d;vec3 c=texture2D(I,s/vec2(864.,1152.)).rgb;
  float pis=smoothstep(.300,.309,u)*(1.-smoothstep(.313,.331,u))+smoothstep(.780,.789,u)*(1.-smoothstep(.793,.811,u));   // pisca duas vezes por laço
  if(o1.z>0.)c=olho(c,s,pis);
  float L=dot(c,vec3(.3,.59,.11));
  c*=1.+a.g*.16*(.55+.45*raj)*S(2.,-f1+1.1)+a.g*.07*S(3.,-f2);   // dobras da cortina pegam luz
  float ouro=smoothstep(.10,.26,c.r-c.b)*smoothstep(.26,.5,L)*smoothstep(-.02,.06,c.g-c.b)*(1.-smoothstep(.45,.75,c.r-c.g));
  ouro*=smoothstep(.9,1.25,length((s-vec2(437.,312.))/vec2(50.,66.)));   // o rosto não é ouro
  float faixa=fract(u*2.)*2200.-400.,onda=exp(-pow((s.x+s.y*.55-faixa)/70.,2.));
  c+=vec3(1.,.82,.45)*ouro*(onda*.55+.05*S(5.,s.x*.02));       // reflexo que corre no ouro
  c+=vec3(1.,.8,.55)*smoothstep(.5,.85,L)*a.r*.05*S(2.,-k);
  float vela=.5+.25*S(5.,0.)+.17*S(11.,1.)+.08*S(17.,2.);      // chama de vela vinda da esquerda, embaixo
  c*=1.+vec3(.20,.10,.02)*(vela-.35)*smoothstep(760.,120.,length((p-vec2(120.,760.))*vec2(1.,.8)));
  float cone=smoothstep(1.,0.,abs(p.x-432.-(p.y*.05))/(95.+p.y*.36))*smoothstep(-60.,120.,p.y)*smoothstep(980.,260.,p.y);
  float raio=.72+.16*sin(p.x*.045+T*u)+.12*sin(p.x*.093-T*2.*u+2.);
  c+=vec3(1.,.86,.62)*cone*raio*(.070+.018*S(1.,.5));          // feixe do alto
  float pp=po(p-cam*.9,.021,3.,1.)+.8*po(p-cam*.5,.034,4.,9.)+.7*po(p-cam*1.7,.0135,2.,5.);
  c+=vec3(1.,.83,.52)*pp*(.16+.95*cone)*smoothstep(.8,1.3,ell(p-vec2(428.,318.),0.,vec2(56.,66.)))*smoothstep(.8,1.3,ell(p-vec2(520.,508.),.45,vec2(62.,36.)));
  gl_FragColor=vec4(c,1.);}`;
/* peças das outras cenas; z = tempo sem dar a volta (partículas e névoa não têm emenda) */
const PECAS = `uniform sampler2D C;uniform float z;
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
float pulso(float c,float w){float x=abs(fract(u-c+.5)-.5)/w;return smoothstep(1.,.35,x);}
vec2 bandeira(vec2 b,vec2 o,float k,float n,float A){vec2 e=b-o;float l=max(length(e),1.);return vec2(-e.y,e.x)/l*A*(sin(l*k-T*n*u)+.38*sin(l*k*1.9-T*(n+2.)*u+1.));}
float vapor(vec2 p,vec2 o,vec2 w,float n){float f=fract(u*n+.2)*1.6;if(f>1.)return 0.;vec2 e=p-o-w*f;float R=mix(7.,44.,f);return exp(-dot(e,e)/(R*R))*smoothstep(0.,.18,f)*smoothstep(1.,.35,f)*(.5+.9*vn(p*.05-w*f*.03));}
float asa2(vec2 s){return smoothstep(1.,.3,ell(s-vec2(568.,233.),0.,vec2(46.,30.)));}
`;
const MAIN2 = `void main(){
  vec2 p=q.xy+v*q.zw,E=vec2(864.,1152.);
  vec2 cam=par+vec2(3.2*S(1.,0.),2.*S(1.,1.7)),b=p-cam*(texture2D(B,p/E).b-.45);
  vec3 a=texture2D(A,b/E).rgb,m=texture2D(C,b/E).rgb;vec2 r=texture2D(B,b/E).rg;float ch=m.b,raj=.62+.38*S(1.,-.6),ar=.5-.5*S(3.,1.57);
  vec2 d=r.r*vec2(-(b.x-FOCO)*.0035,2.3)*ar;
  /*D*/
  vec2 s=b+d;vec3 c=texture2D(I,s/E).rgb;
  vec2 fl=(m.rg-vec2(.502))*2.*FLUXO;if(dot(fl,fl)>.6){float f1=fract(u*3.),f2=fract(u*3.+.5);c=mix(texture2D(I,(s-fl*(f2-.5))/E).rgb,texture2D(I,(s-fl*(f1-.5))/E).rgb,1.-abs(2.*f1-1.));}
  float pis=smoothstep(.300,.309,u)*(1.-smoothstep(.313,.331,u))+smoothstep(.780,.789,u)*(1.-smoothstep(.793,.811,u));
  if(o1.z>0.)c=olho(c,s,pis);
  /*L*/
  gl_FragColor=vec4(c,1.);}`;
const carrega = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
/* cv: canvas; o: {img,m1,m2, foco:[x,y], largura (px da arte que cabem na tela), topo, olhos, pele, dpr, fps} */
async function monta(cv, o) {
  const g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: !!o.guarda }); if (!g) return null;
  const im = await Promise.all([['I', o.img], ['A', o.m1], ['B', o.m2], ['P', o.palpebra], ['C', o.m3]].filter(x => x[1]).map(async ([k, f]) => [k, await carrega(f)])), sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, o.L ? TOPO + PECAS + MAIN2.replace('/*D*/', () => o.D).replace('/*L*/', () => o.L).replace('FOCO', o.foco[0].toFixed(1)).replace('FLUXO', (o.fluxo || 0).toFixed(1)) : TOPO + MAIN)); g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  const U = n => g.getUniformLocation(pr, n);
  im.forEach(([k0, x], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, x); for (const [k, w] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, w); g.uniform1i(U(k0), i); });
  g.uniform4fv(U('o1'), o.palpebra ? o.olhos : [0, 0, 0, 0]);
  let vivo = true, px = 0, py = 0, tx = 0, ty = 0, ult = 0;
  function pinta(u) {
    const dpr = o.dpr || Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr) || cv.width, H = Math.round(cv.clientHeight * dpr) || cv.height;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.viewport(0, 0, W, H);
    const m = 10; let w = Math.min(864 - 2 * m, o.largura || 620), hh = w * H / W; if (hh > 1152 - 2 * m) { hh = 1152 - 2 * m; w = hh * W / H; }
    const x = Math.max(m, Math.min(864 - m - w, (o.foco || [440, 0])[0] - w / 2)), y = Math.max(m, Math.min(1152 - m - hh, (o.foco || [440, 0])[1]));
    px += (tx - px) * .06; py += (ty - py) * .06;
    g.uniform4f(U('q'), x, y, w, hh); g.uniform2f(U('par'), px, py); g.uniform1f(U('u'), u % 1); g.uniform1f(U('z'), u % 256); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  function laco(t) { if (!vivo) return; requestAnimationFrame(laco); if (document.hidden || !cv.offsetParent || t - ult < 1000 / (o.fps || 30) - 3) return; ult = t; pinta(quieto.matches ? .1 : t / 12000); }
  if (!o.manual) { requestAnimationFrame(laco); addEventListener('pointermove', olha, { passive: true }); }
  function olha(e) { tx = (e.clientX / innerWidth - .5) * -14; ty = (e.clientY / innerHeight - .5) * -9; }
  return { pinta, para() { vivo = false; removeEventListener('pointermove', olha); g.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
return { monta };
})();
