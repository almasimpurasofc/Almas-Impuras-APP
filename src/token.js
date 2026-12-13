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
    Terra: { m: ['#e8d8a8', '#8a7040', '#3a2a12', '#140c04'], enf: 'pedras', luz: '#c8a860' },
    Ar: { m: ['#f0ffff', '#8ad8d8', '#2a6a70', '#0a2226'], enf: 'ventos', luz: '#aef0f0' },
    Eletricidade: { m: ['#e8e0ff', '#8a6aff', '#2a1a7a', '#0a0626'], enf: 'raios', luz: '#9fd8ff' },
    Luz: { m: ['#fffbe8', '#f0d070', '#a07a20', '#3a2a08'], enf: 'sol', luz: '#fff0a0' },
    Trevas: { m: ['#c8a8ff', '#5a2a9a', '#1a0a3a', '#06020e'], enf: 'espinhos', luz: '#8a4aff' },
    'Criação': { m: ['#ffe0f4', '#c86ae0', '#4a1a6a', '#120620'], enf: 'estrelas', luz: '#ff9ae0' },
    'Sem Mana': { m: ['#f6e3b0', '#c0903e', '#6a4214', '#1e1004'], enf: 'contas', luz: '#f0d08a' }
  };
  const RACA = {
    'Anão': { m: ['#f0c890', '#b0702a', '#5a3008', '#1e0e02'], enf: 'runas', luz: '#ff9a3a' },
    'Demônio': { m: ['#8a7a80', '#2a2228', '#0e0a0e', '#000'], enf: 'chifres', luz: '#ff3a1a', brasa: true },
    Elfo: { m: ['#ffffff', '#c8d4e0', '#6a7a8a', '#1e2630'], enf: 'folhas', luz: '#bff5dc' },
    Halfling: { m: ['#e8c89a', '#9a6a3a', '#4a2a10', '#1a0c04'], enf: 'flores', luz: '#ffd27a' },
    Humano: { m: ['#fff1c4', '#d9a94e', '#7a4f18', '#2a1806'], enf: 'louros', luz: '#f0d08a' },
    'Meio-Demônio': { m: ['#e0b060', '#7a4a1a', '#2a1006', '#0a0402'], enf: 'chifres', luz: '#ff6a2a', brasa: true },
    'Meio-Elfo': { m: ['#fff6e0', '#d8c8a0', '#7a6a4a', '#221c12'], enf: 'folhas', luz: '#f0e0a0' },
    'Meio-Orc': { m: ['#c8ccd0', '#6a6e72', '#2a2c2e', '#0a0b0c'], enf: 'presas', luz: '#c8f0a0' },
    Orc: { m: ['#f0e8d0', '#a89a7a', '#4a4232', '#14120c'], enf: 'presas', luz: '#9ae070', osso: true }
  };
  const CLASSICA = {
    Ouro: { m: ['#fff1c4', '#d9a94e', '#7a4f18', '#2a1806'], enf: 'contas', luz: '#f0d08a' },
    Prata: { m: ['#ffffff', '#c0c8d0', '#5a6470', '#141a20'], enf: 'contas', luz: '#e0f0ff' },
    'Carmesim': { m: ['#ffb0a0', '#b01a2a', '#4a0610', '#14020a'], enf: 'contas', luz: '#ff5a6a' },
    'Ferro rúnico': { m: ['#b8bcc0', '#5a5e62', '#24262a', '#0a0b0c'], enf: 'runas', luz: '#6ad8ff' }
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

  /* ---------- desenho ---------- */
  function metal(x, c, r1, r2, m) {
    const g = x.createRadialGradient(c - r2 * .3, c - r2 * .4, r1 * .2, c, c, r2);
    g.addColorStop(0, m[0]); g.addColorStop(.45, m[1]); g.addColorStop(.8, m[2]); g.addColorStop(1, m[3]); return g;
  }
  function anel(x, c, r1, r2, est) {
    x.save(); x.beginPath(); x.arc(c, c, r2, 0, TAU); x.arc(c, c, r1, 0, TAU, true); x.closePath();
    const g = x.createLinearGradient(0, 0, 0, c * 2); g.addColorStop(0, est.m[0]); g.addColorStop(.35, est.m[1]); g.addColorStop(.7, est.m[2]); g.addColorStop(1, est.m[1]);
    x.fillStyle = g; x.fill();
    if (est.osso) { x.globalAlpha = .25; x.fillStyle = '#fff8e0'; x.fill(); x.globalAlpha = 1; }
    // bisel: filetes claros e escuros nas bordas
    [[r2 - 1, est.m[0], 2], [r2 + 1, '#000', 2.5], [r1 + 1, '#000', 2.5], [r1 - 1, est.m[0], 1.5]].forEach(([r, cor, w]) => { x.beginPath(); x.arc(c, c, r, 0, TAU); x.strokeStyle = cor; x.lineWidth = w * c / 256; x.stroke(); });
    x.restore();
  }
  const volta = (x, c, n, f) => { for (let i = 0; i < n; i++) { x.save(); x.translate(c, c); x.rotate(i / n * TAU); f(i); x.restore(); } };
  function enfeites(x, c, r1, r2, est) {
    const kc = c / 256, k = kc * 1.45, mid = (r1 + r2) / 2, w = r2 - r1;
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    const ouro = metal(x, c, r1, r2 + 30 * k, est.m);
    switch (est.enf) {
      case 'chamas': volta(x, c, 18, i => { const h = (i % 2 ? 20 : 30) * k; x.beginPath(); x.moveTo(-8 * k, -r2 + 2 * k); x.quadraticCurveTo(-9 * k, -r2 - h * .6, 0, -r2 - h); x.quadraticCurveTo(9 * k, -r2 - h * .6, 8 * k, -r2 + 2 * k); x.closePath();
        const g = x.createLinearGradient(0, -r2, 0, -r2 - h); g.addColorStop(0, '#ff5a1a'); g.addColorStop(.6, '#ffb030'); g.addColorStop(1, '#fff0a0'); x.fillStyle = g; x.fill(); }); break;
      case 'ondas': volta(x, c, 16, () => { x.beginPath(); x.arc(0, -mid, w * .42, Math.PI * .1, Math.PI * .9); x.strokeStyle = '#e8f8ff'; x.lineWidth = 3 * k; x.stroke(); x.beginPath(); x.arc(0, -r2 - 3 * k, 6 * k, Math.PI, TAU); x.fillStyle = '#7ac8ff'; x.fill(); }); break;
      case 'pedras': volta(x, c, 14, i => { x.beginPath(); const a = 9 * k + (i % 3) * 2 * k; x.moveTo(-a, -r2 + 3 * k); x.lineTo(-a * .7, -r2 - a * .9); x.lineTo(a * .6, -r2 - a); x.lineTo(a, -r2 + 3 * k); x.closePath(); x.fillStyle = i % 2 ? '#7a6a4a' : '#5a4a30'; x.fill(); x.strokeStyle = '#1a1208'; x.lineWidth = 1.5 * k; x.stroke();
        x.beginPath(); x.moveTo(-a * .2, -r2 - a * .2); x.lineTo(a * .1, -r2 - a * .6); x.strokeStyle = '#c8b080'; x.lineWidth = k; x.stroke(); }); break;
      case 'ventos': volta(x, c, 10, () => { x.beginPath(); x.arc(0, -r2 - 6 * k, 10 * k, Math.PI * .9, Math.PI * 2.4); x.strokeStyle = '#e8ffff'; x.lineWidth = 3 * k; x.stroke(); x.beginPath(); x.arc(0, -mid, w * .3, Math.PI * 1.2, Math.PI * 1.8); x.strokeStyle = '#ffffffaa'; x.lineWidth = 2 * k; x.stroke(); }); break;
      case 'raios': volta(x, c, 12, i => { x.beginPath(); const s = i % 2 ? 1 : -1; x.moveTo(0, -r2 + 2 * k); x.lineTo(5 * k * s, -r2 - 9 * k); x.lineTo(-3 * k * s, -r2 - 11 * k); x.lineTo(3 * k * s, -r2 - 24 * k); x.strokeStyle = '#d8f0ff'; x.shadowColor = '#7ab8ff'; x.shadowBlur = 8 * k; x.lineWidth = 3 * k; x.stroke(); }); break;
      case 'sol': volta(x, c, 24, i => { const h = (i % 2 ? 14 : 26) * k; x.beginPath(); x.moveTo(-5 * k, -r2 + 1 * k); x.lineTo(0, -r2 - h); x.lineTo(5 * k, -r2 + 1 * k); x.closePath(); const g = x.createLinearGradient(0, -r2, 0, -r2 - h); g.addColorStop(0, '#f0c050'); g.addColorStop(1, '#fffbe0'); x.fillStyle = g; x.fill(); }); break;
      case 'espinhos': volta(x, c, 20, i => { const h = (i % 2 ? 14 : 22) * k; x.beginPath(); x.moveTo(-4 * k, -r2 + 2 * k); x.quadraticCurveTo(1 * k, -r2 - h * .5, 6 * k, -r2 - h); x.quadraticCurveTo(2 * k, -r2 - h * .3, 4 * k, -r2 + 2 * k); x.closePath(); x.fillStyle = '#2a0a4a'; x.fill(); x.strokeStyle = '#a070ff'; x.lineWidth = 1.2 * k; x.stroke(); }); break;
      case 'estrelas': volta(x, c, 12, i => { const y = -r2 - 9 * k, s = (i % 2 ? 6 : 10) * k; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, rr = j % 2 ? s * .35 : s; x.lineTo(Math.sin(a) * rr, y - Math.cos(a) * rr); } x.closePath(); x.fillStyle = '#fff0fa'; x.shadowColor = '#ff8ae0'; x.shadowBlur = 8 * k; x.fill(); }); break;
      case 'runas': { volta(x, c, 24, i => { x.beginPath(); const s = 6 * k; const f = i % 4; x.moveTo(0, -mid - s); x.lineTo(0, -mid + s); if (f === 0) { x.moveTo(0, -mid - s); x.lineTo(s * .7, -mid - s * .3); } if (f === 1) { x.moveTo(-s * .7, -mid); x.lineTo(s * .7, -mid - s * .6); } if (f === 2) { x.moveTo(0, -mid); x.lineTo(s * .7, -mid + s * .6); x.moveTo(0, -mid); x.lineTo(-s * .7, -mid + s * .6); } if (f === 3) { x.moveTo(-s * .6, -mid - s * .4); x.lineTo(s * .6, -mid + s * .4); }
          x.strokeStyle = est.luz; x.shadowColor = est.luz; x.shadowBlur = 6 * k; x.lineWidth = 2 * k; x.stroke(); });
        volta(x, c, 8, () => { x.beginPath(); x.arc(0, -r2 - 1 * k, 4.5 * k, 0, TAU); x.fillStyle = ouro; x.fill(); x.strokeStyle = '#000a'; x.lineWidth = k; x.stroke(); }); break; }
      case 'chifres': { const k = kc * 1.1; [-1, 1].forEach(s => { x.save(); x.translate(c, c); x.rotate(s * .55); x.beginPath(); x.moveTo(-12 * k, -r2 + 4 * k); x.quadraticCurveTo(-14 * k * s * 0 - 6 * k, -r2 - 40 * k, s * 26 * k, -r2 - 62 * k); x.quadraticCurveTo(4 * k, -r2 - 24 * k, 12 * k, -r2 + 4 * k); x.closePath();
          const g = x.createLinearGradient(0, -r2, s * 26 * k, -r2 - 60 * k); g.addColorStop(0, '#1a1418'); g.addColorStop(.6, '#5a4a50'); g.addColorStop(1, '#d8c8c0'); x.fillStyle = g; x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1.5 * k; x.stroke(); x.restore(); });
        volta(x, c, 16, i => { if (i % 2) return; x.beginPath(); x.moveTo(-4 * k, -r2 + 2 * k); x.lineTo(0, -r2 - 12 * k); x.lineTo(4 * k, -r2 + 2 * k); x.closePath(); x.fillStyle = est.m[2]; x.fill(); }); break; }
      case 'folhas': volta(x, c, 20, i => { x.rotate(.08); x.beginPath(); const y = -r2 - 2 * k; x.moveTo(0, y); x.quadraticCurveTo(-9 * k, y - 8 * k, 0, y - 18 * k); x.quadraticCurveTo(9 * k, y - 8 * k, 0, y); x.fillStyle = i % 2 ? '#7ac88a' : '#a8e0b0'; x.fill(); x.beginPath(); x.moveTo(0, y); x.lineTo(0, y - 16 * k); x.strokeStyle = '#2a5a3a'; x.lineWidth = k; x.stroke(); }); break;
      case 'flores': volta(x, c, 12, i => { const y = -r2 - 7 * k; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; x.beginPath(); x.arc(Math.sin(a) * 5 * k, y - Math.cos(a) * 5 * k, 4 * k, 0, TAU); x.fillStyle = i % 2 ? '#ffd8e8' : '#fff0b0'; x.fill(); } x.beginPath(); x.arc(0, y, 3 * k, 0, TAU); x.fillStyle = '#e0a030'; x.fill(); }); break;
      case 'louros': [-1, 1].forEach(s => { for (let j = 0; j < 9; j++) { x.save(); x.translate(c, c); x.rotate(Math.PI + s * (.35 + j * .2)); x.beginPath(); const y = -r2 - 4 * k; x.ellipse(s * 5 * k, y - 4 * k, 4 * k, 10 * k, s * .6, 0, TAU); x.fillStyle = ouro; x.fill(); x.strokeStyle = '#0006'; x.lineWidth = k; x.stroke(); x.restore(); } }); break;
      case 'presas': volta(x, c, 6, () => { x.beginPath(); x.moveTo(-7 * k, -r2 + 3 * k); x.quadraticCurveTo(-6 * k, -r2 - 20 * k, 4 * k, -r2 - 30 * k); x.quadraticCurveTo(2 * k, -r2 - 12 * k, 7 * k, -r2 + 3 * k); x.closePath(); const g = x.createLinearGradient(0, -r2, 0, -r2 - 30 * k); g.addColorStop(0, '#a89a7a'); g.addColorStop(1, '#fff8e8'); x.fillStyle = g; x.fill(); x.strokeStyle = '#2a2418'; x.lineWidth = 1.2 * k; x.stroke(); });
        volta(x, c, 18, () => { x.beginPath(); x.arc(0, -mid, 2.6 * k, 0, TAU); x.fillStyle = '#d0d4d8'; x.fill(); x.strokeStyle = '#000'; x.lineWidth = k; x.stroke(); }); break;
      default: volta(x, c, 32, () => { x.beginPath(); x.arc(0, -mid, 3.2 * k, 0, TAU); x.fillStyle = ouro; x.fill(); x.strokeStyle = '#000a'; x.lineWidth = .8 * k; x.stroke(); });
    }
    if (est.brasa) volta(x, c, 9, () => { x.beginPath(); x.moveTo(-6 * k, -mid + 2 * k); x.lineTo(-1 * k, -mid - 3 * k); x.lineTo(3 * k, -mid + 1 * k); x.lineTo(7 * k, -mid - 4 * k); x.strokeStyle = '#ff7a2a'; x.shadowColor = '#ff3a0a'; x.shadowBlur = 6 * k; x.lineWidth = 1.6 * k; x.stroke(); });
    x.restore();
  }
  function selo(x, c, r2, est, classe) {
    const k = c / 256 * 1.3, cy = c + r2 - 10 * (c / 256), R = 34 * k;
    x.save(); x.beginPath(); x.arc(c, cy, R, 0, TAU); x.fillStyle = metal(x, c, 0, R * 3, est.m); x.fill();
    x.lineWidth = 3 * k; x.strokeStyle = '#000'; x.stroke();
    x.beginPath(); x.arc(c, cy, R - 6 * k, 0, TAU); x.fillStyle = '#140608'; x.fill(); x.strokeStyle = est.m[0]; x.lineWidth = 1.5 * k; x.stroke();
    const p = new Path2D(ICONE[classe] || ICONE.Guerreiro); x.translate(c - 18 * k, cy - 18 * k); x.scale(1.5 * k, 1.5 * k);
    x.strokeStyle = est.luz; x.lineWidth = 1.8; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = est.luz; x.shadowBlur = 6; x.stroke(p); x.restore();
  }
  function faixa(x, c, r2, est, texto, comSelo) {
    if (!texto) return;
    const k = c / 256, y = c - r2 + 2 * k, w = Math.min(r2 * 1.6, (texto.length * 15 + 60) * k), h = 34 * k;
    x.save(); x.translate(c, comSelo ? y : c + r2 - 4 * k);
    x.beginPath(); x.moveTo(-w / 2 - 16 * k, -h / 2 + 4 * k); x.lineTo(-w / 2, -h / 2); x.lineTo(w / 2, -h / 2); x.lineTo(w / 2 + 16 * k, -h / 2 + 4 * k); x.lineTo(w / 2 + 6 * k, 0); x.lineTo(w / 2 + 16 * k, h / 2 + 4 * k); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.lineTo(-w / 2 - 16 * k, h / 2 + 4 * k); x.lineTo(-w / 2 - 6 * k, 0); x.closePath();
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#8a1a2a'); g.addColorStop(.5, '#5a0a16'); g.addColorStop(1, '#3a0610'); x.fillStyle = g; x.fill();
    x.strokeStyle = est.m[0]; x.lineWidth = 2 * k; x.stroke();
    x.fillStyle = '#fff1c4'; x.font = `400 ${Math.round(20 * k)}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#000'; x.shadowBlur = 4 * k;
    x.fillText(texto, 0, 1 * k, w); x.restore();
  }
  /* desenha o token inteiro num canvas de N px */
  function desenha(cv, N, o) {
    cv.width = cv.height = N; const x = cv.getContext('2d'), c = N / 2, k = N / 512, r2 = 212 * k, r1 = 166 * k;
    x.clearRect(0, 0, N, N);
    const est = (o.fam === 'el' ? EL : o.fam === 'raca' ? RACA : CLASSICA)[o.est] || EL['Sem Mana'];
    // brilho de fundo do aro
    const gl = x.createRadialGradient(c, c, r2 - 6 * k, c, c, r2 + 34 * k); gl.addColorStop(0, est.luz + '55'); gl.addColorStop(.3, est.luz + '18'); gl.addColorStop(1, est.luz + '00');
    if (o.brilho) { x.fillStyle = gl; x.beginPath(); x.arc(c, c, r2 + 34 * k, 0, TAU); x.arc(c, c, r2 - 6 * k, 0, TAU, true); x.fill(); }
    // retrato recortado em círculo
    x.save(); x.beginPath(); x.arc(c, c, r1 + 2 * k, 0, TAU); x.clip();
    x.fillStyle = o.fundo || '#1a0a0e'; x.fillRect(0, 0, N, N);
    if (o.img) { const im = o.img, base = Math.max((r1 * 2) / im.width, (r1 * 2) / im.height) * o.z, w = im.width * base, h = im.height * base;
      x.drawImage(im, c - w / 2 + o.x * r1, c - h / 2 + o.y * r1, w, h); }
    const vin = x.createRadialGradient(c, c, r1 * .55, c, c, r1 + 2 * k); vin.addColorStop(0, '#0000'); vin.addColorStop(1, '#000a'); x.fillStyle = vin; x.fillRect(0, 0, N, N);
    x.restore();
    anel(x, c, r1, r2, est);
    enfeites(x, c, r1, r2, est);
    // contas/filete por dentro do aro
    x.save(); x.beginPath(); x.arc(c, c, (r1 + r2) / 2, 0, TAU); x.strokeStyle = est.m[3] + 'aa'; x.lineWidth = 2 * k; x.setLineDash([2 * k, 7 * k]); x.stroke(); x.restore();
    if (o.selo) selo(x, c, r2, est, o.classe);
    if (o.faixa) faixa(x, c, r2, est, o.faixa, o.selo);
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
      else { const esc2 = r.width * 166 / 512; st.x += (e.clientX - an.x) / esc2; st.y += (e.clientY - an.y) / esc2; } pinta(); });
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
