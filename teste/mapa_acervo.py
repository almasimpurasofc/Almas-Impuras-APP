"""Mapa próprio: acervo, tamanho e alinhamento dos mapas, tokens do aplicativo, tokens lembrados e dados.
Precisa da montagem da extensão: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py"""
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import base64, functools, http.server, io, json, random, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
def mapa(w, h, passo=0, ox=0, oy=0, dpi=None):
    r = random.Random(7); i = Image.new('RGB', (w, h), '#6b6a58'); d = ImageDraw.Draw(i)
    for _ in range(160): x, y, t = r.random() * w, r.random() * h, 10 + r.random() * 90; d.ellipse((x, y, x + t, y + t), fill=(70 + r.randrange(60), 70 + r.randrange(60), 50 + r.randrange(40)))
    if passo:
        k = ox
        while k < w: d.line((k, 0, k, h), fill='#22201c', width=2); k += passo
        k = oy
        while k < h: d.line((0, k, w, k), fill='#22201c', width=2); k += passo
    f = io.BytesIO(); i.save(f, 'PNG', **({'dpi': (dpi, dpi)} if dpi else {})); return f.getvalue()
def ficha(fid, nome, **k): return {'id': fid, 'atualizado': 5, 'f': {'nome': nome, 'raca': 'Humano', 'pvm': '31', 'pv': '20', **k.pop('f', {})}, 'cls': [{'n': 'Guerreiro', 'l': 3, 'o': 1}], 'pr': {}, 'known': [], 'l': {}, **k}
im = io.BytesIO(); Image.new('RGBA', (96, 96), (30, 200, 90, 255)).save(im, 'WEBP'); PRONTA = 'data:image/webp;base64,' + base64.b64encode(im.getvalue()).decode()
FICHAS = {'a': ficha('a', 'Mira', camp='Crimson', tkc={'pronta': True, 'im': PRONTA, 'cel': 2, 'salvo': True}), 'b': ficha('b', 'Toren', camp='Norte'), 'c': ficha('c', 'Taverneiro', npc=True)}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1280, 'height': 800}); p = c.new_page(); p.set_default_timeout(5000); js = p.evaluate; esp = p.wait_for_timeout
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300]))
    def abre(): p.goto('about:blank'); p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(500)
    foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png'); tela = lambda x, y: js('([x,y])=>naTela(x,y)', [x, y]); ent = lambda n: js("n=>{const e=[...E.imagens.values()].find(e=>e.nome===n);return e&&{id:e.id,casas:e.casas,gx:e.gx,como:e.como,pasta:e.pasta,col:e.col,fav:e.fav,etqs:e.etqs,app:e.app,camada:e.camada}}", n)
    item = lambda n: js("n=>{const i=[...itens().values()].find(i=>i.nome===n||i.etq===n);return i&&{...i}}", n)
    abre(); confere('a tela de abertura sai', js("getComputedStyle($('#troca')).pointerEvents") == 'none' and js("$('#troca').className") == '')
    # tamanho do mapa: grade desenhada, medida gravada no arquivo, medida em pixels
    p.click('[data-aba=mapa]')
    def envia(nome, dados, cam=''): js('window.__n=itens().size'); p.set_input_files('#arq', {'name': nome, 'mimeType': 'image/png', 'buffer': dados}); p.click('[data-eok]:not(:disabled)', timeout=15000); js("noCentro([...E.imagens.values()].sort((a,b)=>(b.criada||0)-(a.criada||0))[0])"); p.wait_for_function('itens().size>__n', timeout=15000); esp(250)
    envia('1000421494.png', mapa(1500, 1000, 70, 24, 38)); e, i = ent('1000421494'), item('1000421494')
    confere('acha a grade desenhada no mapa', e['como'] == 'grade' and abs(e['casas'] - 1500 / 70) < .03, e); esq = (i['x'] - i['w'] / 2 + 24 / 70 * 100, i['y'] - i['h'] / 2 + 38 / 70 * 100); d = [abs(v - round(v / 100) * 100) for v in esq]; confere('e a linha do mapa cai na linha da mesa', max(d) < 4, (esq, d)); foto('acervo_mapa')
    confere('o aviso oferece o ajuste', p.locator('#aviso button').is_visible()); envia('ponte.png', mapa(1500, 900, dpi=150)); e = ent('ponte'); confere('usa a medida deixada no arquivo', e['casas'] == 10, e); envia('campo.png', mapa(2100, 1400)); e = ent('campo'); confere('sem grade, usa a medida em pixels', abs(e['casas'] - 30) < .01, e)
    # arrastar o mapa anda em casas inteiras
    js("(()=>{const i=[...itens().values()].find(i=>i.nome==='ponte');muda([i.id],()=>({trav:false}));cam().x=i.x;cam().y=i.y;cam().z=.4;suja()})()"); i = item('ponte'); a = tela(i['x'] + 230, i['y'] + 130); p.mouse.move(*a); p.mouse.down(); p.mouse.move(a[0] + 57, a[1] + 33, steps=5); p.mouse.up(); p.wait_for_function('!assenta&&!E.arrasto'); n = item('ponte'); confere('mover o mapa mantém a grade alinhada', ((n['x'] - i['x']) % 100, (n['y'] - i['y']) % 100) == (0, 0) and n['x'] != i['x'], (n['x'] - i['x'], n['y'] - i['y']))
    # editor pelo menu do mapa: largura e altura, procurar, passos da lupa, sair sem salvar
    js("seleciona([[...itens().values()].find(i=>i.nome==='1000421494').id])"); p.click('#menusel [data-a=alinhar]'); p.wait_for_selector('.editor'); esp(250); foto('acervo_editor'); L = p.locator('.medidas input'); L.first.fill('30'); L.first.dispatch_event('change'); esp(80); confere('a altura acompanha a largura', abs(float(L.nth(1).input_value().replace(',', '.')) - 20) < .01, L.nth(1).input_value())
    p.click('[data-e=alinha]'); esp(150); confere('três passos', p.locator('.passos li').all_inner_texts() == ['Início', 'Tamanho', 'Ajuste fino'], p.locator('.passos li').all_inner_texts()); r = p.locator('.palco').bounding_box(); p.mouse.move(r['x'] + 500, r['y'] + 200); p.mouse.down(); p.mouse.move(r['x'] + 540, r['y'] + 230, steps=4); foto('acervo_lupa'); p.mouse.up(); p.click('[data-e=prox]'); p.click('[data-e=desiste]'); js("(()=>{const s=editaImagem.st;s.casas=1500/70;s.gx=[24/70*100,38/70*100]})()"); p.click('[data-e=alinha]'); [p.click('[data-e=prox]') for _ in range(3)]; esp(80); confere('os três passos da lupa medem a casa', js('Math.abs(1500/editaImagem.st.casas-70)<.3&&Math.abs(editaImagem.st.gx[0]-24/70*100)<1'), js('[editaImagem.st.casas,editaImagem.st.gx]')); p.click('[data-e=sai]'); esp(150); confere('mudança sem salvar pergunta antes', p.locator('.pergunta').is_visible()); p.locator('.pergunta button', has_text='Descartar').click(); esp(150); confere('descartar não muda o mapa', abs(ent('1000421494')['casas'] - 1500 / 70) < .03 and p.locator('#janela').is_hidden())
    # pastas, coleção, favoritos, etiquetas e busca
    p.keyboard.press('Control+i'); p.click('[data-gaba=mapa]'); p.click('[data-gr=pasta]'); p.fill('#pn', 'Capítulo 1'); p.click('#pk'); esp(80); foto('acervo_ger'); k = ent('campo')['id']; p.click(f'[data-gim="{k}"]'); p.click('[data-gr=move]'); p.locator('[data-vai]', has_text='Capítulo 1').click(); esp(80); confere('imagem vai para a pasta', bool(ent('campo')['pasta']) and p.locator(f'[data-gim="{k}"]').count() == 0)
    p.click('.g-pasta'); p.click(f'[data-gim="{k}"]'); p.click('[data-gr=fav]'); p.click('[data-gr=etq]'); p.fill('#pn', 'floresta, capítulo 2'); p.click('#pk'); esp(80); e = ent('campo'); confere('favorito e etiquetas', e['fav'] and e['etqs'] == ['floresta', 'capítulo 2'], e); p.click('[data-gr=fecha]')
    js('E.sel.clear();mudou()'); p.click('#doca [data-pasta]:not([data-pasta=app])'); confere('a pasta abre na doca', p.locator(f'.dentro [data-im="{k}"]').is_visible()); p.keyboard.press('Control+k'); p.fill('#busca', 'FLORESTA'); esp(60); confere('a busca acha pela etiqueta, sem acento nem maiúscula', p.locator('#doca [data-im]').count() == 1); p.fill('#busca', ''); p.click('[data-filtro="♥"]'); confere('filtro de favoritos', p.locator('#doca [data-im]').count() == 1); p.click('[data-a=buscar]')
    p.click('[data-a=colecao]'); p.click('[data-colnova]'); p.fill('#pn', 'Reino do Norte'); p.click('#pk'); esp(60); [q.evaluate('e=>e.remove()') for q in p.locator('.pergunta').all()]; envia('neve.png', mapa(1400, 700)); confere('imagem nova entra na coleção aberta', ent('neve')['col'] == js('AC.col') and js('AC.col') not in ('todas', 'meu')); js("AC.col='todas';docaUi()")
    # aplicativo: pasta organizada, token da ficha, tamanho, ficha vinculada ao soltar, atualização e saída
    js("async F=>{const m=await modConta();APP.m={...m,conta:()=>({uid:'u1',email:'teste@exemplo'}),sai:async()=>{},leConta:async()=>({uid:'u1',B:{v:3,fichas:window.__F}})};window.__F=F;await puxaApp()}", FICHAS); p.click('[data-aba=personagem]'); esp(150)
    q = js("(()=>{const p=arvore('personagem').P.find(p=>p.id==='app');return p.filhos.map(f=>[f.nome,f.itens.map(i=>i.nome)])})()"); confere('Tokens do APP por campanha, NPCs no fim', q == [['Crimson', ['Mira']], ['Norte', ['Toren']], ['NPCs', ['Taverneiro']]], q); p.click('[data-pasta=app]'); p.click('[data-pasta="app/Crimson"]'); foto('acervo_app')
    r = p.locator('[data-im="app:a"]').bounding_box(); js("cam().z=.6;cam().x=5000;cam().y=5000;suja()"); a = tela(5050, 4800); p.mouse.move(r['x'] + 30, r['y'] + 30); p.mouse.down(); p.mouse.move(*a, steps=6); p.mouse.up(); esp(250); m = item('Mira'); fx = m and m.get('meta', {}).get('br.almasimpuras/ficha')
    confere('token escolhido na ficha entra com 2 casas', m and m['w'] == 200, m and m['w']); confere('e já vem com a ficha vinculada à conta', fx and fx['app']['uid'] == 'u1' and '31' in json.dumps(fx), fx and fx.get('app')); px = js("async id=>{const b=await createImageBitmap(E.imagens.get(id).blob),c=new OffscreenCanvas(384,384).getContext('2d');c.drawImage(b,0,0);return [...c.getImageData(192,192,1,1).data]}", 'app:a'); confere('a imagem é a do token pronto', px[1] > 170 and px[0] < 70, px)
    p.mouse.click(*tela(m['x'], m['y'])); esp(200); confere('um toque só troca a barra de baixo', p.locator('#ms-p').is_hidden() and p.locator('#ms-b').is_visible()); p.click('#menusel [data-a=lado]'); esp(900); confere('o ⋮ abre as estatísticas da ficha', p.locator('#ms-x iframe').count() == 1); foto('acervo_ficha'); p.click('#menusel [data-a=painel]'); esp(100); confere('dá para recolher as estatísticas', p.locator('#ms-x iframe').count() == 0 or p.locator('#ms-x').is_hidden()); p.click('#menusel [data-a=painel]')
    js("async F=>{F.b.f.nome='Toren II';F.b.atualizado=9;delete F.c;window.__F=F;await puxaApp()}", FICHAS); confere('atualizar troca o nome e tira a ficha apagada', bool(ent('Toren II')) and not ent('Toren') and not ent('Taverneiro'))
    # token lembrado: único volta como ficou, em outra cena
    js("E.sel.clear();seleciona([[...itens().values()].find(i=>i.nome==='Mira').id])"); js("U.lado||document.querySelector('#menusel [data-a=lado]').click()"); p.click('#menusel [data-a=lembrar]'); p.click('[data-lembra=sim]'); js("(()=>{const i=[...itens().values()].find(i=>i.nome==='Mira');muda([i.id],()=>({s:1.5}));gravaJa()})()"); k = item('Mira')['lembra']; js('E.sel.clear();mudou()'); p.click('[data-aba=cena]'); p.click('[data-cena=nova]'); esp(500); js("k=>solte(E.imagens.get(k),50,50)", k); n = item('Mira'); confere('o token lembrado volta como ficou, com a ficha', n and n['s'] == 1.5 and 'br.almasimpuras/ficha' in n.get('meta', {}), n and n['s']); js("k=>solte(E.imagens.get(k),50,50)", k); confere('único não se repete na cena', js("[...itens().values()].filter(i=>i.nome==='Mira').length") == 1)
    p.click('[data-aba=cena]'); confere('a cena de antes tem miniatura', js("E.cenas.some(c=>c!==E.cena&&(c.mini||'').length>800)")); foto('acervo_cenas'); js('gravaJa()'); esp(400)
    # dados do aplicativo: nada é carregado nem rolado sem toque
    confere('os dados não carregam sozinhos', js("!window.Dados3D")); p.click('[data-a=dados]'); p.wait_for_function("window.Dados3D&&document.querySelector('#dadosmesa')", timeout=15000); esp(300); confere('a coluna de dados abre', p.locator('#dadoscol [data-dz=d20]').is_visible() and js('ROL.length') == 0); p.click('[data-a=dados]')
    # tudo volta depois de fechar
    abre(); confere('pasta, coleção, tokens do app e lembrados voltam', js("AC.cols.length") == 1 and bool(ent('Mira')) and js("[...E.imagens.values()].some(e=>e.modelo&&e.unico)") and js('E.cenas.length') == 2)
    # grade isométrica: encaixa no centro do losango
    confere('encaixe e distância na isométrica', js("(()=>{const g=E.cena.grade;E.cena.grade={...g,tipo:'iso',encaixe:true,diag:'tab'};const p=encaixa(130,40),[u,v]=deIso(...p,'iso'),d=casasEntre(paraIso(0,0,'iso'),paraIso(3,2,'iso'));E.cena.grade=g;return [Math.abs(u%1),Math.abs(v%1),d].map(x=>Math.round(x*100)/100)})()") == [.5, .5, 3])
    b.close()
print('OK · acervo do mapa' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
