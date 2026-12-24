import{e as q,a as E,T as w,c as M}from"./habilidades-DCrUMZVz.js";import{o as g,a5 as A}from"./comum-CGP63EWG.js";import{j as S}from"./app-ficha-BvB7YLr5.js";import{C as u}from"./obr-sdk-BmoeR2Ll.js";import{A as O,p as R,h as j}from"./aura-CbwfGstg.js";import{b as I,m as L}from"./regua-KA81oetd.js";const V=6,$=()=>{try{return JSON.parse(localStorage.getItem("ai-obr:efxpre"))||[]}catch{return[]}};function N(a,t,i=$()){const o=String(t),n=o.slice(2),f=(e,l,p,r)=>({k:o,n:e,el:l||"",cor:M(l,a.mana)[0],attr:p,v:r});if(o.startsWith("n:")){const e=q(n);return e&&g(a,e.n)?f(e.n,e.el,"data-efn",e.n):null}if(o.startsWith("t:")){const e=[...E,...w].find(l=>l.id===n);return e?f(e.n,"","data-eft",e.id):null}const c=o.startsWith("a:")?a.app?.efc:o.startsWith("p:")?i:null,s=Array.isArray(c)&&S(c.find(e=>e?.id===n));return s?f(s.n,s.el,o[0]==="a"?"data-efa":"data-efp",s.id):null}const P=(a,t)=>(Array.isArray(a?.rap)?a.rap:[]).slice(0,V).map(i=>N(a,i,t)).filter(Boolean),T=a=>!(a.rap||[]).length&&!!a.app&&!a.app.monstro&&!!((a.app.mag||[]).length||(a.app.efc||[]).length),X=a=>T(a)?-1:Math.ceil(P(a).length/2),_=["Asas negras","Asas de luz",...Object.keys(O),"Só altitude"],D=a=>a.asasR>0?"Asas negras":_.includes(a.vooEstilo)?a.vooEstilo:"Ar",H=`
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
}`;function Q(a,t,i,o,n,f){const c=I(i);if(!c&&!i.vooAtivo&&!(i.asasR>0))return;const s=D(i),e=o.r,l=L(c),p={tok:t.id,x:o.cx,y:o.cy},r=-.6*e,d=.235*e,x=d*(.57*l.length+.7),m=.16*e,v=x/2,b=[[-v,r],[-v+m*.6,r-m],[v-m*.6,r-m],[v,r],[v-m*.6,r+m],[-v+m*.6,r+m]].map(([h,k],z)=>[z?u.LINE:u.MOVE,h,k]).concat([[u.CLOSE]]);if(c&&a.push({...p,id:t.id+":voo:placa",tipo:"forma",cmd:b,cor:"#180d23",borda:"#ffe3a1",bw:e*.017,opac:.93,z:8},{...p,id:t.id+":voo:altura",tipo:"texto",txt:l,fs:d,w:x,lado:"c",px:0,py:r,cor:"#fff3c7",z:9}),!(n.qual==="desempenho"||i.ocultarAsas||s==="Só altitude"))if(s.startsWith("Asas")){const h=2.18*e;a.push({tok:t.id,id:t.id+":voo:asas",tipo:"aura",sksl:"asas",w:h*2,x:o.cx-h,y:o.cy-h,z:0,uni:[{name:"luz",value:s==="Asas de luz"?1:0}]})}else{const h=[];R(h,t,{surto:{el:[s]}},o,{...n,aura:{on:!0,alc:.74,opac:.82,vel:1.2}},f);for(const k of h)a.push({...k,id:t.id+":voo:mana"})}}const y=[{id:"agarrao",n:"Agarrão",cor:"#c9c1b2",continuo:!0,d:"Correntes ligando os dois enquanto durar."},{id:"concentracao",n:"Concentração",cor:"#6fe0ff",continuo:!0,d:"Vínculo mágico enquanto durar."}],Y=a=>y.find(t=>t.id===a)||y[0],Z=`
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
`,W=()=>({s:0,f:0});function aa(a,t,i,o,n){if(!A(i))return;const f={...W(),...i.morte||{}},c=o.r,s=c*.085*(n.texto||1),e=s*2.5,l=c*.42,p={tok:t.id,x:o.cx,y:o.cy},r=(d,x,m)=>Array.from({length:20},(v,b)=>[b?u.LINE:u.MOVE,x+d*Math.cos(b*Math.PI/10),m+d*Math.sin(b*Math.PI/10)]).concat([[u.CLOSE]]);a.push({...p,id:`${t.id}:mt:f`,tipo:"forma",cmd:C(-e*3.3,l-s*1.6,e*6.6,s*3.2),cor:"#0c0608",borda:"#d8b25a",bw:Math.max(1,c*.012),opac:.8,z:5});for(let d=0;d<3;d++){const x=-e*(2.9-d),m=e*(.9+d);a.push({...p,id:`${t.id}:mt:s${d}`,tipo:"forma",cmd:r(s,x,l),cor:d<f.s?"#3fcf6e":"#1a2a1e",borda:"#3fcf6e",bw:Math.max(1,c*.012),opac:.95,z:6}),a.push({...p,id:`${t.id}:mt:f${d}`,tipo:"forma",cmd:r(s,m,l),cor:d<f.f?"#e0303f":"#2a1216",borda:"#e0303f",bw:Math.max(1,c*.012),opac:.95,z:6})}(f.f>=3||f.s>=3)&&a.push({...p,id:`${t.id}:mt:n`,tipo:"texto",txt:f.f>=3?"MORTO":"ESTÁVEL",w:c*1.6*(n.texto||1),fs:c*.15*(n.texto||1),lado:"c",px:0,py:l-s*3.4,cor:f.f>=3?"#ff6a76":"#7af0a0",z:6})}const C=(a,t,i,o)=>[[u.MOVE,a,t],[u.LINE,a+i,t],[u.LINE,a+i,t+o],[u.LINE,a,t+o],[u.CLOSE]];function oa(a,t,i,o,n,f){if(n.ferida===!1||!A(i))return;if(n.qual==="desempenho"){const p=f(o.r*.92,o.r*1.06,0,360,72).map(r=>r.length>1?[r[0],r[1]+o.cx,r[2]+o.cy]:r);a.push({tok:t.id,x:0,y:0,id:`${t.id}:ferp`,tipo:"forma",cmd:p,cor:"#a3121f",borda:"#a3121f",bw:0,opac:.6,z:0});return}const c=o.r*1.3,[s,e,l]=j("#b0101e");a.push({tok:t.id,x:o.cx-c,y:o.cy-c,id:`${t.id}:ferida`,tipo:"aura",sksl:"ferida",w:2*c,z:0,uni:[["rin",o.r/c],["opac",1],["qual",n.qual==="alta"?1:0],["cor",{x:s,y:e,z:l}]].map(([p,r])=>({name:p,value:r}))})}export{H as A,Z as F,V as M,Y as a,aa as b,Q as c,D as d,_ as e,T as f,W as g,N as i,X as l,oa as p,P as r};
