# Registro de mudanças (para as duas contas do Claude)

O dono usa duas contas do Claude neste projeto (APP e TCG). Toda mudança feita
no APP ou no TCG é anotada aqui, a mais nova no topo, para a outra conta saber
o que mudou sem ler o histórico inteiro do git.

O TCG (`almasimpurasofc/Almas-Impuras-TCG`) tem um arquivo `MUDANCAS.md` igual.
A mudança vai para o arquivo do repositório que foi alterado. Se mexer nos dois, anote nos dois.

## Como anotar
- Data (AAAA-MM-DD), conta/sessão e branch.
- O que mudou e por quê, em poucas linhas, com os arquivos principais.
- O que ficou pendente ou a confirmar com o dono.
- Ao começar, leia as entradas desde a sua última anotação.

---

> O mapa próprio entra no app na 0.29.0, a pedido do dono (2026-12-24). Código em `mapa/`, montado em `vtt/`. Publicar no `main` só com o OK dele.

## 0.53.0.3 · Escolhas da classe na criação e ao subir de nível · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (falta o OK para publicar)
- Pedido do dono: toda classe com escolha pergunta na criação e na upagem (Artimanhas no 2º do Assassino, divindade no 1º do Paladino).
- `criar.js`: `pedidos()` devolve os blocos de escolha da classe no nível (divindade, Magia Divina, mana primordial, elemento secundário, idioma, ferramenta de artesão, terrenos e os grupos de `Usos`). Um passo só, `esc`, depois da classe (ao subir, depois do atributo); com um bloco ele leva o nome da escolha. `D.ec` guarda as que não são de grupo; `poeEscolhas` põe na ficha. Talento Marcial mostra o requisito que falta.
- Campos novos: `f.elem2` (elemento secundário) e `f.ferr` (ferramenta do Monge), editáveis em Habilidades e recursos. Assassino ganha Gírias dos Ladrões em Idiomas.
- A divindade do Paladino saiu da vaga do Altar: é o passo dela.
- Fora: o objeto do Foco Elemental (não há campo na ficha). O livro ainda não tem magia Incomum de alguns elementos: sem opção, a Magia Divina não pergunta nesse nível.
- Teste `teste/criar_escolhas.py` (as 10 classes até o 10º nível).

## 0.53.0.2 · Novo personagem = passo a passo · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Pedido do dono: o botão principal da tela Personagens é o passo a passo (`#novapp`, no alto, largura toda). A ficha vazia continua em `#nova`, agora "Ficha em branco", ao lado de Importar ficha.
- Troca de arte no Palco (pedido do dono: não estava fluida): `vivo.js` monta sem prender a tela (`createImageBitmap`, `KHR_parallel_shader_compile`, malha aos poucos, `o.vale()` = desistiu, primeiro quadro já pintado, `pausa`, `aquece`); em `criar.js`, `pintaArte` deixa a arte antiga viva até a nova estar pronta e faz uma passagem só (arte parada só se passar de 0,9 s); a faixa de retratos não é mais refeita a cada toque (`poeFita`).
- Habilidades tocáveis no Palco (pedido do dono): `data-cria=dica`, tocar ou segurar, quadro `.pa-dica` com o texto do livro (`sobre(n)`).
- Passo `eu` (Nome e imagem) antes do Altar; o nome saiu do alto da tela, que mostra só o nome escolhido. Token no Altar (`.pa-tk`, `Token.abrir(x)` com o rascunho; fica em `D.tkc`).
- Origem Difusa: passo `orig2` só com o talento, campo `f.orig2`, `Regras.outra()`; `Regras.origem(n)` vale para as duas (só habilidades; os +1 em perícias são da principal). Talento que o livro só dá na criação aparece como "falta" ao subir de nível. Extensão 0.51.2 lê `orig2`.
- Testes: `teste/criar_passos.py` (novo), `criar`, `palco`; na extensão `teste/origem-difusa.mjs`.

## 0.53.0.1 · Ombros das raças · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Aviso do dono: os ombros das raças se deformavam, mais no Orc e no Meio-Orc. Cada casal era uma peça só: a cabeça e as mechas puxavam a pele do ombro.
- `ferramentas/racas/mechas.py` (novo, usado por `empacota.py`): cabelo, tranças e barba viram peças próprias, atrás (`tr1`, `tr2`) ou na frente (`fr1`, `fr2`) do corpo, com a pele completada por baixo. Mechas marcadas à mão em `M`; orelhas, brincos e presilhas protegidos em `X_`. O Halfling, de cabelo curto, continua numa peça só.
- `src/racas.js`: `zona` (a cabeça só puxa o pescoço) e `pousa` (a ponta apoiada no ombro acompanha o ombro). `src/vivo.js`: aceita as duas e corrige o ponto que ficava sem peso quando dois rostos o puxavam. Os personagens da abertura não mudaram.

## 0.53.0 · O Palco e o Altar: criar personagem, NPC e subir de nível · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Pedido do dono: interface de jogo de RPG, sem perder o livro. De cinco rascunhos, ele escolheu O Palco (passo a passo) com O Altar (tela final), "também usada na upagem" e para NPCs. `src/criar.js` refeito, com três modos (`pj`, `npc`, `nivel`); estilo em `src/criar.css`.
- Passos por nome, não por número (`data-crv="cls"`); rascunho antigo é lido. NPC tem rascunho próprio (`ficha:criando-npc`). Subir de nível não guarda rascunho e só muda a ficha no último toque; o assistente antigo saiu de `rolagens.js` (ficou `Nivel`, o que o livro dá em cada nível).
- Altar: o retrato é a imagem escolhida para o personagem (pedido do dono); sem ela, a arte da classe.
- Raças com arte animada, como as classes: figuras do Word do livro (autorizado pelo dono) recortadas em peças, `racas/`, `src/racas.js`, `src/racas-arte.js` (GERADO por `ferramentas/racas/empacota.py`). Cenários diferentes dos das classes (pedido do dono), de pinturas em domínio público (CC0) dos museus de Cleveland e de Chicago; autores e endereços no alto de `ferramentas/racas/fundos.py`.
- `src/vivo.js` aceita vários rostos na mesma arte (`rostos`, `olhos` em lista). Os personagens da abertura não mudaram.
- Mestre › Novo NPC pergunta o jeito: passo a passo, só o essencial, aleatório ou copiar.
- Testes: `teste/palco.py` (novo), `teste/criar.py` e `teste/origens.py` acertados para a tela nova.

## 0.52.0.2 · Disparo Rápido sem BBA · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Pedido do dono: o talento não tem BBA de pré-requisito (a 0.52.0.1 saiu com +3). Corrigido também no livro 0.2.1v.

## 0.52.0.1 · Ataque em Movimento, Disparo Rápido, Golpe Penetrante, Revidar e Localizar Alvo · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Ataque em Movimento: a linha "Normal" saiu, a pedido do dono. Em Almas Impuras todo personagem pode se mover antes e depois de atacar; o talento evita o Ataque de Oportunidade do alvo.
- Disparo Rápido ganhou o pré-requisito BBA +3 (pedido do dono, "por enquanto"), na tabela e no texto. Os dois em `src/dados.js` e no livro 0.2.1v.
- Golpe Penetrante ignora 4 de RD/Físico e 4 de RD/Mágico (eram 2; pedido do dono). Muda também o lembrete em `tecnicas.js` (extensão 0.51.1).
- Revidar: "dentro do seu alcance" (estava "fora"); texto do dono. Pré-requisito BBA +5 (era +8). Descrição e lembrete acertados junto.
- Localizar Alvo pede Des 19 e BBA +9 (eram Des 21 e BBA +10; pedido do dono).

## 0.52.0 · Origens refeitas e regra de Conhecimento · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Pedido do dono, origem por origem. 22 origens: 15 revistas e 7 novas (Cozinheiro de Estrada, Estudioso, Explorador de Ruínas, Guarda da Cidade, Ladrão de Rua, Marcado pelo Elemento, Mensageiro). Cada uma = habilidade especial + 1 em duas perícias. Saíram do livro a origem Mercenário e o talento Presença Intimidadora; ficha antiga continua com o bônus e o efeito.
- `BONUS_PER.o` (`app.js`) = lista das duas perícias; Ofícios e Profissão acham a linha pelo nome ou preenchem uma vazia (`profSlot`). Estudioso soma 1 em todos os Conhecimentos.
- `Regras.origem(nome)` e `Regras.passiva()` (Soldado: +2, +3 no 6º, +4 no 10º). Estudante Elemental: +1 Comum em `magQt`. Prodígio Arcano: +1 PM nos níveis pares no assistente de nível.
- `usos.js`: contadores `o-…` com classe `Origem:<nome>` (nível do personagem), iguais na `habilidades.js` da extensão. Marcado pelo Elemento: `S.marca` = dois tipos de dano.
- Emblemas das 22 habilidades em `ferramentas/emblemas/hab5.py`; `icoOrig(e)` mostra em Sistema e em Criar personagem.
- Sistema › Perícias (`#sp9`, `PERI` em `dados.js`): capítulo 4 inteiro, com a regra nova de Conhecimento (criaturas: CD 10, 15 ou 20 + nível, decisão do dono em 2027-01-02; as comuns também sem graduações). Meio-orc: Determinação Implacável reescrita. Páginas refeitas.
- Teste novo `teste/origens.py`; contagens mudadas em `catalogo.py` e `icones_habilidades.py`.
- Junto: extensão 0.51.0 e o mapa. Textos do livro 0.2.1v (número dado pelo dono).
- Testes que já falhavam na 0.51.1 e continuam: `teste/livro.py` (textos de um livro antigo) e `teste/inventario.py` (nomes de grupos da lista). Falta atualizar os dois.

## 2027-01-01 · 0.51.1 · Escudos novos e preços de armadura · Claude · claude/affectionate-thompson-k7owh8 (publicada com o OK do dono)

- Pedido do dono: preços iguais aos do Pathfinder 1e e mais opções de escudo. Cota de Malha 150, Talas 200, Escudo de Corpo 30, obra-prima +150 (`src/equip.js`, `src/app.js`). Mesma mudança no Word do livro (0.2v).
- Escudo Leve e Pesado, de madeira e de aço, no lugar do Escudo Médio, nas tabelas de armas e de armaduras, com descrição; broquel também ganhou a dele. Dano: leve 1d4 (Leve), pesado 1d6. Tharion: Escudo Pesado. NPCs atualizados.
- Ficha com Escudo Médio não muda de nome. Ícones novos: `ferramentas/icones3d/escudos3d.py`.
- Testes: `teste/regras.py` (preços, ícones, escudo antigo). Extensão 0.50.1 leva os ícones.

## 2027-01-01 · 0.51.0 · Livro 0.2 no app e no mapa · Claude · claude/affectionate-thompson-k7owh8 (publicada com o OK do dono)

- Pedido do dono: passar o livro 0.2 para o app e o mapa. Textos, tabelas, 111 talentos, classes, armaduras, condições e páginas refeitos a partir do Word (`src/dados.js`, `src/equip.js`, `src/paginas.js`).
- `src/regras.js` e `src/regras.css` (novos): Manobras de Combate (teste e defesa, com talentos, tamanho e armas), Concentração e armadura (limite de Destreza, penalidade, deslocamento). Toque rola no dado 3D; nada rola sozinho.
- Concentração (pedido do dono, Tabela 7–2): 1d20 + nível de conjurador (Elementar + Discípulo de Gaia + Paladino) + atributo de conjuração + `f.cc_o`. Estabilidade Arcana só conta para manter. `S.tot.cc = [conjurar, manter]`; `S.tot.conc` continua só com a Estabilidade, porque a extensão soma o resto.
- "Conjurar na defensiva" do Pathfinder não entrou: o livro não diz que conjurar provoca Ataque de Oportunidade.
- Arma Oculta: sacar é Ação de Movimento; com Esconder Arma, Ação Bônus.
- Ícones novos em `ferramentas/emblemas/hab4.py`. Animações dos talentos e das ações de combate vêm da extensão (`src/tecnicas.js`, GERADO, 80 técnicas).
- `itens_extensao.py` passou a levar `LIV` (ícones do Camisão de Malha, da Meia Armadura e dos cravos). Sem isso a extensão parava ao ler uma ficha com arma.
- Testes: `teste/regras.py` novo; números do livro antigo trocados em `catalogo`, `ataque_total`, `escolhas`, `itens`, `icones_habilidades`, `icones_condicoes` e `mapa_ativos`.
- Aguardando o dono: dúvidas do livro já enviadas a ele (Agarrar com −2 no teste de manter, tempo do Foco Expandido, Desengajar, entre outras).

## 2026-12-30 · Ficha 0.50.0.2: tokens sem figura no mapa (publicada com o OK do dono)
O dono, com foto: "Tokens desaparecendo" (só as barras e os efeitos). Branch `claude/affectionate-thompson-k7owh8`.
- Causa: a extensão recebe cada token com o endereço da miniatura, e `deKit` (`mapa/src/extensao.js`) comparava esse endereço com o de agora para saber se a figura mudou. Se a extensão tinha lido o token antes de a figura chegar (endereço vazio), ou antes de a ficha ser editada (miniatura antiga), mudar PV ou PM trocava `im` por `url:` (nada) ou `url:data:…` (miniatura borrada), para a mesa toda. Vindo do jogador, só passou a valer na 0.49.0.2, que deixou o jogador trocar a imagem.
- Agora `deKit` nunca troca a figura de item que já existe; `kitDe` se refaz quando a figura chega (`imagemNova`); cópia feita pela extensão usa a figura inteira (`daMini`); o mestre manda a figura antes do token (`redeOp`); figura vazia de aparelho antigo é recusada, a vida vale (`comFigura`).
- Conserto: `consertaFiguras`, 0,4 s depois de abrir a cena, no aparelho de quem tem a mesa, acha a figura por miniatura, ficha, `ims` ou nome.
- Segundo defeito, achado pelo teste: jogador que saía do mapa antes de as imagens baixarem e voltava com o mestre fora entrava pela cópia do aparelho e nunca mais pedia as imagens. `chegaNuvem` agora as pede (`semArquivo`, `nuvem.js`).
- Rede de segurança: arquivo que não abre usa a miniatura; token sem figura mostra um vulto (`semTex`, `desenho.js`).
- Teste novo `teste/mapa_figura.py`. A extensão não mudou.

## 2026-12-30 · Ficha 0.50.0.1: o app não abria com talento na ficha (publicada com o OK do dono)
O dono, com foto: "Abrindo grimório eternamente". Branch `claude/affectionate-thompson-k7owh8`.
- Causa: `rtal` (lista de talentos, `app.js`) passou a usar `HabIco` na 0.50.0, e `app.js` desenha a ficha antes de `habilidades.js` carregar. Um erro ali parava o `<script>` inteiro, inclusive a abertura. `build.py` agora põe `habilidades.js` e `tecnicas.js` antes de `app.js`.
- Proteção: o primeiro `preencher()` fica num `try`, e `abertura.js` tenta de novo com tudo carregado. `src/socorro.js`, num `<script>` à parte, aparece se a abertura não rodou: avisa, oferece o .apk ou o .exe e Tentar de novo.
- Os testes criavam a ficha com o app já aberto e por isso não pegaram. Teste novo `teste/abre_com_fichas.py`: abre o app com fichas cheias já guardadas, de todas as classes.

## 2026-12-30 · Ficha 0.50.0: livro atualizado de 30/12, Ataque Total, Artimanhas, uso dos talentos (publicada com o OK do dono)
Pedido do dono: comparar o PDF novo com o do Drive e pôr todas as diferenças no app e no VTT, com efeito, animação e gasto; ícones e animações dos talentos; notas do livro para o WhatsApp. Branch `claude/affectionate-thompson-k7owh8`.
- Textos e tabelas em `src/dados.js` (Assassino, Samurai, Caçador, Elementar, Paladino, talentos, 63 magias, `CMB` = capítulo 8) e páginas em `src/paginas.js`. Sistema › Combate é a aba `#sp7`.
- `src/ataque.js` (`AtaqueTotal`): janela com a lista de ataques; `S.atq` = armas da última escolha; `S.tot.at` = lista que vai para o mapa. `S.fa` = arma do Foco em Arma. `S.artimanhas` = escolhas do Assassino.
- `src/uso.js` (`Uso`): botão Usar em talento, Artimanha e ação de combate, com a mesma animação do mapa. `src/tecnicas.js` é GERADO da extensão (`node ferramentas/tecnicas_extensao.mjs`).
- Ícones: 40 em `ferramentas/emblemas/hab3.py` e as duas magias em `magias2.py`; `empacota.py <pasta> <extensão> novos` junta só os novos.
- Testes novos `teste/ataque_total.py`, `teste/uso_talentos.py` e `teste/mapa_tecnicas.py` (o livro novo dentro do mapa).
- Segundo PDF do dono no mesmo dia (117 páginas, já no Drive), comparado palavra por palavra com o primeiro. Mudou: Ataque Poderoso (−n no ataque corpo a corpo e +2n no dano, n = 1 + BBA ÷ 4; ×1,5 com duas mãos, metade na inábil e no natural secundário), idioma dos Anões (Anânico), Kata do Kettō, pré-requisitos da tabela de talentos, Escalar, Adestrar Animais e Percepção nos testes de combate.
- O talento que transformava dados do Ataque Furtivo em sangramento (na página 81 do primeiro PDF) saiu do livro e do app. Ficha que o tenha guarda o texto como talento próprio.
- "Proficiência com Armaduras Leve" virou "Leves": o nome antigo guardado nas fichas continua valendo (`usos.js`, `habilidades.js` e, na extensão, `escolhas.js` e `simbolo.js`).
- `S.tot.at` leva `m:1` nos ataques da mão inábil (o mapa precisa para o Ataque Poderoso).

## 2026-12-29 · Ficha 0.49.0.2: mouse e dedo dos outros no mapa, imagem do token pelo jogador (publicada com o OK do dono)
Pedido do dono: "Não consigo ver onde estão o mouse e o dedo dos outros". Branch `claude/affectionate-thompson-k7owh8`.
- Causa 1: quem joga pela linha da conta só tinha o mouse se outro jogador, com linha direta, fizesse a ponte. Com mestre e um jogador, ou todos pela conta, ninguém via ninguém. Agora, sem ponte, o caminho vai pela conta em trechos de 2 s (`q.poupa`, recado `{k:'olhos', l:[[ms, recado]]}`) e o outro lado o repete no mesmo ritmo (`repete`). `mapa/src/ponte.js`, `rede.js`, `olhos.js`.
- Cota grátis do Firebase: só gasta com movimento, vai de carona no que já ia sair, e tem limite por aparelho e por dia (`POUCO`: mestre 2400, jogador 900; `mapa:olhogasto`); perto do limite o trecho passa a 4 e 8 s. O arraste do token não vai por aí: o token chega quando é solto, como antes.
- Causa 2: o dedo começava a sumir ao sair da tela. Fica 2 s (`FICA`). Quem chega recebe o mouse parado dos outros.
- Teste novo: `teste/mapa_rede_nuvem.py` `PARTE=9`.
- Imagem do token (o dono, como jogador, não achou a opção): a linha Imagem só aparecia para o mestre e para quem pôs o token. Agora também para quem tem a ficha dele (`fichaDele`, `trocaIm` em `rede.js`: `jog` da ficha ou `quem`), mesmo com "Jogadores põem mapas e tokens" desligado (`chegaOferta`, `chegaImCarta`). Teste `teste/mapa_rede_ficha.py`.
- Token da ficha em resolução baixa (o dono, com print): foto e imagem enviada iam a 384 px; agora até 768 (`poupaIm` em `app.js`, limite de 170 mil letras, menor se a memória do aparelho enche). O mapa monta o token com `TKN` = 768 e o animado com 640. Foto antiga continua pequena até ser escolhida de novo.
- Imagem própria no lugar do token do app (pedido do dono): `ent.no` = id da imagem no token do APP (`noLugar`, `poeNoLugar`, `imagemDoApp` em `acervo.js`), pelo gerenciador (Trocar imagem) ou por Usar sempre em Imagem do token. Só troca a figura; ficha e tamanho ficam. Na ficha, o botão Imagem pronta virou Usar minha imagem. Testes `teste/mapa_acervo.py`, `teste/token_ficha.py`.
- Opções do Sistema escondidas (o dono, com print): a faixa `#resumo` só se refazia ao rolar, então Ficha → Itens → Sistema a deixava presa sobre a fileira de opções; `ajudas.js` agora refaz a cada troca de aba ou de modo, e em Itens só mostra depois de rolar. Teste `teste/equipamentos.py`.
- Não coberto: jogadores sozinhos, sem o mestre, que também não se ligam entre si continuam sem ver o mouse um do outro.

## 2026-12-29 · Teste do mapa no Android acompanha a regra do teclado (só o teste)
- O fluxo "Teste do mapa no Android" falhou na 0.49.0.1 porque digitava o nome da sala sem tocar no campo, contando com o foco automático que o dono mandou tirar. O aplicativo estava certo.
- `teste/android/modo_mapa.py` toca no campo e confere que abrir "Nova sala" não puxa o teclado; espera o teclado do emulador assentar antes de digitar; "a sala abre" agora exige que a tela inicial suma (dava ok com a sala fechada). Nada muda no app publicado.

## Ficha 0.49.0.1 · Mana não abre o mapa, teclado não abre sozinho · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Vídeo e foto do dono: tocar em "Ar" (Mana primordial) abria o mapa e criava uma sala "Mesa". Os botões da mana e o de abrir o mapa da mesa usavam o mesmo `data-mp`, e cada um disparava os dois. Agora `data-mapamesa`/`data-mapasala` (`mapa.js`, `mestre.js`). No outro sentido, abrir o mapa pela mesa gravava o id dela em `f.mana`.
- Mesma causa: a presença na sessão usava `data-s` (a estrela do Grimório) e gravava 'vou', 'talvez' ou 'nao' em `known`; agora `data-pres`. `arruma` limpa a mana que não existe e esses três nomes.
- Salas criadas pelo defeito (`DEMANA`, `tiraVazias`, `tiraVaziasConta` em `mapa/src/guarda.js`): só saem as chamadas "Mesa", sem capa, fechadas aos jogadores e sem nenhum item; as outras ficam e só perdem a ligação.
- Pedido do dono: abrir uma janela (editar sala, por exemplo) não chama mais o teclado no celular (`temTeclado()` na ficha, no mapa e na extensão 0.48.2). Ficou só no valor de PV e PM, na busca e no lápis de texto.
- Testes em `caca2.py` (inclui a conferência de nomes repetidos entre botões) e `mapa_caca.py`.

## Ficha 0.49.0 · Caça aos erros na ficha e no mapa · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedido do dono: "Procure mais possíveis erros no VTT e no APP", e um vídeo da ficha do token mudando de tamanho sem parar no mapa.
- **A ficha que pisca** (`mapa/src/extensao.js`): o quadro das Estatísticas era arredondado para baixo; a barra de rolagem dele aparecia, estreitava a ficha, cabia um ícone de efeito a menos por linha (e eles cresciam), a altura mudava, a barra sumia e recomeçava. Agora o quadro não rola (`overflow:hidden`), a altura é arredondada para cima e `altoPainel` segura a maior se a menor voltar em menos de 0,25 s. O dedo sobre as Estatísticas rola o painel. Contador de rodadas da postura: extensão 0.48.1.
- **Mesa**: `op:'edita'` leva `mu` (partes mudadas, `difPartes`/`poePartes` em `app.js`); o jogador só aplica essas. Versão antiga sem `mu` continua valendo inteira. O mestre com a ficha aberta recebe o que o jogador muda (`verChegou`). `m.cenaV` = cena revelada; `m.cena` = rascunho, que não sai mais do aparelho do mestre.
- **Ficha**: `magBoa`/`magTexto` (magia sem elemento ou texto parava a lista), `depoisToque`/`comFoco` (o botão sumia no meio do toque quando um campo fechava), `Desfazer` por partes com `fecha`/`base`, `dinheiro`/`maisMoeda` (1.200), dano da arma sem margem e multiplicador do crítico, iniciativa vazia = DES, `proxima` (apagar o último personagem abria um NPC), importação validada antes de gravar, PDF com a letra certa depois da quebra de página, Voltar do Android na página Equipamentos, prévia do d100.
- **Mapa, sala e conta**: `mandaCarta` solta a carta se a cena trocou; partes de imagem da nuvem tentam de novo (`p.volta`); envio grande para a conta continua de onde parou (`s.pre`); cópia da conta atualizada pelas cartas dos jogadores; apagar cena também na conta.
- **Mapa, uso**: área e Ctrl+A respeitam o escondido (`aVista`); pinça no meio de parede, forma, borracha ou luz desfaz o ponto do primeiro dedo (`desfazPonto`, `volta`); vez da iniciativa pela pessoa; cópia de token único deixa de ser o único; imagem usada por token guardado não é apagada; escala da grade só positiva; Pathfinder refaz a barra de PV; rolagem estragada recusada; imagem de endereço sem rede tenta de novo.
- **Jogadores sem o mestre** (`depoisDeMim` em `mapa/src/colegas.js`): os dois diziam "oi" no mesmo milésimo e ninguém chamava ninguém (já acontecia na 0.48.0, em parte das vezes). No empate chama o de código menor.
- Testes novos: `teste/caca2.py` e `teste/mapa_caca.py`. App 31/31, mapa e nuvem inteiros, extensão inteira, uso aleatório na ficha e no mapa sem erro.

## Ficha 0.48.0 · Ícones de itens a lápis e aquarela, Mochila no lugar da Bolsa, notas sem "Ler tudo" · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedidos do dono: ícones no estilo pergaminho, desenhados, sem o fundo claro (aprovou a versão B da prévia, com metal das armas finas mais claro e contorno mais leve nos itens finos); a Bolsa com o ícone e o nome de Mochila; tirar o botão "Ler tudo" das notas, porque a Completa já expande.
- **Ícones**: os 231 de `itens/` agora saem de `ferramentas/icones3d/aquarela.py` (`PEQ=solto RISCO=.7`), que desenha por cima da imagem do modelo: `render.py` → `aquarela.py` → `empacota.py` → `itens_extensao.py`. `finura` alivia traço e hachura do que é fino; `desenha(..., tremor)` baixo para a lâmina não entortar; `sem_farelo` tira faíscas soltas. Mesmos nomes de arquivo: nenhuma ficha muda.
- **Mochila**: só o nome (`SPC`) e o ícone (`Itens.lugar`). O id gravado continua `bolsa`, e `lugar-bolsa` ficou para espaço criado com o nome Bolsa. A Bolsa Pequena é item do livro e segue com o nome dela. Extensão 0.48.0 e mapa: mesmo nome na janela Equipamentos (`VF` 4, para as fichas já postas no mapa se atualizarem).
- **Notas** (`src/notas.js`): sem abrir versão por versão, só Resumo e Completa.
- Raio e faísca (`LUZ` em `aquarela.py`) não levam contorno escuro.
- Testes: `notas.py` e `mapa_ficha_viva.py` acompanham. App 21/21, mapa 10/10, extensão inteira.

## Ficha 0.47.0 · Página Equipamentos, itens mágicos refeitos, ícones e tela das notas · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedidos do dono: tela mais bonita para as notas, com versão resumida e expandida; animações dos itens mágicos "travando muito, bugadas e feias" (vídeo); um botão que leve só aos equipamentos, armas e armaduras; pote de óleo de 500 ml pela foto dele; 3D melhor com as pranchas de referência que ele mandou.
- **Notas** (`src/notas.js`, `src/notas.css`): Resumo e Completa (`ficha:notasver`), versão atual em destaque, selo Nova, busca de assunto por seção. Versão nova = entrada em `NOTAS` (`compartilhar.js`) e linha `R` em `notas.js`.
- **Itens mágicos** (`src/itens-fx.js`): causa do defeito = ruído dos shaders sem precisão no celular (blocos) e 14 desenhos WebGL copiados por quadro. Agora são laços de 48 quadros prontos (simulação de fluido em `ferramentas/efeitos_itens/`), folhas em `itensfx/`, coloridas uma vez num Worker; por quadro só `drawImage`. Mesmos ids e cores: nada muda nas fichas.
- **Página Equipamentos** (`src/retrato.js`): botão `#nitens` na barra de baixo, `body[data-modo=itens]`, `Retrato.itens('eq'|'arm'|'arv')`; no telefone uma lista por vez, em tela larga as três lado a lado. A aba Itens e o Editar das Armas levam a ela. Os cartões são os mesmos da ficha completa.
- **Ícones**: `frasco-oleo` novo (`coisas3d.py`) e 18 itens em `ferramentas/icones3d/terceira3d.py`. As pranchas do dono (Pathfinder) serviram só de referência de tipo e proporção: os desenhos são nossos e nenhuma imagem delas entrou no repositório. Extensão 0.47.1 e mapa com os mesmos ícones.
- **Experimento, fora do app**: `ferramentas/icones3d/aquarela.py` (lápis colorido sobre pergaminho), 9 itens para o dono avaliar. Depois de publicar: `PEQ=1` faz a versão para a lista (traço grosso, pouca hachura) e ele recebeu a prévia dentro da tela Equipamentos, sem nada mudar no app. A pedido dele, segunda prévia sem o fundo claro: `PEQ=recorte` (A, papel e hachura) e `PEQ=solto` (B, lápis e aquarela), sobre o fundo escuro de hoje; ele escolheu a B (0.48.0).
- Testes: `notas.py` e `equipamentos.py` novos; `itens.py`, `itens_magia.py` e `retrato.py` seguem a página nova. App 21/21, mapa 9/9, extensão inteira.

## 2026-12-29 · Ficha 0.46.0.1 · Caça a erros: nada se perde (publicada com o OK do dono)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: "Procure mais possíveis erros no VTT e no APP". Uso aleatório automático do app e do mapa (milhares de toques), análise do código e leitura.
- Memória do aparelho cheia: `gravar` (`app.js`) só avisava e a mudança se perdia. Agora apaga Versões (`ficha:hist:`), primeiro as de fichas que não existem mais, e grava.
- Duas abas do site: cada uma gravava o banco inteiro por cima da outra. Agora a outra aba junta (`storage` de `ai-fichas` → `juntaBanco`).
- `conta.js`: envio que falhou por rede tenta de novo sozinho (`tenta`: 5 s, 15 s, 45 s, 2 min); conta cheia ou sem permissão não repete.
- `arruma` e abertura: ficha nula, efeito vazio e linha vazia de lista não travam mais o app.
- Botão "Entrar com <nome>" do Combate quebra nome enorme em vez de alargar a tela.
- Mapa (`nucleo.js`): o que se fazia menos de 1 s antes de fechar ou recarregar se perdia (`commit()` na gravação); mudando sem parar, grava a cada 4 s; avisa se a memória encheu; o jogador guarda a cópia ao esconder a página.
- `sw.js`: página de erro não entra mais no lugar da guardada; 5 s sem resposta = abre a guardada; `versao.json` fora do cache. O app pede armazenamento persistente (menos no Firefox, que perguntaria).
- Testes novos: `teste/guarda_aparelho.py`, `teste/sem_rede.py`, `teste/mapa_guarda.py`.

## 2026-12-29 · Ficha 0.46.0 · "O que faz" nos efeitos, aura sempre à vista, uma aba só no mapa (publicada com o OK do dono)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedido do dono (foto): faltava escolher a aura ao criar um efeito; nem toda magia dá Dano ou Cura; unir com os modificadores temporários.
- `src/efeitos.js`: aura, animação e modificadores ficavam escondidos no Instantâneo (o padrão). Agora sempre à vista, e escolher um deles põe 1 minuto (`dura`); voltar a Instantâneo tira aura e animação.
- "Dados/São de" e "Modificadores" viraram a lista **O que faz** (`FAZ` + `CAMPOS`), até 8 linhas. Formato novo `faz: [{t,q}]`; número inteiro num campo, com duração, vai para `mods`; o resto é só anotação, nada rola. `rol`/`rt` continuam lidos (`fazDe`) e gravados para versões antigas. Vale também para a magia criada.
- Prévia sem a fresta no alto, "Eletricidade" sem quebrar, ícone automático de cura quando só dá cura ou PV temporários (`src/habilidades.js`).
- Extensão 0.47.0: mesma lista no editor de lá e a seção única "Efeitos e modificadores". `vtt/` remontado.
- Testes: `teste/magia_efeito.py`.

## 2026-12-29 · Ficha 0.45.0.1 · Movimento na aba Mestre (não publicada sozinha: vai dentro da 0.46.0)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedido do dono (vídeo): "A aba do mestre não tem transição entre as opções".
- `src/mestre.js`: `move()` tira a foto dos botões antes do toque (clique em captura) e `anima()` roda no quadro seguinte, com a tela já redesenhada. Vale para as cinco telas, abrir e fechar a mesa, partes da mesa, mesa da vez, filtro do Elenco, cartão do Elenco e o Voltar do Android. Só transform, opacity e cor; nada no modo desempenho nem quando a tela se atualiza sozinha.
- Corrigido: a tela Mesas usava só dois terços da largura, porque a classe `me-mesas` também era a da fileira de escolher mesa (agora `me-qual`).
- Teste novo `teste/mestre_movimento.py` (`LARG=390|1280`, `TEMA`).

## 2026-12-29 · Teste do mapa no Android: emulador que não fecha (só no branch de trabalho, nada muda no app)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: ver se o teste do mapa no Android passou.
- A rodada da 0.45.0 falhou porque o emulador fechou nas 3 tentativas, antes do mapa. Dez rodadas com a mesma montagem em 5 configurações: `-gpu swiftshader_indirect` na imagem google_apis caiu 6 de 6 (também com dois emuladores antigos); `swangle_indirect` e a imagem sem os serviços do Google passaram 2 de 2 cada, com todas as verificações.
- `.github/workflows/teste-mapa.yml`: `swangle_indirect` nas três tentativas e imagem `default` na 2ª e na 3ª.

## 2026-12-28 · Ficha 0.45.0 · Magia criada com efeito, token sempre à vista, ficha na hora no mapa, Equipamentos (publicada com o OK do dono)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedidos do dono: criar o efeito ao criar a magia; em Criar efeito, a tela sempre mostrando o token; procurar erros no VTT e no APP (magia posta na ficha não aparecia no VTT); ver equipamentos no VTT com ícone e quantidade; aprimorar os ícones das magias.
- **Criar efeito** (`src/efeitos.js`): `#efcp` fixo (no alto no celular, ao lado a partir de 820 px); Visual, Elemento, Animação e Aura viraram desenhos (`.efz`, `azulejos`), com o `<select>` por trás. A altura da prévia vem de `clientHeight`.
- **Magia criada com efeito**: `s.fx` = efeito no formato de `S.efc` sem id, nome, descrição e PM; o mesmo editor (`Efeitos.magia(s, ok)`), `Efeitos.deMagia(s)` dá o efeito pronto. `el` vazio = elemento da magia, `cd` 0 = CD da magia. Editar magia (`data-mged`, `edMag`, `poeMagia`) acerta o nome em todas as fichas. `magImg` mostra o ícone das criadas.
- **Erros corrigidos**: (1) magias criadas nunca apareciam no mapa; (2) token posto em outro aparelho parava de acompanhar a ficha; (3) a mudança só chegava pela nuvem, e sem conta não chegava; (4) a ficha inteira mais nova vencia, e a magia marcada sumia se o mapa gravasse a vida em seguida: `mesclarPersonagem` agora junta por parte (`partesSinc`, `soOutro`; base antiga sem `r` = comportamento anterior); (5) a lista de magias criadas mais nova apagava a de outro aparelho: `mesclarMagias`, uma a uma, com `at` e `customX` (apagadas).
- **Mapa**: `daFichaAberta` (`mapa/src/app.js`) atualiza os Tokens do APP pela ficha aberta; ícone `bolsa` do Equipamentos; `Hs.artesItens` = pasta `itens/` do app, e `vtt/ext/itens` não vai.
- **Ícones das magias**: `ferramentas/emblemas/magias2.py`, 28 redesenhadas (vence `magias.py`); `empacota.py … mag` leva só as que estão na pasta.
- **Runas dos elementos** (pedido do dono: "manter as runas, só mudar o estilo visual"): `ferramentas/emblemas/runas.py` lê o contorno da fonte do livro, sem redesenhar, e grava `runas/<elemento>.webp` (também em `public/runas` da extensão). `gi(el)` agora é `<i class="gl gl-fogo">`, com a imagem no CSS (`--g`); `GL` virou a lista de nomes (saíram as imagens embutidas). As runas dentro do texto formatado (`[fogo]`) continuam na fonte do livro.
- Seletor de mana na aparência Retrato: a coluna da direita saía cortada no celular; runa em cima e nome embaixo.
- Testes novos: `teste/magia_efeito.py` (`LARG=390|1280`, `TEMA`), `teste/mapa_ficha_viva.py` (`MODO=sem conta|com conta`).
- A confirmar com o dono: os 28 ícones novos e as runas.

## 2026-12-28 · Ficha 0.44.0 · Mapa: jogador da sala que não aparecia para os outros (publicada com o OK do dono)
Sessão na web, branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: um dos três jogadores não aparecia, nem o que ele fazia, nem as rolagens.
- Causa: o aparelho dele não consegue a linha direta (WebRTC) com o do mestre. Ele jogava pela nuvem, que só leva mudanças de itens; com o mestre presente, o "oi" dele era jogado fora e as rolagens, a seleção e o mouse não tinham por onde ir. Achado por leitura e repetido em teste; não foi conferido no aparelho dele.
- `mapa/src/ponte.js` (novo): sem linha direta, a linha passa pela conta (`linhaConta`, recados de `rede.js` em pacotes `{t:'lin'}` pelas caixas, com senha trocada no pedido). Para o resto do mapa é uma linha comum. Cerca de um segundo de atraso. O mouse e o arraste vão por outro jogador que tenha a linha direta (`PT`, a ponte), se os dois aparelhos se ligarem.
- Segunda causa possível, também corrigida: pedido de entrada recusado quando o relógio do aparelho está mais de 75 s errado (`vivo` em `ouve`, `conta-mapa.js`).
- Desiste da linha direta 15 s depois da resposta (antes, até um minuto) e, sem nuvem, tenta pela conta em vez de mostrar erro.
- Nenhuma regra nova no Firebase. Gasta a cota grátis (1 gravação por pacote): ritmo de 0,35 a 5 s conforme o movimento.
- Todos precisam da versão nova: o mestre antigo não responde o pedido pela conta.
- Testes: `teste/mapa_rede_nuvem.py` `PARTE=8`.

## 2026-12-28 · Ficha 0.44.0 · Ícones das condições e faixa do que está ativo no mapa (publicada com o OK do dono)
Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: "melhorar essa interface de efeitos e condições, colocando os ícones aqui também, deixando mais dinâmico" e melhorar os ícones das condições.
- **13 condições** no estilo entalhado: `ferramentas/emblemas/condicoes.py` → `condicoes/<id>.webp` (app) e `public/cond/` (extensão). Só elas: `faz.py <pasta> cond` e `empacota.py <pasta> <extensão> cond`. Traço mais grosso, porque aparecem com 20 px em volta do token (`-t` = versão do medalhão).
- **Na ficha**: ícone nas condições e magias ativas da aba Combate, na janela Condição, no Modo sessão e na aba Mestre (`HabIco.cond(nome)`, `HabIco.vale(nome)`). Confuso e Sangramento entraram na lista (já existiam no mapa).
- **No mapa**: menu do token da extensão 0.45.0 (ver o `MUDANCAS.md` de lá).
- **Personagem inteiro no PC** (pedido do dono, com print): em tela larga a arte (3:4) cabe na altura e o cenário sem o personagem continua espelhado dos lados (`Herois.cenario`, `.cen`; `o.inteiro` em `vivo.js` desliga o zoom). Vale na abertura, na prévia das Configurações e no início do mapa. Celular igual a antes.
- Corrigido: no Modo sessão, os contadores com ícone jogavam o ✕ para outra linha.
- Apagados `ferramentas/icones_magias/` e `ferramentas/icones_habilidades/` (geradores antigos, o dono aprovou o estilo novo).
- Testes `teste/icones_condicoes.py` e `teste/mapa_ativos.py`. Endereço de teste do mapa (VTT) ainda na versão da 0.42.0.

## 2026-12-28 · Ficha 0.43.0 · Ícones de magias, habilidades e efeitos em emblema entalhado (publicada com o OK do dono)
Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: melhorar os símbolos das habilidades de classe no estilo de uma imagem que ele mandou (dez das nossas magias refeitas). A imagem é só referência: não está no repositório.
- **Desenho**: refeitos do zero os 95 das habilidades, os 61 das magias e os 39 símbolos de efeito (× 9 elementos). Um objeto por ícone, simétrico, com pontas e facetas, traço de giz na cor do elemento sobre couro escuro riscado, sem moldura e sem o miolo branco de neon. As magias guardam o símbolo de antes.
- **Katanas** (correção pedida no meio do trabalho, com fotos): curva contínua, fio para fora, kissaki, tsuba e cabo trançado; todas as armas com traço firme.
- **Só 2D**: uma versão com figuras posadas em 3D foi feita e descartada, porque tirava o estilo.
- **Como é feito**: `ferramentas/emblemas/` (`faz.py`, `empacota.py`). `icones_magias/` e `icones_habilidades/` são os geradores antigos, sem uso; apagar quando o dono aprovar o novo.
- Ids, nomes e cores iguais: nenhum código do app mudou. Junto: extensão 0.44.0 com os mesmos ícones.

## 2026-12-28 · Ficha 0.42.0 · Mestre novo, XP, tesouro, letra, "Olhem aqui" e ícones das habilidades (publicada com o OK do dono)
Branch `claude/affectionate-thompson-k7owh8`. Tudo a pedido do dono.
- **Aba Mestre** (`src/mestre.js`, `src/mestre.css`, `src/mesa.js`): telas Painel, Combate, Elenco, Mesas e Diário (`data-mir`, `Mestre.vai(tela)`); NPCs e jogadores em linhas (`.me-ln`) que abrem no cartão completo. A mesa aberta tem abas (`data-mzs`).
- **XP** (`src/xp.js`, `window.XP`): tabela total por nível, janela com histórico e desfazer. O mestre manda, o jogador toca para somar; nada sobe de nível sozinho.
- **Tesouro** (`src/recompensas.js`, `window.Recompensa`): vai no estado da mesa; quem responde os pedidos é o aparelho do mestre, na ordem em que chegam, e o item só entra na ficha com a resposta. Sem regra nova no Firestore. `Entrega.item` agora é exportada.
- **Tamanho da letra**: `cfg.letra` (só no aparelho), `html.letra` + `--lt`; orbes e mapa ficam de fora.
- **Mapa, "Olhem aqui"**: `mapa/src/olhos.js` e vizinhos; teste `teste/mapa_olhem.py`.
- **Ícones das habilidades e dos efeitos**: `ferramentas/icones_habilidades/` (95 habilidades, 39 símbolos em 9 cores). O dono viu a primeira versão em relevo e corrigiu: **não 3D, no mesmo estilo das magias**. Usam `../icones_magias/luz.py`. Saída GERADA: `habilidades/`, `efeitos/` e `src/habilidades-ico.js` (`ICOH`, `ICOE`), aqui e na extensão.
- `src/habilidades.js` (`window.HabIco`): ícone pelo nome da habilidade e pelo efeito criado. Campo novo `ic` no efeito: '' = automático, `e:<símbolo>`, `m:<magia>`, `h:<habilidade>`; o mesmo cálculo está em `src/simbolo.js` da extensão (0.43.0).
- Na lista de efeitos e nos modelos, o ícone entrou no lugar da miniatura do token; a prévia grande com o token animado continua no editor.
- Testes novos: `teste/mestre.py`, `teste/icones_habilidades.py` (`LARG`, `TEMA`). `livro_tema.py` abre o Elenco. Não testado em celular de verdade nem com duas contas reais.

## 2026-12-28 · Ficha 0.41.0 · ícone próprio em cada magia (publicada com o OK do dono)
Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono, com imagens de Neverwinter Nights e Baldur's Gate 3 (só referência de estilo; todos os desenhos são nossos): aprovou 4 amostras e pediu "todas as magias nesse estilo" no APP, no mapa e na extensão.
- `ferramentas/icones_magias/`: `luz.py` (traço, halo, placa iluminada pelo símbolo, `COR` por elemento; cada `Camada` pode ter `cor` própria), `pecas.py` (mão, pessoa, seta, espada, rocha, gelo, gota, portal, vento), `desenhos.py` (um `@magia` por ícone, 61), `faz.py <pasta> <tamanho> [ids]` e `empacota.py <pasta> [pasta da extensão]`. Precisa de numpy, scipy, scikit-image, shapely, pillow e fonttools.
- Escolhas de cor: magias de sangue em vermelho (no livro são Água), Invocar Espírito da Natureza em verde, Envolver Elemento com as cores dos elementos, Equinócio metade luz, metade trevas. Numeral só em quem tem I ou II no nome.
- App: `magias/<id>.webp` (288 px, 1,2 MB no total) e `src/magias-ico.js` (`ICOM`), os dois GERADOS. `magImg(s)` em `app.js` = ícone com a runa por baixo, que aparece se a imagem não vier; devolve '' para magia criada. Usado no Grimório, na magia aberta (`.lv-mcab`), na ficha (`.rt-mg`), ao lançar (`.mg-cab`), na sessão e ao criar personagem. `magias` entrou no `WEB` do build.
- Correção junto: no Grimório, fora do tema Retrato, o custo em PM caía sozinho numa linha (`.spm` tem o mesmo nome da caixa dos espaços).
- Mapa: os ícones vêm da extensão 0.42.0 (`vtt/ext/magias`).
- Testes: `teste/icones_magias.py` (novo, `LARG` e `TEMA`); `catalogo.py` aceita o ícone no lugar da inicial. Não testado em celular de verdade.

## 2026-12-28 · Ficha 0.40.0 · ícones 3D e itens mundanos (publicada com o OK do dono)
Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: ícones no espírito dos RPGs clássicos (Baldur's Gate, Icewind Dale, Neverwinter Nights), renderizados em 3D, para todos os equipamentos. Aprovados por ele e publicados em 2026-12-28.
- `ferramentas/icones3d/`: cenas próprias em Blender (`bpy`), `render.py` (pasta, tamanho, ids), `lapis.py` (desenho a lápis do mesmo modelo, para o pergaminho do item; ainda fora do app) e `empacota.py` (→ `itens/<id>.webp` 320 px e `src/itens-3d.js`, GERADO). Proporções das armas tiradas de fotos reais (Met Museum em acesso aberto e fotos do dono); nada de jogo ou livro.
- **Segunda geração (2026-12-28, observações do dono: "faça melhores modelos 3D", depois "pode fazer isso em todos os itens"):** módulos `*3d.py` (o último que define um id vence, ordem em `render.py`): `roupas3d` e `armaduras3d` (corpo humano do Blender Studio como manequim, tecido simulado em `pano3d`), `animais3d`, `comidas3d`, `armas3d`, `coisas3d`, `lugares3d`, `mundanos3d`, `transportes3d`, `oficios3d`, `corpo3d`, `punho3d` (mão esculpida). **Material de terceiros, todo em domínio público (CC0):** corpo do Blender Studio (human base meshes 1.4.1), texturas do Poly Haven e, do Poly Haven, os modelos `dutch_ship_medium`, `treasure_chest`, `wooden_bucket_01`, `wine_barrel_01`, `wooden_hammer_01`, `wooden_spoon`, `wooden_crate_01/02`, `wooden_lantern_01`, `horse_head` e as frutas `food_*`. Ficam fora do git: `baixa_cc0.py` baixa de novo para `$CC0` (padrão `~/.cache/icones-cc0`).
- **Pedido do dono (2026-12-28, com três fotos):** manopla e carne refeitas, e `manopla-de-seguranca` nova, em `manoplas3d.py` e `comidas3d.py` (as fotos foram só referência, fora do repositório). As duas manoplas foram refeitas do zero no mesmo dia (dono: "Manopla continua estranha"): proporção medida na foto e ornamento gravado na malha. A Manopla de Segurança entrou em `ARMAS` (`src/equip.js`) com o texto do livro (`ARMA_TX`, vai para a Descrição da arma e para o Sistema): +4 contra Desarmar. O livro não dá preço nem espaço dela: 8 PO e 0,5 espaço vieram do Pathfinder 1e, confirmar com o dono.
- 13 ferramentas de ofício (alfaiate, carpinteiro, coureiro, cozinheiro, escriba, ferreiro, joalheiro, lavrador, oleiro, pedreiro, pintor, serralheiro, vidreiro), pedido do dono: `ferramenta-<ofício>` em `src/mundanos.js`; `OFI` em `src/itens.js` acha pelo nome escrito à mão.
- `src/mundanos.js`: 165 itens mundanos do Pathfinder 1e em 7 grupos (só números e resumos próprios). Espaços convertidos do peso por nós (até 250 g não ocupa; 2,5 kg = 0,5; 5 kg = 1; +1 a cada 5 kg) e perícias trocadas pelas do Almas Impuras: confirmar com o dono.
- `src/itens.js` usa a imagem quando existe e volta ao vetor sem internet; `src/inventario.js` com um grupo por tipo e Sistema › Itens (era Poções).
- Testes: `itens.py`, `inventario.py`, `itens_magia.py` adaptados às imagens.
- Pendente: ícones das 61 magias (`magias.py`, pausado a pedido do dono), desenho a lápis na janela do item, preço e espaço da Manopla de Segurança (8 PO e 0,5) por confirmar.

## 2026-12-27 · Ficha 0.39.0.1 (publicada): arrastar itens
Conta: almasimpurasofc. Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono: demorava para o item ficar arrastável e o arraste pesava.
- Dedo: segurar 150 ms (eram 280 em Equipamentos e 300 na lista de adicionar) ou puxar para o lado, que levanta na hora. Para cima e para baixo continua rolando. Levantar e soltar no mesmo lugar vale como toque.
- Desempenho: lugares medidos uma vez ao levantar (antes `elementFromPoint` a cada movimento), sombra sem `filter`, camada própria, e `html.arrastando` para os efeitos dos itens e as animações do tema. Medido com processador 4× mais lento: 2.764 → 1.609 ms de trabalho em 3 s.
- Arquivos: `src/ferramentas.js`, `src/inventario.js`, `src/itens-fx.js`, `src/itens.css`; teste em `teste/itens.py`. Pendente: conferir no Redmi Pad 2 e no Poco F6.

## 2026-12-27 · Ficha 0.39.0: lugares, adicionar item, flechas, espaços, ilustração e efeitos mágicos dos itens (publicada com o OK do dono)
Conta: almasimpurasofc. Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono, com cinco fotos das telas da 0.38.0 ("precisamos melhorar estas interfaces").
- Equipamentos (`montarEspacos`, `rs`, `Itens.peca`, `src/itens.css`): ícone por lugar (`Itens.lugar`), uso à direita, quadros maiores, obra-prima com estrela, `[data-iadd]` = adicionar naquele lugar.
- `janelaEspaco(id)` em `app.js`: uma janela só para criar e editar, também para Corpo, Cinto e Bolsa (o campo escondido `data-f="e_corpo"` saiu; em branco no Corpo continua automático).
- `Inventario.abrir(tipo, local)`: tocar explica, ＋ põe na cesta com quantidade, Guardar em, um salvamento só (`adicionarLote`). Alças e "Selecionar" saíram; o arraste ficou (mouse, ou segurar o dedo) até a barra de baixo.
- `Flechas.abrir`: uma janela que se redesenha por dentro, com a aljava desenhada e a cor dos elementos. As contas não mudaram.
- 19 ícones novos (`PEQ` em `itens.js` = nomes só de equipamentos). Testes `inventario`, `itens` e `flechas` atualizados.
- Ilustração da galeria (pedido do dono): `r.ft` aponta para `S.itim[chave]` (WebP até 45 mil letras, 900 mil por ficha). Fica fora do histórico, do desfazer e do link; amigos e mesa recebem até 120 mil letras (`Itens.enxuta`); na conta sai do documento por `src/imagens.js`, sem regra nova. Recorte = `fotoDe(file,{item:1})`.
- Efeitos mágicos: `src/itens-fx.js` (14 animações, uma só placa WebGL copiada para os quadros à vista; parado no modo leve). `r.fx` = quadro, `r.mg` = lista escrita pelo jogador, só anotação. `r.t` = descrição de armas e armaduras.
- Sangue e veneno refeitos a pedido do dono: líquido com volume e brilho (`escorre`, `respingo`, `caldo`, `liq` em `itens-fx.js`).
- `Entrega` leva `t`, `fx`, `mg` e a imagem (`foto`, conferida por `Itens.boa`). Teste novo `teste/itens_magia.py`; `mesa_itens` ampliado.
- Pendente: ver a fluidez dos efeitos no Redmi Pad 2 e no Poco F6 (aqui não há placa de vídeo).

## 2026-12-27 · Ficha 0.38.0: interface nova dos itens (publicada com o OK do dono)
Conta: almasimpurasofc. Branch `claude/affectionate-thompson-k7owh8`. Pedido do dono.
- `src/itens.js` + `src/itens.css`: cartões de armas e armaduras, janela do item (tudo editável), Equipamentos por lugar em quadros, segurar para arrastar, Trocar imagem (`r.im`). `src/inventario.js` com categorias e desenhos.
- Ícones próprios em vetor (`src/itens-icones.js`, quadro medido por `ferramentas/icones_itens.py`), um por item do livro e para os itens comuns. As gravuras feitas no mesmo dia foram tiradas a pedido do dono. Arte de dentro dos livros da Paizo não entra no app.
- `S.l.*[i].im` = ícone escolhido (vai junto ao enviar para outro jogador). Remover pede dois toques.
- Teste novo `teste/itens.py`; `inventario`, `mesa_itens`, `flechas` e `catalogo` adaptados à tela nova.

## 2026-12-26 · Ficha 0.37.0: clima da cena no mapa (publicada com o OK do dono)
Conta: almasimpurasofc. Pedido do dono (campanha Réquiem).
- `mapa/src/clima.js`: `cena.clima {n,nf,p,pf,v,d}`. Neblina (`nevoa`, `tempo`) junto com algo caindo (`chuva`, `raios`, `neve`, `cinzas`, `folhas`, `vagas`), quantidade e vento. Só visual.
- Janelinha do mestre em ⋯ › Clima da cena e no botão Clima da ferramenta Névoa. Cada aparelho desliga em ⋯ › Desempenho (`mapa:clima`).
- Sala online e nuvem: vai com os dados da cena que já existiam (nada de regras novas). Jogador em versão antiga só não vê o clima.
- Teste novo `teste/mapa_clima.py`; conferência na sala em `teste/mapa_rede.py`. A extensão do Owlbear não mudou.
- Pendente: medir no Redmi Pad 2 e no Poco F6 (aqui não há placa de vídeo).

## 2026-12-25 · Ficha 0.36.0.1: salas do mapa até 200 MB por conta (branch `claude/affectionate-thompson-k7owh8`; publicado no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono (dois mestres).
- `CONTA_MAX` em `mapa/src/guarda.js`: 100 → 200 MB. O 1 GB grátis do Firebase é dividido com o TCG e a Forja: antes de subir mais, ver o uso no painel.
- Teste: `teste/mapa_rede_nuvem.py` `PARTE=7` (150 MB em outra sala cabe; com 200 MB a imagem espera).

## 2026-12-25 · Ficha 0.36.0: imagens fora do documento da conta e aviso de espaço (branch `claude/affectionate-thompson-k7owh8`; publicado no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono, depois da dúvida sobre o consumo do Firebase (4 pessoas, 2 mestres).
- O documento `users/{uid}` (Ficha e TCG juntos) aceita até 1 MB. Um mestre com muitos NPCs com foto podia encher, e a ficha parava de subir sem dizer nada.
- `src/imagens.js` + `src/conta.js`: foto, token pronto, cena da mesa e fotos das fichas de amigos vão cada uma para `users/{uid}/fichaWall/im_<marca>`, na mesma transação da ficha. Troca de foto apaga a antiga. No aparelho nada muda. Não precisa de regras novas.
- Aba Conta: espaço usado; aviso a partir de 80%; se encher, diz o motivo e as mudanças ficam no aparelho.
- Aparelho na versão antiga continua funcionando: só não vê as fotos novas até atualizar.
- Extensão 0.41.3 e `mapa/ferramentas/conta-mapa.js` leem as fotos novas (`comFotos`). Publicar juntos.
- Testes: `teste/imagens.py` (com `ANTIGO=<index.html anterior>`), `teste/imagens_regras.mjs` (emulador), `teste/imagens_mapa.py`. Não testado com a conta de verdade.
- Pendente: ver no painel do Firebase o uso da Forja. A Forja não apaga da nuvem a arte de carta apagada.

## 2026-12-25 · Ficha 0.35.0: campo próprio da Habilidade Exclusiva (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono.
- Cartão **Habilidade Exclusiva** depois de Talentos (`HEXC` em `src/app.js`): nome, atributo base com o modificador, 1º nível e evoluções dos níveis 4, 7 e 10, com o texto do livro para consultar. Em jogo aparece no alto da seção Talentos (`src/retrato.js`), pronta para ler. Também no PDF e no Criar passo a passo.
- Personagens criados na 0.34.0 com a habilidade em Regras importantes passam para o campo (`hexMuda`, chamada por `arruma`), só se ele estiver vazio. "Habilidades especiais" (`excl`) continua igual.
- Bug: tocar no texto de um "▸ …" com `<label>` dentro do `<summary>` não abria (Aparência, Graduações por nível). `summary>label{pointer-events:none}`.
- Teste `teste/exclusiva.py`. O mapa e a extensão não mudaram.

## 2026-12-24 · Ficha 0.34.0: criar personagem passo a passo, salas na conta, jogadores sem o mestre, Mostrar e notas (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono)
Conta: almasimpurasofc. Pedidos do dono. Não precisa de extensão nova nem de regras novas no Firebase.
- **Criar passo a passo** (`src/criar.js`, botão `#novapp` na aba Início): raça, origem, classe, atributos, perícias, talento, magias, equipamento e resumo, com o texto do livro ao lado. O rascunho fica só no aparelho (`ficha:criando`) até criar. "Novo personagem" continua igual. Riqueza inicial pela Tabela 5–1 (média ou dados, só no toque). A Habilidade Exclusiva vai para Regras importantes, porque a ficha não tem um campo próprio para ela.
- **Salas na conta** (`mapa/src/guarda.js`): `users/{uid}/mapaSalas/{sala}` e `partes`; só sobe o que mudou, um aparelho por vez, até 100 MB por conta. Arquivo `.almasala` para salvar e trazer.
- **Jogadores sem o mestre** (`mapa/src/colegas.js`): ligam-se entre si e veem mouse, arraste e rolagens. Entram sempre, a não ser que o mestre feche a sala. Podem pôr mapas e tokens (o mestre desliga em Quem está na sala).
- **Notas e Mostrar aos jogadores** (`mapa/src/notas.js`). "Ver como jogador" já existia e não foi mexido.
- **Convite** por link e por dentro do aplicativo (aba Amigos); **atalho do mapa** na barra da ficha; **qualidade** indicada por aparelho (o Poco F6 vinha no Máximo desempenho).
- Testes novos: `teste/criar.py`, `teste/mapa_convite.py`, `teste/mapa_rede_nuvem.py` com `PARTE=3` a `7` (servidor de mentira e emulador), `teste/regras.mjs` com as salas na conta. Não testado com a conta de verdade nem em celulares.
- Pendente: teste do dono em dois aparelhos; o plano grátis do Firebase continua sendo 1 GB no total, somando TCG, Ficha e Forja.

## 2026-12-24 · Ficha 0.33.0: a sala fica sempre no ar (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono: entrar com o aplicativo do mestre fechado, mesmo na primeira vez, "do jeito que outros VTTs fazem". Não precisa de extensão nova.
- **Regras:** o dono avisou que já colou no Firebase as regras de `mapa/firestore.rules` (projeto almas-impuras-tcg › Firestore › Regras). Elas são as de sempre mais o bloco `mapas`. Sem elas, o mapa funciona como na 0.32.0. O `CONTA.md` do TCG ainda mostra as antigas: não publicar aquelas por cima.
- Novo `mapa/src/nuvem.js` e `mapa/ferramentas/nuvem-conta.js`: o aparelho do mestre guarda a cena atual (só o que os jogadores podem ver) e as imagens; o jogador entra por ali na hora e se liga direto ao mestre por trás, se ele estiver. O que muda sem o mestre fica em `mudancas` e é visto por todos.
- Quem tem o código entra sem pedido (antes o mestre liberava cada um): opção em Quem está na sala, ligada por padrão. Quem o mestre tira precisa pedir de novo. Sem a faixa "O mestre está fora do mapa" quando a sala está na nuvem.
- Rede que recusa a linha direta: joga pela nuvem, alguns segundos atrasado. Corrigido: a resposta do mestre podia servir a um pedido velho (`n` no pedido e na resposta).
- `mapa/build.py` para se dois arquivos têm função com o mesmo nome.
- Limites: 40 MB de imagens por sala (animados acima de 8 MB vão parados); o plano grátis do Firebase tem 1 GB guardado e 20 mil gravações por dia, somando TCG, Ficha e Forja. Sem o mestre no mapa, rolagens e mouse dos outros não aparecem. As cenas do mestre continuam só no aparelho dele.
- Testes: regras no emulador oficial (`teste/regras.mjs`), `teste/mapa_rede_nuvem.py` com servidor de mentira e com o emulador, e a bateria do mapa. Não testado com a conta de verdade nem em celulares.

## 2026-12-24 · Ficha 0.32.0: a mesa continua sem o mestre, janelas que mudam de tamanho e críticos à vista (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono, junto com a extensão 0.41.2)
Conta: almasimpurasofc. Pedidos do dono. Precisa da extensão 0.41.2 (já montada em `vtt/`).
- Jogador ligava a ficha e "aparecia e sumia": ligar também troca o nome do token, e a mesa recusava a mudança inteira. Agora `soJog` tira só o que o jogador não pode mudar, `nome` é permitido, `deKit` manda só o que a extensão mudou e quem ativa a ficha vira editor (`fichaNova`, extensão).
- O mestre volta à tela inicial ou à ficha sem fechar a sala (`vaiCasa`, `E.casa`, `noInicio()`), e o cartão da sala mostra quantos jogadores há.
- Com o aplicativo do mestre fechado: quem já entrou tem uma cópia da sala (loja `copias` do IndexedDB, v4) e entra por ela depois de 5 s sem resposta. As mudanças vão como carta (`t:'muda'`) para a caixa da sala, onde ficam até ele abrir, e para a caixa de quem joga junto. Se o mestre mudou o mesmo campo antes, vale o dele (`semConflito`). Carta de quem não está em `sala.deixa` não vale.
- Limite: a primeira entrada ainda precisa do mestre com a sala aberta, porque nas regras atuais do Firestore não há onde guardar a cena para os outros lerem. Para isso o dono teria de publicar regras novas.
- Janelas: cantos `.pega` (`PEGAS`, `jeitoDe`, `poeTam` em `ui.js`; `caixaJan` e `medeJan` em `extensao.js`), tamanho em `mapa:tam:<nome>`, dois toques voltam ao normal. Mais estreita que o pedido, a página da extensão encolhe inteira.
- Críticos: véu escuro `#dadosveu` em volta do dado, efeito maior e a janela do saco some durante a prévia (`vendo-dado`).
- Lançar um efeito recolhe as Opções do token (`recolheLado`, no canal `/efx`).
- `mapa/build.py` confere o código montado com `node --check`: nome repetido em dois arquivos derrubava o mapa inteiro.
- Testes novos: `teste/mapa_rede_ficha.py`, `teste/mapa_rede_fora.py` (`PARTE=2` roda só o fim). A conta de verdade não foi usada: os recados passam por um servidor de teste.

## 2026-12-24 · Ficha 0.31.0: os dados de um caem na tela de todos (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono.
- Sala online: ao tocar em Rolar sai o recado `lance` (valores já sorteados + saco de dados); cada tela joga os mesmos valores na própria mesa, com anel e nome na cor da pessoa. O recado `rol` (cartão) espera os dados pararem.
- Quem rola junto cai no mesmo lance; se eu rolo com dados dos outros no ar, eles caem junto com os meus. Muita gente ao mesmo tempo: os que não cabem mostram só o resultado.
- Rolagem só para o mestre continua só para ele. Opção "Ver os dados dos outros caindo" em Quem está na sala. Os dados 3D só carregam no primeiro lance.
- O lance dos outros não sacode o mapa nem vibra. Dados não param mais embaixo do zoom nem da barra da direita.
- `mapa/src/dados.js` (`LANCES`), `dados-mesa.js` (`de`, `assina`), `olhos.js` (`contaLance`, `chegaLance`), `rede.js`; `src/dados3d.js` (`com`, `meuSaco`, `sacoBom`). Teste novo `teste/mapa_rede_dados.py`.
- Quem estiver na versão antiga continua vendo só o cartão.

## 2026-12-24 · Ficha 0.30.0: saco de dados, críticos por elemento, token que se ergue e categorias (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono, junto com a extensão 0.41.1)
Conta: almasimpurasofc. Pedido do dono.
- **Dados** (ficha e mapa). `src/dados-pele.js` = 16 desenhos feitos por shader (8 elementos com a runa e 8 extras). `src/dados-fx.js` = 15 efeitos de acerto e de falha no 20/1 do d20 e no máximo/mínimo dos outros, funções puras do tempo. Os clarões antigos do mapa (sol e rachadura) saíram, trocados por estes.
- **Saco de dados**: desenho geral ou por tipo de dado, cor dos números, efeito do acerto e da falha, sacos guardados. `localStorage['ficha:saco']`, vai para a conta em `prefs`. O desenho geral continua em `ficha:dado`. Ver acerto/falha é prévia e não conta como rolagem.
- `dados/amostras.webp` é GERADO por `python3 ferramentas/dados_amostras.py` (rodar depois do `build.py` quando mudar um desenho).
- **Mover token** no mapa: ergue, balança de leve e pousa (`noAr`/`sombraDe` em `mapa/src/gestos.js`). Só o desenho muda. Vale para o que outra pessoa move.
- **Tokens do APP em mais de uma categoria**: `ent.cats`, lápis no gerenciador; o token entra na camada da aba de onde saiu.
- Extensão 0.41.1 dentro do mapa: esferas de vidro com giroscópio e textos com a pena na janela Ficha.
- Testes novos: `teste/dados_saco.py`, `teste/mapa_mover.py`; `teste/mapa_dados.py` atualizado.
- Pendente: na sala online, os outros veem só o cartão da rolagem, não os dados 3D nem o efeito.

## 2026-12-24 · Ficha 0.29.0.2: foto sem avisos, selo desligado, imagem na pasta aberta e gestos no mapa (branch `claude/affectionate-thompson-k7owh8`; falta o OK do dono para o `main`)
Conta: almasimpurasofc. Pedido do dono.
- **Gestos no mapa** (`mapa/src/gestos.js`, pedido do dono: "animações simples ao interagir com os ícones, abrir pastas, adicionar mapas e tokens"). Ícone tocado reage conforme o que faz (`GESTO`); pasta desenrola e recolhe, os vizinhos deslizam; aba da doca e pasta do gerenciador entram pelo lado; janelas e janelinhas surgem; imagem pega da doca cresce no dedo; token cai na mesa com uma onda dourada, mapa surge, apagado some, troca de imagem pulsa (também ao desfazer e na sala online). Desliga em ⋯ › Desempenho ou quando o aparelho pede menos movimento. Só o desenho muda, o item não. O brasão da tela de carregar animava invisível o tempo todo: agora só quando aparece. Teste `teste/mapa_gestos.py`.
- **Nada sobre a foto.** A faixa "Ficha de…, só leitura" saiu de cima da arte (o dono já tinha reclamado da do Mestre). `#verb` agora é uma linha sem caixa embaixo dos orbes, com PDF e Voltar; na ficha completa fica no topo, com Token também. Saíram `--vb` e `com-verb`. `src/retrato.js`, `retrato.css`, `app.js`; `teste/retrato.py` confere que nada fica por cima da foto.
- **Selo da classe desligado por padrão** no criador de token e no token automático (`src/token.js`). Token salvo com selo continua com ele. O mapa refaz uma vez os tokens automáticos (`v` em `mapa/src/app.js`).
- Enviar mapa, token ou objeto com uma pasta aberta guarda direto nela. No gerenciador a pasta aberta era ignorada; na doca, com várias abertas, ia para a primeira da lista e agora vai para a última que foi aberta.
- A tela de confirmar ganhou "Guardar em", com a pasta aberta já escolhida; só aparece se existir pasta daquele tipo.
- Arquivo do computador solto sobre a doca ou o gerenciador só vai para o acervo, não cai na mesa por baixo.
- `mapa/src/acervo.js` (`pastaAberta`, `guardaIm`, `confirmaEnvio`, `importa`), `estilo.css`; `teste/mapa_envio.py`.

## 2026-12-24 · Ficha 0.29.0.1: tela de confirmar ao enviar mapa (branch `claude/affectionate-thompson-k7owh8`; publicada no `main` com o OK do dono)
Conta: almasimpurasofc. Pedido do dono, com vídeo do Owlbear.
- Enviar imagem (mapa, token, objeto) abre uma tela com miniatura, tamanho em casas (? = estimado), peso, lixeira e ＋ para juntar mais. Importar guarda no acervo; nada entra na mesa sozinho. A tela anda pelo título.
- Mapa só entra na mesa arrastando: o toque nele lembra disso e oferece Ajustar. Tokens e objetos continuam entrando também com um toque. Arquivo solto do computador em cima da mesa entra ali depois de confirmar.
- Universal VTT: paredes, portas e luzes ficam guardadas com o mapa (`ent.vtt`, em casas) e entram junto quando ele é arrastado.
- `mapa/src/acervo.js` (`confirmaEnvio`, `importa`, `preparaIm`), `luz.js` (`leUvtt`, `itensVtt`), `estilo.css`; teste novo `teste/mapa_envio.py`.
- Extensão do Owlbear 0.40.0 publicada a pedido do dono.
- Montado de novo com a extensão 0.41.0 (publicada junto): efeito criado é de cada personagem e aparece em Magias e Habilidades; ★ e ✕ lado a lado. Detalhes no `MUDANCAS.md` da extensão.

## 2026-12-24 · Ficha 0.29.0: o nosso mapa no lugar do Owlbear, sala online e ver o que os outros fazem (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Pedidos do dono. Publicada no `main` com o OK dele (2026-12-24).
- **O mapa do app é o nosso.** Mapa abre a VTT por cima da ficha (Android e site) ou em outra janela (Windows), já com a conta e as fichas. O Modo mapa (tablet) abre só ele. Saíram do app a tela do Owlbear, os convites de sala dele e o teste de desempenho; a extensão do Owlbear não mudou e continua funcionando lá.
- **Sala online.** O mestre toca em Jogar online e abre a sala. Jogador da mesa recebe Entrar no mapa; quem não é da mesa usa o código ou o link, e o mestre deixa entrar. Vai direto de um aparelho para o outro, sem custo no Firebase além de dois recados por entrada. O que está escondido não sai do aparelho do mestre. Caiu, volta sozinho.
- **Ver o que os outros fazem, como no Foundry.** Mouse ou dedo com o nome, token andando enquanto é arrastado com a distância, contorno e nome no token selecionado, ponteiro e rolagens. Cada um escolhe nome e cor e pode desligar.
- Dados saem da tela 3 s depois de parar; o mouse muda ao arrastar e sobre tokens; oito skins de mouse; personagens animados atrás das salas; nada de teste no mapa publicado.
- **Opções do token.** A lateral ganhou título e ✕, anda por ele e abre onde foi deixada (`mapa:jan:lado`, só no aparelho); longe da barra de ferramentas, as ferramentas continuam à vista. Ícones de condições e efeitos com 44 px (vêm da extensão 0.40.0, já montada aqui).
- Arquivos novos: `mapa/src/rede.js`, `olhos.js`, `mouse.js`, `viva.js`, `casco.js`, `exemplos.js`, `vtt/`, `TelaMapaPlugin.java`; testes `teste/mapa_rede.py`, `mapa_mouse.py`, `mapa_no_app.py`.
- Teste do mapa no Android (GitHub): o emulador fecha sozinho em parte das rodadas, pouco depois de a abertura carregar o personagem animado. Comparado em 8 rodadas: caiu em 2 de 4 com a montagem anterior e em 3 de 4 com a publicada, sem erro do aplicativo no registro. O teste agora diz quando foi o emulador e só então tenta de novo (até 3 vezes).
- Pendente: não foi testado com duas contas de verdade nem entre redes diferentes (aqui o convite é simulado e a ligação é na mesma máquina). Algumas redes móveis podem não deixar os aparelhos se ligarem; se acontecer muito, seria preciso um servidor de passagem (TURN), que tem custo. O jogador ainda não traz o próprio token: quem põe é o mestre.

## 2026-12-24 · Mapa próprio: Pathfinder 1e e volta animada ao início (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Só o mapa (`mapa/`), que continua fora do aplicativo. Pedidos do dono.
- Voltar pela casinha (ou pelo menu, ou pelo voltar do aparelho): a mesa encolhe até o cartão da sala, e o início entra em seguida. Com "menos movimento" no aparelho, só esmaece.
- Outros sistemas › Pathfinder 1e, com a Diagonal Alternativa marcada. O token ganha uma ficha em janela própria: Combate, Magias, Perícias, Dados e Notas.
- 21 classes (Livro Básico, Guia Avançado do Jogador, Combate e Magia): dado de vida, bônus base de ataque, resistências, perícias de classe e magias por dia vieram dos livros do dono, só números. Raças Avançadas ainda não chegou.
- Espaços de magia por dia com bônus de atributo, domínio ou escola e espaços a mais; magias preparadas e conhecidas; usos por dia; descanso de 8 horas; 27 condições que mudam os números e têm visual no token.
- "O mapa calcula" ou "eu digito os totais". Monstros entram colando o quadro do Bestiário (a leitura aguenta letras trocadas do PDF e diz o que não achou).
- Nada rola sozinho: tocar num bônus separa o dado, e o jogador toca em Rolar. Sem a regra 25/−5, que é só de Almas Impuras.
- Correção: buscar no gerenciador e fechá-lo logo em seguida podia dar erro.
- Arquivos: `mapa/src/pathfinder.js`, `pathfinder-dados.js`, `sistema.js`, `inicio.js`, `ui.js`, `acervo.js`, `estilo.css`, `mapa/build.py`; teste novo `teste/mapa_pathfinder.py`. O teste da luz mede o peso em três séries, com o mesmo limite.
- Pendente: livro de Raças Avançadas; raças e lista de magias dos livros ainda não entram na ficha (nomes digitados à mão); não foi testado no celular nem no tablet do dono.

## 2026-12-24 · Mapa próprio: janelas menores e que andam (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Só o mapa. Pedido do dono, com fotos do Owlbear e da nossa VTT no celular.
- Almas, Iniciativa, Auras e Ficha abrem no tamanho que têm no Owlbear, em vez da largura toda do celular. Em telas estreitas a janela inteira diminui, sem espremer o conteúdo.
- Toda janela anda pelo título (dedo ou mouse), nunca sai da tela e volta a abrir onde foi deixada, neste aparelho. A mira das magias também anda.
- Tocar num token ou arrastar o mapa não fecha mais a janela (as Auras pedem para escolher um token). Tocar num lugar vazio fecha só a que não foi movida.
- As janelinhas do mapa (Grade, Luz, Dados etc.) deixaram de ser folha da largura toda no celular, e o mapa não escurece atrás.
- Correção: janela da extensão com rolagem deixava um retângulo preto no mapa.
- Arquivos: `mapa/src/extensao.js`, `ui.js`, `ferramentas.js`, `estilo.css`; teste novo `teste/mapa_janelas.py`.

## 2026-12-24 · Mapa próprio: outros sistemas, luz ajustável e várias imagens por token (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Só o mapa (`mapa/`), que continua fora do aplicativo. Pedidos do dono.
- **Outros sistemas** (`mapa/src/sistema.js`, `mapa/ferramentas/geral.js`): ao criar a sala, Almas Impuras ou Outros sistemas › Novo. No Novo não entra nada de Almas Impuras: o mestre cria barras, contadores e efeitos em cada token (com modelo da sala), e a iniciativa é digitada. Pathfinder 1e entra depois em `SISTEMAS`, com a mesma ficha de token. Os seis livros estão no Dropbox do dono, pasta Pathfinder 1e; falta o de raças avançadas.
- **Diagonal** com duas opções: Diagonal Alternativa (AIMP 2e e D&D 3.5e, a padrão, também para o Pathfinder) e Tabuleiro (D&D 5e). No Novo escolhe-se ao criar. Cena antiga passa a valer a alternativa. Régua e arrastar contam igual (`Hs.medida`).
- **Mover** sem ímã e sem mão no alto; Selecionar área virou ferramenta da barra da direita (tecla S). O ímã fica só na janela da grade.
- **Dados**: todo dado tem animação no valor máximo (salta sobre um sol dourado) e no mínimo (treme e racha a mesa em carmim). Em outros sistemas a sala escolhe, dado por dado: máximo é bom, mínimo é bom ou sem animação. A regra 25/−5 do d20 só vale em Almas Impuras.
- **Luz** (vídeo do dono): oito prontas e ajuste de alcance, penumbra, forma, abertura, direção, borda suave ou dura, cor e chama; dá para guardar as suas. A lanterna gira pelo ponto no mapa. Quem carrega a luz ou enxerga aparece sempre inteiro. Luz solta no mapa pode enxergar pelo grupo.
- **Imagem do token** (vídeo do dono): várias imagens no mesmo token, trocadas com um toque na lista do ⋮. Tamanho, vida e efeitos ficam.
- Correções: selecionar uma luz do mapa com a extensão ligada quebrava o menu; abrir a bolsa enquanto os dados carregavam dava erro; no celular o lance não cai mais atrás do cartão do resultado.
- Testes: `teste/mapa_sistema.py` e `teste/mapa_ajustes.py` (novos) e os sete do mapa.
- Pendências: ficha de Pathfinder 1e (espaços de magia por nível etc.); ver no Redmi Pad 2.

## 2026-12-24 · Mapa próprio: ícones no estilo do brasão e dados sobre o mapa (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Só o mapa (`mapa/`), que continua fora do aplicativo. Pedidos do dono.
- **Ícones**: todos refeitos no estilo do botão que abre a janela Almas Impuras, contorno dourado e miolo carmim (`mapa/src/icones.js`). Inclui as formas de magia, a régua, o marcar ponto e as abas da janela da extensão dentro do mapa.
- **Dados** como no Owlbear: botão no alto, coluna na esquerda, painel com vantagem, desvantagem, explosão e modificador, escrita (2d20kh1+5), lance por cima do mapa e cartão de resultado com rolar de novo e rever (`mapa/src/dados.js`, `mapa/src/dados-mesa.js`). Só rola ao tocar. 20 natural vale 25 e 1 natural vale −5.
- O motor é o do aplicativo e `src/dados3d.js` não mudou.
- Correção (print do dono): na lista do token, o botão Mais (engrenagem) volta a ter o nome e a ocupar uma coluna só, como no Owlbear. Era um ajuste nosso em `mapa/src/extensao.js`; não esconder nem esticar.
- Dados com mais emoção (pedido do dono, só no mapa; o aplicativo não muda): saem da mão perto de quem olha, caem girando e quicam. Batida com onda de luz, faíscas, tremor curto do mapa e toque de vibração (segue o botão do som); 20 natural com clarão dourado, 1 natural carmim. O lance do alto é acrescentado à física por `mapa/build.py` (`o.alto`, `o.saida`); os efeitos estão em `golpes()` de `mapa/src/dados-mesa.js` e somem com "reduzir movimento".
- Uma régua só (pedido do dono): a do mapa saiu, a nossa (da extensão, Medir e Mover medindo) ficou no lugar dela e na tecla M. Não recriar a outra. A medida ao arrastar o token continua.
- Testes: `teste/mapa_dados.py` (novo) e os seis do mapa.
- Pendências: medir o lance no Redmi Pad 2; escolher quem vê a rolagem depende da sala online.

## 2026-12-24 · Mapa próprio: só ícones, sem nome no token, tokens animados e casa (branch `claude/affectionate-thompson-k7owh8`)
Conta: almasimpurasofc. Só o mapa (`mapa/`), que continua fora do aplicativo. Pedidos do dono.
- **Barras só com desenhos**: saíram os nomes embaixo dos ícones. Desenhos refeitos no estilo do aplicativo: espadas, aura, ficha, coroa (mestre), pessoa (jogador), baú (acervo), mão (apontar), cone (áreas), régua de pontos (metros), ímã cortado (desligado). Segurar o dedo mostra o nome sem apertar.
- **Janela Almas**: abas só com desenho dentro do mapa; a figura "(A)" virou um personagem com o cursor (na extensão, `src/painel.js`).
- **Token sem nome**: saíram o botão Nome, a etiqueta do editor e o texto embaixo da imagem, também nas cenas antigas.
- **Tokens e mapas animados**: WebM, MP4, GIF, WebP e PNG animado (`mapa/src/animado.js`). O token animado salvo na ficha do aplicativo também se mexe na pasta Tokens do APP. Só toca o que está à vista; dá para deixar parados em Desempenho.
- **Casa** no lugar do botão Cenas: volta à tela inicial.
- Testes: `teste/mapa_animado.py` (novo) e os cinco do mapa.
- Pendências: medir animados no Redmi Pad 2; iPhone e Safari mostram o filme do token da ficha parado (não gravam nem tocam WebM com transparência).

## Mapa próprio: barra do token, lista na lateral e início com salas · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (fora do APP; só no endereço de teste do VTT)

- Pedido do dono (vídeos D e E em `mapa/REFERENCIA.md`).
- Tocar num token troca a doca pela barra dele; o ⋮ (Mais) abre a lista na direita com Iniciativa, Ativar a ficha, Visão e luz, Guardar e Estatísticas. O menu que flutuava em cima do token saiu.
- Início novo (`mapa/src/inicio.js`): arte do livro, logotipo, abas Mestre e Jogador, salas com capa e cenas próprias, criar/editar/apagar, conta, espaço, novidades, ajuda. O que já existia no aparelho vira a sala "Minha mesa".
- Extensão 0.39.0 (sem Dano e Cura) já está dentro do mapa; no Owlbear, só depois da autorização do dono.
- Testes: `mapa_proprio`, `mapa_luz`, `mapa_acervo`, `mapa_extensao` e o novo `mapa_inicio` passaram. Não testado: conta de verdade e Redmi Pad 2.
- Pendente: sala online (a aba Jogador só lista as mesas da conta); confirmar se `-5` no PV gasta antes o PV temp.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Mapa próprio: botões com nome, avisos, janelinhas que fecham, ímã e endereço de teste

- Pedidos do dono (vídeo e print): tirados do painel do token a quantidade, Dano, Cura e ±PM (só no mapa; a extensão do Owlbear não mudou). PV e PM se mudam tocando no número (aceita −5 e +5).
- Ícones redesenhados com nome embaixo; o botão muda conforme o estado e o mapa avisa o que houve (iniciativa com contador e "Ver ordem", esconder, travar, luz, camada, duplicar, apagar com Desfazer).
- Janelinhas (luz, camada, grade e outras) fecham no ✕, ao tocar fora (até no painel), no mesmo botão, ao escolher e ao trocar de token; no celular são folhas embaixo. Janelas da extensão com título e ✕. O painel do token não fica mais vazio ao abrir.
- Ímã da grade medido no vídeo do Owlbear: centro da casa e cruzamentos, a até 0,25 de casa; longe, fica onde foi solto; dá para desligar.
- O dono mandou apagar o conteúdo do repositório `Almas-Impuras-VTT` (Codex) e colocar este mapa lá: `mapa/ferramentas/publica.py`. O endereço do Codex no Cloudflare não foi mexido. A `main` já é nossa; os ramos `codex/mesa-local` e `codex/salas-vtt` continuam lá, porque esta sessão não tem permissão para apagar ramos (o dono recebeu uma cópia de recuperação e pode apagá-los no site).
- Arquivos: `mapa/src/ui.js`, `extensao.js`, `ferramentas.js`, `luz.js`, `acervo.js`, `estilo.css`, `obr-sdk.js`; testes `mapa_proprio.py` e `mapa_extensao.py`.
- Pendente: ligar o GitHub Pages no repositório VTT (só o dono consegue); testar a conta de verdade nesse endereço; Redmi Pad 2; perguntar se Dano/Cura saem também da janela Almas e da extensão do Owlbear.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.28.0 e mapa próprio com acervo, conta e interface nova

- Ficha 0.28.0: escolher o token que representa o personagem (criador, imagem pronta ou automático), com o tamanho em casas. `src/token.js`, `src/style.css`, `src/compartilhar.js`, teste `teste/token_ficha.py`.
- Mapa, pedidos do dono: token segue o dedo e só encaixa ao soltar; soltar não abre as estatísticas (o toque abre, e dá para recolher); mapas entram do tamanho certo e alinham com lupa; pasta Tokens do APP já com a ficha; tokens lembrados; dados 3D; grade isométrica, tracejada e pontilhada; interface nova.
- Arquivos: `mapa/src/acervo.js`, `alinha.js`, `app.js`, `dados.css`, `estilo.css`, `mapa/ferramentas/conta-mapa.js`, `mapa/REFERENCIA.md`, teste `teste/mapa_acervo.py`.
- A Ficha 0.28.0 foi publicada com o OK do dono (sem `mapa/`). O dono também aprovou um endereço separado só para testar o mapa.
- Pendente: testar a conta de verdade no mapa (precisa de endereço próprio); sala online, notas e tokens animados no mapa; Redmi Pad 2 não testado.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Mapa próprio: janelas da extensão presas pela direita ou pela base

- `mapa/src/extensao.js`: respeita `transformOrigin`, `hideBackdrop` e `disablePointerEvents` (usados pelo Painel do turno que se arrasta, extensão 0.38.0). Teste com dedo em `teste/mapa_extensao.py`.
- Medidas do Redmi Pad 2 no Owlbear anotadas no `MUDANCAS.md` da extensão. São a referência a bater com a "Cena pesada" do mapa próprio.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Mapa próprio: paredes, portas, luz e visão (teste, não publicado no app)

- Análise do Foundry VTT e do Roll20 em `mapa/ANALISE.md` (tabela, fontes e ordem do que vem).
- Novo `mapa/src/luz.js`: ferramenta "Paredes e luz" (P, só mestre) com parede, sala, porta, janela, cortina e luz; porta posta em cima da parede abre o vão sozinha; porta aberta, trancada e secreta; luz e visão no token; memória do explorado gravada no aparelho; jogador não atravessa parede; camada Telhado; leitura de `.dd2vtt`/`.uvtt`/`.df2vtt`. Cena de exemplo em Cenas › "Exemplo: masmorra no escuro".
- IndexedDB `ai-mapa` foi para a versão 2 (loja `explorado`); as cenas antigas continuam.
- Testes: `teste/mapa_luz.py` (novo), `teste/mapa_proprio.py`, `teste/mapa_extensao.py`. Falta medir no Redmi Pad 2.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Mapa próprio: a extensão roda dentro dele (teste, não publicado no app)

- Etapa 1 do `mapa/PROMPT.md` (prova dos efeitos): `mapa/src/sksl.js` traduz os efeitos da extensão (SkSL) para WebGL. 301 programas comparados com o Skia, o motor original: nenhum erro de tradução; o pior difere em 0,1% dos pontos. Três saíram vazios nos dois lados com os valores do teste (Névoa Congelante, Kata Falcão, Kata Tigre). Ferramentas: `mapa/ferramentas/programas.mjs` e `teste/efeitos_mapa.mjs`.
- Etapa 2 (camada compatível): o código da extensão não muda, só troca o kit na montagem. `mapa/src/obr-sdk.js` (lado das páginas dela), `obr.js` (anfitrião), `extensao.js` (itens do mapa para itens dela e volta, botões, menu, janelas, ferramentas), `kit.js` (desenho de efeito, traço, texto e imagem por endereço).
- Montar: `python3 mapa/build.py` e `node mapa/ferramentas/extensao.mjs ../almas-impuras-owlbear` (gera `mapa/ext/`, fora do git). Sem `mapa/ext/`, o mapa funciona como antes.
- Funciona: ficha no token com barras, painel no menu, magia com mira e gasto de PM, áreas, auras, iniciativa, régua, papel de jogador, desfazer, gravação. Testes: os 315 da própria extensão (`e2e.cjs`) e `transicao.cjs` passam sobre a nossa camada (`extensao.mjs <pasta> --teste <saída>`); `teste/mapa_extensao.py` (28) e `teste/mapa_proprio.py`.
- Defeito antigo corrigido: ao abrir, o mapa gravava uma cena vazia e depois podia abrir a cena errada. Agora abre a última usada.
- "Cena pesada" ganhou 40 tokens com ficha e barras e 6 auras animadas, para comparar com o Owlbear no tablet.
- Teste do Android: a última rodada falhou porque a tela inicial do emulador travou e cobriu o app; o teste agora dispensa só essa janela.
- Falta: medir no Redmi Pad 2; conta do app dentro do mapa não testada; uma pessoa só (sala online é a etapa 5, perguntar custo antes); etapa 3 espera as gravações do dono.

## 2026-12-24 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.27.0 Alpha (publicada com a autorização do dono em 24/12, sem `mapa/`)

- Decisão do dono: o mapa próprio (`mapa/`) continua só em teste; o app segue com o Owlbear. Ao publicar, não levar `mapa/` para o main (o Pages serve a raiz).
- Medidas do dono no Redmi Pad 2 (Owlbear no app): Máximo 90 parado / 40–45 movendo; Equilibrado 62 / 33–37; Nítido 25 / 22. Leitura: parado cai com a resolução, logo algo redesenha o mapa sem parar (placa de vídeo). Movendo há uns 19 ms por quadro que não dependem da resolução.
- Extensão 0.35.1: barra de PV/PM que não pulsa deixou de pedir o relógio (`time`). Ver o MUDANCAS dela.
- Modo mapa: "Testar o desempenho" (`res/raw/teste_mapa.js`, `testar()` em `ModoMapa.java`): 5 s parado, 8 s arrastando; quadros, redesenhos, código da página, desenhos por quadro, travadas, tela e janelas de extensões. Não lê nada da sala e desfaz tudo no fim. Testes `teste/desempenho_mapa.py` e `teste/android/modo_mapa.py`.
- Não testado aqui: a sala real do Owlbear (o site recusa acesso automático). Pendente: resultado do teste no tablet, na sala da sessão e numa cena só com o mapa.
- O teste do Android virtual roda sem rede no mapa: o Owlbear barra acesso automático ("Verify you are human") e isso não se contorna. O resultado do teste de desempenho não fecha com um toque fora.
- Pedido do dono: `mapa/PROMPT.md`, o plano para a VTT ter as funções do Owlbear e rodar a nossa extensão por uma camada compatível. Espera as gravações do dono e o "pode começar".
- Aviso ao dono: o blog do Owlbear (02/12/2026) proíbe extensões feitas por IA na loja e nos canais oficiais.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Mapa próprio, etapa 1 (teste, não publicado no app)

- Pedido do dono: um mapa próprio, o mais parecido possível com o Owlbear Rodeo 2.0 e mais leve. O código do Owlbear 2.0 é fechado: funções e jeito de usar são refeitos do zero, com código, ícones e arte nossos. Nada foi copiado, nem do Owlbear 1.0 (licença não comercial).
- `mapa/src/` → `python3 mapa/build.py` → `mapa/index.html` (página única). Fora do `WEB` do build: não vai para o app. Roda num aparelho só; ainda não há sala online.
- Tem: camadas, tokens, grade quadrada e hexagonal, encaixe, régua, desenho, névoa, texto, ponteiro, auras, montaria e acessório, etiqueta, esconder/travar, desfazer, cenas gravadas no aparelho, envio de imagens, visão do jogador, qualidade automática, medidor, teste de 12 segundos e cena pesada.
- Marca a bater, medida pelo dono no Redmi Pad 2 com o Owlbear no app: Máximo 90 parado e 40–45 em movimento; Equilibrado 62 e 33–37; Nítido 25 e 22.
- Backup antes do teste: Release `ficha-v0.26.0-alpha` (mesmo código do main) e extensão 0.35.0 no main dela.
- Teste: `teste/mapa_proprio.py`. Desempenho real só no aparelho (aqui não há placa de vídeo). Pendente: resultado do dono; depois sala online, efeitos da extensão e crédito das artes.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.26.0 Alpha (publicada, autorizada pelo dono)

- Pedido do dono: orbes de Vida e Mana de vidro, com o líquido balançando com o giroscópio. `src/orbes.js` (novo, `window.Orbes`): esfera em WebGL, líquido com molas (inclina, passa do ponto, assenta), ondas e bolhas, pelo evento `devicemotion`. Dorme parado; desliga o sensor fora da ficha de jogo. Sem WebGL ficam os orbes antigos. Opção em Configurações › Ajudas da ficha (`orbes`).
- Alinhamento: janela com os nove do Pathfinder 1e e "Outro" (`escolherAlin` em `src/app.js`). O campo é `readonly` para não abrir o teclado.
- Talento aberto na ficha de jogo (`abreTalento` em `src/retrato.js`): categoria, página do livro, pré-requisito, descrição, Benefício em destaque, Normal e Especial. As Anotações dos talentos também saem formatadas, e o PDF não mostra mais os `**`.
- A faixa "NPC · Voltar ao Mestre" saiu (pedido do dono): volta-se pela aba Mestre. A faixa da ficha de outra pessoa continua.
- Resumo do topo mostra a iniciativa automática (antes aparecia "–" com o campo vazio).
- Testes: `teste/orbes.py` (novo) e os outros 16. O sensor foi simulado; confirmar num celular de verdade.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.25.0 Alpha (publicada, autorizada pelo dono)

- Pedido do dono: "modo mapa (tablet)" no início, só o mapa com ferramentas, com o maior desempenho possível. Só no Android: o botão aparece na abertura (`src/abertura.js`) e a escolha da sala em `Mapa.telaModo` (`src/mapa.js`).
- `MapaPlugin.modo()`: a página da ficha é trocada por `about:blank` (os dois WebViews dividem processo e memória) e o mapa fica em tela cheia. `ModoMapa.java` (novo): botão redondo arrastável e painel com qualidade (Nítido, Equilibrado = 1,5 ponto, Máximo desempenho = 1 ponto e tela a 60 Hz; nos dois últimos sai o `backdrop-filter` do Owlbear), medidor de quadros, travar toques, tela acesa, girar, salas, convite, recarregar, navegador e voltar. Padrão pela memória do aparelho (7 GB ou mais = Equilibrado).
- Se o Android encerra o navegador por falta de memória, o app reabre na abertura em vez de fechar.
- Testes: `teste/modo_mapa.py` (abertura) e `teste/android/modo_mapa.py` num tablet virtual (`.github/workflows/teste-mapa.yml`, só nos branches `claude/**`).
- Não medido em tablet de verdade, nem dentro de uma sala. Confirmar com o dono pelo medidor.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.24.0 Alpha (publicada, autorizada pelo dono)

- Pedido do dono: as animações dos personagens distorciam o fundo (ex.: a mariposa da Calliope). Os dez foram refeitos: personagem recortado em peças, fundo reconstruído atrás dele, esqueleto com ossos e cordas. `src/vivo.js` e `src/herois.js` reescritos, `src/herois-atlas.js` novo (gerado), `heroi/<id>-f.webp` e `-c.webp` novos; os mapas `-1/-2/-3`, `m1`, `m2` saíram e `palpebra.webp` virou `amalia-p.webp`.
- Scripts em `ferramentas/herois/` (LEIA-ME lá). Animação a 60 quadros (30 no modo leve), com redução automática de pontos.
- Correções pedidas pelo dono antes de publicar: Naim (cabeça, pescoço, gola e mecha agora numa peça que segue os ombros; não pisca, porque a pálpebra fechada ficava feia de perfil), Calliope (a mariposa não voa mais, fica pousada na mão abrindo e fechando as asas; a parte da mão atrás dela foi desenhada, `ferramentas/herois/pintura.py`), Caelrion (calça completa por baixo da túnica), Kanzai (pescoço e gola entre ombros e cabeça). Motor: rosto rígido (o cabelo solto não puxa a face) e `pesc:[abaixo, acima, meia largura]` na peça que tem o pescoço.
- Cabelos soltos (pedido do dono): `ferramentas/herois/cabelo.py` separa o cabelo da peça `cabeca` em `cabelo` (atrás do rosto) e `franja` (na frente, pele refeita embaixo), com `solta:1` nas peças; mais amplitude em barba, rabo de cavalo e capuz. O rosto não se deforma. Escolha do dono: vale para Zinnie, Caelrion, Dorn, Eli, Jafivh, Kanzai e, na Calliope, só o lado esquerdo (o das tranças); Amalia, Naim e Frilah ficam com a animação anterior, não mexer.
- Eli: tecido atrás da mão refeito sem o contorno dos dedos (aparecia um fantasma quando eles se mexiam).
- Não medido em celular de verdade: só no navegador sem placa de vídeo. Confirmar com o dono.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.23.1 Alpha (publicada, autorizada pelo dono)

- Mapa do Owlbear no app, desempenho: Android esconde o WebView da ficha enquanto o mapa está na frente (para de desenhar; os dois dividem o processo), pausa o mapa com o app em segundo plano e ganhou "Leve" (devicePixelRatio até 1,5 só em `/room/`, desligado por padrão). Windows: `force_high_performance_gpu` e animações da ficha pausadas sem foco (`html.mapa-frente`).
  Android reconhece o app como jogo (`appCategory="game"`, `res/xml/game_mode_config.xml`), pedido do dono.
  Não medido em sala real: o Owlbear barra acesso automático. Confirmar com o dono se Leve melhora e se o login continua entrando com ele ligado. Qualidade gráfica da extensão não foi mudada (é escolha do jogador).
- Bug avisado pelo dono: a faixa "NPC · Voltar ao Mestre" cobria nome e nível, e empurrava a foto para baixo (cortada no topo). Em jogo, `.verb` agora fica sobre a foto sem ocupar espaço, e o nome desce pela altura dela (`--vb`, `retrato.js`). Não acompanha mais a rolagem (pedido do dono). Vale também para a ficha de amigo/jogador.
- Descanso não enche PV nem PM (regra do dono): só usos das habilidades (e runas/produção de munições). Ficha e Modo sessão usam o mesmo `mudaVital('', 'descanso')`. A extensão já era assim.
- Títulos dentro de `.livro` saíam na cor clara do tema Retrato sobre o pergaminho: as regras de h2/h3/h4 do tema agora não valem dentro de `.livro`. `teste/livro_tema.py` confere o contraste em todos os temas.
- d20 (regra do dono): 20 natural = 25, 1 natural = −5, no total e na face (`conta` em `dados3d.js`). Vale para cada d20 rolado; o aviso de crítico continua só com um d20.
- Com papel de parede, a base da foto se desfaz no fundo (era um corte reto). Teste novo em `teste/retrato.py`.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.23.0 Alpha (publicada em 2026-12-23 com a autorização do dono; inclui a 0.22.0 e a 0.21.0.2)

- Pedido do dono: sons reais de dados, dados rolando como de verdade na mesa; todos os personagens do capítulo de Classes animados na abertura, com escolha nas Configurações (padrão aleatório).
- Dados: `src/dados-fisica.js` (corpo rígido próprio: mesa, borda e dados entre si), `src/dados3d.js` (bandeja de madeira, câmera, som por batida, numeração de dado real). Valor por crypto; a simetria do dado põe o número na face que a física deixou para cima. `dados/batidas.mp3` e `dados/mesa.webp` (CC0, fontes em `dados/LEIA-ME.txt`), feitos por `ferramentas/sons_dados.py`.
- Abertura: `src/herois.js` (10 personagens, um por classe), `src/vivo.js` (cena da Amalia igual; as outras usam `MAIN2` + trechos `D`/`L`), `heroi/<id>*.webp` (feitos por `ferramentas/herois/`). Configurações: Personagem da abertura (`cfg.heroi`, "Ver agora") e Som dos dados (`ficha:som`).
- Testes: `teste/dados.py`, `teste/herois.py` (novos). Todos os testes passam.
- A confirmar com o dono: ouvir os sons (só foram conferidos por análise); direitos das artes (site e repositório públicos), em especial a do Dorn, de Bob Kehl: as anotações do livro pedem permissão e crédito (o crédito aparece no app).

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.22.0 Alpha (publicada junto com a 0.23.0)

- Pedido do dono: interface da proposta 2 ("Retrato vivo") no app de verdade, sem perder mecânica; personagem do livro animado só na abertura (nunca no lugar da foto do jogador); iniciativa do app = a do mapa; mapa do Owlbear dentro do aplicativo, com convites.
- Interface: `src/retrato.js`, `src/retrato.css` (tema `Retrato`, padrão, migração única `cfg.retrato1`). Ficha de jogo (#rt) + lápis para a ficha completa de sempre. Navegação Início/Ficha/Magias/Mestre/Mais.
- Abertura: `src/vivo.js` (WebGL) com `heroi/*.webp`; termina em "Continuar a aventura" → Personagens.
- Combate: `src/combate.js` (o componente saiu do `mestre.js`). Fontes: mapa, mesa do mestre, lista do aparelho. Precisa da extensão 0.35.0.
- Mapa: `src/mapa.js`, `MapaPlugin.java` (Android) e janela em `app/windows/main.js`. Link da sala em `m.mapa`.
- Testes: `teste/retrato.py` (novo), `teste/entra.js` (passa pela abertura nos outros). Todos passam. O APK e o .exe montam no GitHub.
- Não testado: sala real do Owlbear dentro do aplicativo Android/Windows, e Firestore real (regra de `fichaWall/combate`; se recusar, os dois lados usam campos do documento principal).
- A confirmar com o dono: os dados 3D por toque ficam ou saem; direitos da arte da Amalia (o repositório e o site são públicos).

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.21.0.2 Alpha

- Pedido do dono: "Nada é para ser rolado, nem iniciativa". A ordem do combate (Mestre e modo sessão) não sorteia mais: entra com `v:''` e o bônus anotado, e o total é digitado (`Iniciativa.entra`, `st.on`). Os dados 3D abertos por toque continuam; perguntado ao dono se saem.
- Segredo Viscoso (era "Viçoso"); `estado` em `src/usos.js` lê o nome antigo das fichas. Extensão 0.34.2 junto.
- Pendente: o livro (repositório almas-impuras-livro) ainda pode ter o nome antigo.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.21.0.1 Alpha

- Pedido do dono: sem rolagem automática. Textos do Criar efeito agora dizem que dados, salvaguarda e CD são só anotação. Extensão 0.34.1 deixou de rolar.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.21.0 Alpha

- Pedido do dono: visuais "Ao usar" sem repetição, setas no Fortalecimento/Enfraquecimento contínuos, mais animações e efeitos que afetam criaturas ou áreas, para criar magias e habilidades próprias. Precisa da extensão 0.34.0.
- `src/efeitos.js`: 16 visuais e 13 animações novas, seção "Afeta" (em mim, criaturas, área), dados, salvaguarda e CD, modelos prontos novos. Efeitos antigos continuam valendo "em mim".
- Prévia: `cena` posiciona personagem, alvo e área; `ao` toca o visual com os shaders e o `roteiro` da mesa; miniaturas da lista desenhadas com o próprio visual. `src/efeitos-vfx.js` gerado de novo (`ferramentas/vfx_efeitos.mjs` agora lê `vfx-criados.js`).
- Desenhos refeitos no nível das magias existentes (segundo pedido do dono): matéria com volume, luz incandescente, faíscas, áreas com chão vivo. Gerados da extensão.
- Pendente: ver em celular real e numa sala real do Owlbear.

## 2026-12-23 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.20.2 Alpha

- Pedido do dono (vídeo): não dava para ver a "Animação enquanto dura" na prévia do Criar efeito. Era um anel tracejado igual para todas as opções, em cima da moldura do token e da mesma cor.
- A prévia usa os shaders e as medidas da mesa em WebGL: `src/efeitos-vfx.js` (`EFC_VFX`) é GERADO por `node ferramentas/vfx_efeitos.mjs` a partir da extensão (não editar à mão; rodar de novo quando os desenhos de lá mudarem). `planos()` em `efeitos.js` repete `visuais`/`planejaMod`/`planejaEfx`/`planoAura`.
- Dois canvas (`.efc-gl`, abaixo e acima do token), só enquanto a janela está aberta; modo leve a 20 quadros/s; sem WebGL ficam os anéis em CSS (`data-css`). A câmera chega perto sem aura e se afasta para a aura caber.
- Mudar só a duração ou a animação não toca mais o visual ao usar por cima.
- Pedido do dono: "Salvar na ficha" no Token (Owlbear). `S.tkc` ganha `salvo` e `im` (outra imagem, WebP até 384 px; sai do link de compartilhar e do histórico). O criador reabre com ele e a prévia de Criar efeito o usa; se foi salvo como Normal, aparece parado. Baixar só troca `S.tkc` se nada foi salvo.
- Vai junto com a extensão 0.33.3.

## 2026-12-22 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.20.1 Alpha

- Pedido do dono (print): a prévia do Criar efeito usa o token animado do personagem.
  - `Token.anima(cv, N)` em `src/token.js` anima o último estilo baixado no criador de token; sem ele, usa o padrão com `S.foto` e a mana.
  - O estilo fica em `S.tkc` (guardado ao baixar, sem a imagem; `foto` diz se o recorte era da foto da ficha).
  - Palco `.efc-palco` em `efeitos.js`: uma casa = 90 px = moldura do token; a aura no tamanho certo; tocar repete o visual. Com `html.leve` fica parado.
- Custo: escolher uma barra ou contador de `S.ss.cont`, ou escrever outro nome, e a quantidade (`gq`, padrão 1). A extensão do Owlbear 0.33.2 lê `gq`.
- Teste no Playwright: modelo Aura de Fogo com foto e mana Fogo, Cargas ×2 gravado, sem erros.

## 2026-12-22 · Claude · branch `claude/affectionate-thompson-k7owh8` · Ficha 0.20.0 Alpha

- Pedido do dono: juntar "Criar efeito" e "Criar modificador temporário" da extensão num só efeito, com efeitos prontos e um criador no APP, ligado à ficha.
- `src/efeitos.js` (novo, `window.Efeitos`): cartão "Efeitos e modificadores" (`#efcx`) logo depois de Habilidades e recursos. `S.efc = [{id,n,d,k,el,anim,mods:[{k,v}],u,dur,aura:{e,f,n},pm,gasta}]`.
  - Campos: `k` é o visual ao usar (TIPOS da extensão); `anim` é a animação enquanto dura (ANIMACOES, ou `efx:<tipo>`); `aura` = {e efeito das Auras, f círculo/quadrado, n casas}; `mods` usa os CAMPOS de `modificadores.js` da extensão; `u` = inst/r/min/h/descanso/sem; `pm` = custo; `gasta` = nome de uma barra ou contador.
  - Janela de edição com prévia animada em CSS, Modelos prontos (disparos, auras, fortalecimentos, enfraquecimentos, outros), duplicar e apagar.
- Mesmo formato da `src/criados.js` da extensão do Owlbear 0.33.0: não mudar os nomes dos campos sem mudar lá. `paraToken` leva para `f.app.efc`.
- Arquivos: `src/efeitos.js`, `src/app.js` (cartão e `Efeitos.r()` no `upd`), `src/style.css`, `build.py`, notas 0.20.0.
- Teste: Playwright, modelo copiado e editado, efeito novo, salvo no `ai-fichas`, sem erros. Pendente: o dono testar na sala real com a ficha vinculada.

## 2026-12-20 · Codex · codex/aljava-cacador · Ficha 0.19.0 Alpha

- Caçador a partir do 3º nível. Em Munições Rúnicas, escolher quantidades de cada elemento da mana do Caçador ou de um aliado. A produção transforma flechas comuns conforme o livro e usa o limite do contador existente. O disparo é separado da produção. Ver src/flechas.js e src/usos.js.
- Em Equipamentos, o catálogo oferece Aljava e Flecha comum. Cada aljava guarda até 20 flechas. Sem aljava ou sem espaço, as unidades restantes vão para a bolsa. Considerado 0,5 espaço por grupo iniciado de até dez em cada recipiente, somando tipos. Nenhum preço ou peso da aljava vazia foi presumido. Ver src/app.js, src/inventario.js e src/pdf.js.
- Descanso na ficha ou sessão transforma as rúnicas restantes em comuns. Encerramento manual após 24 horas de jogo. Remoção e transferência da aljava preservam as flechas na bolsa da origem. Transferência de flecha para outro jogador envia munição comum. Ver src/sessao.js e src/entrega.js.
- Testes locais com toque em 360 px, persistência, limite por nível, estoque, uso, duração, excesso, remoção e transferência simulada. Passaram teste/flechas.py, mesa_itens.py, inventario.py, sincronizacao.py, escolhas.py, livro_1812.py e catalogo.py. Ainda sem teste em telefone físico ou contas reais. Confirmar a interpretação dos grupos incompletos e a conversão de munição comum. Sem mudanças na extensão do Owlbear.

## 2026-12-20 · Codex · main · Ficha 0.18.0 Alpha · revisão 1

- A revisão visual da tela de 360 px mostrou que o quadro de arraste tinha uma lista própria de três locais. `src/ferramentas.js` agora lê SPC tanto nesse quadro quanto em Onde guardar. Corrigidos contraste de espaços e quebra de nomes no tema claro.
- Ao restaurar uma versão anterior da ficha, preservar organização e inventários com transações posteriores. Teste ampliado em `teste/mesa_itens.py` com mudança do item entre Carroça e Corpo e restauração após enviar todas as unidades.

## 2026-12-20 · Codex · main · Ficha 0.18.0 Alpha

- Campanhas e pastas em `src/pastas.js`. Editar permite renomear ou excluir o agrupamento e mantém as fichas. Adicionar Personagem/NPC usa a seleção e o arraste de `src/inventario.js` com confirmação, inclusive entre filtros. Campanhas atribuídas pelo mestre a amigos também entram na sincronização.
- Em `src/app.js`, Equipamentos aceita locais extras por ficha, nome, capacidade e ocupação fracionada. Editar ou remover preserva os itens. A lista de locais também alimenta o PDF e a conferência de espaços.
- Entrega pela internet em `src/entrega.js` e `src/conta.js`. A pessoa escolhe mesa, jogador e quantidade existente na própria ficha. Débito e depósito formam uma transação. A pessoa que recebe escolhe uma ficha, o crédito e a retirada da caixa formam outra transação. Removidos arquivo de entrega, plugin e permissões Bluetooth. Mantido o compartilhamento das fichas.
- `src/rolagens.js`, `src/app.js` e `src/mesa.js` protegem inventários contra desfazer e edições anteriores à entrega. A caixa nova é separada para clientes antigos não apagarem pendências.
- Chromium local com toque e contas simuladas. Passaram mesa_itens.py, inventario.py, sincronizacao.py, catalogo.py, magias_amigo.py, escolhas.py e samurai.py. Pendente testar com dois aparelhos em redes diferentes e as regras reais do Firebase. Ver instruções no CLAUDE.md.

## 2026-12-19 · Codex · main · Ficha 0.17.0 Alpha · revisão 2

- Corrigida a grafia de Kiai na tabela, no texto do Samurai, índice de páginas, ajuda e usos. O identificador kiai continua igual. O contador antigo em maiúsculas é corrigido ao recalcular sem alterar saldo ou máximo. Conferir com teste/samurai.py.
- VFX das habilidades e auras ficam no Owlbear 0.31.0. A atualização da Ficha não exige refazer o vínculo.

## 2026-12-19 · Codex · main · Ficha 0.17.0 Alpha · revisão 1

- Na exportação da ficha de Samurai, o subconjunto da Montserrat de texto não continha ō. Em fontes/pdf/montserrat.ttf, o glifo U+014D combina o e mácron da própria fonte. Preserva Kettō e Sentō no Kata no PDF, inclusive ao copiar o texto.
- teste/samurai.py confere a exportação quando pdftotext está instalado.

## 2026-12-19 · Codex · main · Ficha 0.17.0 Alpha

- Samurai, página 61 do PDF enviado pelo autor. O texto dá Kettō no 3º e Kamae no Waza no 4º. A tabela do app segue o texto.
- Em Habilidades e recursos, escolha duas posturas no 4º, mais uma no 7º e outra no 10º. O nível de Samurai limita as escolhas ativas. A ficha preserva as demais em reserva.
- Usos por Descanso, escolhas e referência no Sistema em src/usos.js, src/dados.js e src/paginas.js. A extensão 0.30.0 usa os mesmos identificadores.
- Testes em Chromium com teste/samurai.py, escolhas.py, livro_tema.py e sincronizacao.py. Falta conferir em celular físico e mesa conectada.

## 2026-12-19 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.16.1 Alpha

- **Pedido do autor:** capitulares e números de página, sobretudo no Sistema, para o jogador saber onde está cada coisa no livro; e as fontes do livro, que estão no repositório almas-impuras-livro (branch `claude/upbeat-sagan-3n26cz`, `diagramacao/assets/fontes_ttf`).
- **Fontes oficiais:**
  - As fontes embutidas no PDF "Alta Qualidade" foram conferidas pelo nome interno: Crimson Pro (corpo), IM FELL English SC (seções e cabeçalho), Cinzel Bold (rótulos e número de página) e Cinzel Decorative Bold (títulos de capítulo e capitulares).
  - As TTF do repositório foram convertidas para WOFF2 com acentos estendidos (por exemplo o "ū" de Shūkaku) em `fontes/livro/`, com as licenças OFL em `fontes/livro/licencas/`.
  - As woff2 antigas (só latin) saíram. `fontes.css` e o `sw.js` foram atualizados.
  - **Runas:** `AlmasImpuras-Simbolos` (a oficial; M A R C E F L T S). A formatação `[fogo]`… usa essa fonte, e entrou `[mana]`.
- **Páginas:**
  - O novo `ferramentas/paginas_livro.py` lê o PDF e gera `src/paginas.js` (`PAG`). A página impressa é a página do PDF − 2, conferida no número em Cinzel Bold 11 pt.
  - Ele cobre 8 capítulos, 9 raças, 16 origens, 10 classes, 114 seções de classe, 34 talentos, as 61 magias, perícias, condições e as tabelas de equipamento.
  - **Como acha cada nome:**
    - primeiro o título exato da página (Meio-Orc 17, Orc 18);
    - depois títulos quebrados em até 3 pedaços (Passo + Nebuloso);
    - por último a linha sozinha no `pdftotext`, porque o pypdf não lê algumas, como "Prancha Telúrica".
  - As magias começam depois da Tabela 7–1, e "Retorno" no livro é "Quando Retorno".
  - **Na tela:** "p. N" no resumo do Sistema e do Grimório (`pgChip`), um brasão vinho com "pág. N" no cabeçalho do verbete (`pgBrasao`, em `cabLivro` e `corpoSp`) e a página ao lado de cada seção das classes.
- **Capitulares:** `.livro.lv-capit` (classes, raças, origens e introduções), em Cinzel Decorative vermelha com 3 linhas. Nos textos da ficha, um `# Título` seguido de parágrafo também ganha capitular.
- **Testes:**
  - `teste/livro_tema.py` agora confere o índice (Orc 18, Paladino 53, Prancha 97, Passo Nebuloso 96, Retorno 98, Magias 86), o "p. N", o brasão, as seções, a magia, as capitulares e as runas na fonte oficial;
  - a bateria antiga passou.
- **Pendente:** quando sair um PDF novo do livro, rodar de novo `python3 ferramentas/paginas_livro.py "<PDF>"` e depois o `build.py`.

---

## 2026-12-19 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.16.0 Alpha

- **Pedido do autor (4 partes):**
  - **Tema "Livro Oficial", agora o padrão** (o autor autorizou):
    - Bloco novo no fim do `style.css`, usando só variáveis e cores; a estrutura dos cartões e das abas não mudou.
    - Imagens tiradas do PDF "Alta Qualidade", em `livro/`: o fundo de página, a faixa vinho com festonado e a capa de couro. Elas entram no `WEB` do build e no cache do `sw.js`.
    - Fontes: Cinzel nos títulos de capítulo, IM Fell English SC nas seções e Crimson Pro no corpo. O PDF usa fontes embutidas sem nome; estas são as mais próximas e já estavam no app.
    - `--tC`/`--tD` viraram pergaminho no tema, e só os botões `.btn` são vinho, para todos os componentes escuros ficarem legíveis sem regra por regra. Campos automáticos, medalhões de atributo, categorias do Grimório e quadros de tema foram ajustados.
    - **Migração única** (`migraLivro`, `cfg.livro1`): quem estava em Padrão (Carmesim) ou sem tema passa ao Livro e vê um aviso. Quem usava outra mana continua nela, e quem voltar ao Carmesim não é trocado de novo. O mesmo vale para as preferências que chegam da conta.
    - Um script no `<head>` aplica o tema antes da abertura, para não piscar o tema escuro.
  - **Pastas e campanhas** (`src/pastas.js`):
    - `x.pasta` e `x.camp` ficam na ficha e viajam na mesclagem por personagem, com `atualizado` marcado.
    - O mestre pode pôr fichas de jogadores numa campanha (`B.campJog`, mesclada por `mesclarCampJog`).
    - Personagens e Mestre ganharam um filtro por campanha (lembrado no aparelho) e grupos por pasta que abrem e fecham.
    - A janela "Organizar" fica no menu ⋯ e no botão ▣ do cartão de NPC; ela também cria campanha e pasta novas.
  - **Formatação de texto** (`blocos`/`inline` em `config.js`; texto puro, nunca HTML do usuário):
    - runas `[fogo]` (com o ícone de mana `gi`), `#`/`##`, `__sublinhado__`, `~~riscado~~`;
    - `@Habilidade: texto`, caixa com `>` (título em `**…**`), listas `-`/`1.`, divisor `---`, e continuam o negrito, o itálico e as tabelas;
    - tutorial em Configurações › Formatação de texto, com a tabela "escreva → aparece assim" e o campo "Experimente".
  - **Abertura:** uma ficha em SVG (`.ab-ficha`) é preenchida por uma pena (nome, raça, classe e atributos) e recomeça, durante "Verificando atualizações" e "Fazendo login". Só traço, opacidade e transform; parada em `prefers-reduced-motion`. No tema Livro, sobre a capa de couro.
- **Testes:**
  - novo `teste/livro_tema.py` (tema padrão e os 3 casos de migração, já na abertura; fontes e imagens; pastas e campanhas; Organizar; toda a formatação; nada de HTML injetado; tutorial);
  - `catalogo`, `livro`, `livro_1812`, `escolhas`, `sincronizacao`, `tokens`, `inventario` e `magias_amigo` passaram;
  - capturas de tela conferidas: Ficha, Personagens, Grimório, Sistema, Amigos, Mestre, Configurações, modo sessão, dados, janelas e abertura.
- **Pendente:** o autor avaliar o tema no celular. Se quiser o Livro ainda mais fiel, dá para adicionar capitulares e números de página.

---

## 2026-12-19 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.15.1 Alpha

- **Pedido do autor:** a descrição da **Prancha Telúrica** mudou no PDF "Almas Impuras 2e - Alta Qualidade" (p. 97).
  - O texto novo foi copiado inteiro para `SP` em `src/dados.js`, agora com 5 parágrafos.
  - **O que mudou na regra:**
    - o arremesso sai da posição do conjurador;
    - em cima da prancha, o conjurador ganha deslocamento flutuante de 12 m;
    - quem está sobre ela desce quando ela se estilhaça;
    - o empurrão é na direção do arremesso, e não há empurrão no sucesso.
  - O cabeçalho não mudou: Terra, Incomum, 12 PM, 1 Ação Padrão, Pessoal e linha de 6 metros, V e S, 1 hora.
- **Notas:** a entrada 0.15.1 foi acrescentada em `NOTAS` (`compartilhar.js`). `VERSAO` subiu para 0.15.1 e `REVISAO` voltou a 0.
- **Testes:**
  - `teste/livro_1812.py` agora confere os 5 parágrafos, "a partir de sua posição" e o deslocamento flutuante;
  - `catalogo.py`, `livro.py`, `escolhas.py` e `sincronizacao.py` passaram.
- **Extensão do Owlbear 0.24.4:** o arremesso agora sai do conjurador.
- **Pendente com o autor:** o texto novo não diz mais que a prancha volta se não atingir ninguém. A extensão manteve a volta no próximo turno.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.15.0 Alpha

- **Revisão 0.15.0.1:** a prévia virou página de livro, igual à aba Sistema (pedido do autor depois da publicação da 0.15.0).

- **Pedido do autor (páginas por imagem):**
  - **Envolver Elemento I e II** completos em `SP`: Vários Elementos, 1 Ação Padrão, Toque, V e S, 1 hora; bônus de dano = dobro da categoria, no elemento da Mana Primordial. Corrigido "á distância" → "à distância".
  - Nova **Prancha Telúrica** (Terra, Incomum, 12 PM, Pessoal e linha de 6 m, 1 hora).
- **Decisão:** a imagem do Envolver Elemento II mostra "Custo 5 PM", mas a Tabela 7–1 do livro diz Incomum, 8 PM. Mantive **8 PM** e anotei a dúvida.
- **Textos formatados (pedido do autor):**
  - **causa:** os textos do livro em Origem, Informações raciais, Informações da classe e na descrição dos Talentos perdiam o negrito e o itálico (`blocosTxt` tira as marcas);
  - **correção:** `marcado`/`blocosMd` (`app.js`) convertem as marcas em `**…**` e `*…*`, as mesmas que o jogador digita, e os títulos das seções da classe vão em negrito;
  - `autoTexto` e `rtal` chamam `atualizarTextos` depois de preencher, então a prévia formatada (`.textoFormatado`, `config.js`) aparece sozinha;
  - **pedido do autor (print da aba Sistema):** a prévia (`formatar` em `config.js`) virou uma página `.livro`, igual ao Sistema:
    - linha toda em `**…**` (ou começando com `#`) vira título `h3`;
    - linhas com ` | ` viram tabela `ct`;
    - o resto vira parágrafos justificados com `b`/`i`;
    - estilos `.textoFormatado.livro` em `style.css`;
    - os títulos do livro mantêm a caixa original;
  - textos automáticos antigos (iguais ao último automático) são trocados pelo novo formatado; texto editado pelo jogador não é trocado.
- **Testes:** passaram `python3 build.py` e os oito testes de `teste/`. `livro_1812.py` confere as magias novas, as marcas e a prévia.
- **Reverter:** `git revert` deste commit e `python3 build.py`.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.14.2 Alpha

- **Pedido do autor (PDF corrigido):** Passo Nebuloso Básico passa a se chamar **Passo Nebuloso** (`SP`). `MAGANT` troca o nome antigo em `known`, `foco` e `dv.m`.
- **Livro conferido:** os cabeçalhos de Fissura II, Palma de Thenebris II e Redirecionar Ataque II já dizem Incomum.
- **Pendências no livro:**
  - o verbete de Passo Nebuloso diz "Trevas, Incomum", mas a Tabela 7–1 diz Comum, 5 PM; no app ficou Comum, aguardando o autor;
  - a tabela ainda tem uma linha só de Redirecionar Ataque;
  - Fissura I está com "comum" minúsculo.
- **Testes:** passaram `python3 build.py`, `teste/livro.py`, `teste/livro_1812.py` e `teste/catalogo.py`.
- **Reverter:** `git revert` deste commit.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.14.1 Alpha

- **Pedido do autor:** novo PDF "Alta Qualidade" com os custos que estavam em dúvida.
  - Tabela 7–1 e verbete: **Fissura II Incomum, 9 PM** (`SP` em `src/dados.js`).
  - Palma de Thenebris II continua Incomum, 12 PM (a tabela agora confirma).
  - Redirecionar Ataque II não está na tabela; o verbete diz 12 PM, e fica Incomum, 12 PM, como pedido antes.
  - Envolver Elemento continua só na tabela, sem verbete.
- **Testes:** passaram `python3 build.py`, `teste/livro.py`, `teste/livro_1812.py` e `teste/catalogo.py`.
- **Reverter:** `git revert` deste commit.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.14.0 Alpha

- **Fonte:** o autor enviou o "Almas Impuras 2e - Alta Qualidade.pdf" de 18/12 (112 p.). Comparei cada texto de `src/dados.js` com o PDF anterior (17/12) e com o novo, para achar só o que mudou. Os textos foram tirados do PDF. Ainda não existe Word novo no repositório do livro: quando a entrega `.docx` for atualizada, os dados podem ser regerados por ela.
- **Magias (`SP`, 60):**
  - Fissura → **Fissura I** ("na área durante a conjuração"); a troca automática do nome antigo é `MAGANT` em `app.js`;
  - **Fissura II**: Terra, Comum, 6 PM, linha de 9 m ou cone de 4,5 m, como o livro diz;
  - **Lufada de Vento**: Ar, Comum, 8 PM;
  - **Envolver Elemento I e II**: Vários Elementos, Comum 5 PM e Incomum 8 PM. Estão só na Tabela de magias do livro, sem verbete, então entraram com o texto "verbete ainda não está no livro". Pendente com o autor.
- **Grimório:** `variosEl()` (`app.js`) faz magias de Vários Elementos ou Variável (Envolver Elemento, Invocar Espírito da Natureza I) aparecerem em todos os filtros de elemento.
- **Caçador (`CLS`):**
  - Foco de Caça: CD com o nível inteiro;
  - Armadilheiro reescrito (quatro armadilhas, Dado de Armadilha);
  - Guardião do Refúgio sem terreno difícil;
  - Flechas Rúnicas → **Munições Rúnicas** (mana de um aliado);
  - **Exímio Explorador** novo (4º nível, tabela de terrenos);
  - a linha da tabela do nível 1–3 ficou como no livro.
- **Caçador (`usos.js`):**
  - contador `armadilhas` (2, +1 no 4º, 7º e 10º);
  - `flechas-runicas` com o nome curto "Munições" (renomeia os contadores antigos pelo id);
  - linhas com CD/Dado de Armadilha e Guardião novo;
  - **seleção dos terrenos** do Exímio Explorador em `S.terrenos`: quantidade = mod. de SAB, mínimo 1, como o Foco (pedido do autor).
- **Paladino:**
  - Tharion: Perícias (+1 em Avaliação de rochas e minerais e em Conhecimento (natureza); +1 no 4º, 7º e 10º) e **Casco Inabalável** (3º);
  - seção **Indulgência e Julgamento** (4º);
  - contador `julgamento` (1 por descanso);
  - aviso do Casco e do bônus em `usos.js`.
- **Discípulo de Gaia:** Fluxo Elemental no texto e em `CSK`.
- **Bônus de perícia automáticos (`app.js`: `BONUS_PER`, `bonusPer`, `skAutoSync` no `upd`):**
  - raça, origem e Tharion somam em Outros (`so<i>`);
  - `S.skAuto` guarda o que foi somado, então trocar de escolha tira o antigo e o que foi escrito à mão fica;
  - Profissão (soldado) usa a vaga de Profissão e escreve "soldado";
  - fichas existentes só ganham a base (nada muda até trocarem raça, origem ou nível);
  - bônus condicionais (Anão em Avaliação de metais, Elfo em Conhecimento arcano de itens) ficaram só no texto.
- **Formato:** campos novos opcionais `S.skAuto` e `S.terrenos`. Contadores novos em `ss.cont` (`armadilhas`, `julgamento`). A extensão do Owlbear 0.23.0 lê os nomes novos.
- **Testes:** novo `teste/livro_1812.py`; `livro.py` e `catalogo.py` com 60 magias. Passaram `python3 build.py` e os oito testes.
- **Decisões e dúvidas:**
  - o livro novo põe Palma de Thenebris II como "Comum 8 PM" e Redirecionar Ataque II como "Comum 12 PM", diferente do pedido de antes (Incomum, 12 PM), que mantive;
  - Fissura II no livro também é "Comum 6 PM";
  - o livro chama de "Exímio **Explorador**" (o pedido dizia Exímio Caçador);
  - Envolver Elemento sem verbete.
- **Não verificado:** aparelho real.
- **Reverter:** `git revert` deste commit e `python3 build.py`.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.13.1 Alpha

- **Pedido do autor:** ao ver a ficha de um amigo, as magias criadas por ele não apareciam no Grimório e o Foco Elemental não as contava. A ficha compartilhada levava só os nomes, e o Grimório procura em `[...SP,...B.custom]`, ou seja, só nas magias criadas por quem está vendo.
- **`src/app.js`:**
  - `magCriadasDe(x)` reúne as magias criadas que a ficha usa (conhecidas, `foco`, `dv.m`), tiradas de `B.custom` e do `x.mc` que já veio;
  - `magTodas()` = livro + `B.custom` + `S.mc` da ficha aberta (marcadas `amigo:1`; no Grimório aparecem como "criada pelo amigo");
  - todas as listas que mostram ou contam magias passaram a usar `magTodas()`: Grimório, `focoM`, `conheceCat`, contagem de conhecidas, `encheSp`, `sessao.js`, `usos.js` (Magia Divina), `pdf.js` e `Magia.lancar` em `mestre.js`;
  - as checagens de nome repetido ao criar ou importar continuam só com as minhas.
- **Envio:** `fichaVer` (`amigos.js`) e `fichaPublica` (`mesa.js`, NPC da mesa) mandam `mc`. Ninguém ganha a magia no próprio Grimório: ela só aparece na ficha do amigo enquanto é vista.
- **Formato:** campo novo e opcional `mc` só na cópia enviada aos amigos e às mesas. A extensão do Owlbear lê a ficha da própria conta (sem `mc`) e não é afetada.
- **Testes:** novo `teste/magias_amigo.py`; passaram `python3 build.py` e os sete testes de `teste/`.
- **Não verificado:** dois aparelhos reais. Quem envia também precisa estar na 0.13.1: fichas que chegaram antes continuam sem as magias até o amigo editar a ficha (o reenvio é automático 8 s depois de cada edição).
- **Reverter:** `git revert` deste commit e `python3 build.py`.

---

## 2026-12-18 · Claude (Opus, sessão claude.ai/code) · main · Ficha 0.13.0 Alpha

- **Pedido do autor:** com as páginas novas enviadas por imagem, Palma de Thenebris virou Palma de Thenebris I e Redirecionar Ataque virou Redirecionar Ataque I.
  - Em `src/dados.js`, a área da Palma I mudou de cubo de 3 m para círculo de 1,5 m de raio. O texto de Redirecionar Ataque I ganhou o parêntese que faltava em "(o que for menor)".
  - Entraram Palma de Thenebris II e Redirecionar Ataque II, com o texto das imagens: "funciona como … I, exceto que…".
- **Decisão:** as imagens das versões II mostravam "Comum" (a Palma II também com 8 PM), mas o pedido escrito dizia Incomum e 12 PM para as duas. Usei o pedido escrito, que segue o padrão de Taqat Thenebris II e Transmutação Bestial II. Se o livro final disser outra coisa, basta trocar `c`/`p` nas duas entradas de `SP` e no `efeitos.js` da extensão.
- **Compatibilidade:** em `src/app.js`, `MAGANT`/`magNova`/`magNomes` antes de `arruma`. Fichas salvas, recebidas de amigos ou mesas, importadas e da nuvem trocam o nome antigo pelo novo em:
  - `known`;
  - `foco`;
  - `dv.m`;
  - `ss.mag[].n`.

  O `atualizado` não muda, então a ficha só é regravada na próxima edição. A extensão do Owlbear 0.19.0 aceita os dois nomes.
- `teste/livro.py` e `teste/catalogo.py` agora contam 56 magias e conferem os nomes, a área, o custo das versões II e a troca dos nomes antigos. Notas 0.13.0 em `src/compartilhar.js`.
- **Testes:** passaram `python3 build.py` e os seis testes de `teste/`. Para rodar aqui foi preciso `pip install playwright` e o link `/usr/bin/chromium` → `/opt/pw-browsers/chromium`.
- **Como testar no celular:** Grimório → buscar "Palma" e "Redirecionar" (quatro magias). Uma ficha que conhecia a Palma antiga continua com a estrela marcada na Palma I.
- **Não verificado:** aparelho físico e mesclagem com um aparelho ainda na 0.12.0. Esse aparelho grava o nome antigo e a troca acontece de novo ao chegar.
- **Reverter:** `git revert` deste commit e `python3 build.py`. As fichas já gravadas com o nome novo continuam legíveis, mas a magia não aparece marcada até o nome voltar.
- **Pendência:** a etapa de interface pedida é só na extensão do Owlbear (o autor pediu para não mexer no APP).

---

## 2026-12-17 · Codex · main · Ficha 0.12.0 Alpha

- Poções menores de Vida e Mana ocupam 0,5 espaço. O título expandido compartilha a regra de talentos. Em src/equip.js, app.js e entrega.js, corrigirPocao reconhece o valor anterior apenas com nome, descrição e custo originais ao carregar ou receber itens.
- Em src/inventario.js, app.js e style.css, Equipamentos, Armas e Armaduras usam o mesmo catálogo com filtros, toque, seleção múltipla, arraste com contagem e inclusão em um único salvamento. O envio offline continua individual. Notas, LEIA-ME e arquivos gerados atualizados.
- Passaram python3 build.py e os seis testes em teste/. inventario.py confere toque em 360 px, grupo entre categorias, soltar fora, armas, proteções, migração e estilo calculado dos títulos. Pendente aparelho físico. Reverter este commit restaura o catálogo anterior.


## 2026-12-17 · Codex · main · Ficha 0.11.0 Alpha

- `src/inventario.js`, `src/equip.js`, `src/app.js`, `src/index.html` e `src/style.css` reúnem armas, escudos, armaduras, poções, itens das mesas e itens avulsos da ficha em Equipamentos. Busca, categorias, toque, alça para arrastar e linha em branco. Armas e proteções vão para suas listas próprias. O app não tinha uma tabela de itens mundanos. Reaproveitamos os avulsos existentes sem atribuir valores novos.
- Sistema › Poções usa as duas entradas fornecidas pelo autor. A descrição e o custo acompanham a linha de equipamento nos campos opcionais d e k. Sem automação de consumo. O catálogo e o envio compartilham as mesmas entradas.
- `src/entrega.js` aceita um item por arquivo ou Bluetooth. O formato item-almas-impuras v1 inclui só tipo e campos permitidos do item. Cópia sem remover da origem e com aceite na ficha atual. No Android, `ItensBluetooth.java`, `MainActivity.java` e manifesto implementam RFCOMM autenticado entre aparelhos pareados, por até 60 segundos. O site e o Windows usam arquivo. Instruções no LEIA-ME, notas e build atualizados.
- Passaram python3 build.py e os testes de catálogo, escolhas, livro, sincronização, tokens e inventário. `teste/inventario.py` cobre toque, arraste, arquivo e a ponte Bluetooth simulada. A compilação Android passou no GitHub. O teste adicional cobre arraste pelo mouse e novo toque depois da rolagem. Pendente validar a conexão real com dois celulares Android. Reverter o commit recupera o fluxo anterior.

## 2026-12-17 · Codex · codex/sincronizacao-ca-barras · Ficha 0.10.5 Alpha

- src/conta.js serializa os envios e usa transação do Firestore para repetir a leitura em caso de conflito com o Owlbear. Ignora leituras do cache. A referência de combate ai-sinc:<uid> fica no aparelho, separada por conta, sem mudança de formato dos backups ou do documento remoto.
- src/app.js compara CA, PV, PV temporários, PM, máximos, condições e contadores com a última referência. Alterações independentes nas barras são combinadas. No mesmo campo ou sem referência vale a ficha mais recente. A sessão aberta acompanha a conta. Quando só os valores vitais mudam, a tela da ficha atualiza os campos sem remontar todas as seções.
- Notas em src/compartilhar.js e versão em build.py. Regenerados index.html, versao.json e sw.js. Usar com Owlbear 0.11.5 para receber alterações de CA da mesa.
- Passaram python3 build.py e os cinco testes de teste/ no Chromium, incluindo sincronizacao.py com Firebase simulado (repetição da transação, PM zero, CA na sessão e dois contadores). Pendente conferir com conta e sala reais no celular. Reverter o commit restaura a versão anterior sem migração.

## 2026-12-17 · Ficha 0.10.4 — escolhas por nível de classe

- src/usos.js usa o catálogo CLS e SYS.t.e do livro Alta Qualidade. Na ficha, em Habilidades e recursos, cada classe tem lista, descrição, vagas e próximo nível. Campos no próprio personagem, também enviados no JSON, link e sincronização da conta. A ordem de escolha define o que permanece ativo se baixar o nível. As demais escolhas ficam em reserva.
- focosCaca é separado de foco (magias do Foco Elemental). Caçador recebe 2 escolhas no 1º e +1 no 4º, 7º e 10º. dobras mantém o campo anterior e lê também nomes sem prefixo. Elementar recebe 2 no 4º, +1 no 7º e 10º. Dados crescem no 6º, 8º e 10º. Alterar o total de usos não libera escolhas.
- segredosGaia contém uma entrada por escolha nos níveis 1, 4, 7 e 10. Só há descrições do Círculo I. Perfumado aceita repetição e dá 2 usos mais 1 por repetição. Espinhoso e Frutífero têm contadores próprios. Sem o campo, fichas antigas preservam as escolhas manuais da extensão. marciais contém os talentos extras de Guerreiro nos mesmos níveis e aparece também no cartão Talentos, sem remover ou alterar talentos comuns. Pré-requisitos conferidos na mesa.
- src/pdf.js e src/sessao.js exibem as escolhas ativas. Testes móveis em teste/escolhas.py e teste/livro.py, incluindo multiclasse, reserva, persistência e PDF. Extensão compatível 0.11.3.

## 2026-12-17 · Ficha 0.10.3

Sistema → Armas e Armaduras. Títulos menores nos verbetes e tabelas 5–3 e 5–4 recolhíveis com as categorias do livro, busca compartilhada, cabeçalho e nome fixos na rolagem. A tabela usa os mesmos 43 registros de armas e 15 de armaduras e escudos dos cartões. Teste móvel em teste/catalogo.py.

## 2026-12-17 · Codex · main · 0.10.2 Alpha

- Referência visual do autor, Aprimorar Inteligência. src/app.js, corpoSp usa uma folha própria com título IM Fell English SC, elemento e raridade em itálico, rótulos vermelhos em negrito e valores na mesma linha. Dois filetes dourados separam título, dados e descrição. Campos extras de Explosão Ígnea e descrições próprias preservados.
- src/style.css limita a redução de títulos às páginas de Origens, Talentos e Grimório. As outras seções mantêm os tamanhos anteriores. Sem alteração de regras ou dados salvos.
- teste/catalogo.py verifica os valores da magia da referência, títulos, larguras 320/360/390/800, busca, inclusão de arma e estrela no Chromium. Para reverter, desfazer o commit e publicar uma nova versão com build.py.

## 2026-12-17 · Codex · main · 0.10.1 Alpha

- Pedido nos dois vídeos de celular. Sistema → Talentos, Armas, Armaduras e Grimório usam o mesmo medalhão e o pergaminho das Origens. A introdução de Talentos recebeu o título que faltava.
- src/app.js centraliza inicialLivro e cabLivro. Cada equipamento abre sua própria página, com explicações de PROPS quando disponíveis. Busca sem acentos preserva os índices originais de cada grupo e restaura os grupos abertos. O botão ＋ continua disponível com o item fechado. O Grimório mantém o carregamento sob demanda e os atalhos de magia conhecida, Foco e Magia Divina.
- src/style.css restringe o novo estilo às consultas. Nenhuma mudança nos dados, regras ou sincronização. teste/catalogo.py usa Chromium em 320, 360, 390 e 800 px e verifica os resumos, as páginas, a busca, a inclusão de Adaga e a estrela. Para voltar ao visual anterior, reverter o commit e gerar uma nova versão com build.py.

## 2026-12-17 · Codex · main · 0.10.0 Alpha

- Fonte: Almas Impuras 2e - Alta Qualidade.pdf, 112 páginas, enviado pelo autor. Comparação por colunas com src/dados.js. 54 magias, 34 talentos. Entraram Fissura, Passos Leves e Sede Carmesim. Lâmina de Sangue saiu do grimório oficial. Mantidos registros pessoais e dados históricos. Custos e descrições revistos, incluindo Flecha de Sangue, Flecha Gélida, Chão Escorregadio, Estouro Gélido, Explosão Distorcida. Descanso substitui a terminologia antiga.
- Caçador e Elementar seguem os níveis das descrições (as tabelas impressas ainda têm lacunas). src/usos.js, S.ss.cont: presa, flechas-runicas e dobras. S.dobras contém as escolhas do jogador. S.ss.fimPresa é o sinal para a extensão remover a marca sem devolver usos. Guardião do Refúgio é passivo. A ficha não joga dados nem cobra os custos das dobras automaticamente.
- src/config.js, app.js, style.css: prévia em texto seguro sob as caixas da ficha, preferência e explicação em Configurações. Texto original preservado. build.py e notas atualizados. Testes locais em teste/livro.py, Chromium 360px, sem conta de produção. Reverter commit para voltar à 0.9.9, preservando backups dos campos novos.

## 2026-12-17 · Codex · main · 0.9.9 Alpha

- src/token.js. Classes tem as dez opções de CLS, com insígnias vetoriais animadas e selo sugerido conforme a escolha. Paladino · Divindades tem Aqua, Ignis, Tharion, Thenebris, Tonitrus e Tyfã com as armas favoritas da seção Divindades Maiores. Acrescentados Gaia e Deus da Luz com símbolos artísticos, sem atribuir novas regras ou nome próprio. O PNG usa o instante zero da camada externa. WebM e WebP usam o ciclo de três segundos.
- Ao abrir a categoria, sugere a primeira classe reconhecida em S.cls ou a primeira divindade reconhecida em S.dv.d, depois S.f.div e mana. É possível escolher outra moldura e editar ou ocultar o selo. Sem escrita na ficha, sem mudança de contrato com Owlbear, sem alteração em tokens exportados.
- build.py, notas, CLAUDE.md, index.html, sw.js, versao.json. teste/tokens.py cobre 46 estilos em duas resoluções, incluindo os emblemas divinos. Chromium a 360 px, troca das 18 opções por toque, seleção de Samurai e Tyfã, download WebM do Deus da Luz e prévias de 72 quadros. Sem teste em sala real. Reverter o commit para retornar à 0.9.8.

## 2026-12-17 · Codex · main · 0.9.8 Alpha

- A pedido do dono, src/token.js volta à geometria de 0.9.6 (R1 156, R2 198, selo, ornamentos e efeitos em escala original). Preservados DPI e grade da imagem inteira. A 0.9.7 reduzia o espaço das animações. Sem mudanças em fichas, contas ou imagens já exportadas.
- Família Arcanas com seis estilos vetoriais, em PNG e animações. Eclipse lunar, Aurora, Coroa de gelo, Chuva de cometas, Lâminas espectrais e Pacto de sangue. arcana usa o instante zero no PNG. O retrato permanece em primeiro plano. Reflexo sequencial nas gemas, descargas com transição de intensidade, brasas nos chifres, partículas somem antes da borda. Prévia para quando o canvas é removido.
- build.py, notas, CLAUDE.md, index.html, sw.js e versao.json atualizados. teste/tokens.py adaptado à geometria restaurada e às 28 molduras, 560 quadros em Chromium. PNG, WebM e WebP de Eletricidade gerados e abertos. Amostra dos seis estilos em 72 quadros. Ainda sem validação física no Owlbear. Reverter o commit para voltar à 0.9.7.

## 2026-12-17 · Codex · main · 0.9.7 Alpha

- src/token.js. Aro com filete passou de 406 para 466 unidades em 512. Retrato e moldura maiores na prévia, PNG e quadros WebM/WebP. Compensação do raio ao reduzir o espaço dos enfeites, chifres nos cantos e selo mais para dentro. Mesma grade 1×1/2×2/3×3 e mesmo DPI do arquivo completo. Nada muda nos dados de personagem ou nos arquivos já importados.
- build.py, notas em src/compartilhar.js, CLAUDE.md, index.html, sw.js e versao.json atualizados. python3 teste/tokens.py confere o centro preenchido e as bordas em 220 quadros de 22 estilos nas duas resoluções. Comparação visual de Eletricidade, Demônio e Luz no Chromium. Falta validar em sala real. Gerar novamente e substituir a imagem no Owlbear para aproveitar a mudança.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.6, publicado no `main`
- Pedido do dono: barras (com cor) e contadores no cartão de vida, como na extensão; o cartão virou "Vida, Mana, Defesa e Outros" (nome trocado em `app.js`, `ajudas.js`, `config.js`, `pdf.js`). `outros()` em `src/usos.js` desenha `#outx`: itens de `S.ss.cont` sem `hab` (`{n,v,max,cor}`; max > 0 = barra), nome e cor editáveis, ＋ Barra / ＋ Contador. Habilidades e recursos mostra só os usos de classe. Extensão 0.9.2 usa a cor e tira do token o que sai do app.
- Pedido do dono: o mestre da mesa pode mexer na ficha do jogador, se o jogador deixar. `S.vme` (botão "✎ Deixar o mestre mexer" em `visUI`, só com uma mesa 🎲 marcada). O mestre abre pela aba Mestre (`jogadores()` leva `cod`, `fid`, `mesas`): `verFicha(f, de, {cod,fid,mid})` destrava a ficha; `save()` com `VER.ed` chama `editaMestre` (1,5 s depois) e manda `{t:'mesa', op:'edita', mid, fid, f}`. O jogador (`mesa.js`) só aplica se `x.vme` e a mesa está em `x.vism`; mantém id, datas, quem vê, foto e npc. Teste simulado: aplica com permissão, recusa sem.
- Pedido do dono (desempenho ao trocar de aba, abrir e fechar): abas já vistas ficam montadas (`section.vista`, `content-visibility:hidden`); Grimório só refaz a lista se algo mudou (`lstSe`) e monta o texto da magia ao abrir (`corpoSp`, `encheSp`); Sistema montado num momento ocioso; cartões fora da tela com `content-visibility:auto`; abrir/fechar cartões anima só o conteúdo (transform/opacity, `config.js`), sem animar a altura (recalculava a página a cada quadro). Medido com a CPU 6× mais lenta: voltar a uma aba caiu de 80–200 ms para 17–33 ms por quadro.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.5, publicado no `main`
- Pedido do dono: `src/usos.js` (novo, `window.Usos`), cartão "Habilidades e recursos" (`#usox`) depois de Classes e níveis. Habilidades de classe e talentos com usos entram sozinhas em `S.ss.cont` (`{n,v,max,hab}`, mesma lista do modo sessão) com o máximo pelo nível e pelos modificadores; mudar o máximo à mão deixa fixo (`mf`). Barras e contadores do jogador na mesma lista. Botão Descanso: devolve tudo (o sistema não tem Descanso Longo; a Resiliência volta até a metade, pelo texto dela).
- Paladino: `S.dv = {d: deuses (do livro ou escritos), m: magias divinas (uma por categoria), g: a gratuita no nível atual}`; ✠ no Grimório (`data-md`, só Paladino 2+), parecido com o ◈ do Foco.
- Os nomes dos contadores (`Foco`, `Resiliência`, `Divina`, `Magia div.`, `KIAI`, `Kata`…) são os da `src/habilidades.js` da extensão do Owlbear (0.9.1), que os lê pelo nome com `hab`: não mudar sem mudar lá.
- Arquivos: `src/usos.js`, `src/app.js` (cartão, `Usos.r()` no `upd`, ✠ no Grimório), `src/style.css`, `build.py`, notas.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.4 (totais para a extensão do Owlbear), publicado no `main`
- `src/app.js`: `totSync()` no fim do `upd()` guarda `S.tot = {sv:{fo,re,vo} (totais das salvaguardas), md (modificadores), ini, conc (Estabilidade Arcana do Elementar: +2 no 2º, +1 no 4º, 7º, 10º), arm:[{n, a ataque (o digitado ou o automático), d dano}]}`; grava no aparelho só quando muda (vai para a nuvem na próxima edição). A extensão 0.7.7 usa para rolar salvaguardas, ataques e dano pelo menu do token e no teste de concentração.
- Notas 0.9.4. Teste: Elementar 4 com CON 14, FOR 16 e uma Espada Longa 1d8+3 → `tot` = Fort +3, Ref +2, Von +4, conc +3, Espada +5.
- Pendente: o dono confirmar a regra da CD de concentração (a extensão usa 10 ou metade do dano).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.3 (ao vivo com a extensão do Owlbear), publicado no `main`
- `src/conta.js`: com conta, ouve `users/{uid}` (`onSnapshot`, `ouveDoc`) e mescla na hora o campo `ficha` gravado em outro lugar (extensão do Owlbear 0.7.0 ou outro aparelho). Pula o eco do próprio envio (`ultimoEnvio`) e espera quando há envio marcado (`timer`).
- A extensão (Etapa 5) lê o código de compartilhar/.json e, pela conta (Firebase REST), grava PV, PM, PV temporários, `ss.cond` e `ss.cont` do personagem vinculado, com `atualizado` novo (a `mesclar` aceita). Não mexe em outros personagens nem em outros campos.
- Notas 0.9.3. Pendências: o dono testar com a conta real; a pendência antiga das magias com área na extensão já estava feita.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · pendências respondidas
- O dono confirmou: BBA da Média no 9º nível é +6/+2 (o app já mostra assim) e a classe se chama Assassino (o app já usa). Nada a mudar. Falta só o código do erro do Firebase Blaze.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.2 (livro final), publicado no `main`
- Fonte: Word de entrega do livro (`almasimpurasofc/almas-impuras-livro`, branch `claude/upbeat-sagan-3n26cz`, commit e5e9a58, `diagramacao/saida/entrega/Almas_Impuras_2e.docx`), lido com negrito/itálico e tabelas.
- `src/dados.js` regerado: `SP` 52 magias (14 novas; Invocar Espírito da Natureza I com as bestas novas, Redirecionar Ataque, Transmutação Bestial I/II, "Salvaguarda de Ref./Fort." etc.); `SYS.t` talentos (categoria Classe; Agarrar Aprimorado, Ataque Poderoso, Égide, Serviçal Divino; "Proficiência com Armaduras Leve" com o nome do livro);
  `CLS` textos novos (sem Bônus de Proficiência; Papel no Grupo na abertura; tabela com as características; sem `m` por classe); `SYS.r`/`SYS.o` com os textos novos (raças com `d` = descrição) — concordância que o APP já tinha certa foi mantida (`FIX`);
  novos `CLI` (introdução do capítulo de Classes), `MCON` (Tabela 3–3, magias conhecidas por nível de personagem) e `MADI` (Magias Adicionais do Elementar). Mantido "Bênção de Aqua" (o livro escreve "Benção") e "10 minutos" em Transmutação Bestial II; tirada a frase solta "Aqui estão as descrições para os outros atributos…" (sobra de IA no livro, antes de Aprimorar Carisma).
- Conferidos e iguais ao livro: BBA/salvaguardas das tabelas, graduações, atributo de conjuração, perícias de classe, PV/PM do 1º nível, armas, armaduras, condições.
- `app.js`: `magQt`/`magPode` (quantas magias o livro dá, no cartão Magias); Foco Elemental pela regra nova (`conheceCat`: conhecer ao menos uma magia da categoria; `focoMsg`); Sistema › Classes com a Introdução (`INT(CLI)`, `INT` subiu para o começo de `montarSistema`); raças mostram `d`; tirada a frase "Sem proficiência, não soma o bônus de proficiência".
  `npcgen.js`: magias do NPC pela Tabela 3–3 + `MADI`.
- Bug relatado pelo dono: ★/◈ no título da magia abriam a descrição (a animação dos `<details>` em `config.js` abria em qualquer clique no `summary`; agora ignora botões/campos) e, com "Só as conhecidas" ligado, a lista não se atualizava (`lstFica` em `app.js`).
- Pendências: a extensão do Owlbear (`areas.js`) ainda não tem as magias novas com área (Explosão Distorcida, Taqat Thenebris I/II…).

## 2026-12-15 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.1.1 (REVISAO 1), publicado no `main`
- `ORD` em `atributos.js` conferido pelo dono: Assassino DES, INT, FOR, CON, SAB, CAR; Escudeiro CON, FOR, CAR, DES, SAB, INT; Samurai DES, SAB, CON, FOR, INT, CAR (as outras classes estavam certas).

## 2026-12-15 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.1, publicado no `main`
- **Valores de atributo** (dono, com a página do Passo 3 do livro): `src/atributos.js` (`Atrib`). Compra de Pontos de 27 (padrão; `CUSTO` 8→0 … 15→9), Conjunto Padrão
  e Geração Aleatória (4d6, os três maiores), os dois com o aviso "só com a permissão do mestre". Base + bônus da raça (texto do livro; "à sua escolha" = rádio +2). `S.pa` guarda a distribuição.
  Botão `#atgen` no cartão Atributos; abre sozinho ao criar personagem (opção `atrib` em Ajudas da ficha).
- `Atrib.melhor(m, classes, raça, valores)`: testa todas as compras de exatamente 27 pontos (ou as permutações do conjunto/rolagem) e escolhe a de maior nota pelos pesos `ORD` da(s) classe(s)
  (multiclasse pesa pelo nível). Usada em "Sugerir pela classe", no NPC aleatório (agora com método e segunda classe) e no "Distribuir" do Novo NPC.
- A tabela "Conjunto Padrão por Classe" citada na página não está no livro do Drive (PDF nem .docx): a ordem por classe é `ORD` (conferida pelo dono na 0.9.1.1).

## 2026-12-15 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.0, publicado no `main` (inclui a 0.6.2)
- Lista de sugestões aprovada pelo dono (itens 1–12), com opção de desligar em Configurações › Ajudas da ficha (`AJ` e `Config.aj(k)` em `config.js`, `cfg.aj`, evento `ficha:aj`).
- **`src/ajudas.js`** (novo): dado some ao rolar (`body.rolando`); duas colunas em tela larga (`html.larga`, `.fcol` dentro de `#fh`, ordem original volta no estreito);
  resumo fixo `#resumo` (PV/PM, CA, Inic., Desl., menu ☰ `#rsmenu`); atalhos `#ajbar` (seções, abrir/fechar tudo, "Conferir ficha" com contador `#ajcn`); barras `.vbar`;
  conferência `pontos()`/`conferir()` (sem a pendência de magias conhecidas, a pedido do dono); `html.sem-cores` desliga as cores do Grimório. Cartões da ficha têm `data-i` (ordem original).
- **Personagens** (`rp` em `app.js`): foto 64 px, PV/PM/CA com mini barras, ações no menu ⋯ (`data-pm`, `pmenu`).
- **Sistema no estilo do livro** (pf1 "Grimório Clássico" do repositório Almas-Impuras-Livro): `details.sis` com ícone (`Token.ICONE`), resumo e busca (`#sq0..2`);
  conteúdo em `.livro` (pergaminho, `.lv-*`); fontes do livro em `fontes/livro/` (OFL) no `fontes.css`.
- **Grimório**: borda pela cor do elemento (`ECOR`, `--ec`) e categoria colorida (`.cat-*`).
- **Mesa** (`mesa.js`): ops `teste` (mestre→jogador: `{tid,tipo,tn,cd,sec}`), `resultado` e `presenca` (jogador→mestre); `m.testes`, `m.seg` (dados secretos do mestre), `m.jog[cód].pres`;
  rótulos de rolagem "Teste: …" e "Em segredo". Textos no runner (`caixa.js`). Atenção: `data-d` é usado pelo clique global de `app.js` (botões +/−); os dados secretos usam `data-sd`.
- **NPC aleatório** (`src/npcgen.js`, botão `#meAle` no Mestre): `NpcGen.gera({raca,cls,nv,nome})` = 4d6 na ordem da classe (`ORD`) + bônus da raça (texto do livro; "à sua escolha" vai no principal),
  PV/PM do texto da classe (1º nível cheio, depois a média), kit `KIT` por classe (`linhaDoLivro`), CA da armadura + escudo, magias pela tabela `c.m`, perícias de classe. Nomes por sílabas (`NOMES`) + link
  para fantasynamegenerators.com por raça (`LINK`; não deu para conferir os endereços daqui).
- 0.6.2 (não tinha sido publicada): token da ficha de outra pessoa (`#vertk`, `#tkbtn` ativo em `verFicha`).
- Pendências com o dono: +6/+3 (livro) × +6/+2 (regra dos −4) no 9º nível Média; "Ladino" × Assassino; Firebase Blaze ("Não foi possível concluir", falta o código do erro).

## 2026-12-15 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.6.1, publicado no `main`
- **BBA fracionado por classe** (dono, com a tabela Boa/Média/Baixa): `csum` em `app.js` soma nível × 1 / 0,75 / 0,5 por classe (`CB`, `BQ`) e arredonda no fim.
  Classe única dá o mesmo da tabela do livro; muda só a multiclasse. `Outra` ganhou o seletor `pb`. Card "Progressão do BBA" em Sistema (`#sp0`).
- A confirmar com o dono: a tabela do livro (e a imagem) diz +6/+3 no 9º nível da Média; pela regra dos −4 seria +6/+2 (o app mostra +6/+2 no resumo e no card).
  A imagem diz "Ladino" na Média; no app essa classe é o Assassino.

## 2026-12-14 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.6.0, publicado no `main`
- **Login na abertura** (dono): depois de "Verificando atualizações", "Fazendo login" (`abertura.js` `login()`, `Conta.pronto`/`Conta.ligada` em `conta.js`);
  sem conta, tela de entrar/criar conta/esqueci a senha + "Entrar como convidado" (opção "Não perguntar de novo", `ficha:convidado`). Estilos `.ab-login` etc.
- **Mesa** (`src/mesa.js`, novo; cartão "Mesas" na aba Mestre): mestre cria mesa, convida amigos; cena com imagem, mural de avisos, próxima sessão/local,
  NPCs, itens, magias e habilidades compartilhados (jogador guarda na ficha), presentes (PO/item), conversa com dados rápidos e rolagens da ficha, combate
  compartilhado (`B.mestre.ini`). Dados `B.mesas`, `B.mesasJ`, `B.mesasX` (na nuvem, `mesclarMesas`). Ver CLAUDE.md › Mesa.
- **Quem vê a ficha** (`amigos.js`, `app.js`): chips Ninguém / Todos / amigos / mestre de mesa (`visp`, `vism`); quem perde acesso recebe `fichaoff`.
- **Nome** muda para todos (`{t:'nome'}`). Pedido de amizade já funcionava com o outro fora do ar (caixa no Firestore); agora também notifica.
- **Notificações**: categorias em Amigos (pedidos, mensagens, fichas, convites, mural, conversa, vez, presentes, mesa, lembrete). Android com app fechado:
  `@capacitor/background-runner@3` + `@capacitor/local-notifications@8` (`app/android/runners/caixa.js`, `capacitor.config.json`, flatDir no
  `app/build.gradle`, permissões no manifesto, `ic_stat_ficha.xml`). Site/Windows avisam só com a página aberta/em segundo plano.
- **Bug**: `diario`, `prefs`, `mesas…` não entravam no `get` do `Conta.bind` (diário e preferências nunca subiam para a nuvem). Corrigido.
- Testes (Firebase falso, 3 contas): 19 conferências da mesa/amigos + os antigos, sem erros.
- Pendências: conferir num Android de verdade (runner a cada ~15 min; otimização de bateria pode atrasar); a leitura REST da caixa usa as mesmas regras
  do Firestore (dono lê) — confirmar no aparelho; o refresh token fica guardado no armazenamento do runner (só no aparelho).

## 2026-12-14 · Claude · branch `claude/affectionate-thompson-k7owh8`, publicado no `main` · 0.5.6
- **Graduações, "a INT que você tinha ou recebeu naquele nível"** (dono): `c.gu` marca o último nível ganho da ficha (um só, posto pelo `gdSync`
  quando um nível novo aparece). O livro (dados) só traz o aumento racial, sem os níveis de aumento de atributo, então mudar a INT (`change`, `gdFixa`)
  abre a pergunta "Recebi no <classe> Nº nível" (grava em `c.gi[c.gu]`) ou "Só para os próximos níveis" (não muda nada). Não pergunta quando o
  modificador não muda, nem quando preenche níveis vazios. Fichas antigas: o marcador cai no último nível da última classe.
  Se o dono disser em quais níveis vem o aumento de atributo, dá para decidir sozinho em vez de perguntar.

## 2026-12-14 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.5.5 (número pedido pelo dono; não existe 0.5.4), publicado no `main`
- **Dados das magias** (`dados.js`): Armadura de Terra (7 PM), Espírito da Sorte e Névoa Congelante (6 PM) tinham "Tempo de Conjuração: 1 Ação Padrão"
  dentro do custo e o tempo vazio. Separados. Conferidas as 38 magias: nenhuma outra com campo misturado ou vazio.

## 2026-12-14 · Claude · branch `claude/affectionate-thompson-k7owh8`, publicado no `main` · 0.5.3
- **Graduações não retroativas** (correção do dono): cada nível de classe guarda a INT normal de quando foi ganho em `c.gi[k]` (`app.js`:
  `gdSync` no começo do `upd`, `gdFixa` no `change` da INT para os níveis criados com a INT vazia, `gdNivel`, `gradC`). Exemplo do dono:
  Elementar 1 com INT 15 (6) + nível 2 com INT 16 (7) = 13, não 14. O temporário não conta mais (também no assistente de nível, `rolagens.js`).
  Tabela editável "Graduações por nível" em Perícias (`#gdn`, `rgd`, `data-gi`). Fichas antigas: todos os níveis recebem a INT atual (o dono corrige ali).
  Diminuir o nível não apaga `gi` (redigitar o nível não perde a história).
- **Correções do livro pelo dono**: Samurai 2 graduações/nível (`GD`), Caçador Dado de Vida 1d10 e níveis superiores 1d10 (ou 6) (`dados.js`),
  Placas Parcial penalidade -4 (`equip.js`). Decidido: **não existe mais BP**; a ficha é a correta (CD = 10 + mod. + outros + categoria; ataque mágico = BBA + atributo).
- **Foco Elemental** (pedido do dono; só existe com 1+ nível de Elementar, `nvEl`): `S.foco` = nomes das magias guardadas (separado de `known`).
  Grimório: abas `#gab` (Magias | ◈ Foco Elemental, `gab`/`abaGrim` em `app.js`), `#gfoco` com as categorias usadas; botão ◈ `[data-fo]` em cada
  magia. Ficha: cartão `#fococ` logo depois de Magias (`rfoco`, chamado no `upd`), lista com ✕ e "Escolher magias no Grimório" (`#focog`).
  Capacidade = nível de Elementar em categorias (`catPeso`: Comum 1 … Divina 5, Profana = valor da CD Profana); passar do limite deixa vermelho
  e avisa, não bloqueia. Sem Elementar tudo some, mas `S.foco` fica guardado. Modo sessão lança as do foco; PDF tem a seção; compartilhar leva as
  magias criadas do foco.
- **Foco, nível por categoria** (dono): Comum 1º, Incomum 3º, Sagrada 5º, Lendária 7º, Divina 9º nível de Elementar (`FOCN`, `focoPode`).
  ◈ apagado (`.star.foco.nao`) e aviso ao tocar; magia já guardada acima do nível mostra "Precisa de Elementar Nº nível" no cartão. Profana nunca vai
  para o foco (confirmado pelo dono: magias profanas são adquiridas de outras formas, nem o Elementar no nível máximo conjura).
- **Humanos** (dono): `grHum()` = nível total se a raça é Humano, somado às restantes; Extras virou "Extras (outros)" com o automático no placeholder
  e o aviso `#grh`. PDF soma os dois em Extras.
- **CD Profana = base + 6** (dono): `CATB.Profana = 6`, o campo manual `cd_pf` saiu (fichas antigas ficam com o valor guardado, sem uso).
- Apagadas as 62 capturas de teste da raiz (autorizado pelo dono; nada as usava).
- A Forja é do TCG (não é pendência do APP).
- Dados: o custo da Armadura de Terra traz junto "Tempo de Conjuração: 1 Ação Padrão" (não mexido).
- Não deixar capturas de teste na raiz (são servidas pelo GitHub Pages): usar a pasta de rascunho.

## 2026-12-14 · Claude (conta Pro) · direto no `main` · 0.5.2
- **Token** (pedido do dono): a opção "Pronto para o Owlbear" (150 px por quadrado) saiu: entrava 1×1, mas com qualidade ruim. Padrão = 1024 px;
  a dica `#tkobr` (sempre visível) explica ajustar a grade em Edit Defaults no Owlbear. O `pHYs` continua no PNG (o Owlbear não lê).

## 2026-12-14 · Claude (conta Pro) · direto no `main` · 0.5.1
- **Owlbear**: confirmado pelo dono que o Owlbear ignora o `pHYs` (continuou 6,83×6,83 = 1024/150). Nova opção padrão "Pronto para o Owlbear"
  (`st.obr`, `tamanho()` em `token.js`): imagem/vídeo com 150 px por quadrado (150, 300, 450). Alta resolução continua (1024/512) com a dica
  `#tkobr` de ajustar o Grid size em SETTINGS na importação.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · 0.5.0 (número pedido pelo dono)
- **Diário da campanha** (pedido do dono: numa aba já existente, sem botão novo na barra): seção em Mestre (`mestre.js`, `#meDia`).
  `B.diario = {e:{id:{id,t,at,data,titulo,txt}}, x:{id:ts}}`, mesclado na nuvem por `mesclarDiario` (`app.js`, vence o `at` mais novo).
  "Enviar aos amigos" usa `Amigos.mandaMsg(cod, txt)` (novo em `amigos.js`; textos longos em partes de 780) e `Amigos.lista()`.
- **Owlbear**: o dono disse que o token não entrava em 1 quadrado. `pHYs` agora = largura da imagem ÷ quadrados (imagem inteira 1×1). Se o
  Owlbear ainda não respeitar, ele não lê o DPI do PNG: perguntar o tamanho que aparece na importação.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · 0.2.19
- **Aba Mestre** (pedido do dono; `src/mestre.js`, nav `data-t=7`, seção `#tme`): NPCs = fichas com `npc:true` em `B.fichas` (nuvem igual,
  fora da lista de Personagens: `rp` filtra). Cartões (`cartao`) calculam mods/salvaguardas/ataques trocando `S` por um instante (`calc`).
  Novo NPC (janela curta, quantidade), copiar personagem, duplicar, excluir (2 toques), PV/PM ±1. "Ficha completa" = `abrir(id)` + faixa
  `#npcb` "Voltar ao Mestre". Jogadores = `B.social.fichas` de amigos (`verFicha`); a tela se atualiza sozinha (assinatura a cada 3 s).
- **Iniciativa** (`window.Iniciativa`, mesmo arquivo): `B.mestre.ini` no Mestre e `S.ss.ini` no modo sessão (`passaRodada` ao virar).
- **Magia com um toque** (`Magia.lancar`): custo (PM, temporários antes), CD = `cdBase()+CATB`, dados do texto, magia ativa com rodadas.
- **Inventário visual + versões** (`src/ferramentas.js`): `rs` embrulhado desenha `#inv` (arrastar por ponteiro, toque escolhe), aviso de
  sobrecarga. Versões em `localStorage['ficha:hist:<id>']` (sem foto, 12, a cada 3 min) via `Desfazer.marca`; botão "Versões" em Personagens.
- **Token**: `st.cel` (1/2/3: DPI ÷ cel) e `st.vida` (barra de PV em arco, `barraVida`).
- Atenção: `section{display:none}` no CSS geral — seção nova dentro do modo sessão precisa de `display` próprio.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · 0.2.18
- **Token animado** (`token.js`): "Normal" | "Animado" na janela. `preparaAnim(N,o)` guarda as camadas fixas (`pintaPartes` 'a' moldura+retrato
  e 'b' selo+faixa) e a cada quadro desenha `EFX[estilo](x,c,k,est,t,'tras'|'frente')`, `cintila` (pedras) e `orbita` (símbolos do
  elemento girando em volta com rastro; pedido do dono). Ciclo 3 s a 24 qps, frequências inteiras em t (emenda sem pulo).
- **WebM com transparência**: WebCodecs não codifica alfa ("Alpha encoding is not currently supported"), então `webmAlfa` usa dois
  VideoEncoder VP8 (cores e alfa no plano Y, VideoFrame I420) e monta o WebM à mão (EBML; alfa em BlockAdditions, AlphaMode 1).
  Conferido no Chromium: canto alfa 0, aro/retrato 255, 3 s, ~1,7 MB a 512 px. Sem VideoEncoder: `webpAnimado` (ANIM/ANMF).
- **Owlbear 1×1**: o Owlbear usa o DPI da imagem (sem DPI, 150 px por quadrado → 1024 px = 6,83×6,83). `pngComDpi` grava `pHYs` com
  DPI = diâmetro do aro em px (`dpiDo`: 406 a 512 px, 812 a 1024) → o aro ocupa 1 quadrado, ornamentos passam para fora.
- **Baixar no aplicativo** (`salvarArquivo` em `compartilhar.js`): grava em Documentos/Almas Impuras (`DOCUMENTS`, como a Forja) e mostra
  `.salvo-aviso` com Compartilhar/OK; sem acesso, cache + compartilhar. Token e PDF usam.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · 0.2.17
- **Modo sessão, opção marcada** (pedido do dono): `MODO = {pv, pm}` em `sessao.js`. Tocar em Dano/Cura/Temporários (Gastar/Recuperar/Temporários)
  sem valor digitado marca a opção (`.ss-acoes button.on`, dourado); − e + passam a mexer nela (dano: + tira PV usando os temporários antes,
  − devolve; cura: + cura, − tira; temporários: ±). Com valor digitado o botão aplica na hora, como antes. `tira()` concentra o dano/gasto.
- **Modo sessão, perícias**: `<details class="ss-pers">` com as 36 perícias (`SK`, total de `#s_i`), toque rola (`data-ssr`); ● = de classe.
- **Token, molduras refeitas** (`token.js`): R1 156 / R2 198 (sobra espaço para os ornamentos). Aro em metal cônico com reflexos, gravação,
  canal rebaixado (`canal`) com filigrana em relevo, filetes com bisel, contas, pedras lapidadas (`gema`, cor `est.gema`), medalhão serrilhado
  da classe, faixa com pontas dobradas. Ornamentos por estilo em `ORN` (fase 'tras' atrás do aro e 'frente'). `semFiligrana` em Anão,
  Demônio, Meio-Demônio e Ferro rúnico. ~20–30 ms por token de 512 px.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · 0.2.16
- **Média no subir de nível** (pedido do dono): `superior(n,'Vida'|'Mana')` em `rolagens.js` lê "Pontos de Vida/Mana nos Níveis Superiores:
  1d10 (ou 6) + ..." da classe (média do livro = arredondada para cima, bônus fixo como o +3 do Elementar, CON quando o texto cita).
  Caixa "Usar a média" (`localStorage['ficha:nvmedia']`, padrão ligado) soma em `pvm`/`pv` e `pmm`/`pm` ao confirmar; botões Rolar para PV e PM.
- **Conta salva mais**: `B.prefs = {cfg, dado}` + `B.prefsAt` (`config.js` `Prefs.sobe/aplica`; em `mesclar` vence o mais novo). Papel de parede
  na nuvem em `users/{uid}/fichaWall/img` (`Conta.wall`, JPEG 1280 px), com `cfg.temWall`/`wallAt`.
- Arquivos: `src/rolagens.js`, `src/config.js`, `src/conta.js`, `src/app.js`, `src/dados3d.js`, `src/style.css`, `src/compartilhar.js`, `build.py`.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.15
- **Criador de token** (`src/token.js`, `Token.abrir()`, botões `#tkbtn` na foto e no modo sessão): canvas desenha retrato recortado + aro +
  enfeites por código (`EL` por mana, `RACA` para as 9 raças de `SGL.r`, `CLASSICA`), selo de classe (`ICONE`, caminhos SVG) e faixa
  (nome/raça/livre). PNG 512/1024 com fundo transparente; Android salva no cache e compartilha (como o PDF).

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.14
- **Modo sessão** (`src/sessao.js`, CSS "MODO SESSÃO" no fim do `style.css`): botão `#ssbtn` no topo da ficha abre `#sessao` (tela cheia, z 12,
  abaixo dos dados e das janelas). Dados em `S.ss = {cond:[{n,d,r}], cont:[{n,v,max}], mag:[{n,r}], log:[...]}` (vai com a ficha/nuvem).
  PV/PM mexem em `S.f.pv/pm/pvt/pmt` (dano consome temporários primeiro; PV 0 aplica Morrendo; cura tira). Condições do livro p. 71–72
  (Agarrado, Caído, Cego, Contido, com texto) + citadas (Amedrontado, Envenenado, Exaustão, Incapacitado, Inconsciente, Morrendo, Surdo)
  + próprias. Rolagens: `Dados3D.rolarCom`; o evento `ficha:rolagem` grava no `S.ss.log` (60). Voltar do Android fecha o modo sessão.
- Moldura: borda dupla de ouro + `--o-tl` nos cantos, divisores SVG, tudo com as variáveis do tema.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.13
- **`src/rolagens.js`** (novo, no build depois de `dados3d.js`): totais tocáveis (`.rolavel`: `#s_i`, `#bc_t/#bd_t/#bg_t`, `#fo_t/#re_t/#vo_t`,
  `#m_<atr>`) e botão `#rolaIni` rolam 1d20 + total via `Dados3D.rolarCom({pool,mod,rotulo,depois})`. Armas: botão `[data-ra]` em `rl('arm')`
  rola o ataque (campo ou `ataqueAuto`) e oferece o dano (texto "XdY+Z" interpretado).
- **Desfazer**: `save()` chama `Desfazer.marca()`; grupos de edições (0,7 s) viram passos por personagem (até 40); botão `#desfazer` no
  cabeçalho (aba Ficha) e Ctrl+Z fora de campos.
- **Assistente de nível** (opcional, botão `#nvbtn` em Classes): simula com `csum()`, mostra BBA/salvaguardas/graduações (`GD` + mod. INT),
  características do nível (`CLS[].t.r`) e o dado de vida (texto da classe), com botão de rolar. Só aplica ao confirmar.
- `Dados3D.rolarCom` e o evento `ficha:rolagem` (para o modo sessão).
- Pedidos do dono ainda por fazer (nesta ordem): modo sessão, criador de token (Owlbear), Forja (impressão Magic com verso, coleções, planilha,
  histórico), conta salvando o máximo.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.12
- **Janelas (`#modal`)**: a ficha de trás rolava junto (vídeo do dono em Adicionar arma). `html.travado` (MutationObserver em `config.js`)
  e `overscroll-behavior:contain` no `#modal`/`.mbox`.
- **Barra de rolagem do tema**: a nativa sumiu (`scrollbar-width:none` em tudo; no Android `setVerticalScrollBarEnabled(false)` no
  `MainActivity.java`); `#rolagem` (fio na cor do tema) aparece enquanto qualquer área rola (`config.js`).
- **Seções abrindo**: o clique no `summary` anima a altura do `<details>` (abrir e fechar) além do conteúdo descendo; respeita `calmo()` e
  `data-sem-anim`.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.11
- **Posição e zoom do papel de parede** (`src/config.js`): `cfg.wx`, `cfg.wy` (0–100, `background-position`) e `cfg.wz` (1–4, escala em volta do
  mesmo ponto) em `ficha:cfg`. A imagem foi para `#wall .wimg` (variáveis `--wimg`, `--wpos`, `--wz`; só transform). Na prévia (`.wprev`,
  no formato da tela): arrastar move, pinça/roda mudam o zoom, controle "Zoom" e botão "Centralizar". Imagem nova volta ao centro.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.10
- **Papel de parede não aparecia**: `#wall` (z-index −1) ficava atrás do fundo do `body` (o `html` também tem fundo, então o do body não vai
  para o canvas e cobre os filhos com z negativo). `body.com-wall{background:transparent}` no fim do `style.css`; cartões com papel de
  parede mais translúcidos (`--tCard1/2` 58%/68%), como os painéis sobre o tapete do TCG. O véu do tema continua no `#wall::after`.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.9
- **Exportar PDF** (`src/pdf.js`, `FichaPDF.exportar(id)`; botões `[data-pdf]` em Personagens, Compartilhar e na barra da ficha de amigo):
  jsPDF 2.5.2 (`jspdf.umd.min.js` na raiz, carregado só ao exportar) com Marcellus/Montserrat em TTF (`fontes/pdf/`, convertidas dos woff2;
  Montserrat variável instanciada em 500 e 700). A4 em texto, pergaminho com moldura carmesim e fios de ouro, na ordem da ficha; totais
  calculados lidos da tela (`#m_for`, `#s_i`, `#bc_t`...), então batem com o que o jogador vê. Só seções preenchidas. Foto recortada em círculo.
  Site/Windows: baixa o .pdf. Android: `@capacitor/filesystem` (novo no `app/android/package.json`) grava no cache e abre o `Share` com o arquivo.
- **Dados trocavam de aba**: os botões dos tipos usavam `data-t`, que o clique global de `app.js` trata como troca de aba (a ficha sumia e o
  botão do dado também). Agora `data-tipo`.
- **Abertura**: `html.abrindo` (overflow hidden) e bloqueio de `touchmove/wheel/keydown` enquanto "Verificando atualizações" está na frente.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.8
- **Dados de resina** (`src/dados3d.js`, `ESTILOS`): casca translúcida `MeshPhysicalMaterial` (opacidade por estilo, verniz, furta-cor) com um
  mapa de ambiente feito na hora (`PMREMGenerator` de um "estúdio" com 3 janelas de luz) e, dentro, um núcleo arredondado (icosaedro deformado
  e cortado pelas faces) com textura de canvas: `veu` (redemoinhos/nuvens, fios, pontos), `folha` (lascas metalizadas; `holo` furta-cor) ou
  `nebulosa`. Números em ouro, cobre ou prata (`NUM`). Um estilo por tema (Carmesim, Brasa, Maré, Jade, Bruma, Relâmpago, Holograma, Abismo,
  Nebulosa), inspirados nas fotos de dados de resina que o dono mandou.
- **Escolher o estilo na bandeja** (`#ddEstilos`): "Do tema" (padrão) ou qualquer um; fica em `localStorage['ficha:dado']`. Trocar o estilo
  refaz os dados da mesa na mesma posição (`reestiliza`); mesa vazia mostra um d20 de amostra (`vitrine`).
- Câmera se aproxima conforme a largura ocupada pelos dados (`R.ancho`); o resultado (`#ddRes`) ocupa sempre o mesmo lugar (a bandeja
  pulava ao rolar). Conferência: 108 rolagens com a face certa para cima.
- Workflow `apk.yml`: até 4 tentativas do `gradlew` (o Maven Central respondeu 429 numa montagem do TCG).

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.7
- **Dados 3D** (`src/dados3d.js`, Three.js `three.module.min.js` carregado só ao abrir): d100, d20, d12, d10, d8, d6, d4 e d3, até 12 por vez,
  modificador, histórico; o dado gira e quica até assentar na face sorteada (conferido: 108 rolagens, todas com a face certa para cima).
- **Recorte da foto**: janela circular (arrastar, pinça, roda do mouse, controle de zoom) antes de salvar; cancelar não muda nada.
- **Temas**: partículas agora por cima dos cartões (`#fxt` z-index 4), maiores e em maior número; luzes atrás (`#fxb`); brilho na cor do
  tema correndo pela borda do cabeçalho e da barra de baixo. Antes ficava tudo atrás dos cartões e não aparecia.
- **Barra de baixo sumindo**: a seção deslizando 28 px alargava a página no celular; `overflow-x:clip` em `main/html/body`.

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.6
- **Configurações** (`src/config.js`, aba nova pela engrenagem do cabeçalho): temas das 8 manas + Padrão (variáveis `--t*`, `html[data-tema]`),
  cada um com animação de fundo própria em `#fxt` (brasas, bolhas/ondas, poeira, vento/folhas, faíscas/relâmpago, raios/partículas, névoa/orbes,
  estrelas/nebulosa); papel de parede (IndexedDB, `#wall`, escurecimento ajustável, cartões translúcidos); modo desempenho auto/ligado/desligado.
- **Transições**: trocar de aba desliza a seção na direção da aba; abrir uma seção da ficha faz o conteúdo descer. Tudo transform/opacity.
- **Foto do personagem** no card Personagem (recorte quadrado 384 px WebP), no cabeçalho, na lista de personagens e no perfil dos amigos.
  Não vai no link de compartilhar (deixaria o link enorme); vai no arquivo .json.
- Corrigido: a faixa vazia no alto da ficha (aviso "ficha de amigo" com `display:flex` ignorando `hidden`, desde a 0.2.5).

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.5 revisão 1
- `REVISAO` no `build.py`: o número publicado é `0.2.5.1` (versao.json, VERSAO.numero, cache do sw, tag da release `ficha-v0.2.5.1-alpha`);
  o nome mostra "0.2.5 Alpha · revisão 1". As notas usam a chave `0.2.5.1`.
- Ordem: Personagem, Vida, Atributos, Classes, Perícias, **BBA, Salvaguardas**, Armas, Armaduras, Equipamentos, Magias, depois o resto.
- **Talentos** (`l.tal`): lista com abas por categoria, "+ Adicionar talento" abre o livro com abas Geral/Marcial/Conjuração/Classe e busca
  (ou em branco); nome, categoria, pré-requisito e descrição editáveis. Aba Sistema › Talentos: botão "Adicionar à ficha atual".
  O texto antigo de talentos ficou em "Anotações".
- **Textos automáticos**: Informações raciais, Origem e Informações da classe se preenchem pelo livro ao escolher raça/origem/classes
  (e ao mudar o nível da classe); não sobrescrevem texto editado; botão "Usar o texto do livro".
- **Versão para Windows** (`app/windows`, Electron): instalador e portátil montados pelo job `windows` do `apk.yml`, publicados na mesma
  release do .apk. A abertura no PC oferece baixar o .exe novo. Testado aqui com o Electron de Linux numa tela virtual (abre, carrega a ficha).

## 2026-12-13 · Claude (conta Pro) · direto no `main` · versão 0.2.5
- **Armas e armaduras do livro** (`src/equip.js`, p. 45–48): "+ Adicionar arma/armadura" abre a lista (busca + "Em branco"); escolher
  preenche todos os campos, que continuam editáveis. Linhas com rótulos, custo, crítico (20, +dado do Brutal), alcance, Força mín., deslocamento.
  Ataque em branco mostra o automático pelo BBA. Aba Sistema ganhou **Armas** e **Armaduras** (listas com ＋ e as propriedades/regras).
- **Espaços**: cada arma/armadura/item tem local (Corpo, Cinto, Bolsa, Nenhum); os espaços (aceita 0,5) enchem as bolinhas sozinhos, com
  a cor de cada item e legenda; passou do máximo fica vermelho. As bolinhas marcadas à mão (`sp`) saíram. Equipamentos antigos com o local
  escrito em "l" são reconhecidos.
- **Ordem da ficha**: Personagem, Vida, Atributos, Classes, Perícias, Armas, Armaduras, Equipamentos, Magias; o resto depois, na ordem de antes.
- **Amigos** (`src/amigos.js`, aba nova no menu): código de amigo, pedidos, mensagens, perfil do amigo com as fichas liberadas. Opção na ficha
  "Permitir que amigos visualizem essa ficha" (`vis`). Usa `donos`/`caixas` do Firestore (as regras que o dono já publicou para o TCG 0.2.2,
  nada novo a fazer no Firebase). Detalhes no `CLAUDE.md`.
- Testado com dois navegadores e um Firebase falso local (pedido, aceite, mensagens nos dois sentidos, ficha visível, edição chegando ao amigo,
  ficha do amigo só para leitura). Falta confirmar com o Firebase de verdade.
- Pendente: o livro não traz a penalidade da Placas Parcial (fica em branco).

## 2026-12-12 · Claude (conta Pro) · direto no `main` · versão 0.2.4
- **Notas de atualização** (`NOTAS` em `src/compartilhar.js`): abrem sozinhas após a abertura numa versão nova; botão na aba Conta.
  A cada versão nova, acrescentar a entrada em `NOTAS`.
- **Compartilhar/importar ficha**: botão Compartilhar em cada personagem (link `…/Almas-Impuras-APP/#ficha=AIF1.…`, copiar link,
  arquivo .json no site; no APK abre a janela de compartilhar do Android via `@capacitor/share`, novo em `app/android/package.json`).
  "Importar ficha" em Personagens: colar link/código ou escolher arquivo. Abrir o link pergunta e importa. Leva junto as magias criadas
  que a ficha conhece. A ficha em branco inicial é descartada ao importar.
- Limite: o link abre o site no navegador, não o aplicativo (abrir o app direto exigiria verificação de domínio que o GitHub Pages de
  projeto não permite); quem usa o APK copia o link e cola em Importar ficha.
- A 1ª montagem do APK 0.2.4 falhou por erro 429 (Maven Central limitando downloads), não por código. Ativado `cache: gradle` no
  `.github/workflows/apk.yml`; se voltar a acontecer, é só rodar a automação de novo.

## 2026-12-12 · Claude (conta Pro) · direto no `main` · versão 0.2.3
- **Tela de abertura "Verificando atualizações"** (`src/abertura.js`, `#abertura` em `src/index.html`, estilos `.ab-*`): logotipo, runas dos
  8 elementos acendendo, status e versão. Compara com o `versao.json` do site (agora com `build` e `apk`, gerados pelo `build.py`).
  Aplicativo: versão maior no site → "Baixar atualização" / "Continuar assim mesmo". Site: recarrega uma vez se o build mudou.
  Sem internet ou sem resposta: segue sozinho. Botão "Procurar atualizações" na aba Conta.
- Quem está com o APK 0.2.2 ou anterior precisa instalar o 0.2.3 à mão uma vez; dali em diante o app avisa sozinho.

## 2026-12-12 · Claude (conta Pro) · direto no `main` · versão 0.2.2
- **Teclado no APK**: `captureInput` estava `true` em `app/android/capacitor.config.json` (copiado do TCG). Com ele o Capacitor usa uma
  conexão de teclado simples: sem maiúscula automática e sem sugestões. Agora `false`. Campos de texto têm `autocapitalize="sentences"`,
  `autocorrect` e `spellcheck` (`TX` em `src/app.js`).
- **Raça e origem**: o `datalist` não abria/selecionava direito no Android. Trocado por lista própria de botões (`SG`/`sug` em `src/app.js`,
  `.sug` no CSS): abre ao tocar, filtra ao escrever (sem acento), continua aceitando texto livre.

## 2026-12-12 · Claude (conta Pro) · direto no `main` · versão 0.2.1
- **Desempenho**: o fundo do `body` usava `background-attachment: fixed`, que obriga o celular a redesenhar a tela inteira a cada passo
  da rolagem (medido com CPU 6× mais lenta: 2,9 s de pintura numa rolagem → 0,1 s). Agora o fundo fica em `body::before` (`position:fixed`, camada própria).
  Não voltar a usar `fixed` em fundos.
- A aba Sistema (classes, raças, origens, talentos: ~3.200 elementos) só é montada ao ser aberta (`montarSistema` em `src/app.js`).
  A página abre com ~870 elementos em vez de ~4.050.

## 2026-12-12 · Claude (conta Pro) · direto no `main` · versão 0.2.0 Alpha
- **Código separado em `src/`** e montado por `python3 build.py` em `index.html` (ver `CLAUDE.md`).
- **Várias fichas**: aba Personagens (novo, abrir, duplicar, excluir; backup de todas). A ficha da 0.1 (`ai02`) vira o 1º personagem.
- **Automações da Ficha 2e V1.1**: perícias de classe marcadas ao escolher/remover classe; graduações (das classes, extras, gastas, restantes);
  atributo de conjuração automático (classe de nível mais alto) ou escolhido; CD base + CD por categoria (Profana manual); ataque mágico usa o
  atributo de conjuração quando em branco; nível total; CD de cada magia aparece no Grimório.
- **Visual de grimório** igual ao TCG (ornamentos `--o-*`, couro carmesim, ouro, Marcellus/Montserrat em `fontes/`, logotipo `logo.webp`), atributos em medalhões.
- **Conta (e-mail e senha)** em `src/conta.js`: mesmo Firebase do TCG, campo `ficha` em `users/{uid}`, sincroniza tudo a cada mudança (lê, mescla e grava).
  No TCG, `src/conta.js` passou a gravar com `merge:true` para não apagar o campo `ficha` (TCG revisão 5).
- **APK**: `app/android` (Capacitor 8, `com.almasimpuras.ficha`, chave própria `assinatura.keystore`), ícones por `app/recursos.py`,
  `.github/workflows/apk.yml` publica `Almas-Impuras-Ficha.apk` em Releases.
- Testado no navegador (Playwright): migração, cálculos (ex.: Guerreiro 3 + Elementar 2 → Fort +6, Ref +3, Von +5, 24 graduações), várias fichas, mesclagem.
- Pendências: o login não pôde ser testado aqui (sem acesso ao gstatic); conferir com uma conta real. Se o site do APP não estiver em
  `almasimpurasofc.github.io`, autorizar o domínio no Firebase (Authentication > Domínios autorizados). Versões antigas do TCG (antes da revisão 5)
  ainda apagam o campo `ficha` ao salvar; o APP manda de novo na próxima mudança. Samurai usa 3 graduações/nível (ficha) e o livro diz 2.

## 2026-12-12 · Claude (conta Pro) · branch `claude/fervent-maxwell-m8e15q`
- Criados `CLAUDE.md` e este arquivo. Nenhuma mudança no `index.html`.
- Li o livro da 2ª edição (78 p.) e a ficha 2e V1.1 (PDF com campos e cálculos automáticos).
  O que a ficha calcula sozinha:
  - modificador = (valor − 10) ÷ 2, arredondado para baixo; o valor temporário substitui o normal;
  - BBA = soma das tabelas das classes;
  - salvaguardas fracionadas por classe (Alta = nível/2 + 2, Média = 3/8 × nível + 1, Ruim = nível/3);
    os bônus fixos (+2 da Alta, +1 da Média) contam só uma vez na multiclasse;
  - perícias de classe marcadas sozinhas; total = atributo + graduações + outros (+2 se for de classe e tiver 1+ graduação);
  - graduações = nível × (graduações da classe + Int);
  - CD das magias = 10 + categoria (Comum 1 … Divina 5) + modificador + outros.
- Diferenças entre o livro e a ficha (a confirmar com o dono):
  - CD das magias: no livro é 8 + Bônus de Proficiência + mod + categoria.
  - Ataque mágico: no livro é Bônus de Proficiência + mod; na ficha é BBA + atributo.
  - Samurai: o livro dá 2 + Int graduações por nível; a ficha usa 3.
  - "Profana" existe na ficha mas não é definida no livro.
- Lacunas do livro:
  - não traz a tabela do Bônus de Proficiência, a geração de atributos nem a lista de perícias
    (o capítulo de perícias só descreve Furtividade);
  - "Pontos de Alma" aparece sem explicação;
  - Caçador: 10 PV no 1º nível com d8 de vida (parece erro).
