# junta as peças de cada personagem numa folha só e escreve src/herois-atlas.js
import sys,json,os,numpy as np
from PIL import Image
from ajuste import Z
D=sys.argv[1];ids=sys.argv[2:] or list(Z);J=D+'/src/herois-atlas.js'
A=json.loads(open(J).read().split('=',1)[1].rstrip(';\n')) if os.path.exists(J) else {}
for c in ids:
    f='h_'+c+'.npz';M=np.load(f if os.path.exists(f) else 'c_'+c+'.npz');R=[]   # h_ = com o cabelo separado (cabelo.py)
    for n in M.files:
        a=M[n][...,3];ys,xs=np.where(a>4);y0,y1,x0,x1=max(0,ys.min()-6),min(1152,ys.max()+7),max(0,xs.min()-6),min(864,xs.max()+7);R.append([n,int(x0),int(y0),int(x1-x0),int(y1-y0)])
    best=None
    for W in(1024,1280,1536,1792,2048):
        sky=[(0,0,W)];pos={}                      # contorno de cima: (x,y,largura)
        for r in sorted(R,key=lambda r:-r[4]):
            w,h=r[3]+4,r[4]+4;b=None
            for i,(x,_,_) in enumerate(sky):
                if x+w>W:continue
                y=max(s[1] for s in sky if s[0]<x+w and s[0]+s[2]>x)
                if b is None or y<b[1]:b=(x,y)
            if b is None:break
            x,y=b;pos[r[0]]=b;n=[]
            for s in sky:
                if s[0]<x:n.append((s[0],s[1],min(s[2],x-s[0])))
                if s[0]+s[2]>x+w:n.append((max(s[0],x+w),s[1],s[0]+s[2]-max(s[0],x+w)))
            sky=sorted(n+[(x,y+h,w)])
        else:
            H=max(s[1] for s in sky)
            if H<=2048 and(best is None or W*H<best[0]):best=(W*H,W,H,pos)
    _,W,H,pos=best;o=np.zeros((H,W,4),'uint8')
    for r in R:
        x,y=pos[r[0]];o[y:y+r[4],x:x+r[3]]=M[r[0]][r[2]:r[2]+r[4],r[1]:r[1]+r[3]];r+= [int(x),int(y)]
    Image.fromarray(o).save(f'{D}/heroi/{c}-c.webp',quality=86,alpha_quality=90,method=6)
    Image.open('f_'+c+'.png').save(f'{D}/heroi/{c}-f.webp',quality=84,method=6)
    A[c]=[W,H,R];print(c,W,H,os.path.getsize(f'{D}/heroi/{c}-c.webp')//1024,os.path.getsize(f'{D}/heroi/{c}-f.webp')//1024)
open(J,'w').write('/* GERADO por ferramentas/herois/empacota.py: folha [largura, altura, [[peça, x, y, larg, alt na arte, x, y na folha], ... de trás para a frente]] */\nwindow.HeroisAtlas='+json.dumps({c:A[c] for c in Z if c in A},separators=(',',':'))+';\n')
