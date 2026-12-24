/* Mapa próprio · imagens animadas: WebM e MP4 (vídeo), GIF, WebP e PNG animados (quadros).
   ent.blob continua sendo a imagem parada (o primeiro quadro: miniatura, editor, aparelho que não toca) e ent.anim é o arquivo que se move.
   Só toca o que está à vista: cada desenho marca a hora em "visto"; sem isso, o tocador para sozinho. O mapa redesenha no máximo 30 vezes
   por segundo por causa delas, e só quando chega quadro novo. A mesma imagem em vários tokens usa um tocador só. */
const AN = new Map(), MAXAN = 16; let anT = 0, anU = 0, animaOn = lerLocal('mapa:anim', 1) !== 0;
const pedeAnim = () => { if (!anT) anT = setTimeout(() => { anT = 0; anU = performance.now(); suja(); }, Math.max(0, 33 - performance.now() + anU)); };
const dorme = ms => new Promise(r => setTimeout(r, ms)), larg = f => f.videoWidth || f.displayWidth || f.width, alt = f => f.videoHeight || f.displayHeight || f.height;
/* o tipo pela extensão: há seletor de arquivos do Android que não diz */
const TIPOS = { gif: 'image/gif', webp: 'image/webp', png: 'image/png', apng: 'image/png', webm: 'video/webm', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', jpg: 'image/jpeg', jpeg: 'image/jpeg', avif: 'image/avif' };
const tipoDe = f => f.type || TIPOS[(f.name || '').split('.').pop().toLowerCase()] || '';
const paraVer = f => /^(image|video)\//.test(tipoDe(f));

/* a textura do quadro atual; null = ainda não há (ou desligado): usa a parada */
function texAnim(id, ent) {
  if (!animaOn) return null; let a = AN.get(id); if (!a) { a = { tex: null, visto: 0, novo: null, toca: false, vivo: true, mapa: ent.camada === 'mapa', liga() { } }; AN.set(id, a); (ent.anim.type.startsWith('video/') ? tocaVideo : tocaQuadros)(a, ent.anim).then(() => pedeAnim(), e => { a.falhou = true; console.warn('animação', ent.nome, e); }); }
  a.visto = performance.now(); if (!a.toca && !a.falhou && [...AN.values()].filter(x => x.toca).length < MAXAN) a.liga(); if (a.novo) { const f = a.novo; a.novo = null; try { sobeQuadro(a, f); } catch (e) { a.falhou = true; } if (f.close) f.close(); } return a.tex;
}
function sobeQuadro(a, f) {
  const w = larg(f), h = alt(f), m = a.mapa ? MAXTEX() : 1024, k = m / Math.max(w, h); if (!w) return;
  if (k < 1) { const c = a.cv || (a.cv = novaTela(Math.round(w * k), Math.round(h * k), () => { })), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(f, 0, 0, c.width, c.height); f = c; }
  const mip = !a.mapa; if (!a.tex) { a.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, a.tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } else gl.bindTexture(gl.TEXTURE_2D, a.tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); if (mip) gl.generateMipmap(gl.TEXTURE_2D); a.quadros = (a.quadros || 0) + 1;
}
async function abreVideo(blob) {
  const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.url = URL.createObjectURL(blob); v.src = v.url;
  const ok = new Promise((r, n) => { v.onloadeddata = r; v.onerror = () => n(Error('Este aparelho não toca este vídeo')); setTimeout(() => n(Error('O vídeo não respondeu')), 9000); }); v.play().catch(() => { }); try { await ok; } catch (e) { URL.revokeObjectURL(v.url); throw e; } return v;
}
async function tocaVideo(a, blob) {
  const v = await abreVideo(blob); if (!a.vivo) { v.pause(); return URL.revokeObjectURL(v.url); } a.v = v; a.novo = v; a.toca = !v.paused;
  const cada = () => { if (!a.vivo) return; if (!a.toca || performance.now() - a.visto > 1500 && !document.hidden) { a.toca = false; v.pause(); return; } a.novo = v; pedeAnim(); prox(); };
  const prox = () => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(cada) : setTimeout(cada, 40);
  a.liga = () => { a.toca = true; v.play().then(prox, () => { a.toca = false; }); }; if (a.toca) prox();
}
async function tocaQuadros(a, blob) {
  if (!self.ImageDecoder || !await ImageDecoder.isTypeSupported(blob.type)) throw Error('sem leitor de quadros'); const d = new ImageDecoder({ data: await blob.arrayBuffer(), type: blob.type }); await Promise.all([d.tracks.ready, d.completed]); const n = d.tracks.selectedTrack.frameCount; let k = 0; a.fecha = () => d.close();
  a.liga = async () => {
    a.toca = true; let fim = performance.now(), dur = 0; try { while (a.vivo && performance.now() - a.visto < dur + 900) { const { image } = await d.decode({ frameIndex: k }); if (!a.vivo) { image.close(); break; } if (a.novo) a.novo.close(); a.novo = image; pedeAnim(); k = (k + 1) % n; dur = (image.duration || 0) / 1000; if (dur <= 10) dur = 100; fim = Math.max(fim + dur, performance.now()); await dorme(fim - performance.now()); } } catch (e) { if (a.vivo) a.falhou = true; } a.toca = false;
  };
}
function soltaAnim(id) { const a = AN.get(id); if (!a) return; AN.delete(id); a.vivo = a.toca = false; if (a.v) { a.v.pause(); a.v.removeAttribute('src'); a.v.load(); URL.revokeObjectURL(a.v.url); } else { if (a.novo) a.novo.close(); if (a.fecha) try { a.fecha(); } catch (e) { /* já fechado */ } } if (a.tex) gl.deleteTexture(a.tex); }
/* ao trocar de cena ou voltar ao início, larga o que a cena nova não usa */
function limpaAnim() { const usa = new Set(E.sala ? [...itens().values()].map(i => i.im) : []); for (const id of [...AN.keys()]) if (!usa.has(id)) soltaAnim(id); }
function ligaAnim(on) { animaOn = on; try { localStorage.setItem('mapa:anim', on ? '1' : '0'); } catch (e) { /* sem espaço */ } if (!on) for (const id of [...AN.keys()]) soltaAnim(id); suja(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && AN.size) suja(); }); addEventListener('pointerup', () => { if ([...AN.values()].some(a => a.v && !a.toca && performance.now() - a.visto > 1500)) suja(); }); // economia de bateria segura o vídeo até haver um toque

/* arquivo enviado -> { bmp: primeiro quadro, blob: imagem parada, anim: o arquivo (só quando se move) } */
async function abreArquivo(f) {
  const tipo = tipoDe(f), arq = f.type ? f : new Blob([f], { type: tipo }), para = async bmp => { const c = novaTela(bmp.width, bmp.height, x => x.drawImage(bmp, 0, 0)); return { bmp, blob: await new Promise(r => c.toBlob(r, 'image/webp', .92)), anim: arq }; };
  if (tipo.startsWith('video/')) { const v = await abreVideo(arq); try { if (v.requestVideoFrameCallback) await Promise.race([new Promise(r => v.requestVideoFrameCallback(r)), dorme(700)]); v.pause(); return await para(await createImageBitmap(v)); } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(v.url); } }
  if (self.ImageDecoder && /gif|webp|png|avif/.test(tipo) && await ImageDecoder.isTypeSupported(tipo)) try { const d = new ImageDecoder({ data: await arq.arrayBuffer(), type: tipo }); await Promise.all([d.tracks.ready, d.completed]); const move = d.tracks.selectedTrack.animated && d.tracks.selectedTrack.frameCount > 1; let bmp; if (move) { const { image } = await d.decode({ frameIndex: 0 }); bmp = await createImageBitmap(image); image.close(); } d.close(); if (move) return await para(bmp); } catch (e) { /* segue como imagem parada */ }
  return { bmp: await createImageBitmap(arq), blob: arq };
}
