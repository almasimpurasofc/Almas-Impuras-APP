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
 // Livro de 18/12/2026: bônus de perícia (raça, origem, Tharion), terrenos do Exímio Explorador, Vários Elementos, nomes novos
 const so=n=>S.f['so'+ix(n)]||'';
 S.skAuto=null; S.f.raca=''; S.f.orig=''; S.cls=[]; upd();
 if(JSON.stringify(S.skAuto)!=='{}')throw Error('base '+JSON.stringify(S.skAuto));
 S.f.so30='1';                                  // Percepção já tinha +1 à mão
 S.f.raca='Elfo'; upd(); if(so('Percepção')!=='3')throw Error('elfo '+so('Percepção'));
 S.f.raca='Orc'; upd(); if(so('Percepção')!=='1'||so('Intimidação')!=='2')throw Error('orc '+[so('Percepção'),so('Intimidação')]);
 S.f.orig='Soldado'; upd(); const ps=SK.map((s,i)=>s[0]=='Profissão|'?i:-1).filter(i=>i>=0);
 if(S.f['sn'+ps[0]]!=='soldado'||S.f['so'+ps[0]]!=='1')throw Error('soldado');
 S.f.orig='Colosso'; upd(); if(so('Intimidação')!=='3'||so('Escalar')!=='1'||S.f['so'+ps[0]])throw Error('colosso');
 S.cls=[{n:'Paladino',l:4}]; S.dv={d:['Tharion'],m:[]}; upd();
 if(so('Avaliação')!=='2'||so('Conhecimento (natureza)')!=='2')throw Error('tharion');
 Usos.r(); const c=Object.fromEntries(S.ss.cont.map(x=>[x.hab,x.max]));
 if(c.julgamento!==1||!document.querySelector('#usox').textContent.includes('Casco Inabalável'))throw Error('paladino '+JSON.stringify(c));
 // Caçador 4 com SAB 14 (+2): dois terrenos
 S.cls=[{n:'Caçador',l:4}]; S.f.sab='14'; Usos.r();
 const bt=n=>document.querySelector('[data-uso=terreno][data-tn="'+n+'"]');
 bt('Floresta').click(); bt('Montanha').click(); bt('Selva').click();
 if(JSON.stringify(S.terrenos)!=='["Floresta","Montanha"]')throw Error('terrenos '+JSON.stringify(S.terrenos));
 const c2=Object.fromEntries(S.ss.cont.map(x=>[x.hab,[x.n,x.max]]));
 if(c2.armadilhas[1]!==3||c2['flechas-runicas'][0]!=='Munições')throw Error(JSON.stringify(c2));
 // Vários Elementos em todos os filtros; Fissura antiga vira Fissura I
 if(!variosEl(SP.find(s=>s.n==='Envolver Elemento I'))||variosEl(SP.find(s=>s.n==='Equinócio')))throw Error('vários');
 if(arruma({known:['Fissura']}).known[0]!=='Fissura I')throw Error('fissura');
 if(arruma({known:['Passo Nebuloso Básico']}).known[0]!=='Passo Nebuloso'||!SP.some(s=>s.n==='Passo Nebuloso'))throw Error('passo');
 if(!CSK['Discípulo de Gaia'].includes(ix('Fluxo Elemental')))throw Error('gaia');
 const env=SP.find(s=>s.n==='Envolver Elemento I'),pr=SP.find(s=>s.n==='Prancha Telúrica');
 if(env.u!=='1 hora'||env.r!=='Toque'||!/dobro da categoria/.test(JSON.stringify(env.d))||pr?.c!=='Incomum'||pr?.p!=='12 PM'||pr.d.length!==5||!/a partir de sua posição/.test(JSON.stringify(pr.d))||!/deslocamento flutuante de 12 m/.test(JSON.stringify(pr.d)))throw Error('magias novas');
 // texto do livro com negrito e itálico vira **…** e *…*, e a prévia formatada aparece sozinha
 S.f.raciais='';S.f.raciais_auto='';S.f.raca='Elfo';autoTexto('raciais');
 if(!/\*\*[^*]+\*\*/.test(S.f.raciais))throw Error('marcas '+S.f.raciais.slice(0,80));
 const ta=document.querySelector('#fh textarea[data-f=raciais]');ta.value=S.f.raciais;window.atualizarTextos();
 if(!ta.nextElementSibling?.classList.contains('textoFormatado')||!ta.nextElementSibling.querySelector('b')||!ta.nextElementSibling.classList.contains('livro'))throw Error('prévia');
 return 'OK · bônus de perícia, terrenos, contadores novos, Vários Elementos, magias novas e textos formatados';
 }"""))
 b.close()
