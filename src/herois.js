/* Personagens do livro na abertura (0.23.0): um por classe, os do capítulo de Classes. Só entram aqui personagens do livro, nunca o do jogador.
   Arquivos em heroi/<id>.webp, -1 (cabelo, tecido, extra), -2 (respiração, metal, profundidade), -3 (fluxo x, fluxo y, personagem) e -p (pálpebras),
   feitos por ferramentas/herois/ a partir das artes do livro. D = deslocamento (o que o vento mexe), L = luz e clima; funções em vivo.js. */
window.Herois = (() => {
const f = (id, p) => ({ id, img: `heroi/${id}.webp`, m1: `heroi/${id}-1.webp`, m2: `heroi/${id}-2.webp`, m3: `heroi/${id}-3.webp`, palpebra: p.olhos ? `heroi/${id}-p.webp` : '', largura: 600, ...p });
const L = [
  { id: 'amalia', classe: 'Guerreiro', nome: 'Amalia Gowen, a Princesa de Crimson', img: 'heroi/amalia.webp', m1: 'heroi/m1.webp', m2: 'heroi/m2.webp', palpebra: 'heroi/palpebra.webp', olhos: [382, 292, 86, 48], foco: [440, 40], largura: 560, pos: '51% 4%' },
  f('naim', { classe: 'Assassino', nome: 'Naim, o Sem Destino', olhos: [407, 472, 28, 28], foco: [500, 300], pos: '62% 30%', fluxo: 34,
    D: `d+=a.g*(.55+.45*raj)*bandeira(b,vec2(440.,545.),.0205,3.,8.5);
      d+=a.b*(.6+.4*raj)*bandeira(b,vec2(470.,760.),.031,3.,6.);
      d+=a.r*vec2(3.*S(3.,-b.x*.045)+1.4*S(7.,b.y*.05),1.8*S(4.,-b.x*.03));`,
    L: `float dob=length(s-vec2(440.,545.));c*=1.+a.g*.11*sin(dob*.0205-T*3.*u+1.3);
      float chao=smoothstep(800.,1060.,p.y),po1=nevoa((p-cam*1.5)*vec2(.0045,.011),vec2(9.,0.)),po2=nevoa((p-cam*.5)*vec2(.006,.016)+7.,vec2(6.,.5));
      c=mix(c,vec3(.95,.86,.76),chao*(1.-.6*ch)*smoothstep(.5,.85,po2)*.55*(.5+.5*raj));
      c=mix(c,vec3(.97,.89,.8),smoothstep(840.,1130.,p.y)*smoothstep(.48,.86,po1)*.5*(.45+.55*raj));
      float gr=neve((p-cam*1.7)*vec2(.4,1.),.03,vec2(16.,-2.),3.,.12)+.8*neve((p-cam)*vec2(.45,1.),.05,vec2(20.,-3.),8.,.12);
      c=mix(c,vec3(.72,.55,.42),gr*.5*smoothstep(300.,900.,p.y));
      c+=vec3(1.,.8,.62)*.05*S(1.,.4)*smoothstep(700.,100.,p.y);` }),
  f('frilah', { classe: 'Berserker', nome: 'Frilah Ludiood', olhos: [347, 241, 88, 48], foco: [425, 130], pos: '49% 12%', fluxo: 26,
    D: `d+=a.g*(.45+.55*raj)*vec2(2.8*sin(b.y*.055+b.x*.04-T*6.*u)+1.5*sin(b.y*.1-b.x*.03-T*9.*u),1.6*sin(b.x*.06+b.y*.02-T*5.*u));
      d+=a.r*vec2(1.2*S(3.,0.),5.*S(3.,b.x*.022)+1.8*S(5.,b.x*.04));`,
    L: `float fd=1.-ch;
      c=mix(c,vec3(.72,.84,.93),fd*smoothstep(.42,.85,nevoa((p-cam*.4)*vec2(.0035,.007),vec2(-4.,.6)))*.42*smoothstep(150.,520.,p.y));
      c=mix(c,vec3(.9,.95,1.),fd*neve(p-cam*.4,.03,vec2(-5.,-9.),2.,.13)*.75);
      c+=vec3(1.,.72,.18)*(smoothstep(1.,0.,ell(s-vec2(370.,276.),0.,vec2(9.,6.)))+smoothstep(1.,0.,ell(s-vec2(412.,263.),0.,vec2(9.,6.))))*(1.-pis)*(.16+.12*S(2.,0.));
      c=mix(c,vec3(.93,.97,1.),vapor(p-cam*.6,vec2(392.,312.),vec2(-46.,-34.),3.)*.42);
      c=mix(c,vec3(.95,.98,1.),(neve(p-cam*1.3,.0185,vec2(-5.,-8.),5.,.11)*.9+neve(p-cam*1.9,.0095,vec2(-4.,-6.),9.,.085)*.55)*smoothstep(.9,1.6,ell(p-vec2(400.,265.),0.,vec2(70.,75.))));
      c=mix(c,vec3(.86,.93,.98),smoothstep(860.,1130.,p.y)*smoothstep(.45,.9,nevoa((p-cam*1.6)*vec2(.005,.012),vec2(-9.,0.)))*.55);` }),
  f('zinnie', { classe: 'Caçador', nome: 'Zinnie Amice', olhos: [465, 307, 66, 38], foco: [500, 170], pos: '66% 14%', fluxo: 30,
    D: `d+=a.b*(.45+.55*raj)*vec2(5.*sin(b.x*.012+b.y*.007-T*2.*u)+2.2*sin(b.x*.03-b.y*.012-T*5.*u),.8*sin(b.x*.02-T*3.*u));
      d+=a.g*bandeira(b,vec2(370.,790.),.03,2.,4.);
      d+=a.r*vec2(3.4*S(2.,-b.y*.03)+1.3*S(5.,-b.y*.05),.8*S(3.,0.));
      float corvo=pulso(.18,.035)-pulso(.46,.05)+pulso(.71,.03);d+=smoothstep(1.,.2,ell(b-vec2(84.,458.),0.,vec2(34.,28.)))*vec2(3.2*corvo,1.6*abs(corvo));`,
    L: `float fd=1.-ch,n1=nevoa((p-cam*.4)*vec2(.0028,.0062),vec2(3.,.2)),n2=nevoa((p-cam*1.6)*vec2(.0038,.0085)+4.,vec2(5.,0.));
      c=mix(c,vec3(.79,.82,.87),fd*smoothstep(.36,.82,n1)*.62*smoothstep(1000.,420.,p.y));
      c=mix(c,vec3(.8,.82,.85),smoothstep(.5,.9,n2)*smoothstep(700.,960.,p.y)*smoothstep(1400.,980.,p.y)*.38);
      c=mix(c,vec3(.93,.95,.98),vapor(p-cam*.6,vec2(462.,358.),vec2(-52.,-22.),3.)*.32);
      c=mix(c,vec3(.95,.93,.86),neve(p-cam*1.4,.013,vec2(3.,1.),4.,.05)*.7*smoothstep(.9,1.6,ell(p-vec2(500.,325.),0.,vec2(62.,75.))));
      c+=vec3(.9,.95,1.)*.035*S(1.,0.)*smoothstep(500.,0.,p.y);` }),
  f('caelrion', { classe: 'Elementar', nome: 'Caelrion Tharal, Autoproclamado Deus', olhos: [365, 94, 32, 26], foco: [440, 10], pos: '50% 0%', fluxo: 46,
    D: `d+=ch*vec2(1.6*S(1.,.5),6.5*S(2.,0.));
      d+=a.b*vec2(3.*sin(b.y*.02-T*2.*u),4.*sin(b.x*.017-T*2.*u)+5.*S(2.,-.9));
      d+=a.g*mix(bandeira(b,vec2(345.,440.),.024,3.,7.),bandeira(b,vec2(420.,540.),.017,2.,7.),smoothstep(560.,630.,b.y));
      d+=a.r*vec2(4.2*S(2.,-b.y*.03+b.x*.02)+1.6*S(5.,-b.y*.05),1.6*S(3.,b.x*.04));`,
    L: `float lua=length((p-cam*.1)-vec2(585.,200.));c+=vec3(.75,.88,1.)*(exp(-lua*lua/26000.)*.11+exp(-lua/210.)*.05)*(.75+.4*S(2.,.6))*(1.-.75*ch);
      float an=atan(s.y-560.,s.x-440.);c+=vec3(.75,.92,1.)*r.g*(pow(max(0.,sin(an-T*2.*u)),10.)*.42+pow(max(0.,sin(an*3.+T*3.*u)),16.)*.2);
      float bz=nevoa((p-cam*1.5)*vec2(.0035,.007),vec2(4.,.4));c=mix(c,vec3(.74,.8,.92),smoothstep(.5,.92,bz)*smoothstep(640.,1050.,p.y)*.4*(1.-.5*ch));
      float mo=neve(p-cam*1.5,.0105,vec2(1.,3.),3.,.05)+.6*neve(p-cam*.6,.019,vec2(1.,4.),7.,.045);c+=vec3(.7,.9,1.)*mo*smoothstep(.9,1.6,ell(p-vec2(405.,115.),0.,vec2(62.,72.)))*(.45+.3*S(3.,p.x*.02));` }),
  f('dorn', { classe: 'Escudeiro', nome: 'Dorn Escudocinzento, Capitão da 3ª Divisão de Tavérion', credito: 'Arte: Bob Kehl', foco: [455, 60], pos: '47% 6%', fluxo: 28,
    D: `d+=a.r*(.5+.5*raj)*vec2(5.5*S(3.,b.x*.024-b.y*.012)+2.2*S(5.,b.x*.045),3.2*S(3.,b.x*.03+1.)+1.4*S(7.,b.x*.05));
      d+=a.b*bandeira(b,vec2(618.,188.),.028,5.,6.);
      d+=a.g*vec2(5.*S(2.,-b.y*.02)+2.*S(5.,-b.y*.03),0.);`,
    L: `float fd=1.-ch,quente=smoothstep(.04,.22,c.r-c.b)*fd;c*=1.+quente*vec3(.13,.08,.02)*(.5+.5*S(1.,0.));
      float lum=dot(c,vec3(.3,.59,.11)),fx=fract(u*2.)*1900.-450.;c+=vec3(1.,.93,.8)*r.g*smoothstep(.22,.6,lum)*exp(-pow((s.x+s.y*.45-fx)/60.,2.))*.42;
      c=mix(c,vec3(.8,.87,.97),fd*smoothstep(.42,.86,nevoa((p-cam*.4)*vec2(.0034,.0075),vec2(-5.,.4)))*.4);
      c=mix(c,vec3(.95,.97,1.),vapor(p-cam*.6,vec2(392.,208.),vec2(-62.,-16.),3.)*.4);
      c=mix(c,vec3(.97,.98,1.),fd*neve(p-cam*.4,.028,vec2(-8.,-7.),2.,.12)*.85+neve(p-cam*1.3,.0175,vec2(-8.,-6.),5.,.1)*.9+neve(p-cam*1.9,.0095,vec2(-7.,-4.),9.,.08)*.5);
      c=mix(c,vec3(.92,.95,1.),smoothstep(700.,1080.,p.y)*smoothstep(.46,.9,nevoa((p-cam*1.6)*vec2(.0048,.013),vec2(-13.,0.)))*.62*(.5+.5*raj));` }),
  f('calliope', { classe: 'Discípulo de Gaia', nome: 'Calliope Faela', olhos: [389, 202, 76, 42], foco: [455, 70], pos: '50% 6%', fluxo: 0,
    D: `d+=a.r*vec2(3.4*S(2.,-b.y*.03)+1.4*S(5.,-b.y*.045),1.*S(3.,b.x*.03));
      d+=a.g*(.5+.5*raj)*vec2(5.5*S(2.,-b.y*.013+b.x*.012)+2.2*S(3.,-b.y*.026),1.4*S(2.,b.x*.02));
      d+=a.b*(.5+.5*raj)*vec2(3.2*S(2.,b.x*.02)+1.7*S(5.,b.x*.045+b.y*.04),2.6*S(3.,b.x*.028)+1.2*S(7.,b.x*.06));
      float asa=smoothstep(1.,.35,ell(b-vec2(568.,233.),0.,vec2(56.,36.))),bate=(pulso(.16,.07)+pulso(.55,.05)+pulso(.86,.08))*(.5-.5*cos(T*36.*u));
      d+=asa*vec2((b.x-568.)*.42*bate,1.5*bate);
      d.y+=smoothstep(1.,.2,ell(b-vec2(548.,700.),0.,vec2(80.,95.)))*1.3*S(7.,0.)+smoothstep(1.,.2,ell(b-vec2(400.,660.),0.,vec2(80.,60.)))*1.1*S(5.,1.);
      d.x+=smoothstep(1.,.1,ell(b-vec2(606.,575.),.4,vec2(26.,42.)))*4.*(pulso(.3,.02)-pulso(.335,.02)+pulso(.77,.02));
      float ave=pulso(.24,.05)-pulso(.62,.06);d+=smoothstep(1.,.2,ell(b-vec2(232.,320.),0.,vec2(70.,75.)))*vec2(4.*ave,2.*abs(ave));`,
    L: `float mancha=nevoa(p*vec2(.0042,.0036),vec2(.9,.5));c*=1.+vec3(.36,.27,.12)*(mancha-.48);
      float fx=smoothstep(1.,0.,abs(p.x-760.+p.y*.62)/(130.+p.y*.2))*smoothstep(1000.,100.,p.y);c+=vec3(1.,.82,.5)*fx*(.075+.03*S(2.,p.x*.03));
      c+=vec3(1.,.86,.55)*(neve(p-cam*.8,.024,vec2(1.,2.),2.,.05)+.8*neve(p-cam*1.5,.014,vec2(1.,1.),6.,.045))*(.35+.8*fx)*smoothstep(.9,1.6,ell(p-vec2(425.,225.),0.,vec2(62.,72.)));
      c=mix(c,vec3(.4,.9,.75),asa2(s)*.12*(.5+.5*S(3.,0.)));
      vec4 f1=folha(p-cam*1.3,.0078,vec2(1.,-3.),3.),f2=folha(p-cam*.6,.0125,vec2(1.,-4.),8.);
      c=mix(c,mix(vec3(.62,.2,.05),vec3(.95,.62,.14),f2.y)*f2.z,f2.x*(1.-.85*ch));c=mix(c,mix(vec3(.7,.24,.05),vec3(1.,.7,.18),f1.y)*f1.z,f1.x*smoothstep(.9,1.4,ell(p-vec2(425.,225.),0.,vec2(75.,85.))));` }),
  f('eli', { classe: 'Monge', nome: 'Eli Clark', foco: [390, 110], pos: '38% 10%', fluxo: 60,
    D: `d+=a.b*(1.-.7*ch)*vec2(3.8*sin(b.y*.034+b.x*.012+T*2.*u)+1.8*sin(b.y*.08-T*3.*u),3.4*sin(b.x*.031-T*2.*u)+1.6*sin(b.x*.07+b.y*.03+T*5.*u));
      d+=a.g*(.55+.45*raj)*vec2(5.5*S(2.,-b.y*.016+b.x*.01)+2.*S(3.,-b.y*.03),3.*S(2.,b.x*.02));
      d+=a.r*vec2(2.4*S(3.,b.y*.03),2.2*S(3.,b.x*.03+b.y*.02));`,
    L: `float ag=a.b*(1.-.6*ch),q1=nevoa(p*.011,vec2(2.,-3.)),q2=nevoa(p*.016+5.,vec2(-3.,2.)),caus=pow(1.-min(1.,abs(q1-q2)*4.2),6.);
      c+=vec3(.35,.95,1.)*caus*(ag*.3+smoothstep(650.,1100.,p.y)*.1+ch*.05);
      float est=length((p-cam*.5)-vec2(127.,190.));vec2 e2=abs((p-cam*.5)-vec2(127.,190.));
      c+=vec3(.6,1.,.98)*(exp(-est/46.)*.55+exp(-e2.y*.5-e2.x/70.)*.4+exp(-e2.x*.5-e2.y/90.)*.3)*(.55+.3*S(3.,0.)+.15*S(7.,1.));
      float ra=smoothstep(1.,0.,abs(p.x-150.-p.y*.34)/(40.+p.y*.24))*smoothstep(900.,60.,p.y);c+=vec3(.35,.85,.9)*ra*(.09+.04*sin(p.x*.06+T*u));
      vec2 b1=bolha(p-cam*1.6,.0082,vec2(0.,2.),3.),b2=bolha(p-cam*.7,.016,vec2(0.,3.),7.),b3=bolha(p-cam*1.2,.027,vec2(0.,5.),12.);
      c+=vec3(.55,.95,1.)*(b1.x*.5+b2.x*.55+b3.x*.6)+vec3(1.)*(b1.y+b2.y+b3.y)*.8;
      c+=vec3(.6,1.,1.)*neve(p-cam*1.2,.03,vec2(1.,3.),5.,.05)*.6;` }),
  f('jafivh', { classe: 'Paladino', nome: 'Jafivh Coestoul', olhos: [398, 125, 70, 26], foco: [430, 30], pos: '49% 2%', fluxo: 0,
    D: `d+=a.r*(.55+.45*raj)*vec2(5.5*S(2.,b.x*.03)+2.2*S(5.,b.x*.05),2.6*S(3.,b.x*.045)+1.*S(7.,b.x*.07));
      d+=a.g*(.55+.45*raj)*vec2(6.5*S(2.,-b.y*.012)+2.4*S(5.,-b.y*.028+b.x*.02),1.*S(3.,b.x*.03));`,
    L: `float fd=1.-ch;c=mix(c,vec3(.42,.58,.68),fd*smoothstep(.42,.88,nevoa((p-cam*.4)*vec2(.0032,.006),vec2(2.5,.3)))*.4);
      float gl=fract(u*2.+.15)*1500.+250.;c+=vec3(.85,.95,1.)*a.b*(exp(-pow((s.y-gl)/46.,2.))*.9+.05*S(3.,s.y*.02));
      float sol=smoothstep(1.,.1,ell(s-vec2(395.,325.),0.,vec2(74.,52.))),our=smoothstep(.05,.2,c.r-c.b);c+=vec3(1.,.75,.3)*sol*our*(.16+.2*(.5+.5*S(2.,0.)))+vec3(1.,.7,.25)*sol*.05*(.5+.5*S(2.,0.));
      float lum=dot(c,vec3(.3,.59,.11)),fx=fract(u*2.+.5)*2000.-500.;c+=vec3(.75,.9,1.)*r.g*smoothstep(.2,.55,lum)*exp(-pow((s.x+s.y*.5-fx)/55.,2.))*.4;
      c=mix(c,vec3(.85,.92,.97),vapor(p-cam*.6,vec2(432.,176.),vec2(26.,-30.),3.)*.32);
      c=mix(c,vec3(.93,.97,1.),fd*neve(p-cam*.4,.03,vec2(1.,-5.),2.,.1)*.6+(neve(p-cam*1.3,.019,vec2(1.,-4.),5.,.1)*.85+neve(p-cam*1.9,.0098,vec2(1.,-3.),9.,.08)*.5)*smoothstep(.9,1.6,ell(p-vec2(432.,140.),0.,vec2(55.,60.))));
      c=mix(c,vec3(.72,.82,.88),smoothstep(840.,1140.,p.y)*smoothstep(.46,.9,nevoa((p-cam*1.6)*vec2(.0045,.011),vec2(5.,0.)))*.42);` }),
  f('kanzai', { classe: 'Samurai', nome: 'Kanzai Seiji, Capitão Geral de Tavérion', olhos: [345, 82, 66, 34], foco: [430, 10], pos: '50% 0%', fluxo: 0,
    D: `d+=a.r*vec2(3.6*S(2.,-b.y*.03)+1.4*S(5.,-b.y*.05),0.);
      d+=a.g*(.55+.45*raj)*vec2(8.*S(2.,-b.y*.011+b.x*.005)+2.6*S(5.,-b.y*.022+b.x*.01),1.6*S(2.,b.x*.02));
      d+=a.b*mix(vec2(2.8*S(2.,b.x*.018)+1.5*S(5.,b.x*.05+b.y*.05),1.8*S(3.,b.x*.03)+1.*S(7.,b.y*.06)),vec2(6.5*S(2.,-b.y*.009-.5)+1.6*S(5.,-b.y*.02),0.),smoothstep(330.,420.,b.y));`,
    L: `float mancha=nevoa(p*vec2(.0046,.0056),vec2(1.1,.6));c*=1.+vec3(.3,.23,.12)*(mancha-.5)*(1.-.55*ch);
      float fx=smoothstep(1.,0.,abs(p.x-60.-p.y*.5)/(120.+p.y*.22))*smoothstep(1000.,60.,p.y);c+=vec3(1.,.86,.6)*fx*(.07+.025*S(2.,p.x*.03));
      c+=vec3(1.,.9,.65)*neve(p-cam*1.2,.018,vec2(1.,1.),4.,.045)*(.25+.7*fx);
      vec4 f1=folha(p-cam*1.4,.0072,vec2(3.,-3.),4.),f2=folha(p-cam*.6,.0118,vec2(3.,-4.),9.);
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
return { lista, um, pref, escolhe };
})();
