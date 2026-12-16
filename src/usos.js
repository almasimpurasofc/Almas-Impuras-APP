/* Habilidades e recursos (0.9.5): cartão da ficha logo depois de Classes e níveis.
   - Habilidades de classe e talentos com usos (livro, cap. 3 e 6): ao escolher a classe aparecem sozinhas, com o
     máximo pelo nível e pelos modificadores. Ficam em S.ss.cont ({n,v,max,hab}), a mesma lista dos contadores do modo
     sessão, e a extensão do Owlbear lê e grava pelo nome (mesmos nomes da `habilidades.js` da extensão: não mudar
     sem mudar lá). Mexer no máximo à mão deixa fixo (`mf`).
   - Barras (com máximo) e contadores do jogador, na mesma lista.
   - Paladino: S.dv = {d:[deuses], m:[magias divinas], g: a gratuita no nível atual}. Deuses do livro ou escritos; a Magia Divina é marcada no
     Grimório com ✠ (só Paladino de 2º nível), uma por categoria.
   O sistema não tem Descanso Longo: um só Descanso devolve os usos (a Resiliência volta até a metade). */
(function () {
  const nrm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const pos = x => Math.max(0, x);
  const DEUSES = [['Aqua', 'Cura Acelerada', 'Água'], ['Ignis', 'Arma Flamejante', 'Fogo'], ['Tharion', 'Escudo Rochoso', 'Terra'],
    ['Thenebris', 'Inferioridade', 'Trevas'], ['Tonitrus', 'Precisão Elétrica', 'Eletricidade'], ['Tyfã', 'Passos do Vento', 'Ar']];
  const CAT_MD = [[10, 'Lendária'], [7, 'Sagrada'], [4, 'Incomum'], [2, 'Comum']];
  /* [id, nome no contador, classe, nível mínimo, máximo(nv, md), descrição] (o mesmo da extensão) */
  const H = [
    ['foco-caca', 'Foco', 'Caçador', 1, nv => [2, 2, 2, 3, 3, 3, 4, 4, 4, 5][Math.min(10, nv) - 1], 'Foco de Caça: 1 ponto por habilidade de foco (Preparo gasta 2).'],
    ['gaia-invoca', 'Invocar', 'Discípulo de Gaia', 1, () => 1, 'Ligação Primordial: Invocar Espírito da Natureza na maior categoria, sem PM.'],
    ['surto', 'Surto', 'Elementar', 1, () => 1, 'Surto Elemental: 3 + mod. de INT rodadas; recupera mod. de INT + metade do nível em PM.'],
    ['resil', 'Resiliência', 'Escudeiro', 1, (nv, md) => pos(5 + nv + md.con), 'Reduz o dano gastando o mesmo tanto; atingido por ataque recupera. O Descanso devolve até a metade.'],
    ['mente', 'Mente', 'Monge', 2, nv => 2 + (nv >= 4) + (nv >= 7) + (nv >= 10), 'Mente Paciente: +1d4 (1d6 no 5º nível) numa salvaguarda.'],
    ['pal-divina', 'Divina', 'Paladino', 1, () => 1, 'Habilidade Divina da sua divindade, 3 + mod. de CAR rodadas.'],
    ['pal-magia', 'Magia div.', 'Paladino', 2, () => 1, 'Magia Divina sem PM.'],
    ['kiai', 'KIAI', 'Samurai', 1, (nv, md) => pos(md.sab), 'KIAI: errou o ataque, Ação Bônus, +1d4 na jogada.'],
    ['sento', 'Kata', 'Samurai', 2, () => 2, 'Sentō no Kata: Tartaruga (+1 CA), Falcão (+1 ataque) ou Tigre (+2 dano), 3 + mod. de SAB rodadas.'],
    ['furia', 'Fúria', 'Berserker', 1, () => 2, 'Fúria Incontrolável: 3 + mod. de CON rodadas.'],
    ['estrategista', 'Estrategista', 'Guerreiro', 2, () => 1, 'Estrategista: ao rolar iniciativa, você e aliados a 9 m movem até 3 m.'],
    ['grito', 'Grito', 'Guerreiro', 7, () => 2, 'Grito de Guerra: aliados a 9 m +1 no ataque até o seu próximo turno.'],
    ['impulso', 'Impulso', 'Guerreiro', 10, () => 1, 'Impulso Decisivo: uma Ação Padrão a mais (1 por combate).'],
    ['t-foco-exp', 'Foco exp.', 'Talento:Foco Expandido', 1, () => 1, 'Foco Expandido: guarda uma magia no Foco Elemental e solta com Ação Bônus.']
  ];
  const NOME = { 'foco-caca': 'Foco de Caça', 'gaia-invoca': 'Invocação grátis', surto: 'Surto Elemental', resil: 'Resiliência', mente: 'Mente Paciente', 'pal-divina': 'Habilidade Divina', 'pal-magia': 'Magia Divina',
    kiai: 'KIAI', sento: 'Sentō no Kata', furia: 'Fúria Incontrolável', estrategista: 'Estrategista', grito: 'Grito de Guerra', impulso: 'Impulso Decisivo', 't-foco-exp': 'Foco Expandido' };
  const nvDe = c => c.startsWith('Talento:') ? ((S.l.tal || []).some(t => t && nrm(t.n) === nrm(c.slice(8))) ? 1 : 0)
    : S.cls.reduce((s, k) => s + (k.n === c ? Math.floor(nu(k.l)) || 0 : 0), 0);
  const md = () => Object.fromEntries(AT.map(([k]) => [k, em(k)]));
  const lista = () => { const o = S.ss || (S.ss = {}); o.cont = o.cont || []; return o.cont; };
  const nvPal = () => nvDe('Paladino');
  const dv = () => { const o = S.dv || (S.dv = {}); o.d = o.d || []; o.m = o.m || []; return o; };
  const passo = () => { const n = nvDe('Escudeiro'); return 2 * (1 + (n >= 4) + (n >= 7) + (n >= 10)); };

  /* cria/ajusta os contadores das habilidades; devolve se mudou */
  function sync() {
    if (VER || !S) return false;
    const l = lista(), m = md(); let mudou = false; const tem = new Set();
    for (const [id, b, c, min, mx] of H) {
      const nv = nvDe(c); if (nv < min) continue;
      tem.add(id); const max = Math.max(0, Math.round(mx(nv, m) || 0));
      let x = l.find(k => k.hab === id) || l.find(k => !k.hab && nrm(k.n) === nrm(b));
      if (!x) { l.push({ n: b, v: max, max, hab: id }); mudou = true; continue; }
      if (x.hab !== id) { x.hab = id; mudou = true; }
      if (!x.mf && x.max !== max) { x.v = Math.min(nu(x.v) + pos(max - nu(x.max)), max); x.max = max; mudou = true; }
    }
    /* Magia Divina gratuita agora (a da categoria do nível), para a extensão do Owlbear */
    if (S.dv) { const o = dv(), cat = (CAT_MD.find(([n]) => nvPal() >= n) || [, 'Comum'])[1], ms = [...SP, ...B.custom].filter(s => o.m.includes(s.n));
      const g = ((ms.find(s => s.c === cat) || ms[ms.length - 1]) || {}).n || ''; if ((o.g || '') !== g) { o.g = g; mudou = true; } }
    const fica = l.filter(k => !k.hab || tem.has(k.hab) || k.mf);
    if (fica.length !== l.length) { S.ss.cont = fica; mudou = true; }
    return mudou;
  }

  function desenha() {
    const box = $('#usox'); if (!box || !S) return;
    const l = lista(), dis = VER ? 'disabled' : '';
    const info = id => (H.find(h => h[0] === id) || [])[5] || '';
    const linha = (k, i) => `<div class="uso-i${k.hab ? ' hab' : ''}" title="${esc(info(k.hab))}"><span><b>${esc((k.hab && NOME[k.hab]) || k.n)}</b>${k.hab ? `<small>${esc(info(k.hab))}</small>` : ''}</span>
      <span class="uso-c"><button class="btn o" data-uso="menos" data-ui="${i}" ${dis}>−</button><input ${NM} data-uso="v" data-ui="${i}" value="${esc(k.v)}" ${dis}>${k.max || !k.hab ? `<i>/</i><input ${NM} data-uso="max" data-ui="${i}" value="${esc(k.max || '')}" placeholder="—" ${dis}>` : ''}<button class="btn o" data-uso="mais" data-ui="${i}" ${dis}>＋</button>
      ${k.hab === 'resil' ? `<button class="btn o" data-uso="atingido" data-ui="${i}" ${dis} title="Atingido por um ataque">+${passo()}</button>` : ''}${k.hab ? '' : `<button class="btn o" data-uso="tira" data-ui="${i}" ${dis} aria-label="Tirar">✕</button>`}</span></div>`;
    let h = l.length ? `<div class="uso-l">${l.map(linha).join('')}</div>` : '<p class="nt">Nenhuma habilidade com usos nas suas classes ainda. Crie barras e contadores para munição, cargas, usos…</p>';
    if (!VER) h += `<div class="g g3 uso-n"><input id="usoN" placeholder="Nome (ex.: Flechas)"><input id="usoM" ${NM} placeholder="Máximo"><button class="btn o" data-uso="novo">+ Adicionar</button></div>
      <p class="nt">Com máximo vira barra; sem, contador. Os mesmos aparecem no modo sessão e no token do Owlbear (vinculado).</p>
      ${l.some(k => k.hab) ? '<button class="btn o" data-uso="descanso" style="width:100%">Descanso: recuperar os usos</button>' : ''}`;
    /* Paladino: deuses e Magia Divina */
    if (nvPal()) {
      const o = dv(), conh = DEUSES.filter(d => o.d.includes(d[0])), outros = o.d.filter(n => !DEUSES.some(d => d[0] === n));
      h += `<h3>Divindade</h3><div class="ch uso-dv">${DEUSES.map(([n]) => `<button class="${o.d.includes(n) ? 'on' : ''}" data-udv="${esc(n)}" ${dis}>${esc(n)}</button>`).join('')}${outros.map(n => `<button class="on" data-udv="${esc(n)}" ${dis}>${esc(n)} ✕</button>`).join('')}</div>
        ${VER ? '' : '<div class="g g2 uso-n"><input id="usoD" placeholder="Outra divindade (escreva o nome)"><button class="btn o" data-uso="deus">+ Divindade</button></div>'}
        <p class="nt">${conh.length ? 'Habilidade divina: ' + conh.map(d => `<b>${esc(d[1])}</b> (${esc(d[0])})`).join(', ') + '.' : 'Escolha a sua divindade (pode ser mais de uma, ou uma que ainda não está no livro).'}</p>`;
      if (nvPal() >= 2) {
        const cat = (CAT_MD.find(([n]) => nvPal() >= n) || [, 'Comum'])[1], mags = [...SP, ...B.custom].filter(s => o.m.includes(s.n));
        h += `<h3>Magia Divina</h3>${mags.length ? `<div class="foco-l">${mags.map(s => `<div class="foco-i"><span>${gis(s.e)}<b>${esc(s.n)}</b><small>${esc(s.e)} · ${esc(s.c)}${s.c === cat ? ' · <b>gratuita agora</b>' : ''}</small></span>${VER ? '' : `<button class="btn o" data-umd="${esc(s.n)}">Tirar</button>`}</div>`).join('')}</div>` : ''}
          ${VER ? '' : '<button class="btn o" id="usog" style="margin-top:8px">Escolher no Grimório (✠)</button>'}<p class="nt">Uma magia ${cat} do elemento da sua divindade, 1 vez por Descanso sem gastar PM (Incomum no 4º nível, Sagrada no 7º, Lendária no 10º). Marque com ✠ no Grimório.</p>`;
      }
    }
    box.innerHTML = h;
  }

  function muda(fn) { if (VER) return; fn(lista()); save(); desenha(); if (window.Sessao && Sessao.aberto && Sessao.aberto()) Sessao.render(); }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-uso],[data-udv],[data-umd],#usog'); if (!t || !t.closest('#usox') || VER) return;
    const i = +t.dataset.ui, a = t.dataset.uso;
    if (t.id === 'usog') { aba(1); return; }
    if (t.dataset.udv != null) { const n = t.dataset.udv, o = dv(); o.d = o.d.includes(n) ? o.d.filter(x => x !== n) : [...o.d, n]; save(); desenha(); return; }
    if (t.dataset.umd != null) { const o = dv(); o.m = o.m.filter(x => x !== t.dataset.umd); sync(); save(); desenha(); if (typeof lst === 'function') lst(); return; }
    if (a === 'deus') { const n = $('#usoD').value.trim().slice(0, 40); if (!n) return tt('Escreva o nome da divindade.'); const o = dv(); if (!o.d.includes(n)) o.d.push(n); save(); desenha(); return; }
    if (a === 'novo') { const n = $('#usoN').value.trim().slice(0, 30); if (!n) return tt('Dê um nome.'); const mx = Math.max(0, Math.round(nu($('#usoM').value))); return muda(l => l.push({ n, v: mx, max: mx })); }
    if (a === 'descanso') return muda(l => l.forEach(k => { if (!k.hab) return; k.v = k.hab === 'resil' ? Math.max(nu(k.v), Math.floor(nu(k.max) / 2)) : nu(k.max); }));
    if (a === 'menos' || a === 'mais') return muda(l => { const k = l[i]; k.v = Math.max(0, nu(k.v) + (a === 'mais' ? 1 : -1)); if (k.max) k.v = Math.min(k.max, k.v); });
    if (a === 'atingido') return muda(l => { const k = l[i]; k.v = Math.min(nu(k.max), nu(k.v) + passo()); });
    if (a === 'tira') return muda(l => l.splice(i, 1));
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.uso || !t.closest('#usox') || VER) return;
    const i = +t.dataset.ui, v = Math.max(0, Math.round(nu(t.value)));
    if (t.dataset.uso === 'v') muda(l => { l[i].v = l[i].max ? Math.min(l[i].max, v) : v; });
    if (t.dataset.uso === 'max') muda(l => { l[i].max = v; if (l[i].hab) l[i].mf = 1; if (v) l[i].v = Math.min(nu(l[i].v), v); });
  });

  /* Magia Divina no Grimório: ✠ (só Paladino 2+), uma por categoria */
  const podeMd = () => nvPal() >= 2;
  function marcaMd(n, c) {
    const o = dv(), i = o.m.indexOf(n);
    if (i >= 0) o.m.splice(i, 1);
    else { const mesma = [...SP, ...B.custom].filter(s => s.c === c && o.m.includes(s.n)).map(s => s.n); o.m = o.m.filter(x => !mesma.includes(x)); o.m.push(n); }
    sync(); save(); desenha(); return i < 0;
  }
  window.Usos = { r() { if (sync()) { S.atualizado = Date.now(); gravar(); if (window.Conta) Conta.touch(); } desenha(); }, podeMd, marcaMd, temMd: n => !!(S && S.dv && (S.dv.m || []).includes(n)) };
  if (S) Usos.r();   // o app.js já desenhou a ficha antes deste arquivo carregar
})();
