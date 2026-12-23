"""0.27.0: o teste de desempenho do modo mapa (res/raw/teste_mapa.js) numa página com WebGL (o nosso mapa): mede parado e movendo, e desfaz tudo."""
from playwright.sync_api import sync_playwright
import os, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []
JS = open('app/android/android/app/src/main/res/raw/teste_mapa.js', encoding='utf-8').read()
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x); ok or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def roda(aura, move):
        p = b.new_page(viewport={'width': 900, 'height': 600}); p.on('pageerror', lambda e: falhas.append(str(e)) or print('ERRO', e))
        p.route('**/*', lambda r: r.fulfill(path='mapa/index.html') if r.request.url == 'https://teste.local/' else r.abort()); p.goto('https://teste.local/'); p.wait_for_function('window.pronto')
        if aura: p.evaluate("(()=>{const t=[...itens().values()].find(i=>i.etq==='Eli');muda([t.id],()=>({aura:{cor:'#4b8ee6',r:2}}))})()")
        p.wait_for_timeout(600); p.evaluate("window.antes=[requestAnimationFrame,WebGL2RenderingContext.prototype.drawArrays,WebGL2RenderingContext.prototype.bufferData]")
        p.evaluate(JS); p.evaluate(JS)   # chamar duas vezes não embrulha de novo
        p.wait_for_function("__ait.le().fase==='espera'", timeout=15000)
        if move:
            p.mouse.move(450, 300); p.mouse.down(); k = 0
            while p.evaluate("__ait.le().fase") != 'fim' and k < 900: k += 1; p.mouse.move(450 + (k * 9) % 260, 300 + (k * 5) % 120)
            p.mouse.up()
        else: p.evaluate("__ait.t0-=30000"); p.wait_for_function("__ait.le().fase==='fim'")
        r = p.evaluate('__ait.le()'); r['v'] = dict(r['linhas']); r['volta'] = p.evaluate("antes[0]===requestAnimationFrame&&antes[1]===WebGL2RenderingContext.prototype.drawArrays&&antes[2]===WebGL2RenderingContext.prototype.bufferData"); p.close(); return r
    r = roda(False, True); print(r['linhas']); print(r['resumo'])
    confere('parado sem animação: o mapa descansa', 'o mapa descansa' in r['resumo'] and r['v']['Parado: redesenhos por segundo'] == '0', r)
    confere('mede o movimento', int(r['v']['Movendo: quadros por segundo']) > 0 and int(r['v']['Desenhos por quadro']) > 10 and '900 × 600' in r['v']['Tela do mapa'], r['v']); confere('desfaz tudo no fim', r['volta'])
    r = roda(True, False); print(r['resumo'])
    confere('com aura: avisa que algo anima', 'está animando' in r['resumo'] and int(r['v']['Parado: redesenhos por segundo']) > 0, r); confere('sem arrastar: avisa que falta', 'não foi arrastado' in r['resumo'] and r['volta'], r['resumo'])
    b.close()
print('OK · teste de desempenho do mapa' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
