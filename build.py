# Monta o app: junta src/ em index.html (na raiz, que é o site) e copia o site para app/android/www (aplicativo Android).
# Rodar depois de qualquer mudança em src/:  python3 build.py
import json, os, re, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))

VERSAO = '0.2.1'   # suba a cada atualização publicada
FASE = 'Alpha'
NOME = f'{VERSAO} {FASE}'

src = lambda n: open('src/' + n, encoding='utf-8').read()
js = '\n'.join([src('dados.js'), src('conta.js'), src('app.js')])
html = src('index.html').replace('/*CSS*/', src('style.css')).replace('/*VERSAO*/', NOME).replace('/*JS*/', js.replace('</script', '<\\/script'))
open('index.html', 'w', encoding='utf-8').write(html)

# service worker: o nome do cache muda a cada versão para o celular baixar a nova
sw = open('sw.js', encoding='utf-8').read()
open('sw.js', 'w', encoding='utf-8').write(re.sub(r"const V='[^']*'", f"const V='almas-impuras-{VERSAO}'", sw))
json.dump({'numero': VERSAO, 'fase': FASE, 'nome': NOME}, open('versao.json', 'w'), ensure_ascii=False)

# arquivos do site que vão dentro do aplicativo
WEB = ['index.html', 'manifest.webmanifest', 'sw.js', 'versao.json', 'logo.webp', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'fontes']
www = 'app/android/www'
shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
for f in WEB:
    (shutil.copytree if os.path.isdir(f) else shutil.copy)(f, os.path.join(www, f))
print(f'index.html montado ({len(html) // 1024} KB) · versão {NOME}')
