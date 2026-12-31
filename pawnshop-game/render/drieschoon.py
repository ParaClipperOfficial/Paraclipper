# Haalt in de gebakken 3D-zalen de hanglampen weg die dwars door een kroonluchter hangen. Gebruik: python3 render/drieschoon.py (na driepak.py; nog een keer draaien kan geen kwaad)
# In de spookzaal blijven juist de zwarte luchters hangen en gaan de gouden weg.
import base64, glob, json, os
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'drie')
def laad(n):
    k = json.loads(open(f'{D}/kamer-{n}.js').read()[4:-1]); lo, hi = np.array(k['lo']), np.array(k['hi']); ty = np.uint32 if k['n'] > 65535 else np.uint16
    p = np.frombuffer(base64.b64decode(k['p']), np.uint16).reshape(-1, 3) / 65535 * (hi - lo) + lo; i = np.frombuffer(base64.b64decode(k['i']), ty).reshape(-1, 3)
    w = np.unique(np.round(p, 3), axis=0, return_inverse=True)[1].ravel(); a = w[i]; m = w.max() + 1
    l = connected_components(coo_matrix((np.ones(len(a) * 2), (np.r_[a[:, 0], a[:, 1]], np.r_[a[:, 1], a[:, 2]])), (m, m)), directed=False)[1][a[:, 0]]
    s = []
    for q in np.unique(l):
        t = p[i[l == q]].reshape(-1, 3); s.append((q, (t.min(0) + t.max(0)) / 2, t.max(0) - t.min(0)))
    return k, i, l, s
HANG, LUCHT = (-7.4, -4.6), (-10.4, -8., -5.7, -3.7)
def luchter(s): return [c for _, c, g in s if c[1] > .9 and max(g[0], g[2]) < 1.2 and abs(c[0]) < .6 and min(abs(c[2] - z) for z in LUCHT) < .56 and not (abs(c[0]) < .03 and min(abs(c[2] - z) for z in HANG) < .03)]
def schrijf(n, k, i, l, weg):
    if not weg: return
    b = ~np.isin(l, weg); k['i'] = base64.b64encode(i[b].tobytes()).decode(); open(f'{D}/kamer-{n}.js', 'w').write('D3K(' + json.dumps(k, separators=(',', ':')) + ')'); print(n, len(weg), 'stukken weg,', int((~b).sum()), 'driehoeken')
if __name__ == '__main__':
    vorm = np.array(luchter(laad('jungle')[3]))
    eigen = np.concatenate([vorm[np.abs(vorm[:, 2] - a) < .55] + [0, 0, b - a] for a, b in ((-8., -7.4), (-3.7, -4.6))]) # kerst, londen en parijs: een tweede gouden luchter
    for n in sorted(os.path.basename(f)[6:-3] for f in glob.glob(f'{D}/kamer-*.js')):
        k, i, l, s = laad(n)
        if not any(abs(c[0]) < .02 and abs(c[2] + 8) < .02 and .3 < g[1] < .5 and g[0] < .2 for _, c, g in s): continue
        weg = [q for q, c, g in s if max(g[0], g[2]) < 1.2 and c[1] > .7 and (np.abs((vorm if n == "spook" else eigen) - c).max(1).min() < .045 if n in ('spook', 'kerst', 'londen', 'parijs') else abs(c[0]) < .03 and min(abs(c[2] - z) for z in HANG) < .03)]
        schrijf(n, k, i, l, weg)
