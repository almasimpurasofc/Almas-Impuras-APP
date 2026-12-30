"""A figura do token nunca some nem vira a miniatura: mudar a vida pela extensão, dos dois lados, e o conserto do que a 0.50.0 estragou.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. FOTOS=pasta guarda as telas."""
import base64, functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS'); CX = {}; DONOS = {'FANA': {'uid': 'u-Ana'}}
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
NUVEM = {'ficha': json.dumps({'v': 3, 'fichas': {}}), 'n': 1}; META = 'br.almasimpuras/ficha'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    def firestore(r):
        if r.request.method == 'PATCH' and 'fieldPaths=ficha' in r.request.url: NUVEM['ficha'] = json.loads(r.request.post_data)['fields']['ficha']['stringValue']; NUVEM['n'] += 1
        r.fulfill(json={'fields': {'ficha': {'stringValue': NUVEM['ficha']}}, 'updateTime': str(NUVEM['n'])}, headers={'access-control-allow-origin': '*'})
    def abre(nome, extra='', **k):
        c = b.new_context(**k); c.route('https://firestore.googleapis.com/**', firestore); c.add_init_script(SINAL % (nome, nome) + extra); p = c.new_page(); p.set_default_timeout(20000)
        p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300]))); return p
    def ate(p, x, ms=8000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/figura_{n}.png')
    M = abre('Mestra', viewport={'width': 900, 'height': 620}); A = abre('Ana', "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'FANA',eu:'Ana'})", viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("""(async()=>{U.doca=false;docaUi();const m=async(n,cor)=>{const t=novaTela(200,200,x=>{x.fillStyle=cor;x.fillRect(0,0,200,200)}),blob=await new Promise(r=>t.toBlob(r));registraImagem({id:n,nome:n,camada:'personagem',blob,w:200,h:200,casas:1,mini:mini(t)},true)};await m('corvo','#b33');
      poe(['T1','T2','T3','T4'].map((id,k)=>({...coloca('corvo',50+k*200,50),id})));E.sala.mesa='X';SL.mesas={m:[{id:'X',nome:'Trono',jog:['FANA']}],j:[]};abreRede()})()"""); ate(M, "RD.papel==='mestre'"); A.goto(URL + 'index.html#entra=' + M.evaluate('RD.cod'))
    confere('a jogadora entra', ate(A, "RD.papel==='jogador'&&itens().has('T4')&&U.ext&&Hs.menus.length", 30000)); eu = A.evaluate('Hs.eu'); esp = M.wait_for_timeout
    F = {'v': 1, 'pv': 10, 'pvm': 10, 'pvt': 0, 'pm': 10, 'pmm': 10, 'ca': 10, 'rec': [], 'cont': [], 'cond': [], 'mana': [], 'jog': [eu], 'vis': '', 'hist': []}
    im = lambda p, t: p.evaluate("t=>{const i=itens().get(t);return i&&[i.im.slice(0,30),i.pxi||0,Math.round(i.w),Math.round(i.h)]}", t); pv = lambda p, t: p.evaluate("([t,m])=>itens().get(t)?.meta?.[m]?.pv", [t, META])
    FAZ = "async([im,cor,h,mais])=>{const t=novaTela(300,h||300,(x,w,k)=>{x.fillStyle=cor;x.fillRect(0,0,w,k)}),blob=await new Promise(r=>t.toBlob(r));registraImagem({...(E.imagens.get(im)||{}),id:im,nome:im,camada:'personagem',blob,w:300,h:h||300,casas:1,mini:mini(t),...mais},true)}"
    faz = lambda p, i, cor, h=0, **mais: p.evaluate(FAZ, [i, cor, h, mais]); poe = lambda p, i, t, x=450, **o: p.evaluate("([im,id,x,m,F,o])=>poe([{...coloca(im,x,250),id,meta:{[m]:F},...o}])", [i, t, x, META, F, o])
    dano = lambda p, t, n: p.evaluate("([m,id,n])=>{const r=Hs.copia(Hs.itens.filter(i=>i.id===id));r[0].metadata[m].pv=n;Hs.atualiza('itens',r)}", [META, t, n]); chegou = lambda p, t, i: ate(p, f"itens().has('{t}')&&!!E.imagens.get('{i}')?.blob", 12000)
    faz(M, 'nova', '#2a8', 420); poe(M, 'nova', 'N1'); confere('token posto pelo mestre chega com a figura', chegou(A, 'N1', 'nova')); esp(400); v = im(M, 'N1'); dano(A, 'N1', 4); confere('a vida que a jogadora muda chega ao mestre', ate(M, "itens().get('N1').meta['%s'].pv===4" % META)); esp(300); confere('e a figura e o tamanho ficam, para os dois', im(M, 'N1') == im(A, 'N1') == v and v[0] == 'nova', [v, im(M, 'N1'), im(A, 'N1')])
    faz(A, 'dela', '#28a'); poe(A, 'dela', 'N2', 550); confere('token posto pela jogadora chega ao mestre', chegou(M, 'N2', 'dela')); esp(400); dano(M, 'N2', 5); ate(A, "itens().get('N2').meta['%s'].pv===5" % META); confere('o mestre muda a vida e a figura fica', im(M, 'N2')[0] == im(A, 'N2')[0] == 'dela', [im(M, 'N2'), im(A, 'N2')])
    faz(M, 'app:zz', '#a28'); poe(M, 'app:zz', 'N3', 650); chegou(A, 'N3', 'app:zz'); esp(400); faz(M, 'app:zz', '#fa0'); esp(200); confere('a extensão relê a figura nova', M.evaluate("Hs.itens.find(i=>i.id==='N3').image.url===E.imagens.get('app:zz').mini")); dano(M, 'N3', 6); esp(500); confere('ficha editada e vida mudada: segue a figura inteira, não a miniatura', im(M, 'N3')[0] == im(A, 'N3')[0] == 'app:zz', [im(M, 'N3'), im(A, 'N3')])
    r = M.evaluate("""(()=>{const k=Hs.copia(Hs.itens.find(i=>i.id==='N1'));k.id='N4';k.position.x+=400;Hs.adiciona('itens',[k]);const i=itens().get('N4');return [i.im,i.pxi||0]})()"""); confere('cópia feita pela extensão usa a figura inteira', r == ['nova', 0], r)
    A.evaluate("([m])=>{const f={...itens().get('N1').meta[m],pv:2};fala(mestreQ(),{k:'op',l:[['m','N1',{d:{im:'url:',w:50,h:50},x:[],m:{d:{[m]:f},x:[]}}]]})}", [META]); confere('aparelho antigo: a vida vale, a figura vazia não', ate(M, "itens().get('N1').meta['%s'].pv===2" % META) and im(M, 'N1') == v, im(M, 'N1'))
    # o que a versão anterior estragou, guardado assim na sala: abre consertado, e os jogadores recebem
    faz(M, 'Goblin', '#383', 450); A.evaluate("E.sel.clear()"); MINI = M.evaluate("E.imagens.get('Goblin').mini")
    M.evaluate("""([m,F,mi])=>{const b={t:'img',camada:'personagem',w:100,h:100,y:50,r:0,s:1,vis:true};poe([{...b,id:'Q1',x:50,z:91,nome:'Outro nome',im:'url:',meta:{[m]:{...F,app:{fid:'zz'}}}},{...b,id:'Q2',x:250,z:92,nome:'Goblin 2',im:'url:',meta:{[m]:F}},{...b,id:'Q3',x:450,z:93,nome:'Bicho',im:'url:'+mi,pxi:[300,450],w:100,h:150,meta:{[m]:F}},{...b,id:'Q4',x:650,z:94,nome:'Ninguém',im:'url:',meta:{[m]:F}},{...b,id:'Q5',x:850,z:95,nome:'?',im:'url:',ims:['nova','dela'],meta:{[m]:F}}]);enquadra([-50,-50,950,350])}""", [META, F, MINI]); esp(700)
    cor = lambda p, x, y=50: p.evaluate("([x,y])=>{pinta(performance.now());const [a,b]=naTela(x,y),r=V.dpr||tela.width/V.w,o=new Uint8Array(4);gl.readPixels(Math.round(a*r),Math.round(tela.height-b*r),1,1,gl.RGBA,gl.UNSIGNED_BYTE,o);return [...o]}", [x, y])
    foto(M, 'vulto'); vz = cor(M, 150); confere('sem figura, aparece um vulto no lugar', cor(M, 650) != vz, [cor(M, 650), vz])
    M.evaluate("abreCena(E.cena)"); esp(900); r = {t: im(M, t) for t in ('Q1', 'Q2', 'Q3', 'Q4', 'Q5')}; confere('ao abrir a cena, cada um acha a figura certa', [r[t][0] for t in r] == ['app:zz', 'Goblin', 'Goblin', 'url:', 'nova'] and r['Q2'][2:] == [100, 150] and r['Q3'][1] == 0, r)
    confere('e a jogadora recebe', ate(A, "['Q1','Q2','Q3','Q5'].every(t=>itens().has(t)&&!!E.imagens.get(itens().get(t).im)?.blob)", 12000), {t: im(A, t) for t in r}); foto(M, 'consertado'); foto(A, 'consertado_jogadora')
    # arquivo que não abre mais: fica a miniatura
    M.evaluate("(()=>{const e=E.imagens.get('Goblin');E.imagens.set('Goblin',{...e,blob:new Blob(['x'],{type:'image/webp'})});TX.delete('Goblin');suja()})()"); confere('arquivo que não abre: fica a miniatura', ate(M, "(suja(),!!TX.get('Goblin')?.t)"), M.evaluate("JSON.stringify(TX.get('Goblin'))")); b.close()
print('OK · a figura do token' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
