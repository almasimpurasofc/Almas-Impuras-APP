"""0.44.0: ícones das condições na ficha (combate), na janela Condição, no Modo sessão e na aba Mestre. LARG=390|1280, TEMA, FOTOS=pasta."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
falhas = []; FOTOS = os.environ.get('FOTOS'); LARG = int(os.environ.get('LARG', 390)); TEMA = os.environ.get('TEMA', 'Retrato')
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + ('' if ok else ' — ' + str(extra)[:400]), flush=True); ok or falhas.append(nome)
def F(i, **k): return {'id': i, 'criada': 1, 'atualizado': 1, 'f': {'nome': 'Teste ' + i, 'mana': 'Ar', 'pv': '10', 'pvm': '20'}, 'pr': {}, 'known': [], 'l': {}, 'cls': [{'n': 'Samurai', 'l': '6'}], 'efc': [{'id': 'e1', 'n': 'Ébrio', 'd': '', 'k': '', 'el': '', 'anim': 'off', 'mods': [{'k': 'ca', 'v': -2}], 'u': 'r', 'dur': 2}], **k}
SS = {'cond': [{'n': 'Caído', 'd': 'regra', 'r': 2}, {'n': 'Exaustão', 'd': '', 'r': 0}, {'n': 'Molhado', 'd': '', 'r': 0}], 'mag': [{'n': 'Flecha Gélida', 'r': 1}, {'n': 'Ébrio', 'r': 2}, {'n': 'Qualquer coisa', 'r': 0}]}
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': LARG, 'height': 844}, has_touch=LARG < 700, device_scale_factor=2 if FOTOS else 1, service_workers='block'); p.set_default_timeout(6000)
    def serve(r):
        from urllib.parse import unquote
        f = Path(unquote(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/')) or 'index.html'); r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.on('pageerror', lambda e: (falhas.append('erro'), print('ERRO', str(e)[:300])))
    banco = {'v': 3, 'atual': 'a', 'apagadas': {}, 'custom': [], 'fichas': {'a': F('a', ss=SS), 'b': F('b', ss=SS, npc=True)}}
    p.add_init_script(f"localStorage.setItem('ficha:notas','{json.loads(Path('versao.json').read_text())['numero']}');localStorage['ficha:cfg']||=JSON.stringify({{tema:'{TEMA}',livro1:1,retrato1:1,desempenho:'on'}});localStorage['ai-fichas']||={json.dumps(json.dumps(banco))}")
    p.goto('https://teste.local/'); p.wait_for_function("window.HabIco&&document.querySelector('#fh .card')"); p.evaluate("document.querySelector('#abertura')?.remove()"); p.wait_for_timeout(500)
    foto = lambda n: FOTOS and (p.wait_for_timeout(400), p.screenshot(path=f'{FOTOS}/{LARG}-{TEMA}-cond-{n}.png'))
    srcs = lambda s: p.evaluate("async s=>{const L=[...document.querySelectorAll(s)];L.forEach(i=>i.loading='eager');await Promise.all(L.map(i=>i.decode().catch(()=>{})));return L.map(i=>i.naturalWidth?i.getAttribute('src'):'FALTA '+i.src)}", s)
    r = p.evaluate("['agarrado','Caído','Cego','Contido','Amedrontado','Confuso','Envenenado','Exaustão 2','Incapacitado','Inconsciente','Morrendo','Surdo','Sangramento'].filter(n=>!HabIco.cond(n))"); confere('as 13 condições têm ícone', r == [], r)
    p.locator('.rt-chips').scroll_into_view_if_needed(); L = srcs('.rt-chips img'); confere('ficha: condição, magia ativa, efeito criado e o que não tem desenho', L == ['condicoes/caido.webp', 'condicoes/exaustao.webp', 'magias/flecha-gelida.webp', 'efeitos/fraco-ar.webp', 'efeitos/estrela-ar.webp'], L); foto('ficha')
    p.evaluate("Sessao.condicao()"); p.wait_for_timeout(300); L = srcs('#modal .ss-opcoes img'); confere('janela Condição: 14 desenhos', len(L) == 14 and not any('FALTA' in x for x in L), L); confere('nada passa da largura', p.evaluate("[...document.querySelectorAll('#modal .ss-opcoes button')].every(x=>x.scrollWidth<=x.clientWidth+1)")); p.locator('#modal .ss-condg').scroll_into_view_if_needed(); foto('janela')
    p.click('#modal [data-cd="Confuso"]'); p.wait_for_timeout(300); confere('um toque aplica', p.evaluate("S.ss.cond.at(-1).n") == 'Confuso')
    p.evaluate("Sessao.abrir()"); p.wait_for_timeout(500); L = srcs('#sessao .ss-chip img'); confere('Modo sessão com os mesmos ícones', len(L) == 6 and 'condicoes/confuso.webp' in L and not any('FALTA' in x for x in L), L); p.locator('#sessao .ss-cond').first.scroll_into_view_if_needed(); foto('sessao')
    confere('contadores com ícone numa linha só', p.evaluate("[...document.querySelectorAll('#sessao .ss-cont')].every(x=>x.offsetHeight<70&&x.scrollWidth<=x.clientWidth+1)")); p.locator('#sessao .ss-cont').last.scroll_into_view_if_needed(); foto('contadores')
    p.locator('#sessao [data-ss=vercond]').first.click(); p.wait_for_timeout(300); confere('o desenho aparece ao abrir a condição', srcs('#modal .mg-cab img') == ['condicoes/caido.webp']); p.evaluate("fecharModal();Sessao.fechar();aba(7)"); p.wait_for_timeout(600)
    p.evaluate("Mestre.vai('elenco')"); p.wait_for_timeout(500); L = srcs('#tme .me-cond img'); confere('Mestre: ícone das condições de cada um', 'condicoes/caido.webp' in L and not any('FALTA' in x for x in L), L); foto('mestre')
    b.close()
print('FALHAS: ' + ', '.join(falhas) if falhas else 'OK · ícones das condições'); sys.exit(bool(falhas))
