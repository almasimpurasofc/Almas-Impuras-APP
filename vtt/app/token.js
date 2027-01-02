/* gerado por mapa/build.py a partir de src/token.js do aplicativo */
function fazToken(S) {
'use strict'; const VER = null, $ = q => document.querySelector(q), esc = t => String(t ?? ''), save = () => {}, modal = save, tt = save, salvarArquivo = save, nomeDe = x => (x.f && x.f.nome) || 'Personagem', window = {}; let rfoto = save;
/* Criador de token (0.2.15): PNG redondo com fundo transparente, pronto para o Owlbear Rodeo (arrastar o arquivo para a cena).
   Retrato = foto da ficha ou outra imagem (arrastar move, pinça/roda/controle dão zoom). Molduras desenhadas por código (canvas), nítidas
   em qualquer tamanho: uma por elemento (chamas, ondas, pedras, ventos, raios, sol, espinhos, estrelas), uma por raça (metais e
   enfeites próprios) e clássicas; selo opcional com o ícone da classe e faixa opcional com o nome. Exporta 512 ou 1024 px. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  /* ---------- paletas e enfeites ---------- */
  const EL = {
    Fogo: { m: ['#ffcf6b', '#e0601a', '#7a1a06', '#2a0802'], enf: 'chamas', luz: '#ff8a2a' },
    'Água': { m: ['#d8f0ff', '#4aa0e0', '#103a7a', '#04122a'], enf: 'ondas', luz: '#5ab8ff' },
    Terra: { m: ['#e8d8a8', '#8a7040', '#3a2a12', '#140c04'], enf: 'pedras', luz: '#c8a860' , gema: '#e09a2a' },
    Ar: { m: ['#f0ffff', '#8ad8d8', '#2a6a70', '#0a2226'], enf: 'ventos', luz: '#aef0f0' },
    Eletricidade: { m: ['#e8e0ff', '#8a6aff', '#2a1a7a', '#0a0626'], enf: 'raios', luz: '#9fd8ff' },
    Luz: { m: ['#fffbe8', '#f0d070', '#a07a20', '#3a2a08'], enf: 'sol', luz: '#fff0a0' },
    Trevas: { m: ['#c8a8ff', '#5a2a9a', '#1a0a3a', '#06020e'], enf: 'espinhos', luz: '#8a4aff' },
    'Criação': { m: ['#ffe0f4', '#c86ae0', '#4a1a6a', '#120620'], enf: 'estrelas', luz: '#ff9ae0' },
    'Sem Mana': { m: ['#f6e3b0', '#c0903e', '#6a4214', '#1e1004'], enf: 'contas', luz: '#f0d08a' , gema: '#2a9a6a' }
  };
  const RACA = {
    'Anão': { m: ['#f0c890', '#b0702a', '#5a3008', '#1e0e02'], enf: 'runas', luz: '#ff9a3a' , gema: '#ff7a1a' , semFiligrana: true },
    'Demônio': { m: ['#8a7a80', '#2a2228', '#0e0a0e', '#000'], enf: 'chifres', luz: '#ff3a1a', brasa: true , semFiligrana: true },
    Elfo: { m: ['#ffffff', '#c8d4e0', '#6a7a8a', '#1e2630'], enf: 'folhas', luz: '#bff5dc' , gema: '#4ae0a0' },
    Halfling: { m: ['#e8c89a', '#9a6a3a', '#4a2a10', '#1a0c04'], enf: 'flores', luz: '#ffd27a' , gema: '#3aa05a' },
    Humano: { m: ['#fff1c4', '#d9a94e', '#7a4f18', '#2a1806'], enf: 'louros', luz: '#f0d08a' , gema: '#c8102e' },
    'Meio-Demônio': { m: ['#e0b060', '#7a4a1a', '#2a1006', '#0a0402'], enf: 'chifres', luz: '#ff6a2a', brasa: true , semFiligrana: true },
    'Meio-Elfo': { m: ['#fff6e0', '#d8c8a0', '#7a6a4a', '#221c12'], enf: 'folhas', luz: '#f0e0a0' , gema: '#3ab8d0' },
    'Meio-Orc': { m: ['#c8ccd0', '#6a6e72', '#2a2c2e', '#0a0b0c'], enf: 'presas', luz: '#c8f0a0' , gema: '#9ae04a' },
    Orc: { m: ['#f0e8d0', '#a89a7a', '#4a4232', '#14120c'], enf: 'presas', luz: '#9ae070', osso: true , gema: '#7ad04a' }
  };
  const CLASSICA = {
    Ouro: { m: ['#fff1c4', '#d9a94e', '#7a4f18', '#2a1806'], enf: 'contas', luz: '#f0d08a' , gema: '#c8102e' },
    Prata: { m: ['#ffffff', '#c0c8d0', '#5a6470', '#141a20'], enf: 'contas', luz: '#e0f0ff' , gema: '#2a5adf' },
    'Carmesim': { m: ['#ffb0a0', '#b01a2a', '#4a0610', '#14020a'], enf: 'contas', luz: '#ff5a6a' , gema: '#ff2a4a' },
    'Ferro rúnico': { m: ['#b8bcc0', '#5a5e62', '#24262a', '#0a0b0c'], enf: 'runas', luz: '#6ad8ff' , semFiligrana: true }
  };
  const ARCANAS = {
    'Eclipse lunar': { m:['#fff4d4','#8766cf','#302060','#110c24'], enf:'eclipse', luz:'#c595ff' },
    'Aurora': { m:['#edffff','#36d6b6','#25558b','#08132c'], enf:'aurora', luz:'#4affcb' },
    'Coroa de gelo': { m:['#ffffff','#9ce7ff','#3275cb','#081f4d'], enf:'gelo', luz:'#89faff' },
    'Chuva de cometas': { m:['#fff7c2','#ff934b','#b83817','#351120'], enf:'cometa', luz:'#ffba42' },
    'Lâminas espectrais': { m:['#fff2c4','#cc9d58','#375181','#0b152f'], enf:'espadas', luz:'#5aeaff' },
    'Pacto de sangue': { m:['#ffd6d1','#c52a4c','#580527','#1f0510'], enf:'sangue', luz:'#ff4968' }
  };
  const CLASSES = ['Assassino', 'Berserker', 'Caçador', 'Discípulo de Gaia', 'Elementar', 'Escudeiro', 'Guerreiro', 'Monge', 'Paladino', 'Samurai'];
  /* ícones das classes (caminhos num quadrado 0–24) */
  const ICONE = {
    Assassino: 'M5 19 15 9l2-5-5 2L2 16zM14 14l5 5M12 16l3 3',
    Berserker: 'M12 3v18M12 5c4 0 7 2 8 6-4 0-7-1-8-3M12 5c-4 0-7 2-8 6 4 0 7-1 8-3',
    'Caçador': 'M5 3c8 3 8 15 0 18M5 3v18M5 12h15M16 9l4 3-4 3',
    'Discípulo de Gaia': 'M12 21V10M12 10C7 10 5 6 5 3c4 0 7 2 7 7zm0 4c4 0 7-3 7-7-4 0-7 2-7 7z',
    Elementar: 'M12 3a9 9 0 1 0 .01 0zM12 3c3 4 3 14 0 18M3 12h18M5 7h14M5 17h14',
    Escudeiro: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 7v10M8 11h8',
    Guerreiro: 'M12 2l2 3v11h-4V5zM7 16h10M12 16v6M10 22h4',
    Monge: 'M7 11V6a1.5 1.5 0 0 1 3 0v4M10 9V4.5a1.5 1.5 0 0 1 3 0V10M13 10V6a1.5 1.5 0 0 1 3 0v5M16 11a1.5 1.5 0 0 1 3 0v3c0 4-3 7-7 7s-6-3-6-6v-2c0-1 1-2 2-2',
    Paladino: 'M12 2v20M6 6l12 0M8 2h8v6H8zM9 22h6',
    Samurai: 'M4 20 19 5M17 3l4 4M7 14l3 3M3 21l2-2'
  };

  // Molduras independentes do selo e das regras de classe.
  const OFICIOS = {
    Assassino: { ...EL.Trevas, enf:'contas', m:['#d7c6ff','#60428d','#2a1647','#080711'], luz:'#ce87ff' },
    Berserker: { ...RACA.Orc, m:['#ffd7ad','#b72c19','#622113','#210908'], luz:'#ff612b' },
    Caçador: { ...RACA.Elfo, enf:'contas', m:['#f7e8a2','#977648','#254c37','#081b16'], luz:'#b7ff82' },
    'Discípulo de Gaia': { ...RACA.Elfo, m:['#fff6c2','#71b76b','#286556','#10241c'], luz:'#87ffc0' },
    Elementar: { ...EL.Criação, enf:'contas', luz:'#a4caff' },
    Escudeiro: { ...CLASSICA.Prata, luz:'#79caff' },
    Guerreiro: { ...RACA['Anão'], luz:'#ffc477' },
    Monge: { ...CLASSICA.Ouro, gema:'#44ead9', luz:'#69fff2' },
    Paladino: { ...RACA.Humano, gema:'#6eaaff', luz:'#fff7bd' },
    Samurai: { ...CLASSICA.Carmesim, gema:'#fff4f3', luz:'#ff98b2' }
  };
  // As seis armas favoritas seguem a seção Divindades Maiores.
  const DIVINAS = {
    Aqua: { ...EL['Água'], arma:'M7 22L15 6M15 6C6 6 13 -2 17 3S16 12 12 9M6 19L10 21' },
    Ignis: { ...EL.Fogo, arma:ICONE.Guerreiro },
    Tharion: { ...EL.Terra, arma:ICONE.Escudeiro },
    Thenebris: { ...EL.Trevas, arma:'M12 1L15 5V14H9V5ZM12 4V14M4 12L6 15H18L20 12M12 15V22M9 21H15' },
    Tonitrus: { ...EL.Eletricidade, arma:'M10 3L15 22M7 21L13 4M11 5Q18 5 19 2Q23 7 19 13Q17 9 11 9Z' },
    'Tyfã': { ...EL.Ar, arma:ICONE['Caçador'] },
    Gaia: { ...RACA.Elfo, arma:ICONE['Discípulo de Gaia'], luz:'#94ff83', gema:'#ffdf71' },
    'Deus da Luz': { ...EL.Luz, arma:'M12 1V6M12 18V23M1 12H6M18 12H23M4 4L8 8M16 16L20 20M4 20L8 16M16 8L20 4M12 6L18 12L12 18L6 12Z' }
  };
  const familias = { el: EL, raca: RACA, cla: CLASSICA, arc: ARCANAS, classe: OFICIOS, pal: DIVINAS };
  const emblemas = new Map(Object.values(DIVINAS).map(d => [d, new Path2D(d.arma)]));

  // Camada externa em 512 unidades. O retrato, a faixa e o selo ficam por cima.
  function insignias(x,c,k,o,est,t) {
    if (o.fam !== 'classe' && o.fam !== 'pal') return;
    x.save(); x.translate(c,c); x.scale(k,k);
    x.lineJoin='round'; x.lineCap='round';
    const a=TAU*t, luz=est.luz, ouro='#ffe2a0', claro='#fff9e4';
    function roda(n,angulo,pintar) {
      for(let i=0;i<n;i++){
        x.save(); x.rotate(angulo+TAU*i/n); pintar(i); x.restore();
      }
    }
    function linha(cor,w) { x.strokeStyle=cor; x.lineWidth=w; x.stroke(); }
    function disco(r,cor) { x.beginPath(); x.arc(0,0,r,0,TAU); x.fillStyle=cor; x.fill(); }
    function forma(d,cor,borda=claro,w=1.5) {
      const p=new Path2D(d);
      x.fillStyle=cor; x.fill(p); x.strokeStyle=borda; x.lineWidth=w; x.stroke(p);
    }
    function faisca(r,cor) {
      const g=x.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,claro); g.addColorStop(.28,cor); g.addColorStop(1,hex(cor,0)); disco(r,g);
    }
    function asas() {
      for(const lado of [-1,1]){
        x.save(); x.scale(lado,1); x.rotate(.96+.05*Math.sin(a*2));
        for(let j=0;j<6;j++){
          x.save(); x.rotate(j*.13); x.translate(0,-184);
          x.rotate(-.15+j*.055);
          x.scale(1,1-j*.085);
          forma('M-14 4Q-24 -31 36 -60Q21 -20 2 -6Z',j%2?'#fffbe9':'#ffdf91','#aa7027');
          x.beginPath(); x.moveTo(-10,-5); x.lineTo(26,-49); linha(claro,2); x.restore();
        }
        x.restore();
      }
    }
    if(o.fam==='pal'){
      // Quatro relicários com a arma ou símbolo. Ficam entre os eixos do selo e da faixa.
      if(o.est==='Deus da Luz') asas();
      roda(4,Math.PI/4,i=>{
        x.translate(0,-224-3*Math.sin(a*2+i*Math.PI));
        x.rotate(-Math.PI/4-i*Math.PI/2);
        x.shadowColor=luz; x.shadowBlur=9*k;
        disco(23,est.m[3]); x.shadowBlur=0; linha(ouro,2.5);
        disco(19,hex(est.m[2],.6)); linha(luz,1.3);
        x.scale(1.28,1.28); x.translate(-12,-12);
        x.lineWidth=2.2; x.strokeStyle=claro; x.stroke(emblemas.get(est));
      });
    } else switch(o.est){
      case 'Assassino':
        roda(6,-a,i=>{
          x.translate(0,-219-6*Math.sin(2*a+i*Math.PI)); x.rotate(-1.05);
          forma('M0 -45L8 -5L0 0L-8 -5Z','#8965d9');
          forma('M0 -45L0 -3L-6 -6Z',claro);
          x.beginPath();x.moveTo(-12,0);x.lineTo(12,0);x.moveTo(0,0);x.lineTo(0,21);linha(ouro,4);
          x.translate(0,20);faisca(10,luz);
        });break;
      case 'Berserker':
        roda(5,0,i=>{
          x.rotate(.04*Math.sin(a*3+i));
          for(let j=-1;j<=1;j++){
            x.save();x.rotate(j*.092);x.translate(0,-194);
            x.scale(1,.72+.25*Math.cos(3*a+i+j*.65));
            forma('M-7 0Q-9 -39 22 -58L4 -22L12 -24L6 0Z','#b4100d','#ffb04a',2);
            x.translate(2,-26);faisca(9,luz);x.restore();
          }
        });break;
      case 'Caçador':
        roda(4,a,i=>{
          x.beginPath();x.arc(0,0,221,-2.36,-1.58);linha('#8ce56988',4);
          x.translate(0,-221);x.rotate(.13);
          x.beginPath();x.moveTo(-50,0);x.lineTo(36,0);linha(ouro,4);
          forma('M49 0L20 -11L26 0L20 11Z','#95e970');
          forma('M-25 0L-42 -10H-57L-45 0L-57 10H-42Z','#599d6a');
          x.translate(42,0);faisca(10,luz);
        });break;
      case 'Discípulo de Gaia':
        roda(9,.07*Math.sin(a),i=>{
          x.translate(0,-220-6*Math.sin(2*a+i*TAU/9));x.rotate(a*(i%2?1:-1));
          roda(5,0,()=>forma('M0 0Q-15 -16 0 -22Q15 -16 0 0','#ffa5c4','#fff4b1'));
          disco(7,ouro);faisca(8,'#ffa939');
        });break;
      case 'Elementar':
        roda(8,a,i=>{
          const cor=Object.values(EL)[i].luz;
          x.translate(0,-222-5*Math.cos(2*a+i*TAU/4)); x.rotate(-a*2);
          faisca(26,cor);forma('M0 -20L14 0L0 20L-14 0Z',cor);
          forma('M0 -20L0 20L-14 0Z','#14183766',claro,1);
        });break;
      case 'Escudeiro':
        roda(12,.04*Math.cos(a),i=>{
          x.translate(0,-219-4*Math.sin(2*a+i*TAU/12));
          forma('M0 -23L21 -16V2Q19 16 0 26Q-19 16 -21 2V-16Z','#233e82',ouro,3);
          forma('M0 -20L18 -14V2Q16 14 0 22Z','#548fda','#94dfff');
          x.beginPath();x.moveTo(0,-15);x.lineTo(0,14);x.moveTo(-12,-5);x.lineTo(12,-5);linha(claro,3);
          faisca(6+5*Math.cos(2*a-i*TAU/12),luz);
        });break;
      case 'Guerreiro':
        roda(6,0,i=>{
          x.translate(0,-196);
          for(const s of [-1,1]){
            x.save();x.rotate(s*(.66+.14*Math.sin(2*a+i)));
            forma('M0 -62L6 -53V-11H-6V-53Z','#c7e2f9','#724a29',2);
            x.beginPath();x.moveTo(0,-55);x.lineTo(0,-10);linha(claro,2);
            x.beginPath();x.moveTo(-13,-10);x.lineTo(13,-10);linha(ouro,5);x.restore();
          }
          faisca(12+6*Math.sin(2*a+i),luz);
        });break;
      case 'Monge':
        roda(24,a,i=>{
          x.translate(0,-221-7*Math.cos(4*a+i*TAU/6));
          disco(i%6?9:17,i%6?'#683a17':'#116f71');linha(ouro,2);
          x.translate(-2,-3);faisca(i%6?5:13,i%6?ouro:luz);
        });break;
      case 'Paladino':
        asas();
        roda(8,0,i=>{
          x.translate(0,-217-4*Math.cos(2*a+i*Math.PI));
          forma('M0 -26L5 -6L18 0L5 5L0 25L-5 5L-18 0L-5 -6Z',ouro);
          faisca(13,'#ffffff');
        });break;
      case 'Samurai':
        roda(3,a,i=>{
          for(let j=0;j<26;j++){
            x.beginPath();x.arc(0,0,219+j*.65,j*.056,j*.056+.06);
            linha(j>20?claro:'#ff688d',1+j*.33);
          }
        });
        roda(21,-a,i=>{
          x.translate(0,-221-15*Math.sin(a*2+i));x.rotate(a*3+i);
          forma('M0 10Q-14 -5 -3 -11L0 -8L4 -11Q14 -5 0 10','#ffc8dc','#fff4fb',1);
        });break;
    }
    x.restore();
  }

  /* ---------- desenho (0.2.17: molduras refeitas, em camadas) ----------
     Tudo em coordenadas de 512 px (k = N/512). Ordem: brilho › ornamentos de trás › sombra › retrato › aro (metal escovado com reflexos,
     gravação, filigrana em relevo, bisel, filetes) › contas › ornamentos da frente › pedras engastadas › selo › faixa. */
  const R1 = 156, R2 = 198;
  const rnd = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const volta = (x, c, n, f, a0) => { for (let i = 0; i < n; i++) { x.save(); x.translate(c, c); x.rotate((a0 || 0) + i / n * TAU); f(i); x.restore(); } };
  const hex = (h, a) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(z => z + z).join(''); const n = parseInt(h.slice(0, 6), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  /* metal: degradê cônico com reflexos (luz vinda de cima à esquerda) */
  function metalConico(x, c, m) {
    if (!x.createConicGradient) { const g = x.createLinearGradient(0, 0, 0, c * 2); g.addColorStop(0, m[0]); g.addColorStop(.4, m[1]); g.addColorStop(.75, m[2]); g.addColorStop(1, m[1]); return g; }
    const g = x.createConicGradient(-Math.PI * .75, c, c);
    [[0, m[0]], [.07, m[1]], [.16, m[2]], [.24, m[1]], [.33, m[0]], [.42, m[1]], [.52, m[3]], [.6, m[2]], [.7, m[1]], [.8, m[2]], [.9, m[1]], [1, m[0]]].forEach(([p, cor]) => g.addColorStop(p, cor));
    return g;
  }
  function metalRadial(x, cx, cy, r, m) { const g = x.createRadialGradient(cx - r * .35, cy - r * .45, r * .05, cx, cy, r); g.addColorStop(0, m[0]); g.addColorStop(.45, m[1]); g.addColorStop(.85, m[2]); g.addColorStop(1, m[3]); return g; }
  function aro(x, c, a, b, est, k, cy) {
    if (cy === undefined) cy = c;
    x.save(); if (cy !== c) { x.translate(0, cy - c); }
    x.beginPath(); x.arc(c, c, b, 0, TAU); x.arc(c, c, a, 0, TAU, true); x.fillStyle = metalConico(x, c, est.m); x.fill('evenodd');
    // bisel: borda de fora clara em cima, escura embaixo; a de dentro ao contrário
    const lb = x.createLinearGradient(0, c - b, 0, c + b); lb.addColorStop(0, hex('#ffffff', .85)); lb.addColorStop(.5, hex('#ffffff', .1)); lb.addColorStop(1, hex('#000000', .6));
    const la = x.createLinearGradient(0, c - b, 0, c + b); la.addColorStop(0, hex('#000000', .65)); la.addColorStop(.5, hex('#000000', .15)); la.addColorStop(1, hex('#ffffff', .55));
    x.lineWidth = 1.6 * k; x.strokeStyle = lb; x.beginPath(); x.arc(c, c, b - .9 * k, 0, TAU); x.stroke();
    x.strokeStyle = la; x.beginPath(); x.arc(c, c, a + .9 * k, 0, TAU); x.stroke();
    x.lineWidth = 1.2 * k; x.strokeStyle = '#000000cc'; [a, b].forEach(r => { x.beginPath(); x.arc(c, c, r, 0, TAU); x.stroke(); });
    x.restore();
  }
  /* gravação fina: riscos radiais curtinhos (metal trabalhado) */
  function gravacao(x, c, a, b, k, cor) {
    x.save(); x.beginPath(); x.arc(c, c, b, 0, TAU); x.arc(c, c, a, 0, TAU, true); x.clip('evenodd');
    x.strokeStyle = cor; x.lineWidth = .7 * k;
    for (let i = 0; i < 360; i++) { const t = i / 360 * TAU, r0 = a + (b - a) * (.15 + rnd(i) * .2), r3 = b - (b - a) * (.15 + rnd(i + 99) * .2); x.beginPath(); x.moveTo(c + Math.cos(t) * r0, c + Math.sin(t) * r0); x.lineTo(c + Math.cos(t) * r3, c + Math.sin(t) * r3); x.stroke(); }
    x.restore();
  }
  /* filigrana em relevo: volutas (S) ao longo da faixa do meio — traço escuro deslocado + traço claro */
  function filigrana(x, c, mid, larg, k, est, n) {
    const tr = (dx, dy, cor, w) => volta(x, c, n, i => {
      x.translate(dx, dy); const s = (TAU * mid / n) / 2, h = larg * .32;
      const h2 = h * .62;
      x.beginPath(); x.moveTo(-s, -mid);
      x.bezierCurveTo(-s * .55, -mid - h2, -s * .1, -mid - h2, 0, -mid);
      x.bezierCurveTo(s * .1, -mid + h2, s * .55, -mid + h2, s, -mid);
      x.moveTo(-s * .45, -mid - h2 * .75); x.arc(-s * .45 + h2 * .3, -mid - h2 * .75 + h2 * .32, h2 * .34, Math.PI * 1.2, Math.PI * 2.7);
      x.moveTo(s * .45, -mid + h2 * .75); x.arc(s * .45 - h2 * .3, -mid + h2 * .75 - h2 * .32, h2 * .34, Math.PI * .2, Math.PI * 1.7);
      x.strokeStyle = cor; x.lineWidth = w; x.stroke();
      if (cor === est.m[0]) { x.beginPath(); x.ellipse(0, -mid, 2.2 * k, 3.2 * k, Math.PI / 2, 0, TAU); x.fillStyle = cor; x.fill(); }
    });
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    tr(.9 * k, 1.1 * k, hex('#000000', .7), 3.4 * k); tr(0, 0, est.m[0], 2.1 * k); tr(-.5 * k, -.6 * k, hex('#ffffff', .55), .7 * k);
    x.restore();
  }
  /* canal rebaixado no meio do aro, onde ficam a filigrana e as runas (como incrustação) */
  function canal(x, c, mid, mw, k, est) {
    const a = mid - mw / 2, b = mid + mw / 2;
    x.save(); x.beginPath(); x.arc(c, c, b, 0, TAU); x.arc(c, c, a, 0, TAU, true);
    const g = x.createLinearGradient(0, c - b, 0, c + b); g.addColorStop(0, est.m[3]); g.addColorStop(.5, est.m[2]); g.addColorStop(1, est.m[3]); x.fillStyle = g; x.fill('evenodd');
    const sb = x.createLinearGradient(0, c - b, 0, c + b); sb.addColorStop(0, hex('#000000', .75)); sb.addColorStop(1, hex('#ffffff', .5));
    const sa = x.createLinearGradient(0, c - b, 0, c + b); sa.addColorStop(0, hex('#ffffff', .5)); sa.addColorStop(1, hex('#000000', .75));
    x.lineWidth = 1.3 * k; x.strokeStyle = sb; x.beginPath(); x.arc(c, c, b, 0, TAU); x.stroke(); x.strokeStyle = sa; x.beginPath(); x.arc(c, c, a, 0, TAU); x.stroke();
    x.restore();
  }
  function contas(x, c, r, n, rr, k, est) {
    volta(x, c, n, () => { x.beginPath(); x.arc(0, -r, rr, 0, TAU); x.fillStyle = metalRadial(x, 0, -r, rr * 1.4, est.m); x.fill(); x.lineWidth = .7 * k; x.strokeStyle = '#000000aa'; x.stroke();
      x.beginPath(); x.arc(-rr * .35, -r - rr * .35, rr * .3, 0, TAU); x.fillStyle = '#ffffffcc'; x.fill(); });
  }
  /* pedra lapidada num engaste com 4 garras */
  function gema(x, px, py, r, cor, est, k) {
    x.save(); x.translate(px, py);
    x.beginPath(); x.arc(0, 0, r * 1.32, 0, TAU); x.fillStyle = metalRadial(x, 0, 0, r * 1.5, est.m); x.fill(); x.lineWidth = 1.2 * k; x.strokeStyle = '#000'; x.stroke();
    for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + Math.PI / 4; x.beginPath(); x.ellipse(Math.cos(t) * r * 1.05, Math.sin(t) * r * 1.05, r * .26, r * .42, t + Math.PI / 2, 0, TAU); x.fillStyle = est.m[0]; x.fill(); x.lineWidth = .8 * k; x.strokeStyle = '#0009'; x.stroke(); }
    const g = x.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, cor); g.addColorStop(.8, hex(cor, 1)); g.addColorStop(1, '#000000');
    x.beginPath(); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + Math.PI / 8; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.closePath(); x.fillStyle = g; x.fill();
    x.lineWidth = .9 * k; x.strokeStyle = '#00000088'; x.stroke();
    // facetas: mesa octogonal + linhas para os cantos
    x.beginPath(); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + Math.PI / 8; x.lineTo(Math.cos(t) * r * .5, Math.sin(t) * r * .5); } x.closePath();
    for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + Math.PI / 8; x.moveTo(Math.cos(t) * r * .5, Math.sin(t) * r * .5); x.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
    x.strokeStyle = hex('#ffffff', .35); x.lineWidth = .7 * k; x.stroke();
    x.beginPath(); x.ellipse(-r * .3, -r * .38, r * .28, r * .14, -.6, 0, TAU); x.fillStyle = '#ffffffd0'; x.fill();
    x.beginPath(); x.arc(r * .38, r * .3, r * .08, 0, TAU); x.fillStyle = '#ffffff90'; x.fill();
    x.restore();
  }
  const lingua = (x, b, h, w, curva) => { x.beginPath(); x.moveTo(-w, -b); x.bezierCurveTo(-w * 1.1, -b - h * .45, curva - w * .4, -b - h * .7, curva, -b - h); x.bezierCurveTo(curva + w * .2, -b - h * .6, w * 1.15, -b - h * .4, w, -b); x.closePath(); };

  /* ornamentos de cada estilo: f(x, c, k, est, fase) — fase 'tras' (atrás do aro) ou 'frente' */
  const ORN = {
    chamas(x, c, k, est, fase) {
      if (fase === 'tras') {
        [[22, 44, '#5a0e04', '#c8340a', 9.5], [24, 36, '#c8400c', '#ff9a2a', 7.2], [26, 26, '#ff9a20', '#fff2b0', 5]].forEach(([n, H, c0, c1, w], cam) => volta(x, c, n, i => {
          const h = (H + rnd(i * 7 + cam) * H * .5) * k, cv = (rnd(i * 3 + cam) - .5) * 12 * k; lingua(x, R2 * k - 6 * k, h, w * k, cv);
          const g = x.createLinearGradient(0, -R2 * k, 0, -R2 * k - h); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fill();
        }, cam * .11));
        x.save(); x.globalCompositeOperation = 'lighter'; volta(x, c, 30, i => { const r = (R2 + 18 + rnd(i) * 30) * k; x.beginPath(); x.arc((rnd(i + 5) - .5) * 10 * k, -r, (1 + rnd(i + 9) * 1.6) * k, 0, TAU); x.fillStyle = '#ffb040cc'; x.fill(); }); x.restore();
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; volta(x, c, 14, i => { x.beginPath(); const m = (R1 + R2) / 2 * k; x.moveTo(-9 * k, -m + 4 * k); x.quadraticCurveTo(-2 * k, -m - 8 * k, 0, -m - 13 * k); x.quadraticCurveTo(3 * k, -m - 5 * k, 9 * k, -m + 4 * k); x.fillStyle = '#ff7a1a55'; x.fill(); }); x.restore();
      }
    },
    ondas(x, c, k, est, fase) {
      if (fase === 'tras') {
        [[0, '#0c3a7a', 1.45], [.13, '#2a7ad0', 1.25], [.26, '#7ac8ff', 1.05]].forEach(([a0, cor, esc], cam) => volta(x, c, 12, i => {
          const b = R2 * k - 4 * k, h = (28 + cam * -4) * esc * k, s = 26 * k;
          x.beginPath(); x.moveTo(-s, -b); x.bezierCurveTo(-s * .6, -b - h * .9, s * .5, -b - h * 1.3, s * .55, -b - h * .55);
          x.bezierCurveTo(s * .6, -b - h * .2, s * .1, -b - h * .15, s * .2, -b - h * .45); x.bezierCurveTo(s * .7, -b - h * .2, s, -b - h * .1, s, -b); x.closePath();
          const g = x.createLinearGradient(0, -b, 0, -b - h * 1.2); g.addColorStop(0, cor); g.addColorStop(1, cam === 2 ? '#f0fbff' : '#4aa0e0'); x.fillStyle = g; x.fill(); x.lineWidth = (cam === 2 ? 2 : .8) * k; x.strokeStyle = cam === 2 ? '#ffffff' : '#e8f8ff88'; x.stroke();
        }, a0));
        volta(x, c, 36, i => { x.beginPath(); x.arc((rnd(i) - .5) * 14 * k, -(R2 + 26 + rnd(i + 3) * 10) * k, (1 + rnd(i + 1) * 2) * k, 0, TAU); x.fillStyle = '#f0fbffdd'; x.fill(); });
      } else volta(x, c, 24, () => { const m = (R1 + R2) / 2 * k; x.beginPath(); x.arc(0, -m - 2 * k, 9 * k, Math.PI * .15, Math.PI * .85); x.strokeStyle = '#e8f8ff99'; x.lineWidth = 1.4 * k; x.stroke(); });
    },
    pedras(x, c, k, est, fase) {
      if (fase !== 'tras') return;
      volta(x, c, 9, i => {
        const b = R2 * k - 6 * k;
        [[-14, 30, -.25], [0, 46, 0], [13, 34, .22], [-24, 20, -.4], [24, 22, .38]].forEach(([dx, h, rot], j) => {
          x.save(); x.translate(dx * k, -b); x.rotate(rot); const hh = (h + rnd(i * 5 + j) * 10) * k, w = (6 + (j === 1) * 3) * k;
          x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -hh * .78); x.lineTo(0, -hh); x.lineTo(w, -hh * .78); x.lineTo(w, 0); x.closePath();
          const g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#3a2a14'); g.addColorStop(.45, '#c8b07a'); g.addColorStop(.55, '#8a7040'); g.addColorStop(1, '#2a1c0a'); x.fillStyle = g; x.fill();
          x.beginPath(); x.moveTo(0, -hh); x.lineTo(0, 0); x.moveTo(-w, -hh * .78); x.lineTo(0, -hh * .62); x.lineTo(w, -hh * .78); x.strokeStyle = '#fff2c855'; x.lineWidth = .8 * k; x.stroke();
          x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -hh * .78); x.lineTo(0, -hh); x.lineTo(w, -hh * .78); x.lineTo(w, 0); x.strokeStyle = '#140c04'; x.lineWidth = 1.2 * k; x.stroke(); x.restore();
        });
        x.beginPath(); x.ellipse(0, -b + 2 * k, 30 * k, 9 * k, 0, Math.PI, TAU); x.fillStyle = '#4a3a22'; x.fill(); x.strokeStyle = '#140c04'; x.lineWidth = k; x.stroke();
      }, Math.PI / 9);
    },
    ventos(x, c, k, est, fase) {
      const fita = (r, a0, a1, w, cor) => { const n = 40; x.beginPath(); for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n, rr = r + Math.sin(i / n * Math.PI) * 10 * k, ww = w * Math.sin(i / n * Math.PI); x.lineTo(c + Math.cos(t) * (rr + ww), c + Math.sin(t) * (rr + ww)); }
        for (let i = n; i >= 0; i--) { const t = a0 + (a1 - a0) * i / n, rr = r + Math.sin(i / n * Math.PI) * 10 * k, ww = w * Math.sin(i / n * Math.PI); x.lineTo(c + Math.cos(t) * (rr - ww), c + Math.sin(t) * (rr - ww)); } x.closePath(); x.fillStyle = cor; x.fill(); };
      if (fase === 'tras') {
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; fita((R2 + 16) * k, a, a + 1.25, 6 * k, '#2a6a70cc'); fita((R2 + 22) * k, a + .3, a + 1.1, 3.5 * k, '#aef0f0dd'); }
        volta(x, c, 7, () => { x.save(); x.translate(0, -(R2 + 24) * k); x.beginPath(); for (let t = 0; t < 4.2 * Math.PI; t += .12) { const r = 1.6 * k * t; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.strokeStyle = '#e8ffff'; x.lineWidth = 2.2 * k; x.lineCap = 'round'; x.stroke(); x.restore(); }, .9);
      } else for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .4; x.beginPath(); x.arc(c, c, (R1 + R2) / 2 * k, a, a + .7); x.strokeStyle = '#ffffff66'; x.lineWidth = 2 * k; x.lineCap = 'round'; x.stroke(); }
    },
    raios(x, c, k, est, fase) {
      const raio = (i, esc) => { const pts = [[0, 0]]; let px = 0, py = 0; for (let j = 0; j < 5; j++) { px += (rnd(i * 9 + j) - .5) * 14 * k * esc; py -= (8 + rnd(i * 5 + j) * 6) * k * esc; pts.push([px, py]); } return pts; };
      if (fase === 'tras') {
        x.save(); x.globalCompositeOperation = 'lighter';
        const gl = x.createRadialGradient(c, c, R2 * k, c, c, (R2 + 46) * k); gl.addColorStop(0, '#6a5aff66'); gl.addColorStop(1, '#6a5aff00'); x.fillStyle = gl; x.beginPath(); x.arc(c, c, (R2 + 46) * k, 0, TAU); x.fill();
        volta(x, c, 10, i => { x.translate(0, -R2 * k + 2 * k); const p = raio(i, 1); [[7 * k, '#5a4aff55'], [3.2 * k, '#b8d8ff'], [1.2 * k, '#ffffff']].forEach(([w, cor]) => { x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.strokeStyle = cor; x.lineWidth = w; x.lineJoin = 'miter'; x.stroke(); });
          const [bx, by] = p[2], q = raio(i + 50, .5); x.beginPath(); q.forEach(([a, b]) => x.lineTo(bx + a * (i % 2 ? 1 : -1), by + b)); x.strokeStyle = '#b8d8ffcc'; x.lineWidth = 1.4 * k; x.stroke(); });
        x.restore();
      } else { x.save(); x.globalCompositeOperation = 'lighter'; volta(x, c, 18, i => { const m = (R1 + R2) / 2 * k; x.beginPath(); x.moveTo(-8 * k, -m); x.lineTo(-2 * k, -m - 4 * k); x.lineTo(2 * k, -m + 3 * k); x.lineTo(8 * k, -m - 1 * k); x.strokeStyle = '#9fd8ffaa'; x.lineWidth = 1.3 * k; x.stroke(); }); x.restore(); }
    },
    sol(x, c, k, est, fase) {
      if (fase !== 'tras') return;
      volta(x, c, 16, i => { const h = 44 * k, w = 9 * k; x.beginPath(); x.moveTo(-w, -R2 * k + 4 * k); x.lineTo(0, -R2 * k - h); x.lineTo(w, -R2 * k + 4 * k); x.closePath();
        const g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#a07a20'); g.addColorStop(.5, '#fff6c8'); g.addColorStop(.52, '#e0b040'); g.addColorStop(1, '#7a5a10'); x.fillStyle = g; x.fill(); x.strokeStyle = '#3a2a08'; x.lineWidth = k; x.stroke(); });
      volta(x, c, 16, i => { x.beginPath(); const b = R2 * k - 2 * k; x.moveTo(-6 * k, -b); for (let j = 0; j <= 10; j++) x.lineTo(Math.sin(j * 1.3) * 4 * k, -b - j * 2.6 * k); x.lineTo(6 * k, -b); x.closePath(); x.fillStyle = '#fff0a0'; x.fill(); x.strokeStyle = '#a07a20'; x.lineWidth = .8 * k; x.stroke(); }, TAU / 32);
      x.save(); x.globalCompositeOperation = 'lighter'; const gl = x.createRadialGradient(c, c, R2 * k, c, c, (R2 + 50) * k); gl.addColorStop(0, '#fff0a055'); gl.addColorStop(1, '#fff0a000'); x.fillStyle = gl; x.beginPath(); x.arc(c, c, (R2 + 50) * k, 0, TAU); x.fill(); x.restore();
    },
    espinhos(x, c, k, est, fase) {
      const vinha = (fr) => { for (let v = 0; v < 2; v++) { x.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * TAU, r = ((R1 + R2) / 2 + Math.sin(t * 9 + v * Math.PI) * ((R2 - R1) / 2 + 4)) * k; x.lineTo(c + Math.cos(t) * r, c + Math.sin(t) * r); }
          x.strokeStyle = fr ? '#3a1060' : '#12041e'; x.lineWidth = (fr ? 3.2 : 6) * k; x.stroke(); } };
      if (fase === 'tras') {
        volta(x, c, 18, i => { const h = (22 + (i % 3) * 10 + rnd(i) * 8) * k; x.beginPath(); x.moveTo(-6 * k, -R2 * k + 3 * k); x.quadraticCurveTo(0, -R2 * k - h * .5, (i % 2 ? 7 : -7) * k, -R2 * k - h); x.quadraticCurveTo(2 * k, -R2 * k - h * .4, 6 * k, -R2 * k + 3 * k); x.closePath();
          const g = x.createLinearGradient(0, -R2 * k, 0, -R2 * k - h); g.addColorStop(0, '#12041e'); g.addColorStop(1, '#a070ff'); x.fillStyle = g; x.fill(); x.strokeStyle = '#c8a8ff88'; x.lineWidth = .8 * k; x.stroke(); });
        volta(x, c, 6, () => { x.save(); x.translate(0, -(R2 + 10) * k); [[-8, 18, -.3], [0, 30, 0], [8, 20, .3]].forEach(([dx, h, r]) => { x.save(); x.translate(dx * k, 0); x.rotate(r); x.beginPath(); x.moveTo(-4 * k, 0); x.lineTo(0, -h * k); x.lineTo(4 * k, 0); x.closePath();
          const g = x.createLinearGradient(-4 * k, 0, 4 * k, 0); g.addColorStop(0, '#1a0a3a'); g.addColorStop(.5, '#c8a8ff'); g.addColorStop(1, '#2a0a4a'); x.fillStyle = g; x.fill(); x.restore(); }); x.restore(); }, TAU / 12);
      } else {
        vinha(false); vinha(true);
        volta(x, c, 36, i => { const m = ((R1 + R2) / 2 + Math.sin(i / 36 * TAU * 9) * ((R2 - R1) / 2 + 4)) * k; x.beginPath(); x.moveTo(-2.5 * k, -m); x.lineTo(0, -m - 7 * k * (i % 2 ? 1 : -1)); x.lineTo(2.5 * k, -m); x.fillStyle = '#c8a8ff'; x.fill(); });
      }
    },
    estrelas(x, c, k, est, fase) {
      const estrela = (r, cor) => { x.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, rr = j % 2 ? r * .28 : r; x.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); } x.closePath(); x.fillStyle = cor; x.fill(); };
      if (fase === 'tras') {
        x.save(); x.globalCompositeOperation = 'lighter';
        volta(x, c, 8, i => { const g = x.createRadialGradient(0, -(R2 + 20) * k, 0, 0, -(R2 + 20) * k, 30 * k); g.addColorStop(0, i % 2 ? '#ff8ae055' : '#8a9aff55'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(0, -(R2 + 20) * k, 30 * k, 0, TAU); x.fill(); });
        x.restore();
        const pts = Array.from({ length: 14 }, (_, i) => { const t = i / 14 * TAU + rnd(i) * .2, r = (R2 + 14 + rnd(i + 20) * 26) * k; return [c + Math.sin(t) * r, c - Math.cos(t) * r, i]; });
        x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.strokeStyle = '#ffd8f488'; x.lineWidth = .9 * k; x.stroke();
        pts.forEach(([a, b, i]) => { x.save(); x.translate(a, b); x.shadowColor = '#ff8ae0'; x.shadowBlur = 10 * k; estrela((i % 3 ? 7 : 14) * k, '#fff4fc'); x.restore(); });
        volta(x, c, 40, i => { x.beginPath(); x.arc((rnd(i) - .5) * 20 * k, -(R2 + 8 + rnd(i + 2) * 40) * k, .9 * k, 0, TAU); x.fillStyle = '#ffffffcc'; x.fill(); });
      } else volta(x, c, 12, i => { x.translate(0, -(R1 + R2) / 2 * k); estrela(4 * k, '#ffe8fa'); });
    },
    contas(x, c, k, est, fase) {
      if (fase !== 'tras') return;
      volta(x, c, 8, () => { x.save(); x.translate(0, -R2 * k - 2 * k); x.lineWidth = 1 * k; x.strokeStyle = '#000a';
        [-1, 1].forEach(s => { x.beginPath(); x.moveTo(0, 2 * k); x.bezierCurveTo(s * 14 * k, -2 * k, s * 26 * k, -8 * k, s * 24 * k, -22 * k); x.bezierCurveTo(s * 18 * k, -14 * k, s * 12 * k, -12 * k, s * 4 * k, -10 * k); x.closePath(); x.fillStyle = metalRadial(x, 0, -10 * k, 34 * k, est.m); x.fill(); x.stroke();
          x.beginPath(); x.arc(s * 24 * k, -24 * k, 3 * k, 0, TAU); x.fill(); x.stroke(); });
        x.beginPath(); x.moveTo(-7 * k, 2 * k); x.bezierCurveTo(-8 * k, -14 * k, -4 * k, -26 * k, 0, -38 * k); x.bezierCurveTo(4 * k, -26 * k, 8 * k, -14 * k, 7 * k, 2 * k); x.closePath(); x.fillStyle = metalRadial(x, -2 * k, -18 * k, 34 * k, est.m); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(0, -6 * k); x.lineTo(0, -32 * k); x.strokeStyle = hex('#ffffff', .5); x.lineWidth = .8 * k; x.stroke();
        x.beginPath(); x.ellipse(0, -4 * k, 11 * k, 3.4 * k, 0, 0, TAU); x.fillStyle = metalRadial(x, 0, -4 * k, 12 * k, est.m); x.fill(); x.strokeStyle = '#000a'; x.lineWidth = k; x.stroke(); x.restore(); }, TAU / 16);
    },
    runas(x, c, k, est, fase) {
      if (fase === 'tras') {
        volta(x, c, 8, () => { x.save(); x.translate(0, -R2 * k + 4 * k); x.beginPath(); x.moveTo(-20 * k, 0); x.lineTo(-15 * k, -26 * k); x.lineTo(15 * k, -26 * k); x.lineTo(20 * k, 0); x.closePath(); x.fillStyle = metalRadial(x, 0, -14 * k, 34 * k, est.m); x.fill(); x.lineWidth = 1.2 * k; x.strokeStyle = '#000'; x.stroke();
          x.beginPath(); x.moveTo(-13 * k, -22 * k); x.lineTo(13 * k, -22 * k); x.strokeStyle = hex('#ffffff', .45); x.lineWidth = k; x.stroke();
          [-9, 9].forEach(dx => { x.beginPath(); x.arc(dx * k, -14 * k, 2.6 * k, 0, TAU); x.fillStyle = metalRadial(x, dx * k, -14 * k, 4 * k, est.m); x.fill(); x.strokeStyle = '#000'; x.lineWidth = .7 * k; x.stroke(); });
          x.beginPath(); x.moveTo(-4 * k, -18 * k); x.lineTo(0, -8 * k); x.lineTo(4 * k, -18 * k); x.strokeStyle = est.luz; x.shadowColor = est.luz; x.shadowBlur = 6 * k; x.lineWidth = 1.6 * k; x.stroke(); x.restore(); });
      } else {
        volta(x, c, 24, i => { const mid = (R1 + R2) / 2 * k, s = 6.5 * k, f = i % 5; x.beginPath(); x.moveTo(0, -mid - s); x.lineTo(0, -mid + s);
          if (f === 0) { x.moveTo(0, -mid - s); x.lineTo(s * .7, -mid - s * .3); x.moveTo(0, -mid); x.lineTo(s * .7, -mid - s * .5); }
          if (f === 1) { x.moveTo(-s * .7, -mid + s * .2); x.lineTo(s * .7, -mid - s * .6); }
          if (f === 2) { x.moveTo(0, -mid); x.lineTo(s * .7, -mid + s * .6); x.moveTo(0, -mid); x.lineTo(-s * .7, -mid + s * .6); }
          if (f === 3) { x.moveTo(-s * .6, -mid - s * .5); x.lineTo(s * .6, -mid + s * .3); x.moveTo(s * .6, -mid - s * .5); x.lineTo(-s * .6, -mid + s * .3); }
          if (f === 4) { x.moveTo(0, -mid - s); x.lineTo(s * .6, -mid - s * .4); x.lineTo(0, -mid + s * .2); }
          x.strokeStyle = '#000a'; x.lineWidth = 3.4 * k; x.stroke(); x.strokeStyle = est.luz; x.shadowColor = est.luz; x.shadowBlur = 7 * k; x.lineWidth = 1.7 * k; x.stroke(); });
        volta(x, c, 16, () => { const m = (R1 + R2) / 2 * k; x.save(); x.translate(0, -m); x.rotate(Math.PI / 6); x.beginPath(); for (let j = 0; j < 6; j++) { const t = j / 6 * TAU; x.lineTo(Math.cos(t) * 3.6 * k, Math.sin(t) * 3.6 * k); } x.closePath(); x.fillStyle = metalRadial(x, 0, 0, 5 * k, est.m); x.fill(); x.strokeStyle = '#000'; x.lineWidth = .8 * k; x.stroke(); x.restore(); }, TAU / 48);
      }
    },
    chifres(x, c, k, est, fase) {
      if (fase === 'tras') {
        /* chifres: espinha em curva (bezier) com largura que afina, anéis e brilho */
        [-1, 1].forEach(s => { x.save(); x.translate(c, c); x.rotate(s * .78); x.translate(0, -(R2 - 8) * k);
          const B = (t, a, b, cc, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * cc + t ** 3 * d;
          const P = [[0, 0], [-s * 6, -30], [s * 20, -56], [s * 42, -50]].map(([a, b]) => [a * k, b * k]);
          const pt = t => [B(t, P[0][0], P[1][0], P[2][0], P[3][0]), B(t, P[0][1], P[1][1], P[2][1], P[3][1])];
          const n = 40, esq = [], dir = [];
          for (let i = 0; i <= n; i++) { const t = i / n, [px, py] = pt(t), [qx, qy] = pt(Math.min(1, t + .01)), [ox, oy] = pt(Math.max(0, t - .01)), dx = qx - ox, dy = qy - oy, L = Math.hypot(dx, dy) || 1, w = 15 * k * Math.pow(1 - t, .85) + .6 * k;
            esq.push([px - dy / L * w, py + dx / L * w]); dir.push([px + dy / L * w, py - dx / L * w]); }
          x.beginPath(); esq.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); dir.reverse().forEach(([a, b]) => x.lineTo(a, b)); x.closePath();
          const g = x.createLinearGradient(0, 0, P[3][0], P[3][1]); g.addColorStop(0, '#0e0a0c'); g.addColorStop(.45, '#3a2e34'); g.addColorStop(.8, '#a89890'); g.addColorStop(1, '#f4e8e0'); x.fillStyle = g; x.fill();
          x.save(); x.clip(); for (let i = 2; i < n - 4; i += 3) { const [a, b] = esq[i], [cc, d] = dir[n - i]; x.beginPath(); x.moveTo(a, b); x.lineTo(cc, d); x.strokeStyle = '#00000077'; x.lineWidth = 1.6 * k; x.stroke(); x.beginPath(); x.moveTo(a, b - 1.2 * k); x.lineTo(cc, d - 1.2 * k); x.strokeStyle = '#ffffff1e'; x.lineWidth = k; x.stroke(); }
            x.beginPath(); for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n); x.lineTo(px - 4 * k * s, py - 2 * k); } x.strokeStyle = '#ffffff22'; x.lineWidth = 2.5 * k; x.stroke(); x.restore();
          x.beginPath(); esq.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); dir.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.lineWidth = 1.3 * k; x.strokeStyle = '#000'; x.stroke();
          x.restore(); });
        volta(x, c, 14, i => { if (i === 2 || i === 12) return; const h = (14 + (i % 2) * 6) * k; x.beginPath(); x.moveTo(-5 * k, -R2 * k + 3 * k); x.lineTo(0, -R2 * k - h); x.lineTo(5 * k, -R2 * k + 3 * k); x.closePath();
          const g = x.createLinearGradient(-5 * k, 0, 5 * k, 0); g.addColorStop(0, '#0a0608'); g.addColorStop(.5, est.m[1]); g.addColorStop(1, '#000'); x.fillStyle = g; x.fill(); x.strokeStyle = '#000'; x.lineWidth = .8 * k; x.stroke(); });
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; volta(x, c, 10, i => { const m = (R1 + R2) / 2 * k; x.beginPath(); x.moveTo(-10 * k, -m + 3 * k); x.lineTo(-4 * k, -m - 3 * k); x.lineTo(0, -m + 2 * k); x.lineTo(5 * k, -m - 5 * k); x.lineTo(10 * k, -m); x.strokeStyle = '#ff6a1a'; x.shadowColor = '#ff2a0a'; x.shadowBlur = 8 * k; x.lineWidth = 1.6 * k; x.stroke(); }, .2); x.restore();
      }
    },
    folhas(x, c, k, est, fase) {
      const folha = (L, cor) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-L * .45, -L * .3, -L * .3, -L * .85, 0, -L); x.bezierCurveTo(L * .3, -L * .85, L * .45, -L * .3, 0, 0); const g = x.createLinearGradient(-L * .4, 0, L * .4, 0); g.addColorStop(0, cor[0]); g.addColorStop(1, cor[1]); x.fillStyle = g; x.fill();
        x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L * .9); for (let j = 1; j < 4; j++) { x.moveTo(0, -L * j * .22); x.lineTo(-L * .18, -L * (j * .22 + .12)); x.moveTo(0, -L * j * .22); x.lineTo(L * .18, -L * (j * .22 + .12)); } x.strokeStyle = '#1e4a2a99'; x.lineWidth = .7 * k; x.stroke(); };
      if (fase !== 'tras') return;
      [-1, 1].forEach(s => { x.beginPath(); for (let i = 0; i <= 80; i++) { const t = Math.PI / 2 + s * (i / 80) * Math.PI * .92, r = (R2 + 6 + Math.sin(i / 5) * 3) * k; x.lineTo(c + Math.cos(t) * r, c + Math.sin(t) * r); } x.strokeStyle = '#5a4a2a'; x.lineWidth = 2.6 * k; x.stroke();
        for (let i = 2; i < 34; i++) { const t = Math.PI / 2 + s * (i / 34) * Math.PI * .92, r = (R2 + 6) * k; x.save(); x.translate(c + Math.cos(t) * r, c + Math.sin(t) * r); x.rotate(t + Math.PI / 2 + s * (i % 2 ? .9 : -.2) * -1); folha((16 + rnd(i) * 8) * k, i % 3 ? ['#3a8a4a', '#a8e0b0'] : ['#5aa86a', '#d8f8d0']); x.restore(); } });
      volta(x, c, 3, i => { x.translate(0, -(R2 + 12) * k); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; x.beginPath(); x.ellipse(Math.sin(a) * 4 * k, -Math.cos(a) * 4 * k, 3 * k, 5 * k, a, 0, TAU); x.fillStyle = '#f4fff4'; x.fill(); } x.beginPath(); x.arc(0, 0, 2.2 * k, 0, TAU); x.fillStyle = '#f0d060'; x.fill(); }, -Math.PI / 2.6);
    },
    flores(x, c, k, est, fase) {
      if (fase !== 'tras') return;
      volta(x, c, 36, i => { x.translate(0, -(R2 + 4) * k); x.rotate((rnd(i) - .5) * 1.4); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-8 * k, -8 * k, -6 * k, -22 * k, 0, -26 * k); x.bezierCurveTo(6 * k, -22 * k, 8 * k, -8 * k, 0, 0); x.fillStyle = i % 2 ? '#5a9a4a' : '#7ab85a'; x.fill(); }, .1);
      volta(x, c, 12, i => { x.translate(0, -(R2 + 10) * k); const cor = [['#ffd8e8', '#e87aa0'], ['#fff0b0', '#e0a030'], ['#e8e0ff', '#9a7ae0']][i % 3], R = (i % 2 ? 13 : 10) * k; x.translate(0, -4 * k);
        for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; x.beginPath(); x.ellipse(Math.sin(a) * R * .55, -Math.cos(a) * R * .55, R * .42, R * .62, a, 0, TAU); const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, cor[1]); g.addColorStop(1, cor[0]); x.fillStyle = g; x.fill(); x.lineWidth = .6 * k; x.strokeStyle = '#0003'; x.stroke(); }
        x.beginPath(); x.arc(0, 0, R * .3, 0, TAU); x.fillStyle = '#c87a20'; x.fill(); for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(Math.sin(j) * R * .15, Math.cos(j) * R * .15, .7 * k, 0, TAU); x.fillStyle = '#fff0a0'; x.fill(); } });
    },
    louros(x, c, k, est, fase) {
      if (fase !== 'tras') return;
      [-1, 1].forEach(s => { x.beginPath(); for (let i = 0; i <= 60; i++) { const t = Math.PI / 2 + s * (.18 + i / 60 * 2.45), r = (R2 + 8) * k; x.lineTo(c + Math.cos(t) * r, c + Math.sin(t) * r); } x.strokeStyle = est.m[2]; x.lineWidth = 2.4 * k; x.stroke();
        for (let i = 0; i < 13; i++) { const t = Math.PI / 2 + s * (.25 + i / 13 * 2.35), r = (R2 + 8) * k; [-1, 1].forEach(lado => { x.save(); x.translate(c + Math.cos(t) * r, c + Math.sin(t) * r); x.rotate(t + Math.PI / 2 + lado * .75 - s * .35); x.beginPath(); x.ellipse(0, -12 * k, 5.6 * k, 14 * k, 0, 0, TAU); x.fillStyle = metalRadial(x, -2 * k, -12 * k, 14 * k, est.m); x.fill(); x.lineWidth = .8 * k; x.strokeStyle = '#000a'; x.stroke(); x.beginPath(); x.moveTo(0, -1 * k); x.lineTo(0, -23 * k); x.strokeStyle = hex('#000000', .4); x.lineWidth = .6 * k; x.stroke(); x.restore(); });
          if (i % 3 === 1) { x.beginPath(); x.arc(c + Math.cos(t) * (r + 2 * k), c + Math.sin(t) * (r + 2 * k), 2.4 * k, 0, TAU); x.fillStyle = '#8a1a2a'; x.fill(); } } });
    },
    presas(x, c, k, est, fase) {
      if (fase === 'tras') {
        volta(x, c, 6, i => { const b = R2 * k - 6 * k; x.beginPath(); x.moveTo(-9 * k, -b); x.bezierCurveTo(-10 * k, -b - 24 * k, -2 * k, -b - 38 * k, 10 * k, -b - 46 * k); x.bezierCurveTo(4 * k, -b - 30 * k, 4 * k, -b - 16 * k, 9 * k, -b); x.closePath();
          const g = x.createLinearGradient(-9 * k, -b, 6 * k, -b - 40 * k); g.addColorStop(0, '#6a5a3a'); g.addColorStop(.4, '#d8ccb0'); g.addColorStop(1, '#fffaf0'); x.fillStyle = g; x.fill(); x.lineWidth = 1.2 * k; x.strokeStyle = '#2a2418'; x.stroke();
          for (let j = 1; j < 4; j++) { x.beginPath(); x.moveTo(-8 * k, -b - j * 8 * k); x.quadraticCurveTo(0, -b - j * 8 * k - 3 * k, 7 * k, -b - j * 8 * k - 1 * k); x.strokeStyle = '#6a5a3a55'; x.lineWidth = .8 * k; x.stroke(); } }, TAU / 12);
      } else {
        volta(x, c, 6, () => { const a = (R1 - 3) * k, b = (R2 + 3) * k; x.beginPath(); x.moveTo(-8 * k, -a); x.lineTo(-10 * k, -b); x.lineTo(10 * k, -b); x.lineTo(8 * k, -a); x.closePath(); const g = x.createLinearGradient(-10 * k, 0, 10 * k, 0); g.addColorStop(0, '#2a1608'); g.addColorStop(.5, '#7a4a22'); g.addColorStop(1, '#2a1608'); x.fillStyle = g; x.fill(); x.lineWidth = k; x.strokeStyle = '#000'; x.stroke();
          x.setLineDash([2.5 * k, 2.5 * k]); x.beginPath(); x.moveTo(-6 * k, -a - 2 * k); x.lineTo(-7.5 * k, -b + 2 * k); x.moveTo(6 * k, -a - 2 * k); x.lineTo(7.5 * k, -b + 2 * k); x.strokeStyle = '#d8b88a'; x.lineWidth = .8 * k; x.stroke(); x.setLineDash([]); });
        volta(x, c, 18, i => { if (i % 3 === 0) return; const m = (R1 + R2) / 2 * k; x.beginPath(); x.arc(0, -m, 3.4 * k, 0, TAU); x.fillStyle = metalRadial(x, 0, -m, 5 * k, ['#ffffff', '#b0b4b8', '#4a4e52', '#101214']); x.fill(); x.strokeStyle = '#000'; x.lineWidth = .8 * k; x.stroke(); });
      }
    }
  };
  /* para cada estilo: quantas volutas, se tem gravação, cor das pedras e quais ângulos levam pedra */
  function desenhaAro(x, c, k, est) {
    const a = R1 * k, b = R2 * k, mid = (R1 + R2) / 2 * k, w = (R2 - R1) * k;
    // aro principal + filete de fora (mais fino, mais claro) + filete de dentro
    aro(x, c, a, b, est, k);
    gravacao(x, c, a + 4 * k, b - 4 * k, k, hex(est.m[3], .22));
    canal(x, c, mid, w * .36, k, est);
    if (!est.semFiligrana) filigrana(x, c, mid, w, k, est, est.vol || 12);
    aro(x, c, b, b + 5 * k, { m: [est.m[0], est.m[1], est.m[0], est.m[2]] }, k);
    aro(x, c, a - 6 * k, a, { m: [est.m[0], est.m[2], est.m[1], est.m[3]] }, k);
    contas(x, c, a - 3 * k, 56, 1.9 * k, k, est);
  }
  function pedras(x, c, k, est, comSelo) {
    const r = (R1 + R2) / 2 * k, cor = est.gema || est.luz;
    [-90, 0, 180, ...(comSelo ? [] : [90]), -45, -135, 45, 135].forEach((g, i) => { const t = g * Math.PI / 180, grande = i < (comSelo ? 3 : 4); gema(x, c + Math.cos(t) * r, c + Math.sin(t) * r, (grande ? 9.5 : 5.2) * k, cor, est, k); });
  }
  function selo(x, c, est, classe, k) {
    const cy = c + R2 * k - 4 * k, R = 40 * k;
    x.save();
    // medalhão: aro serrilhado + disco escuro + ícone com brilho
    x.beginPath(); for (let i = 0; i < 48; i++) { const t = i / 48 * TAU, rr = i % 2 ? R + 3 * k : R + 6 * k; x.lineTo(c + Math.cos(t) * rr, cy + Math.sin(t) * rr); } x.closePath();
    x.fillStyle = metalRadial(x, c, cy, R * 1.6, est.m); x.fill(); x.lineWidth = 1.2 * k; x.strokeStyle = '#000'; x.stroke();
    aro(x, c, R - 9 * k, R, est, k, cy);
    x.beginPath(); x.arc(c, cy, R - 9 * k, 0, TAU); const g = x.createRadialGradient(c, cy - 8 * k, 2 * k, c, cy, R); g.addColorStop(0, '#2a1218'); g.addColorStop(1, '#080204'); x.fillStyle = g; x.fill();
    x.save(); x.translate(c, cy); volta(x, 0, 16, () => { x.beginPath(); x.arc(0, -(R - 12 * k), 1 * k, 0, TAU); x.fillStyle = hex(est.m[0], .6); x.fill(); }); x.restore();
    const p = new Path2D(ICONE[classe] || ICONE.Guerreiro); x.translate(c - 19 * k, cy - 19 * k); x.scale(1.58 * k, 1.58 * k);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#000'; x.lineWidth = 3.2; x.stroke(p); x.strokeStyle = est.luz; x.lineWidth = 1.8; x.shadowColor = est.luz; x.shadowBlur = 8; x.stroke(p); x.shadowBlur = 0; x.strokeStyle = '#ffffffaa'; x.lineWidth = .6; x.stroke(p);
    x.restore();
  }
  function faixa(x, c, est, texto, comSelo, k) {
    if (!texto) return;
    x.save(); x.font = `400 ${Math.round(21 * k)}px Marcellus, Georgia, serif`;
    const w = Math.min(R2 * 1.55 * k, x.measureText(texto).width + 54 * k), h = 34 * k, y = comSelo ? c - R2 * k + 2 * k : c + R2 * k - 2 * k;
    x.translate(c, y);
    // pontas dobradas atrás
    [-1, 1].forEach(s => { x.beginPath(); x.moveTo(s * w / 2, -h / 2 + 7 * k); x.lineTo(s * (w / 2 + 24 * k), -h / 2 + 7 * k); x.lineTo(s * (w / 2 + 14 * k), 5 * k); x.lineTo(s * (w / 2 + 24 * k), h / 2 + 7 * k); x.lineTo(s * w / 2, h / 2 + 7 * k); x.closePath(); x.fillStyle = '#3a0610'; x.fill(); x.lineWidth = 1.4 * k; x.strokeStyle = est.m[1]; x.stroke();
      x.beginPath(); x.moveTo(s * w / 2, h / 2); x.lineTo(s * (w / 2 - 8 * k), h / 2 + 7 * k); x.lineTo(s * w / 2, h / 2 + 7 * k); x.closePath(); x.fillStyle = '#1a0206'; x.fill(); });
    x.beginPath(); x.moveTo(-w / 2, -h / 2); x.quadraticCurveTo(0, -h / 2 - 6 * k, w / 2, -h / 2); x.lineTo(w / 2, h / 2); x.quadraticCurveTo(0, h / 2 - 6 * k, -w / 2, h / 2); x.closePath();
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#a82236'); g.addColorStop(.45, '#6a0c1a'); g.addColorStop(1, '#3a0610'); x.fillStyle = g; x.fill();
    x.lineWidth = 2.2 * k; x.strokeStyle = est.m[0]; x.stroke(); x.lineWidth = .8 * k; x.strokeStyle = '#000'; x.stroke();
    x.beginPath(); x.moveTo(-w / 2 + 5 * k, -h / 2 + 4 * k); x.quadraticCurveTo(0, -h / 2 - 2 * k, w / 2 - 5 * k, -h / 2 + 4 * k); x.strokeStyle = hex(est.m[0], .5); x.lineWidth = .8 * k; x.stroke();
    x.fillStyle = '#fff1c4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#000'; x.shadowBlur = 4 * k; x.fillText(texto, 0, -1 * k, w - 30 * k); x.restore();
  }
  /* desenha o token inteiro num canvas de N px */
  /* partes do desenho: 'g' brilho, 'a' do fundo até as pedras, 'b' selo e faixa (o token animado guarda 'a' e 'b' prontos) */
  function pintaPartes(x, N, o, est, parte) {
    const c = N / 2, k = N / 512, orn = ORN[est.enf] || ORN.contas; x.lineJoin = 'round';
    if (parte === 'g' && o.brilho) { const gl = x.createRadialGradient(c, c, R2 * k - 6 * k, c, c, 254 * k); gl.addColorStop(0, hex(est.luz, .5)); gl.addColorStop(.35, hex(est.luz, .16)); gl.addColorStop(1, hex(est.luz, 0)); x.fillStyle = gl; x.beginPath(); x.arc(c, c, 254 * k, 0, TAU); x.fill(); }
    if (parte === 'a') {
      x.save(); orn(x, c, k, est, 'tras'); x.restore();
      // sombra do aro sobre o que está atrás
      x.save(); x.shadowColor = '#000000cc'; x.shadowBlur = 10 * k; x.shadowOffsetY = 3 * k; x.beginPath(); x.arc(c, c, (R2 + 5) * k, 0, TAU); x.fillStyle = '#000'; x.fill(); x.restore();
      // retrato recortado em círculo
      x.save(); x.beginPath(); x.arc(c, c, R1 * k - 4 * k, 0, TAU); x.clip();
      x.fillStyle = o.fundo || '#1a0a0e'; x.fillRect(0, 0, N, N);
      if (o.img) { const im = o.img, base = Math.max((R1 * k * 2) / im.width, (R1 * k * 2) / im.height) * o.z, w = im.width * base, h = im.height * base;
        x.drawImage(im, c - w / 2 + o.x * R1 * k, c - h / 2 + o.y * R1 * k, w, h); }
      const vin = x.createRadialGradient(c, c, R1 * k * .6, c, c, R1 * k); vin.addColorStop(0, '#0000'); vin.addColorStop(1, '#000000b0'); x.fillStyle = vin; x.fillRect(0, 0, N, N);
      x.restore();
      desenhaAro(x, c, k, est);
      x.save(); orn(x, c, k, est, 'frente'); x.restore();
      pedras(x, c, k, est, !!o.selo);
    }
    if (parte === 'b') { if (o.vida) barraVida(x, c, k, est, o.vida); if (o.selo) selo(x, c, est, o.classe, k); if (o.faixa) faixa(x, c, est, o.faixa, o.selo, k); }
  }
  /* barra de vida (PV da ficha) em arco do lado esquerdo, por fora do aro */
  function barraVida(x, c, k, est, v) {
    const R = (R2 + 13) * k, a0 = Math.PI * .62, a1 = Math.PI * 1.38, p = Math.max(0, Math.min(1, v.a / Math.max(1, v.m)));
    x.save(); x.lineCap = 'round';
    x.beginPath(); x.arc(c, c, R, a0, a1); x.strokeStyle = '#000000cc'; x.lineWidth = 13 * k; x.stroke();
    x.beginPath(); x.arc(c, c, R, a0, a1); x.strokeStyle = est.m[1]; x.lineWidth = 11 * k; x.stroke();
    x.beginPath(); x.arc(c, c, R, a0, a1); x.strokeStyle = '#2a0408'; x.lineWidth = 8 * k; x.stroke();
    if (p > 0) { const fim = a1 - (a1 - a0) * p, g = x.createLinearGradient(0, c + R, 0, c - R); g.addColorStop(0, '#7a0c18'); g.addColorStop(1, '#ff4a5e'); x.beginPath(); x.arc(c, c, R, fim, a1); x.strokeStyle = g; x.lineWidth = 8 * k; x.stroke(); }
    x.restore();
  }
  /* desenha o token inteiro (parado) num canvas de N px */
  function desenha(cv, N, o) {
    cv.width = cv.height = N; const x = cv.getContext('2d');
    x.clearRect(0, 0, N, N);
    const est = (familias[o.fam] || CLASSICA)[o.est] || EL['Sem Mana'];
    pintaPartes(x, N, o, est, 'g');
    if (o.fam === 'arc') arcana(x, N/2, N/512, est, 0);
    insignias(x,N/2,N/512,o,est,0);
    pintaPartes(x, N, o, est, 'a');
    pintaPartes(x, N, o, est, 'b');
  }

  /* ---------- token animado (0.2.18) ----------
     Camadas fixas desenhadas uma vez (moldura, retrato, selo, faixa) e, a cada quadro, os efeitos do estilo por trás e pela frente.
     t vai de 0 a 1 em um ciclo (3 s); toda frequência é inteira em t, então o fim emenda no começo sem pulo. */
  const CICLO = 3, QPS = 24;
  const sinT = (t, f, ph) => Math.sin(TAU * (t * f + (ph || 0)));
  const vida = p => Math.sin(Math.PI * Math.min(1, Math.max(0, p)));     // nasce e some
  const fr = v => v - Math.floor(v);
  /* símbolos dos elementos (caminhos num quadrado −1..1) */
  function simbolo(x, tipo, r, cor, k) {
    x.save(); x.scale(r, r); x.lineWidth = 2.2 * k / r; x.strokeStyle = cor; x.fillStyle = cor; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath();
    switch (tipo) {
      case 'chamas': x.moveTo(0, 1); x.bezierCurveTo(-.9, .8, -.7, -.1, -.1, -1); x.bezierCurveTo(0, -.4, .5, -.4, .35, .05); x.bezierCurveTo(.8, -.2, .85, .7, 0, 1); x.fill(); break;
      case 'ondas': x.moveTo(0, -1); x.bezierCurveTo(.6, -.2, .8, .2, .8, .45); x.arc(0, .45, .8, 0, Math.PI); x.bezierCurveTo(-.8, .2, -.6, -.2, 0, -1); x.fill(); break;
      case 'pedras': x.moveTo(-1, .8); x.lineTo(-.35, -.55); x.lineTo(-.05, -.1); x.lineTo(.35, -.85); x.lineTo(1, .8); x.closePath(); x.fill(); break;
      case 'ventos': for (let j = 0; j < 3; j++) { const y = -.55 + j * .55, w = j === 1 ? 1 : .75; x.moveTo(-1, y); x.lineTo(w * .55, y); x.arc(w * .55, y - .25, .25, Math.PI / 2, -Math.PI * .9, true); } x.stroke(); break;
      case 'raios': x.moveTo(.25, -1); x.lineTo(-.55, .15); x.lineTo(-.02, .15); x.lineTo(-.3, 1); x.lineTo(.6, -.25); x.lineTo(.05, -.25); x.closePath(); x.fill(); break;
      case 'sol': x.arc(0, 0, .42, 0, TAU); x.fill(); x.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; x.moveTo(Math.cos(a) * .62, Math.sin(a) * .62); x.lineTo(Math.cos(a) * .98, Math.sin(a) * .98); } x.stroke(); break;
      case 'espinhos': x.arc(0, 0, .9, .35 * Math.PI, 1.65 * Math.PI); x.arc(.35, 0, .7, 1.55 * Math.PI, .45 * Math.PI, true); x.closePath(); x.fill(); break;
      case 'estrelas': for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, rr = j % 2 ? .32 : 1; x.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); } x.closePath(); x.fill(); break;
      default: x.arc(0, 0, .8, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, .3, 0, TAU); x.fill();
    }
    x.restore();
  }
  /* partículas que saem do aro para fora (brasas, bolhas, pólen...) */
  function particulas(x, c, k, n, vel, cor, tam, t, opc) {
    opc = opc || {};
    for (let i = 0; i < n; i++) {
      const p = fr(t * vel + rnd(i * 7.3 + (opc.sem || 0))), a = rnd(i * 3.1 + 1) * TAU + (opc.gira || 0) * p, r0 = (opc.r0 || R2) * k, r = r0 + p * (opc.dist || 46) * k;
      const px = c + Math.cos(a) * r + (opc.ondula ? Math.sin(p * TAU * 2 + i) * opc.ondula * k : 0), py = c + Math.sin(a) * r - (opc.sobe ? p * opc.sobe * k : 0);
      const folga = (c - Math.max(Math.abs(px-c), Math.abs(py-c))) / k;
      x.globalAlpha = vida(p) * (opc.alfa || 1) * Math.max(0, Math.min(1, (folga-4)/12)); x.beginPath(); x.arc(px, py, (tam + rnd(i) * tam) * k * (opc.encolhe ? 1 - p * .6 : 1), 0, TAU); x.fillStyle = cor; x.fill();
    }
    x.globalAlpha = 1;
  }
  /* brilho que corre pelo aro (reflexo do metal) */
  function reflexo(x, c, k, t, cor, vezes) {
    for (let j = 0; j < (vezes || 1); j++) {
      const a = TAU * (t + j / (vezes || 1)) - Math.PI / 2;
      x.save(); x.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 14; s++) { x.beginPath(); x.arc(c, c, (R2 - 1) * k, a - s * .035, a - s * .035 - .035, true); x.strokeStyle = hex(cor, .5 * (1 - s / 14)); x.lineWidth = 3.2 * k; x.stroke(); }
      x.restore();
    }
  }
  /* cintilar das pedras engastadas */
  function cintila(x, c, k, t, comSelo) {
    const r = (R1 + R2) / 2 * k;
    [-90, 0, 180, ...(comSelo ? [] : [90]), -45, -135, 45, 135].forEach((g, i) => {
      const v = Math.max(0, sinT(t, 1, i * .37)); if (v < .55) return; const a = (v - .55) / .45, tt = g * Math.PI / 180, px = c + Math.cos(tt) * r, py = c + Math.sin(tt) * r, L = (i < 4 ? 14 : 9) * k * a;
      x.save(); x.globalCompositeOperation = 'lighter'; x.translate(px - 3 * k, py - 3 * k); x.rotate(Math.PI / 4 * a);
      const g2 = x.createRadialGradient(0, 0, 0, 0, 0, L); g2.addColorStop(0, '#ffffffee'); g2.addColorStop(1, '#ffffff00'); x.fillStyle = g2;
      x.beginPath(); x.moveTo(0, -L); x.lineTo(L * .14, 0); x.lineTo(0, L); x.lineTo(-L * .14, 0); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(-L, 0); x.lineTo(0, L * .14); x.lineTo(L, 0); x.lineTo(0, -L * .14); x.closePath(); x.fill(); x.restore();
    });
  }
  /* anel com os símbolos do elemento girando em volta da moldura (pedido do dono: "o símbolo do vento girando em volta") */
  function orbita(x, c, k, t, est, n, dir) {
    const R = (R2 + 32) * k, giro = TAU * t * (dir || 1);
    x.save(); x.globalCompositeOperation = 'lighter';
    x.beginPath(); x.arc(c, c, R, 0, TAU); x.strokeStyle = hex(est.luz, .22); x.lineWidth = 1.2 * k; x.setLineDash([2 * k, 6 * k]); x.lineDashOffset = -t * 64 * k; x.stroke(); x.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const a = giro + i / n * TAU - Math.PI / 2;
      // rastro do símbolo
      for (let s = 1; s <= 10; s++) { x.beginPath(); x.arc(c, c, R, a - s * .045 * (dir || 1), a - (s - 1) * .045 * (dir || 1), (dir || 1) < 0); x.strokeStyle = hex(est.luz, .4 * (1 - s / 10)); x.lineWidth = (5 - s * .35) * k; x.stroke(); }
      x.save(); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); x.rotate(a + Math.PI / 2);
      const gl = x.createRadialGradient(0, 0, 0, 0, 0, 20 * k); gl.addColorStop(0, hex(est.luz, .75)); gl.addColorStop(1, hex(est.luz, 0)); x.fillStyle = gl; x.beginPath(); x.arc(0, 0, 20 * k, 0, TAU); x.fill();
      simbolo(x, est.enf, 12 * k, '#ffffff', k); x.restore();
    }
    x.restore();
  }
  /* efeitos de cada estilo: (x, c, k, est, t, fase) */
  const EFX = {
    chamas(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        volta(x, c, 22, i => { const h = (30 + 26 * Math.abs(sinT(t, 2, rnd(i)))) * k, cv = sinT(t, 3, rnd(i + 4)) * 6 * k; lingua(x, R2 * k - 4 * k, h, 6.5 * k, cv);
          const g = x.createLinearGradient(0, -R2 * k, 0, -R2 * k - h); g.addColorStop(0, '#ff5a0acc'); g.addColorStop(.6, '#ffb020aa'); g.addColorStop(1, '#fff2b000'); x.fillStyle = g; x.fill(); }, .07);
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 46, 1, '#ffb040', 1.65, t, { dist: 45, sobe: 19, ondula: 4, encolhe: true }); x.restore();
        orbita(x, c, k, t, est, 2, 1);
      }
    },
    ondas(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        x.save(); x.translate(c, c); x.rotate(TAU * t / 12); x.translate(-c, -c);
        volta(x, c, 12, () => { const b = (R2 + 12) * k; x.beginPath(); x.arc(0, -b, 10 * k, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = '#e8f8ffaa'; x.lineWidth = 2 * k; x.stroke(); });
        x.restore();
      } else {
        particulas(x, c, k, 34, 1, '#d8f4ff', 2, t, { dist: 38, sobe: 22, ondula: 5, alfa: .8 });
        x.save(); x.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const p = fr(t + j / 3); x.beginPath(); x.arc(c, c, (R2 + 4 + p * 40) * k, 0, TAU); x.strokeStyle = hex('#7ac8ff', .35 * (1 - p)); x.lineWidth = 2 * k; x.stroke(); } x.restore();
        orbita(x, c, k, t, est, 3, -1);
      }
    },
    pedras(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      for (let i = 0; i < 9; i++) { const a = TAU * (t + i / 9) - Math.PI / 2, R = (R2 + 32 + (i % 3) * 6) * k; x.save(); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); x.rotate(TAU * t * (i % 2 ? 2 : -2) + i);
        const s = (4 + (i % 3) * 2) * k; x.beginPath(); x.moveTo(-s, -s * .4); x.lineTo(-s * .2, -s); x.lineTo(s, -s * .3); x.lineTo(s * .6, s); x.lineTo(-s * .7, s * .6); x.closePath();
        const g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#e8d8a8'); g.addColorStop(1, '#3a2a12'); x.fillStyle = g; x.fill(); x.strokeStyle = '#140c04'; x.lineWidth = .8 * k; x.stroke(); x.restore(); }
      particulas(x, c, k, 24, 1, '#c8b080', 1, t, { dist: 30, alfa: .6 });
      volta(x, c, 9, i => { const v = Math.max(0, sinT(t, 1, i / 9)); x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(0, -(R2 + 22) * k, 0, 0, -(R2 + 22) * k, 22 * k); g.addColorStop(0, hex('#ffcf6b', .5 * v)); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(0, -(R2 + 22) * k, 22 * k, 0, TAU); x.fill(); x.restore(); }, Math.PI / 9);
    },
    ventos(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        for (let i = 0; i < 6; i++) { const a = TAU * (t * 2 + i / 6), R = (R2 + 14 + (i % 2) * 10) * k; x.beginPath(); x.arc(c, c, R, a, a + 1.1); x.strokeStyle = hex('#e8ffff', .45); x.lineWidth = (2.5 - (i % 2)) * k; x.lineCap = 'round'; x.stroke(); }
      } else {
        x.save(); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) { const p = fr(t * 2 + rnd(i)), a = TAU * (p + rnd(i + 9)), R = (R2 + 8 + rnd(i + 3) * 40) * k; x.beginPath(); x.arc(c, c, R, a, a + .25 + rnd(i) * .2); x.strokeStyle = hex('#ffffff', .5 * vida(p)); x.lineWidth = 1.3 * k; x.stroke(); }
        x.restore();
        // folhinhas levadas pelo vento
        for (let i = 0; i < 8; i++) { const a = TAU * (t * 2 + i / 8), R = (R2 + 20 + Math.sin(i * 2.1) * 12) * k; x.save(); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); x.rotate(TAU * t * 4 + i); x.beginPath(); x.ellipse(0, 0, 4.5 * k, 2 * k, 0, 0, TAU); x.fillStyle = i % 2 ? '#bff5dc' : '#8ad8d8'; x.fill(); x.restore(); }
        orbita(x, c, k, t, est, 3, 1);
      }
    },
    raios(x, c, k, est, t, fase) {
      const slot = Math.floor(t * 12) % 12;
      if (fase === 'tras') {
        x.save(); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 10; i++) { if (rnd(i * 31 + slot * 7) < .55) continue; x.globalAlpha = vida(fr(t*12)) ** .65; const a = i / 10 * TAU + rnd(i + slot) * .3; x.save(); x.translate(c, c); x.rotate(a); x.translate(0, -R2 * k + 2 * k);
          let px = 0, py = 0; x.beginPath(); x.moveTo(0, 0); for (let j = 0; j < 6; j++) { px += (rnd(i * 13 + j + slot * 5) - .5) * 16 * k; py -= (6 + rnd(i * 3 + j + slot) * 6) * k; x.lineTo(px, py); }
          [[8 * k, '#5a4aff44'], [3 * k, '#b8d8ff'], [1.2 * k, '#fff']].forEach(([w, cor]) => { x.strokeStyle = cor; x.lineWidth = w; x.stroke(); }); x.restore(); }
        x.restore();
      } else {
        x.save(); x.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 2; j++) { const a = TAU * (t * 2 + j / 2); for (let s = 0; s < 18; s++) { const aa = a - s * .03; x.beginPath(); x.arc(c + Math.cos(aa) * (R1 + R2) / 2 * k, c + Math.sin(aa) * (R1 + R2) / 2 * k, (3.5 - s * .17) * k, 0, TAU); x.fillStyle = hex('#cfe8ff', .9 * (1 - s / 18)); x.fill(); } }
        x.globalAlpha = .35 + .3 * Math.abs(sinT(t, 6)); const g = x.createRadialGradient(c, c, R2 * k, c, c, (R2 + 40) * k); g.addColorStop(0, '#8a6aff66'); g.addColorStop(1, '#8a6aff00'); x.fillStyle = g; x.beginPath(); x.arc(c, c, (R2 + 40) * k, 0, TAU); x.arc(c, c, R2 * k, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = 1;
        x.restore();
        orbita(x, c, k, t, est, 2, -1);
      }
    },
    sol(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        x.save(); x.translate(c, c); x.rotate(TAU * t / 16); x.translate(-c, -c);
        volta(x, c, 16, () => { const h = 50 * k, w = 5 * k; x.beginPath(); x.moveTo(-w, -R2 * k); x.lineTo(0, -R2 * k - h); x.lineTo(w, -R2 * k); x.closePath(); const g = x.createLinearGradient(0, -R2 * k, 0, -R2 * k - h); g.addColorStop(0, '#fff6c8cc'); g.addColorStop(1, '#fff6c800'); x.fillStyle = g; x.fill(); }, TAU / 32);
        x.restore();
        x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5 + .5 * sinT(t, 2); const gl = x.createRadialGradient(c, c, R2 * k, c, c, 254 * k); gl.addColorStop(0, '#fff0a066'); gl.addColorStop(1, '#fff0a000'); x.fillStyle = gl; x.beginPath(); x.arc(c, c, 254 * k, 0, TAU); x.fill(); x.restore();
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 30, 1, '#fffbe0', 1.2, t, { dist: 50, alfa: .9 }); x.restore();
        orbita(x, c, k, t, est, 2, 1);
      }
    },
    espinhos(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        for (let i = 0; i < 18; i++) { const p = fr(t + rnd(i)), a = rnd(i + 7) * TAU, r = (R2 + p * 40) * k; x.globalAlpha = vida(p) * .55; const g = x.createRadialGradient(c + Math.cos(a) * r, c + Math.sin(a) * r - p * 14 * k, 0, c + Math.cos(a) * r, c + Math.sin(a) * r - p * 14 * k, (8 + p * 12) * k); g.addColorStop(0, '#2a0a4a'); g.addColorStop(1, '#2a0a4a00'); x.fillStyle = g; x.beginPath(); x.arc(c + Math.cos(a) * r, c + Math.sin(a) * r - p * 14 * k, (8 + p * 12) * k, 0, TAU); x.fill(); }
        x.globalAlpha = 1;
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4 + .35 * sinT(t, 1); const g = x.createRadialGradient(c, c, R1 * k, c, c, (R2 + 30) * k); g.addColorStop(0, '#8a4aff00'); g.addColorStop(.6, '#8a4aff55'); g.addColorStop(1, '#8a4aff00'); x.fillStyle = g; x.beginPath(); x.arc(c, c, (R2 + 30) * k, 0, TAU); x.fill(); x.globalAlpha = 1;
        particulas(x, c, k, 22, 1, '#c8a8ff', 1, t, { dist: 40, gira: -1.2 }); x.restore();
        orbita(x, c, k, t, est, 3, -1);
      }
    },
    estrelas(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      x.save(); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 24; i++) { const v = Math.max(0, sinT(t, 1 + (i % 3), rnd(i))), a = rnd(i + 2) * TAU, r = (R2 + 10 + rnd(i + 5) * 40) * k; if (v < .2) continue; x.save(); x.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); const s = (2 + v * 5) * k; x.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * TAU, rr = j % 2 ? s * .25 : s; x.lineTo(Math.sin(aa) * rr, -Math.cos(aa) * rr); } x.fillStyle = hex('#fff4fc', v); x.fill(); x.restore(); }
      // cometa
      const a = TAU * t - Math.PI / 2, R = (R2 + 36) * k; for (let s = 0; s < 22; s++) { const aa = a - s * .03; x.beginPath(); x.arc(c + Math.cos(aa) * R, c + Math.sin(aa) * R, (4 - s * .16) * k, 0, TAU); x.fillStyle = hex(s % 2 ? '#ff9ae0' : '#ffffff', .9 * (1 - s / 22)); x.fill(); }
      x.restore();
      orbita(x, c, k, t, est, 2, -1);
    },
    contas(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      reflexo(x, c, k, t, est.m[0], 2);
      x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 18, 1, hex(est.luz, 1), 1, t, { dist: 34, alfa: .7 }); x.restore();
    },
    runas(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      // onda de luz que percorre as runas
      x.save(); x.globalCompositeOperation = 'lighter';
      const mid = (R1 + R2) / 2 * k;
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU - Math.PI / 2, d = fr((a + Math.PI / 2) / TAU - t), v = Math.max(0, 1 - Math.min(d, 1 - d) * 6); if (!v) continue;
        const g = x.createRadialGradient(c + Math.cos(a) * mid, c + Math.sin(a) * mid, 0, c + Math.cos(a) * mid, c + Math.sin(a) * mid, 12 * k); g.addColorStop(0, hex(est.luz, .9 * v)); g.addColorStop(1, hex(est.luz, 0)); x.fillStyle = g; x.beginPath(); x.arc(c + Math.cos(a) * mid, c + Math.sin(a) * mid, 12 * k, 0, TAU); x.fill(); }
      particulas(x, c, k, 20, 1, hex(est.luz, 1), 1, t, { dist: 30, sobe: 14, encolhe: true });
      x.restore();
    },
    chifres(x, c, k, est, t, fase) {
      if (fase === 'tras') {
        for (let i = 0; i < 14; i++) { const p = fr(t + rnd(i)), a = rnd(i + 3) * TAU, r = (R2 + p * 36) * k, px = c + Math.cos(a) * r, py = c + Math.sin(a) * r - p * 20 * k; x.globalAlpha = vida(p) * .5; const g = x.createRadialGradient(px, py, 0, px, py, (10 + p * 12) * k); g.addColorStop(0, '#1a0a0a'); g.addColorStop(1, '#1a0a0a00'); x.fillStyle = g; x.beginPath(); x.arc(px, py, (10 + p * 12) * k, 0, TAU); x.fill(); }
        x.globalAlpha = 1;
      } else {
        x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 40, 1, '#ff7a2a', 2, t, { dist: 36, sobe: 18, ondula: 5, encolhe: true });
        // Brasas sobem pelas duas curvas dos chifres.
        for (const lado of [-1, 1]) {
          x.save(); x.translate(c,c); x.rotate(lado*.78); x.translate(0,-(R2-8)*k);
          for (let i=0; i<5; i++) {
            const p=fr(t*2+i/5), q=1-p;
            const u=lado*k*(-18*q*q*p+60*q*p*p+42*p*p*p);
            const v=k*(-90*q*q*p-168*q*p*p-50*p*p*p);
            x.globalAlpha=vida(p); x.beginPath(); x.arc(u,v,4*k,0,TAU);
            x.fillStyle=est.luz; x.shadowColor=est.luz; x.shadowBlur=10*k; x.fill();
          }
          x.restore();
        }
        x.globalAlpha = .3 + .3 * Math.abs(sinT(t, 2)); const g = x.createRadialGradient(c, c, R1 * k, c, c, R2 * k); g.addColorStop(0, '#ff3a0a00'); g.addColorStop(.7, '#ff3a0a55'); g.addColorStop(1, '#ff3a0a00'); x.fillStyle = g; x.beginPath(); x.arc(c, c, R2 * k, 0, TAU); x.fill(); x.restore();
      }
    },
    folhas(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      for (let i = 0; i < 12; i++) { const p = fr(t + rnd(i)), a = TAU * (rnd(i + 1) + p * .35), R = (R2 + 14 + p * 30) * k; x.save(); x.globalAlpha = vida(p); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R + p * 16 * k); x.rotate(TAU * p * 2 + i);
        x.beginPath(); x.moveTo(0, -6 * k); x.quadraticCurveTo(5 * k, 0, 0, 6 * k); x.quadraticCurveTo(-5 * k, 0, 0, -6 * k); x.fillStyle = i % 2 ? '#7ac88a' : '#c8f0b0'; x.fill(); x.restore(); }
      x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 20, 1, '#e8fff0', 1, t, { dist: 36, alfa: .7 }); x.restore();
      reflexo(x, c, k, t, '#ffffff', 1);
    },
    flores(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      for (let i = 0; i < 16; i++) { const p = fr(t + rnd(i)), a = TAU * (rnd(i + 2) + p * .5), R = (R2 + 10 + p * 34) * k; x.save(); x.globalAlpha = vida(p); x.translate(c + Math.cos(a) * R, c + Math.sin(a) * R); x.rotate(TAU * p * 3 + i);
        x.beginPath(); x.ellipse(0, 0, 4 * k, 2.4 * k, 0, 0, TAU); x.fillStyle = ['#ffd8e8', '#fff0b0', '#e8e0ff'][i % 3]; x.fill(); x.restore(); }
      x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 18, 1, '#fff0a0', 1, t, { dist: 30, alfa: .8 }); x.restore();
    },
    louros(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      reflexo(x, c, k, t, '#fff1c4', 2);
      x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 24, 1, '#ffe8a0', 1.1, t, { dist: 40, sobe: 20 }); x.restore();
    },
    presas(x, c, k, est, t, fase) {
      if (fase !== 'frente') return;
      reflexo(x, c, k, t, '#ffffff', 1);
      x.save(); x.globalCompositeOperation = 'lighter'; particulas(x, c, k, 26, 1, hex(est.luz, 1), 1.1, t, { dist: 44, sobe: 24, encolhe: true }); x.restore();
    }
  };
  // Desenho vetorial em unidades de 512 px. O PNG usa o instante inicial.
  function arcana(x, c, k, est, t) {
    x.save(); x.translate(c, c); x.scale(k, k);
    x.lineCap = 'round'; x.lineJoin = 'round';
    const giro = TAU * t, cor = est.luz;
    const repetir = (n, a, fn) => {
      for (let i = 0; i < n; i++) {
        x.save(); x.rotate(a + i * TAU / n); fn(i); x.restore();
      }
    };
    function fio(w, tinta) { x.lineWidth = w; x.strokeStyle = tinta; x.stroke(); }
    function luz(r, tinta) {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, '#fff'); g.addColorStop(.22, tinta); g.addColorStop(1, hex(tinta, 0));
      x.fillStyle = g; x.fillRect(-r, -r, 2*r, 2*r);
    }
    switch (est.enf) {
      case 'eclipse':
        repetir(8, -giro, i => {
          x.translate(0, -225); x.rotate(giro);
          const r = 13 + 3 * Math.cos(giro + i * TAU / 8);
          luz(23, cor);
          x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#190f32'; x.fill(); fio(1.6, cor);
          x.beginPath(); x.arc(0, 0, r, -Math.PI/2, Math.PI/2);
          x.bezierCurveTo(r*Math.sin(giro+i*TAU/8)*1.33, r, r*Math.sin(giro+i*TAU/8)*1.33, -r, 0, -r);
          x.fillStyle = '#fff3db'; x.fill();
        });
        break;
      case 'aurora':
        repetir(3, 0, i => {
          x.beginPath();
          for (let j=0; j<=144; j++) {
            const a = j * TAU / 144;
            const r = 222 + 13*Math.sin(5*a + giro + i*2) + 6*Math.sin(3*a - giro);
            x.lineTo(r*Math.cos(a), r*Math.sin(a));
          }
          const tinta = [cor, '#a88cff', '#6abaff'][i];
          fio(16, hex(tinta,.15)); fio(7, hex(tinta,.6)); fio(2.3, '#e0ffff');
        });
        break;
      case 'gelo':
        repetir(16, 0, i => {
          const h = 31 + 11*Math.sin(giro - i*TAU/8) + (i%2 ? 0 : 12);
          x.translate(0,-196); x.rotate(.09*Math.sin(giro+i));
          x.beginPath(); x.moveTo(-14,0); x.lineTo(-10,-h*.62); x.lineTo(0,-h);
          x.lineTo(10,-h*.65); x.lineTo(14,0); x.closePath();
          x.fillStyle='#397bca'; x.fill(); fio(2,cor);
          x.beginPath(); x.moveTo(0,-h); x.lineTo(10,-h*.65); x.lineTo(-3,0); x.fillStyle='#e8ffff'; x.fill();
          x.translate(0,-h+4); luz(4+7*(h/54)**4,cor);
        });
        break;
      case 'cometa':
        repetir(3, giro, i => {
          const tinta = [cor, '#ff733c', '#fff2ab'][i];
          for(let j=30;j>=0;j--){
            const a = -j*.053, r = 225 + 10*Math.sin(3*a+giro*2);
            x.save(); x.translate(r*Math.cos(a),r*Math.sin(a));
            x.globalAlpha = 1-j/31;
            if (!j) luz(21,tinta);
            else { x.beginPath(); x.arc(0,0,9-j*.28,0,TAU); x.fillStyle=tinta; x.fill(); }
            x.restore();
          }
        });
        break;
      case 'espadas':
        repetir(10,-giro,i=>{
          x.translate(0,-212-7*Math.sin(giro*2+i*TAU/5)); x.rotate(.42);
          x.beginPath(); x.moveTo(-6,0); x.lineTo(0,-32); x.lineTo(6,0); x.closePath();
          x.fillStyle='#dcf9ff'; x.fill(); fio(2,cor);
          x.beginPath(); x.moveTo(0,-32); x.lineTo(6,0); x.lineTo(0,0); x.fillStyle='#4975bb'; x.fill();
          x.beginPath(); x.moveTo(-12,-3); x.lineTo(0,2); x.lineTo(12,-3); fio(5,'#ffe3a3');
          luz(9,cor);
        });
        break;
      case 'sangue':
        repetir(18,0,i=>{
          const p=fr(t+rnd(i*17)), v=vida(p);
          x.translate(0,-196-46*p); x.scale(v,v);
          x.beginPath(); x.moveTo(0,18); x.bezierCurveTo(-4,5,-14,2,-8,-8);
          x.bezierCurveTo(0,-19,18,-6,8,5); x.closePath();
          x.fillStyle='#b50937'; x.fill(); fio(2,cor); x.translate(-3,-5); luz(6,'#ffb19f');
        });
        break;
    }
    x.restore();
  }
  /* camadas fixas: a = ornamentos de trás + sombra + retrato + aro + ornamentos da frente + pedras; b = selo e faixa */
  function preparaAnim(N, o) {
    const c = N / 2, k = N / 512, est = (familias[o.fam] || CLASSICA)[o.est] || EL['Sem Mana'];
    const A = document.createElement('canvas'), B = document.createElement('canvas'); A.width = A.height = B.width = B.height = N;
    pintaPartes(A.getContext('2d'), N, o, est, 'a'); pintaPartes(B.getContext('2d'), N, o, est, 'b');
    const efx = EFX[est.enf] || EFX.contas;
    return (x, t) => {
      x.clearRect(0, 0, N, N); x.lineJoin = 'round';
      if (o.brilho) { const gl = x.createRadialGradient(c, c, R2 * k - 6 * k, c, c, 254 * k), v = .75 + .25 * sinT(t, 1); gl.addColorStop(0, hex(est.luz, .5 * v)); gl.addColorStop(.35, hex(est.luz, .16 * v)); gl.addColorStop(1, hex(est.luz, 0)); x.fillStyle = gl; x.beginPath(); x.arc(c, c, 254 * k, 0, TAU); x.fill(); }
      if (o.fam === 'arc') arcana(x, c, k, est, t);
      else { x.save(); efx(x, c, k, est, t, 'tras'); x.restore(); }
      insignias(x,c,k,o,est,t);
      x.drawImage(A, 0, 0);
      x.save(); efx(x, c, k, est, t, 'frente'); x.restore();
      x.save(); cintila(x, c, k, t, !!o.selo); x.restore();
      // Reflexo colorido percorre as pedras sem passar pelo rosto ou pelo selo.
      x.save(); x.globalCompositeOperation = 'lighter';
      volta(x, c, 8, i => {
        if (o.selo && i === 4) return;
        const pulso = Math.max(0, Math.cos(TAU*(t-i/8))) ** 6;
        if (pulso < .01) return;
        x.translate(0, -(R1+R2)*k/2);
        const r = (i%2 ? 14 : 22)*k;
        const g = x.createRadialGradient(0,0,0,0,0,r);
        g.addColorStop(0,'#fff'); g.addColorStop(.35,est.luz); g.addColorStop(1,hex(est.luz,0));
        x.globalAlpha = .8*pulso; x.fillStyle = g; x.fillRect(-r,-r,r*2,r*2);
      });
      x.restore();
      x.drawImage(B, 0, 0);
    };
  }

  /* ---------- PNG com DPI (Owlbear: o tamanho do token vem do DPI da imagem) ----------
     0.5: DPI = largura da imagem ÷ quadrados (a imagem inteira ocupa 1×1, 2×2 ou 3×3). Antes era o aro = 1 quadrado (ficava 1,26×1,26). */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
  async function pngComDpi(blob, dpi) {
    const b = new Uint8Array(await blob.arrayBuffer()), ppm = Math.round(dpi / 0.0254);
    const dados = new Uint8Array(13); const dv = new DataView(dados.buffer); dados.set([0x70, 0x48, 0x59, 0x73]); dv.setUint32(4, ppm); dv.setUint32(8, ppm); dados[12] = 1;
    const ch = new Uint8Array(21), cv = new DataView(ch.buffer); cv.setUint32(0, 9); ch.set(dados, 4); cv.setUint32(17, CRC(dados));
    // tira pHYs que já exista e põe o novo logo depois do IHDR
    const partes = [b.slice(0, 33)]; let p = 33;
    while (p < b.length) { const len = new DataView(b.buffer, p, 4).getUint32(0), tipo = String.fromCharCode(...b.slice(p + 4, p + 8)); if (tipo !== 'pHYs') partes.push(b.slice(p, p + 12 + len)); p += 12 + len; }
    partes.splice(1, 0, ch);
    return new Blob(partes, { type: 'image/png' });
  }

  /* ---------- WebM com transparência (VP8 + canal alfa) ----------
     O WebCodecs não codifica alfa; então são dois codificadores VP8: um com as cores e outro com a transparência (alfa no plano Y),
     juntos num WebM onde o alfa vai em BlockAdditional (AlphaMode 1), como os vídeos transparentes que o Owlbear e o Chrome tocam. */
  const ebml = (() => {
    const num = (v, n) => { const a = new Uint8Array(n); for (let i = n - 1; i >= 0; i--) { a[i] = v & 255; v = Math.floor(v / 256); } return a; };
    const tam = n => { if (n < 127) return Uint8Array.of(0x80 | n); if (n < 16383) return Uint8Array.of(0x40 | (n >> 8), n & 255); if (n < 2097151) return Uint8Array.of(0x20 | (n >> 16), (n >> 8) & 255, n & 255); const a = num(n, 8); a[0] = 0x01; return a; };
    const junta = arr => { let L = 0; arr.forEach(a => L += a.length); const r = new Uint8Array(L); let o = 0; arr.forEach(a => { r.set(a, o); o += a.length; }); return r; };
    const idB = id => { const a = []; while (id > 0) { a.unshift(id & 255); id = Math.floor(id / 256); } return Uint8Array.from(a); };
    const el = (id, corpo) => { const d = corpo instanceof Uint8Array ? corpo : junta(corpo); return junta([idB(id), tam(d.length), d]); };
    const uint = (id, v) => { let n = 1; while (v >= 2 ** (8 * n) && n < 8) n++; return el(id, num(v, n)); };
    const str = (id, s) => el(id, new TextEncoder().encode(s));
    const flt = (id, v) => { const a = new Uint8Array(8); new DataView(a.buffer).setFloat64(0, v); return el(id, a); };
    return { el, uint, str, flt, junta, num };
  })();
  async function webmAlfa(N, quadro, n, fps, aoProgresso) {
    if (typeof VideoEncoder === 'undefined') throw new Error('sem VideoEncoder');
    const cfg = { codec: 'vp8', width: N, height: N, bitrate: N >= 1000 ? 6e6 : 3e6, framerate: fps };
    if (!(await VideoEncoder.isConfigSupported(cfg)).supported) throw new Error('VP8 indisponível');
    const cores = [], alfas = []; let erro = null;
    const ec = new VideoEncoder({ output: ch => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); cores.push({ d, key: ch.type === 'key', ts: ch.timestamp }); }, error: e => { erro = e; } });
    const ea = new VideoEncoder({ output: ch => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); alfas.push(d); }, error: e => { erro = e; } });
    ec.configure(cfg); ea.configure(Object.assign({}, cfg, { bitrate: cfg.bitrate / 2 }));
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d', { willReadFrequently: true });
    const Y = N * N, buf = new Uint8Array(Y * 1.5); buf.fill(128, Y);
    for (let i = 0; i < n; i++) {
      quadro(x, i / n);
      const ts = Math.round(i * 1e6 / fps), key = i % fps === 0;
      const fc = new VideoFrame(cv, { timestamp: ts, alpha: 'discard' }); ec.encode(fc, { keyFrame: key }); fc.close();
      const px = x.getImageData(0, 0, N, N).data; for (let j = 0, q = 3; j < Y; j++, q += 4) buf[j] = px[q];
      const fa = new VideoFrame(buf, { format: 'I420', codedWidth: N, codedHeight: N, timestamp: ts }); ea.encode(fa, { keyFrame: key }); fa.close();
      if (aoProgresso) aoProgresso((i + 1) / n);
      if (i % 6 === 5) { await new Promise(r => setTimeout(r, 0)); await ec.flush(); await ea.flush(); }
      if (erro) throw erro;
    }
    await ec.flush(); await ea.flush(); ec.close(); ea.close();
    if (erro) throw erro;
    const E = ebml, dur = n * 1000 / fps;
    const cab = E.el(0x1A45DFA3, [E.uint(0x4286, 1), E.uint(0x42F7, 1), E.uint(0x42F2, 4), E.uint(0x42F3, 8), E.str(0x4282, 'webm'), E.uint(0x4287, 4), E.uint(0x4285, 2)]);
    const info = E.el(0x1549A966, [E.uint(0x2AD7B1, 1000000), E.flt(0x4489, dur), E.str(0x4D80, 'Almas Impuras Ficha'), E.str(0x5741, 'Almas Impuras Ficha')]);
    const trilha = E.el(0x1654AE6B, [E.el(0xAE, [E.uint(0xD7, 1), E.uint(0x73C5, 1), E.uint(0x83, 1), E.uint(0x9C, 0), E.str(0x86, 'V_VP8'), E.uint(0x56AA, 0),
      E.el(0xE0, [E.uint(0xB0, N), E.uint(0xBA, N), E.uint(0x53C0, 1)])])]);
    const blocos = cores.map((f, i) => {
      const rel = Math.round(f.ts / 1000), cabB = E.junta([Uint8Array.of(0x81), E.num(rel & 0xFFFF, 2), Uint8Array.of(0)]);
      const parts = [E.el(0xA1, E.junta([cabB, f.d]))];
      if (alfas[i]) parts.push(E.el(0x75A1, [E.el(0xA6, [E.uint(0xEE, 1), E.el(0xA5, alfas[i])])]));
      if (!f.key && i > 0) parts.push(E.el(0xFB, Uint8Array.of(0xFF & -Math.round((f.ts - cores[i - 1].ts) / 1000))));
      return E.el(0xA0, parts);
    });
    const cluster = E.el(0x1F43B675, [E.uint(0xE7, 0), ...blocos]);
    const seg = E.el(0x18538067, [info, trilha, cluster]);
    return new Blob([cab, seg], { type: 'video/webm' });
  }
  /* WebP animado (alternativa sem vídeo): quadros WebP do navegador juntos num arquivo com ANIM/ANMF */
  async function webpAnimado(N, quadro, n, fps, aoProgresso) {
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
    const le = (v, b) => { const a = new Uint8Array(b); for (let i = 0; i < b; i++) a[i] = (v >> (8 * i)) & 255; return a; };
    const chunk = (tipo, d) => { const pad = d.length & 1; const r = new Uint8Array(8 + d.length + pad); r.set(new TextEncoder().encode(tipo)); r.set(le(d.length, 4), 4); r.set(d, 8); return r; };
    const junta = ebml.junta, frames = [], dms = Math.round(1000 / fps);
    for (let i = 0; i < n; i++) {
      quadro(x, i / n);
      const w = new Uint8Array(await (await new Promise(ok => cv.toBlob(ok, 'image/webp', .72))).arrayBuffer());
      const corpo = []; let p = 12; while (p < w.length) { const tipo = String.fromCharCode(...w.slice(p, p + 4)), len = w[p + 4] | w[p + 5] << 8 | w[p + 6] << 16 | w[p + 7] << 24; if (tipo === 'ALPH' || tipo === 'VP8 ' || tipo === 'VP8L') corpo.push(w.slice(p, p + 8 + len + (len & 1))); p += 8 + len + (len & 1); }
      frames.push(chunk('ANMF', junta([le(0, 3), le(0, 3), le(N - 1, 3), le(N - 1, 3), le(dms, 3), Uint8Array.of(2), ...corpo])));
      if (aoProgresso) aoProgresso((i + 1) / n);
      if (i % 4 === 3) await new Promise(r => setTimeout(r, 0));
    }
    const vp8x = chunk('VP8X', junta([Uint8Array.of(0x12, 0, 0, 0), le(N - 1, 3), le(N - 1, 3)]));
    const anim = chunk('ANIM', junta([le(0, 4), le(0, 2)]));
    const corpo = junta([new TextEncoder().encode('WEBP'), vp8x, anim, ...frames]);
    return new Blob([new TextEncoder().encode('RIFF'), le(corpo.length, 4), corpo], { type: 'image/webp' });
  }

  /* ---------- janela ---------- */
  let st = null, fotoAtual = null;
  /* token animado do personagem num canvas (prévia dos efeitos): o que o jogador salvou (S.tkc, "Salvar na ficha"), o último
     estilo baixado ou o padrão do criador. S.tkc = estilo + foto (a imagem é a foto da ficha) | im (outra imagem, reduzida) + salvo.
     Devolve uma função que para a animação. */
  async function anima(cv, N = 240, x0) {
    const { o, b } = await representante(N, x0); cv.width = cv.height = N;
    const leve = document.documentElement.classList.contains('leve'), x = cv.getContext('2d');
    if (b.pronta) { inteira(x, N, o.img); return () => { }; }
    if (leve || (b.salvo && !b.anim)) { desenha(cv, N, o); return () => { }; }
    const q = preparaAnim(N, o); let id = 0, vivo = true;
    const laco = t => { if (!vivo || !cv.isConnected) return; q(x, (t / 1000 / CICLO) % 1); id = requestAnimationFrame(laco); };
    id = requestAnimationFrame(laco);
    return () => { vivo = false; cancelAnimationFrame(id); };
  }
  /* o token que representa a ficha (0.28.0), parado: canvas N × N. Também desenha a pasta "Tokens do APP" do mapa próprio. */
  async function imagem(N = 240) {
    const { o, b } = await representante(N), cv = document.createElement('canvas'); cv.width = cv.height = N;
    if (b.pronta) inteira(cv.getContext('2d'), N, o.img); else desenha(cv, N, o); return cv;
  }
  const inteira = (x, N, i) => { x.clearRect(0, 0, N, N); if (!i) return; const k = Math.min(N / i.naturalWidth, N / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; x.imageSmoothingQuality = 'high'; x.drawImage(i, (N - w) / 2, (N - h) / 2, w, h); };
  /* S.tkc.pronta = imagem de token já feita (im), usada inteira, sem moldura */
  async function representante(N, x = S) {
    const mana = x.f.mana && EL[x.f.mana] ? x.f.mana : 'Sem Mana', b = x.tkc || {};
    const o = { fam: 'el', est: mana, selo: false, classe: temClasse(x), faixa: '', faixaTipo: 'nada', brilho: true, fundo: '#1a0a0e', x: 0, y: 0, z: 1, cel: 1, vida: null, ...b, img: await carregaImg(b.im || x.foto), N };
    if (!b.foto && !b.im) { o.x = o.y = 0; o.z = 1; }
    return { o, b };
  }
  const temClasse = (x = F()) => { const c = (x.cls || []).find(c => CLASSES.includes(c.n)); return c ? c.n : 'Guerreiro'; };
  function carregaImg(src) { return new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
  /* imagem de fora reduzida, na mesma proporção (posição e zoom continuam valendo) */
  function reduz(img) {
    const w = img.naturalWidth, h = img.naturalHeight, m = Math.max(w, h);
    return poupaIm(N => { const k = N / m, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); return c; }, m);
  }
  /* de quem é o token aberto no criador: a ficha aberta ou o rascunho da criação de personagem (`de`), que não se grava aqui */
  let de = null; const F = () => de || S;
  function guarda(salvo) {
    const { img, N, fmt, im, salvo: _, ...resto } = st, foto = !!img && img === fotoAtual;
    F().tkc = { ...resto, foto, ...(img && !foto ? { im: reduz(img) } : {}), ...(salvo ? { salvo: true } : {}) };
    if (!de) save();
  }
  /* x = rascunho: o token pronto fica em x.tkc. Devolve a janela */
  async function abrir(x) {
    de = x || null;
    const mana = F().f.mana && EL[F().f.mana] ? F().f.mana : 'Sem Mana';
    fotoAtual = await carregaImg(F().foto);
    st = { fam: 'el', est: mana, selo: false, classe: temClasse(), faixa: '', faixaTipo: 'nada', brilho: true, fundo: '#1a0a0e', x: 0, y: 0, z: 1, img: fotoAtual, N: 1024, anim: false, fmt: 'webm', cel: 1, vida: null };
    /* volta com o token salvo na ficha */
    const sv = F().tkc && F().tkc.salvo && !F().tkc.pronta ? F().tkc : null;
    if (sv) {
      const { im, salvo, foto, ...e } = sv; Object.assign(st, e);
      if (!familias[st.fam]) st.fam = 'el';
      st.img = im ? await carregaImg(im) : fotoAtual;
      if (!im && !foto) { st.x = st.y = 0; st.z = 1; }
      if (st.anim) st.N = 512;
    }
    modal(`<h2 class="titulo">Token do personagem</h2><p class="nt">${de ? '' : 'Para o Owlbear Rodeo: baixe e arraste para a cena (o token inteiro ocupa 1 quadrado). '}Arraste o retrato para mover; pinça ou roda para o zoom.</p>
      <div class="ch tk-tipo">${[['n', 'Normal'], ['a', 'Animado']].map(([k, n]) => `<button data-tkt="${k}" class="${k === 'n' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="tk-prev"><canvas id="tkcv" width="512" height="512" aria-label="Prévia do token"></canvas></div>
      <div class="g g2"><label class="btn arq">Outra imagem<input type="file" id="tkimg" accept="image/*" hidden></label><button class="btn o" id="tkfoto"${F().foto ? '' : ' disabled'}>Foto da ficha</button></div>
      <label>Zoom</label><input type="range" id="tkz" min="100" max="400" value="100">
      <label>Moldura</label><div class="ch tk-fam">${[['el', 'Elementos'], ['raca', 'Raças'], ['cla', 'Clássicas'], ['arc', 'Arcanas'], ['classe', 'Classes'], ['pal', 'Paladino · Divindades']].map(([k, n]) => `<button data-tkf="${k}" class="${k === 'el' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="tk-ests" id="tkests"></div>
      <div class="g g2" style="margin-top:8px"><label class="tk-tg"><input type="checkbox" id="tksel"> Selo da classe</label><select id="tkcl">${CLASSES.map(c => `<option${c === st.classe ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="g g2"><label class="tk-tg"><input type="checkbox" id="tkbri" checked> Brilho</label><select id="tkfx"><option value="nada">Sem faixa</option><option value="nome">Faixa: nome</option><option value="raca">Faixa: raça</option><option value="livre">Faixa: escrever</option></select></div>
      <input id="tkfxt" placeholder="Texto da faixa" hidden>
      <div class="g g2"><label class="tk-tg">Fundo <input type="color" id="tkbg" value="#1a0a0e"></label><select id="tkn"><option value="1024">1024 px (alta resolução)</option><option value="512">512 px</option></select></div>
      <div class="g g2"><select id="tkcel"><option value="1">Ocupa 1×1 na grade</option><option value="2">Ocupa 2×2 (grande)</option><option value="3">Ocupa 3×3 (enorme)</option></select><label class="tk-tg"><input type="checkbox" id="tkvida"> Barra de vida</label></div>
      <p class="nt" id="tkobr">No Owlbear: depois de importar, abra o token em <b>Edit Defaults</b>, toque no botão de grade (canto de baixo, à direita) e ajuste a grade para ocupar o token inteiro (1×1, ou 2×2/3×3 se escolheu). Ele guarda o ajuste para esse personagem.</p>
      <div class="g tk-animop" hidden><select id="tkfmt"><option value="webm">Vídeo WebM transparente (Owlbear)</option><option value="webp">WebP animado</option></select>
        <p class="nt">Animação de 3 s que se repete sem emenda. No Owlbear, o vídeo entra como token animado; se o tamanho não vier certo, ajuste para 1×1 na importação.</p></div>
      ${VER ? '' : `<button class="btn" id="tksalva" style="width:100%;margin-top:10px">${de ? 'Usar este token' : 'Salvar na ficha'}</button><p class="nt">Este passa a ser o token que representa o personagem: aparece na ficha, no mapa e na prévia de Criar efeito.</p>`}
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Fechar</button><button class="btn main" id="tkok">Baixar PNG</button></div>`);
    const m = $('#modal'); m.classList.add('tk-modal');
    const normal = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    function patrono() {
      for(const nome of [...(Array.isArray(F().dv?.d) ? F().dv.d : []), F().f.div]){
        const v=normal(nome);
        const encontrado=Object.keys(DIVINAS).find(d=>v===normal(d) || v.startsWith(normal(d)+','));
        if(encontrado) return encontrado;
        if(v==='luz') return 'Deus da Luz';
      }
      return Object.keys(DIVINAS).find(d=>DIVINAS[d].enf===EL[mana].enf) || 'Aqua';
    }
    function escolher(estilo) {
      st.est=estilo;
      if(st.fam==='pal' || st.fam==='classe'){
        st.classe=st.fam==='pal' ? 'Paladino' : estilo;
        $('#tkcl').value=st.classe;
      }
      ests(); pinta();
    }
    const ests = () => { const L = familias[st.fam]; if (!L[st.est]) st.est = Object.keys(L)[0];
      $('#tkests').innerHTML = Object.keys(L).map(n => `<button data-tke="${esc(n)}" class="${n === st.est ? 'on' : ''}"><i style="background:radial-gradient(circle at 35% 30%,${L[n].m[0]},${L[n].m[1]} 45%,${L[n].m[3]})"></i>${esc(n)}</button>`).join(''); };
    const faixaTxt = () => st.faixaTipo === 'nome' ? nomeDe(F()) : st.faixaTipo === 'raca' ? (F().f.raca || '') : st.faixaTipo === 'livre' ? $('#tkfxt').value.trim() : '';
    let raf = 0, quadro = null;
    const previa = $('#tkcv');
    const laco = agora => { const cv = previa; if (!cv.isConnected || !st.anim || !quadro) { raf = 0; return; } quadro(cv.getContext('2d'), (agora / 1000 / CICLO) % 1); raf = requestAnimationFrame(laco); };
    const pinta = () => { st.faixa = faixaTxt();
      if (st.anim) { quadro = preparaAnim(512, st); if (!raf) raf = requestAnimationFrame(laco); }
      else { quadro = null; desenha($('#tkcv'), 512, st); } };
    const rotulo = () => { $('#tkok').textContent = st.anim ? (st.fmt === 'webm' ? 'Baixar vídeo' : 'Baixar WebP') : 'Baixar PNG'; };
    if (sv) {
      m.querySelectorAll('[data-tkf]').forEach(b => b.classList.toggle('on', b.dataset.tkf === st.fam));
      m.querySelectorAll('[data-tkt]').forEach(b => b.classList.toggle('on', (b.dataset.tkt === 'a') === !!st.anim));
      m.querySelector('.tk-animop').hidden = !st.anim;
      $('#tkz').value = Math.round(st.z * 100); $('#tksel').checked = st.selo; $('#tkcl').value = st.classe; $('#tkbri').checked = st.brilho;
      $('#tkfx').value = st.faixaTipo; $('#tkfxt').hidden = st.faixaTipo !== 'livre'; $('#tkfxt').value = st.faixaTipo === 'livre' ? st.faixa : '';
      $('#tkbg').value = st.fundo; $('#tkn').value = String(st.N); $('#tkcel').value = String(st.cel);
      if (st.vida) { const a = parseFloat(F().f.pv) || 0; st.vida = { a, m: parseFloat(F().f.pvm) || a || 1 }; $('#tkvida').checked = true; }
      rotulo();
    }
    ests(); pinta();
    const bs = $('#tksalva'); if (bs) bs.onclick = () => { guarda(true); if (de) return fecharModal(); mostra(); tt(st.anim ? 'Token animado salvo na ficha.' : 'Token salvo na ficha (parado). Para ele se mexer, escolha Animado.'); };
    m.addEventListener('click', e => {
      const f = e.target.closest('[data-tkf]');
      if (f) {
        if(st.fam===f.dataset.tkf) return;
        st.fam=f.dataset.tkf;
        m.querySelectorAll('[data-tkf]').forEach(b => b.classList.toggle('on', b === f));
        if(st.fam==='classe') escolher(temClasse());
        else if(st.fam==='pal') escolher(patrono());
        else { st.classe=temClasse(); $('#tkcl').value=st.classe; ests(); pinta(); }
        return;
      }
      const t = e.target.closest('[data-tke]'); if (t) { escolher(t.dataset.tke); return; }
      const tp = e.target.closest('[data-tkt]'); if (tp) { st.anim = tp.dataset.tkt === 'a'; m.querySelectorAll('[data-tkt]').forEach(b => b.classList.toggle('on', b === tp)); m.querySelector('.tk-animop').hidden = !st.anim;
        if (st.anim && st.N > 512) { st.N = 512; $('#tkn').value = '512'; } rotulo(); pinta(); return; }
    });
    $('#tkfoto').onclick = async () => { st.img = fotoAtual = await carregaImg(F().foto); st.x = st.y = 0; st.z = 1; $('#tkz').value = 100; pinta(); };
    $('#tkimg').onchange = async e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); st.img = await carregaImg(u); st.x = st.y = 0; st.z = 1; $('#tkz').value = 100; pinta(); };
    $('#tkz').oninput = e => { st.z = +e.target.value / 100; pinta(); };
    $('#tksel').onchange = e => { st.selo = e.target.checked; pinta(); };
    $('#tkcl').onchange = e => { st.classe = e.target.value; pinta(); };
    $('#tkbri').onchange = e => { st.brilho = e.target.checked; pinta(); };
    $('#tkfx').onchange = e => { st.faixaTipo = e.target.value; $('#tkfxt').hidden = st.faixaTipo !== 'livre'; pinta(); };
    $('#tkfxt').oninput = pinta;
    $('#tkbg').oninput = e => { st.fundo = e.target.value; pinta(); };
    $('#tkn').onchange = e => { st.N = +e.target.value; };
    $('#tkfmt').onchange = e => { st.fmt = e.target.value; rotulo(); };
    $('#tkcel').onchange = e => { st.cel = +e.target.value; };
    $('#tkvida').onchange = e => { const a = parseFloat(F().f.pv) || 0, m = parseFloat(F().f.pvm) || a || 1; st.vida = e.target.checked ? { a, m } : null; if (e.target.checked && !F().f.pv) tt('Preencha os PV na ficha para a barra mostrar a vida.'); pinta(); };
    // arrastar e pinça na prévia
    const cv = $('#tkcv'), toques = new Map(); let pin = null;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); toques.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (toques.size === 2) { const [a, b] = [...toques.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.z }; } });
    cv.addEventListener('pointermove', e => { if (!toques.has(e.pointerId)) return; const an = toques.get(e.pointerId), r = cv.getBoundingClientRect(); toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size >= 2 && pin) { const [a, b] = [...toques.values()]; st.z = Math.min(4, Math.max(1, pin.z * Math.hypot(a.x - b.x, a.y - b.y) / (pin.d || 1))); $('#tkz').value = Math.round(st.z * 100); }
      else { const esc2 = r.width * R1 / 512; st.x += (e.clientX - an.x) / esc2; st.y += (e.clientY - an.y) / esc2; } pinta(); });
    const solta = e => { toques.delete(e.pointerId); if (toques.size < 2) pin = null; };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    cv.addEventListener('wheel', e => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); $('#tkz').value = Math.round(st.z * 100); pinta(); }, { passive: false });
    $('#tkok').onclick = baixar; return m;
  }
  /* tamanho do arquivo (o Owlbear não lê o DPI: o jogador ajusta a grade em Edit Defaults) */
  const tamanho = () => st.N;
  let gerando = false;
  async function baixar() {
    if (gerando) return;
    st.faixa = st.faixaTipo === 'livre' ? $('#tkfxt').value.trim() : st.faixa;
    const base = 'Token - ' + (nomeDe(F()).replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'personagem'), bt = $('#tkok'), txt = bt.textContent;
    try {
      gerando = true; bt.disabled = true;
      /* sem um token salvo pelo jogador, o último baixado vale para a prévia dos efeitos (efeitos.js) */
      if (!VER && !(F().tkc && F().tkc.salvo)) guarda(false);
      if (!st.anim) {
        const N = tamanho(); const cv = document.createElement('canvas'); desenha(cv, N, st);
        const blob = await pngComDpi(await new Promise(ok => cv.toBlob(ok, 'image/png')), N / (st.cel || 1));
        await salvarArquivo(blob, base + '.png');
      } else {
        const N = tamanho(), q = preparaAnim(N, st), n = CICLO * QPS, prog = p => { bt.textContent = 'Gerando… ' + Math.round(p * 100) + '%'; };
        let blob = null, ext = 'webm';
        if (st.fmt === 'webm') { try { blob = await webmAlfa(N, q, n, QPS, prog); } catch (e) { console.warn(e); tt('Este aparelho não gera vídeo; vai em WebP animado.'); } }
        if (!blob) { ext = 'webp'; blob = await webpAnimado(N, q, n, QPS, prog); }
        await salvarArquivo(blob, base + ' (animado).' + ext);
      }
    } catch (e) { console.error(e); tt('Não consegui gerar o token.'); }
    finally { gerando = false; const b2 = $('#tkok'); if (b2) { b2.disabled = false; b2.textContent = txt; } }
  }
  /* botão ao lado da foto da ficha e no modo sessão */
  /* cartão da foto: qual token representa a ficha */
  let para = null, vez = 0;
  async function mostra() {
    const cv = document.getElementById('tkrcv'); if (!cv) return; const b = S.tkc || {}, eu = ++vez, salvo = !!b.salvo; if (para) para(); para = null;
    document.getElementById('tkrt').textContent = b.pronta ? 'A sua imagem, no lugar do token do app.' : salvo ? (b.anim ? 'Token animado do criador.' : 'Token do criador.') : 'Automático: a sua foto com a moldura do elemento.';
    document.getElementById('tkrx').hidden = !salvo; const c = document.getElementById('tkrcel'); c.hidden = !b.pronta; c.value = String(b.cel || 1);
    const p = await anima(cv, 200); if (eu === vez) para = p; else p();
  }
  async function pronta(f) {
    const u = URL.createObjectURL(f), i = await carregaImg(u); URL.revokeObjectURL(u); if (!i) { tt('Não consegui usar essa imagem.'); return; }
    S.tkc = { pronta: true, im: reduz(i), cel: 1, salvo: true }; save(); mostra(); tt('Este é o token de ' + nomeDe(S) + ' agora.');
  }
  function quadro() {
    const fp = document.querySelector('#fh .fotoP'); if (!fp || document.getElementById('tkrep')) return;
    const d = document.createElement('div'); d.id = 'tkrep'; d.className = 'tkrep';
    d.innerHTML = `<canvas id="tkrcv" width="200" height="200" aria-label="Token do personagem"></canvas><div><b>Token do personagem</b><small id="tkrt"></small><div class="g g2"><button type="button" class="btn o" id="tkrc">Montar no criador</button><label class="btn o arq">Usar minha imagem<input type="file" id="tkrf" accept="image/*" hidden></label></div><div class="g g2"><select id="tkrcel" aria-label="Tamanho na grade" hidden><option value="1">Ocupa 1×1</option><option value="2">Ocupa 2×2</option><option value="3">Ocupa 3×3</option></select><button type="button" class="btn o" id="tkrx" hidden>Voltar ao automático</button></div></div>`;
    fp.after(d); d.querySelector('#tkrc').onclick = () => abrir(); d.querySelector('#tkrf').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) pronta(f); };
    d.querySelector('#tkrcel').onchange = e => { S.tkc = { ...S.tkc, cel: +e.target.value }; save(); }; d.querySelector('#tkrx').onclick = () => { delete S.tkc; save(); mostra(); tt('Token automático de novo.'); };
    const r0 = rfoto; rfoto = function () { r0.apply(this, arguments); mostra(); }; mostra();
  }
  function botao() {
    const fp = document.querySelector('#fh .fotoP'); if (!fp || document.getElementById('tkbtn')) return;
    const b = document.createElement('button'); b.id = 'tkbtn'; b.type = 'button'; b.className = 'btn o tk-btn'; b.textContent = 'Token (Owlbear)';
    b.addEventListener('click', () => abrir()); // também na ficha de um amigo (só leitura): o token sai da cópia dela, nada é gravado
    (fp.querySelector('.foto-t') || fp).appendChild(b);
  }
  botao(); quadro();
  window.Token = { async filme(N) { const { o, b } = await representante(N); if (!b.anim || b.pronta || /^((?!chrom|android|firefox).)*safari/i.test(navigator.userAgent)) return null; const q = preparaAnim(N, o), n = CICLO * QPS; try { return await webmAlfa(N, q, n, QPS); } catch (e) { return await webpAnimado(N, q, n, QPS); } }, abrir, desenha, anima, imagem, _prep: preparaAnim, ICONE };
})();

return window.Token;
}
