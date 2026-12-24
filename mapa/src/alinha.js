/* Mapa próprio · tamanho certo dos mapas: acha a grade da imagem sozinho e, quando precisa, abre o editor com lupa.
   ent.casas = largura em casas (aceita fração) · ent.gx = [x,y] da primeira linha da grade, a partir do canto da imagem, em unidades do mapa. */

/* quanto cada coluna (ou linha) da imagem muda de cor em relação à vizinha: linha de grade vira um pico que se repete */
function perfis(d, w, h) {
  const lx = new Float32Array(w), ly = new Float32Array(h), g = new Float32Array(w * h);
  for (let k = 0, q = 0; k < g.length; k++, q += 4) g[k] = (d[q] * .3 + d[q + 1] * .59 + d[q + 2] * .11) * d[q + 3] / 255;
  // segunda diferença, com teto: um traço fino conta, uma borda forte de parede não domina
  for (let y = 0; y < h; y++) for (let x = 1, k = y * w + 1; x < w - 1; x++, k++) lx[x] += Math.min(14, Math.abs(2 * g[k] - g[k - 1] - g[k + 1]));
  for (let y = 1; y < h - 1; y++) for (let x = 0, k = y * w; x < w; x++, k++) ly[y] += Math.min(14, Math.abs(2 * g[k] - g[k - w] - g[k + w]));
  return [lx, ly].map(p => { const n = p.length, o = new Float32Array(n), J = 6; for (let k = 1; k < n - 1; k++) { const v = []; for (let j = Math.max(1, k - J); j <= Math.min(n - 2, k + J); j++) v.push(p[j]); v.sort((a, b) => a - b); o[k] = Math.max(0, p[k] - v[v.length >> 1]); } let s = 0; for (const v of o) s += v; const m = s / n, t = m * 12; for (let k = 0; k < n; k++) o[k] = Math.min(o[k], t); return o; });
}
/* pente: média dos picos em o, o+p, o+2p… comparada com a média geral; devolve o melhor começo */
function pente(f, p) {
  let s = 0; for (const v of f) s += v; const m = s / f.length || 1, n = Math.max(1, Math.ceil(p)), c = new Float32Array(n), q = new Uint16Array(n);
  for (let o = 0; o < n; o++) for (let x = o; x < f.length - 1; x += p) { const i = Math.round(x); c[o] += Math.max(f[i], (f[i + 1] || 0) * .8, (f[i - 1] || 0) * .8); q[o]++; }
  let b = 0; for (let o = 1; o < n; o++) if (c[o] / q[o] > c[b] / q[b]) b = o;
  // numa grade de verdade quase todo dente acerta uma linha; bordas soltas só acertam alguns
  const l = []; for (let x = b; x < f.length - 1; x += p) { const i = Math.round(x); l.push(Math.max(f[i], (f[i + 1] || 0) * .8, (f[i - 1] || 0) * .8)); } l.sort((x, y) => x - y); return { r: Math.min(c[b] / q[b], l[l.length * .3 | 0] * 1.6) / m, o: b, n: q[b] };
}
function achaLinhas(px, w, h, k) {
  const [fx, fy] = perfis(px, w, h), nota = p => { const a = pente(fx, p), b = pente(fy, p); return { p, r: Math.min(a.r, b.r) * Math.min(1, Math.sqrt(Math.min(a.n, b.n) / 9)), a, b }; };
  const L = []; for (let p = 14; p <= Math.min(w, h) / 5; p *= 1 + 1 / Math.max(w, h)) L.push(nota(p)); if (!L.length) return null; L.sort((a, b) => b.r - a.r); let m = L[0]; if (m.r < 6.2) return null;
  // o dobro e o triplo da casa também acertam as linhas: fica a menor casa que explica quase tão bem
  for (const div of [5, 4, 3, 2]) { const s = L.filter(c => Math.abs(c.p * div / m.p - 1) < .02 && c.r > m.r * .72).sort((a, b) => b.r - a.r)[0]; if (s) { m = s; break; } }
  for (let passo = m.p * .004, v = 0; v < 5; v++, passo /= 3) for (const q of [-2, -1, 1, 2]) { const c = nota(m.p + q * passo); if (c.r > m.r) m = c; }
  // ajuste fino: a reta que melhor passa pelas linhas achadas (posição = começo + número da linha x casa), nas duas direções juntas
  let P = m.p, o = [m.a.o, m.b.o];
  for (let v = 0; v < 4; v++) {
    const r = [fx, fy].map((f, e) => { const L = []; let md = 0; for (const t of f) md += t; md /= f.length; for (let k = 0, x = o[e]; x < f.length - 1; k++, x += P) { let s = 0, t = 0; const c = Math.round(x); for (let i = c - 3; i <= c + 3; i++) { const q = Math.max(0, (f[i] || 0) - md * 2); s += q * i; t += q; } if (t > md * 2) L.push([k, s / t]); } const n = L.length || 1, mk = L.reduce((a, l) => a + l[0], 0) / n, mx = L.reduce((a, l) => a + l[1], 0) / n; return { mk, mx, kk: L.reduce((a, l) => a + (l[0] - mk) ** 2, 0), kx: L.reduce((a, l) => a + (l[0] - mk) * (l[1] - mx), 0), n: L.length }; });
    const kk = r[0].kk + r[1].kk, q = kk ? (r[0].kx + r[1].kx) / kk : P; if (Math.abs(q / P - 1) > .02) break; P = q; o = r.map((l, e) => l.n ? l.mx - l.mk * P : o[e]);
  }
  return { p: P / k, o: o.map(v => (((v + .5) / k) % (P / k) + P / k) % (P / k)), r: m.r };
}
/* pontos por polegada gravados no arquivo (o criador de token do app grava: 1 polegada = 1 casa) */
async function dpiDe(b) {
  try {
    const d = new DataView(await b.slice(0, 65536).arrayBuffer());
    if (d.getUint32(0) === 0x89504e47) for (let p = 8; p + 12 < d.byteLength;) { const n = d.getUint32(p), t = d.getUint32(p + 4); if (t === 0x70485973) return d.getUint8(p + 16) === 1 ? d.getUint32(p + 8) * .0254 : 0; if (t === 0x49444154) return 0; p += 12 + n; }
    if (d.getUint16(0) === 0xffd8 && d.getUint32(6) === 0x4a464946) { const u = d.getUint8(13), v = d.getUint16(14); return u === 1 ? v : u === 2 ? v * 2.54 : 0; }
  } catch (e) { /* arquivo curto */ } return 0;
}
const MEDIDAS = [140, 70, 100, 150, 200, 50, 300, 256, 128, 64, 120, 80];
/* {casas, gx, como}: 'nome' (30x20 no nome do arquivo) · 'grade' (linhas da própria imagem) · 'medida' (pontos por casa de costume) · 'chute' */
async function tamanhoDoMapa(b, nome, arq) {
  const w = b.width, h = b.height, m = nome.match(/(\d{1,3})\s*[x×X]\s*(\d{1,3})(?!\d)/); if (m && +m[1] && +m[2]) { const [a, c] = [+m[1], +m[2]], bate = (p, q) => Math.abs(w / p / (h / q) - 1) < .04; if (bate(a, c)) return { casas: a, gx: [0, 0], como: 'nome' }; if (bate(c, a)) return { casas: c, gx: [0, 0], como: 'nome' }; }
  const k = Math.min(1, 1800 / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k), cv = new OffscreenCanvas(cw, ch), x = cv.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, cw, ch);
  const l = achaLinhas(x.getImageData(0, 0, cw, ch).data, cw, ch, k), inteiro = n => MEDIDAS.filter(d => w % d === 0 && h % d === 0 && Math.max(w, h) / d <= 80 && Math.max(w, h) / d >= 6);
  if (l && !(l.r < 8 && inteiro().length && !inteiro().some(d => Math.abs(l.p / d - 1) < .02))) { let p = l.p, o = l.o; const n = Math.round(w / p); if (Math.abs(w / n - p) / p < .012 && Math.abs(h / (w / n) - Math.round(h / (w / n))) < .12 && o.every(v => Math.min(v, p - v) < p * .06)) { p = w / n; o = [0, 0]; } return { casas: w / p, gx: o.map(v => v / p * G), como: 'grade' }; }
  const d = Math.round(await dpiDe(arq)), c = inteiro(), s = c.includes(d) ? d : c.find(n => Math.max(w, h) / n >= 18 && Math.max(w, h) / n <= 50) || c[0]; if (s) return { casas: w / s, gx: [0, 0], como: 'medida' };
  return { casas: Math.max(1, Math.round(w / 100)), gx: [0, 0], como: 'chute' };
}
const COMO = { nome: 'pelo nome do arquivo', grade: 'pela grade desenhada no mapa', medida: 'pela medida da imagem', chute: 'estimado, confira', app: 'da ficha', manual: 'ajustado à mão', token: '' };
const casasTxt = e => { const f = v => String(Math.round(v * 100) / 100).replace('.', ','); return `${f(e.casas)} × ${f(e.casas * e.h / e.w)}`; };

/* ---------- editor: padrões da imagem ---------- */
const PASSOS = [['Início', 'Leve a mira ao canto de uma casa'], ['Tamanho', 'Agora ao canto oposto da mesma casa'], ['Ajuste fino', 'E a um canto de casa bem longe']];
async function editaImagem(ent, item, volta) {
  const bmp = ent.tela || (ent.blob ? await createImageBitmap(ent.blob) : await carregaUrl(ent.url)), mapa = ent.camada === 'mapa', W = ent.w, H = ent.h, zero = { nome: ent.nome, casas: ent.casas, gx: ent.gx || [0, 0], etq: ent.etq || '', oculto: !!ent.oculto, trav: ent.trav ?? mapa, livre: false };
  const st = { ...zero, gx: [...zero.gx], grade: true, passo: -1, mira: null, pts: [], v: { x: W / 2, y: H / 2, z: 1 } }; let sujou = false; const casa = () => W / st.casas, dedos2 = new Map();
  $('#aviso').classList.remove('on'); const j = $('#janela'); j.innerHTML = `<div class="editor" role="dialog" aria-modal="true" aria-label="Padrões da imagem"><header><button class="ico" data-e="sai" aria-label="Fechar">${ic('fecha')}</button><h2>${mapa ? 'Tamanho e grade' : 'Padrões da imagem'}</h2><button class="bt cheio" data-e="ok">Salvar</button></header><div class="palco"><canvas></canvas><canvas class="lupa" width="260" height="260" hidden></canvas></div><footer></footer></div>`; j.hidden = false; j.dataset.preso = '1';
  const cv = $('.palco canvas', j), lu = $('.lupa', j), pe = $('footer', j), x = cv.getContext('2d'), P2 = () => { const r = cv.getBoundingClientRect(); return [r.width, r.height, r]; };
  const paraT = (a, b) => { const [w, h] = P2(); return [(a - st.v.x) * st.v.z + w / 2, (b - st.v.y) * st.v.z + h / 2]; }, paraI = (a, b) => { const [w, h] = P2(); return [(a - w / 2) / st.v.z + st.v.x, (b - h / 2) / st.v.z + st.v.y]; };
  const cabe = () => { const [w, h] = P2(); st.v = { x: W / 2, y: H / 2, z: Math.min(w / W, h / H) * .94 }; };
  const linhas = (c, w, h, T, z) => { const p = casa(), o = st.gx.map(v => v / G * p); if (p * z < 5) return; c.beginPath(); const [ax, ay] = T(0, 0), [bx, by] = T(W, H); for (let v = o[0] - Math.ceil(o[0] / p) * p; v <= W + .5; v += p) if (v > -.5) { const q = T(v, 0)[0]; c.moveTo(q, Math.max(0, ay)); c.lineTo(q, Math.min(h, by)); } for (let v = o[1] - Math.ceil(o[1] / p) * p; v <= H + .5; v += p) if (v > -.5) { const q = T(0, v)[1]; c.moveTo(Math.max(0, ax), q); c.lineTo(Math.min(w, bx), q); } c.strokeStyle = '#0009'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffd98a'; c.lineWidth = 1.2; c.stroke(); };
  function pinta2() {
    if (!cv.isConnected) return; const [w, h] = P2(), d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); const [a, b] = paraT(0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, a, b, W * st.v.z, H * st.v.z);
    if (st.passo < 0) { if (st.grade) linhas(x, w, h, paraT, st.v.z); lu.hidden = true; return; }
    for (const p of st.pts) { const [q, r] = paraT(...p); x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(q, r, 5, 0, 7); x.fill(); }
    const [q, r] = paraT(...st.mira); x.lineWidth = 4; x.strokeStyle = '#0009'; for (let v = 0; v < 2; v++) { x.beginPath(); x.moveTo(q - 26, r); x.lineTo(q + 26, r); x.moveTo(q, r - 26); x.lineTo(q, r + 26); x.arc(q, r, 15, 0, 7); x.stroke(); x.lineWidth = 1.6; x.strokeStyle = '#fff'; }
    // lupa: o que está debaixo da mira, bem maior, longe do dedo
    lu.hidden = false; const c = lu.getContext('2d'), z = Math.max(st.v.z * 3.2, 2); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 130, 130); c.save(); c.beginPath(); c.arc(65, 65, 63, 0, 7); c.clip(); c.fillStyle = '#000'; c.fillRect(0, 0, 130, 130); c.imageSmoothingEnabled = z < 6; c.drawImage(bmp, 65 - st.mira[0] * z, 65 - st.mira[1] * z, W * z, H * z); for (const [s, l] of [['#000a', 3], ['#fff', 1]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); c.moveTo(0, 65); c.lineTo(130, 65); c.moveTo(65, 0); c.lineTo(65, 130); c.stroke(); } c.restore(); c.strokeStyle = '#e9c27a'; c.lineWidth = 2; c.beginPath(); c.arc(65, 65, 63, 0, 7); c.stroke();
    lu.style.left = lim(q - 65, 6, w - 136) + 'px'; lu.style.top = (r > 170 ? r - 165 : r + 40) + 'px';
  }
  function rodape() {
    if (st.passo >= 0) { const [n, t] = PASSOS[st.passo]; pe.innerHTML = `<ol class="passos">${PASSOS.map((p, k) => `<li class="${k === st.passo ? 'on' : k < st.passo ? 'ok' : ''}">${p[0]}</li>`).join('')}</ol><p>${t}. Arraste em qualquer lugar para mover a mira.</p><div class="pes"><button class="bt" data-e="desiste">Cancelar</button><button class="bt cheio" data-e="prox">${st.passo === 2 ? 'Terminar' : 'Próximo'}</button></div>`; void n; return; }
    const f = v => String(Math.round(v * 100) / 100).replace('.', ','); pe.innerHTML = `<div class="campos"><label class="cp">Nome<input type="text" data-e2="nome" maxlength="60" value="${esc(st.nome)}"></label><div class="medidas"><label class="cp">Largura (casas)<input type="text" inputmode="decimal" data-e2="lar" value="${f(st.casas)}"></label>${ic('trava')}<label class="cp">Altura (casas)<input type="text" inputmode="decimal" data-e2="alt" value="${f(st.casas * H / W)}"></label></div>${mapa ? '' : `<label class="cp">Etiqueta ao entrar no mapa<input type="text" data-e2="etq" maxlength="40" value="${esc(st.etq)}" placeholder="Sem etiqueta"></label>`}</div>
      <div class="acoes">${mapa ? `<button class="bt" data-e="alinha">${ic('mira')}Alinhar com a grade do mapa</button><button class="bt" data-e="acha">${ic('buscar')}Procurar a grade sozinho</button>` : ''}<button class="bt lig ${st.grade ? 'on' : ''}" data-e="grade" aria-pressed="${st.grade}">${ic('grade')}Grade</button><button class="bt lig ${st.trav ? 'on' : ''}" data-e="trav" aria-pressed="${st.trav}">${ic('trava')}Entra travado</button><button class="bt lig ${st.oculto ? 'on' : ''}" data-e="oculto" aria-pressed="${st.oculto}">${ic('olhono')}Entra escondido</button></div>`;
  }
  const muda2 = n => { Object.assign(st, n); sujou = true; pinta2(); };
  const sai = () => { delete j.dataset.preso; removeEventListener('resize', pinta2); if (bmp.close && bmp !== ent.tela) bmp.close(); fechaJanela(); volta && volta(); };
  function fecha() { if (!sujou) return sai(); const d = document.createElement('div'); d.className = 'pergunta'; d.innerHTML = '<div class="cx"><h2>Mudanças não salvas</h2><p>O que você ajustou nesta imagem ainda não foi guardado.</p><div class="pes"><button class="bt" data-e="fora">Descartar</button><button class="bt cheio" data-e="ok">Salvar</button></div></div>'; j.firstChild.append(d); }
  function salva() {
    const n = { nome: st.nome.trim() || ent.nome, casas: st.casas, gx: st.gx, etq: st.etq.trim() || undefined, oculto: st.oculto, trav: st.trav }; if (st.casas !== zero.casas || st.gx.some((v, k) => v !== zero.gx[k])) n.como = 'manual'; Object.assign(ent, n); if (!ent.fixa) registraImagem(ent, true); docaUi();
    // aberto a partir de um mapa da cena: ele também se ajeita, com a primeira linha da imagem em cima de uma linha da grade
    if (item && itens().has(item.id)) { muda([item.id], i => poeNaGrade({ ...i, w: ent.casas * G, h: ent.casas * G * ent.h / ent.w, s: 1, r: 0, gx: ent.gx })); E.sel.clear(); mudou(); } sai();
  }
  function termina() {
    const [a, b, c] = st.pts; let p = (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) / 2; if (!(p > 3)) { avisa('Os dois primeiros pontos precisam ser cantos opostos da mesma casa'); st.passo = -1; rodape(); return pinta2(); }
    const nx = Math.round(Math.abs(c[0] - a[0]) / p), ny = Math.round(Math.abs(c[1] - a[1]) / p); if (nx + ny > 1) p = (Math.abs(c[0] - a[0]) + Math.abs(c[1] - a[1])) / (nx + ny); st.passo = -1; muda2({ casas: W / p, gx: a.map(v => ((v % p) + p) % p / p * G), grade: true }); cabe(); rodape(); pinta2();
  }
  j.firstChild.addEventListener('click', async e => {
    const b = e.target.closest('[data-e]'); if (!b) return; const a = b.dataset.e;
    if (a === 'sai') fecha(); else if (a === 'fora') sai(); else if (a === 'ok') salva(); else if (a === 'grade') { st.grade = !st.grade; rodape(); pinta2(); } else if (a === 'trav' || a === 'oculto') { muda2({ [a]: !st[a] }); rodape(); }
    else if (a === 'acha') { const r = await tamanhoDoMapa(bmp, '', ent.blob); if (r.como === 'grade') { muda2({ casas: r.casas, gx: r.gx, grade: true }); rodape(); avisa('Grade encontrada: ' + casasTxt({ ...ent, casas: r.casas }) + ' casas'); } else avisa('Não achei linhas de grade nesta imagem. Use Alinhar.'); }
    else if (a === 'alinha') { const p = casa(), o = st.gx.map(v => v / G * p); st.passo = 0; st.pts = []; const nx = Math.max(1, Math.round((W / 2 - o[0]) / p) - 1), ny = Math.max(1, Math.round((H / 2 - o[1]) / p) - 1); st.mira = [o[0] + nx * p, o[1] + ny * p]; const [w] = P2(); st.v = { x: st.mira[0] + p / 2, y: st.mira[1] + p / 2, z: Math.min(w / (p * 5), 4) }; rodape(); pinta2(); }
    else if (a === 'desiste') { st.passo = -1; cabe(); rodape(); pinta2(); }
    else if (a === 'prox') { st.pts.push([...st.mira]); const p0 = casa(); if (st.passo === 0) st.mira = st.mira.map(v => v + p0); else if (st.passo === 1) { const [A, B] = st.pts, p = Math.max(4, (Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1])) / 2), n = Math.max(1, Math.floor((W - A[0]) / p) - 1), m = Math.max(1, Math.floor((H - A[1]) / p) - 1); st.mira = [Math.min(W, A[0] + n * p), Math.min(H, A[1] + m * p)]; st.v.x = st.mira[0]; st.v.y = st.mira[1]; } st.passo++; if (st.passo > 2) termina(); else { rodape(); pinta2(); } }
  });
  j.firstChild.addEventListener('input', e => { const k = e.target.dataset.e2, v = e.target.value; if (!k) return; if (k === 'nome' || k === 'etq') return muda2({ [k]: v }); const n = parseFloat(v.replace(',', '.')); if (!(n > 0)) return; muda2({ casas: lim(k === 'lar' ? n : n * W / H, .1, 500) }); const o = $(`[data-e2=${k === 'lar' ? 'alt' : 'lar'}]`, j); o.value = String(Math.round((k === 'lar' ? st.casas * H / W : st.casas) * 100) / 100).replace('.', ','); });
  let ini = null; cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* teste */ } dedos2.set(e.pointerId, [e.clientX, e.clientY]); ini = null; });
  cv.addEventListener('pointermove', e => {
    const a = dedos2.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY]; dedos2.set(e.pointerId, n);
    if (dedos2.size === 2) { const [p, q] = [...dedos2.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (ini) { perto(m, d / ini.d); st.v.x -= (m[0] - ini.m[0]) / st.v.z; st.v.y -= (m[1] - ini.m[1]) / st.v.z; } ini = { d, m }; return pinta2(); }
    const dx = (n[0] - a[0]) / st.v.z, dy = (n[1] - a[1]) / st.v.z; if (st.passo >= 0) st.mira = [lim(st.mira[0] + dx * .6, 0, W), lim(st.mira[1] + dy * .6, 0, H)]; else { st.v.x -= dx; st.v.y -= dy; } pinta2();
  });
  const perto = (c, f) => { const [, , r] = P2(), p = paraI(c[0] - r.left, c[1] - r.top), z = lim(st.v.z * f, .01, 20), [w, h] = P2(); st.v = { z, x: p[0] - (c[0] - r.left - w / 2) / z, y: p[1] - (c[1] - r.top - h / 2) / z }; };
  const sobe2 = e => { dedos2.delete(e.pointerId); ini = null; }; cv.addEventListener('pointerup', sobe2); cv.addEventListener('pointercancel', sobe2); cv.addEventListener('wheel', e => { e.preventDefault(); perto([e.clientX, e.clientY], Math.exp(-lim(e.deltaY, -240, 240) * .0016)); pinta2(); }, { passive: false });
  addEventListener('resize', pinta2); rodape(); cabe(); pinta2(); editaImagem.st = st;
}
const carregaUrl = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
/* mapa com a primeira linha da grade dele em cima de uma linha da grade da mesa */
function poeNaGrade(i) { const o = i.gx || [0, 0], x0 = i.x - i.w * i.s / 2 + o[0] * i.s, y0 = i.y - i.h * i.s / 2 + o[1] * i.s; return { ...i, x: i.x + Math.round(x0 / G) * G - x0, y: i.y + Math.round(y0 / G) * G - y0 }; }
