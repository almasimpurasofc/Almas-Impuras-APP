/* Criar personagem (0.34.0), no Palco e no Altar desde a 0.53.0 (pedido do dono: interface de jogo de RPG). A mesma tela serve a três modos:
   'pj' personagem do jogador, 'npc' ficha completa do mestre (com nível) e 'nivel' subir de nível. Nos três o último passo é o Altar: tudo à vista, e um toque muda qualquer escolha.
   Palco = a arte viva da raça ou da classe atrás (racas.js, herois.js), uma faixa de retratos embaixo e o resumo do lado; passos de lista têm o texto do livro ao lado.
   O retrato do Altar é a imagem que o jogador escolheu (D.foto; em 'nivel', S.foto); sem ela, a arte da classe.
   Tudo fica num rascunho (localStorage 'ficha:criando', 'ficha:criando-npc') até Criar: fechar não perde nada e nenhuma ficha pela metade aparece na lista. Subir de nível não guarda
   rascunho e só muda a ficha no último toque. Nenhum passo trava. Nada é rolado sozinho.
   D = {f:{nome,alin,div,mana,hex_n,hex_a,excl (vira f.hex)}, raca, orig, cls, nv (npc), pa (Atrib), up:{atributo:aumentos}, sg:{perícia:graduações}, sn:{nome da perícia de Ofícios/Profissão}, tals, known, esc (escolhas de nível da classe: Artimanhas, Talento Marcial…), ec:{bloco:[escolhas]} (as outras, ver pedidos()),
        it:[{k,r,c}], po, foto}; em 'nivel': cls, ci (lugar em S.cls, -1 = classe nova), up, sg, sn, tals, known, esc, vid:{pv,pm} (rolado ou digitado; vazio = média), hexe */
(function () {
  const CHS = { pj: 'ficha:criando', npc: 'ficha:criando-npc' }, NP = { raca: 'Raça', orig: 'Origem', cls: 'Classe', esc: 'Escolhas', atr: 'Atributos', per: 'Perícias', tal: 'Talento', mag: 'Magias', eq: 'Equipamento', ncl: 'Classe', up: 'Atributo', vid: 'Vida e Mana', hex: 'Exclusiva', alin: 'Alinhamento', div: 'Divindade', orig2: 'Segunda origem', eu: 'Nome e imagem', fim: 'Pronto' };
  const VELHOS = ['raca', 'orig', 'cls', 'atr', 'per', 'tal', 'mag', 'eq', 'fim'], VIS = new Set(['raca', 'orig', 'cls', 'ncl', 'orig2']);   // VIS = passos do Palco
  const HERO = { 'Assassino': 'naim', 'Berserker': 'frilah', 'Caçador': 'zinnie', 'Discípulo de Gaia': 'calliope', 'Elementar': 'caelrion', 'Escudeiro': 'dorn', 'Guerreiro': 'amalia', 'Monge': 'eli', 'Paladino': 'jafivh', 'Samurai': 'kanzai' };
  /* Tabela 5–1: dados × 10 PO e valor médio */
  const RIQ = { 'Assassino': [3, 105], 'Berserker': [3, 105], 'Caçador': [3, 105], 'Discípulo de Gaia': [2, 70], 'Elementar': [2, 70], 'Escudeiro': [4, 140], 'Guerreiro': [4, 140], 'Monge': [1, 35], 'Paladino': [3, 105], 'Samurai': [4, 140] };
  const DARACA = { 'Meio-Demônio': ['Passo Nebuloso'] };   // magias que a raça dá, além das da tabela
  let modo = 'pj', D = null, p = 'raca', m = null, ver = '', busca = '', filtro = '', fol = '', cx = null, fim = null, fora = false;   // fol = folha aberta: '' | 'livro' | passo (no Altar)
  const ehNv = () => modo === 'nivel';
  const novo = () => ({ f: { nome: '' }, raca: '', orig: '', orig2: '', cls: '', nv: 1, pa: null, up: {}, sg: {}, sn: {}, tals: [], known: [], esc: [], ec: {}, it: [], po: '', foto: '' });
  const le = k => { try { const o = JSON.parse(localStorage[CHS[k || modo]]); return o && o.D && o.D.f ? o : null; } catch (e) { return null; } };
  const guarda = () => { cx = null; if (!D || ehNv()) return; const g = d => localStorage[CHS[modo]] = JSON.stringify({ D: d, p }); try { g(D); } catch (e) { try { g({ ...D, foto: '', tkc: null }); } catch (x) { /* sem espaço: o rascunho fica só na tela */ } } };
  const com = Regras.com, K6 = AT.map(a => a[0]), soma = o => Object.values(o).reduce((a, b) => a + b, 0), um = a => a[Math.floor(Math.random() * a.length)], uns = (n, s, pl) => `${n} ${n === 1 ? s : pl}`;
  /* ---- níveis ---- */
  const NV = () => ehNv() ? nivelDe(S) + 1 : modo === 'npc' ? D.nv : 1, clNv = () => ehNv() ? (D.ci < 0 ? 1 : (Math.floor(nu(S.cls[D.ci].l)) || 0) + 1) : NV();   // nível de personagem e nível na classe
  const nUp = () => ehNv() ? +(NV() % 2 === 0 && NV() <= 10) : Math.floor(NV() / 2), nTal = () => ehNv() ? NV() % 2 : Math.ceil(NV() / 2), temHex = () => ehNv() && [4, 7, 10].includes(NV());   // Tabela 3–1 e evoluções da Habilidade Exclusiva
  const vals = () => { let v; if (ehNv()) v = Object.fromEntries(K6.map(k => [k, ok(S.f[k]) ? +S.f[k] : 10])); else if (D.pa) v = Atrib.comRaca(D.pa.b, Atrib.bonusRaca(D.raca), D.pa.esc); else return null; for (const k in D.up) v[k] += D.up[k]; return v; }, mdA = k => { const v = vals(); return v ? Math.floor((v[k] - 10) / 2) : 0; };
  /* Origem Difusa: o talento abre o passo da segunda origem, de que só vale a habilidade */
  const difusa = () => D.tals.includes('Origem Difusa'), ehO = n => D.orig === n || (difusa() && D.orig2 === n);
  const cl = () => CLS.find(c => c.n === D.cls), daRaca = () => (DARACA[D.raca] || []).filter(n => SP.some(s => s.n === n)), tem1 = n => D.tals.includes(n) || (ehNv() && (S.l.tal || []).some(t => t.n === n));
  /* escolhas que a classe dá neste nível (Foco de Caça, Segredos, Artimanhas…): [grupo, quantas, as que a ficha já tem] */
  const escG = () => { const g = Usos.grupos.find(g => g.classe === D.cls); if (!g) return null; const ja = ehNv() && Array.isArray(S[g.id]) ? S[g.id] : [], n = g.niveis.filter(l => clNv() >= l).length - ja.length; return n > 0 ? [g, n, ja] : null; };
  /* tudo o que a classe manda escolher até este nível, num passo só: [{id, c nome curto, n quantas, ops:[{n,d,ic}], sec seção do livro, ja (já na ficha), g grupo de Usos, livre (aceita escrever)}].
     Subindo de nível, o que ficou por escolher numa ficha antiga também entra */
  const SEC2 = ['Fogo', 'Água', 'Terra', 'Ar', 'Eletricidade'], CURTO = { focosCaca: 'Foco de Caça', dobras: 'Dobras', segredosGaia: 'Segredos da Natureza', artimanhas: 'Artimanhas', posturasSamurai: 'Posturas', marciais: 'Talento Marcial' }, runa = e => `<span class="pa-ru">${gi(e)}</span>`;
  const deusEl = () => (D.cls === 'Paladino' ? [...(ehNv() && S.dv && S.dv.d || []), D.f.div] : []).map(n => (Usos.DEUSES.find(d => d[0] === n) || [])[2]).filter(Boolean);
  function pedidos() {
    const L = [], n = clNv(), v = ehNv(), f = v ? S.f : {}, c = D.cls, so1 = !v || n === 1, g = escG(); if (!c) return L;
    if (c === 'Paladino' && !(v && S.dv && (S.dv.d || []).length)) L.push({ id: 'div', c: 'Divindade', n: 1, sec: 'Servir Divindade', ops: Usos.DEUSES.map(([n, h, e]) => ({ n, d: `${e} · ${h}`, ic: HabIco.um(h) })) });
    if (c === 'Paladino' && n >= 2) { const E = deusEl(), ja = (v && S.dv && S.dv.m || []), cat = Usos.catMd(n), T = magTodas().filter(s => E.includes(s.e)), da = k => T.filter(s => s.c === k), ops = da(cat).length ? da(cat) : ja.length ? [] : da('Comum'); if (ops.length && !ops.some(s => ja.includes(s.n))) L.push({ id: 'md', c: 'Magia Divina', n: 1, sec: 'Magia Divina', nota: 'Conjurada uma vez por Descanso, sem gastar PM.', ops: ops.map(s => ({ n: s.n, d: `${s.c} · ${s.e}`, ic: magImg(s) })) }); }
    if (c === 'Elementar' && !f.mana) L.push({ id: 'mana', c: 'Mana primordial', n: 1, sec: 'Foco Elemental', ops: Object.keys(MI).filter(e => e !== 'Sem Mana').map(e => ({ n: e, d: '', ic: runa(e) })) });
    if (c === 'Elementar' && !f.elem2) L.push({ id: 'elem2', c: 'Elemento secundário', n: 1, sec: 'Elemento Secundário', ops: SEC2.filter(e => e !== (f.mana || D.f.mana)).map(e => ({ n: e, d: '', ic: runa(e) })) });
    if (c === 'Assassino' && so1) { const tem = semAc(v ? f.idi || '' : idiomas(D.raca)); L.push({ id: 'idi', c: 'Idioma', n: 1, sec: 'Conhecimentos do Submundo', livre: 'Outro idioma', nota: 'Além das Gírias dos Ladrões. Não pode ser um idioma secreto.', ops: ['Anânico', 'Demoníaco', 'Élfico', 'Orc', 'Pequenino'].filter(i => !tem.includes(semAc(i))).map(n => ({ n, d: '', ic: '' })) }); }
    if (c === 'Monge' && !f.ferr) L.push({ id: 'ferr', c: 'Ferramenta de artesão', n: 1, sec: 'Proficiências', livre: 'Outra ferramenta', nota: 'Você é proficiente com ela.', ops: Usos.FERR.map(n => ({ n, d: '', ic: `<span class="pa-it">${Itens.quadro('eq', { n: 'Ferramentas de ' + n.toLowerCase() })}</span>` })) });
    if (g) L.push({ id: g[0].id, g: g[0], c: CURTO[g[0].id], n: g[1], ja: g[2], sec: g[0].titulo.split(' · ')[0], ops: g[0].opcoes.filter(o => o.n === Usos.repetivel || !g[2].includes(o.n)).map(o => ({ n: o.n, d: frase(o.d, 90), ic: HabIco.um(o.n) || (g[0].id === 'marciais' ? HabIco.um('Talento Marcial') : '') })) });
    if (c === 'Caçador' && n >= 4) { const ja = v && Array.isArray(S.terrenos) ? S.terrenos : [], q = Math.max(1, mdA('sab')) - ja.length; if (q > 0) L.push({ id: 'terr', c: 'Terrenos prediletos', n: q, ja, sec: 'Exímio Explorador', nota: 'Tantos quanto o seu modificador de Sabedoria.', ops: Usos.TERRENOS.filter(t => !ja.includes(t)).map(n => ({ n, d: '', ic: '' })) }); }
    return L;
  }
  /* o que está escolhido num bloco (só o que ainda cabe nele), e a escolha */
  const sel = b => { const L = b.g ? D.esc : b.id === 'div' || b.id === 'mana' ? [D.f[b.id]] : (D.ec || {})[b.id] || []; return L.filter(n => n && (b.livre || b.ops.some(o => o.n === n))).slice(0, b.n); };
  const poeSel = (b, L) => { if (b.g) D.esc = L; else if (b.id === 'div' || b.id === 'mana') D.f[b.id] = L[0] || ''; else (D.ec = D.ec || {})[b.id] = L; cx = null; };
  const escolhido = id => { const b = pedidos().find(b => b.id === id); return b ? sel(b) : []; };
  /* as escolhas que não são de grupo entram na ficha x */
  function poeEscolhas(x) {
    const e = escolhido, m = e('md'), t = e('terr'), d = e('div')[0]; if (d || m.length) { const v = x.dv || {}; x.dv = { ...v, d: d ? [d] : [...(v.d || [])], m: [...(v.m || []), ...m] }; if (d && !(x.f.div || '').trim()) x.f.div = d; }
    if (t.length) x.terrenos = [...(Array.isArray(x.terrenos) ? x.terrenos : []), ...t]; for (const k of ['mana', 'elem2', 'ferr']) if (e(k)[0]) x.f[k] = e(k)[0];
    if (D.cls === 'Assassino' && (!ehNv() || clNv() === 1)) { const tem = semAc(x.f.idi || ''); x.f.idi = [x.f.idi, ...['Gírias dos Ladrões', ...e('idi')].filter(i => !tem.includes(semAc(i)))].filter(Boolean).join(', '); }
  }
  const talento = n => { const t = SYS.t.e.find(t => t.n === n); return { n: t.n, c: t.c, pre: limpo(t.pre || '').replace(/\.$/, ''), d: blocosMd(t.b.filter(b => !/^\u0001Pré-requisito/.test(b.t || ''))) }; };
  /* Vida e Mana de um nível acima do 1º: o dado, a média do livro e o que soma sempre (Vigoroso, Fio de Mana Maior) */
  function ganho(q) {
    const vida = q === 'pv', o = D.cls && Nivel.superior(D.cls, vida ? 'Vida' : 'Mana') || { d: '', x: 0, y: 0, media: 0, fixo: 0, con: false }, mod = o.fixo + (o.con ? mdA('con') : 0), n = NV();
    const ex = vida ? (tem1('Vigoroso') ? (D.tals.includes('Vigoroso') ? [Math.max(3, n), 'Vigoroso'] : n > 3 ? [1, 'Vigoroso'] : null) : null) : Regras.origem('Prodígio Arcano') && n % 2 === 0 && n <= 10 ? [1, 'Fio de Mana Maior'] : null;
    const media = o.d ? Math.max(vida ? 1 : 0, o.media + mod) : 0, base = D.vid[q] === '' ? media : Math.max(0, +D.vid[q] || 0); return { ...o, mod, media, base, ex, total: base + (ex ? ex[0] : 0) };
  }
  /* ---- a ficha pronta (ou, subindo de nível, a ficha como vai ficar) ---- */
  const fx = () => cx || (cx = ficha());
  function ficha() {
    if (ehNv()) return subida();
    const x = novaFicha(D.f.nome), v = vals(), c = cl(), f = x.f, L = NV(); if (modo === 'npc') x.npc = true; if (D.foto) x.foto = D.foto; if (D.tkc) x.tkc = D.tkc;
    Object.assign(f, D.f); delete f.excl; if ((D.f.excl || '').trim()) f.hex = D.f.excl.trim(); if (D.raca) Object.assign(f, { raca: D.raca, tam: NpcGen.tamRaca(D.raca), desl: NpcGen.deslRaca(D.raca), idi: idiomas(D.raca) }); if (D.orig) f.orig = D.orig; if (difusa() && D.orig2) f.orig2 = D.orig2;
    if (v) { AT.forEach(([k]) => f[k] = String(v[k])); x.pa = JSON.parse(JSON.stringify(D.pa)); } if (c) { x.cls = [{ n: c.n, l: String(L), gi: Array(L).fill(v ? v.int : null) }]; (CSK[c.n] || []).forEach(i => x.pr['sk_' + i] = true);
      const q = NpcGen.vidaMana(c), pv = Math.max(1, q.pv1 + mdA('con')) + (L - 1) * Math.max(1, q.pvs + mdA('con')) + (D.tals.includes('Vigoroso') ? Math.max(3, L) : 0), pm = q.pm1 + (L - 1) * q.pms + (ehO('Prodígio Arcano') ? 1 + Math.floor(L / 2) : 0); Object.assign(f, { pv: String(pv), pvm: String(pv), pm: String(pm), pmm: String(pm) }); const g = escG(); if (g && D.esc.length) x[g[0].id] = D.esc.slice(0, g[1]); poeEscolhas(x); }
    x.skAuto = {}; for (const i in D.sg) if (D.sg[i]) f['sg' + i] = String(D.sg[i]); for (const i in D.sn) if (D.sn[i]) f['sn' + i] = D.sn[i]; x.known = [...new Set([...daRaca(), ...D.known])]; if (D.tals.length) x.l.tal = D.tals.map(talento);
    for (const { k, r } of D.it) (x.l[k] = x.l[k] || []).push({ ...r }); arruma(x); com(x, () => { const d = D.raca && Regras.desl(); f.ca = String(Regras.ca().v); if (d) f.desl = d.v; x.auto = { ca: f.ca, desl: f.desl || '' }; }); const s = saldo(); if (D.po !== '' && s >= 0) { const c = Math.round(s * 100); f.mo_po = String(Math.floor(c / 100)); if (Math.floor(c / 10) % 10) f.mo_pa = String(Math.floor(c / 10) % 10); if (c % 10) f.mo_pc = String(c % 10); }
    return arruma(x) || x;
  }
  /* a INT e a CON recebidas neste nível já valem para ele */
  function subida() {
    const x = { ...S, f: { ...S.f }, pr: { ...S.pr }, l: { ...S.l, tal: [...(S.l.tal || [])] }, known: [...S.known], cls: JSON.parse(JSON.stringify(S.cls)) }, v = vals(), mais = (k, q) => { if (q) x.f[k] = String((nu(x.f[k]) || 0) + q); };
    for (const k in D.up) if (D.up[k]) x.f[k] = String(v[k]); if (!D.cls) return x;
    if (D.ci < 0) { x.cls = x.cls.filter(c => c.n); x.cls.push({ n: D.cls, l: '1' }); (CSK[D.cls] || []).forEach(i => x.pr['sk_' + i] = true); } else x.cls[D.ci].l = String(clNv()); com(x, gdSync);
    for (const k of ['pv', 'pm']) { const g = ganho(k).total; mais(k + 'm', g); mais(k, g); } for (const i in D.sg) mais('sg' + i, D.sg[i]); for (const i in D.sn) if (D.sn[i]) x.f['sn' + i] = D.sn[i]; x.l.tal.push(...D.tals.map(talento)); if (difusa() && D.orig2) x.f.orig2 = D.orig2; x.known.push(...D.known);
    const g = escG(); if (g && D.esc.length) x[g[0].id] = [...g[2], ...D.esc]; poeEscolhas(x); if (temHex() && D.hexe.trim()) x.f['hex' + NV()] = D.hexe.trim(); return x;
  }
  const idiomas = r => { const e = SYS.r.e.find(x => x.n === r), t = e ? limpo((e.b.find(b => /Idiomas/.test(b.t || '')) || {}).t || '') : ''; return ((t.match(/ em (.+?)\.?$/) || [])[1] || '').split('. ')[0].replace(/\.$/, ''); };
  const preco = k => { const x = String(k || '').replace(/\./g, '').match(/([\d,]+)\s*(PO|PP|PC|PL)/i); return x ? parseFloat(x[1].replace(',', '.')) * { PO: 1, PP: .1, PC: .01, PL: 10 }[x[2].toUpperCase()] : 0; };
  const saldo = () => Math.round(((parseFloat(String(D.po).replace(',', '.')) || 0) - D.it.reduce((t, i) => t + preco(i.r.k) * (+i.r.q || 1), 0)) * 100) / 100, din = v => String(Math.round(v * 100) / 100).replace('.', ',') + ' PO';
  /* graduações para distribuir; subindo de nível, as que a ficha ainda tem livres contam */
  const grad = () => ehNv() ? com(subida(), () => Math.max(0, gradC() + grHum() + nu(S.f.gr_x) - SK.reduce((s, _, i) => s + (nu(S.f['sg' + i]) || 0), 0))) + soma(D.sg) : (() => { const x = { ...novaFicha(), cls: D.cls ? [{ n: D.cls, l: String(NV()), gi: Array(NV()).fill(vals() ? vals().int : 10) }] : [], f: { raca: D.raca } }; return com(x, () => Math.max(0, gradC() + grHum())); })(), gastas = () => soma(D.sg);
  const catDe = n => (SP.find(s => s.n === n) || {}).c, tem = c => D.known.filter(n => catDe(n) === c).length;
  /* a magia anterior que ainda falta conhecer ('' = pode) */
  const antesDela = n => { const a = Regras.anterior(n); return a && ![...D.known, ...daRaca(), ...(ehNv() ? S.known : [])].includes(a) ? a : ''; };
  /* quantas magias novas de cada categoria */
  const cota = () => { if (!ehNv()) return com({ cls: D.cls ? [{ n: D.cls, l: String(NV()) }] : [], f: { orig: D.orig, orig2: D.orig2 }, l: { tal: D.tals.map(n => ({ n })) } }, () => D.cls ? magQt() : {}); const q = com({ ...S, cls: subida().cls }, magQt), dr = DARACA[S.f.raca] || []; for (const c in q) { q[c] -= S.known.filter(n => catDe(n) === c && !dr.includes(n)).length; if (q[c] <= 0) delete q[c]; } return q; };
  /* pré-requisito do talento: o que dá para conferir (atributos, característica da classe, outro talento), pela ficha de agora */
  function falta(t, x, c) {
    const q = limpo(t.pre || '').replace(/\.$/, ''), v = vals(); if (ehNv() && t.b.some(b => /só pode ser selecionado na criação/.test(b.t || ''))) return 'só na criação de personagem'; if (!q) return ''; const N = { For: 'for', Des: 'des', Con: 'con', Int: 'int', Sab: 'sab', Car: 'car' }, f = [];
    for (const [, a, o, n] of q.matchAll(/\b(For|Des|Con|Int|Sab|Car)(?: ou (For|Des|Con|Int|Sab|Car))? (\d+)/g)) if (!v || Math.max(v[N[a]], o ? v[N[o]] : 0) < +n) f.push(`${a}${o ? ' ou ' + o : ''} ${n}`);
    const cj = q.match(/Atributo de Conjuração (\d+)/); if (cj && (!v || !c.cj || v[c.cj] < +cj[1])) f.push('atributo de conjuração ' + cj[1]);
    const h = q.match(/características? de classe ([^,]+)/); if (h && !c.cls.some(c => c.s.some(([n, bs]) => semAc(n).includes(semAc(h[1])) || (n === 'Características' && bs.some(b => semAc(limpo(b.t || '')).startsWith(semAc(h[1]))))))) f.push(h[1] + ' (outra classe)');
    if (/categoria Incomum/.test(q) && !x.known.some(n => catDe(n) === 'Incomum')) f.push('magia Incomum'); let nq = q; for (const n of c.nomes) if (n !== t.n && nq.includes(n)) { if (!c.tem.has(n)) f.push(n); nq = nq.split(n).join(' '); }
    const b = q.match(/BBA \+(\d+)/); if (b && c.bba < +b[1]) f.push('BBA +' + b[1]);
    const g = q.match(/(\d+) graduaç(?:ão|ões) em ([A-ZÀ-Ý][^,.]*)/); if (g && !((nu(x.f['sg' + ix(g[2].trim())]) || 0) >= +g[1])) f.push(`${g[1]} graduação em ${g[2].trim()}`);
    const nc = q.match(/(\d+)º nível de ([^,.]+)/); if (nc) { const k = x.cls.find(c => c.n === nc[2].trim()); if (+nc[1] > 1 || ehNv()) if (!k || Math.floor(nu(k.l)) < +nc[1]) f.push(`${nc[1]}º nível de ${nc[2]}`); }
    return f.join(', ');
  }
  const ctx = () => { const x = fx(); return { cj: com(x, conjA), cls: x.cls.map(c => CLS.find(k => k.n === c.n)).filter(Boolean), nomes: SYS.t.e.map(o => o.n).sort((a, b) => b.length - a.length), tem: new Set([...(ehNv() ? (S.l.tal || []).map(t => t.n) : []), ...(nTal() > 1 ? D.tals : []), ...(x.marciais || [])]), bba: (com(x, csum) || [0])[0] }; };
  /* Tabela 3–2, requisitos de multiclasse: o que falta para entrar na classe */
  const REQ = Object.fromEntries((CLI.find(b => b.k === 't' && b.h[0] === 'Classe') || { r: [] }).r), faltaMulti = n => { const v = vals(), r = REQ[n] || ''; return !r || r.split(' ou ').some(a => a.split(' e ').every(b => { const q = b.match(/(\D+) (\d+)/), k = AT.find(([, n]) => n === q[1].trim()); return v[k[0]] >= +q[2]; })) ? '' : r; };

  /* ---- passos ---- */
  const passos = () => (ehNv() ? ['ncl', nUp() && 'up', pedidos().length && 'esc', 'vid', grad() > 0 && 'per', nTal() && 'tal', difusa() && 'orig2', (Object.keys(cota()).length || D.known.length) && 'mag', temHex() && 'hex', 'fim'] : ['raca', 'orig', 'cls', pedidos().length && 'esc', 'atr', 'per', 'tal', difusa() && 'orig2', 'mag', 'eq', 'eu', 'fim']).filter(Boolean);
  const nomeP = k => k === 'esc' && pedidos().length === 1 ? pedidos()[0].c : k === 'tal' && nTal() > 1 ? 'Talentos' : NP[k];
  const ups = () => AT.filter(([k]) => D.up[k]).map(([k, n]) => `${n} +${D.up[k]}`).join(', '), porCat = () => D.known.join(', ');
  const val = k => ({ raca: () => D.raca, orig: () => D.orig, orig2: () => D.orig2, eu: () => D.f.nome, cls: () => D.cls && (modo === 'npc' ? `${D.cls} ${D.nv}` : D.cls), ncl: () => D.cls && `${D.cls} ${clNv()}`, esc: () => pedidos().flatMap(sel).join(', '), atr: () => { const v = vals(); return v ? K6.map(k => v[k]).join(' ') : ''; }, up: ups, vid: () => D.cls ? `+${ganho('pv').total} PV, +${ganho('pm').total} PM` : '', per: () => Object.entries(D.sg).filter(([, g]) => g).map(([i, g]) => `${SK[i][0].replace('|', '')}${D.sn[i] ? ` (${D.sn[i]})` : ''} ${ehNv() ? '+' : ''}${g}`).join(', '), tal: () => D.tals.join(', '), mag: () => ehNv() ? porCat() : D.cls || D.known.length ? [...new Set([...daRaca(), ...D.known])].join(', ') : '', eq: () => D.it.map(i => i.r.n + (+i.r.q > 1 ? ' ×' + i.r.q : '')).join(', '), alin: () => [D.f.alin, D.f.mana && 'Mana: ' + D.f.mana].filter(Boolean).join(' · '), div: () => D.f.div, hex: () => ehNv() ? D.hexe.trim() : D.f.hex_n || (D.f.excl || '').trim(), fim: () => '' }[k]() || '');
  const falta1 = () => pedidos().reduce((s, b) => s + b.n - sel(b).length, 0);   // quantas escolhas da classe ainda faltam
  const feito = k => k === 'atr' ? !!D.pa : k === 'ncl' ? !!D.cls : k === 'vid' ? p !== 'ncl' : k === 'mag' ? D.known.length > 0 : k === 'esc' ? !falta1() : !!val(k);

  /* ---- janela ---- */
  function monta(titulo) {
    ver = busca = filtro = fol = ''; cx = null; tit = titulo;
    m = modal(`<div class="cr-h"><button type="button" class="cr-x" data-cria="sai" aria-label="Fechar">✕</button><div class="pa-tt"><b></b><small></small></div></div><div class="cr-n" role="navigation" aria-label="Passos"></div><div class="cr-c"></div><div class="cr-f"><button type="button" class="btn o" data-cria="volta">Voltar</button><div class="pa-fita"></div><button type="button" class="btn o pa-resto" data-cria="resto">Completar o resto</button><button type="button" class="btn main" data-cria="vai">Próximo</button></div><div class="pa-folha" hidden></div>`);
    m.classList.add('criar'); m.dataset.m = modo; m.firstChild.classList.add('cr-caixa'); m.insertAdjacentHTML('afterbegin', '<div class="pa-arte"></div>'); m.addEventListener('click', toque); m.addEventListener('pointerdown', e => { clearTimeout(seg); segurou = null; const b = e.target.closest('[data-cria=dica]'); if (b) seg = setTimeout(() => { segurou = b; dica(b); }, 380); }); for (const k of ['pointerup', 'pointercancel']) m.addEventListener(k, () => clearTimeout(seg)); m.addEventListener('contextmenu', e => { if (e.target.closest('[data-cria=dica]')) e.preventDefault(); }); m.addEventListener('input', digita); m.addEventListener('change', muda); desliza(); desenha(true);
  }
  /* no alto, o nome do personagem assim que ele tem um */
  let tit = ''; const cabeca = () => { const c = m.querySelector('.pa-tt'), n = ehNv() ? nomeDe(S) : D.f.nome; c.firstChild.textContent = ehNv() || !n ? tit : n; c.lastChild.textContent = ehNv() ? n : n ? tit : modo === 'npc' ? 'Só o mestre vê' : 'Cada escolha fica guardada'; };
  function abrir(q = 'pj', aoFim) {
    if (VER) return; modo = q; fim = aoFim || null; const g = le(); D = g ? { ...novo(), ...g.D } : novo(); if (typeof D.tal === 'string') { if (D.tal && !D.tals.length) D.tals = [D.tal]; delete D.tal; }
    D.known = D.known.filter(n => SP.some(s => s.n === n)); D.tals = D.tals.filter(n => SYS.t.e.some(t => t.n === n)); p = g ? (typeof g.p === 'number' ? VELHOS[g.p] : g.p) : 'raca'; if (!passos().includes(p)) p = 'raca'; monta(modo === 'npc' ? 'Novo NPC' : 'Novo personagem');
  }
  function nivel() {
    if (VER) return; modo = 'nivel'; fim = null; D = { f: {}, raca: S.f.raca || '', orig: S.f.orig || '', cls: '', ci: -1, up: {}, sg: {}, sn: {}, tals: [], known: [], esc: [], ec: {}, it: [], po: '', vid: { pv: '', pm: '' }, hexe: S.f['hex' + (nivelDe(S) + 1)] || '' };
    S.cls.forEach((c, i) => { if (c.n && (D.ci < 0 || nu(c.l) > nu(S.cls[D.ci].l))) { D.ci = i; D.cls = c.n; } }); p = 'ncl'; monta('Subir de nível');
  }
  /* ---- a arte atrás ---- */
  let arte = { id: '', viva: null }, arco = { id: '', el: null, viva: null };
  const parado = () => { let c = {}; try { c = JSON.parse(localStorage['ficha:cfg'] || '{}'); } catch (e) { /* padrão */ } return c.desempenho === 'on' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  const heroi = () => (['raca', 'orig'].includes(p) ? null : HERO[D.cls] && Herois.um(HERO[D.cls])) || Racas.um(D.raca) || Racas.um('Humano');
  const anima = (cv, h, o) => { if (parado() || !window.Vivo) return Promise.resolve(null); const leve = document.documentElement.classList.contains('leve'); return Vivo.monta(cv, { ...h, dpr: leve ? 1 : 0, fps: leve ? 30 : 60, ...o }).catch(() => null); };
  const solta = o => { if (o.viva) o.viva.para(); o.viva = null; o.id = ''; o.indo = false; o.n = (o.n || 0) + 1; };
  /* troca de arte: a antiga segue viva até a nova estar montada; a nova entra já se mexendo, numa passagem só. Demorou mais de 0,9 s: entra a arte parada e a viva aparece por cima */
  function pintaArte() {
    const cx = m.querySelector('.pa-arte'), h = heroi(), viva = VIS.has(p); if (arte.viva) arte.viva.pausa(!viva); const cr = m.querySelector('.pa-cr') || cx.parentNode.insertBefore(Object.assign(document.createElement('small'), { className: 'pa-cr' }), cx.nextSibling); cr.textContent = h.credito || '';
    if (arte.id === h.id && (arte.viva || arte.indo || !viva)) return; const novo = arte.id !== h.id, eu = arte.n = (arte.n || 0) + 1, vale = () => arte.n === eu && !!m && m.isConnected; arte.id = h.id; arte.indo = viva && !parado();
    let d = cx.querySelector('.pa-cam:last-child'), dentro = !novo;
    if (novo) {
      cx.querySelectorAll('.pa-cam:not(.on)').forEach(e => { if (e.viva) e.viva.para(); e.remove(); }); const sai = arte.viva, L = [...m.querySelectorAll('.pa-fita [data-cria]')].map(e => e.dataset.crv), i = L.indexOf(p === 'raca' ? D.raca : D.cls), lado = Math.sign(i - (arte.i ?? i)); arte.i = i < 0 ? undefined : i; arte.viva = null;
      d = document.createElement('div'); d.className = 'pa-cam'; d.style.setProperty('--lado', lado); d.style.setProperty('--fu', `url("${h.fundo}")`); d.innerHTML = '<i class="pa-fu"></i>'; Herois.cenario(d, h); cx.append(d); if (sai && cx.contains(arte.cam)) arte.cam.viva = sai; arte.cam = d;
    }
    const entra = () => { if (dentro || !vale()) return; dentro = true; void d.offsetWidth; d.classList.add('on'); const antes = [...cx.children].filter(e => e !== d); setTimeout(() => antes.forEach(e => { if (e.viva) e.viva.para(); e.remove(); }), 750); };
    const parada = () => d.querySelector('img') ? entra() : Vivo.carrega(h.img).then(im => { im.alt = ''; im.draggable = false; d.insertBefore(im, d.querySelector('canvas')); }).catch(() => {}).then(entra);
    const fundo = novo ? Vivo.carrega(h.fundo).catch(() => {}) : 0; if (!arte.indo) return void parada();
    const cv = document.createElement('canvas'), prazo = setTimeout(() => { if (vale() && !dentro) parada(); }, cx.children.length > 1 ? 900 : 0); if (!novo) d.querySelectorAll('canvas').forEach(c => c.remove()); d.append(cv);
    Promise.all([anima(cv, h, { inteiro: () => true, vale }), fundo]).then(([a]) => { clearTimeout(prazo); if (!vale()) { if (a) a.para(); return cv.remove(); } arte.indo = false; if (!a) { cv.remove(); return parada(); } arte.viva = a; a.pausa(!VIS.has(p)); if (!dentro) cv.classList.add('ja'); cv.classList.add('on'); entra(); });
  }
  /* vizinhos da faixa já carregados; no aplicativo, onde as imagens são locais, a faixa inteira */
  function aquece() {
    if (parado() || !['raca', 'cls'].includes(p)) return; const L = p === 'raca' ? SYS.r.e.map(e => Racas.um(e.n)) : CLS.map(c => Herois.um(HERO[c.n])), i = Math.max(0, L.findIndex(h => h && h.id === arte.id)), ca = !!(window.almasApp || (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())), q = L.filter((h, j) => h && !quentes.has(h.id) && (ca || Math.abs(j - i) < 3));
    q.forEach((h, j) => { quentes.add(h.id); setTimeout(() => Vivo.aquece(h), 500 + j * 120); });
  }
  const quentes = new Set();
  /* o retrato do Altar: a imagem escolhida para o personagem; sem ela, a arte viva da classe. O quadro é guardado para não piscar a cada toque */
  function retrato() {
    const f = ehNv() ? S.foto : D.foto, h = heroi(), id = f ? 'f' + f.length + f.slice(-24) : h.id, c = m.querySelector('.pa-arco-l'); if (!c) return; if (arco.id !== id) {
      solta(arco); arco.id = id; const d = arco.el = document.createElement('div'); d.className = 'pa-arco' + (f ? ' tem' : ''); const im = new Image(); im.alt = f ? 'Retrato do personagem' : ''; im.src = f || h.img; if (!f) im.style.objectPosition = h.pos; im.onerror = () => im.remove(); d.append(im);
      if (!f) { const cv = document.createElement('canvas'); d.append(cv); anima(cv, h).then(a => { if (!a) return cv.remove(); if (arco.id !== id) return a.para(); arco.viva = a; cv.classList.add('on'); }); }
    } c.prepend(arco.el); const cr = m.querySelector('.pa-cr'); if (cr) cr.textContent = f ? '' : h.credito || '';
  }
  /* o token do personagem no Altar; o quadro é guardado, como o retrato, e só muda quando muda o que aparece nele */
  let tok = { id: '', cv: null };
  function meuToken() {
    const b = m.querySelector('.pa-tk'); if (!b) return; const x = fx(), id = JSON.stringify([x.tkc, x.f.mana, D.foto.length, D.foto.slice(-24), D.cls]); if (tok.id !== id) { tok = { id, cv: document.createElement('canvas') }; tok.cv.width = tok.cv.height = 200; }
    b.prepend(tok.cv); Token.anima(tok.cv, 200, x);
  }
  /* o criador de token é outra janela: como na foto, esta sai da tela e volta quando ele fecha */
  async function token() {
    const w = m, x = ficha(); fora = true; w.remove(); const j = await Token.abrir(x); await new Promise(ok => { const o = new MutationObserver(() => { if (!j.isConnected) { o.disconnect(); ok(); } }); o.observe(document.body, { childList: true }); if (!j.isConnected) { o.disconnect(); ok(); } });
    if (x.tkc && x.tkc.salvo) D.tkc = x.tkc; document.body.appendChild(w); fora = false; desenha();
  }
  const semLugar = () => { if (D.tkc && D.tkc.foto) D.tkc = { ...D.tkc, x: 0, y: 0, z: 1 }; };   // imagem nova: o enquadramento do token volta ao meio
  function limpa() { if (m) m.querySelectorAll('.pa-cam').forEach(e => { if (e.viva) e.viva.para(); }); solta(arte); arte.i = undefined; arte.cam = null; solta(arco); arco.el = null; }

  /* ---- pedaços ---- */
  const livro = h => `<div class="livro">${h}</div>`;
  const op = (at, v, n, d, on, x = '', im = '') => `<button type="button" class="cr-o${on ? ' on' : ''}${x}" data-cria="${at}" data-crv="${esc(v)}" aria-pressed="${!!on}">${im}<b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`;
  const intro = (t, b, n) => livro(cabLivro(t, 'Como escolher', n) + rb(b)), frase = (t, n = 190) => { t = limpo(t); if (t.length <= n) return t; const i = t.lastIndexOf('. ', n); return i > 60 ? t.slice(0, i + 1) : t.slice(0, t.lastIndexOf(' ', n)) + '…'; };
  const mostra = (rot, t, c = '') => t ? `<span class="pa-d${c}"><small>${rot}</small>${t}</span>` : '';
  const lin = (r, a, b) => `<div class="nv-l"><span>${r}</span><b>${a}</b><i>→</i><b class="${a !== b ? 'muda' : ''}">${b}</b></div>`;
  const niveis = () => modo === 'npc' ? `<div class="pa-nv"><small>Nível do NPC</small><div>${Array.from({ length: 10 }, (_, i) => `<button type="button" data-cria="nv" data-crv="${i + 1}" class="${D.nv === i + 1 ? 'on' : ''}" aria-pressed="${D.nv === i + 1}">${i + 1}</button>`).join('')}</div></div>` : '';
  const hab1 = c => limpo(c.t.r[0][1]).split(/,\s*/).filter(n => n !== 'Conjuração de Magias');
  const habs = L => `<div class="pa-hab">${L.map(n => { const i = HabIco.um(n); return i ? `<button type="button" data-cria="dica" data-crv="${esc(n)}">${i}${esc(n)}</button>` : ''; }).join('')}</div>`;
  /* tocar ou segurar numa habilidade: o que ela faz, com o texto do livro, num quadro junto dela */
  const org = () => ['orig', 'orig2'].includes(p) && SYS.o.e.find(e => e.n === D[p]);
  const sobre = n => {
    const nome = e => (String(e.t || '').match(/^\u0001([^\u0002]+?)\.?\u0002/) || [])[1], e = p === 'raca' && SYS.r.e.find(e => e.n === D.raca), o = org();
    if (e || o) return (e || o).b.filter(b => nome(b) === n).map(b => ({ k: 'p', t: b.t.replace(/^\u0001[^\u0002]+\u0002\.?\s*/, '') }));
    const c = cl(), a = n.replace(/\s*(\(.*\)|\+\d+)$/, ''), q = c && (c.s.find(x => x[0] === n) || c.s.find(x => x[0] === a || x[0] === a.replace('Habilidade ', 'Habilidades '))); return q ? q[1] : (SYS.t.e.find(t => t.n === n) || { b: [] }).b;
  };
  let seg = 0, segurou = null;
  const semDica = () => { const d = m && m.querySelector('.pa-dica'); if (d) { m.querySelectorAll('[data-cria=dica].on').forEach(e => e.classList.remove('on')); d.remove(); } return !!d; };
  function dica(b) {
    semDica(); const n = b.dataset.crv, T = sobre(n).filter(x => x.k === 'p'), L = []; let q = 0; for (const x of T) { if (q && q + x.t.length > 620) break; L.push(x); q += x.t.length; } if (!L.length) return;
    const cx = m.querySelector('.cr-caixa'), d = document.createElement('div'), o = org(); d.className = 'pa-dica'; d.setAttribute('role', 'status'); d.innerHTML = `<h3>${o ? icoOrig(o) : p === 'raca' ? '' : HabIco.um(n)}${esc(n)}</h3><div>${rb(L)}</div>${L.length < T.length ? '<button type="button" class="pa-ler" data-cria="livro">Ler tudo no livro</button>' : ''}`; cx.append(d); b.classList.add('on');
    const R = cx.getBoundingClientRect(), z = R.width / cx.offsetWidth || 1, a = b.getBoundingClientRect(), W = cx.offsetWidth, H = cx.offsetHeight, w = d.offsetWidth, h = d.offsetHeight, x = (a.left - R.left) / z, y = (a.top - R.top) / z, cima = y - h - 10; d.style.left = Math.max(12, Math.min(W - w - 12, x)) + 'px'; d.style.top = Math.max(12, cima >= 12 ? cima : Math.min(H - h - 12, y + a.height / z + 10)) + 'px';
  }
  const antesDepois = () => { const a = csum() || [0, 0, 0, 0], b = com(fx(), csum) || a; return lin('BBA', fm(a[0]), fm(b[0])) + SV.map(([n], i) => lin(n, fm(a[i + 1]), fm(b[i + 1]))).join(''); };
  const novidades = () => { const t = D.cls && Nivel.caracteristicas(D.cls, clNv()); return t && t !== '–' ? t : ''; };
  const topoL = (q, t) => `<div class="pa-alto">${q}<button type="button" class="pa-ler" data-cria="livro">${t || 'Ler no livro'}</button></div>`;
  /* quadros do Palco: [tipo, nome, conteúdo] */
  const escolhe = () => mostra('Você escolhe', pedidos().map(b => esc(b.c) + (b.n > 1 ? ` (${b.n})` : '')).join(', '), ' esc');
  const CENA = {
    orig2: () => { const e = SYS.o.e.find(e => e.n === D.orig2); if (!e) return ['Origem Difusa', 'Segunda origem', '<p>O talento dá a você a habilidade especial de mais uma origem. Os bônus em perícias continuam sendo só os da primeira.</p>']; const [h, t] = habO(e); return ['Origem Difusa', e.n, `<p>${esc(frase(e.b[0].t))}</p><div class="pa-hab g"><button type="button" data-cria="dica" data-crv="${esc(h)}">${icoOrig(e)}<span><b>${esc(h)}</b>${esc(frase(t, 230))}</span></button></div>`]; },
    raca: () => { const e = SYS.r.e.find(e => e.n === D.raca); if (!e) return ['Novo ' + (modo === 'npc' ? 'NPC' : 'personagem'), 'Escolha a raça', `<p>${esc(frase(SYS.r.i[0].t, 260))}</p>`]; const fimT = e.b.findIndex(b => b.k === 'h'), T = e.b.slice(0, fimT < 0 ? 99 : fimT).filter(b => b.k === 'p').map(b => (b.t.match(/^\u0001([^\u0002]+)\.\u0002/) || [])[1]).filter(n => n && !/^(Tamanho|Deslocamento|Idiomas|Aumento no)/.test(n)), br = Atrib.bonusRaca(e.n), at = br.escolha ? '+2 em um à sua escolha' : AT.filter(([k]) => br[k]).map(([k, n]) => `${fm(br[k])} ${n}`).join(', '), [tam, des] = resEl(e).split(' · '); return ['Raça', e.n, `<p>${esc(frase((e.d[0] || {}).t))}</p>${mostra('Atributos', esc(at))}${mostra('Tamanho', esc(tam))}${mostra('Deslocamento', esc((des || '').replace('desloc. ', '')))}<div class="pa-tr">${T.slice(0, 9).map(n => `<button type="button" data-cria="dica" data-crv="${esc(n)}">${esc(n)}</button>`).join('')}</div>`]; },
    orig: () => { const e = SYS.o.e.find(e => e.n === D.orig); if (!e) return ['Origem', 'De onde você veio', `<p>${esc(frase(SYS.o.i[0].t, 260))}</p>`]; const q = (e.b[1] || {}).t || '', h = (q.match(/^\u0001([^\u0002]+)\.\u0002/) || [])[1], b = limpo((e.b[2] || {}).t || '').replace(/^[^.]*\.\s*/, ''); return ['Origem', e.n, `<p>${esc(frase(e.b[0].t))}</p><div class="pa-hab g"><button type="button" data-cria="dica" data-crv="${esc(h || '')}">${icoOrig(e)}<span><b>${esc(h || '')}</b>${esc(frase(limpo(q).replace(/^[^.]*\.\s*/, ''), 230))}</span></button></div>${mostra('Perícias', esc(b.replace(/^Você recebe /, '').replace(/\.$/, '')), ' t')}`]; },
    cls: () => { const c = cl(); if (!c) return ['Classe', 'Escolha a classe', '<p>A classe diz como o seu personagem luta, que magias usa e quanta Vida e Mana tem.</p>' + niveis()]; const q = NpcGen.vidaMana(c); return ['Classe', c.n, `${niveis()}<p>${esc(frase(c.i[0].t))}</p>${escolhe()}${mostra('Conjura com', AN[CA[c.n]])}${mostra('Vida', `${q.pv1} + CON`)}${mostra('Mana', q.pm1)}${mostra('BBA', BN[CB[c.n]])}${mostra('Graduações', `${GD[c.n]} + INT`)}${habs(hab1(c))}`]; },
    ncl: () => { const c = cl(), L = clNv(), fm1 = D.ci < 0 && faltaMulti(D.cls), nv = novidades(); if (!D.cls) return ['Subir de nível', 'Escolha a classe', '<p>Toque na classe que ganha o nível.</p>']; return [D.ci < 0 ? 'Classe nova' : `Nível ${L - 1} → ${L}`, D.cls, `<p class="pa-nt">${NV()}º nível de personagem</p>${escolhe()}${fm1 ? `<p class="neg">Requisito de multiclasse: ${esc(fm1)}</p>` : ''}${nv ? `<p class="nv-car"><span>Novo no ${L}º nível de ${esc(D.cls)}</span>${esc(nv)}</p>${habs([...new Set(nv.split(/ · |, /).map(s => s.replace(/:.*/, '')))])}` : ''}<div class="pa-ad">${antesDepois()}</div>`]; }
  };
  /* listas: o conteúdo de cada passo (também dentro da folha do Altar) */
  const habO = e => { const q = (e.b[1] || {}).t || ''; return [(q.match(/^\u0001([^\u0002]+?)\.?\u0002/) || [])[1] || '', limpo(q).replace(/^[^.]*\.\s*/, '')]; };   // habilidade especial da origem: nome e texto
  const LISTA = {
    eu: () => `<div class="pa-eu"><div class="pa-arco-l"></div><div class="pa-eu-c"><h1 class="pa-h">Nome e imagem</h1><label for="crnome">Nome</label><div class="pa-nm"><input id="crnome" placeholder="Nome do personagem" autocapitalize="words" autocomplete="off" maxlength="60" value="${esc(D.f.nome)}"><button type="button" class="btn o" data-cria="sorteia">Sugerir</button></div><label>Imagem</label><div class="pa-fb"><button type="button" class="btn o" data-cria="foto">${D.foto ? 'Trocar imagem' : 'Escolher imagem'}</button>${D.foto ? '<button type="button" class="btn o" data-cria="semfoto">Tirar</button>' : ''}<input type="file" accept="image/*" hidden></div><p class="nt">${D.foto ? 'Ela aparece na ficha, na lista de personagens e no token.' : 'Sem imagem, fica a arte da classe aqui, e a ficha começa sem retrato. Dá para pôr depois.'}</p></div></div>`,
    orig2: () => SYS.o.e.filter(e => e.n !== D.orig).map(e => op('orig2', e.n, e.n, habO(e)[0], e.n === D.orig2, '', icoOrig(e))).join(''),
    raca: () => SYS.r.e.map(e => op('raca', e.n, e.n, resEl(e), e.n === D.raca, '', mini(Racas.um(e.n)))).join(''),
    orig: () => SYS.o.e.map(e => op('orig', e.n, e.n, resEl(e), e.n === D.orig, '', icoOrig(e))).join(''),
    cls: () => niveis() + CLS.map(c => op('cls', c.n, c.n, `BBA ${BN[CB[c.n]]} · ${GD[c.n]} graduações · conjura com ${AN[CA[c.n]]}`, c.n === D.cls, '', mini(Herois.um(HERO[c.n])))).join(''),
    ncl: () => opsNv().map(([v, n, d, f]) => op('ncl', v, n, d, v === (D.ci < 0 ? '+' + D.cls : String(D.ci)), f ? ' nao' : '', mini(Herois.um(HERO[n])))).join(''),
    atr: () => `<div id="atg"></div>${nUp() ? aumentos() : ''}`,
    up: () => aumentos(),
    vid: () => ['pv', 'pm'].map(k => { const g = ganho(k), n = k === 'pv' ? 'Vida' : 'Mana', a = nu(S.f[k + 'm']) || 0; return `<div class="pa-vid ${k}"><b>${n}</b><span class="pa-vt">${a} <i>→</i> <em>${a + g.total}</em></span>${g.d ? `<small>${g.d}${g.mod ? ` ${g.mod < 0 ? '−' : '+'} ${Math.abs(g.mod)}` : ''}${g.con ? ' (com a CON)' : ''}${g.ex ? ` · mais ${g.ex[0]} de ${g.ex[1]}` : ''}</small><div><button type="button" class="btn o${D.vid[k] === '' ? ' on' : ''}" data-cria="vmedia" data-crv="${k}">Média: ${g.media}</button><button type="button" class="btn o" data-cria="vrola" data-crv="${k}">Rolar ${g.d}</button><label>Ganho<input data-crvid="${k}" inputmode="numeric" value="${g.base}" aria-label="${n} ganha neste nível"></label></div>` : `<div><label>Ganho<input data-crvid="${k}" inputmode="numeric" value="${g.base}" aria-label="${n} ganha neste nível"></label></div>`}</div>`; }).join(''),
    per: () => {
      const t = grad(), g = gastas(), x = fx(), cs = new Set(SK.map((_, i) => i).filter(i => x.pr['sk_' + i])), bon = com(x, bonusPer), L = SK.map((s, i) => i).sort((a, b) => cs.has(b) - cs.has(a) || a - b); let sep = 0;
      const linha = i => { const [n, a, tr] = SK[i], ad = D.sg[i] || 0, v = ad + (ehNv() ? nu(S.f['sg' + i]) || 0 : 0), tot = ehNv() ? com(x, () => sk(i)) : mdA(a) + v + (bon[i] || 0) + (cs.has(i) && v ? 2 : 0), nn = D.sn[i] || (ehNv() && S.f['sn' + i]) || '', nome = n.endsWith('|') ? `${n.slice(0, -1)} <input data-crsn="${i}" placeholder="qual?" value="${esc(nn)}" aria-label="${n.slice(0, -1)}: qual">` : esc(n) + (tr ? '*' : ''), cab = !sep && cs.size && !cs.has(i) ? (sep = 1, '<h3>Outras perícias</h3>') : ''; return `${cab}<div class="cr-p${cs.has(i) ? ' cl' : ''}"><span>${nome}<small>${AN[a].slice(0, 3).toUpperCase()}${bon[i] ? ` · ${fm(bon[i])} ${bon[i] > 0 ? 'da raça ou da origem' : 'da armadura'}` : ''}</small></span><button type="button" class="btn o" data-cria="menos" data-crv="${i}" aria-label="Tirar de ${esc(n.replace('|', ''))}" ${ad ? '' : 'disabled'}>−</button><b${ad && ehNv() ? ' class="muda"' : ''}>${v}</b><button type="button" class="btn o" data-cria="mais" data-crv="${i}" aria-label="Pôr em ${esc(n.replace('|', ''))}" ${g >= t ? 'disabled' : ''}>＋</button><i>${fm(tot)}</i></div>`; };
      return `${topoL(`<p class="cr-q${g === t && t ? ' ok' : ''}"><b>${t - g}</b> de ${t} ${t === 1 ? 'graduação' : 'graduações'} para distribuir${D.cls ? '' : '. Escolha a classe para saber quantas são'}</p>`)}${cs.size ? `<h3>Perícias de classe</h3>` : ''}${L.map(linha).join('')}`;
    },
    tal: () => { const c = ctx(), x = fx(), q = semAc(busca), ja = new Set(ehNv() ? (S.l.tal || []).map(t => t.n) : []), L = SYS.t.e.filter(t => !ja.has(t.n)).map(t => [t, falta(t, x, c)]).filter(([t]) => !q || semAc(t.n + ' ' + limpo(t.pre || '')).includes(q)).sort((a, b) => D.tals.includes(b[0].n) - D.tals.includes(a[0].n) || !!a[1] - !!b[1] || a[0].n.localeCompare(b[0].n, 'pt')), n = nTal(); return `${topoL(`<p class="cr-q${D.tals.length >= n ? ' ok' : ''}"><b>${D.tals.length}</b> de ${uns(n, 'talento', 'talentos')}</p>`)}<input type="search" class="cr-b" placeholder="Buscar talento…" value="${esc(busca)}" autocomplete="off"><div class="cr-li">${L.map(([t, f]) => op('tal', t.n, t.n, f ? 'Falta: ' + f : t.c, D.tals.includes(t.n), f ? ' nao' : '', HabIco.um(t.n))).join('') || '<p class="nt">Nenhum talento encontrado.</p>'}</div>`; },
    mag: () => {
      const Q = cota(), cats = Object.keys(Q), q = semAc(busca), els = [...new Set(SP.map(s => s.e))].sort((a, b) => a.localeCompare(b, 'pt')), L = SP.filter(s => cats.includes(s.c) && !(ehNv() && S.known.includes(s.n)) && (!filtro || s.e === filtro) && (!q || semAc(s.n).includes(q))).sort((a, b) => D.known.includes(b.n) - D.known.includes(a.n) || a.n.localeCompare(b.n, 'pt')), dr = ehNv() ? [] : daRaca(), an = n => antesDela(n); L.sort((a, b) => D.known.includes(b.n) - D.known.includes(a.n) || !!an(a.n) - !!an(b.n));
      return `${topoL(`<p class="cr-q${cats.length && cats.every(c => tem(c) >= Q[c]) ? ' ok' : ''}">${cats.map(c => `<b>${tem(c)}</b> de ${Q[c]} ${Q[c] === 1 ? c : PL[CATS.indexOf(c)]}`).join(' · ') || 'Escolha a classe para saber quantas magias você conhece'}${dr.length ? `<small>Mais ${esc(dr.join(', '))}, da raça</small>` : ''}</p>`)}<div class="ch cr-e"><button type="button" data-cria="el" data-crv="" class="${filtro ? '' : 'on'}">Todas</button>${els.map(e => `<button type="button" data-cria="el" data-crv="${esc(e)}" class="${filtro === e ? 'on' : ''}">${gis(e)} ${esc(e)}</button>`).join('')}</div><input type="search" class="cr-b" placeholder="Buscar magia…" value="${esc(busca)}" autocomplete="off"><div class="cr-li">${L.map(s => op('mag', s.n, s.n, an(s.n) ? 'Conheça antes ' + an(s.n) : `${cats.length > 1 ? s.c + ' · ' : ''}${s.e} · ${s.p} · ${s.t}`, D.known.includes(s.n), an(s.n) ? ' nao' : '', magImg(s))).join('')}</div>`;
    },
    esc: () => pedidos().map((b, i) => { const L = sel(b), fora = b.livre && L[0] && !b.ops.some(o => o.n === L[0]) ? L[0] : '', q = `<p class="cr-q${L.length >= b.n ? ' ok' : ''}"><b>${L.length}</b> de ${uns(b.n, 'escolha', 'escolhas')} · ${esc(b.g ? b.g.titulo : b.c)}${b.nota ? `<small>${esc(b.nota)}</small>` : ''}</p>`, c = b.id === 'marciais' && vals() && ctx(), x = c && fx();
      return `<div class="pa-pe">${i ? q : topoL(q)}<div class="${b.ops.some(o => o.d) ? '' : 'pa-gr'}">${b.ops.map(o => { const k = L.filter(n => n === o.n).length, f = c && !k && falta(SYS.t.e.find(t => t.n === o.n), x, c); return op('esc', b.id + '|' + o.n, o.n + (k > 1 ? ' ×' + k : ''), f ? 'Falta: ' + f : o.d, k, f ? ' nao' : '', o.ic); }).join('')}</div>${b.livre ? `<input data-crl="${b.id}" maxlength="40" value="${esc(fora)}" placeholder="${b.livre}" aria-label="${b.livre}" autocapitalize="sentences" autocomplete="off">` : ''}</div>`; }).join(''),
    eq: () => {
      const R = RIQ[D.cls], n = ehO('Nobre') ? 2 : 1, G = grupos(), g = G[+filtro || 0], s = saldo(), esp = D.it.reduce((t, i) => t + (i.r.s === 'bolsa' ? 0 : dec(i.r.e) * (+i.r.q || 1)), 0), cabe = Math.max(0, 3 + mdA('for'));
      return `<div class="cr-din"><label>Riqueza${modo === 'npc' ? '' : ' inicial'} (PO)<input data-crpo inputmode="decimal" value="${esc(D.po)}" placeholder="0"></label>${R ? `<button type="button" class="btn o" data-cria="media">Média: ${R[1] * n}</button><button type="button" class="btn o" data-cria="rola">Rolar ${R[0]}d6 × 10${n > 1 ? ' × 2' : ''}</button>` : ''}</div>
        ${topoL(`<p class="cr-q${s < 0 && !(modo === 'npc' && D.po === '') ? ' neg' : ''}">${D.po === '' ? (D.it.length || modo === 'npc' ? 'Sem contar o dinheiro' : 'Escolha a média ou role os dados') : `Sobram <b>${din(s)}</b>`} · <b${esp > cabe ? ' class="neg"' : ''}>${nfm(esp)}</b> de ${cabe} espaços no corpo</p>`)}${D.it.length ? `<div class="cr-it">${D.it.map((i, j) => `<button type="button" data-cria="tira" data-crv="${j}" aria-label="Tirar ${esc(i.r.n)}">${esc(i.r.n)}${+i.r.q > 1 ? ' ×' + i.r.q : ''} <i>✕</i></button>`).join('')}</div>` : ''}
        <div class="ch cr-e">${G.map((x, j) => `<button type="button" data-cria="el" data-crv="${j}" class="${x === g ? 'on' : ''}">${esc(x[0])}</button>`).join('')}</div><div class="cr-li">${g[2].map((r, j) => op('poe', (+filtro || 0) + ',' + j, r.n, [r.d && g[1] === 'arm' ? r.d : r.c ? 'CA ' + r.c : r.d, r.p && g[1] === 'arm' ? r.p : '', r.e ? r.e + ' esp.' : '', r.k].filter(x => x && x !== '–').join(' · '), D.it.some(i => i.r.n === r.n), '', `<span class="pa-it">${Itens.quadro(g[1], r)}</span>`)).join('')}</div>`;
    },
    alin: () => `<label>Alinhamento</label><select data-crf="alin"><option value="">Depois</option>${ALIN.map(([n]) => `<option${D.f.alin === n ? ' selected' : ''}>${n}</option>`).join('')}</select><label>Mana primordial</label><select data-crf="mana"><option value="">Depois</option>${Object.keys(MI).map(n => `<option${D.f.mana === n ? ' selected' : ''}>${n}</option>`).join('')}</select>`,
    div: () => `<label>Divindade</label><input data-crf="div" value="${esc(D.f.div || '')}" autocapitalize="words" placeholder="Opcional">`,
    hex: () => ehNv() ? `<p class="cr-q">${S.f.hex_n ? `<b>${esc(S.f.hex_n)}</b> evolui no ${NV()}º nível` : `Evolução do ${NV()}º nível`}</p>${S.f.hex ? `<p class="nt">${esc(S.f.hex)}</p>` : ''}<label>O que muda</label><textarea data-crh rows="6" placeholder="Combine com o mestre. Dá para escrever depois na ficha">${esc(D.hexe)}</textarea>` : `<label>Nome</label><input data-crf="hex_n" value="${esc(D.f.hex_n || '')}" autocapitalize="sentences"><label>Atributo base</label><select data-crf="hex_a"><option value="">Depois</option>${AT.map(([k, n]) => `<option value="${k}"${D.f.hex_a === k ? ' selected' : ''}>${n}</option>`).join('')}</select><label>Mecânica e efeitos</label><textarea data-crf="excl" rows="5" placeholder="A ideia. Os detalhes você combina com o mestre">${esc(D.f.excl || '')}</textarea>`
  };
  const mini = h => h ? `<span class="pa-mi2" style="background-image:url(${h.mini || h.img.replace('.webp', '-t.webp')})"></span>` : '';
  const aumentos = () => { const v = vals(), n = nUp(), g = soma(D.up); return `<div class="pa-up">${topoL(`<p class="cr-q${g >= n ? ' ok' : ''}"><b>${n - g}</b> de ${uns(n, 'aumento', 'aumentos')} de atributo${ehNv() ? '' : ' dos níveis'}</p>`)}${AT.map(([k, a]) => `<div class="pa-at"><b>${a}</b><button type="button" class="btn o" data-cria="desce" data-crv="${k}" aria-label="Tirar de ${a}" ${D.up[k] ? '' : 'disabled'}>−</button><em class="${D.up[k] ? 'muda' : ''}">${v ? v[k] : 10}</em><button type="button" class="btn o" data-cria="sobe" data-crv="${k}" aria-label="Aumentar ${a}" ${g >= n || !v ? 'disabled' : ''}>＋</button><i>${fm(mdA(k))}</i></div>`).join('')}</div>`; };
  /* classes para subir: as da ficha e, depois, as novas */
  const opsNv = () => [...S.cls.map((c, i) => c.n && [String(i), c.n, `nível ${Math.floor(nu(c.l)) || 0} → ${(Math.floor(nu(c.l)) || 0) + 1}`, '']).filter(Boolean), ...CLS.filter(c => !S.cls.some(x => x.n === c.n)).map(c => { const f = faltaMulti(c.n); return ['+' + c.n, c.n, f ? 'Pede ' + f : 'Classe nova', f]; })];
  const pagCls = c => livro(cabLivro('Classe', c.n, pagDe('c', c.n)) + rb(c.i) + (c.t ? `<p class="lv-tt">Tabela: ${esc(c.n)}</p>` + tb(c.t.h, c.t.r, 1) : '') + c.s.map(([h, bs]) => `<h3>${esc(h)}</h3>${rb(bs)}`).join(''));
  const exclusiva = () => livro(cabLivro('Classes', 'Habilidade Exclusiva') + rb(CLI.slice(1, CLI.findIndex(b => /Subindo de Nível/.test(b.t || '')))));
  const PAG = {
    raca: () => { const e = SYS.r.e.find(e => e.n === D.raca); return e ? livro(cabLivro('Raça', e.n, pagDe('r', e.n)) + rb(e.d || []) + rb(e.b)) : intro('Raças', SYS.r.i); },
    orig2: () => { const e = SYS.o.e.find(e => e.n === D.orig2); return e ? livro(cabLivro('Origem Difusa', e.n, pagDe('o', e.n)) + rb(e.b.slice(0, 2))) : intro('Origens', SYS.t.e.find(t => t.n === 'Origem Difusa').b); },
    orig: () => { const e = SYS.o.e.find(e => e.n === D.orig); return e ? livro(cabLivro('Origem', e.n, pagDe('o', e.n)) + rb(e.d || []) + rb(e.b)) : intro('Origens', SYS.o.i.slice(0, 2)); },
    cls: () => cl() ? pagCls(cl()) : livro(cabLivro('Classes', 'Como escolher') + '<p>A classe diz como o seu personagem luta, que magias usa e quanta Vida e Mana tem. Toque em uma para ler a página dela.</p>'),
    ncl: () => cl() ? pagCls(cl()) : livro(cabLivro('Classes', 'Subindo de nível') + rb(CLI.slice(CLI.findIndex(b => /^Subindo de Nível/.test(limpo(b.t || '')))))),
    atr: () => livro(cabLivro('Atributos', D.cls ? 'Para ' + D.cls : 'O que cada um faz') + (Atrib.ORD[D.cls] ? `<p><b>Mais importantes para ${esc(D.cls)}:</b> ${Atrib.ORD[D.cls].slice(0, 3).map(k => AN[k]).join(', ')}.</p>` : '') + [['Força', 'poder físico. Soma no ataque corpo a corpo e no dano dessas armas.'], ['Destreza', 'agilidade e precisão. Soma na Classe de Armadura, no ataque à distância e em Reflexo.'], ['Constituição', 'vigor. Soma nos Pontos de Vida e em Fortitude.'], ['Inteligência', 'raciocínio e estudo. Dá graduações de perícia a cada nível.'], ['Sabedoria', 'intuição e atenção. Soma em Vontade.'], ['Carisma', 'presença e poder de convencer.']].map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join('') + (nUp() ? '<p><b>Aumento de Atributo.</b> No 2º, 4º, 6º, 8º e 10º nível de personagem, aumente em 1 um valor de atributo à sua escolha.</p>' : '')),
    up: () => PAG.atr(),
    vid: () => livro(cabLivro('Subindo de nível', 'Vida e Mana') + `<p>A cada nível você ganha os Pontos de Vida e de Mana nos Níveis Superiores da classe que avançou. Use a média do dado, arredondada para cima, ou role.</p><p>A Constituição que você recebeu neste nível já conta nele.</p>${cl() ? `<h3>${esc(D.cls)}</h3>${rb((cl().s.find(x => x[0] === 'Pontos de Vida e Mana') || [, []])[1])}` : ''}`),
    per: () => livro(cabLivro('Perícias', 'Graduações') + `<p>A cada nível você recebe as graduações da classe${GD[D.cls] ? ` (${GD[D.cls]})` : ''} somadas ao modificador de Inteligência${vals() ? ` (${fm(mdA('int'))})` : ''}, e distribui como quiser.${D.raca === 'Humano' ? ' Humanos recebem mais uma.' : ''}</p><p><b>Perícia de classe.</b> Com pelo menos 1 graduação, o total ganha +2.</p><p><b>Total</b> = modificador do atributo + graduações + bônus.</p><p><b>*</b> só pode ser usada por quem tem graduação nela.</p>`),
    tal: () => { const t = SYS.t.e.find(t => t.n === (ver || D.tals[D.tals.length - 1])); return t ? livro(cabLivro('Talento · ' + t.c, t.n, pagDe('t', t.n)) + rb(t.b)) : livro(cabLivro('Talentos', ehNv() || nTal() > 1 ? 'Como escolher' : 'O primeiro') + rb(SYS.t.i.slice(0, 2)) + '<p>Você ganha um talento no 1º, 3º, 5º, 7º e 9º nível. Os que ainda pedem algo ficam no fim da lista.</p>'); },
    mag: () => { const s = SP.find(s => s.n === (ver || D.known[0])); return s ? corpoSp(s) : livro(cabLivro('Magias', 'Quantas você conhece') + `<p>A Tabela 3–3 diz quantas magias você conhece em cada nível.${D.cls === 'Elementar' ? ' O Elementar ainda recebe Magias Adicionais.' : ''} Toque em uma para marcar e ler; toque de novo para tirar.</p>${CA[D.cls] ? `<p>${esc(D.cls)} conjura com <b>${AN[CA[D.cls]]}</b>${vals() ? ` (${fm(mdA(CA[D.cls]))})` : ''}.</p>` : ''}`); },
    esc: () => {
      const P = pedidos(), [vi, vn] = ver.split('|'), b = P.find(b => b.id === vi) || P.find(b => sel(b).length < b.n) || P[0]; if (!b) return ''; const n = vn || sel(b)[0] || '', o = b.g && b.g.opcoes.find(o => o.n === n), sec = cl().s.find(x => x[0] === b.sec) || cl().s.find(x => x[0].startsWith(b.sec));
      if (o) return livro(cabLivro(b.g.titulo, o.n) + `<p>${esc(o.d).replace(/\n+/g, '</p><p>')}</p>`); if (b.id === 'md' && n) { const s = magTodas().find(s => s.n === n); if (s) return corpoSp(s); }
      if (b.id === 'div' && n) { const T = cl().s.find(x => x[0] === 'Divindades Maiores')[1], i = T.findIndex(x => x.k === 'h' && limpo(x.t).startsWith(n + ',')), j = T.findIndex((x, k) => k > i && x.k === 'h'); if (i >= 0) return livro(cabLivro('Divindade', limpo(T[i].t)) + rb(T.slice(i + 1, j < 0 ? 999 : j))); }
      return livro(cabLivro(D.cls, b.c) + (sec ? rb(b.id === 'ferr' ? sec[1].filter(x => /Ferramentas/.test(x.t || '')) : sec[1]) : ''));
    },
    eq: () => { const c = cl(), prof = c && c.s.find(([h]) => /^Proficiência/.test(h)); return livro(cabLivro('Equipamento', D.cls ? 'Para ' + D.cls : 'Riqueza inicial') + (prof ? rb(prof[1].filter(b => /Armaduras|Armas|Ferramentas/.test(b.t || ''))) : '') + `<p>Toque em um item para comprar. Ele entra na ficha já preenchido, no corpo ou na mochila.</p>${D.cls === 'Monge' ? '' : '<p>Armadura e escudo já entram na Classe de Armadura.</p>'}<p>O que sobrar vira o dinheiro do personagem. Outros itens, como corda ou tocha, você anota na ficha, em Equipamentos.</p>`); },
    hex: exclusiva
  };
  /* ---- o Altar ---- */
  const primeiro = (k, L) => { for (const n of L) { const i = k(n); if (i) return i; } return ''; }, LETRA = { atr: 'pes', alin: 'sol' };
  const icone = k => { const h = HERO[D.cls] && Herois.um(HERO[D.cls]), o = SYS.o.e.find(e => e.n === D.orig); return ({ raca: () => mini(D.raca && Racas.um(D.raca)), orig: () => o ? icoOrig(o) : '', orig2: () => { const e = SYS.o.e.find(e => e.n === D.orig2); return e ? icoOrig(e) : ''; }, cls: () => mini(h), ncl: () => mini(h), tal: () => primeiro(HabIco.um, D.tals), mag: () => primeiro(n => magImg(SP.find(s => s.n === n)), D.known), esc: () => { for (const b of pedidos()) for (const n of sel(b)) { const o = b.ops.find(o => o.n === n); if (o && o.ic) return o.ic; } return ''; }, eq: () => D.it[0] ? `<span class="pa-it">${Itens.quadro(D.it[0].k, D.it[0].r)}</span>` : '', alin: () => D.f.mana && D.f.mana !== 'Sem Mana' ? `<span class="pa-ru">${gi(D.f.mana)}</span>` : '' }[k] || (() => ''))() || `<span class="pa-vz${val(k) ? ' ok' : ''}"></span>`; };
  const vaga = k => `<button type="button" class="pa-sl${val(k) && (k !== 'esc' || !falta1()) ? '' : ' falta'}${fol === k ? ' on' : ''}" data-cria="abre" data-crv="${k}">${icone(k)}<span><small>${nomeP(k)}${k === 'esc' && val(k) && falta1() ? ` · falta ${falta1()}` : ''}</small><b>${esc(val(k) || (ehNv() || ['alin', 'div', 'hex'].includes(k) ? 'Depois' : 'Escolher'))}</b></span></button>`;
  function altar() {
    const x = fx(), v = vals(), c = com(x, csum) || [0, 0, 0, 0], P = passos().slice(0, -1).filter(k => k !== 'atr' && k !== 'up'), L = ehNv() ? P : ['raca', 'orig', 'cls', ...(pedidos().length ? ['esc'] : []), 'tal', ...(difusa() ? ['orig2'] : []), 'mag', 'per', 'eq', 'alin', ...(D.cls === 'Paladino' ? [] : ['div']), 'hex'], meio = Math.ceil(L.length / 2);
    const num = (r, n) => `<span><small>${r}</small><b>${n}</b></span>`, tx = k => x.f[k] || '–', ab = ehNv() ? nUp() ? 'up' : '' : 'atr';
    return `<div class="pa-al"><div class="pa-vs">${L.slice(0, meio).map(vaga).join('')}</div><div class="pa-cen"><div class="pa-arco-l"></div>${ehNv() ? '' : `<div class="pa-fb"><button type="button" class="pa-tk" data-cria="token"><span><b>Token</b><small>Personalizar</small></span></button><button type="button" class="pa-ler" data-cria="passo" data-crv="eu">Mudar nome ou imagem</button></div>`}
      <div class="pa-orbs">${AT.map(([k, n]) => `<${ab ? `button type="button" data-cria="abre" data-crv="${ab}"` : 'span'} class="pa-orb${D.up[k] ? ' muda' : ''}" title="${n}"><b>${v ? v[k] : '–'}</b><small>${n.slice(0, 3)}</small></${ab ? 'button' : 'span'}>`).join('')}</div>
      <div class="cr-tot">${num('Vida', tx('pvm'))}${num('Mana', tx('pmm'))}${num('CA', tx('ca'))}${num('BBA', fm(c[0]))}</div><p class="pa-sv">${SV.map(([n, a], i) => `${n} ${fm(c[i + 1] + mdA(a))}`).join(' · ')}</p></div><div class="pa-vs">${L.slice(meio).map(vaga).join('')}</div></div>`;
  }
  const grupos = () => [...ARMAS.map(([g, L], i) => [g, 'arm', L.map((_, j) => linhaDoLivro('arm', i, j)).filter(r => r.n !== 'Golpe Desarmado')]), ...ARMADURAS.map(([g, , L], i) => [g, 'arv', L.map((_, j) => linhaDoLivro('arv', i, j))]), ['Poções', 'eq', POCOES.map(r => ({ ...r, s: 'bolsa' }))]];
  /* faixa de retratos */
  const fita = () => { const it = (at, v, n, on, im, c = '', d = '') => `<button type="button" class="pa-mi${on ? ' on' : ''}${c}" data-cria="${at}" data-crv="${esc(v)}" aria-pressed="${!!on}"${im.startsWith('<') ? '' : ` style="background-image:url(${im})"`}>${im.startsWith('<') ? im : ''}<span>${esc(n)}${d ? `<small>${esc(d)}</small>` : ''}</span></button>`, t = h => h.mini || h.img.replace('.webp', '-t.webp');
    return ({ raca: () => SYS.r.e.map(e => it('raca', e.n, e.n, e.n === D.raca, t(Racas.um(e.n)))), orig: () => SYS.o.e.map(e => it('orig', e.n, e.n, e.n === D.orig, icoOrig(e) || '<i></i>', ' em')), orig2: () => SYS.o.e.filter(e => e.n !== D.orig).map(e => it('orig2', e.n, e.n, e.n === D.orig2, icoOrig(e) || '<i></i>', ' em')), cls: () => CLS.map(c => it('cls', c.n, c.n, c.n === D.cls, t(Herois.um(HERO[c.n])))), ncl: () => opsNv().map(([v, n, d, f]) => it('ncl', v, n, v === (D.ci < 0 ? '+' + D.cls : String(D.ci)), HERO[n] ? t(Herois.um(HERO[n])) : '<i></i>', f ? ' nao' : '', v[0] === '+' ? '' : d)) }[p] || (() => []))().join(''); };

  /* mesma faixa: só troca o marcado, sem refazer os retratos */
  function poeFita(fi, h) { const d = document.createElement('div'); d.innerHTML = h; const A = [...fi.children], N = [...d.children]; if (!N.length || A.length !== N.length || A.some((e, i) => e.dataset.cria !== N[i].dataset.cria || e.dataset.crv !== N[i].dataset.crv || e.textContent !== N[i].textContent)) { fi.replaceChildren(...N); return; } A.forEach((e, i) => { e.className = N[i].className; e.setAttribute('aria-pressed', N[i].getAttribute('aria-pressed')); }); }

  /* ---- desenhar ---- fica = a lista não volta ao começo */
  const ROLA = ['.cr-l', '.cr-li', '.cr-r'];
  function desenha(topo) {
    if (!m || !m.isConnected) return; semDica(); cx = null; const P = passos(); if (!P.includes(p)) p = P.find((k, i) => i >= P.length - 1) && (ehNv() ? 'ncl' : 'cls');
    const c = m.querySelector('.cr-c'), f = m.querySelector('.pa-folha'), t = VIS.has(p) ? 'vis' : p === 'fim' ? 'altar' : p === 'eu' ? 'eu' : 'lista', i = P.indexOf(p), lugar = (e, L) => L.map(q => (e.querySelector(q) || {}).scrollTop || 0), pos = topo ? [0, 0, 0] : lugar(c, ROLA), tudo = topo ? 0 : c.scrollTop, fi = m.querySelector('.pa-fita'), fx0 = fi.scrollLeft, volta = (e, L) => ROLA.forEach((q, i) => { const x = e.querySelector(q); if (x) x.scrollTop = L[i]; });
    m.dataset.t = t; m.dataset.k = p; cabeca();
    m.querySelector('.cr-n').innerHTML = P.map((k, j) => `<button type="button" data-cria="passo" data-crv="${k}" class="${k === p ? 'on' : feito(k) ? 'ok' : ''}"${k === p ? ' aria-current="step"' : ''}><b>${nomeP(k)}</b>${k !== 'fim' && val(k) ? `<small>${esc(val(k))}</small>` : ''}</button>`).join('');
    if (t === 'vis') { const [a, n, h] = CENA[p](); c.innerHTML = `<div class="pa-txt"><div class="pa-cab"><small>${esc(a)}</small><button type="button" class="pa-ler" data-cria="livro">Ler no livro</button></div><h1>${esc(n)}</h1><i class="pa-fil"></i>${h}</div>`; }
    else if (t === 'eu') { c.innerHTML = LISTA.eu(); retrato(); }
    else if (t === 'altar') { c.innerHTML = altar(); retrato(); meuToken(); } else c.innerHTML = `<div class="cr-2"><div class="cr-l"><h1 class="pa-h">${p === 'atr' || p === 'up' ? 'Atributos' : nomeP(p)}</h1>${p === 'atr' ? topoL('<p></p>') : ''}${LISTA[p]()}</div><div class="cr-r">${PAG[p]()}</div></div>`;
    volta(c, pos); c.scrollTop = tudo; if (t !== 'altar' && t !== 'eu' && arco.id) { solta(arco); arco.el = null; }
    poeFita(fi, t === 'vis' ? fita() : ''); fi.scrollLeft = fx0; folha(topo); pintaArte(); aquece();
    if (document.getElementById('atg')) Atrib.painel({ cls: D.cls ? [{ n: D.cls, l: '1' }] : [], raca: D.raca, pa: D.pa }, pa => { const antes = JSON.stringify(D.pa); D.pa = pa; if (antes !== JSON.stringify(pa)) { guarda(); if (t === 'altar' || nUp()) depois(); } });
    const q = m.querySelector('[data-cria=volta]'); q.style.visibility = i ? '' : 'hidden'; m.querySelector('[data-cria=vai]').textContent = p === 'fim' ? (ehNv() ? 'Subir de nível' : modo === 'npc' ? 'Criar NPC' : 'Criar personagem') : feito(p) || p === 'per' ? 'Próximo' : 'Pular'; m.querySelector('.pa-resto').hidden = !(modo === 'npc' || p === 'fim' || ehNv());
    const on = m.querySelector('.cr-n .on'), nn = on.parentNode; if (topo) nn.scrollLeft = on.offsetLeft - nn.offsetLeft - (nn.clientWidth - on.offsetWidth) / 2; const s = fi.querySelector('.on'); if (s) { const x = s.offsetLeft - (fi.clientWidth - s.offsetWidth) / 2; if (topo) fi.scrollLeft = x; else fi.scrollTo({ left: x, behavior: 'smooth' }); } guarda();
  }
  /* os números do Altar atrás do painel de atributos, sem refazer o painel (que tem o foco) */
  const depois = () => { const a = m.querySelector('.pa-al'); if (a) { const d = document.createElement('div'); d.innerHTML = altar(); for (const q of ['.pa-orbs', '.cr-tot', '.pa-sv']) a.querySelector(q).innerHTML = d.querySelector(q).innerHTML; } else { const u = m.querySelector('.cr-c .pa-up'); if (u) { cx = null; u.outerHTML = aumentos(); } } const u = m.querySelector('.pa-folha .pa-up'); if (u) { cx = null; u.outerHTML = aumentos(); } };
  function folha(topo) {
    const f = m.querySelector('.pa-folha'); if (fol && fol !== 'livro' && p !== 'fim') fol = ''; f.hidden = !fol; m.classList.toggle('com-folha', !!fol); if (!fol) { f.innerHTML = ''; f.dataset.k = ''; return; }
    const novo = f.dataset.k !== fol, pos = novo || topo ? [0, 0, 0] : ROLA.map(q => (f.querySelector(q) || {}).scrollTop || 0), k = fol === 'livro' ? p : fol, lg = !novo && (f.querySelector('details') || {}).open; f.dataset.k = fol; f.dataset.t = fol === 'livro' ? 'livro' : 'lista';
    f.innerHTML = fol === 'livro' ? `<button type="button" class="cr-x" data-cria="fecha" aria-label="Fechar">✕</button><div class="cr-r">${PAG[k]()}</div>` : `<div class="pa-fh"><b>${nomeP(k)}</b><button type="button" class="cr-x" data-cria="fecha" aria-label="Fechar">✕</button></div><div class="cr-l">${LISTA[k]()}${PAG[k] && k !== 'per' ? `<details class="pa-pag"${lg ? ' open' : ''}><summary>Ler no livro</summary>${PAG[k]()}</details>` : ''}</div><button type="button" class="btn main" data-cria="fecha">${val(k) && ['raca', 'orig', 'orig2', 'cls', 'ncl'].includes(k) ? 'Ficar com ' + esc(D[k === 'ncl' ? 'cls' : k]) : 'Pronto'}</button>`;
    ROLA.forEach((q, i) => { const e = f.querySelector(q); if (e) e.scrollTop = pos[i]; }); if (novo) { f.classList.remove('vem'); void f.offsetWidth; f.classList.add('vem'); }
  }
  const irPara = k => { p = k; ver = busca = filtro = fol = ''; desenha(true); }, passa = d => { const P = passos(), i = P.indexOf(p) + d; if (P[i]) irPara(P[i]); };
  /* mudou raça, classe ou nível: o que não cabe mais sai */
  function ajusta(a) {
    cx = null; const g = escG(); if (a === 'cls') { D.esc = []; D.ec = {}; } else if (g) D.esc = D.esc.slice(0, g[1]); else D.esc = []; if (soma(D.up) > nUp()) D.up = {}; if (gastas() > grad()) D.sg = {}; D.tals = D.tals.slice(0, nTal()); const Q = cota(); D.known = D.known.filter((n, i, l) => l.slice(0, i).filter(o => catDe(o) === catDe(n)).length < (Q[catDe(n)] || 0)); if (ehNv()) D.vid = { pv: '', pm: '' };
  }
  const rolar = (pool, mod, rot, f) => { const cx = document.getElementById('dados'); if (cx) cx.style.zIndex = 16;   /* por cima desta janela */ const ouve = e => { removeEventListener('ficha:rolagem', ouve); if (D && m && e.detail.rotulo === rot) { f(e.detail.total); desenha(); } }; addEventListener('ficha:rolagem', ouve); Dados3D.rolarCom({ pool, mod, rotulo: rot }); };
  function toque(e) {
    const jus = segurou; segurou = null; clearTimeout(seg); const q = e.target.closest('[data-cria=dica]'); if (q) { if (jus !== q) { if (q.classList.contains('on')) semDica(); else dica(q); } return; } if (!e.target.closest('.pa-dica') && semDica() && !e.target.closest('[data-cria]')) return;
    if (e.target === m) return; const b = e.target.closest('[data-cria]'); if (!b) { if (fol && e.target.closest('.cr-c') && !e.target.closest('button,input,select,textarea,a')) { fol = ''; folha(); } return; } const a = b.dataset.cria, v = b.dataset.crv;
    if (a === 'sai') return fecharModal(); if (a === 'passo') return irPara(v); if (a === 'volta') return passa(-1); if (a === 'vai') return p === 'fim' ? cria() : passa(1); if (a === 'resto') return resto();
    if (a === 'livro') { semDica(); fol = fol === 'livro' ? '' : 'livro'; return folha(); } if (a === 'abre') { fol = fol === v ? '' : v; ver = busca = filtro = ''; return desenha(); } if (a === 'fecha') { fol = ''; ver = busca = filtro = ''; return desenha(); }
    if (a === 'foto') return m.querySelector('.pa-fb input').click(); if (a === 'token') return token(); if (a === 'semfoto') { D.foto = ''; semLugar(); return desenha(); }
    if (a === 'sorteia') { D.f.nome = m.querySelector('#crnome').value = NpcGen.nome(D.raca || 'Humano'); desenha(); return; } if (a === 'orig2') { D.orig2 = v; cx = null; return desenha(); }
    if (a === 'raca' || a === 'orig' || a === 'cls') { if (D[a] !== v) { D[a] = v; if (a === 'raca' && D.pa) { const br = Atrib.bonusRaca(v); if (br.escolha && !D.pa.esc) D.pa.esc = (Atrib.ORD[D.cls] || ['con'])[0]; } if (D.orig2 === D.orig) D.orig2 = ''; ajusta(a); } return desenha(); }
    if (a === 'ncl') { D.ci = v[0] === '+' ? -1 : +v; D.cls = v[0] === '+' ? v.slice(1) : S.cls[+v].n; ajusta('cls'); return desenha(); } if (a === 'nv') { D.nv = +v; ajusta(''); return desenha(); }
    if (a === 'mais' || a === 'menos') { D.sg[v] = Math.max(0, (D.sg[v] || 0) + (a === 'mais' ? 1 : -1)); if (!D.sg[v]) delete D.sg[v]; return desenha(); }
    if (a === 'sobe' || a === 'desce') { const antes = mdA('int'); if (ehNv() && a === 'sobe') D.up = {}; D.up[v] = (D.up[v] || 0) + (a === 'sobe' ? 1 : -1); if (!D.up[v]) delete D.up[v]; if (antes !== mdA('int') && gastas() > grad()) D.sg = {}; return desenha(); }
    if (a === 'vmedia') { D.vid[v] = ''; return desenha(); } if (a === 'vrola') { const g = ganho(v); return rolar({ ['d' + g.y]: g.x }, g.mod, v === 'pm' ? 'Pontos de mana do nível' : 'Pontos de vida do nível', t => { D.vid[v] = String(Math.max(v === 'pv' ? 1 : 0, t)); }); }
    if (a === 'tal') { const n = nTal(); ver = v; if (D.tals.includes(v)) D.tals = D.tals.filter(x => x !== v); else if (n === 1) D.tals = [v]; else if (D.tals.length < n) D.tals.push(v); else tt(`São ${n} talentos neste nível. Toque em um dos marcados para tirar.`); return desenha(); }
    if (a === 'esc') { const [id, n] = v.split('|'), b = pedidos().find(b => b.id === id); if (!b) return; const L = sel(b), i = L.lastIndexOf(n); ver = v; if (i >= 0 && !(n === Usos.repetivel && L.length < b.n)) L.splice(i, 1); else { if (L.length >= b.n) L.shift(); L.push(n); } poeSel(b, L); return desenha(); }
    if (a === 'mag') { const q = cota()[catDe(v)] || 0, an = antesDela(v); ver = v; if (an && !D.known.includes(v)) { tt(`Para conhecer ${v}, conheça antes ${an}.`); return desenha(); } if (D.known.includes(v)) D.known = D.known.filter(n => n !== v); else { if (tem(catDe(v)) >= q) { const fora = D.known.find(n => catDe(n) === catDe(v)); D.known = D.known.filter(n => n !== fora); tt(`${v} no lugar de ${fora}.`); } D.known.push(v); } return desenha(); }
    if (a === 'el') { filtro = v; return desenha(); }
    if (a === 'poe') { const [g, j] = v.split(',').map(Number), G = grupos()[g], r = G[2][j], i = G[1] === 'eq' && D.it.find(i => i.r.n === r.n); if (i) i.r.q = String((+i.r.q || 1) + 1); else D.it.push({ k: G[1], r }); return desenha(); }
    if (a === 'tira') { const i = D.it[+v]; if (+i.r.q > 1) i.r.q = String(+i.r.q - 1); else D.it.splice(+v, 1); return desenha(); }
    if (a === 'media') { D.po = String(RIQ[D.cls][1] * (ehO('Nobre') ? 2 : 1)); return desenha(); }
    if (a === 'rola') { const n = ehO('Nobre') ? 20 : 10; rolar({ d6: RIQ[D.cls][0] }, 0, 'Riqueza inicial (× ' + n + ' PO)', t => { D.po = String(t * n); }); }
  }
  function digita(e) {
    const t = e.target; if (t.id === 'crnome') { D.f.nome = t.value.trim(); cabeca(); m.querySelector('[data-cria=vai]').textContent = D.f.nome ? 'Próximo' : 'Pular'; return guarda(); } if (t.dataset.crf) { D.f[t.dataset.crf] = t.value; return guarda(); } if (t.dataset.crh !== undefined) { D.hexe = t.value; return; } if (t.dataset.crl) { const b = pedidos().find(b => b.id === t.dataset.crl); if (b) poeSel(b, t.value.trim() ? [t.value.trim()] : []); return guarda(); } if (t.dataset.crsn) { D.sn[t.dataset.crsn] = t.value; return guarda(); } if (t.dataset.crvid) { D.vid[t.dataset.crvid] = t.value.replace(/\D/g, ''); cx = null; return; }
    if (t.matches('.cr-b')) { busca = t.value; const n = t.selectionStart, onde = t.closest('.pa-folha') ? '.pa-folha .cr-b' : '.cr-c .cr-b'; desenha(); const i = m.querySelector(onde); i.focus(); try { i.setSelectionRange(n, n); } catch (x) { } }
  }
  function muda(e) {
    const t = e.target; if (t.type === 'file') return foto(t.files[0]); const refaz = () => depoisToque(() => { if (m && D) comFoco(m, () => desenha()); });
    if (t.dataset.crpo !== undefined) { D.po = t.value.trim(); guarda(); refaz(); } else if (t.dataset.crvid || t.dataset.crl) refaz(); else if (t.dataset.crf || t.dataset.crh !== undefined) { if (p === 'fim') refaz(); }
  }
  /* o recorte da foto é outra janela: esta sai da tela e volta do mesmo jeito */
  async function foto(f) { if (!f) return; const w = m; fora = true; w.remove(); try { D.foto = await fotoDe(f); semLugar(); } catch (e) { if (e.message !== 'cancelado') tt('Não deu para abrir essa imagem.'); } document.body.appendChild(w); fora = false; desenha(); }
  /* Completar o resto: só o que está vazio, sempre dentro das regras, e para no Altar para conferir */
  function resto() {
    if (!ehNv()) { if (!D.raca) D.raca = um(SYS.r.e).n; if (!D.orig) D.orig = um(SYS.o.e).n; if (!D.cls) { D.cls = um(CLS).n; D.esc = []; } if (!D.f.nome) D.f.nome = NpcGen.nome(D.raca); if (!D.pa) { const b = Atrib.melhor('compra', [{ n: D.cls, l: '1' }], D.raca); D.pa = { m: 'compra', b: b.b, r: null, rd: null, esc: b.esc }; } }
    const O = Atrib.ORD[D.cls] || K6; while (soma(D.up) < nUp()) { const v = vals(), k = O.slice(0, 3).find(k => v[k] % 2) || O[0]; D.up[k] = (D.up[k] || 0) + 1; } cx = null;
    for (const { id } of pedidos()) { const b = pedidos().find(b => b.id === id); if (!b) continue; const L = sel(b), T = b.ops.map(o => o.n).filter(n => !L.includes(n)).sort(() => Math.random() - .5), c = b.id === 'marciais' && ctx(); while (L.length < b.n && T.length) L.push(T.splice(c ? Math.max(0, T.findIndex(n => !falta(SYS.t.e.find(t => t.n === n), fx(), c))) : 0, 1)[0]); poeSel(b, L); }
    { const b = pedidos().find(b => b.id === 'md'); if (b && !sel(b).length) poeSel(b, [um(b.ops).n]); }   // a Magia Divina só aparece depois da divindade
    const c0 = CSK[D.cls] || SK.map((_, i) => i), L = c0.filter(i => !SK[i][0].endsWith('|')).sort((a, b) => mdA(SK[b][1]) - mdA(SK[a][1]) || Math.random() - .5), max = NV(); for (let n = grad() - gastas(), i = 0, v = 0; n > 0 && v < 400; v++, i = (i + 1) % Math.min(L.length, 6 + max)) { const k = L[i]; if ((D.sg[k] || 0) + (ehNv() ? nu(S.f['sg' + k]) || 0 : 0) < max || v > 200) { D.sg[k] = (D.sg[k] || 0) + 1; n--; } }
    while (D.tals.length < nTal()) { cx = null; const c = ctx(), x = fx(), ja = new Set([...D.tals, ...c.tem]), T = SYS.t.e.filter(t => !ja.has(t.n) && !falta(t, x, c)), pr = T.filter(t => t.pre); D.tals.push(um(pr.length && Math.random() < .7 ? pr : T).n); }
    if (difusa() && !D.orig2) { D.orig2 = um(SYS.o.e.filter(e => e.n !== D.orig)).n; cx = null; }
    const Q = cota(); for (const c of CATS.filter(c => Q[c])) while (tem(c) < Q[c]) { const conhece = [...D.known, ...(ehNv() ? S.known : daRaca())], T = SP.filter(s => s.c === c && !conhece.includes(s.n) && (!Regras.anterior(s.n) || conhece.includes(Regras.anterior(s.n)))); if (!T.length) break; D.known.push(um(T).n); }
    if (!ehNv() && !D.it.length) { if (modo === 'pj' && D.po === '') D.po = String(RIQ[D.cls][1] * (ehO('Nobre') ? 2 : 1)); for (const [k, r] of NpcGen.kit(D.cls)) { D.it.push({ k, r }); if (modo === 'pj' && saldo() < 0) D.it.pop(); } }
    irPara('fim');
  }
  function cria() {
    const x = ficha(); if (ehNv()) return sobe(x); const npc = modo === 'npc', f = fim; B.fichas[x.id] = x; try { delete localStorage[CHS[modo]]; } catch (e) { } D = null; limpa(); m = null; fecharModal();
    if (npc) { gravar(); if (window.Conta) Conta.touch(); if (f) f(x); return tt(`NPC criado: ${nomeDe(x)} (${[x.f.raca, classesDe(x)].filter(Boolean).join(', ')}).`); }
    window.abrir(x.id); aba(0); trocaClasse(''); ['raciais', 'origem', 'classeinfo'].forEach(k => autoTexto(k)); save(); upd(); if (window.Retrato) Retrato.modo('jogo'); rp(); botao(); scrollTo(0, 0); tt(`Ficha de ${nomeDe(S)} criada. O lápis no alto abre a ficha completa.`);
  }
  function sobe(x) {
    const a = ganho('pv').total, b = ganho('pm').total, n = NV(), g = escG(); Object.assign(S.f, x.f); S.cls = x.cls; S.pr = x.pr; S.l.tal = x.l.tal; S.known = x.known; if (g && D.esc.length) S[g[0].id] = x[g[0].id]; if (x.dv) S.dv = x.dv; if (x.terrenos) S.terrenos = x.terrenos;
    D = null; limpa(); m = null; fecharModal(); trocaClasse(''); preencher(); save(); upd(); if (window.Usos) Usos.r(); tt(`${nomeDe(S)} chegou ao ${n}º nível: +${a} PV${b ? ` e +${b} PM` : ''}.`);
  }
  /* arrastar a arte para os lados, ou as setas do teclado, passa para a escolha vizinha */
  const vizinho = d => { const L = [...m.querySelectorAll('.pa-fita button')], i = L.findIndex(b => b.classList.contains('on')), b = L[i < 0 ? 0 : i + d]; if (b) b.click(); };
  function desliza() { let a = null; const c = m.querySelector('.cr-c'); c.addEventListener('touchstart', e => { a = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true }); c.addEventListener('touchend', e => { if (!a || !VIS.has(p)) return; const t = e.changedTouches[0], x = t.clientX - a[0], y = t.clientY - a[1]; a = null; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.8) vizinho(x < 0 ? 1 : -1); }, { passive: true }); }
  /* voltar do Android e Esc: primeiro os dados, depois a folha, depois a janela */
  function volta() { if (!m || !m.isConnected) return false; const d = document.getElementById('dados'); if (d && !d.hidden) return true; if (fol) { fol = ''; ver = busca = filtro = ''; desenha(); return true; } return false; }
  addEventListener('keydown', e => { if (!m || !m.isConnected || e.target.closest('input,select,textarea')) return; if (e.key === 'Escape' && volta()) e.preventDefault(); if (VIS.has(p) && !fol && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); vizinho(e.key === 'ArrowRight' ? 1 : -1); } });
  const nomeRasc = g => g.D.f.nome || (g.D.cls ? g.D.cls : ''), passoRasc = g => NP[typeof g.p === 'number' ? VELHOS[g.p] : g.p] || '';
  function botao() { const b = document.getElementById('novapp'); if (!b) return; const g = le('pj'); b.innerHTML = g ? `Continuar criando ${esc(g.D.f.nome || 'o personagem')} <small>${passoRasc(g)}</small>` : '＋ Novo personagem <small>passo a passo, com o livro ao lado</small>'; const r = document.getElementById('novapx'); if (r) r.hidden = !g; }
  document.addEventListener('click', e => { if (e.target.closest('#novapp')) abrir(); else if (e.target.closest('#novapx')) { const b = e.target.closest('#novapx'); if (!b.dataset.sim) { b.dataset.sim = 1; b.textContent = 'Apagar o rascunho?'; setTimeout(() => { delete b.dataset.sim; b.textContent = 'Começar de novo'; }, 4000); return; } delete b.dataset.sim; b.textContent = 'Começar de novo'; delete localStorage[CHS.pj]; botao(); } });
  new MutationObserver(() => { if (m && !m.isConnected && !fora) { limpa(); m = null; botao(); } }).observe(document.body, { childList: true }); botao();
  window.Criar = { abrir: () => abrir('pj'), npc: f => abrir('npc', f), nivel, volta, botao, rascunho: () => { const g = le('npc'); return g ? nomeRasc(g) || 'o NPC' : ''; }, apaga: () => { delete localStorage[CHS.npc]; } };
})();
