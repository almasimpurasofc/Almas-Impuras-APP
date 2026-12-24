"""0.30.0: saco de dados na bandeja do aplicativo (designs, números, animações, sacos guardados) e efeitos do acerto e da falha.
Argumento opcional: pasta das fotos."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
falhas = []; FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def abre(**k):
        global p, js, esp
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', **k); p = c.new_page(); p.set_default_timeout(15000); js = p.evaluate; esp = p.wait_for_timeout
        def serve(r):
            f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
            r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
        p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
        p.on('console', lambda m: m.type == 'error' and ('THREE' in m.text or 'shader' in m.text.lower()) and (falhas.append('shader') or print('CONSOLE', m.text[:900])))
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','x');window.QD=0;const A=requestAnimationFrame.bind(window);window.rafs=0;window.requestAnimationFrame=f=>A(t=>{rafs++;f(t)})"); p.add_init_script(path='teste/entra.js')
        p.goto('https://teste.local/'); p.wait_for_function('window.aba&&aba.n===0'); p.add_style_tag(content='#dados{z-index:99999!important}'); js('Dados3D.abrir()'); esp(1300)
    foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/sc_{n}.png')
    abre(device_scale_factor=2)
    foto('bandeja'); p.click('#ddSaco'); esp(500); foto('saco')
    prop = lambda: js("(()=>{const c=document.querySelector('#ddMesa canvas');return Math.abs(c.width/c.height/(c.clientWidth/c.clientHeight)-1)})()"); confere('o dado não achata com o saco aberto', prop() < .02, prop())
    confere('o saco abre com a mesa à vista', js("!document.querySelector('#ddSacoCx').hidden&&document.querySelector('#ddMesa').clientHeight>200&&getComputedStyle(document.querySelector('.dd-tipos')).display==='none'"))
    n = js("['el','es'].map(g=>Dados3D.designs.length)&&[...document.querySelectorAll('[data-sc=des]')].length"); confere('todos os designs aparecem', n == js('Dados3D.designs.length') + 1, n)
    confere('um design para cada elemento', js("['Fogo','Água','Terra','Ar','Eletricidade','Luz','Trevas','Criação'].every(e=>document.querySelector(`[data-sc=des][data-v=\"el:${e}\"]`))"))
    confere('nada passa da largura', js("(()=>{const w=document.querySelector('#ddSacoCx');return w.scrollWidth<=w.clientWidth+1})()"))
    confere('as miniaturas existem', js("fetch('dados/amostras.webp').then(r=>r.ok)"))
    rol = "addEventListener('ficha:rolagem',()=>window.ROLOU=1);window.ROLOU=0"; js(rol)
    p.click('[data-sc=des][data-v="el:Fogo"]'); esp(400); confere('escolher vale para todos os dados', js("localStorage.getItem('ficha:dado')") == 'el:Fogo')
    p.click('[data-sc=quem][data-v=d6]'); p.click('[data-sc=des][data-v="gelo"]'); esp(300); s = json.loads(js("localStorage.getItem('ficha:saco')")); confere('o d6 fica com o seu', s['por'] == {'d6': 'gelo'} and js("localStorage.getItem('ficha:dado')") == 'el:Fogo', s); foto('d6')
    p.click('[data-sc=quem][data-v=""]'); p.click('[data-sc=num][data-v=marfim]'); p.click('[data-sc=ver][data-v=bom]'); esp(700); foto('critico'); a = js('rafs'); esp(300); confere('a prévia do acerto se mexe', js('rafs') > a)
    p.click('[data-sc=ruim][data-v="Trevas"]'); esp(500); foto('falha'); confere('a prévia não é rolagem', js('ROLOU') == 0 and js("document.querySelector('#ddHist').children.length") == 0)
    p.fill('.dd-sc-s input', 'Meu <saco>'); p.press('.dd-sc-s input', 'Enter'); esp(200); s = json.loads(js("localStorage.getItem('ficha:saco')")); confere('guarda o saco com nome', s['salvos'][0]['n'] == 'Meu <saco>' and s['salvos'][0]['d'] == 'el:Fogo' and s['salvos'][0]['ruim'] == 'Trevas' and js("document.querySelector('.dd-sc-l').textContent.includes('Meu <saco>')"), s)
    p.click('[data-sc=des][data-v="osso"]'); p.click('[data-sc=iguais]'); p.click('[data-sc=num][data-v=""]'); p.click('[data-sc=usa]'); esp(200); s = json.loads(js("localStorage.getItem('ficha:saco')")); confere('tocar no saco guardado traz tudo de volta', js("localStorage.getItem('ficha:dado')") == 'el:Fogo' and s['por'] == {'d6': 'gelo'} and s['num'] == 'marfim' and s['ruim'] == 'Trevas', s)
    confere('vai para a conta junto das preferências', js("(()=>{Prefs.sobe();return B.prefs.saco===localStorage.getItem('ficha:saco')&&B.prefs.dado==='el:Fogo'})()"))
    # rolagem de verdade, com os dois extremos, e volta exata ao lugar
    js("window.GRV=crypto.getRandomValues.bind(crypto);window.forca=n=>{let um=true;crypto.getRandomValues=a=>{if(um&&a.length===1&&a instanceof Uint32Array&&/\\brolar\\b/.test(new Error().stack)&&!/toca|qFinal/.test(new Error().stack)){um=false;a[0]=n-1;return a}return GRV(a)}}")
    rola = "()=>new Promise(ok=>{addEventListener('ficha:rolagem',e=>ok(e.detail),{once:true});Dados3D.rolarCom({pool:{d20:1},mod:0})})"
    for alvo, nome in ((20, 'acerto'), (1, 'falha')):
        js(f'forca({alvo})'); r = js(rola); confere(f'{nome}: rolar fecha o saco e vale {25 if alvo == 20 else -5}', r['total'] == (25 if alvo == 20 else -5) and js("document.querySelector('#ddSacoCx').hidden")); esp(750); foto('rolou_' + nome); esp(3200); a = js('rafs'); esp(400); confere('  depois da animação, nada fica se mexendo', js('rafs') - a <= 30, js('rafs') - a)
        d = js('Dados3D.conferir()')[0]; confere('  a face de cima continua certa', d['topo'] == alvo, d)
    js('crypto.getRandomValues=GRV;1'); js("Dados3D.fechar()"); p.context.close()
    # menos movimento: só o resultado
    abre(reduced_motion='reduce'); p.click('#ddSaco'); p.click('[data-sc=ver][data-v=bom]'); esp(500); a = js('rafs'); esp(400); confere('com menos movimento no aparelho, a prévia fica parada', js('rafs') - a <= 30, js('rafs') - a); p.context.close()
    b.close()
print('OK · saco de dados' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
