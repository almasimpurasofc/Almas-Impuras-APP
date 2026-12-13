/* Dados 3D da ficha (botão de dado no canto, sobre a barra de baixo): d100, d20, d12, d10, d8, d6, d4 e d3, com modificador.
   O resultado é sorteado (crypto) e o dado é girado em 3D de verdade (Three.js, carregado só quando a bandeja abre: three.module.min.js)
   até assentar com a face sorteada para cima e o número virado para quem olha. d100 = dezenas (00–90) + unidades (0–9); d3 = d6 com 1–3.
   Desenho só durante a rolagem (requestAnimationFrame) e uma vez ao parar. */
(function () {
  'use strict';
  const TIPOS = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', 'd3'];
  let T = null, carregando = null, R = null; // Three e a cena
  let pool = {}, mod = 0, hist = [], rolando = false;
  const sorte = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  /* ---------- janela ---------- */
  const botao = document.createElement('button');
  botao.className = 'dadobtn'; botao.id = 'dadobtn'; botao.setAttribute('aria-label', 'Rolar dados');
  botao.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7M7.5 9.5 3 17M16.5 9.5 21 17"/></svg>';
  document.body.appendChild(botao);
  const caixa = document.createElement('div'); caixa.id = 'dados'; caixa.hidden = true;
  caixa.innerHTML = `<div class="dd-box caixa"><div class="dd-topo"><h2 class="titulo">Dados</h2><button class="dd-x" data-dd="fechar" aria-label="Fechar">✕</button></div>
    <div class="dd-mesa" id="ddMesa"><canvas id="ddTela"></canvas><p class="dd-dica" id="ddDica">Toque nos dados abaixo para escolher e depois em Rolar.</p></div><div class="dd-res" id="ddRes" hidden></div>
    <div class="dd-tipos">${TIPOS.map(t => `<button class="dd-tipo" data-dd="mais" data-t="${t}"><b>${t}</b><i data-n="${t}"></i></button>`).join('')}</div>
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
  function desenhaHist() { $d('#ddHist').innerHTML = hist.map(h => `<span><b>${h.total}</b> ${h.txt}</span>`).join(''); }

  botao.addEventListener('click', abrir);
  caixa.addEventListener('click', e => {
    if (e.target === caixa) { fechar(); return; }
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const a = b.dataset.dd;
    if (a === 'fechar') fechar();
    if (a === 'mais' && !rolando) { const t = b.dataset.t, tot = Object.values(pool).reduce((s, v) => s + v, 0); if (tot >= 12) { tt('Até 12 dados por vez.'); return; } pool[t] = (pool[t] || 0) + 1; desenhaPool(); }
    if (a === 'limpar' && !rolando) { pool = {}; mod = 0; $d('#ddMod').value = 0; desenhaPool(); }
    if (a === 'mod') { mod += +b.dataset.v; $d('#ddMod').value = mod; desenhaPool(); }
    if (a === 'rolar') rolar();
  });
  // segurar um tipo de dado tira um (no celular não há clique direito)
  let segura = null;
  caixa.addEventListener('pointerdown', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; segura = setTimeout(() => { segura = 'feito'; const t = b.dataset.t; if (pool[t]) { pool[t]--; if (!pool[t]) delete pool[t]; desenhaPool(); } }, 450); });
  caixa.addEventListener('pointerup', e => { if (segura === 'feito') { e.preventDefault(); e.stopPropagation(); } clearTimeout(segura); segura = null; }, true);
  caixa.addEventListener('contextmenu', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; e.preventDefault(); });
  $d('#ddMod').addEventListener('input', e => { mod = Math.trunc(+e.target.value || 0); desenhaPool(); });

  function abrir() {
    caixa.hidden = false; document.body.classList.add('dados-abertos'); desenhaPool(); desenhaHist();
    if (caixa.animate && !(window.Config && Config.calmo())) $d('.dd-box').animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    carregar().then(() => { prepara(); render(); }).catch(() => { $d('#ddDica').textContent = 'Não consegui carregar os dados 3D neste aparelho.'; });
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
    const chao = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.45 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    R = { renderer, scene, camera, dados: [], modelos: {} };
    tamanho();
    addEventListener('resize', () => { if (!caixa.hidden) { tamanho(); render(); } });
  }
  function tamanho() {
    const m = $d('#ddMesa'), w = m.clientWidth, h = m.clientHeight;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h;
    // mesa estreita (celular em pé): afasta a câmera para caberem os dados
    R.camera.position.set(0, 15 / Math.min(1, w / h * 1.15), 7.5 / Math.min(1, w / h * 1.15)); R.camera.lookAt(0, 0, 0.4);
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
  function textura(txt) {
    const k = String(txt); if (texCache[k]) return texCache[k];
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = `400 ${k.length > 2 ? 52 : k.length > 1 ? 64 : 80}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 8; x.strokeStyle = '#1a0806'; x.strokeText(k, 64, 68);
    const gr = x.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(.5, '#e6b75a'); gr.addColorStop(1, '#a8762c');
    x.fillStyle = gr; x.fillText(k, 64, 68);
    if (k === '6' || k === '9') { x.fillRect(42, 104, 44, 6); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return texCache[k] = t;
  }
  function criaDado(tipo, rotTipo) {
    const m = modelo(tipo === 'd10x' ? 'd10' : tipo), rot = rotTipo === 'd10x' ? m.faces.map((_, i) => (i * 10 + '').padStart(2, '0')) : m.rot;
    const cor = new T.Color(css('--tC') || '#5c1622'), cor2 = new T.Color(css('--tD') || '#33080f');
    const corpo = new T.Mesh(m.geo, new T.MeshStandardMaterial({ color: cor.lerp(cor2, rotTipo === 'd10x' ? 0.55 : 0.1), roughness: 0.32, metalness: 0.18, flatShading: true }));
    corpo.castShadow = true;
    const g = new T.Group(); g.add(corpo);
    m.faces.forEach((f, i) => {
      const s = m.lado * (tipo === 'd6' || tipo === 'd3' ? 1 : 1.25);
      const plano = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: textura(rot[i]), transparent: true, roughness: 0.4, metalness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
      plano.position.copy(f.c).addScaledVector(f.n, 0.004);
      // orienta o plano: normal da face e o "para cima" do número
      const z = f.n.clone(), y = f.up.clone().projectOnPlane(z).normalize(), x = new T.Vector3().crossVectors(y, z);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      g.add(plano);
    });
    g.userData = { m, rot };
    return g;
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
    rolando = true; desenhaPool(); $d('#ddDica').hidden = true; $d('#ddRes').hidden = true;
    R.dados.forEach(d => R.scene.remove(d.g)); R.dados = [];
    // cada dado: tipo, valor sorteado e face
    const lista = [];
    TIPOS.forEach(t => { for (let k = 0; k < (pool[t] || 0); k++) {
      if (t === 'd100') { const dez = sorte(10), uni = sorte(10); lista.push({ t, vis: 'd10x', fi: dez, val: dez * 10 }, { t, vis: 'd10', fi: uni, val: uni, par: true }); }
      else if (t === 'd10') { const v = sorte(10); lista.push({ t, vis: 'd10', fi: v, val: v === 0 ? 10 : v }); }
      else if (t === 'd3') { const v = sorte(3); lista.push({ t, vis: 'd3', fi: v + 3 * sorte(2), val: v + 1 }); }
      else { const n = +t.slice(1), v = sorte(n); lista.push({ t, vis: t, fi: v, val: v + 1 }); }
    } });
    const pos = lugares(lista.length), D = 1700;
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
    res.innerHTML = `<b class="dd-total">${total}</b><small>${esc(txt)}</small>${so20 && valores[0][1] === 20 ? '<em class="dd-crit">Acerto crítico!</em>' : so20 && valores[0][1] === 1 ? '<em class="dd-falha">Falha crítica</em>' : ''}`;
    res.hidden = false;
    if (res.animate && !(window.Config && Config.calmo())) res.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    hist.unshift({ total, txt }); hist = hist.slice(0, 8); desenhaHist();
    rolando = false; desenhaPool();
  }
  /* conferência (testes): o rótulo da face que ficou para cima em cada dado */
  const conferir = () => R ? R.dados.map(d => { const m = d.g.userData.m; let melhor = -2, i = -1;
    m.faces.forEach((f, k) => { const y = f.n.clone().applyQuaternion(d.g.quaternion).y; if (y > melhor) { melhor = y; i = k; } });
    return { t: d.vis, val: d.val, topo: d.g.userData.rot[i], esperado: d.g.userData.rot[d.fi] }; }) : [];
  window.Dados3D = { abrir, fechar, conferir };
})();
