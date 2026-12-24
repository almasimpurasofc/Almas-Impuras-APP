"""Janelas do mapa próprio: ocupam só uma parte da tela, andam pelo título e lembram o lugar.
Antes: python3 mapa/build.py && node mapa/ferramentas/extensao.mjs <pasta da extensão>.   python3 teste/mapa_janelas.py [pasta das fotos]"""
from playwright.sync_api import sync_playwright
import functools, http.server, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 509, 'height': 1024}, has_touch=True, is_mobile=True); p = c.new_page(); p.set_default_timeout(6000); cdp = c.new_cdp_session(p)
    p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300]))
    js = p.evaluate; espera = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/jan-{n}.png')
    def abre():
        p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto', timeout=30000); p.wait_for_function("Hs.menus.length>=3", timeout=20000)
        js("window.IT=e=>[...itens().values()].find(i=>i.etq===e)")
    abre()
    def caixa(s='.xjan.acao'): r = p.locator(s).bounding_box(); return r and [round(r[k]) for k in ('x', 'y', 'width', 'height')]
    def dedo(a, z, n=6):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': a[0], 'y': a[1]}]})
        for i in range(1, n + 1): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (z[0] - a[0]) * i / n, 'y': a[1] + (z[1] - a[1]) * i / n}]}); espera(16)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); espera(200)
    def fecha(): js("fechaJan('acao')"); espera(450)
    n = js("ACOES.length")
    for w, h in ((509, 1024), (360, 720)):
        p.set_viewport_size({'width': w, 'height': h}); r = []
        for i in range(n): js("i=>abreAcao(ACOES[i])", i); espera(500); r.append(caixa()); foto(f'{w}-{i}'); fecha()
        confere(f'em {w} px, cada janela ocupa uma parte da tela', all(q[2] <= w * .82 and q[3] <= h * .68 and q[0] >= 0 and q[1] + q[3] <= h for q in r), r)
    confere('na tela estreita a janela diminui inteira, sem espremer', js("(abreAcao(ACOES[0]),Math.round(JAN.get('acao').q.offsetWidth))") == 380 and js("document.querySelector('.xjan.acao iframe').getBoundingClientRect().width") < 300); fecha(); p.set_viewport_size({'width': 509, 'height': 1024})
    # arrastar pelo título
    js("abreAcao(ACOES[0])"); espera(700); a = caixa(); dedo([a[0] + 90, a[1] + 22], [a[0] + 170, a[1] + 262]); d = caixa(); confere('arrastar pelo título leva a janela', abs(d[0] - a[0] - 80) < 9 and abs(d[1] - a[1] - 240) < 9 and d[2:] == a[2:], (a, d)); foto('levada')
    dedo([d[0] + 90, d[1] + 22], [900, 1500]); q = caixa(); confere('ela nunca sai da tela', q[0] + q[2] <= 506 and q[1] + q[3] <= 1021, q); dedo([q[0] + 90, q[1] + 22], [q[0] + 60, 330]); d = caixa()
    js("U.doca=false;docaUi();cam().z=.8;cam().x=IT('Caelrion').x;cam().y=IT('Caelrion').y+430;suja()"); espera(200); t = js("naTela(IT('Caelrion').x,IT('Caelrion').y)"); p.touchscreen.tap(*t); espera(500); confere('levada, fica aberta e acompanha o token tocado', caixa() == d and js("E.sel.has(IT('Caelrion').id)"), (caixa(), d, t, js("[...E.sel].length"))); foto('token')
    p.touchscreen.tap(60, t[1] + 80); espera(500); confere('levada, tocar no vazio não fecha', js("JAN.has('acao')")); p.locator('.xjan.acao header button').tap(); espera(500); confere('o ✕ fecha', js("!JAN.has('acao')"))
    js("abreAcao(ACOES[0])"); espera(400); confere('abre de novo onde foi deixada', caixa()[:2] == d[:2], (caixa(), d)); js("E.sel.clear();mudou()"); p.touchscreen.tap(*t); espera(400); r = js("JAN.has('acao')&&E.sel.size"); p.touchscreen.tap(60, t[1] + 80); espera(500); confere('sem mover: tocar no token deixa aberta e no vazio fecha', r == 1 and js("!JAN.has('acao')"), r)
    # Iniciativa: a página já tem título
    js("abreAcao(ACOES.find(a=>a.titulo==='Iniciativa'))"); espera(900); a = caixa(); dedo([a[0] + 70, a[1] + 26], [a[0] + 130, a[1] + 176]); d = caixa(); confere('a Iniciativa anda pelo título dela', abs(d[0] - a[0] - 60) < 9 and abs(d[1] - a[1] - 150) < 9, (a, d)); foto('ini'); fecha()
    abre(); js("abreAcao(ACOES.find(a=>a.titulo==='Iniciativa'))"); espera(500); confere('o lugar vale também depois de recarregar', caixa()[:2] == d[:2], (caixa(), d)); p.set_viewport_size({'width': 1024, 'height': 509}); espera(300); q = caixa(); confere('ao girar o aparelho, cabe na tela', q[1] + q[3] <= 509 and q[0] + q[2] <= 1024, q); p.set_viewport_size({'width': 509, 'height': 1024}); fecha()
    # janelinhas do mapa
    js("E.sel.clear();mudou()"); espera(300); p.click('#doca [data-a=grade]'); espera(400); a = caixa('#popup'); confere('janelinha do mapa: parte da tela', a[2] <= 509 * .82 and a[3] <= 1024 * .6 and a[0] > 20, a); foto('grade'); dedo([a[0] + 60, a[1] + 20], [a[0] + 40, a[1] - 180]); d = caixa('#popup'); confere('e também anda pelo título', abs(d[1] - a[1] + 200) < 9, (a, d)); js("popup(null,'<p>teste</p>','Outra',[10,10])"); espera(100); confere('a próxima janelinha abre no mesmo lugar', caixa('#popup')[1] == d[1]); p.touchscreen.tap(20, 700); espera(300); confere('tocar fora fecha a janelinha', p.locator('#popup').is_hidden())
    # a lateral do token (Opções)
    js("U.doca=false;docaUi();cam().z=.8;cam().x=IT('Caelrion').x;cam().y=IT('Caelrion').y+330;suja();U.painel=true;for(const n of ['Eli','Caelrion']){U.lado=true;seleciona([IT(n).id]);document.querySelector('[data-xmenu$=ativar]')?.click()}"); p.wait_for_selector('#ms-x iframe:not([hidden])'); espera(900); a = caixa('#ms-p'); foto('lado0'); confere('sem mover, a lateral fica no lugar de sempre', a[0] + a[2] > 490 and p.locator('#barra').is_hidden(), a)
    dedo([a[0] + 70, a[1] + 20], [a[0] - 60, a[1] - 60]); d = caixa('#ms-p'); foto('lado'); confere('a lateral do token anda pelo título', abs(d[0] - a[0] + 130) < 9 and abs(d[1] - a[1] + 80) < 9, (a, d)); confere('longe das ferramentas, elas aparecem', p.locator('#barra').is_visible())
    js("seleciona([IT('Eli').id])"); espera(700); confere('trocar de token mantém o lugar', caixa('#ms-p')[:2] == d[:2], (caixa('#ms-p'), d)); p.locator('#ms-p header button').tap(); espera(200); confere('o ✕ fecha a lateral', p.locator('#ms-p').is_hidden()); p.locator('#ms-b [data-a=lado]').tap(); espera(500); confere('a lateral abre de novo onde foi deixada', caixa('#ms-p')[:2] == d[:2], (caixa('#ms-p'), d))
    abre(); js("U.painel=true;U.lado=true;seleciona([IT('Eli').id])"); p.wait_for_selector('#ms-x iframe:not([hidden])'); espera(900); confere('e também depois de recarregar', caixa('#ms-p')[:2] == d[:2], (caixa('#ms-p'), d)); p.set_viewport_size({'width': 1024, 'height': 509}); espera(400); q = caixa('#ms-p'); confere('a lateral cabe ao girar', q[0] >= 0 and q[1] >= 0 and q[1] + q[3] <= 509, q); p.set_viewport_size({'width': 509, 'height': 1024}); espera(400); confere('e volta ao lugar ao desvirar', caixa('#ms-p')[:2] == d[:2], (caixa('#ms-p'), d)); js("E.sel.clear();mudou()"); espera(200)
    # aumentar e diminuir pelos cantos
    abre(); js("Object.keys(localStorage).filter(k=>/^mapa:(jan|tam)/.test(k)).forEach(k=>localStorage.removeItem(k));ladoEm=null;abreAcao(ACOES[0])"); espera(900); a = caixa(); c0 = lambda q, no=0: [q[0] + 8, q[1] + 8] if no else [q[0] + q[2] - 10, q[1] + q[3] - 10]
    dedo(c0(a), [c0(a)[0] - 90, c0(a)[1] - 160]); d = caixa(); confere('puxar o canto de baixo diminui a janela', abs(d[2] - a[2] + 90) < 9 and abs(d[3] - a[3] + 160) < 9 and d[:2] == a[:2], (a, d)); confere('e o conteúdo encolhe junto', js("Math.round(JAN.get('acao').q.getBoundingClientRect().width)") <= d[2]); foto('menor')
    dedo(c0(d), [505, 1000]); e = caixa(); confere('puxar para fora aumenta, sem sair da tela', e[2] > a[2] and e[3] > a[3] and e[0] + e[2] <= 509 and e[1] + e[3] <= 1024, e); foto('maior'); fecha(); js("abreAcao(ACOES[0])"); espera(500); confere('abre de novo do tamanho escolhido', caixa()[2:] == e[2:], (caixa(), e))
    for _ in (0, 1): p.touchscreen.tap(*c0(e)); espera(60)
    espera(300); confere('dois toques no canto voltam ao tamanho normal', abs(caixa()[2] - a[2]) < 3 and abs(caixa()[3] - a[3]) < 3, (caixa(), a)); fecha()
    js("U.doca=false;docaUi();cam().z=.8;cam().x=IT('Eli').x;cam().y=IT('Eli').y+330;suja();U.painel=true;U.lado=true;seleciona([IT('Eli').id])"); p.wait_for_selector('#ms-x iframe:not([hidden])'); espera(900); a = caixa('#ms-p'); dedo(c0(a, 1), [c0(a, 1)[0] - 70, c0(a, 1)[1] - 60]); d = caixa('#ms-p'); foto('lado_maior'); confere('a lateral aumenta pelo canto de cima', abs(d[2] - a[2] - 70) < 9 and abs(d[0] + d[2] - a[0] - a[2]) < 5, (a, d)); dedo(c0(d), [c0(d)[0] - 40, c0(d)[1] - 200]); e = caixa('#ms-p'); foto('lado_menor'); confere('Vida e Mana são de vidro, com o líquido', p.frame_locator('#ms-x iframe:not([hidden])').locator('.bl.vidro canvas').count() == 2); confere('e diminui pelo de baixo, com rolagem', abs(e[3] - d[3] + 200) < 9 and js("(e=>e.scrollHeight>e.clientHeight)($('#ms-p'))"), (d, e))
    js("seleciona([IT('Caelrion').id])"); espera(300); js("U.lado=true;menuSel()"); espera(300); confere('vale para qualquer token', caixa('#ms-p')[2:] == e[2:], caixa('#ms-p')); js("Hs.envia('br.almasimpuras/efx',{},'REMOTE')"); espera(200); confere('ao lançar um efeito, a lateral se recolhe', p.locator('#ms-p').is_hidden() and p.locator('#ms-b').is_visible())
    js("E.sel.clear();mudou();U.doca=false;docaUi()"); p.tap('#doca [data-a=grade]'); espera(400); a = caixa('#popup'); dedo(c0(a), [c0(a)[0] - 60, c0(a)[1] - 80]); d = caixa('#popup'); foto('grade_menor'); confere('a janelinha também', abs(d[2] - a[2] + 60) < 9 and abs(d[3] - a[3] + 80) < 9, (a, d)); js("fechaPopups()"); espera(450)
    js("seleciona([IT('Eli').id]);U.lado=true;menuSel()"); espera(900); p.frame_locator('#ms-x iframe:not([hidden])').locator('[data-a=avancado]').tap(); p.wait_for_selector('.xjan.modal .cxj iframe'); espera(900); a = caixa('.cxj'); foto('modal'); dedo(c0(a), [c0(a)[0] - 50, c0(a)[1] - 120]); d = caixa('.cxj'); confere('e a janela Mais do token', abs(d[2] - a[2] + 50) < 9 and abs(d[3] - a[3] + 120) < 9, (a, d)); js("[...JAN.keys()].forEach(fechaJan);Object.keys(localStorage).filter(k=>/^mapa:(jan|tam)/.test(k)).forEach(k=>localStorage.removeItem(k))")
    # a luz do token e a mira de uma magia
    js("U.doca=false;docaUi();cam().z=.8;cam().x=IT('Caelrion').x;cam().y=IT('Caelrion').y+430;suja();U.lado=false;seleciona([IT('Caelrion').id]);muda([IT('Caelrion').id],()=>({luz:{...LUZES[2][2],dir:0}}));visaoPop(document.querySelector('#menusel button'),IT('Caelrion'))"); espera(300); r = js("(()=>{const c=document.querySelector('#popup .pc');return [c.scrollWidth,c.clientWidth]})()"); confere('os ajustes da luz cabem na largura', r[0] <= r[1], r); foto('luz'); js('fechaPopups()'); espera(450)
    js("U.lado=false;menuSel();localStorage.removeItem('mapa:jan:Almas Impuras');abreAcao(ACOES[0])"); espera(300); P = p.frame_locator('.xjan.pop iframe'); P.locator('[data-aba=magias]').click(); P.locator('[data-mg="Lanças de Terra"]').first.click(); p.wait_for_function("Ferr.nome.startsWith('ext:')"); espera(700)
    a = caixa('.xjan.pop'); foto('mira'); dedo([a[0] + 60, a[1] + 14], [a[0] + 90, a[1] + 264]); d = caixa('.xjan.pop'); confere('a janela da mira também anda', abs(d[1] - a[1] - 250) < 9 and js("Ferr.nome.startsWith('ext:')"), (a, d))
    # computador
    c2 = b.new_context(viewport={'width': 1280, 'height': 800}); p = c2.new_page(); p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300])); js = p.evaluate; espera = p.wait_for_timeout; abre()
    js("abreAcao(ACOES[0])"); espera(600); a = caixa(); p.mouse.move(a[0] + 90, a[1] + 20); p.mouse.down(); p.mouse.move(a[0] + 390, a[1] + 80, steps=6); p.mouse.up(); d = caixa(); confere('no computador, o mouse também leva a janela', abs(d[0] - a[0] - 300) < 3 and abs(d[1] - a[1] - 60) < 3, (a, d)); foto('pc')
    b.close()
print('\nOK' if not falhas else f'\n{len(falhas)} falhas: {falhas}'); sys.exit(bool(falhas))
