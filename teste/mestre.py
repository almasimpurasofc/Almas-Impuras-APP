"""0.42.0: aba Mestre nova, XP dado pelo mestre, tesouro do grupo e tamanho da letra. Dois aparelhos de verdade (mestre e jogadora), com a caixa de recados ligada pelo teste.
   LARG=390|1280, TEMA. Uso: python3 teste/mestre.py"""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, sys, threading
LARG = int(os.environ.get('LARG', 390)); TEMA = os.environ.get('TEMA', 'Retrato'); FOTOS = os.environ.get('FOTOS'); falhas = []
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
        p.add_init_script(f"localStorage['ficha:modo']||='jogo';localStorage.setItem('ficha:notas','{num}');localStorage['ficha:cfg']||=JSON.stringify({{tema:'{TEMA}',livro1:true,retrato1:true,desempenho:'on'}});localStorage['ai-fichas']||={json.dumps(json.dumps(bc))}"); p.add_init_script(path='teste/entra.js')
        p.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); p.wait_for_function("window.Mestre&&document.querySelector('#fh .card')"); p.evaluate("document.querySelector('#abertura')?.remove()")
        p.evaluate("window.CX=[];Amigos.envia=(c,m)=>{CX.push([c,m]);return Promise.resolve()};0"); p.wait_for_timeout(300); return p
    m, j = abre(MESTRE, 'mestre'), abre(JOG, 'jogadora'); COD = {'FAAAAAA': (m, 'Ana'), 'FBBBBBB': (j, 'Beto')}
    def correio():   # leva os recados de um aparelho ao outro, até ninguém mandar mais nada
        for _ in range(6):
            foi = 0; m.wait_for_timeout(250)
            for cod, (p, nome) in COD.items():
                for para, d in p.evaluate("CX.splice(0)"):
                    if para in COD and d.get('t') == 'mesa': foi = 1; COD[para][0].evaluate("([d,c,n])=>Mesa.recebe(d,c,n,true)", [d, cod, nome])
            if not foi: return
    foto = lambda p, n: FOTOS and (p.wait_for_timeout(350), p.screenshot(path=f'{FOTOS}/{LARG}-{TEMA}-{n}.png'))
    cabe = lambda p: p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    fichaJ = lambda e: j.evaluate("()=>{const x=B.fichas.p0;return " + e + "}")
    # aba Mestre
    m.evaluate('aba(7)'); m.wait_for_timeout(400); telas = m.eval_on_selector_all('#me [data-mir]', 'l=>[...new Set(l.map(x=>x.dataset.mir))]'); confere('cinco telas na aba Mestre', set(telas) >= {'painel', 'combate', 'elenco', 'mesas', 'diario'}, telas); foto(m, 'painel')
    for t in ['painel', 'combate', 'elenco', 'mesas', 'diario']:
        m.click(f'#me [data-mir={t}]'); m.wait_for_timeout(250); confere(f'tela {t}: tem conteúdo e cabe na largura', cabe(m) and len(m.inner_text('#me')) > 60)
    m.click('#me [data-mir=elenco]'); m.wait_for_timeout(200); confere('elenco mostra os três NPCs e a ficha da jogadora', all(n in m.inner_text('#me') for n in ('Bandido', 'Lobo', 'Lorde', 'Bruna'))); foto(m, 'elenco')
    l = m.locator('#me [data-me=mais]').first; l.click(); m.wait_for_timeout(250); confere('tocar na linha abre o cartão do NPC', m.locator('#me .me-card').count() == 1); foto(m, 'elenco-aberto')
    m.click('#me [data-mir=painel]'); m.wait_for_timeout(200); m.locator('.mz-faixa').first.click(); m.wait_for_timeout(300); abas = m.eval_on_selector_all('[data-mzs]', 'l=>l.map(x=>x.dataset.mzs)'); confere('mesa do mestre: aba Tesouro', 'tesouro' in abas and cabe(m), abas); foto(m, 'mesa')
    # XP
    m.click('[data-mzs=tesouro]'); m.click('[data-mz=xp]'); m.click('#modal [data-xm=total]'); m.fill('#rcQ', '6001'); confere('dividir o total: conta e sobra', '3.000' in m.inner_text('#rcC') and 'sobram 1' in m.inner_text('#rcC'), m.inner_text('#rcC')); m.fill('#rcT', 'a cripta'); foto(m, 'xp'); m.click('#rcOk'); correio()
    confere('o XP não entra sozinho na ficha', fichaJ('x.f.xp') == '3200'); j.evaluate('aba(7)'); j.wait_for_timeout(300); confere('a jogadora vê o XP que chegou', j.evaluate("Recompensa.pendente(B.fichas.p0)") == {'q': 3000})
    j.evaluate("aba(0);Retrato.desenha()"); j.wait_for_timeout(300); foto(j, 'xp-ficha'); j.locator('[data-xp=recebe]:visible').first.click(); j.wait_for_timeout(300)
    confere('um toque soma na ficha', fichaJ('x.f.xp') == '6200', fichaJ('x.f.xp')); confere('com 6.200 no 3º nível, avisa que pode subir e não sobe sozinho', j.evaluate("XP.info(S).pronto") and fichaJ('x.cls[0].l') == 3)
    m.evaluate("Mesa.difunde('M1')"); correio(); confere('o mesmo XP não soma duas vezes', j.evaluate("Recompensa.pendente(B.fichas.p0)") is None)
    j.locator('[data-xp=abre]:visible').first.click(); j.fill('#xpq', '-200'); j.click('[data-xpj=soma]'); j.wait_for_timeout(200); confere('tirar XP e histórico', fichaJ('x.f.xp') == '6000' and len(fichaJ('x.xph')) == 2, fichaJ('[x.f.xp,x.xph]')); foto(j, 'xp-janela'); j.click('[data-xpj=tira]'); j.wait_for_timeout(150); confere('desfazer o último', fichaJ('x.f.xp') == '6200'); j.evaluate('fecharModal()')
    # tesouro
    m.click('[data-mz=tnovo]'); m.fill('#me [data-rct=n]', 'Baú do capitão'); m.fill('#me [data-rct="m:po"]', '101'); m.click('[data-mz=tescreve]'); m.fill('#teN', 'Poção estranha'); m.fill('#teQ', '3'); m.click('#teOk'); m.wait_for_timeout(200)
    confere('item escrito entra no tesouro', m.evaluate("B.mesas.M1.tes[0].its.map(i=>[i.r.n,i.q])") == [['Poção estranha', 3]], m.evaluate("B.mesas.M1.tes[0].its")); m.click('[data-mz=tlivro]'); m.wait_for_timeout(500); foto(m, 'tesouro-livro'); confere('Do livro abre a lista de itens', m.locator('#modal').count() == 1); m.evaluate('fecharModal()')
    m.evaluate("()=>{const t=B.mesas.M1.tes[0];t.its.push({id:'esp',k:'arm',r:Entrega.item('arm',linhaDoLivro('arm',0,1)),q:1});Mesa.render()}"); m.wait_for_timeout(1100); correio()
    confere('fechado, o tesouro não chega ao jogador', not j.evaluate("(B.mesasJ.M1.e.tes||[]).length")); m.locator('#me [data-rct=on]').first.check(force=True); m.wait_for_timeout(200); correio(); foto(m, 'tesouro-mestre'); confere('aberto, chega com itens e moedas', j.evaluate("B.mesasJ.M1.e.tes.map(t=>[t.n,t.its.length,t.moe.po])") == [['Baú do capitão', 2, 101]])
    j.evaluate("aba(7)"); j.wait_for_timeout(300); j.locator('.mz-faixa').first.click(); j.wait_for_timeout(300); j.click('[data-mzs=tesouro]'); j.wait_for_timeout(200); foto(j, 'tesouro-jogadora'); confere('tela do tesouro cabe na largura', cabe(j))
    confere('ícone do item pequeno na linha', j.evaluate("[...document.querySelectorAll('.rc-i .it-q')].every(e=>e.offsetWidth<60)"))
    j.locator('.rc-i:has-text("Poção estranha") [data-mz=tpega]').click(); j.fill('#tpq', '2'); j.click('#tpOk'); j.wait_for_timeout(150); confere('o item só entra quando o mestre responde', len(fichaJ('x.l.eq')) == 0 and 'Pedido' in j.inner_text('#me')); correio()
    confere('chegou ao inventário', fichaJ("x.l.eq.map(i=>[i.n,i.q,i.s])") == [['Poção estranha', '2', 'bolsa']], fichaJ('x.l.eq')); confere('sobra uma no tesouro', m.evaluate("B.mesas.M1.tes[0].its.find(i=>i.r.n==='Poção estranha').q") == 1)
    j.locator('.rc-i:has-text("ouro") [data-mz=tpega]').click(); v = j.input_value('#tpq'); j.click('#tpOk'); correio(); confere('moedas: sugere a minha parte e soma na ficha', v == '50' and fichaJ('x.f.mo_po') == '50', (v, fichaJ('x.f.mo_po')))
    m.evaluate("Mesa.recebe({t:'mesa',op:'pega',mid:'M1',pid:'c1',tid:B.mesas.M1.tes[0].id,iid:'esp',q:1,pers:'Ísis'},'FCCCCCC','Carla',true)"); j.locator('.rc-t [data-iid=esp]').click(); correio(); confere('dois pediram a mesma arma: só o primeiro leva', len(fichaJ('x.l.arm')) == 0 and not j.evaluate("(B.mesasJ.M1.peds||[]).length"), fichaJ('x.l.arm'))
    d = m.evaluate("Object.keys(B.mesas.M1.tped)[0]"); antes = m.evaluate("JSON.stringify(B.mesas.M1.tes)"); m.evaluate("d=>Mesa.recebe({t:'mesa',op:'pega',mid:'M1',pid:d,tid:B.mesas.M1.tes[0].id,iid:B.mesas.M1.tes[0].its[0].id,q:1},'FBBBBBB','Beto',true)", d); correio(); confere('pedido repetido não desconta nem soma de novo', m.evaluate("JSON.stringify(B.mesas.M1.tes)") == antes and fichaJ('x.l.eq.length') == 1)
    confere('o tesouro registra quem pegou', 'Bruna' in m.evaluate("JSON.stringify(B.mesas.M1.tes[0].log)") and 'Ísis' in m.evaluate("JSON.stringify(B.mesas.M1.tes[0].log)"))
    # letra
    j.evaluate("fecharModal();aba(6)"); j.wait_for_timeout(300); a = j.evaluate("document.querySelector('#tcfg .card').getBoundingClientRect().height"); j.locator('[data-letra="1.3"]').click(); j.wait_for_timeout(300)
    confere('letra maior: a tela cresce, cabe na largura e a escolha fica guardada', j.evaluate("document.querySelector('#tcfg .card').getBoundingClientRect().height") > a and cabe(j) and '1.3' in j.evaluate("localStorage['ficha:cfg']")); foto(j, 'letra')
    for n in (0, 3, 7): j.evaluate(f'aba({n})'); j.wait_for_timeout(250); confere(f'letra maior: aba {n} cabe na largura', cabe(j) and j.evaluate("[...document.querySelectorAll('.rt-orb,.cfg-letra button')].filter(e=>e.offsetWidth).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1})")); foto(j, f'letra-{n}')
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · Mestre, XP, tesouro e letra'); sys.exit(bool(falhas))
