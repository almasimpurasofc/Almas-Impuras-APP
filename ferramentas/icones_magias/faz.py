import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import luz
os.makedirs(sys.argv[1], exist_ok=True); n = int(sys.argv[2])
for k in sys.argv[3:] or luz.M: f, nome, cor, num = luz.M[k]; luz.pinta(f(), cor, n * 2, 3 + sum(map(ord, k)) % 40, num).resize((n, n), 3).save(f'{sys.argv[1]}/{k}.png'); print('ok', k)
