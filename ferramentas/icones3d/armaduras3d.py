"""Armaduras (segunda geração): peças feitas sobre o corpo e a roupa simulada."""
from roupas3d import *
I = {}
def item(id, rot=0, giro=18, inc=4):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def metal_f(cor='#c4c8d0', rug=.24, sujo='#2e2824', gasto=.6, bandas=(), ouro_='#e8b04a', sorte=0.0, esc=1.0, amassa=.0, cor2=None):
    """Metal na escala do metro: desgaste, riscos, amassados de martelo e barrados dourados gravados."""
    n = No('metal_f'); c = srgb(cor); v = n.mapa(); g = n.ruido(7 * esc, 8, .4, v); g2 = n.ruido(60 * esc, 5, 0, v); ris = n.ruido(3.0, 3, 0, n.mapa((160, 160, 9))); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.18), (.2, 1.0), (.85, 0.0)); pt = n('NewGeometry', 7); quina = n.rampa(pt, (.52, 0.0), (.62, 1.0)); canto = n.rampa(pt, (.42, 1.0), (.49, 0.0))
    suj = n.conta('ADD', n.conta('MULTIPLY', ao, .85 * gasto), n.conta('ADD', n.conta('MULTIPLY', n.rampa(g, (.48, 0.0), (.78, 1.0)), .35 * gasto), n.conta('MULTIPLY', canto, .4 * gasto)), prende=True); base = c
    if sorte: s = n('Attribute', 2, dict(attribute_name='sorte')); base = n.rampa(s, (.0, tuple(x * (1 - sorte) for x in c)), (.7, c), (1., srgb(cor2) if cor2 else tuple(min(1, x * (1 + sorte * .5)) for x in c)))
    alt = n.conta('ADD', n.conta('MULTIPLY', ris, .25), n.conta('MULTIPLY', g2, .2))
    for at, a, b, *r in bandas:
        x = n('Attribute', 2, dict(attribute_name=at)); m = n.conta('MULTIPLY', n.conta('GREATER_THAN', x, a), n.conta('LESS_THAN', x, b)); base = n.mist(m, base, srgb(ouro_))
        if r: u = n.conta('MULTIPLY', n('Attribute', 2, dict(attribute_name='ao')), r[0]); h = n.conta('ABSOLUTE', n.conta('DIVIDE', n.conta('SUBTRACT', x, (a + b) / 2), (b - a) / 2)); w = n.conta('SINE', n.conta('MULTIPLY', u, 6.283)); d = n.conta('ABSOLUTE', n.conta('SUBTRACT', n.conta('MULTIPLY', w, .62), n.conta('SUBTRACT', n.conta('DIVIDE', n.conta('SUBTRACT', x, a), (b - a) / 2), 1.))); gr = n.conta('MULTIPLY', m, n.rampa(d, (.10, 1.0), (.26, 0.0))); suj = n.conta('ADD', suj, n.conta('MULTIPLY', gr, .75), prende=True); alt = n.conta('SUBTRACT', alt, n.conta('MULTIPLY', gr, 1.4))
    if amassa: alt = n.conta('ADD', alt, n.conta('MULTIPLY', n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=34. * esc), amassa * 6))
    base = n.mist(suj, base, srgb(sujo)); base = n.mist(n.conta('MULTIPLY', quina, .55), base, tuple(min(1, x * 1.3 + .05) for x in c)); r = n.conta('ADD', n.conta('MULTIPLY', suj, .35), n.conta('ADD', n.conta('MULTIPLY', g2, .10), rug - .05), prende=True)
    return n.fim(n('BsdfPrincipled', Base_Color=base, Metallic=n.conta('SUBTRACT', 1.0, n.conta('MULTIPLY', suj, .45)), Roughness=r, Normal=n.relevo(alt, .16, .004, n('Bevel', 0, dict(samples=4), Radius=.0022))))
def couro_f(cor='#5a3018', esc=5, **k): return foto('brown_leather', cor, **{**dict(esc=esc, uv='caixa', ruido=.35, forca=1.3), **k})
# ------------------------------------------------ peças em volta do ombro e do braço
def eixo_b(lado):
    a, b, c = [q * [lado, 1, 1] for q in (OMBRO, COTOV, PUNHO)]; return a, b, c
def quadro_b(u, lado): n1 = np.array([lado * 1., 0, .35]); n1 -= u * (n1 @ u); n1 /= np.linalg.norm(n1); return n1, np.cross(u, n1) * lado
def capa_b(o, u, lado, t0, t1, r0, r1, mat, ang=2.0, centro=0.0, arco=0.0, esp=.0032, n=16, m=56, vivo=None, raio=.0028, bico=0.0, attr=True, bojo=0.0, fecha=False):
    """Chapa curva em volta de um eixo: de t0 a t1, raios r0 → r1; arco = bordas recuadas; bojo = barriga."""
    n1, n2 = quadro_b(u, lado); s = np.linspace(0, 1, n); f = np.linspace(-1, 1, m) if not fecha else np.linspace(-1, 1, m, endpoint=False); A = []
    for q in s: r = r0 + (r1 - r0) * q + bojo * math.sin(q * math.pi); F = centro + f * (math.pi if fecha else ang); t = t0 + (t1 - t0) * q + arco * (abs(f) ** 2.2) * (1 - 2 * q if 0 else 1) * (1 if 0 else .5) + bico * np.exp(-(f / .22) ** 2) * q; A.append(o + u * t[:, None] + (n1 * np.cos(F)[:, None] + n2 * np.sin(F)[:, None]) * r)
    A = np.array(A); q = loft(A, mat, fecha=fecha, tampas=False, ang=50); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = esp; s_.offset = 1; aplica(q)
    if attr: v = verts(q); T = cKDTree(A.reshape(-1, 3)); _, i = T.query(v); a, b = np.divmod(i, m); L = abs(t1 - t0); atrib(q, 'borda', np.minimum((n - 1 - a) / (n - 1) * L, (9 if fecha else (1 - abs(f[b])) * ang * r1))); atrib(q, 'ao', f[b] * ang * r1)
    if vivo: P = A[-1]; tubo(P, raio, vivo, 10, fecha); 
    return A
def atrib(o, nome, x): (o.data.attributes.get(nome) or o.data.attributes.new(nome, 'FLOAT', 'POINT')).data.foreach_set('value', np.asarray(x, np.float32))
def cravo(p, r, mat, n): o = torno([(0, 0), (r, 0), (r * .92, r * .4), (r * .55, r * .8), (0, r * .95)], mat, 16, ang=60); o.data.transform(Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4()); return o
def cravos_em(A, i, js, r, mat, fora=.003):
    c = A.reshape(-1, 3).mean(0)
    for j in js: p = A[i][j]; d = np.cross(A[min(i + 1, len(A) - 1)][j] - A[max(i - 1, 0)][j], A[i][min(j + 1, A.shape[1] - 1)] - A[i][max(j - 1, 0)]); d /= np.linalg.norm(d); d = d * np.sign(d @ (p - c)); cravo(p + d * fora, r, mat, d)
def ombreira(lado, mat, met, k=3, r=.098, comp=.075, passo=.040, vivo=None, ang=1.75, t0=-.075, cresce=-.004, prega=None, bojo=.006, esp=.0035):
    """Ombreira de lâminas: a de cima cobre a seguinte."""
    a, b, _ = eixo_b(lado); u = (b - a) / np.linalg.norm(b - a); R = []
    for i in range(k)[::-1]: q = i * passo; ro = r + cresce * i + .0045 * (k - i) * .8; A = capa_b(a, u, lado, t0 + q, t0 + q + comp, ro - .010 if i else ro * .50, ro + .003, mat, ang - .10 * i, arco=-.020, vivo=vivo, bojo=bojo if i else .034, esp=esp); cravos_em(A, -3, (4, len(A[0]) - 5), .0045, met); R.append(A)
    return R
# ------------------------------------------------ peças presas na cintura
def raio_em(R, z, extra=0.0, n=360, suav=5):
    C = anel_em(R.T, z, n, 0.0); a = np.arctan2(C[:, 1] + .02, C[:, 0]); r = np.hypot(C[:, 0], C[:, 1] + .02); o = np.argsort(a); return lambda x: np.interp(x, a[o], ndi.gaussian_filter1d(r[o], suav, mode='wrap') + extra, period=2 * np.pi)
def abas(R, mat, z0, comp, n, larg, camada, met=None, vivo=None, ponta='redonda', fora=.008, desc=lambda a: 1.0, fase=0.0, ab=.0, esp=.0045, so=None, costura=None, m=17, l=22):
    """Fileira de abas penduradas na cintura, cada uma cobrindo um pouco a vizinha."""
    zs = np.linspace(z0, z0 - comp * 1.05, 7); F = [raio_em(R, max(z, R.k.get('barra', .7) + .01), 0, suav=12) for z in zs]; S_ = []
    for i in range(n):
        a = -np.pi / 2 + (i + fase) / n * 2 * np.pi; a = (a + np.pi) % (2 * np.pi) - np.pi
        if so and not so(a): continue
        L = comp * desc(a); G = np.zeros((l, m, 3)); u = np.linspace(-1, 1, m)
        for j, s in enumerate(np.linspace(0, 1, l)):
            w = larg * (1 + ab * s); fim = (np.sqrt(np.maximum(0, 1 - np.maximum(0, (s - .80) / .20) ** 2)) if ponta == 'redonda' else np.clip((1 - s) / .22, 0.02, 1) if ponta == 'bico' else 1.0); z = z0 - s * L; r_ = np.array([np.interp(-z, -zs, [f(a + q * w / .17) for f in F]) for q in u * fim]); ang = a + u * fim * w / .17 / np.maximum(r_ / .17, .8); r_ = np.maximum.accumulate(np.array([r_]))[0]; rr = r_ + fora + camada * .006 + .0035 * u + .005 * (1 - u ** 2); G[j] = np.stack([rr * np.cos(ang), -.02 + rr * np.sin(ang), np.full(m, z)], 1)
        # não entra na linha de cima: a aba só abre para baixo
        q = loft(G, mat, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = esp; s_.offset = 1; aplica(q); S_.append(G)
        if vivo: B_ = np.vstack([G[:, 0], G[-1, 1:-1], G[::-1, -1]]); tubo(B_ * [1, 1, 1] + 0, .0022, vivo, 8)
        if costura: B_ = np.vstack([G[2:-2, 2], G[-3, 3:-3], G[-3:2:-1, -3]]); no = np.array([math.cos(a), math.sin(a), 0]) * (esp + .0008); B_ = curva(B_[::3] + no, 60); [tubo(B_[k:k + 2], .0010, costura, 6) for k in range(0, 58, 2)]
        if met: no = np.array([math.cos(a), math.sin(a), 0]); [cravo(G[j, m // 2] + no * esp, .0055, met, no) for j in met[1]] if isinstance(met, tuple) and callable(met[0]) else [cravo(G[j, m // 2] + no * esp, .0055, met[0], no) for j in met[1]]
    return S_
def fecho(p, larg, alt, cor, met, giro=0):
    """Tirinha com fivela pequena."""
    [poe(o, p, (0, giro, 0)) for o in junta(poe(caixa((0, 0, 0), (larg, .004, alt), cor, .001), (0, 0, 0)), [tubo(np.array([(-alt * .7, -.005, -alt * .75), (alt * .7, -.005, -alt * .75), (alt * .7, -.005, alt * .75), (-alt * .7, -.005, alt * .75)]), .0016, met, 8, fecha=True)])]

@item('couro')
def _():
    li = LINHO('#8a6a44', esc=8, escuro='#2a1a0c'); R = Roupa(li, barra=.70, mangas=.50, boca=.070, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#4a3418')); R.o['fica'] = 1
    c1, c2 = couro_f('#5e3119'), couro_f('#47230f'); co = corda_m('#d0b078'); la = latao()
    J = Roupa(c1, barra=1.02, folga=.030, sem_mangas=True, rigida=True, gola=(.100, .112, -.05), saia=(.205, .175, .172, .142), aperta=0, cintura=1.06); J.vivo(.0045, c2); J.o['fica'] = 1
    for s in (-1, 1):
        for L in ([(s * .012, 1.05), (s * .014, 1.30)], [(s * .030, 1.05), (s * .10, 1.13), (s * .135, 1.24), (s * .105, 1.33)], [(s * .036, 1.05), (s * .108, 1.125), (s * .145, 1.24), (s * .115, 1.335)]): c = J.linha(L, .0076, 70); [tubo(c[k:k + 2], .0011, co, 6) for k in range(0, 69, 2)]
    lacos(J, lambda z: .016, 1.30, 1.06, co, 7, .0024, la); J.fim(.006); R.fim(); cor = c2
    for s in (-1, 1): ombreira(s, c1, la, 3, r=.093, comp=.078, passo=.040, vivo=c2, ang=1.85)
    abas(R, c2, 1.03, .235, 13, .043, 0, fora=.010, vivo=None, costura=co, fase=.5); abas(R, c1, 1.03, .165, 13, .043, 1, fora=.013, met=(la, (15,)), costura=co, fase=0); cinto3(np.vstack([R.T * [1.10, 1.12, 1] + [0, .002, 0]]), 1.035, .044, couro_f('#321808'), la, folga=.018, ponta=.13)
@item('couro-batido')
def _():
    li = LINHO('#5a4a3a', esc=8, escuro='#1c120a'); R = Roupa(li, barra=.68, mangas=.72, boca=.062, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#33261a')); R.fim(); c1, c2 = couro_f('#3c2a20'), couro_f('#24160e'); fe = metal_f('#c9ccd4', .22)
    J = Roupa(c1, barra=.86, folga=.032, sem_mangas=True, rigida=True, gola=(.098, .110, -.05), saia=(.210, .18, .255, .225), aperta=0, cintura=1.04); J.vivo(.0045, c2); P, N, U, r = J.fileiras(.034, .034, l0=.018, l1=.58, fora=.005); k = (J.v.shape[0] > 0) & ~((abs(P[:, 0]) < .010) & (P[:, 1] < 0)); o = poe(torno([(0, 0), (.0066, 0), (.0061, .0026), (.0036, .0052), (0, .0060)], fe, 14, ang=60), rot=(90, 0, 0)); semeia(o, P[k], N[k], U[k]); c = J.linha([(0, .88), (0, 1.34)], .004, 60); tubo(c, .0022, c2, 8); J.fim(.006)
    for z in (1.27, 1.17, .96): fecho(J.p(0, z, .009), .075, .013, c2, latao())
    for s in (-1, 1):
        A = ombreira(s, c1, latao(), 2, r=.094, comp=.095, passo=.055, vivo=c2, ang=1.85)
        for q in A: [cravos_em(q, i, range(6, 52, 6), .0055, fe, .005) for i in (8,)]
    cinto3(J.T, 1.05, .042, couro_f('#1c0e06'), latao(), folga=.010, ponta=.13)
def escama_f(l, h, mat, esp=.0011, nerv=.0014):
    """Escama de ponta redonda, com nervura e dois furos (rebites)."""
    n, m = 9, 9; u = np.linspace(-1, 1, m); G = []
    for s in np.linspace(0, 1, n): w = l / 2 * (1.0 if s < .55 else math.sqrt(max(0.0, 1 - ((s - .55) / .45) ** 2)) * .97 + .03); G.append(np.stack([u * w, -(.0016 * (1 - u ** 2) + nerv * np.exp(-(u / .16) ** 2) * min(1, (1 - s) * 4)), np.full(m, -s * h)], 1))
    o = loft(G, mat, fecha=False, tampas=False, ang=60); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = esp; q.offset = 1; return aplica(o)
@item('brunea')
def _():
    li = LINHO('#7a2a20', esc=8, escuro='#1c0806'); R = Roupa(li, barra=.66, mangas=.62, boca=.070, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .26, .23)); R.vivo(.0026, LINHO('#4a1610')); R.fim(); cb = couro_f('#3a2012'); aco_ = metal_f('#b9bdc6', .26, sorte=.28, gasto=.75, cor2='#d8c8a0')
    J = Roupa(cb, barra=.76, folga=.030, mangas=.40, boca=.082, rigida=True, gola=(.098, .110, -.05), saia=(.210, .18, .27, .24), aperta=0, cintura=1.04); J.vivo(.0050, couro_f('#5a3018'))
    for lado, l1 in ((0, .74), (1, .30), (-1, .30)):
        P, N, U, r = J.fileiras(.0185, .0215, lado=lado, l0=.020, l1=l1, fora=.0025); k = np.ones(len(P), bool)
        if lado: k &= (P[:, 0] * lado > .165)
        else: k &= (abs(P[:, 0]) < .215)
        semeia(escama_f(.0235, .030, aco_), P[k], N[k], U[k], inc=-.13 + 0 * P[k][:, 0], gira=np.random.default_rng(1).normal(0, .025, k.sum()))
    J.fim(.004); cinto3(J.T, 1.05, .046, couro_f('#4a2612'), latao(), folga=.012, ponta=.14); g = couro_f('#5a3018')
    # gola e ombros de couro com rebites
    q, G = J.gola(g, .045, fora=.012, grosso=.005); [cravos_em(np.array(G), i, range(0, 420, 30), .0042, latao(), .006) for i in (9,)]
def elo(r, mat, gr=.21): a = np.linspace(0, 2 * np.pi, 12, endpoint=False); return tubo(np.stack([r * np.cos(a), 0 * a, r * np.sin(a)], 1), r * gr, mat, 5, True)
def malha_f(J, mat, r=.0052, filas=((0, 9.),), corte=None, pv=1.24, ph=1.62):
    for lado, l1 in filas:
        P, N, U, j = J.fileiras(r * pv, r * ph, lado=lado, l0=r, l1=l1, fora=r * .30); k = np.ones(len(P), bool)
        if lado: k &= P[:, 0] * lado > .175
        else: k &= abs(P[:, 0]) < .212
        if corte is not None: k &= corte(P)
        semeia(elo(r, mat), P[k], N[k], U[k], gira=0.0, inc=np.where(j[k] % 2 == 0, .42, -.42))
class Coifa:
    """Capuz de malha sobre a cabeça real, com manto que cai nos ombros."""
    def __init__(s, base, R, barra=1.335, folga=.016):
        X, Y, Z = np.meshgrid(np.arange(-.26, .26, .010), np.arange(-.26, .22, .010), np.arange(1.27, 1.80, .010), indexing='ij'); h = elipse(X, Y, Z, (0, -.045, 1.585), (.098, .122, .142)); h = une(h, capsula(X, Y, Z, (0, -.045, 1.40), (0, -.045, 1.52), .100, .088), .05); h = une(h, elipse(X, Y, Z, (0, -.02, 1.36), (.215, .165, .075)), .07); v, F = pele(np.pad(h - folga + .016, 1, constant_values=.05), [(-.27, 0), (-.27, 0), (1.26, 0)], .010); v = relaxa(v, F, 10)
        f = lambda v: np.minimum(v[:, 2] - barra, np.where((v[:, 1] < -.04) & (v[:, 2] > 1.44), (np.sqrt((v[:, 0] / .062) ** 2 + ((v[:, 2] - 1.578) / .092) ** 2) - 1) * .07, 9)); v, F = apara(v, F, f); c = maior(F, len(v)); u, i = np.unique(F[c], return_inverse=True); s.v, s.F = v[u], i.reshape(-1, 3); s.o = malha_de(s.v, s.F, 'coifa', base); s.V, s.N = s.v, normais(s.o).copy(); s.m = np.zeros(len(s.v)); s.k = dict(barra=barra); s.T = s.v
    mer, fileiras, vivo, fim = Roupa.mer, Roupa.fileiras, Roupa.vivo, Roupa.fim
def filas_topo(C, passo_v, passo_h):
    """Fileiras da coifa por altura e, no alto da cabeça, por anéis até fechar."""
    v, N = C.v, C.N; c = np.array([0, -.045, 1.50]); T = cKDTree(v); out = []
    th = np.arange(.02, 2.75, passo_v / .15); j = 0; top = np.array([0, -.045, 1.585]); 
    return out
@item('cota-de-malha')
def _():
    ga = LINHO('#6a4e34', esc=8, escuro='#150c06', uv='caixa'); fe = metal_f('#a9adb6', .30, gasto=.8, sorte=.18); R = Roupa(ga, barra=.56, mangas=.80, boca=.075, folga=.020, aperta=.55, dobra=.10, massa=.6, saia=(.215, .185, .28, .25), pregas=(.05, 9), gola=(.092, .102, -.052)); malha_f(R, fe, .0056, ((0, 9.), (1, .40), (-1, .40))); C = Coifa(ga, R); P, N, U, j = C.fileiras(.0056 * 1.24, .0056 * 1.62, l0=.0056, fora=.0017, c=(0, -.045)); semeia(elo(.0056, fe), P, N, U, inc=np.where(j % 2 == 0, .42, -.42)); C.fim(.002); R.fim(.002); cinto3(R.T, 1.04, .040, couro_f('#4a2612'), latao(), folga=.010, ponta=.15); C.vivo(.0042, couro_f('#5a3018'), lambda c, i: c[2] > 1.45)

# ================================================================ placas
CAB = np.array([0, -.045, 1.580])
def esf(raio, mat, resta, c=CAB, nel=150, naz=260, esp=.0032, nome='esf', attrs=True, passo_ao=.12):
    """Casca em volta da cabeça: raio(az, el, dir), cortada pelo campo resta(az, el). az 0 = rosto."""
    el = np.linspace(-1.35, math.pi / 2 - .002, nel); az = np.linspace(-np.pi, np.pi, naz, endpoint=False); A, E = np.meshgrid(az, el); D = np.stack([np.sin(A) * np.cos(E), -np.cos(A) * np.cos(E), np.sin(E)], -1); V = c + D * raio(A, E, D)[..., None]; i = np.arange(nel - 1)[:, None] * naz; j = np.arange(naz)[None]; a, b, d, e = i + j, i + (j + 1) % naz, i + naz + (j + 1) % naz, i + naz + j; F = np.concatenate([np.stack([a, b, d], -1), np.stack([a, d, e], -1)]).reshape(-1, 3)
    def ang(v): q = v - c; q = q / np.linalg.norm(q, axis=1)[:, None]; return np.arctan2(q[:, 0], -q[:, 1]), np.arcsin(np.clip(q[:, 2], -1, 1))
    v, F = apara(V.reshape(-1, 3), F, lambda v: resta(*ang(v))); u, i = np.unique(F, return_inverse=True); v, F = v[u], i.reshape(-1, 3); o = malha_de(v, F, nome, mat); a, e = ang(v); atrib(o, 'borda', resta(a, e) * np.linalg.norm(v - c, axis=1)); atrib(o, 'ao', a * passo_ao); bs = [v[b] for b in beiras(F)]; o.data.validate(); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; s.offset = 1; aplica(o); return o, bs
def elips(a, b, c): return lambda D: 1 / np.sqrt((D[..., 0] / a) ** 2 + (D[..., 1] / b) ** 2 + (D[..., 2] / c) ** 2)
def capacete(aco_, met, pluma=None, escuro=None, bico=.050):
    """Armet: casco com crista, viseira em bico com fenda e respiros, babeira."""
    E = elips(.112, .140, .155); esc = liso('#040304', 1.0); esf(lambda A, E_, D: E(D) * .93, esc, lambda a, e: np.minimum(e + 1.0, 9), nel=40, naz=60)
    liga = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
    casco, b1 = esf(lambda A, e, D: E(D) * 1.0 + .020 * np.exp(-(D[..., 0] / .055) ** 2) * liga(e + (abs(A) > 1.5) * 1.2, .25, .9), aco_, lambda a, e: np.where(abs(a) < 1.20, e - .30, np.minimum((abs(a) - 1.20) * 1.0 + np.maximum(e - .30, 0), e + .95))); [tubo(b[::3], .0024, met, 8, True) for b in b1]
    def rv(A, e, D): k = np.exp(-(A / .62) ** 2) * np.exp(-((e + .16) / .42) ** 2); return E(D) * 1.035 + bico * k + .010 * np.exp(-(A / .10) ** 2) * np.exp(-((e + .2) / .6) ** 2) + .004 * np.exp(-((e - .10) / .05) ** 2)
    vis, b2 = esf(rv, aco_, lambda a, e: np.minimum(np.minimum(.205 - e - .05 * np.exp(-(a / .10) ** 2), 1.42 - abs(a)), e + .52 + .10 * np.cos(a))); [tubo(b[::3], .0022, met, 8, True) for b in b2]
    def rb(A, e, D): return E(D) * 1.02 + .018 * np.exp(-(A / .7) ** 2) * np.exp(-((e + .85) / .35) ** 2)
    bab, b3 = esf(rb, aco_, lambda a, e: np.minimum(np.minimum(-.40 - e, 1.60 - abs(a)), e + 1.12)); [tubo(b[::3], .0022, met, 8, True) for b in b3]
    P = lambda a, e, x=.0: (lambda D: CAB + D * (rv(np.array(a), np.array(e), D) + .0034 + x))(np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)]))
    for s in (-1, 1):
        for i in range(4):
            for j in range(5 - (i == 3)): a, e = s * (.30 + j * .105 + i * .02), -.02 - i * .105; p = P(a, e); n = p - P(a, e, -.01); cravo(p - n / np.linalg.norm(n) * .0012, .0040, esc, n); q = tubo(np.stack([.0044 * np.cos(t := np.linspace(0, 6.283, 14, endpoint=False)), .0044 * np.sin(t), 0 * t], 1), .0008, met, 6, True); q.data.transform(Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4())
        p = P(s * 1.32, .10); n = Vector((s, -.28, 0)); [q for q in (cravo(p, .015, aco_, n), cravo(p + np.array(n) * .004, .008, met, n))]
    if pluma:
        g = np.random.default_rng(8); base = CAB + np.array([0, .095, .150]); torno_ = torno([(0, 0), (.012, 0), (.010, .018), (.006, .030)], met, 20); poe(torno_, base - [0, .0, .012], (-20, 0, 0)); n = 9000; t = g.random(n); C = np.stack([0 * t, .02 + .22 * np.sin(t * 1.9), .02 + .115 * np.sin(t * 2.6)], 1); T = np.stack([0 * t, .22 * 1.9 * np.cos(t * 1.9), .115 * 2.6 * np.cos(t * 2.6)], 1); a = g.uniform(0, 6.283, n); N = np.stack([np.cos(a), .3 * np.sin(a), np.sin(a)], 1); pelagem(base + C, N, .030 + .040 * np.sin(np.clip(t, 0, 1) * 2.6), .0011, pluma, pent=T, cai_=.72, tufo=.35, seg=8, var=.25)
def gorjal(aco_, met, k=3):
    a = np.linspace(0, 2 * np.pi, 160, endpoint=False)
    for i in range(k)[::-1]:
        z1 = 1.462 - i * .026; r1 = .092 + i * .012; A = []
        for t in np.linspace(0, 1, 9): r = r1 + .020 * t ** 1.6; z = z1 - .040 * t; A.append(np.stack([r * np.cos(a), -.047 + r * 1.16 * np.sin(a), z - .020 * (i + t) * np.clip(-np.sin(a), 0, 1) ** 2 + .010 * np.clip(np.sin(a), 0, 1)], 1))
        q = loft(A, aco_, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; s.offset = 1; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(A[-1], .0024, met, 8, True)
def manga_de_placa(lado, aco_, met, cor, mao_=True):
    """Braço completo: canhão de cima, cotoveleira com asa, avambraço e manopla."""
    a, b, c = eixo_b(lado); u1 = (b - a) / np.linalg.norm(b - a); u2 = (c - b) / np.linalg.norm(c - b); L1, L2 = np.linalg.norm(b - a), np.linalg.norm(c - b)
    capa_b(a, u1, lado, .11, L1 - .035, .064, .058, aco_, fecha=True, vivo=met, raio=.0022, bojo=.004); capa_b(b, u2, lado, .045, L2 * .93, .055, .041, aco_, fecha=True, vivo=met, raio=.0022, bojo=.004)
    um = u1 + u2; um /= np.linalg.norm(um); n1, n2 = quadro_b(um, lado)
    for t0, t1, r in ((-.062, -.020, .060), (.020, .062, .059)): capa_b(b, um, lado, t0, t1, r, r + .002, aco_, ang=2.5, vivo=met, raio=.0018)
    A = capa_b(b, um, lado, -.042, .042, .062, .062, aco_, ang=1.5, bojo=.020, vivo=met, raio=.0022); tubo(A[0], .0022, met, 8); cravo(b + n1 * .083, .008, met, n1)
    # asa da cotoveleira
    t = np.linspace(0, 2 * np.pi, 70, endpoint=False); rr = .040 * (1 + .16 * np.cos(2 * t)); G = []
    for s in np.linspace(1, .02, 9): G.append(b + n2 * (-.060 - .006 * (1 - s ** 2)) * 1 + (um * (rr * s * np.cos(t))[:, None] + n1 * (rr * s * np.sin(t))[:, None]) + n1 * .006 - n2 * .004 * np.cos(3 * t)[:, None] * s)
    q = loft(G, aco_, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[0], .0022, met, 8, True); cravo(G[-1].mean(0) - n2 * .003, .007, met, -n2)
    if not mao_: return
    capa_b(b, u2, lado, L2 * .72, L2 * 1.02, .062, .042, aco_, fecha=True, vivo=None, bojo=-.004); A = capa_b(b, u2, lado, L2 * .72, L2 * .73, .062, .061, aco_, fecha=True); tubo(A[0], .0026, met, 8, True)
    P, F = mao(.93); M = np.stack([MW, MH, MD]) ; J = juntas3(P); W = lambda q: (MO + q @ M) * [lado, 1, 1]; o = malha_de(W(P + 0), [tuple(f) if lado > 0 else tuple(f)[::-1] for f in F.tolist()], 'luva', cor); poe_v(o, verts(o) + normais(o) * .0022)
    for n, Q in J.items():
        Q = np.array([W(q) for q in Q]); pal = MH * [lado, 1, 1]
        for j in range(3):
            d = Q[j + 1] - Q[j]; l = np.linalg.norm(d); d = d / l; no = -pal - d * (-pal @ d); no /= np.linalg.norm(no); la = np.cross(d, no); r = (.0125, .0112, .0100)[j] * (1.12 if n == 'pol' else 1)
            for k in range(2 if j < 2 else 1): f = np.linspace(-1.5, 1.5, 16); s0 = l * (.05 + .48 * k) if j < 2 else 0; s1 = s0 + l * (.56 if j < 2 else .95); G = [Q[j] + d * (s0 + (s1 - s0) * s) + (no * np.cos(f)[:, None] + la * np.sin(f)[:, None]) * (r + .0012 * (1 - s)) * (1 if s < .8 or j < 2 else (1 - ((s - .8) / .2) ** 2 * .55)) for s in np.linspace(0, 1, 8)]; q = loft(G, aco_, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0014; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.))
    # dorso da mão: três lâminas
    pal = MH * [lado, 1, 1]; c0, c1 = W((J['med'][0] + J['anu'][0]) / 2 + [0, 0, -.062]), W((J['med'][0] + J['anu'][0]) / 2 + [0, 0, .004]); d = (c1 - c0) / np.linalg.norm(c1 - c0); la = MW * [lado, 1, 1]
    for k in range(4): f = np.linspace(-1, 1, 22); G = [c0 + d * (.0215 * k + .027 * s) + la * (f * (.040 + .002 * k))[:, None] - pal * ((.0195 - .010 * f ** 2 + .0012 * (1 - s))[:, None]) for s in np.linspace(0, 1, 7)]; q = loft(G, aco_, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0016; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[-1], .0010, met, 6)
from corpo3d import mao, juntas3, MO, MW, MH, MD
def quilha(k=.012, bojo=.022):
    """Peito de aço: barriga para a frente e aresta no meio."""
    def f(v): y = v[:, 1] < 0; h = np.exp(-((v[:, 2] - 1.17) / .115) ** 2); v = v.copy(); v[:, 1] -= y * (bojo * h * np.exp(-(v[:, 0] / .11) ** 2) + k * np.exp(-abs(v[:, 0]) / .018) * np.clip((1.36 - v[:, 2]) / .10, 0, 1)); return v
    return f
def fraldao(J, aco_, met, z0=1.045, k=4, passo=.026, comp=.040, abre=.011, base=None):
    """Lâminas em aro abaixo da cintura; devolve a última curva."""
    f = raio_em(J, z0 + .012, .0, suav=9); a = np.linspace(0, 2 * np.pi, 220, endpoint=False)
    for i in range(k)[::-1]:
        r0 = f(a) + .003 + abre * i; G = []
        for t in np.linspace(0, 1, 7): r = r0 + (abre * 1.3 + .002) * t; z = z0 - passo * i - comp * t - .010 * np.exp(-((a + np.pi) % (2 * np.pi) - np.pi + np.pi / 2) ** 2 / .5) * (i + t) * .5; G.append(np.stack([r * np.cos(a), -.02 + r * np.sin(a), z], 1))
        q = loft(G, aco_, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; s.offset = 1; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[-1], .0021, met, 8, True)
        for x in (-2.2, -.95): j = int(((x % (2 * np.pi)) / (2 * np.pi)) * 220) % 220; cravo(G[2][j] + [.003 * math.cos(x), .003 * math.sin(x), 0], .0042, met, (math.cos(x), math.sin(x), .2))
    return G[-1]
def escarcela(lado, G, aco_, met, comp=.20, k=5, larg=.082):
    """Placas da coxa, em lâminas, penduradas do fraldão."""
    a = np.linspace(0, 2 * np.pi, 220, endpoint=False); i = int(((-np.pi / 2 + lado * .52) % (2 * np.pi)) / (2 * np.pi) * 220); p = G[i]; d = np.array([math.cos(a[i]), math.sin(a[i]), 0]); l = np.array([-d[1], d[0], 0]); h = comp / k
    for q in range(k)[::-1]:
        u = np.linspace(-1, 1, 25); R = []
        for t in np.linspace(0, 1, 8): s = (q + t * 1.25) / k; w = larg * (1 + .10 * math.sin(min(s, 1) * 2.4)) * (1 if q < k - 1 or t < .35 else math.sqrt(max(.02, 1 - ((t - .35) / .66) ** 2))); y = .010 + .022 * s + .006 * (1 - t); R.append(p + l * (u * w)[:, None] + d * (y - .030 * u ** 2)[:, None] + np.array([0, 0, 1]) * (.030 - h * (q + t * 1.25) - (.0 if q < k - 1 else .012 * t * (1 - u ** 2))) [:, None] if np.ndim(.012 * t * (1 - u ** 2)) and q == k - 1 else p + l * (u * w)[:, None] + d * (y - .030 * u ** 2)[:, None] + np.array([0, 0, .030 - h * (q + t * 1.25)]))
        o = loft(R, aco_, fecha=False, tampas=False, ang=60); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .003; s_.offset = 1; aplica(o); atrib(o, 'borda', np.full(len(o.data.vertices), 9.)); tubo(np.array(R[-1]), .0021, met, 8); [cravo(R[2][j] + d * .003, .0038, met, d) for j in (2, 22)]
def ombreira_placa(lado, aco_, met, k=5, alto=True):
    a, b, _ = eixo_b(lado); u = (b - a) / np.linalg.norm(b - a)
    for i in range(k)[::-1]: A = capa_b(a, u, lado, -.082 + i * .032, -.082 + i * .032 + (.095 if i == 0 else .050), .046 if i == 0 else .094 - .004 * i, .102 - .005 * i, aco_, ang=2.0 - .12 * i, arco=-.018, bojo=.030 if i == 0 else .003, vivo=met, raio=.0022, esp=.0032, bico=.004); cravos_em(A, -4, (5, 28, 50), .0042, met)
    if alto:   # guarda-pescoço levantado
        n1, n2 = quadro_b(u, lado); f = np.linspace(-1.15, .75, 40); o_ = a + u * -.070; G = [o_ + (n1 * np.cos(f)[:, None] + n2 * np.sin(f)[:, None]) * (.076 + .004 * t) + np.array([-.10 * lado * t, 0, 1])[None] * (.062 * t * np.cos(f / 1.25) ** .7)[:, None] for t in np.linspace(0, 1, 9)]; q = loft(np.nan_to_num(np.array(G)), aco_, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .003; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(np.nan_to_num(G[-1]), .0024, met, 8)
@item('armadura-completa', giro=20, inc=3)
def _():
    met = metal_f('#e0a848', .24, sujo='#3a1c08'); ac = metal_f('#c6cad3', .20, gasto=.55, bandas=(('borda', .006, .022, 9.),)); al = metal_f('#c6cad3', .20, gasto=.55); ga = LINHO('#3a2c22', esc=8, escuro='#0c0604', uv='caixa'); R = Roupa(ga, barra=.70, mangas=.96, boca=.050, folga=.012, aperta=.4, dobra=.12, saia=(.205, .175, .245, .215)); malha_f(R, metal_f('#8f939c', .34, gasto=.9, sorte=.15), .0056, ((0, .34),)); R.fim(.002)
    J = Roupa(ac, barra=1.03, folga=.034, sem_mangas=True, rigida=True, gola=(.104, .118, -.05), saia=(.205, .175, .168, .138), aperta=0, cintura=1.06, forma=quilha()); J.vivo(.0036, met); J.o['fica'] = 1
    # placa da barriga em ponta
    zs = np.linspace(0, 1, 22); u = np.linspace(-1, 1, 41); f = [raio_em(J, z, 0, suav=5) for z in np.linspace(1.035, 1.235, 14)]; G = []
    for t in zs: top = 1.035 + (.085 + .105 * np.exp(-(u / .26) ** 2)) * t; an = -np.pi / 2 + u * 1.55; r = np.array([np.interp(z, np.linspace(1.035, 1.235, 14), [g(x) for g in f]) for z, x in zip(top, an)]); G.append(np.stack([(r + .0085) * np.cos(an), -.02 + (r + .0085) * np.sin(an), top], 1))
    q = loft(G, al, fecha=False, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0032; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(np.array(G[-1]), .0028, met, 10); [cravo(np.array(G)[2, j] + [0, -.003, 0], .0045, met, (0, -1, 0)) for j in (12, 20, 28)]
    # raios gravados em relevo no peito
    for s in (-1, 1):
        for L in ([(s * .022, 1.225), (s * .040, 1.28), (s * .085, 1.335)], [(s * .034, 1.19), (s * .075, 1.245), (s * .125, 1.285)]): tubo(J.linha(L, .0040, 40), np.r_[np.linspace(.0008, .0030, 20), np.linspace(.0030, .0008, 20)], met, 8)
    broche(J.p(0, 1.285, .010), .020, met, gema('#b01024')); J.fim(.0034); G = fraldao(J, al, met); gorjal(al, met)
    for s in (-1, 1): escarcela(s, G, al, met); ombreira_placa(s, al, met, alto=s < 0 or True); manga_de_placa(s, al, met, couro_f('#2a1a12'))
    capacete(al, met, pelo_m('#8c0f1e', '#d83040', .3)); cinto3(np.vstack([J.T[J.T[:, 2] < 1.08] * [1.06, 1.07, 1]]), 1.048, .026, couro_f('#2a1408'), met, folga=.012, ponta=0)
