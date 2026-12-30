"""Segunda mão nas magias (0.45.0, pedido do dono: no nível das habilidades). Mesmo símbolo já aprovado de cada uma, redesenhado maior e simétrico,
   com faces, miolo cheio na cor viva e losangos de acento. Vence a versão de magias.py (é importado depois dela)."""
from pecas import *
from magias import magia, nuvem, floco, cristal, seta, rochedo, feixe, garra
LO = lambda x, y, r=.055, k=1.7: losango(x, y, r, r * k)
def cheio(e, g, w=W * .6, vao=.05): """Contorno com o miolo cheio separado por um vão."""; return e.mais(cont(g, w), fora(g, -(w + vao)))
def halo(): """Moldura das magias de Aprimorar: anel partido e duas plumas que sobem de um losango."""; return une(par(une(arco(0, .02, .88, 2, 62, W * 1.25, a=.3, b=.5), pincel([(.13, -.80), (.46, -.74), (.70, -.52), (.80, -.20)], .105, .25, .6), pincel([(.20, -.92), (.56, -.86), (.80, -.66)], .06, .3, .6))), losango(0, -.80, .075, .13), LO(0, .90, .05))
# ---------------- Aprimorar: o objeto cresce e ganha faces
@magia('aprimorar-forca', 'Aprimorar Força', 'Trevas')
def _(): p = punho(); e = E(halo(), leva(p[1].buffer(.008), 0, .16, 0, .80)); return e
@magia('aprimorar-constituicao', 'Aprimorar Constituição', 'Trevas')
def _():
    c = leva(coracao(), 0, .12, 0, .84); e = E(halo(), cont(c, W)); x = une(box(-.27, .09, .27, .25), box(-.08, -.10, .08, .44)); e.mais(x); e.tinta(c, .9); return e
@magia('aprimorar-destreza', 'Aprimorar Destreza', 'Trevas')
def _():
    b = bota(); a = asa(); e = E(halo()); e.poe(leva(b[0], .10, .10, 0, .80), leva(b[1].buffer(.008), .10, .10, 0, .80), .03); s = leva(esp(a[0]), -.05, .20, 2, .74); e.poe(s, leva(esp(asa(W * .95)[1]), -.05, .20, 2, .74), .03); return e
@magia('aprimorar-inteligencia', 'Aprimorar Inteligência', 'Trevas')
def _():
    e = E(halo(), leva(livro()[1].buffer(.006), 0, -.18, 0, .78)); s = estrela(0, .42, .36, 4, .28, 0, .44); e.mais(cont(s, W * .8), estrela(0, .42, .15, 4, .3, 0, .20), par(estrela(.42, .44, .12))); return e
@magia('aprimorar-sabedoria', 'Aprimorar Sabedoria', 'Trevas')
def _():
    o = olho(0, .06, .70, True); e = E(halo(), o[1].buffer(.004)); e.tinta(o[0], .8); e.mais([pincel([(math.cos(a) * .54, .08 + math.sin(a) * .46), (math.cos(a) * r, .08 + math.sin(a) * r)], .085, .15, .9, False) for a, r in ((math.radians(q), z) for q, z in ((40, .72), (65, .74), (90, .78), (115, .74), (140, .72)))]); e.mais([pincel([(math.cos(a) * .50, .04 + math.sin(a) * .42), (math.cos(a) * .64, .04 + math.sin(a) * .58)], .07, .15, .9, False) for a in np.radians((-60, -90, -120))]); return e
@magia('aprimorar-carisma', 'Aprimorar Carisma', 'Trevas')
def _():
    c = meia([(0, .74), (.20, .22), (.40, .52), (.70, .62), (.56, -.10), (0, -.20)]); b = meia([(0, -.24), (.555, -.14), (.52, -.36), (0, -.46)]); e = E(halo(), cont(c, W), cont(b, W * .85)); e.tinta(c, .8); e.mais(losango(0, .16, .10, .19), par(losango(.32, .14, .06, .12)), losango(0, -.35, .05, .055), par(losango(.28, -.31, .04, .045))); return e
# ---------------- Água
@magia('cacos-de-gelo', 'Cacos de Gelo', 'Água')
def _():
    e = E()
    for x, y, L, l, g in ((-.46, .50, 1.10, .32, 196), (.46, .50, 1.10, .32, 164), (0, .86, 1.66, .44, 180)):
        q = pol([(-l * .30, .02), (-l * .5, L * .30), (0, L), (l * .5, L * .30), (l * .22, -.03), (0, .05)]); t = une(cont(q, W * .92), tra([(-l * .5, L * .30), (-l * .05, L * .38), (l * .5, L * .30)], [(-l * .05, L * .38), (0, .05)], w=W * .6), pol([(l * .02, L * .44), (l * .30, L * .39), (l * .03, L * .84)])); e.poe(leva(q, x, y, g), leva(t, x, y, g), .04)
    e.mais(par(floco(.72, -.56, .19, W * .6)), par(pincel([(.40, .92), (.36, .66)], .06, .7, .1)), par(LO(.74, .64, .055)), par(LO(.42, -.84, .045))); return e
@magia('chao-escorregadio', 'Chão Escorregadio', 'Água')
def _():
    b = bota(); e = E(leva(b[1].buffer(.006), .10, .34, 16, .80)); e.mais([pincel(q, w, .7, .15) for q, w in (([(-.90, .62), (-.64, .66), (-.38, .58)], .08), ([(-.92, .30), (-.62, .36), (-.34, .26)], .095), ([(-.80, .0), (-.58, .06), (-.36, .02)], .075))])
    g = pol([(-.92, -.52), (-.62, -.26), (.66, -.26), (.92, -.52), (.52, -.90), (-.52, -.90)]); m = [(-.30, -.52), (.30, -.52)]; e.poe(g, une(cont(g, W * .9), tra([(-.92, -.52), m[0], m[1], (.92, -.52)], [(-.62, -.26), m[0], (-.52, -.90)], [(.66, -.26), m[1], (.52, -.90)], w=W * .6), pol([(-.16, -.34), (.16, -.34), (.06, -.44), (-.24, -.44)])), .04); return e
@magia('nevoa-congelante', 'Névoa Congelante', 'Água')
def _():
    n = nuvem([(-.52, .34, .26), (-.20, .56, .30), (.22, .54, .33), (.56, .32, .26), (.06, .30, .32)]); e = E(cont(n, W)); e.tinta(n, .9); e.mais(voluta([(-.50, .30), (-.24, .26), (.0, .24)] + espiral(.16, .44, .20, -80, 1, 1.0), .085))
    for x, L, l in ((-.58, .42, .16), (-.30, .74, .20), (.0, .86, .25), (.30, .74, .20), (.58, .42, .16)): q = pol([(-l / 2, 0), (0, -L), (l / 2, 0), (0, .06)]); e.mais(leva(une(cont(q, W * .78), pol([(l * .10, -.02), (l * .02, -L * .72), (l * .34, -.0)])), x, .02 - (abs(x) < .1) * .06))
    e.mais(par(floco(.46, -.70, .19, W * .56)), par(LO(.82, -.36, .045))); return e
@magia('nuvem-de-neblina', 'Nuvem de Neblina', 'Água')
def _():
    n = nuvem([(-.62, .22, .24), (-.32, .46, .30), (.14, .54, .36), (.54, .30, .28), (.0, .20, .30), (.76, .14, .13)]); e = E(cont(n, W)); e.tinta(n, 1.1); e.mais(voluta([(-.60, .16), (-.30, .12), (.04, .16)] + espiral(.18, .42, .22, -80, 1, 1.0), .09))
    e.mais(voluta([(-.90, -.22), (-.40, -.12), (.10, -.24), (.46, -.26)] + espiral(.66, -.10, .17, -80, 1, .9), .10), voluta([(.86, -.46), (.40, -.38), (-.10, -.48), (-.44, -.50)] + espiral(-.64, -.36, .15, -100, -1, .9), .09), pincel([(-.58, -.76), (-.10, -.68), (.30, -.74), (.62, -.68)], .085, .6, .5)); e.mais(LO(-.76, -.76, .05), LO(.80, -.70, .05)); return e
# ---------------- Fogo
@magia('explosao-ignea', 'Explosão Ígnea', 'Fogo')
def _():
    e = E(); F = [(0, -.26, .80, 0, 1), (-.24, -.30, .70, 34, 1), (.24, -.30, .70, -34, -1), (-.32, -.44, .52, 68, 1), (.32, -.44, .52, -68, -1)]; g = une([chama(*q) for q in F]); c = disco(0, -.42, .32); e.mais(g); e.poe(c, une(cont(c, W * .95), estrela(0, -.42, .24)), .05)
    e.mais(par(pincel([(.30, -.82), (.58, -.80), (.86, -.70)], .075, .2, .6)), losango(0, -.88, .06, .07), par(lasca(.82, .52, .12, 50, .6)), par(LO(.56, .84, .05))); return e
# ---------------- Terra
@magia('arremessar-rocha', 'Arremessar Rocha', 'Terra')
def _():
    g, t = rochedo(.26, .26, .60); e = E(t.buffer(.004)); e.tinta(g, 1.1); e.mais([pincel([a, b], w, .85, .06, False) for a, b, w in (((-.92, -.30), (-.36, .06), .10), ((-.90, -.90), (-.20, -.20), .15), ((-.30, -.92), (.06, -.36), .10))]); e.mais(pedra(-.62, -.02, .10, 1, W * .7), pedra(-.02, -.64, .10, 2, W * .7), LO(-.72, .44, .05), LO(.44, -.72, .05)); return e
@magia('casca-rochosa', 'Casca Rochosa', 'Terra')
def _():
    m = leva(mao(), 0, .04, 0, 1.0); e = E(leva(mao_traco(W * 1.05), 0, .04)); d = m.intersection(pol([(-2, -2), (-.10, -2), (.02, -.62), (-.14, -.40), (.06, -.18), (-.06, .06), (.0, 2), (-2, 2)])); e.tinta(d, 2.0)
    e.mais(une([pincel(q, W * .74, 0, .15, False) for q in ([(-.02, .80), (-.06, .30), (.06, .10), (-.06, -.02), (.06, -.18), (-.14, -.40), (.02, -.62), (-.08, -.90)], [(-.14, .22), (-.34, .16)], [(-.06, -.02), (-.30, -.06), (-.46, .02)], [(-.30, -.06), (-.34, -.28), (-.56, -.14)], [(-.34, -.28), (-.14, -.40)], [(-.30, -.60), (-.14, -.40)], [(-.38, .42), (-.24, .40)], [(-.34, -.28), (-.46, -.38)])]).intersection(m.buffer(-.01)))
    e.mais(pedra(-.74, .62, .13, 0, W * .75), pedra(-.86, -.26, .10, 1, W * .7), pedra(-.62, -.74, .11, 2, W * .7), LO(.76, .60, .055), LO(.80, -.40, .055)); return e
def fenda2(k):
    e = E(); g = pol([(-.20, .16), (-.02, -.06), (-.24, -.26), (.0, -.44), (-.16, -.62), (.02, -.92), (.10, -.66), (.26, -.46), (.06, -.26), (.28, -.06), (.20, .16)]); e.mais(g)
    for q in ([(-.92, .16), (-.40, .16), (-.22, -.06), (-.44, -.28), (-.20, -.46), (-.34, -.66), (-.62, -.60), (-.70, -.26), (-.92, -.14)], [(.92, .16), (.38, .16), (.48, -.06), (.24, -.26), (.44, -.46), (.28, -.62), (.58, -.64), (.70, -.28), (.92, -.14)]): z = pol(q); e.poe(z, cont(z, W * .85), .02); e.tinta(z, .9)
    P = ((0, .56, .24, 0), (-.46, .44, .13, 1), (.46, .44, .13, 2)) if k == 1 else ((-.24, .54, .23, 0), (.26, .60, .24, 2), (-.66, .44, .13, 1), (.68, .46, .13, 3))
    for x, y, r, i in P:
        if r > .2: s, t = rochedo(x, y, r); e.mais(cont(s, W * .8), tra([(x - r, y + .02), (x - .02, y + .05), (x + r * .72, y + r * .70)], [(x - .02, y + .05), (x + .03, y - r)], w=W * .6).intersection(s)); e.tinta(s, 1.0)
        else: e.mais(pedra(x, y, r, i, W * .72))
    e.mais(par(LO(.24 if k == 1 else .56, .84, .045))); 
    if k == 2: e.mais(LO(0, .88, .05), LO(0, .34, .045))
    return e
@magia('fissura-i', 'Fissura I', 'Terra', 'I')
def _(): return fenda2(1)
@magia('fissura-ii', 'Fissura II', 'Terra', 'II')
def _(): return fenda2(2)
# ---------------- Ar
@magia('passos-leves', 'Passos Leves', 'Ar')
def _():
    a, n = V(-.66, -.78), V(math.cos(math.radians(50)), math.sin(math.radians(50))); m = V(-n[1], n[0]); L = 2.02; T = np.linspace(0, 1, 40); H_ = lambda t: a + n * L * t + m * (.10 * np.sin(np.pi * t)); b = [H_(t) + m * .30 * np.sin(np.pi * ((t - .20) / .80) ** .82) ** .8 if t > .2 else H_(t) for t in T]; c = [H_(t) - m * .26 * np.sin(np.pi * ((t - .20) / .80) ** .9) ** .8 if t > .2 else H_(t) for t in T]; g = pol(b + c[::-1])
    cor = [pol([H_(t), H_(t + .05) + s * m * .5, H_(t + .075) + s * m * .5, H_(t + .012)]) for t, s in ((.40, 1), (.62, 1), (.34, -1), (.55, -1))]; g = g.difference(une(cor)); e = E(cont(g, W * .85), pincel([H_(t) for t in np.linspace(0, .93, 24)], .075, .12, .8)); e.tinta(g, .8); e.mais([reta(H_(t) + s * m * .03, H_(t + .12) + s * m * .19, W * .5, 0, .6) for t in (.30, .44, .58, .70, .80) for s in (1, -1)])
    e.mais(voluta([(-.20, -.80), (.14, -.70), (.40, -.76)] + espiral(.60, -.56, .20, -80, 1, 1.0), .095), voluta([(-.10, -.46), (.20, -.38), (.40, -.42), (.62, -.24), (.78, -.10)], .08), LO(-.62, .30, .06), LO(-.34, .66, .06), LO(-.78, -.06, .045)); return e
@magia('retorno', 'Retorno', 'Ar')
def _():
    e = E(); [e.mais(pincel(elipse(0, 0, .80, .80, q, q + 128, 70), .13, .55, 0, False), seta(math.cos(math.radians(q + 132)) * .80, math.sin(math.radians(q + 132)) * .80, .20, q + 132)) for q in (118, 298)]; e.arma(machado(1.44, .50, False), .37, -.58, 34, 1.0, .04); return e
# ---------------- Eletricidade
@magia('golpe-veloz', 'Golpe Veloz', 'Eletricidade')
def _():
    e = E(); o = (-.66, -.74); a = espada(2.06, .19, .34, .34); L = [leva(disco(0, 0, 1).difference(disco(-.30, 0, 1.04)), x, y, 44, r) for x, y, r in ((-.02, -.02, .90), (-.30, -.30, .74))]; e.mais(L[0], cont(L[1], W * .8)); e.arma(a, *o, -42, 1.0, .045)
    e.mais(zigue([(-.56, .90), (-.78, .50), (-.60, .52), (-.80, .10)], .15), zigue([(.10, -.44), (-.10, -.68), (.06, -.68), (-.14, -.94)], .12), LO(-.36, .30, .05), LO(.80, -.76, .055)); return e
# ---------------- Trevas
@magia('ataque-guiado', 'Ataque Guiado', 'Trevas')
def _():
    e = E(anel(0, 0, .58, W * .95), anel(0, 0, .34, W * .7)); e.mais([gira(pol([(-.06, .92), (0, .98), (.06, .92), (.028, .46), (-.028, .46)]), q) for q in (0, 90, 180, 270)]); e.arma(adaga(1.90, .27, .32, .34), -.70, -.70, -45, 1.0, .05); e.mais(LO(-.64, .64, .06), LO(.66, -.66, .06)); return e
@magia('passo-nebuloso', 'Passo Nebuloso', 'Trevas')
def _():
    b = bota(); n = nuvem([(-.66, -.56, .20), (-.36, -.44, .25), (.04, -.50, .25), (.42, -.44, .25), (.72, -.58, .18), (0, -.64, .22), (-.40, -.66, .16), (.44, -.66, .16)]); e = E(leva(b[1].buffer(.006), .16, .26, 0, .84)); e.poe(n, cont(n, W), .035); e.tinta(n, 1.2); e.mais(voluta([(-.60, -.62), (-.40, -.64)] + espiral(-.30, -.46, .16, -100, 1, .9), .07), voluta([(.10, -.66), (.30, -.66)] + espiral(.42, -.48, .16, -100, 1, .9), .07))
    e.mais(pincel([(-.92, .66), (-.62, .72), (-.28, .64)], .085, .7, .1), pincel([(-.94, .32), (-.62, .38), (-.30, .28)], .10, .7, .1), pincel([(-.88, -.02), (-.62, .04), (-.36, -.02)], .08, .7, .1), LO(.66, .62, .07), LO(.80, .26, .05)); return e
def vortice(x, y, rx, ry, g=0): """Portal em pé: aro grosso, aro fino e redemoinho cheio."""; k = lambda q: leva(q, x, y, g); b = [scale(gira(pincel([(.10, 0), (.34, .14), (.46, .42), (.40, .66)], .20, .5, .7), z), rx / .86, ry / .86, origin=(0, 0)) for z in (0, 90, 180, 270)]; return k(disco(0, 0, rx, ry)), k(une(cont(disco(0, 0, rx, ry), W), b, scale(losango(0, 0, .07, .11), 1, 1)))
@magia('portal', 'Portal', 'Trevas')
def _():
    e = E(); s, t = vortice(0, .02, .56, .78); e.mais(t); e.tinta(s, 1.0); e.mais(par(une([pol([V(math.cos(a - .10) * .66, .02 + math.sin(a - .10) * .88), V(math.cos(a) * .92, .02 + math.sin(a) * (1.06 if abs(q) < 60 else .98)), V(math.cos(a + .10) * .66, .02 + math.sin(a + .10) * .88)]) for a, q in ((math.radians(q), q) for q in (-46, -23, 0, 23, 46))]))); e.mais(par(LO(.44, .84, .05)), par(LO(.44, -.80, .05))); return e
@magia('troca-de-portais', 'Troca de Portais', 'Trevas')
def _():
    e = E()
    for s in (1, -1): a, t = vortice(s * .50, 0, .35, .52); e.mais(t); e.tinta(a, 1.0)
    e.mais(pincel(elipse(0, .40, .60, .44, 160, 40, 50), .12, .5, 0, False), seta(.51, .64, .20, -140), pincel(elipse(0, -.40, .60, .44, -20, -140, 50), .12, .5, 0, False), seta(-.51, -.64, .20, 40), LO(0, .10, .07), LO(0, -.18, .045), LO(0, .36, .045)); return e
def redir2(k):
    e = E(); s, t = vortice(-.14, -.06, .42, .60, 0); e.mais(t.difference(leva(disco(0, 0, .28, .42), -.14, -.06))); e.mais(leva(cont(disco(0, 0, .24, .38), W * .6), -.14, -.06)); e.tinta(s, 1.0)
    f = flecha(.96, .26, penas=4); e.arma(f, .80, .78, 132, 1.0, .04)
    for g, L in (((133, .92),) if k == 1 else ((133, .96), (92, .74), (174, .84))): h = une(box(-.036, .0, .036, L - .22), pol([(0, L), (.19, L - .34), (0, L - .23), (-.19, L - .34)])); z = leva(h, -.14, -.06, g); e.poe(z, z, .04)
    e.mais(pincel(elipse(-.14, .0, .62, .82, 66, 150, 40), .09, .3, .6, False), LO(.62, .06, .06), LO(.46, -.30, .045)); return e
@magia('redirecionar-ataque-i', 'Redirecionar Ataque I', 'Trevas', 'I')
def _(): return redir2(1)
@magia('redirecionar-ataque-ii', 'Redirecionar Ataque II', 'Trevas', 'II')
def _(): return redir2(2)
def orbe(e, x, y, r, g, L, caudas=((0, 1.0, .17), (.80, .80, .12), (-.80, .80, .12))):
    """Disparo de energia: esfera de aro grosso com o olho em losango e a cauda que se abre em três."""
    d = V(math.cos(math.radians(g)), math.sin(math.radians(g))); n = V(-d[1], d[0]); c = V(x, y); e.mais([pincel([c + d * r * .9 + n * r * k * .8, c + d * L * .55 + n * r * k * 1.15, c + d * L * q + n * r * k * .85], w * r / .30, .05, .8) for k, q, w in caudas])
    s = disco(x, y, r); e.poe(s, une(cont(s, W * .95), estrela(x, y, r * .66, 4, .34)), .045); return e
@magia('taqat-thenebris-i', 'Taqat Thenebris I', 'Trevas', 'I')
def _():
    e = orbe(E(), -.34, -.34, .42, 45, 1.62); e.mais([gira(pol([(-.34 - .05, -.34 + .50), (-.34, -.34 + .66), (-.34 + .05, -.34 + .50)]), q, (-.34, -.34)) for q in (72, 108, 144, 180)]); e.mais(LO(-.50, .52, .065), LO(.46, -.40, .055), LO(-.10, .74, .045)); return e
@magia('taqat-thenebris-ii', 'Taqat Thenebris II', 'Trevas', 'II')
def _():
    e = E(); u = ((0, 1.0, .19),); orbe(e, -.62, .30, .22, 45, .84, u); orbe(e, .22, -.62, .22, 45, .80, u); orbe(e, -.36, -.36, .36, 45, 1.60); e.mais(LO(-.80, -.02, .045), LO(-.10, -.80, .045)); return e
@magia('transmutacao-bestial-i', 'Transmutação Bestial I', 'Trevas', 'I')
def _():
    e = E(); pa = meia(np.vstack([[(0, .02)], curva([(0, .02), (.22, -.04), (.42, -.26), (.48, -.52), (.30, -.72), (0, -.62)], 40)])); e.mais(cont(pa, W)); e.tinta(pa, 1.6); e.mais(par(pincel([(.12, -.16), (.26, -.30), (.28, -.48)], .05, .3, .5)))
    for x, y, g, r in ((-.60, -.04, 30, .90), (-.23, .26, 9, 1.05), (.23, .26, -9, 1.05), (.60, -.04, -30, .90)):
        d = disco(0, 0, .155, .20); u = pol(np.vstack([curva([(-.085, .15), (-.075, .36), (.02, .60)], 16), curva([(.02, .60), (.10, .36), (.085, .15)], 16), [(0, .22)]])); e.mais(leva(une(cont(d, W * .82), disco(0, -.01, .055, .085), u.difference(fora(d, .03))), x, y, g, r))
    return e
@magia('confundir-mente', 'Confundir Mente', 'Trevas')
def _():
    o = olho(0, 0, .82); e = E(cont(o[0], W)); e.tinta(o[0], .9); c = disco(0, .02, .36); e.poe(c, une(cont(c, W * .7), pincel(espiral(0, .02, .25, 30, 1, 1.9, 50, .06), .075, .15, .3)), .02); e.mais(par(voluta([(.10, .58), (.36, .62)] + espiral(.62, .66, .20, -140, 1, 1.0), .085)), par(voluta([(.10, -.54), (.36, -.58)] + espiral(.62, -.62, .20, 140, -1, 1.0), .085)), LO(0, .76, .075), LO(0, -.72, .075)); return e
# ---------------- Livro de 30/12/2026
@magia('duplicatas-de-sombra', 'Duplicatas de Sombra', 'Trevas')
def _():
    c = capuz(); e = E(); L = une(leva(c[0], -.44, .06, 0, .70), leva(c[0], .44, .06, 0, .70)); t = une(leva(c[1], -.44, .06, 0, .70), leva(c[1], .44, .06, 0, .70)); e.mais(t.difference(une([box(-1, y, 1, y + .035) for y in np.arange(-.9, 1, .13)]))); e.tinta(L, .7); e.poe(leva(c[0], 0, -.10, 0, .92), leva(c[1].buffer(.006), 0, -.10, 0, .92), .05); e.tinta(leva(c[0], 0, -.10, 0, .92), 1.1); e.mais(par(LO(.84, .66)), LO(0, .88, .045), par(pincel([(.30, -.88), (.60, -.84), (.90, -.66)], .075, .3, .6))); e.g = {c: scale(g, .93, .93, origin=(0, 0)) for c, g in e.g.items()}; e.t = [(scale(g, .93, .93, origin=(0, 0)), a, c) for g, a, c in e.t]; return e
@magia('sombra-guia', 'Sombra Guia', 'Trevas')
def _():
    e = E(); o = olho(0, -.02, .50, True); e.poe(o[0], o[1].buffer(.006), .03); e.tinta(o[0], 1.0); n = leva(pol([(0, .30), (.17, 0), (.05, .05), (0, -.10), (-.05, .05), (-.17, 0)]), 0, 0); e.mais([leva(n, math.cos(a) * r, math.sin(a) * r - .02, math.degrees(a) - 90, k) for a, r, k in ((math.radians(90), .58, 1.0), (math.radians(270), .52, .7))]); e.mais(par(pincel(elipse(0, -.02, .74, .74, 14, 70, 50), .10, .6, .2, False)), par(pincel(elipse(0, -.02, .74, .74, -74, -18, 50), .085, .3, .7, False)), par(LO(.80, -.02, .06)), par(LO(.62, .72, .045))); return e
