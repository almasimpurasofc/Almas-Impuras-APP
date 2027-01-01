"""Gera src/paginas.js: em que página do livro (número impresso) está cada classe, habilidade de classe, raça, origem,
talento, magia, perícia, condição, capítulo e tabela de equipamento. Lê o PDF "Almas Impuras 2e" (o do autor) e os nomes de src/dados.js.
Uso: python3 ferramentas/paginas_livro.py "caminho/do/Almas Impuras 2e.pdf"   (depois: python3 build.py)
Como lê o PDF (fontes conferidas no "Alta Qualidade"): títulos de capítulo em Cinzel Decorative 52 pt, nomes de raça e classe 40 pt,
seções em IM FELL English SC 15–21 pt, número de página em Cinzel Bold 11 pt; talentos em Crimson Pro negrito. Página impressa = página do PDF − 2
quando a página não tem número (aberturas e artes)."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
import pypdf

RAIZ = Path(__file__).resolve().parent.parent
pdf = pypdf.PdfReader(sys.argv[1])
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())

# o PDF feito pelo LibreOffice traz os nomes de verdade das fontes; o do Word, os dos subconjuntos
APELIDO_FONTE = {'IM_FELL_English_SC': 'SUB_53', 'CinzelDecorative-Bold': 'SUB_50', 'Cinzel-Bold': 'SUB_56', 'CrimsonPro-Bold': 'SUB_45-Bold'}
pags = []
for i, pg in enumerate(pdf.pages):
    runs = []
    def vis(text, cm, tm, fd, fs):
        t = text.strip()
        if t and fd:
            fonte = fd.get('/BaseFont').split('+')[-1]
            runs.append((APELIDO_FONTE.get(fonte, fonte), round(fs * (tm[0] if tm else 1), 1), t))
    try: pg.extract_text(visitor_text=vis)
    except Exception: pass
    num = next((int(t) for f, s, t in runs if 'SUB_56' in f and s == 11.0 and t.isdigit()), None)
    pags.append({'i': i + 1, 'n': num or (i + 1 - 2), 'runs': runs})

def titulos(p, minimo=12.5, maximo=99):
    return [t for f, s, t in p['runs'] if (('SUB_53' in f or 'SUB_50' in f) and minimo <= s <= maximo and len(t) > 1)]
# texto de cada página pelo pdftotext: algumas linhas (ex.: "Prancha Telúrica") não aparecem para o pypdf
linhas = [[l.strip() for l in subprocess.run(['pdftotext', '-f', str(i + 1), '-l', str(i + 1), sys.argv[1], '-'], capture_output=True, text=True).stdout.split('\n')] for i in range(len(pags))]
def acha(nome, de, ate, tit=None, negrito=False, exato=False):
    alvo = norm(nome)
    if not alvo: return None
    for p in pags[de - 1:ate]:                                   # 1) título exato
        partes = [t for f, s, t in p['runs'] if 'SUB_45' in f and 'Bold' in f] if negrito else (tit(p) if tit else titulos(p))
        if any(norm(t) == alvo for t in partes): return p['n']
    if not exato:
        for p in pags[de - 1:ate]:                               # 2) título quebrado em linhas ("Passo" + "Nebuloso")
            partes = [t for f, s, t in p['runs'] if 'SUB_45' in f and 'Bold' in f] if negrito else (tit(p) if tit else titulos(p))
            if negrito and alvo in norm(''.join(partes)): return p['n']
            ns = [norm(t) for t in partes]
            if any(''.join(ns[a:a + w]) == alvo for w in (2, 3) for a in range(len(ns))): return p['n']
    for p in pags[de - 1:ate]:                                   # 3) linha sozinha no texto da página (pdftotext)
        if any(norm(l) == alvo or norm(l.split('(')[0]) == alvo for l in linhas[p['i'] - 1] if l): return p['n']
    return None

# nomes do app (src/dados.js), lidos pelo Node
js = (RAIZ / 'src/dados.js').read_text(encoding='utf-8')
nomes = json.loads(subprocess.run(['node', '-e', '''const vm=require("vm"),fs=require("fs");const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(process.argv[1],"utf8")+";this.X={c:CLS.map(c=>[c.n,c.s.map(s=>s[0])]),r:SYS.r.e.map(e=>e.n),o:SYS.o.e.map(e=>e.n),t:SYS.t.e.map(e=>e.n),m:SP.map(s=>Array.isArray(s)?s[0]:s.n).filter(Boolean),k:SK.map(s=>s[0]),cb:CMB.map(c=>c.n)}",c);
console.log(JSON.stringify(c.X))''', str(RAIZ / 'src/dados.js')], capture_output=True, text=True, check=True).stdout)

def faixa(tam):  # páginas onde há títulos daquele tamanho (início de capítulo, raça, classe)
    return [p for p in pags if any(s == tam for f, s, t in p['runs'] if 'SUB_50' in f and len(t) > 1)]
cap = {}
for p in pags:
    for t in titulos(p, 50):
        cap.setdefault(t, p['n'])
ini = {t: next(p['i'] for p in pags if t in titulos(p, 50)) for t in cap}
def pdf_de(capitulo, padrao): return ini.get(capitulo, padrao)
c_ini, p_ini, e_ini, t_ini, m_ini, cb_ini = pdf_de('Classes', 26), pdf_de('Perícias', 66), pdf_de('Equipamentos', 70), pdf_de('Talentos', 80), pdf_de('Magias', 88), pdf_de('Combate', 104)
grande = lambda p: [''.join(titulos(p, 39, 45))]   # nome inteiro da página (Meio-Orc = 'Meio' + 'orc')

out = {'cap': cap, 'r': {}, 'o': {}, 'c': {}, 'h': {}, 't': {}, 'm': {}, 'k': {}, 'cond': {}, 'cb': {}, 'eq': {}}
for n in nomes['r']: out['r'][n] = acha(n, 10, c_ini, grande)
for n in nomes['o']: out['o'][n] = acha(n, 10, c_ini, lambda p: titulos(p, 14, 16))
inicio = {}
for n, secoes in nomes['c']:
    pg = acha(n, c_ini, p_ini, grande)
    out['c'][n] = pg
    if pg: inicio[n] = next(p['i'] for p in pags if p['n'] == pg)
ordem = sorted(inicio.items(), key=lambda x: x[1])
for k, (n, a) in enumerate(ordem):
    b = ordem[k + 1][1] - 1 if k + 1 < len(ordem) else p_ini - 1
    for s in dict(nomes['c'])[n]:
        v = acha(s, a, b, lambda p: titulos(p, 12.5, 25))
        if v: out['h'][n + '|' + s] = v
for n in nomes['t']: out['t'][n] = acha(n, t_ini, m_ini, negrito=True)
for n in nomes['m']: out['m'][n] = acha(n, m_ini + 1, cb_ini, lambda p: titulos(p, 14, 16))   # depois da Tabela 7–1
for n in nomes['k']: out['k'][n.split('|')[0]] = acha(n.split('|')[0], p_ini, e_ini, lambda p: titulos(p, 14, 16))
for n in ['Agarrado', 'Amedrontado', 'Atordoado', 'Caído', 'Cego', 'Confuso', 'Contido', 'Enfeitiçado', 'Envenenado', 'Exaustão', 'Incapacitado', 'Inconsciente', 'Invisível', 'Morrendo', 'Surpreso', 'Paralisado', 'Petrificado', 'Surdo']:
    v = acha(n, cb_ini, len(pags), lambda p: titulos(p, 14, 16))
    if v: out['cond'][n] = v
for n in nomes['cb']: out['cb'][n] = acha(n, cb_ini, len(pags), lambda p: titulos(p, 12.5, 30))
for k, t in [('armas', 'Armas'), ('armaduras', 'Armaduras'), ('itens', 'Itens Mundanos'), ('servicos', 'Serviços'), ('espacos', 'Espaços')]:
    out['eq'][k] = acha(t, e_ini, t_ini, lambda p: titulos(p, 15.5, 16.5))
for g in out.values():
    for k in [k for k, v in g.items() if v is None]: del g[k]
faltam = {g: [n for n in (nomes[g] if g in nomes and g != 'c' else [])] for g in []}
(RAIZ / 'src/paginas.js').write_text('/* Gerado por ferramentas/paginas_livro.py a partir do PDF do livro: página impressa de cada parte (não editar à mão). */\n'
    'const PAG=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print({g: len(v) for g, v in out.items()})
for g in ['r', 'o', 'c', 't', 'm']:
    lista = nomes[g] if g != 'c' else [n for n, _ in nomes['c']]
    sem = [n for n in lista if n not in out[g]]
    if sem: print('sem página', g, sem)
