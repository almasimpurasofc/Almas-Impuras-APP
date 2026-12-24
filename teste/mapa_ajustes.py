"""Mapa próprio, no celular: luz personalizada, lanterna que gira, token sempre inteiro e várias imagens no mesmo token. Uso: python3 teste/mapa_ajustes.py [pasta das fotos]"""
import functools, http.server, io, sys, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
RAIZ = Path(__file__).resolve().parent.parent / 'mapa'; FOTOS = Path(sys.argv[1]) if len(sys.argv) > 1 else None; falhas = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def confere(n, ok, x=''):
    print(('ok    ' if ok else 'FALHA ') + n, '' if ok else x); falhas.extend([] if ok else [n])
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); erros = []
    p = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=1).new_page(); p.set_default_timeout(9000); js = p.evaluate; esp = p.wait_for_timeout
    p.on('pageerror', lambda e: erros.append(str(e)[:300])); p.on('console', lambda m: m.type == 'error' and erros.append(m.text[:200])); foto = lambda n: FOTOS and p.screenshot(path=str(FOTOS / f'aj-{n}.png'))
    # numa sala de outro sistema: luz e imagens valem para qualquer jogo
    p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html'); p.wait_for_function('window.pronto', timeout=40000); esp(300); p.tap('[data-i=nova]'); p.fill('#snome', 'Luz'); p.tap('[data-sis=outro]'); p.tap('#sok'); p.wait_for_function('U.ext&&Hs.catalogo'); esp(400)
    js("()=>{solte(E.imagens.get('d-masmorra'),0,0);solte(E.imagens.get('d-Lobo'),-850,-450);window.L=[...itens().values()].find(i=>i.camada==='personagem').id;muda([L],()=>({x:-850,y:-450,visao:{esc:0}}));cam().z=.42;cam().x=-850;cam().y=-450;E.cena.luz={on:true,amb:0,lembra:false};E.cena.grade={...E.cena.grade,ver:false};seleciona([L])}"); esp(300)
    luz = lambda: js('itens().get(L).luz'); aviso = lambda: p.inner_text('#aviso')
    def abre():
        js('fechaPopups();seleciona([L]);U.lado=true;menuSel()'); esp(450); p.tap('#menusel [data-a=visao]'); p.wait_for_selector('#popup [data-vz=luz]')
    def clica(s): p.locator(s).scroll_into_view_if_needed(); p.tap(s); esp(80)
    abre(); confere('oito luzes prontas', p.locator('#popup .duas [data-vz=luz]').count() == 8); clica('[data-k=lampiao]'); confere('escolher fecha e avisa', p.locator('#popup').is_hidden() and 'luz acesa (Lampião)' in aviso(), aviso()); abre()
    clica('[data-vz=passo][data-p=r][data-n="1"]'); p.fill('input[data-vz=f]', '22,5'); p.press('input[data-vz=f]', 'Enter'); esp(80); confere('alcance por passos e digitado, na medida da cena', (luz()['r'], luz()['f']) == (6, 15), luz()); p.fill('input[data-vz=r]', '30'); p.press('input[data-vz=r]', 'Enter'); esp(80); confere('a penumbra acompanha a luz clara', (luz()['r'], luz()['f']) == (20, 20), luz())
    p.fill('input[data-vz=r]', '9'); p.press('input[data-vz=r]', 'Enter'); esp(80); p.fill('input[data-vz=f]', '15'); p.press('input[data-vz=f]', 'Enter'); esp(80); clica('[data-vz=forma][data-v=facho]'); confere('lanterna com 70° para cima', luz()['ang'] == 70 and abs(luz()['dir'] + 1.5708) < .01, luz()); foto('janela')
    js("()=>{const r=$('#popup [data-vz=ang]');r.value=120;r.dispatchEvent(new Event('input',{bubbles:true}))}"); confere('abertura aparece na hora, sem gravar', luz()['ang'] == 70 and js("vivo(itens().get(L)).luz.ang") == 120); js("()=>{$('#popup [data-vz=ang]').dispatchEvent(new Event('change',{bubbles:true}))}"); confere('ao soltar, grava a abertura', luz()['ang'] == 120 and js('E.arrasto') is None); clica('[data-vz=borda][data-v=dura]'); confere('borda dura, com a janela aberta', luz()['borda'] == 'dura' and p.locator('#popup').is_visible()); foto('janela2')
    clica('[data-vz=guarda]'); p.fill('#lnome', 'Farol'); p.tap('#lok'); esp(100); clica('[data-vz=tremula]'); clica('[data-k=vela]'); abre(); confere('luz guardada aparece na lista', p.locator('#popup .dn [data-vz=luz]').inner_text().startswith('Farol')); clica('#popup .dn [data-vz=luz]'); confere('e volta com um toque', (luz()['r'], luz()['f'], luz()['ang'], luz()['borda']) == (6, 10, 120, 'dura'), luz())
    # o que aparece na tela do jogador
    js("()=>{fechaPopups();muda([L],i=>({luz:{...i.luz,ang:70}}));$$('.pilula,#aviso').forEach(e=>e.style.visibility='hidden')}")
    def cor(dx, dy):   # brilho num ponto, em casas a partir do token
        im = Image.open(io.BytesIO(p.screenshot())).convert('L'); z = js('cam().z'); x, y = 195 + dx * 100 * z, 422 + dy * 100 * z; return sum(im.getpixel((int(x + i), int(y + j))) for i in range(-3, 4) for j in range(-3, 4)) / 49
    js("()=>{E.sel.clear();E.papel='jogador';mudou()}"); esp(500); cima, baixo, corpo = cor(0, -2.5), cor(0, 2.5), [cor(0, .3), cor(-.3, 0), cor(.3, 0)]; foto('lanterna'); confere('o facho ilumina para cima e deixa o resto escuro', cima > 40 and baixo < 12, (cima, baixo))
    js("()=>{E.cena.luz.on=false;mudou()}"); esp(300); claro = [cor(0, .3), cor(-.3, 0), cor(.3, 0)]; js("()=>{E.cena.luz.on=true;mudou()}"); esp(300); confere('o token aparece inteiro, mesmo atrás do facho', all(abs(a - c) < 6 for a, c in zip(corpo, claro)), (corpo, claro))
    js("()=>{window.D=poe([coloca('d-Bandido',-850,-650,{})])[0]}"); esp(300); a = cor(0, -2); js("()=>{muda([D],()=>({y:-250}))}"); esp(300); c = cor(0, 2); confere('quem está fora do facho não aparece', a > 20 and c < 12, (a, c)); js('()=>{tira([D])}')
    def ponta(b): js(f"()=>{{muda([L],i=>({{luz:{{...i.luz,r:3,f:3,borda:{b}}}}}))}}"); esp(300); return cor(0, -3.15)
    d, s = ponta("'dura'"), ponta('undefined'); confere('a borda dura termina de uma vez; a suave some aos poucos', d > s * 1.4, (d, s))
    # girar pelo ponto no mapa
    js("()=>{E.papel='mestre';$$('.pilula,#aviso').forEach(e=>e.style.visibility='');seleciona([L])}"); esp(500); q = js("()=>{const a=alcaLuz(itens().get(L));return a&&[V.w/2+(a.p[0]-cam().x)*cam().z,V.h/2+(a.p[1]-cam().y)*cam().z]}"); foto('girar')
    js("""q=>{const t=$('#tela'),m=(n,x,y)=>t.dispatchEvent(new PointerEvent(n,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true,isPrimary:true}));m('pointerdown',...q);m('pointermove',q[0]+40,q[1]+40);m('pointermove',195+90,422);m('pointerup',195+90,422)}""", q); esp(150); confere('arrastar o ponto gira só a luz', abs(luz()['dir']) < .01 and js('itens().get(L).r') == 0 and js('E.sel.has(L)'), luz()); js('()=>{desfaz()}'); confere('desfazer volta a direção', abs(luz()['dir'] + 1.5708) < .01, luz())
    # luz solta no mapa também enxerga
    js("()=>{window.LZ1=poe({t:'luz',camada:'parede',x:400,y:300,luz:{...LUZES[1][2]}})[0];ferramenta('parede');Ferr.modo.parede='selecionar';seleciona([LZ1])}"); esp(200); p.tap('#menusel [data-a=visao]'); clica('[data-vz=tipo][data-v=ve]'); confere('luz do mapa pode enxergar pelo grupo', js('itens().get(LZ1).visao.esc') == 0 and js('LZ.olhos.length') == 2); js("()=>{fechaPopups();ferramenta('mover');E.cena.luz.on=false;mudou()}"); esp(450)
    # imagens do token
    js("()=>{mudaG(L,f=>{f.b.push({id:'v',n:'Vida',v:7,m:10,cor:'#c8283a',lado:'esq'})});muda([L],i=>({s:2}));seleciona([L]);U.lado=true;menuSel()}"); esp(200); im = lambda: js('(()=>{const i=itens().get(L);return [i.im,i.ims||[],i.w,i.s,fichaG(i).b.map(b=>b.v)]})()')
    confere('a lista mostra a imagem atual e o +', p.locator('.lims [data-img]').count() == 1 and p.locator('.lims .mais').is_visible()); clica('.lims .mais'); p.wait_for_selector('.eis'); p.fill('#eibusca', 'morto'); esp(50); confere('busca nos tokens', p.locator('.eis [data-ei]').count() == 1); p.fill('#eibusca', ''); foto('escolher'); p.fill('#eibusca', 'morto'); p.tap('.eis [data-ei]'); p.wait_for_function("itens().get(L).im!=='d-Lobo'"); esp(200)
    v = im(); confere('troca a imagem e mantém tamanho e vida', v[1] == ['d-Lobo', v[0]] and v[2:] == [100, 2, [7]], v); foto('imagens'); clica('.lims [data-img="d-Lobo"]'); p.wait_for_function("itens().get(L).im==='d-Lobo'"); esp(100); confere('um toque volta à primeira', p.locator('.lims [data-img].on').get_attribute('data-img') == 'd-Lobo')
    x = Image.new('RGBA', (300, 400), (30, 160, 90, 255)); o = io.BytesIO(); x.save(o, 'PNG'); n0 = js('itens().size'); clica('.lims .mais'); p.set_input_files('#eiarq', {'name': 'Forma de fera.png', 'mimeType': 'image/png', 'buffer': o.getvalue()}); p.wait_for_function("imagensDe(itens().get(L)).length===3"); esp(200); confere('imagem enviada entra direto no token', js("E.imagens.get(itens().get(L).im).nome") == 'Forma de fera' and js('itens().size') == n0 and js('[itens().get(L).w,itens().get(L).h]') == [75, 100], js('[itens().get(L).w,itens().get(L).h]'))
    clica('.lims .mais'); p.tap('.eis [data-ei].on >> nth=0'); esp(250); confere('tirar uma imagem da lista', js("imagensDe(itens().get(L)).length") == 2, im()); p.tap('.pergunta [data-fecha]')
    confere('sem erros na página', not erros, erros); b.close()
print('\nFALHAS: ' + ', '.join(falhas) if falhas else '\ntudo certo'); sys.exit(bool(falhas))
