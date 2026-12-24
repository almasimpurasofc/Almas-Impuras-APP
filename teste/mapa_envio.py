"""Mapa próprio: enviar mostra a tela de confirmar, importar guarda no acervo e só o arraste põe na mesa (computador e celular).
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
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for cel in (False, True):
        qual = 'celular' if cel else 'computador'; c = b.new_context(viewport={'width': 390, 'height': 844} if cel else {'width': 1280, 'height': 800}, has_touch=cel, is_mobile=cel); p = c.new_page(); p.set_default_timeout(8000); js = p.evaluate; esp = p.wait_for_timeout
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300])); cdp = c.new_cdp_session(p)
        foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/envio-{qual}-{n}.png'); toca = p.tap if cel else p.click; nomes = lambda: js('[...E.imagens.values()].map(e=>e.nome)'); n = lambda: js('itens().size')
        def leva(sel, x, y):
            r = p.locator(sel).first.bounding_box(); a = (r['x'] + r['width'] / 2, r['y'] + 30)
            if not cel: p.mouse.move(*a); p.mouse.down(); p.mouse.move(x, y, steps=8); p.mouse.up(); return
            T = lambda t, *q: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': q[0], 'y': q[1]}] if q else []}); T('touchStart', *a)
            for k in range(1, 11): T('touchMove', a[0] + (x - a[0]) * k / 10, a[1] + (y - a[1]) * k / 10); esp(16)
            T('touchEnd')
        p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html#sala'); p.wait_for_function('window.pronto&&U.ext', timeout=40000); esp(700); js("E.sel.clear();U.aba='mapa';U.doca=true;docaUi();mudou()"); n0, im0 = n(), len(nomes())
        p.set_input_files('#arq', [arq('Vau 32x24.png', 1600, 1200, '#833'), arq('Ruina.png', 1100, 900, '#383')]); p.wait_for_selector('[data-eok]:not(:disabled)'); esp(100); foto('confirmar')
        confere(f'{qual}: enviar abre a tela de confirmar e nada vai para a mesa', p.locator('.e-im').count() == 2 and n() == n0 and len(nomes()) == im0); confere(f'{qual}: mostra o tamanho em casas e o peso', p.locator('.e-im em').first.inner_text() == '32 × 24' and 'B' in p.locator('.e-im small').first.inner_text(), p.locator('.e-lista').inner_text())
        r = p.locator('.envio .cx').bounding_box(); confere(f'{qual}: a tela não toma o aparelho todo', r['height'] < p.viewport_size['height'] * .8 and r['width'] <= p.viewport_size['width'] - 20, r)
        h = p.locator('.envio header h2').bounding_box()
        if not cel: p.mouse.move(h['x'] + 20, h['y'] + 8); p.mouse.down(); p.mouse.move(h['x'] - 180, h['y'] + 60, steps=5); p.mouse.up(); q = p.locator('.envio .cx').bounding_box(); confere(f'{qual}: anda pelo título', abs(r['x'] - q['x'] - 200) < 3 and abs(q['width'] - r['width']) < 1, (r, q))
        toca('[data-etira="1"]'); p.set_input_files('#arq', arq('Ponte 22x14.png', 1100, 700, '#338')); p.wait_for_selector('[data-eok]:not(:disabled)'); confere(f'{qual}: dá para tirar e juntar mais', p.locator('.e-im b').all_inner_texts() == ['Vau 32x24', 'Ponte 22x14'], p.locator('.e-im b').all_inner_texts())
        toca('.envio .pes [data-enao]'); esp(100); confere(f'{qual}: cancelar não guarda nada', p.locator('.envio').count() == 0 and len(nomes()) == im0 and n() == n0)
        p.set_input_files('#arq', arq('Vau 32x24.png', 1600, 1200, '#833')); p.wait_for_selector('[data-eok]:not(:disabled)'); toca('[data-eok]'); esp(500); foto('guardado')
        confere(f'{qual}: importar guarda no acervo e não põe na mesa', 'Vau 32x24' in nomes() and n() == n0 and p.locator('#doca .it.novo').is_visible(), n() - n0); confere(f'{qual}: avisa para arrastar, com Ajustar', 'Arraste' in p.inner_text('#aviso') and p.locator('#aviso button').is_visible(), p.inner_text('#aviso'))
        toca('#doca .it.mapa.novo'); esp(200); confere(f'{qual}: o toque no mapa não põe na mesa', n() == n0 and 'Arraste' in p.inner_text('#aviso'))
        leva('#doca .it.mapa[title="Vau 32x24"]', p.viewport_size['width'] / 2, 300); esp(500); i = js("(()=>{const i=[...itens().values()].find(i=>i.nome==='Vau 32x24');return i&&[i.w,i.h,i.trav,(i.x-i.w/2)%100,(i.y-i.h/2)%100]})()"); confere(f'{qual}: arrastar põe o mapa, no tamanho e na grade', n() == n0 + 1 and i and i[:3] == [3200, 2400, True] and all(abs(v) < .01 for v in i[3:]), i); foto('mesa')
        js("$('#aviso').classList.remove('on');U.aba='personagem';docaUi()"); p.set_input_files('#arq', arq('Lobo.png', 300, 300, '#777')); p.wait_for_selector('[data-eok]:not(:disabled)'); toca('[data-eok]'); esp(300); confere(f'{qual}: token também passa pela confirmação', n() == n0 + 1 and 'Lobo' in nomes())
        # pasta aberta: a imagem nova entra nela, e o destino aparece na tela de confirmar
        pasta = lambda nome: js("n=>{const e=[...E.imagens.values()].find(e=>e.nome===n);return e&&(e.pasta||'')}", nome); pronto = lambda: p.wait_for_selector('[data-eok]:not(:disabled)')
        js("AC.pastas.push({id:'pA',nome:'Cidades',cor:'#c2324a',camada:'mapa'},{id:'pB',nome:'Floresta',cor:'#6fae5c',camada:'mapa'},{id:'pT',nome:'Lobos',cor:'#e9c27a',camada:'personagem'});U.aba='mapa';AC.abertas.clear();docaUi()")
        toca('#doca [data-pasta=pB]'); esp(400); toca('#doca [data-pasta=pA]'); esp(400); toca('#doca [data-pasta=pA]'); esp(400)
        p.set_input_files('#arq', arq('Clareira 10x10.png', 500, 500, '#262')); pronto(); foto('pasta'); confere(f'{qual}: mostra a pasta aberta como destino', p.locator('[data-epasta]').evaluate('s=>s.selectedOptions[0].text') == 'Floresta'); toca('[data-eok]'); esp(400)
        confere(f'{qual}: entra direto na pasta aberta e aparece dentro dela', pasta('Clareira 10x10') == 'pB' and p.locator('#doca .dentro .it.novo').is_visible(), pasta('Clareira 10x10'))
        toca('#doca [data-pasta=pA]'); esp(400); p.set_input_files('#arq', arq('Porto 10x10.png', 500, 500, '#226')); pronto(); toca('[data-eok]'); esp(400); confere(f'{qual}: com duas abertas, vale a última que abriu', pasta('Porto 10x10') == 'pA', pasta('Porto 10x10'))
        p.set_input_files('#arq', arq('Solta 10x10.png', 500, 500, '#622')); pronto(); p.select_option('[data-epasta]', ''); toca('[data-eok]'); esp(400); confere(f'{qual}: dá para trocar o destino', pasta('Solta 10x10') == '', pasta('Solta 10x10'))
        js("$('#aviso').classList.remove('on');gerente('personagem')"); toca('[data-gpasta=pT]'); esp(150); p.set_input_files('#arq', arq('Alfa.png', 300, 300, '#777')); pronto(); toca('[data-eok]'); esp(400)
        confere(f'{qual}: no gerenciador, também entra na pasta aberta', pasta('Alfa') == 'pT' and 'Alfa' in p.inner_text('.g-cartoes') and 'Lobos' in p.inner_text('.g-volta'), pasta('Alfa')); js('fechaGer()')
        js("U.aba='personagem';AC.abertas.clear();docaUi()"); p.set_input_files('#arq', arq('Beta.png', 300, 300, '#777')); pronto(); toca('[data-eok]'); esp(300); confere(f'{qual}: sem pasta aberta, fica fora', pasta('Beta') == '', pasta('Beta')); c.close()
    b.close()
print('OK · envio de imagens' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
