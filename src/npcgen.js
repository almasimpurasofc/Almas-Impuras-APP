/* NPC aleatório (0.9.0): raça, classe e nível (ou surpresa), tudo tirado do livro.
   Atributos 4d6 (tira o menor) na ordem da classe + bônus da raça; PV/PM pelas regras da classe (1º nível cheio, depois a média);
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
  /* ordem dos atributos por classe (o mais importante primeiro) */
  const ORD = {
    'Assassino': ['des', 'int', 'con', 'sab', 'car', 'for'], 'Berserker': ['for', 'con', 'des', 'sab', 'int', 'car'],
    'Caçador': ['des', 'sab', 'con', 'for', 'int', 'car'], 'Discípulo de Gaia': ['sab', 'con', 'des', 'int', 'car', 'for'],
    'Elementar': ['int', 'con', 'des', 'sab', 'car', 'for'], 'Escudeiro': ['con', 'for', 'des', 'sab', 'car', 'int'],
    'Guerreiro': ['for', 'con', 'des', 'sab', 'int', 'car'], 'Monge': ['des', 'sab', 'con', 'for', 'int', 'car'],
    'Paladino': ['car', 'for', 'con', 'sab', 'des', 'int'], 'Samurai': ['for', 'des', 'con', 'sab', 'int', 'car']
  };
  /* armas [corpo a corpo, distância/reserva] e armadura (+ escudo) sugeridas por classe */
  const KIT = {
    'Assassino': [['Adaga', 'Espada Curta', 'Besta de Mão'], 'Couro Batido'], 'Berserker': [['Machado de Guerra', 'Azagaia'], 'Gibão de Peles'],
    'Caçador': [['Espada Curta', 'Arco Longo'], 'Couro Batido'], 'Discípulo de Gaia': [['Cajado', 'Funda'], 'Couro'],
    'Elementar': [['Cajado', 'Adaga'], ''], 'Escudeiro': [['Espada Longa'], 'Cota de Malha', 'Escudo Médio'],
    'Guerreiro': [['Espada Longa', 'Arco Curto'], 'Cota de Malha Parcial', 'Escudo Médio'], 'Monge': [['Cajado', 'Dardo'], ''],
    'Paladino': [['Martelo de Guerra', 'Azagaia'], 'Cota de Malha', 'Escudo Médio'], 'Samurai': [['Katana', 'Wakizashi', 'Arco Longo'], 'Brunea']
  };
  const mod = v => Math.floor((v - 10) / 2);
  const ATN = { 'Força': 'for', 'Destreza': 'des', 'Constituição': 'con', 'Inteligência': 'int', 'Sabedoria': 'sab', 'Carisma': 'car' };
  function bonusRaca(r) {
    const e = SYS.r.e.find(x => x.n === r); if (!e) return {};
    const t = e.b.filter(b => b.k == 'p').map(b => b.t).join(' ').replace(/[\u0001\u0002]/g, ''), o = {};
    const m = t.match(/Aumento no Valor de Atributo\.([^.]*\.)/); if (!m) return o;
    if (/à sua escolha em 2/.test(m[1])) { o.escolha = 2; return o; }
    for (const x of m[1].matchAll(/([+\-–−]\d+) em (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)/g)) o[ATN[x[2]]] = +x[1].replace(/[–−]/, '-');
    return o;
  }
  const deslRaca = r => { const e = SYS.r.e.find(x => x.n === r); if (!e) return ''; const t = e.b.map(b => b.t || '').join(' ').replace(/[\u0001\u0002]/g, ''); return ((t.match(/Deslocamento\.\s*([\d,]+) metros/) || [])[1] || '') + (/Deslocamento\.\s*[\d,]+ metros/.test(t) ? ' m' : ''); };
  const tamRaca = r => { const e = SYS.r.e.find(x => x.n === r); return e ? ((e.b.map(b => b.t || '').join(' ').replace(/[\u0001\u0002]/g, '').match(/Tamanho\.\s*([A-ZÁ-Úa-zá-ú]+)/) || [])[1] || '') : ''; };
  /* PV/PM do texto da classe: 1º nível cheio, depois a média ("ou 5") */
  function vidaMana(c) {
    const s = (c.s.find(x => x[0] == 'Pontos de Vida e Mana') || [, []])[1].map(b => b.t).join(' | ').replace(/[\u0001\u0002]/g, '');
    const n = re => +((s.match(re) || [])[1] || 0);
    return { pv1: n(/Vida no 1° [nN]ível:\s*(\d+)/), pvs: n(/Vida nos Níveis Superiores:\s*\d*d\d+ \(ou (\d+)\)/), pm1: n(/Mana no 1° Nível:\s*(\d+)/), pms: n(/Mana nos Níveis Superiores:\s*\d*d\d+ \(ou (\d+)\)/) + n(/Mana nos Níveis Superiores:\s*\d*d\d+ \(ou \d+\) \+(\d+)/) };
  }
  const acha = (L, n) => { for (let g = 0; g < L.length; g++) { const it = L[g][L[g].length - 1], j = it.findIndex(x => x[0] === n); if (j >= 0) return [g, j]; } return null; };
  function gera(o) {
    const raca = o.raca || um(SYS.r.e.map(e => e.n)), cn = o.cls || um(CLS.map(c => c.n)), cl = CLS.find(c => c.n === cn), L = Math.max(1, Math.min(10, o.nv || 1 + R(5)));
    const x = novaFicha(o.nome || nome(raca)); x.npc = true; arruma(x);
    const ord = ORD[cl.n] || AT.map(a => a[0]), rol = Array.from({ length: 6 }, () => { const d = [0, 0, 0, 0].map(() => 1 + R(6)).sort((a, b) => a - b); return d[1] + d[2] + d[3]; }).sort((a, b) => b - a);
    const at = {}; ord.forEach((k, i) => at[k] = rol[i]);
    const br = bonusRaca(raca); if (br.escolha) at[ord[0]] += br.escolha; else for (const k in br) at[k] += br[k];
    AT.forEach(([k]) => x.f[k] = String(at[k]));
    const vm = vidaMana(cl), mc = mod(at.con), pv = Math.max(1, vm.pv1 + mc + (L - 1) * Math.max(1, vm.pvs + mc)), pm = vm.pm1 + (L - 1) * vm.pms;
    x.cls = [{ n: cl.n, l: String(L), gi: Array(L).fill(at.int) }];
    (CSK[cl.n] || []).forEach(i => x.pr['sk_' + i] = true);
    const kit = KIT[cl.n] || [[], ''];
    x.l.arm = kit[0].map(n => { const r = acha(ARMAS.map(([g, l]) => [g, '', l]), n); return r ? linhaDoLivro('arm', r[0], r[1]) : { n }; });
    x.l.arv = [kit[1], kit[2]].filter(Boolean).map(n => { const r = acha(ARMADURAS, n); return r ? linhaDoLivro('arv', r[0], r[1]) : { n }; });
    let ca = 10 + mod(at.des);
    const arm = x.l.arv.find(a => !/Escudo|Broquel/.test(a.n)), esc_ = x.l.arv.find(a => /Escudo|Broquel/.test(a.n));
    if (arm && arm.c) { const b = +(arm.c.match(/^\d+/) || [10])[0], mx = arm.c.match(/máx\. (\d+)/); ca = b + (/Des/.test(arm.c) ? (mx ? Math.min(+mx[1], mod(at.des)) : mod(at.des)) : 0); }
    if (esc_ && esc_.c) ca += +(esc_.c.match(/\d+/) || [0])[0];
    const row = (cl.m && cl.m.r && cl.m.r[L - 1]) || [];
    ['Comum', 'Incomum'].forEach((cat, i) => { const q = parseInt(row[i]) || 0, pool = SP.filter(s => s.c === cat && !x.known.includes(s.n)); for (let k = 0; k < q && pool.length; k++) x.known.push(pool.splice(R(pool.length), 1)[0].n); });
    Object.assign(x.f, { raca, pv: String(pv), pvm: String(pv), pm: String(pm), pmm: String(pm), ca: String(ca), desl: deslRaca(raca), tam: tamRaca(raca) });
    return x;
  }
  function abrir(fim) {
    const RC = SYS.r.e.map(e => e.n), CL = CLS.map(c => c.n);
    const opc = (a, z) => `<option value="">${z}</option>` + a.map(n => `<option>${esc(n)}</option>`).join('');
    modal(`<h2 class="titulo">NPC aleatório</h2><p class="nt">Tirado do livro: atributos (4d6, tira o menor) na ordem da classe com o bônus da raça, PV e PM pelas regras da classe, armas, armadura e magias. Tudo editável depois.</p>
      <div class="g"><div class="g g2"><select id="ngR">${opc(RC, 'Raça: surpresa')}</select><select id="ngC">${opc(CL, 'Classe: surpresa')}</select></div>
      <div class="g g2"><select id="ngL"><option value="">Nível: surpresa (1–5)</option>${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1}º nível</option>`).join('')}</select><input id="ngQ" type="number" inputmode="numeric" min="1" max="12" value="1" aria-label="Quantidade"></div>
      <div class="g g2"><input id="ngN" placeholder="Nome (vazio = aleatório)"><button class="btn o" id="ngS">🎲 Sortear nome</button></div>
      <p class="nt" style="margin:0">Quer mais ideias? <a id="ngW" href="${SITE}" target="_blank" rel="noopener">Gerador de nomes na internet ›</a></p></div>
      <div class="g g2" style="margin-top:10px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="ngOk">Criar</button></div>`);
    const $m = id => document.getElementById(id), link = () => { const r = $m('ngR').value; $m('ngW').href = SITE + (LINK[r] || ''); };
    $m('ngR').onchange = link;
    $m('ngS').onclick = () => { $m('ngN').value = nome($m('ngR').value || um(RC)); };
    $m('ngW').onclick = e => { if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) { e.preventDefault(); window.open($m('ngW').href, '_system'); } };
    $m('ngOk').onclick = () => {
      const q = Math.max(1, Math.min(12, parseInt($m('ngQ').value) || 1)), base = $m('ngN').value.trim(), cr = [];
      for (let i = 0; i < q; i++) { const x = gera({ raca: $m('ngR').value, cls: $m('ngC').value, nv: parseInt($m('ngL').value) || 0, nome: base ? (q > 1 ? base + ' ' + (i + 1) : base) : '' }); B.fichas[x.id] = x; cr.push(x); }
      gravar(); if (window.Conta) Conta.touch(); fecharModal(); if (fim) fim(cr);
      tt(q > 1 ? q + ' NPCs criados.' : 'NPC criado: ' + nomeDe(cr[0]) + ' (' + cr[0].f.raca + ', ' + classesDe(cr[0]) + ').');
    };
  }
  window.NpcGen = { abrir, gera, nome };
})();
