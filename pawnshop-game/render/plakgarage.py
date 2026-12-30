# Zet opnieuw gerenderde verdiepingen (rooms.py met RAND) terug in de bestaande garagebeelden, met een zachte overgang. Gebruik: python3 plakgarage.py <map met png's> <map voor de webp's>
import sys, os, re
from PIL import Image, ImageFilter, ImageChops, ImageDraw
from concurrent.futures import ThreadPoolExecutor
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'img')
def plak(f):
    n = int(re.search(r'-n(\d)', f)[1]); nieuw = Image.open(os.path.join(sys.argv[1], f)).convert('RGBA'); oud = Image.open(os.path.join(O, f[:-4] + '.webp')).convert('RGBA')
    top = 590 - n * 70.5 - 22; m = Image.new('L', oud.size, 0); ImageDraw.Draw(m).rectangle((198, round(top) + 6, 798, 595), fill=255); m = m.filter(ImageFilter.GaussianBlur(1.5))
    u = Image.composite(nieuw.convert('RGBa'), oud.convert('RGBa'), m).convert('RGBA'); u.save(os.path.join(sys.argv[2], f[:-4] + '.webp'), quality=82, alpha_quality=85, method=5)
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    with ThreadPoolExecutor(2) as p: list(p.map(plak, sorted(os.listdir(sys.argv[1]))))
