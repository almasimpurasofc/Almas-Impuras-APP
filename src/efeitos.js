/* Efeitos e modificadores (0.20.0): cartão da ficha logo depois de Habilidades e recursos.
   O jogador cria aqui, com calma, os efeitos que usa na mesa do Owlbear: o visual ao usar (um disparo, um impacto…),
   a animação ou a aura enquanto dura, os modificadores (CA, atributos, testes, PV…), a duração e o custo.
   S.efc = [{id, n, d, k visual ao usar, el elemento, anim, mods:[{k,v}], u ('inst'|'r'|'min'|'h'|'descanso'|'sem'), dur,
   aura:{e,f,n casas}|null, pm, gasta (nome de barra/contador), gq (quanto gasta, padrão 1),
   alvo ('eu'|'criatura'|'area'), qt criaturas, al alcance em metros (0 = livre), ar:{f,t,l}|null área, quem ('todos'|'aliados'|'inimigos'),
   faz:[{t,q}] o que ele concede só como anotação, nunca rolado (0.46.0): t = FAZ ou um campo de CAMPOS, q = "2d6+3" ou texto; rol/rt = o primeiro dano ou cura, para versões antigas, sv (''|'fo'|'re'|'vo'), cd (0 = CD da ficha)}] (alvo e o resto: 0.21.0). A extensão do Owlbear lê pelo vínculo (paraToken → f.app.efc,
   `src/criados.js` de lá, mesmo formato e mesmos nomes de campos: não mudar sem mudar lá) e mostra em Efeitos e Magias › Da ficha. */
(function () {
  const soLe = () => VER && !VER.ed;
  const num = t => { const n = parseFloat(String(t ?? '').replace('−', '-').replace(',', '.')); return isNaN(n) ? 0 : n; };
  const TIPOS = { impacto: 'Impacto', cura: 'Cura', escudo: 'Escudo / barreira', forca: 'Fortalecimento', fraco: 'Enfraquecimento', tele: 'Teletransporte / portal', invoca: 'Invocação', transf: 'Transformação', arma: 'Arma encantada',
    projetil: 'Projétil', raio: 'Raio / feixe', relampago: 'Relâmpago', explosao: 'Explosão', chamas: 'Chamas', cristal: 'Cristais', nevoa: 'Névoa', chuva: 'Chuva', coluna: 'Coluna de luz',
    espinhos: 'Espinhos', correntes: 'Correntes', garras: 'Garras', laminas: 'Lâminas', orbes: 'Orbes', mente: 'Mente / ilusão', petalas: 'Folhas e pétalas' };
  const ANIM = { escudo: 'Barreira', forca: 'Fortalecimento', fraco: 'Enfraquecimento', invoca: 'Runas', transf: 'Transformação', cura: 'Cura', 'efx:impacto': 'Faíscas contínuas', 'efx:arma': 'Arco de energia', 'efx:tele': 'Redemoinho',
    'efx:raio': 'Feixes em volta', 'efx:relampago': 'Descargas elétricas', 'efx:chamas': 'Labaredas', 'efx:cristal': 'Cristais', 'efx:nevoa': 'Névoa', 'efx:chuva': 'Chuva', 'efx:coluna': 'Coluna de luz',
    'efx:espinhos': 'Espinhos', 'efx:correntes': 'Correntes', 'efx:laminas': 'Lâminas girando', 'efx:orbes': 'Orbes em órbita', 'efx:mente': 'Ondas hipnóticas', 'efx:petalas': 'Pétalas no vento' };
  const ALVO = { eu: 'Em mim', criatura: 'Criaturas', area: 'Uma área' };
  const FORMA = { circulo: 'Círculo (raio)', quadrado: 'Quadrado (lado)', cone: 'Cone', reta: 'Linha', emanacao: 'Em volta de mim' };
  const QUEM = { todos: 'Todos', aliados: 'Só aliados', inimigos: 'Só inimigos' };
  const SALVA = { fo: 'Fortitude', re: 'Reflexo', vo: 'Vontade' };
  const mt = v => String(v).replace('.', ',') + ' m';
  const LONGE = ['circulo', 'quadrado'];   // áreas postas a distância
  const ELS = ['Ar', 'Água', 'Terra', 'Fogo', 'Eletricidade', 'Trevas', 'Luz', 'Criação'];
  const AURAS = { fogo: ['Fogo', '#ff8a2a'], agua: ['Água', '#53b8ff'], terra: ['Terra', '#c08a48'], ar: ['Ar', '#b8f4ec'], raio: ['Raio', '#8f80ff'], trevas: ['Trevas', '#7a2fd0'], luz: ['Luz', '#ffd76a'], gelo: ['Gelo', '#bfe6ff'],
    cura: ['Cura', '#5fe08a'], veneno: ['Veneno', '#a6e02a'], escudo: ['Escudo arcano', '#5fa0ff'], furia: ['Fúria', '#e0263a'], silencio: ['Silêncio', '#9a9aa8'] };
  const CAMPOS = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma', ca: 'CA', pvm: 'PV máximos', pmm: 'PM máximos', pvt: 'PV temporários',
    fo: 'Fortitude', re: 'Reflexo', vo: 'Vontade', ini: 'Iniciativa', bc: 'Ataque corpo a corpo', bd: 'Ataque à distância', bg: 'Ataque mágico', cd: 'CD de magia',
    ataque: 'Ataques', dano: 'Dano com armas', mov: 'Movimento (m)', rd: 'RD físico', arma: 'Ataque com arma tocada', igneo: 'Dano ígneo da arma', movPct: 'Movimento (%)' };
  /* o que o efeito faz (0.46.0, pedido do dono): uma lista só para dano, cura, PV temporários, PM e modificadores.
     Número inteiro num campo da ficha, com duração, vale sozinho (mods); dados, ou efeito instantâneo, ficam só anotados (faz) */
  const FAZ = { fere: 'Dano', cura: 'Cura', pmr: 'Recupera PM', txt: 'Outro' };   // 'dano' já é o campo "Dano com armas"
  const fazDe = p => Array.isArray(p.faz) ? p.faz : p.rol ? [{ t: p.rt === 'cura' ? 'cura' : 'fere', q: p.rol }] : [];
  const fazTxt = ({ t, q }) => t === 'txt' ? q : t === 'pmr' ? 'recupera ' + q + ' PM' : FAZ[t] ? q + ' de ' + FAZ[t].toLowerCase() : t === 'pvt' ? q.replace(/^\+/, '') + ' PV temporários' : (/^[+-]/.test(q) ? '' : '+') + q + ' ' + CAMPOS[t];
  const amigo = p => { const l = fazDe(p).map(x => x.t); return !l.includes('fere') && l.some(t => /^(cura|pmr|pvt)$/.test(t)); };
  const ROL = /^[+-]?(\d{0,2}d[1-9]\d{0,2}|\d{1,3})([+-](\d{0,2}d[1-9]\d{0,2}|\d{1,3})){0,5}$/;
  const UN = { inst: 'Instantâneo', r: 'Rodadas', min: 'Minutos', h: 'Horas', descanso: 'Até o fim do descanso', sem: 'Até encerrar' };
  const COR = { Ar: '#7ad0d0', 'Água': '#4aa0e0', Terra: '#a8823c', Fogo: '#e0601a', Eletricidade: '#8a6aff', Trevas: '#8a4aff', Luz: '#f0d070', 'Criação': '#d86ae0' };
  const corDe = p => COR[p.el] || COR[S && S.f && S.f.mana] || '#d8b25a';
  const ef = (n, o) => ({ n, d: '', k: '', el: '', anim: 'off', mods: [], u: 'inst', dur: 1, aura: null, pm: 0, gasta: '', gq: 1, alvo: 'eu', qt: 1, al: 9, ar: null, quem: 'todos', rol: '', rt: 'dano', sv: '', cd: 0, ic: '', ...o });
  /* modelos prontos: tocar copia para a ficha, já editável */
  const MODELOS = [
    ['Disparos', [
      ef('Disparo de Fogo', { k: 'projetil', el: 'Fogo', alvo: 'criatura', al: 18, rol: '2d6', d: 'Uma esfera de chamas voa até o alvo.' }),
      ef('Lança de Água', { k: 'raio', el: 'Água', alvo: 'criatura', al: 9, rol: '1d8' }),
      ef('Rajada de Vento', { k: 'impacto', el: 'Ar', alvo: 'criatura', al: 9, sv: 'fo' }),
      ef('Estilhaços de Pedra', { k: 'projetil', el: 'Terra', alvo: 'criatura', qt: 3, al: 9, rol: '1d6' }),
      ef('Faísca', { k: 'relampago', el: 'Eletricidade', alvo: 'criatura', al: 18, rol: '1d10' }),
      ef('Toque Sombrio', { k: 'garras', el: 'Trevas', alvo: 'criatura', al: 1.5, rol: '1d6' }),
      ef('Raio de Luz', { k: 'raio', el: 'Luz', alvo: 'criatura', al: 18, rol: '1d8' })]],
    ['Em área', [
      ef('Bola de Fogo', { k: 'projetil', el: 'Fogo', alvo: 'area', al: 18, ar: { f: 'circulo', t: 4.5 }, rol: '4d6', sv: 're' }),
      ef('Sopro Gélido', { k: 'cristal', el: 'Água', alvo: 'area', ar: { f: 'cone', t: 4.5 }, rol: '2d6', sv: 'fo' }),
      ef('Linha de Trovão', { k: 'relampago', el: 'Eletricidade', alvo: 'area', ar: { f: 'reta', t: 9, l: 1.5 }, rol: '3d6', sv: 're' }),
      ef('Campo de Espinhos', { k: 'espinhos', el: 'Terra', alvo: 'area', al: 9, ar: { f: 'quadrado', t: 4.5 }, u: 'min', dur: 1, anim: 'efx:espinhos', mods: [{ k: 'mov', v: -3 }] }),
      ef('Nuvem Tóxica', { k: 'nevoa', el: 'Criação', alvo: 'area', al: 9, ar: { f: 'circulo', t: 3 }, u: 'r', dur: 3, anim: 'efx:nevoa', sv: 'fo', mods: [{ k: 'ataque', v: -1 }] }),
      ef('Chuva Curativa', { k: 'chuva', el: 'Água', alvo: 'area', ar: { f: 'emanacao', t: 4.5 }, quem: 'aliados', rol: '2d8', rt: 'cura' }),
      ef('Grito de Coragem', { k: 'forca', el: 'Luz', alvo: 'area', ar: { f: 'emanacao', t: 9 }, quem: 'aliados', u: 'r', dur: 3, anim: 'forca', mods: [{ k: 'ataque', v: 1 }] })]],
    ['Auras', [
      ef('Aura de Fogo', { k: 'forca', el: 'Fogo', u: 'min', dur: 1, aura: { e: 'fogo', f: 'circulo', n: 1 } }),
      ef('Aura Gélida', { k: 'escudo', el: 'Água', u: 'min', dur: 1, aura: { e: 'gelo', f: 'circulo', n: 1 } }),
      ef('Aura de Luz', { k: 'cura', el: 'Luz', u: 'min', dur: 1, aura: { e: 'luz', f: 'circulo', n: 2 } }),
      ef('Aura Sombria', { k: 'fraco', el: 'Trevas', u: 'min', dur: 1, aura: { e: 'trevas', f: 'circulo', n: 2 } }),
      ef('Campo Elétrico', { k: 'impacto', el: 'Eletricidade', u: 'r', dur: 3, aura: { e: 'raio', f: 'quadrado', n: 1 } })]],
    ['Fortalecimentos', [
      ef('Escudo Arcano', { k: 'escudo', u: 'min', dur: 1, anim: 'escudo', mods: [{ k: 'ca', v: 2 }], aura: { e: 'escudo', f: 'circulo', n: 0.5 } }),
      ef('Pele de Pedra', { k: 'escudo', el: 'Terra', u: 'min', dur: 10, anim: 'escudo', mods: [{ k: 'ca', v: 1 }, { k: 'rd', v: 2 }] }),
      ef('Bênção', { k: 'forca', el: 'Luz', u: 'min', dur: 1, anim: 'forca', mods: [{ k: 'ataque', v: 1 }, { k: 'fo', v: 1 }, { k: 're', v: 1 }, { k: 'vo', v: 1 }] }),
      ef('Arma Elemental', { k: 'arma', u: 'min', dur: 1, anim: 'efx:arma', mods: [{ k: 'arma', v: 1 }, { k: 'igneo', v: 2 }] }),
      ef('Pés Ligeiros', { k: 'forca', el: 'Ar', u: 'min', dur: 1, anim: 'forca', mods: [{ k: 'mov', v: 3 }] }),
      ef('Vigor', { k: 'cura', u: 'h', dur: 1, anim: 'cura', mods: [{ k: 'pvt', v: 5 }] }),
      ef('Vigor Emprestado', { k: 'escudo', el: 'Terra', alvo: 'criatura', al: 9, u: 'min', dur: 10, aura: { e: 'escudo', f: 'circulo', n: 0.5 }, faz: [{ t: 'pvt', q: '1d8' }] }),
      ef('Fonte de Mana', { k: 'orbes', faz: [{ t: 'pmr', q: '1d4' }] })]],
    ['Enfraquecimentos', [
      ef('Prender com Correntes', { k: 'correntes', el: 'Trevas', alvo: 'criatura', al: 9, sv: 're', u: 'r', dur: 2, anim: 'efx:correntes', mods: [{ k: 'mov', v: -9 }] }),
      ef('Congelar', { k: 'cristal', el: 'Água', alvo: 'criatura', al: 9, sv: 'fo', u: 'r', dur: 1, anim: 'efx:cristal', mods: [{ k: 'des', v: -4 }] }),
      ef('Confundir', { k: 'mente', el: 'Trevas', alvo: 'criatura', al: 9, sv: 'vo', u: 'r', dur: 2, anim: 'efx:mente', mods: [{ k: 'vo', v: -2 }] }),
      ef('Maldição', { alvo: 'criatura', al: 9, sv: 'vo', k: 'fraco', el: 'Trevas', u: 'r', dur: 3, anim: 'fraco', mods: [{ k: 'ataque', v: -2 }, { k: 'ca', v: -1 }] }),
      ef('Lentidão', { alvo: 'criatura', al: 9, k: 'fraco', el: 'Água', u: 'r', dur: 3, anim: 'fraco', mods: [{ k: 'mov', v: -3 }, { k: 're', v: -2 }] }),
      ef('Guarda Baixa', { alvo: 'criatura', al: 1.5, k: 'fraco', u: 'r', dur: 1, anim: 'fraco', mods: [{ k: 'ca', v: -2 }] })]],
    ['Outros', [
      ef('Cura Rápida', { k: 'cura', el: 'Luz', alvo: 'criatura', al: 1.5, rol: '1d8', rt: 'cura' }),
      ef('Julgamento', { k: 'coluna', el: 'Luz', alvo: 'criatura', al: 18, rol: '3d6', sv: 'vo' }),
      ef('Dança de Lâminas', { k: 'laminas', el: 'Ar', u: 'r', dur: 3, anim: 'efx:laminas', mods: [{ k: 'dano', v: 2 }] }),
      ef('Passo Etéreo', { k: 'tele', el: 'Ar' }),
      ef('Chamado', { k: 'invoca' }),
      ef('Forma Selvagem', { k: 'transf', u: 'min', dur: 10, anim: 'transf' })]]
  ];
  const lista = () => (Array.isArray(S.efc) ? S.efc : (S.efc = []));
  const novoId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const sg = v => (v > 0 ? '+' : '') + v;
  const tempo = p => p.u === 'inst' ? 'instantâneo' : p.u === 'descanso' ? 'até o descanso' : p.u === 'sem' ? 'até encerrar' : p.dur + ' ' + { r: 'rod.', min: 'min', h: 'h' }[p.u];
  function resumo(p) {
    const r = [];
    if (p.alvo === 'criatura') r.push((p.qt > 1 ? 'até ' + p.qt + ' criaturas' : '1 criatura') + (p.al ? ' a ' + mt(p.al) : ''));
    if (p.alvo === 'area' && p.ar) r.push(FORMA[p.ar.f].replace(/ \(.*/, '').toLowerCase() + ' ' + mt(p.ar.t) + (LONGE.includes(p.ar.f) && p.al ? ' a ' + mt(p.al) : '') + (p.quem && p.quem !== 'todos' ? ', ' + QUEM[p.quem].toLowerCase() : ''));
    r.push(...fazDe(p).map(fazTxt));
    if (p.sv) r.push(SALVA[p.sv] + (p.cd ? ' CD ' + p.cd : ''));
    if (p.mods && p.mods.length) r.push(p.mods.map(m => sg(m.v) + ' ' + CAMPOS[m.k]).join(', '));
    if (p.k) r.push(TIPOS[p.k]);
    if (p.aura) r.push('aura de ' + AURAS[p.aura.e][0] + ' ' + String(p.aura.n * 1.5).replace('.', ',') + ' m');
    else if (p.anim && p.anim !== 'off') r.push(ANIM[p.anim]);
    r.push(tempo(p));
    if (p.pm) r.push(p.pm + ' PM');
    if (p.gasta) r.push('gasta ' + (p.gq || 1) + ' de ' + p.gasta);
    return r.join(' · ');
  }

  /* palco da janela: o token animado do personagem (Token.anima, o mesmo do criador de token), a animação e a aura enquanto
     dura, com os MESMOS shaders e medidas da mesa (EFC_VFX, gerado da extensão por ferramentas/vfx_efeitos.mjs), e o visual
     ao usar por cima. 1 casa = a moldura do token; aura grande afasta a câmera; sem aura, ela chega perto. Sem WebGL, valem os anéis em CSS. */
  const CASA = 90;   // px de uma casa no palco (a moldura do token tem 79% da imagem)
  const palco = () => `<div class="efc-palco"><canvas class="efc-gl" data-gl="baixo"></canvas><i class="au"></i><canvas class="tkc" width="200" height="200"></canvas><canvas class="efc-gl cima" data-gl="cima"></canvas><i class="dura"></i><i class="fx"></i><i class="alvo">Alvo</i><small class="efc-pm"></small></div>`;
  const manaDe = p => p.el || (window.EFC_VFX && EFC_VFX.cores[S.f.mana] ? S.f.mana : '');
  /* o que a mesa desenha enquanto dura (visuais, planejaMod, planejaEfx e planoAura da extensão): [camada, programa, lado, uniformes] */
  function planos(p, c) {
    const V = EFC_VFX, d = c.casa, r = d / 2, out = [], el = manaDe(p), cor = V.cores[el || 'Neutro'], cr = V.coresC[el || 'Neutro'];
    if (p.u === 'inst') return out;
    const em = c.alvo || c.eu, [dx, dy] = c.px(em.x, em.y), cont = p.anim.startsWith('efx:'), k = p.anim === 'off' ? '' : cont ? p.anim.slice(4) : p.anim;
    // setas ⟨⟨⟨ da mesa: bônus sobe (verde), penalidade desce (vermelha); sem modificadores, Fortalecimento e Enfraquecimento dizem o lado
    const v = p.mods.map(m => m.v).filter(Boolean), seta = (s, x) => out.push(['cima', 'seta', .45 * r, { sentido: s }, dx + x * r, dy - .46 * r]);
    if (v.some(x => x > 0) || (!v.length && k === 'forca')) seta(1, -.55);
    if (v.some(x => x < 0) || (!v.length && k === 'fraco')) seta(-1, .55);
    if (c.area) {
      const j = V.janelaArea(c.area), [x, y] = c.px(j.x + j.l / 2, j.y + j.l / 2);
      out.push(['baixo', 'cra-' + (k || 'nevoa'), j.l * d, { k: 0, ...j.uni, ca: cr[0], cb: cr[1], prog: -1, opac: k ? .8 : .45 }, x, y]);
      return out;
    }
    if (p.aura) {
      const [estilo, c1, c2, c3] = V.auras[p.aura.e], R = r + p.aura.n * d, M = R + 0.35 * d;
      out.push(['baixo', 'aura', 2 * M, { forma: p.aura.f === 'quadrado' ? 1 : 0, estilo, borda: R / M, cel: d / M, rin: Math.min(.95, r / M), cor1: c1, cor2: c2, cor3: c3 }, dx, dy]);
    }
    if (!k) return out;
    if (cont && !(k in V.tipos)) out.unshift(['cima', 'cr-' + k, 2 * r * V.raio, { k: 0, ca: cr[0], cb: cr[1], prog: -1, rin: 1 / V.raio, opac: .88 }, dx, dy]);
    else if (!cont && el) out.push(['cima', el, r * 3.12, { tipo: { escudo: 0, forca: 1, fraco: 2, invoca: 3, transf: 4, cura: 5 }[k], fase: 0, densidade: 14 }, dx, dy]);
    else { const R = cont ? V.raio : 1.46; out.push(['cima', 'efx', 2 * r * R, { k: V.tipos[k], ca: cor[0], cb: cor[1], prog: -1, rin: (cont ? V.fora : 1) / R, opac: .88 }, dx, dy]); }
    if (!cont && (k === 'cura' || k === 'escudo')) out.push(['cima', 'interior', 2 * r, { cura: k === 'cura' ? 1 : 0, barreira: k === 'escudo' ? 1 : 0, reflexo: cor[1] }, dx, dy]);
    return out;
  }
  /* onde fica cada coisa na prévia, em casas: o personagem na casa 0,0; alvo e área conforme o que o efeito afeta */
  function cena(p, W, A = 290) {
    const eu = { x: .5, y: .5, r: .5, id: 'eu' };
    let alvo = null, area = null, b = [0, 0, 1, 1];
    if (p.alvo === 'criatura') { alvo = { x: 3.5, y: .5, r: .5, id: 'alvo' }; b = [-.3, -.6, 4.95, 1.6]; }
    if (p.alvo === 'area' && p.ar) {
      const f = p.ar.f, R = Math.max(1, Math.round(p.ar.t / 1.5));
      alvo = { x: 1.5, y: .5, r: .5, id: 'alvo' };
      if (f === 'emanacao') { area = { f, R, blk: { x: 0, y: 0, n: 1 } }; b = [-R, -R, R + 1, R + 1]; }
      else if (f === 'circulo') { const x = R + 2; area = { f, R, o: [x, 1] }; alvo.x = x + .5; b = [0, 1 - R, x + R, 1 + R]; }
      else if (f === 'quadrado') { const y = -Math.floor((R - 1) / 2); area = { f, R, box: [2, y, R, R] }; alvo.x = 2 + Math.floor(R / 2) + .5; b = [0, Math.min(0, y), 2 + R, y + R]; }
      else { area = { f, R, o: [1, .5], ang: 0, W: f === 'reta' ? Math.max(1, Math.round((p.ar.l || 1.5) / 1.5)) : 1, lado: 1 }; alvo.x = Math.min(R, 2) + .5;
        const h = f === 'cone' ? R * .75 : area.W / 2; b = [0, .5 - Math.max(.5, h), 1 + R, .5 + Math.max(.5, h)]; }
    }
    const a = p.u !== 'inst' && p.aura && p.alvo !== 'area' ? p.aura.n : 0;
    if (a) b = alvo ? [Math.min(b[0], alvo.x - .5 - a), alvo.y - .5 - a, alvo.x + .5 + a, alvo.y + .5 + a] : [-a, -a, 1 + a, 1 + a];
    const casa = Math.max(12, Math.min(alvo || a ? CASA : 144, (A - 22) / (b[3] - b[1] + (area ? .3 : 0)), (W - 16) / (b[2] - b[0] + .3)));
    const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
    return { eu, alvo, area, casa, px: (x, y) => [(x - mx) * casa, (y - my) * casa] };
  }
  function camada(cv) {
    const gl = window.EFC_VFX && cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const progs = {}, V = EFC_VFX;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const prog = n => {
      if (progs[n]) return progs[n];
      const [q, id] = n.split('-'), C = V.cr;
      const corpo = V.sk[n] || (q === 'crv' ? C.pre + '\n' + C.viagem : C.corpos[id] && /^cra?$/.test(q) ? C.pre + '\n' + (q === 'cra' ? C.casas + '\n' : '') + C.molde[C.tipo[id][q === 'cra' ? 1 : 0]].replace('@C', () => C.corpos[id]) : '') || V.molde.replace('@G', () => V.mat[n][0]).replace('@M', () => V.mat[n][1]), pg = gl.createProgram();
      const sh = (t, f) => { const x = gl.createShader(t); gl.shaderSource(x, f); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(n + ': ' + gl.getShaderInfoLog(x)); gl.attachShader(pg, x); };
      sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
      sh(gl.FRAGMENT_SHADER, 'precision highp float;\nuniform vec2 origem;\nfloat ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n' + corpo
        + '\nvoid main(){vec2 c=gl_FragCoord.xy-origem;gl_FragColor=pinta(vec2(c.x,size.y-c.y));}');
      gl.bindAttribLocation(pg, 0, 'p'); gl.linkProgram(pg);
      return progs[n] = { pg, u: {} };
    };
    return {
      pinta(lista, t, lado) {
        const q = lado ? 1 : Math.min(2, window.devicePixelRatio || 1), W = lado || Math.round(cv.clientWidth * q), H = lado || Math.round(cv.clientHeight * q);
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        for (const [, n, l, uni, dx = 0, dy = 0] of lista) {
          const w = Math.max(1, Math.round(l * q)), x = Math.round((W - w) / 2 + dx * q), y = Math.round((H - w) / 2 - dy * q), P = prog(n);
          gl.useProgram(P.pg); gl.viewport(x, y, w, w);
          for (const [k, v] of Object.entries({ ...uni, time: t, size: [w, w], origem: [x, y] })) {
            const l = k in P.u ? P.u[k] : (P.u[k] = gl.getUniformLocation(P.pg, k));
            if (l) Array.isArray(v) ? gl['uniform' + v.length + 'fv'](l, v) : gl.uniform1f(l, v);
          }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      },
      solta() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
  }
  /* liga o palco: anima enquanto a janela está aberta (mais devagar no modo leve) */
  function animaPalco(el) {
    const cams = {};
    try { for (const cv of el.querySelectorAll(".efc-gl")) if (!(cams[cv.dataset.gl] = camada(cv))) throw Error('sem WebGL'); }
    catch (e) { el.dataset.css = '1'; return; }
    const passo = document.documentElement.classList.contains('leve') ? 50 : 0, solta = () => Object.values(cams).forEach(c => c.solta());
    let ultimo = -1e9, vazio = false;
    const laco = t => {
      if (!el.isConnected) return solta();
      requestAnimationFrame(laco);
      const l = [...(el._planos || []), ...ao(el, performance.now())];
      if (t - ultimo < passo || (vazio && !l.length)) return;
      ultimo = t; vazio = !l.length;
      try { for (const k in cams) cams[k].pinta(l.filter(x => x[0] === k), t / 1000); }
      catch (e) { console.warn('[Efeitos] prévia', e); el.dataset.css = '1'; el._planos = []; el._inst = null; }
    };
    requestAnimationFrame(laco);
  }
  /* o visual ao usar neste instante: o roteiro da mesa (fio, projétil, feixe, estouro no alvo ou na área) */
  function ao(el, agora) {
    const s = el._inst; if (!s) return [];
    let t = agora - s.t0;
    for (const [ms, l] of s.fases) {
      if (t < ms) return l.map(x => [x.sk.startsWith('cra-') ? 'baixo' : 'cima', x.sk, x.l * s.c.casa, { ...x.uni, ca: s.cor[0], cb: s.cor[1], prog: Math.max(0, t / ms), opac: 1 }, ...s.c.px(x.x + x.l / 2, x.y + x.l / 2)]);
      t -= ms;
    }
    el._inst = null; return [];
  }
  function atualizaPalco(el, p) {
    const dura = p.u !== 'inst', a = dura && p.alvo !== 'area' && p.aura, c = cena(p, el.clientWidth || 340, el.clientHeight || 290), d = c.casa, pos = (q, o) => { const [x, y] = c.px(o.x, o.y); q.style.transform = `translate(${x}px,${y}px)`; return [x, y]; };
    el.style.setProperty('--c', corDe(p)); el.style.setProperty('--z', d / CASA);
    el.dataset.k = p.k || ''; el.dataset.an = dura && p.anim !== 'off' ? '1' : ''; el.dataset.alvo = p.alvo || 'eu';
    const [x, y] = pos(el.querySelector('.tkc'), c.eu); el.style.setProperty('--gx', x + 'px'); el.style.setProperty('--gy', y + 'px');
    if (c.alvo) { const q = el.querySelector('.alvo'); pos(q, c.alvo); q.dataset.amigo = p.quem === 'aliados' && p.alvo === 'area' || amigo(p) ? '1' : ''; }
    if (a) { el.dataset.au = a.f; el.style.setProperty('--a', AURAS[a.e][1]); el.style.setProperty('--ad', d * (1 + 2 * a.n) + 'px'); } else delete el.dataset.au;
    el._p = p; el._cena = c;
    el._planos = el.dataset.css || !window.EFC_VFX ? [] : planos(p, c);
    if (el._inst) tocaPalco(el);   // mudou o alvo ou o tamanho no meio do visual: recomeça no lugar certo
    el.querySelector('.efc-pm').textContent = a ? mt(a.n * 1.5) : p.alvo === 'area' && p.ar ? mt(p.ar.t) : '';
  }
  function tocaPalco(el) {
    const p = el._p, c = el._cena, V = window.EFC_VFX;
    if (el.dataset.css || !V) { const fx = el.querySelector('.fx'); fx.classList.remove('toca'); void fx.offsetWidth; fx.classList.add('toca'); return; }
    el._inst = p && p.k ? { t0: performance.now(), c, cor: V.coresC[manaDe(p) || 'Neutro'], fases: V.roteiro(p.k, c.eu, c.alvo && !c.area ? [c.alvo] : [], c.area, V.janelaArea) } : null;
  }
  function desenha() {
    const box = $('#efcx'); if (!box || !S) return;
    const l = lista(), le = soLe();
    box.innerHTML = (l.length ? `<div class="efc-l">${l.map((p, i) => `<div class="efc-i" style="--c:${corDe(p)}">${HabIco.efeito(p)}<span><b>${esc(p.n)}</b><small>${esc(resumo(p))}</small>${p.d ? `<small class="efc-d">${esc(p.d)}</small>` : ''}</span>
      ${le ? '' : `<span class="efc-ac"><button class="btn o" data-efc="ed" data-ei="${i}" aria-label="Editar ${esc(p.n)}">✎</button><button class="btn o" data-efc="dup" data-ei="${i}" aria-label="Duplicar">⧉</button><button class="btn o" data-efc="tira" data-ei="${i}" aria-label="Apagar">✕</button></span>`}</div>`).join('')}</div>`
      : '<p class="nt">Nenhum efeito criado ainda.</p>')
      + (le ? '' : '<div class="g g2"><button class="btn main" data-efc="novo">＋ Criar efeito</button><button class="btn o" data-efc="modelos">Modelos prontos</button></div>')
      + '<p class="nt">No mapa (token vinculado a esta ficha): menu do token › Efeito. Usar toca o visual para a mesa, gasta o custo e aplica os modificadores pelo tempo escolhido. Se ele afeta criaturas ou uma área, o mapa abre a mira para escolher.</p>';
  }

  /* escolha por desenhos no lugar da lista do sistema, que cobria a prévia (0.45.0): tocar troca na hora e o token mostra. O <select> continua por trás */
  const azulejos = (id, a) => {
    const el = a.el || (S.f && S.f.mana) || '', ico = p => HabIco.efeito({ mods: [], u: 'min', anim: 'off', ...p, el });
    const L = id === 'efk' ? [['', 'Nenhum'], ...Object.entries(TIPOS).map(([k, n]) => [k, n, ico({ k })])]
      : id === 'efa' ? [['off', 'Sem animação'], ...Object.entries(ANIM).map(([k, n]) => [k, n, ico({ k: '', anim: k })])]
      : id === 'efau' ? [['', 'Sem aura'], ...Object.entries(AURAS).map(([k, x]) => [k, x[0], `<i class="efz-c au" style="--c:${x[1]}"></i>`])]
      : [['', a.mag ? 'Da magia' : 'Da ficha', `<i class="efz-c" style="--c:${COR[el] || '#d8b25a'}"></i>`], ...ELS.map(e => [e, e, `<i class="efz-c" style="--c:${COR[e]}">${gi(e)}</i>`])];
    const v = $('#' + id).value;
    return L.map(([k, n, h]) => `<button type="button" class="${k === v ? 'on' : ''}" data-efz="${id}" data-efv="${k}" aria-pressed="${k === v}">${h || '<i class="efz-c nada"></i>'}<small>${esc(n).replace(/(Enfraque|Fortale|Transfor|Tele|Eletrici)(cimento|mação|transporte|dade)/, '$1\u00AD$2')}</small></button>`).join('');
  };
  /* a mesma janela serve ao efeito da ficha (i = posição ou null) e ao efeito de uma magia criada: mag = {s magia, ok(fx), tira} */
  function editor(i, mag) {
    const fxm = mag && { ...ef(''), ...(mag.s.fx || daMagia(mag.s)) }, elMag = mag ? elDe(mag.s) : '';
    const p0 = mag ? JSON.parse(JSON.stringify(fxm)) : i == null ? ef('') : JSON.parse(JSON.stringify(lista()[i]));
    for (const [k, v] of Object.entries(ef(''))) if (p0[k] === undefined) p0[k] = v;   // efeitos salvos antes da 0.21.0
    const op = (v, t, a) => `<option value="${esc(v)}"${String(v) === String(a) ? ' selected' : ''}>${esc(t)}</option>`;
    const linha = (t, q) => `<div class="efc-mod${t === 'txt' ? ' txt' : ''}"><input data-em="v" inputmode="text" maxlength="60" autocomplete="off" value="${esc(q)}" placeholder="${t === 'txt' ? 'Ex.: fica Caído' : CAMPOS[t] && t !== 'pvt' ? '+2' : '2d6+3'}" aria-label="Quanto"><select data-em="k" aria-label="O quê"><optgroup label="Dano, cura e pontos">${op('fere', FAZ.fere, t)}${op('cura', FAZ.cura, t)}${op('pvt', CAMPOS.pvt, t)}${op('pmr', FAZ.pmr, t)}${op('txt', FAZ.txt, t)}</optgroup><optgroup label="Modificadores">${Object.entries(CAMPOS).filter(([k]) => k !== 'pvt').map(([k, n]) => op(k, n, t)).join('')}</optgroup></select><button class="btn o" data-em="tira" aria-label="Tirar">✕</button></div>`;
    const linhas0 = [...(p0.mods || []).map(m => [m.k, sg(m.v)]), ...fazDe(p0).map(x => [x.t, x.q])];
    const contadores = ((S.ss && S.ss.cont) || []).map(c => c && c.n).filter(Boolean);
    modal(`<h2 class="titulo">${mag ? 'Efeito de ' + esc(mag.s.n || 'sua magia') : i == null ? 'Criar efeito' : 'Editar efeito'}</h2>
      <div class="efc-ed${mag ? ' de-magia' : ''}">
      <div id="efcp">${palco()}</div><div class="efc-form">
      <p class="nt c">Toque no token para ver o efeito de novo. É o mesmo desenho do mapa.</p>
      <div class="so-ficha"><label>Nome</label><input id="efn" maxlength="40" value="${esc(p0.n)}" placeholder="Ex.: Escudo de Ossos">
      <label>Descrição (opcional)</label><textarea id="efd" maxlength="400" rows="2" placeholder="O que acontece, para lembrar na mesa">${esc(p0.d)}</textarea></div>
      <details class="efc-ico" id="efic" data-ic="${esc(p0.ic || '')}"><summary><i id="efice"></i><span><b>Ícone</b><small id="efict"></small></span></summary><div id="eficl"></div></details>
      <h3>Afeta</h3>
      <div class="g g2"><div><label>Quem ou onde</label><select id="efq">${Object.entries(ALVO).map(([k, n]) => op(k, n, p0.alvo)).join('')}</select></div>
      <div id="efalo"><label>Alcance em metros (0 = livre)</label><input id="efal" inputmode="decimal" value="${esc(String(p0.al).replace('.', ','))}"></div></div>
      <div id="efcro"><label>Quantas criaturas, no máximo</label><input id="efqt" inputmode="numeric" value="${esc(p0.qt)}"></div>
      <div id="efaro"><div class="g g2"><div><label>Forma</label><select id="effo">${Object.entries(FORMA).map(([k, n]) => op(k, n, p0.ar ? p0.ar.f : 'circulo')).join('')}</select></div>
        <div><label>Tamanho</label><select id="eft">${[1.5, 3, 4.5, 6, 7.5, 9, 12, 15, 18, 24, 30].map(n => op(n, mt(n), p0.ar ? p0.ar.t : 3)).join('')}</select></div></div>
        <div class="g g2"><div><label>Atinge</label><select id="efqm">${Object.entries(QUEM).map(([k, n]) => op(k, n, p0.quem)).join('')}</select></div>
        <div id="efllo"><label>Largura da linha</label><select id="efl">${[1.5, 3, 4.5, 6].map(n => op(n, mt(n), p0.ar && p0.ar.l || 1.5)).join('')}</select></div></div></div>
      <p class="nt" id="efqn">Ao usar na mesa, você escolhe no mapa quem é atingido ou onde fica a área, como numa magia.</p>
      <h3>Ao usar</h3>
      <label>Visual</label><select id="efk" class="efz-n" tabindex="-1" aria-hidden="true">${op('', 'Nenhum', p0.k)}${Object.entries(TIPOS).map(([k, n]) => op(k, n, p0.k)).join('')}</select><div class="efz" data-z="efk"></div>
      <label>Elemento (cor)</label><select id="efe" class="efz-n" tabindex="-1" aria-hidden="true">${op('', mag ? 'O da magia' : 'Mana do personagem', p0.el)}${ELS.map(e => op(e, e, p0.el)).join('')}</select><div class="efz el" data-z="efe"></div>
      <h3>Duração</h3>
      <div class="g g2"><select id="efu">${Object.entries(UN).map(([k, n]) => op(k, n, p0.u)).join('')}</select><input id="efr" inputmode="numeric" value="${esc(p0.dur)}" aria-label="Quanto"></div>
      <h3>Enquanto dura</h3>
        <div id="efauq"><label>Aura em volta</label><select id="efau" class="efz-n" tabindex="-1" aria-hidden="true">${op('', 'Sem aura', p0.aura ? p0.aura.e : '')}${Object.entries(AURAS).map(([k, a]) => op(k, a[0], p0.aura ? p0.aura.e : '')).join('')}</select><div class="efz el" data-z="efau"></div>
        <div class="g g2" id="efauo"><select id="efaf" aria-label="Forma da aura">${op('circulo', 'Círculo', p0.aura ? p0.aura.f : 'circulo')}${op('quadrado', 'Quadrado', p0.aura ? p0.aura.f : '')}</select>
        <select id="efan" aria-label="Alcance da aura">${[0.5, 1, 2, 3, 4, 6, 8].map(n => op(n, String(n * 1.5).replace('.', ',') + ' m a partir do token', p0.aura ? p0.aura.n : 1)).join('')}</select></div></div>
        <p class="nt" id="efaun">Numa área, a própria área fica desenhada no mapa enquanto dura, por isso não tem aura.</p>
        <label>Animação</label><select id="efa" class="efz-n" tabindex="-1" aria-hidden="true">${op('off', 'Sem animação', p0.anim)}${Object.entries(ANIM).map(([k, n]) => op(k, n, p0.anim)).join('')}</select><div class="efz" data-z="efa"></div>
      <h3>O que faz</h3><div id="efms">${linhas0.map(x => linha(...x)).join('')}</div>
      <div class="efc-mais">${[['fere', 'Dano'], ['cura', 'Cura'], ['pvt', 'PV temporários'], ['ca', 'Modificador'], ['pmr', 'Recuperar PM'], ['txt', 'Outro']].map(([k, n]) => `<button type="button" class="btn o" data-emais="${k}">＋ ${n}</button>`).join('')}</div>
      <p class="nt">Pode ficar vazio. Número com sinal num modificador (+2, −1) ou em PV temporários vale sozinho enquanto dura. Dados (2d6+3), dano, cura e PM são só anotação para você ler ao usar: nada é rolado.</p>
      <div class="g g2"><div><label>Salvaguarda do alvo</label><select id="efsv">${op('', 'Nenhuma', p0.sv)}${Object.entries(SALVA).map(([k, n]) => op(k, n, p0.sv)).join('')}</select></div>
      <div><label>CD (0 = CD da ${mag ? 'magia' : 'ficha'})</label><input id="efcd" inputmode="numeric" value="${esc(p0.cd || 0)}"></div></div>
      <h3>Custo</h3>
      <div class="g g2"><div class="so-ficha"><label>PM</label><input id="efpm" inputmode="numeric" value="${esc(p0.pm || 0)}"></div>
      <div><label>Quantidade</label><input id="efgq" inputmode="numeric" value="${esc(p0.gq || 1)}"></div></div>
      <label>Barra ou contador que consome</label>
      <select id="efgs">${op('', 'Nenhum', p0.gasta ? (contadores.includes(p0.gasta) ? p0.gasta : '*') : '')}${contadores.map(n => op(n, n, p0.gasta)).join('')}${op('*', 'Outro (escrever o nome)', contadores.includes(p0.gasta) || !p0.gasta ? '' : '*')}</select>
      <input id="efg" maxlength="40" value="${esc(contadores.includes(p0.gasta) ? '' : p0.gasta)}" placeholder="Nome da barra ou contador no token" style="margin-top:6px">
      <p class="nt">PM e a quantidade da barra ou contador saem do token a cada uso. Sem saldo, o efeito não é usado.</p>
      </div></div>
      <div class="g g2" style="margin-top:12px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="efok">Salvar</button></div>`);
    const m = $('#modal'); m.querySelector('.mbox').classList.add('efc-caixa');
    const comEl = p => mag ? { ...p, el: p.el || elMag } : p, linhas = () => [...m.querySelectorAll('.efc-mod')].map(l => { const t = l.querySelector('[data-em=k]').value, v = l.querySelector('[data-em=v]').value.replace(/−/g, '-').trim(); return { t, q: t === 'txt' ? v.slice(0, 60) : v.replace(/\s+/g, '').toLowerCase() }; });
    const ler = () => {
      const L = linhas(), vale = x => $('#efu').value !== 'inst' && CAMPOS[x.t] && /^[+-]?\d{1,3}$/.test(x.q), faz = L.filter(x => !vale(x) && x.q), rol = faz.find(x => /^(fere|cura)$/.test(x.t));
      const u = $('#efu').value, alvo = $('#efq').value, aura = alvo === 'area' ? '' : $('#efau').value, al = num($('#efal').value);
      return { id: p0.id || novoId(), n: $('#efn').value.trim().slice(0, 40), d: $('#efd').value.trim().slice(0, 400), k: $('#efk').value, el: $('#efe').value,
        anim: u === 'inst' ? 'off' : $('#efa').value, u, dur: Math.max(1, Math.min(99999, Math.trunc(num($('#efr').value)) || 1)),
        mods: L.filter(vale).map(x => ({ k: x.t, v: Math.trunc(num(x.q)) })), faz,
        aura: u !== 'inst' && aura ? { e: aura, f: $('#efaf').value, n: num($('#efan').value) || 1 } : null,
        pm: Math.max(0, Math.trunc(num($('#efpm').value)) || 0), gasta: ($('#efgs').value === '*' ? $('#efg').value.trim() : $('#efgs').value).slice(0, 40),
        gq: Math.max(1, Math.min(999, Math.trunc(num($('#efgq').value)) || 1)), ic: $('#efic').dataset.ic,
        alvo, qt: Math.max(1, Math.min(12, Math.trunc(num($('#efqt').value)) || 1)), al: al <= 0 ? 0 : Math.min(300, Math.max(1.5, Math.round(al / 1.5) * 1.5)),
        ar: alvo === 'area' ? { f: $('#effo').value, t: num($('#eft').value), ...($('#effo').value === 'reta' ? { l: num($('#efl').value) } : {}) } : null, quem: $('#efqm').value,
        rol: rol ? rol.q.slice(0, 24) : '', rt: rol && rol.t === 'cura' ? 'cura' : 'dano', sv: $('#efsv').value, cd: Math.max(0, Math.min(99, Math.trunc(num($('#efcd').value)) || 0)) };
    };
    /* ícone: o automático acompanha o visual e o elemento; a grade só é montada ao abrir */
    const icone = q => {
      const p = comEl(q);
      const d = $('#efic'), sig = HabIco.caminho(p, S.f.mana); $('#efict').textContent = p.ic ? 'Escolhido por você. Toque para trocar.' : 'Automático, pelo visual e pelo elemento. Toque para escolher outro.';
      if (d.dataset.sig === sig && d.dataset.pre === String(d.open)) return;
      d.dataset.sig = sig; d.dataset.pre = d.open; $('#efice').innerHTML = HabIco.efeito(p); if (!d.open) return;
      const g = +(d.dataset.g || 0), G = HabIco.grupos(p), alto = $('#eficl .efc-gr')?.scrollTop || 0;
      $('#eficl').innerHTML = `<div class="efc-gb">${G.map(([n], i) => `<button type="button" class="btn${i === g ? '' : ' o'}" data-icg="${i}">${n}</button>`).join('')}</div>
        <div class="efc-gr"><button type="button" class="${p.ic ? '' : 'on'}" data-icv="" title="Automático">${HabIco.efeito({ ...p, ic: '' })}<small>Automático</small></button>${G[g][1].map(([v, src, n]) => `<button type="button" class="${p.ic === v ? 'on' : ''}" data-icv="${v}" title="${esc(n)}"><span class="mgico"><img src="${src}.webp" alt="" loading="lazy" decoding="async"></span><small>${esc(n)}</small></button>`).join('')}</div>`;
      $('#eficl .efc-gr').scrollTop = alto;
    };
    $('#efic').addEventListener('toggle', () => icone(ler()));
    const pecas = p => { for (const z of m.querySelectorAll('.efz')) { const s = $('#' + z.dataset.z).value + '|' + comEl(p).el; if (z.dataset.s === s) continue; z.dataset.s = s; z.innerHTML = azulejos(z.dataset.z, { el: comEl(p).el, mag }); } };
    const ajusta = () => {
      const u = $('#efu').value;
      $('#efr').disabled = ['inst', 'descanso', 'sem'].includes(u);
      const q = $('#efq').value, fo = $('#effo').value;
      $('#efalo').hidden = q === 'eu' || (q === 'area' && !LONGE.includes(fo)); $('#efcro').hidden = q !== 'criatura'; $('#efaro').hidden = q !== 'area'; $('#efllo').hidden = fo !== 'reta';
      $('#efqn').hidden = q === 'eu'; $('#efauq').hidden = q === 'area'; $('#efaun').hidden = q !== 'area'; $('#efcd').disabled = !$('#efsv').value;
      $('#efauo').hidden = !$('#efau').value;
      for (const l of m.querySelectorAll('.efc-mod')) { const t = l.querySelector('[data-em=k]').value; l.classList.toggle('txt', t === 'txt'); l.querySelector('[data-em=v]').placeholder = t === 'txt' ? 'Ex.: fica Caído' : CAMPOS[t] && t !== 'pvt' ? '+2' : '2d6+3'; }
      $('#efg').hidden = $('#efgs').value !== '*';
      $('#efgq').disabled = !$('#efgs').value;
      const p = comEl(ler()), pal = $('#efcp .efc-palco'), sig = [p.k, p.el, p.alvo, JSON.stringify(p.ar)].join('|');   // mudar só a duração não toca o visual por cima da animação
      icone(ler()); pecas(ler()); atualizaPalco(pal, p);
      if (sig !== pal.dataset.sig) { pal.dataset.sig = sig; tocaPalco(pal); }
    };
    /* aura, animação e modificador precisam de tempo: com Instantâneo, escolher um deles já põe 1 minuto (antes eles ficavam escondidos) */
    const dura = o => { if ($('#efu').value !== 'inst') return; $('#efu').value = 'min'; $('#efr').value = 1; tt(`Duração: 1 minuto, para ${o} valer. Dá para trocar em Duração.`); };
    m.addEventListener('change', e => {
      if (e.target.id === 'efu' && e.target.value === 'inst' && ($('#efau').value || $('#efa').value !== 'off')) { $('#efau').value = ''; $('#efa').value = 'off'; tt('Instantâneo: sem aura e sem animação.'); }
      if (e.target.matches('[data-em=k]') && CAMPOS[e.target.value]) dura(e.target.value === 'pvt' ? 'os PV temporários' : 'o modificador');
      ajusta();
    });
    m.addEventListener('input', e => { if (e.target.matches('#efn,#efd,[data-em=k]')) return; ajusta(); });
    m.addEventListener('click', e => {
      const z = e.target.closest('[data-efz]');
      if (z) { const q = $('#' + z.dataset.efz), pal = $('#efcp .efc-palco'), antes = pal._inst; q.value = z.dataset.efv; if (z.dataset.efz === 'efau' && q.value) dura('a aura'); if (z.dataset.efz === 'efa' && q.value !== 'off') dura('a animação'); ajusta(); if (z.dataset.efz === 'efk' && pal._inst === antes) tocaPalco(pal); return; }
      const mais = e.target.closest('[data-emais]');
      if (mais) {
        if (m.querySelectorAll('.efc-mod').length >= 8) return tt('Cabem até 8 linhas.');
        const t = mais.dataset.emais; $('#efms').insertAdjacentHTML('beforeend', linha(t, '')); if (CAMPOS[t]) dura(t === 'pvt' ? 'os PV temporários' : 'o modificador');
        ajusta(); $('#efms').lastElementChild.querySelector('input').focus({ preventScroll: true }); return;
      }
      const ig = e.target.closest('[data-icg]'), iv = e.target.closest('[data-icv]'), d = $('#efic');
      if (ig) { d.dataset.g = ig.dataset.icg; d.dataset.sig = ''; $('#eficl .efc-gr').scrollTop = 0; return icone(ler()); }
      if (iv) { d.dataset.ic = iv.dataset.icv; d.dataset.sig = ''; return icone(ler()); }
      const b = e.target.closest('[data-em=tira]'); if (b) { b.closest('.efc-mod').remove(); ajusta(); return; }
      if (e.target.closest('#efcp .efc-palco')) tocaPalco($('#efcp .efc-palco'));
    });
    $('#efok').onclick = () => {
      const p = ler();
      if (!mag && !p.n) { tt('Dê um nome ao efeito.'); $('#efn').focus(); return; }
      const ruim = linhas().findIndex(x => x.t === 'txt' ? !x.q : !ROL.test(x.q) || !num(x.q.replace(/d/g, '')) || x.q.length > 24);
      if (ruim >= 0) { tt(linhas()[ruim].q ? 'Escreva um número (+2, −1) ou dados (2d6+3).' : 'Preencha o valor ou tire a linha no ✕.'); m.querySelectorAll('.efc-mod [data-em=v]')[ruim].focus(); return; }
      if (!p.k && p.u === 'inst' && !p.faz.length) { tt('Escolha um visual, uma duração ou o que ele faz.'); return; }
      if (mag) { for (const k of ['id', 'n', 'd', 'pm']) delete p[k]; fecharModal(); return mag.ok(p); }
      const l = lista(); if (i == null) l.push(p); else l[i] = p;
      fecharModal(); save(); desenha(); tt('Efeito salvo: ' + p.n);
    };
    const palc = $('#efcp .efc-palco'); animaPalco(palc); ajusta();
    if (window.ResizeObserver) { let l = palc.clientWidth + 'x' + palc.clientHeight; new ResizeObserver(() => { const n = palc.clientWidth + 'x' + palc.clientHeight; if (n !== l && palc.isConnected) { l = n; atualizaPalco(palc, palc._p); } }).observe(palc); }
    const cv = $('#efcp .tkc');
    if (window.Token && Token.anima) Token.anima(cv, 320).catch(() => { });
    if (i == null && !mag && matchMedia('(pointer:fine)').matches) $('#efn').focus();   // no celular o teclado cobriria a janela
  }

  /* magia criada: o elemento dela e um começo tirado do alcance e da duração escritos */
  const elDe = s => { const l = ELS.filter(e => String(s.e || '').includes(e)); return l.length === 1 ? l[0] : ''; };
  function daMagia(s) {
    const r = String(s.r || ''), u = semAc(s.u || ''), al = num((r.match(/\d+([.,]\d+)?/) || [0])[0]), q = Math.trunc(num((u.match(/\d+/) || [1])[0])) || 1, un = /rodada/.test(u) ? 'r' : /minuto|\bmin\b/.test(u) ? 'min' : /hora/.test(u) ? 'h' : 'inst';
    const perto = /toque/i.test(r); return { k: 'impacto', ...(al || perto ? { alvo: 'criatura', al: perto && !al ? 1.5 : al } : {}), u: un, dur: q };
  }
  const deMagia = s => ({ ...ef(''), ...(s.fx || { k: 'impacto' }), el: (s.fx && s.fx.el) || elDe(s) });
  function modelos() {
    modal(`<h2 class="titulo">Modelos prontos</h2><p class="nt">Toque para copiar para a ficha. Depois dá para mudar tudo.</p>
      ${MODELOS.map(([g, l], gi) => `<h3>${esc(g)}</h3><div class="efc-l">${l.map((p, i) => `<button class="efc-i efc-mo" data-mo="${gi}:${i}" style="--c:${corDe(p)}">${HabIco.efeito(p)}<span><b>${esc(p.n)}</b><small>${esc(resumo(p))}</small></span></button>`).join('')}</div>`).join('')}
      <button class="btn o" data-fecha style="width:100%;margin-top:10px">Fechar</button>`);
    $('#modal').addEventListener('click', e => {
      const b = e.target.closest('[data-mo]'); if (!b) return;
      const [g, i] = b.dataset.mo.split(':').map(Number), p = { ...JSON.parse(JSON.stringify(MODELOS[g][1][i])), id: novoId() };
      lista().push(p); fecharModal(); save(); desenha(); editor(lista().length - 1); tt('Copiado: ' + p.n);
    });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-efc]'); if (!b || !S || soLe()) return;
    const a = b.dataset.efc, i = Number(b.dataset.ei), l = lista();
    if (a === 'novo') return editor(null);
    if (a === 'modelos') return modelos();
    if (a === 'ed') return editor(i);
    if (a === 'dup') { l.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(l[i])), id: novoId(), n: (l[i].n + ' (cópia)').slice(0, 40) }); save(); return desenha(); }
    if (a === 'tira') {
      if (!b.dataset.cf) { b.dataset.cf = 1; b.textContent = 'Apagar?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.cf; b.textContent = '✕'; } }, 3000); return; }
      l.splice(i, 1); save(); desenha();
    }
  });
  window.Efeitos = { r: desenha, resumo, MODELOS, deMagia, magia: (s, ok) => editor(null, { s, ok }) };
  if (typeof S !== 'undefined' && S) desenha();
})();
