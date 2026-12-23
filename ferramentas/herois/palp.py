# pele limpa (sem os olhos) + distâncias das pálpebras, medidas em cada desenho (mesma técnica da Amalia)
from PIL import Image,ImageDraw
import numpy as np,json
Z=4
# c = linha de cima do olho aberto, f = onde a pálpebra encosta ao fechar, g = grossura dos cílios, m = quanto acima da linha apagar
OL=dict(
 naim=[dict(c=[(413.5,489),(416,486),(419,483.6),(423,482),(427,481)],f=[(413.5,489.6),(416.5,492),(420,492.6),(423.5,489.4),(427,482.5)],g=.95,m=2.6)],
 frilah=[dict(c=[(353,275.5),(358,272.5),(365,271.5),(372,272),(378,273.5),(383,276.5)],f=[(353,276),(359,279.2),(366,281),(373,280.5),(379,278.5),(383,277)],g=1.5,m=3),
         dict(c=[(403,267),(407,261.5),(412,258.5),(418,256),(424,253),(428,250.5)],f=[(403,267.6),(408,269),(414,268),(420,264),(425,257.5),(428,251)],g=1.5,m=3)],
 zinnie=[dict(c=[(498,322),(502,319),(507.5,317.3),(514,316.6),(519,317),(523,318)],f=[(498,322.5),(502,325.3),(507.5,326.8),(513,325.4),(518.5,322),(523,318.4)],g=1.1,m=2),
         dict(c=[(471,330),(475,328.3),(479,328.2),(483.5,329)],f=[(471,333),(475,336.2),(479,336),(483.5,331)],g=.9,m=1.6)],
 caelrion=[dict(c=[(371.5,109.5),(376,106.2),(381.5,104.2),(387,103.4),(390.5,104.3)],f=[(371.5,110),(376,111.5),(381.5,111.6),(386.5,109.3),(390.5,104.8)],g=.95,m=1.8)],
 calliope=[dict(c=[(395.5,231),(398.7,228),(403,226.3),(408,227),(412,230)],f=[(395.5,231.5),(399,234),(403,235),(408,234),(412,230.5)],g=.7,m=1.4),
           dict(c=[(439,219),(442.5,215),(447.5,212.3),(453,211.6),(458.5,212.8)],f=[(439,219.5),(444,220.8),(449.5,219.3),(455,216.3),(458.5,213.2)],g=.7,m=1.4)],
 jafivh=[dict(c=[(404.5,138.5),(410.5,135.6),(417,134.6),(421.5,136),(424.5,139.5)],f=[(404.5,139),(410.5,141),(417,142),(421.5,141.8),(424.5,140)],g=.9,m=1.8),
         dict(c=[(443.6,139.8),(447.4,137),(452.4,135.6),(457.4,137.3),(460.5,139.8)],f=[(443.6,140.2),(448,142.6),(452.6,143.9),(457.4,142.6),(460.5,140.2)],g=.9,m=1.8)],
 kanzai=[dict(c=[(351,107),(355,104),(360,102),(365.5,102)],f=[(351,107.8),(355,108),(360,106.3),(365.5,102.6)],g=1.05,m=1.6),
         dict(c=[(385,95),(391,93.2),(397.5,92),(404,91.5)],f=[(385,97),(391,97.7),(398,96.2),(404,92)],g=1.05,m=1.6)])
def enche(a,m):
    if min(m.shape)>24:
        H,W=m.shape[0]//2*2,m.shape[1]//2*2; k=(~m[:H,:W]).astype(float); q=lambda z:z[::2,::2]+z[1::2,::2]+z[::2,1::2]+z[1::2,1::2]; n=q(k); s=np.stack([q(a[:H,:W,i]*k) for i in range(3)],-1)/np.maximum(n,1)[...,None]
        b=enche(s,n==0); b=np.repeat(np.repeat(b,2,0),2,1); b=np.pad(b,((0,m.shape[0]-H),(0,m.shape[1]-W),(0,0)),mode='edge'); a=np.where(m[...,None],b,a)
    for _ in range(300):
        p=np.pad(a,((1,1),(1,1),(0,0)),mode='edge'); a=np.where(m[...,None],(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4,a)
    return a
J={};prova=[]
for n,O in OL.items():
    xs=[p[0] for o in O for p in o['c']+o['f']]; ys=[p[1] for o in O for p in o['c']+o['f']]
    x0,y0=int(min(xs))-6,int(min(ys))-9; w=(int(max(xs))+7-x0+1)//2*2; h=(int(max(ys))+8-y0+1)//2*2
    im=Image.open(n+'.webp').convert('RGB').resize((864*Z,1152*Z),Image.LANCZOS).crop((x0*Z,y0*Z,(x0+w)*Z,(y0+h)*Z)); a=np.asarray(im).astype(float); a0=a.copy()
    Y,X=np.mgrid[0:h*Z,0:w*Z]; X=(X+.5)/Z+x0; Y=(Y+.5)/Z+y0
    def curva(ps):
        x=np.array([p[0] for p in ps],float); y=np.array([p[1] for p in ps],float); g=np.gradient(y,x)
        X1=np.clip(X,x[0],x[-1]); i=np.clip(np.searchsorted(x,X1)-1,0,len(x)-2); d=x[i+1]-x[i]; t=(X1-x[i])/d
        return (2*t**3-3*t**2+1)*y[i]+(t**3-2*t**2+t)*d*g[i]+(3*t**2-2*t**3)*y[i+1]+(t**3-t**2)*d*g[i+1]
    R=np.full(X.shape,.5);G=R.copy();B=np.zeros(X.shape);bur=np.zeros(X.shape,bool)
    for o in O:
        c,f=curva(o['c']),curva(o['f']); a1,b1=o['c'][0][0],o['c'][-1][0]; t=np.clip((X-a1)/(b1-a1),0,1)
        z=(X>a1-3)&(X<b1+3)&(Y>c-7)&(Y<f+5); inc=np.cos(np.arctan(np.gradient(f,axis=1)*Z))
        R[z]=((Y-c)*inc/32+.5)[z]; G[z]=((Y-f)*inc/32+.5)[z]
        gr=o['g']*(.35+.65*np.sin(np.pi*np.clip(t*.92+.04,0,1))**.7); fora=np.clip(1-np.maximum(a1-X,X-b1)/1.2,0,1)
        B[z]=(gr/2*fora*np.clip((Y-(c-o['m']-1.2))/1,0,1)*np.clip((f+4-Y)/2,0,1))[z]
        bur|=(X>a1-1.2)&(X<b1+1.4)&(Y>c-o['m'])&(Y<f+1.3)
    a=enche(a,bur); a=np.where(bur[...,None],a+np.random.default_rng(1).normal(0,.9,a.shape[:2])[...,None],a)
    L=np.concatenate([a,np.stack([R,G,B],-1)*255],1).clip(0,255).round().astype('uint8'); Image.fromarray(L).save(n+'-p.webp',lossless=True,quality=100,method=6); J[n]=[x0,y0,w,h]
json.dump(J,open('olhos.json','w')); print(json.dumps(J))
