"""Sala online: os dados de um caem na tela dos outros, com os mesmos valores, o saco de quem rolou e o nome. Três navegadores ligados por WebRTC de verdade (só o convite é de mentira).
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
# anota cada mudança: quantos dados, de quem, e se o cartão já saiu (para saber a ordem)
VIGIA = "window.DIA=[];setInterval(()=>{const m=window.Dados3D&&Dados3D.mesa,n=m?m.naMesa():0,s=JSON.stringify([n,!!(m&&m.ocupado),ROL.length,document.querySelector('#dadosnomes')?.textContent||'']);if(DIA.at(-1)!==s)DIA.push(s)},30)"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    def abre(nome, extra='', **k):
        c = b.new_context(**k); c.add_init_script(SINAL % (nome, nome) + extra); p = c.new_page(); p.set_default_timeout(20000)
        p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300], (e.stack or '')[:500]))); p.on('console', lambda m: m.type == 'error' and print('CONSOLE', nome, m.text[:300])); return p
    def ate(p, x, ms=20000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/lance_{n}.png'); PC = {'viewport': {'width': 900, 'height': 620}}
    mesa = lambda cod, n: "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'%s',eu:'%s'})" % (cod, n)
    M = abre('Mestra', **PC); A = abre('Ana', mesa('FANA', 'Ana') + ";localStorage['ficha:dado']='el:Fogo';localStorage['ficha:saco']='{\"por\":{\"d6\":\"gelo\"},\"num\":\"prata\"}'", **PC); B = abre('Bia', mesa('FBIA', 'Bia') + ";localStorage['ficha:dado']='el:Água'", viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("U.doca=false;docaUi();E.sala.mesa='T1';SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FANA','FBIA']}],j:[]};abreRede()"); ate(M, "RD.papel==='mestre'"); cod = M.evaluate('RD.cod')
    for p in (A, B): p.goto(URL + 'index.html#entra=' + cod)
    confere('todos na sala', all(ate(p, 'RD.gente.length===3', 30000) for p in (M, A, B))); [p.evaluate(VIGIA) for p in (M, A, B)]; esp = M.wait_for_timeout
    forca = lambda p, l: p.evaluate("l=>{let k=0;const s=Dados3D.mesa.sorteia;Dados3D.mesa.sorteia=n=>l[k++]??s(n)}", l); livre = lambda: all(ate(p, "!LANCES.size||[...LANCES.values()].every(i=>i.est==='fim')") and ate(p, "!DZ.ocupado&&!(window.Dados3D&&Dados3D.mesa.naMesa())") for p in (M, A, B))
    confere('sem rolagem, ninguém carrega os dados 3D', not any(p.evaluate('!!window.Dados3D') for p in (M, A, B)))
    # Ana rola: os outros veem os mesmos dados
    A.evaluate("motorDados()"); forca(A, [20, 4]); A.evaluate("void rolaTermos([{n:1,l:20,s:1},{n:1,l:6,s:1}],2)")
    r = all(ate(p, "document.querySelector('#dadosnomes').textContent==='Ana'") for p in (M, B)); foto(M, 'mestre'); foto(B, 'celular'); d = [p.evaluate('Dados3D.mesa.olha()') for p in (M, B)]
    confere('os dados caem na tela dos outros, com o nome', r and all([x['val'] for x in q] == [20, 4] and all(x['nome'] == 'Ana' for x in q) for q in d), d)
    r = [p.evaluate("[...document.querySelectorAll('#dadosnomes b')].map(b=>{const r=b.getBoundingClientRect(),t=document.querySelector('#topo-e').getBoundingClientRect();return r.top>t.bottom||r.left>t.right||r.bottom<t.top})") for p in (M, B)]; confere('o nome não fica atrás da barra do alto', all(q and all(q) for q in r), r)
    confere('os dados não param embaixo do zoom', M.evaluate("(()=>{const z=document.querySelector('#canto').getBoundingClientRect(),a=areaDados();return z.right>=100||z.top>=innerHeight*.5||a.x>z.right})()"))
    confere('com o saco de quem rolou', all(q and q[0]['saco']['d'] == 'el:Fogo' and q[0]['saco']['por'] == {'d6': 'gelo'} and q[0]['saco']['num'] == 'prata' for q in d), d); confere('a face de cima é a mesma', all(p.evaluate("Dados3D.conferir().every(d=>String(d.topo)===String(d.esperado))") for p in (M, B)))
    confere('o saco de quem vê não muda', B.evaluate("localStorage['ficha:dado']==='el:Água'&&!localStorage['ficha:saco']&&Dados3D.mesa.meuSaco().d==='el:Água'"))
    confere('o resultado sai para todos', all(ate(p, 'ROL[0]?.total===31') for p in (M, A, B))); dia = [json.loads(x) for x in M.evaluate('DIA')]; confere('e só depois que os dados param', all(not (x[1] and x[2]) for x in dia) and any(x[0] == 2 and x[1] for x in dia), dia)
    confere('quem rolou não vê o próprio nome', A.evaluate("!DIA.some(s=>JSON.parse(s)[3])")); confere('rever mostra outra vez o lance da Ana', M.evaluate("(()=>{document.querySelector('#dadoscartas [data-dc=rever]').click();return DZ.ocupado})()") and ate(M, "!DZ.ocupado") and M.evaluate("ROL.length===1&&Dados3D.mesa.olha()[0].nome==='Ana'")); confere('depois somem', livre() and M.evaluate("document.querySelector('#dadosnomes').textContent===''"))
    # duas pessoas quase juntas, e o mestre no meio
    B.evaluate("motorDados()"); A.evaluate("void rolaTermos([{n:2,l:8,s:1}],0)"); B.evaluate("void rolaTermos([{n:1,l:100,s:1}],0)"); ok = ate(M, 'LANCES.size>=2'); M.evaluate("void rolaTermos([{n:1,l:12,s:1}],0)")
    ate(M, "Dados3D.mesa.naMesa()&&!Dados3D.mesa.ocupado"); v = M.evaluate('Dados3D.mesa.olha()'); foto(M, 'juntos'); confere('os lances dos outros caem junto com o meu', ok and {x['nome'] or 'eu' for x in v} == {'Ana', 'Bia', 'eu'} and len(v) == 5, v)
    confere('os três resultados chegam a todos', all(ate(p, 'ROL.length===4') for p in (M, A, B)) and len({json.dumps(sorted(p.evaluate('ROL.map(r=>r.total)'))) for p in (M, A, B)}) == 1, [p.evaluate('ROL.map(r=>[r.n,r.total])') for p in (M, A, B)]); confere('cada um na sua tela, com a face certa', all(p.evaluate("Dados3D.conferir().every(d=>String(d.topo)===String(d.esperado))") for p in (M, A, B))); livre()
    # muita gente ao mesmo tempo: não trava, e nenhum resultado se perde
    M.evaluate("window.N0=ROL.length;(async()=>{for(let i=0;i<9;i++){const r={id:'x'+i,T:[{n:3,l:6,s:1}],mod:0,G:[{s:1,v:[[6,1,1,0,0],[6,2,2,0,0],[6,3,3,0,0]]}],total:6,t:'3d6'},de=RD.gente[1].con;chegaLance({k:'lance',id:r.id,G:r.G,p:null,de});chegaRol({k:'rol',r,de})}})()"); confere('nove lances de uma vez: todos os resultados saem', ate(M, 'ROL.length===N0+9', 30000), M.evaluate('ROL.length-N0')); livre()
    # só para o mestre; e desligar
    n = B.evaluate('ROL.length'); A.evaluate("OLHAR.rol=false;void rolaTermos([{n:1,l:4,s:1}],0)"); r = ate(M, "Dados3D.mesa.olha().some(d=>d.t==='d4'&&d.nome==='Ana')") and ate(M, 'ROL[0].so===true'); confere('rolagem só para o mestre: ele vê, os outros não', r and B.evaluate('ROL.length') == n and B.evaluate('!Dados3D.mesa.naMesa()&&![...LANCES.values()].some(i=>i.est!=="fim")')); A.evaluate('OLHAR.rol=true'); livre()
    M.click('[data-a=gente]'); esp(250); foto(M, 'pessoas'); M.uncheck('[data-gl]'); M.evaluate('fechaPopups();DIA.length=0'); A.evaluate("void rolaTermos([{n:1,l:20,s:1}],0)"); n = M.evaluate('ROL.length'); confere('desligado: só o resultado', ate(M, f'ROL.length==={n}+1') and M.evaluate("!DIA.some(s=>JSON.parse(s)[0])")); M.evaluate("OLHAR.dad=true;OLHAR.rol=false"); livre()
    A.evaluate('DIA.length=0'); M.evaluate("void rolaTermos([{n:1,l:20,s:1}],0)"); ate(M, "!DZ.ocupado"); esp(1500); confere('mestre rolando escondido: nada chega', A.evaluate("!DIA.some(s=>JSON.parse(s)[0])"), A.evaluate('DIA')); M.evaluate('OLHAR.rol=true')
    # de fora só entra o que é válido
    M.evaluate("(()=>{const de=RD.gente[1].con;for(const G of [null,[{s:1,v:[[20,99,99]]}],[{s:1,v:[[20,0,0]]}],[{s:1,v:[['x',1,1]]}],[{s:9,v:[]}],[null]])chegaLance({k:'lance',id:'ruim',G,de})})()"); confere('lance torto é recusado', M.evaluate("![...LANCES.keys()].some(k=>k.endsWith('ruim'))"))
    r = M.evaluate("Dados3D.mesa.sacoBom({d:'constructor',por:{d6:'__proto__',d20:'osso',zz:'osso'},num:'toString',bom:'<img>',ruim:'nada'})"); confere('saco torto vira o comum', r == {'d': 'Padrão', 'por': {'d20': 'osso'}, 'num': '', 'bom': '', 'ruim': 'nada'}, r)
    # sair no meio
    livre(); A.evaluate("void rolaTermos([{n:4,l:6,s:1}],0)"); ate(B, 'LANCES.size>0'); B.click('[data-a=casa]'); esp(1500); confere('sair no meio do lance não deixa nada', B.evaluate("!E.sala&&!LANCES.size&&Dados3D.mesa.naMesa()===0&&document.querySelector('#dadosnomes').textContent===''&&document.querySelector('#dadoscartas').hidden")); b.close()
print('OK · dados na sala online' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
