/* Almas Impuras · Ficha de personagem.
   Várias fichas (uma por personagem) salvas no aparelho em localStorage['ai-fichas'];
   com conta (conta.js), tudo vai também para a nuvem. Automações iguais às da Ficha 2e (V 1.1) em PDF. */
'use strict';
const gi=n=>GL[n]?`<i class="gl gl-${GL[n]}" aria-hidden="true"></i>`:'',gis=x=>ELS.filter(e=>GL[e]&&String(x).includes(e)).map(gi).join(''),NOM='<svg class="ng" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm=n=>(n>=0?'+':'')+n,ok=v=>v!==''&&v!=null&&!isNaN(+v),nu=v=>ok(v)?+v:0,fl=x=>Math.floor((x-10)/2);

/* ---------- regras da ficha (Ficha 2e V 1.1) ---------- */
// graduações por nível de cada classe (somadas ao mod. de Inteligência)
const GD={'Assassino':3,'Berserker':2,'Caçador':3,'Discípulo de Gaia':3,'Elementar':4,'Escudeiro':2,'Guerreiro':2,'Monge':3,'Paladino':3,'Samurai':2};
// atributo de conjuração de cada classe
const CA={'Assassino':'int','Berserker':'int','Caçador':'int','Discípulo de Gaia':'sab','Elementar':'int','Escudeiro':'int','Guerreiro':'int','Monge':'int','Paladino':'car','Samurai':'int'};
// perícias de classe (índices de SK)
const CSK={"Assassino":[0,2,5,12,13,17,19,21,22,23,24,27,28,29,30,31,32,33,26],"Berserker":[0,1,6,14,19,22,27,28,29,30,34],"Caçador":[1,6,10,13,14,19,20,21,22,25,27,28,29,30,31,32,34],"Discípulo de Gaia":[1,3,6,10,14,19,20,25,27,28,29,30,31,32,34,35],"Elementar":[3,4,7,11,20,24,26,28,29,35],"Escudeiro":[1,2,6,8,17,19,22,27,28,29,31,32,33,34],"Guerreiro":[1,6,8,13,19,22,27,28,29,31,32,34],"Monge":[0,2,6,11,16,19,20,28,29,30,31,32,33],"Paladino":[1,3,6,15,16,17,20,25,28,29,31,32,33],"Samurai":[0,1,2,5,6,17,19,22,27,28,29,31,32,33]};
const CATB={'Comum':1,'Incomum':2,'Sagrada':3,'Lendária':4,'Divina':5,'Profana':6}; // CD = base + categoria
const CT={},CP={},PR={A:[12,48],M:[9,24],R:[8,0]},PN={A:'Alta',M:'Média',R:'Ruim'},PF=(x,L)=>Math.floor((PR[x][1]+PR[x][0]*L)/24);CLS.forEach(c=>{CT[c.n]=c.b;CP[c.n]=c.p});
/* BBA por classe (tabela do livro): Boa = nível × 1, Média = nível × 0,75, Baixa = nível × 0,5. Multiclasse: somam-se as frações e arredonda-se no fim
   (em quartos, para não errar na vírgula). A progressão de cada classe vem da tabela dela (BBA do 10º nível: 10, 7 ou 5). */
const BQ={B:4,M:3,R:2},BN={B:'Boa',M:'Média',R:'Baixa'},CB={};CLS.forEach(c=>{const x=c.b&&c.b[9]&&c.b[9][0];CB[c.n]=x>=10?'B':x>=7?'M':x?'R':''});
const ataques=b=>{const r=[b];for(let x=b-4;b>=5&&x>=1;x-=4)r.push(x);return r.map(fm).join(' / ')};

/* ---------- banco de fichas ---------- */
const CHAVE='ai-fichas',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const novaFicha=nome=>({id:uid(),criada:Date.now(),atualizado:Date.now(),f:{nome:nome||''},pr:{},known:[],l:{},cls:[],sp:{}});
/* Nomes antigos de magias (renomeadas no livro): fichas salvas, de amigos, mesas e importadas passam ao nome novo. */
const MAGANT={'Palma de Thenebris':'Palma de Thenebris I','Redirecionar Ataque':'Redirecionar Ataque I','Fissura':'Fissura I','Passo Nebuloso Básico':'Passo Nebuloso'},magNova=n=>MAGANT[n]||n,magNomes=a=>Array.isArray(a)?[...new Set(a.map(magNova))]:a;
// 0.35.0: o Criar passo a passo da 0.34.0 guardava a Habilidade Exclusiva em Regras importantes; passa para o campo próprio
const HEXV='**Habilidade Exclusiva**\n',hexMuda=f=>{if(!f.hex&&typeof f.regras==='string'&&f.regras.startsWith(HEXV)){f.hex=f.regras.slice(HEXV.length);f.regras=''}};
/* até a 0.49.0, abrir o mapa da mesa gravava o id dela como mana, e responder Vou/Talvez/Não vou entrava nas magias conhecidas */
const PRESK=new Set(['vou','talvez','nao']);
const arruma=x=>{Itens.arruma(x);x.known=magNomes(x.known);if(Array.isArray(x.foco))x.foco=magNomes(x.foco);if(x.dv&&Array.isArray(x.dv.m))x.dv.m=magNomes(x.dv.m);if(x.ss&&Array.isArray(x.ss.mag))x.ss.mag.forEach(m=>{if(m&&m.n)m.n=magNova(m.n)});if(x.efc)x.efc=Array.isArray(x.efc)?x.efc.filter(p=>p&&typeof p==='object'&&p.n).map(p=>p.u&&Array.isArray(p.mods)?p:{...p,u:p.u||'inst',mods:Array.isArray(p.mods)?p.mods:[]}):[];x.f=x.f||{};hexMuda(x.f);if(x.f.mana&&!MI[x.f.mana])x.f.mana='';if(Array.isArray(x.known))x.known=x.known.filter(n=>!PRESK.has(n));x.pr=x.pr||{};x.known=x.known||[];x.l=x.l||{};for(const k in x.l)if(Array.isArray(x.l[k])&&x.l[k].some(r=>!r||typeof r!=='object'))x.l[k]=x.l[k].filter(r=>r&&typeof r==='object');if(Array.isArray(x.l.eq))x.l.eq.forEach(corrigirPocao);if(Array.isArray(x.l.arv))x.l.arv.forEach(corrigirArmadura);if(Array.isArray(x.l.arm))x.l.arm.forEach(corrigirArma);x.cls=x.cls||[];x.sp=x.sp||{};if(!Array.isArray(x.foco))x.foco=[];x.criada=x.criada||Date.now();x.atualizado=x.atualizado||Date.now();return x};
/* magia criada, venha de onde vier (importada, de amigo, da mesa, do backup): sem um dos textos, a lista do Grimório parava */
const magBoa=s=>{if(!s||typeof s!=='object'||!String(s.n??'').trim())return null;for(const k of 'necptrkud'){const v=s[k];if(typeof v!=='string')s[k]=Array.isArray(v)?magTexto({d:v}):v==null||typeof v==='object'?'':String(v)}return s};
/* o texto corrido de uma magia: do livro (blocos) ou criada (texto) */
const magTexto=s=>typeof s.d==='string'?s.d:(Array.isArray(s.d)?s.d:[]).map(b=>b&&b.t||'').filter(Boolean).join('\n').replace(/[\u0001-\u0004]/g,'');
let B=null,S=null,VER=null; // VER: vendo a ficha de um amigo (só leitura)
try{B=JSON.parse(localStorage.getItem(CHAVE))}catch(e){B=null}
if(!B||!B.fichas){
  B={v:3,fichas:{},apagadas:{},custom:[],customAt:0,atual:null};
  // a versão 0.1 guardava uma ficha só em 'ai02' (antes 'ai01'): vira o primeiro personagem
  let o=null;try{o=JSON.parse(localStorage.getItem('ai02')||localStorage.getItem('ai01')||'null')}catch(e){}
  if(o&&o.f){const x=arruma({...novaFicha(),f:o.f,pr:o.pr,known:o.known,l:o.l,cls:o.cls,sp:o.sp});B.fichas[x.id]=x;B.custom=o.custom||[];B.atual=x.id}
}
B.apagadas=B.apagadas||{};B.custom=(Array.isArray(B.custom)?B.custom:[]).filter(magBoa);B.social=B.social||{};
B.fichas=B.fichas&&typeof B.fichas==='object'?B.fichas:{};for(const id in B.fichas){const x=B.fichas[id];if(!x||typeof x!=='object')delete B.fichas[id];else{if(!x.f||typeof x.f!=='object')x.f={};x.id=x.id||id;arruma(x)}} // uma ficha estragada não impede o app de abrir
if(!Object.keys(B.fichas).length){const x=novaFicha();B.fichas[x.id]=x}
if(!B.fichas[B.atual])B.atual=Object.values(B.fichas).sort((a,b)=>a.criada-b.criada)[0].id;
S=B.fichas[B.atual];
/* memória cheia: saem primeiro as Versões (ficha:hist) de fichas que não existem mais, depois as mais antigas; a ficha nunca deixa de ser salva por elas */
const gravar=()=>{const j=JSON.stringify(B),poe=()=>{try{localStorage.setItem(CHAVE,j);return true}catch(e){return false}},H='ficha:hist:';if(poe())return;
  for(const cabe of [id=>B.fichas[id]?12:0,()=>4,()=>1,()=>0]){
    for(const k of Object.keys(localStorage).filter(k=>k.startsWith(H)))try{const n=cabe(k.slice(H.length)),L=n?JSON.parse(localStorage.getItem(k)):[];if(!n)localStorage.removeItem(k);else if(L.length>n)localStorage.setItem(k,JSON.stringify(L.slice(-n)))}catch(e){localStorage.removeItem(k)}
    if(poe())return}
  tt('A memória do aparelho encheu: a última mudança não foi salva. Tire fotos ou fichas que não usa mais.')};
/* VER.ed: o mestre mexendo na ficha de um jogador que deixou (S.vme): cada mudança volta para o jogador (editaMestre) */
const save=()=>{if(VER){if(VER.ed)editaMestre();return}if(window.Desfazer)Desfazer.marca();S.atualizado=Math.max(Date.now(),(Number(S.atualizado)||0)+1);gravar();if(window.Conta)Conta.touch();if(S.vis&&window.Amigos)Amigos.mudou(S)};
/* todas as magias que valem para a ficha aberta: livro, as minhas criadas e, na ficha de um amigo, as criadas por ele (S.mc) */
/* magia de Vários Elementos (ou de elemento variável) aparece em todos os filtros de elemento */
const variosEl=s=>/Vári|Variáv/i.test(s.e||'')||(typeof ELS!=='undefined'&&ELS.filter(e=>String(s.e).includes(e)).length>2);
const magTodas=()=>{const l=[...SP,...B.custom];if(S&&Array.isArray(S.mc))S.mc.forEach(s=>{if(magBoa(s)&&!l.some(z=>z.n==s.n))l.push({...s,amigo:1})});return l};
/* magias criadas que a ficha x usa (conhecidas, Foco, Magia Divina), para ir junto quando ela é compartilhada */
const magCriadasDe=x=>{const usa=new Set([...(x.known||[]),...(x.foco||[]),...((x.dv&&x.dv.m)||[])]),m=new Map();
  [...(B.custom||[]),...(Array.isArray(x.mc)?x.mc:[])].forEach(s=>{if(s&&usa.has(s.n)&&!m.has(s.n)){const {own,amigo,...r}=s;m.set(s.n,r)}});return [...m.values()]};
const salvarMagias=()=>{B.customAt=Date.now();gravar();if(window.Conta)Conta.touch()};
const lista=()=>Object.values(B.fichas).sort((a,b)=>a.criada-b.criada);
/* a ficha que abre quando a aberta é apagada: um personagem, nunca um NPC */
const proxima=()=>{let x=lista().find(y=>!y.npc);if(!x){x=novaFicha();B.fichas[x.id]=x}return x};
const nomeDe=x=>(x.f.nome||'').trim()||'Personagem sem nome';
const nivelDe=x=>x.cls.reduce((s,c)=>s+Math.floor(nu(c.l)),0);
const classesDe=x=>x.cls.filter(c=>c.n).map(c=>(c.n=='Outra'?(c.o||'Outra'):c.n)+' '+(Math.floor(nu(c.l))||'')).join(' / ');

/* mescla os dados da nuvem com os do aparelho: em cada personagem vale a versão mais nova; exclusões também viajam */
/* diário da campanha (aba Mestre): por entrada vale a edição mais nova; exclusões viajam */
function mesclarDiario(a,b){a=a||{e:{},x:{}};b=b||{e:{},x:{}};const x={...(a.x||{})};Object.entries(b.x||{}).forEach(([k,v])=>{x[k]=Math.max(x[k]||0,v)});const e={};new Set([...Object.keys(a.e||{}),...Object.keys(b.e||{})]).forEach(id=>{const p=(a.e||{})[id],q=(b.e||{})[id],m=!p?q:!q?p:((q.at||0)>(p.at||0)?q:p);if(m&&!(x[id]>=(m.at||0)))e[id]=m});return{e,x}}
// A conta e o Owlbear podem mexer em campos diferentes entre duas leituras.
const vitaisSinc = ['ca','pv','pvm','pvt','pm','pmm'];
function resumoSinc(x) {
  return {at:x.atualizado, f:Object.fromEntries(vitaisSinc.map(k=>[k,x.f?.[k]])),
    cond:structuredClone(x.ss?.cond), cont:structuredClone(x.ss?.cont), r:partesSinc(x)};
}
/* marca de cada parte da ficha (campos de f, magias conhecidas, foco, talentos, classes…), para juntar o que mudou em dois lugares ao mesmo
   tempo (0.45.0): antes valia a ficha inteira mais nova, e a magia marcada no app sumia se o mapa gravasse a vida logo em seguida */
const FORASINC=new Set(['id','criada','atualizado','f','ss','invRev','foto','tkc','itim','_im','tot']),marcaSinc=v=>{const s=JSON.stringify(v)||'';let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length.toString(36)};
const valeSinc=v=>!(v==null||v===''||(Array.isArray(v)&&!v.length));
function partesSinc(x){
  const r={};for(const k in x)if(k!=='l'&&!FORASINC.has(k)&&valeSinc(x[k]))r[k]=marcaSinc(x[k]);
  for(const k in x.f||{})if(!vitaisSinc.includes(k)&&valeSinc(x.f[k]))r['f.'+k]=marcaSinc(x.f[k]);
  for(const k in x.l||{})if(valeSinc(x.l[k]))r['l.'+k]=marcaSinc(x.l[k]);return r;
}
/* partes que só o outro lado mudou desde a última sincronização: {parte: valor} */
function soOutro(x,outro,base){
  const a=partesSinc(x),b=partesSinc(outro),m={};
  for(const k of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(base)]))if(a[k]===base[k]&&b[k]!==base[k]&&a[k]!==b[k]){const [q,i]=k.split(/\.(.*)/s);if(q==='l'&&(x.invRev?.[i]||0)!==(outro.invRev?.[i]||0))continue;m[k]=i===undefined?outro[k]:outro[q]?.[i]}
  return m;
}
function mesclarPersonagem(a,b,base) {
  if(!a || !b) return a || b;
  let x=(b.atualizado||0)>(a.atualizado||0)?b:a;
  const outro = x===a ? b : a;
  // Um ajuste de PV feito em outro aparelho não pode desfazer uma transferência.
  for(const k of ['arm','arv','eq']){
    const ra=a.invRev?.[k]||0,rb=b.invRev?.[k]||0;
    if(ra===rb)continue;
    const origem=ra>rb?a:b;
    x={...x,l:{...x.l,[k]:origem.l?.[k]||[]},invRev:{...x.invRev,[k]:Math.max(ra,rb)}};
  }
  if(!base || a.atualizado===base.at || b.atualizado<=base.at) return x;

  const igual = (u,v)=>JSON.stringify(u)===JSON.stringify(v);
  // Em conflito no mesmo campo, prevalece a edição mais recente.
  const unir = (u,v,antes)=>igual(u,antes)?v:u;
  const f={...x.f};
  for(const k of vitaisSinc) f[k]=unir(f[k],outro.f?.[k],base.f[k]);
  const ss={...x.ss};
  ss.cond=unir(ss.cond,outro.ss?.cond,base.cond);
  ss.cont=unir(ss.cont,outro.ss?.cont,base.cont);
  if(ss.cont===x.ss?.cont && ss.cont && outro.ss?.cont && base.cont) {
    const chave=c=>c.hab?'h:'+c.hab:'n:'+c.n;
    const mapa=l=>new Map(l.map(c=>[chave(c),c]));
    const ant=mapa(base.cont), alternativo=mapa(outro.ss.cont);
    ss.cont=ss.cont.map(c=>{
      const id=chave(c);
      return alternativo.has(id)?unir(c,alternativo.get(id),ant.get(id)):c;
    });
  }
  const so=base.r?soOutro(x,outro,base.r):{},topo={},l={...x.l};let mais=0;
  for(const k in so){const [q,i]=k.split(/\.(.*)/s),v=structuredClone(so[k]);mais++;if(i===undefined)topo[k]=v;else if(q==='l')l[i]=v||[];else f[i]=v??''}
  if(!mais && igual(f,x.f) && igual(ss,x.ss||{}))return x;
  return {...x,...topo,f,l,...(x.ss||outro.ss?{ss}:{}),atualizado:Math.max(Date.now(),Number(x.atualizado)+1)};
}
/* magias criadas, uma a uma (0.45.0): antes a lista mais nova apagava a magia feita em outro aparelho. customX = {nome: hora em que foi apagada} */
function mesclarMagias(R){
  if(!Array.isArray(R.custom)&&!R.customX)return;
  const X={...B.customX},m=new Map(),novo=(R.customAt||0)>(B.customAt||0);
  for(const [n,t] of Object.entries(R.customX||{}))X[n]=Math.max(X[n]||0,+t||0);
  for(const s of B.custom)if(s&&s.n)m.set(s.n,s);
  for(const s of R.custom||[])if(magBoa(s)){const a=m.get(s.n),d=a?(s.at||0)-(a.at||0):1;if(d>0||(d===0&&novo))m.set(s.n,s)}
  const l=[...m.values()].filter(s=>!((X[s.n]||0)>(s.at||0)));
  if(JSON.stringify(l)!==JSON.stringify(B.custom))B.custom=l;
  B.customX=X;B.customAt=Math.max(B.customAt||0,R.customAt||0);
}
/* guarda uma magia criada, nova ou mudada (antes = nome antigo): acerta o nome em todas as fichas e avisa o mapa pelo `atualizado` */
function poeMagia(s,antes){
  const at=Date.now(),i=B.custom.findIndex(z=>z.n===(antes||s.n)),usa=(x,n)=>[x.known,x.foco,x.dv&&x.dv.m].some(l=>Array.isArray(l)&&l.includes(n));s={...s,own:1,at};
  if(i<0)B.custom=[...B.custom,s];else{B.custom=B.custom.map((z,j)=>j===i?s:z);
    lista().forEach(x=>{if(!usa(x,antes||s.n))return;if(antes&&antes!==s.n)for(const [o,k] of [[x,'known'],[x,'foco'],[x.dv||{},'m']])if(Array.isArray(o[k]))o[k]=o[k].map(n=>n===antes?s.n:n);x.atualizado=at})}
  if(antes&&antes!==s.n)B.customX={...B.customX,[antes]:at};salvarMagias();
}
function mesclar(R,base={}){
  if(!R||!R.fichas)return false;
  const antes=JSON.stringify([B.fichas,B.apagadas,B.custom,B.social,B.prefsAt,B.diario,B.mesas,B.mesasJ,B.campJog]);
  if(window.mesclarCampJog&&!R.so)mesclarCampJog(R);
  if(R.diario)B.diario=mesclarDiario(B.diario,R.diario);
  if(window.mesclarMesas&&!R.so)mesclarMesas(R);
  if(R.social)B.social=mesclarSocial(B.social||{},R.social);
  const ap={...B.apagadas};Object.entries(R.apagadas||{}).forEach(([k,v])=>{ap[k]=Math.max(ap[k]||0,v)});
  const ids=new Set([...Object.keys(B.fichas),...Object.keys(R.fichas)]),F={};
  ids.forEach(id=>{const a=B.fichas[id],b=R.fichas[id],x=mesclarPersonagem(a,b,base[id]);if(x&&!(ap[id]>=(x.atualizado||0)))F[id]=arruma(x)});
  const anteriores=B.fichas;B.fichas=F;B.apagadas=ap;
  mesclarMagias(R);
  if(R.prefs&&(R.prefsAt||0)>(B.prefsAt||0)){B.prefs=R.prefs;B.prefsAt=R.prefsAt;setTimeout(()=>window.Prefs&&Prefs.aplica(B.prefs),0)}
  if(!Object.keys(B.fichas).length){const x=novaFicha();B.fichas[x.id]=x}
  if(!B.fichas[B.atual])B.atual=lista()[0].id;
  S=B.fichas[B.atual];
  for(const [id,x] of Object.entries(anteriores))if(JSON.stringify(x.invRev)!==JSON.stringify(F[id]?.invRev))window.Desfazer?.limpar(id);
  if(JSON.stringify([B.fichas,B.apagadas,B.custom,B.social,B.prefsAt,B.diario,B.mesas,B.mesasJ,B.campJog])==antes)return false;gravar();return true;
}

/* ---------- montagem da ficha ---------- */
const NM='type="number" inputmode="numeric"',TX='autocapitalize="sentences" autocorrect="on" spellcheck="true"',F=(k,l,x=TX)=>`<div><label>${l}</label><input data-f="${k}" ${x}></div>`,N=(k,l,x='')=>F(k,l,NM+' '+x),G=(b,n=2)=>`<div class="g g${n}">${b}</div>`;
const C=(t,b,o)=>`<details class="card"${o?' open':''}><summary><h2>${t}</h2></summary>${b}</details>`,TA=(k,l)=>C(l,`<textarea data-f="${k}" ${TX}></textarea>`,0);
// texto preenchido sozinho pelo livro (raça, origem, classes) e editável; "Usar o texto do livro" troca de novo
const TAA=(k,l,de)=>C(l,`<textarea data-f="${k}" class="auto-txt" ${TX}></textarea><p class="nt aut" id="au_${k}"></p><button class="btn o" data-aut="${k}">Usar o texto do livro</button>`,0);
// campo com lista de opções do livro (raça, origem): botões grandes no lugar do datalist, que o Android mostra mal
const SG=(k,l,g)=>`<div class="sgw"><label>${l}</label><input data-f="${k}" data-sg="${g}" ${TX} autocomplete="off" placeholder="Escolha ou escreva"><div class="sug" hidden></div></div>`;
const ST=(k,l)=>`<div><label>${l}</label><div class="st"><button data-d="${k},-1">−</button><input data-f="${k}" ${NM}><button data-d="${k},1">+</button></div></div>`;
const AU=(id,l)=>`<div><label>${l}</label><b class="auto" id="${id}"></b></div>`;
const TB=(c,h,r)=>`<div class="tb" style="grid-template-columns:${c}">${h.map(x=>`<span class="h">${x}</span>`).join('')}${r}</div>`,NB=n=>`<span class="nm2">${n}</span>`;
/* armas, armaduras e equipamentos: cada linha tem rótulos, local (cinto, mochila, corpo; o id dela continua 'bolsa') e espaços que enchem as bolinhas */
// foto do personagem: quadrado de até 768 px (WebP; poupaIm), guardado na ficha (S.foto); toque no círculo para trocar
const FOTO=`<div class="fotoP"><button class="foto" id="fotob" aria-label="Escolher a foto do personagem"><img id="fotoi" alt="" hidden><svg class="foto-v" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5"/></svg><i class="foto-cam"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></i></button>
  <div class="foto-t"><b>Foto do personagem</b><small>Aparece aqui, no cabeçalho e na lista de personagens.</small><div class="g g2"><label class="btn o arq">Escolher<input type="file" id="fotof" accept="image/*" hidden></label><button class="btn o" id="fotox">Remover</button></div></div></div>`;
function rfoto(){const i=$('#fotoi');if(!i)return;i.hidden=!S.foto;if(S.foto)i.src=S.foto;else i.removeAttribute('src');$('#fotox').disabled=!S.foto;
  const h=$('.troca');let hi=h.querySelector('.hfoto');if(S.foto){if(!hi){hi=document.createElement('img');hi.className='hfoto';hi.alt='';h.prepend(hi)}hi.src=S.foto}else if(hi)hi.remove();h.classList.toggle('com-foto',!!S.foto)}
// recortar a foto: janela com a imagem atrás de um círculo; arrastar move, pinça/roda/controle aproxima; sai um quadrado de até 768 px (WebP)
// a imagem tem partes transparentes? (olha uma cópia pequena)
function transparente(im,x=0,y=0,l=0){const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d',{willReadFrequently:true});if(l)g.drawImage(im,x,y,l,l,0,0,48,48);else g.drawImage(im,0,0,48,48);
  const d=g.getImageData(0,0,48,48).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<200)n++;return n>70}
// ilustração quadrada que cabe no limite: baixa a qualidade e depois o tamanho
function ilustra(im,x,y,l){const transp=transparente(im,x,y,l);
  for(const N of [320,256,200,144,100]){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x,y,l,l,0,0,N,N);
    for(const q of [.86,.76,.64]){let d=c.toDataURL('image/webp',q);if(!d.startsWith('data:image/webp'))d=transp?c.toDataURL('image/png'):c.toDataURL('image/jpeg',q);if(Itens.boa(d))return {d,transp}}}
  return null}
// {item:1} = ilustração de item (src/itens.js): recorte quadrado, aceita a imagem inteira e fundo transparente; devolve {d, transp}
/* imagem que fica na ficha (foto, token): até 768 px e 170 mil letras. Com a memória do aparelho enchendo (são 5 milhões de letras para tudo), entra menor. faz(N) desenha com N de lado */
function poupaIm(faz,maior=768){const cheio=(localStorage[CHAVE]||'').length,L=cheio>3.6e6?384:cheio>2.4e6?512:768;let d='';
  for(const N of [768,640,512,384].filter(n=>n<=L)){const c=faz(Math.max(1,Math.min(N,Math.round(maior))));for(const q of [.86,.78]){d=c.toDataURL('image/webp',q);if(!d.startsWith('data:image/webp'))d=transparente(c)?c.toDataURL('image/png'):c.toDataURL('image/jpeg',q);if(d.length<17e4)return d}}
  return d}
function fotoDe(file,{item}={}){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),img=new Image();
  img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('imagem'))};
  img.onload=()=>{const V=280,W=img.naturalWidth,H=img.naturalHeight,cobre=V/Math.min(W,H),min=item?V/Math.max(W,H):cobre;let k=item&&transparente(img)?min:cobre,x=(V-W*k)/2,y=Math.min(0,(V-H*k)*0.22),fim=false;
    const m=modal(`<h2 class="titulo">${item?'Enquadrar a ilustração':'Recortar a foto'}</h2><p class="nt c">Arraste para enquadrar. Aproxime com dois dedos, a roda do mouse ou o controle abaixo.</p>
      <div class="corte${item?' it-q':''}" id="corte" style="width:${V}px;height:${V}px"><img src="${u}" alt="" draggable="false">${item?'':'<i class="corte-mira"></i>'}</div>
      <label class="corte-zoom">Aproximar<input type="range" id="cortez" min="0" max="100" value="0"></label>
      <div class="g g2"><button class="btn o" data-fecha>Cancelar</button><button class="btn main" id="corteok">Usar esta parte</button></div>`);
    const box=m.querySelector('#corte'),im=box.querySelector('img'),zr=m.querySelector('#cortez'),max=cobre*5;
    const lim=(v,t)=>t<V?(V-t)/2:Math.min(0,Math.max(V-t,v)),prende=()=>{x=lim(x,W*k);y=lim(y,H*k)};
    const pinta=()=>{prende();im.style.transform=`translate(${x}px,${y}px) scale(${k})`;zr.value=Math.round((k-min)/(max-min)*100)};
    const zoom=(nk,cx,cy)=>{nk=Math.min(max,Math.max(min,nk));x=cx-(cx-x)*nk/k;y=cy-(cy-y)*nk/k;k=nk;pinta()};
    im.style.width=W+'px';im.style.height=H+'px';pinta();
    const pts=new Map();let ini=null;
    box.addEventListener('pointerdown',e=>{box.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});ini=null});
    box.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p0=pts.get(e.pointerId),r=box.getBoundingClientRect();
      if(pts.size===1){x+=e.clientX-p0.x;y+=e.clientY-p0.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});pinta();return}
      pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;
      if(!ini){ini={d,k};return}zoom(ini.k*d/ini.d,cx,cy)});
    const solta=e=>{pts.delete(e.pointerId);ini=null};box.addEventListener('pointerup',solta);box.addEventListener('pointercancel',solta);
    box.addEventListener('wheel',e=>{e.preventDefault();const r=box.getBoundingClientRect();zoom(k*(e.deltaY<0?1.1:1/1.1),e.clientX-r.left,e.clientY-r.top)},{passive:false});
    zr.addEventListener('input',()=>zoom(min+(max-min)*zr.value/100,V/2,V/2));
    m.querySelector('#corteok').onclick=()=>{if(item){const r=ilustra(img,-x/k,-y/k,V/k);fim=true;fecharModal();URL.revokeObjectURL(u);return r?ok(r):no(new Error('imagem'))}
      const d=poupaIm(N=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,-x/k,-y/k,V/k,V/k,0,0,N,N);return c},V/k);
      fim=true;fecharModal();URL.revokeObjectURL(u);ok(d)};
    // fechar a janela sem confirmar = cancelar
    const obs=new MutationObserver(()=>{if(!document.body.contains(m)){obs.disconnect();if(!fim){URL.revokeObjectURL(u);no(new Error('cancelado'))}}});obs.observe(document.body,{childList:true});
  };img.src=u})}
const LS={arm:[['n','Arma',4],['k','Custo',2],['b','Ataque',2,'auto'],['d','Dano',2],['c','Crítico',2],['a','Alcance',3],['e','Espaços',3,'dec'],['p','Propriedades',6]],
  arv:[['n','Armadura / item de proteção',4],['k','Custo',2],['c','CA',2],['m','Des. máx.',2],['f','Força mín.',2],['x','Penalidade',2],['l','Deslocamento',2],['e','Espaços',2,'dec'],['p','Propriedades',6]],
  eq:[['n','Item',6],['q','Quantidade',3,'num'],['e','Espaços (cada)',3,'dec']]};
const LN={arm:'arma',arv:'armadura ou escudo',eq:'item'};
const SPC=[['corpo','Corpo'],['cinto','Cinto'],['bolsa','Mochila']];let SPN=Object.fromEntries(SPC);
const LB=k=>`<div id="L_${k}" class="it-l"></div><button class="btn it-mais" data-la="${k}">＋ Adicionar ${LN[k]}</button>`;
/* moedas: '1.200' e '1.200,50' são mil e duzentos; '1.5' é um e meio */
const dinheiro=v=>{let t=String(v??'').replace(/\s/g,'');t=t.includes(',')?t.replace(/\./g,'').replace(',','.'):/^-?\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;const n=parseFloat(t);return isFinite(n)?n:0};
const maisMoeda=(x,k,q)=>{x.f[k]=String(Math.round((dinheiro(x.f[k])+q)*100)/100)};
const dec=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)&&x>0?x:0};
const nfm=x=>String(Math.round(x*100)/100).replace('.',',');
// local de uma linha (a versão antiga dos equipamentos guardava o local escrito à mão em "l")
const locDe=(k,r)=>{if(r.s!=null)return r.s;if(k=='eq'&&r.l){const t=semAc(r.l);for(const[c]of SPC)if(t.includes(c))return c;if(t.includes('mochila'))return 'bolsa'}return ''};
const espDe=(k,r)=>(k==='eq'?Flechas.carga(r):null)??dec(r.e)*(k=='eq'?(ok(r.q)?Math.max(0,+r.q):1):1);
// ataque automático da arma: distância usa o total de distância; Acuidade usa o maior entre corpo a corpo e distância
function ataqueAuto(r){const p=semAc((r.p||'')+' '+(r.a||'')),cc=bbT('bc'),di=bbT('bd');
  const fo=focoArma(r);if(/alcance \d|municao/.test(p))return di+fo;if(/acuidade/.test(p))return Math.max(cc,di)+fo;return cc+fo}
// Foco em Arma: S.fa = o tipo de arma escolhido pelo jogador (Habilidades e recursos); +1 no ataque automático dela
const ehFoco=r=>!!S.fa&&semAc(r.n||'').includes(semAc(S.fa)),focoArma=r=>ehFoco(r)&&Regras.tem('Foco em Arma')?1+(Regras.tem('Foco em Arma Maior')?1:0):0;
// cartões de Armas e Armaduras (src/itens.js); os equipamentos ficam nos lugares, em rs()
function rl(k){const L=S.l[k]||[];
  $('#L_'+k).innerHTML=k==='eq'?'':L.map((r,i)=>Itens.cartao(k,r,i)).join('')||`<p class="nt vazio">Nenhum${k=='arm'?'a arma':'a armadura'} ainda.</p>`}
// Habilidade Exclusiva (Cap. 3): nome, atributo base (hex_a), o efeito do 1º nível (hex) e as evoluções dos níveis 4, 7 e 10 (hex4, hex7, hex10)
const HEXN=[4,7,10],HEXC=C('Habilidade Exclusiva',G(`<div style="grid-column:1/-1"><label>Nome</label><input data-f="hex_n" autocapitalize="sentences"></div><div><label>Atributo base</label><select data-f="hex_a"><option value="">Escolher</option>${AT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>`+AU('hex_m','Mod.'))
  +`<label style="margin-top:12px">1º nível · mecânica e efeitos</label><textarea data-f="hex" ${TX} placeholder="O que ela faz, quando pode ser usada, pontos ou limites, desvantagens"></textarea>`
  +HEXN.map(n=>`<label style="margin-top:12px" id="hexl${n}"></label><textarea data-f="hex${n}" ${TX} placeholder="Como ela evolui no nível ${n}"></textarea>`).join('')
  +`<p class="nt">Criada por você junto com o mestre. O atributo base serve para CDs, testes e efeitos dela.</p><details style="margin-top:8px"><summary><label style="margin:0">▸ Como criar, segundo o livro</label></summary><div class="livro" id="hexlv" style="margin-top:8px"></div></details>`,0);
$('#fh').innerHTML=C('Personagem',FOTO+G(F('nome','Nome')+SG('raca','Raça','r')+SG('orig','Origem','o')+F('alin','Alinhamento','readonly data-alin placeholder="Escolher" aria-haspopup="dialog"')+F('div','Divindade')+F('tam','Tamanho')+F('idi','Idiomas')+AU('ntl','Nível total'))
  +'<label style="margin-top:12px">Mana primordial</label><div class="mg" id="mg"></div>'
  +`<details style="margin-top:10px"><summary><label style="margin:0">▸ Aparência</label></summary><div style="margin-top:8px">${G(F('idade','Idade')+F('sexo','Sexo')+F('alt','Altura')+F('peso','Peso')+F('olhos','Olhos')+F('cab','Cabelo')+F('pele','Pele'))}</div></details>`+`<div class="vis" id="visx"></div>`,1)
+C('Vida, Mana, Defesa e Outros',G(ST('pv','PV atuais')+N('pvm','PV máximos')+N('dc','Dano por contusão')+N('pvt','PV temporários')+ST('pm','PM atuais')+N('pmm','PM máximos')+N('pmt','PM temporários')+N('ca','Classe de armadura')+F('ini','Iniciativa')+F('desl','Deslocamento')+AU('pp','Percepção passiva')+AU('fp','Fluxo elemental passivo'))+'<div id="calx"></div><div id="outx"></div>',1)
+C('Atributos',`<div class="ats">${AT.map(([k,n])=>`<div class="at"><label>${n.slice(0,3)}</label><small>${n}</small><input data-f="${k}" ${NM} placeholder="10"><span class="md" id="m_${k}"></span><div class="tp"><input data-f="${k}_t" ${NM} placeholder="temp."><b id="t_${k}"></b></div></div>`).join('')}</div><button class="btn o" id="atgen" style="width:100%;margin-top:8px">⚖ Distribuir atributos (compra de 27 pontos)</button><p class="nt">Mod. = (valor − 10) ÷ 2, para baixo. Com valor temporário preenchido, ele é que vale nos cálculos.</p>`,1)
+C('Classes e níveis','<div id="xpx"></div><div id="cl"></div><button class="btn o" data-ca="1">+ Adicionar classe</button><p class="nt">Pode combinar quantas classes quiser. Ao escolher uma classe, as perícias de classe dela são marcadas sozinhas.</p><p class="nt" id="csm"></p>',1)
+C('Habilidades e recursos','<div id="usox"></div>',1)
+C('Efeitos e modificadores','<div id="efcx"></div>',0)
+C('Perícias',`<div class="g g4">${AU('gr_c','Das classes')}${N('gr_x','Extras (outros)')}${AU('gr_g','Gastas')}${AU('gr_r','Restantes')}</div><p class="nt">Graduações das classes: cada nível dá as graduações da classe + o mod. de INT que você tinha ou recebeu naquele nível (não é retroativo; o valor temporário não conta). Mudou a INT? O app pergunta se ela foi recebida no último nível ganho ou se vale só para os próximos.</p><p class="nt" id="grh" hidden></p><details class="gdn-d"><summary><label style="margin:0">▸ Graduações por nível</label></summary><p class="nt">A INT de cada nível fica guardada quando ele é ganho (ao mudar a INT, o app pergunta se ela vale para o último nível ganho). Se precisar, corrija aqui.</p><div class="gdn" id="gdn"></div></details>`
  +TB('26px 1fr 48px 48px 42px',['T','Perícia','Grad.','Outros','Total'],SK.map(([n,a,t],i)=>`<input type="checkbox" data-p="sk_${i}" aria-label="Treinada"><span class="sn" id="sn${i}">${n.endsWith('|')?n.slice(0,-1)+' (<input data-f="sn${i}">)':n+(t?'*':'')} <i>${a.toUpperCase()}</i></span><input data-f="sg${i}" ${NM}><input data-f="so${i}" ${NM}><b id="s_${i}"></b>`).join(''))
  +'<p class="nt">T = perícia de classe (marcada sozinha pelas suas classes; dá para mudar à mão). Total = mod. + graduações + outros, +2 se for de classe e tiver 1 graduação ou mais. * só pode ser usada com treino.</p>',0)
+C('Bônus base de ataque',TB('1.3fr 1fr .8fr 1fr 1fr .9fr',['','BBA','Atrib.','Mágico','Outros','Total'],BB.map(([n,a,p])=>`${NB(n)}<input data-f="${p}_b" ${NM}>${a?`<b id="${p}_a"></b>`:`<input data-f="${p}_a" ${NM}>`}<input data-f="${p}_m" ${NM}><input data-f="${p}_o" ${NM}><b id="${p}_t"></b>`).join(''))+'<p class="nt">Corpo a corpo usa FOR e distância DES. No ataque mágico, o atributo em branco usa o de conjuração.</p><h3>Manobras de combate</h3><div id="mnx"></div>'+G(N('mn_o','Outros no teste')+N('mn_do','Outros na defesa'))+'<p class="nt">Teste = 1d20 + BBA + Força + tamanho + outros. Defesa = 10 + BBA + Força + Destreza + tamanho + outros. Talentos e traços de raça já entram em cada manobra. Tentar uma manobra provoca um Ataque de Oportunidade do alvo; metade do dano dele vira penalidade no teste.</p>',1)
+C('Salvaguardas',TB('1.3fr 1fr .8fr 1fr 1fr .9fr',['','Base','Atrib.','Mágico','Outros','Total'],SV.map(([n,a,p])=>`${NB(n)}<input data-f="${p}_b" ${NM}><b id="${p}_a"></b><input data-f="${p}_m" ${NM}><input data-f="${p}_o" ${NM}><b id="${p}_t"></b>`).join(''))+'<p class="nt">Base automática pelas classes (deixe em branco); digite para substituir. Fortitude usa CON, Reflexo DES e Vontade SAB.</p>',1)
+C('Armas',LB('arm')+'<button type="button" class="btn o atq-b" style="width:100%;margin-top:8px">Ataque Total</button>',0)+C('Armaduras e itens de proteção',LB('arv'),0)
+C('Equipamentos','<div class="moedas">'+N('mo_pp','Platina (pp)')+N('mo_po','Ouro (po)')+N('mo_pa','Prata (pa)')+N('mo_pc','Cobre (pc)')+'</div>'+LB('eq')+'<div id="spc"></div><div class="it-pe"><button class="btn o" data-aljava="">Organizar flechas</button><button class="btn o" data-entrega>Enviar ou receber na mesa</button></div>',0)
+C('Magias',G(`<div><label>Atributo de conjuração</label><select data-f="conj"><option value="">Automático</option>${AT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>${AU('cj_m','Mod.')}${N('cd_o','Outros')}${AU('cd','CD base')}`)
  +`<div class="g g3" style="margin-top:10px">${Object.keys(CATB).map(c=>AU('cd_'+CATB[c],c)).join('')}</div>`
  +'<p class="nt" id="cjn"></p><p class="nt">CD base = 10 + mod. de conjuração + outros. Cada categoria soma: Comum +1, Incomum +2, Sagrada +3, Lendária +4, Divina +5, Profana +6.</p><h3>Concentração</h3><div id="ccx"></div>'+G(N('cc_o','Outros na concentração'))+'<h3>Magias conhecidas</h3><div id="kc" class="nt"></div><p class="nt">Marque as magias com ★ no Grimório.</p>',1)
+C('Foco Elemental','<div id="focox"></div>',1).replace('<details class="card"','<details class="card" id="fococ"')
+C('Talentos','<div class="ch" id="tlf"></div><div id="L_tal"></div><button class="btn o" data-tla="1">+ Adicionar talento</button><h3>Anotações</h3><textarea data-f="talentos" '+TX+' placeholder="Outras anotações sobre talentos"></textarea>',0)+HEXC+TA('excl','Habilidades especiais')+TAA('raciais','Informações raciais','raca')+TAA('origem','Origem','orig')+TAA('classeinfo','Informações da classe','cls')+TA('adic','Informações adicionais')
+TA('magicos','Itens mágicos')+TA('hist','História do personagem')+TA('regras','Regras importantes')+TA('nt','Notas');

function locaisExtras(){
  const ids=new Set();
  return (Array.isArray(S.espacos)?S.espacos:[]).filter(x=>{
    if(!x||!/^loc[a-z0-9]{1,40}$/.test(x.id)||typeof x.n!=='string'||ids.has(x.id))return false;
    ids.add(x.id);return true;
  });
}
const LAPIS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16.500 4a1.800 1.800 0 0 1 2.500 0l1 1a1.800 1.800 0 0 1 0 2.500L8.500 19z"/><path d="M14.500 6l3.500 3.500"/></svg>';
function montarEspacos(){
  SPC.splice(3,Infinity,...locaisExtras().map(x=>[x.id,x.n]));
  SPN=Object.fromEntries(SPC);
  // um bloco por lugar: ícone, nome, bolinhas, uso e as peças; o lápis abre a janela do lugar
  $('#spc').innerHTML=SPC.map(([k,n])=>`<div class="spb inv-z" id="sb_${k}" data-iz="${k}">
    <div class="sph">${Itens.mini(Itens.lugar(k,n))}<div class="spt"><b>${esc(n)}</b><div class="dots" id="d_${k}"></div></div><small class="spu" id="u_${k}"></small>
      <button class="org-ed" data-local="${k}" aria-label="Editar ${esc(n)}">${LAPIS}</button></div>
    <div class="inv-pecas" id="l_${k}"></div></div>`).join('')+
    `<div class="spb inv-z solto" data-iz="" id="sb_"><div class="sph">${Itens.mini('saco')}<div class="spt"><b>Sem lugar</b><small>Não entram na conta dos espaços</small></div></div><div class="inv-pecas" id="l_"></div></div>`+
    '<button class="spnovo" data-local=""><i aria-hidden="true">＋</i><span><b>Adicionar espaço</b><small>Carroça, montaria, baú, casa…</small></span></button><p class="nt inv-dica">Toque num item para abrir. Segure e arraste para mudar de lugar.</p>';
}
$('#spc').addEventListener('click',e=>{
  const nv=e.target.closest('[data-iadd]');if(nv)return void Inventario.abrir('eq',nv.dataset.iadd);
  const b=e.target.closest('[data-local]');if(b)janelaEspaco(b.dataset.local);
});
// bolinhas de prévia
const bolinhas=n=>'<span class="dot"></span>'.repeat(Math.min(n,40))+(n>40?`<small>+${n-40}</small>`:'');
/* criar ou editar um lugar. Corpo, Cinto e Mochila só mudam a capacidade; Corpo em branco = 3 + mod. de Força */
function janelaEspaco(id){
  if(VER&&!VER.ed)return;
  const fid=S.id,fixo=['corpo','cinto','bolsa'].includes(id),corpo=id==='corpo',auto=3+em('for');
  const m=modal(`<div class="es-topo">${Itens.mini(Itens.lugar(id,SPN[id]||''))}<div><small>${id?'Editar espaço':'Adicionar espaço'}</small><b id="espVe"></b></div><button type="button" class="it-x" data-fecha aria-label="Fechar">✕</button></div>
    <div class="es-corpo">
    ${id?'':`<div class="es-sug" role="group" aria-label="Sugestões">${['Carroça','Montaria','Baú','Bolsa','Casa','Acampamento','Navio','Cofre'].map(n=>`<button type="button" data-esn="${n}">${Itens.mini(Itens.lugar('',n))}<small>${n}</small></button>`).join('')}</div>`}
    ${fixo?'':`<label class="es-c"><small>Nome</small><input id="espNome" maxlength="40" placeholder="Como se chama?" value="${esc(SPN[id]||'')}" ${TX} autocomplete="off"></label>`}
    <div class="es-c"><small>Quantos espaços cabem</small><div class="es-n"><button type="button" data-esq="-1" aria-label="Menos um">−</button><input id="espMax" type="number" min="0" step="1" inputmode="numeric" aria-label="Capacidade" value="${corpo&&!ok(S.f.e_corpo)?'':id?smax(id):10}" ${corpo?`placeholder="${auto}"`:''}><button type="button" data-esq="1" aria-label="Mais um">+</button></div><div class="dots muitos" id="espBol"></div></div>
    ${corpo?`<button type="button" class="es-auto" id="espAuto"><b>Usar o automático</b><small>3 + modificador de Força = ${auto}</small></button>`:fixo?'<p class="nt">Um Cinto de Equipamentos ou uma Bolsa Pequena dá 2 espaços.</p>':''}
    <p role="alert" hidden></p>
    <div class="es-ac">${id&&!fixo?'<button class="btn o rm" id="espExcluir">Excluir espaço</button>':''}<button class="btn main" id="espOk">${id?'Salvar':'Criar espaço'}</button></div></div>`);
  m.querySelector('.mbox').classList.add('es-caixa');
  const erro=m.querySelector('[role=alert]'),nome=m.querySelector('#espNome'),max=m.querySelector('#espMax');
  const mostra=()=>{
    const n=fixo?SPN[id]:nome.value.trim(),v=max.value===''&&corpo?auto:Math.max(0,Math.floor(+max.value||0)),q=m.querySelector('.es-topo .it-q'),a=Itens.lugar(id,n);
    m.querySelector('#espVe').textContent=n||'Novo espaço';if(q.dataset.ico!==a)q.outerHTML=Itens.mini(a);
    m.querySelector('#espBol').innerHTML=bolinhas(v);erro.hidden=true;
    m.querySelectorAll('[data-esn]').forEach(b=>b.classList.toggle('on',b.dataset.esn===n));
    m.querySelector('#espAuto')?.classList.toggle('on',max.value==='');
  };
  mostra();m.oninput=mostra;
  m.addEventListener('click',e=>{const b=e.target.closest('[data-esn],[data-esq],#espAuto');if(!b)return;
    if(b.dataset.esn)nome.value=b.dataset.esn;
    else if(b.dataset.esq)max.value=Math.max(0,(max.value===''?corpo?auto:0:Math.floor(+max.value||0))+ +b.dataset.esq);
    else max.value='';
    mostra()});
  function salvar(excluir){
    if(fid!==S.id||VER&&!VER.ed)return fecharModal();
    const n=fixo?'':nome.value.trim().replace(/\s+/g,' '),v=max.value;
    if(!excluir){
      if(!fixo&&(!n||SPC.some(([k,x])=>k!==id&&semAc(x)===semAc(n)))){
        erro.textContent=n?'Já existe um espaço com esse nome.':'Dê um nome a este espaço.';erro.hidden=false;return nome.focus();
      }
      if(!(corpo&&v===''&&!max.validity.badInput)&&(!v||!Number.isSafeInteger(+v)||+v<0)){
        erro.textContent='Informe uma capacidade inteira a partir de zero.';erro.hidden=false;return;
      }
    }
    if(fixo){S.f['e_'+id]=v===''?'':String(+v);save();fecharModal();rs();return}
    S.espacos=locaisExtras();
    if(excluir){
      S.espacos=S.espacos.filter(x=>x.id!==id);
      delete S.f['e_'+id];
      for(const k of ['arm','arv','eq'])for(const r of S.l[k]||[])if(r.s===id)r.s='';
    }else{
      const k=id||'loc'+uid();
      if(id){const x=S.espacos.find(a=>a.id===id);if(!x)return fecharModal();x.n=n;}
      else S.espacos.push({id:k,n});
      S.f['e_'+k]=String(+v);
    }
    save();fecharModal();preencher();
  }
  m.querySelector('#espOk').onclick=()=>salvar(false);
  const ex=m.querySelector('#espExcluir');
  if(ex)ex.onclick=()=>{
    erro.hidden=false;erro.textContent='Os itens vão continuar na ficha, sem local definido.';
    ex.textContent='Confirmar exclusão';
    ex.onclick=()=>salvar(true);
  };
}
montarEspacos();
function rm(){$('#mg').innerHTML=Object.keys(MI).map(m=>`<button data-mp="${m}" class="${S.f.mana==m?'on':''}">${m=='Sem Mana'?NOM:gi(m)}<span>${m}</span></button>`).join('')}

/* ---------- cálculos ---------- */
const em=a=>a?fl(ok(S.f[a+'_t'])?+S.f[a+'_t']:ok(S.f[a])?+S.f[a]:10):0,bm=k=>ok(S.f[k])?fm(fl(+S.f[k])):'';
const sk=i=>em(SK[i][1])+nu(S.f['sg'+i])+nu(S.f['so'+i])+(S.pr['sk_'+i]&&nu(S.f['sg'+i])>=1?2:0),ix=n=>SK.findIndex(s=>s[0]==n);
const csum=()=>{let b=0,a=0,u=[0,0,0],k=[0,0,0];S.cls.forEach(c=>{const L=Math.floor(nu(c.l));if(L<1)return;const pb=c.n=='Outra'?c.pb:CB[c.n];if(BQ[pb]){b+=BQ[pb]*L;a=1}
  const p=c.n=='Outra'?[c.p0,c.p1,c.p2]:(CP[c.n]||[]);p.forEach((x,i)=>{if(PR[x]){u[i]+=PR[x][0]*L;k[i]=Math.max(k[i],PR[x][1]);a=1}})});return a?[Math.floor(b/4),...u.map((v,i)=>Math.floor((v+k[i])/24))]:null};
let CSV=null;
const bs=(p,i)=>ok(S.f[p+'_b'])?+S.f[p+'_b']:(CSV?CSV[i]:0);
// atributo de conjuração: o escolhido, ou o da classe do 1º nível do personagem (a primeira da lista; livro 0.2, capítulo 7)
const conjA=()=>S.f.conj||CA[(S.cls.find(c=>CA[c.n]&&Math.floor(nu(c.l))>=1)||{}).n]||'';
/* graduações: não são retroativas. Cada nível da classe guarda a INT normal (sem o temporário) de quando foi ganho em c.gi[k];
   vazio (null) = ainda sem INT na ficha, segue a INT atual até ela ser preenchida (gdFixa). */
const intB=()=>ok(S.f.int)?+S.f.int:null,gdMod=v=>fl(v==null?(intB()??10):+v);
const gdDe=c=>c.n=='Outra'?(ok(c.g)?nu(c.g):null):GD[c.n];
/* c.gu = índice do último nível ganho (só um na ficha): a INT recebida nesse nível, mudada depois de subir o nível, também vale para ele */
function gdSync(){S.cls.forEach(c=>{const L=Math.floor(nu(c.l));if(c.gu!=null&&c.gu>=L)delete c.gu;if(L<1)return;if(!Array.isArray(c.gi))c.gi=[];
  if(c.gi.length<L){while(c.gi.length<L)c.gi.push(intB());S.cls.forEach(x=>delete x.gu);c.gu=L-1}})}
function gdFixa(){const v=intB();if(v==null||VER)return;let m=0;S.cls.forEach(c=>(c.gi||[]).forEach((x,k)=>{if(x==null){c.gi[k]=v;m=1}}));
  if(m){save();upd();return}
  /* INT mudou numa ficha com níveis: o livro não diz em que níveis vem o aumento, então pergunta se ela foi recebida no último nível ganho */
  const c=S.cls.find(x=>x.gu!=null&&x.gi&&x.gu<x.gi.length);if(!c||String(c.gi[c.gu])===String(v)||fl(+c.gi[c.gu])===fl(v))return;
  if($('#gdu1')&&gdFixa.v===v)return;gdFixa.v=v; // o change repete ao tocar fora do campo
  const nm=(c.n=='Outra'?(c.o||'Outra'):c.n)+' '+(c.gu+1)+'º nível',ant=c.gi[c.gu];
  const w=modal(`<h2 class="titulo">INT ${esc(v)}: a partir de qual nível?</h2><p class="nt">As graduações usam a INT que você tinha ou recebeu em cada nível. Essa INT nova foi recebida no ${esc(nm)} (o último que você ganhou) ou só vale para os próximos níveis?</p>
    <div class="g" style="margin-top:12px"><button class="btn main" id="gdu1">Recebi no ${esc(nm)}</button><button class="btn o" id="gdu0">Só para os próximos níveis</button></div><p class="nt">Dá para mudar depois em Perícias › Graduações por nível.</p>`);
  w.querySelector('#gdu1').onclick=()=>{gdFixa.v=null;c.gi[c.gu]=v;save();upd();fecharModal();tt(`${nm}: INT ${v} (${fm(fl(v))}).`)};
  w.querySelector('#gdu0').onclick=()=>{gdFixa.v=null;fecharModal();tt(`${nm} continua com INT ${ant}; a INT ${v} vale a partir do próximo nível.`)}}
const gdNivel=(c,k)=>{const g=gdDe(c);return g==null?0:g+gdMod((c.gi||[])[k])};
/* Humanos (Versatilidade): +1 graduação no 1º nível e a cada nível, somada sozinha às extras */
const grHum=()=>String(S.f.raca||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()=='humano'?nivelDe(S):0;
const gradC=()=>S.cls.reduce((s,c)=>{const L=Math.floor(nu(c.l));let t=0;for(let k=0;k<L;k++)t+=gdNivel(c,k);return s+t},0);
function rgd(){const el=$('#gdn');if(!el||el.contains(document.activeElement))return;const nc=c=>c.n=='Outra'?(c.o||'Outra'):c.n;
  el.innerHTML=S.cls.map((c,i)=>{const L=Math.floor(nu(c.l));if(L<1||!c.n||gdDe(c)==null)return '';const g=gdDe(c);
    return Array.from({length:L},(_,k)=>{const v=(c.gi||[])[k];return `<span>${esc(nc(c))} ${k+1}º</span><input data-gi="${i},${k}" ${NM} value="${v==null?'':esc(v)}"${VER?' disabled':''} placeholder="${intB()??10}" aria-label="INT no nível"><b>${fm(gdMod(v))}</b><b id="gdv${i}_${k}">${gdNivel(c,k)}</b>`}).join('')}).join('');
  el.closest('details').hidden=!el.innerHTML;if(el.innerHTML)el.insertAdjacentHTML('afterbegin','<i>Nível</i><i>INT</i><i>Mod.</i><i>Grad.</i>')}
/* livro final: magias conhecidas pelo nível de personagem (Tabela 3–3, MCON) + Magias Adicionais do Elementar (MADI) */
const magQt=()=>{const nv=Math.min(10,S.cls.reduce((t,c)=>t+(Math.floor(nu(c.l))||0),0)),q={};if(!nv)return q;MCON.h.forEach((c,i)=>{const v=parseInt((MCON.r[nv-1]||[])[i])||0;if(v)q[c]=v});const e=nvEl();Object.entries(MADI).forEach(([n,c])=>{if(+n<=e)q[c]=(q[c]||0)+1});if(Regras.origem('Estudante Elemental'))q.Comum=(q.Comum||0)+1;return q};
const magPode=()=>{const q=Object.entries(magQt());return q.length?`<div style="margin-top:4px">Pelo livro (nível de personagem${nvEl()?' + Magias Adicionais do Elementar':''}): ${q.map(([c,v])=>`${PL[CATS.indexOf(c)]||c} <b>${v}</b>`).join(' · ')}</div>`:''};
const cdBase=()=>10+em(conjA())+nu(S.f.cd_o);
/* Foco Elemental (característica do Elementar): S.foco = nomes das magias guardadas; cabe nível de Elementar em categorias
   (cada magia ocupa a sua categoria: Comum 1 … Divina 5). Para guardar uma magia de uma categoria é preciso conhecer
   ao menos uma magia dessa categoria e, na magia aprimorada, a versão anterior (focoPode); FOCN = nível de Elementar em que as Magias Adicionais dão a 1ª magia da categoria (só no aviso).
   Profana nunca vai para o foco. Sem Elementar a opção não existe. */
const nvEl=()=>S.cls.reduce((s,c)=>s+(c.n=='Elementar'?Math.floor(nu(c.l))||0:0),0);
const catPeso=c=>CATB[c]||0,FOCN={'Comum':1,'Incomum':3,'Sagrada':5,'Lendária':7,'Divina':9},conheceCat=c=>magTodas().some(s=>s.c==c&&S.known.includes(s.n)),focoAnt=n=>{const a=Regras.anterior(n);return a&&!S.known.includes(a)?a:''},focoPode=(c,n)=>FOCN[c]!=null&&nvEl()>0&&conheceCat(c)&&!focoAnt(n),focoMsg=(c,n)=>FOCN[c]!=null&&conheceCat(c)&&focoAnt(n)?`Para guardar ${n} no Foco Elemental, conheça antes ${focoAnt(n)}.`:FOCN[c]==null?`Magia ${c} não pode ir para o Foco Elemental.`:`Para guardar uma magia ${c} no Foco Elemental, conheça antes ao menos uma magia ${c} (Magias Adicionais: ${FOCN[c]}º nível de Elementar).`;
const focoM=()=>{const f=S.foco||[];return magTodas().filter(s=>f.includes(s.n)).sort((a,b)=>CATS.indexOf(a.c)-CATS.indexOf(b.c)||a.n.localeCompare(b.n,'pt'))};
const focoUso=()=>focoM().reduce((a,s)=>a+catPeso(s.c),0);
const focoCap=()=>`<div class="foco-cap${focoUso()>nvEl()?' neg':''}"><span>Categorias usadas</span><b>${focoUso()} / ${nvEl()}</b></div>`;
function rfoco(){const card=$('#fococ'),n=nvEl();if(!card)return;card.hidden=!n;const g=$('#gab');if(g){g.hidden=!n;if(!n&&gab){gab=0;abaGrim()}}
  if(!n)return;const fm2=focoM();
  $('#focox').innerHTML=focoCap()+(fm2.length?`<div class="foco-l">${fm2.map(s=>{const cd=cdDe(s.c);return `<div class="foco-i"><span>${gis(s.e)}<b>${esc(s.n)}</b><small>${esc(s.e)} · ${esc(s.c)} (${catPeso(s.c)})${cd!=null?' · CD '+cd:''} · ${esc(s.p)}</small>${focoPode(s.c,s.n)?'':`<small class="foco-av">${!FOCN[s.c]?'Não pode ir para o foco':conheceCat(s.c)?'Conheça antes '+esc(focoAnt(s.n)):'Conheça antes uma magia '+esc(s.c)}</small>`}</span><button class="btn o" data-fo="${esc(s.n)}" aria-label="Tirar do foco">✕</button></div>`}).join('')}</div>`:'<p class="nt">Nenhuma magia no foco ainda.</p>')
    +'<button class="btn o" id="focog" style="margin-top:8px">Escolher magias no Grimório</button><p class="nt">Cabem categorias iguais ao seu nível de Elementar; cada magia ocupa a sua categoria (Comum 1, Incomum 2, Sagrada 3, Lendária 4, Divina 5). Para guardar, conheça ao menos uma magia da categoria e, se ela for aprimorada, a versão anterior. Magias do elemento secundário custam 50% mais PM (arredondado para cima; 25% com Elemento Secundário Aprimorado). Transcrever de um pergaminho: 1 dia por categoria que a magia ocupa, idioma conhecido, proficiência com Suprimentos de Calígrafo e teste de Conhecimento (arcano) CD 15 + o dobro da Categoria da Magia, sem escolher 10 nem 20. A fonte se apaga com sucesso ou falha. Ao concluir um Descanso, você pode apagar quantas magias quiser.</p>';
  if(gab&&$('#t1').classList.contains('on'))$('#gfoco').innerHTML=focoCap()}
const AN=Object.fromEntries(AT);
// total de um bônus de ataque (bc corpo a corpo, bd distância, bg mágico)
const bbT=p=>{const a=(BB.find(x=>x[2]==p)||[])[1];return bs(p,0)+(a?em(a):ok(S.f[p+'_a'])?+S.f[p+'_a']:em(conjA()))+nu(S.f[p+'_m'])+nu(S.f[p+'_o'])};

/* Bônus fixos em perícias pela raça, origem e divindade (livro de 18/12/2026). Somados em Outros (so<i>) quando a escolha muda;
   S.skAuto guarda o que já foi somado, então trocar de raça tira o bônus antigo e mexer à mão em Outros não se perde.
   Bônus com condição (Anão: Avaliação de metais; Elfo: Conhecimento arcano de itens mágicos) ficam só no texto. */
const BONUS_PER={r:{'Demônio':{'Voo':2},'Elfo':{'Percepção':2},'Halfling':{'Acrobacia':2,'Escalar':2},'Meio-Demônio':{'Furtividade':2},'Meio-Elfo':{'Percepção':2},'Meio-Orc':{'Intimidação':2},'Orc':{'Intimidação':2}},
  /* +1 em cada uma (0.52.0). Mercenário saiu do livro: a ficha que já tem continua com o bônus */
  o:{'Alquimista':['Ofícios (alquimia)','Conhecimento (natureza)'],
   'Assassino de Aluguel':['Blefar','Furtividade'],
   'Campeão':['Intimidação','Sentir Motivação'],
   'Campista':['Conhecimento (natureza)','Sobrevivência'],
   'Cavaleiro':['Adestrar Animais','Cavalgar'],
   'Colosso':['Escalar','Intimidação'],
   'Cozinheiro de Estrada':['Ofícios (culinária)','Sobrevivência'],
   'Curandeiro':['Medicina','Profissão (herbalista)'],
   'Escravo':['Conhecimento (geografia)','Ofícios (pedreiro)'],
   'Estudante Elemental':['Artes Mágicas','Conhecimento (arcano)'],
   'Estudioso':['Conhecimento (história)','Linguística'],
   'Explorador de Ruínas':['Conhecimento (masmorras)','Percepção'],
   'Ferreiro':['Avaliação','Ofícios (ferreiro)'],
   'Filho do Templo':['Conhecimento (religião)','Sentir Motivação'],
   'Guarda da Cidade':['Conhecimento (local)','Sentir Motivação'],
   'Ladrão de Rua':['Acrobacia','Ladinagem'],
   'Líder Nato':['Diplomacia','Sentir Motivação'],
   'Marcado pelo Elemento':['Conhecimento (arcano)','Fluxo Elemental'],
   'Mensageiro':['Conhecimento (geografia)','Diplomacia'],
   'Nobre':['Conhecimento (nobreza)','Diplomacia'],
   'Prodígio Arcano':['Conhecimento (arcano)','Fluxo Elemental'],
   'Soldado':['Percepção','Profissão (soldado)'],
   'Mercenário':['Conhecimento (local)','Diplomacia']}};
/* linha de Ofícios ou de Profissão com esse nome; sem ela, a primeira vazia */
const profSlot=(tipo,nome)=>{const l=SK.map((s,i)=>s[0]==tipo+'|'?i:-1).filter(i=>i>=0);return l.find(i=>String(S.f['sn'+i]||'').toLowerCase().includes(nome))??l.find(i=>!String(S.f['sn'+i]||'').trim())??l[0]};
function bonusPer(){const m={},add=(n,v)=>{const pr=n.match(/^(Profissão|Ofícios) \((.+)\)$/),i=pr?profSlot(pr[1],pr[2]):ix(n);if(i==null||i<0)return;m[i]=(m[i]||0)+v};
  const r=S.f.raca&&achaNome(SYS.r.e,S.f.raca),o=semAc(String(S.f.orig||'').trim()),op=Object.keys(BONUS_PER.o).find(n=>semAc(n)==o);
  Object.entries((r&&BONUS_PER.r[r.n])||{}).forEach(([k,v])=>add(k,v));(BONUS_PER.o[op]||[]).forEach(k=>add(k,1));if(Regras.origem('Estudioso'))SK.forEach(([n])=>{if(n.startsWith('Conhecimento'))add(n,1)});
  const pal=(S.cls||[]).reduce((t,c)=>t+(c.n=='Paladino'?Math.floor(nu(c.l))||0:0),0);
  if(pal&&S.dv&&(S.dv.d||[]).includes('Tharion')){const k=1+(pal>=4)+(pal>=7)+(pal>=10);add('Avaliação',k);add('Conhecimento (natureza)',k)}
  /* talentos, penalidade de armadura e Foco em Perícia (regras.js); as chaves de salvaguarda são o próprio campo ('von_o') */
  Object.entries(Regras.bonus()).forEach(([k,v])=>m[k]=(m[k]||0)+v);
  return m}
const campoAuto=i=>/^\d+$/.test(i)?'so'+i:i;
function skAutoSync(){if(!S||VER&&!VER.ed)return false;const n=bonusPer();
  if(!S.skAuto){S.skAuto=n;S.skV=2;return false}   // ficha de antes: o que já estava escrito em Outros fica como base
  const o=S.skAuto;let mud=false;
  /* primeira vez com o livro 0.2: o bônus que o jogador já tinha escrito à mão em Outros não soma de novo */
  if(S.skV!==2){S.skV=2;mud=true;for(const[i,v]of Object.entries(Regras.bonus())){const mao=nu(S.f[campoAuto(i)])-(o[i]||0);if(v>0?mao>=v:mao<=v)o[i]=(o[i]||0)+v}}
  new Set([...Object.keys(o),...Object.keys(n)]).forEach(i=>{const d=(n[i]||0)-(o[i]||0);if(!d)return;const k=campoAuto(i);
    const v=nu(S.f[k])+d;S.f[k]=v?String(v):'';const el=$('[data-f='+k+']');if(el)el.value=S.f[k];
    if(d>0&&SK[i]&&SK[i][0].endsWith('|')&&!String(S.f['sn'+i]||'').trim()){const q=semAc(String(S.f.orig||'').trim()),k2=Object.keys(BONUS_PER.o).find(n=>semAc(n)==q),nm=(BONUS_PER.o[k2]||[]).map(k=>k.match(/^(.+) \((.+)\)$/)).find(m=>m&&m[1]+'|'==SK[i][0]);if(nm){S.f['sn'+i]=nm[2];const e2=$('[data-f=sn'+i+']');if(e2)e2.value=nm[2]}}mud=true});
  if(mud)S.skAuto=n;else if(JSON.stringify(o)!==JSON.stringify(n))S.skAuto=n;return mud}
function upd(){gdSync();if([skAutoSync(),Regras.campos()].includes(true))setTimeout(save,0);CSV=csum();
  AT.forEach(([k])=>{$('#m_'+k).textContent=fm(em(k));$('#t_'+k).textContent=bm(k+'_t')});
  SV.forEach(([n,a,p],i)=>{$('#'+p+'_a').textContent=fm(em(a));$('[data-f='+p+'_b]').placeholder=CSV?fm(CSV[i+1]):'';$('#'+p+'_t').textContent=fm(bs(p,i+1)+em(a)+nu(S.f[p+'_m'])+nu(S.f[p+'_o']))});
  const cj=conjA();
  BB.forEach(([n,a,p])=>{if(a)$('#'+p+'_a').textContent=fm(em(a));else $('[data-f='+p+'_a]').placeholder=cj?fm(em(cj)):'';$('[data-f='+p+'_b]').placeholder=CSV?fm(CSV[0]):'';
    $('#'+p+'_t').textContent=fm(bbT(p))});
  $$('[data-auto]').forEach(e=>{const r=(S.l.arm||[])[+e.dataset.li];if(r)e.placeholder=fm(ataqueAuto(r))});Itens.totais();
  SK.forEach((s,i)=>{$('#s_'+i).textContent=fm(sk(i));$('#sn'+i).classList.toggle('cl',!!S.pr['sk_'+i])});
  $('#mnx').innerHTML=Regras.cartao(!!VER);const in_=$('#fh [data-f=ini]');if(in_)in_.placeholder=fm(Regras.ini());
  $('#pp').textContent=10+sk(ix('Percepção'))+Regras.passiva();$('#fp').textContent=10+sk(ix('Fluxo Elemental'));
  const gc=gradC(),gg=SK.reduce((s,_,i)=>s+nu(S.f['sg'+i]),0),gh=grHum(),gr=gc+gh+nu(S.f.gr_x)-gg;
  $('[data-f=gr_x]').placeholder=gh?'+'+gh:'';$('#grh').hidden=!gh;$('#grh').textContent=gh?`Humano (Versatilidade): +${gh} graduação(ões), 1 por nível, já somadas nas restantes. Em Extras vão só as outras.`:'';
  $('#gr_c').textContent=gc;rgd();$('#gr_g').textContent=gg;$('#gr_r').textContent=gr;$('#gr_r').classList.toggle('neg',gr<0);
  $('#ccx').innerHTML=Regras.cartaoConc(!!VER);const cb=cdBase();$('#cj_m').textContent=cj?fm(em(cj)):'—';$('#cd').textContent=cb;
  Object.values(CATB).forEach(v=>$('#cd_'+v).textContent=cb+v);
  $('#cjn').textContent=cj?`Conjuração por ${AN[cj]}${S.f.conj?' (escolhido)':' (automático pela classe do 1º nível do personagem, a primeira da lista)'}.`:'Escolha uma classe ou um atributo de conjuração.';
  $('#ntl').textContent=nivelDe(S);$('#hex_m').textContent=S.f.hex_a?fm(em(S.f.hex_a)):'—';HEXN.forEach(n=>{$('#hexl'+n).textContent='Evolução do '+n+'º nível'+(nivelDe(S)>=n?'':' · ainda não alcançada')});
  $('#csm').textContent=CSV?`Automático: BBA ${fm(CSV[0])}${CSV[0]>=5?' (ataques '+ataques(CSV[0])+')':''} · Fort ${fm(CSV[1])} · Ref ${fm(CSV[2])} · Von ${fm(CSV[3])} · ${gc} graduações. Multiclasse: as frações do BBA e das salvaguardas se somam (no BBA, Boa 1, Média 0,75 e Baixa 0,5 por nível) e o bônus inicial das salvaguardas conta uma vez (o maior).`:'';
  const kn=magTodas().filter(s=>S.known.includes(s.n));$('#kc').innerHTML=CATS.map((c,i)=>`<span style="margin-right:12px;white-space:nowrap">${PL[i]}: <b>${kn.filter(s=>s.c==c).length}</b></span>`).join('')+magPode();
  rfoco();if(window.Usos)Usos.r();if(window.Efeitos)Efeitos.r();rs();$('#hnome').textContent=nomeDe(S);totSync()}
/* totais calculados guardados na ficha (S.tot), para a extensão do Owlbear rolar sem refazer as contas:
   salvaguardas, iniciativa, modificadores, armas (ataque e dano) e o bônus de concentração (Estabilidade Arcana do Elementar) */
function totSync(){if(VER||!S||!S.f)return;
  const sv={};SV.forEach(([n,a,p],i)=>{sv[p]=bs(p,i+1)+em(a)+nu(S.f[p+'_m'])+nu(S.f[p+'_o'])});
  const md={};AT.forEach(([k])=>{md[k]=em(k)});
  const t={sv,md,ini:ok(S.f.ini)?nu(S.f.ini):Regras.ini(),mn:(m=>({t:m.t,d:m.d,l:m.l.map(x=>[x.n,x.t,x.d])}))(Regras.manobras()),conc:Regras.estabilidade(),cc:(c=>[c.t,c.m])(Regras.concentracao()),
    arm:(S.l.arm||[]).filter(w=>w&&(w.n||w.d)).map(w=>({n:(w.n||'Arma').trim(),a:String(w.b??'').trim()!==''?nu(w.b):ataqueAuto(w),d:String(w.d||'').trim()}))};
  const at=window.AtaqueTotal?AtaqueTotal.lista():(S.tot||{}).at;if(at&&at.length)t.at=at;
  const j=JSON.stringify(t);if(j!==JSON.stringify(S.tot||null)){S.tot=t;gravar()}}

const PI=(c,i)=>c.n=='Outra'?[0,1,2].map(j=>`<select data-cl="${i}" data-ck="p${j}" style="grid-column:span 2"><option value="">${['Fort.','Ref.','Von.'][j]}…</option>${['A','M','R'].map(x=>`<option value="${x}"${c['p'+j]==x?' selected':''}>${['Fort.','Ref.','Von.'][j]} ${PN[x]}</option>`).join('')}</select>`).join('')+`<select data-cl="${i}" data-ck="pb" style="grid-column:span 3"><option value="">BBA…</option>${['B','M','R'].map(x=>`<option value="${x}"${c.pb==x?' selected':''}>BBA ${BN[x]}</option>`).join('')}</select><input data-cl="${i}" data-ck="g" ${NM} placeholder="Graduações por nível" value="${esc(c.g)}" style="grid-column:span 3">`
  :CP[c.n]?`<span class="nt" style="grid-column:span 6;margin:2px 0">Fort. ${PN[CP[c.n][0]]} · Ref. ${PN[CP[c.n][1]]} · Von. ${PN[CP[c.n][2]]} · ${GD[c.n]} graduações/nível · conjura com ${AN[CA[c.n]]}</span>`:'';
const CO='<option value="">Escolha…</option>'+CLS.map(c=>`<option>${esc(c.n)}</option>`).join('')+'<option>Outra</option>';
function rc(){$('#cl').innerHTML=S.cls.map((c,i)=>`<div class="it"><select data-cl="${i}" data-ck="n" style="grid-column:span 4">${CO.replace(`<option>${esc(c.n)}</option>`,`<option selected>${esc(c.n)}</option>`)}</select><input data-cl="${i}" data-ck="l" ${NM} placeholder="Nível" value="${esc(c.l)}" style="grid-column:span 2">${c.n=='Outra'?`<input data-cl="${i}" data-ck="o" placeholder="Nome da classe" value="${esc(c.o)}" style="grid-column:span 6">`:''}${PI(c,i)}<button class="btn o" style="grid-column:span 6;padding:4px" data-cr="${i}">Remover classe</button></div>`).join('')||'<p class="nt">Nenhuma classe ainda. Toque em “Adicionar classe” ou adicione pelo Sistema.</p>'}

/* perícias de classe: quem entra marca as suas; quem sai desmarca as que nenhuma outra classe dá */
function trocaClasse(antes){
  const dadas=new Set(S.cls.flatMap(c=>CSK[c.n]||[]));
  (CSK[antes]||[]).forEach(i=>{if(!dadas.has(i))delete S.pr['sk_'+i]});
  dadas.forEach(i=>S.pr['sk_'+i]=true);
  setTimeout(()=>autoTexto('classeinfo'),0);
  $$('[data-p]').forEach(e=>e.checked=!!S.pr[e.dataset.p]);
}

/* ---------- textos do livro em texto simples (raça, origem, classe, talento) ---------- */
const limpo=t=>String(t||'').replace(/[\u0001-\u0004]/g,'');
/* texto do livro com as marcas da ficha: negrito vira **…**, itálico vira *…* (a prévia formatada mostra igual ao livro) */
const marcado=t=>String(t||'').replace(/\u0001\u0003([^\u0002]*?)\u0002\u0004/g,'**$1**').replace(/\u0003\u0001([^\u0004]*?)\u0004\u0002/g,'**$1**')
  .replace(/\u0001([^\u0002]*?)\u0002/g,'**$1**').replace(/\u0003([^\u0004]*?)\u0004/g,'*$1*').replace(/[\u0001-\u0004]/g,'').replace(/\*\*\s*\*\*/g,'');
const blocosMd=bs=>(bs||[]).map(b=>b.k=='h'?'\n**'+limpo(b.t)+'**':b.k=='t'?[b.h.join(' | '),...b.r.map(r=>r.join(' | '))].join('\n'):b.k=='a'?b.h.map((h,i)=>h+': '+(b.v[i]??'')).join(' · '):marcado(b.t)).join('\n').replace(/\n{3,}/g,'\n\n').trim();
const blocosTxt=bs=>(bs||[]).map(b=>b.k=='h'?'\n'+limpo(b.t).toUpperCase():b.k=='t'?[b.h.join(' | '),...b.r.map(r=>r.join(' | '))].join('\n'):b.k=='a'?b.h.map((h,i)=>h+': '+(b.v[i]??'')).join(' · '):limpo(b.t)).join('\n').replace(/\n{3,}/g,'\n\n').trim();
const achaNome=(L,n)=>{const q=semAc(String(n||'').trim());return q?L.find(e=>semAc(e.n)==q):null};
const AUTO={
  raciais:()=>{const r=achaNome(SYS.r.e,S.f.raca);return r?blocosMd(r.b):''},
  origem:()=>{const o=achaNome(SYS.o.e,S.f.orig);const d=achaNome(SYS.o.e,Regras.outra());return [o?blocosMd(o.b):'',d?'**Origem Difusa: '+d.n+'**\n'+blocosMd([d.b[1]]):''].filter(Boolean).join('\n\n')},
  classeinfo:()=>S.cls.filter(c=>CT[c.n]).map(c=>{const d=CLS.find(x=>x.n==c.n);return '**'+c.n.toUpperCase()+' (nível '+(Math.floor(nu(c.l))||1)+')**\n'+d.s.map(([h,bs])=>'**'+h+'**\n'+blocosMd(bs)).join('\n\n')}).join('\n\n\n')};
const AUTON={raciais:'raça',origem:'origem',classeinfo:'classe'};
// preenche se o campo está vazio ou ainda é o texto automático anterior; texto editado pelo jogador não é trocado sem pedir
const autoDepois=k=>{clearTimeout(autoDepois[k]);autoDepois[k]=setTimeout(()=>autoTexto(k),900)};
function autoTexto(k,forcar){try{return autoTexto0(k,forcar)}finally{setTimeout(()=>window.atualizarTextos?.(),0)}}
function autoTexto0(k,forcar){const novo=AUTO[k](),atual=S.f[k]||'',ant=S.f[k+'_auto'];
  if(!novo&&!forcar)return;
  if(forcar||!atual.trim()||atual==ant){S.f[k]=novo;S.f[k+'_auto']=novo;const el=$('[data-f='+k+']');if(el)el.value=novo;save()}
  else if(novo!=ant)tt('Você editou as informações de '+AUTON[k]+': o texto foi mantido. Toque em "Usar o texto do livro" para trocar.');
  avisoAuto(k)}
function avisoAuto(k){const el=$('#au_'+k);if(!el)return;const a=S.f[k+'_auto'],t=S.f[k]||'';
  el.textContent=!AUTO[k]()?`Escolha a ${AUTON[k]} para preencher sozinho com o texto do livro.`:a&&t==a?'Texto do livro, preenchido sozinho. Pode editar à vontade.':t.trim()?'Texto editado por você.':''}

/* ---------- talentos da ficha: escolhidos do livro (ou em branco), separados por categoria e editáveis ---------- */
const TCAT=['Geral','Marcial','Conjuração','Classe'];let tlF='';
function rtal(){rtal0();setTimeout(()=>window.atualizarTextos?.(),0)}
function rtal0(){const L=[...(S.l.tal||[])];
  for(const nome of window.Usos?.marciais()||[]){
    const t=SYS.t.e.find(t=>t.n===nome);
    if(t&&!L.some(x=>x.n===nome))L.push({...t,bonus:true});
  }
  const cats=[...TCAT,...new Set(L.map(t=>t.c).filter(c=>c&&!TCAT.includes(c)))];
  $('#tlf').innerHTML=`<button class="${tlF?'':'on'}" data-tlf="">Todos <b>${L.length}</b></button>`+cats.filter(c=>L.some(t=>t.c==c)).map(c=>`<button class="${tlF==c?'on':''}" data-tlf="${esc(c)}">${esc(c)} <b>${L.filter(t=>t.c==c).length}</b></button>`).join('');
  if(tlF&&!L.some(t=>t.c==tlF))tlF='';
  $('#L_tal').innerHTML=L.map((t,i)=>tlF&&t.c!=tlF?'':t.bonus?`<details class="tal"><summary>${HabIco.um(t.n)}<span class="nm">${esc(t.n)}<span class="tg">Marcial · Guerreiro</span></span></summary>
    <p class="nt">${esc(blocosTxt(t.b))}</p><p class="nt">Altere esta escolha em Habilidades e recursos.</p></details>`:`<details class="tal"><summary>${t.n?HabIco.um(t.n):''}<span class="nm">${esc(t.n||'Talento sem nome')}<span class="tg">${esc(t.c||'Sem categoria')}${/^Origem Difusa/.test(t.n||'')?' · '+esc(S.f.orig2||'escolha a segunda origem'):t.pre?' · '+esc(t.pre):''}</span></span></summary>
    <div class="it lst"><label class="lf" style="grid-column:span 4"><small>Nome</small><input data-tk="${i}" data-tc="n" value="${esc(t.n)}" ${TX}></label><label class="lf" style="grid-column:span 2"><small>Categoria</small><select data-tk="${i}" data-tc="c">${[...TCAT,'Outros'].map(c=>`<option${(t.c||'Outros')==c?' selected':''}>${c}</option>`).join('')}</select></label>
    ${/^Origem Difusa/.test(t.n||'')?`<label class="lf" style="grid-column:span 6"><small>Segunda origem (só a habilidade dela)</small><select data-f="orig2"><option value="">Escolher</option>${SYS.o.e.filter(o=>o.n!=S.f.orig).map(o=>`<option${o.n==S.f.orig2?' selected':''}>${esc(o.n)}</option>`).join('')}</select></label>`:''}<label class="lf" style="grid-column:span 6"><small>Pré-requisito</small><input data-tk="${i}" data-tc="pre" value="${esc(t.pre)}" ${TX}></label>
    <label class="lf" style="grid-column:span 6"><small>Descrição</small><textarea data-tk="${i}" data-tc="d" ${TX}>${esc(t.d)}</textarea></label>
    <button class="btn o rm" style="grid-column:span 6" data-tlr="${i}">Remover talento</button></div></details>`).join('')||'<p class="nt">Nenhum talento ainda. Toque em “Adicionar talento” para escolher do livro.</p>'}
function adicionarTalento(nome){const t=nome==null?null:SYS.t.e.find(x=>x.n==nome);
  const r=t?{n:t.n,c:t.c,pre:limpo(t.pre||'').replace(/\.$/,''),d:blocosMd(t.b.filter(b=>!/^\u0001Pré-requisito/.test(b.t||'')))}:{n:'',c:tlF||'Geral',pre:'',d:''};
  (S.l.tal=S.l.tal||[]).push(r);save();tlF='';rtal();const el=$('#L_tal').lastElementChild;if(el){el.open=true;el.closest('.card').open=true;setTimeout(()=>el.scrollIntoView({block:'center',behavior:'smooth'}),60)}
  tt(t?'Talento adicionado: '+t.n+'. Pode editar.':'Talento em branco adicionado.')}
function escolherTalento(){let cat='';const tem=new Set((S.l.tal||[]).map(t=>t.n));
  const m=modal(`<h2 class="titulo">Adicionar talento</h2><input type="search" id="tkq" placeholder="Buscar talento…" autocomplete="off"><div class="ch" id="tkc">${['',...TCAT].map(c=>`<button data-tkc="${c}" class="${c?'':'on'}">${c||'Todos'}</button>`).join('')}</div>
    <button class="btn" data-tkp="" style="width:100%;margin:4px 0 8px">Em branco (preencher à mão)</button><div class="pk" id="tkl"></div><button class="btn o lg" data-fecha style="margin-top:10px">Cancelar</button>`);
  const desenha=()=>{const q=semAc(m.querySelector('#tkq').value.trim());const L=SYS.t.e.filter(t=>(!cat||t.c==cat)&&(!q||semAc(t.n+' '+(t.pre||'')).includes(q)));
    m.querySelector('#tkl').innerHTML=L.map(t=>`<button class="pki pk-ic" data-tkp="${esc(t.n)}">${HabIco.um(t.n)}<span><b>${esc(t.n)}${tem.has(t.n)?' ✓':''}</b><small>${esc(t.c)}${t.pre?' · '+esc(limpo(t.pre)):''}</small></span></button>`).join('')||'<p class="nt">Nenhum talento encontrado.</p>'};
  m.querySelector('#tkq').addEventListener('input',desenha);
  m.querySelector('#tkc').addEventListener('click',e=>{const b=e.target.closest('[data-tkc]');if(!b)return;cat=b.dataset.tkc;m.querySelectorAll('[data-tkc]').forEach(x=>x.classList.toggle('on',x==b));desenha()});
  desenha()}

/* itens do livro: escolher preenche tudo, e cada campo continua editável */
function GRP(k){return k=='arm'?ARMAS.map(([g,l])=>[g,'',l]):ARMADURAS}
function linhaDoLivro(k,g,j){const[grupo,,L]=GRP(k)[g],x=L[j];
  if(k=='arm'){const[n,dano,pr,e,custo]=x,br=pr.match(/Brutal \((\d*d\d+)\)/),al=pr.match(/Alcance ([\d,]+) m/),ar=pr.match(/Arremesso ([\d,]+) m/);
    return {n,d:dano,c:'20'+(br?' (+'+(br[1][0]=='d'?'1'+br[1]:br[1])+')':''),a:al?al[1]+' m':ar?'1,5 m · arremesso '+ar[1]+' m':/Extensão/.test(pr)?'3 m':'1,5 m',e,k:custo,p:pr,s:e?'corpo':'',lv:grupo,...ARMA_TX[n]&&{t:ARMA_TX[n]}}}
  const[n,ca,fo,e,pen,custo]=x,esc_=/Escudo/.test(grupo),med=/médias/.test(grupo),pes=/pesadas/.test(grupo);
  return {n,c:ca,m:(ca.match(/m[áa]x\. (\d+)/)||[])[1]?'+'+ca.match(/m[áa]x\. (\d+)/)[1]:esc_||!ca?'':/Des/.test(ca)?'Sem limite':'0',f:fo,x:pen,l:med?'−1,5 m':pes?'−3 m':n=='Escudo de Corpo'?'−1,5 m':'',e,k:custo,
    p:[{'Armaduras leves':'Armadura leve','Armaduras médias':'Armadura média','Armaduras pesadas':'Armadura pesada','Escudos':'Escudo','Acessórios':'Acessório'}[grupo],GRP(k)[g][1],n=='Escudo de Corpo'?'−2 nas jogadas de ataque':''].filter(Boolean).join(' · '),s:'corpo',lv:grupo,...ARMADURA_TX[n]&&{t:ARMADURA_TX[n]}}}
function adicionarItem(k,ref,item){const r=item||(ref?linhaDoLivro(k,ref[0],ref[1]):{s:k=='eq'?'bolsa':'corpo'});
  adicionarLote([{k,r}],!item&&!ref)}
function adicionarLote(linhas,branco=false){
  if(!linhas.length||VER&&!VER.ed)return;
  const alterados=new Set();
  for(const {k,r} of linhas){
    (S.l[k] ||= []).push(r);
    alterados.add(k);
  }
  save();
  alterados.forEach(rl);
  rs();
  const {k,r}=linhas[0],n=S.l[k].indexOf(r),el=k==='eq'?$(`#spc [data-ip="eq,${n}"]`):$('#L_'+k).children[n];
  if(el){el.closest('details').open=true;el.classList.add('novo');setTimeout(()=>el.scrollIntoView({block:'center',behavior:'smooth'}),60)}
  if(branco)Itens.abrir(k,n);
  if(!branco)tt(linhas.length===1?'Adicionado: '+r.n+'.':linhas.length+' itens adicionados.');
}
const smax=k=>Math.max(0,Math.floor(k=='corpo'?(ok(S.f.e_corpo)?+S.f.e_corpo:3+em('for')):nu(S.f['e_'+k])));
// cores das partes de cada item nas bolinhas
const SPCOR=['#c8323f','#d3a85c','#8e3fb5','#3f8fb5','#4caf6a','#d9773a'];
function rs(){[...SPC,['','']].forEach(([k])=>{const m=k?smax(k):0,its=[],pec=[];let flechas=0,cf='';
    ['arm','arv','eq'].forEach(t=>(S.l[t]||[]).forEach((r,i)=>{
      const l=locDe(t,r);if((SPN[l]?l:'')!==k)return;
      const fl=t==='eq'&&Flechas.tipo(r);
      if(fl)flechas+=Flechas.quantidade(r);
      const v=fl?0:espDe(t,r),p={t,r,i,fl,c:''};pec.push(p);
      if(v>0)its.push({p,v});
    }));
    if(flechas)its.push({v:Flechas.espacos(flechas)});
    its.forEach((x,i)=>{x.c=SPCOR[i%SPCOR.length];x.p?x.p.c=x.c:cf=x.c});
    $('#l_'+k).innerHTML=pec.map(p=>Itens.peca(p.t,p.r,p.i,k?(p.fl?cf:p.c):'')).join('')+(k&&!(VER&&!VER.ed)?`<button type="button" class="inv-mais" data-iadd="${k}" aria-label="Adicionar item em ${esc(SPN[k])}"><i aria-hidden="true">＋</i><b>Adicionar</b></button>`:pec.length?'':'<i class="inv-vazio">Vazio</i>');
    if(!k){$('#sb_').hidden=!pec.length;return}
    const u=its.reduce((s,x)=>s+x.v,0),tot=Math.max(m,Math.ceil(u-1e-9));let h='',pos=0,j=0;
    // cada bolinha = 1 espaço; as partes dos itens entram em sequência (meio espaço = meia bolinha)
    for(let i=0;i<Math.min(tot,200);i++){const st=[];let x=i;
      while(j<its.length&&x<i+1-1e-9){const fim=Math.min(i+1,pos+its[j].v),a=(x-i)*100,b=(fim-i)*100;st.push(`${its[j].c} ${a}% ${b}%`);x=fim;if(fim>=pos+its[j].v-1e-9){pos+=its[j].v;j++}else break}
      if(x<i+1)st.push(`transparent ${(x-i)*100}% 100%`);
      h+=`<span class="dot${i>=m?' ex':''}${x>i?' on':''}" style="--f:linear-gradient(90deg,${st.join(',')})"></span>`}
    if(tot>200)h+='<small>+'+nfm(tot-200)+' espaços</small>';
    $('#d_'+k).innerHTML=h||'<small>Toque no lápis e diga quantos espaços cabem</small>';$('#d_'+k).classList.toggle('muitos',tot>12);
    const ex=u>m+1e-9;$('#u_'+k).innerHTML=`<b>${nfm(u)}<i> / ${m}</i></b>${ex?'sobrecarga':m&&u>m-1e-9?'cheio':'espaços'}`;$('#sb_'+k).classList.toggle('cheio',u>m+1e-9)});}

/* carrega o personagem atual em todos os campos */
function preencher(){
  montarEspacos();
  Entrega.atualizar();
  $$('#fh [data-f]').forEach(e=>e.value=S.f[e.dataset.f]??'');$$('[data-p]').forEach(e=>e.checked=!!S.pr[e.dataset.p]);
  rc();['arm','arv','eq'].forEach(rl);Itens.confere();rm();upd();if(window.Amigos)Amigos.visUI(S);rtal();window.atualizarTextos?.();['raciais','origem','classeinfo'].forEach(avisoAuto);rfoto();
}
/* ficha de um amigo: aparece no lugar da sua, com tudo travado (só leitura) */
function trava(on){$$('#fh input,#fh select,#fh textarea,#fh button').forEach(e=>e.disabled=on&&!e.matches('.it-ab,.inv-p'))}
/* partes que mudaram entre duas versões da mesma ficha ('f.pv', 'l.arm', 'ss.cond', 'cls'…) e como passar só elas de uma para a outra */
const PARTEM=['f','l','pr','ss'],JAFORA=['id','criada','atualizado','tot','mc','_im'];
function difPartes(a,b){const m=[],igual=(u,v)=>JSON.stringify(u)===JSON.stringify(v);
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(JAFORA.includes(k)||igual(a[k],b[k]))continue;
    if(PARTEM.includes(k)){const u=a[k]||{},v=b[k]||{};for(const i of new Set([...Object.keys(u),...Object.keys(v)]))if(!igual(u[i],v[i]))m.push(k+'.'+i)}else m.push(k)}
  return m}
function poePartes(x,de,partes){for(const p of partes){const [k,i]=String(p).split(/\.(.*)/s);if(JAFORA.includes(k)||/^__|^constructor$|^prototype$/.test(k)||/^__/.test(i||''))continue;
  const o=i===undefined?x:x[k]=x[k]||{},c=i===undefined?k:i,v=i===undefined?de[k]:(de[k]||{})[i];if(v===undefined)delete o[c];else o[c]=structuredClone(v)}}
let edT=0;function editaMestre(agora){clearTimeout(edT);const go=()=>{edT=0;if(!VER||!VER.ed||!window.Amigos)return;const e=VER.ed,{id,criada,atualizado,vis,visp,vism,...r}=S,mu=difPartes(VER.base,S);if(!mu.length)return;r.vme=true;VER.base=structuredClone(S);
    const so=B.social&&B.social.fichas&&B.social.fichas[e.cod];if(so&&so[e.fid]&&so[e.fid].f){poePartes(so[e.fid].f,S,mu);gravar()}
    Amigos.envia(e.cod,{t:'mesa',op:'edita',mid:e.mid,fid:e.fid,mu,f:JSON.stringify(r)}).catch(()=>tt('Não deu para enviar a mudança ao jogador agora.'))};agora?go():edT=setTimeout(go,1500)}
function verFicha(f,de,ed){if(!VER)VER={antes:S};VER.ed=ed||null;VER.cur=S=arruma(JSON.parse(JSON.stringify(f)));S.id='ver';VER.base=structuredClone(S);
  document.body.classList.add('ver');$('#verb').innerHTML=`<span>Ficha de <b>${esc(de)}</b> · ${ed?'o que você mudar vai para o jogador':'só leitura'}</span><button class="btn o" data-pdf="">PDF</button><button class="btn o" id="vertk">Token</button><button class="btn o" data-t="5">Voltar</button>`;
  $('#vertk').onclick=()=>{if(window.Token)Token.abrir()};
  $('#verb').hidden=false;preencher();trava(!ed);{const tk=$('#tkbtn');if(tk)tk.disabled=false}$$('#fh details.card').forEach((d,i)=>d.open=(d.dataset.i!=null?+d.dataset.i:i)<9);aba(0);scrollTo(0,0)}
/* o jogador mexeu na ficha que o mestre tem aberta: entra o que mudou lá, sem tirar o que o mestre ainda não mandou */
function verChegou(cod,fid,f){if(!VER||!VER.ed||VER.ed.cod!==cod||VER.ed.fid!==fid)return;const n=arruma(JSON.parse(JSON.stringify(f)));n.id='ver';const meu=new Set(difPartes(VER.base,S)),mu=difPartes(VER.base,n).filter(p=>!meu.has(p));if(!mu.length)return;
  poePartes(S,n,mu);VER.base=n;const a=document.activeElement;if(a&&a.matches('#fh input,#fh textarea,#fh select')){mu.forEach(p=>{const e=p.startsWith('f.')&&$('#fh [data-f="'+CSS.escape(p.slice(2))+'"]');if(e&&e!==a)e.value=S.f[p.slice(2)]??''});upd()}else preencher()}
function sairVer(quieto){if(!VER)return;if(VER.ed&&edT)editaMestre(1);S=VER.antes;VER=null;document.body.classList.remove('ver');$('#verb').hidden=true;trava(false);preencher();window.Desfazer?.base()}
function abrir(id){sairVer(1);B.atual=id;S=B.fichas[id];gravar();preencher();window.Desfazer?.base();if($('#t1').classList.contains('on'))lst()}

/* ---------- lista de personagens ---------- */
let confirma=null;
let pmenu=null;
function rp(){const nn=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null},br=(a,m,c)=>m?`<i class="pb ${c}"><i style="width:${Math.max(0,Math.min(100,(a||0)/m*100))}%"></i></i>`:'';
  const PS=window.Pastas,cartaoP=x=>{const m=x.foto?`<img src="${x.foto}" alt="">`:x.f.mana&&x.f.mana!='Sem Mana'?gi(x.f.mana):esc(nomeDe(x)[0]);const det=[classesDe(x),x.f.raca,nivelDe(x)?'nível '+nivelDe(x):''].filter(Boolean).join(' · ')||'Ficha em branco';
  const f=x.f,pv=nn(f.pv),pvm=nn(f.pvm),pm=nn(f.pm),pmm=nn(f.pmm),st=[pvm!=null?`<span class="ps"><small>PV</small><b>${pv??'–'}/${pvm}</b>${br(pv,pvm,'pv')}</span>`:'',pmm!=null?`<span class="ps"><small>PM</small><b>${pm??'–'}/${pmm}</b>${br(pm,pmm,'pm')}</span>`:'',ok(f.ca)?`<span class="ps"><small>CA</small><b>${esc(f.ca)}</b></span>`:''].join(''),ab=pmenu==x.id||confirma==x.id;
  return `<div class="pers${x.id==B.atual?' atual':''}${ab?' menu':''}"><span class="selo">${m}</span><div class="pinfo"><b>${esc(nomeDe(x))}</b><span>${esc(det)}</span>${window.Pastas?Pastas.etiqueta(x):''}${st?`<div class="pst">${st}</div>`:''}<div class="acoes">${x.id==B.atual?'<button class="on" data-t="0">Aberto · ver ficha</button>':`<button class="on" data-ab="${x.id}">Abrir</button>`}<button class="pmb" data-pm="${x.id}" aria-label="Mais opções" aria-expanded="${ab}">⋯</button></div>
  <div class="acoes pmenu"><button data-sh="${x.id}">Compartilhar</button><button data-pdf="${x.id}">PDF</button><button data-du="${x.id}">Duplicar</button><button data-hist="${x.id}">Versões</button><button data-org="${x.id}">Organizar</button><button data-ap="${x.id}" class="${confirma==x.id?'cf':''}">${confirma==x.id?'Toque de novo para excluir':'Excluir'}</button></div></div></div>`};
  const L=lista().filter(x=>!x.npc&&(!PS||PS.passa(x,'pc')));
  $('#lp').innerHTML=PS?PS.barra('pc')+(PS.agrupa(L,cartaoP,'pc')||'<p class="nt">Nenhum personagem nesta campanha.</p>'):L.map(cartaoP).join('')}

/* ---------- sistema (classes, raças, origens, talentos) ---------- */
const fx=s=>esc(s).replace(/\u0001/g,'<b>').replace(/\u0002/g,'</b>').replace(/\u0003/g,'<i>').replace(/\u0004/g,'</i>');
const tb=(h,r,f)=>`<div class="sc"><table class="ct${f?' f':''}"><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${r.map(w=>`<tr>${w.map(x=>`<td>${fx(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const rb=bs=>bs.map(b=>b.k=='h'?(b.z>=11?`<h3 class="bh">${esc(b.t)}</h3>`:`<h4>${esc(b.t)}</h4>`):b.k=='a'?tb(b.h,[b.v]):b.k=='t'?tb(b.h,b.r):`<p${b.c?' class="c"':''}>${fx(b.t)}</p>`).join('');
$('#hexlv').parentNode.addEventListener('toggle',()=>{const e=$('#hexlv');if(!e.firstChild)e.innerHTML=rb(CLI.slice(1,CLI.findIndex(b=>/Subindo de Nível/.test(b.t||''))))});
// alinhamento: os nove do Pathfinder 1e, na grade 3 × 3 de sempre (linhas: Bom, Neutro, Mau; colunas: Leal, Neutro, Caótico)
const ALIN=[['Leal e Bom','LB'],['Neutro e Bom','NB'],['Caótico e Bom','CB'],['Leal e Neutro','LN'],['Neutro','N'],['Caótico e Neutro','CN'],['Leal e Mau','LM'],['Neutro e Mau','NM'],['Caótico e Mau','CM']];
const SGL={r:SYS.r.e.map(e=>e.n),o:SYS.o.e.map(e=>e.n)},semAc=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function sug(el){const b=el.nextElementSibling,q=semAc(el.value.trim()),L=SGL[el.dataset.sg].filter(n=>!q||semAc(n).includes(q));
  b.innerHTML=L.map(n=>`<button type="button" data-sv="${esc(n)}"${n==el.value?' class="on"':''}>${esc(n)}</button>`).join('');b.hidden=!L.length||(L.length==1&&L[0]==el.value)}
document.addEventListener('focusin',e=>{if(e.target.dataset.sg)sug(e.target)});
// janela do alinhamento (sem abrir o teclado do celular); "Outro" aceita texto livre
function escolherAlin(el){const v=semAc(el.value.trim()),t=ALIN.find(a=>semAc(a[0])==v||a[1].toLowerCase()==v);
  const m=modal(`<h2 class="titulo">Alinhamento</h2><div class="alin">${ALIN.map(([n,s])=>`<button type="button" data-av="${n}"${t&&t[0]==n?' class="on" aria-pressed="true"':''}><b>${s}</b>${n}</button>`).join('')}</div>
    <label class="alin-o">Outro<input id="alino" value="${t?'':esc(el.value)}" ${TX}></label><div class="g g2"><button class="btn o" data-av="">Deixar em branco</button><button class="btn main" id="alinok">Usar este texto</button></div>`);
  const poe=x=>{el.value=x;S.f.alin=x;save();upd();fecharModal()};
  m.addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(b)poe(b.dataset.av);else if(e.target.id=='alinok'){const x=m.querySelector('#alino').value.trim();if(x)poe(x);else m.querySelector('#alino').focus()}})}
document.addEventListener('click',e=>{if(e.target.dataset&&e.target.dataset.alin!=null&&!e.target.disabled)escolherAlin(e.target)});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset&&e.target.dataset.alin!=null)escolherAlin(e.target)});
document.addEventListener('focusout',e=>{const t=e.target;if(t.dataset.sg)setTimeout(()=>{if(document.activeElement!=t)t.nextElementSibling.hidden=true},200)});
// escolher sem tirar o foco antes do toque terminar
document.addEventListener('pointerdown',e=>{if(e.target.closest('.sug'))e.preventDefault()});
const tf=new Set;let lt=()=>{};
const clIco=n=>{const p=window.Token&&Token.ICONE&&Token.ICONE[n];return `<span class="sis-ic">${p?`<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`:esc(n[0])}</span>`};
// Elementos comuns às páginas do Sistema e do Grimório.
/* ícone da magia (magias/<id>.webp, 0.41.0). A runa do elemento fica por baixo: aparece se a imagem não vier; magia criada não tem ícone */
const ICOMS=new Set(ICOM),icoId=n=>semAc(String(n||'')).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const criada=s=>!!s&&(s.own||s.fx||(!SP.includes(s)&&!SP.some(z=>z.n==s.n)));
const magImg=s=>{if(criada(s))return window.HabIco&&window.Efeitos?HabIco.efeito(Efeitos.deMagia(s)):'';const id=s&&icoId(s.n);if(!id||!ICOMS.has(id))return '';const el=ELS.find(e=>String(s.e).includes(e));return `<span class="mgico" aria-hidden="true">${el?gi(el):''}<img src="magias/${id}.webp" alt="" width="288" height="288" loading="lazy" decoding="async" onerror="this.remove()"></span>`};
const inicialLivro=n=>`<span class="sis-ic" aria-hidden="true">${esc(Array.from(String(n||'').trim())[0]||'✦')}</span>`;
/* 0.16.1: página do livro (PAG, gerado por ferramentas/paginas_livro.py): brasão no cabeçalho e "p. N" no resumo */
const pagDe=(g,n)=>typeof PAG!=='undefined'&&PAG[g]?PAG[g][n]||null:null;
const pgChip=p=>p?`<span class="pg" title="Página ${p} do livro">p. ${p}</span>`:'';
const pgBrasao=p=>p?`<span class="lv-pag" role="note" aria-label="Página ${p} do livro"><small>pág.</small><b>${p}</b></span>`:'';
/* emblema da habilidade de uma origem do livro */
const icoOrig=e=>HabIco.um(limpo((e.b[1]||{}).t||'').split('.')[0]);
const cabLivro=(tipo,n,p)=>`<div class="lv-cab">${pgBrasao(p)}<small>${esc(tipo)}</small><h1>${esc(n)}</h1><i class="lv-fil"></i></div>`;
// resumo da raça (tamanho, deslocamento, atributos) ou da origem (primeira frase)
const resEl=e=>{const P=e.b.filter(b=>b.k=='p').map(b=>b.t),cmp=n=>{const x=P.find(t=>t.startsWith('\u0001'+n));return x?x.replace(/\u0001[^\u0002]*\u0002\s*/,'').trim().replace(/\.$/,''):''};
  const tam=cmp('Tamanho'),des=cmp('Deslocamento'),at=(P.join(' ').match(/Você recebe ([^.]*?) (?:em|no) [A-ZÁ-Ú][^.]*\./)||[''])[0].replace(/^Você recebe /,'').replace(/\.$/,'');
  if(tam||des)return [tam,des&&'desloc. '+des,at].filter(Boolean).join(' · ');
  const t=limpo(P[0]||'').replace(/\s+/g,' ');return t.length>110?t.slice(0,t.lastIndexOf(' ',108))+'…':t};
function montarSistema(){if(montarSistema.ok)return;montarSistema.ok=1;
const INT=(b,t)=>{const p=pagDe('cap',t==='Raças'||t==='Origens'?'Raças e Origens':t);return b.length?`<details class="card sis"><summary><h2>Introdução</h2>${pgChip(p)}</summary><div class="livro lv-capit">${cabLivro(t,'Introdução',p)}${rb(b)}</div></details>`:''};

$('#sp0').innerHTML=`<details class="card"><summary><h2>Progressão do BBA</h2></summary>${tb(['Nível',...['B','M','R'].map(x=>BN[x]+' ('+CLS.filter(c=>CB[c.n]==x).map(c=>c.n).join(', ')+')')],[...Array(10)].map((_,j)=>[(j+1)+'°',...['B','M','R'].map(x=>ataques(Math.floor(BQ[x]*(j+1)/4)))]))}<p class="nt">Boa: nível × 1 · Média: nível × 0,75 · Baixa: nível × 0,5, arredondando para baixo. Multiclasse: somam-se as frações das classes e arredonda-se no fim (ex.: Elementar 1 + Escudeiro 1 = 0,5 + 0,75 = +1). A partir de +5, ataque extra com −4 (+5 / +1).</p></details>`+`<details class="card"><summary><h2>Progressão das salvaguardas</h2></summary>${tb(['Nível','Alta','Média','Ruim'],[...Array(10)].map((_,j)=>[(j+1)+'°',...['A','M','R'].map(x=>'+'+PF(x,j+1))]))}<p class="nt">Alta: 2 + nível × 0,5 · Média: 1 + nível × 0,375 · Ruim: nível ÷ 3, sempre arredondando para baixo. Multiclasse: somam-se as frações das classes e arredonda-se no fim; o bônus inicial vale uma vez, o maior.</p></details>`
  +INT(CLI,'Classes')+`<input id="sq0" class="sisq" type="search" placeholder="Buscar classe…">`
  +CLS.map((c,i)=>{const dv=((c.s.map(([h,bs])=>blocosTxt(bs)).join(' ')).match(/Dado de Vida:\s*(\d+d\d+)/)||[])[1]||'',res=[dv&&'Dado de Vida '+dv,'BBA '+(BN[CB[c.n]]||'–'),CA[c.n]&&'conjura com '+AN[CA[c.n]],GD[c.n]+' graduações/nível'].filter(Boolean).join(' · ');
    const pc=pagDe('c',c.n);
    return `<details class="card sis" data-q="${esc(semAc(c.n))}"><summary>${clIco(c.n)}<span class="nm">${esc(c.n)}<span class="tg">${esc(res)}</span></span>${pgChip(pc)}</summary><div class="livro lv-capit">${cabLivro('Classe básica',c.n,pc)}
    <div class="lv-caixa"><b>Resumo</b><p>${esc(res)}. Salvaguardas: Fortitude ${PN[c.p[0]]}, Reflexo ${PN[c.p[1]]}, Vontade ${PN[c.p[2]]}.</p></div>${rb(c.i)}${c.t?`<p class="lv-tt">Tabela: ${esc(c.n)}</p>`+tb(c.t.h,c.t.r,1):''}${c.m?'<p class="lv-tt">Magias conhecidas por nível</p>'+tb(['Nível',...c.m.h],c.m.r.map((r,j)=>[(j+1)+'°',...r])):''}${c.s.map(([h,bs])=>{const ph=pagDe('h',c.n+'|'+h);const hi=HabIco.um(h);return `<h3${hi?' class="h-hab"':''}>${hi}<span>${esc(h)}</span>${ph?`<span class="pg-h">p. ${ph}</span>`:''}</h3>${rb(bs)}`}).join('')}</div><button class="btn main" style="margin-top:10px" data-ac="${i}">Adicionar à ficha atual</button></details>`}).join('');
const EL=(a,k)=>a.map(e=>{const pe=pagDe(k=='raca'?'r':'o',e.n);return `<details class="card sis" data-q="${esc(semAc(e.n))}"><summary>${k=='orig'&&icoOrig(e)||inicialLivro(e.n)}<span class="nm">${esc(e.n)}<span class="tg">${esc(resEl(e))}</span></span>${pgChip(pe)}</summary><div class="livro lv-capit">${cabLivro(k=='raca'?'Raça':'Origem',e.n,pe)}${rb(e.d||[])}${rb(e.b)}</div><button class="btn main" style="margin-top:10px" data-ur="${k},${esc(e.n)}">${k=='raca'?'Definir como raça da ficha atual':'Definir como origem da ficha atual'}</button></details>`}).join('');
$('#sp1').innerHTML=INT(SYS.r.i,'Raças')+`<input id="sq1" class="sisq" type="search" placeholder="Buscar raça…">`+EL(SYS.r.e,'raca');$('#sp2').innerHTML=INT(SYS.o.i,'Origens')+`<input id="sq2" class="sisq" type="search" placeholder="Buscar origem…">`+EL(SYS.o.e,'orig');
['sq0','sq1','sq2'].forEach(id=>{const q=$('#'+id);q.addEventListener('input',()=>{const v=semAc(q.value.trim());q.parentNode.querySelectorAll('details.sis[data-q]').forEach(d=>d.hidden=!!v&&!d.dataset.q.includes(v))})});
SYS.t.e.sort((a,b)=>a.n.localeCompare(b.n,'pt'));
$('#sp3').innerHTML=INT(SYS.t.i,'Talentos')+`<input id="tq" type="search" placeholder="Buscar talento…"><div class="ch" id="tcs">${['Geral','Marcial','Conjuração','Classe'].map(c=>`<button data-tg="${c}">${c}</button>`).join('')}</div><p id="tcnt" class="nt"></p><div id="tls"></div>`;
lt=function(){const q=$('#tq').value.toLowerCase(),L=SYS.t.e.filter(t=>(!q||(t.n+' '+t.pre+' '+t.b.map(b=>b.t||'').join(' ')).replace(/[\u0001-\u0004]/g,'').toLowerCase().includes(q))&&(!tf.size||tf.has(t.c)));
  $('#tcnt').textContent=L.length+' talento(s)';$('#tls').innerHTML=L.map(t=>`<details class="card sis"><summary>${window.HabIco&&HabIco.um(t.n)||inicialLivro(t.n)}<span class="nm">${esc(t.n)}<span class="tg">${esc(t.c)}${t.pre?' · '+esc(t.pre):''}</span></span>${pgChip(pagDe('t',t.n))}</summary><div class="livro">${cabLivro('Talento · '+t.c,t.n,pagDe('t',t.n))}${rb(t.b)}</div><button class="btn main" style="margin-top:10px" data-tkp="${esc(t.n)}">Adicionar à ficha atual</button></details>`).join('')||'<p class="nt">Nenhum talento encontrado.</p>'}
lt();
/* Capítulo 8: Combate (0.50.0) */
$('#sp7').innerHTML='<button class="btn main lg" id="atqsis" style="margin-bottom:10px">Montar o Ataque Total da ficha atual</button>'+CMB.map(c=>{const p=pagDe('cb',c.n);return `<details class="card sis"><summary>${inicialLivro(c.n)}<span class="nm">${esc(c.n)}<span class="tg">${esc(c.b.filter(b=>b.k==='h'&&b.z===15).map(b=>b.t).slice(0,5).join(', ')||c.n)}</span></span>${pgChip(p)}</summary><div class="livro lv-capit">${cabLivro('Combate',c.n,p)}${rb(c.b)}</div></details>`}).join('');
/* Capítulo 7: as regras de magia (livro 0.2), divididas pelos títulos de seção */
const capLivro=(L,cap,tipo,num,pg)=>{const P=[];L.forEach(b=>{if(b.k==='h'&&b.z>=15||!P.length)P.push({n:b.k==='h'?b.t:'Magia',b:b.k==='h'?[]:[b]});else P[P.length-1].b.push(b)});return P.filter(x=>x.b.length).map(x=>{const p=pg&&pg(limpo(x.n))||PAG.cap[cap];return `<details class="card sis"><summary>${inicialLivro(x.n)}<span class="nm">${esc(limpo(x.n))}<span class="tg">${esc(x.b.filter(b=>b.k==='h').map(b=>limpo(b.t)).slice(0,5).join(', ')||num)}</span></span>${pgChip(p)}</summary><div class="livro lv-capit">${cabLivro(tipo,limpo(x.n),p)}${rb(x.b)}</div></details>`}).join('')};
$('#sp8').innerHTML=capLivro(MAGI,'Magias','Magia','Capítulo 7');
$('#sp9').innerHTML=capLivro(PERI,'Perícias','Perícia','Capítulo 4',n=>pagDe('k',n));
$('#atqsis').onclick=()=>AtaqueTotal.abrir();
// armas e armaduras do livro, com botão para pôr na ficha atual
const PRT=Object.entries(PROPS).filter(([n])=>n!=='Montado').map(([n,t])=>`<p><b>${esc(n)}.</b> ${esc(t)}</p>`).join('');
const tbI=(k,L,g)=>L.map(([n,v,req,espaco,extra,preco],j)=>{
  const arma=k==='arm',grupo=(arma?ARMAS:ARMADURAS)[g];
  const carga=espaco?espaco+' espaço'+(espaco==='1'?'':'s'):'';
  const resumo=[arma?v:v&&'CA '+v,carga,arma?extra:preco].filter(x=>x&&x!=='–').join(' · ');
  const dados=arma?[['Dano',v],['Propriedades',req],['Ocupação',carga],['Custo',extra]]:
    [['Classe de Armadura',v],['Força mínima',req||'Nenhuma'],['Penalidade',extra],['Ocupação',carga],['Custo',preco],['Equipar',grupo[1]]];
  const props=arma?Object.keys(PROPS).filter(p=>(req||'').split(', ').some(a=>a===p||a.startsWith(p+' '))):[];
  return `<details class="card sis volume" data-q="${esc(semAc([n,grupo[0],req].join(' ')))}">
    <summary>${Itens.mini(Itens.arte(k,{n,lv:grupo[0]}))}<span class="nm">${esc(n)}<span class="tg">${esc(resumo)}</span></span><button class="mais" data-sa="${k},${g},${j}" aria-label="Adicionar ${esc(n)} à ficha">＋</button></summary>
    <div class="livro">${cabLivro(grupo[0],n,pagDe('eq',arma?'armas':'armaduras'))}${dados.filter(([,v])=>v).map(([l,v])=>`<p><b>${esc(l)}</b> ${esc(v)}</p>`).join('')}${(arma?ARMA_TX:ARMADURA_TX)[n]?`<p>${esc((arma?ARMA_TX:ARMADURA_TX)[n])}</p>`:''}
    ${props.length?'<h3>Propriedades</h3>'+props.map(p=>`<p><b>${esc(p)}.</b> ${esc(PROPS[p])}</p>`).join(''):''}</div></details>`;
}).join('');
function tabelaEquip(arma){
  const grupos=arma?ARMAS:ARMADURAS;
  const cols=arma?['Nome','Dano','Propriedades','Espaços','Custo']:['Nome','Classe de Armadura','Força','Espaço','Penalidade de Armadura','Custo'];
  const titulo=arma?'Tabela 5–3 · Armas':'Tabela 5–4 · Armaduras';
  return `<details class="card tabela-eq"><summary><h2>${titulo}</h2></summary>
    <div class="livro"><p class="dica-eq"><i>Deslize para ver as colunas.</i></p>
    <div class="sc" tabindex="0" role="region" aria-label="${titulo}"><table class="ct" aria-label="${titulo}">
    <thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
    ${grupos.map(g=>`<tbody><tr><th scope="rowgroup" colspan="${cols.length}"><span>${esc(g[0])}${arma?'':' ('+esc(g[1])+')'}</span></th></tr>
    ${g.at(-1).map(x=>`<tr data-q="${esc(semAc([g[0],x[0],x[2]].join(' ')))}">${x.map((v,i)=>`<td>${esc(v||'–')}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}
    </table></div></div></details>`;
}
$('#sp4').innerHTML=tabelaEquip(true)+`<p class="nt c">Toque em ＋ para pôr a arma na ficha atual, com tudo preenchido (dá para editar depois). Críticos: 20 natural, dobro dos dados.</p>`+ARMAS.map(([g,L],gi_)=>`<details class="card grupo-livro"${gi_?'':' open'}><summary><h2>${esc(g)}</h2></summary>${tbI('arm',L,gi_)}</details>`).join('')
  +`<details class="card"><summary><h2>Propriedades das armas</h2></summary><div class="livro">${cabLivro('Armas','Propriedades')}${PRT}<p><b>Sem proficiência.</b> −4 nas jogadas de ataque.</p><p><b>Arma improvisada.</b> −4 nas jogadas de ataque; o mestre escolhe a arma da tabela mais parecida e usa o dano dela. Arremessada, vai até 6 metros. A penalidade não se acumula com a de não ter proficiência nem com a de arremessar arma sem Arremesso.</p><p><b>Arma obra-prima.</b> +1 nas jogadas de ataque, +300 PO.</p></div></details>`;
Inventario.sistema();
$('#sp5').innerHTML=tabelaEquip(false)+`<p class="nt c">Toque em ＋ para pôr a armadura ou o escudo na ficha atual (dá para editar depois).</p>`+ARMADURAS.map(([g,sub,L],gi_)=>`<details class="card grupo-livro"${gi_?'':' open'}><summary><h2>${esc(g)}</h2></summary><p class="nt">${esc(sub)}</p>${tbI('arv',L,gi_)}</details>`).join('')
  +`<details class="card"><summary><h2>Regras das armaduras</h2></summary><div class="livro">${cabLivro('Armaduras','Regras')}<p><b>Classe de armadura.</b> A armadura muda a CA base; escudos somam. Cada armadura tem o seu próprio limite de Destreza (máx.). Com armadura e escudo que limitam, vale o menor.</p><p><b>Força.</b> Sem a Força mínima, a armadura ou o escudo não dá os benefícios.</p><p><b>Penalidade.</b> Vale em Acrobacia, Cavalgar, Escalar, Furtividade, Ladinagem, Natação e Voo. Com armadura e escudo, somam-se as duas. A ficha já desconta a do que está no Corpo.</p><p><b>Deslocamento.</b> Médias reduzem 1,5 metro e pesadas 3 metros. Escudos não reduzem, menos o Escudo de Corpo (1,5 metro).</p><p><b>Sem proficiência.</b> A penalidade de armadura vale também nas jogadas de ataque e em todos os testes de Força e Destreza, e você não pode conjurar magias.</p><p><b>Dormir de armadura.</b> Um Descanso usando armadura dá um nível de exaustão.</p><p><b>Obra-prima.</b> RD 1/Físico (não acumula entre armadura e escudo) e penalidade 1 menor em cada um, +150 PO.</p><p><b>Escudos.</b> O broquel deixa a mão livre. Com o escudo leve, a mão ainda carrega outro item, mas não uma arma. O escudo pesado ocupa a mão toda.</p><p><b>Escudo de Corpo.</b> −2 nas jogadas de ataque e −1,5 m de deslocamento; prender ou desprender exige Ação Padrão.</p></div></details>`;
for(const [id,tipo] of [['sp4','arma'],['sp5','armadura ou escudo']]){
  const box=$('#'+id),q=document.createElement('input');
  q.type='search';q.placeholder='Buscar '+tipo+'…';q.className='sisq';box.prepend(q);
  const grupos=[...box.querySelectorAll('.grupo-livro')];
  q.oninput=()=>{
    const termo=semAc(q.value.trim());
    for(const grupo of box.querySelectorAll('.tabela-eq tbody')){
      const linhas=[...grupo.querySelectorAll('tr[data-q]')];
      for(const linha of linhas)linha.hidden=!linha.dataset.q.includes(termo);
      grupo.hidden=linhas.every(l=>l.hidden);
    }
    for(const g of grupos){
      const itens=[...g.querySelectorAll('.volume')];
      for(const i of itens)i.hidden=!!termo&&!i.dataset.q.includes(termo);
      g.hidden=itens.every(i=>i.hidden);
      if(termo){if(!g.hasAttribute('data-antes'))g.dataset.antes=+g.open;g.open=!g.hidden}
      else if(g.hasAttribute('data-antes')){g.open=g.dataset.antes==='1';delete g.dataset.antes}
    }
  };
}
}

/* ---------- grimório de magias ---------- */
$('#fc').innerHTML=CATS.map(c=>`<button data-c="${c}">${c}</button>`).join('');$('#fe').innerHTML=ELS.map(c=>`<button data-e="${c}">${gi(c)}${c}</button>`).join('');
$('#n_e').innerHTML=ELS.slice(0,8).map(e=>`<option>${e}</option>`).join('');$('#n_c').innerHTML=CATS.map(e=>`<option>${e}</option>`).join('');
const fc=new Set,fe=new Set;let ko=false,gab=0;
function abaGrim(){$$('#gab button').forEach(b=>b.classList.toggle('on',+b.dataset.gab==gab));$('#cm').hidden=!!gab;$('#gfoco').hidden=!gab;if(gab)$('#gfoco').innerHTML=focoCap();lst()}
const cdDe=c=>CATB[c]?cdBase()+CATB[c]:null;
// cores dos elementos no Grimório (0.9.0; desliga em Configurações › Ajudas da ficha)
const ECOR={Fogo:'#e0601a','Água':'#4aa0e0',Terra:'#a8823c',Ar:'#7ad0d0',Eletricidade:'#8a6aff',Luz:'#f0d070',Trevas:'#8a4aff','Criação':'#d86ae0'};
/* refaz a lista sem perder o lugar nem as magias abertas (marcar ★/◈ com um filtro ligado) */
function lstFica(){const y=scrollY,ab=new Set($$('#ls details.sp[open] .star[data-s]').map(b=>b.dataset.s));lst();$$('#ls details.sp').forEach(d=>{const b=d.querySelector('.star[data-s]');if(b&&ab.has(b.dataset.s)){encheSp(d);d.open=true}});scrollTo(0,y)}
/* corpo da magia só ao abrir (o Grimório troca de aba sem montar 50+ textos do livro) */
const corpoSp=s=>{
  const campos=[['Custo',s.p],['Tempo de Conjuração',s.t],['Alcance',s.r],['Componentes',s.k],['Duração',s.u],...(s.x||[])];
  const pm=s.own?null:pagDe('m',s.n);
  return `<div class="livro lv-magia">${pgBrasao(pm)}
    <div class="lv-mcab">${magImg(s)}<div><h1>${esc(s.n)}</h1>
    <p class="lv-elemento"><i>${esc(s.e)}, ${esc(s.c)}</i></p></div></div>
    <dl>${campos.map(([rotulo,valor])=>`<div><dt>${esc(rotulo)}</dt> <dd>${esc(valor)}</dd></div>`).join('')}</dl>
    ${s.q?rb(s.d):`<p class="pl">${esc(s.d)}</p>`}
  </div>${s.fx&&window.Efeitos?`<p class="nt mg-fx">Na mesa: ${esc(Efeitos.resumo(Efeitos.deMagia(s)))}</p>`:''}${B.custom.includes(s)&&!VER?`<div class="g g2" style="margin-top:8px"><button class="btn" data-mged="${esc(s.n)}">Editar magia e efeito</button><button class="btn o" data-x="${esc(s.n)}">Excluir</button></div>`:''}`;
};
function encheSp(d){const b=d&&d.querySelector(':scope>.spb[data-spn]');if(!b||b.dataset.ok)return;const n=b.dataset.spn,s=magTodas().find(x=>x.n==n);if(!s)return;b.innerHTML=corpoSp(s);b.dataset.ok=1}
document.addEventListener('click',e=>{const sm=e.target.closest&&e.target.closest('#ls details.sp>summary');if(sm)encheSp(sm.parentElement)},true);
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('#ls details.sp')&&e.target.open)encheSp(e.target)},true);
/* ao voltar ao Grimório, só refaz a lista se algo mudou (personagem, conhecidas, foco, Magia Divina, filtros, magias criadas, cor) */
/* formulário Criar magia: serve também para editar (edMag = nome da magia aberta); fxMag = o efeito dela na mesa, no formato de S.efc sem nome, descrição e PM */
let edMag='',fxMag=null;
const leMagia=()=>Object.fromEntries([...'necptrkud'].map(k=>[k,$('#n_'+k).value.trim()]));
function fxMagia(){
  const s={...leMagia(),fx:fxMag},p=window.Efeitos?Efeitos.deMagia(s):null;if(!p)return;
  $('#n_fx').innerHTML=`${HabIco.efeito(p)}<span><b>Efeito na mesa</b><small>${fxMag?esc(Efeitos.resumo(p)):'Ainda sem efeito próprio: no mapa ela toca um impacto simples do elemento.'}</small></span><div class="n-fxb"><button type="button" class="btn" id="n_fxed">${fxMag?'Editar efeito':'Criar efeito'}</button>${fxMag?'<button type="button" class="btn o" id="n_fxti">Tirar</button>':''}</div>`;
  $('#cm>summary h2').textContent=edMag?'Editar magia':'Criar magia';$('#ad').textContent=edMag?'Salvar mudanças':'Salvar magia';$('#n_can').hidden=!edMag;
}
function limpaMagia(){edMag='';fxMag=null;[...'necptrkud'].forEach(k=>{const c=$('#n_'+k);if(c.tagName=='SELECT')c.selectedIndex=0;else c.value=''});fxMagia()}
document.addEventListener('toggle',e=>{if(e.target.id==='cm'&&e.target.open)fxMagia()},true);
document.addEventListener('change',e=>{if(e.target.id==='n_e')fxMagia()});
function lstSe(){const g=JSON.stringify([S&&S.id,VER?1:0,$('#q').value,[...fc],[...fe],ko,gab,S&&S.known,S&&S.foco,S&&S.dv&&S.dv.m,B.customAt,B.custom.length,S&&S.mc&&S.mc.length,nvEl(),S&&S.cls,S&&S.f&&[S.f.conj,S.f.cd_o]]);if(g===lstSe.g&&$('#ls').childElementCount)return;lstSe.g=g;lst()}
function lst(){const q=$('#q').value.toLowerCase(),all=magTodas().filter(s=>(!q||(s.q||(s.n+' '+s.d)).toLowerCase().includes(q))&&(!fc.size||fc.has(s.c))&&(!fe.size||variosEl(s)||[...fe].some(x=>String(s.e).includes(x)))&&(!ko||S.known.includes(s.n))&&(!gab||(S.foco||[]).includes(s.n))).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
  const el=nvEl()>0;$('#cnt').textContent=all.length+' magia(s) · ★ = conhecida por '+nomeDe(S)+(el?' · ◈ = no Foco Elemental':'')+(window.Usos&&Usos.podeMd()?' · ✠ = Magia Divina':'');
  $('#ls').innerHTML=all.map(s=>{const cd=cdDe(s.c),ec=ELS.find(e=>String(s.e).includes(e));return `<details class="sp sis"${ec&&ECOR[ec]?` style="--ec:${ECOR[ec]}"`:''}><summary>${magImg(s)||`${inicialLivro(s.n)}<span class="sp-ru" aria-hidden="true">${ec?gi(ec):''}</span>`}<span class="nm">${esc(s.n)}<span class="tg">${gis(s.e)}${esc(s.e)} · <span class="cat cat-${semAc(s.c||'')}">${esc(s.c)}</span> · <span class="spm">${esc(s.p)}</span>${cd!=null?` · <span class="cdm">CD ${cd}</span>`:''}${s.own?' · própria':''}${s.amigo?' · criada pelo amigo':''}</span></span>${s.own?'':pgChip(pagDe('m',s.n))}<button class="star${S.known.includes(s.n)?' on':''}" data-s="${esc(s.n)}" aria-label="Conhecida">★</button>${el?`<button class="star foco${(S.foco||[]).includes(s.n)?' on':''}${focoPode(s.c)?'':' nao'}" data-fo="${esc(s.n)}" data-foc="${esc(s.c)}" aria-label="Foco Elemental">◈</button>`:''}${window.Usos&&Usos.podeMd()?`<button class="star mdiv${Usos.temMd(s.n)?' on':''}" data-md="${esc(s.n)}" data-mdc="${esc(s.c)}" aria-label="Magia Divina">✠</button>`:''}</summary><div class="spb" data-spn="${esc(s.n)}"></div></details>`}).join('')||'<p class="nt">Nenhuma magia encontrada.</p>'}

/* ---------- conta ---------- */
// espaço do documento da conta (fichas, NPCs, amigos, mesas e o TCG): aviso a partir de 80%, uma vez por abertura
const ESPCHEIO=.8;let avisouEsp=false;
function espacoConta(K){const e=K.espaco&&K.espaco();if(!e)return '';const p=e.usa/e.max,n=Math.min(100,Math.round(p*100));
  return `<p class="nt" id="cesp">Espaço da conta: ${n}% usado${p>=ESPCHEIO?'. <b>Está quase cheio.</b> Apague fichas, NPCs ou conversas que não usa mais. Antes, dá para guardar uma cópia em Início › Backup.':' (as fotos ficam à parte e não contam)'}</p>`}
function rconta(){const el=$('#cx'),cb=$('#cbtn');if(!el)return;const K=window.Conta;
  if(!K||!K.configured()){el.innerHTML='<div class="caixa"><p>As contas ainda não estão ligadas nesta versão. As fichas ficam salvas neste aparelho.</p></div>';return}
  const u=K.user(),err=K.error(),w=K.working();cb.classList.toggle('on',!!u);cb.classList.toggle('err',!!err&&!u);
  if(u){el.innerHTML=`<div class="caixa"><p>Conectado como <b>${esc(K.label())}</b>.</p><p class="nt">Todas as fichas e magias criadas são salvas na nuvem a cada mudança. Entre com o mesmo e-mail em outro aparelho (celular, computador ou o aplicativo) para continuar de onde parou. É a mesma conta do Almas Impuras TCG.</p><p class="nt">${K.synced()?'Última sincronização: '+K.synced():'Sincronizando…'}</p>${espacoConta(K)}<div class="g g2"><button class="btn" id="csync"${w?' disabled':''}>Sincronizar agora</button><button class="btn o" id="csair"${w?' disabled':''}>Sair</button></div><p class="msg${/Enviei/.test(err)?' ok':''}">${esc(err)}</p></div>`;return}
  const m=$('#cmail')?$('#cmail').value:'';
  el.innerHTML=`<div class="caixa"><p class="nt">Entre com e-mail e senha para guardar todas as suas fichas na nuvem e abrir em qualquer aparelho. Sem conta, tudo continua salvo só neste aparelho.</p>
  <div class="g"><div><label>E-mail</label><input id="cmail" type="email" autocomplete="email" inputmode="email" value="${esc(m)}"></div><div><label>Senha</label><input id="csenha" type="password" autocomplete="current-password" placeholder="mínimo 6 caracteres"></div></div>
  <div class="g g2" style="margin-top:12px"><button class="btn main" id="centrar"${w?' disabled':''}>Entrar</button><button class="btn" id="ccriar"${w?' disabled':''}>Criar conta</button></div>
  <button class="linkbtn" id="cesq">Esqueci a senha</button><p class="msg${/Enviei/.test(err)?' ok':''}">${w?'Aguarde…':esc(err)}</p><p class="nt">Já tem conta no Almas Impuras TCG? Use o mesmo e-mail e senha.</p></div>`}
if(window.Conta){
  Conta.subscribe(()=>{const e=Conta.espaco();if(e&&e.usa/e.max>=ESPCHEIO&&!avisouEsp){avisouEsp=true;tt(e.usa>e.max?'A conta encheu: as mudanças estão só neste aparelho. Veja em Conta.':'O espaço da sua conta está quase cheio. Veja em Conta.')}
    const f=document.activeElement;if(!(f&&/^c(mail|senha)$/.test(f.id)))rconta();else{const m=$('#cx .msg');if(m)m.textContent=Conta.working()?'Aguarde…':Conta.error()}rp()});
  Conta.bind({get:()=>({v:3,fichas:B.fichas,apagadas:B.apagadas,custom:B.custom,customX:B.customX||{},customAt:B.customAt||0,social:B.social,diario:B.diario,prefs:B.prefs,prefsAt:B.prefsAt||0,mesas:B.mesas,mesasJ:B.mesasJ,mesasX:B.mesasX,campJog:B.campJog}),resumo:resumoSinc,imagens:()=>{gravar();if(!VER)rfoto();rp();if(window.Amigos)Amigos.render();if(window.Mesa)Mesa.render()},
    merge:(R,base)=>juntaBanco(R,base)
  });
}
function juntaBanco(R,base){
      const anterior=S, catalogo=B.custom;
      window.Desfazer?.fecha();
      if(!mesclar(R,base))return;
      if(VER){VER.antes=S;S=VER.cur}
      else {
        // Uma alteração só nas barras ou CA dispensa remontar classes, equipamentos e magias.
        const restante=x=>{
          const f={...x.f};
          for(const k of vitaisSinc)delete f[k];
          return JSON.stringify({...x,f,atualizado:0});
        };
        if(catalogo===B.custom && anterior.id===S.id && restante(anterior)===restante(S)){
          for(const k of vitaisSinc)if(anterior.f[k]!==S.f[k]){
            const campo=$('#fh [data-f="'+k+'"]');
            if(campo)campo.value=S.f[k]??'';
          }
        }else preencher();
        window.Sessao?.render();window.Desfazer?.base();
      }
      rp();
      if($('#t1').classList.contains('on'))lst();
      if(window.Amigos)Amigos.render();
      if(window.Mesa)Mesa.render();
      return true;
}
/* o site aberto em duas abas (ou aba e aplicativo instalado): cada uma recebe o que a outra gravou, senão a última a gravar apagava a outra */
let outraAba=0;addEventListener('storage',e=>{if(e.key!==CHAVE||!e.newValue)return;clearTimeout(outraAba);outraAba=setTimeout(()=>{try{const R=JSON.parse(localStorage.getItem(CHAVE));if(R&&R.fichas)juntaBanco(R,{})}catch(r){console.warn('outra aba',r)}},120)});
/* o mapa aberto junto (extensão, sinc.js) grava aqui a ficha de quem joga sem conta: {antes, x}, sem as imagens */
addEventListener('storage',e=>{
  if(e.key!=='ficha:domapa'||!e.newValue)return;
  try{const {antes,x}=JSON.parse(e.newValue),a=x&&B.fichas[x.id];if(!a||(B.apagadas[x.id]||0)>=(x.atualizado||0))return;
    const y={...x};for(const k of ['foto','tkc','itim','_im'])if(a[k]!==undefined)y[k]=a[k];
    if(juntaBanco({fichas:{[x.id]:y},so:1},{[x.id]:resumoSinc(antes)})&&window.Conta)Conta.touch()}catch(r){console.warn('ficha do mapa',r)}
});

/* ---------- eventos ---------- */
/* Tocar num botão com um campo ainda aberto: o campo avisa que mudou no meio do toque e, se a tela se redesenha ali, o botão some antes de receber
   o clique (o jogador tinha de tocar duas vezes). `depoisToque(f)` espera o clique passar; `comFoco(caixa,f)` devolve o cursor ao mesmo campo. */
let toqueEm=0;addEventListener('pointerdown',()=>{toqueEm=performance.now()},true);addEventListener('click',()=>{setTimeout(()=>{toqueEm=0},0)},true);
/* abrir uma janela ou acrescentar uma linha nunca chama o teclado na tela (pedido do dono): só recebe o foco sozinho quem usa mouse e teclado */
const temTeclado=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
function depoisToque(f){if(!toqueEm||performance.now()-toqueEm>900)return f();let foi=0;const vai=()=>{if(foi)return;foi=1;removeEventListener('click',depois,true);f()},depois=()=>setTimeout(vai,0);addEventListener('click',depois,true);setTimeout(vai,450)}
function comFoco(cx,f){const a=document.activeElement,q=cx&&a&&cx.contains(a)&&a.matches('input,textarea')&&[...a.attributes].filter(t=>/^data-|^id$/.test(t.name)).map(t=>`[${t.name}="${CSS.escape(t.value)}"]`).join(''),d=q&&a.closest('[data-ii]'),ini=q&&a.type!=='number'&&a.type!=='color'?a.selectionStart:null;
  f();if(!q||a.isConnected)return;const n=(d?[...cx.querySelectorAll('[data-ii]')].find(e=>e.dataset.ii===d.dataset.ii):cx)?.querySelector(q);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(n.type==='number')n.select();else if(ini!=null)try{n.setSelectionRange(ini,ini)}catch(e){}}}
function tt(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt.h);tt.h=setTimeout(()=>e.classList.remove('on'),2800)}
const ABAS={0:'t0',1:'t1',2:'tsys',3:'tf',4:'tc',5:'tam',6:'tcfg',7:'tme'};
function aba(n){if(n!=0&&VER)sairVer(1);aba.n=+n;document.body.dataset.aba=n;$$('main>section').forEach(s=>{if(s.classList.contains('on'))s.classList.add('vista');s.classList.toggle('on',s.id==ABAS[n])});$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==n));
  if(n==1)lstSe();if(n==2)montarSistema();if(n==3){confirma=null;pmenu=null;rp()}if(n==4)rconta();if(n==5&&window.Amigos)Amigos.render();if(n==6&&window.Config)Config.render();if(n==7&&window.Mestre)Mestre.render();scrollTo(0,0)}
aba.n=0;document.body.dataset.aba=0;
/* Sistema montado num momento ocioso (a 1ª visita à aba não trava) */
setTimeout(()=>{const f=()=>{try{montarSistema()}catch(e){}};window.requestIdleCallback?requestIdleCallback(f,{timeout:9000}):f()},5000);

document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.f){S.f[d.f]=t.value;save();upd();if(d.sg)sug(t);if(d.f=='raca')autoDepois('raciais');if(d.f=='orig'||d.f=='orig2')autoDepois('origem');if(d.f=='orig2'){const g=t.closest('.tal')?.querySelector('.tg');if(g)g.textContent='Geral · '+(t.value||'escolha a segunda origem')}if(AUTO[d.f])avisoAuto(d.f)}
  else if(d.tk!=null){const r=(S.l.tal||[])[+d.tk];if(r){r[d.tc]=t.value;save();if(d.tc=='n'||d.tc=='c'){const sm=t.closest('details').querySelector('summary .nm');if(d.tc=='c')rtal();else if(sm)sm.firstChild.textContent=t.value||'Talento sem nome'}}}
  else if(d.p){S.pr[d.p]=t.checked;save();upd()}
  else if(d.gi!=null){const[i,k]=d.gi.split(',').map(Number),c=S.cls[i];if(c){(c.gi=c.gi||[])[k]=ok(t.value)?t.value:intB();save();upd();const m=t.nextElementSibling;m.textContent=fm(gdMod(c.gi[k]));m.nextElementSibling.textContent=gdNivel(c,k)}}
  else if(d.cl!=null){const c=S.cls[+d.cl],antes=c.n;c[d.ck]=t.value;if(d.ck=='n'){trocaClasse(antes);rc()}save();upd();if(d.ck=='l')autoDepois('classeinfo')}
  else if(d.lk){const r=S.l[d.lk][+d.li];if(r){r[d.lc]=t.value;save();Itens.mudou(d.lk,d.lc)}}
  else if(t.id=='q')lst();else if(t.id=='tq')lt()});

document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.t!=null){aba(d.t);return}
  if(d.sv!=null){const el=t.closest('.sgw').querySelector('input');el.value=d.sv;S.f[el.dataset.f]=d.sv;save();upd();t.parentNode.hidden=true;el.blur();autoTexto(el.dataset.f=='raca'?'raciais':'origem');return}
  if(d.mp){S.f.mana=S.f.mana==d.mp?'':d.mp;save();rm()}
  if(d.d){const[k,n]=d.d.split(',');S.f[k]=String((+S.f[k]||0)+ +n);$('[data-f='+k+']').value=S.f[k];save();upd()}
  if(d.sm!=null){$$('[data-sm]').forEach(b=>b.classList.toggle('on',b==t));$$('.pn').forEach((p,i)=>p.hidden=i!=+d.sm)}
  if(d.tg!=null){tf.has(d.tg)?tf.delete(d.tg):tf.add(d.tg);t.classList.toggle('on');lt()}
  if(d.ur){const i=d.ur.indexOf(','),k=d.ur.slice(0,i),v=d.ur.slice(i+1);S.f[k]=v;const el=$('[data-f='+k+']');if(el)el.value=v;save();tt((k=='raca'?'Raça':'Origem')+' de '+nomeDe(S)+': '+v);autoTexto(k=='raca'?'raciais':'origem')}
  if(d.ca){S.cls.push({n:'',l:'1'});save();rc();upd()}
  if(d.cr!=null){const antes=S.cls[+d.cr].n;S.cls.splice(+d.cr,1);trocaClasse(antes);save();rc();upd()}
  if(d.ac!=null){S.cls.push({n:CLS[+d.ac].n,l:'1'});trocaClasse('');save();rc();upd();tt(CLS[+d.ac].n+' adicionado à ficha de '+nomeDe(S)+'.')}
  if(d.aljava!=null)return Flechas.abrir(false,S.l.eq?.[d.aljava]);
  if(d.transferir){const [k,i]=d.transferir.split(',');return Entrega.enviar(k,+i);}
  if(d.entrega!=null)return Entrega.abrir(d.entrega);
  if(d.la){Inventario.abrir(d.la);return}
  if(t.id=='fotob'){if(!VER)$('#fotof').click();return}
  if(t.id=='fotox'){delete S.foto;save();rfoto();tt('Foto removida.');return}
  if(d.tla){escolherTalento();return}
  if(t.classList.contains('atq-b')){AtaqueTotal.abrir();return}
  if(d.tkp!=null){adicionarTalento(d.tkp===''?null:d.tkp);fecharModal();return}
  if(d.tlr!=null){S.l.tal.splice(+d.tlr,1);save();rtal();return}
  if(d.tlf!=null){tlF=d.tlf;rtal();return}
  if(d.aut){if(!AUTO[d.aut]()){tt('Escolha a '+AUTON[d.aut]+' primeiro.');return}autoTexto(d.aut,true);tt('Texto do livro colocado em '+({raciais:'Informações raciais',origem:'Origem',classeinfo:'Informações da classe'})[d.aut]+'.');return}
  if(d.lr){if(!d.cf){d.cf='1';t.classList.add('cf');t.textContent='Toque de novo para remover';setTimeout(()=>{if(t.isConnected){delete t.dataset.cf;t.classList.remove('cf');t.textContent='Remover'}},4000);return}
    const[k,i]=d.lr.split(','),nm=Itens.nome(k,S.l[k][i]);fecharModal();if(k==='eq'&&S.l[k][i].flechas)Flechas.esvaziar(S.l[k][i]);S.l[k].splice(+i,1);save();rl(k);rs();tt(nm+' saiu da ficha.');return}
  if(d.ls!=null){const[k,i,c]=d.ls.split(',');const r=S.l[k][+i];if(r){r.s=c;save();t.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b==t));rl(k);rs()}}
  if(d.pk!=null){const[k,g,j]=d.pk.split(',');fecharModal();adicionarItem(k,g==''?null:[+g,+j]);return}
  if(d.sa!=null&&t.closest('.volume')){e.preventDefault();const[k,g,j]=d.sa.split(',');adicionarItem(k,[+g,+j]);return}
  if(d.c||d.e){const s=d.c?fc:fe,v=d.c||d.e;s.has(v)?s.delete(v):s.add(v);t.classList.toggle('on');lst()}
  if(t.id=='ko'){ko=!ko;t.classList.toggle('on');lst()}
  if(d.gab!=null){gab=+d.gab;abaGrim();return}
  if(t.id=='focog'){gab=1;aba(1);abaGrim();return}
  if(d.md!=null){e.preventDefault();if(VER)return;const on=Usos.marcaMd(d.md,d.mdc);lst();tt(on?'Magia Divina: '+d.md:'Tirou da Magia Divina');return}
  if(d.fo!=null){e.preventDefault();if(VER)return;S.foco=S.foco||[];const i=S.foco.indexOf(d.fo);if(i<0&&d.foc&&!focoPode(d.foc,d.fo)){tt(focoMsg(d.foc,d.fo));return}i<0?S.foco.push(d.fo):S.foco.splice(i,1);save();upd();
    if(gab)lstFica();else t.classList.toggle('on',i<0);if(i<0&&focoUso()>nvEl())tt('Passou do limite do Foco Elemental ('+focoUso()+' de '+nvEl()+' categorias).');return}
  if(d.s){e.preventDefault();if(VER)return;const i=S.known.indexOf(d.s),ant=Regras.anterior(d.s);i<0?S.known.push(d.s):S.known.splice(i,1);if(i<0&&ant&&!S.known.includes(ant))setTimeout(()=>tt(`Pelo livro, ${d.s} pede conhecer antes ${ant}.`),2200);save();upd();t.classList.toggle('on',i<0);if(ko)lstFica();tt(i<0?`${d.s}: conhecida por ${nomeDe(S)}.`:`${d.s} saiu das conhecidas.`);return}
  if(d.x){if(d.cf){B.custom=B.custom.filter(s=>s.n!=d.x);B.customX={...B.customX,[d.x]:Date.now()};if(edMag===d.x)limpaMagia();lista().forEach(x=>{for(const [o,k] of [[x,'known'],[x,'foco'],[x.dv||{},'m']])if(Array.isArray(o[k])&&o[k].includes(d.x)){o[k]=o[k].filter(n=>n!=d.x);x.atualizado=Date.now()}});salvarMagias();save();upd();lst();tt('Magia excluída.')}else{d.cf='1';t.classList.add('cf');t.textContent='Toque de novo para confirmar';setTimeout(()=>{if(t.isConnected){delete t.dataset.cf;t.classList.remove('cf');t.textContent='Excluir'}},4000)}}
  if(t.id=='ad'){const g=i=>$('#n_'+i).value.trim(),n=g('n');if(!n){$('#ms').textContent='Dê um nome à magia.';return}
    if([...SP,...B.custom].some(s=>s.n!==edMag&&s.n.toLowerCase()==n.toLowerCase())){$('#ms').textContent='Já existe uma magia com esse nome.';return}
    const ed=edMag,velha=ed&&B.custom.find(s=>s.n===ed)||{},s={...velha,...leMagia()};for(const k of 'ptrku')s[k]=s[k]||'—';if(fxMag)s.fx=fxMag;else delete s.fx;
    poeMagia(s,ed||undefined);if(!ed&&!S.known.includes(n))S.known.push(n);save();upd();limpaMagia();$('#ms').textContent=ed?'Magia mudada em todas as fichas que a conhecem.':'Magia salva e marcada como conhecida por '+nomeDe(S)+'.';lst()}
  if(d.mged){const s=B.custom.find(z=>z.n===d.mged);if(!s||VER)return;edMag=s.n;fxMag=s.fx||null;for(const k of 'necptrkud'){const c=$('#n_'+k),v=s[k]==null||s[k]==='—'?'':s[k];c.value=v;if(c.tagName==='SELECT'&&c.selectedIndex<0)c.selectedIndex=0}
    $('#ms').textContent='';fxMagia();$('#cm').open=true;$('#cm').scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.id=='n_can'){limpaMagia();return}
  if(t.id=='n_fxed'){Efeitos.magia({...leMagia(),fx:fxMag},p=>{fxMag=p;fxMagia();tt(edMag?'Efeito pronto. Toque em Salvar mudanças.':'Efeito pronto. Toque em Salvar magia.')});return}
  if(t.id=='n_fxti'){fxMag=null;fxMagia();return}
  // personagens
  if(t.id=='nova'){const x=novaFicha();B.fichas[x.id]=x;abrir(x.id);aba(0);if(window.Retrato)Retrato.modo('editar');if(temTeclado())$('[data-f=nome]').focus();tt('Ficha em branco criada. Comece pelo nome.');if(window.Atrib&&(!window.Config||Config.aj('atrib')))setTimeout(()=>Atrib.abrir(true),350)}
  if(d.ab){abrir(d.ab);aba(0);tt('Ficha de '+nomeDe(S)+' aberta.')}
  if(d.du){const o=B.fichas[d.du],x={...JSON.parse(JSON.stringify(o)),id:uid(),criada:Date.now(),atualizado:Date.now()};x.f.nome=nomeDe(o)+' (cópia)';delete x.vis;B.fichas[x.id]=x;gravar();if(window.Conta)Conta.touch();rp();tt('Ficha duplicada.')}
  if(d.org){if(window.Pastas)Pastas.organizar(d.org,rp);return}
  if(d.pm){pmenu=pmenu==d.pm?null:d.pm;if(confirma&&confirma!=pmenu)confirma=null;rp();return}
  if(d.ap){if(confirma!=d.ap){confirma=d.ap;rp();return}
    confirma=null;if(B.fichas[d.ap].vis&&window.Amigos)Amigos.visMudou({id:d.ap,vis:false});delete B.fichas[d.ap];B.apagadas[d.ap]=Date.now();
    if(!Object.keys(B.fichas).length){const x=novaFicha();B.fichas[x.id]=x}
    if(!B.fichas[B.atual])B.atual=proxima().id;S=B.fichas[B.atual];gravar();if(window.Conta)Conta.touch();preencher();window.Desfazer?.base();rp();tt('Personagem excluído.')}
  if(t.id=='ex'){$('#bk').value=JSON.stringify({v:3,fichas:B.fichas,custom:B.custom});$('#bk').select();tt('Texto pronto: copie e guarde.')}
  if(t.id=='im'){try{const o=JSON.parse($('#bk').value);let n=0;
      const add=x=>{const y=arruma({...JSON.parse(JSON.stringify(x)),id:uid(),atualizado:Date.now()});B.fichas[y.id]=y;n++};
      if(o.fichas)Object.values(o.fichas).filter(x=>x&&typeof x==='object'&&x.f).forEach(add);else if(o.f)add(o);else throw 0;
      (Array.isArray(o.custom)?o.custom:[]).forEach(s=>{if(magBoa(s)&&![...SP,...B.custom].some(z=>z.n==s.n))B.custom.push({...s,at:Date.now()})});salvarMagias();rp();$('#bk').value='';tt(n+' ficha(s) importada(s).')}
    catch(x){tt('Texto de backup inválido.')}}
  // conta
  const K=window.Conta,em_=()=>($('#cmail').value||'').trim(),pw=()=>$('#csenha').value;
  if(t.id=='centrar'||t.id=='ccriar'){if(!em_()||!pw()){$('#cx .msg').textContent='Preencha e-mail e senha.';return}K.email(em_(),pw(),t.id=='ccriar')}
  if(t.id=='cesq'){if(!em_()){$('#cx .msg').textContent='Escreva o seu e-mail acima.';return}K.reset(em_())}
  if(t.id=='csair')K.out();
  if(t.id=='csync')K.sync();
  if(t.id=='atu'&&window.Abertura)Abertura.verificar();
});

/* um erro ao desenhar a ficha não pode parar o app: o resto carrega e abertura.js tenta desenhar de novo */
let naoDesenhou=0;try{preencher()}catch(e){naoDesenhou=1;console.error(e)}

document.addEventListener('change',e=>{if(e.target.dataset.f=='int')gdFixa()});
document.addEventListener('change',async e=>{if(e.target.id!='fotof'||!e.target.files[0]||VER)return;
  const f=e.target.files[0];e.target.value='';
  try{S.foto=await fotoDe(f);save();rfoto();rp();tt('Foto de '+nomeDe(S)+' salva.')}catch(x){if(x.message!='cancelado')tt('Não consegui usar essa imagem.')}});

/* botão voltar do Android: volta para a ficha antes de fechar o aplicativo */
const CAP=window.Capacitor;
if(CAP&&CAP.Plugins&&CAP.Plugins.App){CAP.Plugins.App.addListener('backButton',()=>{if(window.Mapa&&Mapa.volta())return;if(window.Criar&&Criar.volta())return;if(fecharModal())return;{const dd=document.getElementById('dados');if(dd&&!dd.hidden)return}if(window.Combate&&Combate.fechar())return;if(window.Sessao&&Sessao.fechar())return;const nv=document.querySelector('nav.aberto');if(nv){nv.classList.remove('aberto');return}if(aba.n==7&&window.Mestre&&Mestre.volta())return;if(aba.n==0&&window.Retrato&&Retrato.volta())return;if(aba.n==3)CAP.Plugins.App.exitApp();else aba(aba.n==0&&!VER?3:0)})}
else if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// pede ao navegador para não apagar as fichas quando faltar espaço (no Firefox isso abriria uma pergunta: lá fica como está)
if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))setTimeout(()=>navigator.storage.persist().catch(()=>{}),8000);
