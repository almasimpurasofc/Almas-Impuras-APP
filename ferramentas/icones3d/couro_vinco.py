"""Couro sem costura, ladrilhável, tirado da parte lisa de fabric_leather_02 (CC0, Poly Haven)."""
import glob, os
import numpy as np
from PIL import Image
CC0 = os.environ.get('CC0') or os.path.expanduser('~/.cache/icones-cc0')
f = [x for x in glob.glob(f'{CC0}/tex/fabric_leather_02/**/*.*', recursive=True) if 'diff' in x.lower() or '_col' in x.lower()][0]; m = Image.open(f).convert('RGB'); w, h = m.size; a = np.asarray(m.crop((int(w * .43), 0, int(w * .97), int(h * .54))).resize((512, 512)))
a = np.concatenate([a, a[:, ::-1]], 1); a = np.concatenate([a, a[::-1]], 0); os.makedirs(f'{CC0}/tex/couro_vinco', exist_ok=True); Image.fromarray(a).save(f'{CC0}/tex/couro_vinco/couro_vinco_diff.png')
