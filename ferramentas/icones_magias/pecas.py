"""Peças que se repetem nos símbolos: mão, pessoa, seta, espada, rocha, gelo, gota, portal, vento, chama."""
from luz import *
cs_ = lambda g: (math.cos(math.radians(g)), math.sin(math.radians(g)))
def tr(p, g=0, e=1.0, d=(0, 0), v=1):
    """Gira g graus, escala e, vira (v = -1 espelha x) e leva a d. Aceita pontos ou formas."""
    if hasattr(p, 'geom_type'): return translate(rotate(scale(p, e * v, e, origin=(0, 0)), g, origin=(0, 0)), *d)
    c, s = cs_(g); p = np.asarray(p, float) * [e * v, e]; return p @ np.array([[c, s], [-s, c]]) + d
def linhas(c, L, w=.009, pontas=(.1, .4), forca=1.0, n=40, reta=False):
    for p in L: c.linha(p if reta or len(p) < 3 else curva(p, n), w, pontas, forca)
    return c
def caps(segs, liso=.02, n=700, m=1.35): x, y, X, Y = malha(n, m); return contorno(capsulas(segs, X, Y, liso), x, y)
def gota(c, r, g=0, comp=2.1):
    """Gota: bola em c, ponta para cima (girada g)."""
    a = np.linspace(-.5, math.pi + .5, 50); p = np.c_[np.cos(a), -np.sin(a)]; pt = np.array([0, comp]); q = bez(f'M {p[-1][0]},{p[-1][1]} C {p[-1][0] * .78},{p[-1][1] + .55} -.12,{comp - .6} 0,{comp} C .12,{comp - .6} {p[0][0] * .78},{p[0][1] + .55} {p[0][0]},{p[0][1]}'); return Polygon(tr(np.vstack([p, q[1:-1]]) * r, g, 1, c)).buffer(0)
def cristal(c, p, g, L, w, larg=.0135):
    """Cristal de gelo saindo de p na direção g."""
    q = lambda *z: tr(z, g, 1, p); c.polig(q((0, -w * .55), (L * .62, -w), (L, 0), (L * .70, w * .85), (0, w * .6)), larg); c.linha(q((L * .02, w * .1), (L * .66, -w * .12), (L, 0)), larg * .6); c.linha(q((L * .62, -w), (L * .66, -w * .12), (L * .70, w * .85)), larg * .6); return c
def floco(c, p, r, g=0, w=.011, ramos=((.45, .22), (.72, .20))):
    for i in range(6):
        c.linha(tr([(.08, 0), (r, 0)] if r > .3 else [(0, 0), (r, 0)], g + 60 * i, 1, p), w, (0, .25))
        for d, l in ramos: [c.linha(tr([(r * d, 0), (r * (d + l * .8), s * r * l)], g + 60 * i, 1, p), w * .8, (0, .5)) for s in (-1, 1)]
    return c
def rocha(c, p, r, seed=0, w=.016, lados=8, ach=1.0, fac=True):
    """Pedra facetada."""
    g = np.random.default_rng(seed); a = np.linspace(0, 2 * math.pi, lados, endpoint=False) + g.uniform(-.22, .22, lados) + g.uniform(0, 1); q = np.c_[np.cos(a), np.sin(a) * ach] * r * g.uniform(.84, 1.08, (lados, 1)) + p; c.polig(q, w)
    if fac:
        n = 3 if lados < 8 else 4; a2 = np.linspace(0, 2 * math.pi, n, endpoint=False) + g.uniform(0, 1.5); m = np.c_[np.cos(a2), np.sin(a2) * ach] * r * .42 + p + [-r * .06, r * .10]; c.linha(np.vstack([m, m[:1]]), w * .52)
        for k in m: d = np.hypot(*(q - k).T); j = np.argsort(d)[0]; c.linha([k, q[j]], w * .52)
    return c
def seta(c, a, b, w=.017, cab=.20, larg=.62, haste=.026, pena=.20, enche=None):
    """Flecha de a (penas) até b (ponta)."""
    a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b - a)); g = math.degrees(math.atan2(*(b - a)[::-1])); q = lambda *z: tr(z, g, 1, a); c.polig(q((0, -haste), (L - cab * .7, -haste), (L - cab * .7, haste), (0, haste)), w * .75)
    c.polig(q((L, 0), (L - cab, cab * larg * .62), (L - cab * .74, 0), (L - cab, -cab * larg * .62)), w); c.linha(q((L - cab * .72, 0), (L, 0)), w * .55)
    if pena:
        for s in (-1, 1): c.polig(q((pena * .30, s * haste), (0 - pena * .25, s * pena * .52), (pena * .70, s * pena * .52), (pena * 1.15, s * haste)), w * .8); c.linha(q((pena * .30, s * pena * .52), (pena * .72, s * haste)), w * .5)
    return c
def espada(cam, g, d, e=1.0, enche=.34, forca=1.0, cor=None, w=.0175):
    """Espada inteira (lâmina para cima antes de girar); junta as camadas em cam."""
    T = lambda p: tr(p, g, e, d); k = lambda q: Camada(enche=q, forca=forca, cor=cor); l = k(enche); l.polig(T([(-.082, -.42), (-.088, .62), (0, .96), (.088, .62), (.082, -.42)]), w); l.linha(T([(-.022, -.36), (-.022, .56), (0, .66), (.022, .56), (.022, -.36)]), w * .48, (.1, .1)); cam.append(l)
    m = k(enche); m.polig(T([(-.050, -.49), (.050, -.49), (.045, -.84), (-.045, -.84)]), w * .77); [m.linha(T([(-.048, y), (.048, y - .045)]), w * .48) for y in (-.54, -.61, -.68, -.75)]; m.forma(tr(Point(0, -.90).buffer(.075), g, e, d), w * .85); cam.append(m)
    q = k(enche * 1.2); q.forma(tr(caps([[(-.33, -.375, .040), (-.27, -.425, .030), (-.12, -.455, .036), (0, -.455, .050), (.12, -.455, .036), (.27, -.425, .030), (.33, -.375, .040)]]), g, e, d), w * .9); cam.append(q); return cam
def mao(liso=.018, dedos=None, punho=-1.3):
    """Palma aberta, dedos para cima (caixa ~ .9 × 1.3)."""
    return caps([[(0, -.62, .185), (.0, punho, .150)], [(-.075, -.34, .165), (-.045, -.60, .185)], [(.095, -.34, .160), (.055, -.60, .185)], [(-.170, -.28, .082), (-.245, .02, .070), (-.285, .20, .063), (-.310, .34, .052)], [(-.045, -.24, .082), (-.068, .10, .072), (-.080, .30, .065), (-.086, .455, .053)], [(.080, -.25, .080), (.112, .07, .069), (.134, .25, .062), (.150, .39, .051)], [(.185, -.32, .074), (.270, -.06, .060), (.318, .08, .054), (.352, .19, .045)], [(-.10, -.66, .125), (-.27, -.46, .096), (-.395, -.28, .076), (-.490, -.13, .056)]], liso)
PALMA = ([(-.215, -.20), (-.06, -.265), (.12, -.215), (.235, -.10)], [(-.225, -.315), (-.03, -.40), (.20, -.36)], [(-.205, -.33), (-.075, -.44), (-.045, -.60), (-.09, -.76)])
def pessoa(j, e=1.0, d=(0, 0), v=1, liso=.03, g=0):
    """Pessoa por juntas: cab, pesc, qua, omb1/cot1/mao1, omb2…, joe1/pe1, joe2/pe2 (x, y)."""
    s = [[(*j['cab'], .098)], [(*j['pesc'], .10), (*j['qua'], .088)], [(*j['pesc'], .11), (*j['pesc'], .11)]]; s[0] = [(*j['cab'], .096), (j['cab'][0], j['cab'][1] - .02, .092)]; s[2] = [(j['omb1'][0], j['omb1'][1], .062), (j['omb2'][0], j['omb2'][1], .062)]
    for k in '12': s.append([(*j['omb' + k], .058), (*j['cot' + k], .045), (*j['mao' + k], .040)]); s.append([(*j['qua'], .080), (*j['joe' + k], .058), (*j['pe' + k], .040)]); p, q = np.array(j['pe' + k]), np.array(j.get('bico' + k, (j['pe' + k][0] + .07, j['pe' + k][1] - .02))); s.append([(*p, .040), (*q, .030)])
    return tr(caps(s, liso), g, e, d, v)
DEPE = dict(cab=(0, .74), pesc=(0, .50), qua=(0, .08), omb1=(-.13, .50), cot1=(-.23, .28), mao1=(-.26, .06), omb2=(.13, .50), cot2=(.23, .28), mao2=(.26, .06), joe1=(-.09, -.26), pe1=(-.11, -.62), bico1=(-.17, -.64), joe2=(.09, -.26), pe2=(.11, -.62), bico2=(.17, -.64))
ANDA = dict(cab=(.05, .74), pesc=(.02, .50), qua=(-.02, .08), omb1=(-.06, .50), cot1=(-.24, .34), mao1=(-.20, .12), omb2=(.10, .49), cot2=(.24, .30), mao2=(.40, .40), joe1=(-.14, -.24), pe1=(-.36, -.46), bico1=(-.35, -.55), joe2=(.18, -.20), pe2=(.20, -.58), bico2=(.29, -.59))
def redemoinho(c, p, r0, r1, voltas, bracos=5, ry=1.0, w=.0135, g=0, pontas=(.25, .7), forca=1.0):
    t = np.linspace(0, 1, 260)
    for i in range(bracos): r = r0 + (r1 - r0) * t ** .85; a = g + i * 2 * math.pi / bracos + t * voltas * 2 * math.pi; c.linha(np.c_[p[0] + r * np.cos(a), p[1] + ry * r * np.sin(a)], w, pontas, forca)
    return c
elipse = lambda p, rx, ry, g=0: translate(rotate(scale(Point(0, 0).buffer(1, quad_segs=48), rx, ry), g, origin=(0, 0)), *p)
def portal(cam, p, rx, ry, g=0, seed=0, voltas=.32, enche=.60, fora=1.55, bracos=5, w=.016):
    """Portal: boca escura acesa na borda e arcos girando em volta."""
    a = Camada(False, .85, 0); t = np.linspace(0, 1, 200)
    for i in range(bracos): r = 1.12 + (fora - 1.12) * t ** .8; f = seed + i * 2 * math.pi / bracos + t * voltas * 2 * math.pi; a.linha(tr(np.c_[rx * r * np.cos(f), ry * r * np.sin(f)], g, 1, p), w * .78, (.25, .7))
    b = Camada(True, 1, enche).forma(elipse(p, rx, ry, g), w)
    for i in range(3): r = .84 - .72 * t; f = seed + i * 2 * math.pi / 3 - t * 2.6; b.linha(tr(np.c_[rx * r * np.cos(f), ry * r * np.sin(f)], g, 1, p), w * .5, (.3, .6), .7)
    cam += [a, b]; return cam
def vento(c, L, w=.016, pontas=(.35, .12)):
    """Fios de vento com caracol na ponta: (x0, y, x1, raio, lado)."""
    for x0, y, x1, r, s in L: t = np.linspace(0, 1, 60); a = t * 1.45 * math.pi * 1.1; e = r * (1 - .52 * t); b = np.c_[x1 + e * np.sin(a), y + s * (r - e * np.cos(a)) - s * 0]; c.linha(np.vstack([curva([(x0, y - .02 * s), ((x0 * 2 + x1) / 3, y + .025 * s), ((x0 + 2 * x1) / 3, y - .012 * s), (x1, y)], 60), b[1:]]), w, pontas)
    return c
def risco(c, p, g, L, w=.010, n=3, sep=.09, pontas=(.6, .1)):
    """Riscos de velocidade atrás de algo em p, na direção g."""
    for i in range(n): k = i - (n - 1) / 2; c.linha(tr([(-L * (1 - .22 * abs(k)), k * sep), (0, k * sep)], g, 1, p), w, pontas)
    return c
def faiscas(c, pts, r=.012):
    for x, y, k in pts: c.linha([(x, y), (x + .002, y + .012 * k)], r * k)
    return c
def pontos(c, n, seed, r0=.80, r1=.98, k=(.7, 1.2)): g = np.random.default_rng(seed); return faiscas(c, [(x, y, g.uniform(*k)) for x, y in g.uniform(-.98, .98, (n * 6, 2)) if r0 < math.hypot(x, y) < r1 * 1.25][:n])
sub = lambda *f: Camada(False, .9, 0)
