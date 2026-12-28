"""Armadilhas do Caçador, talentos que a extensão mostra e a habilidade de raça que tem usos."""
from moldes import *
from hab3 import balanca
@icone('armadilha-de-caca', 'Armadilha de Caça', 'Terra')
def _(): return [*mov(armadilha(), 0, .96, (0, .14)), *mov(pata(), 0, .34, (0, -.70))]
@icone('isca-elemental', 'Isca Elemental', 'Trevas')
def _(): return [P(faixa(curva([(.0, .98), (.0, .20), (.10, -.30), (-.18, -.62), (-.50, -.42), (-.46, -.12)], 80), .13, (0, .1)), 'aco'), P([(-.46, .10), (-.62, -.22), (-.34, -.16)], 'aco'), P(disco(0, .92, .14).difference(disco(0, .92, .06)), 'aco'), Luz(disco(-.02, .22, .30), 'Trevas', b=.3), *mov(giro('Luz', 3, .02, .22, .55, .06), 0, 1, (-.02, .22)), *pontinhos('Trevas', [(.56, .56, 1.4), (-.60, .60, 1.1), (.62, -.20, 1.1)])]
@icone('armadilha-de-graxa-alquimica', 'Armadilha de Graxa Alquímica', 'Fogo')
def _():
    F = lisa(uniao(caixa(-.14, .30, .14, .84, .03), disco(0, -.10, .50, .48)), .06); return [P(caixa(-.19, .80, .19, .94, .03), 'madeira'), P(F, 'verde'), Luz(Polygon([(-.46, -.02), (-.20, .06), (.10, -.06), (.46, .02), (.46, -.7), (-.46, -.7)]).intersection(F.buffer(-.05)), 'Veneno', b=.2), Luz(lisa(uniao(disco(0, -.80, .80, .13), disco(-.40, -.72, .22, .10), disco(.46, -.86, .3, .10)), .03), 'Fogo', b=.1), *mov(chama('Fogo'), 0, .20, (.62, -.50)), *mov(chama('Fogo'), 0, .16, (-.68, -.52))]
@icone('armadilha-de-explosao-de-vento', 'Armadilha de Explosão de Vento', 'Ar')
def _(): return [P(faixa(arco_(.80, 200, 340, 40, (0, .10), .82), .10), 'aco'), *[P(tr(Polygon([(-.07, 0), (.07, 0), (0, .24)]), a - 270, 1, (.78 * cs_(a)[0], .10 + .64 * cs_(a)[1])), 'aco') for a in range(212, 340, 18)], *mov(giro('Ar', 4, .06, .72, .60, .16), 0, 1, (0, .24))]
@icone('arma-consagrada', 'Arma Consagrada', 'Luz')
def _(): return [*mov(espada_(), 0, 1.0, (0, -.06)), Luz(None, 'Luz', [arco_(.34, 0, 360, 60, (0, .70), .30)], w=.045), *aura('Luz', .60, 12, .92, .02)[:0], *setas_('Luz', [(-.62, .10), (.62, .10)], .24)]
@icone('canalizacao-divina', 'Canalização Divina', 'Luz')
def _(): return [*mov([mao_('pele')], 0, .94, (0, -.20)), Luz(estrela(8, .10, .30, 90), 'Luz', b=.15) and Luz(tr(estrela(8, .10, .30), 0, 1, (0, -.38)), 'Luz', b=.15), *risca('Luz', [[(x * 2.4, 1.0), (x * 1.7, .84), (x, .72)] for x in (-.26, 0.001, .26)], .07, (.3, .4))]
@icone('egide', 'Égide', 'Água')
def _(): return [P(disco(0, 0, .74), 'ouro'), P(disco(0, 0, .56), 'azul', riscos=raios_(16, .40, .54)), *mov(caveira('aco', 'Água'), 0, .34, (0, .0)), *anel('Água', .94, .035, a=20, b=160), *anel('Água', .94, .035, a=200, b=340)]
@icone('impacto-elemental', 'Impacto Elemental', 'Fogo')
def _(): return [*[Luz(lingua([(0, 0), (.45 * cs_(a)[0], .45 * cs_(a)[1]), (.96 * cs_(a)[0], .96 * cs_(a)[1])], .14, 40, .7), c, b=.1) for a, c in zip(range(0, 360, 45), ('Fogo', 'Água', 'Ar', 'Eletricidade') * 2)], Luz(estrela(9, .20, .42), 'Luz', b=.2)]
@icone('lamina-arcana', 'Lâmina Arcana', 'Trevas')
def _(): return [*mov(espada_(), -45, 1.0), *[Luz(q, 'Trevas', b=.05) for q in ()], *[z for i, (l, t) in enumerate((('F', .14), ('D', .13), ('X', .12))) for z in runa('Trevas', l, .16, [(-.52, .22), (-.16, .58), (.24, .92 - .04)][i])], *anel('Trevas', .96, .03, a=190, b=350)]
@icone('ataque-poderoso', 'Ataque Poderoso', 'Fogo')
def _(): return [*mov(machado(), -24, .96, (-.04, .06)), *risca('Fogo', [[(.30, .92), (.80, .50), (.90, -.10)], [(.30, .66), (.60, .36), (.68, -.04)]], .10, (.6, .15)), P(faixa([(-.30, -.94), (.96, -.94)], .06), 'pedra'), *risca('Fogo', [[(.36, -.86), (.30, -.62)], [(.60, -.86), (.62, -.54)], [(.84, -.86), (.94, -.62)]], .07)]
@icone('investida-aprimorada', 'Investida Aprimorada', 'Ar')
def _(): return [*risca('Ar', [[(-.98, y), (-.60, y + .02), (-.16, y)] for y in (.62, .36, -.30, -.56)], .07, (.8, .15)), *mov(elmo('aco', 'azul'), 0, .66, (.02, .06), 1), *mov(espada_(), -90, .56, (.44, -.50))]
@icone('golpe-pesado', 'Golpe Pesado', 'Terra')
def _():
    M_ = [P(caixa(-.05, -.90, .05, .50, .02), 'madeira'), P(caixa(-.44, .34, .44, .84, .06), 'aco', riscos=[[(-.28, .36), (-.28, .82)], [(.28, .36), (.28, .82)]])]; return [*mov(M_, -36, .94, (-.02, .10)), Luz(tr(estrela(9, .14, .40), 0, 1, (.60, -.12)), 'Terra', b=.2), P(faixa([(-.96, -.90), (.96, -.90)], .07), 'pedra'), Luz(None, 'Terra', [[(.40, -.88), (.26, -.62), (.40, -.50)], [(.62, -.88), (.72, -.66), (.62, -.54)]], w=.04)]
@icone('asas-demoniacas', 'Asas Demoníacas', 'Trevas')
def _():
    A = [P(Polygon(np.vstack([curva([(.05, -.30), (.16, .30), (.40, .82)], 30), curva([(.40, .82), (.72, .74), (.98, .34)], 20), curva([(.98, .34), (.78, .16), (.80, -.12)], 14), curva([(.80, -.12), (.58, -.10), (.50, -.40)], 14), curva([(.50, -.40), (.30, -.32), (.05, -.62)], 14)])).buffer(0), 'roxo', riscos=[curva([(.40, .80), (.66, .40), (.79, -.08)], 16), curva([(.40, .80), (.44, .20), (.49, -.36)], 16)]), P([(.34, .80), (.40, 1.0), (.48, .80)], 'osso')]
    return [*A, *mov(A, 0, 1, (0, 0), -1), Luz(disco(0, -.46, .10, .16), 'Sangue', b=.1)]
