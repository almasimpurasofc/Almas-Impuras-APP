/* Mapa próprio · interface: barras, doca de imagens, menu da seleção, janelas, medidor e teste de desempenho. */
const IC = {
  mover: 'M5 3l13 8-6 1.5L9 19z', area: 'M4 8V4h4M12 4h0M16 4h4v4M20 12v0M20 16v4h-4M12 20h0M8 20H4v-4M4 12h0', mao: 'M8 12V6a1.5 1.5 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v8c0 4-2.500 6.500-6 6.500-3 0-4.500-1.500-6-4L3.500 13a1.500 1.500 0 012.500-1.500L8 14',
  medir: 'M4 15L15 4l5 5L9 20zM8 11l2 2M11 8l2 2M14 5l2 2', caminho: 'M5 19h5V9h9M5 19h0M19 9l-3-3M19 9l-3 3', desenho: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', pincel: 'M4 17c3-6 5 4 8-2s4-9 8-8', linha: 'M5 19L19 5', ret: 'M4 6h16v12H4z', circ: 'M12 4a8 8 0 100 16 8 8 0 000-16z', tri: 'M12 5l8 14H4z', hex: 'M8 5h8l4 7-4 7H8l-4-7z', pol: 'M5 9l8-5 7 7-4 9H7z', borracha: 'M9 19l-5-5L14 4l6 6-9 9zM9 9l6 6M11 19h9',
  nevoa: 'M7 15a4 4 0 01.5-8A5.500 5.500 0 0118 8.500 3.300 3.300 0 0117.500 15zM5 18.500h10M9 21.500h10', parede: 'M3 5h18v14H3zM3 9.700h18M3 14.300h18M9 5v4.700M15 5v4.700M6 9.700v4.600M12 9.700v4.600M18 9.700v4.600M9 14.300V19M15 14.300V19', porta: 'M7 21V5a2 2 0 012-2h6a2 2 0 012 2v16M4 21h16M14 12v1', janela: 'M5 4h14v16H5zM12 4v16M5 12h14', cortina: 'M4 4h16M6 4c0 7-1 11-2 16h4c1-5 2-9 2-16M14 4c0 7 1 11 2 16h4c-1-5-2-9-2-16', luz: 'M12 3c1 4 5 5.500 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 1.500 1 2 1.500 2C11 8.500 10.500 6 12 3zM9 21h6', visao: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 8.500v7M8.500 12h7', texto: 'M5 7V4h14v3M12 4v16M9 20h6', ponteiro: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400',
  desfaz: 'M9 14L4 9l5-5M4 9h10a5.500 5.500 0 010 11h-3', refaz: 'M15 14l5-5-5-5M20 9H10a5.500 5.500 0 000 11h3', cenas: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z', grade: 'M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16', olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', olhono: 'M4 4l16 16M9.500 5.300A9 9 0 0112 5c6 0 10 7 10 7a17 17 0 01-3 3.700M6 7a16 16 0 00-4 5s4 7 10 7a9 9 0 004-1',
  medidor: 'M4 17a8.500 8.500 0 1116 0M12 15l4-5', mais: 'M12 5v14M5 12h14', menos: 'M5 12h14', caber: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', trava: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3', solta: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 016.500-1.800', copia: 'M8 8h12v12H8zM16 8V4H4v12h4', camada: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5', apaga: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', nome: 'M4 6h9l7 7-7 7-9-9zM8 10h0', aura: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19z', cheio: 'M4 4h16v16H4z', seta: 'M6 9l6 6 6-6', mapa: 'M9 4L3 6.500v13L9 17l6 3 6-2.500v-13L15 7zM9 4v13M15 7v13', ima: 'M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4zM6 8h4M14 8h4',
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const bt = (a, n, t, x = '', txt = '') => `<button type="button" data-a="${a}" title="${esc(t)}" aria-label="${esc(t)}" ${x}>${ic(n)}${txt}</button>`;
const CORES = ['#e14b4b', '#ee8c35', '#f1cf5b', '#6cc06a', '#3aa6a0', '#4b8ee6', '#8f63dd', '#e07ab8', '#ffffff', '#a99a8c', '#5b4a40', '#1a1210'];
const FERR = [['mover', 'Mover (V)'], ['medir', 'Régua (M)'], ['desenho', 'Desenho (D)'], ['nevoa', 'Névoa (F)'], ['parede', 'Paredes e luz (P)'], ['texto', 'Texto (T)'], ['ponteiro', 'Ponteiro (Q)']];
const ABAS = [['personagem', 'Personagens'], ['objeto', 'Objetos'], ['montaria', 'Montarias'], ['acessorio', 'Acessórios'], ['mapa', 'Mapas']];
const U = { aba: 'personagem', doca: innerWidth > 760, medidor: false };
let avT = 0; const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 2600); };

function mudou() { suja(); if (!mudou.p) { mudou.p = true; queueMicrotask(() => { mudou.p = false; desenhaUi(); }); } avisaExtensao(); grava(); }
/* modos no centro da tela, sem passar por cima da barra da esquerda */
function posModos() { const m = $('#modos'), e = $('#topo-e').getBoundingClientRect(); m.style.left = m.style.maxWidth = ''; if (innerWidth <= 760) return; const w = m.offsetWidth, x = Math.max(innerWidth / 2 - w / 2, e.right + 8), t = innerWidth - x - 10; m.style.left = x + Math.min(w, t) / 2 + 'px'; m.style.maxWidth = t + 'px'; }
addEventListener('resize', posModos);
function desenhaUi() {
  const M = E.papel === 'mestre', f = Ferr.nome, m = modoAtual(); document.body.classList.toggle('jogador', !M);
  $('#topo-e').innerHTML = `<button data-a="cenas" class="nome" title="Cenas" aria-label="Cenas">${ic('cenas')}<span>${esc(E.cena.nome)}</span></button>${bt('grade', 'grade', 'Grade', 'class="so-mestre"')}${bt('papel', M ? 'olho' : 'olhono', M ? 'Ver como jogador' : 'Voltar a mestre', M ? '' : 'class="on"')}${bt('qualidade', 'medidor', 'Desempenho')}${U.ext ? '<hr class="xsep">' + botoesAcoes() : ''}`;
  $('#barra').innerHTML = FERR.map(([k, t]) => bt('f-' + k, k, t, `class="${k === f ? 'on' : ''}${k === 'nevoa' || k === 'parede' ? ' so-mestre' : ''}" aria-pressed="${k === f}"`)).join('') + (U.ext ? '<hr>' + botoesFerr() : '') + '<hr>' + bt('desfaz', 'desfaz', 'Desfazer (Ctrl+Z)', E.feito.length ? '' : 'disabled') + bt('refaz', 'refaz', 'Refazer (Ctrl+Y)', E.refeito.length ? '' : 'disabled');
  let h = !MODOS[f] ? botoesModos() : MODOS[f].length > 1 ? MODOS[f].map(([k, t, i]) => bt('m-' + k, i, t, `class="${k === m ? 'on' : ''}" aria-pressed="${k === m}"`)).join('') : '';
  if (f === 'mover') h += '<hr>' + bt('encaixe', 'ima', 'Encaixar na grade', E.cena.grade.encaixe ? 'class="on" aria-pressed="true"' : '');
  if (f === 'desenho' && m !== 'apagar') h += `<hr><button type="button" data-a="tinta" title="Cor e traço" aria-label="Cor e traço"><i class="amostra" style="background:${Ferr.cor}"></i>${ic('seta')}</button>`;
  if (f === 'nevoa') { if (m !== 'apagar' && m !== 'selecionar') h += `<hr><button type="button" data-a="corte" title="Revelar ou cobrir" class="${Ferr.corte ? 'on' : ''}">${Ferr.corte ? ic('olho') + 'Revelar' : ic('nevoa') + 'Cobrir'}</button>`; h += `<hr><button type="button" data-a="cheia" class="${E.cena.nevoaCheia ? 'on' : ''}" title="Cobrir o mapa inteiro">${ic('cheio')}Preencher</button>`; }
  if (f === 'parede') h += `<hr><button type="button" data-a="luzcena" class="${luzLigada() ? 'on' : ''}" title="Visão dinâmica, claridade e explorado">${ic('visao')}Visão</button>`;
  if (f === 'texto') h += `<button type="button" data-a="tinta" title="Cor do texto" aria-label="Cor do texto"><i class="amostra" style="background:${Ferr.cor}"></i>${ic('seta')}</button><span style="padding:0 12px 0 4px">Toque no mapa para escrever</span>`;
  if (f === 'ponteiro') h += '<span style="padding:10px 14px">Arraste para apontar</span>';
  $('#modos').innerHTML = h; posModos();
  $('#canto').innerHTML = bt('menos', 'menos', 'Afastar') + bt('mais', 'mais', 'Aproximar') + bt('caber', 'mapa', 'Ver o mapa inteiro (0)') + bt('tela', 'caber', 'Tela cheia');
  menuSel();
}
function docaUi() {
  const L = [...E.imagens.values()].filter(e => e.camada === U.aba);
  $('#doca').className = 'so-mestre'; $('#doca').innerHTML = (U.doca ? `<div class="grade"><button type="button" class="it" data-a="enviar"><i>${ic('mais')}</i><span>Enviar imagem</span></button>${L.map(e => `<button type="button" class="it ${e.camada}" data-im="${e.id}"><i style="background-image:url(${e.mini})"></i><span>${esc(e.nome)}</span></button>`).join('')}</div>` : '') + `<nav>${ABAS.map(([k, n]) => `<button type="button" data-aba="${k}" class="${U.doca && k === U.aba ? 'on' : ''}">${n}</button>`).join('')}</nav>`;
}

/* ---------- menu que acompanha a seleção ---------- */
function menuSel() {
  const m = $('#menusel'), L = [...E.sel].map(id => itens().get(id)).filter(Boolean); if (!L.length || E.arrastando || acao || Ferr.nome.startsWith('ext:')) { m.hidden = true; if (!L.length) { $('#ms-x').replaceChildren(); $('#ms-x').dataset.ch = ''; } return; }
  const u = L[0], um = L.length === 1, mestre = E.papel === 'mestre', xb = U.ext ? botoesMenu(L) : '', com = U.ext && embutido(L); let h = ''; m.classList.toggle('com', com);
  if (!mestre) { if (!xb && !com) { m.hidden = true; return; } h = xb; } else {
  if (um && u.t === 'img') h += bt('nome', 'nome', 'Etiqueta'); if (um && u.t === 'txt') h += bt('editatxt', 'texto', 'Editar texto'); if (L.every(i => i.t === 'des' || i.t === 'txt')) h += `<button type="button" data-a="corsel" title="Cor" aria-label="Cor"><i class="amostra" style="background:${u.cor}"></i></button>`;
  if (um && (u.camada === 'personagem' && u.t === 'img' || u.t === 'luz' || (u.t === 'img' && u.camada === 'objeto'))) h += bt('visao', 'luz', 'Visão e luz', u.luz || u.visao ? 'class="on"' : ''); if (um && u.t === 'par' && u.tipo === 'porta') h += bt('porta', 'porta', 'Porta');
  if (L.every(i => i.t === 'nev')) h += `<button type="button" data-a="inverte">${ic(u.corte ? 'nevoa' : 'olho')}${u.corte ? 'Cobrir' : 'Revelar'}</button>`;
  if (!U.ext && L.every(i => i.t === 'img' && i.camada !== 'mapa')) h += bt('aura', 'aura', 'Aura', u.aura ? 'class="on"' : '');
  if (!L.every(i => i.t === 'par')) h += bt('oculta', u.vis ? 'olho' : 'olhono', u.vis ? 'Esconder dos jogadores (H)' : 'Mostrar aos jogadores (H)', u.vis ? '' : 'class="on"') + bt('trava', u.trav ? 'trava' : 'solta', u.trav ? 'Destravar (L)' : 'Travar (L)', u.trav ? 'class="on"' : '') + bt('dup', 'copia', 'Duplicar (Ctrl+D)'); if (u.t !== 'nev' && !daParede(u)) h += bt('camada', 'camada', 'Camada e ordem'); h += '<hr>' + xb + bt('apaga', 'apaga', 'Apagar (Delete)'); }
  if (m.dataset.h !== h) { $('#ms-b').innerHTML = h; m.dataset.h = h; } m.hidden = false; posMenu(L);
}
let posK = '';
/* cartão alto (menu com o painel da extensão): ao lado do token; no celular, embaixo */
function posCartao(m, a, d, w, h, k) { const est = V.w < 700, topo = 62, baixo = V.h - 66; let x, y; if (est) { x = (V.w - w) / 2 - 20; y = V.h - h - 64; } else { x = d[0] + 22; if (x + w > V.w - 66) x = a[0] - w - 22; if (x < 8) x = lim((a[0] + d[0] - w) / 2, 8, Math.max(8, V.w - w - 66)); y = lim((a[1] + d[1] - h) / 2, topo, Math.max(topo, baixo - h)); } m.classList.toggle('fora', d[0] < 0 || a[0] > V.w || d[1] < 0 || a[1] > V.h); m.style.transform = `translate(${Math.round(Math.max(4, x))}px,${Math.round(Math.max(4, y))}px)`; posK = k; }
function posMenu(L) { const c = cam(), k = c.x + '|' + c.y + '|' + c.z + '|' + V.w; const b = caixaMundo(L.map(vivo)), a = naTela(b[0], b[1]), d = naTela(b[2], b[3]), m = $('#menusel'), w = m.offsetWidth, h = m.offsetHeight; if (m.classList.contains('com')) { posCartao(m, a, d, w, h, k); return; } let y = a[1] - h - 50; if (y < 64) y = Math.min(d[1] + 14, V.h - h - 76); if (y < 64) y = 64; m.classList.toggle('fora', d[0] < 0 || a[0] > V.w || d[1] < 0 || a[1] > V.h); m.style.transform = `translate(${Math.round(lim((a[0] + d[0]) / 2 - w / 2, 8, Math.max(8, V.w - w - 62)))}px,${Math.round(y)}px)`; posK = k; }
let medT = 0;
function aoParar() { if (U.medidor) $('#medidor').innerHTML = `<b>parado</b>\nsem gastar desenho\ntela: ${tela.width} × ${tela.height}\nitens: ${V.itens}`; }
function aoQuadro(agora) {
  if (!$('#menusel').hidden) { const c = cam(); if (posK !== c.x + '|' + c.y + '|' + c.z + '|' + V.w) posMenu([...E.sel].map(id => itens().get(id)).filter(Boolean)); }
  if (U.medidor && agora - medT > 400 && V.quadros.length > 5) { medT = agora; const q = V.quadros.slice(-90), s = q.reduce((a, b) => a + b, 0) / q.length, p = [...q].sort((a, b) => b - a)[Math.floor(q.length * .05)], f = 1000 / s; $('#medidor').innerHTML = `<b class="${f > 50 ? '' : f > 30 ? 'md' : 'rm'}">${Math.round(f)}</b> quadros/s\npior: ${Math.round(p)} ms\ntela: ${tela.width} × ${tela.height}\nitens: ${V.itens}`; }
}

/* ---------- popups e janelas ---------- */
let popDe = null;
function popup(de, html) { const p = $('#popup'); if (popDe === de && !p.hidden) return fechaPopups(); popDe = de; p.innerHTML = html; p.hidden = false; const r = de.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; let x = lim(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10), y = r.bottom + 8; if (y + h > innerHeight - 10) y = Math.max(10, r.top - h - 8); p.style.left = x + 'px'; p.style.top = y + 'px'; }
function fechaPopups() { $('#popup').hidden = true; popDe = null; }
function janela(html, ligar) { const j = $('#janela'); j.innerHTML = `<div class="cx" role="dialog" aria-modal="true">${html}</div>`; j.hidden = false; if (ligar) ligar(j); const f = $('input[type=text],textarea', j); if (f) f.focus(); }
const fechaJanela = () => { $('#janela').hidden = true; $('#janela').innerHTML = ''; };
$('#janela').addEventListener('click', e => { if (e.target.id === 'janela' || e.target.closest('[data-fecha]')) fechaJanela(); });
const cores = (a, c) => `<div class="cores">${CORES.map(x => `<button type="button" data-${a}="${x}" class="${x === c ? 'on' : ''}" style="background:${x}" aria-label="Cor ${x}"></button>`).join('')}</div>`;
function pedeTexto(w, i) {
  janela(`<h2>${i ? 'Editar texto' : 'Novo texto'}</h2><textarea id="tx" maxlength="400">${esc(i ? i.txt : '')}</textarea><label>Tamanho<input type="range" id="txt" min="16" max="160" value="${i ? i.tam : 40}"></label><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="txok">Pronto</button></div>`, j => $('#txok', j).addEventListener('click', () => { const t = $('#tx').value.trim(), tam = +$('#txt').value; fechaJanela(); if (i) t ? muda([i.id], () => ({ txt: t, tam })) : tira([i.id]); else if (t) { const [id] = poe({ t: 'txt', camada: 'texto', txt: t, tam, cor: Ferr.cor, x: w[0], y: w[1] }); Ferr.nome = 'mover'; seleciona([id]); } }));
}
function gradePop(de) {
  const g = E.cena.grade, op = (k, l) => l.map(([v, n]) => `<option value="${v}"${g[k] === v ? ' selected' : ''}>${n}</option>`).join('');
  popup(de, `<h3>Grade</h3><label>Mostrar<input type="checkbox" data-g="ver"${g.ver ? ' checked' : ''}></label><label>Tipo<select data-g="tipo">${op('tipo', [['quadrada', 'Quadrada'], ['hexv', 'Hexágono (ponta para cima)'], ['hexh', 'Hexágono (lado para cima)']])}</select></label><label>Opacidade<input type="range" min="0.05" max="1" step="0.05" value="${g.op}" data-g="op"></label><label>Espessura<input type="range" min="1" max="8" step="0.5" value="${g.esp}" data-g="esp"></label>${cores('gcor', g.cor)}<h3>Medida</h3><label>Cada casa vale<input type="text" inputmode="decimal" style="width:76px" value="${String(g.escala).replace('.', ',')}" data-g="escala"></label><label>Unidade<input type="text" style="width:76px" value="${esc(g.un)}" data-g="un"></label><label>Diagonal<select data-g="medida">${op('medida', [['chebyshev', 'Conta 1'], ['alternada', 'Conta 1, 2, 1, 2'], ['euclidiana', 'Distância real'], ['manhattan', 'Sem diagonal']])}</select></label>`);
}
$('#popup').addEventListener('input', e => {
  const k = e.target.dataset.g; if (k) { const g = { ...E.cena.grade }, v = e.target.value; g[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +v : k === 'escala' ? (parseFloat(v.replace(',', '.')) || g.escala) : v; E.cena.grade = g; suja(); grava(); }
  const t = e.target.dataset.t; if (t) { Ferr[t] = +e.target.value; suja(); }
});
$('#popup').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = [...E.sel];
  if (d.gcor) { E.cena.grade = { ...E.cena.grade, cor: d.gcor }; $$('[data-gcor]').forEach(x => x.classList.toggle('on', x === b)); mudou(); }
  else if (d.tcor) { Ferr.cor = d.tcor; $$('[data-tcor]').forEach(x => x.classList.toggle('on', x === b)); mudou(); }
  else if (d.scor) { muda(s, () => ({ cor: d.scor })); fechaPopups(); }
  else if (d.acor) { muda(s, i => ({ aura: d.acor === 'nao' ? undefined : { cor: d.acor, r: i.aura ? i.aura.r : 1 } })); fechaPopups(); }
  else if (d.araio) { muda(s, i => ({ aura: { cor: i.aura ? i.aura.cor : '#4b8ee6', r: +d.araio } })); fechaPopups(); }
  else if (d.cam) { muda(s, () => ({ camada: d.cam })); fechaPopups(); }
  else if (d.ord) { const o = ordenados(), z = d.ord === 'cima' ? topo() : Math.min(...o.map(i => i.z)) - s.length; let n = 0; muda(s, () => ({ z: z + n++ })); fechaPopups(); }
  else if (d.q) { V.qual = d.q; V.nivel = 0; try { localStorage.setItem('mapa:q', d.q); } catch (x) { /* sem espaço */ } poeEscala(escalaAlvo(false)); suja(); fechaPopups(); avisa('Qualidade: ' + b.querySelector('b').textContent); }
  else if (d.a === 'med') { U.medidor = !U.medidor; $('#medidor').hidden = !U.medidor; V.quadros = []; aoParar(); suja(); fechaPopups(); }
  else if (d.a === 'teste') { fechaPopups(); testeDesempenho(); } else if (d.a === 'pesada') { fechaPopups(); cenaPesada(); }
});
function cenasJan() {
  janela(`<h2>Cenas</h2><div class="linhas">${E.cenas.map(c => `<div><button class="bt ${c === E.cena ? 'on' : ''}" data-cena="${c.id}">${esc(c.nome)}</button>${E.cenas.length > 1 ? `<button class="bt" style="flex:none" data-cx="${c.id}" aria-label="Apagar ${esc(c.nome)}">${ic('apaga')}</button>` : ''}</div>`).join('')}</div><label>Nome desta cena<input type="text" id="cnome" value="${esc(E.cena.nome)}" maxlength="60"></label><div class="pes"><button class="bt" id="cescura">Exemplo: masmorra no escuro</button><button class="bt" id="cnova">Nova cena</button><button class="bt cheio" data-fecha>Pronto</button></div>`, j => {
    $('#cnome', j).addEventListener('input', e => { E.cena.nome = e.target.value || 'Cena'; mudou(); }); $('#cescura', j).addEventListener('click', () => { fechaJanela(); cenaEscura(); }); $('#cnova', j).addEventListener('click', () => { abreCena(cenaVazia('Cena ' + (E.cenas.length + 1))); enquadra(); fechaJanela(); U.aba = 'mapa'; U.doca = true; docaUi(); avisa('Escolha um mapa na barra de baixo'); });
    j.firstChild.addEventListener('click', e => { const a = e.target.closest('[data-cena]'), x = e.target.closest('[data-cx]'); if (a) { abreCena(E.cenas.find(c => c.id === a.dataset.cena)); fechaJanela(); } if (x) { if (!x.dataset.sim) { x.dataset.sim = 1; x.textContent = 'Apagar?'; return; } const c = E.cenas.find(c => c.id === x.dataset.cx); E.cenas = E.cenas.filter(o => o !== c); pede('cenas', 'readwrite', l => l.delete(c.id)); pede('explorado', 'readwrite', l => l.delete(c.id)); if (c === E.cena) abreCena(E.cenas[0]); cenasJan(); } });
  });
}

/* ---------- cliques das barras ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-aba]'); if (!b || b.closest('#popup,#janela')) return; const a = b.dataset.a, s = [...E.sel];
  if (b.dataset.aba) { if (U.doca && U.aba === b.dataset.aba) U.doca = false; else { U.doca = true; U.aba = b.dataset.aba; } return docaUi(); }
  if (a.startsWith('f-')) return ferramenta(a.slice(2)); if (a.startsWith('m-')) { fimPoligono(); Ferr.modo[Ferr.nome] = a.slice(2); Ferr.regua = null; if (a !== 'm-selecionar') E.sel.clear(); return mudou(); }
  const u = itens().get(s[0]);
  ({
    desfaz, refaz, cenas: cenasJan, grade: () => gradePop(b), encaixe: () => { E.cena.grade = { ...E.cena.grade, encaixe: !E.cena.grade.encaixe }; mudou(); avisa(E.cena.grade.encaixe ? 'Encaixe na grade ligado' : 'Movimento livre'); },
    papel: () => { E.papel = E.papel === 'mestre' ? 'jogador' : 'mestre'; E.sel.clear(); if (Ferr.nome === 'nevoa' || Ferr.nome === 'parede') { fimPoligono(); Ferr.nome = 'mover'; } mudou(); avisa(E.papel === 'mestre' ? 'Visão do mestre' : 'Visão do jogador'); },
    qualidade: () => popup(b, `<h3>Qualidade da imagem</h3>${[['auto', 'Automática', 'Nítida parada; mais leve enquanto se move'], ['nitido', 'Nítida', 'Resolução total da tela'], ['equilibrado', 'Equilibrada', '1,5 ponto por ponto'], ['maximo', 'Máximo desempenho', '1 ponto por ponto']].map(([k, n, d]) => `<button class="op ${V.qual === k ? 'on' : ''}" data-q="${k}"><span><b>${n}</b><small>${d}</small></span></button>`).join('')}<h3>Medir</h3><button class="op" data-a="med"><span><b>${U.medidor ? 'Esconder' : 'Mostrar'} o medidor</b></span></button><button class="op" data-a="teste"><span><b>Teste de 12 segundos</b><small>Move o mapa sozinho e mostra o resultado</small></span></button><button class="op" data-a="pesada"><span><b>Abrir a cena pesada</b><small>60 tokens, 12 auras, névoa e desenhos</small></span></button>`),
    tinta: () => popup(b, cores('tcor', Ferr.cor) + (Ferr.nome === 'desenho' ? `<label>Traço<input type="range" min="2" max="60" value="${Ferr.esp}" data-t="esp"></label><label>Preenchimento<input type="range" min="0" max="1" step="0.05" value="${Ferr.preen}" data-t="preen"></label>` : '')),
    corte: () => { Ferr.corte = !Ferr.corte; mudou(); }, cheia: () => { E.cena.nevoaCheia = !E.cena.nevoaCheia; mudou(); avisa(E.cena.nevoaCheia ? 'Mapa coberto. Desenhe para revelar.' : 'Névoa geral retirada'); },
    mais: () => zoomEm(V.w / 2, V.h / 2, 1.3), menos: () => zoomEm(V.w / 2, V.h / 2, 1 / 1.3), caber: () => enquadra(caixaMundo([...itens().values()].filter(i => i.t !== 'nev'))), tela: () => { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => avisa('Este navegador não permitiu a tela cheia')); },
    polok: () => fimPoligono(true), polnao: () => fimPoligono(), enviar: () => $('#arq').click(),
    nome: () => janela(`<h2>Etiqueta</h2><p>Aparece embaixo da imagem para todos.</p><input type="text" class="largo" id="et" maxlength="40" value="${esc(u.etq || '')}"><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="etok">Pronto</button></div>`, j => { const ok = () => { const v = $('#et').value.trim(); fechaJanela(); muda([u.id], () => ({ etq: v })); }; $('#etok', j).addEventListener('click', ok); $('#et', j).addEventListener('keydown', x => { if (x.key === 'Enter') ok(); }); }),
    editatxt: () => pedeTexto([u.x, u.y], u), corsel: () => popup(b, cores('scor', u.cor)), inverte: () => muda(s, () => ({ corte: !u.corte })), oculta: () => muda(s, () => ({ vis: !u.vis })), trava: () => muda(s, () => ({ trav: !u.trav })), dup: () => seleciona(duplica(s.map(id => itens().get(id)))), apaga: () => tira(s),
    aura: () => popup(b, `<h3>Aura</h3>${cores('acor', u.aura && u.aura.cor)}<h3>Alcance</h3>${[1, 2, 3, 6].map(n => `<button class="op ${u.aura && u.aura.r === n ? 'on' : ''}" data-araio="${n}">${textoDist(n)}</button>`).join('')}<button class="op" data-acor="nao">Sem aura</button>`),
    visao: () => visaoPop(b, u), porta: () => portaPop(u), luzcena: () => luzPop(b),
    camada: () => popup(b, `<h3>Ordem</h3><button class="op" data-ord="cima">Trazer para a frente</button><button class="op" data-ord="baixo">Mandar para trás</button><h3>Camada</h3>${CAMADAS.filter(([k]) => k !== 'nevoa' && k !== 'parede').map(([k, n]) => `<button class="op ${k === u.camada ? 'on' : ''}" data-cam="${k}">${n}</button>`).join('')}`),
  })[a]?.();
});

/* ---------- doca: arrastar para o mapa (ou tocar para pôr no centro) ---------- */
function solte(ent, x, y) { const w = ent.casas * G, h = w * ent.h / ent.w; let p = [x, y]; if (ent.camada === 'mapa') p = [Math.round((x - w / 2) / G) * G + w / 2, Math.round((y - h / 2) / G) * G + h / 2]; else if (E.cena.grade.encaixe) p = encaixa(x, y, w / G, h / G); const [id] = poe({ t: 'img', camada: ent.camada, im: ent.id, nome: ent.nome, w, h, x: p[0], y: p[1], trav: ent.camada === 'mapa', ...(ent.etq ? { etq: ent.etq } : {}) }); Ferr.nome = 'mover'; if (ent.camada === 'mapa') { enquadra(caixaMundo([itens().get(id)])); E.sel.clear(); mudou(); } else seleciona([id]); }
let pega = null;
$('#doca').addEventListener('pointerdown', e => { const b = e.target.closest('[data-im]'); if (b) pega = { ent: E.imagens.get(b.dataset.im), x: e.clientX, y: e.clientY, id: e.pointerId, toque: e.pointerType === 'touch' }; });
addEventListener('pointermove', e => { if (!pega || e.pointerId !== pega.id) return; if (!pega.f && (pega.toque ? pega.y - e.clientY > 10 : Math.hypot(e.clientX - pega.x, e.clientY - pega.y) > 6)) { pega.f = document.createElement('div'); pega.f.className = 'fantasma'; pega.f.style.backgroundImage = `url(${pega.ent.mini})`; document.body.append(pega.f); } if (pega.f) { pega.f.style.left = e.clientX + 'px'; pega.f.style.top = e.clientY + 'px'; } });
addEventListener('pointerup', e => { const p = pega; if (!p || e.pointerId !== p.id) return; pega = null; if (p.f) { p.f.remove(); if (!document.elementFromPoint(e.clientX, e.clientY)?.closest('#doca')) solte(p.ent, ...daTela(e.clientX, e.clientY)); } else if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) solte(p.ent, cam().x, cam().y); });
addEventListener('pointercancel', () => { if (pega && pega.f) pega.f.remove(); pega = null; });

/* ---------- enviar imagens (ficam só neste aparelho) ---------- */
async function recebe(arqs, camada, onde) {
  for (const f of [...arqs].filter(f => /\.(dd2vtt|uvtt|df2vtt)$/i.test(f.name))) await recebeUvtt(f, onde);
  for (const f of [...arqs].filter(f => f.type.startsWith('image/'))) {
    let b; try { b = await createImageBitmap(f); } catch (x) { avisa('Não consegui ler ' + f.name); continue; }
    const c = document.createElement('canvas'), k = 160 / Math.max(b.width, b.height); c.width = Math.max(1, b.width * k); c.height = Math.max(1, b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    const m = f.name.match(/(\d{1,3})\s*[x×]\s*(\d{1,3})/i), chute = [70, 100, 140, 150, 50, 200].find(n => b.width % n === 0 && b.height % n === 0) || 100, w = b.width, h = b.height; b.close();
    const ent = { nome: f.name.replace(/\.\w+$/, ''), camada, blob: f, w, h, mini: c.toDataURL('image/webp', .8), casas: camada === 'mapa' ? (m ? +m[1] : Math.max(1, Math.round(w / chute))) : 1 };
    const fim = () => { registraImagem(ent, true); docaUi(); solte(ent, ...(onde || [cam().x, cam().y])); };
    if (camada === 'mapa') await new Promise(ok => { janela(`<h2>Tamanho do mapa</h2><p>Quantas casas este mapa tem de largura? A imagem tem ${w} × ${h} pontos.</p><label>Casas de largura<input type="text" inputmode="numeric" id="mc" value="${ent.casas}"></label><div class="pes"><button class="bt cheio" id="mcok">Colocar no mapa</button></div>`, j => $('#mcok', j).addEventListener('click', () => { ent.casas = lim(Math.round(+$('#mc').value) || ent.casas, 1, 500); fechaJanela(); fim(); ok(); })); const o = new MutationObserver(() => { if ($('#janela').hidden) { o.disconnect(); ok(); } }); o.observe($('#janela'), { attributes: true }); }); else fim();
  }
}
$('#arq').addEventListener('change', e => { recebe(e.target.files, U.aba); e.target.value = ''; });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length && E.papel === 'mestre') recebe(e.dataTransfer.files, U.aba, daTela(e.clientX, e.clientY)); });

/* ---------- teste de desempenho: o mesmo passeio sempre, para comparar aparelhos e qualidades ---------- */
function testeDesempenho() {
  const c0 = { ...cam() }, L = [...itens().values()].filter(i => i.camada === 'personagem' && !i.trav).slice(0, 12), b = caixaMundo([...itens().values()].filter(i => i.t !== 'nev')), Q = [], CP = [], EL = []; let ini = 0; const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, rx = (b[2] - b[0]) / 2, ry = (b[3] - b[1]) / 2; E.sel.clear(); fechaPopups(); desenhaUi(); avisa('Teste em andamento…');
  V.teste = (agora, d) => {
    if (!ini) ini = agora; const t = (agora - ini) / 1000, c = cam(); if (d && t > .5) { Q.push(d); CP.push(V.cpu); EL.push(V.esc); }
    c.z = Math.exp(Math.log(.45) + (Math.sin(t * .9) + 1) / 2 * Math.log(4)); c.x = mx + Math.sin(t * .8) * rx * .7; c.y = my + Math.cos(t * 1.1) * ry * .7; mexeAte = agora + 200;
    E.arrasto = new Map(L.map((i, k) => [i.id, { x: i.x + Math.sin(t * 2 + k) * G, y: i.y + Math.cos(t * 2 + k) * G }]));
    if (t > 12.5) { V.teste = null; E.arrasto = null; Object.assign(c, c0); suja(); const m = Q.reduce((a, b) => a + b, 0) / Q.length, o = [...Q].sort((a, b) => b - a), p1 = o.slice(0, Math.max(1, Math.round(o.length * .01))).reduce((a, b, _, l) => a + b / l.length, 0), e = EL.reduce((a, b) => a + b, 0) / EL.length, r = { media: Math.round(1000 / m), pior: Math.round(1000 / p1), trava: Q.filter(d => d > 50).length, cpu: Math.round(CP.reduce((a, b) => a + b, 0) / CP.length * 10) / 10, tela: `${Math.round(V.w * e)} × ${Math.round(V.h * e)}`, qual: { auto: 'Automática', nitido: 'Nítida', equilibrado: 'Equilibrada', maximo: 'Máximo desempenho' }[V.qual] }; V.resultado = r;
      janela(`<h2>Resultado do teste</h2><table><tr><td>Quadros por segundo</td><td>${r.media}</td></tr><tr><td>Nos piores momentos</td><td>${r.pior}</td></tr><tr><td>Travadas (mais de 50 ms)</td><td>${r.trava}</td></tr><tr><td>Preparo de cada quadro</td><td>${String(r.cpu).replace('.', ',')} ms</td></tr><tr><td>Resolução média</td><td>${r.tela}</td></tr><tr><td>Qualidade</td><td>${r.qual}</td></tr><tr><td>Cena</td><td>${esc(E.cena.nome)}</td></tr></table><div class="pes"><button class="bt cheio" data-fecha>Fechar</button></div>`); }
  }; V.quadros = []; suja(1);
}
