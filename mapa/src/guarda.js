/* Mapa próprio · as salas do mestre na conta dele (pedido do dono): abrem em outro aparelho com cenas, imagens, notas e o que está escondido.
   users/{uid}/mapaSalas/{sala} = cabeça pequena {nome, at, n, mb, capa, z, p: [pedaços], v: versão, ap: aparelho, vez: {ap, at}, larga, x: apagada}; …/partes = a sala e as imagens,
   até 900 KB cada. Só o dono lê (regra users/{uid}/{resto=**}); nada aqui vai aos jogadores, para eles é nuvem.js.
   s.conta = {v, m, b, im, uid}: v = versão que os dois lados tinham em comum, m = s.mod daquela hora, b = resumo (hash) da sala e de cada cena naquela versão, im = imagens que estão lá.
   s.pre = imagens que já subiram inteiras numa tentativa que não terminou (a rede caiu): a próxima aproveita, em vez de mandar tudo de novo e deixar pedaços soltos na conta.
   Os dois lados mudaram: vale a comparação com b. Cena mudada em um só lado, fica a mudada; nos dois, a mais nova, e a outra vira uma cena a mais. Nada se perde calado.
   Uma sala fica aberta em um aparelho só: quem abre depois pede a vez, e o outro guarda e sai. */
const GC = { lista: null, at: 0, vai: null, t: 0, desde: 0, off: null, erro: '', fila: null }, CONTA_MAX = 200e6, LOTE_CO = 4;
const meuAp = () => { let a = guardado('mapa:aparelho', ''); if (!a) guardar('mapa:aparelho', a = novoId()); return a; };
const naConta = () => guardado('mapa:naconta', true) && (window.SINAL ? !!window.SINAL.salas : temConta());
async function gcS() { const S = await acheSinal(); if (!S.salas) throw new Error('sem salas'); return S; }
const ordenado = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v));
const resumo = o => { const t = ordenado(o) || ''; let a = 0x811c9dc5, b = 5381; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36); };
const resCena = c => { const { cam, mini, ...o } = c; return resumo(o); }, resSala = s => resumo(Object.fromEntries(['nome', 'capa', 'mesa', 'sistema', 'diag', 'dados', 'livre', 'por', 'deixa', 'barra', 'rede'].map(k => [k, s[k]])));
const chaveSala = s => (s.rid ? 'mapa:sala' : 'mapa:sala:' + s.id), idSala = s => s.hid || s.rid || 'mapa:' + s.id, dadosSala = s => (s === E.sala ? Hs.sala : guardado(chaveSala(s), {})) || {};
/* tudo o que a sala tem, menos as imagens. O que é só deste aparelho fica de fora */
function pacoteSala(s) {
  const { nuvem, conta, uid, mod, apagada, online, rid, pre, ...o } = s, cenas = cenasDaSala(s).map(embala), ids = new Set(); o.hid = idSala(s); if (nuvem) o.nv = nuvem.fech ? 2 : 1;
  for (const c of cenas) for (const i of c.itens) { if (i.im) ids.add(i.im); for (const x of i.ims || []) ids.add(x.im || x); if (i.lembra) ids.add(i.lembra); } for (const id of [...ids]) { const e = E.imagens.get(id), m = e && e.modelo; if (m && m.i) for (const i of [m.i, ...(m.p || [])]) if (i && i.im) ids.add(i.im); }
  return { v: 1, sala: o, hs: dadosSala(s), cenas, ims: [...ids].filter(id => { const e = E.imagens.get(id); return e && !e.fixa; }) };
}
const resumos = p => ({ s: resSala(p.sala), h: resumo(p.hs), c: Object.fromEntries(p.cenas.map(c => [c.id, resCena(c)])) });
const metaIm = e => { const { blob, anim, tela, url, rede, nc, ...m } = e; return m; }, tamIm = e => (e.blob ? e.blob.size : 0) + '/' + (e.anim ? e.anim.size : 0), verIm = e => (e.nc && e.nc.s === tamIm(e) ? e.nc.v : tamIm(e));
const partesDe = im => Object.values(im || {}).flatMap(i => (i.l ? nomesDe(i) : [])), pesoDe = im => Object.values(im || {}).reduce((t, i) => t + (i.l || []).reduce((a, x) => a + x.n, 0), 0);

/* ---------- guardar ---------- */
function mexeu(s = E.sala) { if (!s || s.online) return; s.mod = Date.now(); if (s === E.sala || !naConta()) return agendaConta(); clearTimeout(mexeu.t); mexeu.t = setTimeout(sincSalas, 3000); }
function agendaConta(ja) { if (!E.sala || visita() || !naConta()) return; const a = Date.now(); if (!GC.desde) GC.desde = a; clearTimeout(GC.t); GC.t = setTimeout(() => { GC.desde = 0; if (E.sala) guardaConta(E.sala); }, ja ? 0 : Math.max(500, Math.min(20000, GC.desde + 90000 - a))); }
/* uma sala por vez */
const guardaConta = s => (GC.fila = (GC.fila || Promise.resolve()).then(() => guardaUma(s)).then(() => { GC.erro = ''; return true; }, e => { console.warn('conta', e); GC.erro = e.code === 'permission-denied' ? 'nao' : 'erro'; return false; }));
async function guardaUma(s, vez = 0) {
  if (!naConta() || !SL.l.includes(s)) return; const S = await gcS(), eu = S.uid(); if (s.conta && s.conta.uid && s.conta.uid !== eu) return;   // sala de outra conta deste aparelho
  if (s === E.sala) gravaLembrados(); const mod = s.mod || 1, p = pacoteSala(s), R = resumos(p); if (s.conta && s.conta.m === mod) return; if (s.conta && !s.conta.falta && JSON.stringify(R) === JSON.stringify(s.conta.b)) { s.conta.m = mod; gravaSala(s); return; }
  const h = await S.salas.le(s.id), v0 = (s.conta || {}).v || ''; if (h && !h.x && h.v !== v0) { await junta(S, s, h); if (vez < 3) return guardaUma(s, vez + 1); throw new Error('conflito'); }
  /* imagens novas; o que passar do limite da conta fica marcado (falta) */
  const im = { ...((s.conta || {}).im || {}) }, fora = [], outras = (GC.lista || []).reduce((t, x) => t + (x.id !== s.id && !x.x ? (x.mb || 0) * 1e6 : 0), 0); let falta = 0; if (h && h.x) { for (const k in im) delete im[k]; delete s.pre; } const pre = s.pre = s.pre || {};
  for (const k in im) if (!p.ims.includes(k)) { if (im[k].l) fora.push(...nomesDe(im[k])); delete im[k]; }
  for (const id of p.ims) {
    const e = E.imagens.get(id), a = im[id]; if (!e) continue; if (!e.blob && !e.tela && !e.anim) { im[id] = { ...a, m: metaIm(e) }; continue; } const v = verIm(e); if (a && a.l && a.v === v) { a.m = metaIm(e); continue; } if (pre[id] && pre[id].v === v) { if (a && a.l) fora.push(...nomesDe(a)); im[id] = { ...pre[id], m: metaIm(e) }; continue; }
    const bl = [await leve(e), e.anim && e.anim.size <= ANIM_MAX ? e.anim : null], n = bl.reduce((t, b) => t + (b ? b.size : 0), 0); if (a && a.l) fora.push(...nomesDe(a)); im[id] = { v, m: metaIm(e) }; if (!n) continue; if (outras + pesoDe(im) + n > CONTA_MAX) { falta++; continue; }
    const i = { k: novoId(), v, m: metaIm(e), l: [] }; for (const [q, b] of bl.entries()) if (b) { i.l.push({ a: q, n: b.size, tipo: b.type, p: Math.ceil(b.size / PEDACO) }); for (const [k, u] of pedacos(new Uint8Array(await b.arrayBuffer())).entries()) await S.salas.sobe(s.id, `${i.k}_${q}_${k}`, u).catch(x => { S.salas.tira(s.id, nomesDe(i)).catch(() => { }); throw x; }); } im[id] = i; if (pre[id]) fora.push(...nomesDe(pre[id])); pre[id] = i; gravaSala(s);
  }
  const [u, z] = await comprime(JSON.stringify({ ...p, ims: im })), k = novoId(), l = pedacos(u).map((b, i) => ['c' + k + '_' + i, b]), v = novoId(), at = Date.now(); for (const [id, b] of l) await S.salas.sobe(s.id, id, b);
  const cab = { nome: String(s.nome).slice(0, 60), at, n: p.cenas.length, mb: Math.round((pesoDe(im) + u.length) / 1e4) / 100, capa: await capaLeve(s), z, p: l.map(x => x[0]), v, ap: meuAp(), falta, sis: s.sistema || '', uso: s.uso || at, mesa: s.mesa || '', vez: s === E.sala ? { ap: meuAp(), at } : null };
  if (!await S.salas.poe(s.id, cab, h && !h.x ? h.v : '')) { await S.salas.tira(s.id, l.map(x => x[0])); if (vez < 3) return guardaUma(s, vez + 1); throw new Error('conflito'); }
  s.conta = { v, m: mod, b: R, im, uid: eu, at, ...(falta ? { falta } : {}) }; for (const k in pre) if (!im[k] || im[k].k !== pre[k].k) fora.push(...nomesDe(pre[k])); delete s.pre; gravaSala(s); anotaLista({ ...cab, id: s.id }); const velho = [...((h && h.p) || []), ...fora]; if (velho.length) S.salas.tira(s.id, velho).catch(e => console.warn('conta', e)); if (s === E.sala && !GC.off) vigiaVez(S, s); if ((s.mod || 1) !== mod) agendaConta();
}
async function capaLeve(s) { const c = s.capa || (s === E.sala && !E.casa && tiraFoto(400, 175)) || capaDe(s); if (!c) return ''; try { const i = new Image(); i.src = c; await i.decode(); const k = Math.max(400 / i.naturalWidth, 175 / i.naturalHeight), w = 400 / k, h = 175 / k; return novaTela(400, 175, x => { x.imageSmoothingQuality = 'high'; x.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) / 2, w, h, 0, 0, 400, 175); }).toDataURL('image/webp', .7); } catch (e) { return ''; } }
function anotaLista(h) { if (!GC.lista) return; GC.lista = GC.lista.filter(x => x.id !== h.id).concat(h); inicioSe(); }

/* ---------- trazer ---------- */
async function abreGuardada(S, id, h) { const l = await Promise.all((h.p || []).map(p => S.salas.parte(id, p))); if (!l.length || l.some(b => !b)) throw new Error('mudou'); const u = new Uint8Array(l.reduce((t, b) => t + b.length, 0)); let i = 0; for (const b of l) { u.set(b, i); i += b.length; } const d = await desaperta(u, h.z); if (!d || !d.sala || !Array.isArray(d.cenas)) throw new Error('vazia'); return d; }
const poeCenaDe = (s, c) => { const n = desembala({ ...c, sala: s.id }), i = E.cenas.findIndex(x => x.id === n.id); if (i < 0) E.cenas.push(n); else E.cenas[i] = n; pede('cenas', 'readwrite', l => l.put(embala(n))); }, tiraCena = id => { E.cenas = E.cenas.filter(c => c.id !== id); pede('cenas', 'readwrite', l => l.delete(id)); };
/* junta o que está na conta com o que está aqui */
async function junta(S, s, h) {
  const r = await abreGuardada(S, s.id, h), L = pacoteSala(s), a = resumos(L), z = resumos(r), b = (s.conta || {}).b || { c: {} }, nova = !L.cenas.length && !s.conta, deLa = nova || h.at > (s.mod || 1), aberta = s === E.sala ? E.cena.id : '';
  const vale = (l, r, b) => (l === r ? 0 : l === b ? 1 : r === b ? 0 : deLa ? 1 : 0);   // 1 = o da conta
  if (nova || vale(a.s, z.s, b.s)) { const { nv, ...o } = r.sala, e = s === E.sala; for (const k of ['nome', 'capa', 'mesa', 'sistema', 'diag', 'dados', 'livre', 'por', 'deixa', 'barra', 'rede', 'criada', 'hid', ...(e ? [] : ['aberta', 'cena', 'auto', 'uso'])]) if (o[k] === undefined) delete s[k]; else s[k] = o[k]; }
  if (a.h !== z.h && a.h !== b.h && z.h !== b.h) poeDados(s, deLa ? { ...L.hs, ...r.hs } : { ...r.hs, ...L.hs }); else if (nova || vale(a.h, z.h, b.h)) poeDados(s, r.hs);
  for (const c of r.cenas) { const l = a.c[c.id], q = z.c[c.id], o = b.c[c.id]; if (!l) { if (o !== q) poeCenaDe(s, c); continue; } if (l === q || q === o) continue; const outra = x => poeCenaDe(s, { ...x, id: novoId(), nome: x.nome + ' (outro aparelho)' }); if (l === o && c.id !== aberta) poeCenaDe(s, c); else if (deLa && c.id !== aberta) { outra(L.cenas.find(x => x.id === c.id)); poeCenaDe(s, c); } else outra(c); }
  for (const id in a.c) if (!z.c[id] && a.c[id] === b.c[id] && id !== aberta) tiraCena(id);
  for (const id in r.ims) if (!E.imagens.has(id) && r.ims[id].m) registraImagem({ ...r.ims[id].m, id }, true); s.nuvem = r.sala.nv || s.nuvem ? { im: {}, rel: 1, ...(r.sala.nv === 2 && !s.aberta ? { fech: 1 } : {}) } : undefined; if (!s.nuvem) delete s.nuvem;
  const igual = JSON.stringify(resumos(pacoteSala(s))) === JSON.stringify(z); s.conta = { v: h.v, m: igual ? s.mod || 1 : 0, b: z, im: r.ims, uid: S.uid(), at: h.at, ...(h.falta ? { falta: h.falta } : {}) }; gravaSala(s);
}
function poeDados(s, d) { if (s === E.sala) Hs.sala = d; guardar(chaveSala(s), d); }
/* as imagens que faltam neste aparelho: primeiro as da cena que vai abrir; o resto chega depois */
const semArq = id => { const e = E.imagens.get(id); return !e || (!e.blob && !e.tela && !e.anim); };
async function trazIms(S, s, ids, anda) {
  const im = (s.conta || {}).im || {}, L = ids.filter(id => im[id] && im[id].l && semArq(id)), tot = L.reduce((t, id) => t + im[id].l.reduce((a, x) => a + x.p, 0), 0) || 1; let f = 0;
  await Promise.all(Array.from({ length: LOTE_CO }, async () => { for (let id; (id = L.shift());) { const i = im[id], e = { ...i.m, id }; for (const a of i.l) { const b = []; for (let k = 0; k < a.p; k++) { const u = await S.salas.parte(s.id, `${i.k}_${a.a}_${k}`); if (!u) throw new Error('falta'); b.push(u); if (anda) anda(++f / tot); } e[a.a ? 'anim' : 'blob'] = new Blob(b, { type: tipoIm(a.tipo) }); } e.nc = { v: i.v, s: tamIm(e) }; if (semArq(id)) { registraImagem(e, true); soltaTex(id); soltaAnim(id); suja(); } } }));
}
const soltaTex = id => { const t = TX.get(id); if (t && t.t) gl.deleteTexture(t.t); TX.delete(id); };
/* abrir uma sala da conta: pede a vez, junta o que houver de novo e só então entra. Sem internet, vale o que está aqui */
async function chegaSala(s, id = s.id) {
  if (!naConta() || (s && s === E.sala)) return s && entraSala(s); if (chegaSala.vai) return; chegaSala.vai = true; const nome = s ? s.nome : ((GC.lista || []).find(x => x.id === id) || {}).nome || 'Sala'; let largou = false, S;
  const tela = setTimeout(() => janela(`<h2>${esc(nome)}</h2><p id="gct">Procurando na sua conta…</p><div class="gcb"><i id="gcb"></i></div><div class="pes">${s ? '<button class="bt" id="gcs">Abrir como está aqui</button>' : '<button class="bt" id="gcs">Cancelar</button>'}</div>`, j => { $('#gcs', j).onclick = () => { largou = true; fechaJanela(); acabou(); }; }), 500), anda = v => { const b = $('#gcb'); if (b) { b.style.scale = `${v} 1`; $('#gct').textContent = 'Trazendo as imagens…'; } };
  let acabou; const fim = new Promise(ok => { acabou = ok; }), prazo = (p, ms) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error('demorou')), ms))]);
  const faz = async () => {
    S = await prazo(gcS(), 7000); if (GC.fila) await prazo(GC.fila, 15000).catch(() => { }); let h = await prazo(S.salas.le(id), 7000); if (largou) return; if (s && s.conta && s.conta.uid && s.conta.uid !== S.uid()) return;
    if (!h || h.x) { if (!s) throw new Error('some'); return; } const eu = meuAp(), v = h.vez;
    if (!v || v.ap !== eu || v.fim) { if (s && s.nuvem && h.ap !== eu) s.nuvem.rel = 1; await S.salas.campo(id, { larga: '', vez: { ap: eu, at: Date.now() } }); if (v && !v.fim) { for (let k = 0; k < 10 && !largou; k++) { await dorme(500); h = await S.salas.le(id) || h; if (h.larga === v.ap || k > 7) break; } } }
    if (largou) return; if (!s) { s = { id, nome, criada: Date.now(), uso: Date.now(), mod: 1 }; } if (h.v !== (s.conta || {}).v) { await junta(S, s, h); if (!SL.l.includes(s)) { SL.l.push(s); gravaSala(s); } }
    const c = cenasDaSala(s).find(c => c.id === s.cena) || cenasDaSala(s)[0], ids = c ? [...c.itens.values()].flatMap(i => [i.im, ...(i.ims || []).map(x => x.im || x)]).filter(Boolean) : []; await trazIms(S, s, [...new Set(ids)], anda);
  };
  await Promise.race([faz().catch(e => { console.warn('conta', e); if (!largou) avisa(!s ? 'Não consegui trazer a sala agora. Tente de novo com internet' : s.conta ? 'Sem ligação com a sua conta: abri como está neste aparelho' : ''); }), fim]);
  clearTimeout(tela); chegaSala.vai = false; if ($('#gct')) fechaJanela(); if (!s || !SL.l.includes(s) || (E.sala && !E.casa) || (largou && !s.conta && !cenasDaSala(s).length)) return inicioSe(); entraSala(s); if (S && !largou) { vigiaVez(S, s); trazIms(S, s, Object.keys((s.conta || {}).im || {})).catch(e => console.warn('conta', e)); }
}
/* a sala foi aberta em outro aparelho: guardo o que falta e saio dela */
function vigiaVez(S, s) { soltaVez(); let foi = false; GC.off = S.salas.ouve(s.id, h => { if (!h || !h.vez || !h.vez.ap || h.vez.ap === meuAp() || foi || E.sala !== s) return; foi = true; perdeSala(S, s); }, e => console.warn('conta', e)); }
function soltaVez() { if (GC.off) GC.off(); GC.off = null; }
/* saí dela: guardo e deixo a vez livre */
function deixaSala(s) { soltaVez(); clearTimeout(GC.t); GC.desde = 0; if (!naConta() || s.online || s.apagada) return; guardaConta(s).then(async ok => { if (!ok || E.sala === s || !s.conta) return; const S = await gcS(), h = await S.salas.le(s.id); if (h && h.vez && h.vez.ap === meuAp() && E.sala !== s) await S.salas.campo(s.id, { vez: { ...h.vez, fim: 1 } }); }).catch(e => console.warn('conta', e)); }
async function perdeSala(S, s) { soltaVez(); if (RD.papel) fechaRede(true); const ab = s.aberta; saiSala(); s.aberta = ab; gravaSala(s); janela('<h2>Aberta em outro aparelho</h2><p>Você abriu esta sala em outro lugar. O que foi feito aqui já está indo para lá, e os jogadores continuam nela.</p><div class="pes"><button class="bt cheio" data-fecha>Certo</button></div>'); await guardaConta(s); S.salas.campo(s.id, { larga: meuAp() }).catch(() => { }); }

/* ---------- início ---------- */
/* lê a lista, apaga aqui o que foi apagado lá e manda o que ainda não subiu */
async function sincSalas(forca) {
  if (!naConta() || GC.vai) return; if (!forca && Date.now() - GC.at < 60000 && !SL.l.some(sujaSala)) return; GC.vai = true;
  try {
    const S = await gcS(), eu = S.uid(); GC.lista = await S.salas.lista(); GC.at = Date.now(); for (const h of GC.lista) if (h.x) { const s = SL.l.find(s => s.id === h.id); if (s && s !== E.sala && s.conta && s.conta.uid === eu && !sujaSala(s)) apagaLocal(s); } await tiraVaziasConta(S); inicioSe();
    for (const s of [...SL.l].sort((a, b) => (b.uso || 0) - (a.uso || 0))) if (s !== E.sala && sujaSala(s) && noInicio()) await guardaConta(s);
  } catch (e) { console.warn('conta', e); GC.erro = 'erro'; } finally { GC.vai = false; }
}
/* até a 0.49.0, tocar numa Mana primordial na ficha criava aqui uma sala "Mesa" ligada ao nome do elemento. As que ficaram vazias saem sozinhas,
   deste aparelho e da conta; com qualquer coisa dentro (ou com outro nome, capa ou aberta aos jogadores), a sala fica e só perde a ligação */
const DEMANA = new Set(['Ar', 'Fogo', 'Terra', 'Água', 'Eletricidade', 'Luz', 'Trevas', 'Criação', 'Sem Mana']);
const nadaDentro = (s, cenas) => s.nome === 'Mesa' && !s.capa && !s.aberta && cenas.length < 2 && cenas.every(c => !(c.itens instanceof Map ? c.itens.size : (c.itens || []).length));
function tiraVazias() { for (const s of [...SL.l]) if (DEMANA.has(s.mesa) && s !== E.sala) { if (nadaDentro(s, cenasDaSala(s))) apagaLocal(s); else { delete s.mesa; mexeu(s); gravaSala(s); } } }
async function tiraVaziasConta(S) { for (const h of GC.lista.filter(h => !h.x && DEMANA.has(h.mesa) && h.nome === 'Mesa' && !SL.l.some(s => s.id === h.id))) { const r = await abreGuardada(S, h.id, h).catch(() => null); if (r && nadaDentro(r.sala, r.cenas)) await apagaDaConta(h.id); } }
const sujaSala = s => !s.conta || s.conta.m !== (s.mod || 1);
function apagaLocal(s) { for (const c of cenasDaSala(s)) { pede('cenas', 'readwrite', l => l.delete(c.id)); pede('explorado', 'readwrite', l => l.delete(c.id)); } E.cenas = E.cenas.filter(c => c.sala !== s.id); SL.l = SL.l.filter(x => x !== s); pede('salas', 'readwrite', l => l.delete(s.id)); try { localStorage.removeItem(chaveSala(s)); } catch (x) { /* sem espaço */ } }
/* apagada pelo mestre: some de todos os aparelhos dele */
async function apagaDaConta(id) { if (!naConta()) return; try { const S = await gcS(), h = await S.salas.le(id); if (!h || h.x) return; const r = await abreGuardada(S, id, h).catch(() => null); await S.salas.poe(id, { x: true, at: Date.now(), nome: h.nome || '' }, null); await S.salas.tira(id, [...(h.p || []), ...partesDe(r && r.ims)]); if (GC.lista) GC.lista = GC.lista.filter(x => x.id !== id); inicioSe(); } catch (e) { console.warn('conta', e); } }
const soNaConta = () => (GC.lista || []).filter(h => !h.x && !SL.l.some(s => s.id === h.id)).sort((a, b) => (b.uso || 0) - (a.uso || 0));
const cartaoConta = h => `<div class="sala conta"><button type="button" data-salac="${esc(h.id)}"${/^data:image\/webp;base64,[\w+/=]+$/.test(h.capa || '') ? ` style="background-image:url(${h.capa})"` : ''} aria-label="Trazer a sala ${esc(h.nome)}">${h.capa ? '' : ORN}<span><b>${esc(h.nome)}</b><small>${+h.n || 0} ${h.n === 1 ? 'cena' : 'cenas'} · Na sua conta</small></span></button></div>`;
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (E.sala && GC.desde) agendaConta(true); } else if (noInicio()) sincSalas(); });
/* quadro da janela Armazenamento */
function contaHtml() { if (window.SINAL ? !window.SINAL.salas : !temConta()) return ''; const L = (GC.lista || []).filter(h => !h.x), mb = L.reduce((t, h) => t + (h.mb || 0), 0), f = L.reduce((t, h) => t + (h.falta || 0), 0); return `<h3>Na sua conta</h3><label><span>Guardar as minhas salas na conta<small>Para abrir em outro aparelho, com tudo. Só você lê</small></span><input type="checkbox" id="egc"${guardado('mapa:naconta', true) ? ' checked' : ''}></label>${GC.lista && naConta() ? `<table><tr><td>Salas guardadas</td><td>${L.length}</td></tr><tr><td>Espaço</td><td>${mb.toFixed(1).replace('.', ',')} de ${CONTA_MAX / 1e6} MB</td></tr></table>${f ? `<p class="nota-v">${f === 1 ? 'Uma imagem não coube' : f + ' imagens não couberam'}. O arquivo da sala leva todas.</p>` : ''}` : ''}${GC.erro && naConta() ? '<p class="nota-v">Não consegui guardar agora. Tento de novo sozinho.</p>' : ''}`; }

/* ---------- arquivo da sala: tudo, com as imagens como foram enviadas ---------- */
const MARCA_A = 'ALMASALA1', imBoa = t => (/^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(t || '') ? t : '');
async function salaArquivo(s) {
  avisa('Preparando o arquivo…'); if (s === E.sala) gravaLembrados(); const p = pacoteSala(s), ims = {}, bl = []; if (s.conta && naConta() && p.ims.some(semArq)) await gcS().then(S => trazIms(S, s, p.ims)).catch(() => { });
  for (const id of p.ims) { const e = E.imagens.get(id), l = []; for (const [k, b] of [['blob', e.blob || (e.tela && await leve(e))], ['anim', e.anim]]) if (b) { l.push([k, b.size, b.type]); bl.push(b); } ims[id] = { m: metaIm(e), l }; } delete p.sala.nv; delete p.sala.rede; delete p.sala.aberta; delete p.sala.deixa; delete p.sala.barra;
  const [u, z] = await comprime(JSON.stringify({ ...p, ims })), cab = new Uint8Array(14); cab.set(new TextEncoder().encode(MARCA_A)); cab[9] = z; new DataView(cab.buffer).setUint32(10, u.length); const arq = new Blob([cab, u, ...bl], { type: 'application/octet-stream' }), nome = (s.nome.replace(/[^\wÀ-ÿ -]/g, '').trim() || 'Sala') + '.almasala';
  const C = (EMBUTIDO ? parent : window).Capacitor, P = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins;
  if (P && P.Filesystem) {   // Android: em pedaços, para não encher a memória
    try { const path = 'Almas Impuras/' + nome, T = 3e6; let uri = ''; for (let i = 0; i < arq.size; i += T) { const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(arq.slice(i, i + T)); }); if (i) await P.Filesystem.appendFile({ path, data, directory: 'DOCUMENTS' }); else uri = (await P.Filesystem.writeFile({ path, data, directory: 'DOCUMENTS', recursive: true })).uri; } avisa('Salvo em Documentos, na pasta Almas Impuras', P.Share ? 'Enviar' : '', () => P.Share.share({ title: nome, files: [uri] }).catch(() => { })); } catch (e) { console.warn('arquivo', e); avisa('Não consegui salvar o arquivo'); } return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(arq); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
/* sempre entra como sala nova: nada do que está aqui é trocado */
async function trazArquivo(arq) {
  try {
    const cab = new Uint8Array(await arq.slice(0, 14).arrayBuffer()); if (new TextDecoder().decode(cab.subarray(0, 9)) !== MARCA_A) throw new Error('Este arquivo não é de uma sala do mapa'); const n = new DataView(cab.buffer).getUint32(10), r = await desaperta(new Uint8Array(await arq.slice(14, 14 + n).arrayBuffer()), cab[9]); if (!r.sala || !Array.isArray(r.cenas)) throw new Error('O arquivo está incompleto'); let o = 14 + n; for (const id in r.ims) for (const [, t] of r.ims[id].l) o += t; if (o > arq.size) throw new Error('O arquivo está incompleto'); o = 14 + n;
    for (const id in r.ims) { const m = r.ims[id].m; if (!/^[\w:. À-ÿ-]{1,140}$/.test(id) || !m || !numero(m.w) || !numero(m.h) || !NIVEL.hasOwnProperty(m.camada)) throw new Error('imagem'); const e = { ...limpoTopo(m), id, mini: imBoa(m.mini) }; for (const [k, t, tipo] of r.ims[id].l) { const b = arq.slice(o, o + t, tipoIm(tipo)); o += t; if (k === 'blob' || k === 'anim') e[k] = new Blob([await b.arrayBuffer()], { type: b.type }); } if (semArq(id)) registraImagem(e, true); } r.sala.capa = imBoa(r.sala.capa); r.sala.auto = imBoa(r.sala.auto); for (const c of r.cenas) Object.assign(c, limpoTopo(c), { mini: imBoa(c.mini), itens: (c.itens || []).map(i => i && itemBom(i, i.id)).filter(Boolean) });
    const { id, nome, hid, rid, criada, uso, mesa, cena, conta, nuvem, ...x } = r.sala, s = novaSala(String(nome || 'Sala').slice(0, 60), x); poeDados(s, r.hs || {}); for (const c of r.cenas) { const v = novoId(); if (c.id === cena) s.cena = v; poeCenaDe(s, { ...c, id: v }); } mexeu(s); gravaSala(s); inicio(); avisa('Sala trazida: ' + s.nome); return s;
  } catch (e) { console.warn('arquivo', e); avisa(/^(Este|O arquivo)/.test(e.message) ? e.message : 'Não consegui abrir este arquivo'); }
}
