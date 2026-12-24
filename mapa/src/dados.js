/* Mapa próprio · dados: botão no alto, coluna na esquerda, painel de montagem, escrita (2d20kh1+5), lance sobre o mapa e cartões de resultado.
   Nada é rolado sem o jogador tocar em Rolar (regra do dono). O motor é o do aplicativo (app/dados.js com dados-mesa.js), aberto só no primeiro toque.
   DZ.p = dados escolhidos {20: 2}; termo = {n, l lados, s sinal, x explode, f: ['h'|'l', quantos ficam]}. Rolagens em localStorage 'mapa:rolagens'. */
const DZ = { on: false, p: {}, mod: 0, modo: '', x: false, ab: true, ocupado: false, erro: '' }, ROL = guardado('mapa:rolagens', []), NOTA = guardado('mapa:notacao', []);
const DADOS = [20, 12, 10, 100, 8, 6, 4, 3], menosT = n => String(n).replace('-', '−'), Mz = () => window.Dados3D && window.Dados3D.mesa;
async function motorDados() { if (!$('#cssdados')) { const l = document.createElement('link'); l.id = 'cssdados'; l.rel = 'stylesheet'; l.href = 'app/dados.css'; document.head.append(l); } await carrega('app/dados.js'); await Mz().liga(); }

/* ---------- escrita ---------- */
const textoTermos = (T, mod) => (T.map((t, i) => `${t.s < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${t.n}d${t.l}${t.x ? '!' : ''}${t.f ? 'k' + t.f[0] + t.f[1] : ''}`).join('') + (mod ? `${mod > 0 ? ' + ' : ' − '}${Math.abs(mod)}` : '')).trim();
/* devolve {T, mod} ou {erro}: 2d20kh1+5, 4d6dl1, 1d100, d%, 3d6!, 2d5-1 */
function leNotacao(txt) {
  const s = String(txt).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ''), T = []; let mod = 0, i = 0, total = 0; if (!s) return { erro: 'Escreva uma rolagem, por exemplo 2d6+3.' };
  const re = /([+-]?)(?:(\d*)d(\d+|%)((?:!|[kd][hl]?\d+)*)|(\d+))/y;
  while (i < s.length) { re.lastIndex = i; const m = re.exec(s); if (!m || (i && !m[1])) return { erro: `Não entendi “${s.slice(i, i + 8)}”.` }; i = re.lastIndex; const sn = m[1] === '-' ? -1 : 1;
    if (m[5]) { mod += sn * Math.min(9999, +m[5]); continue; }
    const n = m[2] === '' ? 1 : +m[2], l = m[3] === '%' ? 100 : +m[3]; total += n; if (n < 1) return { erro: 'Faltou a quantidade de dados.' }; if (l < 2 || l > 1000) return { erro: 'O dado pode ter de 2 a 1000 lados.' }; if (total > 40) return { erro: 'Até 40 dados por rolagem.' };
    let f = null, x = false; for (const q of m[4].match(/!|[kd][hl]?\d+/g) || []) { if (q === '!') { x = true; continue; } const [, a, b, c] = q.match(/([kd])([hl]?)(\d+)/), k = +c; if (k > n || (a === 'k' && !k)) return { erro: `“${q}” pede mais dados do que há.` }; f = a === 'k' ? [b || 'h', k] : [(b || 'l') === 'l' ? 'h' : 'l', n - k]; }
    T.push({ n, l, s: sn, x, f }); }
  return T.length ? { T, mod } : { erro: 'Faltou um dado, por exemplo 1d20.' };
}
/* o que está na coluna vira termos; vantagem dobra os dados e fica com os maiores (vale para os d20; sem d20, para todos) */
function termosDaColuna() { const so20 = DZ.modo && DZ.p[20]; return DADOS.filter(l => DZ.p[l]).map(l => { const n = DZ.p[l], d = DZ.modo && (!so20 || l === 20); return { n: d ? n * 2 : n, l, s: 1, x: DZ.x, f: d ? [DZ.modo, n] : null }; }); }

/* ---------- coluna e painel ---------- */
function dadosUi() {
  const c = $('#dadoscol'), b = $('#topo-e [data-a=dados]'); c.hidden = !DZ.on; if (b) { b.classList.toggle('on', DZ.on); b.setAttribute('aria-pressed', DZ.on); } if (!DZ.on) return; const T = termosDaColuna(), tem = T.length > 0, rola = c.querySelector('.dc') ? c.querySelector('.dc').scrollTop : 0;
  const bz = (k, i, t, x = '', r = '') => `<button type="button" data-dz="${k}" title="${t}" aria-label="${t}" data-n="${t}" ${x}>${ic(i)}${r}</button>`, on = v => `class="${v ? 'on' : ''}" aria-pressed="${!!v}"`; c.classList.toggle('aberta', tem);
  c.innerHTML = `<div class="dc">${DADOS.map(l => bz('d' + l, 'd' + l, `d${l}`, `class="dd${DZ.p[l] ? ' on' : ''}"`, DZ.p[l] ? `<b class="selo">${DZ.p[l]}</b>` : '')).join('')}<hr>${bz('nota', 'nota', 'Escrever a rolagem')}${bz('ajuste', 'bolsa', 'Saco de dados')}</div>${tem ? `<div class="dp"><div class="chips">${DADOS.filter(l => DZ.p[l]).map(l => `<button type="button" data-dz="tira" data-l="${l}" title="Tirar um d${l}" aria-label="Tirar um d${l}">${DZ.p[l]}d${l}${ic('menos')}</button>`).join('')}</div>
    <div class="tres">${bz('vant', 'vant', 'Vantagem: joga o dobro e fica com os maiores', on(DZ.modo === 'h'))}${bz('desv', 'desv', 'Desvantagem: joga o dobro e fica com os menores', on(DZ.modo === 'l'))}${bz('expl', 'fogo', 'Explosão: o valor máximo joga outro dado', on(DZ.x))}</div><p>${[DZ.modo === 'h' ? 'Vantagem' : DZ.modo === 'l' ? 'Desvantagem' : '', DZ.x ? 'Explosão' : ''].filter(Boolean).join(' · ') || 'Modificador'}</p>
    <div class="modi">${bz('mod-', 'menos', 'Diminuir o modificador')}<input type="text" inputmode="text" data-dz="mod" value="${DZ.mod > 0 ? '+' : ''}${menosT(DZ.mod)}" aria-label="Modificador">${bz('mod+', 'mais', 'Aumentar o modificador')}</div></div>
    <div class="dr"><button type="button" class="cheio" data-dz="rolar" ${DZ.ocupado ? 'disabled' : ''}><b>${DZ.ocupado ? 'Rolando' : 'Rolar'}</b><small>${esc(textoTermos(T, DZ.mod))}</small></button>${bz('limpar', 'fecha', 'Limpar')}</div>` : ''}`; if (rola) c.querySelector('.dc').scrollTop = rola;
}
function dados() { DZ.on = !DZ.on; dadosUi(); if (DZ.on) motorDados().catch(() => avisa('Não consegui abrir os dados 3D')); else if (Mz()) Mz().limpa(); }
function fechaDados() { LANCES.clear(); DZ.on = false; DZ.p = {}; DZ.mod = 0; DZ.modo = ''; DZ.x = false; dadosUi(); if (Mz()) Mz().para(); $('#dadoscartas').hidden = true; }
const limpaDados = () => { DZ.p = {}; DZ.mod = 0; DZ.modo = ''; DZ.x = false; };
$('#dadoscol').addEventListener('click', e => {
  const b = e.target.closest('[data-dz]'), k = b && b.dataset.dz; if (!b || k === 'mod') return;
  if (k === 'nota') return notaPop(b); if (k === 'ajuste') return bolsaPop(b);
  if (k === 'rolar') return rolaTermos(termosDaColuna(), DZ.mod, true);
  if (/^d\d/.test(k)) { const l = +k.slice(1), n = Object.values(DZ.p).reduce((a, v) => a + v, 0); if (n >= 20) return avisa('Até 20 dados de cada vez'); DZ.p[l] = (DZ.p[l] || 0) + 1; }
  if (k === 'tira') { const l = b.dataset.l; if (!--DZ.p[l]) delete DZ.p[l]; if (!Object.keys(DZ.p).length) limpaDados(); }
  if (k === 'vant') DZ.modo = DZ.modo === 'h' ? '' : 'h'; if (k === 'desv') DZ.modo = DZ.modo === 'l' ? '' : 'l'; if (k === 'expl') DZ.x = !DZ.x; if (k === 'mod-') DZ.mod--; if (k === 'mod+') DZ.mod++; if (k === 'limpar') limpaDados(); dadosUi();
});
$('#dadoscol').addEventListener('change', e => { if (e.target.dataset.dz !== 'mod') return; DZ.mod = Math.max(-999, Math.min(999, parseInt(e.target.value.replace(/[−–]/g, '-').replace(/[^\d-]/g, ''), 10) || 0)); dadosUi(); });
$('#dadoscol').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.dataset.dz === 'mod') e.target.blur(); });

/* ---------- o lance ---------- */
/* área livre entre as barras, em pixels: é onde os dados param */
/* no celular, o lance para acima do cartão do resultado, que fica por cima da doca */
function areaDados() { const col = $('#dadoscol').getBoundingClientRect(), zoom = $('#canto').getBoundingClientRect(), c = !col.width && zoom.width && zoom.right < 100 && zoom.top < innerHeight * .5 ? zoom : col, d = $('#doca').getBoundingClientRect(), fino = innerWidth <= 760, x = Math.max(12, c.width ? (fino ? 66 : c.right + 14) : 12), y = fino ? 136 : 84, x2 = innerWidth - (fino ? 74 : 88), y2 = Math.max(y + 200, (d.top > innerHeight * .4 ? d.top : innerHeight) - (fino ? 186 : 16)); return { x, y, w: Math.max(180, x2 - x), h: y2 - y }; }
/* prévia do saco: a janela sai da frente enquanto o efeito passa e volta sozinha (ou num toque); só o desenho, o dado fica na parte livre */
let verT = 0; const verFim = () => { clearTimeout(verT); document.body.classList.remove('vendo-dado'); removeEventListener('pointerdown', verToque, true); }, verPara = e => { e.stopPropagation(); e.preventDefault(); }, verToque = e => { verPara(e); verFim(); for (const k of ['pointerup', 'click']) { addEventListener(k, verPara, true); setTimeout(() => removeEventListener(k, verPara, true), 380); } }; // o mesmo toque não pode fechar a janela pelo véu
function verNoSaco(t, modo) {
  if (DZ.ocupado) return; const a = areaDados(); verFim(); if (modo && !calmo()) { document.body.classList.add('vendo-dado'); verT = setTimeout(verFim, 2750); setTimeout(() => { if (document.body.classList.contains('vendo-dado')) addEventListener('pointerdown', verToque, true); }, 60); return Mz().mostra(t, modo, a); }
  const p = $('#popup').getBoundingClientRect(), cima = p.top - a.y, lado = p.left - a.x; if (p.width) { if (cima > 130 && cima * a.w > lado * a.h) a.h = Math.min(a.h, cima - 8); else if (lado > 130) a.w = Math.min(a.w, lado - 8); } return Mz().mostra(t, modo, a);
}
async function rolaTermos(T, mod, daColuna) {
  if (DZ.ocupado || !T.length) return; DZ.ocupado = true; dadosUi(); fechaPopups(); const M = () => Mz();
  try { await motorDados(); } catch (e) { DZ.ocupado = false; dadosUi(); return avisa('Não consegui abrir os dados 3D'); }
  M().regra(!geral(), reacao); const G = T.map(t => { const v = []; for (let i = 0; i < t.n; i++) { let q = M().sorteia(t.l); v.push({ l: t.l, val: q }); if (t.x) for (let k = 0; k < 10 && q === t.l && t.l > 1; k++) { q = M().sorteia(t.l); v.push({ l: t.l, val: q, ex: true }); } }
    v.forEach(d => { d.c = M().conta(d.l, d.val); }); if (t.f) { const o = v.filter(d => !d.ex).sort((a, b) => t.f[0] === 'h' ? b.c - a.c : a.c - b.c); o.slice(t.f[1]).forEach(d => { d.fora = true; }); } return { s: t.s, v }; });
  const total = G.reduce((a, g) => a + g.s * g.v.reduce((x, d) => x + (d.fora ? 0 : d.c), 0), 0) + mod, sala = E.sala && E.sala.id;
  if (daColuna) { limpaDados(); dadosUi(); } $('#dadoscartas').classList.add('rolando');
  // os dados dos outros que ainda não pararam, ou que esperavam, caem junto com os meus: ninguém perde o lance
  const id = novoId(), leva = tomaLances(G.reduce((a, g) => a + g.v.reduce((x, d) => x + (d.l === 100 ? 2 : 1), 0), 0)); contaLance(id, G, M().meuSaco()); const lz = DZ.lz = novoId(); leva.forEach(i => { i.lz = lz; });
  let foi = true; try { foi = await M().rola([...G.flatMap(g => g.v), ...leva.flatMap(i => i.v)], areaDados()); } catch (e) { console.error(e); } finally { DZ.ocupado = false; $('#dadoscartas').classList.remove('rolando'); dadosUi(); }
  if (!E.sala || E.sala.id !== sala) return; leva.forEach(soltaLance); DZ.livre = performance.now() + 1500; setTimeout(andaLances, 1500);
  ROL.unshift({ lz, id, at: Date.now(), t: textoTermos(T, mod), T, mod, G: G.map(g => ({ s: g.s, v: g.v.map(d => [d.l, d.val, d.c, d.fora ? 1 : 0, d.ex ? 1 : 0]) })), total }); contaRol(ROL[0]); ROL.length = Math.min(ROL.length, 40); guardar('mapa:rolagens', ROL); DZ.ab = true; cartasUi(foi);
}

/* ---------- lances dos outros (sala online, pedido do dono) ----------
   O recado 'lance' sai quando a pessoa toca em Rolar, com os valores já sorteados e o saco de dados dela; o 'rol' (cartão) sai quando os dados param.
   Aqui os mesmos valores caem nesta tela, com o nome dela; o cartão espera os dados pararem. Quem rola junto cai junto; quem chega no meio espera a vez.
   LANCES: chave → {ch, v dados, est: 'fila' | 'mesa' | 'fim', carta(), lz}. Nada é sorteado aqui. */
const LANCES = new Map(), naFila = () => [...LANCES.values()].filter(i => i.est === 'fila'); let lancando = false;
const pesoL = i => i.v.reduce((a, d) => a + (d.l === 100 ? 2 : 1), 0);
function tomaLances(n) { const l = []; for (const i of [...LANCES.values()].filter(i => i.est === 'mesa').concat(naFila())) { const p = pesoL(i); if (l.length && n + p > 20 || n >= 20) { if (i.est === 'mesa') soltaLance(i); continue; } i.est = 'mesa'; if (!i.pronto) { i.pronto = true; i.de.saco = Mz().sacoBom(i.de.saco); } n += p; l.push(i); } return l; }
function soltaLance(i) { if (i.est === 'fim') return; i.est = 'fim'; const c = i.carta; i.carta = null; if (c) c(); setTimeout(() => { if (LANCES.get(i.ch) === i) LANCES.delete(i.ch); }, 15000); }
function poeLance(ch, G, de) {
  const v = G.flatMap(g => g.v).map(([l, val, , fora]) => ({ l, val, fora: !!fora, de })).filter(d => Mz() ? Mz().FIS[d.l] : [3, 4, 6, 8, 10, 12, 20, 100].includes(d.l)); if (!v.length || naFila().length > 6) return;
  const i = { ch, v, de, est: 'fila', carta: null }; LANCES.set(ch, i); setTimeout(() => soltaLance(i), 12000); andaLances();   // se algo falhar, o cartão aparece assim mesmo
}
async function andaLances() {
  if (lancando || DZ.ocupado || !naFila().length) return; const falta = (DZ.livre || 0) - performance.now(); if (falta > 0) return void setTimeout(andaLances, falta + 20);
  lancando = true; let L = []; const sala = E.sala && E.sala.id;
  try { await motorDados(); if (!DZ.ocupado && E.sala && E.sala.id === sala) { Mz().regra(!geral(), reacao); L = tomaLances(0); const lz = DZ.lz = novoId(); L.forEach(i => { i.lz = lz; }); if (L.length && await Mz().rola(L.flatMap(i => i.v), areaDados())) { DZ.livre = performance.now() + 1500; L.forEach(soltaLance); } } }
  catch (e) { console.error(e); L.concat(naFila()).forEach(soltaLance); }
  lancando = false; if (naFila().length) setTimeout(andaLances, 60);
}

/* ---------- cartões de resultado ---------- */
const haQuanto = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : new Date(t).toLocaleDateString('pt-BR'); };
const natural = r => { const v = r.G.flatMap(g => g.v).filter(d => d[0] === 20 && !d[3]); return v.length === 1 ? v[0][1] === 20 ? 'critico' : v[0][1] === 1 ? 'falha' : '' : ''; };
const valoresDe = r => r.G.map((g, i) => `${g.v.map(([l, v, c, f, x], k) => `${k ? '' : g.s < 0 ? '<u><i>−</i>' : i ? '<u><i>+</i>' : '<u>'}<span class="v${f ? ' fora' : ''}${{ bom: ' max', ruim: ' min' }[reacao(l, v)] || ''}" title="d${l}${c !== v ? `, ${v} natural` : ''}${f ? ', não conta' : ''}${x ? ', da explosão' : ''}">${menosT(c)}</span>${k ? '' : '</u>'}`).join('')}`).join('') + (r.mod ? `<u><i>${r.mod > 0 ? '+' : '−'}</i><span class="m">${Math.abs(r.mod)}</span></u>` : '');
/* o que o valor máximo e o mínimo provocam: 'bom', 'ruim' ou nada. Em outro sistema, a sala escolhe para cada dado (sala.dados[lados] = 'min' | 'nada'; sem nada = máximo é bom) */
const reacao = (l, v) => { const m = v === l && l > 1, r = (geral() && (E.sala.dados || {})[l]) || 'max'; return r === 'nada' || !m && v !== 1 ? '' : m === (r === 'max') ? 'bom' : 'ruim'; };
/* rolagem que veio de outra pessoa da sala */
const deQuem = r => r.n ? `<q style="color:${corBoa(r.cor, '#e9c98d')}">${esc(r.n)}</q>${r.so ? ' (só para o mestre)' : ''} · ` : '';
let cartaT = 0;
function cartasUi(anima) {
  const c = $('#dadoscartas'), r = ROL[0]; clearTimeout(cartaT); c.hidden = !r || !E.sala; if (c.hidden) return; const n = natural(r), bz = (k, i, t) => `<button type="button" data-dc="${k}" title="${t}" aria-label="${t}">${ic(i)}</button>`; c.classList.toggle('ab', DZ.ab);
  c.innerHTML = DZ.ab ? `<header><b>Rolagens</b>${bz('todas', 'relogio', 'Ver todas')}${bz('recolhe', 'seta', 'Recolher')}${bz('fecha', 'fecha', 'Fechar')}</header>${DZ.todas ? `<div class="ant">${ROL.slice(1).map(o => `<button type="button" data-dc="repete" data-id="${o.id}" title="Rolar de novo"><small>${haQuanto(o.at)}</small><span>${deQuem(o)}${esc(o.t)}</span><b>${menosT(o.total)}</b>${ic('repete')}</button>`).join('') || '<p>Só há uma rolagem.</p>'}</div><button type="button" class="ll" data-dc="limpa">Limpar tudo</button>` : ''}
    <div class="ult ${n && ({ bom: 'critico', ruim: 'falha' }[reacao(20, n === 'critico' ? 20 : 1)] || '')}"><div class="tx"><small>${deQuem(r)}${esc(r.t)}</small><div class="vs">${valoresDe(r)}</div>${n ? `<em>${n === 'critico' ? geral() ? '20 natural' : 'Acerto crítico' : geral() ? '1 natural' : 'Falha crítica'}</em>` : ''}</div><strong>${menosT(r.total)}</strong><div class="bs">${bz('repete', 'repete', 'Rolar de novo')}${bz('rever', 'rever', 'Ver o lance outra vez')}</div></div>`
    : `<button type="button" class="chipr ${n && ({ bom: 'critico', ruim: 'falha' }[reacao(20, n === 'critico' ? 20 : 1)] || '')}" data-dc="abre" title="Abrir as rolagens">${ic('dado')}<span>${deQuem(r)}${esc(r.t)}</span><strong>${menosT(r.total)}</strong></button>`;
  posCartas(); if (anima && c.animate) c.querySelector('strong').animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  if (DZ.ab && !DZ.todas) cartaT = setTimeout(() => { if (!c.matches(':hover')) { DZ.ab = false; cartasUi(); } }, 14000);
}
/* no canto direito; se a doca chega até lá, fica por cima dela */
function posCartas() { const c = $('#dadoscartas'); if (c.hidden) return; const s = $('#menusel'), d = (s.hidden ? $('#doca') : s).getBoundingClientRect(), livre = innerWidth - d.right > c.offsetWidth + 84; c.style.right = (innerWidth <= 760 ? 10 : 78) + 'px'; c.style.bottom = (livre || d.top > innerHeight - 10 ? 10 : innerHeight - d.top + 8) + 'px'; }
new ResizeObserver(posCartas).observe($('#doca')); addEventListener('resize', posCartas);
$('#dadoscartas').addEventListener('click', e => {
  const b = e.target.closest('[data-dc]'); if (!b) return; const k = b.dataset.dc, r = b.dataset.id ? ROL.find(o => o.id === b.dataset.id) : ROL[0];
  if (k === 'repete') { DZ.todas = false; return rolaTermos(r.T, r.mod); }
  if (k === 'rever') { if (DZ.ocupado) return; if (!Mz() || !r.lz || r.lz !== DZ.lz) return avisa('Este lance já saiu da memória. Role de novo para ver os dados.'); DZ.ocupado = true; dadosUi(); return void Mz().rever(areaDados()).finally(() => { DZ.ocupado = false; dadosUi(); }); }
  if (k === 'fecha') { clearTimeout(cartaT); $('#dadoscartas').hidden = true; DZ.todas = false; if (Mz()) Mz().limpa(); return; }
  if (k === 'recolhe') { DZ.ab = DZ.todas = false; } if (k === 'abre') DZ.ab = true; if (k === 'todas') DZ.todas = !DZ.todas; if (k === 'limpa') { ROL.length = 0; DZ.todas = false; guardar('mapa:rolagens', ROL); } cartasUi();
});

/* ---------- escrever, estilo e som ---------- */
function notaPop(de, txt = '') {
  const L = [...NOTA].sort((a, b) => (b.fx || 0) - (a.fx || 0));
  popup(de, `<form class="dnota" data-dn="form"><div><input id="dnota" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="2d6+3" value="${esc(txt)}" aria-label="Rolagem"><button class="bt cheio">Rolar</button></div><p class="erro" id="dnerro" role="alert"></p><p class="exp"><b>2d20kh1</b> fica com o maior · <b>kl1</b> com o menor · <b>3d6!</b> explode · <b>d%</b> é o d100</p></form>${L.length ? `<h3>Usadas</h3>${L.map(n => `<div class="dn"><button type="button" class="op" data-dn="rola" data-v="${esc(n.v)}"><span><b>${esc(n.v)}</b></span></button><button type="button" class="ico" data-dn="fixa" data-v="${esc(n.v)}" aria-pressed="${!!n.fx}" title="${n.fx ? 'Desafixar' : 'Fixar no alto'}">${ic(n.fx ? 'alfinetado' : 'alfinete')}</button></div>`).join('')}` : ''}`, 'Escrever a rolagem');
  const i = $('#dnota'); if (matchMedia('(hover:hover)').matches || txt) { i.focus(); i.setSelectionRange(9999, 9999); }
}
function rolaNota(v) { const r = leNotacao(v); if (r.erro) { $('#dnerro').textContent = r.erro; return; } const t = textoTermos(r.T, r.mod), j = NOTA.findIndex(n => n.v === t), n = j < 0 ? { v: t } : NOTA.splice(j, 1)[0]; NOTA.unshift(n); while (NOTA.length > 12) { const k = NOTA.map(n => !n.fx).lastIndexOf(true); NOTA.splice(k < 0 ? 11 : k, 1); } guardar('mapa:notacao', NOTA); rolaTermos(r.T, r.mod); }
async function bolsaPop(de) {
  try { await motorDados(); } catch (e) { return avisa('Não consegui abrir os dados 3D'); } const s = Mz().som();
  popup(de, `<div id="dsaco"></div><button type="button" class="op" data-dn="som">${ic(s ? 'som' : 'somno')}<span><b>${s ? 'Som ligado' : 'Som desligado'}</b><small>Toque para ${s ? 'desligar' : 'ligar'}</small></span></button><button type="button" class="op" data-dn="todas" ${ROL.length ? '' : 'disabled'}>${ic('relogio')}<span><b>Rolagens anteriores</b><small>${ROL.length ? ROL.length + ' guardadas neste aparelho' : 'Nenhuma ainda'}</small></span></button>${geral() ? `<h3>Animação do máximo e do mínimo</h3>${DADOS.map(l => `<label class="dreage">${ic('d' + l)}<b>d${l}</b><select data-dreage="${l}" aria-label="Animação do d${l}">${[['max', 'Máximo é bom'], ['min', 'Mínimo é bom'], ['nada', 'Sem animação']].map(([k, n]) => `<option value="${k}"${((E.sala.dados || {})[l] || 'max') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}` : ''}`, 'Saco de dados');
  // a mesma tela do aplicativo; a prévia mostra um dado parado no mapa (não é rolagem)
  Dados3D.saco.monta($('#dsaco'), { auto: 'Carmesim', mudou() {}, ver: verNoSaco });
}
$('#popup').addEventListener('change', e => { const l = e.target.dataset.dreage; if (!l) return; E.sala.dados = { ...E.sala.dados, [l]: e.target.value }; gravaSala(E.sala); cartasUi(); });
$('#popup').addEventListener('submit', e => { if (!e.target.dataset.dn) return; e.preventDefault(); rolaNota($('#dnota').value); });
$('#popup').addEventListener('click', e => {
  const b = e.target.closest('button[data-dn]'); if (!b) return; const k = b.dataset.dn, v = b.dataset.v, de = popDe;
  if (k === 'rola') rolaNota(v); if (k === 'fixa') { const n = NOTA.find(n => n.v === v); n.fx = n.fx ? 0 : 1; guardar('mapa:notacao', NOTA); const t = $('#dnota').value; fechaPopups(); notaPop($('#dadoscol [data-dz=nota]') || de, t); }
  if (k === 'som') { Mz().som(!Mz().som()); fechaPopups(); bolsaPop($('#dadoscol [data-dz=ajuste]') || de); } if (k === 'todas') { fechaPopups(); DZ.ab = DZ.todas = true; cartasUi(); }
});
