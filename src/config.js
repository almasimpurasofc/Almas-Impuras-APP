/* Configurações do aparelho (aba Configurações, botão de engrenagem no cabeçalho): tema de mana, papel de parede e desempenho.
   Ficam só neste aparelho: localStorage['ficha:cfg'] = {tema, escurece, desempenho}; a imagem do papel de parede fica no IndexedDB
   (pode ter centenas de KB, longe do limite do localStorage das fichas).
   Animações: só transform/opacity, em camadas fixas e isoladas (#fxt com contain:strict), para o navegador não redesenhar a página. */
(function () {
  'use strict';
  const TEMAS = [['Padrão', 'Carmesim do grimório'], ['Fogo', 'Brasas e calor'], ['Água', 'Bolhas e ondas de luz'], ['Terra', 'Poeira e pedras flutuando'], ['Ar', 'Correntes de vento'],
    ['Eletricidade', 'Faíscas e relâmpagos'], ['Luz', 'Raios e partículas de luz'], ['Trevas', 'Névoa escura e orbes'], ['Criação', 'Estrelas e nebulosa']];
  const COR_BARRA = { Padrão: '#2a0810', Fogo: '#331006', Água: '#072433', Terra: '#2a1f0e', Ar: '#16292c', Eletricidade: '#18163e', Luz: '#352a12', Trevas: '#1a0e2a', Criação: '#241d32' };
  let cfg = { tema: 'Padrão', escurece: 0.55, desempenho: 'auto' };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('ficha:cfg') || '{}')); } catch (e) { /* padrão */ }
  const guarda = () => { try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); } catch (e) { /* sem espaço */ } };
  const fraco = () => (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const leve = () => cfg.desempenho === 'on' || (cfg.desempenho === 'auto' && fraco());
  const calmo = () => leve() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- camadas de fundo ---------- */
  const wall = document.createElement('div'); wall.id = 'wall'; wall.hidden = true;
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
  }

  /* ---------- papel de parede (IndexedDB) ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open('ficha-cfg', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const lerImg = async () => { try { const db = await DB(); return await new Promise(ok => { const q = db.transaction('k').objectStore('k').get('wall'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } };
  const gravaImg = async blob => { const db = await DB(); await new Promise((ok, no) => { const t = db.transaction('k', 'readwrite'); blob ? t.objectStore('k').put(blob, 'wall') : t.objectStore('k').delete('wall'); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
  let urlWall = '';
  function mostraWall(blob) {
    if (urlWall) URL.revokeObjectURL(urlWall);
    urlWall = blob ? URL.createObjectURL(blob) : '';
    wall.hidden = !blob; wall.style.backgroundImage = blob ? `url(${urlWall})` : '';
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
  // a seção que abre: o conteúdo desce e aparece (só transform/opacity; o resto da página não é redesenhado)
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open || calmo() || d.dataset.semAnim) return;
    const filhos = [...d.children].filter(x => x.tagName !== 'SUMMARY');
    filhos.forEach((x, i) => x.animate && x.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: Math.min(i, 4) * 25, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }));
  }, true);

  /* ---------- tela de configurações ---------- */
  function render() {
    const el = document.getElementById('cfgx'); if (!el) return;
    el.innerHTML = `<details class="card" open data-sem-anim="1"><summary><h2>Tema</h2></summary><p class="nt">Cada mana muda as cores de todo o aplicativo e traz a sua animação ao fundo.</p>
      <div class="temas">${TEMAS.map(([t, d]) => `<button class="tema t-${t}${cfg.tema === t ? ' on' : ''}" data-tema="${t}" aria-pressed="${cfg.tema === t}"><span class="tm-ico">${t === 'Padrão' ? '<i class="tm-pad"></i>' : gi(t)}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Papel de parede</h2></summary><p class="nt">Uma imagem sua ao fundo de todas as telas. Fica só neste aparelho.</p>
      <div class="wprev${wall.hidden ? ' vazio' : ''}" style="${wall.hidden ? '' : `background-image:url(${urlWall})`}">${wall.hidden ? 'Sem papel de parede' : ''}</div>
      <div class="g g2" style="margin-top:8px"><label class="btn arq">Escolher imagem<input type="file" id="cfgimg" accept="image/*" hidden></label><button class="btn o" id="cfgsem"${wall.hidden ? ' disabled' : ''}>Remover</button></div>
      <label style="margin-top:12px" for="cfgesc">Escurecer a imagem: <b id="cfgescv">${Math.round(cfg.escurece * 100)}%</b></label><input type="range" id="cfgesc" min="0" max="90" step="5" value="${Math.round(cfg.escurece * 100)}"></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Desempenho</h2></summary><p class="nt">Para celulares mais fracos: tira as animações do tema e as transições. ${cfg.desempenho === 'auto' ? (fraco() ? 'Neste aparelho, o automático está ligado.' : 'Neste aparelho, o automático está desligado.') : ''}</p>
      <div class="ch">${[['auto', 'Automático'], ['on', 'Ligado'], ['off', 'Desligado']].map(([v, l]) => `<button data-desemp="${v}" class="${cfg.desempenho === v ? 'on' : ''}">${l}</button>`).join('')}</div></details>`;
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tema) { cfg.tema = t.dataset.tema; guarda(); aplicar(); render(); tt('Tema: ' + cfg.tema + '.'); }
    if (t.dataset.desemp) { cfg.desempenho = t.dataset.desemp; guarda(); aplicar(); render(); }
    if (t.id === 'cfgsem') { gravaImg(null).catch(() => {}); mostraWall(null); render(); tt('Papel de parede removido.'); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'cfgesc') { cfg.escurece = +e.target.value / 100; wall.style.setProperty('--esc', String(cfg.escurece)); document.getElementById('cfgescv').textContent = e.target.value + '%'; clearTimeout(render.t); render.t = setTimeout(guarda, 300); }
  });
  document.addEventListener('change', async e => {
    if (e.target.id !== 'cfgimg' || !e.target.files[0]) return;
    try { const b = await reduz(e.target.files[0], 1600); await gravaImg(b); mostraWall(b); render(); tt('Papel de parede aplicado.'); }
    catch (x) { tt('Não consegui usar essa imagem.'); }
  });

  aplicar();
  window.Config = { render, reduz, leve, calmo };
})();
