"""Mapa como é publicado (index.html): começa sem nada de teste, personagem vivo no início, mouse que muda e skins, cenas antigas com imagens de exemplo."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}); p = c.new_page(); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/mo_{n}.png')
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
    p.goto(URL + 'index.html'); p.wait_for_function('window.pronto', timeout=30000); esp(300)
    confere('começa sem sala, sem cena e sem imagem de teste', js("SL.l.length===0&&E.cenas.length===0&&E.imagens.size===0&&typeof cenaPesada==='undefined'&&!document.querySelector('.sala')"))
    confere('sozinho, não oferece voltar à ficha', js("!NO_APP&&!document.querySelector('.i-volta')"))
    p.wait_for_function("document.querySelector('.i-arte canvas.on')", timeout=20000); esp(900); foto('inicio')
    q = lambda: js("(()=>{const c=document.querySelector('.i-arte canvas');VIVA.a.pinta(performance.now()/1000);const t=document.createElement('canvas');t.width=60;t.height=80;const x=t.getContext('2d');x.drawImage(c,0,0,60,80);return [...x.getImageData(0,0,60,80).data]})()")
    a = q(); esp(900); d = q(); confere('o personagem se mexe', sum(abs(x - y) for x, y in zip(a, d)) > 2000 and sum(a) > 300000, (sum(a), sum(abs(x - y) for x, y in zip(a, d))))
    confere('crédito do artista quando há', js("document.querySelector('.i-arte small').textContent===(VIVA.h.credito||'')"))
    # sala, item solto e item travado
    p.click('[data-i=nova]'); p.fill('#snome', 'Cripta'); p.click('#sok'); p.wait_for_function('U.ext', timeout=30000); esp(300); confere('numa sala, o personagem é desligado', js("!VIVA.a&&!document.querySelector('.i-arte canvas')"))
    js("""(async()=>{U.doca=false;docaUi();const m=(n,c,cor)=>{const t=novaTela(200,200,x=>{x.fillStyle=cor;x.fillRect(0,0,200,200)});registraImagem({id:n,nome:n,camada:c,tela:t,w:200,h:200,casas:c==='mapa'?12:1,mini:mini(t)})};m('chao','mapa','#554');m('heroi','personagem','#c33');
      poe([coloca('chao',0,0),coloca('heroi',50,50)]);enquadra([-600,-400,600,400])})()"""); esp(400)
    onde = lambda x, y: js('([x,y])=>{const c=cam();return [V.w/2+(x-c.x)*c.z,V.h/2+(y-c.y)*c.z]}', [x, y]); cur = lambda: js("getComputedStyle(document.querySelector('#tela')).cursor"); fim = lambda: cur().rsplit(',', 1)[-1].strip(); t = onde(50, 50); v = onde(-350, 250)
    p.mouse.move(*v); esp(60); confere('seta no vazio e no mapa travado', fim() == 'default' and 'svg' in cur(), cur()[-60:]); p.mouse.move(*t); esp(60); confere('mão que aponta sobre o token', fim() == 'pointer', cur()[-60:]); foto('sobre')
    p.mouse.move(*v); p.mouse.down(); p.mouse.move(v[0] + 60, v[1] + 20, steps=4); esp(60); confere('mão fechada ao arrastar a tela', fim() == 'grabbing', cur()[-60:]); p.mouse.up(); esp(80); confere('volta à seta ao soltar', fim() == 'default', cur()[-60:])
    t = onde(50, 50); p.mouse.move(*t); p.mouse.down(); p.mouse.move(t[0] + 40, t[1], steps=4); esp(60); confere('mão fechada ao arrastar o token', fim() == 'grabbing'); p.mouse.up(); esp(400)
    p.keyboard.down(' '); esp(40); confere('espaço mostra a mão aberta', fim() == 'grab'); p.keyboard.up(' ')
    i = js("[...itens().values()].find(i=>i.im==='heroi').id"); js('i=>{seleciona([i])}', i); esp(150); k = js("i=>{const v=itens().get(i),a=alcas(v);return [a.cantos[0],a.cantos[1],a.gira]}", i); r = []
    for z in k: p.mouse.move(*onde(*z)); esp(50); r.append(fim())
    confere('cantos e ponto de girar', r == ['nwse-resize', 'nesw-resize', 'grab'], r); p.keyboard.press('Escape'); p.keyboard.press('d'); p.mouse.move(*v); esp(60); confere('mira nas ferramentas de desenho', fim() == 'crosshair'); p.keyboard.press('v')
    # skins
    p.click('[data-a=mais-menu]'); p.click('[data-mais=mouse]'); esp(200); confere('oito skins e o mouse do computador', p.locator('.mskin').count() == 9); foto('skins'); antes = cur(); p.click('[data-skin=fogo]'); p.check('#mg'); esp(100)
    confere('trocar vale na hora e fica guardado', cur() != antes and js("JSON.parse(localStorage['mapa:mouse'])") == {'s': 'fogo', 'g': True}); foto('skins2'); p.click('#janela [data-fecha]')
    confere('cada desenho é um SVG que abre', js("""Promise.all(Object.keys(MOU.S).flatMap(s=>['seta','dedo','aberta','fechada','mira','nwse','nesw'].map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i.width===32);i.onerror=()=>ok(false);i.src='data:image/svg+xml,'+encodeURIComponent(MOU.svg(s,k,32))})))).then(l=>l.length===56&&l.every(Boolean))"""))
    p.click('[data-xacao="0"]'); p.wait_for_selector('.xjan.acao iframe.ok', timeout=15000); esp(300); confere('as janelas da extensão usam a mesma skin', js("(()=>{const d=document.querySelector('.xjan.acao iframe').contentDocument;return getComputedStyle(d.documentElement).cursor.includes('svg')&&getComputedStyle(d.querySelector('button')).cursor.endsWith('pointer')})()"))
    js("MOU.muda({s:'sistema'})"); p.mouse.move(*v); esp(60); confere('mouse do computador', cur() == 'default', cur()); js("fechaJan('acao')")
    # cena antiga com imagem de exemplo
    js("""(()=>{const c=cenaVazia('Antiga');c.sala=E.sala.id;c.itens.set('x',{id:'x',t:'img',im:'d-Dorn',camada:'personagem',nome:'Dorn',x:0,y:0,w:100,h:100,s:1,r:0,z:1,vis:true});E.cenas.push(c);pede('cenas','readwrite',l=>l.put(embala(c)))})();gravaJa()"""); esp(500)
    p.reload(); p.wait_for_function('window.pronto', timeout=30000); confere('cena antiga com imagem de exemplo abre, sem ela voltar ao acervo', js("E.imagens.has('d-Dorn')&&!visiveis().some(e=>e.fixa)"))
    b.close()
print('OK · mapa publicado, personagem vivo e mouse' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
