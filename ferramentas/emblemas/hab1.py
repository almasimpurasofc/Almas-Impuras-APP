"""Emblemas das habilidades: Ladino, Bárbaro, Caçador, Gaia e Elementar."""
from pecas import *
def alvo(x=0, y=0, r=.6, w=W * .8, falha=True):
    """Mira: aro partido e quatro marcas."""
    g = anel(x, y, r, w); g = g.difference(une([gira(box(x - .07, y + r * .6, x + .07, y + r * 1.3), a, (x, y)) for a in (0, 90, 180, 270)])) if falha else g; return une(g, [gira(pol([(x - .045, y + r * 1.28), (x + .045, y + r * 1.28), (x, y + r * .72)]), a, (x, y)) for a in (0, 90, 180, 270)])
# ---------------- Ladino
@icone('ataque-furtivo', 'Ataque Furtivo', 'Trevas')
def _(): c = capuz(); e = E(leva(c[1], 0, .10, 0, .92)); e.arma(adaga(.90, .20, .26, .20), 0, -.06, 180, 1.0, .040); return e
@icone('acao-ardilosa', 'Ação Ardilosa', 'Trevas')
def _():
    e = E(); a = adaga(1.70, .24, .27, .30); e.arma(a, .56, .72, 142); v = [pincel([(-.84, .30), (-.50, .46), (-.10, .34), (.16, .02), (.50, -.12)] + espiral(.52, -.38, .27, 80, -1), .088, .5, .4, mi=.06), pincel([(-.60, -.80), (-.10, -.76), (.22, -.62)], .06, .7, .3), pincel([(-.86, .02), (-.62, .10), (-.42, .06)], .055, .6, .3)]
    s = leva(a[0], .56, .72, 142); e.mais(une(v[1:]).difference(fora(s, .035))); e.poe(v[0].intersection(box(-1, -1, 2, .9)), v[0], .034); return e
@icone('conhecimentos-do-submundo', 'Conhecimentos do Submundo', 'Trevas')
def _():
    s, t = caveira(); s, t = leva(s, 0, .36, 0, .62), leva(cont(caveira()[0], W * 1.2).union(une(t)), 0, .36, 0, .62); e = E(); h = une(box(-.045, -.86, .045, .02), box(.04, -.84, .30, -.74), box(.04, -.62, .22, -.52), pol([(.22, -.90), (.32, -.90), (.32, -.68), (.22, -.68)])); g = pol([(-.15, -.06), (.15, -.06), (.11, -.15), (-.11, -.15)])
    e.mais(cont(h, W * .62)); e.poe(g, cont(g, W * .62), .0); e.poe(s, t, .02); e.mais(par(une(arco(0, .30, .62, 18, 62, W * .8), arco(0, .30, .62, -40, -4, W * .8), cont(losango(.63, .40, .05, .10), W * .5)))); return e
@icone('instinto-assassino', 'Instinto Assassino', 'Sangue')
def _():
    e = E(leva(olho(0, 0, .86)[1], 0, .06)); g = cont(olho(0, .06, .86)[0], W * .9); e = E(g, anel(0, .08, .33, W * .7).intersection(olho(0, .06, .86)[0])); e.arma(adaga(1.62, .20, .24, .26), 0, .90, 180, 1.0, .034); e.mais(par(une(cont(gota(.44, -.56, .10, 0, 1.7), W * .55), gota(.64, -.30, .05, 0, 1.7)))); return e
@icone('estudar-alvo', 'Estudar Alvo', 'Veneno')
def _():
    c = V(-.14, .14); e = E(anel(*c, .60, W * 1.0), anel(*c, .50, W * .45)); u = V(.7071, -.7071); n = V(.7071, .7071); p = lambda a, b: tuple(c + u * a + n * b); h = pol([p(.62, .06), p(.76, .06), p(.80, .10), p(1.24, .10), p(1.24, -.10), p(.80, -.10), p(.76, -.06), p(.62, -.06)]); e.mais(cont(h.difference(fora(disco(*c, .60), .012)), W * .74), reta(p(.92, .06), p(.92, -.06), W * .6)); e.mais(olho(*c, .40, True)[1]); return e
@icone('aparar', 'Aparar', 'Luz')
def _():
    e = E(); e.arma(adaga(1.34, .19, .27, .28), .70, -.84, 40, 1.0); e.arma(espada(1.86, .15, .30, .34), -.72, -.80, -37, 1.0); s = estrela(.12, .40, .34, 8, .42, 10); e.poe(s, une(cont(s, W * .7)), .03); e.mais(raios(.12, .40, .42, .58, 8, W * .7, None, 32)); return e
# ---------------- Bárbaro
@icone('furia-incontrolavel', 'Fúria Incontrolável', 'Sangue')
def _(): u = urso(); e = E(u[1]); e.tinta(u[0], .5); return e
@icone('presa-jurada', 'Presa Jurada', 'Sangue')
def _():
    e = E(alvo(0, 0, .64, W * .8)); g = [pincel([(x + .34, .72 - abs(k) * .10), (x + .08, .10), (x - .30, -.74 + abs(k) * .12)], .17, 0, 0, pico=.45) for k, x in ((-1, -.30), (0, 0), (1, .30))]; e.poe(une(g), une(g), .040); return e
@icone('ataque-com-escudo', 'Ataque com Escudo', 'Fogo')
def _():
    s = leva(escudo(.74), -.16, -.02, -14); e = E(cont(s, W), cont(fora(s, -.13), W * .55)); e.mais(leva(cruz(.30)[1], -.16, .06, -14)); q = estrela(.60, .34, .34, 7, .40, 8); e.poe(q, cont(q, W * .74), .03); e.mais([risco(-.80, y, L, 6, W) for y, L in ((.40, .26), (.12, .34), (-.16, .26))], raios(.60, .34, .40, .54, 7, W * .7, (120, 250), 20)); return e
@icone('golpe-pesado', 'Golpe Pesado', 'Terra')
def _():
    e = E(); e.arma(martelo(1.55, .44, .42), -.70, .84, -139, 1.0); r = [[(.30, -.62), (.12, -.74), (.20, -.92)], [(.46, -.62), (.52, -.80), (.42, -.94)], [(.62, -.56), (.80, -.66), (.92, -.62)]]; e.mais(tra(*r, w=W * .9, b=.6)); e.mais(arco(-.40, .06, .98, 58, -6, W * 1.4, None, .6, .15), arco(-.40, .06, 1.14, 44, 10, W * .9, None, .6, .3)); e.mais([pedra(.88, -.36, .075, 1), pedra(.0, -.86, .065, 2), pedra(-.14, -.66, .045, 3)]); return e
@icone('ataque-poderoso', 'Ataque Poderoso', 'Fogo')
def _():
    e = E(); m = machado(1.76, .62, True); e.arma(m, 0, -.90, 0, 1.0); e.mais(par(une(lingua(.26, -.20, .52, -16, -1), lingua(.52, -.28, .34, -28, -1), lasca(.26, -.62, .13, 70, .5)))); return e
@icone('grito-de-guerra', 'Grito de Guerra', 'Fogo')
def _():
    c = curva([(-.90, .06), (-.62, -.36), (-.14, -.50), (.22, -.18), (.42, .30)], 60); t = np.linspace(0, 1, len(c)); d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]]; w = (.045 + .27 * t ** 1.7)[:, None]; h = pol(np.vstack([c + n * w, (c - n * w)[::-1]])); b = leva(disco(0, 0, .40, .115), .43, .33, -22); f = lambda k: reta(tuple(c[k] + n[k] * w[k]), tuple(c[k] - n[k] * w[k]), W * .75)
    e = E(cont(h, W * .9), f(12), f(17), f(38), f(43)); e.poe(b, une(cont(b, W * .85)), .0); p = pol([(-.98, .20), (-.80, .12), (-.86, -.02), (-1.0, .04)]); e.poe(p, p, .01); e.mais([leva(pincel(elipse(0, 0, r, r * .5, 52, 128, 30), W * 1.05, .3, .3, False), .52, .33 + k, -22) for r, k in ((.50, .10), (.66, .18), (.80, .27))]); return E(leva(e.g[None], -.02, -.10, 0, .86))
@icone('investida-aprimorada', 'Investida Aprimorada', 'Ar')
def _(): t = touro(); return E(leva(t[1], 0, -.04, 0, 1.0), par(une(pincel([(.44, -.84), (.50, -.56), (.44, -.32)], W * 1.0, .3, .6), pincel([(.64, -.70), (.68, -.48), (.62, -.30)], W * .9, .3, .6))))
# ---------------- Caçador
def arcoflecha(x=0, y=0, g=0, puxa=.34, e=1.0, L=1.62):
    a, em = arco_(.88, .40, W); c = tra([(.02, .84), (-puxa, 0), (.02, -.84)], w=W * .5); f = flecha(L, .20, penas=3); s, t = leva(f[0], -puxa - .06, 0, -90), leva(f[1], -puxa - .06, 0, -90); q = E(a, em); q.mais(c); q.poe(s, t, .026); return leva(q.g[None], x, y, g, e)
@icone('foco-de-caca', 'Foco de Caça', 'Vida')
def _():
    e = E(alvo(.02, 0, .62, W * .74)); l = lobo(); e.poe(leva(l[0], .02, .02, 0, .56), leva(lobo()[1], .02, .02, 0, .56).buffer(.004), .01); return e
@icone('municoes-runicas', 'Munições Rúnicas', 'Ar')
def _():
    e = E(); f = flecha(1.62, .24, penas=3)
    for g, x in ((26, -.18), (-26, .18), (0, 0)): e.arma(f, x, -.90, g, 1.0, .026)
    for k, x, y in (('raio', -.72, -.14), ('fogo', .72, -.14), ): e.mais(cont(losango(x, y, .16, .24), W * .56), runa(k, x, y, .095, W * .5))
    return e
@icone('tensionar', 'Tensionar', 'Fogo')
def _(): e = E(arcoflecha(-.02, 0, 45, .52, .98, 1.66)); e.mais([risco(x, y, L, 45, W * .9) for x, y, L in ((-.62, -.10, .28), (-.10, -.62, .28))]); e.mais([arco(-.02, 0, .78, a, b, W * .9) for a, b in ((8, 28), (62, 82))]); return e
@icone('disparo-preciso', 'Disparo Preciso', 'Luz')
def _():
    e = E(anel(-.12, -.12, .68, W * .95), anel(-.12, -.12, .44, W * .8), anel(-.12, -.12, .20, W * .8)); f = flecha(1.42, .22, penas=4); s, t = leva(f[0], .86, .86, 135), leva(f[1], .86, .86, 135); e.poe(s, t, .034); return e
@icone('disparo-desarmante', 'Disparo Desarmante', 'Fogo')
def _():
    e = E(); e.arma(espada(1.66, .17, .31, .32), .06, -.66, 22 - 48); f = flecha(1.86, .24, penas=4); p = V(.06, -.66) + V(math.sin(math.radians(26)), math.cos(math.radians(26))) * .92; g = 78; u = V(-math.sin(math.radians(g)), math.cos(math.radians(g))); o = p - u * 1.24; o = V(.94, -.30); g = 74; e.poe(leva(f[0], *o, g), leva(f[1], *o, g), .034); q = estrela(.22, -.12, .27, 8, .42, 6); e.poe(q, cont(q, W * .66), .024); e.mais(arco(.1, .1, .86, 96, 130, W * 1.1), arco(.1, .1, .72, 100, 124, W * .9), arco(.06, -.2, .80, 200, 232, W)); return e
@icone('disparo-rasteiro', 'Disparo Rasteiro', 'Terra')
def _():
    b = bota(); e = E(leva(b[1], -.02, .24, -8, .92)); f = flecha(1.80, .22, penas=4); e.poe(leva(f[0], -.90, -.42, -90 + 6), leva(f[1], -.90, -.42, -90 + 6), .036); e.mais(tra([(-.86, -.80), (-.46, -.72), (-.20, -.82), (.16, -.72), (.44, -.82), (.86, -.74)], w=W * .85, a=.2, b=.2), pedra(-.50, -.60, .055, 1), pedra(.30, -.58, .05, 3)); return e
@icone('disparo-arrastado', 'Disparo Arrastado', 'Vida')
def _():
    elo = cont(disco(0, 0, .085, .15), W * .8); lat = box(-.028, -.13, .028, .13); f = flecha(1.36, .30, penas=0); e = E(leva(f[1], -.18, -.18, -45), anel(-.24, -.24, .10, W * .9)); c = curva([(-.36, -.36), (-.60, -.62), (-.80, -.40), (-.66, -.06), (-.60, .24), (-.76, .52), (-.60, .84)], 200); s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    for i, q in enumerate(np.arange(.12, s[-1], .205)): k = int(np.searchsorted(s, q)); k = min(max(k, 1), len(c) - 2); d = c[k + 1] - c[k - 1]; e.mais(leva(elo if i % 2 == 0 else lat, *c[k], math.degrees(math.atan2(d[1], d[0])) - 90))
    e.mais(risco(.30, -.32, .50, 45, W), risco(.10, .56, .50, 45, W)); return e
@icone('reconhecimento', 'Reconhecimento', 'Luz')
def _():
    e = E(anel(0, 0, .66, W * .9), [gira(reta((0, .56), (0, .63), W * .8), a) for a in range(0, 360, 30)]); r = estrela(0, 0, .48, 4, .30, 45); e.mais(cont(r, W * .55)); R = une([gira(pol([(0, .92), (.115, .115), (0, 0), (-.115, .115)]), a) for a in (0, 90, 180, 270)]); e.poe(R, une(cont(R, W * .74), [gira(pol([(0, .88), (0, .02), (.105, .11)]), a) for a in (0, 90, 180, 270)]), .034); return e
@icone('vigilia', 'Vigília', 'Luz')
def _(): c = coruja(); l = lua(0, 0, .16, 0); e = E(leva(c[1], 0, -.02, 0, .98)); e.mais(estrela(-.78, .62, .12), estrela(.80, .40, .09), estrela(.76, -.66, .11), estrela(-.80, -.34, .08)); return e
@icone('preparo', 'Preparo', 'Vida')
def _():
    a = leva(meia([(0, .36), (.34, .36), (.34, .20), (.28, -.84), (0, -.92)]), 0, 0, -12); e = E(); f = flecha(1.0, .20, penas=0)
    for x, g, y in ((-.20, 14, -.10), (.0, -4, .02), (.24, -24, -.06)): p = [pol([(s * .03, z), (s * .15, z + .12), (s * .15, z + .26), (s * .03, z + .14)]) for z in (.28, .46) for s in (1, -1)]; h = box(-.024, .0, .024, .78); q = une(p, h); e.poe(leva(q, x, .22 + y, g), leva(q, x, .22 + y, g), .026)
    e.poe(a, une(cont(a, W * .95), leva(tra([(-.31, .20), (.31, .20)], [(-.28, -.62), (.28, -.62)], w=W * .7), 0, 0, -12)), .02); e.mais(leva(folha(0, -.44, .50, 90, .30)[1], 0, 0, -12)); return e
@icone('rastrear', 'Rastrear', 'Vida')
def _():
    p = une(meia([(0, .06), (.16, .04), (.30, -.14), (.50, -.36), (.50, -.60), (.36, -.74), (.16, -.66), (0, -.62)]), par(une(gota(.21, .40, .17, 0, 1.4), gota(.60, .08, .15, -20, 1.4)))); return E([leva(p, x, y, g, e) for x, y, g, e in ((-.42, -.40, -20, .56), (.42, .02, -20, .50), (-.20, .62, -20, .42))])
@icone('recuar', 'Recuar', 'Ar')
def _():
    b = bota(); e = E(leva(b[1], .22, -.06, 0, .92)); e.mais(voluta([(.90, -.76), (.40, -.74), (-.10, -.76), (-.46, -.74)] + espiral(-.54, -.44, .30, -88, -1, 1.1), .095)); e.mais(pincel([(-.06, .50), (-.40, .56), (-.78, .44)], .07, .1, .7), pincel([(-.14, .22), (-.42, .26), (-.72, .16)], .06, .1, .7)); return e
@icone('armadilheiro', 'Armadilheiro', 'Terra')
def _():
    a = armadilha(); return E(leva(a[1], 0, -.26, 0, .92), leva(une(espelha_dentes()), 0, 0)) if 0 else E(leva(a[1], 0, -.30, 0, .92), [cont(gira(une(pol([(x - .07, .42), (x + .07, .42), (x, .42 + .26)])), -x * 40, (0, -.2)), W * .5) for x in ()], une(cont(engrenagem(.0, .60, .27), W * .7), anel(0, .60, .10, W * .55)), engrenagem_(-.52, .52, .17), engrenagem_(.52, .52, .17))
def engrenagem(x, y, r, n=8): return leva(une(disco(0, 0, .76), [gira(pol([(-.20, .60), (.20, .60), (.14, 1.0), (-.14, 1.0)]), i * 360 / n) for i in range(n)]), x, y, 11, r)
def engrenagem_(x, y, r): return une(cont(engrenagem(x, y, r, 7), W * .6), disco(x, y, r * .26))
@icone('armadilha-de-caca', 'Armadilha de Caça', 'Terra')
def _():
    e = E(); o = []; D = []
    for s in (1, -1):
        q = np.vstack([elipse(.06, .04, .80, .74, -74, 82, 50), elipse(.06, .04, .62, .56, 82, -74, 50)]); o.append(leva(pol(q), 0, 0, 0) if s == 1 else esp(pol(q))); d = [pol([V(.06 + math.cos(a + .13) * .64, .04 + math.sin(a + .13) * .58), V(.06 + math.cos(a - .13) * .64, .04 + math.sin(a - .13) * .58), V(.06 + math.cos(a) * .26, .04 + math.sin(a) * .22)]) for a in np.radians((-54, -20, 14, 48, 76))]; D += [z if s == 1 else esp(z) for z in d]
    e.mais([cont(q, W * .8) for q in o], [cont(q, W * .55) for q in D]); b = pol([(-.62, -.76), (-.48, -.62), (.48, -.62), (.62, -.76), (.48, -.90), (-.48, -.90)]); e.poe(b, une(cont(b, W * .8), losango(0, -.76, .05, .06)), .02); return e
@icone('isca-elemental', 'Isca Elemental', 'Trevas')
def _():
    g = pincel([(.0, .90), (.0, .50), (.02, .10), (.10, -.42), (-.10, -.74), (-.44, -.66), (-.54, -.36)], .10, 0, .0); p = pol([(-.54, -.20), (-.40, -.44), (-.55, -.40), (-.68, -.46)]); c = pol([(.0, .40), (.26, .12), (.18, -.30), (.0, -.50), (-.18, -.30), (-.26, .12)]); e = E(g, p, anel(0, .84, .09, W * .7)); e.poe(c, une(cont(c, W * .8), tra([(-.24, .12), (0, .02), (.24, .12)], [(0, .02), (0, -.46)], w=W * .55)), .036); e.mais(estrela(.60, .44, .17), estrela(-.56, .30, .11), estrela(.54, -.26, .10), arco(0, 0, .78, -58, -14, W), arco(0, 0, .78, 118, 160, W)); return e
@icone('armadilha-de-graxa-alquimica', 'Armadilha de Graxa Alquímica', 'Fogo')
def _():
    f = pol([(-.14, .84), (.14, .84), (.10, .50), (.42, .06), (.34, -.26), (-.34, -.26), (-.42, .06), (-.10, .50)]); F, T = leva(f, -.28, .24, 38, .86), leva(une(cont(f, W * .95), box(-.19, .82, .19, .90), tra([(-.38, .12), (-.10, .20), (.12, .08), (.38, .14)], w=W * .7)), -.28, .24, 38, .86); e = E(); q = pol(curva([(-.86, -.66), (-.50, -.54), (-.10, -.60), (.36, -.50), (.86, -.64), (.52, -.86), (-.06, -.80), (-.52, -.88)], 90, True)); e.mais(cont(q, W * .8)); ch = [chama(.40, -.60, .62, 0), chama(.02, -.62, .36, 6, -1), chama(.72, -.62, .30, 0)]; [e.poe(z, z, .026) for z in ch[1:] + ch[:1]]; e.mais(T, gota(-.76, -.12, .055, 0, 1.7), gota(-.62, -.36, .045, 0, 1.7)); return e
@icone('armadilha-de-explosao-de-vento', 'Armadilha de Explosão de Vento', 'Ar')
def _(): return E(cont(disco(0, -.70, .66, .17), W * .74), cont(disco(0, -.70, .36, .075), W * .5), [pincel(elipse(x, y, r, r * .26, a, a + 310, 60), w, .30, .22, False) for x, y, r, a, w in ((.02, -.40, .20, 150, .07), (-.04, -.14, .33, 330, .08), (.06, .16, .47, 150, .09), (-.04, .50, .62, 330, .10))], pincel([(-.10, .66), (.16, .84), (.44, .82)], .07, .3, .6), [pedra(x, y, r, k, W * .55) for x, y, r, k in ((-.78, .06, .07, 1), (.80, -.10, .06, 2), (-.62, -.36, .05, 3))])
@icone('guardiao-do-refugio', 'Guardião do Refúgio', 'Fogo')
def _():
    e = E(tra([(-.86, .22), (0, .86), (.86, .22)], w=W * 1.15), tra([(-.66, .20), (0, .68), (.66, .20)], w=W * .6), par(tra([(.70, .22), (.70, -.86)], w=W * .9))); c = chama(.0, -.62, .76, 0); e.mais(cont(c, W * .80)); d = chama(.0, -.58, .38, 0); e.mais(d); L = une(gira(box(-.44, -.76, .44, -.67), 14, (0, -.72)), gira(box(-.44, -.76, .44, -.67), -14, (0, -.72))); e.poe(L, L, .02); return e
@icone('eximio-explorador', 'Exímio Explorador', 'Ar')
def _():
    m = pol([(-.92, -.42), (-.40, .30), (-.24, .10), (.16, .66), (.92, -.42)]); e = E(cont(m, W * .9), tra([(.16, .62), (.06, .30), (.18, .18), (.08, -.06), (.24, -.36)], [(-.40, .26), (-.46, .02), (-.36, -.10)], w=W * .7, b=.5)); e.mais(anel(-.62, .62, .17, W * .7), raios(-.62, .62, .22, .33, 8, W * .7)); e.mais(pincel([(-.10, -.94), (.26, -.80), (-.14, -.66), (.10, -.52)], .10, 0, .7), pincel([(-.60, -.62), (-.40, -.58)], W * .8, .4, .4), pincel([(.50, -.66), (.74, -.60)], W * .8, .4, .4)); return e
# ---------------- Gaia
@icone('ligacao-primordial', 'Ligação Primordial', 'Vida')
def _(): l = lobo(); e = E(leva(l[1], 0, .10, 0, .84)); e.mais(par(une(folha(.10, -.80, .56, 26, .26)[1])), losango(0, -.80, .05, .10)); return e
@icone('segredos-da-natureza', 'Segredos da Natureza', 'Vida')
def _():
    e = E(anel(0, .0, .86, W * .85)); t = une(pincel([(0, -.34), (.01, .10), (0, .30)], .13, 0, .3), par(une(pincel([(0, .0), (.18, .16), (.40, .20)], .075, 0, .6), pincel([(0, .16), (.12, .36), (.16, .56)], .07, 0, .6), pincel([(.0, -.26), (.12, -.44), (.34, -.50)], .08, 0, .7), pincel([(.02, -.30), (.05, -.56), (.0, -.72)], .06, 0, .7)))); e.mais(t); F = [(.42, .18, 8), (.30, .20, 58), (.17, .50, 40), (.02, .30, 90), (.30, .14, -34)]
    e.mais(par(une([folha(x, y, .27, a, .30, w=W * .62, cabo=.0)[1] for x, y, a in F]))); return e
@icone('segredo-espinhoso', 'Segredo Espinhoso', 'Vida')
def _():
    c = pincel(elipse(0, 0, .66, .66, -60, 262, 90), .085, .1, .25, False); e = E(c); 
    for i, a in enumerate(np.radians(np.arange(-44, 250, 26))): d = V(math.cos(a), math.sin(a)); k = V(-d[1], d[0]); s = 1 if i % 2 else -1; b = d * (.66 + s * .03); e.mais(pol([b + k * .06, b - k * .06, b + d * s * .20 + k * .07]))
    e.mais(folha(.36, -.58, .42, -22, .32)[1], folha(-.12, -.68, .40, 196, .32)[1]); r = [pol(elipse(0, .02, .30, .30)), ]; e.mais(cont(disco(0, .02, .32), W * .8), pincel(espiral(0, .02, .23, 200, 1, 1.5, 24, .12), W * .9, .1, .3), par(pincel([(.32, .04), (.20, -.16), (.02, -.26)], W * .6, .0, .4))); return e
@icone('segredo-perfumado', 'Segredo Perfumado', 'Criação')
def _():
    p = [leva(gota(0, 0, .30, 0, 1.5), x, y, a, e_) for x, y, a, e_ in ((.36, -.26, -58, .9), (-.36, -.26, 58, .9), (.21, -.12, -28, 1.0), (-.21, -.12, 28, 1.0), (0, -.06, 0, 1.12))]; e = E(); [e.poe(q, cont(q, W * .78), .022) for q in p]; b = meia([(0, -.50), (.20, -.46), (.10, -.62), (0, -.64)]); e.poe(b, b, .01); e.mais(pincel([(0, -.62), (.03, -.78), (0, -.92)], .07, 0, .2), par(folha(.04, -.80, .38, 16, .26)[1])); e.mais(pincel([(0, .92), (.09, .78), (-.05, .64), (.03, .48)], .06, .5, .3), par(pincel([(.46, .78)] + [(.52, .62), (.34, .50), (.42, .32), (.44, .22)], .06, .5, .3))); return e
@icone('segredo-viscoso', 'Segredo Viscoso', 'Veneno')
def _():
    g = pol(np.vstack([[(-.90, .84), (.90, .84)], curva([(.90, .84), (.84, .30), (.74, .02), (.64, .30), (.56, .46), (.44, .34), (.40, -.30), (.28, -.52), (.16, -.30), (.14, .20), (.02, .32), (-.10, .20), (-.14, -.02), (-.24, -.12), (-.34, -.02), (-.36, .30), (-.46, .40), (-.56, .10), (-.60, -.40), (-.70, -.56), (-.80, -.40), (-.84, .20), (-.90, .84)], 160)])); e = E(cont(g, W * .95)); e.mais(pincel([(-.72, .62), (-.74, .10), (-.72, -.28)], W * .8, .3, .4), pincel([(.26, .60), (.27, .10), (.27, -.26)], W * .8, .3, .4), pincel([(-.44, .68), (0, .62), (.16, .66)], W * .7, .4, .4)); e.mais(cont(gota(.28, -.78, .10, 0, 1.6), W * .55), gota(-.24, -.42, .075, 0, 1.6), cont(disco(.74, -.44, .11), W * .55), cont(disco(-.36, -.78, .08), W * .5)); e.tinta(g, .7); return e
@icone('segredo-frutifero', 'Segredo Frutífero', 'Vida')
def _():
    m = meia(np.vstack([curva([(0, .30), (.18, .42), (.46, .36), (.62, .04), (.52, -.42), (.26, -.78), (.10, -.80), (0, -.74)], 70)])); e = E(cont(m, W * .95)); i = meia(np.vstack([curva([(0, .06), (.16, .16), (.30, .04), (.26, -.28), (.10, -.50), (0, -.52)], 50)])); e.mais(cont(i, W * .6), par(leva(gota(0, 0, .085, 0, 1.6), .11, -.16, 12))); e.mais(pincel([(0, .30), (.02, .54), (.14, .74)], .075, 0, .1), folha(.08, .54, .56, 26, .30)[1], pincel([(-.44, .12), (-.46, -.12), (-.38, -.36)], W * .7, .4, .4)); return e
@icone('segredo-frondoso', 'Segredo Frondoso', 'Vida')
def _():
    e = E(); F = [(-.10, -.44, .92, 148), (.10, -.44, .92, 32), (0, -.40, 1.24, 90)]
    for x, y, L, a in F: s, t = folha(x, y, L, a, .27, w=W * .8, cabo=.0); e.poe(s, t, .034)
    e.mais(pincel([(0, -.42), (.02, -.66), (-.04, -.90)], .09, 0, .3), par(pincel(espiral(.34, -.62, .20, 110, -1, 1.1), .06, .2, .3))); return e
# ---------------- Elementar
@icone('magias-adicionais', 'Magias Adicionais', 'Trevas')
def _(): e = E(leva(livro()[1], 0, -.38, 0, .96)); s = estrela(0, .46, .34, 4, .28, 0, .42); e.mais(cont(s, W * .74), estrela(0, .46, .10), par(une(cont(estrela(.48, .24, .17, 4, .28), W * .5), estrela(.72, .62, .13), estrela(.34, .80, .07)))); return e
@icone('foco-elemental', 'Foco Elemental', 'Trevas')
def _():
    e = E(anel(0, .22, .54, W * .9), [gira(pincel(np.vstack([curva([(0, .22), (.10, .40), (.0, .62), (-.18, .66)], 30)]), .10, .1, .7, False), a, (0, .22)) for a in (0, 120, 240)], disco(0, .22, .055)); g = pol([(.16, -.80), (.46, -.60), (.60, -.26), (.60, .02), (.50, -.20), (.34, -.40), (.12, -.52), (0, -.54), (0, -.66)]); G_ = par(g); e.poe(G_, cont(G_, W * .72), .034); b = meia([(0, -.70), (.18, -.74), (.34, -.92), (0, -.92)]); e.poe(b, cont(b, W * .7), .015); return e
@icone('foco-expandido', 'Foco Expandido', 'Trevas')
def _():
    e = E(anel(0, 0, .66, W * .62)); P = [(math.cos(a) * .66, math.sin(a) * .66) for a in np.radians(90 + np.arange(6) * 60)]; e.mais([reta((0, 0), p, W * .5) for p in P]); e.poe(disco(0, 0, .30), une(anel(0, 0, .30, W * .8), estrela(0, 0, .19)), .02)
    for k, p in zip(('luz', 'fogo', 'agua', 'raio', 'ar', 'terra'), P): d = losango(*p, .20, .235); e.poe(d, une(cont(d, W * .66), runa(k, *p, .085, W * .46)), .022)
    return e
@icone('elemento-secundario', 'Elemento Secundário', 'Luz')
def _():
    e = E(); c = pol(np.vstack([elipse(0, 0, .80, .80, 90, 270, 60), elipse(0, -.40, .40, .40, -90, 90, 40), elipse(0, .40, .40, .40, 270, 90, 40)])); e.mais(anel(0, 0, .84, W * .9)); s = pincel(np.vstack([elipse(0, .40, .40, .40, 90, 270, 40), elipse(0, -.40, .40, .40, 90, -90, 40)]), W * .9, .0, .0, False); e.mais(s); e.mais(chama(.18, .02, .56, 0), 'Fogo'); g = gota(-.20, -.26, .20, 0, 1.6); e.mais(cont(g, W * .8), 'Água'); return e
@icone('surto-elemental', 'Surto Elemental', 'Eletricidade')
def _():
    c = pol([(0, .60), (.24, .28), (.20, -.30), (0, -.60), (-.20, -.30), (-.24, .28)]); e = E(cont(c, W * .85), tra([(-.22, .26), (0, .12), (.22, .26)], [(0, .12), (0, -.54)], w=W * .55)); z = [zigue([(.30, .20), (.52, .42), (.50, .22), (.86, .62)], .12), zigue([(.32, -.12), (.60, -.04), (.54, -.22), (.90, -.20)], .11), zigue([(.24, -.42), (.46, -.58), (.44, -.42), (.72, -.84)], .12)]; e.mais(par(une(z)), estrela(0, .82, .12), estrela(0, -.80, .11)); return e
@icone('estabilidade-arcana', 'Estabilidade Arcana', 'Água')
def _():
    h = une(box(-.05, -.60, .05, .42), box(-.32, .16, .32, .26)); a = meia(np.vstack([curva([(0, -.90), (.40, -.72), (.66, -.34), (.68, -.10)], 40), [(.84, -.24), (.68, .10), (.50, -.20), (.60, -.18)], curva([(.60, -.18), (.52, -.44), (.30, -.62), (0, -.72)], 30)])); e = E(cont(une(h, a), W * .74)); e.poe(disco(0, .60, .20), anel(0, .60, .20, W * .85), 0); e.mais(losango(0, .60, .05, .08), estrela(-.62, .52, .15), estrela(.62, .52, .15)); return e
@icone('dobrador-de-essencia', 'Dobrador de Essência', 'Trevas')
def _():
    e = E(); f = [gira(pincel(np.vstack([curva([(-.30, -.86), (-.10, -.44), (.30, -.10), (.34, .34), (.0, .54), (-.34, .34), (-.30, -.10), (.10, -.44), (.30, -.86)], 160)]), .10, .2, .2, False), 0)]; u = curva([(-.56, -.80), (-.20, -.48), (.26, -.16), (.44, .24), (.24, .60), (0, .70)], 60); a = pincel(u, .11, .35, .0, False); b = esp(a); e.mais(a); e.poe(b, b, .034); e.mais(a.intersection(box(-1, .2, 1, 1))); e.mais(cont(estrela(0, .20, .26, 4, .30, 0, .32), W * .7), estrela(0, .20, .08), par(une(estrela(.70, .56, .14), estrela(.66, -.36, .10)))); return e
@icone('dobra-acelerada', 'Dobra Acelerada', 'Ar')
def _():
    v = pol([(-.40, .72), (.40, .72), (.36, .40), (.06, .0), (.36, -.40), (.40, -.72), (-.40, -.72), (-.36, -.40), (-.06, .0), (-.36, .40)]); e = E(cont(v, W * .85), [box(-.52, y - .05, .52, y + .05) for y in (.80, -.80)], pol([(-.20, .38), (.20, .38), (0, .10)]), pol([(-.26, -.62), (.26, -.62), (0, -.34)]), gota(0, -.14, .03, 0, 2)); e = E(leva(e.g[None], .22, 0, -10, .94)); e.mais(voluta([(.02, .20), (-.30, .28), (-.62, .20)][::-1][:0] + [(-.92, .46), (-.60, .54), (-.30, .46)], .07), pincel([(-.94, .06), (-.62, .14), (-.18, .06)], .085, .6, .2), pincel([(-.88, -.34), (-.60, -.26), (-.34, -.32)], .07, .6, .2)); return e
@icone('dobra-estendida', 'Dobra Estendida', 'Trevas')
def _():
    e = E(); 
    for x, r in ((-.52, .26), (-.10, .42), (.40, .60)): e.mais(cont(disco(x, 0, r * .34, r), W * (.6 + r * .5)))
    b = une(pincel([(-.96, 0), (.0, 0), (.64, 0)], .085, .35, 0, False), pol([(.94, 0), (.58, .15), (.66, 0), (.58, -.15)])); e.poe(b, b, .034); e.mais([estrela(x, y, r) for x, y, r in ((-.62, .58, .12), (-.42, -.68, .10), (.84, .56, .10))]); return e
@icone('dobra-certeira', 'Dobra Certeira', 'Fogo')
def _(): e = E(alvo(0, 0, .66, W * .9)); c = chama(.02, -.44, .70, 0); e.poe(c, une(cont(c, W * .75), chama(.01, -.38, .32, 0)), .034); return e
@icone('dobra-eficiente', 'Dobra Eficiente', 'Criação')
def _():
    g = pol([(0, -.56), (-.44, .08), (-.24, .36), (.24, .36), (.44, .08)]); e = E(cont(g, W * .85), tra([(-.42, .08), (-.14, .02), (.14, .02), (.42, .08)], [(-.14, .02), (0, -.50), (.14, .02)], [(-.14, .02), (-.22, .33)], [(.14, .02), (.22, .33)], w=W * .5))
    for g_ in (0, 180): a = pincel(elipse(0, -.06, .78, .78, 20, 148, 60), .075, .5, 0, False); p = pol([(-.92, .20), (-.50, .30), (-.80, .54)]); p = leva(pol([(0, -.20), (-.15, .06), (.0, .02), (.15, .06)]), math.cos(math.radians(152)) * .78, math.sin(math.radians(152)) * .78 - .06, -28 - 0, 1.0); e.mais(gira(une(a, p), g_, (0, -.06)))
    return e
@icone('dobra-mirada', 'Dobra Mirada', 'Luz')
def _():
    e = E(); r = [pol([(math.cos(a - .15) * .50, math.sin(a - .15) * .50), (math.cos(a) * (.92 if i % 2 == 0 else .76), math.sin(a) * (.92 if i % 2 == 0 else .76)), (math.cos(a + .15) * .50, math.sin(a + .15) * .50)]) for i, a in enumerate(np.radians(90 + np.arange(16) * 22.5))]; e.mais([cont(q, W * .5) for q in r], anel(0, 0, .42, W * .7)); s = leva(escudo(.30), 0, -.01); e.mais(cont(s, W * .66), losango(0, 0, .055, .10)); return e
