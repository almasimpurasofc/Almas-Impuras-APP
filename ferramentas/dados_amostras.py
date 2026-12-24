"""Miniaturas dos designs de dado: dados/amostras.webp (uma por design, na ordem de ESTILOS em src/dados3d.js).
Rodar depois de python3 build.py, na raiz, quando um design mudar ou entrar: python3 ferramentas/dados_amostras.py (precisa de playwright e Pillow)."""
import base64, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
L = 120
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    p = b.new_page(viewport={'width': 600, 'height': 900}, device_scale_factor=2, service_workers='block')
    def serve(r):
        f = Path(r.request.url.split('?')[0].split('#')[0].removeprefix('https://teste.local/') or 'index.html')
        r.fulfill(path=f) if r.request.url.startswith('https://teste.local/') and f.is_file() else r.abort()
    p.route('**/*', serve); p.add_init_script("localStorage.setItem('ficha:convidado','1');localStorage.setItem('ficha:notas','x')"); p.add_init_script(path='teste/entra.js')
    p.goto('https://teste.local/'); p.wait_for_function('window.aba&&aba.n===0'); p.evaluate('Dados3D.abrir()'); p.wait_for_timeout(1500)
    nomes = p.evaluate('Dados3D.designs'); fitas = Image.new('RGBA', (L * len(nomes), L))
    for i, k in enumerate(nomes):
        im = Image.open(io.BytesIO(base64.b64decode(p.evaluate('k=>Dados3D.retrato(k)', k).split(',')[1]))).convert('RGBA'); im = im.crop(im.getbbox()); m = max(im.size); q = Image.new('RGBA', (m, m)); q.paste(im, ((m - im.width) // 2, (m - im.height) // 2))
        fitas.paste(q.resize((L - 8, L - 8), Image.LANCZOS), (i * L + 4, 4))
    fitas.save('dados/amostras.webp', quality=86, method=6); print(len(nomes), 'designs ·', Path('dados/amostras.webp').stat().st_size // 1024, 'KB'); b.close()
