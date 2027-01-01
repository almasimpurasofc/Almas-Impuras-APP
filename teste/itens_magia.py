"""0.39.0: ilustração da galeria e efeitos mágicos nos itens: recorte, limite, cópias sem peso, entrega, amigos e desfazer."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, re, sys, base64
falhas = []; FOTOS = os.environ.get('FOTOS')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra)[:300] if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
FICHA = """()=>{const f=novaFicha('Naim');arruma(f);Object.assign(f.f,{for:'16',des:'14',pv:'20',pvm:'30'});f.cls=[{n:'Paladino',l:'3'}];
 const L=(k,n)=>{for(let g=0;g<GRP(k).length;g++){const j=GRP(k)[g][2].findIndex(x=>x[0]===n);if(j>=0)return linhaDoLivro(k,g,j)}};
 f.l.arm=[L('arm','Espada Longa'),L('arm','Arco Longo')];f.l.arv=[L('arv','Escudo Pesado de Aço')];f.l.eq=[{n:'Anel do pântano',q:'1',e:'0',s:'corpo',mg:[{n:'<img src=x onerror=alert(1)>',d:'<b>x</b> [fogo]',k:'constructor'}]},{n:'Grimório',q:'1',e:'1',s:'bolsa'}];
 f.itim={orfa:'data:image/webp;base64,AAAA'};B.fichas[f.id]=f;gravar();abrir(f.id)}"""
# imagens desenhadas aqui mesmo: uma com fundo transparente (alta) e uma cheia (larga)
DESENHO = """a=>{const c=document.createElement('canvas');c.width=a?700:1600;c.height=a?1500:900;const g=c.getContext('2d');
 if(a){const s=g.createLinearGradient(260,0,440,0);s.addColorStop(0,'#8fa6c0');s.addColorStop(.5,'#fff');s.addColorStop(1,'#5f748e');g.fillStyle=s;g.beginPath();g.moveTo(350,30);g.lineTo(425,170);g.lineTo(405,1010);g.lineTo(295,1010);g.lineTo(275,170);g.fill();g.fillStyle='#c79a3c';g.fillRect(110,1000,480,70);g.fillStyle='#6a1220';g.fillRect(310,1070,80,300);g.fillStyle='#e8c566';g.beginPath();g.arc(350,1410,65,0,7);g.fill()}
 else{const s=g.createRadialGradient(800,430,40,800,450,900);s.addColorStop(0,'#f6d58a');s.addColorStop(.35,'#7a4a2a');s.addColorStop(1,'#140a14');g.fillStyle=s;g.fillRect(0,0,1600,900);g.fillStyle='#3a1018';g.fillRect(560,170,480,600);g.strokeStyle='#e0b050';g.lineWidth=18;g.strokeRect(590,200,420,540);g.beginPath();g.arc(800,470,130,0,7);g.stroke();for(let i=0;i<30000;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*.12+')';g.fillRect(Math.random()*1600,Math.random()*900,3,3)}}
 return c.toDataURL('image/png').split(',')[1]}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for larg, tema in ((390, 'Retrato'), (1280, 'Livro')):
        if os.environ.get('LARG', str(larg)) != str(larg): continue
        cel = larg < 700; p = b.new_page(viewport={'width': larg, 'height': 860}, has_touch=cel, device_scale_factor=2 if FOTOS else 1, service_workers='block'); p.set_default_timeout(8000)
        p.route('**/*', lambda r: (lambda f: r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort())(Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')))
        p.on('pageerror', lambda e: falhas.append('erro') or print('ERRO', str(e)[:300], (e.stack or '')[:400])); p.on('dialog', lambda d: falhas.append('diálogo') or d.dismiss()); p.on('console', lambda m: falhas.append('efeito') or print(m.text) if 'efeito dos itens' in m.text else None)
        p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');localStorage['ficha:cfg']||=JSON.stringify({tema:'%s',livro1:1,retrato1:1,desempenho:'off'})" % (json.loads(Path('versao.json').read_text())['numero'], tema))
        def foto(n):
            if FOTOS: p.wait_for_timeout(500); p.screenshot(path=f'{FOTOS}/{larg}-{n}.png')
        def T(s):   # a lista certa da página Equipamentos (0.47.0) antes de tocar no item
            m = re.match(r'\[data-(?:item|ip|ra|la)="?(arm|arv|eq)', s)
            if m and p.evaluate("document.body.dataset.modo==='itens'&&!document.getElementById('modal')"): p.evaluate('k=>Retrato.itens(k)', m[1]); p.wait_for_timeout(260)
            p.tap(s) if cel else p.click(s)
        p.goto('https://teste.local/'); p.click('[data-abx=continuar]', timeout=25000); p.wait_for_timeout(400); p.evaluate(FICHA); p.evaluate('aba(0)')
        img = {a: base64.b64decode(p.evaluate(DESENHO, a)) for a in (True, False)}; poe = lambda a: p.set_input_files('#itFoto', {'name': 'x.png', 'mimeType': 'image/png', 'buffer': img[a]})
        p.click('#rtab button:has-text("Itens")'); p.evaluate("document.querySelectorAll('#fh details.card').forEach(d=>d.open=true)")
        confere('texto do efeito nunca vira HTML', p.locator('#fh img[src=x]').count() == 0); confere('efeito desconhecido vira Brilho', p.locator('[data-ip="eq,0"] .fxc[data-fx=brilho]').count() == 2)
        T('[data-ip="eq,0"]'); confere('na janela também não', p.locator('.it-caixa img[src=x]').count() == 0 and p.locator('.it-mgx .runa-tx').count() == 1); T('.it-x')
        # ilustração transparente
        T('[data-item="arm,0"]'); T('[data-iar=abre]'); poe(True); p.wait_for_selector('#corteok'); foto('recorte')
        caixa = p.locator('#corte').bounding_box(); im = p.locator('#corte img').bounding_box(); confere('recorte começa com o item inteiro', im['height'] <= caixa['height'] + 1 and abs(im['x'] + im['width'] / 2 - caixa['x'] - caixa['width'] / 2) < 2, (caixa, im))
        T('#corteok'); p.wait_for_selector('.it-gt'); r = p.evaluate("(()=>{const r=S.l.arm[0];return [r.ft,(S.itim[r.ft]||'').length,Object.keys(S.itim).length]})()"); confere('guardou a ilustração solta', r[0][0] == 't' and 500 < r[1] <= 45000 and r[2] == 2, r)
        confere('mostra no lugar do ícone', p.locator('.it-gt .it-q.ft:not(.ftc) img').count() == 1 and p.locator('[data-item="arm,0"] .it-q.ft img').count() == 1)
        T('[data-ifk=chamas]'); T('.it-co button:nth-child(6)'); confere('efeito com cor', p.evaluate('JSON.stringify(S.l.arm[0].fx)') == '{"k":"chamas","c":"#4a9bff"}'); foto('aparencia'); T('[data-ifc=""]')
        p.wait_for_timeout(300); pix = lambda s: p.evaluate("s=>{const c=document.querySelector(s),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=3;i<d.length;i+=4){if(d[i]>30)n++;h=(h*31+d[i-3]+d[i])|0}return [n/(d.length/4),h]}", s)
        a = pix('.it-gt .fxc'); p.wait_for_timeout(400); d = pix('.it-gt .fxc'); confere('o efeito desenha e se mexe', a[0] > .1 and a[1] != d[1], (a, d))
        T('.it-gt [data-iar=volta]'); T('[data-img=novo]'); p.fill('#mgNome', 'Lâmina flamejante'); p.fill('#mgTxt', 'Causa mais **1d6** de dano de Fogo [fogo].'); T('[data-ifk=chamas]'); foto('efeito'); T('[data-ims=ok]')
        confere('efeito anotado', p.evaluate('JSON.stringify(S.l.arm[0].mg)') == '[{"n":"Lâmina flamejante","d":"Causa mais **1d6** de dano de Fogo [fogo].","k":"chamas"}]'); confere('texto formatado', p.locator('.it-mgx b').inner_text() == '1d6' and p.locator('.it-mgx .runa-tx').count() == 1)
        p.fill('[data-lc=t]', 'Forjada no deserto.'); confere('arma tem descrição, dano intacto', p.evaluate('S.l.arm[0].t') == 'Forjada no deserto.' and p.evaluate('S.l.arm[0].d').startswith('1d')); foto('item'); confere('janela cabe', p.locator('.it-caixa').evaluate('e=>e.scrollWidth<=e.clientWidth+1')); T('.it-x')
        # imagem cheia, efeito automático e sem efeito
        T('[data-item="arv,0"]'); T('[data-iar=abre]'); poe(False); p.wait_for_selector('#corteok'); T('#corteok'); p.wait_for_selector('.it-gt'); confere('imagem cheia', p.evaluate("S.l.arv[0].ft[0]") == 'o' and p.locator('.it-gt .it-q.ftc').count() == 1); T('.it-gt [data-iar=volta]')
        T('[data-img=novo]'); p.fill('#mgNome', 'Guarda de luz'); T('[data-ifk=luz]'); T('[data-ims=ok]'); confere('primeiro efeito já anima o quadro', p.locator('[data-item="arv,0"] .fxc[data-fx=luz]').count() == 2 and p.evaluate("!('fx' in S.l.arv[0])")); foto('escudo')
        T('[data-iar=abre]'); T('[data-ifk=""]'); confere('dá para deixar sem efeito', p.locator('[data-item="arv,0"] .fxc').count() == 0 and p.evaluate('S.l.arv[0].fx') == 0); T('[data-ifk=luz]'); T('.it-gt [data-iar=volta]'); T('.it-x'); p.evaluate('scrollTo(0,0)'); foto('lista')
        p.evaluate("document.querySelector('#spc').scrollIntoView()"); foto('lugares')
        confere('nada passa da largura', p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        # combate
        p.click('nav [data-t="0"]'); p.wait_for_timeout(300); p.click('#rtab button:has-text("Combate")'); confere('combate mostra ilustração e efeito', p.locator('.rt-l .it-q.ft.fx').count() == 1 and 'Lâmina flamejante' in p.locator('.rt-l:has(.it-q.fx) small').first.inner_text()); foto('combate'); p.click('#rtab button:has-text("Itens")')
        # peso: histórico, desfazer, link, amigos
        p.evaluate("localStorage.removeItem('ficha:hist:'+S.id);S.l.arm[1].n='Arco Velho';save()"); p.wait_for_timeout(900); h = p.evaluate("[localStorage['ficha:hist:'+S.id]||'']")[0]; confere('histórico sem imagens', 'Lâmina' in h and 'data:image' not in h, len(h))
        p.evaluate("S.l.arm[1].n='Arco Novo';save()"); p.wait_for_timeout(900); p.evaluate('Desfazer.desfazer()'); confere('desfazer mantém a ilustração', p.evaluate("S.l.arm[1].n==='Arco Velho'&&!!Itens.foto(S.l.arm[0])"))
        confere('link sem imagens', p.evaluate("codigo(S).then(lerCodigo).then(o=>!o.ficha.itim&&!!S.itim&&o.ficha.l.arm[0].mg[0].n==='Lâmina flamejante')"))
        r = p.evaluate("(()=>{const g=n=>'data:image/webp;base64,'+(n+'A'.repeat(40000)),x={...S,l:{arm:[],arv:[],eq:[]},itim:{}};for(let i=0;i<30;i++){const c=Itens.guardaFoto(x,g('B'+i),true);if(c)x.l.eq.push({n:'i'+i,ft:c})}const e=Itens.enxuta(x);return [x.l.eq.length,Object.keys(e.itim).length,JSON.stringify(e).length,Object.keys(x.itim).length,Itens.guardaFoto(x,'data:image/svg+xml;base64,AAAA'),Itens.guardaFoto(x,'https://x/y.png'),Itens.guardaFoto(x,g('B0'),true)===x.l.eq[0].ft]})()")
        confere('limite por ficha, corte para amigos e só imagem', 18 <= r[0] <= 23 and r[1] == 2 and r[2] < 130000 and r[3] == r[0] and r[4] == '' and r[5] == '' and r[6], r)
        # reabrir: some a que ninguém usa, fica a usada
        p.reload(); p.click('[data-abx=continuar]', timeout=25000); confere('ao reabrir, sai a ilustração sem dono', p.evaluate("!S.itim.orfa&&Object.keys(S.itim).length===2&&!!Itens.foto(S.l.arm[0])"))
        # referência ainda não baixada: ícone; e tirar
        confere('sem a imagem, volta ao ícone', p.evaluate("(()=>{const g=S.itim;S.itim={_im:{[S.l.arm[0].ft]:'0'.repeat(32)}};Itens.arruma(S);const h=Itens.quadro('arm',S.l.arm[0]),f=!!S.itim?._im;S.itim=g;return f&&h.includes('itens/')&&!h.includes('data:image')&&!h.includes(' ft')})()"))
        p.evaluate("Itens.abrir('arm',0)"); T('[data-iar=abre]'); T('[data-ift=tira]'); confere('tirar a ilustração', p.evaluate("!('ft' in S.l.arm[0])") and p.locator('.it-gt .it-q img:not(.i3)').count() == 0)
        p.evaluate('fecharModal()'); p.wait_for_timeout(200); p.evaluate("aba(3)"); n = p.evaluate("new Promise(r=>{let n=0;const o=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(){if(this.canvas.className==='fxc')n++;return o.apply(this,arguments)};setTimeout(()=>{CanvasRenderingContext2D.prototype.drawImage=o;r(n)},700)})"); confere('fora da tela não gasta', n <= 4, n); p.close()
    b.close()
print('FALHAS:', falhas) if falhas else print('OK · ilustração e efeitos mágicos dos itens'); sys.exit(bool(falhas))
