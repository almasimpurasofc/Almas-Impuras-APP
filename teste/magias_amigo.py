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
 // magia criada por um amigo: vai junto com a ficha compartilhada, aparece no Grimório e conta no Foco (0.13.1)
 const minha=S, mag={n:'Lança do Amigo',e:'Trevas',c:'Incomum',p:'8 PM',t:'1 Ação Padrão',r:'9 metros',k:'V, S',u:'Instantânea',d:'Teste.',own:1};
 B.custom.push(mag);
 const x={...JSON.parse(JSON.stringify(S)),known:['Lança do Amigo'],foco:['Lança do Amigo'],cls:[{n:'Elementar',l:3}]};
 const f={...x,mc:magCriadasDe(x)};
 if(!f.mc||f.mc.length!==1||f.mc[0].own)throw Error('envio '+JSON.stringify(f.mc));
 B.custom=B.custom.filter(s=>s.n!==mag.n);              // no aparelho de quem vê, a magia não existe
 S=arruma(JSON.parse(JSON.stringify(f)));
 const ok=magTodas().find(s=>s.n===mag.n), foco=focoM().map(s=>s.n);
 const npc={mc:magCriadasDe({...x,mc:f.mc})};                      // repassar a cópia mantém a magia
 S=minha;
 if(!ok||!ok.amigo||foco.join()!==mag.n||!npc.mc||npc.mc.length!==1)throw Error(JSON.stringify([ok,foco,npc.mc]));
 if(magTodas().some(s=>s.n===mag.n))throw Error('vazou para a minha ficha');
 return 'OK · magia criada pelo amigo no Grimório e no Foco';
 }"""))
 b.close()
