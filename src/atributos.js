/* Valores de atributo (0.9.1), Passo 3 do livro: Compra de Pontos (27 pontos, o padrão), Conjunto Padrão (15, 14, 13, 12, 10, 8)
   ou Geração Aleatória (4d6, somam-se os três maiores, seis vezes). Os dois últimos só com a permissão do mestre.
   Os valores escolhidos são a base; o bônus da raça soma por cima ("à sua escolha" = um atributo escolhido +2).
   S.pa = {m:'compra'|'padrao'|'aleatorio', b:{for..car}, r:[valores rolados], rd:[[dados]], esc:'k'} guarda a última distribuição.
   Atrib.melhor(m, classes, raca, valores) acha a distribuição que mais combina com a(s) classe(s) (usada pelo NPC aleatório e por "Sugerir"). */
(function () {
  const CUSTO = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }, PONTOS = 27, PADRAO = [15, 14, 13, 12, 10, 8];
  const MET = { compra: 'Compra de pontos', padrao: 'Conjunto padrão', aleatorio: 'Geração aleatória' };
  const K = AT.map(a => a[0]);
  /* ordem de importância dos atributos em cada classe (o primeiro é o principal), conferida pelo dono */
  const ORD = {
    'Assassino': ['des', 'int', 'for', 'con', 'sab', 'car'], 'Berserker': ['for', 'con', 'des', 'sab', 'int', 'car'],
    'Caçador': ['des', 'sab', 'con', 'for', 'int', 'car'], 'Discípulo de Gaia': ['sab', 'con', 'des', 'int', 'car', 'for'],
    'Elementar': ['int', 'con', 'des', 'sab', 'car', 'for'], 'Escudeiro': ['con', 'for', 'car', 'des', 'sab', 'int'],
    'Guerreiro': ['for', 'con', 'des', 'sab', 'int', 'car'], 'Monge': ['des', 'sab', 'con', 'for', 'int', 'car'],
    'Paladino': ['car', 'for', 'con', 'sab', 'des', 'int'], 'Samurai': ['des', 'sab', 'con', 'for', 'int', 'car']
  };
  const PESO = [100, 30, 10, 3, 1, 0.3];
  const R = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const md = v => Math.floor((v - 10) / 2);
  const custo = b => K.reduce((s, k) => s + (CUSTO[b[k]] ?? 99), 0);
  const ATN = { 'Força': 'for', 'Destreza': 'des', 'Constituição': 'con', 'Inteligência': 'int', 'Sabedoria': 'sab', 'Carisma': 'car' };
  function bonusRaca(r) {
    const e = SYS.r.e.find(x => x.n === r); if (!e) return {};
    const t = e.b.filter(b => b.k == 'p').map(b => b.t).join(' ').replace(/[\u0001\u0002]/g, ''), o = {};
    const m = t.match(/Aumento no Valor de Atributo\.([^.]*\.)/); if (!m) return o;
    if (/à sua escolha em 2/.test(m[1])) { o.escolha = 2; return o; }
    for (const x of m[1].matchAll(/([+\-–−]\d+) em (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)/g)) o[ATN[x[2]]] = +x[1].replace(/[–−]/, '-');
    return o;
  }
  /* pesos de cada atributo pelas classes (multiclasse: pesa pelo nível) */
  function pesos(cls) {
    const w = Object.fromEntries(K.map(k => [k, 0])); let tot = 0;
    (cls || []).forEach(c => { const o = ORD[c.n], l = Math.max(1, Math.floor(nu(c.l)) || 1); if (!o) return; tot += l; o.forEach((k, i) => w[k] += PESO[i] * l); });
    if (!tot) ['con', 'des', 'for', 'sab', 'int', 'car'].forEach((k, i) => w[k] = PESO[i]); else K.forEach(k => w[k] /= tot);
    return w;
  }
  const nota = (fin, w) => K.reduce((s, k) => s + w[k] * (md(fin[k]) + 0.1 * fin[k]), 0);
  const comRaca = (b, br, esc) => Object.fromEntries(K.map(k => [k, b[k] + (br.escolha ? (k === esc ? br.escolha : 0) : (br[k] || 0))]));
  const escMelhor = (b, w) => K.reduce((a, k) => (w[k] * (md(b[k] + 2) - md(b[k])) + w[k] * 0.02 > w[a] * (md(b[a] + 2) - md(b[a])) + w[a] * 0.02 ? k : a), K[0]);
  /* permutações de 6 valores entre os atributos */
  function perms(a) { if (a.length < 2) return [a]; const o = []; a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach(p => o.push([x, ...p]))); return o; }
  let COMBOS = null;
  function combos() { /* todas as compras possíveis de exatamente 27 pontos */
    if (COMBOS) return COMBOS; COMBOS = []; const V = [8, 9, 10, 11, 12, 13, 14, 15], c = [0, 0, 0, 0, 0, 0];
    (function f(i, s) { if (i === 6) { if (s === PONTOS) COMBOS.push(c.map(j => V[j])); return; } for (let j = 0; j < 8; j++) { const n = s + CUSTO[V[j]]; if (n > PONTOS) break; c[i] = j; f(i + 1, n); } })(0, 0);
    return COMBOS;
  }
  function melhor(m, cls, raca, vals) {
    const w = pesos(cls), br = bonusRaca(raca), ruido = () => Math.random() * 1e-4;
    let best = null, bn = -Infinity;
    const testa = arr => { const b = Object.fromEntries(K.map((k, i) => [k, arr[i]])), esc = br.escolha ? escMelhor(b, w) : '', n = nota(comRaca(b, br, esc), w) + ruido(); if (n > bn) { bn = n; best = { b, esc }; } };
    if (m === 'compra') combos().forEach(testa);
    else { const P = perms((vals && vals.length === 6 ? vals : PADRAO).slice()), vis = new Set(); P.forEach(p => { const s = p.join(); if (!vis.has(s)) { vis.add(s); testa(p); } }); }
    return best;
  }
  const rola = () => { const d = [0, 0, 0, 0].map(() => 1 + R(6)); return { d, v: d.slice().sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0) }; };
  function rolaSeis() { const r = Array.from({ length: 6 }, rola); return { r: r.map(x => x.v), rd: r.map(x => x.d) }; }

  /* ---- janela da ficha ---- */
  let st = null;
  function abrir(nova) {
    if (VER) return;
    const pa = S.pa || {}, raca = S.f.raca || '';
    st = { m: pa.m || 'compra', b: pa.b ? { ...pa.b } : Object.fromEntries(K.map(k => [k, 8])), r: pa.r || null, rd: pa.rd || null, esc: pa.esc || '', raca, nova, cls: S.cls.filter(c => c.n), temRaca: !!S.f.raca };
    if (!pa.b) sugere(); else if (st.m === 'aleatorio' && !st.r) st.m = 'compra';
    modal(`<h2 class="titulo">Valores de atributo</h2><div id="atg"></div>`); desenha();
  }
  /* o mesmo painel dentro de "Criar passo a passo" (criar.js): sem botões de fechar, avisa a cada mudança */
  function painel(o, avisa) {
    const pa = o.pa || {}; st = { m: pa.m || 'compra', b: pa.b ? { ...pa.b } : Object.fromEntries(K.map(k => [k, 8])), r: pa.r || null, rd: pa.rd || null, esc: pa.esc || '', raca: o.raca || '', cls: o.cls, temRaca: true, avisa }; if (!pa.b) sugere(); desenha();
  }
  function sugere() {
    if (st.m === 'aleatorio' && !st.r) { const x = rolaSeis(); st.r = x.r; st.rd = x.rd; }
    const b = melhor(st.m, st.cls, st.raca, st.m === 'aleatorio' ? st.r : null); if (b) { st.b = b.b; st.esc = b.esc; }
  }
  const pool = () => st.m === 'padrao' ? PADRAO : (st.r || []);
  function desenha() {
    const box = document.getElementById('atg'); if (!box) return;
    const br = bonusRaca(st.raca), fin = comRaca(st.b, br, st.esc), g = custo(st.b), rs = SYS.r.e.map(e => e.n);
    const valsOk = st.m === 'compra' ? K.every(k => CUSTO[st.b[k]] != null) && g <= PONTOS : [...pool()].sort().join() === K.map(k => st.b[k]).sort().join();
    const linha = ([k, n]) => {
      const v = st.b[k], bon = br.escolha ? (k === st.esc ? br.escolha : 0) : (br[k] || 0);
      const ctl = st.m === 'compra'
        ? `<button class="btn o" data-atm="${k}" data-v="-1" ${v <= 8 ? 'disabled' : ''}>−</button><b class="atv">${v}</b><button class="btn o" data-atm="${k}" data-v="1" ${v >= 15 || g + (CUSTO[v + 1] - CUSTO[v]) > PONTOS ? 'disabled' : ''}>＋</button><small class="atc">${CUSTO[v] ?? '–'} pt</small>`
        : `<select data-ats="${k}">${pool().map((x, i) => `<option value="${i}" ${x === v && pool().indexOf(v) === i ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
      const esc_ = br.escolha ? `<label class="ate" title="Bônus de raça à sua escolha"><input type="radio" name="atesc" value="${k}" ${k === st.esc ? 'checked' : ''}>+2</label>` : `<span class="atb">${bon ? (bon > 0 ? '+' : '') + bon : ''}</span>`;
      return `<div class="atl"><span class="atn">${n}</span><span class="atctl">${ctl}</span>${esc_}<b class="atf">${fin[k]}</b><small class="atmd">${md(fin[k]) >= 0 ? '+' : ''}${md(fin[k])}</small></div>`;
    };
    box.innerHTML = `<div class="ch atmet">${Object.entries(MET).map(([k, n]) => `<button data-atmet="${k}" class="${st.m === k ? 'on' : ''}">${n}${k === 'compra' ? ' · padrão' : ''}</button>`).join('')}</div>
      <p class="nt atav">${st.m === 'compra' ? `<b>Regra padrão:</b> você tem <b>27 pontos</b> para comprar valores de 8 a 15 (8 = 0, 9 = 1, 10 = 2, 11 = 3, 12 = 4, 13 = 5, 14 = 7, 15 = 9). O bônus da raça entra depois.`
        : `<b>⚠ Só com a permissão do mestre.</b> O padrão do livro é a compra de 27 pontos. ${st.m === 'padrao' ? 'Distribua 15, 14, 13, 12, 10 e 8.' : 'Jogue 4d6 e some os três maiores, seis vezes; depois distribua.'}`}</p>
      ${st.m === 'compra' ? `<div class="atpt ${g === PONTOS ? 'ok' : ''}">Pontos gastos: <b>${g} / ${PONTOS}</b>${g < PONTOS ? ` · sobram ${PONTOS - g}` : ' ✓'}</div>` : ''}
      ${st.m === 'aleatorio' ? `<div class="atrol">${st.r ? st.rd.map((d, i) => `<span title="${d.join(', ')}">${st.r[i]}</span>`).join('') : '<span class="nt">Nenhum valor rolado.</span>'}<button class="btn o" data-atx="rola">🎲 ${st.r ? 'Rolar de novo' : 'Rolar 4d6 × 6'}</button></div>` : ''}
      ${!st.temRaca ? `<select id="atR"><option value="">Raça (para o bônus)…</option>${rs.map(n => `<option ${n === st.raca ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : `<p class="nt" style="margin:4px 0">Raça: <b>${esc(st.raca || 'ainda sem raça')}</b>${br.escolha ? ' · +2 no atributo que você marcar' : ''}</p>`}
      <div class="atls"><div class="atl atcab"><span>Atributo</span><span>Base</span><span>Raça</span><span>Final</span><span>Mod.</span></div>${AT.map(linha).join('')}</div>
      <button class="btn o" data-atx="sug" style="width:100%;margin-top:8px">✦ Sugerir pela classe${st.cls.length ? ' (' + esc(st.cls.map(c => c.n).join(' / ')) + ')' : ''}</button>${st.avisa ? '' : `
      <div class="g g2" style="margin-top:8px"><button class="btn o" data-fecha>${st.nova ? 'Depois' : 'Cancelar'}</button><button class="btn main" data-atx="ok" ${valsOk ? '' : 'disabled'}>Usar na ficha</button></div>`}`;
    if (st.avisa) st.avisa({ m: st.m, b: { ...st.b }, r: st.m === 'aleatorio' ? st.r : null, rd: st.m === 'aleatorio' ? st.rd : null, esc: st.esc });
  }
  function troca(k, i) { /* conjunto/rolagem: escolher um valor troca com quem o tinha */
    const v = pool()[+i], outro = K.find(x => x !== k && st.b[x] === v);
    if (outro) st.b[outro] = st.b[k]; st.b[k] = v;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#atgen')) return abrir(false);
    if (!document.getElementById('atg') || !st) return;
    const b = e.target.closest('[data-atm],[data-atmet],[data-atx]'); if (!b) return;
    if (b.dataset.atm) { const k = b.dataset.atm, v = st.b[k] + +b.dataset.v; if (CUSTO[v] != null) st.b[k] = v; }
    else if (b.dataset.atmet) {
      const m = b.dataset.atmet; if (m === st.m) return; st.m = m;
      if (m === 'compra') st.b = Object.fromEntries(K.map(k => [k, Math.max(8, Math.min(15, st.b[k]))]));
      if (m === 'compra' && custo(st.b) > PONTOS) sugere(); else if (m !== 'compra') sugere();
    }
    else if (b.dataset.atx === 'rola') { const x = rolaSeis(); st.r = x.r; st.rd = x.rd; sugere(); }
    else if (b.dataset.atx === 'sug') sugere();
    else if (b.dataset.atx === 'ok') {
      const br = bonusRaca(st.raca), fin = comRaca(st.b, br, st.esc);
      K.forEach(k => S.f[k] = String(fin[k]));
      if (!S.f.raca && st.raca) S.f.raca = st.raca;
      S.pa = { m: st.m, b: { ...st.b }, r: st.m === 'aleatorio' ? st.r : null, rd: st.m === 'aleatorio' ? st.rd : null, esc: st.esc };
      fecharModal(); preencher(); save(); upd(); if (typeof autoTexto === 'function') try { autoTexto('raciais'); } catch (_) { }
      tt('Atributos na ficha (' + MET[st.m].toLowerCase() + ').'); return;
    }
    desenha();
  });
  document.addEventListener('change', e => {
    if (!document.getElementById('atg') || !st) return;
    const s = e.target.closest('[data-ats]'); if (s) { troca(s.dataset.ats, s.value); desenha(); return; }
    if (e.target.id === 'atR') { st.raca = e.target.value; const br = bonusRaca(st.raca); if (br.escolha && !st.esc) st.esc = escMelhor(st.b, pesos(st.cls)); desenha(); return; }
    if (e.target.name === 'atesc') { st.esc = e.target.value; desenha(); }
  });
  window.Atrib = { abrir, painel, melhor, bonusRaca, comRaca, pesos, custo, rolaSeis, CUSTO, PADRAO, PONTOS, MET, ORD };
})();
