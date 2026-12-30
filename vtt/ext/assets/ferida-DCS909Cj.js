import{e as g,a as w,T as M,c as S}from"./habilidades-46Xg6bQF.js";import{u as O,aa as q}from"./comum-4IFRmCPr.js";import{j as R}from"./app-ficha-BofBpEgR.js";import{c as y}from"./rolar-BcvCwLHP.js";import{C as u}from"./obr-sdk-BmoeR2Ll.js";import{A as I,p as j,h as L}from"./aura-CbwfGstg.js";import{b as D,m as V}from"./regua-aJZdidc-.js";const $=6,N=()=>{try{return JSON.parse(localStorage.getItem("ai-obr:efxpre"))||[]}catch{return[]}};function P(a,t,r=N()){const o=String(t),s=o.slice(2),i=(e,d,p,c,l)=>({k:o,n:e,ic:l,el:d||"",cor:S(d,a.mana)[0],attr:p,v:c});if(o.startsWith("n:")){const e=g(s);return e&&O(a,e.n)?i(e.n,e.el,"data-efn",e.n):null}if(o.startsWith("t:")){const e=[...w,...M].find(d=>d.id===s);return e?i(e.n,"","data-eft",e.id,y({k:e.id},a.mana)):null}const n=o.startsWith("a:")?a.app?.efc:o.startsWith("p:")?r:null,f=Array.isArray(n)&&R(n.find(e=>e?.id===s));return f?i(f.n,f.el,o[0]==="a"?"data-efa":"data-efp",f.id,y(f,a.mana)):null}const T=(a,t)=>(Array.isArray(a?.rap)?a.rap:[]).slice(0,$).map(r=>P(a,r,t)).filter(Boolean),_=a=>!(a.rap||[]).length&&!!a.app&&!a.app.monstro&&!!((a.app.mag||[]).length||(a.app.efc||[]).length),aa=a=>_(a)?-1:Math.ceil(T(a).length/2),C="Duplicatas de Sombra",G="Sombra Guia",A=a=>a?.n===C?Math.max(0,Math.min(2,Number.isInteger(a.duplicatas)?a.duplicatas:2)):0,oa=a=>{const t=a?.efx?.find(r=>A(r)>0);return t?{id:t.id,duplicatas:A(t)}:null};function ta(a,t){const r=a.efx?.find(s=>s.id===t),o=A(r);if(o)return{efx:o===1?a.efx.filter(s=>s!==r):a.efx.map(s=>s===r?{...s,duplicatas:o-1}:s)}}function ea(a,t,r){const o=a.efx?.find(i=>i.id===t&&i.n===G);if(!o?.alvos?.includes(r))return;const s=o.alvos.filter(i=>i!==r);return{efx:s.length?a.efx.map(i=>i===o?{...i,alvos:s}:i):a.efx.filter(i=>i!==o)}}const W=["Asas negras","Asas de luz",...Object.keys(I),"Só altitude"],F=a=>a.asasR>0?"Asas negras":W.includes(a.vooEstilo)?a.vooEstilo:"Ar",ra=`
uniform vec2 size;
uniform float time;
uniform float luz;
half4 main(float2 coord){
  vec2 p=coord/size*2.0-1.0;
  p.x=abs(p.x);
  if(p.x<0.29 || p.y>0.38 || p.y< -0.94 || length(p)<0.44) return half4(0);
  float batida=sin(time*3.6-p.x*1.5);
  p.y-=batida*(p.x-0.30)*0.35;
  vec3 base=mix(vec3(0.034,0.017,0.072),vec3(0.91,0.57,0.12),luz);
  vec3 brilho=mix(vec3(0.56,0.42,0.86),vec3(1.0,1.0,0.94),luz);
  vec3 cor=vec3(0.0);
  float alfa=0.0;
  for(int j=0;j<14;j++){
    float curta=step(7.0,float(j));
    float k=mod(float(j),7.0)/6.0;
    vec2 raiz=vec2(0.30+0.23*k,-0.075-0.30*k);
    vec2 ponta=vec2(0.53+0.43*k,0.16-0.83*k+0.07*sin(3.14*k));
    ponta=mix(ponta,raiz+vec2(0.21,0.06-0.20*k),curta);
    vec2 d=ponta-raiz;
    float u=dot(p-raiz,d)/dot(d,d);
    if(u<0.0 || u>1.0)continue;
    float v=dot(p-raiz,vec2(-d.y,d.x))/length(d)+0.043*sin(u*3.14159);
    float w=(0.098-0.025*curta)*(1.0-u*u)*(0.55+0.60*sin(u*2.80));
    float borda=abs(v)-w;
    float a=1.0-smoothstep(-0.005,0.005,borda);
    float fio=1.0-smoothstep(0.0,0.006,abs(v));
    float reflexo=0.10+0.12*k+0.09*curta+0.45*fio+0.43*smoothstep(-0.022,0.0,borda);
    reflexo+=luz*(0.45+0.14*sin(time*3.6+u*4.0));
    cor=mix(cor,mix(base,brilho,min(1.0,reflexo)),a);
    alfa=max(alfa,a);
  }
  return half4(cor*alfa,alfa);
}`;function sa(a,t,r,o,s,i){const n=D(r);if(!n&&!r.vooAtivo&&!(r.asasR>0))return;const f=F(r),e=o.r,d=V(n),p={tok:t.id,x:o.cx,y:o.cy},c=-.6*e,l=.235*e,x=l*(.57*d.length+.7),m=.16*e,v=x/2,b=[[-v,c],[-v+m*.6,c-m],[v-m*.6,c-m],[v,c],[v-m*.6,c+m],[-v+m*.6,c+m]].map(([h,k],E)=>[E?u.LINE:u.MOVE,h,k]).concat([[u.CLOSE]]);if(n&&a.push({...p,id:t.id+":voo:placa",tipo:"forma",cmd:b,cor:"#180d23",borda:"#ffe3a1",bw:e*.017,opac:.93,z:8},{...p,id:t.id+":voo:altura",tipo:"texto",txt:d,fs:l,w:x,lado:"c",px:0,py:c,cor:"#fff3c7",z:9}),!(s.qual==="desempenho"||r.ocultarAsas||f==="Só altitude"))if(f.startsWith("Asas")){const h=2.18*e;a.push({tok:t.id,id:t.id+":voo:asas",tipo:"aura",sksl:"asas",w:h*2,x:o.cx-h,y:o.cy-h,z:0,uni:[{name:"luz",value:f==="Asas de luz"?1:0}]})}else{const h=[];j(h,t,{surto:{el:[f]}},o,{...s,aura:{on:!0,alc:.74,opac:.82,vel:1.2}},i);for(const k of h)a.push({...k,id:t.id+":voo:mana"})}}const z=[{id:"agarrao",n:"Agarrão",cor:"#c9c1b2",continuo:!0,d:"Correntes ligando os dois enquanto durar."},{id:"concentracao",n:"Concentração",cor:"#6fe0ff",continuo:!0,d:"Vínculo mágico enquanto durar."}],ia=a=>z.find(t=>t.id===a)||z[0],ca=`
uniform float time;
uniform vec2 size;
uniform float rin;     // raio do token / meia largura do efeito
uniform float opac;
uniform float qual;    // 1 = alta (com detalhes)
uniform vec3 cor;      // vermelho do sangue

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.1 + 5.3; a *= 0.5; } return v; }
/* corte (arranhão): segmento curvo afinando nas pontas */
float corte(vec2 q, vec2 a, vec2 b, float w) {
  vec2 pa = q - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float lw = w * sin(h * 3.14159) + 0.0005;
  return smoothstep(lw, lw * 0.3, length(pa - ba * h));
}
/* mancha de sangue com respingos em volta */
float mancha(vec2 q, vec2 c, float r, float sd) {
  float e = length(q - c) / r + (fbm((q - c) * 7.0 + sd) - 0.5) * 0.9;
  float m = smoothstep(1.0, 0.85, e);
  for (int k = 0; k < 4; k++) {
    float fk = float(k), an = h1(sd + fk) * 6.2832, dd = r * (1.3 + h1(sd + fk + 9.0) * 0.9);
    m = max(m, smoothstep(r * 0.22, r * 0.12, length(q - c - vec2(cos(an), sin(an)) * dd)));
  }
  return m;
}

half4 main(float2 coord) {
  vec2 p = (coord / size) * 2.0 - 1.0;
  vec2 q = p / rin;                              // 1 = borda do token
  float d = length(q);
  vec2 dir = q / max(d, 0.001);
  float dentro = 1.0 - smoothstep(0.985, 1.0, d);
  float borda = fbm(dir * 2.4 + vec2(time * 0.15, 0.0)) * 0.22;
  float a = 0.0, esc = 0.0;
  vec3 c = cor;

    /* morrendo: token escurecido, batida do coração cada vez mais fraca, alma subindo e aro por fora */
    float per = 1.6, tt = fract(time / per);
    float b = exp(-pow((tt - 0.08) / 0.045, 2.0)) + 0.65 * exp(-pow((tt - 0.26) / 0.05, 2.0));
    esc = 0.5 + 0.12 * b;
    a = smoothstep(0.3 + borda, 1.02, d) * (0.45 + 0.4 * b);
    c = cor * 0.75;
    float alma = 0.0;
    if (qual > 0.5) {
      for (int k = 0; k < 5; k++) {
        float fk = float(k), vida = fract(time * 0.12 + h1(fk));
        float x = (h1(fk + 3.0) - 0.5) * 1.1 + sin(vida * 6.0 + fk) * 0.12;
        float y = 0.6 - vida * 1.9;
        vec2 e = (q - vec2(x, y)) * vec2(1.0, 0.45);
        float fio = smoothstep(0.03, 0.0, abs(q.x - x - sin(q.y * 8.0 + time) * 0.03)) * smoothstep(y - 0.02, y + 0.35, q.y) * smoothstep(y + 0.6, y + 0.3, q.y);
        alma += (smoothstep(0.11, 0.0, length(e)) + fio * 0.5) * sin(vida * 3.14159) * 0.45;
      }
      a = max(a, mancha(q, vec2(0.15, 0.55), 0.2, 11.0) * 0.65);
    }
    /* aro por fora do token */
    float aro = exp(-pow((d - 1.04 - 0.05 * b) / (0.035 + 0.04 * b), 2.0)) * (0.55 + 0.45 * b) * 1.4;
    float fora = exp(-pow(max(0.0, d - 1.0) / (0.08 + 0.14 * b), 2.0)) * step(1.0, d) * 0.45 * b;
    float o = min(1.0, max(aro, fora)) * opac;
    vec3 ca = mix(cor, vec3(1.0, 0.45, 0.45), aro * 0.5);
    if (d >= 1.0) return half4(half3(ca * o), half(o));
    /* a alma: branca azulada, por cima de tudo */
    float al = alma * dentro * opac;
    a *= dentro * opac; esc *= dentro * opac;
    float A = a + esc * (1.0 - a);
    vec3 col = c * a;
    col = col * (1.0 - al) + vec3(0.85, 0.9, 1.0) * al;
    A = A * (1.0 - al) + al;
    return half4(half3(col), half(A));
}
`,U=()=>({s:0,f:0});function na(a,t,r,o,s){if(!q(r))return;const i={...U(),...r.morte||{}},n=o.r,f=n*.085*(s.texto||1),e=f*2.5,d=n*.42,p={tok:t.id,x:o.cx,y:o.cy},c=(l,x,m)=>Array.from({length:20},(v,b)=>[b?u.LINE:u.MOVE,x+l*Math.cos(b*Math.PI/10),m+l*Math.sin(b*Math.PI/10)]).concat([[u.CLOSE]]);a.push({...p,id:`${t.id}:mt:f`,tipo:"forma",cmd:B(-e*3.3,d-f*1.6,e*6.6,f*3.2),cor:"#0c0608",borda:"#d8b25a",bw:Math.max(1,n*.012),opac:.8,z:5});for(let l=0;l<3;l++){const x=-e*(2.9-l),m=e*(.9+l);a.push({...p,id:`${t.id}:mt:s${l}`,tipo:"forma",cmd:c(f,x,d),cor:l<i.s?"#3fcf6e":"#1a2a1e",borda:"#3fcf6e",bw:Math.max(1,n*.012),opac:.95,z:6}),a.push({...p,id:`${t.id}:mt:f${l}`,tipo:"forma",cmd:c(f,m,d),cor:l<i.f?"#e0303f":"#2a1216",borda:"#e0303f",bw:Math.max(1,n*.012),opac:.95,z:6})}(i.f>=3||i.s>=3)&&a.push({...p,id:`${t.id}:mt:n`,tipo:"texto",txt:i.f>=3?"MORTO":"ESTÁVEL",w:n*1.6*(s.texto||1),fs:n*.15*(s.texto||1),lado:"c",px:0,py:d-f*3.4,cor:i.f>=3?"#ff6a76":"#7af0a0",z:6})}const B=(a,t,r,o)=>[[u.MOVE,a,t],[u.LINE,a+r,t],[u.LINE,a+r,t+o],[u.LINE,a,t+o],[u.CLOSE]];function fa(a,t,r,o,s,i){if(s.ferida===!1||!q(r))return;if(s.qual==="desempenho"){const p=i(o.r*.92,o.r*1.06,0,360,72).map(c=>c.length>1?[c[0],c[1]+o.cx,c[2]+o.cy]:c);a.push({tok:t.id,x:0,y:0,id:`${t.id}:ferp`,tipo:"forma",cmd:p,cor:"#a3121f",borda:"#a3121f",bw:0,opac:.6,z:0});return}const n=o.r*1.3,[f,e,d]=L("#b0101e");a.push({tok:t.id,x:o.cx-n,y:o.cy-n,id:`${t.id}:ferida`,tipo:"aura",sksl:"ferida",w:2*n,z:0,uni:[["rin",o.r/n],["opac",1],["qual",s.qual==="alta"?1:0],["cor",{x:f,y:e,z:d}]].map(([p,c])=>({name:p,value:c}))})}export{ra as A,C as D,ca as F,G,$ as M,ia as a,na as b,sa as c,F as d,W as e,oa as f,_ as g,U as h,P as i,ta as j,ea as k,aa as l,fa as p,A as q,T as r};
