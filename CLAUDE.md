# Almas Impuras · APP (Ficha)

Ficha de personagem do RPG Almas Impuras 2e: site PWA (raiz, GitHub Pages) e aplicativo Android (Capacitor).
Responder em português. Instruções para o dono em `LEIA-ME.txt`.

Referências no Google Drive do dono: livro "Almas Impuras 2e.pdf" e "Ficha Almas Impuras 2e (V 1.1).pdf" (as automações da ficha vêm dos scripts desse PDF).

## Estrutura
- `src/` é o código: `index.html` (molde), `style.css` (grimório: mesmos ornamentos do TCG), `dados.js` (magias, classes, raças, origens, talentos, perícias), `conta.js` (Firebase), `app.js` (tudo o resto), `compartilhar.js` (janelas, notas de atualização, compartilhar/importar ficha), `abertura.js` (tela "Verificando atualizações"), `equip.js` (armas, armaduras e escudos do livro, p. 45–48), `amigos.js` (aba Amigos), `config.js` (aba Configurações: tema, papel de parede, desempenho, transições), `dados3d.js` (dados 3D; carrega `three.module.min.js` da raiz só ao abrir).
- `python3 build.py` junta `src/` em `index.html` (raiz), atualiza `sw.js`/`versao.json` e copia o site para `app/android/www` (ignorado pelo git). Suba `VERSAO` no `build.py` a cada versão publicada (e zere `REVISAO`); correção sem mudar o número = `REVISAO` + 1 (o número publicado vira 0.2.5.1, e o app avisa). Sempre commitar o `index.html` montado.
- Fontes em `fontes/` (Marcellus e Montserrat, as do TCG); logotipo `logo.webp`.
- Teste rápido: `python3 -m http.server` na raiz e abrir no navegador (Playwright funciona); a conta não carrega sem acesso a www.gstatic.com.

## Dados
- Textos do livro em `src/dados.js` vêm do Word de entrega do livro (repositório almas-impuras-livro, `diagramacao/saida/entrega/Almas_Impuras_2e.docx`), lido com negrito (\u0001…\u0002), itálico (\u0003…\u0004) e tabelas; blocos `p`, `h` (z), `t` (h, r), `a` (atributos). `CLI` = introdução do capítulo de Classes; raças têm `d` (descrição).
- `localStorage['ai-fichas']` = `{v:3, atual, fichas:{id:{id,criada,atualizado,f,pr,known,l,cls,sp}}, apagadas:{id:ts}, custom:[magias criadas], customAt}`.
  `f` campos (`data-f`), `pr` caixas marcadas (`sk_i` = perícia de classe), `known` magias conhecidas, `l` listas (arm, arv, eq), `foco` magias no Foco Elemental (só com Elementar, ver Automações), `cls` classes `{n,l,o,p0..p2,g,gi}` (`gi` = INT normal de cada nível ao ser ganho, ver Automações), `sp` espaços (antigo, não usado desde a 0.2.5), `vis` = amigos podem ver.
  Linhas de `l`: arm `{n,k custo,b ataque,d,c,a,e espaços,p,s local}`, arv `{n,k,c CA,m Des máx.,f Força,x penalidade,l desloc.,e,p,s}`, eq `{n,q,e,s}` (`l` texto antigo do local, lido por `locDe`).
  `s` = 'corpo' | 'cinto' | 'bolsa' | '' : os espaços (`e`, aceita "0,5"; em eq × `q`) enchem as bolinhas do local (`rs` em `app.js`). Máximos `f.e_corpo` (vazio = 3 + mod. FOR), `f.e_cinto`, `f.e_bolsa`.
  `social` (amigos, ver abaixo) viaja junto com as fichas.
- A versão 0.1 usava `ai02`/`ai01` (uma ficha): é migrada para o primeiro personagem.
- Nuvem: Firestore `users/{uid}`, campo `ficha` (JSON do banco acima); o TCG usa o campo `dados` do mesmo documento. Os dois gravam com `{merge:true}`. Mesclagem (`mesclar` em `app.js`): por personagem vence o `atualizado` mais novo; `apagadas` leva as exclusões. Cada envio lê, mescla e grava.
  Desde a 0.9.3 o app ouve o documento ao vivo (`ouveDoc` em `conta.js`). A extensão do Owlbear (`almasimpurasofc/Almas-Impuras-Owlbear`, `src/app-ficha.js`) lê e grava o mesmo campo pela REST (PV, PM, PV temp., `ss.cond`, `ss.cont` do personagem vinculado): não mudar o formato sem mudar a extensão. Desde a 0.9.4 a ficha leva `S.tot` (`totSync` em `app.js`: salvaguardas, modificadores, iniciativa, concentração, armas), lido pela extensão 0.7.7 para rolar.

## Habilidades e recursos (0.9.5)
`src/usos.js` (`window.Usos`): cartão `#usox` depois de Classes e níveis. Usos de habilidades de classe/talentos em `S.ss.cont` (`{n,v,max,hab,mf}`), criados pelo nível (`sync`); barras (com `cor`) e contadores do jogador na mesma lista, mostrados no cartão "Vida, Mana, Defesa e Outros" (`#outx`, `outros()`); Descanso devolve só os usos das habilidades (Resiliência até a metade), nunca PV nem PM; não existe Descanso Longo no sistema. Paladino: `S.dv = {d,m,g}`, ✠ no Grimório (`data-md`). Nomes iguais aos da `habilidades.js` da extensão (paraToken copia `x.dv` e o `hab` dos contadores).

## Efeitos e modificadores (0.20.0)
`src/efeitos.js` (`window.Efeitos`): cartão `#efcx` depois de Habilidades e recursos; `S.efc` = efeitos criados pelo jogador (visual ao usar, animação ou aura enquanto dura, modificadores, duração, custo), com Modelos prontos. Mesmo formato da `src/criados.js` da extensão do Owlbear (lida em `paraToken` → `f.app.efc`, mostrada em Efeitos e Magias › Da ficha do app; a extensão Ficha também lista). `gq` = quanto gasta da barra/contador `gasta`. Prévia no token animado: `Token.anima(cv,N)` com `S.tkc` (`salvo` = botão Salvar na ficha do criador de token, `im` = outra imagem; sem salvar, o último baixado). Animação e aura da prévia = shaders da mesa em `src/efeitos-vfx.js`, GERADO por `node ferramentas/vfx_efeitos.mjs` (rodar de novo quando mudarem na extensão).
0.21.0: `alvo` ('eu'|'criatura'|'area'), `qt`, `al`, `ar:{f,t,l}`, `quem`, `rol`/`rt`, `sv`/`cd`; visual novo = id igual em `TIPOS`/`ANIM` daqui e em `src/tipos-criados.js` + `CORPOS` de `src/vfx-criados.js` da extensão, depois gerar. Dados, salvaguarda e CD são só anotação para o jogador: nada rola sozinho (pedido do dono, 0.21.0.1).

## Interface Retrato, combate do mapa e mapa (0.22.0)
- `src/retrato.js` + `src/retrato.css` (concatenado ao `style.css`): `#rt` (foto, orbes, seções) é a ficha de jogo; o lápis `#rtlapis` troca `body[data-modo]` entre `jogo` e `editar` (ficha completa, ordem do dono). Os cartões de `#fh` são os mesmos: `GRUPO` diz quais cada seção mostra, os outros ganham `.rt-fora`. Cartão novo: pôr em `GRUPO` se for usado na mesa. Nome do cartão = `d.dataset.nome` (o título do de vida muda em jogo).
- A arte do livro só aparece na abertura (`src/vivo.js`, `heroi/`): na ficha, só a foto do jogador (pedido do dono).
- `src/combate.js` (`window.Combate`, `window.Iniciativa`): mesma tela no Mestre, na ficha (`#combx`) e na sessão, com três fontes nesta ordem: mapa (`Conta.combate`, documentos `users/{uid}/fichaWall/combate` e `combateCmd`, escritos e lidos pela extensão em `src/iniciativa-app.js`), mesa do mestre (`e.ini`; o jogador manda `op:'ini'`) e lista local. Nada é sorteado. Mudou o formato aqui, mudar lá.
- `src/mapa.js` (`window.Mapa`, refeito na 0.29.0): abre o NOSSO mapa (`vtt/index.html`) no lugar do Owlbear, a pedido do dono. Android e site = quadro `#vtt` por cima da ficha, que fica vivo e escondido ao voltar (`Vtt.pausa`, `Vtt.margens`, em `mapa/src/casco.js`); Windows = segunda janela (`almasApp.mapa`). A sessão da conta passa pronta (`sessao()`: `ai-obr:conta` com `app:1` e a chave do Firebase com o nome `ai-owlbear`). O Voltar é da ficha (`history.state.vtt`): o mapa embutido não mexe no endereço.
- Modo mapa (tablet, só Android): a página do mapa no lugar da ficha, que é descarregada. `TelaMapaPlugin.java` só liga tela cheia e tela acesa e recarrega se o WebView cair; `MapaPlugin.java`, `ModoMapa.java` e o teste de desempenho do Owlbear saíram. Conferir o fluxo "Teste do mapa no Android" e as fotos dele.
- Mapa na mesa: `localStorage['mapa:abertas']` = {mesa: código} (escrito pelo mapa, `contaMesa`) → `mapa` no `estado` (`publico`, em `mesa.js`) → cartão Entrar no mapa (`Mapa.cartaoMesa`).
- Nada de aviso, faixa ou botão novo sobre a foto da ficha (o dono já reclamou mais de uma vez). `#verb` (só na ficha de outra pessoa) é uma linha embaixo dos orbes, sem caixa; na ficha completa, no topo. Não recriar a faixa "Voltar ao Mestre".
- Orbes (0.26.0): `src/orbes.js`, chamado por `Orbes.monta(hero, S.id)` depois de redesenhar o `#rthero`; `data-p` = 0 a 1. O estado do líquido fica no módulo e sobrevive ao redesenho. iPhone tem a gravidade com sinal trocado: reconhecer por `CSS.supports('-webkit-touch-callout')`, nunca por `requestPermission` (o Chromium também tem). Teste `teste/orbes.py`.
- Texto formatado fora dos campos: `Config.blocos(texto)` devolve o fragmento. `section` é aba do app (escondida por padrão): não usar a tag dentro de janelas.
- Teste: `teste/retrato.py`. Os testes de tela usam `teste/entra.js` para passar da abertura.

## Mapa próprio (no app desde a 0.29.0)
Plano, limites e etapas: `mapa/PROMPT.md` (ler antes de mexer).
`mapa/src/` → `python3 mapa/build.py` → `mapa/index.html` (sozinho, fora do git), `mapa/teste.html` (com cenas de exemplo, só para os testes) e `vtt/` (o do aplicativo, `NO_APP`, no git). Ordem ao publicar: `extensao.mjs` (se a extensão ou `conta-mapa.js` mudou), `mapa/build.py`, `build.py`. Fora de teste.html não existe nada de exemplo. `nucleo.js` (itens imutáveis, `muda`/`poe`/`tira` com desfazer, encaixe, medida, IndexedDB `ai-mapa`), `desenho.js` (WebGL2, só desenha quando muda; névoa por estêncil; resolução automática), `ferramentas.js` (gestos), `ui.js`, `demo.js`. 1 casa = 100 unidades (`G`).
Refeito do zero no jeito do Owlbear 2.0: nunca copiar código, ícones ou arte do Owlbear. Toda mudança de item passa por `registra` (é a base da sala online). Teste `teste/mapa_proprio.py`.

Paredes, luz e visão (`luz.js`, comparação em `mapa/ANALISE.md`): itens `t:'par'` e `t:'luz'` na camada `parede` (nunca chegam à extensão), `i.luz`/`i.visao` no token, `cena.luz {on,amb,lembra}`. Polígono por fonte, refeito só quando ela ou uma parede muda; a máscara multiplica o mapa antes das barras e magias. Jogador: tudo que desenha ou pega item passa por `escondido`/`localEscondido`/`mostraPorta`; coisa nova também. Explorado na loja `explorado` do IndexedDB. Toque abre a porta, segurar abre a janelinha. `cor()` só aceita `#rrggbb`. Teste `teste/mapa_luz.py`.

Acervo e conta (2026-12-24, observações dos vídeos em `mapa/REFERENCIA.md`): `acervo.js` = doca, cenas com miniatura, coleções/pastas (`localStorage['mapa:acervo']`), gerenciador, tokens lembrados (`ent.modelo`, `ent.unico`, item com `lembra`). `alinha.js` = `tamanhoDoMapa` (nome → linhas da imagem → dpi → pixels) e `editaImagem`; `gx` = primeira linha da grade na imagem. `app.js` = conta do aplicativo (`ext/conta.js`, de `ferramentas/conta-mapa.js`, mesma sessão da extensão), pasta Tokens do APP (`app:<fid>`), dados 3D. `build.py` gera `mapa/app/` (fora do git) de `src/token.js` e `src/dados3d.js`. Arrastar nunca seleciona nem abre o menu (`U.calado`); o encaixe é só ao soltar. Painel com rolagem sobre a tela do mapa precisa de fundo com transparência mínima (`#160d0ffa`): opaco, o Chromium deixa um retângulo preto. Teste `teste/mapa_acervo.py`.
Enviar imagem (2026-12-24, pedido do dono): `confirmaEnvio` → `importa` só guarda no acervo; mapa entra na mesa SÓ arrastando (o toque avisa). `recebe(…, false)` guarda sem perguntar (Trocar imagem). Destino = `pastaAberta(camada)`: a pasta aberta no gerenciador ou a última aberta à vista na doca, trocável em `[data-epasta]`. `ent.vtt` = paredes do Universal VTT, postas em `solte`; nunca mandar aos jogadores. Teste `teste/mapa_envio.py`.

Botões e janelinhas (2026-12-24, pedido do dono): botão das barras é SÓ o desenho, sem nome embaixo (pedido do dono; `btr`, `xbt`; desenhos em `mapa/src/icones.js`, todos no estilo do brasão que abre a janela Almas: linha dupla apagada | contorno dourado | miolo carmim cheio, pedido do dono; os da extensão são trocados por `XI`/`XA` em `extensao.js`, pelo nome do arquivo dela). O estado aparece no desenho ou na cor (olho cortado, ímã cortado, cadeado), o nome fica em `title` e `data-n` (Visível/Escondido) e aparece ao segurar o dedo (`#dica`) e toda ação avisa com `avisa` (`FAZ` em `ui.js`; `contaIni` em `extensao.js`). `popup(botão, html, título)`: no celular abre embaixo, em parte da tela; fecha no ✕, fora, no mesmo botão, ao escolher e ao trocar a seleção; coisa nova usa ela. Enquanto há janelinha ou janela da extensão, o painel não recebe toques (`com-pop`, `com-acao`, até 400 ms depois). Painel do token = quadros guardados `PN` (dois últimos + um pronto, parado em `Hs.selDe`); sem quantidade, Dano, Cura e ±PM (pedido do dono, tirados da extensão na 0.39.0). Ímã da grade: `encaixado`, medidas em `mapa/REFERENCIA.md`.
Barra do token e início (2026-12-24, pedido do dono, vídeos D e E de `mapa/REFERENCIA.md`): `#menusel` = `#ms-b` (barra no lugar da doca, `.com-sel`, até 7 botões) + `#ms-p` (lista na lateral, `U.lado`, aberta só pelo ⋮: linhas `ln` em `#ms-l`, Estatísticas em `#ms-x`). Botão novo de uso raro vai na lista, não na barra. Quem precisa da doca solta a seleção antes (`abreBusca`). `inicio.js` = salas (`SL`, loja `salas` do IndexedDB v3): `E.sala` nula = no início, com a extensão desligada (`desligaExtensao`) e sem desenhar; cada cena tem `sala`, usar `cenasDaSala()` e não `E.cenas`; dados da extensão por sala em `mapa:sala:<id>` (`rid` = sala antiga). Endereço `#sala=<id>` (os testes usam `#sala`, a última). Aba Jogador = `mesasJ` da conta (`guardaMesas`), sem entrar em sala de outros até existir a sala online. Teste `teste/mapa_inicio.py`; rodar no máximo 3 testes do mapa juntos (o limite de tempo da luz estoura).
Dados (2026-12-24, pedido do dono, vídeo F de `mapa/REFERENCIA.md`): `dados.js` = botão no alto, coluna `#dadoscol`, painel, escrita (`leNotacao`), cartões `#dadoscartas` (`localStorage['mapa:rolagens']`); `dados-mesa.js` = lance sobre o mapa, trecho que `mapa/build.py` encaixa DENTRO do motor do aplicativo (`src/dados3d.js`), que não muda. Nada rola sem o toque em Rolar. Tela dos dados sem toques, z-index abaixo das barras; área do lance = `areaDados()`. Até 20 dados na mesa, 40 por conta. O lance cai do alto (`o.alto`, trecho que `mapa/build.py` põe na física; `golpes()` = onda, faíscas e tremor). Teste `teste/mapa_dados.py`.
Régua: uma só, a da extensão (`REGUA` em `ferramentas.js`), no lugar e na tecla M; não recriar a do mapa (pedido do dono).
Animados, nomes e casa (2026-12-24, pedido do dono): nada é escrito embaixo do token (`etq` é só dado interno: iniciativa, avisos, busca). A casa (`data-a=casa`) volta à tela inicial; as cenas ficam no nome da cena (computador), na aba Cenas e no ⋯. `animado.js`: `ent.blob` = imagem parada, `ent.anim` = arquivo que se move (WebM/MP4 = `<video>`; GIF, WebP, PNG = `ImageDecoder`, esperar `tracks.ready`); `texAnim` marca `visto` e o tocador para fora da tela; um por imagem, até 16 tocando, 30 redesenhos por segundo (`pedeAnim`, nunca `V.anima`); `soltaAnim` ao apagar imagem ou trocar de cena. Token animado da ficha = `filme` do `app/token.js` (acrescentado por `mapa/build.py`). Teste `teste/mapa_animado.py`.
Outros sistemas (2026-12-24, pedido do dono): `sistema.js` (formato no alto do arquivo) + `ferramentas/geral.js` (página de desenho que entra no lugar da extensão). `geral()` = sala de outro sistema: nada de Almas Impuras pode aparecer (tokens do app, conta, regra 25/−5, textos). Sistema novo entra em `SISTEMAS`; o próximo é Pathfinder 1e. Diagonal: `grade.diag` › `sala.diag` › 'alt' (`diagAtual`); só duas opções, e a régua usa a mesma conta (`Hs.medida`). Máximo e mínimo dos dados: `reacao(lados, valor)` em `dados.js`, `extremos` em `dados-mesa.js`, escolha em `sala.dados`. Testes de tela não tocam onde as barras cobrem; depois de um toque que faz uma barra reaparecer, esperar 400 ms (clique fantasma do celular). Teste `teste/mapa_sistema.py`.
Luz e imagens: `visaoPop` em `luz.js` (prontas `LUZES`, guardadas `mapa:luzes`, `luz.ang/dir/borda`), ponto de girar `alcaLuz`, token inteiro por cima da sombra `tokensInteiros` (pedido do dono, não tirar). `i.ims` = imagens do token, `poeImagem` troca só `im`, `w` e `h`. Luz e imagens valem em qualquer sistema. Mover não tem ímã nem mão no alto e Selecionar área é ferramenta própria (pedido do dono). Teste `teste/mapa_ajustes.py`.
Janelas (2026-12-24, pedido do dono): nenhuma toma a tela e todas andam pelo título. `leva`/`poeEm` em `ui.js`; `caixaJan`, `medeJan` (encolhe a janela inteira em tela estreita), `alcaJan` (páginas com título próprio), lugar em `mapa:jan:<título>`. A lateral do token (`#ms-p`, título Opções) também: `poeLado`, `mapa:jan:lado`; o lugar guardado só muda ao arrastar, nunca por crescer ou girar. Janela movida = `fixa`: só fecha no ✕ ou no botão dela. `#popup.folha` = janelinha do celular (não é mais folha da largura toda). `.xjan iframe` tem opacidade .999 de propósito (retângulo preto do Chromium). Teste `teste/mapa_janelas.py`.
Pathfinder 1e e volta ao início (2026-12-24, pedido do dono): `pathfinder-dados.js` = tabelas dos livros (só números; os repositórios são públicos, nunca copiar texto dos livros), `pathfinder.js` = ficha `#fpf` em `meta['mapa/ficha'].pf`. Todo total sai de `contaPf(f)` (modos 'conta' e 'livre') e os espaços de `magiasPf`; condição nova entra em `PF_CD`. `separaPf` só põe o dado na mão, nunca rola. `leBloco` lê o quadro do Bestiário e tolera letra trocada do PDF. Voltar ao início = `chegaInicio` em `inicio.js`: foto da mesa (`#sai`, sem toques) encolhe até o cartão, só transform/opacity/clip-path. Teste `teste/mapa_pathfinder.py`.
Sala online (2026-12-24, pedido do dono): `rede.js`. O aparelho do mestre é a mesa e uma linha WebRTC vai a cada jogador (canais `c` garantido, `r` presença, `i` imagens); não há servidor nem TURN, então algumas redes podem recusar (há mensagem). O convite passa pela conta: código `V` + 8 em `donos/{cód}` (`app:'ficha-mapa'`) e recados em `caixas/{cód}/itens` (`sinal()` em `ferramentas/conta-mapa.js`; nos testes, `window.SINAL`). `RD.papel` = '' | 'mestre' | 'jogador'; `visita()` não grava cena nem sala. Toda mudança de item sai de `aplica` como DIFERENÇA (`difere`/`juntaDif`), nunca o item inteiro, inclusive ao desfazer; o mestre confere (`podeJog`) e responde (`eco`). O que está escondido (`daVer`) não vai aos jogadores nem em dados: coisa nova que mandar ids passa por `daVer`. Item de fora só entra por `itemBom`. Dados da cena por `redeCab` (chamado por `grava`). Entrada: o mestre deixa na primeira vez (`sala.deixa`); jogador da mesa ligada entra direto.
Presença (`olhos.js`, como no Foundry): mouse ou dedo com o nome, arraste ao vivo, régua, ponteiro, contorno e nome no selecionado, na cor de cada um. `MV` = itens deslizando (`vivo` e `movido` leem dele; código novo que usa `E.arrasto` para desenhar deve usar `movido`). Cursores e nomes são HTML em `#outros`; ~20 recados por segundo só com movimento. Nome aqui é da pessoa, não do token (o token continua sem nome). Rolagens: `contaRol`/`chegaRol`. Teste `teste/mapa_rede.py` (três navegadores de verdade).
Mouse, início e dados (2026-12-24): `mouse.js` = oito skins em SVG (`curs('pointer')`, nunca o nome do cursor direto), `cursorSobre` diz a mão certa; `viva.js` = personagem animado atrás das salas, só no início; os dados saem da tela 3 s depois de parar.
Gestos (`gestos.js`, pedido do dono): animações curtas, só transform/opacity/clip-path, até meio segundo, nada em laço. `antesDe(raiz, lista, vista, sentido)` antes de refazer uma lista de cartões; `surge` em `aplica`, `GE`/`gesto` lidos por `pinta` e `tokensInteiros`; botão novo com gesto próprio entra em `GESTO`. Sempre conferir `parado()`. Teste `teste/mapa_gestos.py`.
Mover e categorias (2026-12-24, pedido do dono): `noAr` em `gestos.js` (`LEV`: altura, balanço, pouso) só muda o desenho, no próprio arraste e no dos outros (`MV`). `ent.cats` = abas em que um token do APP aparece; filtrar por `naAba(e, cam)`, nunca por `e.camada`, e soltar com a aba de origem (`solte(ent, x, y, aba)`). Teste `teste/mapa_mover.py`.
Endereço de teste: repositório `Almas-Impuras-VTT` (substituiu o do Codex a pedido do dono), atualizado por `mapa/ferramentas/publica.py`; nada se edita lá.

Extensão dentro do mapa: `sksl.js` (efeitos SkSL para WebGL), `obr-sdk.js` (troca o kit do Owlbear na montagem), `obr.js` (anfitrião `window.__obr`), `extensao.js` (porta, botões, janelas, ferramentas), `kit.js` (desenho). `node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear` monta em `mapa/ext/` (fora do git); não mudar o `src/` da extensão por causa do mapa. Item que não é imagem fica em `t:'kit'`, com o original em `k`; metadata = `meta`. Ao trocar de cena, só emitir `pronta` (nunca `itens` junto: as auras somem). Testes: `teste/mapa_extensao.py`, `teste/efeitos_mapa.mjs` e o `e2e.cjs` da extensão sobre a montagem `--teste`.

## Dados reais e personagens da abertura (0.23.0)
- `src/dados-fisica.js` (`FisicaDados`): simula o lance inteiro antes de mostrar; `dados3d.js` gira a malha por uma simetria do sólido para o valor sorteado ficar na face de cima (d4 = ponta de cima). Som: `Som` em `dados3d.js`, uma batida gravada por colisão, no relógio do áudio; `ficha:som`='0' desliga (só no aparelho). No d20, 20 natural vale 25 e 1 natural vale −5, na face e no total (`conta`, regra do dono). `dados/` está no `WEB` e no `sw.js`. Teste `teste/dados.py`.
- Personagens da abertura (refeitos na 0.24.0): cada arte é um boneco de peças. `heroi/<id>.webp` arte parada, `-f` fundo sem o personagem, `-c` atlas das peças, `-p` pálpebras, `-t` miniatura; `src/herois-atlas.js` é GERADO (`ferramentas/herois/empacota.py`). `src/vivo.js` (`Vivo.monta` → `pinta(t em segundos)`) é o motor: malha por peça com pesos de ossos, `E.osso` e `E.corda` (cabelo e pano, com atraso), piscada, clima e luz por cima. `src/herois.js`: esqueleto (`esq`), peças e luz (`L`) de cada um, coordenadas da arte 864×1152.
  O fundo nunca se deforma e o movimento nunca é por distorção da imagem inteira (pedido do dono). Para mexer algo novo, recortar como peça. O rosto é rígido (elipse do `vira`) e `pesc:[abaixo, acima, meia largura]` faz o pescoço ir dos ombros à cabeça; parte escondida que precisa aparecer se desenha em `ferramentas/herois/pintura.py`. O cabelo é separado do rosto (`cabelo` atrás, `franja` na frente, `solta:1`, feitos por `cabelo.py`): para mexer mais, aumentar `a` das cordas, nunca prender cabelo na peça `cabeca`. Amalia, Naim, Frilah e o lado direito da Calliope ficam sem isso, por escolha do dono. Nome de osso/corda não pode repetir no mesmo personagem. `corte` reduz os pontos se o aparelho não acompanha. Só a Amalia fica no cache do site; sem os arquivos dos outros, cai nela.
- Escolha em Configurações: `cfg.heroi` ('aleatorio' ou id; vai para a conta); `ficha:heroi` = último mostrado, para não repetir. `credito` aparece na abertura e na prévia: não tirar. Teste `teste/herois.py`.

## Saco de dados e críticos (0.30.0)
- `src/dados-pele.js` (`DadosPele.LISTA`, desenhos `el:<Elemento>` e outros, shader `k`), `src/dados-fx.js` (`DadosFx`, efeitos `TIPOS`; cada um é função do tempo, `D` = 2,7 s, alfa 0 = luz somada, 1 = matéria), `src/dados3d.js` (`saco()`, `efeito`, `encena`, `Saco.monta`). O mapa usa os mesmos arquivos (`mapa/build.py` junta em `app/dados.js`). Animação caprichada e suave (pedido do dono).
- `localStorage['ficha:saco']` = `{por,num,bom,ruim,salvos,at}`; geral em `ficha:dado`. Botões do saco usam `data-sc`. Desenho novo: acrescentar à `LISTA`, `python3 build.py`, `python3 ferramentas/dados_amostras.py`, `python3 mapa/build.py`. Prévia nunca vira rolagem. Testes `teste/dados.py`, `teste/dados_saco.py`, `teste/mapa_dados.py`.

## Ordem da ficha (pedido do dono)
Personagem, Vida mana e defesa, Atributos, Classes e níveis, Perícias, BBA, Salvaguardas, Armas, Armaduras e itens de proteção, Equipamentos, Magias; depois Talentos e os textos.

## Armas e armaduras
"+ Adicionar" abre a lista do livro (`escolherItem`) ou linha em branco; escolher preenche tudo (`linhaDoLivro`) e nada fica travado. Aba Sistema › Armas/Armaduras tem as listas com ＋.
Ataque da arma em branco mostra o automático (distância/munição usa BBA distância; Acuidade usa o maior; senão corpo a corpo).

## Talentos e textos do livro
Talentos da ficha em `l.tal` `[{n,c,pre,d}]` (`rtal`, `escolherTalento`, `adicionarTalento` em `app.js`): lista com abas por categoria, escolha do livro (`SYS.t`) ou em branco, tudo editável; o antigo campo `f.talentos` virou "Anotações".
Informações raciais/Origem/Informações da classe (`f.raciais`, `f.origem`, `f.classeinfo`) se preenchem pelo livro (`AUTO`, `autoTexto`): só trocam sozinhas se o campo está vazio ou igual ao último texto automático (`f.<campo>_auto`); texto editado fica, e "Usar o texto do livro" força.

## Configurações e temas (0.2.6)
`src/config.js`, aba 6 (`#tcfg`, engrenagem no cabeçalho). Só no aparelho: `localStorage['ficha:cfg'] = {tema, escurece, desempenho, wx, wy, wz}` (wx/wy/wz = posição e zoom do papel de parede); papel de parede no IndexedDB `ficha-cfg` (JPEG até 1600 px), camada `#wall`.
Tema = `html[data-tema]` + variáveis `--tA..--tO2/--tG` (fim do `style.css`): use essas variáveis em cores novas, não carmesim fixo. Animação do tema: partículas em `#fxt` (22 `<i>`, z-index 4, POR CIMA dos cartões, sem toques) e luzes em `#fxb` (2 `<b>`, atrás); brilho correndo na borda do cabeçalho/barra. Só transform/opacity.
Desempenho: `html.leve` (auto = deviceMemory ≤ 3 ou ≤ 4 núcleos) tira `#fxt` e as transições. Transições: `window.aba` embrulhado (seção desliza) e `toggle` dos `<details>` (conteúdo desce).
Foto do personagem: `S.foto` (dataURL WebP 384 px; `fotoDe` abre a janela de recorte circular: arrastar, pinça, roda, controle); sai do link de compartilhar (fica no .json e para amigos).
`main`/`html`/`body` têm `overflow-x:clip`: a seção que desliza na troca de aba não pode alargar a página (empurrava a barra de baixo no celular).

## Dados 3D (0.2.7)
`src/dados3d.js`: botão `#dadobtn` (só na aba Ficha, `body[data-aba]`), bandeja `#dados`. Three.js 0.170 (`three.module.min.js` na raiz, no `WEB` do build e no cache do `sw.js`) via `import()`.
O valor é sorteado (crypto) e a animação termina com a face sorteada para cima (`qFinal`); d10 é geometria própria, d100 = d10 de dezenas + d10, d3 = d6 com 1–3. `Dados3D.conferir()` devolve a face de cima de cada dado (teste: 108/108).
Estilos de resina (0.2.8): `ESTILOS` por tema (casca translúcida + núcleo com textura de canvas + números ouro/cobre/prata), escolhidos na bandeja (`localStorage['ficha:dado']`, 'auto' = do tema).

## PDF (0.2.9)
`src/pdf.js`: `FichaPDF.exportar(id)` (botões `[data-pdf]`). jsPDF (`jspdf.umd.min.js` na raiz, no `WEB` e no `sw.js`) + fontes TTF em `fontes/pdf/`. Lê `S` e os totais da tela. Android salva com `@capacitor/filesystem` e compartilha.
Atenção: o clique global de `app.js` troca de aba em qualquer botão com `data-t`; não use esse atributo para outra coisa.

## Token do personagem (0.28.0)
Bloco `#tkrep` no cartão Personagem (`src/token.js`): `S.tkc` = estilo do criador (`salvo`) ou imagem pronta (`{pronta,im,cel,salvo}`); sem ele, automático. Selo da classe desligado por padrão (pedido do dono). `cel` = casas no mapa. `Token.imagem(N)` devolve a tela com o token. O link de compartilhar não leva a imagem pronta. O mapa próprio reusa este arquivo (`fazToken`). Teste `teste/token_ficha.py`.

## Rolagens, sessão (0.2.13–0.2.14)
`src/rolagens.js`: totais tocáveis (`.rolavel`), `Dados3D.rolarCom({pool,mod,rotulo,depois})`, arma `[data-ra]`, desfazer (`save()` → `Desfazer.marca()`), assistente de nível (opcional, `#nvbtn`).
`src/sessao.js`: modo sessão (`#sessao`, dados em `S.ss`), condições do livro p. 71–72.

`src/token.js`: criador de token (Owlbear), molduras por elemento/raça/clássicas/arcanas/classe/divindade, selo de classe. PNG com `pHYs` (imagem inteira = 1, 2 ou 3 casas, aro com 79% da largura, espaço externo para os efeitos); animado (0.2.18): `preparaAnim` + `EFX`, WebM VP8 com alfa montado à mão (`webmAlfa`) ou WebP animado. Arquivos salvos por `salvarArquivo` (Documentos/Almas Impuras no app).

## Mestre, combate, inventário (0.2.19)
`src/mestre.js`: aba Mestre (nav `data-t=7`, `#tme`), NPCs = fichas `npc:true` (fora de Personagens), cartões rápidos, jogadores = fichas visíveis dos amigos; `Iniciativa` (em `combate.js`; Mestre em `B.mestre.ini`, sessão em `S.ss.ini`); `Magia.lancar`. A iniciativa nunca sorteia (pedido do dono, 0.21.0.2): `v:''` até alguém digitar o total.
`src/ferramentas.js`: inventário visual (`#inv`, embrulha `rs`) e versões da ficha (`ficha:hist:<id>`, via `Desfazer.marca`).

## Ajudas e NPC aleatório (0.9.0)
`src/ajudas.js`: dado some ao rolar, duas colunas (`html.larga`, `.fcol`), resumo fixo `#resumo`, atalhos `#ajbar`, barras `.vbar`, conferência (`Ajudas.conferir`). Cada uma desliga em Configurações › Ajudas da ficha (`Config.aj(k)`, `cfg.aj`, evento `ficha:aj`); cartões da ficha guardam a ordem em `data-i`.
Sistema no estilo do livro (`details.sis`, `.livro`, fontes em `fontes/livro/`); Grimório com `ECOR`/`--ec`; Personagens com menu ⋯ (`pmenu`).
`src/npcgen.js`: `NpcGen.abrir/gera/nome` (botão `#meAle` no Mestre). Mesa: ops `teste`, `resultado`, `presenca`.
Atenção: o clique global de `app.js` também usa `data-d` (botões +/−); não use esse atributo para outra coisa.

## Valores de atributo (0.9.1)
`src/atributos.js` (`Atrib`): compra de 27 pontos (padrão), conjunto padrão, geração aleatória (as duas com a permissão do mestre); base + raça; `S.pa = {m,b,r,rd,esc}`; `Atrib.melhor` (pesos `ORD` por classe) usado pela ficha (`#atgen`) e pelos NPCs.

## Windows
`app/windows` (Electron 45, `com.almasimpuras.ficha`): serve `app/android/www` por `app://ficha/`; `window.almasApp` (preload) faz a abertura oferecer o .exe novo (`versao.json` campo `exe`). O job `windows` de `.github/workflows/apk.yml` gera `Almas-Impuras-Ficha-Setup.exe` e `-Portatil.exe` e publica junto do .apk.

## Amigos
`src/amigos.js`, aba Amigos (nav `data-t=5`). Precisa de conta. Código `F` + 6 letras em `donos/{cód}` com `app:'ficha'` (códigos do TCG não têm `app`, então não se misturam).
Itens na caixa `caixas/{cód}/itens` (mesmas regras do Firestore do TCG): `pedido`, `aceito`, `remove`, `msg`, `ficha` (JSON da ficha sem id/datas/vis), `fichaoff`. O dono lê, guarda em `B.social` e apaga.
`B.social = {cod,nome,nomeAt,amigos:{cód:{nome,estado,at}},conv:{cód:[{id,de,txt,t,ok}]},fichas:{cód:{fid:{f,at}|{off,at}}}}`; mescla em `mesclarSocial`. Não lidas só no aparelho (`ficha:naolidas`).
Quem vê (0.6.0): `vis` liga; `visp` = null/'todos' ou lista de códigos de amigos; `vism` = ids de mesas (jogador) cujo mestre vê. `alvos(x)` dá os destinos; perder acesso manda `fichaoff` (`visMudou`); chips `#visx` (`visUI`).
Nome: mudar manda `{t:'nome'}` aos amigos (2,5 s depois); todo item recebido atualiza o nome do amigo. Campos das mensagens não usam `nome` (o `envia` põe o do remetente): nome de mesa vai em `mn`.
Avisos: `Amigos.avisa(m,cód,cat)` (toast + notificação do sistema se a página está escondida e a categoria ligada; `localStorage['ficha:avisos']`, mapa `AV`). Android com app fechado: `@capacitor/background-runner@3` (`app/android/runners/caixa.js`, copiado pelo build para `www/runners`, a cada ~15 min) lê a caixa pela REST do Firestore com o refresh token que `Amigos.runner()` manda no evento `config`; não apaga nada. `@capacitor/local-notifications` (ícone `ic_stat_ficha`) também agenda o lembrete 1 h antes da sessão (`Mesa.lembretes`).
Ficha com `vis`: vai para os amigos ao marcar, ao aceitar amizade e 8 s depois de cada edição. Ver a ficha do amigo usa `verFicha` (troca `S` por uma cópia, tudo `disabled`, `save` não grava; com `VER.ed` o mestre mexe e `editaMestre` manda `op:'edita'` ao jogador, que só aplica com `x.vme`); sair da aba Ficha volta para a sua. Na ficha vista dá para fazer o token (`#vertk` no `#verb` e `#tkbtn`, que continua ativo).

## Desempenho (0.9.6)
Abas vistas ficam montadas (`section.vista` + `content-visibility:hidden`); `lstSe` (Grimório só refaz se mudou), corpo da magia ao abrir (`corpoSp`/`encheSp`, `.spb`); `montarSistema` no ocioso; `content-visibility:auto` nos cartões; abrir/fechar `<details>` anima só o conteúdo (não animar altura).

## Mesa (0.6.0)
`src/mesa.js`, dentro da aba Mestre (cartão Mesas). `B.mesas` (sou mestre: `{id,nome,desc,at,jog:{cód:{nome,estado}},npcs,itens,magias,hab,avisos,sessao,local,cena,iniOn,rolar,log,env}`), `B.mesasJ` (sou jogador: cópia do estado `e` que o mestre manda), `B.mesasX` (apagadas). Tudo pela caixa dos amigos com `t:'mesa'` e `op`: convite, estado, npc/npcoff, img, presente, tirar (mestre→jogador); aceita, recusa, sai (jogador→mestre); fala (chat/rolagem, entre todos os membros, mesmo sem amizade). `mesclarMesas` na nuvem. Selo `#meb` no botão Mestre.

## Automações (iguais à Ficha 2e V1.1)
Mod. = ⌊(v−10)/2⌋ (o temporário substitui); salvaguardas fracionadas `PR` (bônus fixo uma vez, o maior); BBA fracionado (0.6.1): `CB` = progressão da classe (B 1, M 0,75, R 0,5 por nível, tirada do BBA do 10º nível da tabela; `Outra` usa `c.pb`), soma em quartos (`BQ`) e arredonda no fim; `ataques(b)` = extras com −4 a partir de +5; perícias de classe `CSK` marcadas ao escolher a classe; graduações por nível = `GD` + mod. da INT guardada naquele nível (`c.gi[k]`, sem o temporário; não é retroativo: `gdSync` guarda a INT atual nos níveis novos, `null` se a INT está vazia e `gdFixa` preenche no `change` da INT; `c.gu` = último nível ganho; mudar a INT pergunta se ela foi recebida nele ou vale só para os próximos; tabela "Graduações por nível" em Perícias, `rgd`); conjuração `CA` (classe de nível mais alto ou escolhido); CD = 10 + mod. + outros + categoria (Comum 1 … Divina 5, Profana 6); Humano: +1 graduação por nível (`grHum`, somada às extras); percepção e fluxo passivos = 10 + total.
Foco Elemental (Elementar): `S.foco` (nomes), aba `#gab` no Grimório e cartão `#fococ` na ficha só com `nvEl()` ≥ 1; cabe nível de Elementar em categorias (`catPeso`, `focoUso`); livro final (0.9.2): só guarda magia de uma categoria se conhece ao menos uma magia dela (`conheceCat`, `focoPode`); `FOCN` só no aviso.
Magias conhecidas (0.9.2): `MCON` = Tabela 3–3 pelo nível de personagem, `MADI` = Magias Adicionais do Elementar (`magQt`, `magPode` no cartão Magias; `npcgen.js`).

## Atualizações
`build.py` grava `BUILD` (hash do conteúdo) no app e em `versao.json` (com o link do .apk). Ao abrir, `src/abertura.js` busca o `versao.json`
do site (`almasimpurasofc.github.io/Almas-Impuras-APP/`): no aplicativo, se o número da versão do site for maior, oferece baixar o .apk;
no site, build diferente = cache antigo, recarrega uma vez.
Depois vem `login()` (0.6.0): "Fazendo login" espera `Conta.pronto()` (primeiro `onAuthStateChanged`, até 9 s); sem conta mostra a tela de entrar/criar/esqueci + "Entrar como convidado" (`ficha:convidado` = não perguntar de novo; apagado ao entrar numa conta). Sem internet ou sem o serviço de contas, segue como convidado. Por isso: subir `VERSAO` a cada publicação.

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

## Regra do dono
Antes de mudar algo que já estava definido (visual, comportamento, efeitos), pergunte ao dono. Corrigir bug não é tirar coisas do app.

### Catálogo 0.10.1
Em src/app.js, inicialLivro e cabLivro atendem às páginas de consulta. Usar as classes sis, sis-ic e livro para novas entradas. Manter os botões de ação no resumo e o corpo das magias sob demanda. Após python3 build.py, executar python3 teste/catalogo.py.

- 0.10.2 — O Grimório usa corpoSp e .lv-magia para seguir a página de Aprimorar Inteligência enviada pelo autor. Preservar a ordem dos campos e as informações extras s.x.
Ficha 0.10.3 — tabelas do capítulo 5 em src/app.js, estilos .tabela-eq. Manter o catálogo único e testar com python teste/catalogo.py.

Ficha 0.10.4 — escolhas em src/usos.js por nível de classe. focosCaca, dobras, segredosGaia e marciais devem ser lidos pelo Owlbear na mesma ordem. Não misturar com foco nem com os usos de ss.cont. Ver MUDANCAS.md e teste/escolhas.py.

## Livro Oficial, pastas e formatação (0.16.0)
Tema `Livro` (padrão até a 0.21; `TEMAS` em `config.js`): bloco "tema Livro Oficial" no fim do `style.css`; `--tC/--tD` viram pergaminho (botões vinho só em `.btn`), fontes Cinzel/IM Fell English SC/Crimson Pro (`fontes/livro`), imagens do PDF em `livro/` (`pagina.webp`, `faixa.webp`, `capa.webp`; no `WEB` do build e no `sw.js`). Migração única `migraLivro` (`cfg.livro1`): só quem estava em Padrão (Carmesim) ou sem tema vai ao Livro; script no `<head>` aplica o tema antes da abertura.
Pastas e campanhas: `src/pastas.js` (`window.Pastas`): `x.pasta`/`x.camp` na ficha, `B.campJog` para fichas de jogadores no Mestre (`mesclarCampJog`); filtro por campanha (`ficha:camp:pc|npc`), grupos `details.pasta`, janela Organizar.
Formatação: `blocos`/`inline` em `config.js` (runas `[fogo]`, `#`/`##`, `__u__`, `~~s~~`, `@Nome: texto`, `>` caixa, listas, `---`, tabela `|`); nunca HTML do usuário. Tutorial em Configurações (`FMT_GUIA`, `#fmtTeste`). Teste `teste/livro_tema.py`.
Páginas do livro (0.16.1): `src/paginas.js` (`PAG = {cap,r,o,c,h:'Classe|Seção',t,m,k,cond,eq}`, página impressa) é GERADO por `python3 ferramentas/paginas_livro.py "<PDF do livro>"` (não editar à mão; rodar de novo quando o livro mudar). `pagDe`, `pgChip` ("p. N" no resumo) e `pgBrasao` (brasão em `cabLivro(tipo,n,p)` e `corpoSp`) em `app.js`; capitulares em `.livro.lv-capit`. Fontes oficiais do livro (repositório almas-impuras-livro, `diagramacao/assets/fontes_ttf`, OFL) em `fontes/livro/*.woff2`, incluindo `AlmasImpuras-Simbolos` (runas: M A R C E F L T S), usada por `[fogo]`… e `[mana]` na formatação.


Samurai (0.17.0, pág. 61) — preservar os IDs de contador ketto e kamae e a lista posturasSamurai na ordem das escolhas. Limites [4,4,7,10] por nível de classe em src/usos.js e na extensão. Teste em teste/samurai.py.

## Ficha 0.18.0 · organização e itens
- Campanhas e pastas continuam sendo nomes nas fichas. Editar aplica a todo o grupo de mesmo nome em PCs e NPCs. Atualizar também campJog, filtros e chaves de pastas fechadas. O arraste só marca, o botão Confirmar grava.
- Espaços extras em S.espacos (id e n), capacidade em S.f['e_'+id], local em r.s. Chamar montarEspacos ao trocar de ficha. A lista SPC também é usada no PDF.
- Entrega usa B.mesasJ, estado jogador, e.jog. Só itens da própria ficha, sem NPCs. Os dois jogadores precisam abrir a versão atual com internet. O código social Fxxxxxx continua sendo do jogador. A caixa de itens usa prefixo I antes do código, em donos/I{cod} com app ficha-itens e caixas/I{cod}/itens. Conferir mesmo uid do código social antes de debitar. Se o registro falhar, conferir as regras do Firestore para o novo prefixo e o campo app. Não usar a caixa social para itens, versões anteriores apagam mensagens desconhecidas. A seleção da mesa é validada no cliente com o estado conhecido da mesa.
- Preservar invRev por tipo e a fila de Conta. Nunca gravar o saldo em separado ou apagar entregas no listener. Testar com python3 build.py e python3 teste/mesa_itens.py. Em duas contas de teste na mesma mesa, enviar 2 de 5 unidades. Verificar 3 na origem, abrir Equipamentos > Receber itens, guardar em outra ficha e verificar que o recebimento não volta ao reconectar.
- Revisão 1. O mapa de arraste e Onde guardar em src/ferramentas.js leem SPC. Ao restaurar o histórico local, manter o inventário vigente de cada tipo cuja invRev mudou desde a versão antiga.

## Ficha 0.19.0 · Aljava e Munições Rúnicas
- Em src/flechas.js, cada aljava é uma unidade em S.l.eq. r.flechas contém as quantidades por elemento e Comum. Pilhas soltas usam q e, se mágicas, r.runa. Somar os tipos no mesmo recipiente antes de arredondar. Cada grupo iniciado de 10 ocupa 0,5 espaço. Ao remover ou enviar uma aljava, descarregar na bolsa da ficha de origem, inclusive durante a transação.
- S.flechasFeitas conta a produção desde o descanso. O máximo vem de flechas-runicas em src/usos.js. Não descontar do saldo de disparos na produção. O botão Usar 1 retira a unidade e baixa o saldo rúnico. O Owlbear só recebe o contador agregado já existente. O relógio do mundo não está disponível, por isso 24 horas de jogo são indicadas manualmente.
- Rodar python3 build.py, python3 teste/flechas.py e python3 teste/mesa_itens.py.
