/* Regras do livro 0.2 que a ficha calcula sozinha (0.51.0).
   Regras.armadura()   o que está vestido (lugar Corpo): {arm, esc, pen} com a linha da armadura, a do escudo e a penalidade somada
   Regras.ca()         {v, tx}: a CA pelo livro e de onde ela vem        Regras.desl()  {v, tx}: o deslocamento
   Regras.ini()        iniciativa automática (Destreza, Iniciativa Aprimorada, Shūkaku no Kokoro)
   Regras.bonus()      bônus fixos: perícias pelo índice de SK e salvaguardas pelo campo ('fort_o'…); skAutoSync (app.js) soma em "Outros"
   Regras.manobras()   {t, d, l:[{n, t, d, nota}]}: Teste e Defesa de Manobra, no geral e em cada manobra
   Regras.concentracao() {t, m, tx}: bônus do Teste de Concentração ao conjurar e ao manter; `CDC` = as situações da Tabela 7–2
   CA e deslocamento: S.auto guarda o último valor automático; o campo só troca sozinho se está vazio ou igual a ele (texto editado fica).
   Vem antes do app.js no build: preencher() usa isto na primeira tela. */
window.Regras = (function () {
  const num = t => { const m = String(t ?? '').replace(/[−–]/g, '-').match(/-?\d+/); return m ? +m[0] : 0; };
  const nv = c => S.cls.reduce((s, k) => s + (k.n === c ? Math.floor(nu(k.l)) || 0 : 0), 0);
  const nomes = () => [...((S.l || {}).tal || []).map(t => t && t.n), ...(Array.isArray(S.marciais) && window.Usos ? Usos.marciais() : [])].filter(Boolean).map(n => semAc(n).trim());
  /* Presença Intimidadora saiu do livro (0.52.0): vale pela origem Campeão e em ficha que já tinha o talento */
  /* nome exato: "Trespassar" não é "Trespassar Maior"; aceita o que o jogador escreveu depois, entre parênteses */
  const quantos = n => { const a = semAc(n); return nomes().filter(x => x === a || x.startsWith(a + ' (') || x.startsWith(a + ':')).length; };
  const tem = n => quantos(n) > 0 || n === 'Presença Intimidadora' && origem('Campeão');
  /* Origem Difusa (talento): S.f.orig2 = a segunda origem, da qual só vale a habilidade especial */
  const outra = () => String((S.f || {}).orig2 || '').trim() && quantos('Origem Difusa') ? S.f.orig2.trim() : '';
  /* a origem escolhida, para a habilidade dela (os +1 em perícias são só da principal); `passiva` = Disciplina Militar do Soldado, que cresce no 6º e no 10º nível */
  const origem = n => semAc(String((S.f || {}).orig || '').trim()) === semAc(n) || semAc(outra()) === semAc(n);
  const passiva = () => { const n = nivelDe(S); return origem('Soldado') ? 2 + (n >= 6) + (n >= 10) : 0; };
  const raca = () => semAc(S.f.raca || '').trim();

  /* ---------- armadura e escudo vestidos ---------- */
  const escudo = r => /escudo|broquel/.test(semAc(r.n || '')) && !/cravos/.test(semAc(r.n || '')) || /^escudo/i.test(r.p || '') || r.lv === 'Escudos';
  function armadura() {
    const L = (S.l.arv || []).filter(r => r && /\d/.test(r.c || '') && locDe('arv', r) === 'corpo'), arm = L.find(r => !escudo(r) && !/^\s*\+/.test(r.c)), esc = L.find(escudo);
    return { arm, esc, pen: [arm, esc].reduce((t, r) => t + (r ? Math.min(0, num(r.x)) : 0), 0) };
  }
  const tipo = r => { const t = semAc((r.lv || '') + ' ' + (r.p || '')); return /pesada/.test(t) ? 'p' : /medias?\b/.test(t) ? 'm' : 'l'; };
  /* o limite de Destreza: o do campo "Des. máx."; sem ele, o "(máx. N)" da CA */
  const limite = r => { const m = String(r.m ?? '').trim(); if (/^[+\-−]?\d+$/.test(m)) return num(m); const x = String(r.c).match(/m[áa]x\.?\s*(\d+)/i); return x ? +x[1] : Infinity; };
  const forca = r => !num(r.f) || (ok(S.f.for_t) ? +S.f.for_t : ok(S.f.for) ? +S.f.for : 10) >= num(r.f);

  function ca() {
    const { arm, esc } = armadura(), des = em('des'), tx = []; let v, lim = Infinity;
    if (esc && forca(esc)) lim = limite(esc);
    if (arm && forca(arm)) {
      lim = Math.min(lim, limite(arm)); v = num(arm.c); tx.push(`${v} ${arm.n || 'armadura'}`);
      if (/des/i.test(arm.c) || /^[+]?[1-9]/.test(String(arm.m || ''))) { const d = Math.min(des, lim); v += d; tx.push(`${fm(d)} Des${d < des ? ` (máx. ${lim})` : ''}`); }
      const mais = [...String(arm.c).replace(/\([^)]*\)/g, '').replace(/^\s*\d+/, '').matchAll(/([+\-−])\s*(\d+)/g)].reduce((t, m) => t + (m[1] === '+' ? 1 : -1) * m[2], 0); if (mais) { v += mais; tx.push(`${fm(mais)} da armadura`); }
      if (nv('Guerreiro') >= 4 && tipo(arm) !== 'l') { v++; tx.push('+1 Guarda Fechada'); }
    } else {
      const d = Math.min(des, lim); v = 10 + d; tx.push('10', `${fm(d)} Des`);
      if (arm) tx.push(`${arm.n} pede Força ${num(arm.f)}`);
      else if (nv('Monge') >= 1 && !esc) { const s = em('sab'); v += s; tx.push(`${fm(s)} Sab (Monge)`); }
    }
    if (esc) { if (forca(esc)) { const e = num(esc.c) + (tem('Foco em Escudo') ? 1 : 0); v += e; tx.push(`+${e} ${esc.n || 'escudo'}`); } else tx.push(`${esc.n} pede Força ${num(esc.f)}`); }
    if (tem('Esquiva')) { v++; tx.push('+1 Esquiva'); }
    return { v, tx: tx.join(' · ') };
  }
  function desl() {
    const e = S.f.raca && achaNome(SYS.r.e, S.f.raca), b = e ? (limpo(e.b.map(x => x.t || '').join(' ')).match(/Deslocamento\.\s*([\d,]+) metros/) || [])[1] : '', base = parseFloat(String(b || '').replace(',', '.')); if (!base) return null;
    const { arm, esc } = armadura(), t = arm ? tipo(arm) : 'l', tx = [`${b} m ${e.n}`]; let v = base;
    let r = t === 'm' ? 1.5 : t === 'p' ? 3 : 0; if (raca() === 'anao') r = Math.max(0, r - 1.5); if (nv('Guerreiro') >= 3) r = 0;
    if (r) { v -= r; tx.push(`−${nfm(r)} m ${arm.n}`); }
    if (esc && /escudo de corpo/.test(semAc(esc.n || ''))) { v -= 1.5; tx.push('−1,5 m Escudo de Corpo'); }
    if (tem('Veloz') && t === 'l') { v += 3; tx.push('+3 m Veloz'); }
    return { v: nfm(Math.max(0, v)) + ' m', tx: tx.join(' · ') };
  }
  const ini = () => em('des') + (tem('Iniciativa Aprimorada') ? 3 : 0) + (nv('Samurai') >= 1 ? em('sab') : 0);

  /* ---------- bônus fixos em perícias e salvaguardas ---------- */
  const PAR = { 'Acrobático': ['Acrobacia', 'Voo'], 'Afinidade com Animais': ['Adestrar Animais', 'Cavalgar'], 'Aptidão Mágica': ['Artes Mágicas', 'Metanoia'], 'Atlético': ['Escalar', 'Natação'], 'Autossuficiente': ['Medicina', 'Sobrevivência'],
    'Enganador': ['Blefar', 'Disfarce'], 'Furtivo': ['Furtividade', 'Ladinagem'], 'Influente': ['Diplomacia', 'Intimidação'], 'Prontidão': ['Percepção', 'Sentir Motivação'] };
  const SALV = { 'Grande Fortitude': 0, 'Reflexos Rápidos': 1, 'Vontade de Ferro': 2 };
  const PEN = ['Acrobacia', 'Cavalgar', 'Escalar', 'Furtividade', 'Ladinagem', 'Natação', 'Voo'];
  /* Foco em Perícia: quantas vezes o personagem tem o talento (o Meio-Elfo ganha um) e quais escolheu (S.fp = índices de SK) */
  const focos = () => quantos('Foco em Perícia') + (raca() === 'meio-elfo' ? 1 : 0);
  function bonus() {
    const m = {}, add = (i, v) => { if (i != null && i !== -1) m[i] = (m[i] || 0) + v; }, grau = i => nu(S.f['sg' + i]) >= 10;
    for (const t in PAR) if (tem(t)) for (const p of PAR[t]) { const i = ix(p); add(i, grau(i) ? 4 : 2); }
    [...new Set((S.fp || []).slice(0, focos()))].forEach(i => { if (SK[i]) add(+i, grau(i) ? 6 : 3); });
    for (const t in SALV) if (tem(t)) add(SV[SALV[t]][2] + '_o', 2);
    if (tem('Presença Intimidadora')) { const d = em('for') - em('car'); if (d > 0) add(ix('Intimidação'), d); }
    const { pen } = armadura(); if (pen) for (const p of PEN) add(ix(p), pen);
    for (const k in m) if (!m[k]) delete m[k];
    return m;
  }

  /* ---------- manobras ---------- */
  const TAM = [['minimo', -8], ['diminuto', -4], ['minusculo', -2], ['pequeno', -1], ['medio', 0], ['grande', 1], ['enorme', 2], ['imenso', 4], ['colossal', 8]];
  const LM = ['Agarrar', 'Derrubar', 'Desarmar', 'Empurrar', 'Ultrapassar'];
  function manobras() {
    const t = semAc(S.f.tam || ''), i = Math.max(0, TAM.findIndex(([n]) => t.startsWith(n))), k = TAM.some(([n]) => t.startsWith(n)) ? i : 4, tam = TAM[k][1], tamD = TAM[raca() === 'orc' ? Math.min(8, k + 1) : k][1];
    const b = bs('bc', 0), f = em('for'), d = em('des'), agil = tem('Manobras Ágeis'), at = agil ? Math.max(f, d) : f, r = b + nu(S.f.bc_o) + tam + nu(S.f.mn_o), df = 10 + b + tamD + nu(S.f.mn_do);
    const l = LM.map(n => {
      const nota = []; let x = r + at, y = df + f + d;
      if (tem(n + ' Aprimorado')) { x += 2; y += 2; nota.push('não provoca o Ataque de Oportunidade do alvo'); }
      if (raca() === 'anao' && /Derrubar|Empurrar|Ultrapassar/.test(n)) y += 2;
      if (/Derrubar|Empurrar|Ultrapassar/.test(n) && Array.isArray(S.segredosGaia) && window.Usos && Usos.aprendidas().some(g => g.id === 'segredosGaia' && g.ativos.includes('Segredo Frondoso'))) y = Math.max(y, y - Math.min(f, d) + em('sab'));
      if (n === 'Agarrar') { if (/agarrar/.test(semAc(S.fa || '')) && tem('Foco em Arma')) x += 1 + (tem('Foco em Arma Maior') ? 1 : 0); nota.push('Ação Padrão; −4 sem as duas mãos livres; +5 para manter'); }
      if (n === 'Derrubar') nota.push('substitui um ataque; deixa Caído; +2 com arma de Derrubar');
      if (n === 'Desarmar') { nota.push((d > at ? `com arma de Acuidade, Destreza: ${fm(x - at + d)}; ` : '') + 'Ação Padrão ou Investida; −4 desarmado; −4 se ele segura com as duas mãos; +2 com arma de Desarmar'); }
      if (n === 'Empurrar') nota.push('Ação Padrão ou Investida; 1,5 m e mais 1,5 m a cada 5 acima; +2 com arma de Empurrar');
      if (n === 'Ultrapassar') { if (d > at) x += d - at; nota.push('Força ou Destreza; por 5 ou mais, deixa Caído'); }
      if (tem(n + ' Maior')) nota.push(n + ' Maior');
      return { n, t: x, d: y, nota: nota.join('; ') };
    });
    return { t: r + at, d: df + f + d, l };
  }
  const cartao = trava => { const m = manobras(); return `<div class="mnb"><div class="mnb-t"><button type="button" data-mnb="" ${trava ? 'disabled' : ''}><b>${fm(m.t)}</b><small>Teste de Manobra</small></button><span><b>${m.d}</b><small>Defesa de Manobra</small></span></div>
    ${m.l.map((x, i) => `<button type="button" class="mnb-l" data-mnb="${i}" ${trava ? 'disabled' : ''}>${HabIco.um(x.n)}<span class="mnb-x"><b>${x.n}</b><small>${esc(x.nota[0].toUpperCase() + x.nota.slice(1))}</small></span><em>${fm(x.t)}<small>def. ${x.d}</small></em></button>`).join('')}</div>`; };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-mnb]'); if (!b || b.disabled) return;
    const m = manobras(), x = b.dataset.mnb === '' ? { n: 'Teste de Manobra', t: m.t } : m.l[+b.dataset.mnb]; if (x && window.Dados3D) Dados3D.rolarCom({ pool: { d20: 1 }, mod: x.t, rotulo: x.n === 'Teste de Manobra' ? x.n : 'Manobra · ' + x.n });
  });

  /* ---------- Teste de Concentração (capítulo 7): 1d20 + nível de conjurador + atributo de conjuração + outros ---------- */
  const nivelConj = () => nv('Elementar') + nv('Discípulo de Gaia') + nv('Paladino');
  const estabilidade = () => { const e = nv('Elementar'); return e >= 2 ? 2 + (e >= 4) + (e >= 7) + (e >= 10) : 0; };
  function concentracao() {
    const a = conjA(), n = nivelConj(), m = a ? em(a) : 0, o = nu(S.f.cc_o), e = estabilidade(), t = n + m + o;
    return { t, m: t + e, e, tx: `nível de conjurador ${n} · ${fm(m)} ${a ? AT.find(([k]) => k === a)[1] : 'atributo de conjuração'}${o ? ` · ${fm(o)} outros` : ''}` };
  }
  const CDC = [['Dano sofrido', '10 + dano sofrido'], ['Dano contínuo', '10 + metade do último dano'], ['Magia que atrapalha sem causar dano', 'CD dessa magia'], ['Agarrado', '10 + Teste de Manobra do agarrador'], ['Contido', '15'], ['Movimento brusco: montaria, carroça aos solavancos', '10'], ['Movimento violento: galope, barco em tempestade', '15'], ['Movimento extremo: terremoto', '20'], ['Vento com chuva', '5'], ['Vento com granizo, poeira ou detritos', '10']];
  let cdAberta = false;
  const cartaoConc = trava => { const c = concentracao(), b = (v, n, k) => `<button type="button" data-ccr="${k}" ${trava ? 'disabled' : ''}><b>${fm(v)}</b><small>${n}</small></button>`;
    return `<div class="mnb"><div class="mnb-t">${b(c.t, c.e ? 'Concentração ao conjurar' : 'Teste de Concentração', 't')}${c.e ? b(c.m, 'Concentração para manter', 'm') : `<span><small>${c.tx[0].toUpperCase() + c.tx.slice(1)}</small></span>`}</div>
    ${c.e ? `<p class="nt">${c.tx[0].toUpperCase() + c.tx.slice(1)}. Para manter, ${fm(c.e)} da Estabilidade Arcana.</p>` : ''}
    <details class="ccd"${cdAberta ? ' open' : ''}><summary>CD por situação</summary>${CDC.map(([n, v]) => `<p><span>${n}</span><b>${v} + CM</b></p>`).join('')}<small>CM: Comum 1, Incomum 2, Sagrada 3, Lendária 4, Divina 5, Profana 6. Falhou ao conjurar: a magia não surte efeito e a ação e os PM se perdem. Falhou ao manter: ela se encerra.</small></details></div>`; };
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('ccd')) cdAberta = e.target.open; }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ccr]'); if (!b || b.disabled) return; const c = concentracao();
    if (window.Dados3D) Dados3D.rolarCom({ pool: { d20: 1 }, mod: b.dataset.ccr === 'm' ? c.m : c.t, rotulo: b.dataset.ccr === 'm' ? 'Concentração · manter a magia' : 'Teste de Concentração' });
  });

  /* ---------- CA e deslocamento nos campos ---------- */
  const lido = k => String(S.f[k] ?? '').trim(), igual = (a, b) => a.replace(/\s/g, '').replace(/m$/, '') === String(b).replace(/\s/g, '').replace(/m$/, '');
  /* devolve se mudou algum campo; `dica` = a linha embaixo de "Vida, Mana, Defesa e Outros" */
  function campos() {
    const c = ca(), d = desl(), v = { ca: ok(S.f.des) || armadura().arm ? String(c.v) : '', desl: d ? d.v : '' }, a = { ...S.auto || {} }; let mudou = false;
    const el = document.getElementById('calx'), solto = [];
    for (const k of ['ca', 'desl']) {
      if (!v[k]) continue; const at = lido(k), foco = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.f === k;
      if (!foco && !(VER && !VER.ed) && at !== v[k] && (at === '' || a[k] != null && igual(at, a[k]))) { S.f[k] = v[k]; const i = document.querySelector(`#fh [data-f="${k}"]`); if (i) i.value = v[k]; mudou = true; }
      if (igual(lido(k), v[k])) a[k] = v[k]; else if (lido(k) !== '') { if (a[k] != null) delete a[k]; solto.push(k); }
    }
    if (!VER && JSON.stringify(a) !== JSON.stringify(S.auto || {})) { S.auto = a; mudou = true; }
    if (el) el.innerHTML = (v.ca ? `<p class="nt"><b>CA ${esc(v.ca)}</b> · ${esc(c.tx)}${solto.includes('ca') && !VER ? ' <button type="button" class="btn o calb" data-calc="ca">Usar</button>' : ''}</p>` : '') + (v.desl ? `<p class="nt"><b>Deslocamento ${esc(v.desl)}</b> · ${esc(d.tx)}${solto.includes('desl') && !VER ? ' <button type="button" class="btn o calb" data-calc="desl">Usar</button>' : ''}</p>` : '');
    return mudou;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-calc]'); if (!b || VER) return; S.f[b.dataset.calc] = ''; campos(); save(); upd(); });

  /* ---------- magias aprimoradas: pedem a versão anterior ---------- */
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  const anterior = n => { const m = String(n).match(/^(.*) (II|III|IV|V)$/); return m && SP.some(s => s.n === n) ? `${m[1]} ${ROM[ROM.indexOf(m[2]) - 1]}` : ''; };
  /* faz a conta com outra ficha no lugar da aberta */
  const com = (x, f) => { const a = S; S = x; try { return f(); } finally { S = a; } };
  return { com, armadura, ca, desl, ini, bonus, manobras, cartao, concentracao, estabilidade, cartaoConc, CDC, campos, focos, tem, origem, outra, passiva, anterior, LM };
})();
