/* Cada aljava é uma linha de equipamento. Suas flechas viajam com o item
   dentro da ficha. Fora dela, cada tipo é uma pilha comum do inventário. */
const Flechas=(()=>{
  const elementos=ELS.filter(e=>e!=='Variável');
  const tipos=['Comum',...elementos];
  const capacidade=20;
  const espacos=q=>Math.ceil(q/10)*0.5;
  const inventario=()=>S.l.eq||[];
  const editavel=()=>!VER||VER.ed;
  const municoes=()=>S.ss?.cont?.find(c=>c.hab==='flechas-runicas');
  const nivel=()=>Usos.nivelCacador();
  const quantidade=r=>{const q=ok(r.q)?+r.q:1;return Number.isSafeInteger(q)&&q>0?q:0};
  const aljava=r=>!!r.flechas||/^aljava$/i.test(String(r.n||'').trim())&&quantidade(r)===1;
  const tipo=r=>elementos.includes(r.runa)?r.runa:/^flechas?(?: comu(?:m|ns))?$/i.test(String(r.n||'').trim())?'Comum':'';
  const pilhas=()=>inventario().filter(r=>tipo(r)&&quantidade(r));
  const aljavas=()=>inventario().filter(aljava);
  const dentro=(a,t)=>Math.max(0,Math.floor(nu(a.flechas?.[t])));
  const total=a=>tipos.reduce((s,t)=>s+dentro(a,t),0);
  const vagas=a=>Math.max(0,capacidade-total(a));
  const nome=t=>t==='Comum'?'Flecha comum':'Flecha rúnica · '+t;
  const resumo=a=>tipos.filter(t=>dentro(a,t)).map(t=>t+' ×'+dentro(a,t)).join(' · ');
  const disponivel=()=>Math.max(0,Math.floor(nu(municoes()?.max))-Math.max(0,nu(S.flechasFeitas)));
  // Agrupa por local para que 5 de Ar e 5 de Fogo ocupem um único lote.
  function carga(r){
    if(aljava(r))return dec(r.e)+espacos(total(r));
    if(!tipo(r))return null;
    const local=locDe('eq',r);
    let antes=0;
    for(const x of inventario()){
      if(x===r)break;
      if(tipo(x)&&locDe('eq',x)===local)antes+=quantidade(x);
    }
    return espacos(antes+quantidade(r))-espacos(antes);
  }
  function soltas(t,q,eq=S.l.eq||=[]){
    if(!q)return;
    const r=eq.find(x=>tipo(x)===t&&locDe('eq',x)==='bolsa'&&!x.k&&!x.d);
    if(r)r.q=String(quantidade(r)+q);
    else eq.push({n:nome(t),q:String(q),s:'bolsa',...(t==='Comum'?{}:{runa:t})});
  }
  function guardar(t,q,lista=aljavas()){
    for(const a of lista){
      const n=Math.min(q,vagas(a));
      if(n){(a.flechas||={})[t]=dentro(a,t)+n;q-=n}
      if(!q)break;
    }
    soltas(t,q);
  }
  function esvaziar(a,eq){
    for(const t of tipos)soltas(t,dentro(a,t),eq);
    delete a.flechas;
  }
  function retirar(r,q){
    const resto=quantidade(r)-q;
    if(resto)r.q=String(resto);
    else S.l.eq.splice(S.l.eq.indexOf(r),1);
  }
  const comuns=()=>aljavas().reduce((n,a)=>n+dentro(a,'Comum'),0)+pilhas().reduce((n,r)=>n+(tipo(r)==='Comum'?quantidade(r):0),0);
  function consumir(q,preferida){
    const lista=aljavas();
    if(preferida)lista.sort((a,b)=>(b===preferida)-(a===preferida));
    for(const a of lista){
      const n=Math.min(q,dentro(a,'Comum'));
      if(n){a.flechas.Comum-=n;q-=n}
      if(!q)return;
    }
    for(const r of pilhas()){
      if(tipo(r)!=='Comum')continue;
      const n=Math.min(q,quantidade(r));retirar(r,n);q-=n;
      if(!q)return;
    }
  }
  function descansar(novoDescanso=true){
    const mudou=S.flechasFeitas||aljavas().some(a=>total(a)>dentro(a,'Comum'))||inventario().some(r=>r.runa);
    if(!mudou)return;
    if(novoDescanso)delete S.flechasFeitas;
    for(const a of aljavas())if(total(a))a.flechas={Comum:total(a)};
    for(const r of inventario())if(elementos.includes(r.runa)){delete r.runa;r.n=nome('Comum')}
    rl('eq');rs();
  }
  function atualizar(){
    save();rl('eq');rs();Usos.r();
  }
  function detalhes(r,i){
    if(aljava(r))return `<div class="fl-info"><b>${total(r)} / 20 flechas · ${nfm(espacos(total(r)))} esp.</b>
      <small>${esc(resumo(r)||'Aljava vazia')}</small><button class="btn o" data-aljava="${i}">Organizar flechas</button></div>`;
    if(tipo(r))return '<div class="fl-info"><small>0,5 espaço por grupo de até 10 flechas no mesmo local.</small><button class="btn o" data-aljava="">Organizar flechas</button></div>';
    return '';
  }
  const cor=t=>ECOR[t]||'#d9cbb0';
  const icone=(t,cl='')=>t==='Comum'?Itens.mini('flecha',cl):`<span class="it-q fl-el ${cl}" style="--fc:${cor(t)}">${gi(t)}</span>`;
  const titulo=(a,i)=>'Aljava'+(aljavas().length>1?' '+(i+1):'');
  // 20 lugares da aljava, cada flecha na cor do seu tipo
  const pinos=a=>{const L=tipos.flatMap(t=>Array(dentro(a,t)).fill(t));return `<span class="fl-pinos" aria-hidden="true">${Array.from({length:Math.max(capacidade,L.length)},(_,i)=>`<i${L[i]?` class="on" style="--fc:${cor(L[i])}"`:''}></i>`).join('')}</span>`};
  const passo=(id,v,rot,mais='')=>`<div class="fl-n"><button type="button" data-fq="-1" aria-label="Menos uma">−</button><input ${id} type="number" min="0" step="1" inputmode="numeric" ${v===''?'placeholder="0"':`value="${v}"`} aria-label="${rot}" ${mais}><button type="button" data-fq="1" aria-label="Mais uma">+</button></div>`;
  /* Uma janela só: mexer redesenha por dentro. `destino` = índice da aljava ou 'bolsa'. */
  function abrir(producao=false,preferida){
    if(!editavel())return;
    const ficha=S;
    if(producao&&!(nivel()>=3&&municoes()))return;
    let k0=aljavas().indexOf(preferida),destino=k0>=0?k0:aljavas().length?0:'bolsa',original,acoes=[],qtd='10';
    const m=modal('<div class="fl-caixa"></div>'),cx=m.querySelector('.fl-caixa');m.querySelector('.mbox').classList.add('fl-jan');
    const alvo=()=>aljavas()[destino];
    const valido=()=>{
      if(m.isConnected&&S===ficha&&editavel()&&original===JSON.stringify(inventario()))return true;
      fecharModal();tt('A ficha mudou. Abra as flechas novamente.');return false;
    };
    const acao=(texto,fn,cl='o')=>{acoes.push(fn);return `<button type="button" class="btn ${cl}" data-fl="${acoes.length-1}">${texto}</button>`};
    const topo=(t,s)=>`<div class="es-topo">${Itens.mini(producao?'flecha':'aljava')}<div><small>${s}</small><b>${t}</b></div><button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>`;
    const fez=()=>{atualizar();pinta()};
    // cartões de destino: cada aljava e a mochila
    function destinos(cheio){
      const lista=aljavas(),fora=pilhas(),nb=fora.reduce((n,r)=>n+quantidade(r),0);
      return `<div class="fl-dest" role="radiogroup" aria-label="Guardar em">${lista.map((a,i)=>`<div class="fl-d${destino===i?' on':''}"><button type="button" role="radio" aria-checked="${destino===i}" data-fd="${i}">${Itens.mini('aljava')}<span><b>${esc(titulo(a,i))}</b><small>${esc(SPN[locDe('eq',a)]||'Sem lugar')}</small></span><strong>${total(a)}<i>/${capacidade}</i></strong></button>${pinos(a)}${cheio?tipos.map(t=>dentro(a,t)?linha(t,dentro(a,t),n=>a.flechas[t]-=n,false):'').join(''):''}</div>`).join('')}
        <div class="fl-d${destino==='bolsa'?' on':''}"><button type="button" role="radio" aria-checked="${destino==='bolsa'}" data-fd="bolsa">${Itens.mini(Itens.lugar('bolsa'))}<span><b>${lista.length?'Fora da aljava':'Mochila'}</b><small>${nb?nfm(espacos(nb))+(nb>20?' espaços':' espaço'):lista.length?'O que não couber vem para cá':'Sem aljava, as flechas ficam aqui'}</small></span><strong>${nb}</strong></button>${cheio?fora.map(r=>linha(tipo(r),quantidade(r),n=>retirar(r,n),true,locDe('eq',r)==='bolsa'?'':SPN[locDe('eq',r)]||'Sem lugar')).join(''):''}</div></div>`;
    }
    function linha(t,q,tirar,naBolsa,onde=''){
      return `<div class="fl-linha">${icone(t)}<b>${t}<small>×${q}${onde?' · '+esc(onde):''}</small></b>${acao('Usar 1',()=>{tirar(1);if(t!=='Comum'&&municoes())municoes().v=Math.max(0,nu(municoes().v)-1);fez()})}
      ${naBolsa?aljavas().length?acao('Guardar',()=>{
        const a=alvo()||aljavas().find(vagas);
        if(!a||!vagas(a))return tt('Escolha uma aljava com espaço.');
        const n=Math.min(q,vagas(a));tirar(n);guardar(t,n,[a]);fez();
      }):'':acao('À mochila',()=>{tirar(q);soltas(t,q);fez()})}</div>`;
    }
    function pinta(){
      const y=m.querySelector('.mbox').scrollTop;acoes=[];original=JSON.stringify(inventario());
      if(destino!=='bolsa'&&!alvo())destino=aljavas().length?0:'bolsa';
      producao?telaRunas():telaEstoque();m.querySelector('.mbox').scrollTop=y;
    }
    function telaEstoque(){
      const pode=nivel()>=3&&municoes(),lista=aljavas(),todas=lista.reduce((n,a)=>n+total(a),0)+pilhas().reduce((n,r)=>n+quantidade(r),0);
      cx.innerHTML=topo('Flechas',todas?todas+(todas===1?' flecha ao todo':' flechas ao todo'):'Nenhuma flecha ainda')+`<div class="es-corpo">
        <h3>${lista.length?'Onde guardar':'Onde ficam'}</h3>${destinos(true)}
        ${lista.length?'':`<button type="button" class="spnovo" data-fnova>${Itens.mini('aljava')}<span><b>Adicionar uma aljava</b><small>Leva 20 flechas no corpo</small></span></button>`}
        <h3>Colocar flechas comuns</h3>
        <div class="fl-novas">${passo('id="flQtd"',qtd,'Quantidade de flechas')}<div class="fl-r">${[1,5,10,20].map(n=>`<button type="button" data-fr="${n}">${n}</button>`).join('')}</div>${acao('Adicionar',()=>{
          const c=cx.querySelector('#flQtd'),q=Number(c.value);
          if(!/^\d+$/.test(c.value)||!Number.isSafeInteger(q)||q<1)return tt('Digite uma quantidade inteira positiva.');
          qtd=c.value;guardar('Comum',q,alvo()?[alvo()]:[]);fez();
        },'main')}</div>
        ${pode?acao('Produzir flechas rúnicas',()=>{producao=true;pinta();m.querySelector('.mbox').scrollTop=0}):''}
        ${(lista.some(a=>total(a)>dentro(a,'Comum'))||pilhas().some(r=>r.runa))?acao('Encerrar runas após 24 h de jogo',()=>{descansar(false);fez()}):''}
        <button type="button" class="btn o" data-fecha>Concluir</button></div>`;
    }
    function telaRunas(){
      const estoque=comuns(),limite=disponivel(),ordem=elementos.slice().sort((a,b)=>(b===S.f.mana)-(a===S.f.mana));
      cx.innerHTML=topo('Munições Rúnicas','Caçador')+`<div class="es-corpo">
        <div class="fl-conta"><div><b>${estoque}</b><small>Flechas comuns</small></div><div><b>${limite}</b><small>Limite restante</small></div><div><b id="flEsc">0</b><small>Selecionadas</small></div></div>
        <p class="nt">Escolha a mana primordial do Caçador ou de um aliado que toque as flechas.</p>
        <div class="fl-grade">${ordem.map(t=>`<div class="fl-g" style="--fc:${cor(t)}">${icone(t)}<b>${t}${t===S.f.mana?'<small>sua mana</small>':''}</b>${passo(`data-runa="${t}"`,'',t)}</div>`).join('')}</div>
        <h3>Guardar em</h3>${destinos(false)}
        <p id="flSaldo" aria-live="polite"></p>
        <button type="button" class="btn main" id="flGravar">Gravar runas</button>
        <button type="button" class="btn o" id="flEstoque">Organizar e adicionar flechas</button>
        <small>As runas duram até o próximo descanso ou 24 horas de jogo.</small>
        <button type="button" class="btn o" data-fecha>Cancelar</button></div>`;
      ler();
    }
    function ler(){
      const campos=[...cx.querySelectorAll('[data-runa]')],btn=cx.querySelector('#flGravar'),estoque=comuns(),limite=disponivel();
      const valores=campos.map(c=>c.validity.valid&&/^\d*$/.test(c.value)?Number(c.value):NaN),q=valores.reduce((a,b)=>a+b,0);
      const erro=!Number.isSafeInteger(q)?'Use quantidades inteiras de 0 para cima.':q>limite?'Limite de produção excedido.':q>estoque?'Faltam flechas comuns.':'';
      const naAljava=alvo()?Math.min(q,vagas(alvo())+Math.min(q,dentro(alvo(),'Comum'))):0;
      const s=cx.querySelector('#flSaldo');s.classList.toggle('erro',!!erro);
      s.textContent=erro||(!estoque?'Adicione flechas comuns para gravar as runas.':!limite?'Limite atingido até o próximo descanso.':!q?'Diga quantas flechas de cada elemento.':[naAljava&&naAljava+' na aljava',q-naAljava&&q-naAljava+' na mochila'].filter(Boolean).join(' · '));
      cx.querySelector('#flEsc').textContent=Number.isFinite(q)?q:'–';
      campos.forEach((c,i)=>c.closest('.fl-g').classList.toggle('on',valores[i]>0));
      btn.disabled=!!erro||!q;
      return {campos,valores,q};
    }
    function gravaRunas(){
      const {campos,valores,q}=ler();
      if(!valido()||cx.querySelector('#flGravar').disabled||nivel()<3||q>disponivel()||q>comuns())return;
      const a=alvo();
      consumir(q,a);
      campos.forEach((c,i)=>{if(valores[i])guardar(c.dataset.runa,valores[i],a?[a]:[])});
      S.flechasFeitas=nu(S.flechasFeitas)+q;
      fecharModal();atualizar();tt('Runas gravadas em '+q+' flecha(s).');
    }
    cx.oninput=e=>{if(producao)ler();else if(e.target.id==='flQtd')qtd=e.target.value};
    cx.onclick=e=>{
      const b=e.target.closest('button');if(!b||b.hasAttribute('data-fecha'))return;const d=b.dataset;
      if(d.fq){const c=b.parentNode.querySelector('input');c.value=Math.max(0,(Math.floor(+c.value)||0)+ +d.fq);if(producao)ler();else qtd=c.value;return}
      if(d.fr){cx.querySelector('#flQtd').value=qtd=d.fr;return}
      if(!valido())return;
      if(d.fl)return acoes[d.fl]();
      if(d.fd!=null){destino=d.fd==='bolsa'?'bolsa':+d.fd;
        if(producao){cx.querySelectorAll('[data-fd]').forEach(x=>{const on=x===b;x.setAttribute('aria-checked',on);x.parentNode.classList.toggle('on',on)});ler()}else pinta();return}
      if(b.hasAttribute('data-fnova')){(S.l.eq||=[]).push({n:'Aljava',q:'1',s:'corpo',d:'Capacidade de 20 flechas.'});destino=0;return fez()}
      if(b.id==='flEstoque'){producao=false;pinta();m.querySelector('.mbox').scrollTop=0;return}
      if(b.id==='flGravar')gravaRunas();
    };
    pinta();
  }
  return {abrir,detalhes,aljava,tipo,carga,esvaziar,descansar,resumo,total,nome,espacos,quantidade};
})();
