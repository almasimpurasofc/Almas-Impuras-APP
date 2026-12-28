"""Os dez temas da referência do dono, desenhados com as nossas peças."""
from emblema import *
@icone('p-lamina-fogo', 'Lâmina de Fogo', 'Fogo')
def _():
    e = E(); a = espada(1.92, .17, .34, .36); e.arma(a, -.62, -.70, -42)
    u, n = V(.669, .743), V(-.743, .669); o = V(-.62, -.70)
    for t, d, L, g in ((.66, .17, .36, -4), (.98, .16, .42, -10), (1.34, .16, .44, -18)): p = o + u * t + n * d; e.mais(lingua(*p, L, g))
    for t, d, L, g in ((1.42, -.20, .20, 52), (1.02, -.22, .20, 48), (1.72, .24, .10, 48)): p = o + u * t + n * d; e.mais(lasca(*p, L, g, .55))
    return e
@icone('p-flecha', 'Flecha Gélida', 'Água')
def _():
    e = E(); f = flecha(2.22, .24, penas=4)
    for g in (0, 60, 180, 240, 300 - 180 + 0, 300):
        if g in (120,): pass
        b = une(reta((0, .06), (0, .50), W * .74), [reta((0, .34 + 0 * s), (s * .20, .52), W * .62, 0, .8) for s in (1, -1)], cont(losango(0, .66, .095, .19), W * .74)); e.mais(gira(b, g))
    s, t = leva(f[0], -.80, -.78, -45.7), leva(f[1], -.80, -.78, -45.7); e.poe(s, t, .035); return e
@icone('p-escudo', 'Escudo Pétreo', 'Terra')
def _():
    s = leva(escudo(.90), 0, .02, 0, 1, None); s = scale(s, .92, 1, origin=(0, 0)); d = fora(s, -.13); e = E(cont(s, W * 1.05)); e.tinta(d, .9)
    R = [[(-.62, .50), (-.36, .56), (-.02, .70), (.12, .60)], [(.12, .60), (.04, .30), (.16, .24), (.30, .02), (.48, -.02)], [(.04, .30), (-.30, .22), (-.38, -.02), (-.60, -.08)], [(.30, .02), (.18, -.20), (-.26, -.30), (-.34, -.50)], [(.18, -.20), (.26, -.42), (.10, -.56), (.04, -.78)], [(.26, .60), (.40, .52), (.60, .50)], [(-.62, .50), (-.60, .22)]]
    e.mais(une([pincel(q, W * .82, 0 if i in (1, 2, 3, 4) else .3, .35 if i in (1, 2, 3, 4) else .3, False) for i, q in enumerate(R)]).intersection(fora(s, -.09)))
    for x, y, r, q, a in ((-.82, -.28, .11, .17, 14), (-.90, .06, .05, .085, 0), (-.62, -.66, .04, .06, 0), (.82, -.44, .11, .17, -20), (.92, -.10, .055, .085, -14)): e.mais(cont(pol([(math.cos(z) * r * 1.02 + x, math.sin(z) * q + y) for z in np.radians(np.array([10, 75, 140, 200, 262, 320]) + a)]), W * .62))
    return e
@icone('p-golpe', 'Golpe Elétrico', 'Eletricidade')
def _():
    e = E(); e.arma(espada(2.26, .16, .30, .36), .72, .80, 137); z = zigue([(-.72, .82), (-.06, .16), (-.34, -.04), (.34, -.30), (.10, -.44), (.70, -.86)], .22, [.9, .9, .9, .8]); e.poe(z, z, .035); e.mais([zigue([(.10, .84), (-.06, .64), (.04, .62), (-.18, .44)], .06), zigue([(-.52, .28), (-.72, .04), (-.58, .06), (-.76, -.20)], .08)]); return e
@icone('p-vento', 'Lufada de Vento', 'Ar')
def _():
    f1, f2 = folha(.50, .36, .46, 48), folha(.10, -.46, .44, 12)
    return E(voluta([(-.86, .16), (-.62, .32), (-.30, .32), (.0, .28)] + espiral(.14, .54, .27, -80, 1), .100), voluta([(-.86, -.06), (-.60, .08), (-.30, .06), (.10, -.12), (.40, -.20)] + espiral(.58, .06, .27, -86, 1), .110), voluta([(-.86, -.34), (-.66, -.20), (-.44, -.20)] + espiral(-.32, -.50, .29, 78, -1), .096), f1[1], f2[1])
@icone('p-sangue', 'Absorção Sanguínea', 'Sangue')
def _():
    e = E(leva(mao_traco(W * .86), 0, -.12, 0, 1.0)); g = gota(0, -.40, .20, 0, 1.35); e.poe(g, une(cont(g, W * .7), arco(0, -.43, .10, -80, -10, W * .4)), .02); [e.mais(cont(gota(x, y, .080, a, 1.7), W * .52)) for x, y, a in ((0, .80, 0), (-.44, .74, 24), (.46, .74, -24))]; return e
@icone('p-espelho', 'Espelho Negro', 'Trevas')
def _():
    o = disco(0, .16, .50, .60); e = E(anel(0, .16, .50, W * .70, .60), anel(0, .16, .41, W * .50, .51)); e.corta(losango(0, .76, .10, .20), .0).mais(cont(losango(0, .76, .095, .19), W * .66)); [e.mais(cont(estrela(s * .62, .18, .16, 4, .30, 0, .16), W * .55)) for s in (1, -1)]
    pe = pol(np.vstack([curva([(-.10, -.44), (-.09, -.58), (-.30, -.80)], 20), curva([(-.30, -.80), (0, -.76), (.30, -.80)], 12), curva([(.30, -.80), (.09, -.58), (.10, -.44)], 20)])); e.poe(pe, cont(pe, W * .66), .0); e.poe(losango(0, -.44, .075, .10), cont(losango(0, -.44, .075, .10), W * .5), 0)
    e.mais(par(pol(np.vstack([curva([(.06, .16), (.16, .20), (.28, .32)], 12), curva([(.28, .32), (.24, .16), (.14, .13), (.06, .16)], 14)])))); e.mais([risco(.14, -.04, .52, 46, W * .36), risco(.10, -.12, .34, 46, W * .30), risco(.24, -.02, .24, 46, W * .3)]); return e
@icone('p-equinocio', 'Equinócio', 'Luz')
def _():
    c = V(-.08, 0); e = E(); m = box(-2, -2, -.12, 2); r = [pol([c + V(math.cos(a - .17), math.sin(a - .17)) * .56, c + V(math.cos(a), math.sin(a)) * .94, c + V(math.cos(a + .17), math.sin(a + .17)) * .56]) for a in np.radians((97, 122, 151, 180, 209, 238, 263))]; e.mais([cont(z.intersection(m), W * .62) for z in r]); e.mais(anel(*c, .46, W * .7).intersection(m)); e.mais(arco(*c, .36, 92, 268, W * .45, None, .0, .0).intersection(m))
    d = pol(np.vstack([elipse(-.04, 0, .66, .66, -90, 90, 70)])); l = d.difference(disco(-.22, 0, .70, .62)); e.mais(cont(d, W * .7)); e.mais(l); e.mais(estrela(.24, 0, .22, 4, .2, 0, .26)); return e
@icone('p-laminas', 'Dança das Lâminas', 'Terra')
def _():
    e = E(); a = adaga(1.52, .25, .27, .28)
    e.arma(a, .02, .84, 180); b = adaga(1.22, .22, .24, .24); e.arma(b, -.66, .52, 180 + 24); e.arma(b, .70, .52, 180 - 24)
    s = [arco(0, -.56, .84, 150, 262, W * 1.5, .26, .3, .7), arco(.02, -.56, .84, -96, 38, W * 1.6, .27, .75, .3), arco(-.04, -.42, .90, 112, 150, W * .9, .27, .8, .5), arco(.1, -.62, .62, 280, 330, W * .9, .24, .6, .8)]; e.mais(une(s).difference(fora(une(leva(a[0], .02, .84, 180), leva(b[0], -.66, .52, 204), leva(b[0], .70, .52, 156)), .035))); return e
@icone('p-cervo', 'Invocar Espírito da Natureza', 'Natureza')
def _():
    g = pol([(.10, .02), (.24, .14), (.40, .26), (.62, .28), (.80, .42), (.80, .72), (.72, .44), (.56, .37), (.58, .60), (.66, .74), (.54, .92), (.53, .74), (.36, .56), (.52, .62), (.49, .36), (.36, .33), (.33, .56), (.26, .40), (.28, .30), (.12, .14)]); o = pol([(.16, -.04), (.40, .12), (.70, .16), (.50, -.06), (.22, -.12)]); f = pol(np.vstack([[(.26, -.12), (.32, -.30), (.17, -.48), (.13, -.74), (0, -.88)], [(0, -.76), (.08, -.68), (.10, -.46), (.10, -.28), (.17, -.18)]]))
    f = une(pol([(.25, -.13), (.31, -.32), (.18, -.50), (.14, -.75), (0, -.90), (0, -.82), (.09, -.71), (.13, -.49), (.24, -.32), (.19, -.16)]), pol([(.21, -.14), (.24, -.15), (.13, -.50), (.095, -.50), (.12, -.30)]), pol([(0, -.72), (.07, -.67), (0, -.79)]))
    e = E(par(g), par(cont(o, W * .72)), par(f), cont(losango(0, .0, .075, .15), W * .6)); a = folha(-.34, -.86, .56, 122, .28); e.mais([a[1], esp(a[1])]); return e
