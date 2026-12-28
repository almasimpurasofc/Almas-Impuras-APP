"""python faz.py <pasta> [hab|mag|ef] [ids…]   desenha os emblemas em PNG (3 processos): hab/<id>.png, mag/<id>.png e ef/<tipo>-<elemento>.png."""
import sys, os
from emblema import *
import hab1, hab2, magias, efeitos  # noqa: F401,E401
EL = {'Ar': 'ar', 'Água': 'agua', 'Terra': 'terra', 'Fogo': 'fogo', 'Eletricidade': 'eletricidade', 'Trevas': 'trevas', 'Luz': 'luz', 'Criação': 'criacao', 'Neutro': 'neutro'}
def um(t):
    q, k, c = t; s = sum(map(ord, k)) % 97
    if q == 'ef': im, a = pinta(efeitos.F[k][0](), c, 480, s), f'{k}-{EL[c]}'
    else: f, _, c = H[k]; im, a = pinta(f(), c, 640, s), k
    im.resize((288, 288), Image.LANCZOS).save(f'{sys.argv[1]}/{q}/{a}.png'); return a
if __name__ == '__main__':
    from multiprocessing import Pool
    q = sys.argv[2:3]; ids = sys.argv[3:]; [os.makedirs(f'{sys.argv[1]}/{x}', exist_ok=True) for x in ('hab', 'mag', 'ef')]
    L = [('mag' if k in magias.M else 'hab', k, '') for k in H if H[k][0].__module__ != 'prova'] + [('ef', k, c) for k in efeitos.F for c in EL]
    L = [t for t in L if (not q or t[0] == q[0]) and (not ids or t[1] in ids)]
    with Pool(3) as p: print(len(list(p.imap_unordered(um, L, 4))), 'ícones')
