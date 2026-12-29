"""O que se faz no mapa logo antes de fechar, recarregar ou sair da página fica guardado."""
import functools, http.server, threading, os
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'mapa')); falhas = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/teste.html#sala'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1000, 'height': 700}); p = c.new_page()
    p.goto(URL); p.wait_for_function('window.pronto'); p.wait_for_timeout(1500)
    for modo in ('sair', 'recarregar', 'fechar'):
        for esp in (0, 120):
            i = p.evaluate("()=>poe({t:'txt',txt:'oi',camada:'texto',tam:40,cor:'#ffffff'})[0]"); p.wait_for_timeout(esp)
            if modo == 'sair': p.goto('about:blank'); p.goto(URL)
            elif modo == 'recarregar': p.reload()
            else: q = p; p = c.new_page(); q.close(); p.goto(URL)
            p.wait_for_function('window.pronto'); p.wait_for_timeout(500); ok = p.evaluate('i=>itens().has(i)', i); print('✓' if ok else '✗', modo, esp, 'ms'); ok or falhas.append(modo)
    b.close()
print('OK · o mapa guarda até o último instante' if not falhas else f'{len(falhas)} falha(s)'); os._exit(bool(falhas))
