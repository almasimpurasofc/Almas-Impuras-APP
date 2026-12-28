/* Armas, armaduras e escudos do livro (Almas Impuras 2e, Equipamentos, p. 45–48).
   ARMAS: [nome, dano, propriedades, espaços, custo] por grupo. ARMADURAS: [nome, CA, Força mín., espaços, penalidade, custo] por grupo.
   Escolher um item na ficha só preenche os campos: tudo continua editável (armas com modificações próprias). */
const ARMAS=[
  ['Armas simples corpo a corpo',[
    ['Adaga','1d4 Pf','Acuidade, Arremesso 3 m., Leve, Flexível (1d4 Ct), Oculta','0,5','2 PO'],
    ['Azagaia','1d6 Pf','Arremesso 9 m.','1','5 PP'],
    ['Cajado','1d6 Cc','Dupla (1d4 Ct), Arma de Monge','1','–'],
    ['Clava','1d4 Cc','Leve','1','–'],
    ['Clava Grande','1d8 Cc','Duas Mãos','1','2 PP'],
    ['Foice','1d4 Ct','Acuidade, Leve','0,5','1 PO'],
    ['Golpe Desarmado','1 Cc','Acuidade, Leve','',''],
    ['Lança','1d6 Pf','Arremesso 6 m.','1','1 PO'],
    ['Maça','1d6 Cc','Brutal (d6)','1','6 PO'],
    ['Machadinha','1d6 Ct','Arremesso 3 m., Leve','0,5','5 PO'],
    ['Manopla','1d3 Cc','Luva, Leve, Especial','','2 PO'],
    // descrita no livro junto das armaduras, sem linha na tabela: preço e peso (2,5 kg = 0,5 espaço) do Pathfinder 1e
    ['Manopla de Segurança','1d3 Cc','Luva, Leve, Especial','0,5','8 PO'],
    ['Martelo Leve','1d4 Cc','Arremesso 6 m., Leve','0,5','2 PO']]],
  ['Armas simples à distância',[
    ['Arco Curto','1d6 Pf','Alcance 18 m., Duas Mãos, Munição (Flecha)','1','25 PO'],
    ['Besta Leve','1d8 Pf','Alcance 36 m., Duas Mãos, Munição (Virote), Recarga','1','25 PO'],
    ['Dardo','1d4 Pf','Acuidade, Arremesso 6 m., Leve','0,5','5 PC'],
    ['Funda','1d4 Ct','Alcance 15 m., Munição (Bala)','0,5','1 PP']]],
  ['Armas marciais corpo a corpo',[
    ['Alabarda','1d10 Ct','Duas Mãos, Derrubar, Flexível (1d10 Pf), Pesada','1','60 PO'],
    ['Chicote','1d4 Ct','Acuidade, Derrubar, Desarmar, Extensão, Leve','1','5 PO'],
    ['Cimitarra','1d6 Ct','Acuidade, Fixação, Leve','1','25 PO'],
    ['Espada Curta','1d6 Ct','Acuidade, Arma de Monge, Flexível (1d6 Pf), Leve','1','10 PO'],
    ['Espada Longa','1d8 Ct','Flexível (1d8 Pf)','1','15 PO'],
    ['Glaive','1d10 Ct','Duas Mãos, Extensão, Pesada','1','20 PO'],
    ['Lança de Cavalaria','1d10 Pf','Duas Mãos, Extensão, Montado, Pesada','1','15 PO'],
    ['Lança Longa','1d8 Pf','Duas Mãos, Extensão, Pesada, Especial','1','15 PO'],
    ['Maça Estrela','1d8 Pf','Flexível (1d8 Cc)','1','15 PO'],
    ['Machado de Guerra','1d8 Ct','Brutal (d8)','1','20 PO'],
    ['Malho','1d10 Cc','Brutal (d8), Duas Mãos, Pesada','1','30 PO'],
    ['Mangual','1d8 Cc','Desarmar','1','8 PO'],
    ['Martelo de Guerra','1d8 Cc','Empurrar','1','15 PO'],
    ['Montante','2d6 Ct','Brutal (d6), Duas Mãos, Pesada','1','30 PO'],
    ['Sabre','1d6 Pf','Acuidade, Fixação, Aparar','1','25 PO'],
    ['Tridente','1d8 Pf','Arremesso 6 m., Desarmar','1','15 PO']]],
  ['Armas marciais à distância',[
    ['Arco Longo','1d8 Pf','Alcance 30 m., Duas Mãos, Munição (Flecha)','1','50 PO'],
    ['Besta de Mão','1d6 Pf','Alcance 9 m., Leve, Munição (Virote), Recarga','1','75 PO'],
    ['Besta Pesada','1d10 Pf','Alcance 33 m., Brutal (d8), Duas Mãos, Munição (Virote), Pesada, Recarga','1','50 PO'],
    ['Zarabatana','1d3 Pf','Alcance 7,5 m., Munição (Agulha), Recarga','0,5','10 PO']]],
  ['Armas exóticas corpo a corpo',[
    ['Broquel','1d4 Cc','Leve','0,5','5 PO'],
    ['Escudo Médio','1d6 Cc','','1','10 PO'],
    ['Escudo de Corpo','1d8 Cc','Duas Mãos, Pesada','1','150 PO'],
    ['Katana','1d8 Ct','Acuidade','1','50 PO'],
    ['Naginata','1d8 Pf','Acuidade, Duas Mãos, Extensão, Pesada','1','60 PO'],
    ['Ōdachi','2d4 Ct','Acuidade, Duas Mãos, Pesada','1','60 PO'],
    ['Wakizashi','1d6 Ct','Acuidade, Especial, Leve','1','30 PO']]]
];
const ARMADURAS=[
  ['Armaduras leves','1 minuto para vestir ou despir',[
    ['Acolchoada','11 + Des','','1','-1','5 PO'],
    ['Couro','11 + Des','','1','0','10 PO'],
    ['Couro Batido','12 + Des','','1','-1','25 PO']]],
  ['Armaduras médias','5 minutos para vestir ou despir',[
    ['Gibão de Peles','13 + Des (máx. 2)','','2','-2','15 PO'],
    ['Brunea','14 + Des (máx. 2)','','2','-4','50 PO'],
    ['Cota de Malha Parcial','15 + Des (máx. 2)','13','2','-3','150 PO'],
    ['Couraça de Peitoral','15 + Des (máx. 2)','13','2','-5','200 PO'],
    ['Placas Parcial','16 + Des (máx. 2)','13','2','-4','400 PO']]],
  ['Armaduras pesadas','10 minutos para vestir ou despir',[
    ['Loriga Segmentada','15','13','3','-4','200 PO'],
    ['Cota de Malha','17','15','3','-5','250 PO'],
    ['Armadura de Talas','18','15','3','-6','600 PO'],
    ['Armadura Completa','19','17','3','-7','1.500 PO']]],
  ['Escudos','Ação de Movimento para prender ou desprender',[
    ['Broquel','+1','','0,5','0','5 PO'],
    ['Escudo Médio','+2','','1','-1','10 PO'],
    ['Escudo de Corpo','+3','13','2','-4','150 PO']]]
];
// textos curtos das propriedades (aba Sistema e dica ao escolher)
const PROPS={'Acuidade':'Usa o mod. de Destreza em vez do de Força nas jogadas de ataque.',
  'Alcance':'Ataques à distância sem penalidade até o alcance; −2 a cada incremento além dele (até 6 incrementos).',
  'Aparar':'Empunhando só esta arma em uma mão, sem outra arma nem escudo: +1 na CA contra ataques corpo a corpo.',
  'Arremesso':'Pode ser arremessada (alcance indicado; −2 a cada incremento além, até 6). Usa o mod. de Força no ataque e no dano.',
  'Arma de Monge':'Monges podem usá-la como arma de monge.',
  'Brutal':'No acerto crítico, rola um dado de dano adicional (entre parênteses).',
  'Derrubar':'+2 no teste da manobra derrubar.','Desarmar':'+2 no teste da manobra desarmar.',
  'Duas Mãos':'Exige as duas mãos para empunhar e atacar.',
  'Dupla':'Duas extremidades: ataque adicional com a outra, como se lutasse com duas armas (dano entre parênteses).',
  'Empurrar':'+2 no teste da manobra empurrar.',
  'Especial':'Regras próprias na descrição da arma.',
  'Extensão':'Alcance +1,5 m (também nos ataques de oportunidade); −2 contra criaturas a até 1,5 m.',
  'Fixação':'+2 na salvaguarda contra a manobra desarmar que mire esta arma.',
  'Flexível':'Pode usar o dano normal ou o dano flexível (entre parênteses).',
  'Leve':'Não ganha benefício com as duas mãos; com Arremesso, pode usar Destreza no ataque à distância.',
  'Luva':'Sempre equipada nas mãos; não pode ser desarmado. A mão precisa estar desocupada para atacar.',
  'Montado':'Montado, pode segurar esta arma com uma mão.',
  'Munição':'Precisa da munição indicada; cada ataque gasta uma. Após a luta, 1 minuto recupera metade das que erraram.',
  'Oculta':'Escondida em luva, bota, bengala...; sacar ou guardar é Ação Bônus. Achar numa revista: Investigação CD 20.',
  'Pesada':'Criaturas Pequenas ou Minúsculas recebem Perdição nos ataques com ela.',
  'Recarga':'Depois de cada ataque, recarregar exige Ação de Movimento ou Ação Bônus.'};

// descrição própria da arma (vai para o campo Descrição ao pôr na ficha)
const ARMA_TX={'Manopla de Segurança':'Tem correntes, travas e cintas de couro que prendem a arma à mão. A arma presa recebe +4 nas salvaguardas contra Desarmar. Prender ou soltar a arma é uma Ação Completa. Com a arma presa, essa mão não faz componentes somáticos (a outra, se estiver livre, faz). Causa o mesmo dano da manopla comum. O preço é de uma só. Com uma armadura que já tem manoplas, ela substitui a da armadura e não ocupa espaço.'};

const POCOES=[
  {n:'Poção de Vida Menor',d:'Ao beber, você restaura 1d8 + 2 Pontos de Vida.',e:'0,5',k:'50 PO'},
  {n:'Poção de Mana Menor',d:'Ao beber, você restaura 1d8 + 2 Pontos de Mana.',e:'0,5',k:'50 PO'}
];

// Corrige o cadastro anterior sem sobrescrever itens homônimos personalizados.
function corrigirPocao(r){
  if(String(r?.e)==='2' && POCOES.some(p=>p.n===r.n && p.k===r.k && p.d===r.d))r.e='0,5';
  return r;
}
