"""Mapa próprio: clima da cena (neblina, chuva, tempestade, neve, cinzas, folhas, vaga-lumes)."""
from playwright.sync_api import sync_playwright
import sys
falhas = []
def confere(nome, ok, extra=''):
    print(('ok ' if ok else 'FALHOU ') + nome + (' — ' + str(extra) if not ok else ''), flush=True); ok or falhas.append(nome)
FOTOS = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def nova(**k):
        c = b.new_context(**k); p = c.new_page(); p.set_default_timeout(15000)
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:300]))
        p.on('console', lambda m: m.type in ('error', 'warning') and 'WebGL' in m.text and 'ReadPixels' not in m.text and (falhas.append('webgl'), print('WEBGL', m.text[:300])))
        p.route('**/*', lambda r: r.fulfill(path='mapa/teste.html') if r.request.url == 'https://teste.local/' else r.abort()); abre(p); return p
    def abre(p): p.goto('about:blank'); p.goto('https://teste.local/#sala'); p.wait_for_function('window.pronto', timeout=40000); p.wait_for_timeout(300)
    # média de um quadrado do mapa, com o clima já formado (4 s de tempo passados)
    MED = """([x,y,l])=>{const t=performance.now();for(let k=0;k<45;k++)pinta(t+k*100);const q=naTela(x,y),n=Math.max(1,Math.round(l*cam().z*V.esc)),d=new Uint8Array(n*n*4);gl.readPixels(Math.round(q[0]*V.esc-n/2),Math.round(tela.height-q[1]*V.esc-n/2),n,n,gl.RGBA,gl.UNSIGNED_BYTE,d);let s=0;for(let k=0;k<d.length;k+=4)s+=d[k]+d[k+1]+d[k+2];return s/(n*n*3)}"""
    MONTA = """(()=>{const c=cenaVazia('Bosque');c.cam.z=.5;c.grade.ver=false;abreCena(c);U.doca=false;docaUi();E.imagens.set('chao',{id:'chao',nome:'chao',camada:'mapa',w:200,h:200,casas:10});
      const t=novaTela(200,200,x=>{x.fillStyle='#2a3326';x.fillRect(0,0,200,200)}),h=novaTela(64,64,x=>{x.fillStyle='#c03030';x.fillRect(0,0,64,64)});TX.set('chao',{t:sobe(t),w:200,h:200});TX.set('heroi',{t:sobe(h),w:64,h:64});E.imagens.set('heroi',{id:'heroi',nome:'heroi',camada:'personagem',w:64,h:64,casas:1});
      poe([{...coloca('d-masmorra',0,0),im:'chao',w:1600,h:1000},{...coloca('d-Ogro',0,0),im:'heroi',w:200,h:200,id:'H'}]);E.sel.clear();E.feito=[];mudou()})()"""
    p = nova(viewport={'width': 1200, 'height': 760}); js = p.evaluate; med = lambda x, y, l=60: js(MED, [x, y, l]); foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    js(MONTA); p.wait_for_timeout(900); base, fora, tok = med(-500, 200, 300), med(0, 640, 60), med(0, 0, 120); p.wait_for_timeout(900); confere('sem clima e parado, nada é desenhado', js('raf===0'))
    # a janelinha do mestre
    p.click('[data-a=mais-menu]'); p.click('[data-mais=clima]'); confere('⋯ › Clima da cena abre', 'Neblina do tempo' in p.inner_text('#popup') and p.locator('#popup [data-clr]').count() == 0); foto('janela-1')
    p.click('#popup [data-cl=n][data-v=nevoa]'); p.click('#popup [data-cl=p][data-v=folhas]'); confere('escolher muda a cena e mostra os controles', js("E.cena.clima.n+E.cena.clima.p") == 'nevoafolhas' and p.locator('#popup [data-clr]').count() == 4, js('E.cena.clima'))
    js("(()=>{const r=document.querySelector('#popup [data-clr=nf]');r.value='.9';r.dispatchEvent(new Event('input',{bubbles:true}))})()"); confere('a densidade vale enquanto arrasta', js('E.cena.clima.nf') == .9); foto('janela-2')
    p.wait_for_timeout(600); n = js("new Promise(r=>{let n=0;const p0=pinta;pinta=a=>{n++;p0(a)};setTimeout(()=>{pinta=p0;r(n)},2000)})"); confere('anda sozinho, no máximo 30 vezes por segundo, sem prender a resolução', 2 < n <= 66 and not js('V.anima'), n)
    neb = med(-500, 200, 300); confere('a neblina clareia o mapa', neb > base + 15, (base, neb)); confere('fora da imagem do mapa não há neblina', abs(med(0, 640, 60) - fora) < 1, (fora, med(0, 640, 60)))
    confere('o token continua legível por cima dela', abs(med(0, 0, 120) - tok) < (neb - base) * .75, (tok, med(0, 0, 120)))
    confere('o estêncil volta a zero para a extensão e a névoa', js("(()=>{pinta(performance.now());gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);const a=new Uint8Array(4);usa(P.cor);gl.uniform4f(P.cor.c,1,0,1,1);telaCheia(P.cor);gl.disable(gl.STENCIL_TEST);const q=naTela(-500,200);gl.readPixels(Math.round(q[0]*V.esc),Math.round(tela.height-q[1]*V.esc),1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);return a[0]===255&&a[1]===0&&a[2]===255&&gl.getError()===0})()"))
    # cada um que cai aparece
    for k in ('chuva', 'raios', 'neve', 'cinzas', 'vagas'):
        js("k=>mudaClima({n:'',p:k,pf:1})", k); js(MED, [0, 0, 10]); v = js("""()=>{pinta(performance.now()+6000);const w=300,h=200,q=naTela(-500,200),d=new Uint8Array(w*h*4);gl.readPixels(Math.round(q[0]*V.esc-150),Math.round(tela.height-q[1]*V.esc-100),w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);const s=new Set;let m=1e9;for(let i=0;i<d.length;i+=4){const v=d[i]+d[i+1]+d[i+2];s.add(v);m=Math.min(m,v)}return [s.size,m]}""")
        confere(f'{k} aparece', v[0] > 20, v); foto('cai-' + k)
    # neblina do tempo: vai e volta
    js("mudaClima({n:'tempo',p:'',nf:.6,v:0})"); js(MED, [0, 0, 10]); r = js("(()=>{let f=0,t=0,a=CL.a[0];const ini=performance.now()+1e5;for(let k=0;k<300;k++){andaClima(ini+k*100);const d=CL.a[0]-a;a=CL.a[0];d>0?f++:t++}return [f,t]})()"); confere('a neblina do tempo vai e volta', min(r) > 40, r)
    # escuridão, névoa e jogador
    js("mudaClima({n:'nevoa',p:'chuva',nf:1});E.cena.luz={on:true,amb:0,lembra:false};mudou()"); p.click('[data-a=papel]'); p.wait_for_timeout(100); confere('no escuro, o jogador não vê neblina nem chuva', med(-500, 200, 300) < 2, med(-500, 200, 300))
    js("E.cena.luz={on:false};E.cena.nevoaCheia=true;mudou()"); pr = med(-500, 200, 300); js("mudaClima({n:'',p:''})"); confere('a névoa do mestre cobre o clima', abs(pr - med(-500, 200, 300)) < 1, pr); js("E.cena.nevoaCheia=false;E.papel='mestre';mudaClima({n:'nevoa',p:'folhas',nf:.8,pf:.5})")
    # só neste aparelho
    js("ligaClima(false)"); confere('desligado no aparelho, o mapa volta ao normal', abs(med(-500, 200, 300) - base) < 1.5); p.wait_for_timeout(700); confere('e para de desenhar', js('raf===0&&!!E.cena.clima')); js("ligaClima(true)")
    # guardado com a cena; valor estranho não derruba
    js("gravaJa()"); p.wait_for_timeout(900); abre(p); confere('volta depois de reabrir', js("E.cena.clima&&E.cena.clima.n+E.cena.clima.p") == 'nevoafolhas', js('E.cena.clima'))
    js("E.cena.clima={n:'constructor',p:'xx',nf:'a',v:NaN,d:null};mudou();pinta(performance.now())"); confere('valor desconhecido é ignorado', js("(c=>c.n+c.p+c.nf)(climaCena())") == '0.55'); js("mudaClima({n:'nevoa',p:'neve'})")
    js("(()=>{const x=gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),200)})()"); p.wait_for_timeout(1500); confere('volta depois de perder a placa de vídeo', js("(()=>{pinta(performance.now());return gl.getError()})()") == 0)
    confere('a foto da cena sai com clima', js("(()=>{fotoDaCena();return (E.cena.mini||'').startsWith('data:image')})()"))
    # movimento reduzido e celular
    q = nova(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True, reduced_motion='reduce'); q.evaluate(MONTA); q.evaluate("mudaClima({n:'tempo',p:'folhas'})"); q.wait_for_timeout(900); confere('com movimento reduzido, fica parado e visível', q.evaluate("raf===0&&CL.nk>0&&CL.pk===1"), q.evaluate('[raf,CL.nk,CL.pk]'))
    q.tap('[data-a=mais-menu]'); q.tap('[data-mais=clima]'); q.wait_for_timeout(500); c = q.evaluate("(()=>{const r=document.querySelector('#popup').getBoundingClientRect(),c=document.querySelector('#popup .pc');return [r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight,c.scrollWidth<=c.clientWidth+1]})()"); confere('a janelinha cabe no celular', all(c), c); FOTOS and q.screenshot(path=f'{FOTOS}/celular.png')
print('FALHAS:' if falhas else 'tudo certo', falhas or ''); sys.exit(bool(falhas))
