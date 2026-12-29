"""python empacota.py <pasta>: leva as folhas para itensfx/ e grava src/itens-fx-dados.js (quadros por segundo e paleta de cada efeito)."""
import sys, json, shutil
from pathlib import Path
from efeitos import FX
R = Path(__file__).resolve().parents[2]; p = Path(sys.argv[1]); d = R / 'itensfx'; d.mkdir(exist_ok=True); n = 0
for id in FX:
    for x in ('', '-m'): shutil.copy(p / f'{id}{x}.webp', d); n += (d / f'{id}{x}.webp').stat().st_size
(R / 'src/itens-fx-dados.js').write_text('/* GERADO por ferramentas/efeitos_itens/empacota.py: [quadros por segundo, paleta do escuro ao claro] */\nconst FXD=' + json.dumps({k: [f, list(c)] for k, (_, f, c) in FX.items()}, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(FX), 'efeitos', n // 1024, 'KB')
