  /* Dados sobre o mapa: trecho encaixado por mapa/build.py dentro de src/dados3d.js (usa o mesmo motor, resinas, sons e física).
     Tela transparente por cima do mapa e por baixo das barras; os dados entram por baixo, batem nas bordas da área livre e só deixam a sombra.
     Lance do alto (pedido do dono): grandes perto de quem olha, caem girando, quicam, levantam faíscas e tremem o mapa; efeitos em golpes().
     Só desenha durante o lance e uma vez ao parar. sorteia(n) = crypto; rola(lista [{l lados, val, fora}], area em pixels). */
  const Mesa = (() => {
    const MAX = 20, FIS = { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 2, 3: 1 }, tela = $d('#ddTela'); let pronta = null, vez = 0, some = 0, ult = null, guarda = null, ocupado = false, base = null, aneis = [], pontos = null; const mapa = document.querySelector('#tela');
    const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    function liga() {
      return pronta || (pronta = carregar().then(() => { prepara(); tela.id = 'dadosmesa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela); R.chao.visible = false; R.borda.forEach(b => b.forEach(m => { m.visible = false; }));
        R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); const s = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .42 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.scene.add(s); R.camera.near = 1; R.camera.far = 400; R.sol.position.multiplyScalar(7); R.sol.shadow.camera.near = 20; R.sol.shadow.camera.far = 180; faz(); aquece(); }).catch(e => { pronta = null; throw e; }));
    }
    // um dado escondido segura os programas da placa de vídeo prontos: o primeiro lance não engasga
    function aquece() { if (guarda) limpaDado(guarda); R.estilo = nomeEstilo(); arruma({ x: 0, y: 0, w: innerWidth, h: innerHeight }, 1); guarda = dado('d20'); R.dados = [{ g: guarda }]; guarda.position.set(0, 1, 0); tela.style.opacity = 0; render(); R.dados = []; R.scene.remove(guarda.userData.contato); guarda.visible = false; render(); }
    function limpaDado(g) { tira(g); g.children.forEach((m, i) => { m.material.dispose(); if (i > 1 && m.geometry !== g.userData.m.geo) m.geometry.dispose(); }); g.userData.contato.material.dispose(); }
    // sobre o mapa, a resina precisa de um fundo próprio: a parte de trás do dado, escura e sem transparência
    function dado(vis) { const g = criaDado(vis, vis), c = new T.Color(ESTILOS[R.estilo].casca).multiplyScalar(.2), f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: c, side: T.BackSide })); g.add(f); R.scene.add(g);
      // número maior e com luz própria, miolo mais escuro: sobre o mapa o valor precisa ser lido de longe
      g.children.forEach((p, i) => { const m = p.material; if (!i) { m.color.setScalar(.5); m.emissiveIntensity *= .45; } else if (i > 1 && m.map) { p.scale.setScalar(vis === 'd20' ? 1.42 : vis === 'd4' ? 1.15 : 1.25); m.metalness = .35; m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .6; } }); return g; }
    function arruma(a, n) {
      const W = innerWidth, H = innerHeight, c = R.camera; let px = Math.max(26, Math.min(38, Math.min(W, H) / 13)); const mz = n > 12 ? 10 : 7.5, X = () => Math.max(3.6, Math.min(11, a.w / 2 / px)), Z = () => Math.max(3.6, Math.min(mz, a.h / 2 / px)), pede = (9 + 3.1 * n) * (1 + Math.max(0, n - 12) * .13); while (X() * Z() < pede && px > 13) px *= .96;
      R.X = X(); R.Z = Z(); R.renderer.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix();
      const D = H / (2 * px * Math.tan(Math.PI / 12)), x = (W / 2 - a.x - a.w / 2) / px, z = (H / 2 - a.y - a.h / 2) / px; c.position.set(x, D * .985, z + D * .17); c.lookAt(x, 0, z); base = c.position.clone();
      // altura e ponto de saída: fora da tela, por baixo, mais ou menos no meio do caminho até os olhos
      R.alto = D * .56; R.saida = z + .17 * R.alto + H / 2 / px * (1 - R.alto / D) + 2;
      const s = R.sol.shadow.camera, k = Math.max(R.X, R.Z) + 6; Object.assign(s, { left: -k, right: k, top: k, bottom: -k }); s.updateProjectionMatrix();
    }
    const lista3 = l => { const o = []; for (const d of l) { if (!FIS[d.l] || o.length + FIS[d.l] > MAX) continue; const rot = t => modelo(t).rot, v = d.val;
      if (d.l === 100) o.push({ t: 'd100', vis: 'd10x', fi: rot('d10').indexOf(String(Math.floor(v % 100 / 10))), val: v, fora: d.fora }, { t: 'd100', vis: 'd10', fi: rot('d10').indexOf(String(v % 10)), val: v, fora: d.fora });
      else o.push({ t: 'd' + d.l, vis: 'd' + d.l, fi: d.l === 10 ? rot('d10').indexOf(String(v % 10)) : rot('d' + d.l).indexOf(v), val: v, fora: d.fora }); } return o; };
    function limpa(ja) { clearTimeout(some); if (!R || !R.dados.length) return; const v = vez, fim = () => { if (v !== vez) return; R.dados.forEach(d => limpaDado(d.g)); R.dados = []; render(); }; tela.style.opacity = 0; if (ja) fim(); else setTimeout(fim, 420); }
    /* ---------- batidas que se veem ---------- */
    function faz() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 20, 64, 64, 63); g.addColorStop(0, '#fff0'); g.addColorStop(.62, '#fff2'); g.addColorStop(.86, '#ffff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(2, 2);
      for (let i = 0; i < 14; i++) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, color: 0xffd58a })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = -1; R.scene.add(m); aneis.push(m); }
      const f = document.createElement('canvas'); f.width = f.height = 32; const y = f.getContext('2d'), k = y.createRadialGradient(16, 16, 1, 16, 16, 15); k.addColorStop(0, '#fff'); k.addColorStop(.35, '#ffe2a0'); k.addColorStop(1, '#ff9a3000'); y.fillStyle = k; y.fillRect(0, 0, 32, 32);
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(14 * 9 * 3), 3)); pontos = new T.Points(b, new T.PointsMaterial({ map: new T.CanvasTexture(f), size: .55, transparent: true, depthWrite: false })); pontos.frustumCulled = false; pontos.visible = false; pontos.renderOrder = 200; R.scene.add(pontos);
    }
    // as 14 primeiras batidas fortes na mesa: lugar, hora e força
    const golpesDe = (L, lista) => L.batidas.filter(b => b.tipo === 'mesa' && b.f > 20).slice(0, 14).map((b, n) => { const k = Math.min(L.n - 1, Math.round(b.t / L.dt)) * 7, q = L.q[b.i]; return { t: b.t, x: q[k], z: q[k + 2], f: Math.min(1, b.f / 95), s: n * 1.7 }; });
    // tudo é conta do tempo t: serve igual para rever; devolve se ainda há algo se mexendo
    function golpes(G, t, cor = 0xffd58a, k = 1) {
      const p = pontos.geometry.attributes.position; let tx = 0, tz = 0, vivo = false; p.array.fill(-999);
      aneis.forEach((m, i) => { const g = G[i], d = g ? t - g.t : -1, D = .42 * k; m.visible = d >= 0 && d < D; if (d >= 0 && d < .7 * k) { vivo = true; for (let j = 0; j < 9; j++) { const a = g.s + j * .698, v = (5 + (j * 7 % 5) * 2.2) * g.f * k, e = d * 1.15; if (d < .6 * k) p.setXYZ(i * 9 + j, g.x + Math.cos(a) * (.7 + v * e), Math.max(.06, (9 + (j * 5 % 4) * 3) * g.f * e - 26 * e * e), g.z + Math.sin(a) * (.7 + v * e)); } }
        if (d >= 0 && d < .5) { const f = g.f * g.f * Math.exp(-d * 11); tx += f * Math.sin(d * 74 + g.s); tz += f * Math.cos(d * 66); }
        if (!m.visible) return; const e = 1 - Math.pow(1 - d / D, 3); m.position.set(g.x, .02 + i * .001, g.z); m.scale.setScalar(.7 + e * (1.3 + 2 * g.f) * k); m.material.opacity = (1 - d / D) * .85 * g.f; m.material.color.set(g.cor || cor); });
      p.needsUpdate = true; pontos.visible = vivo; tx = Math.max(-1, Math.min(1, tx)); tz = Math.max(-1, Math.min(1, tz)); R.camera.position.set(base.x + tx * .22, base.y, base.z + tz * .22); mapa.style.transform = Math.abs(tx) + Math.abs(tz) > .02 ? `translate3d(${(tx * 5).toFixed(1)}px,${(tz * 5).toFixed(1)}px,0)` : ''; return vivo;
    }
    const quieto = () => { semMarcas(); aneis.forEach(m => { m.visible = false; }); if (pontos) pontos.visible = false; mapa.style.transform = ''; if (base) R.camera.position.copy(base); };
    /* ---------- valor máximo e mínimo (pedido do dono): cada dado reage no fim do lance ----------
       bom: salta, dá uma volta no ar e cai sobre um sol dourado; ruim: treme, apaga e racha a mesa em carmim. reage(lados, valor) = 'bom' | 'ruim' | '' vem do mapa */
    let reage = (l, v) => v === l ? 'bom' : v === 1 ? 'ruim' : '', chao = null;
    function marcas() {
      if (chao) return chao; const S = 256, tela2 = f => { const c = document.createElement('canvas'); c.width = c.height = S; f(c.getContext('2d')); return new T.CanvasTexture(c); }, M = S / 2;
      const sol = tela2(x => { x.translate(M, M); const g = x.createRadialGradient(0, 0, 6, 0, 0, M); g.addColorStop(0, '#fff6d8f0'); g.addColorStop(.3, '#ffd45ad0'); g.addColorStop(.7, '#f0932a66'); g.addColorStop(1, '#c0581000'); x.fillStyle = g; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? M * .66 : M, w = i % 2 ? .045 : .075; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); x.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); x.fill(); } const h = x.createRadialGradient(0, 0, 4, 0, 0, M * .55); h.addColorStop(0, '#fff3c8c0'); h.addColorStop(1, '#ffc44a00'); x.fillStyle = h; x.beginPath(); x.arc(0, 0, M * .55, 0, 7); x.fill(); });
      const racha = tela2(x => { x.translate(M, M); const g = x.createRadialGradient(0, 0, 10, 0, 0, M); g.addColorStop(0, '#180206f0'); g.addColorStop(.45, '#2a040ab0'); g.addColorStop(1, '#2a040a00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, M, 0, 7); x.fill(); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
        const traco = (a, d0, d1, w) => { const p = [[Math.cos(a) * d0, Math.sin(a) * d0]]; for (let d = d0; d < d1; d += 12) { a += (r() - .5) * .55; const u = p[p.length - 1]; p.push([u[0] + Math.cos(a) * 12, u[1] + Math.sin(a) * 12]); if (w > 2.4 && r() < .3) traco(a + (r() < .5 ? .8 : -.8), Math.hypot(...p[p.length - 1]), Math.min(d1, d + 50), w * .5); } for (const [c, l] of [['#ff2a4a66', w * 3.2], ['#d0203c', w], ['#ffb0a0', w * .35]]) { x.strokeStyle = c; x.lineWidth = l; x.lineJoin = x.lineCap = 'round'; x.beginPath(); p.forEach((q, k) => x[k ? 'lineTo' : 'moveTo'](...q)); x.stroke(); } };
        for (let i = 0; i < 9; i++) traco(i * .698 + r() * .4, 20, M * (.62 + r() * .3), 4.2); });
      const geo = new T.PlaneGeometry(2, 2), faz1 = map => { const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }); return { mat, l: Array.from({ length: MAX }, () => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = -2; R.scene.add(m); return m; }) }; };
      return chao = { bom: faz1(sol), ruim: faz1(racha) };
    }
    const semMarcas = () => { if (chao) for (const k of ['bom', 'ruim']) chao[k].l.forEach(m => { m.visible = false; }); };
    function extremos(eu) {
      const L = R.dados.map(d => ({ d, r: d.fora ? '' : reage(+d.t.slice(1), d.val) })).filter(x => x.r); if (!L.length || calmo()) return; const C = marcas(), DUR = 1.9, t0 = performance.now(), q0 = L.map(x => x.d.g.quaternion.clone()), p0 = L.map(x => x.d.g.position.clone()), eixo = new T.Vector3(0, 1, 0), gira = new T.Quaternion();
      const G = L.slice(0, 7).flatMap(({ d, r }, n) => (r === 'bom' ? [.04, .62] : [.02, .2]).map((t, i) => ({ t, x: d.g.position.x, z: d.g.position.z, f: r === 'bom' ? .9 : .7, s: n * 2 + i, cor: r === 'bom' ? 0xffd45a : 0xd0203c }))); if (navigator.vibrate && Som.ligado()) navigator.vibrate(L.some(x => x.r === 'bom') ? [30, 50, 60] : 120);
      const luz = L.map(x => x.d.g.children.map(m => m.material.emissiveIntensity));
      const passo = () => {
        if (eu !== vez) return semMarcas(); const t = (performance.now() - t0) / 1000, fim = t >= DUR; golpes(G, t, 0xffd45a, 1.5);
        const n = { bom: 0, ruim: 0 }; L.forEach(({ d, r }, i) => { const g = d.g, m = C[r].l[n[r]++], raio = d.vis === 'd20' || d.vis === 'd12' ? 3.5 : 3; m.visible = !fim; m.position.set(p0[i].x, .012 + i * .0007, p0[i].z);
          if (r === 'bom') { const u = Math.min(1, t / .62), h = 4 * u * (1 - u); g.position.y = p0[i].y + 2.6 * h; g.quaternion.copy(q0[i]).premultiply(gira.setFromAxisAngle(eixo, Math.PI * 2 * (1 - (1 - u) ** 2))); m.rotation.z = t * .9 + i; m.scale.setScalar(raio * (.35 + .65 * (1 - Math.exp(-6 * t))) * (1 + .05 * Math.sin(t * 9))); }
          else { const a = .16 * Math.exp(-3.2 * t); g.position.set(p0[i].x + a * Math.sin(t * 61 + i), p0[i].y, p0[i].z + a * Math.cos(t * 53)); m.rotation.z = i * 1.3; m.scale.setScalar(raio * .92 * (1 - Math.exp(-13 * t))); }
          g.children.forEach((c, k) => { const b = luz[i][k]; if (b) c.material.emissiveIntensity = b * (fim ? 1 : r === 'bom' ? 1 + 1.1 * Math.exp(-2.2 * t) : 1 - .6 * Math.exp(-3 * t) * (.6 + .4 * Math.sin(t * 40))); }); if (fim) { g.position.copy(p0[i]); g.quaternion.copy(q0[i]); } });
        const some1 = 1 - Math.max(0, (t - DUR * .6) / (DUR * .4)); C.bom.mat.opacity = Math.min(1, t * 7) * some1; C.ruim.mat.opacity = Math.min(1, t * 9) * some1; ordena(); if (fim) quieto(); render(); if (!fim) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }
    async function lanca(lista, area, L) {
      const eu = ++vez; ocupado = true; clearTimeout(some); mapa.style.transform = ''; const somP = Som.prepara(); await liga(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== nomeEstilo()) aquece();
      arruma(area, lista.length); render(); tela.style.transition = 'none'; tela.style.opacity = 1; void tela.offsetWidth; tela.style.transition = '';
      const rel0 = await Promise.race([somP, new Promise(ok => setTimeout(ok, 500))]) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .45 : .25; if (rel0) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05 });
      if (!L) { const o = { dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, alto: R.alto, saida: R.saida, sorte: () => sorte(4294967295) / 4294967296 };
        // do alto; se a pilha não assentar, o lance rasteiro do aplicativo; só em último caso, parados
        for (const alto of [R.alto, 0]) { const g = FisicaDados.passos({ ...o, alto }); let r = g.next(); while (!r.done) { if (eu !== vez) return false; const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); } L = r.value; if (L) break; } L = L || parados(lista); }
      const falta = maos * 1000 - (performance.now() - ini); if (rel0 && falta > 0) await new Promise(ok => setTimeout(ok, falta)); if (eu !== vez) return false;
      const v = new T.Vector3();
      lista.forEach((d, i) => { const o = { ...d, g: dado(d.vis), q: L.q[i] }, m = o.g.userData.m, n = (L.n - 1) * 7, fq = new T.Quaternion(o.q[n + 3], o.q[n + 4], o.q[n + 5], o.q[n + 6]), s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2, bom = -9;
        m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
        for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; o.sim = k; } } R.dados.push(o); });
      const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt, quadro = t => { const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
        for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f); qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); } ordena(); };
      const rel = Som.ligado() ? Som.relogio() : null; if (rel && !calmo()) Som.lance(L, lista, rel.agora + .05);
      const G = calmo() ? [] : golpesDe(L, lista); let tremeu = false;
      const t0 = calmo() ? -1e9 : performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
      await new Promise(fim => { const passo = () => { if (eu !== vez) return fim(); const t = (performance.now() - t0) / 1000; quadro(Math.min(t, tFim)); if (t >= tFim) return fim(); golpes(G, t); if (!tremeu && G[0] && t >= G[0].t) { tremeu = true; if (navigator.vibrate && Som.ligado()) navigator.vibrate(18); } render(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
      if (eu !== vez) return false;
      // regra do dono: no d20, 20 natural mostra 25 e 1 natural mostra −5; o dado que não conta fica apagado
      for (const d of R.dados) { const n = conta(d);
        if (d.vis !== 'd4') d.g.children.forEach((p, i) => { if (i > 1 && p.material.map) { const vale = i === 2 + d.fi; p.material.opacity = vale ? 1 : .38; p.material.emissiveIntensity = vale ? 1 : .2; if (vale) p.scale.multiplyScalar(1.12); } }); if (n !== d.val) { const m = d.g.children[2 + d.fi].material; m.map = m.emissiveMap = textura(String(n).replace('-', '−'), ESTILOS[R.estilo].num); m.needsUpdate = true; }
        if (d.fora) d.g.children.forEach(m => { m.material.color.multiplyScalar(.3); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= .25; if (m.material.envMapIntensity) m.material.envMapIntensity *= .25; }); }
      quieto(); render(); extremos(eu); ult = { lista, L }; ocupado = false; some = setTimeout(() => limpa(), 12000); return true;
    }
    const rola = (l, area) => { const t = lista3(l); return t.length ? lanca(t, area) : Promise.resolve(true); };
    addEventListener('resize', () => limpa(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) Som.para(); });
    // para os testes: só a conta do lance, sem mostrar
    const prova = (n, a) => { arruma(a, n); return FisicaDados.simula({ dados: Array(n).fill({ sol: modelo('d6').sol }), x: R.X, z: R.Z, alto: R.alto, saida: R.saida }); };
    return { regra(v, f) { regra20 = v; reage = f; }, prova, MAX, FIS, liga, sorteia: n => sorte(n) + 1, conta: (l, v) => conta({ t: 'd' + l, val: v }), rola: async (l, a) => { await liga(); return rola(l, a); }, rever: a => ult ? lanca(ult.lista, a, ult.L) : Promise.resolve(false), limpa, para() { vez++; ocupado = false; Som.para(); quieto(); limpa(true); }, get ocupado() { return ocupado; }, naMesa: () => R ? R.dados.length : 0,
      estilos: () => [['auto', 'Carmesim', ESTILOS['Padrão']], ...Object.keys(ESTILOS).filter(k => k !== 'Padrão').map(k => [k, ESTILOS[k].nome, ESTILOS[k]])].map(([k, n, e]) => ({ k, n, fundo: amostra(e), on: (prefEstilo() === 'Padrão' ? 'auto' : prefEstilo()) === k })), estilo(k) { try { localStorage.setItem('ficha:dado', k); } catch (e) { /* sem espaço */ } },
      som(v) { if (v === undefined) return Som.ligado(); try { localStorage.setItem('ficha:som', v ? '1' : '0'); } catch (e) { /* sem espaço */ } if (v) Som.prepara().then(() => Som.toca('mesa', { g: .7 })); else Som.para(); } };
  })();
