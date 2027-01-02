"""Temas (Retrato é o padrão desde a 0.22.0, com migração única), pastas e campanhas, formatação de texto e abertura com a arte viva."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
falhas = []
def confere(nome, ok, extra=''):
    print(('✓ ' if ok else '✗ ') + nome + (' — ' + str(extra) if extra and not ok else ''))
    if not ok: falhas.append(nome)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    def pagina(cfg):
        p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block')
        def serve(r):
            f = Path(r.request.url.split('?')[0].removeprefix('https://teste.local/') or 'index.html')
            if r.request.url.startswith('https://teste.local/') and f.is_file(): r.fulfill(path=f)
            else: r.abort()
        p.route('**/*', serve)
        p.on('pageerror', lambda e: falhas.append('erro: ' + str(e)[:200]))
        js = "localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','x');"
        if cfg is not None: js += "if(!sessionStorage.getItem('ok')){localStorage.setItem('ficha:cfg',%s);sessionStorage.setItem('ok','1')}" % json.dumps(json.dumps(cfg))
        p.add_init_script(js)
        p.goto('https://teste.local/')
        return p
    # tema: sem configuração, Livro e Carmesim antigo → Retrato uma vez; outra mana fica; o que for escolhido depois fica
    casos = [(None, 'Retrato'), ({'tema': 'Livro', 'livro1': True}, 'Retrato'), ({'tema': 'Fogo'}, 'Fogo'), ({'tema': 'Livro', 'livro1': True, 'retrato1': True}, 'Livro'), ({'tema': 'Padrão', 'livro1': True, 'retrato1': True}, 'Padrão')]
    for cfg, quer in casos:
        p = pagina(cfg); p.wait_for_timeout(800)
        cedo = p.evaluate("document.documentElement.dataset.tema")
        p.wait_for_timeout(5800)
        t = p.evaluate("document.documentElement.dataset.tema")
        confere(f'tema com {cfg} → {quer} (já na abertura)', t == quer and cedo == quer, [cedo, t])
        if cfg is None:
            ab = p.evaluate("()=>({arte:!!document.querySelector('#abertura .ab-arte img, #abertura img.ab-arte'),bot:!!document.querySelector('[data-abx=continuar]')})")
            confere('abertura: arte da Amalia e Continuar a aventura', ab['arte'] and ab['bot'], ab)
        if quer == 'Livro':
            p.evaluate("document.querySelector('[data-abx=continuar]').click()"); p.wait_for_timeout(700)
            p.evaluate("aba(3)"); p.wait_for_timeout(500)
            st = p.evaluate("""()=>{const s=getComputedStyle(document.body),h=getComputedStyle(document.querySelector('header'));
              return {fonte:s.fontFamily,cor:s.color,faixa:h.backgroundImage.includes('faixa.webp'),fundo:getComputedStyle(document.body,'::before').backgroundImage.includes('pagina.webp')}}""")
            confere('Livro: fonte do corpo, tinta escura, faixa e página do livro', 'Crimson Pro' in st['fonte'] and st['cor'] == 'rgb(42, 29, 20)' and st['faixa'] and st['fundo'], st)
            # pastas e campanhas
            r = p.evaluate("""()=>{const mk=(n,npc,c,pa)=>{const x=novaFicha();x.f.nome=n;if(npc)x.npc=true;if(c)x.camp=c;if(pa)x.pasta=pa;B.fichas[x.id]=x;return x};
              mk('Arin',0,'Gaia','Grupo');mk('Bea',0,'Norte');mk('Goblin',1,'Gaia','Vilões');mk('Lobo',1,'Norte');gravar();aba(3);rp();
              const nomes=s=>[...document.querySelectorAll(s)].map(b=>b.textContent);
              document.querySelector('[data-campf="Gaia"][data-campe=pc]').click();const pc=nomes('#lp .pers .pinfo>b');
              const pasta=nomes('#lp details.pasta>summary b');
              document.querySelector('[data-campf=""][data-campe=pc]').click();
              aba(7);Mestre.vai('elenco');document.querySelector('[data-campf="Norte"][data-campe=npc]').click();const npc=nomes('#me .me-ln .ml-t>b');
              const lobo=Object.values(B.fichas).find(x=>x.f.nome==='Lobo');Pastas.organizar(lobo.id);
              document.querySelector('#orgC').value='Gaia';document.querySelector('#orgP').value='Feras';const at=lobo.atualizado;document.querySelector('#orgOk').click();
              document.querySelector('[data-campf=""][data-campe=npc]').click();
              return {pc,pasta,npc,lobo:[lobo.camp,lobo.pasta,lobo.atualizado>=at],camps:Pastas.campanhas()}}""")
            confere('campanha filtra personagens e NPCs; pastas agrupam', r['pc'] == ['Arin'] and r['pasta'] == ['Grupo'] and r['npc'] == ['Lobo'], r)
            confere('Organizar muda campanha e pasta (e marca a ficha para a nuvem)', r['lobo'] == ['Gaia', 'Feras', True] and r['camps'] == ['Gaia', 'Norte'], r)
            # formatação
            f = p.evaluate("""()=>{const ta=document.querySelector('#fh textarea');ta.value='# Título\\n## Sub\\n@Fúria: +2 de dano [fogo]\\n> **Caixa**\\n> texto\\n- a\\n- b\\n1. um\\n---\\n__sub__ ~~ris~~ **neg** *it*\\nA | B\\n1 | 2';
              ta.dispatchEvent(new Event('input',{bubbles:true}));const v=ta.nextElementSibling;
              return {h3:!!v.querySelector('h3'),h4:!!v.querySelector('h4'),hab:v.querySelector('.lv-hab>b')?.textContent,runa:!!v.querySelector('.lv-hab .runa-tx'),caixa:v.querySelector('.lv-caixa-t')?.textContent,
                ul:v.querySelectorAll('ul.lv-lista li').length,ol:v.querySelectorAll('ol.lv-lista li').length,div:!!v.querySelector('.lv-div'),
                u:v.querySelector('u')?.textContent,s:v.querySelector('s')?.textContent,b:!!v.querySelector('p b'),i:!!v.querySelector('p i'),th:v.querySelectorAll('table th').length,
                seguro:(()=>{ta.value='<img src=x onerror=alert(1)> **ok**';ta.dispatchEvent(new Event('input',{bubbles:true}));return !ta.nextElementSibling.querySelector('img')&&ta.nextElementSibling.textContent.includes('<img')})()}}""")
            confere('formatação: títulos, habilidade com runa, caixa, listas, divisor, sublinhado, riscado, tabela', f['h3'] and f['h4'] and f['hab'] == 'Fúria' and f['runa'] and f['caixa'] == 'Caixa' and f['ul'] == 2 and f['ol'] == 1 and f['div'] and f['u'] == 'sub' and f['s'] == 'ris' and f['b'] and f['i'] and f['th'] == 2, f)
            confere('formatação não injeta HTML', f['seguro'])
            pg = p.evaluate("""()=>{aba(2);montarSistema();const ok=(g,n,v)=>PAG[g][n]===v;
              const anao=[...document.querySelectorAll('#sp1 details.sis')].find(x=>/Anão/.test(x.textContent));
              const pal=[...document.querySelectorAll('#sp0 details.sis')].find(x=>/Paladino/.test(x.querySelector('summary').textContent));
              aba(1);lst();const pr=[...document.querySelectorAll('#ls details.sp')].find(x=>/Prancha/.test(x.textContent));encheSp(pr);
              const fonte=document.fonts?[...document.fonts].map(f=>f.family.replace(/["']/g,'')):[];
              return {dados:ok('r','Orc',17)&&ok('r','Meio-Orc',16)&&ok('c','Paladino',54)&&ok('m','Prancha Telúrica',112)&&ok('m','Passo Nebuloso',111)&&ok('m','Retorno',112)&&ok('cap','Magias',98),
                chip:anao.querySelector('summary .pg').textContent,brasao:anao.querySelector('.lv-pag b').textContent,capit:!!anao.querySelector('.livro.lv-capit'),
                secao:pal.querySelector('h3 .pg-h')?.textContent,magia:pr.querySelector('.lv-pag b')?.textContent,simb:fonte.includes('Almas Impuras Simbolos')}}""")
            confere('páginas do livro: índice, "p. N" no resumo, brasão, seções das classes e magias; capitulares', pg['dados'] and pg['chip']=='p. 9' and pg['brasao']=='9' and pg['capit'] and pg['secao'] and pg['magia']=='112' and pg['simb'], pg)
            r2 = p.evaluate("()=>{const ta=document.querySelector('#fh textarea');ta.value='[mana] [fogo]';ta.dispatchEvent(new Event('input',{bubbles:true}));const r=[...ta.nextElementSibling.querySelectorAll('.runa-tx')];return r.map(x=>x.textContent).join('')+'|'+getComputedStyle(r[0]).fontFamily}")
            confere('runas na fonte oficial (M, F)', r2.startswith('MF|') and 'Almas Impuras Simbolos' in r2, r2)
            g = p.evaluate("()=>{aba(6);return {ex:document.querySelectorAll('#cfgx .fmt-l').length,prev:!!document.querySelector('#fmtTeste+.textoFormatado h3'),livro:!!document.querySelector('#cfgx [data-tema=Livro].on')}}")
            confere('Configurações: tutorial com exemplos e prévia; Livro marcado', g['ex'] >= 12 and g['prev'] and g['livro'], g)
        if cfg is None:   # pergaminho: nenhum texto claro sobre a página do livro, em nenhum tema
            c = p.evaluate("""async()=>{const cor=e=>getComputedStyle(e).color.match(/[\\d.]+/g).map(Number),lum=a=>[.2126,.7152,.0722].reduce((s,k,i)=>s+k*Math.pow(a[i]/255,2.2),0),ruins={};
              document.querySelector('[data-abx=continuar]').click();const f=novaFicha('T');arruma(f);f.cls=[{n:'Samurai',l:'4'}];B.fichas[f.id]=f;S=f;preencher();aba(2);montarSistema();aba(1);lst();
              const ta=document.querySelector('#fh [data-f=classeinfo]')||document.querySelector('#fh textarea');ta.value='**Proficiência**\\n**Armas:** simples\\n# Título\\n## Sub\\n@Fúria: x\\n> **Caixa**\\n> y\\nA | B\\n1 | 2';ta.dispatchEvent(new Event('input',{bubbles:true}));
              document.querySelectorAll('#ls details.sp').forEach((d,i)=>{if(i<4){encheSp(d);d.open=true}});document.querySelectorAll('#t2 details').forEach(d=>d.open=true);document.querySelectorAll('section').forEach(x=>x.style.contentVisibility='visible');
              for(const [t] of [...document.querySelectorAll('.tema')].length?[...document.querySelectorAll('.tema')].map(b=>[b.dataset.tema]):(aba(6),[...document.querySelectorAll('.tema')].map(b=>[b.dataset.tema]))){document.documentElement.dataset.tema=t;await new Promise(r=>setTimeout(r,60));const vis=new Set();
                for(const l of document.querySelectorAll('.livro')){const w=document.createTreeWalker(l,4);while(w.nextNode()){const e=w.currentNode.parentElement;if(!w.currentNode.data.trim()||vis.has(e))continue;vis.add(e);let q=e,fundo=false;while(q&&q!==l){const g=getComputedStyle(q);if(g.backgroundImage!=='none'||!/, 0\\)$|transparent/.test(g.backgroundColor)){fundo=true;break}q=q.parentElement}
                  if(!fundo&&lum(cor(e))>.4){const k=t+' '+e.tagName+'.'+e.className;ruins[k]=(ruins[k]||0)+1}}}
                ruins._n=(ruins._n||0)+vis.size}return ruins}""")
            confere('pergaminho: textos e títulos escuros em todos os temas', len(c) == 1 and c['_n'] > 500, dict(list(c.items())[:12]))
        p.close()
    b.close()
print('OK · tema Livro, pastas e campanhas, formatação e abertura' if not falhas else f'{len(falhas)} falha(s)')
if falhas: raise SystemExit(1)
