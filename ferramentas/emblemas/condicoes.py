"""Condições do livro (13): traço mais grosso e um objeto só, porque também aparecem com 20 px em volta do token."""
from pecas import *
C = {}
K = W * 1.30
def condicao(id_, nome, cor):
    def d(f): C[id_] = (f, nome, cor); H['cond-' + id_] = (f, nome, cor); return f
    return d
def zz(x, y, r, w): return tra([(x - r, y + r), (x + r, y + r), (x - r, y - r), (x + r, y - r)], w=w, a=.12, b=.2)
def corte(e, a, b, w=.11, vao=.075): g = pincel([a, b], w, .10, .10, False); return e.poe(g, g, vao)
@condicao('agarrado', 'Agarrado', 'Terra')
def _():
    pu, m = meia([(0, .95), (.24, .95), (.20, .74), (0, .74)]), meia([(0, .67), (.22, .67), (.44, .52), (.38, .30), (.17, .16), (0, .22)]); e = E(cont(pu, K * .8), cont(m, K * .9))
    de = [pol([(.50, .58), (.66, .56), (.86, .22), (.70, .08), (.60, .30), (.44, .38)]), pol([(.71, .01), (.87, .13), (.80, -.36), (.36, -.86), (.60, -.36)]), pol([(.20, .10), (.38, .22), (.50, -.06), (.36, -.18)]), pol([(.34, -.25), (.49, -.13), (.43, -.42), (.15, -.68), (.30, -.42)])]
    return e.mais([par(q) for q in de], losango(0, -.24, .12, .20))
@condicao('caido', 'Caído', 'Vários')
def _():
    s = meia(np.vstack([elipse(0, 1.36, .30, .30, 90, -58, 30), [(.34, 1.08), (.34, .94), (.17, .94)], curva([(.17, .94), (.19, .62), (.36, .32)], 14), [(.48, .28), (.48, .0), (0, .0)]])); d = [box(-.30, .98, .30, 1.06), box(-.40, .22, .40, .30)]
    x, y, a, k = .70, -.26, 74, .96; e = E(leva(une(cont(s, K), d), x, y, a, k)) 
    return e.mais(pincel([(-.94, -.84), (0, -.80), (.94, -.84)], .12, .3, .3), pincel([(-.72, .56), (-.50, .80), (-.16, .90)], .12, .7, .1), pincel([(-.30, .52), (-.08, .66), (.20, .68)], .10, .7, .1))
@condicao('cego', 'Cego', 'Névoa')
def _():
    o = olho(0, 0, .92)[0]; e = E(cont(o, K), cont(disco(0, .03, .30), K), disco(0, .03, .12)); return corte(e, (-.74, -.80), (.74, .80), .13)
@condicao('contido', 'Contido', 'Água')
def _():
    e = E(); m = anel(0, 0, .40, K * 1.5)
    for x, y, a in ((-.46, -.38, -18), (.46, -.38, 18)): c = box(-.15, .30, .15, .52); e.mais(leva(m.difference(fora(c, .03)), x, y, a)); e.mais(leva(cont(c, K * .8), x, y, a))
    elo = cont(disco(0, 0, .105, .17), K * .9)
    for x, y, a in ((-.29, .32, -46), (0, .50, 90), (.29, .32, 46)): q = leva(disco(0, 0, .105, .17), x, y, a); e.mais(leva(elo, x, y, a))
    return e
@condicao('amedrontado', 'Amedrontado', 'Trevas')
def _():
    s = meia(np.vstack([curva([(0, .90), (.38, .80), (.60, .44), (.58, .02)], 40), [(.72, -.30), (.52, -.34), (.56, -.74), (.32, -.60), (.20, -.92), (0, -.70)]])); o = leva(disco(0, 0, .13, .20), .24, .28, -10); b = leva(disco(0, 0, .17, .26), 0, -.24)
    return E(cont(s, K), par(o), cont(b, K * .8), par(pincel([(.12, .60), (.30, .64), (.42, .50)], .07, .3, .5)))
@condicao('confuso', 'Confuso', 'Criação')
def _():
    return E(pincel(espiral(0, -.04, .70, 70, -1, 2.15, 60, .05), .145, .28, .30, mi=.12), estrela(.70, .70, .22, 4, .26), estrela(-.76, .56, .15, 4, .26), estrela(.80, -.70, .17, 4, .26))
@condicao('envenenado', 'Envenenado', 'Veneno')
def _():
    g = gota(0, -.20, .76, 0, 1.45); o = pol([(.07, -.18), (.15, -.04), (.31, -.08), (.31, -.26), (.20, -.34), (.09, -.29)]); n = pol([(0, -.36), (.065, -.47), (-.065, -.47)]); d = [box(x - .024, -.79, x + .024, -.58) for x in (-.15, 0, .15)]
    return E(cont(g, K), par(o), n, d, anel(-.74, .36, .14, K * .85), anel(.72, .58, .11, K * .85), anel(.80, .16, .075, K * .75))
@condicao('exaustao', 'Exaustão', 'Luz')
def _():
    c = pol(np.vstack([[(-.42, -.60), (-.42, .02)], curva([(-.42, .02), (-.30, .16), (-.08, .08), (.12, .04), (.30, .14), (.42, .0)], 40), [(.42, -.60)]])); e = E(cont(c, K))
    e.mais(pincel([(-.20, .06), (-.21, -.12), (-.21, -.32)], .13, 0, 0, pico=.7), pincel([(.17, .04), (.18, -.06), (.18, -.18)], .11, 0, 0, pico=.7), pincel([(-.92, -.70), (0, -.66), (.92, -.70)], .15, .25, .25), pincel([(-.52, -.90), (0, -.88), (.52, -.90)], .08, .4, .4), reta((.0, .08), (.03, .27), .07))
    return e.mais(voluta([(.02, .34), (.18, .46), (.06, .60), (-.16, .72), (.02, .94)], .17), voluta([(.34, .40), (.46, .54), (.32, .72)], .10), voluta([(-.36, .46), (-.44, .58), (-.34, .72)], .09))
@condicao('incapacitado', 'Incapacitado', 'Neutro')
def _():
    s, t = espada(1.80, .34, .46, .34, K * .80); q = pol([(-1, -1), (1, -1), (1, 1.12), (.20, 1.12), (.06, .94), (-.04, 1.10), (-.18, .92), (-1, .92)]); r = pol([(-1, 3), (1, 3), (1, 1.16), (.20, 1.16), (.06, .98), (-.04, 1.14), (-.18, .96), (-1, .96)])
    a, b = cont(s.intersection(q), K * .85).intersection(box(-1, .46, 1, 3)).union(t.intersection(q)), cont(s.intersection(r), K * .85); e = E()
    for g in (leva(a, -.66, -.72, -42, 1.0), leva(leva(b, 0, -1.36), .56, .30, -84, 1.0)): e.mais(g); e.l.append(g)
    return e.mais(lasca(.02, .62, .16, 80, .7), lasca(-.26, .46, .12, 130, .7), lasca(.36, .78, .14, 50, .7), lasca(.36, -.12, .13, -50, .7))
@condicao('inconsciente', 'Inconsciente', 'Eletricidade')
def _():
    f = elipse(0, .02, .80, .44, 200, 340, 50); c = [pincel([(x * .80, .02 + y * .44), (x * 1.06, -.02 + y * .90)], .10, 0, .75, False) for x, y in [(math.cos(a), math.sin(a)) for a in np.radians((206, 230, 256, 284, 310, 334))]]
    return E(pincel(f, .13, .16, .16, False), c, zz(-.14, .28, .15, K * 1.05), zz(.42, .62, .22, K * 1.25))
@condicao('morrendo', 'Morrendo', 'Sangue')
def _():
    c = caveira(); s, t = leva(c[0], 0, .02, 0, 1.18), leva(c[1], 0, .02, 0, 1.18); e = E(cont(s, K), t); r = tra([(.12, .88), (.20, .66), (.08, .56), (.20, .38)], w=K * .85, a=0, b=.4); return e.poe(r, r, .028)
@condicao('surpreso', 'Surpreso', 'Eletricidade')
def _():
    o = lambda x: une(anel(x, -.22, .36, K), disco(x, -.22, .11)); ex = une(pol([(-.13, .94), (.13, .94), (.065, .42), (-.065, .42)]), losango(0, .24, .09, .12)); return E(leva(une(par(o(.44)), ex, par(pincel([(.28, .44), (.52, .60), (.82, .46)], K, .3, .5)), par(pincel([(.62, .84), (.84, .96)], K * .8, 0, .7))), 0, -.03, 0, .90))
@condicao('surdo', 'Surdo', 'Ar')
def _():
    e = E(pincel([(-.40, .10), (-.42, .50), (-.12, .82), (.28, .74), (.48, .40), (.38, .02), (.14, -.24), (.06, -.56), (-.16, -.78), (-.36, -.66)], .13, .12, .2), pincel([(-.16, .12), (-.14, .42), (.10, .52), (.22, .32), (.10, .08), (-.04, -.06), (.02, -.24)], .10, .2, .4))
    return corte(e, (-.78, -.74), (.80, .74), .13)
@condicao('sangramento', 'Sangramento', 'Sangue')
def _():
    g = gota(0, -.14, .58, 0, 1.62); return E(cont(g, K), leva(pincel(elipse(0, -.20, .27, .30, 168, 262, 30), .10, .3, .3)), par(une(gota(.66, .16, .19, 0, 1.7), gota(.74, -.60, .13, 0, 1.7))), pincel([(-.60, -.88), (0, -.84), (.60, -.88)], .09, .4, .4))
