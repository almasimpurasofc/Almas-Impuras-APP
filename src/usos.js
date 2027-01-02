/* Habilidades e recursos (0.9.5): cartão da ficha logo depois de Classes e níveis.
   - Habilidades de classe e talentos com usos (livro, cap. 3 e 6): ao escolher a classe aparecem sozinhas, com o
     máximo pelo nível e pelos modificadores. Ficam em S.ss.cont ({n,v,max,hab}), a mesma lista dos contadores do modo
     sessão, e a extensão do Owlbear lê e grava pelo nome (mesmos nomes da `habilidades.js` da extensão: não mudar
     sem mudar lá). Mexer no máximo à mão deixa fixo (`mf`).
   - Barras (com máximo, cor) e contadores do jogador, na mesma lista, no cartão "Vida, Mana, Defesa e Outros" (#outx).
   - Paladino: S.dv = {d:[deuses], m:[magias divinas], g: a gratuita no nível atual}. Deuses do livro ou escritos; a Magia Divina é marcada no
     Grimório com ✠ (só Paladino de 2º nível), uma por categoria.
   Um só Descanso devolve os usos (a Resiliência volta até a metade). */
(function () {
  const soLe = () => VER && !VER.ed;   // vendo a ficha de outro só para ler
  const nrm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const pos = x => Math.max(0, x);
  const DEUSES = [['Aqua', 'Cura Acelerada', 'Água'], ['Ignis', 'Arma Flamejante', 'Fogo'], ['Tharion', 'Escudo Rochoso', 'Terra'],
    ['Thenebris', 'Inferioridade', 'Trevas'], ['Tonitrus', 'Precisão Elétrica', 'Eletricidade'], ['Tyfã', 'Passos do Vento', 'Ar']];
  const TERRENOS = ['Aquático','Deserto','Floresta','Frio','Montanha','Pântano','Planície','Selva','Subterrâneo','Urbano'];
  const FERR = ['Alfaiate', 'Carpinteiro', 'Coureiro', 'Cozinheiro', 'Escriba', 'Ferreiro', 'Joalheiro', 'Oleiro', 'Pedreiro', 'Pintor', 'Serralheiro', 'Vidreiro'];   // Monge: ferramenta de artesão
  const CAT_MD = [[10, 'Lendária'], [7, 'Sagrada'], [4, 'Incomum'], [2, 'Comum']];
  /* [id, nome no contador, classe, nível mínimo, máximo(nv, md), descrição] (o mesmo da extensão) */
  const H = [
    ['presa', 'Presa', 'Caçador', 1, nv => 1 + (nv>=4) + (nv>=7) + (nv>=10), 'Presa Jurada: marque uma criatura na mesa. +1 no ataque e dano, mais 1 no 3º, 6º e 9º nível.'],
    ['flechas-runicas','Munições','Caçador',3,(nv,md)=>pos(md.sab+Math.floor(nv/2)), 'Munições Rúnicas: modificador de Sabedoria + metade do nível. Vinculadas à sua mana primordial ou à de um aliado que toque a munição, até o próximo descanso ou 24 horas.'],
    ['armadilhas','Armadilhas','Caçador',1,nv=>2+(nv>=4)+(nv>=7)+(nv>=10),'Armadilheiro: armadilhas fabricadas por dia (1 hora cada). Perdem a capacidade no próximo descanso ou após 24 horas.'],
    ['dobras','Dobras','Elementar',4,nv=>2+(nv>=6)+(nv>=8)+(nv>=10),'Dobrador de Essência: 1 dado por dobra. Começa em d4 para Comum e sobe um passo por categoria.'],
    ['foco-caca', 'Foco', 'Caçador', 1, nv => [2, 2, 2, 3, 3, 3, 4, 4, 4, 5][Math.min(10, nv) - 1], 'Foco de Caça: 1 ponto por habilidade de foco (Preparo gasta 2).'],
    ['gaia-espinho','Espinhos','Discípulo de Gaia',1,(nv,m)=>pos(3+m.sab),'Segredo Espinhoso · Chicote de Espinhos sem PM.'],
    ['gaia-perfume','Perfumado','Discípulo de Gaia',1,()=>1+segredos().filter(n=>n===repetivel).length,'Segredo Perfumado · 2 usos diários e mais 1 por repetição.'],
    ['gaia-fruto','Frutos','Discípulo de Gaia',1,()=>1,'Segredo Frutífero · uma vez por Descanso.'],
    ['gaia-invoca', 'Invocar', 'Discípulo de Gaia', 1, () => 1, 'Ligação Primordial: Invocar Espírito da Natureza na maior categoria, sem PM.'],
    ['surto', 'Surto', 'Elementar', 1, () => 1, 'Surto Elemental: 3 + mod. de INT rodadas; recupera mod. de INT + metade do nível em PM.'],
    ['resil', 'Resiliência', 'Escudeiro', 1, (nv, md) => pos(5 + nv + md.con), 'Reduz o dano gastando o mesmo tanto; atingido por ataque recupera. O Descanso devolve até a metade.'],
    ['mente', 'Mente', 'Monge', 2, nv => 2 + (nv >= 4) + (nv >= 7) + (nv >= 10), 'Mente Paciente: +1d4 (1d6 no 5º nível) numa salvaguarda.'],
    ['pal-divina', 'Divina', 'Paladino', 1, () => 1, 'Habilidade Divina da sua divindade, 3 + mod. de CAR rodadas.'],
    ['pal-magia', 'Magia div.', 'Paladino', 2, () => 1, 'Magia Divina sem PM.'],
    ['julgamento', 'Julgamento', 'Paladino', 4, () => 1, 'Indulgência e Julgamento: Ação Padrão, criatura a até 1,5 m com metade ou menos dos PV. Vontade CD 10 + mod. de CAR + metade do nível; falha: 1d6 por nível de paladino do elemento da divindade.'],
    ['kiai', 'Kiai', 'Samurai', 1, (nv, md) => pos(md.sab), 'Kiai: errou o ataque, Ação Bônus, +1d4 na jogada.'],
    ['ketto', 'Kettō', 'Samurai', 3, nv => 1 + (nv>=6) + (nv>=9), 'Kettō · Ação Livre. Desafie uma criatura que possa ver. PV temporários (nível + SAB), +1 nas salvaguardas e na Defesa de Manobra contra o alvo e −2 na CA contra os outros. Pode ativar um Kata de graça, só contra o alvo. Termina se um dos dois cair inconsciente ou morrer, ou no fim do combate.'],
    ['kamae', 'Kamae', 'Samurai', 4, (nv, md) => Math.max(1,md.sab), 'Kamae no Waza · Ação Bônus, 1 minuto. Trocar de postura mantém o tempo e não gasta outro uso. Termina ao cair, ficar incapacitado ou contido.'],
    ['sento', 'Kata', 'Samurai', 2, () => 2, 'Sentō no Kata: Tartaruga (RD Físico e Mágico), Falcão (ataque) ou Tigre (dano), 3 + mod. de SAB rodadas.'],
    ['furia', 'Fúria', 'Berserker', 1, () => 2, 'Fúria Incontrolável: 3 + mod. de CON rodadas (3 + o dobro com Fúria Prolongada). +4 em FOR e CON, +1 em Vontade e −2 na CA. Ao terminar, 1 nível de exaustão.'],
    ['estrategista', 'Estrategista', 'Guerreiro', 2, () => 1, 'Estrategista: ao rolar iniciativa, você e aliados a 9 m movem até 3 m.'],
    ['grito', 'Grito', 'Guerreiro', 7, () => 2, 'Grito de Guerra: aliados a 9 m +1 no ataque até o seu próximo turno.'],
    ['espec-marcial', 'Espec.', 'Guerreiro', 5, nv => Math.floor(nv / 2), 'Especialização Marcial · Ação Bônus ao realizar a ação Atacar: mais um ataque com a mesma arma, sem a Força no dano.'],
    ['resposta', 'Resposta', 'Guerreiro', 8, () => 3, 'Resposta Tática: use a sua Reação para dar uma Reação a mais a um aliado a até 9 m.'],
    ['impulso', 'Impulso', 'Guerreiro', 10, () => 1, 'Impulso Decisivo: uma Ação Padrão a mais (1 por combate).'],
    ['t-fort', 'Fort.', 'Talento:Grande Fortitude Aprimorada', 1, () => 1, 'Role de novo uma salvaguarda de Fortitude. Decida antes de saber se passou e use o segundo resultado.'],
    ['t-ref', 'Ref.', 'Talento:Reflexos Rápidos Aprimorados', 1, () => 1, 'Role de novo uma salvaguarda de Reflexo. Decida antes de saber se passou e use o segundo resultado.'],
    ['t-von', 'Von.', 'Talento:Vontade de Ferro Aprimorada', 1, () => 1, 'Role de novo uma salvaguarda de Vontade. Decida antes de saber se passou e use o segundo resultado.'],
    /* origens (0.52.0): o nível é o do personagem */
    ['o-mistura', 'Mistura', 'Origem:Alquimista', 1, () => 1, 'Ação Padrão e Ação de Movimento: Poção de Cura Menor ou de Mana Menor, que restaura a mais o seu nível de personagem. Gasta os componentes.'],
    ['o-casca', 'Casca', 'Origem:Escravo', 1, () => 1, 'Reduzido a 0 PV sem morrer, você continua de pé até o fim do seu próximo turno, só com uma Ação Padrão ou de Movimento e Ações Livres. Dano sofrido conta como falha.'],
    ['o-bencao', 'Bênção', 'Origem:Filho do Templo', 1, () => 1, '+1d4 num teste de atributo, de perícia ou salvaguarda, depois de rolar e antes de saber o resultado.'],
    ['o-privilegiado', 'Nome', 'Origem:Nobre', 1, () => 1, 'Role de novo Blefar, Diplomacia ou Intimidação contra quem entende o seu idioma e fique com o melhor.'],
    ['o-comida', 'Refeição', 'Origem:Cozinheiro de Estrada', 1, () => 1, 'Ofícios (culinária) CD 15, com rações e utensílios: até 4 criaturas recebem PM temporários (1; 2 no 6º nível; 3 no 10º).'],
    ['o-li', 'Já Li', 'Origem:Estudioso', 1, nv => 1 + (nv >= 6) + (nv >= 10), 'Role de novo um teste de Conhecimento e fique com o melhor. O +1 em todos já está somado em Outros.'],
    ['o-desconfiado', 'Desconfiado', 'Origem:Explorador de Ruínas', 1, () => 1, 'Reação, quando você ou um aliado a até 9 m aciona uma armadilha: +4 na Salvaguarda ou na CA contra ela.'],
    ['o-arrancada', 'Arrancada', 'Origem:Mensageiro', 1, nv => 1 + (nv >= 6) + (nv >= 10), 'Ação Bônus: +3 m de deslocamento até o fim do turno, uma vez por turno. Soma com os +3 m da primeira rodada.'],
    ['t-foco-exp', 'Foco exp.', 'Talento:Foco Expandido', 1, () => 1, 'Foco Expandido: guarda uma magia no Foco Elemental e solta com Ação Bônus.']
  ];
  const nomeHab = id => NOME[id] || '';
  const NOME = { 'gaia-espinho':'Segredo Espinhoso','gaia-perfume':'Segredo Perfumado','gaia-fruto':'Segredo Frutífero', presa:'Presa Jurada', 'flechas-runicas':'Munições Rúnicas', armadilhas:'Armadilheiro', julgamento:'Indulgência e Julgamento', dobras:'Dados de Dobra', 'foco-caca': 'Foco de Caça', 'gaia-invoca': 'Invocação grátis', surto: 'Surto Elemental', resil: 'Resiliência', mente: 'Mente Paciente', 'pal-divina': 'Habilidade Divina', 'pal-magia': 'Magia Divina',
    ketto:'Kettō', kamae:'Kamae no Waza', kiai: 'Kiai', sento: 'Sentō no Kata', furia: 'Fúria Incontrolável', estrategista: 'Estrategista', grito: 'Grito de Guerra', impulso: 'Impulso Decisivo', 't-foco-exp': 'Foco Expandido', 'espec-marcial': 'Especialização Marcial', 'o-mistura': 'Mistura Rápida', 'o-casca': 'Casca Grossa', 'o-bencao': 'Bênção', 'o-privilegiado': 'Privilegiado', 'o-comida': 'Comida de Verdade', 'o-li': 'Já Li Sobre Isso', 'o-desconfiado': 'Passo Desconfiado', 'o-arrancada': 'Arrancada', resposta: 'Resposta Tática', 't-fort': 'Grande Fortitude Aprimorada', 't-ref': 'Reflexos Rápidos Aprimorados', 't-von': 'Vontade de Ferro Aprimorada' };
  const DANOS = ['Gélido', 'Trovejante', 'Ígneo', 'Sísmico', 'Elétrico', 'Radiante', 'Necrótico'];
  const nvDe = c => c.startsWith('Origem:') ? (Regras.origem(c.slice(7)) ? Math.max(1, nivelDe(S)) : 0) : c.startsWith('Talento:') ? (Regras.tem(c.slice(8)) ? 1 : 0)
    : S.cls.reduce((s, k) => s + (k.n === c ? Math.floor(nu(k.l)) || 0 : 0), 0);
  const md = () => Object.fromEntries(AT.map(([k]) => [k, em(k)]));
  const lista = () => { const o = S.ss || (S.ss = {}); o.cont = o.cont || []; return o.cont; };
  const nvPal = () => nvDe('Paladino');
  const dv = () => { const o = S.dv || (S.dv = {}); o.d = o.d || []; o.m = o.m || []; return o; };
  const passo = () => { const n = nvDe('Escudeiro'); return 2 * (1 + (n >= 4) + (n >= 7) + (n >= 10)); };

  // Os níveis abaixo dão escolhas. Pontos e dados são reservas independentes em ss.cont.
  const grupos = [
    ['focosCaca','Caçador','Foco de Caça','Habilidades de Foco',[1,1,4,7,10]],
    ['dobras','Elementar','Dobrador de Essência','Dobras',[4,4,7,10]],
    ['segredosGaia','Discípulo de Gaia','Segredos da Natureza','Círculo I – Plantae',[1,4,7,10]],
    ['artimanhas','Assassino','Artimanhas','Artimanhas',[2,4,6,8,10]],
    ['posturasSamurai','Samurai','Kamae no Waza · Posturas','Posturas',[4,4,7,10]],
    ['marciais','Guerreiro','Talentos marciais adicionais','Talento Marcial',[1,4,7,10]]
  ].map(([id,classe,titulo,sec,niveis])=>{
    const opcoes = id==='marciais' ? SYS.t.e.filter(t=>t.c==='Marcial').map(t=>({n:t.n,d:blocosTxt(t.b)}))
      : CLS.find(c=>c.n===classe).s.find(([nome])=>nome===sec)[1].flatMap(b=>{
          const [nome,...texto]=limpo(b.t||'').split(':');
          return texto.length?[{n:nome.replace('*','').trim(),d:texto.join(':').trim(),f:nome.includes('*')}]:[];
        });
    return {id,classe,titulo,niveis,opcoes};
  });
  const repetivel = 'Segredo Perfumado';
  /* Mobilidade virou parte da Esquiva no livro 0.2; Golpe Pesado saiu do livro: a escolha volta a ficar livre */
  const ANTIGOS = {'Segredo Viçoso':'Segredo Viscoso','Proficiência com Armaduras Leve':'Proficiência com Armaduras Leves','Mobilidade':'Esquiva'};
  function estado(g) {
    const nv=nvDe(g.classe), limite=g.niveis.filter(l=>nv>=l).length;
    const todos=[];
    for(const n0 of Array.isArray(S[g.id])?S[g.id]:[]){
      const n=ANTIGOS[n0]||n0;   // nome antigo guardado em fichas
      const item=g.opcoes.find(o=>o.n===n || (g.id==='dobras'&&o.n==='Dobra '+n));
      if(item && (item.n===repetivel || !todos.includes(item.n)) && todos.length<g.niveis.length)todos.push(item.n);
    }
    return {...g,nv,limite,todos,ativos:todos.slice(0,limite),proximo:g.niveis[limite]};
  }
  const aprendidas = () => grupos.map(estado).filter(g=>g.ativos.length);
  const segredos = () => estado(grupos.find(g=>g.id==='segredosGaia')).ativos;
  const marciais = () => estado(grupos.find(g=>g.id==='marciais')).ativos;
  function escolhas(box,dis){
    return grupos.map(estado).filter(g=>g.nv).map(g=>{
      const {id,titulo,classe,nv,ativos,todos,limite,proximo}=g;
      const vagas=limite-ativos.length;
      const aberto=box.querySelector('[data-grupo="'+id+'"]')?.open;
      const dica=!limite?'Primeiras escolhas no '+proximo+'º nível.':
        (vagas?vagas+(vagas===1?' escolha disponível.':' escolhas disponíveis.'):'Todas as escolhas feitas.')+
        (proximo?' Próxima no '+proximo+'º nível.':'');
      const linhas=g.opcoes.map(({n,d,f},i)=>{
        const qt=ativos.filter(a=>a===n).length;
        const ativo=qt>0, podeRepetir=n===repetivel;
        const custo=id==='focosCaca'?(n==='Preparo'?'2 pontos':'1 ponto'):id==='dobras'?'1 dado':f?'Ataque Furtivo':'';
        const btn=(rem,rot)=>`<button type="button" class="btn${rem?' o':''}" data-uso="${id==='dobras'?'dobra':'escolha'}" data-gr="${id}" data-op="${i}" data-rem="${+rem}" aria-label="${rot} · ${esc(n)}" ${dis||(!rem&&!vagas?'disabled':'')}>${rot}</button>`;
        return `<div class="apr-item${ativo?' tem':''}">${HabIco.um(n)||(id==='marciais'?HabIco.um('Talento Marcial'):'')}<details><summary>${ativo?'✓ ':''}${esc(n)}${qt>1?' ×'+qt:''}${custo?'<small>'+custo+'</small>':''}</summary><p>${esc(d)}</p></details>
          <div>${ativo?btn(true,podeRepetir?'− 1':'Remover'):''}${!ativo||podeRepetir?btn(false,ativo?'+ 1':'Escolher'):''}</div></div>`;
      }).join('');
      return `<details class="apr" data-grupo="${id}" ${aberto?'open':''}>
        <summary><span>${esc(titulo)} <b>${ativos.length}/${limite}</b></span><small>${classe} · nível ${nv} · ${dica}</small>
        ${ativos.length?'<span class="apr-selecionadas">'+ativos.map(n=>'<i>'+HabIco.um(n)+esc(n)+'</i>').join('')+'</span>':''}</summary>
        ${todos.length>limite?'<p class="nt">Em reserva até recuperar o nível, por ordem de escolha · '+esc(todos.slice(limite).join(', '))+'</p>':''}
        <p class="nt">Toque no nome para ler a descrição. ${id==='segredosGaia'?'O livro detalha apenas o Círculo I. Perfumado pode se repetir.':id==='marciais'?'Confira os pré-requisitos antes de escolher.':id==='artimanhas'?'As marcadas com Ataque Furtivo melhoram ele: só uma por acerto.':'Escolher não gasta usos.'}</p>${linhas}</details>`;
    }).join('');
  }
  function escolhe(t){
    const grupo=grupos.find(g=>g.id===t.dataset.gr);
    if(!grupo)return;
    const {opcoes,limite,ativos,todos,id}=estado(grupo);
    const n=opcoes[+t.dataset.op]?.n;
    if(!n||!limite)return;
    if(t.dataset.rem==='1'){
      const i=ativos.lastIndexOf(n);
      if(i<0)return;
      todos.splice(i,1);
    }else{
      if(ativos.length>=limite || (n!==repetivel&&ativos.includes(n)))return;
      todos.push(n);
    }
    const top=t.getBoundingClientRect().top;
    muda(()=>{ S[id]=todos; sync(); });
    const novo=document.querySelector('[data-gr="'+id+'"][data-op="'+t.dataset.op+'"]');
    if(novo) { if(temTeclado()) novo.focus({preventScroll:true}); window.scrollBy(0,novo.getBoundingClientRect().top-top); }
  }

  /* cria/ajusta os contadores das habilidades; devolve se mudou */
  function sync() {
    if (soLe() || !S) return false;
    const l = lista(), m = md(); let mudou = false; const tem = new Set();
    // Fichas sem escolhas de Gaia podem ter segredos configurados no Owlbear antigo.
    const gaia=segredos();
    if(nvDe('Caçador') && !Array.isArray(S.focosCaca)){ S.focosCaca=[];mudou=true; }
    for (const [id, b, c, min, mx] of H) {
      if(id.startsWith('gaia-')&&id!=='gaia-invoca'&&!gaia.includes(NOME[id]))continue;
      const nv = nvDe(c); if (nv < min) continue;
      tem.add(id); const max = Math.max(0, Math.round(mx(nv, m) || 0));
      let x = l.find(k => k.hab === id) || l.find(k => !k.hab && nrm(k.n) === nrm(b));
      if (!x) { l.push({ n: b, v: max, max, hab: id }); mudou = true; continue; }
      if (x.hab !== id) { x.hab = id; mudou = true; }
      if (x.n !== b && ((id === 'flechas-runicas' && x.n === 'Flechas') ||
          (id === 'kiai' && x.n === b.toUpperCase()))) { x.n = b; mudou = true; }
      if (!x.mf && x.max !== max) { x.v = Math.min(nu(x.v) + pos(max - nu(x.max)), max); x.max = max; mudou = true; }
    }
    /* Magia Divina gratuita agora (a da categoria do nível), para a extensão do Owlbear */
    if (S.dv) { const o = dv(), cat = (CAT_MD.find(([n]) => nvPal() >= n) || [, 'Comum'])[1], ms = magTodas().filter(s => o.m.includes(s.n));
      const g = ((ms.find(s => s.c === cat) || ms[ms.length - 1]) || {}).n || ''; if ((o.g || '') !== g) { o.g = g; mudou = true; } }
    const fica = l.filter(k => !k.hab || tem.has(k.hab) || (k.hab.startsWith('gaia-')&&k.hab!=='gaia-invoca'
      ? !Array.isArray(S.segredosGaia)&&nvDe('Discípulo de Gaia')>0 : k.mf));
    if (fica.length !== l.length) { S.ss.cont = fica; mudou = true; }
    return mudou;
  }

  function desenha() {
    const box = $('#usox'); if (!box || !S) return;
    const l = lista(), dis = soLe() ? 'disabled' : '';
    const info = id => (H.find(h => h[0] === id) || [])[5] || '';
    const linha = (k, i) => `<div class="uso-i${k.hab ? ' hab' : ''}" title="${esc(info(k.hab))}">${k.hab ? HabIco.um(NOME[k.hab]) : ''}<span class="uso-t"><b>${esc((k.hab && NOME[k.hab]) || k.n)}</b>${k.hab ? `<small>${esc(info(k.hab))}</small>` : ''}</span>
      <span class="uso-c"><button class="btn o" data-uso="menos" data-ui="${i}" ${dis}>−</button><input ${NM} data-uso="v" data-ui="${i}" value="${esc(k.v)}" ${dis}>${k.max || !k.hab ? `<i>/</i><input ${NM} data-uso="max" data-ui="${i}" value="${esc(k.max || '')}" placeholder="—" ${dis}>` : ''}<button class="btn o" data-uso="mais" data-ui="${i}" ${dis}>＋</button>
      ${k.hab === 'resil' ? `<button class="btn o" data-uso="atingido" data-ui="${i}" ${dis} title="Atingido por um ataque">+${passo()}</button>` : ''}${k.hab ? '' : `<button class="btn o" data-uso="tira" data-ui="${i}" ${dis} aria-label="Tirar">✕</button>`}</span></div>`;
    const hs = l.map((k, i) => k.hab ? linha(k, i) : '').join('');
    let h = hs ? `<div class="uso-l">${hs}</div>${soLe() ? '' : '<button class="btn o" data-uso="descanso" style="width:100%;margin-top:8px">Descanso: recuperar os usos</button>'}<p class="nt">Aparecem sozinhas pela classe, pela origem e pelo nível. Também no modo sessão e no token do Owlbear (vinculado).</p>`
      : '<p class="nt">Nenhuma habilidade com usos na sua classe nem na sua origem ainda. Barras e contadores seus ficam em "Vida, Mana, Defesa e Outros".</p>';
    if(Regras.origem('Marcado pelo Elemento')){ const m=Array.isArray(S.marca)?S.marca:[],n=nivelDe(S),rd=1+(n>=6)+(n>=10);
      h+='<h3 style="display:flex;align-items:center;gap:10px">'+HabIco.um('Velho Conhecido')+'Velho Conhecido</h3><p class="nt">'+(m.length?'RD '+rd+' contra dano '+esc(m.map(x=>x.toLowerCase()).join(' e '))+', mágico ou não.':'RD '+rd+' contra dois tipos de dano, mágico ou não. Escolha os dois:')+'</p><div class="ch uso-dv">'+DANOS.map(d=>'<button class="'+(m.includes(d)?'on':'')+'" data-uso="marca" data-tn="'+d+'" '+dis+'>'+d+'</button>').join('')+'</div>'; }
    const sam=nvDe('Samurai');
    if(sam>=2){ const k=1+(sam>=6)+(sam>=10);
      h+='<p class="nt">Katas · Tartaruga RD '+k+'/Físico e '+k+'/Mágico · Tigre +'+2*k+' no dano · Falcão +'+k+' no ataque.</p>'; }
    if(sam>=3) h+='<p class="nt">Kettō · '+Math.max(0,sam+em('sab'))+' PV temporários ao iniciar; +1 nas salvaguardas contra magias e habilidades do alvo e +1 na Defesa de Manobra contra ele; −2 na CA, menos contra os ataques dele.</p>';
    const ass=nvDe('Assassino');
    if(ass){ const int=em('int');
      h+='<p class="nt">Ataque Furtivo · '+(1+Math.ceil(ass/2))+'d6 a cada acerto com arma de Acuidade ou à distância (até 9 m), se o alvo estiver Surpreso, sofrendo a sua Finta, flanqueado por você ou com um aliado seu a até 1,5 m. Não vale com armadura média ou pesada nem com escudo (menos o broquel).'+(ass>=2?' CD das Artimanhas '+(10+int+Math.floor(ass/2))+' (10 + INT + metade do nível).':'')+(ass>=4?' Estudar Alvo: '+Math.max(0,int)+' informação(ões).':'')+'</p>'; }
    if(AtaqueTotal.tem('Foco em Arma')){ const nomes=[...new Set(['Golpe Desarmado','Agarrar',...ARMAS.flatMap(([,l])=>l.map(a=>a[0])),...(S.l.arm||[]).map(a=>(a&&a.n||'').trim()).filter(Boolean),S.fa].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt')),minhas=new Set((S.l.arm||[]).map(a=>a&&a.n));
      const op=n=>'<option'+(n===S.fa?' selected':'')+'>'+esc(n)+'</option>';
      h+='<div class="fa-l">'+HabIco.um('Foco em Arma')+'<label>Foco em Arma (+'+(Regras.tem('Foco em Arma Maior')?2:1)+' no ataque'+(Regras.tem('Especialização com Arma')?', +'+(Regras.tem('Especialização com Arma Maior')?4:2)+' no dano':'')+')<select data-uso="focoarma" '+dis+'><option value="">Escolher a arma</option><optgroup label="Na ficha">'+nomes.filter(n=>minhas.has(n)).map(op).join('')+'</optgroup><optgroup label="Outras">'+nomes.filter(n=>!minhas.has(n)).map(op).join('')+'</optgroup></select></label></div>'; }
    const nf=Regras.focos();
    if(nf){ const e=(S.fp||[]).slice(0,nf);
      h+='<div class="fa-l">'+(HabIco.um('Foco em Perícia')||'')+'<div class="fp-l">'+Array.from({length:nf},(_,k)=>'<label>Foco em Perícia'+(nf>1?' '+(k+1):'')+' (+3, ou +6 com 10 graduações)<select data-uso="focoper" data-ui="'+k+'" '+dis+'><option value="">Escolher a perícia</option>'+SK.map(([n],i)=>'<option value="'+i+'"'+(String(e[k]??'')===String(i)?' selected':'')+(e.some((x,j)=>j!==k&&String(x)===String(i))?' disabled':'')+'>'+esc(n.replace('|','')+(n.endsWith('|')&&S.f['sn'+i]?' ('+S.f['sn'+i]+')':''))+'</option>').join('')+'</select></label>').join('')+'</div></div>'; }
    const ca=nvDe('Caçador');
    if(ca) h+='<p class="nt">Presa Jurada · +'+(1+(ca>=3)+(ca>=6)+(ca>=9))+' no ataque e dano contra a presa.</p><button class="btn o" data-uso="soltaPresa" '+dis+'>Retirar marca da mesa</button>';
    if(ca){ const sab=em('sab'),cd=10+sab+ca,dado=ca>=10?'2d8':ca>=7?'2d6':ca>=4?'1d10':'1d8';
      h+='<p class="nt">Armadilheiro · CD '+cd+' (10 + SAB + nível) · Dado de Armadilha '+dado+' · Caça, Isca Elemental, Graxa Alquímica e Explosão de Vento.</p>'; }
    if(ca>=2) h+='<p class="nt">Guardião do Refúgio · até '+Math.max(0,em('sab'))+' criatura(s) recebem +'+Math.max(1,Math.floor(em('sab')/2))+' nas funções de acampamento ou refúgio; você recebe +'+Math.floor(ca/2)+' (exceto Ofício). Não ignora mais terreno difícil.</p>';
    if(ca>=3)h+='<button class="btn main" data-uso="flechas" '+dis+'>Produzir flechas rúnicas</button>';
    if(ca>=4){ const t=Array.isArray(S.terrenos)?S.terrenos:[],q=Math.max(1,em('sab'));
      h+='<h3>Exímio Explorador</h3><p class="nt">Escolha '+q+' terreno(s) predileto(s) (mod. de SAB, mínimo 1). Neles: ignora terreno difícil natural e +2 em iniciativa, Furtividade, Percepção e Sobrevivência para você e os aliados que veem e ouvem você.</p><div class="ch uso-dv">'
        +TERRENOS.map(n=>'<button class="'+(t.includes(n)?'on':'')+'" data-uso="terreno" data-tn="'+esc(n)+'" '+dis+'>'+esc(n)+'</button>').join('')+'</div><p class="nt">'+t.length+' de '+q+' escolhido(s).</p>'; }
    /* escolhas do 1º nível que não gastam usos: elemento secundário (Elementar) e ferramenta de artesão (Monge) */
    if(nvDe('Elementar')) h+='<div class="fa-l">'+(HabIco.um('Elemento Secundário')||gi(S.f.elem2||'Fogo'))+'<label>Elemento secundário<select data-uso="elem2" '+dis+'><option value="">Escolher</option>'+['Fogo','Água','Terra','Ar','Eletricidade'].filter(e=>e!==S.f.mana||e===S.f.elem2).map(e=>'<option'+(e===S.f.elem2?' selected':'')+'>'+e+'</option>').join('')+'</select></label></div>';
    if(nvDe('Monge')) h+='<div class="fa-l"><label>Ferramenta de artesão (proficiência)<input data-uso="ferr" maxlength="40" list="fe-l" value="'+esc(S.f.ferr||'')+'" placeholder="Qual?" '+dis+'></label><datalist id="fe-l">'+FERR.map(n=>'<option>'+n+'</option>').join('')+'</datalist></div>';
    h+=escolhas(box,dis);
    /* Paladino: deuses e Magia Divina */
    if (nvPal()) {
      const o = dv(), conh = DEUSES.filter(d => o.d.includes(d[0])), outros = o.d.filter(n => !DEUSES.some(d => d[0] === n));
      h += `<h3>Divindade</h3><div class="ch uso-dv">${DEUSES.map(([n]) => `<button class="${o.d.includes(n) ? 'on' : ''}" data-udv="${esc(n)}" ${dis}>${esc(n)}</button>`).join('')}${outros.map(n => `<button class="on" data-udv="${esc(n)}" ${dis}>${esc(n)} ✕</button>`).join('')}</div>
        ${soLe() ? '' : '<div class="g g2 uso-n"><input id="usoD" placeholder="Outra divindade (escreva o nome)"><button class="btn o" data-uso="deus">+ Divindade</button></div>'}
        <p class="nt">${conh.length ? 'Habilidade divina: ' + conh.map(d => `${HabIco.um(d[1])}<b>${esc(d[1])}</b> (${esc(d[0])})`).join(', ') + '.' : 'Escolha a sua divindade (pode ser mais de uma, ou uma que ainda não está no livro).'}</p>
        ${o.d.includes('Tharion') ? `<p class="nt">Tharion · +${1 + (nvPal() >= 4) + (nvPal() >= 7) + (nvPal() >= 10)} em Avaliação (rochas e minerais) e em Conhecimento (natureza), já somado em Outros das perícias.${nvPal() >= 3 ? ' <b>Casco Inabalável</b>: empunhando o escudo abençoado, + metade do bônus de CA dele nas salvaguardas; aprimorar custa metade.' : ''}</p>` : ''}
        ${nvPal() >= 4 ? '<p class="nt"><b>Indulgência e Julgamento</b> · magias de dano podem causar dano não letal; Julgamento 1 vez por descanso (no contador acima).</p>' : ''}`;
      if (nvPal() >= 2) {
        const cat = (CAT_MD.find(([n]) => nvPal() >= n) || [, 'Comum'])[1], mags = magTodas().filter(s => o.m.includes(s.n));
        h += `<h3>Magia Divina</h3>${mags.length ? `<div class="foco-l">${mags.map(s => `<div class="foco-i"><span>${gis(s.e)}<b>${esc(s.n)}</b><small>${esc(s.e)} · ${esc(s.c)}${s.c === cat ? ' · <b>gratuita agora</b>' : ''}</small></span>${soLe() ? '' : `<button class="btn o" data-umd="${esc(s.n)}">Tirar</button>`}</div>`).join('')}</div>` : ''}
          ${soLe() ? '' : '<button class="btn o" id="usog" style="margin-top:8px">Escolher no Grimório (✠)</button>'}<p class="nt">Uma magia ${cat} do elemento da sua divindade, 1 vez por Descanso sem gastar PM (Incomum no 4º nível, Sagrada no 7º, Lendária no 10º). Marque com ✠ no Grimório.</p>`;
      }
    }
    box.innerHTML = h;
    const assinatura=JSON.stringify([S.id,marciais()]);
    if(desenha.ultimo!==assinatura){ desenha.ultimo=assinatura;rtal(); }
    outros();
  }

  /* barras (com máximo) e contadores do jogador, no cartão "Vida, Mana, Defesa e Outros", como na extensão do Owlbear */
  const CORES = ['#d8b25a', '#7fc46a', '#6aa8ff', '#e0607a', '#b98cff', '#f0a05a', '#5cd8d0', '#e5e5e5'];
  function outros() {
    const box = $('#outx'); if (!box || !S) return;
    const l = lista(), dis = soLe() ? 'disabled' : '';
    const it = (k, i) => { const bar = nu(k.max) > 0, c = k.cor || CORES[i % CORES.length];
      return `<div class="out-i${bar ? ' bar' : ''}" style="--c:${esc(c)}"><div class="out-t"><input data-uso="n" data-ui="${i}" value="${esc(k.n)}" placeholder="Nome" ${dis}>
        ${soLe() ? '' : `<input type="color" data-uso="cor" data-ui="${i}" value="${esc(c)}" title="Cor"><button class="btn o" data-uso="tira" data-ui="${i}" aria-label="Tirar">✕</button>`}</div>
        <div class="uso-c"><button class="btn o" data-uso="menos" data-ui="${i}" ${dis}>−</button><input ${NM} data-uso="v" data-ui="${i}" value="${esc(k.v)}" ${dis}>${bar ? `<i>/</i><input ${NM} data-uso="max" data-ui="${i}" value="${esc(k.max)}" ${dis}>` : ''}<button class="btn o" data-uso="mais" data-ui="${i}" ${dis}>＋</button></div>
        ${bar ? `<span class="out-b"><i style="width:${Math.max(0, Math.min(100, nu(k.v) / nu(k.max) * 100))}%"></i></span>` : ''}</div>`; };
    const its = l.map((k, i) => k.hab ? '' : it(k, i)).join('');
    box.innerHTML = `<h3>Barras e contadores</h3>${its ? `<div class="out-l">${its}</div>` : '<p class="nt">Nenhum ainda. Barras têm máximo (cargas, munição, recursos); contadores só contam.</p>'}
      ${soLe() ? '' : '<div class="g g2" style="margin-top:8px"><button class="btn o" data-uso="nbarra">＋ Barra</button><button class="btn o" data-uso="ncont">＋ Contador</button></div>'}
      <p class="nt">Aparecem também no modo sessão e no token do Owlbear quando a ficha está vinculada (barra = arco no token, contador = selo).</p>`;
  }

  const descanso = () => muda(l=>{
    Flechas.descansar();
    for(const k of l)if(k.hab)k.v=k.hab==='resil'?Math.max(nu(k.v),Math.floor(nu(k.max)/2)):nu(k.max);
  });
  function muda(fn) { if (soLe()) return; fn(lista()); save(); desenha(); if (window.Sessao && Sessao.aberto && Sessao.aberto()) Sessao.render(); }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-uso],[data-udv],[data-umd],#usog'); if (!t || !t.closest('#usox,#outx') || soLe()) return;
    const i = +t.dataset.ui, a = t.dataset.uso;
    if (a==='flechas')return Flechas.abrir(true);
    if (t.id === 'usog') { aba(1); return; }
    if (t.dataset.udv != null) { const n = t.dataset.udv, o = dv(); o.d = o.d.includes(n) ? o.d.filter(x => x !== n) : [...o.d, n]; save(); desenha(); return; }
    if (t.dataset.umd != null) { const o = dv(); o.m = o.m.filter(x => x !== t.dataset.umd); sync(); save(); desenha(); if (typeof lst === 'function') lst(); return; }
    if(a==='terreno'){ const n=t.dataset.tn,q=Math.max(1,em('sab'));S.terrenos=Array.isArray(S.terrenos)?S.terrenos:[];
      if(S.terrenos.includes(n))S.terrenos=S.terrenos.filter(x=>x!==n);else if(S.terrenos.length>=q)return tt('Exímio Explorador: até '+q+' terreno(s) pelo mod. de Sabedoria.');else S.terrenos.push(n);
      save();desenha();return; }
    if(a==='marca'){ const n=t.dataset.tn,m=Array.isArray(S.marca)?S.marca:[];if(m.includes(n))S.marca=m.filter(x=>x!==n);else if(m.length>1)return tt('Velho Conhecido: dois tipos de dano. Toque num dos escolhidos para tirar.');else S.marca=[...m,n];save();desenha();return; }
    if(a==='soltaPresa')return muda(()=>{S.ss.fimPresa=Date.now();tt('Remoção da marca registrada na ficha.');});
    if(a==='dobra'||a==='escolha')return escolhe(t);
    if (a === 'deus') { const n = $('#usoD').value.trim().slice(0, 40); if (!n) return tt('Escreva o nome da divindade.'); const o = dv(); if (!o.d.includes(n)) o.d.push(n); save(); desenha(); return; }
    if (a === 'nbarra') return muda(l => l.push({ n: 'Recurso', v: 3, max: 3, cor: CORES[l.length % CORES.length] }));
    if (a === 'ncont') return muda(l => l.push({ n: 'Contador', v: 0, max: 0, cor: CORES[l.length % CORES.length] }));
    if (a === 'descanso') return descanso();
    if (a === 'menos' || a === 'mais') return muda(l => { const k = l[i]; k.v = Math.max(0, nu(k.v) + (a === 'mais' ? 1 : -1)); if (k.max) k.v = Math.min(k.max, k.v); });
    if (a === 'atingido') return muda(l => { const k = l[i]; k.v = Math.min(nu(k.max), nu(k.v) + passo()); });
    if (a === 'tira') return muda(l => l.splice(i, 1));
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.uso || !t.closest('#usox,#outx') || soLe()) return;
    const muda = fn => { fn(lista()); save(); const id = S.id; depoisToque(() => { if (S.id === id) comFoco(t.closest('#fh') || document.getElementById('fh'), () => { desenha(); if (window.Sessao && Sessao.aberto && Sessao.aberto()) Sessao.render(); }); }); };   // o valor entra na hora; a lista se refaz depois do toque
    if (t.dataset.uso === 'focoper') { const l = (S.fp || []).slice(); l[+t.dataset.ui] = t.value === '' ? null : +t.value; S.fp = Array.from(l, x => x ?? null); save(); upd(); depoisToque(() => desenha()); return; }
    if (t.dataset.uso === 'elem2' || t.dataset.uso === 'ferr') { S.f[t.dataset.uso] = t.value.trim(); save(); return; }
    if (t.dataset.uso === 'focoarma') { S.fa = t.value; save(); upd(); return; }
    if (t.dataset.uso === 'n') return muda(l => { l[+t.dataset.ui].n = t.value.trim().slice(0, 30) || 'Sem nome'; });
    if (t.dataset.uso === 'cor') return muda(l => { l[+t.dataset.ui].cor = t.value; });
    const i = +t.dataset.ui, v = Math.max(0, Math.round(nu(t.value)));
    if (t.dataset.uso === 'v') muda(l => { l[i].v = l[i].max ? Math.min(l[i].max, v) : v; });
    if (t.dataset.uso === 'max') muda(l => { l[i].max = Math.max(l[i].hab ? 0 : 1, v); if (l[i].hab) l[i].mf = 1; if (l[i].max) l[i].v = Math.min(nu(l[i].v), l[i].max); });
  });

  /* Magia Divina no Grimório: ✠ (só Paladino 2+), uma por categoria */
  const podeMd = () => nvPal() >= 2;
  function marcaMd(n, c) {
    const o = dv(), i = o.m.indexOf(n);
    if (i >= 0) o.m.splice(i, 1);
    else { const mesma = magTodas().filter(s => s.c === c && o.m.includes(s.n)).map(s => s.n); o.m = o.m.filter(x => !mesma.includes(x)); o.m.push(n); }
    sync(); save(); desenha(); return i < 0;
  }
  /* o que se escolhe a mais ao chegar neste nível (assistente de subir de nível) */
  const novas = (c, L) => grupos.filter(g => g.classe === c && g.niveis.includes(L)).map(g => { const q = g.niveis.filter(n => n === L).length; return `${g.titulo.split(' · ')[0]}: ${q} escolha${q > 1 ? 's' : ''}`; });
  /* texto do livro de uma habilidade, artimanha, postura, talento ou manobra pelo nome (o que está valendo na ficha) */
  const COMB = { 'Lutar na Defensiva': 'Ao realizar um Ataque Total ou a ação Atacar: −4 em todas as suas jogadas de ataque e +2 na CA até o início do seu próximo turno.' };
  function explica(n) {
    if (COMB[n]) return COMB[n];
    const g = grupos.flatMap(x => x.opcoes).find(x => nrm(x.n) === nrm(n)), t = SYS.t.e.find(x => nrm(x.n) === nrm(n)); if (g) return g.d; if (t) return blocosTxt(t.b);
    for (const c of CLS) { const s = c.s.find(([h]) => nrm(h) === nrm(n)); if (s) return blocosTxt(s[1]); }
    return '';
  }
  window.Usos = { grupos, repetivel, TERRENOS, FERR, catMd: n => (CAT_MD.find(([m]) => n >= m) || [, 'Comum'])[1], novas, explica, DEUSES, nomeHab, descanso, nivelCacador:()=>nvDe('Caçador'), aprendidas, marciais, r() { if (sync()) { S.atualizado = Date.now(); gravar(); if (window.Conta) Conta.touch(); } desenha(); }, podeMd, marcaMd, temMd: n => !!(S && S.dv && (S.dv.m || []).includes(n)) };
  if (S) Usos.r();   // o app.js já desenhou a ficha antes deste arquivo carregar
})();
