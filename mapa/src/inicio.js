/* Mapa próprio · início: salas em que a pessoa mestra (deste aparelho) e mesas em que ela joga (da conta do aplicativo).
   sala = {id, nome, capa (imagem enviada), auto (foto da última cena), cena (id da última aberta), mesa (id da mesa do aplicativo), criada, uso}, na loja 'salas'.
   Cada cena tem sala:<id>. A sala aberta é E.sala; no início ela é null, a extensão fica desligada e o mapa não desenha.
   Endereço: #sala=<id> abre direto naquela sala; #sala, na última. */
const SL = { l: [], aba: 'mestre', mesas: lerLocal('mapa:mesas', null) }, ARTES = ['calliope', 'amalia', 'eli', 'zinnie', 'dorn', 'caelrion'];
const gravaSala = s => pede('salas', 'readwrite', l => l.put(s)), cenasDaSala = (s = E.sala) => s ? E.cenas.filter(c => c.sala === s.id) : [];
const endereco = (h, novo) => { try { history[novo ? 'pushState' : 'replaceState'](null, '', h || location.pathname + location.search); } catch (e) { /* página sem endereço próprio */ } };
const quando = t => { if (!t) return ''; const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'hoje' : d < 2 ? 'ontem' : d < 30 ? `há ${d} dias` : new Date(t).toLocaleDateString('pt-BR'); };
const capaDe = s => s.capa || s.auto || (cenasDaSala(s).find(c => c.mini) || {}).mini || '';
const novaSala = (nome, x) => { const s = { id: novoId(), nome, criada: Date.now(), uso: Date.now(), ...x }; SL.l.push(s); gravaSala(s); return s; };

function entraSala(s, semEndereco) {
  tiraSai();  if (E.sala) saiSala(true); E.sala = s; s.uso = Date.now(); E.papel = 'mestre'; Ferr.nome = 'mover'; if (!semEndereco) endereco('#sala=' + s.id, true);
  Hs.salaId = s.rid || 'mapa:' + s.id; Hs.sala = guardado(s.rid ? 'mapa:sala' : 'mapa:sala:' + s.id, {}); $('#inicio').hidden = true; fechaJanela(); const L = cenasDaSala(s), c = L.find(c => c.id === s.cena) || L[0];
  if (c) abreCena(c); else { abreCena(cenaVazia('Cena 1')); enquadra(); U.aba = 'mapa'; U.doca = true; } mede(); docaUi(); desenhaUi(); gravaSala(s); ligaExtensao();
}
/* voltar para a casinha: a mesa encolhe até o cartão dela enquanto o início chega. Só uma foto se move (transform, clip-path e opacity) */
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function fotoTela() { try { if (!window.pronto || !gl || !P.img || document.hidden || V.teste) return null; pinta(performance.now()); const c = novaTela(innerWidth, innerHeight, x => x.drawImage(tela, 0, 0, innerWidth, innerHeight)); c.id = 'sai'; return c; } catch (e) { return null; } }
function tiraSai() { const d = $('#sai'); if (d) d.remove(); $('#inicio').classList.remove('chega'); }
function chegaInicio(s, c) {
  const d = $('#inicio'), W = innerWidth, H = innerHeight, b = $(`[data-sala="${s.id}"]`); d.scrollTop = 0; d.classList.add('chega'); setTimeout(() => d.classList.remove('chega'), 1700); if (!c) return; document.body.append(c); const some = () => c.remove();
  if (calmo()) return void (c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = some);
  const r = b && b.getBoundingClientRect(), al = r && r.width && r.top < H && r.bottom > 0 ? r : { left: W * .2, top: H * .3, width: W * .6, height: H * .4 }, k = Math.max(al.width / W, al.height / H), cx = (W - al.width / k) / 2, cy = (H - al.height / k) / 2, fim = `translate(${al.left - cx * k}px,${al.top - cy * k}px) scale(${k})`;
  c.animate([{ transform: 'none', clipPath: 'inset(0px round 0px)' }, { transform: fim, clipPath: `inset(${cy}px ${cx}px round ${16 / k}px)` }], { duration: 660, easing: 'cubic-bezier(.62,.02,.18,1)', fill: 'forwards' }); c.animate([{ opacity: 1 }, { opacity: 1, offset: .72 }, { opacity: 0 }], { duration: 880, fill: 'forwards' }).onfinish = some; if (b) b.classList.add('brilha');
}
function saiSala(troca) { fechaDados(); fechaPf();
  const s = E.sala; if (!s) return; const foto = troca ? null : fotoTela(); MIRA.sai(); fotoDaCena(); s.auto = tiraFoto(780, 340) || s.auto; s.cena = E.cena.id; s.uso = Date.now(); gravaSala(s); gravaJa(); fechaPopups(); fechaJanela(); $('#aviso').classList.remove('on'); fimPoligono(); desligaExtensao(); if ($('#ms-g')) $('#ms-g').remove();
  E.sala = null; E.sel.clear(); E.feito = []; E.refeito = []; E.arrasto = null; E.cena = cenaVazia(''); limpaAnim(); menuSel(); if (!troca) { endereco(''); inicio(); tiraSai(); chegaInicio(s, foto); }
}
addEventListener('popstate', () => { if (!window.pronto) return; const s = salaDoEndereco(); if (s && s !== E.sala) entraSala(s, true); else if (!s && E.sala) saiSala(); });
const ultimaSala = () => [...SL.l].sort((a, b) => b.uso - a.uso)[0];
function salaDoEndereco() { const m = location.hash.match(/^#sala(?:=(\w+))?$/); return m ? m[1] ? SL.l.find(s => s.id === m[1]) : ultimaSala() : null; }

/* ---------- tela ---------- */
const cartaoSala = (s, k) => { const c = capaDe(s), n = cenasDaSala(s).length; return `<div class="sala${k ? '' : ' maior'}"><button type="button" data-sala="${s.id}"${c ? ` style="background-image:url(${c})"` : ''} aria-label="Abrir a sala ${esc(s.nome)}">${c ? '' : ORN}<span><b>${esc(s.nome)}</b><small>${n} ${n === 1 ? 'cena' : 'cenas'}${s.sistema === 'pf' ? ' · Pathfinder 1e' : s.sistema && s.sistema !== 'almas' ? ' · Outro sistema' : ''}${s.uso ? ' · ' + quando(s.uso) : ''}</small></span></button><button type="button" class="lapis" data-editasala="${s.id}" title="Editar a sala" aria-label="Editar a sala ${esc(s.nome)}">${ic('lapis')}</button></div>`; };
const cartaoMesa = m => `<div class="sala"><button type="button" data-mesa="${esc(m.id)}" aria-label="Ver a mesa ${esc(m.nome)}">${ORN}<span><b>${esc(m.nome)}</b><small>${m.convite ? 'Convite de ' : 'Mestre: '}${esc(m.mestre)}</small></span></button></div>`;
function inicio() {
  const d = $('#inicio'), logado = temConta(), J = (SL.mesas || {}).j || [], S = [...SL.l].sort((a, b) => b.uso - a.uso), M = SL.aba === 'mestre', n = l => l.length ? `<i>${l.length}</i>` : ''; d.hidden = false;
  if (!d.firstChild) { const a = ARTES[Math.random() * ARTES.length | 0], cr = (window.CREDITOS || {})[a]; d.innerHTML = `<div class="i-arte"><img src="app/arte/${a}.webp" alt="" onerror="this.remove()">${cr ? `<small>${esc(cr)}</small>` : ''}</div><div class="i-corpo"><h1><img src="ext/logo.webp" alt="Almas Impuras" onerror="this.replaceWith('Almas Impuras')"></h1><div id="i-salas"></div><footer id="i-pe"></footer></div>`; }
  $('#i-salas').innerHTML = `<nav role="tablist" aria-label="Salas"><button type="button" role="tab" data-iaba="mestre" aria-selected="${M}">Mestre${n(S)}</button><button type="button" role="tab" data-iaba="jogador" aria-selected="${!M}">Jogador${n(J)}</button></nav>`
    + (M ? `<div class="i-lista">${S.map(cartaoSala).join('')}</div><button type="button" class="bt${S.length ? '' : ' cheio'} criar" data-i="nova">${ic('mais')}Criar uma sala</button>`
      : `<div class="i-lista">${J.map(cartaoMesa).join('')}</div>${logado ? J.length ? '' : '<p>Você ainda não joga em nenhuma mesa. O mestre convida pelo aplicativo, na aba Mestre.</p>' : '<p>Entre com a conta do aplicativo para ver as mesas em que você joga.</p><button type="button" class="bt cheio criar" data-i="conta">Entrar</button>'}`);
  $('#i-pe').innerHTML = [['conta', 'conta', logado ? 'Conta' : 'Entrar'], ['espaco', 'arquivo', 'Espaço'], ['novo', 'estrela', 'Novidades'], ['ajuda', 'ajuda', 'Ajuda']].map(([k, i, t]) => `<button type="button" data-i="${k}" title="${t}" aria-label="${t}">${ic(i)}</button>`).join('');
}
const temConta = () => { try { return !!localStorage.getItem('ai-obr:conta'); } catch (e) { return false; } }, inicioSe = () => { if (window.pronto && !E.sala) inicio(); };
/* mesas da conta: as que eu mestro (para dar nome às salas) e as em que eu jogo */
function guardaMesas(B) {
  const v = o => Object.values(o || {}), x = B && { m: v(B.mesas).map(m => ({ id: m.id, nome: m.nome || 'Mesa' })), j: v(B.mesasJ).filter(m => m && ['jogador', 'convite'].includes(m.estado)).map(m => ({ id: m.id, nome: m.nome || 'Mesa', mestre: m.mnome || 'Mestre', convite: m.estado === 'convite', mapa: (m.e || {}).mapa || '' })) };
  SL.mesas = x || null; try { x ? localStorage.setItem('mapa:mesas', JSON.stringify(x)) : localStorage.removeItem('mapa:mesas'); } catch (e) { /* sem espaço */ } inicioSe();
}
$('#inicio').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.iaba) { SL.aba = d.iaba; inicio(); $(`[data-iaba=${d.iaba}]`).focus({ preventScroll: true }); } else if (d.sala) entraSala(SL.l.find(s => s.id === d.sala)); else if (d.editasala) salaJan(SL.l.find(s => s.id === d.editasala)); else if (d.mesa) mesaJan(SL.mesas.j.find(m => m.id === d.mesa));
  else if (d.i) ({ nova: () => salaJan(), conta: contaJan, espaco: espacoJan, novo: novidadesJan, ajuda: ajudaJan })[d.i]();
});
/* jogar junto depende da sala online, que ainda não existe: a mesa mostra isso e, se o mestre deixou o mapa do Owlbear, abre ele */
function mesaJan(m) { let u = ''; try { const l = new URL(m.mapa); if (l.protocol === 'https:' && /(^|\.)owlbear\.(rodeo|app)$/.test(l.hostname)) u = l.href; } catch (e) { /* sem mapa */ } janela(`<h2>${esc(m.nome)}</h2><p>Mestre: <b>${esc(m.mestre)}</b></p><p>${m.convite ? 'Aceite o convite no aplicativo, na aba Mestre. ' : ''}Entrar na sala de outra pessoa ainda não funciona nesta VTT.${u ? ' Por enquanto, o mapa desta mesa continua no Owlbear.' : ''}</p><div class="pes"><button class="bt${u ? '' : ' cheio'}" data-fecha>Fechar</button>${u ? `<a class="bt cheio" href="${esc(u)}" target="_blank" rel="noopener">Abrir no Owlbear</a>` : ''}</div>`); }
/* criar ou editar: nome, capa e apagar */
function salaJan(s) {
  let capa = s ? s.capa : ''; const M = s ? [] : ((SL.mesas || {}).m || []).filter(m => !SL.l.some(x => x.mesa === m.id)); let mesa, s2 = 'novo', sis = 'almas', diag = 'alt'; const chs = (at, l, v) => l.map(([k, n]) => `<button type="button" class="ch${k === v ? ' on' : ''}" data-${at}="${k}" aria-pressed="${k === v}">${n}</button>`).join('');
  janela(`<h2>${s ? 'Editar a sala' : 'Nova sala'}</h2><div class="capa" id="scapa">${ORN}</div><div class="pes capas"><label class="bt arq">${ic('foto')}Enviar capa<input type="file" id="sarq" accept="image/*" hidden></label>${s ? '<button class="bt" id="sauto">Usar a cena</button>' : ''}</div><input type="text" class="largo" id="snome" placeholder="Nome da sala" maxlength="60" autocomplete="off" value="${s ? esc(s.nome) : ''}">${s ? `<p class="ssis">Sistema: <b>${(SISTEMAS[s.sistema] || SISTEMAS.almas)[0]}</b></p>` : `<h3>Sistema</h3><div class="chs">${chs('sis', [['almas', SISTEMAS.almas[0]], ['outro', 'Outros sistemas']], 'almas')}</div><div id="soutro" hidden><div class="linhas">${Object.entries(SISTEMAS).filter(([k]) => k !== 'almas').map(([k, [n, d]]) => `<button type="button" class="bt${k === 'novo' ? ' on' : ''}" data-sis2="${k}" aria-pressed="${k === 'novo'}"><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div><h3>Diagonal</h3><div class="linhas">${DIAG.map(([k, n, d]) => `<button type="button" class="bt${k === diag ? ' on' : ''}" data-sdiag="${k}" aria-pressed="${k === diag}"><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div></div>`}${M.length ? `<div id="smesas"><h3>Das suas mesas no aplicativo</h3><div class="chs">${M.map(m => `<button type="button" class="ch" data-dm="${esc(m.id)}">${esc(m.nome)}</button>`).join('')}</div></div>` : ''}<div class="pes">${s ? '<button class="bt perigo" id="sx">Apagar a sala</button>' : ''}<button class="bt" data-fecha>Cancelar</button><button class="bt cheio" id="sok">${s ? 'Salvar' : 'Criar'}</button></div>`, j => {
    const ve = () => { const c = capa || (s ? s.auto || capaDe({ ...s, capa: '' }) : ''), q = $('#scapa'); q.style.backgroundImage = c ? `url(${c})` : ''; q.classList.toggle('tem', !!c); }; ve();
    $('#sarq').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const b = await createImageBitmap(f), k = Math.max(960 / b.width, 420 / b.height), w = 960 / k, h = 420 / k; capa = novaTela(960, 420, x => { x.imageSmoothingQuality = 'high'; x.drawImage(b, (b.width - w) / 2, (b.height - h) / 2, w, h, 0, 0, 960, 420); }).toDataURL('image/webp', .84); b.close(); ve(); } catch (x) { avisa('Não consegui ler esta imagem'); } };
    if (s) { $('#sauto').onclick = () => { capa = ''; ve(); }; $('#sx').onclick = e => { const b = e.currentTarget, n = cenasDaSala(s).length; if (!b.dataset.sim) { b.dataset.sim = 1; b.textContent = `Apagar com ${n} ${n === 1 ? 'cena' : 'cenas'}?`; return; } for (const c of cenasDaSala(s)) { pede('cenas', 'readwrite', l => l.delete(c.id)); pede('explorado', 'readwrite', l => l.delete(c.id)); } E.cenas = E.cenas.filter(c => c.sala !== s.id); SL.l = SL.l.filter(x => x !== s); pede('salas', 'readwrite', l => l.delete(s.id)); try { localStorage.removeItem(s.rid ? 'mapa:sala' : 'mapa:sala:' + s.id); } catch (x) { /* sem espaço */ } fechaJanela(); inicio(); avisa('Sala apagada: ' + s.nome); }; }
    const marca1 = (at, b) => $$(`[data-${at}]`, j).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    j.firstChild.addEventListener('click', e => { const q = e.target.closest('[data-sis],[data-sis2],[data-sdiag]'); if (!q) return; if (q.dataset.sis2) { sis = s2 = q.dataset.sis2; return marca1('sis2', q); } if (q.dataset.sdiag) { diag = q.dataset.sdiag; return marca1('sdiag', q); } marca1('sis', q); const outro = q.dataset.sis === 'outro'; sis = outro ? s2 : 'almas'; if (outro) mesa = undefined; $('#soutro').hidden = !outro; if ($('#smesas')) $('#smesas').hidden = outro; if (outro) $('#soutro').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    j.firstChild.addEventListener('click', e => { const b = e.target.closest('[data-dm]'); if (!b) return; mesa = b.dataset.dm; $('#snome').value = b.textContent; $$('[data-dm]', j).forEach(x => x.classList.toggle('on', x === b)); });
    const ok = () => { const nome = $('#snome').value.trim(); if (!nome) return $('#snome').focus(); fechaJanela(); if (!s) return entraSala(novaSala(nome, { capa, mesa, ...(sis === 'almas' ? {} : { sistema: sis, diag }) })); s.nome = nome; s.capa = capa; gravaSala(s); inicio(); }; $('#sok').onclick = ok; $('#snome').onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}
/* primeira vez com salas: o que já existia no aparelho vira uma sala; sem nada, entra a de teste */
async function preparaSalas(salas, uCena) {
  SL.l = salas; const soltas = E.cenas.filter(c => !SL.l.some(s => s.id === c.sala)); if (soltas.length) { const s = novaSala(SL.l.length ? 'Cenas sem sala' : 'Minha mesa', { cena: uCena, ...(SL.l.length ? {} : { rid: 'mapa' }) }); for (const c of soltas) { c.sala = s.id; pede('cenas', 'readwrite', l => l.put(embala(c))); } }
  if (!SL.l.length && !lerLocal('mapa:salas', 0)) { const s = E.sala = novaSala('Mesa de teste', { rid: 'mapa' }); cenaInicial(); for (let k = 0, falta = () => [...itens().values()].some(i => i.im && E.imagens.has(i.im) && !(TX.get(i.im) || {}).t); k < 25 && gl; k++) { pinta(performance.now()); if (!falta()) break; await new Promise(r => setTimeout(r, 60)); } s.auto = tiraFoto(780, 340); s.cena = E.cena.id; fotoDaCena(); gravaJa(); gravaSala(s); E.sala = null; E.cena = cenaVazia(''); }
  try { localStorage.setItem('mapa:salas', '1'); } catch (e) { /* sem espaço */ }
}
