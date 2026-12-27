/* Itens entre jogadores. A caixa pertence ao destinatário. O documento só
   sai da caixa junto com a inclusão na ficha escolhida, em conta.js. */
const Entrega=(()=>{
  const recebidos=new Map();
  let ocupado=false,erroCaixa=false;
  const exigir=(ok,msg)=>{if(!ok)throw Error(msg);};
  const codigo=c=>typeof c==='string'&&/^[A-Z0-9]{1,12}$/.test(c);
  function item(tipo,r){
    exigir(Object.hasOwn(Inventario.tipos,tipo)&&typeof r?.n==='string'&&r.n.trim(),'Dê um nome ao item antes de enviar.');
    const limpo={};
    for(const k of tipo==='eq'?['n','e','k','d']:LS[tipo].map(([k])=>k)){
      if(r[k]==null)continue;
      exigir(['string','number'].includes(typeof r[k]),'Item inválido.');
      limpo[k]=String(r[k]);
    }
    if(r.im&&Object.hasOwn(ICONES,r.im))limpo.im=r.im;
    if(tipo!=='eq'&&r.t)limpo.t=String(r.t);
    if(r.fx===0)limpo.fx=0;else if(ItensFx.certo(r.fx)){limpo.fx={k:r.fx.k};if(/^#[0-9a-f]{6}$/i.test(r.fx.c||''))limpo.fx.c=r.fx.c;}
    const mg=Itens.magias(r).slice(0,20).map(m=>({n:String(m.n||'').slice(0,80),d:String(m.d||'').slice(0,3000),k:Itens.kDe(m)}));
    if(mg.length)limpo.mg=mg;
    exigir(new Blob([JSON.stringify(limpo)]).size<=32768,'A descrição do item é muito grande.');
    return limpo;
  }
  const qtd=(k,r)=>k==='eq'&&String(r.q??'').trim()!==''?Number(r.q):1;
  const inteiro=n=>Number.isSafeInteger(n)&&n>0;
  const mesas=b=>Object.values(b.mesasJ||{}).filter(j=>j.estado==='jogador'&&Array.isArray(j.e?.jog));
  const pares=(b,j)=>j.e.jog.filter(o=>codigo(o.cod)&&o.cod!==b.social?.cod);
  function participante(b,mid,cod){
    const j=mesas(b).find(j=>j.id===mid);
    const outro=j&&pares(b,j).find(o=>o.cod===cod);
    exigir(outro,'O jogador precisa participar da mesma mesa.');
    return {j,outro};
  }
  function validar(d,b){
    exigir(d?.t==='mesa'&&d.op==='transferir'&&inteiro(d.q)&&(d.tipo==='eq'||d.q===1),'Entrega inválida.');
    const {j,outro}=participante(b,d.mid,d.de);
    return {item:item(d.tipo,d.item),j,outro,foto:Itens.boa(d.foto)?d.foto:''};
  }
  function caixa(mid){
    const l=[];
    for(const [id,{cod,d}] of recebidos){
      if(cod!==B.social?.cod||mid&&mid!==d.mid)continue;
      try{l.push({id,d,...validar(d,B)});}catch{}
    }
    return l;
  }
  function atualizar(){
    for(const btn of document.querySelectorAll('[data-entrega]')){
      const n=caixa(btn.dataset.entrega).length;
      btn.textContent=n?'Receber itens ('+n+') · Enviar':'Enviar ou receber na mesa';
    }
  }
  function observar(cod,id,d){
    if(!d)recebidos.delete(id);
    else{
      recebidos.set(id,{cod,d});
      try{
        const v=validar(d,B);
        window.Amigos?.avisa('Entrega de '+v.outro.nome+' · '+d.q+' × '+v.item.n+' em Equipamentos.','','pres');
      }catch{}
    }
    atualizar();
  }
  const limpar=()=>{erroCaixa=false;recebidos.clear();atualizar();};
  const indisponivel=()=>{limpar();erroCaixa=true;};
  function tela(titulo,html){
    return modal(`<div class="inv-envio"><h2 class="titulo">${titulo}</h2>${html}
      <p role="status" hidden></p><button class="btn o" data-fecha>Cancelar</button></div>`);
  }
  async function realizar(m,op,ok){
    if(ocupado||!m.isConnected)return;
    ocupado=true;
    const estado=m.querySelector('[role=status]');
    estado.hidden=false;estado.textContent='Confirmando na mesa…';
    const btns=m.querySelectorAll('button,select,input');
    btns.forEach(b=>b.disabled=true);
    try{
      await Conta.social.movimentar(op);
      if(m.isConnected)fecharModal();
      tt(ok);
    }catch(e){
      const msg=e.code?'Não foi possível confirmar. Confira a conexão e sincronize a conta.':e.message;
      if(m.isConnected){estado.textContent=msg;btns.forEach(b=>b.disabled=false);}else tt(msg);
    }finally{ocupado=false;}
  }
  const opcoes=(l,valor,nome)=>l.map(x=>`<option value="${esc(valor(x))}">${esc(nome(x))}</option>`).join('');
  function enviar(tipo,i,mid){
    if(VER||!S||S.npc)return tt('Abra o seu personagem para enviar.');
    const possiveis=mesas(B).filter(j=>(!mid||j.id===mid)&&pares(B,j).length);
    if(!Conta.social.pronto()||!possiveis.length)return abrir(mid);
    const r=S.l[tipo]?.[i], fid=S.id;
    let linha;
    try{linha=item(tipo,r);}catch(e){return tt(e.message);}
    // As runas só funcionam para o Caçador que as gravou.
    if(tipo==='eq'&&r.runa)linha.n=Flechas.nome('Comum');
    const foto=Itens.foto(r),total=qtd(tipo,r),original=JSON.stringify(r),rev=S.invRev?.[tipo]||0;
    if(!inteiro(total))return tt('Confira a quantidade disponível.');
    const m=tela('Enviar para jogador',`<b>${esc(linha.n)}</b><small>${esc(Inventario.resumo(tipo,linha))}</small>
      ${tipo==='eq'&&r.flechas?'<p class="nt">As flechas ficarão na sua bolsa.</p>':''}
      <label>Mesa<select id="envMesa">${opcoes(possiveis,j=>j.id,j=>j.nome)}</select></label>
      <label>Jogador<select id="envPara"></select></label>
      <label>Quantidade · ${total} disponível(is)<input type="number" id="envQtd" inputmode="numeric" min="1" max="${total}" step="1" value="1"></label>
      <p class="nt">Ao confirmar, o item sai de ${esc(nomeDe(S))} e vai para a caixa do jogador. Os dois precisam da versão 0.18.0 ou mais recente.</p>
      <button class="btn main" id="envOk">Confirmar envio</button>`);
    const mesa=m.querySelector('#envMesa'),para=m.querySelector('#envPara');
    mesa.onchange=()=>{
      const j=possiveis.find(x=>x.id===mesa.value);
      para.innerHTML='<option value="">Escolha o jogador</option>'+opcoes(pares(B,j),x=>x.cod,x=>x.nome+' · '+x.cod);
    };
    mesa.onchange();
    m.querySelector('#envOk').onclick=()=>{
      const destino=para.value,mid=mesa.value,q=Number(m.querySelector('#envQtd').value);
      if(!destino)return tt('Escolha quem recebe.');
      if(!inteiro(q)||q>total)return tt('Confira a quantidade.');
      if(VER||S.id!==fid)return tt('A ficha mudou. Abra o item novamente.');
      realizar(m,{fid,tipo,destino,alterar(x,b){
        participante(b,mid,destino);
        const linhas=x.l[tipo];
        exigir((x.invRev?.[tipo]||0)===rev&&JSON.stringify(linhas[i])===original,'Inventário alterado. Abra o item novamente.');
        if(tipo==='eq'&&linhas[i].flechas)Flechas.esvaziar(linhas[i],linhas);
        if(q===total)linhas.splice(i,1);else linhas[i].q=String(total-q);
        return {t:'mesa',op:'transferir',mid,tipo,q,item:linha,...foto&&{foto,transp:r.ft[0]==='t'}};
      }},'Enviado · '+q+' × '+linha.n);
    };
  }
  function receber(id){
    const o=caixa().find(x=>x.id===id);
    if(!o)return tt('Entrega indisponível. Atualize a lista.');
    const {item:r,d,outro,j}=o,tipo=d.tipo;
    const fichas=lista().filter(x=>!x.npc).sort((a,b)=>Number(b.id===S.id)-Number(a.id===S.id));
    if(!fichas.length)return tt('Crie um personagem antes de guardar o item.');
    const m=tela('Receber item',`<small>${esc(j.nome)} · ${esc(outro.nome)}</small><b>${d.q} × ${esc(r.n)}</b>
      <p>${esc(Inventario.resumo(tipo,r))}</p>
      <label>Guardar em<select id="recebeFicha">${opcoes(fichas,x=>x.id,nomeDe)}</select></label>
      <button class="btn main" id="aceitarItem">Guardar na ficha</button>`);
    m.querySelector('#aceitarItem').onclick=()=>{
      const fid=m.querySelector('#recebeFicha').value;
      realizar(m,{fid,tipo,id,alterar(x,b,msg){
        const v=validar(msg,b);
        exigir(msg.id===id&&msg.tipo===tipo&&msg.de===d.de&&msg.mid===d.mid&&msg.q===d.q&&JSON.stringify(v.item)===JSON.stringify(r),'A entrega mudou. Confira novamente.');
        if(v.foto){const c=Itens.guardaFoto(x,v.foto,msg.transp===true);if(c)v.item.ft=c;}
        x.l[tipo].push(tipo==='eq'?{...v.item,q:String(msg.q),s:'bolsa'}:{...v.item,s:'corpo'});
      }},'Item recebido em '+nomeDe(B.fichas[fid])+'.');
    };
  }
  function abrir(mid=''){
    if(VER)return;
    if(!Conta.social.pronto())return tela('Itens da mesa','<p>Entre na conta da Ficha e participe de uma mesa para trocar itens pela internet.</p>');
    if(erroCaixa)return tela('Itens da mesa','<p>Não foi possível abrir a caixa de itens. Confira a conexão e entre novamente.</p>');
    const l=caixa(mid), pode=mesas(B).some(j=>(!mid||j.id===mid)&&pares(B,j).length);
    const linhas=[];
    if(!S.npc&&pode)for(const k of Object.keys(Inventario.tipos))for(const [i,r] of (S.l[k]||[]).entries()){
      if(r.n?.trim()&&inteiro(qtd(k,r)))linhas.push(`<button class="pki inv-item" data-saida="${k},${i}">${Itens.quadro(k,r)}<span class="inv-t"><b>${esc(r.n)}</b><small>${Inventario.tipos[k]} · ${qtd(k,r)} disponível(is)</small></span></button>`);
    }
    const m=tela('Itens da mesa',`<h3>Recebidos</h3>${l.map(({id,d,item:r,outro,j})=>`<button class="btn" data-entrada="${esc(id)}">${d.q} × ${esc(r.n)} · ${esc(outro.nome)} · ${esc(j.nome)}</button>`).join('')||'<p class="nt">Nenhuma entrega pendente.</p>'}
      <h3>Enviar de ${esc(nomeDe(S))}</h3>${linhas.join('')||`<p class="nt">${!pode?'Participe de uma mesa com outro jogador.':S.npc?'Abra um personagem seu para enviar.':'Sem itens disponíveis.'}</p>`}`);
    m.onclick=e=>{
      const b=e.target.closest('[data-entrada],[data-saida]');if(!b)return;
      if(b.dataset.entrada)return receber(b.dataset.entrada);
      const [k,i]=b.dataset.saida.split(',');enviar(k,+i,mid);
    };
  }
  return {abrir,enviar,observar,limpar,indisponivel,atualizar};
})();
