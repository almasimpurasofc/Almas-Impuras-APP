/* Itens da ficha (0.38.0, pedido do dono: "a interface dos itens está ultrapassada").
   - Armas e Armaduras: cartões (`cartao`) com o ícone, os números que importam e o total que rola ao tocar.
   - Equipamentos: um bloco só por lugar (Corpo, Cinto, Mochila, extras e Sem lugar), com as bolinhas dos espaços e as peças
     em quadros (`peca`). Tocar abre o item; segurar (ou arrastar com o mouse) leva para outro lugar (ferramentas.js).
   - `abrir(k,i)`: a janela do item. Todo campo continua editável ali mesmo (data-lk/li/lc, como sempre).
   - Aparência (0.39.0): `r.ft` = ilustração da galeria, guardada em `S.itim[r.ft]` (uma vez só, mesmo que vários itens usem);
     `r.fx` = {k,c} efeito mágico do quadro (src/itens-fx.js), 0 = nenhum; sem ele vale o do primeiro efeito mágico da lista.
     `r.mg` = [{n,d,k}] efeitos mágicos escritos pelo jogador, só anotação. `r.t` = descrição de armas e armaduras.
     Quem desenha um item usa `quadro(k,r)`; `mini(ícone)` é só para o que não é item.
   - Ícones: `ICONES` (src/itens-icones.js), vetor. `r.im` = ícone escolhido pelo jogador; sem ele, `arte` acha pelo nome. */
const Itens=(()=>{
  const limpa=n=>semAc(String(n||'')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  // ICO3 (src/itens-3d.js) = ícones em imagem, em itens/<nome>.webp; o vetor de ICONES fica para quem ainda não tem imagem
  const I3=new Set(ICO3),temI=a=>!!a&&typeof a==='string'&&(I3.has(a)||Object.hasOwn(ICONES,a));
  // nome exato do item mundano → ícone (n) e ícone → nome (i); montado no primeiro uso, porque `semAc` vem depois, em app.js
  const mun=()=>{if(mun.v)return mun.v;const n=new Map(),i={};for(const [,L] of MUNDANOS)for(const r of L){n.set(limpa(r[0]),r[3]);i[r[3]]||=r[0].replace(/ \(.*/,'')}return mun.v={n,i}};
  const nomeI=a=>ICONES[a]?.[0]||mun().i[a]||a;
  const lug=k=>SPN[k]||'';
  // palavras de itens criados pelo jogador; o nome exato do livro vem antes (POR)
  const PAL=[[/pocao|frasco|elixir|oleo|veneno|antidoto|unguento|tonico|agua benta/,'pocao'],[/aljava/,'aljava'],[/flecha|virote/,'flecha'],[/grimorio|livro|diario|tomo|codice/,'livro'],[/pergaminho|mapa|carta|documento|contrato/,'pergaminho'],
    [/chave|gazua/,'chave'],[/corda|gancho/,'corda'],[/tocha/,'tocha'],[/lanterna|lampiao|lamparina/,'lanterna'],[/vela|castical|candelabro/,'castical'],[/anel|alianca/,'anel'],[/amuleto|colar|medalha|talisma|simbolo|broche|pingente/,'colar'],
    [/cantil|odre|garrafa/,'cantil'],[/mochila|bolsa|bornal|sacola|\bsaco\b|kit|barraca|cobertor|saco de dormir/,'mochila'],[/racao|comida|\bpao\b|carne|queijo|fruta|refeicao/,'comida'],[/\broupa|traje|vestido|disfarce/,'roupa'],[/ferramenta|kit de|picareta|\bpa\b|pe de cabra|martelo de ferreiro|prego|\bpitao/,'ferramenta'],[/moeda|tesouro/,'moeda'],[/alaude|violao|harpa|lira|flauta|instrumento|bandolim/,'alaude'],[/corno|trompa|chifre|berrante/,'corno'],
    [/calice|taca|caneca|copo/,'calice'],[/gema|joia|cristal|pedra|rubi|diamante|esmeralda|safira|runa|perola|orbe/,'gema'],[/\bbau\b|caixa|cofre/,'bau'],
    [/katana/,'katana'],[/wakizashi|tanto\b/,'wakizashi'],[/naginata/,'naginata'],[/punhal|faca|kris|estilete/,'adaga'],[/zweihander|claymore|espadao|duas maos.*espada|espada.*duas maos/,'montante'],[/rapieira|florete|sabre/,'sabre'],[/cimitarra|alfange/,'cimitarra'],
    [/gladio|espada curta/,'espada-curta'],[/espada|lamina|excalibur/,'espada-longa'],[/marreta|malho/,'malho'],[/martelo/,'martelo-de-guerra'],[/machad/,'machado-de-guerra'],[/tridente|forcado/,'tridente'],[/alabarda|bardiche/,'alabarda'],[/glaive|gadanha|guisarme/,'glaive'],
    [/pique/,'lanca-longa'],[/lanca/,'lanca'],[/mangual/,'mangual'],[/estrela da manha|maca estrela/,'maca-estrela'],[/\bmaca\b|cetro/,'maca'],[/porrete|clava|tacape/,'clava'],[/bordao|cajado|bastao|varinha|vara/,'cajado'],[/foice/,'foice'],[/chicote|corrente/,'chicote'],
    [/besta/,'besta-leve'],[/arco/,'arco-longo'],[/funda|estilingue/,'funda'],[/dardo|shuriken/,'dardo'],[/garra|soqueira|manopla|luva/,'manopla'],[/soco|punho|desarmad|chute|mordida/,'golpe-desarmado'],
    [/escudo.*pesado.*madeira|escudo.*madeira.*pesado/,'escudo-pesado-de-madeira'],[/escudo.*pesado/,'escudo-pesado-de-aco'],[/escudo.*(leve|pequeno).*(aco|ferro|metal)/,'escudo-leve-de-aco'],[/escudo.*(leve|pequeno|madeira)/,'escudo-leve-de-madeira'],[/escudo|broquel/,'escudo-medio'],[/malha/,'cota-de-malha'],[/couraca|peitoral/,'couraca-de-peitoral'],[/placa|completa/,'armadura-completa'],[/escama|lamelar|brunea/,'brunea'],[/pele/,'gibao-de-peles'],[/couro|gibao/,'couro'],[/acolchoad/,'acolchoada'],[/manto|tunica|veste|capa/,'roupa']];
  // só para equipamentos, antes do resto: a poção e o frasco têm a cor do que guardam
  const PEQ=[[/(pocao|frasco|elixir|tonico).*(mana|magia|arcan)/,'pocao-mana'],[/(pocao|frasco|elixir|tonico).*(arrefec|frio|gelo|gelad|resfri|friagem)/,'pocao-fria'],[/veneno|antidoto|acido|toxic|peconha/,'frasco-veneno'],[/\boleo\b|unguento|pomada/,'frasco-oleo'],[/elixir|tonico|invisibil/,'frasco-elixir'],
    [/caixa.*fogo|pederneira|isqueiro|fogueira/,'caixa-de-fogo'],[/(estojo|tubo|porta|canudo).*(mapa|pergaminho)/,'estojo-de-mapa'],[/componente|algibeira/,'bolsa-de-componentes'],[/(kit|estojo|bolsa).*(cura|curandeir|medic|socorro)|bandagem|atadura/,'kit-de-cura'],[/saco de dormir|cobertor|manta/,'saco-de-dormir'],
    [/barraca|tenda|acampamento/,'lugar-tenda'],[/carroca|carruagem|carreta|treno|trailer/,'lugar-carroca'],[/cavalo|egua|montaria|\bmula\b|\bburro\b|jumento|potro/,'lugar-cavalo'],[/\bcasa\b|quarto|estalagem|taverna|cabana|castelo|mansao/,'lugar-casa'],[/navio|barco|bote|canoa|caravela/,'lugar-navio'],[/\bcinto|cinturao/,'lugar-cinto'],[/^corpo$/,'lugar-corpo'],[/^bolsa|bornal|sacola/,'lugar-bolsa'],[/\bsaco\b/,'saco']];
  // pedaço do nome: nos equipamentos valem também os mundanos; nas armas não (o Martelo de carpinteiro não é um Martelo de Guerra)
  const POR=eq=>(POR.l||=[Object.keys(ICONES),[...new Set([...Object.keys(ICONES),...ICO3])]].map(l=>l.sort((a,b)=>b.length-a.length)))[+!!eq];
  const guarda=new Map();
  const arte=(k,r)=>{const a=acha(k,r);return temI(a)?a:'bau'};
  const OFI=/ferrament.*\b(alfaiate|carpinteiro|coureiro|cozinheiro|escriba|ferreiro|joalheiro|lavrador|oleiro|pedreiro|pintor|serralheiro|vidreiro)/;
  // armaduras e acessórios do livro 0.2 que usam um ícone de outro nome
  const LIV={'camisao-de-malha':'cota-de-malha-parcial','meia-armadura':'placas-parcial','cravos-para-armadura':'cravo','cravos-para-escudo':'cravo'};
  function acha(k,r){
    if(temI(r.im))return r.im;
    const n=limpa(r.n),ch=k+'|'+n+'|'+(r.lv||'')+'|'+(n?'':r.p||'');if(guarda.has(ch))return guarda.get(ch);if(k!=='eq'&&LIV[n]&&temI(LIV[n]))return LIV[n];
    const eq=k==='eq'&&n.replace(/-/g,' ');let a=eq&&mun().n.get(n)||(temI(n)&&(eq||Object.hasOwn(ICONES,n))?n:'')||eq&&OFI.test(eq)&&'ferramenta-'+OFI.exec(eq)[1]||eq&&(PEQ.find(([p])=>p.test(eq))||[])[1];
    if(!a)a=POR(eq).find(s=>('-'+n+'-').includes('-'+s+'-'));
    if(!a){const t=n.replace(/-/g,' ');a=(PAL.find(([p])=>p.test(t))||[])[1]}
    if(!a){const p=semAc((r.p||'')+' '+(r.lv||'')+' '+(r.a||''));
      a=k==='arm'?(/municao|alcance \d/.test(p)?'arco-longo':/extensao/.test(p)?'lanca':'espada-longa'):k==='arv'?(/escudo/.test(p)?'escudo-medio':/pesada/.test(p)?'armadura-completa':/media/.test(p)?'cota-de-malha-parcial':'couro'):'bau'}
    if(guarda.size>400)guarda.clear();guarda.set(ch,a);return a;
  }
  // sem internet e com a imagem ainda não guardada: volta ao desenho em vetor
  document.addEventListener('error',e=>{const i=e.target;if(!i.classList?.contains('i3')||i.dataset.falha)return;i.dataset.falha=1;const a=i.getAttribute('src').slice(6,-5),v=ICX[a]?a:'bau';I3.delete(a);i.outerHTML=svg(v)},true);
  const svg=a=>I3.has(a)?`<img class="i3" src="itens/${a}.webp" alt="" loading="lazy" decoding="async" draggable="false">`:`<svg viewBox="${ICX[a][0]} ${ICX[a][1]} ${ICX[a][2]} ${ICX[a][2]}" aria-hidden="true"><g transform="rotate(${ICONES[a][2]} 24 24)">${ICONES[a][1]}</g></svg>`;
  const mini=(a,cl='')=>`<span class="it-q ${cl}" data-ico="${a}">${svg(a)}</span>`;

  /* ---------- ilustração e efeitos mágicos ---------- */
  const IMG=45000,IMGS=9e5;   // letras por ilustração e por ficha (o aparelho guarda tudo junto, uns 5 MB)
  const boa=s=>typeof s==='string'&&s.length<=IMG&&/^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(s);
  const foto=(r,x=S)=>{const s=typeof r.ft==='string'&&x&&x.itim&&Object.hasOwn(x.itim,r.ft)&&x.itim[r.ft];return typeof s==='string'&&s.startsWith('data:image/')?s:''};
  const magias=r=>Array.isArray(r.mg)?r.mg.filter(m=>m&&typeof m==='object'&&(m.n||m.d)):[];
  const kDe=m=>ItensFx.certo(m)?m.k:'brilho';
  const fxDe=r=>{if(r.fx===0)return null;if(ItensFx.certo(r.fx))return r.fx;const m=magias(r)[0];return m?{k:kDe(m)}:null};
  function quadro(k,r,cl='',g=128,x=S){
    const a=arte(k,r),im=foto(r,x),f=fxDe(r),d=im?`<img src="${esc(im)}" alt="" draggable="false">`:svg(a);
    return `<span class="it-q ${cl}${im?r.ft[0]==='t'?' ft':' ft ftc':''}${f?' fx':''}" data-ico="${a}">${f?ItensFx.camadas(f,d,g):d}</span>`;
  }
  const usadas=x=>new Set(['arm','arv','eq'].flatMap(k=>(x.l?.[k]||[]).map(r=>r&&r.ft).filter(Boolean)));
  // guarda a ilustração na ficha e devolve a chave dela ('t' = fundo transparente, 'o' = cheia); vazio = não coube
  function guardaFoto(x,s,transp){
    if(!boa(s))return '';const c=(transp?'t':'o')+Imagens.marca(s).slice(0,14),I=x.itim=x.itim||{};
    if(!I[c]){const u=usadas(x);let n=s.length;for(const q in I)if(q!=='_im'&&typeof I[q]==='string'&&u.has(q))n+=I[q].length;if(n>IMGS||JSON.stringify(B).length>42e5)return '';I[c]=s}
    return c;
  }
  // ao abrir o aplicativo: saem as ilustrações que nenhum item usa mais
  function arruma(x){
    const I=x.itim;if(!I)return;if(typeof I!=='object'||Array.isArray(I)){delete x.itim;return}
    const u=usadas(x);for(const o of [I,I._im||{}])for(const c in o)if(c!=='_im'&&(!u.has(c)||typeof o[c]!=='string'))delete o[c];
    if(I._im&&!Object.keys(I._im).length)delete I._im;if(!Object.keys(I).length)delete x.itim;
  }
  // a ficha que vai para amigos e mesas leva as ilustrações até um limite; o resto aparece com o ícone
  function enxuta(x,max=12e4){
    if(!x.itim)return x;const I={};let n=0;for(const c of usadas(x)){const s=x.itim[c];if(typeof s==='string'&&n+s.length<=max){I[c]=s;n+=s.length}}
    const r={...x,itim:I};if(!n)delete r.itim;return r;
  }
  const nome=(k,r)=>(r.n||'').trim()||(k==='arm'?'Arma sem nome':k==='arv'?'Armadura sem nome':'Item sem nome');
  const total=r=>String(r.b??'').trim()!==''?String(r.b):fm(ataqueAuto(r));
  const DADO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7zM12 2L7.5 9.500h9zM3 7l4.500 2.500L12 22l4.500-12.500L21 7"/></svg>';

  /* ---------- cartões de armas e armaduras ---------- */
  const props=r=>Object.keys(PROPS).filter(p=>String(r.p||'').split(',').some(x=>{x=x.trim();return x===p||x.startsWith(p+' ')}));
  function cartao(k,r,i){
    const lc=lug(locDe(k,r)),n=esc(nome(k,r)),v=k==='arv'&&String(r.c||'').trim();
    const sub=k==='arm'?[r.d,r.c&&'crítico '+r.c,r.a]:[r.f&&'Força '+r.f,r.x&&r.x!=='0'&&'penalidade '+String(r.x).replace('-','−'),r.l&&'desl. '+r.l];
    const tags=k==='arm'?props(r).slice(0,3):[r.m&&(r.m==='0'?'Sem Destreza':r.m==='Sem limite'?'Destreza livre':'Destreza até '+r.m)].filter(Boolean);
    return `<div class="it-c" data-ic="${k},${i}"><button type="button" class="it-ab" data-item="${k},${i}" aria-label="Abrir ${n}">${quadro(k,r)}<span class="it-t"><b>${n}</b><small>${esc(sub.filter(Boolean).join(' · ')||'Toque para preencher')}</small>
      <span class="it-g">${lc?`<i class="lug">${esc(lc)}</i>`:'<i class="lug sem">Sem lugar</i>'}${tags.map(t=>`<i>${esc(t)}</i>`).join('')}${magias(r).slice(0,3).map(m=>`<i class="enc" style="--c:${ItensFx.cor({k:kDe(m)})}">${esc(m.n||'Efeito mágico')}</i>`).join('')}</span></span>${v?`<span class="it-ca"><b>${esc(v.replace(/ \+ Des.*/,''))}</b><small>CA${/Des/.test(v)?' + Des':''}</small></span>`:''}</button>
      ${k==='arm'?`<button type="button" class="it-ro rola-arma" data-ra="${i}" aria-label="Rolar ataque com ${n}, ${esc(total(r))}"><b>${esc(total(r))}</b>${DADO}</button>`:''}</div>`;
  }
  /* ---------- peças do inventário ---------- */
  // meia bolinha = meio espaço, na mesma cor das bolinhas do lugar
  const pesa=(v,cor)=>{if(!cor)return '';const n=Math.min(3,Math.ceil(v-1e-9));return Array.from({length:n},(_,j)=>`<i style="background:linear-gradient(90deg,${cor} ${Math.min(1,v-j)*100}%,transparent 0)"></i>`).join('')};
  const prima=r=>/obra[- ]prima/i.test((r.n||'')+' '+(r.p||'')+' '+(r.d||''));
  function peca(k,r,i,cor){
    const alj=k==='eq'&&Flechas.aljava(r),q=k==='eq'&&ok(r.q)&&+r.q>1?'×'+r.q:'',v=espDe(k,r);
    return `<button type="button" class="inv-p t-${k}${prima(r)?' op':''}" data-ip="${k},${i}" aria-label="${esc(nome(k,r))}${q?', '+q.slice(1)+' unidades':''}, ${v?nfm(v)+' espaço(s)':'não ocupa espaço'}">${quadro(k,r)}<b>${esc(nome(k,r))}</b><small>${v?pesa(v,cor)+nfm(v)+(v===1||v===.5?' espaço':' espaços'):'Não ocupa'}</small>${alj?`<em>${Flechas.total(r)}/20</em>`:q?`<em>${esc(q)}</em>`:''}</button>`;
  }

  /* ---------- janela do item ---------- */
  let J=null; // {k,i,r,m}
  const le=()=>VER&&!VER.ed;
  const campo=(k,i,r,[c,p,,t],cl='')=>`<label class="it-f ${cl}"><small>${p}</small><input data-lk="${k}" data-li="${i}" data-lc="${c}" value="${esc(r[c])}"${le()?' disabled':''}${t==='dec'?' inputmode="decimal" placeholder="0"':t==='num'?' '+NM+' placeholder="1"':t==='auto'?` placeholder="${esc(fm(ataqueAuto(r)))}" data-auto="1"`:' placeholder="–" autocomplete="off"'}></label>`;
  const explica=r=>props(r).map(p=>`<p><b>${esc(p)}.</b> ${esc(PROPS[p])}</p>`).join('');
  function corpo(){
    const {k,i,r}=J,fl=k==='eq'&&Flechas.tipo(r),alj=k==='eq'&&Flechas.aljava(r),lc=locDe(k,r),L=le(),tr=r.runa||r.flechas;
    const campos=k==='eq'?[!alj&&['q','Quantidade',3,'num'],!fl&&['e','Espaços (cada)',3,'dec'],['k','Custo',3]].filter(Boolean):LS[k].filter(([c])=>c!=='n'&&c!=='p');
    const desc=k==='eq'?'d':'t';
    const mg=magias(r),im=foto(r);
    return `<div class="it-e${im?' ft':''}">${im?`<img class="it-fu" src="${esc(im)}" alt="">`:''}${quadro(k,r,'',256)}<button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>
      <div class="it-d">${L?'':'<button type="button" class="it-tr" data-iar="abre">Ícone, ilustração e efeito</button>'}<small class="it-tp">${esc(k==='arm'?r.lv||'Arma':k==='arv'?r.lv||'Armadura ou proteção':'Equipamento')}</small>
      <input class="it-n" data-lk="${k}" data-li="${i}" data-lc="n" value="${esc(r.n)}" placeholder="Nome do item" aria-label="Nome" ${TX} ${tr?'readonly':''} ${L?'disabled':''}>
      ${k==='arm'&&!L?`<button type="button" class="btn main it-rola rola-arma" data-ra="${i}">${DADO}<span>Rolar ataque <b>${esc(total(r))}</b></span></button>`:''}
      <div class="it-fs">${campos.map(c=>c[0]==='q'&&!L?`<div class="it-f qt"><small>Quantidade</small><span><button type="button" data-iqt="-1" aria-label="Menos um">−</button><input data-lk="eq" data-li="${i}" data-lc="q" value="${esc(r.q)}" ${NM} placeholder="1" aria-label="Quantidade"><button type="button" data-iqt="1" aria-label="Mais um">+</button></span></div>`:campo(k,i,r,c)).join('')}</div>
      ${k==='eq'?Flechas.detalhes(r,i):''}
      ${k==='eq'?'':`<label class="it-f tx"><small>Propriedades</small><textarea data-lk="${k}" data-li="${i}" data-lc="p" rows="1" ${TX} placeholder="Separadas por vírgula" ${L?'disabled':''}>${esc(r.p)}</textarea></label>
      <div class="it-ex">${explica(r)}</div>`}
      ${mg.length||!L?`<div class="it-mgs"><h3>Efeitos mágicos</h3>${(r.mg||[]).map((m,j)=>m&&typeof m==='object'&&(m.n||m.d)?`<div class="it-mg" style="--c:${ItensFx.cor({k:kDe(m)})}"><span class="it-q fx">${ItensFx.camadas({k:kDe(m)},'',96)}</span><div><b>${esc(m.n||'Efeito mágico')}</b><div class="it-mgx" data-mgx="${j}"></div></div>${L?'':`<button type="button" data-img="${j}" aria-label="Editar ${esc(m.n||'efeito')}">${LAPIS}</button>`}</div>`:'').join('')}
        ${L?'':'<button type="button" class="it-mgn" data-img="novo">＋ Efeito mágico</button>'}</div>`:''}
      ${L&&!r[desc]?'':L?`<div class="it-f tx"><small>Descrição</small><div class="it-mgx" data-mgx="d"></div></div>`:`<label class="it-f tx"><small>Descrição</small><textarea data-lk="${k}" data-li="${i}" data-lc="${desc}" rows="2" ${TX} placeholder="${k==='eq'?'O que ele é ou faz':'A história e a aparência dela'}">${esc(r[desc])}</textarea></label>`}
      <div class="loc"><small>Onde está</small>${[...SPC,['','Sem lugar']].map(([c,n])=>`<button type="button" class="${lc===c?'on':''}" data-ls="${k},${i},${c}"${L?' disabled':''}>${esc(n)}</button>`).join('')}</div>
      ${L?'':`<div class="it-ac">${S.npc||VER?'':`<button type="button" class="btn o" data-transferir="${k},${i}">Enviar para jogador</button>`}<button type="button" class="btn o rm" data-lr="${k},${i}">Remover</button></div>`}</div>`;
  }
  function desenha(){
    if(!J)return;J.tela='';const c=J.m.querySelector('.it-j');c.innerHTML=corpo();
    c.querySelectorAll('[data-mgx]').forEach(e=>{const q=e.dataset.mgx;e.append(Config.blocos(String(q==='d'?J.r[J.k==='eq'?'d':'t']:J.r.mg[+q].d||'')))});cresce();
  }
  function cresce(){J?.m.querySelectorAll('textarea').forEach(t=>{t.style.height='auto';t.style.height=Math.min(320,t.scrollHeight+2)+'px'})}
  function abrir(k,i){
    const r=(S.l[k]||[])[i];if(!r)return;
    const m=modal('<div class="it-j"></div>');m.querySelector('.mbox').classList.add('it-caixa');m.setAttribute('role','dialog');m.setAttribute('aria-label',nome(k,r));
    J={k,i,r,m};desenha();
    m.addEventListener('click',e=>{if(e.target.closest('[data-ra]'))return void fecharModal();const b=e.target.closest('[data-iar],[data-iqt],[data-ift],[data-ifk],[data-ifc],[data-img],[data-ims]');if(!b||!J||le())return;const d=b.dataset;
      if(d.iqt){J.r.q=String(Math.max(1,(ok(J.r.q)?+J.r.q:1)+ +d.iqt));const x=m.querySelector('[data-lc=q]');x.value=J.r.q;save();rs();return}
      if(d.img!=null)return editaMg(d.img==='novo'?-1:+d.img);
      if(d.ims!=null)return gravaMg(d.ims);
      if(d.ifk!=null){if(J.tela==='mg'){J.mk=d.ifk;m.querySelectorAll('[data-ifk]').forEach(x=>x.classList.toggle('on',x===b));return}
        const mg0=magias(J.r)[0];if(!d.ifk){if(mg0)J.r.fx=0;else delete J.r.fx}else J.r.fx={k:d.ifk};return aparece()}
      if(d.ifc!=null){const f=fxDe(J.r);if(!f)return;J.r.fx=d.ifc?{k:f.k,c:d.ifc}:{k:f.k};return aparece()}
      if(d.ift==='tira'){delete J.r.ft;return aparece()}
      if(d.iar==='abre')return galeria();
      if(d.iar!=='volta'){if(d.iar)J.r.im=d.iar;else delete J.r.im;save();rl(J.k);rs()}
      desenha();m.querySelector('.mbox').scrollTop=0});
  }
  const grade=(sel,nada)=>`<div class="it-gr fx">${nada?`<button type="button" data-ifk="" class="${sel?'':'on'}"><span class="it-q">${nada}</span><small>Nenhum</small></button>`:''}${Object.entries(ItensFx.LISTA).map(([q,[n]])=>`<button type="button" data-ifk="${q}" class="${sel===q?'on':''}"><span class="it-q fx">${ItensFx.mini(q)}</span><small>${n}</small></button>`).join('')}</div>`;
  const CORES=['#ff5a2a','#ffc94a','#6fd05a','#46d8c8','#4a9bff','#9a5cff','#ff6ac0','#e0263a','#f2ecdf'];
  // depois de mudar a aparência: a ficha, os cartões e esta tela, sem perder a rolagem
  function aparece(){const b=J.m.querySelector('.mbox'),y=b.scrollTop;save();rl(J.k);rs();galeria();b.scrollTop=y}
  function galeria(){
    const {k,r}=J,im=foto(r),f=fxDe(r);J.tela='ap';
    J.m.querySelector('.it-j').innerHTML=`<div class="it-ga"><div class="it-gt">${quadro(k,r,'',256)}<div><h2 class="titulo">Aparência</h2><button type="button" class="btn main" data-iar="volta">Pronto</button></div></div>
      <h3>Ilustração</h3><div class="it-il"><label class="btn o arq">${im?'Trocar a imagem':'Escolher da galeria'}<input type="file" id="itFoto" accept="image/*" hidden></label>${im?'<button type="button" class="btn o" data-ift="tira">Tirar</button>':''}</div>
      <p class="nt">Imagem com fundo transparente fica solta no quadro, com o efeito por trás.</p>
      <h3>Efeito no quadro</h3>${grade(f&&f.k,svg(arte(k,r)))}
      ${f?`<div class="it-co" role="group" aria-label="Cor do efeito"><button type="button" data-ifc="" class="${f.c?'':'on'}" style="--c:${ItensFx.LISTA[f.k][2]}" aria-label="Cor original"></button>${CORES.map(c=>`<button type="button" data-ifc="${c}" class="${f.c===c?'on':''}" style="--c:${c}" aria-label="Cor ${c}"></button>`).join('')}</div>`:''}
      <h3>Ícone</h3>${im?'<p class="nt">O ícone aparece se você tirar a ilustração.</p>':''}<div class="it-gr"><button type="button" data-iar="" class="${r.im?'':'on'}">${mini(arte(k,{...r,im:''}))}<small>Pelo nome</small></button>${[...new Set([...Object.keys(ICONES),...ICO3])].map(a=>`<button type="button" data-iar="${a}" class="${r.im===a?'on':''}">${mini(a)}<small>${esc(nomeI(a))}</small></button>`).join('')}</div></div>`;
    J.m.querySelector('.mbox').scrollTop=0;
  }
  // a janela de recorte toma o lugar da do item, que volta em seguida
  async function daGaleria(file){
    const {k,i,r}=J,id=S.id,nm=r.n;let s;
    try{s=await fotoDe(file,{item:1})}catch(e){if(e.message!=='cancelado')tt('Não consegui usar essa imagem.')}
    const a=S&&S.id===id&&(S.l[k]||[])[i];if(!a||a.n!==nm)return;
    if(s){const c=guardaFoto(S,s.d,s.transp);if(c){a.ft=c;save();rl(k);rs()}else tt('Não coube: esta ficha já guarda muitas ilustrações. Tire a de outro item.')}
    abrir(k,i);if(J)galeria();
  }
  document.addEventListener('change',e=>{if(e.target.id==='itFoto'&&e.target.files[0]&&aberto()&&!le())daGaleria(e.target.files[0])});
  function editaMg(j){
    const m=(J.r.mg||[])[j]||{};J.tela='mg';J.mj=j;J.mk=m.k&&ItensFx.certo(m)?m.k:'brilho';
    J.m.querySelector('.it-j').innerHTML=`<div class="it-ga"><h2 class="titulo">Efeito mágico</h2>
      <label class="it-f"><small>Nome</small><input id="mgNome" maxlength="80" value="${esc(m.n)}" placeholder="Lâmina flamejante" ${TX} autocomplete="off"></label>
      <label class="it-f tx"><small>O que ele faz</small><textarea id="mgTxt" rows="4" maxlength="3000" ${TX} placeholder="Causa mais 1d6 de dano de Fogo.">${esc(m.d)}</textarea></label>
      <p class="nt">Fica anotado na descrição, nada é rolado sozinho. Dá para usar **negrito** e runas, como [fogo] e [luz].</p>
      <h3>Aparência</h3>${grade(J.mk)}
      <div class="it-ac"><button type="button" class="btn main" data-ims="ok">Guardar</button>${j<0?'':'<button type="button" class="btn o rm" data-ims="tira">Remover</button>'}</div><button type="button" class="btn o" data-ims="volta">Voltar</button></div>`;
    J.m.querySelector('.mbox').scrollTop=0;cresce();
  }
  function gravaMg(o){
    const {r,k,mj}=J;
    if(o!=='volta'){
      const L=Array.isArray(r.mg)?r.mg:[];
      if(o==='tira')L.splice(mj,1);
      else{const n=J.m.querySelector('#mgNome').value.trim(),d=J.m.querySelector('#mgTxt').value.trim();if(!n&&!d)return tt('Dê um nome ao efeito.');
        const novo={n,d,k:J.mk};if(mj<0){if(L.length>=20)return tt('Este item já tem 20 efeitos.');L.push(novo)}else L[mj]=novo}
      if(L.length)r.mg=L;else{delete r.mg;if(r.fx===0)delete r.fx}
      save();rl(k);rs();
    }
    desenha();J.m.querySelector('.mbox').scrollTop=0;
  }
  const aberto=()=>J&&J.m.isConnected?J:(J=null);
  // depois de digitar num campo: atualiza o cartão, os espaços e o que depende dele na janela
  function mudou(k,c){
    if(k!=='eq'||c==='n')rl(k);if('enqs'.includes(c)||k==='eq')rs();
    if(!aberto())return;const {r,m}=J;
    const au=m.querySelector('[data-auto]'),tt_=m.querySelector('.it-rola b'),ex=m.querySelector('.it-ex');
    if(au)au.placeholder=fm(ataqueAuto(r));if(tt_)tt_.textContent=total(r);if(ex&&c==='p')ex.innerHTML=explica(r);if(c==='p'||c==='d')cresce();
    if(c==='n'&&!r.im&&!J.tela&&!foto(r)){const e=m.querySelector('.it-e .it-q'),a=arte(k,r);if(e&&e.dataset.ico!==a)e.outerHTML=quadro(k,r,'',256)}
  }
  // o total automático depende dos atributos e do BBA: upd() chama e só refaz os cartões se algum mudou
  function totais(){const L=S.l.arm||[],a=[...$$('#L_arm .it-ro b')].map(e=>e.textContent).join('|');if(a!==L.map(total).join('|'))rl('arm')}
  // a ficha mudou por fora (nuvem, desfazer, outro personagem): a janela não pode gravar no item errado
  function confere(){
    if(!aberto())return;const r=(S.l[J.k]||[])[J.i];if(r===J.r)return;
    if(r&&r.n===J.r.n&&J.m.contains(document.activeElement)){J.r=r;return}
    if(r&&r.n===J.r.n){J.r=r;if(J.tela==='ap'){const b=J.m.querySelector('.mbox'),y=b.scrollTop;galeria();b.scrollTop=y}else if(J.tela!=='mg')desenha()}else{J=null;fecharModal()}
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(!b)return;const [k,i]=b.dataset.item.split(',');abrir(k,+i)});
  const lugar=(k,n)=>k==='bolsa'?'mochila':k==='corpo'||k==='cinto'?'lugar-'+k:arte('eq',{n});
  return {temI,props,lugar,arte,mini,quadro,magias,kDe,foto,boa,guardaFoto,arruma,enxuta,cartao,peca,abrir,mudou,confere,totais,nome,total,aberto,desenha};
})();
