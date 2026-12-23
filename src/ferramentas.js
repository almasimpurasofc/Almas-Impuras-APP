/* 0.2.19: inventário visual (arrastar itens entre Corpo, Cinto, Bolsa e Sem lugar, com aviso de sobrecarga) e histórico da ficha
   (versões guardadas sozinhas no aparelho, a cada 3 min de edição; sem a foto, até 12 por personagem: localStorage 'ficha:hist:<id>'). */
(function () {
  'use strict';
  /* ---------- inventário visual ---------- */
  const zonas = () => [...SPC, ['', 'Sem lugar']];
  const TIPO = { arm: 'Arma', arv: 'Proteção', eq: 'Item' };
  function itens() {
    const out = [];
    ['arm', 'arv', 'eq'].forEach(t => (S.l[t] || []).forEach((r, i) => { const n = (r.n || '').trim(); if (!n) return; out.push({ t, i, r, n, v: espDe(t, r), q: t === 'eq' && ok(r.q) && +r.q > 1 ? +r.q : 0, z: locDe(t, r) || '' }); }));
    return out;
  }
  function inv() {
    const spc = document.getElementById('spc'); if (!spc) return;
    let el = document.getElementById('inv');
    if (!el) { el = document.createElement('div'); el.id = 'inv'; el.className = 'inv'; spc.after(el); }
    const L = itens(), over = [];
    el.innerHTML = `<p class="nt inv-dica">Arraste um item para outro espaço ou toque nele para escolher onde guardar.</p><div class="inv-zonas">${zonas().map(([k, n]) => {
      const its = L.filter(x => x.z === k), u = its.reduce((s, x) => s + x.v, 0), m = k ? smax(k) : 0, cheio = k && u > m;
      if (cheio) over.push(`${n} ${nfm(u)}/${m}`);
      return `<div class="inv-z${cheio ? ' cheio' : ''}${k ? '' : ' solto'}" data-iz="${k}"><div class="inv-zt"><b>${esc(n)}</b>${k ? `<span>${nfm(u)} / ${m}</span>` : ''}</div>
        ${k ? `<div class="inv-cap"><i style="width:${m ? Math.min(100, u / m * 100) : (u ? 100 : 0)}%"></i></div>` : ''}
        <div class="inv-pecas">${its.map(x => `<button type="button" class="inv-p t-${x.t}" data-ip="${x.t},${x.i}" title="${esc(TIPO[x.t])}"><b>${esc(x.n)}${x.q ? ' ×' + x.q : ''}</b><small>${x.v ? nfm(x.v) + ' esp.' : '—'}</small></button>`).join('') || '<i class="inv-vazio">vazio</i>'}</div></div>`;
    }).join('')}</div>${over.length ? `<p class="inv-alerta">Sobrecarga: ${esc(over.join(' · '))}. Tire algo ou aumente o máximo.</p>` : ''}`;
    trava();
  }
  const trava = () => { if (document.body.classList.contains('ver')) document.querySelectorAll('#inv .inv-p').forEach(b => b.disabled = true); };
  // arrastar (mouse e dedo): uma cópia segue o ponteiro; soltar sobre uma zona muda o local
  let arr = null;
  document.addEventListener('pointerdown', e => {
    const p = e.target.closest('#inv .inv-p'); if (!p || p.disabled || e.button > 0) return;
    arr = { p, x0: e.clientX, y0: e.clientY, g: null, id: e.pointerId };
  });
  document.addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    if (!arr.g) { if (Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 8) return; const r = arr.p.getBoundingClientRect(); arr.g = arr.p.cloneNode(true); arr.g.classList.add('inv-fantasma'); arr.g.style.width = r.width + 'px'; document.body.appendChild(arr.g); arr.p.classList.add('saindo'); arr.dx = e.clientX - r.left; arr.dy = e.clientY - r.top; }
    e.preventDefault();
    arr.g.style.transform = `translate(${e.clientX - arr.dx}px,${e.clientY - arr.dy}px) rotate(-3deg)`;
    const z = document.elementFromPoint(e.clientX, e.clientY); document.querySelectorAll('#inv .inv-z').forEach(k => k.classList.toggle('alvo', !!z && k.contains(z)));
  }, { passive: false });
  const solta = e => {
    if (!arr || (e.pointerId !== undefined && e.pointerId !== arr.id)) return;
    const a = arr; arr = null;
    if (!a.g) return;
    a.g.remove(); a.p.classList.remove('saindo');
    const z = document.elementFromPoint(e.clientX, e.clientY), zona = z && z.closest('#inv .inv-z');
    document.querySelectorAll('#inv .inv-z').forEach(k => k.classList.remove('alvo'));
    if (!zona) return;
    const [t, i] = a.p.dataset.ip.split(','), r = (S.l[t] || [])[+i]; if (!r) return;
    r.s = zona.dataset.iz; save(); rl(t); rs();
  };
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', e => { if (arr && arr.g) { arr.g.remove(); arr.p.classList.remove('saindo'); } arr = null; });
  // tocar sem arrastar: escolhe o lugar numa lista curta
  document.addEventListener('click', e => {
    const p = e.target.closest('#inv .inv-p'); if (!p || p.disabled) return;
    const [t, i] = p.dataset.ip.split(','), r = (S.l[t] || [])[+i]; if (!r) return;
    modal(`<h2 class="titulo">${esc((r.n || '').trim())}</h2><p class="nt">Onde guardar?</p><div class="inv-esc">${zonas().map(([k, n]) => `<button class="btn${(locDe(t, r) || '') === k ? ' main' : ' o'}" data-iesc="${k}">${esc(n)}</button>`).join('')}</div><button class="btn o" data-fecha style="width:100%;margin-top:8px">Cancelar</button>`);
    document.getElementById('modal').addEventListener('click', ev => { const b = ev.target.closest('[data-iesc]'); if (!b) return; r.s = b.dataset.iesc; save(); fecharModal(); rl(t); rs(); });
  });
  const rs0 = rs; rs = function () { rs0.apply(this, arguments); try { inv(); } catch (e) { console.error(e); } };

  /* ---------- histórico da ficha ---------- */
  const CH = id => 'ficha:hist:' + id;
  const le = id => { try { return JSON.parse(localStorage.getItem(CH(id)) || '[]'); } catch (e) { return []; } };
  const foto = x => { const c = JSON.parse(JSON.stringify(x)); delete c.foto; delete c.tkc; delete c.ss; return c; };
  function guarda(x, forca) {
    if (!x || !x.id || x.id === 'ver') return;
    const L = le(x.id), json = JSON.stringify(foto(x)), ult = L[L.length - 1];
    if (ult && ult.j === json) return;
    if (!forca && ult && Date.now() - ult.t < 180000) return;
    L.push({ t: Date.now(), j: json }); while (L.length > 12) L.shift();
    try { localStorage.setItem(CH(x.id), JSON.stringify(L)); } catch (e) { L.splice(0, 4); try { localStorage.setItem(CH(x.id), JSON.stringify(L)); } catch (e2) { /* sem espaço: segue sem histórico */ } }
  }
  /* save() é constante no app.js; ele chama Desfazer.marca() a cada alteração — o histórico vai junto */
  if (window.Desfazer) { const m0 = Desfazer.marca; Desfazer.marca = function () { m0.apply(this, arguments); if (!VER) setTimeout(() => guarda(S), 0); }; }
  const resumo = j => { try { const x = JSON.parse(j); return [x.f.nome || 'Sem nome', classesDe(x), x.f.pv ? 'PV ' + x.f.pv + (x.f.pvm ? '/' + x.f.pvm : '') : '', (x.known || []).length ? x.known.length + ' magias' : ''].filter(Boolean).join(' · '); } catch (e) { return ''; } };
  function janela(id) {
    const x = B.fichas[id]; if (!x) return;
    const L = le(id).slice().reverse();
    modal(`<h2 class="titulo">Versões de ${esc(nomeDe(x))}</h2><p class="nt">Guardadas sozinhas enquanto você edita (uma a cada 3 minutos, as 12 mais recentes, só neste aparelho). Voltar guarda a atual antes. Inventários com transferências posteriores mantêm os itens atuais.</p>
      <div class="hv-lista">${L.map((v, i) => `<div class="hv"><div><b>${new Date(v.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</b><small>${esc(resumo(v.j))}</small></div><button class="btn o" data-hvv="${L.length - 1 - i}">Voltar para esta</button></div>`).join('') || '<p class="nt">Ainda não há versões guardadas. Elas aparecem conforme você edita a ficha.</p>'}</div>
      <button class="btn o" data-fecha style="width:100%;margin-top:8px">Fechar</button>`);
    document.getElementById('modal').addEventListener('click', e => {
      const b = e.target.closest('[data-hvv]'); if (!b) return;
      const v = le(id)[+b.dataset.hvv]; if (!v) return;
      if(B.fichas[id]!==x)return janela(id);
      guarda(x, true);
      const nova = JSON.parse(v.j); nova.id = id; nova.foto = x.foto; if (x.tkc) nova.tkc = x.tkc; else delete nova.tkc; nova.ss = x.ss; nova.npc = x.npc; nova.atualizado = Date.now();
      // Rever a ficha não devolve um item enviado nem desfaz um recebimento.
      for(const tipo of ['eq','arm','arv']){
        if((nova.invRev?.[tipo]||0)===(x.invRev?.[tipo]||0))continue;
        nova.l={...nova.l,[tipo]:x.l?.[tipo]||[]};
        nova.espacos=x.espacos;
        for(const local of x.espacos||[])nova.f['e_'+local.id]=x.f['e_'+local.id];
      }
      nova.invRev=x.invRev;
      nova.camp=x.camp; nova.pasta=x.pasta;
      B.fichas[id] = arruma(nova); if (B.atual === id) S = B.fichas[id];
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); if (B.atual === id) preencher(); if (aba.n === 3) rp(); tt('Ficha voltou para a versão de ' + new Date(v.t).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.');
    });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b) janela(b.dataset.hist || B.atual); });
  // botão "Versões" na lista de personagens
  const rp0 = rp; rp = function () { rp0.apply(this, arguments); document.querySelectorAll('#lp .pers').forEach(p => { const ab = p.querySelector('[data-ab],[data-sh]'); const id = (p.querySelector('[data-sh]') || {}).dataset?.sh; if (id && !p.querySelector('[data-hist]')) { const b = document.createElement('button'); b.dataset.hist = id; b.textContent = 'Versões'; p.querySelector('.acoes').appendChild(b); } void ab; }); };
  window.Historico = { abrir: janela, guarda };
})();
