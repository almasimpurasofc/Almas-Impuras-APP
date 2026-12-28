/* Configurações do aparelho (aba Configurações, botão de engrenagem no cabeçalho): tema de mana, papel de parede e desempenho.
   Ficam só neste aparelho: localStorage['ficha:cfg'] = {tema, escurece, desempenho}; a imagem do papel de parede fica no IndexedDB
   (pode ter centenas de KB, longe do limite do localStorage das fichas).
   Animações: só transform/opacity, em camadas fixas e isoladas (#fxt com contain:strict), para o navegador não redesenhar a página. */
(function () {
  'use strict';
  const TEMAS = [['Retrato', 'Escuro, com a foto em destaque'], ['Livro', 'Páginas do livro oficial'], ['Padrão', 'Carmesim do grimório'], ['Fogo', 'Brasas e calor'], ['Água', 'Bolhas e ondas de luz'], ['Terra', 'Poeira e pedras flutuando'], ['Ar', 'Correntes de vento'],
    ['Eletricidade', 'Faíscas e relâmpagos'], ['Luz', 'Raios e partículas de luz'], ['Trevas', 'Névoa escura e orbes'], ['Criação', 'Estrelas e nebulosa']];
  const COR_BARRA = { Retrato: '#0d0608', Livro: '#5a1414', Padrão: '#2a0810', Fogo: '#331006', Água: '#072433', Terra: '#2a1f0e', Ar: '#16292c', Eletricidade: '#18163e', Luz: '#352a12', Trevas: '#1a0e2a', Criação: '#241d32' };
  let cfg = { tema: 'Retrato', escurece: 0.55, desempenho: 'auto', wx: 50, wy: 50, wz: 1 };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('ficha:cfg') || '{}')); } catch (e) { /* padrão */ }
  /* 0.16.0: o Livro Oficial é o tema padrão. Uma vez só: quem estava no padrão antigo (Carmesim) passa ao Livro;
     quem escolheu outra mana continua nela; quem voltar ao Carmesim depois não é trocado de novo (cfg.livro1). */
  /* 0.22.0: o Retrato vivo é o tema padrão. Uma vez só (cfg.retrato1): quem estava no Livro (o padrão até aqui) ou sem tema passa a ele;
     quem escolheu uma mana ou voltou ao Carmesim continua, e quem voltar ao Livro depois não é trocado de novo. */
  function migraLivro() { if (cfg.retrato1) return false; const t = cfg.tema; if (!t || t === 'Livro' || (t === 'Padrão' && !cfg.livro1)) cfg.tema = 'Retrato'; cfg.livro1 = cfg.retrato1 = true; return cfg.tema !== t; }
  const novoLivro = migraLivro();
  if (!TEMAS.some(t => t[0] === cfg.tema)) cfg.tema = 'Retrato';
  const guarda = () => { try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); } catch (e) { /* sem espaço */ } sobe(); };
  /* preferências na conta: vão dentro do banco das fichas (B.prefs, o mais novo vence); a imagem do papel de parede vai à parte */
  function sobe() {
    if (typeof B === 'undefined' || !B || sobe.aplicando) return;
    B.prefs = { cfg: Object.assign({}, cfg), dado: localStorage.getItem('ficha:dado') || 'auto', saco: localStorage.getItem('ficha:saco') || '' }; B.prefsAt = Date.now();
    try { gravar(); } catch (e) { /* ainda carregando */ }
    if (window.Conta) Conta.touch();
  }
  /* ajudas da ficha (0.9.0): tudo ligado por padrão; cfg.aj[k] === false desliga (src/ajudas.js lê com Config.aj) */
  const AJ = [['dado', 'Esconder o dado ao rolar a tela', 'O botão do dado some enquanto a página rola e volta quando ela para.'],
    ['colunas', 'Duas colunas em tela larga', 'No computador, no tablet ou no celular deitado, a ficha e as listas ficam lado a lado.'],
    ['resumo', 'Resumo fixo da ficha', 'Ao rolar a ficha, uma faixa no topo mostra PV, PM, CA, iniciativa e deslocamento.'],
    ['atalhos', 'Atalhos das seções', 'Botões no topo da ficha para ir direto a cada parte, abrir ou fechar tudo.'],
    ['barras', 'Barras de PV e PM', 'Barras de vida e mana no cartão "Vida, Mana, Defesa e Outros".'],
    ['orbes', 'Vida e Mana que balançam', 'Na ficha de jogo, o líquido dos orbes de vidro acompanha o movimento do aparelho.'],
    ['confere', 'Conferência da ficha', 'Botão que mostra o que está faltando ou sobrando (graduações, espaços, PV, campos vazios…).'],
    ['cores', 'Cores dos elementos no Grimório', 'Cada magia com a cor do seu elemento e a categoria colorida.'],
    ['atrib', 'Distribuir atributos ao criar personagem', 'Abre a compra de 27 pontos (ou o método que o mestre permitir) logo depois de criar um personagem novo.']];
  const aj = k => !(cfg.aj && cfg.aj[k] === false);
  const fraco = () => (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const leve = () => cfg.desempenho === 'on' || (cfg.desempenho === 'auto' && fraco());
  const calmo = () => leve() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const LETRAS = [[0.9, 'Pequena'], [1, 'Normal'], [1.1, 'Média'], [1.2, 'Grande'], [1.3, 'Maior']];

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
    /* tamanho da letra (0.42.0): aumenta o conteúdo inteiro (zoom), porque os textos têm tamanho fixo; barras de baixo, mapa e dados ficam iguais */
    const lt = LETRAS.some(l => l[0] === +cfg.letra) ? +cfg.letra : 1; root.classList.toggle('letra', lt !== 1); root.style.setProperty('--lt', String(lt));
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

  /* Formatação de texto (0.16.0): texto puro na ficha; só as marcas reconhecidas viram elementos no DOM (nada de HTML do usuário).
     Em linha: **negrito**, *itálico*, __sublinhado__, ~~riscado~~ e runas [fogo] [água] [terra] [ar] [eletricidade] [luz] [trevas] [criação].
     Por linha: # Título, ## Subtítulo, linha toda em **negrito** (título), @Habilidade: texto, > caixa de destaque, - lista, 1. lista numerada,
     --- divisor e tabela com " | " (a primeira linha é o cabeçalho). A prévia é uma página de livro (.livro), como a aba Sistema. */
  const RUNA={fogo:'Fogo',agua:'Água','água':'Água',terra:'Terra',ar:'Ar',eletricidade:'Eletricidade',raio:'Eletricidade',luz:'Luz',trevas:'Trevas','criação':'Criação',criacao:'Criação',mana:'Mana'};
  /* runas na fonte oficial do livro "Almas Impuras Simbolos" (M A R C E F L T S) */
  const LETRA={Fogo:'F','Água':'A',Terra:'T',Ar:'R',Eletricidade:'E',Luz:'L',Trevas:'S','Criação':'C',Mana:'M'};
  const MARCAS=/\[(fogo|água|agua|terra|ar|eletricidade|raio|luz|trevas|criação|criacao|mana)\]|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*\s][^*]*)\*/gi;
  const LINHAS=/^\s*(#{1,3}\s|@[^:]{1,60}:|>|[-•]\s|\d+[.)]\s|---+\s*$)|\s\|\s/m;
  const temFormato=t=>{MARCAS.lastIndex=0;return MARCAS.test(t)||LINHAS.test(t)};
  function inline(alvo,texto){
    let fim=0;
    for(const g of texto.matchAll(new RegExp(MARCAS.source,'gi'))){
      alvo.append(texto.slice(fim,g.index));
      if(g[1]){
        const nome=RUNA[g[1].toLowerCase()],ic=document.createElement('span');
        ic.className='runa-tx';ic.textContent=LETRA[nome];ic.setAttribute('role','img');ic.setAttribute('aria-label','Runa de '+nome);ic.title=nome;alvo.append(ic);
      }else{
        const tag=g[2]?'b':g[3]?'u':g[4]?'s':'i',parte=document.createElement(tag);
        inline(parte,g[2]||g[3]||g[4]||g[5]);alvo.append(parte);
      }
      fim=g.index+g[0].length;
    }
    alvo.append(texto.slice(fim));
  }
  /* monta a página: devolve um fragmento com os blocos */
  function blocos(texto){
    const frag=document.createDocumentFragment(),linhas=String(texto).split('\n');
    let lista=null,caixa=null;
    const fechaLista=()=>{lista=null},fechaCaixa=()=>{caixa=null};
    for(let k=0;k<linhas.length;k++){
      const bruta=linhas[k],l=bruta.trim();
      if(!l){fechaLista();fechaCaixa();continue;}
      let m;
      if(/^>/.test(l)){                                          // caixa de destaque (como "Exemplo de Jogo" no livro)
        fechaLista();
        const t=l.replace(/^>\s?/,'');
        if(!caixa){caixa=document.createElement('div');caixa.className='lv-caixa';frag.append(caixa);
          const tt0=t.match(/^\*\*([^*]+)\*\*$/);if(tt0){const h=document.createElement('div');h.className='lv-caixa-t';inline(h,tt0[1]);caixa.append(h);continue;}}
        const p=document.createElement('p');inline(p,t);caixa.append(p);continue;
      }
      fechaCaixa();
      if(/^---+$/.test(l)){fechaLista();const d=document.createElement('div');d.className='lv-div';d.setAttribute('role','separator');frag.append(d);continue;}
      if((m=l.match(/^(#{1,3})\s+(.+)$/))||(m=l.match(/^()\*\*([^*]+)\*\*$/))){
        fechaLista();const h=document.createElement(m[1].length>=2?'h4':'h3');inline(h,m[2]);frag.append(h);continue;
      }
      if((m=l.match(/^@([^:]{1,60}):\s*(.*)$/))){                // habilidade: nome em versalete vermelho, texto ao lado
        fechaLista();const p=document.createElement('p');p.className='lv-hab';const b=document.createElement('b');inline(b,m[1].trim());p.append(b,' ');inline(p,m[2]);frag.append(p);continue;
      }
      if((m=l.match(/^([-•]|\d+[.)])\s+(.+)$/))){
        const num=/\d/.test(m[1]);
        if(!lista||lista.tagName!==(num?'OL':'UL')){lista=document.createElement(num?'ol':'ul');lista.className='lv-lista';frag.append(lista);}
        const li=document.createElement('li');inline(li,m[2]);lista.append(li);continue;
      }
      fechaLista();
      if(l.includes(' | ')){
        const tab=document.createElement('table');tab.className='ct';
        let primeira=true;
        while(k<linhas.length&&linhas[k].includes(' | ')){
          const tr=document.createElement('tr');
          for(const c of linhas[k].split(' | ')){const td=document.createElement(primeira?'th':'td');inline(td,c.trim());tr.append(td);}
          tab.append(tr);primeira=false;k++;
        }
        k--;frag.append(tab);continue;
      }
      const par=document.createElement('p');inline(par,l);frag.append(par);
    }
    return frag;
  }
  function formatar(campo) {
    if(!campo.matches('textarea[data-f],textarea[data-tk],#fh textarea,#fmtTeste'))return;
    let painel=campo.nextElementSibling;
    if(!painel?.classList.contains('textoFormatado'))painel=null;
    const texto=campo.value;
    if((cfg.formatar===false&&campo.id!=='fmtTeste') || !temFormato(texto)){ painel?.remove(); return; }
    if(!painel){
      painel=document.createElement('div');painel.className='textoFormatado livro';
      campo.after(painel);
    }
    painel.replaceChildren(blocos(texto));
  }
  window.atualizarTextos=()=>document.querySelectorAll('#fh textarea').forEach(formatar);
  document.addEventListener('input',e=>{if(e.target instanceof HTMLTextAreaElement)formatar(e.target);});
  document.addEventListener('focusin',e=>{if(e.target instanceof HTMLTextAreaElement)formatar(e.target);});
  const FMT_GUIA = [['Negrito', 'O golpe causa **dano extra**.'], ['Itálico', '*nome em latim*'], ['Sublinhado', '__importante__'], ['Riscado', '~~item vendido~~'],
    ['Runas de mana (fonte do livro)', '[mana] 5 PM de [fogo] ou [água]; também [terra] [ar] [eletricidade] [luz] [trevas] [criação]'],
    ['Título', '# Habilidades de Classe'], ['Subtítulo', '## Nível 3'], ['Habilidade (como no livro)', '@Fúria: uma vez por descanso, +2 de dano corpo a corpo.'],
    ['Caixa de destaque', '> **Exemplo de jogo**\n> O Mestre descreve a cripta…'], ['Lista', '- Corda (15 m)\n- Tocha'], ['Lista numerada', '1. Entrar na taverna\n2. Falar com o dono'],
    ['Divisor', '---'], ['Tabela', 'Nível | Bônus\n1º | +2\n2º | +3']];
  const FMT_EXEMPLO = '# Ficha de Kael\n## Habilidades\n@Sopro de Fogo: 2d6 de dano [fogo] em cone de 4,5 m (Salvaguarda de *Reflexo*).\n@Pele de Brasa: __resistência__ a fogo.\n> **Lembrete**\n> Recarrega no descanso.\n- Espada longa\n- ~~Poção de cura~~ usada\n---\nNível | PV\n1º | 12';
  /* ---------- tela de configurações ---------- */
  function render() {
    const el = document.getElementById('cfgx'); if (!el) return;
    el.innerHTML = `<details class="card" open data-sem-anim="1"><summary><h2>Tema</h2></summary><p class="nt">Cada mana muda as cores de todo o aplicativo e traz a sua animação ao fundo.</p>
      <div class="temas">${TEMAS.map(([t, d]) => `<button class="tema t-${t}${cfg.tema === t ? ' on' : ''}" data-tema="${t}" aria-pressed="${cfg.tema === t}"><span class="tm-ico">${t === 'Padrão' ? '<i class="tm-pad"></i>' : t === 'Livro' ? '' : gi(t)}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Personagem da abertura</h2></summary><p class="nt">Quem aparece em movimento quando o aplicativo abre. No aleatório, muda a cada abertura.</p>
      <div class="herois" role="radiogroup" aria-label="Personagem da abertura">${[{ id: 'aleatorio', nome: 'Aleatório', classe: 'Muda sempre' }, ...Herois.lista()].map(h => { const on = (Herois.um(cfg.heroi) ? cfg.heroi : 'aleatorio') === h.id; return `<button class="heroi${on ? ' on' : ''}" data-heroi="${h.id}" role="radio" aria-checked="${on}" title="${esc(h.nome)}">${h.img ? `<img src="heroi/${h.id}-t.webp" alt="" loading="lazy" width="64" height="64">` : '<span class="hr-al"><svg viewBox="0 0 24 24"><path d="M3 7h3.5c5 0 6 10 11 10H21m-3-3 3 3-3 3M3 17h3.5c1.8 0 3-1.3 4-3M13.500 9.500c1-1.500 2.200-2.500 4-2.500H21m-3-3 3 3-3 3"/></svg></span>'}<span>${esc(h.nome.split(/[ ,]/)[0])}<br><small>${esc(h.classe)}</small></span></button>`; }).join('')}</div>
      <button class="btn o" id="cfghver" style="margin-top:12px">Ver agora</button></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Papel de parede</h2></summary><p class="nt">Uma imagem sua ao fundo de todas as telas. Fica só neste aparelho.</p>
      <div class="wprev${wall.hidden ? ' vazio' : ''}" style="${wall.hidden ? '' : `height:${Math.round(Math.min(300, 300 * innerHeight / innerWidth))}px;width:${Math.round(Math.min(300, 300 * innerHeight / innerWidth) * innerWidth / innerHeight)}px;`}--wimg:${wall.hidden ? 'none' : `url(${urlWall})`}">${wall.hidden ? 'Sem papel de parede' : '<i class="wimg"></i><span class="wdica">Arraste para mover · pinça ou roda para o zoom</span>'}</div>
      ${wall.hidden ? '' : `<label style="margin-top:10px" for="cfgzoom">Zoom: <b id="cfgzoomv">${Math.round(cfg.wz * 100)}%</b></label><div class="wzrow"><input type="range" id="cfgzoom" min="100" max="400" step="5" value="${Math.round(cfg.wz * 100)}"><button class="btn o" id="cfgcentro">Centralizar</button></div>`}
      <div class="g g2" style="margin-top:8px"><label class="btn arq">Escolher imagem<input type="file" id="cfgimg" accept="image/*" hidden></label><button class="btn o" id="cfgsem"${wall.hidden ? ' disabled' : ''}>Remover</button></div>
      <label style="margin-top:12px" for="cfgesc">Escurecer a imagem: <b id="cfgescv">${Math.round(cfg.escurece * 100)}%</b></label><input type="range" id="cfgesc" min="0" max="90" step="5" value="${Math.round(cfg.escurece * 100)}"></details>
    <details class="card" data-sem-anim="1"><summary><h2>Formatação de texto · tutorial</h2></summary>
    <label class="fmt-liga"><input type="checkbox" id="cfgFormato" ${cfg.formatar!==false?'checked':''}> Mostrar a página formatada abaixo dos campos de texto</label>
    <p class="nt">Nos campos de texto da ficha (Anotações, História, Informações raciais, Origem, Talentos…) você escreve o texto normal e algumas marcas simples.
      Logo abaixo do campo aparece a página formatada, como no livro. As marcas continuam no texto e você edita quando quiser.</p>
    <div class="fmt-guia">${FMT_GUIA.map(([o, ex]) => `<div class="fmt-l"><div class="fmt-o"><b>${o}</b><code>${esc(ex)}</code></div><div class="fmt-r livro" data-fmtex="${esc(ex)}"></div></div>`).join('')}</div>
    <h3 class="org-h">Experimente</h3>
    <textarea id="fmtTeste" rows="8" spellcheck="false">${esc(FMT_EXEMPLO)}</textarea></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Tamanho da letra</h2></summary><p class="nt">Aumenta ou diminui tudo o que está nas telas da ficha, na sessão e nas janelas. O mapa não muda.</p>
      <div class="cfg-letra" role="group" aria-label="Tamanho da letra">${LETRAS.map(([v, l]) => `<button type="button" data-letra="${v}" aria-pressed="${(+cfg.letra || 1) === v}" class="${(+cfg.letra || 1) === v ? 'on' : ''}"><b style="font-size:${(17 * v * v).toFixed(1)}px">Aa</b><small>${l}</small></button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Desempenho</h2></summary><p class="nt">Para celulares mais fracos: tira as animações do tema e as transições. ${cfg.desempenho === 'auto' ? (fraco() ? 'Neste aparelho, o automático está ligado.' : 'Neste aparelho, o automático está desligado.') : ''}</p>
      <div class="ch">${[['auto', 'Automático'], ['on', 'Ligado'], ['off', 'Desligado']].map(([v, l]) => `<button data-desemp="${v}" class="${cfg.desempenho === v ? 'on' : ''}">${l}</button>`).join('')}</div></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Dados</h2></summary><label class="aj-op"><input type="checkbox" id="cfgsom"${Dados3D.som.ligado() ? ' checked' : ''}><span><b>Som dos dados</b><small>Batidas gravadas de dados de verdade. Também liga e desliga na bandeja.</small></span></label></details>
    <details class="card" open data-sem-anim="1"><summary><h2>Ajudas da ficha</h2></summary><p class="nt">Desligue o que não quiser usar. Fica só neste aparelho (e na sua conta).</p>
      <div class="aj-ops">${AJ.map(([k, n, d]) => `<label class="aj-op"><input type="checkbox" data-aj="${k}"${aj(k) ? ' checked' : ''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</div></details>`;
    el.querySelectorAll('[data-fmtex]').forEach(d => d.replaceChildren(blocos(d.dataset.fmtex.replace(/\\n/g, '\n'))));
    const ft = el.querySelector('#fmtTeste'); if (ft) { ft.value = ft.value.replace(/\\n/g, '\n'); formatar(ft); }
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
    if (t.dataset.heroi) { cfg.heroi = t.dataset.heroi; guarda(); render(); const h = Herois.um(cfg.heroi); tt(h ? h.nome.split(',')[0] + ' aparece na próxima abertura.' : 'Um personagem diferente a cada abertura.'); }
    if (t.id === 'cfghver') { const L = Herois.lista(); Abertura.previa(Herois.um(cfg.heroi) || L[Math.floor(Math.random() * L.length)]); }
    if (t.dataset.letra) { const y = t.getBoundingClientRect().top; cfg.letra = +t.dataset.letra; guarda(); aplicar(); render(); const n = document.querySelector('[data-letra].on'); if (n) scrollBy(0, n.getBoundingClientRect().top - y); return; }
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
    if (e.target.id === 'cfgsom') { try { localStorage.setItem('ficha:som', e.target.checked ? '1' : '0'); } catch (er) { /* sem espaço */ } return; }
    if (e.target.id !== 'cfgimg' || !e.target.files[0]) return;
    try { const b = await reduz(e.target.files[0], 1600); await gravaImg(b); cfg.wx = 50; cfg.wy = 50; cfg.wz = 1; cfg.temWall = true; cfg.wallAt = Date.now(); guarda(); mostraWall(b); render(); tt('Papel de parede aplicado. Arraste a prévia para ajustar.');
      if (window.Conta && Conta.wall) { try { const leve2 = await reduz(e.target.files[0], 1280, 'image/jpeg', 0.78); Conta.wall.salvar(await blobUrl(leve2)).catch(() => {}); } catch (er) { /* só neste aparelho */ } } }
    catch (x) { tt('Não consegui usar essa imagem.'); }
  });

  aplicar(); atualizarTextos();
  if (novoLivro) { try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); } catch (e) { } setTimeout(() => { try { tt('Visual novo: Retrato vivo. O tema do livro e os das manas continuam em Configurações.'); } catch (e) { } }, 9000); }
  /* preferências que vieram da conta (outro aparelho mexeu depois) */
  async function aplicaPrefs(p) {
    if (!p) return;
    sobe.aplicando = true;
    const wallAntes = cfg.wallAt || 0;
    Object.assign(cfg, p.cfg || {}); migraLivro(); try { localStorage.setItem('ficha:cfg', JSON.stringify(cfg)); if (p.dado) localStorage.setItem('ficha:dado', p.dado); if (p.saco) localStorage.setItem('ficha:saco', p.saco); } catch (e) { /* sem espaço */ }
    aplicar(); atualizarTextos(); render(); document.dispatchEvent(new CustomEvent('ficha:aj'));
    sobe.aplicando = false;
    if ((cfg.wallAt || 0) > wallAntes && window.Conta && Conta.wall) {
      try { const d = cfg.temWall ? await Conta.wall.ler() : null; if (d) { const b = await (await fetch(d)).blob(); await gravaImg(b); mostraWall(b); } else if (!cfg.temWall) { await gravaImg(null); mostraWall(null); } render(); } catch (e) { /* fica a imagem deste aparelho */ }
    }
  }
  const blobUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
  window.Prefs = { aplica: aplicaPrefs, sobe };
  window.Config = { render, reduz, leve, calmo, aj, blocos, desempenho: () => cfg.desempenho };
})();
