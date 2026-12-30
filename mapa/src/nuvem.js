/* Mapa próprio · a sala na nuvem: enquanto a sala está aberta, o aparelho do mestre guarda uma cópia do que os jogadores podem ver (a mesma de cenaPara).
   Todos entram por ela na hora, com ele presente ou não, e a linha direta com o aparelho dele se liga por trás; o que muda fica em 'mudancas' até o mestre abrir o mapa.
   Quem não consegue a linha direta também joga por aqui, alguns segundos atrasado. Sem as regras novas no Firebase (mapa/firestore.rules), NV.estado = 'sem'
   e tudo segue como antes: cartas pela caixa e cópia no aparelho.
   s.nuvem = o que está lá: {im: {id: {k, v, at, sa, l: [{a, n, tipo, p}]}}, p: [pedaços da cena]} · s.livre = false: o mestre libera um por um (senão, quem tem o código entra) · s.barra = quem o mestre tirou */
const novaNV = () => ({ N: null, estado: '', g: [], t: 0, desde: 0, vai: false, outra: false, ult: '', lidas: new Set(), vistas: new Set(), vivas: new Map(), uid: new Map(), h: null, lendo: null, d: null, at: 0, tudo: false, off: null, pri: true, puxa: false, neg: false, imN: new Set(), imC: new Map(), junta: new Map() });
let NV = novaNV();
const PEDACO = 900000, SALA_MAX = 40e6, ANIM_MAX = 8e6;
const negou = e => !!e && e.code === 'permission-denied', deNuvem = { id: '', con: 'mestre', r: {}, c: {} };
async function comprime(t) { const u = new TextEncoder().encode(t); return window.CompressionStream ? [new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()), 1] : [u, 0]; }
async function desaperta(u, z) { return JSON.parse(await new Response(z ? new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')) : new Blob([u])).text()); }
const pedacos = u => { const l = []; for (let i = 0; i < u.length; i += PEDACO) l.push(u.subarray(i, i + PEDACO)); return l; }, nomesDe = i => i.l.flatMap(a => Array.from({ length: a.p }, (_, k) => `${i.k}_${a.a}_${k}`));
async function uidDe(S, c) { const n = NV; if (!n.uid.has(c)) { const d = await S.dono(c); if (!d) return ''; n.uid.set(c, d.uid); } return n.uid.get(c); }
const uidsDe = async (S, l) => [...new Set((await Promise.all(l.map(c => uidDe(S, c).catch(() => '')))).filter(Boolean))];
/* como nos outros mapas online: o link basta. O mestre pode desligar e liberar um por um */
const livreDe = s => s.livre !== false;
const daMesa = s => (((SL.mesas || {}).m || []).find(m => m.id === s.mesa) || {}).jog || [];

/* ---------- mestre: guardar ---------- */
function agendaNuvem(ja) { if (!hospeda()) return; const a = Date.now(); if (!NV.desde) NV.desde = a; if (NV.estado === 'sem' && !ja) return; clearTimeout(NV.t); NV.t = setTimeout(sobeNuvem, ja ? 0 : Math.max(200, Math.min(2500, NV.desde + 10000 - a))); }
/* o retrato da sala neste instante. lidas = as mudanças dos jogadores que já estão nele e podem sair da nuvem */
function retrato(n, s) { const { c, ims } = cenaPara(), im = (s.nuvem || {}).im || {}; for (const id in ims) { const i = im[id]; if (i && !i.pend && i.v === ims[id].t + '/' + ims[id].a) { i.at = Date.now(); for (const c of n.imC.get(id) || []) n.lidas.add(c); n.imC.delete(id); ims[id].nv = { k: i.k, l: i.l, ...(i.sa ? { sa: 1 } : {}) }; } } return { t: JSON.stringify({ v: 1, sala: { nome: s.nome, id: Hs.salaId, ...regrasDe(s) }, meta: Hs.sala, c, ims, mostra: mostraIm().length || (mostraVale(RD.mostra) && !RD.mostra.para) ? { id: RD.mostra.id, at: RD.mostra.at, tit: RD.mostra.tit, txt: RD.mostra.txt, im: RD.mostra.im } : undefined }), lidas: [...n.lidas], livre: livreDe(s), nome: s.nome }; }
async function guardaRetrato(n, s, r) {
  const quem = JSON.stringify([n.g, n.b, r.livre]); if (n.ult !== r.t + quem) { const [u, z] = await comprime(r.t); if (n.fim) return; const h = { at: Date.now(), nome: String(r.nome).slice(0, 60), gente: n.g, barra: n.b || [], livre: r.livre, z, nv: JSON.stringify(s.nuvem.im) }, x = s.nuvem, velho = x.p || []; if (u.length < 7e5) { await n.N.poe(h, u); x.p = []; } else { const k = novoId(), l = pedacos(u).map((b, i) => ['c' + k + '_' + i, b]); h.p = l.map(p => p[0]); for (const [id, b] of l.slice(0, -4)) await n.N.sobe(id, b); await n.N.poe(h, null, l.slice(-4)); x.p = h.p; } n.ult = r.t + quem; delete x.fech; if (velho.length) await n.N.tira(velho); if (n.fim) await n.N.fecha(); }
  if (r.lidas.length) { await n.N.tiraCartas(r.lidas); for (const c of r.lidas) n.lidas.delete(c); }
}
async function sobeNuvem() {
  const n = NV, s = E.sala, vale = () => n === NV && hospeda() && E.sala === s; if (!hospeda()) return; if (n.vai) { n.outra = true; return; } n.vai = true; n.desde = 0;
  try {
    const S = await acheSinal(); if (!S.nuvem) { n.estado = 'sem'; return; } n.N = n.N || S.nuvem(RD.cod); n.b = await uidsDe(S, s.barra || []); n.g = (await uidsDe(S, [...(s.deixa || []), ...daMesa(s)])).filter(u => !n.b.includes(u)).slice(0, 200); s.nuvem = s.nuvem || { im: {} }; await releNuvem(s, n.N); if (!vale()) return;
    await guardaRetrato(n, s, retrato(n, s)); if (!vale()) return; const era = n.estado; n.estado = 'sim'; if (era !== 'sim') { ouveMudancas(n); atualizaGente(); } if (await sobeImagens(n, s, vale) && vale()) await guardaRetrato(n, s, retrato(n, s)); gravaSala(s); if (vale()) for (const q of RD.q.values()) if (q.conta) mandaImagens(q);
  } catch (e) { if (n !== NV) return; const era = n.estado; n.estado = negou(e) ? 'sem' : 'erro'; if (!n.desde) n.desde = Date.now(); if (era !== n.estado) { console.warn('nuvem', e); atualizaGente(); } setTimeout(() => n === NV && agendaNuvem(true), 300000); } finally { n.vai = false; if (n.outra && n === NV) { n.outra = false; agendaNuvem(); } }
}
/* a sala andou por outro aparelho: o que está na nuvem dela é o que a cabeça diz (nv) */
async function releNuvem(s, N) { if (!s.nuvem.rel) return; const h = await N.le(); let im = {}; try { im = JSON.parse(h.nv) || {}; } catch (e) { /* sala nova, ou de uma versão anterior */ } s.nuvem = { im, p: (h && h.p) || [], ...(s.nuvem.fech ? { fech: 1 } : {}) }; }
async function sobeImagens(n, s, vale) {
  const { ims } = cenaPara(), im = s.nuvem.im, fora = []; let subiu = false; const peso = () => Object.values(im).reduce((t, i) => t + i.l.reduce((a, x) => a + x.n, 0), 0);
  for (const id of Object.keys(ims).sort((a, b) => (ims[a].c === 'mapa' ? 0 : 1) - (ims[b].c === 'mapa' ? 0 : 1))) {
    const v = ims[id].t + '/' + ims[id].a, e = E.imagens.get(id), i = im[id]; if (!e || (i && !i.pend && i.v === v)) continue; const l = [], bl = [await leve(e), e.anim && e.anim.size <= ANIM_MAX ? e.anim : null]; if (!vale()) return subiu; if (!bl[0] && !bl[1]) continue; if (i) { fora.push(...nomesDe(i)); delete im[id]; }
    /* a sala tem um limite: saem primeiro as imagens de outras cenas, as vistas há mais tempo; depois os animados viram parados */
    let falta = peso() + bl.reduce((t, b) => t + (b ? b.size : 0), 0) - SALA_MAX; for (const [k, o] of Object.entries(im).filter(([k]) => !ims[k]).sort((a, b) => a[1].at - b[1].at)) { if (falta <= 0) break; falta -= o.l.reduce((a, x) => a + x.n, 0); fora.push(...nomesDe(o)); delete im[k]; } if (falta > 0 && bl[0] && bl[1]) { falta -= bl[1].size; bl[1] = null; } if (falta > 0) continue;
    bl.forEach((b, a) => b && l.push({ a, n: b.size, tipo: b.type, p: Math.ceil(b.size / PEDACO) })); im[id] = { k: novoId(), v, at: Date.now(), l, pend: 1, ...(e.anim && !bl[1] ? { sa: 1 } : {}) }; gravaSala(s);
    for (const x of l) for (const [k, u] of pedacos(new Uint8Array(await bl[x.a].arrayBuffer())).entries()) { await n.N.sobe(`${im[id].k}_${x.a}_${k}`, u); if (!vale()) return subiu; } delete im[id].pend; subiu = true;
  }
  if (fora.length) { await guardaRetrato(n, s, retrato(n, s)); await n.N.tira(fora); } return subiu;
}
/* o que os jogadores mudaram: com a sala aberta, também chega na hora de quem está sem a linha direta */
function ouveMudancas(n) { if (n.off) return; n.off = n.N.ouve(null, (t, d) => { if (n === NV && t === 'added') chegaCarta({ ...d, nv: 1 }); }, e => { console.warn('nuvem', e); n.off = null; }); }
/* fica = o mestre foi para outra sala: guarda o que ainda não subiu. Senão, a sala fechou: a nuvem não deixa mais ninguém ler */
function largaNuvem(era, fica) { const n = NV, s = E.sala; NV = novaNV(); clearTimeout(n.t); if (n.off) n.off(); if (era !== 'mestre' || !s) return; if (!fica) { n.fim = true; return void fechaNuvem(s, n.N); } if (n.N && n.estado === 'sim' && n.desde) guardaRetrato(n, s, retrato(n, s)).catch(e => console.warn('nuvem', e)); }
/* fechada, a sala continua guardada (o que os jogadores mudaram também), mas só o mestre lê. Ela só sai da nuvem quando é apagada */
async function fechaNuvem(s, N) { if (!s || !s.nuvem || !s.rede) return; if (s.apagada) return apagaNuvem(s, N); try { await (N || (await acheSinal()).nuvem(s.rede)).fecha(); if (s.apagada) return apagaNuvem(s, N); s.nuvem.fech = 1; gravaSala(s); } catch (e) { console.warn('nuvem', e); } }
async function apagaNuvem(s, N) { if (!s || !s.nuvem || !s.rede) return; try { N = N || (await acheSinal()).nuvem(s.rede); await releNuvem(s, N); const x = s.nuvem, l = [...Object.values(x.im || {}).flatMap(nomesDe), ...(x.p || [])]; await N.apaga(l); if (s.nuvem === x) { delete s.nuvem; if (SL.l.includes(s)) gravaSala(s); } } catch (e) { console.warn('nuvem', e); } }
/* o que ficou para trás: salas fechadas sem internet */
function varreNuvem() { for (const s of SL.l) if (s !== E.sala && s.nuvem && !s.aberta && !s.nuvem.fech) fechaNuvem(s); }
document.addEventListener('visibilitychange', () => { if (document.hidden && hospeda() && NV.desde) agendaNuvem(true); });

/* ---------- jogador: entrar e seguir pela nuvem ---------- */
function espiaNuvem(S, cod) { const n = NV; if (!S.nuvem) return; n.N = n.N || S.nuvem(cod); if (visita()) { if (solitario()) ouveNuvem(); return; } const vez = RD.vez; n.lendo = n.N.le().then(h => { if (n === NV) n.h = h; return h; }, e => { if (n === NV && negou(e)) n.neg = true; return null; }); n.lendo.then(h => { if (h && n === NV && vez === RD.vez) entraSem(); }); }
async function abreNuvem(n, h) { let u = h.b; if (!u && Array.isArray(h.p)) { const l = await Promise.all(h.p.map(id => n.N.parte(id))); if (l.some(b => !b)) throw new Error('mudou'); u = new Uint8Array(l.reduce((t, b) => t + b.length, 0)); let i = 0; for (const b of l) { u.set(b, i); i += b.length; } } const d = u && await desaperta(u, h.z); if (!d || !d.c || !Array.isArray(d.c.itens)) throw new Error('vazia'); return d; }
/* sem resposta do mestre: vale o mais novo entre a nuvem e a cópia deste aparelho */
async function entraSem() {
  const n = NV, vez = RD.vez; if (visita()) return; const h = n.lendo && await Promise.race([n.lendo, new Promise(ok => setTimeout(ok, 6000))]); if (n !== NV || vez !== RD.vez || visita()) return; const c = RD.copia; if (n.neg && !(c && !c.nv)) return esperaRede(FECHADA);   // continua chamando: se o mestre abrir agora, entra
  if (h && (!c || h.at > (c.ate || 0))) try { const d = await abreNuvem(n, h); if (n !== NV || vez !== RD.vez || visita()) return; entraNuvem(h, d); return ouveNuvem(); } catch (e) { console.warn('nuvem', e); }
  entraCopia(); if (visita()) ouveNuvem();
}
function entraNuvem(h, d) {
  const n = NV, c = RD.copia, off = RD.off, tent = RD.tent, S = d.sala || {}; RD.off = null; entrou({ con: RD.meu, cor: corBoa(guardado('mapa:cor', ''), CORES_G[1 + parseInt(RD.meu.slice(-2), 36) % (CORES_G.length - 1)]), meta: limpoMeta(d.meta), sala: S }); RD.off = off; RD.tent = tent; n.at = h.at; n.d = d; n.pri = false; n.tudo = true; RD.ate = h.at;
  const meus = c && c.c.id === d.c.id ? (c.solto || []).map(([id, a]) => [id, a, c.c.itens.find(i => i.id === id) || null]) : []; if (meus.length || (c && c.c.id === d.c.id)) RD.metas = c.metas || []; chegaCena({ c: d.c, ims: d.ims, copia: 1 }); if (meus.length) devolve(meus); mostraNuvem(d); euSo(); foraUi(true); agendaCarta();
}
const mostraNuvem = d => chegaMostra(d.mostra ? { ...d.mostra, ims: d.ims } : null);
function ouveNuvem() {
  const n = NV; if (!n.N || n.off || !visita()) return; n.off = n.N.ouve(h => { if (n === NV) chegaNuvem(n, h).catch(e => console.warn('nuvem', e)); }, (t, d) => {
    if (n !== NV) return; if (t === 'removed') { n.vivas.delete(d.n); return poeNuvem(); } let l = []; try { l = JSON.parse(d.l).map(o => o[1]); } catch (e) { /* sem itens */ } n.vivas.set(d.n, { l, me: d.me && d.me !== '[]' }); if (t === 'added') chegaCarta({ ...d, nv: 1 });
  }, e => { if (n !== NV) return; n.off = null; if (negou(e) && (n.h || RD.nvCopia)) acabaSala('O mestre fechou a sala, ou tirou você dela.'); }); dizOi();
}
const calaNuvem = () => { if (NV.off) NV.off(); NV.off = null; NV.vivas.clear(); NV.pri = true; NV.tudo = false; NV.d = null; };
const semArquivo = () => [...itens().values()].some(i => { const e = i.im && !i.pxi && E.imagens.get(i.im); return i.im && !i.pxi && !(e && (e.blob || e.tela || e.url)); });
async function chegaNuvem(n, h) {
  if (!h) { if (n.h && solitario()) acabaSala('O mestre fechou a sala.'); return; } n.h = h; if (h.at === n.at) return; const pri = n.pri; n.pri = false; if (pri && h.at <= RD.ate) { n.at = h.at; if (!semArquivo()) return; const d = await abreNuvem(n, h); if (n === NV && solitario()) { anotaImagens(d.ims); faltam(); } return; }   // a cópia deste aparelho está em dia, mas saiu do mapa antes de as imagens chegarem
  const d = await abreNuvem(n, h); if (n !== NV || !solitario() || h.at < n.at) return; n.at = h.at; n.d = d; poeNuvem(); mostraNuvem(d); chamaJa(pri);
}
/* a nuvem mudou: o mestre está no mapa. Em vez de esperar a próxima tentativa, chama agora */
function chamaJa(pri) { const q = mestreQ(); if (pri || (q && (q.re || q.viva || Date.now() - q.em < 6000))) return; if (q) { RD.vez++; q.fecha(); } tenta(); }
/* põe na tela o que o mestre mudou, menos o que alguém aqui mexeu e ele ainda não leu */
function poeNuvem() {
  const n = NV, d = n.d; if (!d || !solitario()) return; if (d.c.id !== E.cena.id) { RD.solto.clear(); RD.metas = []; chegaCena({ c: d.c, ims: d.ims, copia: 1 }); return guardaCopia(); }
  const meu = new Set(RD.solto.keys()), M = new Map(d.c.itens.map(i => [i && i.id, i])), P = [], J = o => JSON.parse(JSON.stringify(o)); let me = RD.metas.length > 0; for (const v of n.vivas.values()) { v.l.forEach(id => meu.add(id)); me = me || v.me; }
  for (const id of new Set([...M.keys(), ...itens().keys()])) { if (meu.has(id)) continue; const a = itens().get(id), v = M.get(id), b = v && itemBom(limpoTopo(v), id); if (v ? b && (!a || !Hs.igual(J(a), J(b))) : a) P.push([id, v ? b : null]); }
  if (P.length) { desliza(P); poeRede(P, deNuvem); } const o = difere(cabDe(E.cena), cabDe(d.c)); if (me) { delete o.m; delete o.d.meta; } if (!nada(o)) { RD.de = deNuvem; try { chegaCab(o); } finally { RD.de = null; } } if (!me && !Hs.igual(Hs.sala, d.meta)) { Hs.sala = limpoMeta(d.meta); Hs.emite('sala', Hs.sala); } anotaImagens(d.ims); faltam(); guardaCopia();
}
function acabaSala(t) { esqueceCopia(RD.cod); if (visita()) saiSala(); janela(`<h2>Fim da sala</h2><p>${esc(t)}</p><div class="pes"><button class="bt cheio" data-fecha>Certo</button></div>`); }
async function puxaNuvem() {
  const n = NV; if (n.puxa || !n.N) return; n.puxa = true; const ord = p => (p.m.c === 'mapa' ? 0 : 1);
  try { for (;;) { const l = [...RD.partes].filter(([, p]) => p.m.nv && !(p.volta > Date.now())).sort((a, b) => ord(a[1]) - ord(b[1])); if (!l.length || n !== NV || !(solitario() || soConta())) return; const [id, p] = l[0], { k, l: L } = p.m.nv, bl = []; p.tem = 0; try { for (const a of L) { const B = []; for (let i = 0; i < a.p; i += 3) { const u = await Promise.all([0, 1, 2].filter(j => i + j < a.p).map(j => n.N.parte(`${k}_${a.a}_${i + j}`))); if (u.some(b => !b)) throw new Error('sem ' + id); B.push(...u); p.tem += u.reduce((t, b) => t + b.length, 0); andaCarga(); } bl[a.a] = new Blob(B, { type: tipoIm(a.tipo) }); } if (n !== NV) return; if (RD.partes.get(id) === p) poeChegou(id, p, bl[0], bl[1], p.m.nv.sa ? p.m.t + '/s' : p.m.t + '/' + p.m.a); } catch (e) { console.warn('nuvem', e); p.falhou = (p.falhou || 0) + 1; p.volta = Date.now() + Math.min(60000, 4000 * 2 ** p.falhou); } } } finally { n.puxa = false; const v = [...RD.partes.values()].filter(p => p.volta).map(p => p.volta - Date.now()); if (v.length && n === NV) { clearTimeout(n.repete); n.repete = setTimeout(() => n === NV && (solitario() || soConta()) && puxaNuvem(), Math.max(500, Math.min(...v) + 100)); } }   /* a rede falhou no meio de uma imagem: tenta de novo daqui a pouco */
}

/* ---------- imagens que os jogadores põem com o mestre fora ---------- */
/* cada uma vai em pedaços, como cartas {t:'im', im, k, m (tamanho, nome, miniatura), a: 0 parada | 1 animada, j, p: [pedaços de cada], tipo, b}. Todos juntam; o mestre guarda, põe em 'partes' e só então as tira */
const IM_JOG = 12e6;
async function sobeMinhas(L, vale) {
  const n = NV; if (!n.h || !n.N) return; const ids = new Set(L.flatMap(o => { const v = o[0] === 'p' ? o[2] : o[0] === 'm' ? o[2].d : null; return v ? [v.im, ...(Array.isArray(v.ims) ? v.ims : [])] : []; }).filter(id => typeof id === 'string' && minhaIm(id)));
  for (const id of ids) { if (n.imN.has(id) || (n.d && n.d.ims && n.d.ims[id])) continue; try { await sobeImCarta(n, id); } catch (e) { if (!negou(e)) throw e; return; } if (n !== NV || !vale()) return; }
}
async function sobeImCarta(n, id) {
  const e = E.imagens.get(id), bl = [await leve(e), e.anim && e.anim.size < 4e6 ? e.anim : null].map(b => b || null); if (!bl[0]) return; if (bl[0].size > IM_JOG) { n.imN.add(id); return void avisa(`${e.nome}: arquivo grande demais para mandar sem o mestre. Ela aparece quando ele abrir o mapa`); }
  const k = novoId(), P = [], m = JSON.stringify({ n: e.nome, c: e.camada, w: e.w, h: e.h, casas: e.casas, gx: e.gx, t: bl[0].size, a: bl[1] ? bl[1].size : 0, mini: (e.mini || '').length < 6e4 ? e.mini : '' }); for (const [a, b] of bl.entries()) P[a] = b ? pedacos(new Uint8Array(await b.arrayBuffer())) : [];
  for (const [a, l] of P.entries()) for (const [j, b] of l.entries()) { const c = `i${k}_${a}_${j}`; n.vistas.add(c); await n.N.carta(c, { t: 'im', n: c, de: RD.eu, id: Hs.eu, sala: RD.cod, im: id, k, m, a, j, p: P.map(x => x.length), tipo: bl[a].type, b }); if (n !== NV) return; } n.imN.add(id);
}
async function chegaImCarta(d) {
  const n = NV, M = hospeda(), s = E.sala, id = String(d.im || ''), nome = String(d.n || ''); if (!d.nv || !nome || !(M || visita())) return; if (M && ((n.b || []).includes(d.uid) || !(livreDe(s) || n.g.includes(d.uid)) || !(jogPoe() || temFichaDele(String(d.id || ''))))) return void n.lidas.add(nome);
  if (M) n.imC.set(id, [...(n.imC.get(id) || []), nome]); if (n.vistas.has(nome)) return; n.vistas.add(nome); const e = E.imagens.get(id); if (e && (e.blob || e.tela)) { n.imN.add(id); if (M) agendaNuvem(); return; }
  const p = Array.isArray(d.p) ? d.p.map(Number) : [], a = +d.a, j = +d.j, T = p.reduce((x, y) => x + y, 0); if (!d.b || p.length !== 2 || !(p[0] > 0) || !(p[1] >= 0) || !(T < 40) || ![0, 1].includes(a) || !(j >= 0 && j < p[a])) return; const g = n.junta.get(d.k) || { l: [[], []], tem: 0, tipo: [] }; n.junta.set(d.k, g); if (g.l[a][j]) return; g.l[a][j] = d.b; g.tipo[a] = d.tipo; if (++g.tem < T) return; n.junta.delete(d.k);
  const b = g.l.map((l, i) => l.length ? new Blob(l, { type: tipoIm(g.tipo[i]) }) : undefined), m = JSON.parse(d.m); m.t = b[0].size; m.a = b[1] ? b[1].size : 0; delete m.nv; anotaImagens({ [id]: m }); const pt = RD.partes.get(id); if (pt) poeChegou(id, pt, b[0], b[1], m.t + '/' + m.a); n.imN.add(id);
}
