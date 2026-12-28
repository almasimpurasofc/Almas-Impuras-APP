"""Ícones em emblema entalhado: tudo desenhado em 2D, forma por forma (nenhum modelo 3D por trás).
   Traço de giz claro na cor do elemento, pontas afiadas, vãos entre as peças, couro tingido com riscos na diagonal.
   Quadro de -1 a 1, y para cima; o desenho cabe em ±.86. Cada ícone é uma função que devolve um E (camadas)."""
import math, numpy as np
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union
from shapely.affinity import rotate, translate, scale, affine_transform
from scipy.ndimage import gaussian_filter as G, distance_transform_edt, map_coordinates
from PIL import Image, ImageDraw
W = .052                       # largura do traço principal
# ---------------------------------------------------------------- cores: claro (traço), vivo (miolo das partes largas), brilho, couro
COR = {'Fogo': ('#fdcb8e', '#ee6a2c', '#ff5a18', '#3c1208'), 'Água': ('#c6f0fd', '#5fa9dc', '#2f9cf0', '#0b1f3a'), 'Terra': ('#fbd790', '#c98a3c', '#e08a28', '#3c2009'), 'Eletricidade': ('#dcd4fd', '#8a7ae8', '#6a58ff', '#18183a'), 'Ar': ('#bcf7e6', '#4fc0a4', '#28d0a8', '#0c2a23'),
       'Sangue': ('#f3a294', '#c0302c', '#f02828', '#320807'), 'Trevas': ('#ecb4ee', '#a44cb8', '#c040e8', '#240d2a'), 'Luz': ('#feeaa0', '#dc9c38', '#ffb428', '#3c230a'), 'Natureza': ('#dcfaae', '#74b83c', '#78e030', '#11280b'), 'Névoa': ('#dfe8f8', '#8e9fc4', '#8ea8e8', '#1c2230'),
       'Vários': ('#f4e4c0', '#b09468', '#d8b478', '#2e2418'), 'Criação': ('#fcbce2', '#d0489c', '#f850b8', '#330c26'), 'Veneno': ('#e4f890', '#8aac1c', '#a8e020', '#222c08'), 'Neutro': ('#f0e2c0', '#a89068', '#c8ac78', '#2a221a')}
COR['Vida'] = COR['Natureza']
hexa = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
V = lambda *p: np.array(p, float)
# ---------------------------------------------------------------- formas
def pol(p): g = Polygon(p); return g if g.is_valid else g.buffer(0)
def une(*g): return unary_union([z for q in g for z in (une_l(q))])
def une_l(q): return [une(*q)] if isinstance(q, (list, tuple)) else [q]
def gira(g, a, o=(0, 0)): return rotate(une(g), a, origin=o)
def leva(g, x=0, y=0, a=0, e=1.0, ey=None): """Escala, gira (graus, anti-horário) e leva."""; return translate(rotate(scale(une(g), e, e if ey is None else ey, origin=(0, 0)), a, origin=(0, 0)), x, y)
def esp(g): """Espelho na vertical (x → -x)."""; return scale(une(g), -1, 1, origin=(0, 0))
def par(g): return une(g, esp(g))
def cont(g, w=W): """Só o contorno, por dentro, com os cantos vivos."""; g = une(g); return g.difference(g.buffer(-w, join_style=2, mitre_limit=9))
def fora(g, r): return une(g).buffer(r, join_style=2, mitre_limit=3)
def curva(p, n=60, fecha=False):
    """Catmull-Rom centrípeta pelos pontos."""
    p = np.array(p, float); k = len(p); q = np.vstack([p[-1], p, p[:2]]) if fecha else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []; m = k if fecha else k - 1
    for i in range(m):
        a, b, c, d = q[i:i + 4]; t0 = 0; t1 = t0 + max(1e-6, np.hypot(*(b - a))) ** .5; t2 = t1 + max(1e-6, np.hypot(*(c - b))) ** .5; t3 = t2 + max(1e-6, np.hypot(*(d - c))) ** .5; t = np.linspace(t1, t2, max(4, n // m), endpoint=False)[:, None]
        A = (t1 - t) / t1 * a + t / t1 * b; B = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; C = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; D = (t2 - t) / t2 * A + t / t2 * B; F = (t3 - t) / (t3 - t1) * B + (t - t1) / (t3 - t1) * C; o.append((t2 - t) / (t2 - t1) * D + (t - t1) / (t2 - t1) * F)
    return np.vstack(o) if fecha else np.vstack([*o, p[-1:]])
def mista(*partes):
    """Contorno com trechos curvos e cantos vivos: cada parte é uma lista de pontos ('c', pts) = curva, senão reta."""
    return np.vstack([curva(q[1], 40) if q[0] == 'c' else np.array(q, float) for q in partes])
def pincel(p, w=W, a=.0, b=.0, liso=True, pico=None, mi=.0):
    """Pincelada que afina: a/b = parte do comprimento que afina no começo e no fim (0 = corte reto); pico = onde é mais larga (vírgula)."""
    p = curva(p, 90) if liso and len(p) > 2 else np.array(p, float); p = p if liso or len(p) > 2 else p
    if not liso or len(p) < 4: q = [p[0]]; [q.extend(p[i] + (p[i + 1] - p[i]) * t for t in np.linspace(0, 1, 13)[1:]) for i in range(len(p) - 1)]; p = np.array(q)
    d = np.diff(p, axis=0); l = np.hypot(*d.T); d = d / l[:, None]; s = np.r_[0, np.cumsum(l)] / l.sum(); n1 = np.c_[-d[:, 1], d[:, 0]]; n = np.vstack([n1[:1], (n1[1:] + n1[:-1]) / 2, n1[-1:]]); k = (n ** 2).sum(1); n = n / np.maximum(k, .22)[:, None]
    if pico is not None: f = np.where(s < pico, np.sin(np.clip(s / pico, 0, 1) * np.pi / 2), np.cos(np.clip((s - pico) / (1 - pico), 0, 1) * np.pi / 2) ** .8)
    else: f = np.clip(np.minimum(s / a if a else np.ones(len(s)), (1 - s) / b if b else np.ones(len(s))), 0, 1) ** .85
    h = n * (w / 2 * np.maximum(f, mi))[:, None]; g = Polygon(np.vstack([p + h, (p - h)[::-1]])); return g if g.is_valid else unary_union([Polygon([p[i] + h[i], p[i + 1] + h[i + 1], p[i + 1] - h[i + 1], p[i] - h[i]]).buffer(1e-4) for i in range(len(p) - 1)])
def reta(a, b, w=W * .7, pa=0, pb=0): return pincel([a, b], w, pa, pb, False)
def elipse(x=0, y=0, rx=.5, ry=None, a0=0, a1=360, n=120): t = np.radians(np.linspace(a0, a1, n)); return np.c_[x + rx * np.cos(t), y + (ry or rx) * np.sin(t)]
def disco(x=0, y=0, r=.3, ry=None): return Polygon(elipse(x, y, r, ry)[:-1])
def anel(x=0, y=0, r=.5, w=W, ry=None): return cont(disco(x, y, r, ry), w)
def arco(x, y, r, a0, a1, w=W, ry=None, a=.35, b=.35, giro=0): return gira(pincel(elipse(x, y, r, ry, a0, a1, 70), w, a, b, False), giro, (x, y))
def lua(x, y, r, a=0, g=.34): """Crescente com a barriga para o ângulo a."""; return leva(disco(0, 0, 1).difference(disco(-g, 0, 1 - g * .32)), x, y, a, r)
def losango(x, y, rx, ry=None, a=0): ry = ry or rx * 1.6; return leva(pol([(0, ry), (rx, 0), (0, -ry), (-rx, 0)]), x, y, a)
def estrela(x, y, r, n=4, m=.24, a=0, ry=None):
    """Estrela de pontas afiadas, lados côncavos quando n = 4."""
    t = np.radians(90 + np.arange(2 * n) * 180 / n); R = np.where(np.arange(2 * n) % 2 == 0, r, r * m); p = np.c_[np.cos(t) * R, np.sin(t) * R * ((ry or r) / r)]
    if n == 4: p = np.vstack([np.array([(1 - s) ** 2 * p[i] + 2 * s * (1 - s) * p[i + 1] * .9 + s * s * p[(i + 2) % 8] for s in np.linspace(0, 1, 14)[:-1]]) for i in range(0, 8, 2)])
    return leva(pol(p), x, y, a)
def folha(x, y, L, a=0, l=.30, cheia=False, w=W * .72, cabo=.18):
    """Folha com nervura: x, y = base; a = para onde aponta (graus)."""
    t = np.linspace(0, 1, 30); f = np.sin(np.pi * t ** .80) ** .9 * l; g = pol(np.vstack([np.c_[t, f], np.c_[t, -f][::-1]])); n = [pincel([(-cabo, -.05), (.3, .0), (.86, .0)], .055 / L * .72, 0, .6)] + [reta((q, 0), (q + .20, s * f[int(q * 29)] * .74), .040 / L * .7, 0, .7) for q in (.28, .50) for s in (1, -1)]
    return [leva(g, x, y, a, L), une(leva(cont(g, w / L), x, y, a, L), leva(n, x, y, a, L))]
def gota(x, y, r, a=0, e=1.5): t = np.linspace(0, 1, 40); q = curva([(0, 1.0 * e), (.34, .42), (.62, -.12), (.62, -.60), (.34, -.93), (0, -1.02)], 60); return leva(pol(np.vstack([q, (q * [-1, 1])[::-1]])), x, y, a, r)
def lasca(x, y, L, a=0, w=.30): """Estilhaço em vírgula: ponta para o ângulo a."""; q = [(1, 0), (.42, .5 * w), (-.1, .42 * w), (-1, -.10), (-.2, -.16 * w), (.12, -.62 * w), (.30, -.18 * w)]; return leva(pol(q), x, y, a, L)
def risco(x, y, L, a=0, w=W * .7): return leva(pincel([(-.5, -.03), (0, .025), (.5, -.0)], w / L, 0, 0, pico=.55), x, y, a, L)
def zigue(p, w=.16, q=None):
    """Raio cheio: ziguezague pelos pontos, largo no meio e agudo nas pontas."""
    p = np.array(p, float); n = len(p); d = np.diff(p, axis=0); d /= np.hypot(*d.T)[:, None]; N = np.c_[-d[:, 1], d[:, 0]]; L, R = [p[0]], []
    for i in range(1, n - 1):
        m = N[i - 1] + N[i]; m = m / max(.25, (m ** 2).sum() / 2) ; k = w * (.5 if q is None else q[i - 1]); L.append(p[i] + m * k * .5); R.append(p[i] - m * k * .5)
    return pol(np.vstack([L, p[-1:], R[::-1]]))
def voluta(p, w=.085): """Vento: pincelada longa que nasce fina, engorda na curva e afina dentro da espiral."""; return pincel(p, w, .62, .42, mi=.06)
def espiral(x, y, r, a, s=1, voltas=1.25, n=15, fim=.16): """Pontos de uma espiral que entra: começa em ângulo a, raio r; s = 1 anti-horária."""; t = np.linspace(0, 1, n); g = np.radians(a) + s * t * voltas * 2 * np.pi; R = r * (1 - (1 - fim) * t ** .9); return [(x + math.cos(q) * z, y + math.sin(q) * z) for q, z in zip(g, R)]
def raios(x, y, r0, r1, n=12, w=W * .8, vao=None, giro=0, alterna=.0): return une([pincel([(x + math.cos(a) * r0, y + math.sin(a) * r0), (x + math.cos(a) * (r1 - alterna * (i % 2)), y + math.sin(a) * (r1 - alterna * (i % 2)))], w, 0, .9, False) for i, a in enumerate(np.radians(giro + np.arange(n) * 360 / n)) if not (vao and vao[0] < math.degrees(a) % 360 < vao[1])])
CHAMA = [((0, -.02), (-.30, .10), (-.42, .40), (-.30, .74), (-.36, 1.02)), ((-.36, 1.02), (-.10, .92), (.02, .66)), ((.02, .66), (.10, 1.0), (-.02, 1.42)), ((-.02, 1.42), (.30, 1.16), (.36, .74)), ((.36, .74), (.44, .86), (.46, 1.06)), ((.46, 1.06), (.60, .72), (.50, .24), (.26, .02), (0, -.02))]
def chama(x, y, L, a=0, s=1, c=CHAMA): """Labareda de três pontas; x, y = pé."""; return leva(pol(np.vstack([curva(q, 18) for q in c])), x, y, a, L * s, L) if s == 1 else leva(esp(pol(np.vstack([curva(q, 18) for q in c]))), x, y, a, L)
LING = [((0, 0), (.16, .18), (.14, .44), (-.08, .70)), ((-.08, .70), (-.12, .98), (.16, 1.30)), ((.16, 1.30), (-.24, 1.22), (-.40, .92), (-.34, .62)), ((-.34, .62), (-.46, .70), (-.56, .90)), ((-.56, .90), (-.60, .50), (-.36, .24), (-.22, .04)), ((-.22, .04), (-.12, .10), (0, 0))]
def lingua(x, y, L, a=0, s=1): """Língua de fogo em S, farpada, como as que correm numa lâmina."""; g = pol(np.vstack([curva(q, 18) for q in LING])); return leva(g if s == 1 else esp(g), x, y, a, L)
# ---------------------------------------------------------------- armas (em pé, ponta para cima, pé em 0): (silhueta, traços)
def espada(L=1.5, l=.13, g=.30, cabo=.30, w=W * .86, vao=.022, guarda='asa', pomo='hex'):
    """Espada com faces: lâmina vazada, guarda em asa, cabo e pomo separados por vãos. 0 = pomo, L = ponta."""
    y0 = cabo + .12; h = l / 2; bl = pol([(-h, y0), (-h, L - l * 1.9), (-h * 1.42, L - l * 1.55), (0, L), (h * 1.42, L - l * 1.55), (h, L - l * 1.9), (h, y0)]); G_ = pol(np.vstack([curva([(0, y0 - .10), (g * .45, y0 - .085), (g, y0 - .15)], 14), curva([(g, y0 - .15), (g * .90, y0 + .015), (g * .62, y0 + .012), (h * 1.5, y0 + .02), (0, y0 + .05)], 20)])); G_ = par(G_) if guarda == 'asa' else par(pol([(0, y0 - .09), (g, y0 - .09), (g * .92, y0 + .01), (0, y0 + .01)]))
    c = box(-l * .27, .11, l * .27, y0 - .085); P = pol([(math.cos(a) * l * .62, .045 + math.sin(a) * l * .62) for a in np.radians(np.arange(6) * 60 + 30)]) if pomo == 'hex' else losango(0, .05, l * .55, l * .8); corpo = une(bl, G_, c, P)
    return corpo, une(cont(bl.difference(fora(G_, vao)), w), cont(G_, w * .8), cont(c.difference(fora(P, .012)).difference(fora(G_, .012)), w * .62), cont(P, w * .8))
def adaga(L=1.05, l=.20, g=.23, cabo=.24, w=W * .8, vao=.030):
    """Adaga de duas faces: metade cheia, metade vazada."""
    y0 = cabo + .14; h = l / 2; bl = pol([(-h, y0 + .02), (-h * .55, y0 + .07), (0, y0 + .03), (h * .55, y0 + .07), (h, y0 + .02), (0, L)]); G_ = par(pol([(0, y0 - .10), (g * .5, y0 - .075), (g * 1.08, y0 - .12), (g * .92, y0 - .0), (g * .4, y0 - .015), (0, y0 - .01)])); c = pol([(-l * .15, .13), (l * .15, .13), (l * .27, y0 - .09), (-l * .27, y0 - .09)]); P = losango(0, .08, l * .42, l * .62)
    return une(bl, G_, c, P), une(cont(bl, w), bl.intersection(box(-1, 0, -.004, 9)), une(G_, c).difference(fora(P, 0)), cont(P, w * .72))
def katana(L=1.9, l=.118, sori=.052, cabo=.27, w=W * .62):
    """Katana em pé, conferida com fotos: uma curva só do pomo à ponta (sori), fio do lado de fora (direita), dorso reto até a ponta, kissaki em diagonal, tsuba fina e cabo trançado. sori e cabo = partes do comprimento."""
    c = L * sori; R = (L * L / 4 + c * c) / (2 * c); th = 2 * math.asin(L / 2 / R); ox, oy = c - R, L / 2
    def P(s, d=0): a = -th / 2 + th * s; return (ox + (R + d) * math.cos(a), oy + (R + d) * math.sin(a))
    F = lambda s0, s1, d0, d1, n=60: [P(s, d) for s, d in zip(np.linspace(s0, s1, n), np.linspace(d0, d1, n))]
    b = cabo + .030; k = 1 - .088; a, z = l / 2, l * .40
    fio = F(b, k, a, z); ks = [P(k + (1 - k) * math.sin(q), -z + 2 * z * math.cos(q)) for q in np.linspace(0, math.pi / 2, 24)]; bl = pol(fio + ks[1:] + F(1, b, -z, -a))
    yok = LineString([P(k - .004, -z), P(k + .012, z * .82)]).buffer(w * .34, cap_style=2)
    hab = pol(F(b - .006, b + .040, a * .98, a * .98, 6) + F(b + .040, b - .006, -a * .98, -a * .98, 6))
    T = pol([P(cabo, l * 1.42), P(cabo + .009, l * 1.55), P(cabo + .022, l * 1.42), P(cabo + .022, -l * 1.42), P(cabo + .009, -l * 1.55), P(cabo, -l * 1.42)])
    h = l * .50; m = pol(F(.026, cabo - .008, h, h * 1.04, 30) + F(cabo - .008, .026, -h * 1.04, -h, 30)); p = pol(F(-.004, .016, h * .98, h * 1.10, 8) + F(.016, -.004, -h * 1.10, -h * .98, 8))
    q = np.linspace(.062, cabo - .040, 5); d = (q[1] - q[0]) * .40; los = [pol([P(s - d, 0), P(s, h * .52), P(s + d, 0), P(s, -h * .52)]) for s in q]
    return une(bl, T, m, p), une(cont(bl, w), yok.intersection(bl), hab, T, m.difference(une(los)), p)
def machado(L=1.5, r=.50, dois=True, w=W * .86, cabo=.080, bico=True):
    """Machado: cabo em pé, lâmina no alto."""
    y = L - r * .72; q = np.vstack([curva([(.05, y + .11), (r * .42, y + .16), (r * .80, y + r * .74)], 14), curva([(r * .80, y + r * .74), (r * 1.02, y + .02), (r * .80, y - r * .78)], 20), curva([(r * .80, y - r * .78), (r * .42, y - .18), (.05, y - .12)], 14)]); a = pol(q); A = par(a) if dois else une(a, pol([(-.04, y + .08), (-r * .52, y + .0), (-.04, y - .08)])); c = pol([(-cabo / 2, .02), (cabo / 2, .02), (cabo / 2, L - .12), (0, L + .04), (-cabo / 2, L - .12)]) if bico else box(-cabo / 2, .02, cabo / 2, L); fio = [pincel(curva([(r * .66 * s, y + r * .52), (r * .82 * s, y + .02), (r * .66 * s, y - r * .54)], 20), w * .55, .4, .4) for s in ((1, -1) if dois else (1,))]; P = losango(0, .05, .065, .085)
    return une(A, c, P), une(cont(A.difference(fora(c, .022)), w), fio, cont(c.difference(fora(P, .0)), w * .52), cont(P, w * .7), [reta((-cabo * .5, z), (cabo * .5, z + .06), w * .5) for z in (.20, .32, .44)])
def martelo(L=1.45, h=.36, l=.44, w=W * .86, cabo=.085):
    c = box(-cabo / 2, .02, cabo / 2, L - h * .5); y = L - h / 2; H = pol([(-l, y + h * .5), (-l * .78, y + h * .34), (l * .78, y + h * .34), (l, y + h * .5), (l, y - h * .5), (l * .78, y - h * .34), (-l * .78, y - h * .34), (-l, y - h * .5)]); P = losango(0, .05, .065, .085)
    return une(c, H, P), une(cont(H, w), [reta((s * l * .70, y + h * .30), (s * l * .70, y - h * .30), w * .7) for s in (1, -1)], cont(losango(0, y, h * .22, h * .27), w * .7), cont(c.difference(fora(H, .02)).difference(P), w * .52), cont(P, w * .7), [reta((-cabo * .5, z), (cabo * .5, z + .06), w * .5) for z in (.20, .32, .44)])
def flecha(L=1.6, p=.20, w=W * .86, penas=4, haste=.052):
    """Flecha: ponta em lança farpada, penas em riscos."""
    pt = pol([(0, L), (p * .62, L - p * 1.85), (p * .16, L - p * 1.42), (0, L - p * 1.62), (-p * .16, L - p * 1.42), (-p * .62, L - p * 1.85)]); h = box(-haste / 2, .10, haste / 2, L - p * 1.4); pn = [pol([(s * .045, z), (s * .20, z - .15), (s * .20, z - .07), (s * .045, z + .075)]) for z in .16 + np.arange(penas) * .125 for s in (1, -1)]; s_ = pol([(-.026, .30), (0, .34), (.026, .30), (.026, .06), (-.026, .06)])
    return une(pt, h, pn), une(cont(pt, w * .84), h.difference(fora(pt, -.01)), pn)
def lanca(L=1.8, p=.30, w=W * .86, haste=.055): pt = pol([(0, L), (p * .36, L - p * .95), (p * .13, L - p * 1.36), (-p * .13, L - p * 1.36), (-p * .36, L - p * .95)]); h = box(-haste / 2, 0, haste / 2, L - p * 1.38); a = par(pol([(0, L - p * 1.62), (p * .36, L - p * 1.38), (p * .30, L - p * 1.68), (0, L - p * 1.86)])); return une(pt, h, a), une(cont(pt, w * .84), reta((0, L - p * .3), (0, L - p * 1.1), w * .5, .5, .3), h.difference(fora(a, .012)), a)
ESC = [(0, 1.0), (.26, .82), (.52, .70), (.80, .66)]
def escudo(e=1.0): """Escudo de brasão de três pontas."""; d = np.vstack([curva(ESC, 16), curva([(.80, .66), (.76, .10), (.52, -.46), (0, -1.0)], 40)]); return leva(pol(np.vstack([d, (d * [-1, 1])[::-1][1:-1]])), 0, 0, 0, e)
def mao(aberta=True):
    """Palma direita aberta de frente, facetada (como entalhe). Cabe em ±.8; o pulso fica aberto embaixo."""
    p = [(-.25, -.92), (-.24, -.70), (-.44, -.44), (-.55, -.12), (-.72, .10), (-.80, .20), (-.68, .20), (-.52, .08), (-.36, -.12), (-.30, .02), (-.40, .46), (-.37, .62), (-.27, .65), (-.20, .54), (-.12, .16), (-.10, .20), (-.10, .66), (-.05, .80), (.05, .80), (.10, .68), (.10, .20), (.13, .17), (.23, .56), (.30, .66), (.39, .62), (.40, .50), (.31, .08), (.35, .06), (.50, .34), (.57, .40), (.64, .34), (.61, .22), (.44, -.24), (.40, -.50), (.24, -.74), (.23, -.92)]; return pol(p)
def mao_traco(w=W * .9): g = mao(); return cont(g, w).difference(box(-.20, -1.2, .19, -.80)).union(une(pincel([(-.36, -.12), (-.27, -.18), (-.20, -.30)], w * .7, 0, .8)))
# ---------------------------------------------------------------- camadas
class E:
    """Ícone: formas por cor. mais() acrescenta; poe() apaga o que está embaixo da silhueta (com vão) e acrescenta."""
    def __init__(s, *g): s.g, s.t, s.l = {}, [], []; [s.mais(q) for q in g]
    def mais(s, *g):
        cor = g[-1] if isinstance(g[-1], str) else None; g = une(*[q for q in g if not isinstance(q, str)]); s.g[cor] = s.g[cor].union(g) if cor in s.g else g; return s
    def corta(s, sil, vao=.030):
        q = fora(sil, vao)
        for k in s.g: s.g[k] = s.g[k].difference(q)
        s.t = [(a.difference(q), f, c) for a, f, c in s.t]; return s
    def poe(s, sil, tr=None, vao=.030, cor=None): s.corta(sil, vao); return s.mais(cont(sil) if tr is None else tr, *([cor] if cor else []))
    def arma(s, a, x=0, y=0, g=0, e=1.0, vao=.030, cor=None): """Arma pronta (silhueta, traços) levada ao lugar, de traço firme."""; s.l.append(leva(a[0], x, y, g, e)); return s.poe(leva(a[0], x, y, g, e), leva(a[1], x, y, g, e), vao, cor)
    def kata(s, x, y, g, L=1.9, vao=.034):
        """Katana no lugar, espelhada quando aponta para a esquerda (o fio fica sempre embaixo), de traço firme: sem o tremor do giz. Devolve a silhueta."""
        a = katana(L); a = tuple(leva(esp(q) if g > 0 else q, x, y, g) for q in a); s.l.append(a[0]); s.poe(a[0], a[1], vao); return a[0]
    def tinta(s, g, f=.5, cor=None): """Fundo tingido por dentro de uma forma."""; s.t.append((une(g), f, cor)); return s
# ---------------------------------------------------------------- pintura
def ruido(n, esc, seed): g = np.random.default_rng(seed); s = max(3, int(esc)); a = g.standard_normal((s + 3, s + 3)); y, x = np.mgrid[0:s:n * 1j, 0:s:n * 1j]; return map_coordinates(a, [y + 1, x + 1], order=3, mode='wrap')
def fbm(n, esc, seed, oit=5, q=.55): return sum(ruido(n, min(esc * 2 ** i, n * .9), seed + i) * q ** i for i in range(oit))
def riscado(n, seed):
    """Riscos finos do couro, na diagonal."""
    g = np.random.default_rng(seed); im = Image.new('L', (n, n)); d = ImageDraw.Draw(im)
    for _ in range(170):
        x, y = g.uniform(-.1, 1.1, 2) * n; a = math.radians(g.normal(38, 13)); L = g.exponential(.055) * n + .012 * n; q = g.normal(0, .06); d.line([(x, y), (x + math.cos(a) * L * .5, y - math.sin(a) * L * .5), (x + math.cos(a + q) * L, y - math.sin(a + q) * L)], fill=int(g.uniform(40, 215)), width=max(1, round(n / 620)))
    return G(np.asarray(im) / 255., n / 1900)
def rotate_(a, g, n):
    k = a.shape[0]; b = np.asarray(Image.fromarray(a.astype(np.float32)).rotate(g, Image.BILINEAR)); o = (k - n) // 2; return b[o:o + n, o:o + n]
def mascara(g, n):
    k = 2; im = Image.new('L', (n * k, n * k)); d = ImageDraw.Draw(im); f = lambda r: [tuple(z) for z in np.c_[(np.array(r.coords)[:, 0] + 1) / 2 * n * k, (1 - np.array(r.coords)[:, 1]) / 2 * n * k]]
    for q in sorted((z for z in getattr(g, 'geoms', [g]) if z.geom_type == 'Polygon' and not z.is_empty), key=lambda z: -Polygon(z.exterior).area): d.polygon(f(q.exterior), fill=255); [d.polygon(f(r), fill=0) for r in q.interiors]
    return np.asarray(im.resize((n, n), Image.BOX)) / 255.
def pinta(e, cor, n=768, seed=3):
    B = max(384, n); n = B; u = 2 / n; y, x = np.mgrid[1:-1:n * 1j, -1:1:n * 1j]; C0 = [hexa(c) for c in COR[cor]]
    # couro: escuro, tingido, mais claro no meio
    a, b, gr = fbm(n, 3, seed), fbm(n, 14, seed + 9), np.random.default_rng(seed + 5).standard_normal((n, n)); gr = G(gr, n / 900) * 1.6; r = riscado(n, seed + 2); v = np.maximum(np.abs(x), np.abs(y)); q = np.hypot(x, y); vin = np.clip(1.10 - .36 * q ** 2, 0, 1) * (1 - .86 * np.clip((v - .74) / .27, 0, 1) ** 1.5); t = np.clip(1 + .20 * a + .20 * b + .15 * gr, .25, 2.2)
    fi = G(np.random.default_rng(seed + 6).standard_normal((n, n)), (n / 1100, n / 1100)); dg = rotate_(G(np.random.default_rng(seed + 7).standard_normal((n * 3 // 2, n * 3 // 2)), (n / 1300, n / 90)), 38, n); fi, dg = fi / fi.std(), dg / dg.std(); t = np.clip(1 + .20 * a + .16 * b + .20 * fi + .26 * dg, .18, 2.6)
    I = C0[3] * (t * vin * .50)[..., None] + (C0[3] * 1.5 + C0[1] * .13) * (r * vin * np.clip(.45 + .55 * a, .06, 1.4) * .95)[..., None]
    dx, dy = [G(np.random.default_rng(seed + 30 + i).standard_normal((n, n)), n * .011) for i in (0, 1)]; k = .0022 / dx.std(); fx, fy = [G(np.random.default_rng(seed + 40 + i).standard_normal((n, n)), n * .0030) for i in (0, 1)]; kf = .0008 / fx.std(); yy, xx = np.mgrid[0:n, 0:n].astype(float); fm = 1 - .92 * np.clip(G(mascara(fora(une(e.l), .02), n), n * .008), 0, 1) if e.l else 1; P = [yy + (dy * k + fy * kf) * fm / u, xx + (dx * k + fx * kf) * fm / u]
    giz = fbm(n, 70, seed + 60, 3, .9); giz /= giz.std(); po = np.clip(giz * .5 + gr * .5, -2.2, 2.2)
    for g, f, c in e.t: m = map_coordinates(mascara(g, n), P, order=1); c_ = [hexa(z) for z in COR[c or cor]]; I = I + (c_[3] * .85 + c_[1] * .085) * (m * f * t * (1 + .5 * r))[..., None]
    M = [(map_coordinates(mascara(g, n), P, order=1), [hexa(z) for z in COR[c or cor]]) for c, g in e.g.items() if not g.is_empty]
    for m, c in M: I = I * (1 - .55 * np.clip(G(m, n * .010) * 1.4, 0, 1))[..., None]
    for m, c in M: I = I + c[2] * ((G(m, n * .0050) * .15 + G(m, n * .013) * .13 + G(m, n * .05) * .055) * np.clip(1 + .22 * b + .16 * gr, .3, 2))[..., None]
    for m, c in M:
        d = distance_transform_edt(m > .5) * u; d = G(d, n * .0016); mi = np.clip((d - .030) / .034, 0, 1); mi = (mi * mi * (3 - 2 * mi)) * np.clip(.92 + .16 * giz, .35, 1.1); bo = np.clip(1 - d / .011, 0, 1); K = c[0] * (1 - mi)[..., None] + c[1] * 1.05 * mi[..., None]; K = K * (1 - .34 * bo)[..., None] + c[1] * (.34 * bo)[..., None]; K = K * np.clip(.96 + .10 * po, .5, 1.25)[..., None]; s = np.clip((-giz - 1.0) * .6, 0, .42)[..., None] * (1 - .5 * mi[..., None]); K = K * (1 - s) + c[1] * .9 * s; I = I * (1 - m[..., None]) + K * m[..., None]; I = I + (c[2] * .05 + c[0] * .05) * G(m, n * .0035)[..., None]
    I = np.clip(I, 0, 1) ** (1 / 2.2); return Image.fromarray((I * 255 + .5).astype(np.uint8), 'RGB')
H = {}
def icone(id_, nome='', cor='Luz'):
    def d(f): H[id_] = (f, nome, cor); return f
    return d
