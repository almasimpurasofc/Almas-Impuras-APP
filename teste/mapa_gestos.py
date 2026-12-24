"""Mapa próprio: animações curtas ao tocar nos ícones, abrir pastas e janelas, pôr e tirar imagens da mesa. Terminam sozinhas, desligam e não mudam o resultado.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py"""
from playwright.sync_api import sync_playwright
from PIL import Image
import functools, http.server, io, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
def arq(nome, w, h, cor): f = io.BytesIO(); Image.new('RGB', (w, h), cor).save(f, 'PNG'); return {'name': nome, 'mimeType': 'image/png', 'buffer': f.getvalue()}
# toca no seletor e devolve, no quadro seguinte, quais elementos estão se movendo por gesto (as animações do CSS ficam fora) e o maior tempo
TOCA = """async s=>{for(const a of document.getAnimations())if(!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition))a.finish();document.querySelector(s).click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const L=document.getAnimations().filter(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)&&a.playState==='running');
 return {n:L.length,ms:Math.max(0,...L.map(a=>a.effect.getComputedTiming().endTime)),em:L.map(a=>{const t=a.effect.target;return (t.closest('[data-a],[data-im],[data-pasta],[data-gim],[data-gpasta]')||t).getAttribute('data-a')||(t.dataset&&(t.dataset.im||t.dataset.pasta||t.dataset.gim))||t.className&&String(t.className.baseVal??t.className)}),so:L.every(a=>a.effect.getKeyframes().every(k=>Object.keys(k).every(p=>['offset','computedOffset','easing','composite','transform','opacity','clipPath'].includes(p))))}}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for cel in (False, True):
        qual = 'celular' if cel else 'computador'; c = b.new_context(viewport={'width': 390, 'height': 844} if cel else {'width': 1280, 'height': 800}, has_touch=cel, is_mobile=cel); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300])); T = lambda s: js(TOCA, s); foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/gestos-{qual}-{n}.png')
        p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(700)
        js("AC.pastas.push({id:'pA',nome:'Lobos',cor:'#c2324a',camada:'personagem'},{id:'pB',nome:'Vazia',cor:'#6fae5c',camada:'personagem'});[...E.imagens.values()].filter(e=>e.camada==='personagem'&&!e.app).slice(0,3).forEach(e=>e.pasta='pA');E.sel.clear();U.aba='personagem';U.doca=true;AC.abertas.clear();docaUi();mudou()"); esp(500)
        if not cel: q = T('#topo-e [data-a=papel]'); confere(f'{qual}: o ícone se move ao toque', q['em'] == ['papel'] and q['so'] and q['ms'] < 500, q); js("document.querySelector('#topo-e [data-a=papel]').click()"); esp(400)
        q = T('#canto [data-a=mais]'); confere(f'{qual}: aproximar também', 'mais' in q['em'] and q['so'], q); esp(400)
        q = T('#doca [data-pasta=pA]'); dentro = js("[...document.querySelectorAll('#doca .dentro [data-im]')].map(e=>e.dataset.im)"); confere(f'{qual}: abrir a pasta desenrola e os cartões surgem', 'dentro' in q['em'] and len(dentro) == 3 and all(d in q['em'] for d in dentro[:2]) and q['so'] and q['ms'] < 700, q); esp(90); foto('pasta'); esp(700)
        confere(f'{qual}: no fim nada fica se movendo', js("document.getAnimations().filter(a=>a.playState==='running').length") == 0)
        q = T('#doca [data-pasta=pA]'); confere(f'{qual}: fechar recolhe', q['n'] > 0 and js("document.querySelectorAll('#doca .dentro').length") == 1 and js("document.querySelectorAll('#doca .dentro [data-im]').length") == 0, q); esp(500); confere(f'{qual}: e o miolo antigo sai', js("document.querySelectorAll('#doca .dentro').length") == 0)
        q = T('#doca [data-aba=objeto]'); confere(f'{qual}: trocar de aba traz os cartões', q['n'] > 0 and q['so'], q); esp(500); js("U.aba='personagem';docaUi()"); esp(500)
        # mesa: chega, fica no lugar e no tamanho certos, sai e volta com o desfazer
        n0 = js('itens().size'); q = js("async()=>{const e=[...E.imagens.values()].find(e=>e.camada==='personagem'&&!e.app&&e.pasta);for(let k=0;k<60&&!textura(e.id);k++)await new Promise(r=>setTimeout(r,50));const id=solte(e,cam().x,cam().y);window.idT=id;const v=[];for(let k=0;k<90&&GE.has(id);k++){await new Promise(r=>requestAnimationFrame(r));const g=GE.get(id);if(g)v.push([g.k,g.a])}const i=itens().get(id);return{v,s:i.s,w:i.w===e.casas*G}}")
        confere(f'{qual}: o token cai na mesa', len(q['v']) > 1 and max(k for k, a in q['v']) > 1.01 and min(a for k, a in q['v']) < 1, q); confere(f'{qual}: e só o desenho muda, não o item', q['s'] == 1 and q['w'] and js('itens().size') == n0 + 1, q)
        q = js("async()=>{tira([idT]);const v=[];for(let k=0;k<90&&GE.has(idT);k++){v.push(GE.get(idT).a);await new Promise(r=>requestAnimationFrame(r))}return{v,n:itens().size}}"); confere(f'{qual}: apagar some aos poucos', q['n'] == n0 and len(q['v']) > 1 and min(q['v']) < 1, q)
        confere(f'{qual}: desfazer traz de volta com o mesmo gesto', js("(()=>{desfaz();return GE.get(idT)?.tipo})()") == 'chega'); esp(900); confere(f'{qual}: o mapa volta a ficar parado', js('GE.size') == 0 and not js("[...GE.values()].length"))
        q = js("(()=>{const m=[...itens().values()].find(i=>i.camada==='mapa');tira([m.id]);const t=GE.get(m.id)?.tipo;desfaz();return[t,GE.get(m.id)?.tipo]})()"); confere(f'{qual}: mapas também', q == ['some', 'chega'], q); esp(700)
        q = js("(()=>{const m=[...itens().values()].find(i=>i.camada==='mapa'),a=tiraFoto(216,144);tira([m.id]);desfaz();const n=GE.size,b=tiraFoto(216,144);return[a===b,n>0&&GE.size===n]})()"); confere(f'{qual}: a foto da cena sai pronta, no meio do gesto', q == [True, True], q); esp(700)
        # o que está escondido não aparece ao sair
        confere(f'{qual}: jogador não vê o escondido saindo', js("(()=>{muda([idT],()=>({vis:false}));E.papel='jogador';tira([idT]);const t=GE.has(idT);E.papel='mestre';desfaz();return t})()") is False); esp(600)
        # enviar
        p.set_input_files('#arq', arq('Alce.png', 300, 300, '#777')); p.wait_for_selector('[data-eok]:not(:disabled)'); esp(400); q = T('[data-eok]'); novo = js("[...E.imagens.values()].find(e=>e.nome==='Alce').id"); confere(f'{qual}: a imagem enviada surge na doca', novo in q['em'], q); esp(600)
        # gerenciador
        js("gerente('personagem')"); esp(400); q = T('[data-gpasta=pA]'); confere(f'{qual}: pasta do gerenciador entra pelo lado', q['n'] >= 3 and q['so'], q); esp(500); js('fechaGer()')
        # desligadas
        js("ligaGestos(false)"); q = T('#doca [data-pasta=pA]'); confere(f'{qual}: desligadas, nada se move e a pasta abre', q['n'] == 0 and js("document.querySelectorAll('#doca .dentro [data-im]').length") == 3, q)
        confere(f'{qual}: nem na mesa', js("(()=>{tira([idT]);const n=GE.size;desfaz();return n+GE.size})()") == 0); confere(f'{qual}: a escolha fica guardada', js("localStorage.getItem('mapa:gestos')") == 'false'); js('ligaGestos(true)'); c.close()
    c = b.new_context(viewport={'width': 1280, 'height': 800}, reduced_motion='reduce'); p = c.new_page(); p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); p.wait_for_timeout(500)
    q = p.evaluate(TOCA, '#canto [data-a=mais]'); confere('aparelho que pede menos movimento: sem gestos', q['n'] == 0, q); b.close()
print('OK · gestos do mapa' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
