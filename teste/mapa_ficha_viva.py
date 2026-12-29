"""0.45.0: a ficha mudada no aplicativo aparece na hora no token do mapa (com conta e sem conta), magia criada na mesa e janela Equipamentos.
Antes: extensao.mjs, mapa/build.py, build.py. FOTOS=<pasta>."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x)[:500]), flush=True); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
ENTRA = open('teste/entra.js', encoding='utf-8').read(); MODOS = os.environ.get('MODO', 'sem conta,com conta').split(',')
L = {'arm': [{'n': 'Katana', 'd': '1d8', 'c': '18-20', 's': 'corpo'}], 'arv': [{'n': 'Cota de Malha', 'c': '6', 's': 'corpo'}], 'eq': [{'n': 'Poção de Cura', 'q': '3', 's': 'cinto'}, {'n': 'Corda', 'q': '1', 's': 'bolsa'}, {'n': 'Aljava', 'q': '1', 'flechas': {'Comum': 14, 'Fogo': 2}, 's': 'bolsa'}, {'n': 'Amuleto', 'q': '1', 'mg': [{'n': 'Proteção contra frio'}]}]}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for modo in MODOS:
        conta = modo == 'com conta'; cel = not conta; c = b.new_context(viewport={'width': 390, 'height': 800} if cel else {'width': 1280, 'height': 800}, has_touch=cel, device_scale_factor=2 if FOTOS else 1); c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL) or r.request.url.startswith(('blob:', 'data:')) else r.abort())
        p = c.new_page(); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and (esp(500), p.screenshot(path=f'{FOTOS}/viva_{modo[:3]}_{n}.png')); perdidas = []
        p.on('pageerror', lambda e: (falhas.append('erro: ' + str(e)[:200]), print('ERRO', str(e)[:300], (e.stack or '')[:400]))); p.on('response', lambda r: r.status == 404 and perdidas.append(r.url)); p.set_default_timeout(15000)
        p.goto(URL); js(ENTRA) if ENTRA.strip().startswith(('(', 'async', '()')) else p.add_script_tag(content=ENTRA); esp(800)
        js("L=>{const x=novaFicha();x.f={...x.f,nome:'Hoshi',mana:'Trevas',pv:'20',pvm:'20',pm:'15',pmm:'15',car:'16',mo_po:'25'};x.cls=[{n:'Samurai',l:'5'}];x.l=L;B.fichas={[x.id]:x};S=x;preencher();save();gravar();aba(0)}", L)
        if conta: js("localStorage.setItem('ai-obr:conta',JSON.stringify({uid:'u1',email:'a@b.c',rt:'x',at:'y',exp:Date.now()+9e6,live:true}))")
        js('Mapa.abrir()'); q = lambda: next((f for f in p.frames if f.url.split('?')[0].split('#')[0].endswith('/vtt/index.html')), None); esp(300); f = q(); f.wait_for_function('window.pronto', timeout=12000); esp(700)
        f.click('[data-i=nova]'); f.fill('#snome', 'Cripta'); f.click('#sok'); f.wait_for_function('U.ext&&Hs.menus.length>=4', timeout=12000); esp(600)
        if conta: f.evaluate("async()=>{const B=JSON.parse(localStorage['ai-fichas']);APP.uid='u1';await montaApp((await modConta()).fichasConta(B),'u1')}"); esp(300)
        f.evaluate("async()=>{const e=[...E.imagens.values()].find(e=>e.app);await solte(e,100,100,'personagem');suja()}"); esp(900)
        f.evaluate("window.T=()=>[...itens().values()].find(i=>i.meta&&i.meta['br.almasimpuras/ficha']);window.FI=()=>T().meta['br.almasimpuras/ficha'];0"); r = f.evaluate("FI().app"); confere(f'{modo}: token com a ficha e os itens', r and len(r['inv']) == 6 and (r.get('uid') == 'u1') == conta and bool(r.get('loc')) == (not conta), r)
        # magia do livro e magia criada, marcadas com o mapa aberto por baixo
        js('Mapa.fecha()'); esp(300); js("()=>{S.known.push('Aprimorar Força');save();poeMagia({n:'Muralha de Ossos',e:'Trevas',c:'Sagrada',p:'6 PM',t:'1 ação',r:'9 metros',k:'V',u:'1 minuto',d:'Ossos sobem do chão.',fx:{k:'espinhos',el:'',anim:'efx:espinhos',mods:[{k:'ca',v:2}],u:'min',dur:1,aura:null,gasta:'',gq:1,alvo:'eu',qt:1,al:0,ar:null,quem:'todos',rol:'',rt:'dano',sv:'vo',cd:0,ic:''}});S.known.push('Muralha de Ossos');save()}")
        try: f.wait_for_function("FI().app.mag.includes('Aprimorar Força')&&FI().app.efc.some(p=>p.mg)", timeout=1500, polling=50); ok = True
        except Exception: ok = False
        confere(f'{modo}: magia nova da ficha chega ao token em menos de 1,5 s, sem internet', ok, f.evaluate('[FI().app.mag,FI().app.efc]')); m = f.evaluate("FI().app.efc.find(p=>p.mg)"); confere(f'{modo}: magia criada com efeito, custo e categoria', m and (m['n'], m['k'], m['el'], m['pm'], m['mg'], m['sv']) == ('Muralha de Ossos', 'espinhos', 'Trevas', 6, 'Sagrada', 'vo'), m)
        js("()=>{S.l.eq[0].q='2';S.f.pv='17';save()}"); esp(700); confere(f'{modo}: vida e quantidade também', f.evaluate("[FI().pv,FI().app.inv.find(r=>r.n==='Poção de Cura').q]") == [17, 2], f.evaluate("[FI().pv,FI().app.inv]"))
        js('Mapa.abrir()'); esp(900); f.evaluate("U.doca=false;docaUi();cam().x=T().x;cam().y=T().y+200;suja();seleciona([T().id]);0"); esp(500)
        # janela Equipamentos
        lado = f.locator('#ms-b [data-a=lado]'); lado.tap() if cel else lado.click(); esp(900); k = f.locator('[data-xmenu$="/itens"]'); confere(f'{modo}: Equipamentos no menu do token', k.is_visible() and 'Equipamentos' in k.inner_text(), k.count()); foto('menu')
        k.tap() if cel else k.click(); esp(1200); J = next((x for x in p.frames if 'itens.html' in x.url), None); J.wait_for_selector('.ig-p')
        r = J.evaluate("[...document.querySelectorAll('.ig-s')].map(s=>[s.querySelector('h3').firstChild.textContent.trim(),...[...s.querySelectorAll('.ig-p')].map(d=>d.querySelector('b').textContent+(d.querySelector('em')?.textContent||''))])"); confere(f'{modo}: por lugar, com quantidade', r == [['Corpo', 'Katana', 'Cota de Malha'], ['Cinto', 'Poção de Cura×2'], ['Mochila', 'Corda', 'Aljava'], ['Sem lugar', 'Amuleto']], r)
        r = J.evaluate("async()=>{const l=[...document.querySelectorAll('.ig img')];l.forEach(i=>i.loading='eager');await Promise.all(l.map(i=>i.decode().catch(()=>{})));return [l.length,l.filter(i=>!i.naturalWidth).map(i=>i.src),document.documentElement.scrollWidth<=innerWidth]}"); confere(f'{modo}: todos os desenhos abrem e cabem', r[0] == 7 and not r[1] and r[2], r); foto('itens')
        a = J.locator('.ig-p', has_text='Aljava').locator('summary'); a.tap() if cel else a.click(); esp(250); confere(f'{modo}: tocar mostra os detalhes', '16 de 20 flechas' in J.locator('.ig-p[open]').inner_text(), J.locator('.ig-p[open]').count()); foto('detalhe')
        js("()=>{S.l.eq[0].q='1';save()}"); esp(700); confere(f'{modo}: a janela acompanha a ficha ao vivo', J.evaluate("[...document.querySelectorAll('.ig-p')].some(d=>d.textContent.includes('Poção de Cura')&&!d.querySelector('em'))&&document.querySelectorAll('.ig-p[open]').length===1"))
        # do mapa para a ficha
        if not conta:
            f.evaluate("muda([T().id],i=>({meta:{...i.meta,'br.almasimpuras/ficha':{...i.meta['br.almasimpuras/ficha'],pv:9,pm:4}}}))"); esp(1500); r = js("[S.f.pv,S.f.pm,document.querySelector('[data-f=pv]').value,S.known.length]"); confere(f'{modo}: vida mudada no mapa volta para a ficha', r == ['9', '4', '9', 2], r)
        confere(f'{modo}: nenhum arquivo faltando', not perdidas, perdidas); c.close()
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'Tudo certo'); sys.exit(bool(falhas))
