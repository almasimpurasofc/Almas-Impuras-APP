"""Sala online: a jogadora liga a ficha do aplicativo ao token dela, e o mestre vê. Por código, pela conta (Firestore de mentira) e num token que ela mesma ativou.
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
FICHA = {'id': 'f1', 'criada': 1, 'atualizado': 1000, 'f': {'nome': 'Ilna <Corvo> & "Cia"', 'pv': '21', 'pvm': '34', 'pm': '7', 'pmm': '12', 'ca': '16', 'raca': 'Humano', 'des': '14', 'mana': 'Fogo'}, 'pr': {}, 'known': [], 'l': {'tal': []}, 'cls': [{'n': 'Bárbaro', 'l': 3}], 'ss': {'cond': [], 'cont': []}}
COD = 'AIF0.' + base64.urlsafe_b64encode(json.dumps({'t': 'ficha-almas-impuras', 'v': 1, 'ficha': {k: v for k, v in FICHA.items() if k not in ('id', 'criada', 'atualizado')}}).encode()).decode().rstrip('=')
NUVEM = {'ficha': json.dumps({'v': 3, 'fichas': {'f1': FICHA}}), 'n': 1}; META = 'br.almasimpuras/ficha'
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
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/ficha_{n}.png')
    M = abre('Mestra', viewport={'width': 900, 'height': 620}); A = abre('Ana', "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'FANA',eu:'Ana'})", viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("""(async()=>{U.doca=false;docaUi();const m=async(n,cor)=>{const t=novaTela(200,200,x=>{x.fillStyle=cor;x.fillRect(0,0,200,200)}),blob=await new Promise(r=>t.toBlob(r));registraImagem({id:n,nome:n,camada:'personagem',blob,w:200,h:200,casas:1,mini:mini(t)},true)};await m('corvo','#b33');
      poe(['T1','T2','T3','T4'].map((id,k)=>({...coloca('corvo',50+k*200,50),id})));E.sala.mesa='X';SL.mesas={m:[{id:'X',nome:'Trono',jog:['FANA']}],j:[]};abreRede()})()"""); ate(M, "RD.papel==='mestre'"); A.goto(URL + 'index.html#entra=' + M.evaluate('RD.cod'))
    confere('a jogadora entra', ate(A, "RD.papel==='jogador'&&itens().has('T4')&&U.ext&&Hs.menus.length", 30000)); eu = A.evaluate('Hs.eu'); esp = M.wait_for_timeout
    M.evaluate("eu=>muda(['T1','T2'],i=>({meta:{'%s':{v:1,pv:10,pvm:10,pvt:0,pm:10,pmm:10,ca:10,rec:[],cont:[],cond:[],mana:[],jog:[eu],vis:'',hist:[]}}}))" % META, eu); ate(A, "itens().get('T2').meta?.['%s']" % META)
    f = lambda p, t: p.evaluate("([t,m])=>{const i=itens().get(t),f=i.meta?.[m];return [i.nome||i.etq,f&&f.pv,f&&f.pvm,f&&f.ca,f&&f.app&&f.app.fid||'',f&&f.app&&f.app.uid||'']}", [t, META])
    def janela(tok):
        A.evaluate("t=>Hs.ui.abreModal({id:'br.almasimpuras/app',url:'ext/app.html?tok='+t,width:440,height:640})", tok); return A.frame_locator('iframe[src*="app.html"]')
    fecha = lambda: A.evaluate("Hs.ui.fechaModal('br.almasimpuras/app')")
    # por código
    q = janela('T1'); q.locator('#cod').fill(COD); q.locator('[data-a=cola]').click(); q.locator('.aviso-app').wait_for(); foto(A, 'codigo'); esp(700)
    r = [f(p, 'T1') for p in (M, A)]; confere('por código: a ficha fica no token, para os dois', all(x[1:4] == [21, 34, 16] for x in r), r); confere('e o nome também', all(x[0] == 'Ilna <Corvo> & "Cia"' for x in r), r); fecha()
    # pela conta
    A.evaluate("localStorage['ai-obr:conta']=JSON.stringify({uid:'u-Ana',email:'ana@exemplo.com',it:'x',rt:'x',ate:9e15})"); q = janela('T2'); q.locator('[data-a=lista]').click(); q.locator('[data-esc="0"]').click(); q.locator('.aviso-app').wait_for(); foto(A, 'conta'); esp(700)
    r = [f(p, 'T2') for p in (M, A)]; confere('pela conta: vinculada, para os dois', all(x[1:] == [21, 34, 16, 'f1', 'u-Ana'] for x in r), r); fecha()
    M.evaluate("m=>muda(['T2'],i=>({meta:{...i.meta,[m]:{...i.meta[m],pv:15}}}))", META); ok = False
    for _ in range(40):
        if json.loads(NUVEM['ficha'])['fichas']['f1']['f']['pv'] == '15': ok = True; break
        esp(200)
    confere('o dano dado pelo mestre chega à ficha dela', ok, json.loads(NUVEM['ficha'])['fichas']['f1']['f']['pv'])
    B = json.loads(NUVEM['ficha']); B['fichas']['f1']['f']['pv'] = '30'; B['fichas']['f1']['atualizado'] += 5000; NUVEM['ficha'] = json.dumps(B); NUVEM['n'] += 1; confere('e o que ela muda na ficha chega ao mestre', ate(M, "itens().get('T2').meta['%s'].pv===30" % META, 15000), f(M, 'T2'))
    # token sem ficha, posto pelo mestre: a jogadora ativa e continua podendo mexer nele
    A.evaluate("(()=>{const i=kitDe(itens().get('T3')),m=Hs.menus.find(m=>/ativar$/.test(m.id));return m.onClick({items:[Hs.copia(i)]},m.id)})()"); esp(700); r = [p.evaluate("m=>itens().get('T3').meta?.[m]?.jog", META) for p in (M, A)]; confere('quem ativa a ficha pode editar', r == [[eu], [eu]], r)
    q = janela('T3'); esp(700); ok = q.locator('[data-a=cola]').count() == 1; confere('e pode ligar a ficha dela', ok, q.locator('body').inner_text()[:200]); foto(A, 'ativou'); fecha()
    # trocar a imagem do token que o mestre pôs, com a ficha dela (o dono não achava a opção como jogador)
    lado = lambda t: (A.evaluate("t=>{enquadra([-100,-100,800,300]);seleciona([t]);U.lado=true;menuSel()}", t), A.wait_for_timeout(400)); im = lambda p, t='T2': p.evaluate("t=>{const i=itens().get(t);return [i.im,(i.ims||[]).length,i.w,i.s]}", t)
    M.evaluate("(E.sala.por=false,todos({k:'regras',s:regrasDe(E.sala)}))"); ate(A, "E.sala.por===false"); lado('T4'); confere('token sem a ficha dela: sem trocar a imagem', A.locator('#ms-l .lims').count() == 0)
    lado('T2'); confere('no token dela aparece a linha Imagem', A.locator('#ms-l .lims .mais').is_visible()); foto(A, 'imagem'); v0 = im(A)
    x = base64.b64decode(A.evaluate("novaTela(300,300,x=>{x.fillStyle='#2a8';x.beginPath();x.arc(150,150,140,0,7);x.fill()}).toDataURL('image/png').split(',')[1]")); A.tap('#ms-l .lims .mais'); A.set_input_files('#eiarq', {'name': 'Forma de fera.png', 'mimeType': 'image/png', 'buffer': x})
    confere('a imagem enviada por ela entra no token', ate(A, "E.imagens.get(itens().get('T2').im)?.nome==='Forma de fera'")); nova = im(A)[0]; confere('e chega ao mestre, com o arquivo, mesmo sem poder pôr tokens', ate(M, "itens().get('T2').im==='%s'&&!!E.imagens.get('%s')?.blob" % (nova, nova), 12000), im(M)); confere('a ficha e o tamanho ficam', im(M)[2:] == v0[2:] and f(M, 'T2')[4] == 'f1', [im(M), f(M, 'T2')])
    M.evaluate("eu=>muda(['T4'],()=>({quem:eu}))", eu); ate(A, "itens().get('T4').quem"); lado('T4'); confere('no que ela mesma pôs também', A.locator('#ms-l .lims').count() == 1); M.evaluate("muda(['T4'],()=>({quem:undefined}))"); ate(A, "!itens().get('T4').quem")
    esp(600); lado('T2'); foto(A, 'imagem_duas'); A.tap('#ms-l .lims [data-img="%s"]' % v0[0]); confere('um toque volta à primeira, para os dois', all(ate(p, "itens().get('T2').im==='%s'" % v0[0]) for p in (A, M)), [im(A), im(M)]); confere('e as duas continuam guardadas', im(M)[1] == 2, im(M))
    A.evaluate("(E.sel.clear(),U.lado=false,mudou())"); M.evaluate("(E.sala.por=true,todos({k:'regras',s:regrasDe(E.sala)}))"); ate(A, "E.sala.por!==false")
    # o que continua sendo do mestre
    A.evaluate("fala(mestreQ(),{k:'op',l:[['m','T4',{d:{vis:false,trav:true,s:9,camada:'mapa'},x:[]}]]})"); esp(400); confere('o resto continua só do mestre', M.evaluate("(()=>{const i=itens().get('T4');return i.vis!==false&&!i.trav&&i.s===1&&i.camada==='personagem'})()"))
    A.evaluate("fala(mestreQ(),{k:'op',l:[['m','T4',{d:{nome:{a:1}},x:[]}],['m','T4',{d:{nome:'x'.repeat(5000)},x:[]}]]})"); esp(400); r = M.evaluate("itens().get('T4').nome"); confere('nome torto não entra', r in (None, '', 'corvo') , str(r)[:60]); b.close()
print('OK · ficha na sala online' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
