"""Emblemas do livro de 30/12/2026: talentos que não tinham ícone, Artimanhas do Assassino e ações de combate."""
from pecas import *
from hab1 import alvo
LO = lambda x, y, r=.055, k=1.7, a=0: losango(x, y, r, r * k, a)
def menos(g, *s): return une(g).difference(fora(une(*s), .036))
def ampulheta(x=0, y=0, e=1.0):
    """Ampulheta: (silhueta, traços)."""
    v = meia([(0, .62), (.42, .62), (.38, .34), (.07, .03), (.07, -.03), (.38, -.34), (.42, -.62), (0, -.62)]); t = [pol([(-.56, s * .66), (.56, s * .66), (.50, s * .84), (-.50, s * .84)]) for s in (1, -1)]; a = une(meia([(0, .30), (.27, .30), (.03, .04), (0, .04)]), meia([(0, -.24), (.10, -.34), (.30, -.44), (.31, -.55), (0, -.55)]), box(-.012, -.26, .012, .06))
    g, q = une(v, t), une(cont(v, W * .85), [cont(z, W * .8) for z in t], a); return leva(g, x, y, 0, e), leva(q, x, y, 0, e)
def elo(x, y, a, r=.17, L=.12, w=W * 1.05): """Elo de corrente."""; return leva(cont(pol([(-L - r * .7, r), (L + r * .7, r), (L + r * 1.3, 0), (L + r * .7, -r), (-L - r * .7, -r), (-L - r * 1.3, 0)]), w), x, y, a)
def rapieira(L=1.9, w=W * .8):
    bl = pol([(-.036, .52), (.036, .52), (.028, L - .16), (0, L), (-.028, L - .16)]); c = pol(np.vstack([elipse(0, .44, .25, .16, 0, 180, 30), [(-.25, .40), (.25, .40)]])); q = par(pincel([(.05, .33), (.34, .33), (.42, .46)], .045, 0, .2)); aro = pincel([(-.24, .42), (-.30, .22), (-.16, .06), (0, .03)], .046, .1, .1); cb = box(-.045, .10, .045, .38); p = losango(0, .02, .07, .10)
    return une(bl, c, q, aro, cb, p), une(bl, cont(c, w * .85), LO(0, .485, .035), q.difference(fora(cb, .0)), aro.difference(fora(p, .012)), cont(cb, w * .5), p)
def cajado(L=1.9):
    h = box(-.036, 0, .036, L - .44); c = losango(0, L - .20, .15, .24); g = par(pincel([(.03, L - .56), (.20, L - .44), (.25, L - .22), (.17, L - .06)], .062, .1, .7)); p = losango(0, .0, .06, .09); return une(h, c, g, p), une(cont(h, W * .5), cont(c, W * .7), losango(0, L - .20, .05, .10), g.difference(fora(c, .02)), p)
def cabe(e, k=.92, x=0, y=0):
    """Encolhe o emblema pronto, para não encostar na borda."""
    q = lambda g: translate(scale(g, k, k, origin=(0, 0)), x, y); e.g = {c: q(g) for c, g in e.g.items()}; e.t = [(q(g), a, c) for g, a, c in e.t]; e.l = [q(g) for g in e.l]; return e
def pata(x, y, e): return leva(une(meia(np.vstack([curva([(0, .06), (.22, .02), (.34, -.26), (.22, -.44), (0, -.38)], 30)])), par([leva(disco(0, 0, .10, .15), .13, .34, -6), leva(disco(0, 0, .095, .14), .38, .16, -24)])), x, y, 0, e)
# ---------------------------------------------------------------- talentos marciais
@icone('agarrar-aprimorado', 'Agarrar Aprimorado', 'Terra')
def _():
    p = punho(); s = leva(p[0], 0, .12, 0, 1.02); e = E(par(une(elo(.80, .06, 14), elo(.62, -.30, -52, .13, .08)))); e.poe(s, leva(p[1], 0, .12, 0, 1.02), .036); e.mais(par(pincel([(.20, .66), (.44, .62), (.62, .46)], .085, .3, .3)), LO(0, .74, .06), par(LO(.80, .40, .045))); return cabe(e, .92)
@icone('arremessador', 'Arremessador', 'Ar')
def _():
    e = E(); m = machado(1.62, .46, False); s = leva(m[0], -.42, -.62, -38); T = [pincel(elipse(-.02, -.02, r, r, a, b, 50), w, .12, .8, False) for r, a, b, w in ((.80, 150, 268, .10), (.62, 160, 250, .075), (.80, -30, 24, .10))]; e.mais(menos(T, s)); e.arma(m, -.42, -.62, -38); e.mais(LO(-.72, .66, .06), LO(.74, -.66, .055), LO(-.50, .84, .04)); return e
@icone('disparo-a-queima-roupa', 'Disparo à Queima-Roupa', 'Fogo')
def _():
    e = E(); f = flecha(1.70, .40, W * 1.0, 3, .075); s = leva(f[0], 0, -.94); al = une(arco(0, .20, .64, 22, 74, W * 1.1), arco(0, .20, .64, 106, 158, W * 1.1), arco(0, .20, .44, 14, 70, W * .9), arco(0, .20, .44, 110, 166, W * .9)); r = [pincel([(math.cos(a) * .30, .50 + math.sin(a) * .22), (math.cos(a) * L, .44 + math.sin(a) * L * .55)], .10, 0, .9, False) for a, L in ((math.radians(z), l) for z, l in ((32, .0), (148, .0)))][:0]
    e.mais(menos([al, r], s)); e.arma(f, 0, -.94); e.mais(par([leva(pol([(0, .30), (.075, 0), (0, -.10), (-.075, 0)]), x, y, a) for x, y, a in ((.40, -.26, -150), (.66, -.12, -122), (.20, -.0, 0))][:2])); e.mais(estrela(0, .86, .13), par(LO(.80, .62, .05))); return e
@icone('disparo-rapido', 'Disparo Rápido', 'Ar')
def _():
    e = E(); f = flecha(1.74, .27, W * .95, 3, .062); g = flecha(1.42, .24, W * .9, 3, .056)
    for x, y in ((-.42, .16), (.16, -.42)): e.arma(g, x - .44, y - .44 , -45)
    e.arma(f, -.62, -.62, -45); e.mais([reta((x, y), (x - .24, y - .24), .055, .1, .9) for x, y in ((-.46, .06), (.06, -.46))][:0], LO(-.70, .74, .05), LO(.74, -.70, .05)); return cabe(e, .92, .05, .03)
@icone('duelismo', 'Duelismo', 'Luz')
def _():
    e = E(); r = rapieira(1.90); s = leva(r[0], -.56, -.72, -39); a = une(pincel(elipse(0, .02, .74, .74, 78, 190, 60), .11, .7, .10, False), pincel(elipse(0, .02, .74, .74, 262, 368, 60), .11, .10, .7, False)); e.mais(menos(a, s)); e.arma(r, -.56, -.72, -39); e.mais(estrela(-.34, .40, .17), LO(.38, -.34, .06), LO(-.62, .66, .045)); return e
@icone('empunhadura-dupla', 'Empunhadura Dupla', 'Sangue')
def _():
    e = E(); a = espada(1.78, .20, .28, .30); s = une(leva(a[0], .62, .80, 180 - 36), leva(a[0], -.62, .80, 180 + 36)); e.mais(menos(par(pincel(elipse(0, -.08, .74, .66, -62, 22, 50), .11, .75, .12, False)), s)); e.arma(a, .60, .82, 180 - 36); e.arma(a, -.60, .82, 180 + 36); e.mais(LO(0, .62, .075), LO(0, -.70, .06)); return e
@icone('foco-em-arma', 'Foco em Arma', 'Luz')
def _():
    e = E(); a = espada(1.92, .22, .30, .32); s = leva(a[0], 0, -.95); e.mais(menos([alvo(0, .06, .56, W * 1.0), anel(0, .06, .34, W * .7)], s)); e.arma(a, 0, -.95); return cabe(e, .90)
@icone('golpe-desarmado-aprimorado', 'Golpe Desarmado Aprimorado', 'Terra')
def _():
    p = punho(); s = leva(p[0], 0, .02, 0, .92); e = E(menos(raios(0, .06, .60, .98, 14, .13, (205, 335), 0, .16), s)); e.poe(s, leva(p[1], 0, .02, 0, .92), .036); return e
@icone('iniciativa-aprimorada', 'Iniciativa Aprimorada', 'Eletricidade')
def _():
    z = zigue([(.34, .94), (-.26, .10), (.12, .06), (-.34, -.94)], .36, [.9, .9]); e = E(menos([arco(0, 0, .66, 100, 246, W * 1.3, a=.12, b=.4), arco(0, 0, .66, 280, 426, W * 1.3, a=.12, b=.4), [reta((math.cos(a) * .50, math.sin(a) * .50), (math.cos(a) * .58, math.sin(a) * .58), W * .9) for a in np.radians((0, 30, 150, 180, 210, 330))]], z)); e.poe(z, une(cont(z, W * .9), fora(z, -(W * .9 + .045))), .04); e.mais(par(LO(.86, 0, .05)), LO(-.52, .74, .05), LO(.52, -.74, .05)); return e
@icone('mobilidade', 'Mobilidade', 'Ar')
def _():
    b = bota(); a = asa(); e = E(voluta([(-.94, -.70), (-.40, -.78), (.20, -.72), (.70, -.80)], .075)); e.poe(leva(b[0], .16, .06, 0, .92), leva(b[1].buffer(.005), .16, .06, 0, .92), .03); s = leva(esp(a[0]), -.02, .28, 6, .82); e.poe(s, leva(esp(asa(W * .95)[1]), -.02, .28, 6, .82), .034); e.mais(LO(.64, .66, .06), LO(.82, .36, .045)); return e
@icone('proficiencia-com-armaduras-leve', 'Proficiência com Armaduras Leve', 'Terra')
def _():
    c = meia([(0, .46), (.16, .52), (.26, .78), (.50, .70), (.60, .36), (.44, .20), (.46, -.30), (.58, -.72), (0, -.80)]); e = E(cont(c, W * .95), tra([(0, .46), (0, -.30)], w=W * .55), [tra([(-.10, y), (.10, y - .10)], [(.10, y), (-.10, y - .10)], w=W * .55) for y in (.28, .08, -.12)], par(tra([(.18, .50), (.30, .10), (.28, -.28)], w=W * .55, a=.2, b=.2))); f = pol([(-.47, -.30), (.47, -.30), (.51, -.44), (-.51, -.44)]); e.poe(f, une(cont(f, W * .6), LO(0, -.37, .05, 1.0)), .02); e.mais(par(tra([(.20, -.50), (.24, -.76)], w=W * .5)))
    s = leva(escudo(.42), .52, -.40); e.poe(s, une(cont(s, W * .85), leva(cont(escudo(.42), 0), 0, 0), LO(.52, -.36, .07, 1.6)), .036); return e
@icone('proficiente-com-armas-exoticas', 'Proficiente com Armas Exóticas', 'Fogo')
def _():
    e = E(); L = [leva(lua(0, 0, .46, 0, .40), math.cos(a) * .40, math.sin(a) * .40, math.degrees(a) - 40) for a in np.radians((90, 210, 330))]; d = disco(0, 0, .30); e.mais([menos(une(cont(q, W * .9), fora(q, -.085)), d) for q in L]); e.mais(cont(d, W * .95), anel(0, 0, .14, W * .7), [LO(math.cos(a) * .82, math.sin(a) * .82, .05, 1.7, math.degrees(a) - 90) for a in np.radians((30, 150, 270))]); return e
@icone('rapidez-de-recarga', 'Rapidez de Recarga', 'Luz')
def _():
    e = E(); ar = pol(np.vstack([curva([(-.74, .06), (-.44, .38), (0, .46), (.44, .38), (.74, .06)], 50), curva([(.66, .02), (.40, .25), (0, .31), (-.40, .25), (-.66, .02)], 50)])); co = pol([(-.075, .30), (.075, .30), (.06, -.80), (.13, -.90), (-.13, -.90), (-.06, -.80)]); f = flecha(1.46, .30, W * .9, 0, .05); e.mais(tra([(-.70, .04), (0, -.22), (.70, .04)], w=W * .55)); e.poe(ar, cont(ar, W * .8), .02); e.poe(co, une(cont(co, W * .7), tra([(-.10, -.50), (-.24, -.62), (-.14, -.72)], w=W * .7)), .024); e.arma(f, 0, -.56, 0, 1.0, .024)
    a = pincel(elipse(0, -.30, .62, .52, 205, 262, 40), .085, .1, .1, False); p = lambda s: leva(pol([(0, .17), (.13, -.09), (-.13, -.09)]), s * .60, -.42, s * -22 + 0); e.mais(menos(par(pincel(elipse(0, -.34, .60, .46, 288, 350, 40), .085, .5, 0, False)), co), par(leva(pol([(0, .20), (.13, -.06), (-.13, -.06)]), .60, -.36, 8))); return e
@icone('saque-rapido', 'Saque Rápido', 'Ar')
def _():
    e = E(); a = adaga(1.30, .26, .24, .28); b = pol([(-.17, .0), (.17, .0), (.20, .16), (.13, -.52), (0, -.72), (-.13, -.52), (-.20, .16)]); b = pol([(-.19, .14), (.19, .14), (.13, -.50), (0, -.74), (-.13, -.50)]); x = lambda g, dx=0, dy=0: leva(g, dx, dy, 45)
    s = leva(b, .40, -.40, 45); s0 = leva(a[0], .02, .02, 0); e.arma(a, .76, .72, 135, 1.0); e.poe(leva(b, -.34, -.34, -45), une(cont(leva(b, -.34, -.34, -45), W * .85), leva(tra([(-.17, .02), (.17, .02)], [(-.10, -.40), (.10, -.40)], w=W * .7), -.34, -.34, -45)), .05); e.mais([reta((x_, y_), (x_ + L, y_ + L), .07, .8, .15) for x_, y_, L in ((-.62, .06, .40), (-.34, .52, .30), (.06, -.62, .40), (.52, -.34, .30))]); return e
# ---------------------------------------------------------------- talentos de classe, conjuração e gerais
@icone('ataque-lacerante', 'Ataque Lacerante', 'Sangue')
def _():
    e = E(); a = adaga(1.72, .28, .27, .30); s = leva(a[0], -.62, -.70, -42); e.mais(menos([pincel(q, .13, .5, .8, pico=.45) for q in ([(-.80, .74), (-.36, .30), (-.02, -.40)], [(-.34, .86), (.18, .30), (.42, -.56)], [(.16, .90), (.62, .34), (.80, -.40)])], s)); e.arma(a, -.62, -.70, -42); e.mais(gota(.12, -.72, .10, 0, 1.7), gota(.46, -.82, .07, 0, 1.7)); return e
@icone('combatente-belico', 'Combatente Bélico', 'Eletricidade')
def _():
    e = E(); a = espada(2.06, .19, .30, .32); c = cajado(1.98); e.arma(c, .66, -.76, 40); e.arma(a, -.68, -.78, -41); e.mais(estrela(0, .72, .17), LO(0, -.66, .07), par(LO(.78, .06, .05))); return e
@icone('conexao-de-gaia', 'Conexão de Gaia', 'Vida')
def _():
    e = E(anel(-.30, .24, .52, W * 1.05), anel(.30, -.24, .52, W * 1.05)); f = folha(-.60, .0, .72, 45, .34, w=W * .8); q = une(f[0], disco(.30, -.24, .0)); i = disco(-.30, .24, .45).intersection(disco(.30, -.24, .45)); p = pata(.38, -.30, .56); g = leva(f[0], 0, 0); e.mais(f[1].difference(fora(p, .02))); e.mais(p.difference(fora(f[0], .024)), LO(.56, .62, .07), LO(-.56, -.62, .07), LO(.78, .40, .045), LO(-.78, -.40, .045)); return e
@icone('conjuracao-persistente', 'Conjuração Persistente', 'Luz')
def _():
    a = ampulheta(0, 0, .92); e = E(menos(par(une(arco(0, 0, .80, -34, 34, W * 1.2, a=.4, b=.4), LO(.62, 0, .06))), a[0])); e.poe(a[0], a[1]); e.mais(par(estrela(.66, .66, .11)), par(estrela(.66, -.66, .11))); return e
@icone('conjuracao-ressoante', 'Conjuração Ressoante', 'Trevas')
def _():
    s = estrela(0, 0, .52, 4, .26, 0, .74); e = E(cont(s, W * .95), estrela(0, 0, .24, 4, .28, 0, .34)); e.mais(par([pincel(elipse(0, 0, r, r * 1.02, -q, q, 50), w, .4, .4, False) for r, q, w in ((.60, 40, .085), (.76, 34, .072), (.91, 26, .058))])); e.mais(LO(0, .90, .045), LO(0, -.90, .045)); return e
@icone('conjuracao-silenciosa', 'Conjuração Silenciosa', 'Água')
def _():
    l = meia(np.vstack([curva([(0, .22), (.16, .36), (.36, .26), (.72, -.0)], 30), curva([(.72, .0), (.40, -.32), (0, -.42)], 30)])); e = E(cont(l, W * 1.0), pincel([(-.60, .0), (-.28, .04), (0, -.03), (.28, .04), (.60, .0)], W * .8, .2, .2)); d = pol([(-.085, .74), (.0, .92), (.085, .74), (.085, -.72), (0, -.92), (-.085, -.72)]); e.poe(d, une(cont(d, W * .75), LO(0, .0, .035)), .04); e.mais(par(une(arco(0, 0, .80, 28, 58, W, a=.3, b=.3), arco(0, 0, .80, -58, -28, W, a=.3, b=.3))), par(LO(.86, 0, .045))); return e
@icone('elemento-secundario-aprimorado', 'Elemento Secundário Aprimorado', 'Luz')
def _():
    e = E(anel(-.20, .18, .60, W * 1.05), anel(-.20, .18, .47, W * .5), runa('luz', -.20, .18, .34, W * 1.0)); d = disco(.46, -.46, .36); e.poe(d, une(cont(d, W * 1.0), runa('agua', .47, -.46, .20, W * .85)), .036); e.mais(leva(pol([(0, .26), (.17, .04), (.065, .08), (.065, -.20), (-.065, -.20), (-.065, .08), (-.17, .04)]), .68, .38), LO(-.66, -.62, .06), LO(-.36, -.76, .045)); return e
@icone('foco-primordial', 'Foco Primordial', 'Trevas')
def _():
    c = pol([(0, .56), (.30, .22), (.24, -.34), (0, -.62), (-.24, -.34), (-.30, .22)]); e = E(cont(c, W * .95), tra([(-.30, .22), (0, .10), (.30, .22)], [(0, .10), (0, -.62)], w=W * .6)); e.tinta(c, 1.0); e.mais(estrela(0, .33, .0001 + .10)); e.mais(par([pincel(elipse(0, -.02, r, r, a, b, 40), w, .35, .35, False) for r, a, b, w in ((.60, -40, 40, .085), (.80, -62, -14, .07), (.80, 14, 62, .07))]), estrela(0, .82, .14), LO(0, -.84, .055), par(LO(.80, 0, .05))); return e
@icone('origem-difusa', 'Origem Difusa', 'Vários')
def _():
    p = pol([(-.055, .90), (0, .96), (.055, .90), (.055, -.80), (-.055, -.80)]); e = E(cont(p, W * .7)); P = lambda y, s, L: leva(pol([(-.20, .13), (L, .13), (L + .17, 0), (L, -.13), (-.20, -.13)]), 0, y, 0, 1) if s > 0 else esp(leva(pol([(-.20, .13), (L, .13), (L + .17, 0), (L, -.13), (-.20, -.13)]), 0, y, 0, 1))
    for y, s, L in ((.62, 1, .52), (.24, -1, .60), (-.14, 1, .42)): q = P(y, s, L); e.poe(q, une(cont(q, W * .85), reta((-s * .06, y), (s * (L - .06), y), W * .5, .2, .5)), .024)
    t = pol(np.vstack([[(-.62, -.86)], curva([(-.62, -.86), (-.34, -.70), (0, -.62), (.34, -.70), (.62, -.86)], 30)])); e.poe(t, cont(t, W * .8), .024); e.mais(LO(-.62, .66, .055), LO(.72, -.50, .05), LO(-.62, -.42, .045)); return e
@icone('servical-divino', 'Serviçal Divino', 'Luz')
def _():
    e = E(); m = box(-2, -2, -.022, 2); d = disco(0, 0, .40); so = une(cont(d, W * .95), raios(0, 0, .48, .86, 16, .11, None, 11.25, .16)).intersection(m); l = disco(0, 0, .66).difference(disco(.0, 0, .0)).intersection(box(.022, -2, 2, 2)); l = une(pincel(elipse(0, 0, .40, .40, -90, 90, 40), W * .95, 0, 0, False)); L2 = lua(.0, 0, .74, 0, .50).intersection(box(.022, -2, 2, 2)); e.mais(so, une(cont(d, W * .95)).intersection(box(.022, -2, 2, 2)).difference(fora(L2, .0)), cont(L2, W * .85), fora(L2, -.085)); e.mais(cruz(.20, .02)[0], LO(0, .84, .06), LO(0, -.84, .06)); return e
@icone('vigoroso', 'Vigoroso', 'Sangue')
def _():
    c = leva(coracao(), 0, .06, 0, 1.02); e = E(cont(c, W * 1.05), cont(fora(c, -.11), W * .45)); e.tinta(c, 1.0); x = une(box(-.32, .02, .32, .20), box(-.09, -.21, .09, .43)); e.poe(x, x, .05); e.mais(par(une(arco(0, .10, .92, -36, 2, W * 1.1, a=.4, b=.4))), par(LO(.76, -.62, .05)), LO(0, .82, .055)); return e
# ---------------------------------------------------------------- Artimanhas do Assassino
@icone('ataque-furtivo-arcano', 'Ataque Furtivo Arcano', 'Trevas')
def _():
    e = E(); a = adaga(1.72, .34, .29, .32); s = leva(a[0], 0, .92, 180); e.mais(menos(par([pincel(elipse(0, -.06, r, r * .92, a_, b, 50), w, .7, .25, False) for r, a_, b, w in ((.46, -72, 34, .085), (.70, -58, 24, .10))]), s)); e.arma(a, 0, .92, 180); e.mais(par(runa('raio', .60, .56, .17, W)), par(LO(.36, .74, .045)), par(LO(.86, .30, .045))); return cabe(e, .94)
@icone('ataque-sangrento', 'Ataque Sangrento', 'Sangue')
def _():
    e = E(); a = adaga(1.36, .27, .25, .28); g = gota(0, -.52, .30, 0, 1.6); e.arma(a, 0, .96, 180, 1.0); s = une(g); e.poe(s, une(cont(s, W * .9), pincel([(-.14, -.56), (-.10, -.70), (.02, -.76)], W * .7, .3, .3)), .04); e.tinta(g, 1.1); e.mais(par(gota(.44, -.20, .10, 0, 1.7)), par(gota(.68, .16, .075, 0, 1.7)), par(pincel([(.20, .16), (.50, .26), (.80, .50)], .085, .15, .8))); return cabe(e, .94)
@icone('esconder-arma', 'Esconder Arma', 'Trevas')
def _():
    e = E(); b = bota(); a = adaga(1.10, .20, .22, .28); s = leva(b[0], .06, -.24, 0, 1.0); e.arma(a, -.06, .92, 180); e.poe(s, leva(b[1].buffer(.004), .06, -.24, 0, 1.0), .03); q = pol([(-.10, .30), (.02, .30), (.02, -.10), (-.04, -.24), (-.10, -.10)]); e.mais(cont(leva(pol([(-.11, .24), (.09, .24), (-.01, -.28)]), 0, 0), W * .45)); e.mais(par(arco(0, .52, .50, 6, 44, W * .95, a=.3, b=.5)), LO(.62, .30, .05), LO(-.66, .16, .05), LO(.74, .0, .04)); return cabe(e, .94)
@icone('finta-ardilosa', 'Finta Ardilosa', 'Ar')
def _():
    e = E(); a = adaga(1.62, .28, .26, .30); f = pol([(-.14, .46), (.14, .46), (0, 1.56)])
    for x, g in ((-.44, 24), (.44, -24)): q = leva(f, x * .5, -.80, g); e.mais(cont(q, W * .7).difference(une([box(-1, y, 1, y + .05) for y in np.arange(-.9, 1, .15)])))
    e.arma(a, 0, -.86, 0, 1.06, .05); e.mais(par(pincel(elipse(0, -.80, .92, 1.0, 26, 52, 40), .085, .2, .7, False)), par(LO(.86, .30, .05)), par(LO(.26, .84, .04))); return cabe(e, .96)
@icone('artimanhas', 'Artimanhas', 'Trevas')
def _():
    e = E(); a = adaga(1.20, .22, .20, .24)   # leque de três adagas, como cartas na mão
    for x, g in ((-.46, 20), (.46, -20)): e.arma(a, x, -.42, g)
    e.arma(adaga(1.72, .27, .26, .26), 0, -.84, 0, 1.0, .05); e.mais(par(LO(.40, .84, .055)), par(LO(.62, -.72, .06))); return e
@icone('gatuno-dos-telhados', 'Gatuno dos Telhados', 'Trevas')
def _():
    e = E(cont(disco(0, .28, .60), W * 1.0)); e.tinta(disco(0, .28, .60), .9); g = pol(np.vstack([curva([(-.26, -.22), (-.30, .10), (-.18, .32), (-.16, .42)], 20), [(-.22, .52), (-.20, .74), (-.08, .66), (.04, .66), (.16, .74), (.18, .52)], curva([(.18, .52), (.14, .38), (.24, .08), (.24, -.22)], 20)])); r = curva([(.20, -.12), (.44, -.10), (.52, .12), (.42, .28)], 30); g = une(g, pincel(r, .075, 0, .4)); e.poe(g, une(g).difference(une(par(pol([(.03, .555), (.115, .60), (.09, .53)])))), .05)
    t = pol([(-.92, -.80), (0, -.20), (.92, -.80), (.92, -.92), (-.92, -.92)]); e.poe(t, une(cont(t, W * .95), par(tra([(.0, -.40), (.0, -.86)], [(.28, -.52), (.28, -.86)], [(.56, -.70), (.56, -.86)], w=W * .55))), .03); e.mais(par(LO(.78, .74, .05)), par(LO(.80, -.36, .045))); return e
@icone('golpe-de-abertura', 'Golpe de Abertura', 'Fogo')
def _():
    e = E(); a = adaga(1.56, .26, .25, .30); s = leva(a[0], 0, -.94); y = .34; e.mais(menos([raios(0, y, .34, .86, 16, .14, (238, 302), 0, .26)], s)); e.mais(menos(anel(0, y, .26, W * .8), s)); e.arma(a, 0, -.94); e.mais(par(LO(.44, -.50, .06)), par(LO(.66, -.34, .045))); return cabe(e, .92)
@icone('passo-silencioso', 'Passo Silencioso', 'Ar')
def _():
    e = E(); b = bota(); s = leva(b[0], .02, .16, 0, .92); e.poe(s, leva(b[1].buffer(.005), .02, .16, 0, .92), .03); p = np.array([(-.80, -.62), (-.30, -.52), (.30, -.62), (.86, -.50)]); f = pol(np.vstack([curva([(-.72, -.70), (-.30, -.46), (.30, -.44), (.88, -.62)], 30), curva([(.88, -.62), (.40, -.86), (-.20, -.90), (-.72, -.70)], 30)])); c = pincel([(-.92, -.80), (-.40, -.68), (.20, -.64), (.80, -.63)], W * .7, .1, .5); c2 = une(cont(f, W * .85).difference(une([leva(pol([(0, 0), (.16, .03), (.10, .20)]), x, y, a) for x, y, a in ((-.16, -.94, 0), (.34, -.90, 10))])), c, [reta((x, -.66), (x + .15, -.66 + s_ * .13), W * .5, 0, .6) for x in (-.36, -.10, .16, .42) for s_ in (1, -1)]); e.mais(c2); e.mais(arco(.72, .34, .0001 + .16, 130, 230, W), LO(-.66, .56, .055), LO(-.62, .10, .045), LO(.62, .62, .05)); return e
@icone('pontos-de-pressao', 'Pontos de Pressão', 'Eletricidade')
def _():
    g = mao(); e = E(mao_traco(W * .95)); P = [(-.03, .56), (.28, .42), (-.32, .44), (.52, .22), (-.58, .10), (0, -.34)]; e.mais([tra([(x, y), (0, -.34)], w=W * .36).difference(disco(x, y, .075)) for x, y in P[:-1]]); e.mais([disco(x, y, .052) for x, y in P[:-1]]); c = disco(0, -.34, .17); e.poe(c, une(cont(c, W * .75), LO(0, -.34, .055, 1.4)), .024); e.mais(par(zigue([(.92, .72), (.70, .60), (.80, .52), (.62, .42)], .075)), par(LO(.62, -.62, .055))); return e
@icone('reacoes-lentas', 'Reações Lentas', 'Veneno')
def _():
    c = disco(.12, .14, .54); e = E(); co = pol(np.vstack([curva([(-.90, -.50), (-.78, -.0), (-.88, .20), (-.66, .30), (-.50, .06), (-.40, -.36), (.10, -.42), (.60, -.44), (.94, -.66)], 80), [(.94, -.74), (-.72, -.74)], curva([(-.72, -.74), (-.88, -.68), (-.90, -.50)], 10)])); e.mais(cont(co, W * .95), pincel([(-.78, .26), (-.84, .46), (-.92, .58)], W * .8, 0, .2), pincel([(-.68, .28), (-.64, .50), (-.56, .62)], W * .8, 0, .2), disco(-.92, .60, .05), disco(-.55, .64, .05)); e.poe(c, une(cont(c, W * 1.0), pincel(espiral(.12, .12, .42, -60, 1, 1.6, 26, .10), .085, .25, .5)), .036); e.mais(tra([(-.50, -.60), (.50, -.60)], w=W * .5, a=.2, b=.2), LO(.80, .66, .05), LO(-.24, .80, .045)); return cabe(e, .93, .0, .03)
@icone('olhos-da-noite', 'Olhos da Noite', 'Trevas')
def _():
    e = E(); l = lua(.04, .44, .40, 200, .40); e.mais(cont(l, W * .9), fora(l, -.085)); o = leva(olho(0, 0, .42, True)[0], .44, -.26, -10); q = par(leva(une(olho(0, 0, .42, True)[1].buffer(.006)), .44, -.26, 12)); s = par(leva(olho(0, 0, .42, True)[0], .44, -.26, 12)); e.poe(s, q, .03); e.tinta(s, 1.0); e.mais(par(pincel([(.12, -.06), (.44, .12), (.84, .16)], .085, .2, .7)), par(pincel([(.20, -.62), (.46, -.66), (.76, -.50)], .065, .3, .6)), LO(0, -.62, .06), par(LO(.70, .62, .05)), par(LO(.46, .84, .035))); return e
# ---------------------------------------------------------------- ações de combate
@icone('ataque-total', 'Ataque Total', 'Fogo')
def _():
    e = E(); a = espada(1.92, .20, .29, .31); s = une([leva(a[0], x, -.86, g) for x, g in ((-.05, 40), (.05, -40), (0, 0))]); e.mais(menos(pincel(elipse(0, -.60, 1.12, 1.18, 34, 146, 80), .11, .4, .4, False), s)); e.arma(a, .30, -.80, 40, .98); e.arma(a, -.30, -.80, -40, .98); e.arma(a, 0, -.94, 0, 1.0, .036); e.mais(par(LO(.80, -.34, .06))); return cabe(e, .94)
@icone('lutar-na-defensiva', 'Lutar na Defensiva', 'Água')
def _():
    e = E(); a = espada(2.02, .17, .29, .31); e.arma(a, .64, .82, 180 - 40); e.arma(a, -.64, .82, 180 + 40); s = leva(escudo(.62), 0, .02); e.poe(s, une(cont(s, W * 1.0), cont(fora(s, -.10), W * .45), LO(0, .02, .11, 1.8)), .04); e.mais(par(arco(0, .02, .86, -24, 24, W * 1.1, a=.4, b=.4)), LO(0, .84, .055)); return e
@icone('lutar-com-duas-armas', 'Lutar com Duas Armas', 'Terra')
def _():
    e = E(); e.arma(espada(1.80, .22, .29, .31), -.34, -.92, 8); e.arma(adaga(1.34, .28, .27, .29), .36, -.80, -8); e.mais(LO(0, .74, .06), LO(.44, .72, .05), LO(.0, -.62, .05)); return e
@icone('flanquear', 'Flanquear', 'Sangue')
def _():
    e = E(); a = adaga(1.02, .25, .23, .24); c = alvo(0, 0, .30, W * .9, False); e.mais(cont(disco(0, 0, .22), W * .95), LO(0, 0, .07, 1.4)); e.arma(a, -1.00 + .06, 0, -90, .72); e.arma(a, 1.00 - .06, 0, 90, .72); e.mais([pincel(elipse(0, 0, .66, .66, a_, b, 40), .10, .15, .75, False) for a_, b in ((28, 112), (208, 292))], [pincel(elipse(0, 0, .46, .46, a_, b, 40), .07, .15, .75, False) for a_, b in ((40, 110), (220, 290))], LO(0, .88, .05), LO(0, -.88, .05)); return cabe(e, .92)
