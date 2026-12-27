import sys; D=sys.argv[1]; sys.path.insert(0,D+'/py')
import os,time,numpy as np,cv2,onnxruntime as ort
o=ort.SessionOptions(); o.intra_op_num_threads=3; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False; s=ort.InferenceSession(D+'/modelo/birefnet.onnx',o,providers=['CPUExecutionProvider']); inp=s.get_inputs()[0].name
def roda(im):
    x=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2RGB),(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255; x=(x-[.485,.456,.406])/[.229,.224,.225]
    y=s.run(None,{inp:x.transpose(2,0,1)[None].astype(np.float32)})[-1][0,0]; y=1/(1+np.exp(-np.clip(y,-40,40))) if y.min()<-.01 or y.max()>1.01 else y
    return cv2.resize(y,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC)
for f in (sys.argv[2].split(',') if len(sys.argv)>2 else sorted(x[:-4] for x in os.listdir(D+'/foto'))):
    if os.path.exists(f'{D}/mask/{f}.png') and len(sys.argv)<3: continue
    t=time.time(); im=cv2.imread(f'{D}/foto/{f}.jpg'); H,W=im.shape[:2]; y=roda(im)
    # segunda passada, só no retângulo da peça, para a borda sair fina; peça comprida vai em pedaços quadrados
    ys,xs=np.where(y>.4)
    if len(ys):
        m=60; a,b,c,d=max(0,ys.min()-m),min(H,ys.max()+m),max(0,xs.min()-m),min(W,xs.max()+m); 
        if (b-a)*(d-c)<.8*H*W: z=np.zeros_like(y); z[a:b,c:d]=roda(im[a:b,c:d]); y=z
    cv2.imwrite(f'{D}/mask/{f}.png',(np.clip(y,0,1)*255).astype(np.uint8)); print(f,round(time.time()-t,1),flush=True)
