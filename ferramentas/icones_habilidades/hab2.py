from moldes import *
ESP = lambda n=5, r0=.2, r1=.7: [arco_(r, a, a + 200, 40) for r, a in zip(np.linspace(r0, r1, n), range(0, 400, 70))]
# ---------- Assassino
@icone('conhecimentos-do-submundo', 'Conhecimentos do Submundo', 'Trevas')
def _():
    chave = [P(disco(0, .52, .30).difference(disco(0, .52, .15)), 'ouro', .07), P(caixa(-.062, -.86, .062, .26, .02), 'ouro', .06), P(uniao(caixa(0, -.86, .34, -.72), caixa(0, -.62, .26, -.50), caixa(.20, -.92, .34, -.72)), 'ouro', .05), P(caixa(-.12, .14, .12, .24, .03), 'ouro', .05)]
    return [*mov(chave, 48, 1.0, (.10, -.06)), *mov(chave, -48, 1.0, (-.10, -.06), -1), *mov(caveira('osso', 'Veneno'), 0, .60, (0, .06))]
@icone('acao-ardilosa', 'Ação Ardilosa', 'Trevas')
def _(): return [*risca('Trevas', [[(-.98, y), (-.60, y + .03), (-.28, y)] for y in (.52, .20, -.14, -.46)], .09, (.8, .15)), *mov(bota('preto'), -10, .84, (.22, .04)), *mov(giro('Trevas', 3, .05, .40, .7, .07, .45), 0, 1, (.12, -.84))]
@icone('aparar', 'Aparar', 'Luz')
def _(): return [*mov(espada_(), 42, .98, (.06, -.04)), *mov(adaga(), -48, .98, (-.06, .0)), Luz(tr(estrela(8, .10, .44), 10, 1, (.0, .10)), 'Luz', b=.18)]
@icone('instinto-assassino', 'Instinto Assassino', 'Sangue')
def _(): return [*mov(olho('Sangue', 'ferro', True), 0, .95, (0, .14)), *[q for x, g in ((-.42, 168), (0, 180), (.42, 192)) for q in mov(adaga(), g, .52, (x, -.52))]]
@icone('estudar-alvo', 'Estudar Alvo', 'Veneno')
def _(): return [mov([perfil('bronze')], 0, .80, (.10, .08))[0], *anel('Veneno', .40, .035, c=(.28, .16)), *[Luz(None, 'Veneno', [[(.28 + .30 * c, .16 + .30 * s), (.28 + .54 * c, .16 + .54 * s)]], w=.04) for c, s in ((1, 0), (-1, 0), (0, 1), (0, -1))], *mov(adaga(), 118, .62, (-.56, -.56))]
# ---------- Caçador
@icone('foco-de-caca', 'Foco de Caça', 'Vida')
def _(): return [*mov(arco(corda=.34), 0, .96, (.22, 0)), *mov(flecha('aco', 'verde'), -90, .92, (.02, 0)), Luz(disco(.90, 0, .07), 'Vida', b=.06), *anel('Vida', .20, .03, c=(.86, 0))]
@icone('municoes-runicas', 'Munições Rúnicas', 'Ar')
def _(): return [*mov(flecha('gelo', 'azul'), 28, .92, (-.34, -.04)), *mov(flecha('gelo', 'roxo'), -28, .92, (.34, -.04)), *mov(flecha('gelo', 'verde'), 0, 1.0, (0, .0)), *runa('Ar', 'F', .15, (0, .30)), *runa('Fogo', 'T', .14, (-.56, .34)), *runa('Trevas', 'E', .14, (.56, .34))]
def alvo(e=1.0, d=(0, 0)): return mov([P(disco(0, 0, .80), 'creme', .07), P(disco(0, 0, .64), 'vermelho', .06, alto=.5), P(disco(0, 0, .46), 'creme', .06, alto=.5), P(disco(0, 0, .28), 'vermelho', .06, alto=.5), P(disco(0, 0, .11), 'ouro', .07)], 0, e, d)
@icone('tensionar', 'Tensionar', 'Fogo')
def _(): return [*mov(arco(corda=.58), 0, .98, (.40, 0)), *mov(flecha('aco', 'vermelho'), -90, .98, (.0, 0)), *risca('Fogo', [[(-.30, y), (.10, y * .7), (.70, y * .25)] for y in (.36, -.36)], .05, (.7, .2)), Luz(tr(estrela(6, .06, .22), 0, 1, (.94, 0)), 'Fogo', b=.10)]
@icone('disparo-preciso', 'Disparo Preciso', 'Luz')
def _(): return [*alvo(1.05), *mov(flecha('aco', 'vermelho'), 135, .92, (.52, .52)), Luz(disco(0, 0, .055), 'Luz', b=.05, halo=1.6)]
@icone('disparo-desarmante', 'Disparo Desarmante', 'Fogo')
def _(): return [*mov(espada_(), 62, .74, (-.16, .42)), *mov(flecha('aco', 'vermelho'), -48, .92, (-.14, -.32)), Luz(tr(estrela(7, .09, .34), 0, 1, (.36, .22)), 'Fogo', b=.14), *risca('Fogo', [[(-.90, .02), (-.98, .30), (-.84, .56)], [(-.74, .10), (-.80, .28), (-.70, .46)]], .045)]
PES = dict(cab=(-.46, .30), pesc=(-.30, .16), qua=(.10, -.02), omb1=(-.36, .08), cot1=(-.58, -.10), mao1=(-.52, -.36), omb2=(-.22, .20), cot2=(-.06, .44), mao2=(.16, .56), joe1=(.40, .10), pe1=(.66, -.14), joe2=(.44, .28), pe2=(.78, .36))
@icone('disparo-rasteiro', 'Disparo Rasteiro', 'Terra')
def _(): return [*gente(PES, 'bronze', 1.0, (.02, .26)), *mov(flecha('aco', 'verde'), -90, .98, (.02, -.50)), P(faixa([(-.96, -.80), (.96, -.80)], .10), 'pedra', .05), *risca('Terra', [[(-.80, -.70), (-.86, -.52), (-.74, -.42)], [(.74, -.70), (.86, -.60), (.80, -.44)]], .05)]
@icone('disparo-arrastado', 'Disparo Arrastado', 'Vida')
def _():
    c = curva([(-.94, -.70), (-.60, -.30), (-.56, .10), (-.28, -.10), (-.30, -.36), (-.02, -.20), (.10, .06)], 80); return [P(faixa(c, .11), 'creme', .055, [[c[i], c[i + 3] + [.03, .03]] for i in range(2, 76, 5)], .014), *mov(flecha('aco', 'madeira'), -45, .74, (.46, .44)), *setas_('Vida', [(.50, -.46), (.24, -.72)], .22, 225)]
@icone('reconhecimento', 'Reconhecimento', 'Luz')
def _(): return [*mov(livro('verde'), 0, 1.0, (0, -.12)), P(tr(caixa(-.05, -.62, .05, -.24, .02), 40, 1, (.30, .20)), 'madeira', .05), P(disco(.10, .42, .34).difference(disco(.10, .42, .24)), 'ouro', .05), Luz(disco(.10, .42, .24), 'Luz', b=.40, forca=.45, halo=.5), *mov(pata('bronze'), 0, .24, (.10, .44))]
@icone('vigilia', 'Vigília', 'Luz')
def _(): return [*aura('Luz', .62, 24, .94, .02), P(disco(0, 0, .60), 'preto', .10), *mov(olho('Luz', 'ouro'), 0, .98, (0, 0))]
@icone('preparo', 'Preparo', 'Vida')
def _():
    B = lisa(Polygon([(-.58, .36), (-.70, -.78), (.70, -.78), (.58, .36)]), .06); return [P(caixa(-.52, .30, -.34, .90, .04), 'pano', .06), P(tr(caixa(-.05, -.5, .05, .5, .02), -14, 1, (.36, .46)), 'madeira', .05), Luz(tr(Polygon(bez('M 0,-.2 C -.18,-.2 -.18,.05 0,.35 C .18,.05 .18,-.2 0,-.2')).buffer(0), -14, 1, (.48, .92)), 'Fogo', b=.08), P(caixa(-.24, .28, .08, .74, .05), 'creme', .12, [curva([(-.20, y), (.0, y + .02), (.06, y)], 10) for y in (.42, .56)], .015), P(B, 'couro', .22, [[(-.62, -.30), (.62, -.30)]], .02), P(caixa(-.66, .18, .66, .42, .09), 'couro', .10, tom=.08), P(caixa(-.34, -.60, .34, -.06, .06), 'couro', .08, [[(-.30, -.20), (.30, -.20)]], .016, tom=.06), *[P(caixa(x - .07, -.10, x + .07, .34, .02), 'ouro' if 0 else 'madeira', .05) for x in (-.44, .44)], P(caixa(-.08, -.28, .08, -.12, .02), 'ouro', .04), *setas_('Vida', [(.74, .56)], .16)]
@icone('rastrear', 'Rastrear', 'Vida')
def _(): return [q for x, y, g, e in ((-.52, -.62, -34, .40), (.06, -.34, -30, .42), (-.22, .20, -34, .42), (.42, .52, -30, .44)) for q in mov(pata('bronze'), g, e, (x, y))] + risca('Vida', [[(-.86, -.90), (-.30, -.40), (.16, .06), (.80, .86)]], .05, (.5, .3))
@icone('recuar', 'Recuar', 'Ar')
def _(): return [*mov(bota('couro'), 8, .80, (.24, .06), -1), *risca('Ar', [[(.30, y), (.66, y + .02), (.98, y)] for y in (.60, .30, .0)], .07, (.15, .8)), *setas_('Ar', [(-.60, -.10), (-.30, -.10)], .30, 180)]
# ---------- Discípulo de Gaia
@icone('ligacao-primordial', 'Ligação Primordial', 'Vida')
def _():
    T = lisa(uniao(faixa(curva([(0, -.80), (-.03, -.30), (0, .12)], 40), .26), *[faixa(curva(p, 40), w, (.01, .6)) for p, w in (([(0, -.06), (-.24, .20), (-.52, .34)], .15), ([(0, -.02), (.22, .24), (.50, .30)], .15), ([(0, .0), (.02, .30), (-.06, .56)], .15), ([(-.02, -.66), (-.26, -.80), (-.56, -.86)], .15), ([(.02, -.66), (.26, -.80), (.56, -.86)], .15))]), .015)
    return [*[P(disco(x, y, r), 'verde', r * .9, [arco_(r * .6, a, a + 150, 20, (x, y)) for a in (20, 200)], .018, alto=.7) for x, y, r in ((-.52, .34, .32), (.52, .34, .32), (-.24, .66, .30), (.26, .66, .30), (0, .42, .34))], P(T, 'casca', .11, [curva([(-.05, -.70), (-.06, -.40), (-.03, -.08)], 14), curva([(.05, -.66), (.03, -.40), (.05, -.12)], 14)], .015), Luz(disco(0, .34, .15), 'Vida', b=.12, halo=1.3), *pontinhos('Vida', [(-.62, .02, 1.2), (.66, -.02, 1.2), (.36, -.30, .9), (-.40, -.36, .9), (.0, .92, 1)])]
@icone('segredos-da-natureza', 'Segredos da Natureza', 'Vida')
def _(): return [*mov(livro('casca'), 0, 1.0, (0, -.24)), *mov(folha('verde', 1.0, .34), 24, .74, (-.20, .40)), *mov(folha('verde', 1.0, .34), -24, .74, (.22, .40)), *mov(folha('verde', 1.0, .34), 0, .86, (0, .50)), *pontinhos('Vida', [(-.66, .66, 1.3), (.68, .62, 1.3), (-.80, .34, .8), (.84, .30, .8)])]
@icone('segredo-espinhoso', 'Segredo Espinhoso', 'Vida')
def _(): return [*ramo_espinho([(-.92, -.52), (-.42, -.72), (-.06, -.20), (-.46, .24), (-.08, .72), (.40, .40), (.34, -.10), (.88, -.22)], .16, 'verde', 13)]
@icone('segredo-perfumado', 'Segredo Perfumado', 'Criação')
def _(): return [*risca('Criação', [[(-.62, .10), (-.80, .40), (-.56, .62), (-.70, .92)], [(.62, .10), (.80, .40), (.56, .62), (.70, .92)]], .06, (.3, .8)), *mov(folha('verde', .8, .26), 118, .9, (-.40, -.62)), *mov(folha('verde', .8, .26), -118, .9, (.40, -.62)), *[P(tr(Polygon(bez('M 0,0 C .34,.16 .34,.56 0,.72 C -.34,.56 -.34,.16 0,0')).buffer(0), g, .98, (0, .04)), m, .18, [tr(curva([(0, .1), (.02, .35), (0, .60)], 12), g, .98, (0, .04))], .012, alto=.7) for g, m in [(a, 'roxo') for a in range(36, 390, 72)] + [(a, 'pano') for a in range(0, 360, 72)]], P(disco(0, .04, .17), 'ouro', .15, [[(x, y + .04), (x + .01, y + .05)] for x in (-.08, 0, .08) for y in (-.08, 0, .08)], .03)]
@icone('segredo-viscoso', 'Segredo Viscoso', 'Veneno')
def _():
    G_ = lisa(uniao(caixa(-1.02, .44, 1.02, 1.1), *[tubo([(x, .60), (x, y)], [w, w * .75, w * 1.2]) for x, y, w in ((-.78, .02, .13), (-.46, -.46, .14), (-.12, .10, .13), (.20, -.72, .15), (.52, -.10, .13), (.82, -.36, .12))]), .07).intersection(shapely.box(-1, -1, 1, 1)); return [Luz(G_, 'Veneno', b=.24, forca=.96), *[Luz(disco(x, y, r), 'Veneno', b=r * .8) for x, y, r in ((-.46, -.80, .08), (.52, -.50, .07), (.20, -.95, .04))], *[P(disco(x, y, r), 'verde', r, alto=.6, tom=.16) for x, y, r in ((-.60, .62, .11), (-.20, .74, .07), (.30, .56, .13), (.70, .72, .08), (.02, .46, .05))]]
@icone('segredo-frutifero', 'Segredo Frutífero', 'Vida')
def _(): return [P(tubo([(-.10, .92), (0, .60), (.02, .30)], [.045, .04, .04]), 'casca', .04), P(tubo([(-.02, .66), (-.30, .44), (-.36, .20)], [.03, .03, .03]), 'casca', .03), *mov(folha('verde', .9, .30), -62, .80, (.36, .66)), *[z for x, y, r in ((-.36, -.12, .34), (.28, -.20, .42)) for z in (P(lisa(uniao(disco(x - r * .30, y, r * .78), disco(x + r * .30, y, r * .78)), .05), 'vermelho', r * .9, [curva([(x - .10, y + r * .66), (x, y + r * .52), (x + .10, y + r * .66)], 10)], .018, alto=.85), Luz(disco(x - r * .42, y + r * .34, r * .15), 'Luz', b=.05, halo=.3))], *pontinhos('Vida', [(-.80, .42, 1.2), (.80, .26, 1.2), (-.04, -.80, 1), (-.74, -.60, .8)])]
@icone('segredo-frondoso', 'Segredo Frondoso', 'Vida')
def _(): return [P(tubo([(-.10, -.94), (.02, -.30), (0, .60)], [.06, .05, .03]), 'casca', .05), *[q for y, g, e in ((-.52, 74, .72), (-.22, 64, .80), (.10, 54, .74), (.38, 40, .60)) for s in (-1, 1) for q in mov(folha('verde', 1.0, .32), s * g, e, (s * .44 * e, y + .16))], *mov(folha('verde', 1.0, .32), 0, .60, (0, .66)), *anel('Vida', .92, .03, a=200, b=340)]
# ---------- Elementar
@icone('magias-adicionais', 'Magias Adicionais', 'Trevas')
def _(): return [*mov(livro('roxo'), 0, .98, (0, -.28)), *mov(chama('Fogo'), 0, .30, (-.56, .52)), *mov(gota_('Água'), 0, .50, (0, .74)), *mov(raio_('Eletricidade'), 0, .32, (.56, .52)), *setas_('Luz', [(.0, .12)], .13)]
@icone('foco-elemental', 'Foco Elemental', 'Trevas')
def _(): return [*[P(faixa(curva([(s * .20, -.94), (s * .56, -.60), (s * .60, -.10), (s * .42, .20)], 40), .15, (.2, .6)), 'bronze', .07) for s in (-1, 1)], P(faixa(curva([(0, -.96), (.0, -.70), (0, -.46)], 20), .18, (.1, .5)), 'bronze', .08), Luz(disco(0, .10, .48), 'Trevas', b=.62), *mov(giro('Luz', 3, .02, .34, .55, .07), 0, 1, (0, .10)), *aura('Trevas', .66, 14, .84, .02)[:0], *anel('Trevas', .70, .03, a=20, b=160, c=(0, .10))]
@icone('elemento-secundario', 'Elemento Secundário', 'Luz')
def _():
    y1 = Polygon(np.vstack([arco_(.80, 90, 270), arco_(.40, 270, 90, c=(0, -.40)), arco_(.40, 270, 90, c=(0, .40))[::-1]])).buffer(0); A = Polygon(np.vstack([arco_(.78, 90, 270), arco_(.39, -90, 90, c=(0, -.39)), arco_(.39, 270, 90, c=(0, .39))])).buffer(0)
    return [P(disco(0, 0, .92), 'ouro', .10), Luz(disco(0, 0, .78), 'Água', b=.5, halo=.4), Luz(A, 'Fogo', b=.36, halo=.4), Luz(disco(0, .39, .11), 'Água', b=.09, halo=.2), Luz(disco(0, -.39, .11), 'Fogo', b=.09, halo=.2)]
@icone('surto-elemental', 'Surto Elemental', 'Eletricidade')
def _(): return [*aura('Eletricidade', .58, 12, .98, .05), *mov(giro('Eletricidade', 5, .14, .74, .30, .16), 0, 1), Luz(disco(0, 0, .30), 'Eletricidade', b=.26, halo=1.5)]
@icone('estabilidade-arcana', 'Estabilidade Arcana', 'Água')
def _():
    j = dict(cab=(0, .60), pesc=(0, .34), qua=(0, -.14), omb1=(-.20, .30), cot1=(-.36, .02), mao1=(-.30, -.22), omb2=(.20, .30), cot2=(.36, .02), mao2=(.30, -.22), joe1=(-.48, -.36), pe1=(.10, -.46), bico1=(.18, -.46), joe2=(.48, -.36), pe2=(-.10, -.46), bico2=(-.18, -.46)); return [*anel('Água', .84, .045), *anel('Água', .66, .02), *mov(lotus(), 0, .98, (0, -.04)), Luz(disco(0, .12, .08), 'Água', b=.07, halo=1.4), *risca('Água', [[(-.60, -.64), (0, -.76), (.60, -.64)]], .06)]
D4 = lambda e=1.0, d=(0, 0), g=0, m='roxo': mov([P(Polygon([(0, .78), (.72, .36), (.72, -.44), (0, -.86), (-.72, -.44), (-.72, .36)]), m, .20, [[(0, .40), (.46, -.30)], [(.46, -.30), (-.46, -.30)], [(-.46, -.30), (0, .40)], [(0, .40), (0, .78)], [(.46, -.30), (.72, -.44)], [(-.46, -.30), (-.72, -.44)], [(0, .40), (.72, .36)], [(0, .40), (-.72, .36)], [(-.46, -.30), (0, -.86)], [(.46, -.30), (0, -.86)], [(-.46, -.30), (-.72, .36)], [(.46, -.30), (.72, .36)]], .022, True, .6)], g, e, d)
@icone('dobrador-de-essencia', 'Dobrador de Essência', 'Trevas')
def _(): return [*giro('Trevas', 3, .60, .96, .34, .10), *D4(.72, (0, .02)), *runa('Luz', 'D', .16, (0, -.06))]
@icone('dobra-acelerada', 'Dobra Acelerada', 'Ar')
def _():
    A = [P(uniao(caixa(-.56, .78, .56, .94, .04), caixa(-.56, -.94, .56, -.78, .04)), 'ouro', .06), *[P(caixa(x - .04, -.80, x + .04, .80), 'ouro', .04) for x in (-.46, .46)], P(Polygon(bez('M -.38,.78 C -.38,.30 -.10,.16 -.06,0 C -.10,-.16 -.38,-.30 -.38,-.78 L .38,-.78 C .38,-.30 .10,-.16 .06,0 C .10,.16 .38,.30 .38,.78 L -.38,.78')).buffer(0), 'gelo', .16, tom=-.18), Luz(Polygon([(-.26, .46), (.26, .46), (.0, .08)]), 'Luz', b=.10, halo=.6), Luz(Polygon(bez('M -.32,-.74 C -.20,-.50 .20,-.50 .32,-.74 L -.32,-.74')).buffer(0), 'Luz', b=.10, halo=.6), Luz(faixa([(0, .10), (0, -.60)], .03), 'Luz', b=.02)]
    return [*risca('Ar', [[(-.98, y), (-.70, y + .02), (-.38, y)] for y in (.50, .14, -.22, -.56)], .08, (.8, .15)), *mov(A, -10, .88, (.22, 0))]
@icone('dobra-estendida', 'Dobra Estendida', 'Trevas')
def _(): return [*D4(.46, (-.46, -.44)), *risca('Trevas', [[(-.10, -.10), (.30, .30), (.80, .80)]], .13, (.3, .2)), Luz(tr(Polygon([(0, .32), (.26, -.18), (0, -.04), (-.26, -.18)]), -45, 1, (.70, .70)), 'Trevas', b=.12), *anel('Trevas', .66, .025, a=0, b=90, c=(-.46, -.44)), *anel('Trevas', .98, .025, a=5, b=85, c=(-.46, -.44)), *anel('Trevas', 1.28, .025, a=16, b=74, c=(-.46, -.44))]
@icone('dobra-certeira', 'Dobra Certeira', 'Fogo')
def _(): return [*alvo(1.0, (.10, .08)), *risca('Fogo', [[(-.96, -.90), (-.50, -.52), (.02, .02)]], .20, (.8, .15)), Luz(disco(.08, .06, .19), 'Fogo', b=.16, halo=1.3)]
@icone('dobra-eficiente', 'Dobra Eficiente', 'Criação')
def _(): return [*mov(chama('Criação'), 0, .62, (0, .30)), *D4(.52, (0, -.40)), *setas_('Luz', [(-.66, .10), (.66, .10)], .18), *setas_('Luz', [(-.66, -.16), (.66, -.16)], .18)]
@icone('dobra-mirada', 'Dobra Mirada', 'Luz')
def _(): return [*mov(giro('Fogo', 6, .42, .98, .16, .15), 0, 1), *gente(DEPE, 'bronze', .62, (0, -.06)), *anel('Luz', .56, .05), *aura('Luz', .60, 8, .70, .02)[:0]]
