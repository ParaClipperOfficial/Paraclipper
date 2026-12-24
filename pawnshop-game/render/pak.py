# Pakt alle beelden in als webp in web/img. Gebruik: python3 pak.py <kamers> <spullen> <uitzichten> [mensen] [kleine dingen] [tassen]
import sys, os, json, math
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image, ImageFilter
R, I, V = sys.argv[1:4]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/img'); os.makedirs(O, exist_ok=True)
def one(a):
    s, d, q, blur = a
    if not os.path.exists(d) or os.path.getmtime(d) < os.path.getmtime(s): (Image.open(s).convert('RGBA').filter(ImageFilter.GaussianBlur(blur)) if blur else Image.open(s)).save(d, quality=q, method=5)
jobs = [(f'{R}/{f}', f'{O}/{f[:-4]}.webp', 78, 0) for f in os.listdir(R) if f.endswith('.png')] + [(f'{V}/{f}', f'{O}/{f[:-4]}.webp', 72, 2.2) for f in os.listdir(V) if f.endswith('.png')]
for M in sys.argv[4:]: jobs += [(f'{M}/{f}', f'{O}/{f[:-4]}.webp', 76, 0) for f in os.listdir(M) if f.endswith('.png') and f[0] != '_']
with P(4) as p: list(p.map(one, jobs))
S = 256
for cat, ids in json.load(open(V + '/volgorde.json')).items():
    S = 448 if cat == 'auto' else 256  # auto's zie je buiten van dichtbij
    if not all(os.path.exists(f'{I}/{i}.png') for i in ids): print('nog niet af:', cat); continue
    o = Image.new('RGBA', (5 * S, math.ceil(len(ids) / 5) * S))
    for n, i in enumerate(ids): o.paste(Image.open(f'{I}/{i}.png').convert('RGBA').resize((S, S), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 40, 2)), (n % 5 * S, n // 5 * S))
    o.save(f'{O}/spul-{cat}.webp', quality=84, method=5)
print(len(os.listdir(O)), 'beelden', round(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)) / 1e6, 1), 'MB')
