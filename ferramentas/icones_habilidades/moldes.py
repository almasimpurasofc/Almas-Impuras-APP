"""Moldes: armas, corpos, bichos e coisas que se repetem nos ícones. Cada um devolve uma lista de peças perto do centro, virada para cima."""
from pecas_hab import *
cadeia = lambda p, r, n=30: [(*q, z) for q, z in zip(curva(p, n), np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r))]
tubo = lambda p, r, n=30, liso=.02: caps([cadeia(p, r, n)], liso)
caixa = lambda x0, y0, x1, y1, r=0: shapely.box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r) if r else shapely.box(x0, y0, x1, y1)
raios_ = lambda n, r0, r1, a0=0: [[(r0 * cs_(a0 + i * 360 / n)[0], r0 * cs_(a0 + i * 360 / n)[1]), (r1 * cs_(a0 + i * 360 / n)[0], r1 * cs_(a0 + i * 360 / n)[1])] for i in range(n)]
estrela = lambda n, r0, r1, g=90: Polygon([tuple(np.array(cs_(g + i * 180 / n)) * (r1 if i % 2 == 0 else r0)) for i in range(2 * n)])
arco_ = lambda r, a, b, n=60, c=(0, 0), ry=None: [(c[0] + r * cs_(t)[0], c[1] + (ry or r) * cs_(t)[1]) for t in np.linspace(a, b, n)]
def faixa(p, w, pontas=(.0, .0)):
    """Fita de largura w ao longo da curva, afinando nas pontas."""
    p = passo(p, .012); T = np.gradient(p, axis=0); T /= np.hypot(*T.T)[:, None] + 1e-9; N = np.c_[-T[:, 1], T[:, 0]]; t = np.linspace(0, 1, len(p)); k = np.ones(len(p)); a, b = pontas
    if a: k = np.minimum(k, np.sin(np.clip(t / a, 0, 1) * np.pi / 2))
    if b: k = np.minimum(k, np.sin(np.clip((1 - t) / b, 0, 1) * np.pi / 2))
    k = np.maximum(k, .03)[:, None] * w / 2; return Polygon(np.vstack([p + N * k, (p - N * k)[::-1]])).buffer(0)
# ---------- armas (ponta para cima, centro perto da origem)
def espada_(mat='aco', guarda='ouro', larg=.12): return [P([(-larg, -.40), (-larg, .66), (0, .98), (larg, .66), (larg, -.40)], mat, larg, telhado=True, alto=.9), P(caixa(-.052, -.80, .052, -.44, .02), 'couro', .05, [[(-.06, y), (.06, y + .05)] for y in (-.74, -.66, -.58, -.50)]), P(disco(0, -.86, .088), guarda, .08), P(caps([[(-.36, -.36, .040), (-.18, -.43, .046), (0, -.44, .062), (.18, -.43, .046), (.36, -.36, .040)]]), guarda, .05)]
def adaga(mat='aco'): return [P([(-.10, -.22), (-.125, .16), (0, .78), (.125, .16), (.10, -.22)], mat, .12, telhado=True, alto=.9), P(caixa(-.055, -.68, .055, -.26, .02), 'couro', .05, [[(-.06, y), (.06, y + .05)] for y in (-.62, -.53, -.44, -.35)]), P(disco(0, -.73, .085), 'ouro', .08), P(caps([[(-.26, -.20, .04), (0, -.255, .052), (.26, -.20, .04)]]), 'ouro', .05)]
def katana(e=1.0, punho='preto'):
    c = curva([(0, -.42), (.015, .0), (.065, .48), (.17, .96)], 60); T = np.gradient(c, axis=0); T /= np.hypot(*T.T)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]; w = np.interp(np.linspace(0, 1, 60), [0, .92, 1], [.066, .052, .0])[:, None]; L = Polygon(np.vstack([c + N * w, (c - N * np.where(np.linspace(0, 1, 60) > .92, .0, w[:, 0])[:, None])[::-1]])).buffer(0)
    return [P(L, 'aco', .062, [c[2:-4] + N[2:-4] * .012], .008, True), P(tubo([(0, -.44), (-.012, -.68), (-.045, -.98)], [.056, .052, .052]), punho, .05, [[(-.09, y), (.07, y + .09)] for y in np.arange(-.98, -.46, .085)] + [[(-.09, y + .09), (.07, y)] for y in np.arange(-.98, -.46, .085)], .010), P(disco(0, -.42, .135, .055), 'ouro', .05)]
def machado(mat='aco', dupla=True):
    l = np.vstack([curva([(.05, .28), (.20, .24), (.36, .06)], 20), curva([(.36, .06), (.50, .42), (.36, .82)], 30), curva([(.36, .82), (.20, .62), (.05, .58)], 20)]); o = [P(tubo([(0, -.98), (0, 0), (0, .86)], [.042, .038, .042]), 'madeira', .04, [[(-.05, y), (.05, y + .05)] for y in (-.86, -.76, -.66, -.56)])]
    for v in (1, -1) if dupla else (1,): o.append(P(l * [v, 1], mat, .16, [np.array([(.12, .30), (.20, .43), (.12, .56)]) * [v, 1]], .014, alto=.7))
    return o + [P(caixa(-.075, .24, .075, .62, .03), 'ouro', .05), P([(-.05, .60), (0, .92), (.05, .60)], 'ouro', .04)]
def flecha(ponta='aco', pena='vermelho', haste='madeira'):
    o = [P(caixa(-.030, -.86, .030, .62), haste, .03)]
    for s in (-1, 1): o.append(P([(s * .030, -.46), (s * .16, -.62), (s * .16, -.94), (s * .030, -.80)], pena, .06, [[(s * .03, y), (s * .16, y - .14)] for y in (-.56, -.66, -.76)], .010))
    return o + [P([(0, 1.0), (.17, .54), (.045, .62), (-.045, .62), (-.17, .54)], ponta, .10, telhado=True)]
def arco(e=1.0, corda=0.0, mat='madeira'):
    """Arco de lado, abrindo para a esquerda; corda = quanto está puxada."""
    c = [(-.10, .96), (.12, .80), (.30, .44), (.26, .12), (.22, 0), (.26, -.12), (.30, -.44), (.12, -.80), (-.10, -.96)]; q = -.02 - corda
    return [P(uniao(faixa([(-.06, .93), (q, 0)], .016), faixa([(q, 0), (-.06, -.93)], .016)), 'creme', .01, sombra=.5), P(faixa(curva(c, 90), .105, (.22, .22)), mat, .05), P(tubo([(.245, .15), (.215, 0), (.245, -.15)], [.066, .060, .066]), 'couro', .05, [[(.16, y), (.32, y + .04)] for y in (-.11, -.04, .03, .10)]), *[P(caps([[(-.02, s * .90, .035), (-.12, s * .98, .028)]]), 'ouro', .03) for s in (1, -1)]]
def escudo(mat='aco', borda='ouro', cruz=None, forma=0):
    F = Polygon(bez('M 0,.92 C .24,.80 .46,.76 .70,.78 C .74,.10 .56,-.52 0,-.96 C -.56,-.52 -.74,.10 -.70,.78 C -.46,.76 -.24,.80 0,.92')).buffer(0) if not forma else disco(0, 0, .84); I_ = F.buffer(-.115); o = [P(F, borda, .06), P(I_, mat, .34, alto=.55)]
    return o + ([P(uniao(caixa(-.06, -1, .06, 1), caixa(-1, .16, 1, .28)).intersection(I_.buffer(-.004)), cruz, .05)] if cruz else [])
def estrela_pontas(r=.2, mat='ouro', n=4, dentro=.36): return [P(estrela(n, r * dentro, r), mat, r * .4, telhado=True)]
# ---------- corpo
def elmo(mat='aco', pluma='vermelho'):
    o = [P(faixa(curva([(-.02, .56), (-.18, .90), (-.60, .86), (-.86, .44), (-.80, .04)], 60), .24, (.15, .5)), pluma, .11, [curva([(-.06, .66), (-.24, .90), (-.58, .82), (-.80, .42)], 30)], .012)] if pluma else []
    C = Polygon(bez('M -.50,-.72 C -.62,-.20 -.66,.30 -.40,.56 C -.20,.76 .22,.76 .42,.54 C .62,.32 .62,-.02 .62,-.16 L .56,-.62 L .30,-.86 C .10,-.70 -.20,-.66 -.50,-.72')).buffer(0)
    V = Polygon([(.02, .14), (.66, .10), (.66, -.02), (.20, -.04), (.16, -.62), (.06, -.62), (.06, -.04), (.02, -.04)])
    return o + [P(C, mat, .30, [curva([(-.44, -.50), (-.20, -.46), (.02, -.48)], 20)], .016, alto=.75), P(V.buffer(.045), 'ouro', .04), P(V, 'preto', .03, alto=.4, tom=-.15), P(faixa(curva([(-.30, .60), (.02, .70), (.34, .60)], 30), .09), 'ouro', .04)]
def perfil(mat='bronze', larg=.30):
    """Cabeça de perfil, olhando para a direita."""
    F = lisa(Polygon(bez('M -.30,-.92 C -.28,-.66 -.30,-.52 -.42,-.36 C -.66,-.02 -.60,.52 -.26,.74 C .10,.96 .52,.76 .56,.38 C .56,.26 .54,.20 .56,.12 C .62,.0 .70,-.08 .74,-.16 C .72,-.24 .62,-.24 .59,-.26 C .62,-.32 .64,-.36 .60,-.41 C .60,-.46 .60,-.48 .55,-.52 C .56,-.66 .44,-.72 .24,-.66 C .20,-.76 .24,-.84 .26,-.94 L -.30,-.92')).buffer(0), .012)
    return P(F, mat, larg, [curva([(.38, .16), (.46, .20), (.55, .16)], 16), curva([(.40, .07), (.47, .045), (.52, .08)], 12), curva([(.42, -.40), (.52, -.385), (.60, -.40)], 12), curva([(-.10, .10), (-.18, .02), (-.12, -.14), (-.02, -.18)], 20), curva([(-.02, .06), (-.10, .0), (-.06, -.08)], 14), curva([(.56, -.20), (.50, -.24), (.50, -.30)], 10)], .020, alto=.8)
def mao_(mat='pele', liso=.018): return P(mao(liso), mat, .13, [curva(c, 30) for c in PALMA[:2]] + [curva(PALMA[2], 30)], .014)
def punho_frente(mat='pele', manga='couro'):
    """Punho fechado de frente, socando para quem olha."""
    o = [P(caixa(-.34, -.98, .30, -.42, .06), manga, .14, [[(-.34, -.56), (.30, -.56)], [(-.34, -.66), (.30, -.66)]], .018)] if manga else []; o.append(P(lisa(uniao(caixa(-.50, -.52, .52, .40, .18)), .02), mat, .18))
    for i, (x, h) in enumerate(((-.40, .50), (-.135, .585), (.135, .565), (.39, .47))): o.append(P(caixa(x - .135, -.16 + (.02 if i in (0, 3) else 0), x + .135, h, .125), mat, .14, [curva([(x - .08, .16), (x, .13), (x + .08, .16)], 12)], .014))
    o.append(P(caps([[(-.50, -.10, .13), (-.40, -.30, .135), (-.12, -.30, .125), (.12, -.24, .11)]], .03), mat, .12, [curva([(-.22, -.22), (-.20, -.30), (-.22, -.38)], 12), curva([(.10, -.16), (.17, -.22), (.12, -.33)], 12)], .013)); return o
def caveira(mat='osso', olhos=None):
    C = lisa(uniao(disco(0, .20, .60, .56), caixa(-.36, -.60, .36, 0, .10)), .06); o = [P(C, mat, .34, [curva([(-.10, .74), (-.06, .60), (-.12, .48)], 12)] + [[(x, -.60), (x, -.36)] for x in (-.22, -.11, 0, .11, .22)], .018, alto=.8)]
    for s in (-1, 1): F = tr(disco(0, 0, .165, .150), s * -12, 1, (s * .25, .06)); o.append(P(F, 'preto', .09, alto=-.6, tom=-.2, sombra=0)); o += [Luz(disco(s * .25, .05, .075, .062), olhos, b=.06)] if olhos else []
    return o + [P([(0, -.08), (.075, -.26), (0, -.22), (-.075, -.26)], 'preto', .04, tom=-.2, sombra=0)]
def bota(mat='couro'):
    F = lisa(Polygon(bez('M -.40,.86 L .16,.86 C .14,.44 .14,.10 .22,-.16 C .40,-.30 .72,-.32 .78,-.62 L .78,-.72 L -.44,-.72 C -.46,-.30 -.40,.30 -.40,.86')).buffer(0), .02)
    return [P(F, mat, .22, [curva([(-.40, .10), (-.14, .02), (.14, .08)], 20), curva([(-.42, -.30), (-.10, -.36), (.18, -.18)], 20)] + [[(-.02, y), (.14, y + .02)] for y in (.22, .34, .46)], .018), P(uniao(caixa(-.46, -.86, .80, -.70, .03), caixa(-.46, -.96, -.12, -.80, .02)), 'madeira', .05), P(caixa(-.46, .74, .22, .94, .05), 'creme', .07), P(caixa(-.44, -.12, .24, .0, .03), 'ouro', .05), P(caixa(.0, -.17, .18, .05, .02), 'ouro', .04)]
def olho(iris='Trevas', mat='ouro', fenda=False):
    F = Polygon(bez('M -.92,0 C -.50,.62 .50,.62 .92,0 C .50,-.62 -.50,-.62 -.92,0')).buffer(0); o = [P(F, mat, .10), P(F.buffer(-.125), 'creme', .30, alto=.5), Luz(disco(0, 0, .30), iris, raios_(1, 0, 0) if 0 else (), b=.22)]
    return o + [P(Polygon(bez('M 0,.27 C .10,.10 .10,-.10 0,-.27 C -.10,-.10 -.10,.10 0,.27')).buffer(0) if fenda else disco(0, 0, .125), 'preto', .08, tom=-.2, sombra=0), Luz(disco(-.09, .10, .045), 'Luz', b=.03, halo=.3)]
def asa(mat='creme', n=7):
    """Asa aberta para a direita, presa em (0, 0): penas longas em leque, cobertura e o braço."""
    B = curva([(0, -.10), (.10, .22), (.34, .46), (.66, .56)], 60); o = []
    for i in range(n): t = i / (n - 1); p = B[int(10 + t * 49)]; g = -78 + t * 92; L = .46 + .30 * math.sin(math.pi * (.25 + t * .55)); o.append(P(tr(lingua([(0, 0), (L * .55, .035), (L, -.01)], .092, 40, .55, .5), g, 1, p), mat, .07, [tr(curva([(.10, .01), (L * .55, .03), (L * .94, 0)], 16), g, 1, p)], .009))
    for i in range(n - 1): t = i / (n - 2); p = B[int(8 + t * 48)]; g = -70 + t * 84; L = .30; o.append(P(tr(lingua([(0, 0), (L * .55, .02), (L, 0)], .072, 30, .5, .5), g, 1, p), mat, .06, tom=.05))
    return o + [P(faixa(B, .13, (.2, .25)), mat, .07, tom=.08)]
def gente(j, mat='bronze', e=1.0, d=(0, 0), v=1, k=1.0):
    """Pessoa com cada membro separado (lê melhor sentada ou dobrada). j como em pecas.pessoa."""
    M_ = lambda *p: P(caps([[(*q, r * k) for q, r in p]]), mat, .09); o = [M_((j['omb1'], .07), (j['cot1'], .058), (j['mao1'], .050)), M_((j['omb2'], .07), (j['cot2'], .058), (j['mao2'], .050)), P(caps([[(*j['pesc'], .13 * k), (*j['qua'], .115 * k)], [(*j['omb1'], .075 * k), (*j['omb2'], .075 * k)]], .05), mat, .13)]
    o += [M_((j['qua'], .10), (j['joe' + q], .080), (j['pe' + q], .058)) for q in '12']; return mov(o + [P(disco(*j['cab'], .135 * k, .155 * k), mat, .13)], 0, e, d, v)
def lotus(mat='bronze'):
    j = dict(cab=(0, .62), pesc=(0, .30), qua=(0, -.18), omb1=(-.19, .30), cot1=(-.36, .02), mao1=(-.40, -.26), omb2=(.19, .30), cot2=(.36, .02), mao2=(.40, -.26), joe1=(-.50, -.38), pe1=(-.02, -.50), joe2=(.50, -.38), pe2=(.02, -.50)); return gente(j, mat)
def grito(mat='bronze'):
    """Cabeça de perfil com a boca aberta."""
    q = perfil(mat); b = Polygon(bez('M .78,-.28 C .60,-.24 .42,-.30 .34,-.40 C .42,-.52 .56,-.56 .72,-.62 L .78,-.28')); b2 = Polygon(bez('M .66,-.30 C .56,-.28 .44,-.32 .38,-.40 C .44,-.48 .54,-.52 .62,-.54 L .66,-.30')); q.g = lisa(q.g.difference(b.buffer(0)), .008); q.r = [r for i, r in enumerate(q.r) if i not in (2, 5)]; return [P(b2.buffer(.01).intersection(shapely.box(-1, -1, .58, 1)), 'preto', .03, tom=-.2, sombra=0), q]
def pata(mat='ouro', e=1.0): return [P(lisa(uniao(disco(0, -.26, .36, .30), disco(-.18, -.38, .20), disco(.18, -.38, .20)), .05), mat, .16)] + [P(tr(disco(0, 0, .145, .20), g, 1, p), mat, .12) for p, g in (((-.46, .10), 22), ((-.17, .36), 8), ((.17, .36), -8), ((.46, .10), -22))]
# ---------- natureza e coisas
def folha(mat='verde', L=1.0, w=.36, nerv=4):
    F = Polygon(bez(f'M 0,{-L*.5} C {w*1.5},{-L*.30} {w*1.2},{L*.22} 0,{L*.5} C {-w*1.2},{L*.22} {-w*1.5},{-L*.30} 0,{-L*.5}')).buffer(0); return [P(F, mat, w * .55, [[(0, -L * .5), (0, L * .42)]] + [[(0, y * L), (s * w * .62, (y + .17) * L)] for y in np.linspace(-.32, .16, nerv) for s in (-1, 1)], .016, alto=.6)]
def ramo_espinho(p, w=.12, mat='verde', n=7, esp='osso'):
    c = curva(p, 100); T = np.gradient(c, axis=0); T /= np.hypot(*T.T)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]; o = []
    for i, k in enumerate(np.linspace(8, 90, n).astype(int)): s = 1 if i % 2 else -1; b = c[k] + N[k] * s * w * .25; o.append(P([b - T[k] * .075, b + N[k] * s * .26 + T[k] * .10, b + T[k] * .075], esp, .06, telhado=True))
    return o + [P(faixa(c, w, (.12, .30)), mat, w * .5, [c[4:-6]], .010)]
def armadilha(mat='ferro'):
    """Armadilha de dentes aberta, vista de frente e de cima."""
    A = lambda r, w, a, b: faixa(arco_(r, a, b, 80, ry=r * .62), w); d = []
    for a in np.linspace(18, 162, 8): x, y = .70 * cs_(a)[0], .43 * cs_(a)[1]; d.append(P([(x - .07, y - .02), (x * .86, y + .28), (x + .07, y - .02)], 'aco', .06, telhado=True))
    e = [P([(.70 * cs_(a)[0] - .075, .43 * cs_(a)[1] + .02), (.70 * cs_(a)[0] * .84, .43 * cs_(a)[1] + .30), (.70 * cs_(a)[0] + .075, .43 * cs_(a)[1] + .02)], 'aco', .06, telhado=True) for a in np.linspace(200, 340, 7)]
    return [P(A(.74, .10, 0, 180), mat, .05), *d, P(disco(0, .0, .20, .12), 'bronze', .06), P(faixa([(-.74, 0), (.74, 0)], .06), mat, .03), *e, P(A(.74, .12, 180, 360), mat, .06), *[P(disco(s * .80, 0, .12), 'bronze', .08) for s in (-1, 1)]]
def chama(cor='Fogo', e=1.0, d=(0, 0), v=1): return [Luz(tr(Polygon(bez('M 0,-.95 C -.60,-.95 -.72,-.40 -.52,-.02 C -.40,.20 -.44,.36 -.34,.56 C -.20,.44 -.16,.32 -.16,.18 C -.02,.40 -.10,.70 .10,1.0 C .16,.66 .46,.42 .50,.10 C .60,.20 .60,.30 .60,.40 C .84,-.10 .74,-.92 0,-.95')).buffer(0), 0, e, d, v), cor, b=.34 * e)]
def raio_(cor='Eletricidade', e=1.0, g=0, d=(0, 0)): return [Luz(tr(Polygon([(.10, 1.0), (-.46, -.10), (-.06, -.08), (-.22, -.98), (.48, .26), (.08, .22), (.36, 1.0)]), g, e, d), cor, b=.14 * e)]
def gota_(cor='Água', r=.42, c=(0, -.30), g=0): return [Luz(gota(c, r, g, 2.35), cor, b=r * .62)]
def pedras(mat='pedra', L=((0, -.1, .52, 3),)):
    o = []
    for x, y, r, s in L:
        g = np.random.default_rng(s); k = 8; a = np.linspace(0, 2 * math.pi, k, endpoint=False) + g.uniform(-.2, .2, k); q = np.c_[np.cos(a), np.sin(a)] * r * g.uniform(.84, 1.08, (k, 1)) + (x, y); m = q.mean(0) + [-r * .14, r * .16]; o.append(P(q, mat, r * .55, [[m, z] for z in q[::2]], .018 * min(1, r / .3), telhado=True, alto=.55))
    return o
def giro(cor='Ar', n=4, r0=.10, r1=.92, v=.75, w=.10, ry=1.0, g=0):
    o = []
    for i in range(n): t = np.linspace(0, 1, 60); a = g + i * 2 * math.pi / n + t * v * 2 * math.pi; r = r0 + (r1 - r0) * t; o.append(Luz(faixa(np.c_[r * np.cos(a), ry * r * np.sin(a)], w, (.45, .5)), cor, b=w * .5))
    return o
def aura(cor, r=.80, n=16, r2=.98, w=.018): return [Luz(None, cor, raios_(n, r, r2, 90), w=w, halo=.8)]
def anel(cor, r=.8, w=.03, ry=None, a=0, b=360, c=(0, 0)): return [Luz(None, cor, [arco_(r, a, b, 90, c, ry)], w=w, halo=.9)]
def risca(cor, L, w=.05, pontas=(.5, .5)): return [Luz(faixa(curva(p, 50) if len(p) > 2 else p, w, pontas), cor, b=w * .5) for p in L]
def pontinhos(cor, L, r=.035): return [Luz(uniao(*[tr(estrela(4, .3, 1), 0, r * k, (x, y)) for x, y, k in L]), cor, b=r * .8)]
def setas_(cor, L, e=.20, g=90): return [Luz(tr(Polygon([(-.9, .25), (0, 1), (.9, .25), (.9, -.35), (0, .40), (-.9, -.35)]), g - 90, e, p), cor, b=e * .3) for p in L]
def runa(cor, k='F', e=.5, d=(0, 0)):
    """Runas simples, desenho nosso."""
    q = {'A': [[(-.5, -1), (0, 1), (.5, -1)], [(-.3, -.2), (.3, -.2)]], 'T': [[(0, -1), (0, 1)], [(-.6, .4), (0, 1), (.6, .4)]], 'E': [[(-.4, -1), (-.4, 1), (.4, 0), (-.4, -.1)], [(-.4, .1), (.5, -1)]], 'F': [[(-.2, -1), (-.2, 1)], [(-.2, .9), (.6, .4)], [(-.2, .3), (.6, -.2)]], 'X': [[(-.5, -.9), (.5, .9)], [(-.5, .9), (.5, -.9)]], 'D': [[(0, -1), (.6, 0), (0, 1), (-.6, 0), (0, -1)]]}[k]
    return [Luz(None, cor, [tr(l, 0, e, d) for l in q], w=.16 * e)]
def livro(mat='couro'):
    return [P([(-.92, .46), (-.92, -.62), (0, -.80), (.92, -.62), (.92, .46), (0, .30)], mat, .05), P(Polygon(np.vstack([curva([(0, .34), (-.36, .56), (-.84, .52)], 20), curva([(-.84, -.52), (-.36, -.48), (0, -.68)], 20)])).buffer(0), 'creme', .20, [curva([(-.72, y), (-.40, y + .03), (-.10, y - .10)], 16) for y in (.34, .16, -.02, -.20, -.36)], .014, alto=.5), P(Polygon(np.vstack([curva([(0, .34), (.36, .56), (.84, .52)], 20), curva([(.84, -.52), (.36, -.48), (0, -.68)], 20)])).buffer(0), 'creme', .20, [curva([(.72, y), (.40, y + .03), (.10, y - .10)], 16) for y in (.34, .16, -.02, -.20, -.36)], .014, alto=.5)]
def capuz(mat='preto', olhos='Sangue'):
    F = lisa(Polygon(bez('M 0,.94 C .40,.78 .56,.44 .56,.06 C .64,-.24 .86,-.44 .92,-.96 L -.92,-.96 C -.86,-.44 -.64,-.24 -.56,.06 C -.56,.44 -.40,.78 0,.94')).buffer(0), .02); B = Polygon(bez('M 0,.62 C .26,.48 .36,.24 .34,.0 C .30,-.26 .16,-.42 0,-.52 C -.16,-.42 -.30,-.26 -.34,.0 C -.36,.24 -.26,.48 0,.62')).buffer(0)
    o = [P(F, mat, .30, [curva([(.40, -.20), (.52, -.50), (.60, -.94)], 20), curva([(-.40, -.20), (-.52, -.50), (-.60, -.94)], 20), curva([(.10, -.56), (.16, -.76), (.14, -.94)], 14)], .022), P(B.buffer(.05), mat, .05, tom=.18), P(B, 'preto', .20, alto=-.4, tom=-.25, sombra=0)]
    return o + ([Luz(tr(Polygon([(-.13, .02), (.02, -.06), (.12, -.03), (.0, .03)]), 0, 1, (s * .15, .05), -s), olhos, b=.05) for s in (-1, 1)] if olhos else [])
def corrente(p, r=.10, n=6, mat='ferro'):
    c = curva(p, 200); o = []
    for i, k in enumerate(np.linspace(6, 193, n).astype(int)): t = c[min(199, k + 4)] - c[max(0, k - 4)]; g = math.degrees(math.atan2(t[1], t[0])); F = disco(0, 0, r * 1.35, r * .80).difference(disco(0, 0, r * .80, r * .34)) if i % 2 == 0 else disco(0, 0, r * 1.25, r * .28); o.append((i % 2, P(tr(F, g, 1, c[k]), mat, r * .24)))
    return [q for z, q in o if z == 0] + [q for z, q in o if z]
