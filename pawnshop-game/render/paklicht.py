# Zet de avond- en dagbeelden en de garages uit licht.sh als webp in web/img. Gebruik: python3 paklicht.py <map>
import sys, os, re
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'img')
def pak(f):
    i = Image.open(os.path.join(sys.argv[1], f)).convert('RGBA'); uit = os.path.join(O, f[:-4] + '.webp')
    if f.startswith('uit-'): i = i.resize((704, round(704 * i.height / i.width)), Image.LANCZOS).convert('RGBa').filter(ImageFilter.GaussianBlur(1.3)).convert('RGBA'); i.save(uit, quality=78, alpha_quality=80, method=5)
    else: i.save(uit, quality=76, alpha_quality=80, method=5)
with ThreadPoolExecutor(3) as p: list(p.map(pak, sorted(f for f in os.listdir(sys.argv[1]) if f.endswith(('-nacht.png', '-dag.png')) or re.fullmatch(r'parkeer-\w+-n[2-5]\.png', f))))
