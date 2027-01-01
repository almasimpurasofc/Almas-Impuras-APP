"""0.38.0: ícones, cartões, janela do item, quadros por lugar, arrastar, adicionar, ficha vista e largura."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, re, sys
OUTROS = {'Camisão de Malha': 'cota-de-malha-parcial', 'Meia Armadura': 'placas-parcial', 'Cravos para Armadura': 'cravo', 'Cravos para Escudo': 'cravo'}   # livro 0.2: usam o desenho mais próximo
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
confere('imagens leves', all(f.stat().st_size < 60000 for f in Path('itens').glob('*.webp')) and sum(f.stat().st_size for f in Path('itens').glob('*.webp')) < 6e6)
FICHA = """()=>{const f=novaFicha('Naim');arruma(f);Object.assign(f.f,{for:'16',des:'14',pv:'20',pvm:'30',mo_po:'145',e_cinto:'4',e_bolsa:'8'});f.cls=[{n:'Paladino',l:'3'}];
 const L=(k,n)=>{for(let g=0;g<GRP(k).length;g++){const j=GRP(k)[g][2].findIndex(x=>x[0]===n);if(j>=0)return linhaDoLivro(k,g,j)}};
 f.l.arm=[L('arm','Espada Longa'),{...L('arm','Tridente'),s:''},{n:'Presa de Thenebris',d:'2d6 Ct',s:'bolsa',e:'1'}];f.l.arv=[L('arv','Cota de Malha'),L('arv','Escudo Pesado de Madeira')];
 f.l.eq=[{n:'Poção de Vida Menor',q:'3',e:'0,5',s:'cinto',d:'Restaura vida.'},{n:'<img src=x onerror=alert(1)>',q:'1',e:'1',s:'bolsa'},{n:'Coisa qualquer',q:'1',s:''}];B.fichas[f.id]=f;gravar();abrir(f.id)}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for larg, tema in ((390, 'Retrato'), (1280, 'Livro')):
        cel = larg < 700; p = b.new_page(viewport={'width': larg, 'height': 860}, has_touch=cel, service_workers='block'); p.set_default_timeout(6000); perdidas = []
        def serve(r):
            f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
            if r.request.url.startswith('https://teste.local/') and f.is_file(): return r.fulfill(path=f)
            if '/armas/' in r.request.url: perdidas.append(r.request.url)
            r.abort()
        p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300], (e.stack or '')[:400])); p.on('dialog', lambda d: falhas.append('diálogo') or d.dismiss())
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1,retrato1:1})" % (json.loads(Path('versao.json').read_text())['numero'], tema))
        def foto(n):
            if FOTOS: p.wait_for_timeout(350); p.screenshot(path=f'{FOTOS}/{larg}-{n}.png', full_page=False)
        def T(s):   # a lista certa da página Equipamentos (0.47.0) antes de tocar no item
            m = re.match(r'\[data-(?:item|ip|ra|la)="?(arm|arv|eq)', s)
            if m and p.evaluate("document.body.dataset.modo==='itens'&&!document.getElementById('modal')"): p.evaluate('k=>Retrato.itens(k)', m[1]); p.wait_for_timeout(260)
            p.tap(s) if cel else p.click(s)
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400); p.evaluate(FICHA); p.evaluate('aba(0)'); p.wait_for_timeout(200)
        achou = p.evaluate("['arm','arv'].flatMap(k=>GRP(k).flatMap(g=>g[2].map(x=>[x[0],Itens.arte(k,{n:x[0]})])))"); norm = lambda n: re.sub('[^a-z]+', '-', __import__('unicodedata').normalize('NFD', n.lower()).encode('ascii', 'ignore').decode()).strip('-')
        confere('toda arma, armadura e escudo do livro tem a sua', all(OUTROS.get(n, norm(n)) == a for n, a in achou), [x for x in achou if OUTROS.get(x[0], norm(x[0])) != x[1]])
        confere('todo ícone tem quadro e desenho', p.evaluate("Object.keys(ICONES).every(a=>ICX[a]?.length===3&&ICX[a][2]>10)&&Object.keys(ICX).length===Object.keys(ICONES).length"))
        confere('todo item mundano tem ícone próprio, texto e nome único', p.evaluate("(()=>{const L=MUNDANOS.flatMap(g=>g[1]);return L.length>140&&new Set(L.map(r=>r[0])).size===L.length&&L.every(r=>r[4].length>10&&Itens.temI(r[3])&&Itens.arte('eq',{n:r[0]})===r[3])})()"), p.evaluate("MUNDANOS.flatMap(g=>g[1]).filter(r=>!Itens.temI(r[3])||Itens.arte('eq',{n:r[0]})!==r[3]).map(r=>r[0]+':'+r[3])"))
        confere('todo item do app tem imagem 3D', p.evaluate("Object.keys(ICONES).every(a=>ICO3.includes(a))"), p.evaluate("Object.keys(ICONES).filter(a=>!ICO3.includes(a))"))
        confere('manopla de segurança: ícone, preço e texto do livro', p.evaluate("(()=>{const g=GRP('arm')[0][2],j=g.findIndex(x=>x[0]==='Manopla de Segurança'),r=linhaDoLivro('arm',0,j),m=linhaDoLivro('arm',0,g.findIndex(x=>x[0]==='Manopla'));return Itens.arte('arm',r)==='manopla-de-seguranca'&&Itens.arte('arm',m)==='manopla'&&r.k==='8 PO'&&r.e==='0,5'&&r.t.includes('+10')&&/desarmado/.test(m.t)&&document.querySelector('#sp4').textContent.includes('orrentes, travas')})()"))
        confere('cada ofício tem a sua ferramenta', p.evaluate("['Ferramentas de ferreiro','Ferramentas de Alfaiate obra-prima','Ferramenta de oleiro'].map(n=>Itens.arte('eq',{n})).join()==='ferramenta-ferreiro,ferramenta-alfaiate,ferramenta-oleiro'&&Itens.arte('eq',{n:'Ferramentas de artesão'})==='ferramenta'"))
        confere('nome de item mundano não troca o de arma', p.evaluate("Itens.arte('arm',{n:'Pá de guerra'})!=='pa'"))
        confere('item inventado acha pelo nome', p.evaluate("[['Punhal negro','adaga'],['Machado do avô','machado-de-guerra'],['Escudo torto','escudo-medio']].every(([n,a])=>Itens.arte('arm',{n})===a)&&Itens.arte('eq',{n:'Coisa'})==='bau'&&Itens.arte('eq',{n:'Coisa',im:'constructor'})==='bau'&&Itens.arte('eq',{n:'Ração de viagem'})==='comida'"))
        p.click('#rtab button:has-text("Itens")'); p.evaluate("document.querySelectorAll('#fh details.card').forEach(d=>d.open=true)"); p.wait_for_timeout(500); foto('itens')
        confere('sem inventário repetido', p.locator('#spc [data-ip]').count() == 8, p.locator('#spc [data-ip]').count()); confere('nome malicioso é só texto', p.locator('#spc img[src=x]').count() == 0)
        confere('sem lugar tem o seu bloco', p.locator('#l_ [data-ip]').count() == 2); confere('nada passa da largura', p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        # total acompanha o atributo
        a = p.locator('#L_arm .it-ro b').first.inner_text(); p.evaluate("S.f.for='20';upd()"); d = p.locator('#L_arm .it-ro b').first.inner_text(); confere('o ataque acompanha a Força', int(d) == int(a) + 2, (a, d))
        # janela da arma
        T('[data-item="arm,1"]'); p.wait_for_timeout(350); foto('tridente'); cx = p.locator('.it-caixa'); confere('abre a arma', cx.locator('.it-n').input_value() == 'Tridente' and cx.locator('.it-q[data-ico=tridente] img.i3').evaluate('i=>i.decode().then(()=>i.naturalWidth)') == 320)
        confere('explica as propriedades', cx.locator('.it-ex p').count() >= 1); confere('janela cabe na tela', cx.evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1}'))
        T('[data-ls="arm,1,corpo"]'); confere('guardar no corpo', p.evaluate("S.l.arm[1].s") == 'corpo' and p.locator('#l_corpo [data-ip="arm,1"]').count() == 1)
        T('[data-iar=abre]'); foto('galeria'); T('[data-iar=lanca]'); confere('trocar o ícone', p.evaluate("S.l.arm[1].im") == 'lanca' and p.locator('[data-item="arm,1"] [data-ico=lanca]').count() == 1); T('[data-iar=abre]'); T('[data-iar=""]'); confere('voltar ao desenho do nome', p.evaluate("!('im' in S.l.arm[1])"))
        p.fill('.it-n', 'Adaga do Mar'); confere('mudar o nome troca o ícone e o cartão', cx.locator('.it-e [data-ico=adaga]').count() == 1 and p.locator('[data-item="arm,1"] .it-t b').inner_text().lower() == 'adaga do mar')
        T('.it-caixa [data-lr]'); confere('remover pede confirmação', p.evaluate('S.l.arm.length') == 3); T('.it-caixa [data-lr]'); confere('segundo toque remove', p.evaluate('S.l.arm.length') == 2 and p.locator('.it-caixa').count() == 0)
        # quantidade
        T('[data-ip="eq,0"]'); T('[data-iqt="1"]'); confere('mais um', p.evaluate('S.l.eq[0].q') == '4' and p.locator('[data-ip="eq,0"] em').inner_text() == '×4'); foto('pocao'); T('.it-x')
        # arrastar
        p.locator('#l_bolsa').scroll_into_view_if_needed(); p.wait_for_timeout(200); o = p.locator('[data-ip="eq,0"]').bounding_box(); z = p.locator('[data-iz=bolsa]').bounding_box(); X, Y, X2, Y2 = o['x'] + 40, o['y'] + 40, z['x'] + z['width'] / 2, z['y'] + 60
        if cel:
            c = p.context.new_cdp_session(p); e = lambda t, x=None, y=None: c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if x is None else [{'x': x, 'y': y}]}); e('touchStart', X, Y); p.wait_for_timeout(420); [e('touchMove', X + (X2 - X) * i / 8, Y + (Y2 - Y) * i / 8) for i in range(1, 9)]; e('touchEnd')
        else: p.mouse.move(X, Y); p.mouse.down(); p.mouse.move(X2, Y2, steps=8); p.mouse.up()
        p.wait_for_timeout(200); confere('segurar e arrastar muda de lugar', p.evaluate('S.l.eq[0].s') == 'bolsa', p.evaluate('S.l.eq[0].s')); confere('arrastar não abre a janela', p.locator('.it-caixa').count() == 0)
        if cel:
            # dedo: para o lado vem na hora, para baixo rola, segurar sem sair do lugar abre
            o = p.locator('[data-ip="eq,0"]').bounding_box(); X, Y = o['x'] + 40, o['y'] + 40; ar = lambda: p.evaluate("!!document.querySelector('.inv-fantasma')")
            e('touchStart', X, Y); e('touchMove', X + 14, Y + 3); e('touchMove', X + 24, Y + 3); lado = ar(); e('touchEnd'); p.wait_for_timeout(60); confere('puxar para o lado levanta na hora', lado and not ar() and p.evaluate("!document.querySelector('html.arrastando,.saindo,.spb.alvo')"))
            p.wait_for_timeout(400); e('touchStart', X, Y); e('touchMove', X + 2, Y - 14); e('touchMove', X + 2, Y - 30); p.wait_for_timeout(220); confere('para cima e para baixo não levanta', not ar()); e('touchEnd'); p.wait_for_timeout(500)
            o = p.locator('[data-ip="eq,0"]').bounding_box(); X, Y = o['x'] + 40, o['y'] + 40; e('touchStart', X, Y); p.wait_for_timeout(200); confere('segurar um instante levanta', ar()); e('touchEnd'); p.wait_for_timeout(250); confere('soltar sem mover vale como toque', not ar() and p.locator('.it-caixa').count() == 1 and p.evaluate('S.l.eq[0].s') == 'bolsa'); p.evaluate('fecharModal()')
        # adicionar
        # lugares: capacidade pelo lápis, prévia e o automático do Corpo
        T('[data-local=corpo]'); T('[data-esq="1"]'); auto = p.evaluate("3+em('for')"); confere('mais um espaço no Corpo', p.input_value('#espMax') == str(auto + 1) and p.locator('#espBol .dot').count() == auto + 1); T('#espOk'); confere('Corpo guarda o número', p.evaluate("S.f.e_corpo") == str(auto + 1) and f'/ {auto + 1}' in p.locator('#u_corpo').inner_text())
        T('[data-local=corpo]'); T('#espAuto'); T('#espOk'); confere('Corpo volta ao automático', p.evaluate("S.f.e_corpo") == '' and p.evaluate("smax('corpo')") == auto)
        T('[data-local=""]'); T('#espOk'); confere('espaço sem nome avisa', p.locator('.es-caixa [role=alert]').is_visible()); T('[data-esn="Montaria"]'); foto('espaco'); T('#espOk'); confere('espaço novo com o seu ícone', p.locator('#spc .sph [data-ico=lugar-cavalo]').count() == 1)
        confere('poções com cor própria', p.evaluate("[['Poção de Mana','pocao-mana'],['Poção de Arrefecimento','pocao-fria'],['Poção de Cura','pocao'],['Caixa para Fogo','caixa-de-fogo'],['Estojo de Mapa','estojo-de-mapa'],['Bolsa de Componentes','bolsa-de-componentes'],['Mochila Pequena','mochila']].every(([n,a])=>Itens.arte('eq',{n})===a)&&Itens.arte('arm',{n:'Adaga de veneno'})==='adaga'"))
        p.evaluate("Inventario.abrir('arm')"); p.wait_for_timeout(350); foto('adicionar'); confere('lista cabe', p.locator('.inv-caixa').evaluate('e=>e.scrollWidth<=e.clientWidth+1')); p.evaluate('fecharModal()')
        # rolar a partir da janela
        T('[data-item="arm,0"]'); T('.it-rola'); p.wait_for_timeout(200); confere('rolar fecha a janela', p.locator('.it-caixa').count() == 0)
        confere('nenhuma imagem pedida', not perdidas, perdidas[:4]); p.close()
    b.close()
print('FALHAS:', falhas) if falhas else print('OK · itens'); sys.exit(bool(falhas))
