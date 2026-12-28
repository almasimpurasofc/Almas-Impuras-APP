import"./modulepreload-polyfill-B5Qt9EMX.js";import{a as An,l as zn,p as kn,b as jn,c as En,F as In,A as Tn}from"./ferida-muHHPWqG.js";import{c as ka,b as pe,f as pr,t as Zr,a as as,g as We,r as On,p as os,j as ts,m as Pn,s as es,l as Sn,d as Nn,h as Cn,E as Rn,e as $n,n as Ln}from"./ponto-DOZTFpiu.js";import{P as Oo,M as D,I as La,a as ga,E as Dn,t as Vn,F as rs,g as la,D as Aa,l as ss,h as xt,i as ro,f as V,j as ao,k as dr,m as Fn,o as mr,q as Gn,r as de,u as ns,w as Wn,x as Bn,y as hr,z as me,B as Hn,S as Un,p as Jn,G as Kn,H as _n,J as Xn,s as jt,v as za,K as Yn,L as Qn,N as is,V as he,O as Zn,Q as ls,R as fs,T as ai,U as oi,W as Be,X as $o,Y as _o,Z as br,c as cs,b as ti,_ as ei,$ as ri}from"./comum-9JMguNJf.js";import{d as us,O as g,a as Xo,C as _,c as Et,b as so}from"./obr-sdk-BmoeR2Ll.js";import{n as si,h as ps,c as wo,m as ni,e as Po,b as Ja,r as gr,d as be,v as ds,f as ii,p as ge,D as ms,E as hs,s as li,u as fi,g as ci,i as Jt}from"./habilidades-CRlSfUWa.js";import{b as ta,t as xe,g as na,d as bs,m as Va,s as gs,c as ye,a as Bo,e as ui,r as pi,f as yt,p as Ft,A as It,h as di,i as mi,j as hi,k as bi}from"./areas-CV4MIrMj.js";import{N as Q,v as He,e as gi,E as xi,d as xr,f as yi,h as Kt,c as yr}from"./opcoes-magia-DP6UTL6u.js";import{h as Ue,A as vi,p as qi,a as Mi}from"./aura-CbwfGstg.js";import{c as wi,M as ho}from"./mira-DyXGMmaf.js";import{j as Ai,u as zi,k as ki,m as ji,a as jo,q as Tt,l as Ei,o as Ii,f as Ti,p as xs,h as Oi,i as Pi,v as Si,w as ve,x as Ni,y as Ci}from"./app-ficha-BCM4pK_l.js";import{a as Ri,r as $i,b as Li,t as Di,n as vr,c as qr}from"./regua-ymudmM9F.js";import{i as Mr,t as qe,o as Vi,r as Fi}from"./iniciativa-BsOmZbHL.js";import{c as Gi}from"./aura-desenho-D5v413rF.js";import{c as _t}from"./condicoes-g-Xhkmrv.js";import{f as Wi}from"./ferramenta-areas-DkoHnBKm.js";import"./rolar-CUOY4jhg.js";import"./vfx-bordas-CDVRz8dx.js";import"./auras-Ds6fkoEc.js";const Je=ka+`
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
`,Ha="1.,.72,.37",uo="1.,.68,.13",wr="1.,.87,.4",po=".24,.95,.58",Ar=".36,.85,1.",zr="1.,.12,.06",Xt=".67,.34,1.",So=".46,1.,.88",Ao={"Ataque Furtivo":[780,".91,.09,.29",`
    float2 q=gira(p,.89);
    q.x+=.63-1.26*sai(fase(u,.18,.54));
    v=corte(q,.94,.18,.075)+.33*corte(q-float2(.14,.12),.71,.16,.045);
    c=corte(q,.92,.18,.019)+.7*particulas(p,fase(u,.41,.88),budget);`],Aparar:[820,Ar,`
    float2 q=gira(p,.79);
    v=lamina(q+float2(.0,.12))+.7*corte(gira(p,-.71)+float2(.52*sino(u)-.54,0.),.83,.14,.044);
    c=particulas(p,fase(u,.3,.85),budget)+.5*brilho(r,.13)*h;`],"Estudar Alvo":[1240,".97,.28,.5",`
    v=olho(p,.65+.35*h)+.63*mira(p,.72,6.);
    c=los(p-float2(.14*sin(t*3.),0.),float2(.058,.18))+.6*fio(p.y-.5*sin(t*4.),.018)*fio(p.x,.58);`,"selo"],"Fúria Incontrolável":[1110,zr,`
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
    c=linha(b,float2(0.,-.44),float2(0.,.43),.019)+los(b,float2(.086,.19));`],Estrategista:[1280,Ar,`
    float2 q=setor(a-.785,r,4.);
    v=los(q-float2(.46+.12*k,0.),float2(.32,.105))+.5*mira(p,.43,4.);
    c=linha(q,float2(.18,0.),float2(.6,0.),.014)+onda(p,.35,.018);`],"Guarda Fechada":[1070,".28,.62,1.",`
    float2 q=float2(abs(p.x),abs(p.y));
    float d=max(q.x*.94+q.y*.41,q.y)-.71;
    v=brilho(d,.039)+.55*brilho(d-.077,.017);
    c=los(setor(a,r,8.)-float2(.735,0.),float2(.12,.061))*(.63+.35*sin(4.*a+3.*t));`],"Grito de Guerra":[1210,uo,`
    float2 b=float2(abs(p.x),p.y);
    v=linha(b,float2(0.,-.53),float2(.55,-.18),.057)
      +linha(b,float2(0.,-.23),float2(.41,.04),.036)+onda(p,.55+.18*h,.017);
    c=los(p-float2(0.,.24),float2(.108,.32));`,"selo"],"Resposta Tática":[870,".24,.72,1.",`
    float2 q=gira(p,-.52);
    q.x=abs(q.x);
    v=linha(q,float2(0.,-.5),float2(.44,-.03),.066)+linha(q,float2(0.,-.13),float2(.36,.24),.042);
    c=brilho(r-.63,.028)*sino(fract(a/6.283-t*1.4));`],"Impulso Decisivo":[920,uo,`
    float2 q=float2(abs(p.x),p.y+.22*k);
    v=linha(q,float2(0.,-.5),float2(.49,.08),.05)+linha(q,float2(0.,-.14),float2(.49,.44),.035);
    c=brilho(q.x-.13,.022)*fio(q.y-.46,.56)+particulas(p,fase(u,.25,.98),budget);`],"Presa Jurada":[1280,"1.,.4,.047",`
    float2 q=float2(abs(p.x),p.y);
    v=mira(p,.73+.025*h,4.)+linha(q,float2(.37,-.45),float2(.12,-.72),.038)
      +linha(q,float2(.12,-.72),float2(.21,-.9),.025);
    c=los(p+float2(0.,.715),float2(.093,.16))+los(p-float2(0.,.72),float2(.056,.09));`],"Guardião do Refúgio":[1460,po,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.61),float2(.66,.08),.037)+linha(q,float2(.49,-.09),float2(.49,.42),.029);
    c=folha(gira(q-float2(.24,.32),.33),.27)+los(p,float2(.13,.23));`],"Munições Rúnicas":[1140,So,`
    float2 q=setor(a+.5*t,r,3.);
    v=los(q-float2(.49,0.),float2(.31,.115))+mira(p,.74,9.);
    c=linha(q,float2(.05,0.),float2(.74,0.),.019)+onda(p,.32,.016);`],"Foco de Caça":[1150,po,`
    v=mira(p,.8-.3*k,4.)+.5*onda(p,.51,.018);
    c=los(p,float2(.08,.19))+cruz(p,.16);`],Tensionar:[880,uo,`
    float2 q=gira(p,-.26);
    v=corte(q-float2(.53,0.),.77,.53,.042)+linha(float2(q.x,abs(q.y)),float2(-.55*h,0.),float2(0.,.74),.014);
    c=linha(q,float2(-.58,0.),float2(.72,0.),.021)+los(q-float2(.66,0.),float2(.2,.085));`],"Disparo Preciso":[890,wr,`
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
    c=brilho(r-.61+.033*sin(30.*a-8.*t),.022)+los(q-float2(.52,0.),float2(.15,.075));`],Reconhecimento:[1330,po,`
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
    c=los(float2(fract(q.x*5.)-.5,q.y-.16-.5*q.x*q.x),float2(.44,.175))*fio(q.x,.56);`],"Isca Elemental":[1480,uo,`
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
    c=folha(gira(q-float2(.19,.05),-.56),.124)+brilho(length(q+float2(.07)),.032);`],"Segredo Viscoso":[1360,po,`
    float2 q=setor(a+.35*sin(t*2.),r,7.);
    v=folha(gira(q-float2(.61,0.),-.89),.24);
    c=brilho(r-.54,.02)+.38*brilho(r-.71,.014);`],"Segredo Frondoso":[1290,po,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.34),float2(.12,.31),.055)+linha(q,float2(.12,.31),float2(.64,.55),.029)
      +linha(q,float2(.19,.34),float2(.33,.68),.025);
    c=folha(gira(q-float2(.3,-.23),.61),.39);`],"Surto Elemental":[1330,Xt,`
    float2 q=setor(a+.9*t,r,8.);
    float s=fract(.12+u*.88);
    v=los(q-float2(.86-.65*s,0.),float2(.18,.045))+brilho(r-.69+.06*h,.018);
    c=onda(q,.86-.71*s,.032)+.36*brilho(r,.22)*h;`],"Dobrador de Essência":[1420,Xt,`
    float2 q=setor(a-t,r,4.);
    v=linha(q,float2(.6,0.),float2(.33,.33),.027)+onda(p,.68,.024);
    c=los(q-float2(.29,0.),float2(.21,.067));`],"Dobra Acelerada":[860,".37,.9,1.",`
    float2 q=gira(p,5.6*k);
    v=linha(q,float2(0.),float2(.0,-.56),.034)+linha(q,float2(0.),float2(.38,.0),.026);
    c=mira(p,.62,12.)+brilho(r-.75,.025)*sino(fract(a/6.283+t*1.8));`],"Dobra Estendida":[1390,Xt,`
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
    c=los(q-float2(.61,0.),float2(.124,.054));`],"Arma Abençoada":[1500,wr,`
    float2 q=gira(p,-.68);
    v=lamina(q)+.7*onda(q,.46,.016);
    c=cruz(q+float2(0.,.35+.21*sin(3.*t)),.21)+.5*brilho(q.x,.09)*fio(q.y,.72);`,"arma"],"Indulgência e Julgamento":[1660,uo,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.65),float2(0.,.5),.02)+linha(q,float2(0.,-.28),float2(.54,-.22),.034)
      +linha(q,float2(.41,-.24),float2(.53,.18),.018)+linha(q,float2(.41,-.24),float2(.27,.18),.018);
    c=fio(length(q-float2(.4,.1))-.18,.036)*smoothstep(.13,.18,q.y)+los(p+float2(0.,.53),float2(.1,.21));`],"Cura Acelerada":[1620,".08,.9,.87",`
    float2 q=setor(a+.46*t,r,3.);
    v=brilho(r-.65-.07*sin(3.*a+t*1.38),.035)+.46*onda(p,.71,.018);
    c=cruz(q-float2(.65,0.),.122)*(.72+.27*h);`],"Arma Flamejante":[1260,zr,`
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
    c=onda(p,.71,.024);`,"selo"],"Kata Tartaruga":[1450,po,`
    float2 q=setor(a,r,6.);
    v=brilho(q.x-.64,.031)+.61*brilho(q.x-.52,.014);
    c=linha(q,float2(.52,0.),float2(.65,0.),.022);`],"Kata Falcão":[1190,uo,`
    float2 q=float2(abs(p.x),p.y+.11*h);
    v=folha(gira(q-float2(.44,-.11),.59),.5)+folha(gira(q-float2(.46,.045),.27),.36);
    c=los(p,float2(.102,.33));`,"selo"],"Kata Tigre":[1080,"1.,.43,.07",`
    float2 q=float2(abs(p.x)-.61,p.y);
    v=garra(gira(q,-.28),.52);
    c=.39*garra(gira(q,-.28),.46)*h;`]},no=o=>Object.hasOwn(Ao,o),Yt=new Map,Bi=new Set(["Surto Elemental","Munições Rúnicas","Isca Elemental","Indulgência e Julgamento","Arma Abençoada"]);function ys(o,t){return!Bi.has(o)||!/^#[0-9a-f]{6}$/i.test(t)?Ao[o][1]:t.slice(1).match(/../g).map(e=>(parseInt(e,16)/255).toFixed(3)).join(",")}function Me(o,t=!1){const e=(t?"ativo:":"entrada:")+o;if(Yt.has(e))return Yt.get(e);const[,,,a]=Ao[o],n=Je+`
  uniform float3 pigmento;
  ${t?"uniform float time;uniform float2 size;":"uniform float prog;uniform float budget;uniform float lado;"}
  half4 main(float2 coord){
    float2 p=(coord/${t?"size":"lado"}-.5)*2.;
    ${t?`
    float t=time,h=.5+.5*sin(3.*t),u=.56,k=1.,op=.82,budget=0.;
    ${a==="selo"?"p=(p+float2(0.,.72))/.37;":a==="arma"?"p=(p-float2(.65,-.22))/.48;":""}
    `:`
    float u=prog,t=prog*${(Ao[o][0]/1e3).toFixed(3)};
    float h=sino(fase(u,.18,.77)), k=sai(fase(u,.19,.67));
    float op=smoothstep(.0,.21,u)*(1.-smoothstep(.59,1.,u));
    p/=.59-.14*sino(fase(u,.0,.19))+.44*k;
    `}
    float r=length(p);
    if(r>1.1)return half4(0.);
    float a=atan(p.y,p.x+.00001),v=0.,c=0.;
    ${Ao[o][2]}
    ${t?"":`
    float fim=fase(u,.39,1.);
    v+=.33*brilho(r-.36-.57*sai(fim),.017)*sino(fim);
    `}
    float3 rgb=saturate(pigmento*max(0.,v)+mix(pigmento,float3(1.),.78)*max(0.,c))*op*(1.-smoothstep(.92,1.,r));
    return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
  }`;return Yt.set(e,n),n}const vs=o=>{const[t,e,a]=o.split(",").map(Number);return{x:t,y:e,z:a}},qs=o=>[...new Map(o.destinos.map(t=>[t.id||t.x+","+t.y,t])).values()];function we(o,t){const e=(o.r||.5*t)*3.38;return{tok:o.id,lado:e,position:{x:o.x-e/2,y:o.y-e/2}}}function Hi(o,t,e,a,s,n){const r=vs(ys(e.n,n));for(const[i,f]of qs(a).entries()){const l=we(f,s);o.push({id:t+":classe:"+i,tok:f.id,tipo:"aura",sksl:e.n,uni:[{name:"pigmento",value:r}],...l.position,w:l.lado,z:1,camada:"ATTACHMENT"})}}const Ui={"Segredo Espinhoso":1,"Disparo Arrastado":2,"Disparo Rasteiro":3,"Disparo Preciso":3,"Disparo Desarmante":3,Tensionar:3,"Munições Rúnicas":4},Ji=Je+`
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
}`,Ki=Je+`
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
}`;function _i(o,t,e,a,s){const n=t.x-o.x,r=t.y-o.y,i=Math.hypot(n,r);if(i<.2*e)return;const f={x:n/i,y:r/i},l=e*1.55;if(a<=2){if(i>=16*e)return;const u=.24*e,p={x:Math.min(o.x,t.x)-u,y:Math.min(o.y,t.y)-u},m=h=>({x:h.x-p.x,y:h.y-p.y});return{shader:Ki,position:p,largura:Math.abs(n)+2*u,altura:Math.abs(r)+2*u,uni:{tipo:a,pigmento:s,largura:u,inicio:m(o),fim:m(t)}}}const c=u=>{const p=Math.max(0,Math.min(1,(u-.09)/.4));return{x:o.x+n*p-l/2,y:o.y+r*p-l/2}};return{shader:Ji,position:c(0),lado:l,uni:{tipo:a,pigmento:s,eixo:f,lado:l},mover:(u,p)=>{u.position=c(p)}}}function Xi(o,t,e,a,s=!1){const n=o.n,r=Ao[n][0],i=vs(ys(n,a)),f=qs(t),l=Ui[n],c=l&&f.length===1&&_i(t.de,f[0],e,l,i),u=f.map(p=>{const m=we(p,e);return{...m,shader:Me(n),ms:r,uni:{lado:m.lado,pigmento:i,budget:s?3:8},fase:c?h=>Math.max(0,(h-.33)/.67):void 0}});if(c&&u.push({...c,ms:r}),["Kiai","Grito de Guerra"].includes(n)&&!f.some(p=>p.id===t.de.id)){const p=we(t.de,e);u.unshift({...p,shader:Me("Kiai"),ms:r,uni:{lado:p.lado,pigmento:i}})}return u}const Ms={Kettō:["1.,.19,.12",`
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
    v+=brilho(r-h-.075,.021)*pow(.5+.5*cos(ang*12.+2.6*t),12.);`]};function Yi([o,t],e){return ka+(e?"uniform float time; uniform float2 size;":"uniform float prog; uniform float lado; uniform float budget;")+`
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
  }`}const Ae=o=>Object.hasOwn(Ms,o),ws=o=>Object.fromEntries(Object.entries(Ms).map(([t,e])=>[t,Yi(e,o)])),Qi=ws(!0),Zi=ws(!1);function As(o,{de:t,destinos:e}){return(o.n==="Kettō"?[t,...e.filter(s=>s.id&&s.id!==t.id).slice(0,1)]:[t]).map(s=>{const n=3.22*s.r;return{tok:s.id,lado:n,position:{x:s.x-n/2,y:s.y-n/2},uni:{lado:n},shader:Zi[o.n],ms:860}})}function al(o,t,e,a){for(const s of As(e,a))o.push({id:t+":"+s.tok,tok:s.tok,tipo:"aura",sksl:e.n,uni:[],...s.position,w:s.lado,z:1,camada:"ATTACHMENT"})}const $a=La+"/espirito",Yo=La+"/preparar-espirito",zs={Céus:{pv:6,extra:10,ca:15,atr:[10,16,13,8,14,11],desl:6},Planícies:{pv:8,extra:12,ca:14,atr:[16,14,15,9,14,10],desl:12},Mares:{pv:12,extra:15,ca:13,atr:[14,12,16,9,14,10],desl:6}},ol={Ar:"Vórtex",Eletricidade:"Investida Eletrizante",Fogo:"Combustão Ígnea",Terra:"Proteção Térrea",Água:"Forma Aquosa"},kr=o=>Math.min(5,Math.max(1,Math.ceil(si(o,ps("gaia-invoca"))/2))),ks=o=>Number.isInteger(o)&&o>=1&&o<=5;function js(o){if(!He(Q,o)||!ks(o.cm))throw Error("Besta, mana ou categoria inválida.");const t=zs[o.besta],e=o.cm;return{pv:t.pv+t.extra*(e-1),ca:t.ca+e,usos:o.besta==="Céus"?e:Math.ceil(e/2),poder:ol[o.mana]}}function tl(o,t,e){const{pv:a,ca:s,usos:n,poder:r}=js(o),{atr:[i,f,l,c,u,p],desl:m}=zs[o.besta],h=Dn.find(([x])=>x===o.mana)[1],d=Vn(t).sv;return{...rs(),pv:a,pvm:a,ca:s,pm:0,pmm:0,mana:[o.mana],jog:[...e?.jog??t.jog??[]],vis:e?.vis??t.vis??"",baseManual:{for:i,des:f,con:l,int:c,sab:u,car:p,desl:m},besta:{id:o.id,cm:o.cm,n:o.besta,sv:d},rec:[{id:"besta",n:r,v:n,m:n,cor:h}]}}function el(o,t,e,a){if(!o||o.id===t.id||!["MOUNT","CHARACTER","PROP"].includes(o.layer))return"Escolha outra miniatura ou uma casa livre.";const s=o.metadata?.[D];return ga(o,s,e,a)?o.metadata?.[$a]||o.metadata?.[Yo]||s?.efx?.some(n=>n.espirito)?"Esta miniatura já participa de uma invocação.":"":"Escolha uma miniatura que você possa editar."}function rl(o,t,e){const a=Math.floor(t.x/e),s=Math.floor(t.y/e);return o.some(n=>{if(!["CHARACTER","MOUNT"].includes(n.layer)&&!(n.layer==="PROP"&&n.metadata?.[D]))return!1;const r=ta(n,e);return r.x<=a&&a<r.x+r.n&&r.y<=s&&s<r.y+r.n})}function sl(o,t){const e="Besta "+(o.besta==="Planícies"?"das ":"dos ")+o.besta+" · "+o.mana,a={width:256,height:256,url:new URL("espirito.png",location.href).href,mime:"image/png"};return us(a,{dpi:256,offset:{x:128,y:128}}).name(e).layer("CHARACTER").position(o.pontos[0]).visible(t.visible).metadata({[Yo]:o.id}).build()}function nl(o,t,e,a){const s=o.metadata[D]??null;o.metadata[$a]={origem:t.id,token:o.id,id:e.id,criado:!e.miniatura,anterior:s?JSON.parse(JSON.stringify(s)):null},o.metadata[D]=tl(e,a,s),delete o.metadata[Yo]}const Qt=(o,t)=>!!o&&o.metadata?.[$a]?.token===o.id&&o.metadata[$a].id===t,Zt=(o,t)=>o.n===Q&&o.id===t.id&&o.espirito===t.token;function il(o,t){const e=new Set,a=n=>n&&ga(n,n.metadata[D],t(),o.player.id);async function s(n,r=!1){const[i,f]=[n.origem,n.token],l=await o.scene.items.getItems([i,f]),c=l.find(h=>h.id===i),u=l.find(h=>h.id===f),p=c?.metadata?.[D]?.efx?.some(h=>Zt(h,n)),m=Qt(u,n.id)&&u.metadata[$a].origem===i;if(p){if(r||!a(c)||m&&u.metadata[D]?.pv>0)return;await o.scene.items.updateItems([i],h=>{const d=h[0]?.metadata[D];a(h[0])&&d?.efx&&(d.efx=d.efx.filter(x=>!Zt(x,n)))}),m&&await s(n,!0);return}!m||!a(u)||(u.metadata[$a].criado?await o.scene.items.deleteItems([f]):await o.scene.items.updateItems([f],h=>{const d=h[0];if(!Qt(d,n.id)||!a(d))return;const x=d.metadata;x[$a].anterior?x[D]=JSON.parse(JSON.stringify(x[$a].anterior)):delete x[D],delete x[$a]}))}return function(r){let i;const f=c=>(i??(i=new Map(r.map(u=>[u.id,u])))).get(c);function l(c){e.has(c.token)||(e.add(c.token),s(c).catch(console.warn).finally(()=>e.delete(c.token)))}for(const c of r){const u=c.metadata?.[$a];u?.token===c.id&&a(c)&&!f(u.origem)?.metadata?.[D]?.efx?.some(p=>Zt(p,u))&&l(u);for(const p of c.metadata?.[D]?.efx||[]){if(!p.espirito||p.n!==Q||!a(c))continue;const m=f(p.espirito);(!Qt(m,p.id)||!(m.metadata[D]?.pv>0))&&l({origem:c.id,token:p.espirito,id:p.id})}}}}async function ll(o,t,e,a,s){const n=o.scene.items,r=!e.miniatura;let i;if(r){if(rl(await n.getItems(),e.pontos[0],a))return"A casa está ocupada. Escolha outra ou toque na miniatura.";i=sl(e,t),await n.addItems([i]),e.espirito=i.id,e.alvos=[i.id]}let f=!1,l=!1;try{if(await n.updateItems([t.id,e.espirito],c=>{const u=c.find(p=>p.id===e.espirito);!u||r&&u.metadata?.[Yo]!==e.id||(l=s(c))}),f=l,!l)return"A miniatura ficou indisponível. Confira a seleção e as permissões."}finally{if(r&&!f){const[c]=await n.getItems([i.id]);c?.metadata?.[Yo]===e.id&&await n.deleteItems([i.id])}}}const fl=ka+`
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
`,jr=`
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
`,Er=`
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
`,cl=`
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
`,ul={Ar:[jr," .17,.77,.88"," .83,1.,.95",`
    // Duas correntes em torno das asas, sentidos opostos.
    float2 v=float2(p.x,p.y*1.48);
    float2 vento=float2(cos(h*3.),sin(h*3.));
    float arco=dot(v,vento);
    magia+=brilho(length(v)-.773+.113*arco,.011)*sat(.54+arco);
    magia+=brilho(length(v)-.856-.09*arco,.017)*sat(.33-arco);
    magia+=.59*brilho(length(v)-.755-.13*arco,.008)*sat(.22-arco);
  `],Eletricidade:[jr," .39,.29,1."," .76,.97,1.",`
    float t=floor(h*8.);
    float2 v=float2(q.x,q.y+.6*q.x-.06);
    magia+=raio(v,t*3.1)*(.74+.52*sin(17.*h+5.*p.x));
    magia+=raio(float2(q.x,q.y-.52*q.x-.134),t*2.)*(.69+.56*cos(h*16.));
    linhas+=.86*risco(ponta(q,float2(.06,-.03),float2(.24,.238),.033));
  `],Fogo:[Er,"1.,.19,.026","1.,.88,.34",`
    float2 v=q;
    v.x+=.034*sin(v.y*14.+h*7.)+.018*sin(23.*v.y+h*5.);
    float chama=ponta(v,float2(.398,-.036),float2(.576,-.5+.104*cos(6.*h)),.102);
    chama=min(chama,ponta(v,float2(.09,-.458),float2(.154,-.773+.08*sin(h*8.)),.084));
    magia+=.81*brilho(chama,.058)+.46*risco(chama);
    magia+=.48*brilho(juba,.086)*(.66+.34*sin(27.*v.x+13.*v.y+7.*h));
  `],Terra:[Er," .76,.39,.109"," .92,1.,.47",`
    float2 v=q-float2(.551+.055*cos(h*2.),-.23+.063*sin(h*2.9));
    float pedra=max(abs(v.y+.4*v.x)-.117,abs(v.x-.32*v.y)-.072);
    v=q-float2(.596,.242+.072*cos(h*3.5));
    pedra=min(pedra,max(abs(v.x+.7*v.y)-.071,abs(v.y-.45*v.x)-.064));
    magia+=.79*brilho(pedra,.015)+.34*risco(pedra);
    float veio=abs(q.x-.32+.039*abs(fract(5.*q.y)-.5)*4.);
    linhas+=risco(forma)*fio(veio,.017)*fio(q.y-.16,.23)*(.73+.24*sin(h*4.));
  `],Água:[cl," .046,.404,1."," .33,1.,.98",`
    float pulso=fract(.52*h);
    magia+=.56*brilho(length(p)-.25-.65*pulso,.017)*sino(pulso);
    for(int i=0;i<3;i++){
      float j=float(i),u=fract(h*.51+.33*j);
      float2 bolha=q-float2(.36+.26*u+.06*sin(h*4.+j),.56-u*1.07);
      magia+=.76*brilho(length(bolha)-.023-.031*u,.01)*sino(u);
    }
  `]};function Ir([o,t,e,a],s){return fl+(s?`uniform float2 size;
uniform float time;`:`uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;`)+`
half4 main(float2 coord){
  float2 p=(coord/${s?"size":"lado"}-.5)*2.;
  float r=length(p);
  if(r>=1.)return half4(0.);
  ${s?"float h=time,abrir=1.,op=1.,residuo=0.;":`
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
}`}function Tr([,o,t],e){return ka+(e?"uniform float2 size; uniform float time;":"uniform float lado; uniform float prog; uniform float fim; uniform float budget;")+`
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
}`}const ze={},ke={};for(const[o,t]of Object.entries(ul)){const e="natureza"+o;ze[e]=Ir(t,!1),ze["aura"+e]=Tr(t,!1),ke["aura"+e]=Tr(t,!0),ke[e]=Ir(t,!0)}function Es(o,t,e){const a=He(Q,{besta:o.besta,mana:o.mana??o.el}),s=o.espirito&&!o.encerrarNatureza?t.destinos.find(r=>r.id===o.espirito):t.pontos[0];if(!s||!a)return;const n=o.espirito?(o.miniatura?2.24:2.09)*(s.r||e/2):1.68*e;return{nome:(o.miniatura?"aura":"")+"natureza"+a.mana,tok:s.id,lado:n,position:{x:s.x-n/2,y:s.y-n/2}}}function pl(o,t,e){const a=Es(o,t,e);if(!a)return[];const s=!!o.encerrarNatureza;return[{...a,shader:ze[a.nome],ms:s?780:1680,uni:{lado:a.lado,fim:Number(s)},reserva:!0}]}function dl(o,t,e,a,s){const n=Es(e,a,s);n&&o.push({id:t+":natureza",tipo:"aura",tok:n.tok,sksl:n.nome,uni:[],...n.position,w:n.lado,z:1,camada:"ATTACHMENT"})}const Is=ka+`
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
`,Ke=Is+`
uniform float prog;
uniform float budget;
uniform float lado;
`,Or=o=>Ke+`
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
}`,Ya="Golpe Veloz",Ts="Golpe Elétrico",Os=`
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
`,ml=Ke+Os+`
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
}`,Ps=Os+`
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
}`,hl=Ke+Ps+`
uniform float fim;
half4 main(float2 coord){
  float t=prog;
  float duplo=sino(fase(t,.03,.45))+sino(fase(t,.57,.91));
  float op=fim>.5?1.-smoothstep(.09,1.,t):smoothstep(0.,.23,t);
  return half4(veloz((coord/lado-.5)*2.52,fim>.5?sino(t):duplo,floor(t*18.)*.173,op));
}`,bl=Is+Ps+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float u=fract(time*.41);
  float pulso=pow(.5-.5*cos(6.2831853*(u+3.*u*u)),3.);
  return half4(veloz((coord/size-.5)*2.52,.58*pulso,floor(time*11.)*.173,1.));
}`;function gl(o,t,e,a){const{tok:s,lado:n,position:r}=je(e,a);o.push({id:t+":veloz",tok:s,...r,w:n,tipo:"aura",sksl:Ya,uni:[],z:1})}const Ss={[Ts]:[1250,ml],[Ya]:[930,hl],"Envolver Elemento I":[1300,Or(1)],"Envolver Elemento II":[1550,Or(2)]};function je(o,t){const e=o.r||t/2,a=2.52*e;return{tok:o.id,lado:a,position:{x:o.x+1.08*e-a/2,y:o.y-.1*e-a/2}}}function xl(o,t,e,a,s,n){const[r,i]=Ss[o.n];if(o.n===Ts){const u=e.x-t.x,p=e.y-t.y,m=Math.hypot(u,p),h=m?{x:u/m,y:p/m}:{x:1,y:0},d=4.2*(t.r||a/2);return{tok:t.id,position:{x:t.x-d/2,y:t.y-d/2},ms:r,lado:d,shader:i,uni:{lado:d,eixo:h}}}if(o.n===Ya){const u=je(t,a);return{...u,ms:o.encerrarVeloz?490:r,shader:i,uni:{lado:u.lado,fim:+!!o.encerrarVeloz}}}const f=je(e,a),[l,c]=n.map(u=>{const[p,m,h]=Ue(u);return{x:p,y:m,z:h}});return{...f,ms:r,shader:i,uni:{lado:f.lado,tom:l,claro:c,elemento:vi[o.el||s?.[0]]?.[0]??-1}}}const lt=ka+`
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
`,ft="return luz(h,c);}",Pr={"Fissura no Ar":[1180,lt+`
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
 `+ft],"Passos Leves":[1560,lt+`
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
 `+ft],Retorno:[1340,lt+`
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
 `+ft],"Volí Tyfónas":[1510,lt+`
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
 `+ft]},yl=ka+`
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
}`;function vl(o,t,e,a){const s=e.x-t.x,n=e.y-t.y,r=Math.hypot(s,n)/a,i=Math.max(.2,(t.r||a*.5)/a),f=o==="Retorno",l=o==="Fissura no Ar",c=r>0,u=(q,v,z)=>Math.min(1,Math.max(0,(q-v)/(z-v)));function p(q){if(!c)return 0;if(l){const v=u(q,.24,.55)**2,z=Math.max(0,Math.min(.5*(1-v),(.12*r-.55)/r));return Math.max(0,v-.21/r+z*u(q,.47,.51))}if(f){const v=u(q,.16,.79);return Math.min(1,1-v*v*(3-2*v)+.62/r)}return u(q,.23,.61)}const m=a*(o==="Passos Leves"?1.55*i:f?Math.max(1.49,.16*r+.13):l?Math.max(1.54,.12*r+.97):Math.max(1.48,.08*r+.34)),h=q=>({x:t.x+s*q-m,y:t.y+n*q-m}),d=(q,v)=>({x:(q.x-v.x)/a,y:(q.y-v.y)/a}),x=h(p(0)),M={prog:0,budget:10,unidade:a,inicio:d(t,x),destino:d(e,x),raioToken:i};function y(q,v){const z=h(p(v));q.position=z,q.uniforms.find(w=>w.name==="inicio").value=d(t,z),q.uniforms.find(w=>w.name==="destino").value=d(e,z)}return{position:x,uni:M,lado:2*m,mover:c?y:void 0}}const Gt="Lufada de Vento",ql=`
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
}`;function Ml(o,t,e,a,s){const n=s.ang*Math.PI/180,r={x:Math.cos(n),y:Math.sin(n)},[i,f]=s.o;for(const[l,c]of e)o.push({id:t+":vento:"+l+","+c,tipo:"aura",sksl:Gt,x:l*a,y:c*a,w:a,camada:"DRAWING",z:.25,uni:[{name:"eixo",value:r},{name:"deslocamento",value:{x:l-i,y:c-f}}]})}const Qa="Lâmina de Fogo",Ns=ka+`
float semente(float x){return fract(31.73*fract(x*.351+.7)*fract(x*.612+.57));}
half4 forja(float h,float op){
  float a=smoothstep(.01,.39,h)*sat(op);
  float3 c=mix(float3(.74,.035,.009),float3(1.,.31,.015),smoothstep(.18,.7,h));
  c=mix(c,float3(1.,.84,.14),smoothstep(.6,1.,h));
  c=mix(c,float3(1.,.985,.83),smoothstep(1.,1.38,h));
  return half4(half3(c*a),half(a));
}
`,Cs=Ns+`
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
`,wl=Cs+`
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
}`,Rs=Cs+`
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
`,Al=Rs+`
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
}`;function Sr(o){const t=(e,a)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(o-e)/(a-e))));return{x:t(0,.42),y:t(.21,.91),z:t(.21,.77)}}const vt="uniform float3 envelopes;"+Rs+`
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
}`,$s=Ns+`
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
}`,zl={[Qa]:$s+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){return espada((coord/size-.5)*2.16,time,1.);}
`},kl=$s+`
uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;
half4 main(float2 coord){
  float s=fim>.5?1.-prog:prog;
  return espada((coord/lado-.5)*2.16,prog, smoothstep(0.,1.,s));
}`,_e={"Estouro Flamejante":[1350,wl],"Explosão Ígnea":[1120,Al],[Qa]:[880,kl],"Mãos Flamejantes":[1620,vt]};function Ls(o,t){const e=o.r||t/2,a=2.16*e;return{lado:a,tok:o.id,position:{x:o.x+1.04*e-a/2,y:o.y-.06*e-a/2}}}function jl(o,t,e,a){if(!e?.id)return;const{lado:s,tok:n,position:r}=Ls(e,a);o.push({id:t+":fogo",tok:n,tipo:"aura",sksl:Qa,uni:[],w:s,...r,z:1})}function El(o,t,e,a,s){const[n,r]=_e[o.n];if(o.n===Qa){if(!t?.id)return[];const y=Ls(t,e),q=!!o.encerrarFogo;return[{...y,shader:r,ms:q?610:n,uni:{lado:y.lado,fim:Number(q)}}]}if(!s||!a.length||o.encerrarFogo)return[];const i=a.map(y=>y[0]),f=a.map(y=>y[1]),l=Math.min(...i),c=Math.min(...f),u=e*Math.max(Math.max(...i)-l+1,Math.max(...f)-c+1),p=s.blk?s.blk.n/2:0,[m,h]=s.o||[s.blk.x+p,s.blk.y+p],d=(s.ang||0)*Math.PI/180,x={passo:e,alcance:s.R,corpo:p,origem:{x:m-l,y:h-c},eixo:{x:Math.cos(d),y:Math.sin(d)}};r===vt&&(x.envelopes=Sr(0));const M=r===vt?(y,q)=>{y.uniforms.find(v=>v.name==="envelopes").value=Sr(q)}:void 0;return[{lado:u,position:{x:l*e,y:c*e},shader:r,ms:n,reserva:r===vt,uni:x,mover:M}]}const Il={escudo:0,forca:1,fraco:2,invoca:3,transf:4,cura:5},Tl={Ar:["0.16,0.72,0.73","0.87,1.0,0.99",`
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
  `]};function Ol([o,t,e],a){return`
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
}`}const Pl=`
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
}`,Sl=`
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
}`,Nl={seta:Pl,interior:Sl,...Object.fromEntries(Object.entries(Tl).map(([o,t])=>[o,Ol(t,o)]))};function Ds(o,t,e,a,s){const n=(i,f,l,c,u,p,m)=>o.push({tipo:"aura",tok:t.id,id:t.id+":mod:"+i,x:a.cx+f-c/2,y:a.cy+l-c/2,w:c,sksl:u,uni:p,z:m}),r=a.r;if(s.efxv!==!1&&e.elementais.forEach(({id:i,el:f,k:l},c)=>{n(i+":"+f,0,0,r*(3.12+.17*(c%3)),f,[{name:"tipo",value:Il[l]},{name:"fase",value:c*1.31},{name:"densidade",value:s.qual==="desempenho"?8:14}],.58)}),s.efxv!==!1&&(e.curaVisual||e.barreiraVisual)){const[i,f,l]=Ue(wo(e.barreiraVisual||"Neutro")[1]);n("superficie",0,0,2*r,"interior",[{name:"cura",value:Number(e.curaVisual)},{name:"barreira",value:+!!e.barreiraVisual},{name:"reflexo",value:{x:i,y:f,z:l}}],.85)}e.positivo&&n("sobe",-.55*r,-.46*r,.45*r,"seta",[{name:"sentido",value:1}],8),e.negativo&&n("desce",.55*r,-.46*r,.45*r,"seta",[{name:"sentido",value:-1}],8)}const Wt=ka+`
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
`,Cl=Wt+`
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
`,yo="float3(.91,.019,.106)",qt="float3(.10,.71,.97)",Za=(o,t,e)=>[o,Cl+e+"return tinta("+t+",h,c);}"],Rl={"Absorção Sanguínea":Za(1480,yo,`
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
 `),"Bênção de Aqua":Za(1640,qt,`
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
 `),"Cacos de Gelo":Za(1390,qt,`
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
 `),"Deteriorar Ferimento":Za(1300,yo,`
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
 `),"Flecha de Sangue":Za(1210,yo,`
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
 `),"Flecha Gélida":Za(1440,qt,`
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
 `),"Sede Carmesim":Za(1290,yo,`
  float u=t<.51?fase(t,0.,.51):fase(t,.51,1.);
  float r=t<.51?.73:.82*(1.-u*u);
  float2 q=p*float2(1.,1.25);
  float m=sino(u);
  float lua=(1.-smoothstep(r,r+.07,length(q)))*
    smoothstep(.91*r,r+.04,length(q-float2(.36*m,.08*m)));
  h+=m*(1.75*lua+onda(q,r,.085)*(.48-.43*p.x));
  c+=m*(.39*lua+brilho(length(p),.26)*sino(fase(u,.28,.84)));
 `)},Xe={"Chão Escorregadio":`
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
 `},Ho=o=>Object.hasOwn(Xe,o),$l=`
uniform float lado;
uniform float unidade;
uniform float alc;
uniform float2 origem;
uniform float2 eixo;
`;function Nr(o,t){const a=o==="Névoa Congelante"?"length(coord-origem)/(alc*unidade)":o==="Nuvem de Neblina"?"length(p)":"max(abs(p.x),abs(p.y))";return Wt+$l+(t?"uniform float time;":"uniform float prog;uniform float budget;uniform float saindo;")+`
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
  ${Xe[o]}
  return tinta(float3(.17,.68,.96),h*op,c*op);
}`}const Ot={...Rl},rt={};for(const o in Xe)Ot[o]=[o==="Estouro Gélido"?1160:1450,Nr(o,!1)],rt[o]=Nr(o,!0);rt["Deteriorar Ferimento"]=Wt+`
uniform float2 size;
uniform float time;
half4 main(float2 coord){
  float2 q=(coord/size-.5)*2.;
  float pulso=.93+.07*sin(time*4.);
  return tinta(${yo},gota(q,.91*pulso),gota(q+.19,.27));
}`;const Vs=o=>Wt+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float2 p=coord/size-.5;
  float a=time*1.3;
  float2 q=p-float2(cos(a),sin(a))*.39;
  return tinta(${o},gota(q,.067),gota(q+.01,.031));
}`;rt.sangue=Vs(yo);rt.geada=Vs(qt);function Fs(o,t,e,a){const s=t.map(p=>p[0]),n=t.map(p=>p[1]),r=Math.min(...s),i=Math.min(...n),f=Math.max(Math.max(...s)+1-r,Math.max(...n)+1-i)*a,l=(e.ang||0)*Math.PI/180,[c,u]=e.o||[r,i];return{position:{x:r*a,y:i*a},lado:f,uni:{lado:f,unidade:a,alc:e.R,origem:{x:(c-r)*a,y:(u-i)*a},eixo:{x:Math.cos(l),y:Math.sin(l)}}}}const ct=(o,t,e)=>Math.min(1,Math.max(0,(o-t)/(e-t)));function Ll(o,t,e,a,s,n,r){if(Ho(o.n)){if(!s.length)return;const q=Fs(o,s,n,a);return q.uni.saindo=o.encerrarAgua?1:0,q}let i=t,f=e,l;const c=Math.max(a*.22,e.r||.5*a),u=o.n==="Flecha Gélida"&&o.acerto?(Math.max(1,Math.round(2*c/a))+2)*a/6:c;let p=u*1.86;switch(o.n){case"Absorção Sanguínea":i=e,f=t,l=q=>Dl(ct(q,.12,.66)),p=Math.max(p,u*2.18);break;case"Cacos de Gelo":l=q=>ct(q,.22,.64)**1.65;break;case"Flecha de Sangue":if(o.ferido&&!r)return;i=r||e,i.id===e.id&&(i={x:e.x,y:e.y-u*.15}),l=q=>ct(q,.32,.63)**2;break;case"Flecha Gélida":l=q=>ct(q,.23,.61)**2,p=u*(o.acerto?3:2.16);break;case"Sede Carmesim":i=e,f=t,l=q=>q<.51?0:1;break;default:i=e}const m=f.x-i.x,h=f.y-i.y,d=Math.hypot(m,h),x=d?{x:m/d,y:h/d}:{x:1,y:0},M=q=>({x:i.x+m*q-p,y:i.y+h*q-p}),y=p*2;return{position:M(0),lado:y,uni:{lado:y,escala:u,eixo:x,acerto:o.acerto||o.espinhos?1:0},mover:l&&d?(q,v)=>{q.position=M(l(v))}:void 0}}function Dl(o){return 1-(1-o)**3}const Ee=o=>Object.entries(o).map(([t,e])=>({name:t,value:e}));function Vl(o,t,e,a,s,n,r){if(Ho(e.n)){if(!n.length)return;const{position:c,lado:u,uni:p}=Fs(e,n,r,s);o.push({...c,id:t+":agua",tipo:"aura",sksl:e.n,uni:Ee(p),w:u,z:.2,camada:"DRAWING"});return}if(!a)return;const i=a.r||s/2,f=e.n==="Deteriorar Ferimento",l=f?.46*i:2.55*i;o.push({id:t+":agua",tok:a.id,tipo:"aura",w:l,z:4,uni:[],sksl:f?e.n:/Sang|Carmesim/.test(e.n)?"sangue":"geada",x:a.x-l/2+(f?.448*i:0),y:a.y-l/2-(f?.746*i:0)})}function Fl(){let o=new Map;return function(e){const a=new Map,s=[],n=[];let r;for(const i of e)for(const f of i.metadata?.[D]?.efx||[]){if(!f.id||!Ho(f.n)&&f.n!=="Deteriorar Ferimento")continue;const l=i.id+":"+f.id,c=o.get(l),u={e:f,id:i.id};if(a.set(l,u),Ho(f.n))continue;r??(r=new Map(e.map(y=>[y.id,y])));const p=r.get(f.alvos?.[0]),m=p?.metadata?.[D];if(!m)continue;const h=Number(m.pv),d=Number(m.pvt||0),x=Number(m.pvm);if(Object.assign(u,{alvo:p.id,pv:h,pvt:d,pvm:x}),!c||c.alvo!==p.id)continue;const M=x<c.pvm&&h===x&&c.pv>x;u.usada=c.usada,!c.usada&&(h<c.pv&&!M||d<c.pvt)&&(u.usada=!0,s.push({t:i,e:f,alvo:p}))}for(const[i,f]of o)if(Ho(f.e.n)&&!a.has(i)){const l=e.find(c=>c.id===f.id);l?.metadata?.[D]&&n.push({t:l,e:f.e})}return o=a,{disparos:s,fins:n}}}const Pt="Espírito da Sorte",St="Fado",Qo="Equinócio",Gs="Equinócio lunar",Gl=ka+`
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
`,Wl={[Pt]:`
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
  `,[St]:`
    // Um trevo de quatro folhas, recortado por nervuras de luz.
    float2 q=abs(roda(p,.098*sin(h*1.9)));
    float2 v=float2(max(q.x,q.y),min(q.x,q.y));
    float2 b=roda(v-float2(.45*abrir,.113*abrir),-.38);
    float petala=length(b*float2(.83,1.22))-.208*abrir;
    float veia=abs(v.y-.29*(v.x-.17*abrir));
    halo=brilho(petala,.067)+.17*fio(petala,.27)+.27*brilho(r,.26);
    nucleo=brilho(petala,.017)+.84*brilho(veia,.017)*fio(r-.43*abrir,.236*abrir+.01);
    nucleo+=estrela(p,.28)+.72*brilho(r-.79*abrir,.012)*fio(v.y,.12);
  `,[Qo]:`
    float a=atan(p.y,p.x+.00001)+.16*h;
    float ponta=abs(fract(1.9098593*a)-.5);
    float coroa=r-.41*abrir;
    float raios=fio(ponta,.19)*fio(coroa-.112,.29);
    halo=.92*brilho(coroa,.075)+.62*raios+.39*brilho(r,.37);
    nucleo=1.28*brilho(coroa,.024)+.84*brilho(coroa+.079,.012);
    nucleo+=fio(ponta,.03)*fio(coroa-.214,.28)+.9*estrela(roda(p,h*.42),.32);
    nucleo+=.83*brilho(r-.72*abrir,.016)*fio(ponta-.5,.12);
  `,[Gs]:`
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
  `},Ws={},Eo={},Bs={};for(const[o,t]of Object.entries(Wl)){let e=function(a){return Gl+(a?`uniform float time;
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
}`};Ws[o]=e(!0),Bs[o]=e(!1)}for(const o of[St,Qo,Pt])Eo[o]=o===St?1480:o===Qo?1540:1190;function Hs(o,{de:t,destinos:e,area:a},s){const n=e[0];if(!n)return[];function r(f,l,c,u=c){return{nome:f,tok:l.id,lado:c,altura:u,position:{x:l.x-c/2,y:l.y-u/2}}}if(o.n===Pt){const f=n.r||s/2;return[r(Pt,{...n,x:n.x+.78*f,y:n.y-.85*f},1.64*f)]}if(!a)return[];if(o.n===Qo)return[r(o.fase==="Noite"?Gs:Qo,n,Math.min(2.92,2*a.R)*s)];const i=(a.blk.n+2*a.R)*s;return[r(St,t,2.49*s),r("fioSorte",t,i,.106*i),r("fioSorte",t,.106*i,i)]}function Bl(o,t,e){const a=!!o.encerrarLuz;return Hs(o,t,e).map(s=>({...s,ms:a?730:Eo[o.n],shader:Bs[s.nome],uni:{fim:Number(a),dimensao:{x:s.lado,y:s.altura}}}))}function Hl(o,t,e,a,s,n,r){function i(l,c){o.push({id:t+":luz:"+l,tok:c.tok,tipo:"aura",sksl:c.nome,w:c.lado,h:c.altura,...c.position,uni:[],z:1,camada:c.camada||(a.area?"DRAWING":"ATTACHMENT")})}if(r||Hs(e,a,s).forEach((l,c)=>i(c,l)),!a.area||!e.alvos?.length)return;const f=new Set(a.cel.map(l=>l.join(",")));for(const l of new Set(e.alvos.slice(0,3))){const c=n.get(l);if(!c||!xe(f,ta(c,s)))continue;const{cx:u,cy:p,r:m}=na(c,s),h=s*.52;i(l,{nome:e.fase==="Noite"?"luaAlvo":"sorteAlvo",tok:l,lado:h,altura:h,camada:"ATTACHMENT",position:{x:u+.68*m-h/2,y:p-.72*m-h/2}})}}const Us=ka+`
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
`,Js=`
uniform float2 eixo;
uniform float par;
uniform float escala;
`,Ga=(o,t="")=>Us+Js+t+`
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
}`,Ks={"Aprimorar Carisma":`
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
  `};for(const o of["I","II"])Ks["Transmutação Bestial "+o]=`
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
  `;const ja={},st={};for(const[o,t]of Object.entries(Ks))ja[o]=[1020,Ga(`
    float f=smoothstep(0.,.8,fim>.5?1.-t:t);
    float h=fim>.5?t:t-1.;
    float surto=sino(fase(t,.31,.82))*(1.-fim);
    op=f;
    ${t}
  `)],st[o]=Us+Js+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*escala;
      float r=length(p),a=atan(p.y,p.x+.00001);
      float f=1.,surto=0.,h=time,tinta=0.,luzV=0.,ouro=0.,op=.84;
      ${t}
      return obsidiana(tinta,luzV,ouro,op);
    }`;for(const o of["I","II"]){const t=o==="II";ja["Palma de Thenebris "+o]=[t?2090:1460,Ga(`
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
  `,"uniform float3 batidas;")],ja["Taqat Thenebris "+o]=[t?1830:1220,Ga(`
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
  `)],ja["Redirecionar Ataque "+o]=[t?1680:1170,Ga(`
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
  `,"uniform float3 batidas;uniform float2 recuo;")]}ja["Thenebris Hudur"]=[1550,Ga(`
  if(r>=1.)return half4(0.);
  float dobra=batidas.x;
  float d=r-dobra-.034*sin(12.*a+9.*t);
  tinta=.88*fio(r,.97)*smoothstep(.0,.45,t);
  luzV=brilho(d,.021)+.62*brilho(d-.086,.035);
  luzV+=batidas.y*fio(fract(2.55*a+1.26*r-1.57*t)-.5,.065)*fio(r-.52,.43);
  ouro=brilho(d,.04)*batidas.z;
  op*=1.-smoothstep(.91,1.,r);
`,"uniform float3 batidas;")];ja["Espelho Negro"]=[1330,Ga(`
  float2 q=gira(p,.24)*float2(1.46,1.);
  float d=length(q)-.49*sai(fase(t,0.,.34))*(1.-smoothstep(.72,.95,t));
  tinta=1.-smoothstep(-.03,.03,d);
  luzV=1.47*brilho(d,.024)+tinta*.36*brilho(q.y-q.x*.46+.056*sin(8.*q.x+5.*t)-1.54*t+.79,.051);
  ouro=brilho(d-.039,.012)+.71*fio(q.x,.018)*fio(abs(q.y)-.55,.093);
`)];ja["Passo Nebuloso"]=[1270,Ga(`
  float u=par>.5?fase(t,.32,.97):1.-fase(t,.05,.61);
  float d=r-.59*u;
  float espiral=sin(3.*a+14.*r+(par-.5)*22.*t);
  op*=sino(u)*fio(r,.9);
  tinta=.54*fio(d,.32);
  luzV=brilho(d+.087*espiral,.055)+.64*fio(d,.31)*(.6+.49*espiral);
  return half4(half3(float3(.77,.83,1.)*op*sat(luzV)),half(op*sat(luzV+tinta)));
`)];ja["Troca de Portais"]=[1240,Ga(`
  float2 q=float2(p.x,(p.y-.32)*2.54);
  float d=length(q)-.66*sino(t);
  tinta=.88*(1.-smoothstep(-.06,0.,d));
  luzV=1.61*brilho(d,.04)+tinta*brilho(d+.22+.081*sin(5.*a+13.*t),.044);
  ouro=glifos(q,.77*sino(t),(par-.5)*5.*t,10.)+sino(fase(t,.41,.61))*fio(q.y,.06)*fio(q.x,.89);
`)];ja["Portal do Destino"]=[1380,Ga(`
  float2 q=gira(p,3.14*sai(fase(t,.18,.83)));
  float d=r-.59*sino(t);
  tinta=.81*fio(d,.13);
  luzV=1.34*brilho(d,.032)+brilho(d-.088,.016);
  ouro=glifos(q,.69*sino(t),0.,12.)+brilho(abs(q.x)-.61*abs(q.y),.02)*fio(q.y,.4)*sino(t);
`)];function _s(o,{de:t,destinos:e,cel:a,area:s,pontos:n},r){const i=o.n,f=e[0];if(!f)return[];function l(u,p,m=2,h=0,d={x:1,y:0}){return{lado:p,position:{x:u.x-p/2,y:u.y-p/2},tok:u.id,uni:{escala:m,par:h,eixo:d}}}function c(u,p){const m=p.x-u.x,h=p.y-u.y,d=Math.hypot(m,h);return d?{x:m/d,y:h/d}:{x:1,y:0}}if(i.startsWith("Taqat ")){if(!a.length)return[];const u=s.ang*Math.PI/180;return[l(f,r*a.length,a.length,0,{x:Math.cos(u),y:Math.sin(u)})]}if(i.startsWith("Palma "))return s?[l(f,2*r*s.R)]:[];if(i.startsWith("Redirecionar ")){const u=Math.hypot(t.x-f.x,t.y-f.y)/r,p=l({x:(t.x+f.x)/2,y:(t.y+f.y)/2},(u+2)*r,u+2,Math.max(.01,u),c(t,f)),m=(i.endsWith(" II")?1.86:1.54)*r;p.largura=Math.min(p.lado,Math.abs(t.x-f.x)+2*m),p.altura=Math.min(p.lado,Math.abs(t.y-f.y)+2*m);const h=(p.lado-p.largura)/2,d=(p.lado-p.altura)/2;return p.position.x+=h,p.position.y+=d,p.uni.recuo={x:h/r,y:d/r},[p]}return s?.f==="emanacao"?[l(t,r*(s.blk.n+2*s.R))]:i==="Ataque Guiado"?n.length?[l(n[0],1.65*r,1.65,0,c(n[0],f))]:[]:i==="Portal"||i==="Passo Nebuloso"?n.map((u,p)=>l(u,1.86*r,2,p)):i==="Troca de Portais"?e.slice(0,2).map((u,p)=>l(u,4*(u.r||r/2),2,p)):i==="Espelho Negro"?[l(n[0]||f,r*1.5,1.5)]:[l(f,4*(f.r||r/2))]}const Xs=(o,t,e)=>Math.max(0,Math.min(1,(o-t)/(e-t))),io=(o,t,e)=>Math.sin(Math.PI*Xs(o,t,e)),Ie=(o,t,e)=>1-(1-Xs(o,t,e))**3,Ul=o=>({x:io(o,.57,.91),y:Ie(o,.57,.91),z:io(o,.67,.99)}),Jl=o=>({x:io(o,0,.73),y:io(o,.14,.48),z:io(o,.27,.98)}),Kl=o=>({x:.94-.69*Ie(o,.13,.54)+.76*Ie(o,.71,.91),y:io(o,.06,.67),z:io(o,.71,.95)});function _l(o,t,e){const[a,s]=ja[o.n],n=o.n.startsWith("Palma ")?Ul:o.n.startsWith("Redirecionar ")?Jl:o.n==="Thenebris Hudur"?Kl:null;return _s(o,t,e).map(r=>{const i={...r.uni,lado:r.lado,fim:+!!o.encerrarTrevas};n&&(i.batidas=n(0));const f=n?(l,c)=>{l.uniforms.find(u=>u.name==="batidas").value=n(c)}:void 0;return{...r,shader:s,ms:o.encerrarTrevas?650:a,uni:i,mover:f,reserva:!!n}})}function Xl(o,t,e,a,s){if(Object.hasOwn(st,e.n))for(const[n,r]of _s(e,a,s).entries())o.push({id:t+":trevas:"+n,tok:r.tok,tipo:"aura",sksl:e.n,w:r.lado,...r.position,z:1,camada:a.area?"DRAWING":"ATTACHMENT",uni:Object.entries(r.uni).map(([i,f])=>({name:i,value:f}))})}const Ys=ka+`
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
`,Yl=Ys+`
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
`,lo=o=>Yl+o+"return half4(cor);}",Qs=`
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
}`,Ql=Qs+lo(`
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
`),Zl=`
  float r=length(p);
  float setor=(atan(p.y,p.x+.00001)/TAU+.5)*10.;
  float j=floor(setor);
  float u=fase(forma,.057*abs(j-7.),.62+.057*abs(j-7.));
  float2 q=float2((fract(setor)-.5)*2.13,(r-1.05-.48*(1.-sai(u)))/.194);
  q.y+=.25*abs(q.x);
  float d=max(max(abs(q.x),abs(q.y)),.635*(abs(q.x)+abs(q.y)));
  cor=mineral(q,d,.084)*smoothstep(0.,.2,u);
  cor=cobre(cor,ouro(.78*brilho(q.y+.83,.086)*fio(q.x,.8)*u*(.6+.38*cos(relogio*2.+j))));
`,af=`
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
`,of=`
  float2 q=abs(p);
  float2 v=float2(min(q.x,q.y),max(q.x,q.y));
  float x=v.x/(.79*forma+.001);
  float h=v.y-1.27+.15*abs(x)-.044*sin(relogio*3.1-abs(x)*3.);
  float junta=fract(x*4.+.5);
  float d=max(abs(x),max(abs(h)/.092,abs(junta-.5)*2.12));
  cor=mineral(float2(x,h*8.),d,.05);
  cor=cobre(cor,ouro((.35+.59*brilho(x-fract(relogio*.8),.17))*brilho(h-.076,.03)*fio(x,1.)));
  cor*=smoothstep(0.,.14,forma);
`,tf=`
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
`,ef={"Armadura de Terra":Zl,"Casca Rochosa":af,[Aa]:tf,"Escudo Pétreo":of},Bt={[la]:Qs+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=coord/size*2.-1.;
      return anelAjudante(p,time);
    }`},Na={[la]:[1850,Ql],"Arremessar Rocha":[1580,lo(`
    float u=fase(t,.16,.72),v=fase(t,.71,1.);
    float peso=smoothstep(0.,.17,t)*(1.-smoothstep(.715,.78,t));
    float2 q=gira(p,-u*2.56)/(.73+.14*sino(u));
    cor=poeira(.45*sino(u)*brilho(z.y,.23)*rastro(z.x,-.31,1.64));
    cor=cobre(cor,rocha(q)*peso);
    cor=cobre(cor,ouro(.77*onda(p,sai(v)*1.34,.095)*sino(v)));
    cor=cobre(cor,lascas(p,v,1.13,budget));
  `)],"Lanças de Terra":[1740,lo(`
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
  `)],Fissura:[1280,lo(`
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
  `)]};Na["Fissura I"]=Na.Fissura;Na["Fissura II"]=[Na.Fissura[0],lo(`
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
  `)];const rf=lo(`
  float v=fase(t,.52,1.);
  float u=fase(t,0.,.59);
  float2 q=ordem>.5?gira(z,1.35-u*2.84):z;
  float b=1.-smoothstep(.53,.68,t);
  cor=poeira(.61*brilho(q.y,.069)*rastro(q.x,.36,1.54)*sino(u));
  cor=cobre(cor,gume(q)*b);
  if(ordem>.5)cor=cobre(cor,ouro(.91*onda(q,.94,.045)*smoothstep(-.02,.54,q.x)*sino(u)));
  cor=cobre(cor,lascas(p,v,.91,budget));
`);for(const[o,t]of Object.entries(ef)){const e=o===Aa?1240:o==="Escudo Pétreo"?770:1350;Bt[o]=Ys+`
    uniform float time;
    uniform float2 size;
    uniform float saldo;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*${o===Aa?"4.3":"3.32"};
      float4 cor=float4(0.);
      float forma=1.,relogio=time;
      ${t}
      return half4(cor);
    }`,Na[o]=[e,lo(`
    float saldo=3.,relogio=t-1.;
    float forma=fim>.5?1.-t:t;
    if(fim>.5)p.y-=1.65*t*t;
    ${t}
    float angulo=atan(p.y,p.x+.00001);
    float frente=length(p)-(.61+.72*forma);
    cor=cobre(cor,ouro(brilho(frente,.055)*sino(t)*(.58+.38*sin(angulo*12.))));
    cor=cobre(cor,lascas(p-float2(0.,.48),fim>.5?t:fase(t,.33,1.),1.06,budget));
    if(fim>.5)cor*=1.-smoothstep(.62,1.,t);
  `)]}const ut=(o,t,e)=>Math.max(0,Math.min(1,(o-t)/(e-t))),ae=(o,t)=>{const e=Math.hypot(o,t);return e?{x:o/e,y:t/e}:{x:1,y:0}};function sf(o,t,e,a,s=[],n){const r=o.n;if(!e.length||!Object.hasOwn(Na,r))return[];const[i,f]=Na[r],l=!!o.encerrarTerra,c=(d,x,M,y,q=0,v=!1,z)=>{const w=j=>{const{x:S,y:I}=d(j);return{x:S-M/2,y:I-M/2}};return{position:w(0),lado:M,tok:z,ms:l?780:i,shader:f,uni:{lado:M,escala:x,eixo:y,ordem:q,fim:Number(l)},mover:v?(j,S)=>{j.position=w(S)}:void 0}},u=e[0],p={x:1,y:0};if(/^Fissura( I{1,2})?$/.test(r)){if(!s.length)return[];const d=M=>{const[y,q]=s[Math.min(s.length-1,Math.floor(M*s.length))];return{x:(y+.5)*a,y:(q+.5)*a}},x=n.ang*Math.PI/180;return[c(d,a/2,a,{x:Math.cos(x),y:Math.sin(x)},s.length,!0)]}if(r===la){const d=u.r||a*.47;return[c(()=>u,d,3.52*d,p,0,!1,u.id)]}const m=t.r||a*.5;if(r==="Arremessar Rocha"){const d=u.x-t.x,x=u.y-t.y,M=ae(d,x);return[c(q=>{const v=ut(q,.16,.72),z=.56*m*ut(q,0,.16)*(1-v),w=Math.min(a*1.65,.24*Math.hypot(d,x));return{x:t.x+d*v-M.x*z,y:t.y+x*v-M.y*z-4*w*v*(1-v)}},m,4.2*m,M,0,!0)]}if(r==="Lanças de Terra")return Array.from({length:3},(d,x)=>{const M=e[x%e.length],y=ae(M.x-t.x,M.y-t.y),v=c(j=>{const S=ut(j,.21+.144*x,.48+.144*x)**2,I=m*1.13*(x-1)*(1-S);return{x:t.x+(M.x-t.x)*S-y.y*I,y:t.y+(M.y-t.y)*S+y.x*I}},.78*m,2.72*m,y,x,!0),z=.144*x,w=v.mover;return v.mover=(j,S)=>{w(j,S),S===1&&(j.visible=!1)},v.fase=j=>j<.21?j:j<.21+z?.21:j<.71+z?j:1,v});if(r===Aa&&o.lamina){const d=ae(u.x-t.x,u.y-t.y);return[{...c(y=>{const q=ut(y,0,o.corte?.35:.56)**(o.corte?.7:1.7),v=1.24*m*(1-q);return{x:t.x+(u.x-t.x)*q+d.x*v,y:t.y+(u.y-t.y)*q+d.y*v}},.89*m,3.44*m,d,+!!o.corte,!0),shader:rf,ms:o.corte?890:1090}]}const h=u.r||a/2;return[c(()=>u,h,(r===Aa?4.3:3.32)*h,p,0,!1,u.id)]}function nf(o,t,e,a,s){if(!a||!Object.hasOwn(Bt,e.n)||e.n===la&&!a.id)return;const n=(a.r||s/2)*(e.n===la?2.58:e.n===Aa?4.3:3.32);o.push({id:t+":terra",tok:a.id,x:a.x-n/2,y:a.y-n/2,w:n,tipo:"aura",sksl:e.n,z:.7,uni:e.n===la?[]:[{name:"saldo",value:ss(e)}]})}function Zs(o){const t=o?.metadata?.[D];return!t||t.semPv||t.pv==null||t.pv===""||!Number.isFinite(+t.pv)?null:+t.pv}const Ye=o=>!o||(Zs(o)??1)<=0;function lf(o,t){const e=new Set;return async function(s,n,r){const i=s.id+":"+n.id,f=n.alvos[0],l=o.player.id;if(!(e.has(i)||!ga(s,s.metadata[D],t(),l))){e.add(i);try{if(r){const[c]=await o.scene.items.getItems([f]);if(!Ye(c))return}await o.scene.items.updateItems([s.id],c=>{const u=c[0],p=u?.metadata?.[D];if(!p?.efx||!ga(u,p,t(),l))return;const m=p.efx.findIndex(h=>h.id===n.id&&h.n===la&&h.alvos?.[0]===f);m>=0&&p.efx.splice(m,1)})}finally{e.delete(i)}}}}const vo=o=>o==="Fado"||o==="Equinócio",Cr=o=>o==="Lanças de Terra"?15:o==="Troca de Portais"?6:o==="Equinócio"||an(o)?9:0,an=o=>["Grito de Guerra","Estrategista","Resposta Tática"].includes(o);function ff(o,t){return o==="Guardião do Refúgio"?Math.max(0,Math.floor(ni(t).sab)):vo(o)||o==="Lanças de Terra"?3:o==="Troca de Portais"?2:o==="Kettō"||o==="Resposta Tática"?1:64}function mo(o,t,e=9){const a=(s,n)=>Math.max(0,s-n-t.n+1,n-s-o.n+1);return bs(a(o.x,t.x),a(o.y,t.y))<=e/1.5}const pa="Prancha Telúrica",on=La+"/prancha",Xa=(o,t)=>La+"/prancha:"+o+":"+t,tn=(o,t)=>Xa(o,t)+":veios",pt=(o,t)=>(o?.efx||[]).find(e=>e.n===pa&&(!t||e.id===t)),Te=(o,t=!0)=>o.map(([e,a],s)=>[s?_.LINE:_.MOVE,e,a]).concat(t?[[_.CLOSE]]:[]),cf=o=>Te([[-o*.46,-o],[o*.46,-o*.96],[o*.48,o],[-o*.42,o*.97]]),uf=o=>[...Te([[-o*.26,-o*.6],[0,-o*.2],[-o*.08,o*.3],[o*.2,o*.72]],!1),...Te([[o*.24,-o*.78],[o*.1,-o*.3]],!1)];function Nt(o,t){const e=na(o,t);return{x:e.cx+e.r*1.08+t*.47,y:e.cy}}function pf(o,t,e,a){const s={[on]:{tok:o.id,efx:t.id}},n=Xo().id(Xa(o.id,t.id)).name(pa).layer("PROP").position(a).zIndex(1).commands(cf(e)).fillColor("#6a5236").fillOpacity(.92).strokeColor("#a8875c").strokeOpacity(1).strokeWidth(e*.035).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata(s).visible(!t.voando);t.solta||n.attachedTo(o.id);const r=Xo().id(tn(o.id,t.id)).name(pa+" · veios").layer("PROP").position(a).zIndex(2).commands(uf(e)).fillOpacity(0).fillColor("#6a5236").strokeColor("#e0c48e").strokeOpacity(1).strokeWidth(e*.02).attachedTo(Xa(o.id,t.id)).locked(!0).disableHit(!0).metadata(s).visible(!t.voando);return[n.build(),r.build()]}function df(){let o=Promise.resolve(),t=new Set;const e=new Map;return function a(s,n,r){const i=g.player.id,f=new Map(s.filter(p=>p.metadata?.[on]).map(p=>[p.id,p])),l=[];for(const p of s){const m=p.metadata?.[D];for(const h of m?.efx||[])h.n===pa&&l.push({t:p,e:h,f:m})}const c=new Set(l.flatMap(({t:p,e:m})=>[Xa(p.id,m.id),tn(p.id,m.id)])),u=[...f.keys()].filter(p=>!c.has(p));!l.length&&!u.length||(o=o.then(async()=>{let p=null;const m=async y=>y.por===i?!0:n!=="GM"?!1:(p??(p=new Set((await g.party.getPlayers()).map(q=>q.id))),!y.por||!p.has(y.por));u.length&&await g.scene.items.deleteItems(u).catch(()=>{});const h=[],d=[],x=[];for(const{t:y,e:q,f:v}of l){if(!ga(y,v,n,i)||!await m(q))continue;const z=Xa(y.id,q.id),w=f.get(z);if(!w){if(e.has(z)||e.set(z,Date.now()),Date.now()-e.get(z)<1100){t.has(z)||(t.add(z),setTimeout(()=>{t.delete(z),g.scene.items.getItems().then(S=>a(S,n,r)).catch(()=>{})},1150));continue}e.delete(z),h.push(...pf(y,q,r,q.solta||Nt(y,r)));continue}const j=!q.voando;q.solta&&(w.attachedTo||w.visible!==j)?d.push({id:z,e:q,mover:!!w.attachedTo}):!q.solta&&(w.attachedTo!==y.id||w.visible!==j)&&x.push({id:z,t:y,e:q,volta:w.attachedTo!==y.id})}h.length&&await g.scene.items.addItems(h).catch(console.warn);const M=[...d,...x];if(M.length){const y=new Map(M.map(v=>[v.id,v])),q=M.flatMap(v=>[v.id,v.id+":veios"]);await g.scene.items.updateItems(q,v=>v.forEach(z=>{const w=y.get(z.id)||y.get(z.id.replace(/:veios$/,"")),j=z.id.endsWith(":veios");z.visible=!w.e.voando,!j&&(w.e.solta?w.mover&&(z.attachedTo=void 0,z.position={x:w.e.solta.x,y:w.e.solta.y}):(z.attachedTo=w.t.id,w.volta&&(z.position=Nt(w.t,r))))})).catch(console.warn)}}).catch(console.warn))}}const mf="Portal";function en(o,t){return!o&&!t?null:Math.abs(o)>=Math.abs(t)?[Math.sign(o)||0,0]:[0,Math.sign(t)||0]}const hf=o=>[0-o[0]||0,0-o[1]||0];function bf(o,t,e,a){return o===1?a[0]?hf(a[0]):[1,0]:en(e.x-t.x,e.y-t.y)||[-1,0]}const rn=o=>Array.isArray(o)&&o.length===2&&o.every(t=>Array.isArray(t)&&t.length===2&&Math.abs(t[0])+Math.abs(t[1])===1);function Rr(o,t,e){const a=t.x-o.x,s=t.y-o.y,n=Math.hypot(a,s)||1,r=a/n,i=s/n,f=-i,l=r,c=e*.2,u=e*.06,p={x:t.x-r*c,y:t.y-i*c};return[[o.x+f*u,o.y+l*u],[p.x+f*u,p.y+l*u],[p.x+f*c*.85,p.y+l*c*.85],[t.x,t.y],[p.x-f*c*.85,p.y-l*c*.85],[p.x-f*u,p.y-l*u],[o.x-f*u,o.y-l*u]].map(([h,d],x)=>[x?_.LINE:_.MOVE,h,d]).concat([[_.CLOSE]])}function Oe(o,t,e,a){const s={x:o.x+t[0]*a*1.02,y:o.y+t[1]*a*1.02},n={x:o.x+t[0]*a*.3,y:o.y+t[1]*a*.3};return e?Rr(n,s,a):Rr(s,n,a)}const $r=(o,t)=>({x:Math.floor(o.x/t),y:Math.floor(o.y/t)});function gf(){const o=new Map,t=new Set;let e=Promise.resolve();const a=(n,r,i,f)=>{t.add(n.id),o.set(n.id,{x:(r+.5)*f,y:(i+.5)*f}),e=e.then(()=>g.scene.items.updateItems([n.id],l=>l.forEach(c=>{const u=na(c,f);c.position={x:c.position.x+(r+.5)*f-u.cx,y:c.position.y+(i+.5)*f-u.cy}}))).catch(console.warn).finally(()=>t.delete(n.id))},s=(n,r,i,f,l)=>!n.some(c=>c.id!==r.id&&(c.visible||f==="GM")&&(()=>{const u=ta(c,l);return u.x<=i.x&&i.x<u.x+u.n&&u.y<=i.y&&i.y<u.y+u.n})());return function(r,i,f){const l=[];for(const h of r)for(const d of h.metadata?.[D]?.efx||[])d.n===mf&&Array.isArray(d.pontos)&&d.pontos.length===2&&rn(d.lados)&&l.push(d);const c=r.filter(h=>["CHARACTER","MOUNT"].includes(h.layer)),u=[];for(const h of c){if(t.has(h.id))continue;const d=na(h,f),x=o.get(h.id);o.set(h.id,{x:d.cx,y:d.cy}),x&&(Math.abs(x.x-d.cx)>.5||Math.abs(x.y-d.cy)>.5)&&u.push({t:h,a:x,g:d})}const p=new Set(c.map(h=>h.id));for(const h of o.keys())p.has(h)||o.delete(h);if(!l.length||!u.length)return;const m=g.player.id;for(const{t:h,a:d,g:x}of u){const M=h.lastModifiedUserId;if(M?M!==m:i!=="GM")continue;const y=ta(h,f);for(const q of l){const v=$r(q.pontos[0],f);if(y.n!==1||y.x!==v.x||y.y!==v.y)continue;const[z,w]=q.lados,j=(v.x+.5)*f,S=(v.y+.5)*f;if((d.x-j)*z[0]+(d.y-S)*z[1]<=0){g.notification.show("Portal: entre pelo lado da seta.","WARNING");break}const I=$r(q.pontos[1],f),C={x:I.x+w[0],y:I.y+w[1]};if(i!=="GM"&&h.locked)break;if(!s(c,h,C,i,f)){const K={x:v.x+z[0],y:v.y+z[1]};g.notification.show("Portal: a saída está ocupada. A criatura é expulsa de volta.","WARNING"),s(c,h,K,i,f)?a(h,K.x,K.y,f):a(h,Math.floor(d.x/f),Math.floor(d.y/f),f);break}a(h,C.x,C.y,f);break}}}}const No=ho+"/mapa",dt={"Olhar do Campeão":{k:"fraco",el:"Neutro"},"Segredo Viscoso":{k:"cura",el:"Criação"}},xf=(o,t)=>t==="Olhar do Campeão"?o.app?.orig==="Campeão":t!=="Segredo Viscoso"||ns(o,t),yf=["Espelho Negro","Invocar Espírito da Natureza I","Passo Nebuloso","Portal"],sn=["Prancha Telúrica","Casca Rochosa","Dança das Lâminas","Escudo Pétreo","Golpe Veloz","Passos Leves","Transmutação Bestial I","Transmutação Bestial II"],vf=["Lanças de Terra","Troca de Portais","Guardião do Refúgio","Estrategista","Grito de Guerra","Fado","Equinócio"],qf=/Ataque Furtivo|Estudar Alvo|Presa Jurada|Munições Rúnicas|Flechas Rúnicas|Indulgência e Julgamento|Ataque com Escudo|Inferioridade|Cura Acelerada|Passos do Vento|Precisão Elétrica|Segredo |Disparo |Tensionar|Dobra Mirada|Resposta Tática|Investida|Golpe Pesado|Impacto Elemental|Canalização Divina|Égide|Kiai|Kettō/;function Mf(o){return o.n==="Olhar do Campeão"?"alvo":o.n==="Segredo Viscoso"||vo(o.n)?"grupo":["Segredo Perfumado","Segredo Frutífero","Segredo Frondoso"].includes(o.n)?"eu":Va(o.n)?Va(o.n).f==="emanacao"?"eu":"area":yf.includes(o.n)?"ponto":o.n==="Ataque Guiado"?"guia":vf.includes(o.n)?"grupo":o.c==="Magia"?sn.includes(o.n)?"eu":"alvo":qf.test(o.n)?"alvo":"eu"}function Pe(o,t,e,a,s,n){return nn(Va(o),t,e,a,s,n)}function nn(o,t,e,a,s,n){if(!o)return;o.alt&&n?.forma===o.alt.f&&(o={...o,...o.alt});const r=ta(t,a),i=Math.max(1,Math.round((s>0&&s<=60?s:o.t)/1.5)),f={f:o.f,R:i};if(o.f==="reta"&&o.l&&(f.W=Math.max(1,Math.round(o.l/1.5))),o.f==="emanacao")f.blk=r;else if(e){if(o.f==="quadrado")f.box=[Math.round(e.x/a-i/2),Math.round(e.y/a-i/2),i,i];else if(o.f==="circulo")f.o=[Math.round(e.x/a),Math.round(e.y/a)];else if(f.ang=45*Math.round(Math.atan2(e.y/a-r.y-r.n/2,e.x/a-r.x-r.n/2)*4/Math.PI),f.o=gs(r,f.ang),f.W>1){const l=f.ang*Math.PI/180,c=r.x+r.n/2,u=r.y+r.n/2,p=e.x/a-c,m=e.y/a-u,d=Math.abs(Math.cos(l))>=Math.abs(Math.sin(l))-1e-9?m-p*Math.tan(l):p-m/Math.tan(l);f.lado=d<0?-1:1}}else return;return f}function wf(o){const t=wi(),e=o.dpi;let a=null,s=Promise.resolve();const n=b=>s=s.then(b).catch(k=>{console.warn(k),a&&j("Não foi possível concluir. Confira as permissões."),g.notification.show("Não foi possível concluir a seleção. Confira a cena e as permissões.","WARNING")}),r=b=>b&&(b.visible||o.papel()==="GM")&&["CHARACTER","MOUNT","PROP"].includes(b.layer),i=b=>r(b)&&V(b)&&ga(b,V(b),o.papel(),g.player.id),f=async b=>(await g.scene.items.getItems([b]))[0],l=()=>{if(gi(a.n)){const b=a.de&&V(a.de)?.mana?.[0];if(a.opAuto&&a.op?.mana!==b&&(a.op=null,a.opAuto=!1),!a.op){if(!a.de)return!1;xi.includes(b)&&(a.op={mana:b},a.opAuto=!0)}}return xr(a.n)&&!a.op},c=()=>{const b=Va(a.n);return!!b&&!b.al},u=()=>a.n==="Flecha de Sangue",p=()=>a.criado?a.tipo==="area"&&!["circulo","quadrado"].includes(a.criado.ar.f)||a.tipo==="eu"?0:a.criado.al:a.lamina?9:!c()&&a.m||Cr(a.n)||(u()?1.5:a.n===la?7.5:["Arremessar Rocha","Cacos de Gelo"].includes(a.n)?15:["Absorção Sanguínea","Bênção de Aqua","Deteriorar Ferimento","Espelho Negro","Estouro Gélido","Chão Escorregadio","Nuvem de Neblina"].includes(a.n)?9:0)||(a.n==="Fissura no Ar"?15:a.n==="Invocar Espírito da Natureza I"?6:a.n==="Retorno"&&a.op?.mesmaOrigem?9:0);function m(b){if(!b||!a.de)return;const k=e(),A=ta(a.de,k),E=45*Math.round(Math.atan2(b.y/k-A.y-A.n/2,b.x/k-A.x-A.n/2)*4/Math.PI);return{f:"reta",R:4,ang:E,o:gs(A,E)}}const h=()=>a.criado?nn(a.criado.ar,a.de,a.pontos[0],e()):a.prancha?m(a.pontos[0]):Pe(a.n,a.de,a.pontos[0],e(),c()?a.m:null,a.op);function d(){if(a.lamina||a.prancha)return null;const b=Po(a.n);if(b?.c!=="Magia")return null;const k=a.de&&b.cont&&gr(V(a.de),b)||b.r,A=c()?(a.op?.forma==="cone"&&Va(a.n).alt?"Cone "+Va(a.n).alt.t:Va(a.n).t)+" m":u()?"1,5 m da vítima":["Flecha Gélida","Volí Tyfónas"].includes(a.n)?"Arma":a.n==="Passo Nebuloso"?"6 m":yi[a.n];return{r:a.r,m:a.m,baseR:k,baseM:A,tamanho:c()}}const x=()=>a.n==="Equinócio"&&!a.pontos.length;function M(b){const k=p();if(a.prancha||!k||c())return!0;if(a.n==="Chão Escorregadio"||a.n==="Estouro Gélido"){const[O,L,T]=Pe(a.n,a.de,b,e()).box;return mo(ta(a.de,e()),{x:O+Math.floor(T/2),y:L+Math.floor(T/2),n:1},k)}if(a.tipo==="ponto"||a.tipo==="guia"){const O={x:Math.floor(b.x/e()),y:Math.floor(b.y/e()),n:1};if(a.n==="Portal"){const L=a.pontos[0];return!L||L===b||a.pontos.length===2&&a.pontos[1]!==b?!0:mo({x:Math.floor(L.x/e()),y:Math.floor(L.y/e()),n:1},O,k)}return mo(ta(a.de,e()),O,k)}const A=Math.round(b.x/e()),E=Math.round(b.y/e());return mo(ta(a.de,e()),{x:A-1,y:E-1,n:2},k)}const y=()=>a.n==="Kettō"||vo(a.n)||Cr(a.n)||a.n==="Guardião do Refúgio"||p()>0,q=()=>a.criado?a.criado.qt:ff(a.n,V(a.de));function v(b,k=a.alvos[0]){if(a.n===Q){const E=el(b,a.de,o.papel(),g.player.id);if(E)return E}if(!r(b)||a.n!==Q&&b.layer==="PROP"&&!V(b))return"Escolha uma criatura visível.";if(a.n===la){if(b.id===a.de.id)return"Escolha o token do ajudante, diferente do conjurador.";const E=Zs(b);if(E===null)return"Ative a barra de PV do ajudante antes de escolhê-lo.";if(E<=0)return"O ajudante precisa ter PV acima de zero."}if(a.n==="Kettō"&&(b.id===a.de.id||dr(V(b))))return"Escolha outra criatura consciente.";if(a.lamina&&b.id===a.de.id||b.id===a.de.id&&["Guardião do Refúgio","Resposta Tática","Grito de Guerra"].includes(a.n))return"Escolha outra criatura.";const A=p();return u()&&!k?"":A&&!mo(ta(u()?k:a.de,e()),ta(b,e()),A)?"Escolha uma criatura a até "+A+" m.":vo(a.n)&&!xe(a.casas,ta(b,e()))?"Escolha dentro da área.":""}function z(){if(a.criado&&a.tipo==="grupo")return a.alvos.length+"/"+q()+" criaturas"+(p()?" · até "+p().toLocaleString("pt-BR")+" m":"")+". Toque para alternar.";if(a.criado&&a.tipo==="alvo"&&!a.alvos.length)return"Escolha uma criatura"+(p()?" a até "+p().toLocaleString("pt-BR")+" m":"")+".";if(a.n===Q)return a.alvos.length?"Ficha temporária em "+a.alvos[0].name+". A original volta ao fim.":a.pontos.length?"Criar uma miniatura na casa selecionada.":"Toque numa casa livre ou em uma miniatura sua a até "+p()+" m.";if(a.lamina)return"Lâmina · corte a 1,5 m ou arremesso até 9 m.";if(a.prancha)return a.pergunta?"A prancha atingiu uma criatura?":(a.resumo?a.resumo+" · ":"")+"Toque na direção do arremesso (linha de 6 m). Cancelar estilhaça a prancha.";if(a.n===la)return"Escolha o token do ajudante com PV acima de zero a até "+p().toLocaleString("pt-BR")+" m.";if(a.n==="Kettō")return"Escolha um adversário que possa ver ou ouvir.";if(a.n==="Armadura de Terra")return"Toque · escolha uma criatura sem armadura.";if(u())return a.alvos.length?a.alvos.length===1?"2/2 · A mesma vítima ou alvo a até "+p()+" m dela.":"Ataque → magia":"1/2 · Escolha a vítima do ataque.";if(a.n==="Segredo Viscoso")return"Escolha 2 ou mais aliados afetados pela magia.";if(a.n==="Sede Carmesim")return"Selecione a criatura viva que você atingiu.";if(a.n==="Absorção Sanguínea")return"Selecione a criatura ferida por você.";if(a.tipo==="area"&&a.resumo)return a.resumo;if(a.n==="Troca de Portais")return a.alvos.length+"/2 criaturas voluntárias a até "+p()+" m.";if(a.n==="Lanças de Terra")return a.alvos.length+"/3 lanças · até "+p()+" m. Pode repetir o alvo.";if(x())return"Escolha o centro a até "+p()+" m. Depois, até 3 criaturas.";if(a.n==="Guardião do Refúgio")return q()?"SAB · "+a.alvos.length+"/"+q()+" outras criaturas. Toque para alternar.":"Sem alvos. Confira o modificador de Sabedoria na ficha.";if(vo(a.n))return a.alvos.length+"/3 escolhidas · "+a.resumo;if(an(a.n))return(a.n==="Resposta Tática"?"1 aliado":a.alvos.length+" selecionados")+" · até 9 m"}function w(){return!a.de||l()||a.editando||x()||a.alvos.length>q()?!1:a.n===Q?a.alvos.length+a.pontos.length===1:a.n===la?a.alvos.length===1:u()?a.alvos.length===2:a.n==="Segredo Viscoso"?a.alvos.length>=2:a.tipo==="eu"?!0:a.tipo==="guia"?!!a.pontos.length&&!!a.alvos.length:["ponto","area"].includes(a.tipo)?a.pontos.length===(a.n==="Portal"?2:1):a.alvos.length>=(a.n==="Troca de Portais"?2:1)}function j(b){const k=a.de?z()||(a.n==="Passo Nebuloso"?"Escolha uma casa livre e visível a até "+(a.m??6)+" m.":a.tipo==="eu"?"Confirme o efeito no próprio conjurador.":a.tipo==="area"?"Toque na área ou direção e confirme.":a.tipo==="ponto"?a.n==="Portal"?a.pontos.length%2===0?"Entrada: ponha o dedo na casa e deslize para o lado da entrada.":"Saída: ponha o dedo na casa e deslize para o lado da saída.":"Toque na casa de destino.":a.tipo==="guia"&&!a.pontos.length?"Escolha uma casa e depois uma criatura.":a.tipo==="grupo"?"Toque nos alvos. Repita para desmarcar.":"Toque no alvo e confirme."):"Toque no conjurador que você controla.",A=a.alvos.map(B=>B.name||"Alvo").join(", "),E=new Set(a.alvos.map(B=>B.id)),O=B=>a.de?a.tipo==="eu"||!r(B)?!1:a.n===Q?!v(B):!y()||x()||a.tipo==="area"||a.tipo==="ponto"?!0:!v(B)&&(a.tipo!=="grupo"||a.alvos.length<q()||E.has(B.id)):i(B),L=a.tokens.filter(O).map(B=>[B.id,(E.has(B.id)?"✓ ":"")+(B.name||"Sem nome")]),T=x()||["area","ponto"].includes(a.tipo)||a.tipo==="guia"&&!a.pontos.length,F=a.de?a.n===Q?"Miniatura":a.n===la?"Token do ajudante":u()?a.alvos.length?"Alvo da magia":"Vítima do ataque":T?"Área centrada ou orientada pelo token":"Alvo":"Conjurador",P=a.n===Q&&a.op?a.cm??(a.de?kr(V(a.de)):1):null,G=b||(a.n===Q?k:"")||[a.de?.name,y()?k:a.resumo||k,A].filter(Boolean).join(" · "),$=[a.op?.acerto===!0?"Acertou":a.op?.acerto===!1?"Só disparo":"",a.op?.fase,a.op?.besta,a.op?.mana].filter(Boolean).join(" · "),Y=[a.r!=null?a.r?a.r+" rod.":"Instantânea":"",a.m!=null?a.m+" m":""].filter(Boolean).join(" · ");w()||(a.custo=null),t.postMessage({acao:"estado",cm:P,besta:P?js({...a.op,cm:P}):null,pergunta:!!a.pergunta,rotulo:a.prancha?"Arremessar":"",custo:a.custo,saldo:a.saldo,aviso:b,modal:a.modal,id:a.id,n:a.n,pronto:w(),lista:L,etapa:F,extra:$,antes:l(),config:d(),msg:[Y,G].filter(Boolean).join(" · ")})}const S=async()=>{a?.previa&&(await g.scene.local.deleteItems(a.previa),a.previa=null,a.resumo=null)};async function I(b){if(await S(),a.de){a.pontos.some(P=>!M(P))&&(a.pontos=[],a.alvos=[],b="Fora do alcance. Escolha de novo a até "+p()+" m.");const k=e(),A=h(),E=A?ye(A):[],O=Bo(E,k),L=[];if(y()){a.tokens=await g.scene.items.getItems(r),a.casas=new Set(E.map($=>$.join(",")));const P=a.alvos.map($=>a.tokens.find(Y=>Y.id===$.id)),G=u()?P[0]&&!v(P[0],null)?P.filter($=>!v($,P[0])):[]:P.filter($=>!v($)).slice(0,q());G.length!==a.alvos.length&&(b="Seleção mudou. Confira os alvos antes de confirmar."),a.alvos=G}const T=new Set([a.de,...a.alvos.filter(P=>P.id!==a.de.id)]);if(E.length){y()||(a.tokens=await g.scene.items.getItems(r));const P=new Set(E.map(J=>J.join(","))),G=a.tokens.filter(J=>(J.layer!=="PROP"||V(J))&&xe(P,ta(J,k))),$=J=>{const ya=V(J);return ya&&ya.jog?.length?"pj":"npc"},Y=J=>!a.criado||a.criado.quem==="todos"||$(J)===$(a.de)==(a.criado.quem==="aliados"),B=vo(a.n)?a.alvos:G.filter(J=>(J.id!==a.de.id||!ui(A))&&Y(J));a.ids=B.map(J=>J.id),a.atingidos=B.length;for(const J of B)J.id!==a.de.id&&T.add(J);const Ea=pi(A.f,A.R*1.5),Ma=G.length+" na área · "+B.length+(B.length===1?" atingida":" atingidas");a.resumo=Ea+" · "+Ma;const Ia=E.map(J=>J[0]),aa=(Math.min(...Ia)+Math.max(...Ia)+1)*k/2,xa=Math.min(...E.map(J=>J[1]))*k;[a.n+" · "+Ea,Ma].forEach((J,ya)=>{const co=k*(ya?.21:.26),it=co*Math.max(18,J.length);L.push(Et().id(a.id+":info"+ya).plainText(J).textType("PLAIN").width(it).height(co*1.45).fontSize(co).fontWeight(700).textAlign("CENTER").textAlignVertical("MIDDLE").padding(0).fillColor(ya?"#ffdf87":"#fff8ec").strokeColor("#150a07").strokeWidth(co*.1).position({x:aa-it/2,y:xa-k*(ya?.31:.65)}).layer("TEXT").locked(!0).disableHit(!0).build())})}const F=(P,G,$)=>{for(let Y=0;Y<32;Y++)O.push([Y?_.LINE:_.MOVE,P+$*Math.cos(Y*Math.PI/16),G+$*Math.sin(Y*Math.PI/16)]);O.push([_.CLOSE])};for(const P of T){const G=na(P,k);F(G.cx,G.cy,G.r*1.04)}if(!A)for(const P of a.pontos)F(P.x,P.y,k*.4);a.n==="Portal"&&a.pontos.forEach((P,G)=>{const $=a.arrasto?.i===G&&a.arrasto.lado||a.lados?.[G];$&&O.push(...Oe(P,$,G===1,k))}),a.arrasto?.lado&&a.arrasto.i===a.pontos.length&&O.push(...Oe(a.arrasto.c,a.arrasto.lado,a.arrasto.i===1,k)),await g.scene.local.addItems([...L,Xo().id(a.id).name("Prévia · "+a.n).layer("TEXT").locked(!0).disableHit(!0).commands(O).strokeColor("#ffdf87").strokeWidth(k*.035).fillColor("#f7be4a").fillOpacity(.15).build()]),a.previa=[a.id,...L.map(P=>P.id)]}j(b)}async function C(b=!0){if(!a)return;if(a.prancha&&!a.lancada)await ia(a).catch(console.warn);else if(a.prancha&&a.pergunta)return X(!1);const{antes:k,modo:A,ferramenta:E,modal:O}=a;await S().catch(console.warn),a=null,await(O?g.modal:g.popover).close(ho).catch(console.warn),E&&(b&&k&&k!==No&&(await g.tool.activateTool(k).catch(console.warn),A&&A!==ho&&await g.tool.activateMode(k,A).catch(console.warn)),await g.tool.remove(No).catch(console.warn))}async function K(b){const k=b.criado&&Ai(b.criado);if(!k&&!Po(b.n)&&!b.hab&&!Object.hasOwn(dt,b.n))return;a&&await C();const A=!k&&b.n==="Kettō"?"ketto":b.hab||"",E=b.origem?await f(b.origem):null;if(b.origem&&!i(E))return g.notification.show("Escolha uma ficha que você controla.","WARNING");const O=k?{n:"✦ "+k.n,c:"Criado"}:Po(b.n)||{n:b.n,c:"Classe"},L=await g.scene.items.getItems(r);if(a={id:ro(),n:O.n,hab:A,tipo:Mf(O),de:E,alvos:[],pontos:[],tokens:L},k&&Object.assign(a,{criado:k,tipo:k.alvo==="area"?k.ar.f==="emanacao"?"eu":"area":k.qt>1?"grupo":"alvo"}),b.lamina){const F=O.n===Aa&&E&&ss(V(E).efx?.find(P=>P.id===b.lamina));if(!F)return a=null,g.notification.show("Esta dança já terminou.","WARNING");Object.assign(a,{lamina:b.lamina,saldoLaminas:F,tipo:"alvo"})}if(b.prancha){if(O.n!==pa||!E||!pt(V(E),b.prancha))return a=null,g.notification.show("Esta prancha já se desfez.","WARNING");const[F]=await g.scene.items.getItems([Xa(E.id,b.prancha)]);Object.assign(a,{prancha:b.prancha,tipo:"area",placa:F?{x:F.position.x,y:F.position.y}:Nt(E,e())})}const T={id:ho,url:xt("conjurar.html?id="+a.id),width:286,height:182};try{await g.popover.open({...T,anchorReference:"POSITION",anchorPosition:{left:10,top:64},transformOrigin:{horizontal:"LEFT",vertical:"TOP"},disableClickAway:!0,hidePaper:!0})}catch{a.modal=!0,await g.modal.open(O.c==="Magia"?{...T,height:380}:T)}if(!a.modal)try{a.antes=await g.tool.getActiveTool(),a.modo=await g.tool.getActiveToolMode().catch(()=>null),await g.tool.create({id:No,icons:[{icon:xt("acao/area.svg"),label:"Escolher alvo"}],defaultMode:ho}),a.ferramenta=!0,await g.tool.activateTool(No)}catch(F){console.warn(F),g.notification.show("Use a lista de criaturas para escolher o conjurador e os alvos.","WARNING")}await I()}async function U(b){if(!a||a.custo||a.pergunta||l()||a.editando)return;const k=r(b.target)?b.target.id:b.target?.attachedTo||b.target?.id;let A=k?await f(k):null;if(!r(A)&&b.pointerPosition){const E=b.pointerPosition;A=(await g.scene.items.getItems(r)).filter(L=>{const T=na(L,e());return Math.hypot(E.x-T.cx,E.y-T.cy)<=T.r}).sort((L,T)=>T.zIndex-L.zIndex)[0]}if(a.de){if(a.n===Q&&r(A)){const E=v(A);if(E)return a.pontos=[],a.alvos=[],I(E);a.alvos=[A],a.pontos=[]}else if(x()||["ponto","area"].includes(a.tipo)||a.tipo==="guia"&&!a.pontos.length){const E=b.pointerPosition;if(!M(E))return j("Escolha um ponto a até "+p()+" m.");if(a.n===Q&&(a.alvos=[]),(a.n!=="Portal"||a.pontos.length===2)&&(a.pontos=[],a.lados=[]),a.pontos.push(a.tipo==="area"||x()?E:{x:(Math.floor(E.x/e())+.5)*e(),y:(Math.floor(E.y/e())+.5)*e()}),a.n==="Portal"){const O=a.pontos.length-1,L=a.pontos[O],T=na(a.de,e());a.lados=(a.lados||[]).slice(0,O),a.lados[O]=b.lado||bf(O,L,{x:T.cx,y:T.cy},a.lados)}}else if(a.tipo!=="eu"){if(!r(A))return j("Toque em uma criatura visível.");if(y()&&v(A))return j(v(A));if(A.id===a.de.id&&["Presa Jurada","Olhar do Campeão"].includes(a.n))return j("Escolha outra criatura.");if(u())a.alvos.length?a.alvos[1]=A:a.alvos.push(A);else if(a.n==="Lanças de Terra"){if(a.alvos.length===q())return j("As três lanças já têm alvo. Use Voltar para trocar.");a.alvos.push(A)}else if(a.tipo==="grupo")if(a.alvos.some(E=>E.id===A.id))a.alvos=a.alvos.filter(E=>E.id!==A.id);else if(a.alvos.length<q())a.alvos.push(A);else return j("Limite de "+q()+" atingido. Desmarque um alvo para trocar.");else a.alvos=[A]}}else{if(!i(A))return j("Toque num token com ficha que você possa editar.");a.de=A}await I()}async function Z(b){const k=a.alvos[0],A=a.lamina;let E;await g.scene.items.updateItems([b.id],O=>{const L=O[0];if(!i(L))return;const T=V(L),F=Wn(T,A,a.saldoLaminas);if(!F)return;const P=mo(ta(L,e()),ta(k,e()),1.5);ao(T,{efx:F},Aa+" · "+(P?"corte":"arremesso")+" · "+(a.saldoLaminas-1)+"/3",g.player.id),L.metadata[D]=T,E={n:Aa,tok:b.id,mira:!0,alvos:[k.id],lamina:!0,corte:P}});try{if(!E)return g.notification.show("O saldo de lâminas mudou. Abra o painel novamente.","WARNING");await g.broadcast.sendMessage(Ja,E,{destination:"ALL"})}finally{await C()}}async function ea(b){const k=e(),A=m(a.pontos[0]),E=A?ye(A):[];if(!E.length)return j("Toque na direção do arremesso.");const O=([G,$])=>Math.hypot(G+.5-A.o[0],$+.5-A.o[1]),L=E.reduce((G,$)=>O($)>O(G)?$:G,E[0]),T={x:(L[0]+.5)*k,y:(L[1]+.5)*k},F=a.prancha;let P=!1;if(await g.scene.items.updateItems([b.id],G=>{const $=G[0],Y=V($);!i($)||!pt(Y,F)||(ao(Y,{efx:Y.efx.map(B=>B.id===F?{...B,solta:T,voando:!0}:B)},pa+" · arremesso",g.player.id),$.metadata[D]=Y,P=!0)}),!P)return await C(),g.notification.show("Esta prancha já se desfez.","WARNING");a.lancada=!0,a.pergunta={fim:T},await S(),g.broadcast.sendMessage(Ja,{n:pa,tok:b.id,mira:!0,el:"Terra",fase:"voo",pontos:[a.placa,T]},{destination:"ALL"}).catch(console.warn),j()}async function X(b){const{fim:k}=a.pergunta,A=a.prancha,E=a.de.id;await g.scene.items.updateItems([E],O=>{const L=O[0],T=V(L);if(!T||!pt(T,A))return;const F=b?T.efx.filter(P=>P.id!==A):T.efx.map(P=>P.id===A?(({voando:G,...$})=>$)(P):P);ao(T,{efx:F},pa+(b?" · estilhaçou":" · no campo"),g.player.id),L.metadata[D]=T}).catch(console.warn),b&&g.broadcast.sendMessage(Ja,{n:pa,tok:E,mira:!0,el:"Terra",fase:"estilhaca",pontos:[k]},{destination:"ALL"}).catch(console.warn),a.prancha=null,await C()}async function ia(b){const k=b.prancha,A=b.de?.id;if(!k||!A)return;const[E]=await g.scene.items.getItems([Xa(A,k)]).catch(()=>[]),O=E?{x:E.position.x,y:E.position.y}:b.placa;let L=!1;await g.scene.items.updateItems([A],T=>{const F=T[0],P=V(F);!P||!pt(P,k)||(ao(P,{efx:P.efx.filter(G=>G.id!==k)},pa+" · estilhaçou",g.player.id),F.metadata[D]=P,L=!0)}).catch(console.warn),L&&O&&g.broadcast.sendMessage(Ja,{n:pa,tok:A,mira:!0,el:"Terra",fase:"estilhaca",pontos:[O]},{destination:"ALL"}).catch(console.warn)}async function H(b,k){const A=a.criado;a.de=b,await I();const E=h()||null,O=(E?a.ids||[]:k).slice(0,64),L=zi(A,{alvos:O,area:E});let T="",F=!1,P="",G=[];if(await g.scene.items.updateItems([b.id],$=>{const Y=$[0];if(!i(Y))return;const B=V(Y);let Ea;try{Ea=L.mudar(B)}catch(Ia){T=Ia.message;return}P=ki(A,B),G=B.mana;const Ma=P||L.texto;Object.keys(Ea).length?ao(B,Ea,Ma,g.player.id):B.hist=[{t:Date.now(),u:g.player.id,txt:Ma,m:[]},...B.hist||[]].slice(0,15),Y.metadata[D]=B,F=!0}),!F)return j(T||"Sem permissão para usar este efeito.");try{A.k&&await g.broadcast.sendMessage(Ja,{criado:!0,tok:b.id,k:A.k,el:A.el,n:A.n,mana:G,alvos:O,area:E},{destination:"ALL"}),P&&g.notification.show(P)}catch{g.notification.show("Falha ao transmitir a animação. O custo já foi pago.","WARNING")}finally{await C()}}async function ca(b){if(!!a.custo!=!!b)return;if(!w())return j();const k=await f(a.de.id);if(!i(k))return C();if(y()){a.de=k;const aa=a.alvos.length;if(await I(),aa!==a.alvos.length||!w())return a.custo=null,j("Confira os alvos antes de confirmar.")}const A=a.alvos.map(aa=>aa.id);if(A.length){const aa=await g.scene.items.getItems([...new Set(A)]);if(a.n===la&&v(aa[0]))return a.alvos=[],a.custo=null,I("O ajudante ficou indisponível. Escolha outro token.");if(A.some(xa=>!aa.some(J=>J.id===xa&&r(J))))return a.custo=null,j("Alvo indisponível. Volte e selecione novamente.")}if(a.lamina)return Z(k);if(a.prancha)return ea(k);if(a.criado)return H(k,A);const E=V(k),O=a.hab&&be(E).find(aa=>aa.id===a.hab),L=Fn(a.n);if(!mr(E,a.n)||L&&E.app&&!E.app.monstro&&O?.id!==L)return j("Escolha essa habilidade no app da Ficha e sincronize o token.");if(a.hab&&!O)return j("Esta habilidade não está mais disponível.");if(!xf(E,a.n))return j("Habilidade indisponível na ficha.");const T=Po(a.n)||{n:a.n,...dt[a.n]||ds(E,O)};if(Gn(E)&&/concentração/i.test(T.d||""))return j("Fúria impede concentração.");a.de=k;const F=a.pontos,P=h();if(a.n==="Kettō"&&(O?.id!=="ketto"||dr(E)||A.length!==1||A[0]===k.id))return j("Kettō exige um Samurai consciente de nível 3 ou superior e um adversário.");const G=a.n==="Kettō"||a.n==="Segredo Viscoso"?0:dt[a.n]?1:a.r??(T.n==="Presa Jurada"?0:O&&ii(E,O)||T.cont&&(gr(E,T)||T.r)||0),$={id:ro(),n:T.n,k:T.k,el:T.el,r:G,alvos:A,pontos:F,area:P,hab:a.hab};T.n==="Portal"&&a.lados?.length===2&&($.lados=a.lados.slice(0,2)),(dt[a.n]||O&&Object.hasOwn(de,T.n))&&($.dirigido=!0),T.n===Aa&&($.laminas=3),u()&&($.ferido=A[0],$.alvos=[A[1]]),(T.n==="Deteriorar Ferimento"||T.n===pa)&&($.por=g.player.id),a.op&&(Object.assign($,a.op),a.op.fase&&($.el=a.op.fase==="Dia"?"Luz":"Trevas"),a.op.mana&&($.el=a.op.mana)),a.m!=null&&($[c()?"tamanho":"alcance"]=a.m);const Y=T.n==="Kettō"||(a.r!=null?G>0:T.cont||G>0),B=T.n===Q&&Y;B&&Object.assign($,{cm:a.cm??kr(E),miniatura:!!A.length,espirito:A[0]});const Ea=T.n==="Passo Nebuloso",Ma=T.n==="Troca de Portais",Ia=T.c==="Magia";if(Ia){a.saldo=Number(E.pm);const aa=Kt(T,E,a.op);if(!b||b.referencia!==JSON.stringify(aa)||JSON.stringify(aa)!==JSON.stringify(a.custo))return a.custo=aa,j(b?"O foco ou a mana mudou. Confira o custo.":"")}if(Ia||Y||O||Ea||Ma){let aa=!1,xa="",J=!1;const ya=e(),co=Ma?[...new Set([k.id,...A])]:[k.id],it=Ea||Ma?await g.scene.items.getItems(Ta=>["CHARACTER","MOUNT"].includes(Ta.layer)||!!V(Ta)):[],sr=Ta=>{const Da=Ta.find(oa=>oa.id===k.id);if(!i(Da))return;const Oa=V(Da),Io={};if(Ia){const oa=Number(Oa.pm);a.saldo=oa;const va=Kt(T,Oa,a.op),fa=JSON.stringify(va);if(b.referencia!==fa||fa!==JSON.stringify(a.custo)){a.custo=va,xa="O foco ou a mana mudou. Confira o custo.";return}const To=yr(va,b.ajuste,b.manual);if(!To){xa="Confira o elemento e o ajuste.";return}if(!Number.isFinite(oa)||oa<To.final){xa="PM insuficientes para lançar a magia.";return}Io.pm=oa-To.final}if(O){if(!mr(Oa,T.n)||!be(Oa).some(fa=>fa.id===O.id))return;const oa=Oa.rec?.find(fa=>fa.hab===O.id),va=Bn(T.n);if(!oa||oa.v<va)return;Io.rec=Oa.rec.map(fa=>fa===oa?{...fa,v:fa.v-va,ajuste:(fa.ajuste||0)+1}:fa)}if(B){const oa=Ta.find(va=>va.id===$.espirito);if($.miniatura&&(xa=v(oa),xa))return;nl(oa,Da,$,Oa)}if(Y){const oa=(Oa.efx||[]).filter(va=>va.n!==T.n||!$.dirigido&&!["Kettō","Presa Jurada",Aa,la].includes(T.n));Io.efx=[...oa,$]}if(Ea||Ma){J=!0;const oa=Ma?A.map(ra=>Ta.find(Ca=>Ca.id===ra)):[Da];if(oa.some(ra=>!r(ra)||ra.layer==="PROP"&&!V(ra)||o.papel()!=="GM"&&(ra.locked||!ga(ra,V(ra),o.papel(),g.player.id)))){xa="Sem controle dos tokens. Peça ao mestre para realizar a ação.";return}const va=ta(Da,ya),fa=oa.map(ra=>na(ra,ya)),To=Ma?fa.slice().reverse():[{cx:F[0].x,cy:F[0].y}],nr=it.filter(ra=>!oa.some(Ca=>Ca.id===ra.id)).map(ra=>ta(ra,ya)),ir=[];for(const[ra,Ca]of oa.entries()){const lr=fa[ra],fr=To[ra],cr={x:Ca.position.x+fr.cx-lr.cx,y:Ca.position.y+fr.cy-lr.cy},Ba=ta({...Ca,position:cr},ya),Ut=Ma?ta(Ca,ya):Ba,ur=Pa=>Math.max(0,Ut[Pa]-va[Pa]-va.n+1,va[Pa]-Ut[Pa]-Ut.n+1);if(bs(ur("x"),ur("y"))>(a.m??6)/1.5){xa="Fora do alcance de "+(a.m??6)+" m.";return}if(nr.some(Pa=>Pa.x<Ba.x+Ba.n&&Ba.x<Pa.x+Pa.n&&Pa.y<Ba.y+Ba.n&&Ba.y<Pa.y+Pa.n)){xa="Destino ocupado. Escolha outra casa.";return}nr.push(Ba),ir.push(cr)}Ea&&($.pontos=[{x:fa[0].cx,y:fa[0].cy},F[0]]),oa.forEach((ra,Ca)=>ra.position=ir[Ca])}return(Ia||Y||O)&&(ao(Oa,Io,Ia?T.n+" · −"+(Oa.pm-Io.pm)+" PM":T.n,g.player.id),Da.metadata[D]=Oa),aa=!0,!0};if(B){const Ta=yr(a.custo,b.ajuste,b.manual);if(!Ta||!Number.isFinite(a.saldo)||a.saldo<Ta.final)return j("Confira o gasto e o saldo de PM.");const Da=await ll(g,k,$,ya,sr);if(Da&&!aa)return a.custo=null,a.pontos=[],a.alvos=[],I(xa||Da)}else await g.scene.items.updateItems(co,Ta=>{sr(Ta)});if(!aa&&J&&(a.custo=null),!aa)return j(xa||"Sem usos disponíveis ou sem permissão. Cancele a seleção.")}try{await g.broadcast.sendMessage(Ja,{...$,tok:k.id,mira:!0},{destination:"ALL"})}catch{await g.notification.show("Falha ao transmitir a animação. Confira os usos antes de repetir.","WARNING")}finally{a?.n==="Segredo Viscoso"&&g.notification.show("Segredo Viscoso: 1d4 de PV temporários para cada aliado escolhido.");const aa=Ia&&ns(E,"Segredo Viscoso")&&(A.length>=2||P&&a.atingidos>=2);await C(),aa&&await K({n:"Segredo Viscoso",origem:k.id})}}t.onmessage=({data:b})=>n(async()=>{if(b.acao==="iniciar")return K(b);if(!(!a||a.id!==b.id)){if(a.custo)return b.acao==="pagar"?ca(b):b.acao==="voltar"?(a.custo=null,I()):b.acao==="sair"?C():j();if(a.pergunta)return b.acao==="atingiu"?X(!!b.sim):b.acao==="sair"?X(!1):j();if(b.acao==="opcao"&&l())return a.op=He(a.n,b.op),I();if(b.acao==="cm"&&a.n===Q&&ks(b.cm))return a.cm=b.cm,j();if(b.acao==="editar"&&d()){a.editando=!0;return}if(b.acao==="fechar")return a.editando=!1,j();if(b.acao==="ajustar"&&d())return a.editando=!1,b.r!==null&&(!Number.isInteger(b.r)||b.r<0||b.r>99999)?j("Duração inválida."):b.m!==null&&(!Number.isFinite(b.m)||b.m<=0||b.m>(c()?60:9999))?j("Alcance inválido."):(a.r=b.r,a.m=b.m&&c()?Math.max(1,Math.round(b.m/1.5))*1.5:b.m,sn.includes(a.n)&&(a.tipo=a.m?"alvo":"eu",a.m||(a.alvos=[])),I());if(b.acao==="escolher"){const k=await f(b.token);if(!r(k))return j("Token indisponível. Escolha outro.");const A=na(k,e());return U({target:k,pointerPosition:{x:A.cx,y:A.cy}})}if(b.acao==="sair")return C();if(b.acao==="ok")return ca();b.acao==="voltar"?(a.alvos.length?a.alvos.pop():a.pontos.length?(a.pontos.pop(),a.lados=(a.lados||[]).slice(0,a.pontos.length)):xr(a.n)&&a.op?a.op=null:!a.hab&&!a.lamina&&!a.prancha&&!a.criado&&(a.de=null),await I()):j()}});let ua=!1;return g.scene.items.onChange(b=>{if(a?.custo){const A=b.find(F=>F.id===a.de.id);if(!i(A))return n(()=>C());if(a.n===la){a.de=A;const F=b.find(P=>P.id===a.alvos[0]?.id);if(v(F)){const P=a;return a.custo=null,a.alvos=[],n(()=>a===P&&I("O ajudante ficou indisponível. Escolha outro token."))}}const E=V(A),O=Number(E.pm),L=Kt(Po(a.n),E,a.op),T=JSON.stringify(L)!==JSON.stringify(a.custo);(T||a.saldo!==O)&&(a.saldo=O,a.custo=L,j(T?"O foco ou a mana mudou. Confira o custo.":""));return}if(!a?.de||!a.resumo&&!y()||ua)return;ua=!0;const k=a;n(async()=>{if(ua=!1,a!==k||!a.de)return;const A=await f(a.de.id);if(!i(A))return C();a.de=A,await I()})}),g.scene.onReadyChange(()=>n(()=>C(!1))),g.tool.createMode({id:ho,icons:[{icon:xt("acao/area.svg"),label:"Confirmar conjuração",filter:{activeTools:[No]}}],cursors:[{cursor:"crosshair"}],onToolClick(b,k){return n(()=>U(k)),!1},onToolDragStart(b,k){if(!a?.de||a.n!=="Portal"||a.custo||!k.pointerPosition)return;const A=k.pointerPosition,E=e();a.arrasto={p:A,c:{x:(Math.floor(A.x/E)+.5)*E,y:(Math.floor(A.y/E)+.5)*E},i:a.pontos.length===2?0:a.pontos.length,lado:null}},onToolDragMove(b,k){const A=a?.arrasto;if(!A||!k.pointerPosition)return;const E=k.pointerPosition.x-A.p.x,O=k.pointerPosition.y-A.p.y,L=Math.hypot(E,O)>e()*.25?en(E,O):null;if(String(L)!==String(A.lado)){A.lado=L;const T=a;n(()=>a===T&&a.arrasto===A&&I())}},onToolDragEnd(b,k){const A=a?.arrasto;A&&(a.arrasto=null,n(()=>U({pointerPosition:A.p,lado:A.lado})))},onToolDragCancel(){a?.arrasto&&(a.arrasto=null,n(()=>a&&I()))},onDeactivate(){const b=a;n(()=>a===b&&C(!1))},onKeyDown(b,k){k.key==="Escape"&&n(()=>C()),k.key==="Enter"&&n(()=>a&&ca())}})}const Qe=ka+`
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
`,Af=Qe+`
  float u=sai(fase(t,.06,.87));
  float4 placa=laje(p+float2(0.,u*2.12-2.12+.087*sino(t)),sino(t))*(1.-smoothstep(.94,1.05,p.y));
  float4 po=poeira(p-float2(0.,.92),t);
  float grao=particulas((p-float2(0.,.87))*float2(1.,1.43),fase(t,.08,.84),budget);
  po+=float4(.83,.61,.32,1.)*grao;
  return half4(placa*(1.-sat(po.a))+po);
}`,zf=Qe+`
  float2 q=gira(p,-angulo);
  float2 b=gira(p,-mod(angulo+1.570796,3.141593)*sino(t));
  float4 placa=laje(b,sino(t));
  float linhas=brilho(abs(q.y)-.34-.035*sin(13.*q.x-27.*t),.021);
  float4 po=float4(.92,.71,.44,1.)*sino(t)*smoothstep(-1.76,-.61,q.x)*step(q.x,0.)*(.68*linhas+.38*fio(q.y,.41));
  return half4((placa+po*(1.-placa.a))*(1.-smoothstep(.91,1.,t)));
}`,kf=Qe+`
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
}`;function jf(o,t,e,a){const s=3.6*e,n=i=>({x:i.x-s/2,y:i.y-s/2}),r={lado:s,camada:"PROP",uni:{lado:s,angulo:0}};if(o.fase==="estilhaca")return a.length?[{...r,shader:kf,position:n(a[0]),ms:940}]:[];if(o.fase==="voo"){if(a.length<2)return[];const[i,f]=a,l=f.x-i.x,c=f.y-i.y;return r.uni.angulo=Math.atan2(c,l),[{...r,shader:zf,position:n(i),ms:710,mover(u,p){const m=p*(2-p);u.position=n({x:i.x+m*l,y:i.y+m*c})}}]}return[{...r,shader:Af,tok:t.id,position:n(Nt(t,e)),ms:1200}]}const bo=Math.PI*2,Sa=o=>Math.min(1,Math.max(0,o)),Ef=o=>Number.isFinite(o?.x)&&Number.isFinite(o?.y),Se=(o,t)=>{const e=na(o,t);return{x:e.cx,y:e.cy,r:e.r,id:o.id}},Ct=(o,t=!0)=>o.map(([e,a],s)=>[s?_.LINE:_.MOVE,e,a]).concat(t?[[_.CLOSE]]:[]),mt=(o,t,e,a=0,s=bo,n=e)=>Ct(Array.from({length:33},(r,i)=>{const f=a+(s-a)*i/32;return[o+e*Math.cos(f),t+n*Math.sin(f)]}),!1),Ua=(o,t,e,a,s)=>Ct(o.map(([n,r])=>[t+s*(n*Math.cos(a)-r*Math.sin(a)),e+s*(n*Math.sin(a)+r*Math.cos(a))])),If=[[.58,0],[.23,-.106],[.26,-.032],[-.59,-.017],[-.74,0],[-.59,.017],[.26,.032],[.23,.106]],Tf=[[.48,0],[.25,-.09],[.28,-.022],[-.31,-.022],[-.45,-.1],[-.56,-.08],[-.46,0],[-.56,.08],[-.45,.1],[-.31,.022],[.28,.022],[.25,.09]],oe=[[.3,0],[-.12,-.11],[-.21,.04],[-.08,.12]],Lr=[[.39,0],[.07,-.06],[.17,-.14],[-.1,-.12],[-.24,0],[-.1,.12],[.14,.14],[.08,.06]];function ln(o,t,e,a){const s=Se(o,a),n=Array.isArray(t.pontos)?t.pontos.slice(0,2).filter(Ef):[],r=Array.isArray(t.alvos)?t.alvos.map(m=>e.get(m)).filter(Boolean).map(m=>Se(m,a)):[],i=Va(t.n),f=(t.n==="Névoa Congelante"||i?.f==="cone"&&Object.hasOwn(_e,t.n))&&t.area?.f==="cone"&&t.area.o?.length===2&&Array.isArray(t.area.o)&&t.area.o.every(Number.isFinite)&&Number.isFinite(t.area.ang)&&{f:"cone",o:t.area.o,ang:t.area.ang,R:Math.max(1,Math.round((t.tamanho>0&&t.tamanho<=60?t.tamanho:i.t)/1.5))},l=Ri(t)||f||i&&(i.f==="reta"&&t.area&&t.area.f===i.f&&Number.isFinite(t.area.ang)&&Array.isArray(t.area.o)&&t.area.o.length===2&&t.area.o.every(Number.isFinite)?{f:i.f,R:Math.max(1,Math.round((t.tamanho>0&&t.tamanho<=60?t.tamanho:i.t)/1.5)),ang:t.area.ang,o:t.area.o,W:t.area.W,lado:t.area.lado}:Pe(t.n,o,n[0],a,t.tamanho,t));let c=[],u;if(l){if(l.f==="reta"&&i?.l&&(l.W=Math.max(1,Math.round(i.l/1.5))),c=ye(l),t.n==="Fissura II"&&l.f==="cone"){const[m,h]=l.o,d=([x,M])=>(x+.5-m)**2+(M+.5-h)**2;c.sort((x,M)=>d(x)-d(M))}c.length&&(u={x:a*(.5+c.reduce((m,h)=>m+h[0],0)/c.length),y:a*(.5+c.reduce((m,h)=>m+h[1],0)/c.length)})}const p=u?[u]:t.alvos?.length?r:Of(n,s);return{de:s,cel:c,destinos:p,area:l,pontos:n}}function Of(o,t){return o.length?o:[t]}const Pf=`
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
}`,Dr=o=>!Object.hasOwn(Na,o.n)&&(o.k==="arma"||o.k==="dv-ignis"||o.k==="dv-tonitrus"||o.n===Ya||o.n===Qa),Vr=(o,t)=>Array.isArray(o.alvos)&&o.alvos[0]||t.id;function Fr(o,t,e,a,s,n,r,i){if(!e.efx?.length||n.efxv===!1)return;const f=new Map;for(const l of e.efx)!l.criado&&Dr(l)&&f.set(Vr(l,t),l.id);for(const l of e.efx){if(!l.criado&&Dr(l)&&f.get(Vr(l,t))!==l.id)continue;const c=ln(t,l,a,s),{de:u,cel:p,destinos:m,area:h}=c,[d,x]=wo(l.el,e.mana),M=t.id+":conj:"+l.id;if(l.criado){const v=r.get(t.id)||0;r.set(t.id,v+1),ge(o,{id:t.id},{mana:e.mana,efx:[l]},{cx:u.x,cy:u.y,r:u.r},n,v,M+":0");continue}if(no(l.n)){Hi(o,M,l,c,s,d);continue}if(Ae(l.n)){al(o,M,l,c);continue}if(l.n===Q){i?.has(M)||dl(o,M,l,c,s);continue}if(Object.hasOwn(Eo,l.n)){p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Bo(p,s),cor:d,borda:x,bw:.016*s,opac:.16,z:.2,camada:"DRAWING"}),Hl(o,M,l,c,s,a,i?.has(M));continue}if(Object.hasOwn(ja,l.n)){p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Bo(p,s),cor:d,borda:x,bw:.016*s,opac:.16,z:.2,camada:"DRAWING"}),i?.has(M)||Xl(o,M,l,c,s),l.n==="Portal"&&rn(l.lados)&&l.pontos?.length===2&&l.lados.forEach((v,z)=>o.push({id:M+":seta"+z,x:0,y:0,tipo:"forma",cmd:Oe(l.pontos[z],v,z===1,s),cor:z?"#e9b8ff":"#ffd98a",opac:.8,borda:"#1a0830",bw:s*.018,z:1.3}));continue}if(Object.hasOwn(Ot,l.n)){Vl(o,M,l,m[0],s,p,h);continue}if(/^Fissura( I{1,2})?$/.test(l.n)){const v=(h?.ang||0)*Math.PI/180;for(const[z,[w,j]]of p.entries())o.push({fissura:M,atraso:Na.Fissura[0]*(z+.52)/p.length,id:M+":poeira:"+w+","+j,x:w*s,y:j*s,w:s,tipo:"aura",sksl:"poeira",uni:[{name:"aberta",value:1},{name:"ramos",value:+(l.n==="Fissura II")},{name:"fase",value:w*1.7+j*2.3},{name:"direcao",value:{x:Math.cos(v),y:Math.sin(v)}}],z:.2,camada:"DRAWING"});continue}if(l.n===Ya){i?.has(M)||gl(o,M,u,s);continue}if(l.n===Qa){i?.has(M)||jl(o,M,m[0],s);continue}if(Object.hasOwn(Na,l.n)){if(l.n===la&&(!l.alvos?.[0]||Ye(a.get(l.alvos[0]))))continue;i?.has(M)||nf(o,M,l,m[0],s);continue}if(p.length&&o.push({id:M+":chao",x:0,y:0,tipo:"forma",cmd:Bo(p,s),cor:d,borda:x,bw:.016*s,opac:.16,z:.2,camada:"DRAWING"}),l.n===Gt){p.length&&Ml(o,M,p,s,h);continue}if(l.n===pa)continue;const y=new Map(m.map(v=>[v.id||v.x+","+v.y,v]));let q=0;for(const v of y.values()){const z=v.id||v.x+","+v.y,w=r.get(z)||0;r.set(z,w+1);const j=v.r||(h?Math.max(.5,h.R*(h.f==="quadrado"?.45:.68)):.45)*s,S={cx:v.x,cy:v.y,r:j};if(l.n==="Passos Leves"){o.push({id:M+":pes",tok:v.id,tipo:"aura",sksl:"tornozelos",uni:[],x:v.x-1.5*j,y:v.y-1.5*j,w:j*3,z:1});continue}ge(o,{id:v.id},{mana:e.mana,efx:[l]},S,n,w,M+":"+q++)}}}function Sf(o,t,e,a,s,n,r,i,f){const[l,c]=i,u=Math.atan2(a.y-e.y,a.x-e.x),p=[],m=(x,M,y,q,v=.019,z=1)=>p.push({cmd:x,cor:M,preenchimento:y,borda:q,esp:v*s,op:z}),h=1-Sa((n-.74)/.26),d=Sa((n-.54)/.38);if(r.length&&m(Bo(r,s),l,.22,c,.015,h),/Absorção Sanguínea|Sede Carmesim|Deteriorar Ferimento/.test(o)){const x=o!=="Deteriorar Ferimento";for(let M=0;M<8;M++){const y=x?Sa((n-M*.036)*1.65):0,q=bo*M/8+y*4,v=s*(.36*(1-y)+.19*Math.sin(y*Math.PI)),z=a.x+(e.x-a.x)*y+v*Math.cos(q),w=a.y+(e.y-a.y)*y+v*Math.sin(q);m(Ua([[.21,0],[0,.075],[-.065,.045],[-.1,0],[-.065,-.05],[0,-.075]],z,w,x?u:q,s*.8),"#970c28",.94,"#ff7182",.015,h)}x&&m(mt(e.x,e.y,s*(.18+.48*d)),"#ff5161",.13,"#ffb7aa",.033,d*h)}else if(/Passos|Recuar|Rastrear/.test(o))for(let x=0;x<6;x++){const M=a.x+s*(x%2?.12:-.12),y=a.y+s*(.54-.18*x);m(Ua([[-.06,.14],[.05,.14],[.06,-.08],[.03,-.14],[-.04,-.14],[-.075,-.04]],M,y,x%2?.2:-.2,s),l,.8,c,.015,h*Sa(n*6-x*.72))}else if(/Flecha|Disparo|Tensionar|Cacos de Gelo/.test(o)){const x=/Gelo|Gélida/.test(o),M=/Sangue/.test(o),y=/Cacos/.test(o)?oe:Tf,q=o==="Cacos de Gelo"?7:1;for(let v=0;v<q;v++){const z=Sa((n-.09-v*.043)/.48),w=(v-(q-1)/2)*s*.14*(1-z),j=e.x+(a.x-e.x)*z-w*Math.sin(u),S=e.y+(a.y-e.y)*z+w*Math.cos(u)-Math.sin(z*Math.PI)*s*.34;m(Ua(y,j,S,u,s),M?"#b41034":l,.97,x?"#dbffff":c,.024,z===1?h*.45:1)}}else if(/Elétric|Eletricidade/.test(o)){const x=Sa(n*1.85),M=r.length?2:1,y=Array.from({length:19},(q,v)=>{const z=v/18*x*M,w=s*.12*Math.sin(v*9.3+Math.floor(n*14))*Math.sin(v*Math.PI/18);return[e.x+(a.x-e.x)*z-w*Math.sin(u),e.y+(a.y-e.y)*z+w*Math.cos(u)]});m(Ct(y,!1),l,0,l,.115,h),m(Ct(y,!1),l,0,c,.036,h)}else if(o===Gt&&r.length>=2){const x=f.ang*Math.PI/180,M=Math.cos(x),y=Math.sin(x),q=s/Math.max(Math.abs(M),Math.abs(y)),v=(r[0][0]+r[1][0]+1)*s/2-M*q/2,z=(r[0][1]+r[1][1]+1)*s/2-y*q/2,w=r.length/2*q,j=C=>{const K=[[_.MOVE,...C[0]]];for(let U=1;U<C.length;U++){const Z=C[U-2]||C[0],ea=C[U-1],X=C[U],ia=C[U+1]||X;K.push([_.CUBIC,ea[0]+(X[0]-Z[0])/6,ea[1]+(X[1]-Z[1])/6,X[0]-(ia[0]-ea[0])/6,X[1]-(ia[1]-ea[1])/6,...X])}return K},S=Math.abs(M*y)>.49,I=(C,K)=>S?[v+M*C,z+y*C+K*.52]:[v+M*C-y*K,z+y*C+M*K];for(let C=0;C<3;C++){const K=Sa((n-.072*C)*1.78),U=Sa((n-.46-.035*C)*1.92),Z=[],ea=[],X=[];for(let H=0;H<=10;H++){const ca=H/10,ua=w*(U+(K-U)*ca),b=ua/s-3.65*n+.71*C,k=(C-1)*.59+.14*Math.sin(b*2.3)+.054*Math.sin(4*b+C),A=Math.sin(ca*Math.PI)*(.113+.055*Math.cos(b*3.1));Z.push(I(ua,s*(k-A))),ea.push(I(ua,s*(k+A))),X.push(I(ua,s*(k-.066-1.13*A)))}const ia=h*Sa(K*3)*(1-U);m([...j(Z),...j(ea.slice().reverse()).slice(1),[_.CLOSE]],l,.76,"#a8efff",.009,.36*ia),m(j(ea),l,0,"#f0ffff",.025,.88*ia),m(j(X),l,0,"#c3faff",.014,.72*ia)}}else if(r.length){const x=/cone|reta/.test(Va(o)?.f)?e:a,M=Math.max(...r.map(([q,v])=>Math.hypot((q+.5)*s-x.x,(v+.5)*s-x.y)),s),y=[];for(const[q,v]of r){const z=(q+.5)*s,w=(v+.5)*s,j=Sa((n-.42*Math.hypot(z-x.x,w-x.y)/M)*2),S=s*Math.sin(j*Math.PI);S<1||(/Flamejante|Ígnea/.test(o)?y.push(...Ua(Lr,z,w,-Math.PI/2+.35*Math.sin(n*20+q),S*1.4)):/Gélido|Congelante|Escorregadio/.test(o)?y.push(...Ua(oe,z,w-n*s*.18,n*5+q,S*1.4)):y.push(...mt(z,w,S*.32,0,bo,S*.19)))}m(y,l,.6,c,.022,h)}else{const x=Sa(n/.56),M=t==="cura"||t==="dv-aqua",y=e.x+(a.x-e.x)*x,q=e.y+(a.y-e.y)*x,z=/Sang|Carmesim|Ferimento/.test(o)?"#cf2147":l;if(t==="tele"||t==="invoca")for(let w=0;w<3;w++)m(mt(a.x,a.y,s*(.2+n*.47),w*bo/3+n*7,w*bo/3+n*7+1.85,s*.49),l,0,w===0?c:l,.05,h);else if(t==="escudo"||t==="dv-tharion")m(Ua([[-.39,-.29],[0,-.47],[.39,-.29],[.32,.19],[0,.53],[-.32,.19]],y,q,0,s),z,.45,c,.035,h);else if(M)for(let w=0;w<5;w++){const j=(n+w*.2)%1;m(Ua([[-1,-.3],[-.3,-.3],[-.3,-1],[.3,-1],[.3,-.3],[1,-.3],[1,.3],[.3,.3],[.3,1],[-.3,1],[-.3,.3],[-1,.3]],y+s*.38*Math.sin(w*5),q+s*(.5-j),0,s*.11),z,.9,c,.01,h*Math.sin(j*Math.PI))}else{const w=/Dobra|Magia|Aprimorar/.test(o)?6:t==="arma"?2:t==="transf"?5:4;for(let j=0;j<w;j++){const S=bo*(j/w+n*.74),I=s*(.13+.46*x);m(Ua(t==="arma"||/Ataque|Kiai|Golpe/.test(o)?If:t==="fraco"?oe:Lr,y+I*Math.cos(S),q+I*Math.sin(S),S+(t==="fraco"?Math.PI:Math.PI/2),s*.64),z,.78,c,.016,h)}}}return m(mt(a.x,a.y,s*(.1+.77*d)),l,0,c,.045,h*d),p}async function Zo(o,t,e,a,s,n,r){if(typeof t.n!="string"||!t.n||s.efxv===!1)return;hr(t.n)!==t.n&&(t={...t,n:hr(t.n)});const i=ln(o,t,e,a),{de:f,destinos:l,cel:c,area:u}=i;if(!l.length)return;const p=Object.hasOwn(_e,t.n),m=Object.hasOwn(Ss,t.n),h=Object.hasOwn(ja,t.n),d=Object.hasOwn(Eo,t.n);if(no(t.n)||Ae(t.n)||t.n===Q||d||h||t.n===pa||p||m||Object.hasOwn(Na,t.n)){const w=m?V(o)?.mana:null,j=no(t.n)?Xi(t,i,a,wo(t.el,V(o)?.surto?.el||V(o)?.mana)[0],s.qual==="desempenho"):Ae(t.n)?As(t,i):t.n===Q?pl(t,i,a):d?Bl(t,i,a):h?_l(t,i,a):t.n===pa?jf(t,o,a,i.pontos):m?[xl(t,f,l[0],a,w,wo(t.el,w))]:p?El(t,l[0],a,c,u):sf(t,f,l,a,c,u);if(!j.length)return;const S=j.map(I=>{const C=so().id(ro()).name(t.n).effectType("STANDALONE").blendMode("SRC_OVER").width(I.largura??I.lado).height(I.altura??I.lado).position(I.position).layer(I.camada||(u?"DRAWING":"ATTACHMENT")).locked(!0).disableHit(!0).sksl(I.shader).uniforms(Ee({prog:0,budget:10,...I.uni}));return I.tok&&C.attachedTo(I.tok).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]),{item:C.build(),mover:I.mover,fase:I.fase,reserva:I.reserva}});if(S.length<=12||!no(t.n))return pe(g.scene.local,S,j[0].ms,s.qual==="desempenho",n,r);for(let I=0;I<S.length&&!n?.aborted;I+=12)await pe(g.scene.local,S.slice(I,I+12),j[0].ms,s.qual==="desempenho",n,r);return}if(Object.hasOwn(Ot,t.n)){if(t.n==="Deteriorar Ferimento"&&!t.espinhos&&t.r>0)return;const[w,j]=Ot[t.n],S=t.ferido&&e.get(t.ferido),I=Ll(t,f,l[0],a,c,u,S&&Se(S,a));if(!I)return;const C=so().id(ro()).name(t.n).effectType("STANDALONE").blendMode("SRC_OVER").width(I.lado).height(I.lado).position(I.position).layer(u?"DRAWING":"ATTACHMENT").locked(!0).disableHit(!0).sksl(j).uniforms(Ee({prog:0,budget:10,...I.uni})).build();return pr(g.scene.local,C,t.encerrarAgua?640:w,s.qual==="desempenho",I.mover)}if(Object.hasOwn(Pr,t.n)){const[w,j]=Pr[t.n],S=l[0],I=t.n==="Passos Leves"||t.n==="Retorno"&&!t.mesmaOrigem?S:f,{position:C,uni:K,lado:U,mover:Z}=vl(t.n,I,S,a),ea=so().id(ro()).name(t.n).effectType("STANDALONE").blendMode("PLUS").width(U).height(U).position(C).layer("ATTACHMENT").locked(!0).disableHit(!0).sksl(j).uniforms(Object.entries(K).map(([X,ia])=>({name:X,value:ia}))).build();return pr(g.scene.local,ea,w,s.qual==="desempenho",Z,n,t.n==="Fissura no Ar")}const x=wo(t.el,V(o)?.mana),M=w=>l.flatMap(j=>Sf(t.n,t.k,f,j,a,w,c,x,u)),y=ro(),q=w=>w.cmd.length?w.cmd:[[_.MOVE,0,0],[_.LINE,0,0]],v=M(.01).map((w,j)=>Xo().id(y+":"+j).name(t.n).locked(!0).disableHit(!0).layer("ATTACHMENT").commands(q(w)).strokeColor(w.borda).strokeWidth(w.esp).strokeOpacity(w.op).fillColor(w.cor).fillOpacity(w.preenchimento*w.op).build()),z=v.map(w=>w.id);try{await g.scene.local.addItems(v);const w=performance.now();for(;performance.now()-w<1600;){const j=M((performance.now()-w)/1600);await g.scene.local.updateItems(z,S=>{for(const I of S){const C=j[Number(I.id.split(":").pop())];I.commands=q(C),I.style.strokeOpacity=C.op,I.style.fillOpacity=C.preenchimento*C.op}},!0),await new Promise(S=>setTimeout(S,s.qual==="desempenho"?115:40))}}finally{await g.scene.local.deleteItems(z)}}function Nf(o){const t=new Map;for(const e of o){const a=e.metadata[D];for(const s of a.efx||[])if(!(!s.dirigido||!s.alvos?.length)){if(s.criado){const n=ji(s.valores);if(!Object.keys(n).length&&!s.aura)continue;for(const r of new Set(s.alvos))t.has(r)||t.set(r,[]),t.get(r).push({id:e.id+":"+s.id,n:s.n,fonte:e.id+":criado:"+s.n,origem:e.id,r:s.r,criado:!0,anim:"off",valores:n,...s.aura?{aura:s.aura}:{}});continue}if(!(!Object.hasOwn(de,s.n)&&me(s.n)!=="Segredo Viscoso")&&!(s.hab==="pal-divina"&&Hn(a)))for(const n of new Set(s.alvos)){t.has(n)||t.set(n,[]);const r=e.id+":"+s.n;t.get(n).push({id:e.id+":"+s.id,n:s.n,fonte:r,origem:e.id,r:s.r,...s.k?{visual:{k:s.k,el:s.el}}:{},valores:de[s.n]||{pvt:Math.max(1,Math.min(4,+s.dado||1))}})}}}return t}function Gr(o,t=[]){const e=o.temporarios||[];if(!t.length&&!e.some(i=>i.origem))return null;const a=new Set(o.dispensados||[]),s=e.filter(i=>!i.origem);let n=o.pv;for(const i of t){if(a.has(i.id))continue;const f=e.find(l=>l.id===i.id);if(!i.criado&&(me(i.n)==="Segredo Viscoso"||i.n==="Olhar do Campeão")){a.add(i.id);const{origem:l,...c}=i,u=s.findIndex(p=>p.fonte===i.fonte);u>=0&&s.splice(u,1),s.push(me(i.n)==="Segredo Viscoso"?{...c,r:0}:{...c,r:1,fimTurno:!0})}else!f&&!i.criado&&i.n==="Cura Acelerada"&&(n=Math.min(o.pvm,n+1)),s.push(i)}const r={};return JSON.stringify(s)!==JSON.stringify(e)&&(r.temporarios=s),a.size!==(o.dispensados||[]).length&&(r.dispensados=[...a].slice(-80)),n!==o.pv&&(r.pv=n,r.morte=null),Object.keys(r).length?r:null}function Cf(o,t,e){const a=Nf(t),s=o.player.id;if(!a.size&&!t.some(i=>i.metadata[D].temporarios?.some(f=>f.origem)))return;const n=i=>ga(i,i.metadata[D],e,s),r=t.filter(i=>n(i)&&Gr(i.metadata[D],a.get(i.id))).map(i=>i.id);if(r.length)return o.scene.items.updateItems(r,i=>{for(const f of i){const l=V(f);if(!l||!n(f))continue;const c=Gr(l,a.get(f.id));c&&(ao(l,c,"Efeito recebido",""),f.metadata[D]=l)}})}const Rf=(o,t,e)=>[e?_.LINE:_.MOVE,o,t],$f=o=>o.concat([[_.CLOSE]]),Ne=(o,t,e,a=28)=>$f(Array.from({length:a},(s,n)=>{const[r,i]=Ft(o,n*360/a);return Rf(t+r,e+i,n)}));function Wr(o,t,e,a,s,n,r){const i=(e.cond||[]).filter(h=>r||!h.s);if(!i.length)return;const f=a.r,l={tok:t.id,x:a.cx,y:a.cy};if(n.efx){const d=["morrendo","inconsciente","envenenado","sangramento","amedrontado","confuso","contido","agarrado"].find(x=>i.some(M=>M.id===x));d&&o.push({...l,id:`${t.id}:efx`,tipo:"forma",cmd:yt(f*.97,f*1.05,0,360,72),cor:_t(d).cor,borda:_t(d).cor,bw:0,opac:.5,z:0,pulsa:d==="morrendo"})}if(!n.conds)return;const c=f*.15*n.texto,u=s+c*1.25,p=2.25*c/u*180/Math.PI,m=Math.max(1,Math.floor(200/p));i.forEach((h,d)=>{const x=Math.floor(d/m),M=d%m,y=u+x*c*2.3,q=M===0?0:(M%2?1:-1)*Math.ceil(M/2),v=270+q*p*(u/y),[z,w]=Ft(y,v),j=_t(h.id);o.push({...l,id:`${t.id}:k${h.id}:i`,tipo:"img",url:`cond/${h.id}.png`,px:z,py:w,tam:c*2,z:7,opac:h.s?.6:1});const S=(I,C,K,U,Z)=>{o.push({...l,id:`${t.id}:k${h.id}:${I}e`,tipo:"forma",cmd:Ne(c*.46,z+K,w+U,16),cor:Z,borda:"#1a0a05",bw:Math.max(1,f*.012),opac:1,z:8}),o.push({...l,id:`${t.id}:k${h.id}:${I}n`,tipo:"texto",txt:C,fs:c*.62,lado:"c",px:z+K,py:w+U,cor:"#ffffff",z:9})};h.r>0&&S("r",String(h.r),c*.72,c*.72,"#1f2a44"),j.v&&h.v>0&&S("v",String(h.v),-c*.72,c*.72,j.cor)})}function Lf(o,t,e,a,s,n){const r=n.cx-s.cx,i=n.cy-s.cy,f=Math.hypot(r,i)||1,l=r/f,c=i/f,u=s.cx+l*s.r*1.02,p=s.cy+c*s.r*1.02,m=n.cx-l*n.r*1.02,h=n.cy-c*n.r*1.02,d=Math.hypot(m-u,h-p),x=Math.max(1.5,s.r*.035),M={tok:null,x:0,y:0};if(!(d<=x*2)){if(e==="agarrao"){const y=s.r*.2,q=Math.max(2,Math.round(d/y)),v=[];for(let z=0;z<q;z++){const w=(z+.5)/q,j=u+(m-u)*w,S=p+(h-p)*w,I=Math.atan2(c,l)*180/Math.PI,C=d/q*.62,K=z%2?x*1.1:x*2.4;for(let U=0;U<=16;U++){const Z=U*22.5*Math.PI/180,ea=Math.cos(Z)*C,X=Math.sin(Z)*K,ia=I*Math.PI/180;v.push([U?_.LINE:_.MOVE,j+ea*Math.cos(ia)-X*Math.sin(ia),S+ea*Math.sin(ia)+X*Math.cos(ia)])}}o.push({...M,id:t+":l",tipo:"linha",cmd:v,cor:a,w:x*.8,dash:[],z:10})}else if(e==="concentracao"){const y=Math.max(8,Math.round(d/(s.r*.08))),q=s.r*.08,v=s.r*.5,z=[];for(let w=0;w<=y;w++){const j=w/y,S=Math.sin(j*d/v*Math.PI*2)*q;z.push([w?_.LINE:_.MOVE,u+(m-u)*j-c*S,p+(h-p)*j+l*S])}o.push({...M,id:t+":l",tipo:"linha",cmd:z,cor:a,w:x,dash:[],z:10}),o.push({...M,id:t+":a",tipo:"forma",cmd:Ne(x*2.2,u,p,12),cor:a,borda:a,bw:0,opac:.95,z:10}),o.push({...M,id:t+":b",tipo:"forma",cmd:Ne(x*2.2,m,h,12),cor:a,borda:a,bw:0,opac:.95,z:10})}}}function Df(o,{vinc:t,tokens:e,dpi:a,papel:s}){const n=new Map(e.map(i=>[i.id,i])),r=i=>i&&(i.visible||s==="GM");for(const i of t||[]){const f=n.get(i.de),l=An(i.tipo);if(!r(f)||l.id!==i.tipo)continue;const c=na(f,a);for(const u of i.para||[]){const p=n.get(u);u!==i.de&&r(p)&&Lf(o,`V${i.id}>${u}`,i.tipo,l.cor,c,na(p,a))}}}const da=new Map;let te="",ee,Co=0,Lo=!1,re=!1;const Ce=o=>JSON.stringify([o?.uid,o?.fid,o?.por]),Ze=(o,t=jo()?.uid)=>o?.app?.fid&&o.app.uid&&o.app.uid===t&&(!o.app.por||o.app.por===g.player.id),ar=(o,t)=>Ze(o)&&Ce(o.app)===t.chave;function or(o){if(te===o)return;te=o,ee?.(),ee=null,Lo=!1;const t=++Co;if(!o||!jo()?.live)return;const e=()=>{t===Co&&(Lo=!1,setTimeout(()=>{t===Co&&!Lo&&(te="",or(o))},3e4))};Ii(o,a=>{t===Co&&(Lo=!0,fn(a,o).catch(e))},e).then(a=>{t===Co?ee=a:a()}).catch(e)}async function tr(o,t,e,a=!1){da.get(o)!==t||t.timer||t.gravando||await g.scene.items.updateItems([o],s=>s.forEach(n=>{const r=V(n);if(da.get(o)!==t||!ar(r,t)||t.timer||t.gravando||Tt(r)!==t.base)return;const i=e.atualizado||0;i<(r.app.at||0)||!a&&i===r.app.at||(Object.assign(r,xs(e,r)),r.app.sinc=Date.now(),t.base=t.ultima=Tt(r),t.at=r.app.at,n.metadata[D]=r)}))}async function fn(o,t,e){if(jo()?.uid!==t||!await g.scene.isReady())return;const a=new Map(Ti(o).map(s=>[s.id,s]));for(const[s,n]of da){if(e&&s!==e)continue;const r=a.get(n.fid);if(r&&n.incompleta&&(r.atualizado||0)===n.at&&(await g.scene.items.updateItems([s],i=>{var l;const f=i[0]?.metadata?.[D];if(ar(f,n)&&f.app.at===n.at&&(Array.isArray(f.app.foco)||(f.app.foco=Kn(r.foco)),(l=f.app).dados??(l.dados=_n(r)),!Array.isArray(f.app.posturasSamurai)&&/Samurai/i.test(f.app.cls))){f.app.posturasSamurai=Xn(r).posturasSamurai;const c=xs(r).rec.filter(u=>["ketto","kamae"].includes(u.hab)&&!f.rec?.some(p=>p.hab===u.hab));c.length&&(f.rec=[...f.rec||[],...c])}}),n.incompleta=!1),!(!r||!e&&(r.atualizado||0)<=(n.at||0))){if(n.gravando||n.timer){(!n.pendente||r.atualizado>=n.pendente.atualizado)&&(n.pendente=r);continue}await tr(s,n,r,!!e)}}}async function Vf(o,t){if(t.timer=null,t.gravando||da.get(o)!==t)return;t.gravando=!0;let e=!1;try{const[a]=await g.scene.items.getItems([o]),s=V(a);if(!ar(s,t)||da.get(o)!==t)return;const n=Tt(s);if(t.base===n)return;const r=await Oi(t.fid,i=>{if(da.get(o)!==t)throw Error("O vínculo mudou.");return Pi(i,s,t.base)},s.app.uid);if(da.get(o)!==t)return;t.base=n,t.gravando=!1,t.ultima!==n?Mt(o,t):await tr(o,t,r,!0)}catch{e=!0,da.get(o)===t&&Mt(o,t,5e3)}finally{t.gravando=!1,da.get(o)===t&&!e&&t.ultima!==t.base&&!t.timer&&Mt(o,t),cn(o,t)}}function cn(o,t){if(!t.pendente||t.timer||t.gravando||da.get(o)!==t)return;const e=t.pendente;t.pendente=null,e.atualizado>t.at&&tr(o,t,e).catch(()=>Uo())}function Mt(o,t,e=450){clearTimeout(t.timer),t.timer=setTimeout(()=>Vf(o,t),e)}function Rt(o){const t=new Set;let e=!1;const a=o.some(s=>s.metadata?.[D]?.app?.fid)&&jo()?.uid||"";for(const s of o){if(!Ze(s.metadata?.[D],a))continue;const n=V(s);t.add(s.id);const r=Tt(n),i=da.get(s.id);!i||Ce(n.app)!==i.chave||n.app.at!==i.at?(clearTimeout(i?.timer),da.set(s.id,{chave:Ce(n.app),fid:n.app.fid,base:r,ultima:r,at:n.app.at,incompleta:!Array.isArray(n.app.foco)||!n.app.dados||/Samurai/i.test(n.app.cls)&&!Array.isArray(n.app.posturasSamurai)}),e=!0):r!==i.ultima&&(i.ultima=r,clearTimeout(i.timer),i.timer=null,!i.gravando&&r!==i.base?Mt(s.id,i):cn(s.id,i))}for(const[s,n]of da)t.has(s)||(clearTimeout(n.timer),da.delete(s));or(t.size?a:""),e&&Uo()}async function Uo(o){if(!(!da.size||re&&!o)){re=!0;try{const{B:t,uid:e}=await Ei();await fn(t,e,o)}catch{}finally{re=!1}}}async function se(){if(!await g.scene.isReady())return Rt([]);Rt(await g.scene.items.getItems(o=>!!o.metadata?.[D]))}function Ff(){g.scene.onReadyChange(o=>o?se():Rt([])),g.broadcast.onMessage(Un,async({data:o,connectionId:t})=>{const e=o?.tok;if(!e||!da.has(e))return;const a=t===await g.player.getConnectionId()?{id:g.player.id,role:await g.player.getRole()}:(await g.party.getPlayers()).find(n=>n.connectionId===t);if(!a)return;const[s]=await g.scene.items.getItems([e]);Ze(V(s))&&Jn(s,a.role,a.id,a.id===g.player.id?jo()?.uid:null)&&await Uo(e)}),addEventListener("storage",o=>{o.key==="ai-obr:conta"&&(or(""),se())}),addEventListener("online",()=>Uo()),setInterval(()=>{Lo||Uo()},1e4),se()}const Gf=12e4;let zo="PLAYER",$t="",Re=jt(null),ko=null,er=null,at=!1,ma="",ne=null,eo=0,Do="",wt=0,$e=null,Br=Promise.resolve();function Wf(o,t,e,a,s){const n=e==="GM",r=new Map(t.map(l=>[l.id,l])),i=o.lista[o.vez],f=o.lista.filter(l=>!l.tok||r.has(l.tok)).filter(l=>n||!l.tok||r.get(l.tok).visible).map(l=>{const c=r.get(l.tok),u=c&&V(c),p=!!(c&&u&&ga(c,u,e,a)),m=p&&!n,h={id:l.id,n:String(c&&c.name||l.n).slice(0,60),v:l.v??null};if((n||m)&&l.txt&&(h.txt=l.txt),(m||n&&u&&u.jog?.includes(a))&&(h.meu=1),n||m){const M=u?.app?.fid||l.fid;M&&(h.fid=M)}c&&!c.visible&&(h.oc=1),c&&c.type==="IMAGE"&&c.image?.url&&(h.img=c.image.url,(/^video\//.test(c.image.mime||"")||/\.(webm|mp4)(\?|$)/i.test(c.image.url))&&(h.vid=1));const d=Number(u?.pvm)||0,x=u?m?"tudo":za(c,u,e,s):"nada";return d>0&&x!=="nada"&&(h.fr=Math.max(0,Math.min(1,Math.round((Number(u.pv)||0)/d*100)/100)),x==="tudo"&&(h.pv=Number(u.pv)||0,h.pvm=d)),n&&u&&za(c,u,"PLAYER",s)!=="nada"&&(h.pub=1),h});return{papel:n?"GM":"PLAYER",rod:o.rod,vez:i?f.findIndex(l=>l.id===i.id):0,on:!!o.on,lista:f}}async function Le(o){wt=0;const t=ma;if(!t||!at||!ko)return;const e=eo,a=er||await g.scene.items.getItems(qe);if(e!==eo)return;const s=JSON.stringify({...Wf(ko,a.filter(qe),zo,$t,Re),rid:g.room.id,...$e?{resp:$e}:{}});if(!(s===Do&&!o)){Do=s;try{await ve(t,{...JSON.parse(s),at:Date.now()})}catch{Do===s&&(Do=""),Ka(8e3)}}}let Hr=0;const Ka=(o=500)=>{const t=Date.now()+o;wt&&Hr<=t||(clearTimeout(wt),Hr=t,wt=setTimeout(Le,o))};async function Bf(){const o=ma;if(!(!o||!at))for(const t of await Ni(o,g.room.id)){let e=!1;try{let a=null;if(t.op==="entra"&&t.fid){const s=(await g.scene.items.getItems(qe)).filter(n=>V(n)?.app?.fid===t.fid);a=(s.find(n=>ga(n,V(n),zo,$t))||s[0])?.id||null}e=await Vi(t.op,{id:t.id,v:t.v,tok:a,n:t.n,b:t.b,fid:a?"":t.fid,papel:zo,eu:$t})}catch(a){console.warn("[Iniciativa no app]",a)}$e={cid:t.cid,ok:e?1:0,...e?{}:{m:t.op==="entra"?"Nenhum token seu nesta cena está vinculado a esta ficha.":"O mapa não deixou: só o mestre ou quem controla o token pode."}},Ka(50)}}function Vo(){const o=jo(),t=at&&o?.live?o.uid:"";if(t===ma)return;const e=++eo;ma=t,Do="",ne?.(),ne=null,t&&(Si(t,()=>{Br=Br.then(()=>e===eo&&Bf()).catch(a=>console.warn("[Iniciativa no app]",a))},()=>{e===eo&&setTimeout(()=>{e===eo&&(ma="",Vo())},3e4)}).then(a=>{e===eo?ne=a:a()}).catch(()=>{}),Ka(50))}function Hf(o){er=o,ma&&ko?.lista.length&&Ka()}async function Uf(){zo=await g.player.getRole(),$t=await g.player.getId(),Re=jt(await g.room.getMetadata());const o=async t=>{at=t,er=null,t?(ko=Mr(await g.scene.getMetadata()),Vo(),Ka()):(ma&&ve(ma,{at:Date.now(),rid:g.room.id,saiu:1,lista:[]}).catch(()=>{}),Vo())};g.scene.onReadyChange(o),g.scene.onMetadataChange(t=>{const e=Mr(t);JSON.stringify(e)!==JSON.stringify(ko)&&(ko=e,ma&&Ka(120))}),g.room.onMetadataChange(t=>{Re=jt(t),ma&&Ka()}),g.player.onChange(t=>{t.role!==zo&&(zo=t.role,ma&&Ka())}),addEventListener("storage",t=>{t.key==="ai-obr:conta"&&Vo()}),addEventListener("online",()=>ma&&Le(!0)),addEventListener("pagehide",()=>{ma&&at&&ve(ma,{at:Date.now(),rid:g.room.id,saiu:1,lista:[]}).catch(()=>{})}),setInterval(()=>{Vo(),ma&&Le(!0)},Gf),await g.scene.isReady()&&o(!0)}const Ur=o=>{const[t,e,a]=Ue(o);return{x:t,y:e,z:a}},un=(o,t,e,a)=>Object.entries({k:0,...o,ca:Ur(t[0]),cb:Ur(t[1]),prog:e,opac:a}).map(([s,n])=>({name:s,value:Array.isArray(n)?{x:n[0],y:n[1]}:n})),Jr=(o,t)=>{const e=na(o,t);return{x:e.cx/t,y:e.cy/t,r:e.r/t,id:o.id}};async function Jf(o,t,e,a,s,n){if(s.efxv===!1||!Zr(t.k))return;const r=Array.isArray(t.alvos)?[...new Set(t.alvos)]:[],i=as(t.area),f=r.map(c=>e.get(c)).filter(Boolean).map(c=>Jr(c,a));if(r.length&&!f.length&&!i)return;const l=We(t.el,(V(o)||{}).mana);for(const[c,u]of On(t.k,Jr(o,a),f,i,ts))for(let p=0;p<u.length;p+=12)await pe(g.scene.local,u.slice(p,p+12).map(m=>{const h=so().id(ro()).name("Efeito criado").effectType("STANDALONE").blendMode("SRC_OVER").width(m.l*a).height(m.l*a).position({x:m.x*a,y:m.y*a}).layer(i&&m.sk!=="crv"?"DRAWING":"ATTACHMENT").locked(!0).disableHit(!0).sksl(os(m.sk)).uniforms(un(m.uni,l,0,1));return m.tok&&h.attachedTo(m.tok).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]),{item:h.build()}}),c,s.qual==="desempenho",n)}function Kf(o,t,e,a,s,n){if(n.efxv!==!1)for(const r of e.efx||[]){if(!r.criado||!r.dirigido)continue;const i=t.id+":cr:"+r.id,f=Zr(r.k)?r.k:"";let l=as(r.area);if(l){l.f==="emanacao"&&(l={...l,blk:ta(t,s)});const m=ts(l);o.push({id:i+":area",x:m.x*s,y:m.y*s,w:m.l*s,tipo:"aura",sksl:"cra-"+(f||"nevoa"),z:.2,camada:"DRAWING",uni:un({...m.uni},We(r.el,e.mana),n.qual==="desempenho"?.5:-1,f?.8:.45)})}const c=Object.values(r.valores||{}),u=c.some(m=>m>0)||!c.length&&f==="forca",p=c.some(m=>m<0)||!c.length&&f==="fraco";for(const m of(Array.isArray(r.alvos)?r.alvos:[]).slice(0,64)){const h=a.get(m);if(!h)continue;const d=na(h,s),x=!l&&Object.hasOwn(Yn,f),M=r.el||(e.mana||[])[0],y=x&&Qn.includes(M);Ds(o,h,{elementais:y?[{id:r.id,k:f,el:M}]:[],curaVisual:x&&f==="cura",barreiraVisual:x&&f==="escudo"?M||"Neutro":"",positivo:u,negativo:p},d,n),f&&!l&&!y&&ge(o,h,{mana:e.mana,efx:[{...r,criado:!x}]},d,n,0,i+":"+m)}}}let pn=[],Jo,N="PLAYER",W=150,sa=oi(),R=is(),Fo={},Kr={m:1.5,u:"m",d:1};const Fa=new Map,nt=matchMedia("(pointer: coarse)"),ha=new Map;let ht=null,ot=[];const Lt=o=>(o.layer==="CHARACTER"||o.layer==="MOUNT"||o.layer==="PROP")&&o.metadata&&o.metadata[D];let Dt=new Map;function _f(o,t,e){const a=new Map,s=[],n=g.player.id,r=new Map,i=new Map;for(const f of t)(f.visible||N==="GM")&&r.set(f.id,f);for(const f of o){const l=e.get(f.id),c=za(f,l,N,sa);if(c==="nada"||!f.visible&&N!=="GM")continue;const u=na(f,W),{hist:p,app:m,...h}=l,d=vr(f,W,Jo),x=JSON.stringify([u,W,d,f.createdUserId,f.visible,h,m?.npc,m?.monstro]),M=Dt.get(f.id);if(x&&M?.chave===x){a.set(f.id,M),s.push(...M.itens),M.visual&&Fr(s,f,M.visual,r,W,R,i,ba);continue}const y=s.length,q=u.r,v=q*R.esp,z=q*R.dist,w=z+v,j=Math.max(1,q*.014),S=_o(R.arco,40,170),I={tok:f.id,x:u.cx,y:u.cy,dx:u.cx-f.position.x,dy:u.cy-f.position.y},C=c==="pct"?"pct":c==="barra"?"barras":R.mostra,K=(H,ca,ua,b,k,A,E,O)=>{const L=b>0?_o(ua/b,0,1):0,T=bi(ua,b),F=R.ferida!==!1&&R.qual!=="desempenho"&&(H==="pv"||H==="pm")&&L>0?Math.max(0,1-2*L):0;if(s.push({...I,id:`${f.id}:${H}:f`,tipo:"barra",lado:ca,arco:S,ra:A,rb:E,fr:L,ritmo:F,cor:T==="critico"?rc(k):k,opac:R.opac,bw:j,trilho:R.cores.trilho,borda:T==="vazio"&&H==="pm"?"#7a7f8c":R.cores.borda,z:2}),O&&C!=="barras"){const P=C==="pct"?Math.round(L*100)+"%":O,G=q*.74,$=Math.min(q*.2*R.texto,G/(.72*P.length+.2));s.push({...I,id:`${f.id}:${H}:n`,tipo:"texto",txt:P,fs:$,w:G,lado:"c",px:(ca==="esq"?-1:1)*q*.6,py:E+q*.08,cor:sc(k,.45),z:6})}};l.semPv||K("pv","esq",l.pv,l.pvm,R.cores.pv,z,w,`${l.pv}/${l.pvm}${l.pvt>0?" +"+l.pvt:""}`),cs(f,l,N,sa,n)&&K("pm","dir",l.pm,l.pmm,R.cores.pm,z,w,`${l.pm}/${l.pmm}`);const U=v*.55,Z=v*.25;l.pvt>0&&K("pvt","esq",Math.min(l.pvt,l.pvm||l.pvt),l.pvm||l.pvt,R.cores.pvt,w+Z,w+Z+U,"");const ea={esq:l.pvt>0?1:0,dir:0};if((l.rec||[]).forEach(H=>{if(!H||H.hab||!(H.m>0))return;if(l.besta&&H.id==="besta"){K("rbesta","dir",H.v,H.m,H.cor,z,w,H.v+"/"+H.m);return}const ca=H.lado==="esq"?"esq":"dir",ua=w+Z+ea[ca]++*(U+Z);K("r"+H.id,ca,H.v,H.m,H.cor||"#d8b25a",ua,ua+U,"")}),R.selos&&c==="tudo"){const H=(z+w)/2,ca=q*.17*R.texto,ua=Math.max(1,q*.018);if(ti(f,l,N,sa,n)){s.push({...I,id:`${f.id}:ca:e`,tipo:"escudo",s:ca,rm:H,borda:R.cores.borda,z:5});const E=String(l.ca),O=ca*Math.min(1.02,2.09/Math.max(1,E.length));s.push({...I,id:`${f.id}:ca:n`,tipo:"texto",txt:E,fs:O,lado:"c",px:0,py:H-ca*.075,cor:"#fff8ec",z:6})}const b=(l.cont||[]).map((E,O)=>({c:E,i:O})).filter(({c:E})=>E.tk!==!1).slice(0,5),k=q*.12*R.texto,A=2.35*k/H*180/Math.PI;b.forEach(({c:E,i:O},L)=>{const T=270+(L-(b.length-1)/2)*A,[F,P]=Ft(H,T);s.push({...I,id:`${f.id}:c${E.id}:e`,tipo:"forma",cmd:ec(k,F,P),cor:ei(E,O),borda:"#1a0a05",bw:ua,opac:.95,z:5}),s.push({...I,id:`${f.id}:c${E.id}:n`,tipo:"texto",txt:String(E.v),fs:k*1.05,lado:"c",px:F,py:P,cor:"#ffffff",z:6})})}kn(s,f,l,u,R,yt),ls(l,N,sa)&&jn(s,f,l,u,R);const X=ri(l);Ds(s,f,X,u,R),qi(s,f,X,u,R,yt),En(s,f,X,u,R,yt);const ia=N==="GM"||ga(f,l,N,n);Wr(s,f,qr(l,d,ia),u,w+Z+Math.max(ea.esq,ea.dir)*(U+Z),R,ia),a.set(f.id,{chave:x,itens:s.slice(y),visual:X.efx.length?X:null}),X.efx.length&&Fr(s,f,X,r,W,R,i,ba)}if(Jo.poeira.size)for(const f of r.values()){if(Lt(f)||f.layer==="PROP"||!vr(f,W,Jo))continue;const l=na(f,W);Wr(s,f,qr({},!0,!1),l,l.r,R,!1)}for(const f of o)r.has(f.id)&&za(f,e.get(f.id),N,sa)!=="nada"&&Kf(s,f,e.get(f.id),r,W,R);return Dt=a,R.areas&&ot.length&&hi(s,{itens:ot,tokens:t,dpi:W,papel:N,fichas:e,enfeite:R.qual!=="desempenho"}),R.alvos&&Df(s,{vinc:Fo[he],tokens:t,dpi:W,papel:N}),s}const Go=new Map;let Xf=0;function Yf(o,t){for(const e of Go.keys())t.has(e)||Go.delete(e);for(const e of o){const a=t.get(e.id),s=Go.get(e.id),n={pv:a.pv,pvt:a.pvt,pm:a.pm,h:Qf(a)};if(Go.set(e.id,n),s&&Zf(e,a,s.h,n.h),!s||!R.flut)continue;const r=za(e,a,N,sa);if(r==="nada"||!e.visible&&N!=="GM")continue;const i=r==="pct"||r==="barra",f=n.pv+n.pvt-(s.pv+s.pvt),l=n.pm-s.pm;f&&tt(e,i?f<0?"Dano!":"Cura!":`${f>0?"+":"−"}${Math.abs(f)} PV`,f<0?"#ff5a6a":"#5cf08e"),l&&cs(e,a,N,sa,g.player.id)&&tt(e,i?l<0?"Mana!":"+Mana":`${l>0?"+":"−"}${Math.abs(l)} PM`,l<0?"#6aa8ff":"#9fd0ff",f?1:0)}}function Qf(o){const t={};for(const e of[...o.rec||[],...o.cont||[]]){const a=e.hab&&ps(e.hab);a&&(t[e.id]={v:Number(e.v)||0,h:a,n:e.n,mx:e.m,ajuste:e.ajuste})}return t}function Zf(o,t,e,a){if(!e||R.efxv===!1)return;const s=za(o,t,N,sa);if(!(s==="nada"||!o.visible&&N!=="GM"))for(const[n,r]of Object.entries(a)){const i=e[n];if(!i||i.ajuste!==r.ajuste||!(r.v<i.v))continue;const f=ds(t,r.h);Zo(o,{...f,n:Jt(t,r.h)},new Map,W,R).catch(console.warn),vn(o,{classe:no(Jt(t,r.h)),k:f.k,el:f.el,mana:t.mana,n:`${/^pal-/.test(r.h.id)?Jt(t,r.h):r.h.b||r.h.n}${r.mx!=null&&s==="tudo"?` ${r.v}/${r.mx}`:""}`})}}const qa=new Map;function Wo(o){for(const t of o)qa.set(t.id,t)}function Vt(o,t,e){const a=o.map(s=>qa.get(s));return g.scene.local.updateItems(a.every(Boolean)?a:o,t,e)}const qo=new Map;function ac(o){return new Promise((t,e)=>{qo.size||queueMicrotask(async()=>{const a=[...qo.values()];if(qo.clear(),!a.length)return;const s=a.map(n=>n.it);Wo(s);try{await g.scene.local.addItems(s),a.forEach(n=>n.ok())}catch(n){a.forEach(r=>{qa.delete(r.it.id),r.erro(n)})}}),qo.set(o.id,{it:o,ok:t,erro:e})})}function dn(o){qa.delete(o);const t=qo.get(o);if(t){qo.delete(o),t.ok();return}g.scene.local.deleteItems([o]).catch(()=>{})}const De=[];let Ve=!1;async function oc(){mn=performance.now();const o=De.splice(0),t=[...new Set(o.flatMap(e=>e.ids))];try{await Vt(t,e=>{const a=new Map(e.map(s=>[s.id,s]));for(const s of o)s.aplicar(s.ids.map(n=>a.get(n)).filter(Boolean))},o.every(e=>e.rapido)),o.forEach(e=>e.ok())}catch(e){o.forEach(a=>a.falha(e))}finally{Ve=!1,De.length&&hn()}}let mn=-1/0;function hn(){Ve||(Ve=!0,setTimeout(oc,Math.max(0,1e3/30-(performance.now()-mn))))}function Ht(o,t,e){return nt.matches?new Promise((a,s)=>{De.push({ids:o,aplicar:t,rapido:e,ok:a,falha:s}),hn()}):Vt(o,t,e)}let Wa=0;const fo=new Set;function tc(){Wa++;for(const o of fo)clearInterval(o);fo.clear(),go.clear();for(const o of Ko.values())clearInterval(o);Ko.clear(),xo.clear()}const go=new Map;async function tt(o,t,e,a=0,s=!1){if(!R.flut)return;const n=Wa,r=na(o,W),i=r.r*(s?.34:.28)*R.texto,f=i*8,l=i*1.4,c=go.get(o.id)||0;go.set(o.id,c+1);const u=`${La}/f${++Xf}`,p=r.cy-r.r*1.62-Math.max(a,c)*l*.95,m=Et().id(u).name("Almas Impuras").attachedTo(o.id).layer("ATTACHMENT").locked(!0).disableHit(!0).disableAutoZIndex(!0).zIndex(30).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata({[Be+"/f"]:1}).plainText(t).textType("PLAIN").width(f).height(l).fontSize(i).fontWeight(800).textAlign("CENTER").textAlignVertical("MIDDLE").fillColor(e).strokeColor("#000000").strokeOpacity(.9).strokeWidth(Math.max(1,i*.12)).padding(0).position({x:r.cx-f/2,y:p-l/2}).build();let h;const d=()=>{if(n!==Wa)return;fo.delete(h);const z=go.get(o.id);z>1?go.set(o.id,z-1):go.delete(o.id),dn(u)};try{await ac(m)}catch{return d()}if(n!==Wa)return;if(R.qual==="desempenho")return h=setTimeout(d,1300),fo.add(h),h;const x=R.qual==="alta"?1500:1100,M=nt.matches?100:R.qual==="alta"?40:100,y=performance.now(),q=r.r*.5;let v=!1;h=setInterval(async()=>{if(v)return;v=!0;const z=Math.min(1,(performance.now()-y)/x),w=1-Math.pow(1-z,2),j=z<.6?1:1-(z-.6)/.4;await Ht([u],S=>S.forEach(I=>{I.position={x:r.cx-f/2,y:p-l/2-q*w},I.text.style.fillOpacity=j,I.text.style.strokeOpacity=.9*j}),z<1).catch(()=>{}),v=!1,z>=1&&(clearInterval(h),d())},M),fo.add(h)}const oo=(o,t)=>(t.tok?o.attachedTo(t.tok):o).id(t.id).name("Almas Impuras").position({x:t.x,y:t.y}).layer(t.camada||"ATTACHMENT").locked(!0).disableHit(!0).disableAutoZIndex(!0).zIndex(t.z).visible(!0).disableAttachmentBehavior(["SCALE","ROTATION","COPY","LOCKED"]).metadata({[Be]:{tok:t.tok}}),ec=(o,t,e)=>Array.from({length:24},(a,s)=>{const[n,r]=Ft(o,s*15);return[s?_.LINE:_.MOVE,t+n,e+r]}).concat([[_.CLOSE]]);function At(o,t){if(o.tipo==="texto"&&o.lado==="c"){const a=o.w||o.fs*4,s=o.fs*1.4;return oo(Et(),o).plainText(o.txt).textType("PLAIN").width(a).height(s).fontSize(o.fs).fontWeight(700).textAlign("CENTER").textAlignVertical("MIDDLE").fillColor(o.cor).strokeColor("#000000").strokeOpacity(.8).strokeWidth(Math.max(1,o.fs*.1)).padding(0).position({x:o.x+o.px-a/2,y:o.y+o.py-s/2}).build()}if(o.tipo==="texto"){const a=o.fs*6,s=o.fs*1.5;return oo(Et(),o).plainText(o.txt).textType("PLAIN").width(a).height(s).fontSize(o.fs).fontWeight(700).textAlign(o.lado==="esq"?"RIGHT":"LEFT").textAlignVertical("TOP").fillColor(o.cor).strokeColor("#000000").strokeOpacity(.85).strokeWidth(Math.max(1,o.fs*.12)).padding(0).position({x:o.x+o.px-(o.lado==="esq"?a:0),y:o.y+o.py}).build()}if(o.tipo==="barra"||o.tipo==="escudo"){const a=o.tipo==="barra",s=a?Nn(o,t):Cn(o);return oo(so(),o).effectType("STANDALONE").blendMode("SRC_OVER").width(s.w).height(s.h).position({x:s.x,y:s.y}).sksl(a?es(o):Rn).uniforms(s.uni).build()}if(o.tipo==="aura")return oo(so(),o).effectType("STANDALONE").width(o.w).height(o.h??o.w).sksl($n(o.sksl)?os(o.sksl):no(o.sksl)?Me(o.sksl,!0):Qi[o.sksl]||Nl[o.sksl]||zl[o.sksl]||Bt[o.sksl]||st[o.sksl]||Ws[o.sksl]||ke[o.sksl]||rt[o.sksl]||{[Ya]:bl,[Gt]:ql,tornozelos:yl,poeira:Pf,asas:Tn,efx:hs,divina:ms,ferida:In}[o.sksl]||Mi).uniforms(o.uni).build();if(o.tipo==="img"){const a=o.tam/W;return oo(us({width:128,height:128,url:new URL(o.url,location.href).href,mime:"image/png"},{dpi:128,offset:{x:64,y:64}}),o).position({x:o.x+o.px,y:o.y+o.py}).scale({x:a,y:a}).build()}const e=oo(Xo(),o);if(o.tipo==="linha")return e.commands(o.cmd).fillOpacity(0).strokeColor(o.cor).strokeOpacity(.9).strokeWidth(o.w).strokeDash(o.dash||[]).build();if(o.tipo==="forma")return e.commands(o.cmd).fillColor(o.cor).fillOpacity(o.opac).strokeColor(o.borda).strokeOpacity(1).strokeWidth(o.bw).build();throw new Error("Desenho desconhecido "+o.tipo)}const rc=o=>{const t=parseInt(o.slice(1),16),e=a=>Math.min(255,(t>>a&255)+50);return"#"+(e(16)<<16|e(8)<<8|e(0)).toString(16).padStart(6,"0")},sc=(o,t)=>{const e=parseInt(o.slice(1),16),a=s=>Math.round((e>>s&255)*(1-t)+255*t);return"#"+(a(16)<<16|a(8)<<8|a(0)).toString(16).padStart(6,"0")},ie=new WeakMap;function nc(o){if(!ie.has(o)){const t=o.dx!==void 0;ie.set(o,JSON.stringify(t?{...o,x:o.dx,y:o.dy}:o))}return ie.get(o)}let le=!1,fe=!1;const wa=new Map;let Mo,bt,Ro,zt=!1;function et(){ha.clear(),rr([]),zt=!1,Dt.clear(),wa.clear(),qa.clear()}const ic=il(g,()=>N),lc=lf(g,()=>N),ba=new Map,Fe=new Set;let _a;function fc(o,t){const e=Xa(o,t);function a(s){return s.some(n=>n.id===e)||!s.find(n=>n.id===o)?.metadata?.[D]?.efx?.some(n=>n.id===t)}if(!(_a&&a(_a)))return new Promise(s=>{const n=g.scene.items.onChange(f=>{a(f)&&i()}),r=setTimeout(i,1200);function i(){clearTimeout(r),n(),s()}_a||g.scene.items.getItems([e,o]).then(f=>{a(f)&&i()}).catch(i)})}function cc(o,t){if(!(ba.get(o)!==t||t.signal.aborted))return ba.delete(o),new Promise(e=>{Fe.add(e),Ra(Mo||_a)})}let to;const bn=o=>o===Q||Object.hasOwn(Eo,o)||Object.hasOwn(st,o)||o===Ya||o===Qa||o===la||$o(o)||Object.hasOwn(Bt,o);function gn(o){ic(o);const t=new Map;let e,a;function s(n,r,i,f=!1,l){if(R.efxv===!1||!n?.metadata?.[D]||!n.visible&&N!=="GM"||za(n,V(n),N,sa)==="nada")return;e??(e=new Map(o.filter(u=>u.visible||N==="GM").map(u=>[u.id,u])));const c=r.n===Q?"encerrarNatureza":Object.hasOwn(Eo,r.n)?"encerrarLuz":Object.hasOwn(st,r.n)?"encerrarTrevas":r.n===Qa?"encerrarFogo":r.n===Ya?"encerrarVeloz":"encerrarTerra";return Zo(n,{...r,[c]:f},e,W,R,i,l)}for(const n of o)for(const r of n.metadata?.[D]?.efx||[]){if(!bn(r.n))continue;const i=n.id+":conj:"+r.id;if(r.n===la&&r.alvos?.[0]){a??(a=new Map(o.map(m=>[m.id,m])));const p=a.get(r.alvos[0]);if(Ye(p)){lc(n,r,!p).catch(console.warn);continue}}let f;if(r.espirito&&r.n===Q){a??(a=new Map(o.map(m=>[m.id,m])));const p=a.get(r.espirito);if(p&&(p.visible||N==="GM")){const{cx:m,cy:h,r:d}=na(p,W);f={x:m,y:h,r:d}}}if(t.set(i,{tok:n.id,e:r,ultimo:f}),!to||to.has(i)){ba.has(i)&&r.n===Aa&&to?.get(i)?.e.laminas!==r.laminas&&(ba.get(i).abort(),ba.delete(i));continue}const l=new AbortController,c=$o(r.n)?void 0:()=>cc(i,l),u=s(n,r,l.signal,!1,c);u&&(ba.set(i,l),$o(r.n)&&(l.inicio=performance.now()),u.catch(console.warn).finally(()=>{ba.get(i)===l&&(ba.delete(i),$o(r.n)||Ra())}))}if(to){for(const[n,{tok:r,e:i,ultimo:f}]of to)if(!t.has(n)){if(ba.get(n)?.abort(),ba.delete(n),i.n===Q&&i.espirito){f&&s(o.find(l=>l.id===r),{...i,alvos:[],pontos:[f]},void 0,!0)?.catch(console.warn);continue}i.n!==Aa&&!$o(i.n)&&s(o.find(l=>l.id===r),i,void 0,!0)?.catch(console.warn)}}to=t}const xn=Fl();let _r=Promise.resolve();async function uc({t:o,e:t,alvo:e}){const a=g.player.id;if(!ga(o,V(o),N,a)||t.por!==a&&(N!=="GM"||(await g.party.getPlayers()).some(r=>r.id===t.por||r.role==="GM"&&r.id<a)))return;let s=!1;await g.scene.items.updateItems([o.id],n=>{const r=n[0],i=V(r);if(!i||!ga(r,i,N,a))return;const f=(i.efx||[]).filter(l=>l.id!==t.id||l.n!==t.n||l.alvos?.[0]!==e.id);f.length!==(i.efx||[]).length&&(r.metadata[D].efx=f,s=!0)}),s&&await g.broadcast.sendMessage(Ja,{tok:o.id,id:t.id,n:t.n,alvos:[e.id],mira:!0,espinhos:!0},{destination:"ALL"})}function yn(o){const{disparos:t,fins:e}=xn(o);for(const a of t)_r=_r.then(()=>uc(a)).catch(console.warn);for(const{t:a,e:s}of e)(a.visible||N==="GM")&&za(a,V(a),N,sa)!=="nada"&&Zo(a,{...s,encerrarAgua:!0},new Map,W,R).catch(console.warn)}async function Ra(o){if(o?Mo=o:Dt.clear(),le){fe=!0;return}le=!0;try{do{if(fe=!1,!zt&&!await g.scene.isReady()){et();continue}const t=Mo;Mo=null;const e=d=>d.layer==="CHARACTER"||d.layer==="MOUNT"||d.layer==="PROP",a=t||await g.scene.items.getItems(),s=a.filter(e);t||(Mo||(_a=void 0),yn(s),gn(s)),Fi(s,N).catch(console.warn);const n=s.filter(Lt),r=Cf(g,n,N);r&&await r;const i=new Map;for(const d of n)i.set(d.id,V(d));pn=s.filter(d=>(d.visible||N==="GM")&&(d.layer!=="PROP"||Lt(d))).map(d=>{const x=i.get(d.id);return{...ta(d,W),token:d,id:d.id,z:x&&za(d,x,N,sa)!=="nada"?Li(x):0}});const f=d=>!!d.metadata?.[It];ot=a.filter(f),Jo=Di([...n,...ot],W,N==="GM"),Yf(n,i);const l=_f(n,s,i),c=new Map;for(const d of l)c.set(d.id,d);if(!zt||!t){const d=await g.scene.local.getItems(y=>y.metadata?.[Be]),x=new Set(d.map(y=>y.id));for(const y of wa.keys())x.has(y)||(wa.delete(y),qa.delete(y),Fa.delete(y));const M=d.filter(y=>y.type==="PATH"&&["barra","escudo"].includes(c.get(y.id)?.tipo));if(M.length){await g.scene.local.deleteItems(M.map(y=>y.id));for(const y of M)wa.delete(y.id),x.delete(y.id),qa.delete(y.id)}Wo(d.filter(y=>x.has(y.id)));for(const y of x)wa.has(y)||wa.set(y,null);zt=!0}const u=[...wa.keys()].filter(d=>!c.has(d)&&!xo.has(d)).filter(d=>!d.endsWith(":aura")||R.qual==="desempenho"?!0:(xo.add(d),ce(d,1,0,()=>{xo.delete(d),wa.delete(d),dn(d)}),!1)),p=[],m=[];for(const d of l){const x=nc(d);wa.has(d.id)?xo.has(d.id)?(xo.delete(d.id),ce(d.id,.3,1)):wa.get(d.id)!==x&&m.push(d):p.push(d),wa.set(d.id,x)}if(u.forEach(d=>{ha.delete(d),wa.delete(d),qa.delete(d),Fa.delete(d)}),u.length&&await g.scene.local.deleteItems(u),p.length){const d=p.map(x=>{const M=At(x);return x.id.endsWith(":aura")&&(M.uniforms=M.uniforms.map(y=>y.name==="ativ"?{...y,value:0}:y)),x.fissura&&ba.has(x.fissura)&&(M.uniforms=M.uniforms.map(y=>y.name==="aberta"?{...y,value:0}:y)),M});await g.scene.local.addItems(d),Wo(d),p.forEach((x,M)=>{if(!x.fissura||!d[M].uniforms.some(q=>q.name==="aberta"&&!q.value))return;const y=ba.get(x.fissura)?.inicio;setTimeout(()=>{qa.get(x.id)===d[M]&&Ht([x.id],q=>{for(const v of q)v.uniforms.find(z=>z.name==="aberta").value=1},!1).catch(console.warn)},Math.max(0,(y??0)+x.atraso-performance.now()))}),p.filter(x=>x.id.endsWith(":aura")).forEach(x=>ce(x.id,0,1)),p.forEach(x=>x.tipo==="barra"&&Fa.set(x.id,x.fr))}const h=m.filter(d=>d.tipo==="barra"&&qa.has(d.id)&&qa.get(d.id).sksl!==es(d));if(h.length){const d=h.map(x=>At(x,Fa.get(x.id)??x.fr));h.forEach(x=>ha.delete(x.id)),await Promise.all([g.scene.local.deleteItems(d.map(x=>x.id)),g.scene.local.addItems(d)]),Wo(d)}if(m.length){const d=m.filter(x=>x.tipo!=="barra"||!pc(x));if(d.length){const x=new Map(d.map(v=>[v.id,At(v)])),M=[...x.keys()],y=M.filter(v=>v.startsWith("P")),q=M.filter(v=>!v.startsWith("P"));q.length&&await Vt(q,v=>v.forEach(z=>Xr(z,x.get(z.id)))),y.length&&await Vt(y,v=>v.forEach(z=>Xr(z,x.get(z.id))),!0),Wo(x.values())}}rr(l)}while(fe)}catch(t){et(),console.warn("[Almas Impuras] barras:",t)}le=!1;for(const t of Fe)t();Fe.clear()}function Xr(o,t){o.position=t.position,o.zIndex=t.zIndex,o.visible=t.visible,t.commands&&(o.commands=t.commands,o.style=t.style),t.text&&(o.text=t.text),t.image&&(o.image=t.image,o.scale=t.scale),t.uniforms&&(o.uniforms=t.uniforms,o.width=t.width,o.height=t.height)}async function vn(o,t){const e=na(o,W),a=wo(t.el,t.mana);if(t.n&&tt(o,String(t.n).slice(0,24),a[1],0,!0),R.qual==="desempenho"||t.classe||no(t.n))return;const s=e.r*1.7,n=`${La}/fxi:${o.id}:${Date.now()}`,r=oo(so(),{tok:o.id,id:n,x:e.cx-s,y:e.cy-s,z:.4}).effectType("STANDALONE").width(2*s).height(2*s).sksl(li(t.k)==="divina"?ms:hs).uniforms(fi(t.k,a,0,e.r/s,1)).build(),i=Wa;r.metadata={};try{await g.scene.local.addItems([r])}catch{return}if(i!==Wa)return;const f=performance.now(),l=R.qual==="alta"?40:80,c=setInterval(()=>{const u=_o((performance.now()-f)/ci,0,1);g.scene.local.updateItems([n],p=>p.forEach(m=>{m.uniforms=m.uniforms.map(h=>h.name==="prog"?{...h,value:u}:h)}),u<1).catch(()=>{}),u>=1&&(clearInterval(c),fo.delete(c),g.scene.local.deleteItems([n]).catch(()=>{}))},l);fo.add(c)}const Ko=new Map;function ce(o,t,e,a){if(clearInterval(Ko.get(o)),R.qual==="desempenho"){a&&a();return}const s=performance.now(),n=900,r=setInterval(()=>{const i=_o((performance.now()-s)/n,0,1),f=t+(e-t)*(1-Math.pow(1-i,3));g.scene.local.updateItems([o],l=>l.forEach(c=>{c.uniforms&&(c.uniforms=c.uniforms.map(u=>u.name==="ativ"?{...u,value:f}:u))}),i<1).catch(()=>{}),i>=1&&(clearInterval(r),Ko.delete(o),a&&a())},50);Ko.set(o,r)}const xo=new Set;let Ge=null;function pc(o){const t=Fa.get(o.id);if(ha.delete(o.id),t==null||t===o.fr)return Fa.set(o.id,o.fr),!1;const e=R.qual==="alta";return ha.set(o.id,{p:o,de:t,inicio:performance.now(),dur:e?480:R.qual==="equilibrado"?360:280,rastro:e&&t>o.fr,base:At(o,t),primeiro:!0}),Ge===null&&(Ge=setTimeout(qn,0)),!0}async function dc(o){const t=new Map(o.map(s=>[s.id,s])),a=(await g.scene.local.getItems([...t.keys()])).filter(s=>{const n=t.get(s.id);if(!n||qa.get(s.id)!==n||ha.has(s.id))return!1;const r=s.uniforms?.find(f=>f.name==="nivel")?.value,i=n.uniforms.find(f=>f.name==="nivel").value;return!r||Math.abs(r.x-i.x)>1e-6||r.z!==0});a.length&&await g.scene.local.updateItems(a,s=>{for(const n of s)n.uniforms=t.get(n.id).uniforms},!1)}async function qn(){const o=performance.now(),t=[...ha.keys()],e=Wa,a=t.every(n=>{const r=ha.get(n);return!r.repetir&&o-r.inicio<r.dur}),s=[];try{t.length&&await Ht(t,r=>{if(e!==Wa)return;const i=performance.now();for(const f of r){const l=ha.get(f.id);if(!l)continue;const{p:c,de:u,base:p}=l,m=_o((i-l.inicio)/l.dur,0,1),h=m===1?c.fr:c.fr+(u-c.fr)*(1-m)**3,d=p.uniforms.slice(0,3);d.push(Ln(h,m===1?h:u,l.rastro?.85*(1-m):0)),l.primeiro&&(f.position=p.position,f.width=p.width,f.height=p.height),f.uniforms=d,s.push({a:l,fr:h,u:d,fim:m===1&&!a})}},a);const n=[];for(const{a:r,fr:i,u:f,fim:l}of s){const c=r.p.id;ha.get(c)===r&&((r.primeiro||l)&&qa.set(c,{...r.base,uniforms:f}),r.primeiro=!1,r.repetir=!1,Fa.set(c,i),l&&(ha.delete(c),n.push(qa.get(c))))}n.length&&dc(n).catch(r=>console.warn("[Almas Impuras] fim das barras",r))}catch(n){if(e!==Wa)return;for(const{a:r}of s){const i=r.p.id;if(ha.get(i)===r){if(!r.repetir){r.repetir=!0;continue}ha.delete(i),Fa.delete(i),wa.set(i,null)}}s.length||et(),console.warn("[Almas Impuras] transição",n)}finally{const n=nt.matches?1:R.qual==="alta"?33:50;Ge=ha.size?setTimeout(qn,Math.max(1,n-(performance.now()-o))):null}}let gt=new Map,ue=!1;function rr(o){if(gt=new Map(o.filter(t=>t.pulsa&&R.qual==="alta").map(t=>[t.id,t])),!gt.size){clearInterval(ht),ht=null;return}ht===null&&(ht=setInterval(async()=>{if(ue)return;ue=!0;const t=performance.now();try{await Ht([...gt.keys()],e=>{for(const a of e)gt.get(a.id)&&(a.style.fillOpacity=.4+.25*Math.sin(t*2*Math.PI/3200))},!0)}catch{}finally{ue=!1}},nt.matches?270:120))}const Mn=o=>new URL(o,location.href).href;let Yr=0;async function wn(o){o!==Yr&&(Yr=o,await g.contextMenu.create({id:La+"/painel",icons:[{icon:Mn("icone.svg"),label:"Almas Impuras",filter:{every:[{key:["metadata",D],value:void 0,operator:"!="}]}}],embed:{url:xt("painel.html"),height:o}}))}let kt;async function Qr(o,t){try{o!==void 0&&(kt=o),kt??(kt=await g.player.getSelection()||[]);const e=kt[0],a=e?t?t.find(i=>i.id===e):(await g.scene.items.getItems([e]))[0]:null,s=a&&V(a);if(!s)return;const n=ga(a,s,N,g.player.id),r=za(a,s,N,sa);await wn(fs(s,n,(r==="pct"||r==="barra")&&!n,n?be(s).length:0,n?zn(s):0))}catch{}}async function mc(){await wn(fs(rs(),!0,!1)),await g.contextMenu.create({id:La+"/ativar",icons:[{icon:Mn("icone.svg"),label:"Ativar ficha de Almas Impuras",filter:{every:[{key:"type",value:"IMAGE"},{key:"layer",value:"MAP",operator:"!="},{key:["metadata",D],value:void 0}],permissions:["UPDATE"]}}],async onClick(o){await g.scene.items.updateItems(o.items.map(t=>t.id),t=>t.forEach(e=>{e.metadata[D]||(e.metadata[D]=ai(N,g.player.id))})),g.notification.show("Ficha de Almas Impuras ativada. Toque de novo no token para abrir o painel.","SUCCESS")}})}async function hc(o){const t=(o||[]).filter(e=>e.metadata&&e.metadata[It]&&(N==="GM"||e.metadata[It].por===g.player.id)&&di(e,W));t.length&&await g.scene.items.updateItems(t.map(e=>e.id),e=>e.forEach(a=>mi(a,W))).catch(()=>{})}g.onReady(async()=>{N=await g.player.getRole(),await mc(),Ff(),Uf();const o=r=>{sa=jt(r)};o(await g.room.getMetadata()),g.room.onMetadataChange(r=>{const i=JSON.stringify(sa);o(r),JSON.stringify(sa)!==i&&Ra()}),g.player.onChange(async r=>{r.role!==N&&(N=r.role,Ra()),Qr(r.selection)});const t=async()=>{try{const r=await g.scene.grid.getScale();Kr={m:r.parsed.multiplier,u:r.parsed.unit,d:r.parsed.digits}}catch{}},e=Gi(g,{tag:La+"/efxaura/desenho",prefixo:La+"/efxaura:",de:r=>{const i=r.metadata?.[D];return!i||R.efxv===!1||za(r,V(r),N,sa)==="nada"?null:Ci(i)}});e.papel=N;const a=async r=>{r?(e.dpi=await g.scene.grid.getDpi(),e.papel=N,e.limpa().then(()=>e.aplica()).catch(console.warn)):e.feitos.clear(),r||(_a=void 0,to=void 0,ba.clear(),xn([]),tc(),Sn(),kt=void 0),r?(W=await g.scene.grid.getDpi(),await t(),Fo=await g.scene.getMetadata(),Ra(),g.scene.items.getItems().then(i=>{s(i,N,W),n(i,N,W)}).catch(()=>{}),N==="GM"&&Fo[br]&&g.scene.setMetadata({[br]:void 0}).catch(()=>{})):(clearTimeout(Ro),Ro=bt=Mo=null,ha.clear(),rr([]),et(),Fa.clear(),Go.clear())};g.scene.onMetadataChange(r=>{const i=JSON.stringify(Fo[he]);Fo=r,JSON.stringify(r[he])!==i&&Ra()}),g.broadcast.onMessage(Zn,async({data:r})=>{if(!r||!r.tok)return;const i=(await g.scene.items.getItems([r.tok]))[0];if(!i)return;const f=V(i);f&&za(i,f,N,sa)==="nada"||!i.visible&&N!=="GM"||f&&!ls(f,N,sa)&&/contra a morte/i.test(r.txt)||tt(i,String(r.txt).slice(0,24),r.cor||"#f4d77a",0,!0)}),g.broadcast.onMessage(Ja,async({data:r})=>{if(!r||!r.tok||R.efxv===!1||!r.criado&&r.mira&&bn(r.n)&&r.r>0&&!r.lamina)return;const i=(await g.scene.items.getItems([r.tok]))[0];if(!i)return;const f=V(i);if(!(f&&za(i,f,N,sa)==="nada")&&!(!i.visible&&N!=="GM")){if(r.criado){const l=Array.isArray(r.alvos)?r.alvos.filter(u=>typeof u=="string").slice(0,64):[],c=l.length?await g.scene.items.getItems([...new Set(l)]):[];return r.n&&tt(i,String(r.n).slice(0,24),We(r.el,r.mana)[1],0,!0),Jf(i,{...r,alvos:l},new Map(c.filter(u=>u.visible||N==="GM").map(u=>[u.id,u])),W,R).catch(console.warn)}if(r.mira){const l=Array.isArray(r.alvos)?r.alvos.filter(m=>typeof m=="string").slice(0,64):[];r.n==="Flecha de Sangue"&&typeof r.ferido=="string"&&l.push(r.ferido);const c=l.length?await g.scene.items.getItems([...new Set(l)]):[],u=new Map(c.filter(m=>m.visible||N==="GM").map(m=>[m.id,m])),p=r.n===pa&&r.id&&r.r>0&&!r.fase;return Zo(i,{...r,alvos:l},u,W,R,void 0,p?()=>fc(i.id,r.id):void 0).catch(console.warn)}Zo(i,r,new Map,W,R).catch(console.warn),vn(i,r)}}),setInterval(async()=>{const r=Date.now(),i=ot.filter(f=>{const l=f.metadata[It];return l.ate&&l.ate<r&&(l.por===g.player.id||N==="GM")});i.length&&g.scene.items.deleteItems(i.map(f=>f.id)).catch(console.warn)},5e3),$i({terreno:()=>Jo,dpi:()=>W,blocos:()=>pn,podeMover:r=>ga(r,V(r),N,g.player.id)}),Pn({papel:()=>N,dpi:()=>W,cfg:()=>R,itens:()=>_a||[]}).catch(console.warn),wf({papel:()=>N,dpi:()=>W}),Wi({papel:()=>N,dpi:()=>W,escala:()=>Kr}),g.scene.onReadyChange(a),g.scene.grid.onChange(async r=>{r&&r.dpi&&r.dpi!==W&&(W=r.dpi,e.dpi=W,e.aplica()),await t(),Ra()});const s=df(),n=gf();g.scene.items.onChange(r=>{if(_a=r,e.papel=N,e.aplica(r),s(r,N,W),n(r,N,W),yn(r),gn(r),Rt(r.filter(Lt)),Hf(r),hc(r),Qr(void 0,r),!nt.matches)return Ra(r);bt=r,Ro||(Ro=setTimeout(()=>{Ro=null,Ra(bt),bt=null},16))}),window.addEventListener("storage",r=>{r.key==="ai-obr:cfg"&&(R=is(),et(),Ra())}),await g.scene.isReady()&&a(!0)});
