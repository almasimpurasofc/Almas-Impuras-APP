"""Olhem aqui: o mestre toca num ponto e a tela de todos desliza até ele, com o sinal. Três navegadores ligados por WebRTC de verdade (só o convite é de mentira).
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. FOTOS=pasta guarda as telas."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS'); CX = {}; DONOS = {'FBIA': {'uid': 'u-Bia'}, 'FANA': {'uid': 'u-Ana'}}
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
    def abre(nome, extra='', **k):
        c = b.new_context(**k); c.add_init_script(SINAL % (nome, nome) + extra); p = c.new_page(); p.set_default_timeout(20000)
        p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300], (e.stack or '')[:500]))); p.on('console', lambda m: m.type == 'error' and print('CONSOLE', nome, m.text[:300])); return p
    def ate(p, x, ms=20000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/olhem_{n}.png'); PC = {'viewport': {'width': 900, 'height': 620}}
    mesa = lambda cod, n: "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'%s',eu:'%s'})" % (cod, n)
    M = abre('Mestra', **PC); A = abre('Ana', mesa('FANA', 'Ana'), **PC); B = abre('Bia', mesa('FBIA', 'Bia'), viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000); M.evaluate('U.doca=false;docaUi()')
    M.click('[data-a=f-ponteiro]'); confere('sem sala online, só o ponteiro', M.locator('[data-a=m-olhem]').count() == 0)
    M.evaluate("E.sala.mesa='T1';SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FANA','FBIA']}],j:[]};abreRede()"); ate(M, "RD.papel==='mestre'"); cod = M.evaluate('RD.cod')
    for p in (A, B): p.goto(URL + 'index.html#entra=' + cod)
    confere('todos na sala', all(ate(p, 'RD.gente.length===3', 30000) for p in (M, A, B))); esp = M.wait_for_timeout; M.evaluate('mudou()')
    A.evaluate("ferramenta('ponteiro')"); esp(200); confere('jogador não tem o botão', A.locator('[data-a=m-olhem]').count() == 0); A.evaluate("ferramenta('mover')")
    # toque no mapa, com as câmeras longe umas das outras
    M.evaluate('cam().x=4000;cam().y=-2500;cam().z=.8;suja()'); A.evaluate('cam().x=-900;cam().y=300;cam().z=2;suja()'); B.evaluate('cam().x=0;cam().y=0;cam().z=.3;suja()')
    for p in (A, B): p.evaluate("window.PASSO=[];(()=>{const c=cam(),f=()=>{PASSO.push(Math.round(c.x));requestAnimationFrame(f)};f()})()")
    M.click('[data-a=m-olhem]'); foto(M, 'botao'); alvo = M.evaluate('daTela(560,330)'); antes = M.evaluate('[cam().x,cam().y,cam().z]'); M.mouse.click(560, 330)
    perto = f"Math.hypot(cam().x-({alvo[0]}),cam().y-({alvo[1]}))<1"; esp(700); foto(B, 'caminho')
    confere('a tela de todos chega ao ponto', all(ate(p, perto) for p in (A, B)), [p.evaluate('[cam().x,cam().y]') for p in (A, B)]); foto(A, 'jogador'); foto(B, 'celular')
    confere('a câmera desliza, sem salto', all(p.evaluate('new Set(PASSO).size') > 4 for p in (A, B)), [p.evaluate('new Set(PASSO).size') for p in (A, B)])
    confere('com o sinal no lugar', all(p.evaluate('!!OLHEM.s') for p in (M, A, B))); confere('o mestre não sai de onde está', M.evaluate('[cam().x,cam().y,cam().z]') == antes)
    z = [p.evaluate('cam().z') for p in (A, B)]; confere('aproximação pela tela do mestre', abs(z[0] - .8 * 1.15) < .01 and z[1] < z[0], z)
    esp(3600); confere('o sinal some', all(p.evaluate('!OLHEM.s') for p in (M, A, B))); confere('nada foi posto na cena', M.evaluate('itens().size') == A.evaluate('itens().size') == 0)
    # quem está mexendo no mapa não é puxado
    M.evaluate('olhemAqui([-6000,3000])'); esp(250); A.mouse.move(450, 300); A.mouse.down(); esp(500); A.mouse.up(); x = A.evaluate('cam().x'); esp(500); confere('um toque para a viagem', x > -5900 and A.evaluate('cam().x') == x, x)
    # Trazer todos para cá, pelo menu das pessoas
    ate(A, '!OLHEM.s'); M.evaluate("cam().x=700;cam().y=800;cam().z=1;suja()"); M.click('[data-a=gente]'); M.click('[data-ge=vem]'); confere('Trazer todos para cá', all(ate(p, 'Math.hypot(cam().x-700,cam().y-800)<1') for p in (A, B)) and A.evaluate('!OLHEM.s'))
    # de fora só entra o que é válido
    x = A.evaluate("(()=>{const x=cam().x;for(const m of [{},{x:'a',y:1,z:1,w:1,h:1},{x:1,y:1,z:0,w:9,h:9},{x:1e9,y:NaN,z:1,w:9,h:9}])chegaVem({c:E.cena.id,...m});return cam().x===x})()"); confere('recado torto é recusado', x)
    b.close()
srv.shutdown(); print('FALHAS:', falhas) if falhas else print('tudo certo'); sys.exit(1 if falhas else 0)
