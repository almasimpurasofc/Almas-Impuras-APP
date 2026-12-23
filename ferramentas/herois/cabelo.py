"""Separa o cabelo da peça 'cabeca' para ele balançar sem puxar o rosto. Lê c_<id>.npz (camadas.py), grava h_<id>.npz e t_<id>.jpg para conferir.
tras: mechas ao lado do rosto, desenhadas ATRÁS dele e continuadas por baixo; frente: franja sobre o rosto, com a pele refeita embaixo.
pol = onde está a mecha; raiz = linha(s) onde ela nasce, com r pontos de mistura; cor = o que é cabelo dentro do polígono; rosto = até onde a pele existe por baixo."""
import sys,numpy as np,cv2
azul=lambda q:(q[...,2]-q[...,0]>.085)|(q.mean(2)<.36)
escuro=lambda q:q.mean(2)<.36
ruivo=lambda q:(q[...,0]-q[...,2]>.16)|(q.mean(2)<.33)
CAB={
'naim':dict(frente=dict(pol=[[(366,448),(400,444),(440,440),(478,455),(464,466),(456,468),(456,478),(461,490),(467,500),(473,515),(464,512),(455,502),(446,493),(442,488),(442,506),(436,503),(434,490),(430,478),(424,473),(414,474),(409,478),(413,489),(405,484),(408,493),(404,504),(406,514),(396,524),(386,522),(388,505),(376,502),(366,480)]],raiz=[[(366,452),(402,448),(436,446),(478,462)]],r=12,borda=3,cor=ruivo,tudo=[[(360,452),(394,458),(403,470),(409,482),(411,491),(403,500),(403,524),(360,530)]],liso=(466,.5),rosto=[(380,425),(500,400),(500,540),(395,540),(400,506),(410,492),(408,480),(402,468),(393,456)])),
'kanzai':dict(tras=dict(pol=[[(316,74),(342,78),(346,90),(345,104),(350,116),(353,128),(357,140),(362,152),(365,192),(316,192)],[(423,112),(431,124),(438,116),(447,118),(492,150),(492,192),(424,192),(424,160),(421,138)]],raiz=[[(316,82),(347,84)],[(421,115),(447,117)]],r=13,sob=(.05,.04,.05),passa=8),
 frente=dict(pol=[[(364,58),(378,56),(385,66),(387,80),(387,98),(386,107),(381,114),(373,117),(373,110),(378,106),(380,98),(378,87),(374,74)]],raiz=[[(362,60),(381,60)]],r=8,cor=escuro)),
'caelrion':dict(tras=dict(pol=[[(276,100),(335,66),(352,50),(372,54),(376,68),(367,82),(367,100),(368,113),(373,127),(382,144),(394,157),(402,164),(414,166),(417,176),(405,182),(398,192),(385,218),(330,218),(330,168),(276,168)],[(464,92),(470,80),(482,68),(494,90),(534,180),(534,206),(445,206),(443,190),(446,170),(452,155),(455,135),(456,120),(462,108)]],raiz=[[(345,54),(378,66)],[(463,90),(488,76)]],r=13,livre=[[(392,156),(432,150),(432,164),(442,164),(442,220),(392,220)]]),
 frente=dict(pol=[[(402,54),(425,54),(446,58),(465,70),(464,88),(456,93),(449,101),(440,107),(431,113),(429,119),(430,132),(421,124),(419,116),(412,123),(408,137),(402,128),(405,115),(396,114),(384,121),(387,109),(394,101),(400,90),(406,80),(407,68)]],raiz=[[(402,56),(425,58),(445,61),(464,76)]],r=12,cor=azul,borda=4)),
'amalia':dict(tras=dict(pol=[[(480,294),(478,315),(477,335),(470,350),(463,366),(462,390),(470,420),(478,490),(575,490),(575,300),(516,280)],[(352,296),(389,293),(388,312),(388,332),(393,348),(404,362),(417,374),(402,392),(345,398),(340,380)]],raiz=[[(478,298),(520,284)],[(350,302),(391,297)]],r=14)),
'frilah':dict(tras=dict(pol=[[(334,238),(352,246),(351,262),(353,278),(358,292),(364,306),(372,320),(360,336),(318,346),(318,325),(335,310),(340,280),(334,254)]],raiz=[[(332,244),(355,249)]],r=12),
 frente=dict(pol=[[(405,288),(420,281),(443,307),(457,314),(470,306),(480,325),(470,347),(440,345),(431,333),(429,322),(423,317)]],raiz=[[(468,298),(482,326)]],r=11)),
'jafivh':dict(tras=dict(pol=[[(288,118),(345,110),(360,119),(376,121),(384,112),(395,126),(399,143),(393,155),(395,170),(399,186),(402,200),(395,228),(288,228)],[(465,112),(468,130),(467,150),(464,168),(456,184),(447,196),(436,228),(498,228),(494,120),(480,108)]],raiz=[[(345,112),(368,122),(386,114),(398,126)],[(462,114),(484,110)]],r=15),
 frente=dict(pol=[[(386,106),(396,90),(420,78),(447,82),(450,108),(443,118),(428,124),(413,132),(403,141),(395,147),(388,130)]],raiz=[[(384,124),(388,108),(402,92),(446,86)]],r=14,liso=(116,.36,.74))),
'zinnie':dict(tras=dict(pol=[[(446,288),(473,290),(470,310),(468,328),(473,345),(479,360),(484,374),(490,388),(494,430),(446,430)]],raiz=[[(446,298),(475,292)]],r=14),
 frente=dict(pol=[[(496,290),(518,300),(523,314),(523,350),(521,380),(521,406),(531,406),(541,394),(554,374),(561,354),(563,335),(562,314),(562,298),(530,280)]],raiz=[[(494,291),(530,290),(564,303)]],r=16,cor=lambda q:q.mean(2)<.40,rosto=[(440,240),(620,240),(620,330),(567,348),(548,374),(522,396),(500,400),(470,380)])),
'calliope':dict(tras=dict(pol=[[(314,226),(345,215),(372,218),(399,194),(398,215),(396,240),(397,262),(402,284),(398,300),(412,330),(430,432),(368,432),(372,312),(332,306),(314,250)],[(472,203),(474,225),(472,240),(468,258),(462,275),(470,290),(545,290),(545,250),(508,196),(490,194)]],raiz=[[(314,230),(346,222),(374,224),(400,200)],[(470,205),(508,198)]],r=15,menos=[[(340,212),(353,217),(365,234),(365,244),(351,239),(344,226)]]),
 frente=dict(pol=[[(393,150),(414,146),(422,154),(407,165),(402,178),(401,195),(404,207),(413,215),(399,213),(388,201),(380,181),(383,161)]],raiz=[[(381,164),(397,148),(422,151)]],r=12)),
}
def faz(c):
    from camadas import pinta,liso,matte,dil,ero,H,W,estimate_foreground_ml
    from seg import pol
    from PIL import Image
    d=CAB[c];M=np.load(f'c_{c}.npz');im=np.array(Image.open(c+'_o.png').convert('RGB')).astype(float)/255
    f=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));bl=lambda q,g:cv2.GaussianBlur(q.astype('float32'),(0,0),g)
    def longe(ls,r):
        m=np.ones((H,W),'uint8')
        for l in ls:cv2.polylines(m,[np.int32(l)],False,0,1)
        return f(cv2.distanceTransform(m,cv2.DIST_L2,5)/r)
    G=M['cabeca'][...,:3]/255.;A=M['cabeca'][...,3]/255.;novo={}
    def corta(h):
        ys,xs=np.where(h);return np.s_[max(0,ys.min()-60):ys.max()+60,max(0,xs.min()-60):xs.max()+60]
    F=d.get('frente');mf=np.zeros((H,W),bool)
    if F:
        m=pol(F['pol'])
        if 'cor' in F:m&=F['cor'](im)
        if 'tudo' in F:m|=pol(F['tudo'])&(A>.3)
        m=ero(dil(m,1),1);n,lb,st,_=cv2.connectedComponentsWithStats(m.astype('uint8'));m=np.isin(lb,[i for i in range(1,n) if st[i,4]>25])&(A>.3);mf=m
        t=np.where(ero(m,1),1.,np.where(dil(m,2),.5,0.));a=matte(im,t);a[a<.04]=0;a=np.minimum(a,A);C=estimate_foreground_ml(im,a);lo=longe(F['raiz'],F['r'])
        h=dil(m,F.get('borda',3))&(lo>.55);s=corta(h);P=pinta(im[s],h[s]);q=bl(h&~(lo<.7),1.)[...,None]
        if 'liso' in F:
            yl,br,tom=(*F['liso'],1)[:3];u=f((np.mgrid[0:H,0:W][0]-yl+4)/8.)[...,None][s];P=P*(1-u)+liso(im,~dil(m,4)&(A>.9)&(im.mean(2)>br)&(im.mean(2)<.85))[s]*u*tom
        G2=G.copy();G2[s]=G[s]*(1-q[s])+P*q[s]
        if 'rosto' in F:A=np.where(h|pol(F.get('tudo',[])),A*bl(pol([F['rosto']]),1.),A)
        novo['franja']=(C,a*lo);G=G2
    T=d.get('tras')
    if T:
        m=pol(T['pol'])&~mf&~pol(T.get('menos',[]));lo=longe(T['raiz'],T['r']);m1=bl(m,.7)*lo;b=(A>.5)&~m
        e=dil(m,T.get('passa',15))&b&~pol(T.get('livre',[]));k=m&~dil(b,2)&(M['cabeca'][...,3]>200);s=corta(dil(m,15));P=liso(im,k)[s]*.94;P=P*0+np.array(T['sob']) if 'sob' in T else P
        C=(M['cabeca'][...,:3]/255.).copy();q=bl(dil(e,1),.8)[...,None]*(1-bl(ero(m,1),.6)[...,None]);C[s]=C[s]*(1-q[s])+P*q[s]
        at=np.where(dil(e,2),bl(m|e,.8),bl(m,.7)*(M['cabeca'][...,3]/255.));novo['cabelo']=(C,at);A=A*(1-m1)
    j=lambda C,a:np.dstack([(C.clip(0,1)*255).astype('uint8'),(a.clip(0,1)*255).astype('uint8')])
    O={}
    for n in M.files:
        if n=='cabeca':
            if 'cabelo' in novo:O['cabelo']=j(*novo['cabelo'])
            O['cabeca']=j(G,A)
            if 'franja' in novo:O['franja']=j(*novo['franja'])
        else:O[n]=M[n]
    np.savez_compressed(f'h_{c}.npz',**O)
    # conferência: montagem igual à arte? e as peças soltas
    def monta(R,r):
        for n in R:r=r*(1-R[n][...,3:]/255.)+R[n][...,:3]/255.*(R[n][...,3:]/255.)
        return r
    r0=np.array(Image.open('f_'+c+'.png').convert('RGB'))/255.;u=monta({n:M[n] for n in M.files},r0);v=monta(O,r0);mg=np.ones((H,W,3))*[.8,0,.8]
    ys,xs=np.where(M['cabeca'][...,3]>20);w=max(np.ptp(ys),np.ptp(xs))+16;y,x=max(0,ys.min()-8),max(0,xs.min()-8)
    ps=[v]+[monta({n:O[n]},mg) for n in('cabeca','cabelo','franja') if n in O]
    Image.fromarray((np.hstack([cv2.resize(p[y:y+w,x:x+w],(450,450),interpolation=cv2.INTER_CUBIC) for p in ps]+[np.ones((450,450*(4-len(ps)),3))*.2]).clip(0,1)*255).astype('uint8')).save(f't_{c}.jpg',quality=92)
    print(c,'difere da montagem anterior',round(np.abs(u-v).max(2)[y:y+w,x:x+w].mean()*255,2),flush=True)
if __name__=='__main__':
    for c in sys.argv[1:] or CAB:faz(c)
