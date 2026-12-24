"""Convite para a sala: página do link (sala/), chegada pelo link no aplicativo, convite de um amigo na aba Amigos e envio pelo mapa. FOTOS=pasta guarda as telas."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(n, ok, x=''): print('ok ' if ok else 'FALHOU', n, '' if ok else x, flush=True); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
ENTRA = open('teste/entra.js', encoding='utf-8').read(); C = 'VABCD2345'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def nova(**k):
        c = b.new_context(**k); c.route('**/*gstatic.com/**', lambda r: r.abort()); p = c.new_page(); p.set_default_timeout(20000); p.on('pageerror', lambda e: (falhas.append('erro ' + str(e)[:200]), print('ERRO', str(e)[:300]))); p.on('console', lambda m: 'convite' in m.text and print('AVISO', m.text[:400])); return p
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/convite_{n}.png')
    # página do link
    p = nova(viewport={'width': 390, 'height': 780}, user_agent='Mozilla/5.0 (Linux; Android 14; Redmi) Chrome/130 Mobile'); p.goto(URL + 'sala/#' + C); p.wait_for_selector('#app'); h = p.get_attribute('#app', 'href')
    confere('Android: pergunta onde abrir', p.is_visible('#nav') and p.inner_text('#cod') == 'VABCD-2345' and h.startswith(f'intent://sala/{C}#Intent;scheme=almasimpuras;package=com.almasimpuras.ficha;') and not p.is_visible('#baixa'), h); foto(p, 'link')
    p.goto(URL + 'sala/?sem=1#' + C); confere('sem o aplicativo, oferece baixar', p.is_visible('#baixa') and 'não está neste aparelho' in p.inner_text('#txt')); foto(p, 'sem')
    p.goto(URL + 'sala/?a=1#<b>oi'); confere('link torto avisa', 'incompleto' in p.inner_text('#tit') and not p.is_visible('#app')); p.context.close()
    p = nova(viewport={'width': 1200, 'height': 760}); p.goto(URL + 'sala/#' + C); p.wait_for_url('**/vtt/index.html*'); p.wait_for_selector('#ctela', timeout=40000)
    confere('computador: entra direto e pede a conta', 'entrar na sala' in p.inner_text('#ctela') and p.is_visible('#ccria') and p.evaluate(f"RD.quer==='{C}'"), p.inner_text('#ctela')); foto(p, 'conta')
    p.fill('#ce', 'a@b.com'); p.fill('#cs', '123'); p.click('#ccria'); confere('senha curta é avisada e o e-mail fica', 'pelo menos 6' in p.inner_text('#ctela') and (p.wait_for_timeout(150) or p.input_value('#ce') == 'a@b.com')); p.context.close()
    # ficha: link recebido e convite de amigo
    p = nova(viewport={'width': 390, 'height': 800}, has_touch=True); js = p.evaluate; p.goto(URL); p.wait_for_function("window.Mapa&&window.Amigos"); js(f"Mapa.entrar('{C}','Cripta')"); p.wait_for_selector('[data-abl=conv]', timeout=20000) if p.query_selector('[data-abl=conv]') else None
    p.wait_for_function("document.body.innerText.includes('para entrar na sala')", timeout=30000); confere('sem conta, o link espera a pessoa entrar', js("Mapa.espera()&&!Mapa.aberto()"))
    js("""()=>{Conta.user=()=>({uid:'U'});Mapa.abrir;const s=B.social=B.social||{};s.cod='FEU1234';s.amigos={FANA123:{nome:'Ana',estado:'amigo',at:1},FBIA123:{nome:'Bia',estado:'removido',at:1}};0}""")
    r = js("""()=>{const a=mesclarSocial({cod:'F',salas:{V1:{mn:'a',at:5}}},{cod:'F',salas:{V1:{off:1,at:9},V2:{mn:'b',at:3}}});return [a.salas.V1.off,a.salas.V2.mn]}"""); confere('os convites acompanham a conta', r == [1, 'b'], r)
    p.context.close()
    # mapa: painel de pessoas e lista de amigos
    for nome, vp, t in (('celular', {'width': 360, 'height': 760}, True), ('computador', {'width': 1200, 'height': 760}, False)):
        p = nova(viewport=vp, has_touch=t); js = p.evaluate; p.goto(URL + 'vtt/index.html'); p.wait_for_function('window.pronto', timeout=40000)
        js("()=>{localStorage['mapa:nome']='\"Yuri\"';guardaMesas({social:{cod:'FEU1234',nome:'Yuri',amigos:{FANA123:{nome:'Ana',estado:'amigo'},FBIA123:{nome:'Bia',estado:'removido'}},salas:{VXYZW2345:{de:'FANA123',nome:'Ana',mn:'Torre',at:Date.now()},VVELH2345:{nome:'Ana',mn:'Velha',at:1}}},mesas:{M:{id:'M',nome:'Trono',jog:{FCAU123:{nome:'Cauã',estado:'jogador'}}}}});0}")
        p.click('[data-iaba=jogador]'); confere(f'{nome}: o convite aparece no início do mapa', 'Convite de Ana' in p.inner_text('#i-salas') and 'Velha' not in p.inner_text('#i-salas')); p.click('[data-iaba=mestre]')
        p.click('[data-i=nova]'); p.fill('#snome', 'Cripta'); p.click('#sok'); p.wait_for_function('U.ext', timeout=30000); p.wait_for_timeout(500)
        js(f"window.CVS=[];RD.sinal={{manda:async(c,x)=>CVS.push([c,x])}};RD.papel='mestre';RD.cod='{C}';RD.gente=[{{con:RD.eu,nome:'Yuri',cor:'#e9c27a',papel:'GM'}}];desenhaUi();0")
        p.click('[data-a=gente]'); p.wait_for_timeout(600); foto(p, 'pessoas_' + nome); r = js("[...document.querySelectorAll('.chama .bt')].every(b=>b.scrollWidth<=b.clientWidth+1)"); confere(f'{nome}: os dois botões cabem', r)
        js("window.CP='';Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{CP=t;return Promise.resolve()}}});Object.defineProperty(navigator,'share',{value:undefined,configurable:true});0"); p.click('[data-ge=link]'); p.wait_for_timeout(200); r = js('CP'); confere(f'{nome}: o link é o da página de convite', r.endswith('/Almas-Impuras-APP/sala/#' + C) and js(f"limpaCod(CP)==='{C}'"), r)
        p.click('[data-ge=amigos]'); p.wait_for_selector('.cvs'); r = p.inner_text('.cvs'); confere(f'{nome}: amigos e jogadores da mesa na lista', 'Ana' in r and 'Cauã' in r and 'Bia' not in r, r); p.wait_for_timeout(500); foto(p, 'amigos_' + nome)
        p.click('[data-cv=FANA123]'); p.wait_for_selector('.cvs .foi'); r = js('CVS'); confere(f'{nome}: o convite sai certo', len(r) == 1 and r[0][0] == 'FANA123' and {k: r[0][1][k] for k in ('t', 'de', 'nome', 'sala', 'mn')} == {'t': 'sala', 'de': 'FEU1234', 'nome': 'Yuri', 'sala': C, 'mn': 'Cripta'}, r); p.context.close()
    # quem recebe: Firebase de mentira que entrega o convite na caixa
    p = nova(viewport={'width': 390, 'height': 800}, has_touch=True); p.context.unroute('**/*gstatic.com/**')
    FB = """(()=>{const u={uid:'U1',email:'a@b.c',toJSON:()=>({uid:'U1',email:'a@b.c',stsTokenManager:{refreshToken:'r',accessToken:'a',expirationTime:9e15}})};const au={onAuthStateChanged(f){setTimeout(()=>f(u),30)},signOut:()=>Promise.resolve()},fs=()=>({collection:n=>({doc:i=>({get:()=>Promise.resolve({exists:n==='donos',data:()=>({uid:'U1'})}),set:()=>Promise.resolve(),onSnapshot:()=>()=>{},collection:()=>({onSnapshot:f=>{if(n==='caixas'&&i[0]==='F')window.CAIXA=f;return()=>{}},doc:()=>({onSnapshot:()=>()=>{},set:()=>Promise.resolve()}),add:()=>Promise.resolve()})})}),runTransaction:async f=>f({get:async()=>({exists:false,data:()=>({})}),set(){},update(){}})});window.firebase={apps:[],initializeApp(){this.apps.push(1)},auth:()=>au,firestore:fs}})()"""
    p.context.route('**/*gstatic.com/**', lambda r: r.fulfill(content_type='text/javascript', body=FB if 'app-compat' in r.request.url else '')); p.add_init_script("localStorage['ai-fichas']=JSON.stringify({v:3,fichas:{},apagadas:{},custom:[],social:{cod:'FEU1234',nome:'Yuri',amigos:{FANA123:{nome:'Ana',estado:'amigo',at:1}},conv:{},fichas:{}}})")
    p.goto(URL); p.add_script_tag(content="(()=>{const t=setInterval(()=>{const b=document.querySelector('[data-abx=continuar]');if(b){clearInterval(t);b.click()}},60)})()"); js = p.evaluate
    try: p.wait_for_function('!!window.CAIXA', timeout=25000)
    except Exception: confere('a caixa liga', False)
    else:
        p.wait_for_selector('#abertura', state='hidden', timeout=20000); manda = lambda x: js("x=>CAIXA({docChanges:()=>[{type:'added',doc:{data:()=>x,ref:{delete:()=>Promise.resolve()}}}],forEach(){} })", x)
        import time; ag = int(time.time() * 1000); manda({'t': 'sala', 'de': 'FANA123', 'nome': 'Ana', 'id': 'x', 'sala': C, 'mn': 'Torre <b>', 'quando': ag}); manda({'t': 'sala', 'de': 'FXXX999', 'nome': 'Estranho', 'id': 'y', 'sala': 'VZZZZ2345', 'mn': 'Golpe', 'quando': ag}); js("()=>{fecharModal();aba(5)}"); p.wait_for_timeout(700)
        r = p.inner_text('#am'); confere('o convite aparece na aba Amigos, só de amigos', 'Torre <b>' in r and 'Ana chamou você' in r and 'Golpe' not in r, r[:300]); foto(p, 'recebido')
        p.click('[data-cvok]'); p.wait_for_timeout(1500); confere('Entrar abre o mapa na sala certa', js('Mapa.aberto()') and any(C in f.url or 'vtt' in f.url for f in p.frames) and js(f"document.querySelector('#vtt iframe').src.includes('entra={C}')")); confere('e o convite sai da lista', js(f"!!B.social.salas['{C}'].off"))
    b.close()
print('OK · convite para a sala' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
