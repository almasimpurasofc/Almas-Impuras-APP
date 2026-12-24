"""Monta mapa/index.html (página única, sem dependências) a partir de mapa/src. Rodar: python3 mapa/build.py"""
import base64, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
le = lambda n: open('src/' + n, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
NOMES = [('amalia', 'Amalia'), ('caelrion', 'Caelrion'), ('calliope', 'Calliope'), ('dorn', 'Dorn'), ('eli', 'Eli'), ('frilah', 'Frilah'), ('jafivh', 'Jafivh'), ('kanzai', 'Kanzai'), ('naim', 'Naim'), ('zinnie', 'Zinnie')]
herois = 'const HEROIS=' + json.dumps({n: 'data:image/webp;base64,' + b64(f'../heroi/{a}-t.webp') for a, n in NOMES}, ensure_ascii=False) + ';'
TITULO = "@font-face{font-family:Cinzel;font-weight:700;src:url(data:font/woff2;base64," + b64('../fontes/livro/Cinzel-Bold.woff2') + ") format('woff2')}"
fonte = TITULO + "@font-face{font-family:Montserrat;font-weight:100 900;src:url(data:font/woff2;base64," + b64('../fontes/montserrat-latin.woff2') + ") format('woff2')}"
js = "'use strict';\n" + '\n'.join([herois] + [le(n) for n in ('obr.js', 'sksl.js', 'nucleo.js', 'luz.js', 'desenho.js', 'kit.js', 'ferramentas.js', 'ui.js', 'acervo.js', 'alinha.js', 'extensao.js', 'app.js', 'demo.js')])
html = le('molde.html').replace('/*CSS*/', fonte + le('estilo.css')).replace('/*JS*/', js.replace('</script', '<\\/script'))
open('index.html', 'w', encoding='utf-8').write(html); print('mapa/index.html', len(html) // 1024, 'KB')

# partes do aplicativo que o mapa abre só quando precisa: criador de token (Tokens do APP) e dados 3D. Ficam em mapa/app, fora do git.
import re, shutil
A = lambda n: open('../src/' + n, encoding='utf-8').read()
shutil.rmtree('app', ignore_errors=True); os.makedirs('app/dados')
for f in ('batidas.mp3', 'mesa.webp', 'LEIA-ME.txt'): shutil.copy('../dados/' + f, 'app/dados/' + f)
shutil.copy('../three.module.min.js', 'app/')
open('app/token.js', 'w', encoding='utf-8').write("/* gerado por mapa/build.py a partir de src/token.js do aplicativo */\nfunction fazToken(S) {\n'use strict'; const VER = null, $ = q => document.querySelector(q), esc = t => String(t ?? ''), save = () => {}, modal = save, tt = save, salvarArquivo = save, nomeDe = x => (x.f && x.f.nome) || 'Personagem', window = {}; let rfoto = save;\n" + A('token.js') + "\nreturn window.Token;\n}\n")
d3 = A('dados3d.js'); assert "'dados/" in d3 and "'./three.module.min.js'" in d3
open('app/dados.js', 'w', encoding='utf-8').write(A('dados-fisica.js') + '\n' + d3.replace("'dados/", "'app/dados/"))
css, falta = [], 0
for l in A('style.css').splitlines():   # regras da bandeja, inclusive as que ocupam mais de uma linha
    if falta or re.match(r'(@media[^{]*\{)?\s*(\.dd-|#dados)', l): css.append(l); falta += l.count('{') - l.count('}')
assert len(css) > 25
open('app/dados.css', 'w', encoding='utf-8').write(open('src/dados.css', encoding='utf-8').read() + '\n'.join(css).replace('dados/mesa.webp', 'app/dados/mesa.webp') + '\n')
print('mapa/app', sum(os.path.getsize(os.path.join(p, f)) for p, _, l in os.walk('app') for f in l) // 1024, 'KB')
