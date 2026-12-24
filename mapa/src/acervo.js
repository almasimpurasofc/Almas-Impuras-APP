/* Mapa próprio · acervo: doca de baixo, cenas, coleções, pastas, busca, gerenciador, envio de imagens e tokens lembrados.
   ent (imagem) ganha: col (coleção), pasta, etqs [etiquetas], fav, uso (última vez), criada, como (de onde veio o tamanho).
   Coleções e pastas criadas pelo mestre: localStorage 'mapa:acervo'. Tudo fica só neste aparelho. */
const ABAS = [['cena', 'Cenas'], ['mapa', 'Mapas'], ['personagem', 'Personagens'], ['objeto', 'Objetos'], ['montaria', 'Montarias'], ['acessorio', 'Acessórios']];
const NOMEABA = Object.fromEntries(ABAS), DOABA = { mapa: 'mapa', personagem: 'token', objeto: 'objeto', montaria: 'token de montaria', acessorio: 'acessório' };
const CORCOL = ['#c2324a', '#d98b3a', '#d7b64f', '#6fae5c', '#3f9c96', '#4b82d8', '#8a63d6', '#c66aa0'];
const AC = { ...{ cols: [], pastas: [] }, ...lerLocal('mapa:acervo', {}), col: 'todas', abertas: new Set(), busca: null, filtro: '', ger: null };
function lerLocal(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }
const salvaAc = () => { try { localStorage.setItem('mapa:acervo', JSON.stringify({ cols: AC.cols, pastas: AC.pastas })); } catch (e) { /* sem espaço */ } };
const colDe = e => e.app ? 'app' : e.modelo ? 'lem' : e.col || 'meu';
const colecoes = () => [{ id: 'todas', nome: 'Todas', cor: '#e9c27a' }, { id: 'meu', nome: 'Minhas imagens', cor: '#c2324a' }, ...AC.cols, ...(geral() ? [] : [{ id: 'app', nome: 'Tokens do APP', cor: '#e9c27a' }]), { id: 'lem', nome: 'Tokens lembrados', cor: '#6fae5c' }];
const naCol = e => AC.col === 'todas' || colDe(e) === AC.col, porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt', { numeric: true });
const visiveis = () => [...E.imagens.values()].filter(e => !e.fora && e.mini && !(geral() && (e.app || e.almas)));
/* Tokens do APP podem estar em mais de uma categoria (pedido do dono): e.cats = camadas em que aparecem; quem é solto de uma aba entra na camada dela */
const CATS = ['personagem', 'objeto', 'montaria', 'acessorio'], catsDe = e => e.app && Array.isArray(e.cats) && e.cats.length ? e.cats : [e.camada], naAba = (e, cam) => catsDe(e).includes(cam);
const chaveTxt = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* árvore da aba: pastas (com subpastas) e, no fim, as imagens soltas */
function arvore(cam) {
  const L = visiveis().filter(e => naAba(e, cam) && naCol(e)), P = [], solto = [];
  const app = L.filter(e => e.app), lem = L.filter(e => e.modelo), resto = L.filter(e => !e.app && !e.modelo);
  if (!geral() && (cam === 'personagem' || app.length) && (AC.col === 'todas' || AC.col === 'app')) {
    const g = new Map(); for (const e of app) { const n = e.app.tipo === 1 ? 'Monstros' : e.app.tipo === 2 ? 'NPCs' : e.app.camp || e.app.pasta || 'Personagens'; (g.get(n) || g.set(n, []).get(n)).push(e); }
    const f = [...g].map(([n, l]) => ({ id: 'app/' + n, nome: n, cor: '#e9c27a', itens: l.sort(porNome), filhos: [] })).sort((a, b) => (a.nome === 'NPCs') - (b.nome === 'NPCs') || (a.nome === 'Monstros') - (b.nome === 'Monstros') || porNome(a, b));
    P.push({ id: 'app', nome: 'Tokens do APP', cor: '#e9c27a', itens: f.length === 1 ? f[0].itens : [], filhos: f.length === 1 ? [] : f, n: app.length });
  }
  if (lem.length) P.push({ id: 'lem', nome: 'Tokens lembrados', cor: '#6fae5c', itens: lem.sort(porNome), filhos: [], n: lem.length });
  for (const p of AC.pastas) if (p.camada === cam) { const i = resto.filter(e => e.pasta === p.id).sort(porNome); if (i.length || AC.col === 'todas') P.push({ ...p, itens: i, filhos: [], n: i.length }); }
  const ids = new Set(AC.pastas.map(p => p.id)); solto.push(...resto.filter(e => !ids.has(e.pasta)).sort((a, b) => (b.criada || 0) - (a.criada || 0)));
  return { P, solto };
}
const cartaoIm = (e, tipo) => `<button type="button" class="it ${e.camada}" data-im="${esc(e.id)}" title="${esc(e.nome)}"><i style="background-image:url(${e.mini})">${e.anim ? `<em title="Animado">${ic('filme')}</em>` : ''}</i><span>${esc(e.nome)}</span>${tipo ? `<small>${NOMEABA[e.camada]}</small>` : ''}</button>`;
const cartaoPasta = p => { const ab = AC.abertas.has(p.id); return `<button type="button" class="it pasta${ab ? ' aberta' : ''}" data-pasta="${esc(p.id)}" aria-expanded="${ab}" style="--pc:${p.cor}" title="${esc(p.nome)}"><i>${ic(ab ? 'pastaab' : 'pasta')}${p.n ? `<b>${p.n}</b>` : ''}</i><span>${esc(p.nome)}</span></button>` + (ab ? `<div class="dentro" style="--pc:${p.cor}">${p.filhos.map(f => cartaoPasta({ ...f, n: f.itens.length })).join('') + p.itens.map(e => cartaoIm(e)).join('') || `<p>${p.id === 'app' ? 'Nenhum personagem ainda' : 'Pasta vazia'}</p>`}</div>` : ''); };
function faixa() {
  if (AC.busca !== null) {
    const q = chaveTxt(AC.busca), et = [...new Set(visiveis().flatMap(e => e.etqs || []))].sort(), l = visiveis().filter(e => (!q || chaveTxt([e.nome, e.etq, NOMEABA[e.camada], ...(e.etqs || [])].join(' ')).includes(q)) && (!AC.filtro || (AC.filtro === '♥' ? e.fav : (e.etqs || []).includes(AC.filtro)))).sort((a, b) => (b.uso || 0) - (a.uso || 0) || porNome(a, b)).slice(0, 60);
    return `<div class="busca"><label>${ic('buscar')}<input type="search" id="busca" placeholder="Buscar em tudo" value="${esc(AC.busca)}" autocomplete="off" enterkeyhint="search"></label><div class="chs"><button type="button" class="ch ${AC.filtro === '♥' ? 'on' : ''}" data-filtro="♥">${ic('coracao')}Favoritos</button>${et.map(t => `<button type="button" class="ch ${AC.filtro === t ? 'on' : ''}" data-filtro="${esc(t)}">${esc(t)}</button>`).join('')}</div></div><div class="grade">${l.map(e => cartaoIm(e, true)).join('') || '<p>Nada com esse nome</p>'}</div>`;
  }
  if (U.aba === 'cena') return `<div class="grade cenas"><button type="button" class="it nova" data-cena="nova"><i>${ic('mais')}</i><span>Nova cena</span></button>${cenasDaSala().map(c => `<button type="button" class="it cena${c === E.cena ? ' on' : ''}" data-cena="${c.id}" title="${esc(c.nome)}"><i${c.mini ? ` style="background-image:url(${c.mini})"` : ''}>${c.mini ? '' : ic('cenas')}</i><span>${esc(c.nome)}</span></button>`).join('')}</div>`;
  const { P, solto } = arvore(U.aba); return `<div class="grade"><button type="button" class="it nova" data-a="enviar"><i>${ic('mais')}</i><span>Enviar ${DOABA[U.aba]}</span></button>${P.map(cartaoPasta).join('')}${solto.map(e => cartaoIm(e)).join('')}</div>`;
}
function docaUi() {
  const d = $('#doca'), v = $('.grade', d), x = v && d.dataset.k === U.aba + AC.col ? v.scrollLeft : 0, ab = U.doca || AC.busca !== null, c = colecoes().find(c => c.id === AC.col) || colecoes()[0]; if (!NOMEABA[U.aba] || (visita() && U.aba === 'cena')) U.aba = 'personagem'; d.className = 'pilula so-mestre' + (ab ? ' aberta' : ''); d.dataset.k = U.aba + AC.col;
  const ks = ABAS.map(([k]) => k), va = d.dataset.aba0; antesDe(d, '.grade', [U.aba, AC.col, AC.busca !== null].join(), va && va !== U.aba ? Math.sign(ks.indexOf(U.aba) - ks.indexOf(va)) : 0); d.dataset.aba0 = U.aba;
  d.innerHTML = (ab ? faixa() : '') + (U.doca && AC.busca === null ? `<nav><button type="button" class="col" data-a="colecao" title="Coleção: ${esc(c.nome)}" aria-label="Coleção: ${esc(c.nome)}"><i style="background:${c.cor}"></i></button>${ABAS.filter(([k]) => k !== 'cena' || !visita()).map(([k, n]) => `<button type="button" data-aba="${k}" class="${k === U.aba ? 'on' : ''}">${n}</button>`).join('')}</nav>` : '')
    + `<div class="pe">${bt('mais-menu', 'pontos', 'Mais opções')}${bt('buscar', 'buscar', 'Buscar (Ctrl+K)', AC.busca !== null ? 'class="on"' : '')}<button type="button" data-a="acervo" class="ac${U.doca && AC.busca === null ? ' on' : ''}" aria-expanded="${U.doca}" title="Acervo">${ic('acervo')}${ic(ab ? 'seta' : 'cima')}</button>${bt('gerente', 'gerente', 'Gerenciador de imagens (Ctrl+I)')}${visita() ? '' : bt('grade', 'grade', 'Grade e visão')}</div>`;
  const g = $('.grade', d); if (g && x) g.scrollLeft = x;
}
/* miniatura da cena: o que os mapas mostram, sem seleção */
function tiraFoto(l1, a1) {
  const c = E.cena, M = [...c.itens.values()].filter(i => i.camada === 'mapa'), L = M.length ? M : [...c.itens.values()].filter(i => i.t !== 'nev' && !daParede(i)); if (!L.length || !gl || !P.img || V.teste) return '';
  const cam0 = { ...c.cam }, sel = E.sel, f = Ferr.regua, k = l1 / a1; E.sel = new Set(); Ferr.regua = null; try { const b = caixaMundo(L), cheia = l1 > 300; c.cam.x = (b[0] + b[2]) / 2; c.cam.y = (b[1] + b[3]) / 2; const l = Math.min(V.w, V.h * k), a = l / k; c.cam.z = lim(Math[cheia ? 'max' : 'min'](l / (b[2] - b[0]), a / (b[3] - b[1])), .02, 4); pintaPronto(); const e = V.esc; return novaTela(l1, a1, x => x.drawImage(tela, (V.w - l) / 2 * e, (V.h - a) / 2 * e, l * e, a * e, 0, 0, l1, a1)).toDataURL('image/webp', cheia ? .8 : .75); } finally { Object.assign(c.cam, cam0); E.sel = sel; Ferr.regua = f; suja(); }
}
function fotoDaCena() { const f = tiraFoto(216, 144); if (f) E.cena.mini = f; }
/* tela de troca de cena: nome e ornamento, até as imagens da cena estarem na placa */
let trocaN = 0;
function telaTroca(c) { const n = ++trocaN, d = $('#troca'), t0 = performance.now(); if (!window.pronto) return; const s = !E.feito.length && E.sala && telaTroca.s !== E.sala.id && E.sala; telaTroca.s = E.sala && E.sala.id; const cp = s && capaDe(s); d.innerHTML = `${cp ? `<i style="background-image:url(${cp})"></i>` : ''}<div>${ORN}<h2>${esc(s ? s.nome : c.nome)}</h2></div>`; d.className = 'on'; const olha = () => { if (n !== trocaN) return; const falta = [...new Set([...c.itens.values()].filter(i => i.t === 'img').map(i => i.im))].some(id => { const t = TX.get(id); return E.imagens.has(id) && (!t || (!t.t && !t.falhou)); }), p = performance.now() - t0; if ((falta && p < 5000) || p < 260) { suja(); return setTimeout(olha, 60); } d.className = ''; }; setTimeout(olha, 60); }
const ORN = '<svg class="orn" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8 112 60 60 112 8 60z"/><path d="M60 24 96 60 60 96 24 60z"/><path d="M60 36c4 10 14 14 14 26a14 14 0 01-28 0c0-6 3-9 6-13 1 5 3 6 5 6 0-7-1-12 3-19z"/></svg>';

/* ---------- pôr no mapa ---------- */
function solte(ent, x, y, cam0) {
  const cl = cam0 && !ent.modelo && naAba(ent, cam0) ? cam0 : catsDe(ent)[0];
  ent.uso = Date.now(); if (ent.modelo) return poeLembrado(ent, x, y); const w = ent.casas * G, h = w * ent.h / ent.w; let i = { t: 'img', camada: cl, im: ent.id, nome: ent.nome, w, h, x, y, s: 1, trav: ent.trav ?? ent.camada === 'mapa', ...(ent.oculto ? { vis: false } : {}), ...(ent.etq ? { etq: ent.etq } : {}) };
  if (ent.camada === 'mapa') i = poeNaGrade({ ...i, gx: ent.gx || [0, 0] }); else if (E.cena.grade.encaixe) [i.x, i.y] = encaixa(x, y, w / G, h / G); if (ent.app) i.meta = metaDaFicha(ent); else if (ent.camada === 'personagem' && geral()) i.meta = metaModelo();
  if (visita() && i.camada === 'personagem' && luzLigada()) i.visao = { esc: 0 };
  const VT = ent.vtt && !visita() && itensVtt(ent, i.x - i.w / 2, i.y - i.h / 2), [id] = poe(VT ? [i, ...VT.L] : i); if (VT) VT.luz(); Ferr.nome = 'mover'; if (ent.camada === 'mapa') { enquadra(caixaMundo([itens().get(id)])); E.sel.clear(); mudou(); } else seleciona([id], true); if (!ent.fixa) registraImagem(ent, true); if (VT) avisa(VT.txt); if (ent.app) avisa(i.meta ? `${ent.nome} entrou com a ficha` : `${ent.nome} entrou sem a ficha: abra a conta para vincular`); return id;
}
const noCentro = (ent, cam0) => { let [x, y] = [cam().x, cam().y]; if (ent.camada !== 'mapa') for (let k = 0; k < 30 && [...itens().values()].some(i => i.t === 'img' && i.camada === (naAba(ent, cam0) ? cam0 : catsDe(ent)[0]) && Math.hypot(i.x - x, i.y - y) < G * .6); k++) x += G; return solte(ent, x, y, cam0); };
let pega = null;
$('#doca').addEventListener('pointerdown', e => { const b = e.target.closest('[data-im]'); if (b) pega = { ent: E.imagens.get(b.dataset.im), cam: AC.busca === null ? U.aba : '', x: e.clientX, y: e.clientY, id: e.pointerId, toque: e.pointerType === 'touch' }; });
addEventListener('pointermove', e => { if (!pega || e.pointerId !== pega.id) return; if (!pega.f && (pega.toque ? pega.y - e.clientY > 10 : Math.hypot(e.clientX - pega.x, e.clientY - pega.y) > 6)) { pega.f = document.createElement('div'); pega.f.className = 'fantasma'; pega.f.style.backgroundImage = `url(${pega.ent.mini})`; const n = pega.ent.camada === 'mapa' ? 150 : lim(pega.ent.casas * G * cam().z, 34, 260); pega.f.style.width = pega.f.style.height = n + 'px'; document.body.append(pega.f); if (!parado()) anda(pega.f, [{ transform: 'scale(.55)', opacity: .3 }, { transform: 'none', opacity: .9 }], 150); document.body.classList.add('levando'); } if (pega.f) { pega.f.style.left = e.clientX + 'px'; pega.f.style.top = e.clientY + 'px'; } });
const largou = () => document.body.classList.remove('levando');
addEventListener('pointerup', e => { const p = pega; if (!p || e.pointerId !== p.id) return; pega = null; if (p.f) { const fora = !document.elementFromPoint(e.clientX, e.clientY)?.closest('#doca') || e.clientY < $('#doca').getBoundingClientRect().top; largou(); if (fora || parado()) p.f.remove(); else anda(p.f, [{ transform: 'none', opacity: .9 }, { transform: 'translateY(30px) scale(.4)', opacity: 0 }], 160).finished.catch(() => {}).then(() => p.f.remove()); if (fora) solte(p.ent, ...daTela(e.clientX, e.clientY), p.cam); } else if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) p.ent.camada === 'mapa' ? guardado1(p.ent, `Arraste o mapa para a mesa (${casasTxt(p.ent)} casas)`) : noCentro(p.ent, p.cam); });
addEventListener('pointercancel', () => { if (pega && pega.f) pega.f.remove(); pega = null; largou(); });

/* ---------- enviar imagens (ficam só neste aparelho) ---------- */
/* prepara o arquivo sem guardar: miniatura e tamanho. Universal VTT traz as paredes junto (ent.vtt) */
async function preparaIm(f, camada) {
  if (EHVTT.test(f.name)) return leUvtt(f); const q = await abreArquivo(f), b = q.bmp, k = 176 / Math.max(b.width, b.height), mini = novaTela(Math.max(1, b.width * k), Math.max(1, b.height * k), (x, w, h) => { x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, w, h); }).toDataURL('image/webp', .8);
  const w = b.width, h = b.height, base = f.name.replace(/\.\w+$/, ''); let t; if (camada === 'mapa') t = await tamanhoDoMapa(b, base, f); else { const m = base.match(/(?:^|\D)([1-6])\s*[x×]\s*([1-6])(?!\d)/i), d = await dpiDe(f), n = d > 40 ? w / d : 0; t = { casas: m ? +m[1] : n >= .4 && n < 7 && Math.abs(n * 2 - Math.round(n * 2)) < .06 ? Math.round(n * 2) / 2 : 1, como: 'token' }; } b.close();
  return { nome: base, camada, blob: q.blob, anim: q.anim, w, h, mini, ...t };
}
const EHVTT = /\.(dd2vtt|uvtt|df2vtt)$/i, guardaIm = (d, pasta = pastaAberta(d.camada)) => registraImagem({ col: AC.cols.some(c => c.id === AC.col) ? AC.col : 'meu', pasta: pasta || undefined, criada: Date.now(), ...d }, true);
/* onde a imagem nova é guardada: a pasta aberta no gerenciador ou, na doca, a última que foi aberta e está à vista ('' = fora de pasta) */
function pastaAberta(cam) { const g = AC.ger, P = AC.pastas.filter(p => p.camada === cam); if (g) return !g.rec && g.aba === cam && P.some(p => p.id === g.pasta) ? g.pasta : ''; const v = new Set(arvore(cam).P.map(p => p.id)); return [...AC.abertas].filter(k => v.has(k) && P.some(p => p.id === k)).pop() || ''; }
/* onde: falso = guarda sem perguntar e devolve as imagens (Trocar imagem); lugar = arquivo solto na mesa, entra ali depois de confirmar */
async function recebe(arqs, camada, onde) {
  if (camada === 'cena') camada = 'mapa'; const F = [...arqs].filter(f => EHVTT.test(f.name) || paraVer(f)); if (onde !== false) return F.length ? confirmaEnvio(F, camada, onde) : undefined;
  const novos = []; for (const f of F) { if (F.length > 1 || f.size > 3e6) avisa(`Preparando ${f.name}…`); try { novos.push(guardaIm(await preparaIm(f, camada))); } catch (x) { avisa('Não consegui abrir ' + f.name); } } docaUi(); return novos;
}
/* tela de confirmar (pedido do dono, como no Owlbear): nada vai para a mesa ao enviar. Importar guarda no acervo; para pôr na mesa, é só arrastar */
let ENV = null;
const pesoTxt = n => n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + ' kB' : (n / 1e6).toFixed(1).replace('.', ',') + ' MB';
function envioUi() {
  const v = ENV; if (!v) return; const ok = v.L.filter(l => l.d).length, espera = v.L.some(l => !l.d), n = v.L.length;
  $('.e-lista', v.el).innerHTML = v.L.map((l, k) => `<div class="e-im ${v.camada}${l.d ? '' : ' esp'}"><i${l.d ? ` style="background-image:url(${l.d.mini})"` : ''}></i>${l.d ? `<em>${casasTxt(l.d)}${l.d.como === 'chute' ? ' ?' : ''}</em>` : '<em>Preparando…</em>'}<p><b>${esc(l.f.name.replace(/\.\w+$/, ''))}</b><small>${pesoTxt(l.f.size)}</small></p><button type="button" class="ico" data-etira="${k}" title="Tirar" aria-label="Tirar ${esc(l.f.name)}">${ic('apaga')}</button></div>`).join('') + `<button type="button" class="e-mais" data-emais title="Enviar mais" aria-label="Enviar mais">${ic('mais')}</button>`;
  if (!parado()) $$('.e-im', v.el).forEach((c, k) => { const l = v.L[k]; if (!l.veio) { l.veio = 1; anda(c, [{ transform: 'translateY(16px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 220); } if (l.d && l.veio < 2) { l.veio = 2; anda($('i', c), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], 260); } });
  $('.e-nota', v.el).textContent = v.L.some(l => l.d && l.d.como === 'chute') ? 'O ? marca um tamanho estimado. Dá para ajustar depois.' : ''; const b = $('[data-eok]', v.el); b.disabled = espera || !ok; b.textContent = espera ? 'Preparando…' : n > 1 ? `Importar ${n}` : 'Importar';
}
function fechaEnvio() { if (ENV) ENV.el.remove(); ENV = null; }
async function confirmaEnvio(F, camada, onde) {
  let v = ENV; if (!v) {
    const el = document.createElement('div'), pasta = pastaAberta(camada), P = AC.pastas.filter(p => p.camada === camada); el.className = 'pergunta envio'; v = ENV = { el, camada, onde, pasta, L: [] };
    const destino = P.length ? `<label class="e-pasta">${ic('pasta')}<span>Guardar em</span><select data-epasta aria-label="Guardar em">${[{ id: '', nome: 'Fora de pasta' }, ...P].map(p => `<option value="${p.id}"${p.id === pasta ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>` : ''; fechaPopups(); $('#aviso').classList.remove('on');
    el.innerHTML = `<div class="cx" role="dialog" aria-modal="true" aria-label="Enviar imagens"><header title="Arraste para mover"><h2>Enviar para ${NOMEABA[camada]}</h2><button type="button" class="ico" data-enao title="Fechar" aria-label="Fechar">${ic('fecha')}</button></header><div class="e-lista"></div>${destino}<p class="e-nota"></p><div class="pes"><button type="button" class="bt" data-enao>Cancelar</button><button type="button" class="bt cheio" data-eok></button></div></div>`; document.body.append(el);
    const cx = $('.cx', el), h = $('header', el); h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = cx.getBoundingClientRect(); Object.assign(cx.style, { position: 'fixed', width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' }); leva(cx, e, h, naPagina, () => {}); });
    el.addEventListener('change', e => { if (e.target.closest('[data-epasta]')) v.pasta = e.target.value; });
    el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fechaEnvio(); });
    el.addEventListener('click', e => { const t = e.target.closest('[data-etira]'); if (t) { v.L.splice(+t.dataset.etira, 1); return v.L.length ? envioUi() : fechaEnvio(); } if (e.target.closest('[data-emais]')) return $('#arq').click(); if (e.target.closest('[data-enao]')) return fechaEnvio(); if (e.target.closest('[data-eok]')) importa(v); });
  } else if (F.length) v.onde = undefined;
  v.L.push(...F.map(f => ({ f }))); envioUi(); $('[data-eok]', v.el).focus({ preventScroll: true }); if (v.anda) return; v.anda = true;
  for (let l; ENV === v && (l = v.L.find(l => !l.d));) { try { l.d = await preparaIm(l.f, v.camada); } catch (x) { v.L = v.L.filter(o => o !== l); avisa(x && x.vtt || 'Não consegui abrir ' + l.f.name); } if (ENV === v) v.L.length ? envioUi() : fechaEnvio(); } v.anda = false;
}
function importa(v) {
  if (!v.L.length || v.L.some(l => !l.d)) return; fechaEnvio(); const novos = v.L.map(l => guardaIm(l.d, v.pasta)).reverse(), e = novos[0]; if (AC.ger) { if (!AC.ger.rec) AC.ger.pasta = v.pasta; return gerente(); } if (v.pasta) AC.abertas.add(v.pasta);
  if (E.sel.size) { E.sel.clear(); mudou(); } if (AC.col !== 'todas' && colDe(e) !== AC.col) AC.col = 'todas'; AC.busca = null; U.aba = v.camada; U.doca = true; docaUi(); for (const n of novos) { const b = $(`#doca [data-im="${CSS.escape(n.id)}"]`); if (b) b.classList.add('novo'); } const b = $('#doca .novo'); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' });
  if (v.onde && novos.length === 1) return void solte(e, ...v.onde); novos.length > 1 ? avisa(`${novos.length} imagens guardadas. Arraste para a mesa`) : guardado1(e, v.camada === 'mapa' ? 'Mapa guardado. Arraste para a mesa' : 'Imagem guardada. Arraste para a mesa');
}
const guardado1 = (e, t) => e.camada === 'mapa' && !e.fixa ? avisa(t, 'Ajustar', () => editaImagem(e)) : avisa(t);
$('#arq').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; recebe(f, ENV ? ENV.camada : AC.ger ? AC.ger.aba : U.aba); });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (E.sala && e.dataTransfer.files.length && podePor()) recebe(e.dataTransfer.files, AC.ger ? AC.ger.aba : U.aba, e.target.closest?.('#doca,#janela') ? undefined : daTela(e.clientX, e.clientY)); });

/* ---------- tokens lembrados: o token inteiro (tamanho, etiqueta, ficha, aura, luz, acessórios), para usar em outra cena ---------- */
const semId = ({ id, z, preso, lembra, ...i }) => i;
function pacoteDe(i) { return { i: semId(i), p: [...itens().values()].filter(a => a.preso === i.id).map(a => ({ ...semId(a), x: a.x - i.x, y: a.y - i.y })) }; }
function lembraToken(i, unico) { const e = E.imagens.get(i.im), n = registraImagem({ id: i.lembra || 'lem' + novoId(), nome: i.etq || i.nome, camada: i.camada, mini: e.mini, w: e.w, h: e.h, casas: i.w * i.s / G, modelo: pacoteDe(i), unico, criada: Date.now() }, true); muda([i.id], () => ({ lembra: n.id })); docaUi(); avisa(unico ? 'Este token volta como ficou, em qualquer cena' : 'Modelo guardado no acervo'); }
function poeLembrado(ent, x, y) {
  if (ent.unico) { const j = [...itens().values()].find(i => i.lembra === ent.id); if (j) { avisa(ent.nome + ' já está nesta cena'); cam().x = j.x; cam().y = j.y; seleciona([j.id], true); return j.id; } }
  const { i, p } = ent.modelo, [a, b] = E.cena.grade.encaixe ? encaixa(x, y, ent.casas) : [x, y], id = novoId(); poe([{ ...i, id, x: a, y: b, lembra: ent.id }, ...p.map(q => ({ ...q, x: a + q.x, y: b + q.y, preso: id }))]); Ferr.nome = 'mover'; seleciona([id], true); registraImagem(ent, true); return id;
}
/* o único acompanha o que muda na cena (vida, condições, tamanho…): vai junto com a gravação da cena */
const LV = new Map();
/* ---------- várias imagens no mesmo token (i.ims): um toque troca, o resto do token fica igual ---------- */
const imagensDe = i => [...new Set([...(i.ims || []), i.im])].filter(k => E.imagens.has(k));
function linhaImagens(u) { const L = imagensDe(u); return `<div class="lims"><span>${ic('foto')}Imagem</span><div>${L.map(k => { const e = E.imagens.get(k); return `<button type="button" data-a="poeim" data-img="${esc(k)}" class="${k === u.im ? 'on' : ''}" aria-pressed="${k === u.im}" title="${esc(e.nome)}" aria-label="Usar a imagem ${esc(e.nome)}" style="background-image:url(${e.mini || e.url})"></button>`; }).join('')}<button type="button" data-a="maisim" class="mais" title="Pôr outra imagem" aria-label="Pôr outra imagem">${ic('mais')}</button></div></div>`; }
async function poeImagem(id, im) {
  const e = E.imagens.get(im), u0 = itens().get(id); if (!e || !u0 || u0.im === im) return; const cena = E.cena; for (let k = 0; k < 40 && !textura(im); k++) await new Promise(ok => setTimeout(ok, 50));   // já carregada: o token não pisca
  if (E.cena !== cena || !itens().has(id)) return; muda([id], u => { const k = Math.max(u.w, u.h) / Math.max(e.w, e.h); return { im, ims: [...new Set([...imagensDe(u), im])], w: e.w * k, h: e.h * k, pxi: undefined }; });
}
function escolheImagem(id) {
  const lista = (q = '') => { const u = itens().get(id), t = imagensDe(u), L = visiveis().filter(e => !e.modelo && !e.fora && ['personagem', 'montaria', 'objeto', 'acessorio'].includes(e.camada) && (!q || chaveTxt([e.nome, e.etq, ...(e.etqs || [])].join(' ')).includes(chaveTxt(q)))).sort((a, b) => t.includes(b.id) - t.includes(a.id) || (b.camada === u.camada) - (a.camada === u.camada) || (b.uso || 0) - (a.uso || 0)); return L.map(e => { const n = t.includes(e.id); return `<button type="button" data-ei="${esc(e.id)}" class="${n ? 'on' : ''}"><i style="background-image:url(${e.mini})"></i><span>${esc(e.nome)}</span>${n && t.length > 1 ? `<b>${ic('fecha')}Tirar</b>` : ''}</button>`; }).join('') || '<p>Nada com esse nome.</p>'; };
  pergunta(`<h2>Imagem do token</h2><input type="search" class="largo" id="eibusca" placeholder="Buscar nos seus tokens" autocomplete="off"><div class="eis">${lista()}</div><div class="pes"><label class="bt arq">${ic('arquivo')}Enviar imagem<input type="file" id="eiarq" accept="image/*,video/webm,video/mp4" hidden></label><button class="bt" data-fecha>Fechar</button></div>`, j => {
    if (matchMedia('(hover:none)').matches) document.activeElement.blur(); $('#eibusca').oninput = e => { $('.eis', j).innerHTML = lista(e.target.value); }; $('#eiarq').onchange = async e => { const f = [...e.target.files], c = itens().get(id).camada; j.remove(); const n = await recebe(f, c, false); if (n && n[0]) poeImagem(id, n[0].id); };
    $('.eis', j).onclick = e => { const b = e.target.closest('[data-ei]'); if (!b) return; const k = b.dataset.ei; if (!b.classList.contains('on')) { j.remove(); return void poeImagem(id, k); } const L = imagensDe(itens().get(id)).filter(x => x !== k); if (!L.length) return; if (itens().get(id).im === k) { poeImagem(id, L[0]).then(() => muda([id], () => ({ ims: L }))).then(() => { $('.eis', j).innerHTML = lista($('#eibusca').value); }); return; } muda([id], () => ({ ims: L })); $('.eis', j).innerHTML = lista($('#eibusca').value); };
  });
}
function gravaLembrados() { for (const i of itens().values()) if (i.lembra && LV.get(i.lembra) !== i) { LV.set(i.lembra, i); const e = E.imagens.get(i.lembra); if (e && e.unico) { e.modelo = pacoteDe(i); e.casas = i.w * i.s / G; e.nome = i.etq || i.nome; registraImagem(e, true); } } }
function lembraPop(de, u) { const e = E.imagens.get(u.lembra), op = (k, n, d) => `<button class="op ${e && e.unico === (k === 'sim') ? 'on' : ''}" data-lembra="${k}"><span><b>${n}</b><small>${d}</small></span></button>`; popup(de, `${op('sim', 'Único', 'Volta como ficou: vida, condições, tamanho e acessórios')}${op('nao', 'Modelo', 'Cada cópia entra nova, como está agora')}${e ? '<button class="op" data-lembra="esquece">Esquecer</button>' : ''}`, 'Guardar este token'); }
$('#popup').addEventListener('click', e => { const b = e.target.closest('[data-lembra]'); if (!b) return; const u = itens().get([...E.sel][0]), k = b.dataset.lembra; fechaPopups(); if (!u) return; if (k === 'esquece') { apagaImagem(u.lembra); muda([u.id], () => ({ lembra: undefined })); avisa(quem([u]) + ' saiu dos guardados'); } else lembraToken(u, k === 'sim'); });
function apagaImagem(id) { const e = E.imagens.get(id); if (!e || e.fixa) return; const usada = E.cenas.some(c => [...c.itens.values()].some(i => i.im === id || (i.ims || []).includes(id))); if (usada) { e.fora = true; registraImagem(e, true); } else { soltaAnim(id); E.imagens.delete(id); pede('imagens', 'readwrite', l => l.delete(id)); } docaUi(); return usada; }

/* ---------- gerenciador em tela cheia ---------- */
function gerente(aba) {
  if (!AC.ger) { $('#aviso').classList.remove('on'); AC.ger = { aba: aba || (U.aba === 'cena' ? 'mapa' : U.aba), q: '', sel: new Set(), rec: false }; } const g = AC.ger, j = $('#janela'), c = colecoes().find(c => c.id === AC.col), q = chaveTxt(g.q); j.dataset.preso = '1'; j.hidden = false; const rol = $('.g-lista', j)?.scrollTop || 0, abre = !$('.gerente', j);
  const L = visiveis().filter(e => (g.rec || naAba(e, g.aba)) && naCol(e) && (!q || chaveTxt(e.nome + ' ' + (e.etqs || []).join(' ')).includes(q))), ab = AC.pastas.find(p => p.id === g.pasta && p.camada === g.aba), P = g.rec || q || ab ? [] : AC.pastas.filter(p => p.camada === g.aba); if (!ab) g.pasta = '';
  const M = (g.rec ? L.sort((a, b) => (b.uso || b.criada || 0) - (a.uso || a.criada || 0)).slice(0, 40) : L.filter(e => q ? true : ab ? e.pasta === ab.id : !AC.pastas.some(p => p.id === e.pasta)).sort(porNome)), S = [...g.sel].filter(id => E.imagens.has(id)), um = S.length === 1 && E.imagens.get(S[0]), so = S.some(id => E.imagens.get(id).fixa);
  { const G0 = g.v0, ks = ABAS.map(([k]) => k), dir = !G0 ? 0 : G0.aba !== g.aba ? Math.sign(ks.indexOf(g.aba) - ks.indexOf(G0.aba)) : !!G0.pasta !== !!g.pasta ? (g.pasta ? 1 : -1) : 0; if (abre) j.dataset.vista = ''; antesDe(j, '.g-cartoes', [g.aba, g.pasta, g.rec, AC.col, q].join(), dir); g.v0 = { aba: g.aba, pasta: g.pasta }; }
  j.innerHTML = `<div class="gerente" role="dialog" aria-modal="true" aria-label="Gerenciador de imagens"><header><button class="ico" data-gr="fecha" aria-label="Fechar">${ic('fecha')}</button><button class="cole" data-gr="col"><i style="background:${c.cor}"></i><b>${esc(c.nome)}</b>${ic('seta')}</button><button class="ico ${g.rec ? 'on' : ''}" data-gr="rec" aria-label="Recentes" title="Recentes">${ic('relogio')}</button><button class="ico" data-gr="pasta" aria-label="Nova pasta" title="Nova pasta">${ic('pastamais')}</button><button class="bt cheio" data-gr="envia">${ic('mais')}<span>Enviar</span></button></header>
    <label class="g-busca">${ic('buscar')}<input type="search" id="gq" placeholder="Buscar por nome ou etiqueta" value="${esc(g.q)}" autocomplete="off"></label>
    ${g.rec ? '' : `<nav>${ABAS.slice(1).map(([k, n]) => `<button data-gaba="${k}" class="${k === g.aba ? 'on' : ''}">${n}</button>`).join('')}</nav>`}
    <div class="g-lista">${ab ? `<button class="g-volta" data-gpasta="">${ic('volta')}<b>${esc(ab.nome)}</b></button>` : ''}<div class="g-cartoes">${P.map(p => `<button class="g-pasta" data-gpasta="${p.id}" style="--pc:${p.cor}">${ic('pasta')}<b>${esc(p.nome)}</b><small>${visiveis().filter(e => e.pasta === p.id).length}</small></button>`).join('')}${M.map(e => `<div class="g-im ${e.camada}${g.sel.has(e.id) ? ' sel' : ''}"><button data-gim="${esc(e.id)}" aria-pressed="${g.sel.has(e.id)}" aria-label="${esc(e.nome)}"><i style="background-image:url(${e.mini})"></i>${e.fav ? ic('coracao') : ''}</button><p><b>${esc(e.nome)}</b><small>${e.camada === 'mapa' ? casasTxt(e) + ' casas' : e.app ? esc(catsDe(e).length > 1 ? catsDe(e).map(k => NOMEABA[k]).join(', ') : e.app.det || 'Da conta') : casasTxt(e) + (e.casas === 1 ? ' casa' : ' casas')}</small></p>${e.app ? `<button class="ico" data-gcat="${esc(e.id)}" aria-label="Categorias de ${esc(e.nome)}" title="Categorias">${ic('lapis')}</button>` : e.modelo ? '' : `<button class="ico" data-gedita="${esc(e.id)}" aria-label="Editar ${esc(e.nome)}">${ic('lapis')}</button>`}</div>`).join('')}</div>${M.length || P.length ? '' : `<div class="vazio">${ORN}<p>${q ? 'Nada com esse nome.' : AC.col === 'app' ? 'Conecte a conta do aplicativo para ver os seus personagens aqui.' : `Nenhum ${DOABA[g.aba]} nesta coleção.`}</p></div>`}</div>
    ${S.length ? `<footer><span>${S.length}</span><button data-gr="poe">${ic('mapa')}Pôr no mapa</button>${S.length === 1 && hospeda() ? `<button data-gr="mostra">${ic('olho')}Mostrar</button>` : ''}<button data-gr="fav">${ic('coracao')}Favorito</button><button data-gr="move">${ic('pasta')}Pasta</button><button data-gr="etq">${ic('nome')}Etiquetas</button>${S.every(id => E.imagens.get(id).app) ? `<button data-gr="cats">${ic('camada')}Categorias</button>` : ''}${so ? '' : `<button data-gr="apaga">${ic('apaga')}${g.certeza ? 'Apagar mesmo?' : 'Apagar'}</button>`}</footer>` : ''}</div>`; void um; const l = $('.g-lista', j); if (l) l.scrollTop = rol; if (abre) abreSuave($('.gerente', j));
}
function fechaGer() { AC.ger = null; const j = $('#janela'); delete j.dataset.preso; fechaJanela(); docaUi(); }
/* pequena pergunta por cima da janela aberta */
function pergunta(html, ligar) { $$('.pergunta').forEach(p => p.remove()); const d = document.createElement('div'); d.className = 'pergunta'; d.innerHTML = `<div class="cx" role="dialog" aria-modal="true">${html}</div>`; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) d.remove(); }); const f = $('input', d); if (f && f.type === 'text') f.focus(); ligar(d); return d; }
const escolheCor = c => `<div class="cores">${CORCOL.map(x => `<button type="button" data-pcor="${x}" class="${x === c ? 'on' : ''}" style="background:${x}" aria-label="Cor ${x}"></button>`).join('')}</div>`;
function pedeNome(tit, nome, cor0, pronto, apaga) { let c = cor0; pergunta(`<h2>${tit}</h2><input type="text" class="largo" id="pn" maxlength="40" value="${esc(nome)}" placeholder="Nome">${escolheCor(c)}<div class="pes">${apaga ? '<button class="bt" id="px">Apagar</button>' : ''}<button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="pk">Pronto</button></div>`, d => { d.addEventListener('click', e => { const b = e.target.closest('[data-pcor]'); if (b) { c = b.dataset.pcor; $$('[data-pcor]', d).forEach(x => x.classList.toggle('on', x === b)); } }); const ok = () => { const v = $('#pn', d).value.trim(); if (!v) return; d.remove(); pronto(v, c); }; $('#pk', d).onclick = ok; $('#pn', d).onkeydown = e => { if (e.key === 'Enter') ok(); }; if (apaga) $('#px', d).onclick = () => { d.remove(); apaga(); }; }); }
/* em quais abas os Tokens do APP aparecem: pelo menos uma */
function categorias(S) {
  const v = new Set(CATS.filter(k => S.every(e => naAba(e, k)))); if (!v.size) v.add('personagem');
  pergunta(`<h2>Categorias</h2><p>${S.length === 1 ? `<b>${esc(S[0].nome)}</b> aparece` : `${S.length} tokens aparecem`} nas abas marcadas. Ao arrastar para a mesa, o token entra na categoria da aba.</p><div class="linhas cats">${CATS.map(k => `<div><button type="button" class="bt${v.has(k) ? ' on' : ''}" data-cat="${k}" aria-pressed="${v.has(k)}"><i class="marca"></i>${NOMEABA[k]}</button></div>`).join('')}</div><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="pk">Pronto</button></div>`, d => {
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; const k = b.dataset.cat; if (v.has(k)) { if (v.size === 1) return avisa('Fica em pelo menos uma categoria'); v.delete(k); } else v.add(k); b.classList.toggle('on', v.has(k)); b.setAttribute('aria-pressed', v.has(k)); });
    $('#pk', d).onclick = () => { const l = CATS.filter(k => v.has(k)); S.forEach(e => { e.cats = l; registraImagem(e, true); }); d.remove(); if (AC.ger) { AC.ger.sel.clear(); gerente(); } docaUi(); avisa(`Em ${l.map(k => NOMEABA[k]).join(', ')}`); }; });
}
function novaPasta(cam, depois) { pedeNome('Nova pasta', '', CORCOL[AC.pastas.length % CORCOL.length], (nome, c) => { const p = { id: novoId(), nome, cor: c, camada: cam }; AC.pastas.push(p); salvaAc(); depois(p); }); }
function escolheColecao(depois) {
  pergunta(`<h2>Coleção</h2><div class="linhas">${colecoes().map(c => `<div><button class="bt ${c.id === AC.col ? 'on' : ''}" data-col="${c.id}"><i class="losango" style="background:${c.cor}"></i>${esc(c.nome)}</button>${AC.cols.some(x => x.id === c.id) ? `<button class="bt" style="flex:none" data-cole="${c.id}" aria-label="Editar ${esc(c.nome)}">${ic('lapis')}</button>` : ''}</div>`).join('')}</div><div class="pes"><button class="bt" data-fecha>Fechar</button><button class="bt cheio" data-colnova>Nova coleção</button></div>`, d => d.addEventListener('click', e => {
    const a = e.target.closest('[data-col]'), n = e.target.closest('[data-colnova]'), m = e.target.closest('[data-cole]'); if (a) { AC.col = a.dataset.col; d.remove(); depois(); }
    if (n) pedeNome('Nova coleção', '', CORCOL[AC.cols.length % CORCOL.length], (nome, cor) => { const c = { id: novoId(), nome, cor }; AC.cols.push(c); AC.col = c.id; salvaAc(); depois(); });
    if (m) { const c = AC.cols.find(c => c.id === m.dataset.cole); pedeNome('Editar coleção', c.nome, c.cor, (nome, cor) => { Object.assign(c, { nome, cor }); salvaAc(); depois(); }, () => { AC.cols = AC.cols.filter(x => x !== c); for (const e of E.imagens.values()) if (e.col === c.id) { e.col = 'meu'; registraImagem(e, true); } AC.col = 'todas'; salvaAc(); depois(); avisa('As imagens foram para Minhas imagens'); }); }
  }));
}
$('#janela').addEventListener('input', e => { if (e.target.id !== 'gq' || !AC.ger) return; AC.ger.q = e.target.value; const p = e.target.selectionStart; gerente(); const i = $('#gq'); i.focus(); try { i.setSelectionRange(p, p); } catch (x) { /* campo de busca */ } });
$('#janela').addEventListener('click', e => {
  const g = AC.ger; if (!g || !e.target.closest('.gerente')) return; const b = e.target.closest('button'); if (!b) return; const d = b.dataset, S = [...g.sel].map(id => E.imagens.get(id)).filter(Boolean), guarda = () => S.forEach(x => { if (!x.fixa) registraImagem(x, true); }); if (d.gr !== 'apaga') g.certeza = false;
  if (d.gaba) { g.aba = d.gaba; g.pasta = ''; g.sel.clear(); } else if (d.gpasta !== undefined) { g.pasta = d.gpasta; g.sel.clear(); } else if (d.gim) g.sel.has(d.gim) ? g.sel.delete(d.gim) : g.sel.add(d.gim);
  else if (d.gcat) return void categorias([E.imagens.get(d.gcat)]);
  else if (d.gedita) { const x = E.imagens.get(d.gedita); return void editaImagem(x, null, () => gerente()); }
  else switch (d.gr) {
    case 'mostra': fechaGer(); return mostraPop({ im: S[0].id });
    case 'fecha': return fechaGer(); case 'rec': g.rec = !g.rec; break; case 'envia': return $('#arq').click(); case 'col': return escolheColecao(gerente);
    case 'pasta': return novaPasta(g.aba, () => gerente()); case 'poe': fechaGer(); S.forEach(x => noCentro(x, g.rec ? '' : g.aba)); return; case 'cats': return categorias(S);
    case 'fav': { const v = !S.every(x => x.fav); S.forEach(x => { x.fav = v; }); guarda(); break; }
    case 'move': return void pergunta(`<h2>Pasta</h2><div class="linhas">${[{ id: '', nome: 'Sem pasta', cor: '#8d7a6c' }, ...AC.pastas.filter(p => p.camada === g.aba)].map(p => `<div><button class="bt" data-vai="${p.id}"><i class="losango" style="background:${p.cor}"></i>${esc(p.nome)}</button></div>`).join('')}</div>${AC.cols.length ? `<h3>Coleção</h3><div class="linhas">${[{ id: 'meu', nome: 'Minhas imagens', cor: '#c2324a' }, ...AC.cols].map(c => `<div><button class="bt" data-vaic="${c.id}"><i class="losango" style="background:${c.cor}"></i>${esc(c.nome)}</button></div>`).join('')}</div>` : ''}<div class="pes"><button class="bt" data-vain>Nova pasta</button><button class="bt" data-fecha>Fechar</button></div>`, q => q.addEventListener('click', z => { const v = z.target.closest('[data-vai]'), c = z.target.closest('[data-vaic]'), n = z.target.closest('[data-vain]'), fim = () => { q.remove(); g.sel.clear(); guarda(); gerente(); }; if (v) { S.forEach(x => { x.pasta = v.dataset.vai || undefined; }); fim(); } if (c) { S.forEach(x => { x.col = c.dataset.vaic; }); fim(); } if (n) novaPasta(g.aba, p => { S.forEach(x => { x.pasta = p.id; }); fim(); }); }));
    case 'etq': return void pergunta(`<h2>Etiquetas</h2><p>Separe por vírgula: goblin, floresta, capítulo 2</p><input type="text" class="largo" id="pn" value="${esc([...new Set(S.flatMap(x => x.etqs || []))].join(', '))}"><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="pk">Pronto</button></div>`, q => { $('#pk', q).onclick = () => { const l = [...new Set($('#pn', q).value.split(',').map(t => t.trim()).filter(Boolean))]; S.forEach(x => { x.etqs = l; }); q.remove(); guarda(); gerente(); }; });
    case 'apaga': if (!g.certeza) { g.certeza = true; break; } g.certeza = false; { const u = S.filter(x => apagaImagem(x.id)).length; g.sel.clear(); avisa(u ? 'Saiu do acervo. As que estão em alguma cena continuam lá.' : 'Imagem apagada'); } break;
    default: return;
  } gerente();
});

/* ---------- cliques da doca ---------- */
$('#doca').addEventListener('click', e => {
  const p = e.target.closest('[data-pasta]'), c = e.target.closest('[data-cena]'), f = e.target.closest('[data-filtro]');
  if (p) { const k = p.dataset.pasta; if (k === 'app' && !visiveis().some(e => e.app)) return void contaJan(); AC.abertas.has(k) ? AC.abertas.delete(k) : AC.abertas.add(k); docaUi(); const n = $(`#doca [data-pasta="${CSS.escape(k)}"]`); if (n && AC.abertas.has(k)) n.scrollIntoView({ inline: 'start', block: 'nearest' }); }
  if (f) { AC.filtro = AC.filtro === f.dataset.filtro ? '' : f.dataset.filtro; docaUi(); }
  if (c) { if (c.dataset.cena === 'nova') { novaCena(); return; } const x = E.cenas.find(x => x.id === c.dataset.cena); if (x === E.cena) return cenasJan(); if (x) abreCena(x); docaUi(); }
});
$('#doca').addEventListener('input', e => { if (e.target.id !== 'busca') return; AC.busca = e.target.value; const g = $('#doca .grade'), t = document.createElement('div'); t.innerHTML = faixa(); g.replaceWith($('.grade', t)); });
function novaCena() { abreCena(cenaVazia('Cena ' + (cenasDaSala().length + 1))); enquadra(); U.aba = 'mapa'; U.doca = true; docaUi(); avisa('Arraste um mapa para a mesa, ou envie um novo'); }
function cenasJan() {
  fotoDaCena(); janela(`<h2>Cenas</h2><p>Sala: <b>${esc(E.sala.nome)}</b></p><div class="linhas cs">${cenasDaSala().map(c => `<div><button class="bt ${c === E.cena ? 'on' : ''}" data-cena="${c.id}"><i class="cmini"${c.mini ? ` style="background-image:url(${c.mini})"` : ''}></i>${esc(c.nome)}</button>${cenasDaSala().length > 1 ? `<button class="bt" style="flex:none" data-cx="${c.id}" aria-label="Apagar ${esc(c.nome)}">${ic('apaga')}</button>` : ''}</div>`).join('')}</div><label>Nome desta cena<input type="text" id="cnome" value="${esc(E.cena.nome)}" maxlength="60"></label><div class="pes"><button class="bt" id="csaida">${ic('casa')}Início</button><button class="bt" id="cnova">Nova cena</button><button class="bt cheio" data-fecha>Pronto</button></div>`, j => {
    $('#cnome', j).addEventListener('input', e => { E.cena.nome = e.target.value || 'Cena'; mudou(); docaUi(); }); $('#cnova', j).addEventListener('click', () => { fechaJanela(); novaCena(); });
    $('#csaida', j).onclick = () => saiSala();
    j.firstChild.addEventListener('click', e => { const a = e.target.closest('[data-cena]'), x = e.target.closest('[data-cx]'); if (a) { fechaJanela(); abreCena(E.cenas.find(c => c.id === a.dataset.cena)); docaUi(); } if (x) { if (!x.dataset.sim) { x.dataset.sim = 1; x.textContent = 'Apagar?'; return; } const c = E.cenas.find(c => c.id === x.dataset.cx); E.cenas = E.cenas.filter(o => o !== c); pede('cenas', 'readwrite', l => l.delete(c.id)); pede('explorado', 'readwrite', l => l.delete(c.id)); if (c === E.cena) abreCena(cenasDaSala()[0]); cenasJan(); docaUi(); } });
  });
}
