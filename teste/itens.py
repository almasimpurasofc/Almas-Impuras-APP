"""0.38.0: gravuras, cartões, janela do item, quadros por lugar, arrastar, adicionar, ficha vista e largura."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, re, sys
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
ART = json.loads(Path('src/itens-arte.js').read_text().split('ART=')[1].rstrip().rstrip(';'))
confere('cada gravura tem os dois arquivos', all(Path(f'armas/{a}.webp').is_file() and Path(f'armas/m/{a}.webp').is_file() for a in ART))
confere('nenhum arquivo sobrando', {f.stem for f in Path('armas').glob('*.webp')} == set(ART) == {f.stem for f in Path('armas/m').glob('*.webp')})
confere('gravuras no cache do site', all(f"'./armas/m/{a}.webp'" in Path('sw.js').read_text() for a in ART))
FICHA = """()=>{const f=novaFicha('Naim');arruma(f);Object.assign(f.f,{for:'16',des:'14',pv:'20',pvm:'30',mo_po:'145',e_cinto:'4',e_bolsa:'8'});f.cls=[{n:'Paladino',l:'3'}];
 const L=(k,n)=>{for(let g=0;g<GRP(k).length;g++){const j=GRP(k)[g][2].findIndex(x=>x[0]===n);if(j>=0)return linhaDoLivro(k,g,j)}};
 f.l.arm=[L('arm','Espada Longa'),{...L('arm','Tridente'),s:''},{n:'Presa de Thenebris',d:'2d6 Ct',s:'bolsa',e:'1'}];f.l.arv=[L('arv','Cota de Malha'),L('arv','Escudo Médio')];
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
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1})" % (json.loads(Path('versao.json').read_text())['numero'], tema))
        def foto(n):
            if FOTOS: p.wait_for_timeout(350); p.screenshot(path=f'{FOTOS}/{larg}-{n}.png', full_page=False)
        T = (lambda s: p.tap(s)) if cel else (lambda s: p.click(s))
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400); p.evaluate(FICHA); p.evaluate('aba(0)'); p.wait_for_timeout(200)
        achou = p.evaluate("['arm','arv'].flatMap(k=>GRP(k).flatMap(g=>g[2].map(x=>[x[0],Itens.arte(k,{n:x[0]})])))"); norm = lambda n: re.sub('[^a-z]+', '-', __import__('unicodedata').normalize('NFD', n.lower()).encode('ascii', 'ignore').decode()).strip('-')
        confere('toda arma, armadura e escudo do livro tem a sua', all(norm(n) == a for n, a in achou), [x for x in achou if norm(x[0]) != x[1]])
        confere('item inventado acha pelo nome', p.evaluate("[['Punhal negro','adaga'],['Machado do avô','machado-de-guerra'],['Escudo torto','escudo-medio']].every(([n,a])=>Itens.arte('arm',{n})===a)&&Itens.arte('eq',{n:'Coisa'})==='bau'&&Itens.arte('eq',{n:'Coisa',im:'../x'})==='bau'"))
        p.click('#rtab button:has-text("Itens")'); p.evaluate("document.querySelectorAll('#fh details.card').forEach(d=>d.open=true)"); p.wait_for_timeout(500); foto('itens')
        confere('sem inventário repetido', p.locator('#spc [data-ip]').count() == 8, p.locator('#spc [data-ip]').count()); confere('nome malicioso é só texto', p.locator('#spc img[src=x]').count() == 0)
        confere('sem lugar tem o seu bloco', p.locator('#l_ [data-ip]').count() == 2); confere('nada passa da largura', p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        # total acompanha o atributo
        a = p.locator('#L_arm .it-ro b').first.inner_text(); p.evaluate("S.f.for='20';upd()"); d = p.locator('#L_arm .it-ro b').first.inner_text(); confere('o ataque acompanha a Força', int(d) == int(a) + 2, (a, d))
        # janela da arma
        T('[data-item="arm,1"]'); p.wait_for_timeout(350); foto('tridente'); cx = p.locator('.it-caixa'); confere('abre a arma', cx.locator('.it-n').input_value() == 'Tridente' and cx.locator('.it-pr img').evaluate('e=>e.naturalWidth>50'))
        confere('explica as propriedades', cx.locator('.it-ex p').count() >= 1); confere('janela cabe na tela', cx.evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1}'))
        T('[data-ls="arm,1,corpo"]'); confere('guardar no corpo', p.evaluate("S.l.arm[1].s") == 'corpo' and p.locator('#l_corpo [data-ip="arm,1"]').count() == 1)
        T('[data-iar=abre]'); foto('galeria'); T('[data-iar=lanca]'); confere('trocar a imagem', p.evaluate("S.l.arm[1].im") == 'lanca' and 'm/lanca.webp' in p.locator('[data-item="arm,1"] img').get_attribute('src')); T('[data-iar=abre]'); T('[data-iar=""]'); confere('voltar ao desenho do nome', p.evaluate("!('im' in S.l.arm[1])"))
        p.fill('.it-n', 'Adaga do Mar'); confere('mudar o nome troca o desenho e o cartão', 'adaga' in cx.locator('.it-pr img').get_attribute('src') and p.locator('[data-item="arm,1"] .it-t b').inner_text().lower() == 'adaga do mar')
        T('.it-caixa [data-lr]'); confere('remover pede confirmação', p.evaluate('S.l.arm.length') == 3); T('.it-caixa [data-lr]'); confere('segundo toque remove', p.evaluate('S.l.arm.length') == 2 and p.locator('.it-caixa').count() == 0)
        # quantidade
        T('[data-ip="eq,0"]'); T('[data-iqt="1"]'); confere('mais um', p.evaluate('S.l.eq[0].q') == '4' and p.locator('[data-ip="eq,0"] em').inner_text() == '×4'); foto('pocao'); T('.it-x')
        # arrastar
        p.locator('#l_bolsa').scroll_into_view_if_needed(); p.wait_for_timeout(200); o = p.locator('[data-ip="eq,0"]').bounding_box(); z = p.locator('[data-iz=bolsa]').bounding_box(); X, Y, X2, Y2 = o['x'] + 40, o['y'] + 40, z['x'] + z['width'] / 2, z['y'] + 60
        if cel:
            c = p.context.new_cdp_session(p); e = lambda t, x=None, y=None: c.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if x is None else [{'x': x, 'y': y}]}); e('touchStart', X, Y); p.wait_for_timeout(420); [e('touchMove', X + (X2 - X) * i / 8, Y + (Y2 - Y) * i / 8) for i in range(1, 9)]; e('touchEnd')
        else: p.mouse.move(X, Y); p.mouse.down(); p.mouse.move(X2, Y2, steps=8); p.mouse.up()
        p.wait_for_timeout(200); confere('segurar e arrastar muda de lugar', p.evaluate('S.l.eq[0].s') == 'bolsa', p.evaluate('S.l.eq[0].s')); confere('arrastar não abre a janela', p.locator('.it-caixa').count() == 0)
        # adicionar
        p.evaluate("Inventario.abrir('arm')"); p.wait_for_timeout(350); foto('adicionar'); confere('lista cabe', p.locator('.inv-caixa').evaluate('e=>e.scrollWidth<=e.clientWidth+1')); p.evaluate('fecharModal()')
        # rolar a partir da janela
        T('[data-item="arm,0"]'); T('.it-rola'); p.wait_for_timeout(200); confere('rolar fecha a janela', p.locator('.it-caixa').count() == 0)
        confere('nenhuma gravura faltando', not perdidas, perdidas[:4]); p.close()
    b.close()
print('FALHAS:', falhas) if falhas else print('OK · itens'); sys.exit(bool(falhas))
