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
 g='posturasSamurai'
 classe(0,'Samurai')
 nv(0,3)
 assert saldo('kiai')['n']=='Kiai'
 assert 'Kiai'.upper() not in Path('index.html').read_text()
 p.evaluate("Token.teste().S.ss.cont.find(c=>c.hab==='kiai').n='Kiai'.toUpperCase()")
 nv(0,2)
 assert saldo('kiai')['n']=='Kiai'
 nv(0,3)
 assert saldo('ketto')['v']==1 and "0/0" in grupo(g).inner_text()
 nv(0,4)
 abre(g)
 assert grupo(g).locator('.apr-item').count()==5
 op(g,0).click();op(g,1).click()
 assert ficha()[g]==['Postura da Pedra','Postura do Fogo'] and op(g,2).is_disabled()
 assert saldo('kamae')['v']>=1
 nv(0,7)
 op(g,2).click()
 assert op(g,3).is_disabled()
 nv(0,10)
 op(g,3).click()
 assert op(g,4).is_disabled()
 nv(0,4)
 classe(1,'Guerreiro')
 nv(1,6)
 assert op(g,4).is_disabled()
 p.wait_for_timeout(900)
 p.reload()
 p.wait_for_timeout(5000)
 assert ficha()[g]==['Postura da Pedra','Postura do Fogo','Postura do Vento','Postura do Relâmpago']
 import base64, shutil, subprocess
 if shutil.which('pdftotext'):
  dados=p.evaluate("async()=> (await FichaPDF.gerar()).output('datauristring').split(',')[1]")
  texto=subprocess.check_output(['pdftotext','-','-'],input=base64.b64decode(dados)).decode()
  assert 'Kettō' in texto and 'Postura da Pedra' in texto and 'Postura do Fogo' in texto
 assert not erros,erros
 print('OK · Kettō, Kamae, limites, multiclasse e persistência')
 b.close()
