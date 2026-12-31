# Zet elk voorwerp om in een echte 3D-vorm voor de 3D-winkel: kleur, reliëf en omtrek in één klein bestand per stuk (web/drie/i/<id>.js).
# Gebruik: python3 drievorm.py <maskermap> <uitmap> <schuin.json> <ids met komma's of een bestand ermee>
import sys, os, io, json, base64
SRC, OUT, DIK, IDS = sys.argv[1:5]; IDS = (open(IDS).read() if os.path.exists(IDS) else IDS).strip().split(','); sys.argv = ['items.py', SRC, OUT, 'geen']
import numpy as np, items as I
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import find_contours, approximate_polygon
N = I.N; dikte = json.load(open(DIK)); licht = np.array([-.35, .55, .76]); licht /= np.linalg.norm(licht)
def b64(im, **k): f = io.BytesIO(); im.save(f, 'WEBP', method=6, **k); return base64.b64encode(f.getvalue()).decode()
for id in IDS:
    cat = json.load(open(f'{SRC}/{id}.json'))['cat']; H, C, M, Ro, Co, A, B = I.build(id)
    if dikte.get(id, {}).get('om'): H, C, M, Ro, Co, A, B = (a[:, ::-1].copy() for a in (H, C, M, Ro, Co, A, B))
    vol = A > .5
    if not vol.any(): print('leeg', id); continue
    near = nd.distance_transform_edt(~(nd.distance_transform_edt(vol) > 1), return_distances=False, return_indices=True); H = np.where(vol, H, 0); C = C / np.maximum(A, .02)[..., None]; C = np.where((A > .6)[..., None], C, C[tuple(near)]); M, Ro = M[tuple(near)], Ro[tuple(near)]
    Hs = nd.gaussian_filter(H, .9); gy, gx = np.gradient(Hs); n = np.stack([-gx, gy, np.ones_like(gx) * 1.3], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); sch = np.clip(.8 + .55 * ((n @ licht) - licht[2]), .45, 1.12); kleur = np.clip(C * sch[..., None], 0, 1)
    ys, xs = np.nonzero(vol); S = 256 if id in dikte or cat == 'schilderij' else 192; hm = float(Hs.max()) / N
    k = Image.fromarray((np.dstack([kleur, np.clip((A - .2) / .6, 0, 1)]) * 255).round().astype(np.uint8)).resize((S, S), Image.LANCZOS); T = 96 if S == 256 else 64
    m = Image.fromarray(np.dstack([Hs / max(Hs.max(), 1e-6) * 255, np.clip(Ro, 0, 1) * 255, np.clip(M, 0, 1) * 255]).round().astype(np.uint8)).resize((T, T), Image.BOX); m = m.point(lambda v: v // 4 * 4)
    r = [approximate_polygon(c, .55) for c in find_contours(np.pad(nd.gaussian_filter(A, .8), 1), .5) if len(c) > 14]; r = [np.clip(((c[:-1, ::-1] - .5) / N * 1000).round(), 0, 1000).astype(int).ravel().tolist() for c in r if len(c) > 3]
    d = dikte[id]['dik'] if id in dikte else .012 if id in I.FLAT or cat == 'kaart' else .035 if cat == 'schilderij' else .1 if id in I.CLOTH else .15
    o = dict(b=[round(float(v), 3) for v in (xs.min() / N, ys.min() / N, np.ptp(xs) / N, np.ptp(ys) / N)], d=d, h=round(hm, 4), k=b64(k, quality=80), m=b64(m, lossless=True), r=r); os.makedirs(OUT, exist_ok=True); open(f'{OUT}/{id}.js', 'w').write(f'D3I("{id}",' + json.dumps(o, separators=(',', ':')) + ')')
print(len(IDS), 'vormen')
