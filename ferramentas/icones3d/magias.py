"""Ícones das magias: uma cena 3D pequena diante de uma placa de pedra do elemento, iluminada pela própria magia.
   python magias.py <pasta> <tamanho> [ids…]. O quadro vai de -1 a 1 em X e Z; a placa fica em y = .55."""
import sys, os, time, traceback, unicodedata, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
from armas import nipo, punho_fechado, pele_, traco, I as ARMAS_
from vestes import Sup, tronco, manga, bota, mao_aberta, cp_
from coisas import chama, move, cena, trancada, coracao, livro
M = {}
idm = lambda n: re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', n).encode('ascii', 'ignore').decode().lower()).strip('-')
def magia(nome, elem):
    def d(f): M[idm(nome)] = (f, nome, elem); return f
    return d
PED = {'Fogo': ('#4a2018', '#0e0403'), 'Água': ('#284a66', '#060f18'), 'Sangue': ('#4a1c22', '#0c0204'), 'Terra': ('#6b5236', '#1a0e06'), 'Trevas': ('#372450', '#08040e'), 'Luz': ('#8a7038', '#241804'), 'Ar': ('#3c6664', '#081614'), 'Eletricidade': ('#2c3078', '#06061a'), 'Vários': ('#4a4450', '#0c0a10'), 'Eq': ('#4c4668', '#0c0a18')}
LUZ = {'Fogo': '#ff7a20', 'Água': '#60c8ff', 'Sangue': '#ff2838', 'Terra': '#ffb060', 'Trevas': '#a040ff', 'Luz': '#ffe070', 'Ar': '#90ffe8', 'Eletricidade': '#8a90ff', 'Vários': '#ffffff', 'Eq': '#d0b0ff'}
def placa(el):
    c, e = PED[el]; n = No('placa'); v = n.mapa(); g = n.ruido(1.5, 12, .5, v, .66); f = n.ruido(9, 8, .3, v, .6); r = n.rampa(n('TexVoronoi', 0, dict(feature='DISTANCE_TO_EDGE'), Vector=n.mist(.12, v, n('TexNoise', 1, Scale=2.5, Vector=v)), Scale=1.6), (.0, 0.0), (.035, 1.0)); q = srgb(c)
    b = n.rampa(g, (.30, tuple(x * .35 for x in q)), (.55, q), (.8, tuple(min(1, x * 1.7) for x in q))); b = n.mist(n.conta('MULTIPLY', n.conta('SUBTRACT', 1.0, r), .85), b, srgb(e)); b = n.mist(n.conta('MULTIPLY', f, .5), b, srgb(e))
    m = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.62, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', r, .5), n.conta('ADD', g, n.conta('MULTIPLY', f, .35))), .9, .12))); o = caixa((0, .75, 0), (3.2, .3, 3.2), m); o['fora'] = 1; return o
def brilho(p, cor, e=30, r=.08): l = bpy.data.lights.new('b', 'POINT'); l.energy = e; l.color = srgb(cor); l.shadow_soft_size = r; o = bpy.data.objects.new('b', l); o.location = p; bpy.context.collection.objects.link(o); return o
def foto(arq, tam, am):
    s = bpy.context.scene; cam = bpy.data.cameras.new('C'); cam.lens = 85; cam.sensor_width = 36; O = bpy.data.objects.new('C', cam); s.collection.objects.link(O); s.camera = O; O.rotation_euler = (math.pi / 2, 0, 0); O.location = (0, -1.0 / (18 / 85) , 0)
    ceu(.55); lampada((-2.2, -2.8, 3.0), (0, .3, 0), 85, 1.0, (1, .95, .88)); lampada((2.4, -.6, .4), (0, .2, 0), 25, .8, (.75, .85, 1)); s.render.film_transparent = False; s.cycles.samples = am; s.render.resolution_x = s.render.resolution_y = tam; s.render.filepath = arq; bpy.ops.render.render(write_still=True); revela(arq)
def revela(arq):
    """Halo de luz nas partes acesas, sombra nos cantos e um pouco de contraste."""
    from PIL import Image; from scipy.ndimage import gaussian_filter as G
    a = np.asarray(Image.open(arq).convert('RGB')).astype(np.float32) / 255; l = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); n = a.shape[0]; mx = l.max(2, keepdims=True); mn = l.min(2, keepdims=True); k = np.clip((mx - .42) / .5, 0, 1); q = l * k
    h = sum(G(q, (n * s, n * s, 0)) * w for s, w in ((.008, .35), (.025, .40), (.07, .55))); l = l + h * .85; y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; l *= (1 - .55 * np.clip((np.maximum(abs(x), abs(y)) ** 4 + (x * x + y * y) * .22), 0, 1))[..., None]
    l = l / (1 + .10 * l); s = np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-6) ** (1 / 2.4) - .055); s = np.clip(s, 0, 1); s = s + .22 * (s * s * (3 - 2 * s) - s); m = s.mean(2, keepdims=True); s = m + (s - m) * 1.10; Image.fromarray((np.clip(s, 0, 1) * 255 + .5).astype(np.uint8)).save(arq)

# ---------------------------------------------------------------- matéria
@guarda
def gelo(cor='#a8dcff', luz=.10):
    n = No('gelo'); c = srgb(cor); fr = n('LayerWeight', 1, Blend=.35); g = n.ruido(4, 6, .8, n.mapa()); b = n.rampa(n.conta('ADD', n.conta('MULTIPLY', fr, .8), n.conta('MULTIPLY', g, .35)), (.15, tuple(x * .45 for x in c)), (.7, c), (1.0, (1, 1, 1)))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.10, IOR=1.31, Transmission_Weight=.35, Emission_Color=b, Emission_Strength=luz, Coat_Weight=.5, Coat_Roughness=.05, Normal=n.relevo(g, .25, .05)))
sangue = lambda luz=.10: liquido('#a80414', luz, '#e0202a')
en = lambda cor, f=4.0, nuc='#ffffff': brasa(cor, f, nuc)
TRV, TR2 = '#8a20ff', '#d090ff'
rochoso = lambda cor='#8a7258', e='#20140a': pedra(cor, e, 1.3, .8)
def cristal(a, b, r, m, lados=6, cinta=.62):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); o = torno([(0.002, 0), (r * .8, L * .10), (r, L * cinta * .6), (r * .92, L * cinta), (0.002, L)], m, lados, ang=8); o.data.transform(Matrix.Translation(a) @ Vector((0, 0, 1)).rotation_difference(Vector(b - a)).to_matrix().to_4x4()); return o
def rocha(c, r, m, sem=0, esc=(1, 1, 1), corte=5):
    g = np.random.default_rng(sem); d = g.normal(size=(corte * 3, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; h = g.uniform(.72, .95, len(d)); o = esfera((0, 0, 0), 1, m, 44); deforma(o, lambda v: v * np.minimum(1, (h / np.maximum(v @ d.T, 1e-3)).min(1))[:, None]); poe(o, c, (g.uniform(0, 360), g.uniform(0, 360), 0), [r * e for e in esc]); o.data.set_sharp_from_angle(angle=math.radians(16)); return o
def gota(c, r, m, ang=0, along=1.9): o = torno([(0, -1), (.62, -.80), (.95, -.25), (.86, .25), (.45, .9), (.16, along * .75), (.002, along)], m, 32, suave=5); return poe(o, c, (0, ang, 0), r)
def raio(a, b, m, r=.03, tor=.16, seg=9, ramos=3, sem=1, fim_=.25):
    g = np.random.default_rng(sem); a, b = np.array(a, float), np.array(b, float); t = np.linspace(0, 1, seg + 1); d = b - a; L = np.linalg.norm(d); p = np.cross(d / L, [0, 1, 0]); P = a + d * t[:, None] + p * (g.uniform(-1, 1, seg + 1) * tor * L * np.sin(t * np.pi) ** .5)[:, None] + np.array([0, 1, 0]) * (g.uniform(-.3, .3, seg + 1) * tor * L)[:, None]; P[0], P[-1] = a, b
    Q = np.vstack([np.linspace(P[i], P[i + 1], 5)[:-1] for i in range(seg)] + [P[-1:]]); tubo(Q, r * (1 - (1 - fim_) * np.linspace(0, 1, len(Q))), m, 8)
    for k in g.choice(np.arange(2, seg), min(ramos, seg - 2), False): e = P[k] + d / L * L * g.uniform(.12, .28) + p * g.choice([-1, 1]) * L * g.uniform(.12, .26); raio(P[k], e, m, r * .55, .22, 4, 0, sem + int(k) + 7, .1)
def anel_(c, r, g, m, ex=1.0, ez=1.0, rot=(0, 0, 0), ond=0.0, k=9): a = np.linspace(0, 2 * np.pi, 140, endpoint=False); q = r * (1 + ond * np.sin(a * k)); return poe(tubo(np.stack([q * np.cos(a) * ex, 0 * a, q * np.sin(a) * ez], 1), g * (1 + 2.2 * ond * np.sin(a * k * 2)), m, 12, True), c, rot)
def portal(c, r, ex=.72, rot=(0, 0, 0), cor=TRV, claro=TR2, f=4.0, gira_=1, fundo='#0a0214'):
    """Portal de trevas: boca escura, redemoinho e borda de energia."""
    o0 = cena(); d = torno([(0, 0), (r * .98, 0), (r * .98, .01)], liso(fundo, .35), 80); poe(d, (0, .03, 0), (90, 0, 0)); e = en(cor, f * .55, claro)
    for k in range(6): t = np.linspace(0, 1, 60); a = k * 2 * np.pi / 6 + gira_ * t * 3.6; q = r * (.96 - .86 * t); tubo(np.stack([q * np.cos(a), -.01 - .02 * np.sin(t * 3.1), q * np.sin(a)], 1), r * (.050 * (1 - t) ** .8 + .005), e, 8)
    anel_((0, 0, 0), r, r * .085, en(cor, f, claro), ond=.035, k=11); anel_((0, .01, 0), r * 1.10, r * .03, en(cor, f * .5, cor), ond=.05, k=7); [poe(o, esc=(ex, 1, 1)) for o in bpy.context.scene.objects if o not in o0]; move(o0, c, rot)
def espiral(c, r0, r1, z0, z1, voltas, g, m, ey=.6, n=160, fase=0): t = np.linspace(0, 1, n); a = t * voltas * 2 * np.pi + fase; r = r0 + (r1 - r0) * t; return tubo(np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a) * ey, c[2] + z0 + (z1 - z0) * t], 1), g * np.sin(np.clip(np.linspace(.03, .97, n), 0, 1) * np.pi) ** .6, m, 10)
def nevoa(p, m, res=.03, k=.12, rug=.05):
    """Nuvem fofa: bolas unidas e enrugadas."""
    P = np.array(p, float); lo, hi = (P[:, :3] - P[:, 3:]).min(0) - .15, (P[:, :3] + P[:, 3:]).max(0) + .15
    def f(X, Y, Z):
        d = 9 * np.ones_like(X)
        for x, y, z, r in P: d = une(d, np.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) - r, k)
        return d + rug * (np.sin(X * 9 + 2 * np.sin(Z * 7)) * np.sin(Z * 10 + 1.5 * np.sin(Y * 8)) + .5 * np.sin(X * 21) * np.sin(Z * 19 + X * 5))
    return macico(f, tuple(zip(lo, hi)), res, m)
@guarda
def fumo(cor='#dfe8f0', luz=.15, alfa=1.0):
    n = No('fumo'); c = srgb(cor); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.4), (.2, 1.0), (.95, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .7), c, tuple(x * .35 for x in c)); p = n('BsdfPrincipled', Base_Color=b, Roughness=1.0, Emission_Color=b, Emission_Strength=luz, Subsurface_Weight=.3)
    if alfa < 1: fr = n('LayerWeight', 1, Blend=.4); tr = n('BsdfTransparent'); mx = n('MixShader', Fac=n.rampa(fr, (.2, 1 - alfa), (.95, 1.0))); n.t.links.new(p, n.u.inputs[1]); n.t.links.new(tr, n.u.inputs[2]); p = mx
    return n.fim(p)
def seta(cam, r, m, ponta_=.22, asa=2.6):
    P = np.array(cam, float); T = P[-1] - P[-3]; T /= np.linalg.norm(T); tubo(P, r * np.linspace(.45, 1, len(P)), m, 14); o = torno([(r * .9, 0), (r * asa, -.03), (.002, ponta_)], m, 24); o.data.transform(Matrix.Translation(P[-1]) @ Vector((0, 0, 1)).rotation_difference(Vector(T)).to_matrix().to_4x4()); return o
def estrela(c, r, m, n=8, fina=.16, y=.05, gira_=0):
    P = []; [P.append((r * (1 if i % 2 == 0 else fina) * (1 if i % 4 == 0 else (.62 if i % 2 == 0 else 1)) * math.sin(i * math.pi / n), r * (1 if i % 2 == 0 else fina) * (1 if i % 4 == 0 else (.62 if i % 2 == 0 else 1)) * math.cos(i * math.pi / n))) for i in range(2 * n)]; return poe(chapa(P, lambda d, x, z: .004 + y * min(1, d / (r * .12)), m, niveis=(r * .03, r * .06), passo=r * .2), c, (0, gira_, 0))
def fagulhas(n, m, cx=(-.9, .9), cz=(-.9, .9), r=(.008, .022), y=-.2, sem=3): g = np.random.default_rng(sem); [esfera((g.uniform(*cx), g.uniform(y - .1, .3), g.uniform(*cz)), g.uniform(*r), m, 8) for _ in range(n)]
def flechada(mh, mp, md=None, comp=1.7, r=.05, p0=(-.72, -.1, -.72), ang=45, larg=.24):
    """Flecha grande atravessando o quadro."""
    o0 = cena(); haste(0, comp, r, mh, torto=.006); k = r * 4.6; lamina([(comp - .02, -r, r, 1), (comp + .05, -k, k, 1), (comp + .14, -k * .7, k * .7, 1), (comp + .55, -.004, .004, .1)], mp, .07, 'losango', n=30)
    if md: [poe(pena(.06, .55, larg, md), rot=(0, 0, a)) for a in (20, 140, 260)]
    move(o0, p0, (0, ang, 0))
FOGO = ('#ff3a08', '#ff9a18', '#fff2b0'); ROXO = ('#5a0ad0', '#a030ff', '#f0c8ff'); AZUL = ('#1048ff', '#30a0ff', '#e0f8ff'); VERM = ('#a00418', '#ff2030', '#ffc0a0'); BRANCO = ('#50c8b8', '#a8fff0', '#ffffff')
def chao_rachado(m, luz_, pts, larg=.10, z=-.45, inc=62, prof=.2):
    """Chão de pedra visto de cima, partido por uma fenda em ziguezague."""
    P = LineString(pts); bg = shapely.geometry.box(-1.5, -1.3, 1.5, 1.3); f = P.buffer(larg, join_style=2, cap_style=2); r = bg.difference(f); o0 = cena(); g = np.random.default_rng(2)
    for q in getattr(r, 'geoms', [r]): chapa(np.array(q.exterior.coords), lambda d, x, y: .10 + min(d, .06) * .8 + .05 * math.sin(x * 9 + y * 4) * math.sin(y * 11), m, passo=.10, y=lambda x, y: g.uniform(-.015, .015), ang=20)
    c = chapa(np.array(P.buffer(larg * 1.6).exterior.coords), lambda d, x, y: .01, luz_, y=.10); move(o0, (0, .0, z), (-inc, 0, 0))

# ================================================================ ÁGUA E SANGUE
@magia('Absorção Sanguínea', 'Sangue')
def _():
    m = sangue(.18); gota((0, -.25, -.22), .42, m); esfera((-.15, -.60, -.30), .05, liso('#ff9a9a', .1, emite=.6), 12, (1, .4, 1.8))
    for k, (a, s) in enumerate(((.3, 1), (2.4, 1), (4.5, 1))): t = np.linspace(0, 1, 90); q = .98 - .60 * t; w = a + t * 3.4; tubo(np.stack([q * np.cos(w), -.05 - .15 * t, -.10 + q * np.sin(w)], 1), .012 + .062 * np.sin(np.linspace(.1, 3.0, 90)) ** 1.2, m, 12); esfera((q[0] * math.cos(w[0] - .12), 0, -.10 + q[0] * math.sin(w[0] - .12)), .045, m, 14)
    brilho((0, -.1, .1), '#ff2030', 12)
@magia('Bênção de Aqua', 'Água')
def _():
    m = liquido('#1070d8', .35, '#90e8ff'); gota((0, -.25, -.12), .40, m); poe(coracao(.26, .03, en('#c8f4ff', 1.6)), (0, -.68, -.18)); anel_((0, .1, -.10), .74, .030, en('#50c0ff', 3.0), ond=.02, k=8); [gota((.74 * math.cos(a), .05, -.10 + .74 * math.sin(a)), .075, m, 90 - math.degrees(a)) for a in np.linspace(0, 2 * np.pi, 9)[:-1] + .39]; fagulhas(14, en('#c0f0ff', 3), y=-.3)
    brilho((0, .2, 0), '#60c0ff', 18)
@magia('Cacos de Gelo', 'Água')
def _():
    m = gelo(); [cristal((-.85 + .2 * abs(x) * 0 + x * .28, y, -.80 + z), (.05 + x * .62 + .30, y - .25, .30 + z * .3 + d), r, m) for x, z, d, r, y in ((-.9, .25, .55, .10, .1), (-.2, .05, .52, .145, -.15), (.65, -.05, .10, .12, 0), (1.35, -.10, -.42, .085, .1), (-1.0, .75, .62, .06, .2))]; fagulhas(26, gelo('#e0f6ff', .5), r=(.010, .032)); brilho((-.3, -.5, -.3), '#80d0ff', 14)
@magia('Chão Escorregadio', 'Água')
def _():
    m = gelo('#9cd8f8', .12); o = chapa(traco('M-.98,-.1 C-.9,.35 -.5,.30 -.3,.48 C0,.60 .4,.42 .7,.44 C1.0,.35 1.0,0 .92,-.2 C.8,-.5 .4,-.42 .1,-.55 C-.3,-.62 -.9,-.5 -.98,-.1Z')[0], lambda d, x, z: .03 + min(d, .05) * .6, m); poe(o, (0, -.10, -.55), (-62, 0, 0)); o0 = cena(); bota(0, 80); move(o0, (.12, -.15, .12), (0, 24, 0), .56)
    [tubo(curva([(-.90 + .1 * i, -.55 + .1 * i, -.40 - .13 * i), (-.45, -.5 + .1 * i, -.34 - .14 * i), (.05, -.45 + .1 * i, -.36 - .13 * i)], 20), .014 * np.sin(np.linspace(.1, 3.0, 20)), en('#e8fbff', 2.2), 8) for i in range(3)]; [cristal((x, -.15, -.62), (x * 1.1, -.2, -.62 + h), .05, m) for x, h in ((-.85, .34), (-.70, .20), (.80, .36), (.66, .22))]; brilho((-.4, -.5, .3), '#90d8ff', 9)
@magia('Deteriorar Ferimento', 'Sangue')
def _():
    n = pele_(); o = macico(lambda X, Y, Z: np.maximum(elipse(X, Y, Z, (0, .55, 0), (1.5, .55, 1.5)), 0 * X - 9) + .0 - 0 + .16 * np.exp(-((X - .28 * np.sin(Z * 1.6)) / .13) ** 2) * (abs(Z) < 1.2) * np.clip(1.05 - abs(Z), 0, 1), ((-1.2, 1.2), (-.1, .8), (-1.2, 1.2)), .035, n); m = sangue(.10); f = lambda z: .28 * math.sin(z * 1.6)
    z = np.linspace(-.80, .80, 60); tubo(np.stack([.28 * np.sin(z * 1.6), 0 * z + .10, z], 1), .15 * (1 - (z / .85) ** 2) ** .5 + .004, m, 16); g = np.random.default_rng(4)
    for i, q in enumerate(np.linspace(-.62, .62, 11)): a = g.uniform(-.7, .7) + (0 if i % 2 else math.pi); L = g.uniform(.38, .68); cristal((f(q), .05, q), (f(q) + L * math.cos(a), -.45, q + L * math.sin(a) + .06), .075, liquido('#7a0210', .10, '#c81020'), 7, .35)
    [tubo(curva([(x, -.02, z0), (x + .02, -.03, z0 - .2), (x, -.02, z0 - L)], 16), np.linspace(.03, .045, 16), m, 10) for x, z0, L in ((-.02, -.60, .40), (.20, -.1, .55), (-.28, -.2, .42))]
@magia('Estouro Gélido', 'Água')
def _():
    m = gelo('#b8e4ff', .16); g = np.random.default_rng(3); [cristal((.10 * math.cos(a), .10, .10 * math.sin(a)), (L * math.cos(a), g.uniform(-.5, .1), L * math.sin(a)), g.uniform(.07, .125), m) for a, L in zip(np.linspace(0, 2 * np.pi, 15)[:-1] + g.uniform(-.1, .1, 14), np.tile([.98, .66], 7))]; [cristal((0, 0, 0), (.45 * math.cos(a), -.55, .45 * math.sin(a)), .10, m) for a in (.6, 2.3, 4.0, 5.4)]; esfera((0, -.1, 0), .20, en('#a0e4ff', 3.5), 24); fagulhas(30, en('#e0f8ff', 2.5)); brilho((0, -.35, 0), '#80d0ff', 26)
@magia('Flecha de Sangue', 'Sangue')
def _():
    m = sangue(.16); flechada(m, m, None, 1.55); p = lambda t: np.array((-.72 + t * .707, -.1, -.72 + t * .707)); [tubo(helice(.0, 1.5, lambda t: .13 - .05 * t, 3, fase=f), .030 * np.sin(np.linspace(.1, 3.05, 80)), m, 8) and poe(bpy.context.scene.objects[-1], (-.72, -.1, -.72), (0, 45, 0)) for f in (0, 3.14)]
    for t, r in ((.35, .085), (.75, .11), (1.15, .075)): q = p(t); tubo(curva([q, q + [.01, -.02, -.12], q + [0, -.02, -.26 - r]], 14), np.linspace(.045, .018, 14), m, 10); gota(q + [0, -.02, -.34 - r * 1.6], r * .75, m, 0, 1.6)
    [esfera((x, -.1, z), r, m, 14) for x, z, r in ((-.35, .30, .05), (-.55, .05, .035), (.75, .10, .045), (.12, .72, .04), (-.1, .45, .03))]; brilho((.2, -.6, .4), '#ff3040', 9)
@magia('Flecha Gélida', 'Água')
def _():
    m = gelo('#b0e2ff', .16); flechada(gelo('#80c8f0', .10), m, gelo('#d8f2ff', .2), 1.55, .05); g = np.random.default_rng(8)
    for i in range(12): t = .55 + i * .085; q = np.array((-.72 + t * .707, -.1, -.72 + t * .707)); a = g.uniform(0, 6.28); L = g.uniform(.16, .34); cristal(q, q + [L * math.cos(a) - .10, -.15, L * math.sin(a) - .10], .040, m)
    [tubo(curva([(-.9 + k * .25, .1, -.55 + k * .55 - .3 * k), (-.45 + k * .2, .05, -.05 - k * .25), (.0 + k * .25, .1, .45 - k * .55)], 30), .018 * np.sin(np.linspace(.1, 3.0, 30)), en('#a8e8ff', 2.4), 8) for k in (0, 1.3)]; fagulhas(24, en('#e0f8ff', 2.5)); brilho((.45, -.5, .45), '#80d0ff', 13)
def floco(c, r, m, g=.022): o0 = cena(); [(poe(tubo(np.array([(0, 0, 0), (0, 0, r)]), g, m, 8), rot=(0, a, 0)), [poe(tubo(np.array([(0, 0, r * h), (s * r * L, 0, r * (h + L * .8))]), g * .8, m, 8), rot=(0, a, 0)) for h, L in ((.42, .30), (.68, .22)) for s in (-1, 1)]) for a in range(0, 360, 60)]; esfera((0, 0, 0), g * 2, m, 12); move(o0, c)
@magia('Névoa Congelante', 'Água')
def _():
    nevoa([(-.75, .15, -.55, .30), (-.35, .1, -.35, .34), (.05, .05, -.50, .36), (.45, .1, -.30, .42), (.85, .15, -.55, .36), (.15, .2, .0, .32), (.75, .2, .15, .34), (-.55, .2, -.05, .20)], fumo('#a8c8e0', .14), rug=.03); m = gelo('#e8f8ff', .9); floco((-.38, -.30, .42), .40, m, .026); floco((.42, -.42, .10), .28, m, .02); floco((.02, -.45, -.50), .20, m, .016); fagulhas(18, en('#e0f8ff', 2.2)); brilho((-.4, -.6, .3), '#90d8ff', 9)
@magia('Nuvem de Neblina', 'Água')
def _():
    nevoa([(0, .1, 0, .52), (-.48, .1, -.12, .34), (.50, .1, -.10, .36), (-.30, .05, .36, .30), (.32, .05, .34, .32), (0, 0, -.38, .36), (-.70, .15, -.42, .22), (.74, .15, -.40, .22), (.02, -.1, .10, .36)], fumo('#b8c4cc', .06), rug=.035)
    for z, r, y in ((-.62, .95, -.35), (-.10, .92, -.42), (.38, .70, -.38)): t = np.linspace(.25, 2.9, 60); tubo(np.stack([r * np.cos(t), y - .12 * np.sin(t), z + .07 * np.sin(t * 3)], 1), .035 * np.sin(np.linspace(.1, 3.0, 60)), fumo('#eef4f8', .4), 10)
@magia('Sede Carmesim', 'Sangue')
def _():
    n = No('labio'); lb = n.fim(n('BsdfPrincipled', Base_Color=(*srgb('#8a0c18'), 1), Roughness=.25, Coat_Weight=.6)); o0 = cena(); esfera((0, .16, 0), .60, liso('#120204', .7), 40, (1, .3, .62)); a = np.linspace(0, 2 * np.pi, 120, endpoint=False); x = .74 * np.cos(a); zz = np.where(np.sin(a) > 0, .46 * np.sin(a) - .10 * np.exp(-(x / .10) ** 2), .50 * np.sin(a)); tubo(np.stack([x, .08 - .20 * (1 - (x / .74) ** 2), zz], 1), np.stack([.115 * (1 - .62 * abs(np.cos(a)) ** 3)] * 2, 1), lb, 18, True)
    d = osso('#f4ecd8', '#8a7050', .15); [poe(torno([(0.004, -h), (w * .7, -h * .45), (w, 0), (w * .8, .14)], d, 20, achata=.7, suave=3), (xx, -.06 + .25 * xx * xx, .33 - .22 * xx * xx)) for xx, w, h in ((-.33, .095, .44), (.33, .095, .44), (-.12, .085, .16), (.12, .085, .16), (-.50, .07, .15), (.50, .07, .15))]; [poe(torno([(0.004, h), (w * .7, h * .5), (w, 0), (w * .8, -.12)], d, 20, achata=.7, suave=3), (xx, -.03 + .25 * xx * xx, -.36 + .22 * xx * xx)) for xx, w, h in ((-.24, .07, .20), (.24, .07, .20), (-.08, .07, .10), (.08, .07, .10), (-.42, .06, .12), (.42, .06, .12))]
    m = sangue(.12); [gota((s * .33, -.10, -.22 - .12 * k), .055 + .015 * k, m, 0, 1.8) for k, s in enumerate((-1, 1))]; [tubo(curva([(x, -.18, -.52), (x + .01, -.20, -.68), (x, -.18, -.68 - L)], 14), np.linspace(.03, .042, 14), m, 10) for x, L in ((-.20, .14), (.10, .26), (.34, .06))]; brilho((0, -.9, .2), '#ff4050', 8); [poe(o, (0, 0, .08)) for o in bpy.context.scene.objects if o not in o0 and o.type == 'MESH']

# ================================================================ TERRA
OLHO = lambda c='#ffb030': en(c, 5)
@magia('Ajudante de Terra', 'Terra')
def _():
    m = rochoso('#96784e'); q = [((0, 0, -.05), .40, (1.1, .8, 1.0)), ((0, -.05, .46), .27, (1.1, .9, .85)), ((-.52, 0, .12), .20, (1, 1, 1)), ((.52, 0, .12), .20, (1, 1, 1)), ((-.64, -.08, -.18), .16, (.9, .9, 1.2)), ((.64, -.08, -.18), .16, (.9, .9, 1.2)), ((-.68, -.16, -.45), .19, (1, 1, 1)), ((.68, -.16, -.45), .19, (1, 1, 1)), ((-.24, 0, -.50), .19, (1, 1, 1.1)), ((.24, 0, -.50), .19, (1, 1, 1.1)), ((-.27, -.08, -.80), .21, (1.15, 1.2, .75)), ((.27, -.08, -.80), .21, (1.15, 1.2, .75))]; [rocha(c, r, m, i, e) for i, (c, r, e) in enumerate(q)]
    [esfera((s * .11, -.30, .48), .045, OLHO(), 14) for s in (-1, 1)]; poe(cp_('M0,.14 L.10,0 L0,-.14 L-.10,0Z', .02, OLHO()), (0, -.33, .0)); v = pano('#4a7a2a', veludo=.6); [esfera((x, -.05, z), r, v, 16, (1.4, 1, .45)) for x, z, r in ((-.06, .70, .16), (.50, .30, .11), (-.55, .30, .09), (.2, .30, .07))]; brilho((0, -.7, .3), '#ffb060', 7)
@magia('Armadura de Terra', 'Terra')
def _():
    m = rochoso('#8a6c46'); o0 = cena(); S_ = tronco(-.62, -.02); g = np.random.default_rng(6); S_.malha(rochoso('#5a4228'))
    for l in np.arange(.40, S_.L[-1], .22):
        for k in range(16): p, n = S_.em(np.array([l]), np.array([(k + g.uniform(-.2, .2)) / 16])); rocha(p[0] + n[0] * .0, g.uniform(.125, .17), m, int(g.integers(999)), (1.1, 1.1, 1), 4)
    for s in (-1, 1): [rocha((s * (.78 + .13 * i), -.04, .70 - .20 * i), .30 - .045 * i, m, 40 + i + (s > 0) * 7) for i in range(4)]
    [rocha((.30 * math.cos(a), .30 * math.sin(a), 1.02), .13, m, 60 + i) for i, a in enumerate(np.linspace(0, 6.28, 9)[:-1])]; [raio((x0, -.62, z0), (x1, -.60, z1), OLHO(), .016, .2, 6, 1, 5 + i) for i, (x0, z0, x1, z1) in enumerate(((-.05, .75, .02, .10), (.02, .10, -.32, -.32), (.02, .10, .36, -.28)))]; move(o0, (0, .05, -.18), (12, 0, 14), .74); brilho((0, -.9, .2), '#ff9a40', 6)
@magia('Arremessar Rocha', 'Terra')
def _():
    m = rochoso('#8e7450'); rocha((.22, -.25, .20), .52, m, 12); [rocha(p, r, m, 20 + i) for i, (p, r) in enumerate((((-.42, 0, -.28), .13), ((-.10, .1, -.52), .10), ((-.62, .1, -.68), .08), ((-.75, .1, -.30), .055), ((-.22, .1, .62), .06), ((.72, .1, -.45), .07)))]
    f = fumo('#c8a878', .25); [tubo(curva([(-.98 + .5 * k, .15, -.60 - .45 * k + .3 * abs(k)), (-.45 + .30 * k, .10, -.10 - .42 * k), (.02 + .28 * k, .05, .20 - .30 * k)], 40), np.linspace(.004, .06, 40), f, 10) for k in (-.6, 0, .6)]; fagulhas(24, m, (-.9, .3), (-.9, .3), (.012, .03)); brilho((.6, -1, .6), '#ffc080', 8)
@magia('Casca Rochosa', 'Terra')
def _():
    o0 = cena(); macico(punho_fechado, ((-1, 1), (-1, 1.3), (-1.7, .85)), .028, rochoso('#7a5c3a')); m = rochoso('#a08258'); g = np.random.default_rng(4)
    for (x, z, s) in ((-.43, .10, .95), (-.14, .17, 1.04), (.15, .15, 1.0), (.42, .06, .88)): rocha((x, -.46, z + .24 * s), .155, m, int(x * 90) + 60, (1, .8, .95)); rocha((x * .98, -.50, z - .10 * s), .13, m, int(x * 90) + 160, (1, .7, 1.1))
    for i in range(26): a = g.uniform(math.pi * .95, math.pi * 2.05); z = g.uniform(-1.6, -.6); rocha((.03 + .42 * math.cos(a), .60 + .40 * math.sin(a), z), g.uniform(.13, .20), m, i + 300, (1, .8, 1))
    [raio(p, q, OLHO('#ff9020'), .02, .2, 6, 1, i) for i, (p, q) in enumerate((((-.30, -.60, -.28), (.30, -.60, -.12)), ((-.05, .10, -.62), (.05, .10, -1.25))))]; move(o0, (0, .1, .14), (12, 0, 20), .78); brilho((-.2, -.9, .3), '#ffb060', 7)
def espada_(m, g, comp=1.5, larg=.105, gema_=None, cabo=None):
    lamina([(0, -larg, larg, 1), (comp * .8, -larg * .75, larg * .75, .8), (comp, -.004, .004, .1)], m, .045, 'goiva', (0, comp * .66)); cp_('M-.34,.02 C-.36,.10 -.30,.10 -.26,.05 C-.18,.02 -.10,.04 0,.05 C.10,.04 .18,.02 .26,.05 C.30,.10 .36,.10 .34,.02 C.28,-.06 .1,-.07 0,-.09 C-.1,-.07 -.28,-.06 -.34,.02Z', .035, g); punho(-.42, -.06, .042, cabo or couro('#3a1a14'), g, 7, .008); esfera((0, 0, -.48), .075, g, 24)
    if gema_: esfera((0, -.06, -.01), .045, gema_, 16)
@magia('Dança das Lâminas', 'Terra')
def _():
    m = pedra('#b89a6c', '#3a2410', 1.6, .55); fz = lambda: lamina([(-.28, -.03, .03, 1), (-.10, -.15, .15, 1), (.15, -.12, .12, 1), (.62, -.003, .003, .1)], m, .06, 'losango', n=40, ang=12)
    for i, a in enumerate((90, 210, 330)): o0 = cena(); fz(); torno([(.05, -.44), (.055, -.28), (.035, -.24)], rochoso('#6a4c2c'), 14); q = math.radians(a); move(o0, (.52 * math.cos(q), -.15, .52 * math.sin(q) - .02), (0, -a - 12, 0), 1.05)
    e = en('#ffb050', 2.6, '#fff0c0'); [tubo(np.stack([.84 * np.cos(t := np.linspace(a, a + 1.55, 50)), 0 * t + .1, .84 * np.sin(t)], 1), .026 * np.linspace(.05, 1, 50), e, 8) for a in np.radians([110, 230, 350])]; rocha((0, .0, 0), .17, rochoso('#8a6c46'), 5); [rocha((.32 * math.cos(a), .1, .32 * math.sin(a)), .035, rochoso('#8a6c46'), int(a * 9)) for a in np.arange(0, 6.2, .8)]; brilho((0, -.5, 0), '#ffb060', 9)
@magia('Escudo Pétreo', 'Terra')
def _():
    F = 'M0,.80 C.25,.70 .45,.68 .66,.72 C.72,.20 .62,-.35 0,-.88 C-.62,-.35 -.72,.20 -.66,.72 C-.45,.68 -.25,.70 0,.80Z'; P = Polygon(traco(F)[0]); m = rochoso('#9a7e56'); g = np.random.default_rng(5); y = lambda x, z: .28 * x * x + .05 * z * z - .10; from shapely.ops import voronoi_diagram; V = voronoi_diagram(shapely.geometry.MultiPoint(g.uniform(-.9, .9, (26, 2))), envelope=P)
    for i, c in enumerate(V.geoms): q = c.intersection(P).buffer(-.012); [chapa(np.array(k.exterior.coords), lambda d, x, z, h=g.uniform(.05, .13): h * min(1, d / .06) ** .5 + .02, m, y=y, ang=22, passo=.12) for k in getattr(q, 'geoms', [q]) if k.area > .003]
    chapa(np.array(P.exterior.coords), lambda d, x, z: .01, en('#ff9a30', 2.2, '#ffd080'), y=lambda x, z: y(x, z) + .05); [rocha(p, r, m, 70 + i) for i, (p, r) in enumerate((((-.75, 0, -.72), .13), ((-.5, -.1, -.85), .10), ((.72, 0, -.74), .14), ((.46, -.1, -.88), .09), ((.88, .1, -.40), .06), ((-.90, .1, -.35), .07)))]; brilho((-.4, -.9, .5), '#ffc080', 8)
@magia('Fissura I', 'Terra')
def _(): chao_rachado(rochoso('#8a6e48'), en('#ff7a18', 3.5, '#ffd890'), [(-.10, -1.35), (.14, -.85), (-.12, -.35), (.12, .10), (-.05, .55), (.06, 1.3)], .085, -.12, 58); m = rochoso('#a08258'); [rocha(p, r, m, 80 + i) for i, (p, r) in enumerate((((-.28, -.45, -.35), .10), ((.32, -.40, -.18), .09), ((.05, -.3, .32), .07), ((-.20, -.2, .18), .055), ((.62, -.4, -.55), .08)))]; brilho((0, -.25, .05), '#ff8a30', 9)
@magia('Fissura II', 'Terra')
def _():
    chao_rachado(rochoso('#8a6e48'), en('#ff5a10', 4.0, '#ffe0a0'), [(-.05, -1.35), (.12, -.75), (-.14, -.25), (.10, .20), (-.05, .60), (.05, 1.3)], .15, -.12, 58); m = rochoso('#a08258'); e = en('#ff7a18', 3.2, '#ffe0a0'); [raio(p, q, e, .035, .16, 7, 2, i) for i, (p, q) in enumerate((((-.10, -.62, -.42), (-.95, -.62, -.60)), ((.12, -.60, -.30), (.95, -.55, -.34)), ((-.08, -.36, .02), (-.85, -.20, .14)), ((.08, -.3, .12), (.80, -.15, .26))))]
    [rocha(p, r, m, 90 + i) for i, (p, r) in enumerate((((-.42, -.50, .05), .16), ((.42, -.50, .10), .15), ((.05, -.35, .52), .12), ((-.30, -.3, .48), .08), ((.38, -.3, .55), .07), ((-.70, -.4, .45), .06), ((.72, -.4, .55), .055), ((0, -.5, .22), .09)))]; chama((0, -.35, -.05), .70, .15); brilho((0, -.45, .1), '#ff7a20', 14)
@magia('Lanças de Terra', 'Terra')
def _():
    m = pedra('#a8865a', '#2c1a0a', 1.5, .7); [cristal((x * .55, .1, -1.15), (x * 1.0 + dx, -.28, h), r, m, 7, .30) for x, dx, h, r in ((-.72, .05, .30, .20), (.05, -.02, .88, .25), (.78, -.05, .42, .21))]; [cristal((x, -.15, -1.1), (x * 1.18, -.4, h), .12, m, 6, .3) for x, h in ((-.42, -.28), (.42, -.22), (-.92, -.45), (.95, -.40))]; [rocha((x, -.45, -.90 + .06 * math.sin(x * 9)), .15, rochoso('#7a5c3a'), int(x * 50) + 90) for x in np.linspace(-.95, .95, 9)]; fagulhas(16, m, cz=(-.6, .6), r=(.015, .035)); brilho((0, -.7, -.5), '#ff9a40', 9); fumo_ = 0
@magia('Prancha Telúrica', 'Terra')
def _():
    o0 = cena(); m = rochoso('#a2865e'); chapa([(-.95, -.42), (.95, -.42), (.95, .42), (-.95, .42)], lambda d, x, z: .09 + min(d, .05) * .6 + .014 * math.sin(x * 11) * math.sin(z * 9), m, passo=.08); poe(chapa([(-.80, -.29), (.80, -.29), (.80, .29), (-.80, .29)], lambda d, x, z: .004, en('#ff9a30', 2.2, '#ffd890'), furos=[[(-.74, -.23), (.74, -.23), (.74, .23), (-.74, .23)]]), (0, -.135, 0)); poe(cp_('M0,.20 L.16,0 L0,-.20 L-.16,0Z', .012, en('#ff9a30', 2.2, '#ffd890')), (0, -.13, 0)); move(o0, (0, 0, .20), (-58, 0, 0)); [poe(o, (0, 0, -.2)) and poe(o, (0, 0, .28), (0, -14, 0)) for o in bpy.context.scene.objects if o not in o0 and o.type == 'MESH' and not o.get('fora')]
    [rocha((x, -.05, z), r, m, int(x * 70) + 95) for x, z, r in ((-.45, -.32, .13), (-.05, -.42, .17), (.38, -.22, .12), (.15, -.72, .085), (-.28, -.68, .07), (.55, -.50, .05))]; e = en('#ffc070', 1.8); [anel_((0, .05, z), r, .016, e, 1, .28, (0, -14, 0)) for z, r in ((-.60, .52), (-.80, .36))]; brilho((0, -.1, -.35), '#ff9a40', 14)

# ================================================================ TREVAS
def aura_roxa(e=1.0): [chama((x, .28, -.85), h, l, ROXO) for x, h, l in ((0, 1.75 * e, .62), )]; brilho((0, -.2, .3), '#a050ff', 10)
def sobe(x=.70, z=-.52, cor='#e0b0ff'): [poe(cp_('M0,.17 L.17,0 L.17,-.10 L0,.06 L-.17,-.10 L-.17,0Z', .025, en(cor, 3.2)), (x, -.55, z + .17 * i)) for i in range(2)]
@magia('Aprimorar Carisma', 'Trevas')
def _():
    aura_roxa(); m = ouro(); o0 = cena()
    def rosto(X, Y, Z):
        d = elipse(X, Y, Z, (0, .10, 0), (.50, .42, .66)); d = une(d, elipse(X, Y, Z, (0, -.30, -.10), (.075, .10, .17)), .08); [d := tira(d, elipse(X, Y, Z, (s * .20, -.36, .10), (.135, .14, .062)), .03) for s in (-1, 1)]; [d := une(d, capsula(X, Y, Z, (s * .08, -.31, .20), (s * .34, -.22, .25), .035, .02), .05) for s in (-1, 1)]
        d = tira(d, elipse(X, Y + 0, Z + .10 * abs(X / .2) ** 2 * -1, (0, -.33, -.34), (.19, .12, .032)), .02); d = une(d, capsula(X, Y, Z, (-.10, -.29, -.42), (.10, -.29, -.42), .04), .06); return np.maximum(d, Y - .05)
    macico(rosto, ((-.7, .7), (-.6, .2), (-.8, .8)), .02, m); esfera((0, .1, .05), .40, liso('#0a0210', 1), 24, (1, .2, 1.2)); P = [(-.50, 0)]
    for i in range(5): x = -.50 + .25 * i; P += [(x, .42 + .12 * (i == 2) + .05 * (i in (1, 3)))] + ([(x + .125, .18)] if i < 4 else [])
    c = chapa(P + [(.50, 0)], lambda d, x, z: .03, m, y=lambda x, z: -.30 + .9 * x * x, passo=.06); poe(c, (0, .0, .48)); [esfera((-.50 + .25 * i, -.33 + .9 * (-.5 + .25 * i) ** 2, .48 + .44 + .12 * (i == 2) + .05 * (i in (1, 3))), .045, gema('#c020ff', .8), 14) for i in range(5)]; [esfera((x, -.34 + .9 * x * x, .58), .045, gema('#ff2060', .6), 14, (1, .5, 1)) for x in (-.25, 0, .25)]; move(o0, (-.05, -.10, -.18), (0, 0, 12), .92); sobe(.74)
@magia('Aprimorar Constituição', 'Trevas')
def _():
    aura_roxa(); n = No('musculo'); g = n.ruido(5, 6, 1.0, n.mapa((1, 1, .5))); m = n.fim(n('BsdfPrincipled', Base_Color=n.rampa(g, (.35, srgb('#5a0610')), (.65, srgb('#c02430'))), Roughness=.22, Coat_Weight=.5, Normal=n.relevo(g, .5, .05))); o0 = cena()
    macico(lambda X, Y, Z: une(une(elipse(X, Y, Z, (.0, 0, -.02), (.42, .32, .40)), elipse(X + .30 * (Z + .3) * 0, Y, Z, (.08, 0, -.34), (.28, .24, .36)), .16), une(elipse(X, Y, Z, (-.24, 0, .26), (.22, .20, .20)), elipse(X, Y, Z, (.24, -.02, .27), (.24, .21, .21)), .05), .08) + .012 * np.sin(X * 13 + Z * 9), ((-.7, .7), (-.6, .6), (-.95, .7)), .022, m)
    v = lambda c: liso(c, .25, coat=.6); [tubo(curva(p, 30), r, v(c), 18) for p, r, c in (([(-.02, .02, .30), (-.05, .02, .62), (.18, .0, .82), (.42, .02, .64), (.46, .05, .40)], .10, '#c02a30'), ([(-.28, .0, .36), (-.34, .02, .70)], .085, '#3a4a9a'), ([(.10, -.12, .36), (.02, -.15, .58), (-.20, -.1, .76)], .07, '#3a4a9a'), ([(.10, 0, .78), (.12, 0, .95)], .05, '#c02a30'), ([(.26, 0, .76), (.32, 0, .92)], .045, '#c02a30'))]; [raio((x0, -.36, z0), (x1, -.24, z1), en('#d070ff', 3), .014, .25, 7, 2, i) for i, (x0, z0, x1, z1) in enumerate(((-.05, .15, .12, -.62), (.0, .12, -.34, -.15), (.05, .10, .38, -.12)))]; move(o0, (-.04, -.05, -.02), (0, 6, 14), 1.0); sobe(.74)
@magia('Aprimorar Destreza', 'Trevas')
def _():
    aura_roxa(); b = No('asa'); mp = pano('#e8dcf4', '#4a2a6a', veludo=.2, brilho=.6)
    def asa(s):
        for f, (n, L0, z0, w) in enumerate(((8, .92, .0, .095), (6, .62, -.02, .085), (5, .38, -.03, .075))):
            for i in range(n): a = math.radians(62 - i * (128 / n) * .86); L = L0 * (1 - .055 * i); o = poe(chapa(traco(f'M0,-{w*.5} C{L*.3},-{w} {L*.8},-{w*1.1} {L},0 C{L*.8},{w*.7} {L*.3},{w*.8} 0,{w*.5}Z', 12)[0], lambda d, x, z: .004 + min(d, .05) * .35, mp, passo=.1, niveis=(.03,)), (0, 0, 0), (0, -math.degrees(a), 0)); poe(o, (s * .20 if s > 0 else .20, .05 - .05 * f, .10 + z0), esc=(1, 1, 1)); [poe(o, esc=(-1, 1, 1)) for _ in (0,) if s < 0]
    asa(1); asa(-1); o0 = cena(); espada_(acoc(), ouro(), 1.05, .10, gema('#c020ff', .8)); move(o0, (0, -.25, -.28), (0, 180, 0), 1.15) if False else move(o0, (0, -.30, -.36), (0, 0, 0), 1.08); sobe(.76, -.72)
@magia('Aprimorar Força', 'Trevas')
def _():
    aura_roxa(1.05); o0 = cena(); macico(punho_fechado, ((-1, 1), (-1, 1.3), (-1.7, .85)), .026, pele_()); m = ferro(); a = np.linspace(0, 2 * np.pi, 80, endpoint=False); S_ = Sup(np.stack([np.stack([.03 + r * np.cos(a), .60 + r * .95 * np.sin(a), 0 * a + z - .10 * np.sin(a)], 1) for z, r in ((-.72, .47), (-.74, .52), (-1.5, .56), (-1.52, .5))])); S_.malha(m); [rebite((.03 + .55 * math.cos(b), .60 + .52 * math.sin(b), -1.10 - .10 * math.sin(b)), .07, ouro(), (math.cos(b), math.sin(b), 0)) for b in np.radians([200, 235, 270, 305, 340])]; move(o0, (-.04, .05, .14), (12, 0, 20), .74); [raio(p, q, en('#c060ff', 3), .018, .2, 7, 2, i) for i, (p, q) in enumerate((((-.55, -.45, .75), (-.85, -.3, .0)), ((.55, -.45, .70), (.90, -.3, .12))))]; sobe(.74)
@magia('Aprimorar Inteligência', 'Trevas')
def _():
    aura_roxa(); pg = papel('#efe0b8', '#a88850', 1.6); c = couro('#4a1a5a', '#12041a'); o0 = cena()
    for s in (-1, 1):
        x = np.linspace(0, .82, 30); h = lambda t: .17 * np.sin(np.clip(t / .82, 0, 1) * 2.6) ** .8 + .02
        for k in range(5): A = np.array([[(s * a, y, h(a) * (1 - .14 * k) + .0) for a in x * (1 - .008 * (5 - k))] for y in (-.52, .52)]); loft(A, pg, fecha=False, tampas=False, ang=80)
        caixa((s * .43, 0, -.035), (.90, 1.16, .045), c, .02); [tubo(np.stack([s * (np.linspace(.12, .12 + L, 24)), 0 * np.linspace(0, 1, 24) + yy + .012 * np.sin(np.linspace(0, 40, 24)), h(np.linspace(.12, .12 + L, 24)) + .008], 1), .009, liso('#2a1030', .8), 6) for yy, L in zip(np.arange(.40, -.45, -.12), (.55, .60, .45, .58, .35, .60, .50, .3))]
    move(o0, (-.03, -.05, -.42), (32, 0, 0), .98); e = en('#c878ff', 3.6); o1 = cena(); torno([(0, -.24), (.15, 0), (0, .24)], e, 6, ang=5); [anel_((0, 0, 0), .34, .014, e, 1, .35, (0, r, 0)) for r in (30, -30, 90)]; move(o1, (-.03, -.2, .32), esc=1.05); fagulhas(18, e, (-.6, .6), (-.2, .8), (.010, .022)); brilho((0, -.25, .2), '#b060ff', 9); sobe(.78, -.80)
def olho(c, r, cor, m=None, palp=True):
    o0 = cena(); n = No('iris'); p = n('TexCoord', 3); q = n('SeparateXYZ', 0, Vector=p); qz = n.u.outputs[2]; d = n.conta('SQRT', n.conta('ADD', n.conta('MULTIPLY', q, q), n.conta('MULTIPLY', qz, qz))); a = n('TexNoise', 0, Scale=14, Vector=n('CombineXYZ', X=n.conta('ARCTAN2', q, qz), Y=0.0, Z=n.conta('MULTIPLY', d, .4))); k = srgb(cor); ir = n.mist(n.rampa(a, (.35, 0.0), (.65, 1.0)), tuple(x * .35 for x in k), tuple(min(1, x * 1.6 + .1) for x in k)); b = n.mist(n.rampa(d, (.46, 1.0), (.50, 0.0)), (.75, .68, .62), ir); b = n.mist(n.rampa(d, (.18, 1.0), (.21, 0.0)), b, (.002, .0, .004)); em = n.mist(n.rampa(d, (.20, 0.0), (.22, 1.0), (.46, 1.0), (.50, 0.0)), (0, 0, 0), ir)
    esfera((0, 0, 0), 1, n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.06, Coat_Weight=1.0, Emission_Color=em, Emission_Strength=.9)), 64); esfera((0, 0, 0), .001, liso('#fff'), 6)
    if palp: t = np.linspace(-1, 1, 60); w = m or couro('#5a2a7a', '#12041a'); [tubo(np.stack([1.35 * t, -.98 * np.sqrt(np.maximum(0, 1 - (t * .95) ** 2)) * .92 - .03, s * (.72 * (1 - t * t) ** .8) + .10 * t * 0], 1), .15 * (1 - abs(t) ** 4 * .75), w, 16) for s in (-1, 1)]
    move(o0, c, esc=r)
@magia('Aprimorar Sabedoria', 'Trevas')
def _():
    aura_roxa(); olho((-.02, .0, .02), .50, '#b050ff', ouro()); m = ouro(); [poe(torno([(.045, 0), (.055, .06), (.002, L)], m, 4, ang=10), (0, -.10, .02)) and poe(bpy.context.scene.objects[-1], (0, 0, 0)) for L in ()]
    for a, L in zip(range(-60, 61, 20), (.18, .25, .22, .32, .22, .25, .18)): o = torno([(.05, 0), (.045, .05), (.002, L)], m, 4, ang=10); poe(o, (0, 0, .58 - .22 * abs(a / 60) ** 1.6)); poe(o, (0, -.10, .02), (0, a * .95, 0))
    gota((-.02, -.35, -.62), .10, gema('#c020ff', .8), 180 - 180); sobe(.78, -.78)
@magia('Ataque Guiado', 'Trevas')
def _():
    portal((-.38, .10, .36), .52, .80, (0, 0, -18)); o0 = cena(); espada_(acoc(), ouro(), 1.18, .11, gema('#c020ff', .8)); [bpy.data.objects.remove(o) for o in list(bpy.context.scene.objects) if o not in o0 and o.type == 'MESH' and np.array([v.co.z for v in o.data.vertices]).max() < .2]; move(o0, (-.36, -.10, .34), (0, 136, 0), 1.0)
    e = en('#ff4080', 3, '#ffe0f0'); [anel_((.60, .12, -.62), r, g, e) for r, g in ((.27, .024), (.14, .02))]; [poe(tubo(np.array([(0, 0, .20), (0, 0, .36)]), .02, e, 8), (.60, .12, -.62), (0, a, 0)) for a in (0, 90, 180, 270)]; brilho((-.2, -.4, .2), '#a040ff', 12)
@magia('Confundir Mente', 'Trevas')
def _():
    m = pedra('#8a7a9a', '#1a0c28', 1.2, .5)
    def f(X, Y, Z):
        d = elipse(X, Y, Z, (.10, 0, .22), (.50, .36, .50)); d = une(d, elipse(X, Y, Z, (-.16, 0, -.10), (.30, .25, .38)), .12); d = une(d, capsula(X, Y, Z, (-.44, 0, .10), (-.54, 0, -.08), .05, .075), .06); d = une(d, capsula(X, Y, Z, (-.38, 0, -.24), (-.43, 0, -.26), .06), .04); d = une(d, capsula(X, Y, Z, (-.38, 0, -.35), (-.41, 0, -.36), .055), .03); d = une(d, elipse(X, Y, Z, (-.30, 0, -.47), (.13, .14, .10)), .06); d = une(d, capsula(X, Y, Z, (.18, 0, -.2), (.28, 0, -1.0), .24, .34), .12); d = tira(d, elipse(X, Y, Z, (-.40, -.17, .06), (.10, .10, .055)), .04); return une(d, elipse(X, Y, Z, (.14, -.33, -.06), (.07, .05, .13)), .03)
    o0 = cena(); macico(f, ((-.75, .8), (-.55, .55), (-1.1, .85)), .022, m); t = np.linspace(0, 1, 140); a = t * 2 * np.pi * 2.6; r = .36 * (1 - t) + .02; e = en('#c050ff', 4); tubo(np.stack([.14 + r * np.cos(a), -.40 + .30 * (r / .4) ** 2 * .5, .30 + r * np.sin(a)], 1), .034 * (1 - .55 * t), e, 10); move(o0, (.02, .0, -.02), (0, 0, 10), 1.02)
    [espiral((x, -.1, z), .02, .16, 0, .02, 2, .016, en('#ff60d0', 3), 0, 60, x * 9) and poe(bpy.context.scene.objects[-1], (0, 0, 0)) for x, z in ()]; [(lambda c, R, s: tubo(np.stack([c[0] + R * (1 - t[:80] * 1.7) * np.cos(s * a[:80] * 1.4), 0 * t[:80] - .15, c[1] + R * (1 - t[:80] * 1.7) * np.sin(s * a[:80] * 1.4)], 1), .016, en('#e080ff', 3), 8))(c, R, s) for c, R, s in (((-.68, .62), .20, 1), ((.76, .72), .16, -1), ((-.76, -.62), .15, 1))]; brilho((0, -.7, .4), '#b050ff', 8)
@magia('Espelho Negro', 'Trevas')
def _():
    m = prata(); a = np.linspace(0, 2 * np.pi, 140, endpoint=False); P = np.stack([.50 * np.cos(a), .72 * np.sin(a)], 1); chapa(P, lambda d, x, z: .012, liso('#07030c', .04, coat=1.0), y=.0); tubo(np.stack([.54 * np.cos(a), 0 * a - .03, .77 * np.sin(a)], 1), .07 + .018 * np.sin(a * 24), m, 14, True); tubo(np.stack([.46 * np.cos(a), 0 * a - .05, .67 * np.sin(a)], 1), .018, ouro(), 8, True)
    for s in (-1, 1): [tubo(curva([(s * .10, z * .80), (s * .30, z * .98), (s * .42, z * .84), (s * .30, z * .80)], 30), np.linspace(.045, .02, 30), m, 10) for z in (1, -1)]
    [esfera((0, -.08, z), .085, gema('#a020ff', .8), 20, (1, .6, 1.2)) for z in (.84, -.84)]; e = en('#ff8030', 4, '#fff0c0'); tubo(np.array([(-1.2, -.6, .55), (-.02, -.06, .04)]), .042, e, 10); tubo(np.array([(-.02, -.06, .04), (1.2, -.6, -.20)]), .042, en(TRV, 4, TR2), 10); estrela((-.02, -.10, .04), .32, en('#d0a0ff', 5), 8, .14, .03); [anel_((-.02, -.05, .04), r, .010, en('#9040ff', 2.2), 1, 1, ond=.06, k=5) for r in (.22, .34)]; brilho((0, -.4, .0), '#b060ff', 10)
@magia('Explosão Distorcida', 'Trevas')
def _():
    g = np.random.default_rng(9); vd = No('vd'); m = gema('#5a10b0', .6, .08); [cristal((.28 * math.cos(a), .05, .28 * math.sin(a)), (L * math.cos(a + .35), g.uniform(-.45, .1), L * math.sin(a + .35)), g.uniform(.05, .10), m, 4, .35) for a, L in zip(np.linspace(0, 2 * np.pi, 17)[:-1] + g.uniform(-.1, .1, 16), g.uniform(.72, 1.15, 16))]; esfera((0, -.08, 0), .34, liso('#050108', .08, coat=1), 48); [anel_((0, -.05, 0), .36 + .15 * i, .026 - .005 * i, en(TRV, 4 - i * .6, TR2), 1, .9, (20 * i, 25 * i, 10), .06, 5 + i) for i in range(4)]; [raio((.36 * math.cos(a), -.2, .36 * math.sin(a)), (.98 * math.cos(a + .2), -.2, .98 * math.sin(a + .2)), en('#d080ff', 4), .018, .2, 7, 2, i) for i, a in enumerate((.4, 1.9, 3.4, 5.0))]; brilho((0, -.6, 0), '#9040ff', 16)
def maozona(m, unha=None, esc=1.0):
    o0 = cena(); macico(lambda X, Y, Z: une(mao_aberta(X, Y, Z), capsula(X, Y, Z, (0, 0, -.5), (.02, .05, -1.6), .23, .30), .1), ((-.65, .75), (-.45, .45), (-1.5, 1.15)), .02, m)
    if unha: [poe(torno([(.05, -.02), (.055, .03), (.002, .22)], unha, 12, achata=.6), (a * 1.24, -.06, h + .05), (8, a * 22, 0)) for a, h in ((-.25, .86), (-.085, .98), (.085, .94), (.25, .80))]; poe(torno([(.05, -.02), (.055, .03), (.002, .20)], unha, 12, achata=.6), (.54, -.11, .40), (8, 34, 0))
    return o0
def sombra(l=.10): n = No('sombra'); fr = n('LayerWeight', 1, Blend=.30); g = n.ruido(4, 6, .8, n.mapa()); return n.fim(n('BsdfPrincipled', Base_Color=n.rampa(g, (.3, srgb('#1c0a30')), (.7, srgb('#4a2478'))), Roughness=.35, Coat_Weight=.3, Emission_Color=(*srgb('#a040ff'), 1), Emission_Strength=n.conta('MULTIPLY', n.conta('POWER', fr, 2.0), 1.6), Normal=n.relevo(g, .4, .05)))
def palma(k):
    portal((0, .25, .62), .86, 1.0, (-62, 0, 0), f=3.6); o0 = maozona(sombra(), liso('#e0c8ff', .25, emite=.25)); move(o0, (0, -.12, .02), (12, 180, 0), .92 if k == 1 else 1.05); a = en('#c060ff', 3.4)
    [anel_((0, -.05, -.88), r, .02, a, 1, .24) for r in ((.62,) if k == 1 else (.55, .78, .98))]
    if k == 2: [raio((x, -.4, .25), (x * 1.75, -.3, -.80), en('#ff50c0', 4, '#ffe0f8'), .024, .16, 8, 3, i) for i, x in enumerate((-.50, .52))]; poe(estrela((0, -.36, -.02), .20, en('#ff60d0', 4), 8), (0, 0, 0))
    brilho((0, -.3, -.6), '#a040ff', 10)
M_ = magia('Palma de Thenebris I', 'Trevas')(lambda: palma(1)); magia('Palma de Thenebris II', 'Trevas')(lambda: palma(2))
@magia('Passo Nebuloso', 'Trevas')
def _():
    e = en('#c8b0ff', 3.2); pe = lambda c, g, s: [poe(o, c, (0, g, 0), (s * .9, 1, .9)) for o in (chapa(traco('M-.02,.42 C.16,.44 .20,.22 .15,.02 C.12,-.10 .10,-.14 .10,-.22 C.12,-.42 -.12,-.44 -.13,-.24 C-.13,-.12 -.18,0 -.19,.14 C-.20,.32 -.14,.41 -.02,.42Z')[0], lambda d, x, z: .03, e), *[esfera((x, 0, z), r, e, 14, (1, .5, 1.2)) for x, z, r in ((.10, .50, .072), (-.02, .55, .052), (-.11, .53, .045), (-.18, .47, .04), (-.23, .39, .035))])]
    pe((-.36, -.12, -.40), 18, 1); pe((.34, -.12, .30), 18, -1); f = fumo('#b8b4d8', .16, .85); nevoa([(-.85, .25, .55, .30), (-.50, .3, .75, .28), (-.1, .3, .82, .22), (.85, .25, -.45, .32), (.55, .3, -.72, .30), (.15, .3, -.88, .24), (.95, .3, -.05, .2), (-.95, .3, .15, .2)], f, .035, rug=.035)
    [tubo(curva(p, 50), .040 * np.sin(np.linspace(.05, 3.1, 50)), fumo('#dcd8f4', .5), 10) for p in ([(-.95, -.2, .05), (-.45, -.3, .22), (.02, -.3, .02), (.50, -.3, .0), (.95, -.2, .18)], [(-.90, -.2, -.85), (-.40, -.3, -.78), (.05, -.3, -.60), (.5, -.3, -.45)])]; fagulhas(26, en('#e8d8ff', 3)); brilho((0, -.3, 0), '#b090ff', 9)
@magia('Portal', 'Trevas')
def _():
    portal((-.42, .05, .08), .66, .60, (0, 0, -26)); portal((.52, .25, .20), .46, .55, (0, 0, 24), gira_=-1); e = en('#c878ff', 2.4); t = np.linspace(0, 1, 60); [tubo(np.stack([-.36 + .84 * t, -.10 - .25 * np.sin(t * np.pi), .02 + .16 * t - s * np.sin(t * np.pi)], 1), .018 * np.sin(np.linspace(.2, 2.9, 60)), e, 8) for s in (.75, .55, .92)]; m = pedra('#5a4a78', '#10081c', 1.6); [rocha((x, y, z), r, m, i) for i, (x, y, z, r) in enumerate(((-.72, -.1, -.78, .16), (-.42, -.2, -.88, .13), (-.10, -.1, -.82, .11), (.42, .1, -.52, .10), (.66, .1, -.50, .09), (.85, .1, -.78, .13)))]; fagulhas(16, e); brilho((0, -.5, 0), '#a040ff', 10)
@magia('Portal do Destino', 'Trevas')
def _():
    portal((-.12, .15, -.10), .58, .92); o0 = cena(); e = en('#ffd060', 3.6); P = curva([(-.98, -.35, .72), (-.60, -.38, .30), (-.12, -.30, -.10), (.36, -.38, .04), (.66, -.40, .44)], 70); seta(P[:-4], .050, e, .24, 2.8); estrela((.68, -.30, .70), .30, en('#ffe890', 4), 8, .22, .05); [anel_((.68, -.2, .70), r, .012, e) for r in (.24,)]; brilho((.4, -.7, .4), '#ffc050', 7); brilho((-.2, -.5, -.2), '#a040ff', 9)
def redir(n):
    portal((-.50, .10, .34), .46, .72, (0, 0, -20)); portal((.52, .10, -.28), .46, .72, (0, 0, 20), gira_=-1); mh = madeira('#a8773f', '#4a2a10', 1.5); a = acoc(); p = pano('#b01c26', veludo=0); L = [((-1.25, -.75, -.02), 60, .55), ((.46, -.1, -.26), 142, .75)] if n == 1 else [((-1.25, -.75, .10), 66, .55), ((-1.20, -.75, -.26), 58, .55), ((.52, -.1, -.20), 142, .66), ((.40, -.1, -.40), 158, .60)]
    def fl(p0, ang, c, rabo):
        o0 = cena(); haste(0, c, .032, mh, torto=0); lamina([(c - .02, -.03, .03, 1), (c + .04, -.13, .13, 1), (c + .10, -.10, .10, 1), (c + .34, -.004, .004, .1)], a, .05, 'losango', n=20); [poe(pena(.04, .36, .14, p), rot=(0, 0, q)) for q in (20, 140, 260)] if rabo else 0; move(o0, p0, (-14, ang, 0))
    for q in L[:n]: fl((q[0][0] + .30, -.45, q[0][2]), q[1], q[2], True)
    for q in L[n:]: fl(q[0], q[1], q[2], False)
    if n == 2: [raio((-.46, -.2, .30), (.50, -.2, -.24), en('#ff50c0', 3.6, '#ffe0f8'), .022, .14, 9, 3, 4)]
    else: [tubo(curva([(-.46, -.2, .34), (0, -.35, .30 + s), (.48, -.2, -.24)], 40), .014 * np.sin(np.linspace(.2, 2.9, 40)), en('#c878ff', 2.6), 8) for s in (.0, .16)]
    brilho((0, -.6, 0), '#a040ff', 11)
magia('Redirecionar Ataque I', 'Trevas')(lambda: redir(1)); magia('Redirecionar Ataque II', 'Trevas')(lambda: redir(2))
def taqat(n):
    p0, p1 = np.array([-.80, 0, -.72]), np.array([1.25, -.3, 1.15]); w = .13 if n == 1 else .20; tubo(np.linspace(p0, p1, 40), w * (.55 + .45 * np.linspace(0, 1, 40)), liso('#08020e', .3), 24); d = (p1 - p0) / np.linalg.norm(p1 - p0); u = np.cross(d, [0, 1, 0]); v = np.cross(d, u); t = np.linspace(0, 1, 260)
    for k in range(3 if n == 1 else 5): a = t * 2 * np.pi * (2.2 if n == 1 else 3) + k * 2 * np.pi / (3 if n == 1 else 5); r = w * (1.25 + .35 * t)[:, None]; tubo(p0 + (p1 - p0) * t[:, None] + (u * np.cos(a)[:, None] + v * np.sin(a)[:, None]) * r, .026 if n == 1 else .032, en(TRV, 4.2, TR2), 8)
    [raio(p0 + (p1 - p0) * q, p0 + (p1 - p0) * (q + .16) + u * s * (.42 if n == 1 else .55), en('#d080ff' if n == 1 else '#ff60d8', 4), .018, .22, 7, 2, i) for i, (q, s) in enumerate(((.18, 1), (.30, -1), (.48, 1), (.62, -1)))]; esfera(p0, .22 if n == 1 else .30, liso('#0a0212', .15, coat=1), 32); [anel_(p0, r, .022, en(TRV, 4, TR2), 1, 1, (0, 0, 40), .05, 7) for r in ((.27,) if n == 1 else (.35, .46))]; fagulhas(16, en('#d8a0ff', 3)); brilho((-.5, -.6, -.4), '#a040ff', 10); brilho((.4, -.6, .5), '#a040ff', 9)
magia('Taqat Thenebris I', 'Trevas')(lambda: taqat(1)); magia('Taqat Thenebris II', 'Trevas')(lambda: taqat(2))
@magia('Thenebris Hudur', 'Trevas')
def _():
    m = sombra(); a = np.linspace(0, 2 * np.pi, 150, endpoint=False); t = np.linspace(0, 1, 60); r = lambda q: np.interp(q, [0, .10, .22, .34, .44, .7, 1], [.02, .20, .31, .33, .60, .72, .92]); ob = lambda q: np.interp(q, [0, .3, .5, 1], [0, .0, .02, .06]); S_ = Sup(np.stack([np.stack([(r(q) + ob(q) * np.sin(a * 13 + 3 * q)) * np.cos(a), (r(q) + ob(q) * np.sin(a * 13 + 3 * q)) * np.sin(a) * .62, 0 * a + .92 - 2.05 * q], 1) for q in t])); S_.malha(m, lambda l, v, P: -.0 + 0 * l - .20 * np.exp(-((P[..., 0]) / .17) ** 2 - ((P[..., 2] - .42) / .24) ** 2) * (P[..., 1] < 0), ang=80); esfera((0, -.10, .42), .19, liso('#030006', 1), 28, (1, .3, 1.25)); [poe(esfera((0, 0, 0), .042, en('#ff50e0', 7, '#ffffff'), 16, (1.5, .6, .8)), (s * .075, -.18, .46), (0, s * -16, 0)) for s in (-1, 1)]
    [tubo(curva([(s * .12, .02, .72), (s * .34, .02, .92), (s * .62, .02, .84), (s * .72, .02, 1.02)], 30), np.linspace(.06, .008, 30), liso('#1c0a30', .3, coat=.6), 12) for s in (-1, 1)]; [anel_((0, .30, .05), q, .022, en(TRV, 3.4, TR2), 1, 1, (0, 0, 0), .03, 13) for q in (.80, .98)]; [chama((x, -.25, -1.05), h, .16, ROXO) for x, h in ((-.72, .75), (-.38, .55), (.36, .55), (.72, .78))]; brilho((0, -.7, -.3), '#a040ff', 9)
def lobo(m, olho_, presa, aberta=.0):
    def f(X, Y, Z):
        A = abs(X); d = elipse(X, Y, Z, (0, .12, .10), (.42, .40, .38)); d = une(d, elipse(X, Y, Z, (0, -.26, -.12), (.20, .42, .155)), .12); d = une(d, capsula(A, Y, Z, (.12, -.20, -.02), (.30, .02, .05), .13, .14), .08); d = une(d, capsula(A, Y, Z, (.08, -.20, .21), (.30, -.06, .30), .055, .05), .06)
        d = une(d, elipse(X, Y, Z, (0, -.66, -.06), (.095, .07, .07)), .03); d = une(d, elipse(X, Y, Z, (0, -.18, -.34 - aberta), (.14, .34, .075)), .05 if aberta else .08); d = tira(d, elipse(A, Y, Z, (.175, -.27, .12), (.095, .10, .05)), .03); d = tira(d, elipse(X, Y, Z, (0, -.45, -.24 - aberta * .5), (.17, .40, .030 + aberta * .5)), .02); return une(d, elipse(X, Y, Z, (0, .30, -.30), (.42, .36, .60)), .15)
    macico(f, ((-.7, .7), (-.85, .75), (-1.05, .65)), .021, m)
    for s in (-1, 1): o = torno([(.17, -.06), (.165, .08), (.10, .32), (.002, .52)], m, 24, achata=.45, suave=4); poe(o, (s * .27, .08, .38), (-8, s * 16, s * -14)); q = torno([(.10, 0), (.09, .08), (.05, .25), (.002, .38)], liso('#3a1a2a', .8), 20, achata=.35, suave=3); poe(q, (s * .27, -.0, .42), (-8, s * 16, s * -14)); poe(esfera((0, 0, 0), .052, olho_, 18, (1.35, .7, .75)), (s * .175, -.235, .115), (0, s * -22, 0)); [poe(torno([(.030, .02), (.026, -.04), (.002, -L)], presa, 12), (s * x, y, -.17)) for x, y, L in ((.10, -.55, .17), (.14, -.42, .09), (.05, -.60, .07))]; [poe(torno([(.026, -.02), (.022, .04), (.002, L)], presa, 12), (s * x, y, -.31 - aberta)) for x, y, L in ((.085, -.44, .13), (.11, -.32, .07))]
    esfera((0, -.71, -.03), .070, liso('#120810', .15, coat=1), 18, (1.25, .8, .85))
def pelagem(c1, c2):
    n = No('pelo'); v = n.mapa((9, 9, 2.4)); g = n.ruido(2.2, 6, .6, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.3), (.2, 1.0), (.9, 0.0)); b = n.rampa(g, (.32, srgb(c1)), (.68, srgb(c2))); return n.fim(n('BsdfPrincipled', Base_Color=n.mist(n.conta('MULTIPLY', ao, .85), b, tuple(x * .15 for x in srgb(c1))), Roughness=.55, Normal=n.relevo(g, .9, .05), **{'Sheen_Weight': .4}))
def bestial(n):
    p = osso('#f0e6cc'); o0 = cena(); lobo(pelagem('#3a2c48' if n == 1 else '#241630', '#8a7a98' if n == 1 else '#6a4a86'), en('#ffc030' if n == 1 else '#ff3060', 5, '#fff0c0'), p, 0 if n == 1 else .12); g = np.random.default_rng(4); m = pelagem('#3a2c48' if n == 1 else '#241630', '#a090b0' if n == 1 else '#7a50a0')
    for i in range(150): a = g.uniform(-.35, math.pi + .35) if i % 3 else g.uniform(-1.4, -.2) * 1; s = 1 if i % 2 else -1; a = g.uniform(-1.25, .9); L = g.uniform(.20, .40); q = np.array([s * .43 * math.cos(a), .22, .0 + .50 * math.sin(a) - .10]); tubo(curva([q, q + [s * L * .6, .02, -.04], q + [s * L * .9, .06, -L * .75]], 8), np.linspace(.045, .004, 8), m, 6)
    move(o0, (0, .10, .06), (0, 0, 20), .92)
    if n == 2: [tubo(curva([(s * .20, .05, .52), (s * .52, .05, .72), (s * .66, .0, .50), (s * .80, -.10, .72)], 30), np.linspace(.075, .008, 30), liso('#e0d0b8', .35), 14) for s in (-1, 1)]; [chama((x, .35, -.95), 1.5, .30, ROXO) for x in (-.72, .72)]; [tubo(curva([(-.95 + .22 * i, -.75, -.45), (-.78 + .22 * i, -.78, -.70), (-.72 + .22 * i, -.75, -.98)], 20), .035 * np.sin(np.linspace(.1, 3.0, 20)), en('#ff50a0', 4, '#ffe8f4'), 8) for i in range(3)]
    else: chama((0, .38, -.95), 1.7, .75, ROXO)
    brilho((-.4, -1.0, .5), '#b070ff', 9)
magia('Transmutação Bestial I', 'Trevas')(lambda: bestial(1)); magia('Transmutação Bestial II', 'Trevas')(lambda: bestial(2))
@magia('Troca de Portais', 'Trevas')
def _():
    fig = lambda c, m: [poe(o, c, esc=.78) for o in (torno([(0, 0), (.20, .0), (.21, .05), (.13, .12), (.085, .36), (.13, .42), (.05, .47), (0, .48)], m, 32, suave=4), esfera((0, 0, .60), .145, m, 28))]
    portal((-.48, .0, -.52), .46, 1.0, (-64, 0, 0)); portal((.48, .0, -.52), .46, 1.0, (-64, 0, 0), gira_=-1); fig((-.48, -.05, -.48), prata()); fig((.48, -.05, -.48), ouro()); e = en('#d090ff', 3.6); b = np.linspace(math.pi * .90, math.pi * .16, 50); seta(np.stack([.52 * np.cos(b), 0 * b - .1, .36 + .42 * np.sin(b)], 1), .040, e, .20, 2.8); b = np.linspace(-math.pi * .10, -math.pi * .84, 50); seta(np.stack([.52 * np.cos(b), 0 * b - .1, .30 + .30 * np.sin(b)], 1), .040, e, .20, 2.8); brilho((0, -.6, -.2), '#a040ff', 12)

# ================================================================ LUZ, EQUILÍBRIO, VÁRIOS
@magia('Espírito da Sorte', 'Luz')
def _():
    n = No('esp'); fr = n('LayerWeight', 1, Blend=.4); m = n.fim(n('BsdfPrincipled', Base_Color=(1, .86, .45, 1), Roughness=.12, Transmission_Weight=.4, Emission_Color=n.rampa(fr, (0, srgb('#ffe070')), (.8, srgb('#fff8d8'))), Emission_Strength=.75)); o0 = cena(); macico(lambda X, Y, Z: une(elipse(X, Y, Z, (0, 0, .26), (.20, .18, .20)), une(capsula(X, Y, Z, (0, 0, .08), (0, .0, -.22), .13, .10), capsula(X, Y, Z, (0, 0, -.22), (.10, 0, -.62), .10, .012), .05), .05), ((-.4, .4), (-.35, .35), (-.8, .6)), .018, m)
    [esfera((s * .075, -.165, .28), .032, liso('#5a2a08', .1), 14, (.8, .5, 1.3)) for s in (-1, 1)]; [poe(o, (s * .06, .06, .02), esc=(s, 1, 1)) for s in (-1, 1) for o in (chapa(traco('M0,0 C.10,.42 .52,.78 .78,.62 C.86,.36 .50,.08 0,0Z')[0], lambda d, x, z: .012, m), chapa(traco('M0,0 C.32,.02 .62,-.10 .58,-.34 C.40,-.48 .10,-.26 0,0Z')[0], lambda d, x, z: .012, m))]; move(o0, (0, -.15, .02), (0, 8, 0), 1.05)
    v = liso('#2f9a3a', .3, coat=.4); o1 = cena(); [poe(coracao(.20, .02, v), (0, 0, .15)) and poe(bpy.context.scene.objects[-1], rot=(0, a, 0)) for a in (45, 135, 225, 315)]; tubo(curva([(0, 0), (.06, -.2), (.02, -.38)], 14), .018, v, 8); move(o1, (-.52, -.40, -.55), (0, -14, 0), 1.0); anel_((0, .1, .70), .26, .024, en('#ffe080', 3.4), 1, .32); fagulhas(26, en('#fff0b0', 3.5)); brilho((0, -.3, .2), '#ffd860', 14)
@magia('Fado', 'Luz')
def _():
    m = ouro(); t = np.radians(np.linspace(-58, 238, 90)); P = np.stack([.52 * np.cos(t), 0 * t - .10, .02 + .60 * np.sin(t)], 1); tubo(P, [(.155, .075)] * 90, m, 20); k = ferro(); [esfera(P[i] + [0, -.075, 0], .032, negro(), 12) for i in (8, 18, 28, 61, 71, 81)]; [caixa((0, 0, 0), (.38, .17, .12), m, .03) and poe(bpy.context.scene.objects[-1], P[i], (0, a, 0)) for i, a in ((0, -28), (89, 28))]; e = en('#ffe880', 4.2); estrela((0, -.15, .06), .36, e, 8, .20, .06); [estrela(p, r, e, 4, .16, .03) for p, r in (((-.74, -.3, .66), .22), ((.76, -.3, .58), .17), ((-.70, -.3, -.66), .15), ((.72, -.3, -.70), .20))]; [poe(tubo(np.array([(0, .25, .72), (0, .25, 1.02)]), .02, en('#ffd050', 2.5), 8), rot=(0, a, 0)) for a in range(0, 360, 30)]; brilho((0, -.5, .05), '#ffd860', 14)
@magia('Equinócio', 'Eq')
def _():
    o0 = cena(); s_ = [(math.sin(a) * .46, math.cos(a) * .46) for a in np.linspace(0, math.pi, 40)]; sol = metal('#ffc040', .25, sujo='#6a2a04', gasto=.4); lua = metal('#c8d4f0', .22, sujo='#28304a', gasto=.5); chapa(s_, lambda d, x, z: .20 * math.sqrt(max(0, 1 - (x * x + z * z) / .2125)) + .03, sol, passo=.05); poe(chapa(s_, lambda d, x, z: .20 * math.sqrt(max(0, 1 - (x * x + z * z) / .2125)) + .03, lua, passo=.05), rot=(0, 180, 0)); [esfera((x, -.20 + .9 * (x * x + z * z) * .5, z), r, liso('#7a86a8', .5), 16, (1, .25, 1)) for x, z, r in ((-.16, .16, .075), (-.26, -.08, .055), (-.12, -.22, .06))]
    es = en('#ffa020', 3.2, '#fff0b0'); el = en('#80a8ff', 3.0, '#ffffff'); [poe(torno([(.075, 0), (.06, .08), (.002, .40 if i % 2 == 0 else .26)], es, 4, ang=10), (0, 0, .50)) and poe(bpy.context.scene.objects[-1], rot=(0, a, 0)) for i, a in enumerate(range(12, 180, 26))]; [anel__ for anel__ in ()]; t = np.linspace(math.pi * .53, math.pi * 1.47, 60); [tubo(np.stack([r * np.cos(t), 0 * t, r * np.sin(t)], 1), g * np.sin(np.linspace(.15, 2.99, 60)), el, 10) for r, g in ((.60, .035), (.74, .022), (.88, .014))]; [estrela(p, r, el, 4, .16, .02) for p, r in (((-.70, -.2, .70), .16), ((-.86, -.2, -.42), .11), ((-.56, -.2, -.80), .13))]; tubo(np.array([(0, -.24, -.50), (0, -.24, .50)]), .022, prata(), 10); brilho((.6, -.6, .1), '#ffb040', 9); brilho((-.6, -.6, .1), '#80a0ff', 9)
CORES4 = (('#ff6a10', '#fff0b0'), ('#30a8ff', '#e8faff'), ('#b0e040', '#f8ffd0'), ('#a050ff', '#f4e0ff'))
def envolve(n):
    o0 = cena(); espada_(acoc(), ouro(), 1.72, .135, gema('#ffffff', .5)); move(o0, (-.62, -.05, -.62), (0, 45, 0), 1.0); d = np.array([.7071, 0, .7071]); u = np.array([.7071, 0, -.7071]); v = np.array([0, 1., 0]); t = np.linspace(0, 1, 200)
    for k, (c, w) in enumerate(CORES4): a = t * 2 * np.pi * (1.6 if n == 1 else 2.3) + k * math.pi / 2; r = (.27 if n == 1 else .33) * (1 - .55 * t); P = np.array([-.62, -.05, -.62]) + d * (.05 + 1.62 * t)[:, None] + (u * np.cos(a)[:, None] + v * np.sin(a)[:, None]) * r[:, None]; tubo(P, (.030 if n == 1 else .042) * np.sin(np.linspace(.12, 3.08, 200)) ** .7, en(c, 3.8, w), 10); esfera(P[0], .05 if n == 1 else .07, en(c, 3.8, w), 16)
    if n == 2: [anel_((-.60, -.05, -.60), r, .018, en('#ffffff', 2.4), 1, 1, (0, 0, 0), .03, 8) for r in (.42,)]; estrela((.62, -.20, .62), .36, en('#ffffff', 3.6), 8, .14, .03)
    [esfera((x, -.1, z), .03, en(CORES4[i % 4][0], 4, CORES4[i % 4][1]), 10) for i, (x, z) in enumerate(((-.7, .2), (-.35, .62), (.1, .85), (.8, -.1), (.45, -.55), (0, -.8), (-.82, .75), (.82, -.78)))]; brilho((0, -.8, 0), '#ffffff', 8)
magia('Envolver Elemento I', 'Vários')(lambda: envolve(1)); magia('Envolver Elemento II', 'Vários')(lambda: envolve(2))
@magia('Invocar Espírito da Natureza I', 'Vários')
def _():
    n = No('nat'); fr = n('LayerWeight', 1, Blend=.35); g = n.ruido(3, 6, .8, n.mapa()); b = n.rampa(g, (.35, srgb('#0e5a34')), (.65, srgb('#5ae08a'))); m = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.35, Emission_Color=n.mist(fr, b, srgb('#c8ffd8')), Emission_Strength=n.conta('ADD', .22, n.conta('MULTIPLY', fr, .9)))); o0 = cena()
    def f(X, Y, Z): A = abs(X); d = elipse(X, Y, Z, (0, .10, .08), (.25, .28, .26)); d = une(d, capsula(X, Y, Z, (0, -.02, .0), (0, -.36, -.38), .19, .10), .10); d = une(d, elipse(X, Y, Z, (0, -.40, -.42), (.105, .09, .08)), .04); d = tira(d, elipse(A, Y, Z, (.17, -.10, .02), (.05, .08, .055)), .02); d = une(d, capsula(A, Y, Z, (.20, .12, .18), (.52, .12, .28), .085, .02), .05); return une(d, capsula(X, Y, Z, (0, .22, -.05), (0, .32, -1.1), .22, .40), .12)
    macico(f, ((-.7, .7), (-.6, .8), (-1.1, .5)), .020, m); [esfera((s * .175, -.13, .03), .045, en('#ffffc0', 6), 14) for s in (-1, 1)]; ch = en('#b0ff90', 2.6, '#ffffe0')
    for s in (-1, 1): [tubo(curva([(s * a, .08, b_) for a, b_ in q], 24), np.linspace(g0, .010, 24), ch, 10) for q, g0 in (([(.10, .28), (.24, .52), (.52, .66), (.66, .98)], .045), ([(.24, .52), (.18, .74), (.26, .94)], .032), ([(.44, .62), (.44, .80), (.40, .92)], .028), ([(.56, .72), (.76, .74), (.88, .88)], .026))]
    move(o0, (0, 0, -.08), (0, 0, 16), .95); v = liso('#5ad060', .4, emite=.35); r = np.random.default_rng(2); [poe(chapa(traco('M0,-.12 C.09,-.04 .09,.06 0,.15 C-.09,.06 -.09,-.04 0,-.12Z')[0], lambda d, x, z: .01, v), (.80 * math.cos(a) + r.uniform(-.08, .08), -.2, .78 * math.sin(a) - .05), (r.uniform(-40, 40), r.uniform(0, 360), 0), r.uniform(.7, 1.2)) for a in np.linspace(math.pi * .98, math.pi * 2.02, 11)]; [esfera((x, -.2, z), .04, en(c, 4, w), 12) for (c, w), (x, z) in zip(CORES4, ((-.82, .30), (.84, .34), (-.62, -.55), (.62, -.58)))]; brilho((0, -.7, .3), '#90ff90', 8)

# ================================================================ FOGO
@magia('Estouro Flamejante', 'Fogo')
def _():
    g = np.random.default_rng(5)
    for i, a in enumerate(np.linspace(0, 360, 13)[:-1]): o0 = cena(); chama((0, 0, .16), .80 if i % 2 == 0 else .58, .17); move(o0, (0, .05, 0), (0, a + g.uniform(-5, 5), 0))
    esfera((0, -.10, 0), .24, en('#ffb030', 8, '#ffffe0'), 32); anel_((0, -.05, 0), .36, .022, en('#ff9020', 4), ond=.05, k=9); fagulhas(34, en('#ffb040', 4)); brilho((0, -.5, 0), '#ff7a20', 26)
@magia('Explosão Ígnea', 'Fogo')
def _():
    o0 = maozona(pele_()); move(o0, (-.62, .1, -.62), (0, 48, 0), .52)
    for i, (a, L, w) in enumerate(((22, .95, .16), (36, 1.25, .20), (50, 1.35, .24), (64, 1.22, .20), (78, .92, .16))): o1 = cena(); chama((0, 0, .1), L, w); move(o1, (-.22, -.12 - .02 * i, -.20), (0, a, 0))
    m = rochoso('#3a2018', '#0a0302'); [rocha((x, -.25, z), r, m, i) for i, (x, z, r) in enumerate(((.12, .72, .07), (.62, .30, .06), (.72, .72, .09), (.38, .05, .045), (-.12, .42, .05)))]; fagulhas(34, en('#ffb040', 4), (-.3, .95), (-.3, .95)); brilho((.2, -.5, .2), '#ff7a20', 22)
@magia('Lâmina de Fogo', 'Fogo')
def _():
    q = No('aq'); s = q('SeparateXYZ', 2, Vector=q('TexCoord', 3)); em = q.rampa(s, (.10, 0.0), (.9, 1.0)); lm = q.fim(q('BsdfPrincipled', Base_Color=(.8, .6, .45, 1), Metallic=1.0, Roughness=.25, Emission_Color=(*srgb('#ff6a14'), 1), Emission_Strength=.7)); o0 = cena(); espada_(lm, ouro(), 1.62, .13, gema('#ff3010', .8))
    for i, (z, h, l, dx) in enumerate(((.10, .62, .13, -.05), (.32, .70, .16, .08), (.56, .74, .17, -.07), (.82, .78, .17, .06), (1.08, .85, .16, -.02))): o1 = cena(); chama((0, 0, 0), h, l); move(o1, (dx * 1.6, .07, z), (0, dx * 130, 0))
    move(o0, (-.60, -.05, -.60), (0, 45, 0)); fagulhas(28, en('#ffb040', 4), r=(.008, .02)); brilho((.1, -.5, .2), '#ff7a20', 18)
@magia('Mãos Flamejantes', 'Fogo')
def _():
    for s in (-1, 1): o0 = maozona(pele_()); [poe(o, esc=(s, 1, 1)) for o in bpy.context.scene.objects if o not in o0]; move(o0, (s * .40, .12, -.52), (-10, s * 16, s * -20), .66)
    chama((-.02, -.18, -.22), 1.25, .36); chama((-.48, -.10, -.05), .85, .20); chama((.48, -.10, -.05), .85, .20); fagulhas(30, en('#ffb040', 4), cz=(-.2, .95)); brilho((0, -.5, .1), '#ff7a20', 22)

# ================================================================ AR
VN = lambda f=1.6: en('#a8fff0', f, '#ffffff')
def folha_(c, a, s=1.0): poe(chapa(traco('M0,-.10 C.07,-.03 .07,.05 0,.13 C-.07,.05 -.07,-.03 0,-.10Z')[0], lambda d, x, z: .008, pano('#6aa84a', veludo=.2)), c, (30, a, 20), s)
@magia('Fissura no Ar', 'Ar')
def _():
    t = np.linspace(-1.05, 1.05, 80)
    for k, (r, g, y, f) in enumerate(((1.02, .135, -.20, 2.6), (.80, .06, -.05, 1.8), (1.20, .05, -.1, 1.8))): A = []; [A.append([(r * math.cos(a) - .62 + dx, y + yy, r * math.sin(a)) for dx, yy in ((-g * (math.cos(a * 1.5) ** 1 if abs(a) < 1.05 else 0), 0), (0, -.05 * math.cos(a * 1.45)), (g * .25 * math.cos(a * 1.45), 0), (0, .05 * math.cos(a * 1.45)))]) for a in t]; loft(np.array(A), VN(f), ang=30)
    [tubo(np.array([(-.95, .1, z), (-.95 + L, .1, z)]), [.004, .02], VN(1.4), 8) for z, L in ((.55, .95), (.25, 1.05), (-.10, 1.1), (-.42, 1.0), (-.70, .75))]; [folha_((x, -.2, z), a, .9) for x, z, a in ((.70, .62, 40), (.62, -.66, 120), (-.55, .78, 200))]; o0 = cena(); brilho((.3, -.6, 0), '#90ffe8', 14)
@magia('Lufada de Vento', 'Ar')
def _():
    def onda(z, x1, r, s, g, y, x0=-1.1): a = np.linspace(-math.pi / 2, math.pi * 1.25, 60); R = r * np.linspace(1, .35, 60); c = np.stack([x1 + R * np.cos(a), 0 * a + y, z + s * (r + R * np.sin(a))], 1); P = np.vstack([np.linspace((x0, y, z + s * .06), c[0], 40)[:-1], c]); P[:39, 2] += .05 * np.sin(np.linspace(0, 6, 39)); tubo(P, g * np.r_[np.linspace(.1, 1, 60), np.linspace(1, .35, 39)], VN(1.7), 12)
    onda(.18, .38, .26, 1, .058, -.15); onda(-.02, .62, .20, -1, .050, -.25); onda(-.30, .10, .24, -1, .055, -.10); onda(.55, -.05, .15, 1, .036, 0); onda(-.60, .55, .12, -1, .030, .05, -.4); [folha_((x, -.35, z), a, 1.1) for x, z, a in ((-.45, .42, 60), (.05, .02, 110), (.80, .38, 20), (-.70, -.62, 150), (.42, -.42, 300))]; brilho((.2, -.7, .2), '#90ffe8', 10)
@magia('Passos Leves', 'Ar')
def _():
    o0 = cena(); bota(0, 70, couro('#4a7a6a', '#0c1c18'), couro('#c8a050', '#3a2408')); move(o0, (-.10, -.05, -.05), (0, 8, 0), .66); mp = pano('#f4fbf8', '#5a8a88', veludo=.2, brilho=.6)
    for f, (n, L0, w) in enumerate(((7, .80, .085), (5, .52, .075), (4, .32, .065))): [poe(poe(chapa(traco(f'M0,-{w*.5} C{L*.3},-{w} {L*.8},-{w*1.1} {L},0 C{L*.8},{w*.7} {L*.3},{w*.8} 0,{w*.5}Z', 12)[0], lambda d, x, z: .004 + min(d, .05) * .35, mp, passo=.1, niveis=(.03,)), rot=(0, -(70 - i * 90 / n), 0)), (.10, -.34 - .05 * f, -.02)) for i in range(n) for L in (L0 * (1 - .07 * i),)]
    for z, r, y in ((-.78, .78, -.1), (-.60, .60, -.25), (-.90, .52, -.35)): t = np.linspace(.1, 4.6, 80); tubo(np.stack([-.05 + r * np.cos(t), y + .3 * r * np.sin(t), z + .03 * t], 1), .026 * np.sin(np.linspace(.1, 3.05, 80)), VN(1.8), 10)
    fagulhas(16, VN(2.5)); brilho((0, -.7, -.5), '#90ffe8', 8)
@magia('Retorno', 'Ar')
def _():
    t = np.linspace(-.15 * math.pi, 1.50 * math.pi, 110); seta(np.stack([.72 * np.cos(t), 0 * t + .05, .70 * np.sin(t)], 1), .055, VN(1.9), .30, 3.0); [tubo(np.stack([r * np.cos(t), 0 * t + y, r * np.sin(t)], 1), .018 * np.sin(np.linspace(.1, 3.0, 110)), VN(1.4), 8) for r, y in ((.86, .15), (.58, -.05))]; o0 = cena(); P = curva([(.0, -1.3), (-.02, -.5), (0, .5)], 30); tubo(P, .085, madeira('#7d4c27', '#2a1507'), 18); from armas import gume, FIO
    poe(chapa(traco('M-.26,.26 L-.26,-.24 C0,-.22 .2,-.24 .34,-.40 C.44,-.52 .52,-.58 .60,-.62 C.74,-.30 .78,.10 .70,.42 C.54,.30 .36,.24 .2,.24Z')[0], lambda d, x, z: gume(d, x, .12, .19), acoc(), ang=16, **FIO), (0, 0, .25), esc=1.2); tiras(-1.15, -.5, .088, couro('#2a5a50'), .07); move(o0, (-.12, -.25, .06), (0, 40, 0), .52); brilho((0, -.7, 0), '#90ffe8', 9)
@magia('Volí Tyfónas', 'Ar')
def _():
    for k in range(5): espiral((0, -.05, 0), .06, .80, -.92, .72, 5.2, .034 if k < 3 else .018, VN(1.5 if k < 3 else 2.4), .38, 420, k * 1.256)
    m = fumo('#9adcd0', .10, .55); torno([(.05, -.95), (.12, -.6), (.24, -.2), (.42, .2), (.66, .62), (.72, .75)], m, 50, suave=5, tampas=False); [rocha((r * math.cos(a), -.30, z), .04, rochoso(), int(a * 9)) for r, a, z in ((.55, .3, .25), (.6, 2.8, .10), (.38, 1.2, -.35), (.75, 5.6, .50))]; [folha_((x, -.4, z), a) for x, z, a in ((.72, -.10, 30), (-.62, -.32, 140), (-.80, .35, 80), (.42, -.62, 210))]; nevoa([(-.55, .25, .85, .22), (0, .25, .92, .26), (.55, .25, .86, .22), (.9, .3, .8, .2), (-.9, .3, .8, .2)], fumo('#5a8a88', .08), .04, rug=.03); [raio((x, .0, .72), (x * 1.3, -.1, .10), en('#d8fff4', 4), .014, .2, 7, 1, i) for i, x in enumerate((-.62, .66))]; brilho((0, -.8, 0), '#90ffe8', 8)

# ================================================================ ELETRICIDADE
EL = lambda f=5: en('#5a70ff', f, '#ffffff')
@magia('Golpe Elétrico', 'Eletricidade')
def _():
    o0 = cena(); haste(-.95, .55, .055, madeira('#4d2c18', '#160a05'), .055, 0); tiras(-.85, -.30, .058, couro('#2a3a7a'), .05); esfera((0, 0, -1.0), .085, latao(), 20); m = aco(); caixa((0, 0, .55), (.62, .34, .34), m, .05); [caixa((s * .34, 0, .55), (.10, .40, .40), latao(), .03) for s in (-1, 1)]; poe(cp_('M.05,.13 L-.09,-.01 L-.01,-.01 L-.05,-.13 L.09,.02 L.01,.02Z', .012, EL(4)), (0, -.18, .55)); move(o0, (-.02, -.10, -.06), (0, -38, 0), .98)
    p = (-.40, -.2, .42); [raio(p, q, EL(), g, .14, 9, 3, i) for i, (q, g) in enumerate((((.95, -.1, .92), .030), ((.92, -.1, .10), .034), ((.40, -.1, -.92), .030), ((-.98, -.1, -.20), .026), ((-.55, -.1, 1.0), .022)))]; esfera(p, .001, EL(), 6); fagulhas(20, EL()); brilho((-.1, -.7, .4), '#7a90ff', 18)
@magia('Golpe Veloz', 'Eletricidade')
def _():
    o0 = cena(); espada_(acoc(), prata(), 1.50, .12, gema('#4060ff', .9)); move(o0, (-.30, -.20, -.70), (0, 34, 0), .98); t = np.linspace(.0, 1.0, 70)
    for k, (r, g) in enumerate(((1.32, .040), (1.12, .055), (.92, .035), (.72, .022))): a = math.radians(56) + t * math.radians(74); tubo(np.stack([-.30 + r * np.cos(a), 0 * a - .02 + .03 * k, -.70 + r * np.sin(a)], 1), g * (1 - t) ** .8 + .002, EL(3.4), 10)
    P = lambda s: (-.30 + s * math.sin(math.radians(34)), -.26, -.70 + s * math.cos(math.radians(34))); [raio(P(a), P(b), EL(), .020, .16, 9, 3, i + 3) for i, (a, b) in enumerate(((.05, .85), (.6, 1.5)))]; [raio(P(1.3), q, EL(), .018, .18, 6, 1, 9 + i) for i, q in enumerate(((.95, -.2, .95), (.98, -.2, .35)))]; fagulhas(18, EL()); brilho((.1, -.7, .3), '#7a90ff', 15)

if __name__ == '__main__':
    pasta, tam = sys.argv[1], int(sys.argv[2]); ids = sys.argv[3:] or list(M); erro = []
    for id in ids:
        f, nome, el = M[id]; t = time.time()
        try: nova(); placa(el); f(); foto(f'{pasta}/{id}.png', tam, int(os.environ.get('AM', 64))); print('ok', id, round(time.time() - t, 1), flush=True)
        except Exception: print('ERRO', id, traceback.format_exc()[-700:], flush=True)
