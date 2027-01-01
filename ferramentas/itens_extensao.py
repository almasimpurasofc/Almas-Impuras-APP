"""Leva os ícones dos itens para a extensão do Owlbear (e, por ela, para o mapa): janela Equipamentos do token.
   python3 ferramentas/itens_extensao.py ../almas-impuras-owlbear
Grava public/itens/<id>.webp (112 px) e src/itens-ico.js, com a MESMA conta de `acha` de src/itens.js (o texto dela é copiado daqui).
Rodar de novo quando mudar um ícone, a lista de mundanos ou as palavras de src/itens.js."""
import os, re, subprocess, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); ext = sys.argv[1]; le = lambda n: open('src/' + n, encoding='utf-8').read()
it = le('itens.js')
def trecho(a, b): i = it.index(a); return it[i:it.index(b, i)]
pal = trecho('  const PAL=[[', '  // pedaço do nome'); ofi = trecho('  const OFI=', '  function acha('); acha = trecho('  function acha(', '  // sem internet e com a imagem')
dados = subprocess.run(['node', '-e', '''const fs=require('fs'),le=n=>fs.readFileSync('src/'+n,'utf8');
const [I,I3,M]=new Function(le('itens-icones.js')+le('itens-3d.js')+le('mundanos.js')+';return [Object.keys(ICONES),ICO3,MUNDANOS]')();
const limpa=n=>String(n||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),m={};
for(const [,L] of M)for(const r of L)m[limpa(r[0])]=r[3];
console.log("const ICN='"+I.join(' ')+"'.split(' '),ICO3='"+I3.join(' ')+"'.split(' ');\\nconst MUN=new Map(Object.entries("+JSON.stringify(m)+"));")'''], capture_output=True, text=True, check=True).stdout
js = '''/* GERADO por ferramentas/itens_extensao.py do APP: ícone de cada item pelo nome, com a mesma conta da ficha (src/itens.js). Não editar à mão. */
const semAc=s=>String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase(),limpa=n=>semAc(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
''' + dados + '''const I3=new Set(ICO3),IN=new Set(ICN),temI=a=>!!a&&typeof a==='string'&&(I3.has(a)||IN.has(a)),mun=()=>({n:MUN});
''' + pal + '''  const POR=eq=>(POR.l||=[ICN.slice(),[...new Set([...ICN,...ICO3])]].map(l=>l.sort((a,b)=>b.length-a.length)))[+!!eq];
  const guarda=new Map();
''' + ofi.split('\n', 1)[0] + '\n' + trecho('  const LIV=', '\n') + '\n' + acha.replace('Object.hasOwn(ICONES,n)', 'IN.has(n)') + '''/* k = 'arm' | 'arv' | 'eq'; r = linha da ficha. Só ícones que têm imagem */
export const icoItem=(k,r)=>{const a=acha(k,r||{});return I3.has(a)?a:'bau'};
export const icoBom=a=>I3.has(a)?a:'bau';
'''
assert 'ICONES' not in js; open(ext + '/src/itens-ico.js', 'w', encoding='utf-8').write(js)
os.makedirs(ext + '/public/itens', exist_ok=True); n = 0
for f in sorted(os.listdir('itens')):
    if not f.endswith('.webp'): continue
    i = Image.open('itens/' + f).convert('RGBA'); i.thumbnail((112, 112), Image.LANCZOS); i.save(f'{ext}/public/itens/{f}', quality=78, method=6); n += os.path.getsize(f'{ext}/public/itens/{f}')
print(len(os.listdir(ext + '/public/itens')), 'ícones', n // 1024, 'KB')
