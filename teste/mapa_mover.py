"""Mapa próprio: Tokens do APP em mais de uma categoria e a animação simples de mover um token (ergue, balança, pousa). Só o desenho muda.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. Argumento opcional: pasta das fotos."""
from playwright.sync_api import sync_playwright
import functools, http.server, sys, threading
falhas = []; FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for cel in (False, True):
        q0 = 'celular' if cel else 'computador'; c = b.new_context(viewport={'width': 390, 'height': 844} if cel else {'width': 1280, 'height': 800}, has_touch=cel, is_mobile=cel); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout; ok = lambda n, v, e='': confere(f'{q0}: {n}', v, e)
        foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/mv-{q0}-{n}.png')
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
        p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(500)
        js("(()=>{const e=[...E.imagens.values()].find(e=>e.camada==='personagem'&&!e.app);for(const [id,nome] of [['app:z1','Lobo da Ayla'],['app:z2','Ayla']])registraImagem({...e,id,nome,etq:nome,fixa:undefined,pasta:undefined,criada:1,app:{fid:id,uid:'u',tipo:0,camp:'',pasta:'',det:''},x:{id,f:{nome},cls:[]}},true)})();AC.abertas.clear();U.aba='personagem';U.doca=true;docaUi()")
        abas = lambda id: js("id=>CATS.filter(k=>{const t=[];const v=p=>{t.push(...p.itens);p.filhos.forEach(v)};arvore(k).P.forEach(v);return t.some(e=>e.id===id)})", id)
        ok('sem escolher, fica só em Personagens', abas('app:z1') == ['personagem'], abas('app:z1'))
        js("gerente('personagem')"); esp(400); p.click('[data-gcat="app:z1"]'); esp(250); foto('categorias'); p.click('[data-cat=montaria]'); p.click('[data-cat=objeto]'); p.click('.pergunta #pk'); esp(400); foto('gerente')
        ok('fica em três categorias', abas('app:z1') == ['personagem', 'objeto', 'montaria'], abas('app:z1')); ok('o outro não muda', abas('app:z2') == ['personagem'])
        p.click('[data-gaba=montaria]'); esp(400); ok('aparece em Montarias no gerenciador', js("!!document.querySelector('[data-gim=\"app:z1\"]')")); p.click('[data-gcat="app:z1"]'); esp(250)
        for k in ('personagem', 'objeto', 'montaria'): p.click(f'[data-cat={k}]')
        ok('nunca fica sem nenhuma', js("document.querySelectorAll('.cats .on').length") == 1); p.click('.pergunta [data-fecha]'); js('fechaGer()'); esp(300)
        js("U.aba='montaria';AC.abertas.add('app');docaUi()"); esp(500); foto('doca'); n = js('itens().size'); p.click('#doca [data-im="app:z1"]'); esp(300); i = js("[...itens().values()].at(-1)"); ok('da aba Montarias entra como montaria', js('itens().size') == n + 1 and i['im'] == 'app:z1' and i['camada'] == 'montaria', i)
        js("U.aba='personagem';docaUi()"); esp(400); p.click('#doca [data-im="app:z1"]'); esp(300); ok('da aba Personagens entra como personagem', js("[...itens().values()].at(-1).camada") == 'personagem')
        js("(()=>{const e=E.imagens.get('app:z1');registraImagem({...e,v:'novo',app:{...e.app}},true)})()"); ok('a escolha fica quando a ficha muda', abas('app:z1') == ['personagem', 'objeto', 'montaria'])
        # mover
        js("U.doca=false;docaUi();E.sel.clear();mudou();document.querySelectorAll('#aviso').forEach(a=>a.classList.remove('on'))"); id = js("(()=>{const i=[...itens().values()].at(-1);cam().z=.6;cam().x=i.x;cam().y=i.y;muda([i.id],()=>({r:0}));suja();return i.id})()"); esp(1100)
        ok('parado, nada se move', js('LEV.size') == 0); at = js("id=>{const i=itens().get(id);return naTela(i.x,i.y)}", id); de = js("id=>{const i=itens().get(id);return[i.x,i.y,i.w,i.s,i.r]}", id)
        js("id=>{window.VIU=[];(function f(){const l=LEV.get(id);if(l)VIU.push([l.h,l.g,l.p,l.leva]);window.RF=requestAnimationFrame(f)})()}", id)
        if cel: s = c.new_cdp_session(p); T = lambda t, x=0, y=0: s.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y, 'id': 1}]})
        T0 = (lambda x, y: T('touchStart', x, y)) if cel else (lambda x, y: (p.mouse.move(x, y), p.mouse.down())); T1 = (lambda x, y: T('touchMove', x, y)) if cel else (lambda x, y: p.mouse.move(x, y)); T2 = (lambda: T('touchEnd')) if cel else (lambda: p.mouse.up())
        T0(*at)
        for k in range(1, 13): T1(at[0] + k * 9, at[1] + k * 2); esp(16)
        foto('levando'); m = js('VIU.slice()'); ok('ergue ao ser levado', m and max(v[0] for v in m) > .5, m[-3:]); ok('balança para o lado do movimento, de leve', .005 < max(v[1] for v in m) <= .2, max([v[1] for v in m] or [0]))
        esp(500); ok('parado na mão, continua erguido e reto', js("id=>{const l=LEV.get(id);return !!l&&l.h>.9&&Math.abs(l.g)<.02}", id), js("id=>LEV.get(id)", id)); T2(); esp(90); foto('pouso'); esp(900)
        fim = js("id=>{const i=itens().get(id);return[i.x,i.y,i.w,i.s,i.r]}", id); ok('pousa e termina', js('LEV.size') == 0 and js('VIU.some(v=>v[2]>0)')); ok('só a posição mudou', fim[2:] == de[2:] and fim[0] > de[0], [de, fim]); js('cancelAnimationFrame(RF)')
        js('desfaz()'); esp(300); ok('desfazer devolve ao lugar', js("id=>{const i=itens().get(id);return[i.x,i.y]}", id) == de[:2])
        js("id=>{ligaGestos(false);const i=itens().get(id);E.arrasto=new Map([[id,{x:i.x+50,y:i.y}]]);pinta(performance.now())}", id); ok('com as animações desligadas, move sem gesto', js('LEV.size') == 0); js("E.arrasto=null;ligaGestos(true);suja()"); c.close()
    b.close()
print('OK · mover e categorias' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
