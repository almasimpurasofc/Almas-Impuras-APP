"""Início do mapa próprio (salas) e a barra do token. python3 teste/mapa_inicio.py [pasta das fotos]; antes: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear && python3 mapa/build.py"""
import functools, http.server, io, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent; FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''; falhas = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(R / 'mapa'))); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/index.html'
def confere(n, ok, x=''):
    print('✓' if ok else '✗', n, '' if ok else x); ok or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 390, 'height': 800}, has_touch=True); p = c.new_page(); p.set_default_timeout(7000); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300])); p.on('console', lambda m: m.type == 'error' and (falhas.append('console'), print('CONSOLE', m.text[:300])))
    def abre(h=''): p.goto('about:blank'); p.goto(URL + h); p.wait_for_function('window.pronto', timeout=30000); esp(250)
    nomes = lambda: js("[...document.querySelectorAll('#inicio .sala b')].map(b=>b.textContent)"); titulo = lambda: js('E.sala&&E.sala.nome')
    # quem já usava o mapa: as cenas antigas (sem sala) viram uma sala, com o que a extensão guardava
    p.goto(URL + '#nada'); p.wait_for_function('window.pronto'); js("""async()=>{for(const l of ['salas','cenas'])await pede(l,'readwrite',s=>s.clear());localStorage.clear();localStorage.setItem('mapa:sala','{"br.teste/x":7}');E.cenas=[];
      for(const n of ['Velha 1','Velha 2']){const c=cenaVazia(n);await pede('cenas','readwrite',l=>l.put(embala(c)));localStorage.setItem('mapa:cena',c.id)}}"""); abre()
    confere('cenas antigas viram uma sala', nomes() == ['Minha mesa'] and js("cenasDaSala(SL.l[0]).length") == 2, nomes()); p.click('.sala [data-sala]'); confere('ela abre na última cena, com os dados da extensão', js("[E.cena.nome,Hs.sala['br.teste/x']]") == ['Velha 2', 7], js("[E.cena.nome,Hs.sala]"))
    # primeira vez
    js("async()=>{E.sala=null;clearTimeout(gravaT);for(const l of ['salas','cenas'])await pede(l,'readwrite',s=>s.clear());localStorage.clear();E.cenas=[]}"); abre()
    confere('abre no início, sem extensão e sem desenhar', js("!E.sala&&!document.querySelector('#inicio').hidden&&!U.ext") and nomes() == ['Mesa de teste'], nomes()); foto('inicio')
    v = js("async()=>{const b=await createImageBitmap(await (await fetch(SL.l[0].auto)).blob()),x=new OffscreenCanvas(b.width,b.height).getContext('2d');x.drawImage(b,0,0);const d=x.getImageData(0,0,b.width,b.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i];return s/(d.length/4)}"); confere('a capa mostra o mapa', v > 45, v)
    confere('arte com crédito quando há artista', js("Object.keys(window.CREDITOS).length>0&&Object.keys(window.CREDITOS).every(a=>ARTES.includes(a))"))
    # jogador
    p.tap('[data-iaba=jogador]'); confere('sem conta, pede para entrar', p.locator('#i-salas [data-i=conta]').is_visible()); js("localStorage.setItem('ai-obr:conta','{}');guardaMesas({mesas:{a:{id:'a',nome:'Crimson'}},mesasJ:{b:{id:'b',nome:'<b>Trono</b>',mnome:'Mestra',estado:'jogador',e:{mapa:'javascript:alert(1)'}},c:{id:'c',nome:'Cinzas',mnome:'Lia',estado:'convite',e:{mapa:'https://www.owlbear.rodeo/room/x/y'}},d:{id:'d',nome:'Saí',estado:'saiu'}}})")
    confere('com conta, lista as mesas em que joga', nomes() == ['<b>Trono</b>', 'Cinzas'], nomes()); p.tap('[data-mesa=b]'); r = p.locator('#janela a').count(); p.tap('[data-fecha]'); p.tap('[data-mesa=c]'); confere('só abre endereço do Owlbear', r == 0 and p.locator('#janela a').get_attribute('href').startswith('https://www.owlbear.rodeo/')); p.tap('[data-fecha]')
    # criar, editar, voltar
    p.tap('[data-iaba=mestre]'); p.tap('[data-i=nova]'); p.tap('#sok'); confere('sala sem nome não é criada', p.locator('#janela').is_visible()); p.tap('[data-dm=a]'); p.tap('#sok'); p.wait_for_function('U.ext'); confere('cria com o nome da mesa e já entra, com uma cena', titulo() == 'Crimson' and js("[cenasDaSala().length,itens().size]") == [1, 0])
    js("Hs.poeSala({'br.teste/y':1},[])"); p.go_back(); esp(300); confere('voltar do aparelho leva ao início e fecha a extensão', js("!E.sala&&!U.ext&&!document.querySelector('iframe')&&Hs.menus.length===0&&Hs.locais.length===0") and nomes() == ['Crimson', 'Mesa de teste'], nomes())
    p.tap('.sala:has-text("Mesa de teste") [data-sala]'); esp(200); confere('cada sala tem as próprias cenas e dados', js("cenasDaSala().every(c=>c.sala===E.sala.id)&&itens().size>10&&!('br.teste/y' in Hs.sala)")); p.wait_for_function("U.ext&&Hs.menus.length>=3", timeout=15000)
    js("localStorage.removeItem('ai-obr:conta')"); p.reload(); p.wait_for_function('window.pronto'); esp(200); confere('recarregar fica na mesma sala', titulo() == 'Mesa de teste'); p.wait_for_function("U.ext&&Hs.menus.length>=3", timeout=15000)
    # token: a barra dele no lugar da doca, e a lista na lateral
    js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Calliope');cam().z=.8;cam().x=i.x+90;cam().y=i.y+100;window.C=i.id;suja()})()"); onde = lambda: js("naTela(itens().get(C).x,itens().get(C).y)"); q = lambda s: p.locator(s).bounding_box(); d0 = q('#doca')
    p.touchscreen.tap(*onde()); esp(350); m = q('#ms-b'); confere('tocar no token troca a doca pela barra dele', js("getComputedStyle(document.querySelector('#doca')).opacity") == '0' and p.locator('#ms-p').is_hidden() and m['y'] > 700 and m['x'] >= 10 and m['x'] + m['width'] <= 380, m); foto('barra')
    p.tap('[data-a=lado]'); esp(100); l, m = q('#ms-p'), q('#ms-b'); confere('⋮ abre a lista na lateral, acima da barra, no lugar das ferramentas', l['x'] + l['width'] > 375 and l['x'] > 80 and l['y'] + l['height'] < m['y'] and p.locator('#barra').is_hidden(), (l, m))
    p.tap('[data-xmenu$=ativar]'); p.wait_for_selector('#ms-x iframe:not([hidden])'); esp(900); l = q('#ms-p'); confere('com a ficha, a lista cresce e continua na tela', 250 < l['height'] and l['y'] > 60 and l['y'] + l['height'] < 740, l); foto('lateral')
    r = js("(()=>{const b=[...document.querySelectorAll('#ms-x iframe')].find(f=>!f.hidden).contentDocument.querySelector('.bl.mais');return [b.innerText.trim(),b.getBoundingClientRect().width/b.parentNode.getBoundingClientRect().width]})()"); confere('o botão Mais tem nome e ocupa uma coluna, como no Owlbear', r[0] == 'Mais' and r[1] < .55, r)
    p.tap('[data-a=painel]'); esp(80); confere('recolher as estatísticas encolhe a lista', q('#ms-p')['height'] < l['height'] - 150); p.tap('[data-a=painel]')
    js("seleciona([[...itens().values()].find(i=>i.etq==='Eli').id])"); esp(80); confere('trocar de token mantém a lista aberta', p.locator('#ms-p').is_visible()); js("seleciona([C])"); p.tap('[data-a=lado]'); confere('⋮ de novo fecha a lista e deixa a barra', p.locator('#ms-p').is_hidden() and p.locator('#ms-b').is_visible())
    p.tap('[data-a=lado]'); p.touchscreen.tap(60, 690); esp(350); confere('tocar no mapa solta o token e a doca volta', js('E.sel.size') == 0 and p.locator('#menusel').is_hidden() and js("getComputedStyle(document.querySelector('#doca')).opacity") == '1' and abs(q('#doca')['y'] - d0['y']) < 1 and p.locator('#barra').is_visible())
    js("E.papel='jogador';mudou();seleciona([C])"); esp(80); r = js("[...document.querySelectorAll('#ms-b button')].map(b=>b.dataset.n)"); confere('jogador vê só o que pode usar', 'Apagar' not in r and 'Mais' in r, r); js("E.papel='mestre';E.sel.clear();mudou()")
    # sair pelo menu, editar e apagar
    # a mesa encolhe até o cartão dela; a foto some no fim e não segura nenhum toque
    js("()=>{window.SAIU=[];new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.id==='sai')SAIU.push([getComputedStyle(n).pointerEvents,n.getAnimations().length,!!n.getContext('2d').getImageData(5,5,1,1).data[3]])}).observe(document.body,{childList:true})}")
    p.tap('[data-a=casa]'); esp(1500); confere('volta animada, e a foto sai no fim', js('SAIU') == [['none', 2, True]] and js("!document.querySelector('#sai')&&!E.sala"), js('SAIU'))
    p.emulate_media(reduced_motion='reduce'); js("entraSala(SL.l.find(s=>s.nome==='Mesa de teste'))"); esp(700); p.tap('[data-a=casa]'); esp(500); confere('com menos movimento, só um esmaecer', js('SAIU[1]') == ['none', 1, True] and js("!document.querySelector('#sai')"), js('SAIU')); p.emulate_media(reduced_motion='no-preference')
    js("entraSala(SL.l.find(s=>s.nome==='Mesa de teste'))"); esp(900)
    p.tap('[data-a=mais-menu]'); p.tap('[data-mais=sair]'); esp(200); confere('Voltar ao início', js('!E.sala&&location.hash===""') and nomes()[0] == 'Mesa de teste', nomes()); p.tap('.sala:has-text("Crimson") .lapis'); p.fill('#snome', 'Outra'); from PIL import Image; f = io.BytesIO(); Image.new('RGB', (300, 200), '#2060c0').save(f, 'PNG'); p.set_input_files('#sarq', {'name': 'c.png', 'mimeType': 'image/png', 'buffer': f.getvalue()}); p.wait_for_selector('.capa.tem'); p.tap('#sok'); confere('editar muda nome e capa', 'Outra' in nomes() and js("SL.l.find(s=>s.nome==='Outra').capa.length>100")); foto('inicio2')
    esp(400); abre(); confere('as salas voltam depois de fechar', sorted(nomes()) == ['Mesa de teste', 'Outra'], nomes()); p.tap('.sala:has-text("Outra") .lapis'); p.tap('#sx'); r = len(nomes()); p.tap('#sx'); esp(200); confere('apagar pede confirmação e leva as cenas', r == 2 and nomes() == ['Mesa de teste'] and js("E.cenas.every(c=>c.sala===SL.l[0].id)"), (r, nomes()))
    js("SL.l.slice().forEach(s=>pede('salas','readwrite',l=>l.delete(s.id)));SL.l=[];E.cenas.forEach(c=>pede('cenas','readwrite',l=>l.delete(c.id)));E.cenas=[]"); abre(); confere('sem salas, o início fica vazio e oferece criar', nomes() == [] and p.locator('.criar').is_visible())
    for w, h in ((390, 800), (820, 1180), (1280, 800), (800, 380)): p.set_viewport_size({'width': w, 'height': h}); esp(80); r = js("[...document.querySelectorAll('#inicio button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.height<44}).length"); confere(f'cabe em {w} × {h}, com toque de 44', r == 0 and js("document.querySelector('#inicio').scrollWidth<=innerWidth"), r)
    b.close()
print('OK · início e salas' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
