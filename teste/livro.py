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
 p.goto('https://teste.local/')
 p.wait_for_timeout(6500)
 print(p.evaluate("""()=>{
 const {S,SP,CLS,SYS}=Token.teste();
 if(SP.length!==54||SP.some(x=>x.n==='Lâmina de Sangue')||/descanso longo/i.test(JSON.stringify([SP,CLS,SYS])))throw Error('Catálogo');
 for(const [nome,pm] of [['Fissura',6],['Passos Leves',5],['Sede Carmesim',5],['Explosão Distorcida',6],['Flecha de Sangue',6]]){
   if(SP.find(s=>s.n===nome)?.p!==pm+' PM')throw Error(nome);
 }
 S.cls=[{n:'Caçador',l:7},{n:'Elementar',l:8}]; S.f.sab='16'; Usos.r();
 const c=Object.fromEntries(S.ss.cont.map(x=>[x.hab,x.max]));
 if(c.presa!==3||c.dobras!==4||document.querySelectorAll('[data-uso=dobra]').length!==5)throw Error(JSON.stringify(c));
 const campo=document.querySelector('#fh textarea');
 campo.value='**forte** *ênfase* <img src=x>';
 campo.dispatchEvent(new Event('input',{bubbles:true}));
 const fmt=campo.nextElementSibling;
 if(fmt.querySelector('strong')?.textContent!=='forte'||fmt.querySelector('em')?.textContent!=='ênfase'||fmt.querySelector('img'))throw Error('formatação');
 document.querySelector('[data-uso=soltaPresa]').click();
 if(!S.ss.fimPresa)throw Error('marca');
 return c;
 }"""))
 b.close()
