/* Confere a tradução dos efeitos da extensão (mapa/src/sksl.js) contra o Skia, o motor que o Owlbear usa.
   1) node mapa/ferramentas/programas.mjs <extensão> programas.json   2) node teste/efeitos_mapa.mjs programas.json <pasta do canvaskit-wasm> [pasta das fotos]
   Desenha cada amostra nos dois e compara ponto a ponto. Sai com erro se algum programa não compila ou passa da tolerância. */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..'), r = createRequire(import.meta.url), { chromium } = r('playwright');
const [, , lista, ck, fotos] = process.argv, P = JSON.parse(readFileSync(lista)), sksl = readFileSync(raiz + '/mapa/src/sksl.js', 'utf8'), N = 3;
if (fotos) mkdirSync(fotos, { recursive: true });
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function parte(k) {
  const pg = await nav.newPage(); await pg.route('http://teste/**', t => { const u = new URL(t.request().url()).pathname; return u === '/' ? t.fulfill({ contentType: 'text/html', body: '<canvas id=a></canvas><canvas id=b></canvas>' }) : t.fulfill({ contentType: u.endsWith('wasm') ? 'application/wasm' : 'text/javascript', body: readFileSync(ck + '/bin' + u) }); });
  await pg.goto('http://teste/'); await pg.addScriptTag({ url: '/canvaskit.js' }); await pg.addScriptTag({ content: sksl + ';window.SKSL=SKSL' });
  await pg.evaluate(async () => {
    const T = 192; const CK = await CanvasKitInit({ locateFile: f => '/' + f }), a = document.querySelector('#a'), b = document.querySelector('#b'); a.width = a.height = b.width = b.height = T;
    const sup = CK.MakeWebGLCanvasSurface(a, CK.ColorSpace.SRGB, { antialias: 0 }) || (() => { throw Error('Skia sem WebGL'); })();
    const gl = b.getContext('webgl2', { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true }); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0);
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const vs = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const chute = { prog: [.5], budget: [10], opac: [1], rin: [.6] };
    window.confere = (x, foto) => {
      const s = { nome: x.nome, max: 0, med: 0, fora: 0, vazio: true, n: 0 }; let ef, p, tr;
      ef = CK.RuntimeEffect.Make(x.sk, m => { s.erroSkia = m; }); if (!ef) return s;
      try { tr = SKSL.traduz(x.sk); p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;out vec4 saida;uniform float sk_h;\n${tr.codigo}\nvoid main(){vec2 c=vec2(gl_FragCoord.x,${T}.-gl_FragCoord.y)*sk_h;saida=pinta(c);}`)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); } catch (e) { s.erro = String(e.message || e); return s; }
      const nomes = Array.from({ length: ef.getUniformCount() }, (_, i) => [ef.getUniformName(i), ef.getUniform(i)]);
      const am = x.am.length ? x.am : [{ w: 200, h: 200, u: {} }];
      for (const m of am) for (const time of tr.tempo && (!m.u.prog || m.u.prog[0] < 0) ? [.4, 3.7, 61.3] : [3.7]) {
        const E = T / Math.max(m.w, m.h), val = (n, c) => n === 'time' ? [time] : n === 'size' ? [m.w, m.h] : m.u[n] && m.u[n].length === c ? m.u[n] : chute[n] && c === 1 ? chute[n] : [.62, .41, .27, .5].slice(0, c);
        const cv = sup.getCanvas(); cv.clear(CK.TRANSPARENT); const pt = new CK.Paint(), se = ef.makeShader(nomes.flatMap(([n, u]) => val(n, u.columns * u.rows * (u.slots > u.columns * u.rows ? 1 : 1)))); pt.setShader(se); pt.setAntiAlias(false); cv.save(); cv.scale(E, E); cv.drawRect(CK.XYWHRect(0, 0, m.w, m.h), pt); cv.restore(); sup.flush();
        const A = cv.readPixels(0, 0, { width: T, height: T, colorType: CK.ColorType.RGBA_8888, alphaType: CK.AlphaType.Premul, colorSpace: CK.ColorSpace.SRGB }); pt.delete(); se.delete();
        gl.viewport(0, 0, T, T); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const W = Math.round(m.w * E), H = Math.round(m.h * E); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, T - H, W, H); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform1f(gl.getUniformLocation(p, 'sk_h'), 1 / E);
        for (const u of tr.unis) { const c = { float: 1, vec2: 2, vec3: 3, vec4: 4 }[u.tipo]; if (!c) { s.erro = 'uniforme ' + u.tipo; return s; } gl['uniform' + c + 'fv'](gl.getUniformLocation(p, u.nome), val(u.nome, c)); }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); const B = new Uint8Array(T * T * 4); gl.readPixels(0, 0, T, T, gl.RGBA, gl.UNSIGNED_BYTE, B);
        let soma = 0, max = 0, fora = 0; for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { let d = 0; for (let c = 0; c < 4; c++) { const va = A[(y * T + X) * 4 + c], vb = B[((T - 1 - y) * T + X) * 4 + c]; if (va) s.vazio = false; d = Math.max(d, Math.abs(va - vb)); if (c < 3 && va > A[(y * T + X) * 4 + 3] + 1) s.brilha = 1; } soma += d; if (d > max) max = d; if (d > 8) fora++; }
        s.n++; const f = fora / (W * H) * 100; if (f > s.fora || !s.foto) { s.pior = { ...m, time }; if (foto) s.foto = [a.toDataURL(), b.toDataURL()]; } s.max = Math.max(s.max, max); s.med = Math.max(s.med, soma / (W * H)); s.fora = Math.max(s.fora, f);
      }
      gl.deleteProgram(p); ef.delete(); return s;
    };
  });
  const o = []; for (let i = k; i < P.length; i += N) o.push([i, await pg.evaluate(([x, f]) => confere(x, f), [P[i], !!fotos])]); return o;
}
const R = (await Promise.all(Array.from({ length: N }, (_, k) => parte(k)))).flat().sort((a, b) => a[0] - b[0]).map(x => x[1]); await nav.close();
const ruins = R.filter(s => s.erro || s.erroSkia || s.fora > .5), cal = R.filter(s => !s.erro && !s.erroSkia);
console.log(`${R.length} programas · ${cal.reduce((a, s) => a + s.n, 0)} comparações · erros de tradução ${R.filter(s => s.erro).length} · erros no Skia ${R.filter(s => s.erroSkia).length}`);
console.log(`pontos com diferença acima de 8/255: pior programa ${Math.max(...cal.map(s => s.fora)).toFixed(3)}% · diferença média, pior programa ${Math.max(...cal.map(s => s.med)).toFixed(3)}/255 · idênticos (≤2) ${cal.filter(s => s.max <= 2).length} · vazios ${cal.filter(s => s.vazio).map(s => s.nome).join('; ') || 'nenhum'} · brilho além do alfa ${cal.filter(s => s.brilha).length}`);
for (const s of ruins.slice(0, 40)) console.log('-', s.nome, s.erro || s.erroSkia ? (s.erro || s.erroSkia).slice(0, 260) : `fora ${s.fora.toFixed(2)}% média ${s.med.toFixed(2)} max ${s.max}`);
if (fotos) writeFileSync(fotos + '/r.json', JSON.stringify(R));
process.exit(ruins.length ? 1 : 0);
