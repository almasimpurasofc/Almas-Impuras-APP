/* Mapa do Owlbear (0.22.0). O site do Owlbear não deixa ser mostrado dentro de outra página, então:
   - Android: segundo navegador dentro do app (MapaPlugin.java, Capacitor.Plugins.MapaOwlbear), que continua ligado quando se volta à ficha;
   - Windows: segunda janela do aplicativo (almasApp.mapa, app/windows/main.js);
   - site: aba nova.
   Convites: o link da sala fica na mesa (m.mapa, vai em `estado` aos jogadores, que recebem o aviso) ou é compartilhado.
   Só no aparelho: localStorage['ficha:mapas'] = [{u,n,t}] (últimas salas). */
(function () {
  'use strict';
  const P = () => window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.MapaOwlbear;
  const PC = () => window.almasApp && almasApp.mapa;
  let est = { ligado: false, visivel: false, url: '' };
  /* aceita só endereço de sala do Owlbear (também no meio de um texto colado) */
  function link(t) {
    const m = String(t || '').match(/(?:https?:\/\/)?(?:www\.)?owlbear\.(?:rodeo|app)\/[^\s<>"']+/i); if (!m) return '';
    try { const u = new URL(m[0].replace(/^(https?:\/\/)?/i, 'https://')); return /^(www\.)?owlbear\.(rodeo|app)$/i.test(u.hostname) && u.pathname.length > 1 && !/^\/(profile|login|signin|extensions|docs)?\/?$/.test(u.pathname) ? u.href.slice(0, 300) : ''; } catch (e) { return ''; }
  }
  const nomeSala = u => { try { const p = new URL(u).pathname.split('/').filter(Boolean); return decodeURIComponent(p[p.length - 1] || 'Sala').replace(/[-_]+/g, ' ').slice(0, 60); } catch (e) { return 'Sala'; } };
  const chave = u => { try { const p = new URL(u).pathname.split('/').filter(Boolean); return p[0] === 'room' ? p[1] : p.join('/'); } catch (e) { return u; } };
  const ultimas = () => { try { return (JSON.parse(localStorage.getItem('ficha:mapas')) || []).filter(x => link(x.u)); } catch (e) { return []; } };
  function lembra(u, n) { const l = link(u); if (!l) return; const a = ultimas(), velho = a.find(x => chave(x.u) === chave(l)); try { localStorage.setItem('ficha:mapas', JSON.stringify([{ u: l, n: n || (velho && velho.n) || nomeSala(l), t: Date.now() }, ...a.filter(x => x !== velho)].slice(0, 6))); } catch (e) { /* sem espaço */ } }
  function recebe(e) { est = e || est; if (est.url && /\/room\//.test(est.url)) lembra(est.url); document.body.classList.toggle('com-mapa', !!est.ligado); pausa(); }
  if (P()) { P().addListener('mudou', recebe); P().estado().then(e => { if (e.ultima) lembra(e.ultima); recebe(e); }).catch(() => {}); } else if (PC()) almasApp.aoMapa(recebe);

  /* Windows: com o mapa em uso, a janela da ficha (sem foco) para as animações do tema e deixa a placa de vídeo para ele */
  const pausa = () => document.documentElement.classList.toggle('mapa-frente', !!(PC() && est.visivel && !document.hasFocus()));
  addEventListener('blur', pausa); addEventListener('focus', pausa);

  /* ---------- entrar ---------- */
  function entra(u, n) {
    if (u) lembra(u, n);
    if (P()) P().abrir({ url: u || '' }).catch(e => tt((e && e.message) || 'Não deu para abrir o mapa.'));
    else if (PC()) almasApp.mapa(u || '');
    else window.open(u || 'https://www.owlbear.rodeo/', '_blank', 'noopener');
  }
  /* salas que valem agora: as das mesas e as últimas abertas */
  function salas() {
    const r = [], poe = (u, n, s, m) => { u = link(u); if (u && !r.some(x => chave(x.u) === chave(u))) r.push({ u, n, s, m }); };
    Object.values(B.mesasJ || {}).filter(j => j.estado === 'jogador').forEach(j => poe((j.e || {}).mapa, j.nome, 'mesa de ' + (j.mnome || 'mestre')));
    Object.values(B.mesas || {}).forEach(m => poe(m.mapa, m.nome, 'você é o mestre', m.id));
    ultimas().forEach(x => poe(x.u, x.n, 'aberta neste aparelho')); return r;
  }
  function abrir() {
    if (est.ligado && (P() || PC())) { entra(''); return; }   // já está carregado: só volta para ele
    janela();
  }
  function janela() {
    const L = salas(), ms = Object.values(B.mesas || {});
    modal(`<h2 class="titulo">Mapa do Owlbear</h2>
      ${L.map((x, i) => `<div class="mp-l"><button type="button" class="rt-l" data-mpe="${i}"><i class="rt-ic">${Retrato.ic('mapa')}</i><span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span></button><button type="button" class="mp-c" data-mpc="${i}" aria-label="Convidar para ${esc(x.n)}">Convidar</button></div>`).join('') || '<p class="nt c">Cole o convite que o mestre mandou, ou abra o Owlbear para criar a sua sala.</p>'}
      <label for="mpu">Convite ou link da sala</label><div class="mp-n"><input id="mpu" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="owlbear.rodeo/room/…"><button class="btn main" id="mpok">Entrar</button></div>
      <button class="btn o lg" id="mpsite">Abrir o Owlbear (criar ou ver salas)</button>
      <p class="nt">${P() ? 'O mapa abre aqui dentro e continua ligado quando você volta à ficha. Se o login do Google não funcionar aqui, entre com e-mail ou use ↗ para abrir no navegador. Se o mapa travar, toque em Leve na barra dele: fica menos nítido e mais fluido. Quem só joga pode entrar sem conta.' : PC() ? 'O mapa abre em uma janela do aplicativo. Se o login do Google não funcionar nela, entre com e-mail. Quem só joga pode entrar sem conta.' : 'No site, o mapa abre em outra aba. No aplicativo de Android ou Windows ele abre dentro do app. Quem só joga pode entrar sem conta.'}</p>
      <button class="btn o lg" data-fecha>Fechar</button>`);
    const cx = document.getElementById('modal'), campo = document.getElementById('mpu');
    const vai = () => { const u = link(campo.value); if (!u) { tt('Cole o link de uma sala do Owlbear.'); campo.focus(); return; } fecharModal(); entra(u); };
    document.getElementById('mpok').onclick = vai; campo.onkeydown = e => { if (e.key === 'Enter') vai(); };
    document.getElementById('mpsite').onclick = () => { fecharModal(); entra(''); };
    cx.querySelectorAll('[data-mpe]').forEach(b => b.onclick = () => { const x = L[+b.dataset.mpe]; fecharModal(); entra(x.u, x.n); });
    cx.querySelectorAll('[data-mpc]').forEach(b => b.onclick = () => convida(L[+b.dataset.mpc], ms));
  }

  /* ---------- modo mapa (0.25.0, só no Android): a página da ficha é descarregada e fica só o mapa, com as ferramentas de ModoMapa.java.
     A escolha da sala é na própria abertura (abertura.js); sair do modo abre o aplicativo de novo. ---------- */
  const temModo = () => !!P();
  function telaModo(b, volta) {
    const L = salas();
    b.innerHTML = `${L.slice(0, 4).map((x, i) => `<button type="button" class="btn${i ? ' o' : ' main'}" data-mpo="${i}"><span class="ab-sala">${esc(x.n)}<small>${esc(x.s)}</small></span></button>`).join('')}
      <form class="mp-n"><input inputmode="url" autocapitalize="off" autocomplete="off" placeholder="Link ou convite da sala" aria-label="Link ou convite da sala"><button class="btn">Entrar</button></form>
      <button type="button" class="btn o" data-mpo="site">Abrir o Owlbear</button><button type="button" class="linkbtn" data-mpo="volta">Voltar</button>
      <small class="ab-msg" role="status"></small><small>Só o mapa, em tela cheia, sem a ficha gastando o tablet. As ferramentas ficam no botão redondo.</small>`;
    const msg = t => { b.querySelector('.ab-msg').textContent = t; };
    const vai = (u, n) => { if (u) lembra(u, n); P().modo({ url: u || '', salas: L.map(x => ({ u: x.u, n: x.n })) }).catch(e => msg(/not implemented/i.test((e && e.message) || '') ? 'Atualize o aplicativo para usar o modo mapa.' : (e && e.message) || 'Não deu para abrir o mapa.')); };
    b.querySelector('form').onsubmit = ev => { ev.preventDefault(); const u = link(b.querySelector('input').value); if (u) vai(u); else msg('Cole o link de uma sala do Owlbear.'); };
    b.onclick = ev => { const x = ev.target.closest('[data-mpo]'); if (!x) return; const v = x.dataset.mpo; if (v === 'volta') volta(); else if (v === 'site') vai(''); else vai(L[+v].u, L[+v].n); };
  }

  /* ---------- convidar ---------- */
  function convida(x, ms) {
    modal(`<h2 class="titulo">Convidar para o mapa</h2><p class="nt c">${esc(x.n)}</p>
      ${ms.map(m => `<button class="btn lg" data-mpm="${esc(m.id)}">Avisar os jogadores da mesa ${esc(m.nome)}</button>`).join('')}
      <button class="btn main lg" id="mpsh">Compartilhar o link</button><button class="btn o lg" id="mpcp">Copiar o link</button><button class="btn o lg" data-fecha>Fechar</button>`);
    document.querySelectorAll('#modal [data-mpm]').forEach(b => b.onclick = () => { poeMesa(b.dataset.mpm, x.u, true); fecharModal(); });
    document.getElementById('mpsh').onclick = () => compartilha(x);
    document.getElementById('mpcp').onclick = () => copiar(x.u).then(() => tt('Link do mapa copiado.')).catch(() => tt('Não deu para copiar.'));
  }
  async function compartilha(x) {
    const text = `Entre no mapa de Almas Impuras${x.n ? ' (' + x.n + ')' : ''}: ${x.u}`, S_ = P() && Capacitor.Plugins.Share;
    try { if (S_) await S_.share({ title: 'Mapa', text, dialogTitle: 'Convidar para o mapa' }); else if (navigator.share) await navigator.share({ title: 'Mapa', text }); else { await copiar(x.u); tt('Link do mapa copiado: cole na conversa.'); } } catch (e) { /* desistiu */ }
  }
  function poeMesa(mid, u, avisa) {
    const m = (B.mesas || {})[mid], l = link(u); if (!m) return; if (u && !l) { tt('Esse link não é de uma sala do Owlbear.'); return; }
    const igual = m.mapa === l; m.mapa = l; if (l) lembra(l, m.nome); Mesa.difunde(mid);
    if (l && igual && avisa) { const js = Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador'); js.forEach(([c]) => Amigos.envia(c, { t: 'mesa', op: 'mapa', mid }).catch(() => {})); }
    tt(l ? 'Convite enviado: os jogadores da mesa recebem o botão “Entrar no mapa”.' : 'Mapa tirado da mesa.'); Mesa.render();
  }
  /* cartão dentro da mesa (mesa.js) */
  function cartaoMesa(m, mestre) {
    const u = link(mestre ? m.mapa : (m.e || {}).mapa);
    if (!mestre) return u ? `<div class="card mz-sec"><h3>Mapa</h3><button class="btn main lg" data-mp="entra" data-u="${esc(u)}" data-n="${esc(m.nome)}">Entrar no mapa</button></div>` : '';
    const at = est.url && link(est.url);
    return `<div class="card mz-sec"><h3>Mapa do Owlbear</h3><p class="nt">${u ? 'Os jogadores da mesa veem o botão “Entrar no mapa”.' : 'Cole o link da sala: os jogadores recebem o convite e entram por aqui.'}</p>
      <div class="mp-n"><input id="mpm" value="${esc(u)}" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="owlbear.rodeo/room/…" aria-label="Link da sala do Owlbear"><button class="btn${u ? ' o' : ' main'}" data-mp="salva" data-id="${esc(m.id)}">${u ? 'Trocar' : 'Convidar'}</button></div>
      ${u ? `<div class="g g3" style="margin-top:8px"><button class="btn main" data-mp="entra" data-u="${esc(u)}" data-n="${esc(m.nome)}">Entrar</button><button class="btn o" data-mp="avisa" data-id="${esc(m.id)}">Avisar de novo</button><button class="btn o" data-mp="link" data-u="${esc(u)}" data-n="${esc(m.nome)}">Compartilhar</button></div>` : at ? `<button class="btn o lg" data-mp="usa" data-id="${esc(m.id)}">Usar a sala aberta agora</button>` : ''}</div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mp]'); if (!b) return; const a = b.dataset.mp, i = b.dataset.id;
    if (a === 'entra') entra(b.dataset.u, b.dataset.n);
    if (a === 'link') compartilha({ u: b.dataset.u, n: b.dataset.n });
    if (a === 'salva') { const v = document.getElementById('mpm').value.trim(); document.activeElement.blur(); poeMesa(i, v); }
    if (a === 'avisa') poeMesa(i, B.mesas[i].mapa, true);
    if (a === 'usa') poeMesa(i, est.url);
  });
  window.Mapa = { abrir, janela, link, cartaoMesa, estado: () => est, temModo, telaModo };
})();
