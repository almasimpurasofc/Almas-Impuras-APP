"""0.36.0: o mapa e a janela Ficha da extensão põem de volta as fotos guardadas à parte (comFotos). Antes: ferramentas/extensao.mjs."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
falhas = []
def confere(n, ok, x=''):
    print(('✓ ' if ok else '✗ ') + n + (' — ' + str(x)[:300] if not ok else ''))
    if not ok: falhas.append(n)
A, B = 'a' * 32, 'b' * 32; IM = {A: 'data:image/webp;base64,' + 'A' * 5000, B: 'data:image/webp;base64,' + 'B' * 5000}; pedidos = []; modo = {'erro': False}
banco = {'fichas': {'x': {'id': 'x', 'f': {'nome': 'X'}, 'cls': [], '_im': {'foto': A}, 'tkc': {'pronta': True, '_im': {'im': B}}}, 'y': {'id': 'y', 'f': {'nome': 'Y'}, 'cls': [], '_im': {'foto': 'c' * 32}}}}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium'); c = b.new_context(service_workers='block'); p = c.new_page()
    def serve(r):
        u = r.request.url.split('?')[0]
        if 'firestore.googleapis.com' in u:
            f = u.split('/')[-1]; pedidos.append(f)
            if not f.startswith('im_'): return r.fulfill(json={'fields': {'ficha': {'stringValue': json.dumps(banco)}}, 'updateTime': 't'})
            if modo['erro']: return r.abort()
            return r.fulfill(json={'fields': {'d': {'stringValue': IM[f[3:]]}}}) if f[3:] in IM else r.fulfill(status=404, json={})
        f = Path('mapa') / u.removeprefix('https://teste.local/'); r.fulfill(path=f) if u.startswith('https://teste.local/') and f.is_file() else r.fulfill(body='<!doctype html>', content_type='text/html') if u == 'https://teste.local/' else r.abort()
    c.route('**/*', serve); p.goto('https://teste.local/')
    p.evaluate("()=>localStorage.setItem('ai-obr:conta',JSON.stringify({uid:'eu',email:'x',it:'t',rt:'r',ate:Date.now()+9e6}))")
    le = "async()=>{const m=await import('https://teste.local/ext/conta.js');try{return(await m.leConta()).B.fichas}catch(e){return 'erro '+e.message}}"
    modo['erro'] = True; confere('sem conseguir baixar, avisa em vez de trazer sem foto', str(p.evaluate(le)).startswith('erro')); modo['erro'] = False
    F = p.evaluate(le); confere('a foto e o token pronto voltam para a ficha', F['x']['foto'] == IM[A] and F['x']['tkc']['im'] == IM[B], F['x'].keys()); confere('imagem que não existe não atrapalha', 'foto' not in F['y'] and F['y']['f']['nome'] == 'Y')
    n = len(pedidos); p.evaluate(le); confere('a segunda leitura não baixa de novo', sum(x in ('im_' + A, 'im_' + B) for x in pedidos[n:]) == 0); p.reload(); n = len(pedidos); F = p.evaluate(le); confere('nem depois de fechar', F['x']['foto'] == IM[A] and sum(x in ('im_' + A, 'im_' + B) for x in pedidos[n:]) == 0, pedidos[n:])
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · fotos no mapa'); sys.exit(bool(falhas))
