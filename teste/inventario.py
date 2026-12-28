"""Catálogo no site montado sem acesso à rede."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(viewport={'width':360,'height':800},has_touch=True,service_workers='block')
    p.set_default_timeout(4000)
    def serve(r):
        f=Path(r.request.url.split('?')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file() and Path.cwd() in f.resolve().parents:r.fulfill(path=f)
        else:r.abort()
    p.route('**/*',serve)
    erros=[]
    p.on('pageerror',lambda e:erros.append(str(e)))
    p.add_init_script("localStorage.setItem('ficha:notas','"+json.loads(Path('versao.json').read_text())['numero']+"')")
    p.add_init_script(path='teste/entra.js')
    p.add_init_script("""const f={id:'a',criada:1,atualizado:1,f:{nome:'Cibelé'},l:{eq:[{n:'Objeto de teste',q:'5',s:'corpo'}]}};
      localStorage.setItem('ai-fichas',JSON.stringify({v:3,atual:'a',fichas:{a:f},apagadas:{},custom:[],mesas:{m:{itens:[{n:'Item de teste',k:'3 PO',d:'Teste do mestre'}]}}}));""")
    p.goto('https://teste.local/')
    p.wait_for_timeout(4800)
    def linhas(k):
        return p.evaluate("k=>JSON.parse(localStorage.getItem('ai-fichas')).fichas.a.l[k]||[]",k)
    def tap(q):
        p.locator(q).first.tap()
        p.wait_for_timeout(340)
    add='[data-la=eq]'
    p.locator(add).evaluate('b=>b.closest("details").open=true')
    tap(add)
    assert p.locator('.inv-lista h3').all_text_contents()==['Itens mundanos','Poções','Itens da mesa',*p.evaluate('MUNDANOS.map(g=>g[0])'),*p.evaluate("GRP('arm').map(g=>g[0])"),'Escudos','Armaduras leves','Armaduras médias','Armaduras pesadas']
    assert p.locator('.inv-caixa').evaluate('x=>x.scrollWidth<=x.clientWidth')
    p.screenshot(path='/tmp/catalogo110.png')
    p.fill('.inv-caixa input','adaga')
    tap('.inv-ab')
    assert 'Acuidade.' in p.locator('.inv-ex').inner_text()
    tap('[data-ija]')
    assert linhas('arm')[0]['n']=='Adaga' and linhas('arm')[0]['k']=='2 PO'
    tap(add)
    tap('[data-icat="Armaduras"]')
    p.select_option('.inv-onde select','cinto')
    tap('.inv-ad');tap('.inv-acao .main')
    assert linhas('arv')[0]['s']=='cinto'
    assert linhas('arv')[0]['lv']=='Escudos'
    tap(add)
    p.fill('.inv-caixa input','pocao de vida')
    tap('.inv-ad');tap('.inv-acao .main')
    tap(add)
    tap('[data-pk="eq,,"]')
    assert p.locator('.it-caixa .it-n').input_value()=='';p.fill('.it-caixa .it-n','Tocha azul');tap('.it-caixa [data-fecha]')
    assert linhas('eq')[-1]['n']=='Tocha azul'
    assert len(linhas('eq'))==3
    p.evaluate('document.querySelector("nav [data-t=\\"2\\"]").click()');p.wait_for_timeout(450)
    tap('[data-sm="6"]')
    assert p.locator('#sp6 .volume').count()==2+p.evaluate('MUNDANOS.flatMap(g=>g[1]).length')
    tap('#sp6 .nm')
    assert '1d8 + 2 Pontos de Vida' in p.locator('#sp6 .livro').first.inner_text()
    tap('[data-pocao="p,1"]')
    assert linhas('eq')[-1]['k']=='50 PO' and linhas('eq')[-1]['e']=='0,5'
    tap('nav [data-t="0"]')
    tap('[data-entrega]')
    assert 'Entre na conta' in p.locator('.inv-envio').inner_text()
    assert not p.locator('#porBt,#porArquivo,#arquivoItem').count()
    tap('[data-fecha]')
    dev=p.context.new_cdp_session(p)
    def mover(tipo,x=0,y=0):
        dev.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[] if tipo=='touchEnd' else [{'x':x,'y':y}]})
    # segura o item com o dedo e leva até a barra de baixo
    def drag(sucesso,lote=0):
        a=p.locator('.inv-ab').first.bounding_box()
        z=p.locator('.inv-alvo').bounding_box()
        x,y=a['x']+37,a['y']+30
        mover('touchStart',x,y);p.wait_for_timeout(420)
        for i in range(1,6):
            mover('touchMove',x+(150-x)*i/5,y+(z['y']+(12 if sucesso else -42)-y)*i/5)
            p.wait_for_timeout(60)
        p.wait_for_timeout(120)
        if lote:assert p.locator('.inv-flutua').inner_text()==str(lote)+' itens',p.locator('.inv-flutua').inner_text()
        mover('touchEnd')
        p.wait_for_timeout(1100 if sucesso else 400)  # Aguarda a rolagem até o item adicionado.
    tap(add)
    p.fill('.inv-caixa input','pocao de vida')
    drag(False)
    assert len(linhas('eq'))==4
    drag(True)
    assert len(linhas('eq'))==5 and linhas('eq')[-1]['n']=='Poção de Vida Menor'
    # O próximo toque também usa a mesma sessão e o mesmo dispositivo simulado.
    p.locator(add).scroll_into_view_if_needed()
    xy=p.locator(add).bounding_box()
    dev.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':xy['x']+30,'y':xy['y']+15}]})
    p.wait_for_timeout(90)
    dev.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.wait_for_timeout(350)
    assert p.locator('.inv-caixa').is_visible()

    # rolar com o dedo não levanta o item
    y0=p.locator('.inv-lista').evaluate('e=>e.scrollTop')
    mover('touchStart',120,520)
    for i in range(1,8):mover('touchMove',120,520-25*i);p.wait_for_timeout(16)
    assert not p.locator('.inv-flutua').count()
    mover('touchEnd');p.wait_for_timeout(500)
    assert p.locator('.inv-lista').evaluate('e=>e.scrollTop')>y0
    p.fill('.inv-caixa input','adaga')
    p.locator('.inv-ab').first.drag_to(p.locator('.inv-alvo'))
    p.wait_for_timeout(350)
    assert len(linhas('arm'))==2
    for k,abas in [('arm',['Tudo','Simples','Marciais','Exóticas','Corpo a corpo','À distância']),('arv',['Tudo','Leves','Médias','Pesadas','Escudos']),('eq',['Tudo','Mundanos','Poções','Da mesa',*p.evaluate('MUNDANOS.map(g=>g[0])'),'Armas','Armaduras'])]:
        chave='[data-la='+k+']'
        p.locator(chave).evaluate('b=>b.closest("details").open=true')
        p.wait_for_timeout(700)
        tap(chave)
        assert p.locator('[data-icat]').all_text_contents()==abas
        antes=[len(linhas(l)) for l in ['arm','arv','eq']]
        assert p.is_disabled('.inv-acao .main')
        # dois do primeiro e um de outra aba
        tap('.inv-ad');tap('.inv-item.na [data-imq="1"]')
        tap('[data-icat="'+{'arm':'Marciais','arv':'Médias','eq':'Poções'}[k]+'"]')
        tap('.inv-ad')
        assert p.locator('.inv-acao .main').inner_text()=='Adicionar 3 itens'
        assert p.locator('[data-ifora]').count()==2
        drag(False,2)
        assert [len(linhas(l)) for l in ['arm','arv','eq']]==antes
        if k=='arv':drag(True,2)
        else:tap('.inv-acao .main')
        dif=[len(linhas(l))-i for l,i in zip(['arm','arv','eq'],antes)]
        assert dif=={'arm':[3,0,0],'arv':[0,3,0],'eq':[0,0,3]}[k],dif
    # o ＋ de um lugar já abre com ele escolhido; tirar da lista de baixo
    tap('[data-iadd=bolsa]')
    assert p.locator('.inv-onde select').input_value()=='bolsa'
    tap('.inv-ad');tap('[data-ifora]')
    assert p.is_disabled('.inv-acao .main') and p.locator('.inv-cesta').is_hidden()
    tap('.it-x')
    dev.detach()
    p.evaluate('document.querySelector("nav [data-t=\\"2\\"]").click()');p.wait_for_timeout(450)
    tap('[data-sm="3"]')
    def estilo(q):
        return p.locator(q+' .lv-cab h1').first.evaluate('x=>{let s=getComputedStyle(x);return [s.fontSize,s.fontWeight,s.letterSpacing]}')
    padrao=estilo('#tls')
    tap('[data-sm="6"]')
    assert estilo('#sp6')==padrao
    assert p.evaluate('''()=>{const eq=POCOES.map(p=>({...p,e:'2',q:'2'}));eq.push({...eq[0],k:'25 PO'});arruma({l:{eq}});return eq.map(r=>espDe('eq',r))}''')==[1,1,4]
    assert not erros,erros
    print('OK · toque, arraste, poções, item avulso, envio exige conta')
    b.close()
