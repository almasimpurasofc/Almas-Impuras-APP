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
  const titulo=(a,i)=>'Aljava'+(aljavas().length>1?' '+(i+1):'')+' · '+(SPN[locDe('eq',a)]||'Sem local');
  function abrir(producao=false,preferida){
    if(!editavel())return;
    const ficha=S, lista=aljavas(),estoque=comuns(),limite=disponivel();
    const pode=nivel()>=3&&municoes();
    const opcoes=lista.map((a,i)=>`<option value="${i}" ${a===preferida?'selected':''}>${esc(titulo(a,i))} · ${total(a)}/20</option>`).join('');
    const m=modal(`<section class="fl-caixa"><h2 class="titulo">${producao?'Munições Rúnicas':'Flechas'}</h2>
      <label>Guardar em<select id="flDestino">${opcoes}<option value="bolsa">Bolsa</option></select></label>
      <small>${lista.length?'Cada aljava comporta 20 flechas. O excedente vai para a bolsa.':'Sem aljava, as flechas ficam na bolsa.'}</small>
      <div id="flCorpo"></div></section>`);
    const corpo=m.querySelector('#flCorpo'),dest=m.querySelector('#flDestino');
    const alvo=()=>lista[dest.value];
    function atualizarDestino(produzir){
      const destino=dest.value;
      abrir(produzir,alvo());
      if(destino==='bolsa'){
        const select=$('#flDestino');select.value='bolsa';select.onchange?.();
      }
    }
    const atualizarTela=()=>{atualizar();atualizarDestino(false)};
    const original=JSON.stringify(inventario());
    const valido=()=>{
      if(m.isConnected&&S===ficha&&editavel()&&original===JSON.stringify(inventario()))return true;
      fecharModal();tt('A ficha mudou. Abra as flechas novamente.');return false;
    };
    if(producao&&!pode){fecharModal();return}
    if(producao){
      const ordem=elementos.slice().sort((a,b)=>(b===S.f.mana)-(a===S.f.mana));
      corpo.innerHTML=`<p class="nt">Escolha a mana primordial do Caçador ou de um aliado que toque as flechas.</p>
        <div class="fl-grade">${ordem.map(t=>`<label>${gi(t)}${t}${t===S.f.mana?' · sua':''}<input type="number" inputmode="numeric" min="0" step="1" placeholder="0" data-runa="${t}"></label>`).join('')}</div>
        <p id="flSaldo" aria-live="polite"></p>
        <button class="btn main" id="flGravar">Gravar runas</button>
        <button class="btn o" id="flEstoque">Organizar e adicionar flechas</button>
        <small>As runas duram até o próximo descanso ou 24 horas de jogo.</small>
        <button class="btn o" data-fecha>Cancelar</button>`;
      const campos=[...corpo.querySelectorAll('[data-runa]')],btn=corpo.querySelector('#flGravar');
      const ler=()=>{
        const valores=campos.map(c=>c.validity.valid&&/^\d*$/.test(c.value)?Number(c.value):NaN);
        const q=valores.reduce((a,b)=>a+b,0);
        const erro=!Number.isSafeInteger(q)?'Use quantidades inteiras de 0 para cima.':q>limite?'Limite de produção excedido.':q>estoque?'Faltam flechas comuns.':'';
        const naAljava=alvo()?Math.min(q,vagas(alvo())+Math.min(q,dentro(alvo(),'Comum'))):0;
        const saldo=`Flechas comuns · ${estoque}   |   Limite restante · ${limite}`;
        const previa=erro||(!estoque?'Adicione flechas comuns para gravar as runas.':
          !limite?'Limite atingido até o próximo descanso.':`Selecionadas · ${q}   |   Aljava · ${naAljava}   |   Bolsa · ${q-naAljava}`);
        corpo.querySelector('#flSaldo').textContent=saldo+'\n'+previa;
        btn.disabled=!!erro||!q;
        return {valores,q};
      };
      corpo.oninput=dest.onchange=ler;ler();
      corpo.querySelector('#flEstoque').onclick=()=>{if(valido())atualizarDestino(false)};
      btn.onclick=()=>{
        const {valores,q}=ler();
        if(!valido()||btn.disabled||nivel()<3||q>disponivel()||q>comuns())return;
        consumir(q,alvo());
        campos.forEach((c,i)=>{if(valores[i])guardar(c.dataset.runa,valores[i],alvo()?[alvo()]:[])});
        S.flechasFeitas=nu(S.flechasFeitas)+q;
        fecharModal();atualizar();tt('Runas gravadas em '+q+' flecha(s).');
      };
      return;
    }
    const acoes=[];
    function acao(texto,fn){
      acoes.push(fn);return `<button class="btn o" data-fl="${acoes.length-1}">${texto}</button>`;
    }
    function linha(t,q,tirar,naBolsa){
      return `<div class="fl-linha"><b>${t} ×${q}</b>${acao('Usar 1',()=>{tirar(1);if(t!=='Comum'&&municoes())municoes().v=Math.max(0,nu(municoes().v)-1);atualizarTela()})}
      ${naBolsa?lista.length?acao('Guardar',()=>{
        if(!alvo()||!vagas(alvo()))return tt('Escolha uma aljava com espaço.');
        const n=Math.min(q,vagas(alvo()));tirar(n);guardar(t,n,[alvo()]);atualizarTela();
      }):'':acao('À bolsa',()=>{tirar(q);soltas(t,q);atualizarTela()})}</div>`;
    }
    corpo.innerHTML=`<div class="fl-novas"><label>Flechas comuns<input id="flQtd" type="number" min="1" step="1" inputmode="numeric" value="1"></label>
      ${acao('Adicionar',()=>{
        const c=corpo.querySelector('#flQtd'),q=Number(c.value);
        if(!/^\d+$/.test(c.value)||!Number.isSafeInteger(q)||q<1)return tt('Digite uma quantidade inteira positiva.');
        guardar('Comum',q,alvo()?[alvo()]:[]);atualizarTela();
      })}</div>
      ${pode?acao('Produzir flechas rúnicas',()=>atualizarDestino(true)):''}
      ${lista.map((a,i)=>`<h3>${esc(titulo(a,i))} · ${total(a)}/20</h3>`+tipos.map(t=>dentro(a,t)?linha(t,dentro(a,t),n=>a.flechas[t]-=n,false):'').join('')).join('')}
      ${pilhas().length?'<h3>Fora da aljava</h3>':''}
      ${pilhas().map(r=>`<small>${esc(SPN[locDe('eq',r)]||'Sem local')}</small>`+linha(tipo(r),quantidade(r),n=>retirar(r,n),true)).join('')}
      ${(lista.some(a=>total(a)>dentro(a,'Comum'))||pilhas().some(r=>r.runa))?acao('Encerrar runas após 24 h de jogo',()=>{descansar(false);atualizarTela()}):''}
      <button class="btn main" data-fecha>Concluir</button>`;
    corpo.onclick=e=>{const b=e.target.closest('[data-fl]');if(b&&valido())acoes[b.dataset.fl]()};
  }
  return {abrir,detalhes,aljava,tipo,carga,esvaziar,descansar,resumo,total,nome,espacos,quantidade};
})();
