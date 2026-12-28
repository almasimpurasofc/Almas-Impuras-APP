/* Recompensas da mesa (0.42.0, pedido do dono): o XP que o mestre dá e o tesouro do grupo.
   Vai dentro do estado da mesa (mesa.js › publico), então chega também a quem estava com o app fechado e não precisa de regra nova:
     e.xps = [{id,q,txt,t,para:[códigos]}]   q é o de cada um; o jogador soma na ficha com um toque (a marca é o id no histórico da ficha)
     e.tes = [{id,n,txt,its:[{id,k,r,q}],moe:{pp,po,pa,pc},tot:{…},log:[{n,o,t}]}]   só os tesouros abertos (on)
   Na mesa do mestre: m.xps, m.tes (com on) e m.tped = pedidos já respondidos {pid: q}.
   Pegar: jogador → mestre op 'pega' {pid,tid,iid,q}; o app do mestre atende por ordem de chegada, desconta e responde 'pegou' {pid,q,k,r}.
   Moeda: iid 'm:po'. O item só entra na ficha quando a resposta chega e o pedido ainda está em J.peds: nada se repete nem some. */
(function () {
  'use strict';
  const MO = [['pp', 'PP', 'Platina'], ['po', 'PO', 'Ouro'], ['pa', 'PA', 'Prata'], ['pc', 'PC', 'Cobre']], num = v => Math.max(0, Math.floor(+v || 0)), mil = n => XP.mil(n);
  let I = null; const liga = x => { I = x; };   // ferramentas da mesa.js
  const minhas = () => lista().filter(x => !x.npc);
  /* a ficha que joga nesta mesa: a liberada para o mestre dela; senão, a aberta */
  const fichaDa = J => { const L = minhas(); return L.find(x => x.id === J.fidR) || L.find(x => (x.vism || []).includes(J.id) && x === S) || L.find(x => (x.vism || []).includes(J.id)) || (S && !S.npc && !VER ? S : L[0]); };
  const escolheFicha = J => { const L = minhas(), at = fichaDa(J); return L.length > 1 ? `<label class="rc-f">Vai para<select data-rcf="${esc(J.id)}">${L.map(x => `<option value="${esc(x.id)}"${x === at ? ' selected' : ''}>${esc(nomeDe(x))}</option>`).join('')}</select></label>` : at ? `<p class="nt">Vai para <b>${esc(nomeDe(at))}</b>.</p>` : '<p class="nt">Crie um personagem para receber.</p>'; };

  /* ---------- XP: jogador ---------- */
  const xpsDe = J => ((J.e || {}).xps || []).filter(x => x && x.id && num(x.q) && (x.para || []).includes(I.eu()) && !(J.xpok || {})[x.id] && !minhas().some(f => (f.xph || []).some(h => h.id === x.id) || (f.xpt || []).includes(x.id)));
  /* quanto espera por esta ficha (linha de XP da ficha) */
  function pendente(x) { if (!I || !x || x.npc) return null; let q = 0; for (const J of I.minhas()) if (fichaDa(J) === x) for (const p of xpsDe(J)) q += num(p.q); return q ? { q } : null; }
  function somaDe(J, x) { let q = 0; for (const p of xpsDe(J)) if (XP.soma(x, num(p.q), `${J.nome}${p.txt ? ': ' + p.txt : ''}`, p.id)) { x.xph.at(-1).mid = J.id; q += num(p.q); (J.xpok = J.xpok || {})[p.id] = 1; } if (q) { J.at = Date.now(); I.guarda(); } return q; }
  function recebeXp(x) { let q = 0; for (const J of I.minhas()) if (fichaDa(J) === x) q += somaDe(J, x); if (q) { const i = XP.info(x); tt(`+${mil(q)} XP em ${nomeDe(x)}.${i.pronto ? ' Pode subir de nível!' : ''}`); XP.desenha(); if (window.Retrato) Retrato.desenha(); I.render(); } }
  function xpJog(J) { const L = xpsDe(J); if (!L.length) return ''; const q = L.reduce((s, x) => s + num(x.q), 0); return `<div class="card mz-sec rc-xp"><h3>${I.ic('estrela')}Experiência</h3>${L.map(x => `<p><b>+${mil(x.q)} XP</b> ${esc(x.txt || '')}</p>`).join('')}${escolheFicha(J)}<button class="btn main lg" data-mz="xpsoma">Somar ${mil(q)} XP</button></div>`; }

  /* ---------- XP: mestre ---------- */
  function janelaXp(m) {
    const js = Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador'); if (!js.length) { tt('Ninguém entrou na mesa ainda.'); return; }
    const fs = I.fichas(m), de = c => fs.filter(o => o.cod === c).map(o => { const i = XP.info(o.f); return `${nomeDe(o.f)} · nível ${i.nv}${i.tem ? ' · ' + mil(i.xp) + ' XP' + (i.pronto ? ' · pode subir' : '') : ''}`; }).join(' / ');
    let modo = 'cada'; const w = modal(`<h2 class="titulo">Dar XP</h2><div class="rc-modo" role="group" aria-label="Como dividir"><button type="button" class="on" data-xm="cada">Para cada um</button><button type="button" data-xm="total">Dividir o total</button></div>
      <input id="rcQ" type="number" inputmode="numeric" min="1" placeholder="Quanto XP?" class="rt-qt" aria-label="Quantidade de XP"><input id="rcT" maxlength="100" placeholder="Por quê? (ex.: a cripta dos Pupardi)" aria-label="Motivo">
      <div class="rc-js">${js.map(([c, j]) => `<label><input type="checkbox" value="${esc(c)}" checked><span><b>${esc(j.nome)}</b><small>${esc(de(c) || 'Ficha não liberada para você')}</small></span></label>`).join('')}</div>
      <p class="nt rc-c" id="rcC"></p><div class="g g2"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="rcOk">Dar XP</button></div>`);
    const Q = w.querySelector('#rcQ'), quem = () => [...w.querySelectorAll('.rc-js input:checked')].map(i => i.value), cada = () => { const q = num(Q.value), n = quem().length; return modo === 'total' ? n ? Math.floor(q / n) : 0 : q; };
    const conta = () => { const c = cada(), n = quem().length, sobra = modo === 'total' && n ? num(Q.value) - c * n : 0; w.querySelector('#rcC').textContent = c && n ? `${mil(c)} XP para ${n === 1 ? '1 jogador' : 'cada um dos ' + n}${sobra ? ` (sobram ${sobra})` : ''}.` : 'O jogador soma na ficha com um toque e vê quando pode subir de nível.'; }; conta();
    w.addEventListener('input', conta); w.addEventListener('click', e => { const b = e.target.closest('[data-xm]'); if (b) { modo = b.dataset.xm; w.querySelectorAll('[data-xm]').forEach(x => x.classList.toggle('on', x === b)); Q.placeholder = modo === 'total' ? 'XP total do encontro' : 'Quanto XP?'; conta(); } });
    w.querySelector('#rcOk').onclick = () => { const q = cada(), para = quem(), txt = w.querySelector('#rcT').value.trim(); if (!q) { tt('Digite quanto XP.'); return Q.focus(); } if (!para.length) return tt('Escolha quem recebe.');
      (m.xps = m.xps || []).push({ id: I.nid(), q, txt, t: Date.now(), para }); m.xps = m.xps.slice(-20); I.sis(m, `✨ +${mil(q)} XP para ${para.length === js.length ? 'todos' : para.map(c => m.jog[c].nome).join(', ')}${txt ? ': ' + txt : ''}.`); I.muda(m, { aviso: `✨ ${m.nome}: +${mil(q)} XP` }); fecharModal(); I.render(); tt('XP enviado.'); };
    setTimeout(() => Q.focus(), 60);
  }

  /* ---------- tesouro: o que vai aos jogadores ---------- */
  const limpoItem = (k, r) => { try { return Entrega.item(k, r); } catch (e) { return null; } };
  function publico(m) { return { xps: (m.xps || []).slice(-20), tes: (m.tes || []).filter(t => t.on).slice(-12).map(t => ({ id: t.id, n: t.n, txt: t.txt || '', its: (t.its || []).filter(i => i.q > 0), moe: t.moe || {}, tot: t.tot || {}, log: (t.log || []).slice(-15) })) }; }
  const nDe = i => i.r.n + (i.q > 1 ? ' ×' + i.q : ''), vazio = t => !(t.its || []).some(i => i.q > 0) && !MO.some(([k]) => num((t.moe || {})[k]));
  const logT = t => (t.log || []).length ? `<div class="rc-log">${t.log.slice().reverse().slice(0, 8).map(l => `<span><b>${esc(l.n)}</b> ${esc(l.o)}</span>`).join('')}</div>` : '';

  function telaMestre(m) {
    const T = (m.tes || []).slice().reverse();
    return `<div class="card mz-sec rc-ex"><button class="btn main" data-mz="xp" data-mid="${esc(m.id)}">${I.ic('estrela')}Dar XP</button><button class="btn main" data-mz="tnovo">${I.ic('bau')}Novo tesouro</button>
        <p class="nt">Monte o achado aqui e mostre quando o grupo encontrar. Cada um pega o que quiser, direto para o inventário.</p></div>
      ${T.map(t => `<div class="card mz-sec rc-t${t.on ? ' on' : ''}" data-tid="${esc(t.id)}"><div class="rc-tc"><input data-rct="n" value="${esc(t.n || '')}" maxlength="60" placeholder="Nome (ex.: Baú do capitão)" aria-label="Nome do tesouro"><label class="rc-on"><input type="checkbox" data-rct="on" ${t.on ? 'checked' : ''}><span>${t.on ? 'À vista' : 'Escondido'}</span></label></div>
        <input data-rct="txt" value="${esc(t.txt || '')}" maxlength="200" placeholder="O que o grupo vê (opcional)" aria-label="Descrição">
        <div class="rc-moe">${MO.map(([k, s, n]) => `<label class="mo-${k}"><input data-rct="m:${k}" type="number" inputmode="numeric" min="0" placeholder="0" value="${num((t.moe || {})[k]) || ''}" aria-label="${n}"><small>${s}</small></label>`).join('')}</div>
        <div class="rc-its">${(t.its || []).filter(i => i.q > 0).map(i => `<div class="rc-i">${Itens.quadro(i.k, i.r)}<span><b>${esc(i.r.n)}</b><small>${esc(Inventario.resumo(i.k, i.r).slice(0, 70))}</small></span><span class="rc-q"><button data-mz="tq" data-iid="${esc(i.id)}" data-n="-1" aria-label="Menos um ${esc(i.r.n)}">−</button><b>${i.q}</b><button data-mz="tq" data-iid="${esc(i.id)}" data-n="1" aria-label="Mais um ${esc(i.r.n)}">+</button></span></div>`).join('')}</div>
        <div class="g g3"><button class="btn" data-mz="tlivro">Do livro</button><button class="btn" data-mz="tescreve">Escrever</button><button class="btn o me-x" data-mz="tapaga">${I.confirma() === 'ta' + t.id ? 'Toque de novo' : 'Excluir'}</button></div>${logT(t)}</div>`).join('') || `<div class="cb-vazio">${I.ic('bau')}<p>Nenhum tesouro ainda.</p></div>`}`;
  }
  function telaJogador(J) {
    const T = ((J.e || {}).tes || []).slice().reverse(), ped = J.peds || [], n = Math.max(1, ((J.e || {}).jog || []).length);
    return `${xpJog(J)}${T.length ? `<div class="card mz-sec">${escolheFicha(J)}</div>` : ''}${T.map(t => { const esp = id => ped.some(p => p.tid === t.id && p.iid === id); return `<div class="card mz-sec rc-t on" data-tid="${esc(t.id)}"><h3>${I.ic('bau')}${esc(t.n || 'Tesouro')}</h3>${t.txt ? `<p class="rc-txt">${esc(t.txt)}</p>` : ''}
        ${MO.filter(([k]) => num((t.moe || {})[k])).map(([k, s, nome]) => { const v = num(t.moe[k]), parte = Math.min(v, Math.floor(num((t.tot || {})[k] || v) / n)); return `<div class="rc-i"><i class="rc-moeda mo-${k}">${s}</i><span><b>${mil(v)} de ${nome.toLowerCase()}</b><small>${n > 1 ? `Dividido entre ${n}: ${mil(parte)}` : 'Moedas'}</small></span>${esp('m:' + k) ? '<em>Pedido…</em>' : `<button class="btn main" data-mz="tpega" data-iid="m:${k}">Pegar</button>`}</div>`; }).join('')}
        ${(t.its || []).map(i => `<div class="rc-i">${Itens.quadro(i.k, i.r)}<span><b>${esc(nDe(i))}</b><small>${esc(Inventario.resumo(i.k, i.r).slice(0, 90))}</small></span>${esp(i.id) ? '<em>Pedido…</em>' : `<button class="btn main" data-mz="tpega" data-iid="${esc(i.id)}">Pegar</button>`}</div>`).join('')}
        ${vazio(t) ? '<p class="nt">Já levaram tudo.</p>' : ''}${logT(t)}</div>`; }).join('') || `<div class="cb-vazio">${I.ic('bau')}<p>Nenhum tesouro à vista.</p></div>`}
      ${ped.length ? '<p class="nt">O pedido chega ao inventário assim que o aplicativo do mestre responder; quem pediu primeiro leva.</p>' : ''}`;
  }

  /* ---------- toques (chamados por mesa.js, com a mesa aberta) ---------- */
  const tesDe = (m, b) => (m.tes || []).find(t => t.id === (b.closest('[data-tid]') || { dataset: {} }).dataset.tid);
  function toqueMestre(m, a, b) {
    if (a === 'tnovo') { (m.tes = m.tes || []).push({ id: I.nid(), n: '', txt: '', on: false, its: [], moe: {}, tot: {}, log: [] }); m.tes = m.tes.slice(-20); I.grava(m); I.render(); const e = document.querySelector('#me [data-rct=n]'); if (e) e.focus(); return true; }
    const t = tesDe(m, b); if (!t) return false; const pronto = () => { if (t.on) I.muda(m); else I.grava(m); I.render(); };
    if (a === 'tq') { const i = t.its.find(i => i.id === b.dataset.iid); if (i) { i.q = Math.max(0, Math.min(999, i.q + +b.dataset.n)); if (!i.q) t.its = t.its.filter(x => x !== i); pronto(); } return true; }
    if (a === 'tapaga') { if (!I.confirma('ta' + t.id)) return true; m.tes = m.tes.filter(x => x !== t); I.muda(m); I.render(); return true; }
    const poe = L => { for (const { k, r, q } of L) { const r2 = limpoItem(k, r); if (!r2) continue; const o = t.its.find(i => i.k === k && JSON.stringify(i.r) === JSON.stringify(r2)); if (o) o.q = Math.min(999, o.q + q); else t.its.push({ id: I.nid(), k, r: r2, q }); } t.its = t.its.slice(0, 60); pronto(); };
    if (a === 'tlivro') { Inventario.abrir('eq', '', { titulo: 'Pôr no tesouro', pega: poe }); return true; }
    if (a === 'tescreve') {
      const w = modal(`<h2 class="titulo">Escrever um item</h2><input id="teN" maxlength="80" placeholder="Nome do item" aria-label="Nome"><textarea id="teD" rows="3" maxlength="2000" placeholder="O que é e o que faz" aria-label="Descrição"></textarea><div class="g g3"><input id="teQ" type="number" inputmode="numeric" min="1" value="1" aria-label="Quantidade"><input id="teE" inputmode="decimal" placeholder="Espaços" aria-label="Espaços"><input id="teK" placeholder="Custo" aria-label="Custo"></div><div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="teOk">Pôr no tesouro</button></div>`), v = id => w.querySelector('#' + id).value.trim();
      w.querySelector('#teOk').onclick = () => { if (!v('teN')) return tt('Escreva o nome do item.'); const L = [{ k: 'eq', r: { n: v('teN'), d: v('teD'), e: v('teE'), k: v('teK') }, q: Math.max(1, num(v('teQ'))) }]; fecharModal(); poe(L); }; setTimeout(() => w.querySelector('#teN').focus(), 60); return true;
    }
    return false;
  }
  let espera = 0;
  document.addEventListener('input', e => {
    const el = e.target.closest('#me [data-rct]'), m = el && I && I.aberta('m'); if (!m) return; const t = tesDe(m, el), k = el.dataset.rct; if (!t) return;
    if (k === 'on') { t.on = el.checked; if (t.on) { t.t = Date.now(); t.tot = {}; for (const [c] of MO) t.tot[c] = num((t.moe || {})[c]); I.sis(m, `💰 ${t.n || 'Um tesouro'} foi encontrado.`); } I.muda(m, t.on ? { aviso: `💰 ${m.nome}: ${t.n || 'tesouro encontrado'}` } : undefined); tt(t.on ? 'O grupo já vê este tesouro.' : 'Escondido do grupo.'); return I.render(); }
    if (k.startsWith('m:')) { (t.moe = t.moe || {})[k.slice(2)] = num(el.value); (t.tot = t.tot || {})[k.slice(2)] = num(el.value); } else t[k] = el.value;
    clearTimeout(espera); espera = setTimeout(() => t.on ? I.muda(m) : I.grava(m), 900);
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-rcf]'); if (!el) return; const J = I.minhas().find(j => j.id === el.dataset.rcf); if (J) { J.fidR = el.value; J.at = Date.now(); I.guarda(); I.render(); } });
  function toqueJogador(J, a, b) {
    if (a === 'xpsoma') { const x = fichaDa(J); if (!x) return true; const q = somaDe(J, x); if (q) { const i = XP.info(x); tt(`+${mil(q)} XP em ${nomeDe(x)}.${i.pronto ? ' Pode subir de nível!' : ''}`); if (S === x && window.Retrato) Retrato.desenha(); } I.render(); return true; }
    if (a !== 'tpega') return false; const t = ((J.e || {}).tes || []).find(t => t.id === b.closest('[data-tid]').dataset.tid), iid = b.dataset.iid, x = fichaDa(J); if (!t) return true; if (!x) { tt('Crie um personagem para guardar o item.'); return true; }
    const mo = iid.startsWith('m:') && MO.find(([k]) => k === iid.slice(2)), i = !mo && t.its.find(i => i.id === iid), tem = mo ? num(t.moe[mo[0]]) : i ? i.q : 0; if (!tem) return true;
    const vai = q => { const p = { id: I.nid(), tid: t.id, iid, q, fid: x.id, n: mo ? `${mil(q)} ${mo[1]}` : i.r.n, t: Date.now() }; (J.peds = J.peds || []).push(p); J.peds = J.peds.slice(-20); J.at = Date.now(); I.guarda(); I.render();
      I.envia(J.mestre, { op: 'pega', mid: J.id, pid: p.id, tid: p.tid, iid, q, pers: nomeDe(x) }).then(() => tt(`Pedido enviado: ${p.n}.`)).catch(() => { J.peds = J.peds.filter(y => y !== p); I.guarda(); I.render(); tt('Sem conexão: o pedido não foi.'); }); };
    if (tem === 1) { vai(1); return true; }
    const n = Math.max(1, ((J.e || {}).jog || []).length), parte = mo ? Math.max(1, Math.min(tem, Math.floor(num((t.tot || {})[mo[0]] || tem) / n))) : 1;
    const w = modal(`<h2 class="titulo">${esc(mo ? 'Pegar ' + mo[2].toLowerCase() : i.r.n)}</h2><p class="nt c">Há ${mil(tem)}. Vai para ${esc(nomeDe(x))}.</p><input id="tpq" class="rt-qt" type="number" inputmode="numeric" min="1" max="${tem}" value="${parte}" aria-label="Quantidade"><div class="g g2">${mo && n > 1 ? `<button class="btn" data-tp="${parte}">Minha parte: ${mil(parte)}</button>` : '<button class="btn" data-tp="1">Só 1</button>'}<button class="btn" data-tp="${tem}">Tudo: ${mil(tem)}</button></div><div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="tpOk">Pegar</button></div>`);
    w.addEventListener('click', e => { const c = e.target.closest('[data-tp]'); if (c) w.querySelector('#tpq').value = c.dataset.tp; });
    w.querySelector('#tpOk').onclick = () => { const q = num(w.querySelector('#tpq').value); if (!q || q > tem) return tt(`Escolha de 1 a ${tem}.`); fecharModal(); vai(q); }; return true;
  }

  /* ---------- recados ---------- */
  /* no aparelho do mestre: atende na ordem de chegada; o mesmo pedido duas vezes recebe a mesma resposta */
  function pega(m, d, de, nome) {
    const pid = String(d.pid || '').slice(0, 40), iid = String(d.iid || ''); if (!pid) return false; const F = m.tped = m.tped || {}, t = (m.tes || []).find(t => t.id === d.tid), quer = Math.min(1e7, num(d.q)); let q = 0, k = '', r = null;
    if (F[pid]) { ({ q, k, r } = F[pid]); } else {
      if (t && t.on && quer) {
        const mo = iid.startsWith('m:') && MO.find(([c]) => c === iid.slice(2)), i = !mo && (t.its || []).find(i => i.id === iid);
        if (mo) { q = Math.min(quer, num((t.moe || {})[mo[0]])); if (q) { t.moe[mo[0]] -= q; k = 'm'; r = { m: mo[0] }; } } else if (i) { q = Math.min(quer, i.q); if (q) { i.q -= q; k = i.k; r = i.r; if (!i.q) t.its = t.its.filter(x => x !== i); } }
        if (q) { const o = `pegou ${mo ? mil(q) + ' ' + mo[1] : (q > 1 ? q + ' × ' : '') + r.n}`; (t.log = t.log || []).push({ n: String(d.pers || nome).slice(0, 40), o, t: Date.now() }); t.log = t.log.slice(-30); I.sis(m, `💰 ${nome} ${o}${t.n ? ' (' + t.n + ')' : ''}.`); }
      }
      F[pid] = { q, k, r, t: Date.now() }; const v = Object.entries(F); if (v.length > 60) m.tped = Object.fromEntries(v.sort((a, b) => b[1].t - a[1].t).slice(0, 60));
    }
    I.envia(de, { op: 'pegou', mid: m.id, pid, q, k, r: r ? JSON.stringify(r) : '' }).catch(() => {}); return true;
  }
  /* no aparelho do jogador: chegou a resposta */
  function pegou(J, d) {
    const p = (J.peds || []).find(p => p.id === d.pid); if (!p) return; J.peds = J.peds.filter(x => x !== p); const q = num(d.q); if (!q) return I.avisa(`💰 ${J.nome}: ${p.n} já tinha saído do tesouro.`);
    const x = minhas().find(x => x.id === p.fid) || fichaDa(J); let r; try { r = JSON.parse(d.r); } catch (e) { return; } if (!x || !r) return; let o = '';
    if (d.k === 'm') { const mo = MO.find(([c]) => c === r.m); if (!mo) return; XP.naFicha(x, () => { x.f['mo_' + mo[0]] = String((parseFloat(String(x.f['mo_' + mo[0]] || '0').replace(/\./g, '').replace(',', '.')) || 0) + q); }); o = `${mil(q)} ${mo[1]}`; }
    else { if (!LS[d.k] && d.k !== 'eq') return; const it = limpoItem(d.k, r); if (!it) return; XP.naFicha(x, () => { const l = x.l[d.k] || (x.l[d.k] = []); if (d.k === 'eq') l.push({ ...it, q: String(q), s: 'bolsa' }); else for (let i = 0; i < Math.min(q, 20); i++) l.push({ ...it, s: 'corpo' }); }); o = (q > 1 ? q + ' × ' : '') + it.n; }
    I.avisa(`💰 ${o} foi para ${nomeDe(x)}${q < p.q ? ' (era o que restava)' : ''}.`);
  }
  /* chegou estado novo da mesa: o que há de novo para mim? */
  function novidade(J, antes) {
    const va = new Set((antes.xps || []).map(x => x.id)), x = xpsDe(J).find(x => !va.has(x.id)); if (x) return `✨ ${J.nome}: +${mil(x.q)} XP${x.txt ? ' (' + x.txt + ')' : ''}. Some na ficha.`;
    const ta = new Set((antes.tes || []).map(t => t.id)), t = ((J.e || {}).tes || []).find(t => !ta.has(t.id)); return t ? `💰 ${J.nome}: ${t.n || 'um tesouro'} à vista. Pegue pela mesa.` : '';
  }
  window.Recompensa = { liga, publico, telaMestre, telaJogador, toqueMestre, toqueJogador, pega, pegou, novidade, janelaXp, xpJog, pendente, recebeXp, conta: J => xpsDe(J).length, tesouros: J => ((J.e || {}).tes || []).filter(t => !vazio(t)).length };
})();
