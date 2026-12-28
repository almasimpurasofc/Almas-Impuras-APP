"""Armaduras e roupas: um corpo vazio (superfície por anéis) coberto de anéis de malha, escamas, tachas, lâminas ou pelo."""
from pecas import *
from armas import I, item, traco
class Sup:
    """Superfície fechada em volta: grade (n, m, 3), do alto para baixo. Dá pontos e normais em qualquer lugar."""
    def __init__(s, P):
        s.P = np.asarray(P, float); d = np.linalg.norm(np.diff(s.P, axis=0), axis=2).mean(1); s.L = np.r_[0, np.cumsum(d)]
        du = np.gradient(s.P, axis=0); dv = np.roll(s.P, -1, 1) - np.roll(s.P, 1, 1); N = np.cross(dv, du); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
        c = s.P.mean(1, keepdims=True); s.N = N if ((s.P - c) * N).sum() > 0 else -N
    def em(s, l, v):
        """l = distância do alto, v = volta (0 a 1; .75 = frente)."""
        n, m = s.P.shape[:2]; i = np.interp(l, s.L, np.arange(n)); v = np.asarray(v) % 1 * m; i0 = np.clip(np.floor(i).astype(int), 0, n - 2); j0 = np.floor(v).astype(int) % m; f, g = (i - i0)[..., None], (v % 1)[..., None]
        b = lambda A: (A[i0, j0] * (1 - f) + A[i0 + 1, j0] * f) * (1 - g) + (A[i0, (j0 + 1) % m] * (1 - f) + A[i0 + 1, (j0 + 1) % m] * f) * g; q = b(s.N); return b(s.P), q / np.linalg.norm(q, axis=-1, keepdims=True)
    def volta(s, l): i = int(np.clip(np.interp(l, s.L, range(len(s.L))), 0, len(s.L) - 1)); return np.linalg.norm(s.P[i] - np.roll(s.P[i], 1, 0), axis=1).sum()
    def malha(s, mat, desl=None, ang=60, tampas=False):
        P = s.P
        if desl is not None: n, m = P.shape[:2]; U = np.stack([P[:, :, 0], P[:, :, 1], P[:, :, 2]], -1); P = P + s.N * desl(np.repeat(s.L[:, None], m, 1), np.tile(np.arange(m) / m, (n, 1)), U)[..., None]
        return loft(P, mat, ang=ang, tampas=tampas)
def tronco(baixo=-1.30, saia=.12, esc=1.0, gola=1.10, n=130, m=200, folga=0.0):
    Z = [1.10, 1.02, .92, .80, .62, .35, .0, -.38, -.70, -1.0, -1.40, -2.0]; X = [.275, .285, .40, .62, .76, .80, .72, .625, .70, .77 + saia, .82 + saia * 2, .9 + saia * 3]; Y = [.255, .265, .32, .385, .44, .47, .42, .37, .43, .47 + saia, .5 + saia * 2, .55 + saia * 3]
    z = np.linspace(gola, baixo, n); f = lambda V: PchipInterpolator(np.array(Z)[::-1], np.array(V)[::-1])(z) * esc + folga; rx, ry = f(X), f(Y); a = np.linspace(0, 2 * np.pi, m, endpoint=False); e = 2 / 2.35; c, s = np.cos(a), np.sin(a)
    return Sup(np.stack([rx[:, None] * np.sign(c) * abs(c) ** e, ry[:, None] * np.sign(s) * abs(s) ** e, np.repeat(z[:, None], m, 1)], -1))
def manga(l, comp=.75, r0=.30, r1=.22, abre=.42, n=50, m=80, folga=0.0):
    C = curva([(l * .56, 0, .74), (l * (.74 + abre * .22), -.02, .50), (l * (.80 + abre * .75), -.05, .60 - comp)], n); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.tile([0., 1, 0], (n, 1)); N -= T * (N * T).sum(1)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); a = np.linspace(0, 2 * np.pi, m, endpoint=False); r = np.linspace(r0, r1, n) + folga
    A = C[:, None] + (N[:, None] * np.sin(a)[None, :, None] + B[:, None] * np.cos(a)[None, :, None]) * r[:, None, None]
    # ombro fechado: três anéis que encolhem para dentro do corpo
    return Sup(np.concatenate([[C[0] + (A[0] - C[0]) * k - T[0] * d for k, d in ((.02, .13), (.5, .115), (.85, .06))], A]))
def interior(cor='#0b0706'): o = torno([(0, .0), (.27, .02), (.275, .04)], liso(cor, .95), 40, achata=.93); return poe(o, (0, 0, .96))
def elos(S, r, mat, l0=0, l1=None, v0=0, v1=1, passo=(.78, 1.22), base=None):
    """Malha de anéis: fileiras alternadas, cada anel meio deitado sobre o vizinho."""
    l1 = l1 or S.L[-1]; a = np.linspace(0, 2 * np.pi, 14, endpoint=False); o = tubo(np.stack([r * np.cos(a), 0 * a, r * np.sin(a)], 1), r * .24, mat, 6, True); M = []
    for k, l in enumerate(np.arange(l0, l1, r * passo[1])):
        q = max(6, int(S.volta(l) * (v1 - v0) / (r * 2 * passo[0]))); v = v0 + (v1 - v0) * (np.arange(q) + (k % 2) * .5) / q; P, N = S.em(np.full(q, l), v)
        for p, n in zip(P, N):
            m = olha(p + n * r * .15, n); M.append(m @ Euler((math.radians(24 if k % 2 else -24), 0, 0)).to_matrix().to_4x4())
    return repete(o, M)
def escamas(S, o, l0, l1, pl, pv, inc=14, sobe=.03, v0=0, v1=1, var=.0):
    M = []; ls = np.arange(l0, l1, pl)
    for k, l in enumerate(ls[::-1]):
        q = max(4, int(S.volta(l) * (v1 - v0) / pv)); v = v0 + (v1 - v0) * (np.arange(q) + (k % 2) * .5) / q; P, N = S.em(np.full(q, l), v)
        for p, n in zip(P, N): M.append(olha(p + n * sobe, n, gira=rng.normal(0, var)) @ Euler((math.radians(inc), 0, 0)).to_matrix().to_4x4())
    return repete(o, M)
def tachas(S, r, mat, ls, passo, sobe=.0, v0=0, v1=1, alterna=True):
    o = torno([(0, 0), (r, 0), (r * .92, r * .4), (r * .55, r * .8), (0, r * .95)], mat, 16, ang=60); poe(o, rot=(90, 0, 0)); M = []
    for k, l in enumerate(ls):
        q = max(3, int(round(S.volta(l) * (v1 - v0) / passo))); v = v0 + (v1 - v0) * (np.arange(q) + (.5 if alterna and k % 2 else 0)) / q; P, N = S.em(np.full(q, l), v); M += [olha(p + n * sobe, n) for p, n in zip(P, N)]
    return repete(o, M)
def pelo(S, n, comp, cor, l0=0, l1=None, larg=.007, cai=.9):
    l1 = l1 or S.L[-1]; l = rng.uniform(l0, l1, n); v = rng.uniform(0, 1, n); P, N = S.em(l, v); T = rng.normal(0, .28, (n, 3)); D = N * .55 + np.array([0, 0, -cai]) + T; D /= np.linalg.norm(D, axis=1)[:, None]; c = comp * rng.uniform(.6, 1.25, n)[:, None]; W = np.cross(D, N); W /= np.linalg.norm(W, axis=1)[:, None]; g = np.array([0, 0, -.35])
    A = [P - W * larg, P + W * larg, P + (D + N * .15) * c * .5 + W * larg * .8, P + (D + N * .15) * c * .5 - W * larg * .8, P + (D + g * .6) * c]; V = np.stack(A, 1).reshape(-1, 3); i = np.arange(n)[:, None] * 5; F = [tuple(q) for q in i + [0, 1, 2, 3]] + [tuple(q) for q in i + [3, 2, 4]]
    m = bpy.data.meshes.new('pelo'); m.from_pydata(V.tolist(), [], F); m.materials.append(cor); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); o = bpy.data.objects.new('pelo', m); bpy.context.collection.objects.link(o); return o
def cinto_(S, l, larg, mat, esp=.045, fiv=None, ponta=True):
    """Cinto em volta do corpo na distância l do alto."""
    v = np.linspace(0, 1, 120, endpoint=False); P, N = S.em(np.full(120, l), v); A, B = [], []
    q = [S.em(np.full(120, l + d), v) for d in (-larg, -larg * .85, 0, larg * .85, larg)]; o = loft(np.stack([p + n * (esp * k) for (p, n), k in zip(q, (.1, 1, 1.1, 1, .1))], 0), mat, tampas=False, ang=50)
    if fiv: p, n = S.em(np.array([l]), np.array([.75])); fivela(p[0] + n[0] * (esp + .015), larg * 1.05, larg * 1.2, fiv, .026)
    if fiv and ponta: p = p[0]; cp_(f'M.12,.07 L.40,.06 C.44,-.05 .42,-.3 .40,-.52 L.30,-.62 L.20,-.52 C.24,-.3 .24,-.12 .12,-.07Z', .018, mat, p + [0, -.075, 0])
    return o
def cp_(d, e, mat, pos=(0, 0, 0), y=0.0, **k): o = chapa(traco(d)[0], lambda a, x, z: e + min(a, .02) * .5, mat, y=y, **k); return poe(o, pos)
def amarra(S, l0, l1, n, larg, mat, r=.018, ilhos=None):
    """Cordão cruzado na frente, com ilhoses."""
    ls = np.linspace(l0, l1, n); L = [S.em(np.array([l]), np.array([.75 - larg / S.volta(l)])) for l in ls]; R = [S.em(np.array([l]), np.array([.75 + larg / S.volta(l)])) for l in ls]; f = lambda q, s=.03: q[0][0] + q[1][0] * s
    for i in range(n):
        if ilhos: [poe(tubo(np.stack([.03 * np.cos(np.linspace(0, 6.28, 13)[:-1]), 0 * np.linspace(0, 1, 12), .03 * np.sin(np.linspace(0, 6.28, 13)[:-1])], 1), .011, ilhos, 8, True), f(q, .012)) for q in (L[i], R[i])]
        if i < n - 1: tubo(curva([f(L[i]), (f(L[i]) + f(R[i + 1])) / 2 + [0, -.03, 0], f(R[i + 1])], 12), r, mat, 8); tubo(curva([f(R[i], .045), (f(R[i]) + f(L[i + 1])) / 2 + [0, -.05, 0], f(L[i + 1], .045)], 12), r, mat, 8)
def borda(S, l, r, mat): v = np.linspace(0, 1, 120, endpoint=False); P, N = S.em(np.full(120, l), v); return tubo(P + N * r * .3, r, mat, 12, True)
def pteruges(z, S, l, n, comp, larg, mat, met, v0=.5, v1=1.0):
    for i in range(n):
        v = v0 + (v1 - v0) * (i + .5) / n; p, nn = S.em(np.array([l]), np.array([v])); o = cp_(f'M{-larg},0 L{larg},0 L{larg},{-comp} C{larg*.6},{-comp-.10} {-larg*.6},{-comp-.10} {-larg},{-comp}Z', .016, mat); r = torno([(0, 0), (.04, 0), (.03, .03), (0, .036)], met, 14); poe(r, (0, -.015, -comp * .82), (90, 0, 0)); M = olha(p[0] + nn[0] * .03, nn[0]) @ Euler((math.radians(-7), 0, 0)).to_matrix().to_4x4(); o.matrix_world = M; r.matrix_world = M
VE = dict(rot=0, giro=20, inc=17)
def costura(S, l0, l1, v, mat, d=0.012, n=22):
    for l in np.linspace(l0, l1, n)[:-1]: (p, a), (q, b) = S.em(np.array([l]), np.array([v])), S.em(np.array([l + (l1 - l0) / n * .55]), np.array([v])); tubo(np.stack([p[0] + a[0] * d, q[0] + b[0] * d]), .010, mat, 6)

@item('acolchoada', **VE)
def _():
    m = pano('#b89a68', '#2a1808', 1.2, veludo=.2); S = tronco(-1.35, .10); interior()
    def q(l, v, P): u = v * 15; w = l * 3.4; a = abs(np.sin((u + w) * np.pi)) ; b = abs(np.sin((u - w) * np.pi)); return .075 * np.minimum(a, b) ** .55 - .02
    S.malha(m, q, ang=80)
    for s in (-1, 1): M = manga(s, .72, .27, .215); M.malha(m, lambda l, v, P: .05 * abs(np.sin(l * 13)) ** .6, ang=80); borda(M, M.L[-1], .035, couro('#5a3018'))
    borda(S, .01, .05, couro('#5a3018')); borda(S, S.L[-1], .04, couro('#5a3018')); amarra(S, .22, .95, 7, .10, corda_m('#e0cfa0'), .02, latao()); cinto_(S, 1.62, .075, couro('#4a2412'), .085, latao())
@item('couro', **VE)
def _():
    m = couro('#7a4522'); e = couro('#4a2512'); S = tronco(-1.05, .05); interior(); S.malha(m, lambda l, v, P: .012 * np.sin(P[..., 0] * 9 + P[..., 2] * 3) + .01 * np.sin(P[..., 2] * 11)); borda(S, .01, .045, e); costura(S, .35, 1.9, .62, corda_m('#d8b880')); costura(S, .35, 1.9, .88, corda_m('#d8b880'))
    amarra(S, .28, 1.25, 8, .09, corda_m('#caa468'), .02, latao()); cinto_(S, 1.52, .085, e, .05, latao())
    for s in (-1, 1):
        for i, (r, f) in enumerate(((.36, 0), (.33, .22))): M = manga(s, .62, r, r - .03, .5); k = M.P[int(4 + 50 * f):int(24 + 50 * f)]; T = Sup(k); T.malha(m if i else e, lambda l, v, P: 0 * l + .03 * (1 - i)); borda(T, T.L[-1], .028, e)
    for i, x in enumerate((-.62, -.21, .21, .62)): o = cp_('M-.20,0 L.20,0 L.235,-.62 C.12,-.72 -.12,-.72 -.235,-.62Z', .025, m); p, n = S.em(np.array([2.05]), np.array([.75 + x * .24])); o.matrix_world = olha(p[0] + n[0] * .03, n[0]) @ Euler((math.radians(-10), 0, 0)).to_matrix().to_4x4()
@item('couro-batido', **VE)
def _():
    m = couro('#3e2a20'); e = couro('#241510'); S = tronco(-1.35, .10); interior(); S.malha(m, lambda l, v, P: .01 * np.sin(P[..., 0] * 9 + P[..., 2] * 3)); borda(S, .01, .05, e); borda(S, S.L[-1], .035, e); tachas(S, .038, aco(), np.arange(.42, 2.5, .165), .20, .0)
    for s in (-1, 1):
        M = manga(s, .60, .31, .25, .5); M.malha(m); borda(M, M.L[-1], .035, e); tachas(M, .036, aco(), np.arange(.30, .78, .15), .18); C = Sup(manga(s, .5, .38, .37, .5).P[2:20]); C.malha(e); borda(C, C.L[-1], .032, ferro()); tachas(C, .034, latao(), [C.L[-1] - .10], .14)
    cinto_(S, 1.62, .085, couro('#5a2a16'), .05, latao()); [cp_(f'M{x-.07},0 L{x+.07},0 L{x*.93+.07},-.62 L{x*.93-.07},-.62Z', .02, e, (0, -.505, .92)) for x in ()]
@item('gibao-de-peles', **VE)
def _():
    c = couro('#4a2c1a'); S = tronco(-1.25, .10); interior(); S.malha(c); k = lambda a, b: (lambda n: n.fim(n('BsdfPrincipled', Base_Color=n.rampa(n.ruido(2.6, 5, .5, n.mapa()), (.3, srgb(a)), (.65, srgb(b))), Roughness=.55, **{'Sheen_Weight': .5})))(No('pelo'))
    p = k('#4a2e18', '#a5794a'); g = k('#8a7a66', '#e8dcc4'); pelo(S, 26000, .20, p, .30, None, .008)
    for s in (-1, 1): M = manga(s, .55, .32, .27, .5); M.malha(c); pelo(M, 9000, .20, p, .0, None, .008); pelo(Sup(M.P[:26]), 7000, .27, g, .02, None, .008)
    pelo(S, 9000, .25, g, .0, .46, .008); cinto_(S, 1.62, .08, couro('#5a2a16'), .13, latao())
    for l in (.62, .92, 1.22): a = S.em(np.array([l]), np.array([.75]))[0][0]; tubo(curva([a + [-.15, -.14, .02], a + [0, -.19, 0], a + [.15, -.14, -.02]], 20), .032 * (1 - .7 * abs(np.linspace(-1, 1, 20)) ** 3), osso(), 10)
@item('brunea', **VE)
def _():
    S = tronco(-1.30, .10); interior(); c = couro('#3a2014'); S.malha(c, lambda l, v, P: 0 * l - .03); e = lambda m, k: chapa(traco(f'M{-.085*k},{.07*k} L{.085*k},{.07*k} L{.088*k},{-.05*k} C{.07*k},{-.12*k} {.03*k},{-.15*k} 0,{-.165*k} C{-.03*k},{-.15*k} {-.07*k},{-.12*k} {-.088*k},{-.05*k}Z')[0], lambda d, x, z: .009 * k + .02 * k * (1 - min(1, abs(x) / .085 / k)), m, niveis=(.02,), passo=.05)
    escamas(S, e(aco(), 1.35), .30, S.L[-1] - .08, .125, .198, 11, .03, var=.8); borda(S, .02, .055, latao()); cinto_(S, 1.60, .08, couro('#5a2a16'), .10, latao())
    for s in (-1, 1): M = manga(s, .66, .30, .245, .48); M.malha(c); escamas(M, e(aco(), 1.2), .16, M.L[-1] - .05, .122, .18, 15, .025, var=1.5); borda(M, M.L[-1] + .0, .03, couro('#5a2a16'))
def malha_base(S): S.malha(liso('#17120f', .9), lambda l, v, P: 0 * l - .035)
@item('cota-de-malha-parcial', **VE)
def _():
    m = aco(gasto=.3) if False else metal('#b4b8c0', .26, gasto=.35, risco=.0, bisel=.0); S = tronco(-1.0, .06); interior(); malha_base(S); elos(S, .052, m, .10); borda(S, .03, .05, couro('#5a3018')); cinto_(S, 1.62, .085, couro('#5a2a16'), .06, latao())
    for s in (-1, 1): M = manga(s, .55, .30, .27, .5); malha_base(M); elos(M, .052, m, .06)
@item('cota-de-malha', **VE)
def _():
    m = metal('#b4b8c0', .26, gasto=.35, risco=.0, bisel=.0); S = tronco(-1.75, .10); malha_base(S); elos(S, .062, m, .28); [(malha_base(M), elos(M, .062, m, .06), borda(M, M.L[-1], .04, couro('#5a3018'))) for M in (manga(s, 1.15, .30, .215, .55) for s in (-1, 1))]
    # capuz de malha com o rosto aberto
    a = np.linspace(0, 2 * np.pi, 120, endpoint=False); z = np.linspace(0, 1, 40); r = lambda t: np.interp(t, [0, .15, .4, .7, .85, .95, 1], [.74, .58, .35, .355, .30, .17, .02]); C = Sup(np.stack([np.stack([r(1 - t) * np.cos(a) * .95, r(1 - t) * np.sin(a) * 1.02, 0 * a + 1.02 + .95 * (1 - t)], 1) for t in z])); C.malha(liso('#17120f', .9), lambda l, v, P: 0 * l - .035)
    fr = lambda p: p[1] < -.12 and (p[0] / .215) ** 2 + ((p[2] - 1.60) / .27) ** 2 < 1; os_ = elos(C, .050, m, .05); bpy.context.view_layer.update(); [bpy.data.objects.remove(o) for o in os_ if fr(o.matrix_world.translation)]
    e = torno([(0, 0), (1, 0), (.9, .001)], liso('#070505', 1.0), 40); poe(e, (0, -.335, 1.60), (90, 0, 0), (.205, .26, 1)); t = np.linspace(0, 2 * np.pi, 60, endpoint=False); tubo(np.stack([.225 * np.cos(t), -.345 + .10 * abs(np.cos(t)) ** 2, 1.60 + .28 * np.sin(t)], 1), .032, couro('#5a3018'), 10, True)
    cinto_(S, 1.60, .085, couro('#5a2a16'), .07, latao())
def peito(mat, aro, quina=.08, baixo=-.42, musculo=False, S=None):
    """Couraça: frente abaulada com quilha; usa o tronco com folga."""
    S = S or tronco(baixo, .0, folga=.03, gola=1.0)
    def f(l, v, P):
        x, z = P[..., 0], P[..., 2]; fr = np.clip(-P[..., 1] / .3, 0, 1); h = quina * np.exp(-(x / .16) ** 2) * fr * np.clip((1.0 - z) / .4, 0, 1) + .07 * fr * np.exp(-((z - .25) / .45) ** 2)
        if musculo: h = fr * (.09 * np.exp(-((abs(x) - .28) / .24) ** 2 - ((z - .42) / .22) ** 2) + sum(.045 * np.exp(-((abs(x) - .13) / .10) ** 2 - ((z - c) / .10) ** 2) for c in (.02, -.2)) + .035 * np.exp(-((abs(x) - .42) / .12) ** 2 - ((z + .05) / .3) ** 2))
        return h
    S.malha(mat, f, ang=40); return S
def ombreira(l, mat, aro, camadas=3, r=.40, abre=.5, passo=.13):
    for i in range(camadas)[::-1]:
        M = manga(l, .55, r - .012 * i, r - .012 * i + .015, abre); a = int(1 + i * 50 * passo * 1.05); T = Sup(M.P[a:a + 14]); T.malha(mat, lambda q, v, P: .035 * np.sin(np.clip(q / T.L[-1], 0, 1) * 2.6), ang=50); borda(T, T.L[-1], .022, aro)
    M = manga(l, .55, r, r, abre); p = M.P[0].mean(0); esf = esfera((l * .60, 0, .74), r * .96, mat, 48, (1, 1.02, .82)); return esf
def saiote(S, mat, aro, n=3, l=1.42, passo=.17, cres=.05):
    for i in range(n)[::-1]:
        T = Sup(np.stack([S.em(np.full(160, l + i * passo + d), np.arange(160) / 160)[0] + S.em(np.full(160, l + i * passo + d), np.arange(160) / 160)[1] * (.05 + cres * i * .4 + e) for d, e in ((0, .0), (.05, .02), (.12, .03), (passo + .05, .035))])); T.malha(mat, ang=50); borda(T, T.L[-1], .02, aro)
@item('couraca-de-peitoral', **VE)
def _():
    m = metal('#c6a05a', .24, sujo='#3a1c08', gasto=.7); a = ouro(); T = tronco(-1.0, .06); interior(); T.malha(pano('#7a1420'), lambda l, v, P: .012 * np.sin(v * 2 * np.pi * 26) * np.clip(l - 1.2, 0, 1)); S = peito(aco(), a, baixo=-.45, musculo=True); borda(S, .02, .05, a); borda(S, S.L[-1], .045, a)
    pteruges(0, S, S.L[-1] - .03, 11, .62, .085, couro('#6b2c18'), ouro(), .47, 1.03)
    for s in (-1, 1): M = manga(s, .5, .335, .32, .5); M.malha(pano('#7a1420')); C = Sup(M.P[:22]); borda(C, C.L[-1], .03, a); pteruges(0, C, C.L[-1] - .02, 9, .30, .075, couro('#6b2c18'), ouro(), .4 if s > 0 else .4, 1.1); o = cp_(f'M{s*.25-.075},.93 L{s*.25+.075},.93 L{s*.36+.075},.42 L{s*.36-.075},.42Z', .03, couro('#5a2a16'), y=lambda x, z: -.33 - .30 * min(1, (.95 - z) * 1.5)); fivela((s * .335, -.60, .50), .075, .06, ouro(), .02)
@item('placas-parcial', **VE)
def _():
    m = aco(); a = latao(); T = tronco(-1.25, .10); interior(); c = metal('#8e9299', .3, gasto=.4, risco=0, bisel=0); malha_base(T); elos(T, .055, c, 1.35); S = peito(m, a, .10); borda(S, .02, .06, a); borda(S, S.L[-1], .035, a); saiote(tronco(-1.4, .10, folga=.02), m, a, 2, 1.36, .19)
    for s in (-1, 1): M = manga(s, .80, .27, .22, .5); malha_base(M); elos(M, .055, c, .25); ombreira(s, m, a, 3, .37)
    cinto_(S, 1.37, .06, couro('#5a2a16'), .10, latao(), False)
@item('loriga-segmentada', **VE)
def _():
    v = pano('#8a1a22'); m = aco(); T = tronco(-1.30, .12, gola=1.0); interior(); T.malha(v, lambda l, a, P: .025 * np.sin(a * 2 * np.pi * 22) * np.clip(l - 1.3, 0, 1)); borda(T, T.L[-1], .025, ouro())
    for i in range(6)[::-1]: B = Sup(np.stack([T.em(np.full(200, .70 + i * .155 + d), np.arange(200) / 200)[0] + T.em(np.full(200, .70 + i * .155 + d), np.arange(200) / 200)[1] * e for d, e in ((0, .035), (.02, .06), (.09, .075), (.165, .07), (.175, .04))])); B.malha(m, ang=40)
    for i in range(6): [poe(caixa((0, 0, 0), (.13, .035, .055), latao(), .012), (s * .11, -.56 - .0 * i, .37 - .155 * i + .05)) for s in (-1, 1)]; poe(tubo(np.array([(-.10, 0, 0), (.10, 0, 0)]), .018, couro('#4a2010'), 8), (0, -.575, .37 - .155 * i + .05))
    C = tronco(.45, 0, folga=.035, gola=1.0); C.malha(m); borda(C, C.L[-1], .025, latao())
    for s in (-1, 1): M = manga(s, .62, .30, .27, .5); M.malha(v); [Sup(manga(s, .6, .365 - .008 * i, .37 - .008 * i, .5).P[2 + i * 7:13 + i * 7]).malha(m, lambda l, q, P: .02 * np.sin(l * 9)) for i in range(4)[::-1]]; [poe(rebite((0, 0, 0), .05, latao()), (s * x, -.50 + .06 * abs(x), .60)) for x in (.22, .46)]
    cinto_(T, 1.68, .08, couro('#5a2a16'), .07, latao(), False); pteruges(0, T, 1.70, 4, .60, .085, couro('#5a2a16'), latao(), .68, .82)
@item('armadura-de-talas', **VE)
def _():
    m = aco(); c = couro('#4a2418'); T = tronco(-1.35, .13); interior(); T.malha(c); borda(T, .01, .055, latao())
    for l0, l1, n in ((.42, 1.52, 22), (1.66, 2.42, 22)):
        for k in range(n):
            v = (k + .5) / n; q = 12; L = np.linspace(l0, l1, q); w = .40 / n; A = []
            for l in L: P, N = T.em(np.full(5, l), v + np.array([-w, -w * .7, 0, w * .7, w])); A.append(np.vstack([P + N * np.array([.0, .035, .05, .035, .0])[:, None]]))
            loft(np.array(A), m, fecha=False, tampas=False, ang=30); [(lambda pn: rebite(pn[0][0] + pn[1][0] * .045, .03, latao(), pn[1][0]))(T.em(np.array([l]), np.array([v]))) for l in (l0 + .07, l1 - .07)]
    cinto_(T, 1.60, .085, couro('#5a2a16'), .06, latao())
    for s in (-1, 1):
        M = manga(s, .82, .27, .23, .5); M.malha(c); ombreira(s, m, latao(), 2, .385)
        for k in range(10): v = (k + .5) / 10; A = []; [A.append((lambda P, N: P + N * np.array([.0, .03, .04, .03, .0])[:, None])(*M.em(np.full(5, l), v + np.array([-.04, -.028, 0, .028, .04])))) for l in np.linspace(.52, M.L[-1] - .04, 8)]; loft(np.array(A), m, fecha=False, tampas=False, ang=30)
        borda(M, M.L[-1], .04, latao())
def elmo_(m, a, z=0.0, y=0.0, k=1.0, pluma='#a01420'):
    o0 = set(bpy.context.scene.objects); r = [(.30, -.42), (.315, -.30), (.33, -.05), (.335, .12), (.30, .32), (.20, .47), (.08, .53), (0, .54)]; c = torno(r, m, 64, suave=5); deforma(c, lambda v: v + np.stack([0 * v[:, 0], -.10 * np.clip(-v[:, 1] / .3, 0, 1) * np.exp(-(v[:, 0] / .13) ** 2) * np.clip(1 - abs(v[:, 2] + .02) / .5, 0, 1), 0 * v[:, 0]], 1))
    # viseira com fresta e respiros
    esc = liso('#050303', 1.0); [poe(tubo(curva([(s * .035, -.385, 0), (s * .14, -.335, .012), (s * .25, -.225, .0)], 16), [(.022, .02)] * 16, esc, 10), (0, 0, .10)) for s in (-1, 1)]; [poe(esfera((0, 0, 0), .017, esc, 12), (s * x, -.40 + 1.2 * x * x + .0, zz)) for s in (-1, 1) for x in (.07, .12, .17) for zz in (-.10, -.18, -.26)]
    t = np.linspace(-.42, .54, 40); tubo(np.stack([0 * t, -np.interp(t, [p[1] for p in r], [p[0] for p in r]) - .10 * np.clip(1 - abs(t + .02) / .5, 0, 1) - .005, t], 1), .018, a, 10); tubo(np.stack([.338 * np.cos(np.linspace(0, 6.28, 80)[:-1]), .338 * np.sin(np.linspace(0, 6.28, 80)[:-1]) - .02, 0 * np.linspace(0, 1, 79) + .185], 1), .022, a, 10, True); torno([(.31, -.44), (.345, -.42), (.345, -.38), (.31, -.36)], a, 64); [esfera((s * .345, -.02, .08), .06, a, 24, (.5, 1, 1)) for s in (-1, 1)]
    if pluma: pl = pano(pluma, veludo=.6); [tubo(curva([(0, .02 + .05 * i * .3, .52), (0.02 * math.sin(i), .10 + .02 * i, .80 + .05 * math.sin(i * .5) - .012 * i), (.03 * math.sin(i * 2), .34 + .02 * i, .72 - .05 * i), (.05 * math.sin(i * 3), .46, .30 - .06 * i)], 26), .055 * np.sin(np.linspace(.25, 3.0, 26)) + .004, pl, 10) for i in range(9)]; torno([(.03, .52), (.05, .54), (.03, .62)], a, 16)
    [poe(o, (0, y, z), esc=k) for o in list(bpy.context.scene.objects) if o not in o0]
@item('armadura-completa', **VE)
def _():
    m = acoc(); a = ouro(); S = peito(m, a, .13); borda(S, .02, .06, a); borda(S, S.L[-1], .04, a); torno([(.33, .90), (.36, .96), (.33, 1.05), (.30, 1.16), (.33, 1.20)], m, 60, suave=4, achata=.92, tampas=False); T = tronco(-1.45, .08, folga=.0); malha_base(T); elos(T, .062, metal('#b4b8c0', .26, gasto=.35, risco=.0, bisel=.0), 1.6); saiote(T, m, a, 3, 1.34, .17, .05)
    for s in (-1, 1):
        ombreira(s, m, a, 4, .42, .5); M = manga(s, 1.1, .26, .20, .55); M.malha(m); esfera(M.P[30].mean(0), .285, m, 40, (.9, .9, .8)); borda(Sup(M.P[24:]), .01, .03, a); borda(M, M.L[-1], .035, a); o = cp_('M-.25,.05 C-.1,.10 .1,.10 .25,.05 L.27,-.42 C.15,-.62 -.15,-.62 -.27,-.42Z', .035, m, y=lambda x, z: 1.2 * x * x); poe(o, (s * .36, -.74, -.92), (-8, s * -4, s * 14)); b = cp_('M-.25,.05 C-.1,.10 .1,.10 .25,.05 L.27,-.42 C.15,-.62 -.15,-.62 -.27,-.42Z', .02, a, y=lambda x, z: 1.2 * x * x); poe(b, (s * .36, -.71, -.925), (-8, s * -4, s * 14), 1.07)
    elmo_(m, a, 1.47, -.02, 1.08); o = cp_('M0,.30 C.08,.12 .16,.08 .32,.10 C.18,0 .16,-.10 .20,-.26 C.10,-.18 -.10,-.18 -.20,-.26 C-.16,-.10 -.18,0 -.32,.10 C-.16,.08 -.08,.12 0,.30Z', .03, a, (0, -.62, .22)); cinto_(T, 1.36, .05, couro('#5a1a16'), .12, ouro(), False)
@item('elmo', rot=0, giro=30, inc=6)
def _(): elmo_(aco(), latao())
@item('roupa', **VE)
def _():
    v = pano('#2f4a78', esc=1.1); S = tronco(-1.45, .14); interior(); S.malha(v, lambda l, a, P: (.05 * np.sin(a * 2 * np.pi * 13 + np.sin(l * 2)) + .03 * np.sin(a * 2 * np.pi * 29)) * np.clip((l - 1.35) / .9, 0, 1) + .012 * np.sin(P[..., 0] * 8 + l * 6), ang=80); borda(S, .01, .05, ouro()); borda(S, S.L[-1], .035, ouro())
    for s in (-1, 1): M = manga(s, 1.05, .27, .33, .55); M.malha(v, lambda l, a, P: .03 * np.sin(a * 2 * np.pi * 5 + l * 7) * np.clip(l, 0, 1), ang=80); borda(M, M.L[-1], .035, ouro())
    o = cp_('M-.10,.95 L.10,.95 L.14,-1.0 L-.14,-1.0Z', .012, pano('#d8c08a'), y=lambda x, z: S.em(np.array([np.interp(1.10 - z, 1.10 - S.P[:, 0, 2], S.L)]), np.array([.75]))[0][0][1] - .03 + .35 * x * x, passo=.05); cinto_(S, 1.55, .09, pano('#8a1a22'), .06, ouro())
    amarra(S, .3, .95, 6, .07, pano('#8a1a22'), .018, ouro())
@item('capa', rot=0, giro=18, inc=6)
def _():
    v = pano('#7a1420', esc=1.0); n, m = 90, 220; z = np.linspace(0, 1, n); a = np.linspace(-1.05, 1.05, m); A = []
    for t in z: r = np.interp(t, [0, .06, .18, .5, 1], [.30, .36, .62, .80, 1.02]); f = 1 + (.10 * np.sin(a * 13 + .5 * np.sin(t * 3)) + .05 * np.sin(a * 29)) * min(1, t * 1.6); g = a * (1.25 + .35 * t); A.append(np.stack([r * f * np.sin(g) * .98, r * f * np.cos(g) * .62 - .30 * 0, 0 * a + 1.15 - 2.7 * t - .05 * np.cos(a * 13)], 1))
    A = np.array(A); loft(A, v, fecha=False, tampas=False, ang=80); B = A * [.985, .985, 1] + [0, -.012, .0]; loft(B, pano('#2a1a24'), fecha=False, tampas=False, ang=80); [tubo(A[:, i], .026, ouro(), 8) for i in (0, -1)]; tubo(A[-1], .026, ouro(), 8)
    for i in range(5): b = np.linspace(-2.1, 2.1, 90); r = .30 + .085 * i ** .8; c = np.stack([r * np.sin(b), -.0 + r * .8 * np.cos(b) * 1.0, 1.17 - .055 * i + .05 * np.cos(b) * (3 - i) * .4], 1); tubo(c, .085, v, 16)
    [esfera((s * .30, -.24, .98), .10, ouro(), 28, (1, .5, 1)) for s in (-1, 1)]; [esfera((s * .30, -.29, .98), .05, gema('#1a7a40'), 20, (1, .6, 1)) for s in (-1, 1)]; corrente(curva([(-.27, -.29, .95), (0, -.36, .82), (.27, -.29, .95)], 40), .032, ouro(), .3)
@item('botas', rot=0, giro=0, inc=0)
def _():
    m = couro('#5a3018'); e = couro('#2c160c')
    def bota(x, g):
        o0 = set(bpy.context.scene.objects); a = np.linspace(0, 2 * np.pi, 90, endpoint=False)
        C = [(0, 0, 1.35, .37, .36), (0, 0, 1.0, .34, .33), (0, .01, .55, .285, .28), (0, .02, .15, .25, .255), (0, -.02, -.10, .255, .30), (0, -.16, -.32, .265, .44), (0, -.30, -.50, .28, .60), (0, -.33, -.62, .285, .64)]
        C = np.array(C); t = np.linspace(0, 1, 60); q = [PchipInterpolator(np.linspace(0, 1, len(C)), C[:, i])(t) for i in range(5)]; e_ = 2 / 2.3; S = Sup(np.stack([np.stack([q[0][i] + q[3][i] * np.sign(np.cos(a)) * abs(np.cos(a)) ** e_, q[1][i] + q[4][i] * np.sin(a), 0 * a + q[2][i] - .16 * np.clip(-np.sin(a), 0, 1) ** 2 * np.clip((t[i] - .75) / .25, 0, 1) * 0], 1) for i in range(60)])); S.malha(m, lambda l, v, P: .016 * np.sin(l * 16 + 3 * np.sin(v * 6.28)) * np.exp(-((l - 1.35) / .35) ** 2) + .01 * np.sin(l * 9))
        D = Sup(np.stack([np.stack([k * .40 * np.cos(a), k * .39 * np.sin(a), 0 * a + z], 1) for z, k in ((1.38, .90), (1.42, 1.0), (1.38, 1.06), (1.10, 1.03), (1.05, .98))])); D.malha(e); [poe(cp_(p, .045, e), (0, 0, 0)) for p in ()]
        so = Polygon([(.29 * math.cos(b) * (1.0 if math.sin(b) > 0 else 1.02), -.33 + .67 * math.sin(b)) for b in np.linspace(0, 6.28, 60)[:-1]]); s_ = chapa(np.array(so.exterior.coords), lambda d, x, z: .045, e); poe(s_, (0, 0, -.68), (-90, 0, 0)); deforma(s_, lambda v: v * [1, -1, 1] if False else v); caixa((0, .13, -.80), (.42, .40, .20), e, .05)
        [cinto_(S, l, .05, couro('#3a1c10'), .03, latao(), False) for l in (.55, 1.12, 1.52)]; [poe(o, (x, 0, 0), (0, 0, g)) for o in list(bpy.context.scene.objects) if o not in o0]
    bota(-.36, 38); [poe(o, (0, .42, .05)) for o in bpy.context.scene.objects]; bota(.36, 38); gira_tudo(0, 0, 18)
@item('luvas', rot=0, giro=0, inc=0)
def _():
    m = couro('#7a4a28'); e = couro('#3c2012')
    def luva(x, y, z, s, g):
        o0 = set(bpy.context.scene.objects)
        def f(X, Y, Z):
            d = une(elipse(X, Y, Z, (0, 0, .15), (.36, .17, .42)), capsula(X, Y, Z, (0, 0, -.15), (0, 0, -.55), .24, .25), .15)
            for a, h, r in ((-.25, .86, .088), (-.085, .98, .092), (.085, .94, .092), (.25, .80, .084)): d = une(d, capsula(X, Y, Z, (a * .95, 0, .40), (a * 1.22, -.05, h), r * 1.05, r * .92), .035)
            return une(d, capsula(X, Y, Z, (.24, -.02, -.02), (.50, -.10, .36), .115, .085), .07)
        macico(f, ((-.6, .75), (-.4, .4), (-.85, 1.15)), .016, m); torno([(.27, -.45), (.30, -.50), (.36, -.72), (.42, -1.02), (.40, -1.03), (.33, -.72), (.25, -.5)], e, 50, suave=3, achata=.72, tampas=False); [tubo(curva([(a, -.165, .10), (a * 1.05, -.16, .36)], 10), .013, corda_m('#d8b880'), 8) for a in (-.17, 0, .17)]; S = Sup(np.stack([np.stack([.275 * np.cos(b), .21 * np.sin(b), 0 * b + q], 1) for q in (-.34, -.42, -.5) for b in [np.linspace(0, 6.28, 100)[:-1]]])); cinto_(S, .08, .055, e, .03, latao(), False)
        [poe(o, (x, y, z), (0, g, 0), (s, 1, 1)) for o in list(bpy.context.scene.objects) if o not in o0]
    luva(.34, .25, .12, 1, 18); luva(-.26, -.12, -.08, -1, -14); gira_tudo(0, 10, 4)
