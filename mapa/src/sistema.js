/* Mapa próprio · outros sistemas. sala.sistema: sem nada ou 'almas' = Almas Impuras (extensão inteira); 'novo' = mesa sem regra nenhuma, em que o
   mestre cria barras, contadores e efeitos; 'pf' = Pathfinder 1e (pathfinder.js, em SISTEMAS.pf). Sistema novo entra em SISTEMAS e usa a mesma ficha do token:
     i.meta['mapa/ficha'] = { ver, b: [{id,n,v,m,cor,lado}], c: [{id,n,v,cor,ver}], e: [efeitos criados], a: [em curso] }
     e = {id,n,d,cor, k visual ao usar, alvo 'eu'|'outro'|'area', raio (casas), dur 0 na hora | n rodadas | -1 até encerrar, anim, aura {e,n}, gasta (id de barra ou contador), gq}
     a = {id, de (id do efeito), n, cor, anim, aura, r (rodadas que faltam, -1 = sem fim), area}
   ver: 'usa' os jogadores mexem · 'tudo' (padrão) veem · 'barra' só as barras, sem números · 'nada'.
   sala.modelo = {ver,b,c,e} com que os tokens novos entram. A vez fica na cena: meta['mapa/ordem'] = {l:[{id,tok,n,v}], vez, rod, on}.
   Quem desenha é ext/geral.html (ferramentas/geral.js). Nada é sorteado. */
const SISTEMAS = { almas: ['Almas Impuras', 'Fichas, magias, condições e os tokens do aplicativo'], novo: ['Novo', 'Só o que você criar: barras, contadores e efeitos'] };
const FG = 'mapa/ficha', ORDEM = 'mapa/ordem', geral = () => !!E.sala && !!E.sala.sistema && E.sala.sistema !== 'almas';
const DIAG = [['alt', 'Diagonal Alternativa', 'AIMP 2e e D&D 3.5e'], ['tab', 'Tabuleiro', 'D&D 5e']], diagAtual = () => E.cena.grade.diag || (E.sala && E.sala.diag) || 'alt';
const temFichaG = i => i.t === 'img' && ['personagem', 'montaria', 'objeto'].includes(i.camada);
const fichaG = i => { const f = (i.meta || {})[FG] || {}, l = k => Array.isArray(f[k]) ? f[k] : []; return { ver: f.ver || 'tudo', b: l('b'), c: l('c'), e: l('e'), a: l('a'), ...(f.pf ? { pf: f.pf } : {}) }; };
const mudaG = (ids, fn) => muda([].concat(ids), i => { const f = structuredClone(fichaG(i)); return fn(f, i) === false ? null : { meta: { ...i.meta, [FG]: f } }; });
const acharG = (f, id) => f.b.find(x => x.id === id) || f.c.find(x => x.id === id), numG = (t, d = 0) => { const n = parseInt(String(t).replace(/[−–]/g, '-').replace(/[^\d-]/g, ''), 10); return Number.isFinite(n) ? lim(n, -9999, 9999) : d; };
const limpaModelo = f0 => { const f = structuredClone(f0); if (f.pf) descansaPf(f); return { ver: f.ver, b: f.b.map(b => ({ ...b, v: b.m })), c: f.c.map(c => ({ ...c })), e: f.e.map(e => ({ ...e })), ...(f.pf ? { pf: f.pf } : {}) }; };
const metaModelo = () => geral() && E.sala.modelo ? { [FG]: structuredClone(E.sala.modelo) } : undefined;

/* ---------- liga: no lugar das páginas da extensão, uma só, de desenho ---------- */
function ligaGeral() { const q = document.createElement('iframe'); q.className = 'xfundo'; q.tabIndex = -1; q.setAttribute('aria-hidden', 'true'); q.src = EXT + 'geral.html'; document.body.append(q); ACOES = [{ titulo: '', fundo: q }]; U.ext = true; desenhaUi(); return true; }
/* a régua pergunta aqui, em qualquer sala: casas numa diagonal (maior, menor) e o texto da distância */
Hs.medida = (a, b) => diagAtual() === 'tab' ? a : a + Math.floor(b / 2); Hs.rotuloDist = n => textoDist(n);

/* ---------- painel do token, na lateral ---------- */
const nomeDe = (l, k) => (l.find(x => x[0] === k) || [])[1] || '', catG = () => Hs.catalogo || { ao: [], dura: [], auras: [] };
const rodadas = r => r < 0 ? 'até encerrar' : r === 1 ? '1 rodada' : r + ' rodadas';
function resumoG(e, f) { const c = catG(), g = e.gasta && acharG(f, e.gasta); return [e.alvo === 'outro' ? 'em outro token' : e.alvo === 'area' ? 'área de ' + textoDist(e.raio) : '', e.dur ? rodadas(e.dur) : '', g ? `gasta ${e.gq} de ${esc(g.n)}` : '', e.k ? nomeDe(c.ao, e.k).toLowerCase() : ''].filter(Boolean).join(' · '); }
function painelG(L) {
  let d = $('#ms-g'); const cx = $('#ms-x'), u = L[0], ver = U.lado && U.painel && L.length === 1 && temFichaG(u); cx.hidden = !ver; if (!ver) return; cx.classList.remove('espera'); if (!d) { d = document.createElement('div'); d.id = 'ms-g'; cx.append(d); }
  const f = fichaG(u), M = E.papel === 'mestre', bz = (a, i, t, x = '') => `<button type="button" data-g1="${a}" title="${t}" aria-label="${t}" ${x}>${ic(i)}</button>`, vazio = !f.b.length && !f.c.length && !f.e.length && !f.a.length;
  const val = (x, max) => `<label><button type="button" class="gn" data-g1="ed" data-k="${x.id}" ${M ? '' : 'disabled'} title="Editar ${esc(x.n)}">${esc(x.n)}</button><span><input type="text" inputmode="text" data-gv="${x.id}" value="${menosT(x.v)}" aria-label="${esc(x.n)}">${max === undefined ? '' : `<small>/ ${max}</small>`}</span></label>`;
  const h = (ehPf() ? resumoPf(f) : '') + (vazio ? `<p class="gp">Este token está em branco. Crie o que a sua mesa usa.</p>${M && E.sala.modelo ? '<button type="button" class="bt cheio gm" data-g1="modelo">Usar o modelo da sala</button>' : ''}` : '')
    + f.b.map(b => `<div class="gb" style="--k:${esc(b.cor)};--f:${lim(b.v / b.m, 0, 1) * 100}%">${bz('menos', 'menos', 'Tirar 1 de ' + esc(b.n), `data-k="${b.id}"`)}${val(b, b.m)}${bz('mais', 'mais', 'Somar 1 em ' + esc(b.n), `data-k="${b.id}"`)}</div>`).join('')
    + (f.c.length ? `<div class="gc">${f.c.map(c => `<div class="gb" style="--k:${esc(c.cor)}">${bz('menos', 'menos', 'Tirar 1 de ' + esc(c.n), `data-k="${c.id}"`)}${val(c)}${bz('mais', 'mais', 'Somar 1 em ' + esc(c.n), `data-k="${c.id}"`)}</div>`).join('')}</div>` : '')
    + (f.a.length ? `<h4>Em curso</h4>${f.a.map(a => `<div class="ge on" style="--k:${esc(a.cor)}"><i></i><span><b>${esc(a.n)}</b><small>${rodadas(a.r)}</small></span>${a.r > 0 ? bz('passa', 'relogio', 'Passar 1 rodada', `data-k="${a.id}"`) : ''}${bz('fim', 'fecha', 'Encerrar', `data-k="${a.id}"`)}</div>`).join('')}` : '')
    + (f.e.length ? `<h4>Efeitos</h4>${f.e.map(e => `<div class="ge" style="--k:${esc(e.cor)}"><button type="button" data-g1="usa" data-k="${e.id}" title="Usar ${esc(e.n)}"><i></i><span><b>${esc(e.n)}</b><small>${resumoG(e, f) || 'só o nome'}</small></span></button>${M ? bz('ed', 'lapis', 'Editar ' + esc(e.n), `data-k="${e.id}"`) : ''}</div>`).join('')}` : '')
    + (M ? `<div class="gnovo">${[['b', 'Barra'], ['c', 'Contador'], ['e', 'Efeito']].map(([k, n]) => `<button type="button" data-g1="novo" data-k="${k}">${ic('mais')}${n}</button>`).join('')}</div>${vazio ? '' : `<label class="gver">Jogadores<select data-gver>${[['usa', 'Veem e mexem'], ['tudo', 'Veem tudo'], ['barra', 'Só as barras'], ['nada', 'Não veem']].map(([k, n]) => `<option value="${k}"${f.ver === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="ln" data-g1="guarda">${ic('lembra')}<span>Usar como modelo da sala</span></button>`}${E.sala.modelo ? `<button type="button" class="ln" data-g1="semmodelo">${ic('fecha')}<span>Tirar o modelo da sala</span></button>` : ''}` : '');
  if (d.dataset.h !== h) { d.dataset.h = h; d.innerHTML = h; }
}
const alvoG = () => { const u = itens().get([...E.sel][0]); return u && temFichaG(u) ? u : null; };
const poeValor = (id, k, v) => mudaG(id, f => { const x = acharG(f, k); if (!x) return false; let n = 'm' in x ? Math.min(v, x.m) : v; if (n === x.v) return false; if (f.pf && k === PV) n = pvPf(f, x, n); x.v = n; });
$('#ms-x').addEventListener('click', e => {
  const b = e.target.closest('[data-g1]'), u = b && alvoG(); if (!u) return; const a = b.dataset.g1, k = b.dataset.k, f = fichaG(u), x = acharG(f, k); if (a.startsWith('pf')) return cliquePf(a, k, u.id);
  if (a === 'menos' || a === 'mais') { if (x) poeValor(u.id, k, x.v + (a === 'mais' ? 1 : -1)); } else if (a === 'novo') ({ b: barraJan, c: contJan, e: efeitoJan })[k](u.id); else if (a === 'ed') (f.b.some(y => y.id === k) ? barraJan : f.c.some(y => y.id === k) ? contJan : efeitoJan)(u.id, k);
  else if (a === 'usa') usaG(u.id, f.e.find(y => y.id === k)); else if (a === 'fim') mudaG(u.id, f => { f.a = f.a.filter(y => y.id !== k); }); else if (a === 'passa') { const s = []; mudaG(u.id, (f, i) => passaG(f, i, s, k)); acabou(s); }
  else if (a === 'modelo') { mudaG(u.id, f => { Object.assign(f, structuredClone(E.sala.modelo)); }); avisa('Modelo da sala em ' + quem([u])); } else if (a === 'guarda') { E.sala.modelo = limpaModelo(f); gravaSala(E.sala); menuSel(); avisa('Modelo guardado: os próximos tokens já entram assim'); } else if (a === 'semmodelo') { delete E.sala.modelo; gravaSala(E.sala); menuSel(); avisa('Os próximos tokens entram em branco'); }
});
/* 12 = passa a valer 12; -5 e +3 = tira e soma. Para um valor negativo, =-5 */
$('#ms-x').addEventListener('change', e => { const u = alvoG(); if (!u) return; if (e.target.dataset.gver !== undefined) return mudaG(u.id, f => { f.ver = e.target.value; }); const k = e.target.dataset.gv, x = k && acharG(fichaG(u), k); if (!x) return; const t = e.target.value.trim().replace(/[−–]/g, '-'), n = numG(t, x.v); poeValor(u.id, k, /^[+-]/.test(t) && t !== String(x.v) ? x.v + n : n); $('#ms-g').dataset.h = ''; menuSel(); });
$('#ms-x').addEventListener('keydown', e => { if (!e.target.dataset.gv) return; e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); }); $('#ms-x').addEventListener('focusin', e => { if (e.target.dataset.gv) e.target.select(); });

/* ---------- janelas de criar e editar ---------- */
const CORG = ['#c8283a', '#ee8c35', '#f1cf5b', '#4fae5a', '#3aa6a0', '#3b7de0', '#8f63dd', '#d765a8', '#e8e2d6', '#8c7f78'];
const coresG = c => `<div class="cores">${[...new Set([...CORG, c])].map(x => `<button type="button" data-cg="${x}" class="${x === c ? 'on' : ''}" style="background:${x}" aria-label="Cor ${x}"></button>`).join('')}</div>`;
const opG = (l, v) => l.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
/* corpo comum: nome, cor, Excluir e Salvar. le(j) devolve o que foi preenchido, ou null para não fechar */
function criaJan(id, tipo, x, novo, tit, meio, le, liga) {
  let cor = x.cor; janela(`<h2>${tit}</h2><input type="text" class="largo" id="gnome" placeholder="Nome" maxlength="40" autocomplete="off" value="${esc(x.n)}">${coresG(cor)}${meio}<div class="pes">${novo ? '' : '<button class="bt perigo" id="gx">Excluir</button>'}<button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="gok">${novo ? 'Criar' : 'Salvar'}</button></div>`, j => {
    j.firstChild.addEventListener('click', e => { const b = e.target.closest('[data-cg]'); if (b) { cor = b.dataset.cg; $$('[data-cg]', j).forEach(y => y.classList.toggle('on', y === b)); } });
    const tudo = () => { const n = $('#gnome').value.trim(); if (!n) { $('#gnome').focus(); return null; } return { ...x, n, cor, ...le(j) }; }; if (!novo) $('#gx').onclick = () => { fechaJanela(); mudaG(id, f => { f[tipo] = f[tipo].filter(y => y.id !== x.id); }); avisa('Excluído: ' + x.n, 'Desfazer', desfaz); };
    $('#gok').onclick = () => { const r = tudo(); if (!r) return; fechaJanela(); mudaG(id, f => { const k = f[tipo].findIndex(y => y.id === x.id); k < 0 ? f[tipo].push(r) : f[tipo][k] = r; }); }; $('#gnome').onkeydown = e => { if (e.key === 'Enter') $('#gok').click(); }; if (liga) liga(j, tudo);
  });
}
const doToken = (id, l, k) => fichaG(itens().get(id))[l].find(x => x.id === k), usadas = f => new Set([...f.b, ...f.c, ...f.e].map(x => x.cor)), corLivre = id => { const u = usadas(fichaG(itens().get(id))); return CORG.find(c => !u.has(c)) || CORG[0]; };
function barraJan(id, k) {
  const f = fichaG(itens().get(id)), x = doToken(id, 'b', k) || { id: novoId(), n: '', v: 10, m: 10, cor: corLivre(id), lado: f.b.filter(b => b.lado !== 'dir').length > f.b.filter(b => b.lado === 'dir').length ? 'dir' : 'esq' };
  criaJan(id, 'b', x, !k, k ? 'Editar a barra' : 'Nova barra', `<label>Máximo<input type="text" inputmode="numeric" id="gm" value="${x.m}"></label><label>Agora<input type="text" inputmode="numeric" id="gv" value="${k ? x.v : ''}" placeholder="cheia"></label><label>Lado do token<select id="gl">${opG([['esq', 'Esquerdo'], ['dir', 'Direito']], x.lado)}</select></label>`, () => { const m = lim(numG($('#gm').value, x.m), 1, 9999); return { m, v: Math.min(m, numG($('#gv').value, m)), lado: $('#gl').value }; });
}
function contJan(id, k) { const x = doToken(id, 'c', k) || { id: novoId(), n: '', v: 0, cor: corLivre(id), ver: true }; criaJan(id, 'c', x, !k, k ? 'Editar o contador' : 'Novo contador', `<label>Valor<input type="text" inputmode="numeric" id="gv" value="${x.v}"></label><label>Mostrar sobre o token<input type="checkbox" id="gs"${x.ver !== false ? ' checked' : ''}></label>`, () => ({ v: numG($('#gv').value), ver: $('#gs').checked })); }
function efeitoJan(id, k) {
  const f = fichaG(itens().get(id)), c = catG(), x = doToken(id, 'e', k) || { id: novoId(), n: '', d: '', cor: corLivre(id), k: 'explosao', alvo: 'eu', raio: 2, dur: 0, anim: '', aura: null, gasta: '', gq: 1 }, fontes = [...f.b, ...f.c];
  criaJan(id, 'e', x, !k, k ? 'Editar o efeito' : 'Novo efeito', `<h3>Ao usar</h3><label>Visual<select id="gk">${opG([['', 'Nenhum'], ...c.ao], x.k)}</select></label><label>Onde<select id="ga">${opG([['eu', 'Neste token'], ['outro', 'Em outro token'], ['area', 'Numa área do mapa']], x.alvo)}</select></label><label data-se="area">Raio, em casas<input type="text" inputmode="numeric" id="gr" value="${x.raio}"></label>
    ${fontes.length ? `<label>Gasta<select id="gg">${opG([['', 'Nada'], ...fontes.map(y => [y.id, y.n])], x.gasta)}</select></label><label data-se="gasta">Quanto<input type="text" inputmode="numeric" id="gq" value="${x.gq}"></label>` : ''}
    <h3>Duração</h3><label>Dura<select id="gd">${opG([['0', 'Só na hora'], ['r', 'Rodadas'], ['-1', 'Até encerrar']], x.dur > 0 ? 'r' : x.dur)}</select></label><label data-se="rod">Quantas rodadas<input type="text" inputmode="numeric" id="gdr" value="${x.dur > 0 ? x.dur : 3}"></label><label data-se="dura">Enquanto dura<select id="gn">${opG([['', 'Nenhuma animação'], ...c.dura], x.anim)}</select></label><label data-se="aura1">Aura<select id="gu">${opG([['', 'Nenhuma'], ...c.auras], x.aura ? x.aura.e : '')}</select></label><label data-se="aura2">Alcance da aura, em casas<input type="text" inputmode="numeric" id="gun" value="${x.aura ? x.aura.n : 2}"></label>
    <h3>Anotação</h3><textarea id="gt" maxlength="600" placeholder="O que o efeito faz, dados, teste…">${esc(x.d)}</textarea><button type="button" class="bt gtesta" id="gtesta">${ic('olho')}Ver no mapa</button>`, () => {
    const a = $('#ga').value, d = $('#gd').value, dur = d === 'r' ? lim(numG($('#gdr').value, 1), 1, 999) : +d, au = dur && a !== 'area' && $('#gu').value;
    return { d: $('#gt').value.trim(), k: $('#gk').value, alvo: a, raio: lim(numG($('#gr').value, 2), 1, 30), dur, anim: dur ? $('#gn').value : '', aura: au ? { e: au, n: lim(numG($('#gun').value, 2), 1, 30) } : null, gasta: $('#gg') ? $('#gg').value : '', gq: $('#gq') ? lim(numG($('#gq').value, 1), 1, 9999) : 1 };
  }, (j, tudo) => {
    const ve = () => { const a = $('#ga').value, d = $('#gd').value, on = { area: a === 'area', gasta: $('#gg') && $('#gg').value, rod: d === 'r', dura: d !== '0', aura1: d !== '0' && a !== 'area', aura2: d !== '0' && a !== 'area' && $('#gu').value }; $$('[data-se]', j).forEach(y => { y.hidden = !on[y.dataset.se]; }); }; ve(); j.firstChild.addEventListener('change', ve);
    // a janela some por um instante e o visual toca no próprio token, sem gastar nem guardar nada
    $('#gtesta').onclick = () => { if (!$('#gnome').value.trim()) $('#gnome').value = 'Efeito'; const r = tudo(), u = itens().get(id), cv = { ...cam() }; j.classList.add('espia'); document.body.classList.add('espiando'); cam().x = u.x; cam().y = u.y; suja();
      const at = r.dur ? { id: 'espia', n: r.n, cor: r.cor, anim: r.anim, aura: r.aura, r: 1 } : null; mostraG(id, r, r.alvo === 'area' ? [] : [id], r.alvo === 'area' ? areaG(r, u.x, u.y) : undefined); if (at && (at.anim || at.aura)) espiaG(id, at); setTimeout(() => { espiaG(id); Object.assign(cam(), cv); suja(); j.classList.remove('espia'); document.body.classList.remove('espiando'); }, r.dur ? 3400 : 2300); };
  });
}
/* a prévia do que dura fica só no aviso à página de desenho, nunca no token */
const espiaG = (tok, at) => Hs.emite('msg:mapa/espia', { data: { tok, at }, connectionId: 'eu' });

/* ---------- usar ---------- */
const areaG = (e, x, y) => ({ f: 'circulo', R: e.raio, o: [Math.round(x / G), Math.round(y / G)] }), mostraG = (tok, e, alvos, area) => Hs.envia('mapa/usa', { tok, k: e.k, cor: e.cor, n: e.n, alvos, area }, 'ALL');
const podeG = (id, e) => { const f = fichaG(itens().get(id)), x = e.gasta && acharG(f, e.gasta); if (x && x.v < e.gq) { avisa(`${x.n}: precisa de ${e.gq}, tem ${x.v}`); return false; } return true; };
function usaG(id, e) {
  if (!e || !podeG(id, e)) return; if (e.alvo === 'eu') return fazG(id, e, id);
  E.sel.clear(); U.lado = false; mudou(); MIRA.pede(e.alvo === 'area' ? `${e.n}: toque no centro da área` : `${e.n}: toque no alvo`, (i, w) => { if (e.alvo === 'area') { fazG(id, e, id, areaG(e, w[0], w[1])); return true; } if (!i || !temFichaG(i)) { avisa('Toque num token'); return false; } fazG(id, e, i.id); return true; });
}
function fazG(id, e, alvo, area) {
  if (!itens().has(id) || !podeG(id, e)) return; mostraG(id, e, area ? [] : [alvo], area);
  mudaG([...new Set([id, alvo])], (f, i) => { let mexeu = false; const x = i.id === id && e.gasta && acharG(f, e.gasta); if (x) { x.v -= e.gq; mexeu = true; } if (i.id === alvo && e.dur) { f.a = f.a.filter(a => a.de !== e.id); f.a.push({ id: novoId(), de: e.id, n: e.n, cor: e.cor, anim: e.anim, aura: e.aura, r: e.dur, ...(area ? { area } : {}) }); mexeu = true; } return mexeu; });
}
/* conta uma rodada (de um efeito só, se k); o que acaba entra em s */
function passaG(f, i, s, k) { let m = false; for (const a of f.a) if (a.r > 0 && (!k || a.id === k)) { a.r--; m = true; if (!a.r) s.push(`${a.n} (${i.nome || i.etq || 'token'})`); } if (!m) return false; f.a = f.a.filter(a => a.r !== 0); }
const acabou = s => { if (s.length) avisa(`Acabou: ${s.join(', ')}`); return s.length; };

/* ---------- mira: o próximo toque escolhe o alvo; arrastar continua andando pelo mapa ----------
   as barras voltam um pouco depois: o clique que o celular manda após o toque acertaria a que reaparecesse no lugar */
const MIRA = { f: null, pede(t, f) { MIRA.f = f; Ferr.nome = 'mover'; fechaPopups(); $('#mira span').textContent = t; $('#mira').hidden = false; document.body.classList.add('mirando'); }, toca(i, w) { if (MIRA.f(i, w)) MIRA.sai(); }, sai() { if (!MIRA.f) return; MIRA.f = null; $('#mira').hidden = true; setTimeout(() => { if (!MIRA.f) document.body.classList.remove('mirando'); }, 400); } };
$('#mira button').onclick = () => MIRA.sai();

/* ---------- iniciativa ---------- */
const ordemG = () => { const o = (E.cena.meta || {})[ORDEM] || {}, T = o.l || [], fica = x => !x.tok || itens().has(x.tok), l = T.filter(fica), v = T.slice(0, o.vez || 0).filter(fica).length; return { l, vez: v < l.length ? v : 0, rod: o.rod || 1, on: !!o.on }; };
const poeOrdem = o => { Hs.poeCena({ [ORDEM]: o.l.length ? { ...o, vez: lim(o.vez, 0, o.l.length - 1) } : undefined }, o.l.length ? [] : [ORDEM]); desenhaUi(); const p = $('#popup'); if (!p.hidden && p.dataset.ch === 'ordem') $('.pc', p).innerHTML = ordemHtml(); };
const ordenaG = o => { const da = o.on && o.l[o.vez]; o.l = o.l.map((x, n) => [x, n]).sort((a, b) => (b[0].v ?? -1e4) - (a[0].v ?? -1e4) || (ehPf() ? (iniPf(b[0].tok) ?? 0) - (iniPf(a[0].tok) ?? 0) : 0) || a[1] - b[1]).map(x => x[0]); if (da) o.vez = o.l.indexOf(da); return o; };
function entraOrdem(L) { const o = ordemG(), dentro = L.every(i => o.l.some(x => x.tok === i.id)), da = o.on && o.l[o.vez]; if (dentro) o.l = o.l.filter(x => !L.some(i => i.id === x.tok)); else for (const i of L) if (!o.l.some(x => x.tok === i.id)) o.l.push({ id: novoId(), tok: i.id, n: i.nome || i.etq || 'Token', v: null }); if (da) { const k = o.l.indexOf(da); o.vez = k >= 0 ? k : o.vez < o.l.length ? o.vez : 0; } poeOrdem(o); avisa(`${quem(L)}: ${dentro ? 'fora da' : 'na'} iniciativa`); }
function ordemHtml() {
  const o = ordemG(), M = E.papel === 'mestre', bz = (a, i, t) => `<button type="button" class="ico" data-od="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  const l = o.l.map((x, n) => { const i = itens().get(x.tok), e = i && E.imagens.get(i.im); return !M && i && !i.vis ? '' : `<div class="go${o.on && n === o.vez ? ' on' : ''}"><i${e && e.mini ? ` style="background-image:url(${e.mini})"` : ''}></i><b>${esc(x.n)}${ehPf() && M && iniPf(x.tok) !== null ? `<small>Inic. ${sinalPf(iniPf(x.tok))}</small>` : ''}</b>${M ? `<input type="text" inputmode="numeric" data-ov="${x.id}" value="${x.v ?? ''}" placeholder="—" aria-label="Iniciativa de ${esc(x.n)}"><button type="button" class="ico" data-ox="${x.id}" title="Tirar" aria-label="Tirar ${esc(x.n)}">${ic('fecha')}</button>` : `<strong>${x.v ?? '—'}</strong>`}</div>`; }).join('');
  return (l || '<p class="gp">Ninguém na ordem. Toque num token e em Mais (⋮), ou coloque todos.</p>') + (M ? `<div class="gop">${o.l.length ? bz('volta', 'volta', 'Voltar a vez') + `<button type="button" class="bt cheio" data-od="prox">${o.on ? `Próximo<small>Rodada ${o.rod}</small>` : 'Começar'}</button>` + bz('ordena', 'cima', 'Ordenar') + bz('fim', 'fecha', 'Encerrar') : '<button type="button" class="bt cheio" data-od="todos">Colocar todos os personagens</button>'}</div>${l ? '<p class="gp">Role os seus dados e digite o total. Nada é sorteado.</p>' : ''}` : l ? `<p class="gp">Rodada ${o.rod}</p>` : '');
}
const ordemPop = b => popup(b, ordemHtml(), 'Iniciativa');
$('#popup').addEventListener('click', e => {
  const b = e.target.closest('[data-od],[data-ox]'); if (!b) return; const o = ordemG(), a = b.dataset.od, s = [];
  if (b.dataset.ox) { const da = o.l[o.vez]; o.l = o.l.filter(x => x.id !== b.dataset.ox); const n = o.l.indexOf(da); if (n >= 0) o.vez = n; return poeOrdem(o); }
  if (a === 'todos') return entraOrdem([...itens().values()].filter(i => i.t === 'img' && i.camada === 'personagem')); if (a === 'ordena') return poeOrdem(ordenaG(o)); if (a === 'fim') { poeOrdem({ l: [], vez: 0, rod: 1 }); return avisa('Iniciativa encerrada'); }
  if (a === 'volta') { if (!o.on) return; if (--o.vez < 0) { o.vez = o.l.length - 1; o.rod = Math.max(1, o.rod - 1); } return poeOrdem(o); }
  if (!o.on) { o.on = true; ordenaG(o); o.vez = 0; } else if (++o.vez >= o.l.length) { o.vez = 0; o.rod++; const na = new Set(o.l.map(x => x.tok)); mudaG([...itens().keys()].filter(i => !na.has(i)), (f, i) => passaG(f, i, s)); }
  const x = o.l[o.vez], primeira = a === 'prox' && o.rod === 1; if (x.tok && !(primeira && !ordemG().on)) mudaG(x.tok, (f, i) => passaG(f, i, s)); poeOrdem(o); if (!acabou(s)) avisa(`Rodada ${o.rod}: vez de ${x.n}`);
});
$('#popup').addEventListener('change', e => { const k = e.target.dataset.ov; if (!k) return; const o = ordemG(), x = o.l.find(y => y.id === k); if (!x) return; x.v = e.target.value.trim() === '' ? null : numG(e.target.value); poeOrdem(ordenaG(o)); });
