# Monta o app: junta src/ em index.html (na raiz, que é o site) e copia o site para app/android/www (aplicativo Android).
# Rodar depois de qualquer mudança em src/:  python3 build.py
import hashlib, json, os, re, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))

VERSAO = '0.53.0'
REVISAO = 1        # correção publicada sem mudar o número (volta a 0 quando VERSAO sobe); vira 0.2.5.1 para o app avisar
FASE = 'Alpha'
NUMERO = VERSAO + (f'.{REVISAO}' if REVISAO else '')
NOME = f'{VERSAO} {FASE}' + (f' · revisão {REVISAO}' if REVISAO else '')

src = lambda n: open('src/' + n, encoding='utf-8').read()
REL = 'https://github.com/almasimpurasofc/Almas-Impuras-APP/releases/latest/download/'
js = '\n'.join([src('dados.js'), src('magias-ico.js'), src('habilidades-ico.js'), src('paginas.js'), src('equip.js'), src('mundanos.js'), src('itens-icones.js'), src('itens-3d.js'), src('itens-fx-dados.js'), src('itens-fx.js'), src('itens.js'), src('inventario.js'), src('flechas.js'), src('entrega.js'), src('imagens.js'), src('conta.js'), src('habilidades.js'), src('tecnicas.js'), src('regras.js'), src('app.js'), src('compartilhar.js'), src('notas.js'), src('amigos.js'), src('config.js'), src('dados-fisica.js'), src('dados-pele.js'), src('dados-fx.js'), src('dados3d.js'), src('rolagens.js'), src('xp.js'), src('recompensas.js'), src('mestre.js'), src('combate.js'), src('mapa.js'), src('mesa.js'), src('ferramentas.js'), src('sessao.js'), src('ataque.js'), src('usos.js'), src('efeitos-vfx.js'), src('efeitos.js'), src('ajudas.js'), src('pastas.js'), src('atributos.js'), src('npcgen.js'), src('criar.js'), src('token.js'), src('uso.js'), src('pdf.js'), src('orbes.js'), src('retrato.js'), src('vivo.js'), src('herois-atlas.js'), src('herois.js'), src('racas-arte.js'), src('racas.js'), src('abertura.js')])
html = src('index.html').replace('/*CSS*/', src('style.css') + '\n' + src('retrato.css') + '\n' + src('itens.css') + '\n' + src('mestre.css') + '\n' + src('notas.css') + '\n' + src('ataque.css') + '\n' + src('uso.css') + '\n' + src('regras.css') + '\n' + src('criar.css')).replace('/*VERSAO*/', NOME).replace('/*SOCORRO*/', src('socorro.js')).replace('/*JS*/', js.replace('</script', '<\\/script'))
# BUILD: impressão digital do conteúdo; a tela de abertura compara com o versao.json do site
# o mapa (vtt/) entra na conta: ele é montado à parte (python3 mapa/build.py) e vai pronto no git
h = hashlib.sha1(html.encode())
for p, d, l in sorted(os.walk('vtt')):
    for f in sorted(l): h.update(open(os.path.join(p, f), 'rb').read())
BUILD = h.hexdigest()[:8]
html = html.replace('/*BUILD*/', "const BUILD='%s',VERSAO=%s;" % (BUILD, json.dumps({'numero': NUMERO, 'fase': FASE, 'nome': NOME}, ensure_ascii=False)))
open('index.html', 'w', encoding='utf-8').write(html)

# service worker: o nome do cache muda a cada versão para o celular baixar a nova
sw = open('sw.js', encoding='utf-8').read()
open('sw.js', 'w', encoding='utf-8').write(re.sub(r"const V='[^']*'", f"const V='almas-impuras-{NUMERO}'", sw))
json.dump({'numero': NUMERO, 'fase': FASE, 'nome': NOME, 'build': BUILD, 'apk': REL + 'Almas-Impuras-Ficha.apk', 'exe': REL + 'Almas-Impuras-Ficha-Setup.exe'}, open('versao.json', 'w'), ensure_ascii=False)

# arquivos do site que vão dentro do aplicativo
WEB = ['index.html', 'manifest.webmanifest', 'sw.js', 'versao.json', 'three.module.min.js', 'jspdf.umd.min.js', 'logo.webp', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'fontes', 'livro', 'heroi', 'racas', 'dados', 'itens', 'itensfx', 'magias', 'habilidades', 'efeitos', 'condicoes', 'runas', 'vtt']
www = 'app/android/www'
shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
for f in WEB:
    (shutil.copytree if os.path.isdir(f) else shutil.copy)(f, os.path.join(www, f))
shutil.copytree('app/android/runners', os.path.join(www, 'runners'))  # Background Runner (avisos com o app fechado)
print(f'index.html montado ({len(html) // 1024} KB) · versão {NOME} · build {BUILD}')
