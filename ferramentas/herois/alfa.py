from PIL import Image; import numpy as np
from grade import B,N,arte
for n in N:
    r=Image.open(B+N[n]+'_recorte.png').convert('RGBA'); o0=Image.open(B+N[n]+'_original.jpg').convert('RGB'); s=2; r=r.resize((r.width//2,r.height//2),Image.LANCZOS)
    if r.size==o0.size: ox=oy=0
    else:
        def tenta(q,cands):
            a=np.asarray(o0.convert('L').resize((o0.width//q,o0.height//q),Image.BOX)).astype(float); R=r.resize((r.width//q,r.height//q),Image.BOX); g=np.asarray(R.convert('RGB').convert('L')).astype(float); m=np.asarray(R)[...,3]>230; best=None
            for x,y in cands:
                xx,yy=x//q,y//q
                if xx<0 or yy<0 or yy+g.shape[0]>a.shape[0]+1 or xx+g.shape[1]>a.shape[1]+1: continue
                w=a[yy:yy+g.shape[0],xx:xx+g.shape[1]]; h,l=w.shape; e=np.abs(w-g[:h,:l])[m[:h,:l]].mean()
                if best is None or e<best[0]: best=(e,x,y)
            return best
        e,x,y=tenta(8,[(x,y) for x in range(0,o0.width-r.width+9,8) for y in range(0,o0.height-r.height+9,8)]); e,ox,oy=tenta(1,[(X,Y) for X in range(max(0,x-9),x+10) for Y in range(max(0,y-9),y+10)]); print(n,'erro',round(e,2),ox,oy,r.size,o0.size)
    A=Image.new('L',o0.size); A.paste(r.getchannel('A'),(ox,oy))
    if A.size!=(864,1152): A=A.resize((864,round(A.height*864/A.width)),Image.LANCZOS); t=(A.height-1152)//2; A=A.crop((0,t,864,t+1152))
    A.save(n+'_a.png')
C=Image.new('RGB',(9*288,384*1+0))
for i,n in enumerate(N):
    o=Image.open(n+'_o.png'); f=Image.new('RGB',o.size,'#f0f'); f.paste(o,(0,0),Image.open(n+'_a.png')); C.paste(f.resize((288,384)),(i*288,0))
C.save('alfas.png')
