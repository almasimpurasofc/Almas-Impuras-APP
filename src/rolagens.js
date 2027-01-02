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

  /* ---------- assistente de subida de nível (opcional) ---------- */
  const CL = Object.fromEntries(CLS.map(c => [c.n, c]));
  const textos = o => typeof o === 'string' ? o : Array.isArray(o) ? o.map(textos).join(' ') : o && typeof o === 'object' ? Object.values(o).map(textos).join(' ') : '';
  const dadoVida = n => { const c = CL[n]; if (!c) return ''; const m = textos(c.s).replace(/[\u0000-\u001f]/g, ' ').match(/Dado de Vida:\s*(\d+d\d+)/); return m ? m[1] : ''; };
  /* "Pontos de Vida/Mana nos Níveis Superiores: 1d10 (ou 6) + mod..." -> dado, média do livro (arredondada para cima) e bônus fixo */
  const superior = (n, q) => { const c = CL[n]; if (!c) return null; const t = textos(c.s).replace(/[\u0000-\u001f]/g, ' ');
    const m = t.match(new RegExp('Pontos de ' + q + ' nos N[ií]veis Superiores:\\s*(\\d+)d(\\d+)(?:\\s*\\(ou\\s*(\\d+)\\))?\\s*(?:\\+\\s*(\\d+))?([^."]{0,40})', 'i'));
    if (!m) return null; const x = +m[1], y = +m[2];
    return { d: x + 'd' + y, x, y, media: m[3] ? +m[3] : x * Math.ceil((y + 1) / 2), fixo: +(m[4] || 0), con: /Constitui/i.test(m[5] || '') }; };
  const modDe = a => Math.floor(((nu(S.f[a + '_t']) || nu(S.f[a]) || 10) - 10) / 2);
  const caracteristicas = (n, L) => { const c = CL[n]; const r = c && c.t && c.t.r && c.t.r[L - 1]; const t = r ? String(r[1] || '').replace(/^—$/, '').trim() : '', x = window.Usos ? Usos.novas(n, L) : [], f = (c && c.t.h || []).map((h, i) => [h, i]).filter(([h, i]) => i > 1 && !/^(BBA|FORT|REF|VON)$/.test(h) && L > 1 && c.t.r[L - 2][i] !== c.t.r[L - 1][i]).map(([h, i]) => h.charAt(0) + h.slice(1).toLowerCase() + ': ' + c.t.r[L - 1][i]); return [t, ...x, ...f].filter(Boolean).join(' · '); };
  const totalNivel = () => S.cls.reduce((a, c) => a + (Math.floor(nu(c.l)) || 0), 0);
  function simula(i, nova) {
    const antes = csum() || [0, 0, 0, 0], guarda = JSON.stringify(S.cls);
    if (nova) S.cls.push({ n: nova, l: '1' }); else S.cls[i].l = String((Math.floor(nu(S.cls[i].l)) || 0) + 1);
    const depois = csum() || [0, 0, 0, 0]; S.cls = JSON.parse(guarda);
    return { antes, depois };
  }
  function assistente() {
    const ops = S.cls.map((c, i) => [i, c.n]).filter(([, n]) => n);
    const outras = CLS.map(c => c.n).filter(n => !S.cls.some(c => c.n === n));
    modal(`<h2 class="titulo">Subir de nível</h2><p class="nt">Opcional: um ajudante que mostra o que muda. Nada é alterado até você confirmar.</p>
      <label>Em qual classe?</label><select id="nvcl">${ops.map(([i, n]) => `<option value="${i}">${esc(n)} (nível ${Math.floor(nu(S.cls[i].l)) || 0} → ${(Math.floor(nu(S.cls[i].l)) || 0) + 1})</option>`).join('')}${outras.length ? `<optgroup label="Nova classe (multiclasse)">${outras.map(n => `<option value="+${esc(n)}">${esc(n)} (nível 1)</option>`).join('')}</optgroup>` : ''}</select>
      <div id="nvres" class="nv-res"></div>
      <div class="g g2" style="margin-top:12px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="nvok">Subir de nível</button></div>`);
    const mostra = () => {
      const v = $('#nvcl').value, nova = v.startsWith('+') ? v.slice(1) : null, i = nova ? -1 : +v, n = nova || S.cls[i].n;
      const L = nova ? 1 : (Math.floor(nu(S.cls[i].l)) || 0) + 1, { antes, depois } = simula(i, nova);
      const lin = (r, a, b) => `<div class="nv-l"><span>${r}</span><b>${a}</b><i>→</i><b class="${a !== b ? 'muda' : ''}">${b}</b></div>`;
      const intM = Math.floor(((ok(S.f.int) ? +S.f.int : 10) - 10) / 2), gd = (GD[n] || 0) + intM, dv = dadoVida(n), car = caracteristicas(n, L);
      $('#nvres').innerHTML = lin('Nível total', totalNivel(), totalNivel() + 1) + lin('BBA', fm(antes[0]), fm(depois[0])) + lin('Fortitude', fm(antes[1]), fm(depois[1])) + lin('Reflexo', fm(antes[2]), fm(depois[2])) + lin('Vontade', fm(antes[3]), fm(depois[3]))
        + `<div class="nv-l"><span>Graduações de perícia</span><b class="muda">+${Math.max(0, gd)}</b></div>`
        + (car && car !== '–' ? `<p class="nv-car"><span>Novo no ${L}º nível de ${esc(n)}</span>${esc(car)}</p>` : '')
        + pvpm(n, dv);
    };
    /* PV e PM do nível: média do dado (arredondada para cima, como o livro) somada na ficha, ou rolar */
    let ganho = null, vig = 0, fio = 0;
    const pvpm = (n, dv) => {
      const v = superior(n, 'Vida') || (dv ? (() => { const [x, y] = dv.split('d').map(Number); return { d: dv, x, y, media: x * Math.ceil((y + 1) / 2), fixo: 0, con: true }; })() : null), m = superior(n, 'Mana');
      const pv = v ? Math.max(1, v.media + v.fixo + (v.con ? modDe('con') : 0)) : 0, pm = m ? Math.max(0, m.media + m.fixo + (m.con ? modDe('con') : 0)) : 0;
      if (Regras.tem('Vigoroso') && totalNivel() >= 3) vig = 1; else vig = 0;   // Vigoroso: +1 por Dado de Vida além do terceiro
      { const q = totalNivel() + 1; fio = Regras.origem('Prodígio Arcano') && q % 2 === 0 && q <= 10 ? 1 : 0; }   // Fio de Mana Maior: +1 PM no 2º, 4º, 6º, 8º e 10º
      ganho = { pv: pv + vig, pm: pm + fio };
      if (!v && !m) return '';
      const usa = localStorage['ficha:nvmedia'] !== '0';
      const fm2 = (o, k) => o ? `${o.d}${o.fixo ? ' + ' + o.fixo : ''}${o.con ? ' + mod. CON (' + fm(modDe('con')) + ')' : ''}` : '';
      return `<div class="nv-pvpm"><label class="nv-media"><input type="checkbox" id="nvmedia" ${usa ? 'checked' : ''}> Usar a média dos dados (arredondada para cima) e somar na ficha</label>
        ${v ? `<div class="nv-l"><span>PV máximos · ${fm2(v)}${vig ? ' + 1 (Vigoroso)' : ''}</span><b class="muda">+${pv + vig}</b><button class="btn o nv-pv" data-nvpv="${v.d}" data-nvk="pv" data-nvf="${v.fixo}" data-nvc="${v.con ? 1 : 0}">Rolar</button></div>` : ''}
        ${m ? `<div class="nv-l"><span>PM máximos · ${fm2(m)}${fio ? ' + 1 (Fio de Mana Maior)' : ''}</span><b class="muda">+${pm + fio}</b><button class="btn o nv-pv" data-nvpv="${m.d}" data-nvk="pm" data-nvf="${m.fixo}" data-nvc="${m.con ? 1 : 0}">Rolar</button></div>` : ''}
        <p class="nt">Média: ${v ? `d${v.y} = ${Math.ceil((v.y + 1) / 2)}` : ''}${v && m ? ' · ' : ''}${m ? `d${m.y} = ${Math.ceil((m.y + 1) / 2)}` : ''}. Desmarque para rolar e anotar você mesmo.</p></div>`;
    };
    $('#nvcl').onchange = mostra; mostra();
    $('#nvres').onclick = e => { const b = e.target.closest('[data-nvpv]'); if (!b) return; const m = b.dataset.nvpv.match(/(\d+)d(\d+)/), d = b.dataset;
      Dados3D.rolarCom({ pool: { ['d' + m[2]]: +m[1] }, mod: (+d.nvf || 0) + (d.nvc === '1' ? modDe('con') : 0), rotulo: d.nvk === 'pm' ? 'Pontos de mana do nível' : 'Pontos de vida do nível' }); };
    $('#nvres').onchange = e => { if (e.target.id === 'nvmedia') localStorage['ficha:nvmedia'] = e.target.checked ? '1' : '0'; };
    $('#nvok').onclick = () => {
      const v = $('#nvcl').value;
      if (v.startsWith('+')) { S.cls = S.cls.filter(c => c.n); S.cls.push({ n: v.slice(1), l: '1' }); trocaClasse(''); }
      else S.cls[+v].l = String((Math.floor(nu(S.cls[+v].l)) || 0) + 1);
      let extra = '';
      if (ganho && $('#nvmedia') && $('#nvmedia').checked) {
        const soma = (k, q) => { if (!q) return; for (const c of [k + 'm', k]) { const atual = nu(S.f[c]); S.f[c] = String((atual || 0) + q); const el = document.querySelector(`[data-f="${c}"]`); if (el) el.value = S.f[c]; } };
        soma('pv', ganho.pv); soma('pm', ganho.pm);
        extra = ` +${ganho.pv} PV${ganho.pm ? ` e +${ganho.pm} PM` : ''} (média).`;
      }
      save(); rc(); upd(); fecharModal(); tt('Subiu de nível!' + (extra || ' Confira os PV e as graduações novas.'));
    };
  }
  function botaoNivel() {
    const ca = document.querySelector('#fh [data-ca]');
    if (ca && !document.getElementById('nvbtn')) { const b = document.createElement('button'); b.id = 'nvbtn'; b.className = 'btn o'; b.type = 'button'; b.textContent = 'Subir de nível (assistente)'; b.addEventListener('click', assistente); ca.after(b); }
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
