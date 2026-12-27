"""Mede cada ícone de src/itens-icones.js e grava o quadro (ICX) no fim do arquivo. Rodar ao mudar um desenho, antes do build.
   python3 ferramentas/icones_itens.py [folha.png]"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
f = Path('src/itens-icones.js'); t = f.read_text(); css = re.search(r'/\* tintas dos ícones \*/.*?/\* fim das tintas \*/', Path('src/itens.css').read_text(), re.S)
with sync_playwright() as pw:
    p = pw.chromium.launch(executable_path='/usr/bin/chromium').new_page(viewport={'width': 1240, 'height': 900})
    p.set_content('<style>body .it-q{display:grid;place-items:center;border-radius:14px;border:1px solid #a47a37;background:radial-gradient(circle at 50% 38%,#4b1722,#230a10 78%)}.it-q svg{width:80%;height:80%}body{margin:0;background:#120609;color:#eee;font:12px sans-serif}' + (css.group(0)) + '</style><div id=a style="display:grid;grid-template-columns:repeat(13,1fr);gap:8px;padding:8px;text-align:center"></div>')
    p.add_script_tag(content=t.replace('const ICONES', 'window.ICONES').replace('const ICX', 'window.ICX'))
    q = p.evaluate("""()=>{const r={};for(const k in ICONES){const [n,d,g]=ICONES[k],b=document.createElement('div');b.innerHTML=`<span class="it-q" style="width:86px;height:86px;margin:auto"><svg viewBox="-40 -40 128 128"><g><g transform="rotate(${g} 24 24)">${d}</g></g></svg></span>${n}`;a.append(b);
      const s=b.querySelector('svg'),m=new DOMMatrix().translate(24,24).rotate(g).translate(-24,-24);let X=[],Y=[];s.querySelectorAll('path').forEach(e=>{const c=e.getCTM().multiply?s.getCTM().inverse().multiply(e.getCTM()):m,L=e.getTotalLength(),w=/^t[a-z0-9]/.test(e.getAttribute('class'))&&!/^t[12]$/.test(e.getAttribute('class'))?1.2:.4;for(let i=0;i<=60;i++){const o=e.getPointAtLength(L*i/60).matrixTransform(c);X.push(o.x-w,o.x+w);Y.push(o.y-w,o.y+w)}});
      const x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y,l=Math.max(w,h)*1.03;r[k]=[x+w/2-l/2,y+h/2-l/2,l].map(v=>Math.round(v*10)/10);s.setAttribute('viewBox',`${r[k][0]} ${r[k][1]} ${l} ${l}`)}return r}""")
    if len(sys.argv) > 1: p.screenshot(path=sys.argv[1], full_page=True)
f.write_text(re.sub(r'const ICX=.*', lambda _: 'const ICX=' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) + ';', t)); print(len(q), 'ícones')
