/* Mesa (0.6.0): o mestre cria uma mesa na aba Mestre, convida amigos e compartilha com eles NPCs, itens, magias e habilidades
   criadas; tem cena (com imagem), mural de avisos, próxima sessão, conversa com rolagens, combate compartilhado e presentes.
   Tudo passa pelas caixas de entrada dos amigos (Amigos.envia → caixas/{código}/itens), item t:'mesa' com op:
     mestre → jogador: convite, estado (JSON da parte pública), npc / npcoff, img, presente, tirar
     jogador → mestre: aceita, recusa, sai
     qualquer um → os outros da mesa: fala (conversa ou rolagem)
     pega (jogador → mestre) e pegou (resposta): tesouro do grupo, em recompensas.js, com o XP dado pelo mestre
   B.mesas  = {mid: mesa que eu mestro}   {id,nome,desc,at,jog:{cod:{nome,estado}},npcs:[id],itens,magias,hab,avisos,sessao,local,cena,iniOn,log,env}
   B.mesasJ = {mid: mesa em que eu jogo}  {id,mestre,mnome,nome,desc,estado:'convite'|'jogador',e,npcs:{nid:{f,at}},img,log,pres,rolar,at}
   B.mesasX = {mid: ts} mesas apagadas (para a nuvem não trazer de volta). */
(function () {
  'use strict';
  const MS = () => (B.mesas = B.mesas || {}), MJ = () => (B.mesasJ = B.mesasJ || {}), MX = () => (B.mesasX = B.mesasX || {});
  const A = () => window.Amigos;
  const nid = () => (A() ? A().novoId() : Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  const eu = () => (A() ? A().meuCod() : ''), euNome = () => (A() ? A().meuNome() : 'Aventureiro');
  const guarda = () => { gravar(); if (window.Conta) Conta.touch(); };
  const hora = t => { const d = new Date(t), h = new Date(); return d.toDateString() === h.toDateString() ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const quando = s => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? s : d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const falta = s => { const d = new Date(s) - Date.now(); if (!s || isNaN(d)) return ''; if (d < 0) return d > -6 * 36e5 ? 'acontecendo agora' : 'já passou'; const h = Math.floor(d / 36e5), m = Math.floor(d % 36e5 / 6e4); return h >= 48 ? 'faltam ' + Math.floor(h / 24) + ' dias' : h ? `faltam ${h} h ${m} min` : `faltam ${m} min`; };
  const juntaLog = (...ls) => { const m = new Map; ls.flat().forEach(x => { if (x && x.id) m.set(x.id, x); }); return [...m.values()].sort((a, b) => a.t - b.t).slice(-80); };
  const envia = (cod, m) => A() ? A().envia(cod, Object.assign({ t: 'mesa' }, m)) : Promise.reject(new Error('sem amigos'));
  const amigosLista = () => (A() ? A().lista() : []);

  /* ---------- nuvem ---------- */
  window.mesclarMesas = function (R) {
    const X = MX(); Object.entries(R.mesasX || {}).forEach(([k, v]) => { X[k] = Math.max(X[k] || 0, v); });
    for (const [k, nome] of [['mesas', 'mesas'], ['mesasJ', 'mesasJ']]) {
      const a = B[k] || {}, b = R[nome] || {}, r = {};
      new Set([...Object.keys(a), ...Object.keys(b)]).forEach(id => {
        const p = a[id], q = b[id]; let m = !p ? q : !q ? p : ((q.at || 0) > (p.at || 0) ? q : p);
        if (!m || (X[id] || 0) >= (m.at || 0)) return;
        m = Object.assign({}, m); m.log = juntaLog((p && p.log) || [], (q && q.log) || []); r[id] = m;
      });
      B[k] = r;
    }
  };

  /* A cena que os jogadores veem é a última revelada (m.cenaV); m.cena é o rascunho do mestre, que só vai com "Revelar cena". A imagem revelada
     fica em cenaV.img só enquanto o rascunho tem outra (`=` = a mesma do rascunho), para não guardar a foto duas vezes. */
  function cenaVista(m) { if (!m.cenaV) { const c = m.cena || {}; m.cenaV = c.at ? { t: c.t || '', txt: c.txt || '', img: c.img ? '=' : '', at: c.at } : { t: '', txt: '', img: '', at: 0 }; } return m.cenaV; }
  const imgVista = m => { const v = cenaVista(m).img; return v === '=' ? (m.cena || {}).img || '' : v || ''; };
  const temVista = m => { const v = cenaVista(m), o = v.img === '=' ? m.cena || {} : v; return !!(o.img || (o._im || {}).img); };   // _im = ainda não baixou da conta (imagens.js)
  function trocaImg(m, img) {
    const v = cenaVista(m), c = m.cena = m.cena || {};
    if (v.img === '=') { v.img = c.img || ''; if (!c.img && (c._im || {}).img) { delete v.img; v._im = { img: c._im.img }; } }
    delete c._im; if (img) c.img = img; else delete c.img; if (img && v.img === img) v.img = '=';
  }

  /* ---------- parte pública da mesa (o que os jogadores recebem) ---------- */
  function publico(m) {
    const ini = m.iniOn ? Combate.publica() : null;   // a do mapa, se a extensão está conectada (combate.js)
    return {
      nome: m.nome, desc: m.desc || '', mestre: { cod: eu(), nome: euNome() },
      jog: Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador').map(([cod, j]) => ({ cod, nome: j.nome, pres: j.pres && j.pres.ses === m.sessao ? j.pres.s : '' })),
      itens: m.itens || [], magias: m.magias || [], hab: m.hab || [], avisos: (m.avisos || []).slice(-30), sessao: m.sessao || '', local: m.local || '',
      cena: (c => ({ t: c.t || '', txt: c.txt || '', img: temVista(m), at: c.at || 0 }))(cenaVista(m)),
      npcs: (m.npcs || []).filter(id => B.fichas[id]), ini, mapa: Mapa.codDe(m.id), log: (m.log || []).slice(-50), ...Recompensa.publico(m)
    };
  }
  const imgJog = J => ((J.e || {}).cena || {}).img ? J.img : '';   // o mestre tirou a imagem: a antiga não fica
  const jogadoresDe = m => Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador').map(([c]) => c);
  const fichaPublica = x => { const { id, criada, atualizado, vis, visp, vism, npc, ordem, mc, ...r } = Itens.enxuta(x), m = magCriadasDe(x); if (m.length) r.mc = m; return r; };
  /* manda o estado (e as fichas dos NPCs que mudaram) para os jogadores, 1,5 s depois da última mudança */
  const esperaDif = {};
  function difunde(mid, extra) {
    clearTimeout(esperaDif[mid]);
    esperaDif[mid] = setTimeout(() => {
      const m = MS()[mid]; if (!m) return; const js = jogadoresDe(m); if (!js.length) return;
      const e = JSON.stringify(publico(m)); m.env = m.env || {};
      js.forEach(c => envia(c, Object.assign({ op: 'estado', mid, e }, extra || {})).catch(() => {}));
      (m.npcs || []).forEach(id => { const x = B.fichas[id]; if (!x || (m.env[id] || 0) >= (x.atualizado || 0)) return; m.env[id] = x.atualizado || Date.now(); const f = JSON.stringify(fichaPublica(x)); js.forEach(c => envia(c, { op: 'npc', mid, nid: id, f, at: m.env[id] }).catch(() => {})); });
      guarda();
    }, extra ? 300 : 1500);
  }
  function mandaTudo(m, cod) { // jogador novo: estado, NPCs e a imagem da cena
    envia(cod, { op: 'estado', mid: m.id, e: JSON.stringify(publico(m)) }).catch(() => {});
    (m.npcs || []).forEach(id => { const x = B.fichas[id]; if (x) envia(cod, { op: 'npc', mid: m.id, nid: id, f: JSON.stringify(fichaPublica(x)), at: x.atualizado || Date.now() }).catch(() => {}); });
    { const img = imgVista(m); if (img) envia(cod, { op: 'img', mid: m.id, img, at: cenaVista(m).at || Date.now() }).catch(() => {}); }
  }
  const muda = (m, extra) => { m.at = Date.now(); guarda(); difunde(m.id, extra); };
  const sis = (m, txt) => { (m.log = m.log || []).push({ id: nid(), de: '', nome: '', k: 'sis', txt, t: Date.now() }); m.log = m.log.slice(-80); };

  /* ---------- testes pedidos pelo mestre e presença (0.9.0) ---------- */
  const TIPOS = () => [...SK.map(([n], i) => ['sk:' + i, n.replace(/\|$/, '')]), ...SV.map(([n], i) => ['sv:' + i, n]), ...AT.map(([k, n]) => ['at:' + k, n]), ['ini', 'Iniciativa'], ['livre', 'd20 sem bônus']];
  const nomeTipo = t => (TIPOS().find(x => x[0] === t) || [t, t])[1];
  const numDe = el => { const n = parseInt(String(el ? el.textContent || el.value || el.placeholder || '' : '').replace('+', '').replace('−', '-'), 10); return isFinite(n) ? n : 0; };
  // bônus da ficha aberta (a do jogador) para o teste pedido
  function bonusDe(t) {
    if (t.startsWith('sk:')) return numDe(document.getElementById('s_' + t.slice(3)));
    if (t.startsWith('sv:')) { const x = SV[+t.slice(3)]; return x ? numDe(document.getElementById(x[2] + '_t')) : 0; }
    if (t.startsWith('at:')) return em(t.slice(3));
    if (t === 'ini') { const i = String(S.f.ini ?? '').trim(); return i ? numDe({ textContent: i }) : Regras.ini(); }
    return 0;
  }
  const PRES = { vou: ['✓', 'Vou'], talvez: ['?', 'Talvez'], nao: ['✕', 'Não vou'] };
  const sorteia = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + a[0] % n; };

  /* ---------- recebimento (vem de amigos.js) ---------- */
  let aberta = null; // {k:'m'|'j', id}
  const vendo = id => aberta && aberta.id === id && aba.n === 7 && document.visibilityState === 'visible';
  function recebe(d, de, nome, amigo) {
    const mid = String(d.mid || '').slice(0, 40), op = d.op; if (!mid) return;
    const m = MS()[mid], J = MJ()[mid];
    if (op === 'convite') {
      if (!amigo || m) return; delete MX()[mid]; // convidado de novo depois de sair
      MJ()[mid] = Object.assign(J || { log: [], npcs: {}, pres: [] }, { id: mid, mestre: de, mnome: nome, nome: String(d.mn || 'Mesa').slice(0, 60), desc: String(d.desc || '').slice(0, 400), estado: J && J.estado === 'jogador' ? 'jogador' : 'convite', at: Date.now() });
      if (!J || J.estado !== 'jogador') A().avisa(`${nome} convidou você para a mesa “${d.mn || 'Mesa'}”. Veja na aba Mestre.`, '', 'conv');
    } else if (J && J.mestre === de && op === 'edita') {   // o mestre mexeu na minha ficha (só se eu deixei: x.vme e a mesa em x.vism)
      const x = (B.fichas || {})[String(d.fid || '')]; if (!x || !x.vme || !(x.vism || []).includes(mid) || typeof d.f !== 'string' || d.f.length > 400000) return;
      let nf; try { nf = JSON.parse(d.f); } catch (e) { return; } if (!nf || typeof nf !== 'object' || !nf.f) return;
      const FICA = ['id', 'criada', 'atualizado', 'vis', 'visp', 'vism', 'vme', 'foto', 'npc', 'ordem', 'itim'];
      if (nf.itim && typeof nf.itim === 'object') for (const c in nf.itim) if (Itens.boa(nf.itim[c]) && !(x.itim && x.itim[c])) (x.itim = x.itim || {})[c] = nf.itim[c];   // o mestre só tem parte das ilustrações: soma, nunca tira
      // Uma edição enviada antes da entrega não restaura o inventário antigo.
      for(const k of ['arm','arv','eq'])if((x.invRev?.[k]||0)!==(nf.invRev?.[k]||0)){
        nf.l={...nf.l,[k]:x.l?.[k]||[]};
      }
      FICA.push('invRev');
      if (S === x) window.Desfazer?.fecha();
      // desde a 0.49.0 vem a lista do que o mestre mudou: o resto fica como está aqui (a vida gasta, o item recebido nesse meio tempo)
      if (Array.isArray(d.mu)) poePartes(x, nf, d.mu.filter(p => typeof p === 'string' && !FICA.includes(p.split('.')[0]))); else Object.keys(nf).forEach(k => { if (!FICA.includes(k)) x[k] = nf[k]; });
      arruma(x); x.atualizado = Date.now();
      gravar(); if (window.Conta) Conta.touch();
      if (S === x && !VER) preencher(); if (S === x) window.Desfazer?.base(); if (x.vis) A().mudou(x);
      A().avisa(`${nome} (mestre de “${J.nome}”) mexeu na ficha de ${nomeDe(x)}.`, de, 'mesa');
    } else if (J && J.mestre === de && ['estado', 'npc', 'npcoff', 'img', 'presente', 'tirar', 'teste', 'pegou'].includes(op)) {
      if (op === 'teste') { const x = { id: String(d.tid || '').slice(0, 30), tipo: String(d.tipo || 'livre').slice(0, 12), nome: String(d.tn || '').slice(0, 40), cd: +d.cd || 0, sec: !!d.sec, t: Date.now() }; if (!x.id) return;
        (J.testes = (J.testes || []).filter(y => y.id !== x.id)).push(x); J.testes = J.testes.slice(-10); A().avisa(`🎲 ${J.nome}: ${J.mnome} pede um teste de ${x.nome || nomeTipo(x.tipo)}${x.cd && !x.sec ? ' (CD ' + x.cd + ')' : ''}${x.sec ? ' (secreto)' : ''}.`, '', 'mesa'); }
      if (op === 'estado') {
        let e; try { e = JSON.parse(d.e); } catch (x) { return; } if (!e || typeof e !== 'object') return;
        const eAntes = J.e || {}, avAntes = new Set(((J.e || {}).avisos || []).map(a => a.id)), cenaAntes = (J.e || {}).cena || {}, sesAntes = (J.e || {}).sessao, mapaAntes = Mapa.valeCod((J.e || {}).mapa), vezAntes = J.e && J.e.ini ? (J.e.ini.lista[J.e.ini.vez] || {}).ref : '';
        J.e = e; J.nome = e.nome || J.nome; J.mnome = (e.mestre || {}).nome || J.mnome; J.estado = 'jogador'; J.log = juntaLog(J.log || [], e.log || []); J.at = Date.now();
        Object.keys(J.npcs || {}).forEach(k => { if (!(e.npcs || []).includes(k)) delete J.npcs[k]; });
        if (Mapa.valeCod(e.mapa) && e.mapa !== mapaAntes && !Mapa.aberto()) A().avisa(`🗺️ ${J.nome}: o mapa do mestre está aberto. Entre pela mesa, na aba Mestre.`, '', 'mesa');
        if (!vendo(mid)) {
          const novo = (e.avisos || []).find(a => !avAntes.has(a.id));
          if (novo) A().avisa(`📜 ${J.nome}: ${novo.txt}`, '', 'mural');
          else if ((e.cena || {}).at && (e.cena || {}).at !== cenaAntes.at && e.cena.t) A().avisa(`🎭 ${J.nome}: nova cena — ${e.cena.t}`, '', 'mural');
          if (novo || ((e.cena || {}).at && (e.cena || {}).at !== cenaAntes.at && e.cena.t)) {} else if (e.sessao && e.sessao !== sesAntes) A().avisa(`📅 ${J.nome}: próxima sessão ${quando(e.sessao)}.`, '', 'mural');
        }
        { const n = Recompensa.novidade(J, eAntes); if (n) A().avisa(n, '', 'pres'); if (window.Retrato && S) setTimeout(() => Retrato.desenha(), 0); }
        if (e.sessao !== sesAntes) setTimeout(lembretes, 100);
        const vez = e.ini ? (e.ini.lista[e.ini.vez] || {}).ref : '';
        if (vez && vez !== vezAntes && String(vez).startsWith('j:' + eu() + ':')) A().avisa(`⚔️ ${J.nome}: é a sua vez!`, '', 'vez');
      }
      if (op === 'pegou') Recompensa.pegou(J, d);
      if (op === 'npc') { let f; try { f = JSON.parse(d.f); } catch (x) { return; } if (f && f.f) (J.npcs = J.npcs || {})[String(d.nid).slice(0, 40)] = { f, at: +d.at || Date.now() }; }
      if (op === 'npcoff') delete (J.npcs || {})[d.nid];
      if (op === 'img') { if (typeof d.img === 'string' && d.img.length < 700000 && d.img.startsWith('data:image/')) J.img = d.img; }
      if (op === 'presente') { const p = { id: String(d.id || nid()).slice(0, 30), po: Math.max(0, +d.po || 0), item: d.item && typeof d.item === 'object' ? { n: String(d.item.n || '').slice(0, 80), d: String(d.item.d || '').slice(0, 800), e: String(d.item.e || '').slice(0, 6) } : null, txt: String(d.txt || '').slice(0, 200), t: Date.now() };
        (J.pres = J.pres || []).push(p); A().avisa(`🎁 ${J.mnome} mandou um presente na mesa “${J.nome}”${p.po ? ': ' + p.po + ' PO' : ''}${p.item ? (p.po ? ' e ' : ': ') + p.item.n : ''}.`, '', 'pres'); }
      if (op === 'tirar') { const n = J.nome; delete MJ()[mid]; MX()[mid] = Date.now(); if (aberta && aberta.id === mid) aberta = null; A().avisa(d.fim ? `A mesa “${n}” foi encerrada pelo mestre.` : `Você saiu da mesa “${n}”.`, '', 'mural'); tiraDasFichas(mid); }
      if (MJ()[mid]) MJ()[mid].at = Date.now();
    } else if (m && m.jog && m.jog[de] && m.jog[de].estado === 'jogador' && ['resultado', 'presenca', 'ini', 'pega'].includes(op)) {
      const j = m.jog[de]; j.nome = nome;
      if (op === 'ini') { if (m.iniOn && d.fid) Combate.daMesa(de, String(d.fid).slice(0, 40), String(d.pn || nome).slice(0, 40), d.v === '' || d.v == null ? '' : Math.max(-99, Math.min(999, +d.v || 0)), Math.max(-50, Math.min(99, +d.b || 0))); return; }
      if (op === 'pega' && !Recompensa.pega(m, d, de, nome)) return;
      if (op === 'resultado') { const tt_ = (m.testes || []).find(x => x.id === d.tid); if (!tt_) return; tt_.res = tt_.res || {}; tt_.res[de] = { nome, pers: String(d.pers || '').slice(0, 40), total: +d.total || 0, d20: +d.d20 || 0, t: Date.now() };
        if (!vendo(mid)) A().avisa(`🎲 ${m.nome}: ${nome} rolou ${tt_.nome}: ${tt_.res[de].total}${tt_.cd ? (tt_.res[de].total >= tt_.cd ? ' (passou)' : ' (falhou)') : ''}.`, '', 'mesa'); }
      if (op === 'presenca' && PRES[d.s]) { j.pres = { s: d.s, ses: String(d.ses || ''), t: Date.now() }; if (j.pres.ses === m.sessao) { sis(m, `${nome}: ${PRES[d.s][1].toLowerCase()} na sessão.`); A().avisa(`📅 ${m.nome}: ${nome} — ${PRES[d.s][1]}.`, '', 'mesa'); } }
      muda(m);
    } else if (m && m.jog && m.jog[de] && ['aceita', 'recusa', 'sai'].includes(op)) {
      const j = m.jog[de]; j.nome = nome;
      if (op === 'aceita' && j.estado !== 'jogador') { j.estado = 'jogador'; sis(m, `${nome} entrou na mesa.`); A().avisa(`${nome} entrou na mesa “${m.nome}”.`, '', 'mesa'); mandaTudo(m, de); }
      if (op === 'recusa') { j.estado = 'recusou'; A().avisa(`${nome} recusou o convite para “${m.nome}”.`, '', 'mesa'); }
      if (op === 'sai') { j.estado = 'saiu'; sis(m, `${nome} saiu da mesa.`); A().avisa(`${nome} saiu da mesa “${m.nome}”.`, '', 'mesa'); }
      muda(m);
    } else if (op === 'fala') {
      const x = { id: String(d.id || '').slice(0, 30), de, nome: String(nome).slice(0, 30), pers: String(d.pers || '').slice(0, 40), k: d.k === 'rola' ? 'rola' : 'chat', txt: String(d.txt || '').slice(0, 600), t: +d.quando || Date.now() };
      if (!x.id || !x.txt) return;
      if (m && m.jog && m.jog[de] && m.jog[de].estado === 'jogador') { m.log = juntaLog(m.log || [], [x]); muda(m); }
      else if (J && (J.mestre === de || ((J.e || {}).jog || []).some(j => j.cod === de))) { J.log = juntaLog(J.log || [], [x]); J.at = Date.now(); }
      else return;
      if (!vendo(mid) && x.k === 'chat') A().avisa(`💬 ${(m || J).nome} · ${x.nome}: ${x.txt}`, '', 'chat');
    } else return;
    guarda(); if (aba.n === 7) render();
  }
  function tiraDasFichas(mid) { lista().forEach(x => { if ((x.vism || []).includes(mid)) { x.vism = x.vism.filter(z => z !== mid); x.vis = x.visp === 'todos' || (x.visp || []).length > 0; } }); }

  /* nome dos amigos muda: atualiza nas mesas que eu mestro */
  function nomeAmigo(cod, nome) { Object.values(MS()).forEach(m => { const j = (m.jog || {})[cod]; if (j && j.nome !== nome) { j.nome = nome; if (j.estado === 'jogador') muda(m); } }); Object.values(MJ()).forEach(J => { if (J.mestre === cod) J.mnome = nome; }); }
  function meuNomeMudou() { Object.values(MS()).forEach(m => { if (jogadoresDe(m).length) muda(m); }); }

  /* ---------- falar e rolar na mesa ---------- */
  function membros(mid) {
    const m = MS()[mid], J = MJ()[mid];
    if (m) return jogadoresDe(m);
    if (J) return [J.mestre, ...(((J.e || {}).jog) || []).map(j => j.cod)].filter(c => c && c !== eu());
    return [];
  }
  function fala(mid, k, txt) {
    const m = MS()[mid], J = MJ()[mid]; if (!m && !J) return;
    const pers = m ? 'Mestre' : (S && !S.npc ? nomeDe(S) : ''), x = { id: nid(), de: eu(), nome: euNome(), pers, k, txt: String(txt).slice(0, 600), t: Date.now() };
    if (m) { m.log = juntaLog(m.log || [], [x]); m.at = Date.now(); } else { J.log = juntaLog(J.log || [], [x]); J.at = Date.now(); }
    guarda(); membros(mid).forEach(c => envia(c, { op: 'fala', mid, id: x.id, k, txt: x.txt, pers, quando: x.t }).catch(() => {}));
    if (m) difunde(mid);
  }
  let rolaMesa = '', rolaTeste = null, rolaSeg = '';
  addEventListener('ficha:rolagem', e => {
    if (VER) return; const d = e.detail || {};
    if (rolaSeg && d.rotulo === 'Em segredo') { const m = MS()[rolaSeg]; rolaSeg = ''; if (m) { (m.seg = m.seg || []).push({ txt: d.txt, total: d.total, t: Date.now() }); m.seg = m.seg.slice(-12); guarda(); if (aba.n === 7) render(); } return; }
    if (rolaTeste && String(d.rotulo || '').startsWith('Teste: ')) { const r = rolaTeste; rolaTeste = null; mandaResultado(r.mid, r.x, d.total, 0); }
    if (d.rotulo === 'Na mesa' && rolaMesa) { const id = rolaMesa; rolaMesa = ''; fala(id, 'rola', `${d.txt}: ${d.total}${d.crit ? ' · CRÍTICO!' : d.falha ? ' · falha crítica' : ''}`); if (aba.n === 7) render(); return; }
    const txt = `${d.rotulo || 'Rolagem'}: ${d.total}${d.txt ? ' (' + d.txt + ')' : ''}${d.crit ? ' · CRÍTICO!' : d.falha ? ' · falha crítica' : ''}`;
    Object.values(MS()).forEach(m => { if (m.rolar) fala(m.id, 'rola', txt); });
    Object.values(MJ()).forEach(J => { if (J.rolar && J.estado === 'jogador') fala(J.id, 'rola', txt); });
    if (aberta && aba.n === 7) render();
  });

  function mandaResultado(mid, x, total, d20) {
    const J = MJ()[mid]; if (!J) return;
    envia(J.mestre, { op: 'resultado', mid, tid: x.id, total, d20, pers: S && !S.npc ? nomeDe(S) : '' }).catch(() => tt('Sem conexão: o resultado não foi.'));
    J.testes = (J.testes || []).filter(y => y.id !== x.id); J.at = Date.now(); guarda(); if (aba.n === 7) render();
  }
  function testesJog(J) {
    const L = J.testes || []; if (!L.length) return '';
    return `<div class="card mz-sec mz-teste"><h3>Testes pedidos pelo mestre</h3>${L.map(x => { const bn = bonusDe(x.tipo); return `<div class="mz-coisa"><div><b>${esc(x.nome || nomeTipo(x.tipo))}</b><small>${x.sec ? 'Secreto: o resultado vai só para o mestre' : x.cd ? 'CD ' + x.cd : 'Sem CD informada'} · bônus de ${esc(nomeDe(S))}: ${bn >= 0 ? '+' : ''}${bn}</small></div><div class="mz-bts"><button class="btn main" data-mz="rolateste" data-id="${esc(x.id)}">Rolar</button></div></div>`; }).join('')}</div>`;
  }
  function presJog(J) {
    const e = J.e || {}; if (!e.sessao) return '';
    const meu = J.presenca && J.presenca.ses === e.sessao ? J.presenca.s : '';
    return `<div class="card mz-sec"><h3>Você vai na sessão?</h3><p class="nt">${esc(quando(e.sessao))}${e.local ? ' · ' + esc(e.local) : ''}</p><div class="ch mz-pres">${Object.entries(PRES).map(([k, [ic, n]]) => `<button data-mz="pres" data-pres="${k}" class="${meu === k ? 'on' : ''}">${ic} ${n}</button>`).join('')}</div>
      ${(e.jog || []).length ? `<div class="mz-presl">${(e.jog || []).map(j => `<span class="p-${j.pres || 'x'}">${j.pres ? PRES[j.pres][0] : '—'} ${esc(j.nome)}${j.cod === eu() ? ' (você)' : ''}</span>`).join('')}</div>` : ''}</div>`;
  }
  function presMestre(m) {
    if (!m.sessao) return ''; const js = Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador'); if (!js.length) return '';
    const st = j => j.pres && j.pres.ses === m.sessao ? j.pres.s : '';
    const n = k => js.filter(([, j]) => st(j) === k).length;
    return `<div class="mz-presl"><b>Presença:</b> ${js.map(([, j]) => `<span class="p-${st(j) || 'x'}">${st(j) ? PRES[st(j)][0] : '—'} ${esc(j.nome)}</span>`).join('')}<small>${[[n('vou'), n('vou') === 1 ? 'vai' : 'vão'], [n('talvez'), 'talvez'], [n('nao'), n('nao') === 1 ? 'não vai' : 'não vão'], [js.length - n('vou') - n('talvez') - n('nao'), 'sem resposta']].filter(([q]) => q).map(q => q.join(' ')).join(' · ')}</small></div>`;
  }
  function testesMestre(m) {
    const js = Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'jogador');
    return `<div class="card mz-sec mz-teste"><h3>Pedir um teste</h3><p class="nt">O jogador recebe o aviso, rola com o bônus da ficha dele e o resultado volta para você.</p>
      <select id="mzTt">${TIPOS().map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
      <div class="g g2" style="margin-top:6px"><input id="mzTc" type="number" inputmode="numeric" placeholder="CD (opcional)"><select id="mzTp"><option value="">Toda a mesa</option>${js.map(([c, j]) => `<option value="${esc(c)}">${esc(j.nome)}</option>`).join('')}</select></div>
      <label class="vis mz-rolo"><input type="checkbox" id="mzTs"><span><b>Teste secreto</b><small>O jogador não vê o resultado nem a CD; só você.</small></span></label>
      <button class="btn main" data-mz="pedeteste" style="width:100%">Pedir teste</button>
      ${(m.testes || []).slice().reverse().slice(0, 6).map(x => `<div class="mz-tres"><b>${esc(x.nome)}${x.cd ? ' · CD ' + x.cd : ''}${x.sec ? ' · 🔒' : ''}</b><small>${hora(x.t)}</small>${(x.para || []).map(c => { const r = (x.res || {})[c], nm = (m.jog[c] || {}).nome || c; return `<span class="${r ? (x.cd ? (r.total >= x.cd ? 'ok' : 'no') : 'r') : 'esp'}">${esc(nm)}${r && r.pers ? ' (' + esc(r.pers) + ')' : ''}: ${r ? r.total + (x.cd ? (r.total >= x.cd ? ' ✓' : ' ✕') : '') : 'esperando…'}</span>`; }).join('')}</div>`).join('')}</div>
      <div class="card mz-sec"><h3>Rolar em segredo</h3><p class="nt">Só você vê; não vai para a conversa da mesa.</p><div class="mz-rolar">${['d20', 'd12', 'd10', 'd8', 'd6', 'd4', 'd100'].map(d => `<button class="btn o" data-mz="seg" data-sd="${d}">${d}</button>`).join('')}</div>
      ${(m.seg || []).length ? `<div class="mz-seg">${m.seg.slice().reverse().map(r => `<span>${esc(r.txt)}: <b>${r.total}</b> <small>${hora(r.t)}</small></span>`).join('')}</div>` : ''}</div>`;
  }

  /* ---------- telas ---------- */
  let sub = 'mesa', confirma = '';
  const SUB_M = [['mesa', 'Mesa', 'mesa'], ['grupo', 'Jogadores', 'gente'], ['testes', 'Testes', 'dado'], ['tesouro', 'Tesouro e XP', 'bau'], ['coisas', 'Compartilhar', 'envia'], ['chat', 'Conversa', 'fala'], ['combate', 'Combate', 'espadas']];
  const SUB_J = [['mesa', 'Mesa', 'mesa'], ['tesouro', 'Tesouro', 'bau'], ['coisas', 'Recebidos', 'envia'], ['grupo', 'Grupo', 'gente'], ['chat', 'Conversa', 'fala'], ['combate', 'Combate', 'espadas']];
  const ic = k => Mestre.ic(k), sessaoDe = (k, x) => k === 'm' ? x.sessao : (x.e || {}).sessao, localDe = (k, x) => k === 'm' ? x.local : (x.e || {}).local;
  /* todas as mesas em que estou: {k:'m'|'j', x}; primeiro a de sessão mais próxima, depois a mexida por último */
  function todas() {
    const t0 = Date.now() - 6 * 36e5, prox = o => { const d = +new Date(sessaoDe(o.k, o.x)); return d > t0 ? d : Infinity; };
    return [...Object.values(MS()).map(x => ({ k: 'm', x })), ...Object.values(MJ()).filter(j => j.estado === 'jogador').map(x => ({ k: 'j', x }))].sort((a, b) => prox(a) - prox(b) || (b.x.at || 0) - (a.x.at || 0));
  }
  const convitesHtml = () => Object.values(MJ()).filter(j => j.estado === 'convite').map(j => `<div class="mz-conv"><div><b>${esc(j.nome)}</b><small>${esc(j.mnome || 'Um amigo')} convidou você${j.desc ? ' · ' + esc(j.desc) : ''}</small></div><button class="btn main" data-mz="aceita" data-mid="${esc(j.id)}">Entrar</button><button class="btn o" data-mz="recusa" data-mid="${esc(j.id)}">Recusar</button></div>`).join('');
  /* faixa da mesa: a imagem da cena, o nome e a próxima sessão. compacta = no Painel e na lista (toca e abre) */
  function faixa(k, x, compacta) {
    const img = k === 'm' ? (x.cena || {}).img : imgJog(x), s = sessaoDe(k, x), l = localDe(k, x), nj = k === 'm' ? jogadoresDe(x).length : ((x.e || {}).jog || []).length, novos = k === 'j' ? (x.testes || []).length + (x.pres || []).length + Recompensa.conta(x) : 0;
    const txt = `<small>${k === 'm' ? 'Você é o mestre' : 'Mestre: ' + esc(x.mnome || '—')}${nj ? ` · ${nj} ${nj === 1 ? 'jogador' : 'jogadores'}` : ''}</small><h2>${esc(x.nome)}</h2><p>${s ? `<b>${esc(falta(s).replace(/^./, c => c.toUpperCase()))}</b> ${esc(quando(s))}${l && !compacta ? ' · ' + esc(l) : ''}` : 'Sem sessão marcada'}</p>`;
    return `<${compacta ? `button data-mz="abre" data-mk="${k}" data-mid="${esc(x.id)}"` : 'div'} class="mz-faixa${img ? ' img' : ''}${compacta ? ' c' : ''}">${img ? `<img src="${img}" alt="">` : ic('brasao')}<span class="mz-ft">${txt}</span>${compacta && novos ? `<em class="mz-novo">${novos}</em>` : ''}</${compacta ? 'button' : 'div'}>`;
  }
  function cartaoLista() {
    const conta = window.Conta && Conta.user(), T = todas(), g = (k, t) => { const L = T.filter(o => o.k === k); return L.length ? `<h3 class="me-h">${t}</h3><div class="mz-grade">${L.map(o => faixa(o.k, o.x, true)).join('')}</div>` : ''; };
    return `${conta ? '' : '<p class="nt">Entre na conta e adicione amigos para criar uma mesa ou ser convidado para uma.</p>'}${convitesHtml()}${conta ? `<button class="btn main lg" data-mz="nova">＋ Criar mesa</button>` : ''}${g('m', 'Você mestra')}${g('j', 'Você joga')}`;
  }
  function abas(L) { return `<div class="me-sub" role="tablist">${L.map(([k, n, i]) => { const J = aberta.k === 'j' && MJ()[aberta.id], q = J ? k === 'tesouro' ? Recompensa.conta(J) + Recompensa.tesouros(J) : k === 'mesa' ? (J.testes || []).length + (J.pres || []).length : 0 : 0; return `<button type="button" role="tab" aria-selected="${sub === k}" data-mzs="${k}" class="${sub === k ? 'on' : ''}">${ic(i)}${n}${q ? `<em>${q}</em>` : ''}</button>`; }).join('')}</div>`; }
  const topoMesa = (k, x) => `<button type="button" class="mz-volta" data-mz="fecha"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Mestre</button>${faixa(k, x)}`;
  /* fichas que os jogadores liberaram para esta mesa */
  function fichasDa(m) {
    const L = [], so = (B.social || {}).fichas || {};
    jogadoresDe(m).forEach(cod => Object.entries(so[cod] || {}).forEach(([fid, v]) => { if (v && v.f && !v.off && (v.mesas || []).includes(m.id)) { try { const f = arruma(JSON.parse(JSON.stringify(v.f))); f.id = 'j:' + cod + ':' + fid; L.push({ f, cod, de: (m.jog[cod] || {}).nome || cod }); } catch (e) { /* ficha estragada */ } } }));
    return L;
  }
  function logHtml(L, mestreCod) {
    return `<div class="mz-log" id="mzLog">${L.map(x => x.k === 'sis' ? `<p class="mz-sis">${esc(x.txt)}</p>` : `<div class="mz-msg ${x.de === eu() ? 'eu' : ''} ${x.k}"><small><b>${esc(x.nome || '?')}</b>${x.pers && x.pers !== x.nome ? ' · ' + esc(x.pers) : ''}${x.de && x.de === mestreCod ? ' · mestre' : ''} · ${hora(x.t)}</small><p>${x.k === 'rola' ? '🎲 ' : ''}${esc(x.txt)}</p></div>`).join('') || '<p class="nt c">Nada ainda. Diga oi para a mesa!</p>'}</div>
      <div class="amadd"><textarea id="mzTxt" rows="1" maxlength="600" placeholder="Mensagem para a mesa" ${TX}></textarea><button class="btn main" data-mz="fala">Enviar</button></div>
      <div class="mz-rolar"><span>Rolar na mesa:</span>${['d20', 'd12', 'd10', 'd8', 'd6', 'd4', 'd100'].map(d => `<button class="btn o" data-mzr="${d}">${d}</button>`).join('')}</div>`;
  }
  function cenaHtml(c, img) {
    if (!c || (!c.t && !c.txt && !img)) return '<p class="nt">Nenhuma cena ainda.</p>';
    return `<div class="mz-cena">${img ? `<img src="${img}" alt="" data-mz="zoom">` : ''}${c.t ? `<h3>${esc(c.t)}</h3>` : ''}${c.txt ? `<p>${esc(c.txt).replace(/\n/g, '<br>')}</p>` : ''}</div>`;
  }
  function iniHtml(ini) {
    if (!ini || !ini.lista || !ini.lista.length) return '<p class="nt">Nenhum combate agora.</p>';
    return `<div class="ini-topo"><b>Rodada ${ini.rod}</b><span>Vez de <b>${esc((ini.lista[ini.vez] || {}).n || '—')}</b></span></div><ol class="ini-lista mz-ini">${ini.lista.map((it, i) => `<li class="${i === ini.vez ? 'vez' : ''}${String(it.ref || '').startsWith('j:' + eu() + ':') ? ' meu' : ''}"><b class="mz-v">${it.v === '' || it.v == null ? '—' : esc(it.v)}</b><span>${esc(it.n)}</span></li>`).join('')}</ol>`;
  }
  const itemHtml = (x, botoes) => `<div class="mz-coisa"><div><b>${esc(x.n)}</b><small>${esc([x.k, x.e ? x.e + ' esp.' : '', x.c, x.pre ? 'Pré: ' + x.pre : ''].filter(Boolean).join(' · '))}</small>${x.d ? `<p>${esc(typeof x.d === 'string' ? x.d : (x.d || []).map(b => b.t || '').join(' ')).slice(0, 400)}</p>` : ''}</div><div class="mz-bts">${botoes}</div></div>`;
  const magiaHtml = (s, botoes) => `<div class="mz-coisa"><div><b>${gis(s.e)}${esc(s.n)}</b><small>${esc([s.e, s.c, s.p, s.t].filter(Boolean).join(' · '))}</small>${s.d ? `<p>${esc(typeof s.d === 'string' ? s.d : (s.d || []).map(b => b.t || '').join(' ')).slice(0, 300)}</p>` : ''}</div><div class="mz-bts">${botoes}</div></div>`;

  function telaMestre(m) {
    const js = Object.entries(m.jog || {}), cz = (m.cena || {});
    let h = `${topoMesa('m', m)}${abas(SUB_M)}<div class="mz-cols${sub === 'chat' || sub === 'grupo' || sub === 'combate' ? ' uma' : ''}">`;
    if (sub === 'mesa') h += `<div class="card mz-sec"><h3>Mesa</h3><label>Nome</label><input data-mzi="nome" value="${esc(m.nome)}" maxlength="60"><label>Descrição</label><input data-mzi="desc" value="${esc(m.desc || '')}" maxlength="300" placeholder="Campanha, tom, horário de sempre…">
        <div class="mz-quando"><div><label>Próxima sessão</label><input type="datetime-local" data-mzi="sessao" value="${esc(m.sessao || '')}"></div><div><label>Onde</label><input data-mzi="local" value="${esc(m.local || '')}" placeholder="Discord, casa do Fulano…"></div></div>
        <button class="btn o" data-mz="avsessao" style="margin-top:8px">Avisar a mesa da sessão</button>${presMestre(m)}</div>
      ${Mapa.cartaoMesa(m, true)}
      <div class="card mz-sec"><h3>Cena</h3><p class="nt">O que os jogadores veem agora: título, texto e uma imagem (mapa, retrato, pista).</p><input data-mzi="cena.t" value="${esc(cz.t || '')}" placeholder="Título (ex.: A taverna do Corvo)"><textarea data-mzi="cena.txt" rows="4" placeholder="Descreva a cena…" ${TX}>${esc(cz.txt || '')}</textarea>
        ${cz.img ? `<img class="mz-thumb" src="${cz.img}" alt="">` : ''}<div class="mz-ac"><button class="btn o" data-mz="img">${cz.img ? 'Trocar imagem' : 'Pôr imagem'}</button>${cz.img ? '<button class="btn o" data-mz="semimg">Tirar</button>' : ''}<button class="btn main" data-mz="revela">Revelar cena</button></div></div>
      <div class="card mz-sec"><h3>Mural de avisos</h3><div class="amadd"><textarea id="mzAv" rows="1" maxlength="400" placeholder="Aviso para todos" ${TX}></textarea><button class="btn main" data-mz="aviso">Publicar</button></div>
        ${(m.avisos || []).slice().reverse().map(a => `<div class="mz-aviso"><p>${esc(a.txt)}</p><small>${hora(a.t)}</small><button class="linkbtn" data-mz="tiraav" data-aid="${esc(a.id)}">tirar</button></div>`).join('') || '<p class="nt">Nenhum aviso.</p>'}</div>
      <button class="btn o me-x" data-mz="apaga" style="width:100%">${confirma === 'apaga' ? 'Toque de novo para encerrar a mesa' : 'Encerrar a mesa'}</button>`;
    if (sub === 'grupo') {
      const conv = amigosLista().filter(a => !(m.jog || {})[a.cod] || ['recusou', 'saiu', 'fora'].includes(m.jog[a.cod].estado));
      const fichas = fichasDa(m);
      h += `<div class="card mz-sec"><h3>Jogadores</h3>${js.filter(([, j]) => !['fora'].includes(j.estado)).map(([c, j]) => `<div class="amg"><span class="av">${esc((j.nome || '?')[0].toUpperCase())}</span><div class="ami"><b>${esc(j.nome)}</b><small>${{ jogador: 'na mesa', convidado: 'convite enviado', recusou: 'recusou', saiu: 'saiu' }[j.estado] || j.estado}</small></div>
          ${j.estado === 'jogador' ? `<button class="btn o" data-mz="presente" data-cod="${esc(c)}">Presente</button><button class="btn o me-x" data-mz="tirajog" data-cod="${esc(c)}">${confirma === 'tj' + c ? 'Confirmar' : 'Tirar'}</button>` : j.estado === 'convidado' ? `<button class="btn o" data-mz="reconv" data-cod="${esc(c)}">Reenviar</button>` : ''}</div>`).join('') || '<p class="nt">Ninguém ainda: convide amigos abaixo.</p>'}
        <h3>Convidar</h3>${conv.length ? `<div class="ch">${conv.map(a => `<button data-mz="convida" data-cod="${esc(a.cod)}">＋ ${esc(a.nome)}</button>`).join('')}</div>` : '<p class="nt">Todos os seus amigos já estão na mesa (ou você ainda não tem amigos: aba Amigos).</p>'}</div>
        <h3 class="me-h">Fichas da mesa <small>${fichas.length}</small></h3><p class="nt">Aparecem aqui as fichas que os jogadores liberarem para “Mestre · ${esc(m.nome)}”.</p><div class="me-linhas">${fichas.map(o => Mestre.linha(o.f, o.de)).join('')}</div>`;
    }
    if (sub === 'coisas') {
      const nps = Object.values(B.fichas).filter(x => x.npc), sh = new Set(m.npcs || []);
      h += `<div class="card mz-sec"><h3>NPCs</h3><p class="nt">Os jogadores veem a ficha completa (só para ler) e as mudanças chegam sozinhas.</p>${nps.length ? `<div class="ch">${nps.map(x => `<button data-mz="npc" data-id="${esc(x.id)}" class="${sh.has(x.id) ? 'on' : ''}">${sh.has(x.id) ? '✓ ' : '＋ '}${esc(nomeDe(x))}</button>`).join('')}</div>` : '<p class="nt">Crie NPCs na aba Mestre primeiro.</p>'}</div>
        <div class="card mz-sec"><h3>Itens criados</h3>${(m.itens || []).map(x => itemHtml(x, `<button class="btn o me-x" data-mz="tira" data-q="itens" data-id="${esc(x.id)}">×</button>`)).join('')}
          <div class="g g2"><input id="mzIn" placeholder="Nome do item"><input id="mzIk" placeholder="Custo (ex.: 50 PO)"></div><div class="g g2"><input id="mzIe" placeholder="Espaços (ex.: 1)" inputmode="decimal"><span></span></div><textarea id="mzId" rows="2" placeholder="Descrição, efeito mágico…" ${TX}></textarea><button class="btn main" data-mz="additem">Compartilhar item</button></div>
        <div class="card mz-sec"><h3>Magias criadas</h3>${(m.magias || []).map(s => magiaHtml(s, `<button class="btn o me-x" data-mz="tira" data-q="magias" data-id="${esc(s.n)}">×</button>`)).join('')}
          ${(B.custom || []).filter(s => !(m.magias || []).some(z => z.n === s.n)).length ? `<p class="nt">Suas magias criadas (no Grimório › Criar magia):</p><div class="ch">${B.custom.filter(s => !(m.magias || []).some(z => z.n === s.n)).map(s => `<button data-mz="addmag" data-id="${esc(s.n)}">＋ ${esc(s.n)}</button>`).join('')}</div>` : '<p class="nt">Crie magias no Grimório (Criar magia) para compartilhar aqui.</p>'}</div>
        <div class="card mz-sec"><h3>Habilidades criadas</h3>${(m.hab || []).map(x => itemHtml(x, `<button class="btn o me-x" data-mz="tira" data-q="hab" data-id="${esc(x.id)}">×</button>`)).join('')}
          <div class="g g2"><input id="mzHn" placeholder="Nome (ex.: Bênção do Corvo)"><input id="mzHc" placeholder="Tipo (ex.: Talento, Dádiva, Maldição)"></div><input id="mzHp" placeholder="Pré-requisito (opcional)"><textarea id="mzHd" rows="2" placeholder="O que faz…" ${TX}></textarea><button class="btn main" data-mz="addhab">Compartilhar habilidade</button></div>`;
    }
    if (sub === 'testes') h += testesMestre(m);
    if (sub === 'tesouro') h += Recompensa.telaMestre(m);
    if (sub === 'chat') h += `<div class="card mz-sec"><label class="vis mz-rolo"><input type="checkbox" data-mz="rolar" ${m.rolar ? 'checked' : ''}><span><b>Mostrar minhas rolagens na mesa</b><small>Os dados que você rolar no app aparecem aqui para todos.</small></span></label>${logHtml(m.log || [], eu())}</div>`;
    if (sub === 'combate') h += `<div class="card mz-sec"><label class="vis mz-rolo"><input type="checkbox" data-mz="inion" ${m.iniOn ? 'checked' : ''}><span><b>Mostrar o combate aos jogadores</b><small>A ordem de iniciativa da aba Mestre (Combate) aparece para a mesa; quem é jogador recebe “é a sua vez”.</small></span></label>${iniHtml(Combate.publica())}<button type="button" class="btn main lg" data-mz="vaicomb">Conduzir o combate</button></div>`;
    return h + '</div>';
  }
  function telaJogador(J) {
    const e = J.e || {}, nps = Object.entries(J.npcs || {});
    let h = `${topoMesa('j', J)}${abas(SUB_J)}<div class="mz-cols${sub === 'chat' || sub === 'grupo' || sub === 'combate' ? ' uma' : ''}">`;
    if (!J.e) h += '<p class="nt">Esperando o mestre mandar a mesa (chega quando ele abrir o app).</p>';
    if (sub === 'mesa') h += `${e.desc ? `<p class="nt">${esc(e.desc)}</p>` : ''}${testesJog(J)}${Recompensa.xpJog(J)}${presJog(J)}${Mapa.cartaoMesa(J, false)}<div class="card mz-sec"><h3>Cena</h3>${cenaHtml(e.cena, imgJog(J))}</div>
      <div class="card mz-sec"><h3>Mural de avisos</h3>${(e.avisos || []).slice().reverse().map(a => `<div class="mz-aviso"><p>${esc(a.txt)}</p><small>${hora(a.t)}</small></div>`).join('') || '<p class="nt">Nenhum aviso.</p>'}</div>
      ${(J.pres || []).length ? `<div class="card mz-sec"><h3>Presentes do mestre</h3>${J.pres.map(p => `<div class="mz-coisa"><div><b>${[p.po ? p.po + ' PO' : '', p.item ? p.item.n : ''].filter(Boolean).join(' + ')}</b>${p.txt ? `<p>${esc(p.txt)}</p>` : ''}</div><div class="mz-bts"><button class="btn main" data-mz="receber" data-id="${esc(p.id)}">Guardar em ${esc(nomeDe(S))}</button></div></div>`).join('')}</div>` : ''}
      <button class="btn o me-x" data-mz="sair" style="width:100%">${confirma === 'sair' ? 'Toque de novo para sair da mesa' : 'Sair da mesa'}</button>`;
    if (sub === 'grupo') h += `<div class="card mz-sec"><h3>Mestre</h3><div class="amg"><span class="av">${esc((J.mnome || '?')[0].toUpperCase())}</span><div class="ami"><b>${esc(J.mnome)}</b><small>mestre</small></div></div>
        <h3>Jogadores</h3>${(e.jog || []).map(j => `<div class="amg"><span class="av">${esc((j.nome || '?')[0].toUpperCase())}</span><div class="ami"><b>${esc(j.nome)}${j.cod === eu() ? ' (você)' : ''}</b></div></div>`).join('') || '<p class="nt">Só você por enquanto.</p>'}
        <p class="nt">Para o mestre ver a sua ficha: na ficha, em “Quem pode ver esta ficha”, toque em “🎲 Mestre · ${esc(J.nome)}”.</p></div>`;
    if (sub === 'coisas') h += `<div class="card mz-sec"><h3>Itens dos jogadores</h3><button class="btn" data-entrega="${esc(J.id)}">Enviar ou receber na mesa</button></div><div class="card mz-sec"><h3>NPCs</h3>${nps.map(([k, v]) => `<div class="mz-coisa"><div><b>${esc(nomeDe(v.f))}</b><small>${esc([v.f.f.raca, classesDe(v.f)].filter(Boolean).join(' · ') || 'NPC')}</small></div><div class="mz-bts"><button class="btn o" data-mz="vernpc" data-id="${esc(k)}">Ver ficha</button></div></div>`).join('') || '<p class="nt">Nenhum NPC compartilhado.</p>'}</div>
      <div class="card mz-sec"><h3>Itens</h3>${(e.itens || []).map(x => itemHtml(x, `<button class="btn o" data-mz="pegaitem" data-id="${esc(x.id)}">Guardar na ficha</button>`)).join('') || '<p class="nt">Nenhum item.</p>'}</div>
      <div class="card mz-sec"><h3>Magias</h3>${(e.magias || []).map(s => magiaHtml(s, `<button class="btn o" data-mz="pegamag" data-id="${esc(s.n)}">${(B.custom || []).some(z => z.n === s.n) ? 'No grimório ✓' : 'Ao grimório'}</button>`)).join('') || '<p class="nt">Nenhuma magia.</p>'}</div>
      <div class="card mz-sec"><h3>Habilidades</h3>${(e.hab || []).map(x => itemHtml(x, `<button class="btn o" data-mz="pegahab" data-id="${esc(x.id)}">Adicionar à ficha</button>`)).join('') || '<p class="nt">Nenhuma habilidade.</p>'}</div>
      <p class="nt">“Guardar na ficha” e “Adicionar à ficha” usam a ficha aberta agora: <b>${esc(nomeDe(S))}</b>.</p>`;
    if (sub === 'tesouro') h += Recompensa.telaJogador(J);
    if (sub === 'chat') h += testesJog(J) + `<div class="card mz-sec"><label class="vis mz-rolo"><input type="checkbox" data-mz="rolar" ${J.rolar ? 'checked' : ''}><span><b>Mostrar minhas rolagens na mesa</b><small>Os dados que você rolar na ficha aparecem aqui para todos.</small></span></label>${logHtml(juntaLog(J.log || [], e.log || []), J.mestre)}</div>`;
    if (sub === 'combate') h += `<div class="card mz-sec">${iniHtml(e.ini)}${e.ini ? '' : '<p class="nt">Quando o mestre mostrar o combate, a ordem aparece aqui.</p>'}</div>`;
    return h + '</div>';
  }
  function tela() { const m = aberta && (aberta.k === 'm' ? MS()[aberta.id] : MJ()[aberta.id]); if (!m) { aberta = null; return ''; } return aberta.k === 'm' ? telaMestre(m) : telaJogador(m); }
  function render() {
    if (aba.n !== 7) return; const box = document.getElementById('me'); if (!box) return;
    const ae = document.activeElement;
    if (aberta) {
      if (ae && box.contains(ae) && ae.matches('input:not([type=checkbox]),textarea,select')) { const lg = document.getElementById('mzLog'); if (lg && sub === 'chat') { const tmp = document.createElement('div'); tmp.innerHTML = tela(); const n = tmp.querySelector('#mzLog'); if (n) { lg.innerHTML = n.innerHTML; lg.scrollTop = lg.scrollHeight; } } return; }
      box.innerHTML = tela(); if (!aberta) { Mestre.render(); return; }
      { const A = box.querySelector('.me-sub'), on = A && A.querySelector('.on'); if (on) A.scrollLeft = on.offsetLeft - A.offsetLeft - (A.clientWidth - on.offsetWidth) / 2; }
      const lg = document.getElementById('mzLog'); if (lg) lg.scrollTop = lg.scrollHeight;
    } else if (!(ae && box.contains(ae) && ae.matches('input,textarea,select'))) Mestre.render();
  }

  /* ---------- imagem da cena: JPEG até 900 px ---------- */
  function escolheImg(m) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { const f = inp.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = .82, u = c.toDataURL('image/jpeg', q); while (u.length > 450000 && q > .4) { q -= .1; u = c.toDataURL('image/jpeg', q); }
      trocaImg(m, u); URL.revokeObjectURL(img.src); m.at = Date.now(); guarda(); render(); tt('Imagem pronta. Toque em “Revelar cena” para mostrar aos jogadores.'); }; img.src = URL.createObjectURL(f); };
    inp.click();
  }

  /* ---------- toques ---------- */
  const esperaIn = {};
  document.addEventListener('input', e => {
    const el = e.target.closest('#me [data-mzi]'); if (!el || !aberta || aberta.k !== 'm') return; const m = MS()[aberta.id]; if (!m) return;
    const k = el.dataset.mzi; if (k.startsWith('cena.')) { cenaVista(m); m.cena = m.cena || {}; m.cena[k.slice(5)] = el.value; } else m[k] = el.value;
    m.at = Date.now(); clearTimeout(esperaIn[m.id]); esperaIn[m.id] = setTimeout(() => { guarda(); if (!k.startsWith('cena.')) difunde(m.id); if (k === 'sessao') lembretes(); }, 800);
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('#me input[type=checkbox][data-mz]'); if (!el || !aberta) return; const m = aberta.k === 'm' ? MS()[aberta.id] : MJ()[aberta.id]; if (!m) return;
    if (el.dataset.mz === 'rolar') { m.rolar = el.checked; tt(el.checked ? 'Suas rolagens vão aparecer na mesa.' : 'Suas rolagens ficam só com você.'); }
    if (el.dataset.mz === 'inion') { m.iniOn = el.checked; difunde(m.id); }
    m.at = Date.now(); guarda(); render();
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('#me [data-mz],#me [data-mzs],#me [data-mzr]'); if (!b || b.matches('input')) return;
    const ae = document.activeElement; if (ae && ae !== document.body && ae.closest && ae.closest('#me') && ae.blur) ae.blur(); // a tela redesenha depois do toque
    if (b.dataset.mzs) { sub = b.dataset.mzs; confirma = ''; render(); return; }
    const m = aberta && aberta.k === 'm' ? MS()[aberta.id] : null, J = aberta && aberta.k === 'j' ? MJ()[aberta.id] : null, cur = m || J;
    if (b.dataset.mzr) { if (!cur) return; rolaMesa = cur.id; Dados3D.rolarCom({ pool: { [b.dataset.mzr]: 1 }, mod: 0, rotulo: 'Na mesa' }); return; }
    const a = b.dataset.mz, mid = b.dataset.mid;
    if (a === 'nova') {
      modal(`<h2 class="titulo">Nova mesa</h2><input id="mzN" placeholder="Nome da mesa (ex.: Os Corvos de Ferro)" maxlength="60"><input id="mzD" placeholder="Descrição (opcional)" maxlength="300" style="margin-top:8px">
        <p class="nt">Depois é só convidar os amigos em Jogadores.</p><div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="mzOk">Criar</button></div>`);
      setTimeout(() => { const n = document.getElementById('mzN'); if (n && temTeclado()) n.focus(); }, 50);
      document.getElementById('mzOk').onclick = () => { const n = document.getElementById('mzN').value.trim() || 'Mesa', x = { id: 'M' + nid(), nome: n, desc: document.getElementById('mzD').value.trim(), at: Date.now(), criada: Date.now(), jog: {}, npcs: [], itens: [], magias: [], hab: [], avisos: [], log: [], cena: {}, iniOn: true, rolar: true };
        MS()[x.id] = x; sis(x, 'Mesa criada.'); guarda(); fecharModal(); aberta = { k: 'm', id: x.id }; sub = 'grupo'; render(); tt('Mesa criada. Convide os amigos.'); };
      return;
    }
    if (a === 'abre') { aberta = { k: b.dataset.mk, id: mid }; sub = 'mesa'; confirma = ''; render(); scrollTo(0, 0); return; }
    if (a === 'fecha') { aberta = null; confirma = ''; Mestre.render(); scrollTo(0, 0); return; }
    if (a === 'vaicomb') { aberta = null; Mestre.vai('combate'); return; }
    if (a === 'vai') { if (!MS()[mid] && !MJ()[mid]) return; aberta = { k: MS()[mid] ? 'm' : 'j', id: mid }; sub = b.dataset.sub; confirma = ''; render(); scrollTo(0, 0); return; }
    if (a === 'xp' && MS()[mid]) { Recompensa.janelaXp(MS()[mid]); return; }
    if (m && Recompensa.toqueMestre(m, a, b) || J && Recompensa.toqueJogador(J, a, b)) return;
    if (a === 'aceita' || a === 'recusa') { const j = MJ()[mid]; if (!j) return; envia(j.mestre, { op: a, mid }).catch(() => tt('Sem conexão: tente de novo.'));
      if (a === 'aceita') { j.estado = 'jogador'; j.rolar = true; j.at = Date.now(); aberta = { k: 'j', id: mid }; sub = 'mesa'; tt('Você entrou na mesa. Libere a ficha para o mestre em “Quem pode ver esta ficha”.'); } else { delete MJ()[mid]; MX()[mid] = Date.now(); tt('Convite recusado.'); }
      guarda(); if (aberta) render(); else Mestre.render(); return; }
    if (J) {
      if (a === 'sair') { if (confirma !== 'sair') { confirma = 'sair'; render(); setTimeout(() => { confirma = ''; }, 4000); return; }
        envia(J.mestre, { op: 'sai', mid: J.id }).catch(() => {}); tiraDasFichas(J.id); delete MJ()[J.id]; MX()[J.id] = Date.now(); aberta = null; guarda(); Mestre.render(); tt('Você saiu da mesa.'); return; }
      if (a === 'rolateste') { const x = (J.testes || []).find(y => y.id === b.dataset.id); if (!x) return; if (VER) { tt('Volte para a sua ficha antes de rolar.'); return; }
        const bn = bonusDe(x.tipo);
        if (x.sec) { const d = sorteia(20); mandaResultado(J.id, x, (d === 20 ? 25 : d === 1 ? -5 : d) + bn, d); tt('Rolado em segredo: o resultado foi só para o mestre.'); return; }
        rolaTeste = { mid: J.id, x }; Dados3D.rolarCom({ pool: { d20: 1 }, mod: bn, rotulo: 'Teste: ' + (x.nome || nomeTipo(x.tipo)) }); return; }
      if (a === 'pres') { const e2 = J.e || {}; if (!e2.sessao || !PRES[b.dataset.pres]) return; J.presenca = { s: b.dataset.pres, ses: e2.sessao }; J.at = Date.now();
        envia(J.mestre, { op: 'presenca', mid: J.id, s: b.dataset.pres, ses: e2.sessao }).then(() => tt('O mestre foi avisado: ' + PRES[b.dataset.pres][1] + '.')).catch(() => tt('Sem conexão: tente de novo.')); guarda(); render(); return; }
      if (a === 'vernpc') { const v = (J.npcs || {})[b.dataset.id]; if (v) verFicha(v.f, J.mnome + ' (mestre)'); return; }
      if (a === 'pegaitem') { const x = ((J.e || {}).itens || []).find(y => y.id === b.dataset.id); if (!x || !S) return; guardaItem(x); return; }
      if (a === 'pegamag') { const s = ((J.e || {}).magias || []).find(y => y.n === b.dataset.id); if (!magBoa(s)) return; if ((B.custom || []).some(z => z.n === s.n)) { tt('Essa magia já está no seu grimório.'); return; }
        B.custom.push(Object.assign({}, s, { own: 1, mesa: J.nome, at: Date.now() })); if (S && !S.known.includes(s.n)) S.known.push(s.n); salvarMagias(); save(); upd(); lst(); render(); tt(`${s.n} entrou no grimório e ficou ★ em ${nomeDe(S)}.`); return; }
      if (a === 'pegahab') { const x = ((J.e || {}).hab || []).find(y => y.id === b.dataset.id); if (!x || !S) return; (S.l.tal = S.l.tal || []).push({ n: x.n, c: x.c || '', pre: x.pre || '', d: x.d || '' }); save(); rtal(); tt(`${x.n} foi para os talentos de ${nomeDe(S)}.`); return; }
      if (a === 'receber') { const i = (J.pres || []).findIndex(p => p.id === b.dataset.id); if (i < 0 || !S) return; const p = J.pres[i];
        if (p.po) { maisMoeda(S, 'mo_po', p.po); const el = document.querySelector('[data-f="mo_po"]'); if (el) el.value = S.f.mo_po; }
        if (p.item && p.item.n) guardaItem(p.item, true); J.pres.splice(i, 1); save(); upd(); guarda(); render(); tt(`Presente guardado em ${nomeDe(S)}.`); return; }
    }
    if (a === 'fala') { const t = document.getElementById('mzTxt'); const v = t && t.value.trim(); if (!v || !cur) return; t.value = ''; t.style.height = ''; t.blur(); fala(cur.id, 'chat', v); render(); return; }
    if (a === 'zoom') { modal(`<img src="${b.src}" alt="" style="width:100%;border-radius:8px"><button class="btn o" data-fecha style="width:100%;margin-top:8px">Fechar</button>`); return; }
    if (!m) return;
    if (a === 'convida' || a === 'reconv') { const cod = b.dataset.cod, am = amigosLista().find(x => x.cod === cod); m.jog = m.jog || {}; m.jog[cod] = { nome: am ? am.nome : cod, estado: 'convidado' };
      try { await envia(cod, { op: 'convite', mid: m.id, mn: m.nome, desc: m.desc || '' }); tt('Convite enviado para ' + (am ? am.nome : cod) + '.'); } catch (x) { tt('Não consegui enviar (sem conexão?).'); }
      m.at = Date.now(); guarda(); render(); return; }
    if (a === 'tirajog') { const cod = b.dataset.cod; if (confirma !== 'tj' + cod) { confirma = 'tj' + cod; render(); setTimeout(() => { confirma = ''; }, 4000); return; }
      confirma = ''; envia(cod, { op: 'tirar', mid: m.id }).catch(() => {}); const n = (m.jog[cod] || {}).nome; m.jog[cod].estado = 'fora'; sis(m, `${n} foi tirado da mesa.`); muda(m); render(); return; }
    if (a === 'presente') { const cod = b.dataset.cod, j = m.jog[cod] || {};
      modal(`<h2 class="titulo">Presente para ${esc(j.nome)}</h2><p class="nt">Ouro e/ou um item; ${esc(j.nome)} guarda na ficha com um toque.</p><input id="mzPo" type="number" inputmode="numeric" placeholder="Peças de ouro (PO)">
        <select id="mzPi" style="margin-top:8px"><option value="">Sem item</option>${(m.itens || []).map(x => `<option value="${esc(x.id)}">${esc(x.n)}</option>`).join('')}</select><input id="mzPt" placeholder="Bilhete (opcional)" style="margin-top:8px" maxlength="200">
        <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="mzPok">Enviar</button></div>`);
      document.getElementById('mzPok').onclick = () => { const po = Math.max(0, +document.getElementById('mzPo').value || 0), it = (m.itens || []).find(x => x.id === document.getElementById('mzPi').value), txt = document.getElementById('mzPt').value.trim();
        if (!po && !it) { tt('Escolha ouro ou um item.'); return; } envia(cod, { op: 'presente', mid: m.id, id: nid(), po, item: it ? { n: it.n, d: it.d || '', e: it.e || '' } : null, txt }).then(() => tt('Presente enviado.')).catch(() => tt('Sem conexão.'));
        sis(m, `🎁 ${j.nome} recebeu ${[po ? po + ' PO' : '', it ? it.n : ''].filter(Boolean).join(' e ')}.`); muda(m); fecharModal(); render(); };
      return; }
    if (a === 'pedeteste') { const tipo = document.getElementById('mzTt').value, cd = Math.max(0, +document.getElementById('mzTc').value || 0), para0 = document.getElementById('mzTp').value, sec = document.getElementById('mzTs').checked;
      const para = para0 ? [para0] : jogadoresDe(m); if (!para.length) { tt('Ninguém na mesa ainda.'); return; }
      const x = { id: nid(), tipo, nome: nomeTipo(tipo), cd, sec, para, res: {}, t: Date.now() }; (m.testes = m.testes || []).push(x); m.testes = m.testes.slice(-10);
      para.forEach(c => envia(c, { op: 'teste', mid: m.id, tid: x.id, tipo, tn: x.nome, cd: sec ? 0 : cd, sec: sec ? 1 : 0 }).catch(() => {}));
      if (!sec) sis(m, `🎲 O mestre pediu um teste de ${x.nome}${cd ? ' (CD ' + cd + ')' : ''}${para0 ? ' para ' + ((m.jog[para0] || {}).nome || '') : ''}.`);
      m.at = Date.now(); guarda(); if (!sec) difunde(m.id); render(); tt('Teste pedido.'); return; }
    if (a === 'seg') { rolaSeg = m.id; Dados3D.rolarCom({ pool: { [b.dataset.sd]: 1 }, mod: 0, rotulo: 'Em segredo' }); return; }
    if (a === 'aviso') { const t = document.getElementById('mzAv'), v = t && t.value.trim(); if (!v) return; const av = { id: nid(), txt: v.slice(0, 400), t: Date.now() }; (m.avisos = m.avisos || []).push(av); m.avisos = m.avisos.slice(-30); t.value = ''; muda(m, { aviso: '📜 ' + m.nome + ': ' + v.slice(0, 120) }); render(); tt('Aviso publicado.'); return; }
    if (a === 'tiraav') { m.avisos = (m.avisos || []).filter(x => x.id !== b.dataset.aid); muda(m); render(); return; }
    if (a === 'avsessao') { if (!m.sessao) { tt('Escolha a data da próxima sessão.'); return; } const v = `📅 Próxima sessão: ${quando(m.sessao)}${m.local ? ' · ' + m.local : ''}`; (m.avisos = m.avisos || []).push({ id: nid(), txt: v, t: Date.now() }); muda(m, { aviso: m.nome + ' · ' + v }); lembretes(); render(); tt('A mesa foi avisada.'); return; }
    if (a === 'img') { escolheImg(m); return; }
    if (a === 'semimg') { trocaImg(m, ''); m.at = Date.now(); guarda(); render(); tt('Imagem tirada. Toque em “Revelar cena” para os jogadores verem a mudança.'); return; }
    if (a === 'revela') { m.cena = m.cena || {}; m.cena.at = Date.now(); delete m.cenaV; cenaVista(m); if (m.cena.img) jogadoresDe(m).forEach(c => envia(c, { op: 'img', mid: m.id, img: m.cena.img, at: m.cena.at }).catch(() => {}));
      sis(m, '🎭 Nova cena' + (m.cena.t ? ': ' + m.cena.t : '') + '.'); muda(m, { aviso: '🎭 ' + m.nome + ': nova cena' + (m.cena.t ? ' — ' + m.cena.t : '') }); render(); tt('Cena revelada.'); return; }
    if (a === 'npc') { const id = b.dataset.id; m.npcs = m.npcs || []; if (m.npcs.includes(id)) { m.npcs = m.npcs.filter(z => z !== id); jogadoresDe(m).forEach(c => envia(c, { op: 'npcoff', mid: m.id, nid: id }).catch(() => {})); if (m.env) delete m.env[id]; } else m.npcs.push(id); muda(m); render(); return; }
    if (a === 'additem') { const v = id => document.getElementById(id).value.trim(), n = v('mzIn'); if (!n) { tt('Escreva o nome do item.'); return; } (m.itens = m.itens || []).push({ id: nid(), n, k: v('mzIk'), e: v('mzIe'), d: v('mzId') }); muda(m); render(); tt('Item compartilhado.'); return; }
    if (a === 'addhab') { const v = id => document.getElementById(id).value.trim(), n = v('mzHn'); if (!n) { tt('Escreva o nome da habilidade.'); return; } (m.hab = m.hab || []).push({ id: nid(), n, c: v('mzHc'), pre: v('mzHp'), d: v('mzHd') }); muda(m); render(); tt('Habilidade compartilhada.'); return; }
    if (a === 'addmag') { const s = (B.custom || []).find(z => z.n === b.dataset.id); if (!s) return; const { own, ...r } = s; (m.magias = m.magias || []).push(r); muda(m); render(); return; }
    if (a === 'tira') { const q = b.dataset.q, id = b.dataset.id; m[q] = (m[q] || []).filter(x => (q === 'magias' ? x.n : x.id) !== id); muda(m); render(); return; }
    if (a === 'apaga') { if (confirma !== 'apaga') { confirma = 'apaga'; render(); setTimeout(() => { confirma = ''; }, 4000); return; }
      jogadoresDe(m).concat(Object.entries(m.jog || {}).filter(([, j]) => j.estado === 'convidado').map(([c]) => c)).forEach(c => envia(c, { op: 'tirar', mid: m.id, fim: 1 }).catch(() => {}));
      delete MS()[m.id]; MX()[m.id] = Date.now(); aberta = null; confirma = ''; guarda(); Mestre.render(); tt('Mesa encerrada.'); return; }
  });
  function guardaItem(x, quieto) {
    S.l.eq = S.l.eq || []; S.l.eq.push({ n: x.n, q: '1', e: x.e || '', s: x.e ? 'bolsa' : '' });
    if (x.d) S.f.magicos = ((S.f.magicos || '').trim() + `\n• ${x.n}: ${x.d}`).trim();
    save(); rl('eq'); rs(); const t = document.querySelector('[data-f="magicos"]'); if (t) t.value = S.f.magicos || '';
    if (!quieto) tt(`${x.n} foi para os equipamentos de ${nomeDe(S)}${x.d ? ' (a descrição foi para Itens mágicos)' : ''}.`);
  }
  document.addEventListener('keydown', e => { if (e.target.id === 'mzTxt' && e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); const b = document.querySelector('#me [data-mz="fala"]'); if (b) b.click(); } });
  /* combate compartilhado: quando o mestre mexe na iniciativa, a mesa recebe */
  let iniAss = '';
  setInterval(() => { const a = JSON.stringify(Combate.publica() || {}); if (a === iniAss) return; iniAss = a; Object.values(MS()).forEach(m => { if (m.iniOn && jogadoresDe(m).length) difunde(m.id); }); }, 2500);
  setInterval(() => { if (aberta && aba.n === 7 && sub === 'mesa' && !document.getElementById('modal')) { const s = document.querySelector('.mz-faixa p b'); if (s) { const x = aberta.k === 'm' ? MS()[aberta.id] : MJ()[aberta.id], ses = x && sessaoDe(aberta.k, x); if (ses) s.textContent = falta(ses).replace(/^./, c => c.toUpperCase()); } } }, 30000);

  const timersL = [];
  function lembretes() {
    const P = A() && A().plug('LocalNotifications'), on = !A() || A().avOn('lemb'), agora = Date.now(), L = [];
    Object.values(MS()).forEach(m => { if (m.sessao) L.push([m.id, m.nome, m.sessao, m.local]); });
    Object.values(MJ()).forEach(J => { const e = J.e || {}; if (J.estado === 'jogador' && e.sessao) L.push([J.id, J.nome, e.sessao, e.local]); });
    const ag = on ? L.map(([id, n, s, l]) => ({ id: 7e8 + (Math.abs([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 1e8), t: new Date(s).getTime() - 36e5, n, l })).filter(x => x.t > agora) : [];
    if (P) { const velhos = JSON.parse(localStorage.getItem('ficha:lemb') || '[]');
      P.cancel({ notifications: velhos.map(id => ({ id })) }).catch(() => {}).then(() => { if (ag.length) P.schedule({ notifications: ag.map(x => ({ id: x.id, title: 'Almas Impuras · Ficha', body: `⏰ ${x.n}: a sessão começa em 1 hora${x.l ? ' (' + x.l + ')' : ''}.`, schedule: { at: new Date(x.t), allowWhileIdle: true }, smallIcon: 'ic_stat_ficha', iconColor: '#d3a85c' })) }).catch(() => {}); });
      localStorage.setItem('ficha:lemb', JSON.stringify(ag.map(x => x.id))); return; }
    timersL.splice(0).forEach(clearTimeout);
    ag.filter(x => x.t - agora < 864e5).forEach(x => timersL.push(setTimeout(() => A() && A().avisa(`⏰ ${x.n}: a sessão começa em 1 hora${x.l ? ' (' + x.l + ')' : ''}.`, '', 'lemb'), x.t - agora)));
  }
  setTimeout(lembretes, 3000);
  function badge() { const b = document.getElementById('meb'); if (!b) return; const n = Object.values(MJ()).filter(j => j.estado === 'convite').length + Object.values(MJ()).reduce((s, j) => s + ((j.pres || []).length) + ((j.testes || []).length) + Recompensa.conta(j), 0); b.hidden = !n; b.textContent = n > 9 ? '9+' : n; }
  setInterval(badge, 2000); setTimeout(badge, 500);
  Recompensa.liga({ eu, nid, envia, guarda, muda, sis, ic, fichas: fichasDa, minhas: () => Object.values(MJ()).filter(j => j.estado === 'jogador'), render: () => { if (aba.n === 7) render(); }, avisa: t => A().avisa(t, '', 'pres'),
    grava: m => { m.at = Date.now(); guarda(); }, aberta: k => aberta && aberta.k === k ? MS()[aberta.id] || MJ()[aberta.id] : null,
    confirma: c => { if (c === undefined) return confirma; if (confirma === c) { confirma = ''; return true; } confirma = c; render(); setTimeout(() => { if (confirma === c) { confirma = ''; render(); } }, 4000); return false; } });
  window.Mesa = { recebe, todas, faixa, convitesHtml, fichas: fichasDa, jogadores: jogadoresDe, presenca: presMestre, testesPendentes: J => (J.testes || []).length, difunde: mid => { MS()[mid].at = Date.now(); guarda(); difunde(mid); }, lembretes, render, nomeAmigo, meuNomeMudou, aberta: () => !!aberta, tela, lista: cartaoLista, convites: () => Object.values(MJ()).filter(j => j.estado === 'convite').length };
})();
