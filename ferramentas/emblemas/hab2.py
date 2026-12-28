"""Emblemas das habilidades: Guardião, Guerreiro, Monge, Paladino, Samurai, talentos e raça."""
from pecas import *
def halo(x, y, r, w=W * .8): return anel(x, y, r, w, r * .34)
# ---------------- Guardião e Guerreiro
@icone('resiliencia', 'Resiliência', 'Terra')
def _():
    c = leva(coracao(), 0, .04, 0, 1.06); e = E(cont(c, W)); e.tinta(c, .8); L = [[(0, .44), (-.24, .20), (0, -.10), (.24, .20), (0, .44)], [(-.24, .20), (-.72, .22)], [(.24, .20), (.72, .22)], [(0, -.10), (0, -.78)], [(-.24, .20), (-.44, .68)], [(.24, .20), (.44, .68)], [(0, -.10), (-.46, -.26)], [(0, -.10), (.46, -.26)]]; e.mais(tra(*L, w=W * .66).intersection(c)); e.mais(par(pedra(.84, -.46, .09, 1)), par(pedra(.62, -.72, .06, 2))); return e
@icone('postura-defensiva', 'Postura Defensiva', 'Terra')
def _():
    e = E(); l = lanca(1.86, .30); e.arma(l, -.62, -.90, -33); e.arma(l, .62, -.90, 33); s = scale(leva(escudo(.74), 0, -.06), .92, 1, origin=(0, 0)); i = fora(s, -.13); e.poe(s, une(cont(s, W), cont(i, W * .5), reta((0, .50), (0, -.64), W * .7), reta((-.52, .12), (.52, .12), W * .7), losango(0, .12, .10, .15)), .04); e.mais(par(pedra(.72, -.72, .09, 1))); return e
@icone('guarda-fechada', 'Guarda Fechada', 'Água')
def _():
    e = E(); a = espada(2.16, .15, .30, .34); e.arma(a, -.74, -.80, -43); e.arma(a, .74, -.80, 43); d = disco(0, .0, .50); e.poe(d, une(cont(d, W), anel(0, 0, .37, W * .5), estrela(0, 0, .27, 4, .30, 45), anel(0, 0, .10, W * .5), [disco(math.cos(q) * .435, math.sin(q) * .435, .022) for q in np.radians(np.arange(8) * 45 + 22)]), .04); return e
@icone('treino-com-armadura', 'Treino com Armadura', 'Luz')
def _():
    p = meia([(0, .40), (.14, .44), (.24, .66), (.40, .58), (.46, .20), (.42, -.14), (.32, -.34), (0, -.40)]); o = pol([(.46, .66), (.66, .64), (.86, .44), (.88, .14), (.70, .06), (.54, .22)]); f = [meia([(0, -.44 - k), (.33 + k * .5, -.38 - k), (.38 + k * .5, -.52 - k), (0, -.60 - k)]) for k in (0, .19)]; e = E(cont(p, W * .9), par(cont(o, W * .8)), [cont(q, W * .7) for q in f]); e.mais(reta((0, .36), (0, -.34), W * .6), par(pincel([(.02, .06), (.20, .02), (.40, .12)], W * .7, 0, .3)), par(tra([(.60, .46), (.80, .32)], w=W * .55)), par(tra([(.0, -.12), (.18, -.20), (.36, -.20)], w=W * .5, b=.4))); return e
@icone('talento-marcial', 'Talento Marcial', 'Fogo')
def _():
    e = E(); e.arma(machado(1.96, .46, False), -.64, -.80, -38); e.arma(espada(2.10, .17, .31, .34), .70, -.80, 41); return e
@icone('estrategista', 'Estrategista', 'Luz')
def _():
    c = pol([(-.26, -.42), (-.20, -.10), (.02, .12), (-.02, .20), (-.20, .10), (-.36, .02), (-.52, .10), (-.56, .24), (-.40, .44), (-.26, .62), (-.12, .68), (-.10, .88), (.04, .74), (.26, .62), (.44, .36), (.50, .02), (.42, -.42)]); e = E(cont(c, W * .95), pol([(-.22, .44), (-.10, .52), (-.12, .40)]), pol([(-.46, .20), (-.38, .22), (-.42, .14)])); e.mais(tra([(.08, .60), (.28, .36), (.34, .04), (.28, -.36)], w=W * .7, a=.2, b=.3), [tra([(x, y), (x + .17, y + .06)], w=W * .6, b=.5) for x, y in ((.18, .50), (.28, .28), (.31, .04))]); b = [pol([(-.40, -.46), (.54, -.46), (.60, -.60), (-.46, -.60)]), pol([(-.56, -.64), (.70, -.64), (.74, -.86), (-.60, -.86)])]; e = E(leva(une(e.g[None], cont(b[0], W * .75), cont(b[1], W * .85)), -.06, 0)); return e
@icone('especializacao-marcial', 'Especialização Marcial', 'Fogo')
def _():
    e = E(); e.arma(espada(1.80, .19, .32, .32), 0, -.90, 0); L = [folha(math.cos(a) * .66, math.sin(a) * .66 - .06, .30, math.degrees(a) + 90 - 16 * s, .28, w=W * .5, cabo=.0)[1] for a in np.radians((-46, -24, -2, 20, 42)) for s in ((1, -1) if 0 else (1,))]; r = pincel(elipse(0, -.06, .66, .66, -70, 58, 50), W * .7, .1, .3, False); r = r.difference(fora(espada(1.80, .19, .32, .32)[0], .03)); e.mais(par(une(r, L)), par(estrela(.30, .66, .10))); return e
@icone('resposta-tatica', 'Resposta Tática', 'Água')
def _():
    e = E(); e.arma(espada(1.84, .17, .31, .32), .0, -.92, 0); a = pincel(elipse(0, .06, .66, .60, 200, 338, 60), .085, .5, 0, False); p = leva(pol([(0, .22), (-.16, -.04), (0, .02), (.16, -.04)]), .62, -.10, -16); q = gira(une(a, p), 0, (0, .06)); e2 = une(q, gira(q, 180, (0, .06))); s = espada(1.84, .17, .31, .32)[0]; e.mais(e2.difference(fora(leva(s, 0, -.92), .036))); return e
@icone('impulso-decisivo', 'Impulso Decisivo', 'Luz')
def _():
    e = E(); l = lanca(1.80, .46, haste=.075); s = leva(l[0], 0, -.88); q = par(une([pincel([(.10 + k * .06, .34 - k * .36), (.34 + k * .08, .10 - k * .36), (.50 + k * .12, -.34 - k * .24)], .10 - k * .012, .12, .75) for k in (0, 1, 2)])); e.mais(q.difference(fora(s, .034)), par(une(estrela(.52, .52, .14), estrela(.80, .16, .10)))); e.arma(l, 0, -.88); return e
@icone('egide', 'Égide', 'Água')
def _():
    e = E(anel(0, 0, .56, W), anel(0, 0, .43, W * .55)); m = une(estrela(0, 0, .40, 8, .46, 22.5)); e.mais(cont(m, W * .6), olho(0, 0, .17)[0]); e.mais([pincel(elipse(0, 0, r, r, a - q, a + q, 40), w, .35, .35, False) for r, w, q in ((.70, W * 1.1, 31), (.84, W * .95, 22), (.96, W * .8, 13)) for a in (45, 135, 225, 315)]); return e
@icone('impacto-elemental', 'Impacto Elemental', 'Fogo')
def _():
    p = punho(); e = E(leva(p[1], 0, -.22, 0, .82)); f = [(0, .24, .52, 0, 1), (-.30, .16, .46, 10, 1), (.30, .16, .46, -10, -1), (-.54, -.12, .42, 22, 1), (.54, -.12, .42, -22, -1)]; s = leva(p[0], 0, -.22, 0, .82); ff = une([chama(x, y, L, a, k) for x, y, L, a, k in f]).difference(fora(s, .034)); e.mais(ff); return e
@icone('lamina-arcana', 'Lâmina Arcana', 'Trevas')
def _():
    L, l = 1.86, .30; e = E(); bl = pol([(-l / 2, .50), (-l / 2, 1.42), (0, L), (l / 2, 1.42), (l / 2, .50), (0, .42)]); g = par(pol([(0, .28), (.16, .30), (.40, .18), (.36, .40), (.20, .44), (0, .36)])); c = pol([(-.045, .0), (.045, .0), (.055, .26), (-.055, .26)]); p = losango(0, -.02, .09, .12); s = une(bl, g, c, p); t = une(cont(bl, W * .85), cont(g, W * .7), cont(c, W * .5), cont(p, W * .7), [runa(k, 0, y, .080, W * .56) for k, y in (('raio', .68), ('fogo', .96), ('terra', 1.24))]); s, t = leva(s, 0, .04, 0, .94), leva(t, 0, .04, 0, .94); e.poe(leva(s, 0, -.90), leva(t, 0, -.90)); a = [pincel(elipse(0, 0, .80, .22, 200, 520, 90), .07, .3, .3, False)]; k = leva(a, 0, -.02, 24); q = leva(s, 0, -.90); e.mais(k.difference(fora(q, .034))); e.mais(estrela(-.62, .62, .14), estrela(.66, -.62, .13), estrela(.50, .74, .08)); return e
@icone('asas-demoniacas', 'Asas Demoníacas', 'Trevas')
def _():
    m = morcego(); e = E(par(leva(m[1], .14, -.12, 0, .92))); c = caveira(); ch = pol(np.vstack([curva([(.18, .36), (.40, .52), (.30, .92)], 20), curva([(.30, .92), (.56, .56), (.36, .20)], 20)])); s = une(leva(c[0], 0, -.26, 0, .60), par(leva(ch, 0, -.16, 0, .74))); e.poe(s, une(leva(une(cont(c[0], W * 1.2), c[1]), 0, -.26, 0, .60), par(cont(leva(ch, 0, -.16, 0, .74).difference(fora(leva(c[0], 0, -.26, 0, .60), .02)), W * .62))), .036); return e
# ---------------- Monge
@icone('artista-marcial', 'Artista Marcial', 'Fogo')
def _():
    p = punho(); e = E(leva(p[1], 0, .06, 0, .92)); b = leva(box(-.42, -.80, .42, -.62), 0, .06, 0, .92); e.poe(b, une(cont(b, W * .8)), .02); f = [pincel([(.36, -.60), (.62, -.66), (.80, -.86)], .10, 0, .3), pincel([(.34, -.58), (.66, -.46), (.90, -.58)], .09, 0, .3)]; e.mais(une(f).difference(fora(b, .02))); e.mais([pincel(elipse(0, .08, r, r, a, b_, 30), W, .3, .3, False) for r, a, b_ in ((.74, 28, 74), (.74, 106, 152), (.88, 38, 64), (.88, 116, 142))]); return e
@icone('prever', 'Prever', 'Ar')
def _():
    e = E(leva(mao_traco(W * .88), .05, -.02, 0, .98)); o = olho(.05, -.36, .26); e.poe(o[0], une(cont(o[0], W * .6), disco(.05, -.355, .075)), .02); e.mais([pincel(elipse(.05, .1, .80, .80, a, b, 30), W * .9, .3, .3, False) for a, b in ((20, 46), (134, 156))], pincel(elipse(.05, .1, .94, .94, 26, 42, 30), W * .8, .3, .3, False)); return e
@icone('mente-paciente', 'Mente Paciente', 'Luz')
def _():
    e = E(anel(0, .34, .42, W * .8), estrela(0, .34, .26, 4, .26, 0, .34)); P = [leva(gota(0, 0, .30, 0, 1.6), x, y, a, k) for x, y, a, k in ((.60, -.58, -66, .86), (-.60, -.58, 66, .86), (.32, -.42, -34, .96), (-.32, -.42, 34, .96), (0, -.34, 0, 1.08))]; [e.poe(q, cont(q, W * .80), .024) for q in P]; e.mais(par(pincel([(.10, -.84), (.46, -.88), (.80, -.78)], W * .9, .2, .5))); return e
# ---------------- Paladino
@icone('arma-abencoada', 'Arma Abençoada', 'Luz')
def _(): e = E(); s = espada(1.80, .19, .32, .32); e.arma(s, 0, -.92); r = une(raios(0, .20, .50, .80, 12, W * .95, None, 15), arco(0, .20, .40, 12, 78, W * .9), arco(0, .20, .40, 102, 168, W * .9), arco(0, .20, .40, -60, -20, W * .9), arco(0, .20, .40, 200, 240, W * .9)); e.mais(r.difference(fora(leva(s[0], 0, -.92), .05))); return e
@icone('servir-divindade', 'Servir Divindade', 'Luz')
def _():
    c = meia(np.vstack([[(0, .16), (.40, .16)], curva([(.40, .16), (.38, -.16), (.10, -.36)], 24), [(.07, -.56), (.34, -.80), (.34, -.90), (0, -.90)]])); e = E(cont(c, W * .95), tra([(-.38, .02), (.38, .02)], w=W * .6), tra([(-.28, -.78), (.28, -.78)], w=W * .55)); n = losango(0, -.46, .10, .07); e.poe(n, n, .0); e.mais(cont(losango(0, -.14, .08, .12), W * .5)); d = disco(0, .46, .20); e.mais(cont(d, W * .85), cruz(.12, .02)[0], raios(0, .46, .28, .52, 14, W * .85, (235, 305), 0)); e.mais(par(pincel([(.56, -.0), (.64, -.26), (.54, -.50)], W * .9, .4, .4))); return e
@icone('divindades-maiores', 'Divindades Maiores', 'Luz')
def _():
    e = E(anel(0, 0, .30, W * .85), estrela(0, 0, .20)); T = [pol([(math.cos(a - .20) * .38, math.sin(a - .20) * .38), (math.cos(a) * .66, math.sin(a) * .66), (math.cos(a + .20) * .38, math.sin(a + .20) * .38)]) for a in np.radians(np.arange(6) * 60 + 60)]; e.mais([cont(t, W * .6) for t in T])
    for k, a in zip(('luz', 'fogo', 'agua', 'raio', 'ar', 'terra'), np.radians(90 + np.arange(6) * 60)): x, y = math.cos(a) * .74, math.sin(a) * .74; e.mais(anel(x, y, .155, W * .66), runa(k, x, y, .080, W * .46))
    return e
@icone('magia-divina', 'Magia Divina', 'Luz')
def _(): c = cruz(.62); e = E(c[1], [arco(0, 0, .74, a + 14, a + 76, W * 1.0, None, .3, .3) for a in (0, 90, 180, 270)], [estrela(math.cos(a) * .52, math.sin(a) * .52, .13) for a in np.radians((45, 135, 225, 315))], [losango(math.cos(a) * .84, math.sin(a) * .84, .05, .09, math.degrees(a) + 90) for a in np.radians((0, 90, 180, 270))]); return e
@icone('indulgencia-e-julgamento', 'Indulgência e Julgamento', 'Luz')
def _():
    e = E(); s = espada(1.80, .15, .001 + .02, .18); b = pol([(-.74, .52), (-.40, .50), (0, .60), (.40, .50), (.74, .52), (.40, .62), (0, .74), (-.40, .62)]); a = espada(1.80, .16, .20, .22); e.arma(a, 0, .92, 180); e.poe(b, cont(b, W * .7), .02)
    for x in (-.64, .64): e.mais(tra([(x, .48), (x - .25, -.06)], [(x, .48), (x + .25, -.06)], w=W * .5)); d = pol(np.vstack([elipse(x, -.08, .31, .25, 180, 360, 40)])); e.mais(cont(d, W * .8))
    e.mais(gota(-.64, .10, .075, 0, 1.7), chama(.64, -.02, .20, 0)); return e
@icone('habilidade-divina', 'Habilidade Divina', 'Luz')
def _():
    e = E(leva(mao_traco(W * .88), .04, -.10, 0, .92)); s = estrela(.04, -.38, .24, 4, .30, 0, .28); e.poe(s, une(cont(s, W * .6), losango(.04, -.38, .05, .07)), .02); e.mais(raios(.04, .0, .76, .98, 11, W * .95, (205, 335), 8)); return e
@icone('cura-acelerada', 'Cura Acelerada (Aqua)', 'Água')
def _():
    g = gota(0, -.12, .52, 0, 1.75); e = E(cont(g, W * .95)); c = une(box(-.20, -.27, .20, -.13), box(-.07, -.40, .07, .0)); e.mais(cont(une(box(-.24, -.29, .24, -.09), box(-.10, -.43, .10, .05)), W * .7)); e.mais(par(pincel([(.44, .62), (.62, .42), (.80, .10), (.80, -.22)], .075, .4, .3)), par(pincel([(.60, .74), (.80, .52), (.94, .26)], .055, .4, .3)), arco(0, -.14, .40, -70, -14, W * .7), par(pincel([(.18, -.82), (.50, -.76), (.76, -.54)], .07, .3, .4))); return e
@icone('arma-flamejante', 'Arma Flamejante (Ignis)', 'Fogo')
def _():
    e = E(); a = espada(1.84, .19, .32, .32); s = leva(a[0], 0, -.92); F = par(une(lingua(.24, -.38, .62, -4, -1), lingua(.24, .16, .52, 4, -1), lingua(.56, -.34, .42, -14, -1))); e.mais(F.difference(fora(s, .036))); e.arma(a, 0, -.92, 0, 1.0, .030); return e
@icone('escudo-rochoso', 'Escudo Rochoso (Tharion)', 'Terra')
def _():
    d = pol([(math.cos(a) * .72, math.sin(a) * .72) for a in np.radians(np.arange(8) * 45 + 22.5)]); i = leva(d, 0, 0, 0, .74); e = E(cont(d, W * .95), cont(i, W * .6)); e.tinta(i, .8); e.mais([gira(reta((.52, 0), (.68, 0), W * .6), a) for a in np.arange(8) * 45]); m = pol([(-.46, -.28), (-.18, .16), (-.08, .04), (.10, .34), (.46, -.28)]); e.mais(cont(m, W * .7), tra([(.10, .30), (.02, .06), (.12, -.06), (.04, -.24)], w=W * .55, b=.5)); e.mais([pedra(x, y, r, k) for x, y, r, k in ((-.84, -.62, .11, 1), (.86, -.58, .09, 2), (.78, .72, .07, 3), (-.80, .70, .08, 4), (-.60, -.88, .055, 2))]); return e
@icone('inferioridade', 'Inferioridade (Thenebris)', 'Trevas')
def _():
    c = pol([(-.74, .46), (-.44, .12), (-.30, .56), (-.02, .14), (.02, .74), (.26, .16), (.46, .56), (.52, .12), (.78, .44), (.60, -.26), (-.56, -.26)]); r = [(-.06, 1), (.06, .30), (-.06, .08), (.08, -.10), (-.02, -.40)]; cut = pincel(r, .10, 0, 0, False); l = c.intersection(pol(r + [(-2, -1), (-2, 1)])).difference(cut); d = c.intersection(pol(r + [(2, -1), (2, 1)])).difference(cut); e = E(leva(cont(l, W * .85), -.05, .14, 9), leva(cont(d, W * .85), .06, .08, -11)); e.mais([pincel([(x, -.24 + .0 * x), (x + .02, -.52), (x - .01, y)], .085, 0, .8) for x, y in ((-.42, -.70), (-.16, -.92), (.14, -.78), (.40, -.88))]); e.mais(par(estrela(.80, -.30, .10))); return e
@icone('precisao-eletrica', 'Precisão Elétrica (Tonitrus)', 'Eletricidade')
def _():
    from hab1 import alvo
    e = E(alvo(0, 0, .62, W * .9)); z = zigue([(.60, .90), (-.10, .16), (.20, .06), (-.24, -.24), (.04, -.30), (-.52, -.92)], .20, [.95, .95, .9, .8]); e.poe(z, z, .040); e.mais(par(zigue([(.56, -.30), (.72, -.52), (.66, -.54), (.84, -.80)], .07))); return e
@icone('passos-do-vento', 'Passos do Vento (Tyfã)', 'Ar')
def _():
    b = bota(); e = E(leva(b[1], .20, -.16, 0, .96)); a = asa(); s, t = leva(esp(a[0]), .0, .06, 8, .86), leva(esp(a[1]), .0, .06, 8, .86); e.poe(s, t, .03); e.mais(pincel([(-.90, -.56), (-.56, -.48), (-.26, -.56)], .07, .5, .3), pincel([(-.70, -.84), (.0, -.80), (.80, -.86)], .075, .5, .4)); return e
@icone('arma-consagrada', 'Arma Consagrada', 'Luz')
def _():
    e = E(); e.arma(espada(1.62, .17, .26, .30), 0, .74, 180); a = asa(); s = leva(espada(1.62, .17, .26, .30)[0], 0, .74, 180); q = par(leva(a[1], .13, .08, -8, .84)); e.mais(q.difference(fora(s, .03))); h = halo(0, .82, .26, W * .75); e.poe(h, h, .02); e.mais(par(pincel([(.20, -.76), (.44, -.68), (.60, -.54)], W, .3, .5))); return e
@icone('canalizacao-divina', 'Canalização Divina', 'Luz')
def _():
    e = E(); t = pol([(0, .92), (.42, .26), (-.42, .26)]); e.mais(cont(t, W * .85), olho(0, .46, .17)[1]); e.mais([pincel([(x * .5, .16), (x, y)], w, 0, 0, False, pico=.85) for x, y, w in ((0, -.62, .15), (-.30, -.50, .10), (.30, -.50, .10), (-.60, -.34, .08), (.60, -.34, .08))]); e.mais(pincel(elipse(0, -.70, .62, .17, 150, 390, 60), .075, .3, .3, False)); e.mais(par(raios(.0, .56, .54, .84, 3, W * .8, None, 0).intersection(box(0, .4, 2, 2)))); e.mais(par(estrela(.72, .70, .11))); return e
# ---------------- Samurai
@icone('daisho', 'Daishō', 'Sangue')
def _(): e = E(anel(0, .04, .60, W * .85)); e.kata(.66, -.80, 40, 2.16, .038); e.kata(-.58, -.74, -38, 1.66, .038); return e
@icone('kiai', 'Kiai', 'Fogo')
def _():
    m = meia([(0, .72), (.26, .68), (.52, .46), (.60, .10), (.52, -.34), (.30, -.76), (0, -.88)]); o = pol([(.09, .16), (.18, .34), (.44, .42), (.40, .18), (.22, .10)]); b = meia([(0, -.10), (.26, -.04), (.34, -.26), (.24, -.56), (0, -.62)]); d = une(par([pol([(x - .055, -.07 + x * .06), (x + .055, -.07 + x * .08), (x, y)]) for x, y in ((.06, -.20), (.20, -.30))]), par([pol([(x - .05, -.60 + x * .2), (x + .05, -.60 + x * .3), (x, y)]) for x, y in ((.16, -.36),)])); ch = pol(np.vstack([curva([(.20, .74), (.32, .80), (.52, .84), (.60, 1.0)], 16), curva([(.60, 1.0), (.74, .78), (.62, .58), (.40, .52)], 16)])); e = E(cont(m, W * .95), par(o), cont(b, W * .75), d.intersection(b), par(cont(ch.difference(fora(m, .02)), W * .65)), meia([(0, .10), (.07, .0), (0, .04)]), par(tra([(.05, .44), (.12, .60)], [(.44, -.02), (.40, -.24), (.32, -.42)], w=W * .7, a=.3, b=.4))); e.mais(par(une(arco(0, -.2, .78, -26, 26, W * 1.05), arco(0, -.2, .93, -18, 18, W * .95)))); return e
@icone('shukaku-no-kokoro', 'Shūkaku no Kokoro', 'Luz')
def _():
    e = E(); e.kata(-.74, -.78, -44, 2.16); s = sakura(.12, .14, .44, 8); e.poe(s[0], s[1], .036); e.mais([leva(meia([(0, 0), (.45, .5), (.34, 1.0), (0, .84)]), x, y, a, .15) for x, y, a in ((-.70, .52, 30), (.72, -.34, -120), (.42, -.78, 70), (-.36, .82, -60))]); return e
@icone('sento-no-kata', 'Sentō no Kata', 'Trevas')
def _(): return E(kabuto()[1])
@icone('kata-tigre', 'Kata do Tigre', 'Fogo')
def _():
    t = tigre(); e = E(); e.kata(-.78, -.92, -41, 2.38); e.kata(.78, -.92, 41, 2.38); e.poe(leva(t[0], 0, -.02, 0, .72), leva(t[1], 0, -.02, 0, .72), .04); return e
@icone('kata-falcao', 'Kata do Falcão', 'Ar')
def _():
    f = falcao(); e = E(); e.kata(-.94, -.66, -90, 1.88); e.poe(leva(f[0], -.02, .22, 0, .80), leva(f[1], -.02, .22, 0, .80), .034); return e
@icone('kata-tartaruga', 'Kata da Tartaruga', 'Terra')
def _():
    t = tartaruga(); e = E(); e.kata(-.72, -.90, -40, 2.20); e.kata(.72, -.90, 40, 2.20); e.poe(leva(t[0], 0, .02, 0, .84), leva(t[1], 0, .02, 0, .84), .036); return e
@icone('ketto', 'Kettō', 'Sangue')
def _():
    e = E(anel(0, .30, .46, W * .85)); e.tinta(disco(0, .30, .46), 1.2); e.kata(-.70, -.90, -34, 2.10, .038); e.kata(.70, -.90, 34, 2.10, .038); q = estrela(0, .13, .20, 8, .4, 0); e.poe(q, q, .03); return e
@icone('kamae-no-waza', 'Kamae no Waza', 'Água')
def _():
    e = E(pincel(elipse(0, 0, .74, .74, 112, 424, 120), .15, .10, .75, False)); e.kata(-.03, -.94, 0, 1.88, .040); return e
@icone('postura-do-fogo', 'Postura do Fogo', 'Fogo')
def _():
    e = E(); s = leva(katana(2.10)[0], -.62, -.86, -36); u, n = V(math.sin(math.radians(36)), math.cos(math.radians(36))), V(-math.cos(math.radians(36)), math.sin(math.radians(36))); o = V(-.62, -.86); F = [lingua(*(o + u * t + n * .15), L, -2 - i * 3) for i, (t, L) in enumerate(((.62, .40), (.94, .44), (1.26, .42)))]; e.mais(une(F).difference(fora(s, .03))); e.kata(-.62, -.86, -36, 2.10); e.mais([chama(x, -.86, L, 0) for x, L in ((.42, .56), (.76, .36), (.12, .28))]); return e
@icone('postura-do-vento', 'Postura do Vento', 'Ar')
def _():
    e = E(voluta([(-.92, .22), (-.50, .42), (.0, .40), (.36, .44)] + espiral(.50, .68, .22, -80, 1, 1.1), .09), voluta([(-.92, -.36), (-.40, -.24), (.20, -.34), (.52, -.40)] + espiral(.62, -.14, .25, -86, 1, 1.1), .10), voluta([(-.60, -.74), (-.20, -.66), (.20, -.72), (.44, -.78)], .075)); e.kata(-.44, -.92, -26, 2.02, .040); return e
@icone('postura-do-relampago', 'Postura do Relâmpago', 'Eletricidade')
def _():
    e = E(); e.kata(.68, -.82, 41, 2.20); z = zigue([(-.74, -.86), (-.14, -.20), (-.30, .02), (.26, .22), (.10, .40), (.76, .90)], .20, [.9, .9, .9, .8]); e.poe(z, z, .040); e.mais(zigue([(-.06, -.90), (.06, -.68), (-.04, -.65), (.12, -.44)], .07), zigue([(-.04, .92), (-.10, .70), (.0, .68), (-.12, .48)], .065)); return e
@icone('postura-da-agua', 'Postura da Água', 'Água')
def _():
    e = E(); o = onda(-.02, .0, .94); e.mais(o[1]); e.kata(.82, -.66, 58, 2.00, .042); e.mais(gota(.80, .62, .06, 0, 1.6), gota(.90, .36, .045, 0, 1.6), gota(-.62, .60, .05, 0, 1.6)); return e
@icone('postura-da-pedra', 'Postura da Pedra', 'Terra')
def _():
    e = E(); e.kata(0, .94, 180, 1.70); R = [pol(q) for q in ([(-.92, -.86), (-.84, -.52), (-.52, -.34), (-.30, -.62), (-.34, -.86)], [(.92, -.86), (.80, -.44), (.50, -.30), (.26, -.60), (.30, -.86)], [(-.38, -.90), (-.26, -.52), (.04, -.38), (.24, -.56), (.34, -.90)])]; [e.poe(q, cont(q, W * .8), .026) for q in R]; e.mais(tra([(-.52, -.38), (-.56, -.62), (-.46, -.80)], [(.50, -.34), (.58, -.60), (.50, -.80)], [(.04, -.42), (-.04, -.66), (.06, -.86)], w=W * .6, b=.4), [pedra(x, y, r, i) for i, (x, y, r) in enumerate(((-.62, .14, .10), (.62, .18, .11), (-.44, .52, .06), (.48, .58, .055)))]); return e
