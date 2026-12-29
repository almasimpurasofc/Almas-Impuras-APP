"""python lapis.py <pasta dos PNG> <pasta de saída> [ids…] → desenho a lápis sépia (tinta com transparência, para pôr sobre pergaminho).
Contorno do recorte + linhas internas (diferença de gaussianas) + três camadas de hachura pelo tom, com grão de papel."""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates, zoom
def risca(h, ang, passo, r, larg, onda):
    y, x = np.mgrid[0:h, 0:h].astype(float); a = np.radians(ang); u = x * np.cos(a) + y * np.sin(a) + onda; f = np.abs((u / passo) % 1 - .5) * 2; v = -x * np.sin(a) + y * np.cos(a); q = np.floor(u / passo).astype(int); k = r.uniform(.45, 1, 4096)[q % 4096]; m = r.uniform(0, 6.3, 4096)[q % 4096]; return np.clip((f - (1 - larg)) / .35, 0, 1) * k * (.62 + .38 * np.sin(v / 46 + m))
def desenha(p, T=900, hach=1.0, tremor=1.0):  # tremor baixo em lâmina: a linha não pode entortar
    im = Image.open(p).convert('RGBA'); b = im.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox(); im = im.crop(b); e = (T * .93) / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); q = Image.new('RGBA', (T, T)); q.paste(im, ((T - im.width) // 2, (T - im.height) // 2)); A = np.asarray(q, float) / 255; al = A[..., 3]
    r = np.random.default_rng(len(os.path.basename(p)) * 7 + ord(os.path.basename(p)[0])); L = (A[..., :3] ** 2.2 @ [.3, .55, .15]) ** (1 / 2.2); w = G(al, 9) + 1e-3; base = np.where(al > .5, L, G(L * al, 9) / w); m = al > .5; lo, hi = np.percentile(L[m], [3, 97]); t = np.clip((base - lo) / (hi - lo + 1e-3), 0, 1); med = np.median(t[m]); t = t ** (np.log(.62) / np.log(np.clip(med, .15, .9)))
    ruido = lambda s: (lambda n: n / np.abs(n).max())(G(r.normal(size=(T, T)), s)); wx, wy = ruido(26) * 2.6 * tremor, ruido(26) * 2.6 * tremor; Y, X = np.mgrid[0:T, 0:T].astype(float); torce = lambda M: map_coordinates(M, [Y + wy, X + wx], order=1, mode='nearest')
    ts = G(t, 2.2); d = G(t, 1.1) - G(t, 2.6); lin = np.clip(-d * 17 - .10, 0, 1) * m; g = np.hypot(np.gradient(G(t, 1.6), axis=0), np.gradient(G(t, 1.6), axis=1)); lin = np.maximum(lin, np.clip(g * 9 - .30, 0, .75) * m)
    s = G(al, 1.0); con = np.clip(np.hypot(np.gradient(s, axis=0), np.gradient(s, axis=1)) * 3.4, 0, 1); luz = np.clip(np.gradient(G(al, 6), axis=1) + np.gradient(G(al, 6), axis=0), -.06, .06) / .06; con *= .80 - .22 * luz; con = np.maximum(con, .45 * np.roll(con, (2, -1), (0, 1)))
    o = ruido(40) * 5; cam = 0
    for lim, ang, passo, larg, f in ((.80, 58, 6.6, .42, .50), (.52, 52, 5.2, .52, .72), (.32, -38, 5.6, .46, .70), (.16, 12, 4.8, .55, .75)): cam = np.maximum(cam, 0) + (1 - np.maximum(cam, 0)) * risca(T, ang, passo, r, larg, o) * f * np.clip((lim * hach - ts) / .16, 0, 1)
    tom = np.clip(.60 - ts, 0, 1) * .42; grao = np.clip(.80 + .42 * r.normal(size=(T, T)) * .5 + ruido(1.2) * .30, .35, 1.15); tinta = 1 - (1 - np.clip(torce(cam) * m, 0, 1)) * (1 - tom * m) * (1 - torce(lin) * .85) * (1 - np.clip(torce(con), 0, 1)); tinta = np.clip(tinta * grao, 0, 1) * np.clip(G(al, 3) * 4, 0, 1)
    out = np.zeros((T, T, 4)); out[..., :3] = np.array([.17, .092, .045]) + np.array([.10, .07, .05]) * (1 - tinta[..., None]); out[..., 3] = np.clip(tinta * 1.12, 0, 1) ** .82; return Image.fromarray((out * 255).astype('uint8'))
if __name__ == '__main__':
    org, sai = sys.argv[1:3]; os.makedirs(sai, exist_ok=True)
    for i in sys.argv[3:] or sorted(f[:-4] for f in os.listdir(org) if f.endswith('.png')): desenha(f'{org}/{i}.png').save(f'{sai}/{i}.png')
