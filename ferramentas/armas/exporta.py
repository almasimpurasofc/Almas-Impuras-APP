"""feito/*.png -> armas/<slug>.webp (em pé) e armas/m/<slug>.webp (quadro 176 px, comprida na diagonal) + src/itens-arte.js"""
import sys,os,json; D,R,*so=sys.argv[1:]; sys.path.insert(0,D+'/py'); sys.path.insert(0,D+'/scripts'); sys.argv=[sys.argv[0],D]
import cv2,numpy as np; from grava2 import gravura; from concurrent.futures import ProcessPoolExecutor
L=json.load(open(D+'/lista.json'))   # slug: [arquivo, nome, ângulo no quadro]
def um(s):
    a,n,g=L[s]; q=cv2.imread(f'{D}/feito/{a}.png',-1); T,M=q[...,0].astype(np.float32)/255,q[...,3].astype(np.float32)/255; h,w=T.shape
    o=gravura(T,M,900,4.6 if h/w>5 else 5.0); cv2.imwrite(f'{R}/armas/{s}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,52])
    if g: # gira o tom antes de gravar, para o traço ficar igual em todas
        l=int(np.hypot(h,w))+8; A=cv2.getRotationMatrix2D((w/2,h/2),-g,1); A[0,2]+=(l-w)/2; A[1,2]+=(l-h)/2; T,M=[np.clip(cv2.warpAffine(x,A,(l,l),flags=cv2.INTER_AREA),0,1) for x in(T,M)]; y,x=np.where(M>.4); T,M=[z[y.min():y.max()+1,x.min():x.max()+1] for z in(T,M)]
    # peça muito fina engrossa um pouco no quadro, senão some
    o=gravura(T,M,440,6.4); o=cv2.resize(o,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA) if max(o.shape)>180 else o; f=o.astype(np.float32); cv2.imwrite(f'{R}/armas/m/{s}.webp',f.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80]); return s,[round(h/w,2),n]
if __name__=='__main__':
    os.makedirs(R+'/armas/m',exist_ok=True); S=so or [s for s in L if os.path.exists(f'{D}/feito/{L[s][0]}.png')]
    with ProcessPoolExecutor(3) as e: r=dict(e.map(um,S))
    f=R+'/src/itens-arte.js'; old=json.loads(open(f).read().split('ART=')[1].rstrip().rstrip(';')) if so and os.path.exists(f) else {}; old.update(r)
    open(f,'w').write('// Gerado por ferramentas/armas/exporta.py: gravura = [altura ÷ largura, nome]. Origem: armas/FONTES.md\nconst ART='+json.dumps({k:old[k] for k in L if k in old},ensure_ascii=False,separators=(',',':'))+';\n'); print(len(r),'gravuras')
