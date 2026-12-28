"""Escrita de verdade para pergaminhos, livros, mapas e rótulos: uma imagem desenhada com as fontes livres do app (OFL), usada como tinta sobre o papel."""
import os, math, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from real import CC0
from base import *
AQUI = os.path.dirname(os.path.abspath(__file__)); FT = os.path.join(AQUI, '..', '..', 'fontes', 'livro')
def fonte(nome, tam):
    p = f'{CC0}/tinta/{nome}.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        os.makedirs(os.path.dirname(p), exist_ok=True); f = TTFont(f'{FT}/{nome}.woff2'); f.flavor = None; f.save(p + f'.{os.getpid()}'); os.replace(p + f'.{os.getpid()}', p)
    return ImageFont.truetype(p, tam)
FELL, CAP, ITA, SIM, CIN = 'IMFellEnglishSC-Regular', 'CinzelDecorative-Bold', 'CrimsonPro-Italic', 'AlmasImpuras-Simbolos', 'Cinzel-Bold'
def folha_i(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def texto(im, cx, linhas, tam, cor=(38, 18, 8), f=ITA, entre=1.12, seed=1, capit=None, cor2=(140, 16, 20)):
    """Parágrafo justificado numa caixa (x0, y0, x1), com capitular."""
    d = ImageDraw.Draw(im); F = fonte(f, tam); g = np.random.default_rng(seed); x0, y, x1 = cx; P = linhas.split(); lc = 0; xc = 0
    if capit: C = fonte(CAP, int(tam * 2.7)); b = d.textbbox((0, 0), capit, font=C); d.text((x0 - b[0], y - b[1] + tam * .12), capit, font=C, fill=(*cor2, 255)); xc = b[2] - b[0] + tam * .25; lc = 2
    i = 0
    while P:
        a = x0 + (xc if i < lc else 0); L = [P.pop(0)]
        while P and d.textlength(' '.join(L + [P[0]]), font=F) < x1 - a: L.append(P.pop(0))
        s = sum(d.textlength(q, font=F) for q in L); e = (x1 - a - s) / max(1, len(L) - 1) if P else d.textlength(' ', font=F); x = a
        for q in L: k = int(g.integers(165, 250)); d.text((x, y + g.normal(0, tam * .012)), q, font=F, fill=(*cor, k)); x += d.textlength(q, font=F) + e
        y += tam * entre; i += 1
    return y
def titulo(im, xc, y, t, tam, cor=(120, 14, 18), f=CIN): d = ImageDraw.Draw(im); F = fonte(f, tam); d.text((xc - d.textlength(t, font=F) / 2, y), t, font=F, fill=(*cor, 245))
def ornato(im, xc, y, w, cor=(120, 14, 18)):
    d = ImageDraw.Draw(im); c = (*cor, 230); d.line((xc - w, y, xc - 14, y), fill=c, width=3); d.line((xc + 14, y, xc + w, y), fill=c, width=3); d.polygon([(xc, y - 9), (xc + 9, y), (xc, y + 9), (xc - 9, y)], fill=c)
def gasto(im, seed=1, q=.5):
    """Falhas da tinta velha."""
    g = np.random.default_rng(seed); n = Image.fromarray((g.random((im.height // 5, im.width // 5)) * 255).astype('uint8')).resize(im.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2)); a = np.asarray(im).copy(); k = np.clip((np.asarray(n) / 255. - .5) * 4 + 1.15, 1 - q, 1); a[..., 3] = (a[..., 3] * k).astype('uint8'); return Image.fromarray(a)
def salva(im, nome): p = f'{CC0}/tinta/{nome}-{os.getpid()}.png'; os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p); return p
def papel_t(im, x0, x1, z0, z1, cor='#dcc08c', escura='#8a5a26', nome='t', eixo='xz', rug=.8, desl=None, ve=False):
    """Papel com a imagem im pousada no retângulo x0..x1, z0..z1 do objeto (antes de girar). desl(v) = nada."""
    n = No('papel_t'); v = n.mapa(); c = srgb(cor); g = n.ruido(1.7, 9, .7, v); f = n.ruido(17, 6, 0, v); fi = n.ruido(1., 4, 0, n.mapa((60, 6, 4))); ao = n.rampa(n('AmbientOcclusion', 1, dict(samples=6), Distance=.35), (.2, 1.0), (.9, 0.0)); q = n.rampa(n('NewGeometry', 7), (.515, 0.0), (.60, 1.0)); b = n.rampa(g, (.26, srgb(escura)), (.44, tuple(a * .7 + e * .3 for a, e in zip(c, srgb(escura)))), (.56, c), (.80, tuple(min(1, x * 1.18) for x in c))); b = n.mist(n.conta('MULTIPLY', f, .30), b, srgb(escura), 'MULTIPLY'); b = n.mist(n.conta('MULTIPLY', fi, .16), b, srgb(escura))
    o = n('TexCoord', 3); a, z = n('SeparateXYZ', 'xyz'.index(eixo[0]), Vector=o), n('SeparateXYZ', 'xyz'.index(eixo[1]), Vector=o); U = n('CombineXYZ', X=n.conta('DIVIDE', n.conta('SUBTRACT', a, x0), x1 - x0), Y=n.conta('DIVIDE', n.conta('SUBTRACT', z, z0), z1 - z0)); i = bpy.data.images.load(salva(im, nome)); T = n('TexImage', 0, dict(image=i, extension='CLIP'), Vector=U); al = n.t.nodes[-1].outputs[1] if False else n.u.outputs[1]
    b = n.mist(al, b, T, 'MULTIPLY') if ve else n.mist(n.conta('MULTIPLY', al, .93), b, T); b = n.mist(n.conta('MULTIPLY', ao, .70), b, tuple(x * .28 for x in srgb(escura))); b = n.mist(n.conta('MULTIPLY', q, .45), b, tuple(x * .45 for x in srgb(escura))); return n.fim(n('BsdfPrincipled', Base_Color=b, Roughness=rug, Normal=n.relevo(n.conta('ADD', f, n.conta('ADD', g, fi)), .28, .022)))
TX = ('Que as almas perdidas encontrem o caminho de casa antes da última badalada do sino. Pela chama, pela água e pelo ferro, eu selo este pacto diante dos que vieram antes de mim. Aquele que ler estas palavras em voz alta carregue consigo o peso delas, e que a noite não o alcance na estrada velha.',
      'No terceiro dia de viagem cruzamos a ponte de pedra. O rio corria escuro e ninguém quis beber. Os corvos nos seguiram até o vale, onde as árvores crescem tortas e o vento não faz som algum. Ali fizemos fogo, mas a lenha úmida mal pegou.')
