"""Copia o mapa montado para a pasta do repositório dele (almasimpurasofc/Almas-Impuras-VTT), pronto para o GitHub Pages.
Antes: python3 mapa/build.py e node mapa/ferramentas/extensao.mjs.   Uso: python3 mapa/ferramentas/publica.py <pasta do repositório>
Na raiz fica o site (index.html, ext/, app/); em fonte/ vai uma cópia do código, só para guardar: quem manda é a pasta mapa/ do Almas-Impuras-APP."""
import json, os, shutil, sys
M = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.dirname(M); D = os.path.abspath(sys.argv[1])
if not os.path.isdir(os.path.join(D, '.git')) or os.path.realpath(D) == os.path.realpath(A): raise SystemExit('A pasta de destino precisa ser o repositório do VTT.')
for n in ('index.html', 'ext/index.html', 'app/token.js'):
    if not os.path.exists(os.path.join(M, n)): raise SystemExit('Falta montar: ' + n)
def copia(de, para): shutil.copytree(de, para, dirs_exist_ok=True) if os.path.isdir(de) else (os.makedirs(os.path.dirname(para), exist_ok=True), shutil.copy(de, para))
for n in ('index.html', 'ext', 'app'): copia(os.path.join(M, n), os.path.join(D, n))
for n in ('src', 'ferramentas', 'build.py', 'PROMPT.md', 'ANALISE.md', 'REFERENCIA.md'): copia(os.path.join(M, n), os.path.join(D, 'fonte', 'mapa', n))
for n in ('mapa_proprio.py', 'mapa_luz.py', 'mapa_extensao.py', 'mapa_acervo.py', 'mapa_envio.py', 'mapa_inicio.py', 'mapa_animado.py', 'mapa_dados.py', 'mapa_sistema.py', 'mapa_ajustes.py', 'mapa_janelas.py', 'mapa_pathfinder.py', 'mapa_mouse.py', 'mapa_rede.py', 'efeitos_mapa.mjs'): copia(os.path.join(A, 'teste', n), os.path.join(D, 'fonte', 'teste', n))
# arquivos com nome gerado (assets/x-hash.js) de uma montagem antiga: só saem os que o site novo não tem
velhos = []
for p, _, l in os.walk(os.path.join(D, 'ext')):
    for f in l:
        r = os.path.relpath(os.path.join(p, f), D)
        if not os.path.exists(os.path.join(M, r)): os.remove(os.path.join(D, r)); velhos.append(r)
v = json.load(open(os.path.join(M, 'ext', 'manifest.json'), encoding='utf-8')).get('version', '')
open(os.path.join(D, '.nojekyll'), 'w').close()
open(os.path.join(D, 'README.md'), 'w', encoding='utf-8').write(f"""# Almas Impuras · VTT

Mesa de mapa virtual de Almas Impuras RPG: mapa, tokens, névoa, paredes, luz e visão, magias animadas, auras, iniciativa e a ficha do aplicativo.

Endereço: https://almasimpurasofc.github.io/Almas-Impuras-VTT/

- O início mostra as salas em que a pessoa é mestre e as mesas em que joga.
- Cenas e imagens ficam no aparelho do mestre. Em Jogar online ele abre a sala, e os jogadores entram com o código, pela conta do aplicativo.
- A conta é a mesma do aplicativo (⋯ › Conta do aplicativo) e traz os personagens para a pasta Tokens do APP.
- Extensão Almas Impuras incluída: {v}.

## Para quem mexe no código
O site da raiz (`index.html`, `ext/`, `app/`) é gerado: não edite aqui. O código é a pasta `mapa/` do repositório `Almas-Impuras-APP`, ramo `claude/affectionate-thompson-k7owh8`, e depende de arquivos de lá. `fonte/` é só uma cópia guardada.
Para atualizar: montar lá, rodar os testes e `python3 mapa/ferramentas/publica.py <pasta deste repositório>`.
""")
open(os.path.join(D, 'CLAUDE.md'), 'w', encoding='utf-8').write("""# Almas Impuras · VTT

Responder em português. O site da raiz é gerado: leia `README.md` antes de mudar qualquer coisa. As regras do projeto estão no `CLAUDE.md` do repositório `Almas-Impuras-APP` (seção "Mapa próprio") e o registro fica no `MUDANCAS.md` de lá.
Só publicar com o OK do dono. Nunca copiar código, ícones ou arte do Owlbear.
""")
print('copiado para', D, '· removidos da montagem antiga:', len(velhos))
