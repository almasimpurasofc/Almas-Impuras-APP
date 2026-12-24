  /* Dados sobre o mapa: trecho encaixado por mapa/build.py dentro de src/dados3d.js (usa o mesmo motor, resinas, sons e física).
     Tela transparente por cima do mapa e por baixo das barras; os dados entram por baixo, batem nas bordas da área livre e só deixam a sombra.
     Lance do alto (pedido do dono): grandes perto de quem olha, caem girando, quicam, levantam faíscas e tremem o mapa; efeitos em golpes().
     Só desenha durante o lance e uma vez ao parar. sorteia(n) = crypto; rola(lista [{l lados, val, fora, de}], area em pixels).
     de = {id, nome, cor, saco}: dado de outra pessoa da sala, com o desenho dela, um anel da cor dela e o nome por cima (#dadosnomes) quando para. */
  const Mesa = (() => {
    const MAX = 20, FIS = { 4: 1, 6: 1, 8: 1, 10: 1, 12: 1, 20: 1, 100: 2, 3: 1 }, tela = $d('#ddTela'); let pronta = null, vez = 0, some = 0, ult = null, guarda = null, ocupado = false, base = null, aneis = [], pontos = null; const mapa = document.querySelector('#tela');
    const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
    function liga() {
      return pronta || (pronta = carregar().then(() => { prepara(); tela.id = 'dadosmesa'; tela.setAttribute('aria-hidden', 'true'); document.body.append(tela); R.chao.visible = false; R.borda.forEach(b => b.forEach(m => { m.visible = false; }));
        R.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); const s = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .42 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.scene.add(s); R.camera.near = 1; R.camera.far = 400; R.sol.position.multiplyScalar(7); R.sol.shadow.camera.near = 20; R.sol.shadow.camera.far = 180; faz(); aquece(); }).catch(e => { pronta = null; throw e; }));
    }
    // um dado escondido segura os programas da placa de vídeo prontos: o primeiro lance não engasga
    function aquece() { if (guarda) limpaDado(guarda); R.estilo = marcaSaco(); arruma({ x: 0, y: 0, w: innerWidth, h: innerHeight }, 1); guarda = dado('d20'); R.dados = [{ g: guarda }]; guarda.position.set(0, 1, 0); tela.style.opacity = 0; render(); R.dados = []; R.scene.remove(guarda.userData.contato); guarda.visible = false; render(); }
    function limpaDado(g) { tira(g); if (g.userData.marca) { R.scene.remove(g.userData.marca); g.userData.marca.material.dispose(); } g.children.forEach((m, i) => { m.material.dispose(); if (i > 1 && m.geometry !== g.userData.m.geo) m.geometry.dispose(); }); g.userData.contato.material.dispose(); }
    // sobre o mapa, a resina precisa de um fundo próprio: a parte de trás do dado, escura e sem transparência
    function dado(vis, t = vis) { const g = criaDado(vis, vis, t), c = new T.Color(doDado(t).E.casca).multiplyScalar(.2), f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: c, side: T.BackSide })); g.add(f); R.scene.add(g);
      // número maior e com luz própria, miolo mais escuro: sobre o mapa o valor precisa ser lido de longe
      g.children.forEach((p, i) => { const m = p.material; if (!i) { m.color.setScalar(.5); m.emissiveIntensity *= .45; } else if (i > 1 && m.map) { p.scale.setScalar(vis === 'd20' ? 1.42 : vis === 'd4' ? 1.15 : 1.25); m.metalness = .35; m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .6; } }); return g; }
    function arruma(a, n) {
      topo = a.y;
      const W = innerWidth, H = innerHeight, c = R.camera; let px = Math.max(26, Math.min(38, Math.min(W, H) / 13)); const mz = n > 12 ? 10 : 7.5, X = () => Math.max(3.6, Math.min(11, a.w / 2 / px)), Z = () => Math.max(3.6, Math.min(mz, a.h / 2 / px)), pede = (9 + 3.1 * n) * (1 + Math.max(0, n - 12) * .13); while (X() * Z() < pede && px > 13) px *= .96;
      R.X = X(); R.Z = Z(); R.renderer.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix();
      const D = H / (2 * px * Math.tan(Math.PI / 12)), x = (W / 2 - a.x - a.w / 2) / px, z = (H / 2 - a.y - a.h / 2) / px; c.position.set(x, D * .985, z + D * .17); c.lookAt(x, 0, z); base = c.position.clone();
      // altura e ponto de saída: fora da tela, por baixo, mais ou menos no meio do caminho até os olhos
      R.alto = D * .56; R.saida = z + .17 * R.alto + H / 2 / px * (1 - R.alto / D) + 2;
      const s = R.sol.shadow.camera, k = Math.max(R.X, R.Z) + 6; Object.assign(s, { left: -k, right: k, top: k, bottom: -k }); s.updateProjectionMatrix();
    }
    // nome de quem rolou em cima do dado mais alto de cada pessoa, e um anel da cor dela embaixo de cada dado
    const nomes = document.createElement('div'); nomes.id = 'dadosnomes'; nomes.setAttribute('aria-hidden', 'true'); document.body.append(nomes);
    let topo = 0;   // o nome não vai para trás da barra do alto: perto dela, fica embaixo do dado
    // no acerto e na falha crítica o mapa escurece em volta do dado: num mapa claro, o efeito sumia
    const veu = document.createElement('div'); veu.id = 'dadosveu'; veu.setAttribute('aria-hidden', 'true'); document.body.append(veu); let veuT = 0;
    const semVeu = () => { clearTimeout(veuT); veu.classList.remove('on'); };
    function poeVeu(L) { const v = new T.Vector3(); let x = 0, y = 0; for (const { g } of L) { v.set(g.position.x, 0, g.position.z).project(R.camera); x += (v.x + 1) / 2 * innerWidth / L.length; y += (1 - v.y) / 2 * innerHeight / L.length; } veu.style.setProperty('--x', x.toFixed(0) + 'px'); veu.style.setProperty('--y', y.toFixed(0) + 'px'); veu.classList.add('on'); clearTimeout(veuT); veuT = setTimeout(semVeu, 2350); }
    const semNomes = () => { nomes.textContent = ''; };
    function assina() {
      semNomes(); const P = new Map(), v = new T.Vector3(); for (const d of R.dados) { if (!d.de) continue; const m = new T.Mesh(aneis[0].geometry, new T.MeshBasicMaterial({ map: aneis[0].material.map, transparent: true, depthWrite: false, color: new T.Color(d.de.cor) })); m.rotation.x = -Math.PI / 2; m.position.set(d.g.position.x, .016, d.g.position.z); m.scale.setScalar(d.g.userData.m.sol.raio * 1.38); m.renderOrder = -1; R.scene.add(m); d.g.userData.marca = m;
        const r = d.g.userData.m.sol.raio * 1.2, em = z => { v.set(d.g.position.x, 0, d.g.position.z + z).project(R.camera); return (1 - v.y) / 2 * innerHeight; }, y = em(-r), y2 = em(r), x = (v.x + 1) / 2 * innerWidth, p = P.get(d.de.id); if (!p || y < p.y) P.set(d.de.id, { x, y, y2, de: d.de }); }
      for (const p of P.values()) { const b = document.createElement('b'); b.textContent = p.de.nome; const alto = p.y - 34 < topo; if (alto) b.className = 'baixo'; b.style.cssText = `left:${Math.max(40, Math.min(innerWidth - 40, p.x)).toFixed(0)}px;top:${(alto ? p.y2 + 6 : p.y - 6).toFixed(0)}px;--k:${p.de.cor}`; nomes.append(b); }
    }
    const lista3 = l => { const o = []; for (const d of l) { if (!FIS[d.l] || o.length + FIS[d.l] > MAX) continue; const rot = t => modelo(t).rot, v = d.val;
      if (d.l === 100) o.push({ t: 'd100', vis: 'd10x', fi: rot('d10').indexOf(String(Math.floor(v % 100 / 10))), val: v, fora: d.fora, de: d.de }, { t: 'd100', vis: 'd10', fi: rot('d10').indexOf(String(v % 10)), val: v, fora: d.fora, de: d.de });
      else o.push({ t: 'd' + d.l, vis: 'd' + d.l, fi: d.l === 10 ? rot('d10').indexOf(String(v % 10)) : rot('d' + d.l).indexOf(v), val: v, fora: d.fora, de: d.de }); } return o; };
    function limpa(ja) { clearTimeout(some); semNomes(); semVeu(); if (!R || !R.dados.length) return; const v = vez, fim = () => { if (v !== vez) return; paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; render(); }; tela.style.opacity = 0; if (ja) fim(); else setTimeout(fim, 420); }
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
    let treme = true;   // o lance dos outros não sacode o mapa de quem está mexendo nele
    function golpes(G, t, cor = 0xffd58a, k = 1) {
      const p = pontos.geometry.attributes.position; let tx = 0, tz = 0, vivo = false; p.array.fill(-999);
      aneis.forEach((m, i) => { const g = G[i], d = g ? t - g.t : -1, D = .42 * k; m.visible = d >= 0 && d < D; if (d >= 0 && d < .7 * k) { vivo = true; for (let j = 0; j < 9; j++) { const a = g.s + j * .698, v = (5 + (j * 7 % 5) * 2.2) * g.f * k, e = d * 1.15; if (d < .6 * k) p.setXYZ(i * 9 + j, g.x + Math.cos(a) * (.7 + v * e), Math.max(.06, (9 + (j * 5 % 4) * 3) * g.f * e - 26 * e * e), g.z + Math.sin(a) * (.7 + v * e)); } }
        if (d >= 0 && d < .5) { const f = g.f * g.f * Math.exp(-d * 11); tx += f * Math.sin(d * 74 + g.s); tz += f * Math.cos(d * 66); }
        if (!m.visible) return; const e = 1 - Math.pow(1 - d / D, 3); m.position.set(g.x, .02 + i * .001, g.z); m.scale.setScalar(.7 + e * (1.3 + 2 * g.f) * k); m.material.opacity = (1 - d / D) * .85 * g.f; m.material.color.set(g.cor || cor); });
      p.needsUpdate = true; pontos.visible = vivo; tx = Math.max(-1, Math.min(1, tx)); tz = Math.max(-1, Math.min(1, tz)); R.camera.position.set(base.x + tx * .22, base.y, base.z + tz * .22); mapa.style.transform = treme && Math.abs(tx) + Math.abs(tz) > .02 ? `translate3d(${(tx * 5).toFixed(1)}px,${(tz * 5).toFixed(1)}px,0)` : ''; return vivo;
    }
    const quieto = () => { aneis.forEach(m => { m.visible = false; }); if (pontos) pontos.visible = false; mapa.style.transform = ''; if (base) R.camera.position.copy(base); };
    /* ---------- valor máximo e mínimo (pedido do dono): cada dado reage no fim do lance, com o efeito do saco do jogador (dados-fx.js) ----------
       reage(lados, valor) = 'bom' | 'ruim' | '' vem do mapa; ao pousar, o anel e as faíscas de golpes() na cor do efeito */
    let reage = (l, v) => v === l ? 'bom' : v === 1 ? 'ruim' : '';
    function cena(eu, L) {
      L = L.filter(x => x.r && x.k !== 'nada'); if (!L.length || calmo()) return; const cor = x => DadosFx.TIPOS[x.k][x.r === 'bom' ? 'luz' : 'sombra'];
      const G = L.flatMap((x, n) => DadosFx.pouso(x.k, x.r).map((t, i) => ({ t, x: x.g.position.x, z: x.g.position.z, f: x.r === 'bom' ? .8 : .55, s: n * 2 + i, cor: cor(x) }))).slice(0, 14); if (treme && navigator.vibrate && Som.ligado()) navigator.vibrate(L.some(x => x.r === 'bom') ? [30, 50, 60] : 120);
      poeVeu(L); encena(L, { raio: L.length > 3 ? 3.4 : 4.5, vivo: () => eu === vez, cada: (t, fim) => { golpes(G, t, 0xffd45a, 1.5); if (fim) quieto(); } });
    }
    const extremos = eu => cena(eu, R.dados.map(d => { const r = d.fora ? '' : reage(+d.t.slice(1), d.val); return { g: d.g, r, k: r && com(d.de && d.de.saco, () => efeito(d.t, r)) }; }));
    // prévia do saco de dados: um dado parado no meio da área livre, com ou sem o efeito. Não é rolagem: nada é sorteado nem anotado
    async function mostra(t, modo, area) {
      if (ocupado) return; const eu = ++vez; clearTimeout(some); await liga(); if (eu !== vez) return; paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== marcaSaco()) aquece(); arruma(area, 1); quieto(); semNomes(); semVeu(); treme = true;
      const o = alvoDe(t, modo), g = dado(o.vis, o.t), m = g.userData.m, fi = m.rot.findIndex(v => String(v) === String(o.vis === 'd10x' ? String(o.v)[0] : o.v)); g.quaternion.copy(qFinal(m, fi, o.vis === 'd4')); g.position.set(0, m.raio, 0); const d = { t: o.t, vis: o.vis, val: +o.v, fi, g }; if (o.t === 'd20') trocaNum(d); R.dados = [d];
      tela.style.opacity = 1; ordena(); render(); if (modo) cena(eu, [{ g, r: modo, k: efeito(t, modo) }]); some = setTimeout(() => limpa(), 3000);
    }
    async function lanca(lista, area, L) {
      const eu = ++vez, meu = lista.some(d => !d.de); ocupado = true; clearTimeout(some); semNomes(); semVeu(); mapa.style.transform = ''; treme = meu; const somP = Som.prepara(); await liga(); paraFx(); R.dados.forEach(d => limpaDado(d.g)); R.dados = []; if (R.estilo !== marcaSaco()) aquece();
      arruma(area, lista.length); render(); tela.style.transition = 'none'; tela.style.opacity = 1; void tela.offsetWidth; tela.style.transition = '';
      const rel0 = await Promise.race([somP, new Promise(ok => setTimeout(ok, 500))]) && (meu || Som.vivo()) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .45 : .25; if (rel0) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05 });
      if (!L) { const o = { dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, alto: R.alto, saida: R.saida, sorte: () => sorte(4294967295) / 4294967296 };
        // do alto; se a pilha não assentar, o lance rasteiro do aplicativo; só em último caso, parados
        for (const alto of [R.alto, 0]) { const g = FisicaDados.passos({ ...o, alto }); let r = g.next(); while (!r.done) { if (eu !== vez) return false; const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); } L = r.value; if (L) break; } L = L || parados(lista); }
      const falta = maos * 1000 - (performance.now() - ini); if (rel0 && falta > 0) await new Promise(ok => setTimeout(ok, falta)); if (eu !== vez) return false;
      const v = new T.Vector3();
      lista.forEach((d, i) => { const o = { ...d, g: com(d.de && d.de.saco, () => dado(d.vis, d.t)), q: L.q[i] }, m = o.g.userData.m, n = (L.n - 1) * 7, fq = new T.Quaternion(o.q[n + 3], o.q[n + 4], o.q[n + 5], o.q[n + 6]), s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2, bom = -9;
        m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
        for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; o.sim = k; } } R.dados.push(o); });
      const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt, quadro = t => { const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
        for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f); qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); } ordena(); };
      const rel = Som.ligado() && (meu || Som.vivo()) ? Som.relogio() : null; if (rel && !calmo()) Som.lance(L, lista, rel.agora + .05);
      const G = calmo() ? [] : golpesDe(L, lista); let tremeu = false;
      const t0 = calmo() ? -1e9 : performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
      await new Promise(fim => { const passo = () => { if (eu !== vez) return fim(); const t = (performance.now() - t0) / 1000; quadro(Math.min(t, tFim)); if (t >= tFim) return fim(); golpes(G, t); if (!tremeu && G[0] && t >= G[0].t) { tremeu = true; if (meu && navigator.vibrate && Som.ligado()) navigator.vibrate(18); } render(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
      if (eu !== vez) return false;
      // regra do dono: no d20, 20 natural mostra 25 e 1 natural mostra −5; o dado que não conta fica apagado
      for (const d of R.dados) { const n = conta(d);
        if (d.vis !== 'd4') d.g.children.forEach((p, i) => { if (i > 1 && p.material.map) { const vale = i === 2 + d.fi; p.material.opacity = vale ? 1 : .38; p.material.emissiveIntensity = vale ? 1 : .2; if (vale) p.scale.multiplyScalar(1.12); } }); if (n !== d.val) trocaNum(d);
        if (d.fora) d.g.children.forEach(m => { m.material.color.multiplyScalar(.3); if (m.material.emissiveIntensity) m.material.emissiveIntensity *= .25; if (m.material.envMapIntensity) m.material.envMapIntensity *= .25; }); }
      quieto(); assina(); render(); extremos(eu); ult = { lista, L }; ocupado = false; some = setTimeout(() => limpa(), 3000); return true;
    }
    const rola = (l, area) => { const t = lista3(l); return t.length ? lanca(t, area) : Promise.resolve(true); };
    addEventListener('resize', () => limpa(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) Som.para(); });
    // para os testes: só a conta do lance, sem mostrar
    const prova = (n, a) => { arruma(a, n); return FisicaDados.simula({ dados: Array(n).fill({ sol: modelo('d6').sol }), x: R.X, z: R.Z, alto: R.alto, saida: R.saida }); };
    return { meuSaco, sacoBom, regra(v, f) { regra20 = v; reage = f; }, prova, MAX, FIS, liga, sorteia: n => sorte(n) + 1, conta: (l, v) => conta({ t: 'd' + l, val: v }), rola: async (l, a) => { await liga(); return rola(l, a); }, rever: a => ult ? lanca(ult.lista, a, ult.L) : Promise.resolve(false), limpa, mostra, para() { vez++; ocupado = false; if (R) paraFx(); Som.para(); quieto(); limpa(true); semNomes(); semVeu(); }, get ocupado() { return ocupado; }, naMesa: () => R ? R.dados.length : 0, olha: () => R.dados.map(d => ({ t: d.t, val: d.val, nome: d.de && d.de.nome, saco: d.de && d.de.saco })),
      som(v) { if (v === undefined) return Som.ligado(); try { localStorage.setItem('ficha:som', v ? '1' : '0'); } catch (e) { /* sem espaço */ } if (v) Som.prepara().then(() => Som.toca('mesa', { g: .7 })); else Som.para(); } };
  })();
