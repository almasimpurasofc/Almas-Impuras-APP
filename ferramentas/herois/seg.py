import sys,os,torch,numpy as np,cv2,pickle
from PIL import Image,ImageDraw
from pecas import P
import ajuste
torch.set_num_threads(4)
os.environ['HF_HOME']=os.getcwd()+'/hf'
from transformers import Sam2Model,Sam2Processor
W,H=864,1152
R='facebook/sam2.1-hiera-large'
def pol(ps):
    m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
    for p in ps:d.polygon([tuple(x) for x in p],fill=1)
    return np.array(m)>0
def prop(m,b):   # tira ciscos e furinhos
    m=m.astype('uint8')
    for v in(1,0):
        n,l,s,_=cv2.connectedComponentsWithStats((m==v).astype('uint8'),connectivity=4)
        for i in range(1,n):
            if s[i,4]<b:m[l==i]=1-v
    return m>0
def faz(ids):
    mod=Sam2Model.from_pretrained(R).eval();pr=Sam2Processor.from_pretrained(R)
    for c in ids:
        im=Image.open(c+'_o.png').convert('RGB');f='emb_'+c+'.pkl'
        if os.path.exists(f):E=pickle.load(open(f,'rb'))
        else:
            with torch.no_grad():E=mod.get_image_embeddings(pr(images=im,return_tensors='pt')['pixel_values'])
            pickle.dump(E,open(f,'wb'))
        M=[]
        for l in P[c]:
            if l.get('alfa'):m=np.array(Image.open(c+'_a.png'))>127
            elif l['p']:
                kw=dict(input_points=[[l['p']+l['q'] and [list(map(float,x)) for x in l['p']+l['q']]]],input_labels=[[[1]*len(l['p'])+[0]*len(l['q'])]])
                if l['b']:kw['input_boxes']=[[list(map(float,l['b']))]]
                i=pr(images=im,return_tensors='pt',**kw);i.pop('pixel_values')
                with torch.no_grad():o=mod(image_embeddings=E,multimask_output=l['k'] is not None,**i)
                a=o.pred_masks[0,0];a=a[l['k'] or 0][None,None]
                m=torch.nn.functional.interpolate(a,(H,W),mode='bicubic')[0,0].numpy()>0
            else:m=np.zeros((H,W),bool)
            if 'dentro' in l:m&=pol(l['dentro'])
            if 'pola' in l:m|=pol(l['pola'])&(np.array(Image.open(c+'_a.png'))>127)
            if 'mais' in l:m|=pol(l['mais'])
            if 'chave' in l:
                q=np.array(im).astype(float)/255;m|=pol(l['chave'])&(q[...,0]-q[...,2]>.17)&(q.mean(2)>.27)
            if 'preto' in l:m|=cv2.dilate((pol(l['preto'])&(np.array(im).mean(2)<95)).astype('uint8'),np.ones((2,2)))>0
            if 'claro' in l:m|=cv2.dilate((pol(l['claro'])&(np.array(im).mean(2)>98)).astype('uint8'),np.ones((2,2)))>0
            if 'sombra' in l:m|=pol(l['sombra'])&(np.array(im).mean(2)<168)
            if 'verde' in l:q=np.array(im).astype(int);m|=pol(l['verde'])&(q[...,1]>q[...,0]-8)
            if 'menos' in l:m&=~pol(l['menos'])
            if 'engorda' in l:m=cv2.dilate(m.astype('uint8'),cv2.getStructuringElement(2,(2*l['engorda']+1,)*2))>0
            m=prop(cv2.GaussianBlur(m.astype('float32'),(0,0),1.1)>.5,l.get('min',60));M.append(m)
        vis=[];oc=np.zeros((H,W),bool)
        for m in M[::-1]:vis.append(prop(m&~oc,60) if m.any() else m);oc|=m
        vis=vis[::-1];U=np.logical_or.reduce(vis);b=next((i for i,l in enumerate(P[c]) if l['n']=='corpo'),0)
        vis[b]|=prop(U,700 if c!='amalia' else 150)&~U
        for i,l in enumerate(P[c]):
            if 'buraco' in l:vis[i]&=~pol(l['buraco'])
        # lascas: sobra fina de uma peça grande colada numa peça da frente passa para a da frente
        el=lambda n:cv2.getStructuringElement(2,(2*n+1,2*n+1))
        for i in range(len(vis)):
            if P[c][i]['n'] not in('corpo','pele','mantotras','capa'):continue
            v=vis[i].astype('uint8');t=(v>0)&~(cv2.dilate(cv2.erode(v,el(3)),el(4))>0);n,lb,st,_=cv2.connectedComponentsWithStats(t.astype('uint8'),connectivity=8)
            for q in range(1,n):
                co=lb==q;an=(cv2.dilate(co.astype('uint8'),el(2))>0)&~co;ct=[(an&w).sum() if j!=i else 0 for j,w in enumerate(vis)];j=int(np.argmax(ct))
                if ct[j]>.22*an.sum():vis[i]=vis[i]&~co;vis[j]=vis[j]|co
        np.savez_compressed('m_'+c+'.npz',**{l['n']:v for l,v in zip(P[c],vis)})
        a=np.array(im).astype(float)*.45;import colorsys
        for i,v in enumerate(vis):
            col=np.array(colorsys.hsv_to_rgb(i*.381%1,1,1))*255;a[v]=a[v]*1.1+col*.42
            e=v&~cv2.erode(v.astype('uint8'),np.ones((3,3))).astype(bool);a[e]=col
        Image.fromarray(a.clip(0,255).astype('uint8')).save('s_'+c+'.jpg',quality=88)
        print(c,[(l['n'],int(v.sum())) for l,v in zip(P[c],vis)],flush=True)
if __name__=="__main__":faz(sys.argv[1:] or list(P))
