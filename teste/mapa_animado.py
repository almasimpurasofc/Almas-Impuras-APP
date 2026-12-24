"""Mapa próprio: tokens e mapas animados (WebM, GIF, WebP e PNG), token animado da ficha, barras só com desenhos e nada escrito embaixo do token.
Precisa da montagem da extensão: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py"""
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import base64, functools, http.server, io, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
def anima(fmt):
    L = []
    for cor in ('#ff2020', '#20ff20', '#2020ff', '#ffff20'): i = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(i).ellipse((8, 8, 152, 152), fill=cor); L.append(i)
    f = io.BytesIO(); L[0].save(f, fmt, save_all=True, append_images=L[1:], duration=120, loop=0, **({'lossless': True} if fmt == 'WEBP' else {'disposal': 2} if fmt == 'GIF' else {})); return f.getvalue()
par = io.BytesIO(); Image.new('RGB', (160, 160), '#884422').save(par, 'WEBP')
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300])); p.on('console', lambda m: 'animação' in m.text and print('AVISO', m.text[:200]))
    def abre(): p.goto('about:blank'); p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(400)
    foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    cores = lambda n, dx=0, dy=0: js("""async([n,dx,dy])=>{const i=[...itens().values()].find(i=>i.nome===n),R=new Set();for(let k=0;k<30;k++){pinta(performance.now());const q=naTela(i.x+dx,i.y+dy),d=new Uint8Array(4);gl.readPixels(Math.round(q[0]*V.esc),tela.height-Math.round(q[1]*V.esc),1,1,gl.RGBA,gl.UNSIGNED_BYTE,d);R.add([...d].slice(0,3).map(v=>v>>5).join());await new Promise(r=>setTimeout(r,40))}return [...R]}""", [n, dx, dy])
    abre(); js("E.cena.itens.size&&tira([...itens().keys()]);cam().x=0;cam().y=0;cam().z=1;suja();U.aba='personagem';U.doca=true;docaUi()")
    def envia(nome, tipo, dados):
        js('window.__n=itens().size'); p.set_input_files('#arq', {'name': nome, 'mimeType': tipo, 'buffer': dados}); p.click('[data-eok]:not(:disabled)', timeout=15000); js("noCentro([...E.imagens.values()].sort((a,b)=>(b.criada||0)-(a.criada||0))[0])"); p.wait_for_function('itens().size>__n', timeout=15000); esp(150)
        js("n=>{const i=[...itens().values()].find(i=>i.nome===n);muda([i.id],()=>({x:0,y:0}));E.sel.clear();mudou();for(const o of itens().values())if(o.id!==i.id)muda([o.id],()=>({x:5000,y:5000}))}", nome.rsplit('.', 1)[0]); esp(500)
    for nome, fmt, tipo in (('gira.gif', 'GIF', 'image/gif'), ('gira2.webp', 'WEBP', 'image/webp'), ('gira3.png', 'PNG', 'image/png')):
        envia(nome, tipo, anima(fmt)); n = nome[:-4].rstrip('.'); r = cores(n); confere(f'{fmt} animado se mexe', len(r) >= 3, r)
    confere('entra como animado, com imagem parada guardada', js("[...E.imagens.values()].filter(e=>e.nome.startsWith('gira')).every(e=>e.anim&&e.blob.type==='image/webp'&&e.w===160)"))
    envia('sem-tipo.gif', '', anima('GIF')); confere('arquivo sem tipo é reconhecido pela extensão', len(cores('sem-tipo')) >= 3)
    envia('parada.webp', 'image/webp', par.getvalue()); confere('imagem parada continua parada', len(cores('parada')) == 1 and not js("[...E.imagens.values()].find(e=>e.nome==='parada').anim")); esp(1900); confere('com os animados fora da tela, o mapa não desenha', js('raf===0&&!anT') and not js('[...AN.values()].some(a=>a.toca)'), js('[raf,anT,[...AN.values()].map(a=>a.toca)]'))
    # filme do token animado da ficha (WebM com transparência, o mesmo que o criador do aplicativo baixa)
    im = 'data:image/webp;base64,' + base64.b64encode(par.getvalue()).decode()
    q = js("""async im=>{await carrega('app/token.js');const f=await fazToken({f:{nome:'Mira'},cls:[],l:{},foto:im,tkc:{salvo:true,anim:true,cel:1}}).filme(192);window.__f=f;if(!f)return null;const u=new Uint8Array(await f.arrayBuffer());let s='';for(let k=0;k<u.length;k+=9000)s+=String.fromCharCode(...u.subarray(k,k+9000));return [f.type,btoa(s)]}""", im)
    confere('o token animado da ficha vira filme', q and q[0].startswith('video/webm'), q and q[0]); envia('mira.webm', 'video/webm', base64.b64decode(q[1])); p.wait_for_function("AN.size&&[...AN.values()].some(a=>a.v&&a.tex)", timeout=8000)
    canto = js("""()=>{pinta(performance.now());const i=[...itens().values()].find(i=>i.nome==='mira'),L=(x,y)=>{const q=naTela(x,y),d=new Uint8Array(4);gl.readPixels(Math.round(q[0]*V.esc),tela.height-Math.round(q[1]*V.esc),1,1,gl.RGBA,gl.UNSIGNED_BYTE,d);return [...d].slice(0,3)};return [L(i.x-i.w/2+3,i.y-i.h/2+3),L(i.x-i.w/2-20,i.y-i.h/2+3)]}""")
    confere('o vídeo mantém a transparência', max(abs(a - b) for a, b in zip(*canto)) < 14, canto); n1 = js('[...AN.values()].find(a=>a.v).quadros'); esp(1200); n2 = js('[...AN.values()].find(a=>a.v).quadros'); confere('o vídeo avança, até 30 quadros por segundo', 6 <= n2 - n1 <= 40, (n1, n2)); foto('anim_video')
    esp(1200); confere('vários iguais usam um tocador só', js("(()=>{const i=[...itens().values()].find(i=>i.nome==='mira');for(let k=0;k<5;k++)poe([{...i,id:novoId(),x:-300+k*110,y:200}]);return AN.size})()") == js('AN.size'))
    # editor, desligar e reabrir
    js("seleciona([[...itens().values()].find(i=>i.nome==='mira').id])"); confere('sem botão Nome', p.locator('#menusel [data-a=nome]').count() == 0 and p.locator('#ms-b button').count() > 3); js("E.sel.clear();mudou();editaImagem([...E.imagens.values()].find(e=>e.nome==='mira'))"); p.wait_for_selector('.editor'); confere('o editor abre com imagem animada, sem etiqueta', p.locator('[data-e2=etq]').count() == 0); foto('anim_editor'); js('fechaJanela()')
    js('ligaAnim(false)'); esp(300); confere('desligar deixa todos parados', js('AN.size') == 0 and js('raf===0')); js('ligaAnim(true)'); esp(1200); abre(); js("(()=>{const i=[...itens().values()].find(i=>i.nome==='gira2');muda([i.id],()=>({x:0,y:0}));cam().x=0;cam().y=0;cam().z=1;for(const o of itens().values())if(o.nome==='mira')muda([o.id],()=>({y:900}));suja()})()"); esp(500); confere('volta animado depois de fechar', len(cores('gira2')) >= 3)
    js("(()=>{const x=gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),200)})()"); esp(1500); confere('volta depois de perder a placa de vídeo', len(cores('gira2')) >= 3)
    js('saiSala()'); esp(200); confere('no início, nenhum animado fica tocando', js('AN.size') == 0)
    # nada escrito embaixo do token, nem em cena antiga
    abre(); r = js("""()=>{const i=[...itens().values()].find(i=>i.nome==='parada');muda([i.id],()=>({x:300,y:300}));const L=()=>{pinta(performance.now());const q=naTela(i.w/-2+300-20,300+i.h/2+2),w=160,d=new Uint8Array(w*40*4);gl.readPixels(Math.round(q[0]*V.esc),tela.height-Math.round(q[1]*V.esc)-40,w,40,gl.RGBA,gl.UNSIGNED_BYTE,d);return d.join()};const a=L();muda([i.id],()=>({etq:'Nome antigo'}));return a===L()}"""); confere('nome guardado não é escrito embaixo do token', r)
    # barras: só o desenho, com o nome para quem segura o dedo ou usa leitor de tela
    r = js("[...document.querySelectorAll('#topo-e button,#modos button,#barra button,#canto button,#ms-b button')].filter(b=>b.dataset.a!=='cenas'&&(!(b.title||b.getAttribute('aria-label'))||b.innerText.trim().replace(/^\\d+$/,''))).map(b=>b.outerHTML.slice(0,90))"); confere('todo botão é só desenho e diz o nome a quem pede', r == [], r)
    c2 = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True); p = c2.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout; abre(); s = c2.new_cdp_session(p); k = p.locator('#barra [data-a=f-desenho]').bounding_box(); f0 = js('Ferr.nome'); s.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': k['x'] + 20, 'y': k['y'] + 20}]}); esp(650); d = p.inner_text('#dica.on'); foto('anim_dica'); s.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); esp(150); confere('segurar o dedo mostra o nome sem apertar', d and js('Ferr.nome') == f0, (d, js('Ferr.nome'))); esp(1000); p.locator('#barra [data-a=f-desenho]').tap(); confere('e o toque seguinte aperta', js('Ferr.nome') == 'desenho')
    p.click('[data-xacao="0"]'); esp(1500); F = p.locator('#jan-acao iframe, .jan iframe').first; q = js("(()=>{const f=JAN.get('acao').q.contentDocument;return [[...f.querySelectorAll('.abas.nave button')].map(b=>[getComputedStyle(b).fontSize,b.title]),!!f.querySelector('.vazio svg')]})()"); confere('janela Almas: abas só com desenho e figura nova', all(x[0] == '0px' and x[1] for x in q[0]) and q[1], q); foto('anim_almas')
    js("fechaJan('acao')"); p.tap('#topo-e [data-a=casa]'); esp(250); confere('a casa volta à tela inicial', js('!E.sala') and p.locator('#inicio').is_visible())
    b.close()
print('OK · animados' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
