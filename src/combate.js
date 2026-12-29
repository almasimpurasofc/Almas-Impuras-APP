/* Combate (iniciativa) do app. 0.22.0: a iniciativa daqui é a mesma do mapa.
   De onde vem, nesta ordem:
   1. mapa: a extensão do Owlbear, conectada à mesma conta, publica a iniciativa da cena (users/{uid}/fichaWall/combate, ver Conta.combate).
      Daqui só saem pedidos (valor digitado, entrar, tirar, próximo…); quem mexe na cena é a extensão, com as permissões de lá.
   2. mesa: o mestre mostra o combate (iniOn) e ele chega no estado da mesa; o jogador digita o seu total e o app do mestre leva ao mapa.
   3. local: sem mapa e sem mesa, a lista deste aparelho (B.mestre.ini no Mestre, S.ss.ini na ficha), como antes.
   Nada é rolado (pedido do dono, 0.21.0.2): cada um digita o total; v '' = ainda sem valor. on = o combate já andou
   (até lá, a vez fica com o maior valor). store local = {lista:[{id,n,v,ref,txt}], rod, vez, on}. */
(function () {
  'use strict';
  const num = v => { const n = parseFloat(String(v ?? '').replace('−', '-').replace(',', '.')); return isNaN(n) ? 0 : n; };
  const valIni = it => it.v === '' || it.v == null ? -1e9 : Number(it.v) || 0;
  function ordena(st, manter) { const andou = st.on || st.rod > 1 || st.vez > 0, atual = andou ? manter || st.lista[st.vez] : null; st.lista.sort((a, b) => valIni(b) - valIni(a) || a.n.localeCompare(b.n, 'pt')); const i = atual ? st.lista.indexOf(atual) : 0; st.vez = i >= 0 ? i : 0; }
  const Iniciativa = {
    entra(st, it, mod) { const o = (st.lista || []).find(y => y.ref === it.ref); if (!o) Iniciativa.adiciona(st, { ...it, v: '', txt: 'bônus ' + fm(mod) }); },
    adiciona(st, it) { st.lista = st.lista || []; const o = st.lista.find(y => y.ref && y.ref === it.ref); if (o) Object.assign(o, it); else st.lista.push(Object.assign({ id: Math.random().toString(36).slice(2, 9) }, it)); ordena(st); }
  };
  window.Iniciativa = Iniciativa;

  /* ---------- fonte 1: o mapa ---------- */
  const VIVO = 6 * 60000;
  let mapaSt = null, esperando = 0, antesResp = ''; const pedidos = new Set();
  const mapa = () => mapaSt && !mapaSt.saiu && Date.now() - mapaSt.visto < VIVO ? mapaSt : null;
  function recebeMapa(d) {
    let e; try { e = JSON.parse(d); } catch (x) { return; } if (!e || !Array.isArray(e.lista) || (mapaSt && e.at < mapaSt.at)) return;
    e.visto = mapaSt ? Date.now() : Math.min(Date.now(), e.at);   // o relógio do outro aparelho pode estar errado
    const antes = mapaSt && (mapaSt.lista[mapaSt.vez] || {}).id, agora = e.lista[e.vez]; mapaSt = e; if (!e.resp || pedidos.delete(e.resp.cid)) { esperando = 0; if (e.resp && !e.resp.ok && antesResp !== e.resp.cid) tt(e.resp.m || 'O mapa não aceitou.'); }
    antesResp = e.resp ? e.resp.cid : '';
    if (e.papel !== 'GM' && agora && agora.meu && e.on && antes && antes !== agora.id && window.Amigos) Amigos.avisa('⚔️ É a sua vez no mapa!', '', 'vez');
    redesenha();
  }
  if (window.Conta && Conta.combate) Conta.combate.ouve(recebeMapa);
  function pede(op, x) {
    esperando = Date.now();
    const cid = Math.random().toString(36).slice(2, 10); pedidos.add(cid);
    Conta.combate.manda({ op, ...x, cid, rid: mapaSt.rid || '' }).then(() => { const t = esperando; setTimeout(() => { if (t && esperando === t) { esperando = 0; tt('O mapa não respondeu. Confira se ele está aberto e conectado à sua conta.'); redesenha(); } }, 9000); })
      .catch(() => { esperando = 0; tt('Sem conexão: não deu para mudar a iniciativa do mapa.'); redesenha(); });
    redesenha();
  }

  /* ---------- fonte 2: a mesa do mestre ---------- */
  const mesa = () => Object.values(B.mesasJ || {}).filter(j => j.estado === 'jogador' && j.e && j.e.ini && j.e.ini.lista && j.e.ini.lista.length).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
  const eu = () => (B.social || {}).cod || '';

  /* o que o mestre mostra à mesa (mesa.js › publico): sem os escondidos do mapa e sem a vida de quem não a mostra */
  function refDe(fid) { if (!fid) return ''; if (B.fichas[fid]) return fid; for (const [cod, fs] of Object.entries((B.social || {}).fichas || {})) if (fs && fs[fid]) return 'j:' + cod + ':' + fid; return ''; }
  function publica() {
    const m = mapa();
    if (m && m.papel === 'GM') { const l = m.lista.filter(e => !e.oc), a = m.lista[m.vez]; return { lista: l.map(e => ({ n: e.n, v: e.v ?? '', ref: refDe(e.fid), ...(e.pub ? { fr: e.fr } : {}) })), rod: m.rod, vez: a ? l.indexOf(a) : 0, mapa: 1 }; }
    const i = B.mestre && B.mestre.ini; return i ? { lista: (i.lista || []).map(it => ({ n: it.n, v: it.v, ref: it.ref || '' })), rod: i.rod || 1, vez: i.vez || 0 } : null;
  }
  /* o jogador digitou o total dele na mesa (chega ao app do mestre) */
  function daMesa(cod, fid, nome, v, b) {
    const m = mapa(), val = v === '' || v == null ? '' : num(v);
    if (m && m.papel === 'GM') { const e = m.lista.find(x => x.fid === fid); if (e) pede('valor', { id: e.id, v: val }); else pede('entra', { fid, n: nome, v: val, b: num(b) }); return; }
    const M = B.mestre = B.mestre || { ini: { lista: [], rod: 1, vez: 0 } }; Iniciativa.adiciona(M.ini, { n: nome, ref: 'j:' + cod + ':' + fid, v: val, txt: 'bônus ' + fm(num(b)) }); gravar(); redesenha();
  }

  /* ---------- a mesma tela para as três ---------- */
  const fichaRef = ref => { if (!ref) return null; if (ref === 'eu') return S; if (B.fichas[ref]) return B.fichas[ref]; if (String(ref).startsWith('j:')) { const [, cod, fid] = ref.split(':'), v = (((B.social || {}).fichas || {})[cod] || {})[fid]; if (cod === eu()) return B.fichas[fid] || null; return v && v.f && !v.off ? v.f : null; } return null; };
  const vida = x => { if (!x || !x.f) return {}; const pv = num(x.f.pv), pvm = num(x.f.pvm); return pvm > 0 ? { pv, pvm, fr: Math.max(0, Math.min(1, pv / pvm)) } : {}; };
  function visao(o) {
    const m = mapa();
    if (m) return { de: 'mapa', sala: m.sala, rod: m.rod, vez: m.vez, gm: m.papel === 'GM', minha: !!(m.lista[m.vez] || {}).meu,
      lista: m.lista.map(e => ({ ...e, v: e.v ?? '', foto: (fichaRef(refDe(e.fid)) || {}).foto || e.img || '', video: !(fichaRef(refDe(e.fid)) || {}).foto && e.vid, ed: m.papel === 'GM' || e.meu })) };
    const J = !o.mestre && mesa();
    if (J) { const i = J.e.ini, meu = r => String(r || '').startsWith('j:' + eu() + ':'); return { de: 'mesa', J, sala: J.nome, rod: i.rod, vez: i.vez, gm: false, lista: i.lista.map((e, k) => ({ id: 'm' + k, n: e.n, v: e.v ?? '', ref: e.ref, foto: (fichaRef(e.ref) || {}).foto || '', ...(meu(e.ref) ? vida(fichaRef(e.ref)) : { fr: e.fr }), meu: meu(e.ref), ed: meu(e.ref) })) }; }
    const st = o.st; st.lista = st.lista || []; st.rod = st.rod || 1; st.vez = st.vez || 0; ordena(st);
    return { de: 'local', rod: st.rod, vez: st.vez, gm: true, lista: st.lista.map(e => { const x = fichaRef(e.ref); return { id: e.id, n: e.n, v: e.v, txt: e.txt, ref: e.ref, foto: (x && x.foto) || '', ...vida(x), ed: true, meu: e.ref === 'eu' }; }) };
  }
  const barra = (e, num_) => e.fr == null ? '' : `<span class="cb-b${e.fr <= .34 ? ' ruim' : ''}"><i style="width:${Math.round(e.fr * 100)}%"></i></span>${num_ && e.pvm ? `<b class="cb-pv">${e.pv} / ${e.pvm}</b>` : ''}`;
  const retrato = (e, c) => e.foto ? (e.video ? `<video class="${c}" src="${esc(e.foto)}" muted autoplay loop playsinline></video>` : `<img class="${c}" src="${esc(e.foto)}" alt="" referrerpolicy="no-referrer">`) : `<span class="${c} sem">${esc((e.n || '?')[0])}</span>`;
  function html(v, o) {
    const L = v.lista, a = L[v.vez], X = Retrato.ic, pede_ = esperando ? ' <i class="cb-env">enviando…</i>' : '';
    const de = v.de === 'mapa' ? `<span class="cb-de mapa">${X('mapa')}Mapa${v.sala ? ' · ' + esc(v.sala) : ''}</span>` : v.de === 'mesa' ? `<span class="cb-de">${esc(v.sala)}</span>` : '';
    const passa = L.length && (v.gm || (v.de === 'mapa' && v.minha));
    const meu = S && !VER && !S.npc && !o.mestre && v.de !== 'local' ? !L.some(e => e.meu && (e.fid ? e.fid === S.id : String(e.ref || '').endsWith(':' + S.id))) : o.eu && !L.some(e => e.ref === 'eu');
    return `${a ? `<div class="cb-h">${a.foto ? retrato(a, 'cb-fundo') : ''}${retrato(a, 'cb-frente')}<div class="cb-topo"><b>Rodada ${v.rod}</b>${de}</div><div class="cb-vez"><small>${a.meu && !v.gm ? 'É a sua vez' : 'Agora é a vez de'}</small><h3>${esc(a.n)}</h3><div class="cb-l">${barra(a, true)}</div></div></div>`
      : `<div class="cb-vazio">${de}<p>${L.length ? 'Rodada ' + v.rod + ': é a vez de alguém que ainda não apareceu.' : v.de === 'mapa' ? 'Ninguém na iniciativa do mapa ainda.' : 'Ninguém no combate ainda.'}${o.mestre ? ' Adicione alguém abaixo ou toque em “Inic.” no cartão.' : ''}</p></div>`}
      <ol class="cb-lista">${L.map((e, i) => `<li class="${i === v.vez ? 'vez' : ''}${e.oc ? ' oc' : ''}${e.meu ? ' meu' : ''}" data-ii="${esc(e.id)}">${retrato(e, 'cb-av')}<span class="cb-n"><b>${esc(e.n)}</b>${e.fr != null ? barra(e) : e.txt ? `<small>${esc(e.txt)}</small>` : ''}</span>${e.pvm ? `<small class="cb-pv">${e.pv}/${e.pvm}</small>` : ''}
        ${e.ed ? `<input type="number" inputmode="numeric" value="${esc(e.v)}" placeholder="—" data-iv title="${esc(e.txt || 'Digite o total que você rolou')}" aria-label="Iniciativa de ${esc(e.n)}">` : `<em>${e.v === '' ? '—' : esc(e.v)}</em>`}${e.ed && v.de !== 'mesa' ? `<button type="button" data-ia="tira" aria-label="Tirar ${esc(e.n)}">×</button>` : ''}</li>`).join('')}</ol>
      ${passa ? `<button type="button" class="btn main cb-prox" data-ia="prox">${v.gm ? 'Próximo turno' : 'Terminar a minha vez'}${pede_} ${'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'}</button>` : pede_}
      ${meu ? `<button type="button" class="btn${L.length ? ' o' : ' main'} cb-eu" data-ia="eu">Entrar com ${esc(o.eu ? o.eu.n : nomeDe(S))}</button>` : ''}
      ${v.gm ? `<div class="ini-add"><input data-in placeholder="Adicionar: inimigo, aliado…" aria-label="Nome"><input data-iv2 type="number" inputmode="numeric" placeholder="Inic." aria-label="Iniciativa"><button type="button" class="btn o" data-ia="add">Adicionar</button></div>
      <div class="ini-acoes">${o.mestre ? '<button type="button" class="btn o" data-ia="npcs">Todos os NPCs</button>' : ''}${L.length ? '<button type="button" class="btn o" data-ia="volta">Voltar a vez</button><button type="button" class="btn o" data-ia="fim">Encerrar</button>' : ''}</div>` : ''}
      <p class="nt">${v.de === 'mapa' ? 'É a iniciativa do mapa: o que mudar aqui muda lá, e o que mudar lá aparece aqui.' : v.de === 'mesa' ? 'O mestre conduz o combate. Role o seu dado e digite o total no seu nome.' : 'Nada é sorteado: cada um rola o seu dado e o total é digitado. Com a sua conta conectada, a iniciativa do mapa aparece aqui.'}</p>`;
  }
  /* o = {st: lista local, grava, mestre, eu:{n,mod}, aoRodada, npcs()} */
  const telas = new Set();
  function render(el, o) {
    if (!el) return; for (const t of telas) if (!t.el.isConnected || t.el === el) telas.delete(t);
    const t = { el, o, h: '' }; telas.add(t); el.classList.add('cb'); desenha(t, true);
    el.onchange = e => {
      const li = e.target.closest('[data-ii]'); if (!li || !e.target.matches('[data-iv]')) return;
      const v = visao(o), it = v.lista.find(x => String(x.id) === li.dataset.ii), val = e.target.value.trim() === '' ? '' : Math.round(num(e.target.value)); if (!it) return; if (document.activeElement === e.target) e.target.blur();   // confirmou pelo teclado
      if (v.de === 'mapa') pede('valor', { id: it.id, v: val });
      else if (v.de === 'mesa') mandaMesa(v.J, String(it.ref).split(':')[2], it.n, val);
      else { const st = o.st, y = st.lista.find(q => q.id === it.id), atual = st.lista[st.vez]; if (y) { y.v = val; ordena(st, atual); } o.grava(); }
      depoisToque(() => comFoco(el, () => redesenha(true)));   // tocar no valor do próximo, ou em Próximo turno, com este ainda aberto
    };
    el.onclick = e => {
      const b = e.target.closest('[data-ia]'); if (!b) return; const a = b.dataset.ia, li = b.closest('[data-ii]'), id = li && li.dataset.ii, v = visao(o), st = o.st;
      const novo = () => { const n = el.querySelector('[data-in]').value.trim(), v2 = el.querySelector('[data-iv2]').value.trim(); if (!n) { tt('Escreva o nome.'); return null; } return { n, v: v2 === '' ? '' : num(v2) }; };
      if (a === 'fim' && !confirm('Encerrar o combate? A lista fica vazia' + (v.de === 'mapa' ? ' também no mapa.' : '.'))) return;
      if (v.de === 'mapa') {
        if (a === 'add') { const x = novo(); if (x) { pede('entra', x); el.querySelector('[data-in]').value = el.querySelector('[data-iv2]').value = ''; } }
        else if (a === 'eu') { const x = S; pede('entra', { fid: x.id, n: nomeDe(x), v: '', b: bonus(x) }); }
        else if (a === 'npcs') o.npcs().forEach(x => pede('entra', { fid: x.id, n: nomeDe(x), v: '', b: bonus(x) }));
        else pede(a, id ? { id } : {});
        return;
      }
      if (v.de === 'mesa') { if (a === 'eu') { mandaMesa(v.J, S.id, nomeDe(S), ''); tt('Pedido enviado ao mestre. Role o seu dado e digite o total.'); } return; }
      const L = st.lista;
      if (a === 'tira') { const i = L.findIndex(y => y.id === id); if (i >= 0) { L.splice(i, 1); if (st.vez > i || st.vez >= L.length) st.vez = Math.max(0, st.vez - (st.vez > i ? 1 : 0)) % Math.max(1, L.length); } }
      if (a === 'add') { const x = novo(); if (!x) return; Iniciativa.adiciona(st, { ...x, txt: '' }); el.querySelector('[data-in]').value = el.querySelector('[data-iv2]').value = ''; }
      if (a === 'eu' && o.eu) { Iniciativa.entra(st, { n: o.eu.n, ref: 'eu' }, o.eu.mod); tt(`Você entrou no combate (bônus ${fm(o.eu.mod)}). Digite o total rolado.`); }
      if (a === 'npcs') o.npcs().forEach(x => Iniciativa.entra(st, { n: nomeDe(x), ref: x.id }, bonus(x)));
      if (a === 'prox' && L.length) { st.on = true; st.vez++; if (st.vez >= L.length) { st.vez = 0; st.rod++; if (o.aoRodada) o.aoRodada(); tt('Rodada ' + st.rod + '.'); } }
      if (a === 'volta' && L.length) { st.vez--; if (st.vez < 0) { st.vez = L.length - 1; st.rod = Math.max(1, st.rod - 1); } }
      if (a === 'fim') { st.lista = []; st.rod = 1; st.vez = 0; delete st.on; }
      o.grava(); redesenha(true);
    };
  }
  const bonus = x => num(Mestre.calc(x).ini);
  function mandaMesa(J, fid, n, v) { const x = B.fichas[fid]; Amigos.envia(J.mestre, { t: 'mesa', op: 'ini', mid: J.id, fid, pn: n, v, b: x ? bonus(x) : 0 }).catch(() => tt('Não deu para enviar ao mestre agora.')); }
  function desenha(t, forca) {
    const f = document.activeElement; if (!forca && f && t.el.contains(f) && f.tagName === 'INPUT') { f.addEventListener('blur', () => setTimeout(() => desenha(t), 60), { once: true }); return; }
    const h = html(visao(t.o), t.o); if (h === t.h && t.el.firstChild) return; t.h = h; t.el.innerHTML = h;
  }
  function redesenha(forca) { for (const t of [...telas]) if (t.el.isConnected) desenha(t, forca); else telas.delete(t); if (window.Mesa && Mesa.mostrouIni) Mesa.mostrouIni(); }
  setInterval(() => { if (telas.size && !document.hidden) redesenha(); }, 5000);   // o mapa saiu do ar ou chegou estado novo da mesa

  /* tela cheia, aberta pela ficha de jogo */
  const box = document.createElement('div'); box.id = 'combx'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Combate');
  box.innerHTML = '<div class="cx-in"><div class="cx-t"><h2>Combate</h2><button type="button" class="cbtn" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div id="cxcorpo"></div></div>';
  document.body.appendChild(box); box.querySelector('.cbtn').onclick = () => fechar();
  const local = () => { const o = S.ss || (S.ss = {}); return o.ini || (o.ini = { lista: [], rod: 1, vez: 0 }); };
  function abrir() { if (VER) return; box.hidden = false; document.documentElement.classList.add('em-sessao'); render(box.querySelector('#cxcorpo'), { st: local(), grava: () => save(), eu: { n: nomeDe(S), mod: bonus(S) }, aoRodada: () => Sessao.passaRodada() }); }
  function fechar() { if (box.hidden) return false; box.hidden = true; document.documentElement.classList.remove('em-sessao'); if (window.Retrato) Retrato.desenha(); return true; }

  /* cartão de NPC ou jogador: entra no combate que está valendo */
  function entraFicha(x, ref, st) {
    const fid = String(ref).startsWith('j:') ? ref.split(':')[2] : ref;
    if (mapa()) { pede('entra', { fid, n: nomeDe(x), v: '', b: bonus(x) }); return 'mapa'; }
    Iniciativa.entra(st, { n: nomeDe(x), ref }, bonus(x)); return 'local';
  }
  window.Combate = { render, abrir, fechar, mapa, publica, daMesa, entraFicha, recebeMapa, redesenha };
})();
