"""Maakt web/aarde.js, de beelden van de wereldbol. Gebruik: python3 aarde.py <map met earth-blue-marble.jpg, earth-water.png en earth-night.jpg>
Die drie zijn NASA-beelden (publiek domein) en zitten in example/img van het npm-pakket three-globe."""
import os, sys, numpy as np, base64, io
from PIL import Image, ImageFilter
D=sys.argv[1]+'/'
day=Image.open(D+'earth-blue-marble.jpg').convert('RGB')
W,H=2048,1024
wat=Image.open(D+'earth-water.png').convert('L').resize((W,H),Image.LANCZOS)
nacht=Image.open(D+'earth-night.jpg').convert('RGB').resize((W,H),Image.LANCZOS); n=np.asarray(nacht,np.float32); licht=np.clip((n.max(-1)-np.asarray(nacht.filter(ImageFilter.GaussianBlur(20)),np.float32).max(-1)-14)*2.6,0,255)
# wolken: ruis op de bol (dus zonder naad), verdraaid tot slierten
rng=np.random.default_rng(7)
la=np.linspace(np.pi/2,-np.pi/2,H//2)[:,None]; lo=np.linspace(-np.pi,np.pi,W//2,endpoint=False)[None]
P=np.stack([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)*np.ones_like(lo)],-1).astype(np.float32)
G=rng.random((64,64,64)).astype(np.float32)
def ruis(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+G[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fbm(p,o): return sum(ruis(p*2**k+k*7.3)*.5**k for k in range(o))/sum(.5**k for k in range(o))
w=np.stack([fbm(P*2.4+s,4) for s in(3,17,29)],-1)-.5
c=fbm((P*np.array([1,1,1.9],np.float32)+w*1.5)*3+40,7); lat=np.abs(np.degrees(la)); band=.05*np.exp(-(lat-52)**2/250)+.04*np.exp(-lat**2/60)-.05*np.exp(-(lat-24)**2/90)
c=np.clip((c+band-.5)/.24,0,1)**1.15; wolk=Image.fromarray((c*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)
print('licht',licht.mean(),'wolk',c.mean())
data=Image.merge('RGB',(wat,Image.fromarray(licht.astype(np.uint8)),wolk))
def uri(im,q):
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); print(len(b.getvalue())); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/aarde.js'),'w').write('// De beelden van de wereldbol (gemaakt met render/aarde.py). In de tekst zelf, want WebGL mag geen losse bestanden van de telefoon lezen.\nconst AARDE = { dag: "'+uri(day,78)+'",\n  laag: "'+uri(data,70)+'" };\n')
