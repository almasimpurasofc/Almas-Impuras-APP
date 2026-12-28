from moldes import *
from hab2 import alvo
bandeira = lambda c='vermelho': [P(caixa(-.05, -.96, .05, .92, .02), 'madeira', .04), P([(-.07, .88), (0, 1.02), (.07, .88)], 'ouro', .05), P(Polygon(np.vstack([curva([(.05, .80), (.34, .88), (.62, .74), (.92, .80)], 30), curva([(.92, .80), (.86, .44), (.92, .08)], 12), [(.72, .20)], curva([(.60, .02), (.34, .16), (.05, .06)], 24)])).buffer(0), c, .16, [curva([(.30, .84), (.26, .46), (.32, .14)], 16), curva([(.62, .74), (.56, .40), (.62, .08)], 16)], .022, alto=.7)]
coroa = lambda m='ouro': [P(Polygon([(-.62, -.34), (-.76, .40), (-.36, .06), (0, .60), (.36, .06), (.76, .40), (.62, -.34)]).buffer(.03), m, .16, [[(-.64, -.16), (.64, -.16)]], .022), *[P(disco(x, y, .085), m, .07) for x, y in ((-.76, .44), (0, .66), (.76, .44))], *[Luz(disco(x, -.25, .055), c, b=.05, halo=.4) for x, c in ((-.34, 'Fogo'), (0, 'Água'), (.34, 'Vida'))]]
peitoral = lambda m='aco': [P(lisa(Polygon(bez('M -.30,.74 C -.44,.78 -.60,.70 -.66,.56 C -.58,.30 -.52,.20 -.52,-.06 C -.50,-.36 -.46,-.56 -.40,-.76 L .40,-.76 C .46,-.56 .50,-.36 .52,-.06 C .52,.20 .58,.30 .66,.56 C .60,.70 .44,.78 .30,.74 C .20,.50 -.20,.50 -.30,.74')).buffer(0), .02), m, .22, [[(0, .52), (0, -.30)], curva([(-.50, .02), (-.24, -.14), (0, -.06), (.24, -.14), (.50, .02)], 40), curva([(-.44, -.40), (0, -.50), (.44, -.40)], 20), curva([(-.42, -.58), (0, -.68), (.42, -.58)], 20)], .022), P(faixa(curva([(-.30, .76), (0, .50), (.30, .76)], 30), .08), 'ouro', .04), *[z for s in (-1, 1) for z in (P(tr(lisa(uniao(disco(0, 0, .28, .20), disco(.04, -.12, .24, .16)), .03), s * -26, 1, (s * .68, .52), s), m, .16, [arco_(.22, 200, 340, 20, (s * .68, .58))], .02),)]]
rosto_ = lambda: None
# ---------- Escudeiro e Guerreiro
@icone('postura-defensiva', 'Postura Defensiva', 'Terra')
def _(): return [*mov(espada_(), 28, .92, (.40, .14)), *mov(escudo('aco', 'ouro', 'vermelho'), 6, .84, (-.14, -.06)), *[Luz(faixa(arco_(r, 128, 232, 40, (-.02, 0)), .05, (.4, .4)), 'Terra', b=.03) for r in (.90,)]]
@icone('talento-marcial', 'Talento Marcial', 'Fogo')
def _(): return [*mov(espada_(), 45, 1.0, (.04, .0)), *mov(espada_(), -45, 1.0, (-.04, .0)), P(disco(0, .02, .30), 'ouro', .08), P(disco(0, .02, .21), 'vermelho', .08, alto=.5), *mov(estrela_pontas(.19, 'ouro', 5), 0, 1, (0, .02))]
@icone('estrategista', 'Estrategista', 'Luz')
def _():
    peao = lambda m: [P(uniao(disco(0, .34, .20), Polygon([(-.09, .22), (.09, .22), (.22, -.36), (-.22, -.36)])), m, .15), P(caixa(-.15, .12, .15, .20, .03), m, .03), P(caixa(-.32, -.56, .32, -.36, .06), m, .06)]
    T = P(Polygon([(-.96, -.40), (0, -.02), (.96, -.40), (0, -.90)]), 'madeira', .05, [[(-.96 + k * .24, -.40 - k * .125), (k * .24, -.02 - k * .095)] for k in (1, 2, 3)] + [[(.96 - k * .24, -.40 - k * .125), (-k * .24, -.02 - k * .095)] for k in (1, 2, 3)], .014, tom=.05)
    return [T, *mov(peao('ferro'), 0, .56, (.46, .06)), *mov(peao('ouro'), 0, .78, (-.24, .14)), *risca('Luz', [[(-.12, .82), (.16, .92), (.42, .62)]], .06, (.3, .1)), Luz(Polygon([(.50, .46), (.52, .68), (.32, .60)]), 'Luz', b=.05)]
@icone('treino-com-armadura', 'Treino com Armadura', 'Luz')
def _(): return [*mov(peitoral(), 0, 1.04, (0, -.02)), *setas_('Luz', [(-.80, -.50), (.80, -.50)], .15)]
@icone('guarda-fechada', 'Guarda Fechada', 'Água')
def _(): return [*mov(escudo('ferro', 'aco'), 10, .66, (-.44, .06)), *mov(escudo('ferro', 'aco'), -10, .66, (.44, .06)), *mov(escudo('azul', 'ouro'), 0, .80, (0, -.10)), *mov(estrela_pontas(.24, 'ouro', 4), 0, 1, (0, .02))]
@icone('especializacao-marcial', 'Especialização Marcial', 'Fogo')
def _(): return [Luz(faixa(arco_(.92, 60, 200, 60, (.10, -.16)), .26, (.7, .25)), 'Fogo', b=.13), Luz(faixa(arco_(.62, 55, 190, 60, (.10, -.16)), .16, (.7, .25)), 'Fogo', b=.08), *mov(espada_(), -40, 1.0, (.18, .02))]
@icone('grito-de-guerra', 'Grito de Guerra', 'Fogo')
def _():
    c = curva([(-.72, .62), (-.44, .30), (.02, .14), (.40, -.22), (.52, -.66)], 80); w = np.interp(np.linspace(0, 1, 80), [0, .5, 1], [.05, .13, .27])[:, None]; T = np.gradient(c, axis=0); T /= np.hypot(*T.T)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]
    C = mov([P(np.vstack([c + N * w, (c - N * w)[::-1]]), 'osso', .20, [c[8:70:1]][:0], .014), *[P(faixa([c[k] + N[k] * (w[k] + .03), c[k] - N[k] * (w[k] + .03)], .09), 'ouro', .04) for k in (6, 34, 60)], P(tr(disco(0, 0, .30, .11), math.degrees(math.atan2(*T[-1][::-1])) - 90, 1, c[-1]), 'preto', .08, tom=-.1), P(tr(disco(0, 0, .30, .11), math.degrees(math.atan2(*T[-1][::-1])) - 90, 1, c[-1]).buffer(.02).difference(tr(disco(0, 0, .30, .11), math.degrees(math.atan2(*T[-1][::-1])) - 90, 1, c[-1]).buffer(-.03)), 'ouro', .03)], 0, 1)
    return [*mov(C, 72, .98, (-.18, .06)), *[Luz(faixa(arco_(r, -14, 62, 40, (.02, .02)), .075, (.4, .4)), 'Fogo', b=.04) for r in (.72, .92, 1.12)]]
@icone('resposta-tatica', 'Resposta Tática', 'Água')
def _(): return [*mov(bandeira('azul'), -6, .92, (-.22, -.02)), *[Luz(faixa(arco_(.44, a, a + 130, 40, (.40, -.46)), .11, (.5, .05)), 'Luz', b=.05) for a in (20, 200)], *[Luz(tr(Polygon([(0, .17), (.17, -.10), (-.17, -.10)]), g, 1, p), 'Luz', b=.07) for g, p in ((60, (.40 + .44 * cs_(152)[0], -.46 + .44 * cs_(152)[1])), (240, (.40 + .44 * cs_(332)[0], -.46 + .44 * cs_(332)[1])))], *mov(espada_(), 20, .30, (.40, -.46))]
@icone('impulso-decisivo', 'Impulso Decisivo', 'Luz')
def _(): return [*mov(giro('Luz', 2, .60, .96, .42, .14), 0, 1), *mov(elmo('ouro', 'vermelho'), 0, .74, (.02, -.02))]
# ---------- Monge
@icone('prever', 'Prever', 'Ar')
def _(): return [*mov(olho('Ar', 'bronze'), 0, .84, (0, .40)), *mov(punho_frente('pele', None), 90, .50, (.42, -.44)), *[Luz(tr(q.g, 90, .50, (x, -.44)), 'Ar', b=.03, forca=k, halo=.5) for x, k in ((-.10, .34), (-.46, .20)) for q in [P(uniao(*[z.g for z in punho_frente('pele', None)]))]]]
@icone('mente-paciente', 'Mente Paciente', 'Luz')
def _(): return [Luz(disco(0, .12, .56), 'Luz', b=.60, forca=.42, halo=.7), *aura('Luz', .66, 18, .92, .022)[:0], *anel('Luz', .62, .03, c=(0, .12)), *mov(lotus('ouro'), 0, .98, (0, .06)), *[P(tr(Polygon(bez('M 0,0 C .20,.10 .20,.36 0,.52 C -.20,.36 -.20,.10 0,0')).buffer(0), g, 1.0, (0, -.92)), 'pano', .13, alto=.7) for g in (72, -72, 46, -46, 22, -22, 0)]]
# ---------- Paladino
@icone('servir-divindade', 'Servir Divindade', 'Luz')
def _():
    M_ = P(lisa(Polygon(bez('M .02,-.70 L .02,.62 C .02,.72 .12,.72 .15,.62 L .20,.10 C .26,.0 .34,-.10 .36,-.30 C .36,-.50 .30,-.62 .26,-.76 L .02,-.70')).buffer(0), .008), 'pele', .10, [curva([(.10, .58), (.10, .20), (.14, .0)], 14), curva([(.20, .10), (.16, -.10), (.20, -.26)], 12)], .012)
    return [*aura('Luz', .56, 18, .98, .024), Luz(disco(0, .34, .40), 'Luz', b=.5, forca=.55, halo=.9), *mov([M_, P([(.0, -.66), (.30, -.72), (.40, -1.0), (.0, -1.0)], 'azul', .10, [[(.02, -.80), (.34, -.84)]], .018)], 0, 1, (0, .04)), *mov([M_, P([(.0, -.66), (.30, -.72), (.40, -1.0), (.0, -1.0)], 'azul', .10, [[(.02, -.80), (.34, -.84)]], .018)], 0, 1, (0, .04), -1)]
@icone('divindades-maiores', 'Divindades Maiores', 'Luz')
def _(): return [*anel('Luz', .74, .025), *[z for i, c in enumerate(('Fogo', 'Eletricidade', 'Trevas', 'Água', 'Ar', 'Terra')) for z in (P(disco(.74 * cs_(90 + i * 60)[0], .74 * cs_(90 + i * 60)[1], .185), 'ouro', .06), Luz(disco(.74 * cs_(90 + i * 60)[0], .74 * cs_(90 + i * 60)[1], .125), c, b=.12, halo=.5))], *mov(coroa(), 0, .46, (0, -.04))]
@icone('magia-divina', 'Magia Divina', 'Luz')
def _(): return [Luz(tr(estrela(8, .15, .40), 0, 1, (0, .44)), 'Luz', b=.28), *[Luz(None, 'Luz', [[(.48 * cs_(a)[0], .44 + .48 * cs_(a)[1]), (.62 * cs_(a)[0], .44 + .62 * cs_(a)[1])] for a in range(-22, 210, 45)], w=.03)], *mov([mao_('pele')], 14, .62, (-.42, -.44)), *mov([mao_('pele')], 14, .62, (.42, -.44), -1)]
def balanca(m='ouro'):
    o = [P(uniao(caixa(-.045, -.66, .045, .66, .01), caixa(-.30, -.80, .30, -.66, .04)), m, .04), P(faixa(curva([(-.70, .40), (-.30, .54), (0, .50), (.30, .54), (.70, .40)], 40), .09), m, .045), P(disco(0, .70, .10), m, .08)]
    for s in (-1, 1): o += [P(uniao(faixa([(s * .68, .42), (s * .92, -.10)], .022), faixa([(s * .68, .42), (s * .44, -.10)], .022)), m, .01), P(Polygon([(s * .68 + .28 * cs_(a)[0], -.10 + .22 * cs_(a)[1]) for a in np.linspace(180, 360, 30)]), m, .10)]
    return o
@icone('indulgencia-e-julgamento', 'Indulgência e Julgamento', 'Luz')
def _(): return [Luz(Polygon([(-.16, 1.0), (.16, 1.0), (.42, -.98), (-.42, -.98)]), 'Luz', b=.34, forca=.35, halo=.7), *mov(balanca(), 0, 1.02, (0, -.02)), Luz(disco(-.68, .02, .11), 'Vida', b=.09), Luz(disco(.68, .02, .11), 'Sangue', b=.09)]
@icone('habilidade-divina', 'Habilidade Divina', 'Luz')
def _(): return [*aura('Luz', .74, 24, .98, .024), P(disco(0, 0, .66), 'ouro', .10), P(disco(0, 0, .50), 'azul', .14, alto=.6), *mov(estrela_pontas(.46, 'ouro', 4), 0, 1), *mov(estrela_pontas(.28, 'ouro', 4), 45, 1), Luz(disco(0, 0, .10), 'Luz', b=.09, halo=1.4)]
@icone('cura-acelerada', 'Cura Acelerada (Aqua)', 'Água')
def _(): return [*giro('Água', 3, .74, .96, .28, .08), *mov(gota_('Água', .52, (0, -.22)), 0, 1), P(uniao(caixa(-.09, -.52, .09, .10, .02), caixa(-.31, -.30, .31, -.12, .02)), 'creme', .06, tom=.15)]
@icone('arma-flamejante', 'Arma Flamejante (Ignis)', 'Fogo')
def _(): return [*mov(mov(chama('Fogo'), 0, .92, (0, .16)), -38, 1.06, (.10, .08)), *mov(espada_('ferro'), -38, 1.02, (-.02, -.02)), *mov([Luz(lingua(p, .07, 50), 'Fogo', b=.05) for p in ([(.10, -.10), (.24, .16), (.10, .40)], [(-.10, .10), (-.24, .36), (-.08, .64)])], -38, 1.02, (-.02, -.02))]
@icone('escudo-rochoso', 'Escudo Rochoso (Tharion)', 'Terra')
def _():
    F = escudo()[0].g; g = np.random.default_rng(5); o = [P(F, 'pedra', .06, tom=-.12)]
    from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint
    for i, c in enumerate(voronoi_diagram(MultiPoint(g.uniform(-.9, .9, (17, 2))), envelope=shapely.box(-1, -1, 1, 1)).geoms): q = c.intersection(F.buffer(-.05)).buffer(-.022); o += [P(z, 'pedra', .13, tom=g.uniform(-.08, .10), sombra=.5) for z in getattr(q, 'geoms', [q]) if not z.is_empty]
    return [*o, *mov(estrela_pontas(.26, 'ouro', 4), 0, 1, (0, .10))]
@icone('inferioridade', 'Inferioridade (Thenebris)', 'Trevas')
def _(): return [*mov(mov([mao_('roxo')], 180, 1.02, (0, .22)), 0, 1), *gente(dict(cab=(.06, .30), pesc=(.0, .06), qua=(-.16, -.36), omb1=(-.10, .04), cot1=(-.02, -.24), mao1=(.22, -.36), omb2=(.12, .04), cot2=(.22, -.18), mao2=(.36, -.34), joe1=(.10, -.56), pe1=(-.26, -.72), joe2=(-.02, -.66), pe2=(-.40, -.74)), 'bronze', .62, (.0, -.48)), *setas_('Trevas', [(-.72, -.50), (.74, -.50)], .20, 270)]
@icone('precisao-eletrica', 'Precisão Elétrica (Tonitrus)', 'Eletricidade')
def _(): return [*anel('Eletricidade', .62, .05, c=(.0, -.12)), *anel('Eletricidade', .34, .03, c=(0, -.12)), *[Luz(None, 'Eletricidade', [[(.50 * cs_(a)[0], -.12 + .50 * cs_(a)[1]), (.84 * cs_(a)[0], -.12 + .84 * cs_(a)[1])]], w=.05) for a in (0, 180, 270)], *mov(raio_('Luz'), 0, .62, (.04, .44))]
@icone('passos-do-vento', 'Passos do Vento (Tyfã)', 'Ar')
def _(): return [*mov(bota('couro'), 0, .82, (.10, .10)), *mov(asa(), 32, .74, (-.12, .20), -1), *mov(giro('Ar', 3, .08, .62, .75, .10, .34), 0, 1, (.04, -.78))]
# ---------- Samurai
@icone('daisho', 'Daishō', 'Sangue')
def _(): return [P(disco(.0, .0, .80), 'vermelho', .30, alto=.35, tom=-.06), *mov(katana(1, 'preto'), -56, 1.02, (0, .20)), *mov(katana(1, 'vermelho'), -56, .74, (.02, -.32))]
@icone('shukaku-no-kokoro', 'Shūkaku no Kokoro', 'Luz')
def _(): return [P(tr(perfil('bronze').g, 0, .92, (-.04, .02)), 'bronze', .28, tom=-.04), Luz(tr(Polygon(bez('M 0,-.95 C -.60,-.95 -.72,-.40 -.52,-.02 C -.40,.20 -.44,.36 -.34,.56 C -.20,.44 -.16,.32 -.16,.18 C -.02,.40 -.10,.70 .10,1.0 C .16,.66 .46,.42 .50,.10 C .60,.20 .60,.30 .60,.40 C .84,-.10 .74,-.92 0,-.95')).buffer(0), 0, .30, (-.10, .24)), 'Luz', b=.10, halo=1.2), *risca('Luz', [[(-.86, .70), (-.40, .96), (.10, .94)], [(.40, .86), (.66, .70), (.80, .44)]], .05)]
@icone('sento-no-kata', 'Sentō no Kata', 'Trevas')
def _(): return [*[z for a, c, r in ((90, 'Terra', 'D'), (210, 'Ar', 'A'), (330, 'Fogo', 'X')) for z in (P(disco(.52 * cs_(a)[0], .50 * cs_(a)[1], .36), 'ouro', .06), P(disco(.52 * cs_(a)[0], .50 * cs_(a)[1], .28), 'preto', .10, alto=.5, tom=.05), *runa(c, r, .15, (.52 * cs_(a)[0], .50 * cs_(a)[1])))], *mov(katana(), 0, .52, (0, .0))]
@icone('kata-tartaruga', 'Kata da Tartaruga', 'Terra')
def _():
    C = Polygon(bez('M -.74,-.10 C -.66,.62 .66,.62 .74,-.10 C .60,-.22 -.60,-.22 -.74,-.10')).buffer(0); hx = lambda x, y, r: [(x + r * cs_(a)[0], y + r * .92 * cs_(a)[1]) for a in range(0, 361, 60)]
    return [P(caps([[(.66, -.06, .10), (.84, .08, .13), (.92, .12, .11)]], .04), 'verde', .11), P(disco(.92, .15, .025), 'preto', .02, sombra=0), *[P(tubo([(x, -.10), (x + d, -.34), (x + d * 1.7, -.42)], [.13, .11, .10]), 'verde', .10) for x, d in ((-.46, -.06), (.44, .08))], P([(-.70, -.10), (-.94, -.20), (-.66, -.22)], 'verde', .05), P(C, 'casca', .34, [hx(0, .20, .24), hx(-.42, .12, .20), hx(.42, .12, .20)] + [[(-.12, .42), (-.18, .56)], [(.12, .42), (.18, .56)]], .024), P(faixa(curva([(-.76, -.10), (0, -.22), (.76, -.10)], 40), .10, (.1, .1)), 'ouro', .05), *[Luz(faixa(arco_(r, 20, 160, 50, (0, -.10)), .05, (.4, .4)), 'Terra', b=.03) for r in (.96,)]]
@icone('kata-falcao', 'Kata do Falcão', 'Ar')
def _(): return [*mov(asa('casca'), 6, .90, (.10, .0)), *mov(asa('casca'), -6, .90, (-.10, .0), -1), P(Polygon([(-.13, -.30), (-.22, -.82), (0, -.72), (.22, -.82), (.13, -.30)]), 'casca', .08, [[(0, -.36), (0, -.70)], [(-.08, -.36), (-.12, -.74)], [(.08, -.36), (.12, -.74)]], .012), P(caps([[(0, .22, .13), (0, -.10, .19), (0, -.36, .13)]], .04), 'creme', .15, [curva([(-.07, y), (0, y - .04), (.07, y)], 10) for y in (.02, -.10, -.22, -.32)], .012), P(disco(0, .32, .165), 'casca', .13), P([(-.06, .32), (0, .10), (.06, .32)], 'ouro', .05), *[Luz(disco(s * .085, .36, .032), 'Fogo', b=.03, halo=.4) for s in (-1, 1)]]
@icone('kata-tigre', 'Kata do Tigre', 'Fogo')
def _():
    F = lisa(uniao(disco(0, -.02, .66, .60), disco(-.30, -.30, .34), disco(.30, -.30, .34), disco(0, -.46, .34, .24)), .06); f = lambda L: [z for s in (-1, 1) for z in [np.array(p) * [s, 1] for p in L]]
    return [*[z for s in (-1, 1) for z in (P(disco(s * .50, .52, .21), 'ouro', .12), P(disco(s * .50, .52, .11), 'preto', .06, sombra=0))], P(F, 'ouro', .30, alto=.75, tom=.02), *[P(lingua(p, w, 40, .8), 'preto', .02, tom=-.05, sombra=0) for p, w in [(q, w) for L, w in (([[(.10, .56), (.12, .40), (.06, .26)], [(.30, .50), (.30, .36), (.20, .26)], [(.64, .16), (.50, .14), (.38, .20)], [(.66, -.04), (.54, -.06), (.44, .0)], [(.60, -.26), (.50, -.24), (.42, -.18)]], .045),) for q in f(L)]], P(uniao(disco(-.15, -.34, .20, .16), disco(.15, -.34, .20, .16)), 'creme', .13), P([(-.12, -.14), (.12, -.14), (0, -.28)], 'pano', .05), P(faixa(curva([(-.20, -.44), (0, -.36), (.20, -.44)], 20), .03), 'preto', .01, sombra=0), *[z for s in (-1, 1) for z in (P(tr(Polygon(bez('M -.15,.0 C -.06,.11 .08,.09 .15,-.04 C .04,-.09 -.08,-.07 -.15,.0')).buffer(0), -14, 1, (s * .27, .06), -s), 'preto', .02, sombra=0), Luz(disco(s * .26, .06, .055), 'Fogo', b=.05, halo=.6), P([(s * .08, -.46), (s * .16, -.46), (s * .125, -.68)], 'osso', .04))]]
@icone('ketto', 'Kettō', 'Sangue')
def _(): return [Luz(disco(0, .10, .60), 'Sangue', b=.70, forca=.5, halo=.8), *mov(katana(1, 'preto'), 38, .98, (.20, .04)), *mov(katana(1, 'vermelho'), -38, .98, (-.20, .04), -1), Luz(tr(estrela(4, .06, .34), 0, 1, (0, .30)), 'Luz', b=.12)]
def mascara(m='vermelho'):
    F = lisa(Polygon(bez('M -.62,.52 C -.40,.72 .40,.72 .62,.52 C .70,.10 .60,-.30 .36,-.66 C .16,-.84 -.16,-.84 -.36,-.66 C -.60,-.30 -.70,.10 -.62,.52')).buffer(0), .02); D = lambda p: [np.array(p) * [s, 1] for s in (-1, 1)]
    return [*[P(lingua(p, .13, 50), 'osso', .09) for p in D([(.36, .54), (.62, .74), (.60, 1.02)])], P(F, m, .26, D(curva([(.10, .12), (.20, -.10), (.44, -.18)], 16)) + D(curva([(.06, .38), (.28, .42), (.52, .30)], 16)), .026), *[P(lingua(p, .055, 30, .7), 'preto', .03, sombra=0) for p in D([(.08, .24), (.30, .36), (.54, .42)])], *[Luz(q, 'Luz', b=.05, halo=.7) for q in D([(.12, .10), (.32, .20), (.44, .16), (.28, .06)])], P(Polygon(bez('M -.36,-.32 C -.16,-.22 .16,-.22 .36,-.32 C .30,-.60 -.30,-.60 -.36,-.32')).buffer(0), 'preto', .06, tom=-.1, sombra=0), *[P([(x - .055, y), (x + .055, y), (x, y + h)], 'osso', .04) for x, y, h in ((-.24, -.31, -.18), (.24, -.31, -.18), (-.12, -.48, .11), (0, -.50, .11), (.12, -.48, .11), (-.08, -.27, -.09), (.08, -.27, -.09))], P(caps([[(-.09, -.12, .05), (0, -.06, .085), (.09, -.12, .05)]]), m, .06)]
@icone('kamae-no-waza', 'Kamae no Waza', 'Água')
def _(): return [*mov(katana(1, 'preto'), 58, 1.0, (0, -.10)), *mov(mascara('vermelho'), 0, .82, (0, .02))]
ANEL = lambda c: [P(disco(0, 0, .92).difference(disco(0, 0, .80)), 'ouro', .05)]
KAT = lambda g=-32, d=(0, 0), e=.96: mov(katana(1, 'preto'), g, e, d)
@icone('postura-do-fogo', 'Postura do Fogo', 'Fogo')
def _(): return [*mov(chama('Fogo'), 0, .94, (0, .04)), *KAT(-34, (-.02, -.04), 1.0)]
@icone('postura-do-vento', 'Postura do Vento', 'Ar')
def _(): return [*mov(giro('Ar', 4, .20, .96, .55, .15), 0, 1), *KAT(-34, (-.02, -.04), 1.0)]
@icone('postura-do-relampago', 'Postura do Relâmpago', 'Eletricidade')
def _(): return [*mov(raio_('Eletricidade'), 14, 1.04, (.06, 0)), *mov(katana(1, 'preto'), 46, .96, (.02, -.02))]
@icone('postura-da-agua', 'Postura da Água', 'Água')
def _(): return [*[Luz(faixa(curva([(-.98, y), (-.60, y + .22), (-.20, y - .02), (.22, y + .22), (.62, y - .02), (.98, y + .16)], 80), .13, (.25, .25)), 'Água', b=.06) for y in (-.72, -.40, -.08)], Luz(faixa(arco_(.44, -20, 230, 60, (.28, .36), .40), .13, (.1, .6)), 'Água', b=.06), *KAT(-34, (-.10, .04), .96)]
@icone('foco-expandido', 'Foco Expandido', 'Trevas')
def _(): return [*anel('Trevas', .86, .04), *anel('Trevas', .64, .025), *[Luz(disco(.86 * cs_(a)[0], .86 * cs_(a)[1], .09), c, b=.07) for a, c in ((90, 'Fogo'), (210, 'Água'), (330, 'Eletricidade'))], Luz(disco(0, 0, .34), 'Trevas', b=.42, halo=1.3), *mov(giro('Luz', 3, .02, .26, .5, .06), 0, 1)]
