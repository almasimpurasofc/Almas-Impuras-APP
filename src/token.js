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
  function desenha(cv, N, o) {
    cv.width = cv.height = N; const x = cv.getContext('2d'), c = N / 2, k = N / 512;
    x.clearRect(0, 0, N, N); x.lineJoin = 'round';
    const est = (o.fam === 'el' ? EL : o.fam === 'raca' ? RACA : CLASSICA)[o.est] || EL['Sem Mana'], orn = ORN[est.enf] || ORN.contas;
    if (o.brilho) { const gl = x.createRadialGradient(c, c, R2 * k - 6 * k, c, c, 254 * k); gl.addColorStop(0, hex(est.luz, .5)); gl.addColorStop(.35, hex(est.luz, .16)); gl.addColorStop(1, hex(est.luz, 0)); x.fillStyle = gl; x.beginPath(); x.arc(c, c, 254 * k, 0, TAU); x.fill(); }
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
    if (o.selo) selo(x, c, est, o.classe, k);
    if (o.faixa) faixa(x, c, est, o.faixa, o.selo, k);
  }

  /* ---------- janela ---------- */
  let st = null;
  const temClasse = () => { const c = (S.cls || []).find(c => CLASSES.includes(c.n)); return c ? c.n : 'Guerreiro'; };
  function carregaImg(src) { return new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
  async function abrir() {
    const mana = S.f.mana && EL[S.f.mana] ? S.f.mana : 'Sem Mana';
    st = { fam: 'el', est: mana, selo: true, classe: temClasse(), faixa: '', faixaTipo: 'nada', brilho: true, fundo: '#1a0a0e', x: 0, y: 0, z: 1, img: await carregaImg(S.foto), N: 1024 };
    modal(`<h2 class="titulo">Token do personagem</h2><p class="nt">Para o Owlbear Rodeo: baixe o PNG e arraste para a cena. Arraste o retrato para mover; pinça ou roda para o zoom.</p>
      <div class="tk-prev"><canvas id="tkcv" width="512" height="512" aria-label="Prévia do token"></canvas></div>
      <div class="g g2"><label class="btn arq">Outra imagem<input type="file" id="tkimg" accept="image/*" hidden></label><button class="btn o" id="tkfoto"${S.foto ? '' : ' disabled'}>Foto da ficha</button></div>
      <label>Zoom</label><input type="range" id="tkz" min="100" max="400" value="100">
      <label>Moldura</label><div class="ch tk-fam">${[['el', 'Elementos'], ['raca', 'Raças'], ['cla', 'Clássicas']].map(([k, n]) => `<button data-tkf="${k}" class="${k === 'el' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="tk-ests" id="tkests"></div>
      <div class="g g2" style="margin-top:8px"><label class="tk-tg"><input type="checkbox" id="tksel" checked> Selo da classe</label><select id="tkcl">${CLASSES.map(c => `<option${c === st.classe ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="g g2"><label class="tk-tg"><input type="checkbox" id="tkbri" checked> Brilho</label><select id="tkfx"><option value="nada">Sem faixa</option><option value="nome">Faixa: nome</option><option value="raca">Faixa: raça</option><option value="livre">Faixa: escrever</option></select></div>
      <input id="tkfxt" placeholder="Texto da faixa" hidden>
      <div class="g g2"><label class="tk-tg">Fundo <input type="color" id="tkbg" value="#1a0a0e"></label><select id="tkn"><option value="1024">1024 px (recomendado)</option><option value="512">512 px</option></select></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Fechar</button><button class="btn main" id="tkok">Baixar PNG</button></div>`);
    const m = $('#modal'); m.classList.add('tk-modal');
    const ests = () => { const L = st.fam === 'el' ? EL : st.fam === 'raca' ? RACA : CLASSICA; if (!L[st.est]) st.est = Object.keys(L)[0];
      $('#tkests').innerHTML = Object.keys(L).map(n => `<button data-tke="${esc(n)}" class="${n === st.est ? 'on' : ''}"><i style="background:radial-gradient(circle at 35% 30%,${L[n].m[0]},${L[n].m[1]} 45%,${L[n].m[3]})"></i>${esc(n)}</button>`).join(''); };
    const faixaTxt = () => st.faixaTipo === 'nome' ? nomeDe(S) : st.faixaTipo === 'raca' ? (S.f.raca || '') : st.faixaTipo === 'livre' ? $('#tkfxt').value.trim() : '';
    const pinta = () => { st.faixa = faixaTxt(); desenha($('#tkcv'), 512, st); };
    ests(); pinta();
    m.addEventListener('click', e => {
      const f = e.target.closest('[data-tkf]'); if (f) { st.fam = f.dataset.tkf; m.querySelectorAll('[data-tkf]').forEach(b => b.classList.toggle('on', b === f)); ests(); pinta(); return; }
      const t = e.target.closest('[data-tke]'); if (t) { st.est = t.dataset.tke; ests(); pinta(); return; }
    });
    $('#tkfoto').onclick = async () => { st.img = await carregaImg(S.foto); st.x = st.y = 0; st.z = 1; $('#tkz').value = 100; pinta(); };
    $('#tkimg').onchange = async e => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); st.img = await carregaImg(u); st.x = st.y = 0; st.z = 1; $('#tkz').value = 100; pinta(); };
    $('#tkz').oninput = e => { st.z = +e.target.value / 100; pinta(); };
    $('#tksel').onchange = e => { st.selo = e.target.checked; pinta(); };
    $('#tkcl').onchange = e => { st.classe = e.target.value; pinta(); };
    $('#tkbri').onchange = e => { st.brilho = e.target.checked; pinta(); };
    $('#tkfx').onchange = e => { st.faixaTipo = e.target.value; $('#tkfxt').hidden = st.faixaTipo !== 'livre'; pinta(); };
    $('#tkfxt').oninput = pinta;
    $('#tkbg').oninput = e => { st.fundo = e.target.value; pinta(); };
    $('#tkn').onchange = e => { st.N = +e.target.value; };
    // arrastar e pinça na prévia
    const cv = $('#tkcv'), toques = new Map(); let pin = null;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); toques.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (toques.size === 2) { const [a, b] = [...toques.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.z }; } });
    cv.addEventListener('pointermove', e => { if (!toques.has(e.pointerId)) return; const an = toques.get(e.pointerId), r = cv.getBoundingClientRect(); toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size >= 2 && pin) { const [a, b] = [...toques.values()]; st.z = Math.min(4, Math.max(1, pin.z * Math.hypot(a.x - b.x, a.y - b.y) / (pin.d || 1))); $('#tkz').value = Math.round(st.z * 100); }
      else { const esc2 = r.width * R1 / 512; st.x += (e.clientX - an.x) / esc2; st.y += (e.clientY - an.y) / esc2; } pinta(); });
    const solta = e => { toques.delete(e.pointerId); if (toques.size < 2) pin = null; };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    cv.addEventListener('wheel', e => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); $('#tkz').value = Math.round(st.z * 100); pinta(); }, { passive: false });
    $('#tkok').onclick = baixar;
  }
  async function baixar() {
    const cv = document.createElement('canvas'); st.faixa = st.faixaTipo === 'livre' ? $('#tkfxt').value.trim() : st.faixa; desenha(cv, st.N, st);
    const nome = 'Token - ' + (nomeDe(S).replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'personagem') + '.png';
    const P = window.Capacitor && Capacitor.Plugins;
    try {
      if (P && P.Filesystem && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) {
        const data = cv.toDataURL('image/png').split(',')[1], r = await P.Filesystem.writeFile({ path: nome, data, directory: 'CACHE' });
        if (P.Share) { try { await P.Share.share({ title: nome, files: [r.uri], dialogTitle: 'Salvar ou enviar o token' }); } catch (e) { /* cancelado */ } }
      } else {
        const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }
      tt('Token pronto: arraste o PNG para a cena do Owlbear Rodeo.');
    } catch (e) { tt('Não consegui salvar o token.'); }
  }
  /* botão ao lado da foto da ficha e no modo sessão */
  function botao() {
    const fp = document.querySelector('#fh .fotoP'); if (!fp || document.getElementById('tkbtn')) return;
    const b = document.createElement('button'); b.id = 'tkbtn'; b.type = 'button'; b.className = 'btn o tk-btn'; b.textContent = 'Token (Owlbear)';
    b.addEventListener('click', () => { if (!VER) abrir(); });
    (fp.querySelector('.foto-t') || fp).appendChild(b);
  }
  botao();
  window.Token = { abrir, desenha };
})();
