/* Mapa próprio · Pathfinder 1e, tabelas. Só números e nomes, conferidos com os livros do dono (Livro Básico, Guia Avançado do Jogador, Combate e Magia).
   PF_PER = [nome, atributo, 1 = penalidade de armadura, 1 = só treinada]. PF_CL: dv dado de vida, p graduações por nível, b bônus base por nível,
   s = resistências boas (Fort, Ref, Von), per = perícias de classe (posição em PF_PER), mg = [tabela de magias por dia, atributo, 'prep' prepara | 'esp' espontâneo].
   PF_MG: 20 níveis; cada letra é um nível de magia ('-' = ainda não tem). PF_MG0: a primeira letra é o nível 0. Raça ou classe nova entra aqui. */
const PF_AT = [['for', 'For', 'Força'], ['des', 'Des', 'Destreza'], ['con', 'Con', 'Constituição'], ['int', 'Int', 'Inteligência'], ['sab', 'Sab', 'Sabedoria'], ['car', 'Car', 'Carisma']];
const PF_TAM = [['Minúsculo', 8], ['Diminuto', 4], ['Miúdo', 2], ['Pequeno', 1], ['Médio', 0], ['Grande', -1], ['Enorme', -2], ['Imenso', -4], ['Colossal', -8]];   // na CA e no ataque; nas manobras o sinal troca
const PF_PER = [['Acrobacia', 'des', 1], ['Adestrar Animais', 'car', 0, 1], ['Apresentação', 'car'], ['Arte da Fuga', 'des', 1], ['Artes Mágicas', 'int', 0, 1], ['Avaliação', 'int'], ['Blefar', 'car'], ['Cavalgar', 'des', 1], ['Conhecimento (arcano)', 'int', 0, 1], ['Conhecimento (engenharia)', 'int', 0, 1], ['Conhecimento (exploração)', 'int', 0, 1], ['Conhecimento (geografia)', 'int', 0, 1], ['Conhecimento (história)', 'int', 0, 1], ['Conhecimento (local)', 'int', 0, 1], ['Conhecimento (natureza)', 'int', 0, 1], ['Conhecimento (nobreza)', 'int', 0, 1], ['Conhecimento (planos)', 'int', 0, 1], ['Conhecimento (religião)', 'int', 0, 1], ['Cura', 'sab'], ['Diplomacia', 'car'], ['Disfarce', 'car'], ['Escalar', 'for', 1], ['Furtividade', 'des', 1], ['Intimidação', 'car'], ['Linguística', 'int', 0, 1], ['Natação', 'for', 1], ['Ofícios', 'int'], ['Operar Mecanismo', 'des', 1, 1], ['Percepção', 'sab'], ['Prestidigitação', 'des', 1, 1], ['Profissão', 'sab', 0, 1], ['Sentir Motivação', 'sab'], ['Sobrevivência', 'sab'], ['Usar Instrumento Mágico', 'car', 0, 1], ['Voar', 'des', 1]];
const PF_MG0 = ['P9', 'M6'], PF_MG = {
  P9: '31-------- 42-------- 421------- 432------- 4321------ 4332------ 44321----- 44332----- 444321---- 444332---- 4444321--- 4444332--- 44444321-- 44444332-- 444444321- 444444332- 4444444321 4444444332 4444444433 4444444444',
  E9: '3-------- 4-------- 5-------- 63------- 64------- 653------ 664------ 6653----- 6664----- 66653---- 66664---- 666653--- 666664--- 6666653-- 6666664-- 66666653- 66666664- 666666653 666666664 666666666',
  S6: '1----- 2----- 3----- 31---- 42---- 43---- 431--- 442--- 543--- 5431-- 5442-- 5543-- 55431- 55442- 55543- 555431 555442 555543 555554 555555',
  M6: '31----- 42----- 43----- 431---- 442---- 543---- 5431--- 5442--- 5543--- 55431-- 55442-- 55543-- 555431- 555442- 555543- 5555431 5555442 5555543 5555554 5555555',
  Q4: '---- ---- ---- 0--- 1--- 1--- 10-- 11-- 21-- 210- 211- 221- 3210 3211 3221 3321 4321 4322 4332 4433'
};
const PF_CL = {
  barbaro: { n: 'Bárbaro', dv: 12, p: 4, b: 1, s: '100', per: [0, 1, 7, 14, 21, 23, 25, 26, 28, 32] },
  bardo: { n: 'Bardo', dv: 8, p: 6, b: .75, s: '011', per: [0, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 26, 28, 29, 30, 31, 33], mg: ['S6', 'car', 'esp'] },
  clerigo: { n: 'Clérigo', dv: 8, p: 2, b: .75, s: '101', per: [4, 5, 8, 12, 15, 16, 17, 18, 19, 24, 26, 30, 31], mg: ['P9', 'sab', 'prep'] },
  druida: { n: 'Druida', dv: 8, p: 4, b: .75, s: '101', per: [1, 4, 7, 11, 14, 18, 21, 25, 26, 28, 30, 32, 34], mg: ['P9', 'sab', 'prep'] },
  feiticeiro: { n: 'Feiticeiro', dv: 6, p: 2, b: .5, s: '001', per: [4, 5, 6, 8, 23, 26, 30, 33, 34], mg: ['E9', 'car', 'esp'] },
  guerreiro: { n: 'Guerreiro', dv: 10, p: 2, b: 1, s: '100', per: [1, 7, 9, 10, 21, 23, 25, 26, 30, 32] },
  ladino: { n: 'Ladino', dv: 8, p: 8, b: .75, s: '010', per: [0, 2, 3, 5, 6, 10, 13, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33] },
  mago: { n: 'Mago', dv: 6, p: 2, b: .5, s: '001', per: [4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 24, 26, 30, 34], mg: ['P9', 'int', 'prep'] },
  monge: { n: 'Monge', dv: 8, p: 4, b: .75, s: '111', per: [0, 2, 3, 7, 12, 17, 21, 22, 23, 25, 26, 28, 30, 31] },
  paladino: { n: 'Paladino', dv: 10, p: 2, b: 1, s: '101', per: [1, 4, 7, 15, 17, 18, 19, 26, 30, 31], mg: ['Q4', 'car', 'prep'] },
  patrulheiro: { n: 'Patrulheiro', dv: 10, p: 6, b: 1, s: '110', per: [1, 4, 7, 10, 11, 14, 18, 21, 22, 23, 25, 26, 28, 30, 32], mg: ['Q4', 'sab', 'prep'] },
  alquimista: { n: 'Alquimista', dv: 8, p: 4, b: .75, s: '110', per: [4, 5, 8, 18, 26, 27, 28, 29, 30, 32, 33, 34], mg: ['S6', 'int', 'prep'] },
  bruxo: { n: 'Bruxo', dv: 6, p: 2, b: .5, s: '001', per: [4, 8, 12, 14, 16, 18, 23, 26, 30, 33, 34], mg: ['P9', 'int', 'prep'] },
  cavaleiro: { n: 'Cavaleiro', dv: 10, p: 4, b: 1, s: '100', per: [1, 6, 7, 19, 21, 23, 25, 26, 30, 31] },
  convocador: { n: 'Convocador', dv: 8, p: 2, b: .75, s: '001', per: [1, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 24, 26, 30, 33, 34], mg: ['S6', 'car', 'esp'] },
  inquisidor: { n: 'Inquisidor', dv: 8, p: 6, b: .75, s: '101', per: [4, 6, 7, 8, 10, 14, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 28, 30, 31, 32], mg: ['S6', 'sab', 'esp'] },
  oraculo: { n: 'Oráculo', dv: 8, p: 4, b: .75, s: '001', per: [4, 12, 16, 17, 18, 19, 26, 30, 31], mg: ['E9', 'car', 'esp'] },
  pistoleiro: { n: 'Pistoleiro', dv: 10, p: 4, b: 1, s: '110', per: [0, 1, 6, 7, 9, 13, 18, 21, 23, 25, 26, 28, 29, 30, 32] },
  ninja: { n: 'Ninja', dv: 8, p: 8, b: .75, s: '010', per: [0, 2, 3, 5, 6, 13, 15, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33] },
  samurai: { n: 'Samurai', dv: 10, p: 4, b: 1, s: '100', per: [1, 6, 7, 19, 21, 23, 25, 26, 30, 31] },
  magus: { n: 'Magus', dv: 8, p: 2, b: .75, s: '101', per: [4, 7, 8, 10, 16, 21, 25, 26, 30, 33, 34], mg: ['M6', 'int', 'prep'] }
};
