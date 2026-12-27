/* Imagens fora do documento da conta (0.36.0). O documento users/{uid} do Firebase aceita até 1 MB e guarda, no campo "ficha", todas as
   fichas, NPCs, amigos e mesas (o TCG usa o mesmo documento). As imagens (foto, token pronto, cena da mesa, fotos das fichas dos amigos)
   vão cada uma para users/{uid}/fichaWall/im_<marca> {d}, e no lugar fica uma referência: {foto:'data:…'} vira {_im:{foto:'<marca>'}}.
   A marca é a impressão digital do conteúdo: imagem igual = mesma marca, e um documento de imagem nunca muda.
   No aparelho (localStorage) nada muda: a imagem continua dentro da ficha. Só fica com _im o que ainda não deu para baixar.
   Quem lê o campo "ficha" sem conhecer _im (versão antiga, extensão) só não vê a foto, e devolve a referência ao gravar. */
window.Imagens = (() => {
  const MIN = 2000, MAX = 1e6;
  let marcas = new Map();   // imagem -> marca (só as da última vez)
  function hash(s, semente) {
    let a = 0xdeadbeef ^ semente, b = 0x41c6ce57 ^ semente;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
  }
  const marca = s => hash(s, 1) + hash(s, 77);
  const ehImagem = s => typeof s === 'string' && s.length > MIN && s.length < MAX && s.startsWith('data:image/');
  /* banco -> {json sem as imagens, ims: Map(marca -> imagem)}. Não mexe no banco */
  function tira(banco) {
    const ims = new Map(), novas = new Map();
    const json = JSON.stringify(banco, (_, v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
      let r = null, im = null;
      for (const k in v) if (ehImagem(v[k])) { const s = v[k], m = marcas.get(s) || marca(s); novas.set(s, m); ims.set(m, s); if (!r) { r = { ...v }; im = { ...r._im }; delete r._im; } delete r[k]; im[k] = m; }
      if (r) r._im = im;
      return r || v;
    });
    marcas = novas;
    return { json, ims };
  }
  /* visita cada objeto com referência */
  function cada(o, f) { if (!o || typeof o !== 'object') return; if (!Array.isArray(o) && o._im && typeof o._im === 'object') f(o); for (const k in o) if (k !== '_im') cada(o[k], f); }
  /* põe de volta, no próprio objeto, as imagens que o mapa tem; devolve quantas. Imagem nova já posta no lugar vale mais que a referência */
  function poe(banco, tem) {
    let n = 0;
    cada(banco, o => { for (const k of Object.keys(o._im)) { if (o[k] == null && tem.has(o._im[k])) { o[k] = tem.get(o._im[k]); n++; } if (o[k] != null) delete o._im[k]; } if (!Object.keys(o._im).length) delete o._im; });
    return n;
  }
  const faltam = banco => { const s = new Set(); cada(banco, o => { for (const k in o._im) if (o[k] == null && /^[0-9a-f]{32}$/.test(o._im[k])) s.add(o._im[k]); }); return s; };
  return { tira, poe, faltam, marca };
})();
