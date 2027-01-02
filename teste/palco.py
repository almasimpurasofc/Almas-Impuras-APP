"""0.53.0: o Palco e o Altar. NPC passo a passo (com nível), subir de nível pela mesma tela e o retrato escolhido na tela final."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
falhas = []
def igual(nome, a, b):
    ok = a == b; print(('✓ ' if ok else '✗ ') + nome + ('' if ok else f' — {a!r} ≠ {b!r}'), flush=True)
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium'); p = b.new_page(viewport={'width': 1200, 'height': 800}, service_workers='block'); p.set_default_timeout(6000); J = p.evaluate
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:500]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s')" % json.loads(Path('versao.json').read_text())['numero']); p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400)
    c = lambda a, v=None, onde='': p.click(f'{onde} [data-cria={a}]' + (f'[data-crv="{v}"]' if v is not None else ''))
    passo = lambda k: c('passo', k); texto = lambda s: p.locator(s).first.inner_text()
    # imagem escolhida: aparece no Altar e vai para a ficha
    p.click('#novapp'); passo('cls'); c('cls', 'Caçador'); passo('fim'); igual('sem imagem, a arte da classe no retrato', J("document.querySelector('.pa-arco img').src.includes('zinnie')"), True)
    p.click('.pa-fb [data-cria=passo]'); p.set_input_files('.pa-fb input', 'heroi/eli-t.webp'); p.wait_for_selector('#modal:not(.criar)'); p.locator('#modal .btn.main, #modal .btn:not(.o)').first.click(); p.wait_for_selector('.pa-arco.tem')
    passo('fim'); igual('a imagem escolhida aparece na tela final', J("document.querySelector('.pa-arco img').src.startsWith('data:image/')&&!document.querySelector('.pa-arco canvas')"), True)
    c('resto'); c('vai'); p.wait_for_timeout(500); igual('e vai para a ficha', J("[!!S.foto,S.cls[0].n,S.l.tal.length,S.focosCaca.length]"), [True, 'Caçador', 1, 2])
    # NPC de 7º nível, completado sozinho
    n0 = J('Object.keys(B.fichas).length'); atual = J('S.id'); J('aba(7)'); J("document.querySelector('#meNovo').click()"); p.click('[data-npcj=passo]'); passo('cls'); c('cls', 'Guerreiro'); c('nv', '7'); c('resto'); igual('para no Altar para conferir', p.get_attribute('#modal', 'data-k'), 'fim')
    v = J("""(()=>{const D=JSON.parse(localStorage['ficha:criando-npc']).D;return {t:D.tals.length,e:D.esc.length,u:Object.values(D.up).reduce((a,b)=>a+b,0),n:D.known.length}})()"""); igual('7º nível: 4 talentos, 3 escolhas marciais, 3 aumentos', (v['t'], v['e'], v['u']), (4, 3, 3))
    c('vai'); p.wait_for_timeout(500); x = J("Object.values(B.fichas).find(x=>x.npc)"); igual('o NPC fica no Mestre e a ficha aberta não muda', (J('Object.keys(B.fichas).length'), J('S.id'), J('aba.n'), x['cls'][0]['l'], len(x['cls'][0]['gi'])), (n0 + 1, atual, 7, '7', 7))
    k = J("x=>{const q=NpcGen.vidaMana(CLS.find(c=>c.n=='Guerreiro')),m=Math.floor((x.f.con-10)/2);return Math.max(1,q.pv1+m)+6*Math.max(1,q.pvs+m)+(x.l.tal.some(t=>t.n=='Vigoroso')?7:0)}", x); igual('PV do 7º nível pela média', x['f']['pvm'], str(k))
    igual('o sorteio só dá talento com o pré-requisito', J("x=>x.l.tal.every(t=>!/º nível de /.test(t.pre)||/Guerreiro/.test(t.pre))", x), True); igual('o rascunho do NPC saiu e o do jogador é outro', J("[localStorage['ficha:criando-npc'],localStorage['ficha:criando']].map(x=>x==null)"), [True, True])
    # subir de nível: 3 → 4 (aumento, magia Incomum, Exclusiva), depois 5 (talento)
    J("(()=>{const x=NpcGen.gera({raca:'Humano',cls:'Paladino',nv:3,nome:'Jafi'});x.npc=false;x.foto=Object.values(B.fichas).find(x=>x.foto).foto;B.fichas[x.id]=x;abrir(x.id);aba(0);S.f.con='13';S.f.sb0='';S.l.tal=[];save()})()")
    a = J("({pv:+S.f.pvm,pm:+S.f.pmm,car:+S.f.car,k:S.known.length})"); J("document.getElementById('nvbtn').click()")
    igual('passos do 4º nível', [x for x in J("[...document.querySelectorAll('.cr-n button')].map(b=>b.dataset.crv)") if x != 'per'], ['ncl', 'up', 'esc', 'vid', 'mag', 'hex', 'fim'])   # esc: a divindade que o Paladino do gerador não tem
    c('ncl', '+Monge'); igual('requisito de multiclasse avisa, sem travar', 'Requisito' in texto('.pa-txt') or J("S.f.des>=13&&S.f.sab>=13"), True); c('ncl', '0'); passo('up'); c('sobe', 'con'); passo('vid'); igual('a CON recebida já conta na Vida do nível', texto('.pa-vid.pv em'), str(a['pv'] + 5 + 2)); igual('um só aumento', J("(document.querySelector('[data-cria=passo][data-crv=up]').click(),document.querySelectorAll('[data-cria=sobe]:enabled').length)"), 0)
    passo('mag'); p.locator('.cr-li .cr-o').first.click(); passo('hex'); p.fill('[data-crh]', 'A luz cresce'); igual('nada mudou na ficha antes do último toque', J('[+S.f.pvm,S.f.con,S.cls[0].l]'), [a['pv'], '13', '3']); passo('fim'); igual('o retrato da ficha no Altar', J("document.querySelector('.pa-arco img').src===S.foto"), True)
    c('vai'); p.wait_for_timeout(400); igual('4º nível na ficha', J("[S.cls[0].l,+S.f.pvm,+S.f.pmm,S.f.con,S.known.length,S.f.hex4,S.cls[0].gi.length]"), ['4', a['pv'] + 7, a['pm'] + 5, '14', a['k'] + 1, 'A luz cresce', 4])
    J("document.getElementById('nvbtn').click()"); igual('5º nível pede talento', J("!!document.querySelector('[data-crv=tal]')"), True); passo('tal'); p.fill('.cr-b', 'Vigoroso'); c('tal', 'Vigoroso'); passo('vid'); c('vrola', 'pv'); p.wait_for_function("document.querySelector('[data-cria=vmedia][data-crv=pv]')&&!document.querySelector('[data-cria=vmedia][data-crv=pv]').classList.contains('on')", timeout=25000); igual('rolar a Vida usa o dado e a CON', 3 <= int(p.input_value('[data-crvid=pv]')) <= 10, True); J("fecharModal&&document.querySelector('#dados')&&(document.querySelector('#dados').hidden=true)"); igual('Vigoroso soma o nível na Vida', 'mais 5 de Vigoroso' in texto('.pa-vid.pv'), True)
    passo('ncl'); c('livro'); igual('o voltar fecha primeiro a folha do livro', J("[Criar.volta(),document.querySelector('.pa-folha').hidden,Criar.volta()]"), [True, True, False]); c('sai'); igual('fechar não sobe o nível', J('S.cls[0].l'), '4'); b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · palco e altar'); sys.exit(1 if falhas else 0)
