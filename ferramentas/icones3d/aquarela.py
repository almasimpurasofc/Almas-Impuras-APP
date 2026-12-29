"""python aquarela.py <pasta dos PNG> <pasta de saída> [ids…] → lápis colorido com aquarela, para pôr sobre pergaminho.
PEQ=1 = versão para a lista (traço grosso, pouca hachura, cor sóbria).
Experimento a pedido do dono (nada disto está no app): o traço é o de lapis.py, a cor é aguada da própria imagem."""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, median_filter, map_coordinates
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
if __name__ == '__main__':
    org, sai = sys.argv[1:3]; os.makedirs(sai, exist_ok=True)
    for i in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(org) if f.endswith('.png')): (pinta(f'{org}/{i}.png', 460, .52, 1.30, .27, 1.25) if os.environ.get('PEQ') else pinta(f'{org}/{i}.png')).save(f'{sai}/{i}.png')
