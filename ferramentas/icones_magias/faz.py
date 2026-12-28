"""python faz.py <pasta> <tamanho> [começo dos ids…]  (acima de 400 px desenha no dobro e reduz)"""
import sys, os, traceback; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import luz
os.makedirs(sys.argv[1], exist_ok=True); n = int(sys.argv[2])
for k in [k for k in luz.M if len(sys.argv) < 4 or any(k == a or (a[-1] == '*' and k.startswith(a[:-1])) for a in sys.argv[3:])]:
    f, nome, cor, num = luz.M[k]
    try: luz.pinta(f(), cor, n * 2 if n > 400 else n, 3 + sum(map(ord, k)) % 40, num).resize((n, n), 3).save(f'{sys.argv[1]}/{k}.png'); print('ok', k, flush=True)
    except Exception: print('ERRO', k, traceback.format_exc()[-400:], flush=True)
