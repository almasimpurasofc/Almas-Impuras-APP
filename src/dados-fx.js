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
