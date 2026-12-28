"""Punho fechado esculpido (medidas de uma mão adulta, em centímetros): palma para a frente, polegar por cima dos dedos."""
from corpo3d import *
from comidas3d import volume
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def osso_c(P, Q, R, chato=1.0, lado=None):
    """Distância a uma cadeia de ossos com grossura variável; devolve também a posição ao longo dela."""
    Q, d, s0, best = np.asarray(Q, float), None, 0, None
    for i in range(len(Q) - 1):
        u = Q[i + 1] - Q[i]; L = np.linalg.norm(u); t = np.clip(sum((P[k] - Q[i][k]) * u[k] for k in range(3)) / (L * L), 0, 1); v = [P[k] - Q[i][k] - t * u[k] for k in range(3)]
        if lado is not None: q = sum(v[k] * lado[k] for k in range(3)); v = [v[k] + lado[k] * q * (1 / chato - 1) for k in range(3)]
        w = t * t * (3 - 2 * t); r = R[i][0] * (1 - w) + R[i][1] * w - R[i][2] * 4 * t * (1 - t); e = np.sqrt(sum(x * x for x in v)) - r; d = e if d is None else su(d, e, .10)
    return d
#            nó da mão            compr. dos ossos    grossura             fecha
DED = dict(ind=((-3.05, 1.45, 8.45), (4.30, 2.55, 2.2), (1.12, 1.13, 1.10, .96), (81, 98, 90), .020),
           med=((-.92, 1.75, 8.80), (4.65, 2.80, 2.35), (1.14, 1.16, 1.12, .98), (83, 96, 95), -.010),
           anu=((1.18, 1.60, 8.45), (4.35, 2.60, 2.3), (1.10, 1.12, 1.08, .94), (84, 95, 95), -.030),
           min=((3.08, 1.25, 7.75), (3.60, 1.95, 2.0), (1.00, 1.00, .97, .84), (84, 95, 92), -.060))
def cadeia(n):
    b, L, r, a, ab = DED[n]; Q = [np.array(b)]; g = 0; dirs = []
    for l, x in zip(L, a): g += math.radians(x); d = np.array([ab * (1 if len(Q) < 2 else 1.6), -math.sin(g), math.cos(g)]); d /= np.linalg.norm(d); Q.append(Q[-1] + d * l); dirs.append(d)
    return np.array(Q), r, dirs
POL = np.array([(-1.9, .55, 1.5), (-4.10, -1.35, 4.35), (-3.20, -4.45, 6.40), (-.85, -5.05, 6.45)])
@item('golpe-desarmado', rot=-14, giro=-10, inc=4)
def _():
    pa = np.float32; J = {n: cadeia(n) for n in DED}; ax = POL[3] - POL[2]; Lp = np.linalg.norm(ax); ax /= Lp; dn = np.array([0, -1, .42]); dn -= ax * (dn @ ax); dn /= np.linalg.norm(dn); sd = np.cross(ax, dn)
    def campo_(X, Y, Z):
        P = (X, Y, Z); el = lambda c, r: elipse(X, Y, Z, c, r); w = np.clip(Z / 8.5, 0, 1); lx = 2.85 + 1.15 * w ** .7; cy = .95 + .45 * w; cx = .05 * w
        # corpo da mão: oval larga que afina no pulso; dorso levemente abaulado
        q = np.sqrt(((X - cx) / lx) ** 2 + ((Y - cy) / (1.75 - .15 * w)) ** 2 + 1e-6); m = (q - 1) * 1.6; m = -su(-m, -(Z - 7.5 + .10 * (X + .8) ** 2), 1.2); m = np.maximum(m, -Z - 1.6)
        for n, (Q, r, D) in J.items(): m = su(m, osso_c(P, [(Q[0][0] * .55, 1.6, 2.2), Q[0]], [(.7, 1.02, 0)]), .9)
        pal = su(el((2.35, -.15, 3.2), (1.55, 1.45, 3.1)), el((2.7, -.05, 5.6), (1.25, 1.15, 1.9)), .6); m = su(m, pal, .55)
        te = su(osso_c(P, POL[:2], [(1.55, 1.42, -.18)]), el((-2.35, -.75, 2.9), (1.75, 1.45, 2.3)), .7); m = su(m, te, .30); m = su(m, osso_c(P, [(-3.0, 1.3, 7.4), (-3.7, -.3, 4.9)], [(.9, 1.0, .1)]), .9)
        # linhas da palma
        for A, f in ((curva([(-.55, 0, 6.6), (-.45, 0, 4.6), (-.25, 0, 2.6), (-.15, 0, .7)], 30), .07), (curva([(3.7, 0, 5.4), (2.2, 0, 5.2), (.8, 0, 5.8)], 24), .11), (curva([(3.4, 0, 3.6), (1.7, 0, 4.0), (.2, 0, 5.0)], 24), .10)):
            d = np.min([np.hypot(X - a[0], Z - a[2]) for a in A], 0); m = m + f * np.clip((cy - .3 - Y) / 1.1, 0, 1) * np.exp(-(d / .17) ** 2)
        for z0, x0, x1, am in ((1.5, -3.9, -1.2, .05), (2.15, -4.1, -1.1, .055), (2.85, -4.3, -1.2, .05), (3.5, -4.3, -1.7, .04), (1.1, 1.2, 3.9, .04), (2.0, 1.6, 4.1, .04)): u = np.clip((X - x0) / (x1 - x0), 0, 1); m = m + am * np.exp(-((Z - z0 - .55 * u * (1 if x0 < 0 else -.6) - .05 * np.sin(X * 4 + z0)) / .055) ** 2) * np.sin(np.pi * u) * (Y < cy)
        # tendões e nós no dorso
        for n, (Q, r, D) in J.items(): m = su(m, el(tuple(Q[0] + [0, .22, .16]), (.86, .95, .92)), .38)
        ds = None
        for n, (Q, r, D) in J.items():
            d = osso_c(P, Q, [(r[0], r[1], .04), (r[1], r[2], .0), (r[2], r[3], .0)], .97, (1, 0, 0)); o = (D[0] - D[1]); o /= np.linalg.norm(o)
            for s in (-1, 1): d = su(d, el(tuple(Q[1] + o * .13 + [s * .34, 0, 0]), (.54 * r[1], .80 * r[1], .80 * r[1])), .25)
            o2 = D[1] - D[2]; o2 /= np.linalg.norm(o2); 
            for s in (-1, 1): d = su(d, el(tuple(Q[2] + o2 * .10 + [s * .38, 0, 0]), (.64 * r[2], .90 * r[2], .92 * r[2])), .22)
            # pregas da pele sobre a junta do meio e a da ponta
            for (j, off, fr) in ((2, -.42, .050), (2, -.24, .030), (2, .02, .042), (2, .24, .024), (1, .30, .022), (1, .52, .022)): u = D[1]; z = sum((P[k] - Q[j][k]) * u[k] for k in range(3)) if j == 2 else -sum((Q[1][k] + D[1][k] * -off - P[k]) * u[k] for k in range(3)); z = z - off if j == 2 else z; d = d + fr * np.exp(-((z + .04 * np.sin(X * 7 + j)) / .045) ** 2) * (Y < Q[1][1] + .2)
            ds = d if ds is None else su(ds, d, .045)
        m = su(m, ds, .10)
        # polegar por cima
        t = osso_c(P, POL, [(1.45, 1.28, .05), (1.24, 1.08, .08), (1.06, .90, -.04)]); v = [P[k] - POL[2][k] for k in range(3)]; a = sum(v[k] * ax[k] for k in range(3)); s = sum(v[k] * sd[k] for k in range(3)); h = sum(v[k] * dn[k] for k in range(3)); t = su(t, el(tuple(POL[2] + dn * .12 + [-.10, 0, .10]), (.92, .92, .92)), .3); t = su(t, el(tuple(POL[1] + np.array([-.30, .1, .0])), (1.05, 1.1, 1.1)), .4)
        for off, fr in ((-.30, .035), (-.08, .045), (.14, .04), (.34, .028)): t = t + fr * np.exp(-((a - off - .05 * np.sin(s * 5 + off * 9) - .10 * s * s) / .05) ** 2) * (h > -.1)
        an, bn = (a - (Lp - .06)) / .76, s / .56; un = (np.abs(an) ** 3.4 + np.abs(bn) ** 3.4) ** (1 / 3.4) - 1; t = t + (.085 * np.exp(-(un / .10) ** 2) + .05 * (un < 0)) * (h > .15)
        return su(m, t, .06)
    pe = pele_m('#b8794f', '#a84432', .46); o = volume(campo_, ((-6.0, 4.6), (-6.2, 4.0), (-1.7, 11.0)), .062, pe, 1); V = verts(o)
    # antebraço, por dentro da atadura
    T = np.linspace(0, 2 * np.pi, 120, endpoint=False); Zs = np.linspace(-10.4, -1.0, 70); k = np.clip((-Zs - 1) / 11, 0, 1); A = []
    for z, u in zip(Zs, k): rx, ry = 2.72 + 1.15 * u ** 1.1, 1.72 + 1.45 * u ** 1.0; c = np.stack([rx * np.sign(np.cos(T)) * np.abs(np.cos(T)) ** .92, .95 + .15 * u + ry * np.sign(np.sin(T)) * np.abs(np.sin(T)) ** .92, np.full(120, z)], 1); f = np.sin(T) < 0; c[:, 1] -= np.where(f, 1, 0) * ((.20 * np.exp(-((c[:, 0] + .35) / .22) ** 2) + .18 * np.exp(-((c[:, 0] - .35) / .20) ** 2)) * (1 - u) ** 1.5 + .45 * u * np.exp(-((c[:, 0] + 1.3) / 1.4) ** 2)); A.append(c)
    br = loft(np.array(A), pe, ang=80)
    atrib(o, 'dobra', np.full(len(V), 9.0)); nos = np.zeros(len(V))
    for n, (Q, r, D) in J.items(): nos = np.maximum(nos, .85 * np.exp(-(np.linalg.norm(V - Q[1] - [0, -.4, .5], axis=1) / .85) ** 2)); nos = np.maximum(nos, .45 * np.exp(-(np.linalg.norm(V - Q[2] - [0, -.6, 0], axis=1) / .6) ** 2)); nos = np.maximum(nos, .8 * np.exp(-(np.linalg.norm(V - Q[0] - [0, .8, .6], axis=1) / .9) ** 2))
    nos = np.maximum(nos, .5 * np.exp(-(np.linalg.norm(V - POL[2] - dn, axis=1) / .8) ** 2)); nos = np.maximum(nos, .55 * np.exp(-(np.linalg.norm(V - POL[3] - ax * .6, axis=1) / .55) ** 2)); atrib(o, 'rubor', nos)
    # unha do polegar
    U, S_ = np.linspace(-1, 1, 26), np.linspace(-1, 1, 22); G = []
    for u in U:
        lin = []
        for s in S_: k = (1 - abs(u) ** 3.4 * .0) ; sx, ux = s * .53 * (1 - .10 * max(0, u) ** 4), u * .73; ux = ux + (.10 * (1 - s * s) if u > .6 else 0) * (u - .6) / .4 - (.16 * s * s * -1 if u < -.6 else 0) * (-u - .6) / .4; r_ = .985 - .07 * max(0, u); lin.append(POL[3] + ax * (-.06 + ux) + sd * sx + dn * (math.sqrt(max(0, r_ ** 2 - sx ** 2)) - .02 - .16 * max(0, u - .1) ** 2))
        G.append(lin)
    G = np.array(G); un = No('unha'); ps = un('SeparateXYZ', 0, Vector=un('TexCoord', 3)); loft(np.concatenate([G, (G - dn * .05)[::-1]]), liso('#c98a68', .34, coat=.25), ang=80)
    [(q.data.transform(Matrix.Scale(.01, 4)), q.data.update()) for q in S().objects if q.type == 'MESH']; lin = LINHO_('#ecd6b0'); B = np.array(A).reshape(-1, 3) * .01; H = V[(V[:, 2] < 1.6)] * .01; g = np.random.default_rng(6); den = np.vstack([B + (np.roll(B, 0, 0) - B), H]); fino = np.array(A); dz = np.repeat(np.linspace(-.104, .012, 260), 160); tt_ = np.tile(np.linspace(0, 2 * np.pi, 160, endpoint=False), 260); rx = np.interp(dz, Zs * .01, np.abs(fino[:, :, 0]).max(1) * .01); y0 = np.interp(dz, Zs * .01, fino[:, :, 1].min(1) * .01); y1 = np.interp(dz, Zs * .01, fino[:, :, 1].max(1) * .01); D_ = np.vstack([np.stack([rx * np.cos(tt_), (y0 + y1) / 2 + (y1 - y0) / 2 * np.sin(tt_), dz], 1), H])
    for k, d in enumerate(np.linspace(-.080, -.016, 5)): faixa_pano(D_, np.array([0, .0105, d]), (.12 * math.sin(k * 2.1), (.07 * math.cos(k * 1.7)), 1), .026, lin, (0, 1, 0), folga=.0016 + .0008 * (k % 2), seed=k)
    escala_tudo(10)
