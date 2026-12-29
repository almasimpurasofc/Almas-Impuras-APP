/* Efeito mágico dos itens (0.39.0; refeito na 0.47.0, pedido do dono: travava, aparecia em blocos no celular e estava feio).
   Nada é mais calculado na placa de vídeo do aparelho: cada efeito é uma volta de 48 quadros já pronta (itensfx/<id>.webp, feita por
   ferramentas/efeitos_itens), em tons de cinza. Aqui ela ganha a cor uma vez, fora da tela (`PINTA`, num worker), e depois é só copiar o quadro
   da vez, misturado com o seguinte. Duas camadas: atrás e na frente do item; `mini` = as duas juntas, para a lista de escolha.
   Nada roda fora da tela, atrás de uma janela, ao arrastar ou com o aplicativo escondido; em aparelho fraco fica um quadro parado.
   LISTA = id: [nome, número, cor, segunda cor]. Efeito novo: função em ferramentas/efeitos_itens/efeitos.py, `faz.py`, `empacota.py` e uma linha aqui. */
const ItensFx=(()=>{
  const LISTA={chamas:['Chamas',0,'#ff6a14','#ffd25e'],gelo:['Gelo',1,'#8fdcff','#ffffff'],raios:['Raios',2,'#6aa8ff','#e8f6ff'],agua:['Água',3,'#2f9bf0','#b8ecff'],vento:['Vento',4,'#9fe8dc','#ffffff'],
    terra:['Terra',5,'#b98442','#e8c98a'],luz:['Luz',6,'#ffc94a','#fff6d8'],trevas:['Trevas',7,'#8a35f0','#d9a6ff'],criacao:['Criação',8,'#e268d8','#ffd9f6'],almas:['Almas',9,'#46e0c0','#e2fff6'],
    veneno:['Veneno',10,'#7cc62a','#e2ff9a'],sangue:['Sangue',11,'#d3142c','#ff8a8a'],natureza:['Natureza',12,'#58b83a','#d8f08a'],brilho:['Brilho',13,'#ffd977','#ffffff']};
  const Q=48,vivos=document.getElementsByClassName('fxc'),folhas=new Map();let raf=0,ult=0;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mis=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
  // cinco paradas, do escuro ao claro
  function paleta(k,c){if(!c)return FXD[k][1].map(rgb);const m=rgb(c),b=[255,255,255];return[mis([4,2,4],m,.13),mis([8,4,8],m,.55),m,mis(m,b,.55),mis(m,b,.95)]}
  // roda no worker (ou aqui, onde não houver): tom e opacidade viram a folha colorida
  const PINTA=function(im,P,cria){
    const w=im.width,h=im.height,m=w/2,c=cria(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const o=x.getImageData(0,0,w,h).data,L=new Uint32Array(256);
    for(let i=0;i<256;i++){const p=Math.min(i/63.75,3.9999),a=p|0,f=p-a,v=[0,1,2].map(j=>P[a][j]+(P[a+1][j]-P[a][j])*f+.5|0);L[i]=v[0]|v[1]<<8|v[2]<<16}
    const s=cria(m,h),y=s.getContext('2d'),d=y.createImageData(m,h),D=new Uint32Array(d.data.buffer);
    for(let l=0,i=0;l<h;l++)for(let k=0,q=l*w*4;k<m;k++,q+=4){const a=o[q+m*4];D[i++]=(a<5?0:a)<<24|L[o[q]]}
    y.putImageData(d,0,0);return s;
  };
  let wk,pend=new Map(),nw=0;
  function operario(){
    if(wk!==undefined)return wk;wk=null;
    try{
      if(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
        wk=new Worker(URL.createObjectURL(new Blob([`const PINTA=${PINTA};onmessage=async e=>{const {n,b,P}=e.data;try{const i=await createImageBitmap(b),s=PINTA(i,P,(w,h)=>new OffscreenCanvas(w,h)).transferToImageBitmap();i.close();postMessage({n,s},[s])}catch(x){postMessage({n})}}`],{type:'text/javascript'})));
        wk.onmessage=e=>{pend.get(e.data.n)?.(e.data.s);pend.delete(e.data.n)};
        wk.onerror=()=>{wk=null;for(const f of pend.values())f();pend.clear()};
      }
    }catch(e){wk=null}
    return wk;
  }
  async function carrega(k,c,mini){
    const r=await fetch(`itensfx/${k}${mini?'-m':''}.webp`);if(!r.ok)throw 0;const b=await r.blob(),P=paleta(k,c),w=operario();
    if(w){const s=await new Promise(ok=>{const n=++nw;pend.set(n,ok);w.postMessage({n,b,P})});if(s)return s}
    const u=URL.createObjectURL(b),i=new Image;i.src=u;try{await i.decode();return PINTA(i,P,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}))}finally{URL.revokeObjectURL(u)}
  }
  function folha(chave,agora){
    let f=folhas.get(chave);
    if(!f){folhas.set(chave,f={im:null,at:agora});const [k,c,m]=chave.split('|');carrega(k,c,m).then(s=>{f.im=s;acorda()},()=>{f.erro=agora})}
    else if(f.erro!==undefined&&agora-f.erro>15e3)folhas.delete(chave);   // sem internet: tenta de novo depois
    f.at=agora;return f;
  }
  // solta da memória o que não aparece há 25 s
  setInterval(()=>{if(document.hidden)return;const t=performance.now();for(const [k,f] of folhas)if(t-f.at>25e3&&f.im&&!Config?.calmo?.()){f.im.close?.();folhas.delete(k)}},8e3);
  const io=new IntersectionObserver(L=>{for(const e of L)e.target._v=e.isIntersecting;acorda()});
  const arrasta=()=>document.documentElement.classList.contains('arrastando');
  function quadro(agora){
    raf=0;if(!vivos.length||document.hidden)return;
    if(agora-ult<30){raf=requestAnimationFrame(quadro);return}ult=agora;
    const parado=window.Config?.calmo?.(),jan=document.getElementById('modal'),ar=arrasta();let anda=false;
    for(const c of vivos){
      if(!c._o){c._o=1;c._v=true;io.observe(c);c._d=[...(c.parentNode?.dataset.ico||'')].reduce((a,x)=>a*7+x.charCodeAt(0)&1023,0)*61}   // itens diferentes não andam juntos
      const k=c.dataset.fx,m=c.dataset.cam==='m';if(!c._v||(ar||jan&&!jan.contains(c))&&c._p===k||parado&&c._p===k)continue;
      if(!parado)anda=true;const f=folha(`${k}${k.includes('|')?'':'|'}|${m?1:''}`,agora),im=f.im;if(!im)continue;
      const l=im.width/8,w=c.width,x=c._x||=c.getContext('2d'),q=parado?14:(agora+c._d)/1000*FXD[k.split('|')[0]][0]%Q,a=q|0,p=q-a,y0=c.dataset.cam==='1'?6:0;
      x.globalCompositeOperation='copy';x.globalAlpha=1-p;x.drawImage(im,a%8*l+.5,((a>>3)+y0)*l+.5,l-1,l-1,0,0,w,w);
      if(p>.02){const b=(a+1)%Q;x.globalCompositeOperation='lighter';x.globalAlpha=p;x.drawImage(im,b%8*l+.5,((b>>3)+y0)*l+.5,l-1,l-1,0,0,w,w)}
      c._p=k;
    }
    if(anda&&!ar)raf=requestAnimationFrame(quadro);
  }
  function acorda(){if(!raf)raf=requestAnimationFrame(quadro)}
  // volta a andar quando a janela fecha ou o aplicativo reaparece
  new MutationObserver(acorda).observe(document.body,{childList:true});document.addEventListener('visibilitychange',acorda);
  const certo=f=>!!f&&typeof f==='object'&&Object.hasOwn(LISTA,f.k);
  const cor=f=>/^#[0-9a-f]{6}$/i.test(f.c||'')?f.c:LISTA[f.k][2];
  const tela=(k,n,g)=>`<canvas class="fxc" data-fx="${k}" data-cam="${n}" width="${g}" height="${g}" aria-hidden="true"></canvas>`;
  const camadas=(f,dentro,g=128)=>{acorda();const k=f.k+(cor(f)!==LISTA[f.k][2]?'|'+f.c:'');return tela(k,0,g)+dentro+tela(k,1,g)};
  const mini=k=>{acorda();return tela(k,'m',192)};
  return {LISTA,certo,cor,camadas,mini,acorda};
})();
