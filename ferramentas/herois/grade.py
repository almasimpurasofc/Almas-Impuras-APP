# arte 864x1152 com grade de coordenadas; alfa do recorte alinhado quando tiver
from PIL import Image,ImageDraw
import sys
B=__import__('os').environ.get('ARTES','../almas-impuras-livro/diagramacao/assets/img/').rstrip('/')+'/'   # pasta das artes do livro
N=dict(naim='assassino_naim',frilah='berserker_frilah',zinnie='cacador_zinnie2',caelrion='elementar_caelrion',dorn='escudeiro_dorn',calliope='gaia_calliope',eli='monge_eli',jafivh='paladino_neve',kanzai='samurai_kanzai2')
def arte(n):
    m=Image.open(B+N[n]+'_original.jpg').convert('RGB')
    if m.size!=(864,1152): m=m.resize((864,round(m.height*864/m.width)),Image.LANCZOS); y=(m.height-1152)//2; m=m.crop((0,y,864,y+1152))
    return m
if __name__=='__main__':
    for n in N:
        m=arte(n); m.save(n+'_o.png'); g=m.copy(); d=ImageDraw.Draw(g)
        for x in range(0,864,50): d.line([(x,0),(x,1152)],fill=(255,255,0) if x%100==0 else (120,120,60)); x%100==0 and d.text((x+2,2),str(x),fill='#0f0',font_size=20)
        for y in range(0,1152,50): d.line([(0,y),(864,y)],fill=(255,255,0) if y%100==0 else (120,120,60)); y%100==0 and d.text((2,y+2),str(y),fill='#0f0',font_size=20)
        g.save(n+'_g.png')
