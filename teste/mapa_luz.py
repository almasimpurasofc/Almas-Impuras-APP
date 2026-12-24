"""Mapa próprio: paredes, portas, luz, visão por personagem, explorado, colisão, telhado e mapas no formato Universal VTT."""
from playwright.sync_api import sync_playwright
import base64, io, json, sys
from PIL import Image
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True); p = c.new_page(); p.set_default_timeout(6000)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300]))
    p.on('console', lambda m: m.type in ('error', 'warning') and 'WebGL' in m.text and 'ReadPixels' not in m.text and (falhas.append('webgl'), print('WEBGL', m.text[:300])))
    p.route('**/*', lambda r: r.fulfill(path='mapa/teste.html') if r.request.url == 'https://teste.local/' else r.abort())
    def abre(): p.goto('about:blank'); p.goto('https://teste.local/#sala'); p.wait_for_function('window.pronto', timeout=30000); p.wait_for_timeout(300)
    abre(); foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    js = p.evaluate; tela = lambda x, y: js("([x,y])=>naTela(x,y)", [x, y]); item = lambda et: js("e=>{const i=[...itens().values()].find(i=>i.etq===e||(i.nome||'').startsWith(e));return i&&{...i}}", et)
    conta = lambda t: js("t=>[...itens().values()].filter(i=>i.tipo===t||i.t===t).length", t)
    PX = "([x,y])=>{pinta(performance.now());const q=naTela(x,y),d=new Uint8Array(4);gl.readPixels(Math.round(q[0]*V.esc),tela.height-Math.round(q[1]*V.esc),1,1,gl.RGBA,gl.UNSIGNED_BYTE,d);return d[0]+d[1]+d[2]}"
    def cor(x, y): return js(PX, [x, y])
    def arrasta(a, z, passos=6): p.mouse.move(*a); p.mouse.down(); p.mouse.move(*z, steps=passos); p.mouse.up(); p.wait_for_timeout(230)
    # cena vazia com um chão claro
    js("(()=>{const c=cenaVazia('Teste');c.cam.z=.5;c.grade.ver=false;abreCena(c);U.doca=false;docaUi();poe([{...coloca('d-masmorra',0,0),w:2400,h:1600}]);E.feito=[];mudou()})()")
    # paredes: em corrente, sala, porta que corta a parede, ponta movida
    p.keyboard.press('p'); confere('P abre Paredes e luz', js("Ferr.nome") == 'parede')
    for q in [(-1000, -500), (-1000, 500), (-800, 500)]: p.mouse.click(*tela(*q)); p.wait_for_timeout(40)
    p.mouse.click(*tela(-800, 500)); confere('parede em corrente termina tocando de novo no último ponto', conta('parede') == 1 and js("[...itens().values()].find(i=>i.tipo==='parede').pts.length") == 3, conta('parede'))
    p.click('[data-a=m-sala]'); arrasta(tela(-400, -300), tela(400, 300)); confere('sala é uma parede fechada', js("[...itens().values()].some(i=>i.fechado&&i.pts.length===4)"))
    p.click('[data-a=m-porta]'); arrasta(tela(400, 0), tela(400, 100)); d = js("paredes().lista.filter(i=>i.tipo!=='porta').map(i=>[i.fechado,i.pts.length])")
    confere('a porta abre o vão na parede da sala', conta('porta') == 1 and [False, 6] in d, d); js('desfaz()'); confere('desfazer devolve a parede inteira', conta('porta') == 0 and js("[...itens().values()].some(i=>i.fechado)")); js('refaz()'); confere('refazer', conta('porta') == 1)
    p.click('[data-a=m-janela]'); arrasta(tela(-100, -300), tela(100, -300)); p.click('[data-a=m-cortina]')
    for q in [(-200, 300), (-200, 560)]: p.mouse.click(*tela(*q)); p.wait_for_timeout(40)
    p.locator('#polbar .cheio').click(); confere('janela e cortina (com Pronto)', conta('janela') == 1 and conta('cortina') == 1, (conta('janela'), conta('cortina')))
    p.click('[data-a=m-selecionar]'); p.mouse.click(*tela(-1000, 0)); arrasta(tela(-1000, -500), tela(-900, -600)); confere('puxar a ponta de uma parede', js("[...E.sel].map(i=>{const a=itens().get(i);return paraMundo(a,...a.pts[0]).map(Math.round)})") == [[-900, -600]], js("[...E.sel].length")); foto('1-ferramenta'); js('desfaz()')
    # luz por toque
    p.click('[data-a=m-luz]'); p.mouse.click(*tela(-700, -600)); p.wait_for_timeout(100); confere('tocar põe uma tocha e já a deixa selecionada', conta('luz') == 1 and js("itens().get([...E.sel][0]).t") == 'luz'); p.click('#menusel [data-a=visao]'); p.click('#popup [data-k=vela]'); confere('trocar para vela', js("[...itens().values()].find(i=>i.t==='luz').luz.r") == 1); js("fechaPopups();tira([...E.sel])")
    # visão: quem enxerga, porta, janela, cortina
    js("poe([coloca('d-Amalia',50,50,{visao:{esc:0},luz:{r:8,f:16,cor:'#ffffff'}}),coloca('d-Ogro',800,0),coloca('d-Bandido',0,-600,{etq:'Na janela'}),coloca('d-Bandido',0,600,{etq:'Atrás'})]);ferramenta('mover');E.cena.luz={on:true,amb:0,lembra:true};E.sel.clear();mudou()"); p.wait_for_timeout(150)
    mestre = cor(700, 200); p.click('[data-a=papel]'); p.wait_for_timeout(150); foto('2-jogador')
    confere('jogador vê a sala iluminada e não vê atrás da parede', cor(200, 200) > 60 and cor(700, 200) == 0 and mestre > 25, (cor(200, 200), cor(700, 200), mestre))
    esc = lambda e: js("e=>escondido([...itens().values()].find(i=>i.etq===e||(i.nome||'').startsWith(e)))", e); confere('some quem está atrás da parede; a janela deixa ver', esc('Ogro') and esc('Atrás') and not esc('Na janela'), (esc('Ogro'), esc('Atrás'), esc('Na janela')))
    confere('token escondido não é pego pelo toque', js("acha(800,0,5,()=>true)?.nome") != 'Ogro (2 casas)')
    p.mouse.click(*tela(400, 50)); p.wait_for_timeout(120); confere('jogador abre a porta e passa a ver', js("[...itens().values()].find(i=>i.tipo==='porta').aberta") and not esc('Ogro') and cor(650, 40) > 40, cor(650, 40)); claro = cor(650, 40); foto('3-porta')
    p.mouse.click(*tela(400, 50)); p.wait_for_timeout(120); e = cor(650, 40); confere('com a porta fechada fica a lembrança, sem o inimigo', esc('Ogro') and 0 < e < claro * .6, (e, claro))
    js("muda([[...itens().values()].find(i=>i.tipo==='porta').id],()=>({tranca:true}))"); p.mouse.click(*tela(400, 50)); confere('porta trancada não abre', not js("[...itens().values()].find(i=>i.tipo==='porta').aberta") and 'trancada' in p.inner_text('#aviso')); js("muda([[...itens().values()].find(i=>i.tipo==='porta').id],()=>({tranca:false,secreta:true}))"); p.wait_for_timeout(80); confere('porta secreta não aparece ao jogador', js("portaA(400,50,5)") is None)
    js("muda([[...itens().values()].find(i=>i.tipo==='porta').id],()=>({secreta:false}));E.cena.nevoaCheia=true;mudou()"); confere('porta sob a névoa não aparece ao jogador', js("portaA(400,50,5)") is None); js("E.cena.nevoaCheia=false;mudou()")
    # colisão
    arrasta(tela(50, 50), tela(750, 50), 14); confere('jogador não atravessa porta fechada', item('Amalia')['x'] < 400, item('Amalia')['x']); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({x:50,y:50}));muda([[...itens().values()].find(i=>i.tipo==='porta').id],()=>({aberta:true}));E.sel.clear();mudou()})()")
    p.mouse.move(*tela(50, 50)); p.mouse.down(); p.mouse.move(*tela(340, 50), steps=6); p.mouse.move(*tela(650, 50), steps=10); p.mouse.move(*tela(650, 450), steps=10); r = js("[Ferr.regua.pts.length,Ferr.regua.txt]"); p.mouse.up(); p.wait_for_timeout(230); confere('contorna a parede e a régua soma as voltas', item('Amalia')['x'] == 650 and item('Amalia')['y'] == 450 and r[0] >= 3, (item('Amalia')['x'], item('Amalia')['y'], r)); foto('4-caminho')
    js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({x:50,y:50}));muda([[...itens().values()].find(i=>i.tipo==='porta').id],()=>({aberta:false}));E.sel.clear();mudou()})()"); p.click('[data-a=papel]'); arrasta(tela(50, 50), tela(50, 450)); confere('o mestre passa por tudo', item('Amalia')['y'] == 450, item('Amalia')['y']); js('desfaz()')
    p.mouse.click(*tela(400, 50), button='right'); p.wait_for_timeout(100); foto('4b-tranca'); p.click('#popup [data-porta=tranca]'); confere('mestre tranca pela janelinha da porta', js("[...itens().values()].find(i=>i.tipo==='porta').tranca")); js('desfaz()')
    # visão no escuro (18 m = 12 casas), sem luz nenhuma
    js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({x:50,y:50,luz:undefined}));esqueceExp();E.sel.clear();E.papel='jogador';mudou()})()"); p.wait_for_timeout(200); n = cor(250, 200); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({visao:{esc:12}}))})()"); p.wait_for_timeout(80); s = cor(250, 200); confere('sem luz não se vê; com visão no escuro, sim', n == 0 and s > 25, (n, s))
    # explorado volta depois de fechar
    p.wait_for_timeout(2300); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({x:-700,y:700}))})()"); p.wait_for_timeout(2600); a1 = cor(250, 200); abre(); js("U.doca=false;docaUi();abreCena(E.cenas.find(c=>c.nome==='Teste'));E.papel='jogador';mudou()"); p.wait_for_timeout(500); a2 = cor(250, 200); confere('o explorado volta depois de fechar', a1 > 0 and abs(a1 - a2) < 6, (a1, a2))
    js("esqueceExp()"); p.wait_for_timeout(250); confere('esquecer o explorado', cor(250, 200) == 0, cor(250, 200))
    # telhado
    js("E.papel='mestre';E.cena.luz={on:false};mudou()"); js("poe([{...coloca('d-masmorra',0,0),w:600,h:400,camada:'teto',nome:'Telhado'}]);E.sel.clear();mudou()"); i = "[...itens().values()].find(i=>i.nome==='Telhado')"; t0 = js(f"telhado({i})"); js("(()=>{const i=[...itens().values()].find(i=>i.etq==='Amalia');muda([i.id],()=>({x:50,y:50}))})()"); confere('telhado some quando alguém está embaixo', t0 == 1 and js(f"telhado({i})") < .2, t0)
    # repouso
    js("E.cena.luz={on:true,amb:0};E.sel.clear();mudou()"); p.wait_for_timeout(1800); confere('com luz ligada e parado, não desenha nada', js('raf===0')); n = js("LZ.contas"); js("cam().x+=50;suja();pinta(performance.now())"); confere('mover a câmera não refaz os polígonos', js("LZ.contas") == n)
    # Universal VTT
    f = io.BytesIO(); Image.new('RGB', (700, 500), '#668').save(f, 'PNG'); P = lambda x, y: {'x': x, 'y': y}
    u = {'format': .3, 'resolution': {'map_origin': P(0, 0), 'map_size': P(14, 10), 'pixels_per_grid': 50}, 'line_of_sight': [[P(2, 2), P(8, 2), P(8, 6)], [P(2, 2), P(2, 8)]], 'portals': [{'position': P(8, 6.5), 'bounds': [P(8, 6), P(8, 7)], 'rotation': 0, 'closed': True, 'freestanding': False}], 'lights': [{'position': P(5, 5), 'range': 4, 'intensity': 1, 'color': 'ffeccd8b', 'shadows': True}], 'image': base64.b64encode(f.getvalue()).decode()}
    js("abreCena(cenaVazia('Importada'))"); p.set_input_files('#arq', {'name': 'Taverna.dd2vtt', 'mimeType': 'application/octet-stream', 'buffer': json.dumps(u).encode()}); p.click('[data-eok]:not(:disabled)', timeout=15000); p.evaluate("noCentro([...E.imagens.values()].sort((a,b)=>(b.criada||0)-(a.criada||0))[0])"); p.wait_for_timeout(700)
    confere('mapa Universal VTT entra com paredes, porta e luz', (conta('parede'), conta('porta'), conta('luz')) == (2, 1, 1) and js("luzLigada()") and item('Taverna')['w'] == 1400, (conta('parede'), conta('porta'), conta('luz'))); foto('5-importado')
    p.set_input_files('#arq', {'name': 'ruim.uvtt', 'mimeType': 'application/octet-stream', 'buffer': b'{"a":'}); p.wait_for_timeout(200); confere('arquivo ruim só avisa', 'Não consegui' in p.inner_text('#aviso'))
    # cena de exemplo e peso com muitas paredes (três séries, vale a menos atrapalhada pela máquina)
    js("cenaEscura()"); p.wait_for_timeout(900); confere('cena de exemplo', conta('porta') == 7 and js('luzLigada()')); foto('6-exemplo')
    m = js("""(()=>{const L=[];let r=7;const a=()=>(r=(r*16807)%2147483647)/2147483647;for(let k=0;k<1000;k++){const x=a()*2800-1400,y=a()*1800-900;L.push(novaPar([[x,y],[x+a()*120-60,y+a()*120-60]],'parede'))}poe(L);E.sel.clear();fontes();let m=1e9;for(let s=0;s<3;s++){const t=performance.now();for(let k=0;k<20;k++){LZ.v++;fontes()}m=Math.min(m,performance.now()-t)}return m/20/(LZ.olhos.length+LZ.luzes.length)})()"""); print(f'  1000 paredes: {m:.1f} ms por olho ou luz ao mudar'); confere('visão com 1000 paredes continua leve', m < 12, m)
    # placa de vídeo perdida e celular em pé
    js("(()=>{const x=gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),200)})()"); p.wait_for_timeout(1200); js("E.papel='mestre';cenaEscura()"); p.wait_for_timeout(700); confere('volta depois de perder a placa de vídeo', cor(-950, -450) > 60, cor(-950, -450))
    p.set_viewport_size({'width': 390, 'height': 780}); js("ferramenta('parede')"); p.wait_for_timeout(300); fora = js("[...document.querySelectorAll('.pilula:not([hidden]),#doca')].filter(e=>e.offsetWidth).map(e=>[e.id,e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1).map(x=>x[0])"); confere('celular: nada fora da tela', not fora, fora); foto('7-celular')
    b.close()
print('OK · luz e paredes' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
