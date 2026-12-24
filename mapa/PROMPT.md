# Prompt de trabalho · VTT Almas Impuras no jeito do Owlbear

> Escrito por Claude para Claude, a pedido do dono (24/12/2026). Leia inteiro antes de começar cada etapa.
> Antes: `git fetch`, `MUDANCAS.md` dos dois repositórios, `CLAUDE.md`. Responder em português.

## 1. Objetivo
Uma mesa virtual própria que um grupo acostumado ao Owlbear use sem reaprender nada, com a extensão Almas Impuras embutida, e mais fluida que o Owlbear no Redmi Pad 2.
O dono pediu réplica das **funções e do modo de usar**: como arrasta o token, como põe um mapa, onde cada botão fica, como a nossa extensão aparece.

Fica em teste, fora do app publicado, até o dono mandar. O app continua com o Owlbear.

## 2. Limites
- **Entrar no Owlbear:** o site barra acesso automático (403 daqui; "Verify you are human" no Android virtual). Não marcar a caixa, não contornar, não usar conta do dono, não usar espelhos do site. Os testes automáticos do app também não visitam o Owlbear.
- **O que vale como fonte:** gravações e prints feitos pelo dono no aparelho dele; central de ajuda lida pela busca; blog oficial; tipos do kit oficial (`@owlbear-rodeo/sdk`, já instalado na extensão); o nosso próprio código.
- **Nunca copiar** código, ícones, artes, sons, fontes de marca, nome ou logotipo do Owlbear, nem o código do 1.0 (licença não comercial). Função e posição de botão podem ser iguais; desenho e texto são nossos.
- **Nunca afirmar** que algo está "igual" sem gravação ou fonte. Marcar como suposição.
- Nenhum dado rola sozinho, nem iniciativa. Não mudar o visual dos efeitos da extensão. Pagamento de serviço, só com o dono ciente do valor antes.

## 3. Decisão de arquitetura: a nossa extensão roda dentro da VTT, sem reescrever
A extensão tem centenas de efeitos, regras e telas prontos e testados. Refazer à mão perderia coisas.
Criar uma **camada compatível**: `mapa/src/obr.js`, implementação nossa das mesmas funções que a extensão chama. `teste/obr-falso.js` da extensão já imita essa interface e serve de ponto de partida e de contrato.

Funções que a extensão usa hoje (levantadas no código):
- cena: `items` e `local` (get, add, update, delete, onChange), `getMetadata`, `setMetadata`, `isReady`, `grid.getDpi/getScale/onChange`
- sala e gente: `room.getMetadata/setMetadata/id`, `party.getPlayers/onChange`, `player` (id, papel, nome, seleção, conexão, onChange)
- interface: `contextMenu.create` (com página embutida), `tool.create/createMode/createAction/activate*`, `popover`, `modal`, `action`, `notification`, `viewport.getHeight`
- tempo real: `broadcast.sendMessage/onMessage`, `interaction.startItemInteraction`
- itens: IMAGE, PATH, TEXT, EFFECT (`buildImage`, `buildPath`, `buildText`, `buildEffect`)

Regras da camada:
1. As dez páginas da extensão abrem em iframes da mesma origem, com a camada no lugar do kit oficial na hora de montar. O código em `src/` da extensão não muda.
2. O item da VTT passa a ter os campos do kit: `layer` (MAP, GRID, DRAWING, PROP, MOUNT, CHARACTER, ATTACHMENT, NOTE, TEXT, RULER, FOG, POINTER, POST_PROCESS…), `attachedTo`, `disableAttachmentBehavior`, `metadata`, `zIndex`, `visible`, `locked`, `disableHit`, `createdUserId`. Migrar as cenas já gravadas.
3. EFFECT é SkSL: escrever um tradutor SkSL → GLSL (tipos `float2/half4`, `main(float2 coord)`, uniformes `size` e `time`, cor pré-multiplicada). **Provar isto primeiro**, com todos os programas da extensão compilando e comparados com o Skia (`canvaskit-wasm`, só no teste). Se algum não traduzir, listar, não simplificar o desenho.
4. Só redesenhar quando algo muda. Um efeito com `time` visível na tela mantém a animação; fora da tela, não.

## 4. Funções a reproduzir
Fonte: **A** ajuda oficial, **B** blog, **K** kit, **N** nosso código. "Gravar" = o jeito exato só se conhece vendo.

| Função | Comportamento conhecido | Fonte | Na VTT hoje |
|---|---|---|---|
| Tela | ferramentas à direita; modos e ações no alto, ao centro; doca embaixo; menu flutuante na seleção | A, B | existe; conferir medidas · Gravar |
| Doca | abas Cenas, Mapas, Objetos, Montarias, Personagens, Acessórios, Notas; busca em todos os tipos, com o tipo na miniatura; no celular, barra fina que abre puxando | A, B | feito em `acervo.js` (falta Notas) |
| Pôr imagem | arrastar da doca para a cena; arrastar uma cena troca de cena | A, B | feito; cena troca no toque |
| Arquivo solto na tela | roda de escolha do tipo; Shift trava a posição | B | usa a aba aberta |
| Gerenciador | coleções, etiquetas, enviar vários, texto padrão dos novos tokens | B | feito: coleções, pastas, etiquetas, favoritos, vários de uma vez |
| Pôr e alinhar mapa | "49x28" no nome do arquivo define a grade; senão, número de casas ou réguas arrastadas; eixos travados ou livres; a grade se destaca ao alinhar | A, B | feito em `alinha.js`: acha a grade sozinho, editor com lupa |
| Mapa travado | nasce travado; toque duplo seleciona | A | feito: toque duplo ou botão direito |
| Mover token | encaixe na grade, régua durante o arraste, acessórios e montaria juntos, posição ao vivo para os outros | A, K | livre até soltar, encaixe suave, sem menu depois; falta sala online |
| Girar e redimensionar | alças na caixa; Alt e Shift mudam o jeito | B | só cantos · Gravar |
| Navegar | pinça, roda, arrastar, inércia ao soltar, sincronizar a visão com os outros | B, K | inércia feita; falta sincronia |
| Grade | quadrada, hexagonal nos dois sentidos, dimétrica, isométrica; linha cheia, tracejada, pontilhada; escala com unidade | K, B | feito, com isométrica e 2:1 |
| Medir | régua e movimento; Xadrez, Alternada, Euclidiana, Manhattan, Hexágono; texto acompanha o zoom | A, B, K | falta o modo movimento |
| Desenhar | formas, linhas, pincel, polígono; tracejado; abaixo da grade pelo menu Camada | A, K | sem tracejado |
| Editar traçado | pontos arrastáveis, criar ponto no contorno, toque duplo apaga, Alt curva | B | falta |
| Névoa | formas, preencher o resto, cortar e cobrir, pincel de seleção rápida, prévia do jogador, cor | A, B | sem seleção rápida, prévia e cor |
| Névoa dinâmica | paredes, portas que abrem no toque, luz no token (raio, ângulo, borda), colisão, luz secundária | B, K | feito em `luz.js` (falta borda suave por luz e luz secundária) |
| Texto e notas | negrito, itálico, sublinhado, alinhamento; nota adesiva como tipo próprio | A, B | texto simples |
| Mapas grandes | imagem em blocos e várias resoluções, carregados só quando visíveis | B | imagem inteira |
| Mapas e tokens animados | vídeo como imagem | B, N | falta |
| Permissões | criar, alterar e apagar por camada; "só o dono" para personagens | A, K | só mestre e jogador |
| Ordem dos itens e modelos prontos | lista de camadas; salvar token pronto com tudo | B | token lembrado (único ou modelo) feito; falta lista de camadas |
| Sala | convite por link, nome e cor do jogador, quem está presente | A, K | falta |

### A nossa extensão (tudo **N**; roda pela camada da seção 3)
Barras de PV, mana e recursos; escudo de CA; contadores; condições; Morrendo e salvaguardas contra a morte; menu do token e painel completo; régua em metros e modo mover com terreno; áreas de magia; mira e conjuração com custo, Foco e concentração; biblioteca de efeitos (`docs/BIBLIOTECA.md`); habilidades por classe; efeitos criados; Surto, auras, voo, prancha, portais, espírito; modificadores; iniciativa; ficha do app ao vivo; regras de quem vê o quê; qualidade por aparelho.
Conferência: cada item de `docs/BIBLIOTECA.md` e cada caso de `teste/e2e.cjs` da extensão, rodando na VTT.

O que as gravações do dono mostraram está em `REFERENCIA.md`.

## 5. O que pedir ao dono antes de imitar o jeito
Gravações de tela do Redmi Pad 2 ou do computador, uma por assunto, 30 a 60 segundos, sem narrar:
1. arrastar um token devagar, rápido, vários juntos, e soltar fora do centro da casa;
2. girar, redimensionar e abrir o menu do token (mostrar todos os botões e submenus);
3. pôr um mapa novo do começo ao fim, com o alinhamento da grade;
4. criar uma cena, trocar de cena e abrir o gerenciador de imagens;
5. névoa: desenhar, preencher, revelar, ver como jogador;
6. régua, desenho, texto e nota, passando por todos os modos;
7. zoom e arraste do mapa com um e dois dedos;
8. extensão: menu do token, dano, uma magia com mira, uma área, Surto, iniciativa;
9. o mesmo token movido pelo mestre, visto na tela do jogador.

De cada gravação tirar (quadro a quadro, com `ffmpeg`): posições e tamanhos, duração e curva das animações, folga antes de arrastar, quando encaixa (durante ou ao soltar), o que aparece e some, ordem dos menus. Anotar em `mapa/REFERENCIA.md` com arquivo e segundo. Não subir as gravações ao repositório, que é público.

## 6. Etapas
Cada etapa termina com testes passando, print em 1280 × 800 e em celular, registro no `MUDANCAS.md`, push só no branch de trabalho e página de teste atualizada para o dono.

1. **Prova dos efeitos.** Tradutor SkSL → GLSL. Pronto quando todos os programas compilam e a diferença para o Skia é imperceptível.
2. **Camada compatível.** Itens novos, `obr.js`, páginas da extensão. Pronto quando o `e2e` da extensão passa na VTT e as barras, o menu, uma magia, uma área e a iniciativa funcionam no toque.
3. **Jeito do Owlbear.** Ajustar gestos, menus e doca pelas gravações; completar a tabela da seção 4 de cima para baixo. Pronto quando cada linha aponta a fonte ou o segundo da gravação.
4. **Desempenho.** Blocos de imagem, só o visível, itens iguais desenhados juntos.
5. **Sala online.** Firebase do app: convite, presença, posição ao vivo, permissões. Antes, levantar limite gratuito e custo de guardar mapas e perguntar ao dono. Testar com dois navegadores.
6. **Avançado.** Névoa dinâmica (feita; ver `mapa/ANALISE.md`, comparação com Foundry e Roll20 e a ordem do que vem), notas, modelos, mapas animados, isométrica.
7. **Trazer a cena.** Só se houver exportação feita pelo próprio dono; nada de extrair pela página.

## 7. Meta de desempenho
Redmi Pad 2, cena da sessão com a extensão ligada, medida por ele. Owlbear hoje (parado / em movimento):
Máximo 90 / 40–45 · Equilibrado 62 / 33–37 · Nítido 25 / 22.
Meta em movimento: 60 no Equilibrado e nunca pior que o Owlbear em nenhuma qualidade. Parado e sem efeitos animados: nenhum redesenho. O número só vale medido no tablet; o computador daqui não tem placa de vídeo.

## 8. Como trabalhar
- Uma etapa por vez, começando pela que pode derrubar o plano.
- Testar com toque, mouse e teclado. Rodar `teste/mapa_proprio.py`, os testes da extensão e abrir os prints para olhar de verdade.
- Dizer o que não foi testado. Diferença do Owlbear que for melhoria: perguntar antes.
- Não publicar no main sem o dono autorizar aquele lote.
