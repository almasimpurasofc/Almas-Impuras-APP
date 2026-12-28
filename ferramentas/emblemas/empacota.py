"""python empacota.py <pasta do faz.py> [pasta da extensão]   arredonda os cantos e grava:
   app: habilidades/ e magias/ (288 px), efeitos/ (192 px), src/habilidades-ico.js e src/magias-ico.js; extensão: public/habilidades e public/magias (160 px), public/efeitos (128 px) e os mesmos dois arquivos em src/."""
import sys, os
from PIL import Image, ImageDraw
from multiprocessing import Pool
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); org = os.path.abspath(sys.argv[1]); ext = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''; os.chdir(RAIZ)
SAI = {q: [(d, a, 76)] + ([(f'{ext}/public/{d}', b, 72)] if ext else []) for q, d, a, b in (('hab', 'habilidades', 288, 160), ('mag', 'magias', 288, 160), ('ef', 'efeitos', 192, 128))}
L = {q: sorted(f[:-4] for f in os.listdir(f'{org}/{q}') if f.endswith('.png')) for q in SAI}
def um(t):
    q, k = t; im = Image.open(f'{org}/{q}/{k}.png').convert('RGB'); n = im.width; a = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), n * .30, fill=255); im.putalpha(a.resize((n, n), 1))
    return [(im.resize((s, s), Image.LANCZOS).save(f'{d}/{k}.webp', quality=c, alpha_quality=70, method=6), os.path.getsize(f'{d}/{k}.webp'))[1] for d, s, c in SAI[q]]
if __name__ == '__main__':
    sys.path.insert(0, AQUI); from faz import H, EL, magias, efeitos
    hab = {k for k in H if k not in magias.M and H[k][0].__module__ != 'prova'}; assert set(L['hab']) == hab and set(L['mag']) == set(magias.M) and len(L['ef']) == len(efeitos.F) * len(EL), {q: len(v) for q, v in L.items()}
    for v in SAI.values(): [os.makedirs(d, exist_ok=True) for d, *_ in v]
    with Pool(3) as p: T = {q: p.map(um, [(q, k) for k in L[q]], 8) for q in SAI}
    C = '/* GERADO por ferramentas/emblemas/empacota.py do APP: habilidades em habilidades/<id>.webp; símbolos dos efeitos criados em efeitos/<tipo>-<elemento>.webp. */\n'
    h = 'ICOH = {' + ', '.join(f"'{k}': '{H[k][1]}'" for k in L['hab']) + '}'; e = 'ICOE = {' + ', '.join(f"{k}: '{v[1]}'" for k, v in efeitos.F.items()) + '}'
    M = '/* GERADO por ferramentas/emblemas/empacota.py do APP: magias com ícone em magias/<id>.webp. */\n'; l = repr(' '.join(L['mag'])) + ".split(' ');\n"
    for r, x in [('.', '')] + ([(ext, 'export ')] if ext else []):
        open(r + '/src/habilidades-ico.js', 'w', encoding='utf-8').write(C + f'{x}const {h};\n{x}const {e};\n'); open(r + '/src/magias-ico.js', 'w', encoding='utf-8').write(M + (f'const ICOM=' if not x else 'export const ICOM = ') + l)
    print({q: (len(v), [sum(x) // 1024 for x in zip(*v)]) for q, v in T.items()}, 'KB')
