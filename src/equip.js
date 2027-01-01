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
    ['Lança de Cavalaria','1d10 Pf','Duas Mãos, Extensão, Montaria, Pesada','1','15 PO'],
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
    ['Escudo Leve de Madeira','1d4 Cc','Leve','0,5','3 PO'],
    ['Escudo Leve de Aço','1d4 Cc','Leve','0,5','9 PO'],
    ['Escudo Pesado de Madeira','1d6 Cc','','1','7 PO'],
    ['Escudo Pesado de Aço','1d6 Cc','','1','20 PO'],
    ['Escudo de Corpo','1d8 Cc','Duas Mãos, Pesada','1','30 PO'],
    ['Katana','1d8 Ct','Acuidade','1','50 PO'],
    ['Naginata','1d8 Pf','Acuidade, Duas Mãos, Extensão, Pesada','1','60 PO'],
    ['Ōdachi','2d4 Ct','Acuidade, Duas Mãos, Pesada','1','60 PO'],
    ['Wakizashi','1d6 Ct','Acuidade, Especial, Leve','1','30 PO']]]
];
const ARMADURAS=[
  ['Armaduras leves','1 minuto para vestir ou despir',[
    ['Acolchoada','11 + Des (máx. 8)','','1','-1','5 PO'],
    ['Couro','11 + Des (máx. 6)','','1','0','10 PO'],
    ['Couro Batido','12 + Des (máx. 5)','','1','-1','25 PO'],
    ['Camisão de Malha','13 + Des (máx. 4)','13','1','-2','100 PO']]],
  ['Armaduras médias','5 minutos para vestir ou despir',[
    ['Gibão de Peles','13 + Des (máx. 4)','','2','-3','15 PO'],
    ['Brunea','14 + Des (máx. 3)','','2','-4','50 PO'],
    ['Cota de Malha','15 + Des (máx. 2)','13','2','-5','150 PO'],
    ['Couraça de Peitoral','15 + Des (máx. 3)','13','2','-4','200 PO']]],
  ['Armaduras pesadas','10 minutos para vestir ou despir',[
    ['Loriga Segmentada','17 + Des (máx. 1)','15','3','-6','250 PO'],
    ['Armadura de Talas','17','15','3','-7','200 PO'],
    ['Meia Armadura','18','15','3','-7','600 PO'],
    ['Armadura Completa','19 + Des (máx. 1)','17','3','-6','1.500 PO']]],
  ['Escudos','Ação de Movimento para prender ou desprender',[
    ['Broquel','+1','','0,5','-1','5 PO'],
    ['Escudo Leve de Madeira','+1','','0,5','-1','3 PO'],
    ['Escudo Leve de Aço','+1','','0,5','-1','9 PO'],
    ['Escudo Pesado de Madeira','+2','','1','-2','7 PO'],
    ['Escudo Pesado de Aço','+2','','1','-2','20 PO'],
    ['Escudo de Corpo','+4 (Des máx. 2)','13','2','-5','30 PO']]],
  ['Acessórios','Postos na armadura ou no escudo',[
    ['Cravos para Armadura','','','0,5','','50 PO'],
    ['Cravos para Escudo','','','0,5','','10 PO']]]
];
// descrição das armaduras que têm regra própria (vai para o campo Descrição ao pôr na ficha)
const ESC_LEVE='A mão que o segura ainda pode carregar outro item, mas não empunhar uma arma. Madeira e aço protegem igual, mas efeitos que só afetam metal não atingem os de madeira.',ESC_PES='Ocupa a mão por completo: você não pode usá-la para mais nada. Madeira e aço protegem igual, mas efeitos que só afetam metal não atingem os de madeira.';
const ARMADURA_TX={'Broquel':'Preso ao antebraço, deixa a mão livre, inclusive para usar arcos e bestas. Se atacar com uma arma empunhada nessa mão, você recebe −1 no ataque. Fazer isso, ou usar a mão para componentes Somáticos, tira o bônus do broquel na CA até o início do seu próximo turno.',
  'Escudo Leve de Madeira':ESC_LEVE,'Escudo Leve de Aço':ESC_LEVE,'Escudo Pesado de Madeira':ESC_PES,'Escudo Pesado de Aço':ESC_PES,
  'Camisão de Malha':'Camisa de anéis de metal que cobre apenas o tronco. É a mais resistente das armaduras leves.',
  'Escudo de Corpo':'Enquanto usa este escudo: −2 nas jogadas de ataque e deslocamento 1,5 m menor, somado à redução da armadura. Prender ou desprender exige uma Ação Padrão.',
  'Cravos para Armadura':'Quando você obtém sucesso na manobra Agarrar, o alvo sofre 1d6 de dano perfurante. Também servem como arma marcial corpo a corpo com a propriedade Leve: 1d6 Pf.',
  'Cravos para Escudo':'Postos em um escudo leve ou pesado. O dado de dano do escudo usado como arma sobe um passo (leve 1d6, pesado 1d8) e o dano passa a ser perfurante.'};
/* valores dos livros anteriores: a linha da ficha que ainda está igual a eles (ninguém mexeu) passa aos do livro 0.2 */
const ARMADURA_ANT={'Acolchoada':['11 + Des','-1'],'Couro':['11 + Des','0'],'Couro Batido':['12 + Des','-1'],'Gibão de Peles':['13 + Des (máx. 2)','-2'],'Brunea':['14 + Des (máx. 2)','-4'],'Couraça de Peitoral':['15 + Des (máx. 2)','-5'],
  'Loriga Segmentada':['15','-4'],'Cota de Malha':['17','-5'],'Armadura de Talas':['18','-6'],'Armadura Completa':['19','-7'],'Broquel':['+1','0'],'Escudo de Corpo':['+3','-4']};
// textos curtos das propriedades (aba Sistema e dica ao escolher)
const PROPS={'Acuidade':'Usa o mod. de Destreza em vez do de Força nas jogadas de ataque.',
  'Alcance':'Ataques à distância sem penalidade até o alcance; −2 a cada incremento além dele (até 6 incrementos).',
  'Aparar':'Empunhando só esta arma em uma mão, sem outra arma nem escudo: +1 na CA contra ataques corpo a corpo.',
  'Arremesso':'Pode ser arremessada (alcance indicado; −2 a cada incremento além, até 6). Usa o mod. de Força no ataque e no dano.',
  'Arma de Monge':'Monges podem usá-la como arma de monge.',
  'Brutal':'No acerto crítico, rola um dado de dano adicional (entre parênteses).',
  'Derrubar':'+2 no Teste de Manobra para Derrubar com esta arma.','Desarmar':'+2 no Teste de Manobra para Desarmar com esta arma.',
  'Duas Mãos':'Exige as duas mãos para empunhar e atacar.',
  'Dupla':'Duas extremidades: ataque adicional com a outra, como se lutasse com duas armas (dano entre parênteses).',
  'Empurrar':'+2 no Teste de Manobra para Empurrar com esta arma.',
  'Especial':'Regras próprias na descrição da arma.',
  'Extensão':'Alcance +1,5 m (também nos ataques de oportunidade); −2 contra criaturas a até 1,5 m.',
  'Fixação':'+2 na Defesa de Manobra contra Desarmar que mire esta arma.',
  'Flexível':'Pode usar o dano normal ou o dano flexível (entre parênteses).',
  'Leve':'Não ganha benefício com as duas mãos; com Arremesso, pode usar Destreza no ataque à distância.',
  'Luva':'Sempre equipada nas mãos; não pode ser desarmado. A mão precisa estar desocupada para atacar.',
  'Montaria':'Montado, pode segurar esta arma com uma mão.','Montado':'Montado, pode segurar esta arma com uma mão.',
  'Munição':'Precisa da munição indicada; cada ataque gasta uma. Após a luta, 1 minuto recupera metade das que erraram.',
  'Oculta':'Escondida em luva, bota, bengala...; sacar ou guardar é Ação de Movimento. Achar numa revista: Percepção CD 20.',
  'Pesada':'Criaturas Pequenas ou Minúsculas recebem Perdição nos ataques com ela.',
  'Recarga':'Depois de cada ataque, recarregar exige Ação de Movimento ou Ação Bônus.'};

// descrição própria da arma (vai para o campo Descrição ao pôr na ficha)
const ARMA_TX={'Lança Longa':'Não sofre a penalidade da Extensão contra criaturas a 1,5 m.',
  'Manopla':'O ataque com a manopla conta como ataque desarmado, e com ela você é considerado armado. Use o maior entre o dado da manopla e o do seu golpe desarmado. Esse ataque não tem Acuidade.',
  'Wakizashi':'Ao lutar com duas armas, você soma o modificador de Força inteiro ao dano dela, em vez de metade.',
  'Manopla de Segurança':'Correntes, travas e cintas de couro prendem a arma à mão: a arma presa recebe +10 na Defesa de Manobra contra Desarmar. Prender ou soltar a arma é uma Ação Completa. Com a arma presa, essa mão não faz componentes somáticos (a outra, se estiver livre, faz). Causa o mesmo dano e tem as mesmas propriedades da manopla comum. O preço é de uma só. O espaço só conta com armadura leve, Couraça de Peitoral ou sem armadura; nas outras, ela substitui a manopla da armadura.'};

const POCOES=[
  {n:'Poção de Vida Menor',d:'Ao beber, você restaura 1d8 + 2 Pontos de Vida.',e:'0,5',k:'50 PO'},
  {n:'Poção de Mana Menor',d:'Ao beber, você restaura 1d8 + 2 Pontos de Mana.',e:'0,5',k:'50 PO'}
];

// Corrige o cadastro anterior sem sobrescrever itens homônimos personalizados.
function corrigirPocao(r){
  if(String(r?.e)==='2' && POCOES.some(p=>p.n===r.n && p.k===r.k && p.d===r.d))r.e='0,5';
  return r;
}

/* armaduras e escudos com os números dos livros anteriores, sem nada mudado à mão, recebem os do livro 0.2 */
function corrigirArmadura(r){
  // o Escudo Médio saiu do livro (0.51.1); o de quem já tem continua, com a penalidade do escudo pesado
  if(r&&r.n==='Escudo Médio'&&r.c==='+2'&&String(r.x)==='-1')r.x='-2';
  const a=r&&ARMADURA_ANT[r.n],g=a&&ARMADURAS.findIndex(x=>x[2].some(l=>l[0]===r.n));
  if(a&&r.c===a[0]&&String(r.x)===a[1]){const n=linhaDoLivro('arv',g,ARMADURAS[g][2].findIndex(l=>l[0]===r.n));if(r.c!==n.c||String(r.x)!==n.x)Object.assign(r,{c:n.c,m:n.m,f:n.f,x:n.x,l:n.l,p:n.p,k:n.k,lv:n.lv},n.t&&!r.t?{t:n.t}:{})}
  return r;
}
function corrigirArma(r){if(r&&r.n==='Manopla de Segurança'&&/\+4 nas salvaguardas contra Desarmar/.test(r.t||''))r.t=ARMA_TX[r.n];return r}
