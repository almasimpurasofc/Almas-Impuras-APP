"""sw.js: abre sem internet, com sinal que não responde e com o servidor em erro; erro nunca fica guardado no lugar da página boa."""
import functools, http.server, threading, os, time
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; M = {'m': 'ok'}
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x))); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if M['m'] == 'mudo': time.sleep(12)
        if M['m'] == 'erro': return self.send_error(503)
        if M['m'] == '404' and 'logo' in self.path: return self.send_error(404)
        try: super().do_GET()
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium'); c = b.new_context(viewport={'width': 390, 'height': 800}); c.route('**/*gstatic.com/**', lambda r: r.abort()); p = c.new_page(); p.set_default_timeout(30000)
    p.goto(U + 'manifest.webmanifest'); p.goto(U); p.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)"); p.wait_for_function('!!navigator.serviceWorker.controller'); p.reload(); p.wait_for_timeout(1500)
    vivo = "typeof B==='object'&&!!B.fichas"
    M['m'] = '404'; r = p.evaluate("fetch('logo.webp').then(r=>r.status)"); p.wait_for_timeout(300); M['m'] = 'ok'
    c.set_offline(True); confere('arquivo que deu erro não toma o lugar do bom', r == 404 and p.evaluate("fetch('logo.webp').then(r=>r.status+' '+r.headers.get('content-type'))") == '200 image/webp', r)
    p.reload(); confere('abre sem internet', p.evaluate(vivo)); c.set_offline(False)
    M['m'] = 'erro'; p.reload(); confere('servidor em erro: abre a guardada', p.evaluate(vivo))
    M['m'] = 'mudo'; t = time.time(); p.goto(U, wait_until='commit'); p.wait_for_function(vivo); t = time.time() - t; confere('sinal que não responde: abre a guardada em segundos', t < 9, t); M['m'] = 'ok'
    n = p.evaluate("caches.keys().then(async k=>(await (await caches.open(k[0])).keys()).filter(r=>r.url.includes('versao')).length)"); confere('a consulta de versão não enche a memória', n == 0, n)
    b.close()
print('OK · sem internet e com sinal ruim' if not falhas else f'{len(falhas)} falha(s)'); os._exit(bool(falhas))
