import{N as X}from"./comum-CAo9qxTB.js";const J="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",Q=`precision highp float;
uniform vec2 o;uniform float s,h,ag,t;uniform vec3 u,ca,cb;uniform vec3 b[6];
float onda(vec3 p){return ag*(.055*sin(p.x*5.+t*7.)+.035*sin(p.z*6.-t*8.3+1.)+.022*sin(p.x*11.-t*12.+p.z*4.));}
void main(){
vec2 q=(gl_FragCoord.xy-o)/s*2.-1.;float r=length(q),px=2./s;
float mask=1.-smoothstep(1.-px*2.,1.,r);if(mask<=0.){gl_FragColor=vec4(0.);return;}
float z=sqrt(max(0.,1.-r*r));
/* vidro vazio: escurece um pouco o que está atrás e deixa a foto passar */
vec3 cor=vec3(.050,.024,.032)*(.7+.5*q.y);float al=.40+.42*smoothstep(.55,1.,r);
/* o líquido fica numa cavidade menor, com a espessura do vidro em volta */
vec2 c=q/.925;float rc=length(c);
if(rc<1.){
  float zc=sqrt(1.-rc*rc),apx=px*1.6,borda=1.-smoothstep(1.-px*3.,1.,rc);
  vec3 F=vec3(c,zc),B=vec3(c,-zc);
  float df=dot(F,u)-h-onda(F),dt=dot(B,u)-h-onda(B);
  float frente=1.-smoothstep(-apx,apx,df),fundo=1.-smoothstep(-apx,apx,dt);
  /* face de cima do líquido, vista por dentro do vidro */
  float zs=clamp((h-dot(c,u.xy))/max(u.z,.05),-zc,zc);vec3 S=vec3(c,zs);
  float br=.5+.5*sin(S.x*9.+S.z*7.+t*3.);
  vec3 topo=mix(ca*.62,ca*1.12+.10,smoothstep(-.8,.9,S.z*-.6+S.x*-.5))+ag*br*.10;
  float a1=fundo*(1.-frente)*borda;cor=mix(cor,topo,a1*.92);al=mix(al,1.,a1*.90);
  /* corpo do líquido: mais claro perto da superfície e onde a luz se junta no fundo */
  float prof=clamp((h-dot(F,u))/1.5,0.,1.);
  vec3 liq=mix(ca,cb,pow(prof,.50));
  float veio=sin(c.x*4.+sin(c.y*5.+t*.7)*1.3+t*.5)*sin(c.y*4.6-t*.6+c.x*2.);
  liq*=1.+.10*veio;
  liq*=.62+.50*zc;
  liq+=ca*.55*exp(-dot(c-vec2(.34,-.60),c-vec2(.34,-.60))*7.);
  for(int i=0;i<6;i++){float rb=b[i].z;if(rb>0.){float d=length(c-b[i].xy)/rb;
    liq+=(ca*.6+.25)*(smoothstep(.62,.92,d)*(1.-smoothstep(.92,1.08,d))*.8+(1.-smoothstep(.0,.42,length(c-b[i].xy-vec2(-.35,.35)*rb)/rb))*.9);}}
  /* menisco: a linha clara onde a superfície encosta no vidro */
  liq+=(ca*.5+.35)*(1.-smoothstep(0.,.055,abs(df)))*.75;
  float a2=frente*borda;cor=mix(cor,liq,a2);al=mix(al,1.,a2*.97);
  cor+=(ca*.4+.2)*a1*(1.-smoothstep(0.,.03,abs(dt)))*.6;
}
/* vidro: borda, janela de luz em cima e reflexo fino embaixo, que escorregam um pouco com a inclinação */
float fr=pow(1.-z,2.6);
cor*=1.-.45*smoothstep(.88,1.,r);
vec3 luz=vec3(1.,.95,.92);
float g=atan(q.x+u.x*.10,q.y)+.50+u.x*.35;
float janela=smoothstep(.66,.74,r)*(1.-smoothstep(.83,.92,r))*(1.-smoothstep(.34,.72,abs(g)));
float ponto=1.-smoothstep(.02,.085,length(q-vec2(.56+u.x*.05,.56)));
float g2=atan(q.x-u.x*.10,-q.y)-.70;
float baixo=smoothstep(.84,.89,r)*(1.-smoothstep(.92,.96,r))*(1.-smoothstep(.25,.85,abs(g2)));
float veu=(1.-smoothstep(.0,.62,length((q-vec2(-.16,.50))*vec2(.85,1.45))))*.13;
vec3 br=luz*(janela*.62+ponto*.55+veu+fr*.20)+mix(luz,ca,.6)*baixo*.55;
float ba=clamp(max(max(br.r,br.g),br.b),0.,1.);
gl_FragColor=vec4(cor*al*(1.-ba*.35)+br,max(al,ba))*mask;
}`,O={pv:[[.9,.13,.2],[.27,.012,.05]],pm:[[.2,.47,.95],[.022,.085,.34]]},S=matchMedia("(prefers-reduced-motion: reduce)"),B=t=>({k:t,h:null,vh:0,alvo:0,u:[0,.97,.24],v:[0,0,0],ag:0,b:Array.from({length:6},()=>[0,0,0,0]),w:t==="pv"?9.6:10.8,cv:null,cx:null}),w={pv:B("pv"),pm:B("pm")};let e=null,m=null,u=null,E=!1,b=null,F=null,P=!1,v=0,L=0,C=0,T=!1,y=0,h=null;const D=()=>h||[0,.97,.24];let U=!1,_=!1;const Z=()=>{U=S.matches,_=X().qual!=="alta"},R=()=>U,$=t=>t<=0?-1.3:-1.02+1.86*Math.min(1,t);function tt(){if(e||E)return!!e;if(m=document.createElement("canvas"),e=m.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,powerPreference:"low-power"}),!e)return E=!0,!1;const t=(i,r)=>{const c=e.createShader(i);return e.shaderSource(c,r),e.compileShader(c),c},o=e.createProgram();if(e.attachShader(o,t(e.VERTEX_SHADER,J)),e.attachShader(o,t(e.FRAGMENT_SHADER,Q)),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return window.console&&console.warn("orbes",e.getProgramInfoLog(o),e.getError()),e=null,E=!0,!1;e.useProgram(o),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const n=e.getAttribLocation(o,"a");return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),u={},["o","s","h","ag","t","u","ca","cb","b"].forEach(i=>{u[i]=e.getUniformLocation(o,i)}),m.addEventListener("webglcontextlost",()=>{e=null,ot()}),!0}function ot(){cancelAnimationFrame(v),v=0,x(!1),b&&b.querySelectorAll("[data-orb].vidro").forEach(t=>{t.classList.remove("vidro");const o=t.querySelector("canvas");o&&o.remove()})}function et(t,o){const n=D();for(let r=0;r<3;r++)t.v[r]+=((n[r]-t.u[r])*t.w*t.w-t.v[r]*2.5)*o,t.u[r]+=t.v[r]*o;const i=Math.hypot(...t.u)||1;for(let r=0;r<3;r++)t.u[r]/=i;t.vh+=((t.alvo-t.h)*62-t.vh*6.5)*o,t.h+=t.vh*o,t.ag=Math.min(1,t.ag+Math.hypot(...t.v)*o*.55)*Math.exp(-1.25*o)}function at(t,o){const n=Math.hypot(t.u[0],t.u[1])||1,i=t.u[0]/n,r=t.u[1]/n;for(const c of t.b){if(c[2]<=0){if(t.ag>.1&&t.h>-.75&&Math.random()<o*t.ag*2.6){const a=Math.random()*6.28,l=Math.random()*.7;c[0]=Math.cos(a)*l,c[1]=Math.sin(a)*l,c[2]=.035+Math.random()*.05,c[3]=Math.random()*6,c[0]*t.u[0]+c[1]*t.u[1]>t.h-.25&&(c[2]=0)}continue}const s=(.3+c[2]*5)*o;c[0]+=i*s+Math.sin(C*6+c[3])*.1*o,c[1]+=r*s,(c[0]*t.u[0]+c[1]*t.u[1]>t.h-c[2]*.8||Math.hypot(c[0],c[1])>.96)&&(c[2]=0)}}function N(){const t=Object.values(w).filter(n=>n.cv&&n.cv.isConnected);if(!t.length||!e)return;const o=t[0].cv.width;(m.width!==o*2||m.height!==o)&&(m.width=o*2,m.height=o),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.uniform1f(u.s,o),e.uniform1f(u.t,C),t.forEach((n,i)=>{e.viewport(i*o,0,o,o),e.uniform2f(u.o,i*o,0),e.uniform1f(u.h,n.h),e.uniform1f(u.ag,n.ag),e.uniform3fv(u.u,n.u),e.uniform3fv(u.ca,O[n.k][0]),e.uniform3fv(u.cb,O[n.k][1]),e.uniform3fv(u.b,n.b.flatMap(r=>[r[0],r[1],r[2]])),e.drawArrays(e.TRIANGLES,0,3)}),t.forEach((n,i)=>{n.cx.clearRect(0,0,o,o),n.cx.drawImage(m,i*o,0,o,o,0,0,o,o)})}const G=()=>e&&P&&!document.hidden&&!R();function V(t){if(v=0,!G()){x(!1);return}v=requestAnimationFrame(V);const o=t-L;if(o<(_?30:14))return;L=t;const n=Math.min(.05,o/1e3),i=Math.max(1,Math.ceil(n/.009));C+=n;let r=0;const c=D();for(const s of Object.values(w))if(s.h!=null){for(let a=0;a<i;a++)et(s,n/i);at(s,n),r=Math.max(r,s.ag,Math.hypot(...s.v),Math.abs(s.vh),Math.abs(s.alvo-s.h),Math.hypot(c[0]-s.u[0],c[1]-s.u[1]),s.b.some(a=>a[2]>0)?1:0)}N(),y=r<.012?y+n:0,y>.4&&(cancelAnimationFrame(v),v=0)}function g(){y=0,G()?(x(!0),v||(L=performance.now()-16,v=requestAnimationFrame(V))):x(!1)}const W=()=>!!(window.CSS&&CSS.supports("-webkit-touch-callout","none"));function k(t){const o=t.accelerationIncludingGravity;if(!o||o.x==null||o.y==null)return;const n=(W()?-1:1)/9.81,i=(screen.orientation&&screen.orientation.angle||0)*Math.PI/180,r=o.x*n,c=o.y*n,s=(o.z||0)*n;let a=r*Math.cos(i)-c*Math.sin(i),l=r*Math.sin(i)+c*Math.cos(i);const M=Math.hypot(a,l);l+=Math.max(0,.55-M)*1.3;const q=Math.max(-.12,Math.min(.4,s*.42+.06)),p=Math.hypot(a,l)||1,I=Math.min(1.25,Math.max(.8,p))/p,d=[a*I,l*I,q],Y=Math.hypot(...d);for(let f=0;f<3;f++)d[f]/=Y;if(!h){h=d,g();return}const K=Math.hypot(d[0]-h[0],d[1]-h[1],d[2]-h[2]);for(let f=0;f<3;f++)h[f]+=(d[f]-h[f])*.45;const z=Math.abs(p-1);if(z>.25)for(const f of Object.values(w))f.ag=Math.min(1,f.ag+z*.1);(K>.012||z>.25)&&g()}function x(t){t!==T&&(T=t,t?addEventListener("devicemotion",k):removeEventListener("devicemotion",k))}let j=!1;document.addEventListener("click",t=>{j||!W()||!t.target.closest("[data-orb]")||(j=!0,typeof DeviceMotionEvent.requestPermission=="function"&&DeviceMotionEvent.requestPermission().catch(()=>{}))},!0);const A="IntersectionObserver"in window?new IntersectionObserver(t=>{P=t[t.length-1].isIntersecting,g()}):null;function nt(t,o){const n=[...t.querySelectorAll("[data-orb][data-p]")];if(!n.length||(Z(),!tt()))return;b=t;const i=F!==o;F=o;const r=Math.min(_?1.5:2.5,devicePixelRatio||1);n.forEach(s=>{const a=w[s.dataset.orb],l=$(+s.dataset.p);if(!a)return;const M=Math.round((s.clientWidth||104)*r);a.cv||(a.cv=document.createElement("canvas"),a.cv.setAttribute("aria-hidden","true"),a.cx=a.cv.getContext("2d")),a.cv.width!==M&&(a.cv.width=a.cv.height=M);const q=s.querySelector(":scope > i")||s;a.cv.parentNode!==q&&q.prepend(a.cv),s.classList.add("vidro"),a.h==null||i||R()?(a.h=l,a.vh=0):Math.abs(l-a.alvo)>.001&&(a.ag=Math.min(1,a.ag+.22+Math.abs(l-a.alvo)*.5),a.v[0]+=(Math.random()<.5?-1:1)*(.5+Math.abs(l-a.alvo)*1.6)),a.alvo=l,R()&&(a.u=[0,.97,.24],a.v=[0,0,0],a.ag=0,a.b.forEach(p=>{p[2]=0}))}),n[0].clientWidth&&N(),A?(A.disconnect(),A.observe(n[0])):P=!0,g()}document.addEventListener("visibilitychange",g);const H=()=>{b&&nt(b,F)};addEventListener("resize",H);S.addEventListener&&S.addEventListener("change",H);export{nt as m};
