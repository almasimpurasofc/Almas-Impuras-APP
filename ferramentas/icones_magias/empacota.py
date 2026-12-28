"""python empacota.py <pasta com os PNG> [pasta da extensão] → magias/<id>.webp (288 px), src/magias-ico.js (lista ICOM) e, na extensão, public/magias (160 px) e src/magias-ico.js."""
import sys, os
from PIL import Image, ImageDraw
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); org = os.path.abspath(sys.argv[1]); ext = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''; os.chdir(RAIZ)
D = [('magias', 288, 80)] + ([(ext + '/public/magias', 160, 78)] if ext else []); L = sorted(f[:-4] for f in os.listdir(org) if f.endswith('.png'))
for d, *_ in D: os.makedirs(d, exist_ok=True)
for k in L:
    im = Image.open(f'{org}/{k}.png').convert('RGB'); n = im.width; m = round(n * .034); im = im.crop((m, m, n - m, n - m)); n = im.width; a = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(a).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), n * .17, fill=255); im.putalpha(a.resize((n, n), 1))
    for d, t, q in D: im.resize((t, t), Image.LANCZOS).save(f'{d}/{k}.webp', quality=q, alpha_quality=80, method=6)
T = '/* GERADO por ferramentas/icones_magias/empacota.py do APP: magias com ícone em magias/<id>.webp. */\n'; l = repr(' '.join(L)) + ".split(' ');\n"
open('src/magias-ico.js', 'w', encoding='utf-8').write(T + 'const ICOM=' + l)
if ext: open(ext + '/src/magias-ico.js', 'w', encoding='utf-8').write(T + 'export const ICOM = ' + l)
print(len(L), 'ícones', *[sum(os.path.getsize(f'{d}/{k}.webp') for k in L) // 1024 for d, *_ in D], 'KB')
