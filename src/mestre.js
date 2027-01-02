/* Mestre (0.2.19): aba com as fichas de NPC (e as dos jogadores amigos) em cartões de leitura rápida — foto, nome, PV e PM com
   ajuste rápido, CA, iniciativa, deslocamento, percepção passiva, atributos, salvaguardas e condições. "Ficha completa" abre a NPC
   como uma ficha comum (editável); a dos jogadores abre só para ler. NPCs são fichas com npc:true em B.fichas (vão para a nuvem
   como as outras e não aparecem em Personagens). Combate (iniciativa) do mestre em B.mestre.ini.
   O combate fica em combate.js (0.22.0). Também aqui: Magia.lancar (magia com um toque).
   0.42.0 (pedido do dono): a aba tem cinco telas, TELAS: Painel (a mesa da vez, o grupo e o que se usa na sessão), Combate, Elenco (NPCs e
   jogadores em linhas; tocar abre o cartão inteiro no lugar), Mesas e Diário. Só uma é desenhada por vez; a mesa aberta (mesa.js) entra no
   lugar delas. Desenhos em IC, no traço dos de Retrato.ic. Estilos em mestre.css. */
(function () {
  'use strict';
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
  /* números de uma ficha qualquer: usa as mesmas contas da ficha aberta, trocando S por um instante */
  function calc(x) {
    const s0 = S, c0 = CSV; S = x;
    try {
      CSV = csum();
      const mods = AT.map(([k, n]) => [k, n, em(k), (x.f[k + '_t'] || x.f[k] || '10')]);
      const sal = SV.map(([n, a, p], i) => [n, bs(p, i + 1) + em(a) + nu(x.f[p + '_m']) + nu(x.f[p + '_o'])]);
      const ata = BB.map(([n, , p]) => [n, bbT(p)]);
      return { mods, sal, ata, pp: 10 + sk(ix('Percepção')) + Regras.passiva(), ini: x.f.ini || fm(Regras.ini()) };
    } catch (e) { return { mods: [], sal: [], ata: [], pp: '', ini: x.f.ini || '' }; }
    finally { S = s0; CSV = c0; }
  }
  const npcs = () => Object.values(B.fichas).filter(x => x.npc).sort((a, b) => (a.ordem ?? a.criada) - (b.ordem ?? b.criada));
  const jogadores = () => {
    const so = B.social || {}, out = [];
    for (const [cod, fs] of Object.entries(so.fichas || {})) {
      const am = (so.amigos || {})[cod]; if (!am || am.estado !== 'amigo') continue;
      for (const [fid, v] of Object.entries(fs || {})) if (v && v.f && !v.off) { try { const f = arruma(JSON.parse(JSON.stringify(v.f))); f.id = 'j:' + cod + ':' + fid; out.push({ f, de: am.nome || cod, at: v.at, cod, fid, mesas: (v.mesas || []).filter(m => (B.mesas || {})[m]) }); } catch (e) { /* ficha estragada */ } }
    }
    return out;
  };
  const IC = {
    painel: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', gente: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM3 20c.5-4 2.700-6 6-6s5.500 2 6 6M15.500 4.300a3.500 3.500 0 010 6.500M17.500 14.300c2 .8 3.200 2.600 3.500 5.700', mesa: 'M12 3l9 5-9 5-9-5zM3 8v8l9 5 9-5V8M12 13v8', diario: 'M6 3h11a2 2 0 012 2v16H7a2 2 0 01-2-2V4a1 1 0 011-1zM5 18.500A1.500 1.500 0 016.500 17H19M9 8h6M9 11.500h4',
    bau: 'M4 11h16v8H4zM4 11c0-4 1.500-6 4-6h8c2.500 0 4 2 4 6M10.500 9.500h3v4h-3zM8 5v14M16 5v14', estrela: 'M12 3l2.600 5.700 6.200.7-4.600 4.200 1.300 6.100L12 16.600l-5.500 3.100 1.300-6.100-4.600-4.200 6.200-.7z', envia: 'M12 15V4M7.500 8L12 3.500 16.500 8M5 12v8h14v-8', fala: 'M4 5h16v11H11l-4.500 4v-4H4zM8 9h8M8 12h5', aviso: 'M4 10v4h3l8 4.500v-13L7 10zM18 9.500a4 4 0 010 5', soma: 'M12 5v14M5 12h14', copia: 'M9 9h11v11H9zM15 9V4H4v11h5', brasao: 'M12 2.500l8 4.500v10l-8 4.500L4 17V7zM12 7l4 5-4 5-4-5z', aleat: 'M12 2l9 5v10l-9 5-9-5V7zM8.500 9.500v.1M15.500 9.500v.1M12 12.500v.1M8.500 15.500v.1M15.500 15.500v.1'
  };
  const ic = k => IC[k] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>` : Retrato.ic(k);
  const TELAS = [['painel', 'Painel', 'painel'], ['combate', 'Combate', 'espadas'], ['elenco', 'Elenco', 'gente'], ['mesas', 'Mesas', 'mesa'], ['diario', 'Diário', 'diario']];
  let tela = (() => { try { const t = sessionStorage.getItem('ficha:me'); return TELAS.some(([k]) => k === t) ? t : 'painel'; } catch (e) { return 'painel'; } })();
  function vai(t) { move(); tela = t; try { sessionStorage.setItem('ficha:me', t); } catch (e) { /* sem armazenamento */ } render(); scrollTo(0, 0); }
  /* ---------- movimento entre as opções (pedido do dono): o conteúdo desliza para o lado da opção tocada e a marca corre até ela.
     Tira uma foto dos botões antes do toque e anima no quadro seguinte, com a tela já redesenhada; só transform, opacity e cor ---------- */
  const GRUPOS = ['.me-nav', '.me-sub', '.me-qual', '.me-filtro .ch'], CURVA = 'cubic-bezier(.2,.8,.3,1)';
  let foto = null;
  const olha = () => Object.fromEntries(GRUPOS.map(g => { const p = document.querySelector('#me ' + g), b = p && p.querySelector('.on'); return [g, b ? { i: [...p.children].indexOf(b), b, r: b.getBoundingClientRect(), cor: getComputedStyle(b).color } : null]; }));
  function move(id) { if (foto || Config.calmo() || aba.n !== 7) return; foto = { g: olha(), id }; requestAnimationFrame(() => { const f = foto; foto = null; try { anima(f); } catch (e) { console.warn('movimento', e); } }); }
  function anima(f) {
    const box = document.getElementById('me'), d = olha(), entra = (L, dir) => L.filter(x => x && x.animate).slice(0, 10).forEach((x, i) => x.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, delay: i * 18, easing: CURVA, fill: 'backwards' }));
    if (f.id) { const c = box.querySelector(`[data-id="${CSS.escape(f.id)}"]`); if (c) c.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: CURVA }); return; }
    if (!f.g['.me-nav'] !== !d['.me-nav']) return entra([...box.children], d['.me-nav'] ? -1 : 1);   // abriu ou fechou uma mesa
    const g = GRUPOS.find(k => f.g[k] && d[k] && f.g[k].i !== d[k].i); if (!g) return;
    const a = f.g[g], n = d[g], dir = n.i > a.i ? 1 : -1, grupo = n.b.parentElement, cab = g === '.me-filtro .ch' ? grupo.parentElement : grupo, L = []; for (let x = cab.nextElementSibling; x; x = x.nextElementSibling) L.push(x);
    entra(L, dir);
    const cs = getComputedStyle(n.b), m = document.createElement('i'); m.className = 'me-anda';
    m.style.cssText = `left:${n.b.offsetLeft}px;top:${n.b.offsetTop}px;width:${n.b.offsetWidth}px;height:${n.b.offsetHeight}px;background:${cs.background};border:${cs.border};border-radius:${cs.borderRadius}`;
    grupo.append(m); n.b.classList.add('me-vem'); n.b.animate([{ color: a.cor }, { color: cs.color }], { duration: 280, easing: 'ease-in' });
    m.animate([{ transform: `translate(${a.r.left - n.r.left}px,${a.r.top - n.r.top}px) scaleX(${a.r.width / (n.r.width || 1)})` }, { transform: 'none' }], { duration: 300, easing: CURVA }).finished.catch(() => {}).then(() => { m.remove(); n.b.classList.remove('me-vem'); });
  }
  document.addEventListener('click', e => { const b = e.target.closest?.('#me :is([data-mir],[data-mzs],[data-mvez],[data-mf],[data-me=mais],[data-mz=abre],[data-mz=fecha],[data-mz=vai],[data-mz=vaicomb])'); if (b) move(b.dataset.me ? b.closest('[data-id]')?.dataset.id : ''); }, true);
  const abertos = new Set(); // linhas do Elenco abertas em cartão
  let filtro = '', busca = '';
  const M = () => (B.mestre = B.mestre || { ini: { lista: [], rod: 1, vez: 0 } });
  function barra(atual, max, temp, cls) {
    const a = num(atual), m = Math.max(1, num(max) || a || 1), p = Math.max(0, Math.min(100, a / m * 100)), t = Math.min(100 - p, num(temp) / m * 100);
    return `<div class="me-barra ${cls}"><i style="width:${p}%"></i>${t > 0 ? `<b style="left:${p}%;width:${t}%"></b>` : ''}</div>`;
  }
  /* linha compacta de uma ficha; aberta, vira o cartão */
  function linha(x, jog) {
    if (abertos.has(x.id)) return cartao(x, jog, true);
    const c = calc(x), f = x.f, i = jog && XP.info(x), v = (k, n) => num(f[k + 'm']) || num(f[k]) ? `<span class="ml-v ${k}"><i>${n}</i>${barra(f[k], f[k + 'm'], f[k + 't'], k)}<b>${esc(f[k] || '0')}<small>/${esc(f[k + 'm'] || '—')}</small></b></span>` : '';
    return `<article class="me-ln${jog ? ' jog' : ''}${S === x ? ' aberta' : ''}" data-id="${esc(x.id)}"><button type="button" class="ml-b" data-me="mais" aria-expanded="false"><span class="me-foto">${x.foto ? `<img src="${x.foto}" alt="">` : `<span>${esc(nomeDe(x)[0] || '?')}</span>`}</span>
      <span class="ml-t"><b>${esc(nomeDe(x))}</b><small>${esc([jog, f.raca, classesDe(x) || (jog ? '' : 'NPC')].filter(Boolean).join(' · '))}</small>${v('pv', 'PV')}${v('pm', 'PM')}${i && i.pronto ? `<small class="ml-xp">Pode subir para o ${i.nv + 1}º nível</small>` : ''}${conds(x)}</span>
      <span class="ml-n"><span><b>${esc(f.ca || '—')}</b>CA</span><span><b>${esc(String(c.pp || '—'))}</b>Perc.</span></span></button>
      ${jog ? '' : `<span class="ml-pm"><button type="button" data-me="pv+" aria-label="PV mais 1">+</button><button type="button" data-me="pv-" aria-label="PV menos 1">−</button></span>`}</article>`;
  }
  const conds = x => { const L = ((x.ss && x.ss.cond) || []).map(k => `<i>${HabIco.cond(k.n)}${esc(k.n)}${k.r ? ' ' + k.r : ''}</i>`).join(''); return L ? `<span class="me-cond">${L}</span>` : ''; };
  function cartao(x, jog, fecha) {
    const c = calc(x), f = x.f, det = [f.raca, classesDe(x), nivelDe(x) ? 'nível ' + nivelDe(x) : ''].filter(Boolean).join(' · ');
    const foto = x.foto ? `<img src="${x.foto}" alt="">` : `<span>${esc(nomeDe(x)[0] || '?')}</span>`;
    const vital = (k, nome) => `<div class="me-vital me-${k}"><div class="me-vt"><span>${nome}</span><b>${esc(f[k] || '0')}<small>/${esc(f[k + 'm'] || '—')}</small></b>${num(f[k + 't']) ? `<em>+${num(f[k + 't'])}</em>` : ''}
        ${jog ? '' : `<button data-me="${k}-" aria-label="${nome} menos 1">−</button><button data-me="${k}+" aria-label="${nome} mais 1">+</button>`}</div>${barra(f[k], f[k + 'm'], f[k + 't'], k)}</div>`;
    return `<article class="me-card${jog ? ' jog' : ''}${S === x ? ' aberta' : ''}" data-id="${esc(x.id)}">
      <div class="me-cab"><div class="me-foto">${foto}</div><div class="me-nome"><b>${esc(nomeDe(x))}</b><small>${esc(jog ? 'Jogador: ' + jog : (det || 'NPC'))}</small>${window.Pastas ? Pastas.etiqueta(x) : ''}</div><button class="me-org" data-me="org" aria-label="Organizar: campanha e pasta" title="Campanha e pasta">▣</button>${fecha ? '<button class="me-org me-rec" data-me="mais" aria-label="Recolher" title="Recolher"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>' : ''}</div>
      ${vital('pv', 'PV')}${vital('pm', 'PM')}
      <div class="me-num"><div><span>CA</span><b>${esc(f.ca || '—')}</b></div><button data-me="ini"><span>Inic.</span><b>${esc(c.ini || '+0')}</b></button><div><span>Desl.</span><b>${esc(f.desl || '—')}</b></div><div><span>Perc.</span><b>${esc(String(c.pp || '—'))}</b></div></div>
      <div class="me-atr">${c.mods.map(([k, n, m, v]) => `<div><span>${n.slice(0, 3)}</span><b>${fm(m)}</b><small>${esc(v)}</small></div>`).join('')}</div>
      <div class="me-sal">${c.sal.map(([n, v]) => `<span>${n.slice(0, 3)} <b>${fm(v)}</b></span>`).join('')}${c.ata.map(([n, v]) => `<span>${n === 'Corpo a corpo' ? 'C.a.c.' : n === 'Distância' ? 'Dist.' : 'Mág.'} <b>${fm(v)}</b></span>`).join('')}</div>
      ${conds(x)}${jog && XP.info(x).tem ? `<div class="me-xp"><b>${XP.mil(XP.info(x).xp)} XP</b> ${esc(XP.texto(XP.info(x)))}</div>` : ''}
      <div class="me-pe">${jog ? `<button class="btn o" data-me="ver">Ver ficha</button><button class="btn o" data-me="addini">Iniciativa</button>`
        : `<button class="btn main" data-me="abrir">Ficha completa</button><button class="btn o" data-me="addini">Iniciativa</button><button class="btn o" data-me="dup">Duplicar</button><button class="btn o me-x" data-me="apaga">Excluir</button>`}</div>
    </article>`;
  }
  let confirmaApaga = '';
  /* ---------- diário da campanha: uma entrada por sessão (data, título, texto); vai para a nuvem e pode ser enviado aos amigos ---------- */
  let diaAberto = '', confirmaDia = '';
  const DI = () => { const d = B.diario || (B.diario = { e: {}, x: {} }); d.e = d.e || {}; d.x = d.x || {}; return d; };
  const entradas = () => Object.values(DI().e).sort((a, b) => (b.data || '').localeCompare(a.data || '') || b.t - a.t);
  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dataBR = s => s ? s.split('-').reverse().join('/') : '';
  function diario() {
    const L = entradas();
    return `<button class="btn main lg" data-di="nova">＋ Nova sessão</button>
      <div class="di-lista">${L.map(e => `<details class="di" data-did="${e.id}"${diaAberto === e.id ? ' open' : ''}><summary><small>${esc(dataBR(e.data) || 'Sem data')}</small><b>${esc(e.titulo || 'Sessão')}</b><span>${esc((e.txt || 'Nada escrito ainda.').replace(/\s+/g, ' ').slice(0, 130))}</span></summary>
        <div class="di-cab"><input type="date" data-dic="data" value="${esc(e.data || '')}" aria-label="Data"><input data-dic="titulo" value="${esc(e.titulo || '')}" placeholder="Título (ex.: Sessão 3 — A cripta)" aria-label="Título"></div>
        <textarea data-dic="txt" rows="9" placeholder="O que aconteceu, quem apareceu, tesouros, pistas, ganchos para a próxima…" aria-label="Texto">${esc(e.txt || '')}</textarea>
        <div class="di-acoes"><button class="btn o" data-di="env">Enviar aos amigos</button><button class="btn o me-x" data-di="apaga">${confirmaDia === e.id ? 'Toque de novo' : 'Excluir'}</button></div></details>`).join('') || `<div class="cb-vazio">${ic('diario')}<p>Anote aqui o que aconteceu em cada sessão. Fica na sua conta e dá para enviar aos amigos.</p></div>`}</div>`;
  }
  const gravaDia = () => { gravar(); if (window.Conta) Conta.touch(); };
  function enviaDia(e) {
    const am = window.Amigos && Amigos.lista ? Amigos.lista() : [];
    if (!am.length) { tt('Adicione amigos na aba Amigos (com conta) para enviar o diário.'); return; }
    modal(`<h2 class="titulo">Enviar ao grupo</h2><p class="nt">${esc(e.titulo || 'Sessão')} · ${esc(dataBR(e.data))}</p>
      <div class="di-amigos">${am.map(a => `<label><input type="checkbox" value="${esc(a.cod)}" checked> ${esc(a.nome)}</label>`).join('')}</div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="diOk">Enviar</button></div>`);
    document.getElementById('diOk').onclick = async () => {
      const cods = [...document.querySelectorAll('.di-amigos input:checked')].map(i => i.value); if (!cods.length) { tt('Escolha alguém.'); return; }
      const txt = `📜 Diário da campanha — ${e.titulo || 'Sessão'} (${dataBR(e.data)})\n\n${e.txt || ''}`;
      fecharModal(); tt('Enviando…'); let ok = 0; for (const c of cods) if (await Amigos.mandaMsg(c, txt)) ok++;
      tt(ok === cods.length ? 'Diário enviado.' : 'Enviado para ' + ok + ' de ' + cods.length + ' (os outros ficam para reenviar na conversa).');
    };
  }
  document.addEventListener('input', e => {
    const el = e.target.closest('#meDia [data-dic]'); if (!el) return;
    const art = el.closest('[data-did]'), en = DI().e[art.dataset.did]; if (!en) return;
    en[el.dataset.dic] = el.value; en.at = Date.now(); clearTimeout(enviaDia.t); enviaDia.t = setTimeout(gravaDia, 600);
  });
  document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('#meDia .di')) { if (d.open) diaAberto = d.dataset.did; else if (diaAberto === d.dataset.did) diaAberto = ''; } }, true);
  /* ---------- telas ---------- */
  const daVez = () => { const T = Mesa.todas(); let id = ''; try { id = localStorage.getItem('ficha:mesaVez') || ''; } catch (e) { /* sem armazenamento */ } return T.find(o => o.x.id === id) || T[0] || null; };
  const acao = (at, i, n) => `<button type="button" ${at}>${ic(i)}<span>${n}</span></button>`;
  const NOVOS = () => `<div class="rt-ac me-ac">${acao('id="meNovo"', 'soma', 'Novo NPC')}${acao('id="meAle"', 'aleat', 'NPC aleatório')}${acao('id="meCopia"', 'copia', 'Copiar personagem')}</div>`;
  function painel() {
    const T = Mesa.todas(), o = daVez(), m = o && o.k === 'm' ? o.x : null, J = o && o.k === 'j' ? o.x : null, d = m ? `data-mz="vai" data-mid="${esc(m.id)}"` : J ? `data-mz="vai" data-mid="${esc(J.id)}"` : '', ini = Combate.publica(), vez = ini && ini.lista[ini.vez];
    const fichas = m ? Mesa.fichas(m) : [], T2 = T.length > 1 ? `<div class="me-qual" role="group" aria-label="Mesa da vez">${T.map(q => `<button type="button" data-mvez="${esc(q.x.id)}" class="${q.x.id === o.x.id ? 'on' : ''}">${esc(q.x.nome)}</button>`).join('')}</div>` : '';
    const ac = m ? [[`data-mir="combate"`, 'espadas', 'Combate'], [`${d} data-sub="testes"`, 'dado', 'Pedir teste'], [`data-mz="xp" data-mid="${esc(m.id)}"`, 'estrela', 'Dar XP'], [`${d} data-sub="tesouro"`, 'bau', 'Tesouro'], [`data-mapamesa="${esc(m.id)}"`, 'mapa', 'Mapa'], [`${d} data-sub="coisas"`, 'envia', 'Compartilhar'], [`${d} data-sub="chat"`, 'fala', 'Conversa'], ['id="meNovo"', 'soma', 'Novo NPC']]
      : J ? [[`${d} data-sub="combate"`, 'espadas', 'Combate'], [`${d} data-sub="tesouro"`, 'bau', 'Tesouro'], [`${d} data-sub="coisas"`, 'envia', 'Recebidos'], [`${d} data-sub="chat"`, 'fala', 'Conversa']] : [];
    return `${Mesa.convitesHtml()}${T2}${o ? Mesa.faixa(o.k, o.x, true) : ''}
      ${m && m.sessao ? Mesa.presenca(m) : ''}${ac.length ? `<div class="rt-ac me-ac">${ac.map(a => acao(...a)).join('')}</div>` : ''}
      ${vez && ini.lista.length ? `<button type="button" class="me-vez" data-mir="combate">${ic('espadas')}<span><small>Rodada ${ini.rod}</small><b>Vez de ${esc(vez.n)}</b></span><em>${ini.lista.length} no combate</em></button>` : ''}
      ${m ? `<h3 class="me-h">O grupo <small>${fichas.length || ''}</small></h3>${fichas.length ? `<div class="me-linhas">${fichas.map(q => linha(q.f, q.de)).join('')}</div>` : `<div class="cb-vazio"><p>${Mesa.jogadores(m).length ? 'Nenhum jogador liberou a ficha para esta mesa ainda. Na ficha, em “Quem pode ver esta ficha”, cada um toca no nome da mesa.' : 'Ninguém na mesa ainda.'}</p>${Mesa.jogadores(m).length ? '' : `<button type="button" class="btn main" ${d} data-sub="grupo">Convidar amigos</button>`}</div>`}` : ''}
      ${o ? '' : `<div class="cb-vazio">${ic('mesa')}<p>Crie uma mesa para juntar o grupo: sessões, cenas, testes, XP, tesouro e o mapa. NPCs e combate funcionam sem ela.</p></div>${window.Conta && Conta.user() ? '<button class="btn main lg" data-mz="nova">＋ Criar mesa</button>' : '<button class="btn main lg" data-t="4">Entrar na conta</button>'}${NOVOS()}`}`;
  }
  function elenco() {
    const q = semAc(busca.trim()), passa = x => !q || semAc(nomeDe(x) + ' ' + (x.f.raca || '') + ' ' + classesDe(x)).includes(q), PS = window.Pastas, camp = x => !PS || PS.passa(x, 'npc');
    const N = npcs().filter(x => passa(x) && camp(x)), J = jogadores().filter(o => passa(o.f) && camp(o.f));
    return `<div class="me-filtro"><input type="search" id="meq" placeholder="Buscar NPC ou jogador" value="${esc(busca)}" aria-label="Buscar"><div class="ch">${[['', 'Todos'], ['n', 'NPCs'], ['j', 'Jogadores']].map(([k, n]) => `<button data-mf="${k}" class="${filtro === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${filtro !== 'j' ? NOVOS() : ''}${PS ? PS.barra('npc') : ''}
      ${filtro !== 'j' ? `<h3 class="me-h">NPCs <small>${N.length}</small></h3><div class="me-linhas">${(PS ? PS.agrupa(N, x => linha(x), 'npc') : N.map(x => linha(x)).join('')) || (npcs().length ? '<p class="nt">Nenhum NPC com esse filtro.</p>' : '<p class="nt">Nenhum NPC ainda. “Novo NPC” pede só o essencial; a ficha completa fica para quando precisar.</p>')}</div>` : ''}
      ${filtro !== 'n' ? `<h3 class="me-h">Jogadores <small>${J.length}</small></h3><div class="me-linhas">${J.map(o => linha(o.f, o.de)).join('') || '<p class="nt">As fichas que seus amigos deixarem à vista aparecem aqui, atualizadas enquanto eles jogam.</p>'}</div>` : ''}`;
  }
  function render() {
    const box = document.getElementById('me'); if (!box) return;
    if (window.Mesa && Mesa.aberta()) { Mesa.render(); return; }
    box.innerHTML = `<div class="me-nav" role="tablist" aria-label="Telas do mestre">${TELAS.map(([k, n, i]) => `<button type="button" role="tab" aria-selected="${k === tela}" data-mir="${k}" class="${k === tela ? 'on' : ''}">${ic(i)}<span>${n}</span></button>`).join('')}</div>
      <div class="me-tela me-${tela}">${{ painel, elenco, combate: () => '<div id="meIni" class="me-comb"></div>', mesas: () => `<div id="meMesa">${Mesa.lista()}</div>`, diario: () => `<div id="meDia">${diario()}</div>` }[tela]()}</div>`;
    if (tela === 'combate') Combate.render(document.getElementById('meIni'), { st: M().ini, grava: () => gravar(), mestre: true, npcs });
    const qi = document.getElementById('meq'); if (qi) qi.oninput = () => { busca = qi.value; const p = qi.selectionStart; render(); const n = document.getElementById('meq'); n.focus(); n.setSelectionRange(p, p); };
    assinatura = assina();
  }
  const fichaDe = id => B.fichas[id] || (jogadores().find(o => o.f.id === id) || {});
  function muda(x, k, d) {
    const f = x.f, max = num(f[k + 'm']) || Infinity;
    if (d < 0 && num(f[k + 't']) > 0) f[k + 't'] = String(num(f[k + 't']) - 1);
    else f[k] = String(Math.max(0, Math.min(max, num(f[k]) + d)));
    x.atualizado = Date.now(); gravar(); if (window.Conta) Conta.touch();
    if (S === x) { const el = document.querySelector(`#fh [data-f="${k}"]`); if (el) el.value = f[k]; const t = document.querySelector(`#fh [data-f="${k}t"]`); if (t) t.value = f[k + 't'] || ''; }
  }
  /* os quatro jeitos de fazer um NPC; o passo a passo é a mesma tela do jogador (criar.js) */
  function escolheNpc() {
    const r = Criar.rascunho(), b = (k, n, d) => `<button type="button" data-npcj="${k}"><b>${n}</b><small>${d}</small></button>`;
    const j = modal(`<h2 class="titulo">Novo NPC</h2><div class="me-copias">${b('passo', r ? 'Continuar criando ' + esc(r) : 'Passo a passo', 'Ficha completa, do 1º ao 10º nível, com a mesma tela dos jogadores')}${r ? b('zero', 'Começar outro', 'Apaga o rascunho acima') : ''}${b('curto', 'Só o essencial', 'Nome, PV, PM, CA e atributos')}${b('sorte', 'Aleatório', 'Raça, classe e nível prontos')}${b('copia', 'Copiar um personagem', 'O original não muda')}</div><button class="btn o" data-fecha style="width:100%;margin-top:8px">Cancelar</button>`);
    j.addEventListener('click', e => { const t = e.target.closest('[data-npcj]'); if (!t) return; const k = t.dataset.npcj; if (k === 'zero') Criar.apaga(); if (k === 'passo' || k === 'zero') return Criar.npc(x => { vai('elenco'); render(); }); ({ curto: novoNpc, sorte: () => NpcGen.abrir(() => render()), copia: copiaPersonagem })[k](); });
  }
  function novoNpc() {
    modal(`<h2 class="titulo">Novo NPC</h2><p class="nt">Só o essencial; o resto você completa na ficha completa, se quiser.</p>
      <div class="g"><input id="mnN" placeholder="Nome (ex.: Bandido, Lobo Sombrio)"><div class="g g2"><input id="mnR" placeholder="Raça / tipo (opcional)"><input id="mnC" type="number" inputmode="numeric" placeholder="CA"></div>
      <div class="g g2"><input id="mnV" type="number" inputmode="numeric" placeholder="PV"><input id="mnM" type="number" inputmode="numeric" placeholder="PM (opcional)"></div>
      <div class="g g2"><select id="mnMet">${Object.entries(Atrib.MET).map(([k, n]) => `<option value="${k}">${n}${k === 'compra' ? ' (27 pontos, padrão)' : ''}</option>`).join('')}</select><button class="btn o" id="mnDist">⚖ Distribuir atributos</button></div>
      <p class="nt" id="mnMa" style="margin:0">Compra de 27 pontos (padrão do livro). Conjunto padrão e geração aleatória só com a permissão do mestre.</p>
      <div class="g g3 me-atrin">${AT.map(([k, n]) => `<label>${n.slice(0, 3)}<input data-mn="${k}" type="number" inputmode="numeric" placeholder="10"></label>`).join('')}</div>
      <div class="g g2"><input id="mnI" placeholder="Iniciativa (ex.: +2)"><input id="mnD" placeholder="Deslocamento (ex.: 9 m)"></div>
      <div class="g g2"><input id="mnQ" type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Quantidade"><span class="nt" style="align-self:center">quantos (cria "Nome 1", "Nome 2"…)</span></div></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="mnOk">Criar</button></div>`);
    document.getElementById('mnDist').onclick = () => {
      const m = document.getElementById('mnMet').value, r = document.getElementById('mnR').value.trim(), ra = SYS.r.e.find(e => semAc(e.n.toLowerCase()) === semAc(r.toLowerCase())), ro = m === 'aleatorio' ? Atrib.rolaSeis() : null;
      const b = Atrib.melhor(m, [], ra ? ra.n : '', ro && ro.r), fin = Atrib.comRaca(b.b, Atrib.bonusRaca(ra ? ra.n : ''), b.esc);
      document.querySelectorAll('[data-mn]').forEach(e => e.value = fin[e.dataset.mn]);
      document.getElementById('mnMa').textContent = Atrib.MET[m] + ': base ' + AT.map(([k]) => b.b[k]).join(' / ') + (ra ? ' + bônus de ' + ra.n : ' (escreva a raça antes para somar o bônus dela)') + (ro ? ' · rolado: ' + ro.r.join(', ') : '') + (m !== 'compra' ? ' · só com a permissão do mestre.' : '.');
    };
    document.getElementById('mnOk').onclick = () => {
      const nome = document.getElementById('mnN').value.trim() || 'NPC', q = Math.max(1, Math.min(20, num(document.getElementById('mnQ').value) || 1));
      for (let i = 0; i < q; i++) {
        const x = novaFicha(q > 1 ? nome + ' ' + (i + 1) : nome); x.npc = true; arruma(x);
        const v = id => document.getElementById(id).value.trim();
        Object.assign(x.f, { raca: v('mnR'), ca: v('mnC'), pv: v('mnV'), pvm: v('mnV'), pm: v('mnM'), pmm: v('mnM'), ini: v('mnI'), desl: v('mnD') });
        document.querySelectorAll('[data-mn]').forEach(e => { if (e.value.trim()) x.f[e.dataset.mn] = e.value.trim(); });
        B.fichas[x.id] = x;
      }
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); render(); tt(q > 1 ? q + ' NPCs criados.' : 'NPC criado.');
    };
    setTimeout(() => { const n = document.getElementById('mnN'); if (n && temTeclado()) n.focus(); }, 50);
  }
  function copiaPersonagem() {
    const L = lista().filter(x => !x.npc);
    modal(`<h2 class="titulo">Copiar um personagem</h2><p class="nt">Vira um NPC (cópia: o personagem original não muda).</p>
      <div class="me-copias">${L.map(x => `<button data-cp="${x.id}"><b>${esc(nomeDe(x))}</b><small>${esc(classesDe(x) || '')}</small></button>`).join('')}</div><button class="btn o" data-fecha style="width:100%;margin-top:8px">Cancelar</button>`);
    document.getElementById('modal').addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (!b) return; const o = B.fichas[b.dataset.cp], x = JSON.parse(JSON.stringify(o)); x.id = uid(); x.criada = x.atualizado = Date.now(); x.npc = true; delete x.vis; B.fichas[x.id] = x; gravar(); if (window.Conta) Conta.touch(); fecharModal(); render(); tt('Cópia criada nos NPCs.'); });
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('#me')) return;
    const ir = e.target.closest('[data-mir]'); if (ir) return vai(ir.dataset.mir);
    const mv = e.target.closest('[data-mvez]'); if (mv) { try { localStorage.setItem('ficha:mesaVez', mv.dataset.mvez); } catch (x) { /* sem armazenamento */ } return render(); }
    const f = e.target.closest('[data-mf]'); if (f) { filtro = f.dataset.mf; render(); return; }
    if (e.target.closest('#meNovo')) return escolheNpc();
    if (e.target.closest('#meCopia')) return copiaPersonagem();
    if (e.target.closest('#meAle')) return window.NpcGen && NpcGen.abrir(() => render());
    const di = e.target.closest('[data-di]');
    if (di) {
      const a = di.dataset.di, art = di.closest('[data-did]'), id = art && art.dataset.did;
      if (a === 'nova') { const n = entradas().length + 1, x = { id: uid(), t: Date.now(), at: Date.now(), data: hoje(), titulo: 'Sessão ' + n, txt: '' }; DI().e[x.id] = x; gravaDia(); diaAberto = x.id; render(); const t = document.querySelector(`[data-did="${x.id}"] textarea`); if (t && temTeclado()) t.focus(); return; }
      if (a === 'env' && DI().e[id]) return enviaDia(DI().e[id]);
      if (a === 'apaga' && DI().e[id]) { if (confirmaDia !== id) { confirmaDia = id; di.textContent = 'Toque de novo'; setTimeout(() => { confirmaDia = ''; }, 3000); return; } delete DI().e[id]; DI().x[id] = Date.now(); confirmaDia = ''; gravaDia(); render(); return; }
    }
    const b = e.target.closest('[data-me]'); if (!b) return;
    const card = b.closest('.me-card,.me-ln'), id = card && card.dataset.id, a = b.dataset.me, x = B.fichas[id], jog = !x && jogadores().find(o => o.f.id === id);
    if (/^(pv|pm)[+-]$/.test(a) && x) { muda(x, a.slice(0, 2), a[2] === '+' ? 1 : -1); render(); return; }
    if (a === 'mais') { abertos.has(id) ? abertos.delete(id) : abertos.add(id); render(); const c = document.querySelector(`#me [data-id="${CSS.escape(id)}"]`); if (c) c.scrollIntoView({ block: 'nearest' }); return; }
    if (a === 'org' && (x || jog) && window.Pastas) { Pastas.organizar(id, render); return; }
    if (a === 'abrir' && x) { abrir(x.id); aba(0); return; }
    if (a === 'ver' && jog) { verFicha(jog.f, jog.de, jog.f.vme && jog.mesas.length ? { cod: jog.cod, fid: jog.fid, mid: jog.mesas[0] } : null); return; }
    if (a === 'dup' && x) { const c = JSON.parse(JSON.stringify(x)); c.id = uid(); c.criada = c.atualizado = Date.now(); const m = nomeDe(x).match(/^(.*?)(\s+(\d+))?$/); c.f.nome = m[1] + ' ' + ((+m[3] || 1) + 1); c.ordem = (x.ordem ?? x.criada) + .5; delete c.ss; B.fichas[c.id] = c; gravar(); if (window.Conta) Conta.touch(); render(); return; }
    if (a === 'apaga' && x) { if (confirmaApaga !== id) { confirmaApaga = id; b.textContent = 'Toque de novo'; setTimeout(() => { confirmaApaga = ''; }, 3000); return; }
      delete B.fichas[id]; B.apagadas[id] = Date.now(); if (B.atual === id) { const o = proxima(); B.atual = o.id; S = o; preencher(); window.Desfazer?.base(); } gravar(); if (window.Conta) Conta.touch(); render(); return; }
    if (a === 'ini' || a === 'addini') { const fx = x || (jog && jog.f); if (!fx) return; const mod = num(calc(fx).ini); const onde = Combate.entraFicha(fx, id, M().ini); gravar();
      render(); tt(`${nomeDe(fx)} ${onde === 'mapa' ? 'vai para a iniciativa do mapa' : 'entrou no combate'} (bônus ${fm(mod)}). Digite o total rolado.`); }
  });
  /* atualiza sozinho quando chegam fichas novas dos jogadores (e quando a nuvem traz NPCs de outro aparelho) */
  let assinatura = '';
  const assina = () => JSON.stringify([Object.keys(B.fichas).length, npcs().map(x => x.atualizado), jogadores().map(o => o.at), Object.values((B.diario || {}).e || {}).map(e => e.at), Object.values(B.mesas || {}).map(m => m.at), Object.values(B.mesasJ || {}).map(m => m.at), tela === 'painel' ? Combate.publica() : 0]);
  setInterval(() => { if (aba.n === 7 && !(window.Mesa && Mesa.aberta()) && !document.getElementById('modal') && !document.activeElement?.matches?.('#me :is(input,textarea,select)') && assina() !== assinatura) render(); }, 3000);
  /* o Voltar do Android: fecha a mesa aberta, depois volta ao Painel; true = já tratou */
  function volta() { if (Mesa.aberta()) { document.querySelector('#me [data-mz=fecha]')?.click(); return true; } if (tela !== 'painel') { vai('painel'); return true; } return false; }
  window.Mestre = { render, calc, cartao, linha, ic, vai, volta };


  /* ---------- Magia com um toque: gasta os PM, rola o dano/cura do texto e mostra a CD ---------- */
  const textoMagia = s => magTexto(s).replace(/[\u0000-\u001f]/g, ' ');
  function rodadasDe(u) {
    const t = semAc(u || ''); if (!t || /instant/.test(t)) return 0;
    let m = t.match(/(\d+)\s*rodada/); if (m) return +m[1];
    m = t.match(/(\d+)\s*minuto/); if (m) return +m[1] * 10;
    if (/1 minuto|um minuto/.test(t)) return 10;
    return 0;
  }
  function lancar(nome) {
    const s = magTodas().find(x => x.n === nome); if (!s) return;
    const custo = num((String(s.p || '').match(/\d+/) || [0])[0]), cd = cdBase() + (CATB[s.c] || 0), tx = textoMagia(s);
    const dados = [...new Set((tx.match(/\b\d*d\d+(?:\s*[+-]\s*\d+)?/gi) || []).map(z => z.replace(/\s+/g, '')))].slice(0, 4);
    const pm = num(S.f.pm), pmt = num(S.f.pmt), rod = rodadasDe(s.u);
    modal(`<div class="mg-cab">${magImg(s)}<h2 class="titulo">${esc(s.n)}</h2></div>
      <div class="mg-info"><span>Custo <b>${esc(s.p || '—')}</b></span><span>CD <b>${CATB[s.c] ? cd : '—'}</b></span><span>${esc(s.t || '')}</span><span>${esc(s.r || '')}</span><span>${esc(s.u || '')}</span></div>
      <p class="nt mg-tx">${esc(tx.slice(0, 420))}${tx.length > 420 ? '…' : ''}</p>
      <p class="nt">PM agora: <b>${pm}</b>${pmt ? ` (+${pmt} temporários)` : ''}${custo > pm + pmt ? ' · <b class="neg">PM insuficientes</b>' : ''}</p>
      <div class="g g2"><button class="btn main" id="mgL"${custo > pm + pmt ? ' disabled' : ''}>Lançar${custo ? ' (−' + custo + ' PM)' : ''}</button><button class="btn o" data-fecha>Fechar</button></div>
      ${dados.length ? `<p class="nt" style="margin-top:8px">Rolar:</p><div class="mg-dados">${dados.map(d => `<button class="btn o" data-mgd="${esc(d)}">${esc(d)}</button>`).join('')}</div>` : ''}`);
    document.getElementById('mgL').onclick = () => {
      let falta = custo; const usaT = Math.min(num(S.f.pmt), falta); if (usaT) { S.f.pmt = String(num(S.f.pmt) - usaT); falta -= usaT; }
      S.f.pm = String(Math.max(0, num(S.f.pm) - falta));
      ['pm', 'pmt'].forEach(k => { const e = document.querySelector(`#fh [data-f="${k}"]`); if (e) e.value = S.f[k] || ''; });
      if (rod || /concentra/i.test(s.u || '')) { const o = S.ss || (S.ss = {}); o.mag = o.mag || []; if (!o.mag.some(m => m.n === s.n)) o.mag.push({ n: s.n, r: rod }); }
      save(); if (window.Sessao && Sessao.render) Sessao.render();
      tt(`${s.n} lançada${custo ? ': −' + custo + ' PM' : ''}${rod ? ` · ativa por ${rod} rodadas` : ''}.`);
      const bt = document.getElementById('mgL'); if (bt) { bt.disabled = true; bt.textContent = 'Lançada'; }
    };
    document.getElementById('modal').addEventListener('click', e => { const b = e.target.closest('[data-mgd]'); if (!b) return; const m = b.dataset.mgd.match(/(\d*)d(\d+)([+-]\d+)?/i); fecharModal();
      Dados3D.rolarCom({ pool: { ['d' + m[2]]: +(m[1] || 1) }, mod: +(m[3] || 0), rotulo: s.n }); });
  }
  window.Magia = { lancar };
})();
