/* Interface "Retrato vivo" (0.22.0, aprovada pelo dono): a ficha durante o jogo.
   - #rt, antes dos cartões: foto do jogador (S.foto; nunca a arte do livro), orbes de PV e PM, CA/iniciativa/deslocamento/percepção,
     seções (Combate, Perícias, Magias, Itens, Talentos, História) e o que se usa na mesa em cada uma (#rtsec).
   - Os cartões de sempre (#fh) continuam os mesmos: cada seção mostra os seus (GRUPO); os outros ganham .rt-fora. Nada foi tirado.
   - O lápis do cabeçalho (#rtlapis) troca para a ficha completa: body[data-modo=editar], todos os cartões na ordem do dono, com atalhos e
     conferência. O modo fica no aparelho (ficha:modo) e personagem novo já abre em editar.
   - Navegação: Início, Ficha, Magias, Mestre e Mais (Sistema, Amigos, Mapa, Configurações, Conta).
   Nada é rolado sozinho: só quando a pessoa toca em um total, como na ficha completa. */
(function () {
  'use strict';
  const fh = document.getElementById('fh'), t0 = document.getElementById('t0'); if (!fh || !t0) return;
  const CARDS = [...fh.querySelectorAll('details.card')], nomeCard = d => { if (d.dataset.nome) return d.dataset.nome; const h = d.querySelector(':scope > summary h2'); return h ? h.textContent.trim() : ''; };
  const num = v => { const n = parseFloat(String(v ?? '').replace('−', '-').replace(',', '.')); return isNaN(n) ? 0 : n; };
  const soLe = () => VER && !VER.ed;
  const P = {
    espada: 'M20.5 3.5l-1 5L10 18l-4-4 9.500-9.500zM4 12l8 8M7 17l-4 4', arco: 'M6 3c10 3 12 12 12 18M6 3l12 18M4 14L14 4', escudo: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', lua: 'M19 14A8 8 0 1110 4a7 7 0 009 10z',
    token: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM7 18c1-2.500 2.700-3.500 5-3.500s4 1 5 3.500', efeito: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4', cond: 'M12 4v9M12 17v.5M3 20L12 3l9 17z',
    dado: 'M12 2l9 5v10l-9 5-9-5V7zM12 2L7.500 9.500h9zM3 7l4.500 2.500L12 22l4.500-12.500L21 7', livro: 'M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1-6-.8-8 1-2-1.800-5-2-8-1zM12 6v14', sobe: 'M12 20V5M5 12l7-7 7 7', mapa: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    pena: 'M20 4C11 4 7 10 6 18l-2 3M6 18c7 1 12-3 14-14M9 14h6', certo: 'M4 12l5 5L20 6', espadas: 'M4 4l12 12M20 4L8 16M5 15l4 4M19 15l-4 4', punho: 'M7 11V7a2 2 0 014 0v3M11 9V6a2 2 0 014 0v4M15 9a2 2 0 014 0v5a6 6 0 01-6 6h-1a6 6 0 01-6-6v-2a2 2 0 014 0v2', magia: 'M13 3L5 14h6l-1 7 8-11h-6z'
  };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;

  /* ---------- seções e os cartões de cada uma ---------- */
  const SEC = [['combate', 'Combate'], ['pericias', 'Perícias'], ['magias', 'Magias'], ['itens', 'Itens'], ['talentos', 'Talentos'], ['historia', 'História']];
  const GRUPO = { combate: ['Vida, Mana, Defesa e Outros', 'Habilidades e recursos', 'Efeitos e modificadores'], pericias: [], magias: ['Foco Elemental'], itens: ['Equipamentos', 'Armas', 'Armaduras e itens de proteção', 'Itens mágicos'],
    talentos: ['Habilidades especiais', 'Informações raciais', 'Origem', 'Informações da classe'], historia: ['Personagem', 'História', 'Informações adicionais', 'Notas', 'Regras importantes'] };
  const secDe = n => (Object.entries(GRUPO).find(([, l]) => l.includes(n)) || [])[0];
  let sec = 'combate', modo = 'jogo', busca = '';
  try { if (localStorage.getItem('ficha:modo') === 'editar') modo = 'editar'; } catch (e) { /* padrão */ }
  const vida = CARDS.find(d => nomeCard(d) === 'Vida, Mana, Defesa e Outros'), tituloVida = vida && vida.querySelector('h2');
  const editando = () => modo === 'editar', noInv = () => modo === 'itens';

  /* ---------- Equipamentos (0.47.0, pedido do dono): página própria, pelo botão Itens da barra de baixo. São os mesmos cartões da ficha
     (Equipamentos, Armas, Armaduras), um de cada vez e sem a moldura; na tela larga, os três juntos. body[data-modo=itens] ---------- */
  const EQS = [['eq', 'Equipamentos', 'Inventário', 'item'], ['arm', 'Armas', 'Armas', 'arma'], ['arv', 'Armaduras e itens de proteção', 'Proteção', 'proteção']];
  let eqs = 'eq', antesInv = 'jogo';
  try { const v = localStorage.getItem('ficha:itens'); if (EQS.some(([k]) => k === v)) eqs = v; } catch (e) { /* padrão */ }
  const cartoesEq = EQS.map(([k, n]) => { const d = CARDS.find(x => nomeCard(x) === n); if (d) d.dataset.eqs = k; return d; }).filter(Boolean);

  /* ---------- montagem ---------- */
  const rt = document.createElement('div'); rt.id = 'rt';
  rt.innerHTML = '<div id="rthero"></div><div id="rtab" role="tablist" aria-label="Seções da ficha"></div><div id="rtsec"></div>';
  t0.insertBefore(rt, document.getElementById('ajbar') || fh);
  const inv = document.createElement('div'); inv.id = 'rtit'; inv.hidden = true; t0.insertBefore(inv, rt.nextSibling);
  const lapis = document.getElementById('rtlapis'), hero = rt.querySelector('#rthero'), abas = rt.querySelector('#rtab'), corpo = rt.querySelector('#rtsec');

  const faixa = document.getElementById('verb');
  function aplicaModo() {
    document.body.dataset.modo = modo;
    editando() ? t0.insertBefore(faixa, rt) : hero.after(faixa);   // ficha de outra pessoa: nunca sobre a foto (pedido do dono)
    CARDS.forEach(d => d.classList.toggle('rt-fora', noInv() ? !d.dataset.eqs : !editando() && !GRUPO[sec].includes(nomeCard(d))));
    inv.hidden = !noInv(); t0.dataset.eqs = eqs;
    if (tituloVida) tituloVida.textContent = editando() ? 'Vida, Mana, Defesa e Outros' : 'Barras e contadores';
    lapis.innerHTML = ic(editando() ? 'certo' : 'pena'); lapis.title = editando() ? 'Pronto: voltar à ficha de jogo' : 'Editar a ficha completa'; lapis.setAttribute('aria-label', lapis.title);
    if (window.Ajudas) Ajudas.colunas();
  }
  function trocaModo(m, quieto) {
    if ((m === 'itens') !== noInv()) cartoesEq.forEach(d => { if (m === 'itens') { d._a = d.open; d.open = true; } else d.open = !!d._a; });
    if (m === 'itens' && !noInv()) antesInv = modo;
    modo = m; if (m !== 'itens') try { localStorage.setItem('ficha:modo', m); } catch (e) { /* sem espaço */ } aplicaModo(); acende(); ultimo = {}; desenha(); if (!quieto) scrollTo(0, 0); }
  /* o botão da barra: Itens aceso no lugar de Ficha */
  function acende() { const na = aba.n === 0; document.getElementById('nitens')?.classList.toggle('on', na && noInv()); document.querySelector('nav [data-t="0"]')?.classList.toggle('on', na && !noInv()); }
  function abreItens(k) {
    if (EQS.some(([q]) => q === k)) { eqs = k; try { localStorage.setItem('ficha:itens', k); } catch (e) { /* sem espaço */ } }
    if (aba.n !== 0) aba(0);
    if (!noInv()) { trocaModo('itens'); return; }
    const antes = t0.dataset.eqs; t0.dataset.eqs = eqs; ultimo = {}; desenha(); scrollTo(0, 0);
    if (antes !== eqs && !(window.Config && Config.calmo())) { const i = q => EQS.findIndex(([x]) => x === q), d = cartoesEq.find(x => x.dataset.eqs === eqs), c = d && d.querySelector(':scope>:not(summary)') && d; c?.animate?.([{ opacity: 0, transform: `translateX(${i(eqs) > i(antes) ? 26 : -26}px)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
  }
  const MOEDAS = [['mo_pp', 'Platina'], ['mo_po', 'Ouro'], ['mo_pa', 'Prata'], ['mo_pc', 'Cobre']];
  const htmlMoedas = () => `<div class="rt-g4">${MOEDAS.map(([k, n]) => `<label class="moeda ${k}"><input type="text" inputmode="numeric" data-mo="${k}" placeholder="0" aria-label="${n}"><small>${n}</small></label>`).join('')}</div>`;
  function htmlInv() {
    const n = k => k === 'eq' ? (S.l.eq || []).length : (S.l[k] || []).length, E = EQS.find(([k]) => k === eqs);
    return `${htmlMoedas()}<div class="rt-eqs" role="tablist" aria-label="Equipamentos">${EQS.map(([k, , t]) => `<button type="button" role="tab" aria-selected="${k === eqs}" class="${k === eqs ? 'on' : ''}" data-rte="${k}">${t}${k !== 'eq' && n(k) ? `<i>${n(k)}</i>` : ''}</button>`).join('')}${soLe() ? '' : `<button type="button" class="rt-mais" data-la="${eqs}" aria-label="Adicionar ${E[3]}">＋</button>`}</div>`;
  }
  function trocaSec(s) { if (s === 'itens') { abreItens(); return; } if (noInv()) trocaModo('jogo'); sec = s; busca = ''; aplicaModo(); delete ultimo.sec; desenha(); abas.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (hero.getBoundingClientRect().bottom < 60) scrollTo(0, Math.max(0, abas.getBoundingClientRect().top + scrollY - 64)); }
  lapis.addEventListener('click', () => trocaModo(editando() ? 'jogo' : 'editar'));

  /* ---------- foto, orbes e números ---------- */
  const campo = k => { const e = fh.querySelector(`[data-f="${k}"]`); return String(S.f[k] ?? '').trim() || (e && e.placeholder) || ''; };
  function orbe(k, n) {
    const a = num(S.f[k]), m = num(S.f[k + 'm']), t = num(S.f[k + 't']), p = m > 0 ? Math.max(0, Math.min(1, a / m)) : (a > 0 ? 1 : 0), le = soLe() ? ' disabled' : '';
    return `<div class="rt-orb ${k}"><button type="button" class="orbe" data-rt="${k}" data-p="${p.toFixed(3)}"${le} aria-label="${n}: ${a}${m ? ' de ' + m : ''}${t ? ', mais ' + t + ' temporários' : ''}. Tocar para dano, cura e temporários"><span class="liq"><i style="transform:scaleY(${p.toFixed(3)})"></i><b>${a}<small>${m ? 'de ' + m + ' ' : ''}${n}</small></b></span>${t ? `<em>+${t}</em>` : ''}</button>
      <span class="mm"><button type="button" data-rt="${k}-"${le} aria-label="${n} menos 1">−</button><button type="button" data-rt="${k}+"${le} aria-label="${n} mais 1">+</button></span></div>`;
  }
  function htmlHero() {
    const nome = nomeDe(S), det = [S.f.raca, (S.cls || []).filter(c => c.n).map(c => (c.n === 'Outra' ? c.o || 'Outra' : c.n) + (Math.floor(nu(c.l)) ? ' ' + Math.floor(nu(c.l)) : '')).join(' / ')].filter(Boolean).join(' · ');
    const el = S.f.mana && typeof ECOR !== 'undefined' && ECOR[S.f.mana];
    const ini = S.f.ini ? S.f.ini : fm(Regras.ini()), nn = (v, l) => `<div><b>${esc(v || '–')}</b><small>${l}</small></div>`;
    return `<div class="rt-foto${S.foto ? '' : ' sem'}"${el ? ` style="--ec:${el}"` : ''}>${S.foto ? `<img class="fundo" src="${S.foto}" alt=""><img class="frente" src="${S.foto}" alt="Retrato de ${esc(nome)}">` : `<span aria-hidden="true">${esc((nome || '?')[0])}</span>${soLe() ? '' : '<button type="button" class="rt-add" data-rt="foto">Colocar a foto do personagem</button>'}`}</div>
      <div class="rt-nome"><button type="button" data-t="3" aria-label="Trocar de personagem"><h1>${esc(nome)}</h1><small>${esc(det || 'Toque no lápis para preencher a ficha')}</small></button></div>
      <div class="rt-num">${orbe('pv', 'PV')}<div class="rt-n">${nn(campo('ca'), 'CA')}${nn(ini, 'Inic.')}${nn(campo('desl'), 'Desl.')}${nn(String(10 + sk(ix('Percepção'))), 'Perc.')}</div>${orbe('pm', 'PM')}</div>`;
  }

  /* ---------- o que aparece em cada seção ---------- */
  const linha = (i, n, s, v, at) => `<button type="button" class="rt-l" ${at || ''}><i class="rt-ic">${ic(i)}</i><span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span>${v !== '' && v != null ? `<em>${esc(v)}</em>` : ''}</button>`;
  const editar = (card, txt) => soLe() ? '' : `<button type="button" class="rt-ed" data-rtc="${esc(card)}">${txt}</button>`;
  const titulo = (t, extra) => `<div class="rt-h"><h3>${t}</h3>${extra || ''}</div>`;
  const H = {
    combate() {
      const o = S.ss || {}, cond = o.cond || [], mag = o.mag || [], le = soLe(), chip = (x, i, k) => `<span class="rt-chip ${k}"><button type="button" data-rt="ver-${k}" data-i="${i}">${k === 'cond' ? HabIco.cond(x.n) : HabIco.vale(x.n)}${esc(k === 'cond' && window.Sessao ? Sessao.nomeCond(x) : x.n)}${x.r ? ` <i>${x.r} rod.</i>` : ''}</button>${le ? '' : `<button type="button" data-rt="tira-${k}" data-i="${i}" aria-label="Tirar ${esc(x.n)}">×</button>`}</span>`;
      const arm = (S.l.arm || []).map((w, i) => [w, i]).filter(([w]) => w && (w.n || w.d));
      const b = bs('bc', 0), ex = ataques(b).split(' / ').length;
      return `${cond.length || mag.length ? `<div class="rt-chips">${cond.map((c, i) => chip(c, i, 'cond')).join('')}${mag.map((c, i) => chip(c, i, 'mag')).join('')}</div>` : ''}
        ${titulo('Armas', editar('Armas', arm.length ? 'Editar' : 'Adicionar'))}
        ${arm.map(([w, i]) => linha('espada', w.n || 'Arma', [w.d, w.c && 'crítico ' + w.c, w.a, ...Itens.magias(w).map(m => m.n)].filter(Boolean).join(' · '), String(w.b ?? '').trim() !== '' ? w.b : fm(ataqueAuto(w)), `data-ra="${i}"${le ? ' disabled' : ''} title="Tocar para rolar o ataque"`).replace(/<i class="rt-ic">.*?<\/i>/, () => Itens.quadro('arm', w))).join('') || '<p class="rt-vazio">Nenhuma arma na ficha ainda.</p>'}
        ${arm.length ? `<button type="button" class="btn o rt-lg rt-atq" data-rt="atq">Ataque Total${ex > 1 ? ` <small>BBA ${ataques(b)}</small>` : ''}</button>` : ''}
        ${titulo('Ações de combate')}${Uso.botoes(['Lutar na Defensiva', 'Lutar com Duas Armas', 'Flanquear', 'Investida', 'Defesa Total', 'Fintar'].filter(Uso.tem))}
        ${titulo('Manobras de combate')}${Regras.cartao(le)}
        ${titulo('Ataques e salvaguardas')}
        <div class="rt-g3">${BB.map(([n, , p]) => `<button type="button" data-rr="${p}_t" data-rn="Ataque ${n.toLowerCase()}"${le ? ' disabled' : ''}><b>${fm(bbT(p))}</b><small>${n}</small></button>`).join('')}${SV.map(([n, a, p], i) => `<button type="button" data-rr="${p}_t" data-rn="Salvaguarda de ${n}"${le ? ' disabled' : ''}><b>${fm(bs(p, i + 1) + em(a) + nu(S.f[p + '_m']) + nu(S.f[p + '_o']))}</b><small>${n}</small></button>`).join('')}</div>
        ${titulo('Experiência')}${XP.linha()}
        ${titulo('Durante o jogo')}
        <div class="rt-ac">${[['descanso', 'lua', 'Descanso'], ['cond', 'cond', 'Condição'], ['token', 'token', 'Token'], ['efeito', 'efeito', 'Efeitos'], ['sessao', 'livro', 'Modo sessão'], ['combate', 'espadas', 'Iniciativa'], ['mapa', 'mapa', 'Mapa'], ['nivel', 'sobe', 'Subir nível']]
          .filter(([k]) => !VER || k === 'token' || k === 'efeito').map(([k, i, n]) => `<button type="button" data-rt="${k}">${ic(i)}<span>${n}</span></button>`).join('')}</div>`;
    },
    pericias() {
      const q = semAc(busca.trim()), le = soLe(), L = SK.map(([n, a], i) => ({ i, n: n.endsWith('|') ? n.slice(0, -1) + (S.f['sn' + i] ? ' (' + S.f['sn' + i] + ')' : '') : n, a, g: nu(S.f['sg' + i]), c: !!S.pr['sk_' + i], v: sk(i), x: n.endsWith('|') && !S.f['sn' + i] })).filter(x => !(x.x && !x.g) && (!q || semAc(x.n).includes(q)));
      const T = L.filter(x => x.g >= 1), O = L.filter(x => x.g < 1), li = x => `<button type="button" class="rt-p${x.g >= 1 ? ' on' : ''}" data-rr="s_${x.i}" data-rn="${esc(x.n)}"${le ? ' disabled' : ''}><span>${esc(x.n)}<small>${AT.find(([k]) => k === x.a)[1].slice(0, 3)}${x.c ? ' · de classe' : ''}</small></span><b>${fm(x.v)}</b></button>`;
      return `${titulo('Atributos', editar('Atributos', 'Editar'))}<div class="rt-at">${AT.map(([k, n]) => `<button type="button" data-rr="m_${k}" data-rn="Teste de ${n}"${le ? ' disabled' : ''}><small>${n.slice(0, 3)}</small><b>${fm(em(k))}</b><i>${esc(S.f[k + '_t'] || S.f[k] || '10')}</i></button>`).join('')}</div>
        <input type="search" id="rtq" placeholder="Buscar perícia…" value="${esc(busca)}" aria-label="Buscar perícia">
        ${titulo('Treinadas', editar('Perícias', 'Distribuir graduações'))}${T.length ? `<div class="rt-per">${T.map(li).join('')}</div>` : '<p class="rt-vazio">Nenhuma perícia com graduação.</p>'}
        ${O.length ? titulo('Outras') + `<div class="rt-per">${O.map(li).join('')}</div>` : ''}`;
    },
    magias() {
      const kn = magTodas().filter(s => (S.known || []).includes(s.n) || (nvEl() && (S.foco || []).includes(s.n))).sort((a, b) => a.n.localeCompare(b.n, 'pt'));
      return `<div class="rt-g3 rt-cd"><div><b>${cdBase()}</b><small>CD base</small></div><div><b>${conjA() ? fm(em(conjA())) : '–'}</b><small>Conjuração</small></div><div><b>${kn.length}</b><small>Conhecidas</small></div></div>
        ${titulo('Concentração')}${Regras.cartaoConc(soLe())}
        ${titulo('Magias conhecidas', editar('Magias', 'Conjuração'))}
        ${kn.map(s => cartaoMagia(s)).join('') || '<p class="rt-vazio">Marque com ★ as magias que o personagem conhece.</p>'}
        <button type="button" class="btn o rt-lg" data-t="1">Abrir o Grimório</button>`;
    },
    itens: () => '',
    talentos() {
      const L = (S.l.tal || []).map((x, i) => [x, i]).filter(([x]) => x && x.n);
      const f = S.f, tx = k => String(f[k] || '').trim(), at = AT.find(([k]) => k === f.hex_a), nv = nivelDe(S), ev = HEXN.filter(n => tx('hex' + n)), tem = tx('hex_n') || tx('hex') || ev.length;
      const hex = titulo('Habilidade Exclusiva', editar('Habilidade Exclusiva', tem ? 'Editar' : 'Adicionar')) + (tem ? `<div class="rt-hex">${tx('hex_n') ? `<h4>${esc(tx('hex_n'))}</h4>` : ''}${at ? `<small>${at[1]} ${fm(em(at[0]))}</small>` : ''}${tx('hex') ? '<div class="rt-txt" data-fmt="hex"></div>' : ''}${ev.map(n => `<article class="${nv >= n ? '' : 'falta'}"><b>${n}º nível${nv >= n ? '' : ' · ainda não alcançado'}</b><div class="rt-txt" data-fmt="hex${n}"></div></article>`).join('')}</div>` : '<p class="rt-vazio">Ainda não escrita na ficha.</p>');
      return `${hex}${titulo('Talentos', editar('Talentos', L.length ? 'Editar' : 'Adicionar'))}${L.map(([x, i]) => linha('certo', x.n, x.c || '', '', `data-rttal="${i}"`).replace(/<i class="rt-ic">.*?<\/i>/, y => HabIco.um(x.n) ? `<i class="rt-ic">${HabIco.um(x.n)}</i>` : y)).join('') || '<p class="rt-vazio">Nenhum talento na ficha ainda.</p>'}${Uso.lista().length ? titulo('Artimanhas') + Uso.botoes(Uso.lista()) : ''}${String(S.f.talentos || '').trim() ? titulo('Anotações') + `<div class="rt-txt" data-fmt="talentos"></div>` : ''}`;
    },
    historia: () => ''
  };
  /* talento aberto: categoria e página do livro, pré-requisito, a descrição e cada parte do texto (Benefício, Normal, Especial…) com o seu título */
  function partesTalento(x) {
    const r = [{ t: '', l: [] }];
    String(x.d || '').split('\n').forEach(l => {
      const m = l.match(/^\s*\*\*([^*]{2,40}?)\s*:?\*\*\s*:?\s*(.*)$/);
      if (m && (m[2] || /:\s*\*\*/.test(l))) r.push({ t: m[1], l: [m[2]] }); else r[r.length - 1].l.push(l);
    });
    return r.map(p => ({ t: p.t, x: p.l.join('\n').trim() })).filter(p => p.x && !(x.pre && /^Pré-requisito/i.test(p.t)));
  }
  function abreTalento(x) {
    const ps = partesTalento(x), pg = pagDe('t', x.n), solto = ps.length === 1 && !ps[0].t;
    const m = modal(`<div class="tal-cab"><h2 class="titulo">${esc(x.n)}</h2><p>${x.c ? `<span>${esc(x.c)}</span>` : ''}${pgChip(pg)}</p></div>
      ${x.pre ? `<p class="tal-pre"><b>Pré-requisito${/,| e /.test(x.pre) ? 's' : ''}</b><span>${esc(x.pre)}</span></p>` : ''}
      ${Uso.palco(x.n)}<div class="tal-tx">${ps.map(p => `<div class="tal-p${p.t ? /^benef/i.test(p.t) ? ' ben' : '' : solto ? '' : ' desc'}">${p.t ? `<h3>${esc(p.t)}</h3>` : ''}<div></div></div>`).join('') || '<p class="nt c">Sem descrição.</p>'}</div>
      <button class="btn o lg" data-fecha>Fechar</button>`);
    Uso.liga(m); m.querySelectorAll('.tal-p>div').forEach((d, i) => d.append(Config.blocos(ps[i].x)));
  }
  /* cartão de magia com o brilho e a runa do elemento (também usado no modo sessão) */
  function cartaoMagia(s) {
    const el = ELS.find(e => String(s.e).includes(e)), pm = (String(s.p || '').match(/\d+/) || [''])[0];
    return `<button type="button" class="rt-mg" data-rtm="${esc(s.n)}" style="--ec:${(el && ECOR[el]) || '#8a6a5a'}">${pm ? `<span class="pm">${pm} PM</span>` : ''}<b>${esc(s.n)}</b><small>${esc([s.t, s.r].filter(Boolean).join(' · '))}</small>${magImg(s) || `<i class="ru">${el ? gi(el) : ''}</i>`}</button>`;
  }

  /* ---------- desenho: só refaz o que mudou ---------- */
  let ultimo = {};
  const poe = (el, k, h) => { if (ultimo[k] === h) return false; ultimo[k] = h; el.innerHTML = h; return true; };
  const enche = r => r.querySelectorAll('[data-mo]').forEach(e => { if (e !== document.activeElement) e.value = S.f[e.dataset.mo] || ''; e.disabled = soLe(); });
  function desenha() {
    if (!S || aba.n !== 0) { ultimo.pend = 1; return; } ultimo.pend = 0;
    if (editando()) return;
    if (noInv()) { const a = document.activeElement, k = inv.contains(a) && a.dataset.mo; if (poe(inv, 'inv', htmlInv()) && k) inv.querySelector(`[data-mo=${k}]`)?.focus(); enche(inv); return; }
    if (poe(hero, 'hero', htmlHero()) && window.Orbes) Orbes.monta(hero, S.id);
    poe(abas, 'abas', SEC.map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === sec}" class="${k === sec ? 'on' : ''}" data-rts="${k}">${n}</button>`).join(''));
    const foco = document.activeElement && document.activeElement.id === 'rtq', p = foco && document.activeElement.selectionStart;
    if (poe(corpo, 'sec', H[sec]())) corpo.querySelectorAll('[data-fmt]').forEach(e => e.append(Config.blocos(S.f[e.dataset.fmt] || '')));
    if (foco) { const q = document.getElementById('rtq'); if (q && q !== document.activeElement) { q.focus(); q.setSelectionRange(p, p); } }
    window.atualizarTextos?.();
  }
  const upd0 = upd; upd = function () { const r = upd0.apply(this, arguments); try { desenha(); } catch (e) { console.error(e); } return r; };

  /* ---------- PV e PM ---------- */
  function janelaVital(k) {
    const n = k === 'pv' ? 'Pontos de Vida' : 'Pontos de Mana', a = num(S.f[k]), m = num(S.f[k + 'm']), t = num(S.f[k + 't']);
    modal(`<h2 class="titulo">${n}</h2><p class="nt c">Agora: <b>${a}${m ? ' de ' + m : ''}</b>${t ? ` e <b>${t}</b> temporários` : ''}</p>
      <input id="rtv" type="number" inputmode="numeric" min="0" placeholder="Quanto?" aria-label="Quantidade" class="rt-qt">
      <div class="g g3 rt-vb"><button class="btn main" data-rtv="menos">${k === 'pv' ? 'Dano' : 'Gastar'}</button><button class="btn" data-rtv="mais">${k === 'pv' ? 'Cura' : 'Recuperar'}</button><button class="btn" data-rtv="temp">Temporários</button></div>
      <p class="nt">O dano e o gasto tiram primeiro dos temporários.</p><button class="btn o lg" data-fecha>Fechar</button>`);
    const q = document.getElementById('rtv'); setTimeout(() => q && q.focus(), 60);
    document.querySelector('.rt-vb').onclick = e => { const b = e.target.closest('[data-rtv]'); if (!b) return; const v = Math.abs(Math.round(num(q.value))); if (!v && b.dataset.rtv !== 'temp') { tt('Digite o valor.'); q.focus(); return; } fecharModal(); Sessao.vital(k, b.dataset.rtv, v); upd(); };
  }

  /* ---------- toques ---------- */
  inv.addEventListener('click', e => { const b = e.target.closest('[data-rte]'); if (b) abreItens(b.dataset.rte); });
  t0.addEventListener('input', e => { const mo = e.target.dataset.mo; if (mo) { S.f[mo] = e.target.value.replace(/[^\d]/g, ''); const c = fh.querySelector(`[data-f=${mo}]`); if (c) c.value = S.f[mo]; save(); return; } if (e.target.id === 'rtq') { busca = e.target.value; desenha(); } });
  const total = id => { const e = document.getElementById(id); return num(e && e.textContent); };
  rt.addEventListener('click', e => {
    const s = e.target.closest('[data-rts]'); if (s) { trocaSec(s.dataset.rts); return; }
    const c = e.target.closest('[data-rtc]'); if (c) { mostra(c.dataset.rtc, true); return; }
    const m = e.target.closest('[data-rtm]'); if (m) { if (soLe()) verMagia(m.dataset.rtm); else Magia.lancar(m.dataset.rtm); return; }
    const ta = e.target.closest('[data-rttal]'); if (ta) { const x = S.l.tal[+ta.dataset.rttal]; if (x) abreTalento(x); return; }
    const r = e.target.closest('[data-rr]'); if (r) { if (window.Dados3D) Dados3D.rolarCom({ pool: { d20: 1 }, mod: total(r.dataset.rr), rotulo: r.dataset.rn }); return; }
    const b = e.target.closest('[data-rt]'); if (!b) return; const a = b.dataset.rt, i = +b.dataset.i;
    if (a === 'pv' || a === 'pm') janelaVital(a);
    else if (/^p[vm][+-]$/.test(a)) { const k = a.slice(0, 2); if (a[2] === '-' && num(S.f[k]) <= 0 && num(S.f[k + 't']) <= 0) return; Sessao.vital(k, a[2] === '+' ? 'mais' : 'menos', 1, true); upd(); }
    else if (a === 'foto') document.getElementById('fotof').click();
    else if (a === 'descanso') { if (confirm('Descansar? Os usos das habilidades voltam. PV e PM não mudam.')) { Sessao.vital('', 'descanso'); upd(); } }
    else if (a === 'atq') AtaqueTotal.abrir();
    else if (a === 'cond') Sessao.condicao();
    else if (a === 'token') Token.abrir();
    else if (a === 'efeito') mostra('Efeitos e modificadores');
    else if (a === 'sessao') Sessao.abrir();
    else if (a === 'combate') Combate.abrir();
    else if (a === 'mapa') Mapa.abrir();
    else if (a === 'nivel') { const n = document.getElementById('nvbtn'); if (n) n.click(); }
    else if (a.startsWith('ver-') || a.startsWith('tira-')) { Sessao.efeito(a.startsWith('ver-') ? 'ver' : 'tira', a.endsWith('cond') ? 'cond' : 'mag', i); upd(); }
  });
  function verMagia(n) { aba(1); const q = document.getElementById('q'); q.value = n; lst(); }

  /* leva a um cartão: na ficha completa (editar) ou na seção dele; usado pela conferência e por outros arquivos */
  function mostra(nome, edita) {
    const d = CARDS.find(x => nomeCard(x) === nome || (x === vida && nome === 'Vida, Mana, Defesa e Outros')); if (!d) return;
    const s = secDe(nome); if (d.dataset.eqs && !editando()) { abreItens(d.dataset.eqs); return; } if (noInv()) trocaModo('jogo', true);
    if (edita || !s) { if (!editando()) trocaModo('editar', true); } else if (!editando() && sec !== s) trocaSec(s);
    d.open = true; if (window.Ajudas) Ajudas.colunas();
    setTimeout(() => { const y = d.getBoundingClientRect().top + scrollY - document.querySelector('header').getBoundingClientRect().height - 10; scrollTo({ top: Math.max(0, y), behavior: window.Config && Config.calmo() ? 'auto' : 'smooth' }); }, 40);
  }

  /* ---------- cabeçalho: transparente sobre a foto, sólido depois que ela sai; título das outras telas ---------- */
  const header = document.querySelector('header'), tit = document.getElementById('htit');
  const TITULO = { 1: 'Magias', 2: 'Sistema', 3: 'Personagens', 4: 'Conta', 5: 'Amigos', 6: 'Configurações', 7: 'Mestre' };
  const solido = () => header.classList.toggle('sol', aba.n !== 0 || modo !== 'jogo' || scrollY > 120);
  addEventListener('scroll', solido, { passive: true });
  new MutationObserver(() => {
    const n = +document.body.dataset.aba; if (n !== 0 && noInv()) trocaModo(antesInv, true); solido(); fechaMais(); acende();
    tit.textContent = TITULO[n] || (editando() ? 'Ficha completa' : noInv() ? 'Equipamentos' : ''); if (n === 0 && (ultimo.pend || !hero.firstChild)) desenha();
    document.querySelector('#nmais').classList.toggle('on', ![0, 1, 3, 7].includes(n));
  }).observe(document.body, { attributes: true, attributeFilter: ['data-aba', 'data-modo'] });

  /* ---------- menu Mais ---------- */
  const nav = document.querySelector('nav'), bm = document.getElementById('nmais');
  function fechaMais() { nav.classList.remove('aberto'); bm.setAttribute('aria-expanded', 'false'); }
  bm.addEventListener('click', e => { e.stopPropagation(); const a = nav.classList.toggle('aberto'); bm.setAttribute('aria-expanded', String(a)); });
  document.addEventListener('click', e => { if (nav.classList.contains('aberto') && !e.target.closest('nav')) fechaMais(); });
  document.getElementById('nitens').addEventListener('click', () => abreItens());
  nav.addEventListener('click', e => { if (noInv() && e.target.closest('[data-t="0"]')) trocaModo(antesInv); const b = e.target.closest('#nmapa,#nmapa2'); if (b) { fechaMais(); Mapa.abrir(); } else if (e.target.closest('.nx button')) fechaMais(); });

  /* Personagens: tocar no cartão (fora dos botões) abre o personagem */
  document.addEventListener('click', e => { const c = e.target.closest('#lp .pers'); if (c && !e.target.closest('button,a,input')) c.querySelector('.acoes button.on')?.click(); });

  window.Retrato = { volta: () => noInv() && !VER ? (trocaModo(antesInv), true) : false, desenha: () => { ultimo = {}; desenha(); }, modo: trocaModo, editando, mostra, secao: trocaSec, itens: abreItens, cartaoMagia, ic, ref: () => editando() ? vida : hero.querySelector('.rt-num') };
  aplicaModo(); desenha(); solido(); acende();
})();
