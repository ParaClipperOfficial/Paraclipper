"""Zet het beeld van icoon.py om naar het app-icoon en het icoon voor de Play Store. Gebruik: python3 icoonpak.py icoon.png"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); RES = H + '/../android/res/'; WINKEL = H + '/../play/winkel/'; os.makedirs(WINKEL, exist_ok=True)
i = Image.open(sys.argv[1]).convert('RGBA'); i = i.crop(i.getbbox())
def grond(n):
    y, x = np.mgrid[0:n, 0:n] / n; d = np.clip(np.hypot(x - .5, y - .42) / .72, 0, 1)[..., None]
    return Image.fromarray((np.array([124, 58, 150]) * (1 - d) + np.array([38, 18, 62]) * d).astype(np.uint8)).convert('RGBA')
def zet(vlak, hoogte, schaduw=True):
    n = vlak.width; h = round(n * hoogte); o = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); p = ((n - o.width) // 2, (n - h) // 2)
    if schaduw: s = Image.new('RGBA', vlak.size); s.paste((10, 2, 24, 150), (p[0], p[1] + n // 50), o.getchannel('A')); vlak.alpha_composite(s.filter(ImageFilter.GaussianBlur(n / 40)))
    vlak.alpha_composite(o, p); return vlak
zet(grond(1024), .86).resize((512, 512), Image.LANCZOS).save(WINKEL + 'icoon-512.png', optimize=True)  # Google rondt de hoeken zelf af
r = zet(grond(576), .86); m = Image.new('L', r.size); ImageDraw.Draw(m).rounded_rectangle((0, 0, 575, 575), 110, fill=255); r.putalpha(m); r.resize((144, 144), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon.png', optimize=True)
zet(Image.new('RGBA', (1296, 1296)), .6).resize((324, 324), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon_front.png', optimize=True)
grond(648).convert('RGB').resize((324, 324), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon_back.png', optimize=True)
l = i.copy(); l.thumbnail((600, 600), Image.LANCZOS); l.save(WINKEL + 'icoon-los.png', optimize=True)  # voor de brede afbeelding
