H=2400
def recorte(n,x0=None,x1=None,y0=None,y1=None,apaga=None):
    T,M=foto(n,3); 
    if apaga: apaga(T,M)
    T=norm(T,M); return corta(T[y0:y1,x0:x1],M[y0:y1,x0:x1])
@peca
def alabarda(): return haste(*F('alabarda',alt=760),H,.9,seed=31)
@peca
def lanca(): return haste(*F('lanca',alt=640),H,.95,seed=32,couro=(.50,.60))
@peca
def azagaia(): return haste(*F('azagaia',alt=560),1900,1.0,seed=33)
@peca
def glaive(): return haste(*F('glaive',alt=900),H,.85,seed=34,anel=True)
@peca
def lanca_longa(): return haste(*F('lanca_longa',alt=430),H,.95,seed=35)
@peca
def tridente(): return haste(*F('tridente',alt=720),H,.9,seed=36,anel=True,couro=(.52,.62))
def cabo_jp(n,k,tsuba,bainha,banda):
    """cabo + tsuba da foto, sem a bainha; devolve em pé, com a boca (onde entra a lâmina) marcada"""
    T,M=foto(n); y,x=np.where(M>.5); X,Y=x.min(),y.min(); T=norm(T,M); T=T[Y:,X:X+int(tsuba*k)+4].copy(); M=M[Y:,X:X+int(tsuba*k)+4].copy(); a=int(bainha*k); M[int(banda[0]*k):int(banda[1]*k),a:]=0
    m=np.zeros_like(M); cy=int((banda[0]+banda[1])/2*k); cv2.circle(m,(a,cy),9,1.,-1); T,M,m=[np.rot90(q).copy() for q in(T,M,m)]; h,w=T.shape; L=int(np.hypot(h,w))+4; A=cv2.getRotationMatrix2D((w/2,h/2),-6.5,1); A[0,2]+=(L-w)/2; A[1,2]+=(L-h)/2; T,M,m=[np.clip(cv2.warpAffine(q,A,(L,L),flags=cv2.INTER_CUBIC),0,1) for q in(T,M,m)]
    y,x=np.where(M>.3); a,b,c,d=y.min(),y.max(),x.min(),x.max(); y2,x2=np.where(m>.5); return T[a:b,c:d],M[a:b,c:d],(x2.mean()-c,y2.mean()-a)
def lamina(n,ytang,L,larg=1.,esp=False):
    T,M=foto(n); T=norm(T,M); y=np.where(M.max(1)>.5)[0][0]; T,M=T[y:ytang],M[y:ytang]
    c=lambda f:np.where(M[int(len(M)*f)]>.5)[0].mean(); a=np.degrees(np.arctan2(c(.985)-c(.78),len(M)*.205)); T,M=gira(T,M,-a); k=L/T.shape[0]; f=lambda q:np.clip(cv2.resize(q,None,fx=k*larg,fy=k,interpolation=cv2.INTER_AREA),0,1); T,M=f(T),f(M)
    return (T[:,::-1],M[:,::-1]) if esp else (T,M)
def monta_jp(lam,ytang,L,larg,cab,k,ts,ba,bd,C,esp=False):
    t,m=lamina(lam,ytang,L,larg,esp); T,M,(cx,cy)=cabo_jp(cab,k,ts,ba,bd); e=C/(T.shape[0]-cy); T,M=esc(T,M,e); cx,cy=cx*e,cy*e; O,P=nova(int(L+C+80),1400); X0=int(700-cx); Y0=int(L-cy); poe(O,P,T,M,X0,Y0)
    b=np.where(m[-14]>.5)[0]; bx,bl=(b.min()+b.max())/2,b.max()-b.min(); poe(O,P,t,m,int(700-bx),0); hh=int(bl*1.0); g,q=torno(np.full(hh,bl*.58),['metal']*hh,int(bl*1.3),None,91); poe(O,P,np.clip(g*1.1,0,1),q,int(700-g.shape[1]/2),int(L-hh*.86)); return corta(O,P)
A_=dict(cab='cabo_a',k=.649,ts=932,ba=893,bd=(62,222)); B_=dict(cab='cabo_b',k=2383*.42/1500,ts=868,ba=842,bd=(62,216)); C_=dict(cab='cabo_c',k=2276*.42/1500,ts=972,ba=948,bd=(92,330))
@peca
def katana(): return monta_jp('lam_katana',2150,1750,1.0,C=640,**A_)
@peca
def odachi(): return monta_jp('lam_katana',2150,1690,1.18,C=700,**B_)
@peca
def wakizashi(): return monta_jp('lam_waki',2060,1500,.92,C=720,**C_)
@peca
def naginata():
    t,m=lamina('lam_waki',2060,700,1.12); O,P=nova(H,700); r=np.interp(np.linspace(0,1,1720),[0,.004,.12,.121,.13,1],[27,31,30,33,30,27]); mt=faixas(['madeira']*1720,1720,[(0,.012,'metal'),(.118,.132,'metal'),(.97,1,'metal')]); hh=np.zeros((1720,90),np.float32); hh[20:200]=espiral(180,90,16,4); mt[20:200]=['couro']*180; T,M=torno(r,mt,90,relevo(hh),93); T=np.where(np.arange(1720)[:,None]>210,np.clip(T*.62+.55*np.clip(T-.6,0,1),0,1),T).astype(np.float32); poe(O,P,T,M,305,680)
    b=np.where(m[-14]>.5)[0]; poe(O,P,t,m,int(350-(b.min()+b.max())/2),0); g,q=torno(np.full(46,(b.max()-b.min())*.6),['metal']*46,130,None,95); poe(O,P,g,q,285,664); q2=np.interp(np.linspace(0,1,26),[0,.2,.8,1],[76,88,88,76]); g,q=torno(q2,['metal']*26,190,None,96); poe(O,P,g,q,255,704,4); return corta(O,P)
def sem(n,f):
    def g():
        T,M=foto(n); f(T,M); T=norm(T,M); return corta(T,M)
    return g
def _acol(T,M):
    y,x=np.where(M>.5); h=y.max()-y.min(); M[y.max()-int(.022*h):]=0; cx=int(np.median(x)); l=(M>.5).sum(1); g=np.where(l>.12*l.max())[0][0]; M[:g]=0
P['acolchoada']=sem('acolchoada',_acol)
def _bru(T,M): # tira o manequim preto (pescoço e cotos dos braços)
    y0=np.where(M.max(1)>.5)[0][0]; h,w=T.shape; e=(cv2.GaussianBlur(T,(0,0),5)<.17).astype(np.uint8); e[y0+int(.30*h):]=0; k,l,s,c=cv2.connectedComponentsWithStats(e)
    for i in range(1,k):
        if s[i,4]>.0012*h*w: M[cv2.dilate((l==i).astype(np.uint8),np.ones((13,13)))>0]=0
P['brunea']=sem('brunea',_bru)
P['besta_pesada']=lambda:F('besta_c'); P['couro']=lambda:F('couro'); P['completa']=lambda:F('completa_b')
for n in('chave','livro','lanterna','anel','aljava','alaude','calice','moeda','cantil','corno','castical','bau','colar','punho'): P[n]=(lambda n:lambda:F(n))(n)
@peca
def funda(): return F('funda')
@peca
def dardo(): return F('dardo')
@peca
def arco_curto(): # só o arco, com a corda que falta
    T,M=foto('arco_curto',3); T=norm(T,M); B=(M>.5).astype(np.uint8); k,l,s,_=cv2.connectedComponentsWithStats(B); i=1+np.argmax(s[1:,2]); M=M*(cv2.dilate((l==i).astype(np.uint8),np.ones((5,5)))>0); T,M=corta(T,M); h,w=T.shape; O,P_=nova(h+20,w+20); poe(O,P_,T,M,10,10)
    a=[np.where(M[:int(h*.2)]>.5),np.where(M[int(h*.8):]>.5)]; i=np.argmin(a[0][1]); j=np.argmin(a[1][1]); p=(int(a[0][1][i])+22,int(a[0][0][i])+2); q=(int(a[1][1][j])+22,int(a[1][0][j])+int(h*.8)+12); O2,P2=nova(h+20,w+20); cv2.line(O2,p,q,.6,8,cv2.LINE_AA); cv2.line(P2,p,q,1.,8,cv2.LINE_AA); poe(O2,P2,O,P_,0,0); return corta(O2,P2)
def _bru(T,M):
    y0=np.where(M.max(1)>.5)[0][0]; h,w=T.shape; e=((cv2.GaussianBlur(T,(0,0),7)<.27)&(M>.3)).astype(np.uint8); e=cv2.morphologyEx(e,cv2.MORPH_OPEN,np.ones((25,25))); e[y0+int(.27*h):]=0; k,l,s,c=cv2.connectedComponentsWithStats(e)
    for i in range(1,k):
        if s[i,4]>.0015*h*w: M[cv2.dilate((l==i).astype(np.uint8),np.ones((31,31)))>0]=0
P['brunea']=sem('brunea',_bru)
_lam=lamina
def lamina(n,*a,**k):
    t,m=_lam(n,*a,**k); return (np.clip(.30+.75*t,0,1).astype(np.float32),m) if n=='lam_waki' else (t,m)
@peca
def wakizashi(): return monta_jp('lam_waki',2060,1500,1.22,C=610,**C_)
def besta(comp,env,flecha,aco,grosso,estribo,guincho,punho):
    """vista de cima, apontando para cima: coronha, arco, corda, noz, gatilho, estribo"""
    W=env+160; HH=comp+estribo+120; T,M=nova(HH,W); cx=W/2; y0=estribo+70; s=np.linspace(-1,1,240)
    if estribo:
        a=np.radians(np.linspace(118,422,80)); tubo(T,M,np.stack([cx+estribo*.52*np.cos(a),y0-estribo*.36+estribo*.60*np.sin(a)],1),lambda q:grosso*.38,'metal')
    # corda, do arco até a noz (armada)
    yn=y0+int(comp*.36); px=env/2; py=y0+38+flecha
    for sg in(-1,1): tubo(T,M,np.stack([np.linspace(cx+sg*(px-6),cx+sg*18,60),np.linspace(py-8,yn,60)],1),lambda q:7,'couro',lambda S,k:.75+.7*abs(np.sin((S+k*5)*np.pi/16)))
    # coronha
    lg=grosso*1.55; pt=[(0,lg*.72),(.04,lg*.86),(.30,lg*.88),(.36,lg*1.12),(.44,lg*1.10),(.52,lg*.80),(.80,lg*.86),(.95,lg*1.12),(.985,lg*1.05),(1,lg*.7)] if not punho else [(0,lg*.72),(.05,lg*.88),(.40,lg*.9),(.47,lg*1.16),(.56,lg*1.12),(.64,lg*.78),(.80,lg*.92),(.93,lg*1.22),(.985,lg*1.05),(1,lg*.5)]
    r=suave(perfil(comp,pt),7); mt=faixas(['madeira']*comp,comp,[(0,.035,'metal'),(.955 if not punho else .94,1,'metal')]); t,m=torno(r,mt,int(lg*3),None,int(comp)); poe(T,M,t,m,int(cx-t.shape[1]/2),y0,10)
    # canaleta e virote
    cv2.rectangle(T,(int(cx-9),y0+6),(int(cx+9),yn-14),.10,-1); cv2.line(T,(int(cx+11),y0+6),(int(cx+11),yn-14),.95,4)
    L,mv=chapa([(cx,y0-70),(cx+22,y0+18),(cx+7,y0+8),(cx+7,yn-20),(cx-7,yn-20),(cx-7,y0+8),(cx-22,y0+18)],HH,W,9); poe(T,M,np.clip(L*1.25+.1,0,1),mv,0,0,5)
    for k in range(2): cv2.fillPoly(T,[np.int32([(cx+(-1)**k*6,yn-120),(cx+(-1)**k*24,yn-92),(cx+(-1)**k*24,yn-34),(cx+(-1)**k*6,yn-26)])],.72)
    # arco por cima da coronha, com a amarração
    ax=cx+s*env/2; ay=y0+38+flecha*np.abs(s)**2.0; ay-=np.where(np.abs(s)>.95,(np.abs(s)-.95)*420,0); tubo(T,M,np.stack([ax,ay],1),lambda q:np.interp(abs(q-.5)*2,[0,.75,.97,1],[grosso,grosso*.62,grosso*.40,grosso*.40]),'metal' if aco else 'madeira',None if aco else (lambda S,k:.66+.42*abs(np.sin(S/37+k*2))))
    for d in(-1,1):
        for q in(-1,0,1): cv2.line(T,(int(cx-d*lg*.95),int(y0+38+q*13-grosso-4)),(int(cx+d*lg*.95),int(y0+38+q*13+grosso+8)),.12,13,cv2.LINE_AA); cv2.line(T,(int(cx-d*lg*.95),int(y0+35+q*13-grosso-4)),(int(cx+d*lg*.95),int(y0+35+q*13+grosso+8)),.78,6,cv2.LINE_AA)
    t,m=esfera(int(lg*.52)); poe(T,M,t,m,int(cx-t.shape[0]/2),int(yn-t.shape[0]/2+6),6); cv2.rectangle(T,(int(cx-lg*.5),yn-3),(int(cx+lg*.5),yn+5),.08,-1)
    if guincho: # guincho na ponta: eixo com duas manivelas e as cordas
        yg=y0+comp-70; q=np.full(int(lg*5.2),15.); t,m=torno(q,['metal']*len(q),44,None,5); poe(T,M,t.T,m.T,int(cx-len(q)/2),yg-22,8)
        for sg in(-1,1):
            x=cx+sg*len(q)/2; tubo(T,M,np.stack([np.full(40,x),np.linspace(yg-sg*4,yg+sg*120,40)],1),lambda z:13,'metal'); t,m=torno(perfil(110,[(0,15),(.2,24),(.8,26),(1,17)]),['madeira']*110,64,None,8); poe(T,M,t.T,m.T,int(x-(0 if sg>0 else 110)),int(yg+sg*120-32),6)
            tubo(T,M,np.stack([np.linspace(cx+sg*lg*1.25,cx+sg*lg*.8,80),np.linspace(yg-10,yn+30,80)],1),lambda z:6,'couro',lambda S,k:.7+.7*abs(np.sin(S*np.pi/15)))
    else: tubo(T,M,np.stack([np.linspace(cx+lg*.86,cx+lg*1.35,40),np.linspace(yn+70,yn+70+comp*.17,40)],1),lambda z:11,'metal')
    return corta(T,M)
P['besta_leve']=lambda:besta(1750,1500,300,0,34,150,0,0)
P['besta_pesada']=lambda:besta(1800,1560,250,1,48,230,1,0)
P['besta_mao']=lambda:besta(1150,1120,230,1,34,0,0,1)
def _bru(T,M):
    y,x=np.where(M>.5); a,b,c,d=y.min(),y.max(),x.min(),x.max(); h,w=b-a,d-c; B=cv2.GaussianBlur(T,(0,0),6); yy,xx=np.mgrid[0:T.shape[0],0:T.shape[1]]; fy,fx=(yy-a)/h,(xx-c)/w
    e=((B<.30)&(fy<.115)&(fx>.28)&(fx<.72))|((B<.34)&(fy>.09)&(fy<.27)&((fx<.17)|(fx>.80))); e=cv2.morphologyEx(e.astype(np.uint8),cv2.MORPH_OPEN,np.ones((19,19))); M[cv2.dilate(e,np.ones((27,27)))>0]=0
    k,l,s,_=cv2.connectedComponentsWithStats((M>.5).astype(np.uint8)); M*=cv2.dilate((l==1+np.argmax(s[1:,4])).astype(np.uint8),np.ones((3,3)))
P['brunea']=sem('brunea',_bru)
def _bru(T,M): # manequim: três pedaços traçados à mão sobre as escamas
    k=1/1.46484375; f=lambda P:np.int32((np.array(P,float)*k+[829,228])*8)
    A=[(0,300),(170,330),(182,380),(188,440),(176,490),(160,540),(146,600),(146,640),(152,672),(190,690),(242,700),(246,716),(206,734),(198,760),(200,800),(203,940),(188,975),(120,980),(0,900)]
    B_=[(1500,300),(1232,372),(1244,430),(1262,490),(1274,540),(1284,598),(1280,614),(1240,616),(1190,606),(1162,612),(1162,694),(1200,716),(1236,722),(1226,760),(1222,900),(1210,960),(1500,960)]
    C=[(396,-40),(410,192),(440,218),(424,236),(462,286),(446,340),(470,346),(540,352),(610,362),(660,362),(690,352),(760,360),(775,362),(850,342),(930,322),(975,316),(972,268),(985,232),(1000,214),(1040,190),(1100,-40)]
    for P_ in(A,B_,C): cv2.fillPoly(M,[f(P_)],0.,cv2.LINE_AA,3)
P['brunea']=sem('brunea',_bru)

def _acol(T,M): # sem a haste do manequim e sem a cota de malha que aparece por baixo da barra
    k=2600/900; f=lambda P:np.int32((np.array(P,float)*k+[89,0])*8)
    cv2.fillPoly(M,[f([(0,-9),(286,-9),(286,62),(300,58),(340,53),(385,56),(406,64),(420,-9)])],0.,cv2.LINE_AA,3)
    cv2.fillPoly(M,[f([(176,905),(176,764),(215,771),(265,777),(310,786),(345,791),(358,791),(400,785),(450,776),(500,770),(520,768),(520,905)])],0.,cv2.LINE_AA,3)
P['acolchoada']=sem('acolchoada',_acol)
def LONGA(): # lâmina no comprimento de espada longa (a foto é de perto)
    T,M=F('espada_longa'); c=int(T.shape[0]*.24); e=lambda q:np.vstack([q[:c],np.clip(cv2.resize(q[c:],None,fx=1,fy=1.30,interpolation=cv2.INTER_CUBIC),0,1)]); return e(T),e(M)
def SABRE(): # a foto corta a lâmina: continua até a ponta
    T,M=F('sabre'); h,w=T.shape; q=T[h-160:h-8],M[h-160:h-8]; T,M=T[:h-8],M[:h-8]; h-=8; X=int(h*.95); r=[np.concatenate([v[::-1],v]) for v in q]; r=[np.tile(v,(X//len(v)+1,1))[:X] for v in r]; b=np.where(M[-1]>.5)[0]; cx=(b.min()+b.max())/2
    s=np.interp(np.arange(X),[0,X*.8,X*.95,X-1],[1,.62,.40,.02]); xx=np.arange(w)[None]; mx=((xx-cx)/s[:,None]+cx).astype(np.float32); my=np.repeat(np.arange(X)[:,None],w,1).astype(np.float32); t,m=[cv2.remap(np.ascontiguousarray(v),mx,my,cv2.INTER_LINEAR) for v in r]
    pr=np.clip(cv2.GaussianBlur(np.random.default_rng(3).random((X,1)).astype(np.float32),(0,0),25)*.0+1,0,1); return np.vstack([T,t*pr]),np.vstack([M,m])
VIRA={'espada_longa':LONGA,'sabre':SABRE}   # no museu a ponta aparece para baixo: todas ficam de ponta para cima
for n in('adaga','cimitarra','espada_curta','espada_longa','montante','sabre'): P[n]=(lambda f:lambda:tuple(q[::-1,::-1].copy() for q in f()))(VIRA.get(n,(lambda n:lambda:F(n))(n)))
@peca
def machado(): return haste(*F('machado',alt=900),1900,.9,seed=37,couro=(.72,.92))
def tira(M,k,o,Q): cv2.fillPoly(M,[np.int32((np.array(Q,float)*k+list(o))*8)],0.,cv2.LINE_AA,3)
def _malha(T,M): # pescoço e pernas do manequim
    tira(M,.86889,(632.25,92),[(216,130),(221,152),(219,170),(232,190),(244,207),(249,223),(285,226),(350,222),(372,218),(410,214),(465,218),(476,228),(520,226),(590,219),(640,227),(700,224),(716,206),(722,180),(730,166),(736,150),(728,134),(722,124),(690,-60),(230,-60)])
    tira(M,1.21778,(475.75,1998.1),[(100,133),(150,151),(200,164),(250,181),(300,199),(345,216),(392,226),(400,229),(520,228),(560,218),(640,211),(690,205),(720,194),(770,180),(830,172),(830,600),(100,600)])
def _malhap(T,M):
    tira(M,1.03333,(818.8,292),[(160,138),(156,160),(158,185),(153,215),(158,245),(160,262),(178,272),(198,272),(212,288),(212,304),(250,310),(285,302),(330,296),(365,306),(410,304),(440,306),(455,325),(470,336),(500,334),(500,318),(528,309),(555,292),(590,280),(625,268),(655,256),(692,250),(700,236),(696,215),(706,195),(706,170),(714,155),(722,142),(715,120),(600,-60),(290,-60),(160,110)])
P['malha']=sem('malha',_malha); P['malha_parcial']=sem('malha_parcial',_malhap)
def curva(T,M,fl): # entorta a lâmina para a direita, sem mexer na base
    h,w=T.shape; W=w+int(abs(fl))+20; u=1-np.arange(h)/h; dx=(fl*u**2.1).astype(np.float32)[:,None]; mx=np.arange(W,dtype=np.float32)[None]-dx-6; mx=np.repeat(mx,1,0); my=np.repeat(np.arange(h,dtype=np.float32)[:,None],W,1); mx=mx.astype(np.float32)
    return [np.clip(cv2.remap(np.ascontiguousarray(q),mx,my,cv2.INTER_CUBIC),0,1) for q in(T,M)]
def espada_jp(L,larg,fl,cab,C,est=1.,enrola=0,seed=91,ytang=2150,fino=1.):
    t,m=lamina('lam_katana',ytang,L,larg); T,M,(cx,cy)=cabo_jp(**{'cab':cab['cab'],'k':cab['k'],'tsuba':cab['ts'],'bainha':cab['ba'],'banda':cab['bd']}) if 0 else cabo_jp(cab['cab'],cab['k'],cab['ts'],cab['ba'],cab['bd'])
    e=C/est/(T.shape[0]-cy); T,M=esc(T,M,e); cx,cy=cx*e,cy*e; c=int(cy+.10*C/est); v=lambda q:np.vstack([q[:c],np.clip(cv2.resize(q[c:],None,fx=1,fy=est,interpolation=cv2.INTER_CUBIC),0,1)]); T,M=v(T),v(M)
    if fino!=1: z=lambda q:np.clip(cv2.resize(q,None,fx=fino,fy=1,interpolation=cv2.INTER_AREA),0,1); T,M=z(T),z(M); cx*=fino
    if enrola: # cordão na parte de baixo da lâmina, para a segunda pegada
        n=int(L*enrola); b=np.where(m[L-n//2]>.5)[0]; bl=b.max()-b.min(); W=int(bl*2); hh=espiral(n,W,int(bl*.42),5); g,q=torno(np.full(n,bl*.60),['couro']*n,W,relevo(hh),seed); a=np.zeros((L,m.shape[1]+W),np.float32); z=a.copy(); a[:,W//2:W//2+m.shape[1]]=t; z[:,W//2:W//2+m.shape[1]]=m; t,m=a,z; poe(t,m,g,q,int(W//2+(b.min()+b.max())/2-W/2),L-n)
        for yy in(L-n-6,): g,q=torno(np.full(30,bl*.66),['metal']*30,W,None,seed+1); poe(t,m,g,q,int(W//2+(b.min()+b.max())/2-W/2),yy)
    t,m=curva(t,m,fl); O,P_=nova(int(L+C+100),1800); X0=int(800-cx); Y0=int(L-cy); poe(O,P_,T,M,X0,Y0); b=np.where(m[-14]>.5)[0]; bl=b.max()-b.min(); poe(O,P_,t,m,int(800-(b.min()+b.max())/2),0)
    hh=int(bl*(.95 if not enrola else .5)); g,q=torno(np.full(hh,bl*.57),['metal']*hh,int(bl*1.4),None,seed+3); poe(O,P_,np.clip(g*1.1,0,1),q,int(800-g.shape[1]/2),int(L-hh*.86)); return corta(O,P_)
@peca
def katana(): return espada_jp(1750,1.,70,A_,650)
@peca
def odachi(): return espada_jp(2350,.86,470,B_,900,1.42,.20)
def bainha(n,ts,k,bd): # a bainha da mesma foto, em pé, com a boca para cima
    T,M=foto(n,1); y,x=np.where(M>.5); X,Y=x.min(),y.min(); T=norm(T,M); a=int(ts*k)+14; T=np.rot90(T[Y:,X+a:],-1).copy(); M=np.rot90(M[Y:,X+a:],-1).copy(); return corta(T,M)
@peca
def wakizashi(): # curta, ao lado da bainha dela
    t,m=espada_jp(1250,1.25,75,C_,520,ytang=1560,fino=.66); s,q=bainha('cabo_c',972,C_['k'],None); e=1330/s.shape[0]; s,q=esc(s,q,e); s,q=[np.clip(cv2.resize(z,None,fx=.74,fy=1,interpolation=cv2.INTER_AREA),0,1) for z in(s,q)]; O,P_=nova(1830,1500); poe(O,P_,s,q,610,330); poe(O,P_,t,m,260,20); return corta(O,P_)
@peca
def naginata(): # lâmina larga e bem curva na ponta, tsuba e haste longa
    t,m=lamina('lam_katana',1500,760,1.75); t,m=curva(t,m,190); O,P_=nova(H,900); r=np.interp(np.linspace(0,1,1660),[0,.004,.12,.121,.13,1],[27,31,30,33,30,27]); mt=faixas(['madeira']*1660,1660,[(0,.012,'metal'),(.118,.132,'metal'),(.97,1,'metal')]); hh=np.zeros((1660,90),np.float32); hh[20:200]=espiral(180,90,16,4); mt[20:200]=['couro']*180; T,M=torno(r,mt,90,relevo(hh),93); T=np.where(np.arange(1660)[:,None]>210,np.clip(T*.62+.55*np.clip(T-.6,0,1),0,1),T).astype(np.float32); poe(O,P_,T,M,305,740)
    b=np.where(m[-14]>.5)[0]; poe(O,P_,t,m,int(350-(b.min()+b.max())/2),0); g,q=torno(np.full(46,(b.max()-b.min())*.56),['metal']*46,150,None,95); poe(O,P_,g,q,275,724); q2=np.interp(np.linspace(0,1,26),[0,.2,.8,1],[76,88,88,76]); g,q=torno(q2,['metal']*26,190,None,96); poe(O,P_,g,q,255,764,4); return corta(O,P_)
