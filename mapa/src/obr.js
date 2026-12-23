/* Mapa próprio · anfitrião da extensão Almas Impuras. Implementação nossa das funções que ela chama (o outro lado é obr-sdk.js).
   Guarda os itens locais (desenhos da extensão, só deste aparelho), menus, ferramentas e avisos; a cena vem da "porta":
     itens (lista no formato da extensão) · grava([[id, item|null]]) · sel · poeSel(ids) · papel · eu · nome · dpi · escala · cena · sala · jogadores · ui{}
   O mapa entrega a porta em extensao.js; os testes da extensão usam uma porta de memória (ferramentas/obr-teste.js). */
globalThis.criaObr = function (porta) {
  // cópia sem duplicar textos (os programas dos efeitos são grandes e vão a cada quadro)
  const copia = o => { if (o === null || typeof o !== 'object') return o; if (Array.isArray(o)) { const n = new Array(o.length); for (let i = 0; i < o.length; i++) n[i] = copia(o[i]); return n; } const n = {}; for (const k in o) if (o[k] !== undefined && typeof o[k] !== 'function') n[k] = copia(o[k]); return n; };
  const igual = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return a !== a && b !== b; const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) { const t = new Set(ka.concat(kb)); for (const k of t) if (!igual(a[k], b[k])) return false; return true; } for (const k of ka) if (!igual(a[k], b[k])) return false; return true; };
  const filtra = (l, f) => { if (!f) return l.slice(); if (typeof f === 'function') return l.filter(f); const s = new Set(f.map(x => typeof x === 'string' ? x : x.id)); return l.filter(i => s.has(i.id)); };
  const ouv = {}, mudaLocal = new Set();
  const H = {
    locais: [], menus: [], ferramentas: {}, modos: {}, acoesF: {}, ferrAtiva: null, modoAtivo: undefined, previa: null, ouv, copia, igual, filtra, versao: 0,
    ouve(k, f, dono) { f.dono = dono; (ouv[k] = ouv[k] || []).push(f); return () => { ouv[k] = ouv[k].filter(x => x !== f); }; },
    emite(k, v) { for (const f of (ouv[k] || []).slice()) try { f(v); } catch (e) { console.error(e); } },
    /* página fechada: o que ela ouvia vai embora junto */
    solta(dono) { for (const k in ouv) ouv[k] = ouv[k].filter(f => f.dono !== dono); },
    lista: k => k === 'locais' ? H.locais : H.itens,
    /* troca itens já existentes. Os que não mudaram ficam de fora: sem aviso, sem desfazer */
    atualiza(k, lista) {
      const l = H.lista(k), antes = new Map(l.map(i => [i.id, i])), novos = [];
      for (const d of lista) { const a = antes.get(d.id); if (!a || igual(a, d)) continue; const n = copia(d); if (a.commands && igual(a.commands, n.commands)) n.commands = a.commands; n.lastModified = new Date().toISOString(); n.lastModifiedUserId = H.eu; novos.push([d.id, n]); }
      if (!novos.length) return; if (k !== 'locais') return H.grava(novos);
      const m = new Map(novos); H.locais = l.map(i => m.get(i.id) || i); H.mudouLocal();
    },
    adiciona(k, lista) { const n = lista.map(i => { const c = copia(i); c.createdUserId = c.createdUserId || H.eu; return c; }); if (k !== 'locais') return H.grava(n.map(i => [i.id, i])); const s = new Set(n.map(i => i.id)); H.locais = H.locais.filter(i => !s.has(i.id)).concat(n); H.mudouLocal(); },
    apaga(k, ids) { const s = new Set(ids); if (k !== 'locais') return H.grava(H.itens.filter(i => s.has(i.id)).map(i => [i.id, null])); const n = H.locais.length; H.locais = H.locais.filter(i => !s.has(i.id)); if (n !== H.locais.length) H.mudouLocal(); },
    mudouLocal() { H.versao++; H.ui?.redesenha?.(); H.emite('locais', H.locais); },
    /* o token andou ou sumiu: os desenhos presos nele vão junto (como faz quem prende um item em outro) */
    acompanha(pares) {
      let mexeu = false; const de = new Map(pares.map(p => [p[0], p]));
      const l = []; for (const i of H.locais) { const p = i.attachedTo && de.get(i.attachedTo); if (!p) { l.push(i); continue; } const sem = i.disableAttachmentBehavior || []; if (!p[2]) { if (sem.includes('DELETE')) l.push(i); else mexeu = true; continue; } const dx = p[2].x - p[1].x, dy = p[2].y - p[1].y; if ((!dx && !dy) || sem.includes('POSITION')) { l.push(i); continue; } mexeu = true; l.push({ ...i, position: { x: i.position.x + dx, y: i.position.y + dy } }); }
      if (mexeu) { H.locais = l; H.versao++; }
    },
    avisaJogador() { H.emite('player', H.jogador()); },
    jogador: () => ({ id: H.eu, connectionId: H.conexao || 'eu', role: H.papel, name: H.nome, selection: H.sel.slice(), color: H.cor || '#d8b25a', syncView: false, metadata: {} }),
    /* filtros de menu e ferramenta */
    chave: (o, k) => { for (const p of [].concat(k)) { if (o == null) return undefined; o = o[p]; } return o; },
    bate(o, l) { let r = null, junta = '&&'; for (const f of l) { const v = H.chave(o, f.key), w = f.value, op = f.operator || '==', b = op === '!=' ? v != w : op === '>' ? v > w : op === '<' ? v < w : op === '>=' ? v >= w : op === '<=' ? v <= w : v == w; r = r === null ? b : junta === '||' ? r || b : r && b; junta = f.coordinator || '&&'; } return r === null ? true : r; },
    iconeMenu(m, sel) { return m.icons.find(({ filter: f }) => { if (!f) return sel.length > 0; const n = sel.length; if (n < (f.min ?? 1) || (f.max !== undefined && n > f.max)) return false; if (f.roles && !f.roles.includes(H.papel)) return false; if (f.permissions && H.papel !== 'GM' && !sel.every(i => H.sel.length && (H.podeMexer?.(i) ?? true))) return false; return (!f.every || sel.every(i => H.bate(i, f.every))) && (!f.some || sel.some(i => H.bate(i, f.some))); }); },
    iconeFerr(o) { return o.icons.find(({ filter: f }) => !f || ((!f.activeTools || f.activeTools.includes(H.ferrAtiva)) && (!f.activeModes || f.activeModes.includes(H.modoAtivo)) && (!f.roles || f.roles.includes(H.papel)))); },
    contexto: () => ({ activeTool: H.ferrAtiva, activeMode: H.modoAtivo, metadata: {} }),
    chama(nome, ev) { const m = H.modos[H.modoAtivo]; if (!m || !m[nome]) return undefined; try { return m[nome](H.contexto(), ev); } catch (e) { console.error(e); } },
    async ativa(id, modo) {
      if (H.modoAtivo && (id !== H.ferrAtiva || modo !== undefined)) H.chama('onDeactivate');
      H.ferrAtiva = id; const t = H.ferramentas[id]; H.modoAtivo = modo || t?.defaultMode; if (!H.modoAtivo && t) H.modoAtivo = Object.keys(H.modos).find(k => H.modos[k].icons.some(i => i.filter?.activeTools?.includes(id)));
      H.chama('onActivate'); H.ui?.ferramenta?.(id); H.emite('ferr', id);
    },
    interage(itens) { let vivos = copia(itens); const mostra = () => { H.previa = vivos; H.ui?.previa?.(vivos); }; mostra(); const meus = () => H.previa === vivos; return [fn => { fn(vivos); if (meus()) mostra(); return vivos; }, () => { if (meus()) { H.previa = null; H.ui?.previa?.(null); } }]; }
  };
  Object.defineProperties(H, Object.getOwnPropertyDescriptors(porta)); return H;
};
