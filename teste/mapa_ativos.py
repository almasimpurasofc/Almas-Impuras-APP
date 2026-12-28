"""Menu do token dentro do mapa, no celular: ícones do que está ativo, cartão ao tocar, bandeja de condições e a janela Condições.
Antes: extensao.mjs, mapa/build.py.   FOTOS=<pasta> guarda as fotos."""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, sys, threading
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x)[:300]), flush=True); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
FICHA = {'pv': 45, 'pvm': 45, 'pm': 12, 'pmm': 12, 'ca': 18, 'mana': ['Trevas'], 'app': {'n': 'Hoshi', 'cls': 'Samurai 6', 'raca': 'Humana', 'mag': [], 'tal': [], 'posturasSamurai': ['Postura da Pedra', 'Postura do Fogo', 'Postura do Vento'], 'dados': {'atr': {'car': 14, 'sab': 14}}, 'tot': {'sv': {'fo': 7, 're': 5, 'vo': 4}, 'md': {}}},
         'cond': [{'id': 'sangramento', 'r': 3, 'v': 2, 'o': 'Lâmina do Eco', 's': False}], 'efx': [{'id': 'k', 'n': 'Postura do Fogo', 'k': 'hab', 'el': 'Fogo', 'r': 10, 'hab': 'kamae'}, {'id': 'b', 'n': 'Bainha Necrótica', 'k': 'lamina', 'el': 'Trevas', 'r': 1}], 'temporarios': [{'id': 't', 'n': 'Ébrio', 'fonte': 'manual:ebrio', 'valores': {'ca': -2}, 'r': 4}]}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 412, 'height': 860}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTOS else 1); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    p.on('pageerror', lambda e: (falhas.append('erro: ' + str(e)[:200]), print('ERRO', str(e)[:300]))); p.on('response', lambda r: r.status == 404 and '/ext/' in r.url and falhas.append('404 ' + r.url))
    p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function("window.pronto&&Hs.menus.length>=3", timeout=30000)
    js("window.T=()=>[...itens().values()].find(i=>i.etq==='Caelrion');window.FI=()=>T().meta['br.almasimpuras/ficha'];0")
    js("U.doca=false;docaUi();cam().z=.8;cam().x=T().x+80;cam().y=T().y+260;suja()"); js("seleciona([T().id])"); esp(400); p.tap('#menusel [data-a=lado]'); p.tap('[data-xmenu="br.almasimpuras/ativar"]'); p.wait_for_function("Hs.locais.length>=5"); esp(500)
    js("F=>muda([T().id],i=>({nome:'Hoshi Kagemoto',meta:{...i.meta,'br.almasimpuras/ficha':{...i.meta['br.almasimpuras/ficha'],...F}}}))", FICHA); esp(1200)
    M = p.frame_locator('#ms-x iframe:not([hidden])'); at = M.locator('.at'); at.first.wait_for(); confere('um ícone por condição, efeito e modificador', at.count() == 4, at.count()); cheias = "async l=>{await Promise.all(l.map(i=>i.decode().catch(()=>{})));return l.length>0&&l.every(i=>i.naturalWidth)}"
    confere('todos os ícones abrem', M.locator('.at img, .hb img, .at-b img').evaluate_all(cheias)); confere('habilidades com ícone', M.locator('.habs .hb[data-hu] i.mgi').count() >= 3, M.locator('.habs .hb').count()); confere('nada passa da largura', M.locator('body').evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
    M.locator('.ats').scroll_into_view_if_needed(); foto('mapa-faixa')
    M.locator('[data-at="c:sangramento"]').tap(); esp(400); cx = M.locator('.at-p'); cx.scroll_into_view_if_needed(); esp(200); foto('mapa-cartao'); cx.locator('[data-cr="-1"]').tap(); esp(500); confere('as rodadas mudam no cartão', js('FI().cond[0].r') == 2, js('FI().cond')); cx.locator('[data-ctira]').tap(); esp(500); confere('Tirar tira do token', js('FI().cond.length') == 0 and cx.count() == 0)
    M.locator('[data-a=bandeja]').tap(); esp(400); M.locator('.at-m [data-cond=caido]').tap(); esp(450); M.locator('.at-m [data-cond=envenenado]').tap(); esp(500); confere('a bandeja aplica e continua aberta', js("FI().cond.map(c=>c.id).join()") == 'caido,envenenado' and M.locator('.at-m').count() == 1, js('FI().cond')); foto('mapa-bandeja')
    confere('os medalhões aparecem em volta do token', js("Hs.locais.filter(i=>i.type==='IMAGE'&&/cond\\/(caido|envenenado)\\.png/.test(i.image.url)).length") == 2, js("Hs.locais.map(i=>i.type)"))
    M.locator('.at-m [data-a=conds]').tap(); esp(1200); J = p.frame_locator('.xjan:last-of-type iframe'); foto('mapa-janela'); confere('a janela Condições abre com a grade', J.locator('.cgrid i.mgi img').count() == 13, J.locator('.cgrid').count())
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · condições e efeitos no menu do token'); sys.exit(bool(falhas))
