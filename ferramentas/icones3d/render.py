"""python render.py <pasta> [tamanho] [ids…]  → um PNG transparente por item. ROT/PARTE=i/n para dividir."""
import sys, os, time, traceback; AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from base import *
import importlib
I = {}
for m in ('armas', 'vestes', 'coisas', 'mundanos', 'roupas3d', 'corpo3d', 'armaduras3d', 'animais3d', 'comidas3d', 'armas3d', 'coisas3d', 'lugares3d', 'mundanos3d', 'transportes3d', 'oficios3d', 'punho3d', 'manoplas3d', 'terceira3d', 'escudos3d'):
    if os.path.exists(os.path.join(AQUI, m + '.py')): I.update(importlib.import_module(m).I)
if __name__ == '__main__':
    pasta, tam = sys.argv[1], int(sys.argv[2]); ids = sys.argv[3:] or list(I)
    for id in ids:
        f, r, g, i = I[id]; t = time.time()
        try: nova(); f(); bpy.context.view_layer.update(); gira_tudo(r, g, i); fotografa(f'{pasta}/{id}.png', tam, amostras=int(os.environ.get('AM', 96))); print('ok', id, round(time.time() - t, 1), flush=True)
        except Exception: print('ERRO', id, traceback.format_exc()[-900:], flush=True)
