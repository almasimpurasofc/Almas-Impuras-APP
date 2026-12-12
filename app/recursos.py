# Gera os ícones e a tela de abertura nativa do aplicativo Android a partir dos ícones do site.
# Rodar quando o ícone ou o logotipo mudar: python3 app/recursos.py
import glob, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BG = (20, 4, 10)
icon = Image.open('../icon-512.png').convert('RGBA')
logo = Image.open('../logo.webp').convert('RGBA')

RES = 'android/android/app/src/main/res/'
for d, s in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    im = icon.resize((s, s), Image.LANCZOS)
    im.save(RES + 'mipmap-%s/ic_launcher.png' % d)
    im.save(RES + 'mipmap-%s/ic_launcher_round.png' % d)
    # ícone adaptável: a arte inteira dentro da área segura, sobre o mesmo fundo
    f = int(s * 108 / 48); fg = Image.new('RGBA', (f, f), (0, 0, 0, 0)); a = int(f * .7)
    fg.paste(icon.resize((a, a), Image.LANCZOS), ((f - a) // 2, (f - a) // 2))
    fg.save(RES + 'mipmap-%s/ic_launcher_foreground.png' % d)
open(RES + 'values/ic_launcher_background.xml', 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#14040A</color>\n</resources>\n')

# abertura nativa: o logotipo sobre o fundo do grimório
for f in glob.glob(RES + 'drawable*/splash.png'):
    w, h = Image.open(f).size
    im = Image.new('RGB', (w, h), BG); lg = logo.copy(); lg.thumbnail((int(min(w, h * 1.6) * .6), int(h * .4)), Image.LANCZOS)
    im.paste(lg, ((w - lg.width) // 2, (h - lg.height) // 2), lg); im.save(f, optimize=True)
print('ícones gerados')
