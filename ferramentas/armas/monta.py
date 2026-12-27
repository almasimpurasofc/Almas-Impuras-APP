"""Junta foto recortada + cabo no comprimento certo -> feito/<nome>.png (tom + máscara)"""
import sys; D=sys.argv[1]; sys.path.insert(0,D+'/py'); sys.path.insert(0,D+'/scripts')
import cv2,numpy as np
from torno import torno,relevo,perfil,ruido,faixas,poe,nova,grava,espiral,tubo,esfera,luz,suave,chapa
def guiado(I,p,r,e):
    b=lambda x:cv2.blur(x,(r,r)); mI,mp=b(I),b(p); a=(b(I*p)-mI*mp)/(b(I*I)-mI*mI+e); c=mp-a*mI; return b(a)*I+b(c)
def foto(n,comp=1,lim=.5):
    im=cv2.imread(f'{D}/foto/{n}.jpg'); m=cv2.imread(f'{D}/mask/{n}.png',0).astype(np.float32)/255; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    q=np.clip(guiado(g,m,9,1e-3),0,1); m=np.where((m>.03)&(m<.97),q,m); B=(m>lim).astype(np.uint8); k,l,s,_=cv2.connectedComponentsWithStats(B)
    if k>1: o=1+np.argsort(-s[1:,4])[:comp]; m=m*cv2.dilate(np.isin(l,o).astype(np.uint8),np.ones((5,5)))
    return g,np.clip((m-.35)/.4,0,1)
def corta(T,M,m=4):
    y,x=np.where(M>.3); a,b,c,d=max(0,y.min()-m),y.max()+m,max(0,x.min()-m),x.max()+m; return T[a:b,c:d],M[a:b,c:d]
def gira(T,M,a):
    h,w=T.shape; L=int(np.hypot(h,w))+4; A=cv2.getRotationMatrix2D((w/2,h/2),a,1); A[0,2]+=(L-w)/2; A[1,2]+=(L-h)/2; f=lambda x:cv2.warpAffine(x,A,(L,L),flags=cv2.INTER_CUBIC); return corta(np.clip(f(T),0,1),np.clip(f(M),0,1))
def esc(T,M,k): f=lambda x:cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); return np.clip(f(T),0,1),np.clip(f(M),0,1)
def norm(T,M): v=T[M>.6]; a,b=np.percentile(v,[2,98]); return np.clip((T-a)/(b-a+1e-6),0,1)*.92+.04
def aprumo(T,M): # deixa o eixo da peça na vertical
    y,x=np.where(M>.5); c=np.cov(np.stack([x,y])); w,v=np.linalg.eigh(c); e=v[:,1]; a=np.degrees(np.arctan2(e[0],e[1])); a=(a+90)%180-90; return gira(T,M,-a)
def base(M,n=30):
    m=M[-n-6:-6].mean(0); x=np.where(m>.5)[0]; return (x.min()+x.max())/2,(x.max()-x.min()+1)/2
def haste(T,M,total,cor=1.0,ferr=True,couro=None,seed=3,anel=False,afina=.94,corta_baixo=0,larg=None):
    """T,M = ponta com o cabo saindo embaixo; continua o cabo até 'total' px de altura"""
    if corta_baixo: T,M=T[:-corta_baixo],M[:-corta_baixo]
    c,r=base(M); h0=T.shape[0]; h=total-h0+40; lg=larg or r; w=int(lg*2+30); y=np.linspace(0,1,h); R=np.interp(y,[0,1],[lg,lg*afina]); mt=['madeira']*h; H=np.zeros((h,w),np.float32)
    if ferr: R[int(-lg*4.5):]+=lg*.12; mt[int(h-lg*4.5):]=['metal']*(h-int(h-lg*4.5)); f=int(lg*2.2); R[-f:]*=np.sqrt(np.clip(1-np.linspace(0,.93,f)**2,0,1))
    if couro:
        a,b=int(couro[0]*total)-h0+40,int(couro[1]*total)-h0+40; mt[a:b]=['couro']*(b-a); R[a:b]+=lg*.1; H[a:b]=espiral(b-a,w,max(10,lg*.9),lg*.22)
    t,m=torno(R,mt,w,relevo(H),seed); t=np.clip(t*cor,0,1); W=max(T.shape[1],int(c+w)+4); esq=max(0,int(w/2-c)+4); O,P=nova(total,W+esq); poe(O,P,t,m,int(round(esq+c-w/2)),h0-40)
    if anel: # virola que cobre a emenda
        k=int(lg*2.4); q=np.full(k,lg*1.22); q[:4]=q[-4:]=lg*1.1; q[k//2-4:k//2+4]=lg*1.32; t2,m2=torno(q,['metal']*k,int(lg*3+12),None,9); 
    a=M.copy(); a[-36:]*=np.linspace(1,0,36)[:,None]**.8; a=np.where(M>0,a,0); O[:h0,esq:esq+T.shape[1]]=O[:h0,esq:esq+T.shape[1]]*(1-a)+T*a; P[:h0,esq:esq+T.shape[1]]=np.maximum(P[:h0,esq:esq+T.shape[1]],M)
    if anel: poe(O,P,t2,m2,int(esq+c-t2.shape[1]/2),h0-k//2-10,5)
    return corta(O,P)
def F(n,comp=1,alt=None,prumo=False,ang=0):
    T,M=foto(n,comp); T=norm(T,M); T,M=corta(T,M)
    if ang: T,M=gira(T,M,ang)
    if prumo: T,M=aprumo(T,M)
    return esc(T,M,alt/T.shape[0]) if alt else (T,M)
P={}
def peca(f): P[f.__name__]=f; return f
for a,b in dict(adaga='adaga',maca='maca',machadinha='machadinha',manopla='manopla',martelo_leve='martelo_leve',cimitarra='cimitarra',espada_curta='espada_curta',espada_longa='espada_longa',martelo='martelo',montante='montante',broquel='broquel',escudo_medio='escudo_medio',escudo_corpo='escudo_corpo',mangual='mangual',funda='funda',besta_mao='besta_mao',besta_leve='besta_leve',besta_b='besta_b',besta_c='besta_c',besta_d='besta_d',acolchoada='acolchoada',couro='couro',couro_b='couro_b',couro_batido='couro_batido',peles='peles',brunea='brunea',malha_parcial='malha_parcial',peitoral='peitoral',placas_parcial='placas_parcial',malha='malha',malha_b='malha_b',talas='talas',completa='completa',dardo='dardo',dardo_b='dardo_b',arco_curto='arco_curto').items(): P[a]=(lambda n:lambda:F(n))(b)
if __name__=='__main__':
    import os
    exec(open(D+'/scripts/extras.py').read())
    for n in (sys.argv[2].split(',') if len(sys.argv)>2 else P):
        try: T,M=P[n](); grava(n,T,M)
        except Exception as e: print(n,'ERRO',type(e).__name__,str(e)[:160])
