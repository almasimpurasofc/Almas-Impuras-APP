"""Base dos ícones 3D (itens e magias): formas, materiais, luz e câmera no Blender (pip install bpy numpy scipy pillow shapely svgelements).
   Eixos: X para a direita, Z para cima, a câmera olha de frente (de -Y). O item é modelado em pé e girado só na hora da foto."""
import bpy, glob, math, os, numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.geometry import delaunay_2d_cdt
from scipy.interpolate import PchipInterpolator, CubicSpline
from shapely.geometry import Polygon, LineString, Point
import shapely
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- cena
def nova():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global rng; rng = np.random.default_rng(7); MATS.clear()
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = 96; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 10; c.transparent_max_bounces = 16; c.transmission_bounces = 10; c.caustics_refractive = False; c.caustics_reflective = False; c.sample_clamp_indirect = 6
    s.render.film_transparent = True; c.film_transparent_glass = True; c.film_transparent_roughness = .3; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'
MATS = {}

def ceu(forca=1.0):
    """Estúdio pintado: janela grande e quente em cima à esquerda, faixa fria à direita, chão escuro. É o que o metal reflete."""
    w, h = 512, 256; u = (np.arange(w) + .5) / w * 2 * np.pi - np.pi; v = (np.arange(h) + .5) / h * np.pi - np.pi / 2
    U, V = np.meshgrid(u, v); d = np.stack([np.cos(V) * np.sin(U), -np.cos(V) * np.cos(U), np.sin(V)], -1)   # u=0 olha para -Y (frente)
    img = np.zeros((h, w, 3)) + np.array([.035, .033, .036]); img += np.clip(d[..., 2:] * .5 + .5, 0, 1) ** 2 * np.array([.20, .21, .25])
    def janela(dir, larg, alt, cor, borda=.10):
        n = np.array(dir, float); n /= np.linalg.norm(n); a = np.cross([0, 0, 1.], n); a /= np.linalg.norm(a); b = np.cross(n, a); f = d @ n
        x = (d @ a) / np.maximum(f, 1e-3); y = (d @ b) / np.maximum(f, 1e-3); s = lambda t: np.clip(t / borda + .5, 0, 1); return (f > .05)[..., None] * (s(larg - abs(x)) * s(alt - abs(y)))[..., None] * np.array(cor)
    img += janela((-1.1, -1.0, 1.25), .55, .8, (7.0, 6.3, 5.3)); img += janela((1.5, -.35, .35), .16, 1.1, (2.6, 3.4, 4.9)); img += janela((.25, -1.4, -.55), .5, .12, (.9, .75, .6)); img += janela((-1.4, .5, .1), .15, .9, (2.0, 1.7, 1.4)); img += janela((.5, .6, 1.4), .5, .3, (2.2, 2.3, 2.6))
    im = bpy.data.images.new('ceu', w, h, float_buffer=True); px = np.ones((h, w, 4), np.float32); px[..., :3] = img; im.pixels.foreach_set(px.ravel()); im.update()
    W = bpy.data.worlds.new('W'); bpy.context.scene.world = W; W.use_nodes = True; nt = W.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = im; m = nt.nodes.new('ShaderNodeMapping'); t = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(t.outputs['Generated'], m.inputs[0]); nt.links.new(m.outputs[0], e.inputs[0]); m.inputs['Rotation'].default_value[2] = math.pi/2*0
    nt.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = forca * .55

def lampada(pos, alvo, energia, tam, cor=(1, 1, 1)):
    l = bpy.data.lights.new('L', 'AREA'); l.energy = energia; l.size = tam; l.color = cor; o = bpy.data.objects.new('L', l); bpy.context.collection.objects.link(o)
    o.location = pos; o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o

# ---------------------------------------------------------------- materiais
CC0 = os.environ.get('CC0') or os.path.expanduser('~/.cache/icones-cc0'); MEDIA = {}
def foto_de(id, qual='cor'):
    ch = dict(cor=('diff', '_col', 'color', 'albedo'), alt=('disp', 'height'), rug=('rough',))[qual]
    for f in sorted(glob.glob(f'{CC0}/tex/{id}/**/*.*', recursive=True)):
        if not f.endswith('.blend') and any(c in os.path.basename(f).lower().replace(id, '') for c in ch): return f
class No:
    """Atalho para montar materiais: n('Tipo', entrada=valor ou soquete)."""
    def __init__(s, nome):
        s.m = bpy.data.materials.new(nome); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
    def __call__(s, tipo, saida=0, ops=None, **k):
        n = s.t.nodes.new('ShaderNode' + tipo)
        for a, v in (ops or {}).items(): setattr(n, a, v)
        for a, v in k.items():
            i = n.inputs[int(a[1:])] if a[0] == 'i' and a[1:].isdigit() else n.inputs[a.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            else: i.default_value = v
        s.u = n; return n.outputs[saida]
    def rampa(s, fac, *pts):
        n = s.t.nodes.new('ShaderNodeValToRGB'); s.t.links.new(fac, n.inputs[0]); e = n.color_ramp.elements
        while len(e) < len(pts): e.new(.5)
        for q, (p, c) in zip(e, pts): q.position = p; q.color = (*c, 1) if hasattr(c, '__len__') else (c, c, c, 1)
        return n.outputs[0]
    def mapa(s, esc=(1, 1, 1), rot=(0, 0, 0)):
        c = s('TexCoord', 3); return s('Mapping', Vector=c, Scale=esc, Rotation=rot)
    def ruido(s, esc, det=6, dist=0, vec=None, rug=.55):
        k = dict(Scale=esc, Detail=det, Distortion=dist, Roughness=rug);
        if vec is not None: k['Vector'] = vec
        return s('TexNoise', 0, **k)
    def det(s, id, esc=1.0, rot=(0, 0, 0), qual='cor'):
        """Detalhe de foto (CC0) pelos três lados: devolve a claridade com média 1, ou None sem os arquivos."""
        f = foto_de(id, qual)
        if not f: return None
        im = bpy.data.images.load(f, check_existing=True); im.colorspace_settings.name = 'Non-Color'
        if f not in MEDIA: p = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(p); MEDIA[f] = float(np.clip((p.reshape(-1, 4)[::7, :3] ** 2.2).mean(), .01, 1))
        l = s('RGBToBW', Color=s('TexImage', 0, dict(image=im, projection='BOX', projection_blend=.25), Vector=s('Mapping', Vector=s('TexCoord', 3), Scale=(esc,) * 3, Rotation=rot))); return s.conta('MULTIPLY', s.conta('POWER', l, 2.2), 1 / MEDIA[f])
    def cinza(s, l): return s('CombineColor', Red=l, Green=l, Blue=l)
    def conta(s, op, a, b=0.0, c=0.0, prende=False): return s('Math', 0, dict(operation=op, use_clamp=prende), i0=a, i1=b, i2=c)
    def mist(s, f, a, b, modo='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = modo; n.clamp_factor = True
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v if i == 0 else (*v, 1)[:4]
        return n.outputs[2]
    def relevo(s, alt, f=.3, dist=.02, normal=None):
        k = dict(Height=alt, Strength=f, Distance=dist)
        if normal is not None: k['Normal'] = normal
        return s('Bump', 0, **k)
    def fim(s, sup, desl=None):
        o = s.t.nodes.new('ShaderNodeOutputMaterial'); s.t.links.new(sup, o.inputs[0]); return s.m
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def guarda(f):
    def g(*a, **k):
        ch = f.__name__ + repr(a) + repr(sorted(k.items()))
        if ch not in MATS: MATS[ch] = f(*a, **k)
        return MATS[ch]
    return g

@guarda
def metal(cor='#c9ccd2', rug=.24, sujo='#3a322c', gasto=.55, risco=.25, bisel=.012, martelo=0.0, fio=(1, 1, 1), grao=.25):
    """Aço, ferro, ouro: brilho com riscos finos, sujeira nos cantos e aresta gasta mais clara."""
    n = No('metal'); c = srgb(cor); d = srgb(sujo); v = n.mapa()
    g = n.ruido(3.2, 8, .4, v); g2 = n.ruido(26, 5, 0, v); ris = n.ruido(1.0, 3, 0, n.mapa((90, 90, 5)))
    pt = n('NewGeometry', 7); canto = n.rampa(pt, (.44, 1.0), (.50, 0.0)); quina = n.rampa(pt, (.52, 0.0), (.60, 1.0))
    ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.35), (.25, 1.0), (.85, 0.0))
    mancha = n.conta('MULTIPLY', n.rampa(g, (.45, 0.0), (.75, 1.0)), .35 * gasto); suj = n.conta('ADD', n.conta('MULTIPLY', ao, .75 * gasto), n.conta('ADD', mancha, n.conta('MULTIPLY', canto, .5 * gasto)), prende=True)
    fo = n.det('rust_coarse_01', .45); c = c if fo is None else n.mist(.32, c, n.mist(1.0, c, n.cinza(fo), 'MULTIPLY')); base = n.mist(suj, c, d); c = srgb(cor); base = n.mist(n.conta('MULTIPLY', quina, .6), base, tuple(min(1, x * 1.35 + .04) for x in c))
    r = n.conta('ADD', n.conta('MULTIPLY', suj, .35), n.conta('ADD', n.conta('MULTIPLY', g2, .10), rug - .05), prende=True)
    alt = n.conta('ADD', n.conta('MULTIPLY', ris, risco), n.conta('MULTIPLY', g2, grao))
    if martelo: alt = n.conta('ADD', alt, n.conta('MULTIPLY', n('TexVoronoi', 0, dict(feature='SMOOTH_F1'), Vector=v, Scale=9.0), martelo * 6))
    b = n('Bevel', 0, dict(samples=4), Radius=bisel); nn = n.relevo(alt, .16 + martelo * .3, .02, b)
    return n.fim(n('BsdfPrincipled', Base_Color=base, Metallic=n.conta('SUBTRACT', 1.0, n.conta('MULTIPLY', suj, .45)), Roughness=r, Normal=nn))
aco = lambda **k: metal('#c4c8d0', .22, **k)
acoc = lambda **k: metal('#dfe3ea', .16, gasto=.35, **k)
ferro = lambda **k: metal('#7e8088', .36, sujo='#2a2320', gasto=.8, **k)
negro = lambda **k: metal('#3d3f47', .34, sujo='#120f10', gasto=.7, **k)
ouro = lambda **k: metal('#f0b948', .22, sujo='#4a2408', gasto=.65, **k)
latao = lambda **k: metal('#c98f3e', .30, sujo='#3a1c08', gasto=.8, **k)
prata = lambda **k: metal('#eceae6', .18, sujo='#2e2a2c', gasto=.7, **k)
cobre = lambda **k: metal('#d07a4a', .28, sujo='#38160a', gasto=.8, **k)

@guarda
def madeira(cor='#7a4a26', escura='#2e1808', esc=1.0, brilho=.45, eixo='z', trama=None):
    n = No('madeira'); s = dict(z=(9, 9, .9), x=(.9, 9, 9))[eixo]; v = n.mapa(tuple(x * esc for x in s))
    f = n.ruido(1.6, 8, 1.6, v); fino = n.ruido(7, 4, .3, n.mapa(tuple(x * esc * 2 for x in s)))
    ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.3), (.3, 1.0), (.9, 0.0)); c = srgb(cor)
    b = n.rampa(f, (.30, srgb(escura)), (.52, c), (.72, tuple(min(1, x * 1.7) for x in c))); b = n.mist(n.conta('MULTIPLY', fino, .45), b, srgb(escura), 'MULTIPLY'); b = n.mist(n.conta('MULTIPLY', ao, .7), b, tuple(x * .35 for x in srgb(escura)))
    t = trama or ('oak_veneer_01' if brilho < .36 else 'rough_wood'); rt = (0, math.radians(90), 0) if eixo == 'x' else (0, 0, 0); fo = n.det(t, .62 * esc, rt); al = f
    if fo is not None: b = n.mist(.80, b, n.mist(1.0, n.mist(.55, b, c), n.cinza(n.conta('POWER', fo, 1.25)), 'MULTIPLY')); h = n.det(t, .62 * esc, rt, 'alt') or fo; al = n.conta('ADD', n.conta('MULTIPLY', h, 1.5), n.conta('MULTIPLY', f, .35))
    q = n.rampa(n('NewGeometry', 7), (.52, 0.0), (.62, 1.0)); b = n.mist(n.conta('MULTIPLY', q, .4), b, tuple(min(1, x * 2.2) for x in c))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=n.conta('ADD', n.conta('MULTIPLY', f, .3), brilho - .1), Normal=n.relevo(n.conta('ADD', al, n.conta('MULTIPLY', fino, .5)), .40, .02, n('Bevel', 0, dict(samples=4), Radius=.012))))

@guarda
def couro(cor='#6b3a1e', escura='#1d0d06', esc=1.0, brilho=.46, gasto=.6):
    n = No('couro'); v = n.mapa(); g = n.ruido(2.4 * esc, 7, .5, v); gr = n('TexVoronoi', 0, dict(feature='F1'), Vector=v, Scale=30 * esc); c = srgb(cor)
    ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.35), (.25, 1.0), (.9, 0.0)); q = n.rampa(n('NewGeometry', 7), (.51, 0.0), (.60, 1.0))
    b = n.rampa(g, (.30, tuple(x * .55 for x in c)), (.5, c), (.72, tuple(min(1, x * 1.45) for x in c))); fo = n.det('couro_vinco', .55 * esc); b = b if fo is None else n.mist(.8, b, n.mist(1.0, n.mist(.5, b, c), n.cinza(n.conta('POWER', fo, 1.35)), 'MULTIPLY')); b = n.mist(n.conta('MULTIPLY', ao, .85), b, srgb(escura)); b = n.mist(n.conta('MULTIPLY', q, gasto), b, tuple(min(1, x * 2.4 + .03) for x in c))
    rug = n.ruido(5.5 * esc, 6, 1.2, v)
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=n.conta('ADD', n.conta('MULTIPLY', gr, .22), brilho - .08), Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', gr, .35), rug if fo is None else n.conta('ADD', n.conta('MULTIPLY', fo, -.9), n.conta('MULTIPLY', rug, .5))), .45, .025, n('Bevel', 0, dict(samples=4), Radius=.015)), **{'Coat_Weight': .12, 'Coat_Roughness': .35}))

@guarda
def pano(cor='#7a1420', escura=None, esc=1.0, brilho=.85, veludo=.4, dobra=.0, trama='rough_linen'):
    n = No('pano'); v = n.mapa(); c = srgb(cor); e = srgb(escura) if escura else tuple(x * .16 for x in c); g = n.ruido(2.2 * esc, 6, .6, v)
    w = n.conta('ADD', n('TexWave', 1, dict(bands_direction='X'), Vector=v, Scale=26 * esc, Distortion=.6), n('TexWave', 1, dict(bands_direction='Z'), Vector=v, Scale=26 * esc, Distortion=.6))
    ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.45), (.2, 1.0), (.9, 0.0)); b = n.rampa(g, (.3, tuple(x * .7 for x in c)), (.7, tuple(min(1, x * 1.25) for x in c))); fo = n.det(trama, (1.6 if trama == 'rough_linen' else .9) * esc); b = b if fo is None else n.mist(.85, b, n.mist(1.0, b, n.cinza(n.conta('POWER', fo, 2.2 if trama == 'rough_linen' else 1.0)), 'MULTIPLY')); w = w if fo is None else n.conta('MULTIPLY', n.det(trama, (1.6 if trama == 'rough_linen' else .9) * esc, qual='alt') or fo, 2.5); b = n.mist(n.conta('MULTIPLY', ao, .85), b, e)
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=brilho, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', w, .3), n.conta('MULTIPLY', n.ruido(4 * esc, 5, .8, v), 1.4)), .35, .03), **{'Sheen_Weight': veludo, 'Sheen_Roughness': .4, 'Sheen_Tint': (*tuple(min(1, x * 2 + .05) for x in c), 1)}))

@guarda
def corda_m(cor='#b8955c', esc=1.0):
    n = No('corda'); v = n.mapa(); c = srgb(cor); f = n.ruido(24 * esc, 6, .4, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.2), (.3, 1.0), (.95, 0.0))
    b = n.rampa(f, (.3, tuple(x * .5 for x in c)), (.65, tuple(min(1, x * 1.3) for x in c))); b = n.mist(n.conta('MULTIPLY', ao, .9), b, tuple(x * .12 for x in c))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.85, Normal=n.relevo(f, .5, .02)))

@guarda
def papel(cor='#e2c48c', escura='#7a4c1c', esc=1.0):
    n = No('papel'); v = n.mapa(); c = srgb(cor); g = n.ruido(1.8 * esc, 8, .7, v); f = n.ruido(16 * esc, 6, 0, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.4), (.2, 1.0), (.9, 0.0)); q = n.rampa(n('NewGeometry', 7), (.52, 0.0), (.62, 1.0))
    b = n.rampa(g, (.28, srgb(escura)), (.46, c), (.75, tuple(min(1, x * 1.15) for x in c))); b = n.mist(n.conta('MULTIPLY', f, .35), b, srgb(escura), 'MULTIPLY'); b = n.mist(n.conta('MULTIPLY', ao, .75), b, tuple(x * .3 for x in srgb(escura))); b = n.mist(n.conta('MULTIPLY', q, .4), b, tuple(x * .5 for x in srgb(escura)))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=.78, Normal=n.relevo(n.conta('ADD', f, g), .3, .025), **{'Subsurface_Weight': .0}))

@guarda
def osso(cor='#e6d8b4', escura='#5a3c1c', brilho=.42):
    n = No('osso'); v = n.mapa((3, 3, 1)); c = srgb(cor); g = n.ruido(3, 8, .8, v); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.3), (.25, 1.0), (.92, 0.0))
    b = n.rampa(g, (.3, tuple(x * .6 for x in c)), (.6, c)); b = n.mist(n.conta('MULTIPLY', ao, .9), b, srgb(escura)); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=brilho, Normal=n.relevo(g, .3, .02)))

@guarda
def pedra(cor='#8a8580', escura='#2a2624', esc=1.0, brilho=.8):
    n = No('pedra'); v = n.mapa(); c = srgb(cor); g = n.ruido(2.6 * esc, 10, .5, v, .65); r = n('TexVoronoi', 0, dict(feature='DISTANCE_TO_EDGE'), Vector=v, Scale=3.2 * esc); f = n.ruido(20 * esc, 6, 0, v)
    ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.4), (.2, 1.0), (.9, 0.0)); q = n.rampa(n('NewGeometry', 7), (.52, 0.0), (.62, 1.0)); b = n.rampa(g, (.3, tuple(x * .45 for x in c)), (.7, tuple(min(1, x * 1.3) for x in c))); fo = n.det('rock_boulder_dry', .5 * esc); g = g if fo is None else n.conta('ADD', n.conta('MULTIPLY', g, .4), n.conta('MULTIPLY', n.det('rock_boulder_dry', .5 * esc, qual='alt') or fo, .9)); b = b if fo is None else n.mist(.8, b, n.mist(1.0, c, n.cinza(fo), 'MULTIPLY')); b = n.mist(n.conta('MULTIPLY', ao, .9), b, srgb(escura)); b = n.mist(n.conta('MULTIPLY', q, .5), b, tuple(min(1, x * 1.8) for x in c))
    return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=brilho, Normal=n.relevo(n.conta('ADD', n.conta('MULTIPLY', g, 1.6), n.conta('MULTIPLY', f, .4)), .7, .05)))

@guarda
def liso(cor='#ffffff', rug=.4, metalico=0.0, emite=0.0, coat=.0):
    n = No('liso'); c = (*srgb(cor), 1); return n.fim(n('BsdfPrincipled', Base_Color=c, Roughness=rug, Metallic=metalico, Emission_Color=c, Emission_Strength=emite, Coat_Weight=coat))

@guarda
def vidro(cor='#e8f4f0', rug=.03, ior=1.35):
    n = No('vidro'); return n.fim(n('BsdfPrincipled', Base_Color=(*srgb(cor), 1), Roughness=rug, IOR=ior, Transmission_Weight=1.0))

@guarda
def gema(cor='#c01028', luz=.35, rug=.04):
    """Pedra lapidada: vidro colorido com um pouco de luz própria, para não ficar preta em tamanho pequeno."""
    n = No('gema'); c = (*srgb(cor), 1); fr = n('LayerWeight', 1, Blend=.35); em = n.rampa(fr, (.0, tuple(min(1, x * 1.6 + .02) for x in c[:3])), (.8, tuple(x * .12 for x in c[:3])))
    return n.fim(n('BsdfPrincipled', Base_Color=c, Roughness=rug, IOR=1.6, Transmission_Weight=.55, Emission_Color=em, Emission_Strength=luz, Coat_Weight=.6, Coat_Roughness=.03))

@guarda
def liquido(cor='#d01020', luz=.55, claro=None):
    n = No('liquido'); c = srgb(cor); k = srgb(claro) if claro else tuple(min(1, x * 1.8 + .08) for x in c); v = n.mapa(); g = n.ruido(3.4, 5, 1.6, v); fr = n('LayerWeight', 1, Blend=.4)
    cr = n.rampa(g, (.35, tuple(x * .55 for x in c)), (.7, k)); cr = n.mist(n.conta('MULTIPLY', fr, .75), cr, tuple(x * .10 for x in c))
    return n.fim(n('BsdfPrincipled', Base_Color=cr, Roughness=.08, Emission_Color=cr, Emission_Strength=luz, Coat_Weight=.8, Coat_Roughness=.03))

@guarda
def brasa(cor='#ff7a18', forca=6.0, nucleo='#fff0b0'):
    n = No('brasa'); fr = n('LayerWeight', 1, Blend=.45); cr = n.rampa(fr, (.0, srgb(nucleo)), (.45, srgb(cor)), (1.0, tuple(x * .35 for x in srgb(cor)))); return n.fim(n('Emission', Color=cr, Strength=forca))

# ---------------------------------------------------------------- formas
TUDO = []
def objeto(v, f, mat, liso_=True, ang=35, nome='o'):
    m = bpy.data.meshes.new(nome); m.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); m.validate(); m.update()
    import bmesh; b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free()
    if liso_: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.set_sharp_from_angle(angle=math.radians(ang))
    m.materials.append(mat); o = bpy.data.objects.new(nome, m); bpy.context.collection.objects.link(o); return o

def loft(aneis, mat, fecha=True, tampas=True, ang=35):
    A = np.asarray(aneis, float); n, m = A.shape[:2]; V = A.reshape(-1, 3); F = []; k = m if fecha else m - 1
    for i in range(n - 1):
        for j in range(k): a, b = i * m + j, i * m + (j + 1) % m; F.append((a, b, b + m, a + m))
    if tampas and fecha: F += [tuple(range(m))[::-1], tuple(range((n - 1) * m, n * m))]
    return objeto(V, F, mat, ang=ang)

def torno(perfil, mat, seg=56, ang=35, suave=0, achata=1.0, tampas=True):
    """Peça torneada: perfil = [(raio, z)]; suave = pontos entre um e outro."""
    p = np.array(perfil, float)
    if suave: t = np.linspace(0, len(p) - 1, (len(p) - 1) * suave + 1); p = np.stack([PchipInterpolator(range(len(p)), p[:, i])(t) for i in (0, 1)], 1)
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False); r = np.maximum(p[:, 0], 1e-4)
    return loft(np.stack([r[:, None] * np.cos(a), r[:, None] * np.sin(a) * achata, np.repeat(p[:, 1:], seg, 1)], -1), mat, ang=ang, tampas=tampas)

def curva(pts, n=80, fecha=False):
    P = np.array(pts, float); P = P if P.shape[1] == 3 else np.stack([P[:, 0], 0 * P[:, 0], P[:, 1]], 1)
    if fecha: P = np.vstack([P, P[:1]])
    d = np.r_[0, np.cumsum(np.maximum(np.linalg.norm(np.diff(P, axis=0), axis=1), 1e-6) ** .5)]
    if len(P) == 2: return P[0] + (P[1] - P[0]) * np.linspace(0, 1, n)[:, None]
    c = CubicSpline(d, P, bc_type='periodic' if fecha else 'natural'); t = np.linspace(0, d[-1], n, endpoint=not fecha); return c(t)

def tubo(cam, raio, mat, seg=20, fecha=False, sec=None, torce=0.0, ang=40, cima=(0, 1, 0)):
    """Varredura: caminho (n,3), raio = número, lista ou (largura, espessura) por ponto; sec = seção própria (m,2)."""
    P = np.asarray(cam, float); P = P[~np.isnan(P).any(1)]
    if np.ndim(raio) == 0 and np.ndim(torce) == 0: k = np.r_[True, np.linalg.norm(np.diff(P, axis=0), axis=1) > 1e-7]; P = P[k] if k.sum() > 1 else P
    n = len(P); T = np.gradient(P, axis=0) if not fecha else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = np.zeros_like(P); u = np.array(cima, float); u = u - T[0] * (u @ T[0]); u = u if np.linalg.norm(u) > 1e-3 else np.cross(T[0], [1, 0, .1]); u /= np.linalg.norm(u)
    for i in range(n): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); N[i] = u
    B = np.cross(T, N); r = np.asarray(raio, float); r = np.broadcast_to(r[:, None] if r.ndim == 1 and len(r) == n and n != 2 else r, (n, 2)) if r.ndim else np.full((n, 2), float(r))
    if sec is None: a = np.linspace(0, 2 * np.pi, seg, endpoint=False); sec = np.stack([np.cos(a), np.sin(a)], 1)
    sec = np.asarray(sec, float); tw = np.linspace(0, torce, n); c, s = np.cos(tw)[:, None], np.sin(tw)[:, None]; X = sec[None, :, 0] * r[:, :1]; Y = sec[None, :, 1] * r[:, 1:]
    X, Y = X * c - Y * s, X * s + Y * c; A = P[:, None] + B[:, None] * X[..., None] + N[:, None] * Y[..., None]
    if fecha: A = np.concatenate([A, A[:1]])
    return loft(A, mat, tampas=not fecha, ang=ang)

def lamina(est, mat, esp=.05, sec='losango', goiva=(0, 0), n=90, ang=14):
    """Lâmina: est = [(z, xEsq, xDir, espessura relativa)], do guarda-mão à ponta. sec: losango, goiva (canal no meio) ou faca (um fio, à direita)."""
    E = np.array(est, float); z = np.unique(np.r_[np.linspace(E[0, 0], E[-1, 0], n), E[:, 0]]); f = [PchipInterpolator(E[:, 0], E[:, i])(z) for i in (1, 2, 3)]
    S = dict(losango=[(-1, 0), (-.72, .62), (0, 1), (.72, .62), (1, 0)], faca=[(-1, .55), (-.92, .95), (-.1, 1), (.30, .92), (1, 0)], chata=[(-1, 0), (-.7, 1), (0, 1), (.7, 1), (1, 0)], goiva=[(-1, 0), (-.60, .95), (-.27, 1), (-.15, .42), (0, .34), (.15, .42), (.27, 1), (.60, .95), (1, 0)])
    if sec == 'goiva': base = np.array(S['goiva']); liso_s = np.array([(-1, 0), (-.60, .72), (-.27, .9), (-.15, .95), (0, 1), (.15, .95), (.27, .9), (.60, .72), (1, 0)])
    else: base = liso_s = np.array(S[sec])
    k = np.clip((goiva[1] - z) / .12, 0, 1) * np.clip((z - goiva[0]) / .08, 0, 1) if sec == 'goiva' else 0 * z
    A = []
    for i in range(len(z)):
        s = liso_s + (base - liso_s) * k[i]; c, w = (f[0][i] + f[1][i]) / 2, (f[1][i] - f[0][i]) / 2; x = c + s[:, 0] * w; y = s[:, 1] * esp * f[2][i]
        A.append(np.r_[np.stack([x, -y, 0 * x + z[i]], 1), np.stack([x, y, 0 * x + z[i]], 1)[1:-1][::-1]])
    return loft(A, mat, ang=ang)

def traco(d, n=26):
    """Caminho no formato do SVG → polígonos (eixo y para cima)."""
    from svgelements import Path; out = []
    for sp in Path(d).as_subpaths():
        sp = Path(sp); pts = []
        for s in sp:
            t = type(s).__name__
            if t == 'Move': continue
            m = 1 if t in ('Line', 'Close') else n
            for i in range(m): q = s.point(i / m); pts.append((q.x, q.y))
        if type(sp[-1]).__name__ != 'Close': q = sp[-1].end; pts.append((q.x, q.y))
        out.append(np.array(pts))
    return out

def chapa(cont, alt, mat, niveis=(.02, .05, .1, .2, .35), passo=.09, furos=(), ang=22, costas=True, y=0.0):
    """Placa a partir do contorno: alt(d, x, z) = meia espessura; d = distância até a borda. Serve para lâmina de machado, escudo, guarda, folha."""
    pol = Polygon(cont, furos) if len(cont) else cont; pol = shapely.make_valid(pol)
    if pol.geom_type != 'Polygon': pol = max(pol.geoms, key=lambda g: g.area)
    V, E = [], []
    def anel(c):
        c = np.array(c)[:-1]; b = len(V); V.extend(map(tuple, c)); m = len(c); E.extend((b + i, b + (i + 1) % m) for i in range(m))
    seg = lambda r: np.array(shapely.segmentize(r, passo * .7).coords)
    anel(seg(pol.exterior)); [anel(seg(h)) for h in pol.interiors]
    for d in niveis:
        q = pol.buffer(-d, join_style=1, quad_segs=6)
        for g in getattr(q, 'geoms', [q]):
            if g.is_empty or g.area < 1e-4: continue
            anel(seg(g.exterior.simplify(.002))); [anel(seg(h.simplify(.002))) for h in g.interiors]
    x0, z0, x1, z1 = pol.bounds; gx, gz = np.meshgrid(np.arange(x0, x1, passo), np.arange(z0, z1, passo)); G = np.stack([gx.ravel(), gz.ravel()], 1); dent = shapely.contains_xy(pol.buffer(-.02), G[:, 0], G[:, 1]); V.extend(map(tuple, G[dent]))
    vo, _, fo, *_ = delaunay_2d_cdt([Vector(v) for v in V], E, [], 0, 1e-5); P = np.array([tuple(v) for v in vo]); C = np.array([P[list(t)].mean(0) for t in fo]); ok = shapely.contains_xy(pol, C[:, 0], C[:, 1]); fo = [t for t, k in zip(fo, ok) if k]
    b = pol.boundary; D = shapely.distance(b, shapely.points(P)); H = np.maximum(np.array([alt(d, *p) for d, p in zip(D, P)], float), 0); Y = np.array([y(*p) for p in P]) if callable(y) else np.full(len(P), y)
    n = len(P); W = [(p[0], c - h, p[1]) for p, h, c in zip(P, H, Y)] + [(p[0], c + h, p[1]) for p, h, c in zip(P, H, Y)]; F = [tuple(t) for t in fo] + [tuple(i + n for i in t)[::-1] for t in fo]
    con = {}
    for t in fo:
        for i in range(len(t)): e = (t[i], t[(i + 1) % len(t)]); con[frozenset(e)] = con.get(frozenset(e), []) + [e]
    F += [(e[0][0], e[0][1], e[0][1] + n, e[0][0] + n) for e in con.values() if len(e) == 1]
    return objeto(W, F, mat, ang=ang)

def macico(f, cx, res, mat, ang=60, suaviza=0):
    """Sólido por campo de distância (f(x,y,z) < 0 é dentro), para formas orgânicas."""
    from skimage.measure import marching_cubes
    (x0, x1), (y0, y1), (z0, z1) = cx; e = [np.arange(a, b + res, res) for a, b in cx]; X, Y, Z = np.meshgrid(*e, indexing='ij'); g = f(X, Y, Z)
    v, t, *_ = marching_cubes(g, 0, spacing=(res,) * 3); return objeto(v + [x0, y0, z0], t, mat, ang=ang)
def une(a, b, k=.1): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def tira(a, b, k=.05): return -une(-a, b, k)
def capsula(X, Y, Z, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb; d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1)
    return np.sqrt((X - a[0] - t * d[0]) ** 2 + (Y - a[1] - t * d[1]) ** 2 + (Z - a[2] - t * d[2]) ** 2) - (ra + (rb - ra) * t)
def elipse(X, Y, Z, c, r):
    p = np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2); return (p - 1) * min(r)

def esfera(c, r, mat, seg=40, esc=(1, 1, 1)):
    a = np.linspace(0, np.pi, seg // 2 + 1); o = torno([(math.sin(t), -math.cos(t)) for t in a], mat, seg); return poe(o, c, esc=[r * e for e in esc])
def caixa(c, t, mat, bis=.03):
    x, y, z = [v / 2 for v in t]; b = min(bis, x * .9, y * .9, z * .9); rs = []
    for zz, k in ((-z, b), (-z + b, 0), (z - b, 0), (z, b)):
        w, h = x - k, y - k; q = b * .8; rs.append([(-w + q, -h, zz), (w - q, -h, zz), (w, -h + q, zz), (w, h - q, zz), (w - q, h, zz), (-w + q, h, zz), (-w, h - q, zz), (-w, -h + q, zz)])
    return poe(loft(rs, mat, ang=20), c)
def poe(o, pos=(0, 0, 0), rot=(0, 0, 0), esc=1):
    e = (esc,) * 3 if np.isscalar(esc) else esc; M = Matrix.LocRotScale(Vector(pos), Euler([math.radians(a) for a in rot]), Vector(e)); o.data.transform(M)
    if np.prod(e) < 0: o.data.flip_normals()
    o.data.update(); return o
def junta(*l): return [o for a in l for o in (junta(*a) if isinstance(a, (list, tuple)) else [a])]
def copia(o, pos=(0, 0, 0), rot=(0, 0, 0), esc=1): c = bpy.data.objects.new('c', o.data.copy()); bpy.context.collection.objects.link(c); return poe(c, pos, rot, esc)
def deforma(o, f):
    v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); w = np.asarray(f(v.reshape(-1, 3).copy())); o.data.vertices.foreach_set('co', w.ravel()); o.data.update(); return o
def repete(o, matrizes):
    """Instâncias leves da mesma peça (elos de malha, escamas, tachas)."""
    r = []
    for M in matrizes: c = bpy.data.objects.new('i', o.data); c.matrix_world = M; bpy.context.collection.objects.link(c); r.append(c)
    bpy.data.objects.remove(o); return r
def olha(p, normal, cima=(0, 0, 1), esc=1.0, gira=0.0):
    """Matriz com o eixo -Y local virado para a normal e o Z local para cima."""
    n = Vector(normal).normalized(); y = -n; x = y.cross(Vector(cima)); x = x.normalized() if x.length > 1e-4 else Vector((1, 0, 0)); z = x.cross(y); R = Matrix((x, y, z)).transposed(); return Matrix.LocRotScale(Vector(p), R.to_quaternion() @ Euler((0, math.radians(gira), 0)).to_quaternion(), Vector((esc,) * 3 if np.isscalar(esc) else esc))

# ---------------------------------------------------------------- foto
def gira_tudo(rot, giro=0.0, inclina=0.0):
    """giro = em volta do próprio eixo (mostra a lateral); rot = ângulo na tela; inclina = ponta para longe."""
    M = Euler((0, math.radians(rot), 0)).to_matrix().to_4x4() @ Euler((math.radians(inclina), 0, 0)).to_matrix().to_4x4() @ Euler((0, 0, math.radians(giro))).to_matrix().to_4x4()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'CURVES'): o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update()

def pontos():
    P = []
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and not o.get('fora'):
            v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); M = np.array(o.matrix_world); P.append(v @ M[:3, :3].T + M[:3, 3])
        elif o.type == 'CURVES':
            v = np.empty(len(o.data.points) * 3, np.float32); o.data.attributes['position'].data.foreach_get('vector', v); v = v.reshape(-1, 3)[::3]; M = np.array(o.matrix_world); P.append(v @ M[:3, :3].T + M[:3, 3])
    return np.vstack(P)

def fotografa(arq, tam=512, margem=.045, luz=1.0, lente=90, amostras=96, prepara=None):
    s = bpy.context.scene; P = pontos(); c = (P.min(0) + P.max(0)) / 2; R = np.linalg.norm(P - c, axis=1).max()
    # tudo em escala 1 para a luz cair sempre igual
    k = 1 / R; M = Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(c))
    for o in s.objects:
        if o.type in ('MESH', 'CURVE', 'CURVES'): o.matrix_world = M @ o.matrix_world
    P = (P - c) * k
    cam = bpy.data.cameras.new('C'); cam.lens = lente; cam.sensor_width = 36; O = bpy.data.objects.new('C', cam); s.collection.objects.link(O); s.camera = O; O.rotation_euler = (math.pi / 2, 0, 0)
    t = 18 / lente * (1 - margem * 2); D = 6.0; cx = cz = 0.0
    for _ in range(30):
        pr = P[:, 1] + D; X, Z = (P[:, 0] - cx) / pr, (P[:, 2] - cz) / pr; cx += (X.max() + X.min()) / 2 * D; cz += (Z.max() + Z.min()) / 2 * D; D *= max(X.max() - X.min(), Z.max() - Z.min()) / 2 / t
    O.location = (cx, -D, cz); cam.clip_start = .1; cam.clip_end = 100
    ceu(luz); lampada((-2.6, -3.2, 3.6), (0, 0, 0), 190 * luz, 1.1, (1, .95, .86)); lampada((3.2, 1.2, .8), (0, 0, 0), 110 * luz, 1.0, (.72, .84, 1)); lampada((-.5, 3.0, 2.6), (0, 0, 0), 80 * luz, 1.2, (1, .9, .78))
    if prepara: prepara()
    s.cycles.samples = amostras; s.render.resolution_x = s.render.resolution_y = tam; s.render.filepath = arq; bpy.ops.render.render(write_still=True)
