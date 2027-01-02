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
 def clicar(q):
  p.locator(q).first.click()
  p.wait_for_timeout(450)
 p.evaluate('document.querySelector("nav [data-t=\\"2\\"]").click()');p.wait_for_timeout(450)
 for i,sel in [(2,'#sp2 .sis[data-q]'),(3,'#tls .sis'),(4,'#sp4 .volume'),(5,'#sp5 .volume'),(1,'#ls .sp')]:
  clicar('nav [data-t="1"]' if i==1 else f'[data-sm="{i}"]')
  if i in [4,5]:
   tab=p.locator(f'#sp{i} .tabela-eq')
   clicar(f'#sp{i} .tabela-eq summary')
   assert tab.locator('tr[data-q]').count()==p.locator(sel).count()
   assert tab.locator('thead th').count()==(5 if i==4 else 6)
   assert tab.locator('.sc').evaluate('x=>x.scrollWidth>x.clientWidth')
   p.screenshot(path=f'/tmp/tabela{i}.png')
   clicar(f'#sp{i} .tabela-eq summary')
  if i==4:
   p.fill('#sp4 .sisq','adaga')
   assert tab.locator('tr[data-q]:not([hidden])').count()==1
   assert p.locator('#sp4 .volume:visible').count()==1
   p.fill('#sp4 .sisq','')
  if i==3: assert p.locator(sel).count()==110
  if i==1:
   assert p.locator(sel).count()==63
   p.fill('#q','Aprimorar Inteligência')
  assert p.locator(sel+' > summary :is(.sis-ic,.it-q,.mgico)').count()==p.locator(sel).count()>0
  clicar(sel+' > summary .nm')
  page=p.locator(sel+'[open] .livro').first
  assert page.is_visible()
  if i==1:
   assert page.locator('h1').inner_text()=='Aprimorar Inteligência'
   assert page.locator('.lv-elemento i').inner_text()=='Trevas, Comum'
   assert page.locator('dt').all_text_contents()==['Custo','Tempo de Conjuração','Alcance','Componentes','Duração']
   assert page.locator('dd').all_text_contents()==['6 PM','1 Ação Padrão','Toque','V, S','1 hora']
  print(i,p.locator(sel).count(),page.locator('h1').inner_text())
  for w in [320,390,800,360]:
   p.set_viewport_size({'width':w,'height':800})
   p.wait_for_timeout(120)
   assert page.evaluate('x=>x.scrollWidth<=x.clientWidth+1')
  p.locator(sel+'[open]').first.evaluate("x=>window.scrollBy({top:x.getBoundingClientRect().top-90,behavior:'instant'})")
  p.wait_for_timeout(300)
  p.screenshot(path=f'/tmp/consulta{i}.png')
  if i==1:
   clicar('#ls .star[data-s]')
   assert p.locator('#ls .star[data-s]').first.evaluate("x=>x.classList.contains('on')")
  if i==4:
   clicar('#sp4 [data-sa]')
   assert p.evaluate("Token.teste().S.l.arm.some(a=>Object.values(a).includes('Adaga'))")
   p.evaluate('document.querySelector("nav [data-t=\\"2\\"]").click()');p.wait_for_timeout(450)
 assert not erros,erros
 b.close()
