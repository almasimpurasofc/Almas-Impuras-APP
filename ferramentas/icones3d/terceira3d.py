"""Terceira geração (0.47.0): armas de haste com cabeça maior, armaduras tingidas e com debrum, escudo de corpo pintado."""
from armaduras3d import *
from armas3d import *
from armas3d import atrib as _at
from comidas3d import cena, move
from lugares3d import ob
from pecas import *
from mundanos3d import forja, cabo_m
import armas3d as _a, armaduras3d as _v
I = {}
def item(id, rot=45, giro=20, inc=-8):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def parte(f, pos=(0, 0, 0), esc=1.0, rot=(0, 0, 0)):
    x = set(bpy.context.scene.objects); f(); [poe(o, pos, rot, esc) for o in bpy.context.scene.objects if o not in x and o.type == 'MESH']
def ferro_de(d, mat, esp=.075, bisel=.17, gume=None, w=.055, grava=None, olho=None, furos=(), giro=0):
    """Chapa forjada de silhueta livre: chanfro na beira, corte claro onde gume(x, z) e gravação onde grava(x, z)."""
    P = Polygon(traco(d)[0]); F = [traco(f)[0] for f in furos]; P = Polygon(P.exterior.coords, F); h = lambda a, x, z: .006 + (esp - .006) * min(1, a / bisel) ** .85 + (olho * math.exp(-(x / .20) ** 2) * min(1, a / .05) if olho else 0)
    o = chapa(np.array(P.exterior.coords), h, mat, niveis=(.02, .055, .09, .13, .17, .24), passo=.06, furos=F, ang=20); v = verts(o); b = shapely.distance(shapely.points(v[:, 0], v[:, 2]), P.boundary)
    _at(o, 'fio', (b < w) * (np.array([gume(x, z) for x, _, z in v]) if gume else 1.0)); _at(o, 'grava', ((b > w * 1.6) * np.array([grava(x, z) for x, _, z in v])) if grava else 0 * b); _at(o, 'goiva', 0 * b); return o
def borla(z, r, cor, met, comp=.55): franja(z, r, cor, comp, 90, met)
FIO, NEG = lambda: aco_l('#c2c8d2', '#f4f7fb', .22, grava='#d09a3a'), lambda: metal('#8a909b', .30, gasto=.7)
@item('alabarda')
def _():
    q = vara(-3.0, 1.0, .108, ESC_(), .108, .012, 3, .03); f, l = NEG(), lavrado()
    def cab():
        ferro_de('M.04,.36 L.26,.38 C.44,.46 .60,.70 .62,1.12 C.98,.80 1.16,.34 1.10,-.16 C1.06,-.50 .92,-.84 .62,-1.10 C.62,-.76 .48,-.50 .26,-.40 L.04,-.36Z', FIO(), .072, .20, lambda x, z: x > .56, .07, lambda x, z: x < .80, .06, ('M.40,.0 C.40,.08 .46,.12 .52,.12 C.58,.12 .62,.06 .62,0 C.62,-.06 .58,-.12 .52,-.12 C.46,-.12 .40,-.08 .40,0Z',))
        ferro_de('M-.04,.26 L-.30,.24 C-.66,.24 -.98,.02 -1.16,-.46 C-.90,-.24 -.70,-.17 -.52,-.18 C-.46,-.18 -.42,-.24 -.44,-.36 C-.32,-.32 -.24,-.26 -.18,-.26 L-.04,-.26Z', FIO(), .10, .16, lambda x, z: x < -.34, .05, None, .05)
        torno([(.08, -.56), (.118, -.55), (.128, -.50), (.112, -.44), (.118, 0), (.112, .44), (.130, .50), (.105, .58), (.075, .72), (0, .73)], f, 8, ang=20); [anel(z, .118, .07, l, .034) for z in (-.47, .47)]; [rebite((0, -.115, z), .036, l) for z in (-.22, 0, .22)]
        lam([(.55, -.085, .085, 1), (.74, -.165, .165, 1), (1.02, -.130, .130, 1), (2.15, -.004, .004, .12)], FIO(), .10, .24, (), quilha=.95); anel(.62, .085, .07, l, .03)
    parte(cab, (0, 0, 1.10), 1.12); talas_f(-.30, .55, .108, f, .042, 4, l); borla(.44, .125, '#a81c26', l, .62); punho_h(q, -1.55, -.55, -3.0, 1.0, couro('#6b2a18'), l, .108, .11, .016); conto(-2.92, .108, f, .46)
@item('glaive')
def _():
    q = vara(-2.9, .9, .104, MAD_(), .104, .014, 4); l = lavrado()
    def cab():
        ferro_de('M-.115,0 L.12,0 C.17,.36 .30,.62 .40,.98 C.54,1.46 .44,2.06 -.10,2.72 C-.10,2.36 -.20,2.14 -.20,1.86 C-.20,1.74 -.12,1.66 -.12,1.54 C-.34,1.52 -.50,1.66 -.60,1.92 C-.70,1.46 -.50,1.08 -.17,.98 C-.13,.70 -.115,.34 -.115,0Z', FIO(), .078, .20, lambda x, z: x > .05 + .02 * z or z > 2.0, .075, lambda x, z: .12 < z < 1.75 and x > -.14)
    parte(cab, (0, 0, 1.22), 1.10); torno([(.08, .36), (.122, .37), (.138, .43), (.118, .50), (.128, .82), (.120, 1.06), (.20, 1.13), (.225, 1.20), (.20, 1.28), (.08, 1.40)], l, 48, suave=2); esfera((0, -.21, 1.205), .052, gema('#138a5a', .3), 20); borla(.40, .125, '#1f6a4c', l, .60); punho_h(q, -1.45, -.45, -2.9, .9, couro('#234434'), latao(), .104, .11, .016); conto(-2.82, .104, latao(), .46)
@item('lanca')
def _():
    q = vara(-2.9, 1.2, .108, MAD_(), .104, .016, 5); a, l = NEG(), lavrado(); lam([(1.62, -.10, .10, 1), (1.80, -.26, .26, 1), (2.10, -.355, .355, 1), (2.45, -.32, .32, .95), (3.95, -.004, .004, .12)], FIO(), .115, .22, (), quilha=.85, grava=(1.8, 2.75)); alvado(.74, 2.2, .104, .062, a, 8, ()); [anel(z, .118, h, l, .034) for z, h in ((.80, .09), (.95, .05), (1.52, .07))]
    for s in (-1, 1): asa((s * .08, 0, 1.30), (s, 0, .62), .56, .13, a, .066, s * .08)
    borla(.72, .125, '#a81c26', l, .62); punho_h(q, -1.45, -.45, -2.9, 1.2, couro('#6a2e18'), l, .108, .11, .016); conto(-2.82, .108, a, .48)
@item('lanca-longa')
def _():
    q = vara(-3.5, 1.75, .098, ESC_(), .090, .014, 4); a, l = NEG(), lavrado(); alvado(1.40, 2.50, .094, .050, a, 8, (0,)); lam([(2.08, -.065, .065, 1), (2.32, -.225, .225, 1), (2.56, -.235, .235, 1), (4.10, -.004, .004, .12)], FIO(), .10, .24, (), quilha=.85, grava=(2.3, 2.9)); talas_f(.55, 1.50, .094, a, .036, 4, l); punho_h(q, -1.75, -.75, -3.5, 1.75, couro('#6b3a1e'), l, .098, .10, .016); conto(-3.42, .099, a, .50); anel(2.10, .075, .09, l, .045)
    u, v = np.meshgrid(np.linspace(0, 1, 70), np.linspace(0, 1, 40), indexing='ij'); k = .60 + .40 * np.abs(2 * v - 1); X = .08 + u * 1.75 * k; Z = 1.36 - .22 * u - v * (.95 - .22 * u) + .07 * np.sin(u * 6 + .8); Y = -.08 + .15 * u * np.sin(u * 8.5 + v * 1.4) + .04 * np.sin(v * 6 + u * 3) * u; loft(np.stack([X, Y, Z], -1), pano('#a81a2a', '#4a0610', 3.2, .8, veludo=.35), fecha=False, tampas=False, ang=80).modifiers.new('s', 'SOLIDIFY').thickness = .012; o = pano('#e0ae3c', None, 1.4, .6); [tubo(np.stack([X[:, j], Y[:, j] - .008, Z[:, j]], 1), .026, o, 8) for j in (0, 39)]; tubo(np.stack([X[-1], Y[-1], Z[-1]], 1), .026, o, 8); [anel(z, .096, .05, couro('#3a2014'), .018) for z in (1.34, .44)]
    c = (.60, None, .86); t = np.linspace(0, 2 * np.pi, 5)[:-1]; ye = lambda x, z: np.interp(x, X[:, 20], Y[:, 20]) - .022; F = 'M0,.27 C.04,.10 .10,.04 .25,0 C.10,-.04 .04,-.10 0,-.27 C-.04,-.10 -.10,-.04 -.25,0 C-.10,.04 -.04,.10 0,.27Z'; O = chapa(traco(F)[0] + np.array([.62, .80]), lambda d, x, z: .010, o, y=lambda x, z: float(ye(x, z)), passo=.05)
@item('azagaia', rot=45, giro=18)
def _():
    w = madeira('#b07c42', '#4a2810', 1.2); q = vara(-3.2, 2.0, .084, w, .070, .012, 5); f, l = NEG(), latao(); alvado(1.55, 2.60, .076, .056, f, 0, (0, .12)); lam([(2.35, -.06, .06, 1), (2.60, -.205, .205, 1), (2.85, -.185, .185, .95), (3.95, -.004, .004, .12)], FIO(), .085, .28, (), quilha=.85, mossas=.003); e = couro('#6a3218'); enrola(q, .46, .62, e, .10, .016); [anel(z, .083, .05, l, .024) for z in (-.84, .06)]; tubo(curva([(.07, -.09, -.05), (.40, -.13, -.20), (.50, -.13, -.70), (.26, -.13, -1.05), (.07, -.09, -.80)], 60), [(.042, .015)] * 60, e, 10, cima=(1, 0, 0)); t = tinta_m('#9a2a20'); [torno([(.0, z - .10), (.080, z - .10), (.083, z), (.080, z + .10), (0, z + .10)], t, 36) for z in (1.10, .74)]; conto(-3.14, .080, f, .42, .12)
@item('tridente')
def _():
    w = madeira('#6a5238', '#20140a', 1.2, .5); q = vara(-2.9, .75, .104, w, .104, .014, 4); a, l = NEG(), lavrado(); T = '#1f5a6e'
    def cab():
        varre(curva([(-.62, 0, 1.18), (-.66, 0, .66), (-.54, 0, .26), (0, 0, .02), (.54, 0, .26), (.66, 0, .66), (.62, 0, 1.18)], 120), lambda t: (.085 + .030 * math.exp(-((t - .5) / .1) ** 2), .072 + .016 * math.exp(-((t - .5) / .1) ** 2)), a, sup=3.2, ang=35); varre([(0, 0, z) for z in np.linspace(-.05, 1.62, 30)], lambda t: (.090 - .018 * t, .078 - .014 * t), a, sup=3.2, ang=35, cima=(0, 1, 0)); esfera((0, 0, .06), .185, l, 40, (1, .85, .9)); esfera((0, -.135, .06), .080, gema('#1f86b0', .35), 24, (1, .6, 1))
        for x, z in ((0, 1.50), (-.62, 1.05), (.62, 1.05)):
            y = cena(); lam([(0, -.055, .055, 1), (.06, -.07, .07, 1), (.07, -.27, .27, .9), (.20, -.20, .20, 1), (.98, -.004, .004, .12)], FIO(), .085, .24, (), quilha=.9, n=90, mossas=.002); torno([(.05, -.10), (.105, -.09), (.115, -.04), (.105, .01), (.05, .02)], l, 30); move(y, (x, 0, z))
        for s in (-1, 1): asa((s * .10, 0, -.06), (s * .75, 0, -.8), .34, .075, l, .06, s * .12)
    parte(cab, (0, 0, 1.36), 1.02); alvado(.44, 1.36, .104, .098, a, 0, (0, .12)); borla(.40, .125, T, l, .55); punho_h(q, -1.45, -.50, -2.9, .75, couro('#1d4a5a'), l, .104, .11, .016); conto(-2.82, .104, l, .48)
@item('foice', rot=20, giro=16, inc=-6)
def _():
    lam([(.05, -.075, .075, 1), (.5, -.10, .13, 1), (1.6, -.11, .30, .95), (3.0, -.11, .40, .9), (4.2, -.09, .32, .75), (5.4, -.004, .004, .15)], aco_l('#c2c8d2', '#f4f7fb', .22, grava='#d09a3a'), .070, .24, ((-.62, .14, .4, 4.3),), cam=[(0, 0, .05), (-.16, 0, .75), (.10, 0, 1.66), (.94, 0, 2.10), (1.76, 0, 1.68), (2.04, 0, .84)], um_fio=True, mossas=.003, n=220, grava=(.6, 2.2)); f, l = NEG(), lavrado(); torno([(.08, .30), (.112, .28), (.132, .10), (.150, -.02), (.165, -.06), (.14, -.10)], f, 40, ang=60); m = MAD_(); w = PchipInterpolator([0, .04, .12, .40, .62, .85, 1], [.10, .175, .178, .122, .142, .138, .130]); q = pau([(0, 0, -1.62), (0, 0, -.8), (0, 0, -.02)], lambda t, a: w(t) * (1 + .010 * np.sin(a * 3 + t * 20)), m, 48, 160)[1]; enrola(q, .22, .74, couro('#6a2e18'), .11, .016); [anel(z, r, .07, l, .032) for z, r in ((-1.28, .155), (-.40, .145))]; [rebite((0, -.135, z), .032, l) for z in (-.17, -.28)]
@item('picareta', rot=30, giro=16, inc=-4)
def _():
    f, m = forja('#5c626c', '#dfe5ee'), madeira('#a06e3a', '#3c220e', 1.2, .5); cabo_m(-1.75, 1.02, .115, .135, m, .84, curv=.01); P = np.array(curva([(-1.42, 0, .30), (-.92, 0, .76), (-.32, 0, .96), (.32, 0, .96), (.88, 0, .78), (1.30, 0, .42)], 130)); sec = lambda u: (float(np.interp(u, [0, .04, .30, .42, .58, .75, .96, 1], [.010, .050, .135, .185, .185, .130, .085, .030])), float(np.interp(u, [0, .04, .30, .42, .58, .75, .94, 1], [.010, .050, .120, .185, .185, .120, .235, .245]))); varre(P, sec, f, sup=5, ang=35); torno([(.15, -.34), (.200, -.32), (.212, 0), (.200, .24), (.15, .26)], f, 8, ang=20, achata=.95, tampas=False); poe(ob(), (0, 0, .92)); [rebite((0, -.195, z), .032, latao()) for z in (.68, .80)]; torno([(0, 0), (.125, 0), (.118, .06), (0, .068)], m, 24, achata=.85); poe(ob(), (0, 0, 1.12)); e = couro('#5a2a14'); [tubo(np.array(helice(-1.45 + k * .072, -1.38 + k * .072, .137, 1, n=60)), [(.040, .014)] * 60, e, 8) for k in range(9)]
# ================================================================ escudo e armaduras
@item('escudo-de-corpo', rot=0, giro=0, inc=0)
def _():
    F = 'M-.86,1.52 C-.55,1.72 -.25,1.80 0,1.80 C.25,1.80 .55,1.72 .86,1.52 L.90,-.70 C.84,-1.25 .48,-1.60 0,-1.88 C-.48,-1.60 -.84,-1.25 -.90,-.70Z'; y = lambda x, z: .42 * x * x + .03 * z * z; P = Polygon(traco(F)[0]); f, l = metal('#a2a8b4', .27, gasto=.7), lavrado('#eab04a'); X = np.linspace(-.92, .92, 7); g = np.random.default_rng(2)
    for i in range(6): q = P.intersection(shapely.geometry.box(X[i] + .004, -2, X[i + 1] - .004, 2)); k = g.uniform(-.006, .006); chapa(np.array(q.exterior.coords), lambda d, u, z, k=k: .05 + k + min(d, .018) * .9, tinta_m(('#1f4a86', '#e6d8b4')[i in (2, 3)], .42, .9), y=y, passo=.05)
    aro_e(P.buffer(-.055).exterior, y, .100, f, .085); aro_e(P.buffer(-.165).exterior, y, .020, l, .062, esp=.014); cravos_l(P.buffer(-.055).exterior, y, 32, .036, l, .115)
    # torre de ouro no meio, com losangos
    c = lambda d, e=.05, w=.05: chapa(traco(d)[0], lambda a, x, z: .050 + e * min(1, a / w) + 0 * x, l, y=lambda x, z: y(x, z) - .012, passo=.05, niveis=(.012, .03, .05, .08))
    c('M-.21,-.52 L.21,-.52 L.17,-.36 L.15,.30 L.24,.40 L.24,.74 L.13,.74 L.13,.62 L.06,.62 L.06,.74 L-.06,.74 L-.06,.62 L-.13,.62 L-.13,.74 L-.24,.74 L-.24,.40 L-.15,.30 L-.17,-.36Z')
    [c(f'M0,{z + .20} L.13,{z} L0,{z - .20} L-.13,{z}Z', .06, .10) for z in (1.16, -.96)]; n = liso('#10141c', .8); [chapa(traco(d)[0], lambda a, x, z: .106, n, y=lambda x, z: y(x, z) - .012, passo=.05) for d in ('M-.05,-.50 L.05,-.50 L.05,-.30 C.05,-.22 -.05,-.22 -.05,-.30Z', 'M-.026,.02 L.026,.02 L.026,.20 L-.026,.20Z')]; gira_tudo(0, 26, 4)
@item('couro-batido', 0, 18, 4)
def _():
    li = LINHO('#d8c8a0', esc=8, escuro='#4a3a22'); R = Roupa(li, barra=.68, mangas=.72, boca=.062, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#8a744a')); R.fim(); c1, c2 = couro_f('#2f4a36'), couro_f('#1b2c20'); fe, la = metal_f('#e4e6ea', .20, gasto=.35), metal_f('#e6b04c', .22, sujo='#4a240c')
    J = Roupa(c1, barra=.86, folga=.032, sem_mangas=True, rigida=True, gola=(.098, .110, -.05), saia=(.210, .18, .255, .225), aperta=0, cintura=1.04); J.vivo(.0062, la); P, N, U, r = J.fileiras(.046, .046, l0=.026, l1=.58, fora=.005); k = (J.v.shape[0] > 0) & ~((abs(P[:, 0]) < .022) & (P[:, 1] < 0)); o = poe(torno([(0, 0), (.0096, 0), (.0088, .0038), (.0052, .0074), (0, .0086)], fe, 16, ang=60), rot=(90, 0, 0)); semeia(o, P[k], N[k], U[k])
    for s in (-1, 1): tubo(J.linha([(s * .016, .88), (s * .016, 1.34)], .004, 60), .0036, la, 8)
    J.fim(.006)
    for z in (1.28, 1.19, .97): fecho(J.p(0, z, .009), .080, .015, c2, la)
    for s in (-1, 1):
        for q in ombreira(s, c1, la, 3, r=.096, comp=.088, passo=.048, vivo=la, ang=1.85): cravos_em(q, 8, range(6, 52, 9), .0080, fe, .005)
    cinto3(J.T, 1.05, .046, couro_f('#5a2a14'), la, folga=.010, ponta=.13)
@item('gibao-de-peles', 0, 20, 4)
def _():
    li = LINHO('#7a2c22', esc=8, escuro='#1c0806'); R = Roupa(li, barra=.70, mangas=.46, boca=.078, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#d0a050')); R.fim(); cc = foto('scuba_suede', '#8e5228', esc=2.5, veludo=.3, rug=.85, uv='caixa'); J = Roupa(cc, barra=.84, folga=.032, sem_mangas=True, rigida=True, gola=(.098, .112, -.05), saia=(.210, .18, .262, .232), aperta=0, cintura=1.04); J.o['fica'] = 1; co = corda_m('#ecd8a4'); la = metal_f('#e0a848', .24, sujo='#3a1c08')
    # remendos: costuras grossas em X atravessando o couro
    for L in ([(-.030, 1.20), (-.10, 1.17), (-.17, 1.22)], [(.030, 1.15), (.10, 1.19), (.17, 1.14)], [(-.035, .97), (-.11, .94), (-.20, .98)], [(.035, .95), (.12, .985), (.20, .93)], [(-.115, 1.165), (-.095, 1.02)]):
        c = J.linha(L, .0050, 60); T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; tubo(c, .0014, couro_f('#3a1c0c'), 6); w = np.cross(T, [0, -1, 0]); [tubo(np.array([c[i] - w[i] * .0085 + T[i] * s * .005, c[i] + [0, -.0035, 0], c[i] + w[i] * .0085 - T[i] * s * .005]), .0016, co, 6) for i in range(3, 58, 5) for s in (-1, 1)]
    pe = pelo_m('#5a3216', '#c89058', .45); P, N = J.sorteia(26000, lambda v, b, m: (v[:, 2] < .885) | ((np.abs(v[:, 0]) < .040) & (np.abs(v[:, 0]) > .010) & (v[:, 1] < 0))); k = P[:, 2] < 1.36; pelagem(P[k], N[k], .040, .0011, pe, cai_=.7, tufo=.6, var=.4)
    cl = pelo_m('#a8927a', '#f6ecd8', .4); X = np.random.default_rng(4); n = 40000; f = X.uniform(-np.pi, np.pi, n); s = X.random(n) ** .8; rx, ry = .100 + .135 * s, .112 + .075 * s; top = 1.415 - .10 * s ** 1.5 - .03 * np.clip(-np.sin(f), 0, 1); Pm = np.stack([rx * np.cos(f), -.040 + ry * np.sin(f), top], 1); Nm = np.stack([np.cos(f) * s * .6, np.sin(f) * s * .6, 1 - .4 * s], 1); pe2 = np.stack([np.cos(f), np.sin(f) * .7, -.8 + 0 * f], 1); ab = np.abs((f + np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) > .22; pelagem(Pm[ab], Nm[ab], .062, .0012, cl, pent=pe2[ab], cai_=.72, tufo=.6, var=.4)
    a_ = np.linspace(0, 2 * np.pi, 100, endpoint=False); A = [np.stack([(.100 + .125 * t) * np.cos(a_), -.040 + (.112 + .066 * t) * np.sin(a_), 1.408 - .10 * t ** 1.5 - .03 * np.clip(-np.sin(a_), 0, 1)], 1) for t in np.linspace(0, 1, 9)]; loft(A, couro_f('#8a6a4c'), tampas=False); lacos(J, lambda z: .018, 1.27, 1.09, co, 4, .0034, osso('#efe2c0')); J.fim(.006); cinto3(J.T, 1.045, .050, couro_f('#5a2a14'), la, folga=.014, ponta=.14)
@item('cota-de-malha', 0, 18, 4)
def _():
    ga = LINHO('#2a4a80', esc=8, escuro='#0a1224', uv='caixa'); fe, la = metal_f('#c0c4cc', .26, gasto=.6, sorte=.18), metal_f('#e6b04c', .22, sujo='#4a240c'); R = Roupa(ga, barra=.56, mangas=.80, boca=.075, folga=.020, aperta=.55, dobra=.10, massa=.6, saia=(.215, .185, .28, .25), pregas=(.05, 9), gola=(.092, .102, -.052)); malha_f(R, fe, .0104, ((0, 9.), (1, .50), (-1, .50)), corte=lambda P: P[:, 2] > .640); malha_f(R, la, .0104, ((0, 9.),), corte=lambda P: (P[:, 2] <= .640) & (P[:, 2] > .605))
    C = Coifa(ga, R); P, N, U, j = C.fileiras(.0104 * 1.24, .0104 * 1.62, l0=.0104, fora=.0030, c=(0, -.045)); k = cKDTree(C.V).query(P)[0] < .0140; P, N, U, j = P[k], N[k], U[k], j[k]; semeia(elo(.0104, fe), P, N, U, inc=np.where(j % 2 == 0, .42, -.42)); C.fim(.002); elipsoide_((0, -.030, 1.590), (.088, .100, .130), liso('#060404', 1.0)); R.fim(.002); cinto3(R.T, 1.04, .046, couro_f('#5a2a14'), la, folga=.010, ponta=.17); C.vivo(.0072, couro_f('#6a3418'), lambda c, i: c[2] > 1.45)
@item('cota-de-malha-parcial', 0, 20, 4)
def _():
    ga = LINHO('#8a2024', esc=8, escuro='#1c0406', uv='caixa'); fe, la = metal_f('#c0c4cc', .26, gasto=.6, sorte=.18), metal_f('#e6b04c', .22, sujo='#4a240c'); R = Roupa(ga, barra=.70, mangas=.60, boca=.078, folga=.020, aperta=.55, dobra=.10, massa=.6, saia=(.210, .18, .255, .225)); R.vivo(.0036, LINHO('#d8a848')); malha_f(R, fe, .0104, ((0, 9.), (1, .40), (-1, .40)), corte=lambda P: P[:, 2] > .832); malha_f(R, la, .0104, ((0, 9.),), corte=lambda P: (P[:, 2] <= .832) & (P[:, 2] > .790)); c = couro_f('#5a2a14'); R.gola(c, .040, fora=.013, grosso=.005); R.fim(.002); cinto3(R.T, 1.04, .046, c, la, folga=.012, ponta=.15)
@item('armadura-de-talas', 0, 20, 3)
def _():
    met = metal_f('#e6b04c', .22, sujo='#4a240c'); ac = metal_f('#c4c9d3', .21, gasto=.5, sorte=.14); c1, c2 = couro_f('#6a2418'), couro_f('#3c120c'); li = LINHO('#2c5a5e', esc=8, escuro='#0a1a1c'); R = Roupa(li, barra=.70, mangas=.70, boca=.062, folga=.014, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0030, LINHO('#d0a448')); R.fim()
    J = Roupa(c1, barra=.76, folga=.032, mangas=.62, boca=.070, rigida=True, gola=(.100, .112, -.05), saia=(.210, .18, .268, .238), aperta=0, cintura=1.04); J.vivo(.0056, met); talas(J, ac, met, .024, .235, 24, .0212); talas(J, ac, met, .315, .555, 23, .0208, so=lambda p: abs(p[0]) < .165); [talas(J, ac, met, .015, .165, 9, .0208, lado=s) for s in (-1, 1)]; J.fim(.004); [ombreira(s, ac, met, 3, r=.102, comp=.068, passo=.038, vivo=met, ang=1.75) for s in (-1, 1)]; cinto3(J.T, 1.045, .050, couro_f('#5a2a14'), met, folga=.012, ponta=.14); gorjal(ac, met, 2)
# ================================================================ mundanos
from mundanos3d import trancada, corrente, corda_m, A40, girar
@item('estrepes', 0, 0, 0)
def _():
    f, a = metal('#6a707c', .28, gasto=.7), aco_l('#c2c8d2', '#f4f7fb', .22); T = np.array([(1, 1, 1), (-1, -1, 1), (-1, 1, -1), (1, -1, -1)]) / 3 ** .5
    for p, r, k in (((-.74, .30, .30), (12, 8, 20), .86), ((.76, .35, .16), (-8, 14, 70), .88), ((.02, -.42, -.44), (4, -6, 44), 1.05)):
        x = cena(); esfera((0, 0, 0), .24, f, 40)
        for d in T:
            y = cena(); torno([(.10, .17), (.150, .19), (.165, .25), (.150, .31), (.115, .34)], f, 32, ang=40); torno([(.115, .30), (.150, .38), (.118, .62), (.004, 1.16)], a, 6, ang=15); move(y, (0, 0, 0), girar(None, d))
        move(x, p, r, k)
    gira_tudo(0, 8, 10)
@item('arpeu', 0, 18, 10)
def _():
    f, c = forja('#5c626c', '#dfe5ee'), corda_m('#c8a064'); torno([(0, -1.10), (.10, -1.10), (.165, -1.00), (.17, -.84), (.115, -.70), (.105, .55), (.15, .62), (.155, .72), (.12, .78), (.11, .92), (.14, 1.0), (0, 1.04)], f, 36, suave=2); tubo(np.stack([.19 * np.cos(A40), 0 * A40, 1.18 + .19 * np.sin(A40)], 1), .058, f, 14, True)
    for a in (25, 115, 205, 295):
        x = cena(); C = np.array(curva([(.05, 0, -.92), (.30, 0, -1.22), (.72, 0, -1.22), (1.04, 0, -.86), (1.10, 0, -.36)], 80)); varre(C, lambda u: (.092 * (1 - .22 * u), .080 * (1 - .22 * u)), f, sup=4); D = C[-1] - C[-5]; D /= np.linalg.norm(D); y = cena(); lam([(0, -.13, .13, 1), (.05, -.19, .19, 1), (.46, -.004, .004, .2)], aco_l('#c2c8d2', '#f4f7fb', .22), .09, .3, (), quilha=.7, n=24, m=21); move(y, C[-1] - D * .02, girar(None, D)); move(x, rot=(0, 0, a))
    # corda enrolada na haste, com a ponta solta
    for r, z0, z1, n in ((.185, -.55, .52, 8.5), (.275, -.40, .36, 5.5)): w = np.linspace(0, n * 2 * np.pi, int(n * 70)); trancada(np.stack([r * np.cos(w), r * np.sin(w), z0 + (z1 - z0) * w / w[-1] + .025 * np.sin(w * 1.3)], 1), .070, c, .28)
    trancada(np.array(curva([(.0, .0, 1.16), (.02, -.14, 1.22), (.14, -.20, 1.40), (.50, -.10, 1.36), (.62, -.10, .86), (.38, -.24, .44), (.22, -.24, .30)], 170)), .066, c, .27); w = np.linspace(0, 6 * np.pi, 160); trancada(np.stack([.105 * np.cos(w) + .10, .105 * np.sin(w) - .18, np.linspace(1.26, 1.44, 160)], 1), .040, c, .16)
@item('pe-de-cabra', 38, 20, -6)
def _():
    f = forja('#565c66', '#e4eaf2'); C = np.array(curva([(0, 0, -1.55), (0, 0, -.4), (0, 0, .95), (.06, 0, 1.45), (.36, 0, 1.68), (.70, 0, 1.50), (.80, 0, 1.18)], 170)); sec = lambda u: (float(np.interp(u, [0, .06, .80, .92, 1], [.115, .115, .115, .10, .030])), float(np.interp(u, [0, .06, .80, .92, 1], [.115, .115, .115, .15, .20]))); varre(C, sec, f, sup=6, ang=30)
    ferro_de('M-.10,.10 L.10,.10 C.12,-.10 .17,-.28 .235,-.58 L.075,-.62 L.0,-.26 L-.075,-.62 L-.235,-.58 C-.17,-.28 -.12,-.10 -.10,.10Z', f, .105, .10, None, .0); poe(ob(), (0, 0, -1.58), (0, 0, 8)); e = tinta_m('#8a2420', .5); q = pau([(0, 0, -1.02), (0, 0, -.2), (0, 0, .55)], lambda t, a: .128 + .010 * np.sin(np.pi * t), e, 40, 60)
    [torno([(.10, z - .05), (.148, z - .045), (.152, z), (.148, z + .045), (.10, z + .05)], f, 36) for z in (-1.02, .55)]
@item('corrente', 0, 0, 0)
def _():
    t = np.linspace(0, 1, 460); a = t * 2 * np.pi * 1.62 + .5; r = 1.10 - .40 * t; P = np.stack([r * np.cos(a), -.10 * np.sin(a * 2.3) - .42 * t, .95 * r * np.sin(a) + .05 * np.sin(a * 3.1)], 1); P = np.vstack([np.array(curva([(1.95, .1, -.78), (1.55, .05, -1.02), (1.10, .05, -.50), tuple(P[0])], 80))[:-1], P]); f = forja('#7a808a', '#eef2f8'); corrente(P, .185, f, .36, 1.42); gira_tudo(0, 10, -34)
