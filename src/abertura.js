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
  const bloqueia = e => { if (ativa() && !(e.target.closest && e.target.closest('.ab-botoes'))) { e.preventDefault(); e.stopPropagation(); } };
  ['touchmove', 'wheel', 'keydown'].forEach(t => window.addEventListener(t, bloqueia, { passive: false, capture: true }));
  trava();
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

  verificar().then(sair).then(() => { if (window.depoisAbertura) setTimeout(window.depoisAbertura, 650); });
  window.Abertura = { verificar: () => verificar().then(sair), nativo };
})();
