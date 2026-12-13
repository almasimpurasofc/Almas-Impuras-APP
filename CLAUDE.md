# Almas Impuras · APP (Ficha)

Ficha de personagem do RPG Almas Impuras 2e: site PWA (raiz, GitHub Pages) e aplicativo Android (Capacitor).
Responder em português. Instruções para o dono em `LEIA-ME.txt`.

Referências no Google Drive do dono: livro "Almas Impuras 2e.pdf" e "Ficha Almas Impuras 2e (V 1.1).pdf" (as automações da ficha vêm dos scripts desse PDF).

## Estrutura
- `src/` é o código: `index.html` (molde), `style.css` (grimório: mesmos ornamentos do TCG), `dados.js` (magias, classes, raças, origens, talentos, perícias), `conta.js` (Firebase), `app.js` (tudo o resto), `compartilhar.js` (janelas, notas de atualização, compartilhar/importar ficha), `abertura.js` (tela "Verificando atualizações"), `equip.js` (armas, armaduras e escudos do livro, p. 45–48), `amigos.js` (aba Amigos), `config.js` (aba Configurações: tema, papel de parede, desempenho, transições).
- `python3 build.py` junta `src/` em `index.html` (raiz), atualiza `sw.js`/`versao.json` e copia o site para `app/android/www` (ignorado pelo git). Suba `VERSAO` no `build.py` a cada versão publicada (e zere `REVISAO`); correção sem mudar o número = `REVISAO` + 1 (o número publicado vira 0.2.5.1, e o app avisa). Sempre commitar o `index.html` montado.
- Fontes em `fontes/` (Marcellus e Montserrat, as do TCG); logotipo `logo.webp`.
- Teste rápido: `python3 -m http.server` na raiz e abrir no navegador (Playwright funciona); a conta não carrega sem acesso a www.gstatic.com.

## Dados
- `localStorage['ai-fichas']` = `{v:3, atual, fichas:{id:{id,criada,atualizado,f,pr,known,l,cls,sp}}, apagadas:{id:ts}, custom:[magias criadas], customAt}`.
  `f` campos (`data-f`), `pr` caixas marcadas (`sk_i` = perícia de classe), `known` magias conhecidas, `l` listas (arm, arv, eq), `cls` classes `{n,l,o,p0..p2,g}`, `sp` espaços (antigo, não usado desde a 0.2.5), `vis` = amigos podem ver.
  Linhas de `l`: arm `{n,k custo,b ataque,d,c,a,e espaços,p,s local}`, arv `{n,k,c CA,m Des máx.,f Força,x penalidade,l desloc.,e,p,s}`, eq `{n,q,e,s}` (`l` texto antigo do local, lido por `locDe`).
  `s` = 'corpo' | 'cinto' | 'bolsa' | '' : os espaços (`e`, aceita "0,5"; em eq × `q`) enchem as bolinhas do local (`rs` em `app.js`). Máximos `f.e_corpo` (vazio = 3 + mod. FOR), `f.e_cinto`, `f.e_bolsa`.
  `social` (amigos, ver abaixo) viaja junto com as fichas.
- A versão 0.1 usava `ai02`/`ai01` (uma ficha): é migrada para o primeiro personagem.
- Nuvem: Firestore `users/{uid}`, campo `ficha` (JSON do banco acima); o TCG usa o campo `dados` do mesmo documento. Os dois gravam com `{merge:true}`. Mesclagem (`mesclar` em `app.js`): por personagem vence o `atualizado` mais novo; `apagadas` leva as exclusões. Cada envio lê, mescla e grava.

## Ordem da ficha (pedido do dono)
Personagem, Vida mana e defesa, Atributos, Classes e níveis, Perícias, BBA, Salvaguardas, Armas, Armaduras e itens de proteção, Equipamentos, Magias; depois Talentos e os textos.

## Armas e armaduras
"+ Adicionar" abre a lista do livro (`escolherItem`) ou linha em branco; escolher preenche tudo (`linhaDoLivro`) e nada fica travado. Aba Sistema › Armas/Armaduras tem as listas com ＋.
Ataque da arma em branco mostra o automático (distância/munição usa BBA distância; Acuidade usa o maior; senão corpo a corpo).

## Talentos e textos do livro
Talentos da ficha em `l.tal` `[{n,c,pre,d}]` (`rtal`, `escolherTalento`, `adicionarTalento` em `app.js`): lista com abas por categoria, escolha do livro (`SYS.t`) ou em branco, tudo editável; o antigo campo `f.talentos` virou "Anotações".
Informações raciais/Origem/Informações da classe (`f.raciais`, `f.origem`, `f.classeinfo`) se preenchem pelo livro (`AUTO`, `autoTexto`): só trocam sozinhas se o campo está vazio ou igual ao último texto automático (`f.<campo>_auto`); texto editado fica, e "Usar o texto do livro" força.

## Configurações e temas (0.2.6)
`src/config.js`, aba 6 (`#tcfg`, engrenagem no cabeçalho). Só no aparelho: `localStorage['ficha:cfg'] = {tema, escurece, desempenho}`; papel de parede no IndexedDB `ficha-cfg` (JPEG até 1600 px), camada `#wall`.
Tema = `html[data-tema]` + variáveis `--tA..--tO2/--tG` (fim do `style.css`): use essas variáveis em cores novas, não carmesim fixo. Animação do tema em `#fxt` (16 `<i>` + 2 `<b>`, `contain:strict`, só transform/opacity).
Desempenho: `html.leve` (auto = deviceMemory ≤ 3 ou ≤ 4 núcleos) tira `#fxt` e as transições. Transições: `window.aba` embrulhado (seção desliza) e `toggle` dos `<details>` (conteúdo desce).
Foto do personagem: `S.foto` (dataURL WebP 384 px, `fotoDe`/`rfoto` em `app.js`); sai do link de compartilhar (fica no .json e para amigos).

## Windows
`app/windows` (Electron 45, `com.almasimpuras.ficha`): serve `app/android/www` por `app://ficha/`; `window.almasApp` (preload) faz a abertura oferecer o .exe novo (`versao.json` campo `exe`). O job `windows` de `.github/workflows/apk.yml` gera `Almas-Impuras-Ficha-Setup.exe` e `-Portatil.exe` e publica junto do .apk.

## Amigos
`src/amigos.js`, aba Amigos (nav `data-t=5`). Precisa de conta. Código `F` + 6 letras em `donos/{cód}` com `app:'ficha'` (códigos do TCG não têm `app`, então não se misturam).
Itens na caixa `caixas/{cód}/itens` (mesmas regras do Firestore do TCG): `pedido`, `aceito`, `remove`, `msg`, `ficha` (JSON da ficha sem id/datas/vis), `fichaoff`. O dono lê, guarda em `B.social` e apaga.
`B.social = {cod,nome,nomeAt,amigos:{cód:{nome,estado,at}},conv:{cód:[{id,de,txt,t,ok}]},fichas:{cód:{fid:{f,at}|{off,at}}}}`; mescla em `mesclarSocial`. Não lidas só no aparelho (`ficha:naolidas`).
Ficha com `vis`: vai para os amigos ao marcar, ao aceitar amizade e 8 s depois de cada edição. Ver a ficha do amigo usa `verFicha` (troca `S` por uma cópia, tudo `disabled`, `save` não grava); sair da aba Ficha volta para a sua.

## Automações (iguais à Ficha 2e V1.1)
Mod. = ⌊(v−10)/2⌋ (o temporário substitui); salvaguardas fracionadas `PR` (bônus fixo uma vez, o maior); BBA pela tabela da classe; perícias de classe `CSK` marcadas ao escolher a classe; graduações `GD` × nível + mod. INT; conjuração `CA` (classe de nível mais alto ou escolhido); CD = 10 + mod. + outros + categoria (Comum 1 … Divina 5, Profana manual); percepção e fluxo passivos = 10 + total.

## Atualizações
`build.py` grava `BUILD` (hash do conteúdo) no app e em `versao.json` (com o link do .apk). Ao abrir, `src/abertura.js` busca o `versao.json`
do site (`almasimpurasofc.github.io/Almas-Impuras-APP/`): no aplicativo, se o número da versão do site for maior, oferece baixar o .apk;
no site, build diferente = cache antigo, recarrega uma vez. Por isso: subir `VERSAO` a cada publicação.

## Notas de atualização
`NOTAS` em `src/compartilhar.js` (a mais nova primeiro): a cada `VERSAO` nova, acrescente a entrada dela em linguagem de jogador.
Elas abrem sozinhas depois da abertura quando `localStorage['ficha:notas']` difere da versão.

## Compartilhar ficha
Código `AIF1.` + gzip/base64url do pacote `{t:'ficha-almas-impuras', v:1, ficha (sem id/datas), magias criadas que ela conhece}`
(`AIF0.` sem compressão). O link é `SITE#ficha=<código>`: ao abrir, pergunta e importa como personagem novo. Importar também aceita
colar o link/código, arquivo .json ou o backup com várias fichas. No aplicativo, o botão usa o plugin `@capacitor/share`.

## Aplicativo Android
`app/android` (Capacitor 8, `com.almasimpuras.ficha`, webDir `www`), chave `app/android/assinatura.keystore` (senha no `build.gradle`; segredos `ANDROID_KEYSTORE_*` do GitHub têm prioridade). `.github/workflows/apk.yml` monta o .apk a cada push e no `main` publica em Releases (`ficha-v<versão>`, arquivo `Almas-Impuras-Ficha.apk`).

## Registro entre contas
O dono alterna entre duas contas do Claude. Antes de começar, leia `MUDANCAS.md` (entradas mais novas no topo).
Ao terminar qualquer mudança no APP, acrescente uma entrada lá (data, conta, branch, o que mudou, arquivos e pendências).
O TCG (`almasimpurasofc/Almas-Impuras-TCG`) tem o seu próprio `MUDANCAS.md`.
