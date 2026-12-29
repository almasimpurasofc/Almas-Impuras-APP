"""Runas dos oito elementos no estilo entalhado (pedido do dono: "manter as runas, só mudar o estilo visual").
   A forma sai da fonte oficial do livro (fontes/livro/AlmasImpuras-Simbolos.woff2), sem redesenhar nada: só cresce até encher o quadro e o traço
   engrossa um pouco para ler com 18 px.
   python runas.py <pasta da extensão>   grava runas/<elemento>.webp no app (192 px) e public/runas/ na extensão (128 px)."""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from emblema import *
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
R = {'ar': ('R', 'Ar'), 'agua': ('A', 'Água'), 'terra': ('T', 'Terra'), 'fogo': ('F', 'Fogo'), 'eletricidade': ('E', 'Eletricidade'), 'luz': ('L', 'Luz'), 'trevas': ('S', 'Trevas'), 'criacao': ('C', 'Criação')}
def forma(letra):
    f = TTFont(f'{RAIZ}/fontes/livro/AlmasImpuras-Simbolos.woff2'); gs = f.getGlyphSet(); p = DecomposingRecordingPen(gs); gs[f.getBestCmap()[ord(letra)]].draw(p); C, c = [], []
    for op, a in p.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'curveTo': z = [np.array(q, float) for q in (c[-1], *a)]; c += [tuple((1 - t) ** 3 * z[0] + 3 * (1 - t) ** 2 * t * z[1] + 3 * (1 - t) * t * t * z[2] + t ** 3 * z[3]) for t in np.linspace(0, 1, 9)[1:]]
        elif op == 'qCurveTo':
            q = [np.array(z, float) for z in a]; a0 = np.array(c[-1], float)
            for i in range(len(q) - 1): b = q[i]; d = q[i + 1] if i == len(q) - 2 else (q[i] + q[i + 1]) / 2; c += [tuple((1 - t) ** 2 * a0 + 2 * (1 - t) * t * b + t * t * d) for t in np.linspace(0, 1, 9)[1:]]; a0 = d
        elif op in ('closePath', 'endPath') and len(c) > 2: C.append(pol(c)); c = []
    g = C[0]
    for z in C[1:]: g = g.symmetric_difference(z)   # furo dentro da forma, se houver
    x0, y0, x1, y1 = g.bounds; k = 1.44 / max(x1 - x0, y1 - y0, 1); g = scale(translate(g, -(x0 + x1) / 2, -(y0 + y1) / 2), k, k, origin=(0, 0))
    return g.simplify(.006).buffer(.030, join_style=2, mitre_limit=3)
def desenha(k, n=640):
    l, cor = R[k]; g = forma(l); return pinta(E(g), cor, n, 11 + sum(map(ord, k)) % 60)
if __name__ == '__main__':
    for k in R:
        im = desenha(k).resize((288, 288), Image.LANCZOS); a = Image.new('L', (576, 576)); ImageDraw.Draw(a).rounded_rectangle((0, 0, 575, 575), 576 * .15, fill=255); im.putalpha(a.resize((288, 288), 1))
        for d, s in ((f'{RAIZ}/runas', 192), (f'{sys.argv[1]}/public/runas', 128)): os.makedirs(d, exist_ok=True); im.resize((s, s), Image.LANCZOS).save(f'{d}/{k}.webp', quality=78, alpha_quality=70, method=6)
    print(len(R), 'runas')
