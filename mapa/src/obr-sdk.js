/* Entra no lugar do kit do Owlbear quando a extensão é montada para o mapa próprio (ferramentas/extensao.mjs).
   Implementação nossa, com os mesmos nomes de função que a extensão usa. O mapa é o anfitrião (obr.js), numa janela acima, na mesma origem. */
const acha = () => { let w = window; for (;;) { try { if (w.__obr) return w.__obr; } catch { return null; } if (w.parent === w) return null; w = w.parent; } };
const H = acha() || (() => { throw Error('Esta página só abre dentro do mapa.'); })();
const { filtra } = H;
// a cópia nasce nesta página, para não segurar objetos de uma janela já fechada
const copia = o => { if (o === null || typeof o !== 'object') return o; if (Array.isArray(o)) return o.map(copia); const n = {}; for (const k in o) n[k] = copia(o[k]); return n; };
// quem escuta a mesma coisa nesta página divide uma cópia só
const canais = new Map();
const ouve = (k, f, trata = copia) => {
  let c = canais.get(k); if (!c) { c = new Set(); canais.set(k, c); c.sai = H.ouve(k, v => { const m = trata(v); for (const g of [...c]) try { g(m); } catch (e) { console.error(e); } }, window); }
  c.add(f); return () => { c.delete(f); if (!c.size) { c.sai(); canais.delete(k); } };
};
addEventListener('pagehide', () => H.solta(window));
const colecao = k => ({
  async getItems(f) { return copia(filtra(H.lista(k), f)); },
  async updateItems(f, fn, rapido) { const r = copia(filtra(H.lista(k), f)); if (!r.length) return; fn(r); H.atualiza(k, r, rapido); },
  async addItems(l) { H.adiciona(k, l); }, async deleteItems(ids) { H.apaga(k, ids); },
  async getItemAttachments(ids) { const s = new Set(ids); let n; do { n = s.size; for (const i of H.lista(k)) if (i.attachedTo && s.has(i.attachedTo)) s.add(i.id); } while (s.size > n); return copia(H.lista(k).filter(i => s.has(i.id))); },
  async getItemBounds(ids) { return H.limites(k, ids); }, onChange: f => ouve(k, f)
});
const OBR = {
  isAvailable: true, isReady: true, onReady(f) { setTimeout(f, 0); },
  viewport: { async getHeight() { return H.ui.altura(); }, async getWidth() { return H.ui.largura(); }, async getScale() { return H.ui.zoom(); }, async getPosition() { return H.ui.posicao(); }, async reset() { H.ui.enquadra(); } },
  player: {
    get id() { return H.eu; }, async getId() { return H.eu; }, async getConnectionId() { return H.jogador().connectionId; }, async getName() { return H.nome; }, async getRole() { return H.papel; }, async getColor() { return H.jogador().color; }, async getMetadata() { return {}; }, async setMetadata() { },
    async getSelection() { return copia(await (H.selDe ? H.selDe(window) : H.sel)); }, async select(ids) { H.poeSel(ids.slice()); }, async deselect(ids) { H.poeSel(ids ? H.sel.filter(i => !ids.includes(i)) : []); }, onChange: f => ouve('player', f)
  },
  party: { async getPlayers() { return copia(H.jogadores); }, onChange: f => ouve('party', f) },
  room: { get id() { return H.salaId; }, async getMetadata() { return copia(H.sala); }, async setMetadata(u) { H.poeSala(H.copia(u), Object.keys(u).filter(k => u[k] === undefined)); }, onMetadataChange: f => ouve('sala', f), async getPermissions() { return []; }, onPermissionsChange: () => () => { } },
  scene: {
    async isReady() { return true; }, onReadyChange: f => ouve('pronta', f), items: colecao('itens'), local: colecao('locais'),
    grid: { async getDpi() { return H.dpi; }, async getScale() { return copia(H.escala); }, async getDistance(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / H.dpi; }, onChange: f => ouve('grade', f) },
    async getMetadata() { return copia(H.cena); }, async setMetadata(u) { H.poeCena(H.copia(u), Object.keys(u).filter(k => u[k] === undefined)); }, onMetadataChange: f => ouve('cena', f)
  },
  contextMenu: { async create(m) { H.menus = H.menus.filter(x => x.id !== m.id).concat(m); H.ui?.menus?.(); }, async remove(id) { H.menus = H.menus.filter(x => x.id !== id); H.ui?.menus?.(); } },
  notification: { async show(m, t) { H.ui.avisa(m, t || 'DEFAULT'); return 'aviso'; }, async close() { } },
  popover: { async open(o) { H.ui.abrePopover(copia(o)); }, async close(id) { H.ui.fechaPopover(id); }, async setHeight(id, h) { H.ui.tamanhoPopover(id, null, h); }, async setWidth(id, w) { H.ui.tamanhoPopover(id, w, null); } },
  modal: { async open(o) { H.ui.abreModal(copia(o)); }, async close(id) { H.ui.fechaModal(id); } },
  action: { async open() { H.ui.abreAcao(window); }, async close() { H.ui.fechaAcao(window); }, async setBadgeText(t) { H.ui.selo(window, t); }, async setHeight(h) { H.ui.tamanhoAcao(window, null, h); }, async setWidth(w) { H.ui.tamanhoAcao(window, w, null); } },
  broadcast: { async sendMessage(c, d, o) { H.envia(c, H.copia(d), o?.destination || 'REMOTE'); }, onMessage: (c, f) => ouve('msg:' + c, f) },
  interaction: { async startItemInteraction(itens) { return H.interage(itens); } },
  tool: {
    async create(t) { H.ferramentas[t.id] = t; H.ui?.menus?.(); }, async remove(id) { delete H.ferramentas[id]; H.ui?.menus?.(); }, async createMode(m) { H.modos[m.id] = m; H.ui?.menus?.(); }, async removeMode(id) { delete H.modos[id]; H.ui?.menus?.(); }, async createAction(a) { H.acoesF[a.id] = a; H.ui?.menus?.(); }, async removeAction(id) { delete H.acoesF[id]; H.ui?.menus?.(); },
    async activateTool(id) { await H.ativa(id); }, async activateMode(t, m) { await H.ativa(t, m); }, async getActiveTool() { return H.ferrAtiva; }, async getActiveToolMode() { return H.modoAtivo; }, onToolChange: f => ouve('ferr', f), onToolModeChange: f => ouve('modo', f)
  },
  theme: { async getTheme() { return { mode: 'DARK' }; }, onChange: () => () => { } }
};
export default OBR;
export const Command = { MOVE: 0, LINE: 1, QUAD: 2, CONIC: 3, CUBIC: 4, CLOSE: 5 };

/* ---------- construtores de itens ---------- */
let seq = 0;
const novoId = () => crypto.randomUUID ? crypto.randomUUID() : 'i' + Date.now().toString(36) + (++seq) + Math.random().toString(36).slice(2);
/* campos simples: cada nome vira um método que guarda o valor e devolve o construtor */
const metodos = (C, nomes, onde = i => i) => { for (const n of nomes) C.prototype[n] = function (v) { onde(this.i)[n] = v; return this; }; };
class Item { constructor(tipo, extra) { this.i = { id: novoId(), type: tipo, name: '', visible: true, locked: false, createdUserId: H.eu, zIndex: Date.now(), lastModified: '', lastModifiedUserId: H.eu, position: { x: 0, y: 0 }, rotation: 0, scale: { x: 1, y: 1 }, metadata: {}, layer: 'DRAWING', ...extra }; } build() { return copia(this.i); } }
metodos(Item, ['id', 'name', 'visible', 'locked', 'createdUserId', 'zIndex', 'position', 'rotation', 'scale', 'metadata', 'layer', 'attachedTo', 'disableHit', 'disableAutoZIndex', 'disableAttachmentBehavior', 'description']);
const traco = { fillColor: 'black', fillOpacity: 1, strokeColor: 'black', strokeOpacity: 1, strokeWidth: 5, strokeDash: [] };
class Caminho extends Item { constructor() { super('PATH', { commands: [], fillRule: 'nonzero', style: { ...traco } }); } }
metodos(Caminho, ['commands', 'fillRule']); metodos(Caminho, Object.keys(traco), i => i.style);
const letra = { padding: 0, fontFamily: 'Roboto', fontSize: 32, fontWeight: 400, textAlign: 'LEFT', textAlignVertical: 'TOP', fillColor: 'black', fillOpacity: 1, strokeColor: 'black', strokeOpacity: 1, strokeWidth: 0, lineHeight: 1.5 };
class Texto extends Item { constructor() { super('TEXT', { layer: 'TEXT', text: { type: 'PLAIN', plainText: '', richText: [], width: 'AUTO', height: 'AUTO', style: { ...letra } } }); } textType(v) { this.i.text.type = v; return this; } }
metodos(Texto, ['plainText', 'richText', 'width', 'height'], i => i.text); metodos(Texto, Object.keys(letra), i => i.text.style);
class Efeito extends Item { constructor() { super('EFFECT', { layer: 'POST_PROCESS', width: 100, height: 100, effectType: 'STANDALONE', sksl: '', uniforms: [], blendMode: 'SRC_OVER' }); } }
metodos(Efeito, ['width', 'height', 'effectType', 'sksl', 'uniforms', 'blendMode']);
class Imagem extends Item { constructor(image, grid) { super('IMAGE', { layer: 'CHARACTER', image, grid, textItemType: 'LABEL', text: { type: 'PLAIN', plainText: '', richText: [], width: 'AUTO', height: 'AUTO', style: { ...letra } } }); } plainText(v) { this.i.text.plainText = v; return this; } }
export const buildPath = () => new Caminho(), buildText = () => new Texto(), buildEffect = () => new Efeito(), buildImage = (i, g) => new Imagem(i, g);
