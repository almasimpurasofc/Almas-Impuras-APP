"""Escudos leves e pesados, de madeira e de aço (0.51.1). Os de aço são escudos de cavaleiro lisos; os de madeira, tábuas redondas ou em amêndoa com umbo."""
from terceira3d import *
from terceira3d import ferro_de as _f
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def umbo(r, mat, l, z=0.0, y0=-.06, n=8):
    q = [torno([(1.34 * r, -.02), (1.33 * r, .03), (1.20 * r, .045), (1.02 * r, .052), (r, .075), (.97 * r, .13), (.82 * r, .24), (.55 * r, .32), (.26 * r, .36), (0, .375)], mat, 80, suave=2, ang=60)] + [torno([(.0, .034), (.024, .028), (.034, .0)], l, 16) for _ in range(n)]
    [poe(o, (1.18 * r * math.cos(b), 1.18 * r * math.sin(b), .040)) for o, b in zip(q[1:], np.linspace(0, 2 * np.pi, n, endpoint=False))]; [poe(o, (0, y0, z), (90, 0, 0)) for o in q]
def tabuas(P, y, n, cores, esp=.05, mat=None):
    x0, _, x1, _ = P.bounds; X = np.linspace(x0 - .01, x1 + .01, n + 1); g = np.random.default_rng(5)
    for i in range(n):
        q = P.intersection(shapely.geometry.box(X[i] + .006, -3, X[i + 1] - .006, 3)); k = g.uniform(-.008, .008)
        chapa(np.array(q.exterior.coords), lambda d, u, z, k=k: esp + k + min(d, .020) * .9, mat(i) if mat else madeira(cores[i % len(cores)], '#2a1609', .9, .5), y=y, passo=.05)
CAV = 'M0,1.35 C.35,1.22 .75,1.18 1.02,1.25 C1.10,.55 .98,-.35 .0,-1.45 C-.98,-.35 -1.10,.55 -1.02,1.25 C-.75,1.18 -.35,1.22 0,1.35Z'
@item('escudo-leve-de-madeira')
def _():
    # redondo de tábuas, umbo de ferro, beira de couro costurado
    y = lambda x, z: .16 * (x * x + z * z); P = shapely.geometry.Point(0, 0).buffer(1.0, 64); f, l = metal('#8a909b', .30, gasto=.8, martelo=.3), latao()
    tabuas(P, y, 7, ('#a06a3a', '#8c5a30', '#ae7846'))
    aro_e(P.buffer(-.045).exterior, y, .070, couro('#4a2212'), .080); cravos_l(P.buffer(-.045).exterior, y, 28, .024, l, .105); umbo(.30, f, l)
    gira_tudo(0, 26, 8)
@item('escudo-leve-de-aco')
def _():
    # redondo de aço, anéis em relevo, umbo baixo
    a, f, l = metal('#b4bac6', .24, gasto=.6, martelo=.15), metal('#7c828e', .30, gasto=.7), latao()
    torno([(0, .20), (.34, .19), (.62, .145), (.84, .07), (.97, 0), (.97, -.04), (.80, .03), (0, .16)], a, 120, suave=4, ang=60)
    [torno([(r - .030, h - .02), (r - .024, h + .018), (r, h + .030), (r + .024, h + .014), (r + .030, h - .025)], m, 120, suave=1, ang=60) for r, h, m in ((.60, .150, f), (.72, .118, f))]
    torno([(.93, .035), (.97, .060), (1.03, .03), (1.03, -.03), (.96, -.05)], f, 120, suave=2, ang=60); [torno([(.0, .036), (.024, .030), (.036, .0)], l, 18) and poe(bpy.context.scene.objects[-1], (.865 * math.cos(q), .865 * math.sin(q), .060)) for q in np.linspace(0, 2 * np.pi, 16, endpoint=False)]
    torno([(.30, .18), (.295, .225), (.26, .240), (.235, .27), (.19, .35), (.10, .395), (0, .405)], f, 80, suave=2, ang=60)
    [poe(o, rot=(90, 0, 0)) for o in bpy.context.scene.objects]; gira_tudo(0, 26, 8)
@item('escudo-pesado-de-madeira')
def _():
    # amêndoa de tábuas, com cinta e aro de ferro
    y = lambda x, z: .32 * x * x + .05 * z * z; P = Polygon(traco('M0,1.40 C.50,1.40 .98,1.12 1.02,.62 C1.04,-.10 .66,-.98 0,-1.62 C-.66,-.98 -1.04,-.10 -1.02,.62 C-.98,1.12 -.50,1.40 0,1.40Z')[0]); f, l = metal('#858b96', .30, gasto=.8, martelo=.25), latao()
    tabuas(P, y, 6, ('#9a6434', '#86542c', '#a87040'))
    aro_e(P.buffer(-.05).exterior, y, .085, f, .085); cravos_l(P.buffer(-.05).exterior, y, 28, .030, l, .115)
    q = P.intersection(shapely.geometry.box(-2, .36, 2, .56)); chapa(np.array(q.exterior.coords), lambda d, u, z: .085 + min(d, .02), f, y=y, passo=.05); q = P.intersection(shapely.geometry.box(-.09, -3, .09, 3)); chapa(np.array(q.exterior.coords), lambda d, u, z: .080 + min(d, .02), f, y=y, passo=.05)
    [rebite((x, y(x, .46) - .105, .46), .032, l) for x in (-.78, -.58, .58, .78)]; [rebite((0, y(0, z) - .100, z), .032, l) for z in (1.10, .92, -.20, -.55, -.90)]; umbo(.27, f, l, .46, -.08); gira_tudo(0, 26, 4)
@item('escudo-pesado-de-aco')
def _():
    # cavaleiro de aço, quilha no meio e cruz lisa em relevo
    y = lambda x, z: .30 * x * x + .06 * z * z; P = Polygon(traco(CAV)[0]); a, f, l = metal('#b2b8c4', .24, gasto=.6, martelo=.12), metal('#767c88', .30, gasto=.7), latao()
    chapa_b(np.array(P.exterior.coords), y, a, rel=lambda d, x, z: .05 + min(d, .02) * .8 + .11 * max(0, 1 - abs(x) / .30) ** 1.3)
    aro_e(P.buffer(-.045).exterior, y, .078, f, .080); aro_e(P.buffer(-.150).exterior, y, .016, l, .068, esp=.012); cravos_l(P.buffer(-.045).exterior, y, 28, .030, l, .105)
    for z0, z1 in ((.58, .76),):
        q = P.buffer(-.16).intersection(shapely.geometry.box(-2, z0, 2, z1)); chapa(np.array(q.exterior.coords), lambda d, u, z: .075 + min(d, .03) + .11 * max(0, 1 - abs(u) / .30) ** 1.3, f, y=y, passo=.04)
        [rebite((x, y(x, .67) - .110, .67), .034, l) for x in (-.70, -.42, .42, .70)]
    gira_tudo(0, 24, 4)
