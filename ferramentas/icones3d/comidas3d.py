"""Comidas (segunda geração): pão, queijo, assado e carne esculpidos em volume; frutas e louças CC0 da Poly Haven."""
from pano3d import *
from pecas import *
from mundanos import aduelas, espuma as _esp
I = {}
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def cena(): return set(bpy.context.scene.objects)
def move(antes, pos=(0, 0, 0), rot=(0, 0, 0), esc=1.0):
    """Leva tudo que foi criado depois de 'antes'."""
    bpy.context.view_layer.update(); M = Matrix.Translation(Vector(pos)) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Scale(esc, 4); L = [o for o in bpy.context.scene.objects if o not in antes and o.type in ('MESH', 'CURVES')]
    for o in L: o.matrix_world = M @ o.matrix_world
    return L
def fruta(id, tam, pos, rot=(0, 0, 0), so=None):
    a = cena(); L = modelo(id); 
    if so is not None: [bpy.data.objects.remove(o) for i, o in enumerate(L) if i != so]; L = [o for o in bpy.context.scene.objects if o not in a]
    encaixa(L, tam); return move(a, pos, rot)
def volume(f, cx, res, mat, suave=2, nome='v'):
    e = [np.arange(a - res, b + 2 * res, res) for a, b in cx]; X, Y, Z = np.meshgrid(*e, indexing='ij'); g = f(X, Y, Z); g[[0, -1]] = g[:, [0, -1]] = 9; g[:, :, [0, -1]] = 9; v, F = pele(g, [(q[0], 0) for q in e], res); return malha_de(relaxa(v, F, suave) if suave else v, F, nome, mat)
def nz(X, Y, Z, f, s=0):
    """Ruído suave barato (soma de senos)."""
    r = 0
    for k, (a, b, c, w) in enumerate(((1, .7, .4, 1), (-.5, 1.1, .8, .8), (.6, -.9, 1.2, .7), (1.9, 1.3, -1.1, .45), (-1.6, 2.1, 1.7, .35))): r = r + w * np.sin(f * (a * X + b * Y + c * Z) + k * 2.1 + s)
    return r / 2.2
def crosta(cla='#d9a050', med='#a8601e', esc_='#4a1e08', farinha=.55, attr=True):
    """Casca de pão: dourada onde abriu, tostada no alto, com farinha."""
    n = No('crosta'); v = n.mapa(); g = n.ruido(3.2, 8, .6, v); f = n.ruido(22, 6, .3, v); z = n('SeparateXYZ', 2, Vector=n('NewGeometry', 1)); t = n.conta('ADD', n.conta('MULTIPLY', z, .34), n.conta('MULTIPLY', g, .75)); b = n.rampa(t, (.18, srgb(cla)), (.42, srgb(med)), (.66, srgb(esc_)))
    if attr: b = n.mist(n('Attribute', 2, dict(attribute_name='abre')), b, n.rampa(f, (.35, srgb('#c98a40')), (.65, srgb('#f0d49a'))))
    p = n.conta('MULTIPLY', n.rampa(n.ruido(7, 8, 1.2, v), (.50, 0.0), (.66, 1.0)), n.rampa(z, (.35, 0.0), (.9, farinha))); b = n.mist(p, b, srgb('#f4ead4')); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.25), (.2, 1.0), (.9, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .75), b, srgb('#3a1404')); fo = n.det('clay_plaster', .9, qual='alt'); h = f if fo is None else n.conta('ADD', n.conta('MULTIPLY', f, .5), n.conta('MULTIPLY', fo, .8))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.62, Subsurface_Weight=.12, Subsurface_Radius=(.1, .05, .02), Subsurface_Scale=.3, Normal=n.relevo(h, .5, .03)))
def miolo(): n = No('miolo'); v = n.mapa(); a = n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=13.); a2 = n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=30.); h = n.conta('ADD', a, n.conta('MULTIPLY', a2, .5)); b = n.rampa(h, (.10, srgb('#a87838')), (.32, srgb('#ecd6a4')), (.6, srgb('#f8ecce'))); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.85, Subsurface_Weight=.3, Subsurface_Radius=(.1, .07, .04), Subsurface_Scale=.4, Normal=n.relevo(h, .9, .05)))
def pao_f(L=1.15, W=.56, H=.50, cortes=(-.62, -.20, .22, .64), corta_x=None, res=.020, farinha=.55, inclina_=.42):
    f0 = lambda X, Y, Z: (np.sqrt((np.abs(X) / L) ** 2.5 + (np.abs(Y) / W) ** 2.2 + (np.abs(np.where(Z > 0, Z, Z * 1.55)) / H) ** 2.2) - 1) * min(L, W, H) * .85
    def f(X, Y, Z):
        d = f0(X, Y, Z) + .012 * nz(X, Y, Z, 7) + .006 * nz(X, Y, Z, 19, 2)
        for c in cortes: u = X - c * L - inclina_ * Y; la = np.clip(1 - (np.abs(Y) / (W * .80)) ** 2, 0, 1) * (Z > 0); d = d + la * (.050 * np.exp(-(u / .070) ** 2) - .020 * np.exp(-((u - .115) / .055) ** 2) - .010 * np.exp(-((u + .11) / .05) ** 2))
        d = np.maximum(d, -Z - H * .50 + .03 * nz(X, Y, 0, 5)); return d if corta_x is None else np.maximum(d, X - corta_x)
    o = volume(f, ((-L * 1.08, L * 1.08), (-W * 1.1, W * 1.1), (-H, H * 1.12)), res, crosta(farinha=farinha)); v = verts(o); a = np.zeros(len(v))
    for c in cortes: u = v[:, 0] - c * L - inclina_ * v[:, 1]; a = np.maximum(a, np.exp(-(u / .058) ** 4) * (np.abs(v[:, 1]) < W * .72) * (v[:, 2] > .02))
    o.data.attributes.new('abre', 'FLOAT', 'POINT').data.foreach_set('value', a.astype(np.float32))
    if corta_x is not None: o.data.materials.append(miolo()); ce = np.array([p.normal[0] > .97 and p.center[0] > corta_x - .02 for p in o.data.polygons]); ce2 = np.array([(f0(*p.center) < -.030) for p in o.data.polygons]); o.data.polygons.foreach_set('material_index', (ce & ce2).astype(np.int32))
    return o
def tabua(l, w, h=.07, pos=(0, 0, 0), rot=(0, 0, 0), cor='#7a4a26'):
    a = cena(); o = caixa((0, 0, 0), (l, w, h), madeira(cor, '#3a1c0a', 1.0, eixo='x'), .03); return move(a, pos, rot)
@item('pao', giro=-38, inc=24)
def _():
    pao_f(corta_x=.55); a = cena(); f = pao_f(1.15, .56, .50, cortes=(), corta_x=.09, res=.022); v = verts(f); import bmesh
    bm = bmesh.new(); bm.from_mesh(f.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(-.02, 0, 0), plane_no=(-1, 0, 0), clear_outer=True); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(f.data); bm.free(); move(a, (1.02, -.02, -.14), (0, -62, 6)); a = cena(); f = pao_f(1.15, .56, .50, cortes=(), corta_x=.09, res=.022); v = verts(f); bm = bmesh.new(); bm.from_mesh(f.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(-.02, 0, 0), plane_no=(-1, 0, 0), clear_outer=True); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(f.data); bm.free(); move(a, (1.34, -.06, -.18), (0, -78, -4)); a = cena(); tabua(3.1, 1.45, .10, (.28, 0, -.32))
def queijo_m(cor='#f0c040', cla='#f8dc84'): n = No('queijo'); v = n.mapa(); g = n.ruido(4, 7, .5, v); f = n.ruido(30, 5, 0, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.18), (.2, 1.0), (.9, 0.0)); b = n.rampa(g, (.35, srgb(cor)), (.7, srgb(cla))); b = n.mist(n.conta('MULTIPLY', ao, .7), b, srgb('#8a5208')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.42, Subsurface_Weight=.45, Subsurface_Radius=(.3, .18, .05), Subsurface_Scale=.35, Normal=n.relevo(n.conta('ADD', g, n.conta('MULTIPLY', f, .4)), .35, .025)))
def casca_m(cor='#8a3a14', esc_='#3c1406'): n = No('casca_q'); v = n.mapa(); g = n.ruido(3, 8, .7, v); f = n.ruido(18, 6, .5, v); b = n.rampa(g, (.3, srgb(esc_)), (.55, srgb(cor)), (.8, tuple(min(1, x * 1.9 + .02) for x in srgb(cor)))); p = n.rampa(n.ruido(6, 8, 1.5, v), (.58, 0.0), (.72, .45)); b = n.mist(p, b, srgb('#e0cfa8')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.55, Coat_Weight=.15, Normal=n.relevo(n.conta('ADD', g, n.conta('MULTIPLY', f, .5)), .6, .03)))
def queijo_f(R=1.0, h=.30, a0=-.95, a1=-.28, res=.022, buracos=26, sem=3, so_cunha=False):
    """Roda com uma fatia tirada (ou só a fatia), com olhos de verdade na massa."""
    g = np.random.default_rng(sem); t = g.uniform(a0 if so_cunha else 0, a1 if so_cunha else 6.28, buracos); q = np.sqrt(g.uniform(.05, .82, buracos)) * R; B = np.stack([q * np.cos(t), q * np.sin(t), g.uniform(-h * .75, h * .75, buracos), g.uniform(.035, .105, buracos) * R ** .5], 1)
    for a in (a0, a1): k = 7; q = np.linspace(.25, .85, k) * R; B = np.vstack([B, np.stack([q * math.cos(a), q * math.sin(a), g.uniform(-h * .6, h * .6, k), g.uniform(.045, .10, k) * R ** .5], 1)])
    def f(X, Y, Z):
        r = np.hypot(X, Y); d = np.maximum(r - R + .05 * (np.abs(Z) / h) ** 6, np.abs(Z) - h + .03 * (r / R) ** 8); d = d + .008 * nz(X, Y, Z, 8); n0, n1 = X * math.sin(a0) - Y * math.cos(a0), -X * math.sin(a1) + Y * math.cos(a1); cu = np.maximum(n0, n1); d = np.maximum(d, cu if so_cunha else -cu)
        for x, y, z, k in B: d = tira(d, np.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) - k, .012)
        return d
    o = volume(f, ((-R * 1.03, R * 1.03),) * 2 + ((-h * 1.1, h * 1.1),), res, queijo_m(), 1); o.data.materials.append(casca_m()); c = np.array([p.center for p in o.data.polygons]); N = np.array([p.normal for p in o.data.polygons]); r = np.hypot(c[:, 0], c[:, 1]); cs = ((r > R - .055) | (np.abs(c[:, 2]) > h - .035)); o.data.polygons.foreach_set('material_index', cs.astype(np.int32)); return o
@item('queijo', giro=8, inc=30)
def _(): queijo_f(); a = cena(); queijo_f(so_cunha=True, buracos=9); move(a, (.62, -.72, -.02), (0, 0, 14)); tabua(2.7, 2.35, .09, (.1, -.12, -.36))
def carne_m(gord=.5): n = No('carne'); v = n.mapa((1, 1, 1)); g = n.ruido(2.6, 9, 2.2, v, .62); fi = n.ruido(3, 6, .6, n.mapa((14, 3, 14))); b = n.rampa(g, (.30, srgb('#5e0c0c')), (.50, srgb('#a82420')), (.60, srgb('#c2463a')), (.645, srgb('#f2d2bc')), (.70, srgb('#b8382e'))); b = n.mist(n.conta('MULTIPLY', fi, .4), b, srgb('#6a1010')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.26, Coat_Weight=.55, Coat_Roughness=.12, Subsurface_Weight=.25, Subsurface_Radius=(.3, .06, .04), Subsurface_Scale=.3, Normal=n.relevo(n.conta('ADD', fi, g), .35, .025)))
def gordura(): n = No('gordura'); v = n.mapa(); g = n.ruido(4, 7, .8, v); b = n.rampa(g, (.3, srgb('#b87848')), (.55, srgb('#dcb888')), (.8, srgb('#ecd4a8'))); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.35, Coat_Weight=.35, Subsurface_Weight=.5, Subsurface_Radius=(.3, .2, .12), Subsurface_Scale=.35, Normal=n.relevo(g, .3, .03)))
def osso_c(): return osso('#efe2c4', '#8a4a34', .38)
def corte_m():
    """Carne crua cortada: músculo com fibra e veios de gordura; o atributo 'gord' (0 a 1) vira gordura."""
    n = No('corte'); v = n.mapa(); a = n('Attribute', 2, dict(attribute_name='gord')); g = n.ruido(2.2, 6, .8, v); fi = n.ruido(3, 7, .8, n.mapa((20, 5, 5))); m = n.ruido(3.4, 9, 2.6, v, .60); ve = n.rampa(n.conta('ABSOLUTE', n.conta('SUBTRACT', m, .5)), (.004, 1.0), (.022, 0.0)); ve = n.conta('MULTIPLY', ve, n.rampa(n.ruido(1.7, 4, .4, v), (.47, 0.0), (.60, .85)))
    b = n.rampa(g, (.28, srgb('#560206')), (.50, srgb('#9c080e')), (.76, srgb('#c41a18'))); b = n.mist(n.conta('MULTIPLY', n.rampa(fi, (.45, 0.0), (.7, 1.0)), .38), b, srgb('#5a080c')); gc = n.rampa(n.ruido(5, 7, .8, v), (.28, srgb('#b85a48')), (.48, srgb('#dca188')), (.80, srgb('#f0d0b4'))); k = n.conta('ADD', n.rampa(n.conta('ADD', a, n.conta('MULTIPLY', n.conta('SUBTRACT', n.ruido(9, 6, .6, v), .5), .7)), (.38, 0.0), (.70, .95)), ve, prende=True); b = n.mist(k, b, gc)
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.27, Coat_Weight=.35, Coat_Roughness=.16, Specular_IOR_Level=.35, Subsurface_Weight=.22, Subsurface_Radius=(.3, .05, .03), Subsurface_Scale=.20, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', fi, .8), n.conta('MULTIPLY', k, .5)), .40, .022)))
def corte(d, h, capa=.05, veios=(), ossos=(), res=.014, seed=0, mole=.06, nivel=1.0, lados=.42):
    """Peça de carne: contorno SVG, altura, capa de gordura em volta, veios (linhas com largura) e ossos redondos (x, y, raio)."""
    pol = Polygon(traco(d)[0]); (x0, y0, x1, y1) = pol.bounds; x, y, z = np.arange(x0 - .06, x1 + .07, res), np.arange(y0 - .06, y1 + .07, res), np.arange(-.04, h + .08, res); X, Y = np.meshgrid(x, y, indexing='ij'); P = shapely.points(X, Y); q = shapely.distance(P, pol.boundary); A = np.where(shapely.contains_xy(pol, X, Y), -q, q); L = [(shapely.distance(P, shapely.LineString(curva([(a, b, 0) for a, b in c], 40)[:, :2])), w) for c, w in veios]; X3, Y3, Z3 = X[..., None], Y[..., None], z[None, None]
    A3 = A[..., None] + .016 * nz(X3, Y3, Z3, 7, seed) + .030 * ((Z3 / h - .5) ** 2) - .004; topo_ = h + .022 * nz(X3, Y3, 0 * Z3, 5, seed + 1); D = np.sqrt(np.maximum(A3 + mole, 0) ** 2 + np.maximum(np.abs(Z3 - topo_ / 2) - topo_ / 2 + mole, 0) ** 2) - mole; D = np.where((A3 + mole < 0) & (np.abs(Z3 - topo_ / 2) - topo_ / 2 + mole < 0), np.maximum(A3, np.abs(Z3 - topo_ / 2) - topo_ / 2), D)
    for d_, w in L: D = D + (.014 * np.exp(-(d_ / (w * .9 + .01)) ** 2))[..., None] * (Z3 > h * .4)
    g = np.pad(D, 1, constant_values=9.); v, F = pele(g, [(x[0] - res, 0), (y[0] - res, 0), (z[0] - res, 0)], res); v = relaxa(v, F, 2); o = malha_de(v, F, 'corte', corte_m()); em = lambda M: ndi.map_coordinates(M, [(v[:, 0] - x[0]) / res, (v[:, 1] - y[0]) / res], order=1, mode='nearest'); r = nz(v[:, 0], v[:, 1], v[:, 2], 11, seed); r2 = nz(v[:, 0], v[:, 1], v[:, 2], 26, seed + 3); s_ = lambda t: np.clip(t, 0, 1); a = em(A)
    G = s_(.5 + (a + capa * (1 + .55 * r + .25 * r2)) / .016 * .5) * nivel; G = np.where((v[:, 2] < h * .82) & (a > -.03), s_(lados + .7 * r + .3 * r2), G)
    for d_, w in L: G = np.maximum(G, s_(.5 + (w * (1 + .6 * r + .35 * r2) - em(d_)) / .016 * .5) * (v[:, 2] > h * .5))
    for ox, oy, rr in ossos: G = np.maximum(G, s_(.5 + (rr * 1.22 * (1 + .1 * r) - np.hypot(v[:, 0] - ox, v[:, 1] - oy)) / .02 * .5))
    o.data.attributes.new('gord', 'FLOAT', 'POINT').data.foreach_set('value', G.astype(np.float32))
    for ox, oy, rr in ossos: move_o = torno([(rr * .52, h * .3), (rr, h * .3), (rr * 1.0, h + .012), (rr * .92, h + .030), (rr * .66, h + .030), (rr * .54, h + .010)], osso_c(), 40, tampas=False); poe(move_o, (ox, oy, 0)); t = torno([(0, h * .3), (rr * .60, h * .3), (rr * .58, h + .012), (rr * .3, h + .022), (0, h + .02)], liso('#e8c0a0', .35, coat=.4), 30); poe(t, (ox, oy, 0))
    return o
def salvia(pos, giro, n=7, esc=1.0, cor='#6a8a4c', inc=(0, 0)):
    """Galho de folhas largas."""
    a = cena(); f = folha_h(cor); g = np.random.default_rng(int(abs(giro)) + 3); c = curva([(0, 0, 0), (.25, .03, .06), (.5, -.02, .04)], 30); tubo(c, .012, f, 8)
    for i in range(n):
        p = c[min(29, int(i * 29 / (n - 1)))]; an = (1 if i % 2 else -1) * g.uniform(.5, 1.1) * (1 - i / n * .8); L = g.uniform(.24, .34); w = L * .23; u = np.linspace(0, 1, 18); s = np.linspace(-1, 1, 9); d = np.array([math.cos(an), math.sin(an), 0]); b = np.array([-d[1], d[0], 0]); W = w * np.sin(np.pi * np.clip(u, .02, .99) ** .72) ** .8; G = [p + d * L * q + b * (s * W[k])[:, None] + np.array([0, 0, 1]) * (.05 + .16 * L * math.sin(q * 2.6) + .16 * np.abs(s) * W[k] + .012 * np.sin(s * 5 + q * 9))[:, None] for k, q in enumerate(u)]; q_ = loft(np.array(G), f, fecha=False, tampas=False, ang=80); m_ = q_.modifiers.new('s', 'SOLIDIFY'); m_.thickness = .008; aplica(q_)
    return move(a, pos, (inc[0], inc[1], giro), esc)
def folha_h(cor): n = No('folha_h'); g = n.ruido(8, 6, .5, n.mapa()); c = srgb(cor); return n.fim(n('BsdfPrincipled', Base_Color=n.rampa(g, (.3, tuple(x * .45 for x in c)), (.7, tuple(min(1, x * 1.25) for x in c))), Roughness=.55, Subsurface_Weight=.2, Subsurface_Radius=(.05, .1, .02), Subsurface_Scale=.2, Normal=n.relevo(g, .4, .02)))
@item('carne', giro=36, inc=50)
def _():
    # tábua com cabo e furo, e as peças de carne fresca em cima
    m = madeira('#8a5228', '#3a1c0a', 1.0, eixo='x'); tb = Polygon(traco('M-1.40,-.98 L1.40,-.98 Q1.52,-.98 1.52,-.86 L1.52,-.34 Q1.56,-.22 1.72,-.21 L2.02,-.20 Q2.22,-.18 2.22,0 Q2.22,.18 2.02,.20 L1.72,.21 Q1.56,.22 1.52,.34 L1.52,.86 Q1.52,.98 1.40,.98 L-1.40,.98 Q-1.52,.98 -1.52,.86 L-1.52,-.86 Q-1.52,-.98 -1.40,-.98Z')[0]); 
    B = np.array(shapely.segmentize(tb.exterior, .03).coords)[:-1]; ring = lambda k, z: (lambda q: np.stack([q[:, 0], q[:, 1], 0 * q[:, 0] + z], 1))(B * (1 - k * np.array([.66, 1.0]))); loft(np.array([ring(.03, -.20), ring(.0, -.17), ring(.0, -.035), ring(.012, -.012), ring(.03, 0)]), m, ang=40); f = torno([(0, -.03), (.055, -.03), (.055, .004), (0, .004)], liso('#1a0c05', .9), 24); poe(f, (2.04, 0, 0)); poe(torno([(.052, -.02), (.052, .003), (.070, .008), (.078, .001)], m, 30, tampas=False), (2.04, 0, 0))
    def poe_c(d, h, pos, rot, **k): a = cena(); corte(d, h, **k); move(a, pos, rot)
    # bife grande com capa e veios
    poe_c('M-.60,-.06 C-.60,.28 -.30,.46 .02,.42 C.34,.40 .62,.24 .60,-.04 C.58,-.32 .26,-.44 -.04,-.40 C-.36,-.38 -.60,-.30 -.60,-.06Z', .24, (.66, -.38, .0), (0, 0, 24), capa=.050, veios=((((-.45, .10), (-.15, .06), (.10, .16), (.42, .12)), .018), (((-.10, .06), (.0, -.14), (.16, -.30)), .014)), seed=2)
    poe_c('M-.60,-.06 C-.60,.28 -.30,.46 .02,.42 C.34,.40 .62,.24 .60,-.04 C.58,-.32 .26,-.44 -.04,-.40 C-.36,-.38 -.60,-.30 -.60,-.06Z', .22, (1.02, -.16, .13), (8, -12, 40), capa=.036, veios=((((-.3, -.2), (.0, .0), (.3, .16)), .014),), seed=9)
    # ossobuco de pé, encostado
    poe_c('M-.46,.02 C-.48,.34 -.20,.50 .06,.46 C.36,.42 .52,.20 .46,-.08 C.42,-.36 .14,-.48 -.12,-.44 C-.36,-.40 -.46,-.22 -.46,.02Z', .34, (-.42, .28, .05), (22, 0, 10), capa=.050, veios=((((-.42, .16), (-.14, .22), (.02, .44)), .020), (((.10, -.12), (.30, -.18), (.44, -.02)), .018), (((-.12, -.16), (-.16, -.30), (-.10, -.42)), .018)), ossos=((-.02, .02, .150),), seed=4)
    # lombo rosado e filé alto atrás
    poe_c('M-.40,0 C-.40,.26 -.20,.38 .02,.36 C.26,.34 .42,.18 .40,-.04 C.36,-.28 .16,-.36 -.06,-.34 C-.28,-.32 -.40,-.20 -.40,0Z', .44, (.50, .46, .0), (0, 0, 0), capa=.070, veios=((((-.3, .05), (.0, -.05), (.3, .02)), .016),), seed=6, lados=.70)
    poe_c('M-.26,0 C-.26,.20 -.12,.28 .04,.26 C.20,.24 .28,.12 .26,-.04 C.24,-.20 .10,-.26 -.04,-.24 C-.18,-.22 -.26,-.14 -.26,0Z', .34, (1.22, .40, .0), (0, 0, 40), capa=.012, seed=8, lados=.12)
    # costela em cubos com osso
    for p, r, s in (((-.12, -.76, 0), 10, 1), ((-.78, -.56, 0), -12, 5)): poe_c('M-.28,-.19 L.26,-.21 Q.30,-.21 .30,-.16 L.29,.18 Q.28,.22 .24,.22 L-.25,.21 Q-.30,.20 -.30,.16 L-.31,-.15 Q-.31,-.19 -.28,-.19Z', .36, p, (0, 0, r), capa=.040, veios=((((-.30, .02), (-.05, .05), (.10, -.02), (.30, .04)), .026), (((.08, -.0), (.05, -.12), (.10, -.21)), .018)), ossos=((-.16, -.09, .062),), seed=s, lados=.45)
    # dois pernis pequenos com o osso à mostra
    for p, r, s in (((-1.20, .02, .22), -74, 0), ((-.98, .50, .22), -66, 4)):
        a = cena(); F_ = lambda X, Y, Z: np.maximum(np.hypot(Y, Z) - (.205 + .035 * np.sin(X * 3.4 + 1) + .016 * np.sin(X * 17 + 2 * np.sin(np.arctan2(Z, Y) * 2 + s)) + .012 * nz(X, Y, Z, 8, s)), np.abs(X) - .40 + .3 * np.hypot(Y, Z) ** 2); o = volume(F_, ((-.48, .48), (-.32, .32), (-.32, .32)), .016, corte_m(), 2); v = verts(o); an = np.arctan2(v[:, 2], v[:, 1]); w = np.sin(v[:, 0] * 17 + 2 * np.sin(an * 2 + s)); G = np.clip(.5 + 1.1 * w + .45 * nz(v[:, 0], v[:, 1], v[:, 2], 9, s), 0, .95); G = np.where(np.abs(v[:, 0]) > .345, np.clip(.2 + .8 * (np.hypot(v[:, 1], v[:, 2]) > .165), 0, 1), G); o.data.attributes.new('gord', 'FLOAT', 'POINT').data.foreach_set('value', G.astype(np.float32))
        for q in (-1, 1): b = torno([(.050, .30), (.098, .30), (.104, .400), (.090, .425), (.062, .420), (.050, .39)], osso_c(), 30, tampas=False); b2 = torno([(0, .33), (.056, .33), (.052, .392), (0, .398)], liso('#8a3a2a', .4, coat=.4), 24); [x.data.transform(Euler((0, math.radians(90 * q), 0)).to_matrix().to_4x4()) for x in (b, b2)]
        move(a, p, (0, 0, r), 1.12)
    # tigela de pimenta e ervas
    a = cena(); torno([(0, .0), (.16, .0), (.27, .10), (.30, .20), (.285, .215), (.265, .20), (.23, .11), (.14, .05), (0, .045)], madeira('#7a4422', '#2e1408', 1.4), 50, suave=3); g = np.random.default_rng(5); ms = [liso(c, .5) for c in ('#7a1c16', '#a83226', '#1c1512', '#c8b48c', '#3a2018')]; torno([(0, .17), (.25, .165), (.24, .12), (0, .12)], ms[2], 30)
    for i in range(130): r_, t = .235 * math.sqrt(g.random()), g.random() * 6.283; poe(esfera((0, 0, 0), g.uniform(.020, .027), ms[g.integers(5)], 10), (r_ * math.cos(t), r_ * math.sin(t), .185 + .03 * (1 - r_ / .24) + g.uniform(0, .02)))
    move(a, (-.06, .84, .0), (0, 0, 0), 1.15); salvia((.02, -.28, .20), 200, 7, 1.0); salvia((1.00, .74, .10), 30, 8, 1.15, '#4a7a34'); salvia((.42, .92, .10), 150, 7, 1.0, '#4a7a34'); ramo((-.66, .84, .06), 160, esc=1.25); ramo((-.72, .74, .10), 190, esc=1.1); ramo((.22, .36, .475), 24, esc=.95); ramo((-1.10, -.76, .03), 20, esc=.9); ramo((.98, -.80, .03), -14, esc=.8)
    for x, y in ((.55, -.88), (.66, -.93), (-.30, -.90), (1.30, -.62), (-1.36, -.52)): poe(esfera((0, 0, 0), .025, ms[g.integers(5)], 10), (x, y, .022))
def ramo(pos, giro=0, n=9, esc=1.0):
    """Alecrim/salsa: galhinho com folhas."""
    a = cena(); f = liso('#3f6a24', .6); g = np.random.default_rng(4); c = curva([(0, 0, 0), (.3, .04, .05), (.62, -.03, .03)], 40); tubo(c, .012, liso('#6a4a24', .7), 8)
    for i in range(4, 40, 1): p = c[i]; d = np.array([.6, g.uniform(-1, 1), g.uniform(-.2, .9)]); d /= np.linalg.norm(d); L = g.uniform(.10, .17); t = np.linspace(0, 1, 8); tubo(p + d * (t * L)[:, None], np.stack([.016 * np.sin(np.clip(t * 3 + .15, 0, 3.1)) + .001, .005 * np.sin(np.clip(t * 3 + .15, 0, 3.1)) + .001], 1), f, 8)
    return move(a, pos, (0, 0, giro), esc)
def assado_m(): n = No('assado'); v = n.mapa(); g = n.ruido(2.4, 8, .8, v); f = n('TexVoronoi', 0, dict(feature='F1'), Vector=v, Scale=26.); fi = n.ruido(40, 5, 0, v); z = n('SeparateXYZ', 2, Vector=n('NewGeometry', 1)); t = n.conta('ADD', n.conta('MULTIPLY', z, .22), g); b = n.rampa(t, (.32, srgb('#d89038')), (.52, srgb('#b05a16')), (.72, srgb('#6a2408')), (.92, srgb('#2c0c04'))); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.25), (.2, 1.0), (.9, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .8), b, srgb('#2a0a02')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.30, Coat_Weight=.6, Coat_Roughness=.10, Subsurface_Weight=.15, Subsurface_Radius=(.2, .08, .03), Subsurface_Scale=.3, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', f, .5), n.conta('MULTIPLY', fi, .5)), .35, .025)))
def frango():
    """Ave assada de peito para cima, coxas dobradas e asas."""
    def f(X, Y, Z):
        Y_ = np.abs(Y); E = lambda c, q: elipse(X, Y_, Z, c, q); C = lambda a, b, ra, rb: capsula(X, Y_, Z, a, b, ra, rb); d = E((0, 0, 0), (.74, .48, .42)); d = une(d, E((-.22, .15, .16), (.46, .30, .32)), .10); d = d + .035 * np.exp(-(Y / .035) ** 2) * (Z > .2) * np.exp(-((X + .2) / .45) ** 2); d = une(d, E((.38, .40, .02), (.34, .20, .25)), .06); d = une(d, C((.52, .42, .06), (.98, .20, .16), .155, .065), .05); d = une(d, C((-.42, .46, .02), (-.05, .60, -.10), .115, .085), .05); d = une(d, C((-.05, .60, -.10), (-.42, .66, -.16), .078, .05), .02); d = une(d, C((-.60, 0, .06), (-.82, 0, .02), .16, .10), .08); return d + .008 * nz(X, Y, Z, 13) + .005 * nz(X, Y, Z, 27, 1)
    volume(f, ((-1.0, 1.15), (-.85, .85), (-.55, .62)), .020, assado_m(), 1); o = osso_c()
    for s in (-1, 1): C = np.array([(.94, s * .215, .155), (1.18, s * .11, .215)]); tubo(curva(C, 12), np.linspace(.050, .042, 12), o, 14); [esfera((1.20, s * .10 + e * .035, .22 + e * .012), .056, o, 18) for e in (-1, 1)]
def uvas(pos, n=26, cor='#4a1038', tam=.085, sem=2):
    k = No('uva'); fr = k('LayerWeight', 1, Blend=.5); c = srgb(cor); b = k.rampa(fr, (.0, c), (.8, tuple(min(1, x * 1.5 + .16) for x in c))); m = k.fim(k('BsdfPrincipled', Base_Color=b, Roughness=.32, Subsurface_Weight=.4, Subsurface_Radius=(.2, .05, .1), Subsurface_Scale=.2, Coat_Weight=.2)); g = np.random.default_rng(sem)
    for i in range(n): t = i / n; r = .20 * (1 - t * .7); a = i * 2.4; esfera((pos[0] + t * .50 + g.uniform(-.02, .02), pos[1] + r * math.cos(a) * g.uniform(.5, 1), pos[2] + abs(r * math.sin(a)) * g.uniform(.5, 1)), tam * g.uniform(.9, 1.1), m, 20, (1.05, 1, 1.05))
def folhas(R, n, z, cor='#3c6a22', ach=.72, L=.42, sem=3):
    m = No('folha'); v = m.mapa(); g_ = m.ruido(6, 6, .5, v); m = m.fim(m('BsdfPrincipled', Base_Color=m.rampa(g_, (.3, srgb('#24481a')), (.7, srgb('#5c8a34'))), Roughness=.55, Subsurface_Weight=.1)); g = np.random.default_rng(sem)
    for t in np.linspace(0, 2 * np.pi, n, endpoint=False) + g.uniform(-.1, .1, n):
        l = L * g.uniform(.8, 1.2); s = np.linspace(0, 1, 16); u = np.linspace(-1, 1, 11); G = [np.stack([np.full(11, q * l), u * l * .30 * math.sin(min(q * 3.3 + .12, 3.1)) ** .8 * (1 + .12 * math.sin(q * 26)), .10 * l * math.sin(q * 3) + .05 * l * np.sin(u * 5 + q * 9) + .10 * l * u ** 2 - .22 * l * q * q], 1) for q in s]; o = loft(np.array(G), m, fecha=False, tampas=False, ang=80); o.modifiers.new('s', 'SOLIDIFY').thickness = .008; poe(o, (R * math.cos(t), R * ach * math.sin(t), z), (0, 0, math.degrees(t) + g.uniform(-30, 30)))
def travessa(): m = prata(); torno([(0, -.50), (.95, -.50), (1.05, -.47), (1.32, -.36), (1.46, -.335), (1.50, -.315), (1.47, -.300), (1.32, -.325), (1.05, -.43), (.95, -.455), (0, -.455)], m, 96, achata=.74); a = np.linspace(0, 2 * np.pi, 260, endpoint=False); tubo(np.stack([1.485 * np.cos(a), .74 * 1.485 * np.sin(a), -.312 + .010 * np.sin(a * 48)], 1), .026, m, 10, True)
@item('banquete', giro=14, inc=34)
def _():
    travessa(); folhas(.86, 20, -.40); a = cena(); frango(); move(a, (0, .02, -.02)); fruta('food_apple_01', .40, (-1.02, -.18, -.18), (0, 0, 40)); fruta('food_apple_01', .37, (-.80, -.50, -.20), (15, 0, 200)); fruta('food_pomegranate_01', .42, (.98, .32, -.16), (10, -20, 60)); fruta('lemon', .36, (.35, -.74, -.24), (0, 0, 30)); fruta('food_pears_asian_01', .01, (0, 0, -.45)); uvas((-.35, -.72, -.30)); uvas((.62, -.52, -.30), 22, '#6a8a2a', .078, 5); fruta('food_apple_01', .38, (.78, .55, -.18), (0, 0, 120))
    for i, (x, y) in enumerate(((-.62, .62), (-.30, .72), (.1, .74))): fruta('sweet_potato', .36, (x, y, -.24), (0, 0, 30 * i))
def pano_mesa(cor='#7a2a24', R=1.35, z=-.5, y=1.0, xadrez=False):
    """Guardanapo de linho com ondas."""
    n = 90; u = np.linspace(-1, 1, n); X, Y = np.meshgrid(u, u, indexing='ij'); r = np.maximum(abs(X), abs(Y)); Z = z + (.035 * np.sin(X * 5 + Y * 2) + .025 * np.sin(Y * 7 - X * 3)) * r ** 2 - .02 * r; P = np.stack([X * R, Y * R * y, Z], -1); m = foto('rough_linen', cor, esc=1.2, uv='caixa', veludo=.2); o = loft(P, m, fecha=False, tampas=False, ang=80); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .018; return o
@item('comida', giro=10, inc=30)
def _():
    pano_mesa('#8a7a58', 1.30, -.42, .66); a = cena(); pao_f(.80, .40, .38, corta_x=.62, res=.018); move(a, (-.18, .42, -.18), (0, 0, 12)); a = cena(); queijo_f(.78, .21, -.95, -.30, so_cunha=True, buracos=8, res=.016); move(a, (-1.14, .06, -.19), (0, 0, 8)); fruta('food_apple_01', .46, (.86, .22, -.18), (0, 0, 60)); a = cena(); coxa(); move(a, (.22, -.42, -.22), (0, 0, -18)); fruta('yellow_onion', .01, (0, .4, -.35))
def coxa():
    """Coxa assada."""
    f = lambda X, Y, Z: une(elipse(X, Y, Z, (-.22, 0, 0), (.36, .23, .21)), capsula(X, Y, Z, (-.05, 0, .0), (.38, 0, .02), .17, .062), .06) + .007 * nz(X, Y, Z, 15) + .004 * nz(X, Y, Z, 31, 2); volume(f, ((-.65, .55), (-.3, .3), (-.28, .28)), .013, assado_m(), 1); o = osso_c(); tubo(curva([(.34, 0, .02), (.62, 0, .03)], 10), .040, o, 14); [esfera((.655, s * .035, .035), .050, o, 18) for s in (-1, 1)]
def ensopado_m(): n = No('caldo'); v = n.mapa(); g = n.ruido(5, 7, .8, v); return n.fim(n('BsdfPrincipled', Base_Color=n.rampa(g, (.3, srgb('#4a1c08')), (.6, srgb('#a05a20')), (.8, srgb('#d08a38'))), Roughness=.18, Coat_Weight=.5, Normal=n.relevo(g, .35, .04)))
@item('refeicao', giro=6, inc=36)
def _():
    m = madeira('#9a6636', '#3c1e0a', .8, .38); torno([(0, -.45), (.42, -.45), (.46, -.40), (.66, -.25), (.86, .05), (.90, .14), (.87, .165), (.82, .14), (.74, 0), (.56, -.20), (0, -.32)], m, 80, suave=3); torno([(0, .045), (.77, .045)], ensopado_m(), 70); g = np.random.default_rng(8); ce, ba, ca = foto('rough_wood', '#d86a18', esc=2, uv='caixa', forca=.3, rug=.4), queijo_m('#e0c070', '#f0dca0'), assado_m()
    for i in range(22):
        r, t = .62 * math.sqrt(g.random()), i * 2.4; p = (r * math.cos(t), r * math.sin(t), .05 + g.uniform(-.01, .03)); q = i % 3
        if q == 0: poe(torno([(0, -.05), (.115, -.05), (.125, 0), (.115, .05), (0, .05)], ce, 24), p, (g.uniform(-30, 30), g.uniform(-30, 30), 0))
        else: o = volume(lambda X, Y, Z: np.maximum.reduce([abs(X), abs(Y), abs(Z)]) * .6 + np.sqrt(X * X + Y * Y + Z * Z) * .4 - .105 + .012 * nz(X, Y, Z, 16, i), ((-.2, .2),) * 3, .022, ba if q == 1 else ca, 2); poe(o, p, tuple(g.uniform(0, 180, 3)))
    folhas(.18, 5, .10, L=.22, sem=7); a = cena(); L = modelo('wooden_spoon'); encaixa(L, 1.65); v = np.vstack([verts(o) for o in L]); eixo_ = int(np.argmax(v.max(0) - v.min(0))); move(a, (.72, .34, .30), {0: (0, -24, 38), 1: (24, 0, -52), 2: (90, 0, -52)}[eixo_]); a = cena(); pao_f(.52, .32, .30, cortes=(-.45, .05, .5), res=.016); move(a, (-.92, -.62, -.30), (0, 0, 24)); pano_mesa('#7a2420', 1.18, -.50, .92)
def espuma(z, r, alto=.16):
    """Espuma de cerveja: bolhas pequenas sobre uma cúpula, escorrendo."""
    n = No('espuma'); v = n.mapa(); a = n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=16.); a2 = n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=38.); h = n.conta('ADD', a, n.conta('MULTIPLY', a2, .5)); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.15), (.2, 1.0), (.95, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .5), srgb('#fbf3de'), srgb('#d8b070')); m = n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.6, Subsurface_Weight=.6, Subsurface_Radius=(.3, .25, .18), Subsurface_Scale=.3, Normal=n.relevo(h, -.35, .04))); g = np.random.default_rng(2); D = [(a_, g.uniform(.10, .55), g.uniform(.055, .09)) for a_ in (3.7, 4.15, 4.7, 5.35, 5.9, .4)]
    def f(X, Y, Z):
        q = np.hypot(X, Y); d = elipse(X, Y, Z, (0, 0, z), (r + .07, r + .07, alto + .10)); d = np.maximum(d, -(Z - z) - .06); d = d + .030 * nz(X, Y, Z, 11) + .014 * nz(X, Y, Z, 24, 1)
        for a_, L, k in D: c, s = math.cos(a_), math.sin(a_); d = une(d, capsula(X, Y, Z, ((r + .05) * c, (r + .05) * s, z), ((r + .085) * c, (r + .085) * s, z - L), k, k * 1.15), .05)
        return d
    return volume(f, ((-r - .25, r + .25),) * 2 + ((z - .75, z + alto + .2),), .022, m, 2)
@item('cerveja', giro=-22, inc=14)
def _():
    m = madeira('#8a5630', '#2c1408', .8); f = latao(); aduelas([(.60, -.85), (.56, -.2), (.54, .3), (.56, .72)], m, f, 14, ((-.62, .07), (.40, .07))); torno([(0, -.84), (.58, -.84)], m, 50); espuma(.72, .50); C = curva([(.52, 0, .42), (.86, 0, .52), (1.08, 0, .30), (1.08, 0, -.12), (.90, 0, -.42), (.55, 0, -.50)], 60); tubo(C, [(.105, .075)] * 60, m, 16); [rebite((.58, y, z), .035, f, (1, 0, 0)) for y in (0,) for z in (.42, -.50)]
