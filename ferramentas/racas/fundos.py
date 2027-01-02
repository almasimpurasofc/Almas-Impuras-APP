# Cenários das raças (0.53.0), um por raça e nenhum igual aos das classes. Saem de pinturas em domínio público (CC0) do Cleveland Museum of Art
# e do Art Institute of Chicago, recortadas em 3:4, escurecidas e desfocadas, com o chão pintado aqui. python fundos.py <pasta das pinturas> <saída> [ids]
#   anao  Heinrich Hansen, The Slotskirken of Christiansborg (clevelandart.org/art/1995.66)      demonio  Albert Bierstadt, Mount Vesuvius at Midnight (1949.541)
#   elfo  Emil Carlsen, Wood Interior (1926.488)      halfling  George Inness, After a Summer Shower (artic.edu/artworks/64715)
#   humano  Hubert Robert, The Landing Place (57050)      meio-demonio  John Martin, Ruins of an Ancient City (clevelandart.org/art/1981.13)
#   meio-elfo  Corot, Souvenir of the Environs of Lake Nemi (59002)      meio-orc  Frederic Edwin Church, View of Cotopaxi (76571)      orc  Albert Bierstadt, Mount Starr King, Yosemite (1922.684)
import sys, os, numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
W, H = 864, 1152
cor = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
sua = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def fbm(s, fx, fy, oit=5):
    r = np.random.default_rng(s); o = np.zeros((H, W), np.float32); a = 1; t = 0
    for _ in range(oit): o += a * cv2.resize(r.random((int(fy) + 3, int(fx) + 3)).astype(np.float32), (W + 80, H + 80), interpolation=cv2.INTER_CUBIC)[40:-40, 40:-40]; t += a; a *= .5; fx *= 2; fy *= 2
    return np.clip((o / t - .5) * 1.9 + .5, 0, 1)
def pinta(c, r=3):   # pincelada (Kuwahara)
    c = np.clip(c, 0, 1).astype(np.float32); k = r + 1; M = []; V = []; l = c.mean(-1)
    for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        q = lambda z: cv2.blur(z, (k, k), anchor=(r if dx < 0 else 0, r if dy < 0 else 0), borderType=cv2.BORDER_REFLECT); m = q(l); V.append(q(l * l) - m * m); M.append(q(c))
    return np.take_along_axis(np.stack(M), np.argmin(np.stack(V), 0)[None, ..., None], 0)[0]
# recorte: x do meio e pé, altura (frações da pintura); cor que multiplica, ganho, saturação; chão (de, até, y, grama); limpa = pessoas e objetos a apagar (x0, y0, x1, y1)
T = {
    'anao': dict(cx=.5, y0=.02, y1=.99, t='#ffb978', g=1.05, s=.9, limpa=[(.38, .62, .54, .83), (.60, .74, .84, .91), (.25, .66, .31, .78), (.62, .66, .68, .78), (.15, .75, .24, .82)], luz=(432, 620, 260, 300, '#ff8a30', .2)),
    'demonio': dict(cx=.37, y0=0, y1=1, t='#ffd8d0', g=1.25, s=1.1),
    'elfo': dict(cx=.5, y0=.02, y1=.95, t='#c4e6d2', g=.86, s=1.25),
    'halfling': dict(cx=.54, y0=0, y1=.95, t='#fff0d2', g=1.02, s=1.1),
    'humano': dict(cx=.52, y0=.02, y1=.96, t='#ffe4c6', g=.98, s=1.1, chao=('#8a705c', '#2c2226', 925, 0)),
    'meio-demonio': dict(cx=.36, y0=0, y1=1, t='#b89ce0', g=1.1, s=.95, chao=('#43345a', '#15101f', 955, 0), luz=(600, 470, 300, 200, '#a03a6a', .2)),
    'meio-elfo': dict(cx=.42, y0=0, y1=1, t='#fff2cc', g=1.3, s=1.15, chao=('#5f7a3c', '#1b2a18', 930, 1)),
    'meio-orc': dict(cx=.34, y0=0, y1=1, t='#ffe6c6', g=1.22, s=1.1, chao=('#8d6c40', '#33241a', 920, 1)),
    'orc': dict(cx=.62, y0=0, y1=1, t='#dfe6b8', g=1.05, s=1.05, chao=('#5d6636', '#1c2114', 940, 1)),
}
def faz(k, pasta):
    o = T[k]; im = Image.open(f'{pasta}/{k.replace("-", "_")}.jpg').convert('RGB'); w, h = im.size
    im.thumbnail((2200, 2200), Image.LANCZOS); w, h = im.size; a = np.asarray(im).copy()
    if o.get('limpa'):
        m = np.zeros((h, w), 'uint8')
        for x0, y0, x1, y1 in o['limpa']: m[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)] = 255
        q = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA); q = cv2.inpaint(q, cv2.resize(m, (w // 4, h // 4)), 5, cv2.INPAINT_TELEA); q = cv2.resize(q, (w, h), interpolation=cv2.INTER_CUBIC); f = cv2.GaussianBlur(m, (0, 0), 7)[..., None] / 255.; a = (a * (1 - f) + q * f).astype('uint8')
    y0, y1 = int(o['y0'] * h), int(o['y1'] * h); l = (y1 - y0) * W / H; x0 = min(max(0, o['cx'] * w - l / 2), max(0, w - l)); x1 = min(w, x0 + l)
    c = cv2.resize(a[y0:y1, int(x0):int(x1)], (W, H), interpolation=cv2.INTER_AREA if l > W else cv2.INTER_CUBIC).astype(np.float32) / 255
    g = c.mean(-1, keepdims=True); c = (g + (c - g) * o['s']) * cor(o['t']) * o['g']
    if o.get('chao'):
        a1, b1, y, erva = o['chao']; n = fbm(5, 5, 60) * .5 + fbm(6, 40, 110) * .5; m = sua(y - 8, y + 26, Y + (fbm(7, 7, 4) - .5) * 44)[..., None]; t = np.clip((Y - y) / (H - y), 0, 1)[..., None]; q = (cor(a1) * (1 - t) + cor(b1) * t) * (.55 + .9 * n[..., None])
        if erva:
            v = np.zeros((H, W, 3), np.float32) - 1; r = np.random.default_rng(8)
            for gy in np.sort(r.uniform(y - 6, H + 20, 2600)):
                gx = r.uniform(0, W); e = (gy - y + 60) / 200; z = cor(a1) * (1.5 - e * .7) * r.uniform(.6, 1.25); cv2.line(v, (int(gx), int(gy)), (int(gx + r.uniform(-9, 9) * e), int(gy - r.uniform(14, 34) * e)), tuple(map(float, np.clip(z, 0, 1))), 1 + (e > .9), cv2.LINE_AA)
            f = cv2.GaussianBlur((v[..., :1] >= 0).astype(np.float32), (0, 0), .6)[..., None]; q = q * (1 - f) + np.maximum(v, 0) * f; m = np.maximum(m, f * .9)
        c = c * (1 - m) + pinta(q) * m
    c = np.clip(c, 0, 1).astype(np.float32); b = cv2.GaussianBlur(c, (0, 0), 3.2); p = sua(880, 1010, Y)[..., None]; c = b * (1 - p) + cv2.GaussianBlur(c, (0, 0), .8) * p   # longe desfocado, chão nítido
    if 'luz' in o: x, y, rx, ry, z, e = o['luz']; c = c + cor(z) * (e * np.exp(-((X - x) / rx) ** 2 - ((Y - y) / ry) ** 2))[..., None]
    d = ((X - W / 2) / (W * .8)) ** 2 + ((Y - H * .48) / (H * .74)) ** 2; c = c * (1 - .5 * np.clip(d, 0, 1))[..., None]
    return Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8'))
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    for k in sys.argv[3:] or T: faz(k, sys.argv[1]).save(f'{sys.argv[2]}/{k}-f.png')
