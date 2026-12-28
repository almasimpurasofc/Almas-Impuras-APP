"""Punho e luvas a partir da mão anatômica; machadinha e clavas (segunda geração)."""
from pano3d import *
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
# quadro da mão esquerda do corpo: W = polegar(-) → mínimo(+), H = palma, D = ponta dos dedos
MO, MW, MH, MD = np.array([.38831806, -.11307959, .81911296]), np.array([-.00745455, .99737439, -.07203303]), np.array([-.93408377, -.03266078, -.355557]), np.array([.3569761, -.06463437, -.9318747])
JUNTAS = dict(ind=[(-.020, .012), (-.034, .045), (-.041, .066), (-.048, .086)], med=[(.002, .016), (-.010, .058), (-.017, .082), (-.023, .110)], anu=[(.024, .018), (.018, .060), (.012, .084), (.008, .112)], min=[(.048, .020), (.053, .055), (.055, .075), (.056, .100)], pol=[(.000, -.050), (-.021, -.029), (-.041, -.010), (-.064, .009)])
def rodr(e, a):
    """Rotações (n,3,3) de eixo e e ângulos a."""
    e = np.asarray(e, float) / np.linalg.norm(e); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); a = np.atleast_1d(a)[:, None, None]; return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * (K @ K)
def arco(a, b): a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); c = np.cross(a, b); return c / (np.linalg.norm(c) + 1e-9), math.acos(np.clip(a @ b, -1, 1))
def mao(antebraco=.62, nivel=3):
    """Mão e antebraço em coordenadas próprias (w, h, d), com as faces."""
    o = corpo(nivel); v = verts(o); t, r, s, a = braco(v); k = (v[:, 0] > .2) & (t > antebraco) & (r < .16); F = np.array([p.vertices[:] for p in o.data.polygons if len(p.vertices) == 4]); F = F[k[F].all(1)]; u, i = np.unique(F, return_inverse=True); v = v[u]; F = i.reshape(-1, 4); bpy.data.objects.remove(o); return np.stack([(v - MO) @ MW, (v - MO) @ MH, (v - MO) @ MD], 1), F
def juntas3(P):
    J = {}
    for n, L in JUNTAS.items():
        J[n] = []
        for w, d in L: k = np.hypot(P[:, 0] - w, P[:, 2] - d) < .007; h = P[k][:, 1]; J[n].append(np.array([w, (h.min() + h.max()) / 2 if k.any() else 0, d]))
        J[n][3] = J[n][2] + (J[n][3] - J[n][2])
    return {k: np.array(q) for k, q in J.items()}
def alisa(w, F, n=6):
    from scipy.sparse import coo_matrix, diags
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); e = np.vstack([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(w),) * 2).tocsr(); A = diags(1 / np.asarray(A.sum(1)).ravel()) @ A
    for _ in range(n): w = (w + A @ w) / 2
    return w
def pose(P, F, J, dedos, junta_=.55, polegar=None):
    """Fecha os dedos: gira cada vértice em volta das juntas, da ponta para a base (sem perder volume). dedos = {nome: (base, meio, ponta)} em graus."""
    P = P.copy(); nomes = list(J); D = []
    for n in nomes: Q = J[n]; ds = [np.linalg.norm(P - (Q[i] + np.clip(((P - Q[i]) @ (Q[i + 1] - Q[i])) / ((Q[i + 1] - Q[i]) @ (Q[i + 1] - Q[i])), 0, 1)[:, None] * (Q[i + 1] - Q[i])), axis=1) for i in range(3)]; D.append(np.min(ds, 0))
    dono = np.argmin(D, 0); novo = {}
    for i, n in enumerate(nomes):
        Q = J[n].copy(); mm = dono == i; W = []
        for j in range(3):
            e = Q[j + 1] - Q[j]; e /= np.linalg.norm(e); ant = Q[j] - Q[j - 1] if j else e; ant = ant / np.linalg.norm(ant); e2 = e + ant; e2 /= np.linalg.norm(e2); s = (P - Q[j]) @ e2; larg = (.013, .0085, .007)[j] if n != 'pol' else (.016, .008, .006)[j]; w = np.clip(s / larg * .5 + .5, 0, 1); w = w * w * (3 - 2 * w) * mm; W.append(alisa(w, F, (14, 5, 4)[j]))
        novo[n] = (Q, W, mm)
    for n in dedos:
        # dedos mais cheios e juntos, como numa mão que aperta
        Q, W, mm = novo[n]; a, b = Q[0], Q[3]; ex = np.zeros_like(P); m_ = np.full(len(P), 9.)
        for j in range(3): u = Q[j + 1] - Q[j]; c = Q[j] + np.clip(((P - Q[j]) @ u) / (u @ u), 0, 1)[:, None] * u; d = np.linalg.norm(P - c, axis=1); k = d < m_; ex[k] = (P - c)[k]; m_[k] = d[k]
        P += ex * (W[0] * CHEIO.get(n, .2))[:, None]
    def gira(P, Q, j, W, e, ang): c = Q[j].copy(); R = rodr(e, W[j] * ang); P[:] = np.einsum('nij,nj->ni', R, P - c) + c; R1 = rodr(e, ang)[0]; Q[j + 1:] = (Q[j + 1:] - c) @ R1.T + c
    fim_ = {}
    for n in nomes:
        if n == 'pol' or n not in dedos: continue
        Q, W, mm = novo[n]; dd = Q[1] - Q[0]; f = math.atan2(dd[0], dd[2]); H = np.array([0, 1., 0])
        gira(P, Q, 0, W, H, -f * (dedos[n][3] if len(dedos[n]) > 3 else .85))
        for j in (2, 1, 0): e = np.cross([0, 0, 1.], H); gira(P, Q, j, W, e, math.radians(dedos[n][j]))
        fim_[n] = Q
    if polegar is not None:
        Q, W, mm = novo['pol']; A = polegar(fim_); L = [np.linalg.norm(Q[j + 1] - Q[j]) for j in range(3)]; g = [Q[0].copy()]
        for j in range(3): d = A[j] - g[-1]; g.append(g[-1] + d / np.linalg.norm(d) * L[j])
        # da base para a ponta: calcula as rotações na pose atual e aplica nos filhos
        for j in range(3): e, a = arco(Q[j + 1] - Q[j], g[j + 1] - g[j]); gira(P, Q, j, W, e, a)
        fim_['pol'] = Q
    return P, fim_, dono, D, novo
@guarda
def pele_m(cor='#b8794f', rubor='#a03c2c', brilho=.42):
    n = No('pele'); v = n.mapa(); c = srgb(cor); g = n.ruido(2.2, 6, .4, v); fino = n.ruido(26, 5, 0, v); po = n('TexVoronoi', 0, dict(feature='F1'), Vector=v, Scale=34); veio = n('TexVoronoi', 0, dict(feature='DISTANCE_TO_EDGE'), Vector=n.mist(.12, v, n('TexNoise', 1, Vector=v, Scale=2.0)), Scale=7.5); ru = n('Attribute', 2, dict(attribute_name='rubor'))
    b = n.rampa(g, (.3, tuple(x * .78 for x in c)), (.7, tuple(min(1, x * 1.18) for x in c))); b = n.mist(n.conta('MULTIPLY', ru, .75), b, srgb(rubor)); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.22), (.2, 1.0), (.9, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .8), b, srgb('#4a1a10')); un = n('Attribute', 2, dict(attribute_name='unha')); b = n.mist(n.conta('MULTIPLY', un, .55), b, srgb('#e8b8a0'))
    alt = n.conta('ADD', n.conta('MULTIPLY', po, .45), n.conta('ADD', n.conta('MULTIPLY', n.rampa(veio, (.0, 0.0), (.10, 1.0)), .35), n.conta('MULTIPLY', fino, .5)))
    q = n('Attribute', 2, dict(attribute_name='dobra')); env = n.conta('POWER', 2.718, n.conta('MULTIPLY', n.conta('MULTIPLY', q, q), -3.2)); lin = n.conta('POWER', n.conta('ABSOLUTE', n.conta('SINE', n.conta('ADD', n.conta('MULTIPLY', q, 14.), n.conta('MULTIPLY', n.ruido(5, 3, 0, v), 2.5)))), .45); vinco = n.conta('MULTIPLY', env, n.conta('SUBTRACT', 1.0, lin)); alt = n.conta('SUBTRACT', alt, n.conta('MULTIPLY', vinco, .9)); b = n.mist(n.conta('MULTIPLY', vinco, .13), b, srgb('#5a2416'))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=n.conta('ADD', n.conta('MULTIPLY', fino, .25), brilho - .12), Normal=n.relevo(alt, .16, .010), Subsurface_Weight=.22, Subsurface_Radius=(1.0, .32, .18), Subsurface_Scale=.06, Specular_IOR_Level=.45))
def atrib(o, nome, x): o.data.attributes.new(nome, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(x, np.float32))
def faixa_pano(P, c, eixo, larg, mat, ref, folga=.0016, ini=0.0, volta=2 * math.pi, amassa=.0009, seed=0, grosso=.0011, nl=9, m=130, alem=1.28):
    """Atadura: uma volta de tecido justa ao que estiver embaixo (P), num plano qualquer."""
    e = np.asarray(eixo, float); e /= np.linalg.norm(e); a0 = np.asarray(ref, float); a0 = a0 - e * (a0 @ e); a0 /= np.linalg.norm(a0); b0 = np.cross(e, a0); q = P - c; s = q @ e; X, Y = q @ a0, q @ b0; an, r = np.arctan2(Y, X), np.hypot(X, Y); th = np.linspace(ini, ini + volta, m); g = np.random.default_rng(seed); fs = g.uniform(0, 6.28, 5); A = []
    for u in np.linspace(-.5, .5, nl):
        k = abs(s - u * larg) < .0035; rr = np.array([(lambda z: z.max() if len(z) else np.nan)(r[k & (abs((an - t + np.pi) % (2 * np.pi) - np.pi) < .10)]) for t in th]); i = np.arange(m); z = np.isnan(rr); rr[z] = np.interp(i[z], i[~z], rr[~z]) if (~z).any() else .03; A.append(rr)
    A = np.array(A); A = np.minimum(A, np.median(A) * alem); A = np.stack([ndi.gaussian_filter1d(ndi.gaussian_filter1d(A[:, :-1], 3.0, axis=1, mode='wrap'), 1.3, axis=0, mode='nearest')[:, i % (m - 1)] for i in range(m)], 1); U = np.linspace(-.5, .5, nl)[:, None]; A += folga + amassa * (np.sin(U * 16 + np.sin(th * 2 + fs[0]) * 2 + fs[1]) * .8 + np.sin(th * 5 + fs[2] + U * 6) * .5) - .0012 * (abs(U) * 2) ** 4; zz = U * larg + .0022 * np.sin(th * 2 + fs[3])
    V = c + (A * np.cos(th))[..., None] * a0 + (A * np.sin(th))[..., None] * b0 + zz[..., None] * e; o = loft(V, mat, fecha=False, tampas=False, ang=80); o.data.uv_layers.new(name='UVMap'); L = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', L); vv = verts(o); T = cKDTree(V.reshape(-1, 3)); _, j = T.query(vv[L]); a, b = np.divmod(j, m); o.data.uv_layers[0].data.foreach_set('uv', np.stack([b / m * 1.2, a / nl * larg * 6], 1).ravel()); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = grosso; q.offset = 1; q = o.modifiers.new('b', 'SUBSURF'); q.levels = q.render_levels = 1; q.quality = 1; q.use_limit_surface = False; return aplica(o)
def escala_tudo(k):
    M = Matrix.Scale(k, 4); [(o.data.transform(M), o.data.update()) for o in S().objects if o.type == 'MESH']
LINHO_ = lambda cor: foto('rough_linen', cor, esc=9, veludo=.2, sujo=.8, escuro='#4a3418', forca=1.4, ruido=.45)
FECHA = dict(ind=(80, 100, 48, 1.0), med=(82, 102, 50, 1.0), anu=(84, 103, 50, 1.0), min=(84, 102, 50, 1.6)); CHEIO = dict(ind=.24, med=.24, anu=.24, min=.26)
def polegar_f(J): i, m = J['ind'], J['med']; H = i[1] - i[0]; f = np.cross(i[2] - i[1], [1, 0, 0]); return None
@item('golpe-desarmado', rot=-12, giro=162, inc=26)
def _():
    P, F = mao(.79); J = juntas3(P)
    def pol(Q):
        a, b, c = Q['ind'], Q['med'], Q['anu']; ex = (Q['min'][0] - Q['ind'][0]); ex /= np.linalg.norm(ex); fr = np.cross(a[2] - a[1], ex); fr /= np.linalg.norm(fr); fr = fr * np.sign(fr[1] + 1e-9); mi, mm = (a[1] + a[2]) / 2, (b[1] + b[2]) / 2; A = [J['pol'][1] + np.array([.012, .012, .012]), mi + fr * .0185 - ex * .006 - [0, 0, .006], mm + fr * .0175 + ex * .006 - [0, 0, .004]]; return A
    dob = np.full(len(P), 9.); dorso = np.zeros(len(P)); dd = np.stack([np.min([np.linalg.norm(P - (Q_[i] + np.clip(((P - Q_[i]) @ (Q_[i + 1] - Q_[i])) / ((Q_[i + 1] - Q_[i]) @ (Q_[i + 1] - Q_[i])), 0, 1)[:, None] * (Q_[i + 1] - Q_[i])), axis=1) for i in range(3)], 0) for Q_ in J.values()]); qual = dd.argmin(0)
    for i, Q_ in enumerate(J.values()):
        for j in (1, 2): e = Q_[j + 1] - Q_[j - 1]; e = e / np.linalg.norm(e); s_ = (P - Q_[j]) @ e; k = (qual == i) & (abs(s_) < abs(dob)); dob[k] = s_[k]
    P, Q, dono, D, novo = pose(P, F, J, FECHA, polegar=pol); P[:, 2] = np.maximum(P[:, 2], P[:, 2].min() + .010); o = malha_de(P, [tuple(f) for f in F.tolist()], 'mao', pele_m()); nos = np.zeros(len(P))
    for n in ('ind', 'med', 'anu', 'min'): nos += 1.0 * np.exp(-(np.linalg.norm(P - Q[n][0] + [0, .010, 0], axis=1) / .012) ** 2) + .8 * np.exp(-(np.linalg.norm(P - Q[n][1], axis=1) / .012) ** 2)
    atrib(o, 'rubor', np.clip(nos, 0, 1)); atrib(o, 'unha', 0 * nos); atrib(o, 'dobra', np.clip(alisa(np.clip(dob, -.03, .03), F, 2), -.03, .03) * 100); ded = np.zeros(len(P))
    for i, n in enumerate(novo):
        if n != 'pol': ded = np.maximum(ded, novo[n][1][0])
    ded = alisa(ded, F, 8); P = P + normais(o) * (ded * .0003)[:, None]; poe_v(o, P); lin = LINHO_('#ecd6b0'); sp = novo['pol'][1][0]; B_ = P[(sp < .25)]
    # punho: voltas que se cobrem; palma: cruzadas entre o polegar e o indicador
    c = lambda d: P[abs(P[:, 2] - d) < .004].mean(0) if d < -.055 else np.array([.022, -.002, d]); g = np.random.default_rng(6)
    for k, d in enumerate(np.linspace(-.128, -.064, 5)): faixa_pano(P[(P[:, 2] < -.045)], c(d), (.10 * math.sin(k * 2.1), .16 * math.cos(k * 1.7), 1), .023, lin, (0, -1, 0), folga=.0018 + .0007 * (k % 2), seed=k)
    escala_tudo(10)

# ---------------------------------------------------------------- madeira
import armas as _a
def ruido_v(n, m, es, et, seed=0, oit=3):
    """Ruído suave numa grade (comprimento × volta), que emenda na volta."""
    g = np.random.default_rng(seed); r = 0
    for k in range(oit): q = ndi.gaussian_filter(g.normal(size=(n, m)), (es / 2 ** k, et / 2 ** k), mode=('nearest', 'wrap')); r = r + q / (q.std() + 1e-9) / 2 ** k
    return r / 1.75
def tora(cam, perfil, mat, nos=(), n=520, seg=220, veio=.010, onda=.02, seed=0, uv=(1, 1), lascas=0.0):
    """Madeira bruta: veios fundos no comprimento, ondulação e nós (t, ângulo, tamanho, altura)."""
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False); t = np.linspace(0, 1, n); A, T = np.meshgrid(a, t); R = perfil(t)[:, None] * (1 + onda * ruido_v(n, seg, 46, 26, seed)) ; vv = ruido_v(n, seg, 60, 2.2, seed + 1); R = R - veio * np.clip(vv, 0, 2.5) ** 1.5 + veio * .35 * ruido_v(n, seg, 14, 1.6, seed + 2); comp = np.linalg.norm(np.diff(np.asarray(cam, float), axis=0), axis=1).sum(); rm = perfil(t).max()
    for (tn, an, tam, alt) in nos: da = (A - an + np.pi) % (2 * np.pi) - np.pi; d = np.hypot((T - tn) * comp, da * perfil(t)[:, None]) / tam; R = R + alt * np.exp(-d ** 2 * 1.4) - alt * .30 * np.exp(-((d - .55) / .14) ** 2) + alt * .10 * np.cos(d * 22) * np.exp(-d ** 2 * 1.6)
    return pau(cam, lambda T_, A_: R, mat, seg, n, uv)
MAD_ = lambda cor=None, id='rough_wood', **k: foto(id, cor, **{**dict(esc=1.0, sujo=.7, escuro='#1c0c04', rug=.62, ruido=.45), **k})
def cordel(q, t0, voltas, raio, mat, folga=.0):
    """Voltas de cordão numa altura do cabo."""
    t, P, T, X, Y, (R0, R1) = q; comp = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); m = int(voltas * 50); f = np.linspace(0, 1, m); an = f * voltas * 2 * np.pi; s = t0 + f * voltas * raio * 1.9 / comp; i = np.clip(s * (len(t) - 1), 0, len(t) - 1).astype(int); j = ((an % (2 * np.pi)) / (2 * np.pi) * R0.shape[1]).astype(int) % R0.shape[1]; I_ = lambda M: np.stack([np.interp(s, t, M[:, k]) for k in range(3)], 1); r = raio * .9 + folga; return tubo(I_(P) + I_(X) * ((ndi.gaussian_filter1d(R0[i, j], 3) + r) * np.cos(an))[:, None] + I_(Y) * ((ndi.gaussian_filter1d(R1[i, j], 3) + r) * np.sin(an))[:, None], raio, mat, 10)
@item('clava', rot=45, giro=20, inc=-10)
def _():
    C = curva([(0, 0, -1.75), (.05, .01, -.9), (-.05, 0, .1), (.03, 0, 1.0), (.10, 0, 1.55)], 200); pf = lambda t: PchipInterpolator([0, .025, .06, .12, .40, .62, .80, .92, .975, 1], [.05, .135, .150, .108, .118, .165, .270, .330, .275, .10])(t)
    nos = [(.80, 4.4, .13, .10), (.90, 5.7, .12, .09), (.72, 5.6, .10, .07), (.88, 3.1, .13, .09), (.64, 4.2, .08, .05), (.95, 4.7, .10, .07), (.52, 5.2, .06, .035), (.80, 1.6, .12, .09)]
    o, q = tora(C, pf, MAD_('#8a5a30', esc=1.0, mistura=.55), nos, veio=.011, onda=.05, seed=4, uv=(.9, .42)); enrola(q, .075, .36, foto('brown_leather', '#4a2614', esc=1.2, uv='caixa', ruido=.4), .095, .013); [cordel(q, x, 4, .012, corda_m('#c2a068'), .012) for x in (.052, .355)]
    p, an = q[1][int(.36 * 259)], 0; [tubo(curva([np.array([.02, -.13, q[1][int(.075 * 520)][2]]), (.10 + s * .04, -.20, -1.75), (.16 + s * .08, -.18, -1.95 - s * .05), (.10 + s * .12, -.16, -2.22 - s * .04)], 40), .013, foto('brown_leather', '#4a2614', esc=1.2, uv='caixa'), 8) for s in (0, 1)]
@item('clava-grande', rot=45, giro=20, inc=-10)
def _():
    C = curva([(.04, 0, -2.3), (-.05, .01, -1.3), (.05, 0, -.2), (-.03, 0, .9), (.06, 0, 1.75)], 240); pf = lambda t: PchipInterpolator([0, .02, .05, .10, .34, .52, .70, .86, .95, .985, 1], [.06, .17, .185, .130, .150, .215, .330, .430, .440, .33, .14])(t)
    nos = [(.60, 4.5, .13, .08), (.52, 3.3, .10, .06), (.735, 5.4, .12, .07), (.46, 5.3, .08, .05), (.965, 4.6, .16, .05)]
    o, q = tora(C, pf, MAD_('#6e4526', esc=1.0, mistura=.55), nos, veio=.014, onda=.045, seed=9, uv=(1.2, .40)); enrola(q, .06, .33, foto('brown_leather', '#40200f', esc=1.0, uv='caixa', ruido=.4), .125, .017); [cordel(q, x, 4, .015, corda_m('#b8955c'), .016) for x in (.040, .326)]; fe = metal('#6d6f77', .42, sujo='#241a14', gasto=.9, martelo=.35); t, P, T, X, Y, (R0, _x) = q
    for f, h in ((.70, .16), (.90, .18)):
        i = int(f * (len(t) - 1)); w = int(h / 2 / 4.1 * len(t)); seg = R0.shape[1]; a = np.linspace(0, 2 * np.pi, seg, endpoint=False); L = []
        for u, e in ((-1, -.01), (-1, .035), (-.9, .048), (.9, .048), (1, .035), (1, -.01)): j = int(np.clip(i + u * w, 0, len(t) - 1)); r = ndi.gaussian_filter1d(R0[max(0, i - w):i + w].max(0) if 0 else R0[j], 7, mode='wrap') + e + .012; L.append(P[j] + X[j] * (r * np.cos(a))[:, None] + Y[j] * (r * np.sin(a))[:, None])
        loft(L, fe, tampas=False, ang=30)
        for k in range(9): an = k / 9 * 2 * np.pi + f; d = X[i] * math.cos(an) + Y[i] * math.sin(an); r = R0[i, int(an / (2 * np.pi) * seg) % seg] + .050; o = torno([(.085, -.03), (.088, .0), (.070, .035), (.040, .13), (.004, .27)], aco(gasto=.8), 20, suave=3); o.data.transform(Matrix.Translation(Vector(P[i] + d * r)) @ Vector((0, 0, 1)).rotation_difference(Vector(d)).to_matrix().to_4x4()); o = torno([(.115, -.02), (.115, .014), (.09, .028), (.05, .03)], fe, 24); o.data.transform(Matrix.Translation(Vector(P[i] + d * (r - .012))) @ Vector((0, 0, 1)).rotation_difference(Vector(d)).to_matrix().to_4x4())
@item('machadinha', rot=45, giro=24, inc=-10)
def _():
    C = curva([(.17, 0, -1.95), (.05, 0, -1.55), (-.03, 0, -.9), (.03, 0, -.1), (.0, 0, .80)], 200); w = PchipInterpolator([0, .02, .06, .12, .30, .60, .75, 1], [.09, .175, .185, .135, .125, .108, .120, .120]); h = PchipInterpolator([0, .02, .06, .12, .30, .60, .75, 1], [.05, .105, .112, .092, .090, .080, .085, .085]); n, seg = 520, 160
    rr = ruido_v(n, seg, 80, 3, 2) * .0022; mad = MAD_('#b57c42', 'oak_veneer_01', esc=1.0, mistura=.6, rug=.5, capa=.15); o, q = pau(C, lambda t, a: ((w(t) + rr[:t.shape[0]]) * (1 + .0 * a), (h(t) + rr) * (1 + .0 * a)), mad, seg, n, (.35, .28))
    m = metal('#8f929a', .33, sujo='#1f1916', gasto=.85, martelo=.12); poe(_a.cabeca([(.05, .24), (.30, .235), (.62, .32), (.90, .43)], [(.05, -.24), (.28, -.23), (.52, -.42), (.82, -.74)], m, .12, .17, .13, .42), (0, 0, .36)); torno([(.150, .10), (.180, .115), (.188, .16), (.188, .56), (.180, .605), (.150, .62)], m, 40, achata=.86); poe(caixa((0, 0, 0), (.24, .29, .42), m, .045), (-.21, 0, .36)); poe(caixa((0, 0, 0), (.05, .32, .46), m, .02), (-.335, 0, .36))
    poe(caixa((0, 0, 0), (.02, .10, .05), ferro(), .004), (0, 0, .80)); enrola(q, .10, .44, foto('brown_leather', '#5e2d18', esc=1.2, uv='caixa', ruido=.4), .085, .012); [cordel(q, x, 3, .010, corda_m('#c8a870'), .010) for x in (.088, .436)]
    p = q[1][int(.045 * n)]; poe(torno([(.030, -.12), (.042, -.115), (.042, .115), (.030, .12)], latao(), 24, tampas=False), p, (90, 0, 0)); co = foto('brown_leather', '#4a2614', esc=1.2, uv='caixa'); [tubo(curva([p + [0, s * .11, 0], p + [.10, s * .10, -.16], p + [.16 + s * .02, 0, -.34], p + [.10 + s * .03, 0, -.50 - s * .04]], 40), .013, co, 8) for s in (-1, 1)]; esfera(p + [.155, 0, -.32], .034, co, 18)
