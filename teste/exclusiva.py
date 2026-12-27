"""0.35.0: campo próprio da Habilidade Exclusiva. Ficha completa, seção Talentos em jogo, PDF, passagem da 0.34.0 e ficha antiga intacta."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
fic = lambda i, f, n=5: {'id': i, 'criada': 1, 'atualizado': 1, 'f': {'nome': i, 'sab': '16', **f}, 'pr': {}, 'known': [], 'l': {}, 'cls': [{'n': 'Guerreiro', 'l': str(n)}], 'sp': {}, 'foco': []}
BANCO = {'v': 3, 'atual': 'a', 'apagadas': {}, 'custom': [], 'fichas': {
    'a': fic('a', {'regras': 'Minha regra da mesa', 'excl': 'Texto antigo'}), 'b': fic('b', {'regras': '**Habilidade Exclusiva**\nEco das cinzas'}),
    'c': fic('c', {'regras': '**Habilidade Exclusiva**\nOutra', 'hex': 'Já escrita'})}}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for larg, alt, tema in ((412, 860, 'Livro'), (1200, 860, 'Carmesim')):
        p = b.new_page(viewport={'width': larg, 'height': alt}, has_touch=larg < 700, service_workers='block'); p.set_default_timeout(6000)
        def serve(r):
            f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
            r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
        p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1,retrato1:1});localStorage['ai-fichas']||=%s" % (json.loads(Path('versao.json').read_text())['numero'], tema, json.dumps(json.dumps(BANCO))))
        def foto(n):
            if FOTOS: p.wait_for_timeout(300); p.screenshot(path=f'{FOTOS}/{larg}-{n}.png')
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400)
        F = p.evaluate("Object.fromEntries(Object.entries(B.fichas).map(([k,x])=>[k,x.f]))")
        confere('ficha antiga não muda', F['a']['regras'] == 'Minha regra da mesa' and F['a']['excl'] == 'Texto antigo' and 'hex' not in F['a'])
        confere('a da 0.34.0 passa para o campo', F['b']['hex'] == 'Eco das cinzas' and not F['b']['regras']); confere('nunca troca o que já está escrito', F['c']['hex'] == 'Já escrita' and F['c']['regras'].endswith('Outra'))
        p.evaluate('aba(0)'); p.click('#rtab button:has-text("Talentos")'); t = p.locator('#rtsec'); confere('em jogo, vazia, oferece adicionar', 'Habilidade Exclusiva' in t.inner_text() and 'Ainda não escrita' in t.inner_text())
        p.click('[data-rtc="Habilidade Exclusiva"]'); p.wait_for_timeout(500); d = p.locator('#fh details.card:has(#hexlv)').first; confere('o botão abre o cartão na ficha completa', d.evaluate('e=>e.open'))
        p.fill('[data-f=hex_n]', 'Eco das Cinzas'); p.select_option('[data-f=hex_a]', 'sab'); confere('mostra o modificador', p.locator('#hex_m').inner_text() == '+3', p.locator('#hex_m').inner_text())
        confere('diz quais evoluções já valem', 'ainda' not in p.locator('#hexl4').inner_text().lower() and 'ainda' in p.locator('#hexl7').inner_text().lower())
        p.evaluate("[['hex','Ganha **1 ponto** ao causar dano.\\nMáximo de 5.'],['hex4','Cada ponto vale +1 de dano.'],['hex7','Explode em 3 m.']].forEach(([k,v])=>{const e=document.querySelector('[data-f='+k+']');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})")
        p.wait_for_timeout(700); d.locator('summary').nth(1).click(); p.wait_for_timeout(400); confere('o texto do livro abre no cartão', 'Atributo Base' in p.locator('#hexlv').inner_text() and 'XP' not in p.locator('#hexlv').inner_text())
        for n in ('Aparência', 'Graduações por nível'):
            abriu = p.evaluate("n=>{const l=[...document.querySelectorAll('#fh summary>label')].find(x=>x.textContent.includes(n)),D=l.closest('details');D.closest('.card').open=true;l.scrollIntoView({block:'center'});return D.open}", n); p.wait_for_timeout(500)
            r = p.evaluate("n=>{const l=[...document.querySelectorAll('#fh summary>label')].find(x=>x.textContent.includes(n)),q=l.getBoundingClientRect();return[q.x+30,q.y+q.height/2]}", n); p.mouse.click(*r); p.wait_for_timeout(200)
            confere('tocar no texto abre ' + n, p.evaluate("n=>[...document.querySelectorAll('#fh summary>label')].find(x=>x.textContent.includes(n)).closest('details').open", n) != abriu)
        p.locator('#hexlv').scroll_into_view_if_needed()
        confere('nada passa da largura', p.evaluate('document.documentElement.scrollWidth<=innerWidth')); foto('livro'); d.locator('summary').nth(1).click(); p.wait_for_timeout(300); d.scroll_into_view_if_needed(); foto('cartao')
        p.click('#rtlapis'); p.click('#rtab button:has-text("Talentos")'); p.wait_for_timeout(200); x = t.inner_text(); confere('em jogo aparece pronta para ler', 'Eco das Cinzas' in x and 'Sabedoria +3' in x and '**' not in x and x.index('Eco das Cinzas') < x.index('Nenhum talento'), x)
        confere('evolução futura fica apagada', t.locator('article.falta').count() == 1 and t.locator('article').count() == 2); foto('jogo')
        p.wait_for_timeout(700); p.reload(); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(300); confere('continua depois de fechar', p.evaluate("S.f.hex_n+S.f.hex7") == 'Eco das CinzasExplode em 3 m.')
        if larg > 700:
            p.evaluate("()=>{salvarArquivo=async(b,n)=>{window.PDFT=await b.text();window.PDFN=n}}") ; p.evaluate("FichaPDF.exportar()"); p.wait_for_function("window.PDFN", timeout=20000); confere('o PDF sai com a habilidade', p.evaluate("PDFT.length") > 5000)
        p.close()
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · Habilidade Exclusiva'); sys.exit(bool(falhas))
