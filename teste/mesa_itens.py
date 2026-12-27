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
    p.set_default_timeout(4000)
    p.add_init_script("""(()=>{
      const de=location.hash==='#B'?'FBBBBBB':'FAAAAAA';
      const jog=[{nome:'Alice',cod:'FAAAAAA'},{nome:'Beto',cod:'FBBBBBB'}];
      const f=(id,nome)=>({id,criada:1,atualizado:1,f:{nome},l:{eq:[]}});
      const a={...f('a','Ana'),camp:'Vale',pasta:'Norte'};
      if(de==='FAAAAAA')a.l.eq.push({n:'Pérola',q:'5',e:'1',s:'corpo'});
      if(location.hash==='#aljava')a.l.eq=[{n:'Aljava',s:'corpo',q:'1',flechas:{Comum:12,Fogo:3}}];
      if(location.hash==='#foto'){const im='data:image/webp;base64,'+'A'.repeat(9000);a.itim={o1:im};a.l.arm=[{n:'Presa',d:'1d8',t:'Antiga',s:'corpo',ft:'o1',fx:{k:'gelo',c:'#4a9bff',x:1},mg:[{n:'Frio',d:'[água]',k:'nada',z:2}],lixo:1}]}
      const bank={v:3,atual:'a',fichas:{a,b:f('b','Bruno'),c:{...f('c','Capitã'),npc:true}},
        social:{cod:de,nome:de},apagadas:{},custom:[],mesasJ:{m:{id:'m',nome:'Mesa 1',estado:'jogador',e:{jog},at:1}}};
      localStorage.setItem('ai-fichas',JSON.stringify(bank));
      const docs=window.docs={'donos/FAAAAAA':{uid:'FAAAAAA',app:'ficha'},'donos/FBBBBBB':{uid:'FBBBBBB',app:'ficha'}};
      window.persistido=()=>JSON.parse(docs['users/'+de].ficha).fichas;
      const get=async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]});
      const colecao=path=>({
        doc(id=crypto.randomUUID()){
          const ref={id,path:path+'/'+id,get:()=>get(ref),onSnapshot:()=>()=>{},
            collection:k=>colecao(ref.path+'/'+k)};
          return ref;
        },
        onSnapshot(fn){
          if(!path.startsWith('caixas/I'))return ()=>{};
          window.entregar=(msg,tipo='added')=>fn({docChanges:()=>[{type:tipo,doc:{id:msg.id,data:()=>msg}}]});
          return ()=>{};
        }
      });
      const db={collection:colecao,runTransaction:async fn=>{
        const writes=new Map();
        const tx={get,set:(ref,d)=>writes.set(ref.path,d),delete:ref=>writes.set(ref.path,null)};
        await fn(tx); writes.clear(); const ret=await fn(tx);
        if(window.falhar&&writes.size>1)throw Error('Sem conexão');
        for(const [k,v] of writes)if(v)docs[k]=v;else delete docs[k];
        return ret;
      }};
      window.firebase={apps:[1],auth:()=>({onAuthStateChanged:fn=>fn({uid:de})}),firestore:()=>db};
    })()""")
    def iniciar():
        p.wait_for_function('!!window.entregar',timeout=9000)
        p.wait_for_timeout(4300)
        p.locator('[data-la=eq]').evaluate('b=>b.closest("details").open=true')
    def tap(q):
        p.locator(q).first.tap()
        p.wait_for_timeout(300)
    def dados():
        return p.evaluate("()=>JSON.parse(localStorage.getItem('ai-fichas')).fichas")
    p.goto('https://teste.local/')
    iniciar()
    tap('[data-local=""]')
    p.fill('#espNome','Carroça')
    tap('#espOk')
    local=dados()['a']['espacos'][0]['id']
    tap('[data-ip="eq,0"]');tap('[data-ls="eq,0,'+local+'"]');tap('.it-caixa [data-fecha]')
    assert dados()['a']['l']['eq'][0]['s']==local
    assert '5/10' in p.locator('#u_'+local).inner_text().replace(' ','')
    zona='[data-iz="'+local+'"]'
    assert 'Pérola' in p.locator(zona).inner_text()
    tap(zona+' [data-ip]')
    tap('[data-ls="eq,0,corpo"]');tap('.it-caixa [data-fecha]')
    tap('[data-iz="corpo"] [data-ip]')
    tap('[data-ls="eq,0,'+local+'"]');tap('.it-caixa [data-fecha]')
    assert 'Pérola' in p.locator(zona).inner_text()
    tap('[data-ip="eq,0"]');tap('[data-transferir="eq,0"]')
    assert p.locator('#envPara option').count()==2
    p.select_option('#envPara','FBBBBBB')
    p.fill('#envQtd','6')
    tap('#envOk')
    assert dados()['a']['l']['eq'][0]['q']=='5'
    p.fill('#envQtd','2')
    tap('#envOk')
    assert 'atualizar' in p.locator('.inv-envio').inner_text()
    assert dados()['a']['l']['eq'][0]['q']=='5'
    p.evaluate("docs['donos/IFBBBBBB']={app:'ficha-itens',uid:'FBBBBBB'}")
    p.evaluate('window.falhar=true')
    tap('#envOk')
    assert 'Sem conexão' in p.locator('.inv-envio').inner_text(),p.locator('.inv-envio').inner_text()
    assert dados()['a']['l']['eq'][0]['q']=='5'
    p.evaluate('window.falhar=false')
    tap('#envOk')
    p.wait_for_selector('#envOk',state='detached')
    p.evaluate('Desfazer.desfazer()')
    assert dados()['a']['l']['eq'][0]['q']=='3'
    assert p.evaluate("persistido().a.l.eq[0].q")=='3'
    msg,=p.evaluate("Object.entries(docs).filter(([k])=>k.startsWith('caixas/IFBBBBBB/itens/')).map(([,v])=>v)")
    assert msg['q']==2 and 's' not in msg['item']
    tap('[data-local="'+local+'"]')
    tap('#espExcluir')
    tap('#espExcluir')
    assert dados()['a']['l']['eq'][0]['s']=='' and not dados()['a']['espacos']
    tap('[data-entrega]')
    tap('[data-saida="eq,0"]')
    p.select_option('#envPara','FBBBBBB')
    p.fill('#envQtd','3')
    tap('#envOk')
    assert not dados()['a']['l']['eq'] and not p.evaluate("persistido().a.l.eq")
    assert p.evaluate("Object.keys(docs).filter(k=>k.startsWith('caixas/')).length")==2
    print('OK · espaço, quantidade, falha, reexecução, débito parcial e total')
    tap('nav [data-t="3"]')
    p.locator('[data-hist="a"]').first.evaluate('b=>b.click()')
    tap('[data-hvv="0"]')
    assert not dados()['a']['l']['eq']
    tap('[data-gerir="pc"]')
    tap('[data-edc="Vale"]')
    p.fill('#orgNome','Porto')
    tap('#orgSalvar')
    assert dados()['a']['camp']=='Porto'
    tap('[data-edp="Norte"]')
    p.fill('#orgNome','Sul')
    tap('#orgAdd')
    tap('[data-inv="b"]')
    a=p.locator('[data-inv="c"] .inv-alca').bounding_box()
    z=p.locator('.inv-alvo').bounding_box()
    dev=p.context.new_cdp_session(p)
    def toque(t,x,y):
        dev.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
        p.wait_for_timeout(70)
    toque('touchStart',a['x']+10,a['y']+10)
    for i in range(1,7):
        toque('touchMove',a['x']+10+15*i,a['y']+10+(z['y']-a['y'])*i/6)
    toque('touchEnd',0,0)
    assert p.locator('.org-movido').count()==2
    assert dados()['a']['pasta']=='Norte' and not dados()['b'].get('pasta')
    tap('.inv-acao .main')
    assert all(x['pasta']=='Sul' for x in dados().values())
    tap('[data-edp="Sul"]')
    tap('#orgExcluir')
    tap('#orgConfirma')
    tap('[data-gerir="pc"]')
    tap('[data-edc="Porto"]')
    tap('#orgExcluir')
    tap('#orgConfirma')
    assert len(dados())==3 and all(not x.get('pasta') and not x.get('camp') for x in dados().values())
    print('OK · campanha, pasta, arraste múltiplo, exclusão sem apagar fichas')
    p.goto('https://teste.local/#B')
    p.reload()
    iniciar()
    p.evaluate("""msg=>{docs['caixas/IFBBBBBB/itens/'+msg.id]=msg;entregar(msg)}""",msg)
    for vez in range(2):
        tap('[data-entrega]')
        tap('[data-entrada]')
        assert p.locator('#recebeFicha option').count()==2
        p.select_option('#recebeFicha','b')
        tap('#aceitarItem')
        assert len(dados()['b']['l']['eq'])==1
        assert p.evaluate("persistido().b.l.eq[0].q")=='2'
        assert not p.evaluate("Object.keys(docs).some(k=>k.startsWith('caixas/'))")
        if vez:assert 'já foi recebido' in p.locator('.inv-envio').inner_text()
    assert not erros,erros
    print('OK · destinatário, escolha de ficha e proteção contra recebimento duplicado')
    p.goto('https://teste.local/#aljava')
    p.reload()
    iniciar()
    p.evaluate("docs['donos/IFBBBBBB']={app:'ficha-itens',uid:'FBBBBBB'}")
    tap('[data-ip="eq,0"]');tap('[data-transferir="eq,0"]')
    p.select_option('#envPara','FBBBBBB')
    tap('#envOk')
    p.wait_for_selector('#envOk',state='detached')
    eq=dados()['a']['l']['eq']
    assert eq==p.evaluate("persistido().a.l.eq")
    assert [(r['q'],r.get('runa'),r['s']) for r in eq]==[('12',None,'bolsa'),('3','Fogo','bolsa')],eq
    assert p.evaluate("Object.entries(docs).find(([k])=>k.startsWith('caixas/'))[1].item")=={'n':'Aljava'}
    tap('[data-ip="eq,1"]');tap('[data-transferir="eq,1"]')
    p.select_option('#envPara','FBBBBBB')
    tap('#envOk')
    p.wait_for_selector('#envOk',state='detached')
    assert dados()['a']['l']['eq'][1]['q']=='2'
    assert p.evaluate("Object.entries(docs).some(([k,v])=>k.startsWith('caixas/')&&v.item.n==='Flecha comum'&&!v.item.runa)")
    assert not erros,erros
    print('OK · transferência da aljava e de flecha sem vínculo mágico')
    # item com ilustração e efeitos mágicos (0.39.0)
    p.goto('https://teste.local/#foto')
    p.reload()
    iniciar()
    p.evaluate("docs['donos/IFBBBBBB']={app:'ficha-itens',uid:'FBBBBBB'}")
    p.evaluate("Itens.abrir('arm',0)");tap('[data-transferir="arm,0"]')
    p.select_option('#envPara','FBBBBBB')
    tap('#envOk')
    p.wait_for_selector('#envOk',state='detached')
    msg=p.evaluate("Object.entries(docs).find(([k])=>k.startsWith('caixas/'))[1]")
    assert msg['item']=={'n':'Presa','d':'1d8','t':'Antiga','fx':{'k':'gelo','c':'#4a9bff'},'mg':[{'n':'Frio','d':'[água]','k':'brilho'}]},msg['item']
    assert len(msg['foto'])==9023 and msg['transp'] is False
    p.goto('https://teste.local/#B')
    p.reload()
    iniciar()
    falsa={**msg,'id':'x2','foto':'https://exemplo.com/a.png'}
    for m in (msg,falsa):
        p.evaluate("msg=>{docs['caixas/IFBBBBBB/itens/'+msg.id]=msg;entregar(msg)}",m)
        tap('[data-entrega]');tap('[data-entrada="'+m['id']+'"]')
        p.select_option('#recebeFicha','b')
        tap('#aceitarItem')
    b_=dados()['b'];r,s=b_['l']['arm']
    assert b_['itim'][r['ft']]==msg['foto'] and r['mg']==msg['item']['mg'] and r['fx']==msg['item']['fx'],r
    assert 'ft' not in s and len(b_['itim'])==1
    assert 'data:image' not in p.evaluate("docs['users/FBBBBBB'].ficha") and p.evaluate("Object.keys(docs).filter(k=>k.includes('/im_')).length")==1
    assert not erros,erros
    print('OK · item com ilustração e efeitos mágicos, endereço de fora recusado')
    b.close()
