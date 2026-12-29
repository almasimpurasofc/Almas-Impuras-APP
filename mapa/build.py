"""Monta o mapa a partir de mapa/src. Rodar: python3 mapa/build.py (e, na 1ª vez ou quando a extensão mudar, node mapa/ferramentas/extensao.mjs <pasta da extensão>)
   index.html + app/ + ext/   página sozinha: endereço próprio (repositório Almas-Impuras-VTT). Fora do git.
   teste.html                 a mesma, mais as cenas de teste (exemplos.js, demo.js): só para teste/mapa_*.py. Fora do git.
   ../vtt/                    a que vai DENTRO do aplicativo da ficha (site, Android e Windows), no git: usa heroi/, dados/ e o three.js da raiz, sem repetir."""
import base64, json, os, re, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
le = lambda n: open('src/' + n, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
NOMES = [('amalia', 'Amalia'), ('caelrion', 'Caelrion'), ('calliope', 'Calliope'), ('dorn', 'Dorn'), ('eli', 'Eli'), ('frilah', 'Frilah'), ('jafivh', 'Jafivh'), ('kanzai', 'Kanzai'), ('naim', 'Naim'), ('zinnie', 'Zinnie')]
EXEMPLOS = 'const HEROIS=' + json.dumps({n: 'data:image/webp;base64,' + b64(f'../heroi/{a}-t.webp') for a, n in NOMES}, ensure_ascii=False) + ';\n' + le('exemplos.js')
TITULO = "@font-face{font-family:Cinzel;font-weight:700;src:url(data:font/woff2;base64," + b64('../fontes/livro/Cinzel-Bold.woff2') + ") format('woff2')}"
fonte = TITULO + "@font-face{font-family:Montserrat;font-weight:100 900;src:url(data:font/woff2;base64," + b64('../fontes/montserrat-latin.woff2') + ") format('woff2')}"
PARTES = [le(n) for n in ('obr.js', 'sksl.js', 'nucleo.js', 'luz.js', 'desenho.js', 'kit.js', 'ferramentas.js', 'icones.js', 'ui.js', 'acervo.js', 'mouse.js', 'animado.js', 'clima.js', 'gestos.js', 'alinha.js', 'extensao.js', 'app.js', 'dados.js', 'viva.js', 'casco.js', 'rede.js', 'ponte.js', 'nuvem.js', 'colegas.js', 'guarda.js', 'olhos.js', 'notas.js', 'inicio.js', 'sistema.js', 'pathfinder-dados.js', 'pathfinder.js')]
def pagina(destino, antes='', extra=()):
    js = "'use strict';\n" + antes + '\n'.join([*PARTES, *extra, le('arranque.js')])
    html = le('molde.html').replace('/*CSS*/', fonte + le('estilo.css')).replace('/*JS*/', js.replace('</script', '<\\/script'))
    open(destino, 'w', encoding='utf-8').write(html); print(destino, len(html) // 1024, 'KB')
pagina('index.html'); pagina('teste.html', extra=(EXEMPLOS, le('demo.js')))

# partes do aplicativo que o mapa abre só quando precisa: criador de token (Tokens do APP) e dados 3D. Ficam em mapa/app, fora do git.
A = lambda n: open('../src/' + n, encoding='utf-8').read()
shutil.rmtree('app', ignore_errors=True); os.makedirs('app/dados'); os.makedirs('app/arte')
for f in os.listdir('../heroi'):
    if f.endswith('.webp') and not f.endswith('-t.webp'): shutil.copy('../heroi/' + f, 'app/arte/' + f)
# personagem vivo do início: o mesmo motor da abertura do aplicativo
viva = A('vivo.js') + '\n' + A('herois-atlas.js') + '\n' + A('herois.js'); assert viva.count('`heroi/') == 4
open('app/viva.js', 'w', encoding='utf-8').write(viva.replace('`heroi/', '`app/arte/'))
open('app/exemplos.js', 'w', encoding='utf-8').write(EXEMPLOS)
shutil.copy('../fontes/livro/AlmasImpuras-Simbolos.woff2', 'app/runas.woff2')
for f in ('batidas.mp3', 'mesa.webp', 'amostras.webp', 'LEIA-ME.txt'): shutil.copy('../dados/' + f, 'app/dados/' + f)
shutil.copy('../three.module.min.js', 'app/')
# filme do token animado salvo na ficha (o criador do app gera o mesmo arquivo ao baixar); Safari não grava nem toca transparência assim: fica parado
tk = A('token.js'); assert tk.count('window.Token = { abrir,') == 1
tk = tk.replace('window.Token = { abrir,', '''window.Token = { async filme(N) { const { o, b } = await representante(N); if (!b.anim || b.pronta || /^((?!chrom|android|firefox).)*safari/i.test(navigator.userAgent)) return null; const q = preparaAnim(N, o), n = CICLO * QPS; try { return await webmAlfa(N, q, n, QPS); } catch (e) { return await webpAnimado(N, q, n, QPS); } }, abrir,''')
open('app/token.js', 'w', encoding='utf-8').write("/* gerado por mapa/build.py a partir de src/token.js do aplicativo */\nfunction fazToken(S) {\n'use strict'; const VER = null, $ = q => document.querySelector(q), esc = t => String(t ?? ''), save = () => {}, modal = save, tt = save, salvarArquivo = save, nomeDe = x => (x.f && x.f.nome) || 'Personagem', window = {}; let rfoto = save;\n" + tk + "\nreturn window.Token;\n}\n")
d3 = A('dados3d.js'); RG = "const conta = d => d.t === 'd20' ?"; assert d3.count(RG) == 1; d3 = d3.replace(RG, "let regra20 = true; const conta = d => regra20 && d.t === 'd20' ?")   # 25 e −5 no d20 só valem em Almas Impuras
assert "'dados/" in d3 and "'./three.module.min.js'" in d3; FIM = '  window.Dados3D = { '; assert d3.count(FIM) == 1
# lance do alto (só no mapa): os dados saem da mão perto de quem olha, voam por cima da mesa e caem no alvo; o do aplicativo não muda
fis = A('dados-fisica.js')
for de, por in (("T = 3;", "T = o.alto ? N > 12 ? 7 : 4.5 : 3;"), ("if (!b.dentro) { b.v[2] -= 110", "if (!b.dentro && (!o.alto || b.p[1] < 7)) { if (!o.alto || b.p[2] > Z - 2) b.v[2] -= 110"), ("    const passos = Math.round(T / DT)", '''    if (o.alto) { const cs = Math.max(1, Math.min(cols, Math.floor(2 * X / 2.8))); B.forEach((b, i) => { const c = i % cs, l = Math.floor(i / cs), vy = r(5, 11), y = o.alto + l * 2.7 + c * .8 + r(0, .5), t = (vy + Math.sqrt(vy * vy + 2 * G * y)) / G;
      b.p = [lado * X * .3 + (c - (cs - 1) / 2) * 2.7 + r(-.2, .2), y, o.saida + l * .5 + r(0, .5)]; const a = [r(-.6, .6) * X, r(-.35, .55) * Z];
      b.v = [(a[0] - b.p[0]) / t, vy, (a[1] - b.p[2]) / t]; b.w = [r(-20, -9), r(-12, 12), r(-15, 15)]; }); }
    const passos = Math.round(T / DT)''')): assert fis.count(de) == 1, de; fis = fis.replace(de, por)
open('app/dados.js', 'w', encoding='utf-8').write('\n'.join([fis, A('dados-pele.js'), A('dados-fx.js')]) + '\n' + d3.replace("'dados/", "'app/dados/").replace("'fontes/livro/AlmasImpuras-Simbolos.woff2'", "'app/runas.woff2'").replace(FIM, open('src/dados-mesa.js', encoding='utf-8').read() + FIM.replace('{ ', '{ mesa: Mesa, ')))
css, falta = [], 0
for l in A('style.css').splitlines():   # regras da bandeja, inclusive as que ocupam mais de uma linha
    if falta or re.match(r'(@media[^{]*\{)?\s*(\.dd-|#dados)', l): css.append(l); falta += l.count('{') - l.count('}')
assert len(css) > 25
open('app/dados.css', 'w', encoding='utf-8').write(open('src/dados.css', encoding='utf-8').read() + '\n'.join(css).replace('dados/mesa.webp', 'app/dados/mesa.webp') + '\n')
print('mapa/app', sum(os.path.getsize(os.path.join(p, f)) for p, _, l in os.walk('app') for f in l) // 1024, 'KB')

# a montagem de dentro do aplicativo
if not os.path.exists('ext/index.html'): raise SystemExit('Falta a extensão: node mapa/ferramentas/extensao.mjs <pasta da extensão>')
V = '../vtt/'; shutil.rmtree(V, ignore_errors=True); os.makedirs(V + 'app'); pagina(V + 'index.html', 'window.NO_APP=true;\n')
shutil.copytree('ext', V + 'ext', ignore=lambda p, l: ['itens'] if p == 'ext' else [])   # os desenhos dos itens são os do aplicativo (Hs.artesItens)
for n, troca in (('token.js', ()), ('dados.css', ()), ('exemplos.js', ()), ('viva.js', (('`app/arte/', '`../heroi/'),)), ('dados.js', (("'app/dados/", "'../dados/"), ("'app/runas.woff2'", "'../fontes/livro/AlmasImpuras-Simbolos.woff2'"), ("'./three.module.min.js'", "'../../three.module.min.js'")))):
    t = open('app/' + n, encoding='utf-8').read()
    for de, por in troca: assert de in t, (n, de); t = t.replace(de, por)
    open(V + 'app/' + n, 'w', encoding='utf-8').write(t)
print('vtt', sum(os.path.getsize(os.path.join(p, f)) for p, _, l in os.walk(V) for f in l) // 1024, 'KB')
# os arquivos são juntados num só: nome repetido em dois deles derruba o mapa inteiro, então a montagem confere
# duas funções com o mesmo nome em arquivos diferentes: o navegador aceita e a última apaga a outra, então a montagem barra
nomes = re.findall(r'^(?:async )?function\*? (\w+)', '\n'.join(open('src/' + n, encoding='utf-8').read() for n in sorted(os.listdir('src')) if n.endswith('.js')), re.M); dobro = sorted({n for n in nomes if nomes.count(n) > 1})
if dobro: raise SystemExit('ERRO no código do mapa: função repetida: ' + ', '.join(dobro))
if shutil.which('node'):
    import subprocess, tempfile
    for s in re.findall(r'<script>(.*?)</script>', open(V + 'index.html', encoding='utf-8').read(), re.S):
        with tempfile.TemporaryDirectory() as d:
            open(d + '/m.js', 'w', encoding='utf-8').write(s); r = subprocess.run(['node', '--check', d + '/m.js'], capture_output=True, text=True)
            if r.returncode: raise SystemExit('ERRO no código do mapa: ' + ' '.join(l for l in r.stderr.splitlines() if 'Error' in l))
