"""Equipamentos, poções e lugares de guardar."""
from pecas import *
from armas import I, item, traco
from vestes import Sup, cp_, pelo, corrente
cena = lambda: set(bpy.context.scene.objects)
def move(o0, *a, **k): [poe(o, *a, **k) for o in bpy.context.scene.objects if o not in o0]
FR = dict(rot=0, giro=0, inc=12)

# ---------------------------------------------------------------- frascos
def frasco(perf, nivel, liq, tampa='rolha', vid=None, lados=64, metal_=None, ang=35):
    """perf = [(raio, z)] de fora; nivel = altura do líquido."""
    p = np.array(perf, float); t = np.linspace(0, len(p) - 1, len(p) * 14); q = np.stack([PchipInterpolator(range(len(p)), p[:, i])(t) for i in (0, 1)], 1) if lados > 12 else p
    e = .045; de = np.stack([np.maximum(q[:, 0] - e, .001), q[:, 1]], 1); de[:, 1] = np.maximum(de[:, 1], q[0, 1] + e * 1.4); torno(np.vstack([q, de[::-1]]), vid or vidro(), lados, tampas=False, ang=ang)
    l = de[de[:, 1] <= nivel]; z0 = q[0, 1] + e * 1.4; r = np.interp(nivel, de[np.argsort(de[:, 1], kind='stable'), 1], de[np.argsort(de[:, 1], kind='stable'), 0]); torno(np.vstack([[0, z0], l * [.985, 1], [r * .985, nivel], [0, nivel - .015]]), liq, lados, tampas=False, ang=ang)
    zt, rt = q[-1, 1], q[-1, 0]
    if tampa == 'rolha': torno([(0, zt - .22), (rt * .72, zt - .20), (rt * .80, zt + .02), (rt * .96, zt + .22), (rt * .88, zt + .27), (0, zt + .27)], madeira('#b98a54', '#5a3414', 2.2, .7), 30)
    [poe(esfera((0, 0, 0), .02 + .02 * rng.random(), vidro('#ffffff'), 12), (.3 * r * math.cos(a), -.8 * r + 0 * a, nivel - .12 - .1 * a)) for a in rng.uniform(0, 3, 0)]; return zt, rt
@item('pocao', rot=8, giro=0, inc=12)
def _():
    frasco([(.0, -1.0), (.30, -.99), (.62, -.82), (.80, -.42), (.74, .02), (.46, .36), (.24, .52), (.21, .78), (.22, .98), (.31, 1.05), (.31, 1.12)], .06, liquido('#d80010', 1.1, '#ff3018')); torno([(.24, .60), (.30, .62), (.30, .70), (.24, .72)], ouro(), 40, suave=2); tubo(helice(.44, .60, .245, 3), .022, corda_m('#e0c890'), 8)
    o = cp_('M0,-.16 C-.30,.06 -.26,.30 -.12,.30 C-.04,.30 0,.24 0,.20 C0,.24 .04,.30 .12,.30 C.26,.30 .30,.06 0,-.16Z', .025, ouro(), (.12, -.44, .36)); tubo(curva([(.12, -.27, .62), (.13, -.42, .56), (.12, -.44, .5)], 10), .014, corda_m('#e0c890'), 6)
@item('pocao-mana', rot=8, giro=0, inc=12)
def _():
    frasco([(.0, -1.05), (.36, -1.04), (.40, -.96), (.62, -.40), (.52, .15), (.26, .52), (.20, .78), (.20, 1.02), (.30, 1.10), (.30, 1.17)], .12, liquido('#0a3cf0', .9, '#40b8ff'), None); torno([(.21, .70), (.27, .73), (.26, .80), (.21, .83)], prata(), 40); torno([(0, 1.05), (.20, 1.1), (.24, 1.24), (.10, 1.30), (.17, 1.42), (.20, 1.52), (.12, 1.66), (0, 1.78)], vidro('#a8d8ff'), 40, suave=4)
    for a in range(4): poe(tubo(curva([(.41, 0, -1.0), (.665, 0, -.42), (.56, 0, .16), (.27, 0, .60)], 40), .03, prata(), 10), rot=(0, 0, a * 90 + 28))
    torno([(.38, -1.12), (.48, -1.08), (.44, -.98), (.38, -.96)], prata(), 40); torno([(.62, -.46), (.665, -.40), (.62, -.34)], prata(), 48)
@item('pocao-fria', rot=8, giro=0, inc=12)
def _():
    frasco([(.0, -.95), (.70, -.94), (.80, -.84), (.72, -.60), (.28, .46), (.22, .62), (.21, .92), (.32, 1.0), (.32, 1.08)], -.10, liquido('#58c8e8', .55, '#e8ffff')); torno([(.23, .60), (.28, .63), (.28, .70), (.23, .73)], prata(), 40)
    g = No('gelo'); gl = g.fim(g('BsdfPrincipled', Base_Color=(.78, .93, 1, 1), Roughness=.18, Transmission_Weight=.5, IOR=1.3, Emission_Color=(.45, .75, 1, 1), Emission_Strength=.12))
    for i in range(26): a = rng.uniform(math.pi, 2 * math.pi) if i < 18 else rng.uniform(0, math.pi); h = rng.uniform(.16, .46); poe(torno([(0, -.05), (.07 * h * 3, 0), (.06 * h * 3, h * .5), (0.002, h)], gl, 6, ang=10), (.74 * math.cos(a), .74 * math.sin(a), -.92), (rng.uniform(-10, 25) * -math.sin(a) * 1.0, rng.uniform(10, 38) * math.cos(a), 0))
@item('frasco-veneno', rot=8, giro=0, inc=12)
def _():
    frasco([(.0, -.90), (.50, -.89), (.72, -.72), (.80, -.35), (.66, .05), (.34, .28), (.27, .42), (.26, .66), (.36, .74), (.36, .84)], -.02, liquido('#4aa808', .8, '#b8ff20'), vid=vidro('#cfe8c0'))
    def cran(X, Y, Z): d = une(elipse(X, Y, Z, (0, .05, .12), (.34, .30, .32)), elipse(X, Y, Z, (0, -.03, -.22), (.20, .18, .16)), .1); [d := tira(d, elipse(X, Y, Z, (s * .135, -.25, .06), (.105, .14, .11)), .02) for s in (-1, 1)]; d = tira(d, elipse(X, Y, Z, (0, -.24, -.10), (.04, .1, .07)), .02); [d := tira(d, elipse(X, Y, Z, (x, -.20, -.30), (.012, .08, .08)), .01) for x in (-.09, -.03, .03, .09)]; return d
    poe(macico(cran, ((-.5, .5), (-.5, .5), (-.5, .5)), .014, osso()), (0, -.72, -.36), (-4, 0, 0), .82); tubo(helice(.30, .42, .33, 3), .03, corda_m('#9a8a5a'), 8); o = torno([(.37, .70), (.40, .78), (.36, .92), (.20, 1.02)], liso('#1c3a14', .35), 40, suave=3); 
@item('frasco-oleo', rot=8, giro=0, inc=12)
def _():
    m = pedra('#b06a3a', '#3a1808', .7, .5); torno([(0, -1.05), (.30, -1.04), (.34, -.98), (.30, -.92), (.55, -.55), (.68, -.10), (.58, .28), (.30, .52), (.22, .62), (.21, .82), (.33, .92), (.33, .98), (.24, .98), (.18, .82)], m, 64, suave=4)
    for s in (-1, 1): tubo(curva([(s * .24, .80), (s * .52, .84), (s * .66, .56), (s * .56, .28)], 40), .055, m, 14)
    [torno([(r, z - .03), (r + .02, z), (r, z + .03)], liso('#2a1208', .5), 64) for z, r in ((.10, .655), (-.30, .645))]; t = np.linspace(0, 2 * np.pi, 400); r = .672; tubo(np.stack([r * np.cos(t), r * np.sin(t), -.10 + .10 * np.abs(((t * 14 / (2 * np.pi)) % 1) * 2 - 1) - .05], 1), .022, liso('#2a1208', .5), 6, True); l = liquido('#e0a010', .5, '#ffe070'); torno([(0, .955), (.26, .95), (.27, .97), (0, .975)], l, 40)
    g = lambda q, r, z: (r * math.cos(q), r * math.sin(q), z); q0 = math.radians(-122); tubo(curva([g(q0, .24, .985), g(q0, .36, .97), g(q0, .33, .86), g(q0, .25, .68), g(q0, .33, .50), g(q0, .60, .27), g(q0, .685, .02)], 60), np.linspace(.05, .075, 60), l, 14); esfera(g(q0, .69, -.02), .095, l, 24, (1, 1, 1.25))
@item('frasco-elixir', rot=8, giro=0, inc=12)
def _():
    frasco([(.0, -1.0), (.42, -.98), (.66, -.55), (.66, -.25), (.40, .20), (.22, .42), (.20, .66), (.30, .74), (.30, .82)], .02, liquido('#7a08d8', 1.1, '#f050ff'), None, lados=8, ang=10); torno([(.44, -1.08), (.56, -1.04), (.50, -.92), (.42, -.9)], ouro(), 8, ang=20); torno([(.22, .44), (.29, .48), (.27, .56), (.22, .6)], ouro(), 8, ang=20); torno([(0, .70), (.24, .78), (.32, .90), (.18, 1.0), (.10, 1.06)], ouro(), 40, suave=3); esfera((0, 0, 1.18), .16, gema('#e040c0', .4), 8)
    for i in range(8): a = i * 45 + 22.5; poe(tubo(np.array([(.47, 0, -.96), (.69, 0, -.55), (.69, 0, -.25), (.43, 0, .20)]), .022, ouro(), 8), rot=(0, 0, a * 0 + i * 45))

# ---------------------------------------------------------------- luz e fogo
def chama(p, h=1.0, l=.35, cor=('#ff3a08', '#ff9a18', '#fff2b0')):
    o0 = cena()
    for k, (c, e, f) in enumerate(((cor[0], 1.0, 2.4), (cor[1], .74, 4.5), (cor[2], .46, 9.0))):
        n = No('chama'); fr = n('LayerWeight', 1, Blend=.30 + .1 * k); em = n('Emission', Color=(*srgb(c), 1), Strength=f); tr = n('BsdfTransparent'); mx = n('MixShader', Fac=n.rampa(fr, (.15 if k == 0 else .3, 0.0), (.85, 1.0))); n.t.links.new(em, n.u.inputs[1]); n.t.links.new(tr, n.u.inputs[2]); m = n.fim(mx)
        for (dx, dz, s, g) in (((0, 0, 1, 0), (.42, .02, .62, 14), (-.40, .0, .70, -12), (.12, .0, .8, 4)) if k < 2 else ((0, 0, 1, 0),)):
            q = torno([(0, -.10), (.55, .0), (.98, .22), (.92, .42), (.55, .68), (.22, .88), (.0, 1.05)], m, 40, suave=6); poe(q, (dx * l, (.02 - .34 * l * k), .02 * k + dz), (0, g, 0), (l * e * s, l * e * s * .8, h * e * s)); deforma(q, lambda v, a=dx * 9 + k: v + np.stack([.12 * l * 2 * np.sin(v[:, 2] / h * 5.5 + a) * np.clip(v[:, 2] / h, 0, 1), 0 * v[:, 0], 0 * v[:, 0]], 1))
    move(o0, p)
@item('tocha', rot=24, giro=0, inc=6)
def _():
    haste(-2.4, .15, .10, MAD(), .155, .02); tiras(-2.1, -1.3, .11, couro('#4a2414'), .08); p = pano('#4a3420', '#140a04', .9, veludo=0); [tubo(helice(.0, .62, lambda t: .22 + .05 * math.sin(t * 3.1), 4.5, fase=f), [(.07, .035)] * 119, p, 10) for f in (0, 3.1)]; [anel(z, .19, .06, ferro()) for z in (.02,)]; [poe(tubo(curva([(.20, 0, .0), (.33, 0, .22), (.30, 0, .55)], 12), .028, ferro(), 8), rot=(0, 0, a)) for a in (20, 110, 200, 290)]; chama((0, 0, .52), 1.45, .46)
MAD = lambda: madeira('#7d4c27', '#2a1507'); ESC = lambda: madeira('#4d2c18', '#160a05')
@item('lanterna', rot=0, giro=24, inc=10)
def _():
    m = latao(); torno([(0, -1.0), (.62, -1.0), (.66, -.92), (.60, -.82), (.48, -.76), (.46, -.70), (0, -.70)], m, 6, ang=20); torno([(.50, .42), (.60, .44), (.62, .52), (.40, .72), (.20, .82), (.18, .92), (.24, .96), (.10, 1.06), (0, 1.08)], m, 6, ang=20); [poe(tubo(np.array([(.50, 0, -.76), (.54, 0, .46)]), .042, m, 8), rot=(0, 0, a * 60)) for a in range(6)]
    torno([(.42, -.70), (.46, .42), (.43, .42), (.39, -.70)], vidro('#fff0d0'), 6, tampas=False, ang=20); torno([(0, -.70), (.17, -.70), (.16, -.42), (.14, -.38), (0, -.38)], liso('#f2dca8', .5, emite=.35), 24); chama((0, 0, -.34), .62, .15); tubo(curva([(-.52, .50), (-.62, .95), (0, 1.55), (.62, .95), (.52, .50)], 60), .035, m, 10); l = bpy.data.lights.new('v', 'POINT'); l.energy = 5; l.color = (1, .6, .25); o = bpy.data.objects.new('v', l); o.location = (0, 0, 0); bpy.context.collection.objects.link(o)
@item('castical', rot=0, giro=0, inc=8)
def _():
    m = prata(); torno([(0, -1.35), (.62, -1.34), (.66, -1.26), (.50, -1.16), (.26, -1.08), (.12, -.95), (.10, -.80), (.18, -.70), (.12, -.58), (.09, -.30), (.17, -.14), (.10, 0), (.10, .12)], m, 56, suave=4)
    cera = lambda x, z, h: (torno([(0, z), (.14, z), (.13, z + h - .04), (.11, z + h), (.05, z + h - .03), (0, z + h - .03)], osso('#f4e8c8', '#b08850', .3), 28), torno([(.02, 0), (.02, .12)], liso('#1a1008'), 8) and poe(bpy.context.scene.objects[-1], (x * 0, 0, z + h - .04)))
    for x, z, h in ((0, .28, .85), (-.72, .05, .62), (.72, .05, .70)):
        if x: tubo(curva([(0, -.22), (x * .45, -.42), (x * .95, -.30), (x, -.05)], 40), .055, m, 12)
        else: torno([(.09, .1), (.09, .2)], m)
        o0 = cena(); torno([(.05, z - .10), (.10, z - .06), (.24, z), (.25, z + .04), (.16, z + .04), (.17, z + .12), (.14, z + .12)], m, 36, suave=2); cera(x, z + .03, h); tubo(curva([(.13, -.05, z + h), (.15, -.06, z + h - .15), (.145, -.05, z + h - .32)], 10), .03, osso('#f4e8c8', '#b08850', .3), 8); chama((0, 0, z + h + .06), .48, .10); move(o0, (x, 0, 0))
@item('caixa-de-fogo', rot=0, giro=0, inc=0)
def _():
    m = latao(); caixa((0, 0, -.3), (1.7, 1.15, .55), m, .06); caixa((0, 0, -.02), (1.56, 1.0, .06), liso('#120a06', .9), .01); o = caixa((0, 0, 0), (1.72, .10, 1.12), m, .05); poe(o, (0, .70, .50), (-14, 0, 0)); [torno([(.045, -.25), (.045, .25)], ferro(), 16) and poe(bpy.context.scene.objects[-1], (s * .5, .60, -.02), (0, 90, 0)) for s in (-1, 1)]; caixa((0, -.60, -.12), (.24, .06, .20), ferro(), .02)
    q = chapa(traco('M-.42,-.2 L-.30,.22 L.05,.34 L.40,.16 L.44,-.12 L.12,-.30Z')[0], lambda d, x, z: .02 + min(d * .6, .13), pedra('#5a5f68', '#15171a', 1.4, .35), ang=12, passo=.16); poe(q, (.42, -.05, .22), (-60, 20, 25), .95)
    e = tubo(curva([(-.40, .28), (-.52, .05), (-.40, -.16), (0, -.18), (.40, -.16), (.52, .05), (.40, .28)], 60), [(.10, .05)] * 60, aco(), 10); poe(e, (-.38, -.12, .20), (-58, -10, -15)); p = pano('#c8b48a', veludo=0); [tubo(curva([(rng.uniform(-.7, .7), rng.uniform(-.4, .4), .03), (rng.uniform(-.7, .7), rng.uniform(-.4, .4), .10 + .1 * rng.random()), (rng.uniform(-.7, .7), rng.uniform(-.4, .4), .04)], 14), .014, p, 6) for _ in range(60)]
    for i in range(16): a = rng.uniform(.2, 2.9); r = rng.uniform(.25, .75); esfera((.05 + r * math.cos(a), -.2, .45 + r * math.sin(a)), rng.uniform(.010, .024), brasa('#ff7a10', 2.2, '#ffc860'), 10)
    chama((.02, -.12, .22), .62, .16); gira_tudo(0, 26, 26)

# ---------------------------------------------------------------- papel e livros
def rolo(c, larg, r, mat, giros=2.2, eixo='x'):
    a = np.linspace(0, giros * 2 * np.pi, 120); q = r * (1 - .10 * a / 2 / np.pi); P = np.stack([0 * a, q * np.cos(a), q * np.sin(a)], 1); o = loft(np.stack([P + [-larg / 2, 0, 0], P + [larg / 2, 0, 0]], 1), mat, fecha=False, tampas=False, ang=60); return poe(o, c)
def escrita(linhas, y, larg, x0=-1, seed=3):
    r = np.random.default_rng(seed); m = liso('#2a1408', .8)
    for z in linhas:
        x = x0 * larg
        while x < larg - .1: w = r.uniform(.08, .24); n = int(w / .02) + 3; t = np.linspace(0, 1, n); tubo(np.stack([x + w * t, y(x + w * t, z) + 0 * t, z + .022 * np.sin(t * w * 90 + r.uniform(0, 6)) * r.uniform(.5, 1.3, n)], 1), .0085, m, 5); x += w + .05
@item('pergaminho', rot=0, giro=0, inc=0)
def _():
    m = papel(); H = .92; f = lambda z: -.10 * np.cos(z / H * 1.5) + .05
    z = np.linspace(-H, H, 50); x = np.linspace(-.80, .80, 40); A = np.array([[(a * (1 + .012 * math.sin(b * 11 + a * 2)), f(b) + .02 * math.sin(a * 6 + b * 3), b) for a in x] for b in z]); o = loft(A, m, fecha=False, tampas=False, ang=80); loft(A + [0, .025, 0], m, fecha=False, tampas=False, ang=80)
    for s in (1, -1):
        rolo((0, .0, s * (H + .06)), 1.64, .17, m); rolo((0, .0, s * (H + .06)), 1.60, .11, m); b = torno([(0, -1.06), (.05, -1.05), (.09, -.99), (.05, -.93), (.075, -.90), (.075, .90), (.05, .93), (.09, .99), (.05, 1.05), (0, 1.06)], ESC(), 24, suave=2); poe(b, (0, 0, s * (H + .06)), (0, 90, 0)); [poe(torno([(.09, -.03), (.10, 0), (.09, .03)], ouro(), 24), (t * .90, 0, s * (H + .06)), (0, 90, 0)) for t in (-1, 1)]
    escrita(np.arange(.50, -.52, -.135), lambda x, z: f(z) - .022 + .02 * np.sin(x * 6 + z * 3), .60); c = cp_('M-.09,-.10 L-.09,.10 L-.02,.02 L.03,.10 L.09,-.10 L.04,-.02 L0,-.08Z', .008, liso('#8a1018', .6), (-.52, f(.62) - .04, .66)); s_ = torno([(0, 0), (.17, 0), (.18, .03), (.13, .05), (.12, .035), (0, .04)], liso('#a80e18', .25, coat=.6), 40); deforma(s_, lambda v: v * (1 + .06 * np.sin(np.arctan2(v[:, 1], v[:, 0]) * 7))[:, None]); poe(s_, (.42, f(-.70) - .02, -.68), (90, 0, 0)); [cp_(f'M{.36+k*.08},-.70 L{.44+k*.08},-.70 L{.46+k*.10},-1.06 L{.41+k*.10},-1.0 L{.36+k*.10},-1.06Z', .006, pano('#8a1018'), (0, -.14, 0)) for k in (0, 1)]; gira_tudo(-9, 14, 10)
def livro(capa, met, gem=None, simb=None, k=1.0):
    e = .30; L, H = .82, 1.12; pg = papel('#e8d8ae', '#a88850', 2)
    for s in (-1, 1): caixa((.03, s * e, 0), (2 * L + .06, .09, 2 * H), capa, .035)
    caixa((.0, 0, 0), (2 * L - .06, 2 * e - .05, 2 * H - .12), pg, .02); [caixa((.02, y, 0), (2 * L - .02 , .010, 2 * H - .10), pg, .002) for y in np.linspace(-e + .07, e - .07, 13)]
    a = np.linspace(np.pi / 2, 3 * np.pi / 2, 24); lb = np.stack([-L + .02 + .16 * np.cos(a), (e + .045) * np.sin(a)], 1); de = np.stack([-L + .04 + .10 * np.cos(a), (e - .04) * np.sin(a)], 1)[::-1]; C = np.vstack([lb, de]); loft(np.stack([np.stack([C[:, 0], C[:, 1], 0 * C[:, 0] + z], 1) for z in (-H, -H + .03, H - .03, H)]), capa, ang=40)
    for z in (-.78, -.30, .30, .78): b = np.stack([-L + .02 + .175 * np.cos(a), (e + .062) * np.sin(a), 0 * a + z], 1); tubo(b, .035, capa, 10)
    y = -e - .055
    for sx, sz in ((-1, -1), (-1, 1), (1, -1), (1, 1)): o = cp_('M0,0 L-.36,0 C-.30,-.10 -.24,-.06 -.20,-.14 C-.12,-.16 -.14,-.24 -.06,-.28 C-.10,-.34 -.02,-.36 0,-.40Z', .02, met); poe(o, (sx * (L + .055) if sx > 0 else -L + .03, y + .0, sz * (H + .01)), esc=(sx, 1, sz)); rebite(((sx * (L - .06)) + (.08 if sx < 0 else 0), y - .02, sz * (H - .10)), .035, met)
    F = [(-L + .16, -H + .16), (L - .10, -H + .16), (L - .10, H - .16), (-L + .16, H - .16)]; tubo(np.array([(x, y + .012, z) for p, q in zip(F, F[1:] + F[:1]) for x, z in np.linspace(p, q, 14)[:-1]]), .014, met, 8, True)
    for z in (-.45, .45): cp_('M-.02,-.10 L-.40,-.07 C-.48,0 -.48,0 -.40,.07 L-.02,.10Z', .025, met, (L + .08, y, z)); caixa((L + .075, 0, z), (.045, 2 * e + .14, .15), met, .015); rebite((L - .28, y - .03, z), .03, met)
    if gem: torno([(0, 0), (.27, 0), (.25, .05), (.18, .06), (.17, .03), (0, .03)], met, 48); poe(bpy.context.scene.objects[-1], (.04, y + .02, 0), (90, 0, 0)); esfera((.04, y - .02, 0), .165, gema(gem, .35), 32, (1, .5, 1)); [poe(cp_('M0,.30 L.05,.44 L0,.62 L-.05,.44Z', .018, met), (.04, y, 0), (0, a, 0)) for a in range(0, 360, 45)]
    if simb: poe(cp_(simb, .02, met), (.04, y, 0))
@item('livro', rot=-8, giro=0, inc=0)
def _(): livro(couro('#7a1c1c'), ouro(), '#1a60d0'); gira_tudo(0, 32, 12)
@item('estojo-de-mapa', rot=42, giro=16, inc=-6)
def _():
    m = couro('#6b3a1e'); e = couro('#3a1c10'); torno([(0, -1.6), (.33, -1.6), (.35, -1.55), (.35, 1.15), (.31, 1.2)], m, 48); [torno([(.35, z - .07), (.385, z - .06), (.385, z + .06), (.35, z + .07)], e, 48) for z in (-1.48, -.55, .45, 1.08)]; [torno([(.38, z - .02), (.40, z), (.38, z + .02)], latao(), 48) for z in (-1.42, 1.02)]
    p = papel(); [rolo((0, 0, 0), 1.7, r, p, 1.8) and poe(bpy.context.scene.objects[-1], (0, 0, 1.0 + .06 * i), (0, 90, 40 * i)) for i, r in enumerate((.27, .20))]; tubo(curva([(-.36, 0, 1.05), (-.85, -.10, .60), (-.95, -.12, -.40), (-.36, 0, -1.40)], 70), [(.075, .028)] * 70, e, 10, cima=(1, 0, 0))
    o0 = cena(); torno([(0, .12), (.30, .10), (.385, .02), (.395, -.30), (.35, -.32)], m, 48, suave=2); torno([(.385, -.33), (.42, -.31), (.42, -.25), (.385, -.23)], latao(), 48); move(o0, (.80, -.12, 1.35), (0, 28, 0)); tubo(curva([(.38, -.12, 1.08), (.52, -.22, .92), (.66, -.2, 1.05)], 20), .03, e, 8)
    fivela((0, -.40, -.05), .10, .11, latao(), .022); caixa((0, -.37, -.05), (.12, .03, 1.1), e, .01)

# ---------------------------------------------------------------- bolsas
def flap(pol, esp, mat, y, pos=(0, 0, 0)): return poe(chapa(traco(pol)[0], lambda d, x, z: esp + min(d, .03) * .4, mat, y=y, passo=.07), pos)
def almofada(X, Y, Z, c, r, e=.18):
    q = np.stack([abs(X - c[0]) - r[0] + e, abs(Y - c[1]) - r[1] + e, abs(Z - c[2]) - r[2] + e]); return np.sqrt((np.maximum(q, 0) ** 2).sum(0)) + np.minimum(q.max(0), 0) - e
rugas = lambda X, Y, Z, k=.02: k * np.sin(X * 7 + 2 * np.sin(Z * 5)) + k * .8 * np.sin(Z * 9 + X * 4) + k * .5 * np.sin(Y * 11 + Z * 13)
@item('mochila', rot=0, giro=0, inc=0)
def _():
    m = couro('#7a4a26'); e = couro('#3c2012'); macico(lambda X, Y, Z: almofada(X, Y, Z, (0, 0, 0), (.80 - .06 * Z, .46, .95), .24) + rugas(X, Y, Z), ((-1.1, 1.1), (-.8, .8), (-1.2, 1.2)), .03, m)
    flap('M-.80,.98 L.80,.98 C.86,.60 .84,.30 .74,.02 C.40,-.14 -.40,-.14 -.74,.02 C-.84,.30 -.86,.60 -.80,.98Z', .035, m, lambda x, z: -.52 + .42 * max(0, (z - .62) / .36) ** 2.2 - .02 * math.cos(x * 3)); [macico(lambda X, Y, Z: almofada(X, Y, Z, (s * .48, -.50, -.48), (.27, .17, .33), .11) + rugas(X, Y, Z, .012), ((s * .48 - .4, s * .48 + .4), (-.8, -.2), (-.95, 0)), .025, m) for s in (-1, 1)]
    for s in (-1, 1): caixa((s * .48, -.70, -.36), (.13, .04, .56), e, .015); fivela((s * .48, -.74, -.36), .10, .09, latao(), .02); caixa((s * .48, -.60, .26), (.13, .04, .62), e, .015); fivela((s * .48, -.64, .10), .10, .09, latao(), .02)
    p = pano('#3a5a48', veludo=.3); [torno([(0, -1.02), (.24, -1.02), (.27, -.96), (.27, .96), (.24, 1.02), (0, 1.02)], p, 40, suave=2) and poe(bpy.context.scene.objects[-1], (0, .02, 1.22), (0, 90, 0))]; [rolo((s * 1.03, .02, 1.22), .02, .25, pano('#8aa890'), 3) for s in (-1, 1)]; [poe(tubo(np.stack([.295 * np.cos(np.linspace(0, 6.28, 40)[:-1]), .295 * np.sin(np.linspace(0, 6.28, 40)[:-1]), 0 * np.linspace(0, 1, 39)], 1), [(.03, .07)] * 39, e, 10, True), (s * .48, .02, 1.22), (0, 90, 0)) for s in (-1, 1)]
    [tubo(curva([(s * .55, .45, .85), (s * .95, .70, .30), (s * .92, .65, -.55), (s * .6, .42, -.85)], 40), [(.09, .035)] * 40, e, 10, cima=(1, 0, 0)) for s in (-1, 1)]; gira_tudo(0, 26, 12)
def bolsa_solta(m, e, c=(0, 0, 0), k=1.0, forma=(.72, .60, .62)):
    """Bolsinha de couro franzida com cordão."""
    o0 = cena(); a = np.linspace(0, 2 * np.pi, 160, endpoint=False); P = []
    for z, r, f in ((-.78, .02, 0), (-.76, .35, 0), (-.62, .62, .01), (-.25, .78, .015), (.12, .66, .03), (.40, .36, .05), (.52, .25, .055), (.62, .29, .07), (.80, .44, .09), (.92, .52, .11), (.90, .47, .11), (.72, .30, .07)): P.append((z, r, f))
    P = np.array(P); t = np.linspace(0, len(P) - 1, 90); z, r, f = (PchipInterpolator(range(len(P)), P[:, i])(t) for i in range(3)); w = np.sin(a * 13 + .6 * np.sin(a * 3)); S_ = Sup(np.stack([np.stack([(r[i] + f[i] * w) * np.cos(a), (r[i] + f[i] * w) * np.sin(a) * .86, 0 * a + z[i]], 1) for i in range(90)][::-1])); S_.malha(m, lambda l, v, Q: .012 * np.sin(Q[..., 0] * 9 + Q[..., 2] * 7), ang=80)
    [tubo(np.stack([.30 * np.cos(np.linspace(0, 6.28, 50)[:-1]), .26 * np.sin(np.linspace(0, 6.28, 50)[:-1]), .50 + dz + .02 * np.sin(np.linspace(0, 12, 49))], 1), .034, e, 10, True) for dz in (0, .07)]; [tubo(curva([(.02 * s, -.27, .52), (s * .16, -.42, .42), (s * .20, -.55, .12), (s * .30, -.68, -.12)], 30), .03, e, 8) for s in (-1, 1)]; [esfera((s * .30, -.68, -.15), .06, ouro(), 18) for s in (-1, 1)]; move(o0, c, esc=k)
@item('saco', rot=0, giro=10, inc=16)
def _():
    m = pano('#b89a66', '#3a2410', .9, veludo=0); o0 = cena(); bolsa_solta(m, corda_m('#7a5a30')); [bpy.data.objects.remove(o) for o in list(bpy.context.scene.objects)[-2:]]; 
    for (x, y, g) in ((.62, -.62, 20), (.82, -.35, -15), (.45, -.80, 60)): moeda((x, y, -.74), (rng.uniform(-8, 8), rng.uniform(-8, 8), g), .17)
    q = flap('M-.24,-.24 L.24,-.24 L.22,.24 L-.26,.22Z', .012, pano('#8a6a3c', veludo=0), lambda x, z: -.70 + .35 * x * x + .25 * z * z, (-.05, 0, -.22)); [tubo(np.array([(-.05 + a - .03, -.735, -.22 + b), (-.05 + a + .03, -.735, -.22 + b)]), .012, corda_m('#e8d8a8'), 6) for a, b in ((-.2, .21), (0, .22), (.18, .22), (-.2, -.22), (0, -.23), (.2, -.22), (-.24, 0), (.23, 0))]
def moeda(p, rot, r=.26, mat=None):
    m = mat or ouro(); o0 = cena(); torno([(0, -.028), (r * .95, -.028), (r, -.018), (r, .018), (r * .95, .028), (r * .84, .028), (r * .80, .016), (0, .016)], m, 40, ang=30); poe(cp_(f'M0,{r*.55} L{r*.16},{r*.18} L{r*.5},{r*.16} L{r*.22},{-r*.08} L{r*.32},{-r*.48} L0,{-r*.24} L{-r*.32},{-r*.48} L{-r*.22},{-r*.08} L{-r*.5},{r*.16} L{-r*.16},{r*.18}Z', .010, m), (0, 0, .020), (-90, 0, 0)); move(o0, p, rot)
@item('moeda', rot=0, giro=0, inc=0)
def _():
    h = .058
    for x, y, n in ((-.42, .15, 9), (.22, .32, 13), (.55, -.18, 6)): [moeda((x + rng.normal(0, .015), y + rng.normal(0, .015), i * h), (rng.normal(0, 1.5), rng.normal(0, 1.5), rng.uniform(0, 360)), mat=prata() if x > .5 else None) for i in range(n)]
    for x, y, g, t in ((-.75, -.42, 20, 4), (-.18, -.52, 70, -5), (.25, -.68, 10, 6), (.92, .30, 40, 3), (-.95, .10, 0, -4)): moeda((x, y, .0), (t, t, g))
    moeda((-.08, -.32, .24), (62, 0, 12), .28); moeda((.98, -.45, .20), (68, 0, -30), .26, cobre()); gira_tudo(0, 18, 30)
@item('lugar-bolsa', rot=0, giro=0, inc=0)
def _():
    m = couro('#8a5228'); e = couro('#3c2012'); macico(lambda X, Y, Z: almofada(X, Y, Z, (0, 0, -.15), (.98 + .05 * np.cos(Z * 2), .34, .70), .2) + rugas(X, Y, Z, .014), ((-1.3, 1.3), (-.7, .7), (-1.1, .8)), .03, m); flap('M-.99,.56 L.99,.56 C1.04,.20 1.0,-.10 .86,-.34 C.5,-.52 -.5,-.52 -.86,-.34 C-1.0,-.10 -1.04,.20 -.99,.56Z', .035, m, lambda x, z: -.40 + .38 * max(0, (z - .30) / .26) ** 2.4)
    [tubo(curva([(s * .90, 0, .40), (s * .95, .06, .95), (s * .45, .10, 1.55), (0, .10, 1.68)], 50), [(.085, .03)] * 50, e, 10, cima=(1, 0, 0)) for s in (-1, 1)]; [(caixa((s * .48, -.47, -.28), (.15, .04, .60), e, .015), fivela((s * .48, -.52, -.32), .115, .10, latao(), .024)) for s in (-1, 1)]; [fivela((s * .93, -.02, .48), .09, .11, latao(), .022, (0, 0, s * 80)) for s in (-1, 1)]
    F = 'M-.93,.02 C-.92,-.10 -.88,-.20 -.80,-.29 C-.45,-.45 .45,-.45 .80,-.29 C.88,-.20 .92,-.10 .93,.02'; c = traco(F, 40)[0]; [tubo(np.array([(x0, -.455, z0), ((x0 * .4 + x1 * .6), -.455, (z0 * .4 + z1 * .6))]), .010, corda_m('#e0c088'), 6) for (x0, z0), (x1, z1) in zip(c[::2], c[2::2])]; gira_tudo(0, 24, 14)
@item('bolsa-de-componentes', rot=0, giro=8, inc=14)
def _():
    bolsa_solta(couro('#5a2f5a', '#160a1a'), pano('#d0a040')); f = pano('#3f8a3a', veludo=.2)
    for i in range(7): a = -.9 + i * .3; o0 = cena(); tubo(curva([(0, 0, .6), (.06 * math.sin(i), -.02, 1.0), (.14 * math.sin(i * 2), 0, 1.35)], 20), .018, f, 6); [poe(chapa(traco('M0,0 C.10,.08 .10,.20 0,.32 C-.10,.20 -.10,.08 0,0Z')[0], lambda d, x, z: .008, f), (0, 0, .85 + .12 * k), (20, 60 * s, 0), .9) for k in range(4) for s in (-1, 1)]; move(o0, (a * .22, .02 * (i % 3), -.05 * abs(a)), (0, a * 38, 0))
    o0 = cena(); frasco([(0, -.3), (.15, -.3), (.17, -.25), (.17, .12), (.08, .22), (.08, .34)], .05, liquido('#d01060', .5)); move(o0, (.80, -.35, -.45), (0, 18, 0)); [poe(torno([(0, -.1), (.10, 0), (.085, .18), (0, .42)], gema(c, .4), 6, ang=10), p, (0, g, 0)) for c, p, g in (('#30b0d0', (-.72, -.45, -.62), 62), ('#9a40e0', (-.52, -.70, -.68), -70))]
def coracao(k, e, m): return cp_(f'M0,{-.62*k} C{-.75*k},{-.10*k} {-.70*k},{.52*k} {-.32*k},{.52*k} C{-.12*k},{.52*k} 0,{.38*k} 0,{.26*k} C0,{.38*k} {.12*k},{.52*k} {.32*k},{.52*k} C{.70*k},{.52*k} {.75*k},{-.10*k} 0,{-.62*k}Z', e, m)
@item('kit-de-cura', rot=0, giro=0, inc=0)
def _():
    m = couro('#a88a5c', '#3a2410'); e = couro('#5a3018'); macico(lambda X, Y, Z: almofada(X, Y, Z, (0, 0, -.25), (.95, .42, .58), .16) + rugas(X, Y, Z, .012), ((-1.2, 1.2), (-.7, .7), (-1.0, .5)), .028, m); flap('M-.95,.32 L.95,.32 C.99,.10 .97,-.12 .90,-.34 C.5,-.44 -.5,-.44 -.90,-.34 C-.97,-.12 -.99,.10 -.95,.32Z', .03, m, lambda x, z: -.47 + .40 * max(0, (z - .10) / .22) ** 2.4)
    poe(coracao(.42, .035, pano('#b01020', veludo=.3)), (0, -.53, -.12)); p = pano('#efe6d2', '#8a7450', 1.6, veludo=0)
    for x, z, r in ((-.52, .52, .24), (.02, .56, .27)): [poe(rolo((0, 0, 0), .34, r * q, p, 1.2), (x, .05, z), (0, 0, 88)) for q in (1, .82, .64, .46, .28)]; poe(torno([(0, -.16), (r * .96, -.16), (r * .96, .16), (0, .16)], p, 40), (x, .05, z), (90, 0, 0))
    o0 = cena(); frasco([(0, -.45), (.19, -.45), (.22, -.38), (.22, .10), (.10, .24), (.10, .38), (.14, .42)], .05, liquido('#d01020', .5)); move(o0, (.58, .02, .58), (0, 10, 0)); [(caixa((s * .68, -.52, -.24), (.12, .04, .46), e, .012), fivela((s * .68, -.56, -.28), .09, .085, latao(), .02)) for s in (-1, 1)]; gira_tudo(0, 20, 18)
@item('lugar-cinto', rot=0, giro=0, inc=0)
def _():
    m = couro('#6b3a1e'); e = couro('#3c2012'); a = np.linspace(0, 2 * np.pi, 160, endpoint=False); S_ = Sup(np.stack([np.stack([1.25 * np.cos(a), .82 * np.sin(a), 0 * a + z], 1) for z in np.linspace(.17, -.17, 12)])); S_.malha(m); S2 = Sup(S_.P * [.965, .95, 1]); S2.malha(couro('#2a140a')); [borda_(S_, l, .016, e) for l in (.01, .33)]
    fivela((0, -.90, 0), .28, .27, ouro(), .05); cp_('M.10,.14 L.85,.14 L1.0,0 L.85,-.14 L.10,-.14Z', .02, m, y=lambda x, z: -.88 + .34 * x * x); [rebite((x, -.905 + .34 * x * x, 0), .028, ouro()) for x in (.42, .56, .70)]
    o0 = cena(); macico(lambda X, Y, Z: almofada(X, Y, Z, (0, 0, 0), (.27, .17, .32), .1) + rugas(X, Y, Z, .008), ((-.4, .4), (-.3, .3), (-.45, .45)), .02, couro('#7a4a26')); flap('M-.27,.30 L.27,.30 C.30,.10 .24,-.06 0,-.10 C-.24,-.06 -.30,.10 -.27,.30Z', .022, couro('#7a4a26'), lambda x, z: -.19 + .18 * max(0, (z - .16) / .14) ** 2.2); rebite((0, -.225, -.02), .045, ouro()); move(o0, (-.82, -.72, -.22), (0, 0, -38))
    o0 = cena(); lamina([(0, -.09, .09, 1), (.75, -.004, .004, .2)], couro('#3c2012'), .05); poe(bpy.context.scene.objects[-1], rot=(180, 0, 0)); torno([(.09, -.05), (.12, 0), (.09, .06)], ouro(), 24, achata=.6); cp_('M-.20,.05 L.20,.05 L.20,.11 L-.20,.11Z', .04, ouro()); torno([(.05, .1), (.065, .28), (.05, .45), (.075, .50), (.05, .56), (0, .57)], couro('#2a140a'), 24, suave=3); move(o0, (.98, -.60, .02), (0, 8, 42)); gira_tudo(0, 6, 26)
def borda_(S, l, r, mat): v = np.linspace(0, 1, 120, endpoint=False); P, N = S.em(np.full(120, l), v); return tubo(P + N * r * .3, r, mat, 10, True)
@item('aljava', rot=30, giro=18, inc=-8)
def _():
    m = couro('#6b3a1e'); e = couro('#3a1c10'); torno([(0, -1.35), (.22, -1.34), (.27, -1.25), (.36, .55), (.37, .62), (.31, .62), (.30, .3)], m, 48, achata=.82, tampas=False); [torno([(r, z - .08), (r + .04, z - .06), (r + .04, z + .06), (r, z + .08)], e, 48, achata=.82) for z, r in ((-1.15, .27), (-.30, .315), (.52, .355))]; [torno([(r, z - .02), (r + .02, z), (r, z + .02)], latao(), 48, achata=.82) for z, r in ((-1.08, .305), (.44, .39))]
    cs = ('#b01c26', '#e8dcc4', '#2f6a4a', '#b01c26', '#e8dcc4', '#b01c26', '#2f6a4a')
    for i, c in enumerate(cs): o0 = cena(); x = (i - 3) * .085; haste(-1.0, 1.25, .025, madeira('#a8773f', '#4a2a10', 1.5), torto=0); [poe(pena(.72, 1.18, .13, pano(c, veludo=0)), rot=(0, 0, k * 120 + i * 37)) for k in range(3)]; torno([(.03, 1.2), (.035, 1.24), (.03, 1.28), (0, 1.28)], osso(), 12); move(o0, (x, .10 * math.sin(i * 2.1), .06 * math.sin(i * 1.7)), (0, (i - 3) * 2.6, 0))
    tubo(curva([(.36, .05, .45), (.80, .12, .10), (.78, .12, -.60), (.28, .05, -1.05)], 60), [(.075, .028)] * 60, e, 10, cima=(1, 0, 0)); fivela((.83, .06, -.22), .10, .09, latao(), .022); poe(cp_('M0,.42 C.10,.20 .16,.14 .22,0 C.14,-.16 .06,-.24 0,-.42 C-.06,-.24 -.14,-.16 -.22,0 C-.16,.14 -.10,.20 0,.42Z', .02, latao(), y=lambda x, z: -.27 - .025 * z + .7 * x * x), (0, 0, .08 - .0)); 
@item('flecha', rot=0, giro=0, inc=0)
def _():
    for x, g, c in ((-.28, -9, '#2f6a4a'), (.28, 9, '#b01c26'), (0, 0, '#b01c26')): o0 = cena(); flecha(-1.6, 1.5, .045, penas=(c, '#e8dcc4'), larg=.26); move(o0, (x * .55, -.05 if x == 0 else .06, 0), (0, g, 0))
    tiras(-.35, .02, .15, couro('#5a2a16'), .06, voltas=3); gira_tudo(45, 18, -10)

# ---------------------------------------------------------------- objetos
def trancada(c, r, mat, passo, fios=3):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; n = int(d[-1] / passo * 10); s = np.linspace(0, d[-1], n); c = np.stack([np.interp(s, d, c[:, i]) for i in range(3)], 1); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; k = np.cross(T[0], (.13, .9, .4)); N = np.empty_like(T); N[0] = k / np.linalg.norm(k)
    for i in range(1, n): k = N[i - 1] - T[i] * (N[i - 1] @ T[i]); N[i] = k / np.linalg.norm(k)
    B = np.cross(T, N); w = 2 * np.pi * s / passo
    return [tubo(c + (N * np.cos(w + f)[:, None] + B * np.sin(w + f)[:, None]) * r * .52, r * .56, mat, 14) for f in np.arange(fios) * 2 * np.pi / fios]
@item('corda', rot=0, giro=0, inc=0)
def _():
    m = corda_m('#c09a5c'); t = np.linspace(0, 1, 1200); a = t * 2 * np.pi * 7; z = -.42 + .13 * 1.0 * t * 7; r = 1.0 + .04 * np.sin(t * 40); q = np.stack([r * np.cos(a), r * np.sin(a) * .98, z + .02 * np.sin(a * 3)], 1); trancada(q, .085, m, .34)
    for b in (.9, 3.6, 5.4): trancada(np.stack([1.0 + .20 * np.cos(np.linspace(0, 4 * np.pi, 160)), .07 * np.linspace(-1, 1, 160), 0.04 + .56 * np.sin(np.linspace(0, 4 * np.pi, 160))], 1), .055, m, .24) and [poe(o, rot=(0, 0, math.degrees(b))) for o in list(bpy.context.scene.objects)[-3:]]
    trancada(curva([(1.0, .05, -.42), (1.25, -.55, -.45), (.75, -1.35, -.46), (.05, -1.45, -.46), (-.35, -1.28, -.46)], 160), .085, m, .34); gira_tudo(0, 10, 38)
@item('chave', rot=45, giro=14, inc=-8)
def _():
    m = ouro(); torno([(.0, -1.25), (.085, -1.25), (.085, .55), (.12, .60), (.16, .66), (.10, .74), (.14, .82), (.09, .90), (.09, 1.22)], m, 28, suave=2); [torno([(.085, z - .04), (.13, z), (.085, z + .04)], m, 28) for z in (.38, .28, -.70)]; cp_('M0,-1.20 L.52,-1.20 L.52,-1.02 L.40,-1.02 L.40,-.94 L.52,-.94 L.52,-.76 L0,-.76Z', .05, m); cp_('M.20,-1.12 L.30,-1.12 L.30,-.84 L.20,-.84Z', .058, negro())
    a = np.linspace(0, 2 * np.pi, 60, endpoint=False)
    for x, z, r in ((0, 1.62, .24), (-.34, 1.18, .24), (.34, 1.18, .24)): tubo(np.stack([x + r * np.cos(a), 0 * a, z + r * np.sin(a)], 1), .068, m, 14, True)
    esfera((0, 0, 1.30), .14, gema('#b01028', .4), 28, (1, .75, 1)); [esfera((x, 0, z), .06, m, 18) for x, z in ((0, 1.92), (-.62, 1.30), (.62, 1.30))]; corrente(curva([(0, .02, 1.90), (.35, .05, 2.05), (.72, .05, 1.78), (.85, .05, 1.35)], 40), .075, m, .28)
def lapidada(r, h, mat, lados=8, mesa=.58, prof=1.0):
    return torno([(0, h * .42), (r * mesa, h * .42), (r * .86, h * .18), (r, 0), (r * .97, -h * .06), (r * .5, -h * .6 * prof), (0.002, -h * 1.0 * prof)], mat, lados, ang=5)
@item('gema', rot=0, giro=0, inc=0)
def _():
    poe(lapidada(.95, .95, gema('#c8102a', .30), 10), (0, 0, .15), (44, 0, 12)); poe(lapidada(.42, .42, gema('#1a70e0', .35), 8), (.92, -.55, -.35), (70, 25, 0)); poe(lapidada(.36, .40, gema('#18a850', .35), 6), (-.88, -.55, -.40), (62, -30, 10)); gira_tudo(0, 0, 14)
@item('anel', rot=0, giro=0, inc=0)
def _():
    m = ouro(); a = np.linspace(0, 2 * np.pi, 140, endpoint=False); k = np.exp(-((a - np.pi / 2) / .55) ** 2); tubo(np.stack([.82 * np.cos(a), 0 * a, .82 * np.sin(a)], 1), np.stack([.17 + .10 * k, .085 + .03 * k], 1), m, 24, True, cima=(0, 1, 0)); [tubo(np.stack([(.84 + .05 * k) * np.cos(a), 0 * a + s * (.15 + .09 * k), (.84 + .05 * k) * np.sin(a)], 1), .026, m, 10, True) for s in (-1, 1)]
    torno([(.12, .84), (.26, .90), (.36, 1.02), (.38, 1.10), (.32, 1.10)], m, 40, suave=3); poe(lapidada(.36, .44, gema('#c8102a', .38), 8), (0, 0, 1.14)); [poe(tubo(curva([(.34, 0, 1.0), (.42, 0, 1.14), (.30, 0, 1.24)], 12), np.linspace(.055, .04, 12), m, 10), rot=(0, 0, b)) for b in (45, 135, 225, 315)]; [esfera((s * .50, -.0, .74), .09, gema('#e8f4ff', .25), 16, (.7, 1, 1)) for s in (-1, 1)]; gira_tudo(8, 38, 24)
@item('colar', rot=0, giro=0, inc=0)
def _():
    m = ouro(); corrente(curva([(0, -.05, -.18), (-.50, 0, .12), (-.72, .06, .60), (-.42, .12, 1.05), (.10, .14, 1.12), (.55, .12, .88), (.72, .06, .48), (.46, 0, .10), (.02, -.05, -.18)], 240), .066, m, .30); a = np.linspace(0, 2 * np.pi, 60, endpoint=False); tubo(np.stack([.10 * np.cos(a), 0 * a - .05, -.26 + .10 * np.sin(a)], 1), .035, m, 10, True)
    o0 = cena(); F = 'M0,.62 C.10,.42 .22,.40 .40,.44 C.42,.26 .44,.16 .62,0 C.44,-.16 .42,-.26 .40,-.44 C.22,-.40 .10,-.46 0,-.74 C-.10,-.46 -.22,-.40 -.40,-.44 C-.42,-.26 -.44,-.16 -.62,0 C-.44,.16 -.42,.26 -.40,.44 C-.22,.40 -.10,.42 0,.62Z'; cp_(F, .05, m, (0, -.05, -.98)); torno([(.27, 0), (.36, .0), (.36, .06), (.31, .09), (.27, .06)], m, 48); poe(bpy.context.scene.objects[-1], (0, -.10, -.98), (90, 0, 0)); esfera((0, -.14, -.98), .27, gema('#18a088', .38), 40, (1, .55, 1)); [esfera((x, -.12, z), .055, gema('#c8102a', .4), 16, (1, .6, 1)) for x, z in ((0, -.56), (0, -1.46), (-.46, -.98), (.46, -.98))]; torno([(0, -1.98), (.06, -1.92), (.07, -1.84), (0, -1.72)], gema('#18a088', .4), 20, suave=3); poe(bpy.context.scene.objects[-1], (0, -.05, .05)); move(o0, (0, 0, .13), esc=1.35); gira_tudo(0, 12, 6)
@item('calice', rot=0, giro=0, inc=16)
def _():
    m = ouro(); torno([(0, -1.15), (.58, -1.14), (.62, -1.06), (.50, -.98), (.20, -.88), (.10, -.72), (.10, -.55), (.20, -.46), (.20, -.38), (.10, -.30), (.12, -.20), (.40, -.02), (.60, .30), (.66, .70), (.70, .95), (.66, .96), (.60, .70), (.52, .32), (.30, .06), (0, .02)], m, 64, suave=4); torno([(0, .60), (.585, .60), (.59, .62)], liquido('#7a0c1c', .15), 64); [torno([(r, z - .03), (r + .03, z), (r, z + .03)], m, 64) for r, z in ((.60, .24), (.665, .80), (.60, -1.06))]
    for i in range(8): b = i * math.pi / 4 + .2; c = ('#c8102a', '#1a60d0')[i % 2]; esfera((.645 * math.cos(b), .645 * math.sin(b), .52), .095, gema(c, .4), 20, (1, 1, 1.25)); poe(tubo(np.stack([.105 * np.cos(np.linspace(0, 6.28, 25)[:-1]), 0 * np.linspace(0, 1, 24), .13 * np.sin(np.linspace(0, 6.28, 25)[:-1])], 1), .022, m, 8, True), (.66 * math.cos(b), .66 * math.sin(b), .52), (0, 0, math.degrees(b) + 90))
@item('cantil', rot=0, giro=0, inc=0)
def _():
    m = couro('#8a5a34'); e = couro('#3c2012'); macico(lambda X, Y, Z: une(une(elipse(X, Y, Z, (0, 0, -.35), (.80, .34, .85)), capsula(X, Y, Z, (.10, 0, .3), (.34, 0, .95), .26, .15), .35), 9 * np.ones_like(X), .01) + rugas(X, Y, Z, .012), ((-1.1, 1.1), (-.6, .6), (-1.4, 1.35)), .028, m)
    o0 = cena(); torno([(.16, -.05), (.20, .0), (.20, .12), (.16, .16)], latao(), 30); torno([(0, .12), (.12, .13), (.13, .28), (.17, .32), (.17, .46), (.12, .50), (0, .50)], ESC(), 28); [torno([(.15, -.20 - z), (.185, -.17 - z), (.15, -.14 - z)], corda_m(), 28) for z in (0, .06, .12)]; move(o0, (.36, 0, 1.02), (0, 20, 0)); b = np.linspace(-.6, 4.0, 60); tubo(np.stack([.805 * np.cos(q := np.linspace(math.pi * .80, math.pi * 2.18, 80)), 0 * q, -.35 + .855 * np.sin(q)], 1), .03, e, 8)
    tubo(curva([(.40, .1, .85), (-.10, .2, 1.25), (-.85, .15, .80), (-1.02, .05, -.10), (-.78, 0, -.55)], 60), [(.07, .026)] * 60, e, 10, cima=(0, 1, 0)); o = cp_('M0,.36 C.12,.16 .20,.10 .30,0 C.20,-.12 .10,-.18 0,-.36 C-.10,-.18 -.20,-.12 -.30,0 C-.20,.10 -.12,.16 0,.36Z', .015, e, y=lambda x, z: -.36 + .22 * x * x + .2 * z * z); poe(o, (-.02, 0, -.36)); gira_tudo(-6, 14, 6)
@item('corno', rot=0, giro=0, inc=0)
def _():
    P = curva([(-1.05, .62), (-.95, -.05), (-.40, -.62), (.40, -.60), (.95, .05)], 100); t = np.linspace(0, 1, 100); r = .07 + .38 * t ** 1.5; tubo(P, r * (1 + .012 * np.sin(t * 90)), osso('#d8c49a', '#5a3a1c'), 48); f = lambda i, d, k, m: tubo(P[i:i + d], r[i:i + d] * k, m, 48); f(92, 8, 1.09, ouro()); f(60, 7, 1.09, ouro()); f(0, 8, 1.5, ouro()); T = P[-1] - P[-2]; T /= np.linalg.norm(T); o = torno([(0, .0), (.40, .01), (.41, .02)], liso('#0a0604', .95), 40); o.data.transform(Matrix.Translation(Vector(P[-1] + T * .012)) @ Vector((0, 0, 1)).rotation_difference(Vector(T)).to_matrix().to_4x4()); c = np.linspace(0, 6.28, 50)[:-1]
    b = tubo(np.stack([.455 * np.cos(c), .455 * np.sin(c), 0 * c], 1), .045, ouro(), 12, True); b.data.transform(Matrix.Translation(Vector(P[-1])) @ Vector((0, 0, 1)).rotation_difference(Vector(T)).to_matrix().to_4x4()); esfera(P[0], .10, ouro(), 24)
    e = couro('#7a1c1c'); tubo(curva([(-1.02, .02, .40), (-.55, .10, 1.10), (.20, .12, 1.02), (.45, .06, .30), (.38, .02, -.22)], 70), [(.06, .022)] * 70, e, 10, cima=(0, 1, 0)); gira_tudo(0, 24, 8)
@item('alaude', rot=38, giro=16, inc=-6)
def _():
    m = madeira('#c08a48', '#6a3c14', .9); e = ESC(); fundo = lambda d: .21 * max(0, 1 - (1 - min(d / .72, 1)) ** 2) ** .5 + .005; F = 'M0,.62 C.24,.52 .74,.05 .74,-.52 C.74,-.98 .42,-1.22 0,-1.22 C-.42,-1.22 -.74,-.98 -.74,-.52 C-.74,.05 -.24,.52 0,.62Z'; pol = traco(F)[0]; chapa(pol, lambda d, x, z: .02, m, y=0); P = Polygon(pol)
    chapa(pol, lambda d, x, z: fundo(d), e, y=lambda x, z: .03 + fundo(shapely.distance(P.boundary, Point(x, z))), passo=.08); tubo(np.array([(x, -.01, z) for x, z in np.array(P.exterior.coords)[:-1]]), .034, e, 10, True); torno([(0, 0), (.20, 0), (.20, .012)], liso('#0c0603', .95), 40); poe(bpy.context.scene.objects[-1], (0, -.022, -.12), (90, 0, 0)); a = np.linspace(0, 6.28, 50)[:-1]; [tubo(np.stack([r * np.cos(a), 0 * a - .03, -.12 + r * np.sin(a)], 1), g, k, 8, True) for r, g, k in ((.22, .022, e), (.27, .010, latao()))]; [tubo(curva([(.17 * math.cos(b), -.03, -.12 + .17 * math.sin(b)), (.05 * math.cos(b + 1), -.035, -.12 + .05 * math.sin(b + 1)), (.17 * math.cos(b + 2.1), -.03, -.12 + .17 * math.sin(b + 2.1))], 14), .013, m, 6) for b in np.arange(6) * 1.047]
    caixa((0, -.02, 1.05), (.20, .10, 1.30), e, .03); [caixa((0, -.078, z), (.20, .018, .016), latao(), .004) for z in np.linspace(.62, 1.60, 8)]; o = caixa((0, 0, .30), (.20, .10, .66), e, .03); poe(o, (0, .05, 1.70), (-62, 0, 0)); [esfera((s * .20, .12 + .13 * i, 1.78 + .07 * i), .05, osso(), 14, (1.2, .8, .8)) for i in range(4) for s in (-1, 1)]; caixa((0, -.05, -.82), (.52, .06, .07), e, .02); [tubo(np.array([(x, -.09, -.82), (x * .7, -.10, 1.66)]), .0085, liso('#f4e8c8', .3), 6) for x in np.linspace(-.10, .10, 6)]
@item('comida', rot=0, giro=0, inc=0)
def _():
    n = No('pao'); g = n.ruido(3, 6, .5, n.mapa()); b = n.rampa(n('SeparateXYZ', 2, Vector=n('TexCoord', 3)), (.0, srgb('#e0a860')), (.35, srgb('#a85c1e')), (.6, srgb('#7a3a10'))); pao = n.fim(n('BsdfPrincipled', Base_Color=n.mist(n.conta('MULTIPLY', g, .5), b, srgb('#6a2c0a')), Roughness=.6, Normal=n.relevo(g, .5, .04))); macico(lambda X, Y, Z: np.maximum(elipse(X, Y, Z, (0, 0, 0), (.95, .48, .46)), -Z - .22) + .012 * np.sin(X * 9) * np.sin(Y * 11) + sum(-.0 + .07 * np.exp(-((X - c - .35 * Y) / .045) ** 2) * (Z > .05) for c in (-.45, 0, .45)), ((-1.1, 1.1), (-.7, .7), (-.4, .6)), .025, pao); poe(bpy.context.scene.objects[-1], (.15, .42, .22), (0, 0, 12))
    q = liso('#f0c040', .45); C = Polygon([(0, 0), (1.0, .30), (1.0, -.30)]); o = chapa([(0, 0), (1.0, -.33), (1.05, 0), (1.0, .33)], lambda d, x, z: .26, q, niveis=(.02,)); poe(o, (-1.15, -.45, .24), (90, 0, 10)); [esfera((-1.15 + x, -.45 + y, z), r, liso('#b07a10', .6), 14, (1, .5, 1)) for x, y, z, r in ((.45, -.12, .30, .05), (.70, -.18, .15, .065), (.62, -.15, .38, .04), (.86, -.21, .33, .05))]
    ma = liso('#b8141c', .22, coat=.6); torno([(0, -.24), (.14, -.27), (.30, -.10), (.33, .10), (.20, .28), (.07, .26), (0, .20)], ma, 40, suave=5); poe(bpy.context.scene.objects[-1], (.78, -.52, .22)); tubo(curva([(.78, -.52, .40), (.80, -.52, .52), (.86, -.52, .60)], 10), .02, ESC(), 8); poe(chapa(traco('M0,0 C.12,.04 .22,.10 .30,.04 C.20,-.06 .10,-.08 0,0Z')[0], lambda d, x, z: .01, pano('#3f8a3a')), (.80, -.53, .52))
    ca = No('carne'); cm = ca.fim(ca('BsdfPrincipled', Base_Color=ca.rampa(ca.ruido(4, 6, .8, ca.mapa()), (.35, srgb('#6a2008')), (.7, srgb('#c0602a'))), Roughness=.3, Coat_Weight=.4)); macico(lambda X, Y, Z: une(elipse(X, Y, Z, (0, 0, 0), (.42, .28, .28)), capsula(X, Y, Z, (.25, 0, 0), (.62, 0, .04), .13, .09), .15), ((-.6, .9), (-.5, .5), (-.5, .5)), .022, cm); os_ = [tubo(np.array([(.55, 0, .04), (1.0, 0, .07)]), .055, osso(), 14), esfera((1.02, .05, .10), .085, osso(), 16), esfera((1.02, -.05, .04), .085, osso(), 16)]; [poe(o, (-.05, -.72, .16), (0, 0, -14)) for o in list(bpy.context.scene.objects)[-4:]]; gira_tudo(0, 10, 26)
@item('ferramenta', rot=0, giro=0, inc=0)
def _():
    o0 = cena(); P = curva([(0, -1.3), (.02, -.5), (0, .75)], 30); tubo(P, [.085] * 30, MAD(), 20); caixa((0, 0, .72), (.36, .26, .26), ferro(), .04); torno([(.10, 0), (.10, .10), (.16, .14), (.16, .28), (0, .28)], ferro(), 28); poe(bpy.context.scene.objects[-1], (.16, 0, .72), (0, 90, 0)); tubo(curva([(-.15, 0, .72), (-.42, 0, .70), (-.62, 0, .56)], 20), np.stack([np.linspace(.11, .05, 20), np.linspace(.12, .10, 20)], 1), ferro(), 10); move(o0, (0, -.18, .1), (0, 42, 0))
    o0 = cena(); [(tubo(curva([(s * .10, .55), (-s * .03, .15), (-s * .22, -.35), (-s * .16, -1.15)], 40), np.stack([np.linspace(.075, .055, 40)] * 2, 1), ferro(), 12), tubo(curva([(-s * .17, -.25), (-s * .225, -.6), (-s * .16, -1.18)], 20), .085, couro('#7a1c1c'), 14), cp_(f'M{s*.02},.40 L{s*.24},.50 C{s*.30},.80 {s*.16},1.05 {s*.03},1.10Z', .07, ferro())) for s in (-1, 1)]; torno([(0, -.12), (.11, -.12), (.11, .12), (0, .12)], aco(), 24); poe(bpy.context.scene.objects[-1], (0, 0, .28), (90, 0, 0)); move(o0, (.05, .16, .05), (0, -42, 0))
    o0 = cena(); lamina([(0, -.10, .10, 1), (.9, -.11, .11, .8), (1.0, -.11, .11, .1)], aco(), .05, 'chata'); torno([(.07, -.85), (.13, -.80), (.14, -.55), (.09, -.30), (.12, -.05), (.10, .02)], madeira('#a8702c', '#4a2408'), 24, suave=4); torno([(.10, -.05), (.12, 0), (.09, .06)], latao(), 24); move(o0, (0, -.42, -.35), (0, 2, 0)); gira_tudo(0, 10, 6)
@item('saco-de-dormir', rot=0, giro=0, inc=0)
def _():
    m = pano('#4a6a88', '#0c1420', veludo=.4); l = pano('#c8a878', veludo=.6); a = np.linspace(0, 3.6 * 2 * np.pi, 300); q = .16 + .125 * a / 2 / np.pi; P = np.stack([q * np.cos(a), q * np.sin(a)], 1); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 1], -T[:, 0]], 1); f = lambda e: np.vstack([P + N * e, (P - N * e)[::-1]])
    for mat, e, L in ((m, .055, 1.10),): C = f(e); xs = np.array([-L, -L + .04, L - .04, L]); loft(np.stack([np.stack([0 * C[:, 0] + x, C[:, 0] * k, C[:, 1] * k], 1) for x, k in zip(xs, (.985, 1, 1, .985))]), mat, ang=60)
    C = np.vstack([(P - N * .035), (P - N * .058)[::-1]]); loft(np.stack([np.stack([0 * C[:, 0] + x, C[:, 0], C[:, 1]], 1) for x in (-1.13, 1.13)]), l, ang=60); e = couro('#5a2a16'); b = np.linspace(0, 2 * np.pi, 60)[:-1]
    for x in (-.55, .55): tubo(np.stack([0 * b + x, .70 * np.cos(b), .68 * np.sin(b)], 1), [(.10, .03)] * 59, e, 10, True, cima=(0, 1, 0)); fivela((x, -.76, .02), .13, .11, latao(), .026)
    macico(lambda X, Y, Z: almofada(X, Y, Z, (0, 0, 0), (.62, .20, .30), .19) + rugas(X, Y, Z, .012), ((-.8, .8), (-.4, .4), (-.5, .5)), .025, l); poe(bpy.context.scene.objects[-1], (0, .10, .82), (66, 0, 0)); gira_tudo(0, 34, 16)
@item('bau', rot=0, giro=0, inc=0)
def _():
    w = madeira('#7a4824', '#2a1408', .8, eixo='x'); m = latao(); [caixa((0, y, -.52 + .235 * i), (1.9, .07, .225), w, .02) for i in range(4) for y in (-.56, .56)]; [caixa((s * .94, 0, -.52 + .235 * i), (.07, 1.12, .225), madeira('#7a4824', '#2a1408', .8), .02) for i in range(4) for s in (-1, 1)]; caixa((0, 0, -.62), (1.86, 1.1, .06), w); caixa((0, 0, .10), (1.80, 1.05, .30), liso('#1a0c06', .9), .01)
    for i in range(7): a = math.pi * (i + .5) / 7; caixa((0, 0, 0), (1.9, .27, .07), w, .02); poe(bpy.context.scene.objects[-1], (0, -.58 * math.cos(a), .32 + .46 * math.sin(a)), (math.degrees(math.atan2(.46 * math.cos(a), .58 * math.sin(a))), 0, 0))
    b = np.linspace(0, math.pi, 40); L = Polygon([(-.58 * math.cos(q), .46 * math.sin(q)) for q in b]); [poe(chapa(np.array(L.exterior.coords), lambda d, x, z: .035, w), (s * .92, 0, .32), (0, 0, 90)) for s in (-1, 1)]
    for x in (-.80, 0, .80): tubo(np.stack([0 * b + x, -.63 * np.cos(b), .32 + .51 * np.sin(b)], 1), [(.09, .025)] * 40, m, 10, cima=(0, 0, 1) if False else (0, 1, 0)); [caixa((x, s * .61, -.18), (.18, .035, .98), m, .012) for s in (-1, 1)]; [rebite((x, -.635, z), .03, ouro()) for z in (-.55, -.30, -.05, .20)]
    [caixa((0, -.61, z), (1.98, .04, .10), m, .015) for z in (.30, -.62)]; [caixa((s * .98, 0, z), (.04, 1.24, .10), m, .015) for s in (-1, 1) for z in (.30, -.62)]; caixa((0, -.67, .20), (.36, .08, .40), ouro(), .03); esfera((0, -.71, .24), .055, liso('#050302', 1), 16, (1, .4, 1)); cp_('M-.028,.24 L.028,.24 L.045,.10 L-.045,.10Z', .012, liso('#050302', 1), (0, -.712, 0)); [tubo(curva([(s * 1.01, -.22, -.08), (s * 1.12, -.20, -.22), (s * 1.12, .20, -.22), (s * 1.01, .22, -.08)], 30), .035, ferro(), 10) for s in (-1, 1)]; gira_tudo(0, 32, 16)
@item('varinha', rot=45, giro=16, inc=-8, gordo=1.3)
def _():
    P = curva([(0, -1.9), (.015, -.8), (-.015, .3), (0, 1.3)], 80); tubo(P, np.linspace(.11, .06, 80) + .006 * np.sin(np.arange(80) * .7), ESC(), 20); [tubo(helice(-1.0, 1.2, lambda t: .115 - .045 * t, 5, fase=f), .016, ouro(), 8) for f in (0, 3.14)]; tiras(-1.75, -1.05, .115, couro('#5a1c3a'), .07); torno([(.05, 1.2), (.12, 1.28), (.09, 1.36)], ouro(), 24, suave=3); [poe(tubo(curva([(.06, 0, 1.3), (.24, 0, 1.45), (.20, 0, 1.72)], 20), np.linspace(.04, .015, 20), ouro(), 10), rot=(0, 0, a)) for a in (0, 90, 180, 270)]; poe(torno([(0, -.24), (.15, 0), (.12, .10), (0, .34)], gema('#a040f0', .55), 6, ang=8), (0, 0, 1.64)); torno([(0, -2.05), (.08, -2.02), (.13, -1.92), (.10, -1.84)], ouro(), suave=3)

# ---------------------------------------------------------------- lugares
@item('lugar-corpo', rot=0, giro=18, inc=6)
def _():
    from vestes import tronco; w = madeira('#a8743c', '#4a2810', .5); S = tronco(-1.05, -.02, .92, gola=1.10); A = S.P; S.malha(w); torno([(.25, .95), (.17, 1.10), (.15, 1.28), (.10, 1.34)], w, 40, suave=4); torno([(.0, 1.30), (.16, 1.32), (.17, 1.38), (.08, 1.44), (.10, 1.52), (.04, 1.60), (0, 1.61)], ESC(), 32, suave=3); torno([(0, -1.10), (.70, -1.08), (.70, -1.03), (0, -1.0)], ESC(), 60, achata=.62); torno([(.06, -1.75), (.06, -1.05)], ESC(), 20); [poe(tubo(curva([(0, 0, -1.55), (.45, 0, -1.62), (.72, 0, -1.95)], 24), np.linspace(.06, .045, 24), ESC(), 12), rot=(0, 0, a)) for a in (-70, 50, 170)]; torno([(.06, -1.75), (.10, -1.68), (.10, -1.50), (.06, -1.42)], latao(), 24)
    [(torno([(0, -.03), (.19, -.03), (.20, 0), (.19, .03), (0, .03)], ESC(), 32) and poe(bpy.context.scene.objects[-1], (s * .70, 0, .55), (0, 90 - s * 12, 0), (1.25, 1, 1)), poe(rebite((0, 0, 0), .05, latao(), (1 * s, 0, 0)), (s * .74, 0, .55))) for s in (-1, 1)]; [tubo(np.stack([S.em(np.array([l]), np.array([.75 + d]))[0][0] + [0, -.012, 0] for l in np.linspace(.35, 1.9, 40)]), .012, ESC(), 6) for d in (0,)]
@item('lugar-tenda', rot=0, giro=0, inc=0)
def _():
    p = pano('#b8935c', '#2c1808', .8, veludo=0); L, W, H = 1.15, .95, 1.35; n = 40; t = np.linspace(-1, 1, n)
    for s in (-1, 1): A = np.array([[(s * W * u, y * L, H * (1 - u) - .05 * math.sin(u * math.pi) * (1 - y * y) * 1.6 + .02 * math.sin(y * 9) * u) for y in t] for u in np.linspace(0, 1.06, 30)]); loft(A, p, fecha=False, tampas=False, ang=80); loft(A - [0, 0, .03], pano('#7a5a34', '#1a0c04', .8, veludo=0), fecha=False, tampas=False, ang=80)
    esc = liso('#0c0704', 1.0); q = chapa([(-W * .97, 0), (W * .97, 0), (0, H * .97)], lambda d, x, z: .01, esc); poe(q, (0, -L + .22, 0)); [poe(chapa(traco(f'M0,{H*.99} C{s*.18},{H*.6} {s*.30},{H*.35} {s*.42},0 L{s*W},0Z')[0], lambda d, x, z: .018, p, y=lambda x, z: .05 * math.sin(x * 14)), (0, -L + .02, 0)) for s in (-1, 1)]; w = MAD(); [tubo(np.array([(0, y, -.02), (0, y, H + .28)]), .045, w, 14) for y in (-L + .02, L - .02)]; tubo(np.array([(0, -L - .12, H + .02), (0, L + .12, H + .02)]), .045, w, 14); [tubo(curva([(0, y * L, H + .1), (s * 1.0, y * (L + .35), .05)], 6), .016, corda_m(), 8) for s in (-1, 1) for y in (-1, 1)]; [poe(tubo(np.array([(0, 0, -.10), (0, 0, .20)]), .035, w, 10), (s * 1.02, y * (L + .36), .0), (0, -s * 20, 0)) for s in (-1, 1) for y in (-1, 1)]
    cp_('M0,0 C.2,.08 .3,-.05 .5,.04 L.42,-.12 L.52,-.26 C.3,-.34 .2,-.18 0,-.28Z', .01, pano('#a01420'), (0, -L + .02, H + .28)); gira_tudo(0, 34, 18)
def roda(r, c, m, met, raios=8):
    o0 = cena(); a = np.linspace(0, 2 * np.pi, 80, endpoint=False); tubo(np.stack([r * np.cos(a), 0 * a, r * np.sin(a)], 1), [(.075, .06)] * 80, m, 4, True, sec=[(1, 1), (-1, 1), (-1, -1), (1, -1)], ang=20); tubo(np.stack([(r + .085) * np.cos(a), 0 * a, (r + .085) * np.sin(a)], 1), [(.022, .07)] * 80, met, 10, True); [poe(tubo(np.array([(0, 0, .08), (0, 0, r - .04)]), .038, m, 10), rot=(0, k * 360 / raios, 0)) for k in range(raios)]; torno([(0, -.14), (.09, -.14), (.13, -.06), (.13, .06), (.09, .14), (0, .14)], met, 28); poe(bpy.context.scene.objects[-1], rot=(90, 0, 0)); move(o0, c)
@item('lugar-carroca', rot=0, giro=0, inc=0)
def _():
    m = MAD(); e = ESC(); f = ferro(); L, W = 1.25, .62; [caixa((0, y, .0), (2 * L, .20, .06), m, .015) for y in np.linspace(-W + .1, W - .1, 6)]; [caixa((0, s * W, .13 + .17 * i), (2 * L, .055, .155), m, .015) for i in range(3) for s in (-1, 1)]; [caixa((s * L, 0, .13 + .17 * i), (.055, 2 * W, .155), madeira('#7d4c27', '#2a1507'), .015) for i in range(3) for s in (-1, 1)]; [caixa((x, s * (W + .04), .24), (.09, .05, .70), e, .015) for x in (-1.0, -.35, .35, 1.0) for s in (-1, 1)]
    for x, r in ((-.78, .56), (.78, .46)): [roda(r, (x, s * (W + .20), -.18), e, f) for s in (-1, 1)]; tubo(np.array([(x, -W - .2, -.18), (x, W + .2, -.18)]), .055, e, 12)
    [tubo(curva([(L, s * .28, -.05), (L + .55, s * .30, -.02), (L + 1.05, s * .22, .10)], 20), .05, e, 12) for s in (-1, 1)]; p = pano('#d8c49a', '#5a3c1c', .8, veludo=0); b = np.linspace(-.05, np.pi + .05, 50); xs = np.linspace(-1.2, 1.2, 60); arc = 5
    A = np.array([[(x * (1.04 if abs(x) > 1.15 else 1), -.66 * math.cos(q), .55 + (.80 + .035 * abs(math.cos((x + 1.2) / 2.4 * math.pi * 4)) + .015 * math.sin(x * 23)) * math.sin(q)) for q in b] for x in xs]); loft(A, p, fecha=False, tampas=False, ang=80); poe(chapa(np.array([(-.64 * math.cos(q), .78 * math.sin(q)) for q in np.linspace(0, np.pi, 30)]), lambda d, x, z: .01, liso('#0e0804', 1)), (1.12, 0, .55), (0, 0, 90)); [tubo(A[i] * [1, 1.01, 1.0], .026, corda_m(), 8) for i in (0, 59)]; gira_tudo(0, 40, 16)
@item('lugar-casa', rot=0, giro=0, inc=0)
def _():
    pr = pedra('#a89c8a', '#3a3028', 1.3); rb = pano('#e4d4b0', '#6a5030', .5, veludo=0); w = ESC(); W, L, H = .78, .95, .95; caixa((0, 0, .09), (2 * W + .10, 2 * L + .10, .34), pr, .03); caixa((0, 0, .60), (2 * W, 2 * L, .80), rb, .01); [poe(chapa([(-W, 0), (W, 0), (0, .92)], lambda d, x, z: .02, rb), (0, s * (L - .03), .98)) for s in (-1, 1)]
    te = No('telha'); tm = te.fim(te('BsdfPrincipled', Base_Color=te.rampa(te.ruido(4, 5, 0, te.mapa()), (.35, srgb('#6a2414')), (.65, srgb('#b05030'))), Roughness=.7)); ang = math.atan2(.92, W); C = math.hypot(.92, W) + .22
    for s in (-1, 1):
        o0 = cena(); b0 = chapa(traco('M-.085,.16 L.085,.16 L.085,-.06 C.06,-.12 -.06,-.12 -.085,-.06Z')[0], lambda d, x, z: .02, tm, niveis=(.02,), passo=.2); M = []
        for k in range(9):
            for j in range(14): M.append(Matrix.Translation((s * (W + .16 - math.cos(ang) * k * .135), -L - .12 + (j + .5 * (k % 2)) * .165, .92 - .14 + math.sin(ang) * k * .135 + .10)) @ Euler((0, 0, math.radians(90 * s))).to_matrix().to_4x4() @ Euler((-(math.pi / 2 - ang) + .10, 0, 0)).to_matrix().to_4x4())
        repete(b0, M); poe(chapa([(-L - .10, 0), (L + .10, 0), (L + .10, C), (-L - .10, C)], lambda d, x, z: .02, w), (s * (W + .16), 0, .80), (-(90 - math.degrees(ang)), 0, 90 * s))
    tubo(np.array([(0, -L - .16, 1.94), (0, L + .16, 1.94)]), .05, tm, 14); [caixa((x, s * (L + .01), .60), (.09, .06, .84), w, .015) for x in (-W + .03, W - .03) for s in (-1, 1)]; [caixa((0, s * (L + .01), z), (2 * W, .06, .08), w, .015) for z in (.98,) for s in (-1, 1)]; [poe(caixa((0, 0, 0), (.08, .06, 1.24), w, .015), (s * W * .5, -L - .02, 1.44), (0, -s * (90 - math.degrees(ang)) , 0)) for s in (-1, 1)]
    cp_('M-.20,0 L.20,0 L.20,.42 C.18,.60 -.18,.60 -.20,.42Z', .03, madeira('#6a3a1c', '#20100a'), (-.28, -L - .02, .24)); [caixa((-.28, -L - .055, z), (.34, .02, .035), ferro(), .008) for z in (.38, .62)]; j = brasa('#ffb040', 2.2, '#ffe8a0')
    for x, y, z, ry in ((.36, -L - .01, .62, 0), (0, -L - .01, 1.32, 0)): caixa((x, y, z), (.30, .03, .30), j, .01); [caixa((x + a, y - .02, z + b), s_, w, .008) for a, b, s_ in ((0, 0, (.03, .03, .30)), (0, 0, (.30, .03, .03)), (0, .16, (.36, .05, .05)), (0, -.16, (.36, .05, .05)), (.16, 0, (.05, .05, .34)), (-.16, 0, (.05, .05, .34)))]
    for y in (-.35, .40): caixa((W + .01, y, .62), (.03, .30, .30), j, .01); [caixa((W + .03, y + a, .62 + b), s_, w, .008) for a, b, s_ in ((0, 0, (.03, .03, .30)), (0, 0, (.03, .30, .03)), (0, .16, (.05, .36, .05)), (0, -.16, (.05, .36, .05)), (.16, 0, (.05, .05, .34)), (-.16, 0, (.05, .05, .34)))]
    caixa((-.42, .45, 1.75), (.30, .30, .95), pr, .03); caixa((-.42, .45, 2.24), (.38, .38, .08), pr, .02); gira_tudo(0, -34, 18)
@item('lugar-navio', rot=0, giro=0, inc=0)
def _():
    m = madeira('#8a5228', '#2a1408', .8, eixo='x'); e = madeira('#4d2c18', '#160a05', .8, eixo='x'); n = 60; X = np.linspace(-1.35, 1.45, n); A = []; bw = lambda x: .42 * (1 - max(0, (x - .2) / 1.25) ** 2.2) ** .6 * (1 if x > -1.0 else 1 - .25 * ((-1.0 - x) / .35)); sh = lambda x: .20 + .20 * abs(x) ** 1.7 + (.12 if x < -.7 else 0)
    for x in X: w = max(bw(x), .012); t = np.linspace(0, np.pi, 24); q = np.stack([0 * t + x, -w * np.cos(t) * np.sin(t * .5 + np.pi / 4) ** .0, sh(x) - (.62 + sh(x) - .18 * max(0, x) ** 2) * np.sin(t) ** .7], 1); A.append(q)
    loft(np.array(A), m, fecha=True, ang=60); [tubo(np.array([(x, s * (bw(x) * .98 + .01), sh(x) - d) for x in X[1:-1]]), .024, e if d else latao(), 8) for s in (-1, 1) for d in (0, .14)]
    ma = MAD(); v = pano('#e8dcc0', '#8a6a40', .7, veludo=0); vm = pano('#9a1a22', veludo=.1); [tubo(np.array([(x, 0, .0), (x, 0, h)]), .035, ma, 12) for x, h in ((-.72, 1.75), (.10, 2.25), (.78, 1.65))]; tubo(np.array([(1.3, 0, .35), (2.0, 0, .75)]), .032, ma, 10)
    def vela(x, z0, z1, w0, w1, mat): u = np.linspace(-1, 1, 30); k = np.linspace(0, 1, 24); loft(np.array([[(x + .05 + .22 * math.sin(q * math.pi) ** .8 * (1 - a * a * .7), a * (w0 + (w1 - w0) * q), z1 + (z0 - z1) * q + .06 * a * a * q) for a in u] for q in k]), mat, fecha=False, tampas=False, ang=80); [tubo(np.array([(x + .03, -w, z), (x + .03, w, z)]), .024, ma, 8) for w, z in ((w0 + .06, z1), )]
    vela(.10, .62, 1.42, .52, .66, v); vela(.10, 1.50, 2.05, .36, .48, vm); vela(-.72, .72, 1.25, .40, .52, v); vela(-.72, 1.30, 1.62, .28, .36, vm); vela(.78, .60, 1.10, .40, .52, v); vela(.78, 1.16, 1.52, .28, .36, vm); poe(chapa([(0, 0), (.95, .0), (0, .85)], lambda d, x, z: .01, v, y=lambda x, z: .08 * math.sin(x * 3)), (.92, 0, .48), (0, 0, 0)); [tubo(np.array([(x, 0, h), (x2, y, z)]), .008, corda_m('#6a5030'), 6) for x, h in ((-.72, 1.7), (.10, 2.2), (.78, 1.6)) for x2, y, z in ((x - .35, .40, .3), (x - .35, -.40, .3))]; tubo(np.array([(.10, 0, 2.2), (2.0, 0, .75)]), .008, corda_m('#6a5030'), 6)
    cp_('M0,0 C-.15,.06 -.25,-.05 -.42,.03 L-.34,-.10 L-.42,-.22 C-.25,-.28 -.15,-.16 0,-.22Z', .008, pano('#1a1a24'), (.10, 0, 2.46)); tubo(np.array([(.10, 0, 2.2), (.10, 0, 2.50)]), .014, ma, 8); [caixa((-.95 + .32 * i, -.44 + 0 * i, .02), (.10, .05, .09), liso('#1a0c06', 1), .01) for i in range(6)]; [caixa((-1.42, y, .34), (.04, .12, .14), brasa('#ffb040', 2.0, '#ffe8a0'), .01) for y in (-.18, 0, .18)]
    ag = No('agua'); g = ag.ruido(5, 6, .6, ag.mapa()); am = ag.fim(ag('BsdfPrincipled', Base_Color=ag.rampa(g, (.35, srgb('#0c3a50')), (.62, srgb('#2a86a0')), (.72, srgb('#e8f8f8'))), Roughness=.12, Normal=ag.relevo(g, .8, .06))); ag_ = torno([(0, -.46), (1.0, -.46), (1.72, -.44), (1.78, -.50), (1.6, -.62), (0, -.66)], am, 80, suave=8); deforma(ag_, lambda p: p * [1, .62, 1] + np.stack([0 * p[:, 0], 0 * p[:, 0], .05 * np.sin(p[:, 0] * 6 + p[:, 1] * 3) + .03 * np.sin(p[:, 1] * 11 - p[:, 0] * 4)], 1)); gira_tudo(0, 34, 12)
@item('lugar-cavalo', rot=0, giro=0, inc=0)
def _():
    def f(X, Y, Z):
        d = capsula(X, Y * 1.25, Z, (.95, 0, -1.25), (.42, 0, .30), .62, .36); d = une(d, capsula(X, Y * 1.35, Z, (.42, 0, .30), (.18, 0, .62), .36, .31), .15); d = une(d, capsula(X, Y * 1.45, Z, (.10, 0, .58), (-.72, 0, -.18), .30, .185), .12); d = une(d, capsula(X, Y * 1.3, Z, (-.70, 0, -.20), (-.86, 0, -.36), .185, .165), .06); d = une(d, elipse(X, Y, Z, (.12, 0, .36), (.33, .20, .30)), .08)
        for s in (-1, 1): d = une(d, elipse(X, Y, Z, (-.12, s * .17, .46), (.13, .07, .09)), .06); d = tira(d, elipse(X, Y, Z, (-.86, s * .135, -.24), (.055, .05, .04)), .03); d = une(d, capsula(X, Y, Z, (.26, s * .13, .85), (.22, s * .17, 1.14), .085, .02), .05)
        return np.maximum(tira(d, elipse(X, Y, Z, (-.86, 0, -.40), (.16, .3, .018)), .02), -Z - 1.35)
    n = No('pelagem'); v = n.mapa(); g = n.ruido(3, 7, .5, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.4), (.2, 1.0), (.95, 0.0)); b = n.rampa(g, (.3, srgb('#6a3416')), (.7, srgb('#a05a2a'))); b = n.mist(n.conta('MULTIPLY', ao, .9), b, srgb('#1c0a04')); pel = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.38, Coat_Weight=.15, Normal=n.relevo(n.ruido(4, 5, .2, v), .25, .03), **{'Sheen_Weight': .2})); macico(f, ((-1.2, 1.8), (-.85, .85), (-1.4, 1.25)), .026, pel)
    [(esfera((-.155, s * .215, .47), .062, liso('#120806', .05, coat=1), 24, (1, .6, 1)), esfera((-.17, s * .25, .49), .012, liso('#ffffff', .2, emite=1.5), 10)) for s in (-1, 1)]; cr = No('crina'); cm = cr.fim(cr('BsdfPrincipled', Base_Color=cr.rampa(cr.ruido(3, 4, .3, cr.mapa()), (.35, srgb('#120806')), (.7, srgb('#4a2614'))), Roughness=.4)); r = np.random.default_rng(5)
    for i in range(420): t = r.uniform(0, 1); b0 = np.array([.30, 0, .92]) + (np.array([1.42, 0, -.85]) - np.array([.30, 0, .92])) * t + np.array([.10 * math.sin(t * 3.1) + .02, r.normal(0, .035), 0]); L = r.uniform(.40, .75); s = -1 if r.random() < .72 else 1; tubo(curva([b0, b0 + [.06, s * .17, .02], b0 + [.02 - .1 * r.random(), s * (.36 + .06 * r.random()), -L * .5], b0 + [-.08 + .2 * r.random(), s * (.40 + .08 * r.random()), -L]], 12), np.linspace(.022, .005, 12), cm, 5)
    for i in range(60): L = r.uniform(.25, .5); tubo(curva([(.22 + .05 * r.random(), r.normal(0, .06), .92), (-.02, r.normal(0, .08), .86), (-.18, r.normal(0, .11), .90 - L)], 10), np.linspace(.02, .005, 10), cm, 5)
    e = couro('#7a1c1c'); a = np.linspace(0, 2 * np.pi, 60, endpoint=False)
    def laco(c, d, ry, rz, larg=.05): d = np.array(d, float); d /= np.linalg.norm(d); u = np.array([0, 1., 0]); w = np.cross(d, u); return tubo(np.array(c) + u * (ry * np.cos(a))[:, None] + w * (rz * np.sin(a))[:, None], [(larg, .022)] * 60 if False else [(.022, larg)] * 60, e, 10, True, cima=tuple(d))
    laco((-.50, 0, .02), (.82, 0, .76), .205, .285); laco((.13, 0, .52), (.82, 0, -.25), .265, .42, .045); [tubo(curva([(-.47, s * .205, -.02), (-.22, s * .235, .20), (.10, s * .27, .50)], 20), [(.018, .042)] * 20, e, 8, cima=(0, s, .01)) for s in (-1, 1)]; [poe(tubo(np.stack([.075 * np.cos(a), 0 * a, .075 * np.sin(a)], 1), .022, latao(), 8, True), (-.52, s * .23, -.02)) for s in (-1, 1)]; tubo(curva([(-.52, -.25, -.08), (-.10, -.42, -.70), (.50, -.62, -.85), (1.15, -.55, -.55)], 40), [(.016, .036)] * 40, e, 8, cima=(0, 1, 0)); gira_tudo(0, -20, 4)
