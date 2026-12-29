/* Amigos: código de amigo, pedidos de amizade, mensagens e fichas que os amigos deixam ver.
   Tudo passa pela caixa de entrada do Firebase (Conta.social): quem manda deposita em caixas/{código do amigo}/itens,
   o dono lê, guarda em B.social e apaga. B.social viaja com as fichas (campo "ficha" da conta), então os amigos,
   as conversas e as fichas dos amigos aparecem em todos os aparelhos da conta.
   B.social = {cod, nome, amigos:{cod:{nome,estado,at}}, conv:{cod:[{id,de,txt,t}]}, fichas:{cod:{fid:{f,at}|{off,at}}}}
   estado: 'amigo' · 'enviado' (pedido que eu mandei) · 'recebido' (pedido para eu aceitar) · 'removido' */
(function(){
'use strict';
const So=()=>{const x=B.social=B.social||{};x.amigos=x.amigos||{};x.conv=x.conv||{};x.fichas=x.fichas||{};return x};
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',novoCod=()=>'F'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>AB[v%AB.length]).join('');
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const limpaCod=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
const meuNome=()=>(So().nome||'').trim()||'Aventureiro';
const K=()=>window.Conta&&Conta.social&&Conta.social.pronto()?Conta.social:null;
let ligado='',erroCaixa='',ver=null,confirmaRm=null,txt='';
// não lidas ficam só no aparelho
let NL={};try{NL=JSON.parse(localStorage.getItem('ficha:naolidas')||'{}')||{}}catch(e){NL={}}
const gravaNL=()=>{try{localStorage.setItem('ficha:naolidas',JSON.stringify(NL))}catch(e){}};
const guarda=()=>{gravar();if(window.Conta)Conta.touch()};
const amigos=()=>Object.entries(So().amigos).map(([cod,a])=>({cod,...a}));
const hora=t=>{const d=new Date(t),h=new Date();return d.toDateString()==h.toDateString()?d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};

/* ---------- mesclar com a nuvem (chamado por mesclar em app.js) ---------- */
window.mesclarSocial=function(a,b){const r={cod:a.cod||b.cod||'',nome:a.nomeAt>=(b.nomeAt||0)?a.nome:b.nome,nomeAt:Math.max(a.nomeAt||0,b.nomeAt||0),amigos:{},conv:{},fichas:{}};
  if(r.nome==null)r.nome=a.nome||b.nome||'';
  const am=Object.assign({},b.amigos||{});Object.entries(a.amigos||{}).forEach(([k,v])=>{if(!am[k]||(v.at||0)>=(am[k].at||0))am[k]=v});r.amigos=am;
  new Set([...Object.keys(a.conv||{}),...Object.keys(b.conv||{})]).forEach(k=>{const m=new Map;[...((b.conv||{})[k]||[]),...((a.conv||{})[k]||[])].forEach(x=>{if(x&&x.id)m.set(x.id,Object.assign({},m.get(x.id),x))});r.conv[k]=[...m.values()].sort((x,y)=>x.t-y.t).slice(-100)});
  new Set([...Object.keys(a.fichas||{}),...Object.keys(b.fichas||{})]).forEach(k=>{const o=Object.assign({},(b.fichas||{})[k]);Object.entries((a.fichas||{})[k]||{}).forEach(([f,v])=>{if(!o[f]||(v.at||0)>=(o[f].at||0))o[f]=v});r.fichas[k]=o});
  const sl=Object.assign({},b.salas||{});Object.entries(a.salas||{}).forEach(([k,v])=>{if(!sl[k]||(v.at||0)>=(sl[k].at||0))sl[k]=v});r.salas=sl;
  return r};

/* ---------- envio ---------- */
function envia(cod,m){const k=K();if(!k||!So().cod)return Promise.reject(new Error('sem conta'));return k.enviar(cod,Object.assign({de:So().cod,nome:meuNome(),id:novoId()},m))}
// a ficha que os amigos veem: sem identificação do aparelho
// leva junto as magias criadas que a ficha usa (conhecidas, Foco e Magia Divina): o amigo vê e o Foco conta (0.13.1)
const fichaVer=x=>{const {id,criada,atualizado,vis,visp,vism,mc,...r}=Itens.enxuta(x),m=magCriadasDe(x);if(m.length)r.mc=m;return r};
/* quem vê a ficha: x.vis liga; x.visp = 'todos' (ou ausente, como antes da 0.6) ou a lista de códigos escolhidos;
   x.vism = mesas (em que eu jogo) cujo mestre também vê. Só amigos recebem. */
const mestreDe=mid=>{const j=(B.mesasJ||{})[mid];return j&&j.estado=='jogador'?j.mestre:''};
function alvos(x){if(!x||!x.vis)return [];const am=amigos().filter(a=>a.estado=='amigo').map(a=>a.cod),ok=new Set;
  if(x.visp==null||x.visp=='todos')am.forEach(c=>ok.add(c));else (x.visp||[]).forEach(c=>{if(am.includes(c))ok.add(c)});
  (x.vism||[]).forEach(m=>{const c=mestreDe(m);if(c&&am.includes(c))ok.add(c)});return [...ok]}
function publica(x,so){const al=alvos(x);if(!al.length)return;const f=JSON.stringify(fichaVer(x)),ms=(x.vism||[]).filter(mestreDe);
  al.filter(c=>!so||c==so).forEach(c=>envia(c,{t:'ficha',fid:x.id,at:x.atualizado||Date.now(),f,mesas:ms.filter(m=>mestreDe(m)==c)}).catch(()=>{}))}
function despublica(fid,cods){(cods||amigos().filter(a=>a.estado=='amigo').map(a=>a.cod)).forEach(c=>envia(c,{t:'fichaoff',fid,at:Date.now()}).catch(()=>{}))}
const publicaTodas=cod=>lista().filter(x=>x.vis).forEach(x=>publica(x,cod));
const espera={};
// mudanças numa ficha visível saem para os amigos alguns segundos depois da última edição
function mudou(x){clearTimeout(espera[x.id]);espera[x.id]=setTimeout(()=>{delete espera[x.id];const y=B.fichas[x.id];if(y&&y.vis)publica(y)},8000)}
function visMudou(x,antes){clearTimeout(espera[x.id]);const ag=alvos(x),sai=antes?antes.filter(c=>!ag.includes(c)):null;
  if(x.vis)publica(x);if(!x.vis)despublica(x.id,sai||undefined);else if(sai&&sai.length)despublica(x.id,sai)}
/* escolha na ficha (cartão Personagem): Todos os amigos / cada amigo / o mestre de cada mesa em que você joga */
function visUI(x){const el=$('#visx');if(!el)return;if(VER||!x){el.hidden=true;return}el.hidden=false;
  const C_=window.Conta,am=amigos().filter(a=>a.estado=='amigo').sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt')),
    ms=Object.values(B.mesasJ||{}).filter(j=>j.estado=='jogador'),todos=x.vis&&(x.visp==null||x.visp=='todos'),
    tem=c=>x.vis&&(todos||(x.visp||[]).includes(c)),temM=m=>x.vis&&(x.vism||[]).includes(m),ninguem=!alvos(x).length&&!(x.vis&&todos);
  if(!C_||!C_.user()){el.innerHTML='<b>Quem pode ver esta ficha</b><small>Entre na conta (ícone no alto) e adicione amigos para escolher quem vê esta ficha.</small>';return}
  el.innerHTML=`<b>Quem pode ver esta ficha</b><small>Só para ler, na aba Amigos e na Mesa. As mudanças chegam sozinhas.</small>
    <div class="ch vis-ch"><button data-vs="0" class="${ninguem?'on':''}">Ninguém</button><button data-vs="*" class="${todos?'on':''}">Todos os amigos</button>
    ${am.map(a=>`<button data-vs="${esc(a.cod)}" class="${tem(a.cod)?'on':''}">${esc(a.nome)}</button>`).join('')}
    ${ms.map(j=>`<button data-vsm="${esc(j.id)}" class="vis-m${temM(j.id)?' on':''}">🎲 Mestre · ${esc(j.nome||'Mesa')}</button>`).join('')}</div>
    ${!am.length?'<small>Você ainda não tem amigos: adicione na aba Amigos.</small>':''}
    ${(x.vism||[]).some(m=>ms.some(j=>j.id==m))?`<button class="btn o vis-me${x.vme?' on':''}" data-vme="1">${x.vme?'✎ O mestre pode mexer nesta ficha (toque para tirar)':'✎ Deixar o mestre mexer nesta ficha'}</button><small>O mestre das mesas marcadas com 🎲 muda a ficha pela aba Mestre; as mudanças chegam aqui sozinhas.</small>`:''}`}
document.addEventListener('click',e=>{const v=e.target.closest('[data-vme]');if(!v||!v.closest('#visx')||VER||!S)return;S.vme=!S.vme;save();visUI(S);publica(S);tt(S.vme?'O mestre da mesa pode mexer nesta ficha.':'O mestre só vê esta ficha.')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-vs],[data-vsm]');if(!b||!b.closest('#visx')||VER||!S)return;
  const x=S,antes=alvos(x),am=amigos().filter(a=>a.estado=='amigo').map(a=>a.cod);let L=x.vis?(x.visp==null||x.visp=='todos'?am.slice():(x.visp||[]).slice()):[],M=x.vis?(x.vism||[]).slice():[],T=x.vis&&(x.visp==null||x.visp=='todos');
  const v=b.dataset.vs,m=b.dataset.vsm;
  if(v=='0'){L=[];M=[];T=false}
  else if(v=='*'){T=!T;if(!T)L=[]}
  else if(v){T=false;L=L.includes(v)?L.filter(c=>c!=v):[...L,v];if(am.length&&am.every(c=>L.includes(c)))T=true}
  else if(m){M=M.includes(m)?M.filter(z=>z!=m):[...M,m]}
  x.visp=T?'todos':L;x.vism=M;x.vis=T||L.length>0||M.length>0;save();visUI(x);visMudou(x,antes);
  const n=alvos(x).length;tt(!x.vis?'Ninguém vê esta ficha.':n?'Esta ficha aparece para '+n+(n>1?' pessoas.':' pessoa.'):'Quando houver amigos, eles vão ver esta ficha.')});

/* convites para uma sala do mapa: B.social.salas={código:{de,nome,mn,at}|{off,at}}; quem manda é o mapa (conviteJan, mapa/src/rede.js) */
const VALE=3*864e5,convites=()=>Object.entries(So().salas||{}).filter(([,v])=>v&&!v.off&&Date.now()-v.at<VALE).map(([c,v])=>({c,...v})).sort((x,y)=>y.at-x.at);

/* ---------- recebimento ---------- */
/* avisos: na tela (toast) e, com o app em segundo plano, notificação do sistema. No aplicativo Android usa LocalNotifications;
   com o app fechado quem avisa é o Background Runner (runners/caixa.js), que confere a caixa de entrada a cada ~15 min. */
const plug=n=>{const c=window.Capacitor;return c&&c.isNativePlatform&&c.isNativePlatform()&&c.Plugins&&c.Plugins[n]};
function sistema(m,cod){try{const P=plug('LocalNotifications');
  if(P){P.schedule({notifications:[{id:1+Math.floor(Math.random()*2e9),title:'Almas Impuras · Ficha',body:m,smallIcon:'ic_stat_ficha',iconColor:'#d3a85c',extra:{cod:cod||''}}]}).catch(()=>{});return}
  if('Notification' in window&&Notification.permission=='granted'){const n=new Notification('Almas Impuras · Ficha',{body:m,icon:'icon-192.png'});n.onclick=()=>{window.focus();if(cod)abrirAmigo(cod);n.close()}}}catch(e){}}
/* tipos de aviso: cada um pode ser desligado (só no aparelho; o Background Runner recebe a mesma escolha) */
const AV={am:'Pedidos de amizade e aceites',msg:'Mensagens dos amigos',fichas:'Amigo liberou uma ficha',conv:'Convites de mesa',sala:'Convites para o mapa',mural:'Mural de avisos, cena nova e sessão marcada',chat:'Conversa da mesa',vez:'Sua vez no combate',pres:'Presentes do mestre',mesa:'Jogador entrou ou saiu da sua mesa',lemb:'Lembrete 1 hora antes da sessão'};
const avPref=()=>{try{return JSON.parse(localStorage.getItem('ficha:avisos')||'{}')||{}}catch(e){return {}}},avOn=c=>!c||avPref()[c]!==false;
function avisa(m,cod,cat){tt(m);if(!avOn(cat))return;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}if(document.visibilityState!='visible')sistema(m,cod)}
let notif='?';
async function notifVe(){try{const P=plug('LocalNotifications');if(P){const r=await P.checkPermissions();notif=r.display=='granted'?'ok':r.display=='denied'?'negado':'pedir'}
  else notif=!('Notification' in window)?'sem':Notification.permission=='granted'?'ok':Notification.permission=='denied'?'negado':'pedir'}catch(e){notif='sem'}return notif}
async function notifPede(){try{const P=plug('LocalNotifications');if(P){const r=await P.requestPermissions();notif=r.display=='granted'?'ok':'negado'}
  else if('Notification' in window){notif=(await Notification.requestPermission())=='granted'?'ok':'negado'}}catch(e){notif='negado'}
  localStorage.setItem('ficha:notifpediu','1');runner();render();if(window.Mesa)Mesa.lembretes();
  tt(notif=='ok'?'Avisos ligados: pedidos de amizade, mensagens e convites de mesa chegam como notificação.':'Os avisos ficaram desligados. Dá para ligar nas configurações do aparelho.')}
/* Background Runner: guarda o que ele precisa para conferir a caixa sozinho (chave do Firebase, sessão da conta e o código) */
function runner(){const P=plug('BackgroundRunner');if(!P)return;const u=window.Conta&&Conta.user(),s=So();
  const det=u&&s.cod&&notif=='ok'?{k:Conta.cfg.apiKey,p:Conta.cfg.projectId,rt:u.refreshToken||'',cod:s.cod,av:avPref()}:{};
  P.dispatchEvent({label:'com.almasimpuras.ficha.caixa',event:'config',details:det}).catch(()=>{})}
function recebe(d){const s=So(),de=limpaCod(d.de);if(!de||de==s.cod)return;const a=s.amigos[de],nome=String(d.nome||'Amigo').slice(0,30).trim()||'Amigo',ag=Date.now();
  if(a&&a.estado!='removido'&&nome!=a.nome&&d.t!='remove'){a.nome=nome;if(window.Mesa)Mesa.nomeAmigo(de,nome)}
  if(String(d.t||'').startsWith('mesa')){if(window.Mesa)Mesa.recebe(d,de,nome,!!(a&&a.estado=='amigo'));guarda();render();return}
  if(d.t=='sala'){const c=String(d.sala||''),am=a&&a.estado=='amigo',ms=Object.values(B.mesasJ||{}).some(j=>j.estado=='jogador'&&j.mestre==de);
    if(!/^V[A-Z0-9]{8}$/.test(c)||!am&&!ms)return;const mn=String(d.mn||'').slice(0,60).trim()||'Sala',at=Math.min(+d.quando||ag,ag);if(ag-at>VALE)return;
    s.salas=s.salas||{};s.salas[c]={de,nome,mn,at};guarda();render();const t=nome+' chama você para o mapa “'+mn+'”.';avisa(t+' O convite está na aba Amigos.','','sala');if(window.Mapa)Mapa.fala(t);return}
  switch(d.t){
    case 'nome':break; // o nome novo já foi trocado acima
    case 'pedido':
      if(a&&a.estado=='amigo'){envia(de,{t:'aceito'}).catch(()=>{});break}
      if(a&&a.estado=='enviado'){a.estado='amigo';a.at=ag;envia(de,{t:'aceito'}).catch(()=>{});publicaTodas(de);avisa(nome+' agora é seu amigo.',de,'am');break}
      s.amigos[de]={nome,estado:'recebido',at:ag};avisa(nome+' quer ser seu amigo.',de,'am');break;
    case 'aceito':
      if(a&&(a.estado=='enviado'||a.estado=='amigo')){const novo=a.estado!='amigo';a.estado='amigo';a.at=ag;if(novo){publicaTodas(de);avisa(nome+' aceitou o seu pedido de amizade.',de,'am')}}break;
    case 'remove':
      if(a){s.amigos[de]={nome:a.nome,estado:'removido',at:ag};s.fichas[de]={}}break;
    case 'msg':{if(!a||a.estado!='amigo')break;const t=String(d.txt||'').slice(0,800).trim(),id=String(d.id||'').slice(0,24);if(!t||!id)break;
      const l=s.conv[de]=s.conv[de]||[];if(l.some(x=>x.id==id))break;l.push({id,de:0,txt:t,t:+d.quando||ag});if(l.length>100)l.splice(0,l.length-100);
      if(!(ver==de&&aba.n==5&&document.visibilityState=='visible')){NL[de]=(NL[de]||0)+1;gravaNL();avisa(nome+': '+t,de,'msg')}break}
    case 'ficha':{if(!a||a.estado!='amigo')break;const fid=String(d.fid||'').slice(0,40);if(!fid||typeof d.f!='string'||d.f.length>400000)break;
      let f;try{f=JSON.parse(d.f)}catch(e){break}if(!f||typeof f!='object'||!f.f)break;
      const o=s.fichas[de]=s.fichas[de]||{},at=+d.at||ag;if(o[fid]&&(o[fid].at||0)>at)break;const nova=!o[fid]||o[fid].off;o[fid]={f,at,mesas:Array.isArray(d.mesas)?d.mesas.slice(0,20).map(String):[]};verChegou(de,fid,f);
      if(nova)avisa(nome+' deixou você ver a ficha de '+(((f.f||{}).nome||'').trim()||'um personagem')+'.',de,'fichas');break}
    case 'fichaoff':{const fid=String(d.fid||'').slice(0,40),o=s.fichas[de]=s.fichas[de]||{};o[fid]={off:1,at:+d.at||ag};break}
  }
  guarda();render()}

/* ---------- liga a caixa quando a conta entra ---------- */
async function liga(){const k=K(),u=window.Conta&&Conta.user();
  if(!k||!u){if(ligado&&window.Conta&&Conta.social){Conta.social.parar();runner()}ligado='';render();return}
  if(!Conta.synced())return; // espera a 1ª sincronização trazer o código salvo
  const s=So();
  if(ligado==u.uid+'|'+s.cod)return;
  ligado='…';
  try{
    if(!s.cod){for(let i=0;i<5&&!s.cod;i++){const c=novoCod();if(await k.registrar(c))s.cod=c}guarda()}
    else if(!await k.registrar(s.cod)){s.cod='';ligado='';return liga()}
    k.ouvir(s.cod,recebe,e=>{erroCaixa=e&&e.code=='permission-denied'?'A nuvem recusou a caixa de entrada (confira as regras do Firestore).':'Caixa de entrada desligada: '+(e&&e.message||e);ligado='';render()});
    ligado=u.uid+'|'+s.cod;erroCaixa='';await notifVe();runner();
  }catch(e){ligado='';erroCaixa='Não consegui ligar os amigos: '+(e&&e.code=='permission-denied'?'a nuvem recusou o acesso (confira as regras do Firestore).':(e&&e.message||e))}
  render()}
if(window.Conta){Conta.subscribe(()=>setTimeout(liga,0));setTimeout(liga,2500)}

/* ---------- tela ---------- */
const av=n=>`<span class="av">${esc((n||'?').trim().charAt(0).toUpperCase()||'?')}</span>`;
function badge(){const n=amigos().filter(a=>a.estado=='recebido').length+convites().length+Object.values(NL).reduce((s,v)=>s+v,0);["#amb","#amb2"].forEach(q=>{const b=$(q);if(b){b.hidden=!n;b.textContent=n>9?"9+":n}})}
function fichasDe(cod){return Object.entries(So().fichas[cod]||{}).filter(([,v])=>v&&v.f).map(([fid,v])=>({fid,...v}))}
function lista_(){const s=So(),L=amigos(),rec=L.filter(a=>a.estado=='recebido'),env=L.filter(a=>a.estado=='enviado'),am=L.filter(a=>a.estado=='amigo').sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt'));
  const cv=convites();return `${cv.length?`<h3>Convites para o mapa</h3>${cv.map(v=>`<div class="amg">${av(v.nome)}<div class="ami"><b>${esc(v.mn)}</b><small>${esc(v.nome)} chamou você · ${hora(v.at)}</small></div><button class="btn main" data-cvok="${esc(v.c)}">Entrar</button><button class="btn o" data-cvno="${esc(v.c)}">Recusar</button></div>`).join('')}`:''}<div class="caixa"><div class="meucod"><div><label>Seu código de amigo</label><b>${esc(s.cod||'…')}</b></div><button class="btn o" id="amcp"${s.cod?'':' disabled'}>Copiar</button></div>
    <label>Seu nome para os amigos</label><input id="amnome" maxlength="30" value="${esc(s.nome||'')}" placeholder="Aventureiro" ${TX}>
    <label style="margin-top:12px">Adicionar amigo</label><div class="amadd"><input id="amcod" placeholder="Código do amigo (ex.: F7K3QX9)" autocapitalize="characters" autocomplete="off" value="${esc(txt)}"><button class="btn main" id="amadd">Pedir</button></div>
    <p class="nt">Mande o seu código para o amigo e peça o dele. A amizade vale quando um aceita o pedido do outro. O amigo não precisa estar com o app aberto: o pedido fica guardado e chega quando ele abrir (ou como notificação, se ele ligou os avisos).</p>${erroCaixa?`<p class="msg">${esc(erroCaixa)}</p>`:''}</div>
  ${notif=='pedir'?`<div class="caixa am-notif"><b>🔔 Avisos</b><small>Receba pedidos de amizade, mensagens e convites de mesa como notificação${plug('LocalNotifications')?', mesmo com o app fechado (o Android confere a cada 15 minutos, mais ou menos)':' enquanto o app estiver aberto ou em segundo plano'}.</small><button class="btn main" id="amnot">Ligar avisos</button></div>`
    :notif=='negado'?`<p class="nt">🔔 Os avisos estão desligados nas configurações do aparelho/navegador.</p>`
    :notif=='ok'?`<details class="caixa am-notif"><summary><b>🔔 Avisos ligados</b> <small>· escolher quais</small></summary><div class="am-avs">${Object.entries(AV).map(([k,n])=>`<label><input type="checkbox" data-avc="${k}" ${avOn(k)?'checked':''}> ${n}</label>`).join('')}</div><small>${plug('BackgroundRunner')?'Com o app fechado, o Android confere a cada 15 minutos, mais ou menos (alguns celulares economizam bateria e atrasam: deixe o app sem restrição de bateria).':'Com o site fechado não chegam avisos; no aplicativo Android chegam.'}</small></details>`:''}
  ${rec.length?`<h3>Pedidos de amizade</h3>${rec.map(a=>`<div class="amg">${av(a.nome)}<div class="ami"><b>${esc(a.nome)}</b><small>${esc(a.cod)} · quer ser seu amigo</small></div><button class="btn main" data-amok="${a.cod}">Aceitar</button><button class="btn o" data-amno="${a.cod}">Recusar</button></div>`).join('')}`:''}
  <h3>Amigos</h3>${am.length?am.map(a=>{const n=fichasDe(a.cod).length,u=NL[a.cod]||0,l=(So().conv[a.cod]||[]).slice(-1)[0];
    return `<button class="amg amb" data-amv="${a.cod}">${av(a.nome)}<div class="ami"><b>${esc(a.nome)}</b><small>${n?n+' ficha'+(n>1?'s':'')+' para ver':'Nenhuma ficha visível'}${l?' · '+esc((l.de?'Você: ':'')+l.txt).slice(0,60):''}</small></div>${u?`<i class="nl">${u}</i>`:''}<span class="seta">›</span></button>`}).join(''):'<p class="nt">Nenhum amigo ainda.</p>'}
  ${env.length?`<h3>Pedidos enviados</h3>${env.map(a=>`<div class="amg">${av(a.nome)}<div class="ami"><b>${esc(a.nome||a.cod)}</b><small>${esc(a.cod)} · aguardando</small></div><button class="btn o" data-amno="${a.cod}">Cancelar</button></div>`).join('')}`:''}`}
function perfil(cod){const a=So().amigos[cod];if(!a||a.estado!='amigo'){ver=null;return lista_()}
  const fs=fichasDe(cod).sort((x,y)=>(y.at||0)-(x.at||0)),l=So().conv[cod]||[];
  return `<button class="linkbtn voltar" data-amv="">‹ Amigos</button><div class="caixa perfil">${av(a.nome)}<h2>${esc(a.nome)}</h2><small>${esc(cod)}</small></div>
  <h3>Fichas de ${esc(a.nome)}</h3>${fs.length?fs.map(x=>{const f=x.f,nm=((f.f||{}).nome||'').trim()||'Personagem sem nome',cl=(f.cls||[]).filter(c=>c.n).map(c=>(c.n=='Outra'?(c.o||'Outra'):c.n)+' '+(Math.floor(+c.l||0)||'')).join(' / '),det=[cl,(f.f||{}).raca].filter(Boolean).join(' · ');
    return `<button class="amg amb" data-amf="${cod},${esc(x.fid)}"><span class="av fx">${f.foto?`<img src="${esc(f.foto)}" alt="">`:f.f&&f.f.mana&&f.f.mana!='Sem Mana'?gi(f.f.mana):esc(nm[0])}</span><div class="ami"><b>${esc(nm)}</b><small>${esc(det||'Ficha')} · atualizada ${hora(x.at)}</small></div><span class="seta">Ver ›</span></button>`}).join(''):`<p class="nt">${esc(a.nome)} ainda não deixou nenhuma ficha visível. Na ficha, a opção é “Permitir que amigos visualizem essa ficha”.</p>`}
  <h3>Conversa</h3><div class="chat" id="chat">${l.map(m=>`<div class="bal ${m.de?'eu':'ele'}"><p>${esc(m.txt)}</p><small>${hora(m.t)}${m.de?(m.ok?' ✓':m.err?' · não saiu, toque para tentar de novo':' · enviando…'):''}</small></div>`).join('')||`<p class="nt c">Nenhuma mensagem ainda. Diga oi para ${esc(a.nome)}!</p>`}</div>
  <div class="amadd"><textarea id="amtxt" rows="1" maxlength="800" placeholder="Mensagem para ${esc(a.nome)}" ${TX}></textarea><button class="btn main" id="amenv">Enviar</button></div>
  <button class="btn o rmv${confirmaRm==cod?' cf':''}" data-amrm="${cod}">${confirmaRm==cod?'Toque de novo para desfazer a amizade':'Desfazer amizade'}</button>`}
function render(){badge();const el=$('#am');if(!el||aba.n!=5)return;
  const C_=window.Conta;
  if(!C_||!C_.user()){el.innerHTML=`<div class="caixa"><p>Entre na sua conta para adicionar amigos, trocar mensagens e ver as fichas que eles liberarem.</p><button class="btn main" data-t="4">Entrar na conta</button></div>`;return}
  const foco=document.activeElement&&document.activeElement.id,rascunho=$('#amtxt')?$('#amtxt').value:'';
  el.innerHTML=ver?perfil(ver):lista_();
  if(ver){const c=$('#chat');if(c)c.scrollTop=c.scrollHeight;const t=$('#amtxt');if(t){t.value=rascunho;if(foco=='amtxt')t.focus()}if(NL[ver]){delete NL[ver];gravaNL();badge()}}
  else if(foco&&$('#'+foco)){$('#'+foco).focus()}}
function abrirAmigo(cod){ver=cod||null;confirmaRm=null;if(aba.n!=5)aba(5);else render();scrollTo(0,0)}

document.addEventListener('input',e=>{const t=e.target;
  if(t.id=='amnome'){So().nome=t.value.slice(0,30);So().nomeAt=Date.now();clearTimeout(render.n);render.n=setTimeout(guarda,1200);
    clearTimeout(render.nm);render.nm=setTimeout(()=>{amigos().filter(a=>a.estado=='amigo'||a.estado=='enviado').forEach(a=>envia(a.cod,{t:'nome'}).catch(()=>{}));if(window.Mesa)Mesa.meuNomeMudou()},2500)}
  if(t.id=='amcod')txt=t.value;
  if(t.id=='amtxt'){t.style.height='auto';t.style.height=Math.min(t.scrollHeight,140)+'px'}});
document.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.avc;if(!c)return;const p=avPref();p[c]=e.target.checked;localStorage.setItem('ficha:avisos',JSON.stringify(p));runner();if(c=='lemb'&&window.Mesa)Mesa.lembretes()});
document.addEventListener('keydown',e=>{if(e.target.id=='amtxt'&&e.key=='Enter'&&!e.shiftKey&&!matchMedia('(pointer: coarse)').matches){e.preventDefault();$('#amenv').click()}
  if(e.target.id=='amcod'&&e.key=='Enter'){e.preventDefault();$('#amadd').click()}});
document.addEventListener('click',async e=>{const t=e.target.closest('button,.bal');if(!t)return;const d=t.dataset,s=So();
  if(d.cvok||d.cvno){const c=d.cvok||d.cvno,v=(s.salas||{})[c];if(!v)return;s.salas[c]={off:1,at:Date.now()};guarda();render();if(d.cvok&&window.Mapa)Mapa.entrar(c,v.mn);return}
  if(d.amv!=null){abrirAmigo(d.amv);return}
  if(t.id=='amnot'){notifPede();return}
  if(t.id=='amcp'){try{await copiar(s.cod);tt('Código copiado: '+s.cod)}catch(x){tt('Seu código: '+s.cod)}return}
  if(t.id=='amadd'){const cod=limpaCod($('#amcod').value);
    if(!cod){tt('Escreva o código do amigo.');return}if(cod==s.cod){tt('Esse é o seu código.');return}
    const a=s.amigos[cod];if(a&&a.estado=='amigo'){tt('Vocês já são amigos.');return}
    if(!K()||!s.cod){tt('Aguarde a conta terminar de conectar.');return}
    t.disabled=true;
    try{if(!await K().existe(cod)){tt('Não achei esse código. Confira com o seu amigo.');t.disabled=false;return}
      if(a&&a.estado=='recebido'){a.estado='amigo';a.at=Date.now();await envia(cod,{t:'aceito'});publicaTodas(cod);tt('Agora vocês são amigos.')}
      else{s.amigos[cod]={nome:(a&&a.nome)||cod,estado:'enviado',at:Date.now()};await envia(cod,{t:'pedido'});tt('Pedido enviado. Quando aceitar, vocês viram amigos.')}
      txt='';guarda()}catch(x){tt('Não consegui mandar o pedido: '+(x&&x.code=='permission-denied'?'a nuvem recusou.':'sem conexão?'))}
    render();return}
  if(d.amok){const a=s.amigos[d.amok];if(!a)return;a.estado='amigo';a.at=Date.now();guarda();render();envia(d.amok,{t:'aceito'}).catch(()=>tt('Sem conexão: o aceite sai quando voltar.'));publicaTodas(d.amok);tt('Agora você e '+a.nome+' são amigos.');return}
  if(d.amno){const a=s.amigos[d.amno];if(!a)return;s.amigos[d.amno]={nome:a.nome,estado:'removido',at:Date.now()};guarda();render();envia(d.amno,{t:'remove'}).catch(()=>{});return}
  if(d.amrm){if(confirmaRm!=d.amrm){confirmaRm=d.amrm;render();setTimeout(()=>{if(confirmaRm==d.amrm){confirmaRm=null;render()}},4000);return}
    const a=s.amigos[d.amrm];confirmaRm=null;s.amigos[d.amrm]={nome:a.nome,estado:'removido',at:Date.now()};s.fichas[d.amrm]={};guarda();envia(d.amrm,{t:'remove'}).catch(()=>{});ver=null;render();tt('Amizade desfeita.');return}
  if(d.amf){const i=d.amf.indexOf(','),cod=d.amf.slice(0,i),fid=d.amf.slice(i+1),x=(s.fichas[cod]||{})[fid],a=s.amigos[cod];if(x&&x.f)verFicha(x.f,a?a.nome:'um amigo');return}
  const reenvia=t.classList.contains('bal')&&ver;
  if(t.id=='amenv'||reenvia){const cod=ver,a=s.amigos[cod];if(!a)return;let m;
    if(reenvia){m=(s.conv[cod]||[]).find(x=>x.de&&x.err&&t.querySelector('p').textContent==x.txt);if(!m)return;m.err=0}
    else{const tx=$('#amtxt').value.trim();if(!tx)return;m={id:novoId(),de:1,txt:tx.slice(0,800),t:Date.now()};(s.conv[cod]=s.conv[cod]||[]).push(m);$('#amtxt').value='';$('#amtxt').style.height=''}
    guarda();render();
    try{await envia(cod,{t:'msg',id:m.id,txt:m.txt});m.ok=1}catch(x){m.err=1}
    guarda();render()}
});

/* mensagem vinda de outra parte do app (ex.: diário da campanha): entra na conversa e vai para a caixa do amigo; textos longos em partes */
async function mandaMsg(cod,txt){const s=So();if(!s.amigos||!s.amigos[cod])return false;let ok=true;
  for(let i=0;i<txt.length;i+=780){const m={id:novoId(),de:1,txt:txt.slice(i,i+780),t:Date.now()};(s.conv[cod]=s.conv[cod]||[]).push(m);guarda();try{await envia(cod,{t:'msg',id:m.id,txt:m.txt});m.ok=1}catch(x){m.err=1;ok=false}}
  guarda();return ok}
const listaAmigos=()=>Object.entries((So().amigos)||{}).filter(([,a])=>a.estado=='amigo').map(([cod,a])=>({cod,nome:a.nome||cod}));
window.Amigos={render,mudou,visMudou,visUI,alvos,abrir:abrirAmigo,mandaMsg,lista:listaAmigos,envia,avisa,meuCod:()=>So().cod||'',meuNome,novoId,avOn,plug,
  pedeAvisos:()=>{if(notif=='pedir'&&!localStorage.getItem('ficha:notifpediu'))notifPede()}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&notif!='ok')notifVe().then(()=>{if(notif=='ok')runner()})});
badge();
})();
