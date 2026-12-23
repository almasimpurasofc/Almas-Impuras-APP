"""0.23.0: dados. A física termina sempre com a face inteira na mesa, a face de cima é a do valor sorteado e cada batida tem som."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    p = b.new_page(viewport={'width': 390, 'height': 844}, service_workers='block')
    p.set_default_timeout(20000)
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
        else: r.abort()
    p.route('**/*', serve)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300]))
    p.add_init_script("""localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');window.sons=[];const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){sons.push([a[0],a[1],a[2]]);return S.apply(this,a)}""" % json.loads(Path('versao.json').read_text())['numero'])
    p.add_init_script(path='teste/entra.js')
    p.goto('https://teste.local/'); p.wait_for_function("window.aba && aba.n===0")
    p.evaluate("Dados3D.abrir()"); p.wait_for_timeout(500)
    rola = """c=>new Promise(ok=>{sons.length=0;addEventListener('ficha:rolagem',e=>ok({...e.detail,dados:Dados3D.conferir(),sons:sons.length}),{once:true});Dados3D.rolarCom({pool:c,mod:2,rotulo:'x'})})"""
    for c in ({'d4': 2, 'd6': 2, 'd8': 2, 'd10': 2, 'd12': 2, 'd20': 2}, {'d100': 4, 'd3': 3}, {'d20': 1}):
        r = p.evaluate(rola, c)
        ruins = [d for d in r['dados'] if int(d['topo']) != d['val'] and not (d['topo'] == '0' and d['val'] == 10)]
        confere(f'{c}: a face de cima é o valor', not ruins, ruins)
        if 'd100' not in c: confere('  a soma bate', r['total'] == 2 + sum(({20: 25, 1: -5}.get(d['val'], d['val']) if d['t'] == 'd20' else d['val']) for d in r['dados']), r['total'])
        confere('  as batidas soam', r['sons'] > 3, r['sons'])
    p.click('[data-dd=som]'); r = p.evaluate(rola, {'d6': 2}); confere('sem som quando desligado', r['sons'] == 0 and p.evaluate("localStorage.getItem('ficha:som')") == '0', r['sons'])
    # 20 natural = 25 e 1 natural = −5 (sorteio forçado): total, texto e aviso
    for alvo, vale, marca in ((20, 25, 'crit'), (1, -5, 'falha')):
        p.evaluate("""n=>{window.GRV=window.GRV||crypto.getRandomValues.bind(crypto);let um=true;crypto.getRandomValues=a=>{if(um&&a.length===1&&a instanceof Uint32Array){um=false;a[0]=n-1;return a}return GRV(a)}}""", alvo)
        r = p.evaluate(rola, {'d20': 1}); confere(f'd20: {alvo} natural vale {vale}', r['dados'][0]['val'] == alvo and r['total'] == vale + 2 and r[marca] and 'natural' in r['txt'], r)
        p.wait_for_timeout(900)
        if __import__('sys').argv[1:]: p.screenshot(path=__import__('sys').argv[1] + f'/d20-{alvo}.png')
        p.evaluate("()=>{crypto.getRandomValues=GRV}")
    # física pura: muitos lances de cada tipo param com a face apoiada e nenhum fica fora da mesa
    f = p.evaluate("""()=>{const s=1/Math.sqrt(2),V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>v.map(x=>x*.72)),F=[[[1,0,0],[1,2,6,5]],[[-1,0,0],[0,4,7,3]],[[0,1,0],[3,7,6,2]],[[0,-1,0],[0,1,5,4]],[[0,0,1],[4,5,6,7]],[[0,0,-1],[0,3,2,1]]].map(([n,v])=>({n,d:.72,v})),sol=FisicaDados.solido(V,F),c=[0,0,0,0,0,0];
      for(let i=0;i<240;i++){const r=FisicaDados.simula({dados:[{sol}],x:4,z:4});if(!r)return 'sem lance';const q=r.q[0].slice(-7),m=[];if(Math.abs(q[0])>4||Math.abs(q[2])>4||Math.abs(q[1]-.72)>.03)return 'fora '+q;FisicaDados.matriz([q[3],q[4],q[5],q[6]],m);c[F.findIndex(f=>FisicaDados.gira(m,f.n)[1]>.999)]++}return c}""")
    confere('240 lances param apoiados e sem face preferida', isinstance(f, list) and sum(f) == 240 and min(f) > 15, f)
    p.close(); b.close()
print('OK · dados' if not falhas else f'{len(falhas)} falha(s): {falhas}')
if falhas: raise SystemExit(1)
