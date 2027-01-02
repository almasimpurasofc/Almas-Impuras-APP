"""0.53.0.3: toda escolha que a classe dá é feita na criação e ao subir de nível (divindade, Magia Divina, Artimanhas, idioma, elemento secundário, ferramenta, terrenos…). FOTO=pasta guarda as telas."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTO = os.environ.get('FOTO')
def igual(n, a, b): print(('✓ ' if a == b else '✗ ') + n + ('' if a == b else f' — {a!r} ≠ {b!r}'), flush=True); a == b or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); p = b.new_page(viewport={'width': 412, 'height': 860}, service_workers='block'); p.set_default_timeout(12000); J = p.evaluate
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:cfg','{\"desempenho\":\"on\"}')" % json.loads(Path('versao.json').read_text())['numero']); p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000)
    c = lambda a, v=None: p.click(f'#modal [data-cria={a}]' + (f'[data-crv="{v}"]' if v else '')); passo = lambda k: c('passo', k); k = lambda: p.get_attribute('#modal', 'data-k'); tx = lambda q: p.locator(q).inner_text()
    def foto(n):
        if not FOTO: return
        p.wait_for_timeout(250); p.screenshot(path=f'{FOTO}/{n}-cel.png'); p.set_viewport_size({'width': 1280, 'height': 800}); p.wait_for_timeout(250); p.screenshot(path=f'{FOTO}/{n}-pc.png'); p.set_viewport_size({'width': 412, 'height': 860})
    def classe(n, raca='Humano'): J('aba(3)'); J("localStorage.removeItem('ficha:criando');Criar.abrir()"); passo('raca'); c('raca', raca); passo('cls'); c('cls', n)
    def fecha(): passo('fim'); c('resto'); c('vai'); p.wait_for_timeout(300)
    # criação, 1º nível
    classe('Paladino'); igual('a classe diz o que você escolhe', 'Divindade' in tx('.pa-txt'), True); foto('1-classe'); c('vai'); igual('o passo tem o nome da escolha', [k(), tx('[data-cria=passo][data-crv=esc] b')], ['esc', 'Divindade']); c('esc', 'div|Ignis'); igual('texto do livro da divindade', 'Espada Longa' in p.locator('.cr-r').text_content() and 'Tharion' not in p.locator('.cr-r').text_content(), True); foto('2-divindade'); fecha()
    igual('divindade na ficha', J("[S.dv.d,S.f.div,S.ss.cont.some(c=>c.hab=='pal-divina')]"), [['Ignis'], 'Ignis', True])
    classe('Assassino', 'Elfo'); c('vai'); igual('não oferece o que a raça já fala', p.locator('[data-crv="idi|Élfico"]').count(), 0); c('esc', 'idi|Orc'); foto('3-idioma'); fecha(); igual('idiomas do Assassino', J('S.f.idi'), 'Comum e Élfico, Gírias dos Ladrões, Orc')
    classe('Assassino', 'Anão'); c('vai'); p.fill('[data-crl=idi]', 'Infernal'); fecha(); igual('idioma escrito à mão', J('S.f.idi'), 'Comum e Anânico, Gírias dos Ladrões, Infernal')
    classe('Elementar'); c('vai'); igual('dois blocos: Escolhas', tx('[data-cria=passo][data-crv=esc] b'), 'Escolhas'); c('esc', 'elem2|Fogo'); c('esc', 'mana|Fogo'); igual('o secundário não repete o primordial', [p.locator('[data-crv="elem2|Fogo"]').count(), p.locator('.pa-pe .cr-o.on').count()], [0, 1]); c('esc', 'elem2|Ar'); foto('4-elementar'); fecha(); igual('elementos na ficha', J("[S.f.mana,S.f.elem2,$('[data-uso=elem2]').value]"), ['Fogo', 'Ar', 'Ar'])
    classe('Monge'); c('vai'); c('esc', 'ferr|Ferreiro'); foto('5-ferramenta'); fecha(); igual('ferramenta na ficha', J("[S.f.ferr,$('[data-uso=ferr]').value]"), ['Ferreiro', 'Ferreiro'])
    for n in ['Berserker', 'Escudeiro', 'Samurai']: classe(n); igual(f'{n}: sem escolha no 1º nível', p.locator('[data-cria=passo][data-crv=esc]').count(), 0)
    p.keyboard.press('Escape'); J("fecharModal&&0;document.querySelector('[data-cria=sai]').click()")
    # todas as classes, do 1º ao 10º, subindo um nível de cada vez com Completar o resto: no fim nada falta
    r = J("""async()=>{const q=(a,v)=>document.querySelector(`#modal [data-cria=${a}]`+(v?`[data-crv="${v}"]`:'')),w=t=>new Promise(r=>setTimeout(r,t)),R={};
      for(const c of CLS){localStorage.removeItem('ficha:criando');Criar.abrir();q('passo','cls').click();q('cls',c.n).click();q('passo','fim').click();q('resto').click();q('vai').click();await w(30);const G=[];
        for(let n=2;n<=10;n++){Criar.nivel();if(q('passo','esc'))G.push(n+':'+q('passo','esc').querySelector('b').textContent);q('passo','fim').click();q('resto').click();if(document.querySelector('.pa-sl.falta [data-crv=esc]'))G.push('falta '+n);q('vai').click();await w(20)}
        const g=Usos.grupos.find(g=>g.classe==c.n);R[c.n]=[G.join(' '),g?S[g.id].length===g.niveis.length:true,nivelDe(S)]}return R}""")
    for n, v in r.items(): print('   ', n, v)
    igual('todas chegam ao 10º com tudo escolhido', all(v[1] and v[2] == 10 and 'falta' not in v[0] for v in r.values()), True)
    igual('Assassino: Artimanhas nos níveis pares', r['Assassino'][0], '2:Artimanhas 4:Artimanhas 6:Artimanhas 8:Artimanhas 10:Artimanhas'); igual('Paladino: Magia Divina no 2º', r['Paladino'][0].split(' 4:')[0], '2:Magia Divina')
    # subir de nível à mão: Assassino 1 → 2, e Paladino como classe nova
    J("""()=>{const x=novaFicha('Vesper');x.cls=[{n:'Assassino',l:'1'}];Object.assign(x.f,{for:'14',des:'16',con:'12',int:'16',sab:'12',car:'14',pv:'9',pvm:'9',pm:'4',pmm:'4',idi:'Comum',mana:'Trevas'});B.fichas[x.id]=x;abrir(x.id);Criar.nivel()}"""); igual('a classe avisa', 'Artimanhas' in tx('.pa-txt'), True); foto('6-nivel'); passo('esc'); igual('logo depois do atributo', J("[...document.querySelectorAll('.cr-n [data-crv]')].map(e=>e.dataset.crv).slice(0,4)"), ['ncl', 'up', 'esc', 'vid']); c('esc', 'artimanhas|Pontos de Pressão'); foto('7-artimanhas')
    igual('nada muda antes do fim', J('S.artimanhas||null'), None); passo('fim'); foto('8-altar'); c('vai'); p.wait_for_timeout(200); igual('artimanha na ficha', J('S.artimanhas'), ['Pontos de Pressão'])
    J('Criar.nivel()'); c('ncl', '+Paladino'); passo('esc'); igual('Paladino como classe nova pede a divindade', tx('[data-cria=passo][data-crv=esc] b'), 'Divindade'); c('esc', 'div|Aqua'); passo('fim'); c('vai'); p.wait_for_timeout(200)
    J('Criar.nivel()'); c('ncl', '1'); passo('esc'); igual('2º de Paladino: só magias de Água', J("[...document.querySelectorAll('[data-cria=esc]')].every(e=>SP.find(s=>s.n==e.dataset.crv.split('|')[1]).e=='Água')"), True); p.locator('[data-cria=esc]').first.click(); foto('9-magia-divina'); m = p.locator('[data-cria=esc]').first.get_attribute('data-crv').split('|')[1]; passo('fim'); c('vai'); p.wait_for_timeout(200); igual('divindade e magia na ficha', J('[S.dv.d,S.dv.m,S.dv.g,S.f.div,S.artimanhas.length]'), [['Aqua'], [m], m, 'Aqua', 1])
    # ficha antiga sem a escolha: o próximo nível pergunta; Caçador recebe terrenos pela Sabedoria
    J("""()=>{const x=novaFicha('Rasto');x.cls=[{n:'Caçador',l:'3'}];x.focosCaca=[];Object.assign(x.f,{sab:'16',con:'12',pv:'20',pvm:'20',pm:'6',pmm:'6'});B.fichas[x.id]=x;abrir(x.id);Criar.nivel()}"""); passo('esc'); igual('Caçador 4: focos pendentes e três terrenos', [tx('.pa-pe:nth-child(2) .cr-q' if False else '.pa-pe >> nth=0').split('\n')[0], '0 de 3' in tx('.pa-pe >> nth=1')], ['0 de 3 escolhas · Foco de Caça', True]); foto('10-cacador')
    for t in ['Selva', 'Frio', 'Urbano']: c('esc', 'terr|' + t)
    passo('fim'); c('vai'); p.wait_for_timeout(200); igual('terrenos na ficha', J('S.terrenos'), ['Selva', 'Frio', 'Urbano']); b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · escolhas da classe'); sys.exit(bool(falhas))
