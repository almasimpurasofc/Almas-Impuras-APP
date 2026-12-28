/* Mapa próprio · notas (alfinetes) e Mostrar aos jogadores (pedido do dono).
   Nota = item {t:'nota', camada:'texto', nome, txt, cor, x, y, vis}. Nasce escondida (vis:false): só o mestre a tem, nem em dados ela sai do aparelho dele
   (daVer, em rede.js). Revelar é vis:true, um toque. Tocar no alfinete abre a janelinha; arrastar muda de lugar, sem ímã.
   Mostrar: uma imagem ou um texto abre na tela de todos, ou só de quem o mestre escolher. Recado {k:'mostra', id, tit, txt, im, ims}; id 0 = tirar.
   RD.mostra = o que está sendo mostrado. Para todos, vai também no retrato da nuvem; para alguns, só pela linha direta deles. */
const NOTA_COR = '#c2273f', raioNota = () => Math.max(24, 13 / cam().z), notaVe = i => !!i && i.t === 'nota' && (i.vis || E.papel === 'mestre');
const caixaNota = () => { const r = raioNota(); return [-r, -r * 2.5, r, 0]; };
const GOTA = Array.from({ length: 23 }, (_, k) => { const a = (145 + k * 250 / 22) * Math.PI / 180; return [Math.cos(a), Math.sin(a) - 1.5]; }).concat([[0, 0]]);
function pintaNota(i, alfa) {
  const r = raioNota(), g = (k, c, a) => soltos(preenche(GOTA.map(p => [p[0] * k, (p[1] + 1.5) * k - 1.5])), i.x, i.y, r, c, a * alfa);
  g(1.16, '#140a0a', .75); g(1, '#e9c27a', 1); g(.8, '#241013', 1); const q = .5 * r; soltos([0, -q, q, 0, 0, q, 0, -q, 0, q, -q, 0], i.x, i.y - 1.5 * r, 1, corBoa(i.cor, NOTA_COR), alfa);
}
const TIT_MAX = 80, TXT_MAX = 6000, textoNota = i => (i.txt ? `<div class="nota-t">${esc(i.txt)}</div>` : '');
let NOTAB = null;
function abreNota(i) {
  if (!notaVe(i)) return; const M = E.papel === 'mestre', r = tela.getBoundingClientRect(), [x, y] = naTela(i.x, i.y - raioNota() * 2.5), b = (a, n, t) => `<button type="button" class="op" data-no="${a}">${ic(n)}<span><b>${t}</b></span></button>`;
  E.sel.clear(); mudou(); popup(null, (textoNota(i) || (M ? '' : '<p class="nota-v">Sem texto.</p>')) + (M ? `<p class="nota-v">${i.vis ? 'Os jogadores veem este alfinete e podem ler.' : 'Só você vê.'}</p>${b('ve', i.vis ? 'olhono' : 'olho', i.vis ? 'Esconder dos jogadores' : 'Revelar aos jogadores')}${b('mostra', 'gente', 'Mostrar na tela deles')}<div class="duas">${b('edita', 'lapis', 'Editar')}${b('apaga', 'apaga', 'Apagar')}</div>` : ''), esc(i.nome || 'Nota'), [r.left + x, r.top + y]);
  $('#popup').dataset.ch = 'nota'; NOTAB = i.id;
}
/* a nota aberta mudou, sumiu ou foi escondida enquanto eu lia */
function notaSe() { const p = $('#popup'); if (!NOTAB) return; if (p.hidden || p.dataset.ch !== 'nota') { NOTAB = null; if (p.hidden && p.dataset.ch === 'nota') p.innerHTML = ''; return; } const i = itens().get(NOTAB); if (!notaVe(i)) { NOTAB = null; fechaPopups(); p.innerHTML = ''; } }
$('#popup').addEventListener('click', e => {
  const b = e.target.closest('[data-no]'), i = b && itens().get(NOTAB); if (!i) return; const a = b.dataset.no; fechaPopups(); NOTAB = null;
  if (a === 've') { muda([i.id], () => ({ vis: !i.vis })); avisa(i.vis ? 'Nota escondida dos jogadores' : 'Nota revelada aos jogadores'); } else if (a === 'edita') notaJan([i.x, i.y], i); else if (a === 'apaga') { tira([i.id]); avisa('Nota apagada', 'Desfazer', desfaz); } else mostraPop({ tit: i.nome, txt: i.txt });
});
function notaJan(w, i) {
  let c = corBoa(i && i.cor, NOTA_COR); janela(`<h2>${i ? 'Editar a nota' : 'Nova nota'}</h2><input type="text" class="largo" id="ntit" maxlength="${TIT_MAX}" placeholder="Título" autocomplete="off" value="${i ? esc(i.nome || '') : ''}"><textarea id="ntxt" class="nota-e" maxlength="${TXT_MAX}" placeholder="O que há aqui, segredos, o que os jogadores vão ler…">${i ? esc(i.txt || '') : ''}</textarea>${cores('ncor', c)}<label><span>Os jogadores podem ver<small>Desligado, só você vê o alfinete</small></span><input type="checkbox" id="nvis"${i && i.vis ? ' checked' : ''}></label><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="nok">Pronto</button></div>`, j => {
    $('.cores', j).insertAdjacentHTML('afterbegin', `<button type="button" data-ncor="${NOTA_COR}" class="${c === NOTA_COR ? 'on' : ''}" style="background:${NOTA_COR}" aria-label="Carmim"></button>`); $('.cores', j).onclick = e => { const b = e.target.closest('[data-ncor]'); if (b) { c = b.dataset.ncor; $$('[data-ncor]', j).forEach(x => x.classList.toggle('on', x === b)); } };
    $('#nok', j).onclick = () => { const nome = $('#ntit').value.trim(), txt = $('#ntxt').value.trim(), vis = $('#nvis').checked; if (!nome && !txt) return $('#ntit').focus(); fechaJanela(); Ferr.nome = 'mover'; if (i) muda([i.id], () => ({ nome, txt, cor: c, vis })); else { poe({ t: 'nota', camada: 'texto', nome, txt, cor: c, x: w[0], y: w[1], vis }); avisa(vis ? 'Nota criada. Os jogadores já veem' : 'Nota criada. Só você vê'); } mudou(); };
  });
}

/* ---------- mostrar aos jogadores ---------- */
const MOSTRA_T = 15 * 6e4, mostraVale = m => !!m && Date.now() - m.at < MOSTRA_T, mostraPara = (m, q) => mostraVale(m) && (!m.para || m.para.includes(q.con));
/* imagem que vai para todos junto do retrato e da entrada */
const mostraIm = () => { const m = RD.mostra; return hospeda() && mostraVale(m) && !m.para && m.im ? [{ im: m.im }] : []; };
let MO = null;
function mostraPop(o) {
  if (!hospeda()) return avisa('Abra a sala para os jogadores primeiro, em Jogar online'); MO = o; const L = RD.gente.filter(p => p.con !== RD.eu);
  popup(null, `<label class="col">Título<input type="text" id="motit" maxlength="${TIT_MAX}" placeholder="Os jogadores leem" autocomplete="off" value="${esc(o.tit || '')}"></label><h3>Para quem</h3><label>Todos<input type="checkbox" id="motodos" checked></label>${L.map(p => `<label><span class="mo-q" style="--c:${corBoa(p.cor, '#e9c27a')}">${esc(p.nome)}</span><input type="checkbox" data-mo="${esc(p.con)}" checked disabled></label>`).join('') || '<p class="nota-v">Quem está ligado aparece aqui, para escolher.</p>'}<button type="button" class="bt cheio largo" data-mook>${ic('olho')}Mostrar</button>`, 'Mostrar aos jogadores', [innerWidth / 2, innerHeight / 3]); $('#popup').dataset.ch = 'mostra';
}
$('#popup').addEventListener('change', e => { if (e.target.id === 'motodos') $$('[data-mo]', $('#popup')).forEach(x => { x.disabled = e.target.checked; if (e.target.checked) x.checked = true; }); });
$('#popup').addEventListener('click', e => { if (!e.target.closest('[data-mook]') || !MO) return; const para = $('#motodos').checked ? null : $$('[data-mo]', $('#popup')).filter(x => x.checked).map(x => x.dataset.mo), tit = $('#motit').value.trim(); if (para && !para.length) return avisa('Escolha ao menos uma pessoa'); fechaPopups(); mostra({ ...MO, tit }, para); });
const recadoMostra = m => ({ k: 'mostra', id: m.id, at: m.at, tit: m.tit, txt: m.txt, im: m.im, so: m.para ? 1 : 0, ims: m.im ? imsDe([{ im: m.im }]) : undefined });
function contaMostra(q, m) { const r = recadoMostra(m); if (q.conta && r.ims) r.ims = comNuvem(r.ims); fala(q, r); if (q.conta && m.para && m.im) mandaPrivada(q, m.im).catch(e => console.warn('imagem', e)); }
function mostra(o, para) {
  if (!hospeda()) return; tiraMostra(true); const m = RD.mostra = { id: novoId(), at: Date.now(), tit: String(o.tit || '').slice(0, TIT_MAX), txt: String(o.txt || '').slice(0, TXT_MAX), im: o.im, para }; for (const q of RD.q.values()) if (q.dentro && mostraPara(m, q)) contaMostra(q, m); if (!para) agendaNuvem(); visor(m, true);
}
function tiraMostra(calado) { const m = RD.mostra; RD.mostra = null; if (!m || !hospeda()) return; for (const q of RD.q.values()) if (q.dentro) fala(q, { k: 'mostra', id: 0, de: m.id }); if (!m.para) agendaNuvem(); if (!calado) { fechaVisor(); avisa('Saiu da tela dos jogadores'); } }
/* jogador: chegou algo para ver. O mesmo não abre duas vezes. null = a nuvem não tem nada para todos; o que é só para você fica */
const VISTO = new Set();
function chegaMostra(m) {
  if (!m || !m.id) { if (VI.m && !VI.meu && (m ? !m.de || m.de === VI.m.id : !VI.m.so)) fechaVisor(); return; } if (!visita() || VISTO.has(m.id) || !mostraVale({ at: +m.at || 0 })) return; VISTO.add(m.id); const im = typeof m.im === 'string' && /^[\w:. À-ÿ-]{1,140}$/.test(m.im) ? m.im : '';
  if (im && m.ims) { anotaImagens({ [im]: m.ims[im] }); faltam(); } visor({ id: m.id, tit: String(m.tit || '').slice(0, TIT_MAX), txt: String(m.txt || '').slice(0, TXT_MAX), im, so: !!m.so });
}
const VI = { m: null, meu: false, u: '' };
const elVisor = () => $('#visor') || (() => { const d = document.createElement('div'); d.id = 'visor'; d.hidden = true; d.setAttribute('role', 'dialog'); document.body.append(d); d.addEventListener('click', e => { if (e.target.closest('[data-vf]')) fechaVisor(); else if (e.target.closest('[data-vt]')) tiraMostra(); }); d.addEventListener('pointerdown', e => { const h = e.target.closest('header'); if (h && !e.target.closest('button')) leva(d, e, h, naPagina, q => guardar('mapa:jan:visor', q)); }); return d; })();
function visor(m, meu) {
  VI.m = m; VI.meu = !!meu; const d = elVisor(), nova = d.hidden; d.setAttribute('aria-label', m.tit || 'Do mestre'); d.innerHTML = `<header><b>${esc(m.tit || (meu ? 'Mostrando' : 'Do mestre'))}</b><button type="button" class="ico" data-vf title="Fechar" aria-label="Fechar">${ic('fecha')}</button></header><div class="vi-c">${m.im ? '<div class="vi-i"></div>' : ''}${textoNota(m)}</div>${meu ? `<footer><small>${m.para ? 'Na tela de ' + esc(m.para.map(nomePes).join(', ')) : 'Na tela de todos'}</small><button type="button" class="bt" data-vt>Tirar da tela deles</button></footer>` : ''}${PEGAS}`;
  d.hidden = false; poeTam(d, tamDe('visor')); if (m.im) visorIm(m.im); lugarVisor(); if (nova) abreSuave(d);
}
/* onde foi deixada, ou no meio */
function lugarVisor() { const d = $('#visor'); if (d && !d.hidden) poeEm(d, ...(guardado('mapa:jan:visor', null) || [(innerWidth - d.offsetWidth) / 2, (innerHeight - d.offsetHeight) / 2])); }
function soltaU() { if (VI.u) URL.revokeObjectURL(VI.u); VI.u = ''; }
/* a imagem entra quando chega; até lá, a miniatura */
function visorIm(id) {
  const m = VI.m, d = $('#visor'); if (!m || m.im !== id || !d || d.hidden) return; const c = $('.vi-i', d), e = E.imagens.get(id); if (!c || !e) return; soltaU(); const b = animaOn && e.anim || e.blob, el = document.createElement(b && /^video\//.test(b.type) ? 'video' : 'img'), src = b ? VI.u = URL.createObjectURL(b) : e.tela ? e.tela.toDataURL() : e.url || e.mini || '';
  if (el.tagName === 'VIDEO') Object.assign(el, { muted: true, loop: true, autoplay: true, playsInline: true }); else el.alt = m.tit || 'Imagem do mestre'; if (e.w && e.h) { el.width = e.w; el.height = e.h; } el.onload = el.onloadedmetadata = lugarVisor; el.src = src; c.classList.toggle('falta', !b && !e.tela && !e.url); c.replaceChildren(el); lugarVisor();
}
function fechaVisor() { const d = $('#visor'); VI.m = null; soltaU(); if (d) { d.hidden = true; d.innerHTML = ''; } }
addEventListener('resize', () => { const d = $('#visor'); if (d && !d.hidden) { poeTam(d, tamDe('visor')); lugarVisor(); } });
