"""Livro de 30/12 dentro do mapa (0.50.0): Artimanhas, talentos, ações de combate, Sombra Guia e Duplicatas de Sombra.
Antes: extensao.mjs, mapa/build.py.   FOTOS=<pasta> guarda as fotos."""
from playwright.sync_api import sync_playwright
import functools, http.server, os, sys, threading
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x)[:400]), flush=True); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = 'br.almasimpuras/'
ASS = {'pv': 30, 'pvm': 30, 'pm': 30, 'pmm': 30, 'ca': 15, 'mana': ['Trevas'], 'app': {'n': 'Naim', 'cls': 'Assassino 6', 'raca': 'Humano', 'mag': ['Sombra Guia', 'Duplicatas de Sombra'], 'tal': ['Ataque Poderoso', 'Disparo Preciso'], 'artimanhas': ['Ataque Sangrento', 'Pontos de Pressão', 'Olhos da Noite'],
       'dados': {'atr': {'for': 14, 'des': 16, 'con': 12, 'int': 16, 'sab': 10, 'car': 10}, 'bba': 4}}}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}, device_scale_factor=1); p = c.new_page(); p.set_default_timeout(4000); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    p.on('pageerror', lambda e: (falhas.append('erro: ' + str(e)[:200]), print('ERRO', str(e)[:300])))
    p.on('response', lambda r: r.status == 404 and '/ext/' in r.url and falhas.append('404 ' + r.url))
    p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function("window.pronto&&Hs.menus.length>=3", timeout=30000)
    js("window.IT=n=>[...itens().values()].find(i=>i.etq===n);window.FI=n=>IT(n).meta['br.almasimpuras/ficha'];window.EFS=()=>Hs.locais.filter(i=>i.type==='EFFECT');0")
    js("cam().z=.8;cam().x=IT('Caelrion').x+150;cam().y=IT('Caelrion').y+100;suja()")
    tela = lambda n: js("n=>naTela(IT(n).x,IT(n).y)", n)
    for n in ['Caelrion', 'Dorn']:
        js("n=>{U.lado=true;seleciona([IT(n).id])}", n); esp(200)
        if p.locator(f'[data-xmenu="{F}ativar"]:visible').count(): p.click(f'[data-xmenu="{F}ativar"]')
        p.wait_for_function("n=>!!FI(n)&&Hs.locais.some(i=>i.attachedTo===IT(n).id)", arg=n)
    js("F=>muda([IT('Caelrion').id],i=>({meta:{...i.meta,'br.almasimpuras/ficha':{...i.meta['br.almasimpuras/ficha'],...F}}}))", ASS); esp(500)
    js("muda([IT('Dorn').id],i=>({meta:{...i.meta,'br.almasimpuras/ficha':{...i.meta['br.almasimpuras/ficha'],pv:20,pvm:30,app:{n:'Dorn',cls:'Guerreiro 3',tal:[],mag:[],dados:{atr:{for:16,des:12,con:14,int:10,sab:10,car:10},bba:3}}}}}))"); esp(600)
    P = p.frame_locator('.xjan:last-of-type iframe')
    M = p.frame_locator('#ms-x iframe:not([hidden])')
    def janela():   # a janelinha da extensão com a mira aberta
        p.wait_for_function("Ferr.nome.startsWith('ext:')")
        return p.frame_locator('.xjan:last-of-type iframe')
    def mira(alvo, nome, op=None, quem=False):
        P = janela(); esp(400)
        if quem: p.mouse.click(*tela('Caelrion')); esp(350)
        if op: P.locator(op).first.click(); esp(350)
        if alvo: p.mouse.click(*tela(alvo)); esp(350)
        foto('tec-' + nome.replace(' ', '-').lower()); P.locator('#ok').click()
        try: P.locator('#pagar').wait_for(state='visible', timeout=900); P.locator('#pagar').click()
        except Exception: pass
        esp(650); foto('tec-' + nome.replace(' ', '-').lower() + '-2'); esp(900)
    def pelo_token(nome):
        js("n=>{U.lado=true;seleciona([IT(n).id])}", 'Caelrion'); esp(500)
        if not p.locator('.xjan').count(): M.locator('[data-a=efxs]:visible').first.click()
        P = p.frame_locator('.xjan:last-of-type iframe'); x = P.locator(f'[data-efn="{nome}"]:visible').first; x.wait_for()
        x.scroll_into_view_if_needed(); esp(150); foto('lista-' + nome.replace(' ', '-').lower()); x.click()
    def tenta(nome, f):
        try: f()
        except Exception as e: confere(nome, False, e); foto('erro-' + nome.replace(' ', '-').lower()); q = p.frame_locator('.xjan:last-of-type iframe').locator('#sair:visible,#cancelar:visible').first; q.count() and q.click(); esp(300)
    def guia():
        js("n=>{U.lado=true;seleciona([IT(n).id])}", 'Caelrion'); esp(250); p.click('[data-xacao="0"]'); P = p.frame_locator('.xjan:last-of-type iframe'); P.locator('[data-aba=magias]').click(); P.locator('button:visible', has_text='Sombra Guia').first.click(); mira('Dorn', 'Sombra Guia', quem=True)
        confere('Sombra Guia: 6 PM, alvo ligado por 5 rodadas', js("FI('Caelrion').pm") == 24 and js("FI('Caelrion').efx.some(e=>e.n==='Sombra Guia'&&e.alvos.length===1&&e.r===5)"), js("[FI('Caelrion').pm,FI('Caelrion').efx]"))
        js("U.lado=true;seleciona([IT('Caelrion').id])"); esp(500); M.locator('[data-guia]').first.click(); esp(500); confere('dado usado: o efeito daquele alvo acaba', js("!FI('Caelrion').efx.some(e=>e.n==='Sombra Guia')"), js("FI('Caelrion').efx"))
    def dupla():
        pelo_token('Duplicatas de Sombra'); mira(None, 'Duplicatas de Sombra'); confere('Duplicatas: 6 PM e duas sombras', js("FI('Caelrion').pm") == 18 and js("FI('Caelrion').efx.some(e=>e.n==='Duplicatas de Sombra'&&e.duplicatas===2&&e.r===10)"), js("[FI('Caelrion').pm,FI('Caelrion').efx]"))
        for q in (1, 0): js("U.lado=true;seleciona([IT('Caelrion').id])"); esp(400); M.locator('[data-duplicata]').click(); esp(500); foto(f'duplicata-{q}'); confere(f'duplicata atingida: {"resta uma" if q else "acaba"}', js("FI('Caelrion').efx.find(e=>e.n==='Duplicatas de Sombra')?.duplicatas||0") == q)
    def sangra():
        pelo_token('Ataque Sangrento'); mira('Dorn', 'Ataque Sangrento'); esp(400)
        confere('Ataque Sangrento fica no alvo por 3 rodadas, 4 PV por turno', js("FI('Dorn').temporarios.some(e=>e.n==='Ataque Sangrento'&&e.sangra===4)") and js("FI('Caelrion').efx.some(e=>e.n==='Ataque Sangrento'&&e.r===3)"), js("[FI('Dorn').temporarios,FI('Caelrion').efx]"))
        confere('não gasta PM', js("FI('Caelrion').pm") == 18)
    def pressao():
        pelo_token('Pontos de Pressão'); P = janela(); esp(400); foto('pressao-op'); mira('Dorn', 'Pontos de Pressão', 'button:has-text("Destreza")')
        confere('Pontos de Pressão: −2 na Destreza do alvo', js("FI('Dorn').temporarios.some(e=>e.n==='Pontos de Pressão'&&e.valores.des===-2)"), js("FI('Dorn').temporarios"))
    def poderoso():
        pelo_token('Ataque Poderoso'); esp(900); foto('tec-poderoso'); confere('Ataque Poderoso liga por 1 rodada', js("FI('Caelrion').efx.some(e=>e.n==='Ataque Poderoso'&&e.r===1&&e.hab==='t-ataque-pod')"), js("FI('Caelrion').efx"))
    def defensiva():
        pelo_token('Lutar na Defensiva'); 
        if js("Ferr.nome.startsWith('ext:')"): mira(None, 'Lutar na Defensiva')
        esp(700); confere('Lutar na Defensiva: +2 na CA', js("FI('Caelrion').ca") == 17, js("[FI('Caelrion').ca,FI('Caelrion').efx]"))
    for n, f in [('Sombra Guia', guia), ('Duplicatas', dupla), ('Sangrento', sangra), ('Pressão', pressao), ('Poderoso', poderoso), ('Defensiva', defensiva)]: tenta(n, f)
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · livro de 30/12 no mapa'); sys.exit(bool(falhas))
