"""0.52.0: origens do livro novo na ficha (perícias, usos por Descanso, RD, Percepção Passiva, mana, emblemas) e a aba Perícias do Sistema."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS')
def igual(n, a, b): print(('✓ ' if a == b else '✗ ') + n + ('' if a == b else f' — {a!r} != {b!r}'), flush=True); a == b or falhas.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, device_scale_factor=2 if FOTOS else 1, service_workers='block'); p.set_default_timeout(6000)
    def serve(r):
        from urllib.parse import unquote
        f = Path(unquote(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/')) or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: (falhas.append('erro'), print('ERRO', str(e)[:300])))
    # ficha antiga, com a origem e o talento que saíram do livro, aberta logo na entrada
    velha = {'id': 'a', 'criada': 1, 'atualizado': 1, 'f': {'nome': 'Velha', 'orig': 'Mercenário', 'origem': 'Texto de antes', 'for': '18', 'car': '8'}, 'pr': {}, 'known': [], 'l': {'tal': [{'n': 'Presença Intimidadora', 'c': 'Marcial', 'd': 'x'}]}, 'cls': [{'n': 'Guerreiro', 'l': '6'}], 'marciais': ['Presença Intimidadora'], 'skV': 2, 'skAuto': {}}
    p.add_init_script(f"localStorage.setItem('ficha:notas','{json.loads(Path('versao.json').read_text())['numero']}');localStorage['ficha:cfg']||=JSON.stringify({{tema:'Retrato',livro1:1,retrato1:1,desempenho:'on'}});localStorage['ai-fichas']||={json.dumps(json.dumps({'v': 3, 'atual': 'a', 'fichas': {'a': velha}, 'apagadas': {}, 'custom': []}))}")
    p.goto('https://teste.local/'); p.wait_for_function("window.Usos&&document.querySelector('#fh .card')"); p.evaluate("document.querySelector('#abertura')?.remove()"); J = p.evaluate
    so = lambda *n: J("n=>n.map(x=>S.f['so'+ix(x)]||'')", list(n))
    igual('Mercenário antigo abre, com o texto e o bônus', [J('S.f.origem')] + so('Conhecimento (local)', 'Diplomacia'), ['Texto de antes', '1', '1'])
    igual('Presença Intimidadora antiga continua valendo', J("sk(ix('Intimidação'))"), 4)
    igual('o que saiu do livro saiu das listas', J("[SYS.o.e.some(e=>e.n=='Mercenário'),SYS.t.e.some(e=>e.n=='Presença Intimidadora'),SYS.o.e.length]"), [False, False, 22])
    def faz(orig, nv=1, **f): J("([o,n,f])=>{const x=novaFicha('T');Object.assign(x.f,{orig:o,...f});x.cls=[{n:'Guerreiro',l:String(n),gi:[]}];x.skAuto={};B.fichas[x.id]=x;abrir(x.id);upd();Usos.r()}", [orig, nv, f])
    for o in J('SYS.o.e.map(e=>e.n)'):
        faz(o); q = J("""()=>{const t=limpo(SYS.o.e.find(e=>e.n==S.f.orig).b[2].t).split('recebe +1 em ')[1].replace(/\\.$/,'').split(' e ').map(x=>x.replace('+1 em ',''));
          return t.map(k=>{const m=k.match(/^(Ofícios|Profissão) \\((.+)\\)$/),i=m?SK.findIndex((s,i)=>s[0]==m[1]+'|'&&S.f['sn'+i]==m[2]):ix(k);return i>=0?nu(S.f['so'+i]):'sem '+k})}""")
        igual(o + ': +1 nas duas perícias', q, [2, 1] if o == 'Estudioso' else [1, 1])
    igual('trocar de origem tira o bônus antigo', (faz('Nobre'), J("S.f.orig='Soldado';upd()"), so('Diplomacia', 'Percepção'))[2], ['', '1'])
    faz('Estudioso'); igual('Estudioso: +1 em todos os Conhecimentos', J("SK.map((s,i)=>s[0].startsWith('Conhecimento')?S.f['so'+i]:0).filter(Boolean).join('')"), '1111211111')
    for n, v in ((1, 13), (6, 14), (10, 15)): faz('Soldado', n); igual(f'Soldado de nível {n}: Percepção Passiva', J("$('#pp').textContent"), str(v))
    usos = {'Alquimista': (1, 1, 1), 'Escravo': (1, 1, 1), 'Filho do Templo': (1, 1, 1), 'Nobre': (1, 1, 1), 'Cozinheiro de Estrada': (1, 1, 1), 'Estudioso': (1, 2, 3), 'Explorador de Ruínas': (1, 1, 1), 'Mensageiro': (1, 2, 3)}
    for o, v in usos.items():
        r = []
        for n in (1, 6, 10): faz(o, n); r.append(J("S.ss.cont.filter(c=>c.hab.startsWith('o-')).map(c=>c.max)"))
        igual(o + ': usos por Descanso', r, [[x] for x in v]); igual(o + ': com emblema', p.locator('#usox .uso-i.hab .habico').count() >= 1, True)
    J("S.ss.cont.find(c=>c.hab=='o-arrancada').v=0;Usos.descanso()"); igual('o Descanso devolve', J("S.ss.cont.find(c=>c.hab=='o-arrancada').v"), 3)
    J("S.f.orig='Colosso';Usos.r()"); igual('trocar de origem tira o contador', J("S.ss.cont.filter(c=>c.hab&&c.hab.startsWith('o-')).length"), 0)
    faz('Marcado pelo Elemento', 6); J("[...document.querySelectorAll('#fh details')].forEach(d=>d.open=true)")
    for d in ('Gélido', 'Ígneo', 'Radiante'): J("d=>document.querySelector(`[data-uso=marca][data-tn=\"${d}\"]`).click()", d)
    igual('Marcado: dois tipos, RD do nível', [J('S.marca'), 'RD 2 contra dano gélido e ígneo' in J("$('#usox').textContent")], [['Gélido', 'Ígneo'], True])
    if FOTOS: J("Retrato.modo('editar')"); p.locator('#usox').screenshot(path=f'{FOTOS}/marcado.png')
    faz('Estudante Elemental'); a = J('magQt().Comum'); faz('Colosso'); igual('Estudante Elemental: uma magia Comum a mais', a - J('magQt().Comum'), 1)
    faz('Prodígio Arcano', 1); J("document.getElementById('nvbtn').click()"); igual('Prodígio Arcano: PM a mais no 2º nível', 'Fio de Mana Maior' in J("(document.querySelector('[data-cria=passo][data-crv=vid]').click(),$('.pa-vid.pm').textContent)"), True); J('fecharModal()')
    faz('Prodígio Arcano', 2); J("document.getElementById('nvbtn').click()"); igual('e não no 3º', 'Fio de Mana Maior' in J("(document.querySelector('[data-cria=passo][data-crv=vid]').click(),$('.pa-vid.pm').textContent)"), False); J('fecharModal()')
    J('aba(2)'); p.wait_for_timeout(900)
    for k, n in ((2, 'origens'), (9, 'pericias')):
        J("k=>document.querySelector(`[data-sm=\"${k}\"]`).click()", k); p.wait_for_timeout(300)
        if FOTOS: J("k=>{const d=[...document.querySelectorAll('#sp'+k+' details')].find(d=>d.querySelector('.nm')&&/^(Conhecimento|Ladrão de Rua)/.test(d.querySelector('.nm').textContent));d.open=true;d.scrollIntoView()}", k); p.wait_for_timeout(500); p.screenshot(path=f'{FOTOS}/{n}.png')
    igual('toda origem com emblema que abre', J("async()=>{const l=[...document.querySelectorAll('#sp2 summary .habico img')];l.forEach(i=>i.loading='eager');await Promise.all(l.map(i=>i.decode().catch(()=>{})));return [l.length,l.filter(i=>!i.naturalWidth).length]}"), [22, 0])
    igual('Sistema › Perícias', J("[...document.querySelectorAll('#sp9 .nm')].map(e=>e.firstChild.textContent)"), ['Testes de Perícia', 'Escolher 10', 'Escolher 20', 'Ajudar Outro', 'Conhecimento', 'Furtividade', 'Linguística'])
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · origens'); sys.exit(bool(falhas))
