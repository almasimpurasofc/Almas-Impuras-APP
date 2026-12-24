"""Extensão Almas Impuras dentro do mapa próprio: ficha no token, barras, magia com mira, área, aura, iniciativa, régua e papel de jogador.
Antes: python3 mapa/build.py && node mapa/ferramentas/extensao.mjs <pasta da extensão>.   python3 teste/mapa_extensao.py [pasta das fotos]"""
from playwright.sync_api import sync_playwright
from PIL import Image
import functools, http.server, io, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = "br.almasimpuras/"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True); p = c.new_page(); p.set_default_timeout(5000)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300]))
    p.on('console', lambda m: m.type == 'error' and 'Failed to load' not in m.text and (falhas.append('console'), print('CONSOLE', m.text[:300])))
    p.goto(f'http://127.0.0.1:{srv.server_port}/index.html#sala'); p.wait_for_function('window.pronto', timeout=30000); p.wait_for_function("window.U===undefined||true"); p.wait_for_function("Hs.menus.length>=3&&Object.keys(Hs.ferramentas).length>=2", timeout=15000)
    js = p.evaluate; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png'); espera = p.wait_for_timeout
    js("window.IT=e=>[...itens().values()].find(i=>i.etq===e);window.FI=e=>(IT(e).meta||{})['br.almasimpuras/ficha'];window.EFS=()=>Hs.locais.filter(i=>i.type==='EFFECT')")
    tela = lambda e: js("e=>naTela(IT(e).x,IT(e).y)", e); P = p.frame_locator('.xjan.pop iframe'); M = p.frame_locator('#ms-x iframe:not([hidden])')
    def arrasta(a, z, passos=6): p.mouse.move(*a); p.mouse.down(); p.mouse.move(*z, steps=passos); p.mouse.up(); espera(230)
    js("U.doca=false;docaUi();cam().z=.8;cam().x=IT('Caelrion').x+150;cam().y=IT('Caelrion').y+150;suja()")
    # ficha no token
    p.mouse.click(*tela('Caelrion')); p.click('#menusel [data-a=lado]'); p.click(f'[data-xmenu="{F}ativar"]'); p.wait_for_function("Hs.locais.length>=5"); espera(500)
    confere('ativar põe a ficha no token e as barras aparecem', js("FI('Caelrion').pv===10&&EFS().length>=2&&V.locais>=5"), js("[Hs.locais.length,V.locais]")); M.locator('input[data-k=pv]').wait_for(state='visible'); confere('o painel abre no menu do token, sem a parte de dano e cura', M.locator('[data-a=dano]').is_hidden() and M.locator('.qtd2').is_hidden())
    def pv(v): M.locator('input[data-k=pv]').click(); p.keyboard.type(v); p.keyboard.press('Enter')
    pv('-1'); espera(900); confere('tocar no PV e escrever −1 desce o PV e a barra', js("FI('Caelrion').pv===9&&Math.abs(EFS().find(i=>i.id.endsWith(':pv:f')).uniforms.find(u=>u.name==='nivel').value.x-.9)<.01"), js("FI('Caelrion').pv")); foto('ficha')
    p.keyboard.press('Control+z'); espera(700); confere('desfazer devolve o PV, mesmo com o foco no painel', js("FI('Caelrion').pv") == 10, js("FI('Caelrion').pv"))
    # parado, o mapa não desenha
    espera(900); js("window.__n=0;{const f=pinta;pinta=function(){__n++;return f.apply(this,arguments)}}"); espera(500); confere('parado, com barras no token, o mapa não fica desenhando', js('__n') <= 1, js('__n'))
    # mover: as barras acompanham
    js("window.DX=()=>{const t=IT('Caelrion'),i=Hs.locais.find(i=>i.attachedTo===t.id&&i.type==='EFFECT');return [Math.round(i.position.x-t.x),Math.round(i.position.y-t.y)]}"); d0 = js('DX()'); a = tela('Caelrion'); x0 = js("IT('Caelrion').x"); arrasta(a, [a[0] + 160, a[1] + 80]); espera(500)
    confere('barras vão junto com o token', js('DX()') == d0 and js("IT('Caelrion').x") == x0 + 200, (js('DX()'), d0)); js('desfaz()'); espera(500); confere('desfazer traz token e barras', js('DX()') == d0 and js("IT('Caelrion').x") == x0)
    # magia com mira
    js("seleciona([IT('Caelrion').id])"); p.click('[data-xacao="0"]'); P.locator('[data-aba=magias]').click(); P.locator('[data-mg="Lanças de Terra"]').first.click(); p.wait_for_function("Ferr.nome.startsWith('ext:')"); espera(500)
    p.mouse.click(*tela('Caelrion')); espera(400); p.mouse.click(*tela('Dorn')); espera(300); p.mouse.click(*tela('Eli')); espera(300); foto('mira'); txt = P.locator('body').inner_text(); confere('a mira conta os alvos tocados no mapa', '2/3' in txt, txt[:200])
    P.locator('#ok').click(); P.locator('#pagar').wait_for(state='visible'); n0 = js('Hs.locais.length'); js("window.__mx=0;window.__iv=setInterval(()=>{__mx=Math.max(__mx,Hs.locais.length)},30)"); P.locator('#pagar').click(); espera(1100); foto('magia'); espera(300)
    confere('a magia gasta o PM e desenha no mapa', js("FI('Caelrion').pm") == 4 and js('__mx') > n0, (js("FI('Caelrion').pm"), js('__mx'), n0)); confere('a mira fecha e volta ao mover', js('JAN.size') == 0 and js('Ferr.nome') == 'mover', js("[[...JAN.keys()],Ferr.nome]"))
    # área
    js("cam().z=.55;cam().x=IT('Caelrion').x+300;cam().y=IT('Caelrion').y+200;suja();E.sel.clear();mudou()"); p.click(f'[data-xferr="{F}areas"]'); espera(300); confere('as formas de área viram modos', p.locator('[data-xmodo]').count() >= 6, p.locator('[data-xmodo]').count())
    p.click(f'[data-xmodo="{F}area/circulo"]') if p.locator(f'[data-xmodo="{F}area/circulo"]').count() else p.locator('[data-xmodo]').first.click(); espera(200); n0 = js("[...itens().values()].filter(i=>i.t==='kit').length"); z = js("naTela(IT('Dorn').x+450,IT('Dorn').y+50)"); p.mouse.move(*z); espera(150); p.mouse.down(); p.mouse.move(z[0] + 60, z[1] + 5, steps=8); foto('area-previa'); p.mouse.up(); espera(900)
    k = js("[...itens().values()].filter(i=>i.t==='kit').length"); confere('a área vira item da cena', k == n0 + 1, (n0, k)); foto('area')
    p.keyboard.press('Escape'); js("ferramenta('mover')"); q = js("(()=>{const i=[...itens().values()].find(i=>i.t==='kit');return {x:i.x,y:i.y}})()"); arrasta(z, [z[0] + 55, z[1]]); espera(500); q2 = js("(()=>{const i=[...itens().values()].find(i=>i.t==='kit');return {x:i.x,y:i.y}})()"); confere('a área se arrasta como qualquer item', q2['x'] == q['x'] + 100 and q2['y'] == q['y'], (q, q2))
    p.mouse.click(z[0] + 55, z[1]); espera(150); p.keyboard.press('Delete'); espera(500); confere('apagar tira a área', js("[...itens().values()].filter(i=>i.t==='kit').length") == 0)
    # aura
    js("seleciona([IT('Eli').id])"); p.click('[data-xacao="2"]'); P.locator('[data-e=raio]').click(); P.get_by_text('Aplicar aura').click(); espera(900); confere('aura presa ao token, animada', js("!!IT('Eli').meta['br.almasimpuras/aura']&&EFS().some(i=>i.attachedTo===IT('Eli').id)&&V.anima"), js("[Object.keys(IT('Eli').meta||{}),V.anima]")); p.mouse.click(*js("naTela(IT('Dorn').x-300,IT('Dorn').y+100)")); confere('tocar no mapa fecha a janela', js("!JAN.has('acao')")); foto('aura')
    js("window.__q=0;{const f=pinta;pinta=function(){__q++;return f.apply(this,arguments)}}")
    # iniciativa
    js("U.lado=true;seleciona([IT('Caelrion').id,IT('Eli').id])"); espera(300); p.click(f'[data-xmenu="{F}ini-menu"]'); espera(400); r = [p.inner_text('#aviso.on').split('\n')[0], p.inner_text(f'[data-xmenu="{F}ini-menu"]').replace('\n', ' '), p.inner_text('.selo')]; confere('entrar na iniciativa: aviso, botão e contador', r == ['2 personagens entraram na iniciativaVer ordem', 'Iniciativa Em combate', '2'] or (r[0].startswith('2 personagens entraram') and r[1:] == ['Iniciativa Em combate', '2']), r)
    p.click(f'[data-xmenu="{F}ini-menu"]'); espera(400); r = [p.inner_text('#aviso.on'), p.inner_text(f'[data-xmenu="{F}ini-menu"]').replace('\n', ' '), p.locator('.selo').count()]; confere('sair da iniciativa: aviso, botão e contador', r[0].startswith('Iniciativa encerrada') and r[1:] == ['Iniciativa', 0], r)
    js("seleciona([IT('Caelrion').id])"); espera(700); p.click('#menusel [data-a=visao]'); r0 = p.locator('#popup').is_visible(); b0 = p.locator('#ms-x').bounding_box(); p.mouse.click(b0['x'] + 12, b0['y'] + b0['height'] - 12); espera(80); confere('tocar no painel de estatísticas só fecha a janelinha', r0 and p.locator('#popup').is_hidden() and js('JAN.size') == 0); espera(450)
    p.click('[data-xacao="0"]'); espera(300); r0 = js('JAN.size'); q = p.locator('.xjan.acao').bounding_box(); p.mouse.click(q['x'] + q['width'] + 40, 420); espera(80); confere('tocar fora, mesmo no painel, só fecha a janela da extensão', r0 == 1 and js('JAN.size') == 0, js('[...JAN.keys()]')); espera(450); js("E.sel.clear();mudou()"); q0 = js("PN.find(q=>q.tok===IT('Caelrion').id)&&1"); js("window.__q0=PN.find(q=>q.tok===IT('Caelrion').id);U.lado=true;seleciona([IT('Caelrion').id])"); confere('reabrir o painel usa o mesmo quadro, já pronto', q0 == 1 and js("!__q0.hidden&&__q0.vivo&&!document.querySelector('#ms-x').classList.contains('espera')")); js("seleciona([IT('Caelrion').id,IT('Eli').id])"); espera(200)
    p.click(f'[data-xmenu="{F}ini-menu"]'); espera(500); p.click('[data-xacao="1"]'); espera(900); txt = P.locator('body').inner_text(); confere('iniciativa pelo menu do token', 'Caelrion' in txt and 'Eli' in txt, txt[:200]); foto('iniciativa'); p.click('[data-xacao="1"]')
    confere('a iniciativa fica na cena', js("JSON.stringify(E.cena.meta||{}).includes(IT('Eli').id)"))
    # régua da extensão
    js('E.sel.clear();mudou()'); r = p.locator('#barra button').evaluate_all("l=>l.map(b=>b.dataset.xferr||b.dataset.a)"); confere('uma régua só, a nossa, depois de Mover e Selecionar área', r[1:4] == ['f-mover', 'f-area', F + 'regua'] and sum('regua' in x or 'medir' in x for x in r) == 1, r); p.keyboard.press('m'); espera(150); confere('a tecla M abre a nossa régua, com medir e mover medindo', js("Ferr.nome") == f'ext:{F}regua' and p.locator('[data-xmodo]').count() == 2); js("ferramenta('mover')"); p.click(f'[data-xferr="{F}regua"]'); espera(200); a = tela('Dorn'); p.mouse.move(*a); p.mouse.down(); p.mouse.move(a[0] + 170, a[1] + 60, steps=8); espera(250); confere('a régua da extensão mede no arraste', js("Hs.locais.some(i=>i.type==='TEXT'&&/m/.test(i.text.plainText))")); foto('regua'); p.mouse.up(); espera(400); js("ferramenta('mover')")
    # apagar o token leva os desenhos dele; cena nova começa limpa
    js("seleciona([IT('Eli').id])"); p.keyboard.press('Delete'); espera(500); confere('apagar o token leva a aura e as barras', js("!Hs.locais.some(i=>i.attachedTo&&!itens().has(i.attachedTo))")); js('desfaz()'); p.wait_for_function("EFS().some(i=>i.attachedTo===IT('Eli').id)"); confere('desfazer traz a aura de volta', True)
    js("window.__c=E.cena;abreCena(cenaVazia('Outra'))"); espera(700); confere('cena nova sem desenhos da outra', js('Hs.locais.length') == 0, js('Hs.locais.length')); js("abreCena(__c)"); p.wait_for_function("Hs.locais.length>4"); espera(700); confere('voltar à cena redesenha barras e aura', js("EFS().some(i=>i.attachedTo===IT('Eli').id)&&EFS().some(i=>i.id.endsWith(':pv:f'))"))
    js("cenaPesada()"); espera(2500); confere('cena pesada com barras e auras da extensão', js("Hs.locais.filter(i=>i.id.startsWith('br.almasimpuras/aura')).length===6&&Hs.locais.filter(i=>i.id.endsWith(':pv:f')).length===40"), js('Hs.locais.length')); foto('pesada'); js("abreCena(__c)"); p.wait_for_function("EFS().some(i=>i.attachedTo===IT('Eli').id)")
    # jogador
    js("trocaPapel()" if js("typeof trocaPapel==='function'") else "E.papel='jogador';document.body.classList.add('jogador');mudou()"); js("cam().z=.8;cam().x=IT('Caelrion').x+150;cam().y=IT('Caelrion').y+100;seleciona([IT('Caelrion').id])"); espera(900); confere('jogador não recebe os botões do mestre no menu', p.locator(f'[data-xmenu="{F}ativar"]').count() == 0 and p.locator('#ms-b [data-a=apaga]').count() == 0); foto('jogador')
    # celular
    js("E.papel='mestre';document.body.classList.remove('jogador');mudou()"); p.set_viewport_size({'width': 390, 'height': 780}); js("cam().x=IT('Caelrion').x;cam().y=IT('Caelrion').y+250;suja()"); espera(900); foto('celular')
    fora = js("[...document.querySelectorAll('.pilula:not([hidden]),#doca')].filter(e=>e.offsetWidth&&!(e.id==='doca'&&document.body.classList.contains('com-sel'))).map(e=>[e.id,e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1).map(x=>x[0])"); confere('no celular nada sai da tela', fora == [], fora)
    js('U.lado=true;menuSel()'); M.locator('input[data-k=pv]').wait_for(state='visible'); espera(300); pv('+1'); espera(200); p.locator('[data-xacao="2"]').tap(); espera(700); foto('celular-aura'); confere('no celular a janela cabe', js("(()=>{const r=JAN.get('acao').q.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"))
    # gravação: ficha, aura, iniciativa e imagem posta pela extensão voltam ao abrir de novo
    js("E.sel.clear();fechaJan('acao');mudou();Hs.adiciona('itens',[{id:'esp',type:'IMAGE',name:'Espírito',layer:'CHARACTER',position:{x:0,y:0},rotation:0,scale:{x:1,y:1},visible:true,zIndex:9,metadata:{},image:{url:new URL('ext/espirito.png',location.href).href,width:300,height:300,mime:'image/png'},grid:{dpi:300,offset:{x:150,y:150}}}])"); espera(1300)
    p.reload(); p.wait_for_function('window.pronto', timeout=30000); p.wait_for_function("Hs.locais.some(i=>i.id.startsWith('br.almasimpuras/aura'))", timeout=15000); js("textura('url:'+new URL('ext/espirito.png',location.href).href)"); espera(900)
    confere('fechar e abrir mantém ficha, aura, iniciativa e imagem', js("(()=>{const t=e=>[...itens().values()].find(i=>i.etq===e),i=itens().get('esp');return t('Caelrion').meta['br.almasimpuras/ficha'].pm===4&&!!t('Eli').meta['br.almasimpuras/aura']&&JSON.stringify(E.cena.meta).includes(t('Caelrion').id)&&!!textura(i.im)&&kitDe(i).image.url.endsWith('espirito.png')})()"), js("(()=>{const t=e=>[...itens().values()].find(i=>i.etq===e),i=itens().get('esp');return [t('Caelrion').meta['br.almasimpuras/ficha'].pm,Object.keys(t('Eli').meta||{}),Object.keys(E.cena.meta||{}),i&&i.im,i&&i.pxi,!!textura(i.im),kitDe(i).image.url,JSON.stringify(E.cena.meta).slice(0,300),t('Caelrion').id,V.w]})()"))
    # luz ligada: barras e auras de quem o grupo não vê não aparecem ao jogador, e a extensão nem fica sabendo das paredes
    p.set_viewport_size({'width': 1280, 'height': 800}); espera(300); js("cenaEscura()"); espera(700); js("U.doca=false;docaUi();window.T2=n=>[...itens().values()].find(i=>i.etq===n)")
    for n in ['Dorn', 'Bandido 1', 'Bandido 2']: js("n=>{U.lado=true;seleciona([T2(n).id])}", n); espera(150); p.click(f'[data-xmenu="{F}ativar"]'); p.wait_for_function("n=>Hs.locais.some(i=>i.attachedTo===T2(n).id)", arg=n)
    espera(500); js("E.sel.clear();mudou()"); foto('luz-mestre'); L = "n=>Hs.locais.filter(i=>i.attachedTo===T2(n).id).map(localEscondido)"; confere('mestre vê as barras de todos no escuro', not any(js(L, 'Bandido 2'))); p.click('[data-a=papel]'); espera(900); foto('luz-jogador')
    r = [js(L, n) for n in ['Dorn', 'Bandido 1', 'Bandido 2']]; confere('jogador: barras só de quem está à vista', r[0] and not any(r[0]) and all(r[2]), r)
    confere('paredes e luzes não chegam à extensão', js("(()=>{const k=ordenados().filter(daParede).length;return k>30&&Hs.itens.length===itens().size-k})()")); confere('ativar a ficha não tira a visão nem a luz do token', js("T2('Dorn').visao?.esc===12&&!!T2('Dorn').meta&&!!T2('Amalia').luz"))
    # painel do turno: arrastar com o dedo, numa tela de celular
    js("E.papel='mestre';mudou()"); p.set_viewport_size({'width': 412, 'height': 800}); espera(300); js("E.cena.meta={...E.cena.meta,'br.almasimpuras/ini':{lista:[{id:'a',tok:T2('Dorn').id,n:'Dorn',v:15},{id:'b',tok:T2('Bandido 1').id,n:'Bandido 1',v:9}],rod:1,vez:0,on:true}};Hs.emite('cena',Hs.cena)")
    TJ = "[...JAN.keys()].find(k=>k.endsWith('/turno'))"; p.wait_for_function(f"!!{TJ}"); espera(900); R = lambda: js(f"(()=>{{const r=JAN.get({TJ}).q.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)}})()"); r0 = R(); foto('turno-antes')
    cd = c.new_cdp_session(p); dedo = lambda t, *q: cd.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y, 'id': 1} for x, y in q]}); X, Y = r0[0] + 90, r0[1] + 24
    dedo('touchStart', (X, Y)); espera(120)
    for k in range(1, 9): dedo('touchMove', (X + k * 8, Y + k * 60)); espera(40)
    espera(400); foto('turno-guia'); PX = lambda x, y: Image.open(io.BytesIO(p.screenshot())).convert('RGB').getpixel((x, y)); confere('a guia deixa ver o mapa', PX(300, 200) != (13, 6, 8) and sum(PX(100, 430)) > 200, (PX(300, 200), PX(100, 430))); G = [f for f in p.frames if 'guia=1' in f.url]; confere('dedo: a guia aparece enquanto arrasta', len(G) == 1 and G[0].evaluate("document.querySelector('.tn-guia').style.transform") == f'translate({r0[0] + 64}px, {min(r0[1] + 480, 800 - (r0[3] - r0[1]))}px)', [f.url for f in p.frames][-2:])
    dedo('touchEnd'); espera(900); r1 = R(); foto('turno-depois'); confere('dedo: o painel fica onde foi solto e a guia some', r1[0] == r0[0] + 64 and r1[1] > 400 and r1[3] <= 800 and js("JAN.size") == 1, (r0, r1))
    T = [f for f in p.frames if 'turno.html' in f.url][0]; T.click('[data-ta=mini]'); espera(500); r2 = R(); confere('embaixo, recolher mantém a base no lugar', r2[3] == r1[3] and r2[1] > r1[1], (r1, r2)); T = [f for f in p.frames if 'turno.html' in f.url][0]; T.click('[data-ta=mini]'); espera(500); confere('e abrir cresce para cima, sem sair da tela', R() == r1, (R(), r1))
    b.close()
print('OK · extensão no mapa próprio' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
