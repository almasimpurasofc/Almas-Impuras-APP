/* NPC aleatório (0.9.0): raça, classe e nível (ou surpresa), tudo tirado do livro.
   Atributos pelo método escolhido (compra de 27 pontos por padrão; Atrib.melhor) para combinar com a(s) classe(s) + bônus da raça; PV/PM pelas regras da classe (1º nível cheio, depois a média);
   armas e armadura sugeridas por classe (EQUIP do livro, preenchidas como "+ Adicionar"); magias comuns/incomuns pela tabela de categorias.
   Nomes: gerador de sílabas por raça, mais o link para um gerador na internet. Tudo fica editável na ficha completa. */
(function () {
  const R = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const um = a => a[R(a.length)];
  const NOMES = {
    'Anão': [['Thor', 'Brom', 'Dur', 'Gar', 'Bal', 'Kaz', 'Mor', 'Thra', 'Har', 'Grun', 'Dag', 'Bru'], ['', 'in', 'or', 'ga', 'ri', 'un'], ['din', 'dek', 'grim', 'rak', 'nar', 'gor', 'thur', 'li', 'da', 'dra'], ['Barba-de-Ferro', 'Martelo Rubro', 'Pedra-Funda', 'Forjaviva', 'Malho-Negro', 'Escudo-Rachado']],
    'Demônio': [['Az', 'Bel', 'Mal', 'Xar', 'Zer', 'Vol', 'Mor', 'Ash', 'Kra', 'Nyx', 'Bael', 'Sar'], ['', 'a', 'e', 'o', 'u', 'ra'], ['goth', 'zul', 'phas', 'meth', 'rax', 'thul', 'gora', 'zeth', 'nos', 'bith'], ['', '', 'o Insaciável', 'da Brasa', 'o Sem-Nome', 'das Cinzas']],
    'Elfo': [['Ae', 'Lae', 'Thal', 'Ela', 'Syl', 'Fae', 'Ili', 'Cael', 'Ara', 'Nim', 'Eri', 'Lua'], ['', 'ra', 'li', 'nae', 'the', 'va'], ['wen', 'ndil', 'riel', 'lor', 'thas', 'nor', 'wyn', 'iel', 'mir', 'las'], ['Folha-Prata', 'Brisa-Lunar', 'Estrela-d\'Alva', 'Canto-do-Bosque', 'Orvalho', 'Ramo-Alto']],
    'Halfling': [['Pip', 'Bil', 'Mer', 'Ros', 'Tob', 'Lil', 'Fin', 'Cor', 'Dai', 'Mil', 'Wil', 'Tam'], ['', 'o', 'a', 'i'], ['bo', 'ry', 'lie', 'rin', 'do', 'wick', 'ly', 'per', 'sa', 'go'], ['Pé-Ligeiro', 'Copo-Cheio', 'Moita-Verde', 'Bolso-Fundo', 'Sorriso', 'Morro-Baixo']],
    'Humano': [['Al', 'Bea', 'Cai', 'Dam', 'Eli', 'Fer', 'Gil', 'Hel', 'Isa', 'Jor', 'Lu', 'Mar', 'Rod', 'Tere', 'Vic'], ['', 'a', 'e', 'i', 'o'], ['ric', 'na', 'do', 'sa', 'vin', 'nor', 'la', 'ro', 'mir', 'ta'], ['de Valmor', 'Corvo', 'da Ponte', 'Ferreiro', 'de Altamar', 'Lobo-Cinzento', 'Vasconde', 'do Vale']],
    'Meio-Demônio': [['Ka', 'Mi', 'Ze', 'Lyr', 'Nox', 'Ri', 'Sev', 'Ty', 'Va', 'Az', 'Ira', 'Dre'], ['', 'ra', 'e', 'li', 'a'], ['thys', 'zael', 'ris', 'nah', 'zar', 'lith', 'ven', 'mos', 'kai', 'sha'], ['Chama-Baixa', 'Meia-Noite', 'Sem-Pátria', 'das Sombras', 'Rubra', '']],
    'Meio-Elfo': [['Ari', 'Cal', 'Ely', 'Fen', 'Gal', 'Lia', 'Mae', 'Ren', 'Sil', 'Tha', 'Vae', 'Lo'], ['', 'a', 'e', 'na', 'ri'], ['nor', 'wen', 'ric', 'lia', 'dan', 'thor', 'mira', 'las', 'vin', 'sa'], ['Duas-Luas', 'do Bosque', 'Vento-Leste', 'Ramo-Partido', 'de Altamar', '']],
    'Meio-Orc': [['Gro', 'Mur', 'Kar', 'Dra', 'Ush', 'Tor', 'Bra', 'Hol', 'Yev', 'Kra', 'Sha', 'Ogr'], ['', 'a', 'u', 'o'], ['g', 'gash', 'tok', 'gra', 'nak', 'dush', 'rak', 'ka', 'mog', 'tha'], ['Presa-Partida', 'Punho-Duro', 'Meio-Sangue', 'do Desfiladeiro', 'Cicatriz', '']],
    'Orc': [['Gro', 'Ur', 'Thra', 'Mog', 'Gash', 'Kru', 'Zug', 'Dur', 'Gor', 'Rok', 'Ugr', 'Bog'], ['', 'a', 'u', 'o', 'ug'], ['mash', 'gul', 'thak', 'nar', 'rok', 'dush', 'grim', 'zag', 'muk', 'bash'], ['Quebra-Crânio', 'Dente-Negro', 'Olho-Rubro', 'Rasga-Carne', 'do Clã Cinza', '']]
  };
  const SITE = 'https://www.fantasynamegenerators.com/';
  const LINK = { 'Anão': 'dnd-dwarf-names.php', 'Demônio': 'demon-names.php', 'Elfo': 'dnd-elf-names.php', 'Halfling': 'dnd-halfling-names.php', 'Humano': 'dnd-human-names.php', 'Meio-Demônio': 'dnd-tiefling-names.php', 'Meio-Elfo': 'dnd-half-elf-names.php', 'Meio-Orc': 'dnd-half-orc-names.php', 'Orc': 'dnd-orc-names.php' };
  function nome(raca) {
    const [a, b, c, s] = NOMES[raca] || NOMES.Humano;
    const n = um(a) + (R(3) ? '' : um(b)) + um(c), sb = R(2) ? um(s) : '';
    return (n[0].toUpperCase() + n.slice(1)) + (sb ? ' ' + sb : '');
  }
  /* armas [corpo a corpo, distância/reserva] e armadura (+ escudo) sugeridas por classe */
  const KIT = {
    'Assassino': [['Adaga', 'Espada Curta', 'Besta de Mão'], 'Couro Batido'], 'Berserker': [['Machado de Guerra', 'Azagaia'], 'Gibão de Peles'],
    'Caçador': [['Espada Curta', 'Arco Longo'], 'Couro Batido'], 'Discípulo de Gaia': [['Cajado', 'Funda'], 'Couro'],
    'Elementar': [['Cajado', 'Adaga'], ''], 'Escudeiro': [['Espada Longa'], 'Loriga Segmentada', 'Escudo Pesado de Aço'],
    'Guerreiro': [['Espada Longa', 'Arco Curto'], 'Cota de Malha', 'Escudo Pesado de Madeira'], 'Monge': [['Cajado', 'Dardo'], ''],
    'Paladino': [['Martelo de Guerra', 'Azagaia'], 'Loriga Segmentada', 'Escudo Pesado de Aço'], 'Samurai': [['Katana', 'Wakizashi', 'Arco Longo'], 'Brunea']
  };
  const mod = v => Math.floor((v - 10) / 2);
  const deslRaca = r => { const e = SYS.r.e.find(x => x.n === r); if (!e) return ''; const t = e.b.map(b => b.t || '').join(' ').replace(/[\u0001\u0002]/g, ''); return ((t.match(/Deslocamento\.\s*([\d,]+) metros/) || [])[1] || '') + (/Deslocamento\.\s*[\d,]+ metros/.test(t) ? ' m' : ''); };
  const tamRaca = r => { const e = SYS.r.e.find(x => x.n === r); return e ? ((e.b.map(b => b.t || '').join(' ').replace(/[\u0001\u0002]/g, '').match(/Tamanho\.\s*([A-ZÁ-Úa-zá-ú]+)/) || [])[1] || '') : ''; };
  /* PV/PM do texto da classe: 1º nível cheio, depois a média ("ou 5") */
  function vidaMana(c) {
    const s = (c.s.find(x => x[0] == 'Pontos de Vida e Mana') || [, []])[1].map(b => b.t).join(' | ').replace(/[\u0001\u0002]/g, '');
    const n = re => +((s.match(re) || [])[1] || 0);
    return { pv1: n(/Vida no 1[°º] [nN]ível:\s*(\d+)/), pvs: n(/Vida nos Níveis Superiores:\s*\d*d\d+ \(ou (\d+)\)/), pm1: n(/Mana no 1[°º] [nN]ível:\s*(\d+)/), pms: n(/Mana nos Níveis Superiores:\s*\d*d\d+ \(ou (\d+)\)/) + n(/Mana nos Níveis Superiores:\s*\d*d\d+ \(ou \d+\) \+(\d+)/) };
  }
  const acha = (L, n) => { for (let g = 0; g < L.length; g++) { const it = L[g][L[g].length - 1], j = it.findIndex(x => x[0] === n); if (j >= 0) return [g, j]; } return null; };
  /* CA pela armadura e pelo escudo que a ficha tem */
  function caDe(des, arv) {
    return Regras.com({ ...novaFicha(), cls: [], f: { des: String(des), for: '30' }, l: { arv } }, () => Regras.ca().v);
  }
  function gera(o) {
    const raca = o.raca || um(SYS.r.e.map(e => e.n)), cn = o.cls || um(CLS.map(c => c.n)), cl = CLS.find(c => c.n === cn), L = Math.max(1, Math.min(10, o.nv || 1 + R(5)));
    const c2 = o.cls2 && o.cls2 !== cn && L >= 2 ? CLS.find(c => c.n === o.cls2) : null, L2 = c2 ? Math.max(1, Math.floor(L / 3)) : 0;
    const CL = [[cl, L - L2], ...(c2 ? [[c2, L2]] : [])], met = Atrib.MET[o.met] ? o.met : 'compra';
    const x = novaFicha(o.nome || nome(raca)); x.npc = true; arruma(x);
    /* atributos pelo método escolhido, distribuídos para combinar com a(s) classe(s) e a raça */
    const ro = met === 'aleatorio' ? Atrib.rolaSeis() : null, mb = Atrib.melhor(met, CL.map(([c, l]) => ({ n: c.n, l })), raca, ro && ro.r);
    const at = Atrib.comRaca(mb.b, Atrib.bonusRaca(raca), mb.esc);
    AT.forEach(([k]) => x.f[k] = String(at[k]));
    x.pa = { m: met, b: mb.b, esc: mb.esc, r: ro ? ro.r : null, rd: ro ? ro.rd : null };
    const mc = mod(at.con); let pv = 0, pm = 0;
    CL.forEach(([c, l], j) => { const vm = vidaMana(c); for (let k = 0; k < l; k++) { const pri = j === 0 && k === 0; pv += pri ? vm.pv1 + mc : Math.max(1, vm.pvs + mc); pm += pri ? vm.pm1 : vm.pms; } });
    pv = Math.max(1, pv);
    x.cls = CL.map(([c, l]) => ({ n: c.n, l: String(l), gi: Array(l).fill(at.int) }));
    CL.forEach(([c]) => (CSK[c.n] || []).forEach(i => x.pr['sk_' + i] = true));
    const kit = KIT[cl.n] || [[], ''];
    x.l.arm = kit[0].map(n => { const r = acha(ARMAS.map(([g, l]) => [g, '', l]), n); return r ? linhaDoLivro('arm', r[0], r[1]) : { n }; });
    x.l.arv = [kit[1], kit[2]].filter(Boolean).map(n => { const r = acha(ARMADURAS, n); return r ? linhaDoLivro('arv', r[0], r[1]) : { n }; });
    /* livro final: magias conhecidas pelo nível de personagem (Tabela 3–3) + Magias Adicionais do Elementar */
    const nvP = Math.min(10, CL.reduce((s, [, l]) => s + l, 0)), row = MCON.r[nvP - 1] || [], qt = {};
    MCON.h.forEach((cat, i) => { qt[cat] = parseInt(row[i]) || 0; });
    CL.forEach(([c, l]) => { if (c.n === 'Elementar') Object.entries(MADI).forEach(([n, cat]) => { if (+n <= l) qt[cat] = (qt[cat] || 0) + 1; }); });
    Object.entries(qt).forEach(([cat, q]) => { for (let k = 0; k < q; k++) { const pool = SP.filter(s => s.c === cat && !x.known.includes(s.n) && (!Regras.anterior(s.n) || x.known.includes(Regras.anterior(s.n)))); if (pool.length) x.known.push(um(pool).n); } });
    Object.assign(x.f, { raca, pv: String(pv), pvm: String(pv), pm: String(pm), pmm: String(pm), tam: tamRaca(raca) });
    Regras.com(x, () => { const d = Regras.desl(); x.f.ca = String(Regras.ca().v); x.f.desl = d ? d.v : deslRaca(raca); x.auto = { ca: x.f.ca, desl: x.f.desl }; });
    return x;
  }
  function abrir(fim) {
    const RC = SYS.r.e.map(e => e.n), CL = CLS.map(c => c.n);
    const opc = (a, z) => `<option value="">${z}</option>` + a.map(n => `<option>${esc(n)}</option>`).join('');
    modal(`<h2 class="titulo">NPC aleatório</h2><p class="nt">Tirado do livro: atributos pelo método escolhido, distribuídos para combinar com a(s) classe(s) e com o bônus da raça; PV e PM pelas regras da classe, armas, armadura e magias. Tudo editável depois.</p>
      <div class="g"><div class="g g2"><select id="ngR">${opc(RC, 'Raça: surpresa')}</select><select id="ngC">${opc(CL, 'Classe: surpresa')}</select></div>
      <div class="g g2"><select id="ngC2">${opc(CL, 'Sem segunda classe')}</select><select id="ngM">${Object.entries(Atrib.MET).map(([k, n]) => `<option value="${k}">${n}${k === 'compra' ? ' (27 pontos, padrão)' : ''}</option>`).join('')}</select></div>
      <p class="nt" id="ngMa" style="margin:0" hidden>⚠ Conjunto padrão e geração aleatória só com a permissão do mestre; o padrão do livro é a compra de 27 pontos.</p>
      <div class="g g2"><select id="ngL"><option value="">Nível: surpresa (1–5)</option>${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1}º nível</option>`).join('')}</select><input id="ngQ" type="number" inputmode="numeric" min="1" max="12" value="1" aria-label="Quantidade"></div>
      <div class="g g2"><input id="ngN" placeholder="Nome (vazio = aleatório)"><button class="btn o" id="ngS">🎲 Sortear nome</button></div>
      <p class="nt" style="margin:0">Quer mais ideias? <a id="ngW" href="${SITE}" target="_blank" rel="noopener">Gerador de nomes na internet ›</a></p></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="ngOk">Criar</button></div>`);
    const $m = id => document.getElementById(id), link = () => { const r = $m('ngR').value; $m('ngW').href = SITE + (LINK[r] || ''); };
    $m('ngR').onchange = link;
    $m('ngM').onchange = () => { $m('ngMa').hidden = $m('ngM').value === 'compra'; };
    $m('ngS').onclick = () => { $m('ngN').value = nome($m('ngR').value || um(RC)); };
    $m('ngW').onclick = e => { if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) { e.preventDefault(); window.open($m('ngW').href, '_system'); } };
    $m('ngOk').onclick = () => {
      const q = Math.max(1, Math.min(12, parseInt($m('ngQ').value) || 1)), base = $m('ngN').value.trim(), cr = [];
      for (let i = 0; i < q; i++) { const x = gera({ raca: $m('ngR').value, cls: $m('ngC').value, cls2: $m('ngC2').value, met: $m('ngM').value, nv: parseInt($m('ngL').value) || 0, nome: base ? (q > 1 ? base + ' ' + (i + 1) : base) : '' }); B.fichas[x.id] = x; cr.push(x); }
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); if (fim) fim(cr);
      tt(q > 1 ? q + ' NPCs criados.' : 'NPC criado: ' + nomeDe(cr[0]) + ' (' + cr[0].f.raca + ', ' + classesDe(cr[0]) + ').');
    };
  }
  /* armas e armadura da classe, prontas para a ficha: [[lista, linha]] */
  const kit = n => { const k = KIT[n] || [[], ''], f = (t, L, x) => { const r = acha(L, x); return r ? [[t, linhaDoLivro(t, r[0], r[1])]] : []; }; return [...k[0].flatMap(n => f('arm', ARMAS.map(([g, l]) => [g, '', l]), n)), ...[k[1], k[2]].filter(Boolean).flatMap(n => f('arv', ARMADURAS, n))]; };
  window.NpcGen = { kit, abrir, gera, nome, vidaMana, deslRaca, tamRaca, caDe };
})();
