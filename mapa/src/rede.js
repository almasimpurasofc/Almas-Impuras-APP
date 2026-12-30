/* Mapa próprio · sala online: os jogadores entram no mapa do mestre. O aparelho do mestre é a mesa: guarda a cena, confere e repassa tudo.
   Convite e pedido de entrada pela conta do aplicativo (sinal, em ferramentas/conta-mapa.js); o mapa vai direto entre os aparelhos (WebRTC), sem servidor.
   Três canais por pessoa: c = mudanças, em ordem; r = presença (olhos.js), pode perder; i = imagens.
   Recados: ola, cena, op (itens), eco (resposta a quem mudou), cab (dados da cena), sala, msg (avisos da extensão), gente, quero (imagens), olho/sel (presença), rol (dados), vem, fim.
   Toda mudança de item sai de aplica() (nucleo.js) como diferença, nunca como objeto inteiro: assim ninguém apaga o que o outro acabou de mudar.
   RD.papel: '' (só neste aparelho) · 'mestre' (sala aberta) · 'jogador' (na sala de outra pessoa; da cena, fica só uma cópia do que o mestre mandou, na loja 'copias').
   O mestre na tela inicial ou na ficha continua sendo a mesa (E.casa, inicio.js). Sem o aparelho dele, o jogador segue no mapa e tenta de novo sozinho:
   RD.solto = o que ele mudou e o mestre ainda não confirmou (id → como era), reaplicado em chegaCena quando a linha volta. Enquanto ela não
   volta, vai como carta (mandaCarta) para a caixa da sala, onde a nuvem guarda até o mapa do mestre abrir, e para a de quem joga junto. */
const RD = { papel: '', cod: '', eu: '', q: new Map(), gente: [], pend: new Map(), solto: new Map(), copia: null, foraT: 0, metas: [], pares: [], cartas: [], carta: null, ate: 0, partes: new Map(), pedidos: [], cab: null, de: null, off: null, sinal: null, ped: new Map(), falhou: 0, ctMudo: false, quedas: 0, estado: '', nome: '', tent: 0, vez: 0 };
const hospeda = () => RD.papel === 'mestre', visita = () => RD.papel === 'jogador', limpaCod = t => { const m = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/V[A-Z0-9]{8}$/); return m ? m[0] : ''; };
const novoCod = () => 'V' + [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join(''), codBonito = c => c.slice(0, 5) + '-' + c.slice(5);
const CORES_G = ['#e9c27a', '#6fb7ff', '#ff7f8a', '#8ee08a', '#c79bff', '#ffa65c', '#5fe0d0', '#ff8fd0'], corBoa = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const meuNome = () => { const m = guardado('mapa:nome', ''); return m || (SL.mesas || {}).eu || ''; };
const acheSinal = async () => RD.sinal || (RD.sinal = window.SINAL || await (await modConta()).sinal());

/* ---------- linha com uma pessoa ---------- */
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
/* recado grande vem em pedaços ('#') e só é lido inteiro */
const leitor = tem => { const junta = new Map(), le = (q, s) => { let o; try { o = JSON.parse(s); } catch (e) { return; } if (o.k !== '#') return tem(q, o); const p = junta.get(o.id) || { n: 0, l: [] }; p.l[o.i] = o.s; junta.set(o.id, p); if (++p.n === o.n) { junta.delete(o.id); le(q, p.l.join('')); } }; return le; };
function linha(tem, caiu) {
  const pc = new RTCPeerConnection(ICE), q = { pc, viva: false, fila: [], c: pc.createDataChannel('c', { negotiated: true, id: 0 }), r: pc.createDataChannel('r', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), i: pc.createDataChannel('i', { negotiated: true, id: 2 }) };
  q.i.binaryType = 'arraybuffer'; q.i.bufferedAmountLowThreshold = 131072; const le = leitor(tem); let morta = false, t = 0;
  q.c.onmessage = q.r.onmessage = e => { try { le(q, e.data); } catch (x) { console.error('sala', x); } }; q.i.onmessage = e => { try { chegaImagem(q, e.data); } catch (x) { console.error('imagem', x); } };
  q.fecha = m => { if (morta) return; morta = true; clearTimeout(t); q.viva = false; try { pc.close(); } catch (e) { /* já fechada */ } caiu(q, m); };
  q.pronta = new Promise(ok => { let n = 0; for (const c of [q.c, q.r, q.i]) c.onopen = () => { if (++n === 3) { q.viva = true; ok(true); } }; });
  q.c.onclose = () => q.fecha(); pc.onconnectionstatechange = () => { const s = pc.connectionState; clearTimeout(t); if (s === 'failed') q.fecha('rede'); else if (s === 'disconnected') t = setTimeout(() => q.fecha(), 9000); };
  return q;
}
function fala(q, o) { if (!q || q.c.readyState !== 'open') return; const t = JSON.stringify(o), N = 16000; if (t.length <= N) return q.c.send(t); const id = novoId(), n = Math.ceil(t.length / N); for (let i = 0; i < n; i++) q.c.send(JSON.stringify({ k: '#', id, i, n, s: t.slice(i * N, i * N + N) })); }
const sopra = (q, t) => { if (q && q.r.readyState === 'open' && q.r.bufferedAmount < 60000) q.r.send(t); };
const todos = (o, menos) => { for (const q of RD.q.values()) if (q.viva && q !== menos && q.dentro) fala(q, o); };
/* o pedido leva os endereços do aparelho já juntos, num recado só */
const enderecos = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const fim = () => { clearTimeout(t); ok(); }, t = setTimeout(fim, 2500); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && fim()); });

/* ---------- mudanças de itens ---------- */
function difere(a, b) {
  const d = {}, x = []; let m; for (const k in b) if (k !== 'meta' && b[k] !== undefined && !Hs.igual(a[k], b[k])) d[k] = b[k]; for (const k in a) if (k !== 'meta' && a[k] !== undefined && b[k] === undefined) x.push(k);
  if (a.meta !== b.meta) { const A = a.meta || {}, B = b.meta || {}; m = difere(A, B); if (A.meta !== B.meta && !Hs.igual(A.meta, B.meta)) m.d.meta = B.meta; if (!Object.keys(m.d).length && !m.x.length) m = undefined; } return { d, x, m };
}
const juntaDif = (v, { d, x, m }) => { const n = { ...v, ...d }; for (const k of x || []) delete n[k]; if (m) { const t = { ...(v.meta || {}), ...m.d }; for (const k of m.x || []) delete t[k]; n.meta = t; } return n; };
const nada = o => !o.m && !o.x.length && !Object.keys(o.d).length;
/* o jogador não recebe o que o mestre escondeu, nem em dados */
const daVer = v => !!v && (daParede(v) || v.vis !== false);
function opsDe(L, todas) { const l = []; for (const [id, a, v] of L) { const A = todas ? !!a : daVer(a), B = todas ? !!v : daVer(v); if (B && !A) l.push(['p', id, v]); else if (A && !B) l.push(['x', id]); else if (A && B) { const o = difere(a, v); if (!nada(o)) l.push(['m', id, o]); } } return l; }
/* chamada por aplica(), depois de valer aqui. L = [[id, antes, depois]] */
function redeOp(L) {
  if (visita()) { if (RD.de) return; const l = opsDe(L, true); if (!l.length) return; for (const o of l) RD.pend.set(o[1], (RD.pend.get(o[1]) || 0) + 1); for (const [id, a] of L) if (RD.pend.has(id) && !RD.solto.has(id)) RD.solto.set(id, a); agendaCarta(); aosColegas({ k: 'op', c: E.cena.id, l }); ofereceImagens(L.filter(([, a, v]) => v && v.im && (!a || a.im !== v.im || a.ims !== v.ims)).map(x => x[2])); return fala(mestreQ(), { k: 'op', l }); }
  if (!RD.de) for (const q of RD.q.values()) mandaImagens(q); const l = opsDe(L); if (l.length) todos({ k: 'op', l }, RD.de);   // a figura antes do token
}
const mestreQ = () => RD.q.get('mestre');
function poeRede(pares, de) { RD.de = de; try { aplica(pares); } finally { RD.de = null; } }
/* mudanças que chegam do mestre. O que este aparelho acabou de mudar espera a resposta dele (eco), que traz o estado que vale para todos */
function chegaOps(l) {
  const P = []; for (const [t, id, o] of l) { if (RD.pend.get(id)) continue; const v = itens().get(id); if (t === 'x') { if (v) P.push([id, null]); } else if (t === 'p') P.push([id, itemBom(o, id)]); else if (v) P.push([id, itemBom(juntaDif(v, o), id)]); }
  desliza(P); poeRede(P.filter(p => p[1] !== undefined), mestreQ()); faltam();
}
function chegaEco(l) { const P = []; for (const [id, v] of l) { const n = (RD.pend.get(id) || 1) - 1; n > 0 ? RD.pend.set(id, n) : RD.pend.delete(id); if (n > 0) continue; RD.solto.delete(id); const a = itens().get(id) || null; if (v ? !a || !Hs.igual(JSON.parse(JSON.stringify(a)), v) : a) P.push([id, v ? itemBom(v, id) : null]); } if (P.length) poeRede(P.filter(p => p[1] !== undefined), mestreQ()); }
/* a linha voltou: o que mudei longe do mestre vale por cima da cena dele, menos no que ele também mudou. Ele confere como qualquer outra mudança */
const comoEra = (a, o) => { const d = {}, m = {}; for (const k of [...Object.keys(o.d), ...o.x]) if (a[k] !== undefined) d[k] = a[k]; if (o.m) for (const k of [...Object.keys(o.m.d), ...o.m.x]) if ((a.meta || {})[k] !== undefined) m[k] = a.meta[k]; return { d, m }; };
/* tira da diferença o que já não está como era (a = {d, m} de antes): quem mudou primeiro na mesa vale */
function semConflito(o, n, a) {
  const I = Hs.igual, D = a.d || {}, A = a.m || {}, N = n.meta || {}, d = { ...o.d }; if (('x' in d && !I(n.x, D.x)) || ('y' in d && !I(n.y, D.y))) { delete d.x; delete d.y; } for (const k in d) if (!I(n[k], D[k])) delete d[k]; let m = o.m; if (m) { m = { d: {}, x: (m.x || []).filter(k => I(N[k], A[k])) }; for (const k in o.m.d) if (I(N[k], A[k])) m.d[k] = o.m.d[k]; if (!Object.keys(m.d).length && !m.x.length) m = undefined; }
  return { d, x: (o.x || []).filter(k => I(n[k], D[k])), m };
}
function devolve(L) {
  const P = []; for (const [id, a, v] of L) { const n = itens().get(id) || null; if (!a) { if (v && !n) P.push([id, v]); continue; } if (!n) continue; if (!v) { P.push([id, null]); continue; } const o = difere(a, v), s = semConflito(o, n, comoEra(a, o)); if (!nada(s)) P.push([id, juntaDif(n, s)]); }
  if (P.length) aplica(P);
}
/* item vindo de fora: só entra se tiver a forma que o desenho espera */
/* nada do que chega pela rede pode virar código na página: fora os textos, que as telas já escapam (e os dados da extensão, que escapa os dela),
   nenhuma palavra leva < > " ` */
const TEXTOS = { nome: 1, etq: 1, txt: 1, desc: 1, k: 1, pts: 1 };
function limpo(o) { if (typeof o === 'string') return /[<>"`]/.test(o) ? o.replace(/[<>"`]/g, '') : o; if (!o || typeof o !== 'object') return o; let n = null; for (const k in o) { const v = limpo(o[k]); if (v !== o[k]) { n = n || (Array.isArray(o) ? o.slice() : { ...o }); n[k] = v; } } return n || o; }
const limpoMeta = m => { if (!m || typeof m !== 'object' || Array.isArray(m)) return {}; let n = null; for (const k in m) if (k.startsWith('mapa/')) { const v = limpo(m[k]); if (v !== m[k]) { n = n || { ...m }; n[k] = v; } } return n || m; };
const limpoTopo = o => { let n = null; for (const k in o) if (!TEXTOS[k]) { const v = k === 'meta' ? o.meta === undefined ? undefined : limpoMeta(o.meta) : limpo(o[k]); if (v !== o[k]) { n = n || { ...o }; n[k] = v; } } return n || o; };
const numero = v => typeof v === 'number' && isFinite(v);
function itemBom(v, id) { if (!v || typeof v !== 'object' || v.id !== id || !NIVEL.hasOwnProperty(v.camada) || !['img', 'des', 'nev', 'txt', 'par', 'luz', 'kit', 'nota'].includes(v.t) || !['x', 'y', 'r', 's', 'z'].every(k => v[k] === undefined || numero(v[k]))) return undefined; if (['des', 'nev', 'par'].includes(v.t) && !(Array.isArray(v.pts) && v.pts.length && v.pts.every(p => numero(p[0]) && numero(p[1])))) return undefined; if (v.t === 'kit' && !(v.k && v.k.type)) return undefined; if (v.t === 'nota' && ![v.nome, v.txt].every(t => t === undefined || typeof t === 'string')) return undefined; return { r: 0, s: 1, z: 0, x: 0, y: 0, vis: true, ...limpoTopo(v) }; }
/* o que um jogador pode mudar: andar e girar tokens, a ficha e os efeitos deles, abrir porta sem tranca, e criar ou apagar o que é seu */
const GENTE_C = ['personagem', 'montaria', 'acessorio'], LIVRES = ['x', 'y', 'r', 'z', 'preso', 'lm', 'lmq', 'im', 'w', 'h', 'ims', 'nome'], NOMES = { nome: 1, etq: 1 };
/* num token, o que o jogador não pode mudar é deixado de lado e o resto vale: uma ficha ligada não se perde por causa de um campo a mais */
/* o mestre deixa os jogadores porem mapas e tokens (padrão) ou não: sala.por. O que cada um pôs (quem) é dele: move, muda e apaga */
const jogPoe = () => !E.sala || E.sala.por !== false, podePor = () => !!E.sala && (E.papel === 'mestre' || (visita() && jogPoe())), meu = i => visita() && !!i && i.quem === Hs.eu && (i.t !== 'img' || jogPoe()), mexeEm = i => E.papel === 'mestre' || meu(i), doJog = (q, v) => v.quem === q.id && (v.t !== 'img' || jogPoe());
/* o token de quem joga: posto por ele ou com a ficha dele (jog, marcado pelo mestre ou ao ligar a ficha), mesmo que o mestre o tenha posto na mesa. Troca a imagem (pedido do dono) */
const fichaDele = (i, eu) => { if (!i || i.t !== 'img' || !GENTE_C.includes(i.camada)) return false; const f = (i.meta || {})[FICHA]; return i.quem === eu || !!f && Array.isArray(f.jog) && f.jog.includes(eu); }, temFichaDele = eu => [...itens().values()].some(i => fichaDele(i, eu)), trocaIm = i => mexeEm(i) || visita() && (fichaDele(i, Hs.eu) || geral() && temFichaG(i) && fichaG(i).ver === 'usa');
function soJog(q, [t, id, o], v) {
  if (t !== 'm' || !v || !o || !o.d || !GENTE_C.includes(v.camada) || doJog(q, v)) return [t, id, o]; const d = {}; for (const k in o.d) if (LIVRES.includes(k) && !(v.trav && (k === 'x' || k === 'y' || k === 'r')) && !(NOMES[k] && !(typeof o.d[k] === 'string' && o.d[k].length <= 120))) d[k] = o.d[k];
  return [t, id, { d, x: (Array.isArray(o.x) ? o.x : []).filter(k => k === 'preso' || k === 'pxi'), m: o.m }];
}
function podeJog(q, [t, id, o], v) {
  if (t === 'p') return !v && !!o && (o.t === 'img' ? jogPoe() && o.vis !== false && !['nevoa', 'parede'].includes(o.camada) : ['kit', 'des', 'txt'].includes(o.t) && !['mapa', 'nevoa', 'parede', 'teto'].includes(o.camada)); if (!v || !daVer(v)) return false; if (t === 'x') return doJog(q, v);
  if (doJog(q, v) && !daParede(v) && v.t !== 'nev') return !('t' in o.d) && !('quem' in o.d) && o.d.vis !== false && !['nevoa', 'parede'].includes(o.d.camada);
  if (v.t === 'par') return v.tipo === 'porta' && !v.tranca && Object.keys(o.d).every(k => k === 'aberta' || (k === 'tranca' && !o.d[k])) && !o.x.length && !o.m;
  if (daParede(v) || v.t === 'nev' || v.camada === 'mapa' || v.camada === 'teto') return false; if (!GENTE_C.includes(v.camada)) return false; const anda = ['x', 'y', 'r'].some(k => k in o.d); return !(anda && v.trav) && Object.keys(o.d).every(k => LIVRES.includes(k)) && o.x.every(k => k === 'preso' || k === 'pxi');
}
/* aparelho com a versão antiga ainda manda a figura vazia junto com a vida: a vida vale, a figura não */
const comFigura = (o, v) => { if (o[0] !== 'm' || !v || v.t !== 'img' || !o[2] || !o[2].d || !semFigura(o[2].d.im)) return o; const { im, w, h, pxi, ...d } = o[2].d; return [o[0], o[1], { ...o[2], d }, ...o.slice(3)]; };
function confereOps(q, l, I) {
  const P = [], agora = new Map(); for (const o0 of l) { if (!Array.isArray(o0)) continue; const id = o0[1], v = agora.has(id) ? agora.get(id) : I.get(id) || null, o = soJog(q, comFigura(o0, v), v); if (o[0] === 'm' && v && o0[3]) o[2] = semConflito(o[2], v, o0[3]); if (!podeJog(q, o, v) || (o[0] === 'm' && nada(o[2]))) continue; const n = o[0] === 'x' ? null : itemBom(o[0] === 'p' ? { ...o[2], quem: q.id } : juntaDif(v, o[2]), id); if (n !== undefined) { agora.set(id, n); P.push([id, n]); } }
  return P;
}
function pedeOps(q, l) {
  const P = confereOps(q, l, itens());
  desliza(P); if (P.length) poeRede(P, q); fala(q, { k: 'eco', l: l.map(([, id]) => { const v = itens().get(id); return [id, daVer(v) ? v : null]; }) }); for (const o of RD.q.values()) mandaImagens(o);
}

/* ---------- dados da cena e da sala ---------- */
const FORA_CAB = { itens: 1, cam: 1, mini: 1, sala: 1, cenas: 1 }, cabDe = c => { const o = {}; for (const k in c) if (!FORA_CAB[k]) o[k] = c[k]; return o; };
function redeCab() { if (!hospeda()) return; agendaNuvem(); if (!RD.q.size) return; const c = cabDe(E.cena); if (RD.cab && RD.cab.id === c.id) { const o = difere(RD.cab, c); if (!nada(o)) todos({ k: 'cab', o }); } RD.cab = c; }
function chegaCab(o) { o = { x: Array.isArray(o.x) ? o.x : [], d: limpoTopo(o.d || {}), m: o.m && { d: limpoMeta(o.m.d), x: Array.isArray(o.m.x) ? o.m.x : [] } }; const a = cabDe(E.cena), n = juntaDif(a, o); for (const k in a) if (!(k in n)) delete E.cena[k]; const antes = naIni(E.cena.meta); Object.assign(E.cena, n); mudou(); if (o.m) { contaIni(antes, naIni(n.meta)); Hs.emite('cena', Hs.cena); const p = $('#popup'); if (!p.hidden && p.dataset.ch === 'ordem') $('.pc', p).innerHTML = ordemHtml(); } }
const cenaPara = () => { const c = { ...cabDe(E.cena), itens: [...itens().values()].filter(daVer) }; return { k: 'cena', c, ims: imsDe(c.itens.concat(mostraIm())) }; };
function redeCena() { if (hospeda()) { agendaNuvem(); RD.cab = cabDe(E.cena); for (const q of RD.q.values()) if (q.dentro) { q.tem = new Set(); fala(q, cenaPara()); } } }
function chegaCena(m) {
  const c = limpoTopo(m.c || {}), nova = E.cena.id !== c.id, cam0 = E.cena.cam, cop = !m.copia && !RD.temCena && RD.copia && RD.copia.c.id === c.id ? RD.copia : null, meus = cop ? (cop.solto || []).map(([id, a]) => [id, a, cop.c.itens.find(i => i.id === id) || null]) : m.copia || nova ? [] : [...RD.solto].map(([id, a]) => [id, a, itens().get(id) || null]); if (cop) { RD.metas = cop.metas || []; RD.pares = cop.pares || []; } if (!m.copia) RD.copia = null; if (!m.copia) RD.solto.clear(); RD.temCena = true; if (!m.copia) { RD.ate = Date.now(); RD.cartas = []; const me = RD.metas.splice(0); for (const o of me) fala(mestreQ(), o); } RD.pend.clear(); VZ.clear(); anotaImagens(m.ims); const I = new Map(); for (const i of c.itens || []) { const v = itemBom(i, i && i.id); if (v) I.set(v.id, v); } const n = { ...cenaVazia(c.nome || 'Cena'), ...c, itens: I, cam: nova ? { x: 0, y: 0, z: 1 } : cam0 };
  E.cena = n; if (nova) telaTroca(n); E.sel.clear(); E.feito = []; E.refeito = []; E.arrasto = null; ordem = null; limpaAnim(); trocouCena(); if (nova) enquadra(caixaMundo([...I.values()].filter(i => i.camada === 'mapa').concat([...I.values()].filter(i => i.t === 'img').slice(0, 40)))); mudou(); faltam(); if (meus.length) devolve(meus); if (!m.copia) ofereceImagens([...itens().values()].filter(i => i.im), m.ims || {});
}

/* ---------- imagens ---------- */
/* a lista diz o tamanho do arquivo: se o aparelho já tem a mesma, não pede. Mapa grande vai numa cópia mais leve, com as medidas da original */
const LEVES = new Map(), PESO = 2.5e6, LADO = 4096;
const imsDe = L => { const o = {}; for (const i of L) { const l = i.im ? [i.im, ...(i.ims || []).map(x => x.im || x)] : []; for (const id of l) { const e = E.imagens.get(id); if (typeof id === 'string' && e && !o[id] && !i.pxi && (e.blob || e.tela || e.anim)) o[id] = { n: e.nome, c: e.camada, w: e.w, h: e.h, casas: e.casas, gx: e.gx, t: e.blob ? e.blob.size : 0, a: e.anim ? e.anim.size : 0, mini: e.mini }; } } return o; };
const tipoIm = t => (/^(image\/(png|jpeg|webp|gif|bmp|avif)|video\/(webm|mp4))$/.test(t) ? t : 'image/webp'), nvBom = v => (v && /^\w{1,40}$/.test(v.k) && Array.isArray(v.l) && v.l.length && v.l.length < 3 && v.l.every(a => a && (a.a === 0 || a.a === 1) && a.p > 0 && a.p < 60) ? v : undefined);
/* de = o jogador que ofereceu a imagem ao mestre: é a ele que ela é pedida */
function anotaImagens(o, de) { for (const id in o || {}) { const m = o[id], e = E.imagens.get(id); const nv = nvBom(m && m.nv); if (e && (!e.rede || e.rede === m.t + '/' + m.a || (nv && nv.sa && e.rede === m.t + '/s')) && (e.blob || e.tela)) continue; if (!m || !numero(m.w) || !numero(m.h) || !/^[\w:. À-ÿ-]{1,140}$/.test(id)) continue; m.t = +m.t || 0; m.a = +m.a || 0; m.nv = nv; const ja = RD.partes.get(id); if (nv && ja && ja.m.nv && ja.m.nv.k === nv.k) continue; RD.partes.set(id, { m, pediu: 0, de }); if (!e) registraImagem({ id, nome: String(m.n || 'Imagem').slice(0, 80), camada: NIVEL.hasOwnProperty(m.c) ? m.c : 'personagem', w: m.w, h: m.h, casas: +m.casas || 1, gx: par2(m.gx) ? m.gx.slice(0, 2) : undefined, mini: /^data:image\/[\w+.-]+;base64,[\w+/=]+$/.test(m.mini || '') ? m.mini : '', fora: true, rede: 'falta' }); } }
/* imagem minha que a mesa ainda não tem: conto que ela existe e o mestre pede. Sem ele, vai em pedaços pela nuvem (sobeImCarta, em nuvem.js) */
const minhaIm = id => { const e = E.imagens.get(id); return !!e && !e.rede && !!(e.blob || e.tela); };
function ofereceImagens(L, tem) { const q = mestreQ(); if (!q || !q.viva) return; const o = imsDe(L), n = {}; if (q.conta) return void mandaMinhas(Object.keys(o).filter(id => minhaIm(id) && !(tem && tem[id]))); for (const id in o) if (minhaIm(id) && !(tem && tem[id])) n[id] = o[id]; if (Object.keys(n).length) fala(q, { k: 'ims', o: n }); }
function chegaOferta(q, o) {
  const livre = jogPoe(); if (!o || typeof o !== 'object' || !(livre || temFichaDele(q.id))) return; const n = {}; for (const id of Object.keys(o).slice(0, 200)) if (o[id] && (livre || GENTE_C.includes(o[id].c)) && +o[id].t < 6e7 && !RD.partes.has(id)) n[id] = o[id]; anotaImagens(n, q);
  const l = [...RD.partes].filter(([, p]) => p.de === q && !p.pediu).map(([id, p]) => { p.pediu = 1; return id; }); if (l.length) fala(q, { k: 'quero', l });
}
function mandaImagens(q) { if (!q.dentro) return; let o = imsDe([...itens().values()].filter(daVer).concat(q.conta ? mostraIm() : [])); const n = {}; if (q.conta) o = comNuvem(o, true); q.tem = q.tem || new Set(); for (const id in o) { const k = id + '|' + o[id].t; if (!q.tem.has(k)) { q.tem.add(k); n[id] = o[id]; } } if (Object.keys(n).length) fala(q, { k: 'ims', o: n }); }
function faltam() { imagensDaCena(); const q = mestreQ(); if (!q || !q.viva || q.conta) return void puxaNuvem(); const l = []; for (const [id, p] of RD.partes) if (!p.pediu) { p.pediu = 1; l.push(id); } if (l.length) { const n = id => (RD.partes.get(id).m.c === 'mapa' ? 0 : 1); fala(q, { k: 'quero', l: l.sort((a, b) => n(a) - n(b)) }); } andaCarga(); }
async function leve(e) {
  if (e.tela) return new Promise(ok => e.tela.toBlob(ok, 'image/webp', .9)); const b = e.blob; if (!b || b.size < PESO || !/^image\/(png|jpeg|webp|bmp)/.test(b.type)) return b; if (LEVES.has(e.id)) return LEVES.get(e.id);
  try { const k = Math.min(1, LADO / Math.max(e.w, e.h)), f = await createImageBitmap(b, { resizeWidth: Math.round(e.w * k), resizeHeight: Math.round(e.h * k), resizeQuality: 'high' }), c = novaTela(f.width, f.height, x => x.drawImage(f, 0, 0)); f.close(); const n = await new Promise(ok => c.toBlob(ok, 'image/webp', .86)), r = n && n.size < b.size ? n : b; LEVES.set(e.id, r); return r; } catch (x) { return b; }
}
async function enviaImagens(q, l) {
  q.fila.push(...l.slice(0, 400)); if (q.manda) return; q.manda = true; const mole = () => new Promise(ok => { if (q.i.bufferedAmount < 262144) return ok(); q.i.addEventListener('bufferedamountlow', ok, { once: true }); setTimeout(ok, 4000); });
  try { while (q.fila.length && q.viva) { const id = q.fila.shift(), e = E.imagens.get(id); if (!e || !(hospeda() && RD.mostra && RD.mostra.im === id && mostraPara(RD.mostra, q)) && ![...itens().values()].some(i => daVer(i) && (i.im === id || (i.ims || []).some(x => (x.im || x) === id)))) continue; for (const a of [0, 1]) { const b = a ? e.anim : await leve(e); if (!b) continue; const d = new Uint8Array(await b.arrayBuffer()); if (!q.viva) return; q.i.send(JSON.stringify({ id, a, n: d.length, tipo: b.type, fim: a || !e.anim ? 1 : 0 })); for (let p = 0; p < d.length && q.viva; p += 32768) { await mole(); if (q.i.readyState === 'open') q.i.send(d.subarray(p, p + 32768)); } } } } catch (e) { console.warn('imagem', e); } finally { q.manda = false; }
}
function chegaImagem(q, d) {
  if (typeof d === 'string') { const o = JSON.parse(d); if (!RD.partes.has(o.id) || (!visita() && RD.partes.get(o.id).de !== q) || !(o.n > 0 && o.n < (visita() ? 2e8 : 3e7))) { q.rec = { pula: o.n, tem: 0 }; return; } q.rec = { ...o, tem: 0, l: [] }; return; }
  const r = q.rec; if (!r) return; r.tem += d.byteLength; if (r.pula !== undefined) { if (r.tem >= r.pula) q.rec = null; return; } r.l.push(d); const p = RD.partes.get(r.id); if (p) p.tem = (p.tem || 0) + d.byteLength; andaCarga(); if (r.tem < r.n) return; q.rec = null; if (!p) return;
  const b = new Blob(r.l, { type: tipoIm(r.tipo) }); if (r.a) p.anim = b; else p.blob = b; if (r.fim) poeChegou(r.id, p, p.blob, p.anim, p.m.t + '/' + p.m.a);
}
function poeChegou(id, p, blob, anim, rede) { const e = E.imagens.get(id); RD.partes.delete(id); registraImagem({ ...(e || {}), id, nome: e ? e.nome : 'Imagem', w: p.m.w, h: p.m.h, blob, anim, fora: true, rede: visita() ? rede : undefined, ...(visita() ? {} : { jog: 1 }), visto: Date.now() }, true); const t = TX.get(id); if (t) { TX.delete(id); if (t.t) gl.deleteTexture(t.t); } soltaAnim(id); suja(); andaCarga(); visorIm(id); if (hospeda()) { for (const q of RD.q.values()) mandaImagens(q); agendaNuvem(); } }
function andaCarga() { const l = [...RD.partes.values()], T = l.reduce((a, p) => a + p.m.t + p.m.a, 0), q = $('#carga'); if (!visita() || !l.length) { if (q) q.remove(); return; } const d = q || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'carga' })); d.textContent = `Recebendo ${l.length === 1 ? 'uma imagem' : l.length + ' imagens'}${T ? ` · ${(l.reduce((a, p) => a + Math.max(0, p.m.t + p.m.a - (p.tem || 0)), 0) / 1048576).toFixed(1).replace('.', ',')} MB` : ''}`; }
/* imagens que vieram de salas de outras pessoas e não são vistas há um mês saem do aparelho */
function varreRede() { pede('copias', 'readonly', l => l.getAll()).then(l => { for (const c of (l || []).sort((a, b) => b.at - a.at).filter((c, k) => k > 9 || Date.now() - c.at > 30 * 864e5)) esqueceCopia(c.id); }); for (const e of [...E.imagens.values()]) if (!RD.partes.has(e.id) && Date.now() - (e.visto || 0) > 30 * 864e5 && (e.rede || (e.jog && !E.cenas.some(c => [...c.itens.values()].some(i => i.im === e.id || (i.ims || []).includes(e.id)))))) apagaImagem(e.id); }

/* ---------- recados ---------- */
function gente() { const l = [{ id: Hs.eu, con: 'mestre', papel: 'GM', nome: RD.nome, cor: RD.cor, sk: MOU.at.s }]; for (const q of RD.q.values()) if (q.dentro) l.push({ id: q.id, con: q.con, papel: 'PLAYER', nome: q.nome, cor: q.cor, sk: q.sk, ...(q.conta ? { nv: 1 } : {}) }); return l; }
const botaoGente = () => { const n = RD.papel ? RD.gente.length : 0; return btr('gente', 'gente', RD.papel ? 'Pessoas' : 'Jogar online', RD.papel ? 'Quem está na sala' : 'Jogar online', RD.papel ? true : undefined).replace('</button>', n > 1 ? `<b class="selo">${n}</b></button>` : '</button>'); };
function poeGente(l) { if (!Array.isArray(l)) return; if (visita() && l.length > 1) { const P = new Map(RD.pares.filter(p => Date.now() - p.at < 3 * 864e5).map(p => [p.con, p])); for (const p of l) if (p && p.con !== RD.eu && limpaCod(p.con) === p.con) P.set(p.con, { con: p.con, at: Date.now() }); RD.pares = [...P.values()].sort((a, b) => b.at - a.at).slice(0, 8); } RD.gente = l.filter(p => p && p.con).map(p => ({ ...p, nome: nomeBom(p.nome) || 'Jogador', cor: corBoa(p.cor, '#e9c27a') })); l = RD.gente; Hs.cor = (l.find(p => p.con === RD.eu) || {}).cor; Hs.jogadores = l.filter(p => p.con !== RD.eu).map(p => ({ id: p.id, connectionId: p.con, role: p.papel, name: p.nome, color: p.cor, selection: [], syncView: false, metadata: {} })); Hs.emite('party', Hs.jogadores); olhosGente(); desenhaUi(); atualizaGente(); if (soConta()) buscaPonte(); if (E.casa) inicioSe(); }
const contaGente = () => { const l = gente(); poeGente(l); todos({ k: 'gente', l }); };
function noMestre(q, m) {
  if (!q.dentro) return; switch (m.k) {
    case 'op': return void (Array.isArray(m.l) && pedeOps(q, m.l.slice(0, 500))); case 'quero': return void enviaImagens(q, m.l || []); case 'ims': return chegaOferta(q, m.o);
    case 'meta': { const u = limpoMeta(m.u), x = Array.isArray(m.x) ? m.x : []; return m.em === 'sala' ? Hs.poeSala(u, x) : m.c === E.cena.id ? Hs.poeCena(u, x) : undefined; }
    case 'msg': { const o = { k: 'msg', c: String(m.c), d: m.d, de: q.con }; todos(o, q); return Hs.emite('msg:' + o.c, { data: o.d, connectionId: q.con }); }
    case 'sel': case 'olho': m.de = q.con; todosOlho(m, q); return chegaOlho(m); case 'olhos': return repete(q, m.l, x => noMestre(q, x)); case 'eu': q.nome = nomeBom(m.nome) || q.nome; q.cor = corBoa(m.cor, q.cor); return contaGente();
    case 'lance': m.de = q.con; if (!m.so) todos({ k: 'lance', id: m.id, G: m.G, p: m.p, de: q.con }, q); return chegaLance(m);
    case 'rol': m.de = q.con; if (!m.so) todos({ k: 'rol', r: m.r, de: q.con }, q); return chegaRol(m); case 'tchau': return q.fecha('saiu');
    /* quem está na linha pela conta (ponte.js): o mouse dele vem pela linha de outro jogador */
    case 'pon': return levaPon(q, m); case 'ponte': if (q.conta) q.ponte = limpaCod(m.con); return; case 'via': { const p = RD.q.get(m.de); if (p && p.conta && p.ponte === q.con && olhoDe(m.m)) noMestre(p, m.m); return; }
  }
}
function noJogador(q, m) {
  switch (m.k) {
    case 'ola': return entrou(m); case 'cena': return chegaCena(m); case 'op': return chegaOps(m.l); case 'eco': return chegaEco(m.l); case 'cab': return chegaCab(m.o); case 'ims': anotaImagens(m.o); return faltam(); case 'quero': return void enviaImagens(q, Array.isArray(m.l) ? m.l : []);
    case 'sala': { const s = { ...Hs.sala, ...m.u }; for (const k of m.x) delete s[k]; Hs.sala = s; return Hs.emite('sala', s); } case 'regras': Object.assign(E.sala, regrasDe(m.s)); mudou(); return docaUi();
    case 'msg': return Hs.emite('msg:' + m.c, { data: m.d, connectionId: m.de }); case 'gente': return poeGente(m.l); case 'sel': case 'olho': return chegaOlho(m); case 'olhos': return repete(q, m.l, chegaOlho); case 'rol': return chegaRol(m); case 'lance': return chegaLance(m); case 'mostra': return chegaMostra(m);
    case 'pon': return void chegaPon(m).catch(e => console.warn('ponte', e)); case 'via': return olhoDe(m.m) ? sopra(PT.A.get(m.para), JSON.stringify({ k: 'v', m: m.m })) : undefined; case 'imb': return chegaPrivada(m);
    case 'vem': return chegaVem(m); case 'fim': RD.fim = m.t || 'O mestre fechou a sala.'; return q.fecha('fim');
  }
}
const nomeBom = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 24), nomePes = con => (RD.gente.find(p => p.con === con) || {}).nome || 'Alguém', regrasDe = s => ({ sistema: s.sistema, diag: s.diag, dados: s.dados, por: s.por });

/* ---------- mestre: abrir a sala ---------- */
async function abreRede(calado) {
  const s = E.sala; if (!s || RD.papel) return; if (!window.SINAL && !temConta()) return void (calado || contaJan()); RD.estado = 'abrindo'; atualizaGente();
  try {
    const S = await acheSinal(); let c = s.rede || novoCod(); if (!await S.registra(c)) { c = novoCod(); await S.registra(c); } if (E.sala !== s) return; s.rede = c; s.aberta = true; gravaSala(s);
    Object.assign(RD, { papel: 'mestre', cod: c, eu: 'mestre', nome: meuNome() || 'Mestre', cor: corBoa(guardado('mapa:cor', ''), CORES_G[0]), cab: cabDe(E.cena), estado: 'aberta', fim: '', abriu: Date.now() }); Hs.conexao = 'mestre';
    RD.off = S.ouve(c, (d, vivo) => chegaPedido(d, vivo).catch(e => console.warn('pedido', e)), () => { RD.estado = 'sem'; atualizaGente(); }); contaMesa(); contaGente(); agendaNuvem(true); setTimeout(varreNuvem, 8000); if (!calado) avisa('Sala aberta. Mande o código aos jogadores');
  } catch (e) { RD.estado = ''; RD.sinal = null; if (!calado) avisa(e.code === 'permission-denied' ? 'A conta recusou abrir a sala' : navigator.onLine === false ? 'Sem internet' : e.message || 'Não consegui abrir a sala'); console.warn('sala', e); }
  atualizaGente(); desenhaUi();
}
/* diz ao aplicativo da ficha que a sala desta mesa está aberta: ele manda o código aos jogadores da mesa (src/mesa.js) */
function contaMesa() { const s = E.sala, m = guardado('mapa:abertas', {}); if (!s || !s.mesa) return; if (hospeda()) m[s.mesa] = RD.cod; else if (s.aberta && s.rede) m[s.mesa] = s.rede; else delete m[s.mesa]; guardar('mapa:abertas', m); }
/* vivo = chegou com a sala já aberta: vale mesmo se o relógio do aparelho dele estiver errado. O que estava na caixa só vale se for de agora */
async function chegaPedido(d, vivo) {
  if (d.t === 'muda') return chegaCarta(d); if (d.t === 'lin') return chegaLin(d, vivo);
  if (!hospeda() || d.t !== 'mapa' || !(d.of || d.ct) || !(vivo || Math.abs(Date.now() - (d.quando || 0)) < 75000)) return; const S = await acheSinal(), de = String(d.de || ''), s = E.sala; if (limpaCod(de) !== de || !de || (RD.ped.get(de) || 0) > d.quando) return; RD.ped.set(de, d.quando); const p = { de, n: d.n, of: d.of, ct: d.of ? '' : String(d.ct).slice(0, 60), nome: nomeBom(d.nome) || 'Jogador', id: String(d.id || de).slice(0, 40), cor: d.cor, sk: String(d.sk || '').slice(0, 12), soc: String(d.soc || '') };
  const u = await uidDe(S, de).catch(() => ''); if (!hospeda() || E.sala !== s) return; if ((s.barra || []).length && (await uidsDe(S, s.barra)).includes(u)) { RD.pedidos = RD.pedidos.filter(x => x.de !== de).concat(p); return pedidosUi(); }
  if (livreDe(s) || (u && NV.g.includes(u)) || (s.deixa || []).includes(de)) return aceita(p); if (s.mesa && p.soc && ((SL.mesas || {}).m || []).some(m => m.id === s.mesa && (m.jog || []).includes(p.soc))) { const [a, b] = await Promise.all([S.dono(p.soc), S.dono(de)]); if (a && b && a.uid === b.uid) return aceita(p); }
  RD.pedidos = RD.pedidos.filter(x => x.de !== de).concat(p); pedidosUi();
}
async function aceita(p) {
  const s = E.sala; if (!hospeda() || !s) return; RD.pedidos = RD.pedidos.filter(x => x.de !== p.de); pedidosUi(); if (!(s.deixa || []).includes(p.de)) { s.deixa = [...(s.deixa || []), p.de].slice(-60); gravaSala(s); } if ((s.barra || []).length) { const S = await acheSinal(), u = await uidDe(S, p.de).catch(() => ''), l = []; for (const c of s.barra) if (c !== p.de && (!u || await uidDe(S, c).catch(() => '') !== u)) l.push(c); s.barra = l; gravaSala(s); } agendaNuvem(); const velho = RD.q.get(p.de); if (velho) velho.fecha('troca');
  const q = p.ct ? linhaConta(noMestre, saiuGente, async x => (await acheSinal()).manda(p.de, x)) : linha(noMestre, saiuGente); if (p.ct) q.r = pontePor(q); Object.assign(q, { con: p.de, id: p.id, nome: p.nome, sk: p.sk, cor: corDaPes(p.cor) }); RD.q.set(p.de, q); const morre = setTimeout(() => { if (!q.viva) q.fecha('rede'); }, 40000);
  if (p.ct) { await (await acheSinal()).manda(p.de, { t: 'mapa', n: String(p.n || ''), ct: q.ch }); q.abre(p.ct); } else {
  await q.pc.setRemoteDescription({ type: 'offer', sdp: p.of }); await q.pc.setLocalDescription(await q.pc.createAnswer()); await enderecos(q.pc); await (await acheSinal()).manda(p.de, { t: 'mapa', n: String(p.n || ''), re: q.pc.localDescription.sdp }); }
  await q.pronta; clearTimeout(morre); if (!hospeda() || RD.q.get(p.de) !== q) return q.fecha();
  q.dentro = true; q.tem = new Set(); fala(q, { k: 'ola', con: q.con, cor: q.cor, sala: { nome: s.nome, id: Hs.salaId, ...regrasDe(s) }, meta: Hs.sala }); const c = cenaPara(); if (q.conta) c.ims = comNuvem(c.ims); for (const id in c.ims) if (!q.conta || c.ims[id].nv) q.tem.add(id + '|' + c.ims[id].t); fala(q, c); RD.mostra && mostraPara(RD.mostra, q) ? contaMostra(q, RD.mostra) : fala(q, { k: 'mostra', id: 0 }); contaGente(); contaSel(true); for (const [de, v] of VZ) if (v.sel.length && de !== q.con) fala(q, { k: 'sel', l: v.sel, de }); avisa(`${q.nome} entrou`);
}
const corDaPes = c => { const u = new Set([RD.cor, ...[...RD.q.values()].map(q => q.cor)]); return corBoa(c, '') && !u.has(c) ? c : CORES_G.find(x => !u.has(x)) || CORES_G[RD.q.size % CORES_G.length]; };
function saiuGente(q, m) { if (RD.q.get(q.con) !== q) return; RD.q.delete(q.con); if (hospeda()) { if (!q.dentro && m === 'rede') avisa(`Os aparelhos não conseguiram se ligar: ${q.nome}`); if (q.dentro && m !== 'troca') avisa(`${q.nome} ${m === 'tirado' ? 'foi retirado' : 'saiu'}`); contaGente(); } }
const tiraGente = con => { const q = RD.q.get(con); if (!q) return; E.sala.deixa = (E.sala.deixa || []).filter(d => d !== con); E.sala.barra = [...(E.sala.barra || []).filter(d => d !== con), con].slice(-60); gravaSala(E.sala); agendaNuvem(); fala(q, { k: 'fim', t: 'O mestre retirou você da sala.' }); setTimeout(() => q.fecha('tirado'), 250); };

/* ---------- jogador: entrar ---------- */
async function entraRede(cod, nome) {
  cod = limpaCod(cod); if (!cod) return avisa('Esse código não é de uma sala'); if (!window.SINAL && !temConta()) { RD.quer = cod; contaJan(); return avisa('Entre na conta do aplicativo para jogar online'); } if (SL.l.some(s => s.rede === cod)) return entraSala(SL.l.find(s => s.rede === cod));
  if (!meuNome()) return pedeEu(() => entraRede(cod, nome)); if (E.sala) saiSala(true); fechaJanela(); Object.assign(RD, { cod, tent: 0, falhou: 0, ctMudo: false, quedas: 0, fim: '', alvo: nome || '', copia: null }); const vez = ++RD.vez, c = await pede('copias', 'readonly', l => l.get(cod)); if (vez !== RD.vez) return; RD.copia = c && c.c && Array.isArray(c.c.itens) ? c : null; tenta();
}
/* ---------- cartas: a mesa sem o mestre ---------- */
const solitario = () => visita() && !(mestreQ() && mestreQ().viva); let recadoT = 0;
/* dados da cena e da sala (iniciativa, regras) mudados por um jogador */
function contaMeta(o) { if (!solitario()) return fala(mestreQ(), o); o.i = novoId(); CO.me.add(o.i); aosColegas(o); RD.metas.push(o); if (RD.metas.length > 60) RD.metas.shift(); agendaCarta(); }
function agendaCarta() { if (recadoT || !solitario()) return; recadoT = setTimeout(() => { recadoT = 0; mandaCarta().catch(e => { console.warn('carta', e); RD.carta = null; }); }, 1500); }
async function mandaCarta() {
  if (RD.carta || !solitario() || !(RD.solto.size + RD.metas.length)) return; const eu = RD.carta = {}, cod = RD.cod, c = E.cena.id, foi = [], L = [], me = RD.metas.slice(), vale = () => { if (RD.carta === eu && RD.cod === cod && E.cena.id === c) return true; if (RD.carta === eu) { RD.carta = null; agendaCarta(); } return false; };   /* a cena trocou no meio: as próximas cartas não podem ficar presas nesta */
  for (const [id, a] of RD.solto) { const v = itens().get(id) || null; foi.push([id, v]); if (!a) { if (v) L.push(['p', id, v]); } else if (!v) L.push(['x', id]); else { const o = difere(a, v); if (!nada(o)) L.push(['m', id, o, comoEra(a, o)]); } }
  await sobeMinhas(L, vale); if (!vale()) return; const G = [[]]; let n = 0; for (const o of L) { const t = JSON.stringify(o).length; if (t > 6e5) continue; if (n + t > 6e5) { G.push([]); n = 0; } G[G.length - 1].push(o); n += t; }
  const S = await acheSinal(), nv = NV; for (const [k, l] of G.entries()) { const x = { t: 'muda', n: novoId(), de: RD.eu, id: Hs.eu, sala: cod, c, l: JSON.stringify(l), me: k ? '[]' : JSON.stringify(me) }; nv.vistas.add(x.n); let foiNv = false; if (nv.h && nv.N) try { await nv.N.carta(x.n, x); foiNv = true; } catch (e) { if (!negou(e)) throw e; } if (!foiNv) { await S.manda(cod, x); for (const p of RD.pares) S.manda(p.con, x).catch(() => { }); } if (!vale()) return; }
  for (const [id, v] of foi) { const n = itens().get(id) || null; if (n === v) RD.solto.delete(id); else RD.solto.set(id, v); } RD.metas = RD.metas.filter(m => !me.includes(m)); RD.carta = null; guardaCopia(true); if (RD.solto.size + RD.metas.length) agendaCarta();
}
/* chegam todas de uma vez e fora de ordem: juntas, na ordem em que foram escritas */
function chegaCarta(d) { if (d.t === 'oi') return chegaOi(d); if (d.t === 'im') return void chegaImCarta(d).catch(e => console.warn('nuvem', e)); RD.cartas.push(d); if (RD.cartas.length > 400) RD.cartas.shift(); if (!RD.lendo) { RD.lendo = true; setTimeout(leCartas, 0); } }
function leCartas() {
  RD.lendo = false; const M = hospeda(), s = E.sala; if (!M && !(visita() && RD.temCena)) return; const L = RD.cartas.splice(0).sort((a, b) => (a.quando || 0) - (b.quando || 0)); let mudei = false, antes = false;
  for (const d of L) try {
    const de = String(d.de || ''); if (d.n && NV.vistas.has(d.n)) continue; if (M && d.nv) NV.lidas.add(d.n); if (M ? !(d.nv ? !(NV.b || []).includes(d.uid) && (livreDe(s) || NV.g.includes(d.uid)) : (s.deixa || []).includes(de)) : d.nv ? !NV.tudo && d.quando < RD.ate : d.sala !== RD.cod || d.quando < RD.ate || !RD.pares.some(p => p.con === de)) continue; if (d.n) NV.vistas.add(d.n); if (d.quando < RD.abriu) antes = true; const q = { id: String(d.id || de).slice(0, 40), con: de, r: {}, c: {} }, C = d.c === E.cena.id ? E.cena : M ? cenasDaSala(s).find(c => c.id === d.c) : null; if (!C) continue;
    const P = confereOps(q, JSON.parse(d.l).slice(0, 500), C.itens); if (C === E.cena) { if (P.length) { desliza(P); poeRede(P, q); } } else for (const [id, v] of P) v ? C.itens.set(id, v) : C.itens.delete(id);
    for (const m of JSON.parse(d.me || '[]').slice(0, 60)) { if (m.i && CO.me.has(m.i)) continue; if (m.i) CO.me.add(m.i); const u = limpoMeta(m.u), x = Array.isArray(m.x) ? m.x : []; RD.de = q; try { if (m.em === 'sala') Hs.poeSala(u, x); else if (C === E.cena) Hs.poeCena(u, x); else { C.meta = { ...C.meta, ...u }; for (const k of x) delete C.meta[k]; } } finally { RD.de = null; } }
    if (C !== E.cena) pede('cenas', 'readwrite', l => l.put(embala(C))); mudei = mudei || P.length > 0;
  } catch (e) { console.warn('carta', e); }
  if (M && L.length) agendaNuvem(); if (M && mudei) { mexeu(s); gravaJa(); for (const q of RD.q.values()) mandaImagens(q); if (antes) avisa('Chegou o que os jogadores mudaram enquanto você estava fora'); }
}
/* cópia da sala, para quem já entrou uma vez: com o mapa do mestre fechado, a mesa abre do jeito que estava e as mudanças esperam por ele */
let copiaT = 0; const esqueceCopia = cod => pede('copias', 'readwrite', l => l.delete(cod));
function guardaCopia(ja) { if (!visita() || !RD.temCena || RD.fim) return; if (!ja) { const so = solitario(); if (so) clearTimeout(copiaT); if (so || !copiaT) copiaT = setTimeout(() => guardaCopia(true), so ? 400 : 3000); return; } clearTimeout(copiaT); copiaT = 0; const c = { id: RD.cod, at: Date.now(), nome: E.sala.nome, sid: Hs.salaId, eu: RD.eu, cor: RD.cor, regras: regrasDe(E.sala), meta: Hs.sala, c: { ...cabDe(E.cena), itens: [...itens().values()] }, solto: [...RD.solto], metas: RD.metas, pares: RD.pares, nv: !!NV.h || !!RD.nvCopia, ate: solitario() ? RD.ate : Date.now() }; pede('copias', 'readwrite', l => l.put(c)); }
function entraCopia() {
  const c = RD.copia, off = RD.off, tent = RD.tent; if (!c || visita()) return; RD.off = null; entrou({ con: c.eu, cor: c.cor, meta: c.meta, sala: { nome: c.nome, id: c.sid, ...c.regras } }); RD.off = off; RD.tent = tent; RD.solto = new Map(c.solto || []); RD.metas = c.metas || []; RD.pares = c.pares || []; RD.ate = c.ate || 0; RD.nvCopia = !!c.nv; chegaCena({ c: c.c, copia: 1 }); euSo(); foraUi(true); leCartas(); agendaCarta();
}
/* o mestre está fora: uma linha embaixo da barra do alto, que se fecha e não tampa nada */
function foraUi(ja) { if (!visita() || RD.semAviso || $('#fora')) return; if (NV.h) { if (RD.semLinha && !RD.disseLinha) { RD.disseLinha = 1; avisa('Ligado pela internet: tudo chega, só um pouco depois'); } return; } if (!ja) { if (!RD.foraT) RD.foraT = setTimeout(() => { RD.foraT = 0; if (!mestreQ() || !mestreQ().viva) foraUi(true); }, 3500); return; } const d = document.createElement('div'); d.id = 'fora'; d.setAttribute('role', 'status'); d.innerHTML = `<span><b>O mestre está fora do mapa.</b> Continue jogando: o que você mudar chega a ele quando voltar.</span><button type="button" class="ico" title="Fechar" aria-label="Fechar o aviso">${ic('fecha')}</button>`; $('button', d).onclick = () => { RD.semAviso = 1; d.remove(); }; document.body.append(d); }
const foraSai = () => { clearTimeout(RD.foraT); RD.foraT = 0; RD.semAviso = 0; $('#fora')?.remove(); };
async function tenta() {
  const vez = ++RD.vez, cod = RD.cod; RD.tent++; esperaRede(RD.tent > 1 ? 'Chamando de novo…' : 'Entrando…');
  try {
    const S = await acheSinal(), k = 'mapa:cod:' + S.uid(); let eu = guardado(k, ''); if (!eu || !await S.registra(eu)) { eu = novoCod(); await S.registra(eu); guardar(k, eu); } const d = await S.dono(cod); if (vez !== RD.vez) return; if (!d) return esperaRede('Não achei essa sala. Confira o código.', true); RD.meu = eu; espiaNuvem(S, cod);
    const ct = RD.falhou > 0 && !RD.ctMudo, q = ct ? linhaConta(noJogador, caiuMestre, x => S.manda(cod, { ...x, de: eu })) : linha(noJogador, caiuMestre); if (ct) q.r = ponteMinha(); q.con = 'mestre'; q.vez = vez; q.em = Date.now(); q.n = novoId(); if (RD.off) RD.off(); RD.off = S.ouve(eu, (d, vivo) => { if (d.t === 'muda') return chegaCarta(d); if (d.t === 'par') return void chegaPar(d, vivo).catch(e => console.warn('par', e)); if (d.t === 'lin') return chegaLin(d); if (vez !== RD.vez || d.t !== 'mapa' || !(vivo || d.n === q.n || Math.abs(Date.now() - (d.quando || 0)) < 75000)) return; if (d.nao) { if (visita()) { RD.fim = 'O mestre não liberou a entrada.'; return q.fecha(); } esqueceCopia(cod); RD.copia = null; RD.vez++; q.fecha(); return esperaRede('O mestre não liberou a entrada.', true); } if (d.ct && q.conta && !q.re && d.n === q.n) { q.re = 1; return q.abre(d.ct); } if (d.re && !q.conta && !q.re && (!d.n || d.n === q.n)) { q.re = 1; esperaRede('Ligando os aparelhos…'); setTimeout(() => { if (!q.viva) q.fecha('rede'); }, 15000); q.pc.setRemoteDescription({ type: 'answer', sdp: d.re }).catch(() => q.fecha('rede')); } }, () => esperaRede('A conta não respondeu.', true));
    if (!ct) { await q.pc.setLocalDescription(await q.pc.createOffer()); await enderecos(q.pc); } if (vez !== RD.vez) return q.fecha(); RD.q.set('mestre', q); RD.meu = eu; await S.manda(cod, { t: 'mapa', n: q.n, de: eu, id: Hs.eu, nome: meuNome(), cor: corBoa(guardado('mapa:cor', ''), ''), sk: temMouse() ? MOU.at.s : '', soc: (SL.mesas || {}).cod || '', ...(ct ? { ct: q.ch } : { of: q.pc.localDescription.sdp }) });
    esperaRede('Esperando a resposta do mestre…'); setTimeout(() => { if (vez === RD.vez && !q.re) entraSem(); }, 5000); setTimeout(() => { if (vez === RD.vez && !q.viva) { q.semEco = 1; q.fecha(q.re ? 'rede' : 'mudo'); } }, 60000);
  } catch (e) { console.warn('entrar', e); RD.sinal = null; if (vez !== RD.vez) return; if (visita() || RD.copia) { entraCopia(); foraUi(); return denovo(20000); } esperaRede(navigator.onLine === false ? 'Sem internet.' : e.message || 'Não consegui entrar.', true); }
}
function entrou(m) {
  const S = m.sala || {}; const mq = mestreQ(); if (mq) { mq.dentro = true; mq.em = Date.now(); calaNuvem(); fechaCo(); if (!mq.conta) { RD.semLinha = false; RD.falhou = 0; fechaPontes(); } } if (RD.off && !(mq && mq.conta)) { RD.off(); RD.off = null; } const volta = visita(); Object.assign(RD, { papel: 'jogador', eu: m.con, nome: meuNome(), cor: m.cor, tent: 0, estado: 'dentro' }); Hs.conexao = m.con; $('#entra')?.remove(); foraSai(); RD.pend.clear(); if (!volta) { RD.solto.clear(); RD.metas = []; RD.pares = []; RD.ate = 0; RD.temCena = false; }
  const V0 = guardado('mapa:visitas', []).filter(v => v.cod !== RD.cod); guardar('mapa:visitas', [{ cod: RD.cod, nome: String(S.nome || 'Sala').slice(0, 60), at: Date.now() }, ...V0].slice(0, 12)); Hs.sala = m.meta || {}; if (volta) { Object.assign(E.sala, regrasDe(S)); return Hs.emite('sala', Hs.sala); }
  E.sala = { id: 'rede-' + RD.cod, nome: S.nome || 'Sala', online: true, ...regrasDe(S) }; E.papel = 'jogador'; Ferr.nome = 'mover'; Hs.salaId = String(S.id || 'rede'); endereco('#entra=' + RD.cod, true); $('#inicio').hidden = true; desligaViva(); fechaJanela(); U.doca = false; mede(); docaUi(); desenhaUi(); ligaExtensao();
}
/* a linha com o mestre caiu: a mesa continua na tela e o aparelho chama de novo sozinho */
async function caiuMestre(q, m) {
  if (RD.q.get('mestre') === q) RD.q.delete('mestre'); if (q.vez !== RD.vez) return; if (q.dentro) olhosLimpa(); if (RD.fim) { const t = RD.fim; return acabaSala(t); }
  if (!visita()) await entraSem(); if (q.vez !== RD.vez) return; if (!visita() && NV.neg) return esperaRede(FECHADA, true); if (visita()) {
    /* não conseguiu a linha direta, ou ela não para de cair: a próxima é pela conta. Sem resposta, tenta uma de cada vez */
    const era = RD.falhou; if (q.conta) RD.ctMudo = !q.re; else { RD.ctMudo = false; if (q.dentro) { RD.quedas = Date.now() - q.em < 20000 ? RD.quedas + 1 : 0; RD.falhou = RD.quedas > 1 ? 1 : 0; } else if (q.re) RD.falhou++; } RD.semLinha = RD.falhou > 0; if (q.dentro) RD.ate = Date.now(); euSo(); foraUi(); guardaCopia(); agendaCarta(); ouveNuvem(); return denovo(RD.falhou > era || (q.conta && q.dentro) ? 600 : RD.tent > 60 ? 180000 : RD.tent ? 5000 : 600); }
  if (m === 'rede' && !q.conta && q.re) { RD.falhou = 1; RD.ctMudo = false; return void tenta(); }
  if (m === 'rede') return esperaRede('Os dois aparelhos não conseguiram se ligar. Costuma ser a rede: tente o Wi-Fi no lugar dos dados móveis, ou o contrário.', true); if (m === 'mudo' && RD.tent < 3) return void tenta(); esperaRede('O mestre não respondeu e ainda não liberou a sua entrada. Tente de novo quando ele estiver com o mapa aberto.', true);
}
/* chama de novo daqui a pouco; com a tela apagada, espera ela acender */
function denovo(ms) { const v = RD.vez; setTimeout(() => { if (v !== RD.vez) return; if (!document.hidden) return void tenta(); const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); if (v === RD.vez) tenta(); }; document.addEventListener('visibilitychange', f); }, ms); }
const FECHADA = 'A sala está fechada, ou o mestre ainda não liberou a sua entrada. Tente de novo quando ele abrir.';
/* cartão de espera, com o que está acontecendo e a saída sempre à mão */
function esperaRede(t, parou) { if (visita()) return; let d = $('#entra'); if (!d) { d = document.createElement('div'); d.id = 'entra'; d.setAttribute('role', 'status'); document.body.append(d); } d.innerHTML = `<div>${ORN}<h2>${esc(RD.alvo || 'Entrar na sala')}</h2><p>${esc(t)}</p>${parou ? '' : '<i class="roda"></i>'}<div class="pes"><button class="bt" data-en="sai">Cancelar</button>${(RD.copia || NV.h) && !NV.neg ? '<button class="bt" data-en="copia">Entrar sem esperar</button>' : ''}${parou ? '<button class="bt cheio" data-en="de">Tentar de novo</button>' : ''}</div></div>`; $('[data-en=sai]', d).onclick = () => { fechaRede(); inicioSe(); }; const k = $('[data-en=copia]', d); if (k) k.onclick = () => entraSem(); const b = $('[data-en=de]', d); if (b) b.onclick = () => { RD.tent = 0; tenta(); }; }

/* sair (jogador) ou fechar a sala (mestre). fica = o mestre saiu do mapa, e a sala abre sozinha quando ele voltar */
function fechaRede(fica) {
  const era = RD.papel; fechaCo(true); fechaPontes(); if (era === 'jogador') guardaCopia(true); RD.vez++; largaNuvem(era, fica); if (RD.off) RD.off(); for (const q of [...RD.q.values()]) { if (era === 'mestre') { if (!fica) fala(q, { k: 'fim' }); } else fala(q, { k: 'tchau' }); RD.q.delete(q.con); setTimeout(() => q.fecha(), 250); }
  Object.assign(RD, { papel: '', off: null, gente: [], pedidos: [], estado: '', cab: null, eu: '' }); RD.semLinha = false; RD.disseLinha = RD.falhou = RD.quedas = 0; RD.ctMudo = false; RD.ped.clear(); RD.pend.clear(); RD.solto.clear(); RD.copia = null; RD.temCena = false; RD.nvCopia = false; RD.metas = []; RD.pares = []; RD.cartas = []; RD.carta = null; clearTimeout(recadoT); recadoT = 0; clearTimeout(copiaT); copiaT = 0; foraSai(); RD.partes.clear(); Hs.jogadores = []; Hs.conexao = undefined; if (era === 'mestre') { if (!fica && E.sala) { E.sala.aberta = false; gravaSala(E.sala); } contaMesa(); } olhosLimpa(); $('#entra')?.remove(); $('#carga')?.remove(); pedidosUi(); if (U.ext) Hs.emite('party', []);
}
addEventListener('pagehide', () => { guardaCopia(true); for (const q of RD.q.values()) if (visita()) fala(q, { k: 'tchau' }); });

/* ---------- telas ---------- */
function pedidosUi() { let d = $('#pedidos'); if (!RD.pedidos.length) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'pedidos'; document.body.append(d); d.addEventListener('click', e => { const b = e.target.closest('[data-pe]'); if (!b) return; const p = RD.pedidos.find(x => x.de === b.dataset.id); if (!p) return; if (b.dataset.pe === 'sim') return aceita(p).catch(e => { console.warn(e); avisa('Não consegui ligar com ' + p.nome); }); RD.pedidos = RD.pedidos.filter(x => x !== p); pedidosUi(); acheSinal().then(S => S.manda(p.de, { t: 'mapa', nao: 1 })).catch(() => {}); }); }
  d.innerHTML = RD.pedidos.map(p => `<div><b>${esc(p.nome)}</b> quer entrar<span><button type="button" class="bt" data-pe="nao" data-id="${p.de}">Não</button><button type="button" class="bt cheio" data-pe="sim" data-id="${p.de}">Deixar entrar</button></span></div>`).join(''); }
const linkSala = c => (NO_APP ? 'https://almasimpurasofc.github.io/Almas-Impuras-APP/sala/#' : location.origin + location.pathname + '#entra=') + c;   // sala/ pergunta se abre no aplicativo
const textoConvite = () => `Entre no mapa “${E.sala.nome}”\nCódigo: ${codBonito(RD.cod)}\n${linkSala(RD.cod)}`, copiaConvite = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => avisa('Convite copiado'), () => janela(`<h2>Convite</h2><textarea readonly>${esc(t)}</textarea><div class="pes"><button class="bt cheio" data-fecha>Pronto</button></div>`));
/* no celular abre a lista de aplicativos (WhatsApp etc.); no computador copia */
const plugEnvia = () => { try { const c = (EMBUTIDO ? parent : window).Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.Share; } catch (e) { return null; } };
function enviaLink() { const t = textoConvite(), P = plugEnvia(), x = { title: 'Convite para o mapa', text: t }; if (P) return void P.share({ ...x, dialogTitle: 'Enviar o convite' }).catch(e => { if (!/cancel/i.test(e && e.message)) copiaConvite(t); }); if (navigator.share && matchMedia('(pointer:coarse)').matches) return void navigator.share(x).catch(e => { if (e.name !== 'AbortError') copiaConvite(t); }); copiaConvite(t); }
/* convite por dentro do aplicativo: vai para a caixa do amigo, que recebe um aviso e o botão Entrar (src/amigos.js) */
function conviteJan() {
  const m = SL.mesas || {}, L = m.am || [];
  janela(`<h2>Convidar amigos</h2>${m.cod && L.length ? `<p>Quem você chamar recebe um aviso no aplicativo e o convite na aba Amigos.</p><div class="cvs">${L.map(a => `<div><b>${esc(a.n)}</b><button type="button" class="bt" data-cv="${esc(a.c)}">Convidar</button></div>`).join('')}</div>` : `<p>${m.cod ? 'Você ainda não tem amigos no aplicativo. Adicione na aba Amigos, com o código de cada um. Por enquanto, mande o link.' : 'Para chamar por aqui, abra a aba Amigos no aplicativo uma vez, com a sua conta. Por enquanto, mande o link.'}</p>`}<div class="pes"><button class="bt" id="cvl">Enviar link</button><button class="bt cheio" data-fecha>Pronto</button></div>`, j => {
    $('#cvl', j).onclick = enviaLink; const l = $('.cvs', j); if (l) l.onclick = async e => { const b = e.target.closest('[data-cv]'); if (!b || !RD.cod) return; b.disabled = true; b.textContent = 'Enviando…'; try { await (await acheSinal()).manda(b.dataset.cv, { t: 'sala', de: m.cod, nome: String(m.eu || '').trim() || meuNome() || 'Aventureiro', id: novoId(), sala: RD.cod, mn: String(E.sala.nome || 'Sala').slice(0, 60) }); b.textContent = 'Convidado'; b.classList.add('foi'); } catch (x) { console.warn('convite', x); b.disabled = false; b.textContent = 'Tentar de novo'; avisa('O convite não saiu. Confira a internet.'); } };
  });
}
function genteHtml() {
  const eu = RD.eu, M = hospeda(); if (!RD.papel) return RD.estado === 'abrindo' ? '<p class="gp">Abrindo a sala…</p>' : `<p class="gp">A sala está só neste aparelho. Aberta, os jogadores entram com um código e todos veem as mudanças na hora. Você pode voltar à tela inicial ou à ficha: a sala continua aberta. Com o seu aplicativo fechado também: eles entram, jogam, e o que mudarem está lá quando você voltar.</p><button type="button" class="bt cheio largo" data-ge="abre">Abrir para os jogadores</button>`;
  return (M ? `<div class="cod"><small>Código da sala</small><b>${codBonito(RD.cod)}</b><button type="button" class="ico" data-ge="copia" title="Copiar o convite" aria-label="Copiar o convite">${ic('copia')}</button></div><div class="chama"><button type="button" class="bt" data-ge="link">Enviar link</button><button type="button" class="bt cheio" data-ge="amigos">Convidar amigos</button></div>${RD.estado === 'sem' ? '<p class="gp">Sem internet: quem já entrou continua, mas ninguém novo entra.</p>' : ''}` : '')
    + `<div class="pessoas">${RD.gente.map(p => `<div><i style="background:${corBoa(p.cor, '#888')}">${esc((p.nome || '?')[0].toUpperCase())}</i><b>${esc(p.nome)}${p.con === eu ? '<small>você</small>' : p.papel === 'GM' ? '<small>mestre</small>' : p.nv ? '<small>pela internet, com um pequeno atraso</small>' : ''}</b>${M && p.con !== eu ? `<button type="button" class="ico" data-ge="tira" data-id="${esc(p.con)}" title="Tirar da sala" aria-label="Tirar ${esc(p.nome)} da sala">${ic('fecha')}</button>` : p.con === eu ? `<button type="button" class="ico" data-ge="nome" title="Nome e cor" aria-label="Nome e cor">${ic('lapis')}</button>` : ''}</div>`).join('')}</div>`
    + (M && RD.gente.length < 2 ? '<p class="gp">Ninguém entrou ainda.</p>' : '') + (M && NV.estado ? `<p class="gp">${NV.estado === 'sim' ? 'A sala fica sempre no ar: os jogadores entram e jogam mesmo com o seu aplicativo fechado.' : NV.estado === 'sem' ? 'Na primeira vez, cada jogador precisa de você com a sala aberta. Depois, entra mesmo com o seu aplicativo fechado.' : 'Não consegui guardar o mapa na nuvem agora. Tento de novo daqui a pouco.'}</p>` : '') + (M ? `<label>Quem tem o código entra sem esperar<input type="checkbox" data-gx${livreDe(E.sala) ? ' checked' : ''}></label><label><span>Jogadores põem mapas e tokens<small>Cada um só mexe no que pôs, além dos personagens</small></span><input type="checkbox" data-gp${jogPoe() ? ' checked' : ''}></label>` : '') + `<label>Mostrar o que eu faço<input type="checkbox" data-gm${OLHAR.meu ? ' checked' : ''}></label><label>Ver o que os outros fazem<input type="checkbox" data-gv${OLHAR.ver ? ' checked' : ''}></label><label>${M ? 'Mostrar as minhas rolagens' : 'Mostrar as minhas rolagens a todos'}<input type="checkbox" data-gr${OLHAR.rol ? ' checked' : ''}></label><label>Ver os dados dos outros caindo<input type="checkbox" data-gl${OLHAR.dad ? ' checked' : ''}></label>`
    + (M ? '<button type="button" class="op" data-ge="vem"><span><b>Trazer todos para cá</b><small>A tela dos jogadores vai para este lugar do mapa</small></span></button><button type="button" class="op" data-ge="fecha"><span><b>Fechar a sala</b><small>Os jogadores saem e ninguém entra até você abrir de novo. O mapa fica com você</small></span></button>' : `<button type="button" class="op" data-mais="desemp"><span><b>Desempenho</b></span></button>${temMouse() ? '<button type="button" class="op" data-mais="mouse"><span><b>Mouse</b></span></button>' : ''}<button type="button" class="op" data-mais="ajuda"><span><b>Ajuda</b></span></button>`);
}
const gentePop = b => popup(b, genteHtml(), RD.papel ? 'Quem está na sala' : 'Jogar online'), atualizaGente = () => { const p = $('#popup'); if (!p.hidden && p.dataset.ch === 'gente') { $('.pc', p).innerHTML = genteHtml(); $('header b', p).textContent = RD.papel ? 'Quem está na sala' : 'Jogar online'; } };
$('#popup').addEventListener('click', e => { const b = e.target.closest('[data-ge]'); if (!b) return; const a = b.dataset.ge;
  if (a === 'abre') return void abreRede(); if (a === 'copia') return void copiaConvite(textoConvite()); if (a === 'link') return enviaLink();
  if (a === 'tira') { tiraGente(b.dataset.id); return; } fechaPopups(); if (a === 'nome') return pedeEu(); if (a === 'amigos') return conviteJan(); if (a === 'vem') { return olhemAqui(); } if (a === 'fecha') { fechaRede(); desenhaUi(); avisa('Sala fechada para os jogadores'); } });
function pedeEu(depois) {
  let cor = corBoa(guardado('mapa:cor', ''), RD.cor || CORES_G[1]); janela(`<h2>Como você aparece</h2><p>O nome fica junto do seu mouse ou do seu dedo, na cor escolhida.</p><input type="text" class="largo" id="gnome" maxlength="24" placeholder="Seu nome" value="${esc(meuNome())}" autocomplete="off"><div class="cores">${CORES_G.map(c => `<button type="button" data-gc="${c}" class="${c === cor ? 'on' : ''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="gok">Pronto</button></div>`, j => {
    j.querySelector('.cores').onclick = e => { const b = e.target.closest('[data-gc]'); if (b) { cor = b.dataset.gc; $$('[data-gc]', j).forEach(x => x.classList.toggle('on', x === b)); } }; const ok = () => { const n = nomeBom($('#gnome').value); if (!n) return $('#gnome').focus(); guardar('mapa:nome', n); guardar('mapa:cor', cor); fechaJanela(); RD.nome = n; if (hospeda()) { RD.cor = cor; contaGente(); } else if (visita()) { RD.cor = cor; fala(mestreQ(), { k: 'eu', nome: n, cor }); } if (depois) depois(); }; $('#gok').onclick = ok; $('#gnome').onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}
function codJan() { janela('<h2>Entrar com um código</h2><p>O mestre abre a sala no mapa dele e manda o código, ou o link.</p><input type="text" class="largo" id="ecod" placeholder="VXXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="eok">Entrar</button></div>', j => { const ok = () => { const c = limpaCod($('#ecod', j).value); if (!c) { avisa('Confira o código: são 9 letras e números'); return $('#ecod', j).focus(); } entraRede(c); }; $('#eok', j).onclick = ok; $('#ecod', j).onkeydown = e => { if (e.key === 'Enter') ok(); }; }); }
