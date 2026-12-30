"""0.50.0.1: o app abre com fichas JÁ GUARDADAS (todas as classes, com tudo dentro) e, se um erro parar o app, a tela de socorro aparece."""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/index.html'; falhas = []
def confere(n, ok, x=''):
    print('✓' if ok else '✗', n, '' if ok else f'— {x}')
    if not ok: falhas.append(n)
CHEIAS = """()=>{const R=[],faz=(nome,f)=>{const n=novaFicha(nome);arruma(n);f(n);R.push(JSON.parse(JSON.stringify(n)))},r=o=>JSON.parse(JSON.stringify(o));
  const cheia=(n,c,l)=>{n.cls=[{n:c,l}];Object.assign(n.f,{for:'16',des:'14',con:'12',int:'14',sab:'13',car:'10',mana:'Fogo',raca:'Humano',pv:'20',pvm:'30',pm:'9',pmm:'12',hex_n:'Dom',hex:'x'});
    n.l.arm=[{n:'Adaga',d:'1d4',p:'Acuidade, Leve'},{n:'Montante',d:'2d6',p:'Duas Mãos'},{n:'Arco Longo',d:'1d8',p:'Munição, Alcance 30 m, Duas Mãos',fx:{k:'fogo'}},{n:'',d:''}];n.l.arv=[{n:'Couro',c:'2'}];n.l.eq=[{n:'Poção',q:'2',e:'0,5',s:'cinto'},{n:'Aljava',flechas:{Comum:10},s:'bolsa'}];
    n.l.tal=[...SYS.t.e.map(t=>({n:t.n,c:t.c,d:'x'})),{n:'Ataque Lacerante',c:'Classe',d:'antigo'},{n:'Meu Talento'}];n.known=SP.slice(0,20).map(s=>s.n);n.foco=n.known.slice(0,2);n.fa='Adaga';n.atq={a:0,b:'',nat:[],n:'Adaga'};
    n.marciais=['Ataque Poderoso','Proficiência com Armaduras Leve'];n.artimanhas=['Ataque Sangrento','Pontos de Pressão'];n.posturasSamurai=['Postura do Relâmpago'];n.focosCaca=['Recuar'];n.dobras=['Acelerada'];n.segredosGaia=['Segredo Viçoso'];
    n.ss={cond:[{n:'Caído'}],cont:[{n:'Barra',v:1,max:3,cor:'#aa0000'}],mag:[{n:'Lutar na Defensiva',r:1}]};n.efc=[{id:'e',n:'Brilho',k:'cura',mods:[{k:'ca',v:1}],r:3}]};
  Object.keys(CB).forEach((c,i)=>faz(c,n=>cheia(n,c,['1','6','10'][i%3])));faz('Vazia',()=>{});faz('NPC',n=>{cheia(n,'Guerreiro','4');n.npc=true});
  const v={id:'velha',criada:1,atualizado:1,f:{nome:'Velha',talentos:'x'},pr:{},known:[],l:{arm:[{n:'Espada'}],eq:[{n:'Corda',l:'mochila'}]},cls:[{n:'Samurai',l:3}]};R.push(v);return R}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', locale='pt-BR')
    c.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    def abre(ficha=None, modo='jogo', estraga=None):
        p = c.new_page(); er = []; p.on('pageerror', lambda e: er.append((e.stack or e.message)[:300])); p.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and 'Error' in m.text and 'ERR_' not in m.text else None)
        if estraga: p.route('**/index.html', estraga)
        g = json.dumps(json.dumps({'v': 3, 'atual': ficha['id'], 'fichas': {ficha['id']: ficha}, 'apagadas': {}, 'custom': []})) if ficha else 'null'
        p.add_init_script(f"localStorage.clear();if({g})localStorage.setItem('ai-fichas',{g});localStorage.setItem('ficha:modo','{modo}');localStorage.setItem('ficha:convidado','1')")
        p.goto(U); return p, er
    p, er = abre(); fs = p.evaluate(CHEIAS); p.close(); ruins = []
    for i, f in enumerate(fs):
        p, er = abre(f, ['jogo', 'editar'][i % 2]); p.wait_for_timeout(350)
        st = p.evaluate("[!!window.Abertura,naoDesenhou,document.querySelector('.ab-status').textContent,document.querySelector('.ab-botoes').textContent]")
        if er or not st[0] or st[1] or 'grim' in st[2]: ruins.append((f['f'].get('nome'), st, er[:1]))
        p.close()
    confere(f'abre com {len(fs)} fichas guardadas', not ruins, ruins[:3])
    p, er = abre(fs[0]); p.wait_for_selector('[data-abx=continuar]', timeout=15000); p.click('[data-abx=continuar]'); p.wait_for_timeout(900); confere('Continuar a aventura sai da abertura', p.evaluate("document.getElementById('abertura').hidden"), er); p.close()
    def quebra(r):
        x = open(RAIZ + '/index.html', encoding='utf-8').read(); r.fulfill(body=x.replace("window.HabIco = (function () {", "window.HabIco = naoExiste(function () {", 1), content_type='text/html; charset=utf-8')
    p, er = abre(fs[0], estraga=quebra); p.wait_for_timeout(400); confere('erro no carregamento: tela de socorro, com as fichas guardadas', p.evaluate("!window.Abertura&&/erro ao abrir/.test(document.querySelector('.ab-status').textContent)&&!!document.getElementById('socdenovo')&&JSON.parse(localStorage['ai-fichas']).fichas") , er)
    if len(sys.argv) > 1: p.screenshot(path=sys.argv[1])
    p.close(); b.close()
print('OK' if not falhas else 'FALHAS ' + str(falhas)); sys.exit(bool(falhas))
