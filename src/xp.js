/* Experiência (0.42.0, pedido do dono): S.f.xp = total ('' = nunca anotado) e S.xph = histórico [{id,t,q,txt}] (os últimos 40).
   Tabela 3–1 do livro: vale o nível total do personagem. Nada sobe sozinho: com o XP do próximo nível, a linha avisa e abre o assistente.
   Quem já tem nível e nunca anotou XP começa do mínimo do nível atual quando recebe a primeira vez (base).
   XP.linha() é a faixa da seção Combate (retrato.js) e do cartão Classes e níveis (#xpx). O XP dado pelo mestre chega por recompensas.js. */
(function () {
  'use strict';
  const TAB = [0, 1000, 3000, 6000, 10000, 15000, 23000, 34000, 50000, 71000];
  const num = v => { const n = parseInt(String(v ?? '').replace(/[^\d-]/g, ''), 10); return isNaN(n) ? 0 : n; }, mil = n => Math.round(n).toLocaleString('pt-BR');
  const tem = x => String((x.f || {}).xp ?? '').trim() !== '', nv = x => Math.max(1, Math.min(10, nivelDe(x) || 1)), base = x => tem(x) ? Math.max(0, num(x.f.xp)) : TAB[nv(x) - 1];
  const nivel = xp => TAB.reduce((n, v, i) => xp >= v ? i + 1 : n, 1);
  function info(x) {
    const xp = base(x), n = nv(x), prox = TAB[n], de = TAB[n - 1];
    return { xp, tem: tem(x), nv: n, prox: prox === undefined ? null : prox, falta: prox === undefined ? 0 : Math.max(0, prox - xp), pronto: n < 10 && nivel(xp) > n, p: prox === undefined ? 1 : Math.max(0, Math.min(1, (xp - de) / (prox - de))) };
  }
  const texto = i => i.prox === null ? 'Nível máximo' : i.pronto ? `Pode subir para o ${i.nv + 1}º nível` : i.tem ? `Faltam ${mil(i.falta)} para o ${i.nv + 1}º nível` : `${i.nv + 1}º nível com ${mil(i.prox)}`;
  const soLe = () => VER && !VER.ed;
  /* muda uma ficha do banco, aberta ou não */
  function naFicha(x, f) { if (!x || S === x && soLe()) return false; f(x); if (S === x) { save(); if (VER) upd(); else preencher(); return true; } x.atualizado = Math.max(Date.now(), (+x.atualizado || 0) + 1); gravar(); if (window.Conta) Conta.touch(); if (x.vis && window.Amigos) Amigos.mudou(x); return true; }
  function soma(x, q, txt, id) {
    if (!x || !q || id && (x.xph || []).some(h => h.id === id)) return false;
    return naFicha(x, () => { const a = base(x), n = Math.max(0, a + Math.round(q)); x.f.xp = String(n); (x.xph = x.xph || []).push({ id: id || uid(), t: Date.now(), q: n - a, txt: String(txt || '').slice(0, 120) }); x.xph = x.xph.slice(-40); });
  }
  function linha() {
    const i = info(S), le = soLe(), pend = !VER && window.Recompensa ? Recompensa.pendente(S) : null;
    return `<div class="xp${i.pronto ? ' pronto' : ''}"><button type="button" class="xp-b" data-xp="abre"${le ? ' disabled' : ''} aria-label="Experiência: ${mil(i.xp)} XP. ${esc(texto(i))}"><span class="xp-t"><b>${i.tem ? mil(i.xp) : '—'}<small> XP</small></b><span>${esc(texto(i))}</span></span><i class="xp-l"><i style="width:${(i.p * 100).toFixed(1)}%"></i></i></button>${pend ? `<button type="button" class="btn main" data-xp="recebe">+${mil(pend.q)} XP</button>` : i.pronto && !le ? '<button type="button" class="btn main" data-xp="sobe">Subir</button>' : ''}</div>`;
  }
  function abrir() {
    if (soLe()) return; const x = S;
    const corpo = () => { const i = info(x), h = (x.xph || []).slice().reverse(); return `<h2 class="titulo">Experiência</h2>
      <div class="xp-g"><b>${i.tem ? mil(i.xp) : '—'}</b><small>${esc(nomeDe(x))} · nível ${i.nv}</small><i class="xp-l"><i style="width:${(i.p * 100).toFixed(1)}%"></i></i><span>${esc(texto(i))}</span></div>
      ${i.pronto ? '<button type="button" class="btn main lg" data-xpj="sobe">Subir de nível</button>' : ''}
      <div class="xp-s"><input id="xpq" type="number" inputmode="numeric" placeholder="Quanto?" aria-label="Quantidade de XP"><input id="xpt" maxlength="120" placeholder="Por quê? (opcional)" aria-label="Motivo"><button type="button" class="btn main" data-xpj="soma">Somar</button></div>
      ${i.tem ? '' : `<p class="nt">Nenhum XP anotado ainda. Ao somar, a conta parte do mínimo do nível ${i.nv} (${mil(TAB[i.nv - 1])}).</p>`}
      <details class="xp-tot"><summary>Escrever o total</summary><div class="g g2"><input id="xpn" type="number" inputmode="numeric" min="0" value="${i.tem ? i.xp : TAB[i.nv - 1]}" aria-label="Total de XP"><button type="button" class="btn" data-xpj="total">Guardar total</button></div></details>
      ${h.length ? `<div class="xp-h">${h.slice(0, 12).map((e, k) => `<div><b>${e.q > 0 ? '+' : '−'}${mil(Math.abs(e.q))}</b><span>${esc(e.txt || 'Sem motivo')}<small>${new Date(e.t).toLocaleDateString('pt-BR')}</small></span>${k ? '' : '<button type="button" data-xpj="tira" aria-label="Desfazer este XP">Desfazer</button>'}</div>`).join('')}</div>` : ''}
      <button class="btn o lg" data-fecha>Fechar</button>`; };
    const m = modal(corpo()), cx = m.querySelector('.mbox'), refaz = () => { cx.innerHTML = corpo(); };
    m.addEventListener('click', e => {
      const b = e.target.closest('[data-xpj]'); if (!b) return; const a = b.dataset.xpj;
      if (a === 'sobe') { fecharModal(); return sobe(); }
      if (a === 'soma') { const q = num(m.querySelector('#xpq').value); if (!q) { tt('Digite quanto XP.'); return m.querySelector('#xpq').focus(); } const antes = info(x).pronto; soma(x, q, m.querySelector('#xpt').value.trim()); refaz(); tt(info(x).pronto && !antes ? 'Pode subir de nível!' : `${q > 0 ? '+' : '−'}${mil(Math.abs(q))} XP.`); }
      if (a === 'total') { const v = Math.max(0, num(m.querySelector('#xpn').value)); naFicha(x, () => { x.f.xp = String(v); }); refaz(); tt('Total guardado.'); }
      if (a === 'tira') { const h = (x.xph || []).at(-1); if (h) { naFicha(x, () => { x.xph.pop(); x.f.xp = String(Math.max(0, num(x.f.xp) - h.q)); if (h.mid) x.xpt = (x.xpt || []).concat(h.id).slice(-20); }); refaz(); } }
    });
  }
  const sobe = () => { const b = document.getElementById('nvbtn'); if (b) b.click(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-xp]'); if (!b) return; const a = b.dataset.xp; if (a === 'abre') abrir(); else if (a === 'sobe') sobe(); else if (a === 'recebe') Recompensa.recebeXp(S); });
  function desenha() { const d = document.getElementById('xpx'); if (d && S) { const h = linha(); if (d.dataset.h !== h) { d.innerHTML = h; d.dataset.h = h; } } }
  const upd0 = upd; upd = function () { const r = upd0.apply(this, arguments); desenha(); return r; };
  window.XP = { TAB, info, soma, linha, texto, abrir, naFicha, mil, desenha };
})();
