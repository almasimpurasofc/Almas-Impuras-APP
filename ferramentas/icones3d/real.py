"""Segunda geração dos ícones: escultura sobre anatomia, tecido simulado e materiais fotográficos.
   Precisa da pasta CC0 (variável de ambiente), baixada por baixa_cc0.py: tudo de domínio público (Poly Haven e Blender Studio)."""
from pecas import *
import os, glob
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
CC0 = os.environ.get('CC0', os.path.expanduser('~/.cache/icones-cc0'))
HBM = lambda: glob.glob(f'{CC0}/hbm/*/human_base_meshes_bundle.blend')[0]
S = lambda: bpy.context.scene
def traz(arq, nomes=None):
    with bpy.data.libraries.load(arq, link=False) as (a, b): b.objects = [o for o in a.objects if nomes is None or o in nomes]
    L = [o for o in b.objects if o]; [bpy.context.collection.objects.link(o) for o in L]; bpy.context.view_layer.update(); return L
def aplica(o, tri=False):
    """Congela modificadores e a posição na malha."""
    g = bpy.context.evaluated_depsgraph_get(); g.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(g), preserve_all_data_layers=True, depsgraph=g); M = o.matrix_world.copy(); o.modifiers.clear(); o.parent = None; o.data = m; o.data.transform(M); o.matrix_world = Matrix(); bpy.context.view_layer.update(); return o
def modelo(id, so=None):
    L = traz(glob.glob(f'{CC0}/mod/{id}/{id}.blend')[0]); R = []
    for o in L:
        if o.type == 'MESH' and (so is None or any(s in o.name for s in so)): R.append(aplica(o))
        else: bpy.data.objects.remove(o)
    return R
def verts(o): v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); return v.reshape(-1, 3)
def normais(o): v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('normal', v); return v.reshape(-1, 3)
def poe_v(o, v): o.data.vertices.foreach_set('co', np.asarray(v, float).ravel()); o.data.update()
def encaixa(L, tam=2.0, rot=(0, 0, 0), pos=(0, 0, 0)):
    """Centraliza um grupo e leva a maior medida a tam."""
    R = Euler([math.radians(a) for a in rot]).to_matrix().to_4x4(); [o.data.transform(R) for o in L]; P = np.vstack([verts(o) for o in L]); c = (P.min(0) + P.max(0)) / 2; k = tam / (P.max(0) - P.min(0)).max(); M = Matrix.Translation(Vector(pos)) @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(c)); [(o.data.transform(M), o.data.update()) for o in L]; return L

# ---------------------------------------------------------------- materiais fotográficos
def mapas(id):
    r = {}
    for f in glob.glob(f'{CC0}/tex/{id}/**/*.*', recursive=True):
        b = os.path.basename(f).lower().replace(id, '')
        for k, ch in (('cor', ('diff', '_col', 'color', 'albedo')), ('rug', ('rough',)), ('nor', ('nor_gl',)), ('alt', ('disp', 'height')), ('ao', ('_ao',))):
            if k not in r and any(c in b for c in ch) and not f.endswith('.blend'): r[k] = f
    return r
def foto(id, cor=None, esc=1.0, uv='uv', forca=1.0, mistura=.96, rug=None, brilho=0.0, veludo=0.0, sat=None, sujo=.6, escuro=None, padrao=None, metal_=0.0, claro=1.0, capa=0.0, ruido=.25, rel=None):
    """Material de foto (Poly Haven). cor = tinge guardando a trama; uv = 'uv' (camada) ou 'caixa' (projeção pelos três lados); padrao(n, cor) → cor com barrados e bordados."""
    n = No('foto'); mp = mapas(id); v = n('Mapping', Vector=n('UVMap') if uv == 'uv' else n('TexCoord', 3), Scale=(esc,) * 3)
    def img(k, dado):
        i = bpy.data.images.load(mp[k], check_existing=True); i.colorspace_settings.name = 'Non-Color' if dado else 'sRGB'; o = dict(image=i)
        if uv != 'uv': o.update(projection='BOX', projection_blend=.3)
        return n('TexImage', 0, o, Vector=v)
    b = img('cor', False)
    if cor:
        c = srgb(cor); im = bpy.data.images.load(mp['cor'], check_existing=True); p = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(p); med = float(np.clip(p.reshape(-1, 4)[:, :3].mean() ** 2.2, .02, 1)); l = n('RGBToBW', Color=b); l = n.conta('MULTIPLY', l, 1 / med * claro)
        t = n.mist(1.0, (l, l, l) if False else n('CombineColor', Red=l, Green=l, Blue=l), c, 'MULTIPLY'); b = n.mist(mistura, b, t)
    if padrao: b = padrao(n, b)
    if ruido: g = n.ruido(3.0, 6, .5, n.mapa()); b = n.mist(n.conta('MULTIPLY', n.rampa(g, (.35, 1.0), (.65, 0.0)), ruido), b, (.35, .33, .32), 'MULTIPLY')
    if sujo: ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=8), Distance=.30), (.15, 1.0), (.85, 0.0)); b = n.mist(n.conta('MULTIPLY', ao, sujo), b, srgb(escuro) if escuro else (.02, .012, .008))
    r = img('rug', True) if 'rug' in mp else None; r = rug if r is None else (n.conta('MULTIPLY', r, rug / .7, 0) if rug else r); k = {}
    if 'nor' in mp: k['Normal'] = n('NormalMap', 0, Color=img('nor', True), Strength=forca) if uv == 'uv' else n.relevo(n('RGBToBW', Color=img('alt' if 'alt' in mp else 'cor', True)), .5 * forca, .02)
    if rel: k['Normal'] = n.relevo(rel(n), .6, .03, k.get('Normal'))
    if veludo: k.update(Sheen_Weight=veludo * .6, Sheen_Roughness=.35, Sheen_Tint=(*[min(1, x * 1.6 + .03) for x in (srgb(cor) if cor else (.6, .6, .6))], 1))
    if capa: k.update(Coat_Weight=capa, Coat_Roughness=.25)
    return n.fim(n('BsdfPrincipled', 0, None, Base_Color=b, Roughness=r if r is not None else .6, Metallic=metal_, **k))

# ---------------------------------------------------------------- corpo e campos
_C = {}
def corpo(nivel=2):
    """Corpo masculino (1,69 m, em pé, braços em A) como objeto novo na cena."""
    o = traz(HBM(), ['GEO-body_male_realistic'])[0]; o.location = (0, 0, 0); m = o.modifiers[0]; m.levels = m.render_levels = nivel; bpy.context.view_layer.update(); return aplica(o)
def campo(o, cx, res):
    """Distância com sinal até a malha (negativa dentro), numa grade."""
    P, N = verts(o), normais(o); e = [np.arange(a, b + res, res) for a, b in cx]; X, Y, Z = np.meshgrid(*e, indexing='ij'); Q = np.stack([X, Y, Z], -1).reshape(-1, 3); d, i = cKDTree(P).query(Q, k=4, workers=4); s = ((Q[:, None] - P[i]) * N[i]).sum(-1); w = 1 / (d + 1e-6); s = (s * w).sum(1) / w.sum(1); return X, Y, Z, (np.sign(s) * d[:, 0]).reshape(X.shape)
def pele(g, cx, res, nivel=0.0):
    from skimage.measure import marching_cubes
    v, t, *_ = marching_cubes(g, nivel, spacing=(res,) * 3); return v + [c[0] for c in cx], t
def malha_de(v, f, nome='m', mat=None, liso_=True):
    m = bpy.data.meshes.new(nome); m.from_pydata(np.asarray(v).tolist(), [], np.asarray(f).tolist() if not isinstance(f, list) else f); m.update()
    if liso_: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    if mat: m.materials.append(mat)
    o = bpy.data.objects.new(nome, m); bpy.context.collection.objects.link(o); return o
def corta(v, f, fica):
    """Tira os triângulos com algum vértice fora de fica(v)."""
    k = fica(v); f = f[k[f].all(1)]; u, i = np.unique(f, return_inverse=True); return v[u], i.reshape(f.shape)
def relaxa(v, f, n=10, k=.5):
    from scipy.sparse import coo_matrix, diags
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2).tocsr(); A.data[:] = 1; c = np.asarray(A.sum(1)).ravel(); cc = np.sort(f, 1); W = diags(1 / np.maximum(c, 1)) @ A
    for _ in range(n): v = v + (W @ v - v) * k
    return v
def refaz_malha(o, tam):
    """Triângulos iguais (para o tecido dobrar bem)."""
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = tam; return aplica(o)
