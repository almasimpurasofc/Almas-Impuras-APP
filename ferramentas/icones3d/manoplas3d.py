"""Manopla de placas gravada e manopla de segurança (de fotos de peças reais). O ornamento sai da própria malha: `corda` e `renda` dão altura e fundo escuro."""
from comidas3d import *
from real import aplica
from scipy.spatial import cKDTree
from coisas3d import couro_b, correia, LINHA, almof, vinco_r
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def torcida(C, r, mat, fios=3, passo=3.0, fecha=False):
    """Barrado torcido (cordão batido na borda da chapa)."""
    C = np.asarray(C, float); C = np.vstack([C, C[:1]]) if fecha else C; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = d[-1]; n = max(24, int(L / (r * .34))); t = np.linspace(0, L, n); P = np.stack([np.interp(t, d, C[:, i]) for i in range(3)], 1); a = np.linspace(0, 2 * np.pi, 20, endpoint=False); k = 1 + .26 * np.cos(fios * a); sec = np.stack([k * np.cos(a), k * np.sin(a)], 1)
    if not fecha: e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 4 + .45); return tubo(P, np.stack([r * e, r * e], 1), mat, sec=sec, torce=L / r / passo * 2, ang=70)
    return tubo(P, r, mat, sec=sec, torce=round(L / r / passo * 2 * fios / (2 * np.pi)) * 2 * np.pi / fios, ang=70)
def sup(c, s, e): return np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
def anel_e(w, h, a, e=2.3): c, s = sup(np.cos(a), np.sin(a), e); return np.stack([w * s, -h * c], -1)
def cravo3(p, n, r, mat): return rebite(tuple(p), r, mat, tuple(n))
# ---- manopla de placas: o ornamento é gravado na própria malha (relevo e escuro do fundo saem da mesma conta)
def aco_g(claro='#f0f1f3', escuro='#2a2a2c', rug=.29):
    """Aço polido; o atributo 'fundo' (0 a 1) é o fundo escurecido da gravação."""
    n = No('aco_g'); v = n.mapa(); a = n('Attribute', 2, dict(attribute_name='fundo')); g = n.ruido(3.0, 8, .5, v); g2 = n.ruido(40, 5, 0, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.10), (.25, 1.0), (.85, 0.0)); m = n.rampa(g, (.52, 0.0), (.72, 1.0)); c = srgb(claro)
    k = n.conta('ADD', a, n.conta('ADD', n.conta('MULTIPLY', ao, .55), n.conta('MULTIPLY', m, .16)), prende=True); b = n.mist(k, c, srgb(escuro)); r = n.conta('ADD', n.conta('MULTIPLY', k, .30), n.conta('ADD', n.conta('MULTIPLY', g2, .07), rug), prende=True)
    return n.fim(n('BsdfPrincipled', Base_Color=b, Metallic=1.0, Roughness=r, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', g2, .3), g), .06, .02)))
liga = lambda x: 1 / (1 + np.exp(-np.clip(x, -40, 40)))
def corda(d, l, r, passo=None, incl=.62, alto=.95):
    """Cordão batido na borda: d = distância da borda, l = posição ao longo dela. Devolve altura e fundo."""
    t = (d - r) / r; de = np.abs(t) < 1; g = np.abs(np.sin(np.pi * (l / (passo or r * 1.75) + incl * t))) ** .55; b = np.sqrt(np.maximum(0, 1 - t ** 2)); return np.where(de, r * alto * b * (.60 + .40 * g), 0), np.where(de, np.clip(1.25 * (1 - g) ** 1.3 + .5 * (1 - b) ** 3, 0, 1), 0)
def renda(l, y, p):
    """Barra gravada: rosetas de cinco pétalas dentro de elos, com folhas nos vãos. 1 = alto, 0 = fundo."""
    X = ((l / p) % 1 - .5) * p; r = np.hypot(X, y); th = np.arctan2(y, X); e = .014 * p; s = lambda x: liga(x / e)
    elo = s(.052 * p - np.abs(r - .425 * p)); flor = s(p * .285 * (.70 + .30 * np.cos(5 * th + .6)) - r) * (1 - .9 * s(.018 * p - np.abs(np.sin(2.5 * th + .3) * r)) * (r > .09 * p)) * (1 - .8 * s(.022 * p - np.abs(r - .10 * p)))
    x2, y2 = .5 * p - np.abs(X), np.abs(y) - .36 * p; r2 = np.hypot(x2, y2); t2 = np.arctan2(x2, y2); fol = s(.135 * p * (.66 + .34 * np.cos(3 * t2)) - r2); no = s(.050 * p - np.hypot(.5 * p - np.abs(X), y)); return np.clip(np.maximum.reduce([elo, flor, fol, no]), 0, 1)
def barra(l, y, p, w):
    """Faixa da renda entre dois filetes: altura, fundo e máscara."""
    de = np.abs(y) < w; f = np.exp(-((np.abs(y) - w) / .009) ** 2); m = renda(l, y, p); return np.where(de, .013 * m - .006, 0) + .013 * f, np.where(de, .92 * (1 - m), 0) * (1 - f), de
def lamina(P, H, K, mat, centro, esp=.018):
    """Chapa com relevo: grade P (nv, nu, 3), altura H pela normal, fundo K; as bordas viram para dentro."""
    P = np.asarray(P, float); H, K = (np.broadcast_to(x, P.shape[:2]) for x in (H, K)); N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-12; N *= np.sign(((P - centro) * N).sum(2).mean()); Q = P + N * H[..., None]; Q = np.concatenate([(P - N * esp)[1:2], Q, (P - N * esp)[-2:-1]]); K = np.concatenate([K[:1] * 0 + .8, K, K[-1:] * 0 + .8])
    Q = np.concatenate([Q[:, 1:2] - np.concatenate([N[:1], N, N[-1:]])[:, :1] * esp, Q, Q[:, -2:-1] - np.concatenate([N[:1], N, N[-1:]])[:, -1:] * esp], 1); K = np.pad(K, ((0, 0), (1, 1)), constant_values=.8); n, m = K.shape; i = np.arange(n * m).reshape(n, m); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    o = malha_de(Q.reshape(-1, 3), F, 'lamina', mat); o.data.attributes.new('fundo', 'FLOAT', 'POINT').data.foreach_set('value', K.reshape(-1).astype(np.float32)); return o
def arco(P): d = np.linalg.norm(np.diff(P, axis=1), axis=2); d = np.pad(np.cumsum(d, 1), ((0, 0), (1, 0))); return d - d[:, d.shape[1] // 2][:, None]
def dedo_g(Q, R, L0, n, mat, lat, n_vec, ab=1.95, rc=.018, pont=.17):
    """Dedo de lâminas com cordão: chapa lisa até L0, n lâminas e a ponteira."""
    C = curva(Q, 240); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = d[-1]; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; nv = np.asarray(n_vec, float); N = nv - T * (T @ nv)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); em = lambda s: tuple(np.stack([np.interp(s, d, M[:, i]) for i in range(3)], -1) for M in (C, T, N, B)); rr = PchipInterpolator(np.linspace(0, L, len(R)), R); f = np.linspace(-ab, ab, 170)
    def g(s, r): c, t, nn, bb = em(s); return c[:, None] + (nn[:, None] * np.cos(f)[None, :, None] + bb[:, None] * np.sin(f)[None, :, None]) * np.asarray(r)[:, None, None]
    z1 = L - pont; p = (z1 - L0) / n
    if L0 > .02: s = np.linspace(0, L0 + p * .4, 40); P = g(s, rr(s)); lamina(P, 0 * P[..., 0], 0 * P[..., 0], mat, em(s)[0][:, None])
    for i in range(n):
        s = np.linspace(L0 + i * p, L0 + (i + 1.35) * p, 34); q = (s - s[0]) / (s[-1] - s[0]); P = g(s, rr(s) + .010 * (1 - q)); l = arco(P); h, k = corda((s - s[0])[:, None] * np.ones_like(l), l, rc, rc * 2.1, .7, .42); h, k = (h, k) if rc > .012 else (.010 * np.exp(-((s - s[0] - .008) / .008) ** 2)[:, None] * np.ones_like(l), 0 * l); lamina(P, h, k, mat, em(s)[0][:, None], .012)
    q = np.linspace(0, 1, 50); s = z1 + pont * .55 * np.sin(q * np.pi / 2); r = (rr(z1) + .014) * np.maximum(.0004, np.cos(q * np.pi / 2)) ** .72; P = g(s, r) + (em(s)[1] * (pont * .45 * np.sin(q * np.pi / 2))[:, None])[:, None]; l = arco(P); h, k = corda((q * pont * 1.3)[:, None] * np.ones_like(l), l, rc, rc * 2.1, .7, .42); h, k = (h, k) if rc > .012 else (0 * l, 0 * l); lamina(P, h, k, mat, (em(s)[0] - em(s)[1] * .05)[:, None], .010)
    return em
@item('manopla', rot=-20, giro=14, inc=4)
def _():
    """De uma foto de manopla de aço gravada: canhão em ponta com barra de rosetas, gomos do pulso, cordão nos nós e dedos de lâminas. Dedos para baixo."""
    aco, lat, co = aco_g(), latao(), couro_b('#4a2a18', 1.8)
    # mão: meia largura e altura por z; dedos (raiz, meio, ponta) e raios
    wl = PchipInterpolator([-1.0, -.80, -.45, -.10, .10], [.470, .462, .425, .388, .385]); hl = PchipInterpolator([-1.0, -.80, -.45, -.10, .10], [.225, .235, .262, .290, .295])
    D = (((-.342, -.095, -.90), (-.395, -.120, -1.22), (-.465, -.085, -1.54), (-.520, -.010, -1.82)), (.124, .120, .110, .098)), (((-.118, -.105, -.90), (-.140, -.135, -1.26), (-.165, -.100, -1.66), (-.182, -.020, -2.02)), (.130, .125, .114, .100)), (((.112, -.100, -.90), (.125, -.130, -1.25), (.146, -.095, -1.62), (.162, -.015, -1.96)), (.126, .121, .110, .097)), (((.330, -.080, -.90), (.372, -.105, -1.16), (.424, -.075, -1.45), (.466, -.010, -1.70)), (.114, .108, .098, .086))
    POL = ((-.24, .08, -.24), (-.52, .05, -.46), (-.76, .00, -.74), (-.90, .00, -1.08)); RP = (.250, .185, .134, .108)
    def luva(X, Y, Z):
        d = almof(X, Y, Z, (0, .035, -.55), (.42, .19, .46), .16); d = une(d, capsula(X, Y, Z, (0, .02, -.15), (0, .02, .35), .27, .27), .10)
        for q, r in D: c = curva(q, 12); c = c - (c[-1] - c[-3]) * .35 * np.linspace(0, 1, 12)[:, None]; [d := une(d, capsula(X, Y, Z, tuple(c[i]), tuple(c[i + 2]), r[min(3, i // 3)] * .87, r[min(3, i // 3)] * .85), .02) for i in range(0, 10, 2)]
        c = curva(POL, 12); c = c - (c[-1] - c[-3]) * .4 * np.linspace(0, 1, 12)[:, None]; [d := une(d, capsula(X, Y, Z, tuple(c[i]), tuple(c[i + 2]), .165 - .006 * i, .153 - .006 * i), .05) for i in range(0, 10, 2)]
        return une(d, capsula(X, Y, Z, (-.46, .09, -.52), (-.30, .08, -.84), .11, .10), .18) + vinco_r(X, Y, Z, 4.2, .010, 1)
    volume(luva, ((-1.12, .75), (-.45, .45), (-2.2, .45)), .022, co, 2)
    # canhão: a borda desce da ponta até os lados
    a = np.linspace(-np.pi, np.pi, 760); s = np.linspace(0, 1, 300); Lz = PchipInterpolator([0, .25, .5, .8, 1.15, 1.7, 2.4, np.pi], [1.46, 1.19, .94, .70, .52, .41, .38, .38])(np.abs(a)); z = s[:, None] * Lz; w = .385 + .43 * (1 - np.exp(-np.maximum(z, 0) / .46)); h = .295 + .30 * (1 - np.exp(-z / .55)); e = anel_e(1, 1, a, 2.15); q = 1 + .05 * np.exp(-(a / .10) ** 2) * s[:, None]; P = np.stack([e[:, 0] * w, e[:, 1] * h * q, z], -1)
    bo = np.linspace(-np.pi, np.pi, 9000); bo = np.stack([np.interp(bo, a, P[-1][:, i]) for i in range(3)], 1); lb = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bo, axis=0), axis=1))]; lb -= lb[4500]; mz = np.abs(P[..., 0]) < .015; dp, ix = cKDTree(bo).query(P.reshape(-1, 3)); dp, l = dp.reshape(z.shape), lb[ix].reshape(z.shape)
    FA = float(np.median(np.abs(l)[mz & (np.abs(dp - .190) < .02) & (z > .8)])) + .100; H, K = corda(dp, np.abs(l), .040, .078); yb = dp - .190; hb, kb, m = barra(np.abs(l) - FA, yb, .200, .098); H = H + hb; K = np.maximum(K, kb); x = arco(P); lv = dp > .300; hc, kc, m = barra(z + .5, x, .165, .078); H = H + np.where(lv, hc, 0); K = np.maximum(K, np.where(lv, kc, 0)); hr, kr = corda(z - .0, x, .026); H = H + hr; K = np.maximum(K, kr)
    lamina(P, H, K, aco, np.array([0, 0, .5]), .022); forro = P * [.955, .955, 1]; lamina(forro[::6, ::6], 0 * z[::6, ::6], 0 * z[::6, ::6], co, np.array([0, 0, .5]))
    for lado in (-1, 1):
        for k in range(1, 9):
            j, i = np.unravel_index(np.argmin((np.abs(l) - FA - .200 * (k - 1)) ** 2 + (dp - .125) ** 2 + (np.sign(P[..., 0]) != lado)), l.shape); p = P[j, i]; nn = np.cross(P[j, (i + 3) % 760] - P[j, i - 3], P[min(299, j + 2), i] - P[j - 2, i]); nn *= np.sign(nn @ (p - [0, 0, p[2]])); nn /= np.linalg.norm(nn); cravo3(p + nn * .006, nn, .032, lat)
    # gomos do pulso e chapa do dorso
    u = np.linspace(-1.95, 1.95, 460)
    def gomo(z0, z1, fora, rc, rb=0, bico=.035):
        s = np.linspace(0, 1, 90 if rb else 46)[:, None]; z = z0 + (z1 - z0) * s + bico * (np.cos(u) - .3) * np.ones_like(s); e = anel_e(1, 1, u, 2.25); f = fora * (1 - s) + .010; P = np.stack([e[:, 0] * (wl(z) + f), e[:, 1] * (hl(z) + f), z], -1); l = arco(P); d = (z0 - z1) * s * np.ones_like(l); H, K = corda(d, l, rc); hb, kb, m = barra(z + .5, l, .165, .078); lv = d > rc * 2.05
        if rb: h2, k2 = corda((z0 - z1) - d, l, rb); H, K = H + h2, np.maximum(K, k2); lv &= ((z0 - z1) - d) > rb * 2.05
        H = H + np.where(lv, hb, 0); K = np.maximum(K, np.where(lv, kb, 0)); lamina(P, H, K, aco, np.array([0, 0, (z0 + z1) / 2]), .014)
        for i in (74, -75): p = P[len(P) // 2, i]; nn = np.array([p[0], p[1] * 1.5, 0]); cravo3(p + nn / np.linalg.norm(nn) * .004, nn, .030, lat)
    for i in range(5): gomo(-.005 - i * .118, -.005 - (i + 1.35) * .118, .026, .024)
    gomo(-.595, -.945, .028, .024, .036, .02)
    # nós: uma chapa só que se abre nos quatro dedos
    cs = [curva(q, 60) for q, _ in D]; x = np.linspace(-.475, .455, 260); zt = np.linspace(0, 1, 60); xk = np.array([c[0][0] for c in cs]); no = np.exp(-(np.abs(x[:, None] - np.array([-.372, -.125, .118, .352])) / .085) ** 2.6).max(1); z = -.885 + (-.215 - .055 * no + .03) * zt[:, None]; ys = []
    for c, (q, r) in zip(cs, D): o = np.argsort(c[:, 2]); cx, cy = np.interp(z, c[o, 2], c[o, 0]), np.interp(z, c[o, 2], c[o, 1]); r_ = r[0] + .016; t = np.abs(x - cx) / r_; ys.append(cy - r_ * np.where(t < .9, np.sqrt(np.maximum(0, 1 - np.minimum(t, .9) ** 2)), .4359 - 2.065 * (t - .9)))
    y = -np.log(np.exp(-np.array(ys) * 38).sum(0)) / 38; y = np.minimum(y, .05); P = np.stack([x * np.ones_like(z), y, z], -1); d = (1 - zt)[:, None] * .22; fio = np.exp(-((d - .016) / .010) ** 2); lamina(P, .010 * fio, 0 * d, aco, np.array([0, .6, -1.0]), .014)
    for (q, r), n in zip(D, (8, 9, 9, 7)): dedo_g(q, r, .200, n, aco, lat, (0, -1, 0))
    # polegar: chapa da base presa por dois cravos ao gomo, e as lâminas
    em = dedo_g(POL, RP, .47, 5, aco, lat, (-.35, -.93, .0), 2.0); c, t, nn, bb = em(np.array([.16])); 
    for k in (-.35, .30): v = nn[0] * math.cos(k) + bb[0] * math.sin(k); cravo3(c[0] + v * .236, v, .034, lat)
@item('manopla-de-seguranca', rot=0, giro=0, inc=12)
def _():
    """De uma foto de manopla de trava: concha arredondada fechada no punho, polegar pela abertura, dois cordões nos nós e a lingueta furada que prende no pino do canhão."""
    aco, tor, esc_, co = aco_g('#d9dade', rug=.35), aco_g('#e4e5e8', rug=.30), couro_b('#2a1710', 1.8), couro_b('#7a4022', 1.8)
    ax = np.array([.70, .42, .50]); ax /= np.linalg.norm(ax); p0 = np.array([.16, .02, .14]); LC = 1.28; e1 = np.cross(ax, [0, 1., 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    rc = PchipInterpolator([-.5, 0, .30, .55, .9, LC, 2.5], [.40, .40, .385, .42, .57, .735, 1.2])
    def cone(X, Y, Z): t = (X - p0[0]) * ax[0] + (Y - p0[1]) * ax[1] + (Z - p0[2]) * ax[2]; r = np.sqrt(np.maximum(0, (X - p0[0]) ** 2 + (Y - p0[1]) ** 2 + (Z - p0[2]) ** 2 - t ** 2)); return (r - rc(np.clip(t, -.5, 2.5))) * .92, t
    def mao(X, Y, Z): u, v, w = np.abs((X + .16) / .66), np.abs((Y - .02) / .58), np.abs((Z + .08 + .10 * X) / .54); g = (u ** 2.5 + v ** 2.5 + w ** 2.5) ** (1 / 2.5); return (g - 1) * .54
    def D(X, Y, Z):
        c, t = cone(X, Y, Z); m = mao(X, Y, Z); m = m - .016 * liga((-.50 - (X + .25 * Z + .10 * Y)) / .004) - .014 * liga((.02 - (X + .30 * Z)) / .004); d = une(m, np.maximum(c, -t - .1), .13); return d + .003 * nz(X, Y, Z, 3.5, 2)
    def furo(X, Y, Z): x, z = X - .13, Z - .23; c_, s_ = math.cos(.36), math.sin(.36); a, b = x * c_ - z * s_, x * s_ + z * c_; e = (np.sqrt((a / .56) ** 2 + (b / np.where(b > 0, .29, .33)) ** 2 + 1e-9) - 1) * .32; return np.maximum(e, Y - .05)
    def corte_(X, Y, Z): return np.minimum(furo(X, Y, Z), np.maximum(np.maximum(.30 - X, Z - .02 - .25 * (X - .3)), cone(X, Y, Z)[1] - .34))
    yt = PchipInterpolator([-.4, .0, .3, .7, 1.1, 1.5], [-.556, -.566, -.570, -.585, -.560, -.500]); zc = PchipInterpolator([-.4, .1, .5, .9, 1.3, 1.6], [-.33, -.30, -.25, -.17, -.12, -.10]); hh = PchipInterpolator([-.4, .1, .5, .9, 1.6], [.24, .25, .235, .27, .27])
    def lin(X, Z): q = np.maximum(X - 1.10, 0); return np.sqrt(q ** 2 + (Z - zc(np.clip(X, -.4, 1.6))) ** 2) - hh(np.clip(X, -.4, 1.6))
    def yl(X, Z):
        """Lingueta: sai rente ao corpo e vai ficando reta."""
        q = 1 - np.abs((X + .16) / .66) ** 2.5 - np.abs((Z + .08 + .10 * X) / .54) ** 2.5; c = .02 - .58 * np.maximum(q, .02) ** .4 - .020; m = np.clip((X + .02) / .50, 0, 1); m = m * m * (3 - 2 * m); return c * (1 - m) + (yt(np.clip(X, -.4, 1.5)) + .5 * np.maximum(0, np.abs(Z - zc(np.clip(X, -.4, 1.6))) - .10) ** 2) * m
    def F(X, Y, Z):
        d = D(X, Y, Z); _, t = cone(X, Y, Z); s = np.maximum(np.maximum(np.abs(d + .014) - .015, t - LC), -corte_(X, Y, Z)); y = yl(X, Z); l = np.maximum(np.maximum(np.abs(Y - y - .014) - .015, lin(X, Z)) , -.09 - .37 * Z - X); f = .062 - np.hypot(X - 1.17, Z + .13); return np.minimum(s, np.maximum(l, f))
    B = ((-1.0, 1.55), (-.85, 1.30), (-.85, 1.65)); volume(F, B, .0115, aco, 2)
    volume(lambda X, Y, Z: np.maximum(np.maximum(np.abs(D(X, Y, Z) + .052) - .016, cone(X, Y, Z)[1] - LC + .04), -corte_(X, Y, Z) - .02), B, .018, esc_, 1)
    def proj(c, f=0.0, n=70):
        P = curva(c, n)
        for _ in range(14): h = 1e-3; d = D(P[:, 0], P[:, 1], P[:, 2]); g = np.stack([D(*(P + h * np.eye(3)[i]).T) - d for i in range(3)], 1) / h; g /= np.linalg.norm(g, axis=1)[:, None]; P = P - g * (d - f)[:, None]
        return P, g
    torcida(proj([(-.66, -.26, .16), (-.68, -.36, -.06), (-.62, -.44, -.30), (-.48, -.40, -.52), (-.36, -.22, -.62)], .008)[0], .050, tor, passo=2.1); torcida(proj([(-.06, -.58, -.10), (-.02, -.60, -.28), (.05, -.56, -.46), (.12, -.42, -.58), (.16, -.2, -.62)], .028)[0], .052, tor, passo=2.1)
    a = np.linspace(0, 2 * np.pi, 160, endpoint=False); anel = lambda t, f=0.0: p0 + ax * t + (e1 * np.cos(a)[:, None] + e2 * np.sin(a)[:, None]) * (float(rc(t)) + f)
    torcida(anel(LC, .0), .030, tor, passo=2.1, fecha=True); tubo(anel(LC - .17, .004), .010, aco, 8, True); tubo(anel(LC - .20, .000), .006, aco, 8, True)
    # borda da lingueta e da abertura
    th = np.linspace(-np.pi / 2 - .0, np.pi / 2, 50); x = 1.10 + .262 * np.cos(th); z = zc(x) + .262 * np.sin(th); xb = np.linspace(.62, 1.09, 30); x = np.r_[xb, x, xb[::-1]]; z = np.r_[zc(xb) - hh(xb) + .008, z, zc(xb[::-1]) + hh(xb[::-1]) - .008]; torcida(np.stack([x, yl(x, z) + .010, z], 1), .023, tor, passo=2.1)
    x = np.linspace(.08, .62, 20); tubo(np.stack([x, yl(x, zc(x) + hh(x)) + .014, zc(x) + hh(x) - .004], 1), .017, aco, 8); q = np.linspace(-.35, 3.75, 80); c_, s_ = math.cos(.36), math.sin(.36); A_, B_ = .565 * np.cos(q), np.where(np.sin(q) > 0, .295, .335) * np.sin(q); P = np.stack([.13 + A_ * c_ + B_ * s_, -.45 + 0 * q, .23 - A_ * s_ + B_ * c_], 1)
    for _ in range(40): P[:, 1] -= np.clip(D(P[:, 0], P[:, 1], P[:, 2]), -.06, .06) * -.8
    ok = np.abs(D(P[:, 0], P[:, 1], P[:, 2])) < .01; [tubo(P[i], .015, aco, 8) for i in np.split(np.arange(80), np.flatnonzero(np.diff(ok.astype(int))) + 1) if len(i) > 5 and ok[i[0]]]
    o = torno([(.062, -.010), (.092, -.010), (.098, .010), (.086, .022), (.066, .022), (.060, .008)], tor, 36, tampas=False); o.data.transform(Matrix.Translation(Vector((1.17, float(yt(1.17)) + .004, -.13))) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    # cravos
    C = np.array([(-.60, -.38, .24), (-.28, -.56, .02), (-.36, -.46, -.42), (-.05, -.42, .52), (-.52, .0, .42), (.42, -.30, .62), (.62, -.32, .42), (.20, -.55, -.44)])
    for c in C: P, g = proj([c, c + 1e-3, c + 2e-3], .002, 3); cravo3(P[0], g[0], .034, tor)
    for x, z in ((.32, -.10), (.46, -.09), (.62, -.36), (.92, .02), (.92, -.34)): cravo3((x, float(yl(np.float64(x), z)) - .002, z), (0, -1, 0), .024, tor)
    # pino da trava, no canhão
    P, g = proj([(1.00, -.30, .40)] * 1 + [(1.001, -.30, .40), (1.002, -.30, .40)], 0, 3); m_ = Matrix.Translation(Vector(P[0])) @ Vector((0, 0, 1)).rotation_difference(Vector(g[0])).to_matrix().to_4x4(); t = torno([(0, 0), (.070, 0), (.070, .014), (.040, .026), (.040, .17), (.034, .180), (0, .182)], tor, 30); t.data.transform(m_)
    # couro por dentro e o polegar de lâminas
    correia(np.array([(-.34, -.30, .30), (-.22, -.36, .20), (-.10, -.36, .02), (-.02, -.34, -.16)]), .16, .025, co, (0, -1, .3), LINHA()); correia(np.array([(.30, -.40, -.10), (.18, -.44, -.02), (.05, -.42, -.05)]), .13, .025, co, (0, -.6, .8), LINHA())
    dedo_g(((.52, -.06, .42), (.28, -.34, .41), (.02, -.55, .29), (-.20, -.64, .12)), (.185, .180, .170, .156), .10, 4, aco, tor, (-.15, -.75, .65), 2.3, .010, .24)
