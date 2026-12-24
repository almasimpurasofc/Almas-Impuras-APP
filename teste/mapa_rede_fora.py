"""Sala online sem o mestre: ele volta à tela inicial, ou fecha o aplicativo, e os jogadores continuam entrando e jogando; o que mudam fica e chega a ele quando volta.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. FOTOS=pasta guarda as telas."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS'); PARTE = os.environ.get('PARTE')   # 2 = só a queda da internet e o fim da sala
CX = {}; DONOS = {'FBIA': {'uid': 'u-Bia'}, 'FANA': {'uid': 'u-Ana'}}
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x, flush=True); ok or falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers['content-length']))); r = None
        if d['f'] == 'manda': CX.setdefault(d['c'], []).append(d['x'])
        if d['f'] == 'ouve': r = CX.pop(d['c'], [])
        if d['f'] == 'dono': r = DONOS.get(d['c'])
        if d['f'] == 'registra': r = DONOS.setdefault(d['c'], {'uid': d['u']})['uid'] == d['u']
        b = json.dumps(r).encode(); self.send_response(200); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
SINAL = """window.SINAL=(u=>{const f=(f,c,x)=>fetch('/sinal',{method:'POST',body:JSON.stringify({f,c,x,u})}).then(r=>r.json());return {uid:()=>u,dono:c=>f('dono',c),registra:c=>f('registra',c),manda:(c,x)=>f('manda',c,{...x,quando:Date.now()}),
 ouve(c,tem){let v=true;(async()=>{while(v){for(const d of await f('ouve',c).catch(()=>[]))if(v)tem(d);await new Promise(r=>setTimeout(r,120))}})();return ()=>{v=false}}}})('u-%s');if(!localStorage['mapa:nome'])localStorage['mapa:nome']='"%s"';"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    def ouve(p, nome):
        p.set_default_timeout(20000); p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300], (e.stack or '')[:400]))); p.on('console', lambda m: m.type == 'warning' and ('carta' in m.text or 'entrar' in m.text) and print('AVISO', nome, m.text[:300])); return p
    def abre(nome, extra='', **k): c = b.new_context(**k); c.add_init_script(SINAL % (nome, nome) + extra); return ouve(c.new_page(), nome)
    def ate(p, x, ms=12000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/fora_{n}.png'); PC = {'viewport': {'width': 900, 'height': 620}}; mesa = lambda cod, n: "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'%s',eu:'%s'})" % (cod, n)
    M = abre('Mestra', **PC); A = abre('Ana', mesa('FANA', 'Ana'), viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); B = abre('Bia', mesa('FBIA', 'Bia'), **PC)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("""(async()=>{U.doca=false;docaUi();const m=async(n,c,cor,l=200)=>{const t=novaTela(l,l,x=>{x.fillStyle=cor;x.fillRect(0,0,l,l)}),blob=await new Promise(r=>t.toBlob(r));registraImagem({id:n,nome:n,camada:c,blob,w:l,h:l,casas:c==='mapa'?12:1,mini:mini(t)},true)};await m('chao','mapa','#b49a80',900);await m('heroi','personagem','#b33');await m('lobo','personagem','#668');
      poe([coloca('chao',0,0),{...coloca('heroi',50,50),id:'H'},{...coloca('lobo',250,50),id:'L'},{...coloca('lobo',-250,50),id:'S',vis:false}]);E.sala.mesa='T1';SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FANA','FBIA']}],j:[]};await abreRede()})()"""); ate(M, "RD.papel==='mestre'"); cod = M.evaluate('RD.cod')
    for p in (A, B): p.goto(URL + 'index.html#entra=' + cod)
    confere('os jogadores entram', all(ate(p, "itens().has('L')&&E.imagens.get('chao')?.blob&&!RD.partes.size&&RD.gente.length===3", 30000) for p in (A, B))); esp = b.new_page().wait_for_timeout; mexe = lambda p, i, x: p.evaluate("([i,x])=>muda([i],()=>({x}))", [i, x]); onde = lambda i, x: f"itens().get('{i}')?.x==={x}"
    if PARTE != '2':
        # 1. o mestre volta à tela inicial
        M.click('[data-a=casa]'); esp(1200); foto(M, 'casa'); confere('mestre na tela inicial, com a sala aberta no cartão', M.evaluate("!$('#inicio').hidden&&E.casa&&RD.papel==='mestre'&&/Aberta · 2 jogadores/.test($('#i-salas').textContent)"), M.inner_text('#i-salas'))
        mexe(A, 'H', 150); confere('os jogadores continuam jogando', all(ate(p, onde('H', 150)) for p in (M, B)) and A.evaluate("!$('#entra')&&!$('#fora')")); confere('e a mesa do aplicativo continua com o botão de entrar', M.evaluate("JSON.parse(localStorage['mapa:abertas']).T1") == cod)
        B.click('[data-a=casa]'); confere('quem sai', ate(M, "/1 jogador/.test($('#i-salas').textContent)")); B.click('[data-iaba=jogador]'); B.click('[data-visita]'); confere('entra de novo com o mestre na tela inicial', ate(B, "RD.papel==='jogador'&&mestreQ()?.viva&&" + onde('H', 150), 25000))
        M.click('[data-sala]'); confere('o mestre volta à mesma mesa', M.evaluate("!E.casa&&$('#inicio').hidden&&itens().get('H').x===150&&RD.q.size===2&&!!U.ext")); esp(500)
        # 2. o aplicativo do mestre fecha de vez
        esp(3200); cm = M.context; M.close(); r = all(ate(p, "!!$('#fora')", 25000) for p in (A, B)); foto(A, 'sem_mestre_cel'); foto(B, 'sem_mestre_pc'); confere('os jogadores ficam no mapa, com um aviso pequeno', r and A.evaluate("!$('#entra')&&$('#fora').getBoundingClientRect().height<90&&!!E.sala")); A.click('#fora button'); confere('que se fecha', A.evaluate("!$('#fora')"))
        mexe(A, 'H', 350); confere('o que um muda chega ao outro, sem o mestre', ate(B, onde('H', 350))); B.evaluate("Hs.poeCena({'x/ini':{r:3}},[])"); confere('os dados da cena também', ate(A, "Hs.cena['x/ini']?.r===3"))
        A.evaluate("muda(['H'],i=>({meta:{...i.meta,'x/f':{pv:9}}}))"); ate(A, '!RD.solto.size'); A.goto(URL + 'index.html?2#entra=' + cod); confere('dá para entrar com o aplicativo do mestre fechado', ate(A, "RD.papel==='jogador'&&" + onde('H', 350) + "&&itens().get('H').meta['x/f'].pv===9&&U.ext", 25000), A.evaluate("$('#entra')?.textContent")); confere('com o mapa e as imagens', A.evaluate("!!E.imagens.get('chao')?.blob&&itens().size===3")); esp(600); foto(A, 'entrou_sem_mestre')
        confere('o que o mestre escondeu continua fora', A.evaluate("!itens().has('S')&&!JSON.stringify([...itens().keys()]).includes('S')")); mexe(A, 'L', 450); mexe(A, 'L', 550); confere('e continua valendo para quem está lá', ate(B, onde('L', 550))); ate(A, '!RD.solto.size&&!RD.carta')
        A.evaluate("fala=()=>0;fetch('/sinal',{method:'POST',body:JSON.stringify({f:'manda',c:'%s',x:{t:'muda',de:'VINTRUSO1',id:'z',sala:'%s',c:E.cena.id,l:JSON.stringify([['m','H',{d:{x:-999},x:[]}]]),me:'[]',quando:Date.now()}})})" % (cod, cod)); A.close(); B.close()
        # 3. o mestre abre de novo, sem mais ninguém: está tudo lá
        M = ouve(cm.new_page(), 'Mestra'); M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.evaluate("SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FANA','FBIA']}],j:[]}"); M.click('[data-sala]'); confere('o mestre volta e o que eles fizeram está lá', ate(M, onde('H', 350) + '&&' + onde('L', 550), 25000), M.evaluate("[...itens().values()].map(i=>[i.id,i.x])")); confere('com a ficha e os dados da cena', M.evaluate("itens().get('H').meta?.['x/f']?.pv===9&&Hs.cena['x/ini']?.r===3")); confere('carta de quem não é da sala não vale', M.evaluate("itens().get('H').x===350")); foto(M, 'mestre_voltou')
        esp(1200); r = M.evaluate("pede('cenas','readonly',l=>l.getAll()).then(l=>l.flatMap(c=>c.itens).find(i=>i.id==='H').x)"); confere('e fica gravado', r == 350, r)
    else: A.close(); B.close(); ate(M, 'RD.q.size===0'); mexe(M, 'H', 350)
    # 4. internet dele cai no meio, e os dois mexem
    A = abre('Ana', mesa('FANA', 'Ana'), **PC); A.goto(URL + 'index.html#entra=' + cod); confere('aparelho novo entra', ate(A, "mestreQ()?.viva&&itens().has('H')", 30000)); A.evaluate("window.S0=RD.sinal;RD.sinal=null;window.SINAL.manda=()=>new Promise(()=>{});mestreQ().pc.close();mestreQ().fecha();muda(['H'],()=>({x:-50}));muda(['L'],()=>({x:-150}))"); M.evaluate("muda(['L'],()=>({x:-350}))"); esp(900)
    A.reload(); confere('o que ficou sem enviar vale quando a ligação volta', ate(M, onde('H', -50), 30000), M.evaluate("itens().get('H').x")); confere('menos onde o mestre mexeu primeiro', M.evaluate("itens().get('L').x===-350") and ate(A, onde('L', -350)))
    # 5. fechar a sala é o que tira todos
    M.click('[data-a=gente]'); M.click('[data-ge=fecha]'); confere('fechar a sala tira todos e apaga a cópia', ate(A, "!E.sala&&/Fim da sala/.test($('#janela').textContent)") and A.evaluate("pede('copias','readonly',l=>l.getAll()).then(l=>l.length)") == 0 and M.evaluate("!('T1' in JSON.parse(localStorage['mapa:abertas']))")); b.close()
print('OK · sala sem o mestre' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
