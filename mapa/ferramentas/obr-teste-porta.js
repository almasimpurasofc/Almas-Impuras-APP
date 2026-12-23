/* Porta de memória para rodar os testes da própria extensão (e2e) em cima da nossa camada, com o mesmo estado que eles esperam em window.__obr. */
import '../src/obr.js';
const T = window.top;
if (!T.__obr) {
  const junta = (alvo, u, sai) => { Object.assign(alvo, u); for (const k of sai) delete alvo[k]; };
  const porta = {
    itens: [], sel: [], papel: 'GM', eu: 'eu', nome: 'Mestre', dpi: 150, cena: {}, sala: {}, salaId: 'sala', conexao: 'x', jogadores: [{ id: 'j1', name: 'Ana', color: '#e0a030', role: 'PLAYER' }], avisos: [], msgs: [], modal: null,
    get escala() { try { if ([...T.document.querySelectorAll('iframe')].some(f => /grade=5ft/.test(f.src)) || /grade=5ft/.test(T.location.search)) return { raw: '5ft', parsed: { multiplier: 5, unit: 'ft', digits: 0 } }; } catch { } return { raw: '1.5m', parsed: { multiplier: 1.5, unit: 'm', digits: 1 } }; },
    grava(pares) { const m = new Map(pares), E = T.__obr, jaTem = new Set(E.itens.map(i => i.id)); E.itens = E.itens.map(i => m.has(i.id) ? m.get(i.id) : i).filter(Boolean).concat(pares.filter(([id, v]) => v && !jaTem.has(id)).map(p => p[1])); E.emite('itens', E.itens); },
    poeSel(ids) { T.__obr.sel = ids; T.__obr.avisaJogador(); }, poeSala(u, s) { junta(T.__obr.sala, u, s); T.__obr.emite('sala', T.__obr.sala); }, poeCena(u, s) { junta(T.__obr.cena, u, s); T.__obr.emite('cena', T.__obr.cena); },
    envia(c, data, d) { T.__obr.msgs.push([c, data]); if (d !== 'REMOTE') T.__obr.emite('msg:' + c, { data, connectionId: 'x' }); },
    limites: () => ({ min: { x: 0, y: 0 }, max: { x: 0, y: 0 }, width: 0, height: 0, center: { x: 0, y: 0 } }),
    ui: { altura: () => { throw Error('sem medida'); }, largura: () => 0, zoom: () => 1, posicao: () => ({ x: 0, y: 0 }), enquadra() { }, avisa(m, t) { T.__obr.avisos.push([m, t]); },
      abrePopover(o) { if (!o.id.endsWith('/conjurar')) return; const f = T.document.createElement('iframe'); f.id = 'miraTeste'; f.src = o.url; f.width = o.width; f.height = o.height; T.document.body.append(f); }, fechaPopover(id) { if (id.endsWith('/conjurar')) T.document.querySelector('#miraTeste')?.remove(); }, tamanhoPopover(id, w, h) { if (id.endsWith('/conjurar') && h) T.document.querySelector('#miraTeste').height = h; },
      abreModal(m) { T.__obr.modal = m; T.__obr.emite('modal', m); }, fechaModal() { T.__obr.modal = null; T.__obr.emite('modal', null); }, abreAcao() { }, fechaAcao() { T.__obr.fechou = true; }, selo() { }, tamanhoAcao() { } }
  };
  const E = T.__obr = globalThis.criaObr(porta), { atualiza, ativa, lista } = E;
  // ganchos que os testes usam para simular falhas e contar trabalho
  E.atual = 0; E.atualiza = (k, l, rapido) => { if (k === 'locais') { E.lotesDiretos = (E.lotesDiretos || 0) + 1; if (E.filtrarQuadro?.(l, rapido) === false) return; E.atual++; } return atualiza(k, l); };
  E.ativa = async (id, m) => { if (E.falhaMira && id.endsWith('/mapa')) throw Error('Falha de ativação simulada'); return ativa(id, m); };
  Object.defineProperty(E, 'eu', { value: 'eu', writable: true }); void lista;
}
