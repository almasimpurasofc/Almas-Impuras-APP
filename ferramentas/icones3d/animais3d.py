"""Animais (segunda geração): cavalos sobre a cabeça CC0 'horse_head', crina e pelo de fios, arreios medidos no corpo; cão esculpido."""
from pano3d import *
from armaduras3d import metal_f, couro_f, cravo, atrib
from mathutils.bvhtree import BVHTree
I = {}
def item(id, rot=0, giro=-52, inc=4):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def arvore(o): return BVHTree.FromPolygons(verts(o).tolist(), [tuple(p.vertices) for p in o.data.polygons])
def tris(o): R = []; [R.extend([(p[0], p[i], p[i + 1]) for i in range(1, len(p) - 1)]) for p in (tuple(q.vertices) for q in o.data.polygons)]; return np.array(R)
def acima(v):
    """Quanto o ponto passa da linha da crina (positivo = fora do pescoço)."""
    C = curva([(0, a, b) for a, b in [(-.34, .80)] + CRISTA + [(.66, -.12)]], 200)[:, 1:]; d = v[:, 1:]; _, i = cKDTree(C).query(d); g = np.gradient(C, axis=0)[i]; g /= np.linalg.norm(g, axis=1)[:, None]; r = d - C[i]; return -r[:, 0] * g[:, 1] + r[:, 1] * g[:, 0]
def fita(P, N, larg, esp, mat, fecha=False, furos=0):
    """Tira chata deitada na superfície: P pontos, N normais."""
    P, N = np.asarray(P, float), np.asarray(N, float); md = 'wrap' if fecha else 'nearest'; N = ndi.gaussian_filter1d(N, 3, axis=0, mode=md); N /= np.linalg.norm(N, axis=1)[:, None]; T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if fecha else np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; B = np.cross(T, N); B /= np.linalg.norm(B, axis=1)[:, None]; h = larg / 2
    S_ = [(-h, 0), (-h, esp * .6), (-h * .8, esp), (0, esp * 1.08), (h * .8, esp), (h, esp * .6), (h, 0)]; A = np.array([P + B * a + N * b for a, b in S_]).transpose(1, 0, 2)
    if fecha: A = np.concatenate([A, A[:1]])
    return loft(A, mat, tampas=not fecha, ang=50)
def volta(t, c, n, m=100, r=1.2, suav=2, fora=.004):
    """Laço da superfície no plano (c, n)."""
    c, n = np.asarray(c, float), np.asarray(n, float); n /= np.linalg.norm(n); u = np.cross(n, [1, 0, 0]); u = u if np.linalg.norm(u) > .1 else np.cross(n, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(n, u); P, N = [], []
    for a in np.linspace(0, 2 * np.pi, m, endpoint=False):
        d = u * math.cos(a) + w * math.sin(a); h = t.ray_cast(Vector(c + d * r), Vector(-d))
        if h[0] is not None: P.append(h[0]); N.append(h[1])
    P, N = np.array(P), np.array(N); P = ndi.gaussian_filter1d(P, suav, axis=0, mode='wrap'); N = ndi.gaussian_filter1d(N, 3, axis=0, mode='wrap'); N /= np.linalg.norm(N, axis=1)[:, None]; return P + N * fora, N
def no_lado(t, L, lado=1, n=60, fora=.004, eixo=0):
    """Caminho (y, z) projetado no lado ±x da superfície."""
    C = curva([(0, a, b) for a, b in L], n); P, N = [], []
    for _, y, z in C:
        h = t.ray_cast(Vector((lado * 1.5, y, z)), Vector((-lado, 0, 0)))
        if h[0] is not None: P.append(h[0]); N.append(h[1])
    P, N = np.array(P), np.array(N); P = ndi.gaussian_filter1d(P, 2, axis=0, mode='nearest'); return P + N * fora, N
def fios(R, D, comp, V, N, mat, raio=.0016, filhos=30, espalha_=.020, peso=.9, seg=22, dur=.0, vento=(0, 0, 0), semente=1, fora=.012, junta_=.35, ond=.012):
    """Mechas que caem pela superfície: R raízes, D direção inicial, comp comprimento; cada guia vira uma mecha."""
    g = np.random.default_rng(semente); T = cKDTree(V); n = len(R); L = np.broadcast_to(np.asarray(comp, float), (n,)) * g.uniform(.72, 1.15, n); p = R.copy(); d = D / np.linalg.norm(D, axis=1)[:, None]; S_ = [p.copy()]; h = L / seg
    for k in range(seg - 1):
        d = d + (np.array([0, 0, -1.]) + np.asarray(vento)) * peso * (1.6 / seg) * (1 + k / seg * 2); d /= np.linalg.norm(d, axis=1)[:, None]; p = p + d * h[:, None]; _, i = T.query(p); s = ((p - V[i]) * N[i]).sum(1); q = s < fora; p[q] += N[i[q]] * (fora - s[q])[:, None]; e = (d * N[i]).sum(1); e = np.where(q & (e < 0), e, 0); d = d - N[i] * e[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]; S_.append(p.copy())
    G = np.array(S_).transpose(1, 0, 2); k = (G[:, -1, 2] < G[:, 0, 2] - .02) | (L < .2); k &= (np.diff(G[..., 2], axis=1) > .004).sum(1) < 6; G, L = G[k], L[k]; n = len(G); t = np.linspace(0, 1, seg); A = np.repeat(G, filhos, 0); m = len(A); o = g.normal(0, 1, (m, 3)); o /= np.linalg.norm(o, axis=1)[:, None]; o *= (espalha_ * g.random(m) ** .5)[:, None]; f = g.uniform(0, 6.283, (m, 3)); fq = g.uniform(5, 9, (m, 1)); fg = np.repeat(g.uniform(0, 6.283, (n, 3)), filhos, 0)
    A = A + o[:, None] * (1 - junta_ * t[None, :, None] ** 1.3) + (np.sin(t[None, :, None] * 8 + fg[:, None]) * ond + np.sin(t[None, :, None] * fq[:, None] + f[:, None]) * ond * .35) * t[None, :, None]; A += (g.uniform(-.04, .04, (m, 1, 3))) * t[None, :, None] ** 2
    c = bpy.data.hair_curves.new('fios'); c.add_curves([seg] * m); c.attributes['position'].data.foreach_set('vector', A.astype(np.float32).ravel()); r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', (raio * (1 - .8 * np.tile(t, m) ** 2)).astype(np.float32)); c.materials.append(mat); ob = bpy.data.objects.new('fios', c); bpy.context.collection.objects.link(ob); return ob
CRISTA = [(-.26, .845), (-.10, .862), (.08, .845), (.22, .775), (.34, .665), (.45, .50), (.53, .32), (.59, .14), (.63, -.02)]
def pelagem_m(cor, claro, foc, meia=None, manchas=0.0):
    """Pele do cavalo: cor, luz por baixo, focinho escuro, malhas do tordilho; usa o relevo da foto."""
    n = No('cavalo'); a = lambda q: n('Attribute', 2, dict(attribute_name=q)); v = n.mapa(); g = n.ruido(2.2, 6, .4, v); c = srgb(cor); b = n.rampa(g, (.3, tuple(x * .72 for x in c)), (.7, srgb(claro)))
    if manchas: w = n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=7.5); b = n.mist(n.conta('MULTIPLY', n.rampa(w, (.10, 1.0), (.42, 0.0)), manchas), b, tuple(min(1, x * 1.9 + .05) for x in c))
    b = n.mist(a('crina'), b, srgb(meia or foc)); b = n.mist(a('focinho'), b, srgb(foc)); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.25), (.15, 1.0), (.8, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .8), b, tuple(x * .10 for x in c))
    i = [q for q in bpy.data.images if 'horse_head_nor' in q.name]; k = {}
    if i: i[0].colorspace_settings.name = 'Non-Color'; k['Normal'] = n('NormalMap', 0, Color=n('TexImage', 0, dict(image=i[0]), Vector=n('UVMap')), Strength=.9)
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.52, Sheen_Weight=.25, Sheen_Roughness=.4, Specular_IOR_Level=.35, **k))
def cavalo(cor='#6e3a1c', claro='#8e5228', foc='#1c100a', crina='#120c0a', cr2='#3a2a20', forma=None, manchas=0.0, comp=.44, topete=.12, estrela=False, orelha=None, pelo_=True, crina_=True, dens=1.0):
    o = modelo('horse_head')[0]; encaixa([o], 2.0); v = verts(o); F = [tuple(p.vertices) for p in o.data.polygons]; k = v[:, 2] > -.7199 - 0; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    e = np.array([tuple(x.vertices) for x in o.data.edges]); _, c = cc(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2)); fora = c == np.bincount(c).argmin(); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(fora)[0]], context='VERTS'); bm.to_mesh(o.data); bm.free(); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; aplica(o); v = verts(o)
    yc, zc = np.array(CRISTA).T; d = np.array([v[:, 1], v[:, 2]]).T; cc_ = curva([(0, a, b) for a, b in [(-.34, .80)] + CRISTA + [(.66, -.12)]], 200)[:, 1:]; T = cKDTree(cc_); q, i = T.query(d); tg = np.gradient(cc_, axis=0)[i]; tg /= np.linalg.norm(tg, axis=1)[:, None]; r = d - cc_[i]; sg = r[:, 0] * -tg[:, 1] + r[:, 1] * tg[:, 0]
    atrib(o, 'crina', np.clip((sg + .045) / .03, 0, 1) * (v[:, 1] > -.12) + np.clip((v[:, 2] - .70) / .03, 0, 1) * ((v[:, 1] > -.40) & (v[:, 1] < -.02) & (v[:, 0] < .02) & (v[:, 0] > -.32) & (v[:, 2] < .88)) * 1.0); atrib(o, 'focinho', np.clip((-v[:, 1] - .60 + .10 * (.5 - v[:, 2])) / .14, 0, 1) ** 1.3 * .92 + np.clip((v[:, 2] - .93) / .06, 0, 1) * .6)
    M = pelagem_m(cor, claro, foc, crina, manchas); o.data.materials.clear(); o.data.materials.append(M); [setattr(p, 'material_index', 0) for p in o.data.polygons]
    f = lambda p: forma(np.asarray(p, float)) if forma else np.asarray(p, float); t0 = arvore(o); olho_ = []
    for s in (-1, 1): h = t0.ray_cast(Vector((s * 1.5, -.383, .652)), Vector((-s, 0, 0))); olho_.append(np.array(h[0]) + [-s * .030, 0, 0])
    if orelha: w = np.clip((v[:, 2] - .84) / .16, 0, 1) * ((v[:, 1] < -.10) & (v[:, 1] > -.30)); v = v + np.stack([0 * w, .16 * w ** 1.5 * (orelha - 1) * .5, w * .18 * orelha], 1)
    if orelha:
        for s in (-1, 1):
            k = np.where((w > .02) & (v[:, 0] * s > 0) & (v[:, 2] > .88))[0]; q = (v[k, 2] - .88) / (v[k, 2].max() - .88); c = np.stack([np.polyval(np.polyfit(q, v[k, i], 2), q) for i in (0, 1)], 1); v[k, :2] = c + (v[k, :2] - c) * (1 + 1.15 * np.sin(np.pi * np.clip(q, 0, 1) ** .8) ** .8)[:, None]
    if orelha: poe_v(o, v)
    if forma: poe_v(o, f(v))
    ol = No('olho'); fr = ol('LayerWeight', 1, Blend=.3); ol = ol.fim(ol('BsdfPrincipled', Base_Color=ol.rampa(fr, (.0, srgb('#0a0504')), (.7, srgb('#3a1c0c'))), Roughness=.10, Coat_Weight=1.0, Coat_Roughness=.05)); [esfera(tuple(f(p[None])[0]), (.041), ol) for p in olho_]
    V, N = verts(o).copy(), normais(o).copy(); mc = pelo_m(crina, cr2, .4); g = np.random.default_rng(3)
    if pelo_: F = tris(o); A = V[F]; ar = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); u = np.empty(len(V), np.float32); o.data.attributes['focinho'].data.foreach_get('value', u); ar = ar * (u[F].max(1) < .25); P, Q = espalha(V, N, F, ar, int(60000 * dens)); pelagem(P, Q, .015, .0007, pelo_m(cor, claro, .35), pent=np.stack([0 * P[:, 0], .75 + 0 * P[:, 0], -.6 + 0 * P[:, 0]], 1), cai_=.95, tufo=0, seg=4)
    if crina_:
        C = curva([(0, a, b) for a, b in CRISTA], 300); n = int(420 * dens); i = g.integers(0, 300, n); R = f(C[i] + np.stack([g.uniform(-.045, .055, n), g.uniform(-.02, .02, n), g.uniform(-.02, .02, n)], 1)); la = np.where(g.random(n) < .80, 1, -1); D = np.stack([la * g.uniform(.6, 1.0, n), g.uniform(-.25, .05, n), g.uniform(.02, .30, n)], 1); fios(R, D, comp * (1 + .15 * np.sin(i / 23)), V, N, mc, .0020, 34, .026, peso=1.7, vento=(0, -.10, 0), ond=.014)
        n = int(80 * dens); R = f(np.array([0, -.235, .855]) + np.stack([g.uniform(-.05, .05, n), g.uniform(-.03, .06, n), g.uniform(-.01, .015, n)], 1)); D = np.stack([g.uniform(-.16, .20, n), -1 + 0 * R[:, 0], g.uniform(.0, .3, n)], 1); fios(R, D, topete, V, N, mc, .0019, 34, .020, peso=.55, vento=(0, -.45, 0), semente=5)
    o['f'] = 1; return o, arvore(o), f
def cabecada(t, f, cor, met, redea=True, testeira=None, cravos=True, larg=.040):
    m = couro_f(cor, esc=2); L = larg; Y = lambda y, z: f(np.array([[0, y, z]]))[0]
    P, N = volta(t, Y(-.565, .45), (0, 1, .55), r=.34); fita(P, N, L, .010, m, True)
    P2, N2 = volta(t, Y(-.27, .56), (0, 1, -.12)); 
    anel_ = []
    for s in (-1, 1):
        A, B = no_lado(t, [f(np.array([[0, y, z]]))[0][1:] for y, z in ((-.655, .375), (-.56, .435), (-.45, .53), (-.33, .69), (-.235, .80))], s); fita(A, B, L * .85, .010, m); [cravo(A[i] + B[i] * .010, .010, met, B[i]) for i in ((14, 30, 46) if cravos else ())]
        p, n = A[0], B[0]; q = np.linspace(0, 2 * np.pi, 40, endpoint=False); e1 = np.cross(n, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(e1, n); tubo(p + n * .016 + (e1 * np.cos(q)[:, None] + e2 * np.sin(q)[:, None]) * .046, .0085, met, 12, True); anel_.append(p + n * .018 - e2 * .03)
        A, B = no_lado(t, [f(np.array([[0, y, z]]))[0][1:] for y, z in ((-.225, .79), (-.16, .66), (-.10, .48), (-.115, .345))], s); fita(A, B, L * .7, .009, m)
        if redea: E = no_lado(t, [f(np.array([[0, y, z]]))[0][1:] for y, z in ((-.12, .16), (.08, .06), (.32, .08), (.50, .16))], s, fora=.03); p = anel_[-1]; C = curva([p, (p + E[0][0]) / 2 + [s * .05, 0, -.09]] + list(E[0][::14]), 90); K = np.gradient(C, axis=0); K = np.cross(K, [0, 0, 1.]); K *= np.sign(K[:, :1] * s); fita(C, K / np.linalg.norm(K, axis=1)[:, None], L * .62, .009, m)
    # testeira
    P, N = volta(t, Y(-.30, .74), (0, .62, 1)); k = P[:, 1] < f(np.array([[0, -.235, 0]]))[0][1]; i = np.argsort(P[k][:, 0]); fita(ndi.gaussian_filter1d(P[k][i], 1.5, axis=0, mode='nearest') + N[k][i] * .004, N[k][i], L * .85, .011, couro_f(testeira, esc=2) if testeira else m)
    for s in (-1, 1): j = np.argmax(P[k][:, 0] * s); p, n = P[k][j], np.array([s, -.25, .1]); cravo(p + n * .012, .032, met, n)
def meio(v, F):
    E = np.sort(np.stack([F, np.roll(F, -1, 1)], -1).reshape(-1, 2), 1); U, i = np.unique(E, axis=0, return_inverse=True); M = i.reshape(-1, 3) + len(v); return np.vstack([v, v[U].mean(1)]), np.concatenate([np.stack([F[:, 0], M[:, 0], M[:, 2]], 1), np.stack([M[:, 0], F[:, 1], M[:, 1]], 1), np.stack([M[:, 2], M[:, 1], F[:, 2]], 1), M])
def casca(o, campo_, fora, mat, esp=.016, vivo=None, r=.007, iters=4, nome='casca', todos=False):
    """Chapa que acompanha o corpo: região campo_ > 0 da malha, afastada."""
    v = verts(o); N = normais(o); F = []; [F.extend([(p[0], p[1], p[2])] + ([(p[0], p[2], p[3])] if len(p) == 4 else [])) for p in (tuple(q.vertices) for q in o.data.polygons)]; F = np.array(F); w = v + N * fora; w = relaxa(w, F, iters)
    for _ in range(2): w, F = meio(w, F)
    w = relaxa(w, F, 6); w, F2 = apara(w, F, campo_); u, i = np.unique(F2 if todos else F2[maior(F2, len(w))], return_inverse=True); w = w[u]; F2 = i.reshape(-1, 3); q = malha_de(w, F2, nome, mat); atrib(q, 'borda', campo_(w)); atrib(q, 'ao', w[:, 1]); Bs = [w[b] for b in beiras(F2)]; q.data.validate(); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; s.offset = 1; aplica(q)
    if vivo: [tubo(ndi.gaussian_filter1d(b, 2, axis=0, mode='wrap')[::3], r, vivo, 8, True) for b in Bs if len(b) > 20]
    return q
def esvai(p, n, larg):
    """Retrato: o corpo some aos poucos atrás do plano (p, n), em vez de acabar num corte."""
    feitos = set(); S().cycles.transparent_max_bounces = 256
    for o in list(S().objects):
        for m in [q for q in getattr(o.data, 'materials', []) if q] if o.data else []:
            if m.name in feitos: continue
            feitos.add(m.name); t = m.node_tree; sai = [q for q in t.nodes if q.type == 'OUTPUT_MATERIAL'][0]; de = sai.inputs['Surface'].links[0].from_socket; N_ = t.nodes.new; co = N_('ShaderNodeTexCoord'); sub = N_('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = p; dot = N_('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = Vector(n).normalized(); mr = N_('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHERSTEP'; mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = larg; tr = N_('ShaderNodeBsdfTransparent'); mx = N_('ShaderNodeMixShader')
            L = t.links.new; L(co.outputs['Object'], sub.inputs[0]); L(sub.outputs[0], dot.inputs[0]); L(dot.outputs['Value'], mr.inputs['Value']); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(de, mx.inputs[2]); L(mx.outputs[0], sai.inputs['Surface'])
def busto(f=lambda p: p): a, b = f(np.array([[0, -.10, -.64], [0, .66, -.10]])); d = (b - a) / np.linalg.norm(b - a); esvai(a, (0, -d[2] * .75, d[1]), .56)
@item('lugar-cavalo')
def _(): o, t, f = cavalo(); cabecada(t, f, '#5a2c14', latao()); busto(f)
@item('cavalo-de-guerra')
def _(): o, t, f = cavalo('#a8a6a4', '#dcdad6', '#3c3634', '#d8d4cc', '#f6f2ea', manchas=.35, comp=.52, topete=.12); cabecada(t, f, '#7a1418', ouro(), testeira='#a01c20'); busto(f)
@item('cavalo-pesado')
def _(): g = lambda p: p * [1.10, 1.02, 1.0]; o, t, f = cavalo('#241e1e', '#463c3a', '#0c0808', '#0e0a0a', '#3a3230', forma=g, comp=.56, topete=.13); cabecada(t, f, '#4a2412', ferro(), larg=.050); busto(f)
@item('ponei')
def _(): g = lambda p: p * [1.12, .90, .86]; o, t, f = cavalo('#b87a3e', '#d8a060', '#4a2c18', '#e8d4a8', '#fff4d8', forma=g, comp=.50, topete=.17, dens=1.15); cabecada(t, f, '#5a2c14', latao()); busto(f)
@item('mula')
def _(): g = lambda p: p * [.96, 1.0, .97]; o, t, f = cavalo('#5e4c3e', '#7a6452', '#c8b49c', '#241a14', '#4a3a2e', forma=g, comp=.13, topete=.10, orelha=1.5); cabecada(t, f, '#4a2612', ferro(), cravos=False); busto(f)
@item('barda')
def _():
    o, t, f = cavalo('#3a2418', '#5a3a26', '#140c08', '#120c0a', '#3a2a20', comp=.17, topete=.01); met = metal_f('#e0a848', .26, sujo='#3a1c08', esc=.35); ac = metal_f('#c2c7d1', .22, gasto=.6, esc=.35); M = globals()
    # testeira de aço com abertura nos olhos e chifre
    chf = lambda v: np.minimum.reduce([v[:, 2] - (.50 - (v[:, 1] + .80) * .02) - 1.1 * np.abs(v[:, 0]) * 0 + .10 * 0, -.215 - v[:, 1], v[:, 1] + .735, .09 + (np.sqrt(((v[:, 1] + .383) / .105) ** 2 + ((v[:, 2] - .652) / .075) ** 2) - 1) * .06 - .09, np.where(v[:, 2] > .86, .88 - v[:, 2], 9)]); casca(o, chf, .022, ac, vivo=met)
    b = np.array(t.ray_cast(Vector((0, -2, .72)), Vector((0, 1, 0)))[0]); d = np.array([0, -.80, .62]); d /= np.linalg.norm(d); T = np.linspace(0, 1, 60); a = T * 26; e1 = np.array([1., 0, 0]); e2 = np.cross(d, e1); cravo(b, .060, met, d); tubo(b + d * (T * .46)[:, None], .030 * (1 - T) + .002, met, 20); tubo(b + d * (T * .44)[:, None] + (e1 * np.cos(a)[:, None] + e2 * np.sin(a)[:, None]) * (.030 * (1 - T))[:, None], .006 * (1 - T * .7), met, 8)
    # lâminas do pescoço
    C = curva([(0, a, b) for a, b in CRISTA], 200)[:, 1:]; A = curva([(0, -.10, .30), (0, -.12, .05), (0, -.12, -.20), (0, -.15, -.45)], 200)[:, 1:]; K = 8
    for k in range(K)[::-1]:
        def cp(v, k=k):
            y, z = v[:, 1], v[:, 2]; q0, q1 = k / K, (k + 1.35) / K; L = lambda q: (np.array([np.interp(q * .92 + .10, np.linspace(0, 1, 200), C[:, i]) for i in (0, 1)]), np.array([np.interp(q * .92, np.linspace(0, 1, 200), A[:, i]) for i in (0, 1)])); d_ = []
            for q in (q0, q1): c0, a0 = L(min(q, 1)); u = a0 - c0; n = np.array([-u[1], u[0]]); n /= np.linalg.norm(n); d_.append((y - c0[0]) * n[0] + (z - c0[1]) * n[1])
            s = np.sign(d_[0].mean() - d_[1].mean()) if 0 else 1; e = np.minimum(d_[0], -d_[1]); e2 = np.minimum(-d_[0], d_[1]); e = e if (e > 0).sum() > (e2 > 0).sum() else e2; return np.minimum(np.minimum(e, y + .055 - .10 * np.clip(-z, 0, 1) - .02), -.035 - acima(v))
        casca(o, cp, .030 + .012 * (K - k) / K * 2, ac, vivo=met, r=.006, iters=10, todos=True)
    cabecada(t, f, '#7a1418', ouro(), redea=True, cravos=False); busto(f)

# ---------------------------------------------------------------- cão
def pelo_tom(*pts):
    """Pelo com a cor escolhida fio a fio (atributo 'tom')."""
    n = No('pelo_tom'); b = n.rampa(n('Attribute', 2, dict(attribute_name='tom')), *[(p, srgb(c)) for p, c in pts]); h = n('HairInfo', 1); r = (n('HairInfo', 0), n.u.outputs['Random'])[1]; b = n.mist(1.0, b, n.rampa(h, (.0, .42), (.5, .95), (1, 1.25)), 'MULTIPLY'); b = n.mist(n.conta('MULTIPLY', r, .4), b, (.02, .012, .008)); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.48, Sheen_Weight=.25))
@item('cao', giro=-38, inc=3)
def _():
    r = .016; cx = [(-.62, .62), (-1.0, .80), (-.85, 1.05)]; X, Y, Z = np.meshgrid(*[np.arange(a, b + r, r) for a, b in cx], indexing='ij'); el, ca = lambda c, q: elipse(X, Y, Z, c, q), lambda a, b, ra, rb: capsula(X, Y, Z, a, b, ra, rb); S_ = np.sign
    h = el((0, .02, .58), (.275, .32, .25)); h = une(h, el((0, -.20, .60), (.19, .20, .165)), .10)
    foc = ca((0, -.24, .46), (0, -.62, .41), .185, .138); foc = une(foc, el((0, -.64, .42), (.142, .14, .112)), .05); mand = ca((0, -.12, .32), (0, -.57, .300), .145, .090)
    h = une(h, foc, .10); h = une(h, mand, .04)
    for s in (-1, 1): h = une(h, el((s * .165, -.02, .42), (.135, .22, .17)), .08); h = une(h, el((s * .105, -.255, .690), (.075, .075, .045)), .05); h = tira(h, el((s * .142, -.335, .595), (.058, .055, .046)), .03); h = une(h, el((s * .062, -.62, .355), (.062, .16, .050)), .03)
    h = une(h, ca((0, .16, .42), (0, .30, -.45), .255, .385), .16); h = une(h, el((0, .02, -.52), (.36, .30, .36)), .2)
    h = tira(h, np.maximum(np.abs(Z - (.352 + .10 * np.clip(-Y - .35, 0, .3) * 0 - .22 * np.abs(X))) - .007, Y + .30), .018); h = np.maximum(h, -(Z + .80)); v, F = pele(np.pad(h, 1, constant_values=.05), [(a - r, b) for a, b in cx], r); v = relaxa(v, F, 4)
    q = v; d_mouth = np.maximum(np.abs(q[:, 2] - (.352 - .22 * np.abs(q[:, 0]))) - .02, q[:, 1] + .28); pre = np.clip(1 - np.abs(d_mouth) / .02, 0, 1)
    n = No('couro_cao'); b = n.mist(n('Attribute', 2, dict(attribute_name='boca')), srgb('#6a4426'), srgb('#0c0807')); M = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.55)); o = malha_de(v, F, 'cao', M); atrib(o, 'boca', (d_mouth < .004) * 1.0 + ((v[:, 1] < -.68) * 1.0)); N = normais(o).copy()
    # nariz, olhos e pálpebras
    nz = No('nariz'); g = nz('TexVoronoi', 0, dict(feature='F1'), Vector=nz.mapa(), Scale=42.); nz = nz.fim(nz('BsdfPrincipled', Base_Color=(.012, .010, .010, 1), Roughness=.28, Normal=nz.relevo(g, .5, .01), Coat_Weight=.5, Coat_Roughness=.2)); r2 = .008; Xn, Yn, Zn = np.meshgrid(np.arange(-.13, .13, r2), np.arange(-.90, -.66, r2), np.arange(.38, .58, r2), indexing='ij'); k = elipse(Xn, Yn, Zn, (0, -.765, .485), (.078, .055, .052)); k = une(k, elipse(Xn, Yn, Zn, (0, -.775, .445), (.034, .04, .05)), .03)
    for s in (-1, 1): k = tira(k, elipse(Xn, Yn, Zn, (s * .040, -.822, .474), (.019, .03, .017)), .012); k = tira(k, capsula(Xn, Yn, Zn, (s * .048, -.815, .470), (s * .084, -.775, .458), .007), .008)
    k = tira(k, capsula(Xn, Yn, Zn, (0, -.835, .47), (0, -.825, .39), .005), .006); vn, Fn = pele(k, [(-.13, 0), (-.90, 0), (.38, 0)], r2); malha_de(relaxa(vn, Fn, 2), Fn, 'nariz', nz)
    ol = No('olho'); co = ol('TexCoord', 3); 
    for s in (-1, 1):
        c = np.array([s * .138, -.325, .597]); d = np.array([s * .50, -1, .06]); d /= np.linalg.norm(d); e = esfera((0, 0, 0), .046, liso('#4a2408', .06, coat=1.0)); e.location = c; p = esfera((0, 0, 0), .031, liso('#050303', .05, coat=1.0)); p.location = c + d * .019
        a = np.linspace(0, 2 * np.pi, 40, endpoint=False); u = np.cross(d, [0, 0, 1.]); u /= np.linalg.norm(u); w = np.cross(u, d); tubo(c + d * .022 + u * (np.cos(a) * .043)[:, None] + w * (np.sin(a) * .029 - .004 * np.cos(a) * s)[:, None] - d * (.018 * np.cos(a) ** 2)[:, None], .009, liso('#0d0806', .45), 12, True)
    # orelhas em pé
    OP, ON, OT = [], [], []
    for s in (-1, 1):
        b = np.array([s * .185, .03, .74]); t_ = b + np.array([s * .095, -.03, .33]); ax = t_ - b; L = np.linalg.norm(ax); ax /= L; fr = np.array([s * .42, -1, 0]); fr -= ax * (fr @ ax); fr /= np.linalg.norm(fr); la = np.cross(ax, fr); G = []
        for t in np.linspace(-.18, 1, 26): w = .125 * (np.clip(1 - max(t, 0) ** 1.9, 0, 1) ** .72) * (1 + .10 * math.sin(max(t, 0) * 3)) + .002; f = np.linspace(-1, 1, 25); G.append(b + ax * t * L + la * (w * np.sin(f * 1.45))[:, None] + fr * (w * .62 * (1 - np.cos(f * 1.45)) - .03 * t)[:, None])
        G = np.array(G); q = loft(G, liso('#5a3a2e', .6), fecha=False, tampas=False, ang=80); m = q.modifiers.new('s', 'SOLIDIFY'); m.thickness = .010; aplica(q); V = G.reshape(-1, 3); g = np.random.default_rng(6 + s); i = g.integers(0, 25, 7000); j = g.integers(0, 24, 7000); a_, b_ = g.random((2, 7000)); P = G[i, j] * (1 - a_)[:, None] * (1 - b_)[:, None] + G[i, j + 1] * (1 - a_)[:, None] * b_[:, None] + G[i + 1, j] * a_[:, None] * (1 - b_)[:, None] + G[i + 1, j + 1] * (a_ * b_)[:, None]; T1 = G[i, j + 1] - G[i, j]; T2 = G[i + 1, j] - G[i, j]; K = np.cross(T1, T2); K /= np.maximum(np.linalg.norm(K, axis=1), 1e-9)[:, None]; K *= np.sign((K @ -fr))[:, None]; OP += [P + K * .006, G[i[:2600], np.where(g.random(2600) < .5, 1, 23)]]; ON += [K, np.tile(fr, (2600, 1))]; OT += [np.full(7000, .10), np.full(2600, .75)]
    # pelo: comprimento, direção e cor por região
    A = v[F]; ar = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); c = A.mean(1); no_ = np.zeros(len(F), bool)
    for s in (-1, 1): no_ |= np.linalg.norm((c - [s * .140, -.345, .595]) / [.052, .06, .034], axis=1) < 1
    no_ |= (np.linalg.norm((c - [0, -.785, .47]) / [.085, .07, .065], axis=1) < 1); bo = np.maximum(np.abs(c[:, 2] - (.352 - .22 * np.abs(c[:, 0]))) - .012, c[:, 1] + .31) < 0; ar = ar * ~no_ * ~bo; ar *= np.where(c[:, 1] < -.2, 2.2, 1.0) * np.where(c[:, 2] < -.05, 1.25, 1); P, Q = espalha(v, N, F, ar, 150000); y, z, x = P[:, 1], P[:, 2], np.abs(P[:, 0]); s01 = lambda q, a, b: np.clip((q - a) / (b - a), 0, 1)
    comp = .022 + .045 * s01(y, -.42, -.05) + .085 * s01(z, .40, .10) * s01(y, -.30, -.02) + .06 * s01(x, .17, .27) * s01(z, .62, .40) * s01(y, -.2, .05) + .035 * s01(z, 0, -.4); D = P - np.array([0, -.80, .50]); D /= np.linalg.norm(D, axis=1)[:, None]; D = D + np.array([0, .25, -1.5]) * s01(z, .52, .20)[:, None] + np.array([0, .7, .1]) * s01(z, .6, .75)[:, None]
    # manto preto, castanho e creme
    g = np.random.default_rng(9); pr = s01(z, .50, .70) * s01(y, -.42, -.20) * (1 - .75 * np.exp(-((x - .115) / .05) ** 2 - ((y + .27) / .07) ** 2)); pr = np.maximum(pr, s01(y, .10, .28) * s01(z, -.65, -.2)); pr = np.maximum(pr, .95 * s01(-y, .42, .62) * s01(z, .33, .42)); pr = np.maximum(pr, np.exp(-((x - .14) / .06) ** 2 - ((y + .32) / .08) ** 2 - ((z - .60) / .055) ** 2)); cr = s01(z, .40, .20) * s01(y, .12, -.10) * s01(x, .30, .12); tom = np.clip(.52 - .50 * pr + .42 * cr * (1 - pr) + g.normal(0, .07, len(P)), 0, 1)
    fio = pelo_tom((.05, '#17110e'), (.28, '#3a2416'), (.52, '#9a6230'), (.75, '#c89a5e'), (1, '#e6d2ac')); a = pelagem(P, Q, comp, .0017, fio, pent=D, cai_=.80, tufo=.38, seg=6, var=.35); a.data.attributes.new('tom', 'FLOAT', 'CURVE').data.foreach_set('value', tom.astype(np.float32))
    OP, ON, OT = np.vstack(OP), np.vstack(ON), np.concatenate(OT); a = pelagem(OP, ON, .034, .0015, fio, pent=np.stack([OP[:, 0] * .4, 0 * OP[:, 0], 1 + 0 * OP[:, 0]], 1), cai_=.86, tufo=.2, seg=5); a.data.attributes.new('tom', 'FLOAT', 'CURVE').data.foreach_set('value', (OT + g.normal(0, .06, len(OT))).clip(0, 1).astype(np.float32))
    # coleira com tachas e medalha
    t = arvore(o); P, K = volta(t, (0, .20, .02), (0, -.42, 1), m=140, fora=.095); co = couro_f('#6e1c1c', esc=2); fita(P, K, .120, .026, co, True); fe = metal_f('#c9ccd4', .22, esc=.3)
    for i in range(0, 140, 10): cravo(P[i] + K[i] * .024, .024, fe, K[i]) if (i % 20) and True else poe_em(torno([(0, 0), (.026, 0), (.020, .020), (0, .085)], fe, 18, ang=50), P[i] + K[i] * .024, K[i])
    i = np.argmin(P[:, 1]); p = P[i] + K[i] * .035 + [0, 0, -.055]; a = np.linspace(0, 2 * np.pi, 40, endpoint=False); tubo(p + np.stack([.030 * np.cos(a), 0 * a, .030 * np.sin(a) - .012], 1), .006, ouro(), 10, True); m = torno([(0, -.008), (.055, -.008), (.060, 0), (.055, .008), (0, .008)], ouro(), 40, ang=40); poe_em(m, p + [0, -.012, -.095], np.array([0, -1, .15])); esvai((0, 0, -.80), (0, 0, 1), .42)
def poe_em(o, p, n): o.data.transform(Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(Vector(n)).to_matrix().to_4x4()); return o
