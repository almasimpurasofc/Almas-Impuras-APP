"""python prova.py <pasta das folhas> <itens/*.webp do item> <saida>: mostra quadros de cada efeito com e sem o item, já coloridos."""
import sys, glob
from pathlib import Path
import numpy as np
from PIL import Image
from efeitos import FX
p, item, sai = Path(sys.argv[1]), sys.argv[2], sys.argv[3]; ids = sys.argv[4:] or [Path(f).stem for f in sorted(glob.glob(str(p / '*.webp'))) if not f.endswith('-m.webp')]
cor = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def quadros(id):
    o = np.asarray(Image.open(p / f'{id}.webp').convert('L')); D = o.shape[1] // 16; lut = np.stack([np.interp(np.arange(256), [0, 64, 128, 192, 255], [cor(x)[j] for x in FX[id][2]]) for j in range(3)], 1)
    def um(k, cam): y, x = (cam * 6 + k // 8) * D, k % 8 * D; return np.dstack([lut[o[y:y + D, x:x + D]], o[y:y + D, x + 8 * D:x + 9 * D]]).astype('uint8')
    return um, D, 0
def fundo(D):
    y, x = np.mgrid[0:D, 0:D] / D; t = np.clip(np.hypot(x - .5, y - .38) / .78, 0, 1)[..., None]; return Image.fromarray(np.dstack([np.array([0x4b, 0x17, 0x22]) * (1 - t) + np.array([0x23, 0x0a, 0x10]) * t, np.full((D, D), 255)]).astype('uint8'))
def monta(id, k, com=True, z=1):
    um, D, _ = quadros(id) if not isinstance(id, tuple) else id; b = fundo(D); b.alpha_composite(Image.fromarray(um(k, 0)))
    if com: i = Image.open(item).convert('RGBA'); i.thumbnail((int(D * .86),) * 2); b.alpha_composite(i, ((D - i.width) // 2, (D - i.height) // 2))
    b.alpha_composite(Image.fromarray(um(k, 1))); return b.convert('RGB')
if __name__ == '__main__':
    n = 6; o = Image.new('RGB', (n * 164 * 2 + 12, len(ids) * 164)) if len(ids) < 8 else None
    if o:
        for r, id in enumerate(ids):
            q = quadros(id)
            for j in range(n): o.paste(monta(q, j * 8), (j * 164, r * 164)); o.paste(monta(q, j * 8, False), (n * 164 + 12 + j * 164, r * 164))
    else:
        o = Image.new('RGB', (7 * 164, 4 * 164))
        for r, id in enumerate(ids): q = quadros(id); o.paste(monta(q, 9), (r % 7 * 164, r // 7 * 328)); o.paste(monta(q, 25, False), (r % 7 * 164, r // 7 * 328 + 164))
    o.save(sai)
