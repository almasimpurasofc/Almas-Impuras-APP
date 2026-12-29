"""A ficha nunca se perde no aparelho: memória cheia, duas abas abertas ao mesmo tempo e envio que falha."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + ('' if ok else ' — ' + str(extra)))
    if not ok: falhas.append(nome)
V = json.loads(Path('versao.json').read_text())['numero']
FB = """window.firebase=(()=>{const D=window.__doc={v:null,falha:0,tenta:0,ouve:[]};const U={uid:'u1',email:'a@b.c',getIdToken:async()=>'x',toJSON:()=>({uid:'u1'})};
 const col=()=>({doc:()=>nada,onSnapshot:()=>()=>{},add:async()=>{},where(){return this},get:async()=>({docs:[],forEach(){}})});const nada={get:async()=>({exists:false,data:()=>null}),set:async()=>{},update:async()=>{},delete:async()=>{},onSnapshot:()=>()=>{},collection:col};
 const u={collection:col,onSnapshot:(o,f)=>{D.ouve.push(f);return()=>{}},get:async()=>({exists:!!D.v,data:()=>D.v})};
 const db={collection:n=>n==='users'?{doc:()=>u}:col(),enablePersistence:async()=>{},settings(){},runTransaction:async f=>{D.tenta++;if(D.falha>0){D.falha--;throw Object.assign(Error('sem rede'),{code:'unavailable'})}return f({get:async d=>d.get(),set:(d,x)=>{if(d===u)D.v={...D.v,...x}},delete(){} })}};
 const au={onAuthStateChanged:f=>setTimeout(()=>f(U),0),setPersistence:async()=>{},currentUser:U};const fs=()=>db;fs.FieldValue={};const a=()=>au;a.Auth={Persistence:{LOCAL:1}};return{apps:[],initializeApp(){return{auth:a,firestore:fs}},app(){return this},auth:a,firestore:fs}})()"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    def contexto(conta=False):
        c = b.new_context(viewport={'width': 390, 'height': 800}, service_workers='block')
        def serve(r):
            u = r.request.url.split('?')[0].split('#')[0]; f = Path(u.removeprefix('https://teste.local/') or 'index.html')
            if u.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
            elif conta and 'gstatic' in u: r.fulfill(body=FB if 'app' in u else '', content_type='text/javascript')
            else: r.abort()
        c.route('**/*', serve); c.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','%s');if(!localStorage.getItem('ficha:modo'))localStorage.setItem('ficha:modo','editar')" % V); return c
    def abre(c):
        p = c.new_page(); p.set_default_timeout(20000); p.on('pageerror', lambda e: falhas.append('erro ' + str(e)[:200]) or print('ERRO', str(e)[:300])); p.goto('https://teste.local/'); p.click('[data-abx=continuar]'); p.wait_for_timeout(300); return p
    poe = lambda p, k, v: p.evaluate("([k,v])=>{const e=document.querySelector(`#fh [data-f=${k}]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", [k, v])
    # 1. memória cheia
    c = contexto(); p = abre(c)
    r = p.evaluate("""()=>{const x=S;x.f.nome='Naim';save();const v=JSON.stringify(Array.from({length:12},(_,t)=>({t,j:JSON.stringify({f:{nome:'v'+t},x:'y'.repeat(12e4)})})));let n=0;try{for(;n<9;n++)localStorage.setItem('ficha:hist:'+(n?'velha'+n:x.id),v)}catch(e){}
      let q='z'.repeat(1e4),k=0;try{for(;;k++)localStorage.setItem('outro'+k,q)}catch(e){}
      S.f.notas='a'.repeat(3e4);save();const g=JSON.parse(localStorage.getItem('ai-fichas')).fichas[x.id].f.notas;return [n,g?g.length:0,JSON.parse(localStorage.getItem('ficha:hist:'+x.id)||'[]').length]}""")
    confere('memória cheia: a ficha ainda é salva, no lugar de versões antigas', r[1] == 30000, r); confere('e as versões da ficha viva são as últimas a sair', r[2] > 0, r); c.close()
    # 2. duas abas sem conta
    c = contexto(); p = abre(c); p.evaluate("()=>{S.f.nome='Naim';S.f.for='10';save()}"); q = abre(c)
    poe(p, 'des', '18'); p.wait_for_timeout(500); confere('a outra aba recebe a mudança', q.evaluate("S.f.des") == '18' and q.input_value('[data-f=des]') == '18', q.evaluate('S.f.des'))
    poe(q, 'for', '16'); q.wait_for_timeout(500); g = q.evaluate("()=>{const x=JSON.parse(localStorage.getItem('ai-fichas'));return x.fichas[x.atual].f}"); confere('nenhuma aba apaga o que a outra fez', (g['des'], g['for']) == ('18', '16'), g)
    p.evaluate("()=>{const f=novaFicha('Outra');B.fichas[f.id]=f;gravar()}"); q.wait_for_timeout(400); confere('personagem novo aparece na outra aba', q.evaluate("lista().some(x=>x.f.nome==='Outra')"))
    p.wait_for_timeout(300); n = p.evaluate("()=>{window.nGrava=0;const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k){if(k==='ai-fichas')nGrava++;return s.apply(this,arguments)};return 0}"); q.evaluate("()=>{S.f.sab='9';save()}"); p.wait_for_timeout(1200); a = p.evaluate('nGrava'); p.wait_for_timeout(2000); confere('as abas não ficam gravando uma para a outra', p.evaluate('nGrava') == a <= 3, (a, p.evaluate('nGrava'))); c.close()
    # ficha estragada
    c = contexto(); p = abre(c); p.evaluate("()=>{S.f.nome='Boa';S.efc=[null,{n:'x'}];gravar();const x=JSON.parse(localStorage.getItem('ai-fichas'));x.fichas.ruim=null;x.fichas.semf={id:'semf',criada:9};localStorage.setItem('ai-fichas',JSON.stringify(x))}")
    q = abre(c); confere('ficha estragada não impede o app de abrir', q.evaluate("S.f.nome==='Boa'&&!B.fichas.ruim&&S.efc.length===1&&!!B.fichas.semf.f")); c.close()
    # 3. envio que falha tenta de novo sozinho
    c = contexto(True); p = abre(c); p.wait_for_timeout(1500)
    if p.evaluate("!!Conta.user()"):
        p.evaluate("()=>{__doc.falha=1;S.f.nome='Insistente';save()}"); p.wait_for_timeout(9000); v = p.evaluate("__doc.v&&__doc.v.ficha||''"); confere('envio que falhou vai sozinho depois', 'Insistente' in v, p.evaluate('[__doc.tenta,__doc.falha]'))
    else: confere('conta de teste entrou', False)
    b.close()
print('OK · nada se perde no aparelho' if not falhas else f'{len(falhas)} falha(s): {falhas}'); raise SystemExit(bool(falhas))
