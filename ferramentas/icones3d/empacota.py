"""python empacota.py <pasta com os PNG> → itens/<nome>.webp (320 px) e src/itens-3d.js (lista ICO3)."""
import sys, os
from PIL import Image
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); org = os.path.abspath(sys.argv[1]); os.chdir(RAIZ); os.makedirs('itens', exist_ok=True)
for f in sorted(os.listdir(org)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(org, f)).convert('RGBA'); b = im.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox(); im = im.crop(b); l = round(max(im.size) * 1.03); q = Image.new('RGBA', (l, l)); q.paste(im, ((l - im.width) // 2, (l - im.height) // 2)); q.resize((320, 320), Image.LANCZOS).save(f'itens/{f[:-4]}.webp', quality=80, alpha_quality=88, method=6)
L = sorted(f[:-5] for f in os.listdir('itens') if f.endswith('.webp'))
open('src/itens-3d.js', 'w', encoding='utf-8').write('/* GERADO por ferramentas/icones3d/empacota.py: nomes dos ícones em imagem (itens/<nome>.webp). */\nconst ICO3=' + repr(' '.join(L)) + ".split(' ');\n"); print(len(L), 'ícones', sum(os.path.getsize('itens/' + a + '.webp') for a in L) // 1024, 'KB')
