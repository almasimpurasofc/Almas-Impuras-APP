"""0.36.0: as imagens ficam fora do documento da conta. Firestore de mentira, compartilhado entre os aparelhos (transação de verdade: grava
tudo ou nada e repete se alguém gravou no meio). ANTIGO=<index.html da versão anterior> testa um aparelho que ainda não atualizou."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; ANTIGO = os.environ.get('ANTIGO')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra)[:300] if not ok else ''), flush=True)
    if not ok: falhas.append(nome)
FALSO = r"""(()=>{
  const canal=[];window.SEMFOTO=false;window.LEU=0;
  const no=(...p)=>({p:p.join('/'),collection:n=>({doc:i=>no(...p,n,i),add:async()=>{},onSnapshot:()=>()=>{}}),
    get:async()=>{const c=p.join('/');if(c.includes('/im_')){window.LEU++;if(window.SEMFOTO)throw Error('rede')}return foto(await __le(c))},
    set:async(d,o)=>{await __grava([[p.join('/'),d,!!(o&&o.merge)]],{})},
    onSnapshot:(...a)=>{const f=a.find(x=>typeof x==='function');canal.push([p.join('/'),f]);__le(p.join('/')).then(x=>f(foto(x)));return()=>{}}});
  const foto=x=>({exists:!!x.d,metadata:{},data:()=>x.d||undefined});
  window.__chegou=async c=>{for(const[p,f]of canal)if(p===c)f(foto(await __le(p)))};
  const db={collection:n=>({doc:i=>no(n,i)}),runTransaction:async f=>{for(let i=0;i<6;i++){const lidos={},esc=[];
    const tx={get:async r=>{if(esc.length)throw Error('leitura depois da escrita');const x=await __le(r.p);lidos[r.p]=x.v;return foto(x)},set:(r,d,o)=>{esc.push([r.p,d,!!(o&&o.merge)])},delete:r=>{esc.push([r.p,null,false])}};
    const v=await f(tx);if(!esc.length)return v;const e=await __grava(esc,lidos);if(e==='ok')return v;if(e!=='conflito')throw Object.assign(Error(e),{code:e})}throw Error('conflito')}};
  window.firebase={apps:[1],auth:()=>({onAuthStateChanged:fn=>setTimeout(()=>fn({uid:'eu',email:'x@y'}),50)}),firestore:()=>db};
})()"""
BD = {}; VER = {}; paginas = []; ESCRITAS = []
def le(c): return {'d': BD.get(c), 'v': VER.get(c, 0)}
def grava(l, lidos):
    if any(VER.get(c, 0) != v for c, v in lidos.items()): return 'conflito'
    for c, d, junta in l:
        novo = {**(BD.get(c) or {}), **d} if junta and d is not None else d
        if novo is not None and len(json.dumps(novo, ensure_ascii=False).encode()) > 1048576: return 'invalid-argument'
    for c, d, junta in l:
        BD[c] = {**(BD.get(c) or {}), **d} if junta and d is not None else d; VER[c] = VER.get(c, 0) + 1; ESCRITAS.append(c)
        if d is None: del BD[c]
    return 'ok'
FOTO = lambda l, n=40000: 'data:image/webp;base64,' + (l * n)[:n]
def fic(i, at=10, **k): return {'id': i, 'criada': 1, 'atualizado': at, 'f': {'nome': i, 'pv': '9'}, 'pr': {}, 'known': [], 'l': {}, 'cls': [], 'sp': {}, 'foco': [], **k}
banco = lambda *f, **k: {'v': 3, 'atual': f[0]['id'], 'apagadas': {}, 'custom': [], 'customAt': 0, 'fichas': {x['id']: x for x in f}, **k}
ims = lambda: sorted(c.split('im_')[1] for c in BD if '/im_' in c)
def citadas():
    r = set()
    def anda(o):
        if isinstance(o, dict):
            for k, v in o.items(): r.update(v.values()) if k == '_im' else anda(v)
        elif isinstance(o, list): [anda(v) for v in o]
    anda(json.loads(BD['users/eu']['ficha'])); return sorted(r)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    def aparelho(B, arq='index.html', antes=''):
        c = b.new_context(viewport={'width': 412, 'height': 860}, service_workers='block'); p = c.new_page(); p.set_default_timeout(8000)
        def serve(r):
            u = r.request.url
            if u.startswith('https://www.gstatic.com/'): return r.fulfill(body='', content_type='application/javascript')
            f = Path(u.split('?')[0].removeprefix('https://teste.local/') or arq)
            r.fulfill(path=f, content_type='text/html' if f == Path(arq) else None) if u.startswith('https://teste.local/') and f.is_file() else r.abort()
        c.route('**/*', serve); p.expose_function('__le', le); p.expose_function('__grava', grava)
        p.on('pageerror', lambda e: falhas.append('erro ' + str(e)[:200]) or print('ERRO', str(e)[:300], (e.stack or '')[:400]))
        p.add_init_script(FALSO + ';' + antes + ";localStorage['ficha:notas']||='%s'" % json.loads(Path('versao.json').read_text())['numero'] + (";localStorage['ai-fichas']||=" + json.dumps(json.dumps(B)) if B else '')); p.add_init_script(path='teste/entra.js')
        p.goto('https://teste.local/'); p.wait_for_function("Conta.synced()||Conta.error()", timeout=20000); paginas.append(p); return p
    sinc = lambda p: p.evaluate("Conta.sync().then(()=>Conta.error())")
    foto = lambda p, i: p.evaluate("i=>B.fichas[i]&&B.fichas[i].foto", i)
    chegou = lambda p: (p.evaluate("__chegou('users/eu')"), p.wait_for_timeout(400))
    fA, fB, cena = FOTO('A'), FOTO('B'), FOTO('C', 300000)
    amigo = {'cod': 'FEUEUEU', 'nome': 'Eu', 'amigos': {}, 'conv': {}, 'fichas': {'FAMIGO1': {'z': {'f': {'f': {'nome': 'Zed'}, 'cls': [], 'foto': FOTO('Z')}, 'at': 5}}}}
    mesas = {'M1': {'id': 'M1', 'nome': 'Mesa', 'at': 5, 'jog': {}, 'npcs': [], 'itens': [], 'magias': [], 'hab': [], 'avisos': [], 'cena': {'t': 'Cena', 'img': cena}}}
    # 1. conta que já existia, com tudo dentro do documento
    velho = banco(fic('a', foto=fA, tkc={'pronta': True, 'im': FOTO('T'), 'cel': 1, 'salvo': True}), fic('b', foto=fB), social=amigo, mesas=mesas)
    BD['users/eu'] = {'ficha': json.dumps(velho, ensure_ascii=False, separators=(',', ':')), 'dados': 'TCG'}; VER['users/eu'] = 1; antes = len(BD['users/eu']['ficha'])
    P = aparelho(velho); d = BD['users/eu']; confere('as imagens saem do documento da conta', len(d['ficha']) < 4000 and antes > 450000, (antes, len(d['ficha'])))
    confere('cada imagem tem o seu documento, citado na ficha', ims() == citadas() and len(ims()) == 5, (len(ims()), len(citadas()))); confere('os dados do TCG não mudam', d['dados'] == 'TCG')
    confere('no aparelho nada muda', foto(P, 'a') == fA and P.evaluate("!localStorage['ai-fichas'].includes('_im')&&B.mesas.M1.cena.img.length>2e5"))
    n = ESCRITAS.count('users/eu'); sinc(P); confere('sincronizar sem mudança não grava nada', ESCRITAS.count('users/eu') == n)
    # 2. aparelho novo, vazio
    Q = aparelho(None); confere('aparelho novo recebe as fotos', foto(Q, 'a') == fA and foto(Q, 'b') == fB and Q.evaluate("B.fichas.a.tkc.im.length>3e4&&B.mesas.M1.cena.img.length>2e5&&B.social.fichas.FAMIGO1.z.f.foto.length>3e4"))
    confere('e não fica nenhuma referência nele', Q.evaluate("!localStorage['ai-fichas'].includes('_im')"))
    # 3. trocar a foto: a velha sai da nuvem, a nova vai junto com a ficha
    P.evaluate("f=>{const x=B.fichas.a;x.foto=f;x.atualizado=Date.now()}", FOTO('N')); sinc(P); confere('trocar a foto apaga a antiga da nuvem', ims() == citadas() and len(ims()) == 5)
    l = Q.evaluate('LEU'); chegou(Q); confere('o outro aparelho recebe a foto nova', foto(Q, 'a') == FOTO('N')); confere('baixando só ela', Q.evaluate('LEU') == l + 1, (l, Q.evaluate('LEU')))
    P.evaluate("()=>{const x=B.fichas.b;delete x.foto;x.atualizado=Date.now()}"); sinc(P); chegou(Q); confere('tirar a foto vale nos dois', not foto(Q, 'b') and ims() == citadas() and len(ims()) == 4)
    # 4. sem conseguir baixar: a ficha chega, a referência fica e nada se perde
    S1 = aparelho(None, antes='window.SEMFOTO=true'); confere('sem baixar a foto, a ficha chega mesmo assim', S1.evaluate("B.fichas.a.f.nome") == 'a' and not foto(S1, 'a'))
    S1.evaluate("()=>{const x=B.fichas.a;x.f.pv='3';x.atualizado=Date.now()}"); sinc(S1); confere('e mexer na ficha não apaga a foto da nuvem', ims() == citadas() and len(ims()) == 4 and json.loads(BD['users/eu']['ficha'])['fichas']['a']['f']['pv'] == '3')
    S1.evaluate("()=>{SEMFOTO=false;const a=Date.now;Date.now=()=>a()+70000}"); chegou(S1); sinc(S1); confere('quando a rede volta, a foto aparece', foto(S1, 'a') == FOTO('N')); S1.context.close()
    # 5. dois aparelhos ao mesmo tempo
    P.evaluate("f=>{const x=B.fichas.a;x.foto=f;x.atualizado=Date.now()+1}", FOTO('P')); Q.evaluate("f=>{const x=B.fichas.b;x.foto=f;x.atualizado=Date.now()+1}", FOTO('Q'))
    P.evaluate("()=>{window.R=Conta.sync()}"); Q.evaluate("()=>{window.R=Conta.sync()}"); P.evaluate('R'); Q.evaluate('R'); sinc(P); sinc(Q); sinc(P)
    confere('gravando ao mesmo tempo, as duas fotos ficam', all(foto(p, 'a') == FOTO('P') and foto(p, 'b') == FOTO('Q') for p in (P, Q)) and ims() == citadas(), (ims(), citadas()))
    # 6. aparelho que ainda não atualizou
    if ANTIGO:
        V = aparelho(velho, ANTIGO); V.evaluate("()=>{const x=B.fichas.a;x.f.pv='1';x.atualizado=Date.now()+5}"); sinc(V); sinc(P)
        confere('versão antiga mexe na ficha e a foto continua', foto(P, 'a') == FOTO('P') and P.evaluate("B.fichas.a.f.pv") == '1', P.evaluate("B.fichas.a.f.pv"))
        V.evaluate("f=>{const x=B.fichas.b;x.foto=f;x.atualizado=Date.now()+9}", FOTO('V')); sinc(V); sinc(P); sinc(Q); confere('foto posta na versão antiga chega nas novas', foto(P, 'b') == FOTO('V') and foto(Q, 'b') == FOTO('V'))
        confere('e nenhuma imagem citada falta na nuvem', set(citadas()) <= set(ims()) and P.evaluate("B.fichas.a.foto.length") > 40000, (ims(), citadas())); V.context.close(); sinc(P)
    # 7. muito mais do que cabia antes, e o aviso de conta cheia
    P.evaluate("()=>{for(let i=0;i<40;i++){const x=JSON.parse(JSON.stringify(B.fichas.a));x.id='n'+i;x.npc=true;x.foto='data:image/webp;base64,'+String.fromCharCode(97+i%26).repeat(30000+i);B.fichas[x.id]=x}}"); e = sinc(P)
    confere('40 NPCs com foto cabem', not e and len(json.loads(BD['users/eu']['ficha'])['fichas']) >= 42 and len(BD['users/eu']['ficha']) < 60000, (e, len(BD['users/eu']['ficha'])))
    P.evaluate("aba(4)"); confere('a aba Conta mostra o espaço', '% usado' in P.locator('#cesp').inner_text() and 'quase' not in P.locator('#cesp').inner_text(), P.locator('#cesp').inner_text())
    P.evaluate("()=>{B.fichas.a.f.hist='h'.repeat(900000);B.fichas.a.atualizado=Date.now()+99}"); e = sinc(P); confere('avisa antes de encher', not e and 'quase cheio' in P.locator('#cesp').inner_text() and 'quase cheio' in P.locator('#toast').inner_text(), e)
    g = BD['users/eu']['ficha']; P.evaluate("()=>{B.fichas.b.f.hist='h'.repeat(200000);B.fichas.b.atualizado=Date.now()+99}"); e = sinc(P); confere('cheia: diz o motivo, não grava pela metade e guarda no aparelho', 'encheu' in e and BD['users/eu']['ficha'] == g and P.evaluate("B.fichas.b.f.hist.length") == 200000, e)
    P.evaluate("()=>{B.fichas.a.f.hist='';B.fichas.a.atualizado=Date.now()+199}"); e = sinc(P); confere('liberou espaço: volta a gravar', not e and len(BD['users/eu']['ficha']) < 300000, e)
    confere('fim: imagens da nuvem = imagens citadas', set(citadas()) <= set(ims()) and len(ims()) - len(citadas()) <= 1, (len(ims()), len(citadas())))
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · imagens fora do documento da conta'); sys.exit(bool(falhas))
