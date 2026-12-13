/* Dados 3D da ficha (botão de dado no canto, sobre a barra de baixo): d100, d20, d12, d10, d8, d6, d4 e d3, com modificador.
   O resultado é sorteado (crypto) e o dado é girado em 3D de verdade (Three.js, carregado só quando a bandeja abre: three.module.min.js)
   até assentar com a face sorteada para cima e o número virado para quem olha. d100 = dezenas (00–90) + unidades (0–9); d3 = d6 com 1–3.
   Desenho só durante a rolagem (requestAnimationFrame) e uma vez ao parar. */
(function () {
  'use strict';
  const TIPOS = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', 'd3'];
  let T = null, carregando = null, R = null; // Three e a cena
  let pool = {}, mod = 0, hist = [], rolando = false, rotulo = '', depois = null;
  const sorte = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- estilos: dados de resina translúcida, um por elemento (inspirados em dados de resina artesanais) ----------
     casca = vidro colorido (opacidade op), nucleo = o que fica preso dentro (veu: redemoinhos e nuvens; folha: lascas de
     folha metalizada; nebulosa: nuvem e estrelas), num = cor dos números, iri = brilho furta-cor da superfície */
  const ESTILOS = {
    'Padrão': { nome: 'Carmesim', casca: '#c0182f', op: 0.52, nucleo: 'folha', cores: ['#5a0612', '#ff3a52'], folha: ['#ffd77a', '#e6b75a', '#fff1c4', '#b8862c'], num: 'ouro', iri: 0.15 },
    Fogo: { nome: 'Brasa', casca: '#ff6a1a', op: 0.46, nucleo: 'veu', cores: ['#ff3a0a', '#ffb02a', '#ffe08a', '#7a1404'], pontos: '#ffe9a8', num: 'ouro', iri: 0.2 },
    'Água': { nome: 'Maré', casca: '#cfe6ff', op: 0.4, nucleo: 'veu', cores: ['#0a3aa8', '#ffffff', '#2a6ae8', '#ffffff'], fios: '#ffffff', pontos: '#ffffff', num: 'cobre', iri: 0.1 },
    Terra: { nome: 'Jade', casca: '#7fe0b4', op: 0.5, nucleo: 'veu', cores: ['#f2fff8', '#3ac080', '#bff5dc', '#0a1a14'], num: 'cobre', iri: 0.05 },
    Ar: { nome: 'Bruma', casca: '#e8fdff', op: 0.3, nucleo: 'veu', cores: ['#ffffff', '#bff0f0', '#ffffff', '#8ad8e0'], fios: '#ffffff', num: 'prata', iri: 0.35 },
    Eletricidade: { nome: 'Relâmpago', casca: '#8a2cff', op: 0.55, nucleo: 'folha', folha: ['#3aff9a', '#2ad8ff', '#a8ff5a', '#18c0a0', '#e0fff4'], num: 'prata', iri: 0.6 },
    Luz: { nome: 'Holograma', casca: '#fff8ea', op: 0.22, nucleo: 'folha', folha: 'holo', num: 'ouro', iri: 1 },
    Trevas: { nome: 'Abismo', casca: '#2c0c78', op: 0.66, nucleo: 'folha', folha: 'holo', num: 'ouro', iri: 0.8 },
    'Criação': { nome: 'Nebulosa', casca: '#1c1458', op: 0.6, nucleo: 'nebulosa', cores: ['#ff5ab4', '#7a5aff', '#3ad8ff'], num: 'prata', iri: 0.45 }
  };
  const NUM = { ouro: ['#fff3c4', '#e6b75a', '#a8762c', '#1a0806'], cobre: ['#ffd8b8', '#d47e4e', '#8a3c1e', '#200a04'], prata: ['#ffffff', '#dfe4ee', '#8a93a6', '#0c1018'] };
  const prefEstilo = () => { try { return localStorage.getItem('ficha:dado') || 'auto'; } catch (e) { return 'auto'; } };
  const nomeEstilo = () => { const p = prefEstilo(); return p !== 'auto' && ESTILOS[p] ? p : (ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão'); };
  const amostra = e => `background:radial-gradient(circle at 34% 30%,#fffc 0 6%,transparent 22%),radial-gradient(circle at 60% 64%,${e.nucleo === 'folha' ? (e.folha === 'holo' ? '#ff7ad8,#7ad8ff 30%,#ffe07a 55%' : e.folha[0] + ',' + e.folha[1] + ' 40%') : e.cores[0] + ',' + e.cores[1] + ' 45%'},transparent 75%),${e.casca}`;

  /* ---------- janela ---------- */
  const botao = document.createElement('button');
  botao.className = 'dadobtn'; botao.id = 'dadobtn'; botao.setAttribute('aria-label', 'Rolar dados');
  botao.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7M7.5 9.5 3 17M16.5 9.5 21 17"/></svg>';
  document.body.appendChild(botao);
  const caixa = document.createElement('div'); caixa.id = 'dados'; caixa.hidden = true;
  caixa.innerHTML = `<div class="dd-box caixa"><div class="dd-topo"><h2 class="titulo">Dados</h2><button class="dd-x" data-dd="fechar" aria-label="Fechar">✕</button></div>
    <div class="dd-mesa" id="ddMesa"><canvas id="ddTela"></canvas><p class="dd-dica" id="ddDica">Toque nos dados abaixo para escolher e depois em Rolar.</p></div><div class="dd-res vazio" id="ddRes"><small>Escolha os dados e role</small></div>
    <div class="dd-estilos" id="ddEstilos" role="radiogroup" aria-label="Estilo dos dados"></div>
    <div class="dd-tipos">${TIPOS.map(t => `<button class="dd-tipo" data-dd="mais" data-tipo="${t}"><b>${t}</b><i data-n="${t}"></i></button>`).join('')}</div>
    <div class="dd-linha"><span class="dd-pool" id="ddPool"></span><div class="dd-mod"><button data-dd="mod" data-v="-1" aria-label="Menos">−</button><input id="ddMod" type="number" inputmode="numeric" value="0" aria-label="Modificador"><button data-dd="mod" data-v="1" aria-label="Mais">+</button></div></div>
    <div class="g g2"><button class="btn o" data-dd="limpar">Limpar</button><button class="btn main" data-dd="rolar" id="ddRolar">Rolar</button></div>
    <div class="dd-hist" id="ddHist"></div></div>`;
  document.body.appendChild(caixa);
  const $d = s => caixa.querySelector(s);

  function desenhaPool() {
    TIPOS.forEach(t => { const i = caixa.querySelector(`[data-n="${t}"]`); i.textContent = pool[t] ? pool[t] : ''; i.parentNode.classList.toggle('on', !!pool[t]); });
    const partes = TIPOS.filter(t => pool[t]).map(t => pool[t] + t);
    $d('#ddPool').textContent = partes.length ? partes.join(' + ') + (mod ? (mod > 0 ? ' + ' : ' − ') + Math.abs(mod) : '') : 'Nenhum dado escolhido';
    $d('#ddRolar').disabled = !partes.length || rolando;
  }
  function desenhaEstilos() {
    const p = prefEstilo(), tema = ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão';
    $d('#ddEstilos').innerHTML = [['auto', 'Do tema', ESTILOS[tema]], ...Object.keys(ESTILOS).map(k => [k, ESTILOS[k].nome, ESTILOS[k]])]
      .map(([k, n, e]) => `<button class="dd-est${p === k ? ' on' : ''}" data-dd="estilo" data-e="${k}" role="radio" aria-checked="${p === k}" title="${k === 'auto' ? 'Segue o tema (' + tema + ')' : k}"><i style="${amostra(e)}"></i><span>${n}</span></button>`).join('');
  }
  function desenhaHist() { $d('#ddHist').innerHTML = hist.map(h => `<span><b>${h.total}</b> ${h.txt}</span>`).join(''); }

  botao.addEventListener('click', abrir);
  caixa.addEventListener('click', e => {
    if (e.target === caixa) { fechar(); return; }
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const a = b.dataset.dd;
    if (a === 'fechar') fechar();
    if (a === 'depois' && depois && !rolando) { rolarCom(depois); return; }
    if ((a === 'mais' || a === 'limpar' || a === 'mod') && !rolando) { rotulo = ''; depois = null; }
    if (a === 'mais' && !rolando) { const t = b.dataset.tipo, tot = Object.values(pool).reduce((s, v) => s + v, 0); if (tot >= 12) { tt('Até 12 dados por vez.'); return; } pool[t] = (pool[t] || 0) + 1; desenhaPool(); }
    if (a === 'limpar' && !rolando) { pool = {}; mod = 0; $d('#ddMod').value = 0; desenhaPool(); }
    if (a === 'mod') { mod += +b.dataset.v; $d('#ddMod').value = mod; desenhaPool(); }
    if (a === 'rolar') rolar();
    if (a === 'estilo') { try { localStorage.setItem('ficha:dado', b.dataset.e); } catch (er) { /* sem espaço */ } if (window.Prefs) Prefs.sobe(); desenhaEstilos(); if (R && !rolando) reestiliza(); }
  });
  // segurar um tipo de dado tira um (no celular não há clique direito)
  let segura = null;
  caixa.addEventListener('pointerdown', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; segura = setTimeout(() => { segura = 'feito'; const t = b.dataset.tipo; if (pool[t]) { pool[t]--; if (!pool[t]) delete pool[t]; desenhaPool(); } }, 450); });
  caixa.addEventListener('pointerup', e => { if (segura === 'feito') { e.preventDefault(); e.stopPropagation(); } clearTimeout(segura); segura = null; }, true);
  caixa.addEventListener('contextmenu', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; e.preventDefault(); });
  $d('#ddMod').addEventListener('input', e => { mod = Math.trunc(+e.target.value || 0); desenhaPool(); });

  function abrir() {
    caixa.hidden = false; document.body.classList.add('dados-abertos'); desenhaPool(); desenhaHist(); desenhaEstilos();
    if (caixa.animate && !(window.Config && Config.calmo())) $d('.dd-box').animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    carregar().then(() => { prepara(); if (!R.dados.length) vitrine(); else if (R.estilo !== nomeEstilo()) reestiliza(); render(); }).catch(() => { $d('#ddDica').textContent = 'Não consegui carregar os dados 3D neste aparelho.'; });
  }
  function fechar() { caixa.hidden = true; document.body.classList.remove('dados-abertos'); }
  if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { if (!caixa.hidden) fechar(); });

  /* ---------- Three.js ---------- */
  function carregar() {
    if (T) return Promise.resolve(T);
    if (!carregando) carregando = import('./three.module.min.js').then(m => { T = m; return m; });
    return carregando;
  }
  function prepara() {
    if (R) { tamanho(); return; }
    const tela = $d('#ddTela');
    const renderer = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 15, 7.5); camera.lookAt(0, 0, 0.4);
    scene.add(new T.AmbientLight(0xffe8d0, 1.1));
    const sol = new T.DirectionalLight(0xffffff, 2.4); sol.position.set(-4, 12, 6); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sol.shadow.radius = 4;
    scene.add(sol);
    const ouro = new T.PointLight(0xffc46a, 18, 30); ouro.position.set(5, 6, -3); scene.add(ouro);
    // reflexos: um "estúdio" pequeno (fundo escuro e três janelas de luz) vira o mapa de ambiente; é o que faz a resina brilhar nas arestas
    const pm = new T.PMREMGenerator(renderer), est = new T.Scene();
    est.add(new T.Mesh(new T.SphereGeometry(10, 16, 8), new T.MeshBasicMaterial({ color: 0x140c10, side: T.BackSide })));
    [[new T.Color(7, 6.6, 6), 0, 8, 2, 9, 5], [new T.Color(5, 3.6, 2.2), 7, 3, -4, 4, 6], [new T.Color(2.4, 3, 4.4), -7, 2, -3, 3, 7]].forEach(([c, x, y, z, w, h]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); });
    scene.environment = pm.fromScene(est, 0.035).texture; pm.dispose();
    const chao = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.32 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    R = { renderer, scene, camera, dados: [], modelos: {} };
    tamanho();
    addEventListener('resize', () => { if (!caixa.hidden) { tamanho(); render(); } });
  }
  function tamanho() {
    const m = $d('#ddMesa'), w = m.clientWidth, h = m.clientHeight;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h;
    // mesa estreita (celular em pé): afasta a câmera para caberem os dados
    // aproxima o quanto der: cabe a largura ocupada pelos dados (R.ancho, metade dela) e um d20 sozinho fica grande
    const k = Math.max(0.7, ((R.ancho || 1.6) + 0.5) / 5.1) / Math.min(1, w / h * 1.15); R.camera.position.set(0, 15 * k, 7.5 * k); R.camera.lookAt(0, 0, -0.7);
    R.camera.updateProjectionMatrix();
  }
  const render = () => R && R.renderer.render(R.scene, R.camera);

  /* ---------- geometrias e faces ---------- */
  // agrupa os triângulos de um poliedro em faces (mesma normal): normal, centro, vértices e uma direção "para cima" do número
  function facesDe(geo) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, faces = [];
    for (let i = 0; i < p.count; i += 3) {
      const a = new T.Vector3().fromBufferAttribute(p, i), b = new T.Vector3().fromBufferAttribute(p, i + 1), c = new T.Vector3().fromBufferAttribute(p, i + 2);
      const n = new T.Vector3().subVectors(c, b).cross(new T.Vector3().subVectors(a, b)).normalize();
      let f = faces.find(x => x.n.dot(n) > 0.999);
      if (!f) { f = { n, vs: [] }; faces.push(f); }
      for (const v of [a, b, c]) if (!f.vs.some(w => w.distanceTo(v) < 1e-4)) f.vs.push(v);
    }
    faces.forEach(f => { f.c = f.vs.reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(f.vs.length); if (f.n.dot(f.c) < 0) f.n.negate(); f.up = new T.Vector3().subVectors(f.vs[0], f.c).normalize(); f.d = f.c.dot(f.n); });
    return { geo: g, faces };
  }
  // d10: trapezoedro pentagonal (10 faces em forma de pipa), montado à mão
  function d10() {
    const h = 1.15, a = 0.12, r = 1.0, topo = new T.Vector3(0, h, 0), base = new T.Vector3(0, -h, 0), anel = [];
    for (let i = 0; i < 10; i++) { const ang = i * Math.PI / 5; anel.push(new T.Vector3(Math.cos(ang) * r, i % 2 ? -a : a, Math.sin(ang) * r)); }
    const pos = [], faces = [];
    const tri = (x, y, z) => pos.push(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z);
    for (let k = 0; k < 5; k++) {
      const u0 = anel[2 * k], dn = anel[2 * k + 1], u1 = anel[(2 * k + 2) % 10];
      tri(topo, u1, dn); tri(topo, dn, u0); // pipa de cima: ponta no topo
      faces.push({ vs: [topo, u0, dn, u1], tip: topo });
      const d0 = anel[2 * k + 1], up = anel[(2 * k + 2) % 10], d1 = anel[(2 * k + 3) % 10];
      tri(base, d0, up); tri(base, up, d1); // pipa de baixo: ponta embaixo
      faces.push({ vs: [base, d0, up, d1], tip: base });
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    faces.forEach(f => {
      f.c = f.vs.reduce((s, v) => s.clone().add(v), new T.Vector3()).divideScalar(4);
      const n1 = new T.Vector3().subVectors(f.vs[1], f.vs[0]).cross(new T.Vector3().subVectors(f.vs[3], f.vs[0]));
      f.n = n1.dot(f.c) < 0 ? n1.negate().normalize() : n1.normalize();
      // o número aponta para a ponta da pipa, centrado um pouco abaixo dela
      f.up = new T.Vector3().subVectors(f.tip, f.c).projectOnPlane(f.n).normalize();
      f.c = f.c.clone().lerp(f.vs[2], 0.12);
      f.d = f.c.dot(f.n);
    });
    return { geo, faces };
  }
  function modelo(tipo) {
    if (R.modelos[tipo]) return R.modelos[tipo];
    let m;
    if (tipo === 'd4') m = facesDe(new T.TetrahedronGeometry(1.25));
    else if (tipo === 'd6' || tipo === 'd3') m = facesDe(new T.BoxGeometry(1.45, 1.45, 1.45));
    else if (tipo === 'd8') m = facesDe(new T.OctahedronGeometry(1.15));
    else if (tipo === 'd12') m = facesDe(new T.DodecahedronGeometry(1.15));
    else if (tipo === 'd20') m = facesDe(new T.IcosahedronGeometry(1.2));
    else m = d10();
    m.geo.computeVertexNormals();
    // rótulos de cada face
    const n = m.faces.length;
    m.rot = tipo === 'd3' ? [1, 2, 3, 1, 2, 3] : tipo === 'd10' ? Array.from({ length: n }, (_, i) => String(i)) : tipo === 'd10x' ? Array.from({ length: n }, (_, i) => (i * 10 + '').padStart(2, '0')) : Array.from({ length: n }, (_, i) => i + 1);
    m.raio = Math.min(...m.faces.map(f => f.d));
    m.lado = tipo === 'd4' ? 0.62 : tipo === 'd6' || tipo === 'd3' ? 0.9 : tipo === 'd8' ? 0.62 : tipo === 'd12' ? 0.62 : tipo === 'd20' ? 0.48 : 0.55;
    return R.modelos[tipo] = m;
  }
  const texCache = {};
  // número gravado: cor do metal do estilo (ouro, cobre ou prata), contorno escuro e um brilho em cima
  function textura(txt, metal) {
    const k = String(txt), ch = k + '|' + metal; if (texCache[ch]) return texCache[ch];
    const [c0, c1, c2, borda] = NUM[metal] || NUM.ouro;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = `400 ${k.length > 2 ? 52 : k.length > 1 ? 64 : 80}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = borda; x.strokeText(k, 64, 68);
    const gr = x.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
    x.fillStyle = gr; x.fillText(k, 64, 68);
    if (k === '6' || k === '9') { x.fillStyle = borda; x.fillRect(40, 102, 48, 10); x.fillStyle = gr; x.fillRect(42, 104, 44, 6); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return texCache[ch] = t;
  }
  // o que fica preso dentro da resina, desenhado numa faixa 512×256 que envolve o núcleo (repete nas bordas para não ter emenda)
  const rnd = (a, b) => a + Math.random() * (b - a);
  function nucleoTex(nome) {
    if (texCache['n|' + nome]) return texCache['n|' + nome];
    const E = ESTILOS[nome], W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const embrulha = f => { for (const dx of [-W, 0, W]) { x.save(); x.translate(dx, 0); f(); x.restore(); } };
    const mancha = (cor, cx, cy, r, a) => embrulha(() => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, cor); g.addColorStop(1, cor + '00');
      x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.globalAlpha = 1; });
    const curva = (cor, larg, a, blur) => { const p = [rnd(0, W), rnd(0, H)], q = [p[0] + rnd(-220, 220), p[1] + rnd(-120, 120)];
      embrulha(() => { x.globalAlpha = a; x.strokeStyle = cor; x.lineWidth = larg; x.lineCap = 'round'; x.shadowColor = cor; x.shadowBlur = blur;
        x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(p[0] + rnd(-160, 160), p[1] + rnd(-90, 90), q[0] + rnd(-160, 160), q[1] + rnd(-90, 90), q[0], q[1]); x.stroke();
        x.shadowBlur = 0; x.globalAlpha = 1; }); };
    if (E.nucleo === 'veu') {
      const [a, b, cc, d] = E.cores;
      for (let i = 0; i < 16; i++) mancha(i % 3 ? a : cc, rnd(0, W), rnd(0, H), rnd(50, 130), rnd(.55, .95));
      for (let i = 0; i < 7; i++) mancha(b, rnd(0, W), rnd(0, H), rnd(40, 100), rnd(.6, .9));
      if (d) for (let i = 0; i < 3; i++) mancha(d, rnd(0, W), rnd(H * .55, H), rnd(60, 110), .85);
      for (let i = 0; i < 12; i++) curva(i % 2 ? a : b, rnd(8, 22), rnd(.35, .7), 14);
      if (E.fios) for (let i = 0; i < 46; i++) curva(E.fios, rnd(.8, 2.2), rnd(.45, .85), 2);
      if (E.pontos) for (let i = 0; i < 34; i++) { const r = rnd(1.5, 6); embrulha(() => { x.fillStyle = E.pontos; x.globalAlpha = rnd(.7, 1); x.beginPath(); x.arc(rnd(0, W), rnd(0, H), r, 0, 7); x.fill(); x.globalAlpha = 1; }); }
    } else if (E.nucleo === 'nebulosa') {
      E.cores.forEach((cor, k) => { for (let i = 0; i < 6; i++) mancha(cor, rnd(0, W), rnd(H * .15, H * .85), rnd(50, 120), rnd(.35, .7) - k * .05); });
      for (let i = 0; i < 160; i++) { const r = Math.random() < .1 ? rnd(1.6, 2.6) : rnd(.5, 1.3), px = rnd(0, W), py = rnd(0, H);
        embrulha(() => { x.fillStyle = '#fff'; x.shadowColor = '#bfe8ff'; x.shadowBlur = r * 4; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.shadowBlur = 0; }); }
    } else {
      // folha metalizada: lascas irregulares; "holo" troca de cor ao longo de cada lasca, como as folhas furta-cor
      if (E.cores) for (let i = 0; i < 10; i++) mancha(E.cores[i % 2], rnd(0, W), rnd(0, H), rnd(60, 120), .5);
      for (let i = 0; i < 190; i++) {
        const cx = rnd(0, W), cy = rnd(10, H - 10), r = rnd(5, 26), n = 3 + (Math.random() * 3 | 0), a0 = rnd(0, 7), pts = [];
        for (let k = 0; k < n; k++) { const an = a0 + k * 6.283 / n + rnd(-.4, .4), rr = r * rnd(.45, 1.15); pts.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .8]); }
        let fill;
        if (E.folha === 'holo') { const h = rnd(0, 360), g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
          g.addColorStop(0, `hsl(${h},95%,72%)`); g.addColorStop(.5, `hsl(${(h + 70) % 360},95%,80%)`); g.addColorStop(1, `hsl(${(h + 150) % 360},95%,68%)`); fill = g; }
        else fill = E.folha[i % E.folha.length];
        embrulha(() => { x.globalAlpha = rnd(.55, .95); x.fillStyle = fill; x.beginPath(); pts.forEach(([px, py], k) => k ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath(); x.fill();
          x.globalAlpha = .9; x.strokeStyle = '#ffffffaa'; x.lineWidth = .7; x.stroke(); x.globalAlpha = 1; });
      }
      for (let i = 0; i < 26; i++) curva(E.folha === 'holo' ? '#ffffff' : E.folha[0], rnd(.6, 1.4), .7, 3);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4;
    return texCache['n|' + nome] = t;
  }
  // núcleo: uma nuvem arredondada no meio do dado (cabe dentro da esfera inscrita), assim as bordas ficam de vidro limpo e a
  // inclusão parece estar lá dentro, com profundidade, como nos dados de resina
  const nucleos = {};
  function nucleoGeo(tipo, m) {
    if (nucleos[tipo]) return nucleos[tipo];
    const g = new T.IcosahedronGeometry(m.raio * (tipo === 'd4' ? 1.05 : 0.93), 3), p = g.attributes.position, v = new T.Vector3();
    // deforma um pouco (sem ser bola perfeita) e corta o que passaria das faces
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.07 * Math.sin(v.x * 4.1 + v.y * 2.3) * Math.cos(v.z * 3.7 - v.y * 1.9);
      v.multiplyScalar(k); for (const f of m.faces) { const d = v.dot(f.n); if (d > f.d * 0.9) v.addScaledVector(f.n, f.d * 0.9 - d); } p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
    return nucleos[tipo] = g;
  }
  function criaDado(tipo, rotTipo) {
    const m = modelo(tipo === 'd10x' ? 'd10' : tipo), rot = rotTipo === 'd10x' ? m.faces.map((_, i) => (i * 10 + '').padStart(2, '0')) : m.rot;
    const nome = nomeEstilo(), E = ESTILOS[nome], folha = E.nucleo === 'folha';
    const g = new T.Group();
    // dentro: as inclusões (um pouco de luz própria, para aparecerem através da resina)
    const tex = nucleoTex(nome);
    const nucleo = new T.Mesh(nucleoGeo(tipo === 'd10x' ? 'd10' : tipo, m), new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex,
      emissiveIntensity: folha ? 0.34 : 0.2, transparent: true, roughness: folha ? 0.25 : 0.5, metalness: folha ? 0.5 : 0, iridescence: folha ? 1 : 0, iridescenceIOR: 1.8 }));
    nucleo.renderOrder = 1; g.add(nucleo);
    // fora: a casca de resina, translúcida, com verniz e reflexos
    const cor = new T.Color(E.casca); if (rotTipo === 'd10x') cor.multiplyScalar(0.78);
    const corpo = new T.Mesh(m.geo, new T.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: E.op, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
      iridescence: E.iri || 0, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 620], specularIntensity: 1, envMapIntensity: 1.6, flatShading: true, depthWrite: false }));
    corpo.castShadow = true; corpo.renderOrder = 2; g.add(corpo);
    m.faces.forEach((f, i) => {
      const s = m.lado * (tipo === 'd6' || tipo === 'd3' ? 1.05 : 1.38);
      const plano = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: textura(rot[i], E.num), transparent: true, roughness: 0.3, metalness: 0.75, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
      plano.position.copy(f.c).addScaledVector(f.n, 0.004); plano.renderOrder = 3;
      // orienta o plano: normal da face e o "para cima" do número
      const z = f.n.clone(), y = f.up.clone().projectOnPlane(z).normalize(), x = new T.Vector3().crossVectors(y, z);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      g.add(plano);
    });
    g.userData = { m, rot };
    return g;
  }
  // troca o estilo dos dados que estão na mesa (mesma posição e mesma face para cima)
  function reestiliza() {
    if (!R) return;
    R.estilo = nomeEstilo();
    if (!R.dados.length) { vitrine(); render(); return; }
    R.dados.forEach(d => { const g = criaDado(d.vis, d.vis); g.position.copy(d.g.position); g.quaternion.copy(d.g.quaternion); R.scene.remove(d.g); R.scene.add(g); d.g = g; });
    render();
  }
  // mesa vazia: um d20 de amostra no meio, com o 20 para cima, para ver o estilo
  function vitrine() {
    R.estilo = nomeEstilo(); R.ancho = 1.6; tamanho();
    if (R.amostra) R.scene.remove(R.amostra);
    const g = criaDado('d20', 'd20'), m = g.userData.m;
    g.quaternion.copy(qFinal(m, 19)); g.position.set(0, m.raio, 0); g.scale.setScalar(1.25); g.position.y = m.raio * 1.25;
    R.scene.add(g); R.amostra = g;
  }

  /* ---------- rolar ---------- */
  function qFinal(m, fi) {
    const up = new T.Vector3(0, 1, 0), f = m.faces[fi];
    const q = new T.Quaternion().setFromUnitVectors(f.n, up);
    // gira em volta do eixo vertical para o número ficar de pé para a câmera (que olha de -z para +z na tela), com um leve desvio
    const u = f.up.clone().applyQuaternion(q); u.y = 0; u.normalize();
    // girar θ em volta de +Y soma θ ao ângulo atan2(x, z); o alvo (0,0,-1) tem ângulo π
    const ang = Math.PI - Math.atan2(u.x, u.z);
    return new T.Quaternion().setFromAxisAngle(up, ang + (sorte(31) - 15) * Math.PI / 180).multiply(q);
  }
  function lugares(n) {
    const cols = n <= 3 ? n : n <= 8 ? Math.ceil(n / 2) : Math.ceil(n / 3), linhas = Math.ceil(n / cols), out = [];
    for (let i = 0; i < n; i++) { const c = i % cols, l = Math.floor(i / cols);
      out.push(new T.Vector3((c - (cols - 1) / 2) * 2.5 + (sorte(41) - 20) / 60, 0, (l - (linhas - 1) / 2) * 2.4 + (sorte(41) - 20) / 60)); }
    return out;
  }
  function somToc(at) { try { const A = window.__ddAC || (window.__ddAC = new (window.AudioContext || window.webkitAudioContext)()); const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(700 + sorte(400), t); o.frequency.exponentialRampToValueAtTime(180, t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .08);
    o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + .1); } catch (e) { /* sem som */ } }

  async function rolar() {
    if (rolando) return;
    await carregar(); prepara();
    rolando = true; desenhaPool(); $d('#ddDica').hidden = true;
    const res0 = $d('#ddRes'); res0.classList.add('vazio'); res0.innerHTML = '<small>Rolando…</small>';
    R.dados.forEach(d => R.scene.remove(d.g)); R.dados = [];
    if (R.amostra) { R.scene.remove(R.amostra); R.amostra = null; }
    R.estilo = nomeEstilo();
    // cada dado: tipo, valor sorteado e face
    const lista = [];
    TIPOS.forEach(t => { for (let k = 0; k < (pool[t] || 0); k++) {
      if (t === 'd100') { const dez = sorte(10), uni = sorte(10); lista.push({ t, vis: 'd10x', fi: dez, val: dez * 10 }, { t, vis: 'd10', fi: uni, val: uni, par: true }); }
      else if (t === 'd10') { const v = sorte(10); lista.push({ t, vis: 'd10', fi: v, val: v === 0 ? 10 : v }); }
      else if (t === 'd3') { const v = sorte(3); lista.push({ t, vis: 'd3', fi: v + 3 * sorte(2), val: v + 1 }); }
      else { const n = +t.slice(1), v = sorte(n); lista.push({ t, vis: t, fi: v, val: v + 1 }); }
    } });
    const pos = lugares(lista.length), D = 1700;
    R.ancho = Math.max(...pos.map(v => Math.max(Math.abs(v.x), Math.abs(v.z) * 1.05))) + 1.3; tamanho();
    lista.forEach((d, i) => {
      d.g = criaDado(d.vis, d.vis); const m = d.g.userData.m;
      d.q1 = qFinal(m, d.fi); d.fim = pos[i].clone(); d.fim.y = m.raio;
      d.ini = new T.Vector3(7 + sorte(30) / 10, 3.5 + sorte(20) / 10, 4 + sorte(30) / 10 - i * 0.2);
      d.eixo = new T.Vector3(sorte(200) - 100, sorte(200) - 100, sorte(200) - 100).normalize();
      d.voltas = (3 + sorte(30) / 10) * Math.PI * 2; d.atraso = i * 55; d.h = 2.6 + sorte(10) / 10;
      R.scene.add(d.g); R.dados.push(d);
    });
    [0.30, 0.55, 0.72, 0.84].forEach((f, i) => somToc(f * D / 1000 + i * 0.01));
    const t0 = performance.now();
    await new Promise(fim => {
      const passo = agora => {
        let todos = true;
        for (const d of R.dados) {
          let t = Math.min(1, Math.max(0, (agora - t0 - d.atraso) / D)); if (t < 1) todos = false;
          const e = 1 - Math.pow(1 - t, 3);
          d.g.position.lerpVectors(d.ini, d.fim, e);
          // quiques que diminuem até assentar
          d.g.position.y = d.fim.y + d.h * Math.exp(-4.2 * t) * Math.abs(Math.cos(Math.PI * 2.6 * Math.pow(t, 0.85))) * (1 - t);
          const giro = new T.Quaternion().setFromAxisAngle(d.eixo, d.voltas * Math.pow(1 - t, 2.4));
          d.g.quaternion.copy(d.q1).multiply(giro);
        }
        render();
        if (todos) fim(); else requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    // resultado
    const grupos = {}; R.dados.forEach(d => { (grupos[d.t] = grupos[d.t] || []).push(d); });
    const valores = []; let soma = 0;
    TIPOS.forEach(t => { const g = grupos[t]; if (!g) return;
      if (t === 'd100') for (let i = 0; i < g.length; i += 2) { let v = g[i].val + g[i + 1].val; if (v === 0) v = 100; valores.push([t, v]); soma += v; }
      else g.forEach(d => { valores.push([t, d.val]); soma += d.val; }); });
    const total = soma + mod, so20 = valores.length === 1 && valores[0][0] === 'd20';
    const txt = valores.map(([t, v]) => `${t} ${v}`).join(' · ') + (mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : '');
    const res = $d('#ddRes');
    res.innerHTML = `${rotulo ? `<span class="dd-rot">${esc(rotulo)}</span>` : ''}<b class="dd-total">${total}</b><small>${esc(txt)}</small>${so20 && valores[0][1] === 20 ? '<em class="dd-crit">Acerto crítico!</em>' : so20 && valores[0][1] === 1 ? '<em class="dd-falha">Falha crítica</em>' : ''}${depois ? `<button class="btn o dd-depois" data-dd="depois">${esc(depois.botao || 'Rolar de novo')}</button>` : ''}`;
    res.classList.remove('vazio');
    if (res.animate && !(window.Config && Config.calmo())) res.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    hist.unshift({ total, txt: (rotulo ? rotulo + ': ' : '') + txt }); hist = hist.slice(0, 8); desenhaHist();
    // o modo sessão guarda as rolagens da sessão
    dispatchEvent(new CustomEvent('ficha:rolagem', { detail: { rotulo, total, txt, crit: so20 && valores[0][1] === 20, falha: so20 && valores[0][1] === 1 } }));
    rolando = false; desenhaPool();
  }
  /* conferência (testes): o rótulo da face que ficou para cima em cada dado */
  const conferir = () => R ? R.dados.map(d => { const m = d.g.userData.m; let melhor = -2, i = -1;
    m.faces.forEach((f, k) => { const y = f.n.clone().applyQuaternion(d.g.quaternion).y; if (y > melhor) { melhor = y; i = k; } });
    return { t: d.vis, val: d.val, topo: d.g.userData.rot[i], esperado: d.g.userData.rot[d.fi] }; }) : [];
  /* rolagem pronta (da ficha ou do modo sessão): pool {d20:1}, mod, rotulo e, opcional, depois = outra rolagem oferecida num botão
     (ex.: o dano depois do ataque) */
  async function rolarCom(o) {
    if (rolando) return;
    pool = Object.assign({}, o.pool); mod = o.mod | 0; rotulo = o.rotulo || ''; depois = o.depois || null;
    if (caixa.hidden) abrir();
    $d('#ddMod').value = mod; desenhaPool();
    await carregar(); rolar();
  }
  window.Dados3D = { abrir, fechar, conferir, rolarCom };
})();
