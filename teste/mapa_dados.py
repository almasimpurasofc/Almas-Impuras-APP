"""Mapa próprio: dados sobre o mapa (coluna, painel, escrita, lance, cartões). Nada rola sem toque.
Precisa da montagem: node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear e python3 mapa/build.py. Argumento opcional: pasta das fotos."""
from playwright.sync_api import sync_playwright
import functools, http.server, sys, threading
falhas = []; FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='mapa')); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def abre(nome, **k):
        global p, js, esp, foto
        c = b.new_context(**k); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout; foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/dz_{nome}_{n}.png')
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:500])); p.on('console', lambda m: m.type == 'error' and print('CONSOLE', m.text[:200]))
        p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(500)
    fim = lambda: p.wait_for_function('!DZ.ocupado', timeout=40000)
    dz = lambda k: p.click(f'#dadoscol [data-dz="{k}"]')
    abre('cel', viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    # toda barra e lista usa ícones que existem, no estilo de três camadas
    confere('todos os ícones têm contorno', js("Object.keys(IC).every(n=>IC[n].split('|').length>=3&&IC[n].split('|')[1]&&!/NaN|undefined/.test(ic(n)))"))
    confere('a barra do alto cabe no celular', js("document.querySelector('#topo-e').getBoundingClientRect().right<=innerWidth"), js("document.querySelector('#topo-e').getBoundingClientRect().right"))
    confere('os dados não carregam sozinhos', js('!window.Dados3D&&document.querySelector("#dadoscol").hidden'))
    p.tap('[data-a=dados]'); p.wait_for_function('window.Dados3D&&!document.querySelector("#dadoscol").hidden&&document.querySelector("#dadosmesa")', timeout=30000); esp(800); foto('coluna')
    confere('abrir a coluna não rola nada', js('ROL.length===0&&Dados3D.mesa.naMesa()===0'))
    js("window.fundo=()=>{const c=document.querySelector('#dadoscol').getBoundingClientRect(),d=document.querySelector('#doca').getBoundingClientRect();return [c.bottom,d.top,innerHeight]}"); r = js('fundo()'); confere('a coluna não cobre a doca', r[0] <= r[1], r)
    dz('d20'); dz('d20'); dz('d6'); dz('mod+'); dz('mod+'); esp(200); foto('painel'); confere('o painel monta a rolagem', js("document.querySelector('[data-dz=rolar] small').textContent") == '2d20 + 1d6 + 2', js("document.querySelector('[data-dz=rolar] small').textContent"))
    p.click('#dadoscol [data-dz=tira][data-l="6"]'); dz('mod-'); confere('tirar um dado e baixar o modificador', js("textoTermos(termosDaColuna(),DZ.mod)") == '2d20 + 1')
    dz('d20'); p.click('#dadoscol [data-dz=tira][data-l="20"]'); p.click('#dadoscol [data-dz=tira][data-l="20"]'); dz('vant'); confere('vantagem dobra e fica com o maior', js("textoTermos(termosDaColuna(),DZ.mod)") == '2d20kh1 + 1', js("textoTermos(termosDaColuna(),DZ.mod)"))
    esp(300); confere('montar não rola nada', js('ROL.length') == 0); js("window.pinta0=Dados3D.mesa.rola;1")
    dz('rolar'); esp(700); foto('rolando'); fim(); esp(450); foto('resultado')
    R = lambda: js('ROL[0]'); r = R(); v = r['G'][0]['v']; confere('dois dados na mesa e um fora da conta', js('Dados3D.mesa.naMesa()') == 2 and sum(d[3] for d in v) == 1, r); confere('o total soma o maior mais 1', r['total'] == max(d[2] for d in v) + 1, r)
    certo = lambda: js("Dados3D.conferir().every(d=>String(d.topo)===String(d.esperado))"); confere('a face de cima é o valor sorteado', certo(), js('Dados3D.conferir()'))
    confere('o painel esvazia depois de rolar', js("!Object.keys(DZ.p).length&&!DZ.mod&&!DZ.modo")); confere('o cartão mostra o total', p.inner_text('#dadoscartas strong') == str(r['total']).replace('-', '−'))
    r = js("(()=>{const c=document.querySelector('#dadoscartas').getBoundingClientRect(),d=document.querySelector('#doca').getBoundingClientRect();return [c.bottom,d.top,c.left,c.right,innerWidth]})()"); confere('o cartão fica acima da doca e dentro da tela', r[0] <= r[1] and r[2] >= 0 and r[3] <= r[4], r)
    esp(3600); confere('três segundos depois os dados somem e o cartão fica', js("Dados3D.mesa.naMesa()===0&&!document.querySelector('#dadoscartas').hidden"), js('Dados3D.mesa.naMesa()'))
    t = R()['total']; p.click('#dadoscartas [data-dc=rever]'); esp(300); fim(); confere('rever mostra o mesmo lance', js('ROL.length') == 1 and certo() and R()['total'] == t); p.click('#dadoscartas [data-dc=repete]'); esp(300); fim(); confere('rolar de novo faz outro lance', js('ROL.length') == 2 and R()['t'] == '2d20kh1 + 1')
    # regra do dono: 20 natural vale 25, 1 natural vale −5
    js("window.__s=Dados3D.mesa.sorteia;Dados3D.mesa.sorteia=()=>20;rolaTermos([{n:1,l:20,s:1}],4)"); esp(300); fim(); esp(400); confere('20 natural vale 25', R()['total'] == 29 and 'Acerto crítico' in p.inner_text('#dadoscartas')); foto('critico')
    js("Dados3D.mesa.sorteia=()=>1;rolaTermos([{n:1,l:20,s:1}],0)"); esp(300); fim(); confere('1 natural vale −5', R()['total'] == -5 and 'Falha crítica' in p.inner_text('#dadoscartas'))
    js("{let k=0;Dados3D.mesa.sorteia=()=>[6,6,3][k++]||2}rolaTermos([{n:1,l:6,s:1,x:true}],0)"); esp(300); fim(); confere('explosão joga outro dado a cada máximo', R()['total'] == 15 and js('Dados3D.mesa.naMesa()') == 3, R()); js('Dados3D.mesa.sorteia=window.__s')
    # escrita
    N = lambda t: js('t=>{const r=leNotacao(t);return r.erro?"erro":textoTermos(r.T,r.mod)}', t)
    casos = {'2d20kh1+5': '2d20kh1 + 5', '4d6dl1': '4d6kh3', 'd%': '1d100', '2d6 + 1d8 − 1': '2d6 + 1d8 − 1', '3D6!': '3d6!', '2d5': '2d5', '2d20k1': '2d20kh1', 'abc': 'erro', '2d6+': 'erro', '99d6': 'erro', '5': 'erro', '1d1': 'erro', '2d6kh5': 'erro', '': 'erro'}
    r = {k: N(k) for k in casos}; confere('a escrita entende os formatos e recusa o resto', r == casos, {k: r[k] for k in casos if r[k] != casos[k]})
    n = js('ROL.length'); p.tap('#dadoscol [data-dz=nota]'); esp(300); p.fill('#dnota', '2d'); p.click('.dnota .bt'); confere('erro explicado, sem rolar', 'Não entendi' in p.inner_text('#dnerro') and js('ROL.length') == n, p.inner_text('#dnerro')); foto('nota')
    p.fill('#dnota', '8d6+1d5'); p.press('#dnota', 'Enter'); esp(300); fim(); confere('rola o que foi escrito', R()['t'] == '8d6 + 1d5' and js('Dados3D.mesa.naMesa()') == 8 and js("document.querySelector('#popup').hidden"), R())
    p.tap('#dadoscol [data-dz=nota]'); esp(300); p.tap('[data-dn=fixa]'); esp(200); confere('fixa a rolagem usada', js('NOTA[0].fx===1&&!document.querySelector("#popup").hidden')); p.tap('#popup [data-pfecha]'); esp(500)
    # estilo e lance grande
    p.tap('#dadoscol [data-dz=ajuste]'); esp(400); foto('estilo'); p.tap('#popup [data-sc=des][data-v="el:Água"]'); esp(200)
    confere('o saco de dados guarda o desenho e escolher não rola nada', js("localStorage.getItem('ficha:dado')") == 'el:Água' and js('ROL.length') == (n0 := js('ROL.length')) and js("document.querySelector('#popup [data-sc=des].on').dataset.v") == 'el:Água', js("localStorage.getItem('ficha:dado')"))
    cor = js("(()=>{const s=getComputedStyle(document.querySelector('#popup [data-sc=des].on'));return s.borderTopColor})()"); confere('o escolhido aparece marcado na janelinha do mapa', cor not in ('rgba(0, 0, 0, 0)', 'transparent'), cor)
    p.tap('#popup [data-sc=ver][data-v=bom]'); esp(900); foto('previa'); confere('ver o acerto mostra o efeito sem contar como rolagem', js('ROL.length') == n0 and js("Dados3D.mesa.naMesa()") <= 1); confere('a janela sai da frente e o mapa escurece durante a prévia', js("document.body.classList.contains('vendo-dado')&&document.querySelector('#dadosveu').classList.contains('on')")); p.touchscreen.tap(200, 300); esp(500); confere('um toque traz a janela de volta', js("getComputedStyle(document.querySelector('#popup')).opacity") == '1' and not js("document.querySelector('#popup').hidden")); p.tap('#popup [data-pfecha]'); esp(500); t0 = js('performance.now()'); js("rolaTermos([{n:10,l:6,s:1},{n:2,l:100,s:1},{n:1,l:4,s:1},{n:1,l:10,s:1},{n:1,l:12,s:1},{n:1,l:8,s:1},{n:1,l:3,s:1}],0)"); esp(300); fim(); esp(400); foto('muitos')
    confere('19 dados de todos os tipos, cada um com a face certa', js('Dados3D.mesa.naMesa()') == 19 and certo(), js('Dados3D.conferir()')); r = js("[1,4,12,20].map(n=>{let k=0;for(let i=0;i<4;i++)if(Dados3D.mesa.prova(n,{x:66,y:136,w:254,h:560}))k++;return k})"); confere('os lances do alto sempre assentam', r == [4, 4, 4, 4], r); confere('depois do lance o mapa volta ao lugar', js("!document.querySelector('#tela').style.transform")); print('  lance de 19 dados:', round(js('performance.now()') - t0), 'ms')
    r = js("Dados3D.mesa&&(()=>{const c=document.querySelector('#dadosmesa');return [getComputedStyle(c).pointerEvents,c.parentNode.tagName]})()"); confere('a tela dos dados não segura toques', r == ['none', 'BODY'], r)
    p.click('#dadoscartas [data-dc=todas]'); esp(200); foto('todas'); confere('lista das anteriores', js("document.querySelectorAll('#dadoscartas .ant button').length===ROL.length-1")); p.click('#dadoscartas [data-dc=limpa]'); confere('limpar tudo', js("ROL.length===0&&document.querySelector('#dadoscartas').hidden"))
    p.tap('[data-a=dados]'); esp(500); confere('fechar a coluna tira os dados do mapa', js("document.querySelector('#dadoscol').hidden&&Dados3D.mesa.naMesa()===0"))
    p.tap('[data-a=dados]'); js('void rolaTermos([{n:3,l:8,s:1}],0)'); esp(500); p.click('[data-a=casa]'); esp(700); fim(); confere('sair da sala no meio do lance não deixa nada', js("!E.sala&&Dados3D.mesa.naMesa()===0&&document.querySelector('#dadoscartas').hidden&&!DZ.ocupado&&ROL.length===0"))
    p.close(); abre('pc', viewport={'width': 1440, 'height': 900}); p.click('[data-a=dados]'); p.wait_for_function('window.Dados3D&&document.querySelector("#dadosmesa")', timeout=30000); esp(600); [dz(k) for k in ('d20', 'd20', 'd8', 'mod+', 'mod+', 'mod+')]; foto('painel'); dz('rolar'); esp(900); foto('rolando'); fim(); esp(500); foto('resultado')
    confere('no computador, a face de cima confere', js("Dados3D.conferir().every(d=>String(d.topo)===String(d.esperado))"))
    b.close()
print('OK · dados do mapa' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
