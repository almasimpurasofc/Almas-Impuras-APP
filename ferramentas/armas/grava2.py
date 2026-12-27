"""feito/<nome>.png -> gravura sépia. grava2.py D saida lado passo nomes"""
import sys; D=sys.argv[1]; sys.path.insert(0,D+'/py')
import cv2,numpy as np,os
from concurrent.futures import ProcessPoolExecutor
def gravura(T,M,S,p):
    k=S/max(T.shape); k=min(k,1.6); f=lambda x:cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); T,M=np.clip(f(T),0,1),np.clip(f(M),0,1); b=int(p*2)+3; T=cv2.copyMakeBorder(T,b,b,b,b,cv2.BORDER_REPLICATE); M=cv2.copyMakeBorder(M,b,b,b,b,cv2.BORDER_CONSTANT,value=0); h,w=T.shape
    B=lambda x,s:cv2.GaussianBlur(x,(0,0),s); BM=lambda x,s:B(x*M,s)/(B(M,s)+1e-3)
    # contraste local só dentro da peça
    m1=BM(T,p*9); s1=np.sqrt(np.maximum(BM((T-m1)**2,p*9),1e-4)); L=.5+.26*(T-m1)/(s1+.05)+.55*(m1-.5); L=np.clip(L,0,1); v=L[M>.6]; a,c=np.percentile(v,[1.5,98.5]); L=np.clip((L-a)/(c-a+1e-6),0,1); Ls=BM(L,p*.55)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); vol=BM(T,p*2.2)
    def linhas(ang,passo,lim,forca,desvio):
        t=np.deg2rad(ang); fase=(xx*np.cos(t)+yy*np.sin(t))/passo+desvio*vol; tri=np.abs((fase%1)*2-1); esp=np.clip((lim-Ls)/lim,0,1)**.85*.92; borda=2.2/passo; return np.clip((esp-tri)/borda+.5,0,1)*(esp>.03)*forca
    ink=1-(1-linhas(52,p,.80,.92,3.0))*(1-linhas(-38,p,.46,.88,-3.0))*(1-linhas(8,p*.9,.20,.8,2.0))
    ink=1-(1-ink)*(1-np.clip((.13-Ls)/.13,0,1)*.9)
    # traço dos detalhes (só o lado escuro) e contorno
    dg=BM(L,p*.22+.3)-BM(L,p*.62+.6); tr=np.clip(-dg*13-.22,0,1); ink=1-(1-ink)*(1-tr*.92); claro=np.clip(dg*9-.45,0,1); ink*=1-claro*.85
    dt=cv2.distanceTransform((M>.5).astype(np.uint8),cv2.DIST_L2,5); g=p*.30+.35; con=np.clip(g+.6-dt,0,1)*(dt>0); ink=np.maximum(ink,con*.96)
    R=np.array([24,38,58],np.float32); C=np.array([176,208,230],np.float32); base=C*(.78+.24*Ls[...,None]); cor=base*(1-ink[...,None]*.95)+R*ink[...,None]*.95; al=np.clip((B(M,.7)-.32)/.4,0,1)
    y,x=np.where(al>.02); return np.dstack([np.clip(cor,0,255),al*255]).astype(np.uint8)[max(0,y.min()-2):y.max()+3,max(0,x.min()-2):x.max()+3]
def um(a):
    n,sai,S,p=a; q=cv2.imread(f'{D}/feito/{n}.png',-1); o=gravura(q[...,0].astype(np.float32)/255,q[...,3].astype(np.float32)/255,S,p); cv2.imwrite(f'{D}/{sai}/{n}.png',o); return n
if __name__=='__main__':
    sai,S,p,*N=sys.argv[2:]; os.makedirs(f'{D}/{sai}',exist_ok=True); N=N or [x[:-4] for x in os.listdir(D+'/feito')]
    with ProcessPoolExecutor(2) as e: list(e.map(um,[(n,sai,int(S),float(p)) for n in N]))
