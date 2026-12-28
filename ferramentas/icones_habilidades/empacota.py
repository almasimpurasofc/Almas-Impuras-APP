"""python empacota.py <pasta do faz.py> [pasta da extensão]
   → habilidades/<id>.webp (288 px), efeitos/<tipo>-<elemento>.webp (192 px) e src/habilidades-ico.js; na extensão, public/habilidades (160 px), public/efeitos (128 px) e src/habilidades-ico.js."""
import sys, os
from PIL import Image, ImageDraw
from multiprocessing import Pool
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); org = os.path.abspath(sys.argv[1]); ext = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''; os.chdir(RAIZ)
SAI = {'hab': [('habilidades', 288, 78)] + ([(ext + '/public/habilidades', 160, 74)] if ext else []), 'ef': [('efeitos', 192, 72)] + ([(ext + '/public/efeitos', 128, 70)] if ext else [])}
L = {q: sorted(f[:-4] for f in os.listdir(f'{org}/{q}') if f.endswith('.png')) for q in SAI}
def um(t):
    q, k = t; im = Image.open(f'{org}/{q}/{k}.png').convert('RGB'); n = im.width; m = round(n * .034); im = im.crop((m, m, n - m, n - m)); n = im.width; a = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), n * .17, fill=255); im.putalpha(a.resize((n, n), 1))
    return [(im.resize((s, s), Image.LANCZOS).save(f'{d}/{k}.webp', quality=c, alpha_quality=70, method=6), os.path.getsize(f'{d}/{k}.webp'))[1] for d, s, c in SAI[q]]
if __name__ == '__main__':
    sys.path.insert(0, AQUI); from faz import H, E_, EL
    assert set(L['hab']) == set(H) and len(L['ef']) == len(E_) * len(EL), (set(H) ^ set(L['hab']), len(L['ef']), len(E_) * len(EL))
    for v in SAI.values(): [os.makedirs(d, exist_ok=True) for d, *_ in v]
    with Pool(3) as p: T = {q: p.map(um, [(q, k) for k in L[q]]) for q in SAI}
    C = '/* GERADO por ferramentas/icones_habilidades/empacota.py do APP: habilidades em habilidades/<id>.webp; símbolos dos efeitos criados em efeitos/<tipo>-<elemento>.webp. */\n'
    h = 'ICOH = {' + ', '.join(f"'{k}': '{H[k][1]}'" for k in L['hab']) + '}'; e = 'ICOE = {' + ', '.join(f"{k}: '{v[1]}'" for k, v in E_.items()) + '}'
    open('src/habilidades-ico.js', 'w', encoding='utf-8').write(C + f'const {h};\nconst {e};\n')
    if ext: open(ext + '/src/habilidades-ico.js', 'w', encoding='utf-8').write(C + f'export const {h};\nexport const {e};\n')
    print({q: (len(v), [sum(x) // 1024 for x in zip(*v)]) for q, v in T.items()}, 'KB')
