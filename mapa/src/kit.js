/* Mapa próprio · desenho dos itens que a extensão cria: efeito (programa traduzido por sksl.js), traço (PATH), texto e imagem por endereço.
   O item da cena que não é imagem fica guardado inteiro em i.k (t:'kit'); os locais (H.locais) são desenhados direto. */
const CAMADA_KIT = { mapa: 'MAP', desenho: 'DRAWING', objeto: 'PROP', montaria: 'MOUNT', personagem: 'CHARACTER', acessorio: 'ATTACHMENT', nota: 'NOTE', texto: 'TEXT', regua: 'RULER', nevoa: 'FOG', ponteiro: 'POINTER', pos: 'POST_PROCESS', controle: 'CONTROL', popover: 'POPOVER', gradek: 'GRID' };
const DE_KIT = Object.fromEntries(Object.entries(CAMADA_KIT).map(([a, b]) => [b, a]));
Object.assign(NIVEL, { gradek: .5, nota: NIVEL.acessorio + .5, regua: NIVEL.texto + .5, ponteiro: 20, pos: 21, controle: 22, popover: 23 });

/* ---------- efeitos ---------- */
const FX = new Map(), PAR = gl && gl.getExtension('KHR_parallel_shader_compile');
const LIGA = { SRC_OVER: () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), PLUS: () => gl.blendFunc(gl.ONE, gl.ONE), SCREEN: () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR), MULTIPLY: () => gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA) };
function programaFx(sk) {
  let f = FX.get(sk);
  if (!f) {
    FX.set(sk, f = { p: null, pronto: false });
    try {
      const t = SKSL.traduz(sk), p = gl.createProgram(), x = (tipo, s) => { const h = gl.createShader(tipo); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp int;\n' + s); gl.compileShader(h); gl.attachShader(p, h); return h; };
      // sk_v vai de 0 ao tamanho do item, como o coord do Skia
      x(gl.VERTEX_SHADER, 'in vec2 a;uniform vec4 m;uniform vec2 o,sk_t;out vec2 sk_v;void main(){sk_v=(a+.5)*sk_t;gl_Position=vec4(m.x*a.x+m.z*a.y+o.x,m.y*a.x+m.w*a.y+o.y,0.,1.);}');
      f.fs = x(gl.FRAGMENT_SHADER, `in vec2 sk_v;out vec4 sk_o;uniform float sk_k;\n${t.codigo}\nvoid main(){vec4 c=clamp(pinta(sk_v),0.,1.);sk_o=vec4(min(c.rgb,c.aaa),c.a)*sk_k;}`);
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); Object.assign(f, { p, tempo: t.tempo, unis: t.unis });
    } catch (e) { f.erro = String(e); console.error('efeito', e); }
  }
  if (f.pronto) return f; if (f.erro) return null;
  // a placa monta o programa sozinha; enquanto isso o mapa não trava, o efeito só entra alguns quadros depois
  if (PAR && !gl.getProgramParameter(f.p, PAR.COMPLETION_STATUS_KHR)) { V.espera = true; return null; }
  if (!gl.getProgramParameter(f.p, gl.LINK_STATUS)) { f.erro = gl.getShaderInfoLog(f.fs) || gl.getProgramInfoLog(f.p) || 'erro'; console.error('efeito', f.erro); return null; }
  f.u = {}; for (const { nome } of f.unis) f.u[nome] = gl.getUniformLocation(f.p, nome); for (const n of ['m', 'o', 'sk_t', 'sk_k']) f[n === 'm' ? 'm' : n] = gl.getUniformLocation(f.p, n); f.pronto = true; return f;
}
const NUM = { float: (l, v) => gl.uniform1f(l, +v), vec2: (l, v) => gl.uniform2f(l, v.x, v.y), vec3: (l, v) => gl.uniform3f(l, v.x, v.y, v.z) };
function pintaEfeito(k, x, y, r, sx, sy, alfa, agora) {
  const f = programaFx(k.sksl); if (!f) return false; usa(f); const w = k.width, h = k.height, c = Math.cos(r), s = Math.sin(r), lx = w * sx / 2, ly = h * sy / 2;
  matriz(f, x + lx * c - ly * s, y + lx * s + ly * c, r, w * sx, h * sy); gl.uniform2f(f.sk_t, w, h); gl.uniform1f(f.sk_k, alfa); const u = f.u;
  if (u.time) gl.uniform1f(u.time, agora / 1000); if (u.size) gl.uniform2f(u.size, w, h);
  for (const { name, value: v } of k.uniforms) { const l = u[name]; if (!l) continue; typeof v === 'number' ? gl.uniform1f(l, v) : v.z === undefined ? NUM.vec2(l, v) : NUM.vec3(l, v); }
  if (k.blendMode !== 'SRC_OVER') (LIGA[k.blendMode] || LIGA.SRC_OVER)(); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (k.blendMode !== 'SRC_OVER') LIGA.SRC_OVER();
  return f.tempo;
}

/* ---------- traços ---------- */
const CM = new WeakMap();
/* comandos -> contornos em linhas retas (curvas em passos), com a caixa em volta */
function contornos(cmd) {
  let r = CM.get(cmd); if (r) return r; const subs = []; let s = null, x = 0, y = 0; const novo = () => { s = { p: [[x, y]], f: false }; subs.push(s); }, curva = (n, f) => { if (!s) novo(); for (let i = 1; i <= n; i++) s.p.push(f(i / n)); [x, y] = s.p[s.p.length - 1]; };
  for (const [c, a, b, d, e, g, h] of cmd) {
    const X = x, Y = y;
    if (c === 0) { x = a; y = b; novo(); } else if (c === 1) { if (!s) novo(); x = a; y = b; s.p.push([x, y]); }
    else if (c === 2) curva(14, t => { const u = 1 - t; return [u * u * X + 2 * u * t * a + t * t * d, u * u * Y + 2 * u * t * b + t * t * e]; });
    else if (c === 3) curva(14, t => { const u = 1 - t, q = u * u + 2 * u * t * g + t * t; return [(u * u * X + 2 * u * t * g * a + t * t * d) / q, (u * u * Y + 2 * u * t * g * b + t * t * e) / q]; });
    else if (c === 4) curva(18, t => { const u = 1 - t; return [u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * d + t * t * t * g, u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * h]; });
    else if (c === 5 && s) { s.f = true;[x, y] = s.p[0]; s = null; }
  }
  const cx = [1e9, 1e9, -1e9, -1e9]; for (const q of subs) for (const [a, b] of q.p) { if (a < cx[0]) cx[0] = a; if (b < cx[1]) cx[1] = b; if (a > cx[2]) cx[2] = a; if (b > cx[3]) cx[3] = b; } if (cx[0] > cx[2]) cx.fill(0);
  CM.set(cmd, r = { subs: subs.filter(q => q.p.length > 1), cx }); return r;
}
const leque = subs => { const o = []; for (const { p } of subs) for (let k = 1; k < p.length - 1; k++) o.push(...p[0], ...p[k], ...p[k + 1]); return o; };
function pontilha(p, f, l) { const o = []; let d = [], n = 0, falta = l[0] || 1; const q = f ? p.concat([p[0]]) : p; d.push(q[0]); for (let i = 1; i < q.length; i++) { let [x0, y0] = q[i - 1]; const [x1, y1] = q[i]; let c = Math.hypot(x1 - x0, y1 - y0); while (c > falta) { const t = falta / c; x0 += (x1 - x0) * t; y0 += (y1 - y0) * t; c -= falta; if (n % 2 === 0) { d.push([x0, y0]); o.push(d); } d = [[x0, y0]]; n++; falta = l[n % l.length] || 1; } falta -= c; if (n % 2 === 0) d.push([x1, y1]); } if (n % 2 === 0 && d.length > 1) o.push(d); return o; }
const CORK = new Map(); function corK(h) { let c = CORK.get(h); if (!c) { mc.fillStyle = '#000'; mc.fillStyle = h; c = cor(/^#/.test(mc.fillStyle) ? mc.fillStyle : '#000000'); CORK.set(h, c); } return c; }
function pintaPath(k, x, y, r, sx, sy, alfa) {
  const { subs, cx } = contornos(k.commands), e = k.style, col = (c, a) => { const [R, G2, B] = corK(c); gl.uniform4f(P.cor.c, R, G2, B, a); }; if (!subs.length) return; usa(P.cor);
  // duas passadas: marca a forma no estêncil e pinta uma vez só (buracos certos, sem somar transparência onde se cruza)
  const pinta2 = (m, c, a, soma, folga) => {
    gl.enable(gl.STENCIL_TEST); gl.colorMask(false, false, false, false); gl.stencilFunc(gl.ALWAYS, 1, 255); if (soma === 'evenodd') gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); else if (soma) { gl.stencilOpSeparate(gl.FRONT, gl.KEEP, gl.KEEP, gl.INCR_WRAP); gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, gl.DECR_WRAP); } else gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    matriz(P.cor, x, y, r, sx, sy); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.colorMask(true, true, true, true); gl.stencilFunc(gl.NOTEQUAL, 0, 255); gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO); col(c, a);
    const w = (cx[2] - cx[0] + 2 * folga) * sx, h = (cx[3] - cx[1] + 2 * folga) * sy, mx = (cx[0] + cx[2]) / 2 * sx, my = (cx[1] + cx[3]) / 2 * sy, C = Math.cos(r), S = Math.sin(r); matriz(P.cor, x + mx * C - my * S, y + mx * S + my * C, r, w, h); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.STENCIL_TEST); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  };
  const af = (e.fillOpacity ?? 1) * alfa, ab = (e.strokeOpacity ?? 1) * alfa, L = e.strokeWidth;
  if (af > 0) pinta2(malha(k.commands, 'l', () => leque(subs)), e.fillColor, af, k.fillRule === 'evenodd' ? 'evenodd' : 'nonzero', 1);
  if (ab > 0 && L > 0) { const d = e.strokeDash?.length ? e.strokeDash : null, m = malha(k.commands, 's' + L + (d || ''), () => { const o = []; for (const q of subs) for (const p of d ? pontilha(q.p, q.f, d) : [q.p]) for (const n of traco(p, L, !d && q.f)) o.push(n); return o; }); if (ab >= .999) { col(e.strokeColor, 1); matriz(P.cor, x, y, r, sx, sy); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); } else pinta2(m, e.strokeColor, ab, '', L); }
}

/* ---------- textos ---------- */
const plano = t => t.type === 'RICH' && t.richText?.length ? t.richText.map(b => (b.children || []).map(c => c.text || '').join('')).join('\n') : t.plainText || '';
const TK = new Map(), quebra = (txt, w) => txt.split('\n').flatMap(l => { if (!w || mc.measureText(l).width <= w * 1.02) return [l]; const o = []; let a = ''; for (const p of l.split(' ')) { const b = a ? a + ' ' + p : p; if (a && mc.measureText(b).width > w) { o.push(a); a = p; } else a = b; } o.push(a); return o; });
function textoKit(t) {   // medidas em unidades do item
  const e = t.style, txt = plano(t), ch = [txt, t.width, t.height, e.fontSize, e.fontWeight, e.fontFamily, e.textAlign, e.textAlignVertical, e.padding, e.lineHeight].join('|'); let m = TK.get(ch); if (m) return m;
  const fonte = p => `${e.fontWeight || 400} ${p}px ${e.fontFamily && e.fontFamily !== 'Roboto' ? `'${e.fontFamily}',` : ''}Roboto,Montserrat,system-ui,sans-serif`, pad = e.padding || 0; mc.font = fonte(e.fontSize);
  const ls = quebra(txt, typeof t.width === 'number' ? t.width - 2 * pad : 0), lh = e.fontSize * (e.lineHeight || 1.5), w = typeof t.width === 'number' ? t.width : Math.max(1, ...ls.map(l => mc.measureText(l).width)) + 2 * pad, h = typeof t.height === 'number' ? t.height : ls.length * lh + 2 * pad;
  TK.set(ch, m = { ch, ls, lh, w, h, pad, fonte }); if (TK.size > 600) TK.delete(TK.keys().next().value); return m;
}
function pintaTextoKit(k, x, y, r, sx, sy, alfa) {
  const t = k.text, e = t.style; if (!plano(t)) return; const m = textoKit(t), px = e.fontSize * sy * cam().z * V.esc; if (px < 2.5) return;
  const p = [8, 12, 16, 24, 32, 48, 64, 96, 128, 192].find(n => n >= px) || 192, q = p / e.fontSize, ch = 'k|' + m.ch + '|' + p + '|' + [e.fillColor, e.fillOpacity, e.strokeColor, e.strokeOpacity, e.strokeWidth]; let g = TT.get(ch);
  if (g) g.uso = V.ultimo; else {
    const sob = Math.max(e.strokeWidth || 0, e.fontSize * .3), alt = Math.max(m.h, m.ls.length * m.lh + 2 * m.pad), cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.min(4096, Math.ceil((m.w + 2 * sob) * q)); cv.height = Math.min(4096, Math.ceil((alt + 2 * sob) * q));
    c.font = m.fonte(p); c.textBaseline = 'middle'; c.lineJoin = 'round'; c.textAlign = { CENTER: 'center', RIGHT: 'right' }[e.textAlign] || 'left'; const X = (sob + (e.textAlign === 'CENTER' ? m.w / 2 : e.textAlign === 'RIGHT' ? m.w - m.pad : m.pad)) * q, tot = m.ls.length * m.lh, y0 = e.textAlignVertical === 'MIDDLE' ? (m.h - tot) / 2 : e.textAlignVertical === 'BOTTOM' ? m.h - tot - m.pad : m.pad;
    m.ls.forEach((l, n) => { const Y = (sob + y0 + (n + .5) * m.lh) * q + p * .04; if (e.strokeWidth > 0) { c.globalAlpha = e.strokeOpacity ?? 1; c.strokeStyle = e.strokeColor; c.lineWidth = e.strokeWidth * q; c.strokeText(l, X, Y); } c.globalAlpha = e.fillOpacity ?? 1; c.fillStyle = e.fillColor; c.fillText(l, X, Y); });
    TT.set(ch, g = { t: sobe(cv), w: cv.width / q, h: cv.height / q, sob, uso: V.ultimo });
  }
  usa(P.img); gl.bindTexture(gl.TEXTURE_2D, g.t); const lx = (g.w / 2 - g.sob) * sx, ly = (g.h / 2 - g.sob) * sy, C = Math.cos(r), S = Math.sin(r); matriz(P.img, x + lx * C - ly * S, y + lx * S + ly * C, r, g.w * sx, g.h * sy); gl.uniform1f(P.img.k, alfa); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* ---------- imagens por endereço ---------- */
function imagemUrl(img) { const id = 'url:' + img.url; if (!E.imagens.has(id)) registraImagem({ id, url: img.url, w: img.width, h: img.height, nome: '', camada: '', casas: 1, fora: true }); return id; }
function pintaImagemKit(k, x, y, r, sx, sy, alfa) {
  const t = textura(imagemUrl(k.image)); if (!t) return; const q = G / k.grid.dpi, w = k.image.width * q * sx, h = k.image.height * q * sy, lx = (k.image.width / 2 - k.grid.offset.x) * q * sx, ly = (k.image.height / 2 - k.grid.offset.y) * q * sy, C = Math.cos(r), S = Math.sin(r);
  usa(P.img); gl.bindTexture(gl.TEXTURE_2D, t); matriz(P.img, x + lx * C - ly * S, y + lx * S + ly * C, r, w, h); gl.uniform1f(P.img.k, alfa); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* ---------- caixa e desenho de um item no formato da extensão ---------- */
function caixaKit(k) {
  if (k.type === 'EFFECT') return [0, 0, k.width, k.height]; if (k.type === 'TEXT') { const m = textoKit(k.text); return [0, 0, m.w, m.h]; }
  if (k.type === 'PATH') { const c = contornos(k.commands).cx, e = (k.style.strokeWidth || 0) / 2; return [c[0] - e, c[1] - e, c[2] + e, c[3] + e]; }
  if (k.type === 'IMAGE') { const q = G / k.grid.dpi, o = k.grid.offset; return [-o.x * q, -o.y * q, (k.image.width - o.x) * q, (k.image.height - o.y) * q]; }
  return [0, 0, 1, 1];
}
/* devolve verdadeiro se o desenho se anima sozinho (usa o relógio) */
function pintaKit(k, x, y, r, sx, sy, alfa, agora) {
  if (k.type === 'EFFECT') return pintaEfeito(k, x, y, r, sx, sy, alfa, agora);
  if (k.type === 'PATH') pintaPath(k, x, y, r, sx, sy, alfa); else if (k.type === 'TEXT') pintaTextoKit(k, x, y, r, sx, sy, alfa); else if (k.type === 'IMAGE') pintaImagemKit(k, x, y, r, sx, sy, alfa);
  return false;
}
/* os desenhos locais, por camada e ordem; refeito só quando a lista muda */
let LOC = { v: -1, l: [] };
function locaisEmOrdem() { const H = window.__obr; if (!H) return []; if (LOC.v !== H.versao) LOC = { v: H.versao, l: H.locais.filter(i => i.visible !== false).map(i => ({ i, n: NIVEL[DE_KIT[i.layer]] ?? 5, z: i.zIndex || 0 })).sort((a, b) => a.n - b.n || a.z - b.z) }; return LOC.l; }
function pintaLocal({ i }, x0, y0, x1, y1, agora) {
  if (localEscondido(i)) return false;
  let x = i.position.x, y = i.position.y; const p = i.attachedTo && E.arrasto && E.arrasto.get(i.attachedTo); if (p) { const t = itens().get(i.attachedTo); if (t && p.x !== undefined) { x += p.x - t.x; y += p.y - t.y; } }
  const b = caixaKit(i), sx = i.scale.x, sy = i.scale.y; if (!i.rotation) { if (x + b[2] * sx < x0 || x + b[0] * sx > x1 || y + b[3] * sy < y0 || y + b[1] * sy > y1) return false; }
  V.locais++; return pintaKit(i, x, y, i.rotation * Math.PI / 180, sx, sy, 1, agora);
}
