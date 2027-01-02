"""0.50.0: Ataque Total, Lutar com Duas Armas, Lutar na Defensiva, talentos de ataque, Foco em Arma, Artimanhas e a página Combate."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
FOTOS = os.environ.get('FOTOS'); falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block', device_scale_factor=2 if FOTOS else 1)
    p.set_default_timeout(6000)
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
        else: r.abort()
    p.route('**/*', serve)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:modo','jogo')" % json.loads(Path('versao.json').read_text())['numero'])
    p.add_init_script(path='teste/entra.js')
    p.goto('https://teste.local/'); p.wait_for_timeout(5500)
    foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    def ficha(cls, f, arm, tal=(), extra=None):
        p.evaluate("""([cls,f,arm,tal,x])=>{fecharModal();const n=novaFicha('Teste');arruma(n);Object.assign(n.f,f);n.cls=cls;n.l.arm=arm;n.l.tal=tal.map(t=>({n:t,c:'Marcial',d:''}));Object.assign(n,x||{});B.fichas[n.id]=n;S=n;B.atual=n.id;preencher();upd()}""", [cls, f, arm, list(tal), extra])
    conta = lambda o: p.evaluate("o=>AtaqueTotal.conta(o)", o)
    atk = lambda o: [x['atk'] for x in conta(o)['l']]
    LONGA = {'n': 'Espada Longa', 'd': '1d8+3', 'p': 'Flexível (1d8 Pf)'}; CURTA = {'n': 'Espada Curta', 'd': '1d6', 'p': 'Acuidade, Leve'}; MONT = {'n': 'Montante', 'd': '2d6', 'p': 'Brutal (d6), Duas Mãos, Pesada'}; ARCO = {'n': 'Arco Longo', 'd': '1d8', 'p': 'Alcance 30 m., Duas Mãos, Munição (Flecha)'}
    CAJ = {'n': 'Cajado', 'd': '1d6', 'p': 'Dupla (1d4 Ct), Arma de Monge'}; MORD = {'n': 'Mordida', 'd': '1d6', 'p': 'Natural'}; CAUDA = {'n': 'Cauda', 'd': '1d4', 'p': 'Natural, secundária'}
    G = [{'n': 'Guerreiro', 'l': '9'}]; A = {'for': '16', 'des': '14', 'sab': '14', 'int': '14'}
    ficha(G, A, [LONGA, CURTA, MONT, ARCO, CAJ, MORD, CAUDA])
    # BBA +9, FOR +3 (corpo a corpo +12), DES +2 (distância +11)
    confere('só o BBA: +12 / +8 / +4', atk({'a': 0}) == [12, 8, 4], atk({'a': 0}))
    confere('duas armas, inábil leve: −4 e −8', atk({'a': 0, 'b': 1}) == [8, 4, 0, 4], atk({'a': 0, 'b': 1}))
    confere('duas armas, inábil não leve: −6 e −10', atk({'a': 1, 'b': 0}) == [6, 2, -2, 2], atk({'a': 1, 'b': 0}))
    confere('arma dupla: a outra ponta conta como leve, com o dano dela', atk({'a': 4, 'b': 'ponta'}) == [8, 4, 0, 4] and conta({'a': 4, 'b': 'ponta'})['l'][3]['dano'] == '1d4 Ct', conta({'a': 4, 'b': 'ponta'})['l'][3])
    confere('arma de duas mãos não aceita mão inábil', atk({'a': 2, 'b': 1}) == [12, 8, 4], atk({'a': 2, 'b': 1}))
    d = conta({'a': 0, 'def': 1}); confere('defensiva: −4 em todos e +2 na CA', [x['atk'] for x in d['l']] == [8, 4, 0] and d['ca'] == 2, d)
    confere('ataque natural sozinho não ganha ataques do BBA', atk({'a': 5}) == [12] and '1,5' in conta({'a': 5})['l'][0]['nota'], conta({'a': 5}))
    confere('naturais: a cauda é secundária (−5)', atk({'a': 5, 'nat': [6]}) == [12, 7], atk({'a': 5, 'nat': [6]}))
    confere('arma + mordida: arma −4, mordida −5', atk({'a': 0, 'nat': [5]}) == [8, 4, 0, 7], atk({'a': 0, 'nat': [5]}))
    confere('talento que não está na ficha não vale', atk({'a': 0, 'pod': 1}) == [12, 8, 4])
    ficha(G, A, [LONGA, CURTA, MONT, ARCO], ['Empunhadura Dupla', 'Ataque Poderoso', 'Disparo Rápido', 'Foco em Arma', 'Duelismo'])
    confere('Empunhadura Dupla: −4/−4 e, com leve, −2/−2', atk({'a': 1, 'b': 0}) == [8, 4, 0, 8] and atk({'a': 0, 'b': 1}) == [10, 6, 2, 10], (atk({'a': 1, 'b': 0}), atk({'a': 0, 'b': 1})))
    c = conta({'a': 2, 'pod': 1}); confere('Ataque Poderoso com BBA 9: −3 e +9 com duas mãos', [x['atk'] for x in c['l']] == [9, 5, 1] and c['l'][0]['dm'] == 9, c)
    c = conta({'a': 0, 'b': 1, 'pod': 1}); confere('Ataque Poderoso: +6 na mão primária e +3 na inábil', [x['dm'] for x in c['l']] == [6, 6, 6, 3], c)
    c = conta({'a': 0, 'pod': 1, 'dm': 1}); confere('arma de uma mão segura com as duas: +9', c['l'][0]['dm'] == 9, c)
    confere('Disparo Rápido: um a mais no BBA mais alto, −2 em todos', atk({'a': 3, 'rapido': 1}) == [9, 9, 5, 1], atk({'a': 3, 'rapido': 1}))
    confere('Duelismo aparece só com a mão livre', '19–20' in conta({'a': 0})['l'][0]['nota'] and '19–20' not in conta({'a': 0, 'b': 1})['l'][0]['nota'])
    p.evaluate("S.fa='Espada Longa';upd()"); confere('Foco em Arma soma +1 só na arma escolhida', atk({'a': 0}) == [13, 9, 5] and atk({'a': 2}) == [12, 8, 4] and p.evaluate("S.tot.arm[0].a") == 13, (atk({'a': 0}), p.evaluate("S.tot.arm")))
    ficha([{'n': 'Samurai', 'l': '7'}], A, [LONGA], [], {'posturasSamurai': ['Postura do Relâmpago', 'Postura do Fogo']})
    confere('Relâmpago: BBA = mod. de SAB, −2 em todos', atk({'a': 0, 'raio': 1}) == [8, 4, 3], atk({'a': 0, 'raio': 1}))
    confere('Falcão e Tigre no 7º nível: +2 e +4', atk({'a': 0, 'falcao': 1}) == [12, 8] and conta({'a': 0, 'tigre': 1})['l'][0]['dm'] == 4)
    confere('Kettō: 2 usos no 7º nível e os textos novos', p.evaluate("S.ss.cont.find(c=>c.hab==='ketto').max") == 2 and '9 PV temporários' in p.locator('#usox').text_content(), p.locator('#usox').text_content()[:400])
    # a janela
    ficha(G, A, [LONGA, CURTA, ARCO], ['Empunhadura Dupla', 'Ataque Poderoso'])
    p.evaluate("Retrato.modo('jogo');Retrato.secao('combate')"); p.click('[data-rt=atq]'); p.wait_for_timeout(300)
    confere('a janela abre pela ficha, sem puxar o teclado', p.locator('.atq-l button').count() == 3 and p.evaluate("!['INPUT','SELECT'].includes(document.activeElement.tagName)"))
    p.select_option('[data-atq=b]', '1'); p.locator('[data-atqo=def]').check(); p.locator('[data-atqo=pod]').check(); p.wait_for_timeout(150)
    confere('escolher a mão inábil e as opções refaz a lista', p.locator('.atq-l button').count() == 4 and 'CA +2' in p.locator('.atq-h').inner_text() and 'mão inábil' in p.locator('.atq-l').inner_text(), p.locator('.atq-l').inner_text()); foto('ataque')
    p.evaluate("()=>{window.R_=[];Dados3D.rolarCom=o=>{R_.push(o)}}"); confere('nada rola sem toque', p.evaluate("R_.length") == 0)
    p.locator('[data-atqr="0"]').click(); r = p.evaluate("R_[0]"); confere('tocar no ataque rola com o dano a seguir', r and r['pool'] == {'d20': 1} and r['mod'] == 3 and r['depois']['mod'] == 9 and p.locator('#modal').count() == 1, r)   # 12 −2 −4 −3; 1d8+3 +6 do talento
    p.click('[data-atqdef]'); confere('Lutar na Defensiva vira um aviso na ficha por 1 rodada', p.evaluate("S.ss.mag.some(m=>m.n==='Lutar na Defensiva'&&m.r===1)") and 'Defensiva' in p.locator('.rt-chips').inner_text())
    p.locator('.rt-chips [data-rt=ver-mag]').first.click(); p.wait_for_timeout(200); confere('tocar no aviso explica a regra', '+2 na CA' in p.locator('#modal').inner_text(), p.locator('#modal').inner_text()); p.evaluate("fecharModal()")
    # Artimanhas
    ficha([{'n': 'Assassino', 'l': '4'}], A, [CURTA]); p.evaluate("Retrato.secao('combate')")
    g = p.locator('[data-grupo=artimanhas]'); g.scroll_into_view_if_needed(); g.locator(':scope > summary').click()
    confere('dez Artimanhas, duas escolhas no 4º nível', g.locator('.apr-item').count() == 10 and '0/2' in g.inner_text(), g.inner_text()[:200])
    g.locator('[data-op="1"][data-rem="0"]').click(); p.locator('[data-grupo=artimanhas] [data-op="2"][data-rem="0"]').click()
    confere('escolhas guardadas, sem o asterisco', p.evaluate("S.artimanhas") == ['Ataque Sangrento', 'Esconder Arma'] and p.locator('[data-grupo=artimanhas] [data-op="3"][data-rem="0"]').is_disabled(), p.evaluate("S.artimanhas"))
    tx = p.locator('#usox').text_content(); confere('Ataque Furtivo 3d6, CD das Artimanhas 14 e informações de Estudar Alvo', '3d6' in tx and 'CD das Artimanhas 14' in tx and '2 informação' in tx, tx[:500]); foto('artimanhas')
    # Sistema
    p.evaluate("aba(2);document.querySelector('[data-sm=\"7\"]').click()"); p.wait_for_timeout(300)
    confere('Sistema › Combate com as três partes e a Tabela 8–2', p.locator('#sp7 details.sis').count() >= 3 and 'Penalidades por Lutar com Duas Armas' in p.locator('#sp7').text_content()); p.locator('#sp7 details.sis').nth(1).locator('summary').click(); p.wait_for_timeout(400); foto('sistema')
    confere('Aparar saiu do Assassino e Artimanhas entrou', p.evaluate("(()=>{const s=CLS.find(c=>c.n==='Assassino').s.map(x=>x[0]);return !s.includes('Aparar')&&s.includes('Artimanhas')})()"))
    confere('63 magias e 110 talentos do livro', p.evaluate("[SP.length,SYS.t.e.length]") == [63, 110], p.evaluate("[SP.length,SYS.t.e.length]"))
    b.close()
print('FALHAS:', falhas) if falhas else print('tudo certo'); raise SystemExit(bool(falhas))
