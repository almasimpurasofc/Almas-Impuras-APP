"""Roupas: o molde sai do corpo com folga, o Blender simula a queda do tecido e os enfeites seguem o molde (coordenadas de repouso)."""
from real import *
OMBRO, COTOV, PUNHO = np.array([.185, .012, 1.385]), np.array([.315, .02, 1.12]), np.array([.41, -.05, .90])
def simula(o, colisores, quadros=45, massa=.3, dobra=.4, estica=15, amort=5, dist=.004, encolhe=None, prega=None, auto=True, ar=1.0, vento=None):
    s = S(); s.frame_start = 1; s.frame_end = quadros
    for c in colisores:
        if not any(m.type == 'COLLISION' for m in c.modifiers): c.modifiers.new('c', 'COLLISION')
        c.collision.thickness_outer = dist; c.collision.cloth_friction = 12
    m = o.modifiers.new('p', 'CLOTH'); q = m.settings; q.quality = 6; q.mass = massa; q.tension_stiffness = q.compression_stiffness = estica; q.shear_stiffness = estica * .5; q.bending_stiffness = dobra; q.tension_damping = q.compression_damping = amort; q.shear_damping = amort; q.air_damping = ar
    if encolhe is not None: g = o.vertex_groups.new(name='enc'); [g.add([int(i)], float(w), 'REPLACE') for i, w in enumerate(encolhe) if w > 0]; q.vertex_group_shrink = 'enc'; q.shrink_min = 0; q.shrink_max = .55
    if prega is not None: g = o.vertex_groups.new(name='pin'); [g.add([int(i)], float(w), 'REPLACE') for i, w in enumerate(prega) if w > 0]; q.vertex_group_mass = 'pin'; q.pin_stiffness = 1
    k = m.collision_settings; k.collision_quality = 3; k.distance_min = dist; k.use_self_collision = auto; k.self_distance_min = dist * .8; m.point_cache.frame_end = quadros
    for f in range(1, quadros + 1): s.frame_set(f)
    aplica(o); s.frame_set(1); return o
def braco(v):
    """t = quanto do braço (0 ombro, 1 punho), r = distância até o eixo, lado, ângulo em volta."""
    s = np.where(v[:, 0] >= 0, 1., -1.); q = v * np.stack([s, 0 * s + 1, 0 * s + 1], 1); a, b, c = OMBRO, COTOV, PUNHO; L1, L2 = np.linalg.norm(b - a), np.linalg.norm(c - b); u1, u2 = (b - a) / L1, (c - b) / L2
    t1 = (q - a) @ u1; t2 = (q - b) @ u2; p1 = a + np.clip(t1, -.05, L1)[:, None] * u1; p2 = b + np.clip(t2, 0, L2 * 1.2)[:, None] * u2; d1, d2 = np.linalg.norm(q - p1, axis=1), np.linalg.norm(q - p2, axis=1); k = d2 < d1; r = np.where(k, d2, d1); t = np.where(k, L1 + np.maximum(t2, 0), t1) / (L1 + L2)
    u = np.where(k[:, None], u2, u1); w = q - np.where(k[:, None], p2, p1); n = np.cross(u, [0, 1, 0]); n /= np.linalg.norm(n, axis=1)[:, None]; ang = np.arctan2((w * n).sum(1), w[:, 1]); return t, r, s, ang
_G = {}
def dist_corpo(res, z0=.60):
    cx = ((-.56, .56), (-.30, .28), (z0, 1.50)); B = corpo(2); v = verts(B); n = normais(B); t, r, s, a = braco(v); k = (v[:, 2] < 1.47) & (v[:, 2] > .70) & ~((abs(v[:, 0]) > .22) & (t > 1.02)); m = malha_de(v[k], [(0, 1, 2)]); e = [np.arange(p, q + res, res) for p, q in cx]; X, Y, Z = np.meshgrid(*e, indexing='ij'); Q = np.stack([X, Y, Z], -1).reshape(-1, 3)
    d, i = cKDTree(v[k]).query(Q, k=4, workers=4); g = ((Q[:, None] - v[k][i]) * n[k][i]).sum(-1).mean(1); bpy.data.objects.remove(m); bpy.data.objects.remove(B); D = (np.sign(g) * d[:, 0]).reshape(X.shape); D[Z < .74] = 9; return X, Y, Z, D, cx
def molde(barra=.70, saia=(.23, .20, .30, .26), pregas=(0, 0), folga=.022, mangas=1.0, boca=.055, bufo=0.0, gola=(.098, .108, -.045), res=.012, decote=0.0, sem_mangas=False, cintura=1.04):
    """Roupa aberta na gola, nos punhos e na barra. saia = raios (x, y) na cintura e na barra; boca = raio do punho; decote = corte em V na frente."""
    X, Y, Z, d, cx = dist_corpo(res, min(barra - .05, .95)); P = np.stack([X, Y, Z], -1).reshape(-1, 3); t, r, s, a = braco(P); t, r = t.reshape(X.shape), r.reshape(X.shape); g = d - folga; g[(abs(X) > .19) & (t > .12)] = 9; an = np.arctan2(Y, X)
    if not sem_mangas: rb = np.interp(t, [0, .15, .5, .85, 1.05], [.078, .080, .062 + bufo * .6 + boca * .1, .045 + bufo + boca * .25, boca]); g = une(g, np.where((t > .02) & (t < mangas + .05), r - rb, 9.), .035)
    k = np.clip((cintura + .02 - Z) / (cintura + .02 - barra), 0, 1); f = 1 + pregas[0] * np.sin(an * pregas[1]) * k; rx, ry = (saia[0] * .74 + (saia[2] - saia[0] * .74) * k ** .8) * f, (saia[1] * .70 + (saia[3] - saia[1] * .70) * k ** .8) * f; q = np.sqrt((X / rx) ** 2 + ((Y + .022) / ry) ** 2); sk = (q - 1) * np.minimum(rx, ry); sk[Z > cintura + .05] = 9; g = une(g, sk, .03)
    v, F = pele(np.pad(g, 1, constant_values=.05), [(c[0] - res, 0) for c in cx], res); v = relaxa(v, F, 12)
    def resta(v):
        t, r, s, a = braco(v); c = v[:, 2] - barra; k = np.clip((cintura + .02 - v[:, 2]) / (cintura + .02 - barra), 0, 1); fora = np.sqrt((v[:, 0] / (saia[0] * .74 + (saia[2] - saia[0] * .74) * k ** .8)) ** 2 + ((v[:, 1] + .022) / .3) ** 2) > 1.12
        if not sem_mangas: c = np.where((abs(v[:, 0]) > .2) & (r < boca + bufo + .06) & (t > .5) & (fora | (v[:, 2] > cintura)), (mangas - t) * .55, c)
        else: c = np.where(v[:, 2] > 1.1, np.minimum(c, .195 - abs(v[:, 0]) - .25 * np.clip(1.33 - v[:, 2], 0, .1)), c)
        ne = np.sqrt((v[:, 0] / gola[0]) ** 2 + ((v[:, 1] - gola[2]) / gola[1]) ** 2) - 1; c = np.where(v[:, 2] > 1.28, np.minimum(c, ne * .09), c)
        if decote: z0 = 1.40 - decote; c = np.where((v[:, 1] < -.02) & (v[:, 2] > z0 - .03), np.minimum(c, (abs(v[:, 0]) - .060 * (v[:, 2] - z0) / decote) * .9), c)
        return c
    v, F = apara(v, F, resta); c = maior(F, len(v)); u = np.unique(F[c]); m = np.full(len(v), -1); m[u] = range(len(u)); return v[u], m[F[c]]
def apara(v, F, campo_):
    """Corta a malha na linha zero do campo (fica o positivo), com beira lisa."""
    v = v.copy(); c = campo_(v); E = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); k = c[E[:, 0]] * c[E[:, 1]] < 0; E = E[k]; t = c[E[:, 0]] / (c[E[:, 0]] - c[E[:, 1]]); X = v[E[:, 0]] + (v[E[:, 1]] - v[E[:, 0]]) * t[:, None]
    for q, i in ((t < .33, 0), (t > .67, 1)): v[E[q, i]] = X[q]; c[E[q, i]] = 0
    n = len(v); mid = {}; N = []; R = []
    def meio(a, b):
        e = (min(a, b), max(a, b))
        if e not in mid: t = c[a] / (c[a] - c[b]); mid[e] = n + len(N); N.append(v[a] + (v[b] - v[a]) * t)
        return mid[e]
    pos = (c[F] >= 0).all(1) & (c[F] > 0).any(1); R = F[pos].tolist()
    for f in F[~pos & (c[F] > 0).any(1)].tolist():
        L = []
        for i in range(3):
            a, b = f[i], f[(i + 1) % 3]
            if c[a] >= 0: L.append(a)
            if c[a] * c[b] < 0: L.append(meio(a, b))
        R += [[L[0], L[i], L[i + 1]] for i in range(1, len(L) - 1)]
    v, R = np.vstack([v, np.array(N).reshape(-1, 3)]), np.array(R); R = R[(R[:, 0] != R[:, 1]) & (R[:, 1] != R[:, 2]) & (R[:, 0] != R[:, 2])]; _, i = np.unique(np.sort(R, 1), axis=0, return_index=True); return v, R[np.sort(i)]
def maior(F, n):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, l = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n))); return l[F[:, 0]] == np.bincount(l).argmax()
def beiras(F):
    """Voltas da borda aberta, da maior para a menor."""
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); k = np.sort(e, 1); _, i, c = np.unique(k, axis=0, return_index=True, return_counts=True); e = e[i[c == 1]]; prox = {}; [prox.setdefault(int(a), int(b)) for a, b in e]; R = []
    while prox:
        a, b = next(iter(prox.items())); L = [a]
        while b in prox and b != L[0]: L.append(b); b = prox.pop(b)
        prox.pop(a, None); R.append(L) if len(L) > 12 else None
    return sorted(R, key=len, reverse=True)
def veste(v, F, mat, saia=(.23, .20, .30, .26), barra=.70, mangas=1.0, aperta=.0, cintura=1.04, quadros=40, colide=(), dobra=.35, grosso=.004, massa=.3, gola=(.098, .108, -.045), prega=None, nome='roupa', estica=15):
    """Cria, simula e devolve (objeto, repouso, faces). O corpo que segura o tecido sai no fim."""
    o = malha_de(v, F, nome, mat); t, r, s, a = braco(v); sa = saia; k_ = np.clip((cintura + .02 - v[:, 2]) / (cintura + .02 - barra), 0, 1); arm = (abs(v[:, 0]) > .19) & (t > .05) & (t < mangas + .1) & (r < .16) & ((v[:, 2] > cintura) | (np.sqrt((v[:, 0] / (sa[0] * .74 + (sa[2] - sa[0] * .74) * k_ ** .8)) ** 2 + ((v[:, 1] + .022) / .3) ** 2) > 1.12))
    u = np.where(arm, a * .07, np.arctan2(v[:, 0], -(v[:, 1] + .02)) * .19); w = np.where(arm, t * .55, v[:, 2]); uv = o.data.uv_layers.new(name='UVMap'); li = np.array(F).ravel(); UU = u[li].reshape(-1, 3); LL = np.where(arm[np.array(F)], 2 * np.pi * .07, 2 * np.pi * .19); UU = UU - np.round((UU - UU[:, :1]) / LL) * LL; uv.data.foreach_set('uv', np.stack([UU.ravel(), w[li]], 1).ravel())
    ne = np.sqrt((v[:, 0] / gola[0]) ** 2 + ((v[:, 1] - gola[2]) / gola[1]) ** 2) - 1; bz = np.minimum(np.where(arm, (mangas - t) * .55, v[:, 2] - barra), np.where(v[:, 2] > 1.3, np.maximum(ne, 0) * .085, 9))
    ao = np.where(v[:, 2] > 1.30, np.arctan2(v[:, 0], v[:, 1] - gola[2]) * gola[0] * 1.1, np.arctan2(v[:, 0], -(v[:, 1] + .02)) * .25); ao = np.where(arm, a * .06, ao)
    for n, x in (('ao', ao), ('borda', bz), ('manga', arm.astype(float)), ('rz', v[:, 2]), ('rx', v[:, 0]), ('ry', v[:, 1])): at = o.data.attributes.new(n, 'FLOAT', 'POINT'); at.data.foreach_set('value', x.astype(np.float32))
    enc = np.exp(-((v[:, 2] - cintura) / .022) ** 4) * (~arm) * aperta if aperta else None
    cai(o, colide or [manequim()], quadros, massa=massa, dobra=dobra, encolhe=enc, prega=prega, estica=estica); return o
def cai(o, colide, quadros=40, **k):
    """simula com memória em disco; os colisores que não são roupa (sem 'fica') somem no fim."""
    import hashlib; h = hashlib.md5(verts(o).astype(np.float32).tobytes())
    for c in colide: h.update(verts(c).astype(np.float32).tobytes())
    for q in sorted(k): h.update((q + (repr(k[q]) if not isinstance(k[q], np.ndarray) else str(round(float(np.sum(k[q])), 3)))).encode())
    h.update(str(quadros).encode()); cam = f'{CC0}/sim/{h.hexdigest()[:14]}.npy'
    if os.path.exists(cam): poe_v(o, np.load(cam))
    else: simula(o, colide, quadros, **k); os.makedirs(f'{CC0}/sim', exist_ok=True); np.save(cam, verts(o).astype(np.float32))
    for c in colide:
        c.modifiers.clear()
        if not c.get('fica'): bpy.data.objects.remove(c)
    return o
def manequim(bracos=True, cabeca=True, nivel=1, infla=0.0):
    if not bracos: return sem_bracos(cabeca)
    o = corpo(nivel); v = verts(o); t, r, s, a = braco(v); k = np.ones(len(v), bool)
    if not bracos: k &= ~((t > .10) & (abs(v[:, 0]) > .2) & (r < .12)) & ~((abs(v[:, 0]) > .3) & (v[:, 2] < 1.1))
    if not cabeca: k &= v[:, 2] < 1.46
    if infla: poe_v(o, v + normais(o) * infla)
    if not k.all():
        import bmesh; b = bmesh.new(); b.from_mesh(o.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.where(~k)[0]], context='VERTS'); b.to_mesh(o.data); b.free()
    o.data.materials.clear(); return o
def sem_bracos(cabeca):
    """Manequim de alfaiate: ombro fechado e redondo, sem braços."""
    X, Y, Z, d, cx = dist_corpo(.012, .60); h = tira(-d, -(0 * d + (abs(X) - .200)), .03) if 0 else -une(-d, -(abs(X) - .200), .05); h = ndi.gaussian_filter(np.minimum(np.where(abs(X) < .3, h, .2), capsula(X, Y, Z, (-.165, .01, 1.375), (.165, .01, 1.375), .050)), 1.2); v, F = pele(np.pad(h, 1, constant_values=.05), [(c[0] - .012, 0) for c in cx], .012); c = maior(F, len(v)); F = F[c]
    if cabeca: o = corpo(1); w = verts(o); f = np.array([p.vertices[:] for p in o.data.polygons if len(p.vertices) == 4]); f = f[(w[f][:, :, 2] > 1.42).all(1)]; f = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); F = np.vstack([F, f + len(v)]); v = np.vstack([v, w]); bpy.data.objects.remove(o)
    u, i = np.unique(F, return_inverse=True); return malha_de(v[u], i.reshape(-1, 3), 'manequim')
def grade(P, mat, fecha=False, uv=(1, 1), nome='g'):
    """Pano em grade (n linhas × m colunas), em triângulos alternados."""
    n, m = P.shape[:2]; F = []; k = m if fecha else m - 1
    for i in range(n - 1):
        for j in range(k): a, b, c, d = i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j; F += [(a, b, c), (a, c, d)] if (i + j) % 2 else [(a, b, d), (b, c, d)]
    o = malha_de(P.reshape(-1, 3), np.array(F), nome, mat); u = o.data.uv_layers.new(name='UVMap'); L = np.array(F).ravel(); J, I_ = L % m, L // m; J = J.reshape(-1, 3); J = np.where((J.max(1) - J.min(1) > m / 2)[:, None] & (J < m / 2), J + m, J).ravel(); u.data.foreach_set('uv', np.stack([J / m * uv[0], I_ / n * uv[1]], 1).ravel())
    i, j = np.divmod(np.arange(n * m), m)
    for q, x in (('gi', i / (n - 1)), ('gj', j / max(k, 1))): o.data.attributes.new(q, 'FLOAT', 'POINT').data.foreach_set('value', x.astype(np.float32))
    return o, np.array(F)
class Roupa:
    """Molde + queda + endereços: p(x, z) dá o ponto do tecido que no molde estava ali."""
    def __init__(s, mat, colide=None, molde_=None, rigida=False, **k):
        g = k.get('gola', (.098, .108, -.045)); k['gola'] = (max(g[0], .080), max(g[1], .099), -.052) if not rigida else g
        M = {q: k[q] for q in ('barra', 'saia', 'pregas', 'folga', 'mangas', 'boca', 'bufo', 'gola', 'res', 'decote', 'sem_mangas', 'cintura') if q in k}; C = {q: k[q] for q in ('barra', 'saia', 'mangas', 'aperta', 'cintura', 'quadros', 'dobra', 'massa', 'gola', 'estica') if q in k}
        s.v, s.F = molde(**M); s.k = k; s.o = veste(s.v, s.F, mat, colide=colide or (), **dict(C, quadros=1) if rigida else C) if not rigida else s._dura(mat, C)
        if 'forma' in k: poe_v(s.o, k['forma'](verts(s.o)))
        s.V, s.N = verts(s.o).copy(), normais(s.o).copy(); m = np.empty(len(s.V), np.float32); s.o.data.attributes['manga'].data.foreach_get('value', m); s.T = s.V[m < .5]; b = np.empty(len(s.V), np.float32); s.o.data.attributes['borda'].data.foreach_get('value', b); s.b, s.m = b, m
    def _dura(s, mat, C):
        global cai; c, cai = cai, lambda o, colide, *a, **k: ([bpy.data.objects.remove(q) for q in colide if not q.get('fica')], o)[1]
        try: return veste(s.v, s.F, mat, **C)
        finally: cai = c
    def i(s, x, z, frente=True): k = (s.v[:, 1] < -.02) if frente else (s.v[:, 1] > 0); d = (s.v[:, 0] - x) ** 2 + (s.v[:, 2] - z) ** 2 + 9 * ~k; return int(d.argmin())
    def p(s, x, z, fora=.004, frente=True): q = s.i(x, z, frente); return s.V[q] + s.N[q] * fora
    def linha(s, pts, fora=.005, n=40, frente=True): c = curva([(x, 0, z) for x, z in pts], n); P = np.array([s.p(x, z, fora, frente) for x, _, z in c]); return ndi.gaussian_filter1d(P, 1.6, axis=0, mode='nearest')
    def mer(s, na=360, nz=420, lado=0, c=(0, -.025), t0=.0):
        """Linhas da barra ao pescoço (lado 0) ou do punho ao ombro (lado ±1): P, N (na, nz, 3) e a distância L."""
        from scipy.interpolate import LinearNDInterpolator as Li
        if not lado: k = np.where((s.m < .5) & (abs(s.v[:, 0]) < .30))[0]; a = np.arctan2(s.v[k, 1] - c[1], s.v[k, 0] - c[0]); w = s.v[k, 2]; e0, e1, esc = s.k.get('barra', .70), s.v[k, 2].max(), .20
        else: t, r, sd, an = braco(s.v); k = np.where((sd * lado > 0) & (t > .02) & (abs(s.v[:, 0]) > .17) & (r < .2) & ((s.m > .5) | (t < .16)))[0]; a = an[k]; w = -t[k] * .54; e0, e1, esc = -s.k.get('mangas', 1.) * .54, -.03, .07
        pts = np.concatenate([np.stack([(a + q) * esc, w], 1) for q in (-2 * np.pi, 0, 2 * np.pi)]); I_ = Li(pts, np.tile(np.hstack([s.V[k], s.N[k]]), (3, 1))); A = np.linspace(-np.pi, np.pi, na, endpoint=False); Z = np.linspace(e0 + 1e-4, e1, nz); G = I_(np.stack(np.meshgrid(A * esc, Z, indexing='ij'), -1)); P, N = G[..., :3], G[..., 3:]; d = np.linalg.norm(np.diff(P, axis=1), axis=2); d[(d > .05)] = np.nan; L = np.zeros((na, nz)); L[:, 1:] = np.nancumsum(np.nan_to_num(d), 1); L[np.isnan(P[..., 0])] = np.nan; return P, N, L, A
    def fileiras(s, pv, ph, lado=0, l0=0.0, l1=9., fora=0.0, alterna=.5, **k):
        """Fileiras iguais de baixo para cima: pontos, normais, direção para cima, número da fileira."""
        P, N, L, A = s.mer(lado=lado, **k); na = len(A); R = []; topo = np.nanmax(L)
        for j, l in enumerate(np.arange(l0, min(l1, topo), pv)):
            q = np.full((na, 9), np.nan)
            for i in range(na):
                g = ~np.isnan(L[i]); x = L[i][g]
                if len(x) < 5 or l > x[-1] or l < x[0] - .01: continue
                p, n = P[i][g], N[i][g]; f = lambda M, u: np.array([np.interp(u, x, M[:, c]) for c in range(3)]); c0 = f(p, l); u = f(p, min(l + .008, x[-1])) - f(p, max(l - .008, x[0])); q[i] = np.r_[c0, f(n, l), u]
            ok = ~np.isnan(q[:, 0])
            if ok.sum() < 8: continue
            Q = np.vstack([q, q[:1]]); d = np.linalg.norm(np.diff(Q[:, :3], axis=0), axis=1); d = np.where(np.isnan(d) | (d > .06), np.nan, d); cu = np.r_[0, np.cumsum(np.nan_to_num(d, nan=.0001))]; m = max(4, int(round(cu[-1] / ph))); x = (np.arange(m) + (j % 2) * alterna) * cu[-1] / m; i = np.clip(np.searchsorted(cu, x, 'right') - 1, 0, na - 1); f = (x - cu[i]) / np.maximum(cu[i + 1] - cu[i], 1e-9); g = Q[i] * (1 - f[:, None]) + Q[i + 1] * f[:, None]; g = g[~np.isnan(g).any(1)]; R.append(np.hstack([g, np.full((len(g), 1), j)]))
        R = np.vstack(R); n = R[:, 3:6] / np.linalg.norm(R[:, 3:6], axis=1)[:, None]; u = R[:, 6:9]; u = u - n * (u * n).sum(1)[:, None]; u /= np.maximum(np.linalg.norm(u, axis=1), 1e-9)[:, None]; return R[:, :3] + n * fora, n, u, R[:, 9].astype(int)
    def gola(s, mat, larg=.06, abre=.0, bico=0.0, nb=13, fora=.007, folho=0.0, nf=24, grosso=.0025, frente=0.0, nt=14, ini=0.0):
        """Gola deitada medida pelo tecido, do decote para fora; bico = renda; folho = franzido; frente = mais comprida na frente."""
        P, N, L, A = s.mer(na=420); top = np.nanmax(L, 1); top = ndi.gaussian_filter1d(top, 4, mode='wrap'); rows = []; ab = abs((A + np.pi / 2 + np.pi) % (2 * np.pi) - np.pi)
        for t in np.linspace(0, 1, nt):
            l = larg * (1 + frente * np.exp(-(ab / .8) ** 2)); l = l + bico * (abs(np.sin(A * nb)) ** .6 - .5) * max(0, t - .7) * 3.3; x = top - ini - l * t; q = np.empty((len(A), 3)); m = q.copy()
            for i in range(len(A)): g = ~np.isnan(L[i]); q[i] = [np.interp(x[i], L[i][g], P[i][g][:, c]) for c in range(3)]; m[i] = [np.interp(x[i], L[i][g], N[i][g][:, c]) for c in range(3)]
            rows.append(q + m * np.asarray(fora * (.7 + 1.1 * math.sin(min(1, t * 1.3) * math.pi)) + folho * t * (1 + np.sin(A * nf))).reshape(-1, 1))
        G = np.array(rows); k = ab > abre
        if abre: i0 = int(np.argmin(ab)); G = np.roll(G, -i0, 1); k = np.roll(k, -i0); G = G[:, k]
        sg = 2.0 if not (bico or folho) else .8; G = ndi.gaussian_filter(G, (.6, sg, 0), mode=('nearest', 'nearest' if abre else 'wrap', 'nearest')); q = loft(G, mat, fecha=not abre, tampas=False, ang=80); q.modifiers.new('s', 'SOLIDIFY').thickness = grosso; return aplica(q), G
    def fim(s, grosso=.004, sub=1): return acaba(s.o, grosso, sub)
    def vivo(s, raio, mat, qual=None): return cordao(s.o, s.F, raio, mat, qual)
    def sorteia(s, n, onde):
        """Pontos e normais ao acaso na região onde(v, borda, manga)."""
        A = s.V[s.F]; ar = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); ok = onde(s.v, s.b, s.m)[s.F].all(1); ar = ar * ok; return espalha(s.V, s.N, s.F, ar, n)
def espalha(V, N, F, peso, n):
    g = np.random.default_rng(3); f = g.choice(len(F), n, p=peso / peso.sum()); a, b = g.random(n), g.random(n); k = a + b > 1; a[k], b[k] = 1 - a[k], 1 - b[k]; w = np.stack([1 - a - b, a, b], 1)[..., None]; return (V[F[f]] * w).sum(1), (N[F[f]] * w).sum(1)
@guarda
def pelo_m(cor='#e8dcc8', ponta=None, var=.35, rug=.5):
    n = No('pelo'); c = srgb(cor); p = srgb(ponta) if ponta else tuple(min(1, x * 1.35) for x in c); h = n('HairInfo', 1); r = n('HairInfo', 4 if len(n.u.outputs) > 4 else 0); r = n.u.outputs['Random']; b = n.rampa(h, (.0, tuple(x * .35 for x in c)), (.45, c), (1, p)); b = n.mist(n.conta('MULTIPLY', r, var), b, tuple(x * .35 for x in c)); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=rug, Sheen_Weight=.3))
def pelagem(P, N, comp, raio, mat, pent=(0, 0, -1), cai_=.6, tufo=.35, seg=6, var=.35, onda=0.0, cres=None):
    """Fios de verdade. pent = para onde deita (vetor ou um por fio); cai_ = 0 em pé, 1 deitado; tufo = junta em mechas."""
    g = np.random.default_rng(5); n = len(P); N = N / np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]; C = np.broadcast_to(np.asarray(pent, float), (n, 3)); C = C - N * (C * N).sum(1)[:, None]; C = C / np.maximum(np.linalg.norm(C, axis=1), 1e-6)[:, None]; L = np.broadcast_to(np.asarray(comp, float), (n,)) * (1 + g.uniform(-var, var, n)); J = g.normal(0, .22, (n, 3))
    D = N * (1 - cai_) + C * cai_ + J; D /= np.linalg.norm(D, axis=1)[:, None]; D0 = N * (1 - cai_ * .5) + C * cai_ * .5 + J * .6; D0 /= np.linalg.norm(D0, axis=1)[:, None]; t = np.linspace(0, 1, seg); S_ = np.zeros((n, seg, 3))
    for k in range(seg): S_[:, k] = P + (D0 * (t[k] - t[k] ** 2 / 2)[..., None] + D * (t[k] ** 2 / 2)) * L[:, None] * 1.0
    if onda: S_ += (np.sin(t * 9 + g.uniform(0, 6, (n, 1)))[..., None] * t[None, :, None] ** 1.2 * onda * L[:, None, None]) * np.cross(N, C)[:, None]
    if tufo: c = cKDTree(P[::14]); _, i = c.query(P); M = S_[::14][i]; S_ += (M - S_) * (tufo * t[None, :, None] ** 1.5)
    h = bpy.data.hair_curves.new('pelo'); h.add_curves([seg] * n); h.attributes['position'].data.foreach_set('vector', S_.astype(np.float32).ravel()); r = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', (raio * (1 - .85 * np.tile(t, n) ** 1.6)).astype(np.float32)); h.materials.append(mat); o = bpy.data.objects.new('pelo', h); bpy.context.collection.objects.link(o); S().cycles_curves.shape = 'RIBBONS'; return o
def faixas(*L):
    """Barrados e bordados: (atributo, de, até, cor[, desenho[, cor do desenho]]). desenho: 'losango', 'onda', 'ponto'."""
    def f(n, b):
        for at, a, c, cor, *r in L:
            x = n('Attribute', 2, dict(attribute_name=at)); m = n.conta('MULTIPLY', n.conta('GREATER_THAN', x, a), n.conta('LESS_THAN', x, c)); q = srgb(cor)
            if r:
                u = n('Attribute', 2, dict(attribute_name='ao')); u = n.conta('MULTIPLY', u, dict(losango=38., onda=30., ponto=52.)[r[0]]); h = n.conta('ABSOLUTE', n.conta('DIVIDE', n.conta('SUBTRACT', x, (a + c) / 2), (c - a) / 2)); tri = n.conta('MULTIPLY', n.conta('ABSOLUTE', n.conta('SUBTRACT', n.conta('FRACT', u), .5)), 2.)
                if r[0] == 'losango': d = n.conta('MULTIPLY', n.conta('LESS_THAN', n.conta('ADD', tri, h), .85), n.conta('GREATER_THAN', n.conta('ADD', tri, h), .35)); d = n.conta('MAXIMUM', d, n.conta('GREATER_THAN', h, .82))
                elif r[0] == 'onda': d = n.conta('LESS_THAN', n.conta('ABSOLUTE', n.conta('SUBTRACT', n.conta('MULTIPLY', tri, 1.3), n.conta('ADD', h, .1))), .22)
                else: d = n.conta('LESS_THAN', n.conta('ADD', n.conta('POWER', tri, 2.), n.conta('POWER', n.conta('MULTIPLY', h, 1.5), 2.)), .4)
                m2 = n.conta('MULTIPLY', m, d); b = n.mist(m, b, q); b = n.mist(m2, b, srgb(r[1] if len(r) > 1 else '#e0b050'))
            else: b = n.mist(n.conta('MULTIPLY', m, .92), b, q)
        return b
    return f
def metade(cor, at='rx', corte_=0.0, manga=False):
    def f(n, b):
        m = n.conta('GREATER_THAN', n('Attribute', 2, dict(attribute_name=at)), corte_); return n.mist(m, b, n.mist(.92, b, n.mist(1.0, n.mist(1.0, b, srgb(cor), 'COLOR'), srgb(cor), 'MIX')))
    return f
def junta_p(*f): return lambda n, b: [b := g(n, b) for g in f][-1]
def fina(o):
    """Subdivisão de Loop em numpy (a do Blender estoura a memória nestas malhas). Leva UV e atributos."""
    m = o.data; n = len(m.vertices); T = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', T)
    if len(T) != 3 * len(m.polygons): return o
    T = T.reshape(-1, 3); v = verts(o); E = np.sort(np.stack([T, np.roll(T, -1, 1)], -1).reshape(-1, 2), 1); U, inv, c = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1, 3); op = np.roll(T, -2, 1).ravel(); so = np.zeros((len(U), 3)); np.add.at(so, inv.ravel(), v[op]); d = c == 2; me = v[U].mean(1); X = np.where(d[:, None], v[U].sum(1) * .375 + so * .125, me); mi = np.zeros((len(U), 3)); viz = np.zeros((n, 3)); gr = np.zeros(n)
    bo = np.zeros(n, bool); bo[U[~d]] = True
    for a, b in ((0, 1), (1, 0)): k = d & ~bo[U[:, a]] | (~d); np.add.at(viz, U[k, a], v[U[k, b]]); np.add.at(gr, U[k, a], 1)
    be = np.where(gr > 3, 3 / (8 * np.maximum(gr, 1)), .1875); w = np.where(bo[:, None], v * .75 + viz * .125, v * (1 - gr * be)[:, None] + viz * be[:, None]); w[gr == 0] = v[gr == 0]; w[bo & (gr != 2)] = v[bo & (gr != 2)]
    M = inv + n; F = np.stack([np.stack([T[:, 0], M[:, 0], M[:, 2]], 1), np.stack([M[:, 0], T[:, 1], M[:, 1]], 1), np.stack([M[:, 2], M[:, 1], T[:, 2]], 1), M], 1).reshape(-1, 3)
    q = bpy.data.meshes.new('f'); q.from_pydata(np.vstack([w, X]).tolist(), [], F.tolist()); q.polygons.foreach_set('use_smooth', [True] * len(F))
    for u in m.uv_layers: x = np.empty(len(T) * 6); u.data.foreach_get('uv', x); x = x.reshape(-1, 3, 2); y = (x + np.roll(x, -1, 1)) / 2; q.uv_layers.new(name=u.name).data.foreach_set('uv', np.stack([np.stack([x[:, 0], y[:, 0], y[:, 2]], 1), np.stack([y[:, 0], x[:, 1], y[:, 1]], 1), np.stack([y[:, 2], y[:, 1], x[:, 2]], 1), y], 1).ravel())
    for a in m.attributes:
        if a.domain == 'POINT' and a.data_type == 'FLOAT': x = np.empty(n, np.float32); a.data.foreach_get('value', x); q.attributes.new(a.name, 'FLOAT', 'POINT').data.foreach_set('value', np.r_[x, x[U].mean(1)].astype(np.float32))
    [q.materials.append(z) for z in m.materials]; o.data = q; o.vertex_groups.clear(); return o
def acaba(o, grosso=.004, sub=1):
    o.data.validate(); o = fina(o) if sub else o; m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = grosso; m.offset = 1; m.use_quality_normals = True; o.modifiers.new('l', 'CORRECTIVE_SMOOTH').iterations = 3
    return aplica(o)
def cordao(o, F, raio, mat, qual=None):
    v = verts(o); R = []
    for i, L in enumerate(beiras(np.asarray(F))):
        if qual is None or qual(v[L].mean(0), i): p = v[L]; k = 3; p = (np.roll(p, 1, 0) + p * 2 + np.roll(p, -1, 0)) / 4; R.append(tubo(p[::2], raio, mat, 10, True))
    return R
def tronco_de(o):
    """Pontos sem as mangas, para medir a cintura."""
    m = np.empty(len(o.data.vertices), np.float32); o.data.attributes['manga'].data.foreach_get('value', m); return verts(o)[m < .5]
def anel_em(V, z, n=160, folga=.003, alt=.0, c=(0, -.02), lim=.24):
    """Contorno de fora do tronco na altura z (para cinto e faixa)."""
    k = (abs(V[:, 2] - z) < .012 + alt) & (abs(V[:, 0]) < lim); p = V[k][:, :2] - c; a = np.arctan2(p[:, 1], p[:, 0]); r = np.hypot(*p.T); A = np.linspace(-np.pi, np.pi, n, endpoint=False); R = np.array([(lambda q: np.percentile(q, 90) if len(q) else np.nan)(r[abs((a - x + np.pi) % (2 * np.pi) - np.pi) < .07]) for x in A]); i = np.arange(n); g = np.isnan(R); R[g] = np.interp(i[g], i[~g], R[~g], period=n); R = ndi.gaussian_filter1d(R, 2.0, mode='wrap') + folga; return np.stack([c[0] + R * np.cos(A), c[1] + R * np.sin(A)], 1)
def cinto3(V, z, alt, mat, met=None, esp=.005, ponta=.16, inc=0.0, folga=.004):
    """Cinto de couro com fivela, costura e ponta caída."""
    C = anel_em(V, z, folga=folga); T = np.gradient(np.vstack([C[-1:], C, C[:1]]), axis=0)[1:-1]; N = np.stack([T[:, 1], -T[:, 0]], 1); N /= np.linalg.norm(N, axis=1)[:, None]; N *= np.sign((N * (C - C.mean(0))).sum(1))[:, None]; h = alt / 2; zz = lambda q: z + q + inc * C[:, 0]
    pr = [(-h, 0), (-h, esp * .7), (-h * .85, esp), (h * .85, esp), (h, esp * .7), (h, 0)]; loft(np.stack([np.stack([C[:, 0] + N[:, 0] * e, C[:, 1] + N[:, 1] * e, zz(q)], 1) for q, e in pr]), mat, tampas=False, ang=50)
    j = int(np.argmin(abs(np.arctan2(C[:, 1], C[:, 0]) + np.pi / 2))); p = np.array([*C[j], z])
    if met:
        a, l = h * 1.35, h * 1.25; c = np.array([(-l, 0, -a), (l, 0, -a), (l, 0, a), (-l, 0, a)]); P = np.vstack([np.linspace(c[i], c[(i + 1) % 4], 9)[:-1] for i in range(4)]); q = p + [0, -esp - .003, 0]; poe(tubo(P, .0042, met, 12, fecha=True), q); poe(tubo(curva([(-l, -.003, 0), (l * .95, -.006, 0)], 6), .003, met, 10), q)
        if ponta: w = h * .8; L = curva([(l * .6, -.004, 0), (l * 2.2, -.012, -.004), (l * 2.7, -.012, -ponta * .5), (l * 2.4, -.012, -ponta)], 30); tubo(L + q, [(w * (1 - .75 * max(0, (i - 25) / 4)), .0028) for i in range(30)], mat, sec=[(-1, -1), (-.9, 1), (.9, 1), (1, -1)], cima=(0, 1, 0))
    return p

def semeia(o, P, N, U, inc=0.0, gira=0.0, esc=1.0):
    """Repete a peça o (X = lado, Z = para cima, -Y = para fora) em cada ponto, tudo numa malha só. Atributo 'sorte' por peça."""
    v = verts(o); f = [tuple(p.vertices) for p in o.data.polygons]; mt = o.data.materials[0]; g = np.random.default_rng(11); n = len(P); X = np.cross(U, N); X = X; a = np.broadcast_to(np.asarray(inc, float), (n,)); b = np.broadcast_to(np.asarray(gira, float), (n,)); e = np.broadcast_to(np.asarray(esc, float), (n,)); Y = -N; Z = U
    ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]; Y2, Z2 = Y * ca + Z * sa, Z * ca - Y * sa; cb, sb = np.cos(b)[:, None], np.sin(b)[:, None]; X3, Z3 = X * cb + Z2 * sb, Z2 * cb - X * sb
    V = P[:, None] + (v[None, :, :1] * X3[:, None] + v[None, :, 1:2] * Y2[:, None] + v[None, :, 2:] * Z3[:, None]) * e[:, None, None]; k = len(v); q = max(len(x) for x in f); F = []
    for t in sorted({len(x) for x in f}): b_ = np.array([x for x in f if len(x) == t]); F += (b_[None] + (np.arange(n) * k)[:, None, None]).reshape(-1, t).tolist()
    m = bpy.data.meshes.new('semeia'); m.from_pydata(V.reshape(-1, 3).tolist(), [], F); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.set_sharp_from_angle(angle=math.radians(40)); m.materials.append(mt); r = bpy.data.objects.new('semeia', m); bpy.context.collection.objects.link(r); r.data.attributes.new('sorte', 'FLOAT', 'POINT').data.foreach_set('value', np.repeat(g.random(n), k).astype(np.float32)); bpy.data.objects.remove(o); return r
