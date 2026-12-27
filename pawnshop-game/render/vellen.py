# maakt de vellen (5 breed, 256 px) uit de 3D-renders: elke soort het laatste vel uit VELLEN dat nieuwe spullen heeft
# Gebruik: python3 vellen.py <map met lijst.json en item/> ; lijst.json = {v: VELLEN, nieuw: [ids]}
import json,os,sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
SP=os.path.join(sys.argv[1],''); O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/img/')
d=json.load(open(SP+'lijst.json')); nieuw=set(d['nieuw'])
def een(a):
    c,v,ids=a; T=448 if c=='auto' else 256; rows=-(-len(ids)//5); im=Image.new('RGBA',(5*T,rows*T))
    for i,x in enumerate(ids): im.paste(Image.open(f'{SP}item/{x}.png').convert('RGBA').resize((T,T),Image.LANCZOS),(i%5*T,i//5*T))
    f=f"{O}spul-{c}{v+1 if v else ''}.webp"; im.save(f,quality=84,method=6); return os.path.basename(f),os.path.getsize(f)//1000
if __name__=='__main__':
    J=[(c,v,ids) for c,l in d['v'].items() for v,ids in enumerate(l) if ids and set(ids)<=nieuw]
    with P(4) as p: print(*p.map(een,J))
