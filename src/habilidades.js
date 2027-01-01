/* Ícones das habilidades e dos efeitos criados (0.42.0), no traço de luz das magias. Imagens e listas: ferramentas/emblemas (habilidades-ico.js é gerado).
   HabIco.um(nome)      ícone de uma habilidade de classe, '' se não há
   HabIco.efeito(p)     ícone de um efeito criado: p.ic = '' (escolhido sozinho pelo visual, aura ou modificador) | 'e:<símbolo>' (pintado no elemento) | 'm:<magia>' | 'h:<habilidade>'
   Mesma conta em src/simbolo.js da extensão: mudou aqui, mudar lá. */
window.HabIco = (function () {
  const tem = { has: k => Object.hasOwn(ICOH, k) };
  const OUTRO = { agarrar: 'agarrar-aprimorado', derrubar: 'derrubar-aprimorado', desarmar: 'desarmar-aprimorado', empurrar: 'empurrar-aprimorado', fintar: 'fintar-aprimorado', ultrapassar: 'ultrapassar-aprimorado', 'invocacao-gratis': 'ligacao-primordial', 'dados-de-dobra': 'dobrador-de-essencia', dobras: 'dobrador-de-essencia', 'habilidades-de-foco': 'foco-de-caca', 'circulo-i-plantae': 'segredos-da-natureza', posturas: 'kamae-no-waza', armadilhas: 'armadilheiro', 'proficiencia-com-armaduras-leve': 'proficiencia-com-armaduras-leves' };
  const EL = { Ar: 'ar', 'Água': 'agua', Terra: 'terra', Fogo: 'fogo', Eletricidade: 'eletricidade', Trevas: 'trevas', Luz: 'luz', 'Criação': 'criacao' };
  const AURA_EL = { fogo: 'fogo', agua: 'agua', terra: 'terra', ar: 'ar', raio: 'eletricidade', trevas: 'trevas', luz: 'luz', gelo: 'agua' };
  const id = n => { const k = icoId(n); return tem.has(k) ? k : OUTRO[k] || ''; };
  const img = (src, c = '') => `<span class="mgico habico${c}" aria-hidden="true"><img src="${src}.webp" alt="" loading="lazy" decoding="async" onerror="this.parentNode.remove()"></span>`;
  /* condições (0.44.0): os mesmos 14 desenhos do mapa, em condicoes/<id>.webp; vale o começo do nome ('Exaustão 2') */
  const COND = 'agarrado amedrontado caido cego confuso contido envenenado exaustao incapacitado inconsciente morrendo sangramento surdo surpreso'.split(' ');
  const cond = (n, c) => { const k = icoId(n).split('-')[0]; return COND.includes(k) ? img('condicoes/' + k, c) : ''; };
  /* o que está valendo na ficha: condição, magia, habilidade ou um efeito criado pelo jogador com esse nome */
  function vale(n) {
    const k = icoId(n), h = id(n), e = ((S && S.efc) || []).find(x => x && icoId(x.n) === k);
    return cond(n) || (ICOMS.has(k) ? img('magias/' + k) : '') || (h ? img('habilidades/' + h) : '') || img(e ? caminho(e, mana()) : 'efeitos/estrela-' + (EL[mana()] || 'neutro'));
  }
  /* o símbolo que combina com o efeito, quando o jogador não escolheu nenhum */
  function tipo(p) {
    if (ICOE[p.k]) return p.k;
    if (p.u !== 'inst' && p.aura) return 'aura';
    const an = String(p.anim || '').replace('efx:', ''); if (p.u !== 'inst' && ICOE[an]) return an;
    const m = (p.mods || [])[0], q = m ? '' : ((p.faz || [])[0] || {}).t; if (!m) return /^(cura|pvt|pmr)$/.test(q) ? 'cura' : q === 'fere' ? 'impacto' : 'estrela';
    return m.v < 0 ? 'fraco' : /^mov/.test(m.k) ? 'pes' : /^(ca|rd)$/.test(m.k) ? 'escudo' : /^pv/.test(m.k) ? 'cura' : /^(arma|dano|igneo|bc)$/.test(m.k) ? 'arma' : 'forca';
  }
  function caminho(p, mana) {
    const ic = String(p.ic || ''), q = ic.slice(0, 2), k = ic.slice(2);
    if (q === 'm:' && ICOMS.has(k)) return 'magias/' + k;
    if (q === 'h:' && tem.has(k)) return 'habilidades/' + k;
    const t = q === 'e:' && ICOE[k] ? k : tipo(p), e = EL[p.el] || (!p.k && p.aura && AURA_EL[p.aura.e]) || EL[mana] || 'neutro';
    return `efeitos/${t}-${e}`;
  }
  const mana = () => (S && S.f && S.f.mana) || '';
  return { id, tipo, caminho, cond, vale, um: (n, c) => { const k = id(n); return k ? img('habilidades/' + k, c) : ''; }, efeito: (p, c) => img(caminho(p, mana()), c),
    /* os ícones para escolher, por grupo: [valor, caminho, nome] */
    grupos(p) {
      const nome = k => k.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
      return [['Efeitos', Object.entries(ICOE).map(([k, n]) => ['e:' + k, caminho({ ...p, ic: 'e:' + k }, mana()), n])],
        ['Magias', ICOM.map(k => ['m:' + k, 'magias/' + k, (magTodas().find(s => icoId(s.n) === k) || {}).n || nome(k)])],
        ['Habilidades', Object.entries(ICOH).map(([k, n]) => ['h:' + k, 'habilidades/' + k, n])]];
    } };
})();
