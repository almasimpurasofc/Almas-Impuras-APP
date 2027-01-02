"""Emblemas das habilidades de origem (0.52.0): uma por origem do livro."""
from pecas import *
from hab1 import alvo
from hab3 import LO, menos, cabe, elo
from hab4 import seta, ferradura, peito
def coroa(x=0, y=0, e=1.0):
    c = meia([(0, .46), (.14, .10), (.40, .40), (.50, -.02), (.80, .28), (.66, -.40), (0, -.40)]); return leva(c, x, y, 0, e), leva(une(cont(c, W * .95), box(-.58, -.26, .58, -.20), par([disco(.80, .32, .06), disco(.40, .46, .06)]), disco(0, .53, .07), LO(0, -.08, .07, 1.5)), x, y, 0, e)
def frasco(x=0, y=0, e=1.0):
    c = pol(np.vstack([[(.13, .62), (.13, .24)], elipse(0, -.26, .56, .54, 72, -252, 60), [(-.13, .24), (-.13, .62)]])); b = box(-.22, .62, .22, .76); return leva(une(c, b), x, y, 0, e), leva(une(cont(c, W * .95), cont(b, W * .7)), x, y, 0, e), leva(c.intersection(box(-1, -1, 1, -.22)), x, y, 0, e)
@icone('mistura-rapida', 'Mistura Rápida', 'Água')
def _():
    s, l, q = frasco(0, -.08, 1.10); e = E(l); e.tinta(q, 1.5); n = leva(pincel(curva([(-.52, .02), (-.20, .10), (.16, -.04), (.52, .04)]), W * .9, .2, .2), 0, -.34); e.mais(n, LO(-.12, -.60, .07), anel(.16, -.52, .07, W * .6), anel(.02, .10, .05, W * .6)); return cabe(e.mais(une(arco(0, -.08, .92, 128, 196, W * 1.4, a=.8, b=.1), arco(0, -.08, .92, -52, 16, W * 1.4, a=.8, b=.1)), par(LO(.62, .66, .06))), .96)
@icone('emboscada-planejada', 'Emboscada Planejada', 'Trevas')
def _():
    e = E(); a = adaga(1.60, .26, .27, .30); s = leva(a[0], 0, -.84); e.mais(menos([arco(0, 0, .74, 108, 250, W * 1.9, a=.7, b=.1), seta(-.24, .72, -66, .01, W), arco(0, 0, .74, -72, 70, W * 1.9, a=.7, b=.1), seta(.24, -.72, 114, .01, W)], s)); e.arma(a, 0, -.84, 0, 1.0, .05); return e.mais(par(LO(.44, .0, .06)))
@icone('olhar-do-campeao', 'Olhar do Campeão', 'Sangue')
def _(): c = coroa(0, .52, .72); e = E(olho(0, -.22, .86, True)[1]); e.poe(c[0], c[1], .05); return e.mais(par(pincel([(.30, -.72), (.22, -.96)], W * 1.3, .1, .8)), LO(0, -.84, .07, 2.0))
@icone('refugio', 'Refúgio', 'Terra')
def _():
    b = meia([(0, .50), (.86, -.66), (0, -.66)]); p = meia([(0, .14), (.28, -.66), (0, -.66)]); e = E(cont(b, W * 1.1), cont(p, W * .8), par(une(pincel([(.0, .48), (.14, .68)], W * 1.1, 0, .5), pincel([(.52, .0), (.86, -.50)], W * .5, .3, .3)))); e.tinta(p, 1.5); return e.mais(lua(-.60, .60, .24, 205, .5), estrela(.58, .56, .17), LO(.84, .16, .045), pincel([(-.94, -.80), (.94, -.80)], W, .6, .6, False))
@icone('peao', 'Peão', 'Terra')
def _():
    f = ferradura(1.30, 0, .02); q = une(disco(0, .34, .17), meia([(0, .20), (.15, .18), (.10, .06), (.16, -.34), (.28, -.44), (.28, -.56), (0, -.56)])); e = E(f[1]); return cabe(e.mais(cont(q, W * .9), box(-.17, -.37, .17, -.32)), .96)
@icone('destruidor', 'Destruidor', 'Terra')
def _():
    e = E(); m = martelo(1.72, .46, .58); s = leva(m[0], .46, .90, 152); T = [zigue([(-.34, -.66), (-.62, -.50), (-.66, -.24), (-.92, -.12)], .10), zigue([(-.30, -.74), (-.06, -.80), (.14, -.66), (.42, -.84), (.66, -.72)], .10), zigue([(-.44, -.76), (-.70, -.80), (-.88, -.72)], .09)]; e.mais(menos(T, s)); e.arma(m, .46, .90, 152, 1.0, .05); return e.mais(pedra(.62, -.36, .12, 1), pedra(-.66, .12, .10, 2), pedra(.34, -.50, .07, 3), LO(-.62, .62, .06))
@icone('restauracao', 'Restauração', 'Vida')
def _():
    c = leva(coracao(), 0, .06, 0, 1.06); x = leva(cruz(.34), 0, .04); e = E(cont(c, W * 1.1)); e.tinta(c, .9); return cabe(e.mais(x, par(folha(.30, -.84, .58, 52, .30, w=W * .8)), LO(0, .88, .06)), .92)
@icone('casca-grossa', 'Casca Grossa', 'Terra')
def _():
    p = punho(); s = leva(p[0], 0, .06, 0, 1.0); e = E(menos([elo(.70, -.62, -58, .10, .08, W * .9), elo(.84, -.86, -58, .10, .08, W * .9), elo(-.70, -.62, 58, .10, .08, W * .9), elo(-.84, -.86, 58, .10, .08, W * .9)], s)); e.poe(s, leva(p[1], 0, .06, 0, 1.0), .04); g = pol([(-.52, -.52), (.52, -.52), (.56, -.80), (-.56, -.80)]); e.poe(g, une(cont(g, W), LO(0, -.66, .07, 1.3)), .03); return cabe(e.mais(leva(raios(0, 0, .0, .24, 3, W * 1.3, (50, 130)), 0, .66), par(LO(.66, .52, .06))), .94)
@icone('primeira-magia', 'Primeira Magia', 'Luz')
def _():
    v = meia([(0, .02), (.17, .02), (.17, -.66), (0, -.66)]); b = meia([(0, -.66), (.48, -.66), (.56, -.56), (.50, -.80), (0, -.84)]); c = chama(0, .06, .62); e = E(cont(v, W * .9), cont(b, W * .9), tra([(.08, .0), (.07, -.18), (.11, -.30)], w=W * .8, b=.6), cont(c, W * .9), estrela(0, .24, .12)); e.tinta(c, 1.5); return e.mais(raios(0, .32, .56, .76, 9, W * 1.0, (-20, 200)), par(LO(.56, -.28, .07)))
@icone('marca-de-antistasis', 'Marca de Antístasis', 'Fogo')
def _():
    b = pol([(-.92, .02), (-.50, .14), (.72, .14), (.72, -.10), (.34, -.18), (.24, -.44), (.50, -.70), (.50, -.82), (-.44, -.82), (-.44, -.70), (-.18, -.44), (-.26, -.18), (-.52, -.16)]); m = martelo(1.0, .26, .36); e = E(cont(b, W * 1.05), LO(0, -.52, .07)); e.tinta(b, .8); e.arma(m, .70, .22, 62, .86, .05); return e.mais(raios(-.18, .22, .12, .36, 4, W, (100, 190)), LO(-.62, .62, .06), LO(.66, .80, .05))
@icone('bencao', 'Bênção', 'Luz')
def _():
    a = asa(); e = E(par(leva(a[1], .20, -.18, -6, .86))); c = cruz(.44); e.poe(leva(fora(c, .02), 0, .18), leva(c, 0, .18), .05); return cabe(e.mais(arco(0, .84, .30, 0, 360, W * .9, ry=.09, a=0, b=0), LO(0, -.62, .10, 2.0), par(LO(.24, -.64, .05))), .96)
@icone('lideranca', 'Liderança', 'Fogo')
def _():
    f = pol([(-.30, .74), (.20, .64), (.50, .74), (.86, .62), (.66, .30), (.84, -.04), (.48, .08), (.18, -.02), (-.30, .08)]); h = box(-.38, -.90, -.31, .84); e = E(h, LO(-.345, .90, .08, 1.5), cont(f, W * 1.05), estrela(.24, .34, .20)); e.tinta(f, 1.1); return e.mais([pincel([(x, -.34), (x + .16, -.52), (x, -.70)], W * 1.2, .4, .4, False) for x in (.02, .30, .58)], LO(-.72, -.10, .06), LO(-.72, -.62, .05))
@icone('privilegiado', 'Privilegiado', 'Luz')
def _(): c = coroa(0, .22, 1.06); e = E(c[1]); e.tinta(c[0], 1.0); return cabe(e.mais(pincel(curva([(-.62, -.44), (0, -.60), (.62, -.44)]), W * 1.2, .5, .5), cont(LO(0, -.84, .13, 1.2), W * .7), par(LO(.40, -.78, .06))), .94)
@icone('fio-de-mana-maior', 'Fio de Mana Maior', 'Água')
def _(): e = E([pincel(espiral(0, 0, .80, a, 1, 1.05, 40, .22), W * 1.7, .7, .2) for a in (90, 210, 330)], estrela(0, 0, .30)); return e.mais([LO(.90 * math.cos(a), .90 * math.sin(a), .055) for a in np.radians((30, 150, 270))])
@icone('disciplina-militar', 'Disciplina Militar', 'Fogo')
def _():
    l = elmo(); s = leva(l[0], 0, .16, 0, .86); a = lanca(2.1, .30, W, .06); e = E(menos([leva(a[1], .84, -.80, 46), leva(a[1], -.84, -.80, -46)], s)); e.poe(s, leva(l[1].buffer(.004), 0, .16, 0, .86), .05); return cabe(e.mais(par(LO(.80, .0, .06)), LO(0, -.80, .08)), .96)
@icone('comida-de-verdade', 'Comida de Verdade', 'Fogo')
def _():
    c = pol(np.vstack([[(-.62, .10)], elipse(0, -.16, .70, .56, 196, 344, 50), [(.62, .10)]])); b = box(-.74, .08, .74, .22); e = E(cont(c, W * 1.05), cont(b, W * .8), par(une(arco(.74, -.10, .13, -110, 90, W * .9), pincel([(.36, -.62), (.48, -.86)], W * 1.5, 0, .3)))); e.tinta(c, 1.0); return e.mais([pincel(curva([(x, .34), (x + .10, .50), (x - .08, .66), (x + .06, y)]), W * 1.3, .3, .8) for x, y in ((-.34, .84), (0, .96), (.34, .84))], LO(0, -.26, .09, 1.5), par(chama(.14, -.94, .22)))
@icone('ja-li-sobre-isso', 'Já Li Sobre Isso', 'Luz')
def _():
    c = coruja(); l = livro(); s = leva(l[0], 0, -.50, 0, .98); e = E(leva(c[1].buffer(.006), 0, .26, 0, .76)); e.poe(s, leva(l[1], 0, -.50, 0, .98), .05); return cabe(e.mais(par(LO(.72, .44, .06)), par(LO(.62, .12, .04))), .96)
@icone('passo-desconfiado', 'Passo Desconfiado', 'Terra')
def _():
    a = armadilha(); b = bota(); s = leva(b[0], .02, .34, 14, .66); e = E(menos(leva(a[1], 0, -.42, 0, .96), s)); e.poe(s, leva(b[1].buffer(.008), .02, .34, 14, .66), .04); return cabe(e.mais(par(pincel([(.58, .50), (.74, .70)], W * 1.2, .2, .7)), par(LO(.80, .28, .05))), .95)
@icone('ninguem-passa', 'Ninguém Passa', 'Água')
def _():
    a = lanca(2.1, .36, W, .07); s = leva(escudo(.54), 0, -.12); e = E(menos([leva(a[1], .86, -.80, 46), leva(a[1], -.86, -.80, -46)], s)); e.poe(s, une(cont(s, W * 1.05), tra([(-.26, .12), (.26, .12)], [(-.24, -.10), (.24, -.10)], w=W), LO(0, -.34, .07)), .05); return cabe(e.mais(par(LO(.84, .0, .06)), LO(0, .80, .07)), .96)
@icone('maos-ligeiras', 'Mãos Ligeiras', 'Trevas')
def _():
    b = meia(np.vstack([curva([(.13, .30), (.56, .0), (.54, -.60), (0, -.72)], 40)])); g = meia([(0, .58), (.14, .50), (.34, .62), (.18, .32), (0, .32)]); e = E(cont(b, W * 1.05), cont(g, W * .9), box(-.22, .26, .22, .32), anel(0, -.22, .21, W * .9), LO(0, -.22, .07, 1.5)); e.tinta(b, 1.0); return cabe(e.mais([risco(-.76, y, L, 0, W * 1.3) for y, L in ((.10, .30), (-.18, .40), (-.46, .30))], anel(.74, .46, .12, W * .8), anel(.82, .10, .08, W * .7), LO(.50, .78, .05), LO(-.52, .62, .05)), .96)
@icone('velho-conhecido', 'Velho Conhecido', 'Eletricidade')
def _():
    z = zigue([(.16, .96), (-.12, .28), (.14, .16), (-.16, -.94)], .17); c = chama(-.50, -.50, .84); g = gota(.50, -.06, .36); e = E(menos([cont(c, W), cont(g, W)], z)); e.tinta(c, 1.1); e.tinta(g, 1.1); e.mais(z); return e.mais(menos([arco(0, 0, .93, 110, 250, W * 1.1, a=.5, b=.5), arco(0, 0, .93, -70, 70, W * 1.1, a=.5, b=.5)], z))
@icone('arrancada', 'Arrancada', 'Ar')
def _():
    b = bota(); s = leva(b[0], .14, -.16, 0, .92); a = asa(); e = E(menos(leva(esp(a[1]), -.12, .06, 14, .88), s)); e.poe(s, leva(b[1].buffer(.008), .14, -.16, 0, .92), .05); return cabe(e.mais([risco(x, y, L, 0, W * 1.3) for x, y, L in ((-.62, -.58, .40), (-.66, -.76, .28))], LO(.72, .30, .06), LO(.56, .62, .05)), .95)
