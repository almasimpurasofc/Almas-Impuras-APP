"""0.25.0: Modo mapa (tablet) na abertura do aplicativo de Android: escolher a sala, colar o link, voltar, e nada disso no site."""
import http.server, functools, threading, os, sys
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'; falhas = []
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x); ok or falhas.append(n)
NATIVO = """window.foi=[];window.Capacitor={isNativePlatform:()=>true,Plugins:new Proxy({MapaOwlbear:{addListener(){},estado:async()=>({ligado:false,visivel:false,url:'',ultima:'https://www.owlbear.rodeo/room/ult/Torre'}),abrir:async()=>{},modo:async o=>{foi.push(o);if(window.falha)throw new Error(window.falha)}}},{get:(t,k)=>t[k]})};
if(!localStorage.getItem('ficha:mapas'))localStorage.setItem('ficha:mapas',JSON.stringify([{u:'https://www.owlbear.rodeo/room/abc/Cripta',n:'Cripta',t:1}]));"""
FOTO = os.environ.get('FOTOS')
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    def pagina(w, h, ini):
        c = nav.new_context(viewport={'width': w, 'height': h}, service_workers='block'); c.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort()); c.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','x');" + ini)
        p = c.new_page(); erros = []; p.on('pageerror', lambda e: erros.append(str(e))); p.goto(URL); p.wait_for_selector('[data-abx=continuar]', timeout=30000); return p, erros
    p, _ = pagina(400, 850, ''); confere('no site o botão não aparece', p.locator('[data-abx=mapa]').count() == 0)
    for nome, w, h in [('celular', 400, 850), ('tablet', 1280, 800), ('deitado', 800, 360)]:
        p, erros = pagina(w, h, NATIVO)
        cabe = "s=>[...document.querySelectorAll(s)].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth})"
        confere(f'{nome}: os botões cabem na tela', p.locator('[data-abx]').count() == 3 and p.evaluate(cabe, '.ab-botoes .btn'))
        if FOTO: p.wait_for_timeout(500); p.screenshot(path=f'{FOTO}/{nome}1.png')
        p.click('[data-abx=mapa]'); p.wait_for_timeout(100)
        t = p.inner_text('.ab-botoes'); confere(f'{nome}: mostra as salas, a última primeiro', 'Torre' in t and 'Cripta' in t and t.index('Torre') < t.index('Cripta'), t)
        if FOTO: p.wait_for_timeout(500); p.screenshot(path=f'{FOTO}/{nome}2.png')
        p.click('[data-mpo="1"]'); confere(f'{nome}: abre só o mapa na sala escolhida', p.evaluate("foi.length===1&&foi[0].url.includes('/room/abc/')&&foi[0].salas.length===2"), p.evaluate('foi'))
        p.fill('.ab-botoes input', 'https://evil.com/room/x'); p.press('.ab-botoes input', 'Enter'); confere(f'{nome}: recusa link de fora', p.evaluate('foi.length') == 1 and 'Cole o link' in p.inner_text('.ab-botoes .ab-msg'))
        p.fill('.ab-botoes input', 'Entre: owlbear.rodeo/room/zzz/Vale'); p.press('.ab-botoes input', 'Enter'); confere(f'{nome}: link colado', p.evaluate("foi[1].url") == 'https://owlbear.rodeo/room/zzz/Vale')
        p.evaluate("window.falha='\"MapaOwlbear.modo()\" is not implemented on android'"); p.click('[data-mpo=site]'); p.wait_for_timeout(80); confere(f'{nome}: aplicativo antigo avisa', 'Atualize' in p.inner_text('.ab-botoes .ab-msg'))
        p.click('[data-mpo=volta]'); p.click('[data-abx=continuar]'); p.wait_for_function("document.querySelector('#abertura').hidden", timeout=5000)
        confere(f'{nome}: Voltar e Continuar a aventura funcionam', p.evaluate('aba.n') == 3); confere(f'{nome}: sem erros', not erros, erros)
    nav.close()
print('OK · modo mapa' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
