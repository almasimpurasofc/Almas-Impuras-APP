"""python aquarela.py <pasta dos PNG> <pasta de saída> [ids…] → lápis colorido com aquarela, para pôr sobre pergaminho.
PEQ=1 = versão para a lista (traço grosso, pouca hachura, cor sóbria). PEQ=solto = para fundo escuro, sem papel em volta (RISCO=0…1). PEQ=recorte = o desenho do pergaminho recortado, com o papel só dentro do item.
Os ícones do app (0.48.0) são os de PEQ=solto: render.py → aquarela.py (PEQ=solto RISCO=.7) → empacota.py. O traço é o de lapis.py, a cor é aguada da própria imagem. As outras versões são experimentos."""
import sys, os, tempfile, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, median_filter, map_coordinates, distance_transform_edt, label
from lapis import desenha
def pinta(p, T=900, hach=1.0, sat_=1.45, claro=.40, traco=.92):
    """T pequeno (ícone de lista) = traço mais grosso em relação ao desenho; hach < 1 = só as sombras fundas têm hachura."""
    e_ = T / 900; L = np.asarray(desenha(p, T, hach), float) / 255; im = Image.open(p).convert('RGBA'); b = im.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox(); im = im.crop(b); e = (T * .93) / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); q = Image.new('RGBA', (T, T)); q.paste(im, ((T - im.width) // 2, (T - im.height) // 2)); A = np.asarray(q, float) / 255; al = A[..., 3]; r = np.random.default_rng(3)
    ru = lambda s: (lambda n: n / np.abs(n).max())(G(r.normal(size=(T, T)), s)); w = G(al, 3 * e_) + 1e-3
    C = np.stack([median_filter(G(A[..., k] * al, 3 * e_) / w, max(3, round(9 * e_))) for k in range(3)], -1); lum = C @ [.3, .59, .11]
    # mais claro e mais vivo que a imagem: a sombra fica com o lápis
    m = al > .5; lo, hi = np.percentile(lum[m], [2, 97]); t = np.clip((lum - lo) / (hi - lo), 0, 1); sat = C - lum[..., None]; alvo = claro + (.96 - claro) * np.round(t * 5) / 5 * .5 + (.96 - claro) * t * .5; cor = np.clip(alvo[..., None] + sat * sat_ * (alvo / (lum + .12))[..., None].clip(0, 2.2), 0, 1)
    # metal cinza ganha um azul de aguada; ouro e couro já têm a cor deles
    cz = np.clip(1 - np.abs(sat).max(-1) * 14, 0, 1)[..., None]; cor = cor * (1 - cz) + (alvo[..., None] * np.array([.86, .95, 1.06])).clip(0, 1) * cz; cor = np.stack([G(cor[..., k], 1.2) for k in range(3)], -1)
    # beira da aguada: sai um pouco do traço, com pigmento acumulado na borda e falhas de papel
    Y, X = np.mgrid[0:T, 0:T].astype(float); wx, wy = (ru(18) * 7 + 3) * e_, (ru(18) * 7 - 2) * e_; tw = lambda M: map_coordinates(M, [Y + wy, X + wx], order=1, mode='nearest'); a = np.clip((tw(G(al, 2.0)) - .35) / .3, 0, 1); bd = np.clip(a - G(a, 7), 0, 1) * 1.1; man = .86 + .20 * ru(30) + .10 * ru(3); falha = np.clip(1.25 - .9 * np.clip(ru(1.6) + ru(12) * .8 - .30, 0, 1) * 2, .35, 1)
    ac = np.clip(a * (.80 + .22 * (1 - t)) * man * falha + bd * .35, 0, .97); cor = np.stack([tw(cor[..., k]) for k in range(3)], -1) * (1 - bd[..., None] * .45)
    brilho = np.clip((t - .93) / .07, 0, 1) * m; ac *= 1 - .6 * G(brilho, 1.5); la = np.clip(L[..., 3] * traco, 0, 1); out = np.zeros((T, T, 4)); o = la + ac * (1 - la); out[..., :3] = (L[..., :3] * la[..., None] + cor * (ac * (1 - la))[..., None]) / np.maximum(o, 1e-3)[..., None]; out[..., 3] = o; return Image.fromarray((out.clip(0, 1) * 255).astype('uint8'))
LUZ = {'pedra-trovao', 'pederneira'}
def sem_farelo(p):
    """Faísca e pontinho solto viram sujeira no desenho pequeno: sai o que tem menos de 0,05% do quadro."""
    im = Image.open(p).convert('RGBA'); A = np.array(im); n, k = label(A[..., 3] > 10); a = np.bincount(n.ravel()); ruim = a < .0005 * A.shape[0] * A.shape[1]; ruim[0] = False
    if not ruim.any(): return p
    A[ruim[n]] = 0; q = os.path.join(tempfile.mkdtemp(), os.path.basename(p)); Image.fromarray(A).save(q); return q
def finura(p):
    """0 = item cheio (mochila, armadura), 1 = item fino (arco, lança): meia espessura típica em relação ao tamanho."""
    im = Image.open(p).convert('RGBA').getchannel('A'); im = im.crop(im.point(lambda a: 255 * (a > 8)).getbbox()); im.thumbnail((300, 300), Image.LANCZOS); d = distance_transform_edt(np.pad(np.asarray(im) > 90, 2)); e = d[d > 0]; m = (e * e).sum() / max(e.sum(), 1); return float(np.clip((22 - m) / 14, 0, 1))
def solto(p, T=0, hach=1.05, sat_=1.08, claro=.05, traco=1.15, risco=.75):
    """Para fundo escuro, sem papel em volta: o papel fica só por dentro do contorno e a aguada multiplica sobre ele.
    risco = lápis claro fino por fora, que separa o traço escuro do fundo."""
    # item fino é desenhado maior e reduzido: o traço fica leve e não come a lâmina nem a corda
    p = sem_farelo(p); fi = finura(p); T = T or round(460 + 300 * fi)
    e_ = T / 900; L = np.asarray(desenha(p, T, hach * (1 - .45 * fi), .5 - .35 * fi), float) / 255; im = Image.open(p).convert('RGBA'); b = im.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox(); im = im.crop(b); e = (T * .93) / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); q = Image.new('RGBA', (T, T)); q.paste(im, ((T - im.width) // 2, (T - im.height) // 2)); A = np.asarray(q, float) / 255; al = A[..., 3]; r = np.random.default_rng(3)
    ru = lambda s: (lambda n: n / np.abs(n).max())(G(r.normal(size=(T, T)), s)); w = G(al, 2.2 * e_) + 1e-3; C = np.stack([median_filter(G(A[..., k] * al, 2.2 * e_) / w, 3) for k in range(3)], -1); lum = C @ [.3, .59, .11]; m = al > .5; lo, hi = np.percentile(lum[m], [3, 96]); t = np.clip((lum - lo) / (hi - lo), 0, 1)
    # a cor continua a do objeto (couro marrom, vinho escuro), só um pouco mais clara para o traço aparecer
    t = np.clip(lum / np.clip(hi, .72, 1), 0, 1) ** .90; sat = C - lum[..., None]; mt = np.clip(1.35 - np.abs(sat).max(-1) * 8, 0, 1) * np.clip((G(lum, 3) - .13) / .14, 0, 1); t = t * (1 - mt) + np.clip(t ** (.76 - .24 * fi) * (1.05 + .10 * fi), 0, 1) * mt  # metal: mais claro que a cor dele no 3D
    deg = G(np.round(t * 4) / 4, .8) * .3 + t * .7; alvo = claro + (1 - claro) * deg; cor = alvo[..., None] + sat * (sat_ * (alvo / (lum + .08)).clip(0, 1.6))[..., None]
    cz = np.clip(1 - np.abs(sat).max(-1) * 13, 0, 1)[..., None]; cor = cor * (1 - cz) + alvo[..., None] * np.array([.90, .985, 1.20]) * cz
    papel = np.array([1.0, .945, .82]); gr = 1 + .05 * ru(1.0) + .07 * ru(14); cor = np.clip(cor * papel * gr[..., None], 0, 1)
    # pigmento acumulado por dentro da beira e pontos de papel sem tinta
    dentro = np.clip(1 - G(al, 5 * e_ * 1.6), 0, 1) * m; cor *= 1 - (.30 - .18 * fi) * dentro[..., None]; falha = np.clip(ru(1.1) + ru(7) * .7 - .72, 0, 1)[..., None] * 1.6; cor = cor * (1 - falha.clip(0, .5)) + papel * .95 * falha.clip(0, .5)
    la = np.clip(L[..., 3] * traco, 0, 1)
    if os.path.basename(p)[:-4] in LUZ:  # raio e faísca: luz fina não leva contorno escuro
        lz = np.clip((G(lum * al, 1) / (G(al, 1) + .05) - .42) / .2, 0, 1) * np.clip(1 - G(al, 7) * 1.6 + .35, 0, 1); la *= 1 - lz; cor = cor * (1 - lz[..., None]) + np.clip(C * 1.25 + .12, 0, 1) * lz[..., None]
    corpo = np.clip((G(al, .7) - .15) / .7, 0, 1); a0 = 1 - (1 - corpo) * (1 - la); x = (L[..., :3] * la[..., None] + cor * (corpo * (1 - la))[..., None]) / np.maximum(a0, 1e-3)[..., None]
    fora = np.clip(G(a0, 1.5) * 2.6, 0, 1) * (1 - a0); fora = fora * risco * np.clip(.72 + .55 * ru(9) + .35 * ru(1.2), .15, 1); o = a0 + fora; out = np.zeros((T, T, 4)); out[..., :3] = (x * a0[..., None] + np.array([.93, .80, .56]) * fora[..., None]) / np.maximum(o, 1e-3)[..., None]; out[..., 3] = o; return Image.fromarray((out.clip(0, 1) * 255).astype('uint8'))
def recorte(p, T=460, hach=1.1, sat_=1.0, claro=.36, traco=1.25, risco=.7, papel=(.86, .715, .50)):
    """O desenho do pergaminho recortado: papel e hachura só por dentro do contorno."""
    d = np.asarray(pinta(p, T, hach, sat_, claro, traco), float) / 255; im = Image.open(p).convert('RGBA'); b = im.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox(); im = im.crop(b); e = (T * .93) / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); q = Image.new('RGBA', (T, T)); q.paste(im, ((T - im.width) // 2, (T - im.height) // 2)); al = np.asarray(q, float)[..., 3] / 255
    r = np.random.default_rng(8); ru = lambda s: (lambda n: n / np.abs(n).max())(G(r.normal(size=(T, T)), s)); pp = np.array(papel) * (1 + .10 * ru(26) + .06 * ru(5) + .05 * ru(.9))[..., None]
    beira = np.clip(1 - G(al, 9 * T / 460), 0, 1) * (al > .5); pp = pp * (1 - .42 * beira[..., None] * np.array([.7, 1, 1.25])); corpo = np.clip((G(al, .7) - .15) / .7, 0, 1); a = d[..., 3:]
    a0 = 1 - (1 - corpo) * (1 - d[..., 3]); x = np.clip(d[..., :3], 0, 1) * a + pp * corpo[..., None] * (1 - a); x = x / np.maximum(a0, 1e-3)[..., None]
    fora = np.clip(G(a0, 1.4) * 2.4, 0, 1) * (1 - a0) * risco * np.clip(.75 + .5 * ru(9) + .3 * ru(1.2), .15, 1); o = a0 + fora; out = np.zeros((T, T, 4)); out[..., :3] = (x * a0[..., None] + np.array([.88, .74, .52]) * fora[..., None]) / np.maximum(o, 1e-3)[..., None]; out[..., 3] = o; return Image.fromarray((out.clip(0, 1) * 255).astype('uint8'))
if __name__ == '__main__':
    org, sai = sys.argv[1:3]; os.makedirs(sai, exist_ok=True)
    for i in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(org) if f.endswith('.png')): (pinta(f'{org}/{i}.png', 460, .52, 1.30, .27, 1.25) if os.environ.get('PEQ') == '1' else solto(f'{org}/{i}.png', risco=float(os.environ.get('RISCO', .75))) if os.environ.get('PEQ') == 'solto' else recorte(f'{org}/{i}.png') if os.environ.get('PEQ') == 'recorte' else pinta(f'{org}/{i}.png')).save(f'{sai}/{i}.png')
