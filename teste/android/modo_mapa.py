"""O nosso mapa no Android de verdade (emulador): modo mapa, sala, Voltar do aparelho e por cima da ficha. Roda em .github/workflows/teste-mapa.yml.
Fotos em fotos/. Uso local: um aparelho no adb e python3 teste/android/modo_mapa.py <apk>."""
import re, subprocess, sys, time, os
import xml.etree.ElementTree as ET
APP = 'com.almasimpuras.ficha'; falhas = []; os.makedirs('fotos', exist_ok=True); num = 0
if os.path.exists('fotos/caiu.txt'): os.remove('fotos/caiu.txt')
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
LOG = subprocess.Popen(['adb', 'logcat', '-v', 'time'], stdout=open('fotos/registro.txt', 'wb'), stderr=subprocess.DEVNULL)
def caiu():
    """o aparelho virtual parou de responder: diz isso, com o fim do registro, em vez de culpar cada verificação seguinte"""
    if 'vivo' in sh('echo vivo'): return
    r = lambda c: subprocess.run(c, shell=True, capture_output=True, timeout=30).stdout.decode(errors='replace'); LOG.terminate(); fim = open('fotos/registro.txt', errors='replace').read().splitlines()
    print('O EMULADOR CAIU', '\n-- processos --\n' + r('pgrep -a qemu | cut -c1-120'), '\n-- maquina --\n' + r('free -m; nproc; grep -m1 "model name" /proc/cpuinfo; sudo dmesg | tail -8; ls -la /tmp/android-runner/emu-crash* ~/.android/breakpad 2>/dev/null | tail'), '\n-- personagem --\n' + '\n'.join([l for l in fim if 'heroi' in l][-3:]), '\n-- fim do registro --\n' + '\n'.join(l[:220] for l in fim[-45:]), flush=True)
    open('fotos/caiu.txt', 'w').write('caiu'); sys.exit(3)
def confere(n, ok, x=''):
    if not ok: caiu()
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
sh('svc wifi disable'); sh('svc data disable'); time.sleep(2)   # o mapa vai dentro do aplicativo: tem de abrir sem internet
toca('Modo mapa (tablet)'); confere('o nosso mapa abre no início, sem internet', bool(acha('Criar uma sala', 60)), [t for t, _ in nos()]); time.sleep(3); foto('inicio')
confere('as barras do sistema somem', not re.search(r'type=(statusBars|navigationBars).*visible=true', '\n'.join(l for l in sh('dumpsys window').splitlines() if 'InsetsSource ' in l and 'mRequested' in l)))
confere('a tela fica acesa', 'KEEP_SCREEN_ON' in sh('dumpsys window windows'))
print('   navegador (MB): abertura', antes, '· mapa', render(), flush=True)
toca('Criar uma sala'); time.sleep(1)
teclado = lambda: 'mInputShown=true' in sh('dumpsys input_method')
confere('abrir Nova sala não puxa o teclado', not teclado())   # regra do dono (0.49.0.1): só o toque no campo abre
sh('uiautomator dump /sdcard/u.xml'); cx = re.search(r'class="android.widget.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', sh('cat /sdcard/u.xml'))
confere('achar o campo do nome da sala', bool(cx))
if cx: a, b, c, d = map(int, cx.groups()); sh(f'input tap {(a + c) // 2} {(b + d) // 2}')
fim = time.time() + 30
while time.time() < fim and not teclado(): time.sleep(1)
confere('tocar no campo abre o teclado', teclado()); time.sleep(8)   # a primeira abertura do teclado do Google trava o emulador por segundos
sh('input text Cripta'); time.sleep(1); foto('nova-sala'); sh('input keyevent ENTER')
fim = time.time() + 40   # as ferramentas já existem, escondidas, na tela inicial: a sala só está aberta quando o início some
while time.time() < fim and (acha('Nova sala', 0) or acha('Criar uma sala', 0)): time.sleep(1)
confere('a sala abre com as ferramentas', bool(acha('Selecionar área', 5)) and not acha('Criar uma sala', 0) and not acha("isn't responding", 0), [t for t, _ in nos()]); time.sleep(3); foto('sala'); print('   navegador (MB): sala aberta', render(), flush=True)
sh('input keyevent HOME'); time.sleep(2); sh(f'monkey -p {APP} -c android.intent.category.LAUNCHER 1'); time.sleep(3); confere('sair e voltar pelo ícone mantém a sala', bool(acha('Selecionar área', 10))); foto('voltou')
for k in range(4):   # a doca aberta conta como um passo
    if acha('Criar uma sala', 1): break
    sh('input keyevent BACK'); time.sleep(2)
confere('Voltar do aparelho sai da sala, sem sair do mapa', bool(acha('Criar uma sala', 5)) and bool(acha('Cripta', 5)), [t for t, _ in nos()]); foto('de-volta-ao-inicio')
toca('Voltar à ficha'); confere('volta ao aplicativo pela abertura', entra(), [t for t, _ in nos()]); foto('de-volta')
toca('Continuar a aventura'); time.sleep(3); sh(f'input tap 30 {tam()[1]//2}'); time.sleep(1); foto('ficha')   # fecha as notas de atualização
toca('Mais', 5, True)
if toca('Mapa', 5, True):
    confere('o mapa abre por cima da ficha, com as mesmas salas', bool(acha('Cripta', 40)), [t for t, _ in nos()]); time.sleep(2); foto('mapa-na-ficha'); print('   navegador (MB): mapa por cima da ficha', render(), flush=True)
    sh('input keyevent BACK'); time.sleep(2); confere('Voltar do aparelho fecha o mapa e mostra a ficha', bool(acha('Personagens', 8)) and not acha('Criar uma sala', 1), [t for t, _ in nos()]); foto('fim')
else: confere('achar o Mapa na ficha', False, [t for t, _ in nos()])
LOG.terminate(); L = adb('logcat', '-d', '-s', 'AndroidRuntime:E').splitlines(); e = [x for i, l in enumerate(L) if 'Process: ' + APP in l for x in L[i:i + 6]]   # só o aplicativo: o uiautomator também registra erros dele
confere('nenhum fechamento inesperado', not e, e[:10])
print('OK · modo mapa no Android' if not falhas else f'{len(falhas)} falha(s): {falhas}'); sys.exit(bool(falhas))
