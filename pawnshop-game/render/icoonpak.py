"""Zet het beeld van icoon.py om naar het app-icoon en het icoon voor de Play Store. Gebruik: python3 icoonpak.py icoon.png"""
import sys, os, io, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from fontTools.ttLib import TTFont
H = os.path.dirname(os.path.abspath(__file__)); RES = H + '/../android/res/'; WINKEL = H + '/../play/winkel/'; os.makedirs(WINKEL, exist_ok=True)
i = Image.open(sys.argv[1]).convert('RGBA'); i = i.crop(i.getbbox())
def grond(n):
    y, x = np.mgrid[0:n, 0:n] / n; d = np.clip(np.hypot(x - .5, y - .42) / .72, 0, 1)[..., None]
    return Image.fromarray((np.array([124, 58, 150]) * (1 - d) + np.array([38, 18, 62]) * d).astype(np.uint8)).convert('RGBA')
f = TTFont(H + '/../web/fonts/lilita.woff2'); f.flavor = None; LETTER = io.BytesIO(); f.save(LETTER)
def regel(t, breed):
    """Een regel van de naam in goud met een donkere rand, precies zo breed als gevraagd."""
    LETTER.seek(0); l = ImageFont.truetype(LETTER, 300); rand = 34; x0, y0, x1, y1 = l.getbbox(t, stroke_width=rand); v = Image.new('RGBA', (x1 - x0, y1 - y0 + 22)); d = ImageDraw.Draw(v)
    for dy in (22, 0): d.text((-x0, dy - y0), t, font=l, fill=(28, 10, 44), stroke_width=rand, stroke_fill=(28, 10, 44))
    m = Image.new('L', v.size); ImageDraw.Draw(m).text((-x0, -y0), t, font=l, fill=255); y = np.linspace(0, 1, v.height)[:, None, None]
    g = np.repeat(np.array([255, 240, 190]) * (1 - y) + np.array([255, 178, 46]) * y, v.width, 1).astype(np.uint8); v.paste(Image.fromarray(g), (0, 0), m)
    return v.resize((breed, round(v.height * breed / v.width)), Image.LANCZOS)
def merk():
    """Het teken met de naam eronder. Alles valt binnen een cirkel, want veel telefoons tonen ronde iconen."""
    v = Image.new('RGBA', (1000, 1000)); h = 590; o = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); v.alpha_composite(o, ((1000 - o.width) // 2, 72))
    v.alpha_composite(a := regel('PawnShop', 850), (75, 580)); w = regel('Worldwide', 640); v.alpha_composite(w, (180, 580 + a.height - 34)); return v
MERK = merk()
def zet(vlak, deel):
    n = vlak.width; m = round(n * deel); o = MERK.resize((m, m), Image.LANCZOS); p = ((n - m) // 2,) * 2
    s = Image.new('RGBA', vlak.size); s.paste((10, 2, 24, 150), (p[0], p[1] + n // 50), o.getchannel('A')); vlak.alpha_composite(s.filter(ImageFilter.GaussianBlur(n / 40)))
    t = Image.new("RGBA", vlak.size); t.paste(o, p); vlak.alpha_composite(t); return vlak
zet(grond(1024), 1.08).resize((512, 512), Image.LANCZOS).save(WINKEL + 'icoon-512.png', optimize=True)  # Google rondt de hoeken zelf af
r = zet(grond(576), 1.08); m = Image.new('L', r.size); ImageDraw.Draw(m).rounded_rectangle((0, 0, 575, 575), 110, fill=255); r.putalpha(m); r.resize((144, 144), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon.png', optimize=True)
zet(Image.new('RGBA', (1296, 1296)), .64).resize((324, 324), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon_front.png', optimize=True)
grond(648).convert('RGB').resize((324, 324), Image.LANCZOS).save(RES + 'mipmap-xxhdpi/icon_back.png', optimize=True)
l = i.copy(); l.thumbnail((600, 600), Image.LANCZOS); l.save(WINKEL + 'icoon-los.png', optimize=True)  # voor de brede afbeelding
