"""0.34.0: Criar personagem passo a passo. Do botão à ficha pronta, com o rascunho guardado, as contas do livro e nada rolado sozinho."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
def pagina(b, larg, alt, tema='Livro'):
    p = b.new_page(viewport={'width': larg, 'height': alt}, has_touch=larg < 700, service_workers='block'); p.set_default_timeout(6000)
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:500]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:cfg',localStorage.getItem('ficha:cfg')||JSON.stringify({tema:'%s',livro1:1}))" % (json.loads(Path('versao.json').read_text())['numero'], tema))
    p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(500); return p
def foto(p, n):
    if FOTOS: p.wait_for_timeout(250); p.screenshot(path=f'{FOTOS}/{n}.png')
vai = lambda p: p.click('[data-cria=vai]')
livro = lambda p: (p.click('.pa-txt [data-cria=livro]'), p.locator('.pa-folha .livro').first.inner_text(), p.click('.pa-folha [data-cria=fecha]'))[1]
abre = lambda p, k: p.click(f'.pa-sl[data-crv={k}]')
fecha = lambda p: p.click('.pa-folha .btn.main')
esc = lambda p, a, v: p.click(f'[data-cria={a}][data-crv="{v}"]')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = pagina(b, 1200, 860); n0 = p.evaluate('Object.keys(B.fichas).length'); foto(p, '0-lista')
    p.click('#novapp'); confere('abre no primeiro passo, com o texto do livro a um toque', p.locator('.cr-n .on').inner_text().startswith('Raça') and len(livro(p)) > 200)
    confere('nada do estilo das barras do app na janela', p.evaluate("!document.querySelector('#modal nav,#modal header,#modal footer')"))
    esc(p, 'passo', 'eu'); p.click('[data-cria=sorteia]'); confere('sugere um nome', len(p.input_value('#crnome')) > 2); p.fill('#crnome', 'Tessa'); esc(p, 'passo', 'raca')
    esc(p, 'raca', 'Humano'); confere('o resumo da raça aparece ao lado', 'Versatilidade' in p.locator('.pa-txt').inner_text() and 'Versatilidade' in livro(p)); p.wait_for_timeout(700); confere('a raça está viva no palco', p.locator('.pa-cam canvas.on').count() == 1); foto(p, '1-raca'); vai(p)
    esc(p, 'orig', 'Nobre'); foto(p, '2-origem'); vai(p); esc(p, 'cls', 'Elementar'); foto(p, '3-classe'); confere('a classe mostra Vida e Mana', 'Mana' in p.locator('.pa-txt').inner_text() and 'Pontos de Mana no 1' in livro(p)); vai(p); esc(p, 'esc', 'elem2|Ar'); vai(p)
    confere('os atributos já vêm distribuídos para a classe', p.evaluate("JSON.parse(localStorage['ficha:criando']).D.pa.b.int") >= 14); confere('sem botões de fechar no painel de atributos', p.locator('#atg [data-atx=ok]').count() == 0); foto(p, '4-atributos'); vai(p)
    v = p.evaluate("(()=>{const D=JSON.parse(localStorage['ficha:criando']).D;return Atrib.comRaca(D.pa.b,Atrib.bonusRaca('Humano'),D.pa.esc)})()"); mi = (v['int'] - 10) // 2; tot = 4 + mi + 1
    confere('graduações = classe + INT + 1 do Humano', p.locator('.cr-q b').inner_text() == str(tot), (p.locator('.cr-q').inner_text(), tot))
    am = p.evaluate("SK.findIndex(s=>s[0]=='Artes Mágicas')"); [esc(p, 'mais', am) for _ in range(tot)]
    confere('não passa do total', p.locator('[data-cria=mais]:enabled').count() == 0); confere('perícia de classe ganha +2', p.locator(f'.cr-p:has([data-crv="{am}"])>i').inner_text() == f'+{mi + tot + 2}'); esc(p, 'menos', am); foto(p, '5-pericias'); vai(p)
    confere('talento sem o pré-requisito vai ao fim e diz o que falta', 'Falta:' in p.locator('.cr-li .cr-o').last.inner_text() and 'Falta:' not in p.locator('.cr-li .cr-o').first.inner_text()); esc(p, 'tal', 'Vigoroso'); foto(p, '6-talento'); vai(p)
    Q = p.evaluate("(()=>{const a=S;S={cls:[{n:'Elementar',l:'1'}]};const q=magQt();S=a;return q})()"); cat = list(Q)[0]
    for i in range(Q[cat] + 1): p.locator('.cr-li .cr-o:not(.on)').nth(i).click()
    confere('magias: no máximo as da tabela, a nova entra no lugar', p.evaluate("JSON.parse(localStorage['ficha:criando']).D.known.length") == Q[cat] if len(Q) == 1 else True, Q)
    p.fill('.cr-b', 'fogo'); confere('a busca não perde o cursor', p.evaluate("document.activeElement.matches('.cr-b')")); p.fill('.cr-b', ''); foto(p, '7-magias')
    # fechar e voltar: o rascunho continua, e nenhuma ficha pela metade
    p.click('.cr-x'); confere('fechar não cria ficha pela metade', p.evaluate('Object.keys(B.fichas).length') == n0); confere('o botão vira Continuar', 'Continuar criando Tessa' in p.locator('#novapp').inner_text()); p.reload(); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400); p.evaluate('aba(3)'); foto(p, '7b-continuar'); p.click('#novapp')
    confere('volta no mesmo passo, com tudo', p.locator('.cr-n .on').inner_text().startswith('Magias') and p.locator('.pa-tt b').inner_text().lower() == 'tessa'); vai(p)
    p.click('[data-cria=media]'); confere('Nobre recebe o dobro da riqueza', p.input_value('[data-crpo]') == '140', p.input_value('[data-crpo]'))
    p.locator('.cr-li .cr-o', has_text='Adaga').first.click(); p.locator('.cr-e button', has_text='leves').last.click(); p.locator('.cr-li .cr-o', has_text='Couro').first.click(); p.locator('.cr-e button', has_text='Poções').click(); [p.locator('.cr-li .cr-o').first.click() for _ in range(2)]
    confere('o que sobra desconta as compras (Adaga 2, Couro 10, poções 2 × 50)', 'Sobram 28 PO' in p.locator('.cr-q').inner_text(), p.locator('.cr-q').inner_text()); foto(p, '8-equipamento'); vai(p); confere('nome e imagem antes do Altar', p.get_attribute('#modal', 'data-k') == 'eu' and p.input_value('#crnome') == 'Tessa'); vai(p)
    abre(p, 'hex'); p.fill('[data-crf=hex_n]', 'Eco das cinzas'); p.select_option('[data-crf=hex_a]', 'sab'); p.fill('[data-crf=excl]', 'Guarda brasas de cada magia'); fecha(p); abre(p, 'alin'); p.select_option('[data-crf=alin]', 'Neutro e Bom'); p.select_option('[data-crf=mana]', 'Fogo'); fecha(p); foto(p, '9-pronto'); known = p.evaluate("JSON.parse(localStorage['ficha:criando']).D.known"); vai(p); p.wait_for_timeout(500); foto(p, '10-ficha')
    f = p.evaluate("({...S.f})"); mc = (v['con'] - 10) // 2; md = (v['des'] - 10) // 2
    confere('a ficha abre pronta em modo de jogo', p.evaluate("aba.n===0 && document.body.dataset.modo") == 'jogo' and f['nome'] == 'Tessa' and p.locator('#modal').count() == 0)
    confere('raça, origem e classe', (f['raca'], f['orig'], p.evaluate("S.cls[0].n+S.cls[0].l"), f['desl'], f['tam'], f['alin'], f['mana']) == ('Humano', 'Nobre', 'Elementar1', '9 m', 'Médio', 'Neutro e Bom', 'Fogo'), f)
    confere('Vida 6 + CON + 3 do Vigoroso, e Mana 15', (f['pv'], f['pvm'], f['pm'], f['pmm']) == (str(9 + mc),) * 2 + ('15',) * 2, (f['pv'], f['pm'])); confere('CA com o Couro', f['ca'] == str(11 + md), f['ca']); confere('dinheiro que sobrou', f['mo_po'] == '28')
    confere('graduações e total batem com o passo', f['sg%d' % am] == str(tot - 1) and p.evaluate("sk(%d)" % am) == mi + tot - 1 + 2, p.evaluate("sk(%d)" % am)); confere('resta 1 graduação na conta da ficha', p.evaluate("document.querySelector('#gr_r').textContent") == '1', p.evaluate("document.querySelector('#gr_r').textContent"))
    confere('bônus da origem entram uma vez', p.evaluate("(()=>{const i=SK.findIndex(s=>s[0]=='Diplomacia');upd();upd();return S.f['so'+i]})()") == '1'); confere('talento, magias e itens', p.evaluate("[S.l.tal[0].n,S.l.arm.length,S.l.arv.length,S.l.eq.length,S.l.eq[0].q].join()") == 'Vigoroso,1,1,1,2' and p.evaluate('S.known') == known, p.evaluate("[S.l,S.known]"))
    confere('textos do livro e Habilidade Exclusiva', f['hex_n'] == 'Eco das cinzas' and f['hex_a'] == 'sab' and f['hex'].startswith('Guarda brasas') and 'excl' not in f and not f.get('regras') and p.evaluate("!!(S.f.raciais&&S.f.origem&&S.f.classeinfo)")); confere('o rascunho sai', p.evaluate("!localStorage['ficha:criando']"))
    # Paladino já nasce servindo a divindade, com o bônus dela
    p.evaluate('aba(3)'); p.click('#novapp'); esc(p, 'passo', 'cls'); esc(p, 'cls', 'Paladino'); esc(p, 'passo', 'esc'); esc(p, 'esc', 'div|Tharion'); esc(p, 'passo', 'fim'); vai(p); p.wait_for_timeout(300)
    confere('Paladino: divindade na ficha', p.evaluate("S.dv.d.join()+S.f.div") == 'TharionTharion' and p.evaluate("S.f['so'+SK.findIndex(s=>s[0]=='Avaliação')]") == '1', p.evaluate("[S.dv,S.f.div]"))
    # tudo pulado: não trava nem erra
    p.evaluate('aba(3)'); p.click('#novapp'); [vai(p) for _ in range(10)]; p.wait_for_timeout(300); confere('dá para pular tudo', p.evaluate('Object.keys(B.fichas).length') == n0 + 3)
    # dados da riqueza só no toque
    p.evaluate('aba(3)'); p.click('#novapp'); esc(p, 'passo', 'cls'); esc(p, 'cls', 'Monge'); esc(p, 'passo', 'eq'); confere('nada rolado sozinho', p.input_value('[data-crpo]') == ''); p.click('[data-cria=rola]'); p.wait_for_function("document.querySelector('[data-crpo]').value!==''", timeout=25000)
    confere('rolar a riqueza preenche o valor (1d6 × 10)', p.input_value('[data-crpo]') in [str(i * 10) for i in range(1, 7)], p.input_value('[data-crpo]')); foto(p, '11-riqueza'); p.close()
    c = pagina(b, 390, 844, 'Padrão'); c.tap('#novapp'); foto(c, 'c0'); c.tap('[data-cria=raca][data-crv="Meio-Elfo"]'); c.wait_for_timeout(700); foto(c, 'c1'); confere('no celular, a arte, o resumo e a faixa cabem juntos', c.evaluate("(()=>{const t=document.querySelector('.pa-txt').getBoundingClientRect(),f=document.querySelector('.pa-fita').getBoundingClientRect();return t.top>200&&t.bottom<=f.top+1&&f.bottom<innerHeight-40})()"))
    for i, k in enumerate(['orig', 'cls', 'atr', 'per', 'tal', 'mag', 'eq', 'fim']): 
        c.tap('[data-cria=vai]'); c.wait_for_timeout(150)
        if k == 'cls': c.evaluate("document.querySelector('.pa-fita [data-crv=Paladino]').click()"); c.wait_for_timeout(500); c.evaluate("document.querySelector('.cr-c').scrollTop=0")
        confere(f'{k}: nada passa da largura do celular', c.evaluate("(()=>{const l=document.querySelector('.cr-c');return l.scrollWidth<=l.clientWidth+1})()"), c.evaluate("[document.querySelector('.cr-c').scrollWidth,document.querySelector('.cr-c').clientWidth]")); foto(c, 'c' + str(i + 2))
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · criar personagem'); sys.exit(1 if falhas else 0)
