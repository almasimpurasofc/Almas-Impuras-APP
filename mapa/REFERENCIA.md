# Observações das gravações do dono (Owlbear no celular)

As gravações não ficam no repositório. **A** = `1000447513.mp4` (196 s), **B** = `1000447518.mp4` (48 s), 2026-12-24.
Serve para comportamento e posição. Código, ícones e arte são nossos.

| Onde | O que acontece | Na nossa VTT |
|---|---|---|
| A 0–14 s, arrastar token | segue o dedo sem pular de casa; só ao soltar vai para a casa; nenhuma régua, caixa ou menu, nem durante nem depois; a doca some e volta | igual, com 120 ms para assentar. Dois dedos movem e aproximam |
| A, colunas | ferramentas à direita, com "v" para recolher; barra no alto à esquerda, com "«" | igual |
| A, doca | cinco botões: ⋯, busca, acervo (com seta), gerenciador, grade/visão. Aberta: fila de miniaturas redondas, abas por tipo e o losango colorido da coleção; pastas coloridas abrem ali mesmo | igual; Notas ainda não |
| A, token vindo da doca | entra selecionado, com alças | alças sim; o menu só abre no toque (pedido do dono) |
| A, celular | o menu da seleção ocupa o lugar da doca | igual, também no computador (ver abaixo) |
| B, busca | campo, Favoritos e etiquetas; Ctrl+K busca, Ctrl+I gerenciador | igual |
| A, gerenciador | tela cheia: coleção, recentes, nova pasta, enviar; busca; abas; cartões em duas colunas com lápis | igual, mais seleção de vários |
| A, importar | mostra o tamanho achado ("32x32"), mesmo sem número no nome do arquivo | o tamanho aparece no aviso ao entrar, com "Ajustar" |
| A, padrões da imagem | nome, tamanho com cadeado, alinhar em três passos (início, tamanho, ajuste) com lupa redonda e mira, visível, travado, grade; pergunta se sair sem salvar | igual, mais "Procurar a grade sozinho"; sem recorte |
| A, cenas | miniaturas; ao trocar, uma tela com ícone | igual, com o nome da cena |
| A, grade | cor, opacidade, tamanho, espessura, encaixe, tipo (quadrada, dois hexágonos, isométrica), linha (contínua, tracejada, pontilhada), medida, posição e aproximação | igual; "sincronizar a visão" depende da sala online |
| A, menu ⋯ | armazenamento, ajustes, extensões, novidades, ajuda | conta do app, dados, cenas, desempenho, armazenamento, novidades, ajuda |
| A, outras extensões | Dados; Persistent Tokens (único ou modelo) | dados 3D do app, só no toque; "Lembrar este token" único ou modelo |

## Barra da seleção e lista na lateral
**D** = `1000447703.mp4` (17,8 s), 2026-12-24:
- tocar no token troca a doca por uma barra com os botões dele (visível, travar, camada, duplicar, texto, apagar, ⋮); soltar a seleção traz a doca de volta (6–7 s). As ferramentas continuam à direita;
- ⋮ abre um painel na direita, com cerca de metade da largura do celular, que termina logo acima da barra e cobre as ferramentas. Linhas com ícone e nome, em grupos, e uma parte da extensão que abre e fecha;
- lista curta fica embaixo; comprida cresce para cima e rola inteira. Tocar no mapa fecha.
Na nossa: igual na posição e no funcionamento, com nome embaixo de cada botão. Trocar de token com a lista aberta mantém ela aberta.

## Início e salas
**E** = `1000447704.mp4` (22,1 s), 2026-12-24:
- início com arte em tela cheia e logotipo; perfil com conta, espaço usado e Salas em duas abas (mestre e jogador), cartões com capa, nome e lápis, criar e entrar em sala;
- ao entrar, a capa ocupa a tela enquanto conecta.
Na nossa: arte do livro (com o crédito do artista), logotipo, abas Mestre e Jogador, cartões com capa (enviada ou foto da última cena), criar, editar, apagar. Jogador lista as mesas da conta do aplicativo; entrar na sala de outra pessoa depende da sala online, que não existe ainda.

## Ímã da grade
**C** = `1000447695.mp4` (30 s), 2026-12-24, medido quadro a quadro (casa = 164 px na medida usada):
- gruda em dois tipos de ponto: centro da casa e cruzamento das linhas. No meio de uma linha, não;
- grudou quando foi solto a até 0,20 de casa (C 28 s: 33 px) e ficou onde estava a 0,27 (C 3,9 s: 44 px). Usamos 0,25 (`IMA` em `ferramentas.js`);
- segurando, segue o dedo; no fim, pula para o ponto;
- o painel da grade tem a chave que desliga (C 17 s): desligado, fica sempre onde foi solto.
Na nossa: botão Ímã na barra de modos e no painel da grade. Mapas e paredes continuam encaixando sempre.

## Dados
**F** = `1000447725.mp4` (44 s), 2026-12-24:
- um dado no fim da barra do alto abre e fecha uma coluna estreita na esquerda, logo abaixo dela: d20, d12, d10, d100, d8, d6, d4, escrita e bolsa;
- tocar num dado abre o painel ao lado da coluna, com a quantidade no próprio dado, vantagem e desvantagem, modificador, explosão e a barra de rolar embaixo (quem vê e a conta, "2d20 + 4"); tocar de novo soma outro dado, ✕ limpa;
- ao rolar, o painel volta a ser coluna e os dados caem por cima do mapa, na tela inteira, sem mesa, só com a sombra; param em qualquer lugar;
- o resultado aparece num cartão embaixo, à direita, acima da doca: valores, conta e total, com rolar de novo e rever. Os anteriores ficam empilhados em cartões menores; dá para recolher e limpar tudo;
- a escrita aceita 2d20kh1+5 e dados fora do comum (2d5), avisa o erro e guarda as usadas, com opção de fixar;
- a bolsa é uma página inteira: conjuntos de dados, estatísticas, registro e ajustes.
Na nossa (`src/dados.js`, `src/dados-mesa.js`): mesma posição e mesmo funcionamento, com as resinas, os sons gravados e a física do aplicativo. A face que vale fica acesa e as outras apagadas; o dado que não conta escurece; no d20, 20 natural vale 25 e 1 natural vale −5 (regra do dono); dado que não existe de verdade (d5) entra só no cartão. "Quem vê" fica para a sala online. Bolsa = estilo, som e rolagens; sem estatísticas.

## Nossa VTT no celular (gravação do dono, 37 s, 2026-12-24)
Janelinhas de Luz e de Camada não fechavam: cobriam o botão que as abriu, e o toque no painel de estatísticas (um quadro à parte) não chegava ao mapa. O painel ficava vazio por cerca de 1 s a cada token. Corrigido: folha embaixo com ✕, fecha ao tocar em qualquer lugar, e o painel fica pronto antes do toque.

## Tamanho do mapa (`src/alinha.js`)
Ordem: número no nome do arquivo que combine com a proporção → linhas desenhadas na imagem → pontos por polegada do arquivo → medida em pixels por casa de costume → estimativa (avisa "confira").

## Vídeos G e H (2026-12-24): luz e troca de imagem
- Luz do token, na lista do ⋮: alcance em número com a unidade da cena; ângulo em volta ou lanterna; borda dura ou suave; tipo que enxerga ou só ilumina; girar (só na lanterna); tirar a luz. Tudo muda na hora, com a lista aberta.
- Na lanterna o token de quem a carrega fica cortado pela sombra: na nossa ele aparece inteiro (pedido do dono).
- Troca de imagem, na mesma lista: miniaturas lado a lado, a atual marcada, e um + para pôr outra. Ao trocar, o token some por um instante até a imagem carregar; na nossa a troca espera a imagem.

## Vídeo do dono, 2026-12-24: enviar um mapa no Owlbear
- ADD abre uma tela de envio; a imagem escolhida vira um cartão com o tamanho em casas (22x33), o peso, uma lixeira e um + para juntar mais. Fechar ou Importar.
- Importar leva de volta à lista de mapas, com a imagem nova na frente. O lápis do cartão abre os padrões da imagem.
- Nada entra na mesa sozinho: o mapa só vai para a mesa quando é arrastado da lista.
