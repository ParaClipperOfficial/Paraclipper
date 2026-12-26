# Haalt de witte vlekjes weg waar op de rug het overhemd door de schouder van pak, goud en vest prikt. Gebruik: python3 vlekjes.py <beeldmap> (draai na het omzetten van de lagen van speler.py)
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
for g in 'mv':
    for f in 'ab':
        for k in ('pak', 'goud', 'vest'):
            p = f'{sys.argv[1]}/ik-{g}-{f}-kleren-{k}.webp'
            if not os.path.exists(p): continue
            a = np.asarray(Image.open(p).convert('RGBA')).astype(float); rgb, al = a[..., :3], a[..., 3] > 128; h, w = al.shape
            stof = np.median(rgb[int(h * .1):int(h * .3)][al[int(h * .1):int(h * .3)]], 0); licht = al & (rgb.min(-1) > (stof.min() + 185) / 2)
            L, n = nd.label(licht); rand = nd.binary_dilation(np.pad(~al, 1, constant_values=True), iterations=1)[1:-1, 1:-1]; weg = np.zeros_like(al)
            for i, s in enumerate(nd.find_objects(L), 1):
                m = L[s] == i
                if s[0].stop < h * .12 and m.sum() < h * w * .004 and not (m & rand[s]).any(): weg[s] |= m
            weg = nd.binary_dilation(weg, iterations=3) & al
            if weg.any():
                goed = (al & ~weg).astype(float); b = lambda x: nd.gaussian_filter(x, 7); vul = np.stack([b(rgb[..., c] * goed) / np.maximum(b(goed), 1e-4) for c in range(3)], -1); rgb[weg] = vul[weg]
                Image.fromarray(np.dstack([rgb, a[..., 3]]).round().astype(np.uint8)).save(p, quality=82, alpha_quality=70, method=4)
            print(os.path.basename(p), int(weg.sum()))
