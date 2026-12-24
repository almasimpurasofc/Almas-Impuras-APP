import{b}from"./vfx-bordas-CDVRz8dx.js";const d={Fogo:[0,"#d8301a","#ffd25a"],Água:[1,"#2f9bff","#bff0ff"],Terra:[2,"#b07a3c","#e8c890"],Ar:[3,"#9fe8e0","#ffffff"],Eletricidade:[4,"#8f7bff","#e6e0ff"],Luz:[5,"#ffd76a","#fffbe6"],Trevas:[6,"#6a2bb0","#1a0630"],Criação:[7,"#ff8ad8","#e8fff8"]},x=o=>{const a=parseInt(String(o).replace("#",""),16);return[(a>>16&255)/255,(a>>8&255)/255,(a&255)/255]},z=`
uniform float time;
uniform vec2 size;
uniform float el1;      // elemento principal (0..7)
uniform float el2;      // segundo elemento (-1 = nenhum)
uniform vec3 a1;        // cor principal do 1º
uniform vec3 b1;        // brilho do 1º
uniform vec3 a2;
uniform vec3 b2;
uniform float rin;      // raio do token / meia largura do efeito (0..1)
uniform float inten;    // intensidade (0..2)
uniform float vel;      // velocidade (0..3)
uniform float opac;     // opacidade (0..1)
uniform float qual;     // 1 = alta, 0 = equilibrado
uniform float ativ;     // ativação: 0 → 1 ao ligar, 1 → 0 ao encerrar

${b}
// Os índices de Luz, Trevas e Criação são específicos do Surto.
vec2 padrao(float el,float a,float u,float t){
  float id=el>6.5?13.:el>5.5?5.:el>4.5?6.:el;
  vec2 desenho=desenhoBorda(id,a/6.2831853+.5,u*.83,qual>.5?13.:9.,t);
  float filamento=faixa(u-.18-.052*sin(5.*a-2.*t),.051);
  return vec2(desenho.x*.84+desenho.y*.86+.34*filamento,desenho.y+.29*filamento);
}
half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;          // -1..1, centro do token
  float r = length(p);
  if (r > 1.0 || r < rin * 0.9) return half4(0);
  float t = time * vel, a = atan(p.y, p.x);
  float u = clamp((r - rin) / max(0.001, 1.0 - rin), 0.0, 1.0);
  /* ativação: a aura nasce da borda e se espalha; ao encerrar, recolhe */
  float lim = mix(0.0, 1.0, ativ);
  float corte = 1.-smoothstep(lim-.12,lim,u);
  vec2 v1 = padrao(el1, a, u, t);
  vec3 c = mix(a1, b1, clamp(v1.y, 0.0, 1.0));
  float al = clamp(v1.x, 0.0, 1.2);
  if (el2 > -0.5) {                            // dois elementos: se alternam ao redor do token
    vec2 v2 = padrao(el2, a, u, t + 11.0);
    float m = smoothstep(-0.35, 0.35, sin(a * 2.0 + t * 0.6));
    c = mix(c, mix(a2, b2, clamp(v2.y, 0.0, 1.0)), m);
    al = mix(al, clamp(v2.x, 0.0, 1.2), m);
  }
  /* anel de runas na borda do token */
  float rr = abs(u - 0.08);
  float runa = faixa(rr,.02) * step(0.55, fract((a / 6.2831853 + t * 0.05) * 24.0)) * 0.35;
  float brilho = faixa(u,.2) * 0.25;   // luz junto da moldura
  float fora = (1.-smoothstep(.75,1.,r));            // some antes da borda do efeito
  float A = clamp((al * inten + runa + brilho) * fora * corte * opac, 0.0, 1.0);
  if (ativ < 0.999) A += faixa(u-lim,.06) * (1.0 - ativ) * opac * 0.8 * step(0.001, ativ);
  vec3 col = mix(c, b1, runa * 0.7);
  return half4(col * A, A);
}
`;function S(o,a,l,e,c,p){const n={...A(),...c.aura||{}};if(!n.on||!l.surto)return;const m=(l.surto.el&&l.surto.el.length?l.surto.el:l.mana||[]).filter(r=>d[r]).slice(0,2);if(!m.length)return;const[i,f]=m.map(r=>d[r]),u=e.r*(1+n.alc);if(c.qual==="desempenho"){const r=p(e.r*1.01,e.r*(1+n.alc*.35),0,360,72).map(t=>t.length>1?[t[0],t[1]+e.cx,t[2]+e.cy]:t);o.push({tok:a.id,x:0,y:0,id:`${a.id}:aurap`,tipo:"forma",cmd:r,cor:i[1],borda:(f||i)[2],bw:Math.max(1,e.r*.02),opac:.35*n.opac,z:0});return}const s=r=>{const[t,v,h]=x(r);return{x:t,y:v,z:h}};o.push({tok:a.id,x:e.cx-u,y:e.cy-u,id:`${a.id}:aura`,tipo:"aura",w:2*u,z:0,uni:[["el1",i[0]],["el2",f?f[0]:-1],["a1",s(i[1])],["b1",s(i[2])],["a2",s((f||i)[1])],["b2",s((f||i)[2])],["rin",e.r/u],["inten",n.inten],["vel",n.vel],["opac",n.opac],["qual",c.qual==="alta"?1:0],["ativ",1]].map(([r,t])=>({name:r,value:t}))})}const A=()=>({on:!0,inten:1,vel:1,alc:.6,opac:.9}),k=(o,a,l)=>({surto:{el:(a&&a.length?a:o.mana||[]).slice(0,2),r:l||0,t0:Date.now()}}),q=()=>({surto:null});function R(o){if(!o.surto||!(o.surto.r>0))return{surto:o.surto,fim:!1};const a=o.surto.r-1;return a<=0?{surto:null,fim:!0}:{surto:{...o.surto,r:a},fim:!1}}export{d as A,z as a,A as b,x as h,k as l,S as p,R as r,q as t};
