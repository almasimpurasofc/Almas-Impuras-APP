"""Emblemas das 61 magias do livro. O símbolo de cada uma é o que o dono já tinha aprovado; aqui, no estilo entalhado."""
from pecas import *
from hab1 import alvo
M = {}
def magia(id_, nome, cor, num=''):
    def d(f):
        def g(): e = f(); return numeral(e, num) if num else e
        M[id_] = H[id_] = (g, nome, cor); g.__module__ = 'magias'; return f
    return d
def numeral(e, n):
    """Algarismo entalhado no canto de baixo."""
    b = lambda x: une(box(x - .034, -.86, x + .034, -.54), box(x - .075, -.90, x + .075, -.855), box(x - .075, -.545, x + .075, -.50)); g = une([b(.84 - .155 * k) for k in range(len(n))]); return e.poe(g, g, .05)
def floco(x, y, r, w=W * .55): return une([gira(une(reta((x, y), (x, y + r), w, 0, .5), [reta((x, y + r * .48), (x + s * r * .30, y + r * .78), w * .9, 0, .7) for s in (1, -1)]), a, (x, y)) for a in range(0, 360, 60)])
def nuvem(L): return unary_union([disco(*p) for p in L]).buffer(.012).buffer(-.024).buffer(.012)
def cristal(x, y, L, l, g=0, w=W * .72):
    s = pol([(-l * .5, 0), (-l * .62, L * .66), (0, L), (l * .62, L * .60), (l * .5, 0)]); return leva(s, x, y, g), leva(une(cont(s, w), tra([(-l * .5, L * .62), (l * .04, L * .58), (l * .5, L * .57)], [(l * .04, L * .58), (0, L * .97)], [(l * .04, L * .58), (l * .02, .0)], w=w * .62)), x, y, g)
def seta(x, y, r, g): return leva(pol([(0, r), (-r * .78, -r * .5), (0, -r * .14), (r * .78, -r * .5)]), x, y, g)
def sobe(): """Marca das magias de Aprimorar: arco partido e três pontas que sobem."""; return une(par(une(arco(0, .02, .86, 14, 66, W * 1.0), arco(0, .02, .86, -30, -4, W * .9))), leva(pol([(0, .20), (.20, -.04), (.075, -.04), (0, .07), (-.075, -.04), (-.20, -.04)]), 0, -.80), par(leva(pol([(0, .20), (.20, -.04), (.075, -.04), (0, .07), (-.075, -.04), (-.20, -.04)]), .30, -.74, 0, .72)))
def ovo(x, y, rx, ry, g=0, w=W * .85, voltas=1.4): """Portal: oval com espiral dentro."""; return une(leva(cont(disco(0, 0, rx, ry), w), x, y, g), leva(pincel([(px * rx, py * ry) for px, py in espiral(0, 0, .72, 60, 1, voltas, 40, .08)], w * .9, .3, .3), x, y, g))
# ---------------- Fogo
@magia('maos-flamejantes', 'Mãos Flamejantes', 'Fogo')
def _():
    m = leva(mao(), 0, -.24, 0, .78); e = E(); e.mais(leva(mao_traco(W * 1.05), 0, -.24, 0, .78)); F = une([chama(x, y, L, a, k) for x, y, L, a, k in ((-.52, -.70, .74, 14, 1), (.54, -.70, .74, -14, -1), (-.66, -.80, .44, 24, 1), (.68, -.80, .44, -24, -1), (-.30, .24, .42, 6, 1), (.0, .40, .36, 0, 1), (.30, .24, .42, -6, -1))]); e.mais(F.difference(fora(m, .035))); return e
@magia('estouro-flamejante', 'Estouro Flamejante', 'Fogo')
def _():
    e = E(cont(disco(0, 0, .26), W * .9), estrela(0, 0, .17)); e.mais([gira(leva(lingua(0, 0, .44, 8), .07, .30), a) for a in range(0, 360, 45)]); return e
@magia('explosao-ignea', 'Explosão Ígnea', 'Fogo')
def _():
    p = punho(); e = E(); s, t = leva(p[0], -.46, -.46, -45, .60), leva(p[1].buffer(.006), -.46, -.46, -45, .60); F = une([chama(-.16 + x, -.16 + y, L, a, k) for x, y, L, a, k in ((.02, .02, 1.00, -45, 1), (-.22, .20, .74, -14, 1), (.24, -.22, .74, -76, -1), (-.42, .30, .44, 14, 1), (.34, -.42, .44, -104, -1))]); e.mais(F.difference(fora(s, .036)), t); return e
@magia('lamina-de-fogo', 'Lâmina de Fogo', 'Fogo')
def _():
    e = E(); a = espada(1.98, .17, .34, .36); o = V(-.66, -.74); u, n = V(.669, .743), V(-.743, .669); s = leva(a[0], *o, -42); e.arma(a, *o, -42); e.mais(une([lingua(*(o + u * t + n * .16), L, g) for t, L, g in ((.66, .36, -4), (.98, .42, -10), (1.34, .42, -18))]).difference(fora(s, .02))); e.mais([lasca(*(o + u * t + n * d), L, g, .55) for t, d, L, g in ((1.42, -.22, .19, 52), (1.02, -.24, .19, 48))]); return e
# ---------------- Água
@magia('flecha-gelida', 'Flecha Gélida', 'Água')
def _():
    e = E(); f = flecha(2.22, .24, penas=4); b = une(reta((0, .06), (0, .50), W * .74), [reta((0, .34), (s * .20, .52), W * .62, 0, .8) for s in (1, -1)], cont(losango(0, .66, .095, .19), W * .74)); [e.mais(gira(b, g)) for g in (0, 60, 180, 240, 300)]; e.arma(f, -.80, -.78, -45.7, 1.0, .035); return e
@magia('bencao-de-aqua', 'Bênção de Aqua', 'Água')
def _():
    g = gota(0, .08, .46, 0, 1.75); e = E(cont(g, W * .95)); c = une(box(-.24, -.10, .24, .08), box(-.09, -.25, .09, .23)); e.mais(cont(c, W * .7)); e.mais([pincel(elipse(0, -.52, r, r * .24, 195, 345, 40), W * k, .3, .3, False) for r, k in ((.50, 1.0), (.72, 1.0), (.90, .9))], par(une(estrela(.60, .52, .14), estrela(.74, .10, .10)))); return e
@magia('cacos-de-gelo', 'Cacos de Gelo', 'Água')
def _():
    e = E()
    for x, y, L in ((-.02, -.10, .92), (-.40, -.36, .66), (.34, .20, .66)):
        g = -135; c = pol([(0, L * .55), (.13, L * .18), (.075, -L * .45), (-.075, -L * .45), (-.13, L * .18)]); d = [leva(z, x + (.06 if L > .8 else 0), y, g + 0) for z in (c, une(cont(c, W * .75), tra([(-.12, L * .18), (0, L * .10), (.12, L * .18)], [(0, L * .10), (0, -L * .40)], w=W * .5)))]; e.poe(*d, .03); u = V(.707, .707); n = V(-.707, .707); p = V(x, y) + u * L * .52; e.mais([pincel([p + n * k, p + n * k + u * (.30 - abs(k))], W * .8, .05, .8, False) for k in (-.06, .06)])
    e.mais(floco(.66, -.56, .20), floco(-.66, .50, .16)); return e
@magia('chao-escorregadio', 'Chão Escorregadio', 'Água')
def _():
    p = pol([(-.92, -.30), (-.42, .02), (.92, .02), (.52, -.44), (-.92, -.44)]); q = pol([(-.90, -.34), (.50, -.34), (.88, .0), (.88, -.18), (.50, -.62), (-.90, -.62)]); t = pol([(-.90, -.34), (-.46, .02), (.88, .02), (.50, -.34)]); e = E(cont(t, W * .8), cont(q.difference(fora(t, .0)), W * .75)); e.mais(tra([(-.40, -.08), (-.10, -.16), (.10, -.06)], [(.24, -.22), (.44, -.12), (.62, -.14)], w=W * .6, a=.2, b=.4)); b = leva(bota()[1], -.02, .52, 28, .56); s = leva(bota()[0], -.02, .52, 28, .56); e.poe(s, leva(bota()[1].buffer(.012), -.02, .52, 28, .56), .03); e.mais(arco(.30, .30, .46, 6, 48, W), arco(.30, .30, .60, 12, 40, W * .9), arco(-.10, .44, .52, 140, 186, W), floco(-.68, -.80, .13), floco(.66, -.78, .13)); return e
@magia('estouro-gelido', 'Estouro Gélido', 'Água')
def _():
    e = E()
    for i in range(12): L, l = (.64, .19) if i % 2 == 0 else (.42, .13); s, t = cristal(0, .22, L, l, 0, W * .62); e.poe(gira(s, i * 30), gira(t, i * 30), .018) if i % 2 == 0 else e.mais(gira(t, i * 30).difference(fora(une([gira(cristal(0, .22, .64, .19)[0], j * 60) for j in range(6)]), .02)))
    h = pol([(math.cos(a) * .17, math.sin(a) * .17) for a in np.radians(np.arange(6) * 60 + 30)]); e.poe(h, une(cont(h, W * .7), losango(0, 0, .05)), .01); return e
@magia('nevoa-congelante', 'Névoa Congelante', 'Água')
def _():
    n = nuvem([(-.42, .22, .24), (-.14, .44, .28), (.24, .40, .30), (.52, .18, .24), (.10, .16, .30)]); e = E(cont(n, W)); e.mais(pincel(espiral(.06, .30, .19, 200, -1, 1.1), W * .9, .2, .3)); e.mais(floco(0, -.44, .34, W * .75), floco(-.56, -.40, .20), floco(.56, -.40, .20), floco(-.30, -.80, .11, W * .5), floco(.32, -.80, .11, W * .5)); return e
@magia('nuvem-de-neblina', 'Nuvem de Neblina', 'Água')
def _():
    b = nuvem([(-.10, .46, .22), (.16, .58, .25), (.42, .42, .20), (.16, .36, .24)]); n = nuvem([(-.56, .08, .22), (-.26, .26, .28), (.12, .22, .28), (.46, .10, .24), (0, .06, .26), (.66, .0, .16), (-.70, -.02, .13)]); e = E(cont(b, W * .8)); e.poe(n, cont(n, W), .03); e.mais(voluta([(-.86, -.36), (-.40, -.30), (.10, -.38), (.44, -.34)] + espiral(.56, -.44, .13, 120, -1, 1.0), .07), pincel([(-.60, -.60), (-.10, -.54), (.36, -.64), (.80, -.62)], .07, .4, .5), pincel([(-.80, -.80), (-.40, -.76), (.10, -.84)], .06, .4, .5)); return e
# ---------------- Sangue
@magia('absorcao-sanguinea', 'Absorção Sanguínea', 'Sangue')
def _():
    e = E(leva(mao_traco(W * .92), 0, -.16, 0, .94)); g = gota(0, -.42, .19, 0, 1.35); e.poe(g, une(cont(g, W * .7), arco(0, -.45, .095, -80, -10, W * .4)), .02); e.mais([cont(gota(x, y, .080, a, 1.7), W * .52) for x, y, a in ((0, .76, 0), (-.42, .70, 24), (.46, .70, -24))], par(une(gota(.78, .34, .05, -40, 1.7), gota(.82, -.10, .045, -60, 1.7)))); return e
@magia('deteriorar-ferimento', 'Deteriorar Ferimento', 'Sangue')
def _():
    c = pol([(-.86, -.62), (-.46, -.24), (-.34, -.28), (-.02, .10), (.10, .04), (.40, .40), (.50, .36), (.86, .78), (.42, .52), (.36, .56), (.0, .28), (-.10, .30), (-.40, -.06), (-.52, -.06)]); e = E(cont(c, W * .85)); e.tinta(c, 2.2)
    for x, y, a, L in ((-.56, -.12, 130, .34), (-.26, .14, 128, .46), (.10, .40, 126, .44), (.44, .62, 130, .30), (-.36, -.32, -48, .40), (-.02, .0, -50, .46), (.32, .26, -48, .42), (.62, .46, -46, .26)): d = V(math.cos(math.radians(a)), math.sin(math.radians(a))); n = V(-d[1], d[0]); q = pol([V(x, y) + n * .075, V(x, y) + d * L, V(x, y) - n * .075]); e.poe(q, cont(q, W * .5), .0)
    e.mais(gota(-.22, -.76, .075, 0, 1.7), gota(.26, -.60, .065, 0, 1.7), gota(.62, -.30, .055, 0, 1.7)); return e
@magia('flecha-de-sangue', 'Flecha de Sangue', 'Sangue')
def _():
    f = flecha(2.24, .44, penas=4); s, t = leva(f[0], -.78, -.78, -45), leva(f[1], -.78, -.78, -45); e = E(t); e.l.append(s); e.mais(cont(gota(.30, -.30, .13, 0, 1.6), W * .62), gota(.02, -.52, .075, 0, 1.7), gota(.60, -.02, .075, 0, 1.7), gota(-.44, .34, .06, 0, 1.7), gota(-.10, .60, .05, 0, 1.7)); e.mais(pincel([(-.70, .02), (-.36, .02), (-.06, .30)], .06, .5, .3), pincel([(-.30, -.86), (.0, -.80), (.16, -.62)], .055, .5, .3)); return e
@magia('sede-carmesim', 'Sede Carmesim', 'Sangue')
def _():
    fo = meia(np.vstack([[(0, .36)], curva([(0, .36), (.20, .52), (.52, .36), (.90, .06)], 30), curva([(.90, .06), (.54, -.36), (0, -.50)], 30)])); de = meia(np.vstack([curva([(0, .16), (.34, .18), (.68, .04)], 20), curva([(.68, .04), (.38, -.20), (0, -.28)], 20)])); e = E(cont(fo, W), cont(de, W * .75)); e.tinta(fo.difference(de), 1.6); d = [pol([(x - w_, .20 - x * .02), (x + w_, .19 - x * .05), (x, y)]) for x, w_, y in ((.30, .085, -.20), (.10, .055, .02), (.48, .05, .02))]; e.mais(par(une([q.intersection(de) for q in d]))); e.mais(cont(gota(.30, -.66, .11, 0, 1.7), W * .6), gota(-.18, -.72, .065, 0, 1.7), gota(.06, -.88, .05, 0, 1.7)); return e
# ---------------- Terra
@magia('ajudante-de-terra', 'Ajudante de Terra', 'Terra')
def _():
    e = E(); P = [pol([(-.20, .52), (-.24, .78), (-.10, .92), (.12, .90), (.24, .76), (.20, .52)]), pol([(-.38, .46), (.36, .48), (.44, .24), (.26, -.18), (-.26, -.20), (-.46, .18)]), pol([(.50, .46), (.74, .44), (.78, .20), (.56, .12), (.50, .24)]), pol([(.60, .06), (.84, .10), (.92, -.20), (.78, -.36), (.56, -.22)]), pol([(.06, -.26), (.32, -.24), (.38, -.52), (.10, -.54)]), pol([(.08, -.60), (.42, -.58), (.52, -.88), (.06, -.88)])]
    e.mais(cont(P[0], W * .75), cont(P[1], W * .85), par(une([cont(q, W * .72) for q in P[2:]])), par(pol([(.04, .70), (.15, .76), (.13, .67)]))); e.mais(tra([(-.42, .20), (-.12, .10), (.06, .24), (.40, .24)], [(-.12, .10), (-.04, -.18)], w=W * .55, b=.2)); return e
@magia('armadura-de-terra', 'Armadura de Terra', 'Terra')
def _():
    p = meia([(0, .44), (.16, .48), (.26, .72), (.42, .64), (.46, .24), (.44, -.12), (.36, -.44), (0, -.52)]); e = E(cont(p, W)); e.tinta(p, .8); o = pol([(.50, .78), (.74, .74), (.92, .50), (.86, .24), (.62, .18), (.52, .38)]); e.mais(par(une(cont(o, W * .8), tra([(.54, .60), (.70, .50), (.88, .52)], [(.70, .50), (.66, .24)], w=W * .5)))); L = [[(-.46, .20), (-.16, .26), (.04, .10), (.44, .20)], [(-.16, .26), (-.10, .46)], [(.04, .10), (-.06, -.18), (-.44, -.14)], [(-.06, -.18), (.20, -.28), (.42, -.14)], [(.20, -.28), (.16, -.50)], [(-.06, -.18), (-.14, -.50)]]; e.mais(tra(*L, w=W * .62).intersection(p)); e.mais([pedra(x, y, r, i) for i, (x, y, r) in enumerate(((-.60, -.62, .11), (-.30, -.80, .08), (.02, -.76, .10), (.34, -.80, .08), (.62, -.60, .11), (-.82, -.24, .06), (.82, -.22, .06)))]); return e
def rochedo(x, y, r):
    p = [V(math.cos(a) * f * r + x, math.sin(a) * f * r + y) for a, f in zip(np.radians((8, 52, 98, 146, 196, 242, 290, 330)), (1, .96, 1.04, .94, 1.02, .98, 1.0, .94))]; c = [V(x + dx * r, y + dy * r) for dx, dy in ((-.10, .36), (.34, -.06), (-.32, -.28))]; g = pol(p); return g, une(cont(g, W * .95), tra([c[0], c[1], c[2], c[0]], [c[0], p[2]], [c[0], p[3]], [c[1], p[0]], [c[1], p[7]], [c[2], p[5]], [c[2], p[4]], w=W * .6))
@magia('arremessar-rocha', 'Arremessar Rocha', 'Terra')
def _():
    g, t = rochedo(.30, .30, .54); e = E(t); e.tinta(g, .8); e.mais([pincel([a, b], w, .8, .1, False) for a, b, w in (((-.88, -.34), (-.30, .10), .085), ((-.86, -.86), (-.14, -.18), .10), ((-.34, -.88), (.12, -.30), .085))], pedra(-.52, -.18, .09, 1), pedra(-.24, -.62, .10, 2), pedra(-.66, -.62, .06, 3), pedra(.26, -.62, .06, 0)); return e
@magia('casca-rochosa', 'Casca Rochosa', 'Terra')
def _():
    s = elmo_nu(); e = E(cont(s, W)); L = [[(0, .86), (0, .50), (-.22, .34), (-.02, .10), (-.10, -.16), (.0, -.40), (-.14, -.62), (-.04, -.90)], [(-.22, .34), (-.42, .36)], [(-.02, .10), (-.36, .06)], [(-.10, -.16), (-.46, -.18), (-.62, -.34)], [(-.46, -.18), (-.40, -.52), (-.14, -.62)], [(-.40, -.52), (-.84, -.60)], [(-.40, -.52), (-.44, -.90)]]; e.mais(tra(*L, w=W * .7).intersection(s)); m = s.intersection(box(-1, -1, -.02, 1)); e.tinta(m, 1.6); e.mais(pol([(.07, .30), (.25, .38), (.20, .27)]), pedra(.66, .52, .10, 1), pedra(.84, .20, .07, 2), pedra(.52, .82, .06, 3)); return e
@magia('danca-das-laminas', 'Dança das Lâminas', 'Terra')
def _():
    e = E(); a, b = adaga(1.52, .25, .27, .28), adaga(1.22, .22, .24, .24); e.arma(a, .0, .86, 180); e.arma(b, -.68, .54, 204); e.arma(b, .68, .54, 156); s = une(leva(a[0], 0, .86, 180), leva(b[0], -.68, .54, 204), leva(b[0], .68, .54, 156)); g = [arco(0, -.56, .86, 150, 262, W * 1.5, .26, .3, .7), arco(.02, -.56, .86, -96, 38, W * 1.6, .27, .75, .3), arco(0, -.70, .66, 215, 262, W * .9, .22, .6, .6), arco(0, -.70, .66, 285, 330, W * .9, .22, .6, .8)]; e.mais(une(g).difference(fora(s, .035))); return e
@magia('escudo-petreo', 'Escudo Pétreo', 'Terra')
def _():
    s = scale(leva(escudo(.90), 0, .0), .90, 1, origin=(0, 0)); e = E(cont(s, W * 1.05)); e.tinta(fora(s, -.13), .9); R = [[(-.62, .50), (-.36, .56), (-.02, .70), (.12, .60)], [(.12, .60), (.04, .30), (.16, .24), (.30, .02), (.48, -.02)], [(.04, .30), (-.30, .22), (-.38, -.02), (-.60, -.08)], [(.30, .02), (.18, -.20), (-.26, -.30), (-.34, -.50)], [(.18, -.20), (.26, -.42), (.10, -.56), (.04, -.78)], [(.26, .60), (.40, .52), (.60, .50)], [(-.62, .50), (-.60, .22)]]
    e.mais(une([pincel(q, W * .82, 0 if i in (1, 2, 3, 4) else .3, .35 if i in (1, 2, 3, 4) else .3, False) for i, q in enumerate(R)]).intersection(fora(s, -.09)), [pedra(x, y, r, i) for i, (x, y, r) in enumerate(((-.84, -.36, .11), (-.88, .02, .055), (-.60, -.76, .06), (.84, -.46, .11), (.90, -.10, .06), (.58, -.80, .05)))]); return e
def elmo_nu():
    """Busto de frente: cabeça, pescoço e ombros."""
    return meia([(0, .88), (.24, .82), (.40, .60), (.40, .32), (.28, .04), (.16, -.08), (.18, -.24), (.56, -.36), (.80, -.56), (.86, -.92), (0, -.92)])
def fenda(k, ped): e = E(tra([(-.94, .10), (-.62, .16), (-.34, .08), (-.16, .14)], [(.18, .14), (.40, .08), (.66, .16), (.94, .10)], w=W * .9)); g = pol([(-.16, .14), (.02, -.10), (-.26, -.30), (.02, -.46), (-.34, -.90), (.30, -.90), (.34, -.50), (.10, -.32), (.32, -.12), (.18, .14)]); e.mais(cont(g, W * .85)); e.tinta(g, 1.8); e.mais(tra([(.32, -.12), (.56, -.20), (.70, -.12)], [(-.26, -.30), (-.52, -.24), (-.70, -.34)], [(-.18, -.68), (-.46, -.62), (-.62, -.74)], w=W * .7, b=.6)); e.mais([rochedo(x, y, r)[1] if r > .15 else pedra(x, y, r, i) for i, (x, y, r) in enumerate(ped)]); return e
@magia('fissura-i', 'Fissura I', 'Terra', 'I')
def _(): return fenda(1, ((-.02, .50, .17), (-.44, .44, .09), (.40, .46, .10), (.20, .80, .06), (-.26, .78, .05)))
@magia('fissura-ii', 'Fissura II', 'Terra', 'II')
def _(): return fenda(2, ((-.24, .46, .19), (.24, .54, .20), (-.62, .40, .11), (.64, .42, .11), (-.42, .80, .08), (.02, .86, .07), (.56, .78, .07), (-.76, .70, .05)))
@magia('lancas-de-terra', 'Lanças de Terra', 'Terra')
def _():
    e = E()
    for x, y, L, l, g in ((-.46, -.66, 1.02, .30, 24), (.46, -.66, 1.02, .30, -24), (0, -.66, 1.54, .36, 0)): s = pol([(-l / 2, 0), (0, L), (l / 2, 0)]); e.poe(leva(s, x, y, g), leva(une(cont(s, W * .85), tra([(0, L * .92), (l * .08, L * .4), (-l * .04, .03)], w=W * .6, a=.2)), x, y, g), .034)
    for i, (x, y, r) in enumerate(((-.72, -.76, .15), (-.36, -.78, .13), (0, -.76, .16), (.36, -.78, .13), (.72, -.76, .15))): p = pol(np.array(pedra(x, y, r, i).exterior.coords) if hasattr(pedra(x, y, r, i), 'exterior') else elipse(x, y, r)); e.poe(p, cont(p, W * .72), .016)
    e.mais(pedra(-.62, .52, .055, 1), pedra(.66, .46, .055, 2)); return e
@magia('prancha-telurica', 'Prancha Telúrica', 'Terra')
def _():
    p = pol([(-.92, .18), (-.70, .34), (.70, .34), (.92, .18), (.62, .06), (-.62, .06)]); f = pol([(-.62, .04), (.62, .04), (.40, -.24), (.24, -.16), (.06, -.60), (-.14, -.22), (-.32, -.34)]); e = E(cont(p, W * .9), cont(f, W * .8), tra([(-.30, .02), (-.22, -.18)], [(.14, .02), (.06, -.30)], [(.40, .02), (.34, -.14)], w=W * .55, b=.4)); e.mais(par(une(voluta([(.86, -.46), (.60, -.38), (.34, -.46)][::-1][:0] + [(.94, -.36), (.66, -.30), (.40, -.40)], .07), pincel([(.88, -.62), (.52, -.56), (.20, -.72)], .075, .4, .5)))); b = leva(bota()[0], -.03, .60, 0, .34); e.mais(par(une(pincel([(.34, .42), (.42, .60), (.32, .76)], W * .9, .3, .6), pincel([(.60, .46), (.68, .62), (.60, .78)], W * .9, .3, .6)))); s, t = cristal(0, .40, .50, .22, 0, W * .8); e.mais(t); return e
# ---------------- Ar
@magia('fissura-no-ar', 'Fissura no Ar', 'Ar')
def _():
    f = lambda x, y, r, w: leva(disco(0, 0, 1).difference(disco(-.36, -.0, 1.02)), x, y, 36, r); e = E(); L = [f(-.10, -.12, .92, 0), f(-.36, -.30, .72, 0), f(-.56, -.46, .50, 0)]; e.mais([cont(L[0], W * .85), cont(L[1], W * .8), L[2]]); e.mais([pincel([(-.90, y), (-.40, y + .10), (x, y + .02)], .055, .6, .4) for y, x in ((.62, .0), (.36, -.24))], [lasca(x, y, .10, 30, .6) for x, y in ((.78, .66), (.86, -.40))]); return e
@magia('lufada-de-vento', 'Lufada de Vento', 'Ar')
def _():
    return E(voluta([(-.86, .16), (-.62, .32), (-.30, .32), (.0, .28)] + espiral(.14, .54, .27, -80, 1), .100), voluta([(-.86, -.06), (-.60, .08), (-.30, .06), (.10, -.12), (.40, -.20)] + espiral(.58, .06, .27, -86, 1), .110), voluta([(-.86, -.34), (-.66, -.20), (-.44, -.20)] + espiral(-.32, -.50, .29, 78, -1), .096), folha(.50, .36, .46, 48)[1], folha(.10, -.46, .44, 12)[1])
@magia('passos-leves', 'Passos Leves', 'Ar')
def _():
    p = pol(np.vstack([curva([(-.13, -.10), (.02, -.04), (.17, -.10), (.19, .22), (.10, .56), (-.06, .60), (-.18, .40), (-.13, -.10)], 60)])); c = pol(curva([(-.10, -.20), (.10, -.18), (.11, -.42), (-.0, -.50), (-.11, -.42)], 40, True)); s = une(p, c); e = E()
    for q, x, y, a in ((s, .34, .16, -16), (esp(s), -.34, -.24, -8)): e.mais(leva(une(cont(q, W * .85)), x, y, a, 1.0))
    e.mais(voluta([(-.92, -.80), (-.40, -.72), (.20, -.78), (.50, -.74)] + espiral(.60, -.56, .17, -70, 1, 1.0), .075), par(folha(.62, .66, .0001 + .01, 0)[0]) if 0 else folha(-.70, .46, .40, 40)[1], pincel([(.62, -.10), (.78, -.02), (.92, -.06)], .06, .4, .4), pincel([(-.30, .82), (-.10, .88), (.10, .84)], .06, .4, .4)); return e
@magia('retorno', 'Retorno', 'Ar')
def _():
    a = pincel(elipse(0, 0, .74, .74, 128, -168, 110), .13, .5, 0, False); t = math.radians(-172); e = E(a, seta(math.cos(t) * .74, math.sin(t) * .74, .25, 6)); m = machado(1.30, .44, False); e.arma(m, .34, -.46, 34, .94); return e
@magia('voli-tyfonas', 'Volí Tyfónas', 'Ar')
def _():
    f = flecha(2.30, .28, penas=3); s, t = leva(f[0], -.80, -.80, -45), leva(f[1], -.80, -.80, -45); e = E(); R = [pincel([(math.cos(a) * r, math.sin(a) * r * .34) for a in np.radians(np.linspace(-200, 60, 60))], .075 - .008 * i, .35, .30, False) for i, r in enumerate((.58, .46, .34, .22, .13))]; [e.mais(leva(g, -.42 + i * .19, -.42 + i * .19, 135 - 180)) for i, g in enumerate(R)]; e.l.append(s); e.poe(s, t, .03); e.mais(pincel([(-.10, .78), (.14, .74), (.30, .60)], .055, .4, .4), pincel([(.86, -.02), (.80, .20), (.66, .32)][::-1], .055, .4, .4)); return e
# ---------------- Eletricidade e Luz
@magia('golpe-eletrico', 'Golpe Elétrico', 'Eletricidade')
def _():
    e = E(); e.arma(espada(2.26, .16, .30, .36), .72, .80, 137); z = zigue([(-.72, .82), (-.06, .16), (-.34, -.04), (.34, -.30), (.10, -.44), (.70, -.86)], .22, [.9, .9, .9, .8]); e.poe(z, z, .035); e.mais(zigue([(.10, .84), (-.06, .64), (.04, .62), (-.18, .44)], .06), zigue([(-.52, .28), (-.72, .04), (-.58, .06), (-.76, -.20)], .08)); return e
@magia('golpe-veloz', 'Golpe Veloz', 'Eletricidade')
def _():
    e = E(); a = espada(2.00, .17, .30, .32); o = (-.62, -.80); s = leva(a[0], *o, -40); e.arma(a, *o, -40); e.mais(une([pincel([V(*o) + V(-math.sin(q), math.cos(q)) * r for q in np.radians(np.linspace(b, -30, 40))], w, .85, .10, False) for r, b, w in ((1.72, 20, .15), (1.38, 26, .13), (1.04, 34, .10))]).difference(fora(s, .03))); e.mais(zigue([(.46, .06), (.26, -.26), (.42, -.28), (.16, -.74)], .11), zigue([(.80, .20), (.66, -.08), (.80, -.10), (.60, -.46)], .085), zigue([(.86, -.44), (.76, -.60), (.86, -.62), (.74, -.80)], .055)); return e
@magia('fado', 'Fado', 'Luz')
def _():
    h = coracao(); f = leva(h, 0, .52, 0, .50); F = une([gira(f, a) for a in (0, 90, 180, 270)]); e = E(); [e.poe(leva(gira(f, a), 0, .10), leva(une(cont(gira(f, a), W * .85), gira(reta((0, .16), (0, .46), W * .55, 0, .6), a)), 0, .10), .018) for a in (0, 90, 180, 270)]; e.mais(pincel([(.03, .02), (.10, -.40), (.0, -.88)], .085, 0, .2).difference(fora(leva(F, 0, .10), .02))); e.mais(estrela(.68, -.52, .18), estrela(-.62, -.58, .15), par(estrela(.74, .74, .12))); return e
@magia('espirito-da-sorte', 'Espírito da Sorte', 'Luz')
def _():
    a = asa(); e = E(par(leva(a[1], .24, .04, 0, .72))); c = disco(0, .10, .27); e.poe(c, une(cont(c, W * .85)), .03); f = leva(coracao(), 0, .52, 0, .50); e.mais(une([leva(gira(f, q), 0, .10, 0, .26) for q in (0, 90, 180, 270)])); e.mais(anel(0, .66, .20, W * .75, .07), estrela(0, -.50, .26, 4, .26, 0, .36), par(une(estrela(.40, -.52, .14), estrela(.72, -.34, .10), estrela(.24, -.82, .09)))); return e
@magia('equinocio', 'Equinócio', 'Luz')
def _():
    c = V(-.04, 0); e = E(); m = box(-2, -2, -.08, 2); r = [pol([c + V(math.cos(a - .17), math.sin(a - .17)) * .52, c + V(math.cos(a), math.sin(a)) * .88, c + V(math.cos(a + .17), math.sin(a + .17)) * .52]) for a in np.radians((97, 122, 151, 180, 209, 238, 263))]; e.mais([cont(z.intersection(m), W * .62) for z in r], anel(*c, .44, W * .75).intersection(m), arco(*c, .33, 92, 268, W * .5, None, 0, 0).intersection(m)); d = pol(elipse(0, 0, .64, .64, -90, 90, 70)); l = d.difference(disco(-.20, 0, .70, .60)); e.mais(cont(d, W * .75), l, estrela(.24, 0, .19, 4, .2, 0, .25)); return e
# ---------------- Trevas
@magia('aprimorar-forca', 'Aprimorar Força', 'Trevas')
def _(): p = punho(); return E(sobe(), leva(p[1].buffer(.004), 0, .10, 0, .66))
@magia('aprimorar-constituicao', 'Aprimorar Constituição', 'Trevas')
def _(): c = leva(coracao(), 0, .18, 0, .66); return E(sobe(), cont(c, W * .95), cont(une(box(-.19, .14, .19, .30), box(-.08, .03, .08, .41)), W * .62))
@magia('aprimorar-destreza', 'Aprimorar Destreza', 'Trevas')
def _(): b = bota(); a = asa(); e = E(sobe()); e.mais(leva(b[1].buffer(.006), .12, .14, 0, .66)); e.poe(leva(esp(a[0]), -.04, .26, 4, .56), leva(esp(asa(W * 1.0)[1]), -.04, .26, 4, .56), .02); return e
@magia('aprimorar-inteligencia', 'Aprimorar Inteligência', 'Trevas')
def _(): e = E(sobe(), leva(livro()[1].buffer(.004), 0, -.12, 0, .66)); e.mais(cont(estrela(0, .46, .24, 4, .28, 0, .32), W * .65), par(estrela(.32, .44, .12))); return e
@magia('aprimorar-sabedoria', 'Aprimorar Sabedoria', 'Trevas')
def _(): return E(sobe(), olho(0, .12, .60, True)[1], [pincel([(math.cos(a) * .50, .12 + math.sin(a) * .42), (math.cos(a) * .70, .12 + math.sin(a) * .62)], W * .9, 0, .8, False) for a in np.radians((50, 70, 90, 110, 130))])
@magia('aprimorar-carisma', 'Aprimorar Carisma', 'Trevas')
def _(): c = meia([(0, .66), (.18, .22), (.34, .50), (.58, .56), (.46, -.16), (0, -.24)]); return E(sobe(), cont(c, W * .95), tra([(-.42, .0), (0, -.08), (.42, .0)], w=W * .6), losango(0, .16, .07, .12), par(losango(.26, .16, .045, .08)), anel(0, .74, .07, W * .6), par(anel(.60, .64, .06, W * .55)))
@magia('ataque-guiado', 'Ataque Guiado', 'Trevas')
def _():
    e = E(alvo(.42, .42, .32, W * .72)); e.arma(adaga(1.80, .22, .27, .32), -.82, -.82, -45, 1.0, .036); e.mais(pincel([(-.84, .02), (-.50, .30), (-.10, .46)], .07, .5, .2), pincel([(.02, -.84), (.30, -.50), (.46, -.10)], .07, .5, .2)); return e
@magia('confundir-mente', 'Confundir Mente', 'Trevas')
def _():
    p = pol(np.vstack([curva([(-.34, -.86), (-.30, -.50), (-.52, -.16), (-.58, .24), (-.36, .64), (.06, .78), (.40, .62), (.52, .30)], 70), [(.50, .16), (.68, -.10), (.54, -.16), (.56, -.30), (.50, -.36), (.50, -.50), (.36, -.58), (.14, -.54), (.12, -.86)]])); e = E(cont(p, W).difference(box(-.30, -.90, .08, -.80))); e.mais(pincel(espiral(-.04, .24, .36, 0, 1, 2.1, 60, .08), .075, .12, .4)); e.mais(estrela(.80, .56, .15), estrela(-.80, .60, .12), estrela(.82, .10, .09), estrela(-.80, -.36, .10)); return e
@magia('espelho-negro', 'Espelho Negro', 'Trevas')
def _():
    e = E(anel(0, .14, .50, W * .75, .58), anel(0, .14, .40, W * .52, .48)); e.poe(losango(0, .74, .10, .20), cont(losango(0, .74, .10, .20), W * .66), .0); e.mais([cont(estrela(s * .63, .14, .17, 4, .30, 0, .17), W * .55) for s in (1, -1)]); pe = pol(np.vstack([curva([(-.10, -.44), (-.09, -.58), (-.30, -.84)], 20), curva([(-.30, -.84), (0, -.80), (.30, -.84)], 12), curva([(.30, -.84), (.09, -.58), (.10, -.44)], 20)])); e.poe(pe, cont(pe, W * .66), 0); q = losango(0, -.44, .085, .11); e.poe(q, cont(q, W * .5), 0)
    e.mais(par(pol(np.vstack([curva([(.06, .14), (.16, .18), (.28, .30)], 12), curva([(.28, .30), (.24, .14), (.14, .11), (.06, .14)], 14)]))), risco(.14, -.08, .44, 46, W * .5), risco(.02, -.12, .28, 46, W * .42)); return e
@magia('explosao-distorcida', 'Explosão Distorcida', 'Trevas')
def _():
    g = estrela(0, 0, .90, 11, .56, 0); g = affine_twist(g, .55); b = disco(0, 0, .40); e = E(cont(g.difference(disco(0, 0, .30)), W * .85)); e.mais(pincel(espiral(0, 0, .25, 40, 1, 1.3, 40, .10), .075, .2, .4)); return e
def affine_twist(g, k): f = lambda c: [(x * math.cos(k * (1 - math.hypot(x, y))) - y * math.sin(k * (1 - math.hypot(x, y))), x * math.sin(k * (1 - math.hypot(x, y))) + y * math.cos(k * (1 - math.hypot(x, y)))) for x, y in np.array(LineString(c).segmentize(.03).coords)]; return pol(f(g.exterior.coords))
def garra():
    """Mão de sombra vindo do alto, aberta para baixo, com garras."""
    d = [((-.24, .22), (-.62, .06), (-.74, -.40), .15), ((-.20, .0), (-.38, -.30), (-.40, -.78), .16), ((-.02, -.04), (-.02, -.40), (.02, -.94), .17), ((.16, .0), (.34, -.30), (.42, -.78), .16), ((.24, .20), (.62, .02), (.72, -.34), .15)]; L = []
    for a, b, c, w in d:
        a, b, c = V(*a), V(*b), V(*c); u = (c - b) / np.hypot(*(c - b)); v = (b - a) / np.hypot(*(b - a)); n, m = V(-u[1], u[0]), V(-v[1], v[0]); k = (n + m) / 2; L.append(pol([a + m * w * .55, b + k * w * .62, b + u * np.hypot(*(c - b)) * .45 + n * w * .40, c, b + u * np.hypot(*(c - b)) * .45 - n * w * .44, b - k * w * .50, a - m * w * .55]))
    return une(L, pol([(-.30, .34), (-.17, .52), (-.17, .70), (.17, .70), (.17, .52), (.30, .32), (.24, -.0), (0, -.10), (-.26, .02)]))
def palma(k):
    g = garra(); e = E(cont(g, W * .85).difference(box(-.125, .66, .125, .8))); e.tinta(g, 1.5); e.mais(une(cont(losango(0, .22, .10, .15), W * .55)), tra([(-.60, -.02), (-.70, -.06)], [(-.40, -.36), (-.30, -.36)], [(-.06, -.42), (.06, -.42)], [(.32, -.36), (.42, -.34)], w=W * .5)); o = cont(disco(0, .72, .50, .17), W * .85); q = une(o, cont(disco(0, .72, .28, .085), W * .6)); e.g[None] = e.g[None].difference(fora(disco(0, .72, .50, .17), .02)); e.mais(q)
    e.mais(par(pincel([(.62, .52), (.76, .66), (.70, .86)], .06, .4, .4)))
    if k == 2: e.mais(par(pincel([(.78, .40), (.92, .62), (.86, .90)], .06, .4, .4)), par(estrela(.88, .12, .10)))
    return e
@magia('palma-de-thenebris-i', 'Palma de Thenebris I', 'Trevas', 'I')
def _(): return palma(1)
@magia('palma-de-thenebris-ii', 'Palma de Thenebris II', 'Trevas', 'II')
def _(): return palma(2)
@magia('passo-nebuloso', 'Passo Nebuloso', 'Trevas')
def _():
    b = bota(); n = nuvem([(-.56, -.60, .20), (-.24, -.50, .22), (.12, -.54, .20), (.44, -.50, .22), (.70, -.62, .16), (0, -.66, .20)]); e = E(leva(b[1], .18, .26, 0, .84)); e.poe(n, cont(n, W * .9), .03); e.mais(pincel([(-.90, .56), (-.60, .62), (-.34, .54)], .06, .5, .2), pincel([(-.92, .24), (-.60, .30), (-.36, .22)], .07, .5, .2), pincel([(-.86, -.08), (-.62, -.02), (-.40, -.08)], .06, .5, .2), pincel([(-.60, -.88), (0, -.84), (.66, -.90)], .06, .4, .4)); return e
@magia('portal', 'Portal', 'Trevas')
def _():
    e = E(); A, B = V(-.44, -.36), V(.44, .36); [e.mais(cont(disco(*c, .44, .50), W * .9), pincel(espiral(*c, .33, g, 1, 1.7, 50, .10), .070, .3, .4)) for c, g in ((A, 40), (B, 220))]; e.mais(pincel(elipse(-.18, .18, .56, .56, 196, 96, 40)[::1], .08, .4, 0, False), seta(-.18, .74, .15, -84), pincel(elipse(.18, -.18, .56, .56, 16, -84, 40), .08, .4, 0, False), seta(.18, -.74, .15, 96)); return e
@magia('portal-do-destino', 'Portal do Destino', 'Trevas')
def _():
    ex = pol(np.vstack([[(-.64, -.66)], elipse(0, .22, .64, .66, 180, 0, 50), [(.64, -.66)]])); i = pol(np.vstack([[(-.42, -.66)], elipse(0, .20, .42, .44, 180, 0, 50), [(.42, -.66)]])); e = E(cont(ex, W * .85), cont(i, W * .7)); e.mais([reta((math.cos(a) * .40, .21 + math.sin(a) * .42), (math.cos(a) * .64, .21 + math.sin(a) * .66), W * .55) for a in np.radians((0, 36, 72, 108, 144, 180))], par(reta((.42, -.24), (.64, -.24), W * .55))); b = [box(-.76, -.76, .76, -.64), box(-.88, -.90, .88, -.78)]; [e.poe(q, cont(q, W * .7), .0) for q in b]; e.mais(pincel(espiral(0, -.02, .30, 90, 1, 1.0, 30, .5), .06, .3, .4), cont(estrela(0, -.02, .19, 4, .28, 0, .26), W * .6)); return e
def redir(k):
    e = E(); A, B = V(-.30, -.16), V(.40, .24); e.mais(cont(disco(*A, .24, .50), W * .95), cont(disco(*A, .13, .34), W * .5), cont(disco(*B, .24, .50), W * .95), cont(disco(*B, .13, .34), W * .5))
    f = flecha(.80, .22, penas=4); s, t = leva(f[0], .93, .80, 137), leva(f[1], .93, .80, 137); e.l.append(s); e.poe(s, t, .03); e.mais(pincel(elipse(-.02, .50, .40, .30, 20, 165, 30), .075, .2, .5, False))
    for g, L in (((128, .74),) if k == 1 else ((128, .76), (88, .62), (166, .72))): h = une(box(-.028, .0, .028, L - .16), pol([(0, L), (.14, L - .26), (0, L - .17), (-.14, L - .26)])); z = leva(h, *A, g); e.poe(z, z, .032)
    return e
@magia('redirecionar-ataque-i', 'Redirecionar Ataque I', 'Trevas', 'I')
def _(): return redir(1)
@magia('redirecionar-ataque-ii', 'Redirecionar Ataque II', 'Trevas', 'II')
def _(): return redir(2)
def feixe(A, num):
    o = V(-.52, -.52); e = E()
    for g in A: d = V(math.cos(math.radians(g)), math.sin(math.radians(g))); n = V(-d[1], d[0]); q = pol([o + d * .30 + n * .035, o + d * 1.90 + n * .20, o + d * 1.90 - n * .20, o + d * .30 - n * .035]).intersection(box(-.90, -.90, .90, .90)); e.poe(q, une(cont(q, W * .75), pincel([o + d * .42, o + d * 1.5], W * .9, .6, .4, False).intersection(q)), .02)
    s = estrela(*o, .42, 8, .40, 0); e.poe(s, une(cont(s, W * .72), estrela(*o, .15)), .03); return e
@magia('taqat-thenebris-i', 'Taqat Thenebris I', 'Trevas', 'I')
def _(): e = feixe((45,), 1); e.mais(risco(-.12, .50, .50, 45, W), risco(.42, -.10, .50, 45, W), estrela(-.44, .62, .11)); return e
@magia('taqat-thenebris-ii', 'Taqat Thenebris II', 'Trevas', 'II')
def _(): return feixe((76, 45, 14), 2)
@magia('thenebris-hudur', 'Thenebris Hudur', 'Trevas')
def _():
    c = capuz(); e = E(leva(c[1], 0, -.06, 0, .84)); ch = pol(np.vstack([curva([(.16, .42), (.44, .52), (.50, .90)], 20), curva([(.50, .90), (.74, .50), (.34, .22)], 20)])); s = leva(c[0], 0, -.06, 0, .84); e.mais(par(cont(ch.difference(fora(s, .024)), W * .75))); e.mais(par(une([pincel([(math.cos(a) * r, math.sin(a) * r), (math.cos(a) * (r + .24), math.sin(a) * (r + .24))], W, 0, .8, False) for a, r in ((.55, .68), (.20, .66), (-.15, .70))]))); e.mais(estrela(0, -.52, .15, 4, .25, 0, .22)); return e
@magia('transmutacao-bestial-i', 'Transmutação Bestial I', 'Trevas', 'I')
def _():
    e = E([pincel([(x + .26, y + .72), (x + .06, y + .12), (x - .30, y - .66)], w, 0, 0, pico=.42) for x, y, w in ((-.50, .02, .15), (-.20, .10, .18), (.10, .08, .18), (.42, .04, .15))]); return e
@magia('transmutacao-bestial-ii', 'Transmutação Bestial II', 'Trevas', 'II')
def _(): l = lobo(); return E(leva(l[1], -.04, .08, 0, .92))
@magia('troca-de-portais', 'Troca de Portais', 'Trevas')
def _():
    e = E(); 
    for s in (1, -1): x = s * .46; e.mais(cont(disco(x, -.36, .42, .15), W * .8), pincel([(x + px * .27, -.36 + py * .085) for px, py in espiral(0, 0, 1, 60, 1, 1.2, 30, .1)], .045, .3, .3)); e.mais([reta((x + d, -.14 + abs(d) * -.1), (x + d, .10 - abs(d) * .4), W * .7, 0, .8) for d in (-.24, 0, .24)]); e.mais(cont(losango(x, .30, .13, .20), W * .7))
    e.mais(pincel(elipse(0, .34, .52, .46, 148, 42, 40), .08, .4, 0, False), seta(.43, .62, .15, -140), pincel(elipse(0, -.52, .52, .30, -30, -138, 40), .08, .4, 0, False), seta(-.43, -.70, .15, 40)); return e
# ---------------- Vários e Natureza
def envolve(k):
    e = E(); a = espada(2.10, .16, .30, .36); o = V(-.70, -.76); g = -43; s = leva(a[0], *o, g); C = ['Fogo', 'Água', 'Ar'] if k == 1 else ['Fogo', 'Ar', 'Água', 'Eletricidade', 'Terra']; e.arma(a, *o, g)
    for i, c in enumerate(C): y = .74 + i * (.34 if k == 1 else .235); t = np.linspace(0, 1, 30); z = leva(pincel(np.c_[-.26 + t * .52, y + .16 * t + .06 * np.sin(np.pi * t)], .085, .5, .5, False), *o, g); e.poe(z, z, .02, c)
    return e
@magia('envolver-elemento-i', 'Envolver Elemento I', 'Vários', 'I')
def _(): e = envolve(1); e.mais(chama(-.56, .30, .40, 0), 'Fogo'); e.mais(cont(gota(.40, -.44, .15, 0, 1.6), W * .7), 'Água'); e.mais(voluta([(-.36, .78), (-.12, .84)] + espiral(.04, .74, .12, 100, -1, 1.0), .055), 'Ar'); return e
@magia('envolver-elemento-ii', 'Envolver Elemento II', 'Vários', 'II')
def _(): e = envolve(2); e.mais(chama(-.70, .22, .36, 0), 'Fogo'); e.mais(cont(gota(.26, -.58, .13, 0, 1.6), W * .66), 'Água'); e.mais(voluta([(-.56, .74), (-.36, .80)] + espiral(-.24, .72, .10, 100, -1, 1.0), .05), 'Ar'); e.mais(zigue([(.06, .92), (-.06, .72), (.04, .70), (-.10, .46)], .08), 'Eletricidade'); e.mais(pedra(.64, -.16, .13, 1, W * .72), 'Terra'); return e
@magia('invocar-espirito-da-natureza-i', 'Invocar Espírito da Natureza I', 'Natureza', 'I')
def _():
    g = pol([(.10, .02), (.24, .14), (.40, .26), (.62, .28), (.80, .42), (.80, .72), (.72, .44), (.56, .37), (.58, .60), (.66, .74), (.54, .92), (.53, .74), (.36, .56), (.52, .62), (.49, .36), (.36, .33), (.33, .56), (.26, .40), (.28, .30), (.12, .14)]); o = pol([(.16, -.04), (.40, .12), (.70, .16), (.50, -.06), (.22, -.12)]); f = une(pol([(.25, -.13), (.31, -.32), (.18, -.50), (.14, -.75), (0, -.90), (0, -.82), (.09, -.71), (.13, -.49), (.24, -.32), (.19, -.16)]), pol([(.21, -.14), (.24, -.15), (.13, -.50), (.095, -.50), (.12, -.30)]), pol([(0, -.72), (.07, -.67), (0, -.79)])); e = E(par(g), par(cont(o, W * .72)), par(f), cont(losango(0, .0, .075, .15), W * .6)); a = folha(-.40, -.80, .50, 122, .28); e.mais(a[1], leva(esp(a[1]), -.03, .10)); return e
