"""Sala online: mestre no computador, um jogador no computador e outro no celular, em contextos separados, ligados por WebRTC de verdade.
Só o convite é de mentira (window.SINAL no lugar da conta do Firebase). Entrada, cena e imagens, mudanças dos dois lados, permissões, escondidos, cursores com nome, dados, troca de cena, queda e saída."""
import functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS'); CX = {}; DONOS = {'FAMIGO': {'uid': 'u-Bia'}}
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
 ouve(c,tem){let v=true;(async()=>{while(v){for(const d of await f('ouve',c).catch(()=>[]))if(v)tem(d);await new Promise(r=>setTimeout(r,120))}})();return ()=>{v=false}}}})('%s');if(!localStorage['mapa:nome'])localStorage['mapa:nome']='"%s"'"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    def abre(nome, extra='', **k):
        c = b.new_context(**k); c.add_init_script(SINAL % ('u-' + nome, nome) + ';' + extra); p = c.new_page(); p.set_default_timeout(20000)
        p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300], (e.stack or '')[:500]))); return p
    def ate(p, x, ms=12000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/rede_{n}.png'); PC = {'viewport': {'width': 1100, 'height': 720}}; CEL = {'viewport': {'width': 390, 'height': 780}, 'has_touch': True, 'is_mobile': True}
    M = abre('Mestra', **PC); A = abre('Ana', **PC); B = abre('Bia', "localStorage['mapa:mesas']=JSON.stringify({m:[],j:[],cod:'FAMIGO',eu:'Bia'})", **CEL)
    M.goto(URL + 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("""(async()=>{U.doca=false;docaUi();const m=async(n,c,cor,l=200)=>{const t=novaTela(l,l,x=>{x.fillStyle=cor;x.fillRect(0,0,l,l);x.fillStyle='#fff3';for(let i=0;i<l;i+=l/12)x.fillRect(i,0,2,l)}),blob=await new Promise(r=>t.toBlob(r));registraImagem({id:n,nome:n,camada:c,blob,w:l,h:l,casas:c==='mapa'?12:1,mini:mini(t)},true)};await m('chao','mapa','#3d4a3a',1600);await m('heroi','personagem','#b33');await m('lobo','personagem','#668');await m('espiao','personagem','#0ff');
      poe([coloca('chao',0,0),{...coloca('heroi',50,50),id:'H'},{...coloca('lobo',250,50),id:'L'},{...coloca('espiao',-250,-150),id:'S',vis:false}]);enquadra([-600,-400,600,400]);E.sala.mesa='T1';E.sala.livre=false;SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FAMIGO']}],j:[]};abreRede()})()""")
    confere('a sala abre com um código', ate(M, "RD.papel==='mestre'")); cod = M.evaluate('RD.cod'); confere('o código fica guardado para a mesa do aplicativo', M.evaluate("JSON.parse(localStorage['mapa:abertas']).T1") == cod)
    # Ana digita o código; o mestre precisa deixar
    A.goto(URL + 'index.html'); A.wait_for_function('window.pronto', timeout=30000); A.evaluate("localStorage['ai-obr:conta']='{}'"); A.click('[data-iaba=jogador]'); A.evaluate("localStorage.removeItem('ai-obr:conta')"); A.click('[data-i=codigo]'); A.fill('#ecod', cod[:5].lower() + ' - ' + cod[5:]); A.click('#eok'); foto(A, 'espera')
    confere('o mestre recebe o pedido', ate(M, "document.querySelector('#pedidos')?.textContent.includes('Ana')")); confere('sem a resposta, ninguém entra', A.evaluate("!RD.papel&&!E.sala")); foto(M, 'pedido'); M.click('[data-pe=sim]')
    confere('entra e recebe a cena', ate(A, "RD.papel==='jogador'&&itens().has('H')&&U.ext", 25000), A.evaluate("document.querySelector('#entra')?.textContent"))
    confere('o que está escondido não chega, nem em dados', A.evaluate("!itens().has('S')&&!E.imagens.has('espiao')"))
    confere('as imagens chegam inteiras', ate(A, "['chao','heroi','lobo'].every(k=>E.imagens.get(k)?.blob)&&!RD.partes.size")); confere('e ficam fora do acervo do jogador', A.evaluate("visiveis().length") == 0)
    confere('é jogador, sem as ferramentas do mestre, com a doca para pôr mapas e tokens', A.evaluate("E.papel==='jogador'&&!document.querySelector('[data-a=papel]')&&getComputedStyle(document.querySelector('#doca')).display!=='none'"))
    # Bia é da mesa: entra sozinha, pelo link
    B.goto(URL + 'index.html#entra=' + cod); confere('quem é da mesa entra direto pelo link', ate(B, "RD.papel==='jogador'&&itens().has('H')", 25000) and M.evaluate("!document.querySelector('#pedidos')"), B.evaluate("document.querySelector('#entra')?.textContent"))
    confere('todos se veem na lista', all(ate(p, "RD.gente.length===3&&new Set(RD.gente.map(g=>g.cor)).size===3") for p in (M, A, B)), M.evaluate('RD.gente'))
    for p in (M, A, B): p.evaluate("enquadra([-600,-400,600,400]);$('#aviso').classList.remove('on')")
    tela = lambda p, x, y: p.evaluate('([x,y])=>naTela(x,y)', [x, y]); esp = M.wait_for_timeout; esp(600)
    # cursor com nome
    A.mouse.move(*tela(A, -150, 150)); A.mouse.move(*tela(A, -100, 200), steps=8); r = ate(M, "document.querySelector('#outros .olho b')?.textContent==='Ana'") and ate(B, "document.querySelector('#outros .olho b')?.textContent==='Ana'"); esp(500)
    d = M.evaluate("(()=>{const v=[...VZ.values()][0];return v&&v.p})()"); confere('o mouse de um aparece para todos, com o nome', r and d and abs(d[0] + 100) < 3 and abs(d[1] - 200) < 3, d)
    confere('e ninguém vê o próprio', A.evaluate("!document.querySelector('#outros .olho')"))
    # arraste ao vivo: antes de soltar
    t = tela(A, 50, 50); A.mouse.move(*t); A.mouse.down(); z = tela(A, 250, 250); A.mouse.move(*z, steps=12); esp(500)
    r = [p.evaluate("(()=>{const v=vivo(itens().get('H'));return [Math.round(v.x),Math.round(v.y),itens().get('H').x]})()") for p in (M, B)]; confere('o token anda na tela dos outros enquanto é arrastado', all(abs(v[0] - 250) < 6 and abs(v[1] - 250) < 6 and v[2] == 50 for v in r), r)
    confere('com o nome em cima do token e a régua', M.evaluate("/^Ana · [\\d,]+ m$/.test(document.querySelector('#outros .nt')?.textContent)") and M.evaluate("[...VZ.values()].some(v=>v.g&&/m$/.test(v.g.t))")); foto(M, 'arraste_pc'); foto(B, 'arraste_cel'); A.mouse.up()
    confere('ao soltar, vale para todos', all(ate(p, "itens().get('H').x===250&&itens().get('H').y===250&&!MV.size") for p in (M, B)) and ate(A, '!RD.pend.size'))
    # seleção
    t = tela(A, 250, 250); A.mouse.click(*t); r = ate(M, "[...document.querySelectorAll('#outros .nt')].some(d=>d.dataset.tok==='H'&&d.textContent==='Ana')"); confere('o nome fica em cima do token selecionado', r); esp(300); foto(M, 'selecao')
    A.keyboard.press('Escape'); confere('e sai quando solta a seleção', ate(M, "!document.querySelector('#outros .nt')"))
    # dedo
    cdp = B.context.new_cdp_session(B); q = tela(B, -300, 200); cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': q[0], 'y': q[1]}]}); cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': q[0] + 5, 'y': q[1]}]})
    confere('o dedo aparece como um toque', ate(M, "[...document.querySelectorAll('#outros .olho.toque b')].some(b=>b.textContent==='Bia')")); esp(150); foto(M, 'dedo'); cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); confere('e some ao levantar', ate(M, "![...document.querySelectorAll('#outros .olho')].some(b=>b.textContent==='Bia')"))
    # mestre → jogadores; escondido e volta
    M.evaluate("muda(['L'],i=>({x:350,y:-50}))"); confere('o que o mestre muda chega', ate(A, "itens().get('L').x===350") and ate(B, "itens().get('L').x===350")); M.evaluate("muda(['S'],()=>({vis:true}))"); confere('mostrar um escondido leva o token e a imagem', ate(A, "itens().has('S')&&E.imagens.get('espiao')?.blob"))
    M.evaluate("E.sel.clear();E.arrasto=new Map([['S',{x:0,y:0}]]);muda(['S'],()=>({vis:false}))"); confere('esconder tira da tela deles', ate(A, "!itens().has('S')")); M.evaluate("olhou([300,300],false)"); esp(300); confere('mover um escondido não conta nada', A.evaluate("![...VZ.values()].some(v=>v.a.includes('S'))")); M.evaluate("E.arrasto=null")
    # permissões, conferidas no mestre
    M.evaluate("E.sala.por=false")   # opção do mestre desligada: jogador não põe mapa nem token
    A.evaluate("fala(mestreQ(),{k:'op',l:[['m',[...itens().values()].find(i=>i.camada==='mapa').id,{d:{x:999},x:[]}],['x','L'],['p','ruim',{t:'img',id:'ruim',camada:'mapa',x:0,y:0}],['m','S',{d:{x:9},x:[]}],['p','torto',{id:'torto',t:'des',camada:'desenho',pts:'oi'}]]})"); esp(500)
    confere('o jogador não mexe no que é do mestre', M.evaluate("[...itens().values()].find(i=>i.camada==='mapa').x===0&&itens().has('L')&&!itens().has('ruim')&&!itens().has('torto')&&itens().get('S').x!==9"))
    M.evaluate("E.sala.por=true"); A.evaluate("fala(mestreQ(),{k:'op',l:[['p','dele',{t:'img',id:'dele',camada:'mapa',x:0,y:0}],['x','L'],['m',[...itens().values()].find(i=>i.camada==='mapa').id,{d:{x:999},x:[]}],['p','nevoa1',{t:'img',id:'nevoa1',camada:'nevoa',x:0,y:0}]]})")
    confere('com a opção ligada, o que ele põe entra como dele, e o do mestre continua protegido', ate(M, "itens().has('dele')") and M.evaluate("itens().get('dele').quem===RD.gente.find(q=>q.nome==='Ana')?.id||!!itens().get('dele').quem") and M.evaluate("itens().has('L')&&!itens().has('nevoa1')&&![...itens().values()].some(i=>i.x===999)")); M.evaluate("tira(['dele'])"); confere('e o mestre pode tirar', ate(A, "!itens().has('dele')"))
    A.evaluate("ferramenta('desenho');poe(comCentro({...base([[0,0],[100,0]],'linha')}));ferramenta('mover')"); confere('mas desenha, e todos veem', ate(B, "[...itens().values()].some(i=>i.t==='des')")); A.evaluate("desfaz()"); confere('e desfaz o que fez', ate(B, "![...itens().values()].some(i=>i.t==='des')"))
    A.evaluate("fala(mestreQ(),{k:'op',l:[['p','mau',{id:'mau',t:'des',camada:'desenho',pts:[[0,0],[9,9]],cor:'\"><img src=x onerror=XX=1>',meta:{'mapa/ficha':{v:'<b>'}}}]]});fala(mestreQ(),{k:'meta',em:'cena',c:E.cena.id,u:{'mapa/iniciativa':{l:[{id:'\"><img src=x onerror=XX=1>',n:'a',v:'<i>'}]}}})"); ok = ate(M, "itens().has('mau')&&!!E.cena.meta['mapa/iniciativa']"); confere('o que chega de fora não vira código', ok and M.evaluate("!/[<>\"]/.test(itens().get('mau').cor+itens().get('mau').meta['mapa/ficha'].v+E.cena.meta['mapa/iniciativa'].l[0].id+E.cena.meta['mapa/iniciativa'].l[0].v)")); M.evaluate("tira(['mau']);Hs.poeCena({},['mapa/iniciativa'])")
    A.evaluate("tira(['L'])"); ok = ate(A, "!RD.pend.size&&itens().has('L')"); confere('o que é recusado volta ao lugar', ok and M.evaluate("itens().has('L')"))
    # os dois ao mesmo tempo, e desfazer sem apagar o que o outro fez
    M.evaluate("muda(['H'],()=>({nome:'Rei'}))"); A.evaluate("muda(['H'],()=>({x:-50,y:50}))"); ok = ate(M, "itens().get('H').x===-50"); M.evaluate('desfaz()'); confere('desfazer não apaga o que o outro fez', ok and M.evaluate("itens().get('H').x===-50&&itens().get('H').nome!=='Rei'") and ate(A, "itens().get('H').nome!=='Rei'&&itens().get('H').x===-50"))
    # avisos e dados da extensão
    A.evaluate("window.RR=[];Hs.ouve('msg:teste',e=>RR.push(e));0"); B.evaluate("window.RR=[];Hs.ouve('msg:teste',e=>RR.push(e));0"); B.evaluate("Hs.envia('teste',{t:'x'.repeat(50000)},'REMOTE')"); confere('os avisos da extensão passam de um para os outros', ate(A, "RR.length===1&&RR[0].data.t.length===50000&&RR[0].connectionId===RD.gente.find(g=>g.nome==='Bia').con") and B.evaluate('RR.length') == 0, A.evaluate('RR.map(r=>[r.connectionId,r.data.t.length])'))
    confere('a extensão conhece as pessoas', M.evaluate("Hs.jogadores.length===2&&Hs.jogadores.every(j=>j.role==='PLAYER')") and A.evaluate("Hs.jogadores.some(j=>j.role==='GM')&&Hs.nome==='Ana'"))
    A.evaluate("Hs.poeCena({'x/y':{a:1}},[])"); confere('dados da cena', ate(M, "Hs.cena['x/y']?.a===1") and ate(B, "Hs.cena['x/y']?.a===1")); M.evaluate("Hs.poeSala({s:2},[])"); confere('dados da sala', ate(A, 'Hs.sala.s===2'))
    M.evaluate("E.cena.grade={...E.cena.grade,cor:'#ff0000'};E.cena.nevoaCheia=true;mudou()"); confere('grade e névoa', ate(A, "E.cena.grade.cor==='#ff0000'&&E.cena.nevoaCheia")); M.evaluate("E.cena.nevoaCheia=false;mudou()")
    A.evaluate("contaRol({T:[{l:20,n:1,s:1}],mod:3,G:[{s:1,v:[[20,20,25,0,0]]}],total:28,t:'1d20 + 3'})"); confere('a rolagem de um aparece para os outros, com o nome', ate(M, "document.querySelector('#dadoscartas')?.textContent.includes('Ana')&&document.querySelector('#dadoscartas').textContent.includes('28')") and ate(B, 'ROL[0]?.total===28')); foto(M, 'rolagem')
    # pessoas
    M.click('[data-a=gente]'); esp(250); foto(M, 'pessoas'); confere('lista de pessoas com o código', cod[:5] + '-' + cod[5:] in M.inner_text('#popup') and M.locator('.pessoas>div').count() == 3); M.evaluate('cam().x=777;cam().y=-123'); M.click('[data-ge=vem]'); confere('trazer todos para cá', ate(B, 'cam().x===777&&cam().y===-123'))
    B.click('[data-a=gente]'); esp(300); foto(B, 'pessoas_cel'); r = B.evaluate("[...document.querySelectorAll('#topo-e button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth+1)}).length"); confere('os botões cabem no celular', r == 0, r); B.evaluate('fechaPopups()')
    A.evaluate("pedeEu()"); A.fill('#gnome', 'Ana Clara'); A.click('[data-gc="#8ee08a"]'); foto(A, 'nome'); A.click('#gok'); confere('trocar o nome e a cor', ate(M, "RD.gente.some(g=>g.nome==='Ana Clara'&&g.cor==='#8ee08a')"))
    M.click('[data-a=gente]') if M.evaluate("$('#popup').hidden") else None; M.uncheck('[data-gm]'); M.mouse.move(700, 500); M.mouse.move(720, 520, steps=3); esp(400); confere('dá para não mostrar o que faço', A.evaluate("!VZ.get('mestre')?.p")); M.check('[data-gm]'); M.evaluate('fechaPopups()')
    # trocar de cena leva todos
    M.evaluate("abreCena(Object.assign(cenaVazia('Torre'),{}));poe([{...coloca('lobo',0,0),id:'L2'}])"); confere('a cena nova leva todos', ate(A, "itens().has('L2')&&E.cena.nome==='Torre'&&!itens().has('H')") and ate(B, "E.cena.nome==='Torre'"))
    M.evaluate("mudaClima({n:'tempo',p:'folhas',nf:.7})"); confere('o clima da cena chega a todos', all(ate(q, "CL.n==='tempo'&&CL.p==='folhas'&&climaCena().nf===.7") for q in (A, B))); confere('o jogador não tem o botão do clima', A.evaluate("(()=>{maisPop(document.querySelector('[data-a=mais-menu]'));const r=!document.querySelector('[data-mais=clima]')&&!!document.querySelector('[data-mais=desemp]');fechaPopups();return r})()"))
    M.evaluate("mudaClima({n:'',p:''})"); confere('e some para todos quando o mestre tira', all(ate(q, "!E.cena.clima&&!CL.n&&!CL.p") for q in (A, B)))
    # queda: volta sozinho; nada da sala alheia fica guardado
    A.evaluate("mestreQ().pc.close();mestreQ().fecha()"); confere('caiu: entra de novo sozinho', ate(A, "RD.q.get('mestre')?.viva&&!document.querySelector('#entra')", 25000) and ate(M, 'RD.gente.length===3')); r = A.evaluate("Promise.all(['cenas','salas'].map(l=>pede(l,'readonly',s=>s.getAll()))).then(r=>r.map(x=>x.length))"); confere('a sala dos outros não fica gravada aqui', r == [0, 0], r)
    B.click('[data-a=casa]'); confere('o jogador sai', ate(M, 'RD.gente.length===2') and B.evaluate("!E.sala&&!RD.papel&&E.papel==='mestre'")); B.evaluate("SL.aba='jogador';inicio()"); esp(900); foto(B, 'visitas'); confere('a sala fica na lista de quem já entrou', B.locator('[data-visita]').count() == 1)
    M.click('[data-a=casa]'); esp(1500); confere('o mestre saiu do mapa: o jogador continua', A.evaluate("!!E.sala&&!!mestreQ()?.viva&&!document.querySelector('#entra')")); foto(A, 'esperando'); M.evaluate('entraSala(SL.l[0])'); confere('e volta quando o mestre volta', ate(A, "RD.q.get('mestre')?.viva&&E.cena.nome==='Torre'&&!document.querySelector('#entra')", 80000))
    M.click('[data-a=gente]'); M.click('[data-ge=fecha]'); confere('fechar a sala manda todos para o início', ate(A, "!E.sala&&!RD.papel&&document.querySelector('#janela').textContent.includes('Fim da sala')") and M.evaluate("!RD.papel&&!E.sala.aberta&&E.sala&&itens().has('L2')&&!('T1' in JSON.parse(localStorage['mapa:abertas']))"))
    b.close()
print('OK · sala online' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
