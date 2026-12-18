/* Configurações do aparelho (aba Configurações, botão de engrenagem no cabeçalho): tema de mana, papel de parede e desempenho.
   Ficam só neste aparelho: localStorage['ficha:cfg'] = {tema, escurece, desempenho}; a imagem do papel de parede fica no IndexedDB
   (pode ter centenas de KB, longe do limite do localStorage das fichas).
   Animações: só transform/opacity, em camadas fixas e isoladas (#fxt com contain:strict), para o navegador não redesenhar a página. */
(function () {
  'use strict';
  const TEMAS = [['Padrão', 'Carmesim do grimório'], ['Fogo', 'Brasas e calor'], ['Água', 'Bolhas e ondas de luz'], ['Terra', 'Poeira e pedras flutuando'], ['Ar', 'Correntes de vento'],
    ['Eletricidade', 'Faíscas e relâmpagos'], ['Luz', 'Raios e partículas de luz'], ['Trevas', 'Névoa escura e orbes'], ['Criação', 'Estrelas e nebulosa']];
  const COR_BARRA = { Padrão: '#2a0810', Fogo: '#331006', Água: '#072433', Terra: '#2a1f0e', Ar: '#16292c', Eletricidade: '#18163e', Luz: '#352a12', Trevas: '#1a0e2a', Criação: '#241d32' };
  let cfg = { tema: 'Padrão', escurece: 0.55, desempenho: 'auto', wx: 50, wy: 50, wz: 1 };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('ficha:cfg') || '{}')); } catch (e) { /* padrão */ }
  const guarda = () => { try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); } catch (e) { /* sem espaço */ } sobe(); };
  /* preferências na conta: vão dentro do banco das fichas (B.prefs, o mais novo vence); a imagem do papel de parede vai à parte */
  function sobe() {
    if (typeof B === 'undefined' || !B || sobe.aplicando) return;
    B.prefs = { cfg: Object.assign({}, cfg), dado: localStorage.getItem('ficha:dado') || 'auto' }; B.prefsAt = Date.now();
    try { gravar(); } catch (e) { /* ainda carregando */ }
    if (window.Conta) Conta.touch();
  }
  /* ajudas da ficha (0.9.0): tudo ligado por padrão; cfg.aj[k] === false desliga (src/ajudas.js lê com Config.aj) */
  const AJ = [['dado', 'Esconder o dado ao rolar a tela', 'O botão do dado some enquanto a página rola e volta quando ela para.'],
    ['colunas', 'Duas colunas em tela larga', 'No computador, no tablet ou no celular deitado, a ficha e as listas ficam lado a lado.'],
    ['resumo', 'Resumo fixo da ficha', 'Ao rolar a ficha, uma faixa no topo mostra PV, PM, CA, iniciativa e deslocamento.'],
    ['atalhos', 'Atalhos das seções', 'Botões no topo da ficha para ir direto a cada parte, abrir ou fechar tudo.'],
    ['barras', 'Barras de PV e PM', 'Barras de vida e mana no cartão "Vida, Mana, Defesa e Outros".'],
    ['confere', 'Conferência da ficha', 'Botão que mostra o que está faltando ou sobrando (graduações, espaços, PV, campos vazios…).'],
    ['cores', 'Cores dos elementos no Grimório', 'Cada magia com a cor do seu elemento e a categoria colorida.'],
    ['atrib', 'Distribuir atributos ao criar personagem', 'Abre a compra de 27 pontos (ou o método que o mestre permitir) logo depois de criar um personagem novo.']];
  const aj = k => !(cfg.aj && cfg.aj[k] === false);
  const fraco = () => (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const leve = () => cfg.desempenho === 'on' || (cfg.desempenho === 'auto' && fraco());
  const calmo = () => leve() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- camadas de fundo ---------- */
  const wall = document.createElement('div'); wall.id = 'wall'; wall.hidden = true; wall.innerHTML = '<i class="wimg"></i>';
  const fxt = document.createElement('div'); fxt.id = 'fxt'; fxt.setAttribute('aria-hidden', 'true');
  // 16 partículas com posição, tamanho e tempo próprios (variáveis CSS), mais 2 luzes grandes; o tema decide como se movem
  fxt.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 61 + 7) % 100}%;--y:${(i * 37 + 11) % 92}%;--s:${(4 + (i % 4) * 1.7).toFixed(1)}px;--t:${(7 + (i * 1.7) % 6).toFixed(1)}s;--d:${(-(i * 1.13) % 9).toFixed(2)}s;--dx:${((i % 7) - 3) * 18}px"></i>`).join('');
  // luzes grandes do tema (atrás de tudo); as partículas (#fxt) ficam por cima dos cartões
  const fxb = document.createElement('div'); fxb.id = 'fxb'; fxb.setAttribute('aria-hidden', 'true'); fxb.innerHTML = '<b></b><b></b>';
  document.body.prepend(fxt); document.body.prepend(fxb); document.body.prepend(wall);

  function aplicar() {
    root.dataset.tema = cfg.tema;
    root.classList.toggle('leve', leve());
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = COR_BARRA[cfg.tema] || COR_BARRA.Padrão;
    wall.style.setProperty('--esc', String(cfg.escurece));
    posWall();
  }
  // posição e zoom do papel de parede: background-position (x%, y%) + escala em volta do mesmo ponto (no fundo e na prévia)
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  function posWall() {
    cfg.wx = lim(+cfg.wx || 0, 0, 100); cfg.wy = lim(+cfg.wy || 0, 0, 100); cfg.wz = lim(+cfg.wz || 1, 1, 4);
    [wall, document.querySelector('.wprev')].forEach(el => { if (!el) return; el.style.setProperty('--wpos', cfg.wx.toFixed(1) + '% ' + cfg.wy.toFixed(1) + '%'); el.style.setProperty('--wz', cfg.wz.toFixed(3)); });
    const z = document.getElementById('cfgzoom'); if (z && document.activeElement !== z) z.value = Math.round(cfg.wz * 100);
    const zv = document.getElementById('cfgzoomv'); if (zv) zv.textContent = Math.round(cfg.wz * 100) + '%';
  }

  /* ---------- papel de parede (IndexedDB) ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open('ficha-cfg', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const lerImg = async () => { try { const db = await DB(); return await new Promise(ok => { const q = db.transaction('k').objectStore('k').get('wall'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } };
  const gravaImg = async blob => { const db = await DB(); await new Promise((ok, no) => { const t = db.transaction('k', 'readwrite'); blob ? t.objectStore('k').put(blob, 'wall') : t.objectStore('k').delete('wall'); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
  let urlWall = '';
  function mostraWall(blob) {
    if (urlWall) URL.revokeObjectURL(urlWall);
    urlWall = blob ? URL.createObjectURL(blob) : '';
    wall.hidden = !blob; wall.style.setProperty('--wimg', blob ? `url(${urlWall})` : 'none');
    document.body.classList.toggle('com-wall', !!blob);
  }
  // reduz para no máximo 1600 px (JPEG): imagens de câmera têm vários MB
  function reduz(file, max, tipo, q) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : no(new Error('imagem')), tipo || 'image/jpeg', q || 0.82); };
      img.onerror = () => { URL.revokeObjectURL(u); no(new Error('imagem')); };
      img.src = u;
    });
  }
  lerImg().then(mostraWall);

  /* ---------- transições: trocar de aba e abrir seções ---------- */
  const ORDEM = { 0: 0, 1: 1, 2: 2, 3: 3, 5: 4, 4: 5, 6: 6 };
  const abaOriginal = window.aba;
  window.aba = function (n) {
    const antes = aba.n;
    abaOriginal(n);
    if (calmo() || String(antes) === String(n)) return;
    const sec = document.querySelector('main>section.on');
    if (!sec || !sec.animate) return;
    const dir = (ORDEM[n] ?? 0) > (ORDEM[antes] ?? 0) ? 1 : -1;
    sec.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  aba.n = abaOriginal.n;
  Object.defineProperty(window.aba, 'n', { get: () => abaOriginal.n, set: v => { abaOriginal.n = v; } });
  // a seção que abre/fecha: o conteúdo desce e aparece / sobe e some (só transform/opacity)
  const animando = new WeakMap();
  document.addEventListener('click', e => {
    const sm = e.target.closest && e.target.closest('summary');
    const d = sm && sm.parentElement;
    if (sm && e.target.closest('button,input,select,textarea,a,label') !== null && sm.contains(e.target.closest('button,input,select,textarea,a,label'))) return;   // botões no título (★, ◈…) não abrem a seção
    if (!(d instanceof HTMLDetailsElement) || sm !== d.querySelector(':scope>summary') || calmo() || d.dataset.semAnim || !d.animate) return;
    e.preventDefault();
    /* desempenho (0.9.6): animar a altura recalculava a página inteira a cada quadro (abrir e fechar travavam no celular).
       Agora só o conteúdo anima (transform/opacity): abrindo desce e aparece; fechando sobe e some, e então fecha. */
    const ant = animando.get(d); if (ant) { ant.forEach(x => x.cancel()); animando.delete(d); }
    const filhos = [...d.children].filter(x => x.tagName !== 'SUMMARY' && x.animate).slice(0, 6);
    if (!d.open) {
      d.open = true;
      animando.set(d, filhos.map((x, i) => x.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: i * 22, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })));
      return;
    }
    if (!filhos.length) { d.open = false; return; }
    const l = filhos.map(x => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 130, easing: 'ease-in', fill: 'forwards' }));
    animando.set(d, l);
    l[0].onfinish = () => { d.open = false; l.forEach(x => x.cancel()); animando.delete(d); };
  });

  /* ---------- janelas (#modal): a página de trás não rola junto ---------- */
  new MutationObserver(() => root.classList.toggle('travado', !!document.getElementById('modal'))).observe(document.body, { childList: true });

  /* ---------- barra de rolagem do tema ----------
     A do navegador (e a do Android, no aplicativo) não aparece; enquanto algo rola, um fio fino na cor do tema surge na borda direita
     da área que rola e some logo depois. Só transform/opacity. */
  const fio = document.createElement('div'); fio.id = 'rolagem'; fio.setAttribute('aria-hidden', 'true'); document.body.appendChild(fio);
  let alvoR = null, rafR = 0, someR = 0, altR = -1;
  function desenhaFio() {
    rafR = 0;
    const el = alvoR; if (!el) return;
    const doc = el === document.scrollingElement, vis = doc ? innerHeight : el.clientHeight, tot = el.scrollHeight;
    if (tot <= vis + 2) { fio.classList.remove('on'); return; }
    const r = doc ? { top: 0, right: innerWidth } : el.getBoundingClientRect();
    const h = Math.max(30, Math.round(vis * vis / tot)), y = r.top + 4 + (vis - h - 8) * Math.min(1, Math.max(0, el.scrollTop / (tot - vis)));
    if (h !== altR) { fio.style.height = h + 'px'; altR = h; }
    fio.style.transform = `translate3d(${Math.round(r.right - 6)}px,${y.toFixed(1)}px,0)`;
    fio.classList.add('on');
    clearTimeout(someR); someR = setTimeout(() => fio.classList.remove('on'), 800);
  }
  addEventListener('scroll', e => {
    const t = e.target;
    alvoR = t === document || t === window ? document.scrollingElement : t;
    if (!alvoR || (alvoR !== document.scrollingElement && alvoR.scrollHeight <= alvoR.clientHeight + 2)) return;
    if (!rafR) rafR = requestAnimationFrame(desenhaFio);
  }, { capture: true, passive: true });

  // Texto puro na ficha. Só as marcas reconhecidas viram elementos no DOM.
  // A prévia usa a página de livro do Sistema (.livro): linha toda em **negrito** vira título, linhas com " | " viram tabela.
  const MARCAS=/\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  function inline(alvo,texto){
    let fim=0;MARCAS.lastIndex=0;
    for(const g of texto.matchAll(MARCAS)){
      alvo.append(texto.slice(fim,g.index));
      const parte=document.createElement(g[1]?'b':'i');parte.textContent=g[1]||g[2];alvo.append(parte);
      fim=g.index+g[0].length;
    }
    alvo.append(texto.slice(fim));
  }
  function formatar(campo) {
    if(!campo.matches('textarea[data-f],textarea[data-tk],#fh textarea'))return;
    let painel=campo.nextElementSibling;
    if(!painel?.classList.contains('textoFormatado'))painel=null;
    const texto=campo.value;
    MARCAS.lastIndex=0;
    if(cfg.formatar===false || !MARCAS.test(texto)){ painel?.remove(); return; }
    if(!painel){
      painel=document.createElement('div');painel.className='textoFormatado livro';
      campo.after(painel);
    }
    painel.replaceChildren();
    const linhas=texto.split('\n');
    for(let k=0;k<linhas.length;k++){
      const l=linhas[k].trim();
      if(!l)continue;
      const tit=l.match(/^\*\*([^*]+)\*\*$/)||l.match(/^#+\s*(.+)$/);
      if(tit){const h=document.createElement('h3');h.textContent=tit[1];painel.append(h);continue;}
      if(l.includes(' | ')){
        const tab=document.createElement('table');tab.className='ct';
        let primeira=true;
        while(k<linhas.length&&linhas[k].includes(' | ')){
          const tr=document.createElement('tr');
          for(const c of linhas[k].split(' | ')){const td=document.createElement(primeira?'th':'td');inline(td,c.trim());tr.append(td);}
          tab.append(tr);primeira=false;k++;
        }
        k--;painel.append(tab);continue;
      }
      const par=document.createElement('p');inline(par,l);painel.append(par);
    }
  }
  window.atualizarTextos=()=>document.querySelectorAll('#fh textarea').forEach(formatar);
  document.addEventListener('input',e=>{if(e.target instanceof HTMLTextAreaElement)formatar(e.target);});
  document.addEventListener('focusin',e=>{if(e.target instanceof HTMLTextAreaElement)formatar(e.target);});
  /* ---------- tela de configurações ---------- */
  function render() {
    const el = document.getElementById('cfgx'); if (!el) return;
    el.innerHTML = `<details class="card" open data-sem-anim="1"><summary><h2>Tema</h2></summary><p class="nt">Cada mana muda as cores de todo o aplicativo e traz a sua animação ao fundo.</p>
      <div class="temas">${TEMAS.map(([t, d]) => `<button class="tema t-${t}${cfg.tema === t ? ' on' : ''}" data-tema="${t}" aria-pressed="${cfg.tema === t}"><span class="tm-ico">${t === 'Padrão' ? '<i class="tm-pad"></i>' : gi(t)}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Papel de parede</h2></summary><p class="nt">Uma imagem sua ao fundo de todas as telas. Fica só neste aparelho.</p>
      <div class="wprev${wall.hidden ? ' vazio' : ''}" style="${wall.hidden ? '' : `height:${Math.round(Math.min(300, 300 * innerHeight / innerWidth))}px;width:${Math.round(Math.min(300, 300 * innerHeight / innerWidth) * innerWidth / innerHeight)}px;`}--wimg:${wall.hidden ? 'none' : `url(${urlWall})`}">${wall.hidden ? 'Sem papel de parede' : '<i class="wimg"></i><span class="wdica">Arraste para mover · pinça ou roda para o zoom</span>'}</div>
      ${wall.hidden ? '' : `<label style="margin-top:10px" for="cfgzoom">Zoom: <b id="cfgzoomv">${Math.round(cfg.wz * 100)}%</b></label><div class="wzrow"><input type="range" id="cfgzoom" min="100" max="400" step="5" value="${Math.round(cfg.wz * 100)}"><button class="btn o" id="cfgcentro">Centralizar</button></div>`}
      <div class="g g2" style="margin-top:8px"><label class="btn arq">Escolher imagem<input type="file" id="cfgimg" accept="image/*" hidden></label><button class="btn o" id="cfgsem"${wall.hidden ? ' disabled' : ''}>Remover</button></div>
      <label style="margin-top:12px" for="cfgesc">Escurecer a imagem: <b id="cfgescv">${Math.round(cfg.escurece * 100)}%</b></label><input type="range" id="cfgesc" min="0" max="90" step="5" value="${Math.round(cfg.escurece * 100)}"></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Formatação de texto</h2></summary>
    <label><input type="checkbox" id="cfgFormato" ${cfg.formatar!==false?'checked':''}> Mostrar prévia nas anotações</label>
    <p class="nt">Digite **negrito** para <strong>negrito</strong> e *itálico* para <em>itálico</em>. A prévia aparece logo abaixo do campo. Os asteriscos continuam editáveis.</p></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Desempenho</h2></summary><p class="nt">Para celulares mais fracos: tira as animações do tema e as transições. ${cfg.desempenho === 'auto' ? (fraco() ? 'Neste aparelho, o automático está ligado.' : 'Neste aparelho, o automático está desligado.') : ''}</p>
      <div class="ch">${[['auto', 'Automático'], ['on', 'Ligado'], ['off', 'Desligado']].map(([v, l]) => `<button data-desemp="${v}" class="${cfg.desempenho === v ? 'on' : ''}">${l}</button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Ajudas da ficha</h2></summary><p class="nt">Desligue o que não quiser usar. Fica só neste aparelho (e na sua conta).</p>
      <div class="aj-ops">${AJ.map(([k, n, d]) => `<label class="aj-op"><input type="checkbox" data-aj="${k}"${aj(k) ? ' checked' : ''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div></details>`;
    posWall();
  }
  // arrastar na prévia move a imagem; pinça (dois dedos) e roda do mouse mudam o zoom. Só transform no fundo: não redesenha a página.
  const toques = new Map(); let pinca = null;
  const guardaDepois = () => { clearTimeout(posWall.t); posWall.t = setTimeout(guarda, 300); };
  document.addEventListener('pointerdown', e => {
    const pv = e.target.closest && e.target.closest('.wprev:not(.vazio)'); if (!pv) return;
    e.preventDefault(); pv.setPointerCapture && pv.setPointerCapture(e.pointerId);
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cfg.wz }; }
  });
  document.addEventListener('pointermove', e => {
    if (!toques.has(e.pointerId)) return;
    const pv = document.querySelector('.wprev'); if (!pv) return;
    const antes = toques.get(e.pointerId), r = pv.getBoundingClientRect();
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.size >= 2 && pinca) { const [a, b] = [...toques.values()]; cfg.wz = lim(pinca.z * Math.hypot(a.x - b.x, a.y - b.y) / (pinca.d || 1), 1, 4); }
    else { // o dedo para a direita leva a imagem para a direita (o ponto mostrado anda para a esquerda)
      cfg.wx = lim(cfg.wx - (e.clientX - antes.x) / r.width * 100 / cfg.wz * 1.6, 0, 100);
      cfg.wy = lim(cfg.wy - (e.clientY - antes.y) / r.height * 100 / cfg.wz * 1.6, 0, 100);
    }
    posWall(); guardaDepois();
  });
  const solta = e => { toques.delete(e.pointerId); if (toques.size < 2) pinca = null; };
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  document.addEventListener('wheel', e => {
    if (!(e.target.closest && e.target.closest('.wprev:not(.vazio)'))) return;
    e.preventDefault(); cfg.wz = lim(cfg.wz * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, 4); posWall(); guardaDepois();
  }, { passive: false });
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tema) { cfg.tema = t.dataset.tema; guarda(); aplicar(); render(); tt('Tema: ' + cfg.tema + '.'); }
    if (t.dataset.desemp) { cfg.desempenho = t.dataset.desemp; guarda(); aplicar(); render(); }
    if (t.id === 'cfgcentro') { cfg.wx = 50; cfg.wy = 50; cfg.wz = 1; posWall(); guarda(); }
    if (t.id === 'cfgsem') { gravaImg(null).catch(() => {}); mostraWall(null); cfg.temWall = false; cfg.wallAt = Date.now(); guarda(); if (window.Conta && Conta.wall) Conta.wall.salvar('').catch(() => {}); render(); tt('Papel de parede removido.'); }
  });
  document.addEventListener('input', e => {
    if (e.target.dataset && e.target.dataset.aj) { cfg.aj = Object.assign({}, cfg.aj, { [e.target.dataset.aj]: e.target.checked }); guarda(); document.dispatchEvent(new CustomEvent('ficha:aj', { detail: e.target.dataset.aj })); return; }
    if (e.target.id === 'cfgzoom') { cfg.wz = +e.target.value / 100; posWall(); guardaDepois(); }
    if (e.target.id === 'cfgesc') { cfg.escurece = +e.target.value / 100; wall.style.setProperty('--esc', String(cfg.escurece)); document.getElementById('cfgescv').textContent = e.target.value + '%'; clearTimeout(render.t); render.t = setTimeout(guarda, 300); }
  });
  document.addEventListener('change', async e => {
    if(e.target.id==='cfgFormato'){cfg.formatar=e.target.checked; guarda(); atualizarTextos();return;}
    if (e.target.id !== 'cfgimg' || !e.target.files[0]) return;
    try { const b = await reduz(e.target.files[0], 1600); await gravaImg(b); cfg.wx = 50; cfg.wy = 50; cfg.wz = 1; cfg.temWall = true; cfg.wallAt = Date.now(); guarda(); mostraWall(b); render(); tt('Papel de parede aplicado. Arraste a prévia para ajustar.');
      if (window.Conta && Conta.wall) { try { const leve2 = await reduz(e.target.files[0], 1280, 'image/jpeg', 0.78); Conta.wall.salvar(await blobUrl(leve2)).catch(() => {}); } catch (er) { /* só neste aparelho */ } } }
    catch (x) { tt('Não consegui usar essa imagem.'); }
  });

  aplicar(); atualizarTextos();
  /* preferências que vieram da conta (outro aparelho mexeu depois) */
  async function aplicaPrefs(p) {
    if (!p) return;
    sobe.aplicando = true;
    const wallAntes = cfg.wallAt || 0;
    Object.assign(cfg, p.cfg || {}); try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); if (p.dado) localStorage.setItem('ficha:dado', p.dado); } catch (e) { /* sem espaço */ }
    aplicar(); atualizarTextos(); render(); document.dispatchEvent(new CustomEvent('ficha:aj'));
    sobe.aplicando = false;
    if ((cfg.wallAt || 0) > wallAntes && window.Conta && Conta.wall) {
      try { const d = cfg.temWall ? await Conta.wall.ler() : null; if (d) { const b = await (await fetch(d)).blob(); await gravaImg(b); mostraWall(b); } else if (!cfg.temWall) { await gravaImg(null); mostraWall(null); } render(); } catch (e) { /* fica a imagem deste aparelho */ }
    }
  }
  const blobUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
  window.Prefs = { aplica: aplicaPrefs, sobe };
  window.Config = { render, reduz, leve, calmo, aj };
})();
