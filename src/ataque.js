/* Ataque Total (0.50.0, livro cap. 8): junta os ataques da rodada numa lista só, com as contas feitas.
   AtaqueTotal.abrir()        janela: armas, opções (defensiva, talentos, posturas) e a lista; cada linha só rola se o jogador tocar nela
   AtaqueTotal.conta(o)       a mesma conta, sem tela (testes): o = {a, b, nat:[], <opção>:1, outro}; a e b = lugar da arma em S.l.arm, b também 'ponta' (arma dupla)
   AtaqueTotal.lista()        o Ataque Total que vai com a ficha para o mapa (S.tot.at); S.atq = armas da última escolha
   AtaqueTotal.tem(nome)      talento na ficha (escolhido ou dado pela classe)
   Foco em Arma: S.fa = tipo de arma escolhido; ataqueAuto (app.js) soma o +1 sozinho.
   Regras: iterativos a cada −4 do BBA; duas armas −6/−10, leve tira 2 de cada, Empunhadura Dupla tira 2 da primária e 6 da inábil (Tabela 8–2);
   a inábil soma metade da Força (inteira com Corte Duplo ou wakizashi); natural secundário −5 e metade da Força; natural junto com arma vira secundário e conta como arma leve na mão inábil. */
window.AtaqueTotal = (function () {
  const pl = r => semAc((r.n || '') + ' ' + (r.p || '') + ' ' + (r.a || ''));
  const tem = n => !!S && Regras.tem(n);
  const nv = c => S.cls.reduce((s, k) => s + (k.n === c ? Math.floor(nu(k.l)) || 0 : 0), 0);
  const armas = () => (S.l.arm || []).map((r, i) => ({ r, i })).filter(({ r }) => r && (r.n || r.d));
  const total = r => String(r.b ?? '').trim() !== '' ? num(r.b) : ataqueAuto(r);
  const num = t => { const m = String(t || '').replace('−', '-').match(/[-+]?\d+/); return m ? +m[0] : 0; };
  const dist = r => /alcance \d|municao/.test(semAc((r.p || '') + ' ' + (r.a || '')));
  const NAT = /natural|\b(garras?|mordida|cauda|asas?|chifres?|cascos?|tentaculos?|ferrao)\b/, SEC = /secundari|\b(cauda|asas?)\b/;
  const natural = r => NAT.test(semAc((r.n || '') + ' ' + (r.p || ''))) && !/arma de monge/.test(pl(r));
  const leve = r => !!r && (/\bleve\b/.test(semAc(r.p || '')) || /desarmado|\bdardo\b|shuriken/.test(pl(r)));
  const dupla = r => !!r && /\bdupla\b/.test(semAc(r.p || ''));
  const duasMaos = r => /duas maos/.test(semAc(r.p || ''));
  const pod = () => Tecnicas.passoPoderoso(bs('bc', 0));   // Ataque Poderoso: −1 e +2, mais −1 e +2 a cada 4 de BBA; ×1,5 com duas mãos, metade na inábil e no natural secundário
  const escudo = r => !!r && /escudo|broquel/.test(semAc(r.n || '')) && !/cravos/.test(semAc(r.n || ''));
  const pas = (n, a, b) => 1 + (n >= a) + (n >= b);

  /* opções que aparecem para este personagem: [id, nome, explicação, vale quando] */
  function opcoes(o) {
    const a = (S.l.arm || [])[o.a], sam = nv('Samurai'), ca = nv('Caçador'), post = window.Usos ? Usos.aprendidas().find(g => g.id === 'posturasSamurai') : null, sabe = n => !!post && post.ativos.includes(n), corpo = a && !dist(a);
    return [
      ['def', 'Lutar na Defensiva', '−4 em todos os ataques e +2 na CA até o seu próximo turno', 1],
      ['flanco', 'Flanqueando', '+2 no ataque corpo a corpo', corpo],
      ['pod', 'Ataque Poderoso', `−${pod()} no ataque corpo a corpo e +${2 * pod()} no dano (+${3 * pod()} com duas mãos, +${pod()} na mão inábil)`, tem('Ataque Poderoso') && corpo],
      ['espCombate', 'Especialização em Combate', `−${pod()} no ataque corpo a corpo e +${pod()} na CA até o seu próximo turno`, tem('Especialização em Combate') && corpo],
      ['queima', 'Disparo à Queima-Roupa', '+1 no ataque e no dano: alvo a até 9 m', tem('Disparo à Queima-Roupa') && a && dist(a)],
      ['rapido', 'Disparo Rápido', 'Um disparo a mais com o BBA mais alto; −2 em todos', tem('Disparo Rápido') && a && dist(a)],
      ['raio', 'Postura do Relâmpago', '−2 em todos e um ataque a mais com a arma da mão primária', sabe('Postura do Relâmpago') && corpo],
      ['fogo', 'Postura do Fogo', `+${Math.max(0, em('sab'))} no dano da mão primária e −2 na CA`, sabe('Postura do Fogo')],
      ['falcao', 'Kata do Falcão', `+${pas(sam, 6, 10)} nos ataques`, sam >= 2],
      ['tigre', 'Kata do Tigre', `+${2 * pas(sam, 6, 10)} no dano com armas`, sam >= 2],
      ['presa', 'Contra a Presa Jurada', `+${1 + (ca >= 3) + (ca >= 6) + (ca >= 9)} no ataque e no dano`, ca >= 1],
      ['espec', 'Especialização Marcial', 'Ação Bônus: mais um ataque com a mesma arma, sem a Força no dano', nv('Guerreiro') >= 5 && a],
      ['monge', 'Artista Marcial', 'Ação Bônus: um ataque desarmado (desarmado ou com armas de monge, sem armadura nem escudo)', nv('Monge') >= 1]
    ].filter(x => x[3]);
  }
  function conta(o) {
    const L = S.l.arm || [], a = L[o.a], vale = new Set(opcoes(o).filter(([k]) => o[k]).map(([k]) => k)), t = k => vale.has(k);
    const nats = (o.nat || []).map(i => ({ r: L[i], i })).filter(x => x.r && natural(x.r) && x.i !== o.a);
    const r = { l: [], ca: (t('def') ? 2 : 0) - (t('fogo') ? 2 : 0) + (t('espCombate') ? pod() : 0), notas: [] }; if (!a) return r;
    const eNat = natural(a), d = dist(a), B = bs(d ? 'bd' : 'bc', 0);
    let b = o.b === 'ponta' ? (dupla(a) ? a : null) : o.b != null && o.b !== '' ? L[o.b] : null; if (eNat || duasMaos(a) && b !== a || b && b !== a && (natural(b) || duasMaos(b))) b = null;
    const ponta = b === a, sam = nv('Samurai'), ed = tem('Empunhadura Dupla'), mestre = !!b && tem('Mestre do Escudo') && (escudo(a) || escudo(b));
    /* Tabela 8–2 */
    const lev = b ? ponta || leve(b) : nats.length > 0, duas = !eNat && (b || nats.length);
    const p1 = duas && !mestre ? -6 + (lev ? 2 : 0) + (ed ? 2 : 0) : 0, p2 = b && !mestre ? -10 + (lev ? 2 : 0) + (ed ? 6 : 0) : 0;
    const geral = (t('def') ? -4 : 0) + (t('rapido') ? -2 : 0) + (t('raio') ? -2 : 0) + (t('falcao') ? pas(sam, 6, 10) : 0) + (t('presa') ? 1 + (nv('Caçador') >= 3) + (nv('Caçador') >= 6) + (nv('Caçador') >= 9) : 0) + num(o.outro);
    const mil = r => dist(r) ? t('queima') ? 1 : 0 : (t('flanco') ? 2 : 0) - (t('pod') ? pod() : 0) - (t('espCombate') ? pod() : 0);   // só corpo a corpo
    const danoG = (t('tigre') ? 2 * pas(sam, 6, 10) : 0) + (t('presa') ? 1 + (nv('Caçador') >= 3) + (nv('Caçador') >= 6) + (nv('Caçador') >= 9) : 0);
    const fogo = t('fogo') ? Math.max(0, em('sab')) : 0;
    /* dano fixo de cada arma: Queima-Roupa e Especialização com Arma (a arma do Foco em Arma) */
    const fixo = r => (t('queima') && dist(r) ? 1 : 0) + (ehFoco(r) ? (tem('Especialização com Arma') ? 2 : 0) + (tem('Especialização com Arma Maior') ? 2 : 0) : 0);
    const critA = r => (S.l.tal || []).some(k => { const n = semAc(k && k.n || ''), m = n.match(/^critico aprimorado\s*[(:]\s*([^)]+)/); return m && semAc(r.n || '').includes(m[1].trim()); });
    const crit = tem('Duelismo') && !b && !nats.length && !eNat && !duasMaos(a) && !d ? 'crítico 19–20' : '';
    const poe = (r0, x) => r.l.push({ n: x.n || (r0.n || 'Arma').trim(), arma: r0, mao: x.mao, atk: x.atk, dano: x.dano ?? String(r0.d || '').trim(), dm: (x.dm || 0) + fixo(r0), nota: [x.nota, crit && x.mao === 'primária' ? crit : critA(r0) ? 'crítico 19–20' : ''].filter(Boolean).join(' · ') });
    if (eNat) {
      const todos = [{ r: a, i: +o.a }, ...nats], um = todos.length === 1 && !/[2-9]|garras|asas/.test(semAc(a.n || ''));
      todos.forEach(({ r: x }) => { const s = SEC.test(semAc((x.n || '') + ' ' + (x.p || ''))); poe(x, { mao: 'natural', atk: total(x) + geral + mil(x) - (s ? 5 : 0), dm: danoG + (t('pod') ? pod() * (s ? 1 : um ? 3 : 2) : 0), nota: um ? 'único ataque natural: 1,5 × a Força no dano' : s ? 'secundário: −5 e metade da Força no dano' : '' }); });
      return r;
    }
    const base = total(a) + p1 + geral + mil(a), dp = danoG + fogo + (t('pod') && !d ? pod() * (duasMaos(a) || o.dm && !b && !nats.length ? 3 : 2) : 0);
    const its = [0]; for (let k = 1; B >= 5 && B - 4 * k >= 1; k++) its.push(-4 * k);
    its.forEach((k, i) => poe(a, { mao: 'primária', atk: base + k, dm: dp, nota: i ? `${i + 1}º do BBA` : '' }));
    if (t('rapido')) r.l.splice(1, 0, { ...r.l[0], nota: 'Disparo Rápido' });
    if (t('raio')) { const q = Math.min(Math.max(1, em('sab')), Math.max(0, B)); poe(a, { mao: 'primária', atk: base - B + q, dm: dp, nota: `Relâmpago: BBA ${fm(q)}, Sabedoria (${fm(em('sab'))}) no lugar da Força no dano` }); }
    if (b) { const dt = ponta ? (String(a.p || '').match(/Dupla \(([^)]*)\)/i) || [])[1] || a.d : b.d;
      poe(b, { n: ponta ? (a.n || 'Arma').trim() + ' (outra ponta)' : null, mao: 'inábil', dano: String(dt || '').trim(), atk: total(b) + p2 + geral + mil(b), dm: danoG + (t('pod') && !dist(b) ? pod() : 0), nota: 'metade da Força no dano' }); }
    if (b) {
      const u = r.l[r.l.length - 1], inteira = tem('Corte Duplo') || /wakizashi/.test(semAc(b.n || '')); if (inteira) u.nota = u.nota.replace('metade da Força', 'Força inteira');
      if (tem('Empunhadura Dupla Aprimorada')) for (const k of B >= 9 ? [4, 8] : [4]) r.l.push({ ...u, atk: u.atk - k, nota: [`${k / 4 + 1}º da mão inábil`, u.nota].join(' · ') });
      if (tem('Defesa com Duas Armas') && !natural(b) && !escudo(b) && !escudo(a)) { r.ca += t('def') ? 2 : 1; r.notas.push('Defesa com Duas Armas: já na conta da CA desta rodada, como bônus de escudo.'); }
      if (mestre) r.notas.push('Mestre do Escudo: sem as penalidades de lutar com duas armas.');
    }
    if (d && tem('Disparos Múltiplos') && /\barco\b/.test(semAc(a.n || '')) && r.l[0]) { r.l[0].nota = [r.l[0].nota, 'duas flechas: se acertar, as duas causam dano'].filter(Boolean).join(' · '); }
    nats.forEach(({ r: x }) => poe(x, { mao: 'natural', atk: total(x) - 5 + geral + mil(x), dm: danoG + (t('pod') ? pod() : 0), nota: 'secundário: −5 e metade da Força no dano' }));
    if (t('espec')) poe(a, { mao: 'primária', atk: base, dm: dp, nota: 'Ação Bônus, sem a Força no dano' });
    if (t('monge')) { const m = nv('Monge'), g = L.find(x => x && /desarmado/.test(pl(x))) || { n: 'Golpe Desarmado', d: m >= 10 ? '2d6' : m >= 7 ? '1d10' : m >= 4 ? '1d8' : '1d6', p: 'Acuidade, Leve' }; poe(g, { mao: 'desarmado', atk: total(g) + p1 + geral + mil(g), dm: danoG + (t('pod') ? 2 * pod() : 0), nota: 'Ação Bônus' }); }
    if (duas && !mestre) r.notas.push(`Duas armas (Tabela 8–2): ${p1 ? '−' + -p1 : '0'} na primária${b ? ` e ${p2 ? '−' + -p2 : '0'} na inábil` : ''}${ed ? ', com Empunhadura Dupla' : ''}.`);
    return r;
  }

  /* ---------- janela ---------- */
  let o = {};
  const chave = 'ficha:atq';
  const le = () => { let g = {}; try { g = JSON.parse(localStorage[chave] || '{}'); } catch (e) { /* guardado estragado */ } o = g.id === S.id ? g : { id: S.id }; const A = armas(); if (!A.some(x => x.i === o.a)) o.a = (A.find(x => !natural(x.r)) || A[0] || {}).i; };
  const guarda = () => { o.id = S.id; const q = { a: o.a, b: o.b ?? '', nat: o.nat || [], n: ((S.l.arm || [])[o.a] || {}).n || '' }; if (!VER && JSON.stringify(q) !== JSON.stringify(S.atq || null)) { S.atq = q; save(); upd(); } try { localStorage[chave] = JSON.stringify(o); } catch (e) { /* sem espaço: só não lembra */ } };
  /* '1d8+3 Ct' com +2 vira '1d8 + 5 Ct' */
  const linhaDano = x => !x.dm ? x.dano : /^\s*\d*d\d+\s*([+\-−]\s*\d+)?(?!\s*[+\-−]?\s*\d*d)/i.test(x.dano) ? x.dano.replace(/^\s*(\d*d\d+)\s*([+\-−]\s*\d+)?/i, (_, d, m) => { const v = (m ? num(m.replace(/\s/g, '')) : 0) + x.dm; return d + (v ? ' ' + (v > 0 ? '+ ' : '− ') + Math.abs(v) : ''); }) : [x.dano, x.dm ? fm(x.dm) : ''].filter(Boolean).join(' ');
  function corpo() {
    const A = armas(), a = (S.l.arm || [])[o.a], ops = opcoes(o), nat = A.filter(x => natural(x.r) && x.i !== o.a), eNat = a && natural(a);
    const outras = a && !eNat && !duasMaos(a) ? A.filter(x => !natural(x.r) && !duasMaos(x.r) && (x.i !== o.a || nu(x.r.q) > 1)) : [];
    const c = conta(o), dis = VER && !VER.ed;
    return `<div class="g g2 atq-ar"><div><label>Mão primária</label><select data-atq="a">${A.map(x => `<option value="${x.i}"${x.i === o.a ? ' selected' : ''}>${esc(x.r.n || 'Arma')}</option>`).join('')}</select></div>
      <div><label>Mão inábil</label><select data-atq="b"${eNat || !outras.length && !dupla(a) ? ' disabled' : ''}><option value="">Nada (ou escudo)</option>${dupla(a) ? `<option value="ponta"${o.b === 'ponta' ? ' selected' : ''}>A outra ponta da arma</option>` : ''}${outras.map(x => `<option value="${x.i}"${String(o.b) === String(x.i) ? ' selected' : ''}>${esc(x.r.n || 'Arma')}${leve(x.r) ? ' (leve)' : ''}</option>`).join('')}</select></div></div>
      ${nat.length ? `<label class="atq-t">Ataques naturais junto</label><div class="ch">${nat.map(x => `<button type="button" class="${(o.nat || []).includes(x.i) ? 'on' : ''}" data-atqn="${x.i}">${esc(x.r.n)}</button>`).join('')}</div>` : ''}
      <div class="atq-ops">${ops.map(([k, n, tx]) => `<label class="${o[k] ? 'on' : ''}"><input type="checkbox" data-atqo="${k}"${o[k] ? ' checked' : ''}>${HabIco.um(n === 'Flanqueando' ? 'Flanquear' : n === 'Contra a Presa Jurada' ? 'Presa Jurada' : n)}<span><b>${esc(n)}</b><small>${esc(tx)}</small></span></label>`).join('')}
        ${a && !eNat && !dist(a) && !duasMaos(a) && tem('Ataque Poderoso') && o.pod && (o.b ?? '') === '' && !(o.nat || []).length ? `<label class="${o.dm ? 'on' : ''}"><input type="checkbox" data-atqo="dm"${o.dm ? ' checked' : ''}><span><b>Empunhando com as duas mãos</b><small>O bônus de dano do Ataque Poderoso aumenta em 50%</small></span></label>` : ''}</div>
      <div class="atq-out"><label>Outro bônus ou penalidade</label><input ${NM} data-atq="outro" value="${esc(o.outro ?? '')}" placeholder="0"></div>
      ${tem('Foco em Arma') && !S.fa ? '<p class="nt">Foco em Arma: escolha a arma em Habilidades e recursos para o +1 entrar sozinho.</p>' : ''}
      <h3 class="atq-h">${c.l.length} ${c.l.length === 1 ? 'ataque' : 'ataques'} nesta rodada${c.ca ? ` <span>CA ${c.ca > 0 ? '+' : '−'}${Math.abs(c.ca)}</span>` : ''}</h3>
      <div class="atq-l">${c.l.map((x, i) => `<button type="button" data-atqr="${i}"${dis ? ' disabled' : ''}><i>${i + 1}</i>${Itens.quadro('arm', x.arma)}<span><b>${esc(x.n)}</b><small>${esc([linhaDano(x), x.mao === 'inábil' ? 'mão inábil' : x.mao === 'natural' ? 'natural' : '', x.nota].filter(Boolean).join(' · '))}</small></span><em>${fm(x.atk)}</em></button>`).join('')}</div>
      ${c.notas.map(n => `<p class="nt">${esc(n)}</p>`).join('')}
      <p class="nt">Toque num ataque para rolar. ${c.l.length > 1 ? 'Usa a Ação Padrão e a Ação de Movimento; de movimento, só o Passo de Ajuste. Depois do primeiro ataque, dá para trocar os outros pelo movimento. Do BBA, do maior para o menor; a mão inábil pode vir antes.' : 'Um ataque só: basta a Ação Padrão.'}</p>
      ${o.def && !dis ? '<button type="button" class="btn o" data-atqdef style="width:100%">Marcar Lutar na Defensiva na ficha (1 rodada)</button>' : ''}`;
  }
  function abrir() {
    if (!armas().length) return tt('Ponha uma arma na ficha primeiro.');
    le(); const w = modal(`<h2 class="titulo">Ataque Total</h2><div id="atqx">${corpo()}</div><button class="btn o lg" data-fecha style="margin-top:10px">Fechar</button>`), x = w.querySelector('#atqx');
    w.classList.add('atq');
    const refaz = () => { guarda(); x.innerHTML = corpo(); };
    x.addEventListener('change', e => { const d = e.target.dataset; if (d.atq === 'a') { o.a = +e.target.value; o.b = ''; } else if (d.atq === 'b') o.b = e.target.value === '' || e.target.value === 'ponta' ? e.target.value : +e.target.value; else if (d.atq === 'outro') { o.outro = e.target.value; guarda(); depoisToque(() => comFoco(x, () => { x.innerHTML = corpo(); })); return; } else if (d.atqo) o[d.atqo] = e.target.checked ? 1 : 0; else return; refaz(); });
    x.addEventListener('click', e => {
      const n = e.target.closest('[data-atqn]'); if (n) { const i = +n.dataset.atqn; o.nat = (o.nat || []).includes(i) ? o.nat.filter(k => k !== i) : [...(o.nat || []), i]; refaz(); return; }
      if (e.target.closest('[data-atqdef]')) { const s = S.ss || (S.ss = {}); s.mag = (s.mag || []).filter(m => m.n !== 'Lutar na Defensiva'); s.mag.push({ n: 'Lutar na Defensiva', r: 1 }); save(); upd(); fecharModal(); tt('Lutar na Defensiva marcado: +2 na CA e −4 nos ataques por 1 rodada.'); return; }
      const r = e.target.closest('[data-atqr]'); if (r) { const c = conta(o).l[+r.dataset.atqr]; if (c && window.Rolagem) Rolagem.ataque(c.n, c.atk, c.dano, c.dm, `${+r.dataset.atqr + 1}º ataque`); }
    });
  }
  /* a lista que vai com a ficha (S.tot.at) para o mapa: as armas da última escolha (S.atq), sem as opções da rodada */
  function lista() {
    const A = armas(), q = S.atq || {}; if (!A.length) return [];
    const a = A.some(x => x.i === q.a && (x.r.n || '') === q.n) ? q.a : (A.find(x => !natural(x.r)) || A[0]).i;
    return conta({ a, b: a === q.a ? q.b : '', nat: a === q.a ? q.nat : [] }).l.map(x => ({ i: A.findIndex(y => y.r === x.arma), n: x.n, a: x.atk, d: linhaDano(x), nota: x.nota, ...(x.mao === 'inábil' ? { m: 1 } : {}) }));
  }
  return { abrir, conta, lista, tem, opcoes: () => { le(); return opcoes(o); } };
})();
