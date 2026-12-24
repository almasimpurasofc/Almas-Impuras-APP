/* A sala guardada na nuvem (mapa/src/nuvem.js), no Firestore, com as regras de mapa/firestore.rules:
   mapas/{código} = cabeça {uid, at, nome, gente, barra, livre, z, b (a cena, comprimida) ou p (os pedaços dela)}
   mapas/{código}/partes = imagens e cenas grandes, até 900 KB cada · mapas/{código}/mudancas = o que os jogadores mudaram com o mestre fora */
export const nuvem = (f, db, uid) => cod => {
  const R = f.doc(db, 'mapas', cod), P = id => f.doc(db, 'mapas', cod, 'partes', id), C = f.collection(db, 'mapas', cod, 'mudancas'), B = u => f.Bytes.fromUint8Array(u), abre = d => { if (!d.exists()) return null; const h = d.data(); if (h.b) h.b = h.b.toUint8Array(); return h; };
  const apagaL = async l => { for (let i = 0; i < l.length; i += 400) { const w = f.writeBatch(db); for (const r of l.slice(i, i + 400)) w.delete(r); await w.commit(); } };
  return {
    le: async () => abre(await f.getDoc(R)),
    async poe(h, b, partes) { const w = f.writeBatch(db); for (const [id, u] of partes || []) w.set(P(id), { b: B(u) }); w.set(R, { ...h, uid: uid(), ...(b ? { b: B(b) } : {}) }); await w.commit(); },
    async parte(id) { const d = await f.getDoc(P(id)); return d.exists() ? d.data().b.toUint8Array() : null; }, sobe: (id, u) => f.setDoc(P(id), { b: B(u) }), tira: l => apagaL(l.map(P)),
    carta: (n, x) => f.setDoc(f.doc(C, n), { ...x, ...(x.b ? { b: B(x.b) } : {}), uid: uid(), quando: Date.now() }), tiraCartas: l => apagaL(l.map(n => f.doc(C, n))),
    /* tem(cabeça ou null) só para os jogadores; carta('added' | 'removed', dados com n) para todos */
    ouve(tem, carta, falha) { const a = tem && f.onSnapshot(R, d => tem(abre(d)), falha), b = f.onSnapshot(C, s => { for (const c of s.docChanges()) { const d = c.doc.data(); if (d.b) d.b = c.type === 'removed' ? null : d.b.toUint8Array(); carta(c.type, { ...d, n: c.doc.id }); } }, falha); return () => { if (a) a(); b(); }; },
    /* fechada: ninguém além do mestre lê, e nada se perde */
    fecha: () => f.updateDoc(R, { livre: false, gente: [], barra: [], fechada: true, uid: uid(), at: Date.now() }),
    async apaga(l) { const c = await f.getDocs(C).catch(() => null); await f.deleteDoc(R); await apagaL([...l.map(P), ...(c ? c.docs.map(d => d.ref) : [])]); }
  };
};
/* As salas do mestre na conta dele (mapa/src/guarda.js): users/{uid}/mapaSalas/{sala} (cabeça pequena) e …/partes. Só o dono lê e grava. */
export const salas = (f, db, uid) => {
  const C = () => f.collection(db, 'users', uid(), 'mapaSalas'), R = s => f.doc(db, 'users', uid(), 'mapaSalas', s), P = (s, p) => f.doc(db, 'users', uid(), 'mapaSalas', s, 'partes', p), ab = d => (d.exists() ? { ...d.data(), id: d.id } : null);
  return {
    lista: async () => (await f.getDocs(C())).docs.map(ab), le: async s => ab(await f.getDoc(R(s))), campo: (s, x) => f.updateDoc(R(s), x),
    /* só grava se ninguém gravou no meio (v = antes); antes null = grava de qualquer jeito. A vez é de quem a tem */
    poe: (s, h, antes) => f.runTransaction(db, async t => { const d = await t.get(R(s)), o = d.exists() ? d.data() : {}; if (antes !== null && (o.v || '') !== antes) return false; t.set(R(s), { ...h, ...(antes !== null && o.vez && !o.vez.fim ? { vez: o.vez } : {}), larga: o.larga || '' }); return true; }),
    parte: async (s, p) => { const d = await f.getDoc(P(s, p)); return d.exists() ? d.data().b.toUint8Array() : null; }, sobe: (s, p, u) => f.setDoc(P(s, p), { b: f.Bytes.fromUint8Array(u) }),
    async tira(s, l) { for (let i = 0; i < l.length; i += 400) { const w = f.writeBatch(db); for (const p of l.slice(i, i + 400)) w.delete(P(s, p)); await w.commit(); } },
    ouve: (s, tem, falha) => f.onSnapshot(R(s), d => tem(ab(d)), falha)
  };
};
