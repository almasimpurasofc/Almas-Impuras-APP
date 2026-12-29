"""0.22.0: interface Retrato. Cada mecânica da ficha continua acessível, a iniciativa do mapa vai e volta, e os convites do mapa."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block')
    p.set_default_timeout(5000)
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
        else: r.abort()
    p.route('**/*', serve)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
    p.on('dialog', lambda d: d.accept())
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');if(!localStorage.getItem('ficha:modo'))localStorage.setItem('ficha:modo','jogo')" % json.loads(Path('versao.json').read_text())['numero'])
    p.goto('https://teste.local/')
    p.click('[data-abx=continuar]', timeout=25000)
    p.wait_for_timeout(600)
    confere('Continuar a aventura leva à escolha de personagem', p.evaluate("aba.n===3 && document.querySelector('#abertura').hidden!==false || aba.n===3"))
    p.evaluate("""()=>{const f=novaFicha('Naim');arruma(f);Object.assign(f.f,{for:'16',des:'14',pv:'20',pvm:'30',pvt:'3',pm:'8',pmm:'10',ca:'15',ini:'+4',mana:'Fogo',sg0:'4'});f.cls=[{n:'Paladino',l:'3'}];
      f.l.arm=[{n:'Espada longa',d:'1d8',s:'cinto',e:'1'}];f.l.tal=[{n:'Alerta',c:'Geral',d:'Texto do talento'}];f.known=[SP[0].n];B.fichas[f.id]=f;gravar();rp()}""")
    p.locator('#lp .pers', has_text='Naim').locator('.selo').click()
    p.wait_for_timeout(300)
    confere('tocar no cartão abre o personagem na ficha de jogo', p.evaluate("aba.n===0 && S.f.nome==='Naim' && document.body.dataset.modo==='jogo'") and p.locator('#rthero h1').inner_text() == 'Naim')
    f = lambda k: p.evaluate("k=>S.f[k]", k)
    # vida e mana
    p.click('[data-rt="pv-"]'); confere('− tira primeiro dos temporários', (f('pv'), f('pvt')) == ('20', '2'), (f('pv'), f('pvt')))
    p.click('[data-rt="pv"]'); p.fill('#rtv', '7'); p.click('[data-rtv=menos]'); confere('orbe: dano', f('pv') == '15', f('pv'))
    p.click('[data-rt="pm"]'); p.fill('#rtv', '3'); p.click('[data-rtv=menos]'); confere('orbe: gastar mana', f('pm') == '5', f('pm'))
    confere('o orbe mostra o valor novo', p.locator('.rt-orb.pv .liq b').inner_text().startswith('15'))
    # todos os cartões da ficha completa continuam alcançáveis em jogo ou pelo lápis
    faltam = p.evaluate("""()=>{const v=new Set();for(const s of ['combate','pericias','magias','itens','talentos','historia']){Retrato.secao(s);if(s==='itens'){Retrato.itens('arm');v.add('Armas');Retrato.itens('eq')}document.querySelectorAll('#fh details.card').forEach(d=>{if(getComputedStyle(d).display!=='none')v.add(d.dataset.nome)})}
      Retrato.modo('editar');const t=[...document.querySelectorAll('#fh details.card')].map(d=>[d.dataset.nome,getComputedStyle(d).display]);Retrato.modo('jogo');Retrato.secao('combate');return {escondidos:t.filter(x=>x[1]==='none').map(x=>x[0]),jogo:[...v],total:t.length}}""")
    confere('o lápis mostra todos os cartões', not [x for x in faltam['escondidos'] if x != 'Foco Elemental'] and faltam['total'] >= 18, faltam)
    # barras e contadores novos
    antes = p.evaluate("(S.ss.cont||[]).length")
    p.locator('#outx button', has_text='Barra').last.scroll_into_view_if_needed(); p.locator('#outx button', has_text='Barra').last.click(); p.locator('#outx button', has_text='ontador').last.click()
    confere('criar barra e contador na ficha de jogo', p.evaluate("S.ss.cont.length") == antes + 2, p.evaluate("S.ss.cont"))
    confere('usos das habilidades aparecem', p.locator('#usox').is_visible() and p.evaluate("S.ss.cont.some(c=>c.hab)"))
    # efeitos, token, condição, descanso, sessão, nível
    p.click('[data-rt=efeito]'); p.wait_for_timeout(300); confere('Efeitos leva ao cartão de criar efeitos', p.locator('#efcx').is_visible())
    p.click('[data-rt=token]'); p.wait_for_timeout(500); confere('Token abre o criador', p.locator('#modal.tk-modal').count() == 1); p.evaluate("fecharModal()")
    p.click('[data-rt=cond]'); p.wait_for_timeout(200); confere('Condição abre a lista', p.locator('#modal').count() == 1); p.evaluate("fecharModal()")
    p.click('[data-rt=sessao]'); p.wait_for_timeout(300); confere('Modo sessão abre', p.locator('#sessao').is_visible() and '15' in p.locator('.ss-pv').first.inner_text())
    p.locator('.ss-pv button').first.click(); p.wait_for_timeout(100); p.evaluate("Sessao.fechar()"); 
    usos = "Math.min(...S.ss.cont.filter(c=>c.hab&&c.hab!=='resil').map(c=>+c.v))"
    gasta = "S.ss.cont.forEach(c=>{if(c.hab)c.v=0})"; antes = (f('pv'), f('pm'))
    p.evaluate(gasta); p.click('[data-rt=descanso]'); confere('Descanso devolve só as habilidades', (f('pv'), f('pm')) == antes and antes != ('30', '10') and p.evaluate(usos) > 0, (antes, f('pv'), f('pm'), p.evaluate(usos)))
    p.evaluate(gasta); p.evaluate("Sessao.abrir()"); p.locator('[data-ss=descanso]').click(); confere('Descanso do Modo sessão: igual', (f('pv'), f('pm')) == antes and p.evaluate(usos) > 0, (f('pv'), f('pm'), p.evaluate(usos))); p.evaluate("Sessao.fechar()")
    p.click('[data-rt=nivel]'); p.wait_for_timeout(300); confere('Subir nível abre o assistente', p.locator('#modal').count() == 1); p.evaluate("fecharModal()")
    p.evaluate("Retrato.secao('talentos')"); p.click('[data-rttal="0"]'); confere('talento abre o texto', 'Texto do talento' in p.locator('#modal').inner_text()); p.evaluate("fecharModal()")
    p.evaluate("Retrato.secao('magias')"); p.locator('[data-rtm]').first.click(); p.wait_for_timeout(200); confere('magia conhecida abre para lançar', p.locator('#modal').count() == 1); p.evaluate("fecharModal();Retrato.secao('combate')")
    # iniciativa local: nada sorteado
    p.click('[data-rt=combate]'); p.click('#combx [data-ia=eu]')
    confere('entrar na iniciativa não sorteia', p.evaluate("S.ss.ini.lista[0].v") == '')
    p.fill('#combx [data-iv]', '17'); p.press('#combx [data-iv]', 'Tab'); confere('valor digitado', p.evaluate("S.ss.ini.lista[0].v") == 17)
    # iniciativa do mapa
    p.evaluate("""()=>{window.saiu=[];Conta.combate.manda=c=>{saiu.push(c);return Promise.resolve()};
      window.mapa=o=>Combate.recebeMapa(JSON.stringify({papel:'GM',rid:'S1',rod:2,vez:0,on:true,at:Date.now(),lista:[{id:'a',n:'Naim',v:18,fid:S.id,meu:1,pub:1,fr:.5,pv:15,pvm:30},{id:'o',n:'Espreita',v:15,oc:1},{id:'b',n:'Lobo',v:null,pub:1,fr:1}],...o}));mapa({})}""")
    p.wait_for_timeout(150)
    confere('o app mostra a iniciativa do mapa', p.locator('#combx .cb-lista li').count() == 3 and p.locator('#combx .cb-de.mapa').count() == 1)
    p.fill('#combx [data-ii=b] [data-iv]', '12'); p.press('#combx [data-ii=b] [data-iv]', 'Tab'); p.click('#combx [data-ia=prox]')
    s = p.evaluate("saiu.map(c=>[c.op,c.id,c.v,c.rid])"); confere('valor e próximo turno vão ao mapa', s == [['valor', 'b', 12, 'S1'], ['prox', None, None, 'S1']], s)
    pub = p.evaluate("Combate.publica()"); confere('a mesa não recebe os escondidos', [x['n'] for x in pub['lista']] == ['Naim', 'Lobo'] and pub['rod'] == 2, pub)
    p.evaluate("mapa({papel:'PLAYER',vez:1,lista:[{id:'a',n:'Naim',v:18,meu:1,fid:S.id},{id:'b',n:'Lobo',v:3,fr:1}]})"); p.wait_for_timeout(150)
    confere('jogador fora da vez não passa o turno nem mexe no dos outros', p.locator('#combx [data-ia=prox]').count() == 0 and p.locator('#combx [data-ii=b] input').count() == 0 and p.locator('#combx [data-ii=a] input').count() == 1)
    p.evaluate("mapa({saiu:1,lista:[]})"); p.wait_for_timeout(150); confere('sem o mapa, volta a lista do aparelho', p.evaluate("document.querySelector('#combx [data-iv]').value") == '17')
    p.evaluate("Combate.fechar()")
    # iniciativa pela mesa do mestre (jogador sem extensão)
    r = p.evaluate("""()=>{B.social={...(B.social||{}),cod:'FAAAAAA',nome:'Eu',amigos:{}};window.cartas=[];Amigos.envia=(c,x)=>{cartas.push([c,x]);return Promise.resolve()};
      B.mesasJ={M1:{id:'M1',mestre:'FMESTRE',mnome:'Ana',nome:'Crimson',estado:'jogador',log:[],e:{jog:[{cod:'FAAAAAA',nome:'Eu'}]}}};
      Mesa.recebe({mid:'M1',op:'estado',e:JSON.stringify({nome:'Crimson',mestre:{nome:'Ana'},jog:[{cod:'FAAAAAA',nome:'Eu'}],mapa:'https://www.owlbear.rodeo/room/abc/Cripta',ini:{rod:1,vez:0,lista:[{n:'Naim',v:'',ref:'j:FAAAAAA:'+S.id},{n:'Lobo',v:9}]}})},'FMESTRE','Ana',true);
      Combate.abrir();const i=document.querySelector('#combx [data-iv]');i.value='14';i.dispatchEvent(new Event('change',{bubbles:true}));Combate.fechar();return cartas.map(([c,x])=>[c,x.op,x.v,x.fid===S.id])}""")
    confere('jogador digita o total na mesa do mestre', r == [['FMESTRE', 'ini', 14, True]], r)
    # mapa: o nosso (teste/mapa_no_app.py cuida dele por dentro)
    m = p.evaluate("""()=>{Mapa.abrir();const a=[Mapa.aberto(),document.querySelector('#vtt iframe').getAttribute('src'),getComputedStyle(document.querySelector('header')).visibility];Mapa.fecha();return [...a,Mapa.aberto()]}""")
    confere('Mapa abre o nosso, por cima da ficha, e fecha', m == [True, 'vtt/index.html', 'hidden', False], m)
    c = p.evaluate("""()=>{B.mesas={M2:{id:'M2',nome:'Minha',jog:{FBBBBBB:{nome:'Beto',estado:'jogador'}},iniOn:true}};aba(7);const x=document.createElement('div');x.innerHTML=Mapa.cartaoMesa(B.mesas.M2,true);return [x.querySelector('[data-mapamesa]').dataset.mapamesa,/owlbear/i.test(x.innerText)]}""")
    confere('a mesa do mestre abre a sala dela', c == ['M2', False], c)
    # total digitado pelo jogador chega ao mestre
    d = p.evaluate("""()=>{Mesa.recebe({mid:'M2',op:'ini',fid:'x1',pn:'Bea',v:13,b:2},'FBBBBBB','Beto',true);return B.mestre.ini.lista.map(x=>[x.n,x.v,x.ref])}""")
    confere('o total do jogador entra no combate do mestre', d == [['Bea', 13, 'j:FBBBBBB:x1']], d)
    # personagem novo abre em editar
    p.evaluate("aba(3)"); p.click('#nova'); p.wait_for_timeout(600); confere('personagem novo abre na ficha completa', p.evaluate("aba.n===0&&document.body.dataset.modo==='editar'"))
    # NPC e ficha de outra pessoa: a foto começa no topo e nada cobre o nome
    LIVRE = """()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),v=r('#verb'),f=r('.rt-foto'),n=r('.rt-nome'),b=[...document.querySelectorAll('#verb .btn')].map(x=>x.offsetWidth?x.textContent:'').filter(Boolean),dentro=e=>{const q=e.getBoundingClientRect();return q.width&&q.height&&q.top<f.bottom-2&&q.bottom>f.top&&!e.closest('#rthero,header')},sobre=[...document.querySelectorAll('#t0 *')].filter(dentro).filter(e=>!e.contains(document.querySelector('#rthero')));return {foto:f.top,nome:n.top,faixa:v.top-r('.rt-num').bottom,abas:r('#rtab').top-v.bottom,sobre:sobre.map(e=>e.className||e.tagName),bot:b}}"""
    p.evaluate("()=>{fecharModal();document.documentElement.style.setProperty('--st','44px');const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d');x.fillStyle='#4a7';x.fillRect(0,0,384,384);x.fillStyle='#fc8';x.beginPath();x.arc(192,150,90,0,7);x.fill();const f=novaFicha('Hoshi Kagemoto');arruma(f);f.npc=true;f.foto=c.toDataURL();f.f.raca='Meio Elfo';f.cls=[{n:'Samurai',l:'4'}];B.fichas[f.id]=f;S=f;preencher();Retrato.modo('jogo');aba(0);scrollTo(0,0)}"); p.wait_for_timeout(500)
    r = p.evaluate("()=>({faixa:!!document.querySelector('#t0 .verb:not([hidden])'),txt:/Voltar ao Mestre/.test(document.body.innerText),foto:document.querySelector('.rt-foto').getBoundingClientRect().top})"); confere('NPC: sem faixa sobre a foto', not r['faixa'] and not r['txt'] and abs(r['foto']) < 1, r)
    if __import__('sys').argv[1:]: p.screenshot(path=__import__('sys').argv[1] + '/npc.png')
    p.evaluate("scrollTo(0,400)"); p.wait_for_timeout(400)
    if __import__('sys').argv[1:]: p.screenshot(path=__import__('sys').argv[1] + '/npc2.png')
    p.evaluate("()=>{const f=JSON.parse(JSON.stringify(S));f.npc=false;verFicha(f,'Fulano de Tal',{cod:'FAAAAAA',mid:'m',fid:'x'})}"); p.wait_for_timeout(500)
    r = p.evaluate(LIVRE); confere('ficha de outro jogador: nada sobre a foto, aviso embaixo dos orbes', abs(r['foto']) < 1 and r['nome'] < 70 and r['faixa'] >= 0 and r['abas'] >= 0 and not r['sobre'] and r['bot'] == ['PDF', 'Voltar'], r)
    p.evaluate("Retrato.modo('editar')"); p.wait_for_timeout(200); confere('na ficha completa a linha continua, com Token', p.locator('#verb #vertk').is_visible() and p.locator('#verb [data-t="5"]').is_visible()); p.evaluate("Retrato.modo('jogo')"); p.wait_for_timeout(200)
    if __import__('sys').argv[1:]: p.screenshot(path=__import__('sys').argv[1] + '/ver.png')
    p.close(); b.close()
print('OK · interface Retrato, iniciativa do mapa e convites' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
