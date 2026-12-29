"""0.45.0.1: na aba Mestre, trocar de tela, abrir e fechar a mesa, trocar de parte, de mesa e de filtro desliza; a marca corre até o botão. Nada com o modo desempenho.
   LARG=390|1280, TEMA. Uso: python3 teste/mestre_movimento.py"""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, sys, threading
LARG = int(os.environ.get('LARG', 390)); TEMA = os.environ.get('TEMA', 'Retrato'); FOTOS = os.environ.get('FOTOS'); DES = 'off'; falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + ('' if ok else ' — ' + str(extra)[:400]), flush=True); ok or falhas.append(nome)
def ficha(i, nome, cls, nv, x={}, **f): return {'id': i, 'criada': 1, 'atualizado': 1, 'f': {'nome': nome, 'raca': 'Humano', 'pv': '20', 'pvm': '31', 'ca': '15', 'for': '14', 'des': '12', 'con': '14', 'int': '10', 'sab': '12', 'car': '10', **f}, 'pr': {}, 'known': [], 'cls': [{'n': cls, 'l': nv}] if cls else [], 'l': {'eq': [], 'arm': [], 'arv': []}, **x}
def social(cod, nome, am): return {'cod': cod, 'nome': nome, 'nomeAt': 1, 'amigos': {c: {'nome': n, 'estado': 'amigo', 'at': 1} for c, n in am}, 'conv': {}, 'fichas': {}}
def banco(at, fs, **o): return {'v': 3, 'atual': at, 'fichas': {f['id']: f for f in fs}, 'apagadas': {}, 'custom': [], **o}
MESA = {'id': 'M1', 'nome': 'Réquiem', 'desc': '', 'at': 5, 'criada': 1, 'jog': {'FBBBBBB': {'nome': 'Beto', 'estado': 'jogador'}, 'FCCCCCC': {'nome': 'Carla', 'estado': 'jogador'}}, 'npcs': [], 'itens': [], 'magias': [], 'hab': [], 'avisos': [], 'log': [], 'cena': {}, 'iniOn': True, 'rolar': True}
beto = ficha('p0', 'Bruna', 'Caçador', 3, {'vism': ['M1']}, xp='3200'); de = dict(beto); de.pop('id')
MESTRE = banco('eu', [ficha('eu', 'Aldric', 'Paladino', 4), *[ficha(f'n{i}', n, '', 1, {'npc': True, 'pasta': 'Estrada'}, pv='4' if i == 1 else '20') for i, n in enumerate(['Bandido', 'Lobo', 'Lorde'])]], mesas={'M1': MESA},
    social={**social('FAAAAAA', 'Ana', [('FBBBBBB', 'Beto'), ('FCCCCCC', 'Carla')]), 'fichas': {'FBBBBBB': {'p0': {'f': de, 'at': 1, 'mesas': ['M1']}}}}, mestre={'ini': {'lista': [{'id': 'x1', 'n': 'Lorde', 'v': 22, 'ref': 'n2'}, {'id': 'x2', 'n': 'Bruna', 'v': 18, 'ref': 'j:FBBBBBB:p0'}], 'rod': 1, 'vez': 0, 'on': True}})
JOG = banco('p0', [beto], social=social('FBBBBBB', 'Beto', [('FAAAAAA', 'Ana')]), mesasJ={'M1': {'id': 'M1', 'mestre': 'FAAAAAA', 'mnome': 'Ana', 'nome': 'Réquiem', 'estado': 'jogador', 'log': [], 'npcs': {}, 'pres': [], 'at': 4, 'e': {'nome': 'Réquiem', 'mestre': {'cod': 'FAAAAAA', 'nome': 'Ana'}, 'jog': [{'cod': 'FBBBBBB', 'nome': 'Beto'}, {'cod': 'FCCCCCC', 'nome': 'Carla'}], 'itens': [], 'magias': [], 'hab': [], 'avisos': [], 'npcs': [], 'cena': {}}}})
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.getcwd())); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(); num = json.load(open('versao.json'))['numero']
    def abre(bc, quem):
        c = b.new_context(viewport={'width': LARG, 'height': 844}, has_touch=LARG < 700, device_scale_factor=1.5 if FOTOS else 1, service_workers='block'); p = c.new_page(); p.set_default_timeout(6000)
        p.on('pageerror', lambda e: (falhas.append('erro ' + quem), print('ERRO', quem, e))); p.route('https://**', lambda r: r.abort())
        p.add_init_script(f"localStorage['ficha:modo']||='jogo';localStorage.setItem('ficha:notas','{num}');localStorage['ficha:cfg']||=JSON.stringify({{tema:'{TEMA}',livro1:true,retrato1:true,desempenho:'{DES}'}});localStorage['ai-fichas']||={json.dumps(json.dumps(bc))}"); p.add_init_script(path='teste/entra.js')
        p.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); p.wait_for_function("window.Mestre&&document.querySelector('#fh .card')"); p.evaluate("document.querySelector('#abertura')?.remove()")
        p.evaluate("window.CX=[];Amigos.envia=(c,m)=>{CX.push([c,m]);return Promise.resolve()};0"); p.wait_for_timeout(300); return p
    MESTRE['mesas']['M2'] = {**MESA, 'id': 'M2', 'nome': 'Floresta'}
    # toca e anota, quadro a quadro, o que se move e onde está
    TOCA = """async s=>{const b=[...document.querySelectorAll(s)].find(x=>x.offsetWidth);const R={n:0,op:[],dx:[],marca:[],passa:0};b.click();const t=performance.now();
      while(performance.now()-t<900){await new Promise(requestAnimationFrame);const A=document.querySelector('#me').getAnimations({subtree:true}).filter(a=>a.constructor===Animation);R.n=Math.max(R.n,A.length);const e=A.map(a=>a.effect.target).find(x=>!x.matches('button,.me-anda'));
        if(e){const c=getComputedStyle(e);R.op.push(+c.opacity);R.dx.push(new DOMMatrix(c.transform).e)}const m=document.querySelector('.me-anda');if(m)R.marca.push(m.getBoundingClientRect().left);if(document.documentElement.scrollWidth>innerWidth)R.passa=1}
      R.sobra=document.querySelectorAll('.me-anda,.me-vem').length+document.querySelector('#me').getAnimations({subtree:true}).filter(a=>a.constructor===Animation&&a.playState==='running').length;return R}"""
    def toca(p, nome, sel, dir=0, marca=False):
        r = p.evaluate(TOCA, sel); ok = r['n'] > 0 and r['op'][0] < .6 and not r['passa'] and not r['sobra'] and (not dir or r['dx'][0] * dir > 0) and (not marca or (len(r['marca']) > 3 and abs(r['marca'][0] - r['marca'][-1]) > 20))
        confere(nome, ok, {**r, 'op': r['op'][:3], 'dx': r['dx'][:3], 'marca': r['marca'][:1] + r['marca'][-1:]})
    p = abre(MESTRE, 'mestre'); p.evaluate('aba(7)'); p.wait_for_timeout(700)
    toca(p, 'Painel → Combate vem da direita, com a marca', '#me .me-nav [data-mir=combate]', 1, True)
    toca(p, 'Combate → Elenco', '#me .me-nav [data-mir=elenco]', 1, True)
    toca(p, 'filtro do Elenco', '#me [data-mf=j]', 1, True); toca(p, 'volta o filtro', '#me [data-mf=""]', -1, True)
    toca(p, 'abrir uma linha do Elenco', '#me .me-ln [data-me=mais]')
    toca(p, 'Elenco → Diário', '#me .me-nav [data-mir=diario]', 1, True)
    toca(p, 'Diário → Mesas vem da esquerda', '#me .me-nav [data-mir=mesas]', -1, True)
    r = p.evaluate("(()=>{const a=document.querySelector('#meMesa').getBoundingClientRect(),b=document.querySelector('#me').getBoundingClientRect();return [a.width,b.width]})()"); confere('a tela Mesas ocupa a largura toda', r[0] > r[1] - 2, r); FOTOS and p.screenshot(path=f'{FOTOS}/{LARG}-{TEMA}-mesas.png')
    toca(p, 'Mesas → Painel', '#me .me-nav [data-mir=painel]', -1, True)
    toca(p, 'outra mesa no Painel', '#me [data-mvez]:not(.on)', 0, True)
    toca(p, 'abrir a mesa', '#me .mz-faixa[data-mz]', 1); toca(p, 'Mesa → Tesouro', '#me [data-mzs=tesouro]', 1, True); toca(p, 'Tesouro → Jogadores', '#me [data-mzs=grupo]', -1)
    toca(p, 'fechar a mesa', '#me [data-mz=fecha]', -1)
    p.evaluate("Mestre.vai('elenco')"); p.wait_for_timeout(500); r = p.evaluate("(async()=>{Mestre.volta();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);return document.querySelector('.me-anda')!==null})()"); confere('o Voltar do Android também desliza', r)
    p.wait_for_timeout(500); r = p.evaluate("(async()=>{Mestre.render();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);return document.querySelector('#me').getAnimations({subtree:true}).filter(a=>a.constructor===Animation).length})()"); confere('atualizar sozinho não mexe em nada', r == 0, r)
    for q in ['combate', 'elenco', 'mesas', 'diario', 'painel'] * 2: p.evaluate(f"document.querySelector('#me .me-nav [data-mir={q}]').click()"); p.wait_for_timeout(40)
    p.wait_for_timeout(600); confere('toques rápidos não deixam sobra', p.evaluate("document.querySelectorAll('.me-anda,.me-vem').length") == 0 and p.locator('#me .me-nav .on').get_attribute('data-mir') == 'painel')
    DES = 'on'; p = abre(MESTRE, 'leve'); p.evaluate('aba(7)'); p.wait_for_timeout(500); r = p.evaluate(TOCA, '#me .me-nav [data-mir=elenco]'); confere('modo desempenho: troca direta', r['n'] == 0, r['n']); b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · movimento na aba Mestre'); sys.exit(bool(falhas))
