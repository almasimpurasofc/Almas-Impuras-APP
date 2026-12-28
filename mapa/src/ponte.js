/* Mapa próprio · quem não consegue a linha direta com o mestre (rede do celular, operadora, wifi de empresa) joga do mesmo jeito.
   1. Linha pela conta (linhaConta): os mesmos recados de rede.js, juntos em pacotes, pela caixa de cada um no Firestore: {t:'lin', ch, s: ordem, l | z}.
      ch = a senha que o outro lado deu no pedido de entrada, que só ele e o dono da caixa conhecem. Para o resto do mapa é uma linha comum: a pessoa está na lista,
      as rolagens, a seleção e as mudanças vão e vêm por ela, cerca de um segundo depois. Cada pacote gasta a cota grátis do Firebase: por isso eles se juntam,
      o ritmo cai quando há muito movimento e o mouse nunca vai por aqui. Imagens vêm da nuvem (nuvem.js).
   2. Ponte (PT): o mouse e o arraste passam por outro jogador que tenha a linha direta com o mestre, se os dois aparelhos se ligarem. Sem ponte, só falta o mouse.
   PT.q = a minha linha com quem faz a ponte · PT.A = de quem eu sou a ponte (código → linha) */
const PT = { q: null, foi: new Map(), A: new Map(), t: 0 }, LIN = { bate: 50000, morre: 150000, x: new Map() };
const para64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const mudo = { readyState: 'closed', bufferedAmount: 0, send() { }, addEventListener() { } }, senha = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');

/* manda(pacote) = grava na caixa do outro. q.ch = a minha senha (vem nos pacotes que recebo); abre(la) = a senha do outro lado chegou, a linha vale */
function linhaConta(tem, caiu, manda) {
  const le = leitor(tem), sai = [], vem = new Map(), dez = []; let t = 0, vai = false, lendo = false, n = 0, prox = 1, total = 0, morta = false, ouvi = Date.now(), falei = ouvi, olhei = ouvi, ok;
  const q = { conta: 1, viva: false, fila: [], ch: senha(), la: '', pc: { close() { } }, i: mudo, r: mudo, c: { readyState: 'connecting', send(s) { const k = (/^\{"k":"msg","c":"[^"]*\/linha"/.exec(s) || [])[0], v = k ? sai.findIndex(x => x.startsWith(k)) : -1; if (v >= 0) sai.splice(v, 1); sai.push(s); agenda(); } } };   // da régua, só a última
  q.pronta = new Promise(f => { ok = f; });
  const pausa = () => { const a = Date.now(); while (dez.length && a - dez[0] > 60000) dez.shift(); return total > 3000 ? 5000 : dez.length > 45 ? 2000 : dez.length > 25 ? 1000 : 350; };
  function agenda() { if (!t && !vai && sai.length && !morta) t = setTimeout(leva1, pausa()); }
  async function pacote() { let k = 0, p = 0; while (k < sai.length && (!k || p + sai[k].length < 450000)) p += sai[k++].length; const s = ++n, l = JSON.stringify(sai.splice(0, k)); if (l.length < 20000) return { s, l }; const [u, z] = await comprime(l); return z ? { s, z: await para64(new Blob([u])) } : { s, l }; }
  async function leva1() { clearTimeout(t); t = 0; if (vai || !sai.length) return; vai = true; try { falei = Date.now(); dez.push(falei); total++; await manda({ t: 'lin', ch: q.la, ...(await pacote()) }); } catch (e) { console.warn('linha', e); vai = false; return q.fecha('rede'); } vai = false; agenda(); }
  async function abre1() { if (lendo || !q.viva) return; lendo = true; try { while (vem.has(prox)) { const d = vem.get(prox); vem.delete(prox++); for (const s of d.z ? await desaperta(de64(d.z), 1) : JSON.parse(d.l)) { if (morta) return; try { le(q, String(s)); } catch (x) { console.error('sala', x); } } } } catch (e) { console.warn('linha', e); q.fecha('rede'); } finally { lendo = false; } }
  q.chega = d => { ouvi = Date.now(); if (morta || !(d.s >= prox) || vem.has(d.s) || vem.size > 400) return; vem.set(d.s, d); abre1(); };
  q.abre = la => { if (morta || q.viva) return; q.la = String(la); q.viva = true; q.c.readyState = 'open'; ouvi = Date.now(); ok(true); abre1(); };
  /* sinal de vida nos dois sentidos. O aparelho dormiu: espera um pouco pelo que ficou na caixa antes de dar a linha por perdida */
  const r = setInterval(() => { const a = Date.now(); if (a - olhei > 100000) ouvi = Math.max(ouvi, a - LIN.morre + 25000); olhei = a; if (!q.viva) return; if (a - ouvi > LIN.morre) return q.fecha('rede'); if (a - falei > LIN.bate && !sai.length) q.c.send('{"k":"."}'); }, Math.min(10000, LIN.bate));
  q.fecha = m => { if (morta) return; morta = true; clearInterval(r); clearTimeout(t); q.viva = false; q.c.readyState = 'closed'; if (q.la && sai.length && m !== 'rede') pacote().then(p => manda({ t: 'lin', ch: q.la, ...p })).catch(() => { }); caiu(q, m); };
  return q;
}
/* pacote na minha caixa. Senha que o mestre não conhece (ele recarregou o mapa): avisa, e o jogador chama de novo na hora */
function chegaLin(d, vivo) {
  if (hospeda()) {
    const de = String(d.de || ''), q = RD.q.get(de); if (q && q.conta && d.ch === q.ch) return q.chega(d); if (!de || limpaCod(de) !== de || d.x || !(vivo || Math.abs(Date.now() - (d.quando || 0)) < 75000) || Date.now() - (LIN.x.get(de) || 0) < 5000) return;
    LIN.x.set(de, Date.now()); return void acheSinal().then(S => S.manda(de, { t: 'lin', x: 1, ch: String(d.ch || '').slice(0, 60) })).catch(() => { });
  }
  const q = mestreQ(); if (!q || !q.conta) return; if (d.x) return void (q.la && d.ch === q.la && q.fecha('rede')); if (d.ch === q.ch) q.chega(d);
}

/* ---------- imagens de quem está na linha pela conta ---------- */
/* as que já estão na nuvem, com o endereço delas. As outras vão quando subirem (sobeNuvem chama mandaImagens) */
function comNuvem(o, so) { const im = ((E.sala && E.sala.nuvem) || {}).im || {}, n = {}; for (const id in o) { const i = im[id]; if (i && !i.pend && i.v === o[id].t + '/' + o[id].a) n[id] = { ...o[id], nv: { k: i.k, l: i.l, ...(i.sa ? { sa: 1 } : {}) } }; else if (!so) n[id] = o[id]; } return n; }
/* as que o jogador pôs sobem em pedaços, como quando o mestre está fora */
async function mandaMinhas(ids) { const n = NV; if (!n.N) return; for (const id of ids) if (!n.imN.has(id)) try { await sobeImCarta(n, id); } catch (e) { console.warn('nuvem', e); return; } }
/* mostrada só para ele: não pode ir para a nuvem, que todos leem. Vai menor, pela própria linha */
async function mandaPrivada(q, id) {
  const e = E.imagens.get(id), f = e && (e.blob ? await createImageBitmap(e.blob).catch(() => null) : e.tela); if (!f) return; const k = Math.min(1, 1200 / Math.max(f.width, f.height)), c = novaTela(Math.round(f.width * k), Math.round(f.height * k), x => x.drawImage(f, 0, 0, Math.round(f.width * k), Math.round(f.height * k))), b = await new Promise(r => c.toBlob(r, 'image/webp', .82)); if (b && q.viva) fala(q, { k: 'imb', id, b: await para64(b) });
}
function chegaPrivada(m) { const p = RD.partes.get(String(m.id)); if (p && typeof m.b === 'string') poeChegou(String(m.id), p, new Blob([de64(m.b)], { type: 'image/webp' }), undefined, p.m.t + '/' + p.m.a); }

/* ---------- a ponte: só o mouse e o arraste ---------- */
const olhoDe = o => o && o.k === 'olho' ? o : null, soConta = () => visita() && !!mestreQ() && !!mestreQ().conta && mestreQ().viva;
/* o canal que pode perder, para quem não tem um: passa pela linha de quem faz a ponte. m já vem em texto */
const canalPonte = (linhaP, antes) => ({ get readyState() { const l = linhaP(); return l && !l.conta && l.viva ? 'open' : 'closed'; }, bufferedAmount: 0, send(t) { sopra(linhaP(), antes() + t + '}'); } });
const pontePor = q => canalPonte(() => RD.q.get(q.ponte), () => `{"k":"via","para":"${q.con}","m":`), ponteMinha = () => canalPonte(() => PT.q, () => '{"k":"v","m":');
function buscaPonte() {
  clearTimeout(PT.t); const m = mestreQ(); if (!soConta() || !m.dentro) return; if (PT.q) { if (!RD.gente.some(p => p.con === PT.q.con)) return PT.q.fecha(); if (PT.q.foi && !m.pt) { m.pt = 1; fala(m, { k: 'ponte', con: PT.q.con }); } return; } const p = RD.gente.find(p => p.papel === 'PLAYER' && p.con !== RD.eu && !p.nv && Date.now() - (PT.foi.get(p.con) || 0) > 300000); if (!p) return void (PT.t = setTimeout(buscaPonte, 60000)); PT.foi.set(p.con, Date.now());
  const q = PT.q = linha((l, o) => { if (o.k === 'v' && PT.q === l && soConta() && olhoDe(o.m)) chegaOlho(o.m); }, caiuPonte); q.i.onmessage = null; q.con = p.con; q.n = novoId(); setTimeout(() => { if (!q.viva) q.fecha('mudo'); }, 20000);
  q.pronta.then(() => { if (PT.q !== q || !soConta()) return q.fecha(); q.foi = 1; PT.foi.delete(q.con); buscaPonte(); OLHAR.foi = ''; });
  (async () => { await q.pc.setLocalDescription(await q.pc.createOffer()); await enderecos(q.pc); fala(m, { k: 'pon', para: q.con, n: q.n, of: q.pc.localDescription.sdp }); })().catch(() => q.fecha());
}
function caiuPonte(q) { if (PT.q !== q) return; PT.q = null; if (!soConta()) return; if (q.foi) { mestreQ().pt = 0; fala(mestreQ(), { k: 'ponte', con: '' }); } PT.t = setTimeout(buscaPonte, 3000); }
/* jogador: recado de ponte, que veio pelo mestre (é ele que diz de quem é) */
async function chegaPon(m) {
  if (m.re) { const q = PT.q; if (q && q.con === m.de && q.n === m.n && !q.re) { q.re = 1; q.pc.setRemoteDescription({ type: 'answer', sdp: m.re }).catch(() => q.fecha()); } return; }
  const de = limpaCod(m.de), eu = mestreQ(); if (!m.of || !de || !eu || eu.conta || PT.A.size > 5) return; const v = PT.A.get(de); if (v) { PT.A.delete(de); v.fecha(); }
  const q = linha((l, o) => { if (o.k === 'v' && olhoDe(o.m) && PT.A.get(de) === l) sopra(mestreQ(), JSON.stringify({ k: 'via', de, m: o.m })); }, l => { if (PT.A.get(de) === l) PT.A.delete(de); }); q.i.onmessage = null; PT.A.set(de, q); setTimeout(() => { if (!q.viva) q.fecha(); }, 20000);
  try { await q.pc.setRemoteDescription({ type: 'offer', sdp: m.of }); await q.pc.setLocalDescription(await q.pc.createAnswer()); await enderecos(q.pc); fala(mestreQ(), { k: 'pon', para: de, n: m.n, re: q.pc.localDescription.sdp }); } catch (e) { q.fecha(); }
}
/* mestre: leva o recado de um para o outro, dizendo de quem é */
function levaPon(q, m) { const d = RD.q.get(m.para), s = m.of || m.re; if (d && d.dentro && d !== q && typeof s === 'string' && s.length < 20000) fala(d, { k: 'pon', de: q.con, n: String(m.n || '').slice(0, 24), [m.of ? 'of' : 're']: s }); }
function fechaPontes() { clearTimeout(PT.t); const l = [...PT.A.values(), PT.q]; PT.q = null; PT.A.clear(); PT.foi.clear(); for (const q of l) if (q) q.fecha(); }
