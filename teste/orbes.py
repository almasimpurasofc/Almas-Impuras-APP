"""0.26.0: orbes de vidro (líquido com o movimento do aparelho), alinhamento em grade e texto dos talentos."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
NUM = json.loads(Path('versao.json').read_text())['numero']
SENTE = "([x,y,z,n])=>new Promise(async ok=>{for(let i=0;i<n;i++){dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x,y,z}}));await new Promise(r=>setTimeout(r,25))}ok(Orbes.estado())})"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    def abre(cfg, antes='', **k):
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block', **k); p = c.new_page(); p.set_default_timeout(5000)
        def serve(r):
            f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
            if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
            else: r.abort()
        p.route('**/*', serve)
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:modo','jogo');localStorage.setItem('ficha:cfg','%s');%s" % (NUM, json.dumps(cfg), antes))
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400)
        p.evaluate("""()=>{const f=novaFicha('Naim');arruma(f);Object.assign(f.f,{pv:'20',pvm:'40',pm:'8',pmm:'10'});f.l.tal=[{n:'Empunhadura Dupla',c:'Marcial',pre:'For ou Des 13',d:'Você treinou muito.\\n**Benefício:** Ao realizar a ação Atacar.\\n\\nSegunda parte.\\n**Normal:** Só um ataque.'},{n:'Meu <b>talento</b>',c:'Outros',pre:'',d:'Texto livre'}];B.fichas[f.id]=f;gravar();rp()}""")
        p.locator('#lp .pers', has_text='Naim').locator('.selo').click(); p.wait_for_timeout(300); return p
    p = abre({'tema': 'Retrato', 'desempenho': 'off'})
    confere('os dois orbes são de vidro', p.locator('.orbe.vidro canvas').count() == 2)
    e = p.evaluate(SENTE, [0, 7, 7, 20]); confere('em pé, o líquido fica nivelado', e['ouvindo'] and abs(e['pv']['u'][0]) < .1 and e['pv']['u'][1] > .8, e)
    e = p.evaluate(SENTE, [-5, 7, 4, 60]); confere('inclinado para um lado, o líquido escorre', e['pv']['u'][0] < -.35 and e['pv']['u'][1] > .5 and e['pm']['u'][0] < -.35, e)
    e = p.evaluate(SENTE, [5, 7, 4, 60]); confere('inclinado para o outro, escorre de volta', e['pv']['u'][0] > .35, e)
    e = p.evaluate(SENTE, [0, 0, 9.8, 60]); confere('deitado na mesa, continua de pé', abs(e['pv']['u'][0]) < .2 and e['pv']['u'][1] > .7, e)
    p.wait_for_function("!Orbes.estado().rodando", timeout=20000); confere('parado, não gasta desenho e continua ouvindo o sensor', p.evaluate("Orbes.estado().ouvindo"))
    h = p.evaluate("Orbes.estado().pv.h"); p.click('[data-rt="pv"]'); p.fill('#rtv', '10'); p.click('[data-rtv=menos]'); e = p.evaluate("Orbes.estado()")
    confere('perder vida agita o líquido e a ficha continua com o vidro', e['rodando'] and e['pv']['ag'] > .1 and p.locator('.orbe.vidro canvas').count() == 2, e)
    p.wait_for_timeout(2500); h2 = p.evaluate("Orbes.estado().pv.h"); confere('o nível desce junto com o valor', h2 < h - .3, (h, h2))
    p.evaluate("aba(3)"); p.wait_for_timeout(500); confere('em outra aba, o sensor é desligado', not p.evaluate("Orbes.estado().ouvindo||Orbes.estado().rodando"))
    p.evaluate("aba(0)"); p.wait_for_timeout(500); confere('de volta à ficha, liga de novo', p.evaluate("Orbes.estado().ouvindo"))
    # talentos
    p.evaluate("Retrato.secao('talentos')"); p.locator('[data-rttal]').nth(0).click(); m = p.locator('#modal')
    confere('talento dividido em partes, sem asteriscos', m.locator('h3').all_inner_texts() == ['Benefício', 'Normal'] and '**' not in m.inner_text() and m.locator('.tal-p.ben p').count() == 2 and m.locator('.tal-p.desc').is_visible(), m.inner_text())
    confere('talento: pré-requisito e página do livro', 'For ou Des 13' in m.locator('.tal-pre').inner_text() and m.locator('.pg').count() == 1); m.locator('[data-fecha]').click()
    p.locator('[data-rttal]').nth(1).click(); confere('talento escrito pelo jogador aparece como texto', 'Texto livre' in m.inner_text() and 'Meu <b>talento</b>'.lower() in m.inner_text().lower(), m.inner_text()); m.locator('[data-fecha]').click()
    # alinhamento
    p.evaluate("Retrato.modo('editar');document.querySelector('[data-f=alin]').closest('details').open=true"); p.wait_for_timeout(200); p.click('[data-f=alin]')
    confere('alinhamento: os nove', p.locator('#modal .alin button').count() == 9)
    p.click('[data-av="Caótico e Bom"]'); confere('alinhamento escolhido vai para a ficha', p.evaluate("[S.f.alin,document.querySelector('[data-f=alin]').value]") == ['Caótico e Bom'] * 2)
    p.click('[data-f=alin]'); confere('o escolhido volta marcado', p.locator('#modal .alin .on').inner_text().split() == ['CB', 'Caótico', 'e', 'Bom'], p.locator('#modal .alin .on').inner_text())
    p.fill('#alino', 'Devoto de Aqua'); p.click('#alinok'); confere('aceita outro texto', p.evaluate("S.f.alin") == 'Devoto de Aqua'); p.context.close()
    # sem movimento
    for nome, cfg, k in [('Desempenho Ligado', {'tema': 'Retrato', 'desempenho': 'on'}, {}), ('ajuda desligada', {'tema': 'Livro', 'desempenho': 'off', 'aj': {'orbes': False}}, {}), ('reduzir movimento', {'tema': 'Retrato', 'desempenho': 'off'}, {'reduced_motion': 'reduce'})]:
        p = abre(cfg, **k); e = p.evaluate(SENTE, [-5, 7, 4, 8]); p.click('[data-rt="pv-"]'); e2 = p.evaluate("Orbes.estado()")
        confere(nome + ': vidro parado, sem sensor', p.locator('.orbe.vidro canvas').count() == 2 and not e['ouvindo'] and not e2['rodando'] and e['pv']['u'][0] == 0 and e2['pv']['h'] < e['pv']['h'], (e, e2)); p.context.close()
    p = abre({'tema': 'Retrato', 'desempenho': 'off'}, "const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)};")
    confere('sem placa de vídeo, ficam os orbes antigos', p.locator('.orbe.vidro').count() == 0 and p.locator('.rt-orb.pv .liq i').is_visible()); p.context.close()
    b.close()
print('OK · orbes de vidro, alinhamento e talentos' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
