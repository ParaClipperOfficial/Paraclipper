# Maakt van elk beeld met een geverfde muur één verfbeeld: de muur wordt een doorzichtige schaduw, zodat het spel er elke kleur achter kan leggen.
# Gebruik: python3 verf.py <map met maskers (rooms.py met MASKER=1)> <map met beelden> [nog een map] ...   Staat een beeld in meer mappen, dan telt het beeld dat het meest op het huidige in web/img lijkt.
import sys, os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M, MAPPEN = sys.argv[1], sys.argv[2:]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/img'); KL = ('groen', 'wijn', 'paars', 'oker')
def zoek(n):
    a = [q for q in (f'{m}/{n}.png' for m in MAPPEN) if os.path.exists(q)]
    if len(a) < 2 or not os.path.exists(f'{O}/{n}.webp'): return a[0] if a else None
    k = lambda q: np.asarray(Image.open(q).convert('RGBA').resize((330, 270)).convert('RGB'), np.float32); nu = k(f'{O}/{n}.webp'); return min(a, key=lambda q: np.abs(k(q) - nu).mean())
def laad(p): return np.asarray(Image.open(p).convert('RGBA'), np.float32) / 255
def vaag(a, r):
    for as_ in (0, 1): a = sum(np.roll(a, d, as_) * w for d, w in zip(range(-2 * r, 2 * r + 1), (lambda k: k / k.sum())(np.exp(-np.arange(-2 * r, 2 * r + 1) ** 2 / (2 * r * r))).astype(np.float32)))
    return a
def een(n):
    p = [zoek(n)] if zoek(n) else [q for q in (zoek(f'{n}-{k}') for k in KL) if q]
    if not p: return n + ' ontbreekt'
    A = [laad(q) for q in p]; h, b = A[0].shape[:2]; m = np.asarray(Image.open(f'{M}/{n}.png').convert('RGB').getchannel(0).resize((b, h), Image.LANCZOS), np.float32) / 255
    a = A[0][..., 3:]; vol = (m > .985)[..., None] * (a > .99); rand, schaduw, gloed = 0, 0, 0
    for x in A:
        c = x[..., :3]; w = vaag(np.concatenate([c * vol, vol], 2).astype(np.float32), 3); muur = np.where(vol, c, w[..., :3] / np.maximum(w[..., 3:], 1e-3)); muur = np.where(w[..., 3:] > 1e-3, muur, c)
        l = (muur @ np.array([.3, .5, .2], np.float32))[..., None]; g = np.median(l[vol]) if vol.any() else .5; doel = min(.88, max(.7, .62 + g * .4))  # donkere kamers blijven iets donkerder
        r = (l + .07) / (g + .07); schaduw = schaduw + np.where(r > 1, 1 - (1 - doel) * np.exp(-(r - 1) * .45 * doel / (1 - doel)), r * doel) / len(A); gloed = gloed + .2 * np.clip((r - 1.3) / 2.2, 0, 1) ** 1.5 / len(A); rand = rand + np.maximum(c - m[..., None] * muur, 0) * a / len(A)
    # de grote schaduw gaat in de doorzichtigheid (glad, dus klein), de structuur van steen en hout in het beeld zelf
    m = m[..., None]; binnen = (m > .5).astype(np.float32); w = vaag(np.concatenate([schaduw * binnen, binnen], 2).astype(np.float32), 14); S = np.clip(np.where(w[..., 1:] > 1e-3, w[..., :1] / np.maximum(w[..., 1:], 1e-3), schaduw), 0, 1.)
    d = np.clip(schaduw - S, -.35, .3) * .8; b = float(np.clip(np.percentile(-d[vol], 98) * 2, .1, .3)) if vol.any() else .1; S = np.round(S * 64) / 64
    dek = np.clip(1 - S + b * S + gloed, 0, 1); rgb = rand * (m < .985) + m * a * np.clip(b * .5 * S + d + gloed, 0, dek); al = np.clip(a - m * a * (1 - dek), 0, 1); al = np.maximum(al, rgb.max(2, keepdims=True))
    uit = np.concatenate([np.where(al > 1e-3, rgb / np.maximum(al, 1e-3), 0), al], 2); Image.fromarray((np.clip(uit, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{O}/{n}-verf.webp', quality=70, alpha_quality=int(os.environ.get('AQ', 80)), method=5)
if __name__ == '__main__':
    N = sorted(f[:-4] for f in os.listdir(M) if f.endswith('.png'))
    if os.environ.get('ALLEEN'): N = [n for n in N if n in os.environ['ALLEEN'].split(',')]
    with ProcessPoolExecutor(4) as e: print(len(N), [r for r in e.map(een, N) if r])
