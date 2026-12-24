"""Sala guardada na nuvem: quem nunca entrou entra com o aplicativo do mestre fechado, com mapa e imagens, e o que muda fica.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. FOTOS=pasta guarda as telas.
Sem nada, a nuvem é de mentira, com as mesmas permissões. Com EMU=pasta (firebase e firebase-tools instalados nela), usa o Firestore do emulador, com mapa/firestore.rules de verdade:
npx firebase emulators:exec --project demo-ai --only firestore "EMU=$PWD python3 …/teste/mapa_rede_nuvem.py" """
import base64, functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); falhas = []; FOTOS = os.environ.get('FOTOS'); EMU = os.environ.get('EMU'); PARTE = os.environ.get('PARTE')   # 1 = mestre fechado, 2 = sem linha direta, tirar e fechar, 3 = jogadores põem mapas e tokens, e sala fechada

SEM = {'regras': False}; F = lambda n: 'F' + n.upper() + (PARTE or '')
CX = {}; DONOS = {}; NU = {}; TR = threading.RLock()
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x, flush=True); ok or falhas.append(n)
def nuvem(d):
    u, c, g = d['u'], d['c'], d['g']; s = NU.setdefault(c, {'h': None, 'p': {}, 'm': {}}); mestre = DONOS.get(c, {}).get('uid') == u; h = s['h']; daSala = bool(h) and u not in h['barra'] and (h['livre'] or u in h['gente'])
    if SEM['regras']: return {'nao': 1}
    if g == 'poe' and mestre: s['p'].update(dict(d['p'] or [])); s['h'] = {**d['h'], 'uid': u}; return {'ok': 1}
    if g == 'le' and (h is None or mestre or daSala): return {'ok': h}
    if g == 'parte' and (mestre or daSala): return {'ok': s['p'].get(d['i'])}
    if g == 'sobe' and mestre: s['p'][d['i']] = d['b']; return {'ok': 1}
    if g == 'tira' and mestre: [s['p'].pop(i, 0) for i in d['l']]; return {'ok': 1}
    if g == 'carta' and daSala and d['i'] not in s['m']: s['m'][d['i']] = {**d['x'], 'uid': u}; return {'ok': 1}
    if g == 'cartas' and (mestre or daSala): return {'ok': {k: 1 if k in d.get('ja', []) else v for k, v in s['m'].items()}}
    if g == 'tiraCartas' and mestre: [s['m'].pop(i, 0) for i in d['l']]; return {'ok': 1}
    if g == 'fecha' and mestre and h: s['h'] = {**h, 'livre': False, 'gente': [], 'barra': [], 'fechada': True}; return {'ok': 1}
    if g == 'apaga' and mestre: s['h'] = None; [s['p'].pop(i, 0) for i in d['l']]; s['m'] = {}; return {'ok': 1}
    return {'nao': 1}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/fire/') and EMU:
            n = os.path.basename(self.path); b = open('mapa/ferramentas/nuvem-conta.js' if n == 'nuvem-conta.js' else f'{EMU}/node_modules/firebase/{n}', 'rb').read(); b = re.sub(rb'https://www.gstatic.com/firebasejs/[\d.]+/', b'/fire/', b); self.send_response(200); self.send_header('content-type', 'text/javascript'); self.send_header('content-length', str(len(b))); self.end_headers(); return self.wfile.write(b)
        return super().do_GET()
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers['content-length']))); r = None
        with TR:
            if d['f'] == 'manda': CX.setdefault(d['c'], []).append(d['x'])
            if d['f'] == 'ouve': r = CX.pop(d['c'], [])
            if d['f'] == 'dono': r = DONOS.get(d['c'])
            if d['f'] == 'registra': r = DONOS.setdefault(d['c'], {'uid': d['u']})['uid'] == d['u']
            if d['f'] == 'nuvem': r = nuvem(d)
            b = json.dumps(r).encode()
        self.send_response(200); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/'
SINAL = """(()=>{const u='u-%s',f=(f,c,x)=>fetch('/sinal',{method:'POST',body:JSON.stringify({f,c,x,u,...(f==='nuvem'?x:{})})}).then(r=>r.json()),d64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),e64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const nuvem=cod=>{const g=async(g,o)=>{const r=await f('nuvem',cod,{g,...o});if(r.nao)throw Object.assign(new Error('negado'),{code:'permission-denied'});return r.ok},abre=h=>h&&(h.b?{...h,b:d64(h.b)}:h);return{le:async()=>abre(await g('le')),poe:(h,b,p)=>g('poe',{h:b?{...h,b:e64(b)}:h,p:(p||[]).map(([i,b])=>[i,e64(b)])}),parte:async i=>{const b=await g('parte',{i});return b&&d64(b)},sobe:(i,b)=>g('sobe',{i,b:e64(b)}),tira:l=>g('tira',{l}),carta:(i,x)=>g('carta',{i,x:{...x,...(x.b?{b:e64(x.b)}:{}),quando:Date.now()}}),tiraCartas:l=>g('tiraCartas',{l}),fecha:()=>g('fecha',{}),apaga:l=>g('apaga',{l}),
 ouve(tem,carta,falha){let v=true,ult='x',M={};(async()=>{while(v){try{if(tem){const h=await g('le'),j=JSON.stringify(h);if(v&&j!==ult){ult=j;tem(abre(h))}}const m=await g('cartas',{ja:Object.keys(M)});if(!v)return;for(const n in M)if(!m[n]){delete M[n];carta('removed',{n})}for(const n in m)if(!M[n]){M[n]=1;carta('added',{...m[n],...(m[n].b?{b:d64(m[n].b)}:{}),n})}}catch(e){if(v){v=false;falha(e)}return}await new Promise(r=>setTimeout(r,150))}})();return()=>{v=false}}}};
window.SINAL={uid:()=>u,nuvem,dono:c=>f('dono',c),registra:c=>f('registra',c),manda:(c,x)=>f('manda',c,{...x,quando:Date.now()}),ouve(c,tem){let v=true;(async()=>{while(v){for(const d of await f('ouve',c).catch(()=>[]))if(v)tem(d);await new Promise(r=>setTimeout(r,120))}})();return ()=>{v=false}}};
if(%s&&location.host){window.SINAL.pronta=(async()=>{const A=await import('/fire/firebase-app.js'),F=await import('/fire/firebase-firestore.js'),N=await import('/fire/nuvem-conta.js'),db=F.getFirestore(A.initializeApp({projectId:'demo-ai',apiKey:'x'}));F.connectFirestoreEmulator(db,'127.0.0.1',8085,{mockUserToken:{sub:u}});const D=c=>F.doc(db,'donos',c),C=c=>F.collection(db,'caixas',c,'itens');
 Object.assign(window.SINAL,{nuvem:N.nuvem(F,db,()=>u),dono:async c=>{const d=await F.getDoc(D(c));return d.exists()?d.data():null},registra:async c=>{const d=await F.getDoc(D(c));if(d.exists())return d.data().uid===u;await F.setDoc(D(c),{uid:u});return true},manda:(c,x)=>F.addDoc(C(c),{...x,quando:Date.now()}),ouve:(c,tem,falha)=>F.onSnapshot(C(c),s=>{for(const x of s.docChanges())if(x.type==='added'){const d=x.doc.data();F.deleteDoc(x.doc.ref).catch(()=>{});tem(d)}},falha)})})()}
if(!localStorage['mapa:nome'])localStorage['mapa:nome']='"%s"'})();"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    def ouve(p, nome): p.set_default_timeout(20000); p.on('pageerror', lambda e: (falhas.append(f'erro {nome}: ' + str(e)[:200]), print('ERRO', nome, str(e)[:300], (e.stack or '')[:500]))); p.on('console', lambda m: m.type in ('warning', 'error') and any(x in m.text for x in ('carta', 'entrar', 'nuvem', 'pedido')) and print('AVISO', nome, m.text[:300])); return p
    PC = {'viewport': {'width': 900, 'height': 620}}; CEL = {'viewport': {'width': 390, 'height': 780}, 'has_touch': True, 'is_mobile': True}
    def abre(nome, soc='', extra='', **k): c = b.new_context(**(k or PC)); c.add_init_script(SINAL % (nome, 'true' if EMU else 'false', nome) + (f"localStorage['mapa:mesas']=JSON.stringify({{m:[],j:[],cod:'{soc}',eu:'{nome}'}});" if soc else '') + extra); return ouve(c.new_page(), nome)
    def ate(p, x, ms=12000):
        try: p.wait_for_function(x, timeout=ms); return True
        except Exception: return False
    def vai(p, u): p.goto(URL + u); EMU and p.evaluate('SINAL.pronta')
    foto = lambda p, n: FOTOS and p.screenshot(path=f'{FOTOS}/nuvem_{n}.png'); mexe = lambda p, i, x: p.evaluate("([i,x])=>muda([i],()=>({x}))", [i, x]); onde = lambda i, x: f"itens().get('{i}')?.x==={x}"; ent = lambda p, cod: (vai(p, 'index.html'), p.evaluate("c=>void entraRede(c)", cod)); esp = lambda ms: M.wait_for_timeout(ms)
    M = abre('Mestra'); MES = "SL.mesas={m:[{id:'T1',nome:'Trono',jog:['FANA%s','FBIA%s','FCAU%s']}],j:[]}" % ((PARTE or '',) * 3)
    vai(M, 'index.html'); M.wait_for_function('window.pronto', timeout=30000)
    for n in ('Ana', 'Bia', 'Cau'): p = abre(n); vai(p, 'index.html'); p.evaluate("c=>SINAL.registra(c)", F(n)); p.context.close()
    M.click('[data-i=nova]'); M.fill('#snome', 'Cripta'); M.click('#sok'); M.wait_for_function('U.ext', timeout=30000)
    M.evaluate("""(async()=>{U.doca=false;docaUi();const m=async(n,c,cor,l=200,ru=0)=>{const t=novaTela(l,l,x=>{x.fillStyle=cor;x.fillRect(0,0,l,l);if(ru){const d=x.getImageData(0,0,l,l);for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]=Math.random()*255;x.putImageData(d,0,0)}}),blob=await new Promise(r=>t.toBlob(r));registraImagem({id:n,nome:n,camada:c,blob,w:l,h:l,casas:c==='mapa'?12:1,mini:mini(t)},true)};await m('chao','mapa','#b49a80',700,1);await m('heroi','personagem','#b33');await m('lobo','personagem','#668');await m('segredo','personagem','#0f0');
      poe([coloca('chao',0,0),{...coloca('heroi',50,50),id:'H'},{...coloca('lobo',250,50),id:'L'},{...coloca('segredo',-250,50),id:'S',vis:false}]);E.sala.mesa='T1';E.sala.livre=false;MESAS;Hs.poeCena({'x/ini':{r:1}},[]);await abreRede()})()""".replace('MESAS', MES)); ate(M, "RD.papel==='mestre'"); cod = M.evaluate('RD.cod')
    confere('a sala aberta vai para a nuvem, com as imagens', ate(M, "NV.estado==='sim'&&!NV.vai&&['chao','heroi','lobo'].every(i=>E.sala.nuvem?.im[i]&&!E.sala.nuvem.im[i].pend)", 30000), M.evaluate("[NV.estado,JSON.stringify(E.sala.nuvem)]")); confere('o que está escondido não vai', M.evaluate("!E.sala.nuvem.im.segredo"))
    r = M.evaluate("(async()=>{const h=await NV.N.le(),d=await abreNuvem(NV,h);return [h.gente.sort(),h.livre,d.c.itens.map(i=>i.id),d.c.itens.length,E.sala.nuvem.im.chao.l[0].p,JSON.stringify(d).includes('segredo')]})()"); confere('só a mesa pode ler, e nada escondido vai junto', r[0] == ['u-Ana', 'u-Bia', 'u-Cau'] and r[1] is False and 'S' not in r[2] and r[3] == 3 and not r[5], r); confere('a imagem grande vai em pedaços', r[4] > 1, r[4])
    M.click('[data-a=gente]'); confere('o mestre lê que a sala fica guardada', 'aplicativo fechado' in M.inner_text('#popup') and M.is_visible('[data-gx]')); esp(700); foto(M, 'pessoas'); M.click('[data-a=gente]')
    mexe(M, 'H', 150); confere('mexer guarda sozinho', ate(M, "!NV.desde&&!NV.vai&&NV.N.le().then(h=>abreNuvem(NV,h)).then(d=>d.c.itens.find(i=>i.id==='H').x===150)", 15000))
    if PARTE == '3':
        POE = "async([n,c,x,cor,l=160])=>{const t=novaTela(l,l,k=>{k.fillStyle=cor;k.fillRect(0,0,l,l);if(l>300){const d=k.getImageData(0,0,l,l);for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]=Math.random()*255;k.putImageData(d,0,0)}}),blob=await new Promise(r=>t.toBlob(r)),e=registraImagem({id:n,nome:n,camada:c,blob,w:l,h:l,casas:c==='mapa'?8:1,mini:mini(t)},true);return solte(e,x,50,c)}"
        tem = lambda n, x='': f"[...itens().values()].some(i=>i.im==='{n}'{x})&&!!E.imagens.get('{n}')?.blob"
        A = abre('Ana', F('Ana'), **CEL); B = abre('Bia', F('Bia')); ent(A, cod); ent(B, cod); confere('os jogadores entram', all(ate(p, "mestreQ()?.viva&&itens().size===3&&U.ext", 30000) for p in (A, B)))
        confere('o acervo aparece para o jogador, sem cenas nem grade', A.is_visible('#doca [data-a=acervo]') and not A.query_selector('#doca [data-a=grade]')); A.click('#doca [data-a=acervo]'); esp(500); confere('com as abas dele', [x.inner_text() for x in A.query_selector_all('#doca nav [data-aba]')][:2] == ['Mapas', 'Personagens']); foto(A, 'acervo_jogador'); A.click('#doca [data-a=acervo]')
        ka = A.evaluate(POE, ['fada', 'personagem', 350, '#3cf']); confere('com o mestre: o token do jogador chega a ele com a imagem', ate(M, tem('fada'), 15000)); confere('e aos outros', ate(B, tem('fada'), 15000)); confere('sem ir para o acervo do mestre', M.evaluate("!visiveis().some(e=>e.id==='fada')"))
        confere('o token é de quem pôs', M.evaluate("k=>itens().get(k).quem", ka) == A.evaluate('Hs.eu')); A.evaluate("k=>{seleciona([k])}", ka); esp(300); confere('e ele tem os botões de mexer', A.is_visible('#ms-b [data-a=apaga]') and A.is_visible('#ms-b [data-a=dup]') and not A.query_selector('#ms-b [data-a=oculta]')); foto(A, 'token_jogador'); A.evaluate("k=>muda([k],()=>({s:2,x:450}))", ka); confere('aumenta e move', ate(M, f"itens().get('{ka}')?.s===2&&itens().get('{ka}').x===450"))
        B.evaluate("k=>muda([k],()=>({s:5}))", ka); esp(900); confere('o tamanho não muda pela mão de outro', M.evaluate("k=>itens().get(k).s", ka) == 2 and ate(B, f"itens().get('{ka}').s===2")); B.evaluate("k=>tira([k])", ka); esp(900); confere('nem apaga o que é de outro', M.evaluate("k=>itens().has(k)", ka) and ate(B, f"itens().has('{ka}')")); B.evaluate("tira(['H'])"); esp(900); confere('nem o do mestre', M.evaluate("itens().has('H')"))
        # o mestre sai
        cm = M.context; tela0 = cm.new_page(); ate(M, "!NV.desde&&!NV.vai", 15000); M.close(); esp = lambda ms: tela0.wait_for_timeout(ms); confere('o mestre fecha o aplicativo', all(ate(p, "solitario()", 30000) for p in (A, B)))
        kb = B.evaluate(POE, ['gruta', 'mapa', 0, '#fff', 720]); kt = B.evaluate(POE, ['urso', 'personagem', 150, '#840']); confere('sem o mestre: o mapa e o token chegam à outra', ate(A, tem('gruta'), 25000) and ate(A, tem('urso'), 15000), A.evaluate("[[...itens().values()].map(i=>i.im),[...E.imagens.keys()]]")); confere('o mapa grande vai em pedaços', bool(EMU) or sum(x.get('im') == 'gruta' for x in NU[cod]['m'].values()) > 1)
        B.evaluate("k=>muda([k],()=>({x:250,s:1.5}))", kt); confere('e ela mexe no que é dela', ate(A, f"itens().get('{kt}')?.x===250&&itens().get('{kt}').s===1.5", 15000)); foto(A, 'poe_sem_mestre')
        C = abre('Cau', F('Cau')); ent(C, cod); confere('quem entra depois, sem o mestre, vê tudo', ate(C, tem('gruta') + '&&' + tem('urso') + '&&' + tem('fada'), 30000), C.evaluate("[[...itens().values()].map(i=>i.im),[...E.imagens.values()].map(e=>[e.id,!!e.blob])]")); C.context.close(); ate(B, '!RD.solto.size&&!RD.carta')
        # o mestre volta
        M = ouve(cm.new_page(), 'Mestra'); vai(M, 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.evaluate(MES); confere('o cartão diz que está aberta', 'Aberta para os jogadores' in M.inner_text('.sala')); M.click('[data-sala]'); confere('o mestre volta e está tudo lá, com as imagens', ate(M, tem('gruta') + '&&' + tem('urso', '&&i.x===250'), 30000), M.evaluate("[[...itens().values()].map(i=>[i.im,i.x]),[...E.imagens.keys()]]"))
        confere('as imagens vão para o lugar delas e as cartas saem', ate(M, "NV.estado==='sim'&&!NV.vai&&!NV.lidas.size&&!NV.imC.size&&['gruta','urso','fada'].every(i=>E.sala.nuvem.im[i]&&!E.sala.nuvem.im[i].pend)", 40000), M.evaluate("[[...NV.lidas],[...NV.imC.keys()],Object.keys(E.sala.nuvem.im)]")); confere('nada sobra', bool(EMU) or not NU[cod]['m'], '' if EMU else len(NU[cod]['m']))
        # impedir
        all(ate(p, "mestreQ()?.viva&&mestreQ().dentro", 60000) for p in (A, B)); M.click('[data-a=gente]'); M.locator('[data-gp]').scroll_into_view_if_needed(); esp(300); foto(M, 'chave'); M.click('[data-gp]'); confere('o mestre impede: o acervo some', ate(A, "E.sala.por===false&&!document.body.classList.contains('poe')") and A.is_hidden('#doca')); n = M.evaluate('itens().size'); A.evaluate(POE, ['clandestino', 'personagem', 550, '#f0f']); esp(1200); confere('e o que tentarem pôr não entra', M.evaluate('itens().size') == n and ate(A, "![...itens().values()].some(i=>i.im==='clandestino')")); M.click('[data-gp]'); confere('e libera de novo', ate(A, "document.body.classList.contains('poe')"))
        # fechada: ninguém entra, nem pela cópia
        M.click('[data-ge=fecha]'); confere('fechar tira todos', all(ate(p, "!E.sala", 15000) for p in (A, B))); ate(M, "!!SL.l[0].nuvem?.fech"); cm2 = M.context; ent(A, cod); confere('fechada, ninguém entra', ate(A, "/fechada/.test($('#entra')?.textContent||'')", 20000) and A.evaluate("!RD.papel&&!$('[data-en=copia]')")); foto(A, 'fechada'); M.evaluate('abreRede()'); confere('ao abrir, quem estava esperando entra', ate(A, "RD.papel==='jogador'&&itens().size>3", 60000), A.evaluate("$('#entra')?.textContent"))
    elif PARTE != '2':
        # 1. o aplicativo do mestre fecha; Ana e Bia nunca entraram
        cm = M.context; tela0 = cm.new_page(); M.close(); esp = lambda ms: tela0.wait_for_timeout(ms); A = abre('Ana', F('Ana'), **CEL); ent(A, cod); esp(300); foto(A, 'chamando')
        confere('primeira entrada com o mestre fechado', ate(A, "RD.papel==='jogador'&&" + onde('H', 150) + "&&U.ext", 25000), A.evaluate("[$('#entra')?.textContent,!!NV.h,RD.papel]")); confere('na hora e sem aviso por cima do mapa', A.evaluate("!$('#fora')&&!$('#entra')")); confere('com o mapa e as imagens', ate(A, "['chao','heroi','lobo'].every(i=>E.imagens.get(i)?.blob)&&!RD.partes.size", 20000), A.evaluate("[...RD.partes.keys()]")); confere('os dados da cena e o tamanho certo da imagem', A.evaluate("Hs.cena['x/ini']?.r===1&&E.imagens.get('chao').w===700")); esp(900); foto(A, 'entrou')
        B = abre('Bia', F('Bia')); ent(B, cod); confere('a segunda também', ate(B, "RD.papel==='jogador'&&" + onde('H', 150), 25000)); mexe(A, 'H', 250); confere('o que uma muda chega à outra', ate(B, onde('H', 250))); mexe(B, 'L', 350); confere('e o contrário', ate(A, onde('L', 350)))
        C = abre('Cau', F('Cau')); ent(C, cod); confere('quem chega depois vê o que os outros já mudaram', ate(C, onde('H', 250) + '&&' + onde('L', 350), 25000), C.evaluate("[...itens().values()].map(i=>[i.id,i.x])")); C.context.close()
        X = abre('Xis'); ent(X, cod); esp(8000); confere('quem não é da mesa não entra', X.evaluate("!RD.papel&&!E.sala&&!NV.h")); X.context.close()
        ate(A, '!RD.solto.size&&!RD.carta'); vai(A, 'index.html?2'); A.evaluate("c=>void entraRede(c)", cod); confere('sair e entrar de novo não perde nada', ate(A, "RD.papel==='jogador'&&" + onde('H', 250) + '&&' + onde('L', 350), 25000), A.evaluate("[...itens().values()].map(i=>[i.id,i.x])"))
        # 2. o mestre abre o mapa: o que mudou está lá, e a nuvem fica em dia
        M = ouve(cm.new_page(), 'Mestra'); vai(M, 'index.html'); M.wait_for_function('window.pronto', timeout=30000); M.evaluate(MES); M.click('[data-sala]'); confere('o mestre volta e recebe as mudanças', ate(M, onde('H', 250) + '&&' + onde('L', 350), 25000), M.evaluate("[...itens().values()].map(i=>[i.id,i.x])")); confere('as mudanças lidas saem da nuvem', ate(M, "NV.estado==='sim'&&!NV.vai&&!NV.lidas.size", 20000))
        confere('os jogadores se ligam direto a ele sozinhos', all(ate(p, "mestreQ()?.viva&&mestreQ().dentro", 60000) for p in (A, B)), [p.evaluate("[mestreQ()&&[mestreQ().re,mestreQ().viva,mestreQ().dentro,Date.now()-mestreQ().em],RD.tent,RD.semLinha,!!NV.off,NV.at,NV.h&&NV.h.at,Date.now()]") for p in (A, B)] + [M.evaluate('[RD.q.size,RD.pedidos.length,NV.g,E.sala.deixa,RD.gente.length]')]); mexe(M, 'H', 450); confere('e tudo volta a ser na hora', all(ate(p, onde('H', 450)) for p in (A, B)))
    else:
        A = abre('Ana', F('Ana'), **CEL); B = abre('Bia', F('Bia')); ent(A, cod); ent(B, cod); confere('os jogadores entram', all(ate(p, "mestreQ()?.viva&&itens().size===3", 30000) for p in (A, B))); mexe(M, 'H', 450); mexe(M, 'L', 350)
    if PARTE not in ('1', '3'):
        # 3. sem linha direta: joga pela nuvem
        B.close(); B = abre('Bia', F('Bia'), "window.RTCPeerConnection=class{constructor(){this.iceGatheringState='complete';this.localDescription={sdp:'x'};this.connectionState='new'}createDataChannel(){return{addEventListener(){},readyState:'connecting',close(){}}}addEventListener(){}async createOffer(){return{}}async setLocalDescription(){}async setRemoteDescription(){setTimeout(()=>{this.connectionState='failed';this.onconnectionstatechange&&this.onconnectionstatechange()},300)}close(){}};"); M.evaluate("()=>{window._a=aceita;aceita=async p=>{if(p.of!=='x')return window._a(p);(await acheSinal()).manda(p.de,{t:'mapa',re:'y'})}}")
        ent(B, cod); confere('rede que não deixa ligar direto: entra pela nuvem', ate(B, "RD.papel==='jogador'&&" + onde('H', 450), 30000), B.evaluate("$('#entra')?.textContent")); confere('sem aviso por cima do mapa', B.evaluate("!$('#fora')&&!$('#entra')") and ate(B, 'RD.semLinha', 20000)); foto(B, 'sem_linha'); mexe(M, 'H', 550); mexe(M, 'L', 450); confere('e vê o que o mestre muda', ate(B, onde('H', 550) + '&&' + onde('L', 450), 20000)); mexe(B, 'H', 650); confere('o que ela muda chega ao mestre', ate(M, onde('H', 650), 15000)); confere('e à outra', ate(A, onde('H', 650))); esp(4500); confere('sem voltar atrás', B.evaluate("itens().get('H').x") == 650 and M.evaluate("itens().get('H').x") == 650)
        # 4. tirar, sala livre e fechar
        M.evaluate("RD.gente.forEach(p=>p.nome==='Ana'&&tiraGente(p.con))"); confere('quem o mestre tira sai', ate(A, "!E.sala&&/retirou/.test($('#janela').textContent)")); esp(4000); vai(A, 'index.html?3'); A.evaluate("c=>void entraRede(c)", cod); confere('e precisa pedir de novo', ate(M, "!!$('#pedidos')", 15000) and A.evaluate('!RD.papel')); M.click('[data-pe=sim]'); confere('até ele deixar', ate(A, "mestreQ()?.viva&&itens().size===3", 30000) and M.evaluate("!E.sala.barra.length"))
        M.click('[data-a=gente]'); M.click('[data-gx]'); confere('sala livre vale na nuvem', ate(M, "NV.N.le().then(h=>h.livre===true)", 12000)); X = abre('Xis'); ent(X, cod); confere('quem tem o código entra sem esperar', ate(X, "mestreQ()?.viva&&itens().size===3", 30000)); X.context.close()
        if M.is_hidden('[data-ge=fecha]'): M.click('[data-a=gente]')
        M.click('[data-ge=fecha]'); confere('fechar a sala tira todos, também quem está pela nuvem', all(ate(p, "!E.sala&&/Fim da sala/.test($('#janela').textContent)", 15000) for p in (A, B)), B.evaluate("$('#janela').textContent")); confere('fechada, só o mestre lê a nuvem', ate(M, "!!SL.l[0].nuvem?.fech", 12000) and M.evaluate("SINAL.nuvem('%s').le()" % cod)['fechada'] and A.evaluate("SINAL.nuvem('%s').le().then(()=>0,e=>e.code)" % cod) == 'permission-denied')
        if not EMU:
            # 5. sem as regras novas no Firebase, tudo como antes
            SEM['regras'] = True; M.evaluate('abreRede()'); confere('sem as regras novas, a sala abre do mesmo jeito', ate(M, "RD.papel==='mestre'&&NV.estado==='sem'", 12000)); vai(A, 'index.html?4'); A.evaluate("c=>void entraRede(c)", M.evaluate('RD.cod')); confere('e os jogadores entram com o mestre presente', ate(A, "mestreQ()?.viva&&itens().size===3", 30000))
    b.close()
print('OK · sala na nuvem' if not falhas else f'{len(falhas)} falha(s): {falhas}'); os._exit(bool(falhas))
