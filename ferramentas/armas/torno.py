"""Peças que o museu não tem, modeladas aqui (torno, chapa, tubo): devolvem tom (0..1) e máscara, para a mesma gravura das fotos."""
import sys; D=sys.argv[1]; sys.path.insert(0,D+'/py')
import cv2,numpy as np
R=np.random.default_rng(7); LUZ=np.array([-.55,-.35,.76]); LUZ/=np.linalg.norm(LUZ)
def ruido(h,w,ey,ex,s=0):
    r=np.random.default_rng(s); n=0; 
    for k,a in((1,.55),(2,.3),(4,.15)): n=n+a*cv2.resize(r.random((max(2,int(h/ey*k)+2),max(2,int(w/ex*k)+2))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    return np.clip((n-.5)*1.7+.5,0,1)
def luz(nx,ny,mat):
    nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1)); d=np.clip(nx*LUZ[0]+ny*LUZ[1]+nz*LUZ[2],0,1); H=LUZ+np.array([0,0,1]); H/=np.linalg.norm(H); s=np.clip(nx*H[0]+ny*H[1]+nz*H[2],0,1)
    if mat=='metal': return np.clip(.12+.55*d+.75*s**22+.22*np.clip(nx-.75,0,1)*2,0,1)
    if mat=='couro': return np.clip(.06+.42*d+.14*s**8,0,1)
    return np.clip(.10+.62*d+.10*s**10,0,1)
def torno(r,mat,w,rel=None,seed=1,eixo=None):
    """r[y] raio em px, mat[y] 'madeira'|'metal'|'couro', rel(x/r,y)->relevo; eixo[y] desvio do centro"""
    h=len(r); r=np.maximum(r,.01); dr=np.gradient(r); X=np.arange(w)[None,:]-w/2-(eixo[:,None] if eixo is not None else 0); u=X/r[:,None]; M=(np.abs(u)<=1)&(r[:,None]>.6)
    nx=np.clip(u,-1,1); k=1/np.sqrt(1+dr[:,None]**2); ny=-dr[:,None]*k*np.sqrt(np.clip(1-nx*nx,0,1)); nx=nx*k
    if rel is not None: nx=np.clip(nx+rel[1],-1,1); ny=np.clip(ny+rel[0],-1,1); n=np.maximum(1,np.sqrt(nx*nx+ny*ny)); nx,ny=nx/n,ny/n
    T=np.zeros((h,w),np.float32); m=np.array(mat)
    for t in set(mat):
        L=luz(nx,ny,t)
        if t=='madeira': L=L*(.62+.55*ruido(h,w,h/9,w/22,seed))
        if t=='couro':  L=L*(.75+.4*ruido(h,w,9,9,seed+3))
        if t=='metal': L=L*(.86+.2*ruido(h,w,14,14,seed+5))
        T=np.where((m==t)[:,None],L,T)
    return np.clip(T,0,1).astype(np.float32),M.astype(np.float32)
def relevo(H): return -np.gradient(H,axis=0),-np.gradient(H,axis=1)
def perfil(h,pts): y,r=zip(*pts); return np.interp(np.linspace(0,1,h),y,r)
def suave(r,s): return cv2.GaussianBlur(r.reshape(-1,1).astype(np.float32),(1,0+1),0) if s<=0 else cv2.GaussianBlur(r.reshape(-1,1).astype(np.float32),(1,int(s)*6+1),s).ravel()
def tubo(T,M,P,raio,mat,tr=None,seed=0):
    """P pontos do caminho; raio(s) px; tr(s,k) multiplica o tom (trança). Pinta em ordem: o que vem depois passa por cima, com sombra."""
    P=np.asarray(P,float); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9; n=np.stack([-d[:,1],d[:,0]],1); S=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
    g=np.random.default_rng(seed).random(4000)
    for i in range(len(P)-1):
        r=raio(S[i]/S[-1]); K=np.linspace(-1,1,max(5,int(r*2.4)))
        j=int(np.searchsorted(S,S[i]+r*1.6)); 
        if r>5 and j<len(P) and S[j]<S[-1]-r*1.3: cv2.line(T,tuple(np.int32(P[j-1]*8)),tuple(np.int32(P[j]*8)),0.03,int(r*2+9),cv2.LINE_AA,3)
        for k in K:
            nn=n[i]*k; L=float(luz(np.array(nn[0]),np.array(nn[1]),mat)); L*=tr(S[i],k) if tr else .85+.3*g[int(S[i]/7+k*31)%4000]
            a=P[i]+n[i]*k*r; b=P[i+1]+n[i+1]*k*r; cv2.line(T,tuple(np.int32(a*8)),tuple(np.int32(b*8)),float(min(1,np.squeeze(L))),2,cv2.LINE_AA,3)
        cv2.line(M,tuple(np.int32(P[i]*8)),tuple(np.int32(P[i+1]*8)),1.0,max(1,int(r*2)),cv2.LINE_AA,3)
def chapa(poly,h,w,bisel,mat='metal',seed=2,fio=None):
    """lâmina: contorno poligonal com bisel (normal pela distância à borda)"""
    M=np.zeros((h,w),np.uint8); cv2.fillPoly(M,[np.int32(np.asarray(poly)*8)],1,cv2.LINE_AA,3); dt=cv2.distanceTransform(M,cv2.DIST_L2,5); z=np.minimum(dt,bisel)*.55; z=cv2.GaussianBlur(z,(0,0),1.5); gy,gx=np.gradient(z); L=luz(-gx,-gy,mat)*(.8+.3*ruido(h,w,60,60,seed)); return L.astype(np.float32),M.astype(np.float32)
def poe(T,M,t,m,x,y,sombra=0):
    h,w=t.shape; a=slice(max(0,y),min(T.shape[0],y+h)); b=slice(max(0,x),min(T.shape[1],x+w)); t=t[a.start-y:a.stop-y,b.start-x:b.stop-x]; m=m[a.start-y:a.stop-y,b.start-x:b.stop-x]
    if sombra: s=cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,sombra*.6],[0,1,sombra]]),(m.shape[1],m.shape[0])),(0,0),sombra*.6); T[a,b]*=1-.6*s
    T[a,b]=T[a,b]*(1-m)+t*m; M[a,b]=np.maximum(M[a,b],m)
def nova(h,w): return np.zeros((h,w),np.float32),np.zeros((h,w),np.float32)
def faixas(mat,h,lista):
    for a,b,t in lista: mat[int(a*h):int(b*h)]=[t]*(int(b*h)-int(a*h))
    return mat
def grava(n,T,M): cv2.imwrite(f'{D}/feito/{n}.png',np.dstack([(np.clip(T,0,1)*255).astype(np.uint8)]*3+[(np.clip(M,0,1)*255).astype(np.uint8)]))
def espiral(h,w,passo,fund): # relevo de tira enrolada
    y,x=np.mgrid[0:h,0:w].astype(np.float32); return fund*np.abs(np.sin((y+(x-w/2)*.35)*np.pi/passo))
def cajado():
    h,w=2400,110; r=perfil(h,[(0,30),(.012,34),(.05,34),(.051,29),(.5,31),(.949,29),(.95,34),(.99,34),(1,29)])+2.2*(ruido(h,1,90,1,3)[:,0]-.5)*2; m=faixas(['madeira']*h,h,[(0,.05,'metal'),(.95,1,'metal'),(.42,.58,'couro')]); H=np.zeros((h,w),np.float32); a,b=int(.42*h),int(.58*h); H[a:b]=espiral(b-a,w,26,6); r=r.copy(); r[a:b]+=4
    for y,s in((.2,1),(.31,-1),(.7,1),(.83,-1)): yy,xx=np.mgrid[0:h,0:w]; H-=7*np.exp(-(((xx-w/2-s*8)/9)**2+((yy-y*h)/20)**2))
    grava('cajado',*torno(r,m,w,relevo(H),4,8*np.sin(np.linspace(0,5,h))))
def clava(nome,grande):
    h,w=(2400,760) if grande else (2000,560); k=w/560; r=perfil(h,[(0,0),(.004,66*k),(.012,108*k),(.028,146*k),(.05,170*k),(.12,192*k),(.25,182*k),(.45,132*k),(.62,92*k),(.75,74*k),(.955,64*k),(.96,84*k),(.985,84*k),(1,50*k)]); r=np.where(np.arange(h)<.05*h,r,suave(r,12))*(1+.05*(ruido(h,1,120,1,9)[:,0]-.5)*2)
    m=faixas(['madeira']*h,h,[(.76,.95,'couro')]); H=np.zeros((h,w),np.float32); a,b=int(.76*h),int(.95*h); H[a:b]=espiral(b-a,w,34,9); yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    for y,x in((.13,-.35),(.2,.3),(.3,-.1),(.36,.42),(.47,-.2),(.56,.2)): q=((xx-w/2-x*190*k)/(30*k))**2+((yy-y*h)/(44*k))**2; H+=26*k*np.exp(-q)-22*k*np.exp(-q*5)
    if grande:
        for a,b in((.07,.105),(.33,.36)): m=faixas(m,h,[(a,b,'metal')]); r[int(a*h):int(b*h)]+=9
    T,M=torno(r,m,w,relevo(H),11 if grande else 5)
    if grande:
        for y in(.16,.215,.27):
            for x in(-.62,-.2,.25,.66): # cravos
                xx0=int(w/2+x*r[int(y*h)]); s=46; t,mm=esfera(s*(1-.35*abs(x))); poe(T,M,t,mm,xx0-t.shape[1]//2,int(y*h+(20 if x in(-.2,.66) else -20))-t.shape[0]//2,8)
    grava(nome,T,M)
def esfera(r,mat='metal'):
    r=int(r); y,x=np.mgrid[-r:r+1,-r:r+1]/r; M=(x*x+y*y<=1).astype(np.float32); return (luz(np.where(M>0,x,0),np.where(M>0,y,0),mat)*(.8+.3*ruido(2*r+1,2*r+1,24,24,r))).astype(np.float32),M
def estrela():
    h,w=2400,900; r=perfil(h,[(0,0),(.17,0),(.171,52),(.21,60),(.25,46),(.27,58),(.285,42),(.30,40),(.6,40),(.601,46),(.62,46),(.621,40),(.66,40),(.93,40),(.94,58),(.985,58),(1,30)]); m=faixas(['madeira']*h,h,[(0,.36,'metal'),(.6,.62,'metal'),(.66,.93,'couro'),(.93,1,'metal')]); H=np.zeros((h,w),np.float32); a,b=int(.66*h),int(.93*h); H[a:b]=espiral(b-a,w,30,7)
    T,M=torno(r,m,w,relevo(H),8); cx,cy,R0=w/2,430,235
    # espinhos distribuídos na esfera; os de trás primeiro
    N=26; g=np.pi*(3-5**.5); V=[(np.sqrt(1-z*z)*np.cos(i*g),np.sqrt(1-z*z)*np.sin(i*g),z) for i in range(N) for z in[1-2*(i+.5)/N]]; V=[(a*.95+c*.1,b,c) for a,b,c in V]; V.sort(key=lambda v:v[2])
    def espinho(v):
        a=np.array([cx,cy])+np.array(v[:2])*R0*.93; b=np.array([cx,cy])+np.array(v[:2])*R0*1.72; L=np.linalg.norm(b-a); base=50
        d=(b-a)/(L+1e-6); n=np.array([-d[1],d[0]]); bb=max(.25,abs(v[2])) ; 
        for q in np.linspace(-1,1,60): # faces do cone
            nx,ny=n*q*.95+d*.2*0; l=float(luz(np.array(np.clip(nx,-1,1)),np.array(np.clip(ny,-1,1)),'metal')); p0=a+n*q*base+d*(-np.sqrt(1-q*q)*base*abs(v[2])*.9); p1=a+n*min(1,q+1/28)*base+d*(-np.sqrt(max(0,1-min(1,q+1/28)**2))*base*abs(v[2])*.9)
            tri=np.int32(np.array([p0,p1,b])*8); cv2.fillPoly(T,[tri],l,cv2.LINE_AA,3); cv2.fillPoly(M,[tri],1.0,cv2.LINE_AA,3)
    for v in V:
        if v[2]<0: espinho(v)
    t,mm=esfera(R0); poe(T,M,t,mm,int(cx-R0),int(cy-R0))
    for v in V:
        if v[2]>=0:
            c=(int(cx+v[0]*R0*.93),int(cy+v[1]*R0*.93)); s=np.zeros_like(T); cv2.ellipse(s,c,(62,int(62*max(.3,v[2]))),np.degrees(np.arctan2(v[1],v[0]))+90,0,360,1.0,-1,cv2.LINE_AA); T*=1-.45*cv2.GaussianBlur(s,(0,0),5); espinho(v)
    y=np.where(M.max(1)>0)[0]; grava('maca_estrela',T[y[0]:],M[y[0]:])
def malho():
    h,w=2400,1050; r=perfil(h,[(0,0),(.035,0),(.036,58),(.27,58),(.271,50),(.7,46),(.96,50),(.961,60),(1,56)]); m=faixas(['madeira']*h,h,[(.0,.075,'metal'),(.96,1,'metal'),(.62,.88,'couro')]); H=np.zeros((h,w),np.float32); a,b=int(.62*h),int(.88*h); H[a:b]=espiral(b-a,w,32,8); T,M=torno(r,m,w,relevo(H),21)
    # cabeça: tambor deitado, com cintas e faces
    hh,ww=360,900; L=np.arange(ww)/ww; ry=np.interp(L,[0,.02,.13,.135,.2,.8,.865,.87,.98,1],[150,172,172,158,150,150,158,172,172,150]); t,mm=torno(ry,['metal']*ww,hh,None,31); t,mm=t.T,mm.T
    q=luz(np.zeros((hh,ww)),np.clip((np.arange(hh)[:,None]-hh/2)/ry[None,:],-1,1),'metal')*(.72+.4*ruido(hh,ww,22,22,4)); d=np.gradient(ry)[None,:]; q=np.clip(q-d*.05*np.sign(.5),0,1); q[:,int(.135*ww)-5:int(.135*ww)+3]*=.4; q[:,int(.866*ww)-3:int(.866*ww)+5]*=.4; q[:,:int(.13*ww)]*=.95; q[:,int(.6*ww):]*=.82
    poe(T,M,q.astype(np.float32),mm,(w-ww)//2,130,14); 
    for x in(.27,.73): t,mm=esfera(24); poe(T,M,t,mm,int((w-ww)//2+x*ww-24),130+hh//2-24,6)
    y=np.where(M.max(1)>0)[0]; grava('malho',T[y[0]:],M[y[0]:])
def foice():
    h,w=1900,1150; T,M=nova(h,w); r=perfil(760,[(0,44),(.04,52),(.06,46),(.4,56),(.75,50),(.93,62),(.98,60),(1,40)]); m=faixas(['madeira']*760,760,[(0,.07,'metal')]); H=np.zeros((760,140),np.float32); H[330:560]=espiral(230,140,30,3); t,mm=torno(r,m,140,None,14)
    # lâmina em meia-lua: arco externo e interno de centros diferentes
    c1,r1,c2,r2=np.array([560.,620.]),520,np.array([600.,655.]),455; A=np.radians(np.linspace(118,372,140)); e=np.stack([c1[0]+r1*np.cos(A),c1[1]+r1*np.sin(A)],1); f=np.linspace(0,1,140); lar=np.interp(f,[0,.15,.45,.8,1],[46,96,128,78,2]); n=(c1-e)/np.linalg.norm(c1-e,axis=1)[:,None]; i=e+n*lar[:,None]
    pol=np.concatenate([e,i[::-1]]); L,m2=chapa(pol,h,w,34,'metal',6); 
    # fio de dentro mais claro
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); fio=np.zeros((h,w),np.float32); cv2.polylines(fio,[np.int32((i+(-n)*14)*8)],False,1.0,20,cv2.LINE_AA,3); L=np.clip(L+.35*cv2.GaussianBlur(fio,(0,0),4),0,1); poe(T,M,L,m2,0,0)
    # espigão até o cabo
    p=(e[0]+i[0])/2; x0=int(p[0]); P=np.stack([np.linspace(p[0]+6,p[0]+30,60),np.linspace(p[1]-20,p[1]+110,60)],1); tubo(T,M,P,lambda s:26-4*s,'metal'); poe(T,M,t,mm,int(p[0]+32-70),int(p[1]+90),10)
    ys,xs=np.where(M>0); grava('foice',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
def arco():
    h,w=2400,560; T,M=nova(h,w); s=np.linspace(-1,1,500); y=h/2+s*(h/2-40); x=90+(1-np.abs(s)**2.1)*330; x+=np.where(np.abs(s)>.965,-(np.abs(s)-.965)*420,0)
    cv2.line(T,(int((x[8]+2)*8),int(y[8]*8)),(int((x[-9]+2)*8),int(y[-9]*8)),.55,7,cv2.LINE_AA,3); cv2.line(M,(int((x[8]+2)*8),int(y[8]*8)),(int((x[-9]+2)*8),int(y[-9]*8)),1.0,7,cv2.LINE_AA,3)
    g=ruido(500,40,60,4,2); tubo(T,M,np.stack([x,y],1),lambda q:np.interp(q,[0,.03,.5,.97,1],[9,13,31,13,9]),'madeira',lambda S,k:.65+.5*g[int(S/2560*499)%500,int((k+1)*19)])
    a=slice(222,279); tubo(T,M,np.stack([x[a],y[a]],1),lambda q:36,'couro',lambda S,k:.65+.55*abs(np.sin((S+k*14)*np.pi/19)))
    for b in(slice(0,14),slice(486,500)): tubo(T,M,np.stack([x[b],y[b]],1),lambda q:14,'metal')
    grava('arco_longo',T,M)
def zarabatana():
    h,w=2400,420; r=perfil(h,[(0,27),(.004,30),(.02,30),(.021,24),(.955,24),(.956,34),(.985,40),(1,42)]); m=faixas(['madeira']*h,h,[(0,.02,'metal'),(.955,1,'metal')]); H=np.zeros((h,w),np.float32)
    for y in(.14,.3,.46,.62,.78): a,b=int(y*h),int((y+.028)*h); H[a:b]=espiral(b-a,w,11,4); r[a:b]+=4; m[a:b]=['couro']*(b-a)
    e=np.full(h,-120.); T,M=torno(r,m,w,relevo(H),17,e)
    for x,y,k in((255,1150,0),(330,1230,1)): # duas agulhas
        rr=perfil(620,[(0,.7),(.05,3),(.7,5),(.701,7),(.74,7),(.741,30),(.86,40),(.97,34),(1,12)]); mm=faixas(['metal']*620,620,[(.70,1,'couro')]); yy,xx=np.mgrid[0:620,0:100]; HH=np.where(yy>.74*620,5*np.sin((xx-50)*.7+yy*.05),0).astype(np.float32); t,q=torno(rr,mm,100,relevo(HH),20+k); t=np.where(yy>.74*620,np.clip(t*2.0,0,1),t); poe(T,M,t.astype(np.float32),q,x-50,y)
    grava('zarabatana',T,M)
def chicote():
    h,w=1700,1300; T,M=nova(h,w); a=np.linspace(0,1,2600); th=np.radians(4)+a*2*np.pi*3.7; R1=500-330*a; X=620+R1*np.cos(th)*1.0+14*np.sin(3*th)*np.minimum(1,a*6); Y=1080+R1*np.sin(th)*.98+12*np.cos(2*th)*np.minimum(1,a*6)
    tr=lambda S,k:.55+.6*abs(np.sin((S+abs(k)*16)*np.pi/22))
    # ponta solta
    f=np.linspace(0,1,160); fx=X[-1]+f*150+30*np.sin(f*6); fy=Y[-1]+f*70-40*np.sin(f*3); P=np.concatenate([np.stack([X,Y],1)[::-1]*1,np.zeros((0,2))]); 
    tubo(T,M,P[::3],lambda s:3+26*s**.8,'couro',tr)
    # cabo sai do laço de fora
    p=np.array([X[0],Y[0]]); d=np.array([-.62,-.78]); q=np.linspace(0,1,120)[:,None]; C=p+np.array([60.,40.])*0+q*d*0
    k=np.linspace(0,1,160); cx=X[0]+30*np.sin(k*np.pi*.9)-60*k*k; cy=Y[0]-1010*k; 
    tubo(T,M,np.stack([cx,cy],1),lambda s:np.interp(s,[0,.45,.46,.95,1],[29,31,38,42,40]),'couro',lambda S,kk:.6+.55*abs(np.sin((S-kk*20)*np.pi/26)) if S>500 else tr(S,kk))
    for z,rr in((74,46),(158,54)): t,mm=esfera(rr) if z==158 else esfera(48); poe(T,M,t,mm,int(cx[z]-t.shape[0]//2),int(cy[z]-t.shape[0]//2),5)
    ys,xs=np.where(M>0); grava('chicote',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
def loriga():
    h,w=1750,1500; T,M=nova(h,w); cx=w/2; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    def cinta(y0,alt,W,sag,seed,escuro=1.):
        u=(xx-cx)/W; m=(np.abs(u)<=1); yc=y0+sag*np.sqrt(np.clip(1-u*u,0,1)); v=(yy-yc)/alt; m&=(v>=0)&(v<=1); ny=(v-.42)*.62; L=luz(np.where(m,np.clip(u,-1,1)*.93,0),np.where(m,np.clip(ny,-.5,.5),0),'metal')*(.80+.25*ruido(h,w,40,40,seed))*escuro; L=np.where(v>.9,L*.62,np.where(v<.06,np.clip(L*1.35,0,1),L)); return L.astype(np.float32),m.astype(np.float32)
    for i in range(8,-1,-1): W=np.interp(i,[0,3,6,8],[455,440,408,425]); t,m=cinta(690+i*98,128,W,62,i+3); poe(T,M,t,m,0,0,9) if 0 else (T.__setitem__(slice(None),np.where(m>0,t,T)),np.maximum(M,m,out=M))
    # refaz de baixo para cima: cada cinta por cima da de baixo
    for i in range(8,-1,-1): 
        W=np.interp(i,[0,3,6,8],[455,440,408,425]); t,m=cinta(690+i*98,128,W,62,i+3); poe(T,M,t,m,0,0,10)
        for s in(-1,1): 
            t2,m2=esfera(13); poe(T,M,t2,m2,int(cx+s*52-13),int(690+i*98+62+58-13),5); t2,m2=esfera(9); poe(T,M,t2,m2,int(cx+s*300-9),int(690+i*98+62*.72+58-9),4)
        cv2.line(T,(int(cx-46),int(690+i*98+122)),(int(cx+46),int(690+i*98+122)),.12,13,cv2.LINE_AA); cv2.line(T,(int(cx-46),int(690+i*98+119)),(int(cx+46),int(690+i*98+119)),.42,5,cv2.LINE_AA)
    # peito: três chapas de cada lado, da de baixo para a gola
    for j,(y0,W,alt) in enumerate(((560,430,190),(440,395,180),(330,330,170))): t,m=cinta(y0,alt,W,54,20+j); g=(yy>310+0*xx)&~(((xx-cx)/165)**2+((yy-250)/170)**2<1); poe(T,M,t,(m*g).astype(np.float32),0,0,10)
    yb=slice(400,760); T[yb,int(cx)-4:int(cx)+4]*=.35
    for y in(470,590,700):
        cv2.rectangle(T,(int(cx-70),y),(int(cx+70),y+26),.2,-1); cv2.rectangle(T,(int(cx-70),y),(int(cx+70),y+7),.42,-1); cv2.rectangle(T,(int(cx-24),y-9),(int(cx+18),y+35),.82,7,cv2.LINE_AA)
    # ombros: lâminas em arco, de fora para dentro
    for s in(-1,1):
        for j in range(5,-1,-1):
            r1=np.interp(j,[0,5],[120,430]); c=(cx+s*300,600); A=np.radians(np.linspace(188,352,120)); 
            ex,ey=r1*1.02,r1*1.0
            x=c[0]+s*(-60)+ex*np.cos(A)*1.0; y=c[1]-60+ey*np.sin(A)*.98
            P=np.stack([x,y],1)
            if j>3: continue
        # quatro lâminas que caem sobre o braço
        for j in range(4,-1,-1):
            a0=cx+s*(238+j*62); y0=300+j*46+j*j*5; larg=92; alt=[330,335,330,310,285][j]
            u=((xx-a0)*s-0)/larg; v=(yy-y0)/alt; bomba=np.sqrt(np.clip(1-((v-.5)*2)**2,0,1)); m=(u>(-.28*bomba if j==0 else -.0))&(u<=.35+.75*bomba)&(v>=0)&(v<=1)
            nx=s*np.clip((u-.2)*.95,-.9,.95); ny=np.clip((v-.5)*1.15,-.9,.9); k=np.maximum(1,np.sqrt(nx*nx+ny*ny)/.98); L=luz(np.where(m,nx/k,0),np.where(m,ny/k,0),'metal')*(.8+.25*ruido(h,w,40,40,50+j)); poe(T,M,L.astype(np.float32),m.astype(np.float32),0,0,8)
            for vv in(.2,.8): t2,m2=esfera(11); poe(T,M,t2,m2,int(a0+s*34-11),int(y0+vv*alt-11),4)
    ys,xs=np.where(M>0); grava('loriga',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
def lanca_just():
    h,w=2400,300; r=perfil(h,[(0,0),(.02,3),(.06,15),(.075,10),(.09,17),(.1,16),(.66,40),(.70,44),(.735,46),(.75,30),(.757,105),(.772,112),(.777,30),(.80,24),(.86,27),(.90,25),(.905,44),(.93,52),(1,30)]); m=faixas(['madeira']*h,h,[(0,.1,'metal'),(.75,.778,'metal'),(.778,.9,'couro')]); y,x=np.mgrid[0:h,0:w].astype(np.float32); H=np.zeros((h,w),np.float32); a,b=int(.778*h),int(.9*h); H[a:b]=espiral(b-a,w,24,5); T,M=torno(r,m,w,relevo(H),23)
    f=((y+(x-w/2)*1.1)%190<95)&(y>.1*h)&(y<.75*h); T=np.where(f,T*.45,np.clip(T*1.25,0,1)).astype(np.float32); grava('lanca_cavalaria',T,M)
def pocao():
    h,w=1500,1000; r=perfil(h,[(0,95),(.01,108),(.13,100),(.131,150),(.16,158),(.175,150),(.19,112),(.34,112),(.40,190),(.50,350),(.62,440),(.74,455),(.86,405),(.95,290),(.985,230),(1,215)]); r=np.where(np.arange(h)<.30*h,suave(r,5),np.where(np.arange(h)>.965*h,suave(r,10),suave(suave(r,38),38))); m=faixas(['metal']*h,h,[(0,.131,'madeira')]); T,M=torno(r,m,w,None,41); y,x=np.mgrid[0:h,0:w].astype(np.float32); u=(x-w/2)/r[:,None]; v=y/h
    liq=(v>.56+.012*np.sin(x/60))&(np.abs(u)<.93)&(v<.965); T=np.where(v>.135,.42+.5*T,T); T=np.where(liq,.16+.34*np.clip(.6-u*.7,0,1)+.25*np.clip(v-.8,0,1),T); T=np.where((np.abs(v-.56)<.008)&(np.abs(u)<.93),.85,T); T=np.where((np.abs(u+.62)<.07)&(v>.5)&(v<.84),.97,T); T=np.where((np.abs(u-.80)<.03)&(v>.62)&(v<.86),.8,T); T=np.where((np.abs(u)>.955)&(v>.13),.2,T)
    for a,b,c in((.44,.66,20),(.57,.72,14),(.5,.80,26),(.63,.84,16),(.37,.76,12),(.55,.61,10)): cv2.circle(T,(int(a*w),int(b*h)),c,.62,3,cv2.LINE_AA); cv2.circle(T,(int(a*w-c*.3),int(b*h-c*.3)),max(2,c//5),.95,-1,cv2.LINE_AA)
    a,b=int(.19*h),int(.24*h); 
    for k in range(4): cv2.line(T,(int(w/2-116),a+20+k*16),(int(w/2+116),a+26+k*16),.18 if k%2 else .75,9,cv2.LINE_AA)
    cv2.line(M,(int(w/2-116),a+20),(int(w/2+116),a+26),1.0,9,cv2.LINE_AA); grava('pocao',T,M)
def tocha():
    h,w=2000,900; T,M=nova(h,w); r=perfil(1330,[(0,96),(.05,112),(.20,104),(.235,74),(.24,60),(.5,56),(.97,46),(1,30)]); m=faixas(['madeira']*1330,1330,[(0,.235,'couro'),(.235,.262,'metal')]); H=np.zeros((1330,300),np.float32); a=int(.235*1330); H[:a]=espiral(a,300,44,14); H[a:]=5*np.sin(np.linspace(0,50,1330-a))[:,None]*0
    # chama: línguas de fogo sobrepostas
    y,x=np.mgrid[0:h,0:w].astype(np.float32); cx=w/2
    def lingua(px,py,alt,larg,curva,tom):
        s=np.linspace(0,1,60); mx=px+curva*np.sin(s*np.pi*1.15)*alt*.22; my=py-s*alt; g=larg*np.sin(np.pi*np.clip(s*.82+.18,0,1))**.8*(1-s)**.35; P=np.concatenate([np.stack([mx-g,my],1),np.stack([mx+g,my],1)[::-1]]); L,m2=chapa(P,h,w,40,'metal',5); dt=cv2.distanceTransform((m2>.5).astype(np.uint8),cv2.DIST_L2,5); q=np.clip(dt/(larg*.8),0,1); poe(T,M,np.clip(tom*(.25+.85*q**.8),0,1).astype(np.float32),m2,0,0)
    lingua(cx-10,770,740,165,.75,.62); lingua(cx-92,775,430,84,-.9,.74); lingua(cx+92,775,480,80,.8,.74); lingua(cx+4,775,540,108,-.7,.88); lingua(cx-8,775,340,66,.7,1.05)
    t,mm=torno(r,m,300,relevo(H),51); poe(T,M,t,mm,int(cx-150),670,0); ys,xs=np.where(M>0); grava('tocha',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
def pergaminho():
    h,w=1500,1250; T,M=nova(h,w); y,x=np.mgrid[0:h,0:w].astype(np.float32)
    # folha: ondula de leve, com linhas escritas
    L=.74+.16*np.cos((y-200)/(h-400)*np.pi*2.0-.6)+.10*ruido(h,w,120,120,8); e=120+7*np.sin(y/41)+5*np.sin(y/17); d=w-120+6*np.sin(y/37+1)+5*np.sin(y/15); m=((x>e)&(x<d)&(y>190)&(y<h-190)).astype(np.float32); T[:]=np.where(m>0,L,0); M[:]=m
    g=np.random.default_rng(3)
    for i in range(15):
        yy=330+i*58; px=230
        fim=w-230 if i%5!=4 else w-560
        while px<fim:
            n=int(g.integers(36,105)); q=np.linspace(0,n,n); py=yy+7*np.sin(q*.42+g.random()*6)*g.uniform(.5,1.1); pts=np.int32(np.stack([px+q,py],1)*8); cv2.polylines(T,[pts],False,.16,6,cv2.LINE_AA,3); px+=n+26
    cv2.circle(T,(w-300,1130),62,.12,-1,cv2.LINE_AA); s,ms=esfera(56); poe(T,M,s*.7,ms,w-300-56,1130-56,6)
    for yc in(150,h-150):
        r=np.full(w-150,86.); r[:16]=np.linspace(66,86,16); r[-16:]=np.linspace(86,66,16); t,mm=torno(r,['madeira']*(w-150),190,None,61); t=np.clip(t.T*1.25+.12,0,1); mm=mm.T; s=np.zeros_like(T); cv2.rectangle(s,(110,yc-60),(w-110,yc+(130 if yc<h/2 else -110)),1.,-1); T*=1-.42*cv2.GaussianBlur(s,(0,0),16)*(M>0); poe(T,M,t,mm,75,yc-95)
        for xc in(75,w-75): # rolos nas pontas
            for q,c in((64,.55),(46,.2),(38,.62),(22,.2),(14,.6)): cv2.ellipse(T,(xc,yc),(int(q*.42),q),0,0,360,c,-1,cv2.LINE_AA)
            cv2.ellipse(M,(xc,yc),(27,64),0,0,360,1.,-1,cv2.LINE_AA)
    grava('pergaminho',T,M)
def corda():
    h,w=1150,1560; T,M=nova(h,w); tr=lambda S,k:.5+.7*abs(np.sin((S+k*24)*np.pi/40)); 
    for i in range(7): # voltas empilhadas, de trás para a frente
        a=np.radians(np.linspace(180,361,170)); y0=330+i*72; tubo(T,M,np.stack([w/2+(560-abs(i-3)*12)*np.cos(a),y0+190*np.sin(a)],1),lambda s:41,'madeira',tr,i)
    cv2.ellipse(T,(w//2,480),(470,150),0,0,360,.03,-1,cv2.LINE_AA)
    for i in range(7,-1,-1):
        a=np.radians(np.linspace(-1,181,170)); y0=330+i*72; tubo(T,M,np.stack([w/2+(560-abs(i-3)*12)*np.cos(a),y0+190*np.sin(a)],1),lambda s:41,'madeira',tr,i+9)
    s=np.linspace(0,1,150); tubo(T,M,np.stack([w/2+120+s*560,1010+90*np.sin(s*3.3)-40*s],1),lambda s:40,'madeira',tr,30); 
    a=np.linspace(0,1,90)
    for d in(-250,-170): tubo(T,M,np.stack([w/2+d+18*np.sin(a*3),300+a*790],1),lambda s:34,'madeira',tr,40)
    grava('corda',T,M)
def gema():
    h,w=1250,1300; T,M=nova(h,w); c=w/2; U=[(c-560,430),(c-330,190),(c-110,150),(c+110,150),(c+330,190),(c+560,430)]; mesa=[(c-250,300),(c-90,272),(c+90,272),(c+250,300)]; meio=[(c-560,430),(c-300,490),(c-100,515),(c+100,515),(c+300,490),(c+560,430)]; F=(c,1170)
    fac=[([U[0],U[1],mesa[0],meio[1]],.80),([U[1],U[2],mesa[1],mesa[0]],.98),([U[2],U[3],mesa[2],mesa[1]],.72),([U[3],U[4],mesa[3],mesa[2]],.50),([U[4],U[5],meio[4],mesa[3]],.30),([mesa[0],mesa[1],meio[2],meio[1]],.62),([mesa[1],mesa[2],meio[3],meio[2]],.92),([mesa[2],mesa[3],meio[4],meio[3]],.55),([meio[0],meio[1],F],.95),([meio[1],meio[2],F],.52),([meio[2],meio[3],F],.80),([meio[3],meio[4],F],.36),([meio[4],meio[5],F],.18)]
    y,x=np.mgrid[0:h,0:w].astype(np.float32); g=(x-c)/900+(y-600)/1400
    for P,t in fac:
        p=np.int32(np.array(P)*8); m=np.zeros((h,w),np.float32); cv2.fillPoly(m,[p],1.,cv2.LINE_AA,3); T[:]=T*(1-m)+m*np.clip(t-.30*g+.10*np.sin((x+y*.6)/90),.04,1); M[:]=np.maximum(M,m)
    for P,_ in fac: cv2.polylines(T,[np.int32(np.array(P)*8)],True,.10,5,cv2.LINE_AA,3); cv2.polylines(T,[np.int32((np.array(P)+[5,5])*8)],True,.95,3,cv2.LINE_AA,3)
    grava('gema',T,M)
def flecha():
    h,w=2300,760; T,M=nova(h,w)
    for n,(dx,ang) in enumerate(((-150,-7),(150,7),(0,0))):
        t0,m0=nova(h,420); r=np.full(1900,13.); t,mm=torno(r,['madeira']*1900,60,None,70+n); poe(t0,m0,t,mm,180,250)
        L,m1=chapa([(210,30),(262,215),(226,196),(224,300),(196,300),(194,196),(158,215)],h,420,16); poe(t0,m0,L,m1,0,0)
        y,x=np.mgrid[0:h,0:420].astype(np.float32)
        for s in(-1,1):
            P=[(210+s*12,1640),(210+s*66,1720),(210+s*74,2070),(210+s*30,2130),(210+s*12,2130)]; mk=np.zeros((h,420),np.float32); cv2.fillPoly(mk,[np.int32(np.array(P)*8)],1.,cv2.LINE_AA,3); pen=(.66 if s<0 else .46)+.30*np.sin((y-np.abs(x-210)*1.5)/5.2); t0=np.where(mk>0,pen*mk+t0*(1-mk),t0).astype(np.float32); m0=np.maximum(m0,mk)
        for yy in(1628,2140): cv2.rectangle(t0,(195,yy-14),(225,yy+14),.25,-1); m0[yy-14:yy+14,195:225]=1
        A=cv2.getRotationMatrix2D((210,1500),-ang,1); A[0,2]+=w/2-210+dx*.25; f=lambda q:cv2.warpAffine(q,A,(w,h),flags=cv2.INTER_CUBIC); poe(T,M,np.clip(f(t0),0,1),np.clip(f(m0),0,1),0,0,7)
    cv2.rectangle(T,(int(w/2-60),1530),(int(w/2+60),1600),.45,-1); [cv2.line(T,(int(w/2-60),1534+k*14),(int(w/2+60),1541+k*14),.12,4,cv2.LINE_AA) for k in range(5)]; M[1530:1600,int(w/2-60):int(w/2+60)]=1
    ys,xs=np.where(M>.3); grava('flecha',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
def mochila():
    h,w=1500,1300; T,M=nova(h,w); r=suave(perfil(1050,[(0,360),(.05,415),(.3,455),(.62,500),(.86,490),(.96,430),(1,330)]),14); y,x=np.mgrid[0:1050,0:1100].astype(np.float32); H=30*np.sin((x-550)/95+np.sin(y/150)*.9)*np.clip((y-250)/700,0,1); t,m=torno(r,['couro']*1050,1100,relevo(H*1.0),81); t=cv2.GaussianBlur(t,(0,0),9); t=np.clip(t*1.6+.06,0,1); poe(T,M,t,m,100,400)
    # rolo de manta em cima
    rr=np.full(980,120.); rr[:14]=np.linspace(96,120,14); rr[-14:]=np.linspace(120,96,14); yy,xx=np.mgrid[0:980,0:270].astype(np.float32); t2,m2=torno(rr,['madeira']*980,270,relevo(4*np.sin(xx/9)+6*np.sin(yy/50+xx/30)),83); poe(T,M,np.clip(t2.T*1.15,0,1),m2.T,160,190,14)
    for q in(300,900):
        for xc in(q,): cv2.rectangle(T,(xc-26,196),(xc+26,452),.16,-1); cv2.rectangle(T,(xc-26,196),(xc-14,452),.4,-1); M[196:452,xc-26:xc+26]=1
    # aba com bico e fivelas
    P=[(170,430),(1130,430),(1168,690),(1010,860),(800,930),(500,930),(290,860),(132,690)]; L,ma=chapa(cv2.approxPolyDP(np.int32(P),1,True)[:,0,:],h,w,30,'couro',85); L=cv2.GaussianBlur(L,(0,0),9); L=np.clip(L*1.35+.10*np.sin(np.mgrid[0:h,0:w][1]/160)+.06,0,1).astype(np.float32); s=cv2.GaussianBlur(np.roll(ma,26,0),(0,0),16); T*=1-.6*s; poe(T,M,L,ma,0,0); e=cv2.erode(ma,np.ones((45,45))); b=(np.abs(cv2.GaussianBlur(e,(0,0),2)-.5)<.42); yy,xx=np.mgrid[0:h,0:w]; T[b&(((xx+yy)//13)%2==0)]=.82
    for xc in(430,870):
        cv2.rectangle(T,(xc-38,600),(xc+38,1130),.13,-1); cv2.rectangle(T,(xc-38,600),(xc-24,1130),.36,-1); cv2.rectangle(T,(xc-62,930),(xc+62,1040),.9,16,cv2.LINE_AA); cv2.line(T,(xc,936),(xc,1010),.95,12,cv2.LINE_AA); [cv2.circle(T,(xc,v),6,.02,-1,cv2.LINE_AA) for v in(1070,1100)]
    a=np.radians(np.linspace(180,360,90)); T2,M2=nova(h,w); tubo(T2,M2,np.stack([w/2+130*np.cos(a),205+140*np.sin(a)],1),lambda s:20,'couro'); T[:]=np.where(M>0,T,T2); M[:]=np.maximum(M,M2)
    ys,xs=np.where(M>0); grava('mochila',T[ys.min():ys.max()+1,xs.min():xs.max()+1],M[ys.min():ys.max()+1,xs.min():xs.max()+1])
if __name__=='__main__':
    F=dict(cajado=cajado,clava=lambda:clava('clava',0),clava_grande=lambda:clava('clava_grande',1),estrela=estrela,malho=malho,foice=foice,arco=arco,zarabatana=zarabatana,chicote=chicote,loriga=loriga,lanca=lanca_just,pocao=pocao,tocha=tocha,pergaminho=pergaminho,corda=corda,gema=gema,flecha=flecha,mochila=mochila)
    for n in (sys.argv[2].split(',') if len(sys.argv)>2 else F): F[n]()
