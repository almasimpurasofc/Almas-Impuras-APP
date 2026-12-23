"""Firebase compat simulado. Exercita o index publicado sem conta nem rede."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width':360,'height':800},has_touch=True,service_workers='block')
    erros=[]
    p.on('pageerror',lambda e: erros.append(str(e)))
    def servir(r):
        url=r.request.url
        if url.startswith('https://www.gstatic.com/'):
            return r.fulfill(body='',content_type='application/javascript')
        if url=='https://teste.local/':
            return r.fulfill(path='index.html')
        r.abort()
    p.route('**/*',servir)
    p.add_init_script("localStorage.setItem('ficha:notas','"+json.loads(Path('versao.json').read_text())['numero']+"')")
    p.add_init_script(path='teste/entra.js')
    p.add_init_script("""(()=>{
      const ficha={id:'abc',criada:1,atualizado:10,f:{nome:'Teste',ca:'12',pv:'19',pvm:'19',pm:'25',pmm:'25'},
        ss:{cont:[{n:'A',max:8,v:6},{n:'B',max:10,v:7}]}};
      window.banco={v:3,fichas:{abc:ficha},atual:'abc',apagadas:{},custom:[]};
      localStorage.setItem('ai-fichas',JSON.stringify(banco));
      const snap=()=>({exists:true,metadata:{},data:()=>({ficha:JSON.stringify(banco)})});
      const doc={onSnapshot(op,fn){window.avisa=()=>fn(snap());return ()=>{}}};
      const db={collection:()=>({doc:()=>doc}),runTransaction:async fn=>{
        let escrito;
        const tx={get:async()=>snap(),set:(ref,d,op)=>{if(!op.merge)throw Error('sem merge'); escrito=d.ficha}};
        let r=await fn(tx);
        if(window.conflito){
          window.conflito=false;
          banco.fichas.abc.f.pm='0';
          banco.fichas.abc.ss.cont[1].v=0;
          banco.fichas.abc.atualizado++;
          escrito=null;
          r=await fn(tx);
        }
        if(escrito)banco=JSON.parse(escrito);
        return r;
      }};
      window.firebase={apps:[1],auth:()=>({onAuthStateChanged:fn=>fn({uid:'teste'})}),firestore:()=>db};
    })()""")
    p.goto('https://teste.local/')
    p.wait_for_function('!!window.avisa && !!window.Sessao',timeout=10000)
    p.evaluate("""()=>{
      Sessao.abrir();
      const x=banco.fichas.abc;
      x.f.ca='15'; x.f.pm='20'; x.atualizado=20;
      avisa();
    }""")
    assert p.locator('[data-f=ca]').first.input_value()=='15'
    assert '15' in p.locator('#sessao').inner_text()
    assert p.locator('.ss-pm .ss-vt b').inner_text().startswith('20')
    x=p.evaluate("""async()=>{
      Sessao.fechar();
      const pv=document.querySelector('[data-f=pv]');
      pv.value='8'; pv.dispatchEvent(new Event('input',{bubbles:true}));
      S.ss.cont[0].v=2;
      conflito=true;
      await Conta.sync();
      if(Conta.error())throw Error(Conta.error());
      return banco.fichas.abc;
    }""")
    assert [x['f'][k] for k in ['ca','pv','pm']]==['15','8','0'], x['f']
    assert [c['v'] for c in x['ss']['cont']]==[2,0],x["ss"]["cont"]
    p.wait_for_timeout(1800)
    assert p.evaluate("banco.fichas.abc.f.pm==='0' && S.f.pm==='0'")
    assert not erros, erros
    print('OK: CA e PM na sessão aberta, transação repetida, PV local, mana zerada e contadores independentes')
    b.close()
