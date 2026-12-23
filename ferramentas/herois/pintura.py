"""Partes que a arte não mostra e precisaram ser desenhadas."""
import cv2,numpy as np
def curva(p,n=24):   # Catmull-Rom
    p=np.array([p[0]]+list(p)+[p[-1]],float);o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=p[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-2]])
def dedo(im,G,A):
    """Calliope: a parte da mão que a mariposa cobre. Indicador esticado e, por baixo, os três dedos que saem da mesma junta e dobram para baixo.
    Coordenadas de desenho: 9 por ponto da arte, origem em (525,205)."""
    k=9;x0,y0,w,h=525,205,84,60;Y,X=np.mgrid[0:h*k,0:w*k].astype('float32');s=np.s_[y0:y0+h,x0:x0+w]
    f=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));mis=lambda c,q,t:c*(1-t[...,None])+np.array(q,float)*t[...,None]
    bl=lambda q,g:cv2.GaussianBlur(q.astype('float32'),(0,0),g)
    r=np.random.default_rng(5);gr=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(h,w*2)).astype('float32'),(0,0),sigmaX=2.2,sigmaY=.7),(w*k,h*k),interpolation=cv2.INTER_CUBIC)*9
    def traco(p,l0,l1):
        m=np.zeros(X.shape,'float32');E=curva(p,16)
        for i in range(len(E)-1):
            t=i/(len(E)-1);cv2.line(m,tuple(int(v*8) for v in E[i]),tuple(int(v*8) for v in E[i+1]),float(1-.0*t),max(1,int(l0+(l1-l0)*t)),cv2.LINE_AA,3)
        return m
    # três dedos dobrados
    topo=[(640,268),(560,262),(470,272),(385,292),(310,325),(258,362),(236,396),(234,430)]
    m=np.zeros(X.shape,'uint8');cv2.fillPoly(m,[np.int32(list(curva(topo))+[(246,520),(300,540),(370,520),(440,480),(500,520),(600,520),(660,400)])],1)
    c=np.ones(X.shape+(3,))*np.array([143,92,65.]);c=mis(c,[168,113,82],f(430,300,Y+.12*X-40));c=mis(c,[205,150,104],f(470,610,X)*f(420,300,Y))
    c=mis(c,[120,74,52],f(330,240,X)*.45)
    for p,l0,l1,fo in([(289,440),(288,398),(306,356),(356,322),(430,300)],10,4,.9),([(369,450),(372,420),(392,378),(440,342),(510,318)],10,4,.8):
        t=bl(traco(p,l0,l1),2.2)*fo*f(500,330,X);c=mis(c,[82,44,28],t);q=bl(traco([(a-13,b+6) for a,b in p],16,8),6)*.35*f(480,330,X);c=mis(c,[108,64,44],q)
    t=bl(traco(topo[3:],8,9),2);c=mis(c,[92,52,36],t*.75)
    # indicador
    E=curva([(604,304),(560,300),(500,298),(420,303),(340,320),(262,346),(196,376),(140,408),(126,416)]);R=np.interp(np.linspace(0,1,len(E)),[0,.15,.35,.5,.62,.8,1],[44,40,36,36,32,30,25])
    d=np.full(X.shape,9.,'float32');lado=np.zeros(X.shape,'float32');pos=np.zeros(X.shape,'float32')
    for i in range(0,len(E),2):
        dx,dy=X-E[i,0],Y-E[i,1];q=np.hypot(dx,dy)/R[i];z=q<d;tg=E[min(i+2,len(E)-1)]-E[max(0,i-2)];tg/=np.hypot(*tg)+1e-6;d[z]=q[z];lado[z]=((dy*tg[0]-dx*tg[1])/R[i])[z];pos[z]=i/(len(E)-1)
    c=mis(c,[84,48,34],f(1.75,1.0,d)*(lado<0)*.55*f(.12,.4,pos))          # sombra do indicador sobre os outros
    i=np.ones(X.shape+(3,))*np.array([152,102,72.]);i=mis(i,[190,134,95],f(-.1,.75,lado)*.85);i=mis(i,[222,170,122],f(.45,.95,lado)*f(1.,.1,pos)*.7)
    i=mis(i,[112,68,46],f(-.1,-.9,lado)*.75);i=mis(i,[236,188,134],f(.34,.02,pos)*f(-.75,.2,lado+.35*f(.3,0,pos)))
    for po,l in(.55,.012),(.8,.010):i=mis(i,[118,72,50],np.exp(-((pos-po)/l)**2)*f(-.1,.35,lado)*f(1.05,.7,lado)*.45)
    i=mis(i,[82,46,32],f(.84,1.,d)*np.where(lado<0,.8,.4)*f(.05,.3,pos))
    ai=(d<1)*1.;c=c*(1-ai[...,None])+i*ai[...,None]+gr[...,None]
    a=np.maximum(m,ai).astype('float32')
    peq=lambda q,g:cv2.resize(bl(q,g),(w,h),interpolation=cv2.INTER_AREA)
    cc=peq(c,k*.42)/255;aa=peq(a,k*.32);ai=peq(ai*f(.0,.22,pos),k*.4)
    # o que a arte mostra fica por cima dos dedos dobrados; o indicador fica por cima de tudo, menos na junta
    v=np.clip(A[s]*1.,0,1);o=im[s];verde=(o[...,1]>o[...,0]-.03)|(o.mean(2)>.86);yy,xx=np.mgrid[y0:y0+h,x0:x0+w]
    coberto=cv2.dilate(MARIPOSA(im)[s].astype('uint8'),cv2.getStructuringElement(2,(5,5)))>0
    v=v*(1-cv2.GaussianBlur((coberto&(yy<256)).astype('float32'),(0,0),.7));t=np.maximum(v*(1-ai),0)[...,None]
    G=G.copy();A=A.copy();G[s]=G[s]*t+cc*(1-t);na=np.maximum(v,aa)
    qx,qy=(xx-x0+.5)*9,(yy-y0+.5)*9;canto=(np.hypot(qx-608,qy-308)>50)&(qy<308)&(qx>608)&(qx-608>(308-qy)*.15);na=np.where(canto&(qx<668),na*np.clip(1-(np.hypot(qx-608,qy-308)-50)/9,0,1),na);A[s]=na
    p=(xx>=535)&(xx<=546)&(yy>=247)&(yy<=256)&(im[s].mean(2)<.56)&(o[...,0]>o[...,1]+.09);t=cv2.GaussianBlur(p.astype('float32'),(0,0),.7)[...,None];G[s]=G[s]*(1-t)+o*t;A[s]=np.maximum(A[s],np.clip(t[...,0]*1.4,0,1))
    p=((xx>=558)&(xx<=576)&(yy>=273)&(yy<=287)&(G[s].mean(2)>.44)).astype('float32');t=np.clip(bl(p,.8)*1.6,0,1)[...,None];G[s]=G[s]*(1-t)+np.array([128,78,54.])/255*t;return G,A
def ombro(im,G,A):
    "Calliope: a borda do pano vermelho onde os dedos encostam."
    G=G.copy();A=A.copy();x0,y0,w,h=548,262,34,30;s=np.s_[y0:y0+h,x0:x0+w];k=8;Y,X=np.mgrid[0:h,0:w]
    borda=curva([(548,270),(555,273),(562,276.5),(569,281),(576,285),(582,289)],12);m=np.zeros((h*k,w*k),'uint8')
    cv2.fillPoly(m,[np.int32((np.vstack([borda,[(582,292),(548,292)]])-[x0,y0])*k)],255);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)/255.
    t=np.clip((X-3)/4,0,1)*np.clip((30-X)/4,0,1);by=np.interp(X+x0,borda[:,0],borda[:,1]);d=Y+y0-by
    fr=np.clip((d-np.interp(X+x0,[555,566,576],[9,5,1.5]))/1.5,0,1)[...,None];c=(np.array([158,48,30.])*(1-np.clip(1-d/1.6,0,1)*.35)[...,None]*(1-fr)+np.array([58,28,38.])*fr)/255
    novo=(np.clip((9-d)/3,0,1)*(1-np.clip(A[s]*1.,0,1)*np.clip((d-1.5)/1.5,0,1))*t)[...,None];G[s]=G[s]*(1-novo)+c*novo
    A[s]=A[s]*(1-t)+np.where(d<4,m,np.maximum(A[s],m))*t;return G,A
def MARIPOSA(im):return np.load('m_calliope.npz')['mariposa']>0
PINTA={('calliope','corpo'):ombro,('calliope','braco'):dedo}
