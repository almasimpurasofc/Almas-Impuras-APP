/* Tela de abertura: logotipo, runas acendendo e "Verificando atualizações...".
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
  const bloqueia = e => { if (ativa() && !(e.target.closest && (e.target.closest('.ab-botoes') || (tela.classList.contains('login') && e.type !== 'keydown' && tela.contains(e.target))))) { e.preventDefault(); e.stopPropagation(); } };
  ['touchmove', 'wheel', 'keydown'].forEach(t => window.addEventListener(t, bloqueia, { passive: false, capture: true }));
  trava();
  /* 0.16.0: uma ficha sendo preenchida enquanto verifica e faz login (SVG; só traço, opacidade e transform) */
  (function fichaAnimada() {
    const lugar = q('.ab-runas'); if (!lugar) return;
    // "letra à mão": curvas que sobem e descem ao longo da linha (cada palavra é um traço)
    const escrita = (x0, y, larg, sem) => { let d = `M${x0} ${y}`, x = x0, k = 0; while (x < x0 + larg) { const w = 5 + ((sem * 7 + k * 13) % 5), h = 3 + ((sem + k * 3) % 4); d += ` q${(w / 2).toFixed(1)} ${-h} ${w} 0`; if ((k + sem) % 5 === 4) d += ` m4 0`; x += w + ((k + sem) % 5 === 4 ? 4 : 0); k++; } return d; };
    const linhas = [['Nome', 92, 0], ['Raça', 62, 1], ['Classe', 76, 2]];
    const ats = [['FOR', '15'], ['DES', '14'], ['CON', '13'], ['INT', '12'], ['SAB', '10'], ['CAR', '8']];
    const svg = `<svg class="ab-ficha" viewBox="0 0 240 150" aria-hidden="true">
      <path class="af-papel" d="M8 6h224l-2 5 2 6-1 120 2 6-2 5H8l2-6-2-5V18l1-6z"/>
      <rect class="af-faixa" x="8" y="6" width="224" height="16"/><text class="af-tit" x="120" y="17.5">FICHA DE PERSONAGEM</text>
      ${linhas.map(([n, larg, i]) => `<text class="af-lb" x="18" y="${42 + i * 20}">${n}</text><path class="af-linha" d="M58 ${44 + i * 20}h108"/>
        <path class="af-esc" style="--i:${i}" d="${escrita(62, 41 + i * 20, larg, i)}"/>`).join('')}
      <circle class="af-foto" cx="200" cy="58" r="20"/><path class="af-foto-p" d="M188 74c2-9 22-9 24 0M200 52m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0"/>
      ${ats.map(([n, v], i) => `<g transform="translate(${18 + i * 35} 102)"><rect class="af-at" width="30" height="34" rx="6"/><text class="af-atn" x="15" y="10">${n}</text><text class="af-atv" style="--i:${i}" x="15" y="27">${v}</text></g>`).join('')}
      <g class="af-pena"><path d="M0 0l-3 -10c4-14 18-26 30-30c-6 10-14 24-24 36z" /><path class="af-pena-l" d="M0 0l20-30"/></g>
    </svg>`;
    lugar.insertAdjacentHTML('beforebegin', svg);
  })();
  q('.ab-runas').innerHTML = ['Fogo', 'Água', 'Terra', 'Ar', 'Eletricidade', 'Luz', 'Trevas', 'Criação'].map((e, i) => `<span style="--i:${i}">${gi(e)}</span>`).join('');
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
    setTimeout(() => { tela.hidden = true; trava(); tela.classList.remove('saindo', 'pronta'); q('.ab-botoes').innerHTML = ''; }, 600);
  }

  function verificar() {
    tela.hidden = false; tela.classList.remove('saindo'); trava(); scrollTo(0, 0);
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

  verificar().then(login).then(sair).then(() => { if (window.depoisAbertura) setTimeout(window.depoisAbertura, 650); });
  window.Abertura = { verificar: () => verificar().then(sair), nativo };
})();
