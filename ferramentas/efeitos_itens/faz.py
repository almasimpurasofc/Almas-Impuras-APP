"""python faz.py <pasta> [ids]: calcula os efeitos e grava em tons de cinza, sem transparência (a cor entra no aparelho, em src/itens-fx.js):
<id>.webp   = 16 x 12 quadros: à esquerda o tom, à direita a opacidade; 48 da camada de trás e, embaixo, 48 da da frente
<id>-m.webp = 16 x 6, as duas camadas juntas, para a lista de escolha
Precisa de numpy, scipy e Pillow. Depois: python empacota.py <pasta>."""
import sys, time
from pathlib import Path
from PIL import Image
from base import *
from efeitos import FX
def reduz(q, n=SAI):
    if S % n == 0: return q.reshape(n, S // n, n, S // n).mean((1, 3))
    return np.asarray(Image.fromarray(q.astype('float32')).resize((n, n), Image.BOX))
def par(v, a, n):
    """v já vem multiplicado por a; onde é transparente o tom é o do vizinho, para a borda não escurecer"""
    a = sat(reduz(a, n)); v = reduz(v, n); b = nd.gaussian_filter(a, 4) + 1e-4; return sat(np.where(a > .02, v / np.maximum(a, .02), nd.gaussian_filter(v, 4) / b)), a
def folha(id, pasta):
    f, fps, cores = FX[id]; L = f(); g, m = np.zeros((SAI * 12, SAI * 16)), np.zeros((MINI * 6, MINI * 16))
    def poe(o, n, y, x, va): y *= n; x *= n; o[y:y + n, x:x + n], o[y:y + n, x + 8 * n:x + 9 * n] = va
    for k, (F, T) in enumerate(L):
        poe(g, SAI, k // 8, k % 8, par(F.v, F.a, SAI)); poe(g, SAI, k // 8 + 6, k % 8, par(T.v, T.a, SAI)); poe(m, MINI, k // 8, k % 8, par(T.v + F.v * (1 - T.a), T.a + F.a * (1 - T.a), MINI))
    for o, x in ((g, ''), (m, '-m')): Image.fromarray((o * 255 + .5).astype('uint8')).convert('RGB').save(pasta / f'{id}{x}.webp', quality=64, method=6)
if __name__ == '__main__':
    p = Path(sys.argv[1]); p.mkdir(parents=True, exist_ok=True)
    for id in sys.argv[2:] or FX: t = time.time(); folha(id, p); print(id, f'{time.time() - t:.0f}s', *((p / f'{id}{x}.webp').stat().st_size // 1024 for x in ('', '-m')), 'KB', flush=True)
