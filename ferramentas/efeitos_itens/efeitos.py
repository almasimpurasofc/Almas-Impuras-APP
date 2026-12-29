"""Os 14 efeitos. Cada função devolve [(fundo, frente)] * N; o item fica no meio dos dois."""
from base import *
from PIL import Image, ImageDraw
FX = {}
def efeito(id, fps, *cores):
    """cores = paleta padrão, do escuro ao claro (5 paradas)"""
    def d(f): FX[id] = (f, fps, cores); return f
    return d
def pares(): return [(Cam(), Cam()) for _ in range(N)]
def tela(q=2): im = Image.new('L', (S * q, S * q), 0); return im, ImageDraw.Draw(im), lambda x, y: ((x + 1) * S * q / 2, (1 - y) * S * q / 2)
def arr(im): return np.asarray(im.resize((S, S), Image.LANCZOS), float) / 255
def rng(s): return np.random.default_rng(s)
def sobem(c, u, sem, n, r=(.012, .026), alto=2.2, lado=.12, forca=1., x=.95):
    """grãos que sobem e se apagam, cada um com o seu ritmo"""
    R = rng(sem); i = np.zeros((S, S))
    for j in range(n):
        x0, f, rr, k, a = R.uniform(-x, x), R.random(), R.uniform(*r), R.integers(1, 3), R.uniform(0, TAU); q = (u * k * .5 * 2 + f) % 1 if k == 1 else (u + f) % 1
        y = -1.05 + q * alto * R.uniform(.55, 1); ponto(i, x0 + lado * np.sin(a + q * TAU) * (.3 + q), y, rr * (1 - .4 * q), forca * np.sin(q * np.pi) ** .7 * R.uniform(.5, 1))
    c.luz(i, .5)

@efeito('chamas', 24, '#2a0502', '#a81c04', '#ff6410', '#ffc24a', '#fff6d8')
def chamas():
    out = pares(); n = Vivo(3, 1.1, 2, 9)
    def fonte(alt, sem, larg):
        r = campo(sem, 1.2, 2, 12)
        def f(w): return ss(-.86 + alt, -1.02, Y) * ss(.38, .72, um(pega(r, X + .15 * np.sin(w * TAU / N), np.full_like(X, w * .055 + 1)))) * ss(1.15, larg, np.abs(X))
        return f
    A = fluido(fonte(.16, 11, .75), sobe=2.1, gira=.55, esfria=.984, some=.0035, passos=3); B = fluido(fonte(.05, 23, .85), sobe=1.35, gira=.5, esfria=.966, some=.006, passos=3)
    sob = lambda q: nd.map_coordinates(q, [(1 - (Y * .87 + .05)) * S / 2 - .5, (X * .95 + 1) * S / 2 - .5], order=1, mode='nearest')
    for k in range(N):
        u = k / N; F, T = out[k]
        t = bl(sob(A[k]), .7) ** .85 * ss(1.15, .1, Y); F.luz(ss(1.35, .1, np.hypot(X, Y + .35)) * .34, .4, .5); F.sobre(sat(.08 + t * 1.12), ss(.07, .34, t))
        t = bl(sob(B[k]), .7) ** .85 * ss(.5, -.35, Y); T.sobre(sat(.12 + t * 1.08), ss(.16, .5, t) * .92); sobem(T, u, 5, 11, (.011, .02), 2.3, .16, 1.3)
    return out

def lasca(d, P, x, y, g, c, l, R, br):
    """cristal de gelo: três faces com tons próprios"""
    ux, uy = np.cos(g), np.sin(g); nx, ny = -uy, ux; m = R.uniform(-.25, .25) * l; b = np.array([x, y]); e, dd = b + [nx * l, ny * l], b - [nx * l, ny * l]
    pt = b + [ux * c + nx * m, uy * c + ny * m]; om = .74; o1, o2 = e + [ux * c * om * .8, uy * c * om * .8], dd + [ux * c * om * .74, uy * c * om * .74]; mi = b + [ux * c * om * .62 + nx * m, uy * c * om * .62 + ny * m]; bm = b + [nx * m, ny * m]
    for pol, t in (([e, o1, mi, bm], .62 + .2 * (nx * -.5 + ny * .6)), ([dd, o2, mi, bm], .62 - .2 * (nx * -.5 + ny * .6)), ([o1, pt, mi], .86), ([o2, pt, mi], .72)): d.polygon([P(*p) for p in pol], fill=int(255 * sat(t * br)))
    for a, z in ((bm, mi), (mi, pt), (o1, pt), (e, o1)): d.line([P(*a), P(*z)], fill=int(255 * min(1, br * 1.12)), width=round(3 * Z))
@efeito('gelo', 14, '#0a2440', '#2f78b8', '#86cdf5', '#d9f4ff', '#ffffff')
def gelo():
    out = pares()
    def moita(sem, L):
        R = rng(sem); im, d, P = tela(4); ma, dm, _ = tela(4); K = []
        for (x, y, g, ab, n, c) in L:
            for j in range(n): K.append((x + R.uniform(-.2, .2), y + R.uniform(-.05, .05), g + R.normal() * ab, c * R.uniform(.45, 1), R.uniform(.045, .085)))
        for q in sorted(K, key=lambda q: -q[3]): s = R.integers(1 << 30); b = R.uniform(.78, 1.08); lasca(d, P, *q, rng(s), b)
        a = np.asarray(im.resize((S, S), Image.LANCZOS), float) / 255; return a, ss(.02, .2, bl(a, .5))
    f, fa = moita(4, [(-1.05, 1.05, -.79, .42, 9, 1.0), (1.05, 1.05, -2.36, .42, 9, .95), (1.08, -1., 2.5, .4, 6, .9), (-1.08, -1., .65, .4, 6, .9), (0, 1.1, -1.57, .5, 7, .5)])
    t, ta = moita(9, [(-.95, -1.08, 1.0, .3, 6, .62), (.95, -1.08, 2.1, .3, 6, .66), (-.35, -1.1, 1.5, .3, 5, .36), (.35, -1.1, 1.6, .3, 5, .38)])
    ne = Vivo(60, 1.5, 1, 9); R = rng(2); gr = campo(77, .3, 20, 90)
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.75 * np.exp(-Rr ** 2 * 1.9) * (1 + .12 * np.sin(TAU * u)), .44, .8)
        faixa = lambda s: np.exp(-(((X * .8 + Y * .6 + s - u * 3.2 + 1.6) % 3.2 - 1.6) / .16) ** 2)
        F.sobre(sat(f * .86 + .02 + .3 * faixa(0)), fa * .96); T.luz(ss(.52, .95, ne(u, X * .7 + u * 0, Y * 1.5)) * ss(.0, -1.1, Y) * 1.1, .6, .95)
        T.sobre(sat(t + .3 * faixa(.8)), ta * .93); i = np.zeros((S, S))
        for j in range(13):
            q = (u * (1 + j % 2) + j * .377) % 1; ponto(i, R_(j, 1) * 1.9 - .95 + .07 * np.sin(TAU * (q + j * .3)), 1.08 - q * 2.2, .013 + .013 * R_(j, 2), .95)
        for j in range(6): q = (u + j / 6 + .1) % 1; e = np.exp(-((q - .5) / .09) ** 2); e > .02 and estrela(i, R_(j, 5) * 1.7 - .85, R_(j, 6) * 1.7 - .85, .3 * (.5 + .5 * e), e)
        T.luz(i, .72)
    return out
_t = rng(99).random((400, 12)); R_ = lambda j, c: _t[j % 400, c]

def raio(R, a, b, des, ram=0):
    """caminho quebrado de um raio, com ramos"""
    P = [np.array(a, float), np.array(b, float)]; w = des
    for _ in range(6):
        Q = [P[0]]
        for p, q in zip(P, P[1:]): d = q - p; Q += [(p + q) / 2 + np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-6) * R.normal() * w, q]
        P = Q; w *= .54
    L = [(np.array(P), 1. if ram == 0 else .45)]
    if ram < 2:
        for _ in range(3 if ram == 0 else 1):
            i = R.integers(8, len(P) - 12); d = P[min(i + 10, len(P) - 1)] - P[i]; g = R.choice([-1, 1]) * R.uniform(.4, .95); c, s = np.cos(g), np.sin(g); d = np.array([d[0] * c - d[1] * s, d[0] * s + d[1] * c]); d /= np.hypot(*d) + 1e-6; L += raio(R, P[i], P[i] + d * R.uniform(.35, .7), des * .45, ram + 1)
    return L
def risco(L, corta=1.):
    im, d, P = tela(3)
    for p, k in L:
        m = max(2, int(len(p) * corta))
        for j in range(m - 1): z = (1 - j / len(p) * .45) * k; d.line([P(*p[j]), P(*p[j + 1])], fill=int(255 * min(1, .35 + z)), width=max(1, round(Z * (5.4 * z))))
    return arr(im)
@efeito('raios', 24, '#0a0f3c', '#2a48d0', '#6aa4ff', '#cfe6ff', '#ffffff')
def raios():
    out = pares(); R = rng(21); nu = Vivo(40, 1.7, 1, 8)
    def cena(sem, cam, n, ang):
        R = rng(sem)
        for j in range(n):
            ini = int(j * N / n + R.integers(0, 3)); g = ang + j * 2.4 + R.normal() * .3; a = np.array([np.cos(g), np.sin(g)]) * 1.35; b = -a * R.uniform(.5, 1.) + R.normal(size=2) * .35; dur = R.integers(9, 13)
            A = raio(R, a, b, .17); B = [(p + R.normal(size=p.shape) * .006, q) for p, q in raio(rng(sem * 9 + j), a, b, .15)]
            for q in range(dur):
                c = out[(ini + q) % N][cam]; z = [.75, 1.25, .8, .35, 1., .7, .5, .36, .25, .17, .1, .06, .03][q]; r = risco(A if q < 4 else B, .55 if q == 0 else 1.); c.luz(z * (r * 2.6 + bl(r, 2.2) * 2.6 + bl(r, 7) * 3.2 + bl(r, 20) * 3.), .42, 1.)
    for k in range(N): u = k / N; F, T = out[k]; F.sobre(.12 + .34 * nu(u), .62 * ss(1.5, .2, Rr) * (.55 + .45 * nu(u, X + .4, Y))); F.luz(.3 * np.exp(-Rr ** 2 * 1.6), .4, .6)
    cena(5, 0, 6, .9); cena(8, 1, 4, 2.2)
    for k in range(N):
        i = np.zeros((S, S)); u = k / N
        for j in range(9): q = (u * 2 + R_(j, 0)) % 1; g = R_(j, 1) * TAU; ponto(i, np.cos(g) * (.25 + q * .85), np.sin(g) * (.25 + q * .85) - q * q * .25, .014, (1 - q) ** 1.5 * 1.3 * (q > .03))
        out[k][1].luz(i, .6)
    return out

@efeito('agua', 20, '#04203c', '#0c62a8', '#2f9ff0', '#a8e4ff', '#ffffff')
def agua():
    out = pares(); ca = [Vivo(s, 1.4, 2, 7) for s in (31, 47)]
    onda = lambda u, f, b, a: b + a * np.sin(X * 3.1 + TAU * u + f) + a * .55 * np.sin(X * 6.3 - TAU * 2 * u + f * 2) + a * .3 * np.sin(X * 10 + TAU * 3 * u + f)
    def corpo(c, w, u, x0, op, topo, fundo):
        d = w - Y; p = sat(d / 1.1); q = 1.9 + p; c1 = 1 - np.abs(ca[0](u, X * q + x0, Y * q * 1.35) + ca[1](u, X * q - x0, Y * q * 1.35 + .3) - 1); ct = ss(.62, 1., c1) ** 2.4
        inc = np.gradient(w, axis=1) * 26; v = topo + (fundo - topo) * p ** .7 + ct * .2 * (1 - p * .7) + .16 * np.exp(-d * 13) * (1 + inc); v += .5 * np.exp(-((d - .012) / .013) ** 2) * (.75 + .5 * inc)
        c.sobre(sat(v), ss(0, .016, d) * op)
        # luz que passa pela crista
        c.luz(.5 * np.exp(-((d - .05) / .05) ** 2) * ss(0, .02, d) * sat(.5 + inc), .6, .9)
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.4 * np.exp(-(X ** 2 + (Y + .2) ** 2) * 1.5), .42, .6)
        corpo(F, onda(u, 2.2, -.12, .055), u, .3, .8, .34, .13); corpo(F, onda(u, .6, -.36, .05), u, .9, .82, .44, .2); corpo(T, onda(u, 4., -.62, .045), u, 0, .7, .55, .3)
        i = np.zeros((S, S)); v = Cam()
        for j in range(12):                                  # bolhas
            q = (u * (1 + j % 2) + R_(j, 3)) % 1; r = .022 + .034 * R_(j, 4); x, y = R_(j, 5) * 1.8 - .9 + .04 * np.sin(TAU * (q * 2 + R_(j, 6))), -1.05 + q * (.55 if j % 3 else 1.); e = np.hypot(X - x, Y - y); k_ = np.sin(q * np.pi) ** .5
            i += k_ * (1.5 * np.exp(-((e - r) / .0085) ** 2) * (.55 + .45 * sat((Y - y - X + x) / r)) + .22 * ss(r, 0, e)); ponto(i, x - r * .36, y + r * .36, .011, 1. * k_)
        for j in range(8):                                   # gotas que saltam
            q = (u + R_(j, 7)) % 1; x = R_(j, 8) * 1.6 - .8 + (R_(j, 9) - .5) * q * .7; y = -.42 + 2.1 * (.55 + .5 * R_(j, 10)) * (q - q * q * 1.25); r = .014 + .015 * R_(j, 2)
            if y > -.5: e = np.hypot(X - x, (Y - y) * .85); i += 1.5 * ss(r, r * .35, e) + .9 * np.exp(-(((e - r * .8) / .008) ** 2))
        T.luz(i, .68)
    return out

@efeito('vento', 22, '#12363c', '#4b9c98', '#a5eadf', '#e2fff9', '#ffffff')
def vento():
    out = pares(); R = rng(14); fios = []
    for j in range(64): h = R.uniform(-1.05, 1.05); fios.append((h, .42 + .34 * abs(h + .1) + R.normal() * .09 + .16 * (h > .4), R.uniform(0, TAU), R.choice([1, 1, 2]), R.uniform(1.1, 3.4), R.uniform(.45, 1), R.uniform(.2, .34), R.uniform(-.16, .16)))
    po = [(R.uniform(-1, 1), R.uniform(.45, 1), R.uniform(0, TAU), R.integers(1, 3), R.uniform(.009, .018)) for _ in range(18)]
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.3 * np.exp(-Rr ** 2 * 1.5), .4, .6); L = [tela(3) for _ in range(2)]; pt = [np.zeros((S, S)) for _ in range(2)]
        for h, r, f, vz, c, fo, ac, inc in fios:
            g = np.linspace(0, c, 40); w = f - g + TAU * u * vz; x = np.cos(w) * r * (1 + .05 * np.sin(TAU * u + f)); y = h + np.sin(w) * r * ac + g * inc * .5 + .03 * np.sin(TAU * u + f * 3)
            for j in range(39):
                z = np.sin(w[j]); cam = 0 if z > 0 else 1; e = (1 - j / 39) ** 1.3 * min(1, j / 3 + .3) * fo; im, d, P = L[cam]
                d.line([P(x[j], y[j]), P(x[j + 1], y[j + 1])], fill=int(255 * min(1, e * (.95 if cam else .7))), width=max(1, round(Z * (11 * e * (1.15 - .35 * z)))))
        for h, r, f, vz, rr in po: w = f + TAU * u * vz; z = np.sin(w); ponto(pt[0 if z > 0 else 1], np.cos(w) * r, h + z * r * .25, rr, .9)
        for c, (im, d, P), i in ((F, L[0], pt[0]), (T, L[1], pt[1])): r = arr(im); c.luz(r * .95 + bl(r, 2.5) * 1. + bl(r, 9) * 1.5 + i, .46, .95)
    return out

def ico():
    p = (1 + 5 ** .5) / 2; V = np.array([[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]], float); V /= np.linalg.norm(V[0])
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    V = [v for v in V]; G = []; M = {}
    def me(a, b):
        q = (min(a, b), max(a, b))
        if q not in M: m = V[a] + V[b]; V.append(m / np.linalg.norm(m)); M[q] = len(V) - 1
        return M[q]
    for a, b, c in F: x, y, z = me(a, b), me(b, c), me(c, a); G += [(a, x, z), (b, y, x), (c, z, y), (x, y, z)]
    return np.array(V), G
def pedra(R):
    V, F = ico(); D = np.ones(len(V))
    for _ in range(9): n = R.normal(size=3); n /= np.linalg.norm(n); q = V @ n; c = R.uniform(.55, .86); D = np.where(q > c, np.minimum(D, c / np.maximum(q, 1e-3)), D)      # cortes retos, como pedra lascada
    return V * D[:, None] * R.uniform(.75, 1.15, 3), F, R.uniform(.8, 1.1, len(F))
def gira(e, g): e = e / np.linalg.norm(e); c, s = np.cos(g), np.sin(g); x, y, z = e; return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
@efeito('terra', 18, '#20120a', '#5c3b20', '#a57748', '#dcb98a', '#fff0d4')
def terra():
    out = pares(); R = rng(6); L = np.array([-.5, .68, .54]); nuv = [Vivo(s, 1.55, 1, 14) for s in (70, 81)]; gr = um(campo(5, .8, 6, 60))
    P0 = [(pedra(R), R.uniform(.78, .98), f, R.uniform(-.78, .82), R.uniform(.07, .185) if j % 3 else R.uniform(.16, .21), R.normal(size=3), R.choice([-1, 1]), R.uniform(0, TAU)) for j, f in enumerate(np.arange(11) * TAU / 11 + R.normal(size=11) * .12)]
    mi = [(R.uniform(.5, 1.05), R.uniform(0, TAU), R.uniform(-1, .9), R.uniform(.012, .03)) for _ in range(26)]
    def poeira(c, V, u, alto, op, s):
        n = V(u, X * 1.1 + s, Y * 1.3 - .1 * np.sin(TAU * u)); m = V(u, X * 2.3 - s, Y * 2.3); d = sat(n * .75 + m * .35 - .25 + ss(alto, -1.15, Y) * .75 - ss(alto - .45, alto + .25, Y)); a = ss(.2, 1.05, bl(d, 2)) ** 1.2
        gy, gx = np.gradient(bl(d, 7)); c.sobre(sat(.3 + .34 * d + (gy * 1. - gx * .7) * 7), a * op)
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.36 * np.exp(-Rr ** 2 * 1.5), .38, .55); poeira(F, nuv[0], u, .05, .85, .2); T1 = []
        for (V, Fc, tom), r, f, h, z, e, s, g0 in P0: w = f + TAU * u; T1.append((np.sin(w), V, Fc, tom, r, w, h + .05 * np.sin(TAU * u + f * 2), z, e, g0 + s * TAU * u))
        for im_c, frente in ((F, 0), (T, 1)):
            im, d, P = tela(4); mk, dm, _ = tela(4)
            for r, f, h, z in mi:
                w = f + TAU * u; p = -np.sin(w)
                if (p > 0) == bool(frente): x, y = np.cos(w) * r, h + p * -.16; q = z * (1 + .3 * p); pol = [P(x + np.cos(a + w * 3) * q * (1 + .3 * np.sin(a * 3 + f)), y + np.sin(a + w * 3) * q) for a in np.arange(5) * TAU / 5]; d.polygon(pol, fill=int(120 + 60 * np.sin(f))); dm.polygon(pol, fill=255)
            for zz, V, Fc, tom, r, w, h, z, e, g in sorted(T1, key=lambda q: -q[0]):
                if (zz < 0) != bool(frente): continue
                z *= 1 - .22 * zz; Q = V @ gira(e, g).T; cx, cy = np.cos(w) * r, h + zz * .15
                for (a, b, c), t in zip(Fc, tom):
                    n = np.cross(Q[b] - Q[a], Q[c] - Q[a]); n /= np.linalg.norm(n) + 1e-9
                    if n[2] <= 0: continue
                    v = (.16 + .62 * max(n @ L, 0) + .1 * max(-n[1], 0) * .5 + .06 * n[2]) * t; pol = [P(cx + Q[i][0] * z, cy + Q[i][1] * z) for i in (a, b, c)]; d.polygon(pol, fill=int(255 * sat(v)), outline=int(255 * sat(v * 1.04))); dm.polygon(pol, fill=255, outline=255)
            a = arr(mk); im_c.sobre(sat(arr(im) / np.maximum(a, .05) * (.86 + .28 * gr)), sat(a))
        poeira(T, nuv[1], u, -.42, .9, .7)
    return out

@efeito('luz', 14, '#4a2204', '#c8780e', '#ffc646', '#fff0bc', '#ffffff')
def luz():
    out = pares(); a = [campo(s, .55, 5, 26)[0] for s in (3, 8, 13)]
    def feixe(t, g, n): q = (g / TAU % 1) * S; return um(nd.map_coordinates(t, [q.ravel()], order=1, mode='grid-wrap').reshape(g.shape))
    for k in range(N):
        u = k / N; F, T = out[k]; w = TAU * u
        r1 = um((a[0][(Xp * 0).astype(int)] * 0) + 0); f1 = feixe(a[0] * np.cos(w) + a[1] * np.sin(w), G, 0); f2 = feixe(a[2] * np.cos(w + 1) + a[0][::-1] * np.sin(w + 1), G * 1. + .3, 0); f = ss(.5, 1., f1) ** 1.3 * 1. + ss(.55, 1., f2) ** 1.3 * .9
        F.luz(f * ss(1.6, .2, Rr) ** 1.1 * ss(.04, .42, Rr) * 1.15 + .55 * np.exp(-Rr ** 2 * 9) + .95 * np.exp(-Rr ** 2 * 5) + .28 * np.exp(-Rr ** 2 * 1.), .4, .98); F.luz(.6 * np.exp(-((Rr - .72) / .02) ** 2) * (.6 + .4 * np.sin(G * 3 + w)) + .22 * np.exp(-((Rr - .72) / .07) ** 2), .6, .95)
        i = np.zeros((S, S))
        for j in range(16): q = (u * (1 + (j % 3 == 0)) + R_(j, 0)) % 1; ponto(i, R_(j, 1) * 1.9 - .95 + .06 * np.sin(TAU * (q + R_(j, 2))), -1.05 + 2.1 * q, .011 + .017 * R_(j, 3), np.sin(q * np.pi) * .95)
        for j in range(5): q = (u + j / 5) % 1; e = np.exp(-((q - .5) / .12) ** 2); e > .02 and estrela(i, R_(j, 6) * 1.6 - .8, R_(j, 7) * 1.6 - .8, .42 * (.55 + .45 * e), e * 1.05)
        T.luz(i, .62); T.luz(.2 * np.exp(-Rr ** 2 * 2.2) * f1, .6)
    return out

def nevoa(V, u, alto, s=0., esc=1.):
    """fumaça rasteira que se dobra sobre si: densidade e claridade"""
    x, y = X * esc + s, Y * esc * 1.15; a = V[0](u, x * .8, y * .8 + .4) - .5; b = V[1](u, x * .8 + .7, y * .8) - .5; n = V[0](u, x + a * .9, y + b * .9); m = V[1](u, x * 1.9 + b * 1.4, y * 1.9 + a * 1.4)
    d = sat(ss(alto + .35, alto - .75, Y) * (.35 + 1.05 * n + .35 * (m - .5)) - .12); gy, gx = np.gradient(bl(d, 4)); return ss(0, .85, bl(d, 1.2)), sat(.5 + (gy - .5 * gx) * 14 + (m - .5) * .4)
@efeito('trevas', 18, '#040107', '#1c0638', '#6a1fd0', '#c48bff', '#f4e4ff')
def trevas():
    out = pares(); a, b = Vivo(31, 1.35, 2, 16), Vivo(44, 1.2, 4, 26)
    nv = [Vivo(52, 1.7, 1, 10), Vivo(63, 1.6, 1, 14)]; l = np.log(Rr + .06)
    for k in range(N):
        u = k / N; F, T = out[k]; w = TAU * u; g = G / np.pi
        # espiral que gira meia volta por ciclo (dois braços iguais, por isso emenda) e puxa para dentro
        br = .5 + .5 * np.cos(2 * G + 5.2 * l - w * 2); n = a(u, g + l * .95, l * .8 + u * 2); m = b(u, g * 2 + l * 1.9, l * 1.1 + u * 2)
        d = sat(br ** 1.3 * (.35 + .95 * n) + (m - .5) * .42 * br); d = d * ss(.05, .34, Rr) * ss(1.42, .7, Rr)
        F.sobre(np.full((S, S), .02), ss(1.55, .1, Rr) * .94); F.sobre(sat(.1 + .5 * d), ss(.04, .6, d) * .95); F.luz(ss(.55, .95, d) * 1.1 + ss(.62, .9, m) * br * .5 * ss(1.3, .5, Rr) + .55 * np.exp(-((Rr - .2) / .07) ** 2), .46, .95); F.sobre(np.full((S, S), 0.), ss(.24, .08, Rr) * .95)
        q, e = nevoa(nv, u, -.25); T.sobre(sat(.02 + .5 * np.maximum(e - .42, 0) * 1.5), q * .88); i = np.zeros((S, S))
        for j in range(14): q = (u * (1 + j % 2) + R_(j, 0)) % 1; g = R_(j, 1) * TAU + q * 2.6; r = 1.25 - q * 1.05; ponto(i, np.cos(g) * r, np.sin(g) * r, .012 + .013 * R_(j, 2), np.sin(q * np.pi) * 1.15)
        T.luz(i, .56)
    return out

@efeito('criacao', 16, '#2a0a30', '#9a2c98', '#ec74e0', '#ffd0f6', '#ffffff')
def criacao():
    out = pares(); q = 4; W = S * q
    def des(f):
        im = Image.new('L', (W, W), 0); f(ImageDraw.Draw(im), lambda r, g: (W / 2 + r * W / 2 * np.cos(g), W / 2 - r * W / 2 * np.sin(g)), lambda r: [W / 2 - r * W / 2, W / 2 - r * W / 2, W / 2 + r * W / 2, W / 2 + r * W / 2]); return np.asarray(im, float) / 255
    def fora(d, P, C):
        for r, w in ((.95, 7), (.905, 3), (.71, 4)): d.ellipse(C(r), outline=255, width=round(w * Z))
        for j in range(48): g = j * TAU / 48; d.line([P(.95, g), P(.925 if j % 6 else .905, g)], fill=235, width=round(4 * Z))
        glifos = [[[(-1, -1), (0, 1), (1, -1)], [(-.6, -.2), (.6, -.2)]], [[(0, 1), (0, -1)], [(-.8, .5), (0, -.1), (.8, .5)]], [[(-.8, 0), (0, 1), (.8, 0), (0, -1), (-.8, 0)], [(0, .35), (0, -.35)]]]   # sinais nossos, sem ligação com as runas do livro
        for j in range(12):
            g = j * TAU / 12; c, s = np.cos(g), np.sin(g)
            for l in glifos[j % 3]: d.line([((W / 2) * (1 + (.807 + y * .055) * c + x * .05 * s), (W / 2) * (1 - (.807 + y * .055) * s + x * .05 * c)) for x, y in l], fill=255, width=round(6 * Z), joint='curve')
    def meio(d, P, C):
        for o in (0, np.pi / 4): L = [P(.7, o + j * np.pi / 2) for j in range(4)]; d.line(L + L[:2], fill=255, width=round(6 * Z), joint='curve')
        d.ellipse(C(.485), outline=255, width=round(4 * Z))
        for j in range(8): g = j * TAU / 8; x, y = P(.7, g); d.ellipse([x - 13 * Z, y - 13 * Z, x + 13 * Z, y + 13 * Z], fill=255)
    def dentro(d, P, C):
        for o in (0, np.pi / 3): L = [P(.47, o + j * TAU / 3) for j in range(3)]; d.line(L + L[:2], fill=255, width=round(5 * Z), joint='curve')
        d.ellipse(C(.235), outline=255, width=round(4 * Z)); d.ellipse(C(.2), outline=200, width=round(2 * Z))
    A, B, C = des(fora), des(meio), des(dentro)
    def roda(t, g): c, s = np.cos(g), np.sin(g); x, y = X * c + Y * s, Y * c - X * s; return nd.map_coordinates(nd.gaussian_filter(t, 1.6), [(1 - y) * W / 2, (x + 1) * W / 2], order=1, mode='constant')
    for k in range(N):
        u = k / N; F, T = out[k]; w = TAU * u; r = roda(A, u * TAU / 4) + roda(B, -u * TAU / 8) * .95 + roda(C, u * TAU / 6) * .8
        va = .8 + .2 * np.sin(w) + .55 * np.exp(-((((G - w * 1.) / TAU + .5) % 1 - .5) / .09) ** 2); F.luz(.5 * np.exp(-Rr ** 2 * 2.), .36, .55); F.luz((r * 1.05 + bl(r, 2.2) * .9 + bl(r, 8) * 1.1) * va, .46, .98); i = np.zeros((S, S))
        for j in range(4):
            o = w + j * TAU / 4; z = .66 + .2 * np.sin(w + j * 1.9)
            for m in range(16): e = 1 - m / 16; g = o - m * .055; ponto(i, np.cos(g) * z, np.sin(g) * z * .86, .012 + .022 * e, (1.4 if m == 0 else .32 * e * e))
        for j in range(12): q = (u + R_(j, 0)) % 1; ponto(i, R_(j, 1) * 1.8 - .9, -.95 + 1.9 * R_(j, 2) + q * .4, .009 + .011 * R_(j, 3), np.sin(q * np.pi) * .85)
        for j in range(4): q = (u + j / 4 + .1) % 1; e = np.exp(-((q - .5) / .1) ** 2); e > .02 and estrela(i, R_(j, 8) * 1.7 - .85, R_(j, 9) * 1.7 - .85, .32, e)
        T.luz(i, .6)
    return out

@efeito('almas', 18, '#031c1c', '#0f6e66', '#3fe0be', '#bdfff0', '#ffffff')
def almas():
    out = pares(); nv = [Vivo(29, 1.7, 1, 10), Vivo(37, 1.6, 1, 14)]; tx = Vivo(90, 1.2, 2, 20)
    def alma(c, x, y, z, f, u, op):
        """alma: um vulto comprido que se desfaz em fiapos, com o rosto só insinuado"""
        a, b = (X - x) / z, (Y - y) / z; t = np.maximum(-b, 0); a = a - (.5 * np.sin(b * 1.15 + f + TAU * u * 2) + .22 * np.sin(b * 2.7 - TAU * u * 2 + f)) * ss(0, 2.5, t)
        w = np.where(b > 0, np.sqrt(np.maximum(1 - (b / 1.25) ** 2, 0)) * .66, .66 * (1 - ss(.2, 5.5, t)) ** .8 + .04); r = np.abs(a) / np.maximum(w, .02); m = np.exp(-(r * 1.15) ** 2.4) * ss(1.25, .75, b) * ss(5.6, 1., t)
        fi = tx(u, a * .5 + f, b * .13 + u * 2); m = m * (1 - ss(.5, 3.4, t) * ss(.3, .72, fi) * .95); bd = np.exp(-((r - .8) / .3) ** 2) * ss(1.2, .6, b) * ss(4.5, .4, t) * (.35 + .9 * fi)
        ro = sum(np.exp(-(((a - q) / .15) ** 2 + ((b - .2 + abs(a - q) * .3) / .2) ** 2) ** 1.4) for q in (-.29, .29)) + .75 * np.exp(-((a / .12) ** 2 + ((b + .42) / .3) ** 2) ** 1.4)
        c.luz(op * (.9 * bl(m, 7) + m * .5 + bd * .55 + .5 * np.exp(-((b - .75) / .4) ** 2 - (a / .45) ** 2)) * (1 - .8 * sat(ro)), .42, .95, 1.15)
    V = [(0, -.58, .2, 0, .3), (0, .6, .23, .4, 2.), (0, -.05, .15, .72, 4.), (1, .8, .13, .12, 1.2), (1, -.82, .14, .6, 3.1)]
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.45 * np.exp(-Rr ** 2 * 1.5), .4, .55)
        for c, al, sh, op in ((F, -.05, 0, .72), (T, -.62, .8, .5)): q, e = nevoa(nv, u, al, sh); c.sobre(sat(.04 + .56 * e), q ** 1.3 * op)
        for cam, x, z, f, s in V: q = (u + f) % 1; alma(out[k][cam], x + .1 * np.sin(TAU * q + s), -1.2 + q * 2.6, z, s, u, np.sin(q * np.pi) ** .6)
        sobem(T, u, 41, 9, (.01, .018), 2.1, .1, .9)
    return out

def bolhas(u, sem, n, y0, r0, r1, sobe, m=1):
    L = []; R = rng(sem)
    for j in range(n): f, x, r, v = R.random(), R.uniform(-.92, .92), R.uniform(r0, r1), R.integers(1, 1 + m); L.append(((u * v + f) % 1, x, r, R.uniform(.7, 1.15) * sobe + 0 * y0))
    return L
@efeito('veneno', 18, '#081403', '#2f5a08', '#7cc81e', '#d6f76a', '#fbffe0')
def veneno():
    out = pares(); fb = campo(53, 1.2, 2, 8); B = fluido(lambda w: ss(-.62, -.8, Y) * ss(-1.05, -.8, Y) * ss(.36, .7, um(pega(fb, X, np.full_like(X, w * .04)))), sobe=.4, gira=.45, esfria=.982, passos=2, fecha=16); mo = Vivo(66, 1.4, 1, 8)
    for k in range(N):
        u = k / N; F, T = out[k]; F.luz(.42 * np.exp(-(X ** 2 + (Y + .3) ** 2) * 1.3), .38, .55); d = bl(B[k], .9); gy, gx = np.gradient(bl(d, 2)); F.sobre(sat(.22 + d * .52 + (gy - gx * .6) * 5), ss(.06, .62, d) * .88)
        T.sobre(sat(.3 + d[:, ::-1] * .5), ss(.15, .8, d[:, ::-1]) * .28 * ss(.7, -.5, Y))
        def caldo(b, sem, n): 
            D = Y - (b + .03 * np.sin(X * 3 + TAU * u) + .02 * np.sin(X * 7 - TAU * 2 * u))
            for q, x, r, _ in bolhas(u, sem, n, 0, .06, .16, 1, 2): z = r * ss(0, .72, q) * (q < .93); z > .01 and None; D = smin(D, np.hypot(X - x, (Y - b - z * .45) * 1.02) - z, .07) if z > .012 else D
            return D
        v, a = relevo(caldo(-.4, 5, 5), .12, base=(.12, .44)); F.sobre(v * .9, a * .96); D = caldo(-.6, 8, 7); v, a = relevo(D, .1, base=(.2, .62), brilho=46); f = sat(-(Y + .55) / .5); T.sobre(sat(v * (1 - f * .42) + .1 * (mo(u, X * 1.4, Y * 1.4) - .5)), a * .95)
        i = np.zeros((S, S))
        for j in range(9):                       # bolhas soltas no ar
            q = (u * (1 + j % 2) + R_(j, 0)) % 1; r = .02 + .035 * R_(j, 1); x, y = R_(j, 2) * 1.8 - .9 + .06 * np.sin(TAU * (q + R_(j, 3))), -.6 + q * 1.5 * (.6 + .4 * R_(j, 4)); e = np.hypot(X - x, Y - y); z = ss(0, .15, q) * (q < .94)
            i += z * (1.3 * np.exp(-((e - r) / .009) ** 2) * (.5 + .5 * sat((Y - y - X + x) / r)) + .25 * ss(r, 0, e)); z and ponto(i, x - r * .36, y + r * .36, .011, 1.2)
        T.luz(i, .62)
    return out

@efeito('sangue', 18, '#180104', '#5a040c', '#b80a1c', '#ff5a5a', '#fff0ee')
def sangue():
    out = pares(); R = rng(17); topo = campo(3, 1.2, 1, 5)[0]; topo = nd.zoom(um(topo), 1); tex = um(campo(8, 1.4, 2, 24)); ne = Vivo(23, 1.5, 1, 9)
    go = [(x + R.normal() * .03, R.uniform(.05, .085), R.uniform(.3, 1.25), R.random()) for x in np.linspace(-.9, .9, 8)]
    D = np.full((S, S), 9.)
    for x, y, r in ((-.52, .2, .15), (-.3, .05, .06), (-.68, -.02, .05), (.5, -.22, .17), (.28, -.38, .07), (.72, -.02, .06), (.34, .02, .035), (.1, .42, .05), (-.12, -.4, .04), (.62, .34, .045), (-.36, .42, .035)): D = smin(D, np.hypot(X - x, Y - y) - r * (1 + .5 * (um(pega(campo(4, 1.3, 1, 7), X * 1.6, Y * 1.6)) - .5)), .1)
    v0, a0 = relevo(D, .07, base=(.06, .34), brilho=34, z=.12)
    for k in range(N):
        u = k / N; F, T = out[k]; pu = np.exp(-((u % .5 - .1) / .05) ** 2) + .6 * np.exp(-((u % .5 - .22) / .06) ** 2); F.sobre(.12 + .26 * ne(u), ss(1.45, .2, Rr) * .72); F.luz((.22 + .5 * pu) * np.exp(-Rr ** 2 * 1.7), .4, .55); F.sobre(sat(v0 * (.82 + .1 * tex + .12 * pu)), a0 * .9)
        D = (.9 - .12 * topo[None, :]) - Y; D = -D * -1; D = (.88 - .14 * topo[None, :]) - Y; D = np.broadcast_to(D, (S, S)).copy()
        for x, b, l, f in go:
            q = (u + f) % 1; cai = .66; c = l * ss(0, 1, sat(q / cai)) if q < cai else l * (1 - .82 * ss(cai, 1, q)); c = .12 + max(c, l * .18); y = .84 - c; xx = X - x - .02 * np.sin(Y * 5 + x * 9); w = np.maximum(Y - y, 0); r = b * (.42 + .58 * np.exp(-(w / .13) ** 2)); D = smin(D, np.hypot(xx, np.minimum(Y - y, 0)) - r, .12)
            if q > cai: e = (q - cai) / (1 - cai); yy = .84 - .12 - l - e * e * 2.1; D = smin(D, np.hypot((X - x) * (1 + np.maximum(Y - yy, 0) * 6), (Y - yy) * np.where(Y > yy, .5, 1)) - b * .82, .05)
        poca = Y + .8 - .035 * np.sin(X * 4 + TAU * u) - .03 * np.sin(X * 7.3 - TAU * u)
        for x, b, l, f in go: q = (u + f - .93) % 1; q < .35 and poca.__iadd__(.07 * np.sin((np.abs(X - x) - q * 1.3) * 26) * np.exp(-((np.abs(X - x) - q * 1.3) / .09) ** 2) * (1 - q / .35))
        D = smin(D, poca, .1); v, a = relevo(D, .082, base=(.12, .56), brilho=38, z=.1); T.sobre(sat(v * (.9 + .14 * tex)), a * .985)
    return out

def folha(d, dm, P, x, y, z, g, vira, tomb, tom):
    """folha com nervura, girando no espaço"""
    c, s = np.cos(g), np.sin(g); l = np.linspace(-1, 1, 15); w = .46 * (1 - l ** 2) ** .8 * (1 - .28 * l); cu = .22 * (l ** 2)
    def q(a, b, h): X_, Y_ = a, b * np.cos(vira) + h * np.sin(vira); X_ = X_ * np.cos(tomb) + h * .3; return P(x + z * (X_ * c - Y_ * s), y + z * (X_ * s + Y_ * c))
    e = [q(a, b, k) for a, b, k in zip(l, w, cu + .16)]; m = [q(a, 0, k) for a, k in zip(l, cu)]; f = [q(a, -b, k) for a, b, k in zip(l, w, cu + .16)]; t = .5 + .5 * np.cos(vira)
    for L, br in ((e, .42 + .3 * t), (f, .7 - .26 * t)): p = L + m[::-1]; d.polygon(p, fill=int(255 * sat(br * tom))); dm.polygon(p, fill=255)
    d.line(m, fill=int(255 * sat(.86 * tom)), width=round(4 * Z)); dm.line(m, fill=255, width=round(4 * Z))
    for j in (3, 6, 9, 11):
        for L in (e, f): d.line([m[j - 1], tuple(np.array(L[j + 1]) * .8 + np.array(m[j + 1]) * .2)], fill=int(255 * sat(.66 * tom)), width=round(2 * Z))
@efeito('natureza', 16, '#0a1c08', '#23591a', '#58b037', '#c4ea74', '#fbffdc')
def natureza():
    out = pares(); R = rng(3)
    cip = [((-1.1, -1.05), (-.95, -.1), (-1.0, .75), (-.35, 1.0)), ((1.1, 1.05), (.9, .35), (1.05, -.5), (.45, -.98)), ((-1.1, 1.1), (-.4, .82), (.35, 1.05), (1.1, .8)), ((1.1, -1.1), (.3, -.8), (-.35, -1.05), (-1.1, -.82))]
    fl = [(R.uniform(-1, .9), R.random(), R.uniform(.085, .13), R.uniform(0, TAU), R.choice([1, 2]), R.choice([-1, 1]), R.uniform(.85, 1.12), j % 3 == 0) for j in range(10)]
    for k in range(N):
        u = k / N; F, T = out[k]; w = TAU * u; F.sobre(np.full((S, S), .2), .55 * ss(1.5, .3, Rr)); F.luz(.62 * np.exp(-Rr ** 2 * 1.9) + .35 * ss(.72, 1., .5 + .5 * np.sin((X * 1.6 + Y) * 3.4 + .5 * np.sin(w))) * ss(-1.1, .9, Y) * .7, .42, .75)
        im, d, P = tela(4); mk, dm, _ = tela(4); r = rng(8)
        for n, c in enumerate(cip):
            c = [np.array(p) for p in c]; t = np.linspace(0, 1, 44)[:, None]; B = (1 - t) ** 3 * c[0] + 3 * t * (1 - t) ** 2 * c[1] + 3 * t * t * (1 - t) * c[2] + t ** 3 * c[3]; B = B + np.stack([.035 * np.sin(t[:, 0] * 16 + n), .035 * np.cos(t[:, 0] * 13 + n)], 1) + .012 * np.sin(w + t * 5 + n)
            for j in range(43): z = int((30 - 16 * j / 43) * Z); d.line([P(*B[j]), P(*B[j + 1])], fill=70, width=z); dm.line([P(*B[j]), P(*B[j + 1])], fill=255, width=z)
            for j in range(43): d.line([P(*(B[j] + [-.008, .012])), P(*(B[j + 1] + [-.008, .012]))], fill=128, width=round(6 * Z))
            for j in range(3, 43, 3): q = B[j]; di = B[j + 1 if j < 43 else j] - B[j - 1]; g = np.arctan2(di[1], di[0]) + (1 if j % 2 else -1) * r.uniform(.7, 1.3); z = r.uniform(.085, .135) * (1.1 - j / 80); folha(d, dm, P, q[0] + np.cos(g) * z, q[1] + np.sin(g) * z, z, g + .13 * np.sin(w + j * .7 + n), .35 + .25 * np.sin(w + j), 0, r.uniform(.8, 1.12))
        a = arr(mk); F.sobre(sat(arr(im) / np.maximum(a, .05)), sat(a) * .98)
        im, d, P = tela(4); mk, dm, _ = tela(4)
        for x, f, z, g, vz, s, t, _ in fl: q = (u + f) % 1; folha(d, dm, P, x + .24 * np.sin(TAU * q + g) + q * .25, 1.2 - q * 2.4, z, g + s * w * 1. + .5 * np.sin(TAU * q * 2), g + w * vz, .5 * np.sin(w + g), t)
        a = arr(mk); T.sobre(sat(arr(im) / np.maximum(a, .05)), sat(a)); i = np.zeros((S, S))
        for j in range(8): q = (u + R_(j, 0)) % 1; ponto(i, R_(j, 1) * 1.7 - .85 + .12 * np.sin(w + j), R_(j, 2) * 1.7 - .85 + .1 * np.cos(w + j * 2), .014 + .01 * R_(j, 3), .5 + .7 * np.sin(q * TAU) ** 2)
        T.luz(i, .72)
    return out

@efeito('brilho', 18, '#3a2204', '#b07a1c', '#ffd676', '#fff4cc', '#ffffff')
def brilho():
    out = pares(); br = Vivo(12, 1.5, 1, 7)
    for k in range(N):
        u = k / N; F, T = out[k]; w = TAU * u; F.luz(.7 * np.exp(-Rr ** 2 * 2.2) * (1 + .15 * np.sin(w)) + .5 * np.exp(-Rr ** 2 * 7) + .34 * bl(ss(.45, .85, br(u)), 14) * ss(1.4, .3, Rr), .4, .92)
        s = X * .8 + Y * .5 - (u * 5.6 - 1.8); T.luz((.62 * np.exp(-(s / .13) ** 2) + .4 * np.exp(-((s + .3) / .045) ** 2)) * (u < .55), .72, .95); i = np.zeros((S, S))
        for j in range(9): q = (u + j / 9 + R_(j, 1) * .06) % 1; e = np.exp(-((q - .5) / .1) ** 2); e > .02 and estrela(i, R_(j, 4) * 1.75 - .875, R_(j, 5) * 1.75 - .875, (.24 + .3 * R_(j, 6)) * (.6 + .4 * e), e * 1.15, (q - .5) * .8)
        for j in range(15): q = (u * (1 + j % 2) + R_(j, 0)) % 1; ponto(i, R_(j, 2) * 1.9 - .95, 1. - 2.1 * q, .008 + .011 * R_(j, 3), np.sin(q * np.pi) * (.55 + .45 * np.sin(TAU * (q * 5 + R_(j, 7)))))
        T.luz(i, .64)
    return out
