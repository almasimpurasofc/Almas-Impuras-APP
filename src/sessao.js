/* Modo sessão (0.2.14): uma página de grimório para usar durante o jogo, com o essencial à vista e tudo tocável.
   Botão "Modo sessão" no topo da ficha. Fica em S.ss = {cond:[{n,d,r}], cont:[{n,v,max}], mag:[{n,r}], log:[{t,rot,total,txt,crit,falha}]}
   (salvo com a ficha). PV/PM mexem nos mesmos campos da ficha (S.f.pv, pm...). Rolagens usam os dados 3D (Dados3D.rolarCom) e entram no
   histórico da sessão (evento ficha:rolagem). Visual: moldura dupla de ouro com filigrana nos cantos, divisores ornados, cores do tema. */
(function () {
  'use strict';
  /* condições com regra no livro 0.2 (cap. 8, p. 122–123), o estado Agarrado (manobra Agarrar) e as citadas no texto sem regra própria.
     Exaustão tem níveis: c.v = 1 a 4 (o mapa lê e grava o mesmo campo). */
  const COND_LIVRO = [
    ['Agarrado', 'Preso pela manobra Agarrar: deslocamento 0, −2 nas jogadas de ataque, sem usar armas de duas mãos nem realizar Ataques de Oportunidade. Para se soltar, use a sua ação: Teste de Manobra, com Força ou Destreza, contra a Defesa de Manobra de quem agarra. Termina se ele ficar Incapacitado ou se um efeito tirar você do alcance dele.'],
    ['Caído', '−2 nas jogadas de ataque. Criaturas a até 1,5 m recebem +2 para atacar você; ataques à distância contra você sofrem −2. Rastejar: cada quadrado custa 1,5 m a mais. Levantar-se gasta metade do deslocamento máximo.'],
    ['Cego', 'Não enxerga: falha automaticamente em testes de Percepção ligados à visão. −2 nas jogadas de ataque; ataques contra você recebem +2 (menos de quem também está cego).'],
    ['Confuso', 'Não controla o que faz e não usa Reações. No início de cada turno, role 1d4. 1: age normalmente. 2: não faz nada. 3: ataca a si mesmo (dano da arma na mão, ou 1d4 + Força). 4: vai até a criatura mais próxima e a ataca.'],
    ['Contido', 'Preso, congelado ou impedido de se mover: deslocamento 0, −2 nas jogadas de ataque e criaturas recebem +2 para atacar você.'],
    ['Envenenado', '−2 nas jogadas de ataque, nas salvaguardas e nos testes de perícia.'],
    ['Exaustão', ''],
    ['Incapacitado', 'Não realiza ações nem usa Reações. As jogadas de ataque contra você recebem +2.'],
    ['Inconsciente', 'Incapacitado e Caído, larga o que estiver segurando e não percebe o que acontece ao redor.'],
    ['Morrendo', '0 PV: Morrendo e Inconsciente. No início de cada turno, role 1d20 sem modificadores: 10 ou mais é sucesso. Três sucessos, fica estável; três falhas, morre. 1 natural vale duas falhas; 20 natural recupera 1 PV. Sofrer dano é uma falha (duas se for crítico). Ação Padrão e Medicina CD 15, a até 1,5 m, estabiliza. Recuperar 1 PV encerra.'],
    ['Surpreso', 'Não usa Reações nem realiza Ataques de Oportunidade. As jogadas de ataque contra você recebem +2.']
  ];
  const EXA = ['−1 em ataques, salvaguardas e testes.', '−2 em ataques, salvaguardas e testes; não pode realizar Investidas.', '−4 em ataques, salvaguardas e testes; não pode realizar Investidas; deslocamento pela metade.', 'Inconsciente até perder ao menos um nível.'];
  const ehExa = c => !!c && /^exaust/i.test(c.n), nvExa = c => Math.max(1, Math.min(4, num(c.v) || 1));
  const COND_CITADAS = [['Amedrontado', 'Citada no livro sem regra própria: siga o efeito que a causou.'], ['Sangramento', 'Ataque Sangrento (Artimanha): no início de cada turno, perde PV iguais aos dados do Ataque Furtivo, por mod. de Inteligência rodadas, até recuperar PV.'], ['Surdo', 'Citada no livro sem regra própria: siga o efeito que a causou.']];
  const textoCond = c => ehExa(c) ? `${nvExa(c)}º nível: ${EXA[nvExa(c) - 1]} Um Descanso tira um nível.` : (COND_LIVRO.find(x => x[0] === c.n) || COND_CITADAS.find(x => x[0] === c.n) || [, c.d])[1];
  const nomeCond = c => ehExa(c) ? `${c.n} ${nvExa(c)}` : c.n;
  const SVG = {
    dado: '<svg viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 2 7.5 9.5h9zM3 7l4.5 2.5L12 22l4.5-12.5L21 7"/></svg>',
    volta: '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>',
    mais: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    menos: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    livro: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/><path d="M9 7h6M9 10h4"/></svg>',
    lua: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
  };
  const divisor = '<i class="ss-div" aria-hidden="true"><svg viewBox="0 0 240 14"><path d="M2 7H96M144 7H238" /><path d="M120 1l8 6-8 6-8-6z"/><circle cx="104" cy="7" r="2"/><circle cx="136" cy="7" r="2"/></svg></i>';
  const tela = id => { const e = document.getElementById(id); return e ? (e.textContent || '').trim() : ''; };
  const num = t => { const m = String(t || '').replace('−', '-').match(/[-+]?\d+/); return m ? +m[0] : 0; };
  const v = k => (S.f[k] ?? '').toString().trim();
  const ss = () => { const o = S.ss || (S.ss = {}); o.cond = o.cond || []; o.cont = o.cont || []; o.mag = o.mag || []; o.log = o.log || []; return o; };
  const rola = (rotulo, total, depois) => window.Dados3D && Dados3D.rolarCom({ pool: { d20: 1 }, mod: total, rotulo, depois });

  const box = document.createElement('div'); box.id = 'sessao'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Modo sessão');
  document.body.appendChild(box);
  const aberto = () => !box.hidden;

  function barra(cls, atual, max, temp) {
    const a = num(atual), m = Math.max(1, num(max) || a || 1), t = Math.max(0, num(temp)), p = Math.max(0, Math.min(100, a / m * 100)), pt = Math.min(100 - p, t / m * 100);
    return `<div class="ss-barra ${cls}"><i style="width:${p}%"></i>${t ? `<b style="left:${p}%;width:${pt}%"></b>` : ''}</div>`;
  }
  function vital(k, nome, max, temp) {
    return `<div class="ss-vital ss-${k}"><div class="ss-vt"><span>${nome}</span><b>${esc(v(k) || '0')}<small> / ${esc(v(max) || '—')}</small></b>${v(temp) && num(v(temp)) ? `<em>+${num(v(temp))} temp.</em>` : ''}</div>
      ${barra(k, v(k), v(max), v(temp))}
      <div class="ss-ajuste"><button data-ss="menos" data-k="${k}" aria-label="Menos 1">${SVG.menos}</button><input type="number" inputmode="numeric" id="ssq_${k}" placeholder="valor" aria-label="Quantidade de ${nome}">
        <button data-ss="mais" data-k="${k}" aria-label="Mais 1">${SVG.mais}</button></div>
      <div class="ss-acoes">${(k === 'pv' ? [['dano', 'Dano'], ['cura', 'Cura'], ['temp', 'Temporários']] : [['gasta', 'Gastar'], ['recupera', 'Recuperar'], ['temp', 'Temporários']]).map(([a, n]) => `<button data-ss="${a}" data-k="${a === 'temp' ? k + 't' : k}" class="${MODO[k] === a ? 'on' : ''}" aria-pressed="${MODO[k] === a}">${n}</button>`).join('')}</div>
      <p class="ss-dica">${MODO[k] ? `− e + mudam <b>${{ dano: 'o dano', cura: 'a cura', gasta: 'o gasto', recupera: 'a recuperação', temp: 'os temporários' }[MODO[k]]}</b> (1 ou o valor digitado). Toque de novo para desmarcar.` : 'Marque Dano, Cura ou Temporários e use − e +.'}</p></div>`;
  }
  /* opção marcada de cada barra (só nesta tela): − e + mexem nela */
  const MODO = { pv: '', pm: '' };
  let perAberta = false;
  /* magias conhecidas: um toque abre "lançar" (gasta os PM, rola o dano/cura, mostra a CD) */
  function magias() {
    const kn = magTodas().filter(s => (S.known || []).includes(s.n) || (nvEl() && (S.foco || []).includes(s.n))).sort((a, b) => a.n.localeCompare(b.n, 'pt'));
    if (!kn.length) return '';
    return `<h3 class="ss-h">Magias <small class="ss-hs">toque para lançar</small></h3><section class="ss-magias">${kn.map(s => `<button class="ss-mg" data-ssm="${esc(s.n)}">${magImg(s)}<b>${esc(s.n)}</b><small>${esc([s.p, s.c].filter(Boolean).join(' · '))}</small></button>`).join('')}</section>`;
  }
  function pericias() {
    const tr = i => !!(S.pr && S.pr['sk_' + i]);
    return SK.map(([n, a], i) => {
      const nome = n.endsWith('|') ? n.slice(0, -1) + (v('sn' + i) ? ' (' + v('sn' + i) + ')' : '') : n;
      return `<button class="ss-per${tr(i) ? ' tr' : ''}" data-ssr="s_${i}" data-rot="${esc(nome)}"><span>${esc(nome)}<i>${a.toUpperCase()}</i></span><b>${esc(tela('s_' + i) || '+0')}</b></button>`;
    }).join('');
  }
  function render() {
    if (!aberto()) return;
    const o = ss(), sc = box.querySelector('.ss-rolo'), y = sc ? sc.scrollTop : 0;
    const det = [v('raca'), classesDe(S), tela('ntl') && 'Nível ' + tela('ntl')].filter(Boolean).join(' · ');
    const atr = AT.map(([k, n]) => `<button class="ss-atr" data-ssr="m_${k}" data-rot="Teste de ${n}"><span>${n.slice(0, 3)}</span><b>${esc(tela('m_' + k) || '+0')}</b><small>${esc(v(k + '_t') || v(k) || '10')}</small></button>`).join('');
    const sal = SV.map(([n, , p]) => `<button class="ss-teste" data-ssr="${p}_t" data-rot="Salvaguarda de ${n}"><span>${n}</span><b>${esc(tela(p + '_t') || '+0')}</b></button>`).join('');
    const atq = BB.map(([n, , p]) => `<button class="ss-teste" data-ssr="${p}_t" data-rot="Ataque ${n.toLowerCase()}"><span>${n}</span><b>${esc(tela(p + '_t') || '+0')}</b></button>`).join('');
    const armas = (S.l.arm || []).filter(w => (w.n || '').trim()).map((w, i) => `<button class="ss-arma" data-ra="${(S.l.arm || []).indexOf(w)}">${Itens.quadro('arm', w)}<span><b>${esc(w.n)}</b><small>${esc([String(w.b ?? '').trim() !== '' ? fm(num(w.b)) : fm(ataqueAuto(w)), w.d].filter(Boolean).join(' · '))}</small></span></button>`).join('');
    const conds = o.cond.map((c, i) => `<div class="ss-chip ss-cond"><button class="ss-chip-n" data-ss="vercond" data-i="${i}">${HabIco.cond(c.n)}${esc(nomeCond(c))}${c.r ? `<i>${c.r}</i>` : ''}</button><button class="ss-chip-x" data-ss="tiracond" data-i="${i}" aria-label="Tirar ${esc(c.n)}">${SVG.x}</button></div>`).join('');
    const conts = o.cont.map((c, i) => `<div class="ss-cont">${c.hab ? HabIco.um(Usos.nomeHab(c.hab)) : ''}<span>${esc(c.n)}</span><button data-ss="cmenos" data-i="${i}">${SVG.menos}</button><b>${c.v}${c.max ? `<small>/${c.max}</small>` : ''}</b><button data-ss="cmais" data-i="${i}">${SVG.mais}</button><button class="ss-x" data-ss="tiracont" data-i="${i}" aria-label="Tirar contador">${SVG.x}</button></div>`).join('');
    const mags = o.mag.map((m, i) => `<div class="ss-chip ss-mag"><button class="ss-chip-n" data-ss="vermag" data-i="${i}">${HabIco.vale(m.n)}${esc(m.n)}${m.r ? `<i>${m.r}</i>` : ''}</button><button class="ss-chip-x" data-ss="tiramag" data-i="${i}" aria-label="Encerrar ${esc(m.n)}">${SVG.x}</button></div>`).join('');
    const log = o.log.slice(0, 30).map(l => `<li class="${l.crit ? 'crit' : l.falha ? 'falha' : ''}"><b>${l.total}</b><span>${esc(l.rot || 'Rolagem')}</span><small>${esc(l.txt)}</small></li>`).join('');
    box.innerHTML = `<div class="ss-moldura" aria-hidden="true"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i></div>
    <div class="ss-topo"><button class="ss-voltar" data-ss="sair" aria-label="Sair do modo sessão">${SVG.volta}<span>Ficha</span></button><span class="ss-selo">Modo sessão</span><button class="ss-dado" data-ss="dados" aria-label="Abrir os dados">${SVG.dado}</button></div>
    <div class="ss-rolo">
      <section class="ss-heroi">${S.foto ? `<img class="ss-foto" src="${S.foto}" alt="">` : `<span class="ss-foto vazia">${SVG.livro}</span>`}
        <div><h2>${esc(nomeDe(S))}</h2><p>${esc(det || 'Personagem')}</p><button class="ss-add ss-tk" data-ss="token"><span>Token (Owlbear)</span></button></div></section>
      ${divisor}
      <section class="ss-vitais">${vital('pv', 'Pontos de vida', 'pvm', 'pvt')}${vital('pm', 'Pontos de mana', 'pmm', 'pmt')}</section>
      <section class="ss-defesa">
        <div><span>Classe de armadura</span><b>${esc(v('ca') || '—')}</b></div>
        <button data-ss="ini"><span>Iniciativa</span><b>${esc(v('ini') || fm(Regras.ini()))}</b><i>${SVG.dado}</i></button>
        <div><span>Deslocamento</span><b>${esc(v('desl') || '—')}</b></div>
        <div><span>Percepção passiva</span><b>${esc(tela('pp') || '—')}</b></div>
      </section>
      ${divisor}
      <h3 class="ss-h">Atributos</h3><section class="ss-atrs">${atr}</section>
      <h3 class="ss-h">Salvaguardas</h3><section class="ss-testes">${sal}</section>
      <h3 class="ss-h">Ataques</h3><section class="ss-testes">${atq}</section>
      ${armas ? `<section class="ss-armas">${armas}</section>` : ''}
      <h3 class="ss-h">Combate</h3><section class="ss-ini" id="ssIni"></section>
      ${magias()}
      <details class="ss-pers"${perAberta ? ' open' : ''}><summary class="ss-h">Perícias <small>toque para rolar · ● de classe</small></summary><section class="ss-perlista">${pericias()}</section></details>
      ${divisor}
      <h3 class="ss-h">Condições <button class="ss-add" data-ss="addcond">${SVG.mais}<span>Condição</span></button></h3>
      <section class="ss-chips">${conds || '<p class="ss-vazio">Nenhuma condição. Que dure.</p>'}</section>
      ${(window.Usos?.aprendidas()||[]).map(g=>`<details class="apr"><summary>${esc(g.titulo)} · ${g.ativos.length}/${g.limite}</summary>${g.ativos.map(n=>`<p><b>${esc(n)}</b> · ${esc(g.opcoes.find(o=>o.n===n).d)}</p>`).join('')}</details>`).join('')}
      <h3 class="ss-h">Contadores <button class="ss-add" data-ss="addcont">${SVG.mais}<span>Contador</span></button></h3>
      <section class="ss-conts">${conts || '<p class="ss-vazio">Munição, cargas, usos de habilidade, rodadas… crie um contador.</p>'}</section>
      <h3 class="ss-h">Magias ativas <button class="ss-add" data-ss="addmag">${SVG.mais}<span>Magia</span></button></h3>
      <section class="ss-chips">${mags || '<p class="ss-vazio">Nenhuma magia ativa.</p>'}</section>
      ${o.cond.some(c => c.r) || o.mag.some(m => m.r) ? '<button class="ss-rodada" data-ss="rodada">Passar rodada (−1 nas durações)</button>' : ''}
      ${divisor}
      <section class="ss-desc"><button data-ss="descanso">${SVG.lua}<span>Descanso</span><small>Recupera as habilidades</small></button><button data-ss="limpa">${SVG.x}<span>Encerrar efeitos</span><small>Condições e magias ativas</small></button></section>
      <h3 class="ss-h">Rolagens da sessão ${o.log.length ? '<button class="ss-add" data-ss="limpalog"><span>Limpar</span></button>' : ''}</h3>
      <ol class="ss-log">${log || '<p class="ss-vazio">As rolagens que você fizer aparecem aqui.</p>'}</ol>
    </div>`;
    const sc2 = box.querySelector('.ss-rolo'); if (sc2) sc2.scrollTop = y;
    const iniEl = box.querySelector('#ssIni'), oi = o.ini || (o.ini = { lista: [], rod: 1, vez: 0 });
    if (window.Combate && iniEl) Combate.render(iniEl, { st: oi, grava: () => save(), eu: { n: nomeDe(S), mod: v('ini') ? num(v('ini')) : Regras.ini() }, aoRodada: passaRodada });
    const dp = box.querySelector('.ss-pers'); if (dp) dp.addEventListener('toggle', () => { perAberta = dp.open; });
  }
  function abrir() {
    if (VER) return;
    if (typeof upd === 'function') upd();
    box.hidden = false; document.documentElement.classList.add('em-sessao'); render();
    if (box.animate && !(window.Config && Config.calmo())) box.animate([{ opacity: 0, transform: 'scale(.985) translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  function fechar() { if (!aberto()) return false; box.hidden = true; document.documentElement.classList.remove('em-sessao'); preencher(); return true; }
  const grava = () => { save(); render(); if (window.Retrato && !aberto()) Retrato.desenha(); };
  const setF = (k, val) => { S.f[k] = String(val); const e = document.querySelector(`#fh [data-f="${k}"]`); if (e) e.value = S.f[k]; };
  /* dano/gasto: os temporários absorvem primeiro; PV a 0 = Morrendo */
  function tira(k, q, a) {
    const o = ss(), tk = k + 't', t = num(v(tk)), usaT = Math.min(t, q); if (usaT) setF(tk, t - usaT);
    setF(k, Math.max(0, num(v(k)) - (q - usaT)));
    if (k === 'pv' && num(v('pv')) === 0 && !o.cond.some(c => c.n === 'Morrendo')) o.cond.push({ n: 'Morrendo', d: '', r: 0 });
    grava(); if (a !== 'quieto') tt((a === 'dano' ? 'Dano: ' : 'Gastou ') + q + (usaT ? ` (${usaT} dos temporários)` : '') + '.');
  }
  const qtd = k => { const e = document.getElementById('ssq_' + k); const n = Math.abs(num(e && e.value)); return n || 0; };

  /* janelas pequenas do modo sessão (usam o #modal da ficha, que fica por cima) */
  function janelaCond() {
    const ja = new Set(ss().cond.map(c => c.n));
    modal(`<h2 class="titulo">Condição</h2><p class="nt">Do livro (com a regra) ou uma sua. Rodadas: opcional, para contar a duração.</p>
      <h3 class="ss-mh">Do livro</h3><div class="ss-opcoes">${COND_LIVRO.map(([n, d]) => `<button data-cd="${esc(n)}" ${ja.has(n) ? 'disabled' : ''}>${HabIco.cond(n)}<b>${esc(n)}</b><small>${esc(d || 'Em níveis, até o 4º. ' + EXA.map((t, i) => `${i + 1}º: ${t}`).join(' '))}</small></button>`).join('')}</div>
      <h3 class="ss-mh">Citadas no livro</h3><div class="ss-opcoes ss-condg">${COND_CITADAS.map(([n]) => `<button data-cd="${esc(n)}" ${ja.has(n) ? 'disabled' : ''}>${HabIco.cond(n)}<b>${esc(n)}</b></button>`).join('')}</div>
      <h3 class="ss-mh">Nova</h3><div class="g"><input id="cdn" placeholder="Nome da condição"><textarea id="cdd" placeholder="Efeito (opcional)" style="min-height:60px"></textarea></div>
      <div class="g g2" style="margin-top:8px"><input id="cdr" type="number" inputmode="numeric" min="0" placeholder="Rodadas (opcional)"><button class="btn main" id="cdok">Adicionar</button></div>
      <button class="btn o" data-fecha style="margin-top:8px;width:100%">Fechar</button>`);
    const add = (n, d, nv) => { ss().cond.push({ n, d: d || '', r: Math.max(0, num($('#cdr').value)) || 0, ...nv && { v: nv } }); fecharModal(); grava(); tt(n + ' aplicada.'); };
    $('#modal').addEventListener('click', e => { const b = e.target.closest('[data-cd]'); if (!b) return; const n = b.dataset.cd; add(n, '', n === 'Exaustão' ? 1 : 0); });
    $('#cdok').onclick = () => { const n = $('#cdn').value.trim(); if (!n) { tt('Dê um nome à condição.'); return; } add(n, $('#cdd').value.trim()); };
  }
  function janelaCont() {
    modal(`<h2 class="titulo">Contador</h2><div class="g"><input id="ctn" placeholder="Nome (ex.: Flechas, Fúria, Cargas)"><div class="g g2"><input id="ctv" type="number" inputmode="numeric" placeholder="Valor"><input id="ctm" type="number" inputmode="numeric" placeholder="Máximo (opcional)"></div></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="ctok">Criar</button></div>`);
    $('#ctok').onclick = () => { const n = $('#ctn').value.trim(); if (!n) { tt('Dê um nome ao contador.'); return; } ss().cont.push({ n, v: num($('#ctv').value), max: Math.max(0, num($('#ctm').value)) || 0 }); fecharModal(); grava(); };
  }
  function janelaMag() {
    const kn = magTodas().filter(s => (S.known || []).includes(s.n) || (nvEl() && (S.foco || []).includes(s.n))).sort((a, b) => a.n.localeCompare(b.n, 'pt'));
    modal(`<h2 class="titulo">Magia ativa</h2><p class="nt">Das magias conhecidas da ficha ou escreva uma. Rodadas: opcional.</p>
      ${kn.length ? `<div class="ss-opcoes curtas">${kn.map(s => `<button data-mg="${esc(s.n)}">${magImg(s)}<b>${esc(s.n)}</b><small>${esc([s.e, s.c, s.t].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>` : '<p class="nt">Marque magias com ★ no Grimório para aparecerem aqui.</p>'}
      <div class="g g2" style="margin-top:8px"><input id="mgn" placeholder="Outra magia"><input id="mgr" type="number" inputmode="numeric" min="0" placeholder="Rodadas (opcional)"></div>
      <div class="g g2" style="margin-top:8px"><button class="btn o" data-fecha>Fechar</button><button class="btn main" id="mgok">Ativar</button></div>`);
    const add = n => { ss().mag.push({ n, r: Math.max(0, num($('#mgr').value)) || 0 }); fecharModal(); grava(); tt(n + ' ativa.'); };
    $('#modal').addEventListener('click', e => { const b = e.target.closest('[data-mg]'); if (b) add(b.dataset.mg); });
    $('#mgok').onclick = () => { const n = $('#mgn').value.trim(); if (n) add(n); else tt('Escolha ou escreva a magia.'); };
  }
  const magFala = s => [[s.e, s.c, s.p, s.t].filter(Boolean).join(' · '), magTexto(s)].filter(Boolean).join('\n');
  function mostra(titulo, texto, rod, ico = '') {
    modal(`${ico ? `<div class="mg-cab">${ico}<h2 class="titulo">${esc(titulo)}</h2></div>` : `<h2 class="titulo">${esc(titulo)}</h2>`}${rod ? `<p class="nt">Faltam ${rod} rodada(s).</p>` : ''}<p style="white-space:pre-line">${esc(texto || 'Sem descrição. Combine o efeito com o mestre.')}</p><button class="btn o" data-fecha style="width:100%">Fechar</button>`);
  }

  function verCond(c) {
    mostra(nomeCond(c), textoCond(c), c.r, HabIco.cond(c.n)); if (!ehExa(c) || VER && !VER.ed) return;
    const m = $('#modal').querySelector('[data-fecha]'), d = document.createElement('div'); d.className = 'ch ss-exa'; d.innerHTML = EXA.map((t, i) => `<button type="button" data-exa="${i + 1}" class="${nvExa(c) === i + 1 ? 'on' : ''}">${i + 1}º nível</button>`).join(''); m.before(d);
    d.onclick = e => { const b = e.target.closest('[data-exa]'); if (!b) return; const x = ss().cond.find(ehExa); if (x) { x.v = +b.dataset.exa; x.d = ''; grava(); verCond(x); } };
  }
  // só o que tem duração conta: chega a zero → termina (avisando o que acabou)
  function passaRodada() {
    const o = ss(), acabou = [];
    o.cond = o.cond.filter(c => { if (!c.r) return true; c.r--; if (c.r <= 0) { acabou.push(c.n); return false; } return true; });
    o.mag = o.mag.filter(m => { if (!m.r) return true; m.r--; if (m.r <= 0) { acabou.push(m.n); return false; } return true; });
    grava(); tt(acabou.length ? 'Terminou: ' + acabou.join(', ') + '.' : 'Rodada passada.');
  }
  box.addEventListener('click', e => {
    const mg = e.target.closest('[data-ssm]'); if (mg) { if (window.Magia) Magia.lancar(mg.dataset.ssm); return; }
    const r = e.target.closest('[data-ssr]');
    if (r) { rola(r.dataset.rot, num(tela(r.dataset.ssr))); return; }
    const b = e.target.closest('[data-ss]'); if (!b) return;
    const a = b.dataset.ss, o = ss(), i = +b.dataset.i;
    if (a === 'sair') fechar();
    else if (a === 'dados') Dados3D.abrir();
    else if (a === 'token') { if (window.Token) Token.abrir(); }
    else if (a === 'ini') { const c = document.getElementById('ssIni'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }   // nada de rolar: o total é digitado no combate
    else if (a === 'menos' || a === 'mais') {
      const k = b.dataset.k, q = qtd(k) || 1, max = num(v(k + 'm')) || Infinity, m = MODO[k], sobe = a === 'mais';
      if (!m) { setF(k, Math.min(max, Math.max(0, num(v(k)) + (sobe ? q : -q)))); grava(); return; }
      if (m === 'temp') { setF(k + 't', Math.max(0, num(v(k + 't')) + (sobe ? q : -q))); grava(); tt('Temporários: ' + num(v(k + 't')) + '.'); return; }
      if ((m === 'dano' || m === 'gasta') && sobe) { tira(k, q, m); return; }
      /* cura/recuperação (+) e o − do dano/gasto (desfaz) devolvem; o − da cura tira, sem mexer nos temporários */
      const volta = (m === 'cura' || m === 'recupera') ? sobe : true;
      setF(k, Math.min(max, Math.max(0, num(v(k)) + (volta ? q : -q)))); if (k === 'pv' && num(v('pv')) > 0) o.cond = o.cond.filter(c => c.n !== 'Morrendo'); grava();
    }
    else if ((a === 'dano' || a === 'gasta' || a === 'cura' || a === 'recupera' || a === 'temp') && !qtd(b.dataset.k.slice(0, 2))) {
      const k = b.dataset.k.slice(0, 2); MODO[k] = MODO[k] === a ? '' : a; render();
    }
    else if (a === 'dano' || a === 'gasta') {
      const k = a === 'dano' ? 'pv' : 'pm', q = qtd(k); MODO[k] = a; tira(k, q, a);
    }
    else if (a === 'cura' || a === 'recupera') { const k = a === 'cura' ? 'pv' : 'pm', q = qtd(k); MODO[k] = a; const max = num(v(k + 'm')) || Infinity; setF(k, Math.min(max, num(v(k)) + q)); if (k === 'pv') o.cond = o.cond.filter(c => c.n !== 'Morrendo'); grava(); }
    else if (a === 'temp') { const k = b.dataset.k, base = k.slice(0, 2), q = qtd(base); MODO[base] = 'temp'; setF(k, q); grava(); tt(q + ' temporários.'); }
    else if (a === 'addcond') janelaCond();
    else if (a === 'vercond') verCond(o.cond[i]);
    else if (a === 'tiracond') { o.cond.splice(i, 1); grava(); }
    else if (a === 'addcont') janelaCont();
    else if (a === 'cmenos' || a === 'cmais') { const c = o.cont[i]; if (!c) return; c.v = nu(c.v) + (a === 'cmais' ? 1 : -1); if (nu(c.max)) c.v = Math.min(nu(c.max), c.v); c.v = Math.max(0, c.v); grava(); }
    else if (a === 'tiracont') { o.cont.splice(i, 1); grava(); }
    else if (a === 'addmag') janelaMag();
    else if (a === 'vermag') { const m = o.mag[i], s = magTodas().find(x => x.n === m.n); mostra(m.n, s ? magFala(s) : Usos.explica(m.n), m.r, magImg(s || {})); }
    else if (a === 'tiramag') { o.mag.splice(i, 1); grava(); }
    else if (a === 'rodada') passaRodada();
    else if (a === 'descanso') mudaVital('', 'descanso');
    else if (a === 'limpa') { o.cond = []; o.mag = []; grava(); tt('Condições e magias ativas encerradas.'); }
    else if (a === 'limpalog') { o.log = []; grava(); }
  });
  /* rolagens (da ficha ou daqui) entram no histórico da sessão do personagem */
  addEventListener('ficha:rolagem', e => { if (VER || !S) return; const d = e.detail, o = ss(); o.log.unshift({ t: Date.now(), rot: d.rotulo, total: d.total, txt: d.txt, crit: d.crit, falha: d.falha }); o.log = o.log.slice(0, 60); save(); if (aberto()) render(); });

  /* botão de entrada, no topo da ficha */
  function botaoEntrada() {
    const fh = document.getElementById('fh'); if (!fh || document.getElementById('ssbtn')) return;
    const bt = document.createElement('button'); bt.id = 'ssbtn'; bt.className = 'ss-entrar'; bt.type = 'button';
    bt.innerHTML = `<i class="ss-entrar-ico">${SVG.livro}</i><span><b>Modo sessão</b><small>Vida, testes, condições e rolagens à mão durante o jogo</small></span>`;
    bt.addEventListener('click', abrir); fh.parentNode.insertBefore(bt, fh);
  }
  botaoEntrada();
  /* a mesma lógica para a ficha de jogo (retrato.js): k 'pv'|'pm'; a 'menos'|'mais'|'temp'|'descanso' */
  function mudaVital(k, a, q, quieto) {
    const o = ss();
    if (a === 'descanso') { Usos.descanso(); const o2 = ss(), x = o2.cond.find(ehExa); let ex = ''; if (x) { const n = nvExa(x) - 1; if (n) x.v = n; else o2.cond = o2.cond.filter(c => c !== x); ex = n ? ` Exaustão: ${n}º nível.` : ' A exaustão passou.'; } grava(); tt('Descansou: usos das habilidades de volta. PV e PM não mudam.' + ex); return; }   // o Descanso não enche PV nem PM (regra do dono, 0.23.0.1)
    if (a === 'menos') { tira(k, q, quieto ? 'quieto' : k === 'pv' ? 'dano' : 'gasta'); return; }
    if (a === 'temp') { setF(k + 't', q); grava(); tt(q + ' temporários.'); return; }
    const max = num(v(k + 'm')) || Infinity; setF(k, Math.min(max, num(v(k)) + q)); if (k === 'pv' && num(v('pv')) > 0) o.cond = o.cond.filter(c => c.n !== 'Morrendo'); grava();
  }
  function efeito(op, tipo, i) {
    const o = ss(), x = o[tipo][i]; if (!x) return;
    if (op === 'tira') { o[tipo].splice(i, 1); grava(); return; }
    if (tipo === 'cond') { verCond(x); return; }
    const s = magTodas().find(y => y.n === x.n); mostra(x.n, s ? magFala(s) : Usos.explica(x.n), x.r, magImg(s || {}));
  }
  window.Sessao = { nomeCond, textoCond, abrir, fechar, aberto, render, vital: mudaVital, efeito, condicao: janelaCond, passaRodada };
})();
