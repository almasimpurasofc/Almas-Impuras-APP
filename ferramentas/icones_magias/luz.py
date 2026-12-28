"""Ícones das magias em traço de luz: símbolo desenhado por linhas acesas sobre uma placa escura de couro e pedra.
   python luz.py <pasta> <tamanho> [ids…]   (numpy, scipy, scikit-image, shapely, pillow, svgelements)
   Quadro de -1 a 1, y para cima. Cada desenho é uma lista de camadas; a de cima apaga a de baixo dentro da sua forma."""
import sys, os, math, re, unicodedata
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, MultiPolygon, Point
from shapely.ops import unary_union
from shapely.affinity import rotate, translate, scale
from scipy.ndimage import gaussian_filter as G, map_coordinates
from scipy.interpolate import splprep, splev, PchipInterpolator
from scipy.spatial import cKDTree
from skimage.measure import find_contours
from PIL import Image, ImageDraw, ImageFont
M = {}
idm = lambda n: re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', n).encode('ascii', 'ignore').decode().lower()).strip('-')
def magia(nome, cor, num=''):
    def d(f): M[idm(nome)] = (f, nome, cor, num); return f
    return d
hexa = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
# cor: borda do traço, corpo, miolo, preenchimento
COR = {'Fogo': ('#c81800', '#ff6a10', '#ffe9a0', '#a01c00'), 'Água': ('#0868b8', '#38b4f4', '#eafcff', '#0a4a80'), 'Eletricidade': ('#3420d0', '#6f74ff', '#f0f0ff', '#2a1c90'), 'Trevas': ('#6a08b0', '#b43cf8', '#fbe4ff', '#3c0870'),
       'Terra': ('#8a4a08', '#e09a34', '#fff0c8', '#5a300a'), 'Luz': ('#b87808', '#ffd048', '#fffbe0', '#7a5208'), 'Ar': ('#0c8878', '#5ce8d0', '#effffa', '#0c564e'),
       'Sangue': ('#a00014', '#ff2438', '#ffe0d8', '#6c0010'), 'Natureza': ('#1c8010', '#6cdc3c', '#f4ffe0', '#1c5c10'), 'Névoa': ('#6a78a8', '#b8c8ee', '#ffffff', '#3c4660'), 'Vários': ('#8a7450', '#e8d4a8', '#fffdf4', '#5a4a30')}
# ---------- traços
def curva(p, n=120, fecha=False, s=0):
    p = np.array(p, float); p = np.vstack([p, p[:1]]) if fecha else p; t, _ = splprep(p.T, s=s, per=fecha, k=min(3, len(p) - 1)); return np.stack(splev(np.linspace(0, 1, n), t), 1)
def passo(p, d=.004):
    p = np.asarray(p, float); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = np.linspace(0, l[-1], max(2, int(l[-1] / d))); return np.stack([np.interp(t, l, p[:, i]) for i in (0, 1)], 1)
class Camada:
    def __init__(s, apaga=True, forca=1.0, enche=.26, cor=None): s.cor = cor; s.p, s.w, s.f, s.apaga, s.forca, s.enche, s.some = [], [], [], apaga, forca, enche, None
    def linha(s, p, w=.017, pontas=0.0, forca=1.0):
        """Traço com largura w; pontas = quanto afina no começo e no fim (0 a 1, ou par)."""
        p = passo(p); a, b = pontas if isinstance(pontas, tuple) else (pontas, pontas); t = np.linspace(0, 1, len(p)); k = np.minimum(1, np.minimum(t / max(a, 1e-6), (1 - t) / max(b, 1e-6))) if a or b else np.ones(len(p)); k = np.maximum(.12, np.sin(np.clip(k, 0, 1) * np.pi / 2)); s.p.append(p); s.w.append(np.c_[w * k, np.full(len(p), forca) * (.35 + .65 * k)]); return s
    def forma(s, g, w=.017, cheio=True, contorno=True):
        for q in getattr(g, 'geoms', [g]):
            if q.is_empty: continue
            if cheio: s.f.append(q)
            if contorno: [s.linha(np.array(r.coords), w) for r in [q.exterior, *q.interiors]]
        return s
    def polig(s, p, w=.017, **k): return s.forma(Polygon(p).buffer(0), w, **k)
def bez(d, n=26):
    """Caminho SVG (só M, C, L, Z) em pontos, com y para cima."""
    v = [float(q) for q in re.findall(r'-?\d*\.?\d+', d)]; c = re.findall('[MCL]', d); o = [np.array(v[:2])]; i = 2; u = np.linspace(0, 1, n)[1:, None]
    for k in c[1:]:
        if k == 'L': o.append(np.array(v[i:i + 2])); i += 2; continue
        a, b, e = np.array(v[i:i + 6]).reshape(3, 2); p = o[-1]; o += list((1 - u) ** 3 * p + 3 * u * (1 - u) ** 2 * a + 3 * u * u * (1 - u) * b + u ** 3 * e); i += 6
    return np.array(o)
def lisa(g, r): return g.buffer(r, quad_segs=24).buffer(-2 * r, quad_segs=24).buffer(r, quad_segs=24)
def lingua(eixo, larg, n=70, bico=1.0, pico=.24):
    """Língua (de fogo, pano, névoa): eixo curvo, mais larga perto da base e fina na ponta."""
    c = curva(eixo, n); t = np.linspace(0, 1, n); T = np.gradient(c, axis=0); T /= np.hypot(*T.T)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]; w = larg * PchipInterpolator([0, pico, .6, 1], [.55, 1, .52, 0])(t) ** bico; return Polygon(np.vstack([c + N * w[:, None], (c - N * w[:, None])[::-1]])).buffer(0)
def capsulas(segs, X, Y, liso=.02):
    """União suave de cápsulas cônicas: lista de cadeias [(x, y, r), …]."""
    D = np.full(X.shape, 9.)
    for cad in segs:
        d = np.full(X.shape, 9.)
        for (x0, y0, r0), (x1, y1, r1) in zip(cad, cad[1:]): u, v = x1 - x0, y1 - y0; t = np.clip(((X - x0) * u + (Y - y0) * v) / (u * u + v * v), 0, 1); d = np.minimum(d, np.hypot(X - x0 - u * t, Y - y0 - v * t) - r0 - (r1 - r0) * t)
        h = np.clip(.5 + .5 * (D - d) / liso, 0, 1); D = D * (1 - h) + d * h - liso * h * (1 - h)
    return D
def contorno(D, x, y): return unary_union([Polygon(np.c_[np.interp(c[:, 1], np.arange(len(x)), x), np.interp(c[:, 0], np.arange(len(y)), y)]).buffer(0) for c in find_contours(D, 0) if len(c) > 20])
def malha(n=700, m=1.35): x = np.linspace(-m, m, n); return x, x, *np.meshgrid(x, x)
def raio(a, b, seed, solta=.16, niv=6, galhos=2):
    """Descarga elétrica de a até b, com galhos: [(pontos, largura)]."""
    g = np.random.default_rng(seed); p = np.array([a, b], float); k = solta
    for _ in range(niv): m = (p[1:] + p[:-1]) / 2; d = np.diff(p, axis=0); m = m + np.c_[-d[:, 1], d[:, 0]] * g.uniform(-1, 1, (len(m), 1)) * k * 1.6 + d * g.uniform(-.12, .12, (len(m), 1)); q = np.empty((len(p) + len(m), 2)); q[::2], q[1::2] = p, m; p = q; k *= .92
    o = [(p, 1.0)]
    for _ in range(galhos): i = int(g.uniform(.2, .75) * len(p)); d = p[min(len(p) - 1, i + 9)] - p[i]; r = g.choice((-1, 1)) * g.uniform(.5, .95); d = np.array([d[0] * math.cos(r) - d[1] * math.sin(r), d[0] * math.sin(r) + d[1] * math.cos(r)]); d *= g.uniform(.14, .30) / (np.hypot(*d) + 1e-9); o += [(q, w * .55) for q, w in raio(p[i], p[i] + d, int(g.integers(9999)), solta, niv - 2, 0)]
    return o
# ---------- pintura
def ruido(n, esc, seed): g = np.random.default_rng(seed); s = max(3, int(esc)); a = g.standard_normal((s + 3, s + 3)); y, x = np.mgrid[0:s:n * 1j, 0:s:n * 1j]; return map_coordinates(a, [y + 1, x + 1], order=3, mode='wrap')
def fbm(n, esc, seed, oit=6, q=.55): return sum(ruido(n, esc * 2 ** i, seed + i) * q ** i for i in range(oit)) if esc * 2 ** (oit - 1) < n else fbm(n, esc, seed, oit - 1, q)
def placa(n, seed=3):
    """Couro velho sobre pedra: altura e cor, para receber a luz do símbolo."""
    a = fbm(n, 3, seed); b = fbm(n, 9, seed + 20); v = 1 - np.abs(fbm(n, 5, seed + 40)); poro = fbm(n, 60, seed + 60, 3); r = np.clip(v - .82, 0, .18) / .18; h = a * .35 + b * .20 + poro * .055 - G(r, n * .002) * .30; t = np.clip(.5 + a * .22 + b * .16, 0, 1)[..., None]; c = hexa('#1c120d') * (1 - t) + hexa('#5a4234') * t; return h, c * (1 - .55 * r[..., None]) * (1 + .22 * poro[..., None])
def fonte():
    """Cinzel do livro (woff2) em ttf, para o numeral."""
    from fontTools.ttLib import TTFont; import tempfile, glob; o = os.path.join(tempfile.gettempdir(), 'cinzel-icones.ttf')
    if not os.path.exists(o): f = TTFont(sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../fontes/livro/Cinzel*.woff2')))[0]); f.flavor = None; f.save(o)
    return o
def pinta(cam, cor, n=1024, seed=3, num='', esc_=.90):
    y, x = np.mgrid[1.06:-1.06:n * 1j, -1.06:1.06:n * 1j]; x, y = x / esc_, y / esc_; px = np.c_[x.ravel(), y.ravel()]; g = {}; tr = fbm(n, 5, seed + 90); D = lambda r: [tuple(z) for z in np.c_[(np.array(r.coords)[:, 0] * esc_ + 1.06) / 2.12 * n, (1.06 - np.array(r.coords)[:, 1] * esc_) / 2.12 * n]]
    for k in cam:
        m = np.zeros((n, n)); som = k.some(x, y) if k.some else 1
        for q in k.f: im = Image.new('L', (n, n)); d = ImageDraw.Draw(im); d.polygon(D(q.exterior), fill=255); [d.polygon(D(r), fill=0) for r in q.interiors]; m = np.maximum(m, np.asarray(im) / 255.)
        if k.apaga and k.f:
            a = 1 - np.clip(G(m, n * .003) * 1.6, 0, 1) * som
            for z in g.values():
                for u in z: u *= a
        luz, mio, che = g.setdefault(k.cor or cor, [np.zeros((n, n)) for _ in range(3)])
        if k.p:
            P, w = np.vstack(k.p), np.vstack(k.w); d, i = cKDTree(P).query(px, k=5, distance_upper_bound=.09, workers=1); ok = np.isfinite(d); i = np.where(ok, i, 0); e = np.where(ok, d - w[i, 0], 9.); j = e.argmin(1); l_ = np.arange(len(e)); e = e[l_, j]; f = w[i[l_, j], 1]; ww = w[i[l_, j], 0]; e = (e + .0030 * tr.ravel()).reshape(n, n); f, ww = f.reshape(n, n) * som * k.forca, ww.reshape(n, n); s = max(.0035, .9 / n)
            np.maximum(luz, np.clip(.5 - e / s / 2, 0, 1) * f, out=luz); np.maximum(mio, np.clip(.5 - (e + ww * .42) / (ww * .55 + 1e-6), 0, 1) * f, out=mio)
        if k.enche and k.f: b = 1 - np.clip(G(m, n * .022), 0, 1); np.maximum(che, m * k.enche * k.forca * (.45 + 1.9 * b) * np.clip(1 + .40 * tr, .3, 2) * som, out=che)
    x, y = x * esc_, y * esc_; h, base = placa(n, seed); q4 = lambda a, s_: np.repeat(np.repeat(G(a[::4, ::4], s_ / 4), 4, 0), 4, 1) if n % 4 == 0 and s_ > 16 else G(a, s_); hs = {c: G(q4(v[0] + v[2] * .55, n * .050), 2) + G(q4(v[0] + v[2] * .55, n * .11), 2) * 1.25 for c, v in g.items()}; hl = sum(hs.values()); cs = {c: [hexa(q) for q in COR[c]] for c in g}; luz, mio, che = (sum(v[i] for v in g.values()) for i in range(3))
    gy, gx = np.gradient(G(h, n * .0012)); esc = n / 14; ly, lx = np.gradient(hl); q = np.hypot(lx, ly) + 1e-4; rel = -(gx * lx + gy * ly) / q * esc; topo = (gx * -.5 + gy * -.8) * -esc
    I = base * np.clip(.80 + topo * .9, .1, 2.4)[..., None] * .95; rr = np.clip(1 + rel * 1.5, .15, 2.6)
    for c, z in hs.items(): I = I + (base * 3.4 + .016) * (cs[c][1] * .75 + cs[c][0] * .5) * (z * rr)[..., None] * 1.5
    v = np.maximum(np.abs(x), np.abs(y)); I = I * (1 - .62 * np.clip((v - .45) / .6, 0, 1) ** 1.6)[..., None]; I = I * (1 - .45 * np.clip(G((luz > .3) * 1., n * .012) * 2, 0, 1))[..., None]; I = I * (1 - np.clip(che * .9, 0, .7))[..., None]
    for c, (l, _, e) in g.items(): B, C, W, F = cs[c]; I = I + (F * .9 + B * .55 + C * .18) * (e * 1.7)[..., None] + (B * .75 + C * .60) * (G(l, n * .0055) * .55 + G(l, n * .015) * .50 + G(l, n * .035) * .38)[..., None]
    for c, (l, o, _) in g.items(): B, C, W, F = cs[c]; a = np.clip(l, 0, 1)[..., None]; I = I * (1 - a) + (B * .30 + C * 1.05) * a; b = (np.clip(o, 0, 1) ** 1.2)[..., None]; I = I * (1 - b) + (W * 1.25 + C * .10) * b; I = I + (C * .5 + W * .16) * G(o, n * .004)[..., None] * .55
    B, C, W, F = (hexa(c) for c in COR[cor])
    if num:
        f = ImageFont.truetype(fonte(), int(n * .21)); m = Image.new('L', (n, n)); ImageDraw.Draw(m).text((n * .905, n * .905), num, font=f, fill=255, anchor='rs', stroke_width=int(n * .006)); m = np.asarray(m) / 255.; s = np.clip(G(m, n * .010) * 2.4, 0, 1)[..., None]; I = I * (1 - .85 * s); yy = np.linspace(0, 1, n)[:, None, None]; t = np.clip((yy - .72) / .19, 0, 1); I = I * (1 - m[..., None]) + (hexa('#ffeeb4') * (1 - t) + hexa('#a8783a') * t) * m[..., None]
    # moldura e cantos
    r = .14; d = np.hypot(np.maximum(np.abs(x) - 1.0 + r, 0), np.maximum(np.abs(y) - 1.0 + r, 0)) - r; fio = np.exp(-((d + .030) / .009) ** 2)[..., None]; I = I * (1 - .75 * np.clip(1 + (d + .035) / .03, 0, 1))[..., None]; I = I + fio * (hexa('#7a5a34') * np.clip(.9 + .5 * y - .3 * x, .25, 1.6)[..., None] * .8 + (B + C) * .10); al = np.clip(.5 - d / (2.12 / n), 0, 1)
    I = I / (1 + .12 * I); s = np.where(I <= .0031308, I * 12.92, 1.055 * np.maximum(I, 1e-7) ** (1 / 2.4) - .055); return Image.fromarray((np.clip(np.dstack([s, al]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
import desenhos  # noqa: E402
