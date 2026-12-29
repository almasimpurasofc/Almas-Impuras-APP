/* Dados 3D da ficha (botão de dado no canto, sobre a barra de baixo): d100, d20, d12, d10, d8, d6, d4 e d3, com modificador.
   0.23.0: o lance é física de verdade (dados-fisica.js: quica, rola, bate na borda e nos outros) numa mesa de madeira, com batidas gravadas
   de dados reais (dados/batidas.mp3, CC0) em cada toque. O valor continua sorteado (crypto): a física diz qual face para em cima e o dado é
   virado por uma simetria dele mesmo antes do lance, para essa face ter o número sorteado. d4: vale a ponta de cima (a face que fica embaixo).
   d100 = dezenas (00–90) + unidades (0–9); d3 = d6 com 1–3. Desenho só durante a rolagem e uma vez ao parar. */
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
    'Criação': { nome: 'Nebulosa', casca: '#1c1458', op: 0.6, nucleo: 'nebulosa', cores: ['#ff5ab4', '#7a5aff', '#3ad8ff'], num: 'prata', iri: 0.45 },
    ...DadosPele.LISTA   // 0.30.0: um design por elemento e os especiais (material em dados-pele.js)
  };
  const NUM = { ouro: ['#fff3c4', '#e6b75a', '#a8762c', '#1a0806'], cobre: ['#ffd8b8', '#d47e4e', '#8a3c1e', '#200a04'], prata: ['#ffffff', '#dfe4ee', '#8a93a6', '#0c1018'], marfim: ['#fffdf4', '#f3e7cc', '#cdb890', '#1c0206'], tinta: ['#33241a', '#1a100a', '#0a0503', '#f6ecd4'], vinho: ['#a01830', '#70101f', '#42060f', '#f8ead0'],
    fogo: ['#fffde8', '#ffdc5a', '#ff8a24', '#1c0602'], raio: ['#ffffff', '#c4f8ff', '#4acaff', '#0a0622'], azul: ['#1c5478', '#0f3854', '#082236', '#f4fdff'], sol: ['#a8700e', '#7c4c08', '#4e2c02', '#fffaf0'], lilas: ['#ffffff', '#e0c8ff', '#a268ff', '#0c0418'], verde: ['#f4ffd8', '#b4e04a', '#5a9a1c', '#0c1602'] };
  const TINTA = /tinta|vinho|azul|sol/;
  const NOMES_NUM = { ouro: 'Ouro', prata: 'Prata', cobre: 'Cobre', marfim: 'Marfim', tinta: 'Nanquim', vinho: 'Vinho', fogo: 'Fogo', raio: 'Raio', azul: 'Azul', sol: 'Bronze', lilas: 'Lilás', verde: 'Verde' };
  /* saco de dados do jogador (0.30.0): {por: {d20: design}, num, bom, ruim, salvos: [{n, d, por, num, bom, ruim}], at}; o design geral continua em 'ficha:dado' */
  // alheio = saco de outra pessoa da sala do mapa, só enquanto o dado dela é montado (com())
  let alheio = null; const com = (s, f) => { const a = alheio; alheio = s || null; try { return f(); } finally { alheio = a; } };
  const saco = () => { if (alheio) return alheio; try { return JSON.parse(localStorage.getItem('ficha:saco')) || {}; } catch (e) { return {}; } };
  const poeSaco = s => { s.at = Date.now(); try { localStorage.setItem('ficha:saco', JSON.stringify(s)); } catch (e) { /* sem espaço */ } if (window.Prefs) Prefs.sobe(); };
  const prefEstilo = () => { if (alheio) return alheio.d; try { return localStorage.getItem('ficha:dado') || 'auto'; } catch (e) { return 'auto'; } };
  const nomeEstilo = () => { const p = prefEstilo(); return p !== 'auto' && ESTILOS[p] ? p : (ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão'); };
  // design, cor dos números e animações de um tipo de dado
  const doDado = t => { const s = saco(), d = s.por && ESTILOS[s.por[t]] ? s.por[t] : nomeEstilo(), E = ESTILOS[d]; return { d, E, num: NUM[s.num] ? s.num : E.num }; };
  const efeito = (t, modo) => { const v = saco()[modo], E = doDado(t).E; return v === 'nada' || DadosFx.TIPOS[v] ? v : E.fx || (DadosFx.TIPOS[Object.keys(ESTILOS).find(k => ESTILOS[k] === E)] ? Object.keys(ESTILOS).find(k => ESTILOS[k] === E) : 'Clássica'); };
  // o que vai para os outros da sala e o que é aceito deles: só nomes que existem aqui
  const TEM = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const meuSaco = () => { const s = saco(); return { d: nomeEstilo(), por: s.por || {}, num: s.num || '', bom: s.bom || '', ruim: s.ruim || '' }; };
  const sacoBom = p => { p = p && typeof p === 'object' ? p : {}; const fx = v => v === 'nada' || TEM(DadosFx.TIPOS, v) ? v : '', por = {}; for (const t of TIPOS) if (p.por && TEM(ESTILOS, p.por[t])) por[t] = p.por[t]; return { d: TEM(ESTILOS, p.d) ? p.d : 'Padrão', por, num: TEM(NUM, p.num) ? p.num : '', bom: fx(p.bom), ruim: fx(p.ruim) }; };
  // muda quando qualquer coisa do saco muda: os dados da mesa se refazem
  const marcaSaco = () => { const s = saco(); return JSON.stringify([nomeEstilo(), s.por || 0, s.num || 0]); };
  const amostra = e => `background:radial-gradient(circle at 34% 30%,#fffc 0 6%,transparent 22%),radial-gradient(circle at 60% 64%,${e.nucleo === 'folha' ? (e.folha === 'holo' ? '#ff7ad8,#7ad8ff 30%,#ffe07a 55%' : e.folha[0] + ',' + e.folha[1] + ' 40%') : e.cores[0] + ',' + e.cores[1] + ' 45%'},transparent 75%),${e.casca}`;

  /* ---------- janela ---------- */
  const botao = document.createElement('button');
  botao.className = 'dadobtn'; botao.id = 'dadobtn'; botao.setAttribute('aria-label', 'Rolar dados');
  botao.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7M7.5 9.5 3 17M16.5 9.5 21 17"/></svg>';
  document.body.appendChild(botao);
  const caixa = document.createElement('div'); caixa.id = 'dados'; caixa.hidden = true;
  caixa.innerHTML = `<div class="dd-box caixa"><div class="dd-topo"><h2 class="titulo">Dados</h2><button class="dd-x dd-som" data-dd="som" id="ddSom"></button><button class="dd-x" data-dd="fechar" aria-label="Fechar">✕</button></div>
    <div class="dd-mesa" id="ddMesa"><canvas id="ddTela"></canvas><p class="dd-dica" id="ddDica">Toque nos dados abaixo para escolher e depois em Rolar.</p></div><div class="dd-res vazio" id="ddRes"><small>Escolha os dados e role</small></div>
    <button type="button" class="dd-abre" data-dd="saco" id="ddSaco" aria-expanded="false"></button><div id="ddSacoCx" hidden></div>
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
  // miniaturas prontas (dados/amostras.webp, feitas por ferramentas/dados_amostras.py): uma por design, na ordem de ESTILOS
  const ORDEM = Object.keys(ESTILOS), AM = 'dados/amostras.webp', foto = k => `background:url(${AM}) ${(ORDEM.indexOf(k) * 100 / (ORDEM.length - 1)).toFixed(3)}% 0/${ORDEM.length * 100}% 100% no-repeat`;
  const nomeDe3 = (k, E) => k === 'auto' ? 'Do tema' : E.nome;
  /* ---------- o saco de dados: a mesma tela na bandeja do aplicativo e na janela do mapa ----------
     monta(caixa, {ver(tipo, modo), mudou()}): quem recebe mostra a prévia do seu jeito. Nada aqui rola dado. */
  const Saco = (() => {
    const DE = ['d20', 'd12', 'd10', 'd100', 'd8', 'd6', 'd4', 'd3']; let quem = '', al = null, op = null;
    const GR = [['el', 'Elementos'], ['es', 'Especiais'], ['re', 'Resinas']];
    const atual = () => { const s = saco(); return quem ? (s.por && s.por[quem]) || '' : prefEstilo(); };
    const opFx = (modo, s) => [['', 'Do dado'], ...Object.keys(DadosFx.TIPOS).map(k => [k, k]), ['nada', 'Nenhuma']].map(([k, n]) => `<button type="button" data-sc="${modo}" data-v="${k}" class="${(s[modo] || '') === k ? 'on' : ''}" aria-pressed="${(s[modo] || '') === k}"${k && k !== 'nada' ? ` title="${DadosFx.TIPOS[k].d.split(' · ')[modo === 'bom' ? 0 : 1]}"` : ''}>${k && k !== 'nada' ? `<i style="--k:#${DadosFx.TIPOS[k][modo === 'bom' ? 'luz' : 'sombra'].toString(16).padStart(6, '0')}"></i>` : ''}${n}</button>`).join('');
    function desenha() {
      if (!al) return; const s = saco(), at = atual(), por = s.por || {}, sv = s.salvos || [], rol = [...al.querySelectorAll('[data-rol]')].map(e => e.scrollLeft);
      const des = (k, E, n = E.nome) => `<button type="button" data-sc="des" data-v="${k}" class="${at === k ? 'on' : ''}" aria-pressed="${at === k}"><i style="${foto(ESTILOS[k] ? k : nomeEstilo())}"></i><span>${n}</span></button>`;
      const grupo = g => (g === 're' ? (quem ? '' : `<button type="button" data-sc="des" data-v="auto" class="${at === 'auto' ? 'on' : ''}" aria-pressed="${at === 'auto'}"><i style="${foto(ESTILOS[document.documentElement.dataset.tema] ? document.documentElement.dataset.tema : 'Padrão')}"></i><span>${op.auto || 'Do tema'}</span></button>`) : '') + ORDEM.filter(k => (ESTILOS[k].gr || 're') === g).map(k => des(k, ESTILOS[k])).join('');
      al.innerHTML = `<div class="dd-sc"><div class="dd-sc-q" data-rol role="group" aria-label="Qual dado mudar">${[['', 'Todos'], ...DE.map(d => [d, d])].map(([k, n]) => `<button type="button" data-sc="quem" data-v="${k}" class="${quem === k ? 'on' : ''}" aria-pressed="${quem === k}"><i style="${foto(k && ESTILOS[por[k]] ? por[k] : nomeEstilo())}"></i><span>${n}</span></button>`).join('')}</div>
        <div class="dd-sc-ver"><button type="button" data-sc="ver" data-v="bom">Ver acerto crítico</button><button type="button" data-sc="ver" data-v="ruim">Ver falha crítica</button></div>
        ${quem ? `<p class="dd-sc-p">Só o ${quem} muda. ${por[quem] ? '<button type="button" data-sc="igual">Voltar a ser igual aos outros</button>' : 'Agora ele é igual aos outros.'}</p>` : Object.keys(por).length ? `<p class="dd-sc-p">${Object.keys(por).join(', ')} com design próprio. <button type="button" data-sc="iguais">Deixar todos iguais</button></p>` : ''}
        ${GR.map(([g, n]) => `<h4>${n}</h4><div class="dd-sc-g">${grupo(g)}</div>`).join('')}
        <h4>Números</h4><div class="dd-sc-n">${[['', 'Do dado'], ...Object.keys(NOMES_NUM).map(k => [k, NOMES_NUM[k]])].map(([k, n]) => `<button type="button" data-sc="num" data-v="${k}" class="${(s.num || '') === k ? 'on' : ''}" aria-pressed="${(s.num || '') === k}"><b${k ? ` style="background:linear-gradient(${NUM[k][0]},${NUM[k][1]} 50%,${NUM[k][2]});-webkit-text-stroke:0 #000;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 1px ${NUM[k][3]}) drop-shadow(0 0 1px ${NUM[k][3]})"` : ''}>20</b><span>${n}</span></button>`).join('')}</div>
        <h4>Acerto crítico</h4><div class="dd-sc-f">${opFx('bom', s)}</div><h4>Falha crítica</h4><div class="dd-sc-f">${opFx('ruim', s)}</div>
        <h4>Meus sacos</h4><form class="dd-sc-s"><input type="text" maxlength="24" placeholder="Nome deste saco" aria-label="Nome deste saco"><button type="submit">Guardar</button></form>
        ${sv.length ? `<div class="dd-sc-l">${sv.map((v, i) => `<span class="${mesmo(v, s) ? 'on' : ''}"><button type="button" data-sc="usa" data-v="${i}"><i style="${foto(ESTILOS[v.d] ? v.d : nomeEstilo())}"></i>${escH(v.n)}</button><button type="button" data-sc="apaga" data-v="${i}" aria-label="Apagar ${escH(v.n)}">✕</button></span>`).join('')}</div>` : ''}</div>`;
      al.querySelectorAll('[data-rol]').forEach((e, i) => { e.scrollLeft = rol[i] || 0; });
    }
    const escH = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const mesmo = (v, s) => v.d === prefEstilo() && JSON.stringify(v.por || {}) === JSON.stringify(s.por || {}) && (v.num || '') === (s.num || '') && (v.bom || '') === (s.bom || '') && (v.ruim || '') === (s.ruim || '');
    const geral = k => { try { localStorage.setItem('ficha:dado', k); } catch (e) { /* sem espaço */ } };
    function toca(b) {
      const a = b.dataset.sc, v = b.dataset.v, s = saco(); s.por = s.por || {}; let ver = '';
      if (a === 'quem') { quem = v; desenha(); op.ver(quem || 'd20', ''); return; }
      if (a === 'ver') { op.ver(quem || 'd20', v); return; }
      if (a === 'des') { if (quem) s.por[quem] = v; else geral(v); }
      if (a === 'igual') delete s.por[quem]; if (a === 'iguais') s.por = {};
      if (a === 'num') s.num = v; if (a === 'bom' || a === 'ruim') { s[a] = v; ver = v === 'nada' ? '' : a; }
      if (a === 'usa') { const q = s.salvos[+v]; geral(q.d); Object.assign(s, { por: { ...q.por }, num: q.num || '', bom: q.bom || '', ruim: q.ruim || '' }); }
      if (a === 'apaga') s.salvos.splice(+v, 1);
      poeSaco(s); desenha(); op.mudou(); if (a !== 'apaga') op.ver(quem || 'd20', ver);
    }
    function guarda(n) { const s = saco(), v = { n: n.trim() || 'Saco ' + ((s.salvos || []).length + 1), d: prefEstilo(), por: { ...s.por }, num: s.num || '', bom: s.bom || '', ruim: s.ruim || '' }; s.salvos = [v, ...(s.salvos || []).filter(x => x.n !== v.n)].slice(0, 12); poeSaco(s); desenha(); }
    function monta(cx, o) { al = cx; op = o; quem = ''; if (!cx.dataset.sco) { cx.dataset.sco = 1; cx.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) { e.stopPropagation(); toca(b); } }); cx.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); guarda(cx.querySelector('.dd-sc-s input').value); }); cx.addEventListener('keydown', e => e.stopPropagation()); } desenha(); }
    return { monta, desenha, get quem() { return quem; } };
  })();
  function desenhaEstilos() { const b = $d('#ddSaco'), k = nomeEstilo(), n = Object.keys(saco().por || {}).length, on = !$d('#ddSacoCx').hidden; b.setAttribute('aria-expanded', on); b.innerHTML = `<i style="${foto(k)}"></i><span><b>Saco de dados</b><small>${on ? 'Toque para fechar' : ESTILOS[k].nome + (n ? ` e ${n} com design próprio` : '')}</small></span><svg viewBox="0 0 24 24"><path d="${on ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'}"/></svg>`; }
  // a bandeja abre o saco no lugar da montagem, com a mesa e o dado de amostra à vista
  function abreSaco(on) { const c = $d('#ddSacoCx'); c.hidden = !on; $d('.dd-box').classList.toggle('no-saco', on); if (R && !on && !rolando) paraFx(); if (R) { tamanho(); render(); } desenhaEstilos(); if (on) Saco.monta(c, { ver: verDado, mudou() { desenhaEstilos(); if (R && !rolando) reestiliza(); } }); else if (R && !rolando) { paraFx(); if (R.amostra) { vitrine(); render(); } } }
  /* mostra um dado (não é rolagem): o de valor máximo ou, na falha, o 1; modo '' = só o dado */
  const alvoDe = (t, modo) => { const vis = t === 'd100' ? 'd10x' : t, max = t === 'd100' ? '90' : t === 'd10' ? '0' : +t.slice(1), min = t === 'd100' ? '00' : t === 'd10' ? '1' : 1; return { t, vis, v: modo === 'ruim' ? min : max }; };
  async function verDado(t, modo) { if (rolando) return; await carregar(); prepara(); R.dados.forEach(d => tira(d.g)); R.dados = []; vitrine(alvoDe(t, modo)); render(); if (modo && !semMov()) encena([{ g: R.amostra, r: modo, k: efeito(t, modo) }], { vivo: () => !caixa.hidden && !rolando, raio: 3.4 }); }
  function desenhaSom() { const b = $d('#ddSom'), on = Som.ligado(); b.setAttribute('aria-label', on ? 'Tirar o som dos dados' : 'Ligar o som dos dados'); b.setAttribute('aria-pressed', on); b.title = b.getAttribute('aria-label');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>' + (on ? '<path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/>' : '<path d="m16 9.5 5 5m0-5-5 5"/>') + '</svg>'; }
  function desenhaHist() { $d('#ddHist').innerHTML = hist.map(h => `<span><b>${h.total}</b> ${h.txt}</span>`).join(''); }

  botao.addEventListener('click', abrir);
  caixa.addEventListener('click', e => {
    if (e.target === caixa) { fechar(); return; }
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const a = b.dataset.dd;
    if (a === 'fechar') fechar();
    if (a === 'som') { try { localStorage.setItem('ficha:som', Som.ligado() ? '0' : '1'); } catch (er) { /* sem espaço */ } if (Som.ligado()) { Som.prepara(); Som.toca('mesa', { g: .7 }); } else Som.para(); desenhaSom(); }
    if (a === 'depois' && depois && !rolando) { rolarCom(depois); return; }
    if ((a === 'mais' || a === 'limpar' || a === 'mod') && !rolando) { rotulo = ''; depois = null; }
    if (a === 'mais' && !rolando) { const t = b.dataset.tipo, tot = Object.values(pool).reduce((s, v) => s + v, 0); if (tot >= 12) { tt('Até 12 dados por vez.'); return; } pool[t] = (pool[t] || 0) + 1; desenhaPool(); }
    if (a === 'limpar' && !rolando) { pool = {}; mod = 0; $d('#ddMod').value = 0; desenhaPool(); }
    if (a === 'mod') { mod += +b.dataset.v; $d('#ddMod').value = mod; desenhaPool(); }
    if (a === 'rolar') rolar();
    if (a === 'saco' && !rolando) abreSaco($d('#ddSacoCx').hidden);
  });
  // segurar um tipo de dado tira um (no celular não há clique direito)
  let segura = null;
  caixa.addEventListener('pointerdown', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; segura = setTimeout(() => { segura = 'feito'; const t = b.dataset.tipo; if (pool[t]) { pool[t]--; if (!pool[t]) delete pool[t]; desenhaPool(); } }, 450); });
  caixa.addEventListener('pointerup', e => { if (segura === 'feito') { e.preventDefault(); e.stopPropagation(); } clearTimeout(segura); segura = null; }, true);
  caixa.addEventListener('contextmenu', e => { const b = e.target.closest('.dd-tipo'); if (!b) return; e.preventDefault(); });
  $d('#ddMod').addEventListener('input', e => { mod = Math.trunc(+e.target.value || 0); desenhaPool(); });

  function abrir() {
    caixa.hidden = false; document.body.classList.add('dados-abertos'); desenhaPool(); desenhaHist(); desenhaEstilos(); desenhaSom(); Som.busca();
    if (caixa.animate && !(window.Config && Config.calmo())) $d('.dd-box').animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    carregar().then(() => { prepara(); if (!R.dados.length) vitrine(); else if (R.estilo !== marcaSaco()) reestiliza(); render(); }).catch(() => { $d('#ddDica').textContent = 'Não consegui carregar os dados 3D neste aparelho.'; });
  }
  function fechar() { Som.para(); if (!$d('#ddSacoCx').hidden) abreSaco(false); caixa.hidden = true; document.body.classList.remove('dados-abertos'); }
  if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { if (!caixa.hidden && !(window.Mapa && Mapa.aberto())) fechar(); });

  /* ---------- som: batidas gravadas de dados de verdade ----------
     MAPA vem de ferramentas/sons_dados.py: [começo do espaço, duração]; o começo exato de cada batida é achado depois de decodificar */
  const Som = (() => {
    const MAPA = { mesa: [[0, .2], [.45, .15], [.85, .122], [1.2, .134], [1.6, .137], [2, .121], [2.35, .116], [2.7, .111], [3.05, .121], [3.4, .1]], baque: [[3.75, .12], [4.1, .147], [4.5, .15], [4.9, .148]], dado: [[5.3, .042], [5.6, .044], [5.9, .04], [6.2, .1]], mao: [[6.55, 1.4], [8.2, 1.3]] };
    let bruto = null, A = null, buf = null, saida = null, vivos = new Set(), ult = {};
    const ligado = () => { try { return localStorage.getItem('ficha:som') !== '0'; } catch (e) { return true; } };
    const busca = () => bruto || (bruto = fetch('dados/batidas.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => { bruto = null; return null; }));
    async function prepara() {          // só pode acordar o áudio num toque
      if (!ligado()) return null;
      try {
        if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); const c = A.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .002; c.release.value = .12; saida = A.createGain(); saida.gain.value = .9; saida.connect(c); c.connect(A.destination); }
        if (A.state !== 'running') A.resume();
        if (!buf) { const b = await busca(); if (!b) return null; const x = await A.decodeAudioData(b.slice(0)); const d = x.getChannelData(0), sr = x.sampleRate;
          for (const k in MAPA) for (const m of MAPA[k]) { let i = Math.floor((m[0] + .04) * sr); const f = i + Math.floor(.2 * sr); while (i < f && Math.abs(d[i]) < .05) i++; m[2] = Math.max(0, i / sr - .002); }
          buf = x; }
        return A;
      } catch (e) { return null; }
    }
    // toca um som; em = instante no relógio do áudio, g = força 0..1, v = velocidade (dado menor soa mais agudo), x = lado da mesa
    function toca(k, o) {
      if (!A || !buf) return; const L = MAPA[k]; let n = sorte(L.length); if (n === ult[k]) n = (n + 1) % L.length; ult[k] = n;
      const [, dur, ini] = L[n], s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), v = (o.v || 1) * (.95 + sorte(100) / 1000), t = o.em || A.currentTime;
      s.buffer = buf; s.playbackRate.value = v; f.type = 'lowpass'; f.frequency.value = 1500 + 15000 * Math.pow(o.g, .75); g.gain.value = o.g;
      s.connect(f); f.connect(g); if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.x || 0)) * .55; g.connect(p); p.connect(saida); } else g.connect(saida);
      s.start(t, ini, o.dur || dur); if (o.dur) { g.gain.setValueAtTime(o.g, t + o.dur - .06); g.gain.linearRampToValueAtTime(.0001, t + o.dur); } vivos.add(s); s.onended = () => vivos.delete(s); return s;
    }
    const VOZ = { d4: 1.16, d6: 1, d3: 1, d8: 1.1, d10: 1.04, d10x: 1.02, d12: .95, d20: .92 };
    // agenda todas as batidas do lance; t0 = instante do áudio em que a física começa
    function lance(r, dados, t0) {
      if (!A || !buf) return; const cheio = Math.max(1, Math.sqrt(dados.length / 2));
      for (const b of r.batidas) { const g = Math.min(1, Math.pow(b.f / 36, .8)); if (g < .035) continue; const v = VOZ[dados[b.i].vis] || 1, em = t0 + b.t, x = b.x;
        if (b.tipo === 'dado') { toca('dado', { g: Math.min(1, g * 1.25) / cheio, v, em, x }); continue; }
        toca('mesa', { g: g / cheio, v: b.tipo === 'borda' ? v * .9 : v, em, x }); if (g > .3 || b.tipo === 'borda') toca('baque', { g: g * .55 / cheio, v, em, x }); }
    }
    const para = () => { for (const s of vivos) { try { s.stop(); } catch (e) { /* já parou */ } } vivos.clear(); };
    return { vivo: () => !!A && A.state === 'running', ligado, busca, prepara, toca, lance, para, relogio: () => A && buf ? { agora: A.currentTime, atraso: Math.min(.25, A.outputLatency || A.baseLatency || 0) } : null };
  })();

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
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 120);
    scene.add(new T.AmbientLight(0xffe8d0, .75));
    const sol = new T.DirectionalLight(0xfff1dc, 2.6); sol.position.set(-6, 13, 1); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.camera.near = 1; sol.shadow.camera.far = 40; sol.shadow.radius = 3.5; sol.shadow.bias = -.0006;
    scene.add(sol);
    const ouro = new T.PointLight(0xffc46a, 18, 30); ouro.position.set(5, 6, -3); scene.add(ouro); DadosPele.runas('fontes/livro/AlmasImpuras-Simbolos.woff2');
    // reflexos: um "estúdio" pequeno (fundo escuro e três janelas de luz) vira o mapa de ambiente; é o que faz a resina brilhar nas arestas
    const pm = new T.PMREMGenerator(renderer), est = new T.Scene();
    est.add(new T.Mesh(new T.SphereGeometry(10, 16, 8), new T.MeshBasicMaterial({ color: 0x140c10, side: T.BackSide })));
    [[new T.Color(7, 6.6, 6), 0, 8, 2, 9, 5], [new T.Color(5, 3.6, 2.2), 7, 3, -4, 4, 6], [new T.Color(2.4, 3, 4.4), -7, 2, -3, 3, 7]].forEach(([c, x, y, z, w, h]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); });
    scene.environment = pm.fromScene(est, 0.035).texture; pm.dispose();
    // mesa: tampo e borda de madeira (textura CC0 do Poly Haven); sem a imagem, fica a cor lisa
    const mad = new T.TextureLoader().load('dados/mesa.webp', () => { if (!caixa.hidden && !rolando) render(); }); mad.wrapS = mad.wrapT = T.RepeatWrapping; mad.colorSpace = T.SRGBColorSpace; mad.anisotropy = 4;
    const tampoM = new T.MeshStandardMaterial({ map: mad, color: 0xa06f54, roughness: .62, metalness: 0, envMapIntensity: .07 }), bordaM = new T.MeshStandardMaterial({ map: mad, color: 0x6a4238, roughness: .4, envMapIntensity: .25 }), friso = new T.MeshStandardMaterial({ color: 0xd9a84e, roughness: .3, metalness: .9 });
    const chao = new T.Mesh(new T.PlaneGeometry(1, 1), tampoM); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
    const borda = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), bordaM), f = new T.Mesh(new T.BoxGeometry(1, 1, 1), friso); m.castShadow = m.receiveShadow = true; scene.add(m, f); return [m, f]; });
    // sombra de contato, bem embaixo de cada dado
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'), sg = sx.createRadialGradient(32, 32, 4, 32, 32, 31); sg.addColorStop(0, '#000d'); sg.addColorStop(.55, '#0007'); sg.addColorStop(1, '#0000'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
    const contato = { geo: new T.PlaneGeometry(1, 1), tex: new T.CanvasTexture(sc) };
    R = { contato, renderer, scene, camera, sol, ouro, fx: DadosFx(T, scene), chao, borda, dados: [], modelos: {}, vista: null };
    arena(1); vista();
    addEventListener('resize', () => { if (!caixa.hidden) { tamanho(); render(); } });
  }
  // tamanho da mesa para n dados, na proporção da janela; a borda que se vê é a parede em que os dados batem
  function arena(n) {
    const m = $d('#ddMesa'), as = Math.max(.6, Math.min(2.6, (m.clientWidth || 340) / (m.clientHeight || 320))) * .84, A = 13.5 + n * 3.7, X = Math.sqrt(A * as), Z = X / as;
    R.X = X; R.Z = Z; R.chao.scale.set(X * 2 + 1.4, Z * 2 + 1.4, 1); const p = R.chao.geometry.attributes.uv; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([u, v], i) => p.setXY(i, u * X / 5, v * Z / 5)); p.needsUpdate = true;
    const e = .55, h = 1.05; R.borda.forEach(([m, f], i) => { const lado = i < 2 ? 1 : 0, s = i % 2 ? 1 : -1; m.scale.set(lado ? e : X * 2 + e * 2, h, lado ? Z * 2 : e); m.position.set(lado ? s * (X + e / 2) : 0, h / 2, lado ? 0 : s * (Z + e / 2));
      f.scale.set(lado ? .07 : X * 2 + .14, .05, lado ? Z * 2 + .14 : .07); f.position.set(lado ? s * (X + .1) : 0, h + .01, lado ? 0 : s * (Z + .1)); });
    const c = R.sol.shadow.camera, k = Math.max(X, Z) + 3; Object.assign(c, { left: -k, right: k, top: k, bottom: -k }); c.updateProjectionMatrix();
  }
  // câmera de quem está sentado à mesa: olha para o centro c e recua até caber a área (hx × hz)
  const DIR = [0, .9, .44];
  function mira(cx, cz, hx, hz, h) {
    const c = R.camera, d = Math.hypot(...DIR), v = new T.Vector3(); c.near = .1; let a = 3, b = 90;
    const cabe = k => { c.position.set(cx + DIR[0] * k / d, DIR[1] * k / d, cz + DIR[2] * k / d); c.lookAt(cx, 0, cz); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, h]) { v.set(cx + sx * hx, y, cz + sz * hz).project(c); if (Math.abs(v.x) > .985 || Math.abs(v.y) > .985 || v.z > 1) return false; } return true; };
    c.updateProjectionMatrix(); for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cabe(m)) b = m; else a = m; } cabe(b); return [cx, cz, b];
  }
  const poe = v => { const d = Math.hypot(...DIR); R.camera.position.set(v[0] + DIR[0] * v[2] / d, DIR[1] * v[2] / d, v[1] + DIR[2] * v[2] / d); R.camera.lookAt(v[0], 0, v[1]); };
  const toda = () => mira(0, 0, R.X + .5, R.Z + .5, .6);
  // de perto dos dados que pararam (sem sair da mesa)
  function perto() { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; R.dados.forEach(({ g }) => { a = Math.min(a, g.position.x); b = Math.max(b, g.position.x); c = Math.min(c, g.position.z); d = Math.max(d, g.position.z); });
    const T1 = toda(), hx = Math.max(2.1, (b - a) / 2 + 1.7), hz = Math.max(2.1, (d - c) / 2 + 1.7), lim = (v, L) => L > 0 ? Math.max(-L, Math.min(L, v)) : 0;
    const P = mira(lim((a + b) / 2, R.X + .5 - hx), lim((c + d) / 2, R.Z - .2 - hz), hx, hz, 1.6); return P[2] < T1[2] ? P : T1; }
  function vista() { R.vista = R.dados.length ? perto() : R.amostra ? mira(0, 0, 2.3, 2.1, 1.8) : toda(); poe(R.vista); }
  function tamanho() {
    const m = $d('#ddMesa'), w = m.clientWidth, h = m.clientHeight; if (!w || !h) return;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix(); if (!rolando) vista();
  }
  const render = () => { if (!R) return; DadosPele.relogio.value = performance.now() / 1000 % 3600; const l = R.dados.map(d => d.g); if (R.amostra) l.push(R.amostra);
    for (const g of l) { const s = g.userData.contato, y = g.position.y - g.userData.m.raio, e = g.userData.m.sol.raio * (2.1 + y * .5); s.position.set(g.position.x, .012, g.position.z); s.scale.set(e, e, 1); s.material.opacity = .8 * Math.exp(-Math.max(0, y) * 1.3) * (g.userData.luzChao ?? 1); if (s.parent !== R.scene) R.scene.add(s); }
    R.renderer.render(R.scene, R.camera); };
  const tira = g => { R.scene.remove(g); R.scene.remove(g.userData.contato); };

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
    else if (tipo === 'd6' || tipo === 'd3') { m = facesDe(new T.BoxGeometry(1.45, 1.45, 1.45)); m.faces.forEach(f => { f.up = new T.Vector3().addVectors(f.vs[0], f.vs[1]).multiplyScalar(.5).sub(f.c); if (f.up.length() < .1) f.up = new T.Vector3().addVectors(f.vs[0], f.vs[2]).multiplyScalar(.5).sub(f.c); f.up.normalize(); }); }
    else if (tipo === 'd8') m = facesDe(new T.OctahedronGeometry(1.15));
    else if (tipo === 'd12') m = facesDe(new T.DodecahedronGeometry(1.15));
    else if (tipo === 'd20') m = facesDe(new T.IcosahedronGeometry(1.2));
    else m = d10();
    m.geo.computeVertexNormals(); solido(m);
    // rótulos de cada face
    const n = m.faces.length;
    // como nos dados de verdade, faces opostas somam sempre o mesmo (d6: 7, d20: 21, d10: 9); no d4 vale a ponta oposta à face
    const par = m.faces.map(f => m.faces.findIndex(g => g.n.dot(f.n) < -.99)), rot = Array(n).fill(0); let k = 1;
    m.faces.forEach((_, i) => { if (rot[i]) return; if (par[i] < 0) { rot[i] = i + 1; return; } const a = k % 2 ? k : n + 1 - k; rot[i] = a; rot[par[i]] = n + 1 - a; k++; });
    m.rot = tipo === 'd3' ? rot.map(v => v > 3 ? 7 - v : v) : tipo === 'd10' ? rot.map(v => String(v - 1)) : rot;
    m.raio = Math.min(...m.faces.map(f => f.d));
    m.lado = tipo === 'd4' ? 0.62 : tipo === 'd6' || tipo === 'd3' ? 0.9 : tipo === 'd8' ? 0.62 : tipo === 'd12' ? 0.62 : tipo === 'd20' ? 0.48 : 0.55;
    return R.modelos[tipo] = m;
  }
  // o mesmo poliedro para a física: vértices, faces em ordem e as rotações que levam o dado nele mesmo
  function solido(m) {
    const V = [], id = v => { let i = V.findIndex(w => w.distanceTo(v) < 1e-3); if (i < 0) { V.push(v.clone()); i = V.length - 1; } return i; };
    const F = m.faces.map(f => { const c = f.vs.reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(f.vs.length), u = f.vs[0].clone().sub(c).normalize(), w = f.n.clone().cross(u), g = v => Math.atan2(v.clone().sub(c).dot(w), v.clone().sub(c).dot(u));
      return { n: f.n.toArray(), d: f.vs[0].dot(f.n), v: f.vs.slice().sort((a, b) => g(a) - g(b)).map(id) }; });
    m.V = V; m.F = F; m.sol = FisicaDados.solido(V.map(v => v.toArray()), F);
  }
  // rotações do dado que põem a face a no lugar da face b (uma para cada jeito de encaixar)
  function simetrias(m, a, b) {
    const base = (f, i) => { const n = m.faces[f].n, u = m.V[m.F[f].v[i]].clone().projectOnPlane(n).normalize(); return new T.Matrix4().makeBasis(u, n.clone().cross(u), n.clone()); }, out = [], A = base(a, 0).invert();
    for (let i = 0; i < m.F[b].v.length; i++) { const M = base(b, i).multiply(A); if (m.V.every(v => { const w = v.clone().applyMatrix4(M); return m.V.some(x => x.distanceTo(w) < 5e-3); })) out.push(new T.Quaternion().setFromRotationMatrix(M)); }
    return out;
  }
  const texCache = {};
  // número gravado: cor do metal do estilo (ouro, cobre ou prata), contorno escuro e um brilho em cima
  function textura(txt, metal, runa) {
    const k = String(txt), ch = k + '|' + metal + '|' + (runa || ''); if (texCache[ch]) return texCache[ch];
    const [c0, c1, c2, borda] = NUM[metal] || NUM.ouro;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = `400 ${k.length > 2 ? 52 : k.length > 1 ? 64 : 80}px Marcellus, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const gr = x.createLinearGradient(0, 30, 0, 100); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
    // a runa do elemento atrás do número, só na face do valor máximo
    if (runa) { x.save(); x.font = "118px 'Almas Runas'"; x.globalAlpha = .42; x.fillStyle = gr; x.fillText(runa, 64, 68); x.restore(); }
    x.lineJoin = 'round'; x.strokeStyle = borda;
    // tinta escura sobre dado claro: traço cheio e só um halo claro em volta
    if (TINTA.test(metal)) { x.globalAlpha = .5; x.lineWidth = 9; x.strokeText(k, 64, 68); x.globalAlpha = 1; x.strokeStyle = gr; x.lineWidth = 3; } else x.lineWidth = 9;
    x.strokeText(k, 64, 68);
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
  // número gravado de uma face, com a cor e a runa do dado
  const numDe = (g, txt, fi) => textura(txt, g.userData.num, fi === g.userData.alto && g.userData.runa);
  function criaDado(tipo, rotTipo, t = tipo) {
    const m = modelo(tipo === 'd10x' ? 'd10' : tipo), rot = rotTipo === 'd10x' ? m.rot.map(v => v + '0') : m.rot;
    const { d: nome, E, num } = doDado(t), folha = E.nucleo === 'folha', maior = rotTipo === 'd10x' ? '90' : tipo === 'd10' ? '0' : String(Math.max(...rot)), alto = tipo === 'd3' ? -1 : rot.findIndex(v => String(v) === maior), runa = document.fonts && document.fonts.check("20px 'Almas Runas'") && E.runa;
    const tinta = TINTA.test(num), g = new T.Group(); if (E.k) m.pele = m.pele || DadosPele.geometria(T, m);
    // dentro: as inclusões (um pouco de luz própria, para aparecerem através da resina)
    const tex = E.k ? null : nucleoTex(nome);
    const nucleo = E.k ? new T.Mesh(m.geo, new T.MeshBasicMaterial()) : new T.Mesh(nucleoGeo(tipo === 'd10x' ? 'd10' : tipo, m), new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex,
      emissiveIntensity: folha ? 0.34 : 0.2, transparent: true, roughness: folha ? 0.25 : 0.5, metalness: folha ? 0.5 : 0, iridescence: folha ? 1 : 0, iridescenceIOR: 1.8 }));
    nucleo.renderOrder = 1; nucleo.visible = !E.k; g.add(nucleo);
    // fora: a casca de resina, translúcida, com verniz e reflexos
    const cor = new T.Color(E.casca); if (rotTipo === 'd10x') cor.multiplyScalar(0.78);
    const corpo = E.k ? new T.Mesh(m.pele, DadosPele.material(T, E, rotTipo === 'd10x' ? .7 : 1)) : new T.Mesh(m.geo, new T.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: E.op, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
      iridescence: E.iri || 0, iridescenceIOR: 1.45, iridescenceThicknessRange: [180, 620], specularIntensity: 1, envMapIntensity: 1.6, flatShading: true, depthWrite: false }));
    corpo.castShadow = true; corpo.renderOrder = 2; g.add(corpo);
    // d4: cada face mostra três números, um por ponta; o da ponta de cima é o resultado
    const nums = tipo === 'd4' ? m.faces.flatMap(f => f.vs.map(v => ({ n: f.n, c: f.c.clone().lerp(v, .47), up: v.clone().sub(f.c), t: 1 + m.F.findIndex(g => !g.v.some(i => m.V[i].distanceTo(v) < 1e-3)) })))
      : m.faces.map((f, i) => ({ n: f.n, c: f.c, up: f.up, t: rot[i] }));
    nums.forEach((f, i) => {
      const s = m.lado * (tipo === 'd6' || tipo === 'd3' ? 1.05 : 1.38);
      const plano = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: textura(f.t, num, i === alto && tipo !== 'd4' && runa), transparent: true, roughness: tinta ? .95 : 0.3, metalness: tinta ? 0 : 0.75, envMapIntensity: tinta ? .1 : 1.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
      plano.position.copy(f.c).addScaledVector(f.n, 0.004); plano.renderOrder = 3;
      // orienta o plano: normal da face e o "para cima" do número
      const z = f.n.clone(), y = f.up.clone().projectOnPlane(z).normalize(), x = new T.Vector3().crossVectors(y, z);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
      g.add(plano);
    });
    const contato = new T.Mesh(R.contato.geo, new T.MeshBasicMaterial({ map: R.contato.tex, transparent: true, depthWrite: false })); contato.rotation.x = -Math.PI / 2; contato.renderOrder = -1;
    g.userData = { m, rot, contato, num, runa, alto };
    return g;
  }
  // troca o estilo dos dados que estão na mesa (mesma posição e mesma face para cima)
  function reestiliza() {
    if (!R) return; paraFx();
    R.estilo = marcaSaco();
    if (!R.dados.length) { vitrine(); render(); return; }
    R.dados.forEach(d => { const g = criaDado(d.vis, d.vis, d.t); g.position.copy(d.g.position); g.quaternion.copy(d.g.quaternion); tira(d.g); R.scene.add(g); d.g = g; trocaNum(d); });
    render();
  }
  // mesa vazia: um d20 de amostra no meio, com o 20 para cima, para ver o estilo
  function vitrine(o = { vis: 'd20', t: 'd20', v: 20 }) {
    paraFx();
    R.estilo = marcaSaco();
    if (R.amostra) tira(R.amostra);
    const g = criaDado(o.vis, o.vis, o.t), m = g.userData.m;
    g.quaternion.copy(qFinal(m, Math.max(0, m.rot.findIndex(v => v + (o.vis === 'd10x' ? '0' : '') === String(o.v))), o.vis === 'd4')); g.position.set(0, m.raio, 0); g.userData.tipo = o.t;
    if (o.t === 'd20' && conta({ t: 'd20', val: +o.v }) !== +o.v) trocaNum({ g, t: 'd20', vis: 'd20', val: +o.v, fi: m.rot.indexOf(+o.v) });
    R.scene.add(g); R.amostra = g; arena(1); tamanho();
  }

  /* ---------- rolar ---------- */
  function qFinal(m, fi, d4) {
    const up = new T.Vector3(0, 1, 0), f = m.faces[fi];
    const q = new T.Quaternion().setFromUnitVectors(f.n, d4 ? new T.Vector3(0, -1, 0) : up);
    // gira em volta do eixo vertical para o número ficar de pé para a câmera (que olha de -z para +z na tela), com um leve desvio
    const u = f.up.clone().applyQuaternion(q); u.y = 0; u.normalize();
    // girar θ em volta de +Y soma θ ao ângulo atan2(x, z); o alvo (0,0,-1) tem ângulo π
    const ang = Math.PI - Math.atan2(u.x, u.z);
    return new T.Quaternion().setFromAxisAngle(up, ang + (sorte(31) - 15) * Math.PI / 180).multiply(q);
  }
  async function rolar() {
    if (rolando) return;
    rolando = true; const somP = Som.prepara(); await carregar(); prepara();
    desenhaPool(); $d('#ddDica').hidden = true;
    const res0 = $d('#ddRes'); res0.classList.add('vazio'); res0.innerHTML = '<small>Rolando…</small>';
    paraFx(); R.dados.forEach(d => tira(d.g)); R.dados = [];
    if (R.amostra) { tira(R.amostra); R.amostra = null; }
    R.estilo = marcaSaco();
    // cada dado: tipo, valor sorteado e face
    const lista = [];
    TIPOS.forEach(t => { for (let k = 0; k < (pool[t] || 0); k++) {
      if (t === 'd100') { const dez = sorte(10), uni = sorte(10), r10 = v => modelo('d10').rot.indexOf(String(v)); lista.push({ t, vis: 'd10x', fi: r10(dez), val: dez * 10 }, { t, vis: 'd10', fi: r10(uni), val: uni, par: true }); }
      else if (t === 'd10') { const v = sorte(10); lista.push({ t, vis: 'd10', fi: modelo('d10').rot.indexOf(String(v)), val: v === 0 ? 10 : v }); }
      else if (t === 'd3') { const v = sorte(3); const m = modelo('d3').rot; lista.push({ t, vis: 'd3', fi: sorte(2) ? m.indexOf(v + 1) : m.lastIndexOf(v + 1), val: v + 1 }); }
      else { const n = +t.slice(1), v = sorte(n); lista.push({ t, vis: t, fi: modelo(t).rot.indexOf(v + 1), val: v + 1 }); }
    } });
    arena(lista.length); R.vista = toda(); poe(R.vista); render();
    // os dados chacoalham na mão enquanto o lance é calculado (em fatias curtas, para a tela não travar)
    const relogio = await Promise.race([somP, new Promise(ok => setTimeout(ok, 700))]) ? Som.relogio() : null, ini = performance.now(), maos = lista.length > 1 ? .55 : .3;
    if (relogio) Som.toca('mao', { g: Math.min(.5, .2 + lista.length * .05), dur: maos + .05, v: lista.length > 1 ? 1 : 1.12 });
    const g = FisicaDados.passos({ dados: lista.map(d => ({ sol: modelo(d.vis === 'd10x' ? 'd10' : d.vis).sol })), x: R.X, z: R.Z, sorte: () => sorte(4294967295) / 4294967296 });
    let r = g.next(); while (!r.done) { const f = performance.now() + 9; while (!r.done && performance.now() < f) r = g.next(); if (!r.done) await new Promise(ok => setTimeout(ok)); }
    const L = r.value || parados(lista), falta = maos * 1000 - (performance.now() - ini); if (relogio && falta > 0) await new Promise(ok => setTimeout(ok, falta));
    const up = new T.Vector3(0, 1, 0), v = new T.Vector3();
    lista.forEach((d, i) => {
      d.g = criaDado(d.vis, d.vis, d.t); const m = d.g.userData.m, q = L.q[i], n = (L.n - 1) * 7, fq = new T.Quaternion(q[n + 3], q[n + 4], q[n + 5], q[n + 6]);
      // face que a física deixou valendo e, das rotações que põem nela o número sorteado, a que o deixa mais de pé para quem olha
      const s = d.vis === 'd4' ? -1 : 1; let fim = 0, my = -2; m.faces.forEach((f, k) => { const y = s * v.copy(f.n).applyQuaternion(fq).y; if (y > my) { my = y; fim = k; } });
      let bom = -9; for (const k of simetrias(m, d.fi, fim)) { const z = -v.copy(m.faces[d.fi].up).applyQuaternion(k).applyQuaternion(fq).z; if (z > bom) { bom = z; d.sim = k; } }
      d.q = q; R.scene.add(d.g); R.dados.push(d);
    });
    const qa = new T.Quaternion(), qb = new T.Quaternion(), tFim = (L.n - 1) * L.dt;
    const quadro = t => {
      const k = Math.min(L.n - 1, Math.max(0, t / L.dt)), i = Math.min(L.n - 2, Math.floor(k)), f = k - i;
      for (const d of R.dados) { const a = i * 7, b = a + 7, q = d.q; d.g.position.set(q[a] + (q[b] - q[a]) * f, q[a + 1] + (q[b + 1] - q[a + 1]) * f, q[a + 2] + (q[b + 2] - q[a + 2]) * f);
        qa.set(q[a + 3], q[a + 4], q[a + 5], q[a + 6]); qb.set(q[b + 3], q[b + 4], q[b + 5], q[b + 6]); d.g.quaternion.copy(qa.slerp(qb, f)).multiply(d.sim); }
      ordena();
    };
    // imagem e som no mesmo relógio (o som sai um pouco depois de pedido: a imagem espera por ele)
    const rel = Som.ligado() ? Som.relogio() : null; if (rel) Som.lance(L, lista, rel.agora + .05);
    const t0 = performance.now() + (rel ? 50 + rel.atraso * 1000 : 0);
    await new Promise(fim => { const passo = () => { const t = (performance.now() - t0) / 1000; quadro(t); render(); if (t >= tFim || caixa.hidden) { quadro(tFim); fim(); } else requestAnimationFrame(passo); }; requestAnimationFrame(passo); });
    mostra(lista); aproxima(); reageApp();
  }
  // sem lance possível (nunca visto nos testes): dados já parados em fila
  function parados(l) { const n = Math.ceil(Math.sqrt(l.length)); return { n: 2, dt: .05, batidas: [], q: l.map((d, i) => { const m = modelo(d.vis === 'd10x' ? 'd10' : d.vis), f = m.faces[0].n.clone(), q = new T.Quaternion().setFromUnitVectors(f, new T.Vector3(0, d.vis === 'd4' ? -1 : 1, 0)), a = [(i % n - (n - 1) / 2) * 2.6, m.raio, (Math.floor(i / n) - (n - 1) / 2) * 2.6, q.x, q.y, q.z, q.w]; return Float32Array.from([...a, ...a]); }) }; }
  // de trás para a frente: um dado translúcido não deixa ver os números do que está atrás por cima dele
  function ordena() { const c = R.camera.position; R.dados.slice().sort((a, b) => b.g.position.distanceToSquared(c) - a.g.position.distanceToSquared(c)).forEach((d, k) => d.g.children.forEach((m, i) => { m.renderOrder = k * 4 + (i < 2 ? i + 1 : 3); })); }
  function aproxima() {
    const a = R.vista.slice(), b = perto(), t0 = performance.now(), D = window.Config && Config.calmo() ? 1 : 520; R.vista = b;
    const passo = () => { if (rolando || caixa.hidden || R.vista !== b) return; const t = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - t, 3); poe(a.map((x, i) => x + (b[i] - x) * e)); ordena(); render(); if (t < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo);
  }
  // regra do dono (0.23.0.1): no d20, 20 natural vale 25 e 1 natural vale −5; o número da face de cima também muda
  const conta = d => d.t === 'd20' ? (d.val === 20 ? 25 : d.val === 1 ? -5 : d.val) : d.val;
  const trocaNum = d => { if (conta(d) === d.val || d.vis === 'd4') return; const m = d.g.children[2 + d.fi].material; m.map = numDe(d.g, String(conta(d)).replace('-', '−'), d.fi); if (m.emissiveMap) m.emissiveMap = m.map; m.needsUpdate = true; };
  /* ---------- acerto crítico e falha crítica (0.30.0) ----------
     L = [{g, r: 'bom' | 'ruim', k: tipo do efeito}]; tudo é conta do tempo e termina exatamente onde começou. o = {vivo(), cada(t), fim(), raio} */
  let vezFx = 0, luzFx = null;
  function paraFx() { vezFx++; if (R && R.fx) R.fx.limpa(); if (luzFx) { luzFx(); luzFx = null; } }
  function encena(L, o = {}) {
    paraFx(); L = L.filter(x => x.r && x.k !== 'nada'); if (!L.length || !R) return false; const eu = vezFx, F = R.fx, D = DadosFx.D, eixo = new T.Vector3(0, 1, 0), gira = new T.Quaternion(), t0 = performance.now(), ps = Math.max(.72, 1 - .03 * Math.max(0, L.length - 3));
    const B = L.map(({ g, r, k }) => { const m = g.userData.m; F.poe(k, r, g.position.x, g.position.z, (o.raio || 3.7) * ps * (m.sol.raio / 1.2 * .4 + .6)); return { g, r, k, p: g.position.clone(), q: g.quaternion.clone(), e: g.children.map(c => c.material.emissiveIntensity) }; });
    const O = R.ouro, l0 = { c: O.color.clone(), i: O.intensity, p: O.position.clone() }, um = B[0], cor = new T.Color(DadosFx.TIPOS[um.k][um.r === 'bom' ? 'luz' : 'sombra']);
    const volta = () => { O.color.copy(l0.c); O.intensity = l0.i; O.position.copy(l0.p); for (const b of B) { b.g.position.copy(b.p); b.g.quaternion.copy(b.q); b.g.scale.setScalar(1); b.g.userData.luzChao = 1; b.g.children.forEach((c, i) => { if (b.e[i] !== undefined) c.material.emissiveIntensity = b.e[i]; }); } }; luzFx = volta;
    const passo = () => {
      if (eu !== vezFx) return; if (o.vivo && !o.vivo()) return paraFx(); const t = (performance.now() - t0) / 1000; if (t >= D) { paraFx(); if (o.cada) o.cada(D, true); render(); if (o.fim) o.fim(); return; }
      B.forEach((b, i) => { const c = DadosFx.corpo(b.k, b.r, t); b.g.position.set(b.p.x + c.treme * Math.sin(t * 57 + i), b.p.y + c.y, b.p.z + c.treme * Math.cos(t * 49 + i)); b.g.quaternion.copy(b.q); if (c.giro) b.g.quaternion.premultiply(gira.setFromAxisAngle(eixo, c.giro)); b.g.scale.setScalar(c.esc); b.g.userData.luzChao = 1 - .75 * DadosFx.lomba(t, 0, .3, D - .6, D); b.g.children.forEach((m, j) => { if (b.e[j] !== undefined) m.material.emissiveIntensity = b.e[j] * c.luz; }); });
      const v = DadosFx.lomba(t, 0, .22, .9, D * .95) * (um.r === 'bom' ? 1 : .6); O.color.copy(l0.c).lerp(cor, Math.min(1, v * 1.6)); O.intensity = l0.i * (1 + 2.6 * v); O.position.copy(l0.p).lerp(eixo.set(um.p.x, 4.2, um.p.z - 1.6), Math.min(1, v * 1.4)); eixo.set(0, 1, 0);
      F.passo(t, R.renderer.domElement.height); if (o.cada) o.cada(t); if (R.dados.length) ordena(); render(); requestAnimationFrame(passo); };
    requestAnimationFrame(passo); return true;
  }
  const semMov = () => matchMedia('(prefers-reduced-motion:reduce)').matches, calmoApp = () => semMov() || !!(window.Config && Config.desempenho() === 'on');
  // na bandeja do aplicativo: valor máximo = acerto, 1 = falha (no d100, os dois dados juntos)
  function reageApp() {
    if (calmoApp()) return; const L = []; R.dados.forEach((d, i) => { let v = d.val; const n = +d.t.slice(1); if (d.t === 'd100') v = (d.par ? R.dados[i - 1].val + d.val : d.val + R.dados[i + 1].val) || 100; const r = v === n ? 'bom' : v === 1 ? 'ruim' : ''; if (r) L.push({ g: d.g, r, k: efeito(d.t, r) }); });
    encena(L, { vivo: () => !caixa.hidden && !rolando, raio: 3.4 });
  }
  function mostra(lista) {
    R.dados.forEach(trocaNum);
    // resultado
    const grupos = {}; R.dados.forEach(d => { (grupos[d.t] = grupos[d.t] || []).push(d); });
    const valores = []; let soma = 0;
    TIPOS.forEach(t => { const g = grupos[t]; if (!g) return;
      if (t === 'd100') for (let i = 0; i < g.length; i += 2) { let v = g[i].val + g[i + 1].val; if (v === 0) v = 100; valores.push([t, v]); soma += v; }
      else g.forEach(d => { valores.push([t, d.val]); soma += conta(d); }); });
    const total = soma + mod, so20 = valores.length === 1 && valores[0][0] === 'd20';
    const txt = valores.map(([t, v]) => t === 'd20' && v === 20 ? 'd20 25 (20 natural)' : t === 'd20' && v === 1 ? 'd20 −5 (1 natural)' : `${t} ${v}`).join(' · ') + (mod ? ` ${mod > 0 ? '+' : '−'} ${Math.abs(mod)}` : '');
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
    const s = d.vis === 'd4' ? -1 : 1; m.faces.forEach((f, k) => { const y = s * f.n.clone().applyQuaternion(d.g.quaternion).y; if (y > melhor) { melhor = y; i = k; } });
    return { t: d.vis, val: d.val, topo: d.g.userData.rot[i], esperado: d.g.userData.rot[d.fi] }; }) : [];
  /* rolagem pronta (da ficha ou do modo sessão): pool {d20:1}, mod, rotulo e, opcional, depois = outra rolagem oferecida num botão
     (ex.: o dano depois do ataque) */
  async function rolarCom(o) {
    if (rolando) return;
    pool = Object.assign({}, o.pool); mod = o.mod | 0; rotulo = o.rotulo || ''; depois = o.depois || null;
    if (caixa.hidden) abrir(); if (!$d('#ddSacoCx').hidden) abreSaco(false);
    $d('#ddMod').value = mod; desenhaPool();
    await carregar(); rolar();
  }
  // só para ferramentas/dados_amostras.py: o d20 do design k sozinho, com fundo transparente
  async function retrato(k) { await carregar(); prepara(); localStorage.setItem('ficha:dado', k); vitrine(); const s = [R.chao, R.sol, ...R.borda.flat()], g = R.amostra; [R.chao, ...R.borda.flat()].forEach(m => { m.visible = false; }); g.userData.luzChao = 0; g.quaternion.copy(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -.16)).multiply(qFinal(g.userData.m, g.userData.m.rot.indexOf(20)));
    const f = new T.Mesh(g.userData.m.geo, new T.MeshBasicMaterial({ color: new T.Color(ESTILOS[k].casca).multiplyScalar(.3), side: T.BackSide })); g.add(f); render(); const u = R.renderer.domElement.toDataURL(); s.forEach(m => { m.visible = true; }); return u; }
  window.Dados3D = { abrir, fechar, conferir, rolarCom, ver: verDado, saco: Saco, designs: ORDEM, retrato, som: { ligado: Som.ligado } };
})();
