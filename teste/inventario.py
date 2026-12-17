"""Catálogo e entregas no site montado, sem acesso à rede. O rádio é simulado."""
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
    assert p.locator('.inv-lista h3').all_text_contents()==['Armas','Escudos','Armaduras','Itens mundanos','Poções','Itens da mesa']
    assert p.locator('.inv-caixa').evaluate('x=>x.scrollWidth<=x.clientWidth')
    p.screenshot(path='/tmp/catalogo110.png')
    p.fill('.inv-caixa input','adaga')
    tap('.inv-item')
    assert linhas('arm')[0]['n']=='Adaga' and linhas('arm')[0]['k']=='2 PO'
    tap(add)
    p.select_option('.inv-caixa select',label='Escudos')
    tap('.inv-item')
    assert linhas('arv')[0]['lv']=='Escudos'
    tap(add)
    p.fill('.inv-caixa input','pocao de vida')
    tap('.inv-item')
    tap(add)
    tap('[data-pk="eq,,"]')
    assert len(linhas('eq'))==3
    tap('nav [data-t="2"]')
    tap('[data-sm="6"]')
    assert p.locator('#sp6 .volume').count()==2
    tap('#sp6 .nm')
    assert '1d8 + 2 Pontos de Vida' in p.locator('#sp6 .livro').first.inner_text()
    tap('[data-pocao="1"]')
    assert linhas('eq')[-1]['k']=='50 PO' and linhas('eq')[-1]['e']=='0,5'
    tap('nav [data-t="0"]')
    tap('[data-entrega]')
    tap('#envItem')
    p.fill('.inv-caixa input','de mana')
    tap('.inv-item')
    with p.expect_download() as d:tap('#porArquivo')
    item=d.value.path().read_bytes()
    assert set(json.loads(item))=={'t','v','tipo','item'}
    tap('[data-fecha]')
    tap('[data-entrega]')
    def importar(buf):
        p.set_input_files('#arquivoItem',{'name':'item.json','mimeType':'application/json','buffer':buf})
        p.wait_for_timeout(150)
    importar(b'{"t":"ficha-almas-impuras"}')
    assert not p.locator('#aceitarItem').count()
    importar(item)
    tap('[data-fecha]')
    assert len(linhas('eq'))==4
    tap('[data-entrega]')
    importar(item)
    tap('#aceitarItem')
    assert len(linhas('eq'))==5 and linhas('eq')[-1]==linhas('eq')[-2]
    p.evaluate("""()=>window.Capacitor={getPlatform:()=>'android',Plugins:{ItensBluetooth:{
      preparar:async()=>({aparelhos:[{id:'AA:BB',nome:'Teste'}]}),
      transferir:async d=>{if(d.destino)window.copia=d.texto;return {texto:window.copia,nome:'Teste'};},
      cancelar:async()=>{}
    }}}""")
    tap('[data-entrega]')
    tap('#envItem')
    p.select_option('.inv-caixa select',label='Itens da mesa')
    tap('.inv-item')
    tap('#porBt')
    tap('#aparelhos button')
    tap('[data-entrega]')
    tap('#recBt')
    assert len(linhas('eq'))==5
    tap('#aceitarItem')
    assert linhas('eq')[-1]['d']=='Teste do mestre' and len(linhas('eq'))==6
    dev=p.context.new_cdp_session(p)
    def drag(sucesso,lote=False):
        a=p.locator('.inv-alca').first.bounding_box()
        z=p.locator('.inv-alvo').bounding_box()
        x,y=a['x']+20,a['y']+20
        def mover(tipo,x,y):
            dev.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[] if tipo=='touchEnd' else [{'x':x,'y':y}]})
        mover('touchStart',x,y)
        for i in range(1,6):
            mover('touchMove',x+(150-x)*i/5,y+(z['y']+(12 if sucesso else -42)-y)*i/5)
            p.wait_for_timeout(60)
        p.wait_for_timeout(120)
        if lote:assert p.locator('.inv-flutua').inner_text()=='2 itens'
        mover('touchEnd',0,0)
        p.wait_for_timeout(1100 if sucesso else 400)  # Aguarda a rolagem até o item adicionado.
    tap(add)
    p.fill('.inv-caixa input','pocao de vida')
    drag(False)
    assert len(linhas('eq'))==6
    drag(True)
    assert len(linhas('eq'))==7 and linhas('eq')[-1]['n']=='Poção de Vida Menor'
    # O próximo toque também usa a mesma sessão e o mesmo dispositivo simulado.
    p.locator(add).scroll_into_view_if_needed()
    xy=p.locator(add).bounding_box()
    dev.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':xy['x']+30,'y':xy['y']+15}]})
    p.wait_for_timeout(90)
    dev.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.wait_for_timeout(350)
    assert p.locator('.inv-caixa').is_visible()

    p.fill('.inv-caixa input','adaga')
    p.locator('.inv-item').first.drag_to(p.locator('.inv-alvo'))
    p.wait_for_timeout(350)
    assert len(linhas('arm'))==2
    for k,categorias in [('arm',['Armas']),('arv',['Escudos','Armaduras']),('eq',[])]:
        chave='[data-la='+k+']'
        p.locator(chave).evaluate('b=>b.closest("details").open=true')
        p.wait_for_timeout(700)
        tap(chave)
        if categorias:assert p.locator('.inv-lista h3').all_text_contents()==categorias
        tap('.inv-acao button')
        antes=[len(linhas(l)) for l in ['arm','arv','eq']]
        tap('.inv-item')
        if k=='arm':
            p.locator('.inv-item').nth(1).tap()
        else:
            p.select_option('.inv-caixa select',label='Armaduras' if k=='arv' else 'Poções')
            tap('.inv-item')
        assert p.locator('.inv-acao .main').inner_text().endswith('(2)')
        drag(False,True)
        assert [len(linhas(l)) for l in ['arm','arv','eq']]==antes
        drag(True,True)
        assert [len(linhas(l))-i for l,i in zip(['arm','arv','eq'],antes)]=={'arm':[2,0,0],'arv':[0,2,0],'eq':[1,0,1]}[k]
    dev.detach()
    tap('nav [data-t="2"]')
    tap('[data-sm="3"]')
    def estilo(q):
        return p.locator(q+' .lv-cab h1').first.evaluate('x=>{let s=getComputedStyle(x);return [s.fontSize,s.fontWeight,s.letterSpacing]}')
    padrao=estilo('#tls')
    tap('[data-sm="6"]')
    assert estilo('#sp6')==padrao
    assert p.evaluate('''()=>{const eq=POCOES.map(p=>({...p,e:'2',q:'2'}));eq.push({...eq[0],k:'25 PO'});arruma({l:{eq}});return eq.map(r=>espDe('eq',r))}''')==[1,1,4]
    assert not erros,erros
    print('OK · toque, arraste, poções, item avulso, arquivo e Bluetooth simulado')
    b.close()
