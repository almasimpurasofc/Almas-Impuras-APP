"""Símbolos dos efeitos que o jogador cria (src/efeitos.js, TIPOS), um por tipo, pintados em cada elemento, e alguns a mais para escolher."""
from moldes import *
from hab3 import coroa
@efeito('impacto', 'Impacto')
def _(c): return [Luz(estrela(9, .34, .92, 80), c, b=.4), Luz(estrela(7, .18, .46, 96), c, b=.2), *risca(c, [[(-.96, -.90), (-.74, -.66)], [(.96, .90), (.74, .66)], [(-.96, .86), (-.74, .66)], [(.96, -.86), (.74, -.66)]], .06, (.4, .4))]
@efeito('cura', 'Cura')
def _(c): return [Luz(Polygon(bez('M 0,-.80 C -.30,-.50 -.90,-.20 -.86,.30 C -.82,.72 -.24,.84 0,.42 C .24,.84 .82,.72 .86,.30 C .90,-.20 .30,-.50 0,-.80')).buffer(0), c, b=.5), P(uniao(caixa(-.10, -.32, .10, .30, .02), caixa(-.31, -.11, .31, .09, .02)), 'creme'), *pontinhos(c, [(-.84, .82, 1.3), (.86, .80, 1.3), (-.78, -.56, 1), (.74, -.60, 1)])]
@efeito('escudo', 'Barreira')
def _(c): return [*anel(c, .94, .035, a=35, b=145), *anel(c, .94, .035, a=215, b=325), *mov(escudo(), 0, .82), *mov(estrela_pontas(.30), 0, 1, (0, .04))]
@efeito('forca', 'Fortalecimento')
def _(c): return [Luz(Polygon([(0, .94), (.74, .20), (.34, .20), (.34, -.34), (-.34, -.34), (-.34, .20), (-.74, .20)]), c, b=.4), *setas_(c, [(0, -.62)], .34), *pontinhos(c, [(-.70, .72, 1.2), (.70, .72, 1.2), (-.72, -.40, 1), (.72, -.40, 1)])]
@efeito('fraco', 'Enfraquecimento')
def _(c): return [Luz(Polygon([(0, -.94), (.74, -.20), (.34, -.20), (.34, .34), (-.34, .34), (-.34, -.20), (-.74, -.20)]), c, b=.4), Luz(None, c, [[(.06, .30), (-.10, .10), (.10, -.10), (-.08, -.34), (.04, -.56)]], w=.03), *setas_(c, [(0, .66)], .34, 270)]
@efeito('tele', 'Portal')
def _(c): return [*giro(c, 5, .50, .98, .30, .10), P(disco(0, 0, .44, .58), 'preto', sombra=0), *mov(giro(c, 3, .04, .40, .55, .07, 1.25), 0, 1)]
@efeito('invoca', 'Invocação')
def _(c):
    t = lambda g: [(.70 * cs_(a)[0], .70 * cs_(a)[1]) for a in range(g, g + 361, 90)]; return [*anel(c, .92, .04), *anel(c, .72, .025), Luz(None, c, [t(0), t(45)], w=.032), *[Luz(disco(.82 * cs_(a)[0], .82 * cs_(a)[1], .045), c, b=.04) for a in range(0, 360, 45)], *runa(c, 'F', .24, (0, 0))]
@efeito('transf', 'Transformação')
def _(c): return [*[Luz(faixa(arco_(.76, a, a + 128, 50), .14, (.55, .05)), c, b=.07) for a in (25, 205)], *[Luz(tr(Polygon([(0, .22), (.20, -.12), (-.20, -.12)]), g, 1, (.76 * cs_(a)[0], .76 * cs_(a)[1])), c, b=.09) for a, g in ((158, 66), (338, 246))], *mov(pata(), 0, .62, (0, .02))]
@efeito('arma', 'Arma encantada')
def _(c): return [*mov([Luz(uniao(espada_()[0].g, espada_()[3].g).buffer(.10), c, b=.2, forca=.9), *espada_()], -45, .92, (0, 0)), *pontinhos(c, [(-.62, .56, 1.6), (.70, -.40, 1.5), (-.20, .84, 1), (.82, .10, 1)])]
@efeito('projetil', 'Projétil')
def _(c): return [*risca(c, [[(-.94, -.60), (-.40, -.22), (.10, .10)], [(-.60, -.94), (-.22, -.40), (.10, .10)], [(-.90, -.90), (-.40, -.40), (.20, .20)]], .16, (.9, .05)), Luz(disco(.38, .38, .42), c, b=.4), Luz(None, c, [arco_(.24, 100, 250, 30, (.38, .38))], w=.03)]
@efeito('raio', 'Feixe')
def _(c): return [Luz(faixa([(-.70, -.70), (.92, .92)], .30, (.02, .02)), c, b=.15), Luz(None, c, [[(-.62, -.62), (.86, .86)]], w=.03), Luz(estrela(6, .14, .40), c, b=.2) and Luz(tr(estrela(6, .14, .42), 0, 1, (-.60, -.60)), c, b=.2), *risca(c, [[(-.20, -.52), (.30, -.02), (.80, .48)], [(-.52, -.20), (-.02, .30), (.48, .80)]], .06)]
@efeito('relampago', 'Relâmpago')
def _(c): return [*raio_(c, .98), Luz(None, c, [[(-.30, -.30), (-.60, -.42), (-.56, -.66), (-.86, -.80)], [(.44, .22), (.66, .06), (.62, -.16), (.88, -.34)]], w=.03)]
@efeito('explosao', 'Explosão')
def _(c): return [*anel(c, .92, .03), Luz(estrela(11, .46, .80, 85), c, b=.4), Luz(disco(0, 0, .30), c, b=.3), *pontinhos(c, [(.90, .84, 1.2), (-.88, .86, 1.1), (.88, -.86, 1), (-.90, -.84, 1.2)])]
@efeito('chamas', 'Chamas')
def _(c): return [*chama(c), Luz(tr(chama(c)[0].g, 0, .48, (.02, -.44)), c, b=.2)]
@efeito('cristal', 'Cristais')
def _(c): return [P(tr(Polygon([(0, 0), (w * -.5, L * .02), (-w, L * .70), (0, L), (w * .9, L * .76), (w * .5, L * .02)]), g, 1, (x, -.80)), 'gelo', riscos=[tr([(0, 0), (-w * .1, L * .72), (0, L)], g, 1, (x, -.80)), tr([(-w, L * .70), (-w * .1, L * .72), (w * .9, L * .76)], g, 1, (x, -.80))]) for x, g, L, w in ((-.30, 38, 1.0, .17), (.30, -38, 1.0, .17), (-.12, 14, 1.36, .20), (.16, -12, 1.60, .22), (-.46, 62, .66, .13), (.46, -62, .66, .13))]
@efeito('nevoa', 'Névoa')
def _(c): return [Luz(unary_union([disco(*p) for p in L]).buffer(.02).buffer(-.02), c, b=.3) for L in ([(-.40, .40, .24), (-.04, .56, .32), (.34, .44, .28), (.62, .26, .20), (0, .30, .30)], [(-.66, -.10, .22), (-.32, .06, .28), (.10, .10, .32), (.48, -.04, .27), (.74, -.18, .18), (.1, -.16, .24), (-.34, -.18, .2)])] + risca(c, [[(-.80, -.56), (-.30, -.46), (.20, -.58), (.76, -.48)], [(-.56, -.82), (-.10, -.72), (.30, -.84), (.60, -.76)]], .09, (.4, .4))
@efeito('chuva', 'Chuva')
def _(c): return [Luz(unary_union([disco(*p) for p in [(-.52, .46, .24), (-.18, .62, .30), (.24, .60, .29), (.58, .42, .22), (0, .36, .28), (.3, .36, .2), (-.3, .36, .2)]]).buffer(.02).buffer(-.02), c, b=.3), *[Luz(gota((x, y), .085, -12, 2.6), c, b=.06) for x, y in ((-.56, -.18), (-.20, -.06), (.18, -.20), (.54, -.10), (-.40, -.66), (-.02, -.56), (.34, -.72), (-.72, -.60) , (.70, -.58))]]
@efeito('coluna', 'Coluna de luz')
def _(c): return [Luz(Polygon([(-.30, 1.0), (.30, 1.0), (.40, -.66), (-.40, -.66)]), c, b=.4), Luz(None, c, [[(-.12, .94), (-.16, -.60)], [(.12, .94), (.16, -.60)]], w=.024), *anel(c, .84, .04, .22, c=(0, -.68)), *anel(c, .58, .025, .14, c=(0, -.68)), *pontinhos(c, [(-.66, .30, 1.2), (.68, .50, 1.2), (.66, -.16, 1), (-.62, -.20, .9)])]
@efeito('espinhos', 'Espinhos')
def _(c): return [*[P(lingua([(x, -.80), (x + d * .4, -.80 + h * .55), (x + d, -.80 + h)], w, 50, .7), 'verde', riscos=[[(x + w * .2, -.70), (x + d * .55, -.80 + h * .62)]]) for x, d, h, w in ((-.70, -.18, .90, .15), (-.34, -.10, 1.36, .18), (.62, .22, 1.0, .16), (.28, .12, 1.50, .19), (-.02, .02, 1.74, .20))], P(faixa(curva([(-.96, -.80), (-.40, -.74), (.30, -.82), (.96, -.76)], 40), .14, (.2, .2)), 'pedra')]
@efeito('correntes', 'Correntes')
def _(c): return [*corrente([(-.92, .92), (0, 0), (.92, -.92)], .17, 9), *corrente([(-.92, -.92), (0, 0), (.92, .92)], .17, 9), P(disco(0, 0, .30), 'ouro'), P(uniao(disco(0, .06, .08), Polygon([(-.05, .04), (.05, .04), (.08, -.17), (-.08, -.17)])), 'preto', sombra=0)]
@efeito('garras', 'Garras')
def _(c): return [Luz(faixa(curva([(x + .30, .92), (x + .12, .10), (x - .30, -.92)], 60), w, (.5, .6)), c, b=.1) for x, w in ((-.50, .19), (-.16, .24), (.20, .24), (.54, .19))]
@efeito('laminas', 'Lâminas')
def _(c): return [z for g, d in ((-60, .44), (60, .44), (-30, .30), (30, .30), (0, .22)) for z in mov(adaga(), -g, .98, (math.sin(math.radians(g)) * .34, -.36 + math.cos(math.radians(g)) * .34))]
@efeito('orbes', 'Orbes')
def _(c): return [*anel(c, .72, .025), Luz(disco(0, 0, .26), c, b=.26), *[z for a in (90, 210, 330) for z in (Luz(faixa(arco_(.72, a - 78, a - 8, 40), .13, (.8, .1)), c, b=.06), Luz(disco(.72 * cs_(a)[0], .72 * cs_(a)[1], .19), c, b=.17))]]
@efeito('mente', 'Mente')
def _(c): return [mov([perfil()], 0, .98, (-.04, .0))[0], *mov(giro(c, 3, .02, .38, .85, .07), 0, 1, (-.10, .22))]
@efeito('petalas', 'Folhas')
def _(c): return [*risca(c, [[(-.94, -.50), (-.30, -.70), (.40, -.30), (.90, .20)], [(-.90, .20), (-.30, .02), (.30, .30), (.70, .84)]], .06, (.5, .4)), *[z for x, y, g, e in ((-.46, .42, 50, .66), (.40, .30, -30, .74), (-.24, -.46, 110, .62), (.52, -.56, -70, .60)) for z in mov(folha('verde', 1.0, .36), g, e, (x, y))]]
# a mais, para o jogador escolher
@efeito('aura', 'Aura')
def _(c): return [*gente(DEPE, e=.86, d=(0, -.04)), *anel(c, .92, .045), *anel(c, .76, .022), *aura(c, .80, 12, .90, .02)[:0]]
@efeito('pes', 'Velocidade')
def _(c): return [*risca(c, [[(-.98, y), (-.70, y + .02), (-.40, y)] for y in (.50, .14, -.22, -.56)], .09, (.8, .15)), *mov(bota(), -8, .82, (.22, .02))]
@efeito('visao', 'Visão')
def _(c): return [Luz(None, c, raios_(20, .74, .96), w=.022), *mov([q for q in olho(c)], 0, .84)]
@efeito('voo', 'Voo')
def _(c): return [*mov(asa(), 0, .92, (.04, .0)), *mov(asa(), 0, .92, (-.04, .0), -1), *setas_(c, [(0, -.66), (0, -.88)], .20)]
@efeito('furtivo', 'Furtividade')
def _(c): return mov(capuz('preto', c), 0, .98, (0, .02))
@efeito('sono', 'Sono')
def _(c):
    L = disco(-.14, -.10, .74).difference(disco(.20, .10, .62)); Z = lambda x, y, e: [(x - e, y + e), (x + e, y + e), (x - e, y - e), (x + e, y - e)]; return [Luz(L, c, b=.2), Luz(None, c, [Z(.10, -.02, .15), Z(.46, .36, .19), Z(.80, .80, .13)], w=.045)]
@efeito('medo', 'Medo')
def _(c): return [*mov(caveira('osso', c), 0, 1.04, (0, -.06)), *risca(c, [[(s * .66, -.70), (s * .84, -.20), (s * .74, .30), (s * .90, .72)] for s in (-1, 1)], .07, (.4, .6))]
@efeito('veneno', 'Veneno')
def _(c): return [Luz(gota((0, -.26), .56, 0, 2.2), c, b=.4), *mov(caveira(), 0, .46, (0, -.24)), Luz(disco(-.70, .22, .09), c, b=.07), Luz(disco(.72, .40, .12), c, b=.09), Luz(disco(.66, .02, .06), c, b=.05)]
@efeito('punho', 'Golpe')
def _(c): return [Luz(None, c, raios_(14, .78, .98, 12), w=.035), *mov(punho_frente('pele', None), 0, 1.06, (0, -.02))]
@efeito('tempo', 'Tempo')
def _(c): return [P(disco(0, 0, .90), 'ouro'), P(disco(0, 0, .74), 'creme', riscos=raios_(12, .58, .70)), Luz(None, c, [[(0, 0), (0, .50)], [(0, 0), (.32, -.16)]], w=.05), Luz(disco(0, 0, .07), c, b=.06)]
@efeito('coroa', 'Liderança')
def _(c): return [Luz(None, c, raios_(9, .78, .98, 90)[:2] + raios_(9, .78, .98, 90)[-1:], w=.03), *[Luz(q.g, c, b=q.b) if isinstance(q, Luz) else q for q in mov(coroa(), 0, 1.04, (0, -.10))]]
@efeito('livro', 'Conhecimento')
def _(c): return [*mov(livro(), 0, 1.0, (0, -.26)), *runa(c, 'F', .17, (-.42, .60)), *runa(c, 'D', .20, (.02, .72)), *runa(c, 'X', .16, (.46, .58))]
@efeito('bicho', 'Fera')
def _(c): return [*mov(pata(), 0, 1.16, (0, -.06))]
@efeito('estrela', 'Estrela')
def _(c): return [Luz(estrela(4, .20, .94), c, b=.3), Luz(estrela(4, .12, .54, 45), c, b=.2), *anel(c, .70, .02)]
