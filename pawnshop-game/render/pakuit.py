# Zet de gegroeide stadsbeelden als webp in web/img, licht onscherp zoals alles wat ver weg staat. Gebruik: python3 pakuit.py <map>
import sys, os
from PIL import Image, ImageFilter
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'img')
for f in sorted(os.listdir(sys.argv[1])):
    if not (f.startswith('uit-') and f.endswith('.png')): continue
    i = Image.open(os.path.join(sys.argv[1], f)).convert('RGBA'); i = i.resize((704, round(704 * i.height / i.width)), Image.LANCZOS)
    i = i.convert('RGBa').filter(ImageFilter.GaussianBlur(1.3)).convert('RGBA'); i.save(os.path.join(O, f[:-4] + '.webp'), quality=78, alpha_quality=80, method=5)
