"""Personagens do livro na abertura: todos desenham, aleatório não repete, a escolha das Configurações vale, a prévia abre e fecha, e sem os arquivos cai na Amalia."""
import http.server, json, pathlib, sys, threading, functools
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).parent.parent; SAIDA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(RAIZ))); threading.Thread(target=S.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{S.server_port}/index.html'; falhas = []
def confere(n, ok, d=''):
    print(('✓ ' if ok else '✗ ') + n + ('' if ok else f'  {d}'));  falhas.append(n) if not ok else None
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def nova(cfg=None, bloqueia=None):
        c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); erros = []
        c.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1') and not (bloqueia and bloqueia in r.request.url) else r.abort())
        c.add_init_script("if(!localStorage.getItem('ficha:cfg')){localStorage.setItem('ficha:cfg',%s)}localStorage.setItem('ficha:convidado','1');" % json.dumps(json.dumps(cfg or {})))
        p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e))); p.goto(URL); return c, p, erros
    c, p, er = nova()
    ids = p.evaluate("Herois.lista().map(h=>h.id)"); confere('dez personagens, um por classe', len(ids) == 10 and p.evaluate("new Set(Herois.lista().map(h=>h.classe)).size===10&&Herois.lista().every(h=>document.querySelector('#fh').innerHTML&&Object.keys(CSK).includes(h.classe))") , ids)
    confere('padrão é aleatório', p.evaluate("Herois.pref()") == 'aleatorio')
    s = p.evaluate("Array.from({length:60},()=>Herois.escolhe().id)"); confere('aleatório não repete em seguida e passa por todos', all(x != y for x, y in zip(s, s[1:])) and len(set(s)) == 10, s)
    r = p.evaluate("""async()=>{const o={};for(const h of Herois.lista()){const cv=document.createElement('canvas');cv.style.cssText='position:fixed;left:0;top:0;width:195px;height:420px';document.body.append(cv);
      try{const v=await Vivo.monta(cv,{...h,dpr:1,manual:true,guarda:true});const px=()=>{const t=document.createElement('canvas');t.width=60;t.height=130;const x=t.getContext('2d');x.drawImage(cv,0,0,60,130);return x.getImageData(0,0,60,130).data};
      v.pinta(.1);const a=px();v.pinta(2.4);const b=px();let d=0,s=0;for(let i=0;i<a.length;i++){d+=Math.abs(a[i]-b[i]);s+=a[i]}o[h.id]=[+(d/a.length).toFixed(2),+(s/a.length).toFixed(0)];v.para()}catch(e){o[h.id]=String(e).slice(0,200)}cv.remove()}return o}""")
    for k, v in r.items(): confere(f'{k}: desenha e se mexe', isinstance(v, list) and v[0] > .3 and 60 < v[1] < 230, v)
    confere('sem erros na página', not er, er); c.close()
    c, p, er = nova({'heroi': 'kanzai'}); p.wait_for_selector('.ab-arte canvas.on', timeout=20000); p.wait_for_selector('[data-abx=continuar]')
    confere('escolha vale na abertura, com nome e classe', 'kanzai' in p.evaluate("document.querySelector('.ab-arte img').src") and 'Kanzai' in p.inner_text('.ab-status') and 'Samurai' in p.inner_text('.ab-status'), p.inner_text('.ab-status'))
    if SAIDA: p.wait_for_timeout(700); p.screenshot(path=SAIDA / 'abertura.png')
    # tela larga (PC): a arte 3:4 fica inteira na altura e o cenário continua dos lados
    m = "[...document.querySelectorAll('.ab-arte img,.ab-arte canvas')].map(e=>{const r=e.getBoundingClientRect();return [r.width/r.height,r.height/innerHeight,r.right/innerWidth]})"
    p.set_viewport_size({'width': 1920, 'height': 1017}); p.wait_for_timeout(500); r = p.evaluate(m); confere('no PC o personagem aparece inteiro', len(r) == 2 and all(abs(a - .75) < .01 and abs(h - 1) < .01 and d < .6 for a, h, d in r) and p.evaluate("getComputedStyle(document.querySelector('.cen')).display") == 'block', r)
    if SAIDA: p.screenshot(path=SAIDA / 'abertura-pc.png')
    p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(300); r = p.evaluate(m); confere('no celular continua enchendo a tela', all(d == 1 and h == 1 for a, h, d in r) and p.evaluate("getComputedStyle(document.querySelector('.cen')).display") == 'none', r)
    p.click('[data-abx=continuar]'); p.wait_for_function("document.querySelector('#abertura').hidden"); p.evaluate("fecharModal();aba(6)")
    confere('configurações: 11 opções e a escolhida marcada', p.locator('.heroi').count() == 11 and p.get_attribute('.heroi.on', 'data-heroi') == 'kanzai')
    p.locator('.heroi').first.scroll_into_view_if_needed(); p.wait_for_timeout(500)
    if SAIDA: p.locator('.herois').screenshot(path=SAIDA / 'escolha.png')
    p.click('[data-heroi=dorn]'); confere('trocar guarda', p.evaluate("JSON.parse(localStorage['ficha:cfg']).heroi") == 'dorn')
    p.click('#cfghver'); p.wait_for_selector('#abprevia canvas.on', timeout=20000); confere('prévia com nome e crédito do artista', 'Bob Kehl' in p.inner_text('#abprevia'))
    if SAIDA: p.wait_for_timeout(700); p.screenshot(path=SAIDA / 'previa.png')
    p.click('#abprevia button'); confere('prévia fecha', p.locator('#abprevia').count() == 0)
    p.uncheck('#cfgsom'); confere('som dos dados desliga nas Configurações', p.evaluate("!Dados3D.som.ligado()"))
    p.click('[data-heroi=aleatorio]'); confere('volta ao aleatório', p.evaluate("Herois.pref()") == 'aleatorio'); confere('sem erros', not er, er); c.close()
    c, p, er = nova({'heroi': 'eli'}, '/heroi/eli'); p.wait_for_selector('.ab-arte canvas.on', timeout=20000); p.wait_for_selector('[data-abx=continuar]')
    confere('sem os arquivos, entra a Amalia', 'amalia' in p.evaluate("document.querySelector('.ab-arte img').src") and 'Amalia' in p.inner_text('.ab-status')); confere('sem erros (falta de arquivo)', not er, er); c.close()
    b.close()
print('OK · personagens da abertura' if not falhas else f'{len(falhas)} falha(s)'); sys.exit(bool(falhas))
