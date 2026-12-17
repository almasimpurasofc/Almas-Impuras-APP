/* Um arquivo de item contém apenas os campos da linha, nunca a ficha ou a conta. */
const Entrega=(()=>{
  const bt=()=>window.Capacitor?.getPlatform?.()==='android' && window.Capacitor.Plugins?.ItensBluetooth;
  const formato='item-almas-impuras';
  const limite=32768;
  function pacote(tipo,r){
    if(!Object.hasOwn(Inventario.tipos,tipo)||!r||typeof r.n!=='string'||!r.n.trim())throw Error();
    const campos=tipo==='eq'?['n','e','k','d']:LS[tipo].map(([k])=>k);
    const item={};
    for(const k of campos){
      if(r[k]==null)continue;
      if(!['string','number'].includes(typeof r[k]))throw Error();
      item[k]=String(r[k]);
    }
    if(tipo==='eq')corrigirPocao(item);
    const texto=JSON.stringify({t:formato,v:1,tipo,item});
    if(new Blob([texto]).size>limite)throw Error();
    return texto;
  }
  function tela(titulo,html){
    return modal(`<div class="inv-envio"><h2 class="titulo">${titulo}</h2>${html}
      <button class="btn o" data-fecha>Cancelar</button></div>`);
  }
  function previa(texto,nome=''){
    try{
      const x=JSON.parse(texto);
      if(x.t!==formato||x.v!==1)throw Error();
      const {tipo,item}=JSON.parse(pacote(x.tipo,x.item));
      const destino=S.id;
      const m=tela('Receber item',`<p class="nt">${esc(nome||'Arquivo')} · ${Inventario.tipos[tipo]}</p>
        <b>${esc(item.n)}</b><p>${esc(Inventario.resumo(tipo,item))}</p>
        ${item.p?`<p class="nt">${esc(item.p)}</p>`:''}
        <button class="btn main" id="aceitarItem">Adicionar a ${esc(nomeDe(S))}</button>`);
      m.querySelector('#aceitarItem').onclick=()=>{
        fecharModal();
        if(VER||!S||S.id!==destino)return tt('A ficha mudou. Abra o item novamente.');
        item.s=tipo==='eq'?'bolsa':'corpo';
        Inventario.inserir(tipo,item);
      };
    }catch{tt('Item inválido. Escolha um arquivo de item da Ficha.');}
  }
  async function bluetooth(texto){
    const plugin=bt();if(!plugin)return;
    const m=tela(texto?'Enviar por Bluetooth':'Receber por Bluetooth',`<p class="nt">Pareie os dois celulares nos ajustes do Android. Mantenha os aplicativos abertos.</p>
      <div id="aparelhos"></div><p role="status">Verificando o Bluetooth…</p>`);
    const status=m.querySelector('[role=status]'),lista=m.querySelector('#aparelhos');
    async function iniciar(destino){
      lista.replaceChildren();
      status.textContent=texto?'Enviando…':'Aguardando um item por até 60 segundos…';
      const obs=new MutationObserver(()=>{if(!m.isConnected){obs.disconnect();plugin.cancelar().catch(()=>{});}});
      obs.observe(document.body,{childList:true});
      try{
        const r=await plugin.transferir(texto?{texto,destino}:{});
        if(!m.isConnected)return;
        obs.disconnect();
        fecharModal();
        if(texto)tt('Item enviado. O jogador ainda precisa aceitar.');
        else previa(r.texto,r.nome);
      }catch(e){if(m.isConnected)status.textContent=e.message;}
      finally{obs.disconnect();}
    }
    try{
      const {aparelhos}=await plugin.preparar();
      if(!m.isConnected)return;
      if(!texto)return iniciar();
      status.textContent=aparelhos.length?'Peça ao jogador para abrir Receber por Bluetooth e escolha o celular dele.':'Nenhum celular pareado. Faça o pareamento e abra novamente.';
      for(const d of aparelhos){
        const b=document.createElement('button');
        b.className='btn lg';b.textContent=(d.nome||'Dispositivo')+' · '+d.id.slice(-5);
        b.onclick=()=>iniciar(d.id);lista.append(b);
      }
    }catch(e){if(m.isConnected)status.textContent=e.message;}
  }
  function enviar(k,r){
    let texto;
    try{texto=pacote(k,r);}catch{return tt('Confira os dados do item. O limite é 32 KB.');}
    const m=tela('Enviar item',`<b>${esc(r.n)}</b><p class="nt">${esc(Inventario.resumo(k,r))}</p>
      ${bt()?'<button class="btn main" id="porBt">Enviar por Bluetooth</button>':''}
      <button class="btn" id="porArquivo">Compartilhar arquivo</button>`);
    if(bt())m.querySelector('#porBt').onclick=()=>bluetooth(texto);
    m.querySelector('#porArquivo').onclick=async()=>{
      const nome='Item-'+r.n.replace(/[^\p{L}\d -]/gu,'').slice(0,60)+'.json';
      const arquivo=new File([texto],nome,{type:'application/json'});
      if(!bt()&&navigator.canShare?.({files:[arquivo]})){
        try{await navigator.share({files:[arquivo]});return;}
        catch(e){if(e.name==='AbortError')return;}
      }
      await salvarArquivo(arquivo,nome);
    };
  }
  function abrir(){
    if(!S||VER)return;
    const m=tela('Itens sem internet',`<button class="btn main" id="envItem">Enviar um item</button>
      ${bt()?'<button class="btn" id="recBt">Receber por Bluetooth</button>':''}
      <input type="file" id="arquivoItem" hidden>
      <button class="btn" id="recItem">Receber por arquivo</button>
      <p class="nt">Você poderá conferir o item antes de guardá-lo em ${esc(nomeDe(S))}.</p>`);
    m.querySelector('#envItem').onclick=()=>Inventario.abrir(true);
    if(bt())m.querySelector('#recBt').onclick=()=>bluetooth();
    const input=m.querySelector('#arquivoItem');
    m.querySelector('#recItem').onclick=()=>input.click();
    input.onchange=async()=>{
      const f=input.files[0];input.value='';
      if(!f)return;
      if(f.size>limite)return tt('O arquivo de item deve ter até 32 KB.');
      try{const texto=await f.text();if(m.isConnected)previa(texto);}
      catch{tt('Não foi possível abrir o arquivo de item.');}
    };
  }
  return {abrir,enviar};
})();
