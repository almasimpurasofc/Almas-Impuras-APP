import cv2,numpy as np,sys
# lupa.py saida id x y w ... : arte com grade de coordenadas | contorno das máscaras
def painel(c,x,y,w,S=900):
    o=cv2.imread(c+'_o.png');m=np.load('m_'+c+'.npz');k=S/w
    a=cv2.resize(o[y:y+w,x:x+w],(S,S),interpolation=cv2.INTER_CUBIC);b=a.copy()//2+40
    for i,n in enumerate(m.files):
        z=cv2.resize((m[n][y:y+w,x:x+w]>0).astype('uint8'),(S,S),interpolation=cv2.INTER_NEAREST);col=[int(v) for v in cv2.applyColorMap(np.uint8([[i*53%255]]),cv2.COLORMAP_HSV)[0,0]]
        b[z>0]=(b[z>0]*.65+np.array(col)*.35).astype('uint8')
        cs,_=cv2.findContours(z,0,2);cv2.drawContours(b,cs,-1,col,1);
        if z.sum()>3000:cy,cx=[int(np.median(q)) for q in np.where(z)];cv2.putText(b,n,(cx-20,cy),0,.6,(255,255,255),2)
    p=20 if w<=260 else 50
    for im in(a,b):
        for g in range((x//p+1)*p,x+w,p):cv2.line(im,(int((g-x)*k),0),(int((g-x)*k),S),(0,255,255) if im is a else (90,90,90),1);cv2.putText(im,str(g),(int((g-x)*k)+2,12),0,.42,(0,0,255),1)
        for g in range((y//p+1)*p,y+w,p):cv2.line(im,(0,int((g-y)*k)),(S,int((g-y)*k)),(0,255,255) if im is a else (90,90,90),1);cv2.putText(im,str(g),(2,int((g-y)*k)-2),0,.42,(0,0,255),1)
    return np.hstack([a,b])
if __name__=='__main__':
    c,x,y,w=sys.argv[2:6];cv2.imwrite(sys.argv[1],painel(c,int(x),int(y),int(w)))
