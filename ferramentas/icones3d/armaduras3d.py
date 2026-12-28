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
    li = LINHO('#7a2a20', esc=8, escuro='#1c0806'); R = Roupa(li, barra=.66, mangas=.62, boca=.070, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .26, .23)); R.vivo(.0026, LINHO('#4a1610')); R.fim(); cb = couro_f('#3a2012'); aco_ = metal_f('#9ca1ac', .34, sorte=.16, gasto=.95, cor2='#c4b48c')
    J = Roupa(cb, barra=.76, folga=.030, mangas=.40, boca=.082, rigida=True, gola=(.098, .110, -.05), saia=(.210, .18, .27, .24), aperta=0, cintura=1.04); J.vivo(.0050, couro_f('#5a3018'))
    for lado, l1 in ((0, .74), (1, .30), (-1, .30)):
        P, N, U, r = J.fileiras(.0245, .0285, lado=lado, l0=.027, l1=l1, fora=.0030); k = np.ones(len(P), bool)
        if lado: k &= (P[:, 0] * lado > .165)
        else: k &= (abs(P[:, 0]) < .215) | (P[:, 2] < 1.20)
        semeia(escama_f(.0305, .040, aco_, .0014, .0022), P[k], N[k], U[k], inc=-.10 + 0 * P[k][:, 0], gira=np.random.default_rng(1).normal(0, .012, k.sum()))
    J.fim(.004); cinto3(J.T, 1.05, .046, couro_f('#4a2612'), latao(), folga=.012, ponta=.14); g = couro_f('#5a3018')
    # gola e ombros de couro com rebites
    q, G = J.gola(g, .045, fora=.012, grosso=.005); [cravos_em(np.array(G), i, range(0, 420, 30), .0042, latao(), .006) for i in (9,)]
def elo(r, mat, gr=.21): a = np.linspace(0, 2 * np.pi, 12, endpoint=False); return tubo(np.stack([r * np.cos(a), 0 * a, r * np.sin(a)], 1), r * gr, mat, 5, True)
def malha_f(J, mat, r=.0052, filas=((0, 9.),), corte=None, pv=1.24, ph=1.62):
    for lado, l1 in filas:
        P, N, U, j = J.fileiras(r * pv, r * ph, lado=lado, l0=r, l1=l1, fora=r * .30); k = np.ones(len(P), bool)
        if lado: k &= P[:, 0] * lado > .175
        else: k &= (abs(P[:, 0]) < .238) | (P[:, 2] < 1.20)
        if corte is not None: k &= corte(P)
        semeia(elo(r, mat), P[k], N[k], U[k], gira=0.0, inc=np.where(j[k] % 2 == 0, .42, -.42))
def elipsoide_(c, r, mat): o = esfera((0, 0, 0), 1, mat); v = verts(o); poe_v(o, v * r + np.asarray(c)); return o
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
    ga = LINHO('#6a4e34', esc=8, escuro='#150c06', uv='caixa'); fe = metal_f('#a9adb6', .30, gasto=.8, sorte=.18); R = Roupa(ga, barra=.56, mangas=.80, boca=.075, folga=.020, aperta=.55, dobra=.10, massa=.6, saia=(.215, .185, .28, .25), pregas=(.05, 9), gola=(.092, .102, -.052)); malha_f(R, fe, .0086, ((0, 9.), (1, .60), (-1, .60))); C = Coifa(ga, R); P, N, U, j = C.fileiras(.0086 * 1.24, .0086 * 1.62, l0=.0086, fora=.0030, c=(0, -.045)); k = cKDTree(C.V).query(P)[0] < .0125; P, N, U, j = P[k], N[k], U[k], j[k]; print('coifa', k.mean()); semeia(elo(.0086, fe), P, N, U, inc=np.where(j % 2 == 0, .42, -.42)); C.fim(.002); elipsoide_((0, -.030, 1.590), (.088, .100, .130), liso('#060404', 1.0)); R.fim(.002); cinto3(R.T, 1.04, .040, couro_f('#4a2612'), latao(), folga=.010, ponta=.15); C.vivo(.0062, couro_f('#5a3018'), lambda c, i: c[2] > 1.45)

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
        g = np.random.default_rng(8); base = CAB + np.array([0, .095, .150]); torno_ = torno([(0, 0), (.012, 0), (.010, .018), (.006, .030)], met, 20); poe(torno_, base - [0, .0, .012], (-20, 0, 0)); n = 12000; t = g.random(n); C = np.stack([.012 * np.sin(t * 5), .012 + .20 * np.sin(t * 1.7), .02 + .125 * np.sin(t * 2.2) - .22 * t ** 2.6], 1); T = np.stack([0 * t, .20 * 1.7 * np.cos(t * 1.7), .125 * 2.2 * np.cos(t * 2.2) - .57 * t ** 1.6], 1); a = g.uniform(0, 6.283, n); N = np.stack([np.cos(a), .3 * np.sin(a), np.sin(a)], 1); pelagem(base + C, N, (.022 + .036 * np.sin(np.clip(t, 0, 1) * 2.4)) * (1 + 0 * a), .0011, pluma, pent=T, cai_=.72, tufo=.35, seg=8, var=.25)
def gorjal(aco_, met, k=3):
    a = np.linspace(0, 2 * np.pi, 160, endpoint=False)
    for i in range(k)[::-1]:
        z1 = 1.462 - i * .026; r1 = .092 + i * .012; A = []
        for t in np.linspace(0, 1, 9): r = r1 + .020 * t ** 1.6; z = z1 - .040 * t; A.append(np.stack([r * np.cos(a), -.047 + r * 1.16 * np.sin(a), z - .020 * (i + t) * np.clip(-np.sin(a), 0, 1) ** 2 + .010 * np.clip(np.sin(a), 0, 1)], 1))
        q = loft(A, aco_, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; s.offset = 1; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(A[-1], .0024, met, 8, True)
def manga_de_placa(lado, aco_, met, cor, mao_=True, so_mao=False):
    """Braço completo: canhão de cima, cotoveleira com asa, avambraço e manopla."""
    a, b, c = eixo_b(lado); u1 = (b - a) / np.linalg.norm(b - a); u2 = (c - b) / np.linalg.norm(c - b); L1, L2 = np.linalg.norm(b - a), np.linalg.norm(c - b)
    if not so_mao:
        capa_b(a, u1, lado, .11, L1 - .035, .064, .058, aco_, fecha=True, vivo=met, raio=.0022, bojo=.004); capa_b(b, u2, lado, .045, L2 * .93, .055, .041, aco_, fecha=True, vivo=met, raio=.0022, bojo=.004)
        um = u1 + u2; um /= np.linalg.norm(um); n1, n2 = quadro_b(um, lado)
        for t0, t1, r in ((-.062, -.020, .060), (.020, .062, .059)): capa_b(b, um, lado, t0, t1, r, r + .002, aco_, ang=2.5, vivo=met, raio=.0018)
        A = capa_b(b, um, lado, -.042, .042, .062, .062, aco_, ang=1.5, bojo=.020, vivo=met, raio=.0022); tubo(A[0], .0022, met, 8); cravo(b + n1 * .083, .008, met, n1)
        # asa da cotoveleira
        t = np.linspace(0, 2 * np.pi, 70, endpoint=False); rr = .040 * (1 + .16 * np.cos(2 * t)); G = []
        for s in np.linspace(1, .02, 9): G.append(b + n2 * (-.060 - .006 * (1 - s ** 2)) * 1 + (um * (rr * s * np.cos(t))[:, None] + n1 * (rr * s * np.sin(t))[:, None]) + n1 * .006 - n2 * .004 * np.cos(3 * t)[:, None] * s)
        q = loft(G, aco_, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .003; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[0], .0022, met, 8, True); cravo(G[-1].mean(0) - n2 * .003, .007, met, -n2)
    if not mao_: return
    if not so_mao: capa_b(b, u2, lado, L2 * .72, L2 * 1.10, .064, .043, aco_, fecha=True, vivo=None, bojo=-.004); A = capa_b(b, u2, lado, L2 * .72, L2 * .73, .064, .063, aco_, fecha=True); tubo(A[0], .0026, met, 8, True)
    P, F = mao(.93); M = np.stack([MW, MH, MD]) ; J = juntas3(P); W = lambda q: (MO + q @ M) * [lado, 1, 1]; o = malha_de(W(P + 0), [tuple(f) if lado > 0 else tuple(f)[::-1] for f in F.tolist()], 'luva', cor); poe_v(o, verts(o) + normais(o) * .0022)
    for n, Q in J.items():
        Q = np.array([W(q) for q in Q]); pal = MH * [lado, 1, 1]
        for j in range(3):
            d = Q[j + 1] - Q[j]; l = np.linalg.norm(d); d = d / l; no = -pal - d * (-pal @ d); no /= np.linalg.norm(no); la = np.cross(d, no); r = (.0125, .0112, .0100)[j] * (1.12 if n == 'pol' else 1)
            for k in range(2 if j < 2 else 1): f = np.linspace(-1.5, 1.5, 16); s0 = l * (.05 + .48 * k) if j < 2 else 0; s1 = s0 + l * (.56 if j < 2 else .95); G = [Q[j] + d * (s0 + (s1 - s0) * s) + (no * np.cos(f)[:, None] + la * np.sin(f)[:, None]) * (r + .0012 * (1 - s)) * (1 if s < .8 or j < 2 else (1 - ((s - .8) / .2) ** 2 * .55)) for s in np.linspace(0, 1, 8)]; q = loft(G, aco_, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0014; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.))
    m0 = (J['med'][0] + J['anu'][0]) / 2; k = abs(P[:, 2] - m0[2] + .098) < .010; cw = (P[k].min(0) + P[k].max(0)) / 2; dw = lambda d_: (cw[0] - m0[0]) * np.clip(-d_ / .098, 0, 1.12) ** 1.15
    if so_mao:
        f = np.linspace(0, 2 * np.pi, 80, endpoint=False); G = []
        for s in np.linspace(0, 1, 26): d_ = m0[2] - .190 + .118 * s; e_ = .5 * (1 - s) ** 1.5; rw, rh = .0400 + .040 * e_ + .003 * s ** 8, .0310 + .042 * e_ + .003 * s ** 8; G.append(W(np.stack([cw[0] + rw * np.cos(f), cw[1] + rh * np.sin(f), 0 * f + d_ + .012 * np.sin(f) * (1 - s)], 1)))
        q = loft(G if lado > 0 else G[::-1], aco_, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0022; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[0], .0028, met, 10, True); tubo(G[-1], .0016, met, 8, True); tubo(G[8], .0014, met, 8, True); tubo(G[9], .0014, met, 8, True); [cravo(G[4][i], .0040, met, G[4][i] - np.mean(G[4], 0)) for i in range(0, 80, 8)]
    # dorso da mão: três lâminas
    pal = MH * [lado, 1, 1]; c0, c1 = W((J['med'][0] + J['anu'][0]) / 2 + [0, 0, -.062]), W((J['med'][0] + J['anu'][0]) / 2 + [0, 0, .004]); d = (c1 - c0) / np.linalg.norm(c1 - c0); la = MW * [lado, 1, 1]
    for k in range(-2, 4): f = np.linspace(-1, 1, 22); G = [c0 + d * (.0215 * k + .027 * s) + la * dw(-.062 + .0215 * k + .027 * s) + la * (f * ((.040 + .002 * k) if k >= 0 else .037 + .001 * k))[:, None] - pal * ((.0195 - .010 * f ** 2 + .0012 * (1 - s))[:, None]) for s in np.linspace(0, 1, 7)]; q = loft(G, aco_, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0016; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(G[-1], .0010, met, 6)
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
def anel_perna(lado, z, fora, quina=.0, n=64, tras=1.0):
    """Contorno da perna numa altura, com vinco na frente (medido no corpo)."""
    Z = [.05, .10, .20, .30, .40, .45, .50, .60, .70, .75]; x = np.interp(z, Z, [.176, .172, .165, .157, .151, .134, .127, .119, .108, .104]); y = np.interp(z, Z, [.055, .052, .061, .054, .038, .015, .0, -.014, -.026, -.024]); rx = np.interp(z, Z, [.034, .032, .040, .054, .050, .053, .058, .070, .080, .084]); ry = np.interp(z, Z, [.045, .044, .042, .056, .058, .063, .066, .080, .088, .096])
    a = np.linspace(0, 2 * np.pi, n, endpoint=False) - np.pi / 2; c, s = np.cos(a), np.sin(a); f = quina * np.exp(-((a + np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) ** 2 / .10); return np.stack([lado * (x + (rx + fora) * c), y + (ry * np.where(s > 0, tras, 1) + fora + f) * s, np.full(n, z)], 1)
def casca(G, aco_, met, vivos=(0, -1), esp=.0032, raio=.0022, fecha=True):
    q = loft(G, aco_, fecha=fecha, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); [tubo(np.array(G[i]), raio, met, 8, fecha) for i in vivos]; return q
def perna_de_placa(s, ac, met, calca):
    """Coxote, joelheira com asa, greva e sapato de lâminas."""
    loft([anel_perna(s, z, .004) for z in np.linspace(.80, .07, 40)], calca, ang=80); L = np.linspace
    casca([anel_perna(s, z, .014 + .006 * ((.745 - z) / .20) ** 2 + .004 * (z > .735), .010) for z in L(.755, .545, 24)], ac, met); casca([anel_perna(s, z, .013 + .007 * abs((z - .27) / .155) ** 3, .013) for z in L(.425, .115, 34)], ac, met)
    for z0, z1, f in ((.560, .515, .020), (.440, .395, .019)): casca([anel_perna(s, z, f + .002 * u, .012) for u, z in zip(L(0, 1, 6), L(z0, z1, 6))], ac, met, (0, -1), raio=.0018)
    G = [anel_perna(s, z, .016 + .020 * math.sin(math.pi * u) ** .8, .016) for u, z in zip(L(0, 1, 18), L(.532, .422, 18))]; casca(G, ac, met); an = anel_perna(s, .477, .036, .016); cravo(an[0] + [0, -.003, 0], .008, met, (0, -1, 0))
    # asa de fora do joelho
    c = an[16 if s > 0 else 16] + [s * .004, .004, 0]; t = L(0, 2 * np.pi, 60); rr = .046 * (1 + .18 * np.cos(2 * t)); W = [c + np.stack([s * (.010 * (1 - q * q) + .003 * q * np.cos(3 * t)), rr * q * np.sin(t), rr * q * np.cos(t)], 1) for q in L(1, .02, 9)]; casca(W, ac, met, (0,), .003); cravo(W[-1].mean(0) + [s * .003, 0, 0], .007, met, (s, 0, 0))
    # sapato: lâminas que se cobrem, do tornozelo à ponta
    p0, p1 = np.array([s * .172, .070]), np.array([s * .222, -.165]); d = p1 - p0; no = np.array([-d[1], d[0]]) / np.linalg.norm(d); hw = lambda u: np.interp(u, [0, .25, .55, .78, .92, 1], [.041, .044, .052, .050, .034, .010]); hh = lambda u: np.interp(u, [0, .2, .45, .7, .9, 1], [.120, .118, .078, .052, .036, .022]); N = 8
    for k in range(N):
        u0, u1 = .02 + .95 * k / N, .02 + .95 * (k + 1.28) / N; G = []
        for q in L(0, 1, 7): u = min(1.0, u0 + (u1 - u0) * q); th = L(-.06, np.pi + .06, 34); w = hw(u) + .004 * (1 - q); h = hh(u) + .004 * (1 - q); m = p0 + d * u; r = np.stack([m[0] + no[0] * w * np.cos(th), m[1] + no[1] * w * np.cos(th), .004 + h * np.clip(np.sin(th), 0, 1) ** .72 * (1 + .10 * np.exp(-((th - np.pi / 2) / .22) ** 2))], 1); G.append(r)
        casca(G, ac, met, (-1,), .0026, .0015, False)
    casca([anel_perna(s, z, f, .012) for z, f in ((.150, .014), (.125, .018), (.100, .026), (.080, .032))], ac, met, (-1,), raio=.0018)
@item('armadura-completa', giro=20, inc=3)
def _():
    met = metal_f('#e0a848', .24, sujo='#3a1c08'); ac = metal_f('#c6cad3', .20, gasto=.55, bandas=(('borda', .006, .022, 9.),)); al = metal_f('#c6cad3', .20, gasto=.55); ga = LINHO('#3a2c22', esc=8, escuro='#0c0604', uv='caixa'); R = Roupa(ga, barra=.70, mangas=.36, boca=.050, folga=.012, aperta=.4, dobra=.12, saia=(.205, .175, .245, .215)); malha_f(R, metal_f('#8f939c', .34, gasto=.9, sorte=.15), .0056, ((0, .34),)); R.fim(.002)
    J = Roupa(ac, barra=1.03, folga=.034, sem_mangas=True, rigida=True, gola=(.104, .118, -.05), saia=(.205, .175, .168, .138), aperta=0, cintura=1.06, forma=quilha()); J.vivo(.0036, met); J.o['fica'] = 1
    # placa da barriga em ponta
    zs = np.linspace(0, 1, 22); u = np.linspace(-1, 1, 41); f = [raio_em(J, z, 0, suav=5) for z in np.linspace(1.035, 1.235, 14)]; G = []
    for t in zs: top = 1.035 + (.085 + .105 * np.exp(-(u / .26) ** 2)) * t; an = -np.pi / 2 + u * 1.55; r = np.array([np.interp(z, np.linspace(1.035, 1.235, 14), [g(x) for g in f]) for z, x in zip(top, an)]); G.append(np.stack([(r + .0085) * np.cos(an), -.02 + (r + .0085) * np.sin(an), top], 1))
    q = loft(G, al, fecha=False, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0032; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); tubo(np.array(G[-1]), .0028, met, 10); [cravo(np.array(G)[2, j] + [0, -.003, 0], .0045, met, (0, -1, 0)) for j in (12, 20, 28)]
    # raios gravados em relevo no peito
    for s in (-1, 1):
        for L in ([(s * .022, 1.225), (s * .040, 1.28), (s * .085, 1.335)], [(s * .034, 1.19), (s * .075, 1.245), (s * .125, 1.285)]): tubo(J.linha(L, .0040, 40), np.r_[np.linspace(.0008, .0030, 20), np.linspace(.0030, .0008, 20)], met, 8)
    broche(J.p(0, 1.285, .010), .020, met, gema('#b01024')); J.fim(.0034); G = fraldao(J, al, met); gorjal(al, met)
    for s in (-1, 1): escarcela(s, G, al, met); perna_de_placa(s, al, met, ga); ombreira_placa(s, al, met, alto=False); manga_de_placa(s, al, met, couro_f('#2a1a12'))
    capacete(al, met, pelo_m('#8c0f1e', '#d83040', .3)); cinto3(np.vstack([J.T[J.T[:, 2] < 1.08] * [1.06, 1.07, 1]]), 1.048, .026, couro_f('#2a1408'), met, folga=.012, ponta=0)

# ================================================================ acolchoada, peles, malha parcial, peitoral, loriga, talas, elmo, manopla
def acolchoa(R, passo=.050, alto=.011, vert=False):
    """Gomos de enchimento medidos pelo corpo (losangos ou canais em pé)."""
    n = R.o; o = fina(n); v = verts(o); m = np.empty(len(v), np.float32); o.data.attributes['manga'].data.foreach_get('value', m); t, r, sd, an = braco(v); m = np.clip(ndi.gaussian_filter1d(m, 1), 0, 1); m = (m > .5) & (t > .02)
    u = np.where(m, an * .062, np.arctan2(v[:, 1] + .02, v[:, 0]) * .175) / passo; w = np.where(m, t * .54, v[:, 2]) / passo; q = lambda x, k=.42: np.abs(np.sin(np.pi * x)) ** k
    h = q(u) if vert else np.minimum(q(u * .8 + w * .8), q(u * .8 - w * .8)); poe_v(o, v + normais(o) * (h * alto)[:, None]); atrib(o, 'gomo', h); R.o = o; return o
from corpo3d import alisa
@item('acolchoada', giro=20)
def _():
    m = LINHO('#b59a66', esc=8, uv='caixa', escuro='#241608', sujo=.8); R = Roupa(m, barra=.74, mangas=.92, boca=.056, folga=.034, aperta=.5, dobra=.10, rigida=True, saia=(.215, .185, .262, .232), gola=(.086, .096, -.050)); c = couro_f('#4a2814'); R.vivo(.0062, c); fr = R.linha([(.0, .755), (0, 1.36)], .010, 90); acolchoa(R, .050, .013); R.fim(.004, 0)
    q = faixa(R, 0, .755, 1.35, .016, c, .012); la = latao()
    for z in (1.33, 1.25, 1.17, .98, .90, .82): fecho(R.p(0, z, .018), .105, .012, c, la)
    cinto3(R.T, 1.055, .040, couro_f('#33190a'), la, folga=.018, ponta=.13)
def faixa(R, x, z0, z1, larg, mat, fora=.008, esp=.003, n=60):
    G = []
    for z in np.linspace(z0, z1, n): G.append(np.array([R.p(x + s * larg, z, fora - .004 * s * s) for s in (-1, -.5, 0, .5, 1)]))
    G = ndi.gaussian_filter1d(np.array(G), 1.5, axis=0); q = loft(G, mat, fecha=False, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; aplica(q); return G
@item('gibao-de-peles', giro=20)
def _():
    li = LINHO('#6a5236', esc=8, escuro='#150c04'); R = Roupa(li, barra=.70, mangas=.46, boca=.078, folga=.016, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#33220f')); R.fim(); cc = foto('scuba_suede', '#5e3e22', esc=4, veludo=.3, rug=.85, uv='caixa'); J = Roupa(cc, barra=.84, folga=.030, sem_mangas=True, rigida=True, gola=(.098, .112, -.05), saia=(.210, .18, .262, .232), aperta=0, cintura=1.04); J.o['fica'] = 1
    pe = pelo_m('#4a3220', '#a07c50', .45); a = lambda v: np.abs(v[:, 0]) > .016 + .012 * np.sin(v[:, 2] * 40)
    P, N = J.sorteia(52000, lambda v, b, m: a(v) | (v[:, 1] > 0)); k = P[:, 2] < 1.36; pelagem(P[k], N[k], .040 + .012 * np.sin(P[k][:, 2] * 23 + P[k][:, 0] * 14), .0011, pe, cai_=.82, tufo=.6, var=.4)
    # manto de lobo nos ombros
    cl = pelo_m('#8a7a66', '#e0d4be', .4); X = np.random.default_rng(4); n = 40000; f = X.uniform(-np.pi, np.pi, n); s = X.random(n) ** .8; rx, ry = .100 + .135 * s, .112 + .075 * s; top = 1.415 - .10 * s ** 1.5 - .03 * np.clip(-np.sin(f), 0, 1); Pm = np.stack([rx * np.cos(f), -.040 + ry * np.sin(f), top], 1); Nm = np.stack([np.cos(f) * s * .6, np.sin(f) * s * .6, 1 - .4 * s], 1); pe2 = np.stack([np.cos(f), np.sin(f) * .7, -.8 + 0 * f], 1); ab = np.abs((f + np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) > .22; pelagem(Pm[ab], Nm[ab], .062, .0012, cl, pent=pe2[ab], cai_=.72, tufo=.6, var=.4)
    a_ = np.linspace(0, 2 * np.pi, 100, endpoint=False); A = [np.stack([(.100 + .125 * t) * np.cos(a_), -.040 + (.112 + .066 * t) * np.sin(a_), 1.408 - .10 * t ** 1.5 - .03 * np.clip(-np.sin(a_), 0, 1)], 1) for t in np.linspace(0, 1, 9)]; loft(A, couro_f('#5a4a38'), tampas=False)
    co = corda_m('#c8a46a'); lacos(J, lambda z: .018, 1.27, 1.09, co, 4, .0030, osso('#d8c8a0')); J.fim(.006)
    # presilha de osso e colar de presas
    os_ = osso('#e2d4ac'); poe(torno([(0, -.050), (.006, -.046), (.009, 0), (.006, .046), (0, .050)], os_, 18), J.p(0, 1.315, .034), (0, 84, 0))
    for i, x in enumerate(np.linspace(-.075, .075, 7)): p = J.p(x, 1.245 + (x / .075) ** 2 * .055, .040); d = np.linspace(0, 1, 10); tubo(np.stack([p[0] + .006 * np.sin(d * 2) * np.sign(x + 1e-6), p[1] - .004 * np.sin(d * 3), p[2] - (.030 - .010 * abs(x) / .075) * d], 1), .0062 * (1 - d ** 1.5) + .0004, os_, 12)
    tubo(np.array([J.p(x, 1.248 + (x / .075) ** 2 * .055, .038) for x in np.linspace(-.092, .092, 40)]), .0022, couro_f('#2a1508'), 8); cinto3(J.T, 1.05, .044, couro_f('#33190a'), ferro(), folga=.030, ponta=.12)
@item('cota-de-malha-parcial', giro=20)
def _():
    ga = LINHO('#5a4634', esc=8, escuro='#150c06', uv='caixa'); fe = metal_f('#a9adb6', .30, gasto=.8, sorte=.18); R = Roupa(ga, barra=.78, mangas=.42, boca=.080, folga=.020, aperta=.55, dobra=.10, massa=.6, saia=(.210, .18, .25, .22)); malha_f(R, fe, .0086, ((0, 9.), (1, .60), (-1, .60))); la = latao(); c = couro_f('#4a2612'); R.gola(c, .036, fora=.013, grosso=.004); R.fim(.002); cinto3(R.T, 1.04, .040, c, la, folga=.012, ponta=.14); P, N, U, j = R.fileiras(.5, .0135, l0=.004, l1=.01, fora=.004); semeia(elo(.0086, la), P, N, U, inc=.42)
def peitoral(ac, met, z0=1.03, **k): J = Roupa(ac, **{**dict(barra=z0, folga=.034, sem_mangas=True, rigida=True, gola=(.104, .118, -.05), saia=(.205, .175, .168, .138), aperta=0, cintura=1.06, forma=quilha()), **k}); J.vivo(.0036, met); J.o['fica'] = 1; return J
@item('couraca-de-peitoral', giro=20, inc=3)
def _():
    met = metal_f('#e0a848', .24, sujo='#3a1c08'); ac = metal_f('#c6cad3', .20, gasto=.55, bandas=(('borda', .006, .022, 9.),)); li = LINHO('#8a1c22', esc=8, escuro='#1c0406'); R = Roupa(li, barra=.70, mangas=.44, boca=.080, folga=.014, aperta=.4, dobra=.2, saia=(.205, .175, .25, .22)); R.vivo(.003, LINHO('#c89a3a')); R.fim(); J = peitoral(ac, met); c1, c2 = couro_f('#4a2612'), couro_f('#33190a')
    for s in (-1, 1): [tubo(J.linha(L, .0040, 40), np.r_[np.linspace(.0008, .0030, 20), np.linspace(.0030, .0008, 20)], met, 8) for L in ([(s * .014, 1.205), (s * .024, 1.180), (s * .062, 1.168), (s * .105, 1.182), (s * .132, 1.225), (s * .134, 1.262)], [(s * .016, 1.155), (s * .055, 1.142), (s * .098, 1.120), (s * .112, 1.092)])]
    broche(J.p(0, 1.235, .014), .026, met, gema('#b01024')); J.fim(.0034); fraldao(J, metal_f('#c6cad3', .20, gasto=.55), met, k=2)
    abas(R, c1, .985, .19, 13, .044, 1, fora=.030, met=(met, (14, 18)), costura=corda_m('#c8a468'), fase=0); [ombreira(s, c1, met, 3, r=.094, comp=.062, passo=.034, vivo=c2, ang=1.7) for s in (-1, 1)]; cinto3(J.T[J.T[:, 2] < 1.08], 1.05, .030, c2, met, folga=.010, ponta=0)
@item('placas-parcial', giro=20, inc=3)
def _():
    met = metal_f('#c9ccd4', .22); ac = metal_f('#aeb3be', .24, gasto=.8); ga = LINHO('#3a2c22', esc=8, escuro='#0c0604', uv='caixa'); R = Roupa(ga, barra=.68, mangas=.72, boca=.066, folga=.016, aperta=.4, dobra=.12, saia=(.205, .175, .255, .225)); malha_f(R, metal_f('#9a9ea8', .32, gasto=.85, sorte=.18), .0086, ((0, .34), (1, .30), (-1, .30))); R.fim(.002); J = peitoral(ac, met); c = couro_f('#4a2612'); [cravo(J.p(s * x, z, .004), .0046, met, (s * x * 4, -1, 0)) for s in (-1, 1) for x, z in ((.03, 1.065), (.08, 1.065), (.125, 1.065))]; J.fim(.0034); G = fraldao(J, ac, met, k=4); gorjal(ac, met, 2); [(escarcela(s, G, ac, met, comp=.14, k=4), ombreira_placa(s, ac, met, k=5, alto=False)) for s in (-1, 1)]; cinto3(J.T[J.T[:, 2] < 1.08], 1.052, .032, c, latao(), folga=.012, ponta=.12)
def aros(J, z0, z1, k, ac, met, vao=.03, comp=1.35, fora=.004):
    """Faixas horizontais que se cobrem de cima para baixo, abertas na frente e presas por ganchos."""
    h = (z1 - z0) / k; a = np.linspace(-np.pi / 2 + vao, 1.5 * np.pi - vao, 200)
    for i in range(k):
        zt = z1 - i * h; f0, f1 = raio_em(J, zt, suav=8), raio_em(J, max(zt - h * comp, J.k['barra'] + .004), suav=8); G = []
        for t in np.linspace(0, 1, 8): r = f0(a) * (1 - t) + f1(a) * t + fora + .0065 * t; G.append(np.stack([r * np.cos(a), -.02 + r * np.sin(a), np.full(len(a), zt - h * comp * t)], 1))
        q = loft(G, ac, fecha=False, tampas=False, ang=60); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0032; s.offset = 1; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); G = np.array(G); cravos_em(G, 4, (5, 40, 160, 194), .0042, met, .003)
        tubo(np.array([G[4][4] + [0, -.006, 0], G[4][-5] + [0, -.006, 0]]), .0022, met, 8)
@item('loriga-segmentada', giro=20, inc=3)
def _():
    met = metal_f('#d8a048', .26, sujo='#3a1c08'); ac = metal_f('#b9bec9', .22, gasto=.65, sorte=0); li = LINHO('#9a1f24', esc=8, escuro='#1c0406'); R = Roupa(li, barra=.68, mangas=.46, boca=.085, folga=.014, aperta=.4, dobra=.2, saia=(.205, .175, .255, .225)); R.vivo(.003, LINHO('#5c0f14')); R.fim(); J = Roupa(couro_f('#33190a'), barra=.98, folga=.030, sem_mangas=True, rigida=True, gola=(.106, .118, -.05), saia=(.205, .175, .185, .155), aperta=0, cintura=1.06); J.o['fica'] = 1; J.vivo(.004, met); aros(J, .985, 1.235, 6, ac, met)
    # placas do peito, dobradiças e correias
    for s in (-1, 1):
        for x0, x1, z0, z1 in ((.008, .172, 1.225, 1.292), (.030, .172, 1.285, 1.345), (.070, .165, 1.335, 1.385)):
            G = []
            for t in np.linspace(0, 1, 9): z = z1 + (z0 - z1) * t; G.append(np.array([J.p(s * (x0 + (x1 - x0) * q), z - .010 * q, .009 + .005 * t) for q in np.linspace(0, 1, 24)]))
            G = ndi.gaussian_filter(np.array(G), (1, 2, 0), mode='nearest'); q = loft(G, ac, fecha=False, tampas=False, ang=60); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .0034; aplica(q); atrib(q, 'borda', np.full(len(q.data.vertices), 9.)); [cravo(G[4][j] + [0, -.003, 0], .0048, met, (0, -1, 0)) for j in (3, 20)]
        fecho(J.p(s * .085, 1.288, .020), .020, .020, couro_f('#4a2612'), met)
        a, b, _ = eixo_b(s); u = (b - a) / np.linalg.norm(b - a); u = u + np.array([0, 0, -.25]); u /= np.linalg.norm(u)
        for i in range(5)[::-1]: A = capa_b(a, u, s, -.078 + i * .033, -.078 + i * .033 + .046, (.050 if i == 0 else .092 - .001 * i), .098 - .002 * i, ac, ang=1.95 - .06 * i, bojo=.020 if i == 0 else .003, esp=.0034); cravos_em(A, -4, (4, 28, 51), .0045, met)
    fecho(J.p(0, 1.262, .018), .030, .012, couro_f('#4a2612'), met); J.fim(.004); cinto3(J.T[J.T[:, 2] < 1.06], .985, .036, couro_f('#4a2612'), met, folga=.014, ponta=0)
    # cingulum: tiras com tachas na frente
    for i, x in enumerate((-.045, -.015, .015, .045)):
        y = R.p(x, .93, .022)[1]; G = [np.array([[x + s * .0115, y - .003 - .004 * math.sin(t * 3), .985 - .185 * t] for s in (-1, 0, 1)]) for t in np.linspace(0, 1, 12)]; q = loft(G, couro_f('#4a2612'), fecha=False, tampas=False); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .003; aplica(q); [cravo(np.array([x, y - .006 - .004 * math.sin(t * 3), .985 - .185 * t]), .0050, met, (0, -1, 0)) for t in (.18, .36, .54, .72)]; poe(torno([(0, -.012), (.0075, -.004), (.0115, .006), (.0115, .012), (0, .012)], met, 16, ang=60), (x, y - .003, .795))
def talas(R, ac, met, z0, z1, n, larg, fora=.006, so=None, lado=0, fase=0, nerv=.003, esp=.0028):
    """Lâminas em pé, rebitadas nas pontas, seguindo o corpo ou o braço."""
    P, N, L, A = R.mer(na=n * 12, lado=lado)
    for i in range(n):
        G = []; js = [(int((i + fase) * 12 + o) % (n * 12)) for o in (-6, -3, 0, 3, 6)]; c = js[2]
        ok = ~np.isnan(L[c]); 
        if ok.sum() < 20: continue
        x, p, nn = L[c][ok], P[c][ok], N[c][ok]; f = lambda M, u: np.array([np.interp(u, x, M[:, k]) for k in range(3)])
        if so and not so(f(p, (z0 + z1) / 2)): continue
        Q = np.array([f(p, u) for u in np.linspace(z0, min(z1, x[-1]), 16)]); K = np.array([f(nn, u) for u in np.linspace(z0, min(z1, x[-1]), 16)]); Q = ndi.gaussian_filter1d(Q, 1.2, axis=0, mode='nearest'); K = ndi.gaussian_filter1d(K, 2, axis=0, mode='nearest'); T = np.gradient(Q, axis=0); W = np.cross(T, K); W /= np.linalg.norm(W, axis=1)[:, None]
        for k in range(16): w = larg * (.86 if k in (0, 15) else 1); G.append(np.array([Q[k] + W[k] * s * w + K[k] * (fora + nerv * (1 - s * s)) for s in (-1, -.6, 0, .6, 1)]))
        q = loft(np.array(G), ac, fecha=False, tampas=False, ang=50); s_ = q.modifiers.new('s', 'SOLIDIFY'); s_.thickness = esp; s_.offset = 1; aplica(q); q.data.attributes.new('sorte', 'FLOAT', 'POINT').data.foreach_set('value', np.full(len(q.data.vertices), (i * .618) % 1, np.float32))
        for k in (1, 14): d = K[k] / np.linalg.norm(K[k]); cravo(Q[k] + d * (fora + nerv + esp), .0044, met, d)
@item('armadura-de-talas', giro=20, inc=3)
def _():
    met = latao(); ac = metal_f('#aab0bc', .24, gasto=.7, sorte=.14); c1, c2 = couro_f('#3c2214'), couro_f('#24130a'); li = LINHO('#4a3c30', esc=8, escuro='#120a06'); R = Roupa(li, barra=.70, mangas=.70, boca=.062, folga=.014, aperta=.4, dobra=.14, saia=(.205, .175, .25, .22)); R.vivo(.0026, LINHO('#241a12')); R.fim()
    J = Roupa(c1, barra=.76, folga=.032, mangas=.62, boca=.070, rigida=True, gola=(.100, .112, -.05), saia=(.210, .18, .268, .238), aperta=0, cintura=1.04); J.vivo(.0048, c2); talas(J, ac, met, .020, .235, 26, .0195); talas(J, ac, met, .315, .555, 24, .0200, so=lambda p: abs(p[0]) < .165); [talas(J, ac, met, .015, .165, 9, .0205, lado=s) for s in (-1, 1)]; J.fim(.004); [ombreira(s, ac, met, 3, r=.100, comp=.066, passo=.036, vivo=met, ang=1.75) for s in (-1, 1)]; cinto3(J.T, 1.045, .046, couro_f('#4a2612'), met, folga=.012, ponta=.13); gorjal(ac, met, 2)
@item('elmo', giro=34, inc=4)
def _(): met = metal_f('#e0a848', .24, sujo='#3a1c08'); al = metal_f('#c6cad3', .20, gasto=.6); capacete(al, met, pelo_m('#8c0f1e', '#d83040', .3)); gorjal(al, met, 2)
@item('manopla', rot=-14, giro=12, inc=0)
def _():
    met = metal_f('#e0a848', .24, sujo='#3a1c08'); al = metal_f('#c6cad3', .20, gasto=.6); manga_de_placa(1, al, met, couro_f('#2a1a12'), so_mao=True); a, b, c = eixo_b(1); u = (c - b) / np.linalg.norm(c - b); pal = np.asarray(MH) * 1.0; x = -pal; x = x - u * (x @ u); x /= np.linalg.norm(x); w = np.cross(u, -x); M = Matrix(np.vstack([np.hstack([np.stack([w, -x, u]), np.zeros((3, 1))]), [[0, 0, 0, 1]]]).tolist()); [setattr(o, 'matrix_world', M @ o.matrix_world) for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVES')]
