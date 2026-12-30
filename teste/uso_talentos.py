"""0.50.0: usar talentos, Artimanhas e ações de combate na ficha: ícones, animação de cada um, contas do lembrete e duração marcada."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
FOTOS = os.environ.get('FOTOS'); falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra)[:400] if not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block', device_scale_factor=2 if FOTOS else 1)
    p.set_default_timeout(6000)
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
        else: r.abort()
    p.route('**/*', serve)
    p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:300]) or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
    p.on('console', lambda m: m.type == 'warning' and 'ERROR' in m.text and (falhas.append(m.text[:200]), print('SHADER', m.text[:300])))
    p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage.setItem('ficha:modo','jogo')" % json.loads(Path('versao.json').read_text())['numero'])
    p.add_init_script(path='teste/entra.js')
    p.goto('https://teste.local/'); p.wait_for_timeout(5500)
    foto = lambda n: FOTOS and p.screenshot(path=f'{FOTOS}/{n}.png')
    p.evaluate("""()=>{fecharModal();const n=novaFicha('Teste');arruma(n);Object.assign(n.f,{int:'16',for:'14',mana:'Trevas'});n.cls=[{n:'Assassino',l:'6'}];n.artimanhas=['Ataque Sangrento','Pontos de Pressão','Olhos da Noite'];
      n.l.tal=[{n:'Ataque Poderoso',c:'Marcial',d:'x'},{n:'Disparo Preciso',c:'Marcial',d:'y'},{n:'Meu Talento',c:'Geral',d:'z'}];n.l.arm=[{n:'Adaga',d:'1d4',p:'Acuidade, Leve'}];
      B.fichas[n.id]=n;B.atual=n.id;S=n;preencher();upd()}""")
    p.wait_for_timeout(500)
    tal = p.evaluate("SYS.t.e.map(t=>[t.n,!!HabIco.um(t.n),Uso.tem(t.n)])")
    confere(f'os {len(tal)} talentos do livro têm ícone', all(x[1] for x in tal), [x for x in tal if not x[1]])
    print('  sem uso na mesa (só conta passiva):', [x[0] for x in tal if not x[2]])
    art = p.evaluate("Tecnicas.ARTIMANHAS.map(n=>[n,!!HabIco.um(n),!!Usos.explica(n)])"); confere('as 10 Artimanhas: ícone e texto do livro', len(art) == 10 and all(x[1] and x[2] for x in art), art)
    confere('contas do lembrete', 'CD 16' in p.evaluate("Uso.texto('Pontos de Pressão')") and p.evaluate("Uso.dura('Ataque Sangrento')") == 3 and '−2 nos ataques corpo a corpo e manobras, e +4 no dano' in p.evaluate("Uso.texto('Ataque Poderoso')"), p.evaluate("Uso.texto('Ataque Poderoso')"))
    # todas as animações compilam e pintam alguma coisa
    r = p.evaluate("""async()=>{const ruim=[];const tk=Token.imagem;Token.imagem=async()=>document.createElement('canvas');
      const m=modal('<div id=ux></div>'),x=m.querySelector('#ux');
      for(const k of Object.keys(Tecnicas.vfx.corpos)){const n=k.replace(' (talento)','');x.innerHTML=Uso.palco(n);const cv=x.querySelector('.us-v');
        const o=HTMLCanvasElement.prototype.getContext;let gl;HTMLCanvasElement.prototype.getContext=function(t,a){const g=o.call(this,t,t==='webgl'?{...a,preserveDrawingBuffer:true}:a);if(t==='webgl')gl=g;return g};
        Uso.liga(m);HTMLCanvasElement.prototype.getContext=o;
        const now=performance.now.bind(performance);let erro='';try{x.querySelector('.us-q')._toca(n)}catch(e){erro=String(e).slice(0,200)}
        await new Promise(f=>setTimeout(f,450));
        const B=new Uint8Array(cv.width*cv.height*4);if(gl){gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,B)}let s=0;for(let i=3;i<B.length;i+=40)s+=B[i]>20;
        if(erro||s<20)ruim.push([n,erro,s]);gl&&gl.getExtension('WEBGL_lose_context')?.loseContext()}
      Token.imagem=tk;fecharModal();return ruim}""")
    confere('as 45 animações compilam e desenham', not r, r)
    p.evaluate("Retrato.modo('jogo');Retrato.secao('talentos')")
    p.wait_for_timeout(400); foto('uso-1-talentos')
    confere('Talentos em jogo: ícones e Artimanhas', p.locator('.us-ls [data-usoab]:visible').count() >= 3 and p.locator('[data-rttal] .habico').count() == 2, [p.locator('.us-ls [data-usoab]:visible').count(), p.locator('[data-rttal] .habico').count()])
    p.locator('[data-rttal="0"]').click(); p.wait_for_timeout(300)
    p.locator('#modal [data-usar]').click(); p.wait_for_timeout(480); foto('uso-2-poderoso')
    confere('Ataque Poderoso marcado por 1 rodada', p.evaluate("(S.ss.mag||[]).map(m=>[m.n,m.r])") == [['Ataque Poderoso', 1]], p.evaluate("S.ss.mag"))
    p.locator('#modal [data-fecha]').click(); p.wait_for_timeout(300)
    p.locator('[data-usoab="Ataque Sangrento"]').first.click(); p.wait_for_timeout(300); p.locator('#modal [data-usar]').click(); p.wait_for_timeout(450); foto('uso-3-sangrento')
    confere('Ataque Sangrento por 3 rodadas (mod. de INT)', ['Ataque Sangrento', 3] in p.evaluate("(S.ss.mag||[]).map(m=>[m.n,m.r])"))
    p.locator('#modal [data-fecha]').click(); p.wait_for_timeout(300)
    p.evaluate("Sessao.passaRodada()"); p.wait_for_timeout(200)
    confere('passar a rodada desconta', p.evaluate("(S.ss.mag||[]).map(m=>[m.n,m.r])") == [['Ataque Sangrento', 2]], p.evaluate("S.ss.mag"))
    p.evaluate("fecharModal()"); p.evaluate("Uso.abrir('Ataque Total')"); p.wait_for_timeout(200); p.locator('#modal [data-usar]').click(); p.wait_for_timeout(1200)
    confere('Ataque Total abre a lista de ataques', p.locator('#modal .atq-l button').count() >= 1); p.evaluate("fecharModal()")
    p.evaluate("()=>{const n=S;n.l.tal=[];n.l.arm=[{n:'Adaga',d:'1d4'}]; upd()}")
    confere('o Ataque Total vai com a ficha para o mapa', p.evaluate("S.tot.at.length") >= 1, p.evaluate("S.tot"))
    p.evaluate("escolherTalento()"); p.wait_for_timeout(400); foto('uso-4-escolher'); confere('lista de escolher talento com ícones', p.locator('#tkl .habico').count() == len(tal)); p.evaluate("fecharModal()")
    b.close()
print('FALHAS' if falhas else 'TUDO CERTO', falhas or ''); raise SystemExit(bool(falhas))
