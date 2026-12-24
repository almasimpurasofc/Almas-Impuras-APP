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
