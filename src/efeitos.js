/* Efeitos e modificadores (0.20.0): cartão da ficha logo depois de Habilidades e recursos.
   O jogador cria aqui, com calma, os efeitos que usa na mesa do Owlbear: o visual ao usar (um disparo, um impacto…),
   a animação ou a aura enquanto dura, os modificadores (CA, atributos, testes, PV…), a duração e o custo.
   S.efc = [{id, n, d, k visual ao usar, el elemento, anim, mods:[{k,v}], u ('inst'|'r'|'min'|'h'|'descanso'|'sem'), dur,
   aura:{e,f,n casas}|null, pm, gasta (nome de barra/contador), gq (quanto gasta, padrão 1)}]. A extensão do Owlbear lê pelo vínculo (paraToken → f.app.efc,
   `src/criados.js` de lá, mesmo formato e mesmos nomes de campos: não mudar sem mudar lá) e mostra em Efeitos e Magias › Da ficha. */
(function () {
  const soLe = () => VER && !VER.ed;
  const num = t => { const n = parseFloat(String(t ?? '').replace('−', '-').replace(',', '.')); return isNaN(n) ? 0 : n; };
  const TIPOS = { impacto: 'Impacto / disparo', cura: 'Cura', escudo: 'Escudo / barreira', forca: 'Fortalecimento', fraco: 'Enfraquecimento', tele: 'Teletransporte / portal', invoca: 'Invocação', transf: 'Transformação', arma: 'Arma encantada' };
  const ANIM = { escudo: 'Barreira', forca: 'Fortalecimento', fraco: 'Enfraquecimento', invoca: 'Runas', transf: 'Transformação', cura: 'Cura', 'efx:impacto': 'Faíscas contínuas', 'efx:arma': 'Arco de energia', 'efx:tele': 'Redemoinho' };
  const ELS = ['Ar', 'Água', 'Terra', 'Fogo', 'Eletricidade', 'Trevas', 'Luz', 'Criação'];
  const AURAS = { fogo: ['Fogo', '#ff8a2a'], agua: ['Água', '#53b8ff'], terra: ['Terra', '#c08a48'], ar: ['Ar', '#b8f4ec'], raio: ['Raio', '#8f80ff'], trevas: ['Trevas', '#7a2fd0'], luz: ['Luz', '#ffd76a'], gelo: ['Gelo', '#bfe6ff'],
    cura: ['Cura', '#5fe08a'], veneno: ['Veneno', '#a6e02a'], escudo: ['Escudo arcano', '#5fa0ff'], furia: ['Fúria', '#e0263a'], silencio: ['Silêncio', '#9a9aa8'] };
  const CAMPOS = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma', ca: 'CA', pvm: 'PV máximos', pmm: 'PM máximos', pvt: 'PV temporários',
    fo: 'Fortitude', re: 'Reflexo', vo: 'Vontade', ini: 'Iniciativa', bc: 'Ataque corpo a corpo', bd: 'Ataque à distância', bg: 'Ataque mágico', cd: 'CD de magia',
    ataque: 'Ataques', dano: 'Dano com armas', mov: 'Movimento (m)', rd: 'RD físico', arma: 'Ataque com arma tocada', igneo: 'Dano ígneo da arma', movPct: 'Movimento (%)' };
  const UN = { inst: 'Instantâneo', r: 'Rodadas', min: 'Minutos', h: 'Horas', descanso: 'Até o fim do descanso', sem: 'Até encerrar' };
  const COR = { Ar: '#7ad0d0', 'Água': '#4aa0e0', Terra: '#a8823c', Fogo: '#e0601a', Eletricidade: '#8a6aff', Trevas: '#8a4aff', Luz: '#f0d070', 'Criação': '#d86ae0' };
  const corDe = p => COR[p.el] || COR[S && S.f && S.f.mana] || '#d8b25a';
  const ef = (n, o) => ({ n, d: '', k: '', el: '', anim: 'off', mods: [], u: 'inst', dur: 1, aura: null, pm: 0, gasta: '', gq: 1, ...o });
  /* modelos prontos: tocar copia para a ficha, já editável */
  const MODELOS = [
    ['Disparos', [
      ef('Disparo de Fogo', { k: 'impacto', el: 'Fogo', d: 'Um jato de chamas sai das mãos.' }),
      ef('Lança de Água', { k: 'impacto', el: 'Água' }),
      ef('Rajada de Vento', { k: 'impacto', el: 'Ar' }),
      ef('Estilhaço de Pedra', { k: 'impacto', el: 'Terra' }),
      ef('Faísca', { k: 'impacto', el: 'Eletricidade' }),
      ef('Toque Sombrio', { k: 'impacto', el: 'Trevas' }),
      ef('Lampejo', { k: 'impacto', el: 'Luz' })]],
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
      ef('Vigor', { k: 'cura', u: 'h', dur: 1, anim: 'cura', mods: [{ k: 'pvt', v: 5 }] })]],
    ['Enfraquecimentos', [
      ef('Maldição', { k: 'fraco', el: 'Trevas', u: 'r', dur: 3, anim: 'fraco', mods: [{ k: 'ataque', v: -2 }, { k: 'ca', v: -1 }] }),
      ef('Lentidão', { k: 'fraco', el: 'Água', u: 'r', dur: 3, anim: 'fraco', mods: [{ k: 'mov', v: -3 }, { k: 're', v: -2 }] }),
      ef('Guarda Baixa', { k: 'fraco', u: 'r', dur: 1, anim: 'fraco', mods: [{ k: 'ca', v: -2 }] })]],
    ['Outros', [
      ef('Cura Rápida', { k: 'cura', el: 'Luz' }),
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
    if (p.mods && p.mods.length) r.push(p.mods.map(m => sg(m.v) + ' ' + CAMPOS[m.k]).join(', '));
    if (p.k) r.push(TIPOS[p.k]);
    if (p.aura) r.push('aura de ' + AURAS[p.aura.e][0] + ' ' + String(p.aura.n * 1.5).replace('.', ',') + ' m');
    else if (p.anim && p.anim !== 'off') r.push(ANIM[p.anim]);
    r.push(tempo(p));
    if (p.pm) r.push(p.pm + ' PM');
    if (p.gasta) r.push('gasta ' + (p.gq || 1) + ' de ' + p.gasta);
    return r.join(' · ');
  }
  /* prévia (só um gosto do que aparece na mesa): token, aura e o visual ao usar */
  const previa = p => `<div class="efc-prev" style="--c:${corDe(p)};--a:${p.aura ? AURAS[p.aura.e][1] : 'transparent'};--ar:${p.aura ? Math.min(4, p.aura.n) : 0}" data-k="${p.k || ''}" data-an="${p.anim !== 'off' && p.u !== 'inst' ? 1 : ''}"${p.aura && p.u !== 'inst' ? ` data-au="${p.aura.f}"` : ''}><i class="au"></i><i class="tk"></i><i class="fx"></i></div>`;

  /* palco da janela: o token animado do personagem (Token.anima, o mesmo do criador de token), a aura no tamanho certo
     (1 casa = a moldura do token) e o visual ao usar por cima. Só muda atributos: o canvas continua animando. */
  const CASA = 90;   // px de uma casa no palco (a moldura do token tem 79% da imagem)
  const palco = () => `<div class="efc-palco"><i class="au"></i><i class="dura"></i><canvas class="tkc" width="200" height="200"></canvas><i class="fx"></i><small class="efc-pm"></small></div>`;
  function atualizaPalco(el, p) {
    const dura = p.u !== 'inst', a = dura && p.aura;
    el.style.setProperty('--c', corDe(p));
    el.dataset.k = p.k || ''; el.dataset.an = dura && p.anim !== 'off' ? '1' : '';
    if (a) { el.dataset.au = a.f; el.style.setProperty('--a', AURAS[a.e][1]); el.style.setProperty('--ad', (CASA + 2 * a.n * CASA) + 'px'); } else delete el.dataset.au;
    el.querySelector('.efc-pm').textContent = a ? String(a.n * 1.5).replace('.', ',') + ' m' : '';
  }
  function tocaPalco(el) { const fx = el.querySelector('.fx'); fx.classList.remove('toca'); void fx.offsetWidth; fx.classList.add('toca'); }

  function desenha() {
    const box = $('#efcx'); if (!box || !S) return;
    const l = lista(), le = soLe();
    box.innerHTML = (l.length ? `<div class="efc-l">${l.map((p, i) => `<div class="efc-i" style="--c:${corDe(p)}">${previa(p)}<span><b>${esc(p.n)}</b><small>${esc(resumo(p))}</small>${p.d ? `<small class="efc-d">${esc(p.d)}</small>` : ''}</span>
      ${le ? '' : `<span class="efc-ac"><button class="btn o" data-efc="ed" data-ei="${i}" aria-label="Editar ${esc(p.n)}">✎</button><button class="btn o" data-efc="dup" data-ei="${i}" aria-label="Duplicar">⧉</button><button class="btn o" data-efc="tira" data-ei="${i}" aria-label="Apagar">✕</button></span>`}</div>`).join('')}</div>`
      : '<p class="nt">Nenhum efeito criado ainda.</p>')
      + (le ? '' : '<div class="g g2"><button class="btn main" data-efc="novo">＋ Criar efeito</button><button class="btn o" data-efc="modelos">Modelos prontos</button></div>')
      + '<p class="nt">Na mesa do Owlbear (token vinculado a esta ficha): menu do token › Almas Impuras › Mais › Efeitos e Magias › "Da ficha do app". Tocar toca o visual para a mesa, gasta o custo e aplica os modificadores pelo tempo escolhido.</p>';
  }

  function editor(i) {
    const p0 = i == null ? ef('') : JSON.parse(JSON.stringify(lista()[i]));
    const op = (v, t, a) => `<option value="${esc(v)}"${String(v) === String(a) ? ' selected' : ''}>${esc(t)}</option>`;
    const linha = m => `<div class="efc-mod"><input data-em="v" inputmode="text" value="${m.v > 0 ? '+' + m.v : m.v}" aria-label="Valor"><select data-em="k">${Object.entries(CAMPOS).map(([k, n]) => op(k, n, m.k)).join('')}</select><button class="btn o" data-em="tira" aria-label="Tirar">✕</button></div>`;
    const contadores = ((S.ss && S.ss.cont) || []).map(c => c && c.n).filter(Boolean);
    modal(`<h2 class="titulo">${i == null ? 'Criar efeito' : 'Editar efeito'}</h2>
      <div class="efc-ed">
      <div id="efcp">${palco()}<p class="nt c">Toque no token para ver o efeito de novo.</p></div>
      <label>Nome</label><input id="efn" maxlength="40" value="${esc(p0.n)}" placeholder="Ex.: Escudo de Ossos">
      <label>Descrição (opcional)</label><textarea id="efd" maxlength="400" rows="2" placeholder="O que acontece, para lembrar na mesa">${esc(p0.d)}</textarea>
      <h3>Ao usar</h3>
      <div class="g g2"><div><label>Visual</label><select id="efk">${op('', 'Nenhum', p0.k)}${Object.entries(TIPOS).map(([k, n]) => op(k, n, p0.k)).join('')}</select></div>
      <div><label>Elemento (cor)</label><select id="efe">${op('', 'Mana do personagem', p0.el)}${ELS.map(e => op(e, e, p0.el)).join('')}</select></div></div>
      <h3>Duração</h3>
      <div class="g g2"><select id="efu">${Object.entries(UN).map(([k, n]) => op(k, n, p0.u)).join('')}</select><input id="efr" inputmode="numeric" value="${esc(p0.dur)}" aria-label="Quanto"></div>
      <div id="efdura">
        <div class="g g2"><div><label>Animação enquanto dura</label><select id="efa">${op('off', 'Sem animação', p0.anim)}${Object.entries(ANIM).map(([k, n]) => op(k, n, p0.anim)).join('')}</select></div>
        <div><label>Aura em volta</label><select id="efau">${op('', 'Sem aura', p0.aura ? p0.aura.e : '')}${Object.entries(AURAS).map(([k, a]) => op(k, a[0], p0.aura ? p0.aura.e : '')).join('')}</select></div></div>
        <div class="g g2" id="efauo"><select id="efaf">${op('circulo', 'Círculo', p0.aura ? p0.aura.f : 'circulo')}${op('quadrado', 'Quadrado', p0.aura ? p0.aura.f : '')}</select>
        <select id="efan">${[0.5, 1, 2, 3, 4, 6, 8].map(n => op(n, String(n * 1.5).replace('.', ',') + ' m a partir do token', p0.aura ? p0.aura.n : 1)).join('')}</select></div>
        <h3>Modificadores</h3><div id="efms">${(p0.mods || []).map(linha).join('')}</div>
        <button class="btn o" id="efm+" style="width:100%">＋ Modificador</button>
        <p class="nt">Valor com sinal (+2, −1). Atributos mudam o modificador e o que depende dele; 1 min = 10 rodadas.</p>
      </div>
      <h3>Custo</h3>
      <div class="g g2"><div><label>PM</label><input id="efpm" inputmode="numeric" value="${esc(p0.pm || 0)}"></div>
      <div><label>Quantidade</label><input id="efgq" inputmode="numeric" value="${esc(p0.gq || 1)}"></div></div>
      <label>Barra ou contador que consome</label>
      <select id="efgs">${op('', 'Nenhum', p0.gasta ? (contadores.includes(p0.gasta) ? p0.gasta : '*') : '')}${contadores.map(n => op(n, n, p0.gasta)).join('')}${op('*', 'Outro (escrever o nome)', contadores.includes(p0.gasta) || !p0.gasta ? '' : '*')}</select>
      <input id="efg" maxlength="40" value="${esc(contadores.includes(p0.gasta) ? '' : p0.gasta)}" placeholder="Nome da barra ou contador no token" style="margin-top:6px">
      <p class="nt">PM e a quantidade da barra ou contador saem do token a cada uso. Sem saldo, o efeito não é usado.</p>
      </div>
      <div class="g g2" style="margin-top:12px"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="efok">Salvar</button></div>`);
    const m = $('#modal');
    const ler = () => {
      const u = $('#efu').value, aura = $('#efau').value;
      return { id: p0.id || novoId(), n: $('#efn').value.trim().slice(0, 40), d: $('#efd').value.trim().slice(0, 400), k: $('#efk').value, el: $('#efe').value,
        anim: u === 'inst' ? 'off' : $('#efa').value, u, dur: Math.max(1, Math.min(99999, Math.trunc(num($('#efr').value)) || 1)),
        mods: u === 'inst' ? [] : [...m.querySelectorAll('.efc-mod')].map(l => ({ k: l.querySelector('[data-em=k]').value, v: Math.trunc(num(l.querySelector('[data-em=v]').value.replace('−', '-'))) })),
        aura: u !== 'inst' && aura ? { e: aura, f: $('#efaf').value, n: num($('#efan').value) || 1 } : null,
        pm: Math.max(0, Math.trunc(num($('#efpm').value)) || 0), gasta: ($('#efgs').value === '*' ? $('#efg').value.trim() : $('#efgs').value).slice(0, 40),
        gq: Math.max(1, Math.min(999, Math.trunc(num($('#efgq').value)) || 1)) };
    };
    const ajusta = () => {
      const u = $('#efu').value;
      $('#efr').disabled = ['inst', 'descanso', 'sem'].includes(u);
      $('#efdura').hidden = u === 'inst';
      $('#efauo').hidden = !$('#efau').value;
      $('#efg').hidden = $('#efgs').value !== '*';
      $('#efgq').disabled = !$('#efgs').value;
      const p = ler(), pal = $('#efcp .efc-palco'), sig = [p.k, p.el, p.u, p.anim, p.aura && p.aura.e].join('|');
      atualizaPalco(pal, p);
      if (sig !== pal.dataset.sig) { pal.dataset.sig = sig; tocaPalco(pal); }
    };
    m.addEventListener('change', ajusta); m.addEventListener('input', e => { if (e.target.matches('#efn,[data-em]')) return; ajusta(); });
    m.addEventListener('click', e => {
      if (e.target.id === 'efm+') { if (m.querySelectorAll('.efc-mod').length < 8) $('#efms').insertAdjacentHTML('beforeend', linha({ k: 'ca', v: 1 })); return; }
      const b = e.target.closest('[data-em=tira]'); if (b) { b.closest('.efc-mod').remove(); ajusta(); return; }
      if (e.target.closest('#efcp .efc-palco')) tocaPalco($('#efcp .efc-palco'));
    });
    $('#efok').onclick = () => {
      const p = ler();
      if (!p.n) { tt('Dê um nome ao efeito.'); $('#efn').focus(); return; }
      if (m.querySelectorAll('.efc-mod').length && [...m.querySelectorAll('.efc-mod [data-em=v]')].some(x => !Math.trunc(num(x.value.replace('−', '-'))))) { tt('Use valores inteiros diferentes de zero (ex.: +2 ou -1).'); return; }
      if (!p.k && p.u === 'inst') { tt('Escolha um visual ou uma duração.'); return; }
      const l = lista(); if (i == null) l.push(p); else l[i] = p;
      fecharModal(); save(); desenha(); tt('Efeito salvo: ' + p.n);
    };
    ajusta();
    const cv = $('#efcp .tkc');
    if (window.Token && Token.anima) Token.anima(cv, 200).catch(() => { });
    if (i == null) $('#efn').focus();
  }

  function modelos() {
    modal(`<h2 class="titulo">Modelos prontos</h2><p class="nt">Toque para copiar para a ficha. Depois dá para mudar tudo.</p>
      ${MODELOS.map(([g, l], gi) => `<h3>${esc(g)}</h3><div class="efc-l">${l.map((p, i) => `<button class="efc-i efc-mo" data-mo="${gi}:${i}" style="--c:${corDe(p)}">${previa(p)}<span><b>${esc(p.n)}</b><small>${esc(resumo(p))}</small></span></button>`).join('')}</div>`).join('')}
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
  window.Efeitos = { r: desenha, resumo, MODELOS };
  if (typeof S !== 'undefined' && S) desenha();
})();
