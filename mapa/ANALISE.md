# Foundry VTT e Roll20 comparados com o nosso mapa

Leitura feita em 24/12/2026 nas páginas oficiais. As páginas de ajuda do Roll20 recusam leitura automática (403): o que vem só do resumo da busca está marcado com (b).
Regra: aproveitar a ideia e a função. Código, ícones, arte e textos são nossos.

| Função | Foundry VTT | Roll20 | Nosso mapa |
|---|---|---|---|
| Paredes | bloqueiam movimento, visão, luz e som em separado; tipos sólida, terreno, invisível, etérea, janela | barreiras, inclusive de um só lado (b) | **feito**: parede, janela (barra o passo, deixa ver), cortina (tapa a vista, deixa passar). Falta: som, terreno e um só lado |
| Portas | aberta, fechada, trancada, secreta; ícone só para quem enxerga | portas e janelas (b) | **feito**: as quatro formas; a névoa e a visão escondem o ícone |
| Luz | clara e penumbra, ângulo, cor, 20+ animações, transição dia/noite | luz clara e fraca (b) | **feito**: clara, penumbra, abertura, cor, tremular opcional, claridade do lugar. Falta: transição de dia para noite |
| Visão do token | alcance, ângulo e modos (no escuro etc.) | visão e visão no escuro (b) | **feito**: quem enxerga pelo grupo e visão no escuro. Falta: ângulo e outros sentidos |
| Explorado | por usuário; no v14 pode ser compartilhado | modo explorador, em cinza (b) | **feito**: do grupo, gravado no aparelho |
| Colisão | paredes barram o jogador; caminho com vários pontos | barreiras (b) | **feito**: o dedo contorna a parede e a régua soma as voltas |
| Telhado | peças por cima que somem quando alguém entra | Foreground: objetos somem com o token perto | **feito**: camada Telhado |
| Mapas prontos | módulos leem Universal VTT | não verificado | **feito**: `.dd2vtt`, `.uvtt`, `.df2vtt` com imagem, paredes, portas e luzes |
| Desempenho | guia avisa que paredes demais pesam | motor refeito em WebGL: instâncias e atlas, de 2.000 a 3.000 chamadas de desenho para menos de 100 | WebGL próprio, só desenha quando muda. **Próximo**: atlas e instâncias para os tokens |
| Regiões | teleporte, custo de movimento, pausa, troca de andar | não verificado | falta |
| Andares | Scene Levels (v14) | não verificado | falta |
| Notas no mapa | notas ligadas ao diário | map pins (beta) | falta |
| Toque | não aparece nas páginas lidas | tablets com toque | **feito para toque desde o começo** |

## Ordem indicada
1. Atlas e instâncias para tokens, com a medida do Redmi Pad 2 na mão.
2. Notas no mapa (alfinetes) e regiões: teleporte, terreno difícil (a régua soma) e aviso ao mestre.
3. Andares na mesma cena.
4. Parede de um só lado, som, dia e noite.
5. Sala online (perguntar limites e custo antes).

## Fontes
- Foundry: https://foundryvtt.com/article/walls/ · /lighting/ · /tokens/ · /scenes/ · /tiles/ · /scene-regions/ · /content-creation-guide/ · https://foundryvtt.com/releases/14.359
- Roll20: https://blog.roll20.net/posts/10x-vtt-performance-update/ · https://blog.roll20.net/posts/vtt-performance-april2026/ · https://pages.roll20.net/jumpgate · (b) https://help.roll20.net/hc/articles/360051768974 e /360052521913
