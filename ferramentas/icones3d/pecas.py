"""Peças usadas por vários itens: cabos, guardas, correntes, espinhos, penas."""
from base import *
def fio(cam, esq, dir, mat, esp=.045, sec='faca', n=90, ang=14, afina=None):
    """Lâmina ao longo de uma curva no plano da frente: esq/dir = largura de cada lado (listas do cabo à ponta)."""
    P = curva(cam, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 2], 0 * T[:, 0], -T[:, 0]], 1); t = np.linspace(0, 1, n)
    g = lambda l: PchipInterpolator(np.linspace(0, 1, len(l)), l)(t) if not (np.ndim(l) == 2) else PchipInterpolator(np.array(l)[:, 0], np.array(l)[:, 1])(t)
    L, R = g(esq), g(dir); K = g(afina) if afina is not None else np.clip((1 - t) / .25, .15, 1) ** .6
    s = np.array(dict(faca=[(-1, .5), (-.88, .95), (-.05, 1), (.35, .92), (1, 0)], losango=[(-1, 0), (-.72, .62), (0, 1), (.72, .62), (1, 0)], nipo=[(-1, .55), (-.62, 1.0), (.18, .82), (1, 0)], foice=[(-1, .6), (-.8, 1), (-.3, .45), (.2, .4), (1, 0)])[sec], float); A = []
    for i in range(n):
        u = (s[:, 0] + 1) / 2; x = -L[i] + u * (L[i] + R[i]); F = P[i] + N[i] * x[:, None]; y = (s[:, 1] * esp * K[i])[:, None] * [0, 1, 0]; A.append(np.r_[F - y, (F + y)[1:][::-1] if s[0, 1] else (F + y)[1:-1][::-1]] if s[0, 1] == 0 else np.r_[F - y, (F + y)[:-1][::-1]])
    return loft(A, mat, ang=ang)
def helice(z0, z1, r, voltas, cam=None, n=None, ach=1.0, fase=0.0, sent=1):
    n = n or int(abs(voltas) * 26) + 2; t = np.linspace(0, 1, n); a = sent * t * voltas * 2 * np.pi + fase; r = np.asarray([r(q) for q in t]) if callable(r) else r
    return np.stack([r * np.cos(a), r * np.sin(a) * ach, z0 + (z1 - z0) * t], 1)
def punho(z0, z1, r, mat, enrola=None, voltas=9, grosso=.014, barriga=.16, ach=.86):
    """Cabo com uma barriga no meio e fio ou tira enrolada."""
    f = lambda t: r * (1 + barriga * math.sin(t * math.pi)); o = [torno([(f(t), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 24)], mat, 32, achata=ach)]
    if enrola: o.append(tubo(helice(z0 + .02, z1 - .02, lambda t: f(t) * 1.02, voltas, ach=ach), grosso, enrola, 8))
    return o
def tiras(z0, z1, r, mat, larg=.075, grosso=.016, r1=None, voltas=None):
    """Tira de couro enrolada numa haste."""
    v = voltas or abs(z1 - z0) / (larg * 1.75); r1 = r if r1 is None else r1; c = helice(z0, z1, lambda t: (r + (r1 - r) * t) + grosso * .6, v); n = len(c)
    P = c; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = P * [1, 1, 0]; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); a = [(-1, -.2), (-.9, .55), (0, 1), (.9, .55), (1, -.2)]
    return loft(np.stack([P + B * (u * larg) + N * (w * grosso) for u, w in a], 1), mat, fecha=False, tampas=False, ang=60)
def haste(z0, z1, r, mat, r1=None, torto=.012, seg=20, n=50):
    t = np.linspace(0, 1, n); r1 = r if r1 is None else r1; f = rng.uniform(0, 6, 4); P = np.stack([torto * np.sin(t * 7 + f[0]) + torto * .5 * np.sin(t * 17 + f[1]), torto * np.sin(t * 6 + f[2]), z0 + (z1 - z0) * t], 1)
    return tubo(P, r + (r1 - r) * t + .003 * np.sin(t * 40), mat, seg)
def anel(z, r, h, mat, cheio=.03): return torno([(r * .9, z - h / 2), (r + cheio * .6, z - h / 2), (r + cheio, z - h * .28), (r + cheio * .7, z), (r + cheio, z + h * .28), (r + cheio * .6, z + h / 2), (r * .9, z + h / 2)], mat, 36, ang=50)
def rebite(p, r, mat, n=(0, -1, 0)): o = torno([(0, 0), (r, 0), (r * .92, r * .35), (r * .6, r * .7), (0, r * .85)], mat, 18, ang=60); q = Vector((0, 0, 1)).rotation_difference(Vector(n)); o.data.transform(Matrix.Translation(p) @ q.to_matrix().to_4x4()); return o
def corrente(cam, r, mat, grosso=.3, along=1.45):
    P = np.array(cam, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; passo = r * 2 * along - r * grosso * 2.3; n = max(2, int(d[-1] / passo)); s = np.linspace(0, d[-1], n); Q = np.stack([np.interp(s, d, P[:, i]) for i in range(3)], 1); o = []
    a = np.linspace(0, 2 * np.pi, 28, endpoint=False); el = np.stack([r * np.cos(a), 0 * a, r * np.sin(a) + np.sign(np.sin(a)) * r * (along - 1)], 1); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = Vector((0, 1, 0))
    for i in range(n):
        t = Vector(T[i]); u = (u - t * u.dot(t)).normalized(); x = t.cross(u); R = Matrix((x, u, t)).transposed() if i % 2 == 0 else Matrix((u, -x, t)).transposed(); k = tubo(el, r * grosso, mat, 10, fecha=True); k.data.transform(Matrix.Translation(Vector(Q[i])) @ R.to_4x4()); o.append(k)
    return o
def espinhos(c, r, comp, base, mat, filas=((90, 1), (45, 6), (0, 8), (-45, 6), (-90, 1)), lados=16, esc=(1, 1, 1)):
    for la, n in filas:
        for i in range(n):
            a = 2 * math.pi * (i + (.5 if la == 0 else 0)) / n + .2; l = math.radians(la); d = Vector((math.cos(l) * math.cos(a), math.cos(l) * math.sin(a), math.sin(l))); o = torno([(base * 1.25, -.03), (base * 1.2, .02), (base, .035), (base * .45, comp * .55), (0.004, comp)], mat, lados, ang=40)
            o.data.transform(Matrix.Translation(Vector(c) + d * r * .97) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4())
def pena(p0, p1, larg, mat, lado=1, ang=0, n=16):
    """Pena de flecha: uma aba com cortes, presa em p0→p1 (eixo z), girada em volta da haste."""
    z = np.linspace(p0, p1, n); t = np.linspace(0, 1, n); w = larg * np.clip(t / .16, 0, 1) ** .7 * (1 - .25 * t) * np.where(t > .97, .75, 1); V = []; F = []
    for i in range(n): V += [(.02, .004, z[i]), (.02 + w[i], .001 + .012 * math.sin(i * 2.4), z[i] - w[i] * .55), (.02, -.004, z[i])]
    for i in range(n - 1): a = i * 3; F += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return poe(objeto(V, F, mat, ang=20), rot=(0, 0, ang))
def flecha(z0=0, z1=4, r=.035, ponta_=None, penas=('#b01c26', '#e8dcc4'), hm=None, larg=.2):
    haste(z0, z1, r, hm or madeira('#a8773f', '#4a2a10', 1.5), torto=.004); k = 6 * r
    ponta_ = ponta_ or acoc(); lamina([(z1 - .02, -r * 1.2, r * 1.2, 1), (z1 + .02, -k * .9, k * .9, 1), (z1 + .10, -k * .75, k * .75, 1), (z1 + .5, -.004, .004, .1)], ponta_, .045, 'losango', n=30); torno([(r * 1.15, z1 - .28), (r * 1.6, z1 - .2), (r * 1.5, z1 + .06), (.01, z1 + .1)], ponta_, 16)
    for i, a in enumerate((20, 140, 260)): pena(z0 + .14, z0 + .95, larg, pano(penas[0] if i == 0 else penas[-1], veludo=0, brilho=.7), ang=a)
    anel(z0 + .1, r, .06, pano(penas[0]), .012); anel(z0 + 1.0, r, .07, pano(penas[0]), .012); torno([(r * 1.1, z0), (r * 1.25, z0 + .03), (r, z0 + .1)], osso(), 14)
def fivela(p, l, a, mat, g=.03, rot=(0, 0, 0)):
    c = [(-l, 0, -a), (l, 0, -a), (l, 0, a), (-l, 0, a)]; P = np.vstack([np.linspace(c[i], c[(i + 1) % 4], 9)[:-1] for i in range(4)]); return poe(tubo(P, g, mat, 10, fecha=True), p, rot), poe(tubo(curva([(-l, -.02, 0), (l * .9, -.03, 0)], 6), g * .6, mat, 8), p, rot)
def roteiro(cam, n=400):
    """Quadro ao longo de um caminho: pontos, tangente e dois lados, sem torção."""
    P = np.asarray(cam, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; D = np.linspace(0, d[-1], n); P = np.stack([np.interp(D, d, P[:, i]) for i in range(3)], 1); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.array([1., 0, 0]); X = np.zeros_like(P)
    for i in range(n): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); X[i] = u
    return D, P, T, X, np.cross(T, X)
def pau(cam, raio, mat, seg=56, n=260, uv=(1.0, 1.0)):
    """Vara de madeira com UV ao longo do veio. raio(t, ang) → (n, seg), t de 0 a 1; devolve também o quadro."""
    D, P, T, X, Y = roteiro(cam, n); a = np.linspace(0, 2 * np.pi, seg, endpoint=False); R = raio((D / D[-1])[:, None], a[None]); R = R if isinstance(R, tuple) else (R, R); R = tuple(np.broadcast_to(x, (n, seg)) + 0.0 for x in R); V = P[:, None] + X[:, None] * (R[0] * np.cos(a))[..., None] + Y[:, None] * (R[1] * np.sin(a))[..., None]; o = loft(V, mat, ang=60)
    from scipy.spatial import cKDTree as K_; L = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', L); v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); _, j = K_(V.reshape(-1, 3)).query(v.reshape(-1, 3)[L]); i, k = np.divmod(j, seg); k = k.astype(float); s = np.array([p.loop_start for p in o.data.polygons]); t = np.array([p.loop_total for p in o.data.polygons]); q = np.repeat(k[s], t); k = np.where(k - q > seg / 2, k - seg, np.where(q - k > seg / 2, k + seg, k))
    o.data.uv_layers.new(name='UVMap').data.foreach_set('uv', np.stack([k / seg * uv[0], D[i] * uv[1]], 1).ravel()); return o, (D / D[-1], P, T, X, Y, R)
def enrola(q, a, b, mat, larg=.075, grosso=.014, cobre=.12, folga=.004, seg=44):
    """Tira de couro justa ao cabo, acompanhando a curva dele. q = quadro devolvido por pau(); a, b = de onde a onde (0 a 1)."""
    t, P, T, X, Y, (R0, R1) = q; comp = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))][-1]; v = (b - a) * comp / (larg * (1 - cobre)); m = int(v * seg); f = np.linspace(0, 1, m); an = f * v * 2 * np.pi; s = a + (b - a) * f; dl = larg / comp; A = []; g = np.random.default_rng(3); ph = g.uniform(0, 6, 3)
    pf = [(-.5, 0), (-.48, .7), (-.40, 1), (-.15, 1.1), (.15, 1.0), (.40, .85), (.48, .6), (.5, 0)]; ns = R0.shape[1]
    for w, h in pf:
        S_ = np.clip(s + w * dl, 0, 1); I_ = lambda M: np.stack([np.interp(S_, t, M[:, i]) for i in range(3)], 1); j = (an % (2 * np.pi)) / (2 * np.pi) * ns; j0 = j.astype(int) % ns; ii = np.clip(S_ * (len(t) - 1), 0, len(t) - 1).astype(int); r0, r1 = R0[ii, j0], R1[ii, j0]; al = folga + grosso * h + (w + .5) * grosso * .8 + .0016 * np.sin(an * 3.1 + ph[0]) + .001 * np.sin(an * 11 + ph[1] + w * 4); A.append(I_(P) + I_(X) * ((r0 + al) * np.cos(an))[:, None] + I_(Y) * ((r1 + al) * np.sin(an))[:, None])
    return loft(np.stack(A, 1), mat, fecha=False, tampas=False, ang=50)
