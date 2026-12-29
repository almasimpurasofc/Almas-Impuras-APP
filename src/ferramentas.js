/* 0.2.19: inventário visual (arrastar itens entre Corpo, Cinto, Mochila e Sem lugar, com aviso de sobrecarga) e histórico da ficha
   (versões guardadas sozinhas no aparelho, a cada 3 min de edição; sem a foto, até 12 por personagem: localStorage 'ficha:hist:<id>'). */
(function () {
  'use strict';
  /* ---------- arrastar as peças entre os lugares (os quadros são de app.js/itens.js) ----------
     Mouse: arrasta na hora. Dedo: segura 150 ms, ou puxa para o lado e ela vem na hora; para cima e para baixo a página rola.
     Desempenho: os lugares são medidos uma vez, ao levantar (nada de elementFromPoint a cada movimento: obrigava a recalcular a página), e
     `html.arrastando` para as animações do tema e os efeitos dos itens até soltar. */
  let arr = null, fimArr = 0;
  const zonaEm = e => { const z = document.elementFromPoint(e.clientX, e.clientY); return z && z.closest('#spc [data-iz]'); };
  const marca = z => document.querySelectorAll('#spc [data-iz]').forEach(k => k.classList.toggle('alvo', k === z));
  function pega() {
    const a = arr; if (!a || a.g || VER && !VER.ed) return; const r = a.p.getBoundingClientRect(), sem = document.getElementById('sb_');
    a.g = a.p.cloneNode(true); a.g.classList.add('inv-fantasma'); a.g.style.width = r.width + 'px'; a.g.style.height = r.height + 'px'; a.p.classList.add('saindo'); a.dx = a.x0 - r.left; a.dy = a.y0 - r.top;
    if (sem && sem.hidden) { sem.hidden = false; a.sem = sem; } mede(a); document.documentElement.classList.add('arrastando'); document.body.appendChild(a.g); leva({ clientX: a.x0, clientY: a.y0 }); if (a.toque && navigator.vibrate) navigator.vibrate(12);
  }
  const mede = a => {
    const nav = document.querySelector('nav'), n = nav && nav.getBoundingClientRect(); a.sy = scrollY; a.chao = n && n.height && n.top > innerHeight / 2 ? n.top : innerHeight; a.zona = null;
    a.zonas = [...document.querySelectorAll('#spc [data-iz]')].filter(z => !z.hidden).map(z => { const r = z.getBoundingClientRect(); return { z, l: r.left, r: r.right, t: r.top, b: r.bottom }; });
  };
  const leva = e => {
    const a = arr, x = e.clientX, y = e.clientY + scrollY - a.sy; a.g.style.transform = `translate3d(${e.clientX - a.dx}px,${e.clientY - a.dy}px,0) rotate(-3deg)`;
    const v = e.clientY < a.chao && a.zonas.find(q => x >= q.l && x <= q.r && y >= q.t && y <= q.b), z = v ? v.z : null; if (z !== a.zona) { a.zona = z; marca(z); }
  };
  const fim = () => { const a = arr; arr = null; if (!a) return; clearTimeout(a.t); if (!a.g) return; document.documentElement.classList.remove('arrastando'); ItensFx.acorda(); a.g.remove(); a.p.classList.remove('saindo'); if (a.sem) a.sem.hidden = !a.sem.querySelector('.inv-p'); marca(null); if (a.foi) fimArr = performance.now(); return a; };
  document.addEventListener('pointerdown', e => {
    const p = e.target.closest('#spc .inv-p'); if (!p || e.button > 0 || arr) return; const toque = e.pointerType === 'touch';
    arr = { p, x0: e.clientX, y0: e.clientY, g: null, id: e.pointerId, toque }; if (toque) arr.t = setTimeout(pega, 150);
  });
  document.addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    const dx = Math.abs(e.clientX - arr.x0), dy = Math.abs(e.clientY - arr.y0), longe = Math.hypot(dx, dy) >= (arr.toque ? 10 : 8);
    if (!arr.g) { if (!longe) return; if (arr.toque && dx < dy * 1.2) { fim(); return; } clearTimeout(arr.t); pega(); if (!arr.g) return; }
    if (longe) arr.foi = 1;   // levantou mas não saiu do lugar: ao soltar, vale como toque
    leva(e);
  });
  document.addEventListener('touchmove', e => { if (arr && arr.g) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (e.target.closest('#spc .inv-p')) e.preventDefault(); });
  document.addEventListener('pointerup', e => {
    if (!arr || e.pointerId !== arr.id) return; const zona = arr.g && zonaEm(e), a = fim(); if (!a || !a.foi || !zona) return;
    const [t, i] = a.p.dataset.ip.split(','), r = (S.l[t] || [])[+i]; if (!r || locDe(t, r) === zona.dataset.iz) return;
    r.s = zona.dataset.iz; save(); rl(t); rs();
  });
  document.addEventListener('pointercancel', () => fim());
  document.addEventListener('click', e => { const p = e.target.closest('#spc .inv-p'); if (!p || performance.now() - fimArr < 350) return; const [t, i] = p.dataset.ip.split(','); Itens.abrir(t, +i); });

  /* ---------- histórico da ficha ---------- */
  const CH = id => 'ficha:hist:' + id;
  const le = id => { try { return JSON.parse(localStorage.getItem(CH(id)) || '[]'); } catch (e) { return []; } };
  const foto = x => { const c = JSON.parse(JSON.stringify(x)); delete c.foto; delete c.tkc; delete c.ss; delete c.itim; return c; };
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
      const nova = JSON.parse(v.j); nova.id = id; nova.foto = x.foto; if (x.tkc) nova.tkc = x.tkc; else delete nova.tkc; nova.ss = x.ss; if (x.itim) nova.itim = x.itim; nova.npc = x.npc; nova.atualizado = Date.now();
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
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); if (B.atual === id) { preencher(); window.Desfazer?.base(); } if (aba.n === 3) rp(); tt('Ficha voltou para a versão de ' + new Date(v.t).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.');
    });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b) janela(b.dataset.hist || B.atual); });
  // botão "Versões" na lista de personagens
  const rp0 = rp; rp = function () { rp0.apply(this, arguments); document.querySelectorAll('#lp .pers').forEach(p => { const ab = p.querySelector('[data-ab],[data-sh]'); const id = (p.querySelector('[data-sh]') || {}).dataset?.sh; if (id && !p.querySelector('[data-hist]')) { const b = document.createElement('button'); b.dataset.hist = id; b.textContent = 'Versões'; p.querySelector('.acoes').appendChild(b); } void ab; }); };
  window.Historico = { abrir: janela, guarda };
})();
