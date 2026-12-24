"""Monta mapa/index.html (página única, sem dependências) a partir de mapa/src. Rodar: python3 mapa/build.py"""
import base64, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
le = lambda n: open('src/' + n, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
NOMES = [('amalia', 'Amalia'), ('caelrion', 'Caelrion'), ('calliope', 'Calliope'), ('dorn', 'Dorn'), ('eli', 'Eli'), ('frilah', 'Frilah'), ('jafivh', 'Jafivh'), ('kanzai', 'Kanzai'), ('naim', 'Naim'), ('zinnie', 'Zinnie')]
herois = 'const HEROIS=' + json.dumps({n: 'data:image/webp;base64,' + b64(f'../heroi/{a}-t.webp') for a, n in NOMES}, ensure_ascii=False) + ';'
fonte = "@font-face{font-family:Montserrat;font-weight:100 900;src:url(data:font/woff2;base64," + b64('../fontes/montserrat-latin.woff2') + ") format('woff2')}"
js = "'use strict';\n" + '\n'.join([herois] + [le(n) for n in ('obr.js', 'sksl.js', 'nucleo.js', 'luz.js', 'desenho.js', 'kit.js', 'ferramentas.js', 'ui.js', 'extensao.js', 'demo.js')])
html = le('molde.html').replace('/*CSS*/', fonte + le('estilo.css')).replace('/*JS*/', js.replace('</script', '<\\/script'))
open('index.html', 'w', encoding='utf-8').write(html); print('mapa/index.html', len(html) // 1024, 'KB')
