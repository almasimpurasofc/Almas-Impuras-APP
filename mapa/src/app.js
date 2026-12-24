/* Mapa próprio · ligação com o aplicativo de ficha: conta (a mesma sessão da extensão, ext/conta.js), pasta "Tokens do APP" e dados 3D.
   O token de cada ficha é desenhado pelo criador do app (app/token.js, montado por build.py a partir de src/token.js). */
const APP = { m: null, uid: '', at: 0, erro: '', lendo: false }, FICHA = 'br.almasimpuras/ficha';
const doSite = u => new URL(u, location.href).href, CARGA = new Map(), carrega = u => { if (!CARGA.has(u)) CARGA.set(u, carga1(u)); return CARGA.get(u); }, carga1 = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(); s.onerror = () => { s.remove(); CARGA.delete(u); no(Error('Não consegui abrir ' + u)); }; document.head.append(s); });
const modConta = async () => APP.m || (APP.m = await import(doSite('ext/conta.js')));
const metaDaFicha = e => { if (!APP.m || !e.x) return undefined; try { return { [FICHA]: APP.m.fichaPara(JSON.parse(JSON.stringify(e.x)), e.app.uid === DAQUI ? '' : e.app.uid, Hs.eu) }; } catch (x) { console.error('ficha', x); return undefined; } };
/* fichas -> imagens da pasta. uid vazio = vieram por link, código ou arquivo (sem sincronizar) */
async function montaApp(L, uid) {
  const m = await modConta(); await carrega('app/token.js'); const ids = new Set(); let n = 0;
  for (const x of L) {
    const nome = m.nomeFicha(x), id = 'app:' + (x.id || chaveTxt(nome).replace(/\W+/g, '-')); ids.add(id); const v = [x.atualizado || 0, nome, x.camp, x.pasta, (x.foto || '').length, JSON.stringify(x.tkc || '').length, uid].join('|'), j = E.imagens.get(id); if (j && j.v === v && !j.fora) continue;
    let cv; try { cv = await fazToken({ ...x, f: x.f || {}, cls: x.cls || [] }).imagem(384); } catch (e) { console.error('token', e); continue; }
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/webp', .9)), { foto, tkc, ...dados } = x, tipo = m.tipoFicha(x), det = [m.classes(x), x.f.raca].filter(Boolean).join(' · ');
    registraImagem({ ...(j || {}), id, nome, camada: 'personagem', blob, anim: undefined, w: 384, h: 384, casas: (tkc && +tkc.cel) || 1, mini: mini(cv), etq: nome, criada: j ? j.criada : Date.now(), app: { fid: x.id, uid, tipo, camp: x.camp || '', pasta: x.pasta || '', det }, x: dados, v, fora: undefined }, true); n++;
    const t = TX.get(id); if (t) { TX.delete(id); if (t.t) gl.deleteTexture(t.t); } soltaAnim(id);
  }
  if (uid) for (const e of [...E.imagens.values()]) if (e.app && e.app.uid === uid && !ids.has(e.id)) apagaImagem(e.id); if (n) { docaUi(); suja(); if (AC.ger) gerente(); } filmes(L); return n;
}
/* ficha com token animado: o filme dele é gerado aqui uma vez, um por vez e sem travar o mapa, e guardado com a imagem */
let filmando = null;
function filmes(L) { return filmando = (filmando || Promise.resolve()).then(async () => { for (const x of L) { if (!x.tkc || !x.tkc.anim || x.tkc.pronta) continue; const id = 'app:' + (x.id || chaveTxt(APP.m.nomeFicha(x)).replace(/\W+/g, '-')), e = E.imagens.get(id); if (!e || e.anim || e.filme === e.v) continue; const v = e.v; let f = null; try { f = await fazToken({ ...x, f: x.f || {}, cls: x.cls || [] }).filme(384); } catch (r) { console.warn('token animado', r); } const j = E.imagens.get(id); if (!j || j.v !== v) continue; j.filme = v; if (f) j.anim = f; registraImagem(j, true); docaUi(); suja(); } }); }
async function puxaApp() {
  if (APP.lendo) return; APP.lendo = true; APP.erro = ''; try { const m = await modConta(), c = m.conta(); if (!c) return; const { B, uid } = await m.leConta(); APP.uid = uid; APP.at = Date.now(); guardaMesas(B); return await montaApp(m.fichasConta(B), uid); } catch (e) { APP.erro = navigator.onLine === false ? 'Sem internet. Os tokens que já vieram continuam aqui.' : e.message || 'Não consegui ler a conta.'; } finally { APP.lendo = false; if ($('#ctela')) contaJan(); }
}
async function contaJan() {
  let m; try { m = await modConta(); } catch (e) { return janela('<h2>Conta do aplicativo</h2><p>Esta montagem do mapa está sem a parte da conta.</p><div class="pes"><button class="bt cheio" data-fecha>Fechar</button></div>'); }
  const c = m.conta(), L = visiveis().filter(e => e.app), n = L.filter(e => c && e.app.uid === c.uid).length;
  janela(`<div id="ctela">${ORN}<h2>Conta do aplicativo</h2>${c ? `<p>Conectado como <b>${esc(c.email)}</b></p><p>${APP.lendo ? 'Lendo os personagens…' : `${n} ${n === 1 ? 'personagem está' : 'personagens estão'} em Personagens, na pasta Tokens do APP. O token colocado no mapa já entra com a ficha, e a vida, a mana e as condições vão e voltam sozinhas.`}</p>` : '<p>Entre com o e-mail e a senha do aplicativo. Os seus personagens aparecem em Personagens, na pasta Tokens do APP, com o token que você escolheu na ficha.</p>'}
    ${APP.erro ? `<p class="erro">${esc(APP.erro)}</p>` : ''}${c ? '<div class="pes">' + (c.app ? '' : '<button class="bt" id="csai">Sair da conta</button>') + '<button class="bt" id="cat">Atualizar</button>' + (E.sala ? '<button class="bt cheio" id="cver">Ver os tokens</button>' : '<button class="bt cheio" data-fecha>Pronto</button>') + '</div>' : '<form id="cf"><input type="email" class="largo" id="ce" placeholder="E-mail" autocomplete="username" required><input type="password" class="largo" id="cs" placeholder="Senha" autocomplete="current-password" required><div class="pes"><button class="bt" type="button" data-fecha>Agora não</button><button class="bt cheio">Entrar</button></div></form>'}
    <details><summary>Trazer uma ficha sem a conta</summary><p>Cole o link ou o código de compartilhar, ou abra o arquivo .json do aplicativo. O arquivo traz a foto e o token; o link não.</p><textarea id="cl" placeholder="Link ou código"></textarea><div class="pes"><label class="bt arq">Abrir .json<input type="file" id="cj" accept=".json,application/json" hidden></label><button class="bt" id="ck">Trazer</button></div></details></div>`, j => {
    const erro = t => { APP.erro = t; contaJan(); }, tras = async t => { try { const r = await m.leTexto(t), l = [].concat(r.fichas || r); const k = l.filter(x => x && x.f); if (!k.length) throw Error('Não achei uma ficha aqui.'); await montaApp(k, ''); APP.erro = ''; if (E.sala) mostraApp(); else fechaJanela(); avisa(k.length === 1 ? 'Ficha trazida' : k.length + ' fichas trazidas'); } catch (e) { erro(e.message || 'Não consegui ler.'); } };
    $('#ck', j).onclick = () => tras($('#cl').value.trim()); $('#cj', j).onchange = async e => { const f = e.target.files[0]; if (f) tras(await f.text()); };
    if (c) { $('#cat', j).onclick = () => { puxaApp(); contaJan(); }; if (E.sala) $('#cver', j).onclick = mostraApp; if (!c.app) $('#csai', j).onclick = async () => { try { await m.sai(); } catch (e) { return erro('Não consegui sair: ' + e.message); } for (const e of L) if (e.app.uid === c.uid) apagaImagem(e.id); APP.erro = ''; APP.uid = ''; guardaMesas(null); contaJan(); }; }
    else $('#cf', j).onsubmit = async e => { e.preventDefault(); const b = $('#cf .cheio'), em = $('#ce').value.trim(), se = $('#cs').value; b.disabled = true; b.textContent = 'Entrando…'; try { await m.entra(em, se); APP.erro = ''; contaJan(); await puxaApp(); } catch (x) { const k = x.code || ''; erro(/invalid-credential|wrong-password|user-not-found/.test(k) ? 'E-mail ou senha incorretos.' : /too-many/.test(k) ? 'Muitas tentativas. Espere um pouco.' : /network|fetch|import/i.test(k + x.message) ? 'Esta página não alcança o serviço de contas. Use o arquivo .json, aqui embaixo.' : x.message); } };
  });
}
function mostraApp() { fechaJanela(); AC.busca = null; AC.col = 'todas'; U.aba = 'personagem'; U.doca = true; AC.abertas.add('app'); docaUi(); $('#doca [data-pasta=app]')?.scrollIntoView({ inline: 'start', block: 'nearest' }); }
/* dentro do aplicativo e sem conta: as fichas deste aparelho, direto do banco dele. Não sincronizam com o token (isso é da conta) */
const DAQUI = 'aqui';
async function puxaDaqui() { if (!NO_APP || APP.lendo || temConta()) return; const B = lerLocal('ai-fichas', null); if (!B || !B.fichas) return; APP.lendo = true; try { const m = await modConta(); guardaMesas(B); await montaApp(m.fichasConta(B), DAQUI); } catch (e) { console.warn('fichas daqui', e); } finally { APP.lendo = false; } }
const refazApp = (ms = 15000) => { if (temConta()) { if (Date.now() - APP.at > ms) puxaApp(); } else puxaDaqui(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && !V.pausa && (APP.uid || NO_APP)) refazApp(60000); });
addEventListener('storage', e => { if (e.key === 'ai-obr:conta' && NO_APP && window.pronto) { APP.at = 0; inicioSe(); refazApp(); } });
/* com conta neste aparelho (ou tokens já trazidos), a ligação fica pronta desde o começo */
function ligaApp() { let c = null; try { c = localStorage.getItem('ai-obr:conta'); } catch (e) { /* sem espaço */ } if (c) puxaApp(); else if (NO_APP && lerLocal('ai-fichas', null)) puxaDaqui(); else if (visiveis().some(e => e.app)) modConta().catch(() => {}); }
