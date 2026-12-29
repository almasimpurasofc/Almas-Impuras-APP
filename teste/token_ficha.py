"""Token que representa a ficha (0.28.0): criador, imagem pronta, tirar, trocar de personagem e o que sai no link."""
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import functools, http.server, io, sys, threading
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
def png(cor, w=600, h=600):
    i = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(i).ellipse((20, 20, w - 20, h - 20), fill=cor); f = io.BytesIO(); i.save(f, 'PNG'); return f.getvalue()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium'); p = b.new_context(viewport={'width': 400, 'height': 860}, service_workers='block').new_page(); p.set_default_timeout(8000); p.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:cfg','{\"heroi\":\"amalia\",\"desempenho\":\"on\"}')"); p.add_init_script(path='teste/entra.js'); p.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); p.wait_for_function("window.Token&&document.querySelector('#tkrep')"); js = p.evaluate; p.wait_for_function("(a=>!a||getComputedStyle(a).display==='none'||getComputedStyle(a).visibility==='hidden'||a.hidden)(document.querySelector('#abertura'))", timeout=25000); p.wait_for_timeout(300)
    js("fecharModal();aba(0);document.body.dataset.modo='editar';document.querySelectorAll('#fh details.card').forEach(d=>d.open=true)"); p.wait_for_timeout(500)
    PX = "([x,y])=>[...document.querySelector('#tkrcv').getContext('2d').getImageData(x,y,1,1).data]"
    confere('sem escolher, o token automático aparece', js(PX, [100, 100])[3] > 200 and 'Automático' in p.inner_text('#tkrt'), p.inner_text('#tkrt'))
    p.set_input_files('#tkrf', {'name': 'meu token.png', 'mimeType': 'image/png', 'buffer': png((20, 200, 90, 255))}); p.wait_for_function("S.tkc&&S.tkc.pronta"); p.wait_for_timeout(300); c = js(PX, [100, 100])
    confere('a imagem pronta vira o token, sem moldura e com fundo transparente', c[1] > 150 and c[0] < 80 and js(PX, [2, 2])[3] == 0, c); confere('guarda pequeno', js('S.tkc.im.length') < 60000, js('S.tkc.im.length'))
    LADO = "async u=>{const i=new Image();i.src=u;await i.decode();return i.naturalWidth}"; confere('a imagem de 600 px fica com 600', js(LADO, js('S.tkc.im')) == 600)
    grao = Image.effect_noise((1400, 1400), 90).convert('RGB'); f = io.BytesIO(); grao.save(f, 'PNG'); p.set_input_files('#fotof', {'name': 'foto.png', 'mimeType': 'image/png', 'buffer': f.getvalue()}); p.click('#corteok'); p.wait_for_function('S.foto'); confere('foto pesada cabe no limite', js('S.foto.length') < 170000 and js(LADO, js('S.foto')) >= 384, [js('S.foto.length'), js(LADO, js('S.foto'))])
    b0 = io.BytesIO(); Image.linear_gradient('L').resize((1400, 1400)).convert('RGB').save(b0, 'PNG'); p.set_input_files('#fotof', {'name': 'foto.png', 'mimeType': 'image/png', 'buffer': b0.getvalue()}); v = js('S.foto'); p.click('#corteok'); p.wait_for_function('v=>S.foto!==v', arg=v); confere('foto normal fica com 768 px', js(LADO, js('S.foto')) == 768, js(LADO, js('S.foto')))
    confere('memória enchendo: entra menor', js("(()=>{const g=localStorage['ai-fichas'],c=novaT=>{const x=document.createElement('canvas');x.width=x.height=novaT;return x};try{localStorage['ai-fichas']=' '.repeat(2.5e6);let n=0;poupaIm(N=>{n=n||N;return c(N)});return n}finally{localStorage['ai-fichas']=g}})()") == 512)
    p.select_option('#tkrcel', '2'); confere('tamanho na grade', js('S.tkc.cel') == 2); p.locator('#tkrep').scroll_into_view_if_needed(); FOTOS and p.screenshot(path=f'{FOTOS}/token_pronta.png')
    confere('Token.imagem devolve o mesmo token', js("Token.imagem(64).then(c=>[...c.getContext('2d').getImageData(32,32,1,1).data])")[1] > 150)
    confere('o link de compartilhar não leva a imagem', js("codigo(S).then(c=>c.length)") < 6000)
    p.click('#tkrc'); p.wait_for_selector('#tksalva'); confere('o criador abre limpo com uma imagem pronta', js("document.querySelector('#tkcv').width") == 512); p.click('#tksalva'); p.wait_for_timeout(300); confere('salvar no criador troca o token', js('!S.tkc.pronta&&S.tkc.salvo') and 'criador' in p.inner_text('#tkrt')); js('fecharModal()')
    js("window.__s=S;S=arruma(novaFicha('Outro'));preencher()"); p.wait_for_timeout(400); confere('personagem novo começa no automático', 'Automático' in p.inner_text('#tkrt')); js("S=__s;preencher()"); p.wait_for_timeout(400); confere('e o primeiro continua com o dele', 'criador' in p.inner_text('#tkrt'))
    js("S.tkc={salvo:true};rfoto()"); p.wait_for_timeout(300); p.click('#tkrx'); confere('voltar ao automático', js('!S.tkc') and p.locator('#tkrx').is_hidden())
    p.click('#tkrc'); p.wait_for_selector('#tksalva'); confere('selo da classe vem desligado', not p.is_checked('#tksel'))
    js("document.querySelector('#tksel').click()"); p.click('#tksalva'); p.wait_for_timeout(300); js('fecharModal()'); p.wait_for_timeout(200); p.click('#tkrc'); p.wait_for_selector('#tksalva'); confere('quem ligou o selo continua com ele', p.is_checked('#tksel') and js('S.tkc.selo') is True)
    b.close()
print('OK · token da ficha' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
