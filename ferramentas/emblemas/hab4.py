"""Emblemas do livro 0.2: os talentos novos, as manobras e as ações de combate. `maior` = a versão seguinte do mesmo talento, com coroa."""
from pecas import *
from hab1 import alvo
from hab3 import LO, menos, cabe, pata, elo, rapieira, cajado, ampulheta
def maior(de, id_, nome, cor=None):
    """Mesmo emblema do talento anterior, menor e com uma coroa por cima."""
    def f():
        e = cabe(H[de][0](), .80, 0, -.18); c = meia([(0, .92), (.10, .78), (.29, .89), (.24, .66), (0, .66)]); e.corta(c, .03); return e.mais(cont(c, W * .85), par(LO(.38, .87, .03, 1.5)))
    H[id_] = (f, nome, cor or H[de][2])
def seta(x, y, a, L=.34, w=W * 1.2):
    """Seta de ponta facetada, apontando para o ângulo a (0 = para cima)."""
    return leva(une(pol([(0, .17), (.13, -.08), (0, -.02), (-.13, -.08)]), pincel([(0, -.03), (0, -L)], w, 0, .8, False)), x, y, a)
def ferradura(e=1.0, x=0, y=0, a=0):
    g = pol(np.vstack([elipse(0, .10, .66, .72, -52, 232, 70), [(-.52, -.66), (-.24, -.66), (-.20, -.50)], elipse(0, .12, .36, .44, 226, -46, 70), [(.20, -.50), (.24, -.66), (.52, -.66)]]))
    f = [leva(LO(0, 0, .035, 1.6), .51 * math.cos(q), .11 + .58 * math.sin(q), math.degrees(q) - 90) for q in np.radians((-18, 18, 54, 126, 162, 198))]; return leva(g, x, y, a, e), leva(une(cont(g, W * .9), f), x, y, a, e)
def cristal(e=1.0, x=0, y=0, a=0): c = pol([(0, .62), (.28, .24), (.23, -.34), (0, -.62), (-.23, -.34), (-.28, .24)]); return leva(c, x, y, a, e), leva(une(cont(c, W * .95), tra([(-.28, .24), (0, .11), (.28, .24)], [(0, .11), (0, -.60)], w=W * .6)), x, y, a, e)
def corte(x, y, r, a, g=.20): return lua(x, y, r, a, g)
def peito():
    return meia([(0, .46), (.16, .52), (.26, .78), (.54, .70), (.70, .36), (.48, .20), (.48, -.30), (.60, -.72), (0, -.82)])
# ---------------------------------------------------------------- talentos gerais
@icone('acrobatico', 'Acrobático', 'Ar')
def _():
    b = bota(); s = leva(b[0], -.04, .02, 0, .68); e = E(menos([arco(0, 0, .84, 40, 210, W * 1.5, a=.7, b=.1), arco(0, 0, .84, 232, 372, W * 1.5, a=.7, b=.1), seta(.66, .54, -140, .01), seta(-.74, -.44, 32, .01)], s)); e.poe(s, leva(b[1].buffer(.008), -.04, .02, 0, .68), .03); return e.mais(par(LO(.86, .86, .05)))
@icone('afinidade-com-animais', 'Afinidade com Animais', 'Vida')
def _():
    f = folha(.16, -.90, 1.50, 62, .24, w=W * .85); e = E(par(f[1])); p = pata(0, .22, 1.06); e.poe(p, p, .05); return e.mais(LO(0, -.84, .07))
@icone('aptidao-magica', 'Aptidão Mágica', 'Luz')
def _():
    l = livro(); s = leva(l[0], 0, -.34, 0, .92); e = E(menos(raios(0, .44, .34, .56, 12, W * .8, None, 15, .08), s)); e.mais(estrela(0, .44, .34)); e.poe(s, leva(l[1], 0, -.34, 0, .92), .04); return cabe(e, .96)
@icone('atletico', 'Atlético', 'Terra')
def _():
    m = pol([(-.92, -.20), (-.44, .44), (-.26, .24), (.10, .92), (.50, .22), (.64, .40), (.94, -.20)]); e = E(cont(m, W), tra([(.10, .90), (.02, .46), (.20, .30), (.10, -.02)], [(-.44, .42), (-.46, .12), (-.34, -.02)], w=W * .7, b=.6)); e.mais([pincel(curva([(-.90, y), (-.60, y + .13), (-.30, y), (0, y + .13), (.30, y), (.60, y + .13), (.90, y)], 70), W * 1.2, .3, .3, False) for y in (-.48, -.76)]); return e
@icone('autossuficiente', 'Autossuficiente', 'Fogo')
def _():
    c = chama(-.06, -.42, .92); e = E(cont(c, W * .95)); e.tinta(c, .9); i = chama(-.03, -.36, .46); e.mais(i); t = lambda a: leva(une(cont(box(-.78, -.085, .78, .085), W * .8), box(.60, -.085, .64, .085)), 0, -.66, a); s = lambda a: leva(box(-.78, -.085, .78, .085), 0, -.66, a); e.poe(s(16), t(16), .03); e.poe(s(-16), t(-16), .03); return e.mais(par(LO(.72, .30, .05)))
@icone('enganador', 'Enganador', 'Trevas')
def _():
    m = meia(np.vstack([curva([(0, .60), (.34, .70), (.70, .66)], 20), curva([(.70, .66), (.72, .10), (.46, -.52), (0, -.84)], 40)])); o = pol(np.vstack([curva([(.14, .18), (.34, .38), (.56, .24)], 20), curva([(.56, .24), (.36, .22), (.14, .18)], 20)])); b = meia(np.vstack([curva([(0, -.36), (.22, -.32), (.42, -.12)], 20), curva([(.42, -.12), (.26, -.52), (0, -.58)], 20)]))
    e = E(cont(m, W), par(o), b, LO(0, .06, .05, 2.2)); e.tinta(m.intersection(box(-1, -1, 0, 1)), 1.2); return e.mais(par(LO(.88, .84, .05)), par(pincel([(.20, .48), (.40, .55), (.60, .46)], W * .8, .5, .3)))
@icone('foco-em-pericia', 'Foco em Perícia', 'Luz')
def _():
    e = E(menos(alvo(0, .36, .48, W), disco(0, .36, .30))); c = une(anel(0, .36, .25, W * 1.3), box(-.055, -.84, .055, .10), box(.05, -.80, .30, -.70), box(.05, -.60, .24, -.50), pol([(-.16, .02), (.16, .02), (.10, -.10), (-.10, -.10)])); e.poe(c, c, .035); return e.mais(LO(0, .36, .08, 1.5), par(LO(.62, -.40, .055)))
@icone('furtivo', 'Furtivo', 'Trevas')
def _():
    c = capuz(); s = leva(c[0], 0, -.08, 0, .90); e = E(menos([lua(.0, .10, .92, 200, .22), LO(.76, .66, .06), LO(.84, .22, .04)], fora(s, .02))); e.poe(s, leva(c[1], 0, -.08, 0, .90), .04); return e
@icone('influente', 'Influente', 'Luz')
def _():
    b = pol([(-.86, .62), (-.70, .82), (.70, .82), (.86, .62), (.86, -.14), (.70, -.34), (.02, -.34), (-.38, -.80), (-.34, -.34), (-.70, -.34), (-.86, -.14)]); e = E(cont(b, W)); c = meia([(0, .58), (.15, .28), (.44, .50), (.36, .0), (0, .0)]); return e.mais(cont(c, W * .9), par(LO(.16, .12, .04)), box(-.36, -.14, .36, -.08), LO(.40, -.66, .06))
@icone('passos-acrobaticos', 'Passos Acrobáticos', 'Ar')
def _():
    b = bota(); s = leva(b[0], .30, .26, 14, .80); e = E([arco(x, -.74, r, 20, 160, W * 1.2, r * 1.5, a=.5, b=.3) for x, r in ((-.66, .22), (-.18, .24))], [LO(x, -.82, .05, 1) for x in (-.90, -.42, .08)], pincel([(.12, -.70), (.26, -.52), (.34, -.34)], W * 1.1, .5, .3)); e.poe(s, leva(b[1].buffer(.006), .30, .26, 14, .80), .035); return e.mais([risco(-.54, y, L, 14, W) for y, L in ((.58, .44), (.34, .56), (.08, .38))])
@icone('prontidao', 'Prontidão', 'Eletricidade')
def _():
    o = olho(0, -.14, .86); e = E(o[1].buffer(.006), menos(raios(0, -.14, .58, .98, 16, W * 1.2, (200, 340), 0, .16), fora(o[0], .05))); return e.mais(LO(0, -.84, .06), par(LO(.40, -.72, .045)))
@icone('tolerancia', 'Tolerância', 'Terra')
def _(): t = tartaruga(); return E(leva(t[1].buffer(.006), 0, 0, 0, 1.0))
@icone('veloz', 'Veloz', 'Ar')
def _():
    b = bota(); s = leva(b[0], .22, .06, -8, 1.02); e = E(menos([risco(-.46, y, L, 0, W * 1.3) for y, L in ((.56, .70), (.30, .92), (.02, .74), (-.26, .96), (-.54, .70))], s)); e.poe(s, leva(b[1].buffer(.005), .22, .06, -8, 1.02), .04); return e
# ---------------------------------------------------------------- resistências
@icone('grande-fortitude', 'Grande Fortitude', 'Sangue')
def _(): s = escudo(.94); c = leva(coracao(), 0, .06, 0, .56); e = E(cont(s, W), cont(fora(s, -.10), W * .45), cont(c, W * .95)); e.tinta(c, 1.2); return e.mais(LO(0, .10, .07))
@icone('reflexos-rapidos', 'Reflexos Rápidos', 'Eletricidade')
def _():
    z = zigue([(.22, .96), (-.20, .12), (.10, .06), (-.22, -.96)], .32, [.9, .9]); a = asa(W * .9); e = E(menos(par(leva(a[1], .16, -.26, -10, .86)), z)); e.poe(z, z, .05); return e
@icone('vontade-de-ferro', 'Vontade de Ferro', 'Luz')
def _():
    h = lambda r: pol([(math.cos(a) * r, math.sin(a) * r) for a in np.radians(np.arange(6) * 60 + 30)]); e = E(cont(h(.94), W * 1.05), cont(h(.78), W * .5)); c = chama(-.05, -.48, .70); e.tinta(h(.78), .5); return e.mais(cont(c, W * .95), leva(c, -.02, -.25, 0, .46), [LO(.86 * math.cos(a), .86 * math.sin(a), .028, 1) for a in np.radians(np.arange(6) * 60)][:0])
maior('grande-fortitude', 'grande-fortitude-aprimorada', 'Grande Fortitude Aprimorada'); maior('reflexos-rapidos', 'reflexos-rapidos-aprimorados', 'Reflexos Rápidos Aprimorados'); maior('vontade-de-ferro', 'vontade-de-ferro-aprimorada', 'Vontade de Ferro Aprimorada')
# ---------------------------------------------------------------- manobras
@icone('derrubar-aprimorado', 'Derrubar Aprimorado', 'Terra')
def _():
    b = bota(); s = leva(b[0], -.20, .20, -18, .92); e = E(menos([arco(-.10, .10, .86, 250, 352, W * 1.8, a=.9, b=.1), arco(-.10, .10, .66, 268, 340, W * 1.2, a=.9, b=.1)], s)); e.poe(s, leva(b[1].buffer(.006), -.20, .20, -18, .92), .035); return e.mais(seta(.80, .10, -4, .01), pincel([(-.94, -.88), (0, -.84), (.94, -.88)], W * 1.1, .5, .5), lasca(.56, -.62, .14, 40), lasca(-.62, -.66, .14, 150))
@icone('desarmar-aprimorado', 'Desarmar Aprimorado', 'Eletricidade')
def _():
    e = E(); a = espada(1.56, .20, .29, .30); e.mais(arco(.10, -.10, .84, -40, 4, W * 1.5, a=.1, b=.8)); e.arma(a, -.74, -.92, -38); e.arma(espada(1.14, .20, .27, .27), .80, .14, 48, 1.0, .04); return e.mais(estrela(.16, .24, .24, 8, .34), LO(.66, -.56, .06), LO(-.66, .66, .06))
@icone('empurrar-aprimorado', 'Empurrar Aprimorado', 'Ar')
def _():
    s = leva(escudo(.66), 0, -.28); e = E(menos([seta(0, .84, 0, .5, W * 1.5), par(seta(.46, .72, -12, .42, W * 1.4)), par(seta(.80, .40, -26, .34, W * 1.2))], s)); e.poe(s, une(cont(s, W), cont(fora(s, -.09), W * .5), LO(0, -.24, .10)), .05); return e
@icone('fintar-aprimorado', 'Fintar Aprimorado', 'Ar')
def _():
    e = E(); a = espada(1.84, .22, .30, .31); q = cont(leva(a[0], .30, -.86, 27), W * .8).difference(une([box(-1, y, 1, y + .06) for y in np.arange(-.95, 1, .19)])); e.mais(q); e.arma(a, -.30, -.86, -27, 1.0, .06); return e.mais(pincel(elipse(0, .42, .40, .34, 50, 130, 40), W * 1.2, .7, .1, False), LO(0, .30, .05), par(LO(.84, .10, .05)))
@icone('ultrapassar-aprimorado', 'Ultrapassar Aprimorado', 'Fogo')
def _(): t = touro(); s = leva(t[0], 0, .06, 0, .96); e = E(leva(t[1].buffer(.004), 0, .06, 0, .96)); return e.mais(par([pincel([(.40 + d, -.84), (.62 + d, -.56), (.66 + d, -.22)], W * 1.2, .7, .1) for d in (0, .20)]))
for a, b in (('agarrar', 'Agarrar'), ('derrubar', 'Derrubar'), ('desarmar', 'Desarmar'), ('empurrar', 'Empurrar'), ('fintar', 'Fintar'), ('ultrapassar', 'Ultrapassar')): maior(a + '-aprimorado', a + '-maior', b + ' Maior')
@icone('manobras-ageis', 'Manobras Ágeis', 'Ar')
def _():
    p = punho(); s = leva(p[0], 0, .10, 0, .84); e = E(menos([par(arco(0, -.02, .86, -40, 66, W * 1.5, a=.3, b=.7)), par(arco(0, -.02, .70, -26, 40, W * .9, a=.3, b=.7))], s)); e.poe(s, leva(p[1], 0, .10, 0, .84), .04); return e.mais(LO(0, .84, .06), par(LO(.52, -.84, .05)))
# ---------------------------------------------------------------- ataques
@icone('ataque-em-movimento', 'Ataque em Movimento', 'Ar')
def _():
    e = E(); a = espada(1.98, .21, .30, .32); s = leva(a[0], -.68, -.74, -42); e.mais(menos([voluta([(-.94, .02), (-.50, .30), (-.10, .26), (-.06, .56), (-.34, .60)], W * 1.5), voluta([(-.20, -.90), (.20, -.62), (.66, -.66), (.72, -.34), (.44, -.28)], W * 1.5), voluta([(.10, -.28), (.40, .0), (.90, .04)], W * 1.2)], s)); e.arma(a, -.68, -.74, -42); return e
@icone('ataque-giratorio', 'Ataque Giratório', 'Fogo')
def _():
    e = E(); a = espada(1.86, .21, .30, .31); s = leva(a[0], 0, -.92); e.mais(menos([corte(0, -.02, .90, 0, .14), corte(0, -.02, .90, 180, .14), [pincel(elipse(0, -.02, .60, .60, b, b + 92, 40), W * 1.2, .8, .1, False) for b in (-46, 134)]], s)); e.arma(a, 0, -.92); return e
@icone('corte-duplo', 'Corte Duplo', 'Sangue')
def _():
    e = E(corte(-.22, .18, .80, -32, .17), corte(-.04, -.06, .80, -32, .17)); a = adaga(1.16, .23, .22, .25); e.arma(a, -.86, -.76, -48, 1.0, .05); return e.mais(LO(.20, .84, .05), LO(.86, .52, .05), gota(.66, -.72, .10, 0, 1.6))
@icone('critico-aprimorado', 'Crítico Aprimorado', 'Fogo')
def _():
    e = E(); a = espada(1.84, .22, .31, .31); s = leva(a[0], 0, .96, 180); e.mais(menos([estrela(0, -.46, .52, 8, .46), raios(0, -.46, .58, .96, 16, W * 1.3, None, 11.25, .0)], s)); e.arma(a, 0, .96, 180, 1.0, .05); return cabe(e, .96, 0, .03)
@icone('critico-elemental', 'Crítico Elemental', 'Fogo')
def _():
    e = E(); a = espada(1.90, .21, .30, .31); s = leva(a[0], 0, -.94); e.mais(menos([par(leva(une(lingua(0, 0, .62, 0, 1)), .24, -.20, -14)), par(leva(lingua(0, 0, .46), .52, -.52, -30)), par(lasca(.34, .76, .14, 70))], s)); e.arma(a, 0, -.94); return e
@icone('defesa-com-duas-armas', 'Defesa com Duas Armas', 'Água')
def _():
    e = E(); a = espada(1.66, .19, .28, .30); s = une([leva(a[0], x, -.94, g) for x, g in ((-.52, -36), (.52, 36))]); e.mais(menos([arco(0, -.16, .96, 48, 132, W * 1.8, a=.5, b=.5), arco(0, -.16, .78, 62, 118, W, a=.5, b=.5)], s)); e.arma(a, .52, -.94, 36); e.arma(a, -.52, -.94, -36); return e.mais(par(LO(.66, -.10, .06)), LO(0, .30, .06))
@icone('desviar-objetos', 'Desviar Objetos', 'Ar')
def _():
    e = E(); m = leva(mao(), -.10, -.02, 0, .92); e.mais(leva(mao_traco(W), -.10, -.02, 0, .92)); f = flecha(1.50, .28, W * .95, 3, .06); e.arma(f, -.94, -.62, -68, 1.0, .05); return e.mais(estrela(.30, -.10, .20), arco(.10, .0, .84, 20, 66, W * 1.3, a=.2, b=.8))
@icone('dilacerar-com-duas-armas', 'Dilacerar com Duas Armas', 'Sangue')
def _():
    g = [pincel(curva([(x - .46, .80 - abs(k) * .06), (x + .04, .16), (x + .40, -.74 + abs(k) * .08)], 50), W * 2.3, .7, .2) for k, x in ((-1, -.30), (0, 0), (1, .30))]; a = une(g); e = E(esp(a)); e.poe(a, a, .05); return e.mais(par(gota(.20, -.84, .07, 0, 1.6)), LO(0, .86, .05), par(LO(.88, .04, .05)))
@icone('disparo-em-movimento', 'Disparo em Movimento', 'Ar')
def _():
    e = E(); f = flecha(1.90, .34, W, 3, .07); s = leva(f[0], -.66, -.66, -45); e.mais(menos([voluta([(-.96, -.06), (-.54, .24), (-.12, .20), (-.06, .52), (-.36, .58)], W * 1.5), voluta([(-.10, -.94), (.24, -.60), (.66, -.62), (.74, -.30), (.46, -.22)], W * 1.5)], s)); e.arma(f, -.66, -.66, -45); return e.mais(LO(.20, .84, .05), LO(.86, .18, .05))
@icone('disparos-multiplos', 'Disparos Múltiplos', 'Fogo')
def _():
    e = E(); f = flecha(1.76, .30, W * .95, 3, .062)
    for x, g in ((-.10, 34), (.10, -34)): e.arma(f, x, -.86, g, .96)
    e.arma(f, 0, -.92, 0, 1.04, .05); return e.mais(par(LO(.36, .84, .05)), par(LO(.52, -.66, .05)))
@icone('especializacao-com-arma', 'Especialização com Arma', 'Fogo')
def _():
    e = E(); a = espada(1.90, .23, .31, .32); s = leva(a[0], 0, -.94); e.mais(menos([par(leva(pol([(.0, .16), (.46, .30), (.30, .02), (0, -.06)]), .20, y, 0)) for y in (.34, .02, -.28)], s)); e.arma(a, 0, -.94); return e.mais(par(LO(.44, .80, .05)))
maior('especializacao-com-arma', 'especializacao-com-arma-maior', 'Especialização com Arma Maior'); maior('foco-em-arma', 'foco-em-arma-maior', 'Foco em Arma Maior'); maior('empunhadura-dupla', 'empunhadura-dupla-aprimorada', 'Empunhadura Dupla Aprimorada'); maior('foco-primordial', 'foco-primordial-aprimorado', 'Foco Primordial Aprimorado')
@icone('especializacao-em-combate', 'Especialização em Combate', 'Água')
def _():
    s = escudo(.94); e = E(cont(s, W), cont(fora(s, -.10), W * .45)); e.tinta(s.intersection(box(-1, -1, 0, 1)), 1.0); e.arma(espada(1.56, .20, .28, .29), 0, .86, 180, 1.0, .05); return e
@icone('esquiva', 'Esquiva', 'Ar')
def _():
    e = E(); q = np.vstack([curva([(.06, .92), (.52, .50), (.10, .04), (.44, -.46), (.10, -.92)], 70)]); e.mais(pincel(q, W * 2.4, .5, .5), pincel(q + [.26, 0], W * 1.4, .6, .6), pincel(q + [.46, 0], W * .8, .7, .7)); e.arma(adaga(1.70, .29, .28, .30), -.46, .88, 180); return e.mais(LO(-.86, .40, .05), LO(-.84, -.50, .05))
@icone('estocada', 'Estocada', 'Luz')
def _():
    e = E(); r = rapieira(1.80); s = leva(r[0], 0, -.92); e.mais(menos([par(pincel([(x, b), (x, t)], W * w, .9, .1, False)) for x, b, t, w in ((.17, -.16, .62, 1.4), (.34, -.10, .36, 1.3), (.51, -.04, .12, 1.2))], s)); e.arma(r, 0, -.92); return e.mais(par(LO(.34, .74, .05)), par(LO(.62, -.56, .05)))
@icone('golpe-penetrante', 'Golpe Penetrante', 'Eletricidade')
def _():
    e = E(); s = leva(escudo(.76), 0, .10); r = zigue([(.06, .60), (-.10, .28), (.12, .06), (-.06, -.20)], .08); e.mais(cont(s, W)); e.tinta(s, .6); l = lanca(1.96, .42, W * 1.0, .07); sl = leva(l[0], -.68, -.70, -44); e.mais(menos([tra([(.10, .18), (-.20, .46), (-.16, .62)], [(.10, .10), (.40, -.10), (.36, -.30)], [(-.02, .04), (-.34, .06)], w=W * .8, b=.7)], sl)); e.arma(l, -.68, -.70, -44, 1.0, .045); return e
@icone('golpe-vital', 'Golpe Vital', 'Sangue')
def _():
    c = leva(coracao(), 0, -.14, 0, 1.0); e = E(cont(c, W * 1.05)); e.tinta(c, 1.2); e.arma(espada(1.70, .22, .30, .30), 0, .98, 180, 1.0, .05); return e.mais(par(tra([(.16, -.10), (.34, -.02), (.40, .18)], [(.14, -.36), (.30, -.40)], w=W * .8, b=.7)), par(gota(.52, -.74, .09, 0, 1.6)))
@icone('investida-implacavel', 'Investida Implacável', 'Fogo')
def _():
    e = E(); l = lanca(1.94, .46, W * 1.05, .085); s = leva(l[0], 0, -.96); e.mais(menos([par(chama(.34, -.74, .62)), par(pincel([(.20, .88), (.44, .46), (.74, .22)], W * 1.5, 0, .8))], s)); e.arma(l, 0, -.96); return e.mais(par(LO(.84, .62, .05)))
@icone('localizar-alvo', 'Localizar Alvo', 'Luz')
def _():
    o = olho(0, 0, .64); e = E(menos([anel(0, 0, .80, W * 1.1), raios(0, 0, .66, .99, 4, W * 1.5, None, 90)], fora(o[0], .03))); return e.mais(o[1].buffer(.006), [leva(pol([(0, .98), (.10, .76), (-.10, .76)]), 0, 0, a) for a in (0, 180)])
@icone('lutar-as-cegas', 'Lutar às Cegas', 'Trevas')
def _():
    e = E(); f = pol(np.vstack([curva([(-.92, .22), (0, .36), (.92, .22)], 40), curva([(.92, -.16), (0, -.04), (-.92, -.16)], 40)])); a = espada(1.90, .20, .30, .31); s = leva(a[0], 0, -.94); e.mais(cont(f, W), [pincel([(-.88, y - .06), (0, y + .06), (.88, y - .06)], W * .6, .3, .3) for y in (.16, .04)], pol([(.80, .0), (.98, -.52), (.84, -.44), (.70, -.56)])); e.arma(a, 0, -.94, 0, 1.0, .05); return e.mais([pincel([(x, -.28), (x * 1.14, -.46)], W * 1.0, .2, .8) for x in (-.58, -.36, .36)], par(LO(.50, .74, .05)))
@icone('marcacao-cerrada', 'Marcação Cerrada', 'Terra')
def _():
    e = E([elo(.66 * math.cos(a), .66 * math.sin(a), math.degrees(a) + 90, .12, .12, W * 1.1) for a in np.radians(np.arange(6) * 60 + 30)]); e.mais([disco(.70 * math.cos(a), .70 * math.sin(a), .05) for a in np.radians(np.arange(6) * 60)]); return e.mais(alvo(0, 0, .30, W * .9, False), LO(0, 0, .07, 1.5))
@icone('presenca-intimidadora', 'Presença Intimidadora', 'Sangue')
def _():
    c = caveira(); s = leva(c[0], 0, -.04, 0, .86); e = E(menos([raios(0, .06, .62, .98, 18, W * 1.4, (230, 310), 0, .14)], s)); e.poe(s, leva(c[1].buffer(.006), 0, -.04, 0, .86), .045); return e
@icone('reflexos-em-combate', 'Reflexos em Combate', 'Eletricidade')
def _():
    e = E(); z = zigue([(.80, .86), (.06, .16), (.34, .02), (-.66, -.86)], .26, [.9, .9]); e.mais(z); a = espada(1.90, .20, .30, .31); e.arma(a, .66, -.74, 42, 1.0, .055); return e.mais(LO(-.10, .84, .05), LO(.84, .16, .05), LO(-.84, -.20, .05))
@icone('revidar', 'Revidar', 'Sangue')
def _():
    e = E(); a = espada(1.84, .21, .30, .31); s = leva(a[0], -.58, -.76, -38); e.mais(menos([arco(0, -.02, .84, 128, 262, W * 1.9, a=.2, b=.8), seta(-.50, .68, -62, .01, W)], s), menos([arco(0, -.02, .84, -52, 82, W * 1.9, a=.2, b=.8), seta(.50, -.72, 118, .01, W)], s)); e.arma(a, -.58, -.76, -38); return e
@icone('trespassar', 'Trespassar', 'Terra')
def _():
    e = E(); c = corte(0, -.20, .96, 90, .18); m = machado(1.62, .50, False); s = leva(m[0], -.34, -.94, -14); e.mais(menos([c, arco(0, -.20, .70, 40, 140, W * 1.1, a=.3, b=.7)], s)); e.arma(m, -.34, -.94, -14, 1.0, .05); return e.mais(LO(.62, -.56, .06), LO(-.72, -.40, .05))
maior('trespassar', 'trespassar-maior', 'Trespassar Maior')
@icone('arremessar-qualquer-coisa', 'Arremessar Qualquer Coisa', 'Terra')
def _():
    c = pol([(-.30, .42), (.30, .42), (.34, -.40), (-.34, -.40)]); al = cont(pol([(.30, .28), (.60, .24), (.60, -.20), (.33, -.26)]), W * 1.4); k = une(cont(c, W), al.difference(c), tra([(-.31, .24), (.31, .24)], [(-.33, -.24), (.33, -.24)], w=W * .8), [box(x - .02, -.22, x + .02, .22) for x in (-.11, .11)]); s = une(c, al); e = E(menos([arco(-.30, -.60, r, 62, 150, W * w, a=.9, b=.1) for r, w in ((.66, 1.3), (.92, 1.5), (1.18, 1.2))], leva(s, .28, .20, -24))); e.poe(leva(s, .28, .20, -24), leva(k, .28, .20, -24), .05); return cabe(e, .94, .02, -.02).mais(gota(.62, -.66, .10, -30), gota(.30, -.78, .07, -30))
# ---------------------------------------------------------------- montaria
@icone('combate-montado', 'Combate Montado', 'Terra')
def _():
    f = ferradura(1.06, 0, .0); e = E(f[1]); e.arma(espada(1.50, .20, .28, .28), 0, -.80, 0, 1.0, .05); return e.mais(par(LO(.86, -.60, .05)))
@icone('ataque-de-passagem', 'Ataque de Passagem', 'Ar')
def _():
    f = ferradura(.92, .08, .06, -14); e = E(f[1]); l = lanca(2.0, .42, W, .075); e.arma(l, -.70, -.70, -46, 1.0, .05); return e.mais([risco(-.74, y, L, 0, W * 1.2) for y, L in ((.34, .34), (.12, .42), (-.10, .36))], LO(.84, .10, .05))
# ---------------------------------------------------------------- escudos, armaduras e armas
@icone('foco-em-escudo', 'Foco em Escudo', 'Luz')
def _(): s = escudo(.96); i = alvo(0, .08, .40, W * .95, False); return E(cont(s, W * 1.05), i, LO(0, .08, .09, 1.5), raios(0, .08, .46, .62, 4, W, None, 45))
@icone('mestre-do-escudo', 'Mestre do Escudo', 'Terra')
def _():
    s = leva(escudo(.66), 0, .02); e = E(menos([leva(pol([(0, .30), (.10, 0), (-.10, 0)]), x, y, a) for x, y, a in ((0, .68, 0), (.44, .54, -28), (-.44, .54, 28), (.58, .18, -82), (-.58, .18, 82), (.46, -.26, -112), (-.46, -.26, 112), (.20, -.58, -148), (-.20, -.58, 148))], s)); e.poe(s, une(cont(s, W), estrela(0, .06, .32, 4, .30)), .035); return e
@icone('proficiencia-com-armaduras-medias', 'Proficiência com Armaduras Médias', 'Terra')
def _():
    c = peito(); i = fora(c, -W * 1.2); esc = une([arco(x + (.10 if k % 2 else 0), y, .10, 180, 360, W * .7, a=.1, b=.1) for k, y in enumerate(np.arange(.52, -.80, -.16)) for x in np.arange(-.80, .9, .20)]); return E(cont(c, W * 1.05), esc.intersection(i), par(LO(.84, -.20, .05)))
@icone('proficiencia-com-armaduras-pesadas', 'Proficiência com Armaduras Pesadas', 'Terra')
def _():
    l = elmo(); s = leva(l[0], -.04, .26, 0, .80); c = meia([(0, -.10), (.34, -.10), (.60, .10), (.92, -.06), (.96, -.40), (.68, -.44), (.56, -.92), (0, -.92)]); e = E(cont(c, W), tra([(0, -.30), (0, -.90)], w=W * .7), par(tra([(.66, .06), (.60, -.20), (.68, -.44)], [(.0, -.56), (.34, -.50), (.60, -.60)], w=W * .7))); e.poe(s, leva(l[1].buffer(.004), -.04, .26, 0, .80), .04); return e
@icone('proficiencia-com-escudos-de-corpo', 'Proficiência com Escudos de Corpo', 'Terra')
def _():
    s = meia([(0, .96), (.36, .86), (.58, .66), (.58, -.66), (.36, -.86), (0, -.96)]); r = [disco(x, y, .032) for x in (-.43, .43) for y in (-.56, -.18, .18, .56)]; return E(cont(s, W * 1.05), cont(fora(s, -.24), W * .6), r, LO(0, 0, .15, 2.0), tra([(0, .66), (0, .38)], [(0, -.66), (0, -.38)], w=W * .8), par(LO(.82, 0, .05)))
@icone('proficiencia-com-armas-marciais', 'Proficiência com Armas Marciais', 'Fogo')
def _(): e = E(); e.arma(machado(1.90, .46, True), .62, -.76, 40); e.arma(espada(2.02, .21, .31, .32), -.66, -.78, -41, 1.0, .05); return e.mais(LO(0, .74, .06), LO(0, -.74, .06))
@icone('proficiencia-com-armas-simples', 'Proficiência com Armas Simples', 'Terra')
def _(): e = E(); e.arma(lanca(2.04, .36, W, .07), .68, -.76, 42); e.arma(adaga(1.62, .30, .29, .30), -.56, -.66, -41, 1.0, .05); return e.mais(LO(0, .78, .06), LO(0, -.76, .06))
# ---------------------------------------------------------------- conjuração e classe
@icone('conjuracao-ampliada', 'Conjuração Ampliada', 'Água')
def _(): a = estrela(-.52, -.52, .40); e = E(anel(.60, .60, .33, W * 1.15), disco(.60, .60, .10), pincel([(-.24, -.24), (.20, .20)], W * 2.0, .3, .9, False), leva(pol([(0, .24), (.17, -.12), (0, -.03), (-.17, -.12)]), .30, .30, -45)); e.mais(a); return e.mais([pincel([(x, y), (x + L, y + L)], W * .8, .6, .2, False) for x, y, L in ((-.26, -.02, .34), (-.02, -.26, .34))], LO(-.84, .10, .05), LO(.10, -.84, .05))
@icone('conjuracao-dilatada', 'Conjuração Dilatada', 'Luz')
def _(): e = E(estrela(0, 0, .30), anel(0, 0, .44, W * .9)); return e.mais([leva(seta(0, .84, 0, .26, W * 1.4), 0, 0, a) for a in (0, 90, 180, 270)], [arco(0, 0, .78, a - 26, a + 26, W * 1.5, a=.4, b=.4) for a in (45, 135, 225, 315)])
@icone('conjuracao-maximizada', 'Conjuração Maximizada', 'Fogo')
def _(): s = estrela(0, 0, .72, 8, .46); e = E(cont(s, W), raios(0, 0, .50, .99, 8, W * 1.9, None, 22.5)); e.tinta(s, 1.2); return e.mais(estrela(0, 0, .36))
@icone('conjuracao-potencializada', 'Conjuração Potencializada', 'Eletricidade')
def _(): s = estrela(0, -.16, .62); e = E(cont(s, W), estrela(0, -.16, .26)); e.tinta(s, 1.0); return e.mais(par([seta(x, y, 0, L, W * 1.5) for x, y, L in ((.44, .62, .36), (.78, .34, .50))]), LO(0, .78, .07), par(LO(.50, -.74, .05)))
@icone('conjuracao-sem-gestos', 'Conjuração sem Gestos', 'Trevas')
def _(): e = E(leva(mao_traco(W), 0, .02, 0, .98)); q = pol([(-.84, -.70), (-.74, -.82), (.86, .72), (.76, .84)]); e.poe(q, q, .06); return e.mais(LO(.74, -.50, .06), LO(-.76, .62, .06))
@icone('convocacao-ampliada', 'Convocação Ampliada', 'Vida')
def _(): l = lobo(); s = leva(l[0], 0, -.04, 0, .80); e = E(menos([anel(0, 0, .92, W * 1.0), [LO(.92 * math.cos(a), .92 * math.sin(a), .07, 1.4) for a in np.radians((30, 150, 210, 330))]], s)); e.poe(s, leva(l[1].buffer(.006), 0, -.04, 0, .80), .05); return cabe(e, .97)
@icone('ignorar-componentes', 'Ignorar Componentes', 'Criação')
def _():
    b = meia(np.vstack([[(0, .40), (.20, .44), (.36, .70), (.20, .64), (0, .72)][:1], curva([(.16, .36), (.70, .10), (.62, -.66), (0, -.76)], 40)])); g = meia([(0, .74), (.16, .64), (.38, .76), (.20, .42), (0, .42)]); e = E(cont(b, W), cont(g, W * .9), box(-.24, .34, .24, .41), LO(0, -.18, .17, 1.5)); q = pol([(-.88, -.66), (-.78, -.78), (.88, .62), (.78, .74)]); e.poe(q, q, .06); return e
@icone('foco-secundario', 'Foco Secundário', 'Criação')
def _(): a = cristal(1.10, -.22, .16); b = cristal(.66, .48, -.42, -14); e = E(a[1]); e.tinta(a[0], .8); e.poe(b[0], b[1].buffer(.01), .05); e.tinta(b[0], 1.3); return e.mais(estrela(.60, .52, .20), LO(-.72, -.60, .05), LO(-.24, -.82, .05))
@icone('furia-prolongada', 'Fúria Prolongada', 'Sangue')
def _(): u = urso(); s = leva(u[0], 0, -.14, 0, .84); e = E(menos([chama(0, .30, .46), par(chama(.38, .26, .44)), par(chama(.72, -.06, .46))], s)); e.poe(s, leva(u[1].buffer(.006), 0, -.14, 0, .84), .05); return e
# ---------------------------------------------------------------- ações
@icone('investida', 'Investida', 'Fogo')
def _():
    e = E(); a = espada(1.96, .22, .31, .32); s = leva(a[0], -.42, -.66, -45); e.mais(menos([pincel([(x, y), (x + L, y + L)], W * 1.6, .9, .1, False) for x, y, L in ((-.92, -.38, .70), (-.38, -.92, .70), (-.90, -.04, .44), (-.04, -.90, .44))], s)); e.arma(a, -.56, -.56, -45, .98); return e.mais(LO(.10, .76, .05), LO(.76, .10, .05))
@icone('defesa-total', 'Defesa Total', 'Água')
def _(): s = leva(escudo(.72), 0, 0); return E(cont(s, W * 1.1), cont(fora(s, -.11), W * .6), LO(0, .04, .13, 1.8), par([arco(0, 0, .92, -44, 44, W * 1.5, a=.4, b=.4)]), LO(0, .90, .06), LO(0, -.90, .06))
