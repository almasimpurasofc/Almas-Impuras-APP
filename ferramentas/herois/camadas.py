import sys,os,torch,numpy as np,cv2,json,time
from PIL import Image
from ajuste import P,Z,MOLE,FURO,FOLGA,LIVRE,EXT,COMPL,PONTA,LARGO,APAGA,SUAVE,CONTEXTO,CTXPOL
from pintura import PINTA
from seg import pol
torch.set_num_threads(2);os.environ['HF_HUB_OFFLINE']='1'
from transformers import VitMatteForImageMatting,VitMatteImageProcessor
from pymatting import estimate_foreground_ml
W,H=864,1152
vm=VitMatteForImageMatting.from_pretrained('hustvl/vitmatte-small-composition-1k').eval();vp=VitMatteImageProcessor.from_pretrained('hustvl/vitmatte-small-composition-1k')
lama=torch.jit.load('lama.pt',map_location='cpu').eval()
E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))
dil=lambda m,n:cv2.dilate(m.astype('uint8'),E(n))>0
ero=lambda m,n:cv2.erode(m.astype('uint8'),E(n))>0
def pinta(im,h):    # im 0..1 HxWx3, h buraco
    a=im.copy();a[h]=0;hh,ww=h.shape;ph,pw=-hh%8,-ww%8
    a=np.pad(a,((0,ph),(0,pw),(0,0)),'reflect');k=np.pad(h,((0,ph),(0,pw)),'reflect')
    with torch.no_grad():o=lama(torch.from_numpy(a.transpose(2,0,1)[None]).float(),torch.from_numpy(k[None,None]).float())[0].numpy().transpose(1,2,0)
    return o[:hh,:ww].clip(0,1)
def liso(im,k):   # cor dos vizinhos conhecidos, do perto para o longe
    o=np.zeros_like(im);w=np.zeros(k.shape);
    for sg in(2,5,12,30,80):
        b=cv2.GaussianBlur(k.astype('float32'),(0,0),sg);c=cv2.GaussianBlur((im*k[...,None]).astype('float32'),(0,0),sg)/np.maximum(b,1e-5)[...,None];q=np.clip(b*12,0,1)*(1-w);o+=c*q[...,None];w+=q
    return o/np.maximum(w,1e-5)[...,None]
def matte(im,tri):
    ys,xs=np.where(tri==.5)
    if not len(ys):return (tri>.6).astype(float)
    y0,y1,x0,x1=max(0,ys.min()-32),min(H,ys.max()+32),max(0,xs.min()-32),min(W,xs.max()+32)
    i=vp(images=Image.fromarray((im[y0:y1,x0:x1]*255).astype('uint8')),trimaps=Image.fromarray((tri[y0:y1,x0:x1]*255).astype('uint8'),'L'),return_tensors='pt')
    with torch.no_grad():a=vm(**i).alphas[0,0].numpy()[:y1-y0,:x1-x0]
    o=(tri>.6).astype(float);t=tri[y0:y1,x0:x1];s=o[y0:y1,x0:x1];s[t==.5]=a[t==.5];return o
for c in (sys.argv[1:] if __name__=='__main__' else []):
    t0=time.time();im=np.array(Image.open(c+'_o.png').convert('RGB')).astype(float)/255;M=np.load('m_'+c+'.npz');z=Z[c]
    m={n:M[n] for n in z};tot=np.zeros((H,W),bool);L=[];todos=np.logical_or.reduce([v for n,v in m.items() if n not in LIVRE.get(c,[])])
    for i,n in enumerate(z):
        fr=np.zeros((H,W),bool)
        for k in z[i+1:]:fr|=m[k]
        w=MOLE.get(c,{}).get(n,3);v=m[n]
        tri=np.full((H,W),0.);tri[dil(v,w)]=.5;tri[ero(v,max(2,w-2))]=1;tri[fr&~v]=0
        atras=~(v|fr);certo=v&~dil(atras,w);tri[certo]=1
        a=matte(im,tri);a[a<.03]=0
        F=estimate_foreground_ml(im,a)
        me=EXT.get(c,{}).get(n,11);k=np.pad(v,60);fecha=ero(dil(k,30),30)[60:-60,60:-60] if me<999 else v
        X=dil(fr,2)&~ero(v,2)&(fecha|dil(v,40)&(ero(todos,me) if me<999 else False)|dil(v,2)&~dil(atras,2))
        X|=fr&pol(COMPL.get(c,{}).get(n,[]))
        lig=dil(fr,2)&dil(v,2)&~dil(atras&~dil(fr,1),1)
        u=X&dil(fr,1);a2=np.maximum(a,cv2.GaussianBlur((u|v&dil(u,4)).astype('float32'),(0,0),.8)*dil(u,2));a2=np.where(lig,1,a2)
        if n in PONTA.get(c,{}):x9,l9=PONTA[c][n];a2=a2*np.clip((x9-np.arange(W))/l9,0,1)
        ys,xs=np.where(a2>.02);y0,y1,x0,x1=max(0,ys.min()-10),min(H,ys.max()+11),max(0,xs.min()-10),min(W,xs.max()+11)
        lg=LARGO.get(c,{}).get(n,2);ap=pol(APAGA.get(c,{}).get(n,[]));kn=ero(v,2)&~dil(fr,lg+1)&~ap
        if kn.sum()<200:kn=v&~dil(fr,1)
        cx=CONTEXTO.get(c,{}).get(n)
        if cx:
            am=np.logical_or.reduce([m[k] for k in cx]);q=CTXPOL.get(c,{}).get(n);am=am&pol(q) if q else am;ot=np.logical_or.reduce([m[k] for k in z if k!=n and k not in cx]+[np.logical_or.reduce([m[k] for k in cx])&~am]);kn=ero(v|am,2)&~dil(ot,lg+1)&~ap
        P2=pinta(im[y0:y1,x0:x1],~kn[y0:y1,x0:x1]);sv=SUAVE.get(c,{}).get(n)
        if sv:
            q=cv2.GaussianBlur((np.ones((H,W)) if sv==1 else pol(sv)*1.).astype('float32'),(0,0),2)[y0:y1,x0:x1,None];P2=P2*(1-q)+liso(im,kn)[y0:y1,x0:x1]*q
        G=F.copy()
        sub=(~v|dil(fr,2));s=(ap&v)[y0:y1,x0:x1]|sub[y0:y1,x0:x1]&(a[y0:y1,x0:x1]<.6)|dil(fr,lg)[y0:y1,x0:x1]&~kn[y0:y1,x0:x1]
        q=cv2.GaussianBlur(s.astype('float32'),(0,0),.8)[...,None];G[y0:y1,x0:x1]=F[y0:y1,x0:x1]*(1-q)+P2*q
        if (c,n) in PINTA:G,a2=PINTA[c,n](im,G,a2)
        L.append((n,G,a2));tot|=(a>.02)|v
    d=dil(tot,FOLGA.get(c,5))|pol(FURO.get(c,[]));fundo=pinta(im,d);q=cv2.GaussianBlur(d.astype('float32'),(0,0),1.5)[...,None];q=np.maximum(q,d[...,None]);fundo=im*(1-q)+fundo*q
    Image.fromarray((fundo*255).astype('uint8')).save('f_'+c+'.png')
    r=fundo.copy();np.savez_compressed('c_'+c+'.npz',**{n:np.dstack([(G.clip(0,1)*255).astype('uint8'),(a*255).clip(0,255).astype('uint8')]) for n,G,a in L})
    for n,G,a in L:r=r*(1-a[...,None])+G*a[...,None]
    e=np.abs(r-im).mean();Image.fromarray((np.hstack([fundo,r]).clip(0,1)*255).astype('uint8')).save('r_'+c+'.jpg',quality=90)
    # folha das peças em fundo magenta
    print(c,'erro',round(e*255,2),round(time.time()-t0),'s',flush=True)
