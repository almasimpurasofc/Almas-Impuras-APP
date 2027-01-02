# Mechas das raças em camadas próprias (0.53.0.1): o cabelo nunca puxa a pele do ombro. Usado por empacota.py.
# M[raça] = [mulher, homem]; cada mecha = (onde, raio, pontos sobre o cabelo), em pixels da folha; onde: 'f' na frente do corpo, 't' atrás, 'T' atrás e presa ao tronco (ponta que aparece embaixo do braço)
import numpy as np, cv2
M = {
 'anao': [[('f', 20, [(133, 190), (140, 225), (150, 255), (158, 280), (166, 314)]), ('f', 18, [(225, 212), (234, 240), (244, 272), (252, 306)]), ('t', 26, [(118, 165), (106, 195), (94, 228)])],
          [('f', 62, [(388, 140), (380, 185), (356, 230), (338, 262)]), ('f', 30, [(455, 115), (482, 143), (522, 152)])]],
 'demonio': [[('f', 13, [(226, 215), (230, 250), (228, 280), (223, 300)]), ('f', 13, [(304, 220), (299, 255), (292, 280), (287, 305)]), ('t', 20, [(214, 190), (208, 220), (203, 250)])],
             [('f', 13, [(493, 140), (500, 175), (511, 205), (512, 230)]), ('f', 13, [(572, 120), (576, 160), (578, 200), (582, 230)]), ('t', 18, [(483, 110), (480, 140), (470, 166)]), ('t', 18, [(594, 110), (600, 145), (606, 172)])]],
 'elfo': [[('f', 9, [(130, 175), (135, 210), (133, 240)]), ('t', 34, [(122, 130), (112, 165), (98, 200)]), ('t', 24, [(200, 130), (196, 170), (190, 208)]), ('T', 26, [(104, 292), (112, 335), (107, 372)])],
          [('t', 30, [(365, 80), (378, 115), (393, 139)]), ('t', 18, [(284, 75), (292, 110), (300, 140)])]],
 'humano': [[('t', 48, [(203, 148), (220, 180), (232, 215), (235, 252)]), ('t', 26, [(118, 205), (108, 225), (102, 242)])],
            [('t', 42, [(338, 40), (328, 80), (332, 125), (326, 162)]), ('t', 26, [(444, 130), (455, 146), (468, 162)])]],
 'meio-demonio': [[('t', 46, [(105, 165), (82, 220), (52, 275), (40, 330), (55, 385)]), ('f', 11, [(190, 175), (191, 205), (180, 228), (179, 248)]), ('t', 20, [(196, 150), (200, 190), (202, 232)]), ('T', 20, [(214, 322), (212, 375)])],
                  [('t', 22, [(346, 75), (346, 110), (353, 145), (356, 166)]), ('t', 26, [(440, 95), (445, 125), (438, 157)])]],
 'meio-elfo': [[('t', 26, [(130, 165), (122, 195), (113, 216)]), ('t', 16, [(130, 183), (118, 190), (100, 208), (65, 207), (25, 194)]), ('t', 20, [(203, 170), (203, 200), (206, 222)]), ('t', 9, [(211, 184), (222, 200), (214, 223)]), ('T', 30, [(82, 252), (60, 266), (30, 262)]), ('T', 26, [(84, 275), (70, 290), (60, 303)])],
               [('f', 18, [(405, 128), (405, 150), (397, 172), (385, 192), (372, 212)]), ('f', 9, [(326, 130), (333, 150), (338, 173)]), ('t', 24, [(324, 110), (319, 140), (308, 158)]), ('t', 15, [(318, 126), (297, 142), (278, 148), (255, 155), (238, 169)]), ('t', 14, [(416, 110), (426, 130), (421, 161)])]],
 'meio-orc': [[('f', 15, [(143, 200), (148, 235), (158, 260), (163, 285), (170, 308)]), ('f', 12, [(140, 215), (147, 250), (151, 276)]), ('t', 20, [(142, 195), (132, 220), (124, 236)]), ('t', 32, [(235, 130), (246, 175), (243, 215), (252, 254)]), ('t', 24, [(216, 205), (224, 248)])],
              [('t', 26, [(378, 105), (372, 135), (362, 166)]), ('f', 11, [(443, 138), (445, 155), (446, 179)]), ('t', 16, [(470, 85), (478, 110), (489, 127)])]],
 'orc': [[('f', 15, [(149, 215), (155, 250), (165, 275), (172, 305), (176, 322)]), ('f', 12, [(145, 228), (152, 262), (155, 282)]), ('t', 20, [(147, 205), (138, 230), (130, 246)]), ('t', 34, [(245, 140), (252, 190), (245, 230), (257, 268)]), ('t', 24, [(226, 215), (236, 262)])],
         [('t', 28, [(408, 110), (400, 140), (392, 172)]), ('f', 11, [(477, 140), (479, 160), (480, 185)]), ('t', 16, [(508, 82), (516, 110), (527, 132)])]],
}
# X = orelha, brinco, presilha e alto da cabeça: nunca vão com a mecha
X_ = {
 'anao': [[[(137, 160), (140, 182)]], []], 'demonio': [[[(216, 172), (236, 185), (240, 200)]], [[(592, 74), (572, 95)]]],
 'elfo': [[[(104, 92), (118, 116), (128, 138)], [(208, 110), (203, 126)], [(140, 95), (150, 150)]], [[(378, 18), (360, 50), (352, 78)], [(335, 30), (345, 70)]]],
 'humano': [[[(184, 104), (194, 124), (198, 140)], [(150, 108), (172, 122), (178, 142)], [(188, 160), (184, 182), (172, 184)]], [[(358, 18), (350, 34), (347, 54)], [(372, 30), (368, 62)], [(360, 80), (364, 104), (354, 98)]]],
 'meio-demonio': [[[(97, 149), (112, 160), (121, 175), (120, 190)], [(125, 130), (150, 120)]], [[(447, 69), (428, 82), (420, 96)], [(350, 55), (362, 95)]]],
 'meio-elfo': [[[(134, 156), (136, 168)], [(214, 124), (200, 145), (198, 166)]], [[(326, 55), (335, 100), (333, 108)], [(424, 56), (410, 85), (408, 108)]]],
 'meio-orc': [[[(230, 172), (218, 185), (214, 200)], [(142, 172), (148, 190)]], [[(360, 64), (372, 82), (380, 102)], [(472, 62), (468, 82)]]],
 'orc': [[[(245, 176), (230, 192), (222, 208)], [(146, 178), (152, 200)]], [[(376, 60), (395, 75), (405, 100)], [(516, 60), (505, 78)]]],
}
def dist(ps, h, w):   # distância de cada pixel à linha
    m = np.full((h, w), 255, 'uint8'); cv2.polylines(m, [np.int32(ps)], False, 0, 1); return cv2.distanceTransform(m, cv2.DIST_L2, 5)
def perto(a, tem):    # cor do pixel mais próximo entre os que servem
    _, l = cv2.distanceTransformWithLabels((~tem).astype('uint8'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); y, x = np.nonzero(tem); t = np.zeros(l.max() + 1, int); t[l[y, x]] = y * a.shape[1] + x; return a.reshape(-1, a.shape[2])[t[l]]
def separa(im, n, FG, ax, ay):
    """im = figuras (RGBA); devolve corpo sem as mechas e as camadas [nome, x, y, recorte]"""
    a = np.asarray(im).astype(np.float32); h, w = a.shape[:2]; al = a[..., 3] / 255; cor = np.where(al[..., None] > .3, a[..., :3], [255, 0, 255]).astype('uint8'); corpo = a.copy(); cam = []
    for i, f in enumerate(FG):
        L = M[n][i]; q = lambda l: [(x - ax, y - ay) for x, y in l]; c = f['c']; cx, cy = c[0] - ax, c[1] - ay; Y, X = np.mgrid[0:h, 0:w]; E = np.hypot((X - cx) / c[2], (Y - cy) / c[3]); D = [dist(p, h, w) for _, _, p in L]
        g = np.full((h, w), cv2.GC_PR_BGD, 'uint8'); R = np.array([r for _, r, _ in L]); g[np.min([d / r for d, r in zip(D, R)], 0) < .55] = cv2.GC_PR_FGD
        for l in X_[n][i]: g[dist(l, h, w) < 5] = cv2.GC_BGD
        for k in 'bp':
            for l in f[k]: g[dist(q(l), h, w) < 5] = cv2.GC_BGD
        g[dist([(f['n'][0] - ax, f['n'][1] - ay + 14), (f['q'][0] - ax, f['q'][1] - ay)], h, w) < 7] = cv2.GC_BGD; g[E < .62] = cv2.GC_BGD; g[al < .1] = cv2.GC_BGD; g[np.min(D, 0) < 1.6] = cv2.GC_FGD; g[(al < .1)] = cv2.GC_BGD
        ys, xs = np.nonzero(np.min([d / r for d, r in zip(D, R)], 0) < 1.5); y0, y1, x0, x1 = max(0, ys.min() - 20), ys.max() + 20, max(0, xs.min() - 20), xs.max() + 20
        s = g[y0:y1, x0:x1].copy(); cv2.grabCut(cor[y0:y1, x0:x1].copy(), s, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); pelo = np.zeros((h, w), bool); pelo[y0:y1, x0:x1] = (s == 1) | (s == 3)
        rel = np.array([d / r for d, r in zip(D, R)]); dono = rel.argmin(0); dentro = pelo & (rel.min(0) < 1); raiz = np.min([np.hypot(X - p[0][0], Y - p[0][1]) for o, _, p in L if o != 'T'] or [E * 99], 0)
        for lado in 't', 'f':
            m = dentro & np.isin(dono, [j for j, (o, _, _) in enumerate(L) if o.lower() == lado])
            nc, lb, st, _ = cv2.connectedComponentsWithStats(m.astype('uint8'), connectivity=8)
            for k in range(1, nc):
                if st[k, 4] < 25: m[lb == k] = False
            if not m.any(): continue
            m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8')) > 0; suave = cv2.GaussianBlur(cv2.dilate(m.astype('uint8'), np.ones((3, 3), 'uint8')).astype(np.float32), (0, 0), .8)
            out = a.copy(); out[..., 3] = a[..., 3] * suave
            fica = (E < 1.12) | (raiz < (13 if lado == 'f' else 0)); tira = cv2.dilate(m.astype('uint8'), np.ones((5, 5), 'uint8')).astype(bool) & ~fica
            if lado == 't':
                fio = (cv2.distanceTransform((~m).astype('uint8'), cv2.DIST_L2, 5) < 9) & (al < .93) & (al > 0); out[fio, 3] = a[fio, 3]; m0 = m | fio   # os fios finos da borda vão junto
                # passa 12 px por baixo do corpo, para nada abrir quando balança
                fd = cv2.distanceTransform(((al > .5) | m0).astype('uint8'), cv2.DIST_L2, 5); faixa = np.where(Y < cy + c[3] * .55, 12, np.clip(3 + (fd - 5) * .8, 3, 12))   # afina perto da beira do ombro; na cabeça nada desliza
                sob = (cv2.distanceTransform((~m).astype('uint8'), cv2.DIST_L2, 5) < faixa) & (al > .6) & ~m0; p = perto(a, m & (al > .9)); out[sob] = p[sob]; out[sob, 3] = 255; out = out; tira = (m | fio) & ~fica
                corpo[..., 3] *= 1 - cv2.GaussianBlur(tira.astype(np.float32), (0, 0), .7)
            else:
                p = perto(corpo, ~tira); liso = cv2.GaussianBlur(np.where(tira[..., None], p, corpo), (0, 0), 1.6); corpo = np.where(tira[..., None], liso, corpo)
            ys, xs = np.nonzero(out[..., 3] > 2); by, bx = max(0, ys.min() - 2), max(0, xs.min() - 2); cam.append([('tr' if lado == 't' else 'fr') + str(i + 1), int(bx), int(by), out[by:ys.max() + 3, bx:xs.max() + 3]])
    cam.sort(key=lambda c: (c[0][0] == 'f', c[0])); return corpo, cam
def folha(corpo, cam):   # tudo numa imagem só: o corpo em cima, as mechas em fileiras embaixo
    h, w = corpo.shape[:2]; x = y = alt = 0; P = []
    for nome, bx, by, r in cam:
        if x + r.shape[1] > w: x = 0; y += alt + 2; alt = 0
        P.append((x, h + 2 + y)); x += r.shape[1] + 2; alt = max(alt, r.shape[0])
    F = np.zeros((h + 2 + y + alt, w, 4), np.float32); F[:h] = corpo
    for (px, py), (_, _, _, r) in zip(P, cam): F[py:py + r.shape[0], px:px + r.shape[1]] = r
    return F.clip(0, 255).round().astype('uint8'), P
