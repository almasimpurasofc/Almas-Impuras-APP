/* O catálogo, a página do Sistema e as entregas da mesa usam as mesmas linhas. */
const Inventario=(()=>{
  const tipos={arm:'Armas',arv:'Armaduras e escudos',eq:'Equipamentos'};
  const editavel=()=>S && (!VER || VER.ed);
  function sistema(){
    const esp=e=>e?`${e} espaço${e==='1'||e==='0,5'?'':'s'}`:'Sem espaço';
    const volume=(g,r,ch)=>`<details class="card sis volume">
      <summary>${Itens.mini(Itens.arte('eq',r))}<span class="nm">${esc(r.n)}<span class="tg">${[esp(r.e),r.k].filter(Boolean).join(' · ')}</span></span>
      <button class="mais" data-pocao="${ch}" aria-label="Adicionar ${esc(r.n)} à ficha">＋</button></summary>
      <div class="livro">${cabLivro(g,r.n)}<p>${esc(r.d)}</p><p><b>Ocupação</b> ${esp(r.e)}</p>${r.k?`<p><b>Custo</b> ${r.k}</p>`:''}</div>
      </details>`;
    const L=[['Poções',POCOES.map((r,i)=>[r,'p,'+i])],...MUNDANOS.map(([g,l],a)=>[g,l.map((_,i)=>[mundano(g,i),a+','+i])])];
    $('#sp6').innerHTML=L.map(([g,l])=>`<h3 class="vol-g">${g}</h3>`+l.map(([r,ch])=>volume(g,r,ch)).join('')).join('');
    $('#sp6').onclick=e=>{
      const b=e.target.closest('[data-pocao]');
      if(!b)return;
      e.preventDefault();
      if(editavel()){const [g,i]=b.dataset.pocao.split(',');inserir('eq',g==='p'?{...POCOES[i]}:mundano(MUNDANOS[g][0],i))}
    };
  }
  const mundano=(g,i)=>{const [n,k,e,,d]=MUNDANOS.find(x=>x[0]===g)[1][i];return {n,d,e,k}};
  // seções do catálogo: [nome, abas em que aparece]
  function catalogo(tipo){
    const secoes=[],itens=[];
    const sec=(nome,abas)=>secoes.push({nome,abas})-1;
    function incluir(grupo,k,r){
      if(!r.n?.trim()||itens.some(x=>x.grupo===grupo && x.r.n===r.n && x.r.e===r.e && x.r.k===r.k && x.r.d===r.d))return;
      itens.push({grupo,k,r});
    }
    const doLivro=(k,abaDe)=>{const L=GRP(k).map(([nome,,linhas],g)=>({nome,linhas,g}));
      if(k==='arv')L.sort((x,y)=>(y.nome==='Escudos')-(x.nome==='Escudos'));
      for(const {nome,linhas,g} of L){const s=sec(nome,abaDe(nome));linhas.forEach((_,i)=>incluir(s,k,linhaDoLivro(k,g,i)))}};
    if(tipo==='arm')doLivro('arm',n=>[/simples/.test(n)?'Simples':/marciais/.test(n)?'Marciais':'Exóticas',/distância/.test(n)?'À distância':'Corpo a corpo']);
    if(tipo==='arv')doLivro('arv',n=>[/^(Escudos|Acessórios)$/.test(n)?n:{leves:'Leves',médias:'Médias',pesadas:'Pesadas'}[n.split(' ')[1]]]);
    if(tipo==='eq'){
      const mun=sec('Itens mundanos',['Mundanos']),poc=sec('Poções',['Poções']),mesa=sec('Itens da mesa',['Da mesa']);
      incluir(mun,'eq',{n:'Aljava',s:'corpo',d:'Capacidade de 20 flechas.'});
      incluir(mun,'eq',{n:'Flecha comum',d:'0,5 espaço por grupo de até 10 flechas.'});
      for(const [g,L] of MUNDANOS){const s=sec(g,['Mundanos',g]);L.forEach((_,i)=>incluir(s,'eq',mundano(g,i)))}
      POCOES.forEach(r=>incluir(poc,'eq',r));
      for(const m of [...Object.values(B.mesas||{}),...Object.values(B.mesasJ||{}).map(j=>j.e)])
        for(const r of m?.itens||[])incluir(mesa,'eq',{n:r.n,e:r.e,k:r.k,d:r.d});
      for(const r of S.l.eq||[]){
        if(r.runa||itens.some(x=>x.r.n===r.n))continue;
        incluir(mun,'eq',{n:r.n,e:r.e,k:r.k,d:r.d});
      }
      doLivro('arm',()=>['Armas']);doLivro('arv',()=>['Armaduras']);
    }
    const abas=tipo==='arm'?['Simples','Marciais','Exóticas','Corpo a corpo','À distância']:tipo==='arv'?['Leves','Médias','Pesadas','Escudos','Acessórios']:['Mundanos','Poções','Da mesa',...MUNDANOS.map(g=>g[0]),'Armas','Armaduras'];
    return {secoes,itens,abas:abas.filter(x=>secoes.some((s,i)=>s.abas.includes(x)&&itens.some(y=>y.grupo===i)))};
  }
  function inserir(k,r){
    if(!editavel())return;
    if(k==='eq')r={...r,q:'1',s:'bolsa'};
    adicionarItem(k,null,{...r});
  }
  function resumo(k,r){
    return [k==='arm'?r.d:k==='arv'&&r.c?'CA '+r.c:r.d,r.e?r.e+' espaço'+(r.e==='1'||r.e==='0,5'?'':'s'):'',r.k].filter(Boolean).join(' · ');
  }
  const texto=(k,r)=>k==='eq'?r.d:r.p;
  /* Janela de adicionar. Tocar no item abre a explicação dele; ＋ põe na lista de baixo (com quantidade) e "Adicionar" grava
     tudo de uma vez. Arrastar (mouse) ou segurar e arrastar (dedo) até a barra de baixo adiciona na hora. `local` = lugar já escolhido. */
  function abrir(tipo='eq',local='',fora){ // fora = {titulo, pega(L)}: escolher para outro lugar (o tesouro da mesa), sem mexer na ficha
    if(!fora&&!editavel())return;
    const {secoes,itens,abas}=catalogo(tipo),ficha=S.id,cesta=new Map();
    let aba_='',aberto=null;
    const livres=k=>{const m=smax(k);let u=0,fl=0;for(const t of ['arm','arv','eq'])for(const r of S.l[t]||[])if(locDe(t,r)===k)if(t==='eq'&&Flechas.tipo(r))fl+=Flechas.quantidade(r);else u+=espDe(t,r);return m-u-Flechas.espacos(fl)};
    const opcao=([k,n])=>{const v=livres(k);return `<option value="${k}"${k===local?' selected':''}>${esc(n)} · ${v>0?nfm(v)+(v>1?' livres':' livre'):'cheio'}</option>`};
    const m=modal(`<div class="inv-topo"><h2 class="titulo">${fora?esc(fora.titulo):'Adicionar '+LN[tipo]}</h2><button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>
      <label class="inv-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><input type="search" placeholder="Buscar por nome ou propriedade" aria-label="Buscar item"></label>
      <div class="inv-cat" role="group" aria-label="Categoria">${['',...abas].map(g=>`<button type="button" data-icat="${g}" class="${g?'':'on'}">${g||'Tudo'}</button>`).join('')}</div>
      <div class="inv-lista segura"></div>
      <div class="inv-pe inv-alvo"><div class="inv-cesta" hidden></div>
        <div class="inv-acao"><label class="inv-onde"><small>Guardar em</small><select aria-label="Guardar em"><option value="">Automático</option>${SPC.map(opcao).join('')}</select></label><button class="btn main" disabled>Adicionar</button></div></div>`);
    m.querySelector('.mbox').classList.add('inv-caixa');if(fora){m.querySelector('.inv-onde').hidden=true;m.querySelectorAll('[data-pk]').forEach(b=>b.remove())}
    const q=m.querySelector('input'),chips=m.querySelector('.inv-cat'),lista=m.querySelector('.inv-lista'),pe=m.querySelector('.inv-cesta'),onde=m.querySelector('select'),ok_=m.querySelector('.inv-acao .main');
    // Arma: dano; armadura: CA; o resto do que importa vem embaixo
    const numeros=(k,r)=>[k==='arm'?`<em>${esc(r.d)}</em>`:k==='arv'&&r.c?`<em>CA ${esc(r.c)}</em>`:'',r.e?`<span>${esc(r.e)} espaço${r.e==='1'||r.e==='0,5'?'':'s'}</span>`:'',r.k&&r.k!=='–'?`<span>${esc(r.k)}</span>`:''].join('');
    const marcas=(k,r)=>k==='eq'?`<small class="pr">${esc(r.d||'')}</small>`:`<span class="inv-m">${(k==='arm'?String(r.p||'').split(/,\s(?!\d)/).map(x=>x.replace(/\.$/,'')).filter(x=>x&&x!=='Especial'):[r.m&&(r.m==='0'?'Sem Destreza':r.m==='Sem limite'?'Destreza livre':'Destreza até '+r.m),r.f&&'Força '+r.f,r.x&&r.x!=='0'&&'Penalidade '+r.x.replace('-','−'),/Escudo/.test(r.p)&&'Escudo'].filter(Boolean)).map(x=>`<i>${esc(x)}</i>`).join('')}</span>`;
    const mais=j=>{const n=cesta.get(j);return n?`<span class="inv-q"><button type="button" data-imq="-1" aria-label="Menos um">−</button><b>${n}</b><button type="button" data-imq="1" aria-label="Mais um">+</button></span>`:`<button type="button" class="inv-ad" data-imq="1" aria-label="Escolher ${esc(itens[j].r.n)}">＋</button>`};
    const explica=(k,r)=>k==='arm'?Itens.props(r).map(p=>`<p><b>${esc(p)}.</b> ${esc(PROPS[p])}</p>`).join('')||'<p>Sem propriedades especiais.</p>':k==='arv'?`<p>${esc(r.p)}.</p>${ARMADURA_TX[r.n]?`<p>${esc(ARMADURA_TX[r.n])}</p>`:''}`:`<p>${esc(r.d||'Sem descrição.')}</p>`;
    const linha=({k,r},j)=>`<div class="inv-item${cesta.has(j)?' na':''}${aberto===j?' ab':''}" data-inv="${j}"><button type="button" class="inv-ab" data-iver="${j}" aria-expanded="${aberto===j}">${Itens.mini(Itens.arte(k,r))}<span class="inv-t"><b>${esc(r.n)}</b><span class="inv-n">${numeros(k,r)}</span>${marcas(k,r)}</span></button><span class="inv-b">${mais(j)}</span>${aberto===j?`<div class="inv-ex">${explica(k,r)}<button type="button" class="btn main" data-ija="${j}">${fora?'Pôr no tesouro':'Adicionar à ficha'}</button></div>`:''}</div>`;
    function render(topo){
      const busca=semAc(q.value.trim());
      lista.innerHTML=secoes.map((s,i)=>{
        if(aba_&&!s.abas.includes(aba_))return '';
        const L=itens.map((x,j)=>x.grupo===i&&semAc([s.nome,x.r.n,x.r.p,x.r.d].join(' ')).includes(busca)?linha(x,j):'').join('');
        return L?`<h3>${s.nome}</h3><div class="inv-gr">${L}</div>`:'';
      }).join('')+(fora?'':`<button type="button" class="spnovo" data-pk="${tipo},,"><i aria-hidden="true">✎</i><span><b>Criar em branco</b><small>${q.value.trim()&&!lista.querySelector('.inv-item')?'Nada com esse nome no livro. ':''}Escreva tudo do seu jeito</small></span></button>`);
      if(topo)lista.scrollTop=0;
    }
    const um=j=>{const e=lista.querySelector(`[data-inv="${j}"]`);if(e)e.outerHTML=linha(itens[j],j)};
    function barra(){
      const n=[...cesta.values()].reduce((a,b)=>a+b,0);
      ok_.disabled=!n;ok_.textContent=n?`Adicionar ${n} ${n===1?'item':'itens'}`:'Adicionar';pe.hidden=!n;
      pe.innerHTML=[...cesta].map(([j,q])=>`<button type="button" data-ifora="${j}" aria-label="Tirar ${esc(itens[j].r.n)}">${Itens.mini(Itens.arte(itens[j].k,itens[j].r))}${q>1?`<em>${q}</em>`:''}</button>`).join('');
    }
    function gravar_(L){ // L = [[j, quantidade]]
      if(!L.length||!m.isConnected)return;
      if(fora){fecharModal();return fora.pega(L.map(([j,n])=>({k:itens[j].k,r:{...itens[j].r},q:n})))}
      if(!editavel()||S.id!==ficha)return;
      const s=onde.value,linhas=[];
      for(const [j,n] of L){const {k,r}=itens[j],junto=k==='eq'&&r.n!=='Aljava';
        for(let i=0;i<(junto?1:n);i++)linhas.push({k,r:{...r,...(k==='eq'?{q:junto?String(n):'1',s:s||r.s||'bolsa'}:s?{s}:{})}})}
      fecharModal();adicionarLote(linhas);
    }
    q.oninput=()=>render(1);render();
    chips.onclick=e=>{const b=e.target.closest('[data-icat]');if(!b)return;aba_=b.dataset.icat;chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});render(1)};
    lista.onclick=e=>{
      const x=e.target.closest('[data-imq]'),ja=e.target.closest('[data-ija]'),v=e.target.closest('[data-iver]');
      if(ja)return gravar_([[+ja.dataset.ija,1]]);
      if(x){const j=+x.closest('[data-inv]').dataset.inv,n=(cesta.get(j)||0)+ +x.dataset.imq;if(n>0)cesta.set(j,Math.min(99,n));else cesta.delete(j);um(j);barra();return}
      if(v){const j=+v.dataset.iver,a=aberto;aberto=a===j?null:j;if(a!=null)um(a);um(j);if(aberto!=null)lista.querySelector(`[data-inv="${j}"]`).scrollIntoView({block:'nearest',behavior:'smooth'})}
    };
    pe.onclick=e=>{const b=e.target.closest('[data-ifora]');if(!b)return;const j=+b.dataset.ifora;cesta.delete(j);um(j);barra()};
    ok_.onclick=()=>gravar_([...cesta]);
    arrastar(lista,m.querySelector('.inv-alvo'),b=>{const j=+b.dataset.inv;return cesta.size?[...cesta.has(j)?cesta:new Map(cesta).set(j,1)]:[[j,1]]},gravar_);
  }
  function arrastar(lista,alvo,selecionar,concluir,plural='itens'){
    const segura=lista.classList.contains('segura'),area=segura?alvo.closest('#modal'):lista;let arraste,ignorar=null;
    lista.addEventListener('click',e=>{
      if(ignorar && ignorar.contains(e.target) && e.detail){e.preventDefault();e.stopImmediatePropagation();}
      ignorar=null;
    },true);
    lista.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignorar=null;
      const b=e.target.closest('[data-inv]');
      const dedo=e.pointerType==='touch';
      if(!b||e.target.closest('.inv-b,.inv-ex')||dedo&&!segura&&!e.target.closest('.inv-alca'))return;
      const a=arraste={b,id:e.pointerId,x:e.clientX,y:e.clientY};
      // sem alça, o dedo segura 150 ms ou puxa para o lado; para cima e para baixo a lista rola normalmente
      if(dedo&&segura)a.t=setTimeout(()=>{if(arraste!==a)return;a.t=0;if(navigator.vibrate)navigator.vibrate(12);levanta(a);move(e)},150);
      else if(!segura)b.setPointerCapture(e.pointerId);
    };
    lista.addEventListener('touchmove',e=>{if(arraste?.etiqueta)e.preventDefault()},{passive:false});
    if(segura)lista.oncontextmenu=e=>{if(e.target.closest('[data-inv]'))e.preventDefault()};
    const levanta=a=>{
      if(segura)try{a.b.setPointerCapture(a.id)}catch(e){/* o dedo já saiu */}
      a.etiqueta=document.createElement('b');
      a.etiqueta.className='inv-flutua';
      a.ids=selecionar(a.b);
      a.etiqueta.textContent=a.ids.length>1?a.ids.length+' '+plural:'1 · '+a.b.querySelector('b').textContent;
      alvo.classList.add('espera');alvo.closest('#modal').append(a.etiqueta);a.r=alvo.getBoundingClientRect();a.w=a.etiqueta.offsetWidth/2+8;document.documentElement.classList.add('arrastando');
    };
    const move=e=>{
      const a=arraste;
      a.etiqueta.style.transform=`translate3d(${Math.max(a.w,Math.min(innerWidth-a.w,e.clientX))}px,${e.clientY}px,0) translate(-50%,-120%)`;
      alvo.classList.toggle('sobre',dentro(e));
    };
    const dentro=e=>{
      const r=arraste?.r||alvo.getBoundingClientRect();
      return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    };
    area.onpointermove=e=>{
      const a=arraste;if(!a||e.pointerId!==a.id)return;
      if(!a.etiqueta){
        const dx=Math.abs(e.clientX-a.x),dy=Math.abs(e.clientY-a.y);if(Math.hypot(dx,dy)<(a.t?10:7))return;
        if(a.t){clearTimeout(a.t);if(dx<dy*1.2){arraste=null;return}}
        levanta(a);
      }
      if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>=8)a.foi=1;
      move(e);
    };
    area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
      const a=arraste;if(!a||e.pointerId!==a.id)return;
      arraste=null;clearTimeout(a.t);
      if(!a.etiqueta)return;
      a.etiqueta.remove();alvo.classList.remove('sobre','espera');document.documentElement.classList.remove('arrastando');ItensFx.acorda();if(!a.foi)return;ignorar=a.b;
      if(e.type==='pointerup'&&dentro(e))requestAnimationFrame(()=>concluir(a.ids));
    };
  }
  return {arrastar,abrir,sistema,inserir,resumo,tipos};
})();
