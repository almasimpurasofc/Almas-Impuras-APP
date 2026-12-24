"""Mapa próprio, Pathfinder 1e: contas da ficha, magias por dia, descanso, condições, colar do Bestiário e a janela no celular. Uso: python3 teste/mapa_pathfinder.py [pasta das fotos]"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ = Path(__file__).resolve().parent.parent / 'mapa'; FOTOS = Path(sys.argv[1]) if len(sys.argv) > 1 else None; falhas = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(RAIZ))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def confere(n, ok, x=''):
    print(('ok    ' if ok else 'FALHA ') + n, '' if ok else x); falhas.extend([] if ok else [n])
# criatura inventada para o teste, com as trocas de letra comuns em texto tirado de PDF
BLOCO = '''LAGARTO DE BRASA ND 3
N besta mágica Grande
Inic +6; Sentidos visão no escuro 18 m; Percepção +8
CA i6, toque ii, desprevenido 14 (+2 Des, +5 natural, -1 tamanho)
PV 3o (4d1o+8)
Fort +6, Ref +7, Von +z
RD 5/mágico; Imunidade fogo
Deslocamento 12 m
Corpo a Corpo mordida +7 (1d8+4/19-20 mais 1d6 fogo), 2 garras +5 (1d4+2)
À Distância cuspe +5 (2d6)
ESTATÍSTICAS
For 18, Des 15, Con 14, Int 2, Sab 12, Car 7
BBA +4; BMC +9; DMC 21
Talentos Iniciativa Aprimorada, Prontidão
Perícias Escalar +12, Percepção +8, Furtividade -2'''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); erros = []
    p = b.new_context(viewport={'width': 412, 'height': 860}, has_touch=True, is_mobile=True, device_scale_factor=2 if FOTOS else 1).new_page(); p.set_default_timeout(9000); js = p.evaluate; esp = p.wait_for_timeout
    p.on('pageerror', lambda e: erros.append(str(e)[:300])); p.on('console', lambda m: m.type == 'error' and erros.append(m.text[:200]))
    foto = lambda n: FOTOS and p.screenshot(path=str(FOTOS / f'pf-{n}.png'))
    conta = lambda x, i='L': js(f"(()=>{{const c=contaPf(fichaG(itens().get({i})));return {x}}})()")
    def aba(k): p.tap(f'#fpf [data-p=aba][data-k={k}]'); esp(80)
    def poe(k, v): q = p.locator(f'#fpf [data-pc="{k}"]'); q.scroll_into_view_if_needed(); q.fill(str(v)); q.press('Enter'); esp(60)
    p.goto(f'http://127.0.0.1:{srv.server_port}/teste.html'); p.wait_for_function('window.pronto', timeout=40000); esp(400)
    p.tap('[data-i=nova]'); p.fill('#snome', 'Golarion'); p.tap('[data-sis=outro]'); p.tap('[data-sis2=pf]'); esp(400); foto('criar')
    confere('Diagonal Alternativa já marcada', p.get_attribute('[data-sdiag=alt]', 'aria-pressed') == 'true' and p.get_attribute('[data-sis2=pf]', 'aria-pressed') == 'true'); p.tap('#sok'); p.wait_for_function('U.ext', timeout=20000); esp(500)
    confere('sala de Pathfinder, sem Almas Impuras', js("[E.sala.sistema,diagAtual()]") == ['pf', 'alt'] and not js("/Tokens do APP|Almas|Caelrion/i.test($('#doca').innerText)"))
    js("()=>{solte(E.imagens.get('d-masmorra'),0,0);solte(E.imagens.get('d-Lobo'),-950,-550);solte(E.imagens.get('d-Bandido'),-750,-350);const l=[...itens().values()].filter(i=>i.camada==='personagem');cam().z=.7;cam().x=-760;cam().y=-200;suja();window.B=l[0].id;window.L=l[1].id;seleciona([L]);U.painel=true;U.lado=true;menuSel()}"); esp(400)
    # ficha nova: guerreiro 1; vira mago 5 com Inteligência 18
    p.tap('[data-g1=pfnova]'); esp(200); confere('abre a ficha nos Dados', p.locator('#fpf').is_visible() and p.get_attribute('#fpf [data-k=dados]', 'aria-selected') == 'true'); r = p.locator('#fpf').bounding_box(); confere('não ocupa a tela toda', r['width'] <= 390 and r['height'] <= 560, r)
    p.select_option('#fpf [data-pc="cl.0.c"]', 'mago'); poe('cl.0.n', 5); poe('at.int', 18); poe('at.des', 14); poe('at.con', 12); poe('at.for', 8); poe('ca.arm', 4); poe('ca.max', 1); poe('ca.def', 1); esp(100); foto('dados')
    confere('mago 5: BBA, resistências, CA com Destreza máxima', conta('[c.r.bba,c.r.fort,c.r.ref,c.r.von,c.r.ca,c.r.toque,c.r.desp,c.r.bmc,c.r.dmc,c.r.ini]') == [2, 2, 3, 4, 16, 12, 15, 1, 14, 2], conta('[c.r.bba,c.r.fort,c.r.ref,c.r.von,c.r.ca,c.r.toque,c.r.desp,c.r.bmc,c.r.dmc,c.r.ini]'))
    p.locator('#fpf [data-p=media]').scroll_into_view_if_needed(); p.tap('#fpf [data-p=media]'); esp(80); confere('PV pela média', conta('[c.pv.v,c.pv.m]') == [27, 27], conta('[c.pv.v,c.pv.m]'))
    # as contas batem com o livro em outras classes
    T = js("""()=>{const q=(c,n,at,x={})=>{const f={b:[barraPf(9)],a:[],pf:{...novaPf(),cl:[{c,n,...x}]}};Object.assign(f.pf.at,at);const c0=contaPf(f);return {m:c0.mg.map(g=>[g.nc,g.N.filter(y=>y.v).map(y=>y.m)]),r:[c0.r.bba,c0.r.fort,c0.r.ref,c0.r.von],s:c0.rs.map(y=>y.m),g:c0.grad}};
      return [q('clerigo',9,{sab:20,car:14},{dom:true}),q('feiticeiro',6,{car:22}),q('paladino',4,{car:16}),q('barbaro',7,{con:16}),q('monge',8,{sab:16}),q('bardo',10,{car:18,int:12}),q('magus',7,{int:16}),q('mago',20,{int:30})]}""")
    confere('clérigo 9, Sab 20, com domínio', T[0] == {'m': [[9, [7, 6, 5, 4, 3]]], 'r': [6, 6, 3, 11], 's': [5], 'g': 18}, T[0]); confere('feiticeiro 6, Car 22', T[1]['m'] == [[6, [8, 7, 4]]], T[1]); confere('paladino 4: só o espaço do atributo e NC 1', T[2]['m'] == [[1, [1]]] and T[2]['s'] == [2, 5], T[2])
    confere('bárbaro, monge e bardo: usos por dia', T[3]['s'] == [19] and T[4]['s'] == [8, 7] and T[4]['r'] == [6, 6, 6, 9] and T[5]['s'] == [26] and T[5]['g'] == 70, [T[3], T[4], T[5]]); confere('magus 7 e mago 20', T[6]['m'] == [[7, [5, 4, 2]]] and T[7]['m'] == [[20, [7, 7, 6, 6, 6, 6, 5, 5, 5]]], T[6:])
    # magias
    aba('magia'); N = lambda: conta('c.mg[0].N.map(x=>[x.v,x.m,x.u,x.cd])'); confere('espaços por dia do mago 5', N() == [[0, 4, 0, 14], [1, 4, 0, 15], [2, 3, 0, 16], [3, 2, 0, 17]], N())
    p.tap('#fpf .pn:nth-of-type(2) [data-p=mais]'); p.fill('#gnome', 'Mísseis'); p.fill('#gq', '2'); p.tap('#gok'); esp(120); p.tap('#fpf [data-p=lanca]'); esp(150); p.tap('#fpf [data-p=lanca]'); esp(150); foto('magias')
    confere('lançar gasta o espaço e a preparada', N()[1] == [1, 4, 2, 15] and p.inner_text('#fpf [data-p=lanca]') == 'Usada', N()); p.tap('#fpf [data-p=lanca]'); esp(80); confere('preparada que acabou não gasta de novo', N()[1][2] == 2 and 'já foi usada' in p.inner_text('#aviso'))
    p.locator('#fpf .pn:nth-of-type(3) .pips button').first.tap(); esp(80); confere('tocar no losango gasta', N()[2][2] == 1); p.locator('#fpf .pn:nth-of-type(3) .pips button').last.tap(); esp(80); confere('e tocar no apagado recupera', N()[2][2] == 0)
    p.locator('#fpf .pn:nth-of-type(2) [data-p=monta]').tap(); p.fill('#gm', '1'); p.tap('#gok'); esp(80); confere('espaço a mais', N()[1][1] == 5); js('desfaz()'); esp(80); confere('desfazer', N()[1][1] == 4)
    # combate: PV, temporários, não letal, estados
    aba('luta'); poe('tmp', 5); poe('pv', '-8'); confere('dano gasta os temporários primeiro', conta('[c.pv.v,c.p.tmp]') == [24, 0], conta('[c.pv.v,c.p.tmp]')); poe('nl', 3); poe('pv', '+2'); confere('cura tira também o não letal', conta('[c.pv.v,c.p.nl]') == [26, 1], conta('[c.pv.v,c.p.nl]'))
    poe('pv', '-31'); confere('abaixo de zero está morrendo', conta('[c.pv.v,c.est]') == [-5, 'Morrendo'], conta('[c.pv.v,c.est]')); poe('pv', '-12'); confere('abaixo de zero, −12 é o novo valor: morto com Con 12', conta('[c.pv.v,c.est]') == [-12, 'Morto'], conta('[c.pv.v,c.est]')); poe('pv', '20')
    p.tap('#fpf [data-p=ataque]'); p.fill('#gnome', 'Adaga'); p.select_option('#gt', 'a'); p.fill('#gb', '1'); p.fill('#gd', '1d4-1'); p.fill('#gc', '19-20/×2'); p.tap('#gok'); esp(100); confere('ataque com acuidade', conta('c.atq(c.p.ak[0]).vezes') == [5], conta('c.atq(c.p.ak[0]).vezes'))
    p.locator('#fpf [data-p=cds]').scroll_into_view_if_needed(); p.tap('#fpf [data-p=cds]'); p.tap('#fpf .pcds [data-k=enredado]'); p.tap('#fpf .pcds [data-k=abalado]'); esp(200)
    confere('condições entram nas contas', conta('[c.atq(c.p.ak[0]).v,c.r.ref,c.r.von,c.r.ca,c.r.bmc]') == [-1, -1, 2, 15, -3], conta('[c.atq(c.p.ak[0]).v,c.r.ref,c.r.von,c.r.ca,c.r.bmc]')); foto('condicoes'); p.tap('#fpf [data-p=cds]')
    js("document.querySelector('.pfc').scrollTop=0"); esp(100); foto('combate'); js("mudaG(L,f=>{f.a[0].r=1})")
    # dados: só separa
    n = js('ROL.length'); p.locator('#fpf [data-n=Fortitude]').tap(); esp(700); confere('tocar separa o d20 e nada rola', js('[DZ.on,DZ.p[20],DZ.mod]') == [True, 1, 0] and js('ROL.length') == n and p.locator('#fpf').is_hidden(), js('[DZ.on,DZ.p,DZ.mod]')); foto('dado'); js('limpaDados();dadosUi()'); esp(80); confere('depois dos dados, a ficha volta recolhida', p.locator('#fpf header').is_visible() and p.locator('#fpf .pfc').is_hidden()); foto('recolhida'); js('dados();limpaDados();FP.rec=false;fichaPfSe()'); esp(100)
    # perícias
    aba('per'); poe('pk.8.g', 5); poe('pk.0.g', 2); confere('perícias: de classe +3, graduações contadas', conta('[c.per[8].v,c.per[0].v,c.usa,c.grad]') == [10, 0, 7, 30], conta('[c.per[8].v,c.per[0].v,c.usa,c.grad]')); foto('pericias')
    # iniciativa: lembra o bônus, conta as rodadas da condição
    js("fechaPf();seleciona([]);U.lado=false"); esp(450); p.tap('[data-a=ordem]'); p.tap('[data-od=todos]'); esp(100); confere('iniciativa mostra o bônus e não sorteia', js("ordemG().l.map(x=>x.v)") == [None, None] and 'Inic.' in p.inner_text('#popup'), p.inner_text('#popup')); foto('ordem')
    p.locator('[data-od=prox]').tap(); esp(80); p.locator('[data-od=prox]').tap(); esp(80); p.locator('[data-od=prox]').tap(); esp(80); confere('a condição acaba na contagem', conta('c.cds.map(a=>a.cd)') == ['abalado'], conta('c.cds.map(a=>[a.cd,a.r])')); js("fechaPopups()"); esp(450)
    # descanso
    js('abrePf(L,"luta")'); esp(100); p.locator('#fpf [data-p=dorme]').scroll_into_view_if_needed(); p.tap('#fpf [data-p=dorme]'); p.tap('#gok'); esp(100); confere('descanso devolve magias, usos e PV do nível', N()[1][2] == 0 and conta('c.mg[0].l[0].u') == 0 and conta('c.pv.v') == 25, [N(), conta('c.pv.v')]); js('fechaPf()')
    # monstro colado
    js("colaPf(B)"); p.fill('#pftx', BLOCO); p.tap('#pfok'); esp(300); q = conta('[c.livre,c.r.ca,c.r.toque,c.r.desp,c.pv.m,c.r.fort,c.r.ref,c.r.von,c.r.ini,c.r.bba,c.r.bmc,c.r.dmc,c.tam,c.p.at.for,c.p.at.car]', 'B')
    confere('lê o quadro mesmo com letras trocadas', q == [True, 16, 11, 14, 30, 6, 7, 2, 6, 4, 9, 21, 'Grande', 18, 7], q); q = conta('[c.p.ak.map(a=>[a.n,a.t,a.b,a.d,a.c]),c.per[21].v,c.per[22].v,c.p.tx.rd]', 'B')
    confere('ataques, perícias e RD', q == [[['Mordida', 'c', 7, '1d8+4', '19-20'], ['2 garras', 'c', 5, '1d4+2', ''], ['Cuspe', 'd', 5, '2d6', '']], 12, -2, '5/mágico'], q); confere('nome da criatura no token', js('itens().get(B).nome') == 'Lagarto de brasa'); aba('luta'); foto('monstro'); aba('nota'); foto('notas'); js('fechaPf()')
    # modelo da sala, papel de jogador
    js("seleciona([L]);U.lado=true;U.painel=true;menuSel()"); esp(300); p.locator('#ms-g [data-g1=pfesp]').first.tap(); esp(80); confere('gastar espaço pela lista do token', N()[1][2] == 1); foto('lista')
    js("()=>{E.sala.modelo=limpaModelo(fichaG(itens().get(L)));solte(E.imagens.get('d-Lobo'),-350,-150);window.M=[...itens().values()].filter(i=>i.camada==='personagem').pop().id}"); confere('o modelo entra descansado e separado', conta('[c.mg[0].N[1].u,c.pv.v,c.cds.length]', 'M') == [0, 27, 0] and N()[1][2] == 1, conta('[c.mg[0].N[1].u,c.pv.v,c.cds.length]', 'M'))
    js("abrePf(L);E.papel='jogador';mudou()"); esp(200); confere('jogador sem permissão não vê a ficha', p.locator('#fpf').is_hidden()); js("E.papel='mestre';mudou()")
    # guarda e volta
    js("saiSala()"); esp(900); confere('o cartão diz Pathfinder 1e', 'Pathfinder 1e' in p.inner_text('#inicio')); js("entraSala(SL.l.find(s=>s.sistema==='pf'))"); p.wait_for_function('U.ext', timeout=20000); esp(300); confere('a ficha volta com a sala', conta('[c.C[0].c,c.nv,c.mg[0].l.length]') == ['mago', 5, 1])
    confere('sem erros na página', not erros, erros); b.close()
print('\nFALHAS: ' + ', '.join(falhas) if falhas else '\ntudo certo'); sys.exit(bool(falhas))
