/* Tela "Notas de atualização": Resumo (uma linha por mudança) e Completa (o texto inteiro, separado por assunto).
   O texto completo fica em NOTAS (compartilhar.js). Aqui, por versão: emblema | título | linhas do resumo separadas por ";".
   Emblema: m: magias/, h: habilidades/, e: efeitos/, c: condicoes/. Versão nova = uma entrada nos dois lugares (teste/notas.py confere). */
(function () {
  'use strict';
  const R = {
    '0.53.0.3': 'h:servir-divindade|Escolhas da classe|Todas pedidas ao criar e ao subir de nível;Divindade com o texto do livro ao lado;Artimanhas, elementos, terrenos e mais',
    '0.53.0.2': 'h:lideranca|Novo personagem|Passo a passo no botão principal;Troca de arte suave;Toque nas habilidades para ler o que fazem;Nome, imagem e token antes de terminar;Origem Difusa pede a segunda origem',
    '0.53.0.1': 'h:lideranca|Arte das raças|O ombro não se deforma mais;Tranças, barba e mechas balançam separadas do corpo',
    '0.53.0': 'h:lideranca|Nova criação de personagem|Raças e classes animadas na tela de criar;Tela final com a sua imagem e tudo à vista;NPC passo a passo, do 1º ao 10º nível;Subir de nível na mesma tela',
    '0.52.0.2': 'h:disparo-rapido|Disparo Rápido|Pede só Des 13 e Disparo à Queima-Roupa, sem BBA',
    '0.52.0.1': 'h:ataque-em-movimento|Cinco talentos revistos|Localizar Alvo pede Des 19 e BBA +9;Revidar vale dentro do alcance e pede BBA +5;Golpe Penetrante ignora 4 de RD;Ataque em Movimento sem a linha Normal;Disparo Rápido exige BBA +3',
    '0.52.0': 'h:refugio|Origens refeitas|Sete origens novas e as antigas revistas;+1 em duas perícias, já somado;Um emblema para cada origem;Regra de Conhecimento em Sistema',
    '0.51.1': 'h:foco-em-escudo|Escudos e preços|Escudos leves e pesados, de madeira e de aço;Preços de armaduras e escudos corrigidos',
    '0.51.0': 'h:agarrar-aprimorado|Livro 0.2|Manobras de combate na ficha, prontas para rolar;Teste de Concentração novo;78 talentos novos;Armaduras, BBA e condições revistos;As mesmas regras no mapa',
    '0.50.0.2': 'm:portal|Tokens com figura de novo|Mudar a vida não apaga mais a figura;Editar a ficha não deixa o token borrado;Os que sumiram voltam ao abrir a cena',
    '0.50.0.1': 'm:portal|O app volta a abrir|Ficha com talento não trava mais a abertura;Erro ao abrir agora tem aviso e saída;Suas fichas não foram afetadas',
    '0.50.0': 'h:ataque-total|Livro atualizado|Artimanhas do Assassino, Katas e Kettō novos;Duas magias de Trevas novas;Ataque Total e Ataque Poderoso com as regras novas;Talentos com ícone, animação e botão Usar;Foco em Arma e a aba Combate',
    '0.49.0.2': 'e:visao-luz|Mouse e dedo de todos no mapa|Todos veem onde cada um está apontando;O toque no celular fica à vista por dois segundos;O jogador troca a imagem do próprio token;Foto e token da ficha mais nítidos;A sua imagem no lugar do token do app;As opções do Sistema não somem mais',
    '0.49.0.1': 'm:portal|Mana sem abrir o mapa|Tocar num elemento não abre mais o mapa;As salas "Mesa" vazias saem sozinhas;Abrir o mapa da mesa não mexe na sua mana;O teclado não abre mais sozinho no celular',
    '0.49.0': 'h:rastrear|Caça aos erros|No mapa, a ficha do token parou de piscar;O mestre edita sem apagar o que você gastou;Dano da arma lido direito, sem somar o crítico;Botões respondem no primeiro toque;Desfazer só mexe no que você mudou',
    '0.48.0': 'e:arma-neutro|Itens desenhados à mão|231 ícones de itens a lápis e aquarela;O lugar Bolsa agora é a Mochila, com o ícone dela;Notas mais limpas: só Resumo e Completa',
    '0.47.0': 'm:aprimorar-inteligencia|Equipamentos em página própria|Botão Itens na barra de baixo;Animações novas nos 14 efeitos dos itens mágicos;Pote de óleo e mais 18 ícones com modelo novo;Notas de atualização com Resumo e Completa',
    '0.46.0.1': 'h:egide|Nada se perde|A ficha salva mesmo com a memória cheia;Duas abas abertas não se apagam mais;O envio para a conta tenta de novo sozinho;O mapa guarda até o último instante;O site abre mesmo com sinal ruim',
    '0.46.0': 'h:dobrador-de-essencia|O que o efeito faz|Dano, cura, PV temporários, PM ou modificador;Aura e animação sempre à vista;No mapa, efeitos e modificadores numa aba só;Aba Mestre com movimento',
    '0.45.0': 'm:equinocio|Magias suas, com efeito|Criar magia com visual, aura, área e ícone;Magias criadas podem ser editadas;O token sempre à vista ao criar;A ficha muda e o mapa mostra na hora;Equipamentos no menu do token',
    '0.44.0': 'c:amedrontado|Condições com emblema|13 condições com desenho próprio;O token mostra o que está valendo;Jogador que não aparecia na sala agora aparece;Abertura com o personagem inteiro no computador',
    '0.43.0': 'h:ataque-furtivo|Emblemas entalhados|Ícones novos em todas as magias;Ícones novos em todas as habilidades de classe;Os mesmos na ficha e no mapa',
    '0.42.0': 'h:estrategista|A mesa do mestre|Aba Mestre em cinco telas;XP para cada um ou dividido;Tesouro do grupo, cada um pega o seu;Tamanho da letra em Configurações',
    '0.41.0': 'm:taqat-thenebris-ii|Cada magia, um ícone|Todas as magias do livro com ícone;Aparecem também no mapa',
    '0.40.0': 'h:daisho|Itens em 3D|Armas, armaduras e itens refeitos em 3D;Mais de 160 itens mundanos;Manopla de Segurança na lista de armas',
    '0.39.0.1': 'h:passos-do-vento|Arrastar mais rápido|Segure um instante e o item vem;Arraste mais leve',
    '0.39.0': 'h:arma-flamejante|Itens mágicos|Ilustração da galeria em cada item;14 efeitos mágicos para o quadro;Poções com a cor do que guardam;Adicionar vários itens de uma vez;Aljava desenhada, flecha por flecha',
    '0.38.0': 'h:treino-com-armadura|Itens com ícone|Um ícone para cada arma e armadura;Armas em cartões, com o ataque para tocar;Página própria para cada item;Segure para levar a outro lugar',
    '0.37.0': 'm:nevoa-congelante|Clima no mapa|Neblina, chuva, neve, cinzas e mais;Neblina do tempo, com ecos no ar;Dá para desligar só no seu aparelho',
    '0.36.0.1': 'h:magias-adicionais|Mais espaço|Cada mestre guarda até 200 MB de salas',
    '0.36.0': 'm:espelho-negro|Fotos na conta|Cabem muito mais fichas com foto;A aba Conta mostra o espaço usado',
    '0.35.0': 'h:surto-elemental|Habilidade Exclusiva|Campo próprio na ficha;Evoluções dos níveis 4, 7 e 10;Aparece em Talentos e no PDF',
    '0.34.0': 'm:espirito-da-sorte|Criar passo a passo|Personagem novo guiado pelo livro;Salas do mestre guardadas na conta;Convite por link ou pelos amigos;Mostrar imagens aos jogadores;Notas do mestre em alfinetes',
    '0.33.0': 'm:portal|Sala sempre no ar|Entre mesmo com o mestre fora;Quem tem o código entra na hora;Funciona também em redes difíceis',
    '0.32.0': 'h:vigilia|A mesa continua|Os jogadores seguem sem o mestre;Ficha ligada ao token na sala online;Janelas do mapa mudam de tamanho;Vida e Mana em vidros no token',
    '0.31.0': 'h:impulso-decisivo|Dados para todos|Os dados de um caem na tela dos outros;Com o nome, a cor e o desenho de quem rolou',
    '0.30.0': 'e:cristal-criacao|Saco de dados|Um dado para cada elemento e mais oito;Acerto e falha crítica animados;O token se ergue e pousa ao mover;Um token em várias categorias',
    '0.29.0.2': 'e:mente-luz|Arte sem nada em cima|O aviso saiu de cima da foto;Animações curtas nos botões do mapa;O envio entra na pasta aberta',
    '0.29.0.1': 'h:foco-expandido|Enviar com calma|Confira a imagem antes de importar;Efeito criado é só do personagem',
    '0.29.0': 'm:portal-do-destino|O nosso mapa|Mapa próprio dentro do aplicativo;Sala online com os jogadores;Veja o mouse e o arraste de cada um;Paredes, luz, névoa e dados 3D',
    '0.28.0': 'h:reconhecimento|O token do personagem|Monte no criador ou envie um pronto;Vai com a ficha para a conta',
    '0.27.0': 'e:tempo-eletricidade|Teste de desempenho|Mede o mapa no tablet em 20 segundos',
    '0.26.0': 'm:bencao-de-aqua|Vida e Mana em vidro|O líquido balança com o celular;Alinhamento com os nove prontos;Talentos com o texto organizado',
    '0.25.0': 'e:tele-ar|Modo mapa no tablet|Só o mapa, em tela cheia;Ferramentas num botão que se arrasta',
    '0.24.0': 'h:asas-demoniacas|Personagens vivos|Respiram, piscam e olham;Cabelo, capa e roupa ao vento;Animação mais fluida',
    '0.23.1': 'h:golpe-pesado|20 vale 25, 1 vale −5|A regra já entra na face e no total;Mapa mais leve no aplicativo;Descanso devolve só as habilidades',
    '0.23.0': 'e:impacto-terra|Dados de verdade|Quicam e batem numa mesa de madeira;Som gravado de dados reais;Dez personagens na abertura',
    '0.22.0': 'm:aprimorar-carisma|Interface nova|A ficha abre com a foto do personagem;Vida e Mana em orbes;A iniciativa é a mesma do mapa;O lápis abre a ficha completa',
    '0.21.0.2': 'h:kiai|A iniciativa é sua|Nada é sorteado: role e digite;Segredo Viscoso com o nome certo',
    '0.21.0.1': 'e:livro-neutro|Só anotação|Dados e CD do efeito não rolam sozinhos',
    '0.21.0': 'm:estouro-flamejante|Efeitos com alvo e área|Você, criaturas ou uma área;16 visuais novos;Modelos como Bola de Fogo',
    '0.20.2': 'e:aura-luz|Prévia da animação|Veja a animação em volta do token;Salve o token na ficha',
    '0.20.1': 'e:orbes-agua|Prévia no seu token|O efeito aparece no seu personagem;Custo em barras ou contadores',
    '0.20.0': 'h:canalizacao-divina|Crie os seus efeitos|Visual, aura, duração e custo;Usáveis na mesa do Owlbear;Extensão para consultar a ficha',
    '0.19.0': 'h:municoes-runicas|Flechas e aljavas|Flechas rúnicas do Caçador;Aljava com até 20 flechas',
    '0.18.0': 'h:servir-divindade|Envie itens à mesa|Mande itens pela internet;Espaços próprios, como a Carroça;Campanhas e pastas editáveis',
    '0.17.0.1': 'h:sento-no-kata|Acentos no PDF|Kettō e Sentō saem certos',
    '0.17.0': 'h:ketto|Samurai|Kettō no 3º nível;Kamae no Waza no 4º, com posturas',
    '0.16.1': 'h:conhecimentos-do-submundo|A página do livro|Cada assunto mostra a sua página;Letras grandes de abertura;As fontes oficiais do livro',
    '0.16.0': 'e:livro-luz|Tema Livro Oficial|O app como as páginas do livro;Pastas e campanhas;Textos com runas, títulos e caixas',
    '0.15.1': 'm:prancha-telurica|Prancha Telúrica|Texto novo, com deslocamento flutuante',
    '0.15.0': 'm:envolver-elemento-ii|Envolver Elemento|As duas versões completas;Nova magia: Prancha Telúrica;Textos da ficha no estilo do livro',
    '0.14.2': 'm:passo-nebuloso|Passo Nebuloso|O nome novo entra sozinho nas fichas',
    '0.14.1': 'm:fissura-ii|Fissura II|Agora Incomum, por 9 PM',
    '0.14.0': 'h:armadilha-de-caca|Livro atualizado|Quatro magias novas;Caçador refeito;Novidades para Paladino e Gaia;Bônus de raça vai sozinho para a perícia',
    '0.13.1': 'e:forca-luz|Magias dos amigos|Aparecem na ficha dele e no Foco',
    '0.13.0': 'm:palma-de-thenebris-ii|Magias de Trevas|Palma de Thenebris II;Redirecionar Ataque II',
    '0.12.0': 'e:veneno-criacao|Vários itens de uma vez|Selecione e arraste juntos;Poções menores ocupam meio espaço',
    '0.11.0': 'e:cura-luz|Catálogo e envio|Busque e arraste para adicionar;Envie um item por arquivo',
    '0.10.5': 'h:resposta-tatica|Sessão em dia|CA, vida e mana mudam na sessão aberta',
    '0.10.4': 'h:foco-de-caca|Escolhas de classe|Focos de Caça, Dobras e Segredos;Vão para o Owlbear e o PDF',
    '0.10.3': 'h:escudo-rochoso|Tabelas do livro|Armas e armaduras com busca',
    '0.10.2': 'm:aprimorar-sabedoria|Magias como no livro|Custo e tempo em destaque;Títulos menores',
    '0.10.1': 'h:arma-consagrada|Páginas no estilo do livro|Talentos, Grimório e equipamento;Busca por nome ou grupo',
    '0.10.0': 'm:sede-carmesim|Livro atualizado|Presa Jurada e Guardião do Refúgio;Fissura, Passos Leves e Sede Carmesim;Negrito e itálico nas anotações',
    '0.9.9': 'h:divindades-maiores|Molduras de token|Dez de classe e oito de divindade',
    '0.9.8': 'h:estabilidade-arcana|Molduras arcanas|Seis molduras com reflexos e descargas',
    '0.9.7': 'h:prever|Tokens maiores|Retrato e aro ocupam mais a casa',
    '0.9.6': 'h:cura-acelerada|Barras e contadores|Crie barras com a sua cor;O mestre pode mexer na ficha;App mais leve',
    '0.9.5': 'h:foco-elemental|Habilidades e recursos|Usos por nível, já prontos;Divindade e Magia Divina do Paladino',
    '0.9.4': 'm:ataque-guiado|Armas na mesa|Ataques e salvaguardas no menu do token',
    '0.9.3': 'm:troca-de-portais|Ficha e mesa ligadas|PV, PM e condições vão e voltam;Mudanças chegam na hora',
    '0.9.2': 'm:absorcao-sanguinea|Versão final do livro|52 magias, 14 delas novas;Talentos e classes com o texto final;Magias conhecidas pelo nível',
    '0.9.1.1': 'm:aprimorar-destreza|Atributos por classe|Ordem corrigida para três classes',
    '0.9.1': 'm:aprimorar-forca|Distribuir atributos|Compra de 27 pontos;Sugestão pela classe;NPCs usam o mesmo método',
    '0.9.0': 'h:instinto-assassino|Ficha mais fácil|Resumo fixo com PV, PM e CA;Conferir ficha aponta o que falta;Duas colunas na tela larga;NPC aleatório',
    '0.6.1': 'h:ataque-poderoso|BBA automático|Calculado por classe, até em multiclasse',
    '0.6.0': 'h:grito-de-guerra|Mesa com os amigos|Crie uma mesa e convide;Escolha quem vê a ficha;Avisos no celular;Login na abertura',
    '0.5.6': 'm:aprimorar-inteligencia|INT no nível certo|O app pergunta quando a INT foi recebida',
    '0.5.5': 'm:armadura-de-terra|Custo e tempo|Cada um no seu lugar em três magias',
    '0.5.3': 'h:rastrear|Graduações certas|Não são mais retroativas;Foco Elemental no Grimório;CD Profana automática',
    '0.5.2': 'e:visao-luz|Token nítido|Sempre em alta resolução',
    '0.5.1': 'e:visao-ar|Token no tamanho certo|Pronto para o Owlbear, sem ajustes',
    '0.5.0': 'e:livro-criacao|Diário da campanha|Uma entrada por sessão, salva na conta',
    '0.2.19': 'h:guarda-fechada|Aba Mestre|NPCs em cartões rápidos;Ordem de iniciativa;Inventário para arrastar;Versões antigas da ficha',
    '0.2.18': 'e:chamas-fogo|Token animado|Cada elemento com o seu efeito',
    '0.2.17': 'h:aparar|Modo sessão melhor|Dano e cura com − e +;Perícias para rolar;Molduras novas',
    '0.2.16': 'h:preparo|Subir pela média|Use a média em vez de rolar;A conta guarda o tema e o fundo',
    '0.2.15': 'e:transf-criacao|Criador de token|Molduras por elemento e raça',
    '0.2.14': 'c:sangramento|Modo sessão|Vida, mana e testes numa página;Condições com a regra do livro',
    '0.2.13': 'h:disparo-preciso|Rolar da ficha|Toque no total para rolar;Botão de desfazer;Ajuda para subir de nível',
    '0.2.12': 'm:passos-leves|Mais suave|Seções abrem sem pular;Barra de rolagem nova',
    '0.2.11': 'e:visao-agua|Ajuste o fundo|Arraste e aproxime o papel de parede',
    '0.2.10': 'e:petalas-ar|Papel de parede|A sua imagem em todas as telas',
    '0.2.9': 'm:invocar-espirito-da-natureza-i|Ficha em PDF|Completa, no estilo do grimório',
    '0.2.8': 'e:cristal-agua|Dados de resina|Um estilo para cada mana',
    '0.2.7': 'm:fado|Dados 3D|Do d3 ao d100, até 12 por vez;Recorte a foto do personagem',
    '0.2.6': 'e:estrela-criacao|Temas das manas|Oito temas com animação;Foto do personagem;Modo desempenho',
    '0.2.5.1': 'h:talento-marcial|Talentos do livro|Escolha e o texto vem pronto;Raça e origem se preenchem;Versão para Windows',
    '0.2.5': 'h:arma-abencoada|Armas e amigos|Armas e armaduras do livro;Espaços em Corpo, Cinto e Bolsa;Aba Amigos',
    '0.2.4': 'e:projetil-luz|Compartilhar ficha|Mande a ficha por link;Importe a de um amigo',
    '0.2.3': 'e:tempo-luz|Avisos de versão|O app avisa quando sai uma nova',
    '0.2.2': 'e:mente-ar|Escrever melhor|Sugestões no teclado;Raça e origem em lista',
    '0.2.1': 'm:golpe-veloz|Mais leve|Rolagem e abertura mais rápidas',
    '0.2.0': 'm:thenebris-hudur|O começo|Visual de grimório;Vários personagens;Cálculos automáticos;Conta na nuvem e Android'
  };
  const PASTA = { m: 'magias', h: 'habilidades', e: 'efeitos', c: 'condicoes' }, VER = 'ficha:notasver', PRIMEIRAS = 8;
  const GR = { novo: 'Novidades', mapa: 'No mapa', fix: 'Corrigido' };
  const IC = { novo: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z', mapa: 'M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7zM9 4v13M15 7v13', fix: 'M12 3l8 3v6c0 5-3.4 7.8-8 9-4.6-1.2-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5' };
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
  const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1);
  function resumo(v, l) { const [im, t, r] = (R[v] || '').split('|'); return { im: im ? `./${PASTA[im[0]]}/${im.slice(2)}.webp` : './logo.webp', t: t || 'Novidades', r: r ? r.split(';') : l.slice(0, 4).map(x => x.split(/[.:]/)[0]) }; }
  /* "0.46.0.1" = 0.46.0, revisão 1 */
  const nome = v => { const p = v.split('.'); return { n: p.slice(0, 3).join('.'), rev: p[3] || '' }; };
  const numero = v => { const { n, rev } = nome(v); return n + (rev ? ` · revisão ${rev}` : ''); };
  /* cada nota vai para o seu assunto; "Título: texto" vira título e texto */
  function separa(l) {
    const g = { novo: [], mapa: [], fix: [] };
    for (let x of l) {
      const k = /^corri(gid|ge|ções)/i.test(x) ? 'fix' : /^(no |o )?mapa\b|^sala online|^na sala/i.test(x) ? 'mapa' : 'novo';
      if (k !== 'novo') x = maiuscula(x.replace(/^(Corrigido|Mapa): /, ''));
      const m = x.match(/^([^.:"“(]{3,44}): (.+)$/s); g[k].push(m ? [m[1], maiuscula(m[2])] : ['', x]);
    }
    return Object.entries(g).filter(([, a]) => a.length);
  }
  const curtas = r => `<ul class="nx-c">${r.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const inteiras = l => `<div class="nx-i">${separa(l).map(([k, a]) => `<div class="nx-g ${k}"><h4>${ic(k)}${GR[k]}</h4>${a.map(([t, x]) => `<p>${t ? `<b>${esc(t)}</b>` : ''}${esc(x)}</p>`).join('')}</div>`).join('')}</div>`;
  const serie = v => { const [, b] = v.split('.').map(Number); return b >= 40 ? '' : b >= 10 ? `0.${Math.floor(b / 10) * 10} a 0.${Math.floor(b / 10) * 10 + 9}` : '0.2 a 0.9'; };

  function abre() {
    let vista = null, modo = 'r'; try { vista = localStorage.getItem('ficha:notas'); if (localStorage.getItem(VER) === 'c') modo = 'c'; } catch (e) { /* sem armazenamento */ }
    const ate = NOTAS.findIndex(n => n[0] === vista), novas = ate > 0 ? ate : 0;   // as que saíram depois da última vista; quem abre pela primeira vez não tem nada marcado
    const [v0, l0] = NOTAS[0], r0 = resumo(v0, l0), n0 = nome(v0);
    const texto = i => { const [v, l] = NOTAS[i]; return modo === 'c' ? inteiras(l) : curtas(resumo(v, l).r); };
    const cartao = i => { const [v, l] = NOTAS[i], r = resumo(v, l); return `<div class="nx-v${i < novas ? ' nova' : ''}" data-nx="${i}">${i ? `<div class="nx-t"><img src="${r.im}" alt="" loading="lazy" onerror="this.src='./logo.webp'"><span><small>${numero(v)}${i < novas ? '<i>Nova</i>' : ''}</small><b>${esc(r.t)}</b></span></div>` : ''}<div class="nx-x">${texto(i)}</div></div>`; };
    const lista = (de, fim) => { let h = ''; for (let i = de; i < fim; i++) { const s = serie(NOTAS[i][0]); if (i && s && s !== serie(NOTAS[i - 1][0])) h += `<p class="nx-s">Versões ${s}</p>`; h += cartao(i); if (!i && NOTAS.length > 1) h += '<p class="nx-s">Antes desta</p>'; } return h; };
    const seg = () => `<div class="nx-seg ${modo}" role="group" aria-label="Como ler as notas">${[['r', 'Resumo'], ['c', 'Completa']].map(([k, t]) => `<button type="button" data-nxa="${k}" aria-pressed="${modo === k}">${t}</button>`).join('')}</div>`;
    const fim = Math.min(NOTAS.length, Math.max(PRIMEIRAS, novas + 1));
    const m = modal(`<div class="nx-corpo"><div class="nx-l"><img class="nx-bg" src="${r0.im}" alt=""><img class="nx-em" src="${r0.im}" alt="" onerror="this.src='./logo.webp'"><div class="nx-h"><small>Notas de atualização</small><b>${n0.n}</b><em>${VERSAO.fase}${n0.rev ? ` · revisão ${n0.rev}` : ''}</em><h2>${esc(r0.t)}</h2>${novas > 1 ? `<p>${novas} versões novas para você</p>` : ''}</div></div>
      <div class="nx-d"><div class="nx-top">${seg()}</div><div class="nx-ls">${lista(0, fim)}</div>${fim < NOTAS.length ? `<button type="button" class="btn o nx-mais" data-nxa="mais">Ver as ${NOTAS.length - fim} versões anteriores</button>` : ''}</div></div><div class="nx-pe"><button type="button" class="btn main" data-fecha>Continuar</button></div>`);
    m.querySelector('.mbox').classList.add('ntw'); const q = s => m.querySelector(s);
    m.addEventListener('click', e => {
      const b = e.target.closest('[data-nxa]'); if (!b) return; const a = b.dataset.nxa;
      if (a === 'mais') { b.remove(); q('.nx-ls').insertAdjacentHTML('beforeend', lista(fim, NOTAS.length)); return; }
      if (a === modo) return; modo = a; try { localStorage.setItem(VER, a); } catch (x) { /* só nesta vez */ }
      const s = q('.nx-seg'); s.className = 'nx-seg ' + a; s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.nxa === a));
      /* o cartão que está sendo lido fica no lugar: o resto da lista muda de altura */
      const rola = getComputedStyle(q('.nx-d')).overflowY === 'auto' ? q('.nx-d') : q('.nx-corpo'), topo = q('.nx-top').getBoundingClientRect().bottom, L = [...m.querySelectorAll('.nx-v')], lido = L.find(c => c.getBoundingClientRect().bottom > topo + 30) || L[0], y = lido.getBoundingClientRect().top;
      L.forEach(c => { c.querySelector('.nx-x').innerHTML = texto(+c.dataset.nx); }); if (rola.scrollTop > 0) rola.scrollTop += lido.getBoundingClientRect().top - y;
    });
    try { localStorage.setItem('ficha:notas', VERSAO.numero); } catch (e) { /* sem armazenamento */ } const p = document.getElementById('nnov'); if (p) p.remove();
  }
  window.notas = abre; window.NotasResumo = R;
})();
