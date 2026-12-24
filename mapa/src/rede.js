/* Mapa próprio · sala online: os jogadores entram no mapa do mestre. O aparelho do mestre é a mesa: guarda a cena, confere e repassa tudo.
   Convite e pedido de entrada pela conta do aplicativo (sinal, em ferramentas/conta-mapa.js); o mapa vai direto entre os aparelhos (WebRTC), sem servidor.
   Três canais por pessoa: c = mudanças, em ordem; r = presença (olhos.js), pode perder; i = imagens.
   Recados: ola, cena, op (itens), eco (resposta a quem mudou), cab (dados da cena), sala, msg (avisos da extensão), gente, quero (imagens), olho/sel (presença), rol (dados), vem, fim.
   Toda mudança de item sai de aplica() (nucleo.js) como diferença, nunca como objeto inteiro: assim ninguém apaga o que o outro acabou de mudar.
   RD.papel: '' (só neste aparelho) · 'mestre' (sala aberta) · 'jogador' (na sala de outra pessoa; nada da cena é guardado aqui). */
const RD = { papel: '', cod: '', eu: '', q: new Map(), gente: [], pend: new Map(), partes: new Map(), pedidos: [], cab: null, de: null, off: null, sinal: null, estado: '', nome: '', tent: 0, vez: 0 };
const hospeda = () => RD.papel === 'mestre', visita = () => RD.papel === 'jogador', limpaCod = t => { const m = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/V[A-Z0-9]{8}$/); return m ? m[0] : ''; };
const novoCod = () => 'V' + [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join(''), codBonito = c => c.slice(0, 5) + '-' + c.slice(5);
const CORES_G = ['#e9c27a', '#6fb7ff', '#ff7f8a', '#8ee08a', '#c79bff', '#ffa65c', '#5fe0d0', '#ff8fd0'], corBoa = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const meuNome = () => { const m = guardado('mapa:nome', ''); return m || (SL.mesas || {}).eu || ''; };
const acheSinal = async () => RD.sinal || (RD.sinal = window.SINAL || await (await modConta()).sinal());

/* ---------- linha com uma pessoa ---------- */
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
function linha(tem, caiu) {
  const pc = new RTCPeerConnection(ICE), q = { pc, viva: false, fila: [], c: pc.createDataChannel('c', { negotiated: true, id: 0 }), r: pc.createDataChannel('r', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), i: pc.createDataChannel('i', { negotiated: true, id: 2 }) };
  q.i.binaryType = 'arraybuffer'; q.i.bufferedAmountLowThreshold = 131072; const junta = new Map(); let morta = false, t = 0;
  const le = s => { let o; try { o = JSON.parse(s); } catch (e) { return; } if (o.k !== '#') return tem(q, o); const p = junta.get(o.id) || { n: 0, l: [] }; p.l[o.i] = o.s; junta.set(o.id, p); if (++p.n === o.n) { junta.delete(o.id); le(p.l.join('')); } };
  q.c.onmessage = q.r.onmessage = e => { try { le(e.data); } catch (x) { console.error('sala', x); } }; q.i.onmessage = e => { try { chegaImagem(q, e.data); } catch (x) { console.error('imagem', x); } };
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
  if (visita()) { if (RD.de) return; const l = opsDe(L, true); if (!l.length) return; for (const o of l) RD.pend.set(o[1], (RD.pend.get(o[1]) || 0) + 1); return fala(mestreQ(), { k: 'op', l }); }
  const l = opsDe(L); if (l.length) todos({ k: 'op', l }, RD.de); if (!RD.de) for (const q of RD.q.values()) mandaImagens(q);
}
const mestreQ = () => RD.q.get('mestre');
function poeRede(pares, de) { RD.de = de; try { aplica(pares); } finally { RD.de = null; } }
/* mudanças que chegam do mestre. O que este aparelho acabou de mudar espera a resposta dele (eco), que traz o estado que vale para todos */
function chegaOps(l) {
  const P = []; for (const [t, id, o] of l) { if (RD.pend.get(id)) continue; const v = itens().get(id); if (t === 'x') { if (v) P.push([id, null]); } else if (t === 'p') P.push([id, itemBom(o, id)]); else if (v) P.push([id, itemBom(juntaDif(v, o), id)]); }
  desliza(P); poeRede(P.filter(p => p[1] !== undefined), mestreQ()); faltam();
}
function chegaEco(l) { const P = []; for (const [id, v] of l) { const n = (RD.pend.get(id) || 1) - 1; n > 0 ? RD.pend.set(id, n) : RD.pend.delete(id); if (n > 0) continue; const a = itens().get(id) || null; if (v ? !a || !Hs.igual(JSON.parse(JSON.stringify(a)), v) : a) P.push([id, v ? itemBom(v, id) : null]); } if (P.length) poeRede(P.filter(p => p[1] !== undefined), mestreQ()); }
/* item vindo de fora: só entra se tiver a forma que o desenho espera */
/* nada do que chega pela rede pode virar código na página: fora os textos, que as telas já escapam (e os dados da extensão, que escapa os dela),
   nenhuma palavra leva < > " ` */
const TEXTOS = { nome: 1, etq: 1, txt: 1, desc: 1, k: 1, pts: 1 };
function limpo(o) { if (typeof o === 'string') return /[<>"`]/.test(o) ? o.replace(/[<>"`]/g, '') : o; if (!o || typeof o !== 'object') return o; let n = null; for (const k in o) { const v = limpo(o[k]); if (v !== o[k]) { n = n || (Array.isArray(o) ? o.slice() : { ...o }); n[k] = v; } } return n || o; }
const limpoMeta = m => { if (!m || typeof m !== 'object' || Array.isArray(m)) return {}; let n = null; for (const k in m) if (k.startsWith('mapa/')) { const v = limpo(m[k]); if (v !== m[k]) { n = n || { ...m }; n[k] = v; } } return n || m; };
const limpoTopo = o => { let n = null; for (const k in o) if (!TEXTOS[k]) { const v = k === 'meta' ? o.meta === undefined ? undefined : limpoMeta(o.meta) : limpo(o[k]); if (v !== o[k]) { n = n || { ...o }; n[k] = v; } } return n || o; };
const numero = v => typeof v === 'number' && isFinite(v);
function itemBom(v, id) { if (!v || typeof v !== 'object' || v.id !== id || !NIVEL.hasOwnProperty(v.camada) || !['img', 'des', 'nev', 'txt', 'par', 'luz', 'kit'].includes(v.t) || !['x', 'y', 'r', 's', 'z'].every(k => v[k] === undefined || numero(v[k]))) return undefined; if (['des', 'nev', 'par'].includes(v.t) && !(Array.isArray(v.pts) && v.pts.length && v.pts.every(p => numero(p[0]) && numero(p[1])))) return undefined; if (v.t === 'kit' && !(v.k && v.k.type)) return undefined; return { r: 0, s: 1, z: 0, x: 0, y: 0, vis: true, ...limpoTopo(v) }; }
/* o que um jogador pode mudar: andar e girar tokens, a ficha e os efeitos deles, abrir porta sem tranca, e criar ou apagar o que é seu */
const GENTE_C = ['personagem', 'montaria', 'acessorio'], LIVRES = ['x', 'y', 'r', 'z', 'preso', 'lm', 'lmq', 'im', 'w', 'h', 'ims'];
function podeJog(q, [t, id, o], v) {
  if (t === 'p') return !v && ['kit', 'des', 'txt'].includes(o && o.t) && !['mapa', 'nevoa', 'parede', 'teto'].includes(o.camada); if (!v || !daVer(v)) return false; if (t === 'x') return v.quem === q.id && v.t !== 'img';
  if (v.t === 'par') return v.tipo === 'porta' && !v.tranca && Object.keys(o.d).every(k => k === 'aberta' || (k === 'tranca' && !o.d[k])) && !o.x.length && !o.m;
  if (daParede(v) || v.t === 'nev' || v.camada === 'mapa' || v.camada === 'teto') return false; if (v.quem === q.id && v.t !== 'img') return true; if (!GENTE_C.includes(v.camada)) return false; const anda = ['x', 'y', 'r'].some(k => k in o.d); return !(anda && v.trav) && Object.keys(o.d).every(k => LIVRES.includes(k)) && o.x.every(k => k === 'preso');
}
function pedeOps(q, l) {
  const P = [], agora = new Map(); for (const o of l) { const id = o[1], v = agora.has(id) ? agora.get(id) : itens().get(id) || null; if (!podeJog(q, o, v)) continue; const n = o[0] === 'x' ? null : itemBom(o[0] === 'p' ? { ...o[2], quem: q.id } : juntaDif(v, o[2]), id); if (n !== undefined) { agora.set(id, n); P.push([id, n]); } }
  desliza(P); if (P.length) poeRede(P, q); fala(q, { k: 'eco', l: l.map(([, id]) => { const v = itens().get(id); return [id, daVer(v) ? v : null]; }) }); for (const o of RD.q.values()) mandaImagens(o);
}

/* ---------- dados da cena e da sala ---------- */
const FORA_CAB = { itens: 1, cam: 1, mini: 1, sala: 1, cenas: 1 }, cabDe = c => { const o = {}; for (const k in c) if (!FORA_CAB[k]) o[k] = c[k]; return o; };
function redeCab() { if (!hospeda() || !RD.q.size) return; const c = cabDe(E.cena); if (RD.cab && RD.cab.id === c.id) { const o = difere(RD.cab, c); if (!nada(o)) todos({ k: 'cab', o }); } RD.cab = c; }
function chegaCab(o) { o = { x: Array.isArray(o.x) ? o.x : [], d: limpoTopo(o.d || {}), m: o.m && { d: limpoMeta(o.m.d), x: Array.isArray(o.m.x) ? o.m.x : [] } }; const a = cabDe(E.cena), n = juntaDif(a, o); for (const k in a) if (!(k in n)) delete E.cena[k]; const antes = naIni(E.cena.meta); Object.assign(E.cena, n); mudou(); if (o.m) { contaIni(antes, naIni(n.meta)); Hs.emite('cena', Hs.cena); const p = $('#popup'); if (!p.hidden && p.dataset.ch === 'ordem') $('.pc', p).innerHTML = ordemHtml(); } }
const cenaPara = () => { const c = { ...cabDe(E.cena), itens: [...itens().values()].filter(daVer) }; return { k: 'cena', c, ims: imsDe(c.itens) }; };
function redeCena() { if (hospeda()) { RD.cab = cabDe(E.cena); for (const q of RD.q.values()) if (q.dentro) { q.tem = new Set(); fala(q, cenaPara()); } } }
function chegaCena(m) {
  const c = limpoTopo(m.c || {}), nova = E.cena.id !== c.id, cam0 = E.cena.cam; RD.pend.clear(); VZ.clear(); anotaImagens(m.ims); const I = new Map(); for (const i of c.itens || []) { const v = itemBom(i, i && i.id); if (v) I.set(v.id, v); } const n = { ...cenaVazia(c.nome || 'Cena'), ...c, itens: I, cam: nova ? { x: 0, y: 0, z: 1 } : cam0 };
  E.cena = n; if (nova) telaTroca(n); E.sel.clear(); E.feito = []; E.refeito = []; E.arrasto = null; ordem = null; limpaAnim(); trocouCena(); if (nova) enquadra(caixaMundo([...I.values()].filter(i => i.camada === 'mapa').concat([...I.values()].filter(i => i.t === 'img').slice(0, 40)))); mudou(); faltam();
}

/* ---------- imagens ---------- */
/* a lista diz o tamanho do arquivo: se o aparelho já tem a mesma, não pede. Mapa grande vai numa cópia mais leve, com as medidas da original */
const LEVES = new Map(), PESO = 2.5e6, LADO = 4096;
const imsDe = L => { const o = {}; for (const i of L) { const l = i.im ? [i.im, ...(i.ims || []).map(x => x.im || x)] : []; for (const id of l) { const e = E.imagens.get(id); if (typeof id === 'string' && e && !o[id] && !i.pxi) o[id] = { n: e.nome, c: e.camada, w: e.w, h: e.h, casas: e.casas, gx: e.gx, t: e.blob ? e.blob.size : 0, a: e.anim ? e.anim.size : 0, mini: e.mini }; } } return o; };
function anotaImagens(o) { for (const id in o || {}) { const m = o[id], e = E.imagens.get(id); if (e && (!e.rede || e.rede === m.t + '/' + m.a) && (e.blob || e.tela)) continue; if (!m || !numero(m.w) || !numero(m.h) || !/^[\w:. À-ÿ-]{1,140}$/.test(id)) continue; m.t = +m.t || 0; m.a = +m.a || 0; RD.partes.set(id, { m, pediu: 0 }); if (!e) registraImagem({ id, nome: String(m.n || 'Imagem').slice(0, 80), camada: NIVEL.hasOwnProperty(m.c) ? m.c : 'personagem', w: m.w, h: m.h, casas: +m.casas || 1, gx: par2(m.gx) ? m.gx.slice(0, 2) : undefined, mini: /^data:image\/[\w+.-]+;base64,[\w+/=]+$/.test(m.mini || '') ? m.mini : '', fora: true, rede: 'falta' }); } }
function mandaImagens(q) { if (!q.dentro) return; const o = imsDe([...itens().values()].filter(daVer)), n = {}; q.tem = q.tem || new Set(); for (const id in o) { const k = id + '|' + o[id].t; if (!q.tem.has(k)) { q.tem.add(k); n[id] = o[id]; } } if (Object.keys(n).length) fala(q, { k: 'ims', o: n }); }
function faltam() { imagensDaCena(); const q = mestreQ(); if (!q) return; const l = []; for (const [id, p] of RD.partes) if (!p.pediu) { p.pediu = 1; l.push(id); } if (l.length) { const n = id => (RD.partes.get(id).m.c === 'mapa' ? 0 : 1); fala(q, { k: 'quero', l: l.sort((a, b) => n(a) - n(b)) }); } andaCarga(); }
async function leve(e) {
  if (e.tela) return new Promise(ok => e.tela.toBlob(ok, 'image/webp', .9)); const b = e.blob; if (!b || b.size < PESO || !/^image\/(png|jpeg|webp|bmp)/.test(b.type)) return b; if (LEVES.has(e.id)) return LEVES.get(e.id);
  try { const k = Math.min(1, LADO / Math.max(e.w, e.h)), f = await createImageBitmap(b, { resizeWidth: Math.round(e.w * k), resizeHeight: Math.round(e.h * k), resizeQuality: 'high' }), c = novaTela(f.width, f.height, x => x.drawImage(f, 0, 0)); f.close(); const n = await new Promise(ok => c.toBlob(ok, 'image/webp', .86)), r = n && n.size < b.size ? n : b; LEVES.set(e.id, r); return r; } catch (x) { return b; }
}
async function enviaImagens(q, l) {
  q.fila.push(...l.slice(0, 400)); if (q.manda) return; q.manda = true; const mole = () => new Promise(ok => { if (q.i.bufferedAmount < 262144) return ok(); q.i.addEventListener('bufferedamountlow', ok, { once: true }); setTimeout(ok, 4000); });
  try { while (q.fila.length && q.viva) { const id = q.fila.shift(), e = E.imagens.get(id); if (!e || ![...itens().values()].some(i => daVer(i) && (i.im === id || (i.ims || []).some(x => (x.im || x) === id)))) continue; for (const a of [0, 1]) { const b = a ? e.anim : await leve(e); if (!b) continue; const d = new Uint8Array(await b.arrayBuffer()); if (!q.viva) return; q.i.send(JSON.stringify({ id, a, n: d.length, tipo: b.type, fim: a || !e.anim ? 1 : 0 })); for (let p = 0; p < d.length && q.viva; p += 32768) { await mole(); if (q.i.readyState === 'open') q.i.send(d.subarray(p, p + 32768)); } } } } catch (e) { console.warn('imagem', e); } finally { q.manda = false; }
}
function chegaImagem(q, d) {
  if (typeof d === 'string') { const o = JSON.parse(d); if (!visita() || !RD.partes.has(o.id) || !(o.n > 0 && o.n < 2e8)) { q.rec = { pula: o.n, tem: 0 }; return; } q.rec = { ...o, tem: 0, l: [] }; return; }
  const r = q.rec; if (!r) return; r.tem += d.byteLength; if (r.pula !== undefined) { if (r.tem >= r.pula) q.rec = null; return; } r.l.push(d); const p = RD.partes.get(r.id); if (p) p.tem = (p.tem || 0) + d.byteLength; andaCarga(); if (r.tem < r.n) return; q.rec = null; if (!p) return;
  const tipo = /^(image\/(png|jpeg|webp|gif|bmp|avif)|video\/(webm|mp4))$/.test(r.tipo) ? r.tipo : 'image/webp', b = new Blob(r.l, { type: tipo }), e = E.imagens.get(r.id); if (r.a) p.anim = b; else p.blob = b; if (!r.fim) return;
  RD.partes.delete(r.id); const v = p.m.t + '/' + p.m.a, novo = { ...(e || {}), id: r.id, nome: e ? e.nome : 'Imagem', w: p.m.w, h: p.m.h, blob: p.blob, anim: p.anim, fora: true, rede: v, visto: Date.now() }; registraImagem(novo, true); const t = TX.get(r.id); if (t) { TX.delete(r.id); if (t.t) gl.deleteTexture(t.t); } soltaAnim(r.id); suja(); andaCarga();
}
function andaCarga() { const l = [...RD.partes.values()], T = l.reduce((a, p) => a + p.m.t + p.m.a, 0), q = $('#carga'); if (!visita() || !l.length) { if (q) q.remove(); return; } const d = q || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'carga' })); d.textContent = `Recebendo ${l.length === 1 ? 'uma imagem' : l.length + ' imagens'}${T ? ` · ${(l.reduce((a, p) => a + Math.max(0, p.m.t + p.m.a - (p.tem || 0)), 0) / 1048576).toFixed(1).replace('.', ',')} MB` : ''}`; }
/* imagens que vieram de salas de outras pessoas e não são vistas há um mês saem do aparelho */
function varreRede() { for (const e of [...E.imagens.values()]) if (e.rede && Date.now() - (e.visto || 0) > 30 * 864e5) apagaImagem(e.id); }

/* ---------- recados ---------- */
function gente() { const l = [{ id: Hs.eu, con: 'mestre', papel: 'GM', nome: RD.nome, cor: RD.cor, sk: MOU.at.s }]; for (const q of RD.q.values()) if (q.dentro) l.push({ id: q.id, con: q.con, papel: 'PLAYER', nome: q.nome, cor: q.cor, sk: q.sk }); return l; }
const botaoGente = () => { const n = RD.papel ? RD.gente.length : 0; return btr('gente', 'gente', RD.papel ? 'Pessoas' : 'Jogar online', RD.papel ? 'Quem está na sala' : 'Jogar online', RD.papel ? true : undefined).replace('</button>', n > 1 ? `<b class="selo">${n}</b></button>` : '</button>'); };
function poeGente(l) { if (!Array.isArray(l)) return; RD.gente = l.filter(p => p && p.con).map(p => ({ ...p, nome: nomeBom(p.nome) || 'Jogador', cor: corBoa(p.cor, '#e9c27a') })); l = RD.gente; Hs.cor = (l.find(p => p.con === RD.eu) || {}).cor; Hs.jogadores = l.filter(p => p.con !== RD.eu).map(p => ({ id: p.id, connectionId: p.con, role: p.papel, name: p.nome, color: p.cor, selection: [], syncView: false, metadata: {} })); Hs.emite('party', Hs.jogadores); olhosGente(); desenhaUi(); atualizaGente(); }
const contaGente = () => { const l = gente(); poeGente(l); todos({ k: 'gente', l }); };
function noMestre(q, m) {
  if (!q.dentro) return; switch (m.k) {
    case 'op': return void (Array.isArray(m.l) && pedeOps(q, m.l.slice(0, 500))); case 'quero': return void enviaImagens(q, m.l || []);
    case 'meta': { const u = limpoMeta(m.u), x = Array.isArray(m.x) ? m.x : []; return m.em === 'sala' ? Hs.poeSala(u, x) : m.c === E.cena.id ? Hs.poeCena(u, x) : undefined; }
    case 'msg': { const o = { k: 'msg', c: String(m.c), d: m.d, de: q.con }; todos(o, q); return Hs.emite('msg:' + o.c, { data: o.d, connectionId: q.con }); }
    case 'sel': case 'olho': m.de = q.con; todosOlho(m, q); return chegaOlho(m); case 'eu': q.nome = nomeBom(m.nome) || q.nome; q.cor = corBoa(m.cor, q.cor); return contaGente();
    case 'lance': m.de = q.con; if (!m.so) todos({ k: 'lance', id: m.id, G: m.G, p: m.p, de: q.con }, q); return chegaLance(m);
    case 'rol': m.de = q.con; if (!m.so) todos({ k: 'rol', r: m.r, de: q.con }, q); return chegaRol(m); case 'tchau': return q.fecha('saiu');
  }
}
function noJogador(q, m) {
  switch (m.k) {
    case 'ola': return entrou(m); case 'cena': return chegaCena(m); case 'op': return chegaOps(m.l); case 'eco': return chegaEco(m.l); case 'cab': return chegaCab(m.o); case 'ims': anotaImagens(m.o); return faltam();
    case 'sala': { const s = { ...Hs.sala, ...m.u }; for (const k of m.x) delete s[k]; Hs.sala = s; return Hs.emite('sala', s); } case 'regras': Object.assign(E.sala, regrasDe(m.s)); return mudou();
    case 'msg': return Hs.emite('msg:' + m.c, { data: m.d, connectionId: m.de }); case 'gente': return poeGente(m.l); case 'sel': case 'olho': return chegaOlho(m); case 'rol': return chegaRol(m); case 'lance': return chegaLance(m);
    case 'vem': if (m.c === E.cena.id) { const c = cam(), k = Math.min(V.w / m.w, V.h / m.h); c.x = m.x; c.y = m.y; c.z = lim(m.z * k, .02, 8); suja(1); avisa(`${nomePes(m.de || 'mestre')} mostrou este lugar`); } return; case 'fim': RD.fim = m.t || 'O mestre fechou a sala.'; return q.fecha('fim');
  }
}
const nomeBom = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 24), nomePes = con => (RD.gente.find(p => p.con === con) || {}).nome || 'Alguém', regrasDe = s => ({ sistema: s.sistema, diag: s.diag, dados: s.dados });

/* ---------- mestre: abrir a sala ---------- */
async function abreRede(calado) {
  const s = E.sala; if (!s || RD.papel) return; if (!window.SINAL && !temConta()) return void (calado || contaJan()); RD.estado = 'abrindo'; atualizaGente();
  try {
    const S = await acheSinal(); let c = s.rede || novoCod(); if (!await S.registra(c)) { c = novoCod(); await S.registra(c); } if (E.sala !== s) return; s.rede = c; s.aberta = true; gravaSala(s);
    Object.assign(RD, { papel: 'mestre', cod: c, eu: 'mestre', nome: meuNome() || 'Mestre', cor: corBoa(guardado('mapa:cor', ''), CORES_G[0]), cab: cabDe(E.cena), estado: 'aberta', fim: '' }); Hs.conexao = 'mestre';
    RD.off = S.ouve(c, d => chegaPedido(d).catch(e => console.warn('pedido', e)), () => { RD.estado = 'sem'; atualizaGente(); }); contaMesa(); contaGente(); if (!calado) avisa('Sala aberta. Mande o código aos jogadores');
  } catch (e) { RD.estado = ''; RD.sinal = null; if (!calado) avisa(e.code === 'permission-denied' ? 'A conta recusou abrir a sala' : navigator.onLine === false ? 'Sem internet' : e.message || 'Não consegui abrir a sala'); console.warn('sala', e); }
  atualizaGente(); desenhaUi();
}
/* diz ao aplicativo da ficha que a sala desta mesa está aberta: ele manda o código aos jogadores da mesa (src/mesa.js) */
function contaMesa() { const s = E.sala, m = guardado('mapa:abertas', {}); if (!s || !s.mesa) return; if (hospeda()) m[s.mesa] = RD.cod; else delete m[s.mesa]; guardar('mapa:abertas', m); }
async function chegaPedido(d) {
  if (!hospeda() || d.t !== 'mapa' || !d.of || Math.abs(Date.now() - (d.quando || 0)) > 75000) return; const S = await acheSinal(), de = String(d.de || ''), s = E.sala; if (limpaCod(de) !== de || !de) return; const p = { de, of: d.of, nome: nomeBom(d.nome) || 'Jogador', id: String(d.id || de).slice(0, 40), cor: d.cor, sk: String(d.sk || '').slice(0, 12), soc: String(d.soc || '') };
  if ((s.deixa || []).includes(de)) return aceita(p); if (s.mesa && p.soc && ((SL.mesas || {}).m || []).some(m => m.id === s.mesa && (m.jog || []).includes(p.soc))) { const [a, b] = await Promise.all([S.dono(p.soc), S.dono(de)]); if (a && b && a.uid === b.uid) return aceita(p); }
  RD.pedidos = RD.pedidos.filter(x => x.de !== de).concat(p); pedidosUi();
}
async function aceita(p) {
  const s = E.sala; if (!hospeda() || !s) return; RD.pedidos = RD.pedidos.filter(x => x.de !== p.de); pedidosUi(); if (!(s.deixa || []).includes(p.de)) { s.deixa = [...(s.deixa || []), p.de].slice(-60); gravaSala(s); } const velho = RD.q.get(p.de); if (velho) velho.fecha('troca');
  const q = linha(noMestre, saiuGente); Object.assign(q, { con: p.de, id: p.id, nome: p.nome, sk: p.sk, cor: corDaPes(p.cor) }); RD.q.set(p.de, q); const morre = setTimeout(() => { if (!q.viva) q.fecha('rede'); }, 40000);
  await q.pc.setRemoteDescription({ type: 'offer', sdp: p.of }); await q.pc.setLocalDescription(await q.pc.createAnswer()); await enderecos(q.pc); await (await acheSinal()).manda(p.de, { t: 'mapa', re: q.pc.localDescription.sdp }); await q.pronta; clearTimeout(morre); if (!hospeda() || RD.q.get(p.de) !== q) return q.fecha();
  q.dentro = true; q.tem = new Set(); fala(q, { k: 'ola', con: q.con, cor: q.cor, sala: { nome: s.nome, id: Hs.salaId, ...regrasDe(s) }, meta: Hs.sala }); const c = cenaPara(); for (const id in c.ims) q.tem.add(id + '|' + c.ims[id].t); fala(q, c); contaGente(); contaSel(true); for (const [de, v] of VZ) if (v.sel.length && de !== q.con) fala(q, { k: 'sel', l: v.sel, de }); avisa(`${q.nome} entrou`);
}
const corDaPes = c => { const u = new Set([RD.cor, ...[...RD.q.values()].map(q => q.cor)]); return corBoa(c, '') && !u.has(c) ? c : CORES_G.find(x => !u.has(x)) || CORES_G[RD.q.size % CORES_G.length]; };
function saiuGente(q, m) { if (RD.q.get(q.con) !== q) return; RD.q.delete(q.con); if (hospeda()) { if (!q.dentro && m === 'rede') avisa(`Os aparelhos não conseguiram se ligar: ${q.nome}`); if (q.dentro && m !== 'troca') avisa(`${q.nome} ${m === 'tirado' ? 'foi retirado' : 'saiu'}`); contaGente(); } }
const tiraGente = con => { const q = RD.q.get(con); if (!q) return; E.sala.deixa = (E.sala.deixa || []).filter(d => d !== con); gravaSala(E.sala); fala(q, { k: 'fim', t: 'O mestre retirou você da sala.' }); setTimeout(() => q.fecha('tirado'), 250); };

/* ---------- jogador: entrar ---------- */
async function entraRede(cod, nome) {
  cod = limpaCod(cod); if (!cod) return avisa('Esse código não é de uma sala'); if (!window.SINAL && !temConta()) { RD.quer = cod; contaJan(); return avisa('Entre na conta do aplicativo para jogar online'); } if (SL.l.some(s => s.rede === cod)) return entraSala(SL.l.find(s => s.rede === cod));
  if (!meuNome()) return pedeEu(() => entraRede(cod, nome)); if (E.sala) saiSala(true); fechaJanela(); Object.assign(RD, { cod, tent: 0, fim: '', alvo: nome || '' }); tenta();
}
async function tenta() {
  const vez = ++RD.vez, cod = RD.cod; RD.tent++; esperaRede(RD.tent > 1 ? 'Chamando de novo…' : 'Chamando o mestre…');
  try {
    const S = await acheSinal(), k = 'mapa:cod:' + S.uid(); let eu = guardado(k, ''); if (!eu || !await S.registra(eu)) { eu = novoCod(); await S.registra(eu); guardar(k, eu); } const d = await S.dono(cod); if (vez !== RD.vez) return; if (!d) return esperaRede('Não achei essa sala. Confira o código.', true);
    const q = linha(noJogador, caiuMestre); q.con = 'mestre'; q.vez = vez; if (RD.off) RD.off(); RD.off = S.ouve(eu, d => { if (vez !== RD.vez || d.t !== 'mapa' || Math.abs(Date.now() - (d.quando || 0)) > 75000) return; if (d.nao) { RD.vez++; q.fecha(); return esperaRede('O mestre não liberou a entrada.', true); } if (d.re && !q.re) { q.re = 1; esperaRede('Ligando os aparelhos…'); q.pc.setRemoteDescription({ type: 'answer', sdp: d.re }).catch(() => q.fecha('rede')); } }, () => esperaRede('A conta não respondeu.', true));
    await q.pc.setLocalDescription(await q.pc.createOffer()); await enderecos(q.pc); if (vez !== RD.vez) return q.fecha(); RD.q.set('mestre', q); RD.meu = eu; await S.manda(cod, { t: 'mapa', de: eu, id: Hs.eu, nome: meuNome(), cor: corBoa(guardado('mapa:cor', ''), ''), sk: temMouse() ? MOU.at.s : '', soc: (SL.mesas || {}).cod || '', of: q.pc.localDescription.sdp });
    esperaRede('Esperando o mestre deixar você entrar…'); setTimeout(() => { if (vez === RD.vez && !q.viva) { q.semEco = 1; q.fecha(q.re ? 'rede' : 'mudo'); } }, 60000);
  } catch (e) { console.warn('entrar', e); RD.sinal = null; if (vez === RD.vez) esperaRede(navigator.onLine === false ? 'Sem internet.' : e.message || 'Não consegui entrar.', true); }
}
function entrou(m) {
  const S = m.sala || {}; if (RD.off) { RD.off(); RD.off = null; } const volta = visita(); Object.assign(RD, { papel: 'jogador', eu: m.con, nome: meuNome(), cor: m.cor, tent: 0, estado: 'dentro' }); Hs.conexao = m.con; $('#entra')?.remove(); RD.pend.clear();
  const V0 = guardado('mapa:visitas', []).filter(v => v.cod !== RD.cod); guardar('mapa:visitas', [{ cod: RD.cod, nome: String(S.nome || 'Sala').slice(0, 60), at: Date.now() }, ...V0].slice(0, 12)); Hs.sala = m.meta || {}; if (volta) { Object.assign(E.sala, regrasDe(S)); return Hs.emite('sala', Hs.sala); }
  E.sala = { id: 'rede-' + RD.cod, nome: S.nome || 'Sala', online: true, ...regrasDe(S) }; E.papel = 'jogador'; Ferr.nome = 'mover'; Hs.salaId = String(S.id || 'rede'); endereco('#entra=' + RD.cod, true); $('#inicio').hidden = true; desligaViva(); fechaJanela(); U.doca = false; mede(); docaUi(); desenhaUi(); ligaExtensao();
}
/* a linha com o mestre caiu: a mesa continua na tela e o aparelho chama de novo sozinho */
function caiuMestre(q, m) {
  if (RD.q.get('mestre') === q) RD.q.delete('mestre'); if (q.vez !== RD.vez) return; olhosLimpa(); if (RD.fim) { const t = RD.fim; if (visita()) saiSala(); return void janela(`<h2>Fim da sala</h2><p>${esc(t)}</p><div class="pes"><button class="bt cheio" data-fecha>Certo</button></div>`); }
  if (visita()) { E.arrasto = null; if (RD.tent >= 6) return esperaRede('O mestre não está respondendo.', true); esperaRede('A ligação caiu. Chamando de novo…'); const v = RD.vez; return void setTimeout(() => { if (v === RD.vez) tenta(); }, RD.tent ? 4000 : 600); }
  if (m === 'rede') return esperaRede('Os dois aparelhos não conseguiram se ligar. Costuma ser a rede: tente o Wi-Fi no lugar dos dados móveis, ou o contrário.', true); if (m === 'mudo' && RD.tent < 3) return void tenta(); esperaRede('O mestre não respondeu. A sala precisa estar aberta no aparelho dele.', true);
}
/* cartão de espera, com o que está acontecendo e a saída sempre à mão */
function esperaRede(t, parou) { let d = $('#entra'); if (!d) { d = document.createElement('div'); d.id = 'entra'; d.setAttribute('role', 'status'); document.body.append(d); } d.classList.toggle('dentro', visita()); d.innerHTML = `<div>${visita() ? '' : ORN}<h2>${esc(visita() ? E.sala.nome : RD.alvo || 'Entrar na sala')}</h2><p>${esc(t)}</p>${parou ? '' : '<i class="roda"></i>'}<div class="pes"><button class="bt" data-en="sai">${visita() ? 'Sair' : 'Cancelar'}</button>${parou ? '<button class="bt cheio" data-en="de">Tentar de novo</button>' : ''}</div></div>`; $('[data-en=sai]', d).onclick = () => { if (visita()) saiSala(); else { fechaRede(); inicioSe(); } }; const b = $('[data-en=de]', d); if (b) b.onclick = () => { RD.tent = 0; tenta(); }; }

/* sair (jogador) ou fechar a sala (mestre). fica = o mestre saiu do mapa, e a sala abre sozinha quando ele voltar */
function fechaRede(fica) {
  const era = RD.papel; RD.vez++; if (RD.off) RD.off(); for (const q of [...RD.q.values()]) { if (era === 'mestre') { if (!fica) fala(q, { k: 'fim' }); } else fala(q, { k: 'tchau' }); RD.q.delete(q.con); setTimeout(() => q.fecha(), 250); }
  Object.assign(RD, { papel: '', off: null, gente: [], pedidos: [], estado: '', cab: null, eu: '' }); RD.pend.clear(); RD.partes.clear(); Hs.jogadores = []; Hs.conexao = undefined; if (era === 'mestre') { if (!fica && E.sala) { E.sala.aberta = false; gravaSala(E.sala); } contaMesa(); } olhosLimpa(); $('#entra')?.remove(); $('#carga')?.remove(); pedidosUi(); if (U.ext) Hs.emite('party', []);
}
addEventListener('pagehide', () => { for (const q of RD.q.values()) if (visita()) fala(q, { k: 'tchau' }); });

/* ---------- telas ---------- */
function pedidosUi() { let d = $('#pedidos'); if (!RD.pedidos.length) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'pedidos'; document.body.append(d); d.addEventListener('click', e => { const b = e.target.closest('[data-pe]'); if (!b) return; const p = RD.pedidos.find(x => x.de === b.dataset.id); if (!p) return; if (b.dataset.pe === 'sim') return aceita(p).catch(e => { console.warn(e); avisa('Não consegui ligar com ' + p.nome); }); RD.pedidos = RD.pedidos.filter(x => x !== p); pedidosUi(); acheSinal().then(S => S.manda(p.de, { t: 'mapa', nao: 1 })).catch(() => {}); }); }
  d.innerHTML = RD.pedidos.map(p => `<div><b>${esc(p.nome)}</b> quer entrar<span><button type="button" class="bt" data-pe="nao" data-id="${p.de}">Não</button><button type="button" class="bt cheio" data-pe="sim" data-id="${p.de}">Deixar entrar</button></span></div>`).join(''); }
const linkSala = c => (NO_APP ? 'https://almasimpurasofc.github.io/Almas-Impuras-APP/vtt/' : location.origin + location.pathname) + '#entra=' + c;
function genteHtml() {
  const eu = RD.eu, M = hospeda(); if (!RD.papel) return RD.estado === 'abrindo' ? '<p class="gp">Abrindo a sala…</p>' : `<p class="gp">A sala está só neste aparelho. Aberta, os jogadores entram com um código e todos veem as mudanças na hora. Ela funciona enquanto este mapa estiver aberto aqui.</p><button type="button" class="bt cheio largo" data-ge="abre">Abrir para os jogadores</button>`;
  return (M ? `<div class="cod"><small>Código da sala</small><b>${codBonito(RD.cod)}</b><button type="button" class="ico" data-ge="copia" title="Copiar o convite" aria-label="Copiar o convite">${ic('copia')}</button></div>${RD.estado === 'sem' ? '<p class="gp">Sem internet: quem já entrou continua, mas ninguém novo entra.</p>' : ''}` : '')
    + `<div class="pessoas">${RD.gente.map(p => `<div><i style="background:${corBoa(p.cor, '#888')}">${esc((p.nome || '?')[0].toUpperCase())}</i><b>${esc(p.nome)}${p.con === eu ? '<small>você</small>' : p.papel === 'GM' ? '<small>mestre</small>' : ''}</b>${M && p.con !== eu ? `<button type="button" class="ico" data-ge="tira" data-id="${esc(p.con)}" title="Tirar da sala" aria-label="Tirar ${esc(p.nome)} da sala">${ic('fecha')}</button>` : p.con === eu ? `<button type="button" class="ico" data-ge="nome" title="Nome e cor" aria-label="Nome e cor">${ic('lapis')}</button>` : ''}</div>`).join('')}</div>`
    + (M && RD.gente.length < 2 ? '<p class="gp">Ninguém entrou ainda.</p>' : '') + `<label>Mostrar o que eu faço<input type="checkbox" data-gm${OLHAR.meu ? ' checked' : ''}></label><label>Ver o que os outros fazem<input type="checkbox" data-gv${OLHAR.ver ? ' checked' : ''}></label><label>${M ? 'Mostrar as minhas rolagens' : 'Mostrar as minhas rolagens a todos'}<input type="checkbox" data-gr${OLHAR.rol ? ' checked' : ''}></label><label>Ver os dados dos outros caindo<input type="checkbox" data-gl${OLHAR.dad ? ' checked' : ''}></label>`
    + (M ? '<button type="button" class="op" data-ge="vem"><span><b>Trazer todos para cá</b><small>A tela dos jogadores vai para este lugar do mapa</small></span></button><button type="button" class="op" data-ge="fecha"><span><b>Fechar a sala</b><small>Os jogadores saem; o mapa fica com você</small></span></button>' : `<button type="button" class="op" data-mais="desemp"><span><b>Desempenho</b></span></button>${temMouse() ? '<button type="button" class="op" data-mais="mouse"><span><b>Mouse</b></span></button>' : ''}<button type="button" class="op" data-mais="ajuda"><span><b>Ajuda</b></span></button>`);
}
const gentePop = b => popup(b, genteHtml(), RD.papel ? 'Quem está na sala' : 'Jogar online'), atualizaGente = () => { const p = $('#popup'); if (!p.hidden && p.dataset.ch === 'gente') { $('.pc', p).innerHTML = genteHtml(); $('header b', p).textContent = RD.papel ? 'Quem está na sala' : 'Jogar online'; } };
$('#popup').addEventListener('click', e => { const b = e.target.closest('[data-ge]'); if (!b) return; const a = b.dataset.ge;
  if (a === 'abre') return void abreRede(); if (a === 'copia') { const t = `Entre no mapa “${E.sala.nome}”\nCódigo: ${codBonito(RD.cod)}\n${linkSala(RD.cod)}`; return void (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => avisa('Convite copiado'), () => janela(`<h2>Convite</h2><textarea readonly>${esc(t)}</textarea><div class="pes"><button class="bt cheio" data-fecha>Pronto</button></div>`)); }
  if (a === 'tira') { tiraGente(b.dataset.id); return; } fechaPopups(); if (a === 'nome') return pedeEu(); if (a === 'vem') { const c = cam(); todos({ k: 'vem', c: E.cena.id, x: c.x, y: c.y, z: c.z, w: V.w, h: V.h }); return avisa('Os jogadores estão vendo este lugar'); } if (a === 'fecha') { fechaRede(); desenhaUi(); avisa('Sala fechada para os jogadores'); } });
function pedeEu(depois) {
  let cor = corBoa(guardado('mapa:cor', ''), RD.cor || CORES_G[1]); janela(`<h2>Como você aparece</h2><p>O nome fica junto do seu mouse ou do seu dedo, na cor escolhida.</p><input type="text" class="largo" id="gnome" maxlength="24" placeholder="Seu nome" value="${esc(meuNome())}" autocomplete="off"><div class="cores">${CORES_G.map(c => `<button type="button" data-gc="${c}" class="${c === cor ? 'on' : ''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="gok">Pronto</button></div>`, j => {
    j.querySelector('.cores').onclick = e => { const b = e.target.closest('[data-gc]'); if (b) { cor = b.dataset.gc; $$('[data-gc]', j).forEach(x => x.classList.toggle('on', x === b)); } }; const ok = () => { const n = nomeBom($('#gnome').value); if (!n) return $('#gnome').focus(); guardar('mapa:nome', n); guardar('mapa:cor', cor); fechaJanela(); RD.nome = n; if (hospeda()) { RD.cor = cor; contaGente(); } else if (visita()) { RD.cor = cor; fala(mestreQ(), { k: 'eu', nome: n, cor }); } if (depois) depois(); }; $('#gok').onclick = ok; $('#gnome').onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}
function codJan() { janela('<h2>Entrar com um código</h2><p>O mestre abre a sala no mapa dele e manda o código, ou o link.</p><input type="text" class="largo" id="ecod" placeholder="VXXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><div class="pes"><button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="eok">Entrar</button></div>', j => { const ok = () => { const c = limpaCod($('#ecod', j).value); if (!c) { avisa('Confira o código: são 9 letras e números'); return $('#ecod', j).focus(); } entraRede(c); }; $('#eok', j).onclick = ok; $('#ecod', j).onkeydown = e => { if (e.key === 'Enter') ok(); }; }); }
