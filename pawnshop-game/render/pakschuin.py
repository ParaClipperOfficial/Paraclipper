# Pakt de schuine vloerstukken (items.py met SCHUIN) in als web/img/sta-<id>.webp en zet hun omvang in web/muurmaat.js. Gebruik: python3 pakschuin.py <map met png's>
import sys, os, re
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
def een(f):
    a = Image.open(os.path.join(sys.argv[1], f)).convert('RGBA'); n = a.width; l, t, r, b = a.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox()
    a.filter(ImageFilter.UnsharpMask(1, 35, 2)).save(f'{W}/img/sta-{f[:-4]}.webp', quality=80, method=5); return f"{f[:-4]}: [" + ','.join(f'{v / n:.3f}'.lstrip('0') or '0' for v in (l, t, r - l, b - t)) + ']'
with ThreadPoolExecutor(2) as p: V = list(p.map(een, sorted(os.listdir(sys.argv[1]))))
T = '/** De schuine beelden voor de showvloer (render/pakschuin.py): [links, boven, breed, hoog] van het stuk, als deel van het beeld. */\nconst VLOERBEELD = {\n' + ',\n'.join('  ' + ', '.join(V[i:i + 8]) for i in range(0, len(V), 8)) + '\n};\n'
p = W + '/muurmaat.js'; s = open(p).read(); s = re.sub(r'/\*\* De schuine beelden voor de showvloer.*?\n};\n', '', s, flags=re.S); open(p, 'w').write(s.rstrip('\n') + '\n' + T); print(len(V), 'stukken')
