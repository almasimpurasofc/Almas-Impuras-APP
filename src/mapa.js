/* Mapa (0.29.0): a nossa mesa de mapa, pasta vtt/ (montada por mapa/build.py a partir de mapa/src). No lugar do Owlbear, a pedido do dono.
   - Android e site: num quadro (#vtt) por cima da ficha, que continua carregado quando se volta; a ficha fica escondida e parada enquanto isso;
   - Windows: segunda janela do aplicativo (almasApp.mapa, app/windows/main.js), na mesma sessão;
   - Modo mapa (tablet), na abertura do Android: só a página do mapa, com a ficha descarregada.
   É a mesma origem: fichas, conta e salas são as mesmas nos dois lados. O outro lado desta conversa é window.Vtt (mapa/src/casco.js).
   As salas ficam só no aparelho de quem mestra (IndexedDB 'ai-mapa'). Os jogadores entram nelas pela internet, com o mapa do mestre aberto
   (mapa/src/rede.js). O código das salas abertas fica em localStorage['mapa:abertas'] = {id da mesa: código} e vai no estado da mesa (`mapa`, em
   mesa.js); quem joga recebe o botão Entrar no mapa. */
(function () {
  'use strict';
  const NATIVO = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()), PC = () => window.almasApp && almasApp.mapa;
  const TELA = () => NATIVO && Capacitor.Plugins && Capacitor.Plugins.TelaMapa;   // tela cheia e acesa (TelaMapaPlugin.java)
  const cheia = sim => { try { const p = TELA(); if (p) (sim ? p.liga() : p.desliga()).catch(() => {}); } catch (e) { /* aplicativo antigo */ } };
  const raiz = document.documentElement; let q = null, aberto = false, y = 0, foco = null, pc = false;
  const cod = t => /^V[A-Z0-9]{8}$/.test(t || '') ? t : '';
  const pagina = m => 'vtt/index.html' + (m && m.entra ? '?entra=' + m.entra + '&nome=' + encodeURIComponent(m.nome || '') : m ? '?mesa=' + encodeURIComponent(m.id) + '&nome=' + encodeURIComponent(m.nome || '') : '');
  const vtt = () => { try { return q && q.firstChild.contentWindow.Vtt; } catch (e) { return null; } };

  /* a conta entra uma vez só: a sessão da ficha passa para o mapa no formato em que o Firebase guarda a dele (aplicativo 'ai-owlbear', que é o
     da extensão). Sair da conta na ficha sai no mapa. `app:1` = veio daqui; quem entrou direto no mapa não é mexido */
  let certa = false;
  function sessao() {
    const K = window.Conta; if (!K || !certa || !K.ligada()) return; const CH = 'firebase:authUser:' + K.cfg.apiKey + ':ai-owlbear', u = K.user();
    try {
      const c = JSON.parse(localStorage.getItem('ai-obr:conta') || 'null');
      if (u) { if (c && c.uid === u.uid && localStorage.getItem(CH)) return; localStorage.setItem(CH, JSON.stringify({ ...JSON.parse(JSON.stringify(u.toJSON())), appName: 'ai-owlbear' })); localStorage.setItem('ai-obr:conta', JSON.stringify({ uid: u.uid, email: u.email, live: true, app: 1 })); if (!c || c.uid !== u.uid) solta(); }
      else if (c && c.app) { localStorage.removeItem('ai-obr:conta'); localStorage.removeItem(CH); solta(); }
    } catch (e) { console.warn('conta do mapa', e); }
  }
  if (window.Conta) { Conta.pronto().then(() => { certa = true; sessao(); }).catch(() => {}); Conta.subscribe(sessao); }
  /* a conta mudou: o mapa escondido é descarregado e abre de novo com a certa */
  function solta() { if (!q || aberto) return; const v = vtt(); if (v) v.pausa(true); const f = q; q = null; setTimeout(() => f.remove(), 400); }

  /* ---------- abrir e voltar ---------- */
  function margens() { const d = document.createElement('i'); d.style.cssText = 'position:fixed;visibility:hidden;padding:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) var(--safe-area-inset-right,env(safe-area-inset-right,0px)) var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)) var(--safe-area-inset-left,env(safe-area-inset-left,0px))'; document.body.append(d); const c = getComputedStyle(d), m = { t: c.paddingTop, r: c.paddingRight, b: c.paddingBottom, l: c.paddingLeft }; d.remove(); return m; }
  const poeMargens = () => { const v = aberto && vtt(); if (v) v.margens(margens()); };
  addEventListener('resize', () => { if (aberto) { poeMargens(); setTimeout(poeMargens, 350); } });
  function abrir(m) {
    sessao(); if (PC()) { almasApp.mapa(m ? { id: String(m.id || ''), nome: String(m.nome || ''), entra: m.entra || '' } : null); return; }
    if (aberto) { if (m && m.entra) { const v = vtt(); if (v) v.entra(m.entra, m.nome); } return; } aberto = true; y = scrollY; foco = document.activeElement; if (window.fecharModal) fecharModal();
    if (!q) {
      q = document.createElement('div'); q.id = 'vtt'; const f = document.createElement('iframe'); f.title = 'Mapa'; f.allow = 'fullscreen; clipboard-read; clipboard-write; autoplay; accelerometer; gyroscope'; f.src = pagina(m);
      f.onload = () => { q && q.classList.add('ok'); poeMargens(); if (aberto) f.focus(); else { const v = vtt(); if (v) v.pausa(true); } }; q.append(f); q.insertAdjacentHTML('beforeend', '<p>Abrindo o mapa…</p>'); document.body.append(q); void q.offsetWidth;
    } else { const v = vtt(); if (v) { v.margens(margens()); v.pausa(false); if (m) m.entra ? v.entra(m.entra, m.nome) : v.mesa(m.id, m.nome); } q.firstChild.focus(); }
    q.classList.add('on'); raiz.classList.add('mapa-frente'); document.body.classList.add('com-mapa'); cheia(true);
    marca();
  }
  /* o Voltar do navegador precisa de um passo guardado: ele é gasto ao voltar e, se o mapa continuar aberto, guardado de novo */
  const passo = () => { try { return !!(history.state && history.state.vtt); } catch (e) { return false; } };
  function marca() { try { if (!NATIVO && !passo()) history.pushState({ vtt: 1 }, ''); } catch (e) { /* sem histórico */ } }
  function fecha() {
    if (!aberto) return; aberto = false; if (passo()) history.back(); const v = vtt(); if (v) v.pausa(true); q.classList.remove('on'); raiz.classList.remove('mapa-frente'); cheia(false);
    scrollTo(0, y); try { if (foco && foco.isConnected && (temTeclado() || !foco.matches('input,textarea,select'))) foco.focus({ preventScroll: true }); else window.focus(); } catch (e) { /* sem foco */ }
  }
  /* Voltar do aparelho com o mapa à frente: primeiro fecha o que estiver aberto nele */
  function volta() { if (!aberto) return false; const v = vtt(); if (!v || !v.volta()) fecha(); return true; }
  addEventListener('popstate', e => { if (aberto && !(e.state && e.state.vtt)) { volta(); if (aberto) marca(); } });

  /* Windows: com a janela do mapa em uso, a da ficha (sem foco) para as animações e deixa a placa de vídeo para ele */
  const pausa = () => { if (PC()) raiz.classList.toggle('mapa-frente', pc && !document.hasFocus()); };
  if (PC()) { almasApp.aoMapa(e => { pc = !!(e && e.visivel); document.body.classList.toggle('com-mapa', !!(e && e.ligado)); pausa(); }); addEventListener('blur', pausa); addEventListener('focus', pausa); }
  cheia(false);   // voltou do Modo mapa: as barras do Android aparecem de novo

  /* cartão dentro da mesa (mesa.js): a sala do mapa leva o nome da mesa e fica ligada a ela */
  let abertas = {}; const leAbertas = () => { try { return JSON.parse(localStorage.getItem('mapa:abertas')) || {}; } catch (e) { return {}; } }; abertas = leAbertas();
  const codDe = id => cod(abertas[id]);
  addEventListener('storage', e => { if (e.key !== 'mapa:abertas') return; const a = abertas; abertas = leAbertas(); for (const id of new Set([...Object.keys(a), ...Object.keys(abertas)])) if (a[id] !== abertas[id] && (B.mesas || {})[id] && window.Mesa) { Mesa.difunde(id); Mesa.render(); } });
  const cartaoMesa = (m, mestre) => {
    if (mestre) return `<div class="card mz-sec"><h3>Mapa</h3><p class="nt">${codDe(m.id) ? 'A sala está aberta: os jogadores desta mesa já têm o botão para entrar.' : 'A sala do mapa desta mesa fica neste aparelho. No mapa, toque em Jogar online para os jogadores entrarem.'}</p><button type="button" class="btn main lg" data-mapamesa="${esc(m.id)}">${codDe(m.id) ? 'Voltar ao mapa' : 'Abrir o mapa'}</button></div>`;
    const c = cod((m.e || {}).mapa); return c ? `<div class="card mz-sec"><h3>Mapa</h3><p class="nt">O mapa do mestre está aberto.</p><button type="button" class="btn main lg" data-mapasala="${c}" data-nome="${esc(m.nome || '')}">Entrar no mapa</button></div>` : '';
  };
  /* nome próprio (0.49.0.1): com data-mp, o mesmo dos botões de Mana primordial (app.js), tocar em Ar abria o mapa e criava uma sala, e abrir o mapa trocava a mana da ficha */
  document.addEventListener('click', e => { const b = e.target.closest('[data-mapamesa],[data-mapasala]'); if (!b) return; if (b.dataset.mapasala) { const K = window.Conta; if (K && !K.ligada()) return tt('Entre na sua conta para jogar no mapa.'); abrir({ entra: b.dataset.mapasala, nome: b.dataset.nome }); } else abrir({ id: b.dataset.mapamesa, nome: ((B.mesas || {})[b.dataset.mapamesa] || {}).nome }); });

  /* convite: link (página sala/ do site → almasimpuras://sala/CÓDIGO) ou chamado de um amigo (amigos.js). Espera a abertura e a conta */
  let pend = null, solto = false; const logado = () => !!(window.Conta && Conta.user());
  function entrar(c, nome) { c = cod(c); if (!c) return; pend = { entra: c, nome: nome || '' }; if (solto) segue(); else { const b = document.querySelector('[data-abx=continuar]'); if (b) b.click(); } }
  function segue() { solto = true; if (!pend) return false; if (!logado()) { if (window.aba) aba(4); tt('Entre na sua conta, ou crie uma, para entrar na sala.'); return true; } const m = pend; pend = null; abrir(m); return true; }
  if (window.Conta) Conta.subscribe(() => { if (solto && pend && logado()) setTimeout(() => { certa = true; if (pend) segue(); }, 300); });
  if (NATIVO && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('appUrlOpen', e => { const l = String(e && e.url || '').match(/^almasimpuras:\/\/sala\/(V[A-Z0-9]{8})$/i); if (l) entrar(l[1].toUpperCase()); });

  window.Mapa = { entrar, segue, espera: () => !!pend, fala: t => { const v = aberto && vtt(); if (v && v.avisa) v.avisa(t); },  abrir, fecha, volta, cartaoMesa, codDe, valeCod: cod, aberto: () => aberto, temModo: () => NATIVO, modo() { sessao(); location.href = 'vtt/index.html'; } };
})();
