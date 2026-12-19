/* Pastas e campanhas (0.16.0, pedido do autor): organizar personagens e NPCs.
   Cada ficha guarda x.pasta (nome da pasta, '' = solta) e x.camp (campanha, '' = nenhuma); viajam com a ficha (nuvem e mesclagem).
   Fichas de jogadores (amigos) vistas pelo Mestre: campanha em B.campJog = {id: {c, at}} (só deste mestre).
   Filtro por campanha em cada lista (Personagens e Mestre), lembrado no aparelho. As pastas aparecem como grupos que abrem e fecham. */
(function () {
  'use strict';
  const LS = k => 'ficha:camp:' + k;
  const filtroDe = esc0 => { try { return localStorage.getItem(LS(esc0)) || ''; } catch (e) { return ''; } };
  const guardaFiltro = (esc0, v) => { try { localStorage.setItem(LS(esc0), v); } catch (e) { } };
  const fechadas = (() => { try { return new Set(JSON.parse(localStorage.getItem('ficha:pastasFechadas') || '[]')); } catch (e) { return new Set(); } })();
  const salvaFechadas = () => { try { localStorage.setItem('ficha:pastasFechadas', JSON.stringify([...fechadas])); } catch (e) { } };
  const limpa = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const cj = () => (B.campJog = B.campJog || {});
  /* campanha e pasta de uma ficha (própria ou de amigo, pelo id 'j:cód:fid') */
  const campDe = x => x ? (String(x.id || '').startsWith('j:') ? ((cj()[x.id] || {}).c || '') : (x.camp || '')) : '';
  const pastaDe = x => (x && !String(x.id || '').startsWith('j:') && x.pasta) || '';
  /* todas as campanhas e pastas em uso (as listas nascem de quem as usa) */
  function campanhas() {
    const s = new Set();
    Object.values(B.fichas || {}).forEach(x => { if (x.camp) s.add(x.camp); });
    Object.values(cj()).forEach(v => { if (v && v.c) s.add(v.c); });
    return [...s].sort((a, b) => a.localeCompare(b, 'pt'));
  }
  const pastas = npc => [...new Set(Object.values(B.fichas || {}).filter(x => !!x.npc === !!npc && x.pasta).map(x => x.pasta))].sort((a, b) => a.localeCompare(b, 'pt'));
  /* filtro: '' todas, '-' sem campanha, nome = só ela */
  const passa = (x, f) => !f || (f === '-' ? !campDe(x) : campDe(x) === f);

  /* barra de campanhas (chips) de uma lista: escopo 'pc' (Personagens) ou 'npc' (Mestre) */
  function barra(escopo) {
    const C = campanhas(), f = filtroDe(escopo);
    if (f && f !== '-' && !C.includes(f)) guardaFiltro(escopo, '');
    if (!C.length) return '';
    const ch = [['', 'Todas'], ...C.map(c => [c, c]), ['-', 'Sem campanha']];
    return `<div class="camp-barra" role="group" aria-label="Filtrar por campanha"><span class="camp-ic" aria-hidden="true">⚑</span><div class="ch">${ch.map(([v, n]) => `<button data-campf="${esc(v)}" data-campe="${escopo}" class="${filtroDe(escopo) === v ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>`;
  }
  /* agrupa em pastas: devolve HTML; item(x) desenha cada ficha */
  function agrupa(L, item, escopo) {
    const soltas = L.filter(x => !pastaDe(x)), grupos = new Map();
    L.filter(pastaDe).forEach(x => { const p = pastaDe(x); if (!grupos.has(p)) grupos.set(p, []); grupos.get(p).push(x); });
    const ordem = [...grupos.keys()].sort((a, b) => a.localeCompare(b, 'pt'));
    return ordem.map(p => { const k = escopo + ':' + p, ab = !fechadas.has(k);
      return `<details class="pasta"${ab ? ' open' : ''} data-pasta="${esc(k)}"><summary><span class="pasta-ic" aria-hidden="true"></span><b>${esc(p)}</b><small>${grupos.get(p).length}</small></summary><div class="pasta-in">${grupos.get(p).map(item).join('')}</div></details>`; }).join('')
      + soltas.map(item).join('');
  }
  const etiqueta = x => { const c = campDe(x), p = pastaDe(x); return c || p ? `<span class="camp-tag">${c ? `<i>⚑ ${esc(c)}</i>` : ''}${p ? `<i>▣ ${esc(p)}</i>` : ''}</span>` : ''; };

  /* janela "Organizar": campanha e pasta de uma ficha */
  function organizar(id, depois) {
    const jog = String(id).startsWith('j:'), x = jog ? null : B.fichas[id];
    if (!jog && !x) return;
    const C = campanhas(), P = jog ? [] : pastas(x.npc), cAt = jog ? ((cj()[id] || {}).c || '') : (x.camp || ''), pAt = jog ? '' : (x.pasta || '');
    const chips = (L, at, k) => `<div class="ch org-ch">${['', ...L].map(v => `<button type="button" data-org${k}="${esc(v)}" class="${v === at ? 'on' : ''}">${v ? esc(v) : 'Nenhuma'}</button>`).join('')}</div>`;
    modal(`<h2 class="titulo">Organizar</h2><p class="nt">${esc(jog ? 'Ficha do jogador' : nomeDe(x))}</p>
      <h3 class="org-h">⚑ Campanha</h3>${chips(C, cAt, 'c')}<input id="orgC" placeholder="Nova campanha (ex.: Crônicas de Gaia)" maxlength="40" value="">
      ${jog ? '<p class="nt">Fichas de jogadores ficam sem pasta; a campanha vale só para você (mestre).</p>' : `<h3 class="org-h">▣ Pasta</h3>${chips(P, pAt, 'p')}<input id="orgP" placeholder="Nova pasta (ex.: Vilões, Taverna, Capítulo 2)" maxlength="40" value="">`}
      <div class="g g2" style="margin-top:12px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="orgOk">Salvar</button></div>`);
    const m = document.getElementById('modal');
    let c = cAt, p = pAt;
    m.addEventListener('click', e => {
      const b = e.target.closest('[data-orgc],[data-orgp]'); if (!b) return;
      const ehC = b.hasAttribute('data-orgc'), v = ehC ? b.dataset.orgc : b.dataset.orgp;
      if (ehC) { c = v; m.querySelector('#orgC').value = ''; } else { p = v; m.querySelector('#orgP').value = ''; }
      b.parentNode.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b));
    });
    m.querySelector('#orgOk').onclick = () => {
      const nc = limpa(m.querySelector('#orgC').value) || c, np = jog ? '' : (limpa((m.querySelector('#orgP') || {}).value) || p);
      if (jog) { if (nc) cj()[id] = { c: nc, at: Date.now() }; else cj()[id] = { c: '', at: Date.now() }; }
      else { x.camp = nc; x.pasta = np; if (!x.camp) delete x.camp; if (!x.pasta) delete x.pasta; x.atualizado = Date.now(); }
      gravar(); if (window.Conta) Conta.touch();
      fecharModal(); tt(nc || np ? 'Organizado.' : 'Sem campanha e sem pasta.');
      if (depois) depois();
    };
  }
  /* cliques comuns às duas listas */
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-campf]');
    if (f) { guardaFiltro(f.dataset.campe, f.dataset.campf); if (f.dataset.campe === 'pc') rp(); else if (window.Mestre) Mestre.render(); return; }
  });
  document.addEventListener('toggle', e => {
    const d = e.target; if (!(d.classList && d.classList.contains('pasta'))) return;
    if (d.open) fechadas.delete(d.dataset.pasta); else fechadas.add(d.dataset.pasta); salvaFechadas();
  }, true);
  /* nuvem: campanhas das fichas dos jogadores (o mais novo vence, por ficha) */
  window.mesclarCampJog = R => { if (!R || !R.campJog) return; const a = cj(); for (const [k, v] of Object.entries(R.campJog)) if (v && (!a[k] || (v.at || 0) > (a[k].at || 0))) a[k] = v; };
  window.Pastas = { barra, agrupa, etiqueta, organizar, passa: (x, escopo) => passa(x, filtroDe(escopo)), campanhas, pastas, campDe, pastaDe };
})();
