/* O catálogo, a página do Sistema e as entregas da mesa usam as mesmas linhas. */
const Inventario=(()=>{
  const tipos={arm:'Armas',arv:'Armaduras e escudos',eq:'Equipamentos'};
  const editavel=()=>S && (!VER || VER.ed);
  function sistema(){
    $('#sp6').innerHTML=POCOES.map((r,i)=>`<details class="card sis volume">
      <summary>${Itens.mini(Itens.arte('eq',r))}<span class="nm">${esc(r.n)}<span class="tg">${r.e} espaço · ${r.k}</span></span>
      <button class="mais" data-pocao="${i}" aria-label="Adicionar ${r.n} à ficha">＋</button></summary>
      <div class="livro">${cabLivro('Poções',r.n)}${Itens.prancha(Itens.arte('eq',r)).replace('decoding','loading="lazy" decoding')}<p>${esc(r.d)}</p><p><b>Ocupação</b> ${r.e} espaço</p><p><b>Custo</b> ${r.k}</p></div>
      </details>`).join('');
    $('#sp6').onclick=e=>{
      const b=e.target.closest('[data-pocao]');
      if(!b)return;
      e.preventDefault();
      if(editavel())inserir('eq',{...POCOES[b.dataset.pocao]});
    };
  }
  function catalogo(){
    const grupos=['Armas','Escudos','Armaduras','Itens mundanos','Poções','Itens da mesa'];
    const itens=[];
    function incluir(grupo,k,r){
      if(!r.n?.trim()||itens.some(x=>x.grupo===grupo && x.r.n===r.n && x.r.e===r.e && x.r.k===r.k && x.r.d===r.d))return;
      itens.push({grupo,k,r});
    }
    for(const k of ['arm','arv'])GRP(k).forEach(([nome,,linhas],g)=>{
      linhas.forEach((_,i)=>incluir(k==='arm'?0:nome==='Escudos'?1:2,k,linhaDoLivro(k,g,i)));
    });
    incluir(3,'eq',{n:'Aljava',s:'corpo',d:'Capacidade de 20 flechas.'});
    incluir(3,'eq',{n:'Flecha comum',d:'0,5 espaço por grupo de até 10 flechas.'});
    POCOES.forEach(r=>incluir(4,'eq',r));
    for(const m of [...Object.values(B.mesas||{}),...Object.values(B.mesasJ||{}).map(j=>j.e)])
      for(const r of m?.itens||[])incluir(5,'eq',{n:r.n,e:r.e,k:r.k,d:r.d});
    for(const r of S.l.eq||[]){
      if(r.runa||itens.some(x=>x.r.n===r.n))continue;
      incluir(3,'eq',{n:r.n,e:r.e,k:r.k,d:r.d});
    }
    return {grupos,itens};
  }
  function inserir(k,r){
    if(!editavel())return;
    if(k==='eq')r={...r,q:'1',s:'bolsa'};
    adicionarItem(k,null,{...r});
  }
  function resumo(k,r){
    return [k==='arm'?r.d:k==='arv'&&r.c?'CA '+r.c:r.d,r.e?r.e+' espaço'+(r.e==='1'||r.e==='0,5'?'':'s'):'',r.k].filter(Boolean).join(' · ');
  }
  function abrir(tipo='eq'){
    if(!editavel())return;
    const {grupos,itens}=catalogo(),ficha=S.id;
    const categorias=grupos.map((g,i)=>({g,i})).filter(({i})=>tipo==='eq'||(tipo==='arm'?i===0:i===1||i===2));
    const marcados=new Set();
    let multi=false,cat='';
    const m=modal(`<div class="inv-topo"><h2 class="titulo">Adicionar ${LN[tipo]}</h2><button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>
      <input type="search" placeholder="Buscar…" aria-label="Buscar item">
      <div class="inv-cat" role="group" aria-label="Categoria">${[{g:'Tudo',i:''},...categorias].map(({g,i})=>`<button type="button" data-icat="${i}" class="${i===''?'on':''}">${g}</button>`).join('')}</div>
      <div class="inv-lista"></div>
      <div class="inv-alvo">Inventário de ${esc(nomeDe(S))}</div>
      <div class="inv-acao"><button class="btn o" aria-pressed="false">Selecionar</button><button class="btn main" hidden disabled>Adicionar (0)</button><button class="btn o" data-pk="${tipo},,">Criar em branco</button></div>`);
    m.querySelector('.mbox').classList.add('inv-caixa');
    const q=m.querySelector('input'),chips=m.querySelector('.inv-cat'),lista=m.querySelector('.inv-lista');
    function render(){
      const busca=semAc(q.value.trim());
      lista.innerHTML=categorias.map(({g,i})=>{
        if(cat!==''&&Number(cat)!==i)return '';
        const linhas=itens.map(({grupo,k,r},j)=>{
          if(grupo!==i||!semAc([g,r.n,r.p,r.d].join(' ')).includes(busca))return '';
          return `<button class="pki inv-item" data-inv="${j}" ${multi?`aria-pressed="${marcados.has(String(j))}"`:""}>${Itens.mini(Itens.arte(k,r))}<span class="inv-t"><b>${esc(r.n)}</b><small>${esc(resumo(k,r))}</small>${k!=='eq'&&r.p?`<small class="pr">${esc(r.p)}</small>`:''}</span><span class="inv-alca" aria-hidden="true">⠿</span></button>`;
        }).join('');
        if(!linhas && (busca||i!==3&&cat===''))return '';
        return `<h3>${g}</h3>${linhas?`<div class="inv-gr">${linhas}</div>`:'<p class="nt">Nenhum item cadastrado.</p>'}`;
      }).join('')||'<p class="nt">Nenhum item encontrado.</p>';
      lista.scrollTop=0;
    }
    q.oninput=render;render();
    chips.onclick=e=>{const b=e.target.closest('[data-icat]');if(!b)return;cat=b.dataset.icat;chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));render()};
    const modo=m.querySelector('.inv-acao button'),adicionar=m.querySelector('.inv-acao .main');
    function exibir(){
      modo.setAttribute('aria-pressed',String(multi));
      modo.textContent=multi?'Sair da seleção':'Selecionar';
      adicionar.hidden=!multi;
      adicionar.disabled=!marcados.size;
      adicionar.textContent='Adicionar ('+marcados.size+')';
      lista.querySelectorAll('[data-inv]').forEach(b=>{
        if(multi)b.setAttribute('aria-pressed',String(marcados.has(b.dataset.inv)));
        else b.removeAttribute('aria-pressed');
      });
    }
    function concluir(ids){
      if(!ids.length||!m.isConnected||!editavel()||S.id!==ficha)return;
      fecharModal();
      adicionarLote(ids.map(id=>{
        const {k,r}=itens[id];
        return {k,r:k==='eq'?{...r,q:'1',s:r.s||'bolsa'}:{...r}};
      }));
    }
    const escolher=b=>{
      if(!m.isConnected||!editavel()||S.id!==ficha)return;
      const {k,r}=itens[b.dataset.inv];

      const id=b.dataset.inv;
      if(!multi)return concluir([id]);
      if(marcados.has(id))marcados.delete(id);else marcados.add(id);
      exibir();
    };
    lista.onclick=e=>{const b=e.target.closest('[data-inv]');if(b)escolher(b);};
    {
      modo.onclick=()=>{multi=!multi;marcados.clear();exibir();};
      adicionar.onclick=()=>concluir([...marcados]);
      arrastar(lista,m.querySelector('.inv-alvo'),b=>{
        const id=b.dataset.inv;
        if(multi&&!marcados.has(id)){marcados.add(id);exibir();}
        return multi?[...marcados]:[id];
      },concluir);
    }
  }
  function arrastar(lista,alvo,selecionar,concluir,plural='itens'){
    let arraste,ignorar=null;
    lista.addEventListener('click',e=>{
      if(ignorar && ignorar.contains(e.target) && e.detail){e.preventDefault();e.stopImmediatePropagation();}
      ignorar=null;
    },true);
    lista.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignorar=null;
      const b=e.target.closest('[data-inv]');
      if(!b||e.pointerType==='touch'&&!e.target.closest('.inv-alca'))return;
      b.setPointerCapture(e.pointerId);
      arraste={b,id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    const dentro=e=>{
      const r=alvo.getBoundingClientRect();
      return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    };
    lista.onpointermove=e=>{
      const a=arraste;if(!a||e.pointerId!==a.id)return;
      if(!a.etiqueta){
        if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<7)return;
        a.etiqueta=document.createElement('b');
        a.etiqueta.className='inv-flutua';
        a.ids=selecionar(a.b);
        a.etiqueta.textContent=a.ids.length>1?a.ids.length+' '+plural:'1 · '+a.b.querySelector('b').textContent;
        alvo.closest('#modal').append(a.etiqueta);
      }
      a.etiqueta.style.left=Math.max(70,Math.min(innerWidth-70,e.clientX))+'px';
      a.etiqueta.style.top=e.clientY+'px';
      alvo.classList.toggle('sobre',dentro(e));
    };
    lista.onpointerup=lista.onpointercancel=lista.onlostpointercapture=e=>{
      const a=arraste;if(!a||e.pointerId!==a.id)return;
      arraste=null;
      if(!a.etiqueta)return;
      a.etiqueta.remove();alvo.classList.remove('sobre');ignorar=a.b;
      if(e.type==='pointerup'&&dentro(e))requestAnimationFrame(()=>concluir(a.ids));
    };
  }
  return {arrastar,abrir,sistema,inserir,resumo,tipos};
})();
