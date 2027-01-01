"""python empacota.py <pasta do faz.py> [pasta da extensão]   arredonda os cantos e grava:
   app: habilidades/ e magias/ (288 px), efeitos/ (192 px), src/habilidades-ico.js e src/magias-ico.js; extensão: public/habilidades e public/magias (160 px), public/efeitos (128 px) e os mesmos dois arquivos em src/.
   Condições: condicoes/ no app (192 px); na extensão, public/cond/<id>.webp (128 px, painéis) e public/cond/<id>.png (medalhão redondo com aro, em volta do token). Só elas: python empacota.py <pasta> <extensão> cond
   Só as magias que estão na pasta (redesenho, sem mexer nas listas): python empacota.py <pasta> <extensão> mag
   Só os emblemas que estão na pasta (novos), com as listas completas: python empacota.py <pasta> <extensão> novos"""
import sys, os
from PIL import Image, ImageDraw
from multiprocessing import Pool
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..'); org = os.path.abspath(sys.argv[1]); ext = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''; SO = sys.argv[3:]; os.chdir(RAIZ)
SAI = {q: [(d, a, 76)] + ([(f'{ext}/public/{d}', b, 72)] if ext else []) for q, d, a, b in (('hab', 'habilidades', 288, 160), ('mag', 'magias', 288, 160), ('ef', 'efeitos', 192, 128))}
L = {} if SO == ['cond'] else {q: sorted(f[:-4] for f in (os.listdir(f'{org}/{q}') if os.path.isdir(f'{org}/{q}') else ()) if f.endswith('.png')) for q in SAI}
def um(t):
    q, k = t; im = Image.open(f'{org}/{q}/{k}.png').convert('RGB'); n = im.width; a = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), n * .30, fill=255); im.putalpha(a.resize((n, n), 1))
    return [(im.resize((s, s), Image.LANCZOS).save(f'{d}/{k}.webp', quality=c, alpha_quality=70, method=6), os.path.getsize(f'{d}/{k}.webp'))[1] for d, s, c in SAI[q]]
def condicoes_(C, COR):
    os.makedirs('condicoes', exist_ok=True); n = 288
    for k, (_, _, cor) in C.items():
        if not os.path.exists(f'{org}/cond/{k}.png'): continue   # só as que foram desenhadas agora
        im = Image.open(f'{org}/cond/{k}.png').convert('RGB'); a = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), n * .30, fill=255); im.putalpha(a.resize((n, n), 1)); im.resize((192, 192), Image.LANCZOS).save(f'condicoes/{k}.webp', quality=76, alpha_quality=70, method=6)
        if not ext: continue
        im.resize((128, 128), Image.LANCZOS).save(f'{ext}/public/cond/{k}.webp', quality=74, alpha_quality=70, method=6)
        t = Image.open(f'{org}/cond/{k}-t.png').convert('RGB').resize((n * 2, n * 2), Image.LANCZOS); a = Image.new('L', t.size); ImageDraw.Draw(a).ellipse((2, 2, n * 2 - 3, n * 2 - 3), fill=255); d = ImageDraw.Draw(t); d.ellipse((2, 2, n * 2 - 3, n * 2 - 3), outline='#0a0506', width=14); d.ellipse((14, 14, n * 2 - 15, n * 2 - 15), outline=COR[cor][0], width=17); t.putalpha(a); t.resize((128, 128), Image.LANCZOS).save(f'{ext}/public/cond/{k}.png', optimize=True)
    print('condições', len(C))
if __name__ == '__main__':
    sys.path.insert(0, AQUI); from faz import H, EL, COR, magias, efeitos, condicoes
    if SO == ['mag']:
        assert set(L['mag']) <= set(magias.M)
        with Pool(3) as p: print(len(p.map(um, [('mag', k) for k in L['mag']], 8)), 'magias')
        sys.exit()
    if SO != ['novos']: condicoes_(condicoes.C, COR)
    if SO == ['cond']: sys.exit()
    hab = {k for k in H if k not in magias.M and H[k][0].__module__ not in ('prova', 'condicoes')}; N = L
    if SO == ['novos']: L = {'hab': sorted(hab), 'mag': sorted(magias.M), 'ef': [0] * len(efeitos.F) * len(EL)}
    assert set(L['hab']) == hab and set(L['mag']) == set(magias.M) and len(L['ef']) == len(efeitos.F) * len(EL), {q: len(v) for q, v in L.items()}
    for v in SAI.values(): [os.makedirs(d, exist_ok=True) for d, *_ in v]
    with Pool(3) as p: T = {q: p.map(um, [(q, k) for k in N[q]], 8) for q in SAI}
    C = '/* GERADO por ferramentas/emblemas/empacota.py do APP: habilidades em habilidades/<id>.webp; símbolos dos efeitos criados em efeitos/<tipo>-<elemento>.webp. */\n'
    h = 'ICOH = {' + ', '.join(f"'{k}': '{H[k][1]}'" for k in L['hab']) + '}'; e = 'ICOE = {' + ', '.join(f"{k}: '{v[1]}'" for k, v in efeitos.F.items()) + '}'
    M = '/* GERADO por ferramentas/emblemas/empacota.py do APP: magias com ícone em magias/<id>.webp. */\n'; l = repr(' '.join(L['mag'])) + ".split(' ');\n"
    for r, x in [('.', '')] + ([(ext, 'export ')] if ext else []):
        open(r + '/src/habilidades-ico.js', 'w', encoding='utf-8').write(C + f'{x}const {h};\n{x}const {e};\n'); open(r + '/src/magias-ico.js', 'w', encoding='utf-8').write(M + (f'const ICOM=' if not x else 'export const ICOM = ') + l)
    print({q: (len(v), [sum(x) // 1024 for x in zip(*v)]) for q, v in T.items()}, 'KB')
