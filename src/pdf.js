/* Exportar ficha em PDF (A4, texto de verdade, não imagem): pergaminho com moldura carmesim e fios de ouro, as fontes da ficha
   (Marcellus e Montserrat, em fontes/pdf) e tudo o que está preenchido, na ordem da ficha. Os totais calculados (modificadores,
   perícias, BBA, salvaguardas, CD) são lidos da própria ficha na tela, então saem iguais ao que o jogador vê.
   jsPDF (jspdf.umd.min.js, na raiz) e as fontes só carregam na primeira exportação.
   Site e Windows: baixa o arquivo. Android: grava no cache (@capacitor/filesystem) e abre o compartilhar (salvar, Drive, WhatsApp...). */
(function () {
  'use strict';
  let lib = null, fontes = null;
  const carregaScript = src => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  async function prepara() {
    if (!lib) { if (!window.jspdf) await carregaScript('jspdf.umd.min.js'); lib = window.jspdf.jsPDF; }
    if (!fontes) fontes = await Promise.all(['marcellus', 'montserrat', 'montserrat-b'].map(n => fetch('fontes/pdf/' + n + '.ttf').then(r => { if (!r.ok) throw new Error('fonte'); return r.arrayBuffer(); }).then(b64)));
  }

  // cores do grimório
  const C = { papel: [248, 241, 226], tinta: [42, 24, 18], fraca: [120, 96, 80], carmesim: [122, 20, 36], ouro: [184, 134, 44], ouroEsc: [138, 90, 28], linha: [214, 196, 160], faixa: [240, 229, 206] };
  const W = 210, H = 297, M = 15, X1 = W - M, LARG = W - 2 * M;

  function gerar() {
    const doc = new lib({ unit: 'mm', format: 'a4', compress: true });
    [['marcellus', 'Marcellus', 'normal'], ['montserrat', 'Montserrat', 'normal'], ['montserrat-b', 'Montserrat', 'bold']].forEach(([f, n, e], i) => { doc.addFileToVFS(f + '.ttf', fontes[i]); doc.addFont(f + '.ttf', n, e); });
    const cor = (c, tipo) => tipo === 'f' ? doc.setFillColor(...c) : tipo === 'd' ? doc.setDrawColor(...c) : doc.setTextColor(...c);
    const fonte = (n, tam, e) => { doc.setFont(n, e || 'normal'); doc.setFontSize(tam); };
    const txt = v => v == null ? '' : String(v).trim();
    const val = k => txt(S.f[k]);
    const tela = id => { const e = document.getElementById(id); return e ? txt(e.textContent) : ''; };
    let y = 0, pag = 0;

    // ---- página: fundo de pergaminho, moldura dupla e losangos nos cantos ----
    function novaPagina() {
      const ft = pag && doc.getFont(), tm = pag && doc.getFontSize(), ct = pag && doc.getTextColor();   // o texto que continua na outra página segue com a letra dele
      if (pag) doc.addPage();
      pag++;
      cor(C.papel, 'f'); doc.rect(0, 0, W, H, 'F');
      cor(C.carmesim, 'd'); doc.setLineWidth(0.9); doc.rect(7, 7, W - 14, H - 14);
      cor(C.ouro, 'd'); doc.setLineWidth(0.3); doc.rect(9, 9, W - 18, H - 18);
      [[9, 9], [W - 9, 9], [9, H - 9], [W - 9, H - 9]].forEach(([x, yy]) => losango(x, yy, 2.2, C.ouro));
      fonte('Montserrat', 6.5); cor(C.fraca);
      doc.text(`${nomeDe(S)} · Almas Impuras 2e`, M, H - 11.5); doc.text(`${pag}`, X1, H - 11.5, { align: 'right' });
      if (pag > 1) { doc.setFont(ft.fontName, ft.fontStyle); doc.setFontSize(tm); doc.setTextColor(ct); }
      y = M + 2;
    }
    function losango(x, yy, r, c) { cor(c, 'f'); doc.lines([[r, r], [-r, r], [-r, -r], [r, -r]], x, yy - r, [1, 1], 'F', true); }
    const precisa = h => { if (y + h > H - 18) novaPagina(); };

    // ---- título de seção: nome carmesim e um fio de ouro até a margem ----
    function secao(t) {
      precisa(16);
      y += 3;
      fonte('Marcellus', 13); cor(C.carmesim); doc.text(t.toUpperCase(), M, y + 4.5, { charSpace: 0.4 });
      const w = doc.getTextWidth(t.toUpperCase()) + t.length * 0.4 + 3;
      cor(C.ouro, 'd'); doc.setLineWidth(0.35); doc.line(M + w, y + 3, X1 - 4, y + 3); losango(X1 - 2, y + 3, 1.3, C.ouro);
      y += 9;
    }
    // ---- campos: rótulo pequeno em ouro escuro, valor embaixo e uma linha clara ----
    function campos(lista, cols) {
      lista = lista.filter(Boolean);
      const gap = 4, cw = (LARG - gap * (cols - 1)) / cols;
      for (let i = 0; i < lista.length; i += cols) {
        const linha = lista.slice(i, i + cols);
        fonte('Montserrat', 9.5);
        const alturas = linha.map(([, v, span]) => doc.splitTextToSize(txt(v) || ' ', cw * (span || 1) + gap * ((span || 1) - 1)).length);
        const h = 5 + Math.max(...alturas) * 4.1 + 2.5;
        precisa(h);
        let x = M;
        linha.forEach(([r, v, span]) => {
          const w = cw * (span || 1) + gap * ((span || 1) - 1);
          fonte('Montserrat', 6.3, 'bold'); cor(C.ouroEsc); doc.text(r.toUpperCase(), x, y + 2.5, { charSpace: 0.25 });
          fonte('Montserrat', 9.5); cor(C.tinta); doc.text(doc.splitTextToSize(txt(v), w), x, y + 7);
          cor(C.linha, 'd'); doc.setLineWidth(0.25); doc.line(x, y + h - 1.5, x + w, y + h - 1.5);
          x += w + gap;
        });
        y += h + 1;
      }
    }
    // ---- tabela: cabeçalho carmesim, linhas alternadas ----
    function tabela(cab, larg, linhas, opc) {
      opc = opc || {};
      const tot = larg.reduce((a, b) => a + b, 0), ws = larg.map(l => l / tot * LARG), tam = opc.tam || 8.6;
      const cabecalho = () => {
        cor(C.carmesim, 'f'); doc.rect(M, y, LARG, 6, 'F');
        fonte('Montserrat', 6.6, 'bold'); cor(C.papel);
        let x = M; cab.forEach((c, i) => { doc.text(c.toUpperCase(), i && opc.dir && opc.dir[i] ? x + ws[i] - 1.6 : x + 1.6, y + 4.1, { align: i && opc.dir && opc.dir[i] ? 'right' : 'left', charSpace: 0.2 }); x += ws[i]; });
        y += 6;
      };
      precisa(14); cabecalho();
      linhas.forEach((l, k) => {
        fonte('Montserrat', tam);
        const partes = l.map((c, i) => doc.splitTextToSize(txt(c), ws[i] - 3.2)), h = Math.max(...partes.map(p => p.length)) * (tam * 0.42) + 2.8;
        if (y + h > H - 18) { novaPagina(); cabecalho(); }
        if (k % 2) { cor(C.faixa, 'f'); doc.rect(M, y, LARG, h, 'F'); }
        let x = M;
        partes.forEach((p, i) => {
          const negrito = opc.neg && opc.neg[i];
          fonte('Montserrat', tam, negrito ? 'bold' : 'normal'); cor(negrito ? C.carmesim : C.tinta);
          const dir = i && opc.dir && opc.dir[i];
          doc.text(p, dir ? x + ws[i] - 1.6 : x + 1.6, y + tam * 0.42 + 0.6, { align: dir ? 'right' : 'left' });
          x += ws[i];
        });
        y += h;
      });
      cor(C.ouro, 'd'); doc.setLineWidth(0.3); doc.line(M, y, X1, y);
      y += 3;
    }
    // ---- texto corrido (com quebra de página no meio) ----
    function paragrafo(t, tam) {
      tam = tam || 9.3;
      fonte('Montserrat', tam); cor(C.tinta);
      txt(t).replace(/\*\*([^*]+)\*\*/g, '$1').split(/\n/).forEach(par => {
        const ls = doc.splitTextToSize(par || ' ', LARG), lh = tam * 0.43;
        ls.forEach(l => { precisa(lh + 1); doc.text(l, M, y + lh); y += lh; });
        y += 1.2;
      });
      y += 1.5;
    }

    // ================= página 1: cabeçalho =================
    novaPagina();
    const temFoto = !!S.foto && fotoPronta;
    fonte('Montserrat', 7, 'bold'); cor(C.ouro); doc.text('ALMAS IMPURAS · FICHA DE PERSONAGEM', M, y + 3, { charSpace: 0.9 });
    const largNome = temFoto ? LARG - 40 : LARG;
    fonte('Marcellus', 25); cor(C.carmesim);
    const nl = doc.splitTextToSize(nomeDe(S), largNome); doc.text(nl, M, y + 13);
    let yy = y + 13 + (nl.length - 1) * 9.5;
    const sub = [val('raca'), val('orig'), classesDe(S), tela('ntl') ? 'Nível ' + tela('ntl') : ''].filter(Boolean).join('  ·  ');
    fonte('Montserrat', 9.5); cor(C.fraca); const sl = doc.splitTextToSize(sub, largNome); doc.text(sl, M, yy + 6.5); yy += 6.5 + (sl.length - 1) * 4.2;
    if (temFoto) {
      const r = 16, cx = X1 - r - 1, cy = y + 16;
      doc.addImage(fotoPronta, 'JPEG', cx - r, cy - r, 2 * r, 2 * r);
      cor(C.ouro, 'd'); doc.setLineWidth(1.1); doc.circle(cx, cy, r + 0.5); cor(C.carmesim, 'd'); doc.setLineWidth(0.4); doc.circle(cx, cy, r + 1.6);
      yy = Math.max(yy, cy + r + 2);
    }
    y = yy + 4;
    cor(C.ouro, 'd'); doc.setLineWidth(0.5); doc.line(M, y, X1, y); losango(W / 2, y, 1.6, C.carmesim); y += 4;

    secao('Personagem');
    campos([['Alinhamento', val('alin')], ['Divindade', val('div')], ['Tamanho', val('tam')], ['Mana primordial', val('mana')],
      ['Idiomas', val('idi'), 2], ['Raça', val('raca')], ['Origem', val('orig')]], 4);
    const apar = [['Idade', 'idade'], ['Sexo', 'sexo'], ['Altura', 'alt'], ['Peso', 'peso'], ['Olhos', 'olhos'], ['Cabelo', 'cab'], ['Pele', 'pele']].filter(([, k]) => val(k)).map(([r, k]) => [r, val(k)]);
    if (apar.length) campos(apar, 4);

    secao('Vida, Mana, Defesa e Outros');
    const par = (a, b) => [val(a), val(b)].some(Boolean) ? `${val(a) || '—'} / ${val(b) || '—'}` : '';
    campos([['PV (atuais / máx.)', par('pv', 'pvm')], ['PV temporários', val('pvt')], ['Dano por contusão', val('dc')], ['Classe de armadura', val('ca')],
      ['PM (atuais / máx.)', par('pm', 'pmm')], ['PM temporários', val('pmt')], ['Iniciativa', val('ini')], ['Deslocamento', val('desl')],
      ['Percepção passiva', tela('pp')], ['Fluxo elemental passivo', tela('fp')]], 4);

    // ---- atributos: seis quadros com valor grande e o modificador num selo ----
    secao('Atributos');
    precisa(27);
    const aw = (LARG - 5 * 3) / 6;
    AT.forEach(([k, n], i) => {
      const x = M + i * (aw + 3), t = val(k + '_t');
      cor(C.faixa, 'f'); cor(C.ouro, 'd'); doc.setLineWidth(0.4); doc.roundedRect(x, y, aw, 23, 1.6, 1.6, 'FD');
      fonte('Montserrat', 6.3, 'bold'); cor(C.ouroEsc); doc.text(n.toUpperCase(), x + aw / 2, y + 4, { align: 'center', charSpace: 0.2 });
      fonte('Marcellus', 17); cor(C.tinta); doc.text(val(k) || '—', x + aw / 2, y + 12, { align: 'center' });
      cor(C.carmesim, 'f'); doc.roundedRect(x + aw / 2 - 6, y + 14.6, 12, 5.6, 2.8, 2.8, 'F');
      fonte('Montserrat', 8.5, 'bold'); cor(C.papel); doc.text(tela('m_' + k) || '+0', x + aw / 2, y + 18.6, { align: 'center' });
      if (t) { fonte('Montserrat', 6); cor(C.fraca); doc.text('temp. ' + t, x + aw / 2, y + 22.3, { align: 'center' }); }
    });
    y += 27;

    const cls = (S.cls || []).filter(c => c.n);
    if (cls.length) {
      secao('Classes e níveis');
      tabela(['Classe', 'Nível'], [5, 1], cls.map(c => [c.n === 'Outra' ? (c.o || 'Outra') : c.n, Math.floor(nu(c.l)) || '']), { dir: [0, 1], neg: [1, 0] });
      const cs = tela('csm'); if (cs) paragrafo(cs, 8.3);
    }

    // ---- perícias: duas colunas; as treinadas/de classe ganham um losango ----
    // a tabela de perícias não começa no pé da página: se ela (≈ metade das perícias por coluna) não cabe, vai inteira para a próxima
    if (y + 60 + Math.ceil(SK.length / 2) * 5.1 > H - 18) novaPagina();
    secao('Perícias');
    campos([['Graduações das classes', tela('gr_c')], ['Extras', String(nu(val('gr_x')) + grHum() || '')], ['Gastas', tela('gr_g')], ['Restantes', tela('gr_r')]], 4);
    const pers = SK.map(([n, a, t], i) => ({ n: n.endsWith('|') ? n.slice(0, -1) + (val('sn' + i) ? ' (' + val('sn' + i) + ')' : '') : n + (t ? '*' : ''), a: a.toUpperCase(), cl: !!S.pr['sk_' + i], g: val('sg' + i), o: val('so' + i), tot: tela('s_' + i) }));
    const meio = Math.ceil(pers.length / 2), lh = 5.1, colW = (LARG - 6) / 2;
    const cabP = (x) => { cor(C.carmesim, 'f'); doc.rect(x, y, colW, 5.5, 'F'); fonte('Montserrat', 6.2, 'bold'); cor(C.papel);
      doc.text('PERÍCIA', x + 5, y + 3.8); doc.text('GRAD.', x + colW - 27, y + 3.8, { align: 'right' }); doc.text('OUTROS', x + colW - 14, y + 3.8, { align: 'right' }); doc.text('TOTAL', x + colW - 1.5, y + 3.8, { align: 'right' }); };
    let i0 = 0;
    while (i0 < meio) {
      precisa(12);
      const cabe = Math.max(1, Math.min(meio - i0, Math.floor((H - 18 - y - 6) / lh)));
      cabP(M); cabP(M + colW + 6); y += 5.5;
      for (let k = 0; k < cabe; k++) {
        [pers[i0 + k], pers[i0 + k + meio]].forEach((p, c) => {
          if (!p) return;
          const x = M + c * (colW + 6);
          if (k % 2) { cor(C.faixa, 'f'); doc.rect(x, y, colW, lh, 'F'); }
          if (p.cl) losango(x + 2.2, y + lh / 2, 1.2, C.carmesim); else { cor(C.linha, 'd'); doc.setLineWidth(0.25); doc.circle(x + 2.2, y + lh / 2, 0.9); }
          fonte('Montserrat', 7.8); cor(C.tinta); doc.text(doc.splitTextToSize(p.n, colW - 40)[0], x + 5, y + 3.6);
          const nw = doc.getTextWidth(doc.splitTextToSize(p.n, colW - 40)[0]);
          fonte('Montserrat', 5.6, 'bold'); cor(C.fraca); doc.text(p.a, x + 6 + nw, y + 3.6);
          fonte('Montserrat', 7.8); cor(C.tinta); doc.text(p.g, x + colW - 27, y + 3.6, { align: 'right' }); doc.text(p.o, x + colW - 14, y + 3.6, { align: 'right' });
          fonte('Montserrat', 8.2, 'bold'); cor(C.carmesim); doc.text(p.tot, x + colW - 1.5, y + 3.6, { align: 'right' });
        });
        y += lh;
      }
      i0 += cabe;
      y += 2;
    }
    precisa(5); losango(M + 2.2, y + 1.6, 1.2, C.carmesim); fonte('Montserrat', 6.6); cor(C.fraca); doc.text('perícia de classe      * só pode ser usada com treino', M + 5, y + 2.5); y += 6;

    secao('Bônus base de ataque');
    tabela(['', 'BBA', 'Atrib.', 'Mágico', 'Outros', 'Total'], [2.2, 1, 1, 1, 1, 1], BB.map(([n, a, p]) => [n, val(p + '_b'), a ? tela(p + '_a') : val(p + '_a'), val(p + '_m'), val(p + '_o'), tela(p + '_t')]),
      { dir: [0, 1, 1, 1, 1, 1], neg: [0, 0, 0, 0, 0, 1] });
    secao('Salvaguardas');
    tabela(['', 'Base', 'Atrib.', 'Mágico', 'Outros', 'Total'], [2.2, 1, 1, 1, 1, 1], SV.map(([n, a, p]) => [n, val(p + '_b') || tela(p + '_b'), tela(p + '_a'), val(p + '_m'), val(p + '_o'), tela(p + '_t')]),
      { dir: [0, 1, 1, 1, 1, 1], neg: [0, 0, 0, 0, 0, 1] });

    const L = k => (S.l && S.l[k]) || [];
    const local = (k, r) => SPN[locDe(k, r)] || '';
    if (L('arm').length) {
      secao('Armas');
      tabela(['Arma', 'Ataque', 'Dano', 'Crítico', 'Alcance', 'Propriedades', 'Local'], [3, 1.2, 1.3, 1.2, 1.4, 3, 1.2],
        L('arm').map(r => [r.n, txt(r.b) || fm(ataqueAuto(r)), r.d, r.c, r.a, [r.p, txt(r.k) ? 'custo ' + r.k : '', txt(r.e) ? r.e + ' esp.' : '', ...Itens.magias(r).map(m => m.n)].filter(Boolean).join(' · '), local('arm', r)]), { neg: [1] });
    }
    if (L('arv').length) {
      secao('Armaduras e itens de proteção');
      tabela(['Item', 'CA', 'Des. máx.', 'For. mín.', 'Penal.', 'Desloc.', 'Propriedades', 'Local'], [3, 0.8, 1, 1, 0.9, 1, 2.6, 1.1],
        L('arv').map(r => [r.n, r.c, r.m, r.f, r.x, r.l, [r.p, txt(r.k) ? 'custo ' + r.k : '', txt(r.e) ? r.e + ' esp.' : '', ...Itens.magias(r).map(m => m.n)].filter(Boolean).join(' · '), local('arv', r)]), { neg: [1] });
    }
    const moedas = [['Platina (pp)', 'mo_pp'], ['Ouro (po)', 'mo_po'], ['Prata (pa)', 'mo_pa'], ['Cobre (pc)', 'mo_pc']];
    if (L('eq').length || moedas.some(([, k]) => val(k))) {
      secao('Equipamentos');
      campos(moedas.map(([r, k]) => [r, val(k)]), 4);
      if (L('eq').length) tabela(['Item', 'Qtd.', 'Espaços (cada)', 'Local'], [5, 1, 1.4, 1.3], L('eq').map(r => [Flechas.total(r)?r.n+' · '+Flechas.resumo(r):[r.n,...Itens.magias(r).map(m=>m.n)].filter(Boolean).join(' · '), txt(r.q) || '1', Flechas.tipo(r)?'0,5 / 10':Flechas.aljava(r)?nfm(espDe('eq',r)):r.e, local('eq', r)]), { dir: [0, 1, 1, 0] });
      const esp = SPC.map(([k, n]) => tela('u_' + k) ? n + ': ' + tela('u_' + k) : '').filter(Boolean).join('   ·   ');
      if (esp) paragrafo('Espaços usados  —  ' + esp, 8.3);
    }

    // ---- magias: conjuração, CDs e as conhecidas ----
    const kn = magTodas().filter(s => (S.known || []).includes(s.n)).sort((a, b) => CATS.indexOf(a.c) - CATS.indexOf(b.c) || a.n.localeCompare(b.n, 'pt'));
    if (kn.length || val('conj') || val('cd_o')) {
      secao('Magias');
      const atConj = (AT.find(([k]) => k === val('conj')) || [, 'Automático'])[1];
      campos([['Atributo de conjuração', atConj], ['Mod.', tela('cj_m')], ['Outros', val('cd_o')], ['CD base', tela('cd')]], 4);
      { const c = Regras.concentracao(); campos([['Teste de Concentração', fm(c.t)], ['Para manter uma magia', fm(c.m)]], 2); }
      campos([...Object.keys(CATB).map(c => ['CD ' + c, tela('cd_' + CATB[c])]), ], 6);
      if (kn.length) tabela(['Magia', 'Elemento', 'Categoria', 'Custo', 'Tempo', 'CD'], [2.6, 1.3, 1.2, 1.5, 1.7, 0.6],
        kn.map(s => { const cd = cdDe(s.c); return [s.n, s.e, s.c, s.p, s.t, cd != null ? cd : '']; }), { neg: [1], dir: [0, 0, 0, 0, 0, 1] });
    }
    // ---- Foco Elemental (só com Elementar) ----
    const fo = nvEl() ? focoM() : [];
    if (fo.length) {
      secao('Foco Elemental');
      campos([['Categorias usadas', focoUso() + ' / ' + nvEl()]], 2);
      tabela(['Magia', 'Elemento', 'Categoria', 'Custo', 'Tempo', 'CD'], [2.6, 1.3, 1.2, 1.5, 1.7, 0.6],
        fo.map(s => { const cd = cdDe(s.c); return [s.n, s.e, s.c, s.p, s.t, cd != null ? cd : '']; }), { neg: [1], dir: [0, 0, 0, 0, 0, 1] });
    }

    for(const grupo of window.Usos?.aprendidas()||[]){
      secao(grupo.titulo+' · '+grupo.classe);
      for(const n of new Set(grupo.ativos)){
        const qt=grupo.ativos.filter(nome=>nome===n).length;
        paragrafo(n+(qt>1?' ×'+qt:'')+' — '+grupo.opcoes.find(o=>o.n===n).d,8.8);
      }
    }
    const tal = L('tal');
    if (tal.length || val('talentos')) {
      secao('Talentos');
      tal.forEach(t => {
        precisa(12);
        fonte('Marcellus', 11); cor(C.carmesim); doc.text(txt(t.n) || 'Talento', M, y + 4);
        const meta = [t.c, txt(t.pre) ? 'Pré-requisito: ' + t.pre : ''].filter(Boolean).join('  ·  ');
        if (meta) { const w = doc.getTextWidth(txt(t.n) || 'Talento'); fonte('Montserrat', 7); cor(C.ouroEsc); doc.text(doc.splitTextToSize(meta, LARG - w - 4)[0], M + w + 3, y + 4); }
        y += 6.5;
        if (txt(t.d)) paragrafo(t.d, 8.8); else y += 1.5;
      });
      if (val('talentos')) { fonte('Montserrat', 6.3, 'bold'); cor(C.ouroEsc); precisa(8); doc.text('ANOTAÇÕES', M, y + 2.5); y += 4.5; paragrafo(val('talentos')); }
    }
    if (['hex_n', 'hex_a', 'hex', 'hex4', 'hex7', 'hex10'].some(val)) {
      secao('Habilidade Exclusiva');
      if (val('hex_n') || val('hex_a')) campos([['Nome', val('hex_n')], ['Atributo base', (AT.find(([k]) => k === val('hex_a')) || [, ''])[1]]], 2);
      if (val('hex')) paragrafo(val('hex'));
      HEXN.forEach(n => { if (!val('hex' + n)) return; fonte('Montserrat', 6.3, 'bold'); precisa(16); cor(C.ouroEsc); doc.text('EVOLUÇÃO DO ' + n + 'º NÍVEL', M, y + 2.5); y += 4.5; paragrafo(val('hex' + n)); });
    }
    [['excl', 'Habilidades especiais'], ['raciais', 'Informações raciais'], ['origem', 'Origem'], ['classeinfo', 'Informações da classe'], ['adic', 'Informações adicionais'],
      ['magicos', 'Itens mágicos'], ['hist', 'História do personagem'], ['regras', 'Regras importantes'], ['nt', 'Notas']]
      .forEach(([k, t]) => { if (val(k)) { secao(t); paragrafo(val(k)); } });

    doc.setProperties({ title: 'Ficha de ' + nomeDe(S), subject: 'Almas Impuras 2e', creator: 'Almas Impuras · Ficha' });
    return doc;
  }

  // foto: o WebP da ficha vira um JPEG quadrado com o fundo do papel nos cantos (o círculo é recortado aqui)
  let fotoPronta = null;
  function preparaFoto() {
    fotoPronta = null;
    if (!S.foto) return Promise.resolve();
    return new Promise(ok => { const img = new Image(); img.onload = () => { const n = 360, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
      x.fillStyle = `rgb(${C.papel.join(',')})`; x.fillRect(0, 0, n, n); x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.clip(); x.drawImage(img, 0, 0, n, n);
      fotoPronta = c.toDataURL('image/jpeg', 0.9); ok(); }; img.onerror = () => ok(); img.src = S.foto; });
  }

  const nomeArquivo = () => 'Ficha - ' + (nomeDe(S).replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'personagem') + '.pdf';
  async function salvar(doc) { await salvarArquivo(doc.output('blob'), nomeArquivo()); }

  let ocupado = false;
  async function exportar(id) {
    if (ocupado) return;
    if (id && B.fichas[id] && id !== B.atual && !document.body.classList.contains('ver')) abrir(id);
    ocupado = true; tt('Montando o PDF de ' + nomeDe(S) + '…');
    try {
      if (typeof upd === 'function') upd();
      await prepara(); await preparaFoto();
      await salvar(gerar());
      tt('PDF de ' + nomeDe(S) + ' pronto.');
    } catch (e) { console.error(e); tt('Não consegui montar o PDF' + (navigator.onLine === false ? ' (sem internet na primeira vez)' : '') + '.'); }
    ocupado = false;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pdf]'); if (!b) return; e.preventDefault(); e.stopPropagation(); exportar(b.dataset.pdf); }, true);
  window.FichaPDF = { exportar, gerar: async () => { await prepara(); await preparaFoto(); return gerar(); } };
})();
