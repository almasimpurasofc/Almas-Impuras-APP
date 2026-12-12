# Almas Impuras · APP (Ficha)

Ficha de personagem do RPG Almas Impuras 2e: site PWA (raiz, GitHub Pages) e aplicativo Android (Capacitor).
Responder em português. Instruções para o dono em `LEIA-ME.txt`.

Referências no Google Drive do dono: livro "Almas Impuras 2e.pdf" e "Ficha Almas Impuras 2e (V 1.1).pdf" (as automações da ficha vêm dos scripts desse PDF).

## Estrutura
- `src/` é o código: `index.html` (molde), `style.css` (grimório: mesmos ornamentos do TCG), `dados.js` (magias, classes, raças, origens, talentos, perícias), `conta.js` (Firebase), `app.js` (tudo o resto), `abertura.js` (tela "Verificando atualizações").
- `python3 build.py` junta `src/` em `index.html` (raiz), atualiza `sw.js`/`versao.json` e copia o site para `app/android/www` (ignorado pelo git). Suba `VERSAO` no `build.py` a cada versão publicada. Sempre commitar o `index.html` montado.
- Fontes em `fontes/` (Marcellus e Montserrat, as do TCG); logotipo `logo.webp`.
- Teste rápido: `python3 -m http.server` na raiz e abrir no navegador (Playwright funciona); a conta não carrega sem acesso a www.gstatic.com.

## Dados
- `localStorage['ai-fichas']` = `{v:3, atual, fichas:{id:{id,criada,atualizado,f,pr,known,l,cls,sp}}, apagadas:{id:ts}, custom:[magias criadas], customAt}`.
  `f` campos (`data-f`), `pr` caixas marcadas (`sk_i` = perícia de classe), `known` magias conhecidas, `l` listas (arm, arv, eq), `cls` classes `{n,l,o,p0..p2,g}`, `sp` espaços.
- A versão 0.1 usava `ai02`/`ai01` (uma ficha): é migrada para o primeiro personagem.
- Nuvem: Firestore `users/{uid}`, campo `ficha` (JSON do banco acima); o TCG usa o campo `dados` do mesmo documento. Os dois gravam com `{merge:true}`. Mesclagem (`mesclar` em `app.js`): por personagem vence o `atualizado` mais novo; `apagadas` leva as exclusões. Cada envio lê, mescla e grava.

## Automações (iguais à Ficha 2e V1.1)
Mod. = ⌊(v−10)/2⌋ (o temporário substitui); salvaguardas fracionadas `PR` (bônus fixo uma vez, o maior); BBA pela tabela da classe; perícias de classe `CSK` marcadas ao escolher a classe; graduações `GD` × nível + mod. INT; conjuração `CA` (classe de nível mais alto ou escolhido); CD = 10 + mod. + outros + categoria (Comum 1 … Divina 5, Profana manual); percepção e fluxo passivos = 10 + total.

## Atualizações
`build.py` grava `BUILD` (hash do conteúdo) no app e em `versao.json` (com o link do .apk). Ao abrir, `src/abertura.js` busca o `versao.json`
do site (`almasimpurasofc.github.io/Almas-Impuras-APP/`): no aplicativo, se o número da versão do site for maior, oferece baixar o .apk;
no site, build diferente = cache antigo, recarrega uma vez. Por isso: subir `VERSAO` a cada publicação.

## Aplicativo Android
`app/android` (Capacitor 8, `com.almasimpuras.ficha`, webDir `www`), chave `app/android/assinatura.keystore` (senha no `build.gradle`; segredos `ANDROID_KEYSTORE_*` do GitHub têm prioridade). `.github/workflows/apk.yml` monta o .apk a cada push e no `main` publica em Releases (`ficha-v<versão>`, arquivo `Almas-Impuras-Ficha.apk`).

## Registro entre contas
O dono alterna entre duas contas do Claude. Antes de começar, leia `MUDANCAS.md` (entradas mais novas no topo).
Ao terminar qualquer mudança no APP, acrescente uma entrada lá (data, conta, branch, o que mudou, arquivos e pendências).
O TCG (`almasimpurasofc/Almas-Impuras-TCG`) tem o seu próprio `MUDANCAS.md`.
