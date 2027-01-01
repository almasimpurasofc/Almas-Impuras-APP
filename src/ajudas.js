/* Ajudas da ficha (0.9.0). Cada uma liga e desliga em Configurações › Ajudas da ficha (Config.aj):
   - dado: o botão do dado some enquanto a página rola (body.rolando);
   - colunas: em tela larga (≥ 900 px, ou celular deitado ≥ 700 px) html.larga; a ficha vai para 2 colunas (.fcol), equilibradas pela altura;
   - resumo: faixa fixa #resumo sob o cabeçalho com PV, PM, CA, iniciativa e deslocamento quando o cartão de vida sai da tela;
   - atalhos: #ajbar antes da ficha, um botão por cartão + abrir/fechar tudo;
   - barras: barras de PV e PM no cartão "Vida, Mana, Defesa e Outros" (.vbar);
   - confere: botão "Conferir ficha" (o que falta ou sobra), com o número de pontos a ver. */
(function () {
  'use strict';
  const on = k => !window.Config || !Config.aj || Config.aj(k);
  const fh = document.getElementById('fh'); if (!fh) return;
  const header = document.querySelector('header');
  const numero = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : null; };
  const nomeCard = d => { if (d.dataset.nome) return d.dataset.nome; const h = d.querySelector(':scope > summary h2'); return h ? h.textContent.trim() : ''; };
  // ordem original dos cartões (as colunas mudam a ordem no DOM)
  const CARDS = [...fh.querySelectorAll(':scope > details.card')];
  CARDS.forEach((d, i) => { d.dataset.i = i; d.dataset.nome = nomeCard(d); });   // o nome fica guardado: na ficha de jogo o título do cartão de vida muda
  const vida = CARDS.find(d => nomeCard(d) === 'Vida, Mana, Defesa e Outros');

  /* ---------- 1. dado some ao rolar ---------- */
  let tRola = 0;
  addEventListener('scroll', () => {
    if (on('dado')) { document.body.classList.add('rolando'); clearTimeout(tRola); tRola = setTimeout(() => document.body.classList.remove('rolando'), 650); }
    pedeResumo();
  }, { passive: true });

  /* ---------- 2. duas colunas ---------- */
  const mq = matchMedia('(min-width: 900px), (orientation: landscape) and (min-width: 700px)');
  let cols = null, pendente = false;
  function colunas() {
    const larga = mq.matches && on('colunas');
    document.documentElement.classList.toggle('larga', larga);
    if (!larga) { if (cols) { CARDS.forEach(d => fh.appendChild(d)); cols.forEach(c => c.remove()); cols = null; } return; }
    if (!document.getElementById('t0').classList.contains('on')) { pendente = true; return; }
    pendente = false;
    if (!cols) { cols = [0, 1].map(() => { const c = document.createElement('div'); c.className = 'fcol'; fh.appendChild(c); return c; }); }
    const [L, R] = cols;
    CARDS.forEach(d => fh.appendChild(d)); // tira das colunas, mantendo a ordem
    const inv = document.body.dataset.modo === 'itens';   // página Equipamentos: armas e armaduras à esquerda, inventário à direita
    CARDS.forEach(d => { (inv && d.dataset.eqs ? d.dataset.eqs === 'eq' ? R : L : L.offsetHeight <= R.offsetHeight + 40 ? L : R).appendChild(d); });
  }
  mq.addEventListener ? mq.addEventListener('change', colunas) : mq.addListener(colunas);
  new MutationObserver(() => { if (document.body.dataset.aba === '0' && pendente) colunas(); pedeResumo(); }).observe(document.body, { attributes: true, attributeFilter: ['data-aba', 'data-modo'] });   // sair da ficha também esconde a faixa: em página curta não há rolagem que a tire, e ela cobria o topo do Sistema

  /* ---------- 3. resumo fixo ---------- */
  const resumo = document.createElement('div'); resumo.id = 'resumo'; resumo.hidden = true; resumo.setAttribute('role', 'button');
  document.body.appendChild(resumo);
  const barra = (a, m, t, cls) => { const pct = m ? Math.max(0, Math.min(100, a / m * 100)) : 0, pt = m && t ? Math.min(100 - pct, t / m * 100) : 0;
    return `<span class="rb ${cls}"><i style="width:${pct}%"></i>${pt ? `<em style="left:${pct}%;width:${pt}%"></em>` : ''}</span>`; };
  const campo = k => { const e = fh.querySelector(`[data-f="${k}"]`); return e ? (e.value || e.placeholder || '') : (S.f[k] || ''); };
  function vals() {
    const pv = numero(S.f.pv), pvm = numero(S.f.pvm), pvt = numero(S.f.pvt) || 0, pm = numero(S.f.pm), pmm = numero(S.f.pmm), pmt = numero(S.f.pmt) || 0;
    return { pv, pvm, pvt, pm, pmm, pmt };
  }
  function desenhaResumo() {
    const v = vals(), txt = (a, m) => (a == null ? '–' : a) + (m != null ? ' / ' + m : '');
    resumo.innerHTML = `<div class="rs-in"><span class="rs-v"><small>PV</small><b>${txt(v.pv, v.pvm)}${v.pvt ? ` <i>+${v.pvt}</i>` : ''}</b>${barra(v.pv || 0, v.pvm, v.pvt, 'pv')}</span>
      <span class="rs-v"><small>PM</small><b>${txt(v.pm, v.pmm)}${v.pmt ? ` <i>+${v.pmt}</i>` : ''}</b>${barra(v.pm || 0, v.pmm, v.pmt, 'pm')}</span>
      <span class="rs-n"><small>CA</small><b>${esc(campo('ca') || '–')}</b></span><span class="rs-n"><small>Inic.</small><b>${esc(campo('ini') || fm(Regras.ini()) || '–')}</b></span><span class="rs-n"><small>Desl.</small><b>${esc(campo('desl') || '–')}</b></span>
      ${on('atalhos') ? '<button type="button" class="rs-at" data-rsat aria-label="Seções da ficha">☰</button>' : ''}</div>`;
  }
  let rq = 0;
  function pedeResumo() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; posResumo(); }); }
  function posResumo() {
    const hb = header ? header.getBoundingClientRect().bottom : 0;
    const ref = window.Retrato ? Retrato.ref() : vida;   // na ficha de jogo, os orbes
    const r = ref && ref.getBoundingClientRect(), passou = r && (r.height ? r.bottom < hb + 4 : scrollY > 60);   // na página Itens os orbes não estão na tela: só depois de rolar
    const mostra = on('resumo') && passou && document.body.dataset.aba === '0' && !document.documentElement.classList.contains('em-sessao');
    resumo.style.top = Math.round(hb) + 'px';
    if (mostra && resumo.hidden) desenhaResumo();
    resumo.hidden = !mostra;
    if (!mostra) fechaMenu();
  }
  resumo.addEventListener('click', e => {
    if (e.target.closest('[data-rsat]')) { menu.hidden ? abreMenu() : fechaMenu(); return; }
    if (window.Retrato && !Retrato.editando()) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (vida) { vida.open = true; vai(vida); }
  });
  const menu = document.createElement('div'); menu.id = 'rsmenu'; menu.hidden = true; document.body.appendChild(menu);
  function abreMenu() { menu.innerHTML = chips(); menu.style.top = (resumo.getBoundingClientRect().bottom + 4) + 'px'; menu.hidden = false; }
  function fechaMenu() { menu.hidden = true; }
  menu.addEventListener('click', e => { const b = e.target.closest('[data-aji]'); if (b) { fechaMenu(); irPara(+b.dataset.aji); } });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#rsmenu,#resumo')) fechaMenu(); });

  /* ---------- 4. atalhos ---------- */
  const ajbar = document.createElement('div'); ajbar.id = 'ajbar'; fh.parentNode.insertBefore(ajbar, fh);
  const visiveis = () => CARDS.filter(d => d.offsetParent !== null || getComputedStyle(d).display !== 'none').filter(d => !d.hidden && getComputedStyle(d).display !== 'none');
  const chips = () => visiveis().map(d => `<button type="button" data-aji="${d.dataset.i}">${esc(nomeCard(d))}</button>`).join('');
  let chave = '';
  function desenhaBar() {
    const a = on('atalhos'), c = on('confere');
    ajbar.hidden = !a && !c;
    const k = a + '|' + c + '|' + visiveis().map(d => d.dataset.i).join(',');
    if (k === chave) return; chave = k;
    ajbar.innerHTML = (a ? `<div class="aj-ch">${chips()}</div>` : '') +
      `<div class="aj-bt">${a ? '<button type="button" class="btn o" data-ajx="abre">Abrir tudo</button><button type="button" class="btn o" data-ajx="fecha">Fechar tudo</button>' : ''}${c ? '<button type="button" class="btn o aj-cf" data-ajx="confere">✓ Conferir ficha <i id="ajcn" hidden></i></button>' : ''}</div>`;
    contaConf();
  }
  const altTopo = () => (header ? header.getBoundingClientRect().bottom : 0) + (on('resumo') ? 52 : 0) + 6;
  function vai(d) { const y = d.getBoundingClientRect().top + scrollY - altTopo(); scrollTo({ top: Math.max(0, y), behavior: Config && Config.calmo && Config.calmo() ? 'auto' : 'smooth' }); }
  function irPara(i) { const d = CARDS[i]; if (!d) return; if (window.Retrato && !Retrato.editando()) Retrato.modo('editar', true); d.open = true; setTimeout(() => vai(d), 30); }
  ajbar.addEventListener('click', e => {
    const c = e.target.closest('[data-aji]'); if (c) { irPara(+c.dataset.aji); return; }
    const b = e.target.closest('[data-ajx]'); if (!b) return;
    if (b.dataset.ajx === 'abre' || b.dataset.ajx === 'fecha') { const ab = b.dataset.ajx === 'abre'; CARDS.forEach(d => { d.dataset.semAnim = '1'; d.open = ab; }); setTimeout(() => { CARDS.forEach(d => delete d.dataset.semAnim); colunas(); }, 50); }
    if (b.dataset.ajx === 'confere') conferir();
  });

  /* ---------- 5. barras de PV e PM ---------- */
  let vbar = null;
  function desenhaBarras() {
    if (!vida) return;
    if (!on('barras')) { if (vbar) { vbar.remove(); vbar = null; } return; }
    if (!vbar) { vbar = document.createElement('div'); vbar.className = 'vbar'; vida.querySelector(':scope > summary').after(vbar); }
    const v = vals(), linha = (n, a, m, t, cls) => `<div class="vb"><span>${n}</span>${barra(a || 0, m, t, cls)}<b>${a == null ? '–' : a}${m != null ? ' / ' + m : ''}${t ? ` <i>+${t}</i>` : ''}</b></div>`;
    vbar.innerHTML = linha('PV', v.pv, v.pvm, v.pvt, 'pv') + linha('PM', v.pm, v.pmm, v.pmt, 'pm');
  }

  /* ---------- 12. conferência ---------- */
  function pontos() {
    const r = [], f = S.f, add = (nv, txt, card) => r.push({ nv, txt, card });
    const cardDe = n => { const d = CARDS.find(x => nomeCard(x) === n); return d ? +d.dataset.i : null; };
    if (!(f.nome || '').trim()) add('aviso', 'O personagem ainda não tem nome.', cardDe('Personagem'));
    if (!(f.raca || '').trim()) add('aviso', 'Escolha a raça.', cardDe('Personagem'));
    const cls = (S.cls || []).filter(c => c.n && Math.floor(nu(c.l)) >= 1);
    if (!cls.length) add('aviso', 'Nenhuma classe com nível ainda.', cardDe('Classes e níveis'));
    const semAt = AT.filter(([k]) => !ok(f[k])).map(([, n]) => n);
    if (semAt.length) add('aviso', 'Atributos vazios: ' + semAt.join(', ') + ' (contam como 10).', cardDe('Atributos'));
    const v = vals();
    if (v.pvm == null) add('aviso', 'Preencha os PV máximos.', cardDe('Vida, Mana, Defesa e Outros'));
    else if (v.pv != null && v.pv > v.pvm) add('erro', `PV atuais (${v.pv}) acima do máximo (${v.pvm}). Os PV temporários vão no campo deles.`, cardDe('Vida, Mana, Defesa e Outros'));
    if (v.pmm != null && v.pm != null && v.pm > v.pmm) add('erro', `PM atuais (${v.pm}) acima do máximo (${v.pmm}).`, cardDe('Vida, Mana, Defesa e Outros'));
    if (!ok(f.ca)) add('aviso', 'Preencha a Classe de Armadura.', cardDe('Vida, Mana, Defesa e Outros'));
    // graduações
    const gr = numero((document.getElementById('gr_r') || {}).textContent);
    if (gr != null && gr > 0) add('aviso', `Sobram ${gr} graduação(ões) de perícia para distribuir.`, cardDe('Perícias'));
    if (gr != null && gr < 0) add('erro', `Foram gastas ${-gr} graduação(ões) a mais do que você tem.`, cardDe('Perícias'));
    // espaços
    if (typeof SPC !== 'undefined') SPC.forEach(([k, n]) => {
      const m = smax(k); let u = 0;
      ['arm', 'arv', 'eq'].forEach(t => (S.l[t] || []).forEach(x => { if (locDe(t, x) === k) u += espDe(t, x); }));
      if (u > m + 1e-9) add('erro', `${n}: ${String(+u.toFixed(1)).replace('.', ',')} espaços ocupados, o máximo é ${m}.`, cardDe('Equipamentos'));
    });
    // foco elemental
    if (typeof nvEl === 'function' && nvEl() > 0 && typeof focoUso === 'function' && focoUso() > nvEl()) add('erro', `Foco Elemental: ${focoUso()} categorias usadas, o máximo é ${nvEl()}.`, cardDe('Foco Elemental'));
    return r;
  }
  function contaConf() {
    const el = document.getElementById('ajcn'); if (!el) return;
    let n = 0; try { n = pontos().filter(p => p.nv !== 'info').length; } catch (e) { n = 0; }
    el.textContent = n; el.hidden = !n;
  }
  function conferir() {
    const L = pontos(), ord = { erro: 0, aviso: 1, info: 2 }; L.sort((a, b) => ord[a.nv] - ord[b.nv]);
    const m = modal(`<h2 class="titulo">Conferência da ficha</h2><p class="nt c">${esc(nomeDe(S))}</p>
      ${L.length ? `<div class="cf-l">${L.map((p, i) => `<div class="cf ${p.nv}"><span>${p.nv === 'erro' ? '✕' : p.nv === 'aviso' ? '!' : 'i'}</span><p>${esc(p.txt)}</p>${p.card != null ? `<button type="button" class="btn o" data-cfi="${p.card}">Ir</button>` : ''}</div>`).join('')}</div>` : '<p class="cf-ok">✓ Tudo certo: nada faltando ou sobrando.</p>'}
      <p class="nt">É só um lembrete: nada é mudado sozinho. Dá para desligar em Configurações › Ajudas da ficha.</p><button class="btn main lg" data-fecha>Fechar</button>`);
    m.addEventListener('click', e => { const b = e.target.closest('[data-cfi]'); if (b) { fecharModal(); irPara(+b.dataset.cfi); } });
  }

  /* ---------- atualiza tudo ---------- */
  let tc = 0;
  function atualiza() {
    desenhaBarras(); desenhaBar();
    if (!resumo.hidden) desenhaResumo();
    clearTimeout(tc); tc = setTimeout(contaConf, 400);
  }
  const upd0 = upd; upd = function () { const r = upd0.apply(this, arguments); try { atualiza(); } catch (e) { /* ajuda não pode quebrar a ficha */ } return r; };
  document.addEventListener('ficha:aj', () => { chave = ''; if (!on('dado')) document.body.classList.remove('rolando'); colunas(); atualiza(); posResumo(); });
  const cores = () => document.documentElement.classList.toggle('sem-cores', !on('cores'));
  document.addEventListener('ficha:aj', cores); cores();
  colunas(); atualiza();
  window.Ajudas = { colunas, conferir, pontos, irPara };
})();
