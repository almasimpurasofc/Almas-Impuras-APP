/* Mapa próprio · a mesa sem o mestre: com ele fora, os aparelhos dos jogadores se ligam direto entre si (WebRTC, como em rede.js) e veem na hora o mouse, o arraste,
   as rolagens, as magias e as mudanças uns dos outros. O que muda continua indo como carta para a nuvem: é ela que vale quando ele voltar (chegar duas vezes não faz mal,
   semConflito deixa passar só o que ainda não está feito).
   Quem fica sozinho deixa na nuvem um "oi" (carta {t:'oi'}, que só quem é da sala consegue escrever). Quem já estava chama quem disse oi depois, pela caixa da conta:
   {t:'par', of} e {t:'par', re}. O dono da caixa e o autor do oi têm de ser a mesma conta. A volta do mestre encerra tudo.
   CO.q = linhas com os colegas · CO.oi = último oi de cada um · CO.meu = hora do meu */
const CO = { q: new Map(), oi: new Map(), meu: 0, id: '', t: 0, tent: new Map(), me: new Set() }, MAXCO = 7;
const colegas = () => [...CO.q.values()].filter(q => q.viva && q.dentro), souEu = () => ({ id: Hs.eu, con: RD.eu, papel: 'PLAYER', nome: RD.nome, cor: RD.cor, sk: temMouse() ? MOU.at.s : '' });
const euSo = () => poeGente([souEu(), ...colegas().map(q => ({ id: q.id, con: q.con, papel: 'PLAYER', nome: q.nome, cor: q.cor, sk: q.sk }))]);
/* solto = pode perder (o mouse, umas 20 vezes por segundo) */
function aosColegas(o, solto) { if (!CO.q.size || !solitario()) return; const l = colegas(), t = solto && l.length ? JSON.stringify(o) : ''; for (const q of l) solto ? sopra(q, t) : fala(q, o); }
/* quem entra passa pela nuvem antes de falar com o mestre: só diz oi quem continua sozinho alguns segundos depois */
function dizOi(ms = 5000) {
  clearTimeout(CO.t); CO.t = setTimeout(async () => {
    const n = NV, m = mestreQ(); if (!solitario() || !n.N || !n.off) return; if (m && m.re && !RD.semLinha) return dizOi(); const id = CO.id = 'o' + novoId(), e = souEu();
    try { await n.N.carta(id, { t: 'oi', n: id, de: e.con, id: e.id, sala: RD.cod, nome: e.nome, cor: e.cor || '', sk: e.sk || '' }); } catch (x) { console.warn('oi', x); }
  }, ms);
}
/* os dois ouvem o mestre sair juntos e podem dizer oi no mesmo milésimo: no empate, chama o de código menor (senão ninguém chama) */
const depoisDeMim = (quando, con) => quando > CO.meu || quando === CO.meu && RD.eu < con;
function chegaOi(d) {
  if (!d.nv || !d.n) return; if (hospeda()) { NV.lidas.add(d.n); return agendaNuvem(); } const de = limpaCod(d.de), quando = +d.quando || 0; if (!visita() || !de || de !== d.de) return;
  if (de === RD.eu) { if (d.n === CO.id) { CO.meu = quando; for (const [c, o] of CO.oi) if (depoisDeMim(o.quando, c)) chamaPar(c); } return; } const v = CO.oi.get(de); if (v && v.quando >= quando) return;
  CO.oi.set(de, { quando, uid: d.uid, id: String(d.id || de).slice(0, 40), nome: nomeBom(d.nome) || 'Jogador', cor: corBoa(d.cor, '#6fb7ff'), sk: String(d.sk || '').slice(0, 12) }); if (CO.meu && depoisDeMim(quando, de)) chamaPar(de);
}
async function ehDaSala(con) { const o = CO.oi.get(con); return !!o && !!o.uid && await uidDe(await acheSinal(), con).catch(() => '') === o.uid; }
function linhaPar(con) { const o = CO.oi.get(con), q = linha(noPar, caiuPar); q.i.onmessage = null; Object.assign(q, { con, id: o.id, nome: o.nome, cor: o.cor, sk: o.sk, em: Date.now() }); CO.q.set(con, q); setTimeout(() => { if (!q.viva) q.fecha('mudo'); }, 25000); q.pronta.then(() => { if (CO.q.get(con) !== q || !solitario()) return q.fecha(); q.dentro = true; CO.tent.delete(con); fala(q, { k: 'eu', ...souEu() }); euSo(); contaSel(true); }); return q; }
const recadoPar = async (con, x) => (await acheSinal()).manda(con, { t: 'par', de: RD.eu, ...x });
async function chamaPar(con) {
  const n = NV; if (!solitario() || CO.q.has(con) || CO.q.size >= MAXCO || !await ehDaSala(con) || !solitario() || n !== NV || CO.q.has(con)) return; const q = linhaPar(con); q.n = novoId();
  try { await q.pc.setLocalDescription(await q.pc.createOffer()); await enderecos(q.pc); if (CO.q.get(con) === q) await recadoPar(con, { n: q.n, of: q.pc.localDescription.sdp }); } catch (e) { console.warn('par', e); q.fecha(); }
}
async function chegaPar(d, vivo) {
  const con = limpaCod(d.de); if (!con || con !== d.de || !solitario() || !(vivo || Math.abs(Date.now() - (d.quando || 0)) < 75000)) return; let q = CO.q.get(con);
  if (d.re) { if (q && q.n && q.n === d.n && !q.re) { q.re = 1; q.pc.setRemoteDescription({ type: 'answer', sdp: d.re }).catch(() => q.fecha()); } return; } if (!d.of) return;
  if (!await ehDaSala(con)) { await new Promise(ok => setTimeout(ok, 2500)); if (!await ehDaSala(con)) return; } if (!solitario()) return; q = CO.q.get(con); if (q) { if (!q.viva && q.n && RD.eu < con) return; CO.q.delete(con); q.fecha('troca'); } if (CO.q.size >= MAXCO) return;   // os dois chamaram ao mesmo tempo: vale um só
  q = linhaPar(con); try { await q.pc.setRemoteDescription({ type: 'offer', sdp: d.of }); await q.pc.setLocalDescription(await q.pc.createAnswer()); await enderecos(q.pc); if (CO.q.get(con) === q) await recadoPar(con, { n: String(d.n || ''), re: q.pc.localDescription.sdp }); } catch (e) { console.warn('par', e); q.fecha(); }
}
/* caiu: um dos dois chama de novo, poucas vezes */
function caiuPar(q, m) {
  if (CO.q.get(q.con) !== q) return; CO.q.delete(q.con); VZ.delete(q.con); if (!visita()) return; euSo(); poeOlhos(); suja(); const t = CO.tent.get(q.con) || 0; if (!q.foi && m !== 'troca' && t < 3 && RD.eu < q.con) { CO.tent.set(q.con, t + 1); setTimeout(() => chamaPar(q.con), 4000 * (t + 1)); }
}
function fechaCo(tudo) { clearTimeout(CO.t); const l = [...CO.q.values()]; CO.q.clear(); for (const q of l) { fala(q, { k: 'tchau' }); setTimeout(() => q.fecha(), 250); } CO.meu = 0; CO.id = ''; CO.tent.clear(); if (tudo) { CO.oi.clear(); CO.me.clear(); } }
function noPar(q, m) {
  if (!solitario() || CO.q.get(q.con) !== q) return; switch (m.k) {
    case 'eu': q.nome = nomeBom(m.nome) || q.nome; q.cor = corBoa(m.cor, q.cor); q.sk = String(m.sk || '').slice(0, 12); return euSo(); case 'tchau': q.foi = 1; return q.fecha();
    case 'op': { if (m.c !== E.cena.id || !Array.isArray(m.l)) return; const P = confereOps(q, m.l.slice(0, 500), itens()); if (P.length) { desliza(P); poeRede(P, q); faltam(); } return; }
    case 'meta': { if (m.i && CO.me.has(m.i)) return; if (m.i) CO.me.add(m.i); const u = limpoMeta(m.u), x = Array.isArray(m.x) ? m.x : []; RD.de = q; try { m.em === 'sala' ? Hs.poeSala(u, x) : m.c === E.cena.id && Hs.poeCena(u, x); } finally { RD.de = null; } return; }
    case 'msg': return Hs.emite('msg:' + String(m.c), { data: m.d, connectionId: q.con }); case 'sel': m.de = q.con; m.l = (Array.isArray(m.l) ? m.l : []).slice(0, 60); return chegaOlho(m);
    case 'olho': m.de = q.con; m.a = (Array.isArray(m.a) ? m.a : []).slice(0, 60).filter(a => Array.isArray(a) && podeJog(q, ['m', a[0], { d: { x: 0 }, x: [] }], itens().get(a[0]))); return chegaOlho(m);
    case 'lance': m.de = q.con; return chegaLance(m); case 'rol': m.de = q.con; return chegaRol(m);
  }
}
addEventListener('pagehide', () => { for (const q of CO.q.values()) fala(q, { k: 'tchau' }); });
