from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':360,'height':800},has_touch=True,service_workers='block')
 p.set_default_timeout(9000)
 def serve(r):
  f=Path(r.request.url.split('?')[0].removeprefix('https://teste.local/') or 'index.html')
  if f==Path('index.html'):r.fulfill(body=f.read_text().replace('window.Token = {','window.Token = {teste:()=>({S,CLS,SP,SYS}),'),content_type='text/html')
  elif r.request.url.startswith('https://teste.local/') and f.is_file() and Path.cwd() in f.resolve().parents:r.fulfill(path=f)
  else:r.abort()
 p.route('**/*',serve)
 p.on('pageerror',lambda err:print(str(err)[:200]))
 p.add_init_script("localStorage.setItem('ficha:notas','"+__import__('json').loads(Path('versao.json').read_text())['numero']+"')")
 p.add_init_script(path='teste/entra.js')
 erros=[]
 p.on('pageerror',lambda e:erros.append(str(e)))
 p.goto('https://teste.local/')
 p.wait_for_timeout(5500)
 def ficha():return p.evaluate('Token.teste().S')
 def grupo(g): return p.locator('[data-grupo="'+g+'"]')
 def op(g,n,rem=0):
  return grupo(g).locator(f'[data-op="{n}"][data-rem="{rem}"]')
 def nv(i,n):
  p.locator(f'[data-ck=l][data-cl="{i}"]').fill(str(n))
 def classe(i,n):
  p.locator('[data-ca]').first.click()
  p.locator(f'[data-ck=n][data-cl="{i}"]').select_option(label=n)
 def abre(g):
  grupo(g).locator(':scope > summary').click()
 def saldo(id):return next(x for x in ficha()['ss']['cont'] if x['hab']==id)
 c,d,g,m='focosCaca','dobras','segredosGaia','marciais'
 classe(0,'Caçador')
 abre(c)
 assert grupo(c).locator('.apr-item').count()==10
 op(c,0).click();op(c,7).click()
 assert ficha()[c]==['Tensionar','Preparo'] and op(c,1).is_disabled()
 assert saldo('foco-caca')['v']==2
 nv(0,4)
 assert op(c,1).is_enabled()
 op(c,1).click()
 p.evaluate("document.querySelector('[data-grupo=focosCaca]').scrollIntoView({block:'start'});window.scrollBy(0,-133)")
 p.wait_for_timeout(500)
 assert grupo(c).evaluate('e=>e.scrollWidth<=e.clientWidth+2')
 p.screenshot(path='/tmp/cacador104.png')
 nv(0,3)
 assert len(ficha()[c])==3 and '2/2' in grupo(c).inner_text()
 nv(0,7)
 assert '3/4' in grupo(c).inner_text()
 nv(0,10)
 assert '3/5' in grupo(c).inner_text()
 classe(1,'Elementar');nv(1,4)
 abre(d)
 op(d,2).click();op(d,4).click()
 nv(1,6)
 assert saldo('dobras')['max']==3 and op(d,1).is_disabled()
 nv(1,7)
 op(d,1).click()
 nv(1,10)
 assert saldo('dobras')['max']==5 and '3/4' in grupo(d).inner_text()
 classe(2,'Discípulo de Gaia');nv(2,4)
 abre(g)
 op(g,1).click();op(g,1).click()
 assert saldo('gaia-perfume')['max']==3
 op(g,1,1).click()
 assert saldo('gaia-perfume')['max']==2
 op(g,0).click()
 assert saldo('gaia-espinho')['max']==3
 classe(3,'Guerreiro')
 abre(m)
 op(m,7).click()   # Ataque Poderoso, o 8º talento Marcial do livro 0.2
 assert 'Ataque Poderoso' in p.locator('#L_tal').text_content()
 assert not erros,erros

 p.reload()
 p.wait_for_timeout(5000)
 assert ficha()[d]==['Dobra Certeira','Dobra Mirada','Dobra Estendida']
 assert ficha()[c]==['Tensionar','Preparo','Disparo Preciso']
 Path('/tmp/test-ficha104.json').write_text(__import__('json').dumps(ficha()))
 pdf=p.evaluate("async()=> (await FichaPDF.gerar()).output('datauristring').split(',')[1]")
 Path('/tmp/escolhas104.pdf').write_bytes(__import__('base64').b64decode(pdf))
 assert not erros,erros
 print('OK · escolhas por classe, gastos separados, repetição, reserva, recarga e PDF')
 b.close()
