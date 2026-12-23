"""Monta dados/batidas.mp3 (batidas soltas e a mão chacoalhando) a partir de gravações reais CC0. Uso:
python3 ferramentas/sons_dados.py <pasta com dice29/ e ken/ e mad/>   (fontes em dados/LEIA-ME.txt)
Cada som fica num espaço próprio, com silêncio antes; dados3d.js acha o começo de cada um (o mp3 desloca alguns ms)."""
import subprocess, sys, json, numpy as np
R = sys.argv[1].rstrip('/') + '/'; SR = 44100
def le(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', R + f, '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=70', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def corta(f, t, d, pico=.92):
    x = le(f); i = int((t - .004) * SR); s = x[max(0, i):i + int(d * SR)].copy(); n = len(s); a, z = int(.0015 * SR), int(min(.03, d * .3) * SR)
    s[:a] *= np.linspace(0, 1, a); s[n - z:] *= np.linspace(1, 0, z) ** 1.6; return s * pico / np.abs(s).max()
d = lambda n: f'dice29/dice-{n}.wav'; k = lambda n: f'ken/Audio/{n}.ogg'
MESA = [(d(10), .055, .2), (d(3), .057, .15), (d(3), .212, .122), (d(20), .094, .134), (d(7), .18, .137), (d(7), .055, .121), (d(11), .222, .116), (d(19), .173, .111), (d(16), .057, .121), (d(2), .046, .1)]
BAQUE = [(k('die-throw-1'), .154, .12), (k('die-throw-3'), .073, .147), (k('die-throw-4'), .119, .15), ('mad/m3.flac', .261, .148)]   # corpo grave da madeira, por baixo das batidas fortes
DADO = [(d(28), .062, .042), (d(29), .046, .044), (d(12), .083, .04), (d(24), .058, .1)]   # dado com dado: mais agudas
MAO = [(k('dice-shake-1'), .01, 1.4), (k('dice-shake-2'), .01, 1.3)]
fita, mapa, pos = [], {}, 0
for nome, lista in (('mesa', MESA), ('baque', BAQUE), ('dado', DADO), ('mao', MAO)):
    for f, t, dur in lista:
        s = corta(f, t, dur); pre = int(.12 * SR); tot = int(np.ceil((len(s) + pre) / SR * 20 + 2) / 20 * SR)
        b = np.zeros(tot, np.float32); b[pre:pre + len(s)] = s; mapa.setdefault(nome, []).append([round(pos / SR, 3), round(len(s) / SR, 3)]); fita.append(b); pos += tot
x = np.concatenate(fita)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', 'dados/batidas.mp3'], input=x.tobytes(), check=True)
print(json.dumps(mapa, separators=(',', ':'))); print(round(pos / SR, 2), 's')
