"""Equipamentos (segunda geração): fogo, frascos, joias, bolsas, livros e lugares de guardar."""
from real import *
from armas3d import (atrib, aco_l, lavrado, lam, varre, cabo, folha_g, elipse_s, vara, conto, alvado, asa, enrola, punho_h, pau, tranca, seta, pluma3, pena_m, folha_m, tinta_m, aro_e, cravos_l, foto_ou, cunha, MAD_, ESC_, cp)
from comidas3d import cena, move, nz, volume, fruta, folhas
import mundanos as _mu
cp_ = _mu.cp_
I = {}
FR = dict(rot=0, giro=0, inc=12)
def item(id, rot=0, giro=0, inc=0):
    def d(f): I[id] = (f, rot, giro, inc); return f
    return d
def ob(): return bpy.context.scene.objects[-1]
A40 = np.linspace(0, 2 * np.pi, 40, endpoint=False)
# ================================================================ fogo
@guarda
def fogo_m(p, l, h, forca=1.0, seed=0.0, cores=('#7a0a00', '#ff3a04', '#ff9010', '#ffd860', '#fff6d8')):
    """Chama em volume: língua que sobe, com franjas puxadas para cima, miolo claro e beira vermelha."""
    n = No('fogo'); o = n('Mapping', Vector=n('TexCoord', 3), Location=tuple(-float(a) for a in p)); x, y, z = (n('SeparateXYZ', i, Vector=o) for i in range(3)); u = n.conta('DIVIDE', z, h); a = n('CombineXYZ', X=n.conta('ADD', x, seed), Y=y, Z=n.conta('MULTIPLY', z, .42)); w1 = n('TexNoise', 1, Vector=a, Scale=1.5 / l, Detail=3.0, Roughness=.5); wx, wy = (n('SeparateColor', i, Color=w1) for i in (0, 1)); k = n.conta('MULTIPLY', n.conta('POWER', n.conta('MAXIMUM', u, 0.0), .8), 1.25 * l)
    X = n.conta('ADD', x, n.conta('MULTIPLY', n.conta('SUBTRACT', wx, .5), k)); Y = n.conta('ADD', y, n.conta('MULTIPLY', n.conta('SUBTRACT', wy, .5), k)); r = n.conta('SQRT', n.conta('ADD', n.conta('MULTIPLY', X, X), n.conta('MULTIPLY', Y, Y))); perfil = n.rampa(u, (0.0, .42), (.10, .82), (.24, 1.0), (.45, .78), (.70, .40), (.92, .10), (1.0, 0.0), modo='B_SPLINE') if False else n.rampa(u, (0.0, .42), (.10, .82), (.24, 1.0), (.45, .78), (.70, .40), (.92, .12), (1.0, 0.0)); perfil = n('RGBToBW', Color=perfil)
    fr = n('TexNoise', 0, Vector=n('CombineXYZ', X=n.conta('ADD', X, seed * 3), Y=Y, Z=n.conta('MULTIPLY', z, .30)), Scale=4.6 / l, Detail=4.0, Roughness=.6); R = n.conta('MULTIPLY', n.conta('MULTIPLY', perfil, l), n.conta('ADD', .55, n.conta('MULTIPLY', fr, .9))); d = n.conta('SUBTRACT', 1.0, n.conta('DIVIDE', r, n.conta('MAXIMUM', R, .001))); d = n.conta('MAXIMUM', d, 0.0); t = n.conta('ADD', d, n.conta('MULTIPLY', n.conta('SUBTRACT', .35, u), .40)); t = n.conta('MULTIPLY', t, n.conta('GREATER_THAN', d, .0))
    cr = n.rampa(t, *[(p, srgb(c)) for p, c in zip((.02, .20, .42, .68, .95), cores)]); den = n.conta('MULTIPLY', n.rampa(d, (.0, 0.0), (.22, .55), (.6, 1.0)), 9.0 / l); e = n.conta('MULTIPLY', n.rampa(t, (.0, .0), (.05, .22), (.4, .8), (.9, 1.0)), 15.0 / l * forca); v = n('VolumePrincipled', 0, Color=(0, 0, 0, 1), Density=den, **{'Emission_Strength': e, 'Emission_Color': cr}); s = n.t.nodes.new('ShaderNodeOutputMaterial'); n.t.links.new(v, s.inputs[1]); return n.m
def fogo(p, h=1.0, l=.30, forca=1.0, seed=0.0, faiscas=0, luz=True):
    m = fogo_m(tuple(round(float(a), 3) for a in p), l, h, forca, seed); o = torno([(0, -.04 * h), (l * .8, 0), (l * 1.35, h * .2), (l * 1.35, h * .5), (l * 1.0, h * .8), (l * .5, h * 1.0), (0, h * 1.02)], m, 32); poe(o, p); r = np.random.default_rng(int(seed * 10) + 1); b = brasa('#ff6a10', 2.4, '#ffc050')
    for _ in range(faiscas): t = r.uniform(.5, 1.45); esfera(np.asarray(p) + [r.normal(0, l * .75), r.normal(0, l * .4), h * t], r.uniform(.008, .020) * (h ** .5), b, 8)
    if luz: d = bpy.data.lights.new('f', 'POINT'); d.energy = 9 * l * h * forca; d.color = (1, .52, .18); d.shadow_soft_size = l * .4; q = bpy.data.objects.new('f', d); bpy.context.scene.collection.objects.link(q); q.location = Vector(p) + Vector((0, -l * .9, h * .35))
    return o
@item('tocha', rot=24, inc=6)
def _():
    m = madeira('#7a4c28', '#2a1507', 1.0, .5); q = vara(-2.4, .15, .100, m, .150, .020, 5); punho_h(q, -2.1, -1.35, -2.4, .15, couro('#4a2414'), ferro(), .104, .09, .016); f = ferro(); p = pano('#5a4028', '#120904', 1.0, .95, veludo=0, trama='rough_linen'); r = np.random.default_rng(2)
    for k in range(3): t = np.linspace(0, 1, 260); a = t * 2 * np.pi * 3.2 + k * 2.09; R = .20 + .075 * np.sin(t * 2.9) + .012 * np.sin(a * 3.7 + k) + .010 * k; tubo(np.stack([R * np.cos(a), R * np.sin(a), .02 + .58 * t + .02 * np.sin(a * 2 + k)], 1), [(.085, .020)] * 260, p, 10)
    [tubo(curva([(.24 * math.cos(a), .24 * math.sin(a), z), (.30 * math.cos(a), .30 * math.sin(a), z - .08), (.27 * math.cos(a), .27 * math.sin(a), z - .20)], 12), np.linspace(.026, .006, 12), p, 6) for a, z in ((-1.2, .10), (-2.1, .16), (-.4, .08))]; anel(.02, .175, .09, f, .035)
    for g in range(5): a = 2 * math.pi * g / 5 + .3; varre(np.array(curva([(.19, 0, .0), (.31, 0, .16), (.335, 0, .40), (.30, 0, .66), (.36, 0, .80)], 30)), lambda t: (.022, .034 * (1 - .5 * t)), f); poe(ob(), rot=(0, 0, math.degrees(a)))
    tubo(np.stack([.335 * np.cos(A40), .335 * np.sin(A40), 0 * A40 + .42], 1), (.026), f, 10, True); torno([(0, .50), (.20, .52), (.24, .62), (.16, .70), (0, .72)], brasa('#ff5a10', 2.5, '#ffb040'), 24, suave=2); deforma(ob(), lambda v: v + .03 * np.sin(v * 21)[:, [1, 2, 0]]); fogo((0, 0, .46), 1.85, .44, 1.0, 1.3, 14)
def vela(p, r=.12, h=.7, seed=0.0, cera='#ece0c0', chama_=.42, pavio=True, m=None):
    """Vela com cera escorrida, poça derretida, pavio e chama."""
    p = np.asarray(p, float); n = No('cera'); c = srgb(cera); g = np.random.default_rng(int(seed * 7) + 3); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 3)); cl = n.rampa(n.conta('DIVIDE', z, h), (.45, 0.0), (1.0, 1.0)); mt = m or n.fim(n('BsdfPrincipled', Base_Color=(*c, 1), Roughness=.42, Subsurface_Weight=.5, Emission_Color=(*srgb('#ffa040'), 1), Emission_Strength=n.conta('MULTIPLY', cl, .55), **{'Subsurface_Radius': (.10, .05, .02), 'Subsurface_Scale': .6}))
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False); G = [(g.uniform(0, 6.28), g.uniform(.10, .20), g.uniform(.25, .8)) for _ in range(6)]; be = 1 + .05 * np.sin(a * 3 + seed) + .02 * np.sin(a * 7); A = []
    for u in np.linspace(0, 1, 60):
        R = r * (1 + .012 * np.sin(u * 9 + a * 2)) + r * .10 * (1 - u) ** 6; zz = h * u * (1 + 0 * a)
        for b, w, L in G: k = np.exp(-(np.angle(np.exp(1j * (a - b))) / w) ** 2); R = R + r * .20 * k * np.clip((u - (1 - L)) / .10, 0, 1) * (1 + 1.1 * np.exp(-((u - (1 - L) - .06) / .05) ** 2))
        A.append(np.stack([R * np.cos(a), R * np.sin(a), zz + (h * .05 * (be - 1) * 8 * r / .12 * .6) * u ** 8], 1))
    T = A[-1]; [A.append(np.stack([T[:, 0] * k, T[:, 1] * k, T[:, 2] + d], 1)) for k, d in ((.95, r * .10), (.86, r * .06), (.74, -r * .30), (.40, -r * .42), (.05, -r * .42))]; o = loft(np.array(A), mt, ang=70); poe(o, p)
    if pavio: tubo(curva([p + [0, 0, h - r * .4], p + [.006, 0, h + r * .2], p + [r * .16, 0, h + r * .62]], 10), r * .055, liso('#17100c', .9), 8); chama_ and fogo(p + [r * .06, 0, h + r * .22], chama_, chama_ * .185, 1.25, seed + .7)
    return o
@item('castical', inc=8)
def _():
    m, l = lavrado('#eceae6', '#2a2628', .18), prata(); torno([(0, -1.62), (.62, -1.62), (.66, -1.58), (.64, -1.52), (.56, -1.49), (.50, -1.44), (.34, -1.38), (.20, -1.30), (.12, -1.20), (.10, -1.12), (.16, -1.06), (.19, -1.0), (.15, -.92), (.075, -.86), (.062, -.60), (.075, -.40), (.12, -.34), (.17, -.24), (.18, -.14), (.13, -.04), (.075, .02), (.07, .20), (.12, .26), (.135, .32), (.10, .38), (.06, .42), (0, .44)], m, 72, suave=1, ang=60); [torno([(r - .02, z - .015), (r + .018, z), (r - .02, z + .015)], l, 72) for r, z in ((.60, -1.505), (.20, -1.00), (.185, -.19))]
    for s in (-1, 1):
        C = curva([(s * .10, 0, -.10), (s * .30, 0, -.34), (s * .62, 0, -.38), (s * .84, 0, -.16), (s * .84, 0, .10)], 70); varre(C, lambda t: (.050 - .012 * t, .046 - .012 * t), m); tubo(curva([(s * .34, 0, -.33), (s * .44, 0, -.12), (s * .30, 0, -.02), (s * .20, 0, -.12), (s * .28, 0, -.20)], 40), np.linspace(.036, .022, 40), l, 12); esfera((s * .28, 0, -.20), .034, l, 16); tubo(curva([(s * .60, 0, -.38), (s * .66, 0, -.58), (s * .52, 0, -.62), (s * .50, 0, -.50)], 30), np.linspace(.030, .018, 30), l, 10); esfera((s * .50, 0, -.50), .030, l, 16); folha_g((s * .72, -.03, -.33), (s * 1, 0, .9), .20, l, .5)
    for x, z in ((-.84, .10), (0, .42), (.84, .10)):
        a = cena(); torno([(0, 0), (.05, 0), (.07, .03), (.22, .08), (.265, .12), (.255, .135), (.20, .115), (.10, .10), (.10, .14), (.13, .17), (.145, .30), (.16, .33), (.145, .345), (.12, .33), (.12, .20), (0, .20)], m, 56, suave=1, ang=60); move(a, (x, 0, z)); vela((x, 0, z + .20), .105, .66 if x else .80, abs(x) * 3 + x + 2, chama_=.46)
@item('lanterna', giro=24, inc=10)
def _():
    f, l = metal('#5a4a3c', .38, sujo='#140c08', gasto=.8), latao(); n = 6; R = .60; ang = np.linspace(0, 2 * np.pi, n, endpoint=False) + math.pi / 6; hx = lambda r, z: np.stack([r * np.cos(ang), r * np.sin(ang), 0 * ang + z], 1)
    loft(np.array([hx(r, z) for r, z in ((.50, -1.02), (.74, -1.02), (.78, -.97), (.76, -.90), (.68, -.86), (.66, -.76), (.62, -.74), (0.001, -.74))]), l, ang=20); loft(np.array([hx(r, z) for r, z in ((.60, .58), (.70, .58), (.80, .64), (.80, .69), (.60, .86), (.40, .99), (.27, 1.06), (.27, 1.18), (.33, 1.20), (.33, 1.25), (.16, 1.36), (.001, 1.38))]), l, ang=20); [torno([(0, 0), (.05, .0), (.055, .04), (.03, .09), (0, .12)], l, 16) and poe(ob(), (.76 * math.cos(a), .76 * math.sin(a), .66)) for a in ang]
    for i, a in enumerate(ang):
        p = np.array([R * math.cos(a), R * math.sin(a)]); tubo(np.array([[*p, -.80], [*p, .62]]), .040, l, 10); [torno([(.03, -.04), (.062, -.02), (.062, .02), (.03, .04)], l, 20) and poe(ob(), (*p, z)) for z in (-.70, .52)]; q = np.array([R * math.cos(a + math.pi / 3), R * math.sin(a + math.pi / 3)]); v = np.array([[*(p * .97), -.76], [*(q * .97), -.76], [*(q * .97), .60], [*(p * .97), .60]]); mid = (p + q) / 2
        if mid[1] > .1: objeto(v.tolist(), [(0, 1, 2, 3)], vidro('#e8dcb8', .10, 1.05), ang=10)
        [tubo(np.array([[*(p + (q - p) * u), -.74], [*(p + (q - p) * u), .58]]), .013, f, 6) for u in (.5,)]; [tubo(np.array([[*p, z], [*q, z]]), .015, f, 6) for z in (-.30, .16)]
    vela((0, 0, -.74), .165, .56, 1.0, chama_=.62); w = np.linspace(-.1, math.pi + .1, 60); tubo(np.stack([.52 * np.cos(w), 0 * w, 1.10 + .78 * np.sin(w)], 1), .030, l, 12); [torno([(0, -.05), (.05, -.04), (.05, .04), (0, .05)], l, 20) and poe(ob(), (s * .53, 0, 1.06), (0, 90, 0)) for s in (-1, 1)]; torno([(.045, -.14), (.062, -.10), (.055, 0), (.062, .10), (.045, .14)], madeira('#6a3a1c', '#2a1206'), 24); poe(ob(), (0, 0, 1.88), (0, 90, 0))
@item('caixa-de-fogo', giro=20, inc=24)
def _():
    m, l, f = madeira('#6a3c1e', '#200e05', 1.0, .45, 'x'), latao(), metal('#6a6e78', .34, gasto=.8); [caixa(c, t, m, .02) for c, t in (((0, 0, -.62), (2.0, 1.3, .08)), ((0, -.62, -.38), (2.0, .08, .52)), ((0, .62, -.38), (2.0, .08, .52)), ((-.96, 0, -.38), (.08, 1.3, .52)), ((.96, 0, -.38), (.08, 1.3, .52)), ((.02, .0, -.40), (.05, 1.18, .40)))]; a = cena(); caixa((0, 0, .60), (2.04, .09, 1.30), m, .02); [caixa((s * .98, -.09, .60), (.08, .14, 1.30), m, .02) for s in (-1, 1)]; caixa((0, -.09, 1.22), (2.04, .14, .08), m, .02); move(a, (0, .72, -.10), (-14, 0, 0))
    for x in (-1, 1):
        for y in (-.66, .66): caixa((x * .93, y, -.52), (.20, .03, .24), l, .008); [rebite((x * .93 + d, y * 1.02 - .01, -.52 + e), .020, l, (0, -1 if y < 0 else 1, 0)) for d, e in ((-.06, .07), (.06, -.07))]
    caixa((0, -.67, -.22), (.22, .035, .22), l, .01); r = np.random.default_rng(4); e = corda_m('#c8a870'); c = np.array([-.48, .02, -.36])
    for i in range(210): d = r.normal(0, 1, (4, 3)) * [.20, .24, .10]; tubo(curva([c + q for q in d], 14), r.uniform(.006, .011), e, 5)
    C = curva([(.28, -.28, -.18), (.20, -.30, .06), (.44, -.28, .16), (.72, -.24, .10), (.84, -.22, -.12), (.70, -.24, -.18)], 60); varre(C, lambda t: (.040, .075), f, cima=(0, 1, 0)); q = esfera((.50, .22, -.22), .24, pedra('#5a5652', '#1a1816', 1.4, .45), 48, (1.35, .9, .75)); deforma(q, lambda v: v + .035 * np.round(np.sin(v * 9)[:, [1, 2, 0]] * 2) / 2); fogo((-.48, .0, -.34), 1.05, .30, 1.0, 2.2, 12)
# ================================================================ frascos
@guarda
def vidro_v(cor='#dfeee8', rug=.02, sujo=.35):
    """Vidro soprado: ondulado, um pouco sujo embaixo e nos cantos."""
    n = No('vidro_v'); v = n.mapa(); g = n.ruido(2.2, 3, .4, v); s = n.rampa(n.ruido(5, 7, .6, v), (.45, 0.0), (.8, 1.0)); return n.fim(n('BsdfPrincipled', Base_Color=(*srgb(cor), 1), Roughness=n.conta('ADD', rug, n.conta('MULTIPLY', s, .22 * sujo)), IOR=1.33, Transmission_Weight=1.0, Normal=n.relevo(g, .10, .04), Coat_Weight=.4, Coat_Roughness=.02))
@guarda
def liq_m(cor, claro, luz=.55, fundo=None, veio=1.0):
    """Líquido que brilha por dentro: mais claro no meio e em cima, escuro na borda, com fios de corrente e pontos de luz."""
    n = No('liq_m'); v = n.mapa(); c, k = srgb(cor), srgb(claro); f = srgb(fundo) if fundo else tuple(x * .12 for x in c); g = n.ruido(1.7, 6, 2.6, v, .6); w = n('TexNoise', 0, dict(noise_dimensions='3D'), Vector=v, Scale=1.5, Detail=2.5, Distortion=2.4); fr = n('LayerWeight', 1, Blend=.55); z = n('SeparateXYZ', 2, Vector=n('TexCoord', 0)); b = n.rampa(g, (.32, tuple(x * .45 for x in c)), (.52, c), (.75, k)); vi = n.rampa(n.conta('ABSOLUTE', n.conta('SUBTRACT', w, .5)), (.0, 1.0), (.09, 0.0)); b = n.mist(n.conta('MULTIPLY', vi, .22 * veio), b, k); b = n.mist(n.conta('MULTIPLY', n.conta('SUBTRACT', .8, z), .55), b, f); b = n.mist(n.rampa(fr, (.35, 0.0), (1.0, .85)), b, f); po = n.rampa(n('TexVoronoi', 0, dict(feature='F1'), Vector=v, Scale=15.0), (.0, 1.0), (.07, 0.0)); b = n.mist(n.conta('MULTIPLY', po, .75), b, tuple(min(1, x * 1.5 + .2) for x in k))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.06, Emission_Color=b, Emission_Strength=luz * 1.9, Coat_Weight=.9, Coat_Roughness=.02))
def frasco3(perf, nivel, liq, vid=None, lados=72, e=.045, bolhas=14, seed=1, ang=40, achata=1.0, claro='#ffffff'):
    """Garrafa de vidro grosso com o líquido dentro, menisco e bolhas encostadas no vidro."""
    p = np.array(perf, float); t = np.linspace(0, len(p) - 1, len(p) * 14); q = np.stack([PchipInterpolator(range(len(p)), p[:, i])(t) for i in (0, 1)], 1) if lados > 12 else p; de = np.stack([np.maximum(q[:, 0] - e, .001), np.maximum(q[:, 1], q[0, 1] + e * 1.6)], 1); torno(np.vstack([q, de[::-1]]), vid or vidro_v(), lados, tampas=False, ang=ang, achata=achata); z0 = q[0, 1] + e * 1.6; o = np.argsort(de[:, 1], kind='stable'); raio = lambda z: np.interp(z, de[o, 1], de[o, 0]); l = de[de[:, 1] <= nivel]; r = raio(nivel); torno(np.vstack([[0, z0 + .004], l * [.988, 1] + [0, .004], [r * .988, nivel], [r * .96, nivel - .012], [r * .85, nivel - .020], [0, nivel - .022]]), liq, lados, tampas=False, ang=ang, achata=achata); g = np.random.default_rng(seed); b = liso(claro, .05, emite=.35, coat=1)
    for _ in range(bolhas): a = g.uniform(-2.75, -.4); z = g.uniform(z0 + .1, nivel - .03); z = nivel - (nivel - z) * g.random() ** .6; R = raio(z) * .965; esfera((R * math.cos(a), R * math.sin(a) * achata, z), g.uniform(.008, .022), b, 12)
    for _ in range(int(bolhas * .7)): a = g.uniform(-2.8, -.35); R = r * g.uniform(.82, .95); esfera((R * math.cos(a), R * math.sin(a) * achata, nivel - .008), g.uniform(.012, .026), b, 12)
    return q[-1, 1], q[-1, 0], raio
@guarda
def cortica():
    n = No('cortica'); v = n.mapa(); g = n.ruido(9, 8, .4, v, .65); f = n('TexVoronoi', 0, dict(feature='F1'), Vector=v, Scale=16.); b = n.rampa(g, (.3, srgb('#7a4c26')), (.55, srgb('#c0925c')), (.75, srgb('#dcb480'))); b = n.mist(n.rampa(f, (.10, .85), (.22, 0.0)), b, srgb('#3a1c0a')); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.15), (.3, 1.0), (.9, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .7), b, srgb('#2a1206')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.85, Normal=n.relevo(n.conta('ADD', g, f), .6, .02)))
def rolha(zt, rt, k=1.0): torno([(0, zt - .22), (rt * .66, zt - .20), (rt * .74, zt + .02), (rt * .90, zt + .20 * k), (rt * .88, zt + .25 * k), (rt * .78, zt + .27 * k), (0, zt + .275 * k)], cortica(), 40, suave=1); deforma(ob(), lambda v: v + .006 * np.sin(v * 37)[:, [1, 2, 0]])
def barbante(z, r, voltas=3, cor='#d8bc84', pontas=True, m=None, g=.017):
    c = m or corda_m(cor); tubo(helice(z - .02 * voltas, z + .02 * voltas, r, voltas), g, c, 8)
    if pontas: p = np.array([.04, -r - .015, z]); esfera(p, g * 2.1, c, 14); [tubo(curva([p, p + [s * .07, -.04, -.06], p + [s * .09 + .02, -.03, -L]], 16), g * .85, c, 7) for s, L in ((-1, .20), (1, .26))]; [tubo(curva([p, p + [s * .11, -.02, .05], p + [s * .12, -.02, -.03], p], 20), g * .85, c, 7) for s in (-1, 1)]
def etiqueta(p, rot, traço, cor='#2a1608', l=.17, a=.24, d=0.0):
    """Etiqueta de pergaminho pendurada, com desenho à tinta."""
    x = cena(); cp(f'M{-l},{-a} L{l},{-a} L{l},{a*.7} L{l*.5},{a} L{-l*.5},{a} L{-l},{a*.7}Z', lambda d, x, z: .008, papel('#e8d6a4', '#8a5a24')); deforma(ob(), lambda v: v + np.stack([0 * v[:, 0], .05 * np.sin(v[:, 2] * 7) * .4 + .03 * (v[:, 0] / l) ** 2, 0 * v[:, 0]], 1)); [cp(q, lambda d, x, z: .006, liso(cor, .7), y=-.010) for q in traço]; torno([(.014, -.010), (.026, -.010), (.026, .010), (.014, .010)], latao(), 16); poe(ob(), (0, 0, a * .80), (90, 0, 0)); move(x, p, rot)
CORACAO = 'M0,-.13 C-.22,.04 -.17,.17 -.08,.16 C-.03,.155 0,.12 0,.09 C0,.12 .03,.155 .08,.16 C.17,.17 .22,.04 0,-.13Z'
@item('pocao', rot=8, inc=12)
def _():
    zt, rt, R = frasco3([(0, -1.0), (.30, -1.0), (.40, -.97), (.64, -.80), (.80, -.42), (.74, .02), (.46, .36), (.245, .52), (.215, .78), (.225, .96), (.31, 1.02), (.33, 1.07), (.30, 1.12)], .10, liq_m('#d80010', '#ff5030', .62), claro='#ff9a8a'); rolha(zt, rt); l = lavrado(); torno([(.225, .56), (.27, .57), (.30, .62), (.285, .68), (.255, .72), (.22, .73)], l, 48, suave=1)
    a = cena(); o = cp(CORACAO, lambda d, x, z: .02 + min(d * 1.1, .055), l, niveis=(.01, .025, .045, .07), passo=.03); poe(o, esc=1.25); esfera((0, -.075, .02), .062, gema('#d01020', .5), 24, (1, .55, 1)); move(a, (.05, -.565, .30), (-34, 0, 4)); tubo(curva([(.0, -.29, .60), (.03, -.40, .54), (.05, -.485, .47)], 12), .016, latao(), 8)
@item('pocao-mana', rot=8, inc=12)
def _():
    l, m = prata(), lavrado('#eceae6', '#242030', .18); zt, rt, R = frasco3([(0, -1.05), (.34, -1.05), (.42, -.98), (.62, -.40), (.52, .15), (.27, .52), (.205, .78), (.205, 1.0), (.30, 1.08), (.31, 1.12), (.29, 1.16)], .16, liq_m('#0838e8', '#48c8ff', .70), claro='#a0e0ff', seed=3); torno([(.36, -1.14), (.50, -1.13), (.52, -1.08), (.47, -1.0), (.43, -.95), (.40, -.96)], m, 60, suave=1); torno([(.21, .70), (.265, .71), (.285, .76), (.265, .82), (.21, .83)], m, 48, suave=1); torno([(.625, -.45), (.655, -.44), (.665, -.40), (.655, -.36), (.62, -.35)], m, 64)
    for a in range(5): poe(varre(curva([(.445, 0, -.98), (.60, 0, -.62), (.660, 0, -.40), (.645, 0, -.10), (.565, 0, .16), (.40, 0, .40), (.265, 0, .60), (.245, 0, .72)], 70), lambda t: (.020, .034), m), rot=(0, 0, a * 72 + 18)); esfera((.675, 0, -.40), .050, gema('#3a80ff', .6), 20, (.6, 1, 1)); poe(ob(), rot=(0, 0, a * 72 + 18))
    torno([(0, 1.02), (.19, 1.04), (.20, 1.14), (.27, 1.18), (.27, 1.22), (.15, 1.25), (.09, 1.30), (0, 1.30)], m, 48, suave=1); q = torno([(0, 1.26), (.09, 1.30), (.155, 1.44), (.13, 1.58), (0, 1.86)], gema('#58b0ff', .6), 6, ang=8)
@item('pocao-fria', rot=8, inc=12)
def _():
    m = prata(); zt, rt, R = frasco3([(0, -.95), (.68, -.95), (.78, -.90), (.80, -.82), (.72, -.60), (.28, .46), (.22, .62), (.215, .90), (.31, .97), (.33, 1.03), (.30, 1.08)], -.02, liq_m('#48b8e0', '#f0ffff', .55, '#0a3a58'), seed=5); rolha(zt, rt); torno([(.225, .58), (.275, .59), (.29, .64), (.27, .70), (.225, .71)], m, 48, suave=1); g = np.random.default_rng(6); n = No('gelo'); v = n.mapa(); f = n.ruido(5, 6, .8, v); gl = n.fim(n('BsdfPrincipled', Base_Color=n.rampa(f, (.3, srgb('#7ac4e0')), (.7, srgb('#f4ffff'))), Roughness=.14, Transmission_Weight=.55, IOR=1.31, Emission_Color=(.45, .78, 1, 1), Emission_Strength=.14, Normal=n.relevo(f, .5, .03)))
    for i in range(46): a = g.uniform(math.pi * .98, 2.02 * math.pi) if i < 36 else g.uniform(0, math.pi); h = g.uniform(.14, .50) * (1.25 if i % 7 == 0 else 1); w = g.uniform(.045, .085) * (h / .3) ** .6; o = torno([(0, -.08), (w * .9, -.02), (w, h * .12), (w * .82, h * .66), (.001, h)], gl, 6, ang=8); deforma(o, lambda q, k=g.uniform(-.4, .4): q + np.stack([k * w * np.clip(q[:, 2] / h - .6, 0, 1), 0 * q[:, 0], 0 * q[:, 0]], 1)); d = g.uniform(.70, .86); poe(o, (d * math.cos(a), d * math.sin(a), -.93), (-math.sin(a) * g.uniform(-26, 14) * -1, math.cos(a) * g.uniform(8, 40), g.uniform(0, 60)))
    ne = liso('#f4fbff', .7, emite=.10); [esfera((R(z) * 1.05 * math.cos(a) + .0, R(z) * 1.05 * math.sin(a), z), g.uniform(.010, .026), ne, 8, (1, 1, .6)) for a, z in zip(g.uniform(-2.9, -.2, 60), g.uniform(-.8, .30, 60) ** 1 - .1)]
@item('frasco-veneno', rot=8, inc=12)
def _():
    zt, rt, R = frasco3([(0, -.90), (.48, -.90), (.58, -.86), (.73, -.70), (.80, -.35), (.66, .05), (.36, .28), (.275, .42), (.26, .64), (.36, .71), (.375, .77), (.34, .82)], .04, liq_m('#2f7a04', '#b8ff20', .62, '#0a2404'), vidro_v('#cfe6b8'), claro='#e0ff80', bolhas=22, seed=7); rolha(zt, rt, .7); w = liso('#1c4410', .28, coat=.6); g = np.random.default_rng(3); a = np.linspace(0, 2 * np.pi, 90, endpoint=False); L = .06 + .20 * np.clip(np.sin(a * 5 + 1) * .6 + np.sin(a * 3) * .5, 0, 1); A = [np.stack([(rr + .012) * np.cos(a), (rr + .012) * np.sin(a), z - L * k], 1) for rr, z, k in ((.20, 1.02, 0), (.30, 1.0, 0), (.345, .92, 0), (.375, .82, .1), (.395, .76, .4), (.385, .72, .8), (.372, .70, 1), (.35, .70, 1))]; loft(np.array(A), w, tampas=True, ang=70)
    def cran(X, Y, Z):
        d = une(elipse(X, Y, Z, (0, .05, .12), (.34, .30, .32)), elipse(X, Y, Z, (0, -.03, -.20), (.215, .19, .15)), .10); d = une(d, elipse(X, Y, Z, (0, -.21, .16), (.20, .07, .035)), .05)
        for s in (-1, 1): d = une(d, capsula(X, Y, Z, (s * .15, -.18, -.06), (s * .30, .0, -.02), .045, .04), .05); d = tira(d, elipse(X, Y, Z, (s * .130, -.26, .055), (.098, .15, .090)), .025); d = tira(d, elipse(X, Y, Z, (s * .33, .02, -.18), (.09, .12, .12)), .05)
        d = tira(d, elipse(X, Y, Z, (0, -.26, -.085), (.038, .10, .070)), .02); d = tira(d, elipse(X, Y, Z, (0, -.22, -.245), (.17, .06, .010)), .012)
        for x in (-.125, -.075, -.025, .025, .075, .125): d = tira(d, elipse(X, Y, Z, (x, -.235 + abs(x) * .3, -.245), (.008, .06, .085)), .010)
        return d
    poe(macico(cran, ((-.5, .5), (-.5, .5), (-.5, .5)), .0125, osso('#e8dab6', '#3a2410')), (0, -.735, -.34), (-6, 0, 0), .84); [tubo(np.array([[s * .34, -.70, -.62], [-s * .34, -.76, -.10 + .0]]), .0, osso(), 8) for s in ()]; barbante(.49, .295, 4, '#a89460')
@item('frasco-oleo', rot=8, inc=12)
def _():
    m = foto_barro('#b8683a'); a = np.linspace(0, 2 * np.pi, 100, endpoint=False); p = np.array([(0, -1.05), (.30, -1.05), (.35, -1.02), (.345, -.97), (.27, -.90), (.40, -.76), (.58, -.48), (.68, -.10), (.60, .26), (.34, .50), (.225, .62), (.215, .82), (.32, .91), (.345, .96), (.32, 1.0), (.25, .985), (.19, .86), (.17, .6)]); torno(p, m, 100, suave=6); deforma(ob(), lambda v: v * (1 + .004 * np.sin(v[:, 2:] * 60)) ** [1, 1, 0] if False else v)
    for s in (-1, 1): tubo(curva([(s * .22, 0, .78), (s * .48, 0, .88), (s * .68, 0, .62), (s * .55, 0, .28)], 50), [(.060, .040)] * 50, m, 18); esfera((s * .55, 0, .29), .075, m, 24, (.8, 1, 1.2))
    d = liso('#1c0c06', .55); ra = PchipInterpolator(*np.array(sorted([(z, r) for r, z in p[4:10]])).T)
    for z in (.14, .08, -.42, -.48): r = float(ra(z)) + .006; tubo(np.stack([r * np.cos(a), r * np.sin(a), 0 * a + z], 1), (.013), d, 6, True)
    t = np.linspace(0, 2 * np.pi, 900); k = (t * 11 / (2 * np.pi)) % 1; sq = np.array([(0, -1), (.0, 1), (.70, 1), (.70, -.3), (.35, -.3), (.35, .3)]); u = np.interp(k, np.linspace(0, 1, 6), sq[:, 0]); h = np.interp(k, np.linspace(0, 1, 6), sq[:, 1]); q = np.floor(t * 11 / (2 * np.pi)) + u; an = q / 11 * 2 * np.pi; z = -.17 + h * .16; r = ra(z) + .008; tubo(np.stack([r * np.cos(an), r * np.sin(an), z], 1), .016, d, 6)
    ol = No('oleo'); lq = ol.fim(ol('BsdfPrincipled', Base_Color=(*srgb('#e0980c'), 1), Roughness=.03, IOR=1.45, Transmission_Weight=.45, Emission_Color=(*srgb('#e08a08'), 1), Emission_Strength=.22, Coat_Weight=1.0)); torno([(0, .965), (.22, .96), (.27, .985), (.20, .99), (0, .985)], lq, 48); q0 = math.radians(-118); G = lambda g, r, z: (r * math.cos(g), r * math.sin(g), z); C = curva([G(q0, .24, .995), G(q0, .345, 1.01), G(q0, .37, .93), G(q0, .255, .72), G(q0, .30, .55), G(q0, .56, .33), G(q0 + .04, .685, .02), G(q0 + .05, .700, -.12)], 90); tubo(C, np.interp(np.linspace(0, 1, 90), [0, .15, .5, .85, 1], [.06, .055, .042, .050, .075]), lq, 18); esfera(C[-1], .080, lq, 24, (1, .8, 1.35)); tubo(curva([G(q0 + .35, .30, 1.0), G(q0 + .35, .362, .95), G(q0 + .35, .30, .84), G(q0 + .36, .262, .74)], 30), np.linspace(.035, .032, 30), lq, 14); esfera(G(q0 + .36, .265, .73), .042, lq, 18, (1, .8, 1.4))
@guarda
def foto_barro(cor):
    n = No('barro'); v = n.mapa(); g = n.ruido(3, 9, .6, v, .65); f = n.ruido(30, 6, 0, v); t = n.ruido(1.2, 4, .1, n.mapa((2, 2, 60))); c = srgb(cor); fo = n.det('clay_plaster', .5); b = n.rampa(g, (.3, tuple(x * .55 for x in c)), (.7, tuple(min(1, x * 1.35) for x in c))); b = b if fo is None else n.mist(.8, b, n.mist(1.0, b, n.cinza(fo), 'MULTIPLY')); b = n.mist(n.rampa(n.ruido(1.6, 6, .8, v), (.58, 0.0), (.75, .5)), b, srgb('#3a1a0c')); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.25), (.3, 1.0), (.9, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, .85), b, srgb('#2a1006')); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.62, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', t, .8), n.conta('MULTIPLY', f, .4)), .35, .02)))
@item('frasco-elixir', rot=8, inc=12)
def _():
    l, m = ouro(), lavrado('#f0b948'); P = [(0, -1.0), (.42, -1.0), (.66, -.55), (.66, -.25), (.42, .20), (.23, .42), (.205, .64), (.29, .71), (.30, .78)]; frasco3(P, .06, liq_m('#7a10dc', '#ff80ff', .75, '#1a0238'), vidro_v('#ecdcf4'), 8, claro='#ffc8ff', ang=8, bolhas=0); torno([(.36, -1.12), (.56, -1.11), (.59, -1.06), (.53, -.98), (.45, -.93), (.40, -.95)], m, 8, ang=20); torno([(.235, .42), (.30, .44), (.31, .52), (.27, .58), (.225, .60)], m, 8, ang=20); torno([(0, .70), (.30, .74), (.335, .82), (.27, .88), (.16, .95), (.12, 1.02), (.15, 1.06), (.10, 1.10), (0, 1.10)], m, 48, suave=1)
    torno([(0, 1.06), (.09, 1.10), (.17, 1.24), (.155, 1.34), (0, 1.50)], gema('#ff5ae0', .55), 8, ang=8); Q = lambda a, r, z: (r * math.cos(a), r * math.sin(a), z)
    for i in range(8): a = math.pi / 4 * i; tubo(np.array([Q(a, .45, -.97), Q(a, .685, -.56), Q(a, .685, -.24), Q(a, .445, .21), Q(a, .255, .44)]), .024, m, 10); esfera(Q(a, .69, -.40), .050, gema('#ffb020', .3) if i % 2 else gema('#e040c0', .4), 18, (1, 1, 1.3)); tubo(np.array([Q(a, .685, -.25), Q(a + math.pi / 4, .685, -.25)]), .016, l, 8); tubo(np.array([Q(a, .685, -.55), Q(a + math.pi / 4, .685, -.55)]), .016, l, 8)
# ================================================================ joias
@guarda
def gema_l(cor, luz=.25, claro=None, esc=5.0):
    """Pedra lapidada: cada faceta com um tom (pela normal), brilho seco e fundo profundo, como cristal de verdade."""
    n = No('gema_l'); c = srgb(cor); k = srgb(claro) if claro else tuple(min(1, x * 1.6 + .25) for x in c); N = n('NewGeometry', 3); d = [n('SeparateXYZ', i, Vector=N) for i in range(3)]; f = n.conta('FRACT', n.conta('ADD', n.conta('MULTIPLY', d[0], 3.7), n.conta('ADD', n.conta('MULTIPLY', d[1], 5.3), n.conta('MULTIPLY', d[2], 7.1)))); g = n('RGBToBW', Color=n('TexVoronoi', 1, dict(feature='F1'), Vector=n.mapa(), Scale=esc)); b = n.rampa(n.conta('ADD', n.conta('MULTIPLY', f, .45), n.conta('MULTIPLY', g, .55)), (.10, tuple(x * .10 for x in c)), (.40, tuple(x * .55 for x in c)), (.70, c), (.95, k)); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.05, IOR=1.5, Transmission_Weight=.12, Emission_Color=b, Emission_Strength=luz, Coat_Weight=.6, Coat_Roughness=.01, Coat_IOR=1.5))
def lapida(r, mat, n=8, mesa=.56, coroa=.34, pav=.86, esc=(1, 1), tipo='brilhante'):
    """Lapidação brilhante: mesa, estrelas, beiras, cintura e pavilhão, com o topo em +z."""
    a = lambda k, d=0.0: np.array([2 * math.pi * (i + d) / k for i in range(k)]); R = lambda rr, z, an: [(rr * math.cos(t) * esc[0] * r, rr * math.sin(t) * esc[1] * r, z * r) for t in an]
    V = R(mesa, coroa, a(n)) + R(.80, coroa * .56, a(n, .5)) + R(1, .03, a(2 * n)) + R(1, -.03, a(2 * n)) + R(.62, -pav * .42, a(n, .5)) + [(0, 0, -pav * r)]; T, S_, G, H, P, C = 0, n, 2 * n, 4 * n, 6 * n, 7 * n; F = [tuple(range(n))]
    for i in range(n):
        j = (i + 1) % n; F += [(T + i, S_ + i, T + j), (T + i, G + 2 * i, S_ + i), (T + i, S_ + (i - 1) % n, G + 2 * i), (S_ + i, G + 2 * i, G + 2 * i + 1), (S_ + i, G + 2 * i + 1, G + (2 * i + 2) % (2 * n))]
        for q in (2 * i, 2 * i + 1): F.append((G + q, H + q, H + (q + 1) % (2 * n), G + (q + 1) % (2 * n)))
        F += [(H + 2 * i, P + i, H + 2 * i + 1), (H + 2 * i + 1, P + i, H + (2 * i + 2) % (2 * n)), (H + (2 * i + 2) % (2 * n), P + i, C, P + j) if False else (P + i, C, H + (2 * i + 2) % (2 * n)), (H + (2 * i + 2) % (2 * n), C, P + j)]
    o = objeto(V, F, mat, ang=1); return o
def lapida_esm(l, w, mat, h=.30, pav=.55, k=.28):
    """Lapidação esmeralda: degraus retos e cantos cortados."""
    q = lambda s, z: [(x * s_, y * s_2, z) for x, y in ((-l + k, -w), (l - k, -w), (l, -w + k), (l, w - k), (l - k, w), (-l + k, w), (-l, w - k), (-l, -w + k)) for s_, s_2 in ((s, 1 - (1 - s) * l / w if True else s),)]; return loft(np.array([q(.62, h), q(.62, h - .001), q(.80, h * .66), q(.93, h * .28), q(1, 0), q(1, -.05), q(.82, -pav * .45), q(.60, -pav * .8), q(.45, -pav)]), mat, ang=1)
@item('gema', inc=20)
def _():
    a = cena(); lapida(.86, gema_l('#d00418', .30, '#ff9a90'), 8); move(a, (0, .05, .10), (50, 0, 14)); a = cena(); lapida_esm(.44, .32, gema_l('#04903c', .28, '#a0ffc0'), .20, .36, .12); move(a, (-.84, -.62, -.44), (52, 0, 24)); a = cena(); lapida(.44, gema_l('#0a38d8', .32, '#a0c8ff'), 8, esc=(1.25, 1)); move(a, (.86, -.60, -.42), (48, 0, -20)); a = cena(); lapida(.22, gema_l('#f0a000', .28, '#fff0a0'), 6); move(a, (.18, -.98, -.62), (40, 0, 12)); a = cena(); lapida(.16, gema_l('#d8ecff', .22, '#ffffff'), 8); move(a, (-.30, -1.02, -.66), (30, 0, 40)); a = cena(); lapida(.19, gema_l('#8a10d0', .30, '#e8b0ff'), 6); move(a, (1.22, -.20, -.60), (56, 0, -50))
@item('anel', inc=12)
def _():
    l, m = ouro(), lavrado('#f0b948'); t = np.linspace(0, 2 * np.pi, 180, endpoint=False); s = np.array([(-.17, .0), (-.165, .055), (-.12, .085), (0, .095), (.12, .085), (.165, .055), (.17, 0), (.14, -.04), (0, -.055), (-.14, -.04)]); w = .82 + .50 * np.clip(np.sin(t), 0, 1) ** 5; h = 1 + .45 * np.clip(np.sin(t), 0, 1) ** 8; A = [np.stack([(.92 + s[:, 1] * h_) * math.cos(a), s[:, 0] * w_, (.92 + s[:, 1] * h_) * math.sin(a)], 1) for a, w_, h_ in zip(t, w, h)]; loft(np.array(A + A[:1]), m, tampas=False, ang=60); [tubo(np.stack([(.92 + .072 * h) * np.cos(t), y * w, (.92 + .072 * h) * np.sin(t)], 1), .017, l, 8, True) for y in (-.155, .155)]
    a = cena(); torno([(.10, -.16), (.24, -.10), (.34, .02), (.375, .10), (.355, .115), (.30, .10), (.10, .0)], m, 60, suave=1, ang=60); lapida(.345, gema_l('#d00418', .34, '#ff9a90'), 8, coroa=.42); poe(ob(), (0, 0, .145))
    for i in range(8): q = 2 * math.pi * (i + .5) / 8; varre(curva([(.36 * math.cos(q), .36 * math.sin(q), .04), (.385 * math.cos(q), .385 * math.sin(q), .16), (.33 * math.cos(q), .33 * math.sin(q), .24)], 16), lambda u: (.030 * (1 - .4 * u), .030 * (1 - .4 * u)), l, cima=(-math.sin(q), math.cos(q), .01)); esfera((.325 * math.cos(q), .325 * math.sin(q), .245), .030, l, 14)
    move(a, (0, 0, 1.06)); [(lapida(.085, gema_l('#eef6ff', .25, '#ffffff'), 6), poe(ob(), (1.055 * math.cos(b) * 1.06, 0, 1.055 * math.sin(b) * 1.06), (0, 90 - math.degrees(b), 0))) for b in (math.radians(58), math.radians(46), math.radians(122), math.radians(134))]; [folha_g((.93 * math.cos(b), -.165, .93 * math.sin(b)), (-math.sin(b) * s, 0, math.cos(b) * s), .26, l, .4) for b, s in ((math.radians(64), 1), (math.radians(116), -1))]; gira_tudo(0, 34, 14)
def elos(C, r, mat, g=.26, along=1.35): return corrente(C, r, mat, g, along)
@item('colar', inc=0)
def _():
    l, m = ouro(), lavrado('#f0b948'); w = np.linspace(math.radians(-86), math.radians(266), 190); C = np.stack([.86 * np.cos(w), .10 * np.sin(w * 2), .84 + .92 * np.sin(w)], 1); C[:, 0] *= 1 - .12 * np.cos(w * 1) * 0; elos(C, .052, l, .28, 1.4); [esfera((C[i][0], C[i][1], C[i][2]), .062, gema('#1a9a88', .3), 20) for i in (34, 58, 131, 155)]
    a = cena(); torno([(0, -.045), (.40, -.045), (.43, -.02), (.42, .02), (.37, .045), (.33, .035), (.30, .05), (0, .05)], m, 90, suave=1, ang=60)
    for i in range(12): q = 2 * math.pi * i / 12; g = i % 3 == 0; asa3(m if not g else l, q, .40, .30 if g else .17, .105 if g else .075)
    [esfera((.365 * math.cos(q), .365 * math.sin(q), .048), .020, l, 12) for q in np.linspace(0, 2 * np.pi, 30, endpoint=False)]; torno([(.24, .03), (.285, .04), (.29, .085), (.255, .11), (.235, .10)], l, 60, suave=1); esfera((0, 0, .075), .245, gema('#12a888', .35), 48, (1, 1, .55)); [torno([(0, .02), (.052, .02), (.056, .05), (.04, .06), (0, .06)], l, 24) and poe(ob(), (.50 * math.cos(q), .50 * math.sin(q), .0)) for q in np.radians([0, 90, 180, 270])]; [esfera((.50 * math.cos(q), .50 * math.sin(q), .065), .038, gema('#d01020', .3), 18, (1, 1, .7)) for q in np.radians([0, 90, 180, 270])]; move(a, (0, 0, -.72), (90, 0, 0))
    tubo(np.stack([.075 * np.cos(A40), 0 * A40, .02 + .075 * np.sin(A40)], 1), .024, l, 10, True); esfera((0, 0, -1.50), .030, l, 14); elos(np.array([(0, 0, -1.42), (0, 0, -1.56)]), .030, l); g_ = torno([(0, .30), (.02, .28), (.075, .10), (.085, .03), (.06, -.04), (0, -.07)], gema_l('#12a888', .3, '#c0fff0'), 8, ang=8); poe(g_, (0, 0, -1.88)); torno([(.0, .33), (.03, .31), (.05, .22), (.03, .22)], l, 16); poe(ob(), (0, 0, -1.88))
def asa3(mat, q, r0, comp, l0):
    """Raio de sol com quilha, deitado no plano xy."""
    t = np.linspace(0, 1, 16); V = np.array([[(( r0 + comp * u) * math.cos(q) - s * l0 * (1 - u) ** .9 * math.sin(q), (r0 + comp * u) * math.sin(q) + s * l0 * (1 - u) ** .9 * math.cos(q), h * (1 - .7 * u)) for s, h in ((-1, 0), (-.5, .022), (0, .055), (.5, .022), (1, 0), (0, -.03))] for u in t]); return loft(V, mat, ang=20)
@item('calice', inc=16)
def _():
    l, m = ouro(), lavrado('#f0b948', esc=.8); torno([(0, -1.20), (.56, -1.20), (.60, -1.17), (.585, -1.12), (.50, -1.08), (.44, -1.04), (.28, -.96), (.13, -.86), (.095, -.74), (.10, -.66), (.17, -.60), (.205, -.52), (.17, -.44), (.10, -.38), (.095, -.30), (.13, -.22), (.30, -.12), (.52, .02), (.64, .22), (.685, .46), (.685, .74), (.72, .92), (.735, .98), (.715, 1.0), (.69, .97), (.655, .74), (.655, .46), (.60, .24), (.45, .08), (0, -.02)], l, 96, suave=2, ang=60)
    faixa_t([(.700, .20 + .22), (.712, .44), (.712, .70), (.700, .72)], m); [torno([(r - .02, z - .016), (r + .014, z), (r - .02, z + .016)], l, 96) for r, z in ((.712, .42), (.712, .73), (.535, -1.10))]
    for i in range(8): a = math.pi / 4 * i + .2; c = Vector((math.cos(a), math.sin(a), 0)); x = cena(); torno([(.075, 0), (.108, .005), (.112, .025), (.085, .045), (.075, .04)], l, 32, suave=1); esfera((0, 0, .022), .082, gema('#c80c20' if i % 2 else '#1040c8', .35), 28, (1, 1, .6)); move(x, c * .705 + Vector((0, 0, .57)), (0, 90, math.degrees(a))); esfera(c.xyz * .20 + Vector((0, 0, -.52)), .042, gema('#1a9a50', .3), 16)
    for i in range(12): a = math.pi / 6 * i; o = folha_g((0, 0, 0), (0, 0, 1), .30, m, .42); poe(o, (0, -.0, 0), (38, 0, 0)); poe(o, (0, -.14, -.22)); poe(o, rot=(0, 0, math.degrees(a)))
    vi = No('vinho'); v = vi.fim(vi('BsdfPrincipled', Base_Color=(*srgb('#5a0414'), 1), Roughness=.04, Coat_Weight=1.0, Emission_Color=(*srgb('#7a0818'), 1), Emission_Strength=.10)); torno([(0, .70), (.655, .70)], v, 64)
def faixa_t(p, m): return torno(p, m, 96, tampas=False, ang=60)
@item('chave', rot=45, giro=18, inc=-8)
def _():
    m, l = lavrado('#d8a040'), latao(); torno([(0, -1.52), (.055, -1.52), (.075, -1.48), (.070, -1.40), (.070, .30), (.10, .32), (.12, .38), (.09, .44), (.085, .50), (.115, .55), (.15, .63), (.12, .72), (.07, .76), (.06, .82), (0, .84)], m, 44, suave=1, ang=60); [torno([(.065, z - .03), (.098, z - .02), (.104, z), (.098, z + .02), (.065, z + .03)], l, 36) for z in (-.70, -.62, -1.42)]
    for (x, z), q in (((-.27, .98), 0), ((.27, .98), 0), ((0, 1.38), 0)): tubo(np.stack([x + .235 * np.cos(A40), 0 * A40, z + .235 * np.sin(A40)], 1), [(.062, .050)] * 40, m, 18, True); [esfera((x + .235 * math.cos(b), -.055, z + .235 * math.sin(b)), .017, l, 10) for b in np.linspace(0, 2 * np.pi, 12, endpoint=False)]; esfera((x, 0, z), .0, l, 8)
    esfera((0, 0, 1.10), .125, l, 28, (1, .75, 1)); esfera((0, -.075, 1.10), .070, gema('#c01020', .4), 24, (1, .6, 1)); torno([(.0, 1.60), (.05, 1.60), (.06, 1.66), (.035, 1.71), (0, 1.73)], l, 20); [esfera((s * .53, 0, .98), .055, l, 18) for s in (-1, 1)]
    F = 'M.03,-1.42 L.52,-1.42 L.52,-1.30 L.40,-1.30 L.40,-1.20 L.52,-1.20 L.52,-1.02 L.40,-1.02 L.40,-1.10 L.28,-1.10 L.28,-.92 L.52,-.92 L.52,-.76 L.03,-.76Z'; cp(F, lambda d, x, z: .040 + min(d, .012), m, niveis=(.006, .014, .03), passo=.04); C = curva([(.28, 0, 1.18), (.62, -.05, 1.38), (.92, -.05, 1.02), (.98, -.05, .60), (.80, -.05, .22)], 90); elos(C, .058, l, .28, 1.3)
@item('moeda', inc=30)
def _():
    g = np.random.default_rng(5)
    @guarda
    def cunho(cor, sujo): n = No('cunho'); c = srgb(cor); v = n.mapa(); q = n.ruido(3, 7, .5, v); f = n.ruido(24, 5, 0, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.05), (.3, 1.0), (.95, 0.0)); b = n.mist(n.conta('ADD', n.conta('MULTIPLY', ao, .85), n.conta('MULTIPLY', n.rampa(q, (.5, 0.0), (.8, 1.0)), .3), prende=True), c, srgb(sujo)); return n.fim(n('BsdfPrincipled', Base_Color=b, Metallic=.95, Roughness=n.conta('ADD', .24, n.conta('MULTIPLY', f, .12)), Normal=n.relevo(f, .10, .01)))
    M = [cunho('#f0b840', '#4a2206'), cunho('#e4e4e8', '#26242a'), cunho('#d07840', '#30120a')]
    def coroa_(m, r=.27):
        a = cena(); k = 1 + .010 * np.cos(np.linspace(0, 2 * np.pi, 200, endpoint=False) * 3 + g.uniform(0, 6)); an = np.linspace(0, 2 * np.pi, 200, endpoint=False); A = [np.stack([rr * k * (1 + (.012 * np.sin(an * 40) if e else 0)) * np.cos(an), rr * k * (1 + (.012 * np.sin(an * 40) if e else 0)) * np.sin(an), 0 * an + z], 1) for rr, z, e in ((.001, -.022, 0), (r * .86, -.022, 0), (r * .88, -.032, 0), (r * .97, -.032, 0), (r, -.024, 1), (r, .024, 1), (r * .97, .032, 0), (r * .88, .032, 0), (r * .86, .020, 0), (.001, .020, 0))]; loft(np.array(A), m, ang=40); s = [(math.cos(math.radians(90 + 36 * i)) * r * (.60 if i % 2 == 0 else .25), math.sin(math.radians(90 + 36 * i)) * r * (.60 if i % 2 == 0 else .25)) for i in range(10)]; c = (0, 0)
        V = [(0, 0, .040)] + [(x, y, .021) for x, y in s]; objeto(V, [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], m, ang=5); [esfera((r * .76 * math.cos(b), r * .76 * math.sin(b), .020), .011, m, 8) for b in np.linspace(0, 2 * np.pi, 22, endpoint=False)]; return a
    def pilha(x, y, n, m, z0=0.0): [move(coroa_(m), (x + g.normal(0, .014), y + g.normal(0, .014), z0 + .032 + i * .066), (g.normal(0, 1.2), g.normal(0, 1.2), g.uniform(0, 360))) for i in range(n)]
    pilha(-.42, .25, 7, M[0]); pilha(.10, .42, 11, M[0]); pilha(.58, .22, 5, M[1]); pilha(-.12, -.18, 4, M[0]); pilha(-.90, .02, 3, M[2])
    for x, y, m, r in ((-.62, -.42, 0, (0, 0)), (-.28, -.62, 0, (8, 10)), (.30, -.50, 0, (0, 0)), (.42, -.40, 0, (14, -14)), (.80, -.26, 1, (0, 0)), (.98, -.02, 2, (10, -12)), (.62, -.66, 2, (0, 0)), (-1.02, -.40, 1, (0, 0)), (.05, -.78, 1, (0, 0))): move(coroa_(M[m]), (x, y, .032 + abs(r[1]) * .004), (*r, g.uniform(0, 360)))
    move(coroa_(M[0]), (.30, .02, .26), (74, 0, 16))
# ================================================================ couro e pano: bolsas
from corpo3d import mao, juntas3, pose, alisa
def couro_b(cor='#6b3a1e', esc=1.15, **k): return foto('brown_leather', cor, **{**dict(esc=esc, uv='caixa', ruido=.35, forca=1.2, claro=1.05), **k})
def linho_b(cor='#b89a66', esc=1.0, id='rough_linen', **k): return foto(id, cor, **{**dict(esc=esc, uv='caixa', ruido=.45, forca=1.0, sujo=.75), **k})
def almof(X, Y, Z, c, r, e=.18):
    q = np.stack([abs(X - c[0]) - r[0] + e, abs(Y - c[1]) - r[1] + e, abs(Z - c[2]) - r[2] + e]); return np.sqrt((np.maximum(q, 0) ** 2).sum(0)) + np.minimum(q.max(0), 0) - e
def vinco_r(X, Y, Z, f=3.0, k=.03, s=0.0):
    """Dobras de couro: cristas finas entre partes estufadas."""
    a = nz(X, Y, Z, f, s); b = nz(X + .15 * a, Y, Z, f * 2.1, s + 3); return k * (np.exp(-(a / .16) ** 2) + .45 * np.exp(-(b / .16) ** 2)) - k * .35 * nz(X, Y, Z, f * .7, s + 7)
def correia(C, larg, esp, mat, lado=(1, 0, 0), pesponto=None, n=None, bico=0.0, furos=0, met=None):
    """Tira de couro com beira arredondada, costura dos dois lados e, se pedido, ponta em bico e furos."""
    C = np.asarray(C, float); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; L = np.asarray(lado, float); L = np.broadcast_to(L, C.shape) if L.ndim == 1 else L; W = L - T * (L * T).sum(1)[:, None]; W /= np.linalg.norm(W, axis=1)[:, None]; N = np.cross(T, W); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; w = np.full(len(C), larg / 2); 
    if bico: w = w * np.clip((d[-1] - d) / bico, 0.02, 1) ** .55
    s = [(-1, .0), (-.97, .7), (-.86, 1), (0, 1.12), (.86, 1), (.97, .7), (1, 0), (.95, -.8), (.8, -1), (-.8, -1), (-.95, -.8)]; o = loft(np.stack([C + W * (w * a)[:, None] + N * (esp / 2 * b) for a, b in s], 1), mat, ang=50)
    if pesponto:
        for k in (-1, 1):
            Q = C + W * (k * (w - larg * .13))[:, None] + N * (esp * .56); costura(Q, pesponto, larg * .30 if larg < .2 else .05, N)
            if bico: pass
    if furos: [poe(torno([(0, 0), (larg * .075, 0), (larg * .085, esp * .12), (0, esp * .10)], liso('#0c0604', .9), 14), C[i] + N[i] * esp * .55, tuple(math.degrees(a) for a in Vector((0, 0, 1)).rotation_difference(Vector(N[i])).to_euler())) for i in np.linspace(len(C) * .55, len(C) * .92, furos).astype(int)]
    return o, W, N
def costura(P, mat, passo=.045, N=None, raio=.0075, cheio=.62):
    """Pesponto: pontos inclinados, um pouco enterrados."""
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(2, int(d[-1] / passo)); f = lambda s: np.array([np.interp(s, d, P[:, i]) for i in range(3)]); V = []
    for i in range(n): a, b = f(i * passo), f((i + cheio) * passo); m = (a + b) / 2; q = np.asarray(N[min(len(N) - 1, int(np.interp(i * passo, d, range(len(P)))))]) if N is not None else np.array([0, -1, 0]); V.append(tubo(np.array([a - q * raio * .5, m + q * raio * .5, b - q * raio * .5]), raio, mat, 5))
    return V
def junta_obj(L, nome='j'):
    """Junta várias peças do mesmo material numa só (menos objetos)."""
    if not L: return
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); return L[0]
def fivela3(p, l, a, met, rot=(0, 0, 0), g=.022):
    """Fivela fundida: quadro arredondado, pino central e fuzilhão."""
    x = cena(); t = np.linspace(0, 2 * np.pi, 64, endpoint=False); Q = elipse_s(l, a, 64, 5); tubo(np.stack([Q[:, 0], 0 * t, Q[:, 1]], 1), [(g * 1.15, g * .85)] * 64, met, 12, True, cima=(0, 1, 0)); tubo(np.array([(0, .004, -a), (0, .004, a)]), g * .72, met, 10); tubo(curva([(0, -.012, 0), (l * .5, -g * 1.25, 0), (l * 1.02, -g * 1.5, 0)], 14), np.linspace(g * .75, g * .55, 14), met, 10); torno([(0, -a * .16), (g * 1.1, -a * .16), (g * 1.1, a * .16), (0, a * .16)], met, 16); move(x, p, rot)
def aba(pol, mat, y, esp=.035, passo=.035, borda=None, linha=None, dentro=.045):
    """Aba de bolsa: couro grosso com beira macia, vivo na borda e pesponto."""
    P = Polygon(traco(pol)[0]); o = chapa(np.array(P.exterior.coords), lambda d, x, z: esp * (1 - math.exp(-d / .018) * .75), mat, y=y, passo=passo, niveis=(.008, .02, .04, .08), ang=60); f = np.vectorize(y)
    if linha: c = np.array(shapely.segmentize(P.buffer(-dentro).exterior, .02).coords); costura(np.stack([c[:, 0], f(c[:, 0], c[:, 1]) - esp - .001, c[:, 1]], 1), linha, .055, raio=.0085)
    if borda: c = np.array(shapely.segmentize(P.exterior, .03).coords)[:-1]; tubo(np.stack([c[:, 0], f(c[:, 0], c[:, 1]) - esp * .3, c[:, 1]], 1), esp * .85, borda, 10, True)
    return o
def sobre(x, z0, z1, y, folga=.03, n=60, fim_=.10, ini=None):
    """Caminho de uma correia que acompanha a aba (sem entrar no couro)."""
    z = np.linspace(z0, z1, n); Y = np.array([y(x, q) for q in z]); from scipy.ndimage import gaussian_filter1d; Y = np.minimum(Y, gaussian_filter1d(Y, 3, mode='nearest')) - folga; C = np.stack([0 * z + x, Y, z], 1); return np.vstack([np.asarray(ini, float).reshape(-1, 3), C]) if ini is not None else C
LINHA = lambda: corda_m('#dcc08a')
def rolo3(c, larg, r, mat, giros=3.0, esp=.030, eixo=0):
    """Rolo de tecido ou pergaminho em espiral, com espessura."""
    a = np.linspace(0, giros * 2 * np.pi, int(giros * 60)); q = r - (esp * 1.45) * (giros * 2 * np.pi - a) / 2 / np.pi; q = np.maximum(q, .02); P = np.stack([q * np.cos(a), q * np.sin(a)], 1); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 1], -T[:, 0]], 1); C = np.vstack([P + N * esp / 2, (P - N * esp / 2)[::-1]]); xs = np.array([-larg / 2, -larg / 2 + esp * .4, -larg / 4, 0, larg / 4, larg / 2 - esp * .4, larg / 2]); o = loft(np.stack([np.stack([0 * C[:, 0] + x, C[:, 0] * k, C[:, 1] * k], 1) for x, k in zip(xs, (.985, 1, .995, .985, .995, 1, .985))]), mat, ang=60); return poe(o, c)
@item('mochila', inc=0)
def _():
    m, e, l, li = couro_b('#7a4622'), couro_b('#40210f'), latao(), LINHA(); volume(lambda X, Y, Z: almof(X, Y, Z, (0, 0, 0), (.84 - .05 * Z + .04 * np.cos(Z * 2.4), .46 + .05 * np.cos(Z * 1.8), .97), .26) + vinco_r(X, Y, Z, 3.0, .026), ((-1.1, 1.1), (-.8, .8), (-1.2, 1.2)), .022, m, 3); ya = lambda x, z: -.545 + .50 * max(0, (z - .60) / .40) ** 2.4 - .02 * math.cos(x * 3) + .05 * max(0, abs(x) - .62) ** 1 + .012 * math.sin(x * 9 + z * 7); aba('M-.84,1.02 L.84,1.02 C.90,.60 .87,.30 .77,.04 C.45,-.16 -.45,-.16 -.77,.04 C-.87,.30 -.90,.60 -.84,1.02Z', m, ya, .034, .035, e, li)
    for s in (-1, 1):
        volume(lambda X, Y, Z: almof(X, Y, Z, (s * .47, -.52, -.50), (.29 + .03 * np.cos(Z * 4), .19, .35), .13) + vinco_r(X, Y, Z, 5.0, .014, s), ((s * .47 - .4, s * .47 + .4), (-.85, -.25), (-.95, 0)), .018, m, 2); yb = lambda x, z: -.735 + .22 * max(0, (z + .30) / .16) ** 2; aba(f'M{s*.47-.30},-.13 L{s*.47+.30},-.13 C{s*.47+.32},-.26 {s*.47+.31},-.36 {s*.47+.27},-.42 C{s*.47+.12},-.50 {s*.47-.12},-.50 {s*.47-.27},-.42 C{s*.47-.31},-.36 {s*.47-.32},-.26 {s*.47-.30},-.13Z', m, yb, .024, .03, e, li, .035); correia(np.array(curva([(s * .47, -.70, -.12), (s * .47, -.785, -.30), (s * .47, -.785, -.50), (s * .47, -.72, -.66)], 30)), .13, .035, e, pesponto=li); fivela3((s * .47, -.82, -.40), .095, .085, l, (0, 90, 0)); C = sobre(s * .47, 1.0, -.14, ya, .058); correia(C, .14, .040, e, pesponto=li, bico=.08); fivela3((s * .47, -.645, .22), .10, .09, l, (0, 90, 0))
    p, p2 = linho_b('#3f6650', 1.0), linho_b('#7a9a86', 1.0); [rolo3((0, .02, 1.27), 2.02, .285, p, 3.4, .046)]; [correia(np.stack([0 * A40 + s * .47, .02 + .315 * np.cos(np.linspace(0, 2 * np.pi, 40)), 1.27 + .315 * np.sin(np.linspace(0, 2 * np.pi, 40))], 1), .12, .035, e, pesponto=li) for s in (-1, 1)]; [fivela3((s * .47, -.32, 1.27), .085, .08, l, (0, 90, 0)) for s in (-1, 1)]
    [correia(np.array(curva([(s * .50, .44, .88), (s * .92, .74, .40), (s * .96, .70, -.45), (s * .62, .42, -.88)], 60)), .20, .055, e, pesponto=li) for s in (-1, 1)]; volume(lambda X, Y, Z: almof(X, Y, Z, (.98, -.05, -.42), (.14, .22, .30), .10) + vinco_r(X, Y, Z, 5, .012), ((.7, 1.25), (-.4, .3), (-.85, 0)), .02, m, 2); torno([(0, -.40), (.12, -.40), (.135, -.34), (.13, .18), (.10, .25), (.06, .30), (.06, .38), (0, .38)], metal('#b8bcc6', .28), 36, suave=1); poe(ob(), (1.0, -.05, -.12)); gira_tudo(0, 26, 12)
@item('lugar-bolsa', inc=0)
def _():
    m, e, l, li = couro_b('#8a5228'), couro_b('#40210f'), latao(), LINHA(); volume(lambda X, Y, Z: almof(X, Y, Z, (0, 0, -.18), (1.0 + .05 * np.cos(Z * 2.4), .35 + .05 * np.cos(Z * 2), .70), .22) + vinco_r(X, Y, Z, 3.0, .024, 1), ((-1.3, 1.3), (-.7, .7), (-1.15, .8)), .024, m, 3); ya = lambda x, z: -.435 + .46 * max(0, (z - .28) / .26) ** 2.2 + .010 * math.sin(x * 8 + z * 6); aba('M-1.0,.55 L1.0,.55 C1.06,.20 1.02,-.10 .88,-.36 C.5,-.54 -.5,-.54 -.88,-.36 C-1.02,-.10 -1.06,.20 -1.0,.55Z', m, ya, .034, .035, e, li)
    for s in (-1, 1): correia(sobre(s * .46, .54, -.66, ya, .058), .16, .040, e, pesponto=li, bico=.09, furos=3); fivela3((s * .46, -.545, -.24), .125, .105, l, (0, 90, 0), .026); correia(np.array(curva([(s * .97, 0, .10), (s * 1.02, 0, .52)], 12)), .18, .045, e, (0, 1, 0), li); tubo(np.stack([s * 1.02 + .0 * A40, .11 * np.cos(A40), .60 + .10 * np.sin(A40)], 1), .024, l, 12, True); fivela3((s * .86, .035, 1.18) if s > 0 else (9, 9, 9), .10, .10, l, (0, 32, 0), .022) if False else None
    t = np.linspace(0, 1, 90); C = np.array(curva([(-1.02, 0, .62), (-1.0, .02, 1.05), (-.62, .06, 1.52), (0, .08, 1.66), (.62, .06, 1.52), (1.0, .02, 1.05), (1.02, 0, .62)], 100)); correia(C, .17, .045, e, (0, 1, 0), li); cp(TREVO, lambda d, x, z: .018 + min(d, .02), l); poe(ob(), (0, -.475, -.08), esc=.55); gira_tudo(0, 24, 14)
TREVO = 'M0,.42 C.10,.30 .20,.30 .30,.30 C.30,.20 .30,.10 .42,0 C.30,-.10 .30,-.20 .30,-.30 C.20,-.30 .10,-.30 0,-.42 C-.10,-.30 -.20,-.30 -.30,-.30 C-.30,-.20 -.30,-.10 -.42,0 C-.30,.10 -.30,.20 -.30,.30 C-.20,.30 -.10,.30 0,.42Z'
def saco3(mat, cord, H=1.0, R=.74, boca=.36, folho=.42, seed=0, vin=.030, pesc=.0, n=18, met=None):
    """Saco de pano cheio, franzido no pescoço, com cordão e boca aberta em pregas."""
    a = np.linspace(0, 2 * np.pi, 240, endpoint=False); g = np.random.default_rng(seed); fa = g.uniform(0, 6, 6); Z = np.r_[np.linspace(-.92, .52, 90), np.linspace(.53, .53 + folho, 40)]; A = []
    pr = lambda q: np.sin(a * n + 1.4 * np.sin(a * 3 + fa[0]) + fa[1])
    for z in Z:
        if z <= .52: u = (z + .92) / 1.44; r = R * np.interp(u, [0, .02, .06, .16, .36, .58, .78, .90, 1], [.02, .52, .74, .95, 1.03, .98, .72, .50, boca]); k = np.clip((u - .45) / .55, 0, 1) ** 1.6; r = r * (1 + .055 * k * pr(u) * 1.4 + .030 * np.sin(a * 2 + fa[2] + u * 2) + .020 * np.sin(a * 5 + fa[3] + u * 6) * (1 - k)); zz = z + .02 * np.sin(a * 3 + fa[4]) * u
        else: v = (z - .53) / folho; r = R * (boca + (.98 * boca + .16) * v ** 1.25) * (1 + (.10 + .16 * v) * pr(1)); zz = z + (.05 * np.sin(a * 4 + fa[5]) + .03 * pr(1)) * v
        A.append(np.stack([r * np.cos(a), r * np.sin(a), zz + 0 * a], 1))
    T = A[-1]; [A.append(np.stack([T[:, 0] * k, T[:, 1] * k, T[:, 2] + d], 1)) for k, d in ((.985, .012), (.955, .0))]; B = A[90:130][::-1]; [A.append(q * [.93, .93, 1]) for q in B]; o = loft(np.array(A), mat, tampas=False, ang=80); v = verts(o); nr = normais(o); k = np.clip((.40 - v[:, 2]) / .3, 0, 1); poe_v(o, v - nr * (vinco_r(v[:, 0], v[:, 1], v[:, 2], 3.2, vin, seed) * k)[:, None])
    rr = R * boca * 1.10; w = np.linspace(0, 4 * np.pi, 260); C = np.stack([(rr + .018) * np.cos(w), (rr + .018) * np.sin(w), .50 + .055 * w / (4 * np.pi) - .03], 1); tranca_c(C, .030, cord); p = np.array([.05, -rr - .05, .50]); esfera(p, .058, cord, 20)
    for s, L in ((-1, .52), (1, .66)): D = np.array(curva([p, p + [s * .10, -.10, -.08], p + [s * .15 + .02, -.20, -L * .55], p + [s * .14 + .04, -.24, -L]], 50)); tranca_c(D, .026, cord); (torno([(0, .03), (.034, .02), (.05, -.06), (.055, -.14), (0, -.16)], met, 24, suave=1), poe(ob(), D[-1])) if met else [tubo(curva([D[-1], D[-1] + [g.normal(0, .03), g.normal(0, .02), -.06], D[-1] + [g.normal(0, .045), g.normal(0, .02), -.13]], 6), .010, cord, 5) for _ in range(14)]
def tranca_c(C, r, mat, passo=None):
    """Cordão torcido de três fios."""
    from coisas import trancada
    return trancada(np.asarray(C, float), r, mat, passo or r * 4.4)
@item('saco', giro=10, inc=16)
def _():
    m = linho_b('#b8976a', .8, 'burlap' if mapas('burlap') else 'rough_linen'); saco3(m, corda_m('#7a5a30'), seed=2); a = cena(); q = cp('M-.24,-.24 L.24,-.24 L.22,.24 L-.26,.22Z', lambda d, x, z: .012, linho_b('#8a6a40', .9), y=lambda x, z: -.02 + .55 * x * x + .35 * z * z); li = corda_m('#e8d8a8'); F = np.array(shapely.segmentize(Polygon(traco('M-.21,-.21 L.21,-.21 L.19,.21 L-.23,.19Z')[0]).exterior, .02).coords); costura(np.stack([F[:, 0], -.036 + .55 * F[:, 0] ** 2 + .35 * F[:, 1] ** 2, F[:, 1]], 1), li, .085, raio=.012); move(a, (-.10, -.765, -.34), (-4, 0, -6)); moedas_soltas(((.66, -.66, 20), (.90, -.38, -15), (.48, -.92, 60), (.78, -.70, 5), (1.02, -.66, 40)), -.90)
def moedas_soltas(L, z, r=.17, cor='#f0b840', sujo='#4a2206'):
    g = np.random.default_rng(3); m = ouro()
    for i, (x, y, q) in enumerate(L): a = cena(); torno([(0, -.022), (r * .86, -.022), (r * .88, -.030), (r * .97, -.030), (r, -.02), (r, .02), (r * .97, .030), (r * .88, .030), (r * .86, .018), (0, .018)], m, 60, ang=40); s = [(math.cos(math.radians(90 + 36 * k)) * r * (.60 if k % 2 == 0 else .25), math.sin(math.radians(90 + 36 * k)) * r * (.60 if k % 2 == 0 else .25)) for k in range(10)]; objeto([(0, 0, .036)] + [(u, v, .019) for u, v in s], [(0, 1 + k, 1 + (k + 1) % 10) for k in range(10)], m, ang=5); move(a, (x, y, z + .035 + (.055 if i % 3 == 0 and i else 0)), (g.uniform(-9, 9), g.uniform(-9, 9), q))
@item('bolsa-de-componentes', giro=8, inc=14)
def _():
    saco3(couro_b('#6a3a78', 1.1), pano('#d8a840', None, 1.2, .6), seed=5, vin=.036, n=16, met=ouro()); g = np.random.default_rng(4); f1, f2 = folha_m('#4c7a28'), folha_m('#7a9a3a'); ca = madeira('#5a6a30', '#28300f', 1.5)
    for i in range(9):
        a = -1.05 + i * .26; C = np.array(curva([(.16 * a, .06 * math.sin(i * 2), .55), (.30 * a, .05 * math.sin(i * 2), .95), (.62 * a + .03, .08 * math.sin(i * 3) - .02, 1.36 - .22 * abs(a) + .08 * (i % 2))], 24)); tubo(C, np.linspace(.018, .007, 24), ca, 6); d = C[-1] - C[-6]; d /= np.linalg.norm(d)
        for k in range(5): p = C[9 + 3 * k]; [folha3(p, d * .7 + np.array([s * d[2], .1 * (k % 2) - .1, -s * d[0]]) * .8, .26 - .028 * k, f1 if i % 3 else f2) for s in (-1, 1)]
        folha3(C[-1], d, .20, f1 if i % 3 else f2)
    a = cena(); frasco3([(0, -.34), (.14, -.34), (.185, -.29), (.185, .10), (.09, .22), (.085, .34), (.115, .37)], .06, liq_m('#c00850', '#ff60a0', .5), e=.022, bolhas=6); torno([(0, .24), (.066, .25), (.078, .46), (0, .48)], cortica(), 24); move(a, (.86, -.42, -.55), (0, 16, 0)); [(cristal(c, h, 7 + i), poe(ob(), p, r)) for i, (c, h, p, r) in enumerate((('#28b8e0', .50, (-.74, -.52, -.86), (18, -50, 0)), ('#28b8e0', .36, (-.86, -.44, -.86), (10, -20, 0)), ('#9a40f0', .46, (-.50, -.74, -.86), (30, 40, 20)), ('#9a40f0', .30, (-.62, -.80, -.86), (30, -10, 0))))]
def folha3(p, d, tam, mat, ab=.34):
    """Folha com nervura, ondulada."""
    d = np.array(d, float); d /= np.linalg.norm(d); l = np.cross(d, [0, 1, 0]); l /= np.linalg.norm(l) + 1e-9; n = np.cross(l, d); u = np.linspace(-1, 1, 9); t = np.linspace(0, 1, 18); return loft(np.array([np.asarray(p) + d * (k * tam) + l * (u * tam * ab * math.sin(min(k * 2.6 + .12, 3.13)) ** .85 * (1 + .06 * math.sin(k * 40)))[:, None] + n * (tam * (.20 * np.abs(u) * ab - .16 * k * k + .02 * np.sin(k * 14 + u * 3)))[:, None] for k in t]), mat, fecha=False, tampas=False, ang=70)
def cristal(cor, h, seed=1): g = np.random.default_rng(seed); w = h * .24; n = 6; a = np.linspace(0, 2 * np.pi, n, endpoint=False) + g.uniform(0, 1); r = w * g.uniform(.8, 1.15, n); return loft(np.array([np.stack([r * k * np.cos(a), r * k * np.sin(a), z + g.uniform(-.03, .03, n) * h * (k > .1)], 1) for k, z in ((.85, -.05), (1, h * .1), (.94, h * .70), (.04, h))]), gema_l(cor, .30, None, 6.0), ang=3)
@item('kit-de-cura', inc=0)
def _():
    m, e, l, li = couro_b('#b08e60'), couro_b('#5a3018'), latao(), LINHA(); volume(lambda X, Y, Z: almof(X, Y, Z, (0, 0, -.28), (.98 + .03 * np.cos(Z * 3), .43 + .03 * np.cos(Z * 2), .60), .16) + vinco_r(X, Y, Z, 3.2, .018, 2), ((-1.2, 1.2), (-.7, .7), (-1.05, .5)), .022, m, 3); ya = lambda x, z: -.49 + .44 * max(0, (z - .08) / .24) ** 2.2 + .008 * math.sin(x * 9 + z * 5); aba('M-.98,.32 L.98,.32 C1.02,.10 1.0,-.12 .93,-.36 C.5,-.46 -.5,-.46 -.93,-.36 C-1.0,-.12 -1.02,.10 -.98,.32Z', m, ya, .030, .035, e, li); cp('M0,-.34 C-.42,-.05 -.39,.27 -.18,.27 C-.07,.27 0,.20 0,.13 C0,.20 .07,.27 .18,.27 C.39,.27 .42,-.05 0,-.34Z', lambda d, x, z: .012 + min(d * .6, .045), linho_b('#b01424', 1.4), niveis=(.01, .03, .06, .1), passo=.04); poe(ob(), (0, -.515, -.13)); c = np.array(shapely.segmentize(Polygon(traco('M0,-.34 C-.42,-.05 -.39,.27 -.18,.27 C-.07,.27 0,.20 0,.13 C0,.20 .07,.27 .18,.27 C.39,.27 .42,-.05 0,-.34Z')[0]).buffer(.012).exterior, .02).coords); costura(np.stack([c[:, 0], 0 * c[:, 0] - .528, c[:, 1] - .13], 1), li, .07, raio=.011)
    for s in (-1, 1): correia(sobre(s * .66, .32, -.64, ya, .052), .13, .035, e, pesponto=li, bico=.07); fivela3((s * .66, -.565, -.28), .10, .088, l, (0, 90, 0))
    g = linho_b('#f0e8d6', 1.6, sujo=.5); [(rolo3((0, 0, 0), .44, r, g, k, .032), poe(ob(), (x, y, z), (0, 0, 76 + q))) for x, y, z, r, k, q in ((-.62, .05, .50, .215, 4, 0), (-.17, .10, .56, .245, 4.5, 8), (.18, -.10, .46, .16, 3, -6))]; a = cena(); frasco3([(0, -.50), (.17, -.50), (.21, -.45), (.21, .08), (.10, .22), (.095, .36), (.135, .40)], .02, liq_m('#c80014', '#ff5038', .6), e=.026, bolhas=8); torno([(0, .24), (.072, .25), (.088, .52), (0, .54)], cortica(), 24); move(a, (.62, .02, .62), (0, 9, 0)); [folha3((.42, .16, .30), (d, -.1, 1), .52, folha_m('#5a8a30')) for d in (-.35, .0, .32)]; gira_tudo(0, 20, 18)
