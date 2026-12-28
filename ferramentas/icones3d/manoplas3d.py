"""Manopla de placas e manopla de segurança (de fotos de peças reais): lâminas sobrepostas, barrados torcidos e couro por dentro. Dorso para -Y, dedos para cima."""
from comidas3d import *
from real import aplica
from armas3d import lavrado
from coisas3d import couro_b, correia, fivela3, LINHA, elos, almof, vinco_r
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def aco_p(cor='#d6d9df', rug=.22, **k): return metal(cor, rug, **{**dict(sujo='#24211f', gasto=.75, risco=.14, grao=.12), **k})
def torcida(C, r, mat, fios=3, passo=3.0, fecha=False):
    """Barrado torcido (cordão batido na borda da chapa)."""
    C = np.asarray(C, float); C = np.vstack([C, C[:1]]) if fecha else C; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = d[-1]; n = max(24, int(L / (r * .34))); t = np.linspace(0, L, n); P = np.stack([np.interp(t, d, C[:, i]) for i in range(3)], 1); a = np.linspace(0, 2 * np.pi, 20, endpoint=False); k = 1 + .26 * np.cos(fios * a); sec = np.stack([k * np.cos(a), k * np.sin(a)], 1)
    if not fecha: e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 4 + .45); return tubo(P, np.stack([r * e, r * e], 1), mat, sec=sec, torce=L / r / passo * 2, ang=70)
    return tubo(P, r, mat, sec=sec, torce=round(L / r / passo * 2 * fios / (2 * np.pi)) * 2 * np.pi / fios, ang=70)
def chapa_g(G, mat, esp=.014, ang=60):
    """Chapa a partir de uma grade de pontos, com a grossura para fora."""
    q = loft(np.asarray(G, float), mat, fecha=False, tampas=False, ang=ang); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; s.offset = 0; s.use_even_offset = False; aplica(q); return q
def sup(c, s, e): return np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
def anel_e(w, h, a, e=2.3): c, s = sup(np.cos(a), np.sin(a), e); return np.stack([w * s, -h * c], -1)
def rosetas(P, Nn, r, mat, giro=0.0):
    """Fileira de rosetas em relevo dentro de um elo, ligadas por voltinhas."""
    P, Nn = np.asarray(P, float), np.asarray(Nn, float)
    for i, (p, n) in enumerate(zip(P, Nn)):
        d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; n = n / np.linalg.norm(n); d = d - n * (d @ n); d /= np.linalg.norm(d); b = np.cross(n, d); a = np.linspace(0, 2 * np.pi, 26, endpoint=False); em = lambda x, y, h=0: p + d * x + b * y + n * h
        tubo(np.array([em(r * .95 * math.cos(t), r * .95 * math.sin(t)) for t in a]), r * .11, mat, 6, True)
        for k in range(6): t = k * math.pi / 3 + giro; o = esfera((0, 0, 0), 1, mat, 10, (r * .29, r * .20, r * .13)); M = Matrix(np.vstack([np.hstack([np.stack([d * math.cos(t) + b * math.sin(t), -d * math.sin(t) + b * math.cos(t), n], 1), em(r * .46 * math.cos(t), r * .46 * math.sin(t))[:, None]]), [[0, 0, 0, 1]]]).tolist()); o.data.transform(M)
        o = esfera(tuple(p + n * r * .06), r * .17, mat, 10)
def cravo3(p, n, r, mat): return rebite(tuple(p), r, mat, tuple(n))
def dedo(Q, R, n, aco, tor, lat, ab=1.95, n_vec=(0, -1, 0), cordoes=True, t0=0.0, passo_=None, ponta_=.17):
    """Dedo de lâminas: arcos sobrepostos ao longo da curva e uma ponteira fechada."""
    C = curva(Q, 200); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = d[-1]; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.asarray(n_vec, float) - T * (T @ np.asarray(n_vec, float))[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N)
    em = lambda s: tuple(np.array([np.interp(s, d, M[:, i]) for i in range(3)]) for M in (C, T, N, B)); rr = lambda s: np.interp(s / L, np.linspace(0, 1, len(R)), R); f = np.linspace(-ab, ab, 40); z0 = t0 * L; z1 = L * (1 - ponta_); p = (z1 - z0) / n
    for i in range(n):
        a, b = z0 + i * p, z0 + (i + 1.38) * p; G = []
        for q in np.linspace(0, 1, 7): c, t, nn, bb = em(a + (b - a) * q); r = rr(a + (b - a) * q) + .014 * (1 - q) + .010 * math.sin(q * math.pi); G.append(c + (nn * np.cos(f)[:, None] + bb * np.sin(f)[:, None] * 1.02) * r)
        chapa_g(G, aco, .012); 
        if cordoes: torcida(np.array(G[0]) + 0, .0175, tor)
        for s in (0, -1): cravo3(G[1][2 if s == 0 else -3], G[1][2 if s == 0 else -3] - em(a)[0], .014, lat)
    G = []
    for q in np.linspace(0, 1, 16): s = z1 + (L - z1) * math.sin(q * math.pi / 2); c, t, nn, bb = em(s); r = (rr(z1) + .016) * max(.0002, math.cos(q * math.pi / 2)) ** .62; c = c + t * ((L * ponta_ * .22) * math.sin(q * math.pi / 2)); G.append(c + (nn * np.cos(f)[:, None] + bb * np.sin(f)[:, None] * 1.02) * r)
    chapa_g(G, aco, .012); torcida(np.array(G[0]) + 0, .0185, tor); return C
@item('manopla', rot=-16, giro=16, inc=6)
def _():
    aco, tor, lat, gr, co = aco_p(), aco_p('#d0d3da', .25, gasto=1.0), latao(), aco_p('#3c3e46', .42, gasto=1.0), couro_b('#3a2114', 1.8)
    D = dict(ind=((-.375, -.02, 1.00), (-.10, .0, .52), (-.135, .05, .40), (-.13, .16, .36), (.158, .146, .130)), med=((-.120, -.05, 1.08), (-.025, .0, .58), (-.045, .06, .46), (-.045, .18, .38), (.163, .150, .134)), anu=((.140, -.04, 1.05), (.055, .0, .54), (.050, .06, .43), (.045, .17, .37), (.157, .145, .129)), min=((.385, .0, .95), (.13, .02, .42), (.105, .06, .32), (.09, .13, .29), (.142, .130, .115)))
    F = {k: (np.cumsum([v[0], v[1], v[2], v[3]], 0), v[4]) for k, v in D.items()}; POL = np.array([(-.50, .02, .36), (-.83, .00, .72), (-.98, .02, 1.02), (-1.03, .09, 1.32)])
    # luva de couro por dentro
    def luva(X, Y, Z):
        d = almof(X, Y, Z, (0, .06, .62), (.46, .17, .46), .16); d = une(d, capsula(X, Y, Z, (0, .05, .25), (0, .05, -.55), .27, .30), .12)
        for q, r in F.values():
            for i in range(3): d = une(d, capsula(X, Y, Z, tuple(q[i]), tuple(q[i + 1] if i < 2 else q[2] * .6 + q[3] * .4), r[0] * .86 - .010 * i, r[0] * .86 - .010 * (i + 1)), .03)
        for i in range(3): e = POL[i + 1] if i < 2 else POL[2] * .6 + POL[3] * .4; d = une(d, capsula(X, Y, Z, tuple(POL[i]), tuple(e), .150 - .012 * i, .138 - .012 * i), .05)
        return une(d, capsula(X, Y, Z, tuple(POL[0]), (-.15, .08, .30), .17, .20), .10) + vinco_r(X, Y, Z, 4.2, .012, 1)
    volume(luva, ((-1.35, .85), (-.45, .75), (-.95, 2.75)), .024, co, 2)
    for k, (q, r) in F.items(): dedo(q, r, 8, aco, tor, lat, t0=.015)
    u = np.linspace(-1, 1, 90)
    # dorso: chapa com os quatro nós e a borda recortada nos dedos
    xk = np.array([F[k][0][0][0] for k in F]); zk = np.array([F[k][0][0][2] for k in F]); G = []
    for s in np.linspace(0, 1, 40):
        w = .435 + .115 * s ** 1.3; h = .235 + .01 * s; xy = anel_e(w, h, u * 1.62, 2.5); x = xy[:, 0]; no = np.exp(-(np.abs(x[:, None] - xk) / .085) ** 2.4); z1 = PchipInterpolator(xk, zk)(np.clip(x, xk[0], xk[-1])) + .10 * no.max(1) - .10 * np.clip((np.abs(u) - .80) / .2, 0, 1); z = .44 + (z1 - .44) * s; y = xy[:, 1] - .070 * (no * 1.0).max(1) * np.exp(-((s - .86) / .20) ** 2) - .020 * no.max(1) * s ** 2; G.append(np.stack([x, y, z], 1))
    chapa_g(G, aco, .016); torcida(np.array(G[-1]) - [0, .006, .006], .016, tor); [cravo3(G[33][i], (G[33][i][0], -.35, .1), .020, lat) for i in (6, -7)]
    # gomos do pulso
    zs = np.linspace(-.13, .50, 7); 
    for i in range(6):
        a, b = zs[i], zs[i + 1] + .045; H = []
        for s in np.linspace(0, 1, 7): z = a + (b - a) * s; w = np.interp(z, [-.15, .10, .55], [.395, .385, .450]); h = np.interp(z, [-.15, .10, .55], [.300, .270, .245]); xy = anel_e(w + .020 * (1 - s) + .010 * math.sin(s * math.pi), h + .022 * (1 - s) + .012 * math.sin(s * math.pi), u * 1.95, 2.3); H.append(np.stack([xy[:, 0], xy[:, 1], z - .035 * (1 - u ** 2) * 0 + 0 * u], 1))
        chapa_g(H, aco, .013); torcida(np.array(H[0]), .0205, tor); [cravo3(H[3][j], (H[3][j][0], H[3][j][1], 0), .021, lat) for j in (15, -16)]; m = slice(39, 51); chapa_g(np.array([h_[m] for h_ in H]) + [0, -.012, 0], gr, .008)
    # canhão em ponta, com barra gravada, cordão e cravos
    a = np.linspace(-np.pi, np.pi, 160, endpoint=False); Lz = lambda a: .98 + .40 * np.exp(-(np.abs(a) / .62) ** 1.25) - .05 * np.cos(a); A = []
    def canhao(s, a, f=0.0): z = -.10 - Lz(a) * s; k = np.clip(s, 0, 1.05); w = .415 + .045 * k + .42 * k ** 1.8 + f; h = .318 + .02 * k + .36 * k ** 1.8 + f; xy = anel_e(1, 1, a, 2.15); q = 1 + .055 * np.exp(-(a / .16) ** 2) * k; return np.stack([xy[:, 0] * w, xy[:, 1] * h * q, z], 1)
    A = np.array([canhao(s, a) for s in np.linspace(0, 1, 46)]); q = loft(A, aco, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .018; s_.offset = 0; aplica(q)
    dn = np.array([canhao(s, a, -.02) for s in np.linspace(0, .99, 30)]); loft(dn, co, tampas=False, ang=60)
    q = loft(np.array([canhao(s, a, .012) for s in np.linspace(.80, .985, 9)]), gr, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .010; aplica(q)
    torcida(canhao(1.0, a, .004), .034, tor, fecha=True); torcida(canhao(.79, a, .014), .016, tor, fecha=True); torcida(canhao(.02, a, .008), .020, tor, fecha=True)
    ac = np.linspace(-.17, .17, 12); chapa_g([canhao(s, ac, .012) for s in np.linspace(.04, .80, 30)], gr, .008); [torcida(np.array([canhao(s, np.array([k]), .016)[0] for s in np.linspace(.04, .79, 60)]), .011, tor) for k in (-.18, .18)]
    [cravo3(p, (p[0], p[1], -.1), .032, lat) for p in canhao(.892, np.linspace(-np.pi, np.pi, 13, endpoint=False), .028)]
    ang = np.linspace(-np.pi, np.pi, 26, endpoint=False) + np.pi / 26; p = canhao(.892, ang, .040); rosetas(p, np.stack([p[:, 0], p[:, 1], -.12 + 0 * ang], 1), .082, tor)
    p = np.array([canhao(s, np.array([0.0]), .034)[0] for s in np.linspace(.11, .72, 6)]); rosetas(p, np.tile([0, -1, -.15], (6, 1)), .074, tor, .5); p = np.array([[0, -(np.interp(z, [-.15, .10, .55], [.300, .270, .245]) + .056), z] for z in (zs[:-1] + zs[1:]) / 2 + .012]); rosetas(p, np.tile([0, -1, 0.], (6, 1)), .046, tor)
    # polegar: chapa da base e lâminas
    dedo(POL, (.180, .162, .138, .118), 7, aco, tor, lat, ab=1.9, n_vec=(-.45, -.9, .1), t0=.16)
    e = np.array([-.62, -.72, .30]); e /= np.linalg.norm(e); t = POL[1] - POL[0]; t /= np.linalg.norm(t); e -= t * (e @ t); e /= np.linalg.norm(e); b = np.cross(t, e); f = np.linspace(-1.5, 1.5, 40); G = [POL[0] + t * (-.14 + .36 * s) + (e * np.cos(f)[:, None] * (.205 - .012 * s) + b * np.sin(f)[:, None] * (.215 - .015 * s)) - t * .06 * (np.abs(f) / 1.5)[:, None] ** 2 * (1 - 2 * s) for s in np.linspace(0, 1, 12)]; chapa_g(G, aco, .014); torcida(G[-1], .016, tor); torcida(G[0], .014, tor); [cravo3(G[5][j], G[5][j] - POL[0] - t * .05, .022, lat) for j in (14, 26)]

@item('manopla-de-seguranca', rot=-20, giro=-22, inc=16)
def _():
    """Fechada em volta da arma: a chapa dos dedos dá a volta e termina numa lingueta furada, que prende no pino do canhão."""
    aco, tor, lat, co, esc_ = aco_p('#e2e4e8', .36, gasto=.7), aco_p('#e2e4e8', .25, gasto=.9), latao(), couro_b('#5a3018', 1.8), couro_b('#24140c', 1.8)
    # caminho da chapa no plano XZ: pulso (em cima) → dorso → nós → dedos → volta por baixo → lingueta
    C = curva([(.66, 0, .47), (.30, 0, .60), (-.10, 0, .66), (-.50, 0, .55), (-.80, 0, .22), (-.86, 0, -.18), (-.66, 0, -.52), (-.28, 0, -.68), (.20, 0, -.70), (.62, 0, -.68), (1.02, 0, -.70), (1.36, 0, -.78)], 260); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; d /= d[-1]; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 2], 0 * d, T[:, 0]], 1); N *= np.sign((N * (C - [0, 0, 0])).sum(1))[:, None]; N[d > .72] = np.array([0, 0, -1.0]); v = np.linspace(-1, 1, 41)
    em = lambda s, M: np.array([np.interp(s, d, M[:, i]) for i in range(3)]); lar = lambda s: np.interp(s, [0, .10, .30, .62, .74, .86, .965, .99, 1], [.47, .56, .62, .60, .52, .38, .36, .29, .08]); cur = lambda s: np.interp(s, [0, .08, .30, .60, .74, .85, 1], [.06, .22, .34, .32, .14, .05, .03])
    def S(s, v, f=0.0): c, n = em(s, C), em(s, N); n = n / np.linalg.norm(n); return c + n * (f - cur(s) * np.abs(v) ** 2.6)[:, None] + np.array([0, 1., 0]) * (v * lar(s))[:, None]
    def placa(s0, s1, f, n=26): G = [S(s, v, f + .012 * math.sin(q * math.pi)) for q, s in zip(np.linspace(0, 1, n), np.linspace(s0, s1, n))]; chapa_g(G, aco, .026); [torcida(np.array([g[k] for g in G]), .024, tor) for k in (0, -1)]; return G
    A = placa(.0, .262, .050); B = placa(.235, .470, .014); D = placa(.445, .985, -.010, 60)
    for s, r in ((.262, .050), (.470, .044)): v_ = np.linspace(-.92, .92, 60); torcida(S(s - .004, v_, .058 if s < .3 else .036), r, tor, fios=3, passo=3.4)
    [cravo3(S(s, np.array([k]), f)[0], em(s, N), .034, tor) for s, f in ((.225, .060), (.430, .038)) for k in (-.72, .72)]; [cravo3(S(s, np.array([k]), .008)[0], em(s, N), .024, tor) for s in (.60, .70) for k in (-.5, .5)]
    # furo da lingueta (olhal) e a argola
    p, n = S(.925, np.array([0.0]), .014)[0], em(.925, N); o = torno([(.095, -.012), (.150, -.012), (.162, .010), (.146, .028), (.100, .028), (.090, .010)], tor, 36, tampas=False); o.data.transform(Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4()); o2 = copia(o); o2.data.transform(Matrix.Translation(Vector(-n * .040))); furo = torno([(0, -.052), (.098, -.052), (.098, .004), (0, .004)], liso('#050404', .9), 30); furo.data.transform(Matrix.Translation(Vector(p + n * .004)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4())
    # couro: palma por dentro
    f = lambda X, Y, Z: np.maximum(-(np.hypot(X + .02, Z - .02) - .50), np.maximum(np.hypot(X + .02, Z - .02) - .60, np.abs(Y) - .44)) + .010 * nz(X, Y, Z, 9); volume(f, ((-.75, .70), (-.55, .55), (-.70, .70)), .022, esc_, 1); correia(np.array([(.50, y, z) for y, z in ((-.40, .30), (-.44, .10), (-.44, -.12), (-.40, -.34))]), .15, .03, co, (1, 0, 0), LINHA())
    # canhão
    ax = np.array([.86, 0, .51]); ax /= np.linalg.norm(ax); up = np.array([-ax[2], 0, ax[0]]); o0 = np.array([.52, 0, .02]); a = np.linspace(0, 2 * np.pi, 120, endpoint=False)
    def can(s, a, f=0.0): r = np.interp(s, [0, .12, .3, .6, 1], [.52, .50, .545, .66, .84]) + f; return o0 + ax * (1.62 * s + .05 * np.cos(a) * s)[:, None] * 1 + (np.array([0, 1., 0]) * np.sin(a)[:, None] * 1.02 + up * np.cos(a)[:, None] * .96) * r if np.ndim(s) else o0 + ax * ((1.62 * s + .06 * np.cos(a) * s)[:, None]) + (np.array([0, 1., 0]) * np.sin(a)[:, None] * 1.02 + up * np.cos(a)[:, None] * .96) * r
    q = loft(np.array([can(s, a) for s in np.linspace(.0, 1, 44)]), aco, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .022; s_.offset = 0; aplica(q); loft(np.array([can(s, a, -.030) for s in np.linspace(.0, .97, 24)]), esc_, tampas=False, ang=60)
    torcida(can(1.0, a, .006), .042, tor, fecha=True); torcida(can(.16, a, .012), .024, tor, fecha=True); [cravo3(p, p - o0 - ax * ((p - o0) @ ax), .028, tor) for p in can(.23, np.linspace(0, 2 * np.pi, 12, endpoint=False), .012)]; torcida(np.array([can(s, np.array([k]), .014)[0] for s in np.linspace(.2, .97, 40) for k in (-1.95,)]), .016, tor)
    # pino da trava e a corrente
    k = np.array([-2.55]); p = can(.40, k, .01)[0]; n = p - o0 - ax * ((p - o0) @ ax); n /= np.linalg.norm(n); torno_ = torno([(0, 0), (.085, 0), (.085, .02), (.045, .035), (.045, .16), (.062, .175), (.062, .20), (.03, .225), (0, .225)], tor, 30); torno_.data.transform(Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4())
    q0, q1 = can(.50, np.array([-2.0]), .04)[0], S(.765, np.array([-.96]), .02)[0]; c = curva([q0, (q0 + q1) / 2 + [.10, -.16, -.30], q1], 80); elos(c, .040, tor); [esfera(tuple(x), .040, tor, 18) for x in (q0, q1)]
    # polegar em lâminas, por dentro da abertura
    POL = np.array([(.62, -.40, .14), (.34, -.62, .20), (.06, -.70, .10), (-.18, -.66, -.10)]); vol = lambda X, Y, Z: une(une(capsula(X, Y, Z, tuple(POL[0]), tuple(POL[1]), .17, .155), capsula(X, Y, Z, tuple(POL[1]), tuple(POL[2]), .150, .135), .04), capsula(X, Y, Z, tuple(POL[2]), tuple(POL[2] * .5 + POL[3] * .5), .135, .115), .04); volume(vol, ((-.4, .9), (-.95, -.1), (-.35, .5)), .022, co, 2); dedo(POL, (.215, .200, .178, .150), 4, aco, tor, tor, ab=1.8, n_vec=(-.05, -.8, .55), cordoes=False, t0=.22, ponta_=.30)
