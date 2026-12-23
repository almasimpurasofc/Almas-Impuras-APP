/* Personagens do livro na abertura (0.24.0): um por classe, os do capítulo de Classes. Só entram aqui personagens do livro, nunca o do jogador.
   Arquivos (ferramentas/herois/): heroi/<id>.webp arte parada, -f fundo sem o personagem, -c peças recortadas (lugares em herois-atlas.js), -p pálpebras, -t miniatura.
   esq(E, M) monta os ossos em coordenadas da arte 864×1152; pecas diz a que ossos cada peça obedece; F/G mexem só no fundo; L = luz e clima. Funções em vivo.js. */
window.Herois = (() => {
const f = (id, p) => ({ id, img: `heroi/${id}.webp`, fundo: `heroi/${id}-f.webp`, folha: `heroi/${id}-c.webp`, palpebra: p.olhos ? `heroi/${id}-p.webp` : '', largura: 600, ...p });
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
      E.corda('ha', 'cabeca', [[498, 292], [506, 340], [522, 390], [525, 445]], { a: 6.5, s: 2, v: 1.9, l: -2 }); E.corda('hb', 'cabeca', [[374, 298], [374, 340], [382, 385]], { a: 4, s: 4, v: 1.7 }); E.corda('mecha', 'tronco', [[378, 415], [368, 500], [350, 600], [345, 690]], { a: 6, s: 1, v: 1.6 });
      E.corda('capa', 'tronco', [[555, 395], [605, 470], [585, 540], [560, 640]], { a: 3, s: 4 });
      E.corda('ce', '', [[90, -20], [100, 170], [80, 340], [40, 520]], { a: 1.6, v: 1.1, s: 1 }); E.corda('cx', '', [[240, -20], [245, 130], [190, 280], [110, 440]], { a: 1.8, v: 1.1, s: 1.6 });
      E.corda('cda', '', [[620, -20], [650, 170], [720, 340], [815, 480]], { a: .8, v: 1, s: 3 }); E.corda('cdb', '', [[800, -20], [810, 240], [820, 480]], { a: .5, v: 1, s: 3.5 }); E.corda('cdc', '', [[822, 485], [812, 700], [810, 920]], { a: 1.9, v: 1.2, s: 4 });
      const p = { v: 1.5, o: .5, d: 0, l: .8 }; E.corda('pa', '', [[40, 1040], [55, 800], [30, 560], [20, 385]], { a: 1.5, s: 0, ...p }); E.corda('pb', 'pa0', [[55, 800], [110, 630], [230, 525], [345, 530]], { a: 2, s: 1, ...p }); E.corda('pc', 'pa0', [[55, 800], [180, 690], [300, 680], [395, 742]], { a: 2, s: 2, ...p }); E.corda('pd', 'pa0', [[55, 850], [160, 800], [265, 865]], { a: 2.2, s: 3, ...p }); E.corda('pe', 'pa1', [[50, 700], [130, 560], [245, 450]], { a: 2, s: 4, ...p }); E.corda('pf', 'pa0', [[45, 900], [100, 890], [160, 965]], { a: 2, s: 5, ...p });
    },
    pecas: { cortE: { o: ['ce*', 'cx*'], prof: -.4 }, cortD: { o: ['cda*', 'cdb*', 'cdc*'], prof: -.4 }, capa: { o: ['tronco', 'capa*'] }, corpo: { o: ['trono', 'tronco', 'ombroE', 'ombroD'], brilho: .1, pesc: [35, 12, 40] }, perna: { o: ['perna', 'pe'] }, mecha: { o: ['mecha*'] }, cabelo: { o: ['ha*', 'hb*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([432, 315], [70, 90], 2, 3, 5) }, maoR: { o: ['maoR', 'ombroE'], brilho: .3 }, mao: { o: ['mao'] }, planta: { o: ['pa*', 'pb*', 'pc*', 'pd*', 'pe*', 'pf*'], prof: .9 } },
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
      E.corda('tr', 'cabeca', [[495, 505], [545, 495], [556, 440], [535, 400], [500, 385]], { a: 13, s: 1, l: 5, v: 3.4, o: .9, d: 2 }); E.corda('coc', 'cabeca', [[402, 444], [394, 422], [408, 400]], { a: 16, s: 2, v: 3.2, l: 4 });
      const fr = { v: 3.3, o: .8, d: 1.8, l: 4 }; E.corda('fa', 'cabeca', [[398, 454], [388, 478], [379, 500]], { a: 10, s: 0, ...fr }); E.corda('fb', 'cabeca', [[406, 456], [404, 488], [398, 520]], { a: 7, s: .6, ...fr }); E.corda('fc', 'cabeca', [[430, 454], [436, 478], [440, 504]], { a: 7, s: 1.2, ...fr }); E.corda('fd', 'cabeca', [[452, 458], [460, 484], [470, 513]], { a: 8, s: 1.8, ...fr });
    },
    pecas: { capa: { o: ['ca*', 'cb*', 'cc*', 'cd*'], e: 1.6 }, saia: { o: ['sa*', 'sb*', 'sc*'] }, corpo: { o: ['peE', 'peD', 'quadril', 'coxa', 'coxaD', 'tronco', 'bracoD*'] }, aba: { o: ['aa*', 'ab*'] }, gola: { o: ['tronco'], pesc: [0, 45, 34] }, tranca: { o: ['tr*'] }, cabeca: { o: ['cabeca', 'coc*'], vira: vira([430, 485], [55, 65], 5, 1.5) }, franja: { o: ['fa*', 'fb*', 'fc*', 'fd*'], solta: 1, vira: vira([430, 485], [55, 65], 5, 1.5) } },
    L: `float chao=smoothstep(800.,1060.,p.y),po1=nevoa((p-cam*1.5)*vec2(.0045,.011),vec2(9.,0.)),po2=nevoa((p-cam*.5)*vec2(.006,.016)+7.,vec2(6.,.5));
      c=mix(c,vec3(.95,.86,.76),chao*(1.-.6*ch)*smoothstep(.5,.85,po2)*.55*(.5+.5*raj));c=mix(c,vec3(.97,.89,.8),smoothstep(840.,1130.,p.y)*smoothstep(.48,.86,po1)*.5*(.45+.55*raj));
      float gr=neve((p-cam*1.7)*vec2(.4,1.),.03,vec2(16.,-2.),3.,.12)+.8*neve((p-cam)*vec2(.45,1.),.05,vec2(20.,-3.),8.,.12);c=mix(c,vec3(.72,.55,.42),gr*.5*smoothstep(300.,900.,p.y));` }),
  f('frilah', { solto: 1.35, classe: 'Berserker', nome: 'Frilah Ludiood', olhos: [347, 241, 88, 48], foco: [425, 130], pos: '49% 12%', chao: 1000,
    esq(E, M) {
      E.osso('peE', '', [230, 900], [180, 1090]); E.osso('peD', '', [555, 880], [580, 1110]); E.osso('quadril', '', [420, 760], [430, 620], t => ({ r: .5 * M.ruido(t * .3, 1), y: -.8 * M.sen(t * 1.5) })); E.osso('coxaE', 'quadril', [340, 690], [250, 800]); E.osso('coxaD', 'quadril', [500, 640], [530, 770]);
      E.osso('tronco', 'quadril', [425, 590], [400, 350], peito(M, 3, .9, 1.4)); E.osso('ombroD', 'tronco', [500, 360], [575, 420]); E.osso('cabeca', 'tronco', [405, 340], [395, 180], cabeca(M, 4, 3.2, 3.8));
      E.osso('bracoE', 'tronco', [318, 520], [195, 545], t => ({ r: 3 * M.pose(t, 3.2, 6, .6) + .6 * M.sen(t * 1.5), sx: 1 + .02 * M.pulso(t, 5, 1, 3) })); E.osso('martelo', 'tronco', [575, 420], [660, 520], t => ({ r: 1.6 * M.pose(t, 4.6, 9, .9) + .6 * M.sen(t * 1.5) })); E.osso('cabo', 'martelo', [660, 520], [715, 700]);
      const v = { v: 2, o: .7, d: .5 }; E.corda('pa', 'tronco', [[330, 400], [190, 470], [90, 580], [45, 665]], { a: 2.6, s: 0, ...v }); E.corda('pb', 'tronco', [[380, 560], [220, 720], [120, 850], [130, 920]], { a: 2.6, s: 1, ...v }); E.corda('pc', 'tronco', [[420, 600], [400, 780], [410, 920], [420, 1045]], { a: 2.6, s: 2, ...v }); E.corda('pd', 'tronco', [[500, 560], [650, 720], [740, 860], [700, 960]], { a: 2.6, s: 3, ...v }); E.corda('pe', 'tronco', [[500, 400], [690, 380], [800, 530], [830, 670]], { a: 2.4, s: 4, ...v }); E.corda('pf', 'tronco', [[480, 380], [560, 260], [640, 230]], { a: 1.8, s: 5, ...v });
      E.corda('lt', 'cabeca', [[344, 247], [346, 290], [338, 332]], { a: 5.5, s: 0, v: 2 }); E.corda('ta', 'lt1', [[328, 335], [275, 335], [230, 347], [188, 362]], { a: 9, s: 1, v: 2.3 }); E.corda('tb', 'cabeca', [[474, 314], [450, 326], [430, 306], [410, 288]], { a: 6, s: 2, v: 2.1 });
    },
    pecas: { pele: { o: ['pa*', 'pb*', 'pc*', 'pd*', 'pe*', 'pf*', 'tronco'], e: 1.6 }, corpo: { o: ['peE', 'peD', 'quadril', 'coxaE', 'coxaD', 'tronco', 'ombroD'], pesc: [28, 18, 42] }, bracoE: { o: ['bracoE'] }, martelo: { o: ['martelo', 'cabo'] }, trancaE: { o: ['ta*'] }, cabelo: { o: ['lt*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([390, 265], [75, 90], 4, 3.5, 3.8) }, franja: { o: ['tb*'], solta: 1, vira: vira([390, 265], [75, 90], 4, 3.5, 3.8) } },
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
      E.osso('cabeca', 'tronco', [428, 292], [420, 140], cabeca(M, 3, 3.4)); E.corda('ha', 'cabeca', [[486, 204], [505, 240], [530, 276]], { a: 10, s: 1, v: 2 }); E.corda('hb', 'cabeca', [[350, 228], [346, 258], [342, 302]], { a: 9.5, s: 2, v: 2 }); E.corda('hc', 'cabeca', [[388, 216], [386, 280], [394, 340], [402, 418]], { a: 6, s: 3, v: 1.9 }); E.corda('fa', 'cabeca', [[404, 150], [388, 178], [396, 204], [411, 214]], { a: 5, s: 2.5, v: 2 });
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
    pecas: { capa: { o: ['capa*'] }, aguia: { o: ['aPes', 'aguia', 'aguiaC', 'aguiaR', 'crista*'] }, corpo: { o: ['perna1', 'perna2', 'perna3', 'maoE', 'quadril', 'tronco', 'ombro'], pesc: [45, 10, 40] }, braco: { o: ['braco', 'cotovelo'] }, cabelo: { o: ['ha*', 'hb*', 'hc*'], solta: 1 }, cabeca: { o: ['cabeca'], olho: 1, vira: vira([428, 215], [80, 95], 3, 3) }, franja: { o: ['fa*'], solta: 1, vira: vira([428, 215], [80, 95], 3, 3) }, morcego: { o: ['morcego', 'mCab', 'mOr1', 'mOr2', 'mAsa'] }, coelho: { o: ['coelho', 'cCab', 'cOr1', 'cOr2'] }, mariposa: { o: ['mariposa'] }, galho: { o: ['galho*', 'gf1*', 'gf2*', 'gf3*'], prof: .9 } },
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
return { lista, um, pref, escolhe };
})();
