"""Notas de atualização: Resumo e Completa, versões novas marcadas, toda versão com resumo e emblema, nada cortado."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
V = json.loads(Path('versao.json').read_text())['numero']; falhas = []
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x))); ok or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for tema, w, h in (('Retrato', 360, 740), ('Livro', 390, 844), ('Fogo', 1280, 800), ('Retrato', 844, 390)):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); faltou = []
        def serve(r):
            u = r.request.url.split('?')[0].split('#')[0]; f = Path(u.removeprefix('https://teste.local/') or 'index.html')
            if u.startswith('https://teste.local/') and f.is_file(): return r.fulfill(path=f)
            if u.startswith('https://teste.local/'): faltou.append(u)
            r.abort()
        c.route('**/*', serve); c.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage['ficha:notas']||='0.45.0';localStorage.setItem('ficha:cfg',JSON.stringify({tema:'%s',livro1:1,retrato1:1}))" % tema)
        p = c.new_page(); p.set_default_timeout(15000); p.on('pageerror', lambda e: falhas.append(str(e)) or print('ERRO', e)); n = f'{tema} {w}: '
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]'); p.wait_for_selector('.ntw'); p.wait_for_timeout(500)
        confere(n + 'abre sozinha, no Resumo, com as não vistas marcadas', p.evaluate("()=>{const k=NOTAS.findIndex(n=>n[0]==='0.45.0');return !document.querySelector('.nx-i')&&document.querySelectorAll('.nx-v.nova').length===k}"))
        larga = "()=>{const m=document.querySelector('.ntw').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('.nx-d *')){const r=e.getBoundingClientRect();if(r.width&&(r.right>m.right+1||r.left<m.left-1))o.push(e.className||e.tagName)}const f=document.querySelector('.nx-pe .btn').getBoundingClientRect();if(m.bottom>innerHeight||m.top<0||f.bottom>m.bottom)o.push('altura');return o.slice(0,4)}"
        confere(n + 'cabe na tela', p.evaluate(larga) == [], p.evaluate(larga))
        confere(n + 'sem botão por versão: só Resumo e Completa', p.evaluate("()=>document.querySelectorAll('.nx-v button').length===0&&!/Ler tudo|Resumir/.test(document.querySelector('.nx-ls').textContent.replace(/em Ler tudo|botão Ler tudo/g,''))"))
        p.click('[data-nxa=c]'); p.wait_for_timeout(350); confere(n + 'Completa mostra o texto inteiro de todas', p.evaluate("()=>{const L=[...document.querySelectorAll('.nx-v')];return L.every(x=>x.querySelectorAll('.nx-g p').length===NOTAS[+x.dataset.nx][1].length)}"))
        p.click('.nx-mais'); p.wait_for_timeout(300); confere(n + 'a lista chega à primeira versão', p.evaluate("document.querySelectorAll('.nx-v').length===NOTAS.length&&!document.querySelector('.nx-mais')")); confere(n + 'e continua cabendo', p.evaluate(larga) == [], p.evaluate(larga))
        p.click('.nx-pe [data-fecha]'); p.reload(); p.click('[data-abx=continuar]'); p.wait_for_timeout(1500); confere(n + 'não abre de novo', p.locator('.ntw').count() == 0)
        p.evaluate('notas()'); confere(n + 'lembra a Completa, sem marcar nada como novo', p.evaluate("!!document.querySelector('.nx-i')&&!document.querySelector('.nx-v.nova')"))
        if w == 1280:
            r = p.evaluate("()=>NOTAS.map(n=>n[0]).filter(v=>!NotasResumo[v]||NotasResumo[v].split('|').length!==3||NotasResumo[v].split('|')[2].split(';').some(x=>x.length>52))"); confere('toda versão tem resumo curto', r == [], r)
            r = p.evaluate("()=>Object.values(NotasResumo).map(x=>x.split('|')[0])"); d = {'m': 'magias', 'h': 'habilidades', 'e': 'efeitos', 'c': 'condicoes'}; r = [x for x in r if not Path(d[x[0]], x[2:] + '.webp').is_file()]; confere('todo emblema existe', r == [], r)
            confere('a versão atual tem nota', p.evaluate('NOTAS[0][0]') == V)
        confere(n + 'nenhum arquivo faltando', not faltou, faltou[:3]); c.close()
    b.close()
print('OK · notas de atualização' if not falhas else f'{len(falhas)} falha(s)'); raise SystemExit(bool(falhas))
