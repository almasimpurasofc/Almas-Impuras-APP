  /* Dados sobre o mapa: trecho encaixado por mapa/build.py dentro de src/dados3d.js (usa o mesmo motor, resinas, sons e física).
     Tela transparente por cima do mapa e por baixo das barras; os dados entram por baixo, batem nas bordas da área livre e só deixam a sombra.
     Só desenha durante o lance e uma vez ao parar. sorteia(n) = crypto; rola(lista [{l lados, val, fora}], area em pixels). */
  const Mesa = (() => {
    const MAX = 20, FIS = { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 2, 3: 1 }, tela = $d('#ddTela'); let pronta = null, vez = 0, some = 0, ult = null, guarda = null, ocupado = false;
    const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    function liga() {
      return pronta || (pronta = carregar().then(() => { prepara(); tela.id = 'dadosmesa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela); R.chao.visible = false; R.borda.forEach(b => b.forEach(m => { m.visible = false; }));
        R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); const s = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .42 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.scene.add(s); R.camera.near = 1; R.camera.far = 400; aquece(); }).catch(e => { pronta = null; throw e; }));
    }
    // um dado escondido segura os programas da placa de vídeo prontos: o primeiro lance não engasga
    function aquece() { if (guarda) limpaDado(guarda); R.estilo = nomeEstilo(); arruma({ x: 0, y: 0, w: innerWidth, h: innerHeight }, 1); guarda = dado('d20'); R.dados = [{ g: guarda }]; guarda.position.set(0, 1, 0); tela.style.opacity = 0; render(); R.dados = []; R.scene.remove(guarda.userData.contato); guarda.visible = false; render(); }
    function limpaDado(g) { tira(g); g.children.forEach((m, i) => { m.material.dispose(); if (i > 1 && m.geometry !== g.userData.m.geo) m.geometry.dispose(); }); g.userData.contato.material.dispose(); }
    // sobre o mapa, a resina precisa de um fundo próprio: a parte de trás do dado, escura e sem transparência
    function dado(vis) { const g = criaDado(vis, vis), c = new T.Color(ESTILOS[R.estilo].casca).multiplyScalar(.2), f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: c, side: T.BackSide })); g.add(f); R.scene.add(g);
      // número maior e com luz própria, miolo mais escuro: sobre o mapa o valor precisa ser lido de longe
      g.children.forEach((p, i) => { const m = p.material; if (!i) { m.color.setScalar(.5); m.emissiveIntensity *= .45; } else if (i > 1 && m.map) { p.scale.setScalar(vis === 'd20' ? 1.42 : vis === 'd4' ? 1.15 : 1.25); m.metalness = .35; m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .6; } }); return g; }
    function arruma(a, n) {
      const W = innerWidth, H = innerHeight, c = R.camera; let px = Math.max(26, Math.min(38, Math.min(W, H) / 13)); const mz = n > 12 ? 10 : 7.5, X = () => Math.max(3.6, Math.min(11, a.w / 2 / px)), Z = () => Math.max(3.6, Math.min(mz, a.h / 2 / px)), pede = (9 + 3.1 * n) * (1 + Math.max(0, n - 12) * .07); while (X() * Z() < pede && px > 13) px *= .96;
      R.X = X(); R.Z = Z(); R.renderer.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix();
      const D = H / (2 * px * Math.tan(Math.PI / 12)), x = (W / 2 - a.x - a.w / 2) / px, z = (H / 2 - a.y - a.h / 2) / px; c.position.set(x, D * .985, z + D * .17); c.lookAt(x, 0, z);
      const s = R.sol.shadow.camera, k = Math.max(R.X, R.Z) + 6; Object.assign(s, { left: -k, right: k, top: k, bottom: -k }); s.updateProjectionMatrix();
    }
    const lista3 = l => { const o = []; for (const d of l) { if (!FIS[d.l] || o.length + FIS[d.l] > MAX) continue; const rot = t => modelo(t).rot, v = d.val;
      if (d.l === 100) o.push({ t: 'd100', vis: 'd10x', fi: rot('d10').indexOf(String(Math.floor(v % 100 / 10))), val: v, fora: d.fora }, { t: 'd100', vis: 'd10', fi: rot('d10').indexOf(String(v % 10)), val: v, fora: d.fora });
      else o.push({ t: 'd' + d.l, vis: 'd' + d.l, fi: d.l === 10 ? rot('d10').indexOf(String(v % 10)) : rot('d' + d.l).indexOf(v), val: v, fora: d.fora }); } return o; };
    function limpa(ja) { clearTimeout(some); if (!R || !R.dados.length) return; const v = vez, fim = () => { if (v !== vez) return; R.dados.forEach(d => limpaDado(d.g)); R.dados = []; render(); }; tela.style.opacity = 0; if (ja) fim(); else setTimeout(fim, 420); }
    async function lanca(lista, area, L) {
      const eu = ++vez; ocupado = true; clearTimeout(some); const somP = Som.prepara(); await liga(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== nomeEstilo()) aquece();
      arruma(area, lista.length); render(); tela.style.transition = 'none'; tela.style.opacity = 1; void tela.offsetWidth; tela.style.transition = '';
      const rel0 = await Promise.race([somP, new Promise(ok => setTimeout(ok, 500))]) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .45 : .25; if (rel0) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05 });
      if (!L) { const g = FisicaDados.passos({ dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, sorte: () => sorte(4294967295) / 4294967296 }); let r = g.next(); while (!r.done) { if (eu !== vez) return false; const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); } L = r.value || parados(lista); }
      const falta = maos * 1000 - (performance.now() - ini); if (rel0 && falta > 0) await new Promise(ok => setTimeout(ok, falta)); if (eu !== vez) return false;
      const v = new T.Vector3();
      lista.forEach((d, i) => { const o = { ...d, g: dado(d.vis), q: L.q[i] }, m = o.g.userData.m, n = (L.n - 1) * 7, fq = new T.Quaternion(o.q[n + 3], o.q[n + 4], o.q[n + 5], o.q[n + 6]), s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2, bom = -9;
        m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
        for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; o.sim = k; } } R.dados.push(o); });
      const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt, quadro = t => { const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
        for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f); qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); } ordena(); };
      const rel = Som.ligado() ? Som.relogio() : null; if (rel && !calmo()) Som.lance(L, lista, rel.agora + .05);
      const t0 = calmo() ? -1e9 : performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
      await new Promise(fim => { const passo = () => { if (eu !== vez) return fim(); const t = (performance.now() - t0) / 1000; quadro(Math.min(t, tFim)); if (t >= tFim) return fim(); render(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
      if (eu !== vez) return false;
      // regra do dono: no d20, 20 natural mostra 25 e 1 natural mostra −5; o dado que não conta fica apagado
      for (const d of R.dados) { const n = conta(d);
        if (d.vis !== 'd4') d.g.children.forEach((p, i) => { if (i > 1 && p.material.map) { const vale = i === 2 + d.fi; p.material.opacity = vale ? 1 : .38; p.material.emissiveIntensity = vale ? 1 : .2; if (vale) p.scale.multiplyScalar(1.12); } }); if (n !== d.val) { const m = d.g.children[2 + d.fi].material; m.map = m.emissiveMap = textura(String(n).replace('-', '−'), ESTILOS[R.estilo].num); m.needsUpdate = true; }
        if (d.fora) d.g.children.forEach(m => { m.material.color.multiplyScalar(.3); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= .25; if (m.material.envMapIntensity) m.material.envMapIntensity *= .25; }); }
      render(); ult = { lista, L }; ocupado = false; some = setTimeout(() => limpa(), 12000); return true;
    }
    const rola = (l, area) => { const t = lista3(l); return t.length ? lanca(t, area) : Promise.resolve(true); };
    addEventListener('resize', () => limpa(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) Som.para(); });
    return { MAX, FIS, liga, sorteia: n => sorte(n) + 1, conta: (l, v) => conta({ t: 'd' + l, val: v }), rola: async (l, a) => { await liga(); return rola(l, a); }, rever: a => ult ? lanca(ult.lista, a, ult.L) : Promise.resolve(false), limpa, para() { vez++; ocupado = false; Som.para(); limpa(true); }, get ocupado() { return ocupado; }, naMesa: () => R ? R.dados.length : 0,
      estilos: () => [['auto', 'Carmesim', ESTILOS['Padrão']], ...Object.keys(ESTILOS).filter(k => k !== 'Padrão').map(k => [k, ESTILOS[k].nome, ESTILOS[k]])].map(([k, n, e]) => ({ k, n, fundo: amostra(e), on: (prefEstilo() === 'Padrão' ? 'auto' : prefEstilo()) === k })), estilo(k) { try { localStorage.setItem('ficha:dado', k); } catch (e) { /* sem espaço */ } },
      som(v) { if (v === undefined) return Som.ligado(); try { localStorage.setItem('ficha:som', v ? '1' : '0'); } catch (e) { /* sem espaço */ } if (v) Som.prepara().then(() => Som.toca('mesa', { g: .7 })); else Som.para(); } };
  })();
