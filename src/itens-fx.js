/* Efeito mágico dos itens (0.39.0, pedido do dono): anima o quadro do ícone ou da foto. Um só desenho na placa de vídeo, copiado para os
   quadros à vista (duas camadas: atrás e na frente do item), 30 vezes por segundo; nada roda fora da tela, atrás de uma janela ou com o
   aplicativo escondido. Em aparelho fraco ou com "reduzir animações", fica um quadro parado.
   LISTA = id: [nome, número no desenho, cor, segunda cor]. Efeito novo: um caso em DES e uma linha aqui. */
const ItensFx=(()=>{
  const LISTA={chamas:['Chamas',0,'#ff6a14','#ffd25e'],gelo:['Gelo',1,'#8fdcff','#ffffff'],raios:['Raios',2,'#6aa8ff','#e8f6ff'],agua:['Água',3,'#2f9bf0','#b8ecff'],vento:['Vento',4,'#9fe8dc','#ffffff'],
    terra:['Terra',5,'#b98442','#e8c98a'],luz:['Luz',6,'#ffc94a','#fff6d8'],trevas:['Trevas',7,'#8a35f0','#d9a6ff'],criacao:['Criação',8,'#e268d8','#ffd9f6'],almas:['Almas',9,'#46e0c0','#e2fff6'],
    veneno:['Veneno',10,'#7cc62a','#e2ff9a'],sangue:['Sangue',11,'#d3142c','#ff8a8a'],natureza:['Natureza',12,'#58b83a','#d8f08a'],brilho:['Brilho',13,'#ffd977','#ffffff']};
  const DES=[
    // chamas
    `float n=fb(vec2(p.x*2.3,p.y*1.5-t*1.55)),m=fb(vec2(p.x*4.6+9.,p.y*2.7-t*2.5)),y=(p.y+1.)*.5,v=F>.5?n*1.15+m*.4-y*2.5+.02:n*1.5+m*.55-y*1.12-abs(p.x)*.16-.1,f=ss(0.,.55,v);
     L=mix(mix(a*vec3(.55,.18,.1),a,ss(.12,.5,v)),b,ss(.42,.95,v))*f*(F>.5?.95:1.15);if(F<.5)L+=a*.3*exp(-dot(p,p)*1.6);else FOR(9){float h=R(i),q=fract(t*(.22+.3*h)+R(i+7.));L+=mix(a,b,h)*pt(p,vec2((h-.5)*1.9+sin(t*2.+i*2.)*.12*q,-1.05+q*2.1),.028+.02*R(i+3.))*sin(q*PI);}`,
    // gelo
    `if(F<.5){float an=mod(atan(p.y,p.x)+t*.12,PI/3.)-PI/6.,r=length(p);vec2 q=vec2(cos(an),abs(sin(an)))*r;float x=fract(q.x*4.5),k=ss(.03,.005,q.y)+ss(.035,.008,abs(q.y-(1.-x)*.17*(1.2-q.x)));L=mix(a,b,.4)*k*ss(1.12,.7,r)*.7+a*.42*exp(-r*r*1.8);L+=a*ss(.42,.85,fb(p*1.8+vec2(t*.14,0.)))*ss(.4,-1.,p.y)*.6;}
     else{float e=max(abs(p.x),abs(p.y)),n=fb(p*5.),c=ss(.66,1.08,e+(n-.5)*.75+abs(p.x*p.y)*.25),s=ss(.55,.8,fb(p*13.));M=vec4(mix(a,b,.45+.5*s),1.)*c*.72;FOR(8){float h=R(i),q=fract(t*(.07+.07*h)+R(i+5.));L+=b*pt(p,vec2((h-.5)*2.+sin(t*.8+i)*.1,1.05-q*2.1),.024)*.9;}FOR(5){float k=floor(t*.55+i*.21),q=fract(t*.55+i*.21);L+=b*est(p-(vec2(R(i+k),R(i+k+4.))-.5)*1.5,.17)*sin(q*PI);}}`,
    // raios
    `L=a*.34*exp(-dot(p,p)*1.7)*(.75+.25*sin(t*9.)*N(vec2(t*3.,1.)));FOR(3){float tt=t*(1.5+.35*i)+i*.37+F*5.,k=floor(tt),q=fract(tt),g=R(k+i*3.+F*11.)*PI;vec2 u=mat2(cos(g),sin(g),-sin(g),cos(g))*p;float d=abs(u.y-(R(k+i)-.5)*(F>.5?1.:1.5)-(N(vec2(u.x*2.6,k*7.+i))-.5)*.75-(N(vec2(u.x*9.,k*3.+i+q*2.))-.5)*.2),z=pow(1.-q,1.4)*(.65+.35*sin(q*46.))*ss(1.15,.5,abs(u.x));L+=(b*.0085/(d+.006)+a*.026/(d+.035))*z*(F>.5?.62:.95);}`,
    // água
    `float w=-.12+sin(p.x*3.4+t*1.7)*.05+sin(p.x*6.1-t*2.3)*.03;if(F>.5)w-=.42+.05*sin(p.x*2.6-t*1.3);float d=w-p.y,i0=ss(0.,.03,d);float c=pow(1.-abs(N(p*3.4+vec2(t*.4,t*.25))+N(p*5.+vec2(-t*.35,t*.3))-1.),7.);M=vec4(mix(a*.95,a*.32,ss(0.,1.1,d)),1.)*i0*(F>.5?.5:.8);L=b*(c*.42*i0+ss(.045,0.,abs(d))*.85);if(F<.5)L+=a*.25*exp(-dot(p,p)*1.6);
     else FOR(8){float h=R(i),q=fract(t*(.16+.16*h)+R(i+9.));vec2 c=vec2((h-.5)*1.7+sin(t*1.8+i*2.)*.06,-1.1+q*1.9);float r=.045+.055*R(i+2.),e=length(p-c);L+=(b*ss(.022,0.,abs(e-r))*.8+b*pt(p,c+vec2(-r*.35,r*.35),.016)*.7+a*ss(r,0.,e)*.18)*sin(q*PI);}`,
    // vento (dá a volta no item: metade atrás, metade na frente)
    `L=a*.2*exp(-dot(p,p)*1.5)*(1.-F);FOR(4){float y=(i-1.5)*.42+sin(t*.7+i)*.06;vec2 q=vec2(p.x,(p.y-y-p.x*.16*sin(i*2.+1.))*3.1);float r=length(q),g=atan(q.y,q.x),R0=.72+.2*sin(i*1.7+t*.4),z=mod(g+t*(2.1+.35*i)+i*1.9,TAU)/TAU,k=ss(.075,0.,abs(r-R0))*pow(z,2.2)*ss(1.,.93,z)*ss(-.12,.12,(F>.5?-1.:1.)*sin(g));L+=mix(a,b,z*.8)*k;}FOR(6){float g=t*(1.3+.3*R(i))+i*1.7,s=sin(g);if((s<0.)==(F>.5))L+=b*pt(p,vec2(cos(g)*.88,(R(i+4.)-.5)*1.5+s*.2),.022)*.8;}`,
    // terra: pedras em volta e poeira
    `float n=fb(p*2.6+vec2(t*.22,-t*.12));M=vec4(mix(a*.45,b*.8,n),1.)*ss(.38,.8,n+ss(.1,-1.1,p.y)*.55-.12)*(F>.5?.42:.6)*ss(.3,-.5,p.y);if(F<.5)L=a*.26*exp(-dot(p,p)*1.6);FOR(7){float g=t*.75+i*.9,s=sin(g);if((s<0.)==(F>.5)){vec2 c=vec2(cos(g)*.84,(R(i)-.5)*1.35+s*.22),q=p-c;float o=t*(R(i+2.)-.5)*2.+i;q=mat2(cos(o),sin(o),-sin(o),cos(o))*q;float z=.07+.07*R(i+5.),an=atan(q.y,q.x),l=length(q)*(1.+.05*cos(an*5.+i)+.09*cos(an*3.+i*2.)+.09*cos(an*2.+i)),k=ss(z,z-.022,l);vec3 co=mix(a*.5,b,clamp(.5+(q.x*-.5+q.y)*5.,0.,1.));M=mix(M,vec4(co,1.),k);}}`,
    // luz
    `if(F<.5){float r=length(p),g=atan(p.y,p.x),k=pow(.5+.5*cos(g*7.+t*.45),4.)*.75+pow(.5+.5*cos(g*11.-t*.32),9.)*.6;L=mix(a,b,exp(-r*2.4))*(k*ss(1.35,.1,r)*.9+exp(-r*r*2.4)*.75);}
     else{FOR(6){float k=floor(t*.5+i*.17),q=fract(t*.5+i*.17);L+=mix(a,b,.6)*est(p-(vec2(R(i+k),R(i*3.+k+2.))-.5)*1.7,.3)*sin(q*PI);}FOR(7){float h=R(i+3.),q=fract(t*(.12+.1*h)+R(i));L+=mix(a,b,h)*pt(p,vec2((R(i+6.)-.5)*1.9,-1.+q*2.),.024)*sin(q*PI);}}`,
    // trevas
    `float r=length(p),g=atan(p.y,p.x)+log(r+.12)*1.9+t*.5,n=fb(vec2(cos(g),sin(g))*1.7+vec2(r*1.5+t*.32,3.)),m=fb(p*3.4+vec2(t*.2,-t*.55));if(F<.5){M=vec4(.035,.005,.08,1.)*ss(.28,.62,n+.22-r*.12)*.92;L=a*ss(.46,.74,n)*.85*ss(1.4,.4,r)+a*.22*exp(-r*r*2.);}
     else{float k=ss(.46,.82,m+ss(.05,-1.1,p.y)*.55-.1);M=vec4(.05,.008,.11,1.)*k*.82;L=a*ss(.12,0.,abs(k-.45))*k*.5;FOR(7){float q=fract(t*(.2+.12*R(i))+R(i+4.)),o=R(i+8.)*TAU+q*2.4;L+=mix(a,b,q)*pt(p,vec2(cos(o),sin(o))*(1.15-q*.95),.026)*sin(q*PI);}}`,
    // criação: círculo de magia
    `float r=length(p),g=atan(p.y,p.x);if(F<.5){float k=an(r,.93,.028)+an(r,.8,.014)*.8+pol(p,3.,.8,t*.35,.018)+pol(p,3.,.8,t*.35+PI,.018)+an(r,.41,.016)*.8;k+=ss(.02,.0,abs(r-.865)-.035)*step(.5,fract(g/TAU*18.-t*.12))*.55;L=mix(a,b,.25)*k*(.75+.25*sin(t*2.))+a*.42*exp(-r*r*2.2);}
     else{FOR(5){float o=t*(1.1+.12*i)+i*1.257,z=.62+.26*sin(t*.6+i*2.);vec2 u=vec2(cos(o),sin(o)*.9)*z;L+=mix(a,b,.5)*pt(p,u,.045);for(float j=1.;j<5.;j++){float w=o-j*.13;L+=a*pt(p,vec2(cos(w),sin(w)*.9)*z,.034)*(1.-j*.2)*.55;}}FOR(4){float k=floor(t*.6+i*.25),q=fract(t*.6+i*.25);L+=b*est(p-(vec2(R(i+k),R(i+k+9.))-.5)*1.6,.2)*sin(q*PI);}}`,
    // almas que sobem
    `L=a*.3*exp(-dot(p,p)*1.6)*(1.-F)+a*ss(.45,.9,fb(p*2.+vec2(t*.1,-t*.3)))*ss(.2,-1.1,p.y)*.7;FOR(4){float q=fract(t*(.13+.05*R(i+F*9.))+R(i+2.+F*5.)),x0=(R(i+4.+F*3.)-.5)*1.6;float y=-1.25+q*2.6;vec2 u=p-vec2(x0,y);float z=max(-u.y,0.);u.x-=sin((p.y)*4.5+t*1.6+i*2.)*(.05+.16*z);float w=.115*(1.-ss(0.,.85,z)),h=u.y>0.?length(u):abs(u.x);float k=ss(w,w*.15,h)*step(z,.85)*ss(.85,.0,z);L+=(mix(a,b,ss(w*.8,0.,h))*k+a*exp(-dot(p-vec2(x0,y),p-vec2(x0,y))*22.)*.35)*sin(q*PI)*.95;}`,
    // veneno: caldo que ferve embaixo, bolhas que incham e estouram, vapor
    `float n=fb(vec2(p.x*1.7+sin(p.y*2.+t*.5)*.35,p.y*1.3-t*.38)),m=fb(vec2(p.x*3.2-sin(p.y*3.-t*.4)*.25+7.,p.y*2.2-t*.62)),v=ss(.4,.8,n*.62+m*.42+ss(1.1,-.7,p.y)*.14);
     if(F<.5){L=a*.3*exp(-dot(p-vec2(0.,-.4),p-vec2(0.,-.4))*1.1);M=vec4(mix(a*.28,mix(a,b,.25),v),1.)*v*.8;}
     else{float h=liq(caldo(p)),hx=liq(caldo(p+vec2(.02,0.))),hy=liq(caldo(p+vec2(0.,.02)));vec3 z=normalize(vec3((h-hx)*1.5,(h-hy)*1.5,.045));float pr=ss(-.3,-1.05,p.y),g=fb(p*2.6+vec2(sin(t*.3)*.4,-t*.16));
      M=vec4(v*mix(a*.5,b,.3),v)*.2*ss(.9,-.5,p.y);vec3 co=mix(mix(a*1.05,b,.22),a*.2,pr*.8+(1.-g)*.35);co*=.62+.5*max(dot(z,normalize(vec3(-.5,.7,.6))),0.);co+=b*(pow(max(dot(z,normalize(vec3(-.45,.6,.75))),0.),42.)*.95+(1.-h)*.3);
      M=mix(M,vec4(co,1.),ss(0.,.3,h)*mix(.7,.95,pr));
      FOR(9){float k=R(i),q=fract(t*(.12+.13*k)+R(i+9.));vec2 c=vec2((k-.5)*1.8+sin(t*1.6+i*2.)*.05,-1.1+q*(i<5.?.7:1.75));float r=(.026+.045*R(i+2.))*ss(0.,.25,q),e=length(p-c),o=ss(1.,.9,q);L+=(b*ss(.016,0.,abs(e-r))*.75+b*pt(p,c+vec2(-r*.35,r*.35),.014)*.9+a*ss(r,0.,e)*.2)*o;}}`,
    // sangue: escorre espesso do alto, pinga e se junta embaixo; mancha e pulsação atrás
    `float bt=pow(.5+.5*sin(t*2.3),8.)+.55*pow(.5+.5*sin(t*2.3-.9),10.);vec2 u=p*(1.-.02*bt);bool f=F>.5;float h=liq(f?escorre(p):respingo(u)),hx=liq(f?escorre(p+vec2(.018,0.)):respingo(u+vec2(.018,0.))),hy=liq(f?escorre(p+vec2(0.,.018)):respingo(u+vec2(0.,.018)));
      vec3 z=normalize(vec3((h-hx)*1.5,(h-hy)*1.5,f?.13:.085));float df=max(dot(z,normalize(vec3(-.55,.6,.6))),0.),es=pow(max(dot(z,normalize(vec3(-.42,.52,.75))),0.),26.);
      vec3 co=mix(a*.28,a*1.25,df);co+=mix(b,vec3(1.),.6)*es*(f?1.:.75)+a*pow(max(dot(z,normalize(vec3(.65,-.3,.7))),0.),14.)*.35;
      if(!f){float n=fb(u*4.+3.);co*=.5+.45*n;L=a*(.1+.3*bt)*exp(-dot(p,p)*1.5)*(1.-ss(0.,.3,h));}
      M=vec4(co,1.)*ss(0.,.28,h)*(f?.97:.92);`,
    // natureza: folhas ao vento
    `if(F<.5){L=a*.32*exp(-dot(p,p)*1.5)+b*pow(.5+.5*sin(p.x*2.6+p.y*1.4+t*.4),5.)*.2*ss(-1.,.8,p.y);}FOR(7){float h=R(i+F*20.),q=fract(t*(.1+.06*h)+R(i+5.+F*7.));vec2 c=vec2((R(i+8.+F*4.)-.5)*1.9+sin(q*8.+i)*.28,1.2-q*2.4),u=p-c;float o=sin(t*1.5+i*2.)*1.1+i;u=mat2(cos(o),sin(o),-sin(o),cos(o))*u;u.y/=.42+.5*abs(sin(t*1.9+i));float z=.13+.07*h,k=ss(.02,-.005,length(vec2(u.x,abs(u.y)+z*.75))-z*1.25);vec3 co=mix(a*.55,mix(a,b,h),clamp(.5+u.y*6.,0.,1.));co=mix(co,b,ss(.014,.004,abs(u.y))*.7);M=mix(M,vec4(co,1.),k*.95);}`,
    // brilho
    `if(F<.5){L=a*(.42+.14*sin(t*1.6))*exp(-dot(p,p)*1.7);}else{float q=fract(t*.3),x=(p.x+p.y*.55)-(q*7.-3.2);L=b*(exp(-x*x*34.)*.5+exp(-(x+.34)*(x+.34)*150.)*.35);FOR(6){float k=floor(t*.62+i*.19),z=fract(t*.62+i*.19);L+=mix(a,b,.6)*est(p-(vec2(R(i+k),R(i+k+6.))-.5)*1.6,.32)*sin(z*PI);}}`];
  const FS=`precision highp float;uniform float t,K;uniform vec2 V;uniform vec3 a,b;
#define PI 3.14159265
#define TAU 6.2831853
#define FOR(n) for(float i=0.;i<float(n);i++)
float ss(float x,float y,float v){v=clamp((v-x)/(y-x),0.,1.);return v*v*(3.-2.*v);}
float R(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float H(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);i+=60.;return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,m=.5;for(int i=0;i<4;i++){s+=m*N(p);p=p*2.03+vec2(7.1,3.3);m*=.5;}return s/.9375;}
float pt(vec2 p,vec2 c,float s){float d=dot(p-c,p-c)/(s*s);return exp(-d*.8)+.28*exp(-d*.12);}
float est(vec2 p,float s){p=abs(p)/s;float d=length(p);return clamp(.05/(p.x*p.y*9.+.035+d*d*.16),0.,1.4)*ss(1.,.1,d);}
float an(float r,float q,float w){return ss(w,0.,abs(r-q));}
float pol(vec2 p,float n,float q,float g,float w){float o=mod(atan(p.y,p.x)+g,TAU/n)-PI/n;return ss(w,0.,abs(length(p)*cos(o)-q*cos(PI/n)));}
float smi(float x,float y,float k){float h=max(k-abs(x-y),0.)/k;return min(x,y)-h*h*k*.25;}
// distância -> altura arredondada do líquido, para a luz
float liq(float d){float v=clamp(1.+d/.075,0.,1.);return d>0.?0.:sqrt(1.-v*v);}
float respingo(vec2 p){float d=length(p)-.36-.36*N(p*2.1+11.);
FOR(15){float o=(i+R(i+2.)*.7)*TAU/15.,k=R(i+21.),m=.62+.5*k,w=.05+.05*R(i+9.);vec2 v=vec2(cos(o),sin(o));float s=dot(p,v),c=abs(dot(p,vec2(-v.y,v.x)));
d=smi(d,length(vec2(c,s-clamp(s,.3,m)))-w*(.35+.65*exp(-(s-m)*(s-m)*60.))-.05*ss(.75,.4,s),.1);
if(k>.45)d=min(d,length(vec2(c,s-m-.2-.1*R(i+4.)))-w*.55);}
return d;}
float escorre(vec2 p){float d=.94-.1*N(vec2(p.x*2.3+3.,1.))-.015*sin(t*.7+p.x*4.)-p.y;
FOR(8){float h=R(i+31.),s=.075+.05*R(i+5.),q=fract(t*s+R(i+12.)),x=-1.+(i+.5+(R(i+3.)-.5)*.9)*.25,g=ss(0.,.68,q),l=(.12+.85*h*h)*g*(1.-.7*ss(.72,1.,q)),y=.84-l,b0=.038+.04*h,w=max(p.y-y,0.),u=p.x-x-.018*sin(p.y*5.+i*2.),r=b0*(.5+.5*exp(-w*w*45.)*g);
d=smi(d,length(vec2(u,min(p.y-y,0.)))-r,.11);
if(q>.72){float e=(q-.72)/s;vec2 v=vec2(p.x-x,p.y-(.84-(.12+.85*h*h))+e*e*1.5);d=smi(d,length(vec2(v.x*(1.+max(v.y,0.)*7.),v.y*(v.y>0.?.5:1.)))-b0*.82,.05);}}
return smi(d,p.y+.93-.03*sin(p.x*4.+t*.8)-.05*N(vec2(p.x*2.,t*.2)),.13);}
float caldo(vec2 p){float s=-.56+.035*sin(p.x*3.+t*1.1)+.025*sin(p.x*7.-t*1.7),d=p.y-s;
FOR(7){float v=.22+.16*R(i+4.),k=floor(t*v+R(i)),q=fract(t*v+R(i)),x=-.9+i*.3+(R(i*3.+k)-.5)*.24,r=(.07+.12*R(i+k*2.))*ss(0.,.8,q)*ss(1.,.965,q);d=smi(d,length(p-vec2(x,-.56+r*.45))-r,.07);}
return d;}
void main(){vec2 c=gl_FragCoord.xy/V;float F=step(.5,c.x);vec2 p=vec2(fract(c.x*2.),c.y)*2.-1.;vec3 L=vec3(0.);vec4 M=vec4(0.);
${DES.map((d,i)=>`${i?'else ':''}if(K<${i}.5){${d}}`).join('\n')}
float e=ss(1.,.9,max(abs(p.x),abs(p.y)));L=max(L,0.);L=L/(1.+max(max(L.r,L.g),L.b)*.28);vec3 o=M.rgb*(M.a>0.?1.:0.)+L*(1.-M.a*.35);float al=clamp(max(M.a,max(o.r,max(o.g,o.b))),0.,1.);gl_FragColor=vec4(min(o,vec3(al)),al)*mix(e,1.,F);}`;
  const N=192,vivos=document.getElementsByClassName('fxc');
  let gl=null,cv=null,U=null,falhou=false,raf=0,ult=0;
  function liga(){
    if(gl||falhou)return !!gl;
    try{
      cv=document.createElement('canvas');cv.width=N*2;cv.height=N;
      const g=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)throw 0;
      const P=g.createProgram();
      for(const [tp,s] of [[g.VERTEX_SHADER,'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}'],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(tp);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(P,o)}
      g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));g.useProgram(P);
      g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'q');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
      U=Object.fromEntries(['t','K','V','a','b'].map(n=>[n,g.getUniformLocation(P,n)]));g.uniform2f(U.V,N*2,N);g.viewport(0,0,N*2,N);
      cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;setTimeout(acorda,500)});
      gl=g;
    }catch(e){falhou=true;if(e&&e.message)console.warn('efeito dos itens',e.message)}
    return !!gl;
  }
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  function pinta(chave,t){
    const [k,c]=chave.split('|'),f=LISTA[k],a=rgb(c||f[2]),b=c?a.map(v=>v+(1-v)*.62):rgb(f[3]);
    gl.uniform1f(U.t,t);gl.uniform1f(U.K,f[1]);gl.uniform3fv(U.a,a);gl.uniform3fv(U.b,b);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  const io=new IntersectionObserver(L=>{for(const e of L)e.target._v=e.isIntersecting;acorda()});
  // durante o arraste os efeitos param (o quadro que está no ar recebe um desenho só)
  const arrasta=()=>document.documentElement.classList.contains('arrastando');
  const novos=()=>[...vivos].some(c=>!c._p);
  function quadro(agora){
    raf=0;if(!vivos.length||arrasta()&&!novos()||!liga())return;
    if(agora-ult<30){raf=requestAnimationFrame(quadro);return}ult=agora;
    const parado=window.Config?.calmo?.(),jan=document.getElementById('modal'),grupos=new Map();
    for(const c of vivos){
      if(!c._o){c._o=1;c._v=true;io.observe(c)}
      if(!c._v||arrasta()&&c._p||jan&&!jan.contains(c)&&c._p||parado&&c._p===c.dataset.fx)continue;
      const g=grupos.get(c.dataset.fx);g?g.push(c):grupos.set(c.dataset.fx,[c]);
    }
    for(const [k,L] of grupos){
      pinta(k,parado?3.3:agora/1000%600+20);
      for(const c of L){const x=c._x||=c.getContext('2d'),w=c.width;x.clearRect(0,0,w,w);x.drawImage(cv,c.dataset.cam==='1'?N:0,0,N,N,0,0,w,w);c._p=k}
    }
    if(grupos.size&&!parado)raf=requestAnimationFrame(quadro);
  }
  function acorda(){if(!raf)raf=requestAnimationFrame(quadro)}
  // volta a andar quando a janela fecha ou o aplicativo reaparece
  new MutationObserver(acorda).observe(document.body,{childList:true});document.addEventListener('visibilitychange',acorda);
  const certo=f=>!!f&&typeof f==='object'&&Object.hasOwn(LISTA,f.k);
  const cor=f=>/^#[0-9a-f]{6}$/i.test(f.c||'')?f.c:LISTA[f.k][2];
  const camadas=(f,dentro,g=128)=>{acorda();const k=f.k+(cor(f)!==LISTA[f.k][2]?'|'+f.c:''),c=n=>`<canvas class="fxc" data-fx="${k}" data-cam="${n}" width="${g}" height="${g}" aria-hidden="true"></canvas>`;return c(0)+dentro+c(1)};
  return {LISTA,certo,cor,camadas,acorda};
})();
