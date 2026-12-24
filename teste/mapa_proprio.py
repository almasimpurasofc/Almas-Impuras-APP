"""Mapa próprio (mapa/): gestos com mouse e com dedos, ferramentas, névoa, desfazer, cenas gravadas e desempenho em repouso."""
from playwright.sync_api import sync_playwright
import io, json, sys
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True); p = c.new_page(); p.set_default_timeout(6000)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300]))
    p.route('**/*', lambda r: r.fulfill(path='mapa/teste.html') if r.request.url == 'https://teste.local/' else r.abort())
    def abre(): p.goto('about:blank'); p.goto('https://teste.local/#sala'); p.wait_for_function('window.pronto', timeout=30000); p.wait_for_timeout(300)
    abre(); foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    js = p.evaluate; tela = lambda x, y: js("([x,y])=>naTela(x,y)", [x, y])
    item = lambda et: js("e=>{const i=[...itens().values()].find(i=>i.etq===e||i.nome===e);return i&&{...i}}", et); conta = lambda t: js("t=>[...itens().values()].filter(i=>i.t===t).length", t)
    def arrasta(a, z, passos=6, botao='left'): p.mouse.move(*a); p.mouse.down(button=botao); p.mouse.move(*z, steps=passos); p.mouse.up(button=botao); p.wait_for_timeout(230)   # 120 ms para assentar na casa
    # mover com encaixe, menu, desfazer
    js("cam().z=.5;cam().x=0;cam().y=0;U.doca=false;docaUi();suja()"); i = item('Caelrion'); a = tela(i['x'], i['y']); p.mouse.move(*a); p.mouse.down(); p.mouse.move(a[0] + 159, a[1] + 45, steps=6); p.wait_for_timeout(120)
    livre = js("[...E.arrasto.values()].map(v=>[Math.round(v.x),Math.round(v.y)])[0]"); foto('arrastando'); confere('segurando, a doca some e nada abre', p.locator('#menusel').is_hidden() and js("document.body.classList.contains('arrastando')"))
    confere('segurando, o token segue o dedo sem pular de casa', livre == [round(i['x'] + 318), round(i['y'] + 90)], (livre, i['x'], i['y'])); p.mouse.up(); p.wait_for_timeout(230); n = item('Caelrion')
    confere('arrastar encaixa na casa', (n['x'] - i['x'], n['y'] - i['y']) == (300, 100), (n['x'] - i['x'], n['y'] - i['y'])); confere('soltar não abre as estatísticas', p.locator('#menusel').is_hidden() and js('E.sel.size') == 0, js('E.sel.size')); p.mouse.click(*tela(n['x'], n['y'])); p.wait_for_timeout(80); confere('um toque abre o menu', p.locator('#menusel').is_visible())
    p.keyboard.press('Control+z'); confere('desfazer volta o token', item('Caelrion')['x'] == i['x']); p.keyboard.press('Control+y'); confere('refazer leva de novo', item('Caelrion')['x'] == n['x'])
    p.keyboard.down('Control'); a = tela(n['x'], n['y']); p.mouse.move(*a); p.mouse.down(); p.mouse.move(a[0] + 13, a[1] + 7, steps=4); p.mouse.up(); p.wait_for_timeout(200); p.keyboard.up('Control'); m = item('Caelrion'); confere('com Ctrl, o movimento é livre', m['x'] - n['x'] not in (0, 100) and m['x'] != n['x'], m['x'] - n['x']); js('desfaz()')
    # ímã: gruda no centro e no cruzamento; longe dos dois, fica onde foi solto
    def leva(dx, dy): o = item('Caelrion'); a = tela(o['x'], o['y']); arrasta(a, [a[0] + dx * 50, a[1] + dy * 50]); f = item('Caelrion'); js('desfaz()'); return round((f['x'] - o['x']) / 100, 2), round((f['y'] - o['y']) / 100, 2)
    q = [leva(1.16, .1), leva(1.4, .56), leva(1.5, .04), leva(1.3, .2)]; confere('ímã: centro, cruzamento, meio da linha solto e longe solto', q == [(1, 0), (1.5, .5), (1.5, .04), (1.3, .2)], q)
    ima = lambda: (p.click('#doca [data-a=grade]'), p.click('#popup [data-g=encaixe]'), js('fechaPopups()'), p.wait_for_timeout(450)); ima(); av = p.inner_text('#aviso'); q = leva(1.16, .1); confere('ímã desligado: fica onde foi solto, e o mapa avisa', q == (1.16, .1) and 'desligado' in av and p.locator('[data-a=encaixe]').count() == 0, (q, av)); ima()
    # câmera
    z = js('cam().x'); arrasta(tela(-250, 350), [tela(-250, 350)[0] + 100, tela(-250, 350)[1]]); confere('arrastar o vazio move o mapa', abs(js('cam().x') - z + 200) < 1, js('cam().x') - z)
    pt = [300, 300]; w = js("([x,y])=>daTela(x,y)", pt); p.mouse.move(*pt); p.mouse.wheel(0, -200); p.wait_for_timeout(80); w2 = js("([x,y])=>daTela(x,y)", pt); confere('a roda aproxima no ponteiro', js('cam().z') > .5 and abs(w[0] - w2[0]) < .1, (w, w2)); js("cam().z=.4;cam().x=0;cam().y=0;suja()")
    # girar e redimensionar
    js("E.sel.clear();seleciona([[...itens().values()].find(i=>i.etq==='Dorn').id])"); g = js("(()=>{const i=itens().get([...E.sel][0]),a=alcas(i);return {i,g:naTela(...a.gira),c:naTela(...a.cantos[2]),o:naTela(i.x,i.y)}})()")
    arrasta(g['g'], [g['o'][0] + 60, g['o'][1]]); confere('alça gira 90°', abs(item('Dorn')['r'] - 1.5708) < .01, item('Dorn')['r']); js('desfaz()'); js("seleciona([[...itens().values()].find(i=>i.etq==='Dorn').id])")
    arrasta(g['c'], [g['o'][0] + (g['c'][0] - g['o'][0]) * 2, g['o'][1] + (g['c'][1] - g['o'][1]) * 2]); confere('alça aumenta para 2 casas', item('Dorn')['s'] == 2, item('Dorn')['s']); js('desfaz()')
    # seleção em área, duplicar, apagar
    p.click('#barra [data-a=f-area], #barra [data-f=area]'); a, z = tela(-1450, -650), tela(-500, -100); arrasta(a, z); q = js('E.sel.size'); confere('seleção em área pega os tokens e não o mapa travado', q >= 4 and js("[...E.sel].every(i=>itens().get(i).camada!=='mapa')"), q)
    n0 = js('itens().size'); p.click('[data-a=dup]'); confere('duplicar', js('itens().size') == n0 + q); p.keyboard.press('Delete'); confere('apagar', js('itens().size') == n0); p.keyboard.press('v')
    # montaria e acessório andam junto
    js("""(()=>{const c=[...itens().values()].find(i=>i.etq==='Eli');poe([coloca('d-cavalo',c.x,c.y),coloca('d-escudo',c.x+10,c.y+10)]);E.sel.clear();mudou()})()"""); e = item('Escudo'); el = item('Eli'); a = tela(e['x'], e['y']); arrasta(a, [a[0] + 9, a[1] + 9]); confere('acessório solto no personagem fica preso', item('Escudo').get('preso') in (el['id'],), item('Escudo').get('preso'))
    js("E.sel.clear();mudou()"); cv = item('Cavalo'); a = tela(cv['x'], cv['y'] + 71); arrasta(a, [a[0] + 116, a[1]]); d = lambda n, o: round(item(n)['x'] - o['x']); confere('montaria leva quem está em cima', d('Eli', el) == d('Cavalo', cv) == 300 and item('Cavalo')['y'] == cv['y'], (d('Eli', el), d('Cavalo', cv)))
    # travado: toque não pega, botão direito pega
    a = tela(100, -750); p.mouse.click(*a); confere('mapa travado não é pego com um toque', js('E.sel.size') == 0); p.mouse.click(*a, button='right'); confere('botão direito pega o travado', js("[...E.sel].map(i=>itens().get(i).camada)") == ['mapa']); js("E.sel.clear();mudou()")
    # régua
    confere('distância com a diagonal alternativa, já marcada', js('textoDist(casasEntre([-150,-150],[250,150]))') == '7,5 m')
    confere('tabuleiro, medida antiga de cena guardada e hexágono', js("""(()=>{const g=E.cena.grade,r=[];for(const m of [{diag:'tab'},{medida:'euclidiana'}]){E.cena.grade={...g,...m};r.push(textoDist(casasEntre([0,0],[300,400])))}E.cena.grade={...g,tipo:'hexv'};r.push(casasEntre(hexCentro(0,0,'hexv'),hexCentro(2,1,'hexv')));E.cena.grade=g;return r})()""") == ['6 m', '7,5 m', 3])
    # desenho
    p.keyboard.press('d'); n0 = conta('des')
    for t in ['livre', 'linha', 'ret', 'circ', 'tri', 'hex']: p.click(f'[data-a=m-{t}]'); arrasta(tela(-250, 100), tela(150, 300), 10)
    confere('seis formas de desenho', conta('des') == n0 + 6, conta('des') - n0)
    p.click('[data-a=m-pol]')
    for q in [(-1400, 100), (-1000, 100), (-1000, 350), (-1200, 200)]: p.mouse.click(*tela(*q))
    p.mouse.click(*tela(-1400, 100)); confere('polígono fecha no primeiro ponto', conta('des') == n0 + 7 and js("Ferr.pol") is None); foto('desenho')
    p.click('[data-a=m-apagar]'); p.mouse.click(*tela(-1000, 200)); confere('borracha apaga o desenho tocado', conta('des') == n0 + 6, conta('des'))
    # névoa
    PX = """([x,y])=>{pinta(performance.now());const q=naTela(x,y),d=new Uint8Array(4);gl.readPixels(Math.round(q[0]*V.esc),tela.height-Math.round(q[1]*V.esc),1,1,gl.RGBA,gl.UNSIGNED_BYTE,d);return [...d].slice(0,3)}"""
    p.keyboard.press('f'); p.click('[data-a=cheia]'); arrasta(tela(-300, 0), tela(500, 800), 5); confere('retângulo de revelar', conta('nev') == 1)
    p.click('[data-a=papel]'); dentro, fora = js(PX, [120, 520]), js(PX, [-1050, -700]); confere('jogador vê só o que foi revelado', fora == [11, 7, 8] and sum(dentro) > 60, (dentro, fora)); foto('nevoa')
    confere('jogador não tem a névoa nem a doca', p.locator('#barra [data-a=f-nevoa]').is_hidden() and p.locator('#doca').is_hidden()); p.click('[data-a=papel]')
    p.keyboard.press('f'); p.click('[data-a=corte]'); p.click('[data-a=m-circ]'); arrasta(tela(120, 520), tela(220, 520)); p.click('[data-a=papel]'); confere('cobrir de novo por cima', js(PX, [120, 520]) == [11, 7, 8], js(PX, [120, 520])); p.click('[data-a=papel]'); js("E.cena.nevoaCheia=false;tira([...itens().values()].filter(i=>i.t==='nev').map(i=>i.id))")
    # texto, etiqueta, aura, camada, esconder
    p.keyboard.press('t'); p.mouse.click(*tela(-1200, 500)); p.fill('#tx', 'Sala do\ntrono <b>'); p.click('#txok'); confere('texto no mapa', js("[...itens().values()].find(i=>i.t==='txt').txt") == 'Sala do\ntrono <b>'); p.wait_for_timeout(150)
    js("seleciona([[...itens().values()].find(i=>i.nome==='Baú').id])"); confere('token não tem botão de nome', p.locator('#menusel [data-a=nome]').count() == 0)
    p.click('#menusel [data-a=oculta]'); p.click('#menusel [data-a=camada]'); p.click('#popup [data-cam=personagem]'); confere('esconder e mudar de camada', item('Baú')['vis'] is False and item('Baú')['camada'] == 'personagem'); js("U.lado||document.querySelector('#menusel [data-a=lado]').click()"); p.click('#menusel [data-a=aura]'); p.click('#popup [data-acor="#4b8ee6"]'); confere('aura', item('Baú')['aura'] == {'cor': '#4b8ee6', 'r': 1})
    p.wait_for_timeout(200); confere('com aura, o mapa anima', js('V.anima&&raf!==0')); foto('menu'); js("tira([...E.sel])")
    # repouso
    js("E.sel.clear();mudou()"); p.wait_for_timeout(1500); confere('parado, não desenha nada', js('raf===0'))
    # grade em hexágono
    p.click('[data-a=grade]'); p.select_option('[data-g=tipo]', 'hexv'); p.wait_for_timeout(150); foto('hex'); js("fechaPopups();E.sel.clear()"); i = item('Zinnie') or item('Amalia'); p.keyboard.press('v'); a = tela(i['x'], i['y']); z = js("([x,y])=>naTela(...hexCentro(...hexDe(x+175,y+100,'hexv'),'hexv'))", [i['x'], i['y']]); arrasta(a, [z[0] + 4, z[1] + 3]); n = item(i['nome']); confere('encaixa no hexágono', js("([x,y])=>{const c=hexCentro(...hexDe(x,y,'hexv'),'hexv');return Math.hypot(c[0]-x,c[1]-y)<.01}", [n['x'], n['y']]), n); js("E.cena.grade={...E.cena.grade,tipo:'quadrada'};mudou()")
    # doca e envio de imagem
    p.click('[data-a=acervo]'); p.click('[data-aba=personagem]'); n0 = js('itens().size'); p.locator('[data-im="d-Kanzai"]').scroll_into_view_if_needed(); r = p.locator('[data-im="d-Kanzai"]').bounding_box(); arrasta([r['x'] + 40, r['y'] + 40], tela(50, -650), 8); k = item('Kanzai'); confere('arrastar da doca põe na casa', k and (k['x'], k['y']) == (50, -650), k and (k['x'], k['y']))
    from PIL import Image
    f = io.BytesIO(); Image.new('RGB', (2200, 1400), '#456').save(f, 'PNG'); p.click('[data-aba=mapa]'); p.set_input_files('#arq', {'name': 'Ponte [22x14].png', 'mimeType': 'image/png', 'buffer': f.getvalue()}); p.click('[data-eok]:not(:disabled)', timeout=15000); p.evaluate("noCentro([...E.imagens.values()].sort((a,b)=>(b.criada||0)-(a.criada||0))[0])"); p.wait_for_function("[...itens().values()].some(i=>i.nome==='Ponte [22x14]')"); p.wait_for_timeout(200); q = item('Ponte [22x14]'); confere('mapa enviado fica alinhado e travado', q and q['w'] == 2200 and q['trav'] and (q['x'] - 1100) % 100 == 0, q)
    # cenas e gravação
    p.click('[data-a=cenas]'); p.fill('#cnome', 'Minha cena'); p.click('#cnova'); p.wait_for_timeout(200); confere('cena nova vazia', js('itens().size') == 0 and js('E.cenas.length') == 2); p.wait_for_timeout(1100); n0 = js("E.cenas[0].itens.size"); abre()
    confere('cenas e imagens voltam depois de fechar', js("E.cenas.map(c=>[c.nome,c.itens.size]).sort()") == sorted([['Minha cena', n0], ['Cena 2', 0]]) and js("[...E.imagens.values()].some(e=>e.nome==='Ponte [22x14]')"), js("E.cenas.map(c=>[c.nome,c.itens.size])"))
    # dedos: pinça aproxima e anda; segundo dedo cancela o desenho
    js("abreCena(E.cenas.find(c=>c.itens.size));cam().z=.5;cam().x=0;cam().y=0;suja();ferramenta('desenho');Ferr.modo.desenho='livre';mudou()"); s = c.new_cdp_session(p); n0 = conta('des')
    toque = lambda t, *ps: s.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y, 'id': k} for k, (x, y) in enumerate(ps)]})
    toque('touchStart', (400, 400)); toque('touchMove', (420, 410)); toque('touchStart', (420, 410), (600, 410))
    for k in range(1, 7): toque('touchMove', (420 - k * 15, 410), (600 + k * 15, 410))
    toque('touchEnd'); p.wait_for_timeout(100); confere('pinça aproxima e cancela o traço', abs(js('cam().z') - 1) < .02 and conta('des') == n0 and js('Ferr.previa') is None, (js('cam().z'), conta('des') - n0))
    toque('touchStart', (400, 400)); [toque('touchMove', (400 + k * 20, 400 + k * 9)) for k in range(1, 8)]; toque('touchEnd'); p.wait_for_timeout(80); confere('um dedo desenha', conta('des') == n0 + 1)
    # menu com nomes: os botões mudam e o mapa conta o que houve; as janelinhas fecham de todo jeito
    js("(()=>{Ferr.nome='mover';const i=[...itens().values()].find(i=>i.etq==='Dorn');cam().x=i.x;cam().y=i.y;seleciona([i.id])})()"); p.wait_for_timeout(100); aviso = lambda: p.inner_text('#aviso.on'); M = lambda a: (a in ('visao', 'lembrar') and js("U.lado||document.querySelector('#menusel [data-a=lado]').click()"), p.locator(f'#menusel [data-a={a}]'))[1]
    confere('menu só com desenhos, com o nome guardado no botão', js("[...document.querySelectorAll('#ms-b button')].every(b=>b.dataset.n&&b.title&&!b.innerText.trim())")); M('oculta').click(); r = [M('oculta').get_attribute('data-n'), aviso(), M('oculta').get_attribute('aria-pressed')]; confere('esconder muda o botão e avisa', r == ['Escondido', 'Escondido dos jogadores: Dorn', 'true'], r); M('oculta').click(); confere('mostrar volta e avisa', M('oculta').get_attribute('data-n') == 'Visível' and 'voltam a ver' in aviso(), aviso())
    M('trava').click(); confere('travar muda o botão e avisa', M('trava').get_attribute('data-n') == 'Travado' and 'Travado' in aviso(), aviso()); M('trava').click()
    for largura in (1280, 390):
        p.set_viewport_size({'width': largura, 'height': 780}); p.wait_for_timeout(150); aberto = lambda: p.locator('#popup').is_visible(); r = []
        for a in ('visao', 'camada', 'lembrar'):
            M(a).click(); r.append(aberto()); p.click('[data-pfecha]'); r.append(not aberto()); M(a).click(); r.append(aberto()); p.mouse.click(largura / 2 - 120 if largura < 760 else 30, 330 if largura > 760 else 30); r.append(not aberto()); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Dorn');seleciona([i.id])})()"); p.wait_for_timeout(60)
        confere(f'janelinhas abrem, fecham no ✕ e ao tocar fora ({largura})', all(r), r); M('camada').click(); p.wait_for_timeout(250); q = js("(()=>{const r=document.querySelector('#popup').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"); p.click('#popup [data-ord=cima]'); confere(f'escolher fecha e avisa ({largura})', q and not aberto() and 'na frente' in aviso(), (q, aberto(), aviso()))
        M('visao').click(); p.locator('#popup [data-vz=luz]').nth(1).click(); confere(f'acender a luz fecha a janelinha, avisa e marca o botão ({largura})', not aberto() and 'luz acesa (Tocha)' in aviso() and 'Luz acesa' in M('visao').inner_text(), aviso()); js("(()=>{desfaz();const i=[...itens().values()].find(i=>i.etq==='Dorn');seleciona([i.id])})()"); M('visao').click(); js("E.sel.clear();mudou()"); confere(f'trocar a seleção fecha a janelinha ({largura})', not aberto()); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Dorn');seleciona([i.id])})()")
    p.set_viewport_size({'width': 1280, 'height': 800}); p.wait_for_timeout(100); M('camada').click(); M('camada').click(); confere('o mesmo botão abre e fecha', not p.locator('#popup').is_visible()); js("E.sel.clear();mudou()")
    # celular em pé: nada para fora da tela
    p.set_viewport_size({'width': 390, 'height': 780}); p.wait_for_timeout(300); fora = js("[...document.querySelectorAll('.pilula:not([hidden]),#doca')].filter(e=>e.offsetWidth).map(e=>[e.id,e.getBoundingClientRect()]).filter(([,r])=>r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5).map(x=>x[0])"); confere('cabe no celular em pé', fora == [], fora); q = js("(()=>{const r=['#topo-e','#modos','#barra','#canto','#doca'].map(s=>[s,document.querySelector(s).getBoundingClientRect()]);return r.flatMap(([a,x],i)=>r.slice(i+1).filter(([,y])=>x.left<y.right&&y.left<x.right&&x.top<y.bottom&&y.top<x.bottom).map(([b])=>a+b))})()"); confere('nenhuma barra cobre outra', q == [], q); foto('celular')
    js("document.querySelector('#doca').classList.contains('aberta')||document.querySelector('#doca .ac').click()"); p.wait_for_timeout(400); r = js("['#barra','#doca'].map(s=>document.querySelector(s).getBoundingClientRect()).map(r=>[r.top,r.bottom])"); confere('com o acervo aberto, as ferramentas cabem acima dele', r[0][1] <= r[1][0], r); foto('celular-doca'); js("document.querySelector('#doca .ac').click()"); p.wait_for_timeout(300)
    b.close()
print('OK · mapa próprio' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
