"""0.47.0: página Equipamentos (botão Itens na barra de baixo): entra, troca de lista, adiciona, volta para onde a ficha estava, e cabe em qualquer tela."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, re
falhas = []; FICHA = re.search(r'FICHA = """(.*?)"""', Path('teste/itens_magia.py').read_text(), re.S)[1]
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra)[:300] if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for larg, alt, tema in ((340, 700, 'Retrato'), (412, 900, 'Livro'), (844, 390, 'Fogo'), (1280, 800, 'Retrato')):
        p = b.new_page(viewport={'width': larg, 'height': alt}, service_workers='block'); p.set_default_timeout(8000); largo = larg >= 700
        p.route('**/*', lambda r: (lambda f: r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort())(Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')))
        p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300]))
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1,retrato1:1})" % (json.loads(Path('versao.json').read_text())['numero'], tema))
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(300); p.evaluate(FICHA)
        J = p.evaluate; onde = lambda: J("[aba.n,document.body.dataset.modo,document.querySelector('nav button.on')?.textContent.trim()]"); vis = lambda: J("[...document.querySelectorAll('#fh details.card')].filter(d=>d.offsetHeight).map(d=>d.dataset.eqs)")
        print(f'— {larg} · {tema}'); p.click('#nitens'); p.wait_for_timeout(350)
        confere('um toque leva aos equipamentos', onde() == [0, 'itens', 'Itens'] and J("scrollY") == 0 and p.locator('#rthero').is_hidden(), onde())
        confere('listas certas à vista', sorted(vis()) == (['arm', 'arv', 'eq'] if largo else ['eq']), vis())
        confere('nada passa da largura', J("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.rt-eqs button,nav button')].every(b=>!b.offsetWidth||b.scrollWidth<=b.clientWidth+1)"))
        p.fill('#rtit [data-mo=mo_po]', '35'); confere('dinheiro grava', J("S.f.mo_po") == '35' and J("document.querySelector('#fh [data-f=mo_po]').value") == '35')
        if not largo:
            p.click('[data-rte=arm]'); confere('Armas: uma lista só, sem descer', vis() == ['arm'] and p.locator('[data-item="arm,0"]').bounding_box()['y'] < alt * .5, vis())
            p.click('.rt-mais'); confere('＋ abre a lista de armas', p.locator('#modal').count() == 1 and 'Exóticas' in p.locator('#modal').inner_text()); J('fecharModal()')
            p.click('[data-rte=arv]'); confere('Proteção', vis() == ['arv'])
        else: confere('inventário à direita, armas à esquerda', larg < 900 or J("document.querySelector('[data-eqs=arm]').getBoundingClientRect().x<document.querySelector('#fh [data-eqs=eq]').getBoundingClientRect().x"))
        p.click('nav [data-t="1"]'); p.click('nav [data-t="0"]'); confere('Ficha volta à ficha de jogo', onde() == [0, 'jogo', 'Ficha'] and p.locator('#rthero').is_visible(), onde())
        p.click('nav [data-t="3"]'); p.click('#nitens'); confere('entra de qualquer aba e lembra a lista', onde() == [0, 'itens', 'Itens'] and (largo or vis() == ['arv']), vis())
        p.click('nav [data-t="0"]'); p.click('[data-rtc="Armas"]'); confere('Editar das armas abre a página', onde()[1] == 'itens' and J('t0.dataset.eqs') == 'arm')
        J("Retrato.secao('combate')"); confere('as outras seções continuam', onde()[1] == 'jogo' and None in vis() or 'arm' not in vis(), vis())
        J("aba(0);scrollTo(0,0)"); p.click('#nitens'); p.wait_for_timeout(200); J("dispatchEvent(new Event('scroll'))"); p.wait_for_timeout(300); r0 = p.locator('#resumo').is_hidden(); J('aba(2)'); p.wait_for_timeout(400); confere('a faixa de PV e PM não cobre Itens nem as opções do Sistema', r0 and p.locator('#resumo').is_hidden() and J("(()=>{const b=document.querySelector('#sm button').getBoundingClientRect();return !!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('#sm')})()"), r0); J("aba(0);Retrato.modo('jogo')")
        J("Retrato.modo('editar')"); p.click('#nitens'); p.click('nav [data-t="0"]'); confere('quem estava na ficha completa volta para ela', onde()[1] == 'editar'); J("Retrato.modo('jogo')")
        p.click('#nitens'); p.reload(); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(200); J('aba(0)'); confere('ao reabrir, a ficha abre normal', onde()[1] == 'jogo', onde()); p.close()
    b.close()
print('FALHOU: ' + ', '.join(falhas) if falhas else 'OK · equipamentos'); raise SystemExit(bool(falhas))
