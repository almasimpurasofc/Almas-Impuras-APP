from moldes import *
@icone('ataque-furtivo', 'Ataque Furtivo', 'Trevas')
def _(): return [*mov(capuz('preto', 'Sangue'), 0, .92, (-.16, .10)), *mov(adaga(), 38, .82, (.38, -.34)), *risca('Sangue', [[(.0, -.90), (.40, -.62), (.86, -.52)]], .05)]
@icone('furia-incontrolavel', 'Fúria Incontrolável', 'Sangue')
def _(): return [*risca('Sangue', [[(-.92, -.30), (-.70, .40), (-.10, .90)], [(.92, .30), (.70, -.40), (.10, -.90)]], .11), *mov(machado(), 40, .86, (.02, .02)), *mov(machado(), -40, .86, (-.02, .02)), *mov(caveira('osso', 'Sangue'), 0, .52, (0, -.02))]
@icone('presa-jurada', 'Presa Jurada', 'Sangue')
def _(): return [*mov(pata('ouro'), 0, 1.0, (0, -.02)), *anel('Sangue', .80, .05), *[Luz(None, 'Sangue', [[(.62 * cs_(a)[0], .62 * cs_(a)[1]), (.98 * cs_(a)[0], .98 * cs_(a)[1])]], w=.06) for a in (0, 90, 180, 270)]]
@icone('armadilheiro', 'Armadilheiro', 'Terra')
def _(): return [*mov(corrente([(.60, -.30), (.80, -.62), (.40, -.86), (-.10, -.80)], .10, 7), 0, 1), *mov(armadilha(), 0, 1.08, (0, .08))]
@icone('ataque-com-escudo', 'Ataque com Escudo', 'Fogo')
def _(): return [*risca('Fogo', [[(-.98, y * 1.1), (-.50, y), (-.1, y * .8)] for y in (.62, .22, -.22, -.62)], .10, (.8, .2)), *mov(escudo('azul', 'ouro', 'ouro'), -14, .84, (.12, 0)), Luz(tr(estrela(7, .16, .40), 8, 1, (.62, .52)), 'Fogo', b=.20)]
@icone('artista-marcial', 'Artista Marcial', 'Fogo')
def _(): return [*mov(chama('Fogo'), 0, 1.0, (0, .06)), *mov(punho_frente('pele', 'pano'), 0, .84, (0, -.06))]
@icone('kiai', 'Kiai', 'Fogo')
def _(): return [*mov(grito(), 0, .92, (-.26, 0)), *[Luz(faixa(arco_(r, -38, 38, 40, (.12, -.40)), .075, (.4, .4)), 'Fogo', b=.04) for r in (.34, .52, .70)]]
@icone('arma-abencoada', 'Arma Abençoada', 'Luz')
def _(): return [*aura('Luz', .60, 20, .96, .022), *mov(asa(), 0, .92, (.10, .0)), *mov(asa(), 0, .92, (-.10, .0), -1), *mov(espada_(), 0, .96)]
@icone('guardiao-do-refugio', 'Guardião do Refúgio', 'Fogo')
def _():
    T = Polygon([(-.86, -.58), (0, .56), (.86, -.58)]); return [*pontinhos('Luz', [(-.70, .66, 1.2), (.62, .78, 1.5), (.84, .30, 1), (-.88, .10, .8), (.24, .92, .8)]), P(faixa([(-.14, .74), (.16, .36)], .05), 'madeira', .025), P(faixa([(.14, .74), (-.16, .36)], .05), 'madeira', .025), P(T, 'couro', .22, [[(0, .50), (-.46, -.58)], [(0, .50), (.46, -.58)]], .02, alto=.6), P([(-.24, -.58), (0, .22), (.24, -.58)], 'preto', .06, tom=-.2, sombra=0), *mov(chama('Fogo'), 0, .27, (0, -.52)), P(faixa([(-.95, -.62), (.95, -.62)], .06), 'madeira', .03)]
@icone('eximio-explorador', 'Exímio Explorador', 'Ar')
def _():
    return [P(disco(0, 0, .88), 'ouro', .10), P(disco(0, 0, .72), 'creme', .30, raios_(24, .58, .68), .012, alto=.35), *[P(tr(Polygon([(0, .60), (.10, 0), (0, .10), (-.10, 0)]), g, .9), 'bronze', .06, telhado=True) for g in (45, 135, 225, 315)], P(tr(Polygon([(0, .66), (.13, 0), (-.13, 0)]), -24), 'vermelho', .12, telhado=True), P(tr(Polygon([(0, -.66), (.13, 0), (-.13, 0)]), -24), 'aco', .12, telhado=True), P(disco(0, 0, .10), 'ouro', .07)]
@icone('resiliencia', 'Resiliência', 'Terra')
def _(): return [*mov(escudo('ferro', 'bronze'), 0, .98), Luz(None, 'Fogo', [[(-.10, .74), (.08, .46), (-.12, .22), (.10, -.04), (-.06, -.30), (.04, -.60)], [(.08, .46), (.34, .34)], [(.10, -.04), (.36, -.20)], [(-.12, .22), (-.40, .10)]], w=.035), *[P(disco(s * .52, y, .06), 'bronze', .05) for s in (-1, 1) for y in (.58,)]]
@icone('postura-da-pedra', 'Postura da Pedra', 'Terra')
def _(): return [*pedras('pedra', [(-.42, -.58, .36, 4), (.44, -.60, .34, 5), (0, -.66, .30, 9), (-.06, .02, .46, 7), (.10, .60, .28, 8)]), *setas_('Terra', [(-.74, .20), (.76, .24)], .16)]
