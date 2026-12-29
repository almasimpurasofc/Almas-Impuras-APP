"""Base dos efeitos mágicos dos itens: tudo é calculado aqui, uma vez, e vira uma folha de quadros em tons de cinza
(v = lugar na paleta, a = opacidade). O app só pinta com a cor e mostra: nada é calculado na placa de vídeo do celular."""
import numpy as np
from scipy import ndimage as nd
S, N, SAI, MINI = 320, 48, 160, 96     # lado do desenho, quadros por volta, lado final e o da lista de escolha
Z = S / 256
TAU = 2 * np.pi
Yp, Xp = np.mgrid[0:S, 0:S]; X = (Xp + .5) / S * 2 - 1; Y = 1 - (Yp + .5) / S * 2     # -1 a 1, y para cima
Rr = np.hypot(X, Y); G = np.arctan2(Y, X)
sat = lambda v: np.clip(v, 0, 1)
def ss(a, b, v): v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v)
bl = lambda v, s: nd.gaussian_filter(v, s * S / 256, mode='nearest')
def campo(sem, beta=1.6, lo=1, hi=64, n=S):
    """campo aleatório que se repete nas bordas, 0 a 1, com contraste uniforme"""
    r = np.random.default_rng(sem); f = np.fft.fftfreq(n) * n; k = np.hypot(*np.meshgrid(f, f)); k[0, 0] = 1
    a = k ** -beta * (k >= lo) * (k <= hi); a[0, 0] = 0
    v = np.fft.ifft2(np.fft.fft2(r.normal(size=(n, n))) * a).real; return v / v.std()
um = lambda v: .5 + .5 * np.tanh(v * .8)
def pega(t, x, y):
    """lê um campo periódico: uma volta inteira a cada 2 unidades"""
    n = t.shape[0]; return nd.map_coordinates(t, [(-y * .5 % 1) * n, (x * .5 % 1) * n], order=1, mode='grid-wrap')
class Vivo:
    """campo que muda com o tempo e volta ao começo no fim da volta"""
    def __init__(s, sem, beta=1.6, lo=1, hi=64): s.a, s.b, s.c = (campo(sem + i, beta, lo, hi) for i in range(3))
    def __call__(s, u, x=X, y=Y, k=1): return um((pega(s.a, x, y) * np.cos(TAU * u * k) + pega(s.b, x, y) * np.sin(TAU * u * k) + .6 * pega(s.c, x, y)) / 1.17)
class Cam:
    def __init__(s): s.v = np.zeros((S, S)); s.a = np.zeros((S, S))
    def sobre(s, v, a): s.v = v * a + s.v * (1 - a); s.a = a + s.a * (1 - a)
    def luz(s, i, v0=.46, v1=1., forca=1.15):
        i = np.maximum(i, 0); a = 1 - np.exp(-i * forca); v = v0 + (v1 - v0) * (1 - np.exp(-np.maximum(i - .35, 0) * .9)); s.v = s.v + v * a * (1 - s.v); s.a = s.a + a * (1 - s.a)
def ponto(i, x, y, r, k=1.):
    """grão de luz com halo, somado em i"""
    R = r * 5; x0, x1 = (np.array([x - R, x + R]) + 1) * S / 2; y0, y1 = (1 - np.array([y + R, y - R])) * S / 2
    q = (slice(max(int(y0), 0), max(min(int(y1) + 2, S), 0)), slice(max(int(x0), 0), max(min(int(x1) + 2, S), 0)))
    d = ((X[q] - x) ** 2 + (Y[q] - y) ** 2) / r ** 2; i[q] += k * (1.8 * np.exp(-d * 1.4) + .32 * np.exp(-d * .2)) * ss(25, 16, d)
def estrela(i, x, y, r, k=1., g=0.):
    """brilho de quatro pontas"""
    a, b = X - x, Y - y; c, s = np.cos(g), np.sin(g); a, b = np.abs(a * c + b * s) / r, np.abs(b * c - a * s) / r
    d = np.hypot(a, b); i += k * ss(1, .0, d) * (2.4 * np.exp(-b * 34 - a * 2.4) + 2.4 * np.exp(-a * 34 - b * 2.4) + 1.6 * np.exp(-d * d * 90) + .35 * np.exp(-d * d * 9))
def relevo(d, esp=.085, luz=(-.5, .62, .6), brilho=30, base=(.16, .62), z=.09):
    """d = distância (negativa dentro). Volta (v, a): líquido arredondado, com sombra, luz e reflexo"""
    h = np.sqrt(np.maximum(1 - np.clip(1 + d / esp, 0, 1) ** 2, 0)); h = np.where(d > 0, 0, h); h = bl(h, 1.1)
    gy, gx = np.gradient(h * esp, 2 / S); n = np.stack([-gx, gy, np.full_like(gx, z * 9)]); n /= np.linalg.norm(n, axis=0)
    L = np.array(luz) / np.linalg.norm(luz); df = np.maximum((n * L[:, None, None]).sum(0), 0); m = L + [0, 0, 1]; m /= np.linalg.norm(m); es = np.maximum((n * m[:, None, None]).sum(0), 0) ** brilho
    rm = np.maximum((n * (np.array([.7, -.45, .4]) / .92)[:, None, None]).sum(0), 0) ** 6
    return sat(base[0] + (base[1] - base[0]) * df ** 1.2 + es * .9 + rm * .16), ss(.012, -.004, d)
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def fluido(fonte, forca=None, passos=2, aquece=70, dt=.055, sobe=1., gira=.35, esfria=.985, some=.0, sem=0, fecha=14, vento=0.):
    """fluido incompressível (projeção por Fourier). fonte(k)=(calor a repor), forca(k, u, v)=(fu, fv). Devolve N quadros que emendam."""
    n = S; f = np.fft.fftfreq(n) * n; kx, ky = np.meshgrid(f, f); k2 = kx ** 2 + ky ** 2; k2[0, 0] = 1
    u = np.zeros((n, n)); v = np.zeros((n, n)); T = np.zeros((n, n)); fim = ss(0, .22, (1 - Y) / 2) if sobe else 1.
    out = []; tot = N + fecha
    def leva(q, u, v, k): return nd.map_coordinates(q, [Yp + v * k, Xp - u * k], order=1, mode='grid-wrap')
    for k in range(-aquece, tot):
        for j in range(passos):
            w = k + j / passos; T = np.maximum(T, fonte(w)); c = dt * n / 2 / passos
            v += dt * sobe * 6 * T / passos
            wz = (np.roll(v, -1, 1) - np.roll(v, 1, 1) + np.roll(u, -1, 0) - np.roll(u, 1, 0)) / 2; aw = np.abs(wz); ex = (np.roll(aw, -1, 1) - np.roll(aw, 1, 1)) / 2; ey = -(np.roll(aw, -1, 0) - np.roll(aw, 1, 0)) / 2; m = np.hypot(ex, ey) + 1e-5
            u += gira * Z * ey / m * wz; v -= gira * Z * ex / m * wz
            if forca: fu, fv = forca(w, u, v); u += fu * dt; v += fv * dt
            u += vento * dt
            U, V = np.fft.fft2(u), np.fft.fft2(-v); D = (kx * U + ky * V) / k2; u = np.fft.ifft2(U - kx * D).real; v = -np.fft.ifft2(V - ky * D).real
            u0, v0 = u, v; u, v = leva(u0, u0, v0, c) * .995, leva(v0, u0, v0, c) * .995; T = np.maximum(leva(T, u, v, c) * esfria - some, 0) * (.9 + .1 * fim if sobe else 1); u *= fim ** .1 if sobe else 1; v *= fim ** .1 if sobe else 1
        if k >= 0: out.append(T.copy())
    out = np.array(out)
    for k in range(fecha): p = ss(0, 1, (k + .5) / fecha); out[k] = out[k] * p + out[N + k] * (1 - p)
    return out[:N]
