import"./modulepreload-polyfill-B5Qt9EMX.js";import{a as ji,l as Ti,p as Oi,b as Pi,c as Si,F as Ni,A as Ci}from"./ferida-C-lQP_pd.js";import{c as ka,b as he,f as gr,t as ss,a as is,g as Je,r as Ri,p as ns,j as ls,m as $i,s as fs,l as Li,d as Di,h as Vi,E as Fi,e as Gi,n as Bi}from"./ponto-DqxtBw7U.js";import{P as Oo,M as D,I as La,a as ba,E as Wi,t as Hi,F as cs,g as la,D as Aa,l as us,h as Wo,i as so,f as V,j as oo,k as br,m as Ui,o as xr,q as Ji,r as ge,u as ps,w as Ki,x as _i,y as yr,z as be,B as Xi,S as Yi,p as Qi,G as Zi,H as an,J as on,s as jt,v as za,K as tn,L as en,N as ds,V as xe,O as rn,Q as ms,R as hs,T as sn,U as nn,W as Ke,X as $o,Y as Xo,Z as vr,c as gs,b as ln,_ as fn,$ as cn}from"./comum-oAnLgqXu.js";import{d as bs,O as g,a as Yo,C as _,c as Tt,b as io}from"./obr-sdk-BmoeR2Ll.js";import{n as un,h as xs,c as Ao,m as pn,e as Po,b as Ja,r as qr,d as ye,v as ys,f as dn,p as ve,D as vs,E as qs,s as mn,u as hn,g as gn,i as Yt}from"./habilidades-BRPqRqGQ.js";import{b as ta,t as qe,g as ia,d as Ms,m as Va,s as ws,c as Me,a as Ho,e as bn,r as xn,f as vt,p as Wt,A as Ot,h as yn,i as vn,j as qn,k as Mn}from"./areas-DIqFiO6w.js";import{N as Q,v as _e,e as wn,E as An,a as Mr,c as zn}from"./opcoes-magia-BH5FqUNQ.js";import{h as Xe,A as kn,p as In,a as En}from"./aura-CbwfGstg.js";import{c as jn,M as go}from"./mira-BRhjwvY1.js";import{j as Tn,u as On,k as Pn,m as Sn,a as Ya,q as Pt,V as Nn,l as Cn,o as Rn,f as $n,p as As,v as Ln,i as Dn,h as Vn,w as Fn,x as Gn,y as we,z as Bn,A as Wn}from"./app-ficha-uEoKGoh3.js";import{d as Qt,c as wr}from"./custo-BhAbFxKz.js";import{a as Hn,r as Un,b as Jn,t as Kn,n as Ar,c as zr}from"./regua-CkJd2jJd.js";import{i as kr,t as Ae,o as _n,r as Xn}from"./iniciativa-jeRzhzZq.js";import{c as Yn}from"./aura-desenho-BfNrI-7x.js";import{c as Zt}from"./condicoes-g-Xhkmrv.js";import{f as Qn}from"./ferramenta-areas-a9Zqc0Wo.js";import{J as Ir}from"./itens-id-D3liyjbm.js";import"./rolar-C2xSIBIo.js";import"./vfx-bordas-CDVRz8dx.js";import"./auras-Cg7DRU1U.js";import"./itens-ico-BV2ZreV5.js";const Ye=ka+`
float2 gira(float2 p,float a){
  float x=cos(a),y=sin(a);
  return float2(p.x*x-p.y*y,p.x*y+p.y*x);
}
float linha(float2 p,float2 a,float2 b,float w){
  float2 d=b-a;
  return brilho(length(p-a-d*sat(dot(p-a,d)/max(.00001,dot(d,d)))),w);
}
float los(float2 p,float2 tam){
  return 1.-smoothstep(.86,1.,dot(abs(p),1./tam));
}
float folha(float2 p,float l){
  float2 q=p/l;
  float f=1.-smoothstep(.84,1.,q.x*q.x+abs(q.y)*2.15);
  return f*(.45+.36*step(.0,q.y)+.6*fio(q.y,.06));
}
float mira(float2 p,float raioM,float lados){
  float r=length(p),a=atan(p.y,p.x+.0001);
  return brilho(r-raioM,.021)*smoothstep(.05,.43,abs(sin(a*lados*.5)))
    +fio(sin(a*lados*.5),.07)*sino(fase(r,raioM-.22,raioM+.13));
}
float olho(float2 p,float abrir){
  return brilho(abs(p.y)-abrir*(.3-.65*p.x*p.x),.022)*fio(p.x,.86)
    +brilho(length(p)-.16,.026)*abrir;
}
float escudo(float2 p){
  p.x=abs(p.x);
  return linha(p,float2(0.,-.57),float2(.48,-.38),.026)
    +linha(p,float2(.48,-.38),float2(.38,.28),.026)
    +linha(p,float2(.38,.28),float2(0.,.6),.026);
}
float lamina(float2 p){
  return fio(p.x,.045)*smoothstep(-.85,-.55,p.y)*(1.-smoothstep(.21,.25,p.y))
    +linha(p,float2(-.21,.22),float2(.21,.22),.03)
    +linha(p,float2(0.,.22),float2(0.,.51),.027);
}
float cruz(float2 p,float d){
  return fio(min(abs(p.x),abs(p.y)),d*.29)*fio(max(abs(p.x),abs(p.y)),d);
}
float2 setor(float ang,float r,float n){
  float a=mod(ang+3.141593/n,6.283186/n)-3.141593/n;
  return float2(cos(a),sin(a))*r;
}
float garra(float2 p,float l){
  float d=p.x+.34*p.y*p.y;
  return corte(p,l,.34*l*l,.034)+corte(p+float2(.15,.09),l*.83,.24*l*l,.025)
    +fio(d-.15,.03)*sino(fase(p.y,-l*.65,l*.72));
}
`,Ha="1.,.72,.37",po="1.,.68,.13",Er="1.,.87,.4",mo=".24,.95,.58",jr=".36,.85,1.",Tr="1.,.12,.06",ae=".67,.34,1.",So=".46,1.,.88",zo={"Ataque Furtivo":[780,".91,.09,.29",`
    float2 q=gira(p,.89);
    q.x+=.63-1.26*sai(fase(u,.18,.54));
    v=corte(q,.94,.18,.075)+.33*corte(q-float2(.14,.12),.71,.16,.045);
    c=corte(q,.92,.18,.019)+.7*particulas(p,fase(u,.41,.88),budget);`],Aparar:[820,jr,`
    float2 q=gira(p,.79);
    v=lamina(q+float2(.0,.12))+.7*corte(gira(p,-.71)+float2(.52*sino(u)-.54,0.),.83,.14,.044);
    c=particulas(p,fase(u,.3,.85),budget)+.5*brilho(r,.13)*h;`],"Estudar Alvo":[1240,".97,.28,.5",`
    v=olho(p,.65+.35*h)+.63*mira(p,.72,6.);
    c=los(p-float2(.14*sin(t*3.),0.),float2(.058,.18))+.6*fio(p.y-.5*sin(t*4.),.018)*fio(p.x,.58);`,"selo"],"Fúria Incontrolável":[1110,Tr,`
    float2 q=float2(abs(p.x),p.y);
    float d=q.x-.66+.23*q.y*q.y+.036*sin(13.*q.y+9.*t);
    float fogo=sino(fase(q.y,-.86,.65));
    v=brilho(d,.075)*fogo+garra(gira(q-float2(.55,0.),-.42),.65)*.64;
    c=brilho(d,.016)*fogo*(.5+h)+.45*onda(q,.58+.09*h,.018);`],"Mente Paciente":[1610,".62,.85,1.",`
    float2 q=float2(p.x,p.y*1.65-.46);
    float2 b=float2(abs(p.x),p.y);
    v=onda(q,.34+.43*k,.019)+.56*onda(q,.21+.3*k,.017);
    c=folha(gira(p+float2(0.,.17),1.57),.36)+folha(gira(b-float2(.22,-.04),.76),.35)
      +folha(gira(b-float2(.33,.13),.18),.28);`],Resiliência:[950,Ha,`
    float2 q=setor(a,r,6.);
    v=brilho(max(abs(q.x-.59+.07*h)-.09,abs(q.y)-.28),.035);
    c=escudo(p)*(.6+h)+cruz(p,.23)+.6*onda(p,.89-.59*k,.025);`],"Ataque com Escudo":[850,Ha,`
    float2 q=p*(1.85-.89*k);
    v=escudo(q)+.5*escudo(q*1.24)+onda(p,.28+.63*k,.045);
    c=los(q,float2(.16,.28))+particulas(p,fase(u,.39,1.),budget);`],"Postura Defensiva":[1170,".31,.74,1.",`
    float2 q=float2(abs(p.x),p.y);
    float2 b=q-float2(.67+.025*h,0.);
    v=escudo(float2(b.x*3.,b.y*1.21))+.46*brilho(r-.68,.035);
    c=linha(b,float2(0.,-.44),float2(0.,.43),.019)+los(b,float2(.086,.19));`],Estrategista:[1280,jr,`
    float2 q=setor(a-.785,r,4.);
    v=los(q-float2(.46+.12*k,0.),float2(.32,.105))+.5*mira(p,.43,4.);
    c=linha(q,float2(.18,0.),float2(.6,0.),.014)+onda(p,.35,.018);`],"Guarda Fechada":[1070,".28,.62,1.",`
    float2 q=float2(abs(p.x),abs(p.y));
    float d=max(q.x*.94+q.y*.41,q.y)-.71;
    v=brilho(d,.039)+.55*brilho(d-.077,.017);
    c=los(setor(a,r,8.)-float2(.735,0.),float2(.12,.061))*(.63+.35*sin(4.*a+3.*t));`],"Grito de Guerra":[1210,po,`
    float2 b=float2(abs(p.x),p.y);
    v=linha(b,float2(0.,-.53),float2(.55,-.18),.057)
      +linha(b,float2(0.,-.23),float2(.41,.04),.036)+onda(p,.55+.18*h,.017);
    c=los(p-float2(0.,.24),float2(.108,.32));`,"selo"],"Resposta Tática":[870,".24,.72,1.",`
    float2 q=gira(p,-.52);
    q.x=abs(q.x);
    v=linha(q,float2(0.,-.5),float2(.44,-.03),.066)+linha(q,float2(0.,-.13),float2(.36,.24),.042);
    c=brilho(r-.63,.028)*sino(fract(a/6.283-t*1.4));`],"Impulso Decisivo":[920,po,`
    float2 q=float2(abs(p.x),p.y+.22*k);
    v=linha(q,float2(0.,-.5),float2(.49,.08),.05)+linha(q,float2(0.,-.14),float2(.49,.44),.035);
    c=brilho(q.x-.13,.022)*fio(q.y-.46,.56)+particulas(p,fase(u,.25,.98),budget);`],"Presa Jurada":[1280,"1.,.4,.047",`
    float2 q=float2(abs(p.x),p.y);
    v=mira(p,.73+.025*h,4.)+linha(q,float2(.37,-.45),float2(.12,-.72),.038)
      +linha(q,float2(.12,-.72),float2(.21,-.9),.025);
    c=los(p+float2(0.,.715),float2(.093,.16))+los(p-float2(0.,.72),float2(.056,.09));`],"Guardião do Refúgio":[1460,mo,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.61),float2(.66,.08),.037)+linha(q,float2(.49,-.09),float2(.49,.42),.029);
    c=folha(gira(q-float2(.24,.32),.33),.27)+los(p,float2(.13,.23));`],"Munições Rúnicas":[1140,So,`
    float2 q=setor(a+.5*t,r,3.);
    v=los(q-float2(.49,0.),float2(.31,.115))+mira(p,.74,9.);
    c=linha(q,float2(.05,0.),float2(.74,0.),.019)+onda(p,.32,.016);`],"Foco de Caça":[1150,mo,`
    v=mira(p,.8-.3*k,4.)+.5*onda(p,.51,.018);
    c=los(p,float2(.08,.19))+cruz(p,.16);`],Tensionar:[880,po,`
    float2 q=gira(p,-.26);
    v=corte(q-float2(.53,0.),.77,.53,.042)+linha(float2(q.x,abs(q.y)),float2(-.55*h,0.),float2(0.,.74),.014);
    c=linha(q,float2(-.58,0.),float2(.72,0.),.021)+los(q-float2(.66,0.),float2(.2,.085));`],"Disparo Preciso":[890,Er,`
    v=mira(p,.89-.55*k,4.)+.58*onda(p,.74-.5*k,.022);
    c=cruz(p,.19)+brilho(r,.05);`],"Disparo Desarmante":[970,Ha,`
    float2 q=gira(p,1.2*k);
    v=lamina(q)+.65*corte(gira(p,1.1),.66,.08,.047);
    c=particulas(p,fase(u,.36,.96),budget)+.4*escudo(p);`],"Disparo Rasteiro":[1010,"1.,.56,.17",`
    float2 q=float2(p.x,(p.y-.33)*3.);
    v=onda(q,.24+.55*k,.06)+.75*onda(q,.52,.029);
    c=corte(gira(q,1.57),.73,.17,.052);`],"Disparo Arrastado":[1240,Ha,`
    float2 q=gira(p,t*3.);
    v=onda(float2(q.x,q.y*1.5),.79-.28*k,.042);
    c=brilho(r-.61+.033*sin(30.*a-8.*t),.022)+los(q-float2(.52,0.),float2(.15,.075));`],Reconhecimento:[1330,mo,`
    v=olho(p,k)+.37*onda(p,.79,.015);
    c=cruz(p,.15)+fio(p.x-.51*sin(t*4.7),.017)*fio(p.y,.45);`],Vigília:[1550,So,`
    float2 q=gira(p,-2.4*t);
    v=onda(p,.31,.025)+.65*onda(p,.59,.021)+.4*onda(p,.78,.014);
    c=linha(q,float2(0.),float2(.77,0.),.025)+.33*sino(fract(a/6.283-t*.38))*fio(r,.84);`],Preparo:[1200,Ha,`
    float2 q=abs(p);
    v=brilho(max(q.x-.43,q.y-.34),.035)+linha(q,float2(.15,.35),float2(.15,.55),.027);
    c=los(p+float2(0.,.03),float2(.14,.19))+fio(p.y+.03,.019)*fio(p.x,.47);`],Rastrear:[1490,"1.,.65,.29",`
    for(int i=0;i<3;i++){
      float j=float(i);
      float2 q=p-float2(.14*cos(j*3.14159),.47-.47*j);
      float2 g=setor(atan(q.y,q.x+.0001),length(q),4.);
      v+=sino(fase(u,.14*j,.68+.14*j))*(brilho(length(q),.105)+los(g-float2(.154,0.),float2(.065,.056)));
    }`],Recuar:[925,So,`
    float2 q=float2(p.x-.33+.66*k,abs(p.y));
    v=linha(q,float2(-.4,0.),float2(0.,.43),.064)+linha(q,float2(0.),float2(.4,.43),.04);
    c=linha(q,float2(.12,.16),float2(.81,.16),.016);`],Armadilheiro:[1370,Ha,`
    float2 q=setor(a-.65*k,r,8.);
    v=onda(p,.59,.033)+linha(q,float2(.44,0.),float2(.7,0.),.05);
    c=los(abs(p)-float2(.145),float2(.14))+onda(p,.28,.018);`],"Armadilha de Caça":[1020,Ha,`
    float2 q=float2(p.x,abs(p.y)-.39*(1.-k));
    v=onda(q,.47,.045);
    c=los(float2(fract(q.x*5.)-.5,q.y-.16-.5*q.x*q.x),float2(.44,.175))*fio(q.x,.56);`],"Isca Elemental":[1480,po,`
    float2 q=setor(a-t*.7,r,3.);
    v=linha(q,float2(.41,0.),float2(.13,.46),.022)+onda(p,.55,.022);
    c=los(p,float2(.12,.24))+.8*particulas(p,fase(u,.5,.96),budget);`],"Armadilha de Graxa Alquímica":[1300,".63,.78,.14",`
    float2 q=float2(p.x,p.y*1.25);
    float d=length(q)-(.16+.5*k)*(.89+.11*cos(5.*a)+.08*sin(9.*a+t*4.));
    v=brilho(d,.046)+.34*(1.-smoothstep(-.04,.0,d));
    c=brilho(d+.11,.012)*sino(fract(3.*a/6.283+.2*t));`],"Armadilha de Explosão de Vento":[910,So,`
    float2 q=setor(a-.36*k,r,6.);
    v=brilho(q.y-.11*sin(q.x*7.),.023)*sino(fase(q.x,.39*k,.25+.7*k));
    c=onda(p,.14+.74*k,.026)+los(q-float2(.82*k,0.),float2(.15,.045));`],"Segredo Espinhoso":[1170,".46,.84,.12",`
    float2 q=setor(a-.3*k,r,8.);
    v=brilho(r-.48-.041*sin(8.*a),.04);
    c=los(gira(q-float2(.58,.06),-.7),float2(.19,.056))*k;`],"Segredo Perfumado":[1700,"1.,.33,.68",`
    float2 q=setor(a-.75*t,r,5.);
    v=folha(q-float2(.31,0.),.27)+.43*brilho(r-.66-.078*cos(5.*a-4.*t),.024);
    c=brilho(r,.105)+los(q-float2(.73,.0),float2(.053,.04));`],"Segredo Frutífero":[1660,"1.,.47,.07",`
    float2 q=setor(a-.52,r,3.)-float2(.36,0.);
    v=brilho(length(q)-.16,.035)+.43*fio(length(q),.23);
    c=folha(gira(q-float2(.19,.05),-.56),.124)+brilho(length(q+float2(.07)),.032);`],"Segredo Viscoso":[1360,mo,`
    float2 q=setor(a+.35*sin(t*2.),r,7.);
    v=folha(gira(q-float2(.61,0.),-.89),.24);
    c=brilho(r-.54,.02)+.38*brilho(r-.71,.014);`],"Segredo Frondoso":[1290,mo,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.34),float2(.12,.31),.055)+linha(q,float2(.12,.31),float2(.64,.55),.029)
      +linha(q,float2(.19,.34),float2(.33,.68),.025);
    c=folha(gira(q-float2(.3,-.23),.61),.39);`],"Surto Elemental":[1330,ae,`
    float2 q=setor(a+.9*t,r,8.);
    float s=fract(.12+u*.88);
    v=los(q-float2(.86-.65*s,0.),float2(.18,.045))+brilho(r-.69+.06*h,.018);
    c=onda(q,.86-.71*s,.032)+.36*brilho(r,.22)*h;`],"Dobrador de Essência":[1420,ae,`
    float2 q=setor(a-t,r,4.);
    v=linha(q,float2(.6,0.),float2(.33,.33),.027)+onda(p,.68,.024);
    c=los(q-float2(.29,0.),float2(.21,.067));`],"Dobra Acelerada":[860,".37,.9,1.",`
    float2 q=gira(p,5.6*k);
    v=linha(q,float2(0.),float2(.0,-.56),.034)+linha(q,float2(0.),float2(.38,.0),.026);
    c=mira(p,.62,12.)+brilho(r-.75,.025)*sino(fract(a/6.283+t*1.8));`],"Dobra Estendida":[1390,ae,`
    float2 q=abs(gira(p,.33));
    v=onda(float2(p.x,p.y*1.52),.29+.48*k,.031)+linha(q,float2(.17,0.),float2(.69*k,0.),.025);
    c=los(q-float2(.7*k,0.),float2(.2,.085));`],"Dobra Certeira":[1020,".89,.36,1.",`
    float2 q=setor(a-.78*k,r,4.);
    v=linha(q,float2(.14,0.),float2(.4,.16),.026)+linha(q,float2(.4,.16),float2(.8,0.),.021);
    c=onda(p,.76-.58*k,.023)+cruz(p,.16);`],"Dobra Eficiente":[1210,".38,.6,1.",`
    float2 q=setor(a+.62*t,r,6.);
    v=los(gira(q-float2(.68-.32*k,0.),.41),float2(.25,.07));
    c=onda(p,.22+.025*h,.023)+brilho(r,.12);`],"Dobra Mirada":[1410,".47,.91,1.",`
    float2 q=setor(a+.35*t,r,6.);
    v=brilho(q.x-.59,.028)+escudo(p*1.5);
    c=los(q-float2(.61,0.),float2(.124,.054));`],"Arma Abençoada":[1500,Er,`
    float2 q=gira(p,-.68);
    v=lamina(q)+.7*onda(q,.46,.016);
    c=cruz(q+float2(0.,.35+.21*sin(3.*t)),.21)+.5*brilho(q.x,.09)*fio(q.y,.72);`,"arma"],"Indulgência e Julgamento":[1660,po,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.65),float2(0.,.5),.02)+linha(q,float2(0.,-.28),float2(.54,-.22),.034)
      +linha(q,float2(.41,-.24),float2(.53,.18),.018)+linha(q,float2(.41,-.24),float2(.27,.18),.018);
    c=fio(length(q-float2(.4,.1))-.18,.036)*smoothstep(.13,.18,q.y)+los(p+float2(0.,.53),float2(.1,.21));`],"Cura Acelerada":[1620,".08,.9,.87",`
    float2 q=setor(a+.46*t,r,3.);
    v=brilho(r-.65-.07*sin(3.*a+t*1.38),.035)+.46*onda(p,.71,.018);
    c=cruz(q-float2(.65,0.),.122)*(.72+.27*h);`],"Arma Flamejante":[1260,Tr,`
    float2 q=gira(p,-.64);
    v=lamina(q)+brilho(abs(q.x)-.103-.045*sin(18.*q.y+10.*t),.065)*sino(fase(q.y,-.92,.22));
    c=fio(q.x,.02)*fio(q.y+.27,.67)+.7*brilho(length(q-float2(.11,-.46-.17*h)),.04);`,"arma"],"Escudo Rochoso":[1430,".84,.51,.23",`
    float2 q=abs(p);
    v=escudo(p)+.55*escudo(p*1.23);
    c=linha(q,float2(0.),float2(.34,.19),.025)+linha(q,float2(0.),float2(0.,.41),.026)+los(p,float2(.14,.24));`,"selo"],Inferioridade:[1540,".57,.14,.87",`
    float2 q=float2(p.x,p.y+.42);
    v=brilho(q.y-.49*q.x*q.x+.18,.084)*fio(q.x,.83);
    c=olho(q*1.4,.4+.44*h)+.48*brilho(length(q),.17);`],"Precisão Elétrica":[1040,".45,.34,1.",`
    float2 q=gira(p,-.67);
    v=lamina(q)+raio(float2(-q.y+.22,q.x),3.*t);
    c=cruz(q-float2(.0,.24),.17)+.6*raio(float2(-q.y+.3,-q.x),5.*t);`,"arma"],"Passos do Vento":[1250,So,`
    float2 q=float2(p.x,p.y*2.6-.94);
    v=onda(q,.69+.046*h,.035)*(.54+.45*sin(a*2.+t*4.));
    c=brilho(length(q+float2(.0,.23))-.61,.018)*sino(fract(a/6.283-t*.45));`],Kiai:[900,"1.,.29,.16",`
    float2 q=setor(a,r,8.);
    v=onda(p,.21+.62*k,.044)+.51*onda(p,.1+.49*k,.02);
    c=los(q-float2(.48+.2*k,0.),float2(.26,.055))*h;`],"Sentō no Kata":[1240,Ha,`
    v=lamina(gira(p,.65))+lamina(gira(p,-.65));
    c=onda(p,.71,.024);`,"selo"],"Kata Tartaruga":[1450,mo,`
    float2 q=setor(a,r,6.);
    v=brilho(q.x-.64,.031)+.61*brilho(q.x-.52,.014);
    c=linha(q,float2(.52,0.),float2(.65,0.),.022);`],"Kata Falcão":[1190,po,`
    float2 q=float2(abs(p.x),p.y+.11*h);
    v=folha(gira(q-float2(.44,-.11),.59),.5)+folha(gira(q-float2(.46,.045),.27),.36);
    c=los(p,float2(.102,.33));`,"selo"],"Kata Tigre":[1080,"1.,.43,.07",`
    float2 q=float2(abs(p.x)-.61,p.y);
    v=garra(gira(q,-.28),.52);
    c=.39*garra(gira(q,-.28),.46)*h;`]},no=o=>Object.hasOwn(zo,o),oe=new Map,Zn=new Set(["Surto Elemental","Munições Rúnicas","Isca Elemental","Indulgência e Julgamento","Arma Abençoada"]);function zs(o,t){return!Zn.has(o)||!/^#[0-9a-f]{6}$/i.test(t)?zo[o][1]:t.slice(1).match(/../g).map(e=>(parseInt(e,16)/255).toFixed(3)).join(",")}function ze(o,t=!1){const e=(t?"ativo:":"entrada:")+o;if(oe.has(e))return oe.get(e);const[,,,a]=zo[o],i=Ye+`
  uniform float3 pigmento;
  ${t?"uniform float time;uniform float2 size;":"uniform float prog;uniform float budget;uniform float lado;"}
  half4 main(float2 coord){
    float2 p=(coord/${t?"size":"lado"}-.5)*2.;
    ${t?`
    float t=time,h=.5+.5*sin(3.*t),u=.56,k=1.,op=.82,budget=0.;
    ${a==="selo"?"p=(p+float2(0.,.72))/.37;":a==="arma"?"p=(p-float2(.65,-.22))/.48;":""}
    `:`
    float u=prog,t=prog*${(zo[o][0]/1e3).toFixed(3)};
    float h=sino(fase(u,.18,.77)), k=sai(fase(u,.19,.67));
    float op=smoothstep(.0,.21,u)*(1.-smoothstep(.59,1.,u));
    p/=.59-.14*sino(fase(u,.0,.19))+.44*k;
    `}
    float r=length(p);
    if(r>1.1)return half4(0.);
    float a=atan(p.y,p.x+.00001),v=0.,c=0.;
    ${zo[o][2]}
    ${t?"":`
    float fim=fase(u,.39,1.);
    v+=.33*brilho(r-.36-.57*sai(fim),.017)*sino(fim);
    `}
    float3 rgb=saturate(pigmento*max(0.,v)+mix(pigmento,float3(1.),.78)*max(0.,c))*op*(1.-smoothstep(.92,1.,r));
    return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
  }`;return oe.set(e,i),i}const ks=o=>{const[t,e,a]=o.split(",").map(Number);return{x:t,y:e,z:a}},Is=o=>[...new Map(o.destinos.map(t=>[t.id||t.x+","+t.y,t])).values()];function ke(o,t){const e=(o.r||.5*t)*3.38;return{tok:o.id,lado:e,position:{x:o.x-e/2,y:o.y-e/2}}}function al(o,t,e,a,r,i){const s=ks(zs(e.n,i));for(const[n,f]of Is(a).entries()){const l=ke(f,r);o.push({id:t+":classe:"+n,tok:f.id,tipo:"aura",sksl:e.n,uni:[{name:"pigmento",value:s}],...l.position,w:l.lado,z:1,camada:"ATTACHMENT"})}}const ol={"Segredo Espinhoso":1,"Disparo Arrastado":2,"Disparo Rasteiro":3,"Disparo Preciso":3,"Disparo Desarmante":3,Tensionar:3,"Munições Rúnicas":4},tl=Ye+`
uniform float prog,budget,lado,tipo;
uniform float2 eixo;
uniform float3 pigmento;
half4 main(float2 coord){
  float2 p=(coord/lado-.5)*2.;
  float x=dot(p,eixo),y=dot(p,float2(-eixo.y,eixo.x));
  float v=brilho(y,.022)*sino(fase(x,-.94,.52));
  float c=los(float2(x-.48,y),float2(.29,.09));
  if(tipo>3.5)v+=mira(float2(x+.06,y),.26,6.);
  float3 rgb=(pigmento*v+float3(1.)*c)*sino(fase(prog,.02,.56));
  return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
}`,el=Ye+`
uniform float prog,budget,tipo,largura;
uniform float2 inicio,fim;
uniform float3 pigmento;
half4 main(float2 coord){
  float2 delta=fim-inicio, q=coord-inicio;
  float len=max(.01,length(delta));
  float x=dot(q,delta)/(len*len);
  float y=dot(q,float2(-delta.y,delta.x))/(len*largura);
  float k=sai(fase(prog,.08,.51));
  if(x<0.||x>k)return half4(0.);
  float curva=tipo<1.5?.64*sin(14.*x-8.*prog)*(1.-.7*k):.12*(1.-k);
  y-=curva*sino(x);
  float v=brilho(y,.109);
  float c=tipo<1.5?los(float2(fract(x*9.)-.5,abs(y)-.2),float2(.36,.29)):.48*brilho(y+.06*sin(x*80.),.05);
  float3 rgb=saturate(pigmento*v+float3(.83,1.,.62)*c)*sino(fase(prog,.04,.88));
  return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
}`;function rl(o,t,e,a,r){const i=t.x-o.x,s=t.y-o.y,n=Math.hypot(i,s);if(n<.2*e)return;const f={x:i/n,y:s/n},l=e*1.55;if(a<=2){if(n>=16*e)return;const u=.24*e,p={x:Math.min(o.x,t.x)-u,y:Math.min(o.y,t.y)-u},m=h=>({x:h.x-p.x,y:h.y-p.y});return{shader:el,position:p,largura:Math.abs(i)+2*u,altura:Math.abs(s)+2*u,uni:{tipo:a,pigmento:r,largura:u,inicio:m(o),fim:m(t)}}}const c=u=>{const p=Math.max(0,Math.min(1,(u-.09)/.4));return{x:o.x+i*p-l/2,y:o.y+s*p-l/2}};return{shader:tl,position:c(0),lado:l,uni:{tipo:a,pigmento:r,eixo:f,lado:l},mover:(u,p)=>{u.position=c(p)}}}function sl(o,t,e,a,r=!1){const i=o.n,s=zo[i][0],n=ks(zs(i,a)),f=Is(t),l=ol[i],c=l&&f.length===1&&rl(t.de,f[0],e,l,n),u=f.map(p=>{const m=ke(p,e);return{...m,shader:ze(i),ms:s,uni:{lado:m.lado,pigmento:n,budget:r?3:8},fase:c?h=>Math.max(0,(h-.33)/.67):void 0}});if(c&&u.push({...c,ms:s}),["Kiai","Grito de Guerra"].includes(i)&&!f.some(p=>p.id===t.de.id)){const p=ke(t.de,e);u.unshift({...p,shader:ze("Kiai"),ms:s,uni:{lado:p.lado,pigmento:n}})}return u}const Es={Kettō:["1.,.19,.12",`
    // Dois gumes com guarda e punho. Selo acima do retrato depois do choque.
    float2 q=(p+float2(0.,.79*repouso))/(1.-.73*repouso);
    float2 b=float2(abs(q.x),q.y);
    float x=(b.x+b.y)*.7071, y=(b.x-b.y)*.7071;
    float tinta=0.;
    for(int i=0;i<2;i++){
      float a=(i==0?x:-y), l=(i==0?y:-x);
      float fioX=a+.045*l*l;
      tinta+=fio(fioX,.055)*smoothstep(-.66,-.6,l)*(1.-smoothstep(.46,.72,l))
        +fio(l+.31,.05)*(1.-smoothstep(.12,.19,abs(a)));
    }
    v=tinta+.38*onda(q,.69+.03*sin(t*3.),.022);
    core=.74*tinta;`],[Oo[0]]:["1.,.61,.22",`
    // Oito placas facetadas que se assentam em torno do token.
    float a=mod(ang+.3927,.7854)-.3927;
    float2 q=r*float2(cos(a),sin(a));
    float d=max(abs(q.x-.741-.012*sin(2.*t))-.046,abs(q.y)+.62*abs(q.x-.74)-.245);
    v=.47*(1.-smoothstep(-.01,.01,d))+brilho(d,.012);
    core=.62*fio(d,.012)*smoothstep(.73,.79,q.x);`],[Oo[1]]:["1.,.21,.035",`
    // Línguas montantes nas laterais.
    float x=abs(p.x)+.028*sin(14.*p.y+7.*t);
    float h=sino(fase(p.y,-.65,.49));
    float f=h*(.072+.046*sin(31.*x+5.*p.y+8.*t));
    v=h*(1.-smoothstep(f,f+.035,abs(x-.76+.31*p.y*p.y)));
    core=h*brilho(x-.72+.31*p.y*p.y,.025);
    v+=.53*brilho(fract(11.*x)-.5,.05)*sino(fase(x,.62,.9))*fio(p.y+.72*fract(t*.62+x*5.),.052);`],[Oo[2]]:[".36,1.,.76",`
    // Três correntes com pontas afiladas e órbitas desencontradas.
    float h=fract((ang+2.2*t)*.477465);
    v=sino(h)*brilho(r-.68-.17*h,.025);
    core=.88*h*sino(h)*brilho(r-.73-.11*h,.012)+.44*brilho(r-.74+.074*sin(ang*2.-t*3.),.008);`],[Oo[3]]:[".57,.31,1.",`
    // Descargas laterais quebradas e bifurcadas, com pausa entre pulsos.
    float2 q=float2(p.y+.5,abs(p.x)-.75+.31*p.y*p.y);
    float pulso=pow(.5+.5*cos(5.*t),4.);
    v=raio(q,2.*t+pulso*3.)*(.72+pulso);
    core=v*.84;
    v+=.55*brilho(q.y,.053)*sino(q.x);`],[Oo[4]]:[".09,.54,1.",`
    // Ondas em contrafase com espuma nas cristas.
    float a=ang*4.+2.6*t;
    float h=.745+.052*sin(a)+.021*sin(2.*a);
    v=.76*brilho(r-h,.053)+.56*brilho(r-.74+.048*sin(3.*ang-2.*t),.025);
    core=brilho(r-h-.021,.014)*(.59+.4*cos(a));
    v+=brilho(r-h-.075,.021)*pow(.5+.5*cos(ang*12.+2.6*t),12.);`]};function il([o,t],e){return ka+(e?"uniform float time; uniform float2 size;":"uniform float prog; uniform float lado; uniform float budget;")+`
  half4 main(float2 coord){
    float2 p=(coord/${e?"size":"lado"}-.5)*2.;
    ${e?"float repouso=1., t=time, op=.92;":`
    float repouso=0.,t=prog*1.25,op=sino(prog);
    float abrir=sai(fase(prog,.18,.59));
    p/=.66-.16*sino(fase(prog,0.,.18))+.42*abrir;
    `}
    float r=length(p);
    if(r>1.26)return half4(0.);
    float ang=atan(p.y,p.x+.00001);
    float v=0.,core=0.;
    ${t}
    ${e?"":`
    float choque=fase(prog,.28,1.);
    v+=onda(p,.38+.54*sai(choque),.024)*sino(choque);
    core+=particulas(p,choque,budget);`}
    float3 rgb=clamp(float3(${o})*v+float3(.88,.93,1.)*core,0.,1.)*op;
    return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
  }`}const Ie=o=>Object.hasOwn(Es,o),js=o=>Object.fromEntries(Object.entries(Es).map(([t,e])=>[t,il(e,o)])),nl=js(!0),ll=js(!1);function Ts(o,{de:t,destinos:e}){return(o.n==="Kettō"?[t,...e.filter(r=>r.id&&r.id!==t.id).slice(0,1)]:[t]).map(r=>{const i=3.22*r.r;return{tok:r.id,lado:i,position:{x:r.x-i/2,y:r.y-i/2},uni:{lado:i},shader:ll[o.n],ms:860}})}function fl(o,t,e,a){for(const r of Ts(e,a))o.push({id:t+":"+r.tok,tok:r.tok,tipo:"aura",sksl:e.n,uni:[],...r.position,w:r.lado,z:1,camada:"ATTACHMENT"})}const $a=La+"/espirito",Qo=La+"/preparar-espirito",Os={Céus:{pv:6,extra:10,ca:15,atr:[10,16,13,8,14,11],desl:6},Planícies:{pv:8,extra:12,ca:14,atr:[16,14,15,9,14,10],desl:12},Mares:{pv:12,extra:15,ca:13,atr:[14,12,16,9,14,10],desl:6}},cl={Ar:"Vórtex",Eletricidade:"Investida Eletrizante",Fogo:"Combustão Ígnea",Terra:"Proteção Térrea",Água:"Forma Aquosa"},Or=o=>Math.min(5,Math.max(1,Math.ceil(un(o,xs("gaia-invoca"))/2))),Ps=o=>Number.isInteger(o)&&o>=1&&o<=5;function Ss(o){if(!_e(Q,o)||!Ps(o.cm))throw Error("Besta, mana ou categoria inválida.");const t=Os[o.besta],e=o.cm;return{pv:t.pv+t.extra*(e-1),ca:t.ca+e,usos:o.besta==="Céus"?e:Math.ceil(e/2),poder:cl[o.mana]}}function ul(o,t,e){const{pv:a,ca:r,usos:i,poder:s}=Ss(o),{atr:[n,f,l,c,u,p],desl:m}=Os[o.besta],h=Wi.find(([x])=>x===o.mana)[1],d=Hi(t).sv;return{...cs(),pv:a,pvm:a,ca:r,pm:0,pmm:0,mana:[o.mana],jog:[...e?.jog??t.jog??[]],vis:e?.vis??t.vis??"",baseManual:{for:n,des:f,con:l,int:c,sab:u,car:p,desl:m},besta:{id:o.id,cm:o.cm,n:o.besta,sv:d},rec:[{id:"besta",n:s,v:i,m:i,cor:h}]}}function pl(o,t,e,a){if(!o||o.id===t.id||!["MOUNT","CHARACTER","PROP"].includes(o.layer))return"Escolha outra miniatura ou uma casa livre.";const r=o.metadata?.[D];return ba(o,r,e,a)?o.metadata?.[$a]||o.metadata?.[Qo]||r?.efx?.some(i=>i.espirito)?"Esta miniatura já participa de uma invocação.":"":"Escolha uma miniatura que você possa editar."}function dl(o,t,e){const a=Math.floor(t.x/e),r=Math.floor(t.y/e);return o.some(i=>{if(!["CHARACTER","MOUNT"].includes(i.layer)&&!(i.layer==="PROP"&&i.metadata?.[D]))return!1;const s=ta(i,e);return s.x<=a&&a<s.x+s.n&&s.y<=r&&r<s.y+s.n})}function ml(o,t){const e="Besta "+(o.besta==="Planícies"?"das ":"dos ")+o.besta+" · "+o.mana,a={width:256,height:256,url:new URL("espirito.png",location.href).href,mime:"image/png"};return bs(a,{dpi:256,offset:{x:128,y:128}}).name(e).layer("CHARACTER").position(o.pontos[0]).visible(t.visible).metadata({[Qo]:o.id}).build()}function hl(o,t,e,a){const r=o.metadata[D]??null;o.metadata[$a]={origem:t.id,token:o.id,id:e.id,criado:!e.miniatura,anterior:r?JSON.parse(JSON.stringify(r)):null},o.metadata[D]=ul(e,a,r),delete o.metadata[Qo]}const te=(o,t)=>!!o&&o.metadata?.[$a]?.token===o.id&&o.metadata[$a].id===t,ee=(o,t)=>o.n===Q&&o.id===t.id&&o.espirito===t.token;function gl(o,t){const e=new Set,a=i=>i&&ba(i,i.metadata[D],t(),o.player.id);async function r(i,s=!1){const[n,f]=[i.origem,i.token],l=await o.scene.items.getItems([n,f]),c=l.find(h=>h.id===n),u=l.find(h=>h.id===f),p=c?.metadata?.[D]?.efx?.some(h=>ee(h,i)),m=te(u,i.id)&&u.metadata[$a].origem===n;if(p){if(s||!a(c)||m&&u.metadata[D]?.pv>0)return;await o.scene.items.updateItems([n],h=>{const d=h[0]?.metadata[D];a(h[0])&&d?.efx&&(d.efx=d.efx.filter(x=>!ee(x,i)))}),m&&await r(i,!0);return}!m||!a(u)||(u.metadata[$a].criado?await o.scene.items.deleteItems([f]):await o.scene.items.updateItems([f],h=>{const d=h[0];if(!te(d,i.id)||!a(d))return;const x=d.metadata;x[$a].anterior?x[D]=JSON.parse(JSON.stringify(x[$a].anterior)):delete x[D],delete x[$a]}))}return function(s){let n;const f=c=>(n??(n=new Map(s.map(u=>[u.id,u])))).get(c);function l(c){e.has(c.token)||(e.add(c.token),r(c).catch(console.warn).finally(()=>e.delete(c.token)))}for(const c of s){const u=c.metadata?.[$a];u?.token===c.id&&a(c)&&!f(u.origem)?.metadata?.[D]?.efx?.some(p=>ee(p,u))&&l(u);for(const p of c.metadata?.[D]?.efx||[]){if(!p.espirito||p.n!==Q||!a(c))continue;const m=f(p.espirito);(!te(m,p.id)||!(m.metadata[D]?.pv>0))&&l({origem:c.id,token:p.espirito,id:p.id})}}}}async function bl(o,t,e,a,r){const i=o.scene.items,s=!e.miniatura;let n;if(s){if(dl(await i.getItems(),e.pontos[0],a))return"A casa está ocupada. Escolha outra ou toque na miniatura.";n=ml(e,t),await i.addItems([n]),e.espirito=n.id,e.alvos=[n.id]}let f=!1,l=!1;try{if(await i.updateItems([t.id,e.espirito],c=>{const u=c.find(p=>p.id===e.espirito);!u||s&&u.metadata?.[Qo]!==e.id||(l=r(c))}),f=l,!l)return"A miniatura ficou indisponível. Confira a seleção e as permissões."}finally{if(s&&!f){const[c]=await i.getItems([n.id]);c?.metadata?.[Qo]===e.id&&await i.deleteItems([n.id])}}}const xl=ka+`
// Ponta afilada, do raio w em a até zero em b.
float ponta(float2 p,float2 a,float2 b,float w){
  float2 v=b-a;
  float t=sat(dot(p-a,v)/max(.0001,dot(v,v)));
  return length(p-a-v*t)-w*(1.-t);
}
float oval(float2 p,float2 centro,float2 escala,float raio){
  return length((p-centro)*escala)-raio;
}
float risco(float d){return 1.-smoothstep(-.006,.008,d);}
`,Pr=`
  p.y+=.047*sin(3.5*h)-.23*(1.-abrir);
  float2 q=float2(abs(p.x),p.y);
  float voo=.5+.5*cos(4.1*h);
  float2 asa=float2(q.x/(.27+.73*abrir),q.y+q.x*(.24*voo-.16));
  float peito=oval(q,float2(0.,.035),float2(1.,.51),.126);
  float dorso=ponta(q,float2(.035,.13),float2(.155,.56),.074);
  float leme=ponta(q,float2(0.,.17),float2(.03,.64),.085);
  float bico=min(length(q+float2(0.,.226))-.098,ponta(q,float2(0.,-.276),float2(0.,-.407),.062));
  float penas=ponta(asa,float2(.15,-.05),float2(.49,-.21),.136);
  float nervo=0.;
  for(int i=0;i<6;i++){
    float j=float(i);
    float2 a=float2(.34-.031*j,-.111+.041*j);
    float2 b=float2(.89-.073*j-.006*j*j,-.43+.194*j-.009*j*j);
    float pluma=ponta(asa,a,b,.092-.005*j);
    penas=min(penas,pluma);
    nervo=max(nervo,risco(ponta(asa,mix(a,b,.13),b,.013)));
  }
  forma=min(min(peito,bico),min(min(dorso,leme),penas));
  linhas=.75*nervo+.56*brilho(peito,.011)*fio(q.y,.21);
  linhas+=risco(ponta(q,float2(.042,-.236),float2(.088,-.197),.016));
  linhas+=.82*risco(ponta(q,float2(0.,-.024),float2(.085,-.117),.019));
  linhas+=.64*risco(ponta(q,float2(0.,.155),float2(.075,.045),.019));
`,Sr=`
  float pouso=sino(fase(abrir,.23,1.));
  p.y+=.18*pouso;
  float2 q=float2(abs(p.x),p.y);
  float2 a=q-float2(0.,.026*sin(3.4*h));
  float juba=oval(a,float2(0.,-.09),float2(1.,.84),.372);
  juba=min(juba,ponta(a,float2(.28,-.088),float2(.54,.17),.119));
  juba=min(juba,ponta(a,float2(.33,-.16),float2(.55,-.05),.077));
  float perna=ponta(q,float2(.255,.134),float2(.326,.73),.132);
  float pata=oval(q,float2(.3,.424),float2(.78,1.2),.101);
  float pe=max(.32-q.y,pata);
  forma=min(juba,min(pe,max(perna,q.y-.43)));
  float orelha=ponta(a,float2(.229,-.34),float2(.37,-.665),.104);
  float face=min(oval(a,float2(0.,-.228),float2(1.,1.07),.273),
                 ponta(a,float2(.07,-.171),float2(0.,.206),.186));
  face=min(face,ponta(a,float2(.175,-.19),float2(.355,.009),.109));
  forma=min(forma,min(face,orelha));
  float focinho=oval(a,float2(0.,.048),float2(.77,1.46),.049);
  float olho=ponta(a,float2(.096,-.184),float2(.224,-.262),.026);
  float testa=ponta(a,float2(0.,-.345),float2(0.,-.237),.028);
  float presa=ponta(a,float2(.128,-.115),float2(.062,.047),.018);
  linhas=.75*brilho(face,.012)+.7*risco(ponta(a,float2(.235,-.366),float2(.34,-.594),.042));
  linhas+=1.45*risco(olho)+.43*brilho(olho,.037)+risco(testa)+.72*risco(presa);
  linhas+=.78*risco(ponta(a,float2(.02,.264),float2(.223,.026),.027));
  linhas+=.65*fio(abs(q.x-.312)-.046,.016)*fio(q.y-.478,.061);
  sombra=.73*risco(face)+.27*risco(focinho);
  linhas+=.7*brilho(focinho,.01);
  magia+=.59*brilho(oval(q,float2(0.,.478),float2(1.,4.),.65),.034)*sino(fase(abrir,.53,1.));
`,yl=`
  p.x+=.077*sin(3.8*h-5.*p.y)*smoothstep(-.4,.72,p.y);
  float2 q=float2(abs(p.x),p.y);
  float2 asa=q;
  asa.y-=.19*q.x*sin(h*3.4-4.*q.x)+.29*q.x*q.x;
  float barbatana=ponta(asa,float2(.097,-.067),float2(.832,-.391),.289);
  float leque=ponta(asa,float2(.14,-.08),float2(.086,.344),.196);
  float chifre=ponta(q,float2(.147,-.31),float2(.089,-.561),.064);
  float cauda=ponta(q,float2(0.,.093),float2(0.,.804),.075);
  forma=min(min(barbatana,leque),min(cauda,chifre));
  float dorso=oval(q,float2(0.,-.032),float2(1.,.5),.132);
  linhas=.56*brilho(dorso,.014)+risco(length(q-float2(.193,-.284))-.024);
  linhas+=.83*risco(ponta(asa,float2(.117,-.19),float2(.671,-.335),.028));
  linhas+=.69*risco(ponta(asa,float2(.134,-.052),float2(.564,-.217),.023));
  linhas+=.58*risco(ponta(asa,float2(.113,.092),float2(.377,-.058),.017));
  linhas+=.95*risco(oval(q,float2(0.,-.134),float2(1.,.41),.041));
  sombra=.64*risco(dorso);
`,vl={Ar:[Pr," .17,.77,.88"," .83,1.,.95",`
    // Duas correntes em torno das asas, sentidos opostos.
    float2 v=float2(p.x,p.y*1.48);
    float2 vento=float2(cos(h*3.),sin(h*3.));
    float arco=dot(v,vento);
    magia+=brilho(length(v)-.773+.113*arco,.011)*sat(.54+arco);
    magia+=brilho(length(v)-.856-.09*arco,.017)*sat(.33-arco);
    magia+=.59*brilho(length(v)-.755-.13*arco,.008)*sat(.22-arco);
  `],Eletricidade:[Pr," .39,.29,1."," .76,.97,1.",`
    float t=floor(h*8.);
    float2 v=float2(q.x,q.y+.6*q.x-.06);
    magia+=raio(v,t*3.1)*(.74+.52*sin(17.*h+5.*p.x));
    magia+=raio(float2(q.x,q.y-.52*q.x-.134),t*2.)*(.69+.56*cos(h*16.));
    linhas+=.86*risco(ponta(q,float2(.06,-.03),float2(.24,.238),.033));
  `],Fogo:[Sr,"1.,.19,.026","1.,.88,.34",`
    float2 v=q;
    v.x+=.034*sin(v.y*14.+h*7.)+.018*sin(23.*v.y+h*5.);
    float chama=ponta(v,float2(.398,-.036),float2(.576,-.5+.104*cos(6.*h)),.102);
    chama=min(chama,ponta(v,float2(.09,-.458),float2(.154,-.773+.08*sin(h*8.)),.084));
    magia+=.81*brilho(chama,.058)+.46*risco(chama);
    magia+=.48*brilho(juba,.086)*(.66+.34*sin(27.*v.x+13.*v.y+7.*h));
  `],Terra:[Sr," .76,.39,.109"," .92,1.,.47",`
    float2 v=q-float2(.551+.055*cos(h*2.),-.23+.063*sin(h*2.9));
    float pedra=max(abs(v.y+.4*v.x)-.117,abs(v.x-.32*v.y)-.072);
    v=q-float2(.596,.242+.072*cos(h*3.5));
    pedra=min(pedra,max(abs(v.x+.7*v.y)-.071,abs(v.y-.45*v.x)-.064));
    magia+=.79*brilho(pedra,.015)+.34*risco(pedra);
    float veio=abs(q.x-.32+.039*abs(fract(5.*q.y)-.5)*4.);
    linhas+=risco(forma)*fio(veio,.017)*fio(q.y-.16,.23)*(.73+.24*sin(h*4.));
  `],Água:[yl," .046,.404,1."," .33,1.,.98",`
    float pulso=fract(.52*h);
    magia+=.56*brilho(length(p)-.25-.65*pulso,.017)*sino(pulso);
    for(int i=0;i<3;i++){
      float j=float(i),u=fract(h*.51+.33*j);
      float2 bolha=q-float2(.36+.26*u+.06*sin(h*4.+j),.56-u*1.07);
      magia+=.76*brilho(length(bolha)-.023-.031*u,.01)*sino(u);
    }
  `]};function Nr([o,t,e,a],r){return xl+(r?`uniform float2 size;
uniform float time;`:`uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;`)+`
half4 main(float2 coord){
  float2 p=(coord/${r?"size":"lado"}-.5)*2.;
  float r=length(p);
  if(r>=1.)return half4(0.);
  ${r?"float h=time,abrir=1.,op=1.,residuo=0.;":`
  float faseBesta=fim>.5?1.-prog:prog;
  float h=fim>.5?.78*prog:1.68*(prog-1.);
  float abrir=smoothstep(.09,.89,faseBesta);
  float op=smoothstep(.23,.61,faseBesta);
  float residuo=particulas(p,fim>.5?prog:1.-prog,budget)
    +brilho(r-.82*(1.-abrir),.022)*sino(abrir)
    +1.18*brilho(r,.13)*sino(fase(faseBesta,0.,.6));
  p/=.48+.52*abrir;`}
  float forma=1.,linhas=0.,magia=0.,sombra=0.;
  ${o}
  ${a}
  float2 brilhoBesta=float2(.87+.13*cos(3.7*h),.91+.09*sin(4.5*h));
  float luzBorda=brilho(forma,.013);
  float aura=brilho(forma,.064);
  float dentro=risco(forma);
  float tinta=dentro*(.34+.16*cos(8.*p.y-2.8*h))*(1.-sombra);
  float forte=linhas+.84*luzBorda+.67*magia;
  float suave=tinta+.47*aura+magia;
  float3 rgb=float3(${t})*(op*suave*brilhoBesta.x+residuo)
    +float3(${e})*(op*forte*brilhoBesta.y+residuo*.78);
  rgb=clamp(rgb,0.,1.);
  float alpha=max(.86*op*dentro,max(rgb.x,max(rgb.y,rgb.z)));
  return half4(half3(rgb),half(alpha))*half(1.-smoothstep(.87,1.,r));
}`}function Cr([,o,t],e){return ka+(e?"uniform float2 size; uniform float time;":"uniform float lado; uniform float prog; uniform float fim; uniform float budget;")+`
half4 main(float2 coord){
  float2 p=(coord/${e?"size":"lado"}-.5)*2.;
  float r=length(p);
  if(r<.48||r>.96)return half4(0.);
  ${e?"float t=time,a=1.;":`
    float t=fim>.5?.78*prog:1.68*(prog-1.);
    float a=smoothstep(0.,.8,fim>.5?1.-prog:prog);`}
  float2 u=float2(cos(t*1.3),sin(t*1.3));
  float2 v=float2(dot(p,u),dot(p,float2(-u.y,u.x)));
  float anelBesta=r-.818+.16*(1.-a);
  float vento=.39+.11*sin(t*3.)+.22*abs(v.x);
  float luz=brilho(anelBesta,.014)*vento+.17*brilho(anelBesta,.056);
  float ponto=brilho(length(float2(abs(v.x)-.81,v.y)),.036);
  float rastro=brilho(anelBesta+.029*sin(5.*v.x),.009)*sat(.52+v.x*v.y*2.);
  float3 c=(float3(${o})*luz+float3(${t})*(ponto+.45*rastro))
    *a*smoothstep(.48,.63,r)*(1.-smoothstep(.87,.96,r));
  c=clamp(c,0.,1.);
  return half4(half3(c),half(max(c.x,max(c.y,c.z))));
}`}const Ee={},je={};for(const[o,t]of Object.entries(vl)){const e="natureza"+o;Ee[e]=Nr(t,!1),Ee["aura"+e]=Cr(t,!1),je["aura"+e]=Cr(t,!0),je[e]=Nr(t,!0)}function Ns(o,t,e){const a=_e(Q,{besta:o.besta,mana:o.mana??o.el}),r=o.espirito&&!o.encerrarNatureza?t.destinos.find(s=>s.id===o.espirito):t.pontos[0];if(!r||!a)return;const i=o.espirito?(o.miniatura?2.24:2.09)*(r.r||e/2):1.68*e;return{nome:(o.miniatura?"aura":"")+"natureza"+a.mana,tok:r.id,lado:i,position:{x:r.x-i/2,y:r.y-i/2}}}function ql(o,t,e){const a=Ns(o,t,e);if(!a)return[];const r=!!o.encerrarNatureza;return[{...a,shader:Ee[a.nome],ms:r?780:1680,uni:{lado:a.lado,fim:Number(r)},reserva:!0}]}function Ml(o,t,e,a,r){const i=Ns(e,a,r);i&&o.push({id:t+":natureza",tipo:"aura",tok:i.tok,sksl:i.nome,uni:[],...i.position,w:i.lado,z:1,camada:"ATTACHMENT"})}const Cs=ka+`
float2 girar(float2 p,float a){
  float2 v=float2(cos(a),sin(a));
  return float2(dot(p,v),dot(p,float2(-v.y,v.x)));
}
float4 tinta(float3 c,float a){return float4(c,1.)*sat(a);}
float4 sobre(float4 a,float4 b){return b+a*(1.-b.a);}
float4 espada(float2 p){
  float esp=min(.072-.017*p.x,.39*(1.20-p.x));
  float fioAco=max(abs(p.y)-esp,-p.x);
  float3 metal=mix(float3(.22,.29,.5),float3(.84,.94,1.),smoothstep(-.004,.004,p.y));
  metal+=.35*brilho(fioAco,.009)+.25*brilho(p.y,.008);
  float cabo=max(abs(p.x+.18)-.167,abs(p.y)-.035);
  float guarda=max(abs(p.x-.56*p.y*p.y)-.028,abs(p.y)-.213);
  float joia=length(p+float2(.34,0.))-.059;
  float4 arma=tinta(float3(.26,.13,.11),fio(cabo+.03,.045));
  arma=sobre(arma,tinta(min(float3(1.),metal),1.-smoothstep(-.009,.008,fioAco)));
  float ouro=min(guarda,joia);
  return sobre(arma,tinta(float3(1.,.66,.24)*(1.-.56*smoothstep(-.019,0.,ouro)),1.-smoothstep(-.006,.01,ouro)));
}
float4 faisca(float2 p,float r){
  if(r<=0.)return float4(0.);
  return tinta(float3(1.,.99,.86),fio(min(abs(p.x)+5.*abs(p.y),abs(p.y)+5.*abs(p.x)),r));
}
`,Qe=Cs+`
uniform float prog;
uniform float budget;
uniform float lado;
`,Rr=o=>Qe+`
uniform float elemento;
uniform float3 tom;
uniform float3 claro;
half4 main(float2 coord){
  float2 p=girar((coord/lado-.5)*2.52,-1.18)+float2(.42,0.);
  float t=prog,entrada=smoothstep(0.,.16,t),fim=1.-smoothstep(.74,1.,t);
  float x=p.x,y=p.y;
  float u=fase(t,.09,.72),ondaX=1.62*sai(u)-.19;
  float f=ondaX-x;
  float trecho=smoothstep(-.13,.09,x)*(1.-smoothstep(1.15,1.36,x))*smoothstep(-.09,.11,f);
  float ang=11.*x-15.*t;
  float giro=.164*sin(ang),d=y-giro;
  float r=abs(d);
  float4 cor=espada(p);
  float h=.44*brilho(y,.21);
  // A corrente reage à mana que já colore o efeito no token.
  if(elemento==0.)h+=brilho(d+.053*sin(31.*x-24.*t),.061+.038*sin(22.*x-33.*t));
  else if(elemento==1.)h+=brilho(r-.043,.02)+.39*fio(d,.075);
  else if(elemento==2.)h+=fio(abs(fract(7.*x-3.*t)-.5)*.25+r,.122);
  else if(elemento==3.)h+=brilho(d,.015)+.72*brilho(d-.066,.009);
  else if(elemento==4.)h+=brilho(d+.12*(abs(fract(x*6.+floor(t*13.)*.15)-.5)-.26),.018);
  else if(elemento==6.)h+=brilho(d,.028)+.5*fio(y,.15);
  else if(elemento==5.)h+=.73*fio(d,.12)+.55*brilho(r-.085,.013);
  else h+=brilho(d,.039);
  ${o===2?`
  // Uma contraespiral fecha losangos. Um selo nasce na ponta e se expande.
  h+=brilho(y+giro,.032)+.7*brilho(abs(y)-.235,.013);
  float v=fase(t,.42,.93);
  float2 q=girar(p-float2(1.07,0.),4.*v);
  float selo=(brilho(abs(q.x)+abs(q.y)-.44*sai(v),.018)+brilho(length(q)-.25*v,.012))*sino(v);
  cor=sobre(cor,tinta(claro,selo));
  `:""}
  cor=sobre(cor,tinta(mix(tom,claro,smoothstep(.65,1.54,h)),h*trecho));
  cor=sobre(cor,faisca(p-float2(ondaX,0.),.23*sino(u)));
  return half4(cor*entrada*fim);
}`,Qa="Golpe Veloz",Rs="Golpe Elétrico",$s=`
float zig(float x){return 4.*abs(fract(x)-.5)-1.;}
float trilha(float x,float s){
  return .061*zig(4.3*x+s)+.026*zig(11.*x-3.*s);
}
float4 plasma(float h){
  float3 cor=mix(float3(.28,.11,.99),float3(.29,.78,1.),smoothstep(.2,.73,h));
  return tinta(mix(cor,float3(.97,1.,1.),smoothstep(.76,1.33,h)),h);
}
float carga(float2 p,float s){
  float y=abs(p.y)-.12-trilha(p.x,s);
  return (.55*brilho(y,.069)+1.29*brilho(y,.014))*smoothstep(-.14,.03,p.x)*(1.-smoothstep(1.12,1.27,p.x));
}
`,wl=Qe+$s+`
uniform float2 eixo;
half4 main(float2 coord){
  float2 z=(coord/lado-.5)*4.2;
  float2 p=float2(dot(z,eixo),dot(z,float2(-eixo.y,eixo.x)));
  float t=prog,s=floor(22.*t)*.317;
  float u=smoothstep(.27,.63,t),v=fase(t,.57,1.);
  float ang=-1.38+1.48*u+.32*smoothstep(.61,.86,t);
  float2 q=girar(p,ang)-float2(.37,0.);
  float op=smoothstep(0.,.11,t)*(1.-smoothstep(.64,.87,t));
  float frente=1.63*sai(fase(t,.04,.38))-.18;
  float h=carga(q,s)*smoothstep(-.03,.14,frente-q.x);
  float4 cor=espada(q);
  // O filamento acompanha o arco da lâmina e se prende à ponta.
  float a=atan(p.y,p.x+.00001);
  float r=length(p),cauda=ang-a;
  float arco=smoothstep(-.05,.09,cauda)*(1.-smoothstep(.16,1.24,cauda))*smoothstep(-1.48,-1.33,a);
  float d=r-1.56-trilha(a,s);
  h+=arco*(1.52*brilho(d,.021)+.66*brilho(d,.091)+.36*fio(r-1.38,.17))*smoothstep(.24,.45,t);
  cor=sobre(cor,plasma(h))*op;
  // Uma descarga local se bifurca e retrai, sem procurar outro alvo.
  float2 contato=p-float2(1.54,0.);
  if(v>0.&&v<1.){
    float raioMax=.54*sai(fase(v,0.,.32))*(1.-smoothstep(.46,1.,v));
    float choque=brilho(length(contato),.19);
    for(int i=0;i<6;i++){
      float j=float(i);
      if(j<budget){
        float2 b=girar(contato,j*2.4+.45);
        float y=b.y-trilha(b.x,s+j)*smoothstep(0.,.13,b.x);
        float ramo=abs(y)-.59*(b.x-.17);
        float alcance=raioMax*(.8+.16*cos(j*3.));
        choque+=(1.5*brilho(y,.016)+.84*brilho(ramo,.013))*smoothstep(0.,.07,b.x)*(1.-smoothstep(.74*alcance,alcance+.001,b.x));
      }
    }
    cor=sobre(cor,plasma(choque*sino(v)));
  }
  return half4(sobre(cor,faisca(contato,.46*sino(fase(t,.57,.78)))));
}`,Ls=$s+`
float4 veloz(float2 p,float pulso,float faseRaio,float op){
  float2 q=girar(p,-1.18+.21*pulso)+float2(.42,0.);
  float4 cor=float4(0.);
  for(int i=2;i>0;i--){
    float j=float(i);
    float2 b=q-float2(0.,-.15*j*pulso);
    float eco=espada(b).a*.31;
    cor=sobre(cor,tinta(float3(.43,.54,1.),(eco+.48*brilho(b.y,.023)*fio(b.x-.53,.68))*pulso));
  }
  cor=sobre(cor,espada(q));
  float h=carga(q,faseRaio)*(.61+.63*pulso);
  h+=.76*brilho(q.y+.034*sin(16.*q.x+faseRaio),.029)*fio(q.x-.61,.65);
  cor=sobre(cor,plasma(h));
  return sobre(cor,faisca(q-float2(1.19,0.),.16*pulso))*op;
}`,Al=Qe+Ls+`
uniform float fim;
half4 main(float2 coord){
  float t=prog;
  float duplo=sino(fase(t,.03,.45))+sino(fase(t,.57,.91));
  float op=fim>.5?1.-smoothstep(.09,1.,t):smoothstep(0.,.23,t);
  return half4(veloz((coord/lado-.5)*2.52,fim>.5?sino(t):duplo,floor(t*18.)*.173,op));
}`,zl=Cs+Ls+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float u=fract(time*.41);
  float pulso=pow(.5-.5*cos(6.2831853*(u+3.*u*u)),3.);
  return half4(veloz((coord/size-.5)*2.52,.58*pulso,floor(time*11.)*.173,1.));
}`;function kl(o,t,e,a){const{tok:r,lado:i,position:s}=Te(e,a);o.push({id:t+":veloz",tok:r,...s,w:i,tipo:"aura",sksl:Qa,uni:[],z:1})}const Ds={[Rs]:[1250,wl],[Qa]:[930,Al],"Envolver Elemento I":[1300,Rr(1)],"Envolver Elemento II":[1550,Rr(2)]};function Te(o,t){const e=o.r||t/2,a=2.52*e;return{tok:o.id,lado:a,position:{x:o.x+1.08*e-a/2,y:o.y-.1*e-a/2}}}function Il(o,t,e,a,r,i){const[s,n]=Ds[o.n];if(o.n===Rs){const u=e.x-t.x,p=e.y-t.y,m=Math.hypot(u,p),h=m?{x:u/m,y:p/m}:{x:1,y:0},d=4.2*(t.r||a/2);return{tok:t.id,position:{x:t.x-d/2,y:t.y-d/2},ms:s,lado:d,shader:n,uni:{lado:d,eixo:h}}}if(o.n===Qa){const u=Te(t,a);return{...u,ms:o.encerrarVeloz?490:s,shader:n,uni:{lado:u.lado,fim:+!!o.encerrarVeloz}}}const f=Te(e,a),[l,c]=i.map(u=>{const[p,m,h]=Xe(u);return{x:p,y:m,z:h}});return{...f,ms:s,shader:n,uni:{lado:f.lado,tom:l,claro:c,elemento:kn[o.el||r?.[0]]?.[0]??-1}}}const ft=ka+`
uniform float prog;
uniform float budget;
uniform float unidade;
uniform float2 inicio;
uniform float2 destino;
uniform float raioToken;
half4 main(float2 coord){
  float t=prog;
  float2 ab=destino-inicio;
  float dist=length(ab);
  float2 eixo=dist<.001?float2(1.,0.):ab/max(.001,dist);
  float2 orto=float2(-eixo.y,eixo.x);
  float2 v=coord/unidade-inicio;
  float2 p=float2(dot(v,eixo),dot(v,orto));
  float2 q=p-float2(dist,0.);
  float h=0.,c=0.;
`,ct="return luz(h,c);}",$r={"Fissura no Ar":[1180,ft+`
  // A compressão vira um único corte côncavo. A fenda fecha das pontas ao centro.
  float a=fase(t,0.,.26),b=fase(t,.24,.55),u=fase(t,.52,1.);
  float frente=dist*b*b;
  float alto=.14+.38*a+.28*sino(b);
  float2 z=p-float2(frente,0.);
  float f=a*(1.-smoothstep(.54,.67,t));
  if((f<=0.||abs(z.y)>alto||z.x < -1.64||z.x>.45)&&
     (t<=.5||dot(q,q)>2.25))return half4(0.);
  if(f>0.){
    float d=z.x+.28*z.y*z.y/(alto*alto);
    h+=f*(1.1*corte(z,alto,.28,.092)+.62*rastro(d,0.,1.35)*sino(b)*(1.-smoothstep(.1,alto,abs(z.y))));
    c+=f*corte(z,alto,.28,.02);
    for(int i=0;i<3;i++){
      float k=float(i)+1.;
      float2 eco=z+float2(.17*k*(.1+sino(b)),0.);
      h+=.47*f*corte(eco,alto*(1.-.11*k),.19,.016);
    }
  }
  if(t<=.5)return luz(h,c);
  float2 r=float2(q.x*.91+q.y*.41,q.y*.91-q.x*.41);
  float rasgo=(1.-smoothstep(.58,1.,u))*smoothstep(.51,.57,t);
  float altura=.94*(1.-u*u);
  c+=1.55*rasgo*corte(r,altura,.045,.033*(1.-u));
  h+=rasgo*corte(r,altura,.045,.12);
  // Todos os estilhaços ficam entre o primeiro e o último raio, mais
  // a própria largura. Não avaliar os dez fora desse anel móvel.
  float distQ=length(q),largura=.09*(1.-u)+.016;
  if(distQ>=sai(u)*.38-largura&&distQ<=sai(u)*.893+largura)h+=particulas(q,u,budget);
  h+=.42*brilho(length(q),.39)*sino(fase(t,.5,.66));
 `+ct],"Passos Leves":[1560,ft+`
  float cair=smoothstep(.02,.55,t),laco=fase(t,.42,1.);
  float2 pe=v/raioToken;
  if(pe.y< -1.1)return half4(0.);
  float sopro=smoothstep(0.,.2,t)*(1.-smoothstep(.69,1.,t));
  for(int i=0;i<2;i++){
    float lado=float(i)*2.-1.;
    float2 z=pe-float2(lado*.32,.80);
    float y=.93*(1.-cair);
    float x=lado*(.17+.19*sin(5.*z.y+t*8.));
    float fluxo=sino(fase(z.y+y,-.94,.06))*(1.-cair);
    c+=sopro*brilho(z.x-x,.032)*fluxo;
    h+=sopro*brilho(z.x-x,.14)*fluxo;
    float2 r=float2(z.x,(z.y+y)*3.1);
    float faseLaco=.5+.5*dot(r,float2(lado*sin(t*13.),cos(t*13.)))/max(length(r),.00001);
    float la=sopro*cair*faseLaco;
    h+=la*onda(r,.36+.12*laco,.117);
    c+=la*onda(r,.36+.12*laco,.041);
  }
  float2 solo=float2(pe.x,4.*(pe.y-.91));
  h+=.54*onda(solo,.12+sai(laco),.09)*sino(laco);
 `+ct],Retorno:[1340,ft+`
  float recuo=smoothstep(.16,.79,t);
  float x=dist*(1.-recuo);
  if(abs(p.y)>.79||p.x<x-.72||p.x>x+2.)return half4(0.);
  float pulso=sino(fase(t,0.,.32));
  float2 z=q*float2(1.,2.);
  h+=pulso*onda(z,.46-.29*sai(fase(t,0.,.27)),.066);
  float giro=(1.-smoothstep(dist,dist+.14,p.x))*rastro(-p.x,-x,min(1.85,dist+.01))*smoothstep(0.,.13,t)*(1.-smoothstep(.78,.99,t));
  float a=(p.x-x)*7.-t*16.;
  float altura=.13*sin(a)*(.4+.6*sino(recuo));
  for(int i=0;i<2;i++){
    float lado=1.-2.*float(i);
    float y=p.y-lado*altura;
    h+=giro*brilho(y,.063);
    c+=giro*brilho(y,.016)*(.65+.35*lado*cos(a));
  }
  c+=estilhaco(p-float2(x,0.),.18)*sino(fase(t,.05,.91));
  float chegada=fase(t,.69,1.);
  h+=onda(p,.38*(1.-chegada),.065)*sino(chegada);
 `+ct],"Volí Tyfónas":[1510,ft+`
  float avance=fase(t,.23,.61);
  float ponto=avance*dist;
  float u=fase(t,.58,1.);
  float2 z=p-float2(ponto,0.);
  float forca=smoothstep(.01,.22,t)*(1.-smoothstep(.58,.73,t));
  bool funil=forca>0.&&abs(z.y)<.78&&z.x> -1.32&&z.x<.42;
  if(!funil&&(u<=0.||dot(q,q)>2.1))return half4(0.);
  if(funil)for(int i=0;i<7;i++){
    float j=float(i)/6.;
    float rot=t*29.+j*5.;
    float2 r=float2((z.x+j*(.2+.79*sino(avance)))*2.9,z.y);
    float l=.065+j*.37*(1.-.39*avance);
    float len=length(r);
    float borda=.52+.48*dot(r,float2(sin(rot),cos(rot)))/max(len,.00001);
    h+=forca*borda*brilho(len-l,.075);
    c+=forca*borda*brilho(len-l,.022);
  }
  if(u<=0.)return luz(h,c);
  float rr=sai(u);
  h+=sino(u)*(1.2*onda(q,rr,.105)+.55*onda(q,.76*rr,.042));
  c+=sino(u)*onda(q,rr,.021);
  c+=.8*particulas(q,u,budget);
 `+ct]},El=ka+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float2 v=(coord/size-.5)*3.;
  if(abs(v.y-.82)>.38||abs(v.x)>1.12)return half4(0.);
  float h=0.;
  float raio=.4+.03*sin(time*4.);
  float2 rot=float2(sin(time*3.),cos(time*3.));
  for(int i=0;i<2;i++){
    float lado=float(i)*2.-1.;
    float2 q=float2(v.x-.32*lado,(v.y-.82)*3.1);
    float len=length(q);
    float a=dot(q,float2(rot.x,lado*rot.y))/max(len,.00001);
    h+=brilho(len-raio,.06)*(.53+.45*a);
  }
  return luz(h,h*.32);
}`;function jl(o,t,e,a){const r=e.x-t.x,i=e.y-t.y,s=Math.hypot(r,i)/a,n=Math.max(.2,(t.r||a*.5)/a),f=o==="Retorno",l=o==="Fissura no Ar",c=s>0,u=(q,v,z)=>Math.min(1,Math.max(0,(q-v)/(z-v)));function p(q){if(!c)return 0;if(l){const v=u(q,.24,.55)**2,z=Math.max(0,Math.min(.5*(1-v),(.12*s-.55)/s));return Math.max(0,v-.21/s+z*u(q,.47,.51))}if(f){const v=u(q,.16,.79);return Math.min(1,1-v*v*(3-2*v)+.62/s)}return u(q,.23,.61)}const m=a*(o==="Passos Leves"?1.55*n:f?Math.max(1.49,.16*s+.13):l?Math.max(1.54,.12*s+.97):Math.max(1.48,.08*s+.34)),h=q=>({x:t.x+r*q-m,y:t.y+i*q-m}),d=(q,v)=>({x:(q.x-v.x)/a,y:(q.y-v.y)/a}),x=h(p(0)),M={prog:0,budget:10,unidade:a,inicio:d(t,x),destino:d(e,x),raioToken:n};function y(q,v){const z=h(p(v));q.position=z,q.uniforms.find(w=>w.name==="inicio").value=d(t,z),q.uniforms.find(w=>w.name==="destino").value=d(e,z)}return{position:x,uni:M,lado:2*m,mover:c?y:void 0}}const Ht="Lufada de Vento",Tl=`
uniform float time;
uniform float2 size;
uniform float2 eixo;
uniform float2 deslocamento;
half4 main(float2 coord){
  float2 p=coord/size+deslocamento;
  float x=dot(p,eixo),y=dot(p,float2(-eixo.y,eixo.x));
  // Véus largos com duas bordas de luz. A onda e os reflexos atravessam
  // as casas no mesmo sentido, sem partículas isoladas nas pontas.
  float u=x-time*1.72;
  float fase=2.85*u+.75*y;
  float onda=sin(fase)+.41*sin(4.3*u-1.8*y);
  float faixa=1.62*y+.205*onda+.075*sin(1.8*u+3.*y);
  float k=floor(faixa);
  float v=fract(faixa)-.5;
  float pulso=.5+.5*cos(2.18*u+2.41*k);
  float w=.064+.116*pulso;
  float dist=abs(v)-w;
  float veu=1.-smoothstep(-w,.06,dist);
  float crista=1.-smoothstep(.002,.035,abs(v-w));
  float linha=1.-smoothstep(.002,.022,abs(v+w*.91));
  float reflexo=1.-smoothstep(.003,.02,abs(v-w-.062));
  float brilho=(.20+.80*pulso)*(.52*crista+.29*linha+.22*reflexo);
  float nevoa=(.09+.15*pulso)*veu;
  float3 cor=float3(.39,.83,.95)*nevoa+float3(.84,.99,1.)*brilho;
  return half4(half3(cor),half(nevoa+brilho));
}`;function Ol(o,t,e,a,r){const i=r.ang*Math.PI/180,s={x:Math.cos(i),y:Math.sin(i)},[n,f]=r.o;for(const[l,c]of e)o.push({id:t+":vento:"+l+","+c,tipo:"aura",sksl:Ht,x:l*a,y:c*a,w:a,camada:"DRAWING",z:.25,uni:[{name:"eixo",value:s},{name:"deslocamento",value:{x:l-n,y:c-f}}]})}const Za="Lâmina de Fogo",Vs=ka+`
float semente(float x){return fract(31.73*fract(x*.351+.7)*fract(x*.612+.57));}
half4 forja(float h,float op){
  float a=smoothstep(.01,.39,h)*sat(op);
  float3 c=mix(float3(.74,.035,.009),float3(1.,.31,.015),smoothstep(.18,.7,h));
  c=mix(c,float3(1.,.84,.14),smoothstep(.6,1.,h));
  c=mix(c,float3(1.,.985,.83),smoothstep(1.,1.38,h));
  return half4(half3(c*a),half(a));
}
`,Fs=Vs+`
uniform float prog;
uniform float budget;
uniform float passo;
uniform float alcance;
uniform float corpo;
uniform float2 origem;
uniform float2 eixo;
// Estilhaços de brasa em faixas. Custo constante mesmo nas áreas maiores.
float brasas(float a,float r,float u,float n){
  // O centro varia entre .51 e .906 e a borda mede 1.6/22.
  // Fora dessa faixa a contribuição já seria zero.
  if(u<=0.||r<.43||r>.99)return 0.;
  float k=floor(a*n),h=semente(k);
  float v=fase(u,.17*h,.76+.24*h);
  float x=fract(a*n)-.5+.25*sin(6.*v+7.*h);
  float y=r-(.51+.32*h+.19*v-.12*v*v);
  float d=abs(x)*5.8+abs(y)*22.;
  return sino(v)*(1.-smoothstep(.42,1.6,d));
}
half4 main(float2 coord){
  float t=prog;
  float2 p=coord/passo-origem;
  float2 casa=floor(coord/passo)+.5-origem;
  float2 k=floor(abs(casa)+.75);
`,Pl=Fs+`
  k=max(abs(casa)-corpo+.5,float2(0.));
  if(max(k.x,k.y)+floor(min(k.x,k.y)*.5)>alcance)return half4(0.);
  float r=length(p);
  float f=(r-corpo)/alcance;
  float op=smoothstep(.68,.97,r/corpo)*(1.-smoothstep(.9,1.,f));
  half4 resultado=half4(0.);
  if(op>0.){
    float a=atan(p.y,p.x+.00001);
    float u=sai(fase(t,.16,.64));
    float v=fase(t,.41,1.);
    float fogo=sin(12.*a+2.*sin(5.*a-9.*t)+f*4.-13.*t);
    float gume=u*(.79+.128*fogo+.063*cos(23.*a-12.*t));
    float anel=brilho((r-corpo)/corpo,.065)*sino(fase(t,0.,.32));
    float pulso=brilho(f-gume,.076)*sino(fase(t,.14,.75));
    float labareda=smoothstep(-.09,.12,f-v*.89)*(1.-smoothstep(gume-.15,gume+.02,f));
    float h=anel*1.47+pulso*.92+labareda*(.78+.17*fogo+.28*cos(f*11.-t*17.))*sino(fase(t,.14,.84));
    if(t>.41){
      float2 q=p+float2(0.,v*v*alcance*.28);
      float dist=(length(q)-corpo)/alcance;
      if(dist>=.43&&dist<=.99)
        h+=1.42*brasas(atan(q.y,q.x+.00001)/6.2831853+.5,dist,v,budget>4.?42.:20.);
    }
    resultado=forja(h,op);
  }
  return resultado;
}`,Gs=Fs+`
  if(dot(casa,eixo)<.707106*length(casa)||max(k.x,k.y)+floor(min(k.x,k.y)*.5)>alcance)return half4(0.);
  float2 z=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)))/alcance;
  // Nos eixos da grade, a primeira casa tem só meia casa de cada
  // lado da palma. Abrir o leque depois dela para evitar pontas cortadas.
  if(abs(eixo.x*eixo.y)<.01){
    float abertura=alcance<=3.?1.55:1.14;
    if(alcance>1.)abertura+=.79*(1.-smoothstep(.94,1.42,z.x*alcance));
    z.y*=abertura;
  }
  float r=length(z);
  // borda já vale zero a partir de r=1 ou |a|=1.
  if(z.x<0.||r>=1.||abs(z.y)>z.x+.001)return half4(0.);
  float a=atan(z.y,z.x+.00001)*1.27323954;
  float borda=(1.-smoothstep(.86,1.,abs(a)))*(1.-smoothstep(.88,1.,r));
`,Sl=Gs+`
  half4 resultado=half4(0.);
  if(borda>0.){
    float u=sai(fase(t,.14,.46));
    float v=fase(t,.32,1.);
    float carga=sino(fase(t,0.,.29));
    float h=carga*(brilho(r,.14)*1.9+.67*fio(z.y,.024)*fio(z.x,.48));
    float raioFogo=.84+.081*sin(17.*a+4.*r)+.046*cos(31.*a-9.*t);
    float d=r-u*raioFogo;
    float f=1.-smoothstep(-.13,.01,d);
    float leque=f*smoothstep(-.13,.03,r-v*1.54)*sino(fase(t,.14,.71));
    h+=leque*(1.02-.53*r+.28*sin(22.*a+3.*r-6.*t))+.94*brilho(d,.048)*sino(fase(t,.14,.62));
    h+=1.55*brasas(.5*a+.5,r,v,budget>4.?19.:10.);
    resultado=forja(h,borda);
  }
  return resultado;
}`;function Lr(o){const t=(e,a)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(o-e)/(a-e))));return{x:t(0,.42),y:t(.21,.91),z:t(.21,.77)}}const qt="uniform float3 envelopes;"+Gs+`
  half4 resultado=half4(0.);
  if(borda>0.){
    float u=sai(fase(t,.21,.84)),v=fase(t,.48,1.);
    float carga=envelopes.x;
    float h=brilho(r,.107)*2.*carga+brilho(r-.19*carga,.017)*carga;
    float curva=a+.106*sin(10.*r-14.*t+a*3.)+.088*sin(16.*r-16.*t-a*5.)*r;
    float pulso=cos(14.*curva+1.7*sin(5.*curva-8.*t));
    float ponta=u*(.81+.135*pulso+.066*cos(28.*curva+6.*t));
    float fluxo=smoothstep(-.22,.12,r-v*1.29)*envelopes.y;
    float faixa=(1.-smoothstep(ponta-.13,ponta+.015,r));
    float interno=sai(fase(t,.29,.79))*(.68+.18*sin(18.*curva+5.*r-13.*t));
    h+=fluxo*(faixa*(.76+.22*pulso-.36*r)+.71*(1.-smoothstep(interno-.19,interno,r)));
    h+=.71*brilho(ponta-r,.024)*envelopes.z;
    h+=1.36*brasas(.5*a+.5,r,v,budget>4.?29.:13.);
    resultado=forja(h,borda);
  }
  return resultado;
}`,Bs=Vs+`
half4 espada(float2 p,float t,float nivel){
  float y=dot(p,float2(.38,-.925))+.53;
  float x=dot(p,float2(.925,.38));
  if(abs(x)>.49||y<-.4||y>1.52||nivel<=0.)return half4(0.);
  float vivo=1.-smoothstep(nivel*2.-.58,nivel*2.-.38,y);
  float fioMetal=max(abs(x)-.066,abs(x)+.34*(y-1.09));
  float a=1.-smoothstep(-.009,.012,max(fioMetal,-y));
  float cabo=max(abs(x)-.043,abs(y+.19)-.16);
  float guarda=max(abs(x)-.221,abs(y-.84*x*x)-.035);
  float ouro=1.-smoothstep(-.006,.014,min(guarda,cabo));
  float d=x-.053*sin(10.*y-6.*t)-.04*sin(21.*y-9.*t);
  float v=sin(13.*y-7.*t+6.*x);
  float base=smoothstep(-.04,.12,y)*(1.-smoothstep(.85,1.48,y));
  float ponta=1.-smoothstep(1.08,1.48,y);
  float fogo=base*(1.-smoothstep(.04,.238+.062*v,abs(d)));
  float h=.45*brilho(x,.21)*ponta+fogo*(.97+.16*v)+.72*brilho(abs(x)-.068,.021)*a;
  float u=fract(.64*t);
  float brasa=abs(x-.24+.069*sin(7.*u))*33.+abs(y-.27-u)*12.;
  h+=1.42*sino(u)*(1.-smoothstep(.44,1.2,brasa));
  half4 cor=forja(h,vivo*smoothstep(-.4,-.1,y)*(1.-smoothstep(.28,.49,abs(x))));
  float3 liga=mix(float3(1.,.51,.12),float3(1.,1.,.86),smoothstep(-.012,.012,x));
  liga=mix(liga,float3(1.,.68,.21),ouro);
  float op=max(a,ouro)*vivo;
  return mix(cor,half4(half3(liga),1.),half(op));
}`,Nl={[Za]:Bs+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){return espada((coord/size-.5)*2.16,time,1.);}
`},Cl=Bs+`
uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;
half4 main(float2 coord){
  float s=fim>.5?1.-prog:prog;
  return espada((coord/lado-.5)*2.16,prog, smoothstep(0.,1.,s));
}`,Ze={"Estouro Flamejante":[1350,Pl],"Explosão Ígnea":[1120,Sl],[Za]:[880,Cl],"Mãos Flamejantes":[1620,qt]};function Ws(o,t){const e=o.r||t/2,a=2.16*e;return{lado:a,tok:o.id,position:{x:o.x+1.04*e-a/2,y:o.y-.06*e-a/2}}}function Rl(o,t,e,a){if(!e?.id)return;const{lado:r,tok:i,position:s}=Ws(e,a);o.push({id:t+":fogo",tok:i,tipo:"aura",sksl:Za,uni:[],w:r,...s,z:1})}function $l(o,t,e,a,r){const[i,s]=Ze[o.n];if(o.n===Za){if(!t?.id)return[];const y=Ws(t,e),q=!!o.encerrarFogo;return[{...y,shader:s,ms:q?610:i,uni:{lado:y.lado,fim:Number(q)}}]}if(!r||!a.length||o.encerrarFogo)return[];const n=a.map(y=>y[0]),f=a.map(y=>y[1]),l=Math.min(...n),c=Math.min(...f),u=e*Math.max(Math.max(...n)-l+1,Math.max(...f)-c+1),p=r.blk?r.blk.n/2:0,[m,h]=r.o||[r.blk.x+p,r.blk.y+p],d=(r.ang||0)*Math.PI/180,x={passo:e,alcance:r.R,corpo:p,origem:{x:m-l,y:h-c},eixo:{x:Math.cos(d),y:Math.sin(d)}};s===qt&&(x.envelopes=Lr(0));const M=s===qt?(y,q)=>{y.uniforms.find(v=>v.name==="envelopes").value=Lr(q)}:void 0;return[{lado:u,position:{x:l*e,y:c*e},shader:s,ms:i,reserva:s===qt,uni:x,mover:M}]}const Ll={escudo:0,forca:1,fraco:2,invoca:3,transf:4,cura:5},Dl={Ar:["0.16,0.72,0.73","0.87,1.0,0.99",`
    float giro=a-1.9*t+1.3*u;
    float vento=sin(giro*3.0);
    float fio=linha(u-.46-.20*vento,.032)+.55*linha(u-.59-.20*vento,.018);
    materia=fio*smoothstep(-.65,.55,cos(3.0*giro))+.18*onda(giro*6.0);
    grao=linha(q.y-.6*q.x*q.x,.045)*lente(q.x,.43);
  `],Água:["0.025,0.29,0.91","0.48,0.97,1.0",`
    float mar=.43+.13*sin(5.*a-2.6*t)+.08*sin(9.*a+1.8*t);
    materia=linha(u-mar,.065)+.38*linha(u-mar+.12,.034)+.22*lente(u-mar+.1,.24);
    float bolha=length(q*float2(1.,.86));
    grao=linha(bolha-.135,.035)+.8*lente(length(q+float2(.065,.07)),.05);
  `],Terra:["0.52,0.25,0.08","1.0,0.79,0.32",`
    float setor=floor(s*14.);
    float x=fract(s*14.)-.5;
    float placa=.31+.18*hash(setor)+.16*max(0.,sin(t*2.+setor));
    float veio=abs(x+.06*sin(19.*u+setor)+.07*sin(6.*u));
    materia=(.38*lente(u-placa,.2)+linha(u-placa-.10,.04))*lente(x,.47)
      +.8*linha(veio,.027)*lente(u-placa,.27);
    float2 pedra=abs(rodar(q,1.1*t+semente*6.));
    grao=(1.-smoothstep(.13,.16,max(pedra.x+.32*pedra.y, .9*pedra.y+.1*pedra.x)))*(.55+2.*pedra.x);
  `],Fogo:["0.97,0.12,0.008","1.0,0.87,0.23",`
    float chama=.4+.17*sin(11.*a+4.*t+3.*u)+.10*sin(19.*a-5.*t+u*4.)+.065*cos(29.*a+7.*t);
    materia=.85*lente(u-.18,chama+.13)+.58*linha(u-chama,.10);
    float2 brasa=q+float2(.04*sin(9.*t+4.*q.y),0.);
    grao=lente(length(brasa*float2(1.6,.49)),.14);
  `],Eletricidade:["0.38,0.15,1.0","0.78,0.93,1.0",`
    float disparo=floor(t*8.);
    float ruido=hash(floor(24.*s)+disparo*41.);
    float arco=.46+.17*tri(s*13.+disparo*.21)+.085*tri(s*39.-disparo*.3)+.11*(ruido-.5);
    materia=linha(u-arco,.048)+.6*linha(u-arco+.15*tri(9.*s),.025)+.28*lente(u-arco,.19);
    grao=linha(q.x-.12*tri(q.y*3.+disparo),.047)*lente(q.y,.30);
  `],Trevas:["0.27,0.023,0.47","0.78,0.32,1.0",`
    float v=a+1.3*t+3.6*u*u;
    float sombra=.5+.5*sin(4.*v+sin(7.*a-2.*t));
    materia=.84*sombra*sombra*lente(u-.43,.48)+.45*linha(u-.24-.1*sin(v*5.),.034);
    float eclipse=length(q);
    grao=lente(eclipse,.23)*smoothstep(.105,.15,length(q-float2(.075,-.06)));
  `],Luz:["1.0,0.58,0.05","1.0,1.0,0.89",`
    float raios=pow(onda(12.*a-.86*t),9.);
    materia=.8*linha(u-.31,.032)+raios*lente(u-.46,.53)+.28*lente(u-.23,.23);
    grao=estrela(q,.35);
  `],Criação:["0.93,0.15,0.46","1.,.84,.98",`
    float florescer=.5+.5*sin(1.8*t);
    float petala=pow(onda(7.*a+.74*t),.65);
    float borda=.22+petala*(.27+.3*florescer);
    materia=linha(u-borda,.05)+.4*lente(u-.68*borda,.22)+.58*linha(u-.68+.12*cos(7.*a-.74*t),.03);
    float2 folha=rodar(q,a+.7*t);
    grao=lente(abs(folha.y)+2.6*folha.x*folha.x,.21)*(.5+.5*linha(folha.x,.025));
  `]};function Vl([o,t,e],a){return`
uniform float time;
uniform float2 size;
uniform float tipo;
uniform float fase;
uniform float densidade;
float lente(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float linha(float x,float w){return 1.-smoothstep(w*.42,w,abs(x));}
float onda(float x){return .5+.5*cos(x);}
float tri(float x){return 1.-4.*abs(fract(x)-.5);}
float hash(float x){return fract(sin(x*74.7+5.5)*415.03);}
float2 rodar(float2 p,float a){return float2(p.x*cos(a)-p.y*sin(a),p.y*cos(a)+p.x*sin(a));}
float estrela(float2 q,float w){
  return lente(q.x,w)*linha(q.y,.048)+lente(q.y,w)*linha(q.x,.048)+.5*lente(length(q),.19);
}
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  float r=length(p);
  if(r<.56||r>.995)return half4(0.);
  float t=time+fase;
  float a=atan(p.y,p.x);
  float s=a/6.2831853+.5;
  float u=(r-.62)/.33;
  float pulso=fract(.63*t);
  float trilha=.50;
  float forma=0.;
  float giroBase=${{Ar:-1.55,Água:-.47,Terra:.08,Fogo:.24,Eletricidade:1.16,Trevas:1.45,Luz:-.22,Criação:-.36}[a].toFixed(2)}*t;
  if(tipo<.5){
    float d=(fract(10.*s+.1*t)-.5);
    float painel=max(abs(d)*.87,abs(u-.43)+.40*abs(d));
    forma=linha(painel-.36,.045)*(.44+.56*onda(3.*a-2.*t));
    trilha=.42+.13*cos(10.*a+.63*t);
  }else if(tipo<2.5){
    float dir=tipo<1.5?1.:-1.;
    float h=fract(2.*pulso-2.*s);
    float v=dir*(u-.5)+.5;
    float crista=abs(fract(8.*s)-.5);
    float ponta=v-(.58+.24*h)+.82*crista;
    forma=(linha(ponta,.082)+.62*linha(ponta+.20,.059))*linha(crista,.40)*(.5+.5*sin(3.14159*h));
    trilha=dir*(pulso-.5)*.75+.5;
    giroBase+=dir*.47*t;
  }else if(tipo<3.5){
    float d=abs(fract(12.*s-.11*t)-.5);
    forma=.75*(linha(u-.17,.027)+linha(u-.75,.026))+
       linha(d+abs(u-.46)-.22,.045)+linha(d,.032)*linha(u-.46,.15);
    trilha=.46;giroBase-=.6*t;
  }else if(tipo<4.5){
    float corte=fract(5.*s+.37*t-.25*u);
    forma=linha(u-.13-.75*corte,.085)*smoothstep(.0,.26,corte);
    trilha=.50+.33*sin(5.*a+2.32*t);giroBase+=1.23*t;
  }else{
    float ondaCura=abs(.5-pulso)*.78;
    forma=linha(abs(u-.43)-ondaCura,.055)*(.35+.65*onda(2.*a+2.*t));
    trilha=.44+.26*cos(3.*a-t);giroBase+=.4*sin(1.6*t);
  }
  float setores=densidade;
  float cel=fract(s+giroBase/6.2831853)*setores;
  float semente=hash(floor(cel));
  float vida=fract(t*(.47+.29*semente)+semente*9.);
  float via=trilha+.32*(vida-.5);
  float2 q=float2(fract(cel)-.5,u-via);
  float materia=0.,grao=0.;
  ${e}
  if(tipo>4.5)grao+=.75*estrela(q,.25);
  float brilho=.68*materia+.88*forma+grao*sin(3.14159*vida);
  float alpha=clamp(brilho,0.,.98)*smoothstep(.56,.645,r)*(1.-smoothstep(.925,.995,r));
  float3 rgb=mix(float3(${o}),float3(${t}),smoothstep(.24,1.22,brilho));
  return half4(half3(rgb*alpha),half(alpha));
}`}const Fl=`
uniform float time;
uniform float2 size;
uniform float sentido;
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  // Três divisas abertas, sem haste, com a ponta no sentido do efeito.
  p.y=p.y*sentido+.09*sin(4.6*time);
  float v=p.y-.65*abs(p.x);
  float faixa=min(abs(v+.68),min(abs(v+.23),abs(v-.22)));
  float d=max(abs(p.x)-.68,faixa-.115);
  float3 cor=sentido>0.?float3(.18,.98,.43):float3(1.,.17,.15);
  float3 tinta=mix(cor,float3(1.,.99,.76),.50*smoothstep(-.1,.7,-p.y));
  float op=1.-smoothstep(.048,.112,d);
  float3 rgb=mix(tinta,float3(.075,.016,.035),smoothstep(-.044,.037,d));
  return half4(half3(rgb*op),half(op));
}`,Gl=`
uniform float time;
uniform float2 size;
uniform float cura;
uniform float barreira;
uniform float3 reflexo;
float faixa(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
float cruz(float2 p){
  p=abs(p);
  return max(max(p.x,p.y)-.143,min(p.x,p.y)-.042);
}
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  float r=length(p);
  if(r>1.)return half4(0.);
  float a=0.;
  float3 cor=float3(0.);
  if(barreira>.5){
    float t=fract(time*.43);
    float onda=faixa(p.x+.44*p.y+1.55-3.1*t,.29);
    float brilho=.5+.5*cos(time*3.3);
    float2 escala=float2(1.73205,1.);
    float2 q=p*(2.25+.63*r*r);
    float2 h=(fract(q/escala)-.5)*escala;
    float2 j=(fract(q/escala+.5)-.5)*escala;
    float2 cel=abs(dot(h,h)<dot(j,j)?h:j);
    float borda=max(cel.y,dot(cel,float2(.866025,.5)));
    float vidro=faixa(borda-.50,.048)*(.11+.27*r+.35*onda);
    float aro=faixa(r-.925,.062);
    float luz=.24*onda+.32*vidro+.65*aro;
    a=min(.93,vidro+.17*onda+.085*r*r+aro*(.43+.37*brilho));
    cor=mix(reflexo,float3(1.),min(1.,luz))*a;
  }
  if(cura>.5){
    for(int i=0;i<4;i++){
      float n=float(i);
      float f=fract(time*.54+n*.25);
      float lado=(i==0||i==2)?-1.:1.;
      float2 centro=float2(lado*(.48+.13*sin(5.*f+n*2.)),.85-1.56*f);
      float d=cruz((p-centro)/(.83+.24*sin(3.14159*f)));
      float tinta=1.-smoothstep(-.008,.012,d);
      float alfa=(1.-smoothstep(.014,.04,d))*smoothstep(0.,.14,f)*(1.-smoothstep(.73,1.,f));
      float3 verde=mix(float3(.014,.14,.07),float3(.2,1.,.38),tinta);
      cor=mix(cor,verde,alfa);
      a=mix(a,1.,alfa);
    }
  }
  return half4(half3(cor),half(a)) * half(1.-smoothstep(.965,1.,r));
}`,Bl={seta:Fl,interior:Gl,...Object.fromEntries(Object.entries(Dl).map(([o,t])=>[o,Vl(t,o)]))};function Hs(o,t,e,a,r){const i=(n,f,l,c,u,p,m)=>o.push({tipo:"aura",tok:t.id,id:t.id+":mod:"+n,x:a.cx+f-c/2,y:a.cy+l-c/2,w:c,sksl:u,uni:p,z:m}),s=a.r;if(r.efxv!==!1&&e.elementais.forEach(({id:n,el:f,k:l},c)=>{i(n+":"+f,0,0,s*(3.12+.17*(c%3)),f,[{name:"tipo",value:Ll[l]},{name:"fase",value:c*1.31},{name:"densidade",value:r.qual==="desempenho"?8:14}],.58)}),r.efxv!==!1&&(e.curaVisual||e.barreiraVisual)){const[n,f,l]=Xe(Ao(e.barreiraVisual||"Neutro")[1]);i("superficie",0,0,2*s,"interior",[{name:"cura",value:Number(e.curaVisual)},{name:"barreira",value:+!!e.barreiraVisual},{name:"reflexo",value:{x:n,y:f,z:l}}],.85)}e.positivo&&i("sobe",-.55*s,-.46*s,.45*s,"seta",[{name:"sentido",value:1}],8),e.negativo&&i("desce",.55*s,-.46*s,.45*s,"seta",[{name:"sentido",value:-1}],8)}const Ut=ka+`
half4 tinta(float3 pigmento,float dens,float luz){
  float a=sat(dens+luz);
  float3 c=pigmento*dens+mix(pigmento,float3(1.),.81)*luz;
  return half4(half3(clamp(c,0.,a)),half(a));
}
float gota(float2 q,float tam){
  q/=tam;
  q.x*=1.35;
  return 1.-smoothstep(.81,1.,length(q)+max(-q.y,0.)*abs(q.x)*1.6);
}
float cristal(float2 p,float l,float w){
  float a=abs(p.x)/l+abs(p.y)/w;
  return (1.-smoothstep(.88,1.,a))*(.42+.33*step(0.,p.y)+.25*step(0.,p.x));
}
`,Wl=Ut+`
uniform float prog;
uniform float budget;
uniform float lado;
uniform float escala;
uniform float2 eixo;
uniform float acerto;
half4 main(float2 coord){
  float t=prog;
  float2 p=(coord-.5*lado)/escala;
  float2 z=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)));
  float h=0.,c=0.;
`,vo="float3(.91,.019,.106)",Mt="float3(.10,.71,.97)",ao=(o,t,e)=>[o,Wl+e+"return tinta("+t+",h,c);}"],Hl={"Absorção Sanguínea":ao(1480,vo,`
  float f=sino(fase(t,0.,.76)),costura=fase(t,.66,1.);
  if(t<.76){
    for(int i=0;i<3;i++){
      float j=float(i)-1.;
      float y=z.y-j*.28*f-.16*sin(z.x*4.+j+t*15.)*f;
      float r=rastro(z.x,.19,.5+1.53*f);
      h+=f*(brilho(y,.098)*r+gota(float2(z.x-.1,y),.13));
      c+=f*brilho(y,.023)*r;
    }
  }
  if(costura>0.){
    float2 q=float2(p.x+.29,p.y+.25*p.x);
    float a=1.-costura;
    float linha=brilho(abs(q.x)-.18*a,.058)*fio(q.y,.96);
    float pontos=fio(sin(q.y*18.),.4)*fio(q.x,.34)*fio(q.y,.85);
    h+=sino(costura)*(linha+pontos);c+=sino(costura)*pontos;
  }
 `),"Bênção de Aqua":ao(1640,Mt,`
  float v=fase(t,.37,.92);
  for(int i=0;i<6;i++){
    float j=float(i),u=fase(t,.027*j,.56+.032*j);
    float a=j*2.4+u*.87;
    float2 q=p-float2(cos(a),sin(a))*(1.64-1.38*sai(u));
    h+=gota(q,.142)*sino(u);
    c+=gota(q+.034,.068)*sino(u);
  }
  float y=p.y+1.1-2.2*v+.16*sin(p.x*4.+t*10.);
  h+=brilho(y,.23)*fio(p.x,1.05)*sino(v);
  c+=brilho(y,.045)*fio(p.x,.97)*sino(v);
  c+=onda(p,.85*(1.-fase(t,.64,1.)),.051)*sino(fase(t,.64,1.));
 `),"Cacos de Gelo":ao(1390,Mt,`
  float u=fase(t,.22,.64),f=smoothstep(.0,.23,t)*(1.-smoothstep(.61,.73,t));
  for(int i=0;i<5;i++){
    float j=float(i)-2.;
    float2 q=z-float2(-.135*abs(j),j*.41*(1.-u)*(.55+.75*sino(u)));
    q.y+=j*.17*q.x;
    float g=cristal(q,.47,.118);
    h+=f*(g+.37*brilho(q.y,.068)*rastro(q.x,0.,1.22)*sino(u));
    c+=f*(g*g+.4*fio(q.y,.018)*fio(q.x,.42));
  }
  if(acerto>.5&&t>.62){
    float v=fase(t,.62,1.);
    float2 r=p;
    for(int i=0;i<6;i++){
      float2 q=r-float2(.67*sai(v),0.);
      h+=sino(v)*(gota(q,.29)*(1.-v)+cristal(q,.32,.14)*v);
      c+=sino(v)*smoothstep(.28,.55,v)*cristal(q,.39,.09);
      r=float2(.5*r.x-.866*r.y,.866*r.x+.5*r.y);
    }
  }
 `),"Deteriorar Ferimento":ao(1300,vo,`
  if(acerto<.5)return tinta(float3(.91,.019,.106),gota(p-float2(.448,-.746),.19)*sino(t),0.);
  float u=fase(t,0.,.61),v=fase(t,.52,1.);
  float a=-1.03+6.283*u*u;
  float2 q=p-float2(cos(a),sin(a))*.87;
  h+=gota(q,.185)*(1.-v);
  c+=gota(q+.045,.062)*(1.-v);
  if(v>0.){
    float2 r=p;
    for(int i=0;i<8;i++){
      float x=(.94-r.x)/(.1+.82*sai(v));
      float esp=smoothstep(0.,.1,x)*(1.-smoothstep(.9,1.,x))*fio(r.y,.017+.198*(1.-sat(x)));
      h+=esp*sino(v);c+=esp*fio(r.y,.051)*sino(v);
      r=.707107*float2(r.x-r.y,r.x+r.y);
    }
    h+=onda(p,.92,.046)*sino(v);
  }
 `),"Flecha de Sangue":ao(1210,vo,`
  float f=smoothstep(0.,.29,t)*(1.-smoothstep(.63,.73,t));
  float u=fase(t,.61,1.);
  for(int i=0;i<5;i++){
    float a=float(i)*2.4;
    float2 q=z-float2(cos(a),sin(a))*(.86*(1.-sai(fase(t,0.,.33)))+sai(u));
    h+=gota(q,.144)*(sino(fase(t,0.,.33))+sino(u));
  }
  float y=abs(z.y);
  float ponta=fio(z.x+y*1.42-.62,.19)*fio(y,.45);
  float penas=fio(z.x+.68+y*.84,.092)*fio(y,.23);
  h+=f*penas;
  h+=f*(ponta+brilho(y,.082)*rastro(z.x,.28,1.4));
  c+=f*(.53*ponta+brilho(y,.023)*rastro(z.x,.41,1.07));
 `),"Flecha Gélida":ao(1440,Mt,`
  float f=smoothstep(0.,.22,t)*(1.-smoothstep(.58,.67,t));
  float x=z.x+.64*(1.-fase(t,0.,.24));
  h+=f*(brilho(z.y,.085)*rastro(x,.31,2.)+cristal(float2(x-.24,z.y),.39,.153));
  c+=f*(fio(z.y,.031)*rastro(x,.49,1.74)+cristal(float2(x-.34,z.y),.28,.064));
  if(acerto>.5&&t>.59){
    float u=fase(t,.59,1.);
    float r=max(abs(p.x),abs(p.y));
    h+=particulas(p,u,budget)+.43*sino(u)*fio(r,3.);
    float frente=2.76*sai(u);
    float2 floco=p-2.*clamp(floor(.5*p+.5),-1.,1.);
    float2 g=abs(floco);
    float pontas=min(g.x,abs(.5*g.x-.866*g.y));
    float janela=sino(fase(u,.18,1.))*fio(length(g),.67);
    c+=janela*fio(pontas,.068)+.31*sino(u)*brilho(r-frente,.058);
    h+=janela*.67*brilho(pontas,.13)+.68*sino(u)*brilho(r-frente,.18);
  }
 `),"Sede Carmesim":ao(1290,vo,`
  float u=t<.51?fase(t,0.,.51):fase(t,.51,1.);
  float r=t<.51?.73:.82*(1.-u*u);
  float2 q=p*float2(1.,1.25);
  float m=sino(u);
  float lua=(1.-smoothstep(r,r+.07,length(q)))*
    smoothstep(.91*r,r+.04,length(q-float2(.36*m,.08*m)));
  h+=m*(1.75*lua+onda(q,r,.085)*(.48-.43*p.x));
  c+=m*(.39*lua+brilho(length(p),.26)*sino(fase(u,.28,.84)));
 `)},ar={"Chão Escorregadio":`
  float r=max(abs(p.x),abs(p.y));
  float x=p.x+.47*p.y;
  float veio=abs(abs(p.x+.055*sin(p.y*11.))-.64*abs(p.y));
  float faixa=fract(.5*x-.24*tempo)*2.-1.;
  h+=mascara*(.19+.14*fio(veio,.026)+.17*fio(faixa,.26));
  c+=mascara*(.27*fio(faixa,.052)+.4*brilho(1.-r,.021));
  c+=frente*brilho(r-progresso,.042);
 `,"Estouro Gélido":`
  float r=max(abs(p.x),abs(p.y));
  float j=floor(5.*p.x);
  float2 q=float2(fract(5.*p.x)-.5,p.y);
  float a=.22+.54*fract(abs(j*3.531));
  float y=q.y+.69*a+.26*sin(j*18.)-.67*(1.-progresso);
  float faceta=1.-smoothstep(.79,1.,abs(q.x)*2.6+abs(y-.55)/a);
  float reflexo=.5+.5*cos(tempo*2.+j*7.);
  float cubo=brilho(r-.97,.022)+.59*brilho(max(abs(p.x),abs(p.y+.18))-.74,.022);
  h+=mascara*(.14+.37*cubo+faceta*.41);
  c+=mascara*(.35*cubo+faceta*reflexo*.48*step(.0,q.x));
  c+=frente*brilho(length(p),.31);
 `,"Nuvem de Neblina":`
  float r=length(p);
  float2 q=p+float2(.08*sin(tempo+p.y*6.),.09*cos(.84*tempo+p.x*5.));
  float vol=.58+.13*sin(5.*q.x+tempo)+.16*cos(6.*q.y-tempo*.62);
  float celulas=sin(q.x*9.+tempo*.49)*cos(q.y*8.-tempo*.78);
  float nevoa=(1.-smoothstep(.57+.09*celulas,1.,r))*(.25+vol*.45+.084*celulas);
  float faixa=length(q-float2(.19*cos(tempo),.24*sin(.72*tempo)));
  c+=mascara*brilho(faixa-.51,.13)*.18;
  h+=mascara*nevoa*.52;
  c+=mascara*nevoa*.75;
  c+=frente*.45*brilho(length(q)-progresso*.8,.11);
 `,"Névoa Congelante":`
  float2 v=(coord-origem)/unidade;
  float2 casa=floor(v+fract(origem/unidade))+.5-fract(origem/unidade);
  float2 passos=floor(abs(casa)+.75);
  if(dot(casa,eixo)<length(casa)*.707105||max(passos.x,passos.y)+floor(min(passos.x,passos.y)*.5)>alc)return half4(0.);
  float x=dot(v,eixo)/alc;
  float y=dot(v,float2(-eixo.y,eixo.x))/alc;
  if(x<=0.||abs(y)>x+.02)return half4(0.);
  float fiapos=.14*sin(29.*y-2.*tempo+6.*x)+.11*sin(x*13.+tempo*2.+y*9.);
  float faixa=x+.067*sin(11.*y+2.*tempo)+.23*fiapos;
  float borda=1.-smoothstep(.71,1.06,abs(y)/(x+.02));
  float onda1=brilho(faixa-progresso,.12);
  float onda2=brilho(faixa-.71*progresso,.08);
  h+=borda*(.32*mascara+.56*onda1+.37*onda2)*(1.+fiapos);
  c+=borda*(.22+.17*sin(faixa*18.-tempo*3.))*mascara;
 `},Uo=o=>Object.hasOwn(ar,o),Ul=`
uniform float lado;
uniform float unidade;
uniform float alc;
uniform float2 origem;
uniform float2 eixo;
`;function Dr(o,t){const a=o==="Névoa Congelante"?"length(coord-origem)/(alc*unidade)":o==="Nuvem de Neblina"?"length(p)":"max(abs(p.x),abs(p.y))";return Ut+Ul+(t?"uniform float time;":"uniform float prog;uniform float budget;uniform float saindo;")+`
half4 main(float2 coord){
  float2 p=2.*coord/lado-1.;
  float h=0.,c=0.;
  float dist=${a};
  ${t?"float tempo=time; float progresso=1.; float frente=0.; float op=1.;":`
    float tempo=prog*2.9;
    float progresso=saindo>.5?1.-prog:sai(fase(prog,0.,.87));
    float frente=sino(prog);
    float op=saindo>.5?1.-prog:smoothstep(0.,.14,prog)*(1.-smoothstep(.66,1.,prog));`}
  float mascara=1.-smoothstep(progresso-.12,progresso+.03,dist);
  ${ar[o]}
  return tinta(float3(.17,.68,.96),h*op,c*op);
}`}const St={...Hl},st={};for(const o in ar)St[o]=[o==="Estouro Gélido"?1160:1450,Dr(o,!1)],st[o]=Dr(o,!0);st["Deteriorar Ferimento"]=Ut+`
uniform float2 size;
uniform float time;
half4 main(float2 coord){
  float2 q=(coord/size-.5)*2.;
  float pulso=.93+.07*sin(time*4.);
  return tinta(${vo},gota(q,.91*pulso),gota(q+.19,.27));
}`;const Us=o=>Ut+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float2 p=coord/size-.5;
  float a=time*1.3;
  float2 q=p-float2(cos(a),sin(a))*.39;
  return tinta(${o},gota(q,.067),gota(q+.01,.031));
}`;st.sangue=Us(vo);st.geada=Us(Mt);function Js(o,t,e,a){const r=t.map(p=>p[0]),i=t.map(p=>p[1]),s=Math.min(...r),n=Math.min(...i),f=Math.max(Math.max(...r)+1-s,Math.max(...i)+1-n)*a,l=(e.ang||0)*Math.PI/180,[c,u]=e.o||[s,n];return{position:{x:s*a,y:n*a},lado:f,uni:{lado:f,unidade:a,alc:e.R,origem:{x:(c-s)*a,y:(u-n)*a},eixo:{x:Math.cos(l),y:Math.sin(l)}}}}const ut=(o,t,e)=>Math.min(1,Math.max(0,(o-t)/(e-t)));function Jl(o,t,e,a,r,i,s){if(Uo(o.n)){if(!r.length)return;const q=Js(o,r,i,a);return q.uni.saindo=o.encerrarAgua?1:0,q}let n=t,f=e,l;const c=Math.max(a*.22,e.r||.5*a),u=o.n==="Flecha Gélida"&&o.acerto?(Math.max(1,Math.round(2*c/a))+2)*a/6:c;let p=u*1.86;switch(o.n){case"Absorção Sanguínea":n=e,f=t,l=q=>Kl(ut(q,.12,.66)),p=Math.max(p,u*2.18);break;case"Cacos de Gelo":l=q=>ut(q,.22,.64)**1.65;break;case"Flecha de Sangue":if(o.ferido&&!s)return;n=s||e,n.id===e.id&&(n={x:e.x,y:e.y-u*.15}),l=q=>ut(q,.32,.63)**2;break;case"Flecha Gélida":l=q=>ut(q,.23,.61)**2,p=u*(o.acerto?3:2.16);break;case"Sede Carmesim":n=e,f=t,l=q=>q<.51?0:1;break;default:n=e}const m=f.x-n.x,h=f.y-n.y,d=Math.hypot(m,h),x=d?{x:m/d,y:h/d}:{x:1,y:0},M=q=>({x:n.x+m*q-p,y:n.y+h*q-p}),y=p*2;return{position:M(0),lado:y,uni:{lado:y,escala:u,eixo:x,acerto:o.acerto||o.espinhos?1:0},mover:l&&d?(q,v)=>{q.position=M(l(v))}:void 0}}function Kl(o){return 1-(1-o)**3}const Oe=o=>Object.entries(o).map(([t,e])=>({name:t,value:e}));function _l(o,t,e,a,r,i,s){if(Uo(e.n)){if(!i.length)return;const{position:c,lado:u,uni:p}=Js(e,i,s,r);o.push({...c,id:t+":agua",tipo:"aura",sksl:e.n,uni:Oe(p),w:u,z:.2,camada:"DRAWING"});return}if(!a)return;const n=a.r||r/2,f=e.n==="Deteriorar Ferimento",l=f?.46*n:2.55*n;o.push({id:t+":agua",tok:a.id,tipo:"aura",w:l,z:4,uni:[],sksl:f?e.n:/Sang|Carmesim/.test(e.n)?"sangue":"geada",x:a.x-l/2+(f?.448*n:0),y:a.y-l/2-(f?.746*n:0)})}function Xl(){let o=new Map;return function(e){const a=new Map,r=[],i=[];let s;for(const n of e)for(const f of n.metadata?.[D]?.efx||[]){if(!f.id||!Uo(f.n)&&f.n!=="Deteriorar Ferimento")continue;const l=n.id+":"+f.id,c=o.get(l),u={e:f,id:n.id};if(a.set(l,u),Uo(f.n))continue;s??(s=new Map(e.map(y=>[y.id,y])));const p=s.get(f.alvos?.[0]),m=p?.metadata?.[D];if(!m)continue;const h=Number(m.pv),d=Number(m.pvt||0),x=Number(m.pvm);if(Object.assign(u,{alvo:p.id,pv:h,pvt:d,pvm:x}),!c||c.alvo!==p.id)continue;const M=x<c.pvm&&h===x&&c.pv>x;u.usada=c.usada,!c.usada&&(h<c.pv&&!M||d<c.pvt)&&(u.usada=!0,r.push({t:n,e:f,alvo:p}))}for(const[n,f]of o)if(Uo(f.e.n)&&!a.has(n)){const l=e.find(c=>c.id===f.id);l?.metadata?.[D]&&i.push({t:l,e:f.e})}return o=a,{disparos:r,fins:i}}}const Nt="Espírito da Sorte",Ct="Fado",Zo="Equinócio",Ks="Equinócio lunar",Yl=ka+`
float2 roda(float2 p,float a){
  float c=cos(a),s=sin(a);
  return float2(c*p.x-s*p.y,s*p.x+c*p.y);
}
float estrela(float2 p,float raio){
  float2 q=abs(p)/raio;
  return 1.-smoothstep(.84,1.,q.x+q.y+12.*q.x*q.y);
}
half4 aurora(float halo,float centro,float op,float noite){
  float3 cor=mix(float3(1.,.54,.08),float3(.35,.44,1.),noite);
  float3 ouro=mix(float3(1.,.94,.63),float3(.71,1.,1.),noite);
  float3 c=clamp(halo*cor+centro*ouro,0.,1.)*sat(op);
  return half4(half3(c),half(max(c.x,max(c.y,c.z))));
}
`,Ql={[Nt]:`
    // Da semente ao espírito alado. A figura pousa na altura do ombro.
    p.y+=.36*sino(abrir)+.043*sin(h*3.8);
    float2 q=float2(abs(p.x),p.y);
    float asas=abrir*(.81+.17*cos(13.*h));
    float2 v=roda(q-float2(.035,.035),.48+.31*sin(13.*h));
    float pena=length((v-float2(1.,-.05)*.28*asas)*float2(1.,2.8))-.27*asas;
    float cauda=length((q-float2(.18*asas,.1))*float2(1.,2.25))-.176*asas;
    float cabeca=length(p+float2(0.,.163))-.104*abrir;
    float tunica=abs(p.x)-.057-.26*p.y;
    float corpo=fio(tunica,.08)*fio(p.y-.068,.29);
    float arco=length((p+float2(0.,.343))*float2(1.,3.22))-.151;
    halo=abrir*(.57*brilho(pena,.033)+.51*brilho(cauda,.028)+.34*corpo);
    halo+=.62*brilho(length(p),.24);
    nucleo=1.52*brilho(length(p),.08)*(1.-abrir)+abrir*(.81*brilho(arco,.029)
      +.75*(1.-smoothstep(-.044,.03,cabeca))+.76*corpo+.38*fio(pena,.2));
    nucleo+=estrela(p-float2(.42*sin(2.*h),.31*cos(2.*h)),.087)*abrir;
  `,[Ct]:`
    // Um trevo de quatro folhas, recortado por nervuras de luz.
    float2 q=abs(roda(p,.098*sin(h*1.9)));
    float2 v=float2(max(q.x,q.y),min(q.x,q.y));
    float2 b=roda(v-float2(.45*abrir,.113*abrir),-.38);
    float petala=length(b*float2(.83,1.22))-.208*abrir;
    float veia=abs(v.y-.29*(v.x-.17*abrir));
    halo=brilho(petala,.067)+.17*fio(petala,.27)+.27*brilho(r,.26);
    nucleo=brilho(petala,.017)+.84*brilho(veia,.017)*fio(r-.43*abrir,.236*abrir+.01);
    nucleo+=estrela(p,.28)+.72*brilho(r-.79*abrir,.012)*fio(v.y,.12);
  `,[Zo]:`
    float a=atan(p.y,p.x+.00001)+.16*h;
    float ponta=abs(fract(1.9098593*a)-.5);
    float coroa=r-.41*abrir;
    float raios=fio(ponta,.19)*fio(coroa-.112,.29);
    halo=.92*brilho(coroa,.075)+.62*raios+.39*brilho(r,.37);
    nucleo=1.28*brilho(coroa,.024)+.84*brilho(coroa+.079,.012);
    nucleo+=fio(ponta,.03)*fio(coroa-.214,.28)+.9*estrela(roda(p,h*.42),.32);
    nucleo+=.83*brilho(r-.72*abrir,.016)*fio(ponta-.5,.12);
  `,[Ks]:`
    noite=1.;
    float2 q=roda(p,.39+1.9*(1.-abrir)+.11*sin(h*2.1));
    float d=r-.493*abrir;
    float sombra=length(q-float2(.245,-.11)*abrir)-.465*abrir;
    float lua=max(d,-sombra);
    halo=.68*brilho(lua,.067)+.33*brilho(r-.59*abrir,.016);
    nucleo=.85*brilho(lua,.019)+.62*(1.-smoothstep(-.09,.006,lua));
    nucleo+=estrela(q-float2(.22,-.206)*abrir,.153)*pulso;
    float2 satelite=roda(q,h*.64);
    nucleo+=estrela(abs(satelite)-float2(.52,.39)*abrir,.092);
  `,fioSorte:`
    // Uma fita horizontal e uma vertical, sem pintar o interior da área.
    float2 q=abs(p);
    float longo=max(q.x,q.y),lateral=min(q.x,q.y);
    float frente=smoothstep(longo,longo+.09,1.09*abrir);
    float linha=lateral-.009-.022*sin(9.*longo-3.*h);
    halo=.37*brilho(linha,.023)*frente;
    nucleo=(.42*brilho(linha,.004)+.83*estrela(float2(fract(3.*longo-.44*h)-.5,lateral),.061))*frente;
  `,sorteAlvo:`
    float2 q=roda(p,.21*sin(2.*h));
    halo=brilho(r,.29)+.34*brilho(r-.43,.04);
    nucleo=1.21*estrela(q,.79)*pulso+.51*estrela(roda(q,.7854),.46);
  `,luaAlvo:`
    noite=1.;
    float d=max(r-.49,.476-length(p-float2(.264,-.12)));
    halo=brilho(d,.106);
    nucleo=.92*fio(d,.134)+estrela(p-float2(.29,-.17),.24)*pulso;
  `},_s={},Eo={},Xs={};for(const[o,t]of Object.entries(Ql)){let e=function(a){return Yl+(a?`uniform float time;
uniform float2 size;`:`uniform float prog;
uniform float budget;
uniform float fim;
uniform float2 dimensao;`)+`
half4 main(float2 coord){
  float2 p=(coord/${a?"size":"dimensao"}-.5)*2.;
  ${o==="fioSorte"?`float2 tam=${a?"size":"dimensao"};p*=tam/max(tam.x,tam.y);`:""}
  float r=length(p);
  ${a?"float abrir=1.,op=.87,h=time;":`
    float faseLuz=fim>.5?1.-prog:prog;
    float abrir=smoothstep(0.,.89,faseLuz),op=smoothstep(0.,.32,faseLuz);
    float h=fim>.5?prog:prog-1.;`}
  float halo=0.,nucleo=0.,noite=0.,pulso=.84+.16*cos(3.1*h);
  ${t}
  ${o==="fioSorte"?"op*=1.-smoothstep(.035,.053,min(abs(p.x),abs(p.y)));":"op*=1.-smoothstep(.81,1.,r);"}
  return aurora(halo,nucleo,op*pulso,noite);
}`};_s[o]=e(!0),Xs[o]=e(!1)}for(const o of[Ct,Zo,Nt])Eo[o]=o===Ct?1480:o===Zo?1540:1190;function Ys(o,{de:t,destinos:e,area:a},r){const i=e[0];if(!i)return[];function s(f,l,c,u=c){return{nome:f,tok:l.id,lado:c,altura:u,position:{x:l.x-c/2,y:l.y-u/2}}}if(o.n===Nt){const f=i.r||r/2;return[s(Nt,{...i,x:i.x+.78*f,y:i.y-.85*f},1.64*f)]}if(!a)return[];if(o.n===Zo)return[s(o.fase==="Noite"?Ks:Zo,i,Math.min(2.92,2*a.R)*r)];const n=(a.blk.n+2*a.R)*r;return[s(Ct,t,2.49*r),s("fioSorte",t,n,.106*n),s("fioSorte",t,.106*n,n)]}function Zl(o,t,e){const a=!!o.encerrarLuz;return Ys(o,t,e).map(r=>({...r,ms:a?730:Eo[o.n],shader:Xs[r.nome],uni:{fim:Number(a),dimensao:{x:r.lado,y:r.altura}}}))}function af(o,t,e,a,r,i,s){function n(l,c){o.push({id:t+":luz:"+l,tok:c.tok,tipo:"aura",sksl:c.nome,w:c.lado,h:c.altura,...c.position,uni:[],z:1,camada:c.camada||(a.area?"DRAWING":"ATTACHMENT")})}if(s||Ys(e,a,r).forEach((l,c)=>n(c,l)),!a.area||!e.alvos?.length)return;const f=new Set(a.cel.map(l=>l.join(",")));for(const l of new Set(e.alvos.slice(0,3))){const c=i.get(l);if(!c||!qe(f,ta(c,r)))continue;const{cx:u,cy:p,r:m}=ia(c,r),h=r*.52;n(l,{nome:e.fase==="Noite"?"luaAlvo":"sorteAlvo",tok:l,lado:h,altura:h,camada:"ATTACHMENT",position:{x:u+.68*m-h/2,y:p-.72*m-h/2}})}}const Qs=ka+`
float2 gira(float2 p,float a){
  float c=cos(a),s=sin(a);
  return float2(p.x*c-p.y*s,p.x*s+p.y*c);
}
float haste(float2 p,float2 a,float2 b){
  float2 v=b-a;
  return length(p-a-v*sat(dot(p-a,v)/max(dot(v,v),.00001)));
}
float glifos(float2 p,float r,float a,float n){
  float y=length(p)-r;
  // Tanto o losango como o filete já têm cobertura zero fora da faixa.
  if(abs(y)>.079)return 0.;
  float x=fract(atan(p.y,p.x+.00001)*.15915494*n+a)-.5;
  return fio(abs(x)*.23+abs(y)-.05,.015)+fio(x,.04)*fio(y,.078);
}
half4 obsidiana(float tinta,float luzV,float ouro,float op){
  float l=max(luzV,0.),g=max(ouro,0.);
  float a=sat(max(tinta,max(l,g)));
  float3 c=float3(.052,.019,.103)*a+float3(.54,.19,.94)*l+
    float3(.46,.63,.32)*smoothstep(.7,1.6,l)+float3(1.,.67,.23)*g+
    float3(.13,.32,.56)*max(0.,g-.8);
  return half4(half3(min(c,float3(a))*sat(op)),half(a*sat(op)));
}
`,Zs=`
uniform float2 eixo;
uniform float par;
uniform float escala;
`,Ga=(o,t="")=>Qs+Zs+t+`
uniform float lado;
uniform float prog;
uniform float budget;
uniform float fim;
half4 main(float2 coord){
  float2 p=(coord/lado-.5)*escala;
  float t=prog,r=length(p),a=atan(p.y,p.x+.00001);
  float tinta=0.,luzV=0.,ouro=0.,op=smoothstep(0.,.07,t)*(1.-smoothstep(.84,1.,t));
  ${o}
  return obsidiana(tinta,luzV,ouro,op);
}`,ai={"Aprimorar Carisma":`
    float2 q=float2(abs(p.x),p.y+.24*f);
    float dobra=q.x-.36*f-.24*q.y-.052*sin(7.*q.y-2.*h);
    float voz=fract(.55*h);
    tinta=.84*fio(dobra,.21)*fio(q.y-.24,.52);
    luzV=(brilho(dobra,.021)+.64*brilho(dobra-.11,.017))*fio(q.y-.24,.51);
    ouro=onda(q,.29+.49*voz,.021)*sino(voz)*smoothstep(.22,.45,-q.y);
  `,"Aprimorar Constituição":`
    float pulso=pow(.5+.5*cos(5.*h),4.);
    float veia=abs(fract(a*1.27324+.09*sin(15.*r-h))-.5);
    float d=min(veia,abs(veia-.68*max(0.,r-.42)));
    float raiz=.34+.39*f+.05*pulso;
    tinta=.7*fio(d,.19)*fio(r-.5,.28);
    luzV=(.6+pulso)*fio(d,.057)*smoothstep(.26,.44,r)*(1.-smoothstep(raiz-.11,raiz,r));
    ouro=brilho(r-.49-.046*pulso,.018)*(.38+pulso);
  `,"Aprimorar Destreza":`
    float2 q=gira(p,.46);
    float atraso=(.16+.064*sin(4.*h))*f;
    float b=length(q+float2(atraso,0.))-.492;
    float c=length(q+float2(2.*atraso,0.))-.475;
    tinta=.55*fio(b,.082)+.35*fio(c,.08);
    luzV=(brilho(b,.024)+.6*brilho(c,.019))*smoothstep(.05,.55,-q.x);
    ouro=fio(abs(q.y)-.46,.018)*fio(q.x+.38-.21*sin(h*4.),.45);
  `,"Aprimorar Força":`
    float2 q=float2(abs(p.x),p.y);
    float b=q.x-.39-f*(.15-.53*q.y*q.y+.035*cos(3.*h));
    float torcao=.079*sin(15.*q.y-3.*h);
    tinta=fio(b,.17)*fio(q.y,.55);
    luzV=(brilho(b-torcao,.027)+brilho(b+torcao,.022))*fio(q.y,.55);
    ouro=brilho(b,.018)*fio(q.y-.27*sin(h*3.),.21);
  `,"Aprimorar Inteligência":`
    float2 q=float2(abs(p.x),p.y);
    float2 b=float2(.23,-.72),c=float2(.46,-.39),e=float2(0.,-.44);
    float malha=min(min(haste(q,e,b),haste(q,b,c)),min(haste(q,e,c),haste(q,b,float2(0.,-.61))));
    float nos=min(length(q-b),min(length(q-c),length(q-e)));
    tinta=fio(malha,.065);
    luzV=(brilho(malha,.015)+brilho(nos,.05))*(.82+.39*sin(h*4.-q.x*12.));
    ouro=1.7*fio(nos,.039);
    op*=1.-smoothstep(.56*f,.56*f+.08,q.x);
  `,"Aprimorar Sabedoria":`
    float2 q=p+float2(0.,.55);
    float olho=abs(q.y)-f*max(0.,.178-.98*q.x*q.x);
    float iris=length(q-float2(.19*sin(h*1.61),0.));
    tinta=(1.-smoothstep(-.01,.01,olho))*fio(q.x,.49);
    luzV=brilho(olho,.028)*fio(q.x,.45)+.54*brilho(olho-.086,.019)*fio(q.x,.39);
    ouro=(brilho(iris-.09,.023)+.56*fio(iris,.054))*tinta;
  `,"Confundir Mente":`
    float2 desvio=f*float2(.18+.091*sin(2.9*h),.102*cos(h*4.));
    float u=length(p-desvio)-.48,v=length(p+desvio)-.48;
    tinta=.34*(fio(u,.13)+fio(v,.13));
    luzV=brilho(u,.037)+.79*brilho(v,.029);
    ouro=.85*fio(v,.014)*fio(p.y-.35*sin(h*3.),.18);
  `,"Ataque Guiado":`
    float2 q=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)));
    float d=length(q*float2(2.8,1.))-.42*f;
    tinta=.94*(1.-smoothstep(-.04,.03,d));
    luzV=1.44*brilho(d,.037)+.7*brilho(d-.09,.02);
    ouro=brilho(abs(q.y)+.61*abs(q.x-.36)-.126,.024)*fio(q.x-.42,.16)+brilho(d,.03)*fio(q.y-.38*sin(h*4.),.13);
  `,"Explosão Distorcida":`
    float dobra=.051*sin(5.*h+floor(8.*p.y))+.12*surto;
    float2 q=float2(p.x+dobra,p.y);
    float d=length(q)-(.46+.35*f+.14*surto);
    tinta=.53*fio(d,.16);
    luzV=brilho(d,.027)+.55*brilho(d+.13,.016)+.58*fio(fract(8.*p.y)-.5,.054)*fio(d,.19);
    ouro=brilho(d,.014)*smoothstep(.26,.88,sin(7.*a+3.*h));
  `,Portal:`
    float2 q=p*float2(1.57,1.);
    float d=length(q)-.64*f;
    float ang=atan(q.y,q.x+.00001)*(1.-2.*par);
    tinta=.94*(1.-smoothstep(-.05,.04,d));
    luzV=1.48*brilho(d,.033)+.72*brilho(d+.08,.022)+tinta*.29*(1.+sin(3.*ang+19.*d-4.*h));
    ouro=glifos(q,.74*f,(1.-2.*par)*h*.55,12.)+brilho(d,.023)*(.6+.54*cos(3.*h));
  `};for(const o of["I","II"])ai["Transmutação Bestial "+o]=`
    float2 q=float2(abs(p.x),p.y);
    float garra=fract(10.*q.x)-.5;
    float d=q.y-.43-.22*f+.21*abs(garra)+.32*q.x;
    float unha=fio(q.x-.398,.159)*fio(q.y-.4,.26);
    float presa=abs(q.x-.23)+.31*(q.y+.47)-.072*f;
    float boca=fio(q.y+.4,.24);
    tinta=fio(r-.49,.105)+unha*step(d,0.)+boca*step(presa,0.);
    luzV=.88*brilho(r-.54,.026)+unha*brilho(d,.03);
    ouro=boca*brilho(presa,.021)+unha*brilho(d,.021);
    ${o==="II"?`
      float maxilar=q.y+.65-.41*q.x+.078*f*cos(h*3.);
      tinta+=fio(maxilar,.1)*fio(q.x,.54);
      luzV+=brilho(maxilar,.027)*fio(q.x,.54)+brilho(length(p-float2(.14*sin(h*4.),.17))-.55,.02);
      ouro+=brilho(abs(q.y-.65)-.042,.015)*fio(q.x,.56);
    `:""}
  `;const Ia={},it={};for(const[o,t]of Object.entries(ai))Ia[o]=[1020,Ga(`
    float f=smoothstep(0.,.8,fim>.5?1.-t:t);
    float h=fim>.5?t:t-1.;
    float surto=sino(fase(t,.31,.82))*(1.-fim);
    op=f;
    ${t}
  `)],it[o]=Qs+Zs+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*escala;
      float r=length(p),a=atan(p.y,p.x+.00001);
      float f=1.,surto=0.,h=time,tinta=0.,luzV=0.,ouro=0.,op=.84;
      ${t}
      return obsidiana(tinta,luzV,ouro,op);
    }`;for(const o of["I","II"]){const t=o==="II";Ia["Palma de Thenebris "+o]=[t?2090:1460,Ga(`
    float abre=sai(fase(t,0.,.24))*(1.-smoothstep(.75,.98,t));
    float queda=fase(t,${t?".37":".19"},.57);
    float bate=queda*queda;
    float recolhe=smoothstep(.69,.94,t);
    float mostra=smoothstep(.1,.32,t)*(1.-recolhe);
    float leque=${t?"smoothstep(.19,.42,t)":"0."};
    float2 q=(p+float2(0.,.395*(1.-bate)+.31*recolhe))/(.53+.42*bate-.26*recolhe);
    q=gira(q,${t?"recolhe*3.3":"0."});
    float palma=length((q-float2(0.,.11))*float2(1.,1.18))-.38;
    palma=min(palma,haste(q,float2(0.,.16),float2(0.,.54))-.205);
    palma=min(palma,haste(q,float2(-.25,.17),float2(-.6-.12*leque,-.22))-.094);
    // A largura é comum aos quatro dedos. Projetar nas falanges em
    // paralelo e tirar uma única raiz para a menor distância.
    float4 j=float4(-1.5,-.5,.5,1.5);
    float4 vx=j*(.014+.109*leque),vy=-.84+.078*j*j+.04*j;
    float4 dx=q.x-.17*j,dy=float4(q.y+.05);
    float4 u=clamp((dx*vx+dy*vy)/(vx*vx+vy*vy),0.,1.);
    dx-=u*vx;
    dy-=u*vy;
    float4 d2=dx*dx+dy*dy;
    float ded=sqrt(min(min(d2.x,d2.y),min(d2.z,d2.w)))-(.096+.026*q.y);
    palma=min(palma,ded);
    float2 disco=float2(p.x,(p.y+.46)*2.58);
    float anel=length(disco)-.69*abre;
    float mao=mostra*(1.-smoothstep(-.012,.015,palma));

    tinta=max(mao,.91*abre*(1.-smoothstep(-.08,0.,anel)))+.69*batidas.x*fio(r,.94);
    luzV=abre*(1.-mao)*(1.6*brilho(anel,.032)+.41*brilho(anel,.13));
    luzV+=mostra*(1.47*brilho(palma,.02)+.32*brilho(palma,.074));
    luzV+=batidas.x*1.4*brilho(r-.94*batidas.y,.028);
    ${t?`
      float pulso=fase(t,.67,.99);
      if(t>.57&&t<.91){
        float fissura=abs(fract(1.43*a+.047*sin(22.*r)+.013*sin(51.*r))-.5);
        luzV+=batidas.x*fio(fissura,.059)*fio(r-.58,.46)*(1.-mao);
      }
      luzV+=batidas.z*1.54*brilho(r-.9*sai(pulso),.026);
      if(recolhe>0.)luzV+=recolhe*abre*fio(sin(3.*a+11.*r+22.*t),.28)*fio(r,.96);
      ouro=abre*(1.-mao)*(glifos(disco,.86*abre,t*3.,15.)+glifos(disco,.53*abre,-t*4.,10.));
      ouro+=mostra*(brilho(palma+.038,.012)+glifos(q-float2(0.,.09),.157,-2.*t,6.));
    `:""}
  `,"uniform float3 batidas;")],Ia["Taqat Thenebris "+o]=[t?1830:1220,Ga(`
    float2 casa=abs(eixo.x*eixo.y)<.01?floor(p+.5):floor(p+escala*.5)+.5-escala*.5;
    float2 normal=float2(-eixo.y,eixo.x);
    if(abs(dot(casa,normal))>.49)return half4(0.);
    float x=dot(p,eixo)*max(abs(eixo.x),abs(eixo.y))/escala+.5;
    float y=dot(p,normal);
    if(x<0.||x>1.||abs(y)>.5)return half4(0.);
    ${t?`
      float junta=smoothstep(.26,.51,t);
      float volta=smoothstep(.72,.98,t);
      float ondaX=1.-volta;
      float feixe=smoothstep(.38,.54,t)*(1.-smoothstep(ondaX-.08,ondaX,x));
      float d=abs(y)-.14-.017*sin(29.*x-32.*t);
      float espiral=.345*(1.-junta)*sin(20.*x-23.*t);
      float corrente=abs(abs(y)-abs(espiral));
      float grao=fract(17.*x+3.*t)-.5;
      tinta=(1.-smoothstep(.0,.052,d))*feixe+fio(corrente,.064)*(1.-junta);
      luzV=(1.-junta)*(brilho(corrente,.029)+.42*brilho(corrente,.09));
      luzV+=feixe*(1.62*brilho(d,.028)+.59*brilho(d,.088));
      ouro=(1.-junta)*fio(abs(grao)*.41+abs(corrente-.061),.06);
      ouro+=feixe*brilho(d-.07,.016)+sino(volta)*brilho(x-ondaX,.024)*fio(y,.39);
    `:`
      float ponta=fase(t,.19,.44)*1.1;
      float sulco=smoothstep(x,x+.075,ponta)*(1.-smoothstep(x,x+.27,fase(t,.46,.94)*1.3));
      float curva=abs(y)-.38*(1.-sai(fase(t,.04,.36)))*abs(sin(10.*x+3.*t));
      tinta=sulco*fio(y,.12);
      luzV=sulco*brilho(abs(y)-.057,.02)+1.63*brilho(ponta-x,.038)*fio(y,.19);
      luzV+=sino(fase(t,0.,.37))*brilho(curva,.018);
    `}
  `)],Ia["Redirecionar Ataque "+o]=[t?1680:1170,Ga(`
    p+=recuo;
    float x=dot(p,eixo)+par*.5,y=dot(p,float2(-eixo.y,eixo.x));
    float voo=fase(t,${t?".48":".27"},.86);
    float u=x/par;
    float dobra=${t?".34*min(1.,par)*max(0.,1.-abs(u-.37)*3.)":"0."};
    float d=y+dobra;
    float abre=batidas.x;
    float entrada=min(.51,par*.17);
    float2 q=float2((x-entrada)*2.17,y);
    float b=length(q)-.48*abre;
    float fioGolpe=smoothstep(entrada-.08,entrada,x)*rastro(u,entrada/par+voo*(.93-entrada/par),${t?".54":".34"})*smoothstep(0.,.13,voo);
    tinta=fioGolpe*fio(d,.124)+abre*(1.-smoothstep(-.045,.012,b));
    luzV=1.65*abre*brilho(b,.041)+fioGolpe*brilho(d,.047)*1.55;
    luzV+=brilho(x-entrada,.19)*fio(y,.16)*batidas.y;
    ${t?`
      float segunda=batidas.z;
      float2 saida=gira(float2(x-par*.37,y+.34*min(1.,par)),-.49)*float2(2.15,1.);
      float c=length(saida)-.39*segunda;
      tinta+=segunda*(1.-smoothstep(-.045,.012,c));
      luzV+=segunda*1.63*brilho(c,.043);
      ouro=abre*(glifos(q,.62*abre,3.*t,10.)+glifos(q,.37*abre,-4.*t,8.));
      ouro+=segunda*glifos(saida,.48*segunda,-3.*t,9.);
      ouro+=1.6*fioGolpe*brilho(d,.021)+sino(fase(t,.21,.52))*fio(length(q),.18);
    `:""}
  `,"uniform float3 batidas;uniform float2 recuo;")]}Ia["Thenebris Hudur"]=[1550,Ga(`
  if(r>=1.)return half4(0.);
  float dobra=batidas.x;
  float d=r-dobra-.034*sin(12.*a+9.*t);
  tinta=.88*fio(r,.97)*smoothstep(.0,.45,t);
  luzV=brilho(d,.021)+.62*brilho(d-.086,.035);
  luzV+=batidas.y*fio(fract(2.55*a+1.26*r-1.57*t)-.5,.065)*fio(r-.52,.43);
  ouro=brilho(d,.04)*batidas.z;
  op*=1.-smoothstep(.91,1.,r);
`,"uniform float3 batidas;")];Ia["Espelho Negro"]=[1330,Ga(`
  float2 q=gira(p,.24)*float2(1.46,1.);
  float d=length(q)-.49*sai(fase(t,0.,.34))*(1.-smoothstep(.72,.95,t));
  tinta=1.-smoothstep(-.03,.03,d);
  luzV=1.47*brilho(d,.024)+tinta*.36*brilho(q.y-q.x*.46+.056*sin(8.*q.x+5.*t)-1.54*t+.79,.051);
  ouro=brilho(d-.039,.012)+.71*fio(q.x,.018)*fio(abs(q.y)-.55,.093);
`)];Ia["Passo Nebuloso"]=[1270,Ga(`
  float u=par>.5?fase(t,.32,.97):1.-fase(t,.05,.61);
  float d=r-.59*u;
  float espiral=sin(3.*a+14.*r+(par-.5)*22.*t);
  op*=sino(u)*fio(r,.9);
  tinta=.54*fio(d,.32);
  luzV=brilho(d+.087*espiral,.055)+.64*fio(d,.31)*(.6+.49*espiral);
  return half4(half3(float3(.77,.83,1.)*op*sat(luzV)),half(op*sat(luzV+tinta)));
`)];Ia["Troca de Portais"]=[1240,Ga(`
  float2 q=float2(p.x,(p.y-.32)*2.54);
  float d=length(q)-.66*sino(t);
  tinta=.88*(1.-smoothstep(-.06,0.,d));
  luzV=1.61*brilho(d,.04)+tinta*brilho(d+.22+.081*sin(5.*a+13.*t),.044);
  ouro=glifos(q,.77*sino(t),(par-.5)*5.*t,10.)+sino(fase(t,.41,.61))*fio(q.y,.06)*fio(q.x,.89);
`)];Ia["Portal do Destino"]=[1380,Ga(`
  float2 q=gira(p,3.14*sai(fase(t,.18,.83)));
  float d=r-.59*sino(t);
  tinta=.81*fio(d,.13);
  luzV=1.34*brilho(d,.032)+brilho(d-.088,.016);
  ouro=glifos(q,.69*sino(t),0.,12.)+brilho(abs(q.x)-.61*abs(q.y),.02)*fio(q.y,.4)*sino(t);
`)];function oi(o,{de:t,destinos:e,cel:a,area:r,pontos:i},s){const n=o.n,f=e[0];if(!f)return[];function l(u,p,m=2,h=0,d={x:1,y:0}){return{lado:p,position:{x:u.x-p/2,y:u.y-p/2},tok:u.id,uni:{escala:m,par:h,eixo:d}}}function c(u,p){const m=p.x-u.x,h=p.y-u.y,d=Math.hypot(m,h);return d?{x:m/d,y:h/d}:{x:1,y:0}}if(n.startsWith("Taqat ")){if(!a.length)return[];const u=r.ang*Math.PI/180;return[l(f,s*a.length,a.length,0,{x:Math.cos(u),y:Math.sin(u)})]}if(n.startsWith("Palma "))return r?[l(f,2*s*r.R)]:[];if(n.startsWith("Redirecionar ")){const u=Math.hypot(t.x-f.x,t.y-f.y)/s,p=l({x:(t.x+f.x)/2,y:(t.y+f.y)/2},(u+2)*s,u+2,Math.max(.01,u),c(t,f)),m=(n.endsWith(" II")?1.86:1.54)*s;p.largura=Math.min(p.lado,Math.abs(t.x-f.x)+2*m),p.altura=Math.min(p.lado,Math.abs(t.y-f.y)+2*m);const h=(p.lado-p.largura)/2,d=(p.lado-p.altura)/2;return p.position.x+=h,p.position.y+=d,p.uni.recuo={x:h/s,y:d/s},[p]}return r?.f==="emanacao"?[l(t,s*(r.blk.n+2*r.R))]:n==="Ataque Guiado"?i.length?[l(i[0],1.65*s,1.65,0,c(i[0],f))]:[]:n==="Portal"||n==="Passo Nebuloso"?i.map((u,p)=>l(u,1.86*s,2,p)):n==="Troca de Portais"?e.slice(0,2).map((u,p)=>l(u,4*(u.r||s/2),2,p)):n==="Espelho Negro"?[l(i[0]||f,s*1.5,1.5)]:[l(f,4*(f.r||s/2))]}const ti=(o,t,e)=>Math.max(0,Math.min(1,(o-t)/(e-t))),lo=(o,t,e)=>Math.sin(Math.PI*ti(o,t,e)),Pe=(o,t,e)=>1-(1-ti(o,t,e))**3,of=o=>({x:lo(o,.57,.91),y:Pe(o,.57,.91),z:lo(o,.67,.99)}),tf=o=>({x:lo(o,0,.73),y:lo(o,.14,.48),z:lo(o,.27,.98)}),ef=o=>({x:.94-.69*Pe(o,.13,.54)+.76*Pe(o,.71,.91),y:lo(o,.06,.67),z:lo(o,.71,.95)});function rf(o,t,e){const[a,r]=Ia[o.n],i=o.n.startsWith("Palma ")?of:o.n.startsWith("Redirecionar ")?tf:o.n==="Thenebris Hudur"?ef:null;return oi(o,t,e).map(s=>{const n={...s.uni,lado:s.lado,fim:+!!o.encerrarTrevas};i&&(n.batidas=i(0));const f=i?(l,c)=>{l.uniforms.find(u=>u.name==="batidas").value=i(c)}:void 0;return{...s,shader:r,ms:o.encerrarTrevas?650:a,uni:n,mover:f,reserva:!!i}})}function sf(o,t,e,a,r){if(Object.hasOwn(it,e.n))for(const[i,s]of oi(e,a,r).entries())o.push({id:t+":trevas:"+i,tok:s.tok,tipo:"aura",sksl:e.n,w:s.lado,...s.position,z:1,camada:a.area?"DRAWING":"ATTACHMENT",uni:Object.entries(s.uni).map(([n,f])=>({name:n,value:f}))})}const ei=ka+`
const float TAU=6.2831853;
float2 gira(float2 q,float a){
  float c=cos(a),s=sin(a);
  return float2(q.x*c-q.y*s,q.x*s+q.y*c);
}
float grao(float n){return fract(73.17*fract(n*.193+1.19)*fract(n*.317+.73));}
float2 polar(float a){return float2(cos(a),sin(a));}
float faceta(float2 q){
  return max(max(abs(q.y+.155*q.x),abs(q.x-.15*q.y)),max(abs(.74*q.x+.68*q.y),abs(.69*q.x-.82*q.y))*1.06);
}
float4 mineral(float2 q,float d,float tom){
  float luz=.32-.24*q.y-.13*q.x+.17*step(q.x*.67,q.y)+.12*step(q.y,-.5*q.x);
  float veio=1.-smoothstep(.015,.043,abs(q.y+.38*q.x+.24+.07*sin(6.*q.x)));
  float3 terra=mix(float3(.17,.078,.048),float3(.86,.55,.30),sat(luz+tom));
  terra+=float3(.62,.42,.23)*(.45*veio+.79*brilho(d-.88,.049)*sat(.63-q.y));
  terra*=1.-.68*smoothstep(.92,.98,d);
  return float4(min(terra,float3(1.)),1.)*(1.-smoothstep(.97,1.02,d));
}
float4 rocha(float2 q){return mineral(q,faceta(q),0.);}
float4 cobre(float4 fundo,float4 topo){return topo+(1.-topo.a)*fundo;}
float4 ouro(float k){return float4(1.,.69,.28,1.)*sat(k);}
float4 poeira(float k){return float4(.8,.53,.31,1.)*sat(k);}
float4 lascas(float2 p,float u,float tam,float limite){
  float4 c=float4(0.);
  if(u<=0.||u>=1.)return c;
  for(int i=0;i<10;i++){
    float j=float(i);
    if(j<limite){
      float h=grao(j+8.);
      float2 q=p-tam*float2((h-.5)*3.3*u,-(.65+grao(j+5.)*2.7)*u+3.28*u*u);
      q=gira(q,h*6.+u*(3.+j))/(.145*tam*(1.-u*.84)*(.48+h));
      c=cobre(c,rocha(q)*smoothstep(0.,.065,u));
    }
  }
  return c*(1.-smoothstep(.68,1.,u));
}
float4 gume(float2 p){
  float x=p.x+.08;
  float w=max(.001,min(.126+.026*x,(.96-x)*.48));
  float d=max(abs(p.y)/w,abs(x-.24)/.72);
  float4 c=mineral(float2(x,p.y/w),d,.13);
  c=cobre(c,ouro(fio(p.y+.89*w,.026)*fio(x-.24,.70)));
  c=cobre(c,rocha((p+float2(.52,0.))/float2(.087,.246)));
  return cobre(c,rocha((p+float2(.73,0.))/float2(.15,.061)));
}
`,nf=ei+`
uniform float prog;
uniform float budget;
uniform float lado;
uniform float escala;
uniform float2 eixo;
uniform float fim;
uniform float ordem;
half4 main(float2 coord){
  float2 p=(coord-.5*lado)/escala;
  float2 z=float2(dot(eixo,p),dot(float2(-eixo.y,eixo.x),p));
  float t=prog;
  float4 cor=float4(0.);
`,fo=o=>nf+o+"return half4(cor);}",ri=`
half4 anelAjudante(float2 p,float tempo){
  float r=length(p);
  if(r<.745||r>.985)return half4(0.);
  float a=atan(p.y,p.x)*.7957747+tempo*.118;
  float j=floor(a+.5);
  float ciclo=tempo*1.58+j*2.513274;
  float x=fract(a+.5)-.5;
  float y=r-.863-.031*sin(ciclo);
  float d=max(abs(y)*13.8,abs(x)*8.4+abs(y)*5.8);
  float alpha=(1.-smoothstep(.78,1.,d))*(.68+.16*sin(ciclo));
  float3 tom=mix(float3(.49,.24,.09),float3(.99,.79,.43),smoothstep(-.057,.052,-y-.34*x));
  return half4(half3(tom*alpha),half(alpha));
}`,lf=ri+fo(`
  float f=fase(t,.07,.71);
  float abaixa=.09*sino(fase(t,.66,.82));
  float4 corpo=float4(0.);
  float2 b=p-float2(0.,abaixa);
  float2 q=float2(abs(b.x),b.y);
  // Duas botas, tronco, punhos e cabeça surgem em estratos.
  corpo=rocha((q-float2(.24,.61))/float2(.185,.26));
  corpo=cobre(corpo,rocha((b-float2(0.,.09))/float2(.415,.38)));
  corpo=cobre(corpo,rocha((q-float2(.57,.15))/float2(.153,.31)));
  corpo=cobre(corpo,rocha((q-float2(.49,-.14))/float2(.222,.20)));
  corpo=cobre(corpo,rocha((b+float2(0.,.486))/float2(.339,.315)));
  corpo=cobre(corpo,ouro(fio(q.x-.145,.072)*fio(q.y+.48,.044)*smoothstep(.63,.73,t)));
  float frente=.96-1.91*f;
  float arco=length(p*float2(.78,1.6)-float2(0.,1.25));
  cor=poeira(brilho(arco-.61,.11)*sino(t));
  if(fim<.5){
    cor=cobre(cor,corpo*smoothstep(frente-.08,frente+.06,b.y)*(1.-smoothstep(.8,1.,t)));
    for(int i=0;i<9;i++){
      float j=float(i);
      float u=fract(2.7*t+j*.29);
      float2 centro=float2((grao(j)-.5)*(1.94-u),mix(.86,frente,u)-sino(u)*.47);
      cor=cobre(cor,rocha(gira(p-centro,u*5.)/.091)*sino(u)*(1.-f));
    }
  }
  if(fim<.5&&t>.77){
    cor=cobre(cor,float4(anelAjudante(p/1.29,t-1.))*smoothstep(.77,.94,t));
  }
  float queda=fim>.5?t:fase(t,.65,1.);
  cor=cobre(cor,lascas(p-float2(0.,fim>.5?0.:.48),queda,.84,budget));
`),ff=`
  float r=length(p);
  float setor=(atan(p.y,p.x+.00001)/TAU+.5)*10.;
  float j=floor(setor);
  float u=fase(forma,.057*abs(j-7.),.62+.057*abs(j-7.));
  float2 q=float2((fract(setor)-.5)*2.13,(r-1.05-.48*(1.-sai(u)))/.194);
  q.y+=.25*abs(q.x);
  float d=max(max(abs(q.x),abs(q.y)),.635*(abs(q.x)+abs(q.y)));
  cor=mineral(q,d,.084)*smoothstep(0.,.2,u);
  cor=cobre(cor,ouro(.78*brilho(q.y+.83,.086)*fio(q.x,.8)*u*(.6+.38*cos(relogio*2.+j))));
`,cf=`
  float a=atan(p.y,p.x+.00001);
  float r=length(p)+.034*cos(7.*a)+.048*sin(11.*a);
  float faixa=(r-.83)/.33;
  float x=(a/TAU+.5)*15.+.17*sin(faixa*5.+a*4.);
  float2 q=float2(2.*fract(x)-1.,2.*faixa-1.+.28*sin(floor(x)*5.));
  float d=faceta(q);
  float mascara=smoothstep(.55,.98,forma);
  float nervo=brilho(d-.96,.064);
  cor=poeira(.6*nervo*forma);
  cor=cobre(cor,mineral(q,d,grao(floor(x))*.38-.29)*mascara);
  cor=cobre(cor,ouro(.2*nervo*(.65+.35*sin(relogio*1.9+a*3.))*forma));
`,uf=`
  float2 q=abs(p);
  float2 v=float2(min(q.x,q.y),max(q.x,q.y));
  float x=v.x/(.79*forma+.001);
  float h=v.y-1.27+.15*abs(x)-.044*sin(relogio*3.1-abs(x)*3.);
  float junta=fract(x*4.+.5);
  float d=max(abs(x),max(abs(h)/.092,abs(junta-.5)*2.12));
  cor=mineral(float2(x,h*8.),d,.05);
  cor=cobre(cor,ouro((.35+.59*brilho(x-fract(relogio*.8),.17))*brilho(h-.076,.03)*fio(x,1.)));
  cor*=smoothstep(0.,.14,forma);
`,pf=`
  for(int i=0;i<3;i++){
    float j=float(i);
    if(j<saldo){
      float u=fase(forma,j*.19,.61+j*.19);
      float ang=relogio*1.48+j*TAU/3.-1.57;
      float2 q=p-polar(ang)*(1.34+.05*sin(3.*relogio+j));
      q.y-=.74*(1.-sai(u));
      cor=cobre(cor,gume(gira(q,-ang-1.16)/.71)*smoothstep(0.,.27,u));
    }
  }
`,df={"Armadura de Terra":ff,"Casca Rochosa":cf,[Aa]:pf,"Escudo Pétreo":uf},Jt={[la]:ri+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=coord/size*2.-1.;
      return anelAjudante(p,time);
    }`},Na={[la]:[1850,lf],"Arremessar Rocha":[1580,fo(`
    float u=fase(t,.16,.72),v=fase(t,.71,1.);
    float peso=smoothstep(0.,.17,t)*(1.-smoothstep(.715,.78,t));
    float2 q=gira(p,-u*2.56)/(.73+.14*sino(u));
    cor=poeira(.45*sino(u)*brilho(z.y,.23)*rastro(z.x,-.31,1.64));
    cor=cobre(cor,rocha(q)*peso);
    cor=cobre(cor,ouro(.77*onda(p,sai(v)*1.34,.095)*sino(v)));
    cor=cobre(cor,lascas(p,v,1.13,budget));
  `)],"Lanças de Terra":[1740,fo(`
    float atraso=.144*ordem;
    float u=fase(t,.21+atraso,.48+atraso),v=fase(t,.47+atraso,.71+atraso);
    if(t<.02||t>=.71+atraso)return half4(0.);
    // Só sombrear as faces da haste e da ponta dentro da faixa de voo.
    if(t<.54+atraso&&abs(z.y)<.4){
      float forma=smoothstep(.02,.21,t)*(1.-smoothstep(.48+atraso,.54+atraso,t));
      float2 q=z/float2(.88,.09);
      cor=poeira(.6*brilho(z.y,.12)*rastro(z.x,0.,1.65)*sino(u));
      if(abs(z.y)<.093&&abs(z.x)<.9)cor=cobre(cor,mineral(q,max(abs(q.x),abs(q.y)),.04)*forma);
      float2 ponta=(z-float2(.58,0.))/float2(.63,.236);
      float d=max(-ponta.x,abs(ponta.y)+.61*ponta.x+.4);
      if(d<1.02)cor=cobre(cor,mineral(ponta,d,.26)*forma);
      cor=cobre(cor,ouro(.84*fio(z.y,.028)*fio(z.x-.32,.86)*forma));
    }
    if(v>0.&&v<1.){
      // Descartar toda a região fora do leque. Calcular giro e facetas
      // somente quando o pixel está dentro do raio da lasca.
      float2 b=p/.8-float2(0.,3.28*v*v);
      // Raio máximo da lasca: sqrt(1.55) * .145 * 1.48 < .27.
      float margem=.27*(1.-v*.84);
      if(abs(b.x)<1.65*v+margem&&b.y<margem-.65*v&&b.y>-margem-3.35*v){
        float queda=smoothstep(0.,.065,v)*(1.-smoothstep(.68,1.,v));
        for(int i=0;i<10;i++){
          float j=float(i);
          float centroY=(-.65-grao(j+5.)*2.7)*v;
          if(j<budget&&abs(b.y-centroY)<margem){
            float h=grao(j+8.);
            float2 q=b-float2((h-.5)*3.3*v,centroY);
            float r=.145*(1.-v*.84)*(.48+h);
            if(dot(q,q)<1.55*r*r)cor=cobre(cor,rocha(gira(q,h*6.+v*(3.+j))/r)*queda);
          }
        }
      }
    }
  `)],Fissura:[1280,fo(`
    // Apenas a célula em que a frente se encontra.
    float u=fract(t*ordem);
    float y=z.y+.107*sin(9.*z.x)+.055*sin(17.*z.x);
    float ponta=2.8*u-1.4;
    float op=smoothstep(0.,.14,u)*(1.-smoothstep(.84,1.,u));
    float h=brilho(y,.13)*smoothstep(-.22,0.,ponta-z.x);
    cor=poeira(.48*onda(z-float2(ponta,0.),.38,.25));
    cor=cobre(cor,float4(.13,.046,.02,1.)*h);
    cor=cobre(cor,ouro(brilho(y-.124,.043)*h*2.));
    cor=cobre(cor,lascas(p-float2(0.,.05),u,.61,budget)*.84)*op;
  `)]};Na["Fissura I"]=Na.Fissura;Na["Fissura II"]=[Na.Fissura[0],fo(`
    // O veio principal rompe duas placas. As fendas laterais se abrem
    // atrás da frente, antes da cortina de poeira de cada casa.
    float u=fract(t*ordem),frente=2.8*u-1.4;
    float y=z.y+.107*sin(9.*z.x)+.055*sin(17.*z.x);
    float avanco=smoothstep(-.24,.05,frente-z.x);
    float ramo=abs(abs(y)-max(0.,.49+.53*z.x+.084*sin(12.*z.x)));
    float fenda=min(abs(y),ramo+.032);
    float crista=brilho(fenda-.15,.055)*avanco;
    cor=poeira(.62*onda(z-float2(frente,0.),.48,.21));
    cor=cobre(cor,float4(.11,.041,.018,1.)*avanco*(1.-smoothstep(.045,.17,fenda)));
    cor=cobre(cor,ouro(crista*(.51+.48*brilho(frente-z.x,.46))));
    cor=cobre(cor,lascas(p,u,.84,budget));
    cor*=smoothstep(0.,.12,u)*(1.-smoothstep(.79,1.,u));
  `)];const mf=fo(`
  float v=fase(t,.52,1.);
  float u=fase(t,0.,.59);
  float2 q=ordem>.5?gira(z,1.35-u*2.84):z;
  float b=1.-smoothstep(.53,.68,t);
  cor=poeira(.61*brilho(q.y,.069)*rastro(q.x,.36,1.54)*sino(u));
  cor=cobre(cor,gume(q)*b);
  if(ordem>.5)cor=cobre(cor,ouro(.91*onda(q,.94,.045)*smoothstep(-.02,.54,q.x)*sino(u)));
  cor=cobre(cor,lascas(p,v,.91,budget));
`);for(const[o,t]of Object.entries(df)){const e=o===Aa?1240:o==="Escudo Pétreo"?770:1350;Jt[o]=ei+`
    uniform float time;
    uniform float2 size;
    uniform float saldo;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*${o===Aa?"4.3":"3.32"};
      float4 cor=float4(0.);
      float forma=1.,relogio=time;
      ${t}
      return half4(cor);
    }`,Na[o]=[e,fo(`
    float saldo=3.,relogio=t-1.;
    float forma=fim>.5?1.-t:t;
    if(fim>.5)p.y-=1.65*t*t;
    ${t}
    float angulo=atan(p.y,p.x+.00001);
    float frente=length(p)-(.61+.72*forma);
    cor=cobre(cor,ouro(brilho(frente,.055)*sino(t)*(.58+.38*sin(angulo*12.))));
    cor=cobre(cor,lascas(p-float2(0.,.48),fim>.5?t:fase(t,.33,1.),1.06,budget));
    if(fim>.5)cor*=1.-smoothstep(.62,1.,t);
  `)]}const pt=(o,t,e)=>Math.max(0,Math.min(1,(o-t)/(e-t))),re=(o,t)=>{const e=Math.hypot(o,t);return e?{x:o/e,y:t/e}:{x:1,y:0}};function hf(o,t,e,a,r=[],i){const s=o.n;if(!e.length||!Object.hasOwn(Na,s))return[];const[n,f]=Na[s],l=!!o.encerrarTerra,c=(d,x,M,y,q=0,v=!1,z)=>{const w=I=>{const{x:S,y:j}=d(I);return{x:S-M/2,y:j-M/2}};return{position:w(0),lado:M,tok:z,ms:l?780:n,shader:f,uni:{lado:M,escala:x,eixo:y,ordem:q,fim:Number(l)},mover:v?(I,S)=>{I.position=w(S)}:void 0}},u=e[0],p={x:1,y:0};if(/^Fissura( I{1,2})?$/.test(s)){if(!r.length)return[];const d=M=>{const[y,q]=r[Math.min(r.length-1,Math.floor(M*r.length))];return{x:(y+.5)*a,y:(q+.5)*a}},x=i.ang*Math.PI/180;return[c(d,a/2,a,{x:Math.cos(x),y:Math.sin(x)},r.length,!0)]}if(s===la){const d=u.r||a*.47;return[c(()=>u,d,3.52*d,p,0,!1,u.id)]}const m=t.r||a*.5;if(s==="Arremessar Rocha"){const d=u.x-t.x,x=u.y-t.y,M=re(d,x);return[c(q=>{const v=pt(q,.16,.72),z=.56*m*pt(q,0,.16)*(1-v),w=Math.min(a*1.65,.24*Math.hypot(d,x));return{x:t.x+d*v-M.x*z,y:t.y+x*v-M.y*z-4*w*v*(1-v)}},m,4.2*m,M,0,!0)]}if(s==="Lanças de Terra")return Array.from({length:3},(d,x)=>{const M=e[x%e.length],y=re(M.x-t.x,M.y-t.y),v=c(I=>{const S=pt(I,.21+.144*x,.48+.144*x)**2,j=m*1.13*(x-1)*(1-S);return{x:t.x+(M.x-t.x)*S-y.y*j,y:t.y+(M.y-t.y)*S+y.x*j}},.78*m,2.72*m,y,x,!0),z=.144*x,w=v.mover;return v.mover=(I,S)=>{w(I,S),S===1&&(I.visible=!1)},v.fase=I=>I<.21?I:I<.21+z?.21:I<.71+z?I:1,v});if(s===Aa&&o.lamina){const d=re(u.x-t.x,u.y-t.y);return[{...c(y=>{const q=pt(y,0,o.corte?.35:.56)**(o.corte?.7:1.7),v=1.24*m*(1-q);return{x:t.x+(u.x-t.x)*q+d.x*v,y:t.y+(u.y-t.y)*q+d.y*v}},.89*m,3.44*m,d,+!!o.corte,!0),shader:mf,ms:o.corte?890:1090}]}const h=u.r||a/2;return[c(()=>u,h,(s===Aa?4.3:3.32)*h,p,0,!1,u.id)]}function gf(o,t,e,a,r){if(!a||!Object.hasOwn(Jt,e.n)||e.n===la&&!a.id)return;const i=(a.r||r/2)*(e.n===la?2.58:e.n===Aa?4.3:3.32);o.push({id:t+":terra",tok:a.id,x:a.x-i/2,y:a.y-i/2,w:i,tipo:"aura",sksl:e.n,z:.7,uni:e.n===la?[]:[{name:"saldo",value:us(e)}]})}function si(o){const t=o?.metadata?.[D];return!t||t.semPv||t.pv==null||t.pv===""||!Number.isFinite(+t.pv)?null:+t.pv}const or=o=>!o||(si(o)??1)<=0;function bf(o,t){const e=new Set;return async function(r,i,s){const n=r.id+":"+i.id,f=i.alvos[0],l=o.player.id;if(!(e.has(n)||!ba(r,r.metadata[D],t(),l))){e.add(n);try{if(s){const[c]=await o.scene.items.getItems([f]);if(!or(c))return}await o.scene.items.updateItems([r.id],c=>{const u=c[0],p=u?.metadata?.[D];if(!p?.efx||!ba(u,p,t(),l))return;const m=p.efx.findIndex(h=>h.id===i.id&&h.n===la&&h.alvos?.[0]===f);m>=0&&p.efx.splice(m,1)})}finally{e.delete(n)}}}}const qo=o=>o==="Fado"||o==="Equinócio",Vr=o=>o==="Lanças de Terra"?15:o==="Troca de Portais"?6:o==="Equinócio"||ii(o)?9:0,ii=o=>["Grito de Guerra","Estrategista","Resposta Tática"].includes(o);function xf(o,t){return o==="Guardião do Refúgio"?Math.max(0,Math.floor(pn(t).sab)):qo(o)||o==="Lanças de Terra"?3:o==="Troca de Portais"?2:o==="Kettō"||o==="Resposta Tática"?1:64}function ho(o,t,e=9){const a=(r,i)=>Math.max(0,r-i-t.n+1,i-r-o.n+1);return Ms(a(o.x,t.x),a(o.y,t.y))<=e/1.5}const da="Prancha Telúrica",ni=La+"/prancha",Xa=(o,t)=>La+"/prancha:"+o+":"+t,li=(o,t)=>Xa(o,t)+":veios",dt=(o,t)=>(o?.efx||[]).find(e=>e.n===da&&(!t||e.id===t)),Se=(o,t=!0)=>o.map(([e,a],r)=>[r?_.LINE:_.MOVE,e,a]).concat(t?[[_.CLOSE]]:[]),yf=o=>Se([[-o*.46,-o],[o*.46,-o*.96],[o*.48,o],[-o*.42,o*.97]]),vf=o=>[...Se([[-o*.26,-o*.6],[0,-o*.2],[-o*.08,o*.3],[o*.2,o*.72]],!1),...Se([[o*.24,-o*.78],[o*.1,-o*.3]],!1)];function Rt(o,t){const e=ia(o,t);return{x:e.cx+e.r*1.08+t*.47,y:e.cy}}function qf(o,t,e,a){const r={[ni]:{tok:o.id,efx:t.id}},i=Yo().id(Xa(o.id,t.id)).name(da).layer("PROP").position(a).zIndex(1).commands(yf(e)).fillColor("#6a5236").fillOpacity(.92).strokeColor("#a8875c").strokeOpacity(1).strokeWidth(e*.035).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata(r).visible(!t.voando);t.solta||i.attachedTo(o.id);const s=Yo().id(li(o.id,t.id)).name(da+" · veios").layer("PROP").position(a).zIndex(2).commands(vf(e)).fillOpacity(0).fillColor("#6a5236").strokeColor("#e0c48e").strokeOpacity(1).strokeWidth(e*.02).attachedTo(Xa(o.id,t.id)).locked(!0).disableHit(!0).metadata(r).visible(!t.voando);return[i.build(),s.build()]}function Mf(){let o=Promise.resolve(),t=new Set;const e=new Map;return function a(r,i,s){const n=g.player.id,f=new Map(r.filter(p=>p.metadata?.[ni]).map(p=>[p.id,p])),l=[];for(const p of r){const m=p.metadata?.[D];for(const h of m?.efx||[])h.n===da&&l.push({t:p,e:h,f:m})}const c=new Set(l.flatMap(({t:p,e:m})=>[Xa(p.id,m.id),li(p.id,m.id)])),u=[...f.keys()].filter(p=>!c.has(p));!l.length&&!u.length||(o=o.then(async()=>{let p=null;const m=async y=>y.por===n?!0:i!=="GM"?!1:(p??(p=new Set((await g.party.getPlayers()).map(q=>q.id))),!y.por||!p.has(y.por));u.length&&await g.scene.items.deleteItems(u).catch(()=>{});const h=[],d=[],x=[];for(const{t:y,e:q,f:v}of l){if(!ba(y,v,i,n)||!await m(q))continue;const z=Xa(y.id,q.id),w=f.get(z);if(!w){if(e.has(z)||e.set(z,Date.now()),Date.now()-e.get(z)<1100){t.has(z)||(t.add(z),setTimeout(()=>{t.delete(z),g.scene.items.getItems().then(S=>a(S,i,s)).catch(()=>{})},1150));continue}e.delete(z),h.push(...qf(y,q,s,q.solta||Rt(y,s)));continue}const I=!q.voando;q.solta&&(w.attachedTo||w.visible!==I)?d.push({id:z,e:q,mover:!!w.attachedTo}):!q.solta&&(w.attachedTo!==y.id||w.visible!==I)&&x.push({id:z,t:y,e:q,volta:w.attachedTo!==y.id})}h.length&&await g.scene.items.addItems(h).catch(console.warn);const M=[...d,...x];if(M.length){const y=new Map(M.map(v=>[v.id,v])),q=M.flatMap(v=>[v.id,v.id+":veios"]);await g.scene.items.updateItems(q,v=>v.forEach(z=>{const w=y.get(z.id)||y.get(z.id.replace(/:veios$/,"")),I=z.id.endsWith(":veios");z.visible=!w.e.voando,!I&&(w.e.solta?w.mover&&(z.attachedTo=void 0,z.position={x:w.e.solta.x,y:w.e.solta.y}):(z.attachedTo=w.t.id,w.volta&&(z.position=Rt(w.t,s))))})).catch(console.warn)}}).catch(console.warn))}}const wf="Portal";function fi(o,t){return!o&&!t?null:Math.abs(o)>=Math.abs(t)?[Math.sign(o)||0,0]:[0,Math.sign(t)||0]}const Af=o=>[0-o[0]||0,0-o[1]||0];function zf(o,t,e,a){return o===1?a[0]?Af(a[0]):[1,0]:fi(e.x-t.x,e.y-t.y)||[-1,0]}const ci=o=>Array.isArray(o)&&o.length===2&&o.every(t=>Array.isArray(t)&&t.length===2&&Math.abs(t[0])+Math.abs(t[1])===1);function Fr(o,t,e){const a=t.x-o.x,r=t.y-o.y,i=Math.hypot(a,r)||1,s=a/i,n=r/i,f=-n,l=s,c=e*.2,u=e*.06,p={x:t.x-s*c,y:t.y-n*c};return[[o.x+f*u,o.y+l*u],[p.x+f*u,p.y+l*u],[p.x+f*c*.85,p.y+l*c*.85],[t.x,t.y],[p.x-f*c*.85,p.y-l*c*.85],[p.x-f*u,p.y-l*u],[o.x-f*u,o.y-l*u]].map(([h,d],x)=>[x?_.LINE:_.MOVE,h,d]).concat([[_.CLOSE]])}function Ne(o,t,e,a){const r={x:o.x+t[0]*a*1.02,y:o.y+t[1]*a*1.02},i={x:o.x+t[0]*a*.3,y:o.y+t[1]*a*.3};return e?Fr(i,r,a):Fr(r,i,a)}const Gr=(o,t)=>({x:Math.floor(o.x/t),y:Math.floor(o.y/t)});function kf(){const o=new Map,t=new Set;let e=Promise.resolve();const a=(i,s,n,f)=>{t.add(i.id),o.set(i.id,{x:(s+.5)*f,y:(n+.5)*f}),e=e.then(()=>g.scene.items.updateItems([i.id],l=>l.forEach(c=>{const u=ia(c,f);c.position={x:c.position.x+(s+.5)*f-u.cx,y:c.position.y+(n+.5)*f-u.cy}}))).catch(console.warn).finally(()=>t.delete(i.id))},r=(i,s,n,f,l)=>!i.some(c=>c.id!==s.id&&(c.visible||f==="GM")&&(()=>{const u=ta(c,l);return u.x<=n.x&&n.x<u.x+u.n&&u.y<=n.y&&n.y<u.y+u.n})());return function(s,n,f){const l=[];for(const h of s)for(const d of h.metadata?.[D]?.efx||[])d.n===wf&&Array.isArray(d.pontos)&&d.pontos.length===2&&ci(d.lados)&&l.push(d);const c=s.filter(h=>["CHARACTER","MOUNT"].includes(h.layer)),u=[];for(const h of c){if(t.has(h.id))continue;const d=ia(h,f),x=o.get(h.id);o.set(h.id,{x:d.cx,y:d.cy}),x&&(Math.abs(x.x-d.cx)>.5||Math.abs(x.y-d.cy)>.5)&&u.push({t:h,a:x,g:d})}const p=new Set(c.map(h=>h.id));for(const h of o.keys())p.has(h)||o.delete(h);if(!l.length||!u.length)return;const m=g.player.id;for(const{t:h,a:d,g:x}of u){const M=h.lastModifiedUserId;if(M?M!==m:n!=="GM")continue;const y=ta(h,f);for(const q of l){const v=Gr(q.pontos[0],f);if(y.n!==1||y.x!==v.x||y.y!==v.y)continue;const[z,w]=q.lados,I=(v.x+.5)*f,S=(v.y+.5)*f;if((d.x-I)*z[0]+(d.y-S)*z[1]<=0){g.notification.show("Portal: entre pelo lado da seta.","WARNING");break}const j=Gr(q.pontos[1],f),C={x:j.x+w[0],y:j.y+w[1]};if(n!=="GM"&&h.locked)break;if(!r(c,h,C,n,f)){const K={x:v.x+z[0],y:v.y+z[1]};g.notification.show("Portal: a saída está ocupada. A criatura é expulsa de volta.","WARNING"),r(c,h,K,n,f)?a(h,K.x,K.y,f):a(h,Math.floor(d.x/f),Math.floor(d.y/f),f);break}a(h,C.x,C.y,f);break}}}}const No=go+"/mapa",mt={"Olhar do Campeão":{k:"fraco",el:"Neutro"},"Segredo Viscoso":{k:"cura",el:"Criação"}},If=(o,t)=>t==="Olhar do Campeão"?o.app?.orig==="Campeão":t!=="Segredo Viscoso"||ps(o,t),Ef=["Espelho Negro","Invocar Espírito da Natureza I","Passo Nebuloso","Portal"],ui=["Prancha Telúrica","Casca Rochosa","Dança das Lâminas","Escudo Pétreo","Golpe Veloz","Passos Leves","Transmutação Bestial I","Transmutação Bestial II"],jf=["Lanças de Terra","Troca de Portais","Guardião do Refúgio","Estrategista","Grito de Guerra","Fado","Equinócio"],Tf=/Ataque Furtivo|Estudar Alvo|Presa Jurada|Munições Rúnicas|Flechas Rúnicas|Indulgência e Julgamento|Ataque com Escudo|Inferioridade|Cura Acelerada|Passos do Vento|Precisão Elétrica|Segredo |Disparo |Tensionar|Dobra Mirada|Resposta Tática|Investida|Golpe Pesado|Impacto Elemental|Canalização Divina|Égide|Kiai|Kettō/;function Of(o){return o.n==="Olhar do Campeão"?"alvo":o.n==="Segredo Viscoso"||qo(o.n)?"grupo":["Segredo Perfumado","Segredo Frutífero","Segredo Frondoso"].includes(o.n)?"eu":Va(o.n)?Va(o.n).f==="emanacao"?"eu":"area":Ef.includes(o.n)?"ponto":o.n==="Ataque Guiado"?"guia":jf.includes(o.n)?"grupo":o.c==="Magia"?ui.includes(o.n)?"eu":"alvo":Tf.test(o.n)?"alvo":"eu"}function Ce(o,t,e,a,r,i){return pi(Va(o),t,e,a,r,i)}function pi(o,t,e,a,r,i){if(!o)return;o.alt&&i?.forma===o.alt.f&&(o={...o,...o.alt});const s=ta(t,a),n=Math.max(1,Math.round((r>0&&r<=60?r:o.t)/1.5)),f={f:o.f,R:n};if(o.f==="reta"&&o.l&&(f.W=Math.max(1,Math.round(o.l/1.5))),o.f==="emanacao")f.blk=s;else if(e){if(o.f==="quadrado")f.box=[Math.round(e.x/a-n/2),Math.round(e.y/a-n/2),n,n];else if(o.f==="circulo")f.o=[Math.round(e.x/a),Math.round(e.y/a)];else if(f.ang=45*Math.round(Math.atan2(e.y/a-s.y-s.n/2,e.x/a-s.x-s.n/2)*4/Math.PI),f.o=ws(s,f.ang),f.W>1){const l=f.ang*Math.PI/180,c=s.x+s.n/2,u=s.y+s.n/2,p=e.x/a-c,m=e.y/a-u,d=Math.abs(Math.cos(l))>=Math.abs(Math.sin(l))-1e-9?m-p*Math.tan(l):p-m/Math.tan(l);f.lado=d<0?-1:1}}else return;return f}function Pf(o){const t=jn(),e=o.dpi;let a=null,r=Promise.resolve();const i=b=>r=r.then(b).catch(k=>{console.warn(k),a&&I("Não foi possível concluir. Confira as permissões."),g.notification.show("Não foi possível concluir a seleção. Confira a cena e as permissões.","WARNING")}),s=b=>b&&(b.visible||o.papel()==="GM")&&["CHARACTER","MOUNT","PROP"].includes(b.layer),n=b=>s(b)&&V(b)&&ba(b,V(b),o.papel(),g.player.id),f=async b=>(await g.scene.items.getItems([b]))[0],l=()=>{if(wn(a.n)){const b=a.de&&V(a.de)?.mana?.[0];if(a.opAuto&&a.op?.mana!==b&&(a.op=null,a.opAuto=!1),!a.op){if(!a.de)return!1;An.includes(b)&&(a.op={mana:b},a.opAuto=!0)}}return Mr(a.n)&&!a.op},c=()=>{const b=Va(a.n);return!!b&&!b.al},u=()=>a.n==="Flecha de Sangue",p=()=>a.criado?a.tipo==="area"&&!["circulo","quadrado"].includes(a.criado.ar.f)||a.tipo==="eu"?0:a.criado.al:a.lamina?9:!c()&&a.m||Vr(a.n)||(u()?1.5:a.n===la?7.5:["Arremessar Rocha","Cacos de Gelo"].includes(a.n)?15:["Absorção Sanguínea","Bênção de Aqua","Deteriorar Ferimento","Espelho Negro","Estouro Gélido","Chão Escorregadio","Nuvem de Neblina"].includes(a.n)?9:0)||(a.n==="Fissura no Ar"?15:a.n==="Invocar Espírito da Natureza I"?6:a.n==="Retorno"&&a.op?.mesmaOrigem?9:0);function m(b){if(!b||!a.de)return;const k=e(),A=ta(a.de,k),E=45*Math.round(Math.atan2(b.y/k-A.y-A.n/2,b.x/k-A.x-A.n/2)*4/Math.PI);return{f:"reta",R:4,ang:E,o:ws(A,E)}}const h=()=>a.criado?pi(a.criado.ar,a.de,a.pontos[0],e()):a.prancha?m(a.pontos[0]):Ce(a.n,a.de,a.pontos[0],e(),c()?a.m:null,a.op);function d(){if(a.lamina||a.prancha)return null;const b=Po(a.n);if(b?.c!=="Magia")return null;const k=a.de&&b.cont&&qr(V(a.de),b)||b.r,A=c()?(a.op?.forma==="cone"&&Va(a.n).alt?"Cone "+Va(a.n).alt.t:Va(a.n).t)+" m":u()?"1,5 m da vítima":["Flecha Gélida","Volí Tyfónas"].includes(a.n)?"Arma":a.n==="Passo Nebuloso"?"6 m":zn[a.n];return{r:a.r,m:a.m,baseR:k,baseM:A,tamanho:c()}}const x=()=>a.n==="Equinócio"&&!a.pontos.length;function M(b){const k=p();if(a.prancha||!k||c())return!0;if(a.n==="Chão Escorregadio"||a.n==="Estouro Gélido"){const[O,L,T]=Ce(a.n,a.de,b,e()).box;return ho(ta(a.de,e()),{x:O+Math.floor(T/2),y:L+Math.floor(T/2),n:1},k)}if(a.tipo==="ponto"||a.tipo==="guia"){const O={x:Math.floor(b.x/e()),y:Math.floor(b.y/e()),n:1};if(a.n==="Portal"){const L=a.pontos[0];return!L||L===b||a.pontos.length===2&&a.pontos[1]!==b?!0:ho({x:Math.floor(L.x/e()),y:Math.floor(L.y/e()),n:1},O,k)}return ho(ta(a.de,e()),O,k)}const A=Math.round(b.x/e()),E=Math.round(b.y/e());return ho(ta(a.de,e()),{x:A-1,y:E-1,n:2},k)}const y=()=>a.n==="Kettō"||qo(a.n)||Vr(a.n)||a.n==="Guardião do Refúgio"||p()>0,q=()=>a.criado?a.criado.qt:xf(a.n,V(a.de));function v(b,k=a.alvos[0]){if(a.n===Q){const E=pl(b,a.de,o.papel(),g.player.id);if(E)return E}if(!s(b)||a.n!==Q&&b.layer==="PROP"&&!V(b))return"Escolha uma criatura visível.";if(a.n===la){if(b.id===a.de.id)return"Escolha o token do ajudante, diferente do conjurador.";const E=si(b);if(E===null)return"Ative a barra de PV do ajudante antes de escolhê-lo.";if(E<=0)return"O ajudante precisa ter PV acima de zero."}if(a.n==="Kettō"&&(b.id===a.de.id||br(V(b))))return"Escolha outra criatura consciente.";if(a.lamina&&b.id===a.de.id||b.id===a.de.id&&["Guardião do Refúgio","Resposta Tática","Grito de Guerra"].includes(a.n))return"Escolha outra criatura.";const A=p();return u()&&!k?"":A&&!ho(ta(u()?k:a.de,e()),ta(b,e()),A)?"Escolha uma criatura a até "+A+" m.":qo(a.n)&&!qe(a.casas,ta(b,e()))?"Escolha dentro da área.":""}function z(){if(a.criado&&a.tipo==="grupo")return a.alvos.length+"/"+q()+" criaturas"+(p()?" · até "+p().toLocaleString("pt-BR")+" m":"")+". Toque para alternar.";if(a.criado&&a.tipo==="alvo"&&!a.alvos.length)return"Escolha uma criatura"+(p()?" a até "+p().toLocaleString("pt-BR")+" m":"")+".";if(a.n===Q)return a.alvos.length?"Ficha temporária em "+a.alvos[0].name+". A original volta ao fim.":a.pontos.length?"Criar uma miniatura na casa selecionada.":"Toque numa casa livre ou em uma miniatura sua a até "+p()+" m.";if(a.lamina)return"Lâmina · corte a 1,5 m ou arremesso até 9 m.";if(a.prancha)return a.pergunta?"A prancha atingiu uma criatura?":(a.resumo?a.resumo+" · ":"")+"Toque na direção do arremesso (linha de 6 m). Cancelar estilhaça a prancha.";if(a.n===la)return"Escolha o token do ajudante com PV acima de zero a até "+p().toLocaleString("pt-BR")+" m.";if(a.n==="Kettō")return"Escolha um adversário que possa ver ou ouvir.";if(a.n==="Armadura de Terra")return"Toque · escolha uma criatura sem armadura.";if(u())return a.alvos.length?a.alvos.length===1?"2/2 · A mesma vítima ou alvo a até "+p()+" m dela.":"Ataque → magia":"1/2 · Escolha a vítima do ataque.";if(a.n==="Segredo Viscoso")return"Escolha 2 ou mais aliados afetados pela magia.";if(a.n==="Sede Carmesim")return"Selecione a criatura viva que você atingiu.";if(a.n==="Absorção Sanguínea")return"Selecione a criatura ferida por você.";if(a.tipo==="area"&&a.resumo)return a.resumo;if(a.n==="Troca de Portais")return a.alvos.length+"/2 criaturas voluntárias a até "+p()+" m.";if(a.n==="Lanças de Terra")return a.alvos.length+"/3 lanças · até "+p()+" m. Pode repetir o alvo.";if(x())return"Escolha o centro a até "+p()+" m. Depois, até 3 criaturas.";if(a.n==="Guardião do Refúgio")return q()?"SAB · "+a.alvos.length+"/"+q()+" outras criaturas. Toque para alternar.":"Sem alvos. Confira o modificador de Sabedoria na ficha.";if(qo(a.n))return a.alvos.length+"/3 escolhidas · "+a.resumo;if(ii(a.n))return(a.n==="Resposta Tática"?"1 aliado":a.alvos.length+" selecionados")+" · até 9 m"}function w(){return!a.de||l()||a.editando||x()||a.alvos.length>q()?!1:a.n===Q?a.alvos.length+a.pontos.length===1:a.n===la?a.alvos.length===1:u()?a.alvos.length===2:a.n==="Segredo Viscoso"?a.alvos.length>=2:a.tipo==="eu"?!0:a.tipo==="guia"?!!a.pontos.length&&!!a.alvos.length:["ponto","area"].includes(a.tipo)?a.pontos.length===(a.n==="Portal"?2:1):a.alvos.length>=(a.n==="Troca de Portais"?2:1)}function I(b){const k=a.de?z()||(a.n==="Passo Nebuloso"?"Escolha uma casa livre e visível a até "+(a.m??6)+" m.":a.tipo==="eu"?"Confirme o efeito no próprio conjurador.":a.tipo==="area"?"Toque na área ou direção e confirme.":a.tipo==="ponto"?a.n==="Portal"?a.pontos.length%2===0?"Entrada: ponha o dedo na casa e deslize para o lado da entrada.":"Saída: ponha o dedo na casa e deslize para o lado da saída.":"Toque na casa de destino.":a.tipo==="guia"&&!a.pontos.length?"Escolha uma casa e depois uma criatura.":a.tipo==="grupo"?"Toque nos alvos. Repita para desmarcar.":"Toque no alvo e confirme."):"Toque no conjurador que você controla.",A=a.alvos.map(W=>W.name||"Alvo").join(", "),E=new Set(a.alvos.map(W=>W.id)),O=W=>a.de?a.tipo==="eu"||!s(W)?!1:a.n===Q?!v(W):!y()||x()||a.tipo==="area"||a.tipo==="ponto"?!0:!v(W)&&(a.tipo!=="grupo"||a.alvos.length<q()||E.has(W.id)):n(W),L=a.tokens.filter(O).map(W=>[W.id,(E.has(W.id)?"✓ ":"")+(W.name||"Sem nome")]),T=x()||["area","ponto"].includes(a.tipo)||a.tipo==="guia"&&!a.pontos.length,F=a.de?a.n===Q?"Miniatura":a.n===la?"Token do ajudante":u()?a.alvos.length?"Alvo da magia":"Vítima do ataque":T?"Área centrada ou orientada pelo token":"Alvo":"Conjurador",P=a.n===Q&&a.op?a.cm??(a.de?Or(V(a.de)):1):null,G=b||(a.n===Q?k:"")||[a.de?.name,y()?k:a.resumo||k,A].filter(Boolean).join(" · "),$=[a.op?.acerto===!0?"Acertou":a.op?.acerto===!1?"Só disparo":"",a.op?.fase,a.op?.besta,a.op?.mana].filter(Boolean).join(" · "),Y=[a.r!=null?a.r?a.r+" rod.":"Instantânea":"",a.m!=null?a.m+" m":""].filter(Boolean).join(" · ");w()||(a.custo=null),t.postMessage({acao:"estado",cm:P,besta:P?Ss({...a.op,cm:P}):null,pergunta:!!a.pergunta,rotulo:a.prancha?"Arremessar":"",custo:a.custo,saldo:a.saldo,aviso:b,modal:a.modal,id:a.id,n:a.n,pronto:w(),lista:L,etapa:F,extra:$,antes:l(),config:d(),msg:[Y,G].filter(Boolean).join(" · ")})}const S=async()=>{a?.previa&&(await g.scene.local.deleteItems(a.previa),a.previa=null,a.resumo=null)};async function j(b){if(await S(),a.de){a.pontos.some(P=>!M(P))&&(a.pontos=[],a.alvos=[],b="Fora do alcance. Escolha de novo a até "+p()+" m.");const k=e(),A=h(),E=A?Me(A):[],O=Ho(E,k),L=[];if(y()){a.tokens=await g.scene.items.getItems(s),a.casas=new Set(E.map($=>$.join(",")));const P=a.alvos.map($=>a.tokens.find(Y=>Y.id===$.id)),G=u()?P[0]&&!v(P[0],null)?P.filter($=>!v($,P[0])):[]:P.filter($=>!v($)).slice(0,q());G.length!==a.alvos.length&&(b="Seleção mudou. Confira os alvos antes de confirmar."),a.alvos=G}const T=new Set([a.de,...a.alvos.filter(P=>P.id!==a.de.id)]);if(E.length){y()||(a.tokens=await g.scene.items.getItems(s));const P=new Set(E.map(J=>J.join(","))),G=a.tokens.filter(J=>(J.layer!=="PROP"||V(J))&&qe(P,ta(J,k))),$=J=>{const ya=V(J);return ya&&ya.jog?.length?"pj":"npc"},Y=J=>!a.criado||a.criado.quem==="todos"||$(J)===$(a.de)==(a.criado.quem==="aliados"),W=qo(a.n)?a.alvos:G.filter(J=>(J.id!==a.de.id||!bn(A))&&Y(J));a.ids=W.map(J=>J.id),a.atingidos=W.length;for(const J of W)J.id!==a.de.id&&T.add(J);const Ea=xn(A.f,A.R*1.5),Ma=G.length+" na área · "+W.length+(W.length===1?" atingida":" atingidas");a.resumo=Ea+" · "+Ma;const ja=E.map(J=>J[0]),aa=(Math.min(...ja)+Math.max(...ja)+1)*k/2,xa=Math.min(...E.map(J=>J[1]))*k;[a.n+" · "+Ea,Ma].forEach((J,ya)=>{const uo=k*(ya?.21:.26),lt=uo*Math.max(18,J.length);L.push(Tt().id(a.id+":info"+ya).plainText(J).textType("PLAIN").width(lt).height(uo*1.45).fontSize(uo).fontWeight(700).textAlign("CENTER").textAlignVertical("MIDDLE").padding(0).fillColor(ya?"#ffdf87":"#fff8ec").strokeColor("#150a07").strokeWidth(uo*.1).position({x:aa-lt/2,y:xa-k*(ya?.31:.65)}).layer("TEXT").locked(!0).disableHit(!0).build())})}const F=(P,G,$)=>{for(let Y=0;Y<32;Y++)O.push([Y?_.LINE:_.MOVE,P+$*Math.cos(Y*Math.PI/16),G+$*Math.sin(Y*Math.PI/16)]);O.push([_.CLOSE])};for(const P of T){const G=ia(P,k);F(G.cx,G.cy,G.r*1.04)}if(!A)for(const P of a.pontos)F(P.x,P.y,k*.4);a.n==="Portal"&&a.pontos.forEach((P,G)=>{const $=a.arrasto?.i===G&&a.arrasto.lado||a.lados?.[G];$&&O.push(...Ne(P,$,G===1,k))}),a.arrasto?.lado&&a.arrasto.i===a.pontos.length&&O.push(...Ne(a.arrasto.c,a.arrasto.lado,a.arrasto.i===1,k)),await g.scene.local.addItems([...L,Yo().id(a.id).name("Prévia · "+a.n).layer("TEXT").locked(!0).disableHit(!0).commands(O).strokeColor("#ffdf87").strokeWidth(k*.035).fillColor("#f7be4a").fillOpacity(.15).build()]),a.previa=[a.id,...L.map(P=>P.id)]}I(b)}async function C(b=!0){if(!a)return;if(a.prancha&&!a.lancada)await na(a).catch(console.warn);else if(a.prancha&&a.pergunta)return X(!1);const{antes:k,modo:A,ferramenta:E,modal:O}=a;await S().catch(console.warn),a=null,await(O?g.modal:g.popover).close(go).catch(console.warn),E&&(b&&k&&k!==No&&(await g.tool.activateTool(k).catch(console.warn),A&&A!==go&&await g.tool.activateMode(k,A).catch(console.warn)),await g.tool.remove(No).catch(console.warn))}async function K(b){const k=b.criado&&Tn(b.criado);if(!k&&!Po(b.n)&&!b.hab&&!Object.hasOwn(mt,b.n))return;a&&await C();const A=!k&&b.n==="Kettō"?"ketto":b.hab||"",E=b.origem?await f(b.origem):null;if(b.origem&&!n(E))return g.notification.show("Escolha uma ficha que você controla.","WARNING");const O=k?{n:"✦ "+k.n,c:"Criado"}:Po(b.n)||{n:b.n,c:"Classe"},L=await g.scene.items.getItems(s);if(a={id:so(),n:O.n,hab:A,tipo:Of(O),de:E,alvos:[],pontos:[],tokens:L},k&&Object.assign(a,{criado:k,tipo:k.alvo==="area"?k.ar.f==="emanacao"?"eu":"area":k.qt>1?"grupo":"alvo"}),b.lamina){const F=O.n===Aa&&E&&us(V(E).efx?.find(P=>P.id===b.lamina));if(!F)return a=null,g.notification.show("Esta dança já terminou.","WARNING");Object.assign(a,{lamina:b.lamina,saldoLaminas:F,tipo:"alvo"})}if(b.prancha){if(O.n!==da||!E||!dt(V(E),b.prancha))return a=null,g.notification.show("Esta prancha já se desfez.","WARNING");const[F]=await g.scene.items.getItems([Xa(E.id,b.prancha)]);Object.assign(a,{prancha:b.prancha,tipo:"area",placa:F?{x:F.position.x,y:F.position.y}:Rt(E,e())})}const T={id:go,url:Wo("conjurar.html?id="+a.id),width:286,height:182};try{await g.popover.open({...T,anchorReference:"POSITION",anchorPosition:{left:10,top:64},transformOrigin:{horizontal:"LEFT",vertical:"TOP"},disableClickAway:!0,hidePaper:!0})}catch{a.modal=!0,await g.modal.open(O.c==="Magia"?{...T,height:380}:T)}if(!a.modal)try{a.antes=await g.tool.getActiveTool(),a.modo=await g.tool.getActiveToolMode().catch(()=>null),await g.tool.create({id:No,icons:[{icon:Wo("acao/area.svg"),label:"Escolher alvo"}],defaultMode:go}),a.ferramenta=!0,await g.tool.activateTool(No)}catch(F){console.warn(F),g.notification.show("Use a lista de criaturas para escolher o conjurador e os alvos.","WARNING")}await j()}async function U(b){if(!a||a.custo||a.pergunta||l()||a.editando)return;const k=s(b.target)?b.target.id:b.target?.attachedTo||b.target?.id;let A=k?await f(k):null;if(!s(A)&&b.pointerPosition){const E=b.pointerPosition;A=(await g.scene.items.getItems(s)).filter(L=>{const T=ia(L,e());return Math.hypot(E.x-T.cx,E.y-T.cy)<=T.r}).sort((L,T)=>T.zIndex-L.zIndex)[0]}if(a.de){if(a.n===Q&&s(A)){const E=v(A);if(E)return a.pontos=[],a.alvos=[],j(E);a.alvos=[A],a.pontos=[]}else if(x()||["ponto","area"].includes(a.tipo)||a.tipo==="guia"&&!a.pontos.length){const E=b.pointerPosition;if(!M(E))return I("Escolha um ponto a até "+p()+" m.");if(a.n===Q&&(a.alvos=[]),(a.n!=="Portal"||a.pontos.length===2)&&(a.pontos=[],a.lados=[]),a.pontos.push(a.tipo==="area"||x()?E:{x:(Math.floor(E.x/e())+.5)*e(),y:(Math.floor(E.y/e())+.5)*e()}),a.n==="Portal"){const O=a.pontos.length-1,L=a.pontos[O],T=ia(a.de,e());a.lados=(a.lados||[]).slice(0,O),a.lados[O]=b.lado||zf(O,L,{x:T.cx,y:T.cy},a.lados)}}else if(a.tipo!=="eu"){if(!s(A))return I("Toque em uma criatura visível.");if(y()&&v(A))return I(v(A));if(A.id===a.de.id&&["Presa Jurada","Olhar do Campeão"].includes(a.n))return I("Escolha outra criatura.");if(u())a.alvos.length?a.alvos[1]=A:a.alvos.push(A);else if(a.n==="Lanças de Terra"){if(a.alvos.length===q())return I("As três lanças já têm alvo. Use Voltar para trocar.");a.alvos.push(A)}else if(a.tipo==="grupo")if(a.alvos.some(E=>E.id===A.id))a.alvos=a.alvos.filter(E=>E.id!==A.id);else if(a.alvos.length<q())a.alvos.push(A);else return I("Limite de "+q()+" atingido. Desmarque um alvo para trocar.");else a.alvos=[A]}}else{if(!n(A))return I("Toque num token com ficha que você possa editar.");a.de=A}await j()}async function Z(b){const k=a.alvos[0],A=a.lamina;let E;await g.scene.items.updateItems([b.id],O=>{const L=O[0];if(!n(L))return;const T=V(L),F=Ki(T,A,a.saldoLaminas);if(!F)return;const P=ho(ta(L,e()),ta(k,e()),1.5);oo(T,{efx:F},Aa+" · "+(P?"corte":"arremesso")+" · "+(a.saldoLaminas-1)+"/3",g.player.id),L.metadata[D]=T,E={n:Aa,tok:b.id,mira:!0,alvos:[k.id],lamina:!0,corte:P}});try{if(!E)return g.notification.show("O saldo de lâminas mudou. Abra o painel novamente.","WARNING");await g.broadcast.sendMessage(Ja,E,{destination:"ALL"})}finally{await C()}}async function ea(b){const k=e(),A=m(a.pontos[0]),E=A?Me(A):[];if(!E.length)return I("Toque na direção do arremesso.");const O=([G,$])=>Math.hypot(G+.5-A.o[0],$+.5-A.o[1]),L=E.reduce((G,$)=>O($)>O(G)?$:G,E[0]),T={x:(L[0]+.5)*k,y:(L[1]+.5)*k},F=a.prancha;let P=!1;if(await g.scene.items.updateItems([b.id],G=>{const $=G[0],Y=V($);!n($)||!dt(Y,F)||(oo(Y,{efx:Y.efx.map(W=>W.id===F?{...W,solta:T,voando:!0}:W)},da+" · arremesso",g.player.id),$.metadata[D]=Y,P=!0)}),!P)return await C(),g.notification.show("Esta prancha já se desfez.","WARNING");a.lancada=!0,a.pergunta={fim:T},await S(),g.broadcast.sendMessage(Ja,{n:da,tok:b.id,mira:!0,el:"Terra",fase:"voo",pontos:[a.placa,T]},{destination:"ALL"}).catch(console.warn),I()}async function X(b){const{fim:k}=a.pergunta,A=a.prancha,E=a.de.id;await g.scene.items.updateItems([E],O=>{const L=O[0],T=V(L);if(!T||!dt(T,A))return;const F=b?T.efx.filter(P=>P.id!==A):T.efx.map(P=>P.id===A?(({voando:G,...$})=>$)(P):P);oo(T,{efx:F},da+(b?" · estilhaçou":" · no campo"),g.player.id),L.metadata[D]=T}).catch(console.warn),b&&g.broadcast.sendMessage(Ja,{n:da,tok:E,mira:!0,el:"Terra",fase:"estilhaca",pontos:[k]},{destination:"ALL"}).catch(console.warn),a.prancha=null,await C()}async function na(b){const k=b.prancha,A=b.de?.id;if(!k||!A)return;const[E]=await g.scene.items.getItems([Xa(A,k)]).catch(()=>[]),O=E?{x:E.position.x,y:E.position.y}:b.placa;let L=!1;await g.scene.items.updateItems([A],T=>{const F=T[0],P=V(F);!P||!dt(P,k)||(oo(P,{efx:P.efx.filter(G=>G.id!==k)},da+" · estilhaçou",g.player.id),F.metadata[D]=P,L=!0)}).catch(console.warn),L&&O&&g.broadcast.sendMessage(Ja,{n:da,tok:A,mira:!0,el:"Terra",fase:"estilhaca",pontos:[O]},{destination:"ALL"}).catch(console.warn)}async function H(b,k){const A=a.criado;a.de=b,await j();const E=h()||null,O=(E?a.ids||[]:k).slice(0,64),L=On(A,{alvos:O,area:E});let T="",F=!1,P="",G=[];if(await g.scene.items.updateItems([b.id],$=>{const Y=$[0];if(!n(Y))return;const W=V(Y);let Ea;try{Ea=L.mudar(W)}catch(ja){T=ja.message;return}P=Pn(A,W),G=W.mana;const Ma=P||L.texto;Object.keys(Ea).length?oo(W,Ea,Ma,g.player.id):W.hist=[{t:Date.now(),u:g.player.id,txt:Ma,m:[]},...W.hist||[]].slice(0,15),Y.metadata[D]=W,F=!0}),!F)return I(T||"Sem permissão para usar este efeito.");try{A.k&&await g.broadcast.sendMessage(Ja,{criado:!0,tok:b.id,k:A.k,el:A.el,n:A.n,mana:G,alvos:O,area:E},{destination:"ALL"}),P&&g.notification.show(P)}catch{g.notification.show("Falha ao transmitir a animação. O custo já foi pago.","WARNING")}finally{await C()}}async function ua(b){if(!!a.custo!=!!b)return;if(!w())return I();const k=await f(a.de.id);if(!n(k))return C();if(y()){a.de=k;const aa=a.alvos.length;if(await j(),aa!==a.alvos.length||!w())return a.custo=null,I("Confira os alvos antes de confirmar.")}const A=a.alvos.map(aa=>aa.id);if(A.length){const aa=await g.scene.items.getItems([...new Set(A)]);if(a.n===la&&v(aa[0]))return a.alvos=[],a.custo=null,j("O ajudante ficou indisponível. Escolha outro token.");if(A.some(xa=>!aa.some(J=>J.id===xa&&s(J))))return a.custo=null,I("Alvo indisponível. Volte e selecione novamente.")}if(a.lamina)return Z(k);if(a.prancha)return ea(k);if(a.criado)return H(k,A);const E=V(k),O=a.hab&&ye(E).find(aa=>aa.id===a.hab),L=Ui(a.n);if(!xr(E,a.n)||L&&E.app&&!E.app.monstro&&O?.id!==L)return I("Escolha essa habilidade no app da Ficha e sincronize o token.");if(a.hab&&!O)return I("Esta habilidade não está mais disponível.");if(!If(E,a.n))return I("Habilidade indisponível na ficha.");const T=Po(a.n)||{n:a.n,...mt[a.n]||ys(E,O)};if(Ji(E)&&/concentração/i.test(T.d||""))return I("Fúria impede concentração.");a.de=k;const F=a.pontos,P=h();if(a.n==="Kettō"&&(O?.id!=="ketto"||br(E)||A.length!==1||A[0]===k.id))return I("Kettō exige um Samurai consciente de nível 3 ou superior e um adversário.");const G=a.n==="Kettō"||a.n==="Segredo Viscoso"?0:mt[a.n]?1:a.r??(T.n==="Presa Jurada"?0:O&&dn(E,O)||T.cont&&(qr(E,T)||T.r)||0),$={id:so(),n:T.n,k:T.k,el:T.el,r:G,alvos:A,pontos:F,area:P,hab:a.hab};T.n==="Portal"&&a.lados?.length===2&&($.lados=a.lados.slice(0,2)),(mt[a.n]||O&&Object.hasOwn(ge,T.n))&&($.dirigido=!0),T.n===Aa&&($.laminas=3),u()&&($.ferido=A[0],$.alvos=[A[1]]),(T.n==="Deteriorar Ferimento"||T.n===da)&&($.por=g.player.id),a.op&&(Object.assign($,a.op),a.op.fase&&($.el=a.op.fase==="Dia"?"Luz":"Trevas"),a.op.mana&&($.el=a.op.mana)),a.m!=null&&($[c()?"tamanho":"alcance"]=a.m);const Y=T.n==="Kettō"||(a.r!=null?G>0:T.cont||G>0),W=T.n===Q&&Y;W&&Object.assign($,{cm:a.cm??Or(E),miniatura:!!A.length,espirito:A[0]});const Ea=T.n==="Passo Nebuloso",Ma=T.n==="Troca de Portais",ja=T.c==="Magia";if(ja){a.saldo=Number(E.pm);const aa=Qt(T,E,a.op);if(!b||b.referencia!==JSON.stringify(aa)||JSON.stringify(aa)!==JSON.stringify(a.custo))return a.custo=aa,I(b?"O foco ou a mana mudou. Confira o custo.":"")}if(ja||Y||O||Ea||Ma){let aa=!1,xa="",J=!1;const ya=e(),uo=Ma?[...new Set([k.id,...A])]:[k.id],lt=Ea||Ma?await g.scene.items.getItems(Ta=>["CHARACTER","MOUNT"].includes(Ta.layer)||!!V(Ta)):[],fr=Ta=>{const Da=Ta.find(oa=>oa.id===k.id);if(!n(Da))return;const Oa=V(Da),jo={};if(ja){const oa=Number(Oa.pm);a.saldo=oa;const va=Qt(T,Oa,a.op),fa=JSON.stringify(va);if(b.referencia!==fa||fa!==JSON.stringify(a.custo)){a.custo=va,xa="O foco ou a mana mudou. Confira o custo.";return}const To=wr(va,b.ajuste,b.manual);if(!To){xa="Confira o elemento e o ajuste.";return}if(!Number.isFinite(oa)||oa<To.final){xa="PM insuficientes para lançar a magia.";return}jo.pm=oa-To.final}if(O){if(!xr(Oa,T.n)||!ye(Oa).some(fa=>fa.id===O.id))return;const oa=Oa.rec?.find(fa=>fa.hab===O.id),va=_i(T.n);if(!oa||oa.v<va)return;jo.rec=Oa.rec.map(fa=>fa===oa?{...fa,v:fa.v-va,ajuste:(fa.ajuste||0)+1}:fa)}if(W){const oa=Ta.find(va=>va.id===$.espirito);if($.miniatura&&(xa=v(oa),xa))return;hl(oa,Da,$,Oa)}if(Y){const oa=(Oa.efx||[]).filter(va=>va.n!==T.n||!$.dirigido&&!["Kettō","Presa Jurada",Aa,la].includes(T.n));jo.efx=[...oa,$]}if(Ea||Ma){J=!0;const oa=Ma?A.map(ra=>Ta.find(Ca=>Ca.id===ra)):[Da];if(oa.some(ra=>!s(ra)||ra.layer==="PROP"&&!V(ra)||o.papel()!=="GM"&&(ra.locked||!ba(ra,V(ra),o.papel(),g.player.id)))){xa="Sem controle dos tokens. Peça ao mestre para realizar a ação.";return}const va=ta(Da,ya),fa=oa.map(ra=>ia(ra,ya)),To=Ma?fa.slice().reverse():[{cx:F[0].x,cy:F[0].y}],cr=lt.filter(ra=>!oa.some(Ca=>Ca.id===ra.id)).map(ra=>ta(ra,ya)),ur=[];for(const[ra,Ca]of oa.entries()){const pr=fa[ra],dr=To[ra],mr={x:Ca.position.x+dr.cx-pr.cx,y:Ca.position.y+dr.cy-pr.cy},Wa=ta({...Ca,position:mr},ya),Xt=Ma?ta(Ca,ya):Wa,hr=Pa=>Math.max(0,Xt[Pa]-va[Pa]-va.n+1,va[Pa]-Xt[Pa]-Xt.n+1);if(Ms(hr("x"),hr("y"))>(a.m??6)/1.5){xa="Fora do alcance de "+(a.m??6)+" m.";return}if(cr.some(Pa=>Pa.x<Wa.x+Wa.n&&Wa.x<Pa.x+Pa.n&&Pa.y<Wa.y+Wa.n&&Wa.y<Pa.y+Pa.n)){xa="Destino ocupado. Escolha outra casa.";return}cr.push(Wa),ur.push(mr)}Ea&&($.pontos=[{x:fa[0].cx,y:fa[0].cy},F[0]]),oa.forEach((ra,Ca)=>ra.position=ur[Ca])}return(ja||Y||O)&&(oo(Oa,jo,ja?T.n+" · −"+(Oa.pm-jo.pm)+" PM":T.n,g.player.id),Da.metadata[D]=Oa),aa=!0,!0};if(W){const Ta=wr(a.custo,b.ajuste,b.manual);if(!Ta||!Number.isFinite(a.saldo)||a.saldo<Ta.final)return I("Confira o gasto e o saldo de PM.");const Da=await bl(g,k,$,ya,fr);if(Da&&!aa)return a.custo=null,a.pontos=[],a.alvos=[],j(xa||Da)}else await g.scene.items.updateItems(uo,Ta=>{fr(Ta)});if(!aa&&J&&(a.custo=null),!aa)return I(xa||"Sem usos disponíveis ou sem permissão. Cancele a seleção.")}try{await g.broadcast.sendMessage(Ja,{...$,tok:k.id,mira:!0},{destination:"ALL"})}catch{await g.notification.show("Falha ao transmitir a animação. Confira os usos antes de repetir.","WARNING")}finally{a?.n==="Segredo Viscoso"&&g.notification.show("Segredo Viscoso: 1d4 de PV temporários para cada aliado escolhido.");const aa=ja&&ps(E,"Segredo Viscoso")&&(A.length>=2||P&&a.atingidos>=2);await C(),aa&&await K({n:"Segredo Viscoso",origem:k.id})}}t.onmessage=({data:b})=>i(async()=>{if(b.acao==="iniciar")return K(b);if(!(!a||a.id!==b.id)){if(a.custo)return b.acao==="pagar"?ua(b):b.acao==="voltar"?(a.custo=null,j()):b.acao==="sair"?C():I();if(a.pergunta)return b.acao==="atingiu"?X(!!b.sim):b.acao==="sair"?X(!1):I();if(b.acao==="opcao"&&l())return a.op=_e(a.n,b.op),j();if(b.acao==="cm"&&a.n===Q&&Ps(b.cm))return a.cm=b.cm,I();if(b.acao==="editar"&&d()){a.editando=!0;return}if(b.acao==="fechar")return a.editando=!1,I();if(b.acao==="ajustar"&&d())return a.editando=!1,b.r!==null&&(!Number.isInteger(b.r)||b.r<0||b.r>99999)?I("Duração inválida."):b.m!==null&&(!Number.isFinite(b.m)||b.m<=0||b.m>(c()?60:9999))?I("Alcance inválido."):(a.r=b.r,a.m=b.m&&c()?Math.max(1,Math.round(b.m/1.5))*1.5:b.m,ui.includes(a.n)&&(a.tipo=a.m?"alvo":"eu",a.m||(a.alvos=[])),j());if(b.acao==="escolher"){const k=await f(b.token);if(!s(k))return I("Token indisponível. Escolha outro.");const A=ia(k,e());return U({target:k,pointerPosition:{x:A.cx,y:A.cy}})}if(b.acao==="sair")return C();if(b.acao==="ok")return ua();b.acao==="voltar"?(a.alvos.length?a.alvos.pop():a.pontos.length?(a.pontos.pop(),a.lados=(a.lados||[]).slice(0,a.pontos.length)):Mr(a.n)&&a.op?a.op=null:!a.hab&&!a.lamina&&!a.prancha&&!a.criado&&(a.de=null),await j()):I()}});let pa=!1;return g.scene.items.onChange(b=>{if(a?.custo){const A=b.find(F=>F.id===a.de.id);if(!n(A))return i(()=>C());if(a.n===la){a.de=A;const F=b.find(P=>P.id===a.alvos[0]?.id);if(v(F)){const P=a;return a.custo=null,a.alvos=[],i(()=>a===P&&j("O ajudante ficou indisponível. Escolha outro token."))}}const E=V(A),O=Number(E.pm),L=Qt(Po(a.n),E,a.op),T=JSON.stringify(L)!==JSON.stringify(a.custo);(T||a.saldo!==O)&&(a.saldo=O,a.custo=L,I(T?"O foco ou a mana mudou. Confira o custo.":""));return}if(!a?.de||!a.resumo&&!y()||pa)return;pa=!0;const k=a;i(async()=>{if(pa=!1,a!==k||!a.de)return;const A=await f(a.de.id);if(!n(A))return C();a.de=A,await j()})}),g.scene.onReadyChange(()=>i(()=>C(!1))),g.tool.createMode({id:go,icons:[{icon:Wo("acao/area.svg"),label:"Confirmar conjuração",filter:{activeTools:[No]}}],cursors:[{cursor:"crosshair"}],onToolClick(b,k){return i(()=>U(k)),!1},onToolDragStart(b,k){if(!a?.de||a.n!=="Portal"||a.custo||!k.pointerPosition)return;const A=k.pointerPosition,E=e();a.arrasto={p:A,c:{x:(Math.floor(A.x/E)+.5)*E,y:(Math.floor(A.y/E)+.5)*E},i:a.pontos.length===2?0:a.pontos.length,lado:null}},onToolDragMove(b,k){const A=a?.arrasto;if(!A||!k.pointerPosition)return;const E=k.pointerPosition.x-A.p.x,O=k.pointerPosition.y-A.p.y,L=Math.hypot(E,O)>e()*.25?fi(E,O):null;if(String(L)!==String(A.lado)){A.lado=L;const T=a;i(()=>a===T&&a.arrasto===A&&j())}},onToolDragEnd(b,k){const A=a?.arrasto;A&&(a.arrasto=null,i(()=>U({pointerPosition:A.p,lado:A.lado})))},onToolDragCancel(){a?.arrasto&&(a.arrasto=null,i(()=>a&&j()))},onDeactivate(){const b=a;i(()=>a===b&&C(!1))},onKeyDown(b,k){k.key==="Escape"&&i(()=>C()),k.key==="Enter"&&i(()=>a&&ua())}})}const tr=ka+`
uniform float lado;
uniform float prog;
uniform float budget;
uniform float angulo;
float risco(float2 p,float2 a,float2 b){
  float2 d=b-a;
  return length(p-a-d*sat(dot(p-a,d)/dot(d,d)));
}
float2 gira(float2 p,float a){
  return float2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));
}
float4 laje(float2 p,float pulso){
  float2 borda=abs(p-float2(.015*p.y,.016*p.x))-float2(.46,.98);
  float d=max(borda.x,borda.y);
  float fundo=max(borda.x,abs(p.y-.083)-.98);
  float a=1.-smoothstep(0.,.016,min(d,fundo));
  float veios=min(min(risco(p,float2(-.26,-.6),float2(0.,-.2)),risco(p,float2(0.,-.2),float2(-.08,.3))),
    min(risco(p,float2(-.08,.3),float2(.2,.72)),risco(p,float2(.24,-.78),float2(.1,-.3))));
  float face=floor(5.*sin(p.y*11.+p.x*3.+.42*sin(13.*p.x)))*.009;
  float2 cel=floor(float2(32.,46.)*p);
  float grao=.062*(fract(dot(cel,float2(.75488,.56984)))-.5);
  float3 cor=mix(float3(.42,.32,.21)+face+grao,float3(.23,.14,.105),smoothstep(-.03,.008,d));
  cor+=float3(.46,.33,.19)*(brilho(d,.017)+.56*brilho(d+.056,.012));
  cor+=float3(.51,.44,.32)*(brilho(veios,.013)+pulso*brilho(veios,.066));
  return float4(min(cor,float3(1.))*a,a);
}
float4 poeira(float2 p,float t){
  float v=sino(t)*(.41*brilho(length(p*float2(1.,1.92))-.26-.99*sai(t),.083)
    +.34*fio(p.y,.26)*fio(p.x,.94));
  return float4(.85,.62,.37,1.)*v;
}
half4 main(float2 coord){
  float2 p=(coord/lado-.5)*3.6;
  float t=prog;
`,Sf=tr+`
  float u=sai(fase(t,.06,.87));
  float4 placa=laje(p+float2(0.,u*2.12-2.12+.087*sino(t)),sino(t))*(1.-smoothstep(.94,1.05,p.y));
  float4 po=poeira(p-float2(0.,.92),t);
  float grao=particulas((p-float2(0.,.87))*float2(1.,1.43),fase(t,.08,.84),budget);
  po+=float4(.83,.61,.32,1.)*grao;
  return half4(placa*(1.-sat(po.a))+po);
}`,Nf=tr+`
  float2 q=gira(p,-angulo);
  float2 b=gira(p,-mod(angulo+1.570796,3.141593)*sino(t));
  float4 placa=laje(b,sino(t));
  float linhas=brilho(abs(q.y)-.34-.035*sin(13.*q.x-27.*t),.021);
  float4 po=float4(.92,.71,.44,1.)*sino(t)*smoothstep(-1.76,-.61,q.x)*step(q.x,0.)*(.68*linhas+.38*fio(q.y,.41));
  return half4((placa+po*(1.-placa.a))*(1.-smoothstep(.91,1.,t)));
}`,Cf=tr+`
  float u=sai(fase(t,.08,.94));
  float4 cor=poeira(p,t);
  // Oito blocos da própria placa, com os mesmos veios nos pontos de corte.
  for(int i=0;i<8;i++){
    float j=float(i);
    float2 centro=float2(mod(j,2.)*.46-.23,floor(j*.5)*.49-.735);
    float2 desloca=centro*float2(2.5,.49)*u+float2(.18*sin(7.*j)*u,.49*t*t-.38*sino(t));
    float2 q=gira(p-centro-desloca,u*(j-3.5)*.91)/(1.-.67*u);
    float borda=max(abs(q.x)-.23,abs(q.y)-.245);
    if(borda<.01){
      float4 bloco=laje(q+centro,1.-t);
      bloco.rgb+=float3(.48,.28,.09)*brilho(borda,.023)*bloco.a;
      cor=mix(cor,bloco,bloco.a);
    }
  }
  return half4(cor*(1.-smoothstep(.53,1.,t)));
}`;function Rf(o,t,e,a){const r=3.6*e,i=n=>({x:n.x-r/2,y:n.y-r/2}),s={lado:r,camada:"PROP",uni:{lado:r,angulo:0}};if(o.fase==="estilhaca")return a.length?[{...s,shader:Cf,position:i(a[0]),ms:940}]:[];if(o.fase==="voo"){if(a.length<2)return[];const[n,f]=a,l=f.x-n.x,c=f.y-n.y;return s.uni.angulo=Math.atan2(c,l),[{...s,shader:Nf,position:i(n),ms:710,mover(u,p){const m=p*(2-p);u.position=i({x:n.x+m*l,y:n.y+m*c})}}]}return[{...s,shader:Sf,tok:t.id,position:i(Rt(t,e)),ms:1200}]}const bo=Math.PI*2,Sa=o=>Math.min(1,Math.max(0,o)),$f=o=>Number.isFinite(o?.x)&&Number.isFinite(o?.y),Re=(o,t)=>{const e=ia(o,t);return{x:e.cx,y:e.cy,r:e.r,id:o.id}},$t=(o,t=!0)=>o.map(([e,a],r)=>[r?_.LINE:_.MOVE,e,a]).concat(t?[[_.CLOSE]]:[]),ht=(o,t,e,a=0,r=bo,i=e)=>$t(Array.from({length:33},(s,n)=>{const f=a+(r-a)*n/32;return[o+e*Math.cos(f),t+i*Math.sin(f)]}),!1),Ua=(o,t,e,a,r)=>$t(o.map(([i,s])=>[t+r*(i*Math.cos(a)-s*Math.sin(a)),e+r*(i*Math.sin(a)+s*Math.cos(a))])),Lf=[[.58,0],[.23,-.106],[.26,-.032],[-.59,-.017],[-.74,0],[-.59,.017],[.26,.032],[.23,.106]],Df=[[.48,0],[.25,-.09],[.28,-.022],[-.31,-.022],[-.45,-.1],[-.56,-.08],[-.46,0],[-.56,.08],[-.45,.1],[-.31,.022],[.28,.022],[.25,.09]],se=[[.3,0],[-.12,-.11],[-.21,.04],[-.08,.12]],Br=[[.39,0],[.07,-.06],[.17,-.14],[-.1,-.12],[-.24,0],[-.1,.12],[.14,.14],[.08,.06]];function di(o,t,e,a){const r=Re(o,a),i=Array.isArray(t.pontos)?t.pontos.slice(0,2).filter($f):[],s=Array.isArray(t.alvos)?t.alvos.map(m=>e.get(m)).filter(Boolean).map(m=>Re(m,a)):[],n=Va(t.n),f=(t.n==="Névoa Congelante"||n?.f==="cone"&&Object.hasOwn(Ze,t.n))&&t.area?.f==="cone"&&t.area.o?.length===2&&Array.isArray(t.area.o)&&t.area.o.every(Number.isFinite)&&Number.isFinite(t.area.ang)&&{f:"cone",o:t.area.o,ang:t.area.ang,R:Math.max(1,Math.round((t.tamanho>0&&t.tamanho<=60?t.tamanho:n.t)/1.5))},l=Hn(t)||f||n&&(n.f==="reta"&&t.area&&t.area.f===n.f&&Number.isFinite(t.area.ang)&&Array.isArray(t.area.o)&&t.area.o.length===2&&t.area.o.every(Number.isFinite)?{f:n.f,R:Math.max(1,Math.round((t.tamanho>0&&t.tamanho<=60?t.tamanho:n.t)/1.5)),ang:t.area.ang,o:t.area.o,W:t.area.W,lado:t.area.lado}:Ce(t.n,o,i[0],a,t.tamanho,t));let c=[],u;if(l){if(l.f==="reta"&&n?.l&&(l.W=Math.max(1,Math.round(n.l/1.5))),c=Me(l),t.n==="Fissura II"&&l.f==="cone"){const[m,h]=l.o,d=([x,M])=>(x+.5-m)**2+(M+.5-h)**2;c.sort((x,M)=>d(x)-d(M))}c.length&&(u={x:a*(.5+c.reduce((m,h)=>m+h[0],0)/c.length),y:a*(.5+c.reduce((m,h)=>m+h[1],0)/c.length)})}const p=u?[u]:t.alvos?.length?s:Vf(i,r);return{de:r,cel:c,destinos:p,area:l,pontos:i}}function Vf(o,t){return o.length?o:[t]}const Ff=`
uniform float time;
uniform vec2 size;
uniform float fase;
uniform float2 direcao;
uniform float aberta;
uniform float ramos;
half4 main(float2 coord){
  if(aberta<.5)return half4(0.);
  vec2 p=coord/size;
  float t=time*1.3+fase;
  float onda=sin(p.x*9.0+t)+cos(p.y*11.0+t+sin(p.x*8.0))+sin(p.x*15.0+p.y*17.0-t);
  float grao=pow(max(0.0,sin(45.0*p.x+t)*cos(39.0*p.y+2.0*t)),8.0);
  float a=0.32+0.065*onda+grao*0.38;
  vec3 cor=mix(vec3(0.38,0.22,0.10),vec3(1.0,0.82,0.52),0.5+onda*0.15);
  vec2 q=2.*p-1.;
  float x=dot(q,direcao);
  float y=dot(q,vec2(-direcao.y,direcao.x))+.107*sin(9.*x)+.055*sin(17.*x);
  float veio=1.-smoothstep(.035,.15,abs(y));
  float degrau=1.-smoothstep(.0,.24,abs(y-.15));
  if(ramos>.5){
    float ramo=abs(abs(y)-max(0.,.49+.53*x+.084*sin(12.*x)));
    veio=max(veio,1.-smoothstep(.012,.11,ramo));
    degrau=max(degrau,.78*(1.-smoothstep(0.,.12,abs(ramo-.13))));
  }
  cor=mix(cor,vec3(.19,.087,.043),.91*veio)+vec3(.38,.27,.14)*degrau;
  a=min(.94,a+.56*veio+.26*degrau);
  return half4(half3(min(cor,vec3(1.))*a),half(a));
}`,Wr=o=>!Object.hasOwn(Na,o.n)&&(o.k==="arma"||o.k==="dv-ignis"||o.k==="dv-tonitrus"||o.n===Qa||o.n===Za),Hr=(o,t)=>Array.isArray(o.alvos)&&o.alvos[0]||t.id;function Ur(o,t,e,a,r,i,s,n){if(!e.efx?.length||i.efxv===!1)return;const f=new Map;for(const l of e.efx)!l.criado&&Wr(l)&&f.set(Hr(l,t),l.id);for(const l of e.efx){if(!l.criado&&Wr(l)&&f.get(Hr(l,t))!==l.id)continue;const c=di(t,l,a,r),{de:u,cel:p,destinos:m,area:h}=c,[d,x]=Ao(l.el,e.mana),M=t.id+":conj:"+l.id;if(l.criado){const v=s.get(t.id)||0;s.set(t.id,v+1),ve(o,{id:t.id},{mana:e.mana,efx:[l]},{cx:u.x,cy:u.y,r:u.r},i,v,M+":0");continue}if(no(l.n)){al(o,M,l,c,r,d);continue}if(Ie(l.n)){fl(o,M,l,c);continue}if(l.n===Q){n?.has(M)||Ml(o,M,l,c,r);continue}if(Object.hasOwn(Eo,l.n)){p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Ho(p,r),cor:d,borda:x,bw:.016*r,opac:.16,z:.2,camada:"DRAWING"}),af(o,M,l,c,r,a,n?.has(M));continue}if(Object.hasOwn(Ia,l.n)){p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Ho(p,r),cor:d,borda:x,bw:.016*r,opac:.16,z:.2,camada:"DRAWING"}),n?.has(M)||sf(o,M,l,c,r),l.n==="Portal"&&ci(l.lados)&&l.pontos?.length===2&&l.lados.forEach((v,z)=>o.push({id:M+":seta"+z,x:0,y:0,tipo:"forma",cmd:Ne(l.pontos[z],v,z===1,r),cor:z?"#e9b8ff":"#ffd98a",opac:.8,borda:"#1a0830",bw:r*.018,z:1.3}));continue}if(Object.hasOwn(St,l.n)){_l(o,M,l,m[0],r,p,h);continue}if(/^Fissura( I{1,2})?$/.test(l.n)){const v=(h?.ang||0)*Math.PI/180;for(const[z,[w,I]]of p.entries())o.push({fissura:M,atraso:Na.Fissura[0]*(z+.52)/p.length,id:M+":poeira:"+w+","+I,x:w*r,y:I*r,w:r,tipo:"aura",sksl:"poeira",uni:[{name:"aberta",value:1},{name:"ramos",value:+(l.n==="Fissura II")},{name:"fase",value:w*1.7+I*2.3},{name:"direcao",value:{x:Math.cos(v),y:Math.sin(v)}}],z:.2,camada:"DRAWING"});continue}if(l.n===Qa){n?.has(M)||kl(o,M,u,r);continue}if(l.n===Za){n?.has(M)||Rl(o,M,m[0],r);continue}if(Object.hasOwn(Na,l.n)){if(l.n===la&&(!l.alvos?.[0]||or(a.get(l.alvos[0]))))continue;n?.has(M)||gf(o,M,l,m[0],r);continue}if(p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Ho(p,r),cor:d,borda:x,bw:.016*r,opac:.16,z:.2,camada:"DRAWING"}),l.n===Ht){p.length&&Ol(o,M,p,r,h);continue}if(l.n===da)continue;const y=new Map(m.map(v=>[v.id||v.x+","+v.y,v]));let q=0;for(const v of y.values()){const z=v.id||v.x+","+v.y,w=s.get(z)||0;s.set(z,w+1);const I=v.r||(h?Math.max(.5,h.R*(h.f==="quadrado"?.45:.68)):.45)*r,S={cx:v.x,cy:v.y,r:I};if(l.n==="Passos Leves"){o.push({id:M+":pes",tok:v.id,tipo:"aura",sksl:"tornozelos",uni:[],x:v.x-1.5*I,y:v.y-1.5*I,w:I*3,z:1});continue}ve(o,{id:v.id},{mana:e.mana,efx:[l]},S,i,w,M+":"+q++)}}}function Gf(o,t,e,a,r,i,s,n,f){const[l,c]=n,u=Math.atan2(a.y-e.y,a.x-e.x),p=[],m=(x,M,y,q,v=.019,z=1)=>p.push({cmd:x,cor:M,preenchimento:y,borda:q,esp:v*r,op:z}),h=1-Sa((i-.74)/.26),d=Sa((i-.54)/.38);if(s.length&&m(Ho(s,r),l,.22,c,.015,h),/Absorção Sanguínea|Sede Carmesim|Deteriorar Ferimento/.test(o)){const x=o!=="Deteriorar Ferimento";for(let M=0;M<8;M++){const y=x?Sa((i-M*.036)*1.65):0,q=bo*M/8+y*4,v=r*(.36*(1-y)+.19*Math.sin(y*Math.PI)),z=a.x+(e.x-a.x)*y+v*Math.cos(q),w=a.y+(e.y-a.y)*y+v*Math.sin(q);m(Ua([[.21,0],[0,.075],[-.065,.045],[-.1,0],[-.065,-.05],[0,-.075]],z,w,x?u:q,r*.8),"#970c28",.94,"#ff7182",.015,h)}x&&m(ht(e.x,e.y,r*(.18+.48*d)),"#ff5161",.13,"#ffb7aa",.033,d*h)}else if(/Passos|Recuar|Rastrear/.test(o))for(let x=0;x<6;x++){const M=a.x+r*(x%2?.12:-.12),y=a.y+r*(.54-.18*x);m(Ua([[-.06,.14],[.05,.14],[.06,-.08],[.03,-.14],[-.04,-.14],[-.075,-.04]],M,y,x%2?.2:-.2,r),l,.8,c,.015,h*Sa(i*6-x*.72))}else if(/Flecha|Disparo|Tensionar|Cacos de Gelo/.test(o)){const x=/Gelo|Gélida/.test(o),M=/Sangue/.test(o),y=/Cacos/.test(o)?se:Df,q=o==="Cacos de Gelo"?7:1;for(let v=0;v<q;v++){const z=Sa((i-.09-v*.043)/.48),w=(v-(q-1)/2)*r*.14*(1-z),I=e.x+(a.x-e.x)*z-w*Math.sin(u),S=e.y+(a.y-e.y)*z+w*Math.cos(u)-Math.sin(z*Math.PI)*r*.34;m(Ua(y,I,S,u,r),M?"#b41034":l,.97,x?"#dbffff":c,.024,z===1?h*.45:1)}}else if(/Elétric|Eletricidade/.test(o)){const x=Sa(i*1.85),M=s.length?2:1,y=Array.from({length:19},(q,v)=>{const z=v/18*x*M,w=r*.12*Math.sin(v*9.3+Math.floor(i*14))*Math.sin(v*Math.PI/18);return[e.x+(a.x-e.x)*z-w*Math.sin(u),e.y+(a.y-e.y)*z+w*Math.cos(u)]});m($t(y,!1),l,0,l,.115,h),m($t(y,!1),l,0,c,.036,h)}else if(o===Ht&&s.length>=2){const x=f.ang*Math.PI/180,M=Math.cos(x),y=Math.sin(x),q=r/Math.max(Math.abs(M),Math.abs(y)),v=(s[0][0]+s[1][0]+1)*r/2-M*q/2,z=(s[0][1]+s[1][1]+1)*r/2-y*q/2,w=s.length/2*q,I=C=>{const K=[[_.MOVE,...C[0]]];for(let U=1;U<C.length;U++){const Z=C[U-2]||C[0],ea=C[U-1],X=C[U],na=C[U+1]||X;K.push([_.CUBIC,ea[0]+(X[0]-Z[0])/6,ea[1]+(X[1]-Z[1])/6,X[0]-(na[0]-ea[0])/6,X[1]-(na[1]-ea[1])/6,...X])}return K},S=Math.abs(M*y)>.49,j=(C,K)=>S?[v+M*C,z+y*C+K*.52]:[v+M*C-y*K,z+y*C+M*K];for(let C=0;C<3;C++){const K=Sa((i-.072*C)*1.78),U=Sa((i-.46-.035*C)*1.92),Z=[],ea=[],X=[];for(let H=0;H<=10;H++){const ua=H/10,pa=w*(U+(K-U)*ua),b=pa/r-3.65*i+.71*C,k=(C-1)*.59+.14*Math.sin(b*2.3)+.054*Math.sin(4*b+C),A=Math.sin(ua*Math.PI)*(.113+.055*Math.cos(b*3.1));Z.push(j(pa,r*(k-A))),ea.push(j(pa,r*(k+A))),X.push(j(pa,r*(k-.066-1.13*A)))}const na=h*Sa(K*3)*(1-U);m([...I(Z),...I(ea.slice().reverse()).slice(1),[_.CLOSE]],l,.76,"#a8efff",.009,.36*na),m(I(ea),l,0,"#f0ffff",.025,.88*na),m(I(X),l,0,"#c3faff",.014,.72*na)}}else if(s.length){const x=/cone|reta/.test(Va(o)?.f)?e:a,M=Math.max(...s.map(([q,v])=>Math.hypot((q+.5)*r-x.x,(v+.5)*r-x.y)),r),y=[];for(const[q,v]of s){const z=(q+.5)*r,w=(v+.5)*r,I=Sa((i-.42*Math.hypot(z-x.x,w-x.y)/M)*2),S=r*Math.sin(I*Math.PI);S<1||(/Flamejante|Ígnea/.test(o)?y.push(...Ua(Br,z,w,-Math.PI/2+.35*Math.sin(i*20+q),S*1.4)):/Gélido|Congelante|Escorregadio/.test(o)?y.push(...Ua(se,z,w-i*r*.18,i*5+q,S*1.4)):y.push(...ht(z,w,S*.32,0,bo,S*.19)))}m(y,l,.6,c,.022,h)}else{const x=Sa(i/.56),M=t==="cura"||t==="dv-aqua",y=e.x+(a.x-e.x)*x,q=e.y+(a.y-e.y)*x,z=/Sang|Carmesim|Ferimento/.test(o)?"#cf2147":l;if(t==="tele"||t==="invoca")for(let w=0;w<3;w++)m(ht(a.x,a.y,r*(.2+i*.47),w*bo/3+i*7,w*bo/3+i*7+1.85,r*.49),l,0,w===0?c:l,.05,h);else if(t==="escudo"||t==="dv-tharion")m(Ua([[-.39,-.29],[0,-.47],[.39,-.29],[.32,.19],[0,.53],[-.32,.19]],y,q,0,r),z,.45,c,.035,h);else if(M)for(let w=0;w<5;w++){const I=(i+w*.2)%1;m(Ua([[-1,-.3],[-.3,-.3],[-.3,-1],[.3,-1],[.3,-.3],[1,-.3],[1,.3],[.3,.3],[.3,1],[-.3,1],[-.3,.3],[-1,.3]],y+r*.38*Math.sin(w*5),q+r*(.5-I),0,r*.11),z,.9,c,.01,h*Math.sin(I*Math.PI))}else{const w=/Dobra|Magia|Aprimorar/.test(o)?6:t==="arma"?2:t==="transf"?5:4;for(let I=0;I<w;I++){const S=bo*(I/w+i*.74),j=r*(.13+.46*x);m(Ua(t==="arma"||/Ataque|Kiai|Golpe/.test(o)?Lf:t==="fraco"?se:Br,y+j*Math.cos(S),q+j*Math.sin(S),S+(t==="fraco"?Math.PI:Math.PI/2),r*.64),z,.78,c,.016,h)}}}return m(ht(a.x,a.y,r*(.1+.77*d)),l,0,c,.045,h*d),p}async function at(o,t,e,a,r,i,s){if(typeof t.n!="string"||!t.n||r.efxv===!1)return;yr(t.n)!==t.n&&(t={...t,n:yr(t.n)});const n=di(o,t,e,a),{de:f,destinos:l,cel:c,area:u}=n;if(!l.length)return;const p=Object.hasOwn(Ze,t.n),m=Object.hasOwn(Ds,t.n),h=Object.hasOwn(Ia,t.n),d=Object.hasOwn(Eo,t.n);if(no(t.n)||Ie(t.n)||t.n===Q||d||h||t.n===da||p||m||Object.hasOwn(Na,t.n)){const w=m?V(o)?.mana:null,I=no(t.n)?sl(t,n,a,Ao(t.el,V(o)?.surto?.el||V(o)?.mana)[0],r.qual==="desempenho"):Ie(t.n)?Ts(t,n):t.n===Q?ql(t,n,a):d?Zl(t,n,a):h?rf(t,n,a):t.n===da?Rf(t,o,a,n.pontos):m?[Il(t,f,l[0],a,w,Ao(t.el,w))]:p?$l(t,l[0],a,c,u):hf(t,f,l,a,c,u);if(!I.length)return;const S=I.map(j=>{const C=io().id(so()).name(t.n).effectType("STANDALONE").blendMode("SRC_OVER").width(j.largura??j.lado).height(j.altura??j.lado).position(j.position).layer(j.camada||(u?"DRAWING":"ATTACHMENT")).locked(!0).disableHit(!0).sksl(j.shader).uniforms(Oe({prog:0,budget:10,...j.uni}));return j.tok&&C.attachedTo(j.tok).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]),{item:C.build(),mover:j.mover,fase:j.fase,reserva:j.reserva}});if(S.length<=12||!no(t.n))return he(g.scene.local,S,I[0].ms,r.qual==="desempenho",i,s);for(let j=0;j<S.length&&!i?.aborted;j+=12)await he(g.scene.local,S.slice(j,j+12),I[0].ms,r.qual==="desempenho",i,s);return}if(Object.hasOwn(St,t.n)){if(t.n==="Deteriorar Ferimento"&&!t.espinhos&&t.r>0)return;const[w,I]=St[t.n],S=t.ferido&&e.get(t.ferido),j=Jl(t,f,l[0],a,c,u,S&&Re(S,a));if(!j)return;const C=io().id(so()).name(t.n).effectType("STANDALONE").blendMode("SRC_OVER").width(j.lado).height(j.lado).position(j.position).layer(u?"DRAWING":"ATTACHMENT").locked(!0).disableHit(!0).sksl(I).uniforms(Oe({prog:0,budget:10,...j.uni})).build();return gr(g.scene.local,C,t.encerrarAgua?640:w,r.qual==="desempenho",j.mover)}if(Object.hasOwn($r,t.n)){const[w,I]=$r[t.n],S=l[0],j=t.n==="Passos Leves"||t.n==="Retorno"&&!t.mesmaOrigem?S:f,{position:C,uni:K,lado:U,mover:Z}=jl(t.n,j,S,a),ea=io().id(so()).name(t.n).effectType("STANDALONE").blendMode("PLUS").width(U).height(U).position(C).layer("ATTACHMENT").locked(!0).disableHit(!0).sksl(I).uniforms(Object.entries(K).map(([X,na])=>({name:X,value:na}))).build();return gr(g.scene.local,ea,w,r.qual==="desempenho",Z,i,t.n==="Fissura no Ar")}const x=Ao(t.el,V(o)?.mana),M=w=>l.flatMap(I=>Gf(t.n,t.k,f,I,a,w,c,x,u)),y=so(),q=w=>w.cmd.length?w.cmd:[[_.MOVE,0,0],[_.LINE,0,0]],v=M(.01).map((w,I)=>Yo().id(y+":"+I).name(t.n).locked(!0).disableHit(!0).layer("ATTACHMENT").commands(q(w)).strokeColor(w.borda).strokeWidth(w.esp).strokeOpacity(w.op).fillColor(w.cor).fillOpacity(w.preenchimento*w.op).build()),z=v.map(w=>w.id);try{await g.scene.local.addItems(v);const w=performance.now();for(;performance.now()-w<1600;){const I=M((performance.now()-w)/1600);await g.scene.local.updateItems(z,S=>{for(const j of S){const C=I[Number(j.id.split(":").pop())];j.commands=q(C),j.style.strokeOpacity=C.op,j.style.fillOpacity=C.preenchimento*C.op}},!0),await new Promise(S=>setTimeout(S,r.qual==="desempenho"?115:40))}}finally{await g.scene.local.deleteItems(z)}}function Bf(o){const t=new Map;for(const e of o){const a=e.metadata[D];for(const r of a.efx||[])if(!(!r.dirigido||!r.alvos?.length)){if(r.criado){const i=Sn(r.valores);if(!Object.keys(i).length&&!r.aura)continue;for(const s of new Set(r.alvos))t.has(s)||t.set(s,[]),t.get(s).push({id:e.id+":"+r.id,n:r.n,fonte:e.id+":criado:"+r.n,origem:e.id,r:r.r,criado:!0,anim:"off",valores:i,...r.aura?{aura:r.aura}:{}});continue}if(!(!Object.hasOwn(ge,r.n)&&be(r.n)!=="Segredo Viscoso")&&!(r.hab==="pal-divina"&&Xi(a)))for(const i of new Set(r.alvos)){t.has(i)||t.set(i,[]);const s=e.id+":"+r.n;t.get(i).push({id:e.id+":"+r.id,n:r.n,fonte:s,origem:e.id,r:r.r,...r.k?{visual:{k:r.k,el:r.el}}:{},valores:ge[r.n]||{pvt:Math.max(1,Math.min(4,+r.dado||1))}})}}}return t}function Jr(o,t=[]){const e=o.temporarios||[];if(!t.length&&!e.some(n=>n.origem))return null;const a=new Set(o.dispensados||[]),r=e.filter(n=>!n.origem);let i=o.pv;for(const n of t){if(a.has(n.id))continue;const f=e.find(l=>l.id===n.id);if(!n.criado&&(be(n.n)==="Segredo Viscoso"||n.n==="Olhar do Campeão")){a.add(n.id);const{origem:l,...c}=n,u=r.findIndex(p=>p.fonte===n.fonte);u>=0&&r.splice(u,1),r.push(be(n.n)==="Segredo Viscoso"?{...c,r:0}:{...c,r:1,fimTurno:!0})}else!f&&!n.criado&&n.n==="Cura Acelerada"&&(i=Math.min(o.pvm,i+1)),r.push(n)}const s={};return JSON.stringify(r)!==JSON.stringify(e)&&(s.temporarios=r),a.size!==(o.dispensados||[]).length&&(s.dispensados=[...a].slice(-80)),i!==o.pv&&(s.pv=i,s.morte=null),Object.keys(s).length?s:null}function Wf(o,t,e){const a=Bf(t),r=o.player.id;if(!a.size&&!t.some(n=>n.metadata[D].temporarios?.some(f=>f.origem)))return;const i=n=>ba(n,n.metadata[D],e,r),s=t.filter(n=>i(n)&&Jr(n.metadata[D],a.get(n.id))).map(n=>n.id);if(s.length)return o.scene.items.updateItems(s,n=>{for(const f of n){const l=V(f);if(!l||!i(f))continue;const c=Jr(l,a.get(f.id));c&&(oo(l,c,"Efeito recebido",""),f.metadata[D]=l)}})}const Hf=(o,t,e)=>[e?_.LINE:_.MOVE,o,t],Uf=o=>o.concat([[_.CLOSE]]),$e=(o,t,e,a=28)=>Uf(Array.from({length:a},(r,i)=>{const[s,n]=Wt(o,i*360/a);return Hf(t+s,e+n,i)}));function Kr(o,t,e,a,r,i,s){const n=(e.cond||[]).filter(h=>s||!h.s);if(!n.length)return;const f=a.r,l={tok:t.id,x:a.cx,y:a.cy};if(i.efx){const d=["morrendo","inconsciente","envenenado","sangramento","amedrontado","confuso","contido","agarrado"].find(x=>n.some(M=>M.id===x));d&&o.push({...l,id:`${t.id}:efx`,tipo:"forma",cmd:vt(f*.97,f*1.05,0,360,72),cor:Zt(d).cor,borda:Zt(d).cor,bw:0,opac:.5,z:0,pulsa:d==="morrendo"})}if(!i.conds)return;const c=f*.15*i.texto,u=r+c*1.25,p=2.25*c/u*180/Math.PI,m=Math.max(1,Math.floor(200/p));n.forEach((h,d)=>{const x=Math.floor(d/m),M=d%m,y=u+x*c*2.3,q=M===0?0:(M%2?1:-1)*Math.ceil(M/2),v=270+q*p*(u/y),[z,w]=Wt(y,v),I=Zt(h.id);o.push({...l,id:`${t.id}:k${h.id}:i`,tipo:"img",url:`cond/${h.id}.png`,px:z,py:w,tam:c*2,z:7,opac:h.s?.6:1});const S=(j,C,K,U,Z)=>{o.push({...l,id:`${t.id}:k${h.id}:${j}e`,tipo:"forma",cmd:$e(c*.46,z+K,w+U,16),cor:Z,borda:"#1a0a05",bw:Math.max(1,f*.012),opac:1,z:8}),o.push({...l,id:`${t.id}:k${h.id}:${j}n`,tipo:"texto",txt:C,fs:c*.62,lado:"c",px:z+K,py:w+U,cor:"#ffffff",z:9})};h.r>0&&S("r",String(h.r),c*.72,c*.72,"#1f2a44"),I.v&&h.v>0&&S("v",String(h.v),-c*.72,c*.72,I.cor)})}function Jf(o,t,e,a,r,i){const s=i.cx-r.cx,n=i.cy-r.cy,f=Math.hypot(s,n)||1,l=s/f,c=n/f,u=r.cx+l*r.r*1.02,p=r.cy+c*r.r*1.02,m=i.cx-l*i.r*1.02,h=i.cy-c*i.r*1.02,d=Math.hypot(m-u,h-p),x=Math.max(1.5,r.r*.035),M={tok:null,x:0,y:0};if(!(d<=x*2)){if(e==="agarrao"){const y=r.r*.2,q=Math.max(2,Math.round(d/y)),v=[];for(let z=0;z<q;z++){const w=(z+.5)/q,I=u+(m-u)*w,S=p+(h-p)*w,j=Math.atan2(c,l)*180/Math.PI,C=d/q*.62,K=z%2?x*1.1:x*2.4;for(let U=0;U<=16;U++){const Z=U*22.5*Math.PI/180,ea=Math.cos(Z)*C,X=Math.sin(Z)*K,na=j*Math.PI/180;v.push([U?_.LINE:_.MOVE,I+ea*Math.cos(na)-X*Math.sin(na),S+ea*Math.sin(na)+X*Math.cos(na)])}}o.push({...M,id:t+":l",tipo:"linha",cmd:v,cor:a,w:x*.8,dash:[],z:10})}else if(e==="concentracao"){const y=Math.max(8,Math.round(d/(r.r*.08))),q=r.r*.08,v=r.r*.5,z=[];for(let w=0;w<=y;w++){const I=w/y,S=Math.sin(I*d/v*Math.PI*2)*q;z.push([w?_.LINE:_.MOVE,u+(m-u)*I-c*S,p+(h-p)*I+l*S])}o.push({...M,id:t+":l",tipo:"linha",cmd:z,cor:a,w:x,dash:[],z:10}),o.push({...M,id:t+":a",tipo:"forma",cmd:$e(x*2.2,u,p,12),cor:a,borda:a,bw:0,opac:.95,z:10}),o.push({...M,id:t+":b",tipo:"forma",cmd:$e(x*2.2,m,h,12),cor:a,borda:a,bw:0,opac:.95,z:10})}}}function Kf(o,{vinc:t,tokens:e,dpi:a,papel:r}){const i=new Map(e.map(n=>[n.id,n])),s=n=>n&&(n.visible||r==="GM");for(const n of t||[]){const f=i.get(n.de),l=ji(n.tipo);if(!s(f)||l.id!==n.tipo)continue;const c=ia(f,a);for(const u of n.para||[]){const p=i.get(u);u!==n.de&&s(p)&&Jf(o,`V${n.id}>${u}`,n.tipo,l.cor,c,ia(p,a))}}}const ca=new Map;let ie="",ne,Co=0,Lo=!1,le=!1;const Le=o=>JSON.stringify([o?.uid,o?.fid,o?.por]);let wt=new Set;const _f=(o,t)=>o?.app?.fid&&o.app.uid&&o.app.uid===t&&(!o.app.por||o.app.por===g.player.id||!wt.has(o.app.por)),er=(o,t=Ya()?.uid)=>_f(o,t)||o?.app?.fid&&!o.app.uid&&o.app.loc&&o.app.loc===g.player.id,Kt="ai-fichas",Xf="ficha:domapa",mi=()=>{try{const o=JSON.parse(localStorage.getItem(Kt));return o&&o.fichas?o:null}catch{return null}};let _r=0;function hi(){globalThis.localStorage?.getItem(Kt)&&(clearTimeout(_r),_r=setTimeout(()=>{const o=ca.size&&mi();o&&ir(o,Ya()?.uid).catch(()=>{})},120))}function Yf(o,t){const e=mi(),a=e&&e.fichas[o];if(!a||e.apagadas&&e.apagadas[o]>=(a.atualizado||0))throw Error("A ficha não está mais neste aparelho.");const r=t(a);e.fichas[o]=r,localStorage.setItem(Kt,JSON.stringify(e));const i=({foto:s,tkc:n,itim:f,...l})=>l;return localStorage.setItem(Xf,JSON.stringify({antes:i(a),x:i(r)})),Fn(r,e.custom)}const Lt=(o,t)=>er(o)&&Le(o.app)===t.chave;function rr(o){if(ie===o)return;ie=o,ne?.(),ne=null,Lo=!1;const t=++Co;if(!o||!Ya()?.live)return;const e=()=>{t===Co&&(Lo=!1,setTimeout(()=>{t===Co&&!Lo&&(ie="",rr(o))},3e4))};Rn(o,a=>{t===Co&&(Lo=!0,ir(a,o).catch(e))},e).then(a=>{t===Co?ne=a:a()}).catch(e)}async function sr(o,t,e,a=!1){ca.get(o)!==t||t.timer||t.gravando||await g.scene.items.updateItems([o],r=>r.forEach(i=>{const s=V(i);if(ca.get(o)!==t||!Lt(s,t)||t.timer||t.gravando||Pt(s)!==t.base)return;const n=e.atualizado||0;n<(s.app.at||0)||!a&&n===s.app.at||(Object.assign(s,As(e,s)),s.app.sinc=Date.now(),t.base=t.ultima=Pt(s),t.at=s.app.at,i.metadata[D]=s)}))}async function ir(o,t,e){if(Ya()?.uid!==t||!await g.scene.isReady())return;const a=new Map($n(o).map(r=>[r.id,r]));for(const[r,i]of ca){if(e&&r!==e)continue;const s=a.get(i.fid);if(s&&i.incompleta&&(s.atualizado||0)===i.at&&(await g.scene.items.updateItems([r],n=>{var l;const f=n[0]?.metadata?.[D];if(Lt(f,i)&&f.app.at===i.at&&(Array.isArray(f.app.foco)||(f.app.foco=Zi(s.foco)),(l=f.app).dados??(l.dados=an(s)),!Array.isArray(f.app.posturasSamurai)&&/Samurai/i.test(f.app.cls))){f.app.posturasSamurai=on(s).posturasSamurai;const c=As(s).rec.filter(u=>["ketto","kamae"].includes(u.hab)&&!f.rec?.some(p=>p.hab===u.hab));c.length&&(f.rec=[...f.rec||[],...c])}}),i.incompleta=!1),s&&i.velho&&(s.atualizado||0)===i.at&&!i.timer&&!i.gravando&&(await g.scene.items.updateItems([r],n=>{const f=n[0]?.metadata?.[D];Lt(f,i)&&f.app.at===i.at&&Object.assign(f.app,Ln(s))}),i.velho=!1),!(!s||!e&&(s.atualizado||0)<=(i.at||0))){if(i.gravando||i.timer){(!i.pendente||s.atualizado>=i.pendente.atualizado)&&(i.pendente=s);continue}await sr(r,i,s,!!e)}}}async function Qf(o,t){if(t.timer=null,t.gravando||ca.get(o)!==t)return;t.gravando=!0;let e=!1;try{const[a]=await g.scene.items.getItems([o]),r=V(a);if(!Lt(r,t)||ca.get(o)!==t)return;const i=Pt(r);if(t.base===i)return;const s=f=>{if(ca.get(o)!==t)throw Error("O vínculo mudou.");return Dn(f,r,t.base)},n=r.app.uid?await Vn(t.fid,s,r.app.uid):Yf(t.fid,s);if(ca.get(o)!==t)return;t.base=i,t.gravando=!1,t.ultima!==i?At(o,t):await sr(o,t,n,!0)}catch{e=!0,ca.get(o)===t&&At(o,t,5e3)}finally{t.gravando=!1,ca.get(o)===t&&!e&&t.ultima!==t.base&&!t.timer&&At(o,t),gi(o,t)}}function gi(o,t){if(!t.pendente||t.timer||t.gravando||ca.get(o)!==t)return;const e=t.pendente;t.pendente=null,e.atualizado>t.at&&sr(o,t,e).catch(()=>Jo())}function At(o,t,e=450){clearTimeout(t.timer),t.timer=setTimeout(()=>Qf(o,t),e)}function Dt(o){const t=new Set;let e=!1;const a=o.some(r=>r.metadata?.[D]?.app?.fid)&&Ya()?.uid||"";for(const r of o){if(!er(r.metadata?.[D],a))continue;const i=V(r);t.add(r.id);const s=Pt(i),n=ca.get(r.id);!n||Le(i.app)!==n.chave||i.app.at!==n.at?(clearTimeout(n?.timer),ca.set(r.id,{chave:Le(i.app),fid:i.app.fid,base:s,ultima:s,at:i.app.at,velho:(i.app.vf||0)<Nn,incompleta:!Array.isArray(i.app.foco)||!i.app.dados||/Samurai/i.test(i.app.cls)&&!Array.isArray(i.app.posturasSamurai)}),e=!0):s!==n.ultima&&(n.ultima=s,clearTimeout(n.timer),n.timer=null,!n.gravando&&s!==n.base?At(r.id,n):gi(r.id,n))}for(const[r,i]of ca)t.has(r)||(clearTimeout(i.timer),ca.delete(r));rr(o.some(r=>t.has(r.id)&&r.metadata[D].app.uid)?a:""),e&&(Jo(),hi())}async function Jo(o){if(!(!ca.size||!Ya()||le&&!o)){le=!0;try{const{B:t,uid:e}=await Cn();await ir(t,e,o)}catch{}finally{le=!1}}}async function gt(){if(!await g.scene.isReady())return Dt([]);Dt(await g.scene.items.getItems(o=>!!o.metadata?.[D]))}function Zf(){const o=t=>{const e=new Set((t||[]).map(r=>r.id)),a=[...wt].some(r=>!e.has(r))||[...e].some(r=>!wt.has(r));wt=e,a&&gt()};g.party.onChange(o),g.party.getPlayers().then(o).catch(()=>{}),g.scene.onReadyChange(t=>t?gt():Dt([])),g.broadcast.onMessage(Yi,async({data:t,connectionId:e})=>{const a=t?.tok;if(!a||!ca.has(a))return;const r=e===await g.player.getConnectionId()?{id:g.player.id,role:await g.player.getRole()}:(await g.party.getPlayers()).find(s=>s.connectionId===e);if(!r)return;const[i]=await g.scene.items.getItems([a]);er(V(i))&&Qi(i,r.role,r.id,r.id===g.player.id?Ya()?.uid:null)&&await Jo(a)}),addEventListener("storage",t=>{t.key===Kt&&hi(),t.key==="ai-obr:conta"&&(rr(""),gt())}),addEventListener("online",()=>Jo()),setInterval(()=>{Lo||Jo()},1e4),gt()}const ac=12e4;let ko="PLAYER",Vt="",De=jt(null),Io=null,nr=null,ot=!1,ma="",fe=null,ro=0,Do="",zt=0,Ve=null,Xr=Promise.resolve();function oc(o,t,e,a,r){const i=e==="GM",s=new Map(t.map(l=>[l.id,l])),n=o.lista[o.vez],f=o.lista.filter(l=>!l.tok||s.has(l.tok)).filter(l=>i||!l.tok||s.get(l.tok).visible).map(l=>{const c=s.get(l.tok),u=c&&V(c),p=!!(c&&u&&ba(c,u,e,a)),m=p&&!i,h={id:l.id,n:String(c&&c.name||l.n).slice(0,60),v:l.v??null};if((i||m)&&l.txt&&(h.txt=l.txt),(m||i&&u&&u.jog?.includes(a))&&(h.meu=1),i||m){const M=u?.app?.fid||l.fid;M&&(h.fid=M)}c&&!c.visible&&(h.oc=1),c&&c.type==="IMAGE"&&c.image?.url&&(h.img=c.image.url,(/^video\//.test(c.image.mime||"")||/\.(webm|mp4)(\?|$)/i.test(c.image.url))&&(h.vid=1));const d=Number(u?.pvm)||0,x=u?m?"tudo":za(c,u,e,r):"nada";return d>0&&x!=="nada"&&(h.fr=Math.max(0,Math.min(1,Math.round((Number(u.pv)||0)/d*100)/100)),x==="tudo"&&(h.pv=Number(u.pv)||0,h.pvm=d)),i&&u&&za(c,u,"PLAYER",r)!=="nada"&&(h.pub=1),h});return{papel:i?"GM":"PLAYER",rod:o.rod,vez:n?f.findIndex(l=>l.id===n.id):0,on:!!o.on,lista:f}}async function Fe(o){zt=0;const t=ma;if(!t||!ot||!Io)return;const e=ro,a=nr||await g.scene.items.getItems(Ae);if(e!==ro)return;const r=JSON.stringify({...oc(Io,a.filter(Ae),ko,Vt,De),rid:g.room.id,...Ve?{resp:Ve}:{}});if(!(r===Do&&!o)){Do=r;try{await we(t,{...JSON.parse(r),at:Date.now()})}catch{Do===r&&(Do=""),Ka(8e3)}}}let Yr=0;const Ka=(o=500)=>{const t=Date.now()+o;zt&&Yr<=t||(clearTimeout(zt),Yr=t,zt=setTimeout(Fe,o))};async function tc(){const o=ma;if(!(!o||!ot))for(const t of await Bn(o,g.room.id)){let e=!1;try{let a=null;if(t.op==="entra"&&t.fid){const r=(await g.scene.items.getItems(Ae)).filter(i=>V(i)?.app?.fid===t.fid);a=(r.find(i=>ba(i,V(i),ko,Vt))||r[0])?.id||null}e=await _n(t.op,{id:t.id,v:t.v,tok:a,n:t.n,b:t.b,fid:a?"":t.fid,papel:ko,eu:Vt})}catch(a){console.warn("[Iniciativa no app]",a)}Ve={cid:t.cid,ok:e?1:0,...e?{}:{m:t.op==="entra"?"Nenhum token seu nesta cena está vinculado a esta ficha.":"O mapa não deixou: só o mestre ou quem controla o token pode."}},Ka(50)}}function Vo(){const o=Ya(),t=ot&&o?.live?o.uid:"";if(t===ma)return;const e=++ro;ma=t,Do="",fe?.(),fe=null,t&&(Gn(t,()=>{Xr=Xr.then(()=>e===ro&&tc()).catch(a=>console.warn("[Iniciativa no app]",a))},()=>{e===ro&&setTimeout(()=>{e===ro&&(ma="",Vo())},3e4)}).then(a=>{e===ro?fe=a:a()}).catch(()=>{}),Ka(50))}function ec(o){nr=o,ma&&Io?.lista.length&&Ka()}async function rc(){ko=await g.player.getRole(),Vt=await g.player.getId(),De=jt(await g.room.getMetadata());const o=async t=>{ot=t,nr=null,t?(Io=kr(await g.scene.getMetadata()),Vo(),Ka()):(ma&&we(ma,{at:Date.now(),rid:g.room.id,saiu:1,lista:[]}).catch(()=>{}),Vo())};g.scene.onReadyChange(o),g.scene.onMetadataChange(t=>{const e=kr(t);JSON.stringify(e)!==JSON.stringify(Io)&&(Io=e,ma&&Ka(120))}),g.room.onMetadataChange(t=>{De=jt(t),ma&&Ka()}),g.player.onChange(t=>{t.role!==ko&&(ko=t.role,ma&&Ka())}),addEventListener("storage",t=>{t.key==="ai-obr:conta"&&Vo()}),addEventListener("online",()=>ma&&Fe(!0)),addEventListener("pagehide",()=>{ma&&ot&&we(ma,{at:Date.now(),rid:g.room.id,saiu:1,lista:[]}).catch(()=>{})}),setInterval(()=>{Vo(),ma&&Fe(!0)},ac),await g.scene.isReady()&&o(!0)}const Qr=o=>{const[t,e,a]=Xe(o);return{x:t,y:e,z:a}},bi=(o,t,e,a)=>Object.entries({k:0,...o,ca:Qr(t[0]),cb:Qr(t[1]),prog:e,opac:a}).map(([r,i])=>({name:r,value:Array.isArray(i)?{x:i[0],y:i[1]}:i})),Zr=(o,t)=>{const e=ia(o,t);return{x:e.cx/t,y:e.cy/t,r:e.r/t,id:o.id}};async function sc(o,t,e,a,r,i){if(r.efxv===!1||!ss(t.k))return;const s=Array.isArray(t.alvos)?[...new Set(t.alvos)]:[],n=is(t.area),f=s.map(c=>e.get(c)).filter(Boolean).map(c=>Zr(c,a));if(s.length&&!f.length&&!n)return;const l=Je(t.el,(V(o)||{}).mana);for(const[c,u]of Ri(t.k,Zr(o,a),f,n,ls))for(let p=0;p<u.length;p+=12)await he(g.scene.local,u.slice(p,p+12).map(m=>{const h=io().id(so()).name("Efeito criado").effectType("STANDALONE").blendMode("SRC_OVER").width(m.l*a).height(m.l*a).position({x:m.x*a,y:m.y*a}).layer(n&&m.sk!=="crv"?"DRAWING":"ATTACHMENT").locked(!0).disableHit(!0).sksl(ns(m.sk)).uniforms(bi(m.uni,l,0,1));return m.tok&&h.attachedTo(m.tok).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]),{item:h.build()}}),c,r.qual==="desempenho",i)}function ic(o,t,e,a,r,i){if(i.efxv!==!1)for(const s of e.efx||[]){if(!s.criado||!s.dirigido)continue;const n=t.id+":cr:"+s.id,f=ss(s.k)?s.k:"";let l=is(s.area);if(l){l.f==="emanacao"&&(l={...l,blk:ta(t,r)});const m=ls(l);o.push({id:n+":area",x:m.x*r,y:m.y*r,w:m.l*r,tipo:"aura",sksl:"cra-"+(f||"nevoa"),z:.2,camada:"DRAWING",uni:bi({...m.uni},Je(s.el,e.mana),i.qual==="desempenho"?.5:-1,f?.8:.45)})}const c=Object.values(s.valores||{}),u=c.some(m=>m>0)||!c.length&&f==="forca",p=c.some(m=>m<0)||!c.length&&f==="fraco";for(const m of(Array.isArray(s.alvos)?s.alvos:[]).slice(0,64)){const h=a.get(m);if(!h)continue;const d=ia(h,r),x=!l&&Object.hasOwn(tn,f),M=s.el||(e.mana||[])[0],y=x&&en.includes(M);Hs(o,h,{elementais:y?[{id:s.id,k:f,el:M}]:[],curaVisual:x&&f==="cura",barreiraVisual:x&&f==="escudo"?M||"Neutro":"",positivo:u,negativo:p},d,i),f&&!l&&!y&&ve(o,h,{mana:e.mana,efx:[{...s,criado:!x}]},d,i,0,n+":"+m)}}}let xi=[],Ko,N="PLAYER",B=150,sa=nn(),R=ds(),Fo={},as={m:1.5,u:"m",d:1};const Fa=new Map,nt=matchMedia("(pointer: coarse)"),ha=new Map;let bt=null,tt=[];const Ft=o=>(o.layer==="CHARACTER"||o.layer==="MOUNT"||o.layer==="PROP")&&o.metadata&&o.metadata[D];let Gt=new Map;function nc(o,t,e){const a=new Map,r=[],i=g.player.id,s=new Map,n=new Map;for(const f of t)(f.visible||N==="GM")&&s.set(f.id,f);for(const f of o){const l=e.get(f.id),c=za(f,l,N,sa);if(c==="nada"||!f.visible&&N!=="GM")continue;const u=ia(f,B),{hist:p,app:m,...h}=l,d=Ar(f,B,Ko),x=JSON.stringify([u,B,d,f.createdUserId,f.visible,h,m?.npc,m?.monstro]),M=Gt.get(f.id);if(x&&M?.chave===x){a.set(f.id,M),r.push(...M.itens),M.visual&&Ur(r,f,M.visual,s,B,R,n,ga);continue}const y=r.length,q=u.r,v=q*R.esp,z=q*R.dist,w=z+v,I=Math.max(1,q*.014),S=Xo(R.arco,40,170),j={tok:f.id,x:u.cx,y:u.cy,dx:u.cx-f.position.x,dy:u.cy-f.position.y},C=c==="pct"?"pct":c==="barra"?"barras":R.mostra,K=(H,ua,pa,b,k,A,E,O)=>{const L=b>0?Xo(pa/b,0,1):0,T=Mn(pa,b),F=R.ferida!==!1&&R.qual!=="desempenho"&&(H==="pv"||H==="pm")&&L>0?Math.max(0,1-2*L):0;if(r.push({...j,id:`${f.id}:${H}:f`,tipo:"barra",lado:ua,arco:S,ra:A,rb:E,fr:L,ritmo:F,cor:T==="critico"?gc(k):k,opac:R.opac,bw:I,trilho:R.cores.trilho,borda:T==="vazio"&&H==="pm"?"#7a7f8c":R.cores.borda,z:2}),O&&C!=="barras"){const P=C==="pct"?Math.round(L*100)+"%":O,G=q*.74,$=Math.min(q*.2*R.texto,G/(.72*P.length+.2));r.push({...j,id:`${f.id}:${H}:n`,tipo:"texto",txt:P,fs:$,w:G,lado:"c",px:(ua==="esq"?-1:1)*q*.6,py:E+q*.08,cor:bc(k,.45),z:6})}};l.semPv||K("pv","esq",l.pv,l.pvm,R.cores.pv,z,w,`${l.pv}/${l.pvm}${l.pvt>0?" +"+l.pvt:""}`),gs(f,l,N,sa,i)&&K("pm","dir",l.pm,l.pmm,R.cores.pm,z,w,`${l.pm}/${l.pmm}`);const U=v*.55,Z=v*.25;l.pvt>0&&K("pvt","esq",Math.min(l.pvt,l.pvm||l.pvt),l.pvm||l.pvt,R.cores.pvt,w+Z,w+Z+U,"");const ea={esq:l.pvt>0?1:0,dir:0};if((l.rec||[]).forEach(H=>{if(!H||H.hab||!(H.m>0))return;if(l.besta&&H.id==="besta"){K("rbesta","dir",H.v,H.m,H.cor,z,w,H.v+"/"+H.m);return}const ua=H.lado==="esq"?"esq":"dir",pa=w+Z+ea[ua]++*(U+Z);K("r"+H.id,ua,H.v,H.m,H.cor||"#d8b25a",pa,pa+U,"")}),R.selos&&c==="tudo"){const H=(z+w)/2,ua=q*.17*R.texto,pa=Math.max(1,q*.018);if(ln(f,l,N,sa,i)){r.push({...j,id:`${f.id}:ca:e`,tipo:"escudo",s:ua,rm:H,borda:R.cores.borda,z:5});const E=String(l.ca),O=ua*Math.min(1.02,2.09/Math.max(1,E.length));r.push({...j,id:`${f.id}:ca:n`,tipo:"texto",txt:E,fs:O,lado:"c",px:0,py:H-ua*.075,cor:"#fff8ec",z:6})}const b=(l.cont||[]).map((E,O)=>({c:E,i:O})).filter(({c:E})=>E.tk!==!1).slice(0,5),k=q*.12*R.texto,A=2.35*k/H*180/Math.PI;b.forEach(({c:E,i:O},L)=>{const T=270+(L-(b.length-1)/2)*A,[F,P]=Wt(H,T);r.push({...j,id:`${f.id}:c${E.id}:e`,tipo:"forma",cmd:hc(k,F,P),cor:fn(E,O),borda:"#1a0a05",bw:pa,opac:.95,z:5}),r.push({...j,id:`${f.id}:c${E.id}:n`,tipo:"texto",txt:String(E.v),fs:k*1.05,lado:"c",px:F,py:P,cor:"#ffffff",z:6})})}Oi(r,f,l,u,R,vt),ms(l,N,sa)&&Pi(r,f,l,u,R);const X=cn(l);Hs(r,f,X,u,R),In(r,f,X,u,R,vt),Si(r,f,X,u,R,vt);const na=N==="GM"||ba(f,l,N,i);Kr(r,f,zr(l,d,na),u,w+Z+Math.max(ea.esq,ea.dir)*(U+Z),R,na),a.set(f.id,{chave:x,itens:r.slice(y),visual:X.efx.length?X:null}),X.efx.length&&Ur(r,f,X,s,B,R,n,ga)}if(Ko.poeira.size)for(const f of s.values()){if(Ft(f)||f.layer==="PROP"||!Ar(f,B,Ko))continue;const l=ia(f,B);Kr(r,f,zr({},!0,!1),l,l.r,R,!1)}for(const f of o)s.has(f.id)&&za(f,e.get(f.id),N,sa)!=="nada"&&ic(r,f,e.get(f.id),s,B,R);return Gt=a,R.areas&&tt.length&&qn(r,{itens:tt,tokens:t,dpi:B,papel:N,fichas:e,enfeite:R.qual!=="desempenho"}),R.alvos&&Kf(r,{vinc:Fo[xe],tokens:t,dpi:B,papel:N}),r}const Go=new Map;let lc=0;function fc(o,t){for(const e of Go.keys())t.has(e)||Go.delete(e);for(const e of o){const a=t.get(e.id),r=Go.get(e.id),i={pv:a.pv,pvt:a.pvt,pm:a.pm,h:cc(a)};if(Go.set(e.id,i),r&&uc(e,a,r.h,i.h),!r||!R.flut)continue;const s=za(e,a,N,sa);if(s==="nada"||!e.visible&&N!=="GM")continue;const n=s==="pct"||s==="barra",f=i.pv+i.pvt-(r.pv+r.pvt),l=i.pm-r.pm;f&&et(e,n?f<0?"Dano!":"Cura!":`${f>0?"+":"−"}${Math.abs(f)} PV`,f<0?"#ff5a6a":"#5cf08e"),l&&gs(e,a,N,sa,g.player.id)&&et(e,n?l<0?"Mana!":"+Mana":`${l>0?"+":"−"}${Math.abs(l)} PM`,l<0?"#6aa8ff":"#9fd0ff",f?1:0)}}function cc(o){const t={};for(const e of[...o.rec||[],...o.cont||[]]){const a=e.hab&&xs(e.hab);a&&(t[e.id]={v:Number(e.v)||0,h:a,n:e.n,mx:e.m,ajuste:e.ajuste})}return t}function uc(o,t,e,a){if(!e||R.efxv===!1)return;const r=za(o,t,N,sa);if(!(r==="nada"||!o.visible&&N!=="GM"))for(const[i,s]of Object.entries(a)){const n=e[i];if(!n||n.ajuste!==s.ajuste||!(s.v<n.v))continue;const f=ys(t,s.h);at(o,{...f,n:Yt(t,s.h)},new Map,B,R).catch(console.warn),ki(o,{classe:no(Yt(t,s.h)),k:f.k,el:f.el,mana:t.mana,n:`${/^pal-/.test(s.h.id)?Yt(t,s.h):s.h.b||s.h.n}${s.mx!=null&&r==="tudo"?` ${s.v}/${s.mx}`:""}`})}}const qa=new Map;function Bo(o){for(const t of o)qa.set(t.id,t)}function Bt(o,t,e){const a=o.map(r=>qa.get(r));return g.scene.local.updateItems(a.every(Boolean)?a:o,t,e)}const Mo=new Map;function pc(o){return new Promise((t,e)=>{Mo.size||queueMicrotask(async()=>{const a=[...Mo.values()];if(Mo.clear(),!a.length)return;const r=a.map(i=>i.it);Bo(r);try{await g.scene.local.addItems(r),a.forEach(i=>i.ok())}catch(i){a.forEach(s=>{qa.delete(s.it.id),s.erro(i)})}}),Mo.set(o.id,{it:o,ok:t,erro:e})})}function yi(o){qa.delete(o);const t=Mo.get(o);if(t){Mo.delete(o),t.ok();return}g.scene.local.deleteItems([o]).catch(()=>{})}const Ge=[];let Be=!1;async function dc(){vi=performance.now();const o=Ge.splice(0),t=[...new Set(o.flatMap(e=>e.ids))];try{await Bt(t,e=>{const a=new Map(e.map(r=>[r.id,r]));for(const r of o)r.aplicar(r.ids.map(i=>a.get(i)).filter(Boolean))},o.every(e=>e.rapido)),o.forEach(e=>e.ok())}catch(e){o.forEach(a=>a.falha(e))}finally{Be=!1,Ge.length&&qi()}}let vi=-1/0;function qi(){Be||(Be=!0,setTimeout(dc,Math.max(0,1e3/30-(performance.now()-vi))))}function _t(o,t,e){return nt.matches?new Promise((a,r)=>{Ge.push({ids:o,aplicar:t,rapido:e,ok:a,falha:r}),qi()}):Bt(o,t,e)}let Ba=0;const co=new Set;function mc(){Ba++;for(const o of co)clearInterval(o);co.clear(),xo.clear();for(const o of _o.values())clearInterval(o);_o.clear(),yo.clear()}const xo=new Map;async function et(o,t,e,a=0,r=!1){if(!R.flut)return;const i=Ba,s=ia(o,B),n=s.r*(r?.34:.28)*R.texto,f=n*8,l=n*1.4,c=xo.get(o.id)||0;xo.set(o.id,c+1);const u=`${La}/f${++lc}`,p=s.cy-s.r*1.62-Math.max(a,c)*l*.95,m=Tt().id(u).name("Almas Impuras").attachedTo(o.id).layer("ATTACHMENT").locked(!0).disableHit(!0).disableAutoZIndex(!0).zIndex(30).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata({[Ke+"/f"]:1}).plainText(t).textType("PLAIN").width(f).height(l).fontSize(n).fontWeight(800).textAlign("CENTER").textAlignVertical("MIDDLE").fillColor(e).strokeColor("#000000").strokeOpacity(.9).strokeWidth(Math.max(1,n*.12)).padding(0).position({x:s.cx-f/2,y:p-l/2}).build();let h;const d=()=>{if(i!==Ba)return;co.delete(h);const z=xo.get(o.id);z>1?xo.set(o.id,z-1):xo.delete(o.id),yi(u)};try{await pc(m)}catch{return d()}if(i!==Ba)return;if(R.qual==="desempenho")return h=setTimeout(d,1300),co.add(h),h;const x=R.qual==="alta"?1500:1100,M=nt.matches?100:R.qual==="alta"?40:100,y=performance.now(),q=s.r*.5;let v=!1;h=setInterval(async()=>{if(v)return;v=!0;const z=Math.min(1,(performance.now()-y)/x),w=1-Math.pow(1-z,2),I=z<.6?1:1-(z-.6)/.4;await _t([u],S=>S.forEach(j=>{j.position={x:s.cx-f/2,y:p-l/2-q*w},j.text.style.fillOpacity=I,j.text.style.strokeOpacity=.9*I}),z<1).catch(()=>{}),v=!1,z>=1&&(clearInterval(h),d())},M),co.add(h)}const to=(o,t)=>(t.tok?o.attachedTo(t.tok):o).id(t.id).name("Almas Impuras").position({x:t.x,y:t.y}).layer(t.camada||"ATTACHMENT").locked(!0).disableHit(!0).disableAutoZIndex(!0).zIndex(t.z).visible(!0).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata({[Ke]:{tok:t.tok}}),hc=(o,t,e)=>Array.from({length:24},(a,r)=>{const[i,s]=Wt(o,r*15);return[r?_.LINE:_.MOVE,t+i,e+s]}).concat([[_.CLOSE]]);function kt(o,t){if(o.tipo==="texto"&&o.lado==="c"){const a=o.w||o.fs*4,r=o.fs*1.4;return to(Tt(),o).plainText(o.txt).textType("PLAIN").width(a).height(r).fontSize(o.fs).fontWeight(700).textAlign("CENTER").textAlignVertical("MIDDLE").fillColor(o.cor).strokeColor("#000000").strokeOpacity(.8).strokeWidth(Math.max(1,o.fs*.1)).padding(0).position({x:o.x+o.px-a/2,y:o.y+o.py-r/2}).build()}if(o.tipo==="texto"){const a=o.fs*6,r=o.fs*1.5;return to(Tt(),o).plainText(o.txt).textType("PLAIN").width(a).height(r).fontSize(o.fs).fontWeight(700).textAlign(o.lado==="esq"?"RIGHT":"LEFT").textAlignVertical("TOP").fillColor(o.cor).strokeColor("#000000").strokeOpacity(.85).strokeWidth(Math.max(1,o.fs*.12)).padding(0).position({x:o.x+o.px-(o.lado==="esq"?a:0),y:o.y+o.py}).build()}if(o.tipo==="barra"||o.tipo==="escudo"){const a=o.tipo==="barra",r=a?Di(o,t):Vi(o);return to(io(),o).effectType("STANDALONE").blendMode("SRC_OVER").width(r.w).height(r.h).position({x:r.x,y:r.y}).sksl(a?fs(o):Fi).uniforms(r.uni).build()}if(o.tipo==="aura")return to(io(),o).effectType("STANDALONE").width(o.w).height(o.h??o.w).sksl(Gi(o.sksl)?ns(o.sksl):no(o.sksl)?ze(o.sksl,!0):nl[o.sksl]||Bl[o.sksl]||Nl[o.sksl]||Jt[o.sksl]||it[o.sksl]||_s[o.sksl]||je[o.sksl]||st[o.sksl]||{[Qa]:zl,[Ht]:Tl,tornozelos:El,poeira:Ff,asas:Ci,efx:qs,divina:vs,ferida:Ni}[o.sksl]||En).uniforms(o.uni).build();if(o.tipo==="img"){const a=o.tam/B;return to(bs({width:128,height:128,url:new URL(o.url,location.href).href,mime:"image/png"},{dpi:128,offset:{x:64,y:64}}),o).position({x:o.x+o.px,y:o.y+o.py}).scale({x:a,y:a}).build()}const e=to(Yo(),o);if(o.tipo==="linha")return e.commands(o.cmd).fillOpacity(0).strokeColor(o.cor).strokeOpacity(.9).strokeWidth(o.w).strokeDash(o.dash||[]).build();if(o.tipo==="forma")return e.commands(o.cmd).fillColor(o.cor).fillOpacity(o.opac).strokeColor(o.borda).strokeOpacity(1).strokeWidth(o.bw).build();throw new Error("Desenho desconhecido "+o.tipo)}const gc=o=>{const t=parseInt(o.slice(1),16),e=a=>Math.min(255,(t>>a&255)+50);return"#"+(e(16)<<16|e(8)<<8|e(0)).toString(16).padStart(6,"0")},bc=(o,t)=>{const e=parseInt(o.slice(1),16),a=r=>Math.round((e>>r&255)*(1-t)+255*t);return"#"+(a(16)<<16|a(8)<<8|a(0)).toString(16).padStart(6,"0")},ce=new WeakMap;function xc(o){if(!ce.has(o)){const t=o.dx!==void 0;ce.set(o,JSON.stringify(t?{...o,x:o.dx,y:o.dy}:o))}return ce.get(o)}let ue=!1,pe=!1;const wa=new Map;let wo,xt,Ro,It=!1;function rt(){ha.clear(),lr([]),It=!1,Gt.clear(),wa.clear(),qa.clear()}const yc=gl(g,()=>N),vc=bf(g,()=>N),ga=new Map,We=new Set;let _a;function qc(o,t){const e=Xa(o,t);function a(r){return r.some(i=>i.id===e)||!r.find(i=>i.id===o)?.metadata?.[D]?.efx?.some(i=>i.id===t)}if(!(_a&&a(_a)))return new Promise(r=>{const i=g.scene.items.onChange(f=>{a(f)&&n()}),s=setTimeout(n,1200);function n(){clearTimeout(s),i(),r()}_a||g.scene.items.getItems([e,o]).then(f=>{a(f)&&n()}).catch(n)})}function Mc(o,t){if(!(ga.get(o)!==t||t.signal.aborted))return ga.delete(o),new Promise(e=>{We.add(e),Ra(wo||_a)})}let eo;const Mi=o=>o===Q||Object.hasOwn(Eo,o)||Object.hasOwn(it,o)||o===Qa||o===Za||o===la||$o(o)||Object.hasOwn(Jt,o);function wi(o){yc(o);const t=new Map;let e,a;function r(i,s,n,f=!1,l){if(R.efxv===!1||!i?.metadata?.[D]||!i.visible&&N!=="GM"||za(i,V(i),N,sa)==="nada")return;e??(e=new Map(o.filter(u=>u.visible||N==="GM").map(u=>[u.id,u])));const c=s.n===Q?"encerrarNatureza":Object.hasOwn(Eo,s.n)?"encerrarLuz":Object.hasOwn(it,s.n)?"encerrarTrevas":s.n===Za?"encerrarFogo":s.n===Qa?"encerrarVeloz":"encerrarTerra";return at(i,{...s,[c]:f},e,B,R,n,l)}for(const i of o)for(const s of i.metadata?.[D]?.efx||[]){if(!Mi(s.n))continue;const n=i.id+":conj:"+s.id;if(s.n===la&&s.alvos?.[0]){a??(a=new Map(o.map(m=>[m.id,m])));const p=a.get(s.alvos[0]);if(or(p)){vc(i,s,!p).catch(console.warn);continue}}let f;if(s.espirito&&s.n===Q){a??(a=new Map(o.map(m=>[m.id,m])));const p=a.get(s.espirito);if(p&&(p.visible||N==="GM")){const{cx:m,cy:h,r:d}=ia(p,B);f={x:m,y:h,r:d}}}if(t.set(n,{tok:i.id,e:s,ultimo:f}),!eo||eo.has(n)){ga.has(n)&&s.n===Aa&&eo?.get(n)?.e.laminas!==s.laminas&&(ga.get(n).abort(),ga.delete(n));continue}const l=new AbortController,c=$o(s.n)?void 0:()=>Mc(n,l),u=r(i,s,l.signal,!1,c);u&&(ga.set(n,l),$o(s.n)&&(l.inicio=performance.now()),u.catch(console.warn).finally(()=>{ga.get(n)===l&&(ga.delete(n),$o(s.n)||Ra())}))}if(eo){for(const[i,{tok:s,e:n,ultimo:f}]of eo)if(!t.has(i)){if(ga.get(i)?.abort(),ga.delete(i),n.n===Q&&n.espirito){f&&r(o.find(l=>l.id===s),{...n,alvos:[],pontos:[f]},void 0,!0)?.catch(console.warn);continue}n.n!==Aa&&!$o(n.n)&&r(o.find(l=>l.id===s),n,void 0,!0)?.catch(console.warn)}}eo=t}const Ai=Xl();let os=Promise.resolve();async function wc({t:o,e:t,alvo:e}){const a=g.player.id;if(!ba(o,V(o),N,a)||t.por!==a&&(N!=="GM"||(await g.party.getPlayers()).some(s=>s.id===t.por||s.role==="GM"&&s.id<a)))return;let r=!1;await g.scene.items.updateItems([o.id],i=>{const s=i[0],n=V(s);if(!n||!ba(s,n,N,a))return;const f=(n.efx||[]).filter(l=>l.id!==t.id||l.n!==t.n||l.alvos?.[0]!==e.id);f.length!==(n.efx||[]).length&&(s.metadata[D].efx=f,r=!0)}),r&&await g.broadcast.sendMessage(Ja,{tok:o.id,id:t.id,n:t.n,alvos:[e.id],mira:!0,espinhos:!0},{destination:"ALL"})}function zi(o){const{disparos:t,fins:e}=Ai(o);for(const a of t)os=os.then(()=>wc(a)).catch(console.warn);for(const{t:a,e:r}of e)(a.visible||N==="GM")&&za(a,V(a),N,sa)!=="nada"&&at(a,{...r,encerrarAgua:!0},new Map,B,R).catch(console.warn)}async function Ra(o){if(o?wo=o:Gt.clear(),ue){pe=!0;return}ue=!0;try{do{if(pe=!1,!It&&!await g.scene.isReady()){rt();continue}const t=wo;wo=null;const e=d=>d.layer==="CHARACTER"||d.layer==="MOUNT"||d.layer==="PROP",a=t||await g.scene.items.getItems(),r=a.filter(e);t||(wo||(_a=void 0),zi(r),wi(r)),Xn(r,N).catch(console.warn);const i=r.filter(Ft),s=Wf(g,i,N);s&&await s;const n=new Map;for(const d of i)n.set(d.id,V(d));xi=r.filter(d=>(d.visible||N==="GM")&&(d.layer!=="PROP"||Ft(d))).map(d=>{const x=n.get(d.id);return{...ta(d,B),token:d,id:d.id,z:x&&za(d,x,N,sa)!=="nada"?Jn(x):0}});const f=d=>!!d.metadata?.[Ot];tt=a.filter(f),Ko=Kn([...i,...tt],B,N==="GM"),fc(i,n);const l=nc(i,r,n),c=new Map;for(const d of l)c.set(d.id,d);if(!It||!t){const d=await g.scene.local.getItems(y=>y.metadata?.[Ke]),x=new Set(d.map(y=>y.id));for(const y of wa.keys())x.has(y)||(wa.delete(y),qa.delete(y),Fa.delete(y));const M=d.filter(y=>y.type==="PATH"&&["barra","escudo"].includes(c.get(y.id)?.tipo));if(M.length){await g.scene.local.deleteItems(M.map(y=>y.id));for(const y of M)wa.delete(y.id),x.delete(y.id),qa.delete(y.id)}Bo(d.filter(y=>x.has(y.id)));for(const y of x)wa.has(y)||wa.set(y,null);It=!0}const u=[...wa.keys()].filter(d=>!c.has(d)&&!yo.has(d)).filter(d=>!d.endsWith(":aura")||R.qual==="desempenho"?!0:(yo.add(d),de(d,1,0,()=>{yo.delete(d),wa.delete(d),yi(d)}),!1)),p=[],m=[];for(const d of l){const x=xc(d);wa.has(d.id)?yo.has(d.id)?(yo.delete(d.id),de(d.id,.3,1)):wa.get(d.id)!==x&&m.push(d):p.push(d),wa.set(d.id,x)}if(u.forEach(d=>{ha.delete(d),wa.delete(d),qa.delete(d),Fa.delete(d)}),u.length&&await g.scene.local.deleteItems(u),p.length){const d=p.map(x=>{const M=kt(x);return x.id.endsWith(":aura")&&(M.uniforms=M.uniforms.map(y=>y.name==="ativ"?{...y,value:0}:y)),x.fissura&&ga.has(x.fissura)&&(M.uniforms=M.uniforms.map(y=>y.name==="aberta"?{...y,value:0}:y)),M});await g.scene.local.addItems(d),Bo(d),p.forEach((x,M)=>{if(!x.fissura||!d[M].uniforms.some(q=>q.name==="aberta"&&!q.value))return;const y=ga.get(x.fissura)?.inicio;setTimeout(()=>{qa.get(x.id)===d[M]&&_t([x.id],q=>{for(const v of q)v.uniforms.find(z=>z.name==="aberta").value=1},!1).catch(console.warn)},Math.max(0,(y??0)+x.atraso-performance.now()))}),p.filter(x=>x.id.endsWith(":aura")).forEach(x=>de(x.id,0,1)),p.forEach(x=>x.tipo==="barra"&&Fa.set(x.id,x.fr))}const h=m.filter(d=>d.tipo==="barra"&&qa.has(d.id)&&qa.get(d.id).sksl!==fs(d));if(h.length){const d=h.map(x=>kt(x,Fa.get(x.id)??x.fr));h.forEach(x=>ha.delete(x.id)),await Promise.all([g.scene.local.deleteItems(d.map(x=>x.id)),g.scene.local.addItems(d)]),Bo(d)}if(m.length){const d=m.filter(x=>x.tipo!=="barra"||!Ac(x));if(d.length){const x=new Map(d.map(v=>[v.id,kt(v)])),M=[...x.keys()],y=M.filter(v=>v.startsWith("P")),q=M.filter(v=>!v.startsWith("P"));q.length&&await Bt(q,v=>v.forEach(z=>ts(z,x.get(z.id)))),y.length&&await Bt(y,v=>v.forEach(z=>ts(z,x.get(z.id))),!0),Bo(x.values())}}lr(l)}while(pe)}catch(t){rt(),console.warn("[Almas Impuras] barras:",t)}ue=!1;for(const t of We)t();We.clear()}function ts(o,t){o.position=t.position,o.zIndex=t.zIndex,o.visible=t.visible,t.commands&&(o.commands=t.commands,o.style=t.style),t.text&&(o.text=t.text),t.image&&(o.image=t.image,o.scale=t.scale),t.uniforms&&(o.uniforms=t.uniforms,o.width=t.width,o.height=t.height)}async function ki(o,t){const e=ia(o,B),a=Ao(t.el,t.mana);if(t.n&&et(o,String(t.n).slice(0,24),a[1],0,!0),R.qual==="desempenho"||t.classe||no(t.n))return;const r=e.r*1.7,i=`${La}/fxi:${o.id}:${Date.now()}`,s=to(io(),{tok:o.id,id:i,x:e.cx-r,y:e.cy-r,z:.4}).effectType("STANDALONE").width(2*r).height(2*r).sksl(mn(t.k)==="divina"?vs:qs).uniforms(hn(t.k,a,0,e.r/r,1)).build(),n=Ba;s.metadata={};try{await g.scene.local.addItems([s])}catch{return}if(n!==Ba)return;const f=performance.now(),l=R.qual==="alta"?40:80,c=setInterval(()=>{const u=Xo((performance.now()-f)/gn,0,1);g.scene.local.updateItems([i],p=>p.forEach(m=>{m.uniforms=m.uniforms.map(h=>h.name==="prog"?{...h,value:u}:h)}),u<1).catch(()=>{}),u>=1&&(clearInterval(c),co.delete(c),g.scene.local.deleteItems([i]).catch(()=>{}))},l);co.add(c)}const _o=new Map;function de(o,t,e,a){if(clearInterval(_o.get(o)),R.qual==="desempenho"){a&&a();return}const r=performance.now(),i=900,s=setInterval(()=>{const n=Xo((performance.now()-r)/i,0,1),f=t+(e-t)*(1-Math.pow(1-n,3));g.scene.local.updateItems([o],l=>l.forEach(c=>{c.uniforms&&(c.uniforms=c.uniforms.map(u=>u.name==="ativ"?{...u,value:f}:u))}),n<1).catch(()=>{}),n>=1&&(clearInterval(s),_o.delete(o),a&&a())},50);_o.set(o,s)}const yo=new Set;let He=null;function Ac(o){const t=Fa.get(o.id);if(ha.delete(o.id),t==null||t===o.fr)return Fa.set(o.id,o.fr),!1;const e=R.qual==="alta";return ha.set(o.id,{p:o,de:t,inicio:performance.now(),dur:e?480:R.qual==="equilibrado"?360:280,rastro:e&&t>o.fr,base:kt(o,t),primeiro:!0}),He===null&&(He=setTimeout(Ii,0)),!0}async function zc(o){const t=new Map(o.map(r=>[r.id,r])),a=(await g.scene.local.getItems([...t.keys()])).filter(r=>{const i=t.get(r.id);if(!i||qa.get(r.id)!==i||ha.has(r.id))return!1;const s=r.uniforms?.find(f=>f.name==="nivel")?.value,n=i.uniforms.find(f=>f.name==="nivel").value;return!s||Math.abs(s.x-n.x)>1e-6||s.z!==0});a.length&&await g.scene.local.updateItems(a,r=>{for(const i of r)i.uniforms=t.get(i.id).uniforms},!1)}async function Ii(){const o=performance.now(),t=[...ha.keys()],e=Ba,a=t.every(i=>{const s=ha.get(i);return!s.repetir&&o-s.inicio<s.dur}),r=[];try{t.length&&await _t(t,s=>{if(e!==Ba)return;const n=performance.now();for(const f of s){const l=ha.get(f.id);if(!l)continue;const{p:c,de:u,base:p}=l,m=Xo((n-l.inicio)/l.dur,0,1),h=m===1?c.fr:c.fr+(u-c.fr)*(1-m)**3,d=p.uniforms.slice(0,3);d.push(Bi(h,m===1?h:u,l.rastro?.85*(1-m):0)),l.primeiro&&(f.position=p.position,f.width=p.width,f.height=p.height),f.uniforms=d,r.push({a:l,fr:h,u:d,fim:m===1&&!a})}},a);const i=[];for(const{a:s,fr:n,u:f,fim:l}of r){const c=s.p.id;ha.get(c)===s&&((s.primeiro||l)&&qa.set(c,{...s.base,uniforms:f}),s.primeiro=!1,s.repetir=!1,Fa.set(c,n),l&&(ha.delete(c),i.push(qa.get(c))))}i.length&&zc(i).catch(s=>console.warn("[Almas Impuras] fim das barras",s))}catch(i){if(e!==Ba)return;for(const{a:s}of r){const n=s.p.id;if(ha.get(n)===s){if(!s.repetir){s.repetir=!0;continue}ha.delete(n),Fa.delete(n),wa.set(n,null)}}r.length||rt(),console.warn("[Almas Impuras] transição",i)}finally{const i=nt.matches?1:R.qual==="alta"?33:50;He=ha.size?setTimeout(Ii,Math.max(1,i-(performance.now()-o))):null}}let yt=new Map,me=!1;function lr(o){if(yt=new Map(o.filter(t=>t.pulsa&&R.qual==="alta").map(t=>[t.id,t])),!yt.size){clearInterval(bt),bt=null;return}bt===null&&(bt=setInterval(async()=>{if(me)return;me=!0;const t=performance.now();try{await _t([...yt.keys()],e=>{for(const a of e)yt.get(a.id)&&(a.style.fillOpacity=.4+.25*Math.sin(t*2*Math.PI/3200))},!0)}catch{}finally{me=!1}},nt.matches?270:120))}const Ue=o=>new URL(o,location.href).href;let es=0;async function Ei(o){o!==es&&(es=o,await g.contextMenu.create({id:La+"/painel",icons:[{icon:Ue("icone.svg"),label:"Almas Impuras",filter:{every:[{key:["metadata",D],value:void 0,operator:"!="}]}}],embed:{url:Wo("painel.html"),height:o}}))}let Et;async function rs(o,t){try{o!==void 0&&(Et=o),Et??(Et=await g.player.getSelection()||[]);const e=Et[0],a=e?t?t.find(n=>n.id===e):(await g.scene.items.getItems([e]))[0]:null,r=a&&V(a);if(!r)return;const i=ba(a,r,N,g.player.id),s=za(a,r,N,sa);await Ei(hs(r,i,(s==="pct"||s==="barra")&&!i,i?ye(r).length:0,i?Ti(r):0))}catch{}}async function kc(){await Ei(hs(cs(),!0,!1)),await g.contextMenu.create({id:Ir,icons:[{icon:Ue("bolsa.svg"),label:"Equipamentos",filter:{max:1,every:[{key:["metadata",D,"app"],value:void 0,operator:"!="}]}}],onClick(o){const t=o.items[0];t&&g.modal.open({id:Ir,url:Wo("itens.html?tok="+encodeURIComponent(t.id)),width:440,height:600})}}),await g.contextMenu.create({id:La+"/ativar",icons:[{icon:Ue("icone.svg"),label:"Ativar ficha de Almas Impuras",filter:{every:[{key:"type",value:"IMAGE"},{key:"layer",value:"MAP",operator:"!="},{key:["metadata",D],value:void 0}],permissions:["UPDATE"]}}],async onClick(o){await g.scene.items.updateItems(o.items.map(t=>t.id),t=>t.forEach(e=>{e.metadata[D]||(e.metadata[D]=sn(N,g.player.id))})),g.notification.show("Ficha de Almas Impuras ativada. Toque de novo no token para abrir o painel.","SUCCESS")}})}async function Ic(o){const t=(o||[]).filter(e=>e.metadata&&e.metadata[Ot]&&(N==="GM"||e.metadata[Ot].por===g.player.id)&&yn(e,B));t.length&&await g.scene.items.updateItems(t.map(e=>e.id),e=>e.forEach(a=>vn(a,B))).catch(()=>{})}g.onReady(async()=>{N=await g.player.getRole(),await kc(),Zf(),rc();const o=s=>{sa=jt(s)};o(await g.room.getMetadata()),g.room.onMetadataChange(s=>{const n=JSON.stringify(sa);o(s),JSON.stringify(sa)!==n&&Ra()}),g.player.onChange(async s=>{s.role!==N&&(N=s.role,Ra()),rs(s.selection)});const t=async()=>{try{const s=await g.scene.grid.getScale();as={m:s.parsed.multiplier,u:s.parsed.unit,d:s.parsed.digits}}catch{}},e=Yn(g,{tag:La+"/efxaura/desenho",prefixo:La+"/efxaura:",de:s=>{const n=s.metadata?.[D];return!n||R.efxv===!1||za(s,V(s),N,sa)==="nada"?null:Wn(n)}});e.papel=N;const a=async s=>{s?(e.dpi=await g.scene.grid.getDpi(),e.papel=N,e.limpa().then(()=>e.aplica()).catch(console.warn)):e.feitos.clear(),s||(_a=void 0,eo=void 0,ga.clear(),Ai([]),mc(),Li(),Et=void 0),s?(B=await g.scene.grid.getDpi(),await t(),Fo=await g.scene.getMetadata(),Ra(),g.scene.items.getItems().then(n=>{r(n,N,B),i(n,N,B)}).catch(()=>{}),N==="GM"&&Fo[vr]&&g.scene.setMetadata({[vr]:void 0}).catch(()=>{})):(clearTimeout(Ro),Ro=xt=wo=null,ha.clear(),lr([]),rt(),Fa.clear(),Go.clear())};g.scene.onMetadataChange(s=>{const n=JSON.stringify(Fo[xe]);Fo=s,JSON.stringify(s[xe])!==n&&Ra()}),g.broadcast.onMessage(rn,async({data:s})=>{if(!s||!s.tok)return;const n=(await g.scene.items.getItems([s.tok]))[0];if(!n)return;const f=V(n);f&&za(n,f,N,sa)==="nada"||!n.visible&&N!=="GM"||f&&!ms(f,N,sa)&&/contra a morte/i.test(s.txt)||et(n,String(s.txt).slice(0,24),s.cor||"#f4d77a",0,!0)}),g.broadcast.onMessage(Ja,async({data:s})=>{if(!s||!s.tok||R.efxv===!1||!s.criado&&s.mira&&Mi(s.n)&&s.r>0&&!s.lamina)return;const n=(await g.scene.items.getItems([s.tok]))[0];if(!n)return;const f=V(n);if(!(f&&za(n,f,N,sa)==="nada")&&!(!n.visible&&N!=="GM")){if(s.criado){const l=Array.isArray(s.alvos)?s.alvos.filter(u=>typeof u=="string").slice(0,64):[],c=l.length?await g.scene.items.getItems([...new Set(l)]):[];return s.n&&et(n,String(s.n).slice(0,24),Je(s.el,s.mana)[1],0,!0),sc(n,{...s,alvos:l},new Map(c.filter(u=>u.visible||N==="GM").map(u=>[u.id,u])),B,R).catch(console.warn)}if(s.mira){const l=Array.isArray(s.alvos)?s.alvos.filter(m=>typeof m=="string").slice(0,64):[];s.n==="Flecha de Sangue"&&typeof s.ferido=="string"&&l.push(s.ferido);const c=l.length?await g.scene.items.getItems([...new Set(l)]):[],u=new Map(c.filter(m=>m.visible||N==="GM").map(m=>[m.id,m])),p=s.n===da&&s.id&&s.r>0&&!s.fase;return at(n,{...s,alvos:l},u,B,R,void 0,p?()=>qc(n.id,s.id):void 0).catch(console.warn)}at(n,s,new Map,B,R).catch(console.warn),ki(n,s)}}),setInterval(async()=>{const s=Date.now(),n=tt.filter(f=>{const l=f.metadata[Ot];return l.ate&&l.ate<s&&(l.por===g.player.id||N==="GM")});n.length&&g.scene.items.deleteItems(n.map(f=>f.id)).catch(console.warn)},5e3),Un({terreno:()=>Ko,dpi:()=>B,blocos:()=>xi,podeMover:s=>ba(s,V(s),N,g.player.id)}),$i({papel:()=>N,dpi:()=>B,cfg:()=>R,itens:()=>_a||[]}).catch(console.warn),Pf({papel:()=>N,dpi:()=>B}),Qn({papel:()=>N,dpi:()=>B,escala:()=>as}),g.scene.onReadyChange(a),g.scene.grid.onChange(async s=>{s&&s.dpi&&s.dpi!==B&&(B=s.dpi,e.dpi=B,e.aplica()),await t(),Ra()});const r=Mf(),i=kf();g.scene.items.onChange(s=>{if(_a=s,e.papel=N,e.aplica(s),r(s,N,B),i(s,N,B),zi(s),wi(s),Dt(s.filter(Ft)),ec(s),Ic(s),rs(void 0,s),!nt.matches)return Ra(s);xt=s,Ro||(Ro=setTimeout(()=>{Ro=null,Ra(xt),xt=null},16))}),window.addEventListener("storage",s=>{s.key==="ai-obr:cfg"&&(R=ds(),rt(),Ra())}),await g.scene.isReady()&&a(!0)});
