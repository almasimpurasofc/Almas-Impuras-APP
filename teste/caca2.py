"""Erros achados na busca da 0.49.0 (ficha): magia sem elemento, iniciativa, dano, toque com campo aberto, desfazer por partes, moedas, mestre e jogador na mesma ficha, cena da mesa, pacote ruim e prévia do dado."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
V = json.loads(Path('versao.json').read_text())['numero']; falhas = []
def confere(n, ok, x=''): print(('✓ ' if ok else '✗ ') + n + ('' if ok else ' — ' + str(x)[:300]), flush=True); ok or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block')
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    c.route('**/*', serve); c.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:modo','editar');localStorage.setItem('ficha:cfg',JSON.stringify({tema:'Retrato',livro1:1,retrato1:1,heroi:'amalia'}))" % V)
    p = c.new_page(); p.set_default_timeout(9000); p.on('pageerror', lambda e: (falhas.append(str(e)), print('ERRO', str(e)[:300]))); js, esp = p.evaluate, p.wait_for_timeout
    p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=20000); esp(300); js('aba(0)')

    r = js("()=>{B.custom=[{n:'Só nome',own:1},{n:'Lista',d:[{b:'p',t:'Um texto'}]}].filter(magBoa);fe.add('Fogo');try{lst();fe.clear();lst();return [B.custom[0].e,B.custom[1].d,magBoa({}),magBoa(null)]}catch(e){return ''+e}finally{fe.clear();B.custom=[]}}"); confere('magia sem elemento ou com texto em lista não para o Grimório', r == ['', 'Um texto', None, None], r)
    js("()=>{S.cls=[{n:'Elementar',l:'3'}];S.f.des='18';S.f.ini='';S.known=[SP[0].n];S.ss={mag:[{n:SP[0].n,r:2}],cond:[],cont:[{n:'A',v:1,max:9},{n:'B',v:1,max:9}]};save();preencher();Sessao.abrir()}"); esp(300)
    r = js("document.querySelector('[data-ss=ini] b').textContent"); confere('iniciativa vazia usa a Destreza', r == '+4', r); p.click('[data-ss=vermag]'); r = js("document.querySelector('#modal').innerText"); confere('a magia ativa do livro abre com o texto dela', len(r) > 60 and '[object' not in r and '\x01' not in r, r); js('fecharModal();Sessao.fechar()')

    r = js("""()=>{const R=[],velho=Dados3D.rolarCom;Dados3D.rolarCom=(...a)=>R.push(a);const o={};for(const [d,cr] of [['1d8 ×2',''],['1d8+3 19–20',''],['1d10-1',''],['2d6 +4','×3']]){S.l.arm=[{n:'X',d,c:cr}];R.length=0;const b=document.createElement('button');b.dataset.ra=0;document.body.append(b);b.click();b.remove();const q=R[0]&&R[0][0].depois;o[d]=q&&[q.pool,q.mod]}Dados3D.rolarCom=velho;S.l.arm=[];return o}""")
    confere('o dano da arma não soma a margem nem o multiplicador do crítico', r == {'1d8 ×2': [{'d8': 1}, 0], '1d8+3 19–20': [{'d8': 1}, 3], '1d10-1': [{'d10': 1}, -1], '2d6 +4': [{'d6': 2}, 4]}, r)

    js("for(let d=document.querySelector('#outx');d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true"); esp(400); K = lambda n: p.locator('#outx input[data-uso=v]').nth(n)
    K(0).scroll_into_view_if_needed(); K(0).click(); p.keyboard.press('Control+A'); p.keyboard.type('5'); K(1).click(); esp(400); r = js("[document.activeElement.tagName,document.activeElement.dataset.ui,S.ss.cont[0].v]"); confere('tocar no segundo campo com o primeiro aberto põe o cursor nele', r[0] == 'INPUT' and r[1] == '1' and r[2] == 5, r)
    K(0).click(); p.keyboard.press('Control+A'); p.keyboard.type('3'); p.locator('#outx [data-uso=mais]').nth(1).click(); esp(600); r = js("S.ss.cont.map(c=>c.v)"); confere('e o + vale no primeiro toque', r[:2] == [3, 2], r)

    r = js("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),x=novaFicha('Outro');arruma(x);B.fichas[x.id]=x;abrir(x.id);await w(100);S.f.pv='10';S.f.pvm='20';save();await w(900);S.f.nome='Mudei';save();await w(900);
      const R=structuredClone({fichas:{[x.id]:B.fichas[x.id]}});R.fichas[x.id].f.pv='4';R.fichas[x.id].atualizado=Date.now()+5;juntaBanco(R,{});await w(900);S.f.alin='Neutro';save();await w(900);Desfazer.desfazer();return [S.f.pv,S.f.alin||'',S.f.nome]}"""); confere('desfazer tira só a minha mudança, não a que veio de outro aparelho', r == ['4', '', 'Mudei'], r)
    r = js("()=>[dinheiro('1.200'),dinheiro('1.200,50'),dinheiro('1.5'),dinheiro('1,5'),dinheiro(''),dinheiro('12.345.678'),(()=>{const x={f:{mo_po:'1.200'}};maisMoeda(x,'mo_po',50);return x.f.mo_po})()]"); confere('mil e duzentos moedas não viram uma e pouco', r == [1200, 1200.5, 1.5, 1.5, 0, 12345678, '1250'], r)

    r = js("()=>{const a={f:{pv:'10',nome:'A'},l:{eq:[{n:'Corda'}],arm:[]},ss:{cond:[]},cls:[]},m=structuredClone(a),j=structuredClone(a);m.f.nome='B';m.ss.cond=[{id:'cego'}];j.f.pv='3';j.l.eq.push({n:'Poção'});const mu=difPartes(a,m);poePartes(j,m,mu);poePartes(j,{__proto__:1},['__proto__.x','constructor','f.__proto__']);return [mu.sort(),j.f,j.l.eq.length,j.ss.cond.length,({}).x]}")
    confere('o mestre muda o nome e o jogador não perde a vida nem o item', r == [['f.nome', 'ss.cond'], {'pv': '3', 'nome': 'B'}, 2, 1, None], r)
    r = js("()=>{B.custom=[{n:'Zed',e:'Fogo',c:'Comum',own:1}].filter(magBoa);S.dv={d:[],m:['Zed']};S.known=['Zed'];const b=document.createElement('button');b.dataset.x='Zed';b.dataset.cf='1';document.body.append(b);b.click();b.remove();return [S.dv.m,S.known,B.custom.length]}"); confere('apagar a magia criada tira ela da Magia Divina', r == [[], [], 0], r)
    r = js("()=>{const n=Object.keys(B.fichas).length;const o=[];for(const x of [{t:'ficha-almas-impuras',v:1},{t:'ficha-almas-impuras',v:1,ficha:7,magias:[null,3]},{t:'ficha-almas-impuras',v:1,ficha:{f:3}}])try{importar(x);o.push('entrou')}catch(e){o.push('recusou')}return [o,Object.keys(B.fichas).length-n]}"); confere('pacote de ficha estragado é recusado inteiro', r == [['recusou'] * 3, 0], r)
    r = js("""async()=>{const M=[],velho=Amigos.envia;Amigos.envia=(c,o)=>{M.push(o);return Promise.resolve()};B.mesas={m1:{id:'m1',nome:'Mesa',at:1,jog:{F1:{nome:'Ana',estado:'jogador'}},cena:{t:'Taverna',txt:'Quente',at:5}}};Mesa.difunde('m1');await new Promise(r=>setTimeout(r,2500));B.mesas.m1.cena.t='A traição';Mesa.difunde('m1');await new Promise(r=>setTimeout(r,2500));Amigos.envia=velho;delete B.mesas.m1;const E=M.filter(o=>o.op==='estado').map(o=>o.e);return [E.length>0,E.some(e=>/Taverna/.test(e)),E.some(e=>/trai/.test(e))]}"""); confere('o rascunho da cena não chega aos jogadores antes de Revelar', r == [True, True, False], r)
    r = js("()=>{for(const id in B.fichas)B.fichas[id].npc=true;const x=proxima();return [!x.npc,!!B.fichas[x.id]]}"); confere('sem personagens, abre um novo e não um NPC', r == [True, True], r)
    b.close()
print('FALHAS: ' + ' | '.join(falhas) if falhas else 'OK · erros da 0.49.0 (ficha)'); raise SystemExit(bool(falhas))
