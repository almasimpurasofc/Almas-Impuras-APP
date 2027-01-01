"""0.51.0 (livro 0.2): CA, deslocamento, penalidade de armadura, manobras, bônus dos talentos, Ataque Total, exaustão e a conversão das fichas antigas."""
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
def igual(n, a, b): confere(n, a == b, f'{a} (esperado {b})')
# ficha de antes do livro 0.2: Mobilidade, armadura antiga, CA e bônus escritos à mão
VELHA = {'id': 'v', 'criada': 1, 'atualizado': 1, 'f': {'nome': 'Velha', 'raca': 'Humano', 'for': '16', 'des': '14', 'con': '12', 'int': '10', 'sab': '12', 'car': '10', 'ca': '21', 'von_o': '2', 'so0': '-5', 'pv': '20', 'pvm': '20'}, 'pr': {}, 'known': [], 'skAuto': {},
  'l': {'arv': [{'n': 'Couraça de Peitoral', 'k': '200 PO', 'c': '15 + Des (máx. 2)', 'm': '+2', 'f': '13', 'x': '-5', 'l': '−3 m', 'e': '2', 'p': 'Média', 's': 'corpo'}, {'n': 'Cota de Malha', 'c': '17 mágica', 'x': '-5', 'e': '3', 's': 'bolsa'}], 'tal': [{'n': 'Vontade de Ferro', 'c': 'Geral', 'd': 'x'}]}, 'cls': [{'n': 'Guerreiro', 'l': '4', 'gi': [10, 10, 10, 10]}], 'marciais': ['Mobilidade', 'Golpe Pesado']}
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 412, 'height': 900}, service_workers='block', locale='pt-BR')
    c.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    p = c.new_page(); er = []; p.on('pageerror', lambda e: er.append((e.stack or e.message)[:400]))
    g = json.dumps(json.dumps({'v': 3, 'atual': 'v', 'fichas': {'v': VELHA}, 'apagadas': {}, 'custom': []}))
    p.add_init_script(f"if(!sessionStorage.t){{sessionStorage.t=1;localStorage.clear();localStorage.setItem('ai-fichas',{g});localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:modo','editar')}}")
    p.goto(U); p.wait_for_selector('[data-abx=continuar]', timeout=15000); p.click('[data-abx=continuar]'); p.wait_for_timeout(900)
    J = p.evaluate
    # ---- ficha antiga
    igual('armadura antiga intacta recebe os números novos', J("[S.l.arv[0].c,S.l.arv[0].x,S.l.arv[0].l,S.l.arv[0].m]"), ['15 + Des (máx. 3)', '-4', '−1,5 m', '+3'])
    igual('armadura mexida à mão fica como está', J("S.l.arv[1].c"), '17 mágica')
    igual('CA escrita à mão continua; a do livro aparece ao lado', J("[S.f.ca,Regras.ca().v,/Usar/.test(document.getElementById('calx').textContent)]"), ['21', 19, True])
    igual('Vontade de Ferro já anotada à mão não soma de novo', J("S.f.von_o"), '2')
    igual('penalidade já anotada à mão não soma de novo', J("S.f.so0"), '-5')
    igual('penalidade entra nas outras perícias', J("[S.f['so'+ix('Furtividade')],S.f['so'+ix('Natação')],S.f['so'+ix('Percepção')]||'']"), ['-4', '-4', ''])
    igual('Mobilidade vira Esquiva e Golpe Pesado libera a escolha', J("Usos.marciais()"), ['Esquiva'])
    J("document.querySelector('[data-calc=ca]').click()"); igual('botão Usar troca a CA', J("S.f.ca"), '19')
    # ---- montador de fichas
    J("""window.faz=(o)=>{const n=novaFicha('T');arruma(n);Object.assign(n.f,{for:'10',des:'10',con:'10',int:'10',sab:'10',car:'10'},o.f);n.cls=o.cls||[];n.skAuto={};n.skV=2;Object.assign(n,o.x||{});
      n.l.arv=(o.arv||[]).map(x=>{for(let g=0;g<ARMADURAS.length;g++){const j=ARMADURAS[g][2].findIndex(l=>l[0]===x);if(j>=0)return linhaDoLivro('arv',g,j)}});n.l.arm=(o.arm||[]).map(x=>{for(let g=0;g<ARMAS.length;g++){const j=ARMAS[g][1].findIndex(l=>l[0]===x);if(j>=0)return linhaDoLivro('arm',g,j)}throw x});n.l.tal=(o.tal||[]).map(t=>({n:t,c:'',d:''}));
      B.fichas[n.id]=n;B.atual=n.id;S=n;preencher()};0""")
    def faz(**o): J("o=>{faz(o)}", o)
    ca = lambda: J("Regras.ca().v"); de = lambda: J("Regras.desl().v")
    faz(f={'des': '18', 'raca': 'Humano'}); igual('sem armadura', [ca(), de(), J("S.f.ca"), J("S.f.desl")], [14, '9 m', '14', '9 m'])
    faz(f={'des': '20'}, arv=['Camisão de Malha']); igual('Camisão pede Força 13: sem ela, sem benefício', ca(), 15)
    faz(f={'des': '20', 'for': '13'}, arv=['Camisão de Malha']); igual('Camisão: 13 + Des até 4', ca(), 17)
    faz(f={'des': '20', 'for': '15'}, arv=['Couro', 'Escudo de Corpo']); igual('o menor limite de Destreza vale (Escudo de Corpo)', ca(), 11 + 2 + 4)
    faz(f={'des': '14', 'for': '17', 'raca': 'Humano'}, arv=['Armadura Completa', 'Escudo Pesado de Aço'], tal=['Esquiva', 'Foco em Escudo']); igual('completa + escudo + Esquiva + Foco em Escudo', [ca(), de()], [19 + 1 + 3 + 1, '6 m'])
    igual('preços e escudos da Tabela 5-4', J("ARMADURAS.flatMap(g=>g[2]).filter(r=>/Escudo|Broquel|Malha|Talas/.test(r[0])&&!/Cravos/.test(r[0])).map(r=>r[0]+' '+r[1].split(' ')[0]+' '+r.at(-1))"), ['Camisão de Malha 13 100 PO', 'Cota de Malha 15 150 PO', 'Armadura de Talas 17 200 PO', 'Broquel +1 5 PO', 'Escudo Leve de Madeira +1 3 PO', 'Escudo Leve de Aço +1 9 PO', 'Escudo Pesado de Madeira +2 7 PO', 'Escudo Pesado de Aço +2 20 PO', 'Escudo de Corpo +4 30 PO'])
    igual('cada escudo tem ícone próprio e o mesmo preço como arma', J("(()=>{const e=ARMADURAS.find(g=>g[0]==='Escudos')[2],a=ARMAS.flatMap(g=>g[1].map?g[1]:g[2]).filter(r=>/Escudo|Broquel/.test(r[0]));return [new Set(e.map(r=>Itens.arte('arv',{n:r[0]}))).size,e.every(r=>a.find(x=>x[0]===r[0])?.at(-1)===r.at(-1))]})()"), [6, True])
    igual('o Escudo Médio antigo continua valendo', J("(()=>{const r=corrigirArmadura({n:'Escudo Médio',c:'+2',x:'-1'});return [r.n,r.x]})()"), ['Escudo Médio', '-2'])
    igual('penalidade soma armadura e escudo', J("S.f['so'+ix('Escalar')]"), '-8')
    faz(f={'des': '8', 'for': '15'}, arv=['Armadura de Talas']); igual('armadura sem Des não perde com Des negativa', ca(), 17)
    faz(f={'for': '17', 'raca': 'Anão'}, arv=['Armadura Completa']); igual('Anão perde 1,5 m a menos', J("parseFloat(Regras.desl().v.replace(',','.'))"), J("parseFloat(NpcGen.deslRaca('Anão').replace(',','.'))-1.5"))
    faz(f={'for': '17', 'raca': 'Humano'}, cls=[{'n': 'Guerreiro', 'l': '4'}], arv=['Meia Armadura']); igual('Guerreiro: Guarda Fechada e Treino com Armadura', [ca(), de()], [19, '9 m'])
    faz(f={'des': '16', 'sab': '14'}, cls=[{'n': 'Monge', 'l': '1'}]); igual('Monge sem armadura', ca(), 15)
    faz(f={'raca': 'Humano'}, tal=['Veloz'], arv=['Couro']); igual('Veloz', de(), '12 m')
    # ---- campo automático acompanha e o texto do jogador fica
    faz(f={'des': '14'}); J("S.f.des='18';upd()"); igual('CA acompanha a Destreza', J("S.f.ca"), '14')
    J("S.f.ca='30';upd();S.f.des='20';upd()"); igual('CA escrita fica', J("S.f.ca"), '30')
    # ---- iniciativa e perícias
    faz(f={'des': '14', 'sab': '16'}, cls=[{'n': 'Samurai', 'l': '1'}], tal=['Iniciativa Aprimorada']); igual('iniciativa', J("[Regras.ini(),S.tot.ini]"), [8, 8])
    faz(f={'des': '14', 'sg0': '10'}, tal=['Acrobático', 'Grande Fortitude', 'Foco em Perícia'], x={'fp': [14]}); J("S.f['sg'+ix('Voo')]='3';upd()")
    igual('+4 com 10 graduações, +2 sem', J("[S.f['so'+ix('Acrobacia')],S.f['so'+ix('Voo')],S.f.fort_o||S.f[SV[0][2]+'_o'],S.f.so14]"), ['4', '2', '2', '3'])
    J("S.l.tal=[];upd()"); igual('tirar o talento tira o bônus', J("[S.f['so'+ix('Acrobacia')],S.f[SV[0][2]+'_o'],S.f.so14]"), ['', '', ''])
    faz(f={'for': '18', 'car': '8'}, tal=['Presença Intimidadora']); igual('Presença Intimidadora usa a Força', J("sk(ix('Intimidação'))"), 4)
    # ---- manobras
    M = lambda: J("(()=>{const m=Regras.manobras();return {t:m.t,d:m.d,...Object.fromEntries(m.l.map(x=>[x.n,[x.t,x.d]]))}})()")
    faz(f={'for': '16', 'des': '14', 'tam': 'Médio'}, cls=[{'n': 'Guerreiro', 'l': '4'}], tal=['Derrubar Aprimorado']); m = M(); igual('manobra: BBA 4 + For 3; defesa 10 + 4 + 3 + 2', [m['t'], m['d'], m['Derrubar'], m['Agarrar']], [7, 19, [9, 21], [7, 19]])
    faz(f={'for': '16', 'des': '18', 'tam': 'Pequeno', 'raca': 'Halfling'}, cls=[{'n': 'Guerreiro', 'l': '1'}], tal=['Manobras Ágeis']); m = M(); igual('Manobras Ágeis e tamanho Pequeno', [m['t'], m['d']], [1 + 4 - 1, 10 + 1 + 3 + 4 - 1])
    faz(f={'for': '16', 'des': '10', 'tam': 'Médio', 'raca': 'Orc'}, cls=[{'n': 'Berserker', 'l': '1'}]); m = M(); igual('Orc: um tamanho a mais na defesa', m['d'] - m['t'], 11)
    faz(f={'for': '14', 'des': '10', 'tam': 'Médio', 'raca': 'Anão'}); m = M(); igual('Anão resiste a empurrões', [m['Empurrar'][1], m['Agarrar'][1]], [14, 12])
    igual('vai para o mapa', J("[S.tot.mn.t,S.tot.mn.d,S.tot.mn.l.length]"), [m['t'], m['d'], 5])
    # ---- Ataque Total
    G = [{'n': 'Guerreiro', 'l': '10'}]
    at = lambda o: J("o=>{const r=AtaqueTotal.conta(o);return [r.l.map(x=>[x.mao,x.atk,x.dm]),r.ca]}", o)
    faz(f={'for': '10', 'des': '19'}, cls=G, arm=['Espada Curta', 'Espada Curta'], tal=['Empunhadura Dupla', 'Empunhadura Dupla Aprimorada', 'Defesa com Duas Armas'])
    igual('três ataques de cada mão no BBA 10', at({'a': 0, 'b': 1}), [[['primária', 12, 0], ['primária', 8, 0], ['primária', 4, 0], ['inábil', 12, 0], ['inábil', 8, 0], ['inábil', 4, 0]], 1])
    faz(f={'for': '16'}, cls=G, arm=['Espada Longa'], tal=['Foco em Arma', 'Foco em Arma Maior', 'Especialização com Arma', 'Especialização com Arma Maior', 'Especialização em Combate'], x={'fa': 'Espada Longa'})
    igual('Foco e Especialização com Arma', at({'a': 0})[0][0], ['primária', 15, 4]); igual('Especialização em Combate troca ataque por CA', [at({'a': 0, 'espCombate': 1})[0][0][1], at({'a': 0, 'espCombate': 1})[1]], [12, 3])
    faz(f={'des': '20'}, cls=G, arm=['Arco Longo'], tal=['Disparo à Queima-Roupa']); igual('Queima-Roupa', at({'a': 0, 'queima': 1})[0][0][1:], [16, 1])
    # ---- conjuração, foco, magia aprimorada
    faz(cls=[{'n': 'Guerreiro', 'l': '1'}, {'n': 'Elementar', 'l': '5'}]); igual('atributo de conjuração é o da classe do 1º nível', J("conjA()"), J("CA.Guerreiro"))
    faz(cls=[{'n': 'Elementar', 'l': '5'}]); J("S.known=['Fissura II']"); igual('Foco pede a versão anterior', J("[focoPode('Incomum','Fissura II'),Regras.anterior('Fissura II')]"), [False, 'Fissura I'])
    # ---- Teste de Concentração (como no Pathfinder 1e): nível de conjurador + atributo
    CC=lambda: J("(c=>[c.t,c.m])(Regras.concentracao())")
    faz(f={'int': '18'}, cls=[{'n': 'Elementar', 'l': '4'}, {'n': 'Guerreiro', 'l': '2'}]); igual('concentração: 4 + 4, e +3 para manter', CC(), [8, 11]); igual('concentração vai para o mapa', J("[S.tot.conc,S.tot.cc]"), [3, [8, 11]])
    faz(f={'int': '14', 'cc_o': '1'}, cls=[{'n': 'Guerreiro', 'l': '5'}]); igual('sem classe de conjuração: só atributo e outros', CC(), [3, 3])
    igual('CD na tabela', J("Regras.CDC.length"), 10)
    # ---- tabelas das classes iguais às do livro
    igual('BBA e salvaguardas de todas as classes', J("""(()=>{const e=[];for(const c of CLS)for(let l=1;l<=10;l++){S.cls=[{n:c.n,l:String(l)}];const a=csum(),b=c.b[l-1],x=[0,1,2,3].filter(i=>i?a[i]!==+b[i]:a[0]!==+b[0]);if(x.length)e.push(c.n+l+':'+a+'|'+b)}return e.slice(0,6)})()"""), [])
    # ---- usos e exaustão
    faz(cls=[{'n': 'Guerreiro', 'l': '8'}], tal=['Vontade de Ferro Aprimorada']); J("Usos.r()"); igual('usos novos', J("S.ss.cont.filter(k=>/espec|resposta|t-von/.test(k.hab)).map(k=>[k.hab,k.max])"), [['espec-marcial', 4], ['resposta', 3], ['t-von', 1]])
    J("S.ss.cond=[{n:'Exaustão',d:'',r:0,v:3}];Sessao.vital('','descanso')"); igual('Descanso tira um nível de exaustão', J("[S.ss.cond[0].v,Sessao.nomeCond(S.ss.cond[0])]"), [2, 'Exaustão 2'])
    # ---- NPC e tela
    igual('NPC de toda classe e nível sai inteiro', J("(()=>{const e=[];for(const c of CLS)for(const nv of [1,5,10]){const x=NpcGen.gera({cls:c.n,nv,raca:'Humano'});if(!(+x.f.pv>0)||!(+x.f.pm>0)||!(+x.f.ca>=8)||!x.f.desl||x.l.arm.some(a=>!a.d)||x.l.arv.some(a=>!a.c)||x.known.some(n=>Regras.anterior(n)&&!x.known.includes(Regras.anterior(n))))e.push([c.n,nv,x.f.pv,x.f.pm,x.f.ca,x.f.desl])}return e})()"), [])
    J("faz({f:{for:'16',des:'14',raca:'Humano',tam:'Médio'},cls:[{n:'Guerreiro',l:'6'}],arm:['Espada Longa'],arv:['Cota de Malha'],tal:['Agarrar Aprimorado']})")
    J("aba(0);Retrato.modo&&Retrato.modo('jogo')"); p.wait_for_timeout(500)
    igual('cinco manobras na ficha de jogo', p.locator('#rt .mnb-l').count() or p.locator('#mnx .mnb-l').count(), 5)
    igual('cinco manobras na ficha completa', p.locator('#mnx .mnb-l').count(), 5)
    igual('Magia no Sistema', J("document.querySelectorAll('#sp8 details').length>=5"), True)
    if len(sys.argv) > 1:
        x = p.locator('.mnb:visible').first; x.scroll_into_view_if_needed(); p.wait_for_timeout(300); p.screenshot(path=sys.argv[1])
    confere('sem erros na página', not er, er[:3]); b.close()
print('OK' if not falhas else 'FALHAS ' + str(falhas)); sys.exit(bool(falhas))
