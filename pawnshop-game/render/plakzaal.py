# Zet het stuk rechtsonder van de winkelzaal (rooms.py met RAND=215,530,140,330) terug in de bestaande beelden, ook in de verfbeelden: op dat stuk zit geen geverfde muur.
# Gebruik: python3 plakzaal.py <map met png's zaal-*> [map voor de webp's]
import sys, os, re
from PIL import Image, ImageFilter, ImageDraw
from concurrent.futures import ThreadPoolExecutor
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'img'); UIT = sys.argv[2] if len(sys.argv) > 2 else O; S = 4
def plak(f):
    nieuw = Image.open(os.path.join(sys.argv[1], f)).convert('RGBA'); n = re.sub(r'-(oker|groen|wijn|paars)$', '', f[:-4]); zf = float(re.search(r'-(\d\.\d)', n)[1]); b, h = nieuw.size
    P = lambda x, y, z: ((200 + x * 4 / z + 130) * 1.5 * S, (138 + y * 4 / z + 210) * 1.5 * S); m = Image.new('L', (b * S, h * S), 0)
    ImageDraw.Draw(m).polygon([P(28.4, 7.6, zf), P(74, 7.6, zf), P(74, 6.7, zf), P(74, 6.7, .5), P(74, 90, .5), P(28.4, 52, .9), P(28.4, 52, zf)], fill=255); m = m.resize((b, h), Image.BOX).filter(ImageFilter.GaussianBlur(.7))
    for k in ('', '-verf'):
        if os.path.exists(p := f'{O}/{n}{k}.webp'):
            Image.composite(nieuw.convert('RGBa'), Image.open(p).convert('RGBA').convert('RGBa'), m).convert('RGBA').save(f'{UIT}/{n}{k}.webp', quality=76, alpha_quality=80, method=5)
if __name__ == '__main__':
    os.makedirs(UIT, exist_ok=True)
    with ThreadPoolExecutor(4) as p: print(len(list(p.map(plak, [f for f in sorted(os.listdir(sys.argv[1])) if f.startswith('zaal-') and f.endswith('.png')]))), 'zalen')
