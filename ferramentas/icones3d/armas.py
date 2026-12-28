from pecas import *
I = {}
def item(id, rot=45, giro=24, inc=-10, gordo=1.0):
    """gordo: engrossa a arma em relação ao comprimento, para ser lida em tamanho pequeno (era assim nos jogos antigos)."""
    def d(f):
        def g():
            f()
            if gordo != 1: [poe(o, esc=(gordo, gordo, 1)) for o in bpy.context.scene.objects if o.type == 'MESH']
        I[id] = (g, rot, giro, inc); return f
    return d
MAD = lambda: madeira('#7d4c27', '#2a1507'); ESC = lambda: madeira('#4d2c18', '#160a05')
cp = lambda *a, **k: chapa(traco(a[0])[0], *a[1:], **k)

@item('adaga')
def _():
    lamina([(0, -.2, .2, 1), (.3, -.205, .205, 1), (1.5, -.15, .15, .8), (2.25, -.004, .004, .1)], acoc(), .062, 'goiva', (0, 1.35))
    cp('M-.62,.16 C-.5,.02 -.3,.05 -.18,.05 L.18,.05 C.3,.05 .5,.02 .62,.16 C.70,.14 .70,.03 .62,-.02 C.5,-.12 .3,-.13 .16,-.15 L-.16,-.15 C-.3,-.13 -.5,-.12 -.62,-.02 C-.70,.03 -.70,.14 -.62,.16Z', lambda d, x, z: .05 + min(d, .06) * .9, latao()); punho(-1.05, -.12, .092, couro('#2b1712'), latao(), 8, .016)
    torno([(.0, -1.42), (.07, -1.41), (.15, -1.32), (.165, -1.23), (.14, -1.13), (.10, -1.07), (.10, -1.02)], latao(), suave=4)
@item('espada-curta')
def _():
    lamina([(0, -.22, .22, 1), (1.2, -.185, .185, 1), (2.05, -.225, .225, .95), (2.9, -.004, .004, .1)], aco(), .065, 'losango')
    cp('M-.42,.06 L.42,.06 C.5,.06 .5,-.16 .42,-.17 L-.42,-.17 C-.5,-.16 -.5,.06 -.42,.06Z', lambda d, x, z: .12 + min(d, .05) * .8, ESC()); cp('M-.44,.10 L.44,.10 L.44,.04 L-.44,.04Z', lambda d, x, z: .14 + min(d, .02), latao())
    torno([(.10, -.98), (.115, -.9), (.09, -.82), (.12, -.72), (.09, -.62), (.12, -.52), (.09, -.42), (.12, -.32), (.10, -.2), (.11, -.15)], osso('#d8c090'), suave=4); esfera((0, 0, -1.16), .22, ESC()); anel(-.97, .11, .06, latao()); torno([(0, -1.45), (.05, -1.42), (.06, -1.36), (.03, -1.34)], latao(), 20)
@item('espada-longa', gordo=1.15)
def _():
    lamina([(0, -.17, .17, 1), (2.7, -.125, .125, .8), (3.25, -.085, .085, .6), (3.55, -.004, .004, .1)], acoc(), .052, 'goiva', (0, 2.45))
    cp('M-.72,-.02 C-.76,.08 -.66,.12 -.58,.05 C-.4,.0 -.25,.05 -.15,.07 L.15,.07 C.25,.05 .4,.0 .58,.05 C.66,.12 .76,.08 .72,-.02 C.68,-.12 .5,-.12 .3,-.10 C.2,-.10 .12,-.16 0,-.19 C-.12,-.16 -.2,-.10 -.3,-.10 C-.5,-.12 -.68,-.12 -.72,-.02Z', lambda d, x, z: .04 + min(d, .06), ouro())
    punho(-1.0, -.12, .075, couro('#5a1518'), ouro(), 10, .013); torno([(0, -.09), (.17, -.075), (.18, 0), (.17, .075), (0, .09)], ouro(), 40, suave=4); poe(bpy.context.scene.objects[-1], (0, 0, -1.17), (90, 0, 0), 1.05); esfera((0, -.085, -1.17), .085, gema('#b01020'), esc=(1, .5, 1)); anel(-1.0, .075, .05, ouro())
@item('montante', giro=22, gordo=1.3)
def _():
    lamina([(0, -.13, .13, 1), (.55, -.13, .13, 1), (.56, -.19, .19, 1), (3.6, -.135, .135, .8), (4.25, -.004, .004, .1)], aco(), .05, 'goiva', (.62, 3.0))
    cp('M-.12,.50 C-.2,.52 -.36,.60 -.40,.74 C-.42,.56 -.30,.40 -.12,.34 L.12,.34 C.30,.40 .42,.56 .40,.74 C.36,.60 .2,.52 .12,.50Z', lambda d, x, z: .05 + min(d, .05), ferro())
    tubo(curva([(-.92, .16), (-.6, .04), (0, 0), (.6, .04), (.92, .16)], 60), [.055 + .035 * abs(math.cos(i / 59 * math.pi)) ** 6 for i in range(60)], ferro(), 14); [esfera((s * .95, 0, .18), .11, ferro()) for s in (-1, 1)]; poe(caixa((0, 0, 0), (.36, .20, .2), ferro(), .05))
    punho(-1.55, -.1, .08, couro('#26160f'), None, barriga=.1); tiras(-1.5, -.12, .088, couro('#3f2416'), .07); anel(-.82, .095, .07, ferro()); torno([(0, -1.98), (.06, -1.96), (.09, -1.88), (.16, -1.80), (.17, -1.70), (.13, -1.60), (.085, -1.55)], ferro(), 8, suave=3, ang=20)
@item('cimitarra')
def _():
    fio([(0, 0), (.03, .9), (-.02, 1.8), (-.30, 2.75), (-.78, 3.55)], [(0, .11), (.60, .10), (.68, .15), (.8, .12), (1, 0)], [(0, .13), (.45, .15), (.74, .23), (.9, .15), (1, .0)], acoc(), .05, 'faca', n=130)
    cp('M-.5,.12 C-.4,.0 -.2,.06 -.1,.10 L.1,.10 C.2,.06 .4,.0 .5,.12 C.6,.06 .56,-.08 .44,-.10 C.3,-.12 .16,-.1 .08,-.2 L-.08,-.2 C-.16,-.1 -.3,-.12 -.44,-.10 C-.56,-.08 -.6,.06 -.5,.12Z', lambda d, x, z: .05 + min(d, .06) * .9, ouro())
    P = curva([(0, -.1), (.0, -.55), (.06, -.95), (.26, -1.18)], 50); tubo(P, [.088 + .015 * math.sin(i / 49 * 3.1) for i in range(50)], couro('#1f2f3e')); q = np.linspace(-.18, -.98, 220); tubo(np.stack([.107 * np.cos(np.linspace(0, 44, 220)) + np.interp(q, P[::-1, 2], P[::-1, 0]), .107 * np.sin(np.linspace(0, 44, 220)), q], 1), .012, ouro(), 8)
    esfera((.30, 0, -1.2), .15, ouro(), esc=(1, .9, .9)); esfera((.38, -.07, -1.28), .06, gema('#1060c0'))
def _():
    fio([(0, 0), (-.05, .8), (.10, 1.7), (.62, 2.75), (.95, 3.1)], [(0, .13), (.5, .13), (.74, .20), (.76, .14), (1, 0)], [(0, .13), (.4, .15), (.72, .26), (.88, .17), (1, .0)], acoc(), .05, 'faca')
    cp('M-.5,.12 C-.4,.0 -.2,.06 -.1,.10 L.1,.10 C.2,.06 .4,.0 .5,.12 C.6,.06 .56,-.08 .44,-.10 C.3,-.12 .16,-.1 .08,-.2 L-.08,-.2 C-.16,-.1 -.3,-.12 -.44,-.10 C-.56,-.08 -.6,.06 -.5,.12Z', lambda d, x, z: .05 + min(d, .06) * .9, ouro())
    tubo(curva([(0, -.1), (.0, -.55), (.06, -.95), (.26, -1.18)], 50), [.085 + .015 * math.sin(i / 49 * 3.1) for i in range(50)], couro('#1f2f3e')); tubo(np.stack([.095 * np.cos(np.linspace(0, 36, 200)), .095 * np.sin(np.linspace(0, 36, 200)), np.linspace(-.15, -.85, 200)], 1) + np.c_[np.interp(np.linspace(-.15, -.85, 200), [-.85, -.55, -.1], [.04, 0, 0]), np.zeros((200, 2))], .012, ouro(), 8)
    esfera((.30, 0, -1.2), .15, ouro(), esc=(1, .9, .9)); esfera((.38, -.05, -1.28), .06, gema('#1060c0'))
@item('sabre', giro=20, gordo=1.25)
def _():
    fio([(0, 0), (0, 1.2), (-.10, 2.4), (-.38, 3.5)], [(0, .085), (.8, .07), (1, 0)], [(0, .085), (.8, .075), (.95, .045), (1, .0)], acoc(), .042, 'faca')
    cp('M-.40,.02 C-.46,.16 -.2,.12 0,.12 C.2,.12 .46,.16 .40,.02 C.34,-.1 -.34,-.1 -.40,.02Z', lambda d, x, z: .20 * min(1, (d * 6) ** .5) * .6 + .03, ouro()); tubo(curva([(.36, .02), (.60, -.15), (.62, -.6), (.42, -1.0), (.10, -1.12)], 60), [(.05, .03)] * 60, ouro(), 12); tubo(curva([(-.36, .03), (-.55, -.05), (-.62, -.22), (-.52, -.32)], 30), np.linspace(.045, .06, 30), ouro(), 12); esfera((-.52, 0, -.34), .075, ouro())
    tubo(curva([(.30, -.12, .02), (.42, -.24, -.2), (.44, -.2, -.6), (.30, -.05, -1.0)], 50), .022, ouro(), 10)
    punho(-1.05, -.05, .085, couro('#20140f'), ouro(), 11, .013); torno([(0, -1.3), (.08, -1.28), (.13, -1.2), (.13, -1.1), (.08, -1.02)], ouro(), suave=4)

arco_ = lambda a, sag, n=9: [(-4 * sag * a * (k / (n - 1)) ** 2, a * k / (n - 1)) for k in range(n)]  # curva japonesa: nasce reta no cabo e recua para o dorso; o fio fica do lado de fora
def hamon(L_, e, d, esp, afina, n=140):
    """Linha de têmpera: faixa fosca e ondulada colada ao fio, dos dois lados."""
    P = curva(L_, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 2], 0 * T[:, 0], -T[:, 0]], 1); t = np.linspace(0, 1, n); g = lambda l: PchipInterpolator(np.array(l)[:, 0], np.array(l)[:, 1])(t); L, R = g(e), g(d); K = PchipInterpolator(np.linspace(0, 1, len(afina)), afina)(t); z = P[:, 2] / np.mean(L + R)
    a = .50 + .075 * np.sin(z * 4.1 + .8 * np.sin(z * 1.7)) + .035 * np.sin(z * 9.7); m = metal('#eef1f5', .46, gasto=.05, risco=.02, grao=.03)
    for s in (-1, 1): loft(np.array([[P[i] + N[i] * (-L[i] + (u + 1) / 2 * (L[i] + R[i])) + [0, s * (np.interp(u, [.18, 1], [.82, 0]) * esp * K[i] + .0025), 0] for u in np.linspace(a[i], .995, 8)] for i in range(4, n - 1)]), m, fecha=False, tampas=False, ang=80)
def nipo(comp, larg, sag, cabo, tsuba=.30, fita='#121214', same='#efe6d0', guarda=None):
    """Pelas fotos do dono: cabo de trança preta com losangos claros, menuki dourado, guarda escura, habaki de latão."""
    pt = larg * 1.35 / comp; e, d = [(0, larg * .5), (1, larg * .40)], [(0, larg * .5), (1 - pt, larg * .42), (1 - pt * .5, larg * .22), (1, -larg * .40)]; L_ = arco_(comp, sag); fio(L_, e, d, metal('#c2c7d0', .27, gasto=.08, risco=.05, grao=.03), larg * .20, 'nipo', n=140, ang=12, afina=[1, .95, .9, .85, .5]); hamon(L_, e, d, larg * .20, [1, .95, .9, .85, .5])
    g = guarda or negro(); torno([(0, -.04), (tsuba * .92, -.04), (tsuba, -.02), (tsuba, .02), (tsuba * .92, .04), (0, .04)], g, 56, achata=.9); torno([(tsuba * .95, -.03), (tsuba * 1.04, -.010), (tsuba * 1.04, .010), (tsuba * .95, .03)], latao() if guarda else negro(), 56, achata=.9); torno([(0, .03), (larg * .60, .03), (larg * .55, .30), (0, .30)], latao(), 24, achata=.42)
    c = -cabo; r = larg * .62; torno([(r * .94, c), (r, c * .72), (r * .90, c * .45), (r, -.05)], pedra(same, '#d0c4a8', 9, .7), 32, achata=.74, suave=5); v = round((cabo - .28) / (r * 1.7)) / 2; k = pano(fita, '#050506', 2.2, .6, veludo=.15)
    for s in (1, -1):
        for q in (0, 1): tubo(helice(c + .10, -.18, r * (1.045 + .02 * s), v, ach=.78, sent=s, fase=-math.pi / 2 + q * math.pi), [(r * .38, r * .06)] * (int(abs(v) * 26) + 2), k, 10)
    n = negro(); o = ouro(); torno([(0, c - .10), (r * .95, c - .09), (r * 1.14, c - .02), (r * 1.12, c + .12), (0, c + .12)], n, 32, achata=.8, suave=2); torno([(r * 1.05, -.20), (r * 1.14, -.18), (r * 1.14, -.05), (r * 1.05, -.04)], n, 32, achata=.8); [esfera((r * 1.0 * math.cos(a), -r * .90 * abs(math.sin(a)) - .0, -.12), r * .16, o, 10, (1.4, .6, .8)) for a in np.linspace(.35, math.pi - .35, 6)]; [esfera((x, -r * .92, c * .52 + z), r * .20, o, 14, (.8, .6, 1.5)) for x, z in ((-r * .08, .05), (r * .10, -.05))]; aro_ = np.linspace(0, 2 * np.pi, 24, endpoint=False); tubo(np.stack([r * .34 * np.cos(aro_), 0 * aro_ - r * .95, c + .03 + r * .22 * np.sin(aro_)], 1), .012, o, 8, True)
def sageo(P, i, larg, cor='#121214'):
    """Cordão da bainha: voltas em torno da laca, laço e duas pontas com franja."""
    m = pano(cor, '#050506', 2.2, .6, veludo=.15); c = P[i]; t = np.linspace(0, 1, 160); w = 6; T = P[i + 4] - P[i]; T /= np.linalg.norm(T); N = np.array([T[2], 0, -T[0]]); q = c + np.outer(t * .30, T) + np.outer(larg * .84 * np.cos(t * 2 * np.pi * w), N); q[:, 1] += larg * .56 * np.sin(t * 2 * np.pi * w); tubo(q, [(.030, .022)] * 160, m, 10); f = c + np.array([0, -larg * .66, 0]) + T * .06
    for s in (-1, 1): tubo(curva([f, f + T * .30 + N * s * larg * .9, f + T * .10 + N * s * larg * 1.15, f - T * .02], 40), [(.034, .020)] * 40, m, 10)
    esfera(f, .065, m, 18, (1.1, .7, 1.1))
    for s, L in ((-1, .55), (.6, .80)):
        G = curva([f, f - T * L * .5 + N * s * larg * .75, f - T * L + N * s * larg * .55], 30); tubo(G, [(.034, .020)] * 30, m, 10); [tubo(np.array([G[-1], G[-1] - T * .14 + N * k]), [.014, .008], m, 6) for k in np.linspace(-.05, .05, 5)]
def bainha(comp, larg, sag, cor, x, corm, y=0.0, z=.0):
    P = curva([(x + a, y, z + b) for a, b in arco_(comp, sag)], 80); tubo(P, [(larg * .74, larg * .46)] * 80, liso(cor, .16, coat=1.0), 28); k = lambda i, d, m: tubo(P[i:i + d], [(larg * .82, larg * .54)] * d, m, 28); k(0, 4, corm); k(75, 5, corm); k(17, 3, corm); return P
def cabeca(cima, baixo, mat, bojo=.25, esp=.13, fio_=.16, olho=.30):
    """Cabeça de machado: grossa no olho, afina até a face e termina num chanfro só no corte."""
    U = np.r_[np.linspace(0, 1 - fio_, 22), np.linspace(1 - fio_, 1, 7)[1:]]; g = lambda q: PchipInterpolator(np.linspace(0, 1, len(q)), np.array(q, float))(U); A, B = g(cima), g(baixo); V = np.linspace(0, 1, 60); h = np.where(U < 1 - fio_, .055 * esp / .13 + (esp - .055 * esp / .13) * np.exp(-(U / olho) ** 2 * 2.2), 0); f = h[21]; h = np.where(U >= 1 - fio_, f * (1 - U) / fio_ + .002, h); P = A[:, None] * (1 - V)[None, :, None] + B[:, None] * V[None, :, None]; P[..., 0] += bojo * (U ** 2.2)[:, None] * (4 * V * (1 - V))[None] ** .9
    q = lambda s: np.stack([P[..., 0], s * h[:, None] * np.ones(60), P[..., 1]], -1); F = q(-1); C = q(1); return loft(np.concatenate([F, C[:, ::-1]], 1), mat, ang=14)
def bainhar(comp, larg, sag, cor, pos, rot, i0, topo=None):
    """Bainha de laca com o cordão, virada em torno da boca."""
    o0 = len(bpy.context.scene.objects); P = bainha(comp, larg, sag, cor, 0, negro()); sageo(P, i0, larg)
    M = Matrix.Translation(Vector(pos)) @ Matrix.Rotation(math.radians(rot), 4, 'Y'); [o.data.transform(M) for o in list(bpy.context.scene.objects)[o0:]]
@item('katana', giro=10, inc=-4, gordo=1.0)
def _(): nipo(4.9, .235, .030, 1.80, .29); bainhar(5.0, .235, .030, '#08080a', (.74, .05, -1.0), 0, 9)
@item('wakizashi', giro=10, inc=-4, gordo=1.0)
def _(): nipo(3.75, .195, .028, 1.20, .245); bainhar(3.85, .195, .028, '#08080a', (.62, .05, -.62), 0, 10)
@item('odachi', giro=10, inc=-4, gordo=1.2)
def _(): nipo(7.4, .25, .036, 2.25, .32, same='#e8d8b0', guarda=cobre() if 'cobre' in globals() else latao()); bainhar(7.5, .25, .036, '#2a1a12', (1.15, .25, -1.0), -8, 7)
@item('azagaia', giro=18, gordo=1.7)
def _():
    # haste lisa e fina, sem penas; ponta pequena de alvado e correia de arremesso (amento) no meio
    haste(-4.0, 2.75, .060, madeira('#a8743c', '#4a2810', 1.2), .050, .006); torno([(.052, 2.42), (.080, 2.44), (.070, 2.62), (.058, 2.95), (.040, 3.12), (0, 3.2)], ferro(), 28, suave=4); lamina([(2.95, -.045, .045, 1), (3.10, -.115, .115, 1), (3.35, -.105, .105, .9), (3.95, -.004, .004, .1)], aco(), .055, 'losango')
    e = couro('#5a2a14'); tiras(-.75, -.05, .058, e, .055); tubo(curva([(.05, -.07, -.10), (.30, -.10, -.22), (.34, -.10, -.62), (.16, -.10, -.86), (.05, -.07, -.70)], 50), [(.030, .014)] * 50, e, 8, cima=(1, 0, 0)); torno([(.0, -4.25), (.045, -4.12), (.075, -3.95), (.060, -3.90)], ferro(), 24, suave=3)
def _():
    haste(-2.6, 1.9, .062, MAD(), .055); lamina([(1.98, -.05, .05, 1), (2.15, -.20, .20, 1), (2.45, -.17, .17, .9), (3.15, -.004, .004, .1)], aco(), .06); torno([(.085, 1.55), (.095, 1.62), (.075, 2.0), (.05, 2.2), (.0, 2.3)], aco()); tiras(1.05, 1.5, .062, couro('#6a3416'), .055); tiras(-.45, .15, .062, couro('#6a3416'), .055)
    for a in (30, 150, 270): poe(pena(-2.5, -1.7, .24, pano('#8a1a1e', veludo=0)), rot=(0, 0, a))
@item('lanca', giro=18, gordo=1.5)
def _():
    haste(-3.6, 1.7, .085, MAD(), .080, .006); lamina([(1.95, -.09, .09, 1), (2.08, -.24, .24, 1), (2.25, -.255, .255, 1), (4.05, -.004, .004, .1)], acoc(), .085); torno([(.10, 1.15), (.13, 1.20), (.115, 1.5), (.10, 1.9), (.06, 2.2), (0, 2.5)], aco(), 30, suave=4)
    [poe(o, esc=(s, 1, 1)) for s in (-1, 1) for o in (lamina([(-.05, -.09, .09, 1), (.18, -.07, .07, .9), (.40, -.004, .004, .3)], aco(), .05, 'losango'),) if poe(o, (.05, 0, 1.66), (0, 62, 0))]; anel(1.18, .115, .07, latao()); tiras(-.95, .10, .083, couro('#5a2a14'), .07); torno([(.01, -4.0), (.05, -3.85), (.105, -3.55), (.11, -3.42), (.088, -3.38)], ferro())
def _():
    haste(-3.0, 1.7, .082, MAD(), .078); lamina([(1.9, -.06, .06, 1), (2.15, -.27, .27, 1), (2.6, -.24, .24, .9), (3.6, -.004, .004, .1)], acoc(), .085); torno([(.10, 1.3), (.125, 1.36), (.10, 1.6), (.085, 1.95), (.0, 2.3)], aco(), suave=3); tubo(curva([(-.30, 1.86), (-.2, 1.74), (0, 1.70), (.2, 1.74), (.30, 1.86)], 30), .04, aco(), 10); anel(1.36, .11, .07, latao()); tiras(-.6, .25, .082, couro('#5a2a14'), .07)
    torno([(.01, -3.35), (.05, -3.2), (.10, -2.9), (.105, -2.75), (.085, -2.72)], ferro()); [tubo(curva([(.09 * math.cos(a), .09 * math.sin(a), 1.25), (.14 * math.cos(a), .13 * math.sin(a), 1.05), (.11 * math.cos(a + .4), .11 * math.sin(a + .4), .55)], 20), np.linspace(.022, .036, 20), pano('#8a1420'), 8) for a in np.linspace(0, 6.28, 9)[:-1]]
@item('lanca-longa', giro=18, gordo=1.9)
def _():
    haste(-4.2, 2.5, .07, ESC(), .065); lamina([(2.7, -.05, .05, 1), (2.9, -.16, .16, 1), (4.2, -.004, .004, .1)], acoc(), .085); torno([(.085, 2.0), (.11, 2.06), (.09, 2.3), (.07, 2.8), (0, 3.0)], aco(), suave=3); [poe(cp('M-.03,0 L.03,0 L.03,-1.1 L-.03,-1.1Z', lambda d, x, z: .012, aco()), (0, -.07 * s, 2.05), (0, 0, 0)) for s in (1, -1)]
    tiras(-1.6, -.5, .07, couro('#6b3a1e'), .07); anel(-.45, .075, .07, latao()); anel(-1.65, .075, .07, latao()); torno([(.01, -4.6), (.07, -4.3), (.095, -4.1), (.08, -3.95)], ferro())
    f = cp('M.05,1.95 C.4,2.1 .6,1.7 1.05,1.85 L.72,1.52 L1.0,1.22 C.6,1.12 .4,1.42 .05,1.28Z', lambda d, x, z: .012, pano('#8c1622', veludo=.3), y=lambda x, z: -.05 + .07 * math.sin(x * 7 + z * 2))
@item('lanca-de-cavalaria', giro=20, gordo=1.25)
def _():
    torno([(.02, 4.2), (.05, 4.0), (.12, 2.6), (.20, .9), (.22, .45)], madeira('#a83a30', '#3a0a0a', .8), 40, suave=6); tubo(helice(.5, 3.9, lambda t: .222 - .165 * t, 6), [(.05 * (1 - .6 * i / 157), .012) for i in range(158)], ouro(), 8); torno([(.0, 4.62), (.06, 4.42), (.085, 4.2), (.06, 4.0), (.05, 3.96)], aco(), 24, suave=3)
    torno([(.10, .10), (.5, .02), (.60, .02), (.60, .06), (.40, .16), (.24, .42), (.18, .48)], aco(), 48, suave=4); torno([(.59, .0), (.64, .02), (.64, .06), (.59, .08)], ouro(), 48); [rebite((.50 * math.cos(a), .50 * math.sin(a), .10), .035, ouro(), (math.cos(a) * .3, math.sin(a) * .3, 1)) for a in np.linspace(0, 6.28, 13)[:-1]]
    torno([(.13, .1), (.09, -.05), (.075, -.4), (.10, -.72), (.13, -.80)], couro('#3a1f14'), suave=5); tiras(-.65, -.0, .08, couro('#5a3018'), .06); torno([(.0, -1.75), (.10, -1.72), (.15, -1.5), (.19, -.95), (.14, -.8)], madeira('#a83a30', '#3a0a0a', .8), suave=5); anel(-.86, .17, .08, ouro()); anel(-1.62, .125, .08, ouro())
@item('tridente', giro=18, gordo=1.4)
def _():
    haste(-3.6, 1.3, .08, madeira('#5a4630', '#1c120a'), .078); m = aco(); torno([(.095, .9), (.13, .96), (.10, 1.2), (.09, 1.5), (.13, 1.56), (.09, 1.65)], m, suave=3); tubo(curva([(-.50, 2.55), (-.50, 2.05), (-.40, 1.76), (0, 1.62), (.40, 1.76), (.50, 2.05), (.50, 2.55)], 90), .060, m, 14); haste(1.55, 2.95, .058, m, .052, .0)
    for x, z in ((0, 2.85), (-.50, 2.45), (.50, 2.45)): poe(lamina([(0, -.05, .05, 1), (.05, -.17, .17, 1), (.14, -.145, .145, 1), (.72, -.004, .004, .1)], acoc(), .062, 'losango', n=50), (x, 0, z))
    anel(.94, .10, .09, latao()); tiras(-1.2, -.05, .08, couro('#1f3c44'), .07); torno([(.01, -3.95), (.08, -3.7), (.11, -3.5), (.085, -3.45)], latao())
def _():
    haste(-3.2, 1.3, .08, madeira('#5a4630', '#1c120a'), .078); m = aco(); torno([(.095, .9), (.13, .96), (.10, 1.2), (.09, 1.5), (.12, 1.56), (.09, 1.65)], m, suave=3); tubo(curva([(-.52, 2.3), (-.50, 1.95), (-.32, 1.68), (0, 1.6), (.32, 1.68), (.50, 1.95), (.52, 2.3)], 70), .062, m, 12)
    haste(1.55, 2.5, .06, m, .05, .0); farpa = lambda x, z, k: cp(f'M{x},{z+.75*k} L{x+.17*k},{z+.12*k} L{x+.06*k},{z+.18*k} L{x+.05*k},{z-.08} L{x-.05*k},{z-.08} L{x-.06*k},{z+.18*k} L{x-.17*k},{z+.12*k}Z', lambda d, a, b: min(d * .75, .06), acoc(), ang=16)
    farpa(0, 2.5, 1.15); farpa(-.52, 2.3, 1); farpa(.52, 2.3, 1); anel(.94, .10, .09, latao()); tiras(-1.0, .05, .08, couro('#1f3c44'), .07); torno([(.01, -3.55), (.08, -3.3), (.11, -3.1), (.085, -3.05)], latao())

FIO = dict(niveis=(.03, .07, .13, .2, .3), passo=.05)
def gume(d, x, xe, esp, k=.32): return .003 + min(d, .13) * k + max(0, min(d, .4) - .13) * .06 + esp * .55 * math.exp(-max(0, x - xe) * 4.5) * min(1, d / .13)
def cabeca_machado(m, k=1.0, esp=.09):
    return cp('M-.16,.30 C.1,.26 .25,.32 .42,.52 C.55,.70 .66,.84 .72,.90 C.98,.55 1.06,.10 .98,-.30 C.94,-.55 .86,-.72 .78,-.84 C.66,-.60 .45,-.36 .25,-.30 C.1,-.26 -.05,-.28 -.16,-.28Z', lambda d, x, z: gume(d, x, .1, esp), m, ang=16, **FIO)
@item('machado-de-guerra', giro=26, gordo=1.05)
def _():
    haste(-2.7, 1.05, .092, ESC(), .10, .006); poe(cabeca([(.05, .30), (.32, .27), (.58, .44), (.82, .95)], [(.05, -.30), (.30, -.29), (.55, -.50), (.74, -1.05)], aco(), .34, .13), (0, 0, .45), esc=(1.1, 1, 1.1)); torno([(.125, .08), (.16, .12), (.15, .45), (.16, .78), (.125, .82)], ferro(), 28); poe(torno([(.15, 0), (.13, .22), (.085, .55), (.002, .92)], aco(), 4, ang=10, suave=2), (-.10, 0, .47), (0, -96, 0))
    lamina([(1.0, -.07, .07, 1), (1.1, -.10, .10, 1), (1.6, -.004, .004, .1)], aco(), .08); [rebite((0, -.155, z), .04, latao()) for z in (.25, .65)]; tiras(-2.3, -1.3, .093, couro('#6b2a18'), .075); anel(-1.25, .10, .07, latao()); torno([(.0, -2.95), (.10, -2.92), (.14, -2.8), (.12, -2.62), (.095, -2.55)], ferro(), suave=3)
def _():
    haste(-2.7, 1.05, .092, ESC(), .10, .006); poe(cabeca_machado(aco()), (.0, 0, .45), esc=(1.15, 1.25, 1.15)); torno([(.125, .08), (.16, .12), (.15, .45), (.16, .78), (.125, .82)], ferro(), 28); cp('M-.10,.62 L-.52,.70 L-.95,.40 L-.50,.28 L-.10,.30Z', lambda d, x, z: .004 + min(d, .13) * .6, aco(), ang=16, **FIO)
    lamina([(1.0, -.07, .07, 1), (1.1, -.10, .10, 1), (1.6, -.004, .004, .1)], aco(), .08); [rebite((0, -.155, z), .04, latao()) for z in (.25, .65)]; tiras(-2.3, -1.3, .093, couro('#6b2a18'), .075); anel(-1.25, .10, .07, latao()); torno([(.0, -2.95), (.10, -2.92), (.14, -2.8), (.12, -2.62), (.095, -2.55)], ferro(), suave=3)
@item('machadinha', giro=24)
def _():
    P = curva([(.10, -1.9), (-.02, -1.2), (.0, -.3), (.02, .72)], 50); tubo(P, [(.12 - .02 * math.sin(i / 49 * 3), .085) for i in range(50)], MAD(), 22); m = ferro(); poe(cabeca([(.05, .24), (.30, .24), (.62, .33), (.88, .42)], [(.05, -.24), (.28, -.23), (.52, -.40), (.80, -.70)], m, .12, .17, .14, .40), (0, 0, .36)); torno([(.15, .10), (.185, .12), (.185, .60), (.15, .62)], m, 28, achata=.92); caixa((-.20, 0, .36), (.26, .30, .44), m, .05)
    tiras(-1.65, -.95, .098, couro('#5b2c16'), .07, voltas=5); esfera((.12, 0, -1.93), .13, MAD(), esc=(1, .8, .7)); esfera((.02, 0, .72), .10, MAD(), esc=(1.1, .8, .5))
def _():
    P = curva([(.10, -1.9), (-.02, -1.2), (.0, -.3), (.02, .65)], 50); tubo(P, [(.12 - .02 * math.sin(i / 49 * 3), .085) for i in range(50)], MAD(), 22); poe(cp('M-.26,.26 L-.26,-.24 C0,-.22 .2,-.24 .34,-.40 C.44,-.52 .52,-.58 .60,-.62 C.74,-.30 .78,.10 .70,.42 C.54,.30 .36,.24 .2,.24Z', lambda d, x, z: gume(d, x, .12, .19), ferro(), ang=16, **FIO), (0, 0, .30), esc=1.25)
    torno([(.12, .0), (.155, .02), (.155, .58), (.12, .6)], ferro(), 24, achata=.85); tiras(-1.65, -.95, .098, couro('#5b2c16'), .07, voltas=5); esfera((.12, 0, -1.93), .13, MAD(), esc=(1, .8, .7))
@item('alabarda', giro=22, gordo=1.35)
def _():
    haste(-3.6, 1.2, .078, ESC(), .078); m = aco(); poe(cabeca([(.04, .34), (.25, .36), (.52, .52), (.72, .78)], [(.04, -.24), (.22, -.30), (.45, -.52), (.62, -.86)], m, .22, .10), (.02, 0, .95), esc=(1.15, 1, 1.05)); poe(torno([(.13, 0), (.10, .25), (.06, .55), (.002, .90)], m, 4, ang=10, suave=2), (-.06, 0, .98), (0, -104, 0)); lamina([(1.35, -.08, .08, 1), (1.55, -.13, .13, 1), (2.9, -.004, .004, .1)], m, .085); torno([(.09, .45), (.115, .5), (.105, 1.0), (.10, 1.4), (.07, 1.6), (0, 1.62)], ferro()); [rebite((0, -.105, z), .035, latao()) for z in (.65, .95, 1.25)]
    anel(.42, .085, .07, latao()); tiras(-1.6, -.5, .078, couro('#6b2a18'), .07); torno([(.01, -3.95), (.07, -3.7), (.10, -3.5), (.08, -3.42)], ferro())
def _():
    haste(-3.6, 1.2, .078, ESC(), .078); m = aco(); poe(cp('M-.10,.42 C.15,.42 .4,.56 .62,.74 C.80,.45 .86,-.20 .70,-.70 C.5,-.45 .25,-.28 -.10,-.26Z', lambda d, x, z: gume(d, x, .08, .10), m, ang=16, **FIO), (.05, 0, .95), esc=1.1)
    cp('M-.06,1.28 C-.35,1.28 -.6,1.15 -.92,.72 C-.7,.86 -.4,.90 -.06,.84Z', lambda d, x, z: .004 + min(d, .13) * .5, m, ang=16, **FIO); lamina([(1.35, -.08, .08, 1), (1.55, -.13, .13, 1), (2.9, -.004, .004, .1)], m, .085); torno([(.09, .45), (.115, .5), (.105, 1.0), (.10, 1.4), (.07, 1.6), (0, 1.62)], ferro()); [rebite((0, -.105, z), .035, latao()) for z in (.65, .95, 1.25)]
    anel(.42, .085, .07, latao()); tiras(-1.6, -.5, .078, couro('#6b2a18'), .07); torno([(.01, -3.95), (.07, -3.7), (.10, -3.5), (.08, -3.42)], ferro())
@item('glaive', giro=18, gordo=1.45)
def _():
    haste(-3.4, 1.0, .078, MAD(), .078); fio([(0, 1.22), (.02, 2.0), (.0, 2.8), (-.12, 3.75)], [(0, .10), (.12, .16), (.6, .16), (.85, .10), (1, 0)], [(0, .09), (.10, .17), (.35, .24), (.62, .37), (.80, .30), (1, .0)], acoc(), .062, 'faca', n=130)
    poe(fio([(0, 0), (-.16, .10), (-.26, .34), (-.27, .62)], [(0, .05), (1, .0)], [(0, .06), (.5, .045), (1, 0)], aco(), .04, 'losango', n=40), (-.10, 0, 1.62)); torno([(.09, .55), (.12, .6), (.10, .8), (.095, 1.15), (.15, 1.2), (.15, 1.28), (.06, 1.36)], latao(), suave=3); tiras(-1.5, -.4, .078, couro('#2a3a28'), .07); torno([(.01, -3.7), (.07, -3.5), (.10, -3.32), (.08, -3.25)], latao())
def _():
    haste(-3.2, 1.0, .078, MAD(), .078); fio([(0, 1.25), (.02, 1.9), (.12, 2.6), (.42, 3.35)], [(0, .10), (.12, .15), (.5, .17), (.8, .13), (1, 0)], [(0, .09), (.1, .2), (.4, .33), (.75, .32), (.92, .16), (1, .0)], acoc(), .062, 'faca')
    cp('M-.12,1.62 C-.3,1.62 -.42,1.75 -.46,1.95 C-.52,1.7 -.38,1.44 -.12,1.42Z', lambda d, x, z: min(.006 + d * .6, .05), aco()); torno([(.09, .55), (.12, .6), (.10, .8), (.095, 1.15), (.13, 1.2), (.13, 1.28), (.06, 1.34)], latao(), suave=3); tiras(-1.4, -.3, .078, couro('#2a3a28'), .07); torno([(.01, -3.5), (.07, -3.3), (.10, -3.12), (.08, -3.05)], latao())
@item('naginata', giro=16, gordo=1.6)
def _():
    haste(-3.6, .9, .078, liso('#4a0c12', .22, coat=1.0), .078, .0); fio([(0, 1.1), (0, 1.85), (-.09, 2.65), (-.36, 3.45)], [(0, .11), (.6, .10), (1, .13)], [(0, .11), (.5, .12), (.84, .17), (.93, .08), (1, -.13)], acoc(), .045, 'nipo', n=130, ang=12, afina=[1, .95, .9, .85, .5]); torno([(0, 1.0), (.24, 1.0), (.26, 1.03), (.24, 1.06), (0, 1.06)], negro(), 40); anel(.85, .085, .2, ouro(), .02)
    for z in (.45, .15, -.15): anel(z, .08, .05, ouro(), .012)
    for s in (1, -1): tubo(helice(-.15, .45, .088, 2.4, sent=s), [(.03, .01)] * 64, couro('#141012'), 8)
    torno([(.02, -3.9), (.09, -3.8), (.095, -3.5), (.08, -3.45)], ouro(), suave=2); tubo(curva([(.05, -.1, .82), (.3, -.16, .7), (.36, -.16, .35), (.5, -.14, -.05)], 40), .035, pano('#c8982c'), 10); poe(torno([(.03, .02), (.09, -.04), (.12, -.42), (.0, -.42)], pano('#c8982c'), 16), (.5, -.14, -.03), (0, -10, 0))

@item('clava', giro=20)
def _():
    P = curva([(0, -1.7), (.04, -.6), (-.03, .4), (.04, 1.5)], 70); t = np.linspace(0, 1, 70); tubo(P, .10 + .20 * t ** 1.5 - .16 * np.clip((t - .93) / .07, 0, 1) ** 2, MAD(), 30); tiras(-1.6, -.8, .115, couro('#3a2014'), .08, voltas=5); esfera((0, 0, -1.72), .15, MAD(), esc=(1, 1, .6))
    for a, z in ((-1.2, .95), (-2.2, .5), (-.4, .2)): esfera((.24 * math.cos(a), .22 * math.sin(a), z), .075, ESC(), esc=(1, 1, 1.3))
@item('clava-grande', giro=20)
def _():
    P = curva([(0, -2.2), (-.06, -.9), (.06, .4), (-.02, 1.7)], 90); t = np.linspace(0, 1, 90); r = .13 + .36 * t ** 1.35 + .02 * np.sin(t * 26) - .22 * np.clip((t - .93) / .07, 0, 1) ** 2
    o = tubo(P, r, madeira('#6a4326', '#1c0e06', .7), 40); deforma(o, lambda v: v + np.stack([.035 * np.sin(v[:, 2] * 5 + v[:, 1] * 9), .035 * np.sin(v[:, 2] * 4 + v[:, 0] * 8), 0 * v[:, 0]], 1)); tiras(-2.0, -1.0, .165, couro('#3a2014'), .10, .025, voltas=5)
    for z, rr in ((.35, .335), (1.15, .445)):
        torno([(rr, z - .10), (rr + .05, z - .09), (rr + .05, z + .09), (rr, z + .10)], ferro(), 40)
        for a in np.linspace(0, 6.28, 9)[:-1]: o = torno([(.075, -.02), (.07, .03), (.004, .30)], aco(), 14); d = Vector((math.cos(a), math.sin(a), .05)); o.data.transform(Matrix.Translation(d * (rr + .04) + Vector((0, 0, z))) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4())
@item('cajado', giro=20, gordo=1.7)
def _():
    P = curva([(0, -3.0), (.05, -1.6), (-.04, 0), (.05, 1.4), (-.06, 2.2)], 90); tubo(P, [.085 + .03 * (i / 89) + .008 * math.sin(i * .9) for i in range(90)], madeira('#8a5a30', '#2c1608', .8), 24)
    for f, s in ((0, 1), (2.1, 1), (4.2, 1)): c = helice(2.05, 3.0, lambda t: .10 + .20 * math.sin(t * math.pi) ** .8, .55, n=50, fase=f); tubo(c + [-.05, 0, 0], np.linspace(.075, .04, 50), madeira('#8a5a30', '#2c1608', .8), 14)
    esfera((-.05, 0, 2.52), .17, gema('#2aa0c8', .3)); tiras(-.6, .5, .105, couro('#5a2a18'), .08); [anel(z, .10, .08, latao()) for z in (-.68, .58, 1.95)]; torno([(.02, -3.25), (.11, -3.2), (.12, -2.9), (.09, -2.85)], ferro(), suave=2)
@item('maca', giro=20, gordo=1.1)
def _():
    haste(-2.2, .7, .078, ferro(), .085, .0); punho(-2.15, -1.05, .095, couro('#5a1c18'), None); tiras(-2.1, -1.1, .108, couro('#6e2a1c'), .07); m = aco()
    for i in range(7): o = cp('M.06,1.62 L.30,1.55 L.52,1.18 L.52,1.02 L.34,.66 L.06,.55Z', lambda d, x, z: min(.012 + d * .35, .055 - .02 * x), m, ang=16); poe(o, rot=(0, 0, i * 360 / 7 + 10))
    torno([(.10, .45), (.16, .5), (.13, .62), (.16, 1.1), (.13, 1.6), (.16, 1.68), (.09, 1.8), (.06, 1.95), (0, 2.02)], latao(), suave=3); anel(-1.0, .10, .1, latao()); torno([(0, -2.45), (.12, -2.42), (.16, -2.3), (.12, -2.18), (.08, -2.14)], latao(), suave=4)
@item('maca-estrela', giro=20)
def _():
    haste(-2.4, .75, .092, ESC(), .10, .01); torno([(.11, .3), (.15, .34), (.125, .55), (.15, .80), (.2, .86)], ferro(), suave=3); esfera((0, 0, 1.25), .46, ferro()); espinhos((0, 0, 1.25), .46, .42, .10, aco(), ((90, 1), (50, 5), (12, 7), (-28, 7))); tiras(-2.2, -1.2, .095, couro('#4a2414'), .075); anel(-1.12, .10, .08, ferro()); torno([(0, -2.65), (.12, -2.62), (.15, -2.5), (.11, -2.4)], ferro(), suave=3)
@item('mangual', rot=30, giro=10, inc=-6)
def _():
    o = [haste(-2.1, .75, .095, ESC(), .10, .01)]; tiras(-1.9, -.9, .097, couro('#5a2a18'), .075); torno([(.10, .55), (.14, .58), (.14, .9), (.10, .98), (.05, 1.0)], ferro(), suave=2); anel(-.82, .10, .08, ferro()); torno([(0, -2.35), (.12, -2.32), (.15, -2.2), (.11, -2.1)], ferro(), suave=3)
    tubo(np.stack([.11 * np.cos(np.linspace(0, 6.28, 25)[:-1]), 0 * np.linspace(0, 1, 24), 1.09 + .11 * np.sin(np.linspace(0, 6.28, 25)[:-1])], 1), .032, aco(), 10, True); corrente(curva([(0, 0, 1.2), (.35, -.02, 1.55), (.82, -.05, 1.35), (1.05, -.05, .72)], 80), .085, aco(), .32); esfera((1.08, -.05, .14), .42, ferro()); espinhos((1.08, -.05, .14), .42, .30, .085, aco(), ((60, 5), (20, 7), (-20, 7), (-60, 5), (-90, 1))); anel(0, .08, .1, ferro()); poe(bpy.context.scene.objects[-1], (1.06, -.05, .60))
@item('malho', giro=30)
def _():
    haste(-2.8, 1.35, .10, ESC(), .105, .015); m = ferro(martelo=.6); poe(caixa((0, 0, 0), (1.5, .72, .78), m, .10), (0, 0, 1.0)); [caixa((s * .60, 0, 1.0), (.13, .80, .86), latao(), .03) for s in (-1, 1)]; [caixa((s * .80, 0, 1.0), (.14, .84, .90), aco(martelo=.4), .05) for s in (-1, 1)]; torno([(.11, .45), (.17, .48), (.15, .62), (.2, .64)], ferro()); torno([(.2, 1.36), (.17, 1.40), (.15, 1.5), (0, 1.55)], latao(), suave=2)
    cp('M-.18,.95 L0,1.24 L.18,.95 L0,.68Z', lambda d, x, z: .40 + min(d, .03), latao()); tiras(-2.6, -1.5, .10, couro('#5a2418'), .085); anel(-1.42, .105, .09, latao()); torno([(0, -3.08), (.13, -3.05), (.17, -2.92), (.12, -2.78)], ferro(), suave=3); tiras(-.5, .1, .10, couro('#3a2014'), .085)
@item('martelo-de-guerra', giro=26, gordo=1.2)
def _():
    haste(-2.6, 1.0, .082, ESC(), .088, .01); m = aco(); caixa((0, 0, .95), (.42, .34, .40), m, .06); torno([(.12, 0), (.15, .1), (.14, .28), (.22, .36), (.24, .44), (.24, .62), (.21, .66), (0, .66)], m, 8, ang=20); poe(bpy.context.scene.objects[-1], (.12, 0, .95), (0, 90, 0))
    tubo(curva([(-.15, .95), (-.55, .98), (-.90, .86), (-1.15, .60)], 40), [(.13 * (1 - i / 40) + .004, .11 * (1 - i / 40) + .004) for i in range(40)], m, 4, sec=[(1, 0), (0, 1), (-1, 0), (0, -1)], ang=20); lamina([(1.12, -.09, .09, 1), (1.2, -.10, .10, 1), (1.85, -.004, .004, .1)], m, .10); cp('M-.035,.8 L.035,.8 L.035,-.45 L-.035,-.45Z', lambda d, x, z: .105, m)
    [rebite((0, -.105, z), .03, latao()) for z in (-.3, 0, .3)]; tiras(-2.35, -1.4, .084, couro('#5a1c18'), .07); anel(-1.32, .09, .08, latao()); torno([(0, -2.82), (.10, -2.8), (.14, -2.68), (.1, -2.58)], latao(), suave=3)
@item('martelo-leve', giro=28)
def _():
    P = curva([(.0, -1.7), (.02, -.8), (0, .5)], 40); tubo(P, [(.105 + .03 * math.cos(i / 39 * 5), .085) for i in range(40)], MAD(), 22); m = ferro(); caixa((-.05, 0, .55), (.55, .34, .34), m, .05); torno([(.13, 0), (.13, .16), (.21, .22), (.21, .42), (.18, .45), (0, .45)], m, 28, ang=20); poe(bpy.context.scene.objects[-1], (.18, 0, .55), (0, 90, 0)); cp('M-.30,.72 L-.30,.38 L-.85,.52 L-.85,.58Z', lambda d, x, z: min(.02 + d, .17), m, ang=16)
    esfera((0, 0, .74), .09, MAD(), esc=(1.2, .9, .4)); tiras(-1.55, -.85, .105, couro('#5b2c16'), .075, voltas=5)
@item('foice', rot=20, giro=16, inc=-6)
def _():
    fio([(0, .1), (-.12, .75), (.15, 1.65), (.95, 2.05), (1.70, 1.62), (1.95, .95)], [(0, .06), (.15, .07), (.6, .07), (1, 0)], [(0, .06), (.12, .08), (.45, .26), (.75, .22), (1, .0)], aco(), .045, 'foice', n=120); torno([(.075, .18), (.10, .15), (.105, -.05), (.09, -.08)], ferro()); torno([(.085, 0), (.10, -.3), (.082, -.7), (.105, -1.15), (.12, -1.3), (.08, -1.42), (0, -1.44)], MAD(), suave=5); [anel(z, .098, .035, ferro(), .01) for z in (-.45, -.95)]

def punho_fechado(X, Y, Z):
    # punho fechado visto de frente, um pouco de lado: palma, quatro dedos dobrados e o polegar por cima
    d = elipse(X, Y, Z, (0, .30, .0), (.62, .52, .55))
    for i, (x, z, s) in enumerate(((-.43, .10, .95), (-.14, .17, 1.04), (.15, .15, 1.0), (.42, .06, .88))):
        q = une(capsula(X, Y, Z, (x, .05, z + .34 * s), (x * 1.02, -.42, z + .22 * s), .165 * s, .16 * s), capsula(X, Y, Z, (x * 1.02, -.42, z + .22 * s), (x * .98, -.40, z - .20 * s), .16 * s, .145 * s), .05); q = une(q, capsula(X, Y, Z, (x * .98, -.40, z - .20 * s), (x * .9, -.05, z - .24 * s), .145 * s, .13 * s), .05); d = une(d, q, .045)
    p = une(capsula(X, Y, Z, (-.60, .15, -.30), (-.50, -.32, -.38), .20, .165), capsula(X, Y, Z, (-.50, -.32, -.38), (.10, -.55, -.33), .165, .135), .06); d = une(d, p, .04); return une(d, capsula(X, Y, Z, (0, .45, -.45), (.05, .75, -1.5), .42, .40), .18)
def pele_():
    n = No('pele'); v = n.mapa(); g = n.ruido(3, 6, .4, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.3), (.25, 1.0), (.92, 0.0)); b = n.rampa(g, (.3, srgb('#b5683f')), (.7, srgb('#e0a273'))); b = n.mist(n.conta('MULTIPLY', ao, .95), b, srgb('#4a150c')); b = n.mist(.0, b, (1, 1, 1))
    pele = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.42, Subsurface_Weight=.12, Normal=n.relevo(n.ruido(22, 5, 0, v), .22, .015), **{'Subsurface_Radius': (.12, .05, .03)}))
    return pele
@item('golpe-desarmado', rot=0, giro=0, inc=0)
def _():
    pele = pele_()
    o = macico(punho_fechado, ((-1, 1), (-1, 1.3), (-1.7, .85)), .022, pele); m = pano('#d9c7a0', '#4a3016', 1.4, veludo=0)
    # ataduras no punho e na mão
    for k in range(6): z = -.72 - k * .15; y = .52 + .035 * k; a = np.linspace(0, 2 * np.pi, 60, endpoint=False); tubo(np.stack([.02 + (.455) * np.cos(a), y + .43 * np.sin(a), z + .06 * np.sin(a + k)], 1), [(.10, .024)] * 60, m, 10, True, cima=(1, 0, 0))
    gira_tudo(0, 24, 14)
@item('manopla', rot=0, giro=0, inc=0)
def _():
    m = aco(); a = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    def an(z, rx, ry, y=0, x=0): return np.stack([x + rx * np.cos(a), y + ry * np.sin(a), 0 * a + z], 1)
    # punho largo (abre para baixo), em três lâminas
    loft([an(-.10, .40, .30), an(-.35, .42, .33), an(-.8, .56, .44), an(-1.35, .72, .56), an(-1.42, .75, .58), an(-1.42, .70, .53), an(-.8, .5, .38)], m, tampas=False); tubo(an(-1.40, .735, .57), .045, ouro(), 12, True, cima=(1, 0, 0)); tubo(an(-.36, .43, .34), .04, ouro(), 12, True, cima=(1, 0, 0))
    for i in range(4): z = -.12 + i * .15; o = loft([an(z - .02, .43 - .005 * i, .31, -.01), an(z + .16, .44, .30, -.02), an(z + .18, .41, .27, -.02)], m, tampas=False)
    loft([an(.42, .45, .30, -.02), an(.70, .47, .28, -.04), an(.80, .45, .22, -.04)], m)
    for i, (x, s, inc) in enumerate(((-.34, .90, -7), (-.115, 1.06, -2), (.115, 1.0, 3), (.34, .80, 9))):
        o0 = len(bpy.context.scene.objects); z = 0.0
        for j, (h, r) in enumerate(((.17, .128), (.17, .122), (.15, .116), (.14, .110), (.13, .104))):
            h *= s; y = -.035 * j * j * .55; c = lambda q, k, dy=0: np.stack([k * r * np.cos(a), y + dy + k * r * .92 * np.sin(a), 0 * a + q], 1); loft([c(z - .02, 1.06), c(z + h * .8, 1.0), c(z + h, .90, -.01), c(z + h + .015, .7, -.01)], m); z += h
        esfera((0, y - .01, z), .092, m, 24, (1, .92, 1.1)); esfera((0, -.02, .0), .15, ouro(), 28, (.92, .9, .8)); [poe(o, (x, -.05, .80), (0, inc, 0)) for o in list(bpy.context.scene.objects)[o0:]]
    for p, q, r in (((-.38, -.08, .12), (-.66, -.20, .42), .145), ((-.66, -.20, .42), (-.74, -.27, .80), .12)): tubo(curva([p, q], 8), np.linspace(r, r * .9, 8), m, 18); esfera(q, r, m, 24)
    [rebite((.60 * math.cos(b), .60 * math.sin(b) * .78, -1.05), .04, ouro(), (math.cos(b), math.sin(b), .3)) for b in np.linspace(0, 6.28, 15)[:-1]]; gira_tudo(0, 22, 8)

def arco(alt, rec, r, cm, corda_=True, pontas=None, prof=.6, grip='#5a2018'):
    P = curva([(rec, -alt), (-.02 * 0 + rec * .2, -alt * .86), (-prof, -alt * .45), (-prof * .86, 0), (-prof, alt * .45), (rec * .2, alt * .86), (rec, alt)], 140); t = np.abs(np.linspace(-1, 1, 140)); w = r * (1 - .62 * t ** 2.2) * (1 - .18 * np.exp(-(t / .07) ** 2)); tubo(P, np.stack([w * .62, w], 1), cm, 20)
    i = slice(60, 80); tubo(P[i], np.stack([w[i] * .74, w[i] * 1.12], 1), couro(grip), 20); c = P[70]; [tubo(P[j:j + 3], np.stack([w[j:j + 3] * .84, w[j:j + 3] * 1.25], 1), latao(), 20) for j in (58, 79)]
    pt = pontas or osso(); [tubo(P[s], np.stack([w[s] * .78, w[s] * 1.2], 1), pt, 16) for s in (slice(0, 8), slice(132, 140))]
    if corda_: tubo(curva([P[3] + [0, 0, 0], P[136]], 4), .016, corda_m('#e8dcc0'), 8)
    return P
@item('arco-curto', rot=-45, giro=-24, inc=0)
def _(): arco(1.7, .22, .115, madeira('#8a4a22', '#2a1006'), prof=.55); 
@item('arco-longo', rot=-45, giro=-20, inc=0)
def _():
    arco(2.6, -.02, .10, madeira('#b07a3c', '#4a260c', .8), prof=.62, grip='#26402a', pontas=osso('#e8dcc0'))
@item('zarabatana', rot=52, giro=20, inc=-10, gordo=1.5)
def _():
    m = madeira('#a88a48', '#4a3410', .7); torno([(.10, -2.3), (.105, -1.5), (.095, 0), (.095, 1.5), (.10, 2.6), (.125, 2.62), (.13, 2.72), (.07, 2.73), (.06, 2.4)], m, 32, tampas=False); [torno([(.10, z - .03), (.122, z), (.10, z + .03)], m, 32) for z in (-1.5, -.55, .55, 1.6)]; tiras(-2.1, -1.65, .102, couro('#8a2a1c'), .07); torno([(.10, -2.3), (.16, -2.36), (.19, -2.5), (.15, -2.52), (.06, -2.4)], osso(), tampas=False, suave=3)
    tiras(.15, .45, .096, pano('#1f5a4a'), .06)
    for x, z, c in ((.55, -1.0, '#c0281c'), (.82, -.75, '#d8a020')): o0 = len(bpy.context.scene.objects); tubo(curva([(0, 0), (0, 1.05)], 6), np.linspace(.03, .004, 6), aco(), 10); torno([(.05, -.02), (.075, -.12), (.14, -.38), (.10, -.42), (0, -.36)], pano(c), 20, suave=3); [poe(o, (x, -.12, z), (0, 6, 0)) for o in list(bpy.context.scene.objects)[o0:]]
@item('dardo', rot=45, giro=20, inc=-10)
def _():
    for x, z, a in ((-.30, 0, 0), (.32, -.25, 4)):
        o0 = len(bpy.context.scene.objects); torno([(.0, 1.75), (.03, 1.5), (.09, 1.1), (.12, .8), (.075, .65), (.09, .6), (.09, .5), (.055, .45)], aco(), 24, suave=3); torno([(.052, .12), (.10, .17), (.125, .28), (.10, .40), (.052, .46)], ferro(), 24, suave=3); haste(-1.2, .5, .05, MAD(), .055, .0); [poe(pena(-1.2, -.45, .27, pano('#b0202a' if k else '#e6dcc2', veludo=0)), rot=(0, 0, 90 * k + 30)) for k in range(4)]; tiras(-.35, .1, .052, couro('#3a2014'), .05); torno([(.03, -1.3), (.06, -1.24), (.055, -1.15)], latao(), 16); [poe(o, (x, -.1 if a else .1, z), (0, a, 0)) for o in list(bpy.context.scene.objects)[o0:]]
@item('funda', rot=0, giro=0, inc=0)
def _():
    m = couro('#7a4522'); o = cp('M-.75,0 C-.6,.38 -.25,.46 0,.46 C.25,.46 .6,.38 .75,0 C.6,-.38 .25,-.46 0,-.46 C-.25,-.46 -.6,-.38 -.75,0Z', lambda d, x, z: .035, m, y=lambda x, z: .30 * (1 - (x / .75) ** 2) - .30 * (z / .46) ** 2 * 0 - .22 * (z / .5) ** 2); poe(o, (0, 0, -.8)); esfera((0, -.08, -.72), .34, pedra('#9a948c', brilho=.6), esc=(1.05, .95, .92)); deforma(bpy.context.scene.objects[-1], lambda v: v + .02 * np.sin(v * 9)[:, [1, 2, 0]])
    def trança(c, r):
        for f in (0, 2.09, 4.19): t = np.linspace(0, 1, len(c)); a = t * 2 * np.pi * 16 + f; tubo(c + np.stack([r * np.cos(a), r * np.sin(a), 0 * a], 1), r * .95, couro('#8a5a30'), 8)
    trança(curva([(-.72, 0, -.8), (-1.25, -.05, .1), (-.75, -.05, 1.15), (.15, -.02, 1.3), (.45, 0, .75), (.0, .05, .45)], 420), .038); trança(curva([(.72, 0, -.8), (1.3, .05, .05), (1.15, .05, 1.0), (.5, .1, 1.75), (-.2, .1, 1.95)], 420), .038); esfera((-.24, .1, 1.97), .1, couro('#5a3018')); a = np.linspace(0, 6.28, 30)[:-1]; tubo(np.stack([-.12 + .16 * np.cos(a), 0 * a + .05, .38 + .16 * np.sin(a)], 1), .035, couro('#5a3018'), 8, True)
    for x, z, r in ((.95, -1.15, .2), (1.2, -.85, .15)): esfera((x, .05, z), r, pedra('#8f8a84', brilho=.6), esc=(1.1, 1, .9))
@item('chicote', rot=0, giro=0, inc=0)
def _():
    t = np.linspace(0, 1, 700); a = 1.1 + t * 2 * np.pi * 2.85; R = .95 - .32 * t; c = np.stack([R * np.cos(a) * 1.1, -.28 * t + .05 * np.sin(a * 2.3) + .10, R * np.sin(a) * .92 + .1], 1); fim_ = c[-1]
    c = np.vstack([c, curva([fim_, fim_ + [.25, -.05, -.45], fim_ + [.05, -.05, -.95], fim_ + [.75, -.05, -1.25], fim_ + [1.15, -.05, -1.0]], 160)[1:]]); n = len(c); r = np.linspace(.082, .018, n); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(T, [0, 1, 0]); N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); w = np.linspace(0, 2 * np.pi * 60, n)
    n2 = n * 3; idx = np.linspace(0, n - 1, n2); it = lambda M: np.stack([np.interp(idx, range(n), M[:, i]) for i in range(3)], 1); c, N, B = it(c), it(N), it(B); r = np.linspace(.082, .020, n2); w = np.linspace(0, 2 * np.pi * 62, n2); tubo(c, r * .85, couro('#2a130a'), 10)
    for s, f in ((1, 0), (1, 2.09), (1, 4.19)): tubo(c + N * (r * np.cos(w + f))[:, None] + B * (r * np.sin(w + f))[:, None], r * .55, couro('#8a4a24', gasto=.8), 8)
    d = -T[0]; p = c[0]; e = p + d * 1.35 + np.array([0, -.08, 0]); H = curva([p + d * -.02, p + d * .7, e], 60); tubo(H, [.115 + .02 * math.sin(i / 59 * 3.1) for i in range(60)], couro('#3a1a10'), 20); [tubo(H[j:j + 4], .155, latao(), 20) for j in (0, 54)]; esfera(e, .17, latao())
    q = np.linspace(0, 59, 300); hh = np.stack([np.interp(q, range(60), H[:, i]) for i in range(3)], 1); nn = np.cross(d, [0, 1, 0]); nn /= np.linalg.norm(nn); bb = np.cross(d, nn); w = np.linspace(0, 2 * np.pi * 11, 300); [tubo(hh + .135 * (np.cos(s * w)[:, None] * nn + np.sin(s * w)[:, None] * bb), .022, couro('#7a3a1c'), 8) for s in (1, -1)]

def besta(k=1.0, comp=2.6, env=1.35, m=None, metal_=None, estribo=True, virote=True, guincho=False):
    m = m or MAD(); mt = metal_ or aco(); c = comp
    cp(f'M-.13,{c*.42} L.13,{c*.42} L.15,{c*.1} L.14,{-c*.12} L.17,{-c*.25} L.23,{-c*.5} C.20,{-c*.56} -.20,{-c*.56} -.23,{-c*.5} L-.17,{-c*.25} L-.14,{-c*.12} L-.15,{c*.1}Z', lambda d, x, z: .16 + min(d, .04) + (.05 if z < -c * .3 else 0), m, ang=30)
    y = -.19; cp(f'M-.05,{c*.42} L-.028,{c*.42} L-.028,{-c*.05} L-.05,{-c*.05}Z', lambda d, x, z: .03, latao(), y=y); cp(f'M.05,{c*.42} L.028,{c*.42} L.028,{-c*.05} L.05,{-c*.05}Z', lambda d, x, z: .03, latao(), y=y)
    zt = c * .40; P = curva([(-env, zt - .52 * k), (-env * .62, zt - .08), (0, zt + .10), (env * .62, zt - .08), (env, zt - .52 * k)], 90); t = np.abs(np.linspace(-1, 1, 90)); w = .13 * k * (1 - .55 * t ** 1.6); tubo(P + [0, -.10, 0], np.stack([w * .55, w], 1), mt, 18); [esfera(P[i] + [0, -.10, 0], .07 * k, mt, 20) for i in (0, 89)]
    zc = -c * .06; tubo(curva([P[1] + [0, -.12, 0], (0, -.23, zc)], 4), .022 * k ** .5, corda_m('#dccda8'), 8); tubo(curva([(0, -.23, zc), P[88] + [0, -.12, 0]], 4), .022 * k ** .5, corda_m('#dccda8'), 8); esfera((0, -.22, zc - .05), .085, mt, 24, (1, 1, .9)); [tubo(helice(-.12, .12, .19, 3, ach=1.25), .028, corda_m('#7a5a34'), 8) and poe(bpy.context.scene.objects[-1], (s * .13, -.05, zt + .06), (0, 90 * 0 + s * 35, 0)) for s in (-1, 1)]
    if estribo: tubo(curva([(-.12, -.05, c * .42), (-.24, -.05, c * .42 + .22), (-.13, -.05, c * .42 + .42), (.13, -.05, c * .42 + .42), (.24, -.05, c * .42 + .22), (.12, -.05, c * .42)], 50), .04, mt, 12)
    if virote: o0 = len(bpy.context.scene.objects); flecha(0, 1.55 * c / 2.6, .035, penas=('#8a1a1e', '#d8c8a4'), larg=.11); [poe(o, (0, -.25, zc + .03)) for o in list(bpy.context.scene.objects)[o0:]]
    [rebite((0, -.21, z), .045, latao()) for z in (-c * .22, -c * .46)]
    if guincho: torno([(.09, -.4), (.09, .4)], mt, 20); poe(bpy.context.scene.objects[-1], (0, -.08, -c * .36), (0, 90, 0)); [(tubo(curva([(s * .4, -.08, -c * .36), (s * .44, -.30, -c * .36 + .12), (s * .62, -.32, -c * .36 + .12)], 20), .035, mt, 10), esfera((s * .66, -.32, -c * .36 + .12), .075, MAD(), 20)) for s in (-1, 1)]; tiras(-.22, .22, .09, corda_m('#c8b488'), .03, voltas=6); poe(bpy.context.scene.objects[-1], (0, -.08, -c * .36), (0, 90, 0))
@item('besta-leve', rot=45, giro=16, inc=-26)
def _(): besta()
@item('besta-pesada', rot=45, giro=16, inc=-26)
def _(): besta(1.6, 3.1, 1.6, ESC(), negro(), guincho=True)
@item('besta-de-mao', rot=45, giro=20, inc=-26)
def _():
    besta(.95, 1.75, .92, madeira('#5a2a1c', '#1c0a06'), ouro(), estribo=False); tubo(curva([(0, -.02, -.72), (0, .22, -.95), (.0, .62, -1.08)], 30), np.linspace(.16, .13, 30), madeira('#5a2a1c', '#1c0a06'), 20); esfera((0, .66, -1.1), .17, ouro())

def escudo_redondo(r, bojo, aro, corpo, umbo=.3, tachas=16):
    torno([(0, bojo), (r * .5, bojo * .8), (r * .8, bojo * .42), (r, 0), (r, -.05), (r * .8, bojo * .42 - .06), (0, bojo - .06)], corpo, 72, suave=4); torno([(r * .95, .045), (r * .97, .085), (r * 1.02, .07), (r * 1.05, .0), (r * 1.02, -.06), (r * .97, -.05)], aro, 72, suave=2)
    if umbo: torno([(umbo * 1.35, bojo - .06), (umbo * 1.32, bojo + .03), (umbo * 1.05, bojo + .04), (umbo * .98, bojo + .10), (umbo * .7, bojo + .24), (umbo * .3, bojo + .31), (0, bojo + .33)], aro, 48, suave=3)
    for a in np.linspace(0, 2 * np.pi, tachas + 1)[:-1]: o = torno([(.055, 0), (.05, .03), (0, .055)], ouro(), 16); poe(o, (r * .9 * math.cos(a), r * .9 * math.sin(a), bojo * .24 + .02))
@item('broquel', rot=0, giro=0, inc=0)
def _(): escudo_redondo(1.0, .26, ferro(), aco(martelo=.7), .34, 14); [poe(o, rot=(90, 0, 0)) for o in bpy.context.scene.objects]; [cp('M-.03,.45 L.03,.45 L.03,.93 L-.03,.93Z', lambda d, x, z: .03, latao(), y=-.2) and poe(bpy.context.scene.objects[-1], rot=(0, a, 0)) for a in (45, 135, 225, 315)]; gira_tudo(0, 26, 10)
@item('escudo-medio', rot=0, giro=0, inc=0)
def _():
    F = 'M0,1.35 C.35,1.22 .75,1.18 1.02,1.25 C1.10,.55 .98,-.35 .0,-1.45 C-.98,-.35 -1.10,.55 -1.02,1.25 C-.75,1.18 -.35,1.22 0,1.35Z'; y = lambda x, z: .30 * x * x + .06 * z * z; pol = traco(F)[0]
    tinta = No('esc'); v = tinta.mapa(); g = tinta.ruido(3, 9, .6, v, .65); sx = tinta('SeparateXYZ', 0, Vector=tinta('TexCoord', 3)); q = tinta.rampa(tinta('NewGeometry', 7), (.51, 0.0), (.57, 1.0)); fx = tinta.conta('GREATER_THAN', sx, 0.0); fz = tinta.conta('GREATER_THAN', tinta.u.outputs[0] if False else tinta('SeparateXYZ', 2, Vector=tinta('TexCoord', 3)), .15); xo = tinta.conta('ABSOLUTE', tinta.conta('SUBTRACT', fx, fz)); c = tinta.mist(xo, srgb('#8f1220'), srgb('#e6d6b0')); c = tinta.mist(tinta.rampa(g, (.60, 0.0), (.66, 1.0)), c, srgb('#6a5040')); c = tinta.mist(tinta.conta('MULTIPLY', tinta.rampa(g, (.35, 1.0), (.6, 0.0)), .5), c, srgb('#1c0a08'))
    m = tinta.fim(tinta('BsdfPrincipled', Base_Color=c, Roughness=.45, Normal=tinta.relevo(g, .3, .03), Coat_Weight=.15)); chapa(pol, lambda d, x, z: .05, m, y=y)
    P = Polygon(pol); ext = np.array(P.exterior.coords); inn = np.array(P.buffer(-.12).exterior.coords); chapa(ext, lambda d, x, z: .085 + min(d, .03), aco(), furos=[inn], y=y, passo=.12); L = shapely.segmentize(P.buffer(-.06).exterior, .05); n = 26
    for i in range(n): p = L.interpolate(i / n, True); rebite((p.x, y(p.x, p.y) - .10, p.y), .042, ouro(), (.0, -1, 0))
    o = cp('M0,.62 C.14,.44 .24,.40 .46,.44 C.40,.24 .42,.12 .62,.0 C.42,-.06 .34,-.18 .34,-.40 C.20,-.30 .12,-.36 0,-.62 C-.12,-.36 -.20,-.30 -.34,-.40 C-.34,-.18 -.42,-.06 -.62,.0 C-.42,.12 -.40,.24 -.46,.44 C-.24,.40 -.14,.44 0,.62Z', lambda d, x, z: .02 + min(d * .7, .09), ouro(), y=lambda x, z: y(x, z + .15) - .06); poe(o, (0, 0, .15)); poe(esfera((0, -.10, .15), .15, gema('#1a50b0')), (0, 0, 0)); gira_tudo(0, 24, 4)
@item('escudo-de-corpo', rot=0, giro=0, inc=0)
def _():
    F = 'M-.82,1.6 C-.4,1.72 .4,1.72 .82,1.6 L.86,-1.35 C.5,-1.62 -.5,-1.62 -.86,-1.35Z'; y = lambda x, z: .45 * x * x; pol = traco(F)[0]; P = Polygon(pol)
    for i in range(6): x = -.86 + i * .29; q = P.intersection(shapely.geometry.box(x, -2, x + .28, 2)); chapa(np.array(q.exterior.coords), lambda d, a, z: .05 + min(d, .02), madeira('#7a4e2a', '#2a1609', .8), y=y)
    chapa(np.array(P.exterior.coords), lambda d, x, z: .09 + min(d, .03), ferro(), furos=[np.array(P.buffer(-.15).exterior.coords)], y=y, passo=.12)
    for z in (.85, -.75): q = P.intersection(shapely.geometry.box(-2, z - .10, 2, z + .10)); chapa(np.array(q.exterior.coords), lambda d, a, b: .085 + min(d, .02), ferro(), y=y); [rebite((x, y(x, 0) - .10, z), .05, latao()) for x in (-.55, -.28, 0, .28, .55)]
    q = Point(0, .05).buffer(.40); chapa(np.array(q.exterior.coords), lambda d, a, b: .10 + .24 * (1 - (1 - min(d / .4, 1)) ** 2), aco(martelo=.5), y=y); L = P.buffer(-.075).exterior
    for i in range(26): p = L.interpolate(i / 26, True); rebite((p.x, y(p.x, 0) - .115, p.y), .042, latao())
    gira_tudo(0, 26, 4)
