"""0.41.0: ícone de cada magia no Grimório, na magia aberta, na ficha, na sessão, ao lançar e ao criar personagem; magia criada fica com o ícone do efeito dela. LARG=390|1280, TEMA."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS'); LARG = int(os.environ.get('LARG', 390)); TEMA = os.environ.get('TEMA', 'Retrato')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
CONH = ['Mãos Flamejantes', 'Flecha Gélida', 'Golpe Elétrico', 'Palma de Thenebris I', 'Envolver Elemento I', 'Equinócio', 'Minha Magia']
BANCO = {'v': 3, 'atual': 'a', 'apagadas': {}, 'custom': [{'n': 'Minha Magia', 'e': 'Fogo', 'c': 'Comum', 'p': '2 PM', 't': 'Ação Padrão', 'r': '9 m', 'k': 'V', 'u': 'Instantânea', 'd': 'Texto', 'own': 1}],
         'fichas': {'a': {'id': 'a', 'criada': 1, 'atualizado': 1, 'f': {'nome': 'Teste', 'int': '16', 'pm': '20', 'pmm': '20'}, 'pr': {}, 'known': CONH, 'l': {}, 'cls': [{'n': 'Elementar', 'l': '5'}], 'sp': {}, 'foco': []}}}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium'); p = b.new_page(viewport={'width': LARG, 'height': 844}, has_touch=LARG < 700, service_workers='block'); p.set_default_timeout(6000); cai = []
    def serve(r):
        from urllib.parse import unquote
        f = Path(unquote(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/')) or 'index.html')
        r.abort() if any(x in r.request.url for x in cai) else r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300]))
    ver = json.loads(Path('versao.json').read_text())['numero']
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas',%s);localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1,retrato1:1});localStorage['ai-fichas']||=%s" % (json.dumps(ver), TEMA, json.dumps(json.dumps(BANCO))))
    foto = lambda n: FOTOS and (p.wait_for_timeout(450), p.screenshot(path=f'{FOTOS}/{LARG}-{TEMA}-{n}.png'))
    p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(500); p.evaluate("()=>window.fecharModal&&fecharModal()")
    confere('toda magia do livro tem ícone', p.evaluate("SP.filter(s=>!magImg(s)).map(s=>s.n)") == [], p.evaluate("SP.filter(s=>!magImg(s)).map(s=>s.n)"))
    p.evaluate('aba(1)'); p.wait_for_timeout(300); r = p.evaluate("(()=>{const d=[...document.querySelectorAll('#ls details.sp')];return [d.length,d.filter(x=>x.querySelector('summary .mgico img')).length,d.find(x=>x.textContent.includes('Minha Magia')).querySelector('.mgico')===null]})()")
    confere('Grimório: ícone em todas, inclusive na criada', r == [62, 62, False], r); foto('grimorio')
    d = p.locator('#ls details.sp:has-text("Mãos Flamejantes")').first; d.locator('summary').click(position={'x': 30, 'y': 30}); p.wait_for_timeout(500); d.scroll_into_view_if_needed()
    i = d.locator('.lv-magia .mgico img'); confere('magia aberta mostra o ícone grande', i.count() == 1 and i.evaluate('e=>e.complete&&e.naturalWidth===288&&e.getBoundingClientRect().width>70')); confere('nada passa da largura', p.evaluate('document.documentElement.scrollWidth<=innerWidth')); foto('aberta')
    p.evaluate('aba(0)'); p.click('#rtab button:has-text("Magias")'); p.wait_for_timeout(400); c = p.locator('.rt-mg'); confere('ficha: cartões com ícone, também a criada', c.locator('.mgico').count() == 7 and c.locator('.ru').count() == 0, (c.locator('.mgico').count(), c.locator('.ru').count())); c.first.scroll_into_view_if_needed()
    confere('o texto não entra no ícone', p.evaluate("[...document.querySelectorAll('.rt-mg')].every(b=>{const i=b.querySelector('.mgico');if(!i)return true;const r=document.createRange();r.selectNodeContents(b.querySelector('b'));return r.getBoundingClientRect().right<=i.getBoundingClientRect().left+1})")); foto('ficha')
    c.filter(has_text='Golpe Elétrico').click(); p.wait_for_timeout(400); confere('lançar mostra o ícone', p.locator('#modal .mg-cab .mgico').is_visible()); foto('lancar'); p.evaluate('fecharModal()')
    p.evaluate("()=>{const s=document.querySelector('[data-abre-sessao],#ssbtn');window.Sessao&&(Sessao.abrir?Sessao.abrir():s&&s.click())}"); p.wait_for_timeout(500)
    if p.locator('.ss-mg').count(): confere('sessão: ícone nas magias', p.locator('.ss-mg .mgico').count() == 7); p.locator('.ss-mg').first.scroll_into_view_if_needed(); foto('sessao')
    else: print('· modo sessão sem lista de magias aqui')
    p.evaluate("()=>{window.Sessao&&Sessao.fechar&&Sessao.fechar();localStorage['ficha:criando']=JSON.stringify({p:6,D:{f:{nome:'Novo'},raca:'Humano',orig:'',cls:'Elementar',pa:null,sg:{},sn:{},tal:'',known:[],it:[],po:''}});Criar.abrir()}"); p.wait_for_timeout(500); p.evaluate("()=>{const b=[...document.querySelectorAll('.cr-n button')].find(b=>/Magias/.test(b.textContent));b.click()}"); p.wait_for_timeout(500)
    n = p.locator('.cr-li .cr-o').count(); confere('criar personagem: ícone em cada magia', n > 10 and p.locator('.cr-li .cr-o .mgico').count() == n, n); foto('criar'); p.evaluate('fecharModal()')
    cai.append('/magias/'); p.reload(); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400); p.evaluate('aba(1)'); p.wait_for_timeout(700); confere('sem a imagem, fica a runa', p.evaluate("(()=>{const i=document.querySelector('#ls .mgico');return !i.querySelector('img')&&!!i.querySelector('.gl')})()"))
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · ícones das magias'); sys.exit(bool(falhas))
