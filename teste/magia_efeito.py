"""0.45.0: token sempre à vista em Criar efeito, magia criada com efeito, editar magia e juntar o que mudou em dois aparelhos. LARG=390|1280, TEMA."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import unquote
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS'); LARG = int(os.environ.get('LARG', 390)); TEMA = os.environ.get('TEMA', 'Retrato')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + ('' if ok else ' — ' + str(extra)[:400]), flush=True); ok or falhas.append(nome)
def ficha(i, n): return {'id': i, 'criada': 1, 'atualizado': 5, 'f': {'nome': n, 'mana': 'Ar', 'pv': '10', 'pvm': '10'}, 'pr': {}, 'known': [], 'l': {}, 'cls': [{'n': 'Elementar', 'l': '3'}]}
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': LARG, 'height': 844 if LARG < 700 else 800}, has_touch=LARG < 700, device_scale_factor=1.5 if FOTOS else 1, service_workers='block'); p.set_default_timeout(6000); js = p.evaluate; esp = p.wait_for_timeout
    def serve(r):
        f = Path(unquote(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/')) or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: (falhas.append('erro'), print('ERRO', str(e)[:300])))
    p.add_init_script(f"localStorage.setItem('ficha:notas','{json.loads(Path('versao.json').read_text())['numero']}');localStorage['ficha:cfg']||=JSON.stringify({{tema:'{TEMA}',livro1:1,retrato1:1,desempenho:'on'}});localStorage['ai-fichas']||={json.dumps(json.dumps({'v': 3, 'atual': 'a', 'apagadas': {}, 'custom': [], 'fichas': {'a': ficha('a', 'Teste'), 'b': ficha('b', 'Outro')}}))}"); p.add_init_script(path='teste/entra.js')
    p.goto('https://teste.local/'); p.wait_for_function("window.HabIco&&document.querySelector('#fh .card')"); js("document.querySelector('#abertura')?.remove()"); esp(300)
    foto = lambda n: FOTOS and (esp(500), p.screenshot(path=f'{FOTOS}/{LARG}-{TEMA}-{n}.png'))
    avista = lambda: js("(()=>{const r=document.querySelector('#efcp .tkc').getBoundingClientRect(),c=document.querySelector('.mbox').getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=c.top-1&&r.bottom<=c.bottom&&r.top>=0&&r.bottom<=innerHeight&&r.width>40&&!!q&&!!q.closest('#efcp')})()")
    # ---------- criar efeito ----------
    js("document.querySelector('[data-efc=novo]').click()"); esp(400); confere('abre com o token à vista', avista()); foto('efeito-alto')
    confere('visual, elemento em desenhos', p.locator('[data-z=efk] button').count() == 26 and p.locator('[data-z=efe] button').count() == 9, p.locator('[data-z=efk] button').count())
    z = p.locator('[data-efz=efk][data-efv=chamas]'); z.scroll_into_view_if_needed(); esp(150); z.click(); esp(120); confere('escolher o visual toca na hora, com o token à vista', avista() and js("$('#efk').value==='chamas'&&!!document.querySelector('.efc-palco')._inst&&document.querySelector('[data-efz=efk].on').dataset.efv==='chamas'")); foto('efeito-visual')
    r = js("(async()=>{const c=document.querySelector('.mbox'),o=[];for(let y=0;y<=c.scrollHeight;y+=90){c.scrollTop=y;await new Promise(r=>requestAnimationFrame(r));const r=document.querySelector('#efcp .tkc').getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!q||!q.closest('#efcp'))o.push(y)}return o})()"); confere('rolando a janela toda, o token continua à vista', r == [], r)
    confere('nada passa da largura', js("(()=>{const c=document.querySelector('.mbox');return c.scrollWidth<=c.clientWidth+1})()"))
    confere('aura, animação e o que faz à vista já no Instantâneo', js("$('#efu').value==='inst'&&['efau','efa'].every(z=>document.querySelector(`[data-z=${z}]`).offsetWidth>0)&&$('#efms').offsetParent!==null&&document.querySelectorAll('[data-z=efau] button').length===14"))
    p.locator('[data-efz=efe][data-efv=Fogo]').click(); p.locator('[data-efz=efau][data-efv=fogo]').click(); esp(150); confere('escolher a aura já põe duração', js("[$('#efu').value,$('#efr').value,$('#efr').disabled,$('#efauo').hidden]") == ['min', '1', False, False]); foto('efeito-aura')
    p.select_option('#efu', 'inst'); esp(100); confere('voltar a Instantâneo tira a aura', js("$('#efau').value===''&&!document.querySelector('.efc-palco')._planos.length")); p.locator('[data-efz=efau][data-efv=fogo]').click(); p.locator('[data-efz=efa][data-efv="efx:chamas"]').click(); esp(200)
    confere('animação e aura na prévia', js("document.querySelector('.efc-palco')._planos.some(x=>x[1]==='aura')&&document.querySelector('.efc-palco')._planos.some(x=>x[1]==='cr-chamas')&&!document.querySelector('.efc-palco').dataset.css")); foto('efeito-dura')
    # o que faz: vários ao mesmo tempo, número vale sozinho, dado só anota
    V = lambda i, v: p.locator('.efc-mod [data-em=v]').nth(i).fill(v)
    for i, (t, v) in enumerate([('fere', '2d6+3'), ('pvt', '1d8'), ('ca', '+2'), ('txt', 'Fica Caído')]): p.locator(f'[data-emais={t}]').click(); V(i, v)
    p.locator('[data-emais=ca]').click(); p.locator('.efc-mod [data-em=k]').nth(4).select_option('ataque'); V(4, '1d4'); esp(100)
    confere('linhas cabem na largura', js("(()=>{const c=document.querySelector('.mbox');return c.scrollWidth<=c.clientWidth+1&&[...document.querySelectorAll('.efc-mod')].every(l=>l.scrollWidth<=l.clientWidth+1)})()")); p.locator('#efms').scroll_into_view_if_needed(); foto('efeito-faz')
    confere('cada botão põe a linha certa', js("[...document.querySelectorAll('.efc-mod select')].map(s=>s.selectedOptions[0].textContent)") == ['Dano', 'PV temporários', 'CA', 'Outro', 'Ataques'])
    r = js("(()=>{const b=document.querySelector('.mbox').getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width*(innerWidth<700?.5:.25),b.top+4);return innerWidth>=700||!!e.closest('#efcp')})()"); confere('nada aparece acima da prévia', r)
    p.fill('#efn', 'Labareda'); V(2, 'abc'); p.click('#efok'); esp(100); confere('valor errado avisa e não salva', p.locator('#efok').is_visible() and js("document.activeElement.value==='abc'")); V(2, '+2')
    p.click('#efok'); esp(200); e = js("S.efc[0]")
    confere('número vira modificador; dados e texto ficam anotados', e['mods'] == [{'k': 'ca', 'v': 2}] and e['faz'] == [{'t': 'fere', 'q': '2d6+3'}, {'t': 'pvt', 'q': '1d8'}, {'t': 'txt', 'q': 'Fica Caído'}, {'t': 'ataque', 'q': '1d4'}] and e['rol'] == '2d6+3' and e['rt'] == 'dano', e)
    r = js("Efeitos.resumo(S.efc[0])"); confere('resumo mostra tudo', all(x in r for x in ['2d6+3 de dano', '1d8 PV temporários', 'Fica Caído', '+1d4 Ataques', '+2 CA', 'aura de Fogo']), r)
    js("document.querySelector('[data-efc=ed]').click()"); esp(300); confere('editar traz as linhas de volta', p.locator('.efc-mod').count() == 5); p.select_option('#efu', 'inst'); p.click('#efok'); esp(200); r = js("S.efc[0]"); confere('Instantâneo: o modificador fica como anotação, nada se perde', r['mods'] == [] and len(r['faz']) == 5 and r['aura'] is None, r); js("S.efc[0]=" + json.dumps(e))
    r = js("[Efeitos.resumo({...Efeitos.MODELOS[0][1][0]}),Efeitos.MODELOS.flatMap(g=>g[1]).every(p=>Efeitos.resumo(p)&&!/undefined|null/.test(Efeitos.resumo(p)))]"); confere('efeito antigo (dados e tipo) continua lido', '2d6 de dano' in r[0] and r[1], r)
    e = js("S.efc[0]"); confere('efeito salvo', e['k'] == 'chamas' and e['el'] == 'Fogo' and e['aura']['e'] == 'fogo' and e['anim'] == 'efx:chamas', e)
    # ---------- criar magia com efeito ----------
    js("aba(1)"); esp(200); js("$('#cm').open=true"); esp(200); confere('Criar magia mostra o bloco do efeito', p.locator('#n_fxed').is_visible())
    p.fill('#n_n', 'Dança das Brasas'); p.select_option('#n_e', 'Fogo'); p.select_option('#n_c', 'Sagrada'); p.fill('#n_p', '6 PM'); p.fill('#n_r', '9 metros'); p.fill('#n_u', '2 rodadas'); p.locator('#n_d').fill('Brasas giram em volta do alvo.')
    p.locator('#n_fxed').scroll_into_view_if_needed(); foto('magia-form'); p.click('#n_fxed'); esp(400)
    r = js("({al:$('#efal').value,q:$('#efq').value,u:$('#efu').value,r:$('#efr').value,n:$('#efn').offsetParent===null,pm:$('#efpm').offsetParent===null,t:document.querySelector('.mbox .titulo').textContent})"); confere('começa pelo alcance e duração escritos, sem repetir nome e PM', r == {'al': '9', 'q': 'criatura', 'u': 'r', 'r': '2', 'n': True, 'pm': True, 't': 'Efeito de Dança das Brasas'}, r); foto('magia-efeito')
    p.locator('[data-efz=efk][data-efv=orbes]').click(); p.locator('[data-efz=efa][data-efv="efx:orbes"]').click(); p.locator('[data-emais=cura]').click(); p.locator('.efc-mod [data-em=v]').fill('2d6'); p.click('#efok'); esp(200)
    confere('o formulário continua preenchido e mostra o resumo', p.input_value('#n_n') == 'Dança das Brasas' and 'Orbes' in p.inner_text('#n_fx'), p.inner_text('#n_fx')); p.click('#ad'); esp(300)
    s = js("B.custom[0]"); confere('magia salva com o efeito', s['fx']['k'] == 'orbes' and s['fx']['faz'] == [{'t': 'cura', 'q': '2d6'}] and s['fx']['rt'] == 'cura' and s['fx']['al'] == 9 and s['p'] == '6 PM' and 'n' not in s['fx'] and s['at'] > 0 and js("S.known.includes('Dança das Brasas')"), s)
    confere('formulário limpo', p.input_value('#n_n') == '' and js("fxMag===null")); confere('ícone da magia criada, na cor do elemento', js("magImg(B.custom[0])").count('efeitos/orbes-fogo.webp') == 1)
    p.fill('#q', 'Brasas'); esp(300); p.locator('#ls details.sp summary').first.click(); esp(300); confere('aberta: resumo do efeito e botão de editar', 'Na mesa:' in p.inner_text('#ls') and p.locator('[data-mged]').is_visible()); foto('magia-aberta')
    js("B.fichas.b.known.push('Dança das Brasas');B.fichas.b.foco=['Dança das Brasas']"); p.click('[data-mged]'); esp(500); confere('editar preenche o formulário', p.input_value('#n_n') == 'Dança das Brasas' and p.input_value('#n_e') == 'Fogo' and p.input_value('#n_c') == 'Sagrada' and p.inner_text('#ad') == 'Salvar mudanças')
    p.fill('#n_n', 'Dança das Cinzas'); p.fill('#n_p', '7 PM'); p.click('#ad'); esp(300)
    r = js("[B.custom.length,B.custom[0].n,B.custom[0].p,B.custom[0].fx.k,S.known,B.fichas.b.known,B.fichas.b.foco,B.fichas.b.atualizado>5,Object.keys(B.customX)]"); confere('editar muda o nome em todas as fichas', r == [1, 'Dança das Cinzas', '7 PM', 'orbes', ['Dança das Cinzas'], ['Dança das Cinzas'], ['Dança das Cinzas'], True, ['Dança das Brasas']], r)
    # ---------- dois aparelhos ----------
    r = js("""(()=>{const x=structuredClone(B.fichas.b);x.atualizado=50;x.known=['A'];x.foco=[];const a=structuredClone(x),m=structuredClone(x);const b0=resumoSinc(x);
      a.known=['A','B'];a.f.notas='oi';a.atualizado=100;m.f.pv='3';m.cls[0].l='4';m.atualizado=200;const r=mesclarPersonagem(a,m,b0),q=mesclarPersonagem(m,a,b0);
      const velho={at:b0.at,f:b0.f,cond:b0.cond,cont:b0.cont},v=mesclarPersonagem(a,m,velho);
      const t=structuredClone(x);t.known=[];t.atualizado=300;return [r.known,r.f.notas,r.f.pv,r.cls[0].l,r.atualizado>200,q.known,q.f.pv,v.known,mesclarPersonagem(x,t,b0).known]})()"""); confere('magia marcada no app não some quando o mapa grava a vida', r == [['A', 'B'], 'oi', '3', '4', True, ['A', 'B'], '3', ['A'], []], r)
    r = js("""(()=>{const g=B.custom,q=(R,l,X)=>{B.custom=l;B.customX=X||{};B.customAt=10;mesclarMagias(R);return B.custom.map(s=>s.n+(s.p||'')).sort()};
      const o=[q({custom:[{n:'Y',at:9}],customAt:20},[{n:'X',at:8}]),q({custom:[{n:'X',p:1,at:9}],customAt:5},[{n:'X',p:2,at:8}]),q({custom:[],customX:{X:12},customAt:12},[{n:'X',at:8}]),q({custom:[{n:'X'}],customAt:5},[],{X:11}),q({custom:[{n:'X',at:20}],customAt:20},[],{X:11})];B.custom=g;return o})()"""); confere('magias criadas em dois aparelhos se somam; apagada não volta; refeita fica', r == [['X', 'Y'], ['X1'], [], [], ['X']], r)
    n = js("""(async()=>{const x=structuredClone(B.fichas.a),y=structuredClone(x);y.f.pv='4';y.atualizado=Date.now()+5;const leve=({foto,...r})=>r;B.fichas.a.foto='data:image/png;base64,AA';
      dispatchEvent(new StorageEvent('storage',{key:'ficha:domapa',newValue:JSON.stringify({antes:leve(x),x:leve(y)})}));await new Promise(r=>setTimeout(r,100));return [S.f.pv,S.foto,document.querySelector('[data-f=pv]').value]})()"""); confere('sem conta: a vida mudada no mapa chega à ficha aberta, com a foto', n == ['4', 'data:image/png;base64,AA', '4'], n)
    js("B.fichas.a.foto=''"); p.fill('#q', 'Cinzas'); esp(300); 
    if not p.locator('#ls [data-x]').is_visible(): p.locator('#ls details.sp summary').first.click(); esp(200)
    p.click('#ls [data-x]'); p.click('#ls [data-x]'); esp(200); confere('excluir tira das fichas e fica registrado', js("[B.custom.length,S.known.length,B.fichas.b.known.length,!!B.customX['Dança das Cinzas']]") == [0, 0, 0, True])
    b.close()
print('Falhas:', falhas) if falhas else print('Tudo certo'); sys.exit(bool(falhas))
