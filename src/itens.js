/* Itens da ficha (0.38.0, pedido do dono: "a interface dos itens está ultrapassada").
   - Armas e Armaduras: cartões (`cartao`) com o ícone, os números que importam e o total que rola ao tocar.
   - Equipamentos: um bloco só por lugar (Corpo, Cinto, Bolsa, extras e Sem lugar), com as bolinhas dos espaços e as peças
     em quadros (`peca`). Tocar abre o item; segurar (ou arrastar com o mouse) leva para outro lugar (ferramentas.js).
   - `abrir(k,i)`: a janela do item. Todo campo continua editável ali mesmo (data-lk/li/lc, como sempre).
   - Ícones: `ICONES` (src/itens-icones.js), vetor. `r.im` = ícone escolhido pelo jogador; sem ele, `arte` acha pelo nome. */
const Itens=(()=>{
  const temI=a=>!!a&&Object.hasOwn(ICONES,a);
  const lug=k=>SPN[k]||'';
  const limpa=n=>semAc(String(n||'')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  // palavras de itens criados pelo jogador; o nome exato do livro vem antes (POR)
  const PAL=[[/pocao|frasco|elixir|oleo|veneno|antidoto|unguento|tonico|agua benta/,'pocao'],[/aljava/,'aljava'],[/flecha|virote/,'flecha'],[/grimorio|livro|diario|tomo|codice/,'livro'],[/pergaminho|mapa|carta|documento|contrato/,'pergaminho'],
    [/chave|gazua/,'chave'],[/corda|gancho/,'corda'],[/tocha/,'tocha'],[/lanterna|lampiao|lamparina/,'lanterna'],[/vela|castical|candelabro/,'castical'],[/anel|alianca/,'anel'],[/amuleto|colar|medalha|talisma|simbolo|broche|pingente/,'colar'],
    [/cantil|odre|garrafa/,'cantil'],[/mochila|bolsa|bornal|sacola|\bsaco\b|kit|barraca|cobertor|saco de dormir/,'mochila'],[/racao|comida|\bpao\b|carne|queijo|fruta|refeicao/,'comida'],[/\broupa|traje|vestido|disfarce/,'roupa'],[/ferramenta|kit de|picareta|\bpa\b|pe de cabra|martelo de ferreiro|prego|\bpitao/,'ferramenta'],[/moeda|tesouro/,'moeda'],[/alaude|violao|harpa|lira|flauta|instrumento|bandolim/,'alaude'],[/corno|trompa|chifre|berrante/,'corno'],
    [/calice|taca|caneca|copo/,'calice'],[/gema|joia|cristal|pedra|rubi|diamante|esmeralda|safira|runa|perola|orbe/,'gema'],[/\bbau\b|caixa|cofre/,'bau'],
    [/katana/,'katana'],[/wakizashi|tanto\b/,'wakizashi'],[/naginata/,'naginata'],[/punhal|faca|kris|estilete/,'adaga'],[/zweihander|claymore|espadao|duas maos.*espada|espada.*duas maos/,'montante'],[/rapieira|florete|sabre/,'sabre'],[/cimitarra|alfange/,'cimitarra'],
    [/gladio|espada curta/,'espada-curta'],[/espada|lamina|excalibur/,'espada-longa'],[/marreta|malho/,'malho'],[/martelo/,'martelo-de-guerra'],[/machad/,'machado-de-guerra'],[/tridente|forcado/,'tridente'],[/alabarda|bardiche/,'alabarda'],[/glaive|gadanha|guisarme/,'glaive'],
    [/pique/,'lanca-longa'],[/lanca/,'lanca'],[/mangual/,'mangual'],[/estrela da manha|maca estrela/,'maca-estrela'],[/\bmaca\b|cetro/,'maca'],[/porrete|clava|tacape/,'clava'],[/bordao|cajado|bastao|varinha|vara/,'cajado'],[/foice/,'foice'],[/chicote|corrente/,'chicote'],
    [/besta/,'besta-leve'],[/arco/,'arco-longo'],[/funda|estilingue/,'funda'],[/dardo|shuriken/,'dardo'],[/garra|soqueira|manopla|luva/,'manopla'],[/soco|punho|desarmad|chute|mordida/,'golpe-desarmado'],
    [/escudo|broquel/,'escudo-medio'],[/malha/,'cota-de-malha'],[/couraca|peitoral/,'couraca-de-peitoral'],[/placa|completa/,'armadura-completa'],[/escama|lamelar|brunea/,'brunea'],[/pele/,'gibao-de-peles'],[/couro|gibao/,'couro'],[/acolchoad/,'acolchoada'],[/manto|tunica|veste|capa/,'roupa']];
  // só para equipamentos, antes do resto: a poção e o frasco têm a cor do que guardam
  const PEQ=[[/(pocao|frasco|elixir|tonico).*(mana|magia|arcan)/,'pocao-mana'],[/(pocao|frasco|elixir|tonico).*(arrefec|frio|gelo|gelad|resfri|friagem)/,'pocao-fria'],[/veneno|antidoto|acido|toxic|peconha/,'frasco-veneno'],[/\boleo\b|unguento|pomada/,'frasco-oleo'],[/elixir|tonico|invisibil/,'frasco-elixir'],
    [/caixa.*fogo|pederneira|isqueiro|fogueira/,'caixa-de-fogo'],[/(estojo|tubo|porta|canudo).*(mapa|pergaminho)/,'estojo-de-mapa'],[/componente|algibeira/,'bolsa-de-componentes'],[/(kit|estojo|bolsa).*(cura|curandeir|medic|socorro)|bandagem|atadura/,'kit-de-cura'],[/saco de dormir|cobertor|manta/,'saco-de-dormir'],
    [/barraca|tenda|acampamento/,'lugar-tenda'],[/carroca|carruagem|carreta|treno|trailer/,'lugar-carroca'],[/cavalo|egua|montaria|\bmula\b|\bburro\b|jumento|potro/,'lugar-cavalo'],[/\bcasa\b|quarto|estalagem|taverna|cabana|castelo|mansao/,'lugar-casa'],[/navio|barco|bote|canoa|caravela/,'lugar-navio'],[/\bcinto|cinturao/,'lugar-cinto'],[/^corpo$/,'lugar-corpo'],[/^bolsa|bornal|sacola/,'lugar-bolsa'],[/\bsaco\b/,'saco']];
  const POR=()=>POR.l||=Object.keys(ICONES).sort((a,b)=>b.length-a.length);
  const guarda=new Map();
  const arte=(k,r)=>{const a=acha(k,r);return temI(a)?a:'bau'};
  function acha(k,r){
    if(temI(r.im))return r.im;
    const n=limpa(r.n),ch=k+'|'+n+'|'+(r.lv||'')+'|'+(n?'':r.p||'');if(guarda.has(ch))return guarda.get(ch);
    const eq=k==='eq'&&n.replace(/-/g,' ');let a=temI(n)?n:eq&&(PEQ.find(([p])=>p.test(eq))||[])[1];
    if(!a)a=POR().find(s=>('-'+n+'-').includes('-'+s+'-'));
    if(!a){const t=n.replace(/-/g,' ');a=(PAL.find(([p])=>p.test(t))||[])[1]}
    if(!a){const p=semAc((r.p||'')+' '+(r.lv||'')+' '+(r.a||''));
      a=k==='arm'?(/municao|alcance \d/.test(p)?'arco-longo':/extensao/.test(p)?'lanca':'espada-longa'):k==='arv'?(/escudo/.test(p)?'escudo-medio':/pesada/.test(p)?'armadura-completa':/media/.test(p)?'cota-de-malha-parcial':'couro'):'bau'}
    if(guarda.size>400)guarda.clear();guarda.set(ch,a);return a;
  }
  const mini=(a,cl='')=>`<span class="it-q ${cl}" data-ico="${a}"><svg viewBox="${ICX[a][0]} ${ICX[a][1]} ${ICX[a][2]} ${ICX[a][2]}" aria-hidden="true"><g transform="rotate(${ICONES[a][2]} 24 24)">${ICONES[a][1]}</g></svg></span>`;
  const nome=(k,r)=>(r.n||'').trim()||(k==='arm'?'Arma sem nome':k==='arv'?'Armadura sem nome':'Item sem nome');
  const total=r=>String(r.b??'').trim()!==''?String(r.b):fm(ataqueAuto(r));
  const DADO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7zM12 2L7.5 9.500h9zM3 7l4.500 2.500L12 22l4.500-12.500L21 7"/></svg>';

  /* ---------- cartões de armas e armaduras ---------- */
  const props=r=>Object.keys(PROPS).filter(p=>String(r.p||'').split(',').some(x=>{x=x.trim();return x===p||x.startsWith(p+' ')}));
  function cartao(k,r,i){
    const lc=lug(locDe(k,r)),n=esc(nome(k,r)),v=k==='arv'&&String(r.c||'').trim();
    const sub=k==='arm'?[r.d,r.c&&'crítico '+r.c,r.a]:[r.f&&'Força '+r.f,r.x&&r.x!=='0'&&'penalidade '+String(r.x).replace('-','−'),r.l&&'desl. '+r.l];
    const tags=k==='arm'?props(r).slice(0,3):[r.m&&(r.m==='0'?'Sem Destreza':r.m==='Sem limite'?'Destreza livre':'Destreza até '+r.m)].filter(Boolean);
    return `<div class="it-c" data-ic="${k},${i}"><button type="button" class="it-ab" data-item="${k},${i}" aria-label="Abrir ${n}">${mini(arte(k,r))}<span class="it-t"><b>${n}</b><small>${esc(sub.filter(Boolean).join(' · ')||'Toque para preencher')}</small>
      <span class="it-g">${lc?`<i class="lug">${esc(lc)}</i>`:'<i class="lug sem">Sem lugar</i>'}${tags.map(t=>`<i>${esc(t)}</i>`).join('')}</span></span>${v?`<span class="it-ca"><b>${esc(v.replace(/ \+ Des.*/,''))}</b><small>CA${/Des/.test(v)?' + Des':''}</small></span>`:''}</button>
      ${k==='arm'?`<button type="button" class="it-ro rola-arma" data-ra="${i}" aria-label="Rolar ataque com ${n}, ${esc(total(r))}"><b>${esc(total(r))}</b>${DADO}</button>`:''}</div>`;
  }
  /* ---------- peças do inventário ---------- */
  // meia bolinha = meio espaço, na mesma cor das bolinhas do lugar
  const pesa=(v,cor)=>{if(!cor)return '';const n=Math.min(3,Math.ceil(v-1e-9));return Array.from({length:n},(_,j)=>`<i style="background:linear-gradient(90deg,${cor} ${Math.min(1,v-j)*100}%,transparent 0)"></i>`).join('')};
  const prima=r=>/obra[- ]prima/i.test((r.n||'')+' '+(r.p||'')+' '+(r.d||''));
  function peca(k,r,i,cor){
    const alj=k==='eq'&&Flechas.aljava(r),q=k==='eq'&&ok(r.q)&&+r.q>1?'×'+r.q:'',v=espDe(k,r);
    return `<button type="button" class="inv-p t-${k}${prima(r)?' op':''}" data-ip="${k},${i}" aria-label="${esc(nome(k,r))}${q?', '+q.slice(1)+' unidades':''}, ${v?nfm(v)+' espaço(s)':'não ocupa espaço'}">${mini(arte(k,r))}<b>${esc(nome(k,r))}</b><small>${v?pesa(v,cor)+nfm(v)+(v===1||v===.5?' espaço':' espaços'):'Não ocupa'}</small>${alj?`<em>${Flechas.total(r)}/20</em>`:q?`<em>${esc(q)}</em>`:''}</button>`;
  }

  /* ---------- janela do item ---------- */
  let J=null; // {k,i,r,m}
  const le=()=>VER&&!VER.ed;
  const campo=(k,i,r,[c,p,,t],cl='')=>`<label class="it-f ${cl}"><small>${p}</small><input data-lk="${k}" data-li="${i}" data-lc="${c}" value="${esc(r[c])}"${le()?' disabled':''}${t==='dec'?' inputmode="decimal" placeholder="0"':t==='num'?' '+NM+' placeholder="1"':t==='auto'?` placeholder="${esc(fm(ataqueAuto(r)))}" data-auto="1"`:' placeholder="–" autocomplete="off"'}></label>`;
  const explica=r=>props(r).map(p=>`<p><b>${esc(p)}.</b> ${esc(PROPS[p])}</p>`).join('');
  function corpo(){
    const {k,i,r}=J,a=arte(k,r),fl=k==='eq'&&Flechas.tipo(r),alj=k==='eq'&&Flechas.aljava(r),lc=locDe(k,r),L=le(),tr=r.runa||r.flechas;
    const campos=k==='eq'?[!alj&&['q','Quantidade',3,'num'],!fl&&['e','Espaços (cada)',3,'dec'],['k','Custo',3]].filter(Boolean):LS[k].filter(([c])=>c!=='n'&&c!=='p');
    const txt=k==='eq'?['d','Descrição']:['p','Propriedades'];
    return `<div class="it-e">${mini(a)}<button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>
      <div class="it-d">${L?'':'<button type="button" class="it-tr" data-iar="abre">Trocar ícone</button>'}<small class="it-tp">${esc(k==='arm'?r.lv||'Arma':k==='arv'?r.lv||'Armadura ou proteção':'Equipamento')}</small>
      <input class="it-n" data-lk="${k}" data-li="${i}" data-lc="n" value="${esc(r.n)}" placeholder="Nome do item" aria-label="Nome" ${TX} ${tr?'readonly':''} ${L?'disabled':''}>
      ${k==='arm'&&!L?`<button type="button" class="btn main it-rola rola-arma" data-ra="${i}">${DADO}<span>Rolar ataque <b>${esc(total(r))}</b></span></button>`:''}
      <div class="it-fs">${campos.map(c=>c[0]==='q'&&!L?`<div class="it-f qt"><small>Quantidade</small><span><button type="button" data-iqt="-1" aria-label="Menos um">−</button><input data-lk="eq" data-li="${i}" data-lc="q" value="${esc(r.q)}" ${NM} placeholder="1" aria-label="Quantidade"><button type="button" data-iqt="1" aria-label="Mais um">+</button></span></div>`:campo(k,i,r,c)).join('')}</div>
      ${k==='eq'?Flechas.detalhes(r,i):''}
      <label class="it-f tx"><small>${txt[1]}</small><textarea data-lk="${k}" data-li="${i}" data-lc="${txt[0]}" rows="2" ${TX} placeholder="${k==='eq'?'O que ele é ou faz':'Separadas por vírgula'}" ${L?'disabled':''}>${esc(r[txt[0]])}</textarea></label>
      ${k==='eq'?'':`<div class="it-ex">${explica(r)}</div>`}
      <div class="loc"><small>Onde está</small>${[...SPC,['','Sem lugar']].map(([c,n])=>`<button type="button" class="${lc===c?'on':''}" data-ls="${k},${i},${c}"${L?' disabled':''}>${esc(n)}</button>`).join('')}</div>
      ${L?'':`<div class="it-ac">${S.npc||VER?'':`<button type="button" class="btn o" data-transferir="${k},${i}">Enviar para jogador</button>`}<button type="button" class="btn o rm" data-lr="${k},${i}">Remover</button></div>`}</div>`;
  }
  function desenha(){if(J)J.m.querySelector('.it-j').innerHTML=corpo();cresce()}
  function cresce(){J?.m.querySelectorAll('textarea').forEach(t=>{t.style.height='auto';t.style.height=Math.min(320,t.scrollHeight+2)+'px'})}
  function abrir(k,i){
    const r=(S.l[k]||[])[i];if(!r)return;
    const m=modal('<div class="it-j"></div>');m.querySelector('.mbox').classList.add('it-caixa');m.setAttribute('role','dialog');m.setAttribute('aria-label',nome(k,r));
    J={k,i,r,m};desenha();
    m.addEventListener('click',e=>{if(e.target.closest('[data-ra]'))return void fecharModal();const b=e.target.closest('[data-iar],[data-iqt]');if(!b||!J||le())return;const d=b.dataset;
      if(d.iqt){J.r.q=String(Math.max(1,(ok(J.r.q)?+J.r.q:1)+ +d.iqt));const x=m.querySelector('[data-lc=q]');x.value=J.r.q;save();rs();return}
      if(d.iar==='abre')return galeria();
      if(d.iar!=='volta'){if(d.iar)J.r.im=d.iar;else delete J.r.im;save();rl(J.k);rs()}
      desenha();m.querySelector('.mbox').scrollTop=0});
  }
  function galeria(){
    const {k,r}=J,atual=arte(k,r);
    J.m.querySelector('.it-j').innerHTML=`<div class="it-ga"><h2 class="titulo">Escolher o ícone</h2><div class="it-gr"><button type="button" data-iar="" class="${r.im?'':'on'}">${mini(arte(k,{...r,im:''}))}<small>Pelo nome</small></button>${Object.keys(ICONES).map(a=>`<button type="button" data-iar="${a}" class="${r.im===a||!r.im&&0?'on':''}">${mini(a)}<small>${esc(ICONES[a][0])}</small></button>`).join('')}</div><button type="button" class="btn o" data-iar="volta">Voltar</button></div>`;
    J.m.querySelector('.mbox').scrollTop=0;
  }
  const aberto=()=>J&&J.m.isConnected?J:(J=null);
  // depois de digitar num campo: atualiza o cartão, os espaços e o que depende dele na janela
  function mudou(k,c){
    if(k!=='eq'||c==='n')rl(k);if('enqs'.includes(c)||k==='eq')rs();
    if(!aberto())return;const {r,m}=J;
    const au=m.querySelector('[data-auto]'),tt_=m.querySelector('.it-rola b'),ex=m.querySelector('.it-ex');
    if(au)au.placeholder=fm(ataqueAuto(r));if(tt_)tt_.textContent=total(r);if(ex&&c==='p')ex.innerHTML=explica(r);if(c==='p'||c==='d')cresce();
    if(c==='n'&&!r.im){const e=m.querySelector('.it-e .it-q'),a=arte(k,r);if(e&&e.dataset.ico!==a)e.outerHTML=mini(a)}
  }
  // o total automático depende dos atributos e do BBA: upd() chama e só refaz os cartões se algum mudou
  function totais(){const L=S.l.arm||[],a=[...$$('#L_arm .it-ro b')].map(e=>e.textContent).join('|');if(a!==L.map(total).join('|'))rl('arm')}
  // a ficha mudou por fora (nuvem, desfazer, outro personagem): a janela não pode gravar no item errado
  function confere(){
    if(!aberto())return;const r=(S.l[J.k]||[])[J.i];if(r===J.r)return;
    if(r&&r.n===J.r.n&&J.m.contains(document.activeElement)){J.r=r;return}
    if(r&&r.n===J.r.n){J.r=r;desenha()}else{J=null;fecharModal()}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(!b)return;const [k,i]=b.dataset.item.split(',');abrir(k,+i)});
  const lugar=(k,n)=>k==='corpo'||k==='cinto'||k==='bolsa'?'lugar-'+k:arte('eq',{n});
  return {props,lugar,arte,mini,cartao,peca,abrir,mudou,confere,totais,nome,total,aberto,desenha};
})();
