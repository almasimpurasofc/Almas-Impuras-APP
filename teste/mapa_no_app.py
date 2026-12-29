"""O nosso mapa dentro do aplicativo da ficha (src/mapa.js + vtt/): quadro por cima da ficha, Voltar, pausa, sala da mesa, fichas do aparelho e conta passada de um lado para o outro.
Antes: python3 mapa/build.py e python3 build.py. FOTOS=<pasta> guarda as fotos."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
ENTRA = open('teste/entra.js', encoding='utf-8').read()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for nome, vp, toque in (('celular', {'width': 390, 'height': 800}, True), ('computador', {'width': 1280, 'height': 800}, False)):
        c = b.new_context(viewport=vp, has_touch=toque); c.route('**/*gstatic.com/**', lambda r: r.abort()); p = c.new_page(); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/app_{nome}_{n}.png')
        p.on('pageerror', lambda e: (falhas.append('erro: ' + str(e)[:200]), print('ERRO', str(e)[:300], (e.stack or '')[:400]))); p.set_default_timeout(15000)
        p.goto(URL); js(ENTRA) if ENTRA.strip().startswith(('(', 'async', '()')) else p.add_script_tag(content=ENTRA); esp(900)
        js("()=>{const x=novaFicha('Hoshi Kagemoto');B.fichas[x.id]=x;S=x;preencher();save();const y=novaFicha('Lobo');y.npc=true;B.fichas[y.id]=y;gravar();aba(0);scrollTo(0,300)}") ; esp(500); y0 = js('scrollY')
        js('Mapa.abrir()'); q = lambda: next((f for f in p.frames if '/vtt/' in f.url), None); esp(300); f = q(); f.wait_for_function('window.pronto', timeout=30000); esp(900); foto('inicio')
        confere(f'{nome}: o mapa abre por cima da ficha, com a ficha escondida e parada', js("Mapa.aberto()&&document.documentElement.classList.contains('mapa-frente')&&getComputedStyle(document.querySelector('header')).visibility==='hidden'") and f.evaluate("NO_APP&&EMBUTIDO&&!!document.querySelector('.i-volta')"))
        confere(f'{nome}: o botão Mapa não é mais do Owlbear', 'owlbear' not in js("document.querySelector('nav').innerText").lower() and 'owlbear' not in f.evaluate('document.body.innerText').lower())
        f.wait_for_function("!!VIVA.a", timeout=20000); confere(f'{nome}: personagem animado', f.evaluate("!!document.querySelector('.i-arte canvas.on')"))
        f.click('[data-i=nova]'); f.fill('#snome', 'Cripta'); f.click('#sok'); f.wait_for_function('U.ext', timeout=30000); esp(700); foto('sala')
        r = f.evaluate("[...document.querySelectorAll('#topo-e button,#doca button,#barra button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth+1)&&!b.closest('nav')}).map(b=>b.dataset.n||b.className)"); confere(f'{nome}: os botões cabem na tela', r == [], r)
        r = f.evaluate("[...E.imagens.values()].filter(e=>String(e.id).startsWith('app:')).map(e=>e.nome)"); confere(f'{nome}: as fichas do aparelho viram tokens sem conta', 'Hoshi Kagemoto' in r, r)
        # Voltar do aparelho e o livro
        f.click('[data-a=ficha]'); esp(500); confere(f'{nome}: o livro volta à ficha no mesmo lugar', js("!Mapa.aberto()&&getComputedStyle(document.querySelector('#vtt')).visibility==='hidden'&&getComputedStyle(document.querySelector('header')).visibility==='visible'") and abs(js('scrollY') - y0) < 2 and f.evaluate('V.pausa'))
        a = f.evaluate("new Promise(ok=>{const q=V.quadros?V.quadros.length:0;setTimeout(()=>ok((V.quadros?V.quadros.length:0)-q),500)})"); confere(f'{nome}: escondido, não desenha', a == 0, a)
        js("()=>{S.f.nome='Hoshi II';save();}"); esp(300); js('Mapa.abrir()'); esp(700); confere(f'{nome}: reabre na mesma sala, com a ficha atualizada', f.evaluate("E.sala&&E.sala.nome==='Cripta'&&!V.pausa&&[...E.imagens.values()].some(e=>e.nome==='Hoshi II')"), f.evaluate("[E.sala&&E.sala.nome,V.pausa,[...E.imagens.values()].map(e=>e.nome)]"))
        r = js("[Mapa.volta(),Mapa.aberto()]"); esp(700); r2 = f.evaluate('!!E.sala'); confere(f'{nome}: Voltar sai da sala antes de sair do mapa', r == [True, True] and not r2, (r, r2)); js('Mapa.volta()'); esp(400); confere(f'{nome}: e depois volta à ficha', not js('Mapa.aberto()'))
        js('Mapa.abrir()'); esp(300); f.evaluate('entraSala(SL.l[0])'); esp(300); js('history.back()'); esp(900); r = [js('Mapa.aberto()'), f.evaluate('!!E.sala')]; js('history.back()'); esp(500); confere(f'{nome}: o Voltar do navegador sai da sala e depois do mapa', r == [True, False] and not js('Mapa.aberto()') and p.url.startswith(URL), r)
        # mesa do mestre
        js("()=>{B.mesas={M2:{id:'M2',nome:'Trono',jog:{}}};aba(7);const x=document.createElement('div');x.innerHTML=Mapa.cartaoMesa(B.mesas.M2,true);document.body.append(x);x.querySelector('[data-mapamesa]').click()}"); esp(1200)
        confere(f'{nome}: a mesa abre a sala dela', f.evaluate("E.sala&&[E.sala.nome,E.sala.mesa]") == ['Trono', 'M2'], f.evaluate("E.sala&&[E.sala.nome,E.sala.mesa]")); js('Mapa.fecha()'); esp(200); js("Mapa.abrir({id:'M2',nome:'Trono'})"); esp(500); confere(f'{nome}: e não cria outra', f.evaluate("SL.l.filter(s=>s.mesa==='M2').length") == 1); js('Mapa.fecha()')
        confere(f'{nome}: jogador não recebe cartão de mapa', js("Mapa.cartaoMesa({id:'x'})") == '')
        # sala online: o código da sala aberta chega à mesa, e quem joga recebe o botão
        js("window.DIF=[];Mesa.difunde=id=>DIF.push(id);0"); f.evaluate("guardar('mapa:abertas',{M2:'VABCD2345'})"); esp(300); confere(f'{nome}: abrir a sala avisa a mesa', js("DIF.join()==='M2'&&Mapa.codDe('M2')==='VABCD2345'"))
        confere(f'{nome}: código torto não vira botão', js("Mapa.cartaoMesa({id:'x',e:{mapa:'\"><b>'}})") == ''); f.evaluate("window.ENT=[];entraRede=(c,n)=>ENT.push([c,n]);0"); js("()=>{const x=document.createElement('div');x.innerHTML=Mapa.cartaoMesa({id:'J1',nome:'Trono',e:{mapa:'VABCD2345'}});document.body.append(x);Conta.ligada=()=>true;x.querySelector('[data-mapasala]').click()}"); esp(500)
        confere(f'{nome}: Entrar no mapa chama a sala do mestre', js('Mapa.aberto()') and f.evaluate('ENT') == [['VABCD2345', 'Trono']], f.evaluate('ENT')); js('Mapa.fecha()')
        c.close()
    # a conta da ficha passa para o mapa (com um Firebase de mentira)
    c = b.new_context(viewport={'width': 390, 'height': 800}); p = c.new_page(); js = p.evaluate
    FB = """(()=>{const u={uid:'U1',email:'a@b.c',toJSON:()=>({uid:'U1',email:'a@b.c',stsTokenManager:{refreshToken:'r',accessToken:'a',expirationTime:9e15},apiKey:'k',appName:'[DEFAULT]'})};let cb;const au={onAuthStateChanged(f){cb=f;setTimeout(()=>f(window.SEMCONTA?null:u),30)},signOut(){cb(null);return Promise.resolve()}};
      const nada=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:nada(),apply:()=>nada()});const fs=()=>({collection:()=>({doc:()=>({get:()=>Promise.resolve({exists:false,data:()=>({})}),set:()=>Promise.resolve(),onSnapshot:()=>()=>{},collection:()=>({doc:()=>({onSnapshot:()=>()=>{},set:()=>Promise.resolve()}),onSnapshot:()=>()=>{}})})}),runTransaction:()=>Promise.reject(new Error('sem nuvem'))});
      window.firebase={apps:[],initializeApp(){this.apps.push(1)},auth:()=>au,firestore:fs}})()"""
    c.route('**/*gstatic.com/**', lambda r: r.fulfill(content_type='text/javascript', body=FB if 'app-compat' in r.request.url else ''))
    p.goto(URL); p.wait_for_function("localStorage.getItem('ai-obr:conta')", timeout=20000); d = js("[JSON.parse(localStorage.getItem('ai-obr:conta')),JSON.parse(localStorage.getItem('firebase:authUser:'+Conta.cfg.apiKey+':ai-owlbear'))]")
    confere('a conta da ficha entra no mapa', d[0] == {'uid': 'U1', 'email': 'a@b.c', 'live': True, 'app': 1} and d[1]['appName'] == 'ai-owlbear' and d[1]['stsTokenManager']['refreshToken'] == 'r', d)
    js("firebase.auth().signOut()"); p.wait_for_timeout(300); confere('sair da conta na ficha sai no mapa', js("!localStorage.getItem('ai-obr:conta')&&!Object.keys(localStorage).some(k=>k.startsWith('firebase:authUser'))"))
    c.close(); b.close()
print('OK · mapa dentro do aplicativo' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
