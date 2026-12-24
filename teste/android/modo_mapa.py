"""Modo mapa no Android de verdade (emulador): liga, usa cada ferramenta, volta ao aplicativo. Roda em .github/workflows/teste-mapa.yml.
Fotos em fotos/. Uso local: um aparelho no adb e python3 teste/android/modo_mapa.py <apk>."""
import re, subprocess, sys, time, os
import xml.etree.ElementTree as ET
APP = 'com.almasimpuras.ficha'; falhas = []; os.makedirs('fotos', exist_ok=True); num = 0
def adb(*a, b=False):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=90); return r.stdout if b else r.stdout.decode(errors='replace')
def sh(c): return adb('shell', c)
def foto(n):
    global num; num += 1; open(f'fotos/{num:02d}-{n}.png', 'wb').write(adb('exec-out', 'screencap', '-p', b=True))
def nos(de_novo=True):
    sh('uiautomator dump /sdcard/u.xml'); x = sh('cat /sdcard/u.xml'); r = []
    try: raiz = ET.fromstring(x[x.index('<?xml'):])
    except Exception: return r
    for n in raiz.iter('node'):
        m = list(map(int, re.findall(r'-?\d+', n.get('bounds', '')))); 
        for t in {(n.get('text') or '').strip(), (n.get('content-desc') or '').strip()} - {''}:   # com o medidor ligado o botão redondo mostra o número
            if len(m) == 4: r.append((t, m))
    # a tela inicial do emulador às vezes trava e o aviso do Android cobre o app: "Wait" só nesse caso (travamento do nosso app continua aparecendo)
    if de_novo and any('Pixel Launcher' in t for t, _ in r):
        e = [m for t, m in r if t == 'Wait']
        if e: sh(f'input tap {(e[0][0] + e[0][2]) // 2} {(e[0][1] + e[0][3]) // 2}'); time.sleep(1); return nos(False)
    return r
def acha(t, seg=20, exato=False):
    fim = time.time() + seg
    while True:
        for x, m in nos():
            if (x == t if exato else t.lower() in x.lower()): return x, m
        if time.time() > fim: return None
def toca(t, seg=20, exato=False, ms=0):
    a = acha(t, seg, exato)
    if not a: return False
    x, y = (a[1][0] + a[1][2]) // 2, (a[1][1] + a[1][3]) // 2; sh(f'input swipe {x} {y} {x} {y} {ms}' if ms else f'input tap {x} {y}'); time.sleep(1); return True
def rola(x=300): h = tam()[1]; sh(f'input swipe {x} {h*3//4} {x} {h//4} 400'); time.sleep(1)   # o painel abre do lado do botão
def tam():
    m = re.findall(r'cur=(\d+)x(\d+)', sh('dumpsys window displays')); return tuple(map(int, m[0]))
def confere(n, ok, x=''):
    print('ok ' if ok else 'FALHOU', n, '' if ok else x, flush=True)
    if not ok: falhas.append(n); foto('falhou')
def render():
    p = [l for l in sh('ps -A -o PID,NAME').splitlines() if 'sandboxed_process' in l]
    return sum(int((re.findall(r'TOTAL PSS:\s+(\d+)', sh('dumpsys meminfo ' + l.split()[0])) or [0])[0]) for l in p) // 1024
def entra():
    fim = time.time() + 90
    while time.time() < fim:
        if acha('Modo mapa (tablet)', 0): return True
        for t in ('Entrar como convidado', 'Continuar assim mesmo', 'Allow', 'Wait'): 
            if toca(t, 0, t in ('Allow', 'Wait')): break
        time.sleep(1)
    return False

adb('install', '-r', sys.argv[1]); sh(f'pm grant {APP} android.permission.POST_NOTIFICATIONS'); adb('logcat', '-c')
sh('settings put secure immersive_mode_confirmations confirmed')   # aviso do Android na primeira tela cheia
sh(f'am start -n {APP}/.MainActivity')
confere('a abertura mostra Modo mapa', entra(), [t for t, _ in nos()]); foto('abertura'); antes = render()
toca('Modo mapa (tablet)'); foto('salas'); confere('a escolha de sala abre', bool(acha('Abrir o Owlbear')))
sh('svc wifi disable'); sh('svc data disable'); time.sleep(3)   # sem rede: testa as nossas ferramentas sem visitar o site do Owlbear, que não aceita acesso automático
toca('Abrir o Owlbear'); time.sleep(8); foto('mapa')
a = acha('Ferramentas do mapa'); confere('o mapa abre com o botão redondo', bool(a), nos())
confere('as barras do sistema somem', not re.search(r'type=(statusBars|navigationBars).*visible=true', '\n'.join(l for l in sh(f'dumpsys window').splitlines() if 'InsetsSource ' in l and 'mRequested' in l)))
confere('a tela fica acesa', 'KEEP_SCREEN_ON' in sh('dumpsys window windows'))
print('   navegador (MB): abertura', antes, '· só o mapa', render(), flush=True)
toca('Ferramentas do mapa'); foto('painel')
confere('o painel abre com as qualidades', all(acha(t, 3) for t in ('Nítido', 'Equilibrado', 'Máximo desempenho')))
toca('Medidor de fluidez'); toca('Fechar as ferramentas'); time.sleep(4); foto('medidor')
toca('Ferramentas do mapa'); toca('Deitada'); time.sleep(2); w, h = tam(); d = w > h; toca('Em pé'); time.sleep(4)
# em pé numa tela deitada: faixas pretas até girar o tablet, com um aviso do Android por cima que não entra na leitura da tela
f = acha('Fechar as ferramentas') or ('', [0, 0, 0, 0]); m = max([b for x, b in nos() if x == 'Fechar as ferramentas'] or [f[1]], key=lambda b: (b[2] - b[0]) * (b[3] - b[1])); foto('em-pe'); confere('girar a tela', d and m[3] - m[1] > m[2] - m[0], (d, m))
sh('input tap 1280 1074'); time.sleep(2)   # o "Got it" desse aviso, no tablet virtual de 2560 x 1600
if not acha('Livre', 2): toca('Ferramentas do mapa')
toca('Livre'); time.sleep(4); foto('livre'); m = max([b for x, b in nos() if x == 'Fechar as ferramentas'] or [[0, 0, 0, 0]], key=lambda b: (b[2] - b[0]) * (b[3] - b[1])); confere('livre volta a encher a tela', m[2] - m[0] >= tam()[0] - 10, m)
toca('Nítido'); time.sleep(6); toca('Ferramentas do mapa'); foto('nitido'); toca('Máximo desempenho'); time.sleep(6)
toca('Ferramentas do mapa'); a = toca('Travar toques', 2)
if not a: rola(); a = toca('Travar toques')
time.sleep(1); foto('travado'); confere('travar toques', a and bool(acha('Toques travados. Segure')))
toca('Toques travados. Segure', ms=1200); confere('segurar destrava', bool(acha('Ferramentas do mapa', 5)))
a = acha('Ferramentas do mapa') or ('', [0, 0, 0, 0]); x, y = (a[1][0] + a[1][2]) // 2, (a[1][1] + a[1][3]) // 2; sh(f'input swipe {x} {y} {tam()[0]*3//4} {y//2} 500'); time.sleep(1); b = acha('Ferramentas do mapa'); foto('arrastado')
confere('o botão arrasta e gruda no lado', bool(b) and b[1][2] > tam()[0] - 40 and b[1][1] < a[1][1], (a, b))
if not acha('Testar o desempenho', 1): toca('Ferramentas do mapa')
if not toca('Testar o desempenho', 2): rola(); toca('Testar o desempenho')
ok = bool(acha('Agora arraste', 25)); foto('teste')
for k in range(9): sh('input swipe 1300 600 900 900 900')
ok = ok and bool(acha('Resultado do teste', 30)); foto('resultado'); confere('o teste de desempenho termina e mostra o resultado', ok and bool(acha('Movendo: quadros por segundo', 2)))
if not toca('Fechar o resultado', 2): rola(tam()[0] - 300); toca('Fechar o resultado')
sh('input keyevent BACK'); time.sleep(1); confere('Voltar do aparelho não sai do mapa', bool(acha('Ferramentas do mapa')))
if not acha('Qualidade do mapa', 1): toca('Ferramentas do mapa')
foto('painel-fim'); sh('input keyevent HOME'); time.sleep(2); sh(f'monkey -p {APP} -c android.intent.category.LAUNCHER 1'); time.sleep(3)
confere('sair e voltar pelo ícone mantém o mapa', bool(acha('Voltar ao aplicativo', 5)) or bool(acha('Ferramentas do mapa', 5))); foto('voltou')
toca('Voltar ao aplicativo'); confere('volta ao aplicativo pela abertura', entra(), [t for t, _ in nos()]); foto('de-volta')
toca('Continuar a aventura'); time.sleep(3); sh(f'input tap 30 {tam()[1]//2}'); time.sleep(1); foto('ficha')   # fecha as notas de atualização
if toca('Mais', 5, True) or True:
    if toca('Mapa', 5, True): 
        toca('Abrir o Owlbear'); time.sleep(12); foto('mapa-com-barra'); print('   navegador (MB): mapa por cima da ficha', render(), flush=True); confere('o mapa com a barra continua igual', bool(acha('‹ Ficha', 5)) or bool(acha('Voltar à ficha', 5))); toca('Fechar o mapa', 5) ; time.sleep(1); foto('fim')
    else: confere('achar o Mapa na ficha', False, [t for t, _ in nos()])
L = adb('logcat', '-d', '-s', 'AndroidRuntime:E').splitlines(); e = [x for i, l in enumerate(L) if 'Process: ' + APP in l for x in L[i:i + 6]]   # só o aplicativo: o uiautomator também registra erros dele; confere('nenhum fechamento inesperado', not e, e[:10])
print('OK · modo mapa no Android' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
