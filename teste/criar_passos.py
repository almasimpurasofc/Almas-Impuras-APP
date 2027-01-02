"""0.53.0.2: criação de personagem. Troca de arte sem buraco, habilidades tocáveis, nome e imagem antes do Altar, token no Altar e a segunda origem."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
falhas = []
def igual(n, a, b): print(('✓ ' if a == b else '✗ ') + n + ('' if a == b else f' — {a!r} ≠ {b!r}'), flush=True); a == b or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); p = b.new_page(viewport={'width': 412, 'height': 860}, service_workers='block'); p.set_default_timeout(15000); J = p.evaluate
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s')" % json.loads(Path('versao.json').read_text())['numero']); p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); J('aba(3)'); p.click('#novapp')
    passo = lambda k: p.click(f'[data-cria=passo][data-crv={k}]')
    p.wait_for_selector('.pa-cam.on canvas.on')
    r = J("""async()=>{const q=()=>new Promise(requestAnimationFrame),R=[];for(const v of ['Orc','Elfo','Anão']){const t=performance.now();document.querySelector(`[data-cria=raca][data-crv="${v}"]`).click();let vazio=0;while(performance.now()-t<2600){await q();if(!document.querySelector('.pa-cam.on'))vazio++}
      const c=document.querySelectorAll('.pa-cam');R.push([vazio,c.length,c[0].querySelectorAll('canvas.on').length])}return R}"""); igual('a arte troca sem buraco e a antiga sai', r, [[0, 1, 1]] * 3)
    r = J("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));for(const v of ['Orc','Elfo','Humano','Halfling','Demônio']){document.querySelector(`[data-cria=raca][data-crv="${v}"]`).click();await w(70)}await w(3000);const c=document.querySelectorAll('.pa-cam');return [c.length,c[0].style.getPropertyValue('--fu').includes('demonio'),c[0].querySelectorAll('canvas.on').length]}"""); igual('toques rápidos: fica a última', r, [1, True, 1])
    r = J("""()=>{const F=[];let n=0;for(const ps of ['raca','orig','cls']){document.querySelector(`[data-cria=passo][data-crv=${ps}]`).click();for(const v of [...document.querySelectorAll('.pa-fita [data-crv]')].map(e=>e.dataset.crv)){document.querySelector(`.pa-fita [data-crv="${v}"]`).click();for(const q of document.querySelectorAll('.pa-txt [data-cria=dica]')){n++;q.click();const d=document.querySelector('.pa-dica'),r=d&&d.getBoundingClientRect();if(!d||d.querySelector('p').textContent.length<20||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth)F.push(v+': '+q.dataset.crv);q.click();if(document.querySelector('.pa-dica'))F.push('aberto '+v)}}}return [n>80,F]}"""); igual('toda habilidade abre a descrição, dentro da tela', r, [True, []])
    passo('cls'); p.click('[data-crv=Monge]'); q = p.locator('[data-cria=dica]').first; q.scroll_into_view_if_needed(); bb = q.bounding_box(); p.mouse.move(bb['x'] + 15, bb['y'] + 10); p.mouse.down(); p.wait_for_timeout(520); p.mouse.up(); igual('segurar também abre, e soltar não fecha', p.locator('.pa-dica').count(), 1)
    passo('orig'); p.click('.pa-fita [data-crv=Soldado]'); igual('sem o talento não há segunda origem', p.locator('[data-crv=orig2]').count(), 0); passo('tal'); p.click('[data-cria=tal][data-crv="Origem Difusa"]'); p.click('[data-cria=vai]'); igual('Origem Difusa abre a segunda origem', p.get_attribute('#modal', 'data-k'), 'orig2')
    igual('sem repetir a primeira', p.locator('.pa-fita [data-crv=Soldado]').count(), 0); J("document.querySelector('.pa-fita [data-crv=Mensageiro]').click()")
    passo('eu'); p.fill('#crnome', 'Liriel'); p.set_input_files('.pa-fb input', 'heroi/eli-t.webp'); p.click('#corteok'); p.wait_for_selector('.pa-arco.tem'); igual('o nome fica depois da imagem', p.input_value('#crnome'), 'Liriel'); p.click('[data-cria=vai]')
    igual('token no Altar', J("[document.querySelector('#modal').dataset.k,!!document.querySelector('.pa-tk canvas')]"), ['fim', True]); p.click('[data-cria=token]'); p.click('[data-tkf=raca]'); p.click('#tksalva'); p.wait_for_selector('.pa-tk canvas')
    p.click('[data-cria=resto]'); p.click('[data-cria=vai]'); p.wait_for_timeout(600)
    igual('tudo na ficha', J("[S.f.nome,!!S.foto,S.tkc.fam,S.f.orig,S.f.orig2,S.ss.cont.some(c=>c.hab=='o-arrancada'),S.f.origem.includes('Origem Difusa: Mensageiro'),$('#pp').textContent-10-sk(ix('Percepção'))]"), ['Liriel', True, 'raca', 'Soldado', 'Mensageiro', True, True, 2])
    J("S.f.orig2='Estudioso';upd()"); igual('os +1 das duas perícias são só da primeira', J("[S.f['so'+ix('Percepção')],S.f['so'+ix('Diplomacia')]||'',S.f['so'+ix('Conhecimento (história)')]]"), ['1', '', '1'])
    J("S.l.tal=[];Usos.r();upd()"); igual('sem o talento, a segunda origem não vale', J("[Regras.outra(),Regras.origem('Estudioso')]"), ['', False]); b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · passos da criação'); sys.exit(bool(falhas))
