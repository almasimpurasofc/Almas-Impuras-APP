"""python faz.py <pasta> [hab|ef] [ids…]   desenha em PNG de 288 px (3 processos): hab/<id>.png e ef/<tipo>-<elemento>.png."""
import sys, os
from pecas_hab import *
import hab1, hab2, hab3, hab4, efs  # noqa: F401,E401
EL = {'Ar': 'ar', 'Água': 'agua', 'Terra': 'terra', 'Fogo': 'fogo', 'Eletricidade': 'eletricidade', 'Trevas': 'trevas', 'Luz': 'luz', 'Criação': 'criacao', 'Neutro': 'neutro'}
def um(t):
    q, k, c = t
    if q == 'hab': f, _, c = H[k]; im, a = pinta_h(f(), c, 1024, seed=sum(map(ord, k)) % 97), k
    else: im, a = pinta_h(E_[k][0](c), c, 512, seed=sum(map(ord, k)) % 97), f'{k}-{EL[c]}'
    im.resize((288, 288), Image.LANCZOS).save(f'{sys.argv[1]}/{q}/{a}.png'); return a
if __name__ == '__main__':
    from multiprocessing import Pool
    q = sys.argv[2:3]; ids = sys.argv[3:]; [os.makedirs(f'{sys.argv[1]}/{x}', exist_ok=True) for x in ('hab', 'ef')]
    L = [('hab', k, '') for k in H if q != ['ef'] and (not ids or k in ids)] + [('ef', k.split(':')[0], c) for k in E_ for c in EL if q != ['hab'] and (not ids or k in ids or f'{k}:{EL[c]}' in ids)]
    with Pool(3) as p: print(len(list(p.imap_unordered(um, L, 4))), 'ícones')
