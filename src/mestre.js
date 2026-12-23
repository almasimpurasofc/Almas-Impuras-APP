/* Mestre (0.2.19): aba com as fichas de NPC (e as dos jogadores amigos) em cartões de leitura rápida — foto, nome, PV e PM com
   ajuste rápido, CA, iniciativa, deslocamento, percepção passiva, atributos, salvaguardas e condições. "Ficha completa" abre a NPC
   como uma ficha comum (editável); a dos jogadores abre só para ler. NPCs são fichas com npc:true em B.fichas (vão para a nuvem
   como as outras e não aparecem em Personagens). Combate (iniciativa) do mestre em B.mestre.ini.
   Também aqui: Iniciativa (o componente de combate usado no Mestre e no modo sessão) e Magia.lancar (magia com um toque). */
(function () {
  'use strict';
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
  /* números de uma ficha qualquer: usa as mesmas contas da ficha aberta, trocando S por um instante */
  function calc(x) {
    const s0 = S, c0 = CSV; S = x;
    try {
      CSV = csum();
      const mods = AT.map(([k, n]) => [k, n, em(k), (x.f[k + '_t'] || x.f[k] || '10')]);
      const sal = SV.map(([n, a, p], i) => [n, bs(p, i + 1) + em(a) + nu(x.f[p + '_m']) + nu(x.f[p + '_o'])]);
      const ata = BB.map(([n, , p]) => [n, bbT(p)]);
      return { mods, sal, ata, pp: 10 + sk(ix('Percepção')), ini: x.f.ini || fm(em('des')) };
    } catch (e) { return { mods: [], sal: [], ata: [], pp: '', ini: x.f.ini || '' }; }
    finally { S = s0; CSV = c0; }
  }
  const npcs = () => Object.values(B.fichas).filter(x => x.npc).sort((a, b) => (a.ordem ?? a.criada) - (b.ordem ?? b.criada));
  const jogadores = () => {
    const so = B.social || {}, out = [];
    for (const [cod, fs] of Object.entries(so.fichas || {})) {
      const am = (so.amigos || {})[cod]; if (!am || am.estado !== 'amigo') continue;
      for (const [fid, v] of Object.entries(fs || {})) if (v && v.f && !v.off) { try { const f = arruma(JSON.parse(JSON.stringify(v.f))); f.id = 'j:' + cod + ':' + fid; out.push({ f, de: am.nome || cod, at: v.at, cod, fid, mesas: (v.mesas || []).filter(m => (B.mesas || {})[m]) }); } catch (e) { /* ficha estragada */ } }
    }
    return out;
  };
  let filtro = '', busca = '';
  const M = () => (B.mestre = B.mestre || { ini: { lista: [], rod: 1, vez: 0 } });
  function barra(atual, max, temp, cls) {
    const a = num(atual), m = Math.max(1, num(max) || a || 1), p = Math.max(0, Math.min(100, a / m * 100)), t = Math.min(100 - p, num(temp) / m * 100);
    return `<div class="me-barra ${cls}"><i style="width:${p}%"></i>${t > 0 ? `<b style="left:${p}%;width:${t}%"></b>` : ''}</div>`;
  }
  function cartao(x, jog) {
    const c = calc(x), f = x.f, det = [f.raca, classesDe(x), nivelDe(x) ? 'nível ' + nivelDe(x) : ''].filter(Boolean).join(' · ');
    const foto = x.foto ? `<img src="${x.foto}" alt="">` : `<span>${esc(nomeDe(x)[0] || '?')}</span>`;
    const conds = ((x.ss && x.ss.cond) || []).map(k => `<i>${esc(k.n)}${k.r ? ' ' + k.r : ''}</i>`).join('');
    const vital = (k, nome) => `<div class="me-vital me-${k}"><div class="me-vt"><span>${nome}</span><b>${esc(f[k] || '0')}<small>/${esc(f[k + 'm'] || '—')}</small></b>${num(f[k + 't']) ? `<em>+${num(f[k + 't'])}</em>` : ''}
        ${jog ? '' : `<button data-me="${k}-" aria-label="${nome} menos 1">−</button><button data-me="${k}+" aria-label="${nome} mais 1">+</button>`}</div>${barra(f[k], f[k + 'm'], f[k + 't'], k)}</div>`;
    return `<article class="me-card${jog ? ' jog' : ''}${S === x ? ' aberta' : ''}" data-id="${esc(x.id)}">
      <div class="me-cab"><div class="me-foto">${foto}</div><div class="me-nome"><b>${esc(nomeDe(x))}</b><small>${esc(jog ? 'Jogador: ' + jog : (det || 'NPC'))}</small>${window.Pastas ? Pastas.etiqueta(x) : ''}</div><button class="me-org" data-me="org" aria-label="Organizar: campanha e pasta" title="Campanha e pasta">▣</button></div>
      ${vital('pv', 'PV')}${vital('pm', 'PM')}
      <div class="me-num"><div><span>CA</span><b>${esc(f.ca || '—')}</b></div><button data-me="ini"><span>Inic.</span><b>${esc(c.ini || '+0')}</b></button><div><span>Desl.</span><b>${esc(f.desl || '—')}</b></div><div><span>Perc.</span><b>${esc(String(c.pp || '—'))}</b></div></div>
      <div class="me-atr">${c.mods.map(([k, n, m, v]) => `<div><span>${n.slice(0, 3)}</span><b>${fm(m)}</b><small>${esc(v)}</small></div>`).join('')}</div>
      <div class="me-sal">${c.sal.map(([n, v]) => `<span>${n.slice(0, 3)} <b>${fm(v)}</b></span>`).join('')}${c.ata.map(([n, v]) => `<span>${n === 'Corpo a corpo' ? 'C.a.c.' : n === 'Distância' ? 'Dist.' : 'Mág.'} <b>${fm(v)}</b></span>`).join('')}</div>
      ${conds ? `<div class="me-cond">${conds}</div>` : ''}
      <div class="me-pe">${jog ? `<button class="btn o" data-me="ver">Ver ficha</button><button class="btn o" data-me="addini">Iniciativa</button>`
        : `<button class="btn main" data-me="abrir">Ficha completa</button><button class="btn o" data-me="addini">Iniciativa</button><button class="btn o" data-me="dup">Duplicar</button><button class="btn o me-x" data-me="apaga">Excluir</button>`}</div>
    </article>`;
  }
  let confirmaApaga = '';
  /* ---------- diário da campanha: uma entrada por sessão (data, título, texto); vai para a nuvem e pode ser enviado aos amigos ---------- */
  let diarioAberto = false, confirmaDia = '';
  const DI = () => { const d = B.diario || (B.diario = { e: {}, x: {} }); d.e = d.e || {}; d.x = d.x || {}; return d; };
  const entradas = () => Object.values(DI().e).sort((a, b) => (b.data || '').localeCompare(a.data || '') || b.t - a.t);
  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dataBR = s => s ? s.split('-').reverse().join('/') : '';
  function diario() {
    const L = entradas();
    return `<p class="nt">Anote o que aconteceu em cada sessão. Fica na sua conta; "Enviar" manda a entrada para os amigos escolhidos (pelas mensagens).</p>
      <button class="btn main" data-di="nova" style="width:100%;margin-bottom:8px">＋ Nova sessão</button>
      <div class="di-lista">${L.map(e => `<article class="di" data-did="${e.id}"><div class="di-cab"><input type="date" data-dic="data" value="${esc(e.data || '')}" aria-label="Data"><input data-dic="titulo" value="${esc(e.titulo || '')}" placeholder="Título (ex.: Sessão 3 — A cripta)"></div>
        <textarea data-dic="txt" rows="5" placeholder="O que aconteceu, quem apareceu, tesouros, pistas, ganchos para a próxima…">${esc(e.txt || '')}</textarea>
        <div class="di-acoes"><button class="btn o" data-di="env">Enviar aos amigos</button><button class="btn o me-x" data-di="apaga">${confirmaDia === e.id ? 'Toque de novo' : 'Excluir'}</button></div></article>`).join('') || '<p class="nt">Nenhuma sessão anotada ainda.</p>'}</div>`;
  }
  const gravaDia = () => { gravar(); if (window.Conta) Conta.touch(); };
  function enviaDia(e) {
    const am = window.Amigos && Amigos.lista ? Amigos.lista() : [];
    if (!am.length) { tt('Adicione amigos na aba Amigos (com conta) para enviar o diário.'); return; }
    modal(`<h2 class="titulo">Enviar ao grupo</h2><p class="nt">${esc(e.titulo || 'Sessão')} · ${esc(dataBR(e.data))}</p>
      <div class="di-amigos">${am.map(a => `<label><input type="checkbox" value="${esc(a.cod)}" checked> ${esc(a.nome)}</label>`).join('')}</div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="diOk">Enviar</button></div>`);
    document.getElementById('diOk').onclick = async () => {
      const cods = [...document.querySelectorAll('.di-amigos input:checked')].map(i => i.value); if (!cods.length) { tt('Escolha alguém.'); return; }
      const txt = `📜 Diário da campanha — ${e.titulo || 'Sessão'} (${dataBR(e.data)})\n\n${e.txt || ''}`;
      fecharModal(); tt('Enviando…'); let ok = 0; for (const c of cods) if (await Amigos.mandaMsg(c, txt)) ok++;
      tt(ok === cods.length ? 'Diário enviado.' : 'Enviado para ' + ok + ' de ' + cods.length + ' (os outros ficam para reenviar na conversa).');
    };
  }
  document.addEventListener('input', e => {
    const el = e.target.closest('#meDia [data-dic]'); if (!el) return;
    const art = el.closest('[data-did]'), en = DI().e[art.dataset.did]; if (!en) return;
    en[el.dataset.dic] = el.value; en.at = Date.now(); clearTimeout(enviaDia.t); enviaDia.t = setTimeout(gravaDia, 600);
  });
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('me-dia')) diarioAberto = e.target.open; }, true);
  function render() {
    const box = document.getElementById('me'); if (!box) return;
    if (window.Mesa && Mesa.aberta()) { Mesa.render(); return; }
    const q = semAc(busca.trim()), passa = x => !q || semAc(nomeDe(x) + ' ' + (x.f.raca || '') + ' ' + classesDe(x)).includes(q);
    const PS = window.Pastas, camp = x => !PS || PS.passa(x, 'npc');
    const N = npcs().filter(x => passa(x) && camp(x)), J = jogadores().filter(o => passa(o.f) && camp(o.f));
    box.innerHTML = `<div class="me-topo"><button class="btn main" id="meNovo">＋ Novo NPC</button><button class="btn o" id="meAle">🎲 NPC aleatório</button><button class="btn o" id="meCopia">Copiar um personagem</button></div>
      <div class="me-filtro"><input type="search" id="meq" placeholder="Buscar NPC ou jogador…" value="${esc(busca)}"><div class="ch">${[['', 'Todos'], ['n', 'NPCs'], ['j', 'Jogadores']].map(([k, n]) => `<button data-mf="${k}" class="${filtro === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <details class="card me-mesas" open><summary><h2>Mesas</h2></summary><div id="meMesa">${window.Mesa ? Mesa.lista() : ''}</div></details>
      <details class="card me-comb" ${M().ini.lista.length ? 'open' : ''}><summary><h2>Combate</h2></summary><div id="meIni"></div></details>
      <details class="card me-dia" ${diarioAberto ? 'open' : ''}><summary><h2>Diário da campanha</h2></summary><div id="meDia">${diario()}</div></details>
      ${PS ? PS.barra('npc') : ''}
      ${filtro !== 'j' ? `<h3 class="me-h">NPCs <small>${N.length}</small></h3><div class="me-grade">${(PS ? PS.agrupa(N, x => cartao(x), 'npc') : N.map(x => cartao(x)).join('')) || (PS && npcs().length ? '<p class="nt">Nenhum NPC nesta campanha.</p>' : '') || '<p class="nt">Nenhum NPC ainda. Crie um com "＋ Novo NPC": só o essencial (PV, PM, CA, atributos), e abra a ficha completa quando precisar.</p>'}</div>` : ''}
      ${filtro !== 'n' ? `<h3 class="me-h">Jogadores <small>${J.length}</small></h3><div class="me-grade">${J.map(o => cartao(o.f, o.de)).join('') || '<p class="nt">As fichas que seus amigos marcarem como visíveis aparecem aqui, atualizadas enquanto eles jogam.</p>'}</div>` : ''}`;
    Iniciativa.render(document.getElementById('meIni'), M().ini, { grava: () => gravar(), mestre: true });
    const qi = document.getElementById('meq'); qi.oninput = () => { busca = qi.value; const p = qi.selectionStart; render(); const n = document.getElementById('meq'); n.focus(); n.setSelectionRange(p, p); };
    assinatura = assina();
  }
  const fichaDe = id => B.fichas[id] || (jogadores().find(o => o.f.id === id) || {});
  function muda(x, k, d) {
    const f = x.f, max = num(f[k + 'm']) || Infinity;
    if (d < 0 && num(f[k + 't']) > 0) f[k + 't'] = String(num(f[k + 't']) - 1);
    else f[k] = String(Math.max(0, Math.min(max, num(f[k]) + d)));
    x.atualizado = Date.now(); gravar(); if (window.Conta) Conta.touch();
    if (S === x) { const el = document.querySelector(`#fh [data-f="${k}"]`); if (el) el.value = f[k]; const t = document.querySelector(`#fh [data-f="${k}t"]`); if (t) t.value = f[k + 't'] || ''; }
  }
  function novoNpc() {
    modal(`<h2 class="titulo">Novo NPC</h2><p class="nt">Só o essencial; o resto você completa na ficha completa, se quiser.</p>
      <div class="g"><input id="mnN" placeholder="Nome (ex.: Bandido, Lobo Sombrio)"><div class="g g2"><input id="mnR" placeholder="Raça / tipo (opcional)"><input id="mnC" type="number" inputmode="numeric" placeholder="CA"></div>
      <div class="g g2"><input id="mnV" type="number" inputmode="numeric" placeholder="PV"><input id="mnM" type="number" inputmode="numeric" placeholder="PM (opcional)"></div>
      <div class="g g2"><select id="mnMet">${Object.entries(Atrib.MET).map(([k, n]) => `<option value="${k}">${n}${k === 'compra' ? ' (27 pontos, padrão)' : ''}</option>`).join('')}</select><button class="btn o" id="mnDist">⚖ Distribuir atributos</button></div>
      <p class="nt" id="mnMa" style="margin:0">Compra de 27 pontos (padrão do livro). Conjunto padrão e geração aleatória só com a permissão do mestre.</p>
      <div class="g g3 me-atrin">${AT.map(([k, n]) => `<label>${n.slice(0, 3)}<input data-mn="${k}" type="number" inputmode="numeric" placeholder="10"></label>`).join('')}</div>
      <div class="g g2"><input id="mnI" placeholder="Iniciativa (ex.: +2)"><input id="mnD" placeholder="Deslocamento (ex.: 9 m)"></div>
      <div class="g g2"><input id="mnQ" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Quantidade"><span class="nt" style="align-self:center">quantos (cria "Nome 1", "Nome 2"…)</span></div></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="mnOk">Criar</button></div>`);
    document.getElementById('mnDist').onclick = () => {
      const m = document.getElementById('mnMet').value, r = document.getElementById('mnR').value.trim(), ra = SYS.r.e.find(e => semAc(e.n.toLowerCase()) === semAc(r.toLowerCase())), ro = m === 'aleatorio' ? Atrib.rolaSeis() : null;
      const b = Atrib.melhor(m, [], ra ? ra.n : '', ro && ro.r), fin = Atrib.comRaca(b.b, Atrib.bonusRaca(ra ? ra.n : ''), b.esc);
      document.querySelectorAll('[data-mn]').forEach(e => e.value = fin[e.dataset.mn]);
      document.getElementById('mnMa').textContent = Atrib.MET[m] + ': base ' + AT.map(([k]) => b.b[k]).join(' / ') + (ra ? ' + bônus de ' + ra.n : ' (escreva a raça antes para somar o bônus dela)') + (ro ? ' · rolado: ' + ro.r.join(', ') : '') + (m !== 'compra' ? ' · só com a permissão do mestre.' : '.');
    };
    document.getElementById('mnOk').onclick = () => {
      const nome = document.getElementById('mnN').value.trim() || 'NPC', q = Math.max(1, Math.min(20, num(document.getElementById('mnQ').value) || 1));
      for (let i = 0; i < q; i++) {
        const x = novaFicha(q > 1 ? nome + ' ' + (i + 1) : nome); x.npc = true; arruma(x);
        const v = id => document.getElementById(id).value.trim();
        Object.assign(x.f, { raca: v('mnR'), ca: v('mnC'), pv: v('mnV'), pvm: v('mnV'), pm: v('mnM'), pmm: v('mnM'), ini: v('mnI'), desl: v('mnD') });
        document.querySelectorAll('[data-mn]').forEach(e => { if (e.value.trim()) x.f[e.dataset.mn] = e.value.trim(); });
        B.fichas[x.id] = x;
      }
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); render(); tt(q > 1 ? q + ' NPCs criados.' : 'NPC criado.');
    };
    setTimeout(() => { const n = document.getElementById('mnN'); if (n) n.focus(); }, 50);
  }
  function copiaPersonagem() {
    const L = lista().filter(x => !x.npc);
    modal(`<h2 class="titulo">Copiar um personagem</h2><p class="nt">Vira um NPC (cópia: o personagem original não muda).</p>
      <div class="me-copias">${L.map(x => `<button data-cp="${x.id}"><b>${esc(nomeDe(x))}</b><small>${esc(classesDe(x) || '')}</small></button>`).join('')}</div><button class="btn o" data-fecha style="width:100%;margin-top:8px">Cancelar</button>`);
    document.getElementById('modal').addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (!b) return; const o = B.fichas[b.dataset.cp], x = JSON.parse(JSON.stringify(o)); x.id = uid(); x.criada = x.atualizado = Date.now(); x.npc = true; delete x.vis; B.fichas[x.id] = x; gravar(); if (window.Conta) Conta.touch(); fecharModal(); render(); tt('Cópia criada nos NPCs.'); });
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('#me')) return;
    const f = e.target.closest('[data-mf]'); if (f) { filtro = f.dataset.mf; render(); return; }
    if (e.target.closest('#meNovo')) return novoNpc();
    if (e.target.closest('#meCopia')) return copiaPersonagem();
    if (e.target.closest('#meAle')) return window.NpcGen && NpcGen.abrir(() => render());
    const di = e.target.closest('[data-di]');
    if (di) {
      const a = di.dataset.di, art = di.closest('[data-did]'), id = art && art.dataset.did;
      if (a === 'nova') { const n = entradas().length + 1, x = { id: uid(), t: Date.now(), at: Date.now(), data: hoje(), titulo: 'Sessão ' + n, txt: '' }; DI().e[x.id] = x; gravaDia(); diarioAberto = true; render(); const t = document.querySelector(`[data-did="${x.id}"] textarea`); if (t) t.focus(); return; }
      if (a === 'env' && DI().e[id]) return enviaDia(DI().e[id]);
      if (a === 'apaga' && DI().e[id]) { if (confirmaDia !== id) { confirmaDia = id; di.textContent = 'Toque de novo'; setTimeout(() => { confirmaDia = ''; }, 3000); return; } delete DI().e[id]; DI().x[id] = Date.now(); confirmaDia = ''; gravaDia(); render(); return; }
    }
    const b = e.target.closest('[data-me]'); if (!b) return;
    const card = b.closest('.me-card'), id = card && card.dataset.id, a = b.dataset.me, x = B.fichas[id], jog = !x && jogadores().find(o => o.f.id === id);
    if (/^(pv|pm)[+-]$/.test(a) && x) { muda(x, a.slice(0, 2), a[2] === '+' ? 1 : -1); render(); return; }
    if (a === 'org' && (x || jog) && window.Pastas) { Pastas.organizar(id, render); return; }
    if (a === 'abrir' && x) { abrir(x.id); aba(0); return; }
    if (a === 'ver' && jog) { verFicha(jog.f, jog.de, jog.f.vme && jog.mesas.length ? { cod: jog.cod, fid: jog.fid, mid: jog.mesas[0] } : null); return; }
    if (a === 'dup' && x) { const c = JSON.parse(JSON.stringify(x)); c.id = uid(); c.criada = c.atualizado = Date.now(); const m = nomeDe(x).match(/^(.*?)(\s+(\d+))?$/); c.f.nome = m[1] + ' ' + ((+m[3] || 1) + 1); c.ordem = (x.ordem ?? x.criada) + .5; delete c.ss; B.fichas[c.id] = c; gravar(); if (window.Conta) Conta.touch(); render(); return; }
    if (a === 'apaga' && x) { if (confirmaApaga !== id) { confirmaApaga = id; b.textContent = 'Toque de novo'; setTimeout(() => { confirmaApaga = ''; }, 3000); return; }
      delete B.fichas[id]; B.apagadas[id] = Date.now(); if (B.atual === id) { const o = lista().find(y => !y.npc); if (o) { B.atual = o.id; S = o; preencher(); } } gravar(); if (window.Conta) Conta.touch(); render(); return; }
    if (a === 'ini' || a === 'addini') { const fx = x || (jog && jog.f); if (!fx) return; const mod = num(calc(fx).ini); Iniciativa.entra(M().ini, { n: nomeDe(fx), ref: id }, mod); gravar();
      const det = document.querySelector('#me .me-comb'); if (det) det.open = true; render(); tt(`${nomeDe(fx)} entrou no combate (bônus ${fm(mod)}). Digite o total rolado.`); }
  });
  /* atualiza sozinho quando chegam fichas novas dos jogadores (e quando a nuvem traz NPCs de outro aparelho) */
  let assinatura = '';
  const assina = () => JSON.stringify([Object.keys(B.fichas).length, npcs().map(x => x.atualizado), jogadores().map(o => o.at), Object.values((B.diario || {}).e || {}).map(e => e.at)]);
  setInterval(() => { if (aba.n === 7 && !(window.Mesa && Mesa.aberta()) && !document.getElementById('modal') && document.activeElement?.id !== 'meq' && !document.activeElement?.closest?.('#meDia') && assina() !== assinatura) render(); }, 3000);
  /* faixa na ficha quando a aberta é um NPC */
  function faixaNpc() {
    let fx = document.getElementById('npcb'); const t0 = document.getElementById('t0'); if (!t0) return;
    if (!S || !S.npc || VER) { if (fx) fx.hidden = true; return; }
    if (!fx) { fx = document.createElement('div'); fx.id = 'npcb'; fx.className = 'verb npcb'; t0.prepend(fx); }
    fx.hidden = false; fx.innerHTML = `<span>NPC · <b>${esc(nomeDe(S))}</b></span><button class="btn o" data-t="7">Voltar ao Mestre</button>`;
  }
  window.Mestre = { render, faixaNpc, calc, cartao };

  /* ---------- Iniciativa: ordem do combate, rodada e vez ----------
     Nada é rolado aqui (pedido do dono, 0.21.0.2): cada um digita o total; v '' = ainda sem valor. on = o combate já andou
     (até lá, a vez fica com o maior valor).
     store = {lista:[{id,n,v,ref,txt}], rod, vez, on}; opc = {grava, mestre, aoRodada, eu:{n, mod}} */
  const Iniciativa = {
    entra(st, it, mod) { const o = (st.lista || []).find(y => y.ref === it.ref); if (!o) Iniciativa.adiciona(st, { ...it, v: '', txt: 'bônus ' + fm(mod) }); },
    adiciona(st, it) { st.lista = st.lista || []; const o = st.lista.find(y => y.ref && y.ref === it.ref); if (o) Object.assign(o, it); else st.lista.push(Object.assign({ id: Math.random().toString(36).slice(2, 9) }, it)); ordena(st); },
    render(el, st, opc) {
      if (!el) return; st.lista = st.lista || []; st.rod = st.rod || 1; st.vez = st.vez || 0; ordena(st);
      const L = st.lista;
      el.innerHTML = `<div class="ini-topo"><b>Rodada ${st.rod}</b>${L.length ? `<span>Vez de <b>${esc((L[st.vez] || {}).n || '—')}</b></span>` : ''}</div>
        <ol class="ini-lista">${L.map((it, i) => `<li class="${i === st.vez ? 'vez' : ''}" data-ii="${it.id}"><input type="number" inputmode="numeric" value="${esc(it.v)}" placeholder="—" title="Digite o total rolado" data-iv aria-label="Iniciativa de ${esc(it.n)}"><span>${esc(it.n)}${it.txt ? `<small>${esc(it.txt)}</small>` : ''}</span><button data-ia="tira" aria-label="Tirar">×</button></li>`).join('') || '<p class="nt">Ninguém no combate. Toque em "Inic." num cartão, entre com o seu personagem ou adicione alguém.</p>'}</ol>
        <div class="ini-add"><input data-in placeholder="Nome (inimigo, aliado…)"><input data-iv2 type="number" inputmode="numeric" placeholder="Inic."><button class="btn o" data-ia="add">Adicionar</button></div>
        <div class="ini-acoes">${opc.eu ? `<button class="btn o" data-ia="eu">Entrar no combate</button>` : ''}${opc.mestre ? `<button class="btn o" data-ia="npcs">Todos os NPCs</button>` : ''}<button class="btn main" data-ia="prox">Próximo ›</button><button class="btn o" data-ia="fim">Encerrar</button></div>`;
      el.onchange = e => { const li = e.target.closest('[data-ii]'); if (li && e.target.matches('[data-iv]')) { const it = L.find(y => y.id === li.dataset.ii); if (it) { const atual = L[st.vez]; it.v = e.target.value.trim() === '' ? '' : num(e.target.value); ordena(st, atual); opc.grava(); Iniciativa.render(el, st, opc); } } };
      el.onclick = e => {
        const b = e.target.closest('[data-ia]'); if (!b) return; const a = b.dataset.ia;
        if (a === 'tira') { const li = b.closest('[data-ii]'), i = L.findIndex(y => y.id === li.dataset.ii); if (i >= 0) { L.splice(i, 1); if (st.vez > i || st.vez >= L.length) st.vez = Math.max(0, st.vez - (st.vez > i ? 1 : 0)) % Math.max(1, L.length); } }
        if (a === 'add') { const n = el.querySelector('[data-in]').value.trim(); if (!n) { tt('Escreva o nome.'); return; } const v2 = el.querySelector('[data-iv2]').value.trim(); Iniciativa.adiciona(st, { n, v: v2 === '' ? '' : num(v2), txt: '' }); }
        if (a === 'eu' && opc.eu) { Iniciativa.entra(st, { n: opc.eu.n, ref: 'eu' }, opc.eu.mod); tt(`Você entrou no combate (bônus ${fm(opc.eu.mod)}). Digite o total rolado.`); }
        if (a === 'npcs') npcs().forEach(x => Iniciativa.entra(st, { n: nomeDe(x), ref: x.id }, num(calc(x).ini)));
        if (a === 'prox' && L.length) { st.on = true; st.vez++; if (st.vez >= L.length) { st.vez = 0; st.rod++; if (opc.aoRodada) opc.aoRodada(); tt('Rodada ' + st.rod + '.'); } }
        if (a === 'fim') { st.lista = []; st.rod = 1; st.vez = 0; delete st.on; }
        opc.grava(); Iniciativa.render(el, st, opc);
      };
    }
  };
  const valIni = it => it.v === '' || it.v == null ? -1e9 : Number(it.v) || 0;
  function ordena(st, manter) { const andou = st.on || st.rod > 1 || st.vez > 0, atual = andou ? manter || st.lista[st.vez] : null; st.lista.sort((a, b) => valIni(b) - valIni(a) || a.n.localeCompare(b.n, 'pt')); const i = atual ? st.lista.indexOf(atual) : 0; st.vez = i >= 0 ? i : 0; }
  window.Iniciativa = Iniciativa;

  /* ---------- Magia com um toque: gasta os PM, rola o dano/cura do texto e mostra a CD ---------- */
  const textoMagia = s => (s.d || []).map(b => b.t || '').join(' ').replace(/[\u0000-\u001f]/g, ' ');
  function rodadasDe(u) {
    const t = semAc(u || ''); if (!t || /instant/.test(t)) return 0;
    let m = t.match(/(\d+)\s*rodada/); if (m) return +m[1];
    m = t.match(/(\d+)\s*minuto/); if (m) return +m[1] * 10;
    if (/1 minuto|um minuto/.test(t)) return 10;
    return 0;
  }
  function lancar(nome) {
    const s = magTodas().find(x => x.n === nome); if (!s) return;
    const custo = num((String(s.p || '').match(/\d+/) || [0])[0]), cd = cdBase() + (CATB[s.c] || 0), tx = textoMagia(s);
    const dados = [...new Set((tx.match(/\b\d*d\d+(?:\s*[+-]\s*\d+)?/gi) || []).map(z => z.replace(/\s+/g, '')))].slice(0, 4);
    const pm = num(S.f.pm), pmt = num(S.f.pmt), rod = rodadasDe(s.u);
    modal(`<h2 class="titulo">${esc(s.n)}</h2>
      <div class="mg-info"><span>Custo <b>${esc(s.p || '—')}</b></span><span>CD <b>${CATB[s.c] ? cd : '—'}</b></span><span>${esc(s.t || '')}</span><span>${esc(s.r || '')}</span><span>${esc(s.u || '')}</span></div>
      <p class="nt mg-tx">${esc(tx.slice(0, 420))}${tx.length > 420 ? '…' : ''}</p>
      <p class="nt">PM agora: <b>${pm}</b>${pmt ? ` (+${pmt} temporários)` : ''}${custo > pm + pmt ? ' · <b class="neg">PM insuficientes</b>' : ''}</p>
      <div class="g g2"><button class="btn main" id="mgL"${custo > pm + pmt ? ' disabled' : ''}>Lançar${custo ? ' (−' + custo + ' PM)' : ''}</button><button class="btn o" data-fecha>Fechar</button></div>
      ${dados.length ? `<p class="nt" style="margin-top:8px">Rolar:</p><div class="mg-dados">${dados.map(d => `<button class="btn o" data-mgd="${esc(d)}">${esc(d)}</button>`).join('')}</div>` : ''}`);
    document.getElementById('mgL').onclick = () => {
      let falta = custo; const usaT = Math.min(num(S.f.pmt), falta); if (usaT) { S.f.pmt = String(num(S.f.pmt) - usaT); falta -= usaT; }
      S.f.pm = String(Math.max(0, num(S.f.pm) - falta));
      ['pm', 'pmt'].forEach(k => { const e = document.querySelector(`#fh [data-f="${k}"]`); if (e) e.value = S.f[k] || ''; });
      if (rod || /concentra/i.test(s.u || '')) { const o = S.ss || (S.ss = {}); o.mag = o.mag || []; if (!o.mag.some(m => m.n === s.n)) o.mag.push({ n: s.n, r: rod }); }
      save(); if (window.Sessao && Sessao.render) Sessao.render();
      tt(`${s.n} lançada${custo ? ': −' + custo + ' PM' : ''}${rod ? ` · ativa por ${rod} rodadas` : ''}.`);
      const bt = document.getElementById('mgL'); if (bt) { bt.disabled = true; bt.textContent = 'Lançada'; }
    };
    document.getElementById('modal').addEventListener('click', e => { const b = e.target.closest('[data-mgd]'); if (!b) return; const m = b.dataset.mgd.match(/(\d*)d(\d+)([+-]\d+)?/i); fecharModal();
      Dados3D.rolarCom({ pool: { ['d' + m[2]]: +(m[1] || 1) }, mod: +(m[3] || 0), rotulo: s.n }); });
  }
  window.Magia = { lancar };
})();
