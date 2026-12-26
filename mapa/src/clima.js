/* Mapa próprio · clima da cena (pedido do dono, 2026-12-26): neblina no chão e o que cai do céu, no mapa inteiro, igual para todos da sala.
   Cena: cena.clima {n:'nevoa'|'tempo'|'', nf 0..1, p:'chuva'|'raios'|'neve'|'cinzas'|'folhas'|'vagas'|'', pf 0..1, v 0..1 (vento), d graus (para onde vai)}. É só visual: não muda visão nem regra.
   Ordem: a neblina fica por baixo dos tokens; por cima deles passam só véus finos e o que cai. Tudo antes da luz, para a escuridão também cobrir o clima.
   Só cai dentro das imagens de mapa (estêncil); sem mapa, na tela toda. A neblina é feita com um quarto da resolução e as partículas são contas da placa de vídeo.
   Parado, redesenha no máximo 30 vezes por segundo (pedeAnim), nunca por V.anima. Cada aparelho pode desligar ('mapa:clima'). */
const NEBLINAS = { nevoa: ['Neblina', 'Nuvens baixas que o vento leva'], tempo: ['Neblina do tempo', 'Vai, hesita e volta, com ecos que se abrem'] };
const CAEM = { chuva: 'Chuva', raios: 'Tempestade', neve: 'Neve', cinzas: 'Cinzas', folhas: 'Folhas', vagas: 'Vaga-lumes' }, TIPO_CAI = { chuva: 0, raios: 0, neve: 1, cinzas: 2, folhas: 3, vagas: 4 }, QTD_CAI = { chuva: 900, raios: 1300, neve: 760, cinzas: 620, folhas: 150, vagas: 130 };
let climaOn = guardado('mapa:clima', true); const CL = { n: '', p: '', nk: 0, pk: 0, t0: 0, a: [0, 0], b: [0, 0], c: [0, 0], fase: 0, px: [0, 0], de: null, fbo: null, cena: '' };
const fracao = (v, d) => Number.isFinite(v) ? lim(v, 0, 1) : d;
/* o que vem da rede ou de um arquivo só vale se for conhecido */
const climaCena = () => { const c = E.cena.clima || {}; return { n: Object.hasOwn(NEBLINAS, c.n || '') ? c.n : '', p: Object.hasOwn(CAEM, c.p || '') ? c.p : '', nf: fracao(c.nf, .55), pf: fracao(c.pf, .5), v: fracao(c.v, .3), d: Number.isFinite(c.d) ? c.d : 20 }; };

function montaClima() {
  CL.fbo = null;
  // r = neblina do chão, g = véu de cima, b = tom do eco. Ruído que se repete a cada 256, para o vento correr horas sem emenda
  P.neb = prog(VS, `precision highp int;in vec2 v;out vec4 f;uniform vec4 z;uniform vec2 a1,b1,c1;uniform float te,fa,de;
    float h(vec2 p){p=mod(p,256.);uvec2 q=uvec2(p);uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n>>8)/16777215.;}
    float r(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*u*(u*(u*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y);}
    float n(vec2 p){return r(p)*.52+r(p*2.+37.)*.27+r(p*4.+11.)*.14+r(p*8.+71.)*.07;}
    void main(){vec2 p=z.xy+(v+.5)*z.zw;float eco=0.;
      if(te>.5){vec2 c=floor(p/9.),q=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=c+vec2(x,y),o=(k+.25+.5*vec2(h(k+200.),h(k.yx+90.)))*9.,d=p-o;float l=length(d),g=exp(-l*l*.055),ph=h(k+31.)*6.2832,s=sin(fa*.8+ph);
          q+=vec2(-d.y,d.x)*g*s*.55;float R=mod(fa*.55+ph*2.,7.);float an=atan(d.y,d.x),bo=smoothstep(.42,0.,abs(l-R+.18*sin(an*3.+ph)))+.55*smoothstep(.26,0.,abs(l-R*.72-.15*sin(an*2.-ph)));bo+=.5*smoothstep(.30,0.,abs(l-R-.42))*smoothstep(.93,.99,cos(an*12.));eco+=bo*smoothstep(7.,3.2,R)*smoothstep(0.,1.2,R)*step(.42,h(k+5.));}p+=q;}
      vec2 w=vec2(n(p*.16+c1),n(p*.16+c1.yx+51.))-.5;float A=n(p*.20+a1+w*1.6),B=n(p*.34+b1-w*1.1);float C=n(p*vec2(.62,.80)+a1*1.6-w*3.2),ab=.20*de;float ch=smoothstep(.43-ab,.80-ab,A*.60+B*.24+C*.16)*(.80+.40*C),ve=smoothstep(.50,.80,n(p*.13+b1*.7+w*.8+19.)*.7+B*.3);
      f=vec4(ch,ve,min(eco,1.)*(.45+.55*ch),1.);}`, 'm o z a1 b1 c1 te fa de');
  P.nebv = prog(VS, `in vec2 v;out vec4 f;uniform sampler2D t;uniform vec3 c,e;uniform vec2 k;void main(){vec3 q=texture(t,v+.5).rgb;float a=(k.y>.5?q.g*.42:q.r*.80+.06)*k.x;vec3 co=mix(c*.80,c,q.r);float s=k.y>.5?0.:q.b*.50*k.x;f=vec4(co*a*(1.-s)+e*s,a+s*(1.-a));}`, 'm o t c e k');
  // partículas: o número de cada uma decide lugar, tamanho e ritmo; nada passa pelo processador
  const VC = `in vec2 a;out vec2 v;out vec4 q;uniform vec2 vp,o,ve;uniform float te,ti,es,poca;
    vec4 h(float n){vec4 p=fract(vec4(n)*vec4(.1031,.1030,.0973,.1099)+.071);p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
    void main(){float n=float(gl_InstanceID)+1.;vec4 r=h(n),s=h(n+977.);float pf=mix(.62,1.25,r.z),m=70.;vec2 B=vp+2.*m,vl,d=vec2(0),t=vec2(4);float g=0.;q=vec4(r.w,1.,s.x,s.y);
      if(poca>.5){float vi=fract(te*(1.1+s.x*.7)+r.w),ci=floor(te*(1.1+s.x*.7)+r.w);vec4 u=h(n*3.+mod(ci,911.));vec2 p=mod(u.xy*B+o,B)-m;float R=mix(2.,13.,sqrt(vi))*es*(.7+.5*u.z);t=vec2(R*2.,R*2.);q=vec4(vi,(1.-vi)*(1.-vi),R,0.);v=a*2.;vec2 e=p+a*t;gl_Position=vec4(e.x/vp.x*2.-1.,1.-e.y/vp.y*2.,0.,1.);return;}
      if(ti<.5){vl=ve*(1150.+650.*r.z);t=vec2(1.7+1.5*r.z,40.+46.*r.z)*es;g=atan(-vl.x,vl.y);q.y=.35+.65*r.z;}
      else if(ti<1.5){vl=ve*(46.+60.*r.z);d=vec2(sin(te*(.5+s.x*.7)+r.w*6.3),cos(te*(.4+s.y*.5)+s.x*6.3)*.5)*16.;t=vec2((4.+10.*r.z*r.z)*es);q.y=.6+.4*r.z;}
      else if(ti<2.5){vl=ve*(26.+44.*r.z);d=vec2(sin(te*(.45+s.x*.6)+r.w*6.3)*24.,cos(te*(.37+s.y*.5)+s.x*6.3)*13.);bool b=s.y>.86;t=vec2(b?3.4+3.*r.z:(5.+8.*r.z)*(.55+.45*abs(sin(te*(1.+s.x)+r.w*9.))),b?3.4+3.*r.z:5.+7.*r.z)*es*(b?3.:1.);g=te*(s.x-.5)*2.+r.w*6.3;q.y=b?-(.6+.4*sin(te*(3.+4.*s.x)+r.w*20.)):.62+.36*r.z;}
      else if(ti<3.5){vl=ve*(58.+72.*r.z);float f=te*(.8+s.x*.9)+r.w*6.3;d=vec2(sin(f)*34.,cos(f*.7)*18.);float c=cos(f*1.35+s.y*6.);t=vec2(18.+15.*r.z)*vec2(1.,.28+.72*abs(c))*es;g=sin(f)*.9+te*(s.y-.5)*1.4+r.w*6.3;q.y=.80+.2*c;}
      else{vl=ve*9.;float f=te*.24+r.w*50.;d=vec2(sin(f*(1.+s.x))+.5*sin(f*2.7+s.y*9.),cos(f*(1.2+s.y))+.5*cos(f*2.1+s.x*9.))*46.;t=vec2(26.+22.*r.z)*es;float p=sin(te*(.8+1.1*s.x)+r.w*40.);q.y=smoothstep(-.1,.9,p);}
      vec2 p=mod(r.xy*B+vl*te+o*pf,B)-m+d;float c=cos(g),i=sin(g);vec2 e=a*t;e=p+vec2(e.x*c-e.y*i,e.x*i+e.y*c);v=a*2.;gl_Position=vec4(e.x/vp.x*2.-1.,1.-e.y/vp.y*2.,0.,1.);}`;
  P.cai = prog(VC, `in vec2 v;in vec4 q;out vec4 f;uniform float ti,poca,k;
    void main(){float l=length(v),a;vec3 c;float so=0.;
      if(poca>.5){float w=1.6/max(q.z,2.);a=smoothstep(w*2.,0.,abs(l-1.+w*2.))*q.y*.8;c=vec3(.84,.92,1.);}
      else if(ti<.5){a=(1.-v.x*v.x)*smoothstep(-1.,.7,v.y)*smoothstep(1.,.86,v.y)*q.y*.74;c=vec3(.74,.84,.97);}
      else if(ti<1.5){a=smoothstep(1.,.25,l)*q.y*.92;c=vec3(.96,.98,1.);}
      else if(ti<2.5){if(q.y<0.){float n=-q.y;a=(smoothstep(1.,0.,l)*smoothstep(1.,0.,l)*.55+smoothstep(.42,.2,l))*n;c=mix(vec3(1.,.34,.08),vec3(1.,.80,.42),smoothstep(.5,.1,l));so=1.;}else{float n=atan(v.y,v.x),b=l*(1.+.35*abs(v.x*.6+v.y))+.13*sin(n*2.+q.x*20.)+.10*sin(n*5.+q.z*30.)+.06*sin(n*9.+q.x*50.);a=smoothstep(1.,.6,b)*q.y;c=mix(vec3(.20,.18,.18),vec3(.78,.75,.73),q.z);}}
      else if(ti<3.5){float w=.46*(1.-v.x*v.x)*(1.+.25*v.x),d=abs(v.y)-w;a=smoothstep(.07,-.05,d);vec3 A=q.x<.34?vec3(.62,.16,.10):q.x<.67?vec3(.78,.42,.13):vec3(.52,.36,.18);float ne=smoothstep(.07,.0,abs(v.y))*.30+smoothstep(.06,0.,abs(fract((v.x+abs(v.y)*.8)*3.)-.5)-.02)*.10;c=A*(.72+.42*q.y-ne+.12*v.y);if(v.x<-.80&&abs(v.y)<.05)a=max(a,.9);}
      else{float g=smoothstep(1.,0.,l);a=(g*g*g*.55+smoothstep(.20,.08,l))*q.y;c=mix(vec3(.62,.95,.30),vec3(1.,1.,.72),smoothstep(.25,.05,l));so=1.;}
      a*=k;f=vec4(c*a,a*(1.-so));}`, 'vp o ve te ti es poca k');
}

/* anda o vento e as trocas. Devolve o que há para desenhar agora (ou null) */
function andaClima(agora) {
  const q = climaCena(), on = climaOn, n = on ? q.n : '', p = on ? q.p : '', para = calmo(); if (CL.cena !== E.cena.id) { CL.cena = E.cena.id; CL.nk = CL.pk = 0; CL.de = null; }
  let dt = CL.t0 ? lim((agora - CL.t0) / 1000, 0, .1) : 0; CL.t0 = agora; const vai = (k, igual, alvo) => para ? igual ? alvo : 0 : igual ? k < alvo ? Math.min(alvo, k + dt * .8) : Math.max(alvo, k - dt * .8) : Math.max(0, k - dt * 1.4);
  // some a de antes, depois aparece a nova
  CL.nk = vai(CL.nk, CL.n === n, n ? .25 + .75 * q.nf : 0); if (CL.n !== n && CL.nk <= 0) { CL.n = n; if (para && n) CL.nk = .25 + .75 * q.nf; } CL.pk = vai(CL.pk, CL.p === p, p ? 1 : 0); if (CL.p !== p && CL.pk <= 0) { CL.p = p; if (para && p) CL.pk = 1; }
  const mexe = !!(CL.n || CL.p || n || p); if (!mexe) { CL.t0 = 0; return null; } if (!para) pedeAnim(); if (para) dt = 0;
  const g = q.d * Math.PI / 180, x = Math.cos(g), y = Math.sin(g), f = .012 + .11 * q.v * q.v + .03 * q.v; CL.fase += dt; let a = dt;
  if (CL.n === 'tempo') a = dt * (.35 + 1.5 * Math.cos(CL.fase * .42) + .5 * Math.cos(CL.fase * 1.13)); // o tempo vai, para e volta
  const soma = (k, m, mx, my) => { k[0] = (k[0] - (x * f + mx) * m * a) % 256; k[1] = (k[1] - (y * f + my) * m * a) % 256; }; soma(CL.a, 1, .004, .002); soma(CL.b, 1.9, -.006, .005); soma(CL.c, .6, .005, -.008);
  // partículas seguem o mapa quando a câmera anda; o zoom não as arrasta
  const c = cam(); if (CL.de) { CL.px[0] -= (c.x - CL.de[0]) * c.z; CL.px[1] -= (c.y - CL.de[1]) * c.z; for (const i of [0, 1]) if (Math.abs(CL.px[i]) > 1e6) CL.px[i] = 0; } CL.de = [c.x, c.y];
  return { q, x, y, k: CL.nk, pk: CL.pk };
}
/* só dentro das imagens de mapa à vista; o segundo bit do estêncil é do clima, o primeiro é da névoa */
function recortaClima(M) {
  if (!M.length) return; gl.enable(gl.STENCIL_TEST); gl.colorMask(false, false, false, false); gl.stencilMask(2); gl.stencilFunc(gl.ALWAYS, 2, 2); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); usa(P.cor); gl.uniform4f(P.cor.c, 0, 0, 0, 1); gl.bindVertexArray(quad);
  for (const i of M) { matriz(P.cor, i.x, i.y, i.r, i.w * i.s, i.h * i.s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.colorMask(true, true, true, true); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
}
const dentroDoMapa = M => { if (M.length) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 2, 2); } }, foraDoMapa = () => { gl.disable(gl.STENCIL_TEST); gl.stencilMask(255); }, limpaRecorte = () => { gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); }; // o desenho da extensão e a névoa contam com o estêncil em zero
const mapasDoClima = () => ordenados().filter(i => i.camada === 'mapa' && i.t === 'img' && (i.vis || E.papel === 'mestre')).map(vivo);
function telaCheia(p) { gl.uniform4f(p.m, 2, 0, 0, 2); gl.uniform2f(p.o, 0, 0); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
/* a neblina do quadro, pequena, numa textura */
function fazNeblina(x0, y0, x1, y1, k) {
  const w = Math.max(8, Math.round(V.w / 4)), h = Math.max(8, Math.round(V.h / 4)); if (!CL.fbo || CL.fbo.w !== w || CL.fbo.h !== h) { jogaFora(CL.fbo); CL.fbo = alvo(w, h); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, CL.fbo.f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); usa(P.neb); const u = P.neb; gl.uniform4f(u.z, x0 / G, y1 / G, (x1 - x0) / G, (y0 - y1) / G); gl.uniform2f(u.a1, ...CL.a); gl.uniform2f(u.b1, ...CL.b); gl.uniform2f(u.c1, ...CL.c); gl.uniform1f(u.te, CL.n === 'tempo' ? 1 : 0); gl.uniform1f(u.de, k); gl.uniform1f(u.fa, CL.fase % 5026.548); telaCheia(u); gl.enable(gl.BLEND); naTelaDeNovo();
}
function passaNeblina(k, cima) { usa(P.nebv); const u = P.nebv, t = CL.n === 'tempo'; gl.bindTexture(gl.TEXTURE_2D, CL.fbo.t); gl.uniform1i(u.t, 0); gl.uniform3f(u.c, ...(t ? [.70, .66, .82] : [.83, .86, .90])); gl.uniform3f(u.e, .86, .80, 1); gl.uniform2f(u.k, k, cima ? 1 : 0); telaCheia(u); }
function passaCai(d, agora, poca) {
  const u = P.cai, q = d.q, ti = TIPO_CAI[CL.p], area = lim(V.w * V.h / 9e5, .35, 2), n = Math.round(QTD_CAI[CL.p] * area * (.12 + .88 * q.pf) * (poca ? .3 : 1)), chuva = ti === 0, tempo = calmo() ? 40 : agora / 1000 % 3600;
  // a chuva sempre desce na tela, mais deitada com o vento; o resto vai para onde o vento leva
  let x = d.x * q.v, y = d.y * q.v; if (chuva) { x *= CL.p === 'raios' ? 1 : .8; y = 1; const l = Math.hypot(x, y); x /= l; y /= l; } else { const cai = ti === 4 ? 0 : .55; x *= 2.4; y = y * 2.4 + cai; }
  usa(u); gl.uniform2f(u.vp, V.w, V.h); gl.uniform2f(u.o, ...CL.px); gl.uniform2f(u.ve, x, y); gl.uniform1f(u.te, tempo); gl.uniform1f(u.ti, ti); gl.uniform1f(u.es, lim(cam().z ** .35, .6, 1.5)); gl.uniform1f(u.poca, poca ? 1 : 0); gl.uniform1f(u.k, d.pk * (chuva ? .75 + .25 * q.pf : 1)); gl.bindVertexArray(quad); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
}
/* clarão da tempestade: raro, suave e na mesma hora para todos */
function clarao() { if (CL.p !== 'raios' || calmo()) return 0; const t = Date.now() / 1000, j = Math.floor(t / 11), h = v => { const s = Math.sin(v * 127.1) * 43758.5453; return s - Math.floor(s); }, d = t - j * 11 - 1.5 - h(j) * 7; return h(j + .5) > .7 || d < 0 || d > 1.6 ? 0 : Math.min(1, d / .12) * Math.exp(-d * 3.2) * .26 * CL.pk; }
function climaBaixo(d, M, x0, y0, x1, y1, agora) { const chuva = TIPO_CAI[CL.p] === 0 && d.pk > 0; if (!(d.k > 0) && !chuva) return; if (d.k > 0) fazNeblina(x0, y0, x1, y1, d.k); recortaClima(M); dentroDoMapa(M); if (chuva) { usa(P.cor); gl.uniform4f(P.cor.c, .05, .08, .15, d.pk * (.08 + .16 * d.q.pf) * (CL.p === 'raios' ? 1.7 : 1)); telaCheia(P.cor); passaCai(d, agora, true); } if (d.k > 0) passaNeblina(d.k, false); foraDoMapa(); limpaRecorte(); }
function climaCima(d, M, agora) { recortaClima(M); dentroDoMapa(M); if (d.k > 0) passaNeblina(d.k, true); if (CL.p && d.pk > 0) passaCai(d, agora, false); foraDoMapa(); const c = clarao(); if (c > .003) { if (M.length) dentroDoMapa(M); usa(P.cor); gl.uniform4f(P.cor.c, .86, .90, 1, c); telaCheia(P.cor); foraDoMapa(); } limpaRecorte(); }

/* ---------- janelinha do mestre ---------- */
function mudaClima(n) { const c = { ...climaCena(), ...n }; if (c.n || c.p) E.cena.clima = c; else delete E.cena.clima; mudou(); }
const nomeClima = () => { const c = climaCena(); return [c.n && NEBLINAS[c.n][0], c.p && CAEM[c.p]].filter(Boolean).join(' e '); };
function climaPop(de) {
  const c = climaCena(), chips = (k, l) => `<div class="clima">${[['', 'Nada'], ...l].map(([v, n]) => `<button type="button" data-cl="${k}" data-v="${v}" class="${c[k] === v ? 'on' : ''}" aria-pressed="${c[k] === v}">${v ? ic('cl-' + v) : ''}<span>${n}</span></button>`).join('')}</div>`, faixa = (k, n, v, min = 0, max = 1, p = .05) => `<label>${n}<input type="range" min="${min}" max="${max}" step="${p}" value="${v}" data-clr="${k}" aria-label="${n}"></label>`;
  popup(de, `<h3>Neblina</h3>${chips('n', Object.entries(NEBLINAS).map(([k, v]) => [k, v[0]]))}${c.n ? `<p class="nota">${NEBLINAS[c.n][1]}</p>` + faixa('nf', 'Densidade', c.nf) : ''}<h3>Caindo</h3>${chips('p', Object.entries(CAEM))}${c.p ? faixa('pf', 'Quantidade', c.pf) : ''}${c.n || c.p ? '<h3>Vento</h3>' + faixa('v', 'Força', c.v) + `<label>Direção<span class="junto vento"><i style="rotate:${c.d}deg">${ic('vai')}</i><input type="range" min="0" max="360" step="5" value="${(c.d % 360 + 360) % 360}" data-clr="d" aria-label="Direção do vento"></span></label>` : ''}<p class="nota">Vale para esta cena, e todos na sala veem igual. É só visual: não muda a visão nem as regras.</p>${climaOn ? '' : '<button class="op" data-clmeu><span><b>O clima está desligado neste aparelho</b><small>Toque para ligar</small></span></button>'}`, 'Clima da cena');
}
const refazClima = () => { const d = [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === $('#popup').dataset.ch && !b.closest('#popup')) || popDe; popDe = null; climaPop(d); };
function ligaClima(sim) { climaOn = sim; guardar('mapa:clima', sim); suja(); }
$('#popup').addEventListener('click', e => { const b = e.target.closest('[data-cl]'); if (b) { mudaClima({ [b.dataset.cl]: b.dataset.v }); refazClima(); } else if (e.target.closest('[data-clmeu]')) { ligaClima(true); refazClima(); } });
$('#popup').addEventListener('input', e => { const k = e.target.dataset.clr; if (!k) return; mudaClima({ [k]: +e.target.value }); if (k === 'd') e.target.previousElementSibling.style.rotate = e.target.value + 'deg'; });
