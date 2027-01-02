/* Rolar direto da ficha, desfazer e assistente de subida de nível (0.2.13).
   - Tocar no total de uma perícia, ataque (BBA), salvaguarda ou modificador de atributo rola 1d20 + esse total nos dados 3D, com o nome
     do teste. A iniciativa não é rolada (pedido do dono): o total é digitado no combate. Cada arma tem "Rolar ataque"; o resultado oferece "Rolar dano" com o dano dela.
   - Desfazer: cada grupo de edições (pausa de 0,7 s) vira um passo; o botão ↶ no cabeçalho volta o último (Ctrl+Z fora de um campo).
   - Assistente de nível: opcional (botão em Classes e níveis). Mostra o que muda (BBA, salvaguardas, graduações, características da
     classe no nível novo, dado de vida) e só aplica se você confirmar. */
(function () {
  'use strict';
  const num = t => { const m = String(t || '').replace('−', '-').match(/[-+]?\d+/); return m ? +m[0] : 0; };
  const rola = (rotulo, total, depois) => window.Dados3D && Dados3D.rolarCom({ pool: { d20: 1 }, mod: total, rotulo, depois });

  /* ---------- o que dá para tocar e rolar ---------- */
  const ROLAVEIS = [];
  SK.forEach(([n], i) => ROLAVEIS.push(['s_' + i, () => (n.endsWith('|') ? n.slice(0, -1) + (S.f['sn' + i] ? ' (' + S.f['sn' + i] + ')' : '') : n)]));
  BB.forEach(([n, , p]) => ROLAVEIS.push([p + '_t', () => 'Ataque ' + n.toLowerCase()]));
  SV.forEach(([n, , p]) => ROLAVEIS.push([p + '_t', () => 'Salvaguarda de ' + n]));
  AT.forEach(([k, n]) => ROLAVEIS.push(['m_' + k, () => 'Teste de ' + n]));
  const porId = new Map(ROLAVEIS);
  function marca() {
    porId.forEach((_, id) => { const e = document.getElementById(id); if (e && !e.classList.contains('rolavel')) { e.classList.add('rolavel'); e.setAttribute('role', 'button'); e.title = 'Tocar para rolar'; } });
  }
  /* dano: "1d8", "2d6+1", "1d4 + 1d6 Pf" → dados e modificador */
  function dano(txt) {
    const pool = {}; let mod = 0, achou = false;
    String(txt || '').replace(/(^|[^d\d])(1\d|20)\s*[-–—−]\s*20\b/g, '$1 ').replace(/[x×]\s*\d+/gi, ' ')   // "19–20" e "×2" são do crítico, não do dano
      .replace(/(\d*)\s*d\s*(\d+)/gi, (_, q, f) => { const t = 'd' + f; if (['d3', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'].includes(t)) { pool[t] = (pool[t] || 0) + (+q || 1); achou = true; } return ''; })
      .replace(/([+\-−–])\s*(\d+)(?!\s*d)/g, (_, s, n) => { mod += (s === '+' ? 1 : -1) * +n; return ''; });
    return achou ? { pool, mod } : null;
  }
  /* ataque com o dano a seguir; dm = o que soma no dano além do escrito na arma (Ataque Total) */
  function ataque(nome, atk, dn, dm = 0, rot = 'Ataque') {
    const d = dano(dn); rola(rot + ' · ' + nome, atk, d ? { pool: d.pool, mod: d.mod + dm, rotulo: 'Dano · ' + nome, botao: 'Rolar dano (' + dn + (dm ? ' ' + fm(dm) : '') + ')' } : null);
  }
  window.Rolagem = { ataque, dano };
  document.addEventListener('click', e => {
    if (document.body.classList.contains('ver') && !e.target.closest('.rolavel')) return;
    const r = e.target.closest && e.target.closest('.rolavel');
    if (r && porId.has(r.id)) { rola(porId.get(r.id)(), num(r.textContent)); return; }
    const a = e.target.closest && e.target.closest('[data-ra]');
    if (a) {
      const w = (S.l.arm || [])[+a.dataset.ra]; if (!w) return;
      ataque((w.n || 'Arma').trim(), String(w.b ?? '').trim() !== '' ? num(w.b) : ataqueAuto(w), w.d);
    }
  });

  /* ---------- desfazer ----------
     Cada passo guarda a ficha antes (a) e depois (d) do grupo de edições e volta só as partes que ele mudou: o que chegou de fora nesse meio
     tempo (a vida mexida no mapa, outro aparelho, o mestre) fica. `fecha()` antes e `base()` depois de uma mudança que não é do jogador. */
  const pilhas = {}; let base = null, baseId = null, grupo = 0;
  const foto = () => JSON.stringify(S, (k, v) => k === 'itim' ? undefined : v);   // as ilustrações dos itens não entram: pesam e não mudam
  function marcaDesfazer() {
    if (!S || !S.id || S.id === 'ver') return;
    if (baseId !== S.id) { baseId = S.id; base = null; }
    if (!grupo) { if (base) (pilhas[S.id] = pilhas[S.id] || []).push({ a: base, d: '' }); if (pilhas[S.id] && pilhas[S.id].length > 40) pilhas[S.id].shift(); }
    clearTimeout(grupo); grupo = setTimeout(() => { fecha(); botao(); }, 700);
    botao();
  }
  function fecha() { if (!grupo) return; clearTimeout(grupo); grupo = 0; if (!S || S.id !== baseId) return; base = foto(); const u = (pilhas[baseId] || []).at(-1); if (u && !u.d) u.d = base; }
  function novaBase() { if (!S || S.id === 'ver') return; fecha(); clearTimeout(grupo); grupo = 0; baseId = S.id; base = foto(); botao(); }
  function desfazer() {
    const p = pilhas[S.id]; if (!p || !p.length) return;
    if (VER) return; fecha();
    const u = p.pop(), antes = JSON.parse(u.a), depois = JSON.parse(u.d || foto()), id = S.id;
    if (JSON.stringify(antes.invRev)!==JSON.stringify(S.invRev)) return limpar(id);
    poePartes(S, antes, difPartes(antes, depois).filter(k => k !== 'pasta' && k !== 'camp')); S.atualizado = Math.max(Date.now(), (Number(S.atualizado) || 0) + 1);
    gravar(); if (window.Conta) Conta.touch(); preencher(); base = foto(); botao();
    tt('Alteração desfeita.');
  }
  const bt = document.createElement('button'); bt.id = 'desfazer'; bt.className = 'cbtn'; bt.title = 'Desfazer'; bt.setAttribute('aria-label', 'Desfazer a última alteração'); bt.hidden = true;
  bt.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  bt.addEventListener('click', desfazer);
  function botao() { bt.hidden = !(S && pilhas[S.id] && pilhas[S.id].length) || document.body.dataset.aba !== '0'; }
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.target.closest('input,textarea,select')) { e.preventDefault(); desfazer(); } });
  function limpar(id){
    delete pilhas[id];
    if(id===baseId){clearTimeout(grupo);grupo=0;base=S?.id===id?foto():null;}
    botao();
  }
  window.Desfazer = { marca: marcaDesfazer, desfazer, limpar, fecha, base: novaBase };

  /* ---------- subir de nível: o que o livro dá (a tela está em criar.js) ---------- */
  const CL = Object.fromEntries(CLS.map(c => [c.n, c]));
  const textos = o => typeof o === 'string' ? o : Array.isArray(o) ? o.map(textos).join(' ') : o && typeof o === 'object' ? Object.values(o).map(textos).join(' ') : '';
  const dadoVida = n => { const c = CL[n]; if (!c) return ''; const m = textos(c.s).replace(/[\u0000-\u001f]/g, ' ').match(/Dado de Vida:\s*(\d+d\d+)/); return m ? m[1] : ''; };
  /* "Pontos de Vida/Mana nos Níveis Superiores: 1d10 (ou 6) + mod..." -> dado, média do livro (arredondada para cima) e bônus fixo */
  const superior = (n, q) => { const c = CL[n]; if (!c) return null; const t = textos(c.s).replace(/[\u0000-\u001f]/g, ' ');
    const m = t.match(new RegExp('Pontos de ' + q + ' nos N[ií]veis Superiores:\\s*(\\d+)d(\\d+)(?:\\s*\\(ou\\s*(\\d+)\\))?\\s*(?:\\+\\s*(\\d+))?([^."]{0,40})', 'i'));
    if (!m) return null; const x = +m[1], y = +m[2];
    return { d: x + 'd' + y, x, y, media: m[3] ? +m[3] : x * Math.ceil((y + 1) / 2), fixo: +(m[4] || 0), con: /Constitui/i.test(m[5] || '') }; };
  const caracteristicas = (n, L) => { const c = CL[n]; const r = c && c.t && c.t.r && c.t.r[L - 1]; const t = r ? String(r[1] || '').replace(/^—$/, '').trim() : '', x = window.Usos ? Usos.novas(n, L) : [], f = (c && c.t.h || []).map((h, i) => [h, i]).filter(([h, i]) => i > 1 && !/^(BBA|FORT|REF|VON)$/.test(h) && L > 1 && c.t.r[L - 2][i] !== c.t.r[L - 1][i]).map(([h, i]) => h.charAt(0) + h.slice(1).toLowerCase() + ': ' + c.t.r[L - 1][i]); return [t, ...x, ...f].filter(Boolean).join(' · '); };
  window.Nivel = { superior, caracteristicas };   // usados por Subir de nível (criar.js, modo 'nivel')
  function botaoNivel() {
    const ca = document.querySelector('#fh [data-ca]');
    if (ca && !document.getElementById('nvbtn')) { const b = document.createElement('button'); b.id = 'nvbtn'; b.className = 'btn o'; b.type = 'button'; b.textContent = 'Subir de nível'; b.addEventListener('click', () => Criar.nivel()); ca.after(b); }
  }

  function inicia() {
    marca(); botaoNivel();
    const h = document.querySelector('header .cfgb, header [data-t="6"], #cfgbtn'); const cab = document.querySelector('header');
    if (cab && !bt.parentNode) (h ? h.parentNode.insertBefore(bt, h) : cab.appendChild(bt));
    base = S ? foto() : null; baseId = S && S.id; botao();
  }
  new MutationObserver(botao).observe(document.body, { attributes: true, attributeFilter: ['data-aba'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
