"""Produção do Caçador e inventário com toque, sem contas reais."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(viewport={'width':360,'height':800},has_touch=True,service_workers='block')
    p.set_default_timeout(4800)
    def serve(r):
        f=Path(r.request.url.split('?')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file() and Path.cwd() in f.resolve().parents:r.fulfill(path=f)
        else:r.abort()
    p.route('**/*',serve)
    erros=[]
    p.on('pageerror',lambda e:(print(e,e.stack),erros.append(str(e))))
    p.add_init_script("localStorage.setItem('ficha:notas','"+json.loads(Path('versao.json').read_text())['numero']+"')")
    p.add_init_script(path='teste/entra.js')
    p.add_init_script("""if(!localStorage.getItem('ai-fichas')){
    const f={id:'a',criada:1,atualizado:1,f:{nome:'Caçadora',sab:'16',mana:'Fogo',e_bolsa:'8'},cls:[{n:'Caçador',l:2},{n:'Guerreiro',l:6}],l:{eq:[]}};
    localStorage.setItem('ai-fichas',JSON.stringify({v:3,atual:'a',fichas:{a:f},apagadas:{},custom:[]}))}""")
    p.goto('https://teste.local/')
    p.wait_for_timeout(5000)
    def ficha():return p.evaluate("JSON.parse(localStorage.getItem('ai-fichas')).fichas.a")
    def eq():return ficha()['l']['eq']
    def tap(sel):
        p.locator(sel).first.tap()
        p.wait_for_timeout(120)
    def abrir(sel):p.locator(sel).first.evaluate('b=>b.closest("details").open=true')
    def botao(nome):p.locator('.fl-caixa').get_by_role('button',name=nome,exact=True).first.tap()
    def largura():assert p.locator('#modal .mbox').evaluate('x=>x.scrollWidth<=x.clientWidth+1')
    assert not erros,erros
    runas='[data-uso=flechas]'
    assert not p.locator(runas).count()
    p.locator('[data-ck=l][data-cl="0"]').evaluate("b=>{b.value='4';b.dispatchEvent(new Event('input',{bubbles:true}))}")
    abrir(runas);tap(runas)
    largura()
    assert p.locator('[data-runa]').count()==8
    assert p.locator('[data-runa]').first.get_attribute('data-runa')=='Fogo'
    assert p.is_disabled('#flGravar')
    tap('#flEstoque');p.fill('#flQtd','10');botao('Adicionar')
    assert eq()[0]['q']=='10' and eq()[0]['s']=='bolsa'
    botao('Produzir flechas rúnicas')
    for v in ['-1','1.2','6']:
        p.fill('[data-runa=Fogo]',v)
        assert p.is_disabled('#flGravar'),v
    p.fill('[data-runa=Fogo]','3');p.fill('[data-runa=Ar]','2')
    p.wait_for_timeout(380)
    p.screenshot(path='/tmp/flechas-producao.png')
    tap('#flGravar')
    assert sorted(r['q'] for r in eq())==['2','3','5'],eq()
    assert p.text_content('#u_bolsa').startswith('0,5 /'),p.text_content('#u_bolsa')
    assert ficha()['flechasFeitas']==5
    tap(runas);p.fill('[data-runa=Ar]','1');assert p.is_disabled('#flGravar');botao('Cancelar')
    abrir('[data-la=eq]');tap('[data-la=eq]');p.fill('.inv-caixa input','aljava');tap('.inv-ad');tap('.inv-acao .main')
    assert eq()[-1]['n']=='Aljava'
    tap('[data-ip="eq,3"]');tap('.it-caixa [data-aljava="3"]');largura()
    for _ in range(3):botao('Guardar')
    assert len(eq())==1 and sum(eq()[0]['flechas'].values())==10,eq()
    p.fill('#flQtd','12');botao('Adicionar')
    assert sum(eq()[0]['flechas'].values())==20 and eq()[1]['q']=='2',eq()
    assert p.text_content('#u_corpo').startswith('1 /')
    assert p.text_content('#u_bolsa').startswith('0,5 /')
    p.wait_for_timeout(380)
    p.screenshot(path='/tmp/flechas-aljava.png')
    botao('Concluir');p.reload();p.wait_for_timeout(4800)
    assert eq()[0]['flechas']['Fogo']==3
    abrir('[data-uso=descanso]');tap('[data-uso=descanso]')
    assert eq()[0]['flechas']=={'Comum':20} and not ficha().get('flechasFeitas')
    tap(runas);p.fill('[data-runa=Água]','4');tap('#flGravar')
    assert eq()[0]['flechas']['Água']==4
    abrir('[data-la=eq]');tap('[data-ip="eq,0"]');tap('[data-lr="eq,0"]');tap('[data-lr="eq,0"]')
    assert all(r['s']=='bolsa' for r in eq()) and sum(int(r['q']) for r in eq())==22,eq()
    assert p.text_content('#u_bolsa').startswith('1,5 /')
    # Não debitar duas vezes. A produção é limitada por descanso e a
    # munição do token é gasta apenas quando o Caçador usa a flecha.
    def saldo():return next(x['v'] for x in ficha()['ss']['cont'] if x.get('hab')=='flechas-runicas')
    assert saldo()==5
    tap('[data-ip="eq,0"]');tap('.it-caixa [data-aljava]')
    p.locator('.fl-linha').filter(has_text='Água').get_by_text('Usar 1').tap()
    p.wait_for_timeout(300)
    assert saldo()==4 and sum(int(r['q']) for r in eq())==21
    botao('Encerrar runas após 24 h de jogo')
    assert all(not r.get('runa') for r in eq()) and ficha()['flechasFeitas']==4
    botao('Concluir')
    assert not erros,erros
    print('OK · Caçador multiclasse, estoque, elementos, limite, descanso, aljava e bolsa')
    b.close()
