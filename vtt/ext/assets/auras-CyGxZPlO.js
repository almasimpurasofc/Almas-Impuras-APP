import{b as S}from"./vfx-bordas-CDVRz8dx.js";import{I as g}from"./comum-YeN62zTA.js";const i=g+"/aura",u={fogo:["Fogo","el",0,"#c2310f","#ff8a2a","#ffe08a"],agua:["Água","el",1,"#1f6fd0","#53b8ff","#d4f4ff"],terra:["Terra","el",2,"#7a5426","#c08a48","#f0d6a0"],ar:["Ar","el",3,"#6fbfb8","#b8f4ec","#ffffff"],raio:["Raio","el",4,"#4b3bd6","#8f80ff","#f2eeff"],trevas:["Trevas","el",5,"#2a0a46","#7a2fd0","#d6a8ff"],luz:["Luz","el",6,"#c99a26","#ffd76a","#fffbe6"],gelo:["Gelo","el",7,"#5fa6d6","#bfe6ff","#ffffff"],cura:["Cura","outro",8,"#1f9a4a","#5fe08a","#e6ffe8"],veneno:["Veneno","outro",9,"#4f8a12","#a6e02a","#e8ff9a"],escudo:["Escudo arcano","outro",10,"#1e4fb0","#5fa0ff","#e0f0ff"],furia:["Fúria","outro",11,"#7a0a14","#e0263a","#ffb0a0"],silencio:["Silêncio","outro",12,"#4a4a56","#9a9aa8","#f0f0f6"]},E=[["el","Elementos"],["outro","Outros efeitos"]],F=[["circulo","Círculo"],["quadrado","Quadrado"]],w=[1,2,3,4],d=30;function I(r){const a=r&&r.metadata&&r.metadata[i];if(!a||!Object.hasOwn(u,a.e))return null;const o=Number(a.n);return!Number.isFinite(o)||o<=0?null:{e:a.e,f:a.f==="quadrado"?"quadrado":"circulo",n:Math.min(d,Math.round(o*2)/2)}}const N=(r,a,o,e)=>({e:r,f:a==="quadrado"?"quadrado":"circulo",n:Math.min(d,Math.max(.5,Math.round(o*2)/2)),por:e||"",at:Date.now()}),c=r=>{const a=parseInt(r.slice(1),16);return{x:(a>>16&255)/255,y:(a>>8&255)/255,z:(a&255)/255}};function D(r,a,o,e,f,m=!0){const n=e.f==="quadrado",l=n?(o.n/2+e.n)*f:a.r+e.n*f,p=n?(o.x+o.n/2)*f:a.cx,b=n?(o.y+o.n/2)*f:a.cy,v=.35*f,t=l+v,x=2*t,[,,h,q,A,y]=u[e.e],s={id:i+":"+r,tok:r,x:p-t,y:b-t,w:x,e:e.e};return m&&(s.uni=[["forma",n?1:0],["estilo",h],["borda",l/t],["cel",f/t],["rin",Math.min(.95,a.r/t)],["cor1",c(q)],["cor2",c(A)],["cor3",c(y)]].map(([M,O])=>({name:M,value:O}))),s}const z=`
uniform float time;
uniform vec2 size;
uniform float forma;
uniform float estilo;
uniform float borda;
uniform float cel;
uniform float rin;
uniform vec3 cor1;
uniform vec3 cor2;
uniform vec3 cor3;

${S}
vec4 aura(vec2 coord){
  vec2 p=coord/size*2.-1.;
  float r=length(p);
  float d=forma>.5?max(abs(p.x),abs(p.y)):r;
  float e=(borda-d)/cel;
  if(e<-.23)return vec4(0.);
  float livre=smoothstep(rin*.9,rin*1.04,r);
  float preenchimento=(.115+.086*smoothstep(.5,1.,d/borda))*step(0.,e);
  if(e>.89)return vec4(cor1,1.)*preenchimento;
  // O quadrado tem quatro lados de mesmo comprimento. Não distorcer
  // o padrão perto das quinas com a coordenada angular do círculo.
  float volta;
  if(forma>.5){
    vec2 q=p/max(.00001,d);
    volta=abs(q.x)>abs(q.y)?(q.x>0.?q.y:4.-q.y):(q.y>0.?2.-q.x:6.+q.x);
    volta=fract(volta*.125);
  }else volta=.5+atan(p.y,p.x+.000001)/6.2831853;
  float per=(forma>.5?8.:6.2831853)*borda/cel;
  vec2 fx=desenhoBorda(estilo,volta,e,per,time)*livre*smoothstep(-.12,.055,e);
  float pulso=.84+.16*cos(12.56637*volta-time*2.);
  float w=clamp(3.2/(cel*size.x),.016,.075);
  float linha=faixa(e,w)*.88;
  float luz=faixa(e,.19)*.27*pulso;
  float tinta=fx.x*.66+luz;
  float branco=fx.y*.8+linha;
  float A=preenchimento+tinta+branco;
  vec3 rgb=(cor1*preenchimento+cor2*tinta+mix(cor2,cor3,.82)*branco);
  float alpha=min(A,.95);
  return vec4(rgb*(alpha/max(.001,A)),alpha);
}
`,G=z+`
half4 main(float2 coord) { return half4(aura(coord)); }
`;export{G as A,z as C,u as E,F,E as G,d as M,I as a,w as b,i as c,N as n,D as p};
