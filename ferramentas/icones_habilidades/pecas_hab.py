"""Ícones das habilidades de classe e dos efeitos criados, no mesmo traço de luz das magias (pintura: ../icones_magias/luz.py).
   Quadro de -1 a 1, y para cima. Cada ícone é uma lista de peças: P (coisas) e Luz (o que brilha); a última fica por cima e apaga a de baixo.
   Ferramentas de forma (curva, caps, tr, lingua, gota…) vêm de ../icones_magias."""
import sys, os
sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icones_magias'))
import luz  # noqa: E402,F401  (primeiro: ele carrega as peças)
from pecas import *  # noqa: E402,F403
H = {}   # id: (desenho, nome, cor)
E_ = {}  # tipo de efeito criado: (desenho(cor), nome)
luz.COR.update({'Vida': luz.COR['Natureza'], 'Criação': ('#98106e', '#f45ec8', '#ffe8f8', '#6c0c50'), 'Veneno': ('#4c8000', '#a8e020', '#fbffd8', '#2e5000'), 'Neutro': ('#7a6a50', '#dccba6', '#fffdf4', '#4c4230')})
def efeito(id_, nome):
    def d(f): E_[id_] = (f, nome); return f
    return d
def icone(id_, nome, cor):
    def d(f): H[id_] = (f, nome, cor); return f
    return d
class P:
    """Coisa sólida: contorno, riscos finos por dentro e pouco enchimento. Só g, riscos, mat 'preto' com sombra=0 (vão escuro) valem no traço; b, telhado, alto e tom sobraram do relevo."""
    def __init__(s, g, mat='ouro', b=.05, riscos=(), rw=.012, telhado=False, alto=1.0, sombra=1.0, tom=0.0): s.g, s.mat, s.b, s.r, s.rw, s.t, s.a, s.s, s.tom = g if hasattr(g, 'geom_type') else Polygon(g).buffer(0), mat, b, [np.asarray(r, float) for r in riscos], rw, telhado, alto, sombra, tom
class Luz:
    """O que brilha: forma ou linhas (pontos, largura)."""
    def __init__(s, g=None, cor='Fogo', linhas=(), b=.09, halo=1.0, w=.02, forca=1.0): s.g = None if g is None else g if hasattr(g, 'geom_type') else Polygon(g).buffer(0); s.cor, s.l, s.b, s.halo, s.w, s.f = cor, [np.asarray(q, float) for q in linhas], b, halo, w, forca
def mov(L, g=0, e=1.0, d=(0, 0), v=1):
    """Gira, escala e leva um grupo de peças."""
    o = []
    for q in L:
        z = object.__new__(type(q)); z.__dict__.update(q.__dict__); z.g = None if q.g is None else tr(q.g, g, e, d, v); z.b = q.b * e
        if isinstance(q, P): z.r = [tr(r, g, e, d, v) for r in q.r]; z.rw = q.rw * e
        else: z.l = [tr(r, g, e, d, v) for r in q.l]; z.w = q.w * e
        o.append(z)
    return o
uniao = lambda *g: unary_union([q if hasattr(q, 'geom_type') else Polygon(q).buffer(0) for q in g])
disco = lambda x, y, r, ry=None: elipse((x, y), r, ry or r)
def pinta_h(pecas, cor, n=1024, seed=3, cinza=False):
    """As peças viram camadas de traço de luz, como as magias (pedido do dono, 2026-12-28): contorno aceso, sulcos finos e pouco enchimento, tudo na
    cor do ícone; só o que brilha em outro elemento (Luz com outra cor) leva a cor dele."""
    cam = []
    for q in pecas:
        if isinstance(q, Luz):
            outra = None if q.cor in (cor, 'Neutro') else q.cor; c = Camada(q.f > .6, 1.0 if q.f > .6 else .55, .55 if q.b > .03 else .30, outra)
            if q.g is not None: c.forma(simples(q.g), .0150 if area(q.g) > .03 else .0110, contorno=q.f > .6)
            for l in q.l: c.linha(l, min(.0165, max(.009, q.w * .36)), .15)
            cam.append(c); continue
        a = area(q.g); fino = a < .035; escuro = q.mat == 'preto' and not q.s; c = Camada(True, 1.0, .10 if escuro else .30 if a < .5 else .24)
        c.forma(simples(q.g), .0110 if fino else .0165)
        for l in q.r: c.linha(l, .0070 if fino else .0088, .12, .85)
        cam.append(c)
    return luz.pinta(cam, cor, n, seed)
area = lambda g: g.area
simples = lambda g: g.simplify(.0015)
