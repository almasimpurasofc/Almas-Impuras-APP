/* Tela de abertura: a arte viva da personagem do livro, "Verificando atualizações...", "Fazendo login..." e "Continuar a aventura".
   Compara o BUILD deste app com o versao.json publicado no site (o build.py gera os dois).
   - Aplicativo: se o site tem versão mais nova, oferece baixar o .apk novo.
   - Site: versão diferente é página guardada em cache; recarrega uma vez.
   Sem internet ou sem resposta, segue normalmente (as fichas ficam no aparelho). */
(function () {
  'use strict';
  const SITE = 'https://almasimpurasofc.github.io/Almas-Impuras-APP/';
  const DOWNLOAD = 'https://github.com/almasimpurasofc/Almas-Impuras-APP/releases/latest';
  const MIN_MS = 1600, LIMITE_MS = 7000;
  const cap = window.Capacitor, pc = !!window.almasApp, nativo = !!(cap && cap.isNativePlatform && cap.isNativePlatform()) || pc; // pc: aplicativo de Windows (Electron)
  const tela = document.getElementById('abertura');
  if (!tela) return;
  const q = s => tela.querySelector(s);
  // enquanto a abertura está na frente, a ficha de trás não rola nem recebe toque ou tecla (só os botões da própria abertura)
  const ativa = () => !tela.hidden && !tela.classList.contains('saindo');
  const trava = () => document.documentElement.classList.toggle('abrindo', ativa());
  const bloqueia = e => { if (e.type === 'keydown' && e.key === 'Enter' && ativa() && tela.classList.contains('espera')) { const b = q('[data-abx=continuar]'); if (b && !e.target.closest('.ab-botoes')) b.click(); }
    if (ativa() && !(e.target.closest && (e.target.closest('.ab-botoes') || (e.type === 'keydown' && e.key === 'Tab') || (tela.classList.contains('login') && e.type !== 'keydown' && tela.contains(e.target))))) { e.preventDefault(); e.stopPropagation(); } };
  ['touchmove', 'wheel', 'keydown'].forEach(t => window.addEventListener(t, bloqueia, { passive: false, capture: true }));
  trava();
  /* um personagem do livro, vivo atrás da abertura (vivo.js, herois.js): o escolhido em Configurações ou, no padrão, um aleatório a cada
     abertura. A imagem parada fica embaixo: aparece antes do shader, sem WebGL, com pouco movimento pedido no aparelho ou no modo Desempenho
     ligado. Só personagens do livro entram aqui, nunca o do jogador. */
  let H = Herois.escolhe();
  const foto = q('.ab-arte img'), poeFoto = () => { foto.style.objectPosition = H.pos; foto.src = H.img; Herois.cenario(foto.parentNode, H); };
  foto.onerror = () => { if (H.id === 'amalia') return; desligaArte(); H = Herois.um('amalia'); poeFoto(); ligaArte(); if (tela.classList.contains('espera')) legenda(); };   // sem internet e fora do cache: a que sempre está guardada
  poeFoto();
  const legenda = () => { q('.ab-status').innerHTML = `${esc(H.nome)}<small>${esc(H.classe)}${H.credito ? ' · ' + esc(H.credito) : ''}</small>`; };
  let arte = null, pedido = 0; const largo = matchMedia('(min-width:900px) and (min-height:560px)');   // tela larga: a arte aparece inteira, com o cenário dela continuando dos lados (style.css)
  const parado = () => { let cfg = {}; try { cfg = JSON.parse(localStorage.getItem('ficha:cfg') || '{}'); } catch (e) { /* padrão */ } return cfg.desempenho === 'on' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  const anima = (cv, h) => { const leve = document.documentElement.classList.contains('leve'); return Vivo.monta(cv, { ...h, inteiro: () => largo.matches, dpr: leve ? 1 : 0, fps: leve ? 30 : 60 }); };
  function ligaArte() {
    const L = q('.ab-arte'); if (arte || pedido || !L || !window.Vivo || parado()) return;
    const cv = document.createElement('canvas'), n = pedido = Date.now();
    L.appendChild(cv);
    anima(cv, H).then(a => { if (!a || pedido !== n) { if (a) a.para(); cv.remove(); return; } arte = a; cv.classList.add('on'); }).catch(() => cv.remove());
  }
  // "Ver agora" das Configurações: o personagem em tela cheia, sem os botões; um toque fecha
  function previa(h) {
    const d = document.createElement('div'); d.id = 'abprevia'; d.setAttribute('role', 'dialog'); d.innerHTML = `<img src="${h.img}" alt="" style="object-position:${h.pos}"><canvas></canvas><p>${esc(h.nome)}<small>${esc(h.classe)}${h.credito ? ' · ' + esc(h.credito) : ''}</small></p><button class="btn o" type="button">Fechar</button>`;
    Herois.cenario(d, h); document.body.appendChild(d); let v = null, fim = false; const fecha = () => { if (fim) return; fim = true; if (v) v.para(); d.remove(); removeEventListener('keydown', tecla); }, tecla = e => { if (e.key === 'Escape') fecha(); };
    d.onclick = fecha; addEventListener('keydown', tecla); d.querySelector('button').focus();
    if (!parado()) anima(d.querySelector('canvas'), h).then(a => { if (!a) return; if (fim) a.para(); else { v = a; d.querySelector('canvas').classList.add('on'); } }).catch(() => {});
  }
  function desligaArte() { pedido = 0; if (arte) arte.para(); arte = null; tela.querySelectorAll('.ab-arte canvas').forEach(c => c.remove()); }
  const status = (t, pontos) => { q('.ab-status').innerHTML = esc(t) + (pontos ? '<i>.</i><i>.</i><i>.</i>' : ''); };
  // "0.2.10" > "0.2.9"
  const maior = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };

  function remota() {
    const ctl = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), LIMITE_MS);
    return fetch((nativo ? SITE : '') + 'versao.json?t=' + Date.now(), { cache: 'no-store', signal: ctl && ctl.signal })
      .then(r => r.ok ? r.json() : null).catch(() => navigator.onLine === false ? 'offline' : null).finally(() => clearTimeout(t));
  }

  function sair() {
    tela.classList.add('saindo'); trava();
    setTimeout(() => { tela.hidden = true; trava(); desligaArte(); tela.classList.remove('saindo', 'pronta'); q('.ab-botoes').innerHTML = ''; }, 600);
  }

  function verificar() {
    tela.hidden = false; tela.classList.remove('saindo'); trava(); scrollTo(0, 0); ligaArte();
    status('Verificando atualizações', true); q('.ab-botoes').innerHTML = '';
    const t0 = Date.now();
    return remota().then(v => new Promise(ok => setTimeout(() => {
      tela.classList.add('pronta');
      if (v === 'offline') { status('Sem internet: as fichas funcionam normalmente'); setTimeout(ok, 1600); return; }
      if (!v || !v.build) { status('Não deu para verificar agora'); setTimeout(ok, 1200); return; }
      if (v.build === BUILD) { status('Ficha atualizada'); setTimeout(ok, 700); return; }
      if (!nativo) {
        let tentou = false;
        try { tentou = sessionStorage.getItem('ficha:recarregou') === v.build; sessionStorage.setItem('ficha:recarregou', v.build); } catch (e) { tentou = true; }
        if (!tentou) { status('Atualizando', true); setTimeout(() => location.reload(), 500); return; }
        ok(); return;
      }
      // no aplicativo, só oferece se o site tem número de versão maior (o site pode demorar um pouco a publicar)
      if (!maior(v.numero, VERSAO.numero)) { status('Ficha atualizada'); setTimeout(ok, 700); return; }
      status('Nova versão disponível: ' + v.nome);
      q('.ab-botoes').innerHTML = '<button type="button" class="btn main" data-abx="baixar">Baixar atualização</button><button type="button" class="btn o" data-abx="seguir">Continuar assim mesmo</button><small>Suas fichas continuam salvas: instale o novo por cima.</small>';
      q('.ab-botoes').onclick = ev => {
        const b = ev.target.closest('[data-abx]'); if (!b) return;
        if (b.dataset.abx === 'baixar') { if (pc) window.almasApp.abrir(v.exe || DOWNLOAD); else location.href = v.apk || DOWNLOAD; } // o Capacitor abre links externos no navegador
        else ok();
      };
    }, Math.max(0, MIN_MS - (Date.now() - t0)))));
  }

  /* depois das atualizações: "Fazendo login"; sem conta, a tela de entrar (ou seguir como convidado) */
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function login() {
    const K = window.Conta;
    if (!K || !K.configured() || navigator.onLine === false) return;
    tela.classList.remove('pronta'); q('.ab-botoes').innerHTML = ''; status('Fazendo login', true);
    const t0 = Date.now();
    await Promise.race([K.pronto(), espera(9000)]);
    await espera(Math.max(0, 900 - (Date.now() - t0)));
    tela.classList.add('pronta');
    if (K.user()) { status('Conectado como ' + K.label()); await espera(800); return; }
    let conv = false; try { conv = localStorage.getItem('ficha:convidado') === '1'; } catch (e) { /* sem armazenamento */ }
    if (!K.ligada()) { status('Não deu para conectar: entrando como convidado'); await espera(1400); return; }
    if (conv) { status('Entrando como convidado'); await espera(700); return; }
    status('Entre na sua conta');
    tela.classList.add('login');
    const b = q('.ab-botoes');
    b.innerHTML = `<form class="ab-login" autocomplete="on"><input id="abmail" type="email" autocomplete="email" inputmode="email" placeholder="E-mail" aria-label="E-mail"><input id="absenha" type="password" autocomplete="current-password" placeholder="Senha (mínimo 6 caracteres)" aria-label="Senha">
      <div class="ab-l2"><button type="submit" class="btn main" data-abl="entrar">Entrar</button><button type="button" class="btn" data-abl="criar">Criar conta</button></div>
      <button type="button" class="linkbtn" data-abl="esq">Esqueci a senha</button><p class="ab-msg"></p></form>
      <div class="ab-ou"><span>ou</span></div>
      <button type="button" class="btn o" data-abl="conv">Entrar como convidado</button>
      <label class="ab-chk"><input type="checkbox" id="abconv"> Não perguntar de novo neste aparelho</label>
      <small>Com a conta, as fichas ficam na nuvem e abrem em qualquer aparelho (é a mesma do Almas Impuras TCG), e dá para usar Amigos e Mesa. Como convidado, tudo fica salvo só neste aparelho; dá para entrar depois em Conta.</small>`;
    const msg = b.querySelector('.ab-msg'), mail = b.querySelector('#abmail'), senha = b.querySelector('#absenha');
    return new Promise(ok => {
      let feito = false;
      const fim = () => { if (feito) return; feito = true; tela.classList.remove('login'); b.innerHTML = ''; ok(); };
      K.subscribe(() => {
        if (feito) return;
        if (K.user()) { status('Conectado como ' + K.label()); b.innerHTML = ''; setTimeout(fim, 800); return; }
        msg.textContent = K.working() ? 'Aguarde…' : K.error(); msg.classList.toggle('ok', /Enviei/.test(K.error()));
        b.querySelectorAll('button').forEach(x => { x.disabled = K.working(); });
      });
      const faz = a => {
        if (a === 'conv') { try { if (b.querySelector('#abconv').checked) localStorage.setItem('ficha:convidado', '1'); } catch (e) { /* sem armazenamento */ } status('Entrando como convidado'); setTimeout(fim, 500); return; }
        const m = mail.value.trim();
        if (!m) { msg.textContent = 'Escreva o e-mail.'; mail.focus(); return; }
        if (a === 'esq') { K.reset(m); return; }
        K.email(m, senha.value, a === 'criar');
      };
      b.querySelector('form').onsubmit = ev => { ev.preventDefault(); faz('entrar'); };
      b.onclick = ev => { const x = ev.target.closest('[data-abl]'); if (x && x.type !== 'submit') faz(x.dataset.abl); };
    });
  }

  /* tudo pronto: "Continuar a aventura" leva aos Personagens (o jogador escolhe com quem jogar); a Mesa do Mestre vai direto */
  function continuar() {
    if (window.Mapa && Mapa.espera()) { status('Abrindo o convite', true); aba(3); return Promise.resolve(); }   // veio por um link de convite do mapa
    tela.classList.add('pronta', 'espera'); tela.classList.remove('login'); legenda();
    const b = q('.ab-botoes'), modo = window.Mapa && Mapa.temModo();
    b.innerHTML = '<button type="button" class="btn main" data-abx="continuar">Continuar a aventura</button><button type="button" class="btn o" data-abx="mestre">Mesa do Mestre</button>' + (modo ? '<button type="button" class="btn o" data-abx="mapa">Modo mapa (tablet)</button>' : '');
    return new Promise(ok => { b.onclick = ev => { const x = ev.target.closest('[data-abx]'); if (!x) return; b.onclick = null;
      if (x.dataset.abx === 'mapa') { status('Abrindo o mapa', true); Mapa.modo(); return; }
      tela.classList.remove('espera'); aba(x.dataset.abx === 'mestre' ? 7 : 3); ok(); }; });
  }

  if (naoDesenhou) try { preencher(); naoDesenhou = 0; } catch (e) { console.error(e); }
  verificar().then(login).then(continuar).then(sair).then(() => { if (window.depoisAbertura) setTimeout(window.depoisAbertura, 650); });
  window.Abertura = { verificar: () => verificar().then(sair), nativo, previa };
})();
