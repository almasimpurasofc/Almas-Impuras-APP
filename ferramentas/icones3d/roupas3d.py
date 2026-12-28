"""Roupas e trajes (segunda geração)."""
from pano3d import *
import armas
I = {}
def item(id, rot=0, giro=16, inc=5):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
COURO = lambda cor='#5a2f18', esc=5: foto('brown_leather', cor, esc=esc, uv='caixa', ruido=.3)
LINHO = lambda cor='#d8cba8', **k: foto('rough_linen', cor, **{**dict(esc=6, veludo=.25), **k})
LISA = lambda cor, **k: foto('caban', cor, **{**dict(esc=5, veludo=.5), **k})
LA = lambda cor, **k: foto('wool_boucle', cor, **{**dict(esc=5, veludo=.4), **k})
VELUDO = lambda cor, **k: foto('velour_velvet', cor, **{**dict(esc=4, veludo=.9), **k})
SEDA = lambda cor, **k: foto('crepe_satin', cor, **{**dict(esc=4, veludo=.1, rug=.38, capa=.15), **k})
def corda_cinto(R, z, mat, voltas=2, raio=.0065, ponta=.30):
    for k in range(voltas): C = anel_em(R.T, z + k * raio * 1.9, folga=raio * .9); P = np.c_[C, np.full(len(C), z + (k - .5) * raio * 1.9) + .004 * np.sin(np.linspace(0, 6.28, len(C)))]; cordinha(P, raio, mat, True)
    q = R.p(.03, z, .012); esfera(q, .014, mat)
    for x, l in ((.0, ponta), (.022, ponta * .8)): c = curva([q, q + [x * .5, -.012, -.03], q + [x, -.018, -l * .6], q + [x * 1.3, -.012, -l]], 60); cordinha(c, raio, mat); esfera(c[-1], .010, mat); [tubo(curva([c[-1], c[-1] + [a * .006, a % 3 * .002, -.02], c[-1] + [a * .010, 0, -.04]], 8), .0016, mat, 6) for a in (-1, -.4, .3, 1)]
def cordinha(P, raio, mat, fecha=False):
    """Corda de duas pernas torcidas."""
    P = np.asarray(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; m = max(20, int(d[-1] / raio * 1.6)); D = np.linspace(0, d[-1], m); P = np.stack([np.interp(D, d, P[:, i]) for i in range(3)], 1); T = np.stack([np.interp(D, d, T[:, i]) for i in range(3)], 1); u = np.cross(T, [0, .3, 1]); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9; w = np.cross(T, u); v = np.round(d[-1] / raio / 7) if fecha else d[-1] / raio / 7
    return [tubo(P + (u * np.cos(D / d[-1] * v * 6.283 + f)[:, None] + w * np.sin(D / d[-1] * v * 6.283 + f)[:, None]) * raio * .5, raio * .56, mat, 8) for f in (0, math.pi)]
def lacos(R, x, z0, z1, mat, n=4, raio=.0022, met=None):
    """Cordão cruzado na abertura do peito."""
    Z = np.linspace(z0, z1, n)
    for i in range(n):
        for s in (-1, 1):
            if met: tubo(R.p(s * x(Z[i]), Z[i], .003) + np.stack([.005 * np.cos(np.linspace(0, 6.28, 14, endpoint=False)), 0 * np.arange(14), .005 * np.sin(np.linspace(0, 6.28, 14, endpoint=False))], 1), .0014, met, 8, fecha=True)
            if i < n - 1: a, b = R.p(s * x(Z[i]), Z[i], .005), R.p(-s * x(Z[i + 1]), Z[i + 1], .005); tubo(curva([a, (a + b) / 2 + [0, -.006, 0], b], 10), raio, mat, 8)
    a = [R.p(s * x(Z[-1]), Z[-1], .005) for s in (-1, 1)]; tubo(curva([a[0], (a[0] + a[1]) / 2 + [0, -.008, 0], a[1]], 10), raio, mat, 8)
    for s, l in ((-1, .10), (1, .13)): p = R.p(s * x(Z[-1]), Z[-1], .006); c = curva([p, p + [s * .012, -.008, -.03], p + [s * .004, -.006, -l]], 20); tubo(c, raio, mat, 8); esfera(c[-1], raio * 2, mat, 14)
def botoes(R, x, zs, r, mat): [poe(torno([(0, 0), (r, 0), (r, r * .4), (r * .8, r * .7), (r * .3, r * .55), (0, r * .75)], mat, 20, ang=60), R.p(x, z, .003), (90, 0, 0)) for z in zs]
def bolsa(p, l, mat, met=None, giro=0):
    """Bolsinha de cinto com aba."""
    h = l * 1.15; e = l * .42; f = lambda X, Y, Z: np.maximum(elipse(X, Y, Z, (0, 0, -h * .55), (l * .55, e * .62, h * .62)), Z + h * .02); o = [macico(f, ((-l * .7, l * .7), (-e, e), (-h * 1.3, h * .1)), l / 26, mat)]; a = np.linspace(-1, 1, 25); A = [np.stack([a * l * .56 * (1 - .10 * t) , np.full(25, 0) - e * .66 * math.sin(min(1, t * 1.6 + .15) * math.pi / 2) - .004 - .15 * e * (1 - a ** 2) , np.full(25, 0) + h * .03 - h * t * (.62 - .16 * a ** 4)], 1) for t in np.linspace(0, 1, 14)]; q = loft(A, mat, fecha=False, tampas=False, ang=70); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = l * .035; o.append(aplica(q))
    if met: o.append(poe(torno([(0, 0), (l * .09, 0), (l * .08, l * .05), (0, l * .07)], met, 18, ang=60), (0, -e * .85, -h * .44), (90, 0, 0)))
    [poe(q, p, (0, 0, giro)) for q in o]; return o
def capuz_caido(mat, R, cor=None, alto=.27, largo=1.0, quadros=34, tras=.05):
    """Capuz que o tecido faz sozinho ao cair em volta do pescoço."""
    m = 92; a = np.linspace(0, 2 * np.pi, m, endpoint=False); L = [(.205, .150, 1.375, .0), (.170, .135, 1.405, -.01), (.120, .115, 1.44, -.03), (.115, .115, 1.48, -.035), (.13, .13, 1.53, -.02), (.145, .15, 1.60, .0), (.14, .16, 1.44 + alto, .02)]; L = np.array(L); t = np.linspace(0, 6, 26); Q = np.stack([PchipInterpolator(range(7), L[:, i])(t) for i in range(4)], 1); P = np.stack([np.stack([q[0] * largo * np.cos(a), q[1] * np.sin(a) + q[3] + tras * max(0, (i - 12) / 13) * np.clip(np.sin(a), 0, 1), np.full(m, q[2]) - .03 * (i < 6) * (np.sin(a) < 0) * (6 - i) / 6], 1) for i, q in enumerate(Q)]); k_ = R.m < .5; T_ = cKDTree(R.v[k_ & (R.v[:, 2] > 1.2)][:, :2]); d_, j_ = T_.query(P.reshape(-1, 3)[:, :2], k=8); top = R.V[k_ & (R.v[:, 2] > 1.2)][j_][..., 2].max(1).reshape(P.shape[:2]); d_ = d_[:, 0].reshape(P.shape[:2]); sobe = np.where(d_ < .02, np.maximum(top + .016 - P[..., 2], 0), 0); sobe[1:] = np.maximum(sobe[1:], 0); P[..., 2] += ndi.gaussian_filter(sobe, (1, 2), mode=('nearest', 'wrap')) * 1.15; o, F = grade(P, mat, True, (1.0, .45), 'capuz'); R.o['fica'] = 1; cai(o, [manequim(cabeca=False), R.o], quadros, dobra=.15, massa=.25); acaba(o, .005); return o
def manto(mat, frente=.10, barra=.62, capuz=False, R=None, folga=.03, larg=(.31, .25), res=.013, quadros=40, dobra=.25, pregas=(.05, 9), forro=None, bracos=False, vivo_=None):
    """Capa aberta na frente; frente = meia abertura embaixo. capuz = levantado, numa peça só."""
    X, Y, Z, d, cx = dist_corpo(res, .60); an = np.arctan2(Y, X); g = d - folga; g[(abs(X) > .235)] = 9; k = np.clip((1.36 - Z) / (1.36 - barra), 0, 1); f = 1 + pregas[0] * np.sin(an * pregas[1] + 1) * k; rx, ry = (.225 + (larg[0] - .225) * k ** .8) * f, (.135 + (larg[1] - .135) * k ** .8) * f; q = (np.sqrt((X / rx) ** 2 + ((Y - .0) / ry) ** 2) - 1) * np.minimum(rx, ry); q[Z > 1.36] = 9; g = une(g, q, .06); pad = lambda g: np.pad(g, 1, constant_values=.05)
    if capuz: Z2 = np.arange(1.50 + res, 1.86, res); X, Y, Z = np.meshgrid(X[:, 0, 0], Y[0, :, 0], np.r_[Z[0, 0], Z2], indexing='ij'); h = elipse(X, Y, Z, (0, -.045, 1.585), (.122, .145, .165)); h = une(h, capsula(X, Y, Z, (0, .02, 1.62), (0, .13, 1.70), .085, .03), .06); h = une(h, elipse(X, Y, Z, (0, -.02, 1.44), (.125, .125, .10)), .05); g = np.concatenate([g, np.full(g.shape[:2] + (len(Z2),), 9.)], 2); g = une(g, h, .05)
    v, F = pele(pad(g), [(c[0] - res, 0) for c in cx], res); v = relaxa(v, F, 14)
    def resta(v):
        c = v[:, 2] - barra; A = frente * np.clip((1.40 - v[:, 2]) / .75, 0.02, 1) ** .8; c = np.where((v[:, 1] < 0) & (v[:, 2] < 1.46), np.minimum(c, abs(v[:, 0]) - A), c)
        if capuz: c = np.where(v[:, 2] > 1.42, np.where(v[:, 1] < -.05, np.maximum(-np.minimum(1 - np.sqrt((v[:, 0] / .088) ** 2 + ((v[:, 2] - 1.575) / .128) ** 2), 1) * .09, -9), .05), c)
        else: ne = np.sqrt((v[:, 0] / .10) ** 2 + ((v[:, 1] + .04) / .11) ** 2) - 1; c = np.where(v[:, 2] > 1.30, np.minimum(c, ne * .09), c)
        return c
    v, F = apara(v, F, resta); c = maior(F, len(v)); u = np.unique(F[c]); m = np.full(len(v), -1); m[u] = range(len(u)); v, F = v[u], m[F[c]]; o = malha_de(v, F, 'manto', mat); an = np.arctan2(v[:, 0], v[:, 1]); uv = o.data.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', np.stack([an[F.ravel()] * .24, v[F.ravel(), 2]], 1).ravel()); A = frente * np.clip((1.40 - v[:, 2]) / .75, 0.02, 1) ** .8; bz = np.minimum(v[:, 2] - barra, np.where((v[:, 1] < 0) & (v[:, 2] < 1.44), abs(v[:, 0]) - A, 9))
    ao = np.where((v[:, 1] < 0) & (abs(v[:, 0]) - A < v[:, 2] - barra), v[:, 2], an * .26)
    for n, x in (('ao', ao), ('borda', bz), ('rz', v[:, 2]), ('rx', v[:, 0])): o.data.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', x.astype(np.float32))
    prende = ((v[:, 2] > 1.385) & (v[:, 2] < 1.46) & (v[:, 1] < .03)).astype(float) if not capuz else ((v[:, 2] > 1.40) & (v[:, 2] < 1.46) & (v[:, 1] < -.06)).astype(float); C = [manequim(bracos=bracos)]
    if R: R.o['fica'] = 1; C.append(R.o)
    cai(o, C, quadros, dobra=dobra, massa=.3, prega=prende); o['v0'] = 0
    class M: pass
    M.o, M.v, M.F, M.V, M.N, M.b = o, v, F, verts(o).copy(), normais(o).copy(), bz; M.p = lambda x, z, fora=.004: (lambda q: M.V[q] + M.N[q] * fora)(int(((v[:, 0] - x) ** 2 + (v[:, 2] - z) ** 2 + 9 * (v[:, 1] > 0)).argmin()))
    M.sorteia = lambda n, onde: espalha(M.V, M.N, F, np.linalg.norm(np.cross(M.V[F[:, 1]] - M.V[F[:, 0]], M.V[F[:, 2]] - M.V[F[:, 0]]), axis=1) * onde(v, bz, 0 * bz)[F].all(1), n)
    if vivo_: cordao(o, F, *vivo_)
    if forro: o.data.materials.append(forro)
    o.data.validate(); fina(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .005; s.offset = 1; s.material_offset = 1 if forro else 0; s.material_offset_rim = 0; aplica(o); return M
def broche(p, r, met, pedra_=None, n=(0, -1, 0)):
    o = [torno([(0, 0), (r, 0), (r * 1.02, r * .18), (r * .86, r * .34), (r * .74, r * .20), (r * .5, r * .22), (0, r * .3)], met, 40, ang=50)] + [poe(esfera((0, 0, 0), r * .09, met, 12), (r * .88 * math.cos(a), r * .88 * math.sin(a), r * .30)) for a in np.linspace(0, 6.283, 16, endpoint=False)]
    if pedra_: o.append(esfera((0, 0, r * .25), r * .48, pedra_, 28, (1, 1, .6)))
    q = Vector((0, 0, 1)).rotation_difference(Vector(n)); [(a.data.transform(Matrix.Translation(Vector(p)) @ q.to_matrix().to_4x4()), a.data.update()) for a in o]; return o
def pelo_borda(R, mat, larg=.035, comp=.03, n=14000, onde=None, raio=.00075, **k):
    w = onde or (lambda v, b, m: b < larg); P, N = R.sorteia(n, w); return pelagem(P, N, comp, raio, mat, **{**dict(cai_=.45, tufo=.45), **k})

@item('roupa')
def _():
    R = Roupa(LINHO('#3f5c8c', padrao=faixas(('borda', .008, .030, '#1c2744', 'losango'))), barra=.72, mangas=1.0, boca=.058, gola=(.074, .080, -.05), aperta=.6, dobra=.15); R.vivo(.0028, LINHO('#1c2744')); R.fim(); cinto3(R.T, 1.04, .038, COURO(), latao()); bolsa(R.p(-.12, 1.03, .012), .075, COURO('#6e3f1e'), latao(), -25)
@item('capa', giro=20, inc=4)
def _():
    M = manto(VELUDO('#7a1622', padrao=faixas(('borda', .010, .034, '#4a0c16', 'losango'))), frente=.12, barra=.62, capuz=True, forro=LA('#3a1018', sujo=.9), vivo_=(.0028, ouro())); a, b = M.p(-.05, 1.385, .004), M.p(.05, 1.385, .004); broche(a, .024, ouro(), gema('#c01028')); broche(b, .024, ouro(), gema('#c01028')); corrente(curva([a + [0, -.012, 0], (a + b) / 2 + [0, -.02, -.02], b + [0, -.012, 0]], 40), .0055, ouro())
@item('traje-de-plebeu')
def _():
    R = Roupa(LINHO('#9a7c4e', esc=8, claro=.95, ruido=.5), barra=.76, mangas=.62, boca=.068, gola=(.070, .076, -.05), decote=.11, aperta=.5, dobra=.12); R.vivo(.0026, LINHO('#6b5230')); R.fim(); corda_cinto(R, 1.04, corda_m('#b8955c')); lacos(R, lambda z: .012 + .05 * (z - 1.29) / .11, 1.385, 1.31, corda_m('#7a5a30'), 3)
    p = R.p(.12, .86, .001); a = np.linspace(-1, 1, 9); G = np.array([[R.p(.12 + .036 * x + .004 * math.sin(z * 5), .86 + .034 * z, .003) for x in a] for z in a]); q = loft(G, LINHO('#6d4a34', esc=9, uv='caixa'), fecha=False, tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = .002; aplica(q); linha_ = corda_m('#e0cfa0')
    for s in range(4):
        for t in np.linspace(-.85, .85, 6): x, z = [(t, 1), (1, t), (t, -1), (-1, t)][s]; f = lambda k: R.p(.12 + .036 * x * k, .86 + .034 * z * k, .0055); A_, B_ = f(.84), f(1.14); np.linalg.norm(A_ - B_) > .003 and tubo(curva([A_, B_], 4), .0011, linha_, 6)
@item('traje-de-artesao')
def _():
    R = Roupa(LINHO('#8a3018', esc=7, claro=.85), barra=.78, mangas=.60, boca=.066, gola=(.070, .076, -.05), decote=.09, aperta=.45, dobra=.12); R.vivo(.0026, LINHO('#6b2416')); cb = COURO('#8a5a2e'); n, m = 34, 26; Z = np.linspace(1.30, .66, n); P = np.zeros((n, m, 3))
    for i, z in enumerate(Z):
        w = np.interp(z, [.66, 1.02, 1.08, 1.30], [.185, .175, .13, .085]); x = np.linspace(-w, w, m); f = lambda x: -(.125 + .03 * np.clip((1.05 - z) / .3, 0, 1)) - .03 + (x / .30) ** 2 * .35; P[i] = np.stack([x, f(x), np.full(m, z)], 1)
    a, F = grade(P, cb, uv=(.35, .64), nome='avental'); pr = np.zeros(n * m); pr[:m] = 1; R.o['fica'] = 1; k = verts(a)[:, 2]; pr[(abs(k - 1.04) < .012)] = .8; cai(a, [manequim(), R.o], 26, dobra=2.5, massa=.5, prega=pr); V = verts(a).reshape(n, m, 3).copy(); acaba(a, .006); R.fim(); cordao(a, F, .0001, cb) if 0 else None
    for s, j in ((-1, 0), (1, m - 1)): q = V[0, j]; c = curva([q + [s * -.006, 0, -.01], q + [s * .0, .02, .05], (s * .088, -.105, 1.402), (s * .098, -.045, 1.448), (s * .088, .02, 1.462), (s * .05, .075, 1.445)], 30); tubo(c, [(.010, .0025)] * 30, cb, sec=[(-1, -1), (-1, 1), (1, 1), (1, -1)], cima=(0, 1, 0)); esfera(q + [s * -.008, -.008, -.012], .007, latao(), 16)
    for s, j in ((-1, 0), (1, m - 1)): q = V[14, j]; tubo(curva([q, q * [1.12, .4, 1] + [0, 0, .004], q * [1.1, 0, 1] + [0, .08, .008]], 16), [(.012, .0025)] * 16, cb, sec=[(-1, -1), (-1, 1), (1, 1), (1, -1)], cima=(0, 0, 1))
    w = lambda i, j, d=.006: V[i, j] + [0, -d, 0]; b = [w(20, 5), w(20, 20), w(28, 20), w(28, 5)]; G = np.array([[w(i, j, .010 + .006 * math.sin((j - 5) / 15 * math.pi)) for j in range(5, 21)] for i in range(20, 29)]); q = loft(G, cb, fecha=False, tampas=False, ang=80); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .010; aplica(q); fi = corda_m('#d8c090')
    for L in ([w(i, 5, .015) for i in range(20, 29)], [w(28, j, .017 + .006 * math.sin((j - 5) / 15 * math.pi)) for j in range(5, 21)], [w(i, 20, .015) for i in range(20, 29)], [w(i, 12, .024) for i in range(20, 29)]): L = curva(np.array(L)[::3], 34); [tubo(L[k:k + 2], .0012, fi, 6) for k in range(0, 33, 2)]
    q = w(20, 9, .010); t = [torno([(0, -.05), (.008, -.05), (.010, 0), (.008, .05), (.011, .07), (0, .075)], madeira('#a06a34'), 18), poe(caixa((0, 0, .095), (.070, .022, .026), ferro(), .004), (0, 0, 0))]; [poe(k, q + [0, 0, .03], (0, 14, 0)) for k in t]; q = w(20, 16, .010); t = [torno([(0, -.04), (.009, -.04), (.011, .02), (.007, .045), (0, .046)], madeira('#7a3f1e'), 18), torno([(0, .04), (.004, .04), (.0035, .10), (.009, .104), (.009, .125), (0, .128)], aco(), 14, achata=.4)]; [poe(k, q + [0, 0, .015], (0, -10, 0)) for k in t]

def rufo(R, larg=.052, dobras=24, alto=.014, voltas=2, mat=None):
    """Gola franzida em volta do decote."""
    L = [l for l in beiras(R.F) if R.V[l][:, 2].mean() > 1.33][0]; P = R.V[L]; c0 = P.mean(0); an = np.unwrap(np.arctan2(P[:, 1] - c0[1], P[:, 0] - c0[0])); o = np.argsort(an % (2 * np.pi)); m = 300; a = np.linspace(0, 2 * np.pi, m, endpoint=False); B_ = np.stack([np.interp(a, (an % (2 * np.pi))[o], P[o][:, i], period=2 * np.pi) for i in range(3)], 1); B_ = ndi.gaussian_filter1d(B_, 6, axis=0, mode='wrap'); rd = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
    for cam_ in range(voltas): A = [B_ + rd * (larg - .010 * cam_) * t + np.array([0, 0, 1]) * (.006 + .018 * cam_ + alto * t ** .6 * np.sin(a * dobras + cam_ * 3))[:, None] for t in np.linspace(0, 1, 8)]; q = loft(A, mat or LINHO('#f2ead8', sujo=.8, escuro='#5a4630'), tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = .002; aplica(q)
@item('traje-de-artista')
def _():
    R = Roupa(VELUDO('#b3202a', padrao=junta_p(metade('#e0a21c'), faixas(('borda', .006, .022, '#2a1650')))), barra=.80, mangas=1.0, boca=.046, bufo=.035, gola=(.070, .076, -.05), saia=(.20, .17, .31, .27), pregas=(.10, 11), aperta=.8, dobra=.12); R.vivo(.003, ouro()); R.fim(); cinto3(R.T, 1.05, .030, COURO('#2a1650'), ouro(), ponta=0)
    botoes(R, 0, np.linspace(1.33, 1.10, 6), .0085, ouro())
    rufo(R)
    # guizos na barra
    L = beiras(R.F)[0]; p = R.V[L]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    for t in np.linspace(0, d[-1], 22)[:-1]: q = np.array([np.interp(t, d, p[:, i]) for i in range(3)]) - [0, 0, .014]; esfera(q, .0105, ouro(), 20); poe(caixa((0, 0, 0), (.015, .004, .003), liso('#1a0c04', .8), .0005), q + [0, -.0085, -.004])
@item('traje-de-clerigo', giro=14)
def _():
    R = Roupa(LINHO('#ece4d0', esc=8, padrao=faixas(('borda', .010, .052, '#8c1c2a', 'losango', '#e8bc58')), escuro='#4a3a26'), barra=.52, mangas=.98, boca=.105, gola=(.072, .080, -.05), saia=(.21, .185, .27, .24), pregas=(.05, 10), aperta=.25, dobra=.15, folga=.026); R.vivo(.0028, ouro()); R.fim(); corda_cinto(R, 1.03, corda_m('#e0b85a'), 2, .0060, .30)
    est = VELUDO('#8c1c2a', veludo=.5); w = .034
    for s in (-1, 1):
        cs = [(s * .060, .03, 1.43), (s * .072, -.05, 1.44)]; Z = np.linspace(1.36, .70, 40); c = np.array(cs + [R.p(s * (.078 + .004 * math.sin(z * 9)), z, .006) - [0, .004, 0] for z in Z]); c = ndi.gaussian_filter1d(c, 1.5, axis=0, mode='nearest'); x = np.linspace(-1, 1, 9); G = np.stack([c + [u * w, .012 * u * u, 0] for u in x], 1); q = loft(G, est, fecha=False, tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = .004; aplica(q)
        for u in (-.86, .86): tubo(c + [u * w, .006, 0] + [0, -.004, 0], .0022, ouro(), 8)
        f = c[-1]
        for u in np.linspace(-.9, .9, 13): tubo(curva([f + [u * w, 0, 0], f + [u * w * 1.02, -.002, -.03]], 6), .0016, ouro(), 6)
        g = c[-5] + [0, -.006, 0]; [poe(loft(np.stack([np.stack([[-a, 0, -b], [a, 0, -b], [a * .45, 0, 0], [a, 0, b], [-a, 0, b], [-a * .45, 0, 0]]) + [0, y, 0] for a, b, y in ((.0085, .019, 0), (.0085, .019, -.0025), (.007, .0175, -.004))]), ouro(), ang=20), g, (0, r, 0)) for r in (0, 90)]
        k = c[14] + [0, -.006, 0]; poe(torno([(.014, 0), (.017, .001), (.017, .003), (.014, .004), (.0125, .002), (.0125, 0)], ouro(), 32, tampas=False), k, (90, 0, 0))
@item('traje-de-cortesao', giro=22)
def _():
    gv = '#1f6a48'; R = Roupa(VELUDO(gv, padrao=faixas(('borda', .006, .024, '#caa04a', 'onda', '#0c3020'))), barra=.84, mangas=1.0, boca=.040, bufo=.042, gola=(.066, .072, -.05), saia=(.19, .16, .27, .23), pregas=(.07, 12), aperta=.8, cintura=1.06, dobra=.12); R.vivo(.0028, ouro()); R.fim(); cinto3(R.T, 1.06, .028, COURO('#1c1410'), ouro(), ponta=0); botoes(R, 0, np.linspace(1.36, 1.10, 9), .0075, ouro())
    for x in (.045, .085):
        for s in (-1, 1): tubo(R.linha([(s * x * .7, 1.38), (s * x, 1.28), (s * x * .75, 1.09)], .003), .0026, ouro(), 8)
    br = LINHO('#f4eee0', esc=12, escuro='#6a5a44')
    # rasgos das mangas com a camisa clara por baixo
    for s in (-1, 1):
        for f in (-1.15, -.55, .05):
            c = []
            for t in np.linspace(.20, .46, 14): e = OMBRO + (COTOV - OMBRO) / np.linalg.norm(COTOV - OMBRO) * t * .54; d = np.array([math.cos(f + .35), -.9 * math.cos(f), .3 + math.sin(f) * .2]); d /= np.linalg.norm(d); k = (R.m > .5) & (R.v[:, 0] * s > 0); V = R.V[k]; q = e * [s, 1, 1]; w = d * [s, 1, 1]; h = V - q; l = h @ w; j = np.argmin(np.linalg.norm(h - l[:, None] * w, axis=1) + 9 * (l < 0)); c.append(V[j] + R.N[k][j] * .001)
            c = ndi.gaussian_filter1d(np.array(c), 1.2, axis=0, mode='nearest'); u = np.sin(np.linspace(0, np.pi, 14)) ** .6; tubo(c, np.stack([.0135 * u + .0004, .008 * u + .0004], 1), br, 14, cima=(s, -.3, .3))
            [tubo(c + np.stack([k * .0145 * u, 0 * u - .002, 0 * u], 1), .0019, ouro(), 6) for k in (-1, 1)]
    # gola de renda e punhos
    rufo(R, .034, 30, .009, 2)
    for L in beiras(R.F):
        P = R.V[L]; c = P.mean(0)
        if abs(c[0]) < .25: continue
        ax = (PUNHO - COTOV) * [np.sign(c[0]), 1, 1]; ax /= np.linalg.norm(ax); P = P[::max(1, len(P) // 44)]; A = [c + (P - c) * (.95 + .35 * t) + ax * .040 * t + (P - c) * (.14 * t * np.sin(np.arange(len(P)) * 2.4))[:, None] for t in np.linspace(0, 1, 7)]; q = loft(A, br, tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = .002; k = q.modifiers.new('u', 'SUBSURF'); k.levels = k.render_levels = 1; k.quality = 1; k.use_limit_surface = False; aplica(q)
    broche(R.p(0, 1.365, .014), .016, ouro(), gema('#1a9a5a'))
@item('traje-de-explorador', giro=-20)
def _():
    R = Roupa(LINHO('#d2c29a', esc=8, escuro='#4a3a22'), barra=.80, mangas=.80, boca=.058, gola=(.078, .086, -.05), decote=.08, aperta=.4, dobra=.12); R.vivo(.0024, LINHO('#8a7850')); R.o['fica'] = 1
    J = Roupa(COURO('#6a4424', 6), barra=.84, folga=.030, sem_mangas=True, rigida=True, gola=(.092, .100, -.05), saia=(.205, .172, .235, .205), decote=.17, aperta=0); J.vivo(.0042, COURO('#3a2210')); lacos(J, lambda z: .016 + .05 * (z - 1.23) / .17, 1.34, 1.15, corda_m('#c8a870'), 5, .0026, latao()); 
    for s in (-1, 1): c = J.linha([(s * .055, .86), (s * .062, 1.1), (s * .12, 1.30)], .001, 60); [tubo(c[k:k + 2], .0014, corda_m('#c8a870'), 6) for k in range(0, 59, 2)]
    J.fim(.006); R.fim(); cb = COURO('#4a2a14'); cinto3(J.T, 1.03, .036, cb, latao()); T = J.T; F_ = lambda x, z: J.p(x, z, .007)
    c = curva([(.10, .05, 1.44), (.115, -.02, 1.445), F_(.095, 1.36), F_(.03, 1.25), F_(-.05, 1.15), F_(-.12, 1.07), (-.19, -.04, .985), (-.22, .02, .95)], 60); tubo(c, [(.015, .0028)] * 60, cb, sec=[(-1, -1), (-.9, 1), (.9, 1), (1, -1)], cima=(0, 1, 0)); bolsa((-.215, -.055, .985), .125, COURO('#7a4a26'), latao(), -40); bolsa(J.p(.115, 1.02, .014), .07, COURO('#7a4a26'), latao(), 25)
    for k in (20, 26, 32): p = c[k]; q = torno([(0, -.020), (.006, -.020), (.0075, 0), (.006, .018), (0, .020)], latao(), 16); poe(q, p + [0, -.010, 0], (0, 35, 0))
    # lenço no pescoço
    v = LA('#6e2018', uv='caixa'); a = np.linspace(0, 6.283, 90, endpoint=False); [tubo(np.stack([(.082 + k * .006) * np.cos(a), -.045 + (.088 + k * .004) * np.sin(a), 1.425 - k * .016 + .010 * np.sin(a) + .004 * np.sin(a * 5 + k)], 1), .016 + .002 * np.sin(a * 7 + k * 2), v, 16, fecha=True) for k in range(3)]
@item('traje-de-monge')
def _():
    m = LISA('#6b4a2c', esc=6, claro=.9); R = Roupa(m, barra=.50, mangas=1.0, boca=.105, gola=(.080, .088, -.05), saia=(.225, .20, .27, .245), pregas=(.045, 9), aperta=.35, dobra=.2, folga=.028); capuz_caido(LISA('#5c3e24', esc=6), R); R.fim(.006); corda_cinto(R, 1.03, corda_m('#d8c49a'), 3, .0065, .34); [esfera(R.p(.03, 1.02, .02) + [.0 + .022 * k, -.018, -.18 - .05 * k], .011, corda_m('#d8c49a'), 16) for k in (0,)]
@item('traje-de-nobre', giro=18)
def _():
    R = Roupa(foto('floral_jacquard', '#24407e', esc=3.2, veludo=.5, rug=.55, padrao=faixas(('borda', .0, .001, '#c89a3c')), mistura=.75), barra=.56, mangas=1.0, boca=.085, gola=(.080, .088, -.05), saia=(.21, .185, .28, .25), pregas=(.06, 10), aperta=.6, dobra=.18, folga=.026); R.vivo(.003, ouro()); fur = pelo_m('#5a3418', '#a87848'); L_ = lambda v, b, m: ((b < .036) & ~((v[:, 2] > 1.3))) | ((abs(v[:, 0]) < .030) & (v[:, 1] < -.02) & (v[:, 2] < 1.36) & (abs(v[:, 2] - 1.05) > .025))
    pelo_borda(R, fur, comp=.026, n=26000, onde=L_, raio=.0009); P, N = R.sorteia(9000, lambda v, b, m: (v[:, 2] > 1.335) & (abs(v[:, 0]) < .15)); pelagem(P, N, .040, .0010, fur, cai_=.5, tufo=.5); R.fim(); cinto3(R.T, 1.05, .032, COURO('#2a1a10'), ouro(), ponta=.12)
    c = np.array([(.13 * math.cos(a), 0, 1.345 + .10 * math.sin(a)) for a in np.linspace(math.pi * 1.02, math.pi * 1.98, 40)]); P = np.array([R.p(x, z, .040) for x, _, z in c]); P = ndi.gaussian_filter1d(P, 2, axis=0, mode='nearest'); corrente(P, .0085, ouro()); broche(P[20] + [0, -.006, -.022], .022, ouro(), gema('#c01028'))
@item('traje-de-realeza', giro=16)
def _():
    arm = pelo_m('#f4eee2', '#ffffff', .12); R = Roupa(VELUDO('#8a1020', padrao=faixas(('borda', .046, .078, '#5a0a16', 'losango', '#f0c050'))), barra=.48, mangas=1.0, boca=.098, gola=(.078, .086, -.05), saia=(.22, .19, .31, .28), pregas=(.06, 10), aperta=.6, dobra=.18, folga=.026); pelo_borda(R, arm, comp=.022, n=30000, raio=.0009, onde=lambda v, b, m: ((b < .042) & (v[:, 2] < 1.3)) | ((abs(v[:, 0]) < .032) & (v[:, 1] < -.02) & (v[:, 2] < 1.33) & (abs(v[:, 2] - 1.05) > .025)))
    # murça de arminho com as pintas pretas
    P, N = R.sorteia(42000, lambda v, b, m: (v[:, 2] > 1.27) & (abs(v[:, 0]) < .255) & (v[:, 2] - 1.27 > .0)); P = P + N * .014; pelagem(P, N, .028, .0010, arm, cai_=.7, tufo=.4); cs = R.sorteia(520, lambda v, b, m: (v[:, 2] > 1.285) & (abs(v[:, 0]) < .24)); esc_ = []; 
    for i in range(len(cs[0])):
        if all(np.linalg.norm(cs[0][i] - cs[0][j]) > .046 for j in esc_): esc_.append(i)
    g = np.random.default_rng(1); PP = np.vstack([cs[0][i] + cs[1][i] * .016 + g.normal(0, .0035, (60, 3)) for i in esc_]); NN = np.vstack([np.repeat(cs[1][i][None], 60, 0) for i in esc_]); pelagem(PP, NN, .032, .0013, pelo_m('#120c0c', '#2a2020', .1), cai_=.8, tufo=.8)
    P, N = R.sorteia(2, lambda v, b, m: b > 0); R.fim(); cinto3(R.T, 1.05, .036, COURO('#5a0a16'), ouro(), ponta=0); [esfera(p + [0, -.008, 0], .010, gema(k), 20) for p, k in ((R.p(x, 1.05, .008), k) for x, k in ((-.10, '#1a50c0'), (-.055, '#c01028'), (.055, '#c01028'), (.10, '#1a50c0')))]
    c = np.array([(.15 * math.cos(a), 0, 1.34 + .15 * math.sin(a)) for a in np.linspace(math.pi * 1.02, math.pi * 1.98, 50)]); P = np.array([R.p(x, z, .052) for x, _, z in c]); P = ndi.gaussian_filter1d(P, 2.5, axis=0, mode='nearest'); [broche(P[k], .015, ouro(), gema('#1a50c0' if k % 2 else '#c01028')) for k in range(3, 48, 6)]; tubo(P, .003, ouro(), 8); broche(P[25] + [0, -.008, -.034], .028, ouro(), gema('#1a50c0'))
@item('traje-de-sabio', giro=20)
def _():
    R = Roupa(LISA('#2c2e3c', esc=6, claro=1.1, padrao=faixas(('borda', .008, .020, '#8a7038'))), barra=.48, mangas=.92, boca=.125, gola=(.072, .080, -.05), decote=.15, saia=(.22, .195, .28, .25), pregas=(.05, 11), aperta=.3, dobra=.2, folga=.028); R.o['fica'] = 1
    R.gola(LINHO('#efe6d2', esc=9, uv='caixa', escuro='#4a3a26'), .05, abre=.12, fora=.006); mu = VELUDO('#8c2030', veludo=.5); a = np.linspace(-.5 * np.pi + .10, 1.5 * np.pi - .10, 120)
    for s in (-1, 1): Z = np.linspace(1.40, 1.02, 40); c = np.array([R.p(s * (.012 + .066 * np.clip((z - 1.22) / .15, 0, 1) + .012), z, .004) for z in Z]); c = ndi.gaussian_filter1d(c, 1.5, axis=0, mode='nearest'); G = np.stack([c + [s * u * .036, -.004 + .010 * u * u, 0] for u in np.linspace(0, 1, 7)], 1); q = loft(G, mu, fecha=False, tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = .004; aplica(q); tubo(c + [s * .036, .006, 0], .0018, ouro(), 8)
    capuz_caido(mu, R, alto=.22, largo=1.0); R.fim(); cinto3(R.T, 1.04, .026, COURO('#3a2414'), latao(), ponta=.10)
    # rolo e pena no cinto
    p = R.p(.125, 1.03, .024); poe(torno([(0, -.085), (.011, -.085), (.014, -.08), (.014, .08), (.011, .085), (0, .085)], papel('#e8d4a4'), 28), p, (0, 14, 0)); poe(torno([(.0145, -.006), (.016, -.004), (.016, .004), (.0145, .006)], VELUDO('#8c2030'), 28, tampas=False), p, (0, 14, 0))
@item('traje-de-viajante', giro=20)
def _():
    R = Roupa(LINHO('#5c6a38', esc=8), barra=.72, mangas=1.0, boca=.054, gola=(.074, .080, -.05), decote=.08, aperta=.5, dobra=.13); R.vivo(.0024, LINHO('#343e1e')); M = manto(LA('#5a4030', esc=6, claro=.9), frente=.26, barra=.55, R=R, larg=(.34, .28), folga=.045, bracos=True, quadros=34, vivo_=(.0026, LA('#3a281c')))
    capuz_caido(LA('#5a4030', esc=6, claro=.9), R, alto=.26, quadros=30); R.fim(); cinto3(R.T, 1.04, .036, COURO(), latao()); bolsa(R.p(-.11, 1.03, .012), .075, COURO('#6e3f1e'), latao(), -25); a, b = M.p(-.085, 1.36, .008), M.p(.085, 1.36, .008); broche(b, .021, latao(), None); corrente(curva([a, (a + b) / 2 + [0, -.02, -.018], b], 30), .005, latao())
@item('traje-para-o-frio', giro=20)
def _():
    R = Roupa(foto('scuba_suede', '#7a5230', esc=4, veludo=.4, rug=.85, padrao=faixas(('borda', .040, .056, '#8c2c20', 'losango', '#e8d0a0'))), barra=.66, mangas=1.0, boca=.070, folga=.040, gola=(.080, .088, -.05), saia=(.235, .21, .30, .27), aperta=.45, dobra=.9, massa=.5, estica=25); fur = pelo_m('#b09a7c', '#efe4d0', .4)
    pelo_borda(R, fur, comp=.040, n=30000, raio=.0011, tufo=.55, onde=lambda v, b, m: ((b < .040) & (v[:, 2] < 1.3)) | ((abs(v[:, 0]) < .026) & (v[:, 1] < -.02) & (v[:, 2] < 1.36) & (abs(v[:, 2] - 1.04) > .025))); a = np.random.default_rng(2).uniform(0, 6.283, 22000); f = np.random.default_rng(4).uniform(0, 6.283, 22000); C = np.stack([np.cos(a), np.sin(a), 0 * a], 1); N = C * np.cos(f)[:, None] + np.array([0, 0, 1.]) * np.sin(f)[:, None]; P = np.array([0, -.035, 1.425]) + C * [.112, .115, 1] + N * [.036, .036, .034] + np.array([0, 0, 1]) * (.024 * np.sin(a))[:, None]; pelagem(P, N, .048, .0012, fur, pent=C + [0, 0, -.6], cai_=.45, tufo=.55); tubo(np.stack([.112 * np.cos(q := np.linspace(0, 6.283, 60, endpoint=False)), -.035 + .115 * np.sin(q), 1.425 + .024 * np.sin(q)], 1), .034, LA('#8a765a', uv='caixa'), 20, fecha=True)
    R.fim(.007); cinto3(R.T, 1.04, .044, COURO('#4a2a14'), latao(), folga=.007)
    for z in (1.30, 1.21, 1.12, .95): p = R.p(0, z, .024); poe(torno([(0, -.034), (.005, -.032), (.0075, 0), (.005, .032), (0, .034)], osso('#d8c49a'), 18), p + [0, -.012, 0], (0, 90, 0)); [tubo(curva([p + [s * .05, .008, 0], p + [s * .02, -.010, .004], p + [0, -.018, 0]], 14), .003, COURO('#3a2210'), 8) for s in (-1, 1)]
