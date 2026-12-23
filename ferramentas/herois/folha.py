import sys,numpy as np
from PIL import Image
from ajuste import Z
for c in sys.argv[1:]:
    M=np.load('c_'+c+'.npz');z=Z[c];o=Image.new('RGB',(5*380,((len(z)+4)//5)*506),(200,60,200))
    for i,n in enumerate(z):
        t=Image.fromarray(M[n]).resize((380,506));o.paste(t,(i%5*380,i//5*506),t)
    o.save('p_'+c+'.jpg',quality=88)
