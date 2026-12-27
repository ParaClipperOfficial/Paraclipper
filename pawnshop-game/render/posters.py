# Hangt de posters uit posters.js in een lijst en zet ze in het perspectief van de zijmuren.
# Gebruik: python3 posters.py <map met png's> <../web/img>. De plekken staan ook in web/posters.js (POSTERPLEK).
import sys, glob, os
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1:3]
PLEK = {'l': (-1, 220, 189, -45, -20), 'r': (1, 219, 191.5, -22, 0), 'b': (1, 205, 187.5, -46, -31)}  # kant, a voor, a achter, boven, onder
S, P = 5, 4  # beeldpunten per tekeneenheid, rand voor de schaduw

def coef(dst, srcp):
    m = []
    for (x, y), (u, v) in zip(dst, srcp): m.append([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); m.append([0, 0, 0, x, y, 1, -v * x, -v * y, v])
    for i in range(8):
        k = max(range(i, 8), key=lambda q: abs(m[q][i])); m[i], m[k] = m[k], m[i]; d = m[i][i]; m[i] = [q / d for q in m[i]]
        for j in range(8):
            if j != i: f = m[j][i]; m[j] = [a - f * b for a, b in zip(m[j], m[i])]
    return [r[8] for r in m]

def lijst(im):
    w, h = im.size; b = round(w * .05); W, H = w + 2 * b, h + 2 * b; f = Image.new('RGBA', (W, H), (24, 20, 18, 255)); f.paste(im, (b, b)); d = ImageDraw.Draw(f, 'RGBA')
    d.rectangle((0, 0, W - 1, H - 1), outline=(92, 80, 70, 255), width=4); d.rectangle((b - 3, b - 3, W - b + 2, H - b + 2), outline=(8, 6, 5, 255), width=3)
    d.rectangle((b, b, W - b, b + 7), fill=(0, 0, 0, 70)); g = Image.new('RGBA', f.size, (0, 0, 0, 0)); q = ImageDraw.Draw(g)
    q.polygon([(W * .1, b), (W * .38, b), (b, H * .52), (b, H * .2)], fill=(255, 255, 255, 26)); return Image.alpha_composite(f, g)

for f in sorted(glob.glob(src + '/*.png')):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); im.resize((300, 450), Image.LANCZOS).save(f'{out}/poster-{k}.webp', quality=82, method=6)
    fr = lijst(im)
    for n, (s, a0, a1, y0, y1) in PLEK.items():
        hoek = [(200 + s * a, 138 + y * a / 74) for a, y in ((a0, y0), (a1, y0), (a1, y1), (a0, y1))]
        if s > 0: hoek = [hoek[1], hoek[0], hoek[3], hoek[2]]
        X, Y = min(p[0] for p in hoek) - P, min(p[1] for p in hoek) - P; B, H = max(p[0] for p in hoek) + P - X, max(p[1] for p in hoek) + P - Y; q = S * 2
        dst = [((x - X) * q, (y - Y) * q) for x, y in hoek]; W, G = fr.size; w = fr.transform((round(B * q), round(H * q)), Image.PERSPECTIVE, coef(dst, [(0, 0), (W, 0), (W, G), (0, G)]), Image.BICUBIC)
        sch = Image.new('RGBA', w.size, (0, 0, 0, 0)); al = w.getchannel('A').point(lambda v: v * .55); sch.paste((10, 6, 4, 255), (round(-s * 1.2 * q), round(1.6 * q)), al); sch = sch.filter(ImageFilter.GaussianBlur(1.1 * q))
        Image.alpha_composite(sch, w).resize((round(B * S), round(H * S)), Image.LANCZOS).save(f'{out}/poster-{k}-{n}.webp', quality=84, method=6)
