"""Mapa próprio, outros sistemas: sala "Novo" (barras, contadores, efeitos, iniciativa), diagonal, máximo e mínimo dos dados. Uso: python3 teste/mapa_sistema.py [pasta das fotos]"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ = Path(__file__).resolve().parent.parent / 'mapa'; FOTOS = Path(sys.argv[1]) if len(sys.argv) > 1 else None; falhas = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def confere(n, ok, x=''):
    print(('ok    ' if ok else 'FALHA ') + n, '' if ok else x); falhas.extend([] if ok else [n])
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); erros = []
    p = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTOS else 1).new_page(); p.set_default_timeout(9000); js = p.evaluate; esp = p.wait_for_timeout
    p.on('pageerror', lambda e: erros.append(str(e)[:300])); p.on('console', lambda m: m.type == 'error' and erros.append(m.text[:200]))
    foto = lambda n: FOTOS and p.screenshot(path=str(FOTOS / f'sis-{n}.png'))
    f = lambda i='L': js(f'fichaG(itens().get({i}))')
    def toca(i): q = js(f"()=>{{const i=itens().get({i}),c=cam();return [V.w/2+(i.x-c.x)*c.z,V.h/2+(i.y-c.y)*c.z]}}"); p.touchscreen.tap(*q); esp(700)
    def painel(): js('seleciona([L])'); esp(150); p.tap('#menusel [data-a=lado]') if not js('U.lado') else None; p.wait_for_selector('#ms-g')
    p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html'); p.wait_for_function('window.pronto', timeout=40000); esp(400)
    # criação: Almas já vem marcada; Outros sistemas mostra Novo e a diagonal
    p.tap('[data-i=nova]'); confere('Almas Impuras vem marcada', p.get_attribute('[data-sis=almas]', 'aria-pressed') == 'true' and p.locator('#soutro').is_hidden()); p.fill('#snome', 'Mesa genérica'); p.tap('[data-sis=outro]')
    confere('Novo vem marcado, com a diagonal alternativa', p.locator('[data-sis2]').count() == 2 and p.get_attribute('[data-sis2=novo]', 'aria-pressed') == 'true' and p.get_attribute('[data-sdiag=alt]', 'aria-pressed') == 'true'); esp(450); foto('criar'); p.tap('[data-sdiag=tab]'); p.tap('#sok'); p.wait_for_function('U.ext&&Hs.catalogo'); esp(600)
    confere('a sala guarda sistema e diagonal', js('[E.sala.sistema,E.sala.diag,diagAtual(),textoDist(casasEntre([0,0],[300,300]))]') == ['novo', 'tab', 'tab', '4,5 m'], js('[E.sala.sistema,E.sala.diag,diagAtual(),textoDist(casasEntre([0,0],[300,300]))]'))
    confere('nada de Almas Impuras na tela', not js("/Tokens do APP|Almas|Caelrion|Amalia/i.test($('#doca').innerText)") and p.locator('#topo [data-x], [data-a=conta]').count() == 0 and js("ACOES.length") == 1)
    # ferramentas
    confere('Mover sem barra de modos; área na barra da direita', p.locator('#modos').is_hidden() and p.locator('#barra [data-f=area], #barra [data-a="f-area"]').count() == 1 and p.locator('[data-a=encaixe], [data-a=m-mao]').count() == 0, js("$('#barra').innerHTML.slice(0,400)"))
    # diagonal na janela da grade
    p.tap('#doca [data-a=grade]'); confere('só as duas diagonais', p.locator('[data-diag]').all_inner_texts() == ['Diagonal Alternativa\nAIMP 2e e D&D 3.5e', 'Tabuleiro\nD&D 5e'], p.locator('[data-diag]').all_inner_texts()); p.locator('[data-diag=alt]').scroll_into_view_if_needed(); foto('grade'); p.tap('[data-diag=alt]')
    confere('trocar a diagonal muda a conta', js("[textoDist(casasEntre([0,0],[300,300])),Hs.medida(3,3),Hs.medida(5,2)]") == ['6 m', 4, 6]); js('fechaPopups()'); esp(450)
    # painel do token
    js("()=>{solte(E.imagens.get('d-masmorra'),0,0);solte(E.imagens.get('d-Lobo'),-950,-550);solte(E.imagens.get('d-Bandido'),-750,-350);const l=[...itens().values()].filter(i=>i.camada==='personagem');cam().z=.9;cam().x=-780;cam().y=-350;suja();window.L=l[0].id;window.B=l[1].id}"); esp(300); painel()
    confere('token novo entra em branco', 'em branco' in p.inner_text('#ms-g')); p.tap('[data-g1=novo][data-k=b]'); p.fill('#gnome', 'Vida'); p.fill('#gm', '30'); p.tap('#gok'); esp(200); p.tap('[data-g1=novo][data-k=c]'); p.fill('#gnome', 'Energia'); p.fill('#gv', '3'); p.tap('#gok'); esp(200)
    confere('barra e contador criados', [(x['n'], x['v']) for x in f()['b'] + f()['c']] == [('Vida', 30), ('Energia', 3)], f())
    p.fill('[data-gv] >> nth=0', '-8'); p.press('[data-gv] >> nth=0', 'Enter'); esp(100); v1 = f()['b'][0]['v']; p.fill('[data-gv] >> nth=0', '99'); p.press('[data-gv] >> nth=0', 'Enter'); esp(100); v2 = f()['b'][0]['v']; p.fill('[data-gv] >> nth=0', '12'); p.press('[data-gv] >> nth=0', 'Enter'); esp(100); p.tap('[data-g1=mais] >> nth=0'); esp(100)
    confere('−8 tira, 99 para no máximo, 12 vale 12, + soma', [v1, v2, f()['b'][0]['v']] == [22, 30, 13], [v1, v2, f()['b'][0]['v']]); js('desfaz()'); confere('desfazer volta o valor', f()['b'][0]['v'] == 12); painel()
    p.tap('[data-g1=novo][data-k=e]'); p.fill('#gnome', 'Bola de fogo'); p.select_option('#ga', 'outro'); p.select_option('#gg', label='Energia'); p.select_option('#gd', 'r'); p.fill('#gdr', '2'); p.select_option('#gn', 'chamas'); cam = js('[cam().x,cam().y]'); p.locator('#gtesta').scroll_into_view_if_needed(); p.tap('#gtesta'); esp(900); foto('previa'); esp(2900)
    confere('a prévia não gasta nada e devolve a câmera', js('[cam().x,cam().y]') == cam and not f()['a'] and p.locator('#gok').is_visible()); p.tap('#gok'); esp(300); foto('painel')
    p.tap('[data-g1=usa]'); esp(450); confere('pede o alvo e recolhe as barras', p.locator('#mira').is_visible() and js("getComputedStyle($('#barra')).pointerEvents") == 'none'); foto('mira'); toca('B'); foto('usa')
    confere('gasta de quem usou e dura no alvo', f()['c'][0]['v'] == 2 and [(a['n'], a['r']) for a in f('B')['a']] == [('Bola de fogo', 2)] and js("Ferr.nome") == 'mover' and p.locator('#mira').is_hidden(), [f(), f('B')])
    js("mudaG(L,f=>{f.c[0].v=0})"); painel(); p.tap('[data-g1=usa]'); esp(100); confere('sem recurso não usa', js('!MIRA.f') and 'precisa de 1' in p.inner_text('#aviso')); foto('dura')
    # modelo da sala
    p.locator('[data-g1=guarda]').scroll_into_view_if_needed(); p.tap('[data-g1=guarda]'); js("()=>{solte(E.imagens.get('d-Lobo'),-350,-150);window.N=[...itens().values()].filter(i=>i.camada==='personagem').pop().id}"); confere('token novo entra com o modelo', [x['n'] for x in f('N')['b'] + f('N')['c'] + f('N')['e']] == ['Vida', 'Energia', 'Bola de fogo'] and f('N')['b'][0]['v'] == 30, f('N')); js('desfaz()')
    # iniciativa digitada
    js('seleciona([]);U.lado=false'); esp(450); p.tap('[data-a=ordem]'); p.tap('[data-od=todos]'); esp(100); confere('iniciativa entra vazia, sem sorteio', js("ordemG().l.map(x=>x.v)") == [None, None])
    p.fill('[data-ov] >> nth=1', '18'); p.press('[data-ov] >> nth=1', 'Tab'); esp(100); p.fill('[data-ov] >> nth=1', '9'); p.press('[data-ov] >> nth=1', 'Tab'); esp(100); confere('ordena pelo total digitado', js("ordemG().l.map(x=>[x.n,x.v])") == [['Bandido', 18], ['Lobo', 9]], js("ordemG().l"))
    r = lambda: (js("[ordemG().rod,ordemG().l[ordemG().vez].n]"), [a['r'] for a in f('B')['a']]); p.tap('[data-od=prox]'); a = r(); p.tap('[data-od=prox]'); p.tap('[data-od=prox]'); c = r(); foto('ordem'); p.tap('[data-od=prox]'); p.tap('[data-od=prox]'); d = r()
    confere('rodadas passam na vez do alvo e o efeito acaba', a == ([1, 'Bandido'], [2]) and c == ([2, 'Bandido'], [1]) and d == ([3, 'Bandido'], []), [a, c, d]); js('fechaPopups()'); esp(700); foto('vez')
    # dados: a sala escolhe, dado por dado, o que é bom
    p.tap('[data-a=dados]'); p.wait_for_selector('#dadoscol'); js('motorDados()'); p.wait_for_function('!!Mz()', timeout=20000); p.tap('[data-dz=ajuste]'); p.wait_for_selector('[data-dreage="6"]'); p.select_option('[data-dreage="6"]', 'min'); p.select_option('[data-dreage="8"]', 'nada'); p.locator('[data-dreage="6"]').scroll_into_view_if_needed(); foto('ajuste'); js('fechaPopups()')
    confere('reação por dado', js("[reacao(20,20),reacao(20,1),reacao(6,1),reacao(6,6),reacao(8,8),reacao(8,1),reacao(12,5)]") == ['bom', 'ruim', 'bom', 'ruim', '', '', '']); js("U.doca=0;$('#doca').hidden=true")
    js("()=>{const v={20:20,12:1,6:1,10:5};Dados3D.mesa.sorteia=n=>v[n];window.K=0;const u=performance.now.bind(performance);window.rolou=rolaTermos([{n:1,l:20,s:1},{n:1,l:12,s:1},{n:1,l:6,s:1},{n:1,l:10,s:1}],0);const a=setInterval(()=>{if(Dados3D.mesa.naMesa()&&!Dados3D.mesa.ocupado){clearInterval(a);const z=u();window.QT=0;performance.now=()=>z+QT;K=1}},4)}"); p.wait_for_function('window.K', timeout=60000)
    confere('o 20 natural vale 20 fora de Almas Impuras', js('ROL[0].total') == 27, js('ROL[0].total'))
    for t in (130, 420, 900): js(f'QT={t}'); esp(500); foto(f'dado{t}')
    js('QT=3000'); esp(500); foto('dado-fim'); confere('os dados voltam ao lugar', js('Dados3D.mesa.naMesa()') == 4); js("delete performance.now")
    # volta: sala de Almas continua inteira
    js("saiSala()"); esp(500); confere('o cartão diz que é outro sistema', 'Outro sistema' in js("document.body.innerText")); p.tap('[data-i=nova]'); p.fill('#snome', 'Almas'); p.tap('#sok'); p.wait_for_function('U.ext&&ACOES.length>1', timeout=30000); confere('sala de Almas: extensão, regra do 20 e diagonal alternativa', js("[geral(),diagAtual(),reacao(6,6)]") == [False, 'alt', 'bom'] and p.locator('#mira').is_hidden()); esp(300)
    confere('sem erros na página', not erros, erros); b.close()
print('\nFALHAS: ' + ', '.join(falhas) if falhas else '\ntudo certo'); sys.exit(bool(falhas))
