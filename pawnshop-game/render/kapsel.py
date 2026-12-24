# Haar en hoeden voor je eigen poppetje. Wordt door speler.py ingeladen, na mensen.py.
# Haar: gidsharen vallen over het echte hoofd (met botsing), tienduizenden haren volgen ze, in plukken en met krullen.
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
def norm(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
BF = FQ[fb]; HAARVELD = SCALP.copy()  # speler.py zet SCALP uit voor wenkbrauwen en baard
class Lijf:
    def __init__(s, v):
        s.v = v; s.t = BVHTree.FromPolygons(v.tolist(), [list(dict.fromkeys(f)) for f in BF.tolist()]); s.lo, s.hi = bounds(v); s.c = (s.lo + s.hi) / 2; s.top = s.hi[1]
        h = v[BODY & (by > 7.0) & ~((ax > .77) & (bz > -.02) & (bz < .68) & (by < 7.5))]; s.h = h; s.zc = (h[:, 2].min() + h[:, 2].max()) / 2; s.rx = abs(h[:, 0]).max()
        s.brow = v[BODY & (abs(by - 7.53) < .06) & (ax < .55) & (bz > .85)][:, 1].mean()
    def duw(s, p, dik):
        """Houdt punten minstens dik van de huid; onder de kin telt de kleding mee."""
        sh = p.shape; q = p.reshape(-1, 3).copy(); d = np.broadcast_to(dik, sh[:-1]).ravel()
        for i in range(len(q)):
            l, n, _, w = s.t.find_nearest(q[i].tolist(), 1.2)
            if l is None: continue
            l, n = np.array(l), np.array(n); a = float((q[i] - l) @ n); e = d[i] + (.17 if l[1] < s.lo[1] - 1.05 else 0)
            if a < e: q[i] = q[i] + n * (e - a)
        return q.reshape(sh)
def haarstof():
    """Lichtgrijs haar; het spel kleurt het later, van donker in de schaduw tot glans in het licht."""
    t = M(); hi = t.n('ShaderNodeHairInfo'); g = t.t.nodes.new('ShaderNodeBsdfHairPrincipled'); g.parametrization = 'COLOR'; f = hi.outputs['Random']; t.t.links.new(t.mix(f, (.15, .15, .15, 1), (.40, .40, .40, 1)), g.inputs['Color'])
    for k, w in (('Roughness', .28), ('Radial Roughness', .38), ('Coat', .0), ('Random Roughness', .25)):
        if k in g.inputs: g.inputs[k].default_value = w
    out = [n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL'][0]; t.t.links.new(g.outputs[0], out.inputs[0]); return t.m
STIJL = {
    # n = haren, L = lengte per hoogte, plk = aantal plukken, sam = hoe strak een pluk samenkomt, kr = krul (straal, slagen), til = volume, zw = zwaartekracht
    'kort': dict(n=60000, L=([6.5, 7.3, 7.75, 8.1], [.08, .15, .40, .55]), plk=1500, sam=.35, kr=(.006, .8), til=.5, zw=.07, kam='voor', fr=.05),
    'zij': dict(n=60000, L=([6.5, 7.3, 7.7, 8.0], [.07, .12, .26, .60]), plk=900, sam=.4, kr=(.01, .6), til=.35, zw=.12, kam='opzij', fr=.035),
    'fade': dict(n=70000, L=([6.6, 7.2, 7.62, 7.8, 8.1], [.012, .03, .09, .3, .4]), plk=650, sam=.55, kr=(.03, 1.6), til=.7, zw=.06, kam='voor', fr=.06),
    'stekel': dict(n=60000, L=([6.5, 7.3, 7.75, 8.0], [.07, .13, .34, .52]), plk=260, sam=.85, kr=(.015, .6), til=1.5, zw=.02, kam='op', fr=.04),
    'krul': dict(n=52000, L=([6.5, 7.3, 7.75, 8.1], [.45, .75, 1.1, 1.25]), plk=330, sam=.82, kr=(.095, 2.7), til=.75, zw=.16, kam='rond', fr=.05, dik=.16),
    'afro': dict(n=90000, plk=5200, bol=(.74, .78), fr=.06),
    'lang': dict(n=60000, L=([6.5, 7.3, 8.1], [2.7, 3.2, 3.9]), plk=420, sam=.42, kr=(.02, 1.4), til=.35, zw=.42, kam='scheiding', fr=.03),
    'golf': dict(n=60000, L=([6.5, 7.3, 8.1], [2.6, 3.1, 3.8]), plk=230, sam=.6, kr=(.085, 3.1), til=.55, zw=.38, kam='scheiding', fr=.045, dik=.05),
    'bob': dict(n=60000, L=([6.5, 7.3, 8.1], [1.05, 1.5, 2.3]), plk=420, sam=.4, kr=(.02, 1.), til=.45, zw=.42, kam='scheiding', fr=.03, bin=1),
    'staart': dict(n=52000, trek=(0, .42, -1.12), plk=700, sam=.35, fr=.02), 'knot': dict(n=52000, trek=(0, .98, -.42), plk=700, sam=.35, fr=.02),
    'vlechten': dict(n=48000, L=([6.5, 7.3, 8.1], [2.3, 2.7, 3.4]), plk=130, sam=1., kr=(.0, 0), til=.3, zw=.42, kam='scheiding', fr=.012, vlecht=.055, dik=.03),
}
STIJL['krul-v'] = {**STIJL['krul'], 'n': 62000, 'plk': 300, 'L': ([6.5, 7.3, 8.1], [1.9, 2.4, 3.1]), 'kr': (.12, 5.2), 'zw': .36, 'til': .7, 'kam': 'scheiding', 'dik': .1}
STIJL['lang-m'] = {**STIJL['lang'], 'L': ([6.5, 7.3, 8.1], [1.45, 1.95, 2.7])}
STIJL['vlechten-m'] = {**STIJL['vlechten'], 'L': ([6.5, 7.3, 8.1], [1.0, 1.35, 2.0]), 'plk': 120}
def kapsel(v, naam, g, rng, m, hoed=False):
    K = Lijf(v); key = naam + '-v' if naam == 'krul' and g == 'v' else naam + '-m' if naam in ('vlechten', 'lang') and g == 'm' else naam; S = STIJL[key]; N = S['n']
    mask = HAARVELD & (fy < 7.86) if hoed else HAARVELD; p, nr, r = roots(v, mask, int(N * 1.15), rng)
    # een zachte haargrens: aan de rand groeien steeds minder haren
    rand = r[:, 1] - np.interp(r[:, 2], [-.4, .22, .3, .62, .8, 1.02, 1.2], [6.45, 6.62, 7.2, 7.3, 7.62, 7.82, 7.96]) + rng.normal(size=len(r)) * .035; keep = np.flatnonzero(rng.random(len(r)) < sm(rand, -.02, .13) * .9 + .1)[:N]; p, nr, r = p[keep], nr[keep], r[keep]; n = len(p); k = 26; t = np.linspace(0, 1, k)
    rad = .000135; ez = (K.hi - K.lo)[2] / 2; hoog = np.array([K.c[0], K.top, K.zc])
    if 'bol' in S:
        # afro: elk haar groeit recht naar een ronde vorm en is zelf een klein veertje
        C = np.array([0, K.c[1] + .22, K.zc - .06]); bx, by_ = S['bol']; R3 = np.array([K.rx + bx, K.top - C[1] + by_, ez + bx]); d = norm((p - C) / [K.rx, K.top - C[1], ez]); d = norm(d + rng.normal(size=(n, 3)) * .07); tip = C + d * R3 * (1 - np.abs(rng.normal(size=(n, 1))) * .11)
        if hoed: tip[:, 1] = np.minimum(tip[:, 1], K.brow + .16 - .1 * rng.random(n))
        P_ = p[:, None] + (tip - p)[:, None] * t[None, :, None]; cen = rng.choice(n, S['plk'], replace=False); kd = KDTree(len(cen)); [kd.insert(tip[i].tolist(), j) for j, i in enumerate(cen)]; kd.balance(); cl = np.array([kd.find(q.tolist())[1] for q in tip])
        P_ += (P_[cen][cl] - P_) * (t ** 1.2 * .5)[None, :, None]; u = norm(np.cross(tip - p, [.3, 1, .2])); w = norm(np.cross(tip - p, u)); ph = rng.random(len(cen))[cl] * 6.28 + rng.normal(size=n) * .5; a = ph[:, None] + t * 6.28 * 5.5; rr = .042 * np.minimum(1, t * 6)
        P_ += (u[:, None] * np.cos(a)[..., None] + w[:, None] * np.sin(a)[..., None]) * rr[None, :, None]; P_ += np.cumsum(rng.normal(size=P_.shape), 1) * .009; return strands(P_, rad, m, .6)
    if 'trek' in S:
        # strak naar een punt gekamd: elk haar glijdt over de schedel naar het elastiek
        E = np.array([0, K.c[1] + S['trek'][1] * (K.top - K.c[1]), K.zc + S['trek'][2] * ez]); mid = np.array([0, K.c[1], K.zc]); a, b = p - mid, E - mid; la, lb = np.linalg.norm(a, axis=1, keepdims=True), np.linalg.norm(b); ca, cb = a / la, b / lb; om = np.arccos(np.clip(ca @ cb, -.999, .999))[:, None, None]; tt = (t ** .9)[None, :, None]
        P_ = mid + (np.sin((1 - tt) * om) * ca[:, None] + np.sin(tt * om) * cb) / np.sin(om) * (la[:, None] * (1 - tt) + lb * tt); lift = .02 + .055 * rng.random((n, 1)) + .05 * np.sin(np.pi * t)[None]; P_[:, 1:] = K.duw(P_[:, 1:], lift[:, 1:]); P_[:, 1:] += np.cumsum(rng.normal(size=P_[:, 1:].shape), 1) * .0022; strands(P_, rad, m, .8); E = K.duw(E[None], .1)[0]
        q = 15000
        if naam == 'knot':
            u = norm(rng.normal(size=(q, 3))); w = norm(np.cross(u, [0, .35, 1.] + rng.normal(size=(q, 3)) * .16)); a = np.linspace(0, 2.4, 16); R0 = .40 * (1 - .12 * rng.random((q, 1, 1))); bol = np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * w[:, None]; mm_ = 1 + .05 * np.sin(np.arctan2(bol[..., 1:2], bol[..., :1]) * 7 + bol[..., 2:] * 4)
            strands(E + [0, .3, .0] + bol * R0 * mm_ * [1.12, .92, 1.], rad, m, 1.); el = E + [0, .02, 0]; tube([(math.sin(i) * .24, el[1], el[2] + math.cos(i) * .24) for i in np.linspace(0, 6.3, 18)], .045, plain('#8a8a8a', .6))
        else:
            tt = np.linspace(0, 1, 30); o = norm(rng.normal(size=(q, 3))) * rng.random((q, 1)) ** .5; lijn = np.stack([.0 + 1.22 * sm(tt, .1, .62) - .05 * tt, .12 + .5 * np.sin(np.minimum(tt * 2.6, 3.14)) * (tt < .5) + np.where(tt >= .5, .5 * np.sin(np.minimum(tt * 2.6, 3.14)), 0) - 2.75 * sm(tt, .18, 1.35) * 1.15, -.32 + .95 * sm(tt, .28, .85)], 1); br = np.interp(tt, [0, .12, .45, .85, 1.], [.12, .26, .32, .24, .07]); L = rng.uniform(.62, 1., (q, 1)) ** .7; ph = rng.random(60)[(np.arctan2(o[:, 1], o[:, 0]) * 9.5 + 30).astype(int) % 60] * 6.28
            P2 = E + lijn[None] + o[:, None] * br[None, :, None] + np.stack([np.sin(ph[:, None] + tt * 8), 0 * tt[None] + 0 * ph[:, None], np.cos(ph[:, None] + tt * 7)], -1) * (.045 * tt)[None, :, None]; ix = L * tt[None] * 29; i0 = np.minimum(ix.astype(int), 28); fr_ = (ix - i0)[..., None]; rij = np.arange(q)[:, None]; P2 = P2[rij, i0] * (1 - fr_) + P2[rij, i0 + 1] * fr_; P2 += np.cumsum(rng.normal(size=P2.shape), 1) * .003; strands(P2, rad, m, .5); tube([(math.sin(i) * .17, E[1] + .14 + .08 * math.cos(i), E[2] - .3 + math.cos(i) * .1) for i in np.linspace(0, 6.3, 16)], .06, plain('#8a8a8a', .6))
        return
    L = np.interp(r[:, 1], *S['L']) * rng.uniform(.86, 1.03, n); kant = np.where(r[:, 0] > (.34 if naam == 'zij' else .05 if S['kam'] == 'scheiding' else 0), 1., -1.); th = np.arctan2(r[:, 0], r[:, 2] - .2)
    z1 = np.zeros(n); o1 = np.ones(n); top_ = sm(r[:, 1], 7.45, 7.95)
    kam = {'voor': np.stack([.28 * top_ + r[:, 0] * .15, -.75 * (1 - top_), .25 + .75 * top_], 1), 'opzij': np.stack([kant * np.where(kant > 0, .55, 1.) * (.2 + .9 * top_), .28 * top_ - .5 * (1 - top_), -.12 + .35 * top_ * sm(r[:, 2], .6, 1.2)], 1), 'op': np.stack([r[:, 0] * .2, o1 * .3 - .7 * (1 - top_), .28 * top_ + .1], 1),
           'rond': np.stack([np.sin(th) * .7, -.1 * o1, np.cos(th) * .6], 1), 'scheiding': np.stack([kant * (.75 + .25 * top_), -.15 * o1, np.interp(r[:, 2], [-.6, .3, 1.2], [-.8, -.35, .05])], 1)}[S['kam']]
    G = min(1700, n); gi = rng.choice(n, G, replace=False); q = p[gi].copy(); d = norm(nr[gi] * S['til'] + kam[gi]); s = (L[gi] / (k - 1))[:, None]; W = [q]; laag = .03 + S.get('dik', .02) + .09 * rng.random(G) * (S['til'] > .3); laag = laag * (.35 if hoed else 1)
    for j in range(1, k):
        val = S['zw'] * (1 + 1.2 * t[j] * (S['zw'] > .3)); d = d + [0, -val, 0]
        if S['zw'] > .3:
            onder = q[:, 1] < K.lo[1] - .1; vd = np.where(r[gi][:, 2] > .02, 1., -1.); d[:, 0] *= np.where(onder, .72, 1); d[:, 2] += np.where(q[:, 1] < 6.15, vd * .16, 0)
            vrij = (q[:, 2] > .55) & (abs(q[:, 0]) < K.rx * .93) & (q[:, 1] < K.brow + .35); d[:, 0] += np.where(vrij, np.sign(q[:, 0] + 1e-6) * .55, 0)  # niet voor het gezicht hangen
            if S.get('bin'): d[:, 0] -= np.where(t[j] > .78, np.sign(q[:, 0]) * .35, 0)
        d = norm(d); q2 = K.duw(q + d * s, laag); d = norm(d * .5 + norm(q2 - q) * .5); q = q2; W.append(q)
    W = np.stack(W, 1); kd = KDTree(G); sch = np.array([kant[gi] * 3 * (S['kam'] in ('scheiding', 'opzij')) * (r[gi][:, 1] > 7.5)]).T; Gp = np.concatenate([p[gi][:, :1] + sch, p[gi][:, 1:]], 1); [kd.insert(a.tolist(), i) for i, a in enumerate(Gp)]; kd.balance()
    zoek = np.concatenate([p[:, :1] + (kant * 3 * (S['kam'] in ('scheiding', 'opzij')) * (r[:, 1] > 7.5))[:, None], p[:, 1:]], 1); nb = [kd.find_n(a.tolist(), 4) for a in zoek]; I = np.array([[x[1] for x in a] for a in nb]); D_ = np.array([[x[2] for x in a] for a in nb]); w = 1 / (D_ + .02) ** 2; w /= w.sum(1, keepdims=True); rel = W - W[:, :1]; sch_ = (L / L[gi][I[:, 0]]).clip(.6, 1.3)
    P_ = p[:, None] + np.einsum('nk,nkjc->njc', w, rel[I]) * sch_[:, None, None]
    cen = rng.choice(n, S['plk'], replace=False); kc = KDTree(len(cen)); [kc.insert(zoek[i].tolist(), j) for j, i in enumerate(cen)]; kc.balance(); cl = np.array([kc.find(a.tolist())[1] for a in zoek]); mid = P_[cen][cl]
    pr = t ** (.55 if 'vlecht' in S or key.startswith('krul') else 1.1) * S['sam']; van = P_ - mid
    if 'vlecht' in S:
        pr = np.minimum(1, t * 7); tak = rng.integers(0, 3, n) * 2.094; a = tak[:, None] + np.linspace(0, 1, k) * L[cen][cl][:, None] * 11.; b = S['vlecht'] * np.minimum(1, t * 6) * np.interp(t, [0, .9, 1], [1, 1, .5]); o = norm(rng.normal(size=(n, 3))) * (rng.random((n, 1)) ** .4) * .036
        P_ = mid + van * (1 - pr)[None, :, None] + (np.stack([np.sin(a), 0 * a, np.sin(2 * a) * .6], -1) * b[None, :, None]) + o[:, None] * np.minimum(1, t * 6)[None, :, None]
    else:
        P_ = mid + van * (1 - pr)[None, :, None]; kr, sl = S['kr']; T = norm(np.gradient(mid, axis=1)); u = norm(np.cross(T, [.12, .2, 1.])); w2 = np.cross(T, u); ph = (rng.random(len(cen)) * 6.28)[cl] + rng.normal(size=n) * .22; sn = (rng.uniform(.8, 1.2, len(cen)) * np.sign(rng.random(len(cen)) - .5))[cl]
        if naam == 'golf': ph = np.interp(r[:, 1], [6.5, 8.1], [0, 2.5]) + rng.normal(size=len(cen))[cl] * .55; sn = np.ones(n)
        a = ph[:, None] + t[None] * 6.28 * sl * sn[:, None]; e = kr * sm(t, 0, .3); P_ = P_ + (u[:, None] if u.ndim == 2 else u) * (np.cos(a) * e)[..., None] + w2 * (np.sin(a) * e * (.45 if naam == 'golf' else 1))[..., None]
    los = rng.random(n) < .035; P_[:, 1:] += np.cumsum(rng.normal(size=P_[:, 1:].shape), 1) * (S['fr'] * .055 * np.where(los, 3.5, 1.))[:, None, None]
    P_[:, 1:] = K.duw(P_[:, 1:], .012); strands(P_, rad * (1.1 if 'vlecht' in S else 1), m, .45)

# ---------- hoeden: elke rand volgt de echte omtrek van het hoofd ----------
def hoed(v, naam, c):
    K = Lijf(v); n = 72; th = np.linspace(0, 2 * math.pi, n, endpoint=False); C = np.array([0, 0, K.zc])
    def omtrek(y):
        """Straal van het hoofd in elke richting, op hoogte y."""
        h = K.h[abs(K.h[:, 1] - y) < .16] - C; a = np.arctan2(h[:, 0], h[:, 2]); q = np.hypot(h[:, 0], h[:, 2]); o = np.array([(q * np.exp(-((a - x + math.pi) % (2 * math.pi) - math.pi) ** 2 / .03)).sum() / max(1e-6, np.exp(-((a - x + math.pi) % (2 * math.pi) - math.pi) ** 2 / .03).sum()) for x in th]); return (o + np.roll(o[::-1], 1)) / 2
    H = K.top - K.brow; y0 = K.brow + {'kroon': .42, 'fez': .42, 'baret': .30, 'hoge': .30, 'tover': .24}.get(naam, .22) * H * 1.; R0 = omtrek(y0 + .08) + .075; zak = lambda a, f=.0, b=.22: f * np.cos(a) - b * (1 - np.cos(a)) / 2  # achter zit hij lager
    def schil(R_, m, sub=1, solid=.008, zk=.22, vorm=None):
        """R_ = [(schaal van de hoofdomtrek, extra straal, hoogte boven de rand)]."""
        vs = []
        for i, (a, e, y) in enumerate(R_):
            q = R0 * a + e; P = np.stack([np.sin(th) * q, y0 + y + zak(th, 0, zk) * max(0, 1 - max(0, y) / 1.1), K.zc + np.cos(th) * q], 1)
            if vorm: P = vorm(P, i, y)
            vs.append(P)
        return mesh(np.concatenate(vs), [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(R_) - 1) for j in range(n)], m, sub=sub, solid=solid)
    dik = K.top - y0; koepel = lambda h, a0=1., m=10, pw=1.: [(a0 * math.cos(x) ** .62 + .0005, 0, h * math.sin(x) ** pw) for x in np.linspace(0, math.pi / 2 * .996, m)]
    def klep(L, m, br=1.12, zakt=.30, bol=.16, y=.02):
        """De klep van een pet: een gebogen plaat vanaf de rand."""
        a = np.linspace(-br, br, 33); vs = []
        for s in np.linspace(0, 1, 7):
            q = np.interp((a + 2 * math.pi) % (2 * math.pi), th, R0, period=2 * math.pi) * 1.01; ln = L * np.cos(a / br * math.pi / 2) ** .55 * s; vs.append(np.stack([np.sin(a) * q + np.sin(a) * ln * .35, y0 + y - zakt * s ** 1.2 - bol * (np.sin(a) / math.sin(br)) ** 2 * (.25 + s), K.zc + np.cos(a) * q + ln], 1))
        return mesh(np.concatenate(vs), [(i * 33 + j, i * 33 + j + 1, (i + 1) * 33 + j + 1, (i + 1) * 33 + j) for i in range(6) for j in range(32)], m, sub=1, solid=.018)
    def lijn(pts, r_, m): return tube(pts, r_, m)
    def rondom(a, e, y, r_, m, zk=.22): q = R0 * a + e; return tube([(math.sin(x) * q[i % n], y0 + y + zak(x, 0, zk), K.zc + math.cos(x) * q[i % n]) for i, x in [(j, th[j % n]) for j in range(0, n + 1, 2)]], r_, m)
    st = cloth(c) if c else None; goud = plain('#d9a93f', .22, 1.); lint = lambda k: cloth(k, 'zijde')
    if naam == 'pet':
        schil([(1., .01, -.02)] + [(a, .02, y) for a, _, y in koepel(dik + .2, 1.02)], st); klep(.92, cloth(tint(c, -.18))); rondom(1., .035, .05, .018, cloth(tint(c, -.3))); ball(np.array([0, y0 + dik + .22, K.zc]), .07, st, (1, .5, 1))
        for a in np.linspace(0, 2 * math.pi, 6, endpoint=False) + .001: tube([(math.sin(a) * (np.interp(a, th, R0) * 1.02 + .035) * math.cos(x) ** .62, y0 + (dik + .2) * math.sin(x) + .01 + zak(a) * (1 - math.sin(x)), K.zc + math.cos(a) * (np.interp(a, th, R0) * 1.02 + .035) * math.cos(x) ** .62) for x in np.linspace(.05, 1.55, 12)], .011, cloth(tint(c, -.3)))
        w = cloth('#f2efe6'); q = np.interp(0, th, R0); ball(np.array([0, y0 + .48, K.zc + q * .985]), 1., w, (.27, .2, .06))
    elif naam == 'muts':
        k = cloth(c, 'brei'); rib = lambda P, i, y: P + np.stack([np.sin(th), 0 * th, np.cos(th)], 1) * (np.cos(th * 36) * .018)[:, None]; schil([(1.0, .02, -.05), (1.02, .05, .25), (1.03, .06, .55), (.98, .06, .85 * dik + .1), (.8, .04, dik + .12), (.45, .02, dik + .3), (.12, 0, dik + .36), (.001, 0, dik + .36)], k, vorm=rib, solid=.012); schil([(1.02, .05, -.16), (1.05, .10, -.1), (1.06, .115, .1), (1.05, .10, .3), (1.02, .05, .36)], cloth(tint(c, -.1), 'brei'), vorm=rib, solid=.014)
    elif naam == 'baret':
        k = cloth(c, 'stof'); schil([(1.0, .02, -.04), (1.0, .03, .1)], plain('#17131a', .55), sub=1, zk=.1)
        def scheef(P, i, y): f = sm(y, .05, .3); P = P.copy(); P[:, 0] += .30 * f; P[:, 1] -= (P[:, 0] - .2) * .30 * f; return P
        schil([(1.0, .03, .06), (1.18, .06, .1), (1.34, .08, .24), (1.33, .08, .42), (1.12, .05, .60), (.7, .02, .70), (.25, 0, .74), (.001, 0, .75)], k, zk=.1, vorm=scheef); tube([(.32, y0 + .66, K.zc), (.34, y0 + .80, K.zc)], .03, k)
    elif naam in ('strohoed', 'hoed', 'cowboy', 'hoge'):
        k = {'strohoed': lambda: cloth('#d8bd84', 'brei'), 'hoed': lambda: cloth('#4a4450'), 'cowboy': lambda: cloth('#7d5230'), 'hoge': lambda: cloth('#1a181f', 'zijde')}[naam](); h = {'strohoed': dik + .28, 'hoed': dik + .42, 'cowboy': dik + .58, 'hoge': dik + 1.0}[naam]; bw = {'strohoed': 1.0, 'hoed': .62, 'cowboy': 1.0, 'hoge': .48}[naam]
        def rand(P, i, y):
            P = P.copy(); d = np.hypot(P[:, 0], P[:, 2] - K.zc) - R0; f = np.clip(d / bw, 0, 1); s_ = np.sin(th) ** 2; P[:, 1] += {'strohoed': -.10 * f, 'hoed': f * (.10 * s_ - .16 * (np.cos(th) > 0) * np.cos(th) ** 2 + .1 * (np.cos(th) < 0)), 'cowboy': f ** 1.7 * (.62 * s_ ** 1.5 - .22 * np.cos(th) ** 2), 'hoge': f ** 2 * .22 * s_}[naam]
            if naam == 'cowboy': P[:, 0] *= 1 - .10 * f * s_
            return P
        schil([(1., .02, .0), (1., .05, -.03)] + [(1., .05 + bw * q, -.03) for q in (.15, .35, .6, .85, 1.)], k, vorm=rand, solid=.012, zk=.1)
        def kruin(P, i, y):
            P = P.copy(); f = sm(y / h, .35, 1.); fr = np.cos(th)
            if naam in ('hoed', 'cowboy'): x = P[:, 0]; P[:, 0] = x * (1 - f * (.30 if naam == 'hoed' else .24) * sm(fr, -.2, .9)); binnen = np.exp(-(x / .30) ** 2); P[:, 1] -= f * binnen * (.20 if naam == 'hoed' else .26) * (y / h > .8)
            return P
        kr = {'strohoed': [(1., .015, 0), (.99, .01, h * .55), (.96, 0, h * .88), (.88, 0, h * .98), (.5, 0, h), (.001, 0, h)], 'hoge': [(1., .015, 0), (.97, .01, h * .4), (.98, .01, h * .75), (1.04, .02, h * .97), (1.02, .02, h), (.5, 0, h), (.001, 0, h)]}.get(naam, [(1., .015, 0), (.985, .01, h * .3), (.95, 0, h * .6), (.88, 0, h * .85), (.76, 0, h * .97), (.55, 0, h), (.3, 0, h), (.001, 0, h)]); schil(kr, k, vorm=kruin, zk=.1, sub=2)
        lk = {'strohoed': '#7a2630', 'hoed': '#1d1a22', 'cowboy': '#33200f', 'hoge': '#7a1c2c'}[naam]; b = .24 if naam != 'cowboy' else .13; schil([(1., .03, .02), (1., .045, .05), (.995, .045, b), (.995, .025, b + .03)], lint(lk), vorm=kruin, zk=.1)
        if naam == 'cowboy': ball(np.array([0, y0 + .1, K.zc + np.interp(0, th, R0) + .05]), .085, goud, (1.3, .8, .4))
    elif naam == 'helm':
        k = plain('#f2c21e', .3, 0, .7); schil([(1.08, .09, -.05)] + [(a, .10, y) for a, _, y in koepel(dik + .3, 1.08, 11)], k, sub=2, zk=.12); schil([(1.08, .07, -.02), (1.08, .15, -.05), (1.08, .24, -.09), (1.08, .22, -.12)], k, zk=.12); klep(.62, k, 1.15, .16, .1, -.02); q = R0[0] * 1.08 + .1
        for x, w in ((0, .075), (-.36, .045), (.36, .045)): tube([(x * (1 - .2 * math.sin(a)), y0 + (dik + .3) * abs(math.sin(a)) ** 1. * (1 - .09 * abs(x)) + .015, K.zc + q * (1 if math.cos(a) > 0 else 1.) * np.sign(math.cos(a)) * abs(math.cos(a)) ** .62) for a in np.linspace(.12, 2.6, 26)], w, k)
        ball(np.array([0, y0 + .33, K.zc + q * .96]), 1., plain('#f4f1ea', .4), (.2, .15, .06))
    elif naam == 'fez':
        k = cloth(c); h = dik + .72; schil([(1., .01, 0), (.96, .01, h * .3), (.90, 0, h * .65), (.84, 0, h * .97), (.82, 0, h), (.4, 0, h), (.001, 0, h)], k, zk=.12); zw = plain('#15121a', .7); tube([(0, y0 + h + .02, K.zc), (.4, y0 + h + .04, K.zc + .2), (.78, y0 + h - .05, K.zc + .34), (.84, y0 + h - .4, K.zc + .4), (.85, y0 + h - .62, K.zc + .4)], .02, zw); [tube([(.85 + math.sin(a) * .02, y0 + h - .6, K.zc + .4 + math.cos(a) * .02), (.85 + math.sin(a) * .06, y0 + h - .98, K.zc + .4 + math.cos(a) * .06)], .014, zw) for a in np.linspace(0, 6.28, 14)]
    elif naam == 'kapitein':
        w = cloth('#f6f4ee'); d = plain('#121a2c', .55); bult = lambda P, i, y: np.stack([P[:, 0], P[:, 1] + (np.cos(th) > 0) * np.cos(th) ** 2 * .20 * sm(y, .3, .6), P[:, 2]], 1); schil([(1., .02, -.02), (1.01, .03, .34)], d, zk=.1); schil([(1.01, .02, .32), (1.12, .05, .46), (1.24, .08, .62), (1.22, .07, .72), (.9, .02, .82), (.4, 0, .86), (.001, 0, .87)], w, zk=.1, vorm=bult, sub=2); klep(.62, plain('#0d1018', .12, 0, 1.), 1.05, .30, .16, .02); q = R0[0] + .05
        rondom(1.01, .04, .035, .02, goud, .1); tube([(math.sin(a) * (np.interp(a % 6.2832, th, R0) + .07), y0 + .1 - .03 * math.cos(a * 3), K.zc + math.cos(a) * (np.interp(a % 6.2832, th, R0) + .07)) for a in np.linspace(-1.1, 1.1, 20)], .03, goud); ball(np.array([0, y0 + .36, K.zc + q + .03]), .13, goud, (1., 1.2, .4)); [tube([(s * .1, y0 + .3, K.zc + q + .03), (s * .26, y0 + .36, K.zc + q), (s * .3, y0 + .48, K.zc + q)], .03, goud) for s in (-1, 1)]
    elif naam == 'tulband':
        k = cloth(c or '#f2ead8'); schil([(1., .03, 0), (1.06, .05, .3), (1.04, .05, .7), (.8, .02, dik + .22), (.4, 0, dik + .34), (.001, 0, dik + .36)], k)
        for i in range(9):  # lange banen stof die om en om kruisen
            s = 1 if i % 2 else -1; a0 = .16 + i * .012; y = -.02 + i * .105; q = 1.05 + .045 * math.sin(i * .9) - .03 * max(0, i - 4); vs = []
            for j, d in enumerate(np.linspace(-1, 1, 7)): rr = R0 * q + .09 * math.cos(d * 1.45) + .02; vs.append(np.stack([np.sin(th) * rr, y0 + y + .13 * d + .17 * np.cos(th + .0) * s * np.sin(th) * 2 * .5 + .10 * np.cos(th) ** 2 * (np.cos(th) > 0) + zak(th) * .7, K.zc + np.cos(th) * rr], 1))
            mesh(np.concatenate(vs), [(a * n + b, a * n + (b + 1) % n, (a + 1) * n + (b + 1) % n, (a + 1) * n + b) for a in range(6) for b in range(n)], k, sub=1)
        q = R0[0] * 1.06 + .14; ball(np.array([0, y0 + .5, K.zc + q]), .12, plain('#7a1230', .06, 0, 1.), (1, 1.25, .5)); tube([(math.sin(a) * .15, y0 + .5 + math.cos(a) * .18, K.zc + q) for a in np.linspace(0, 6.3, 20)], .025, goud)
    elif naam == 'tover':
        k = cloth('#33286e', 'zijde'); h = dik + 1.75
        def knak(P, i, y): f = sm(y / h, .45, 1.); P = P.copy(); P[:, 0] += .38 * f ** 1.6; P[:, 1] -= .10 * f; return P
        slap = lambda P, i, y: P + np.stack([0 * th, (.10 * np.sin(th * 2 + .6) - .06) * np.clip((np.hypot(P[:, 0], P[:, 2] - K.zc) - R0) / .9, 0, 1), 0 * th], 1); schil([(1., .02, 0), (1., .06, -.03)] + [(1., .06 + .92 * q, -.03) for q in (.15, .35, .6, .85, 1.)], k, vorm=slap, solid=.012, zk=.1); schil([(1., .015, 0), (.93, 0, h * .14), (.78, 0, h * .32), (.60, 0, h * .5), (.42, 0, h * .67), (.25, 0, h * .82), (.10, 0, h * .95), (.001, 0, h)], k, vorm=knak, sub=2, zk=.1); schil([(1., .03, .02), (1., .045, .05), (.97, .045, .24), (.97, .025, .27)], lint('#6a4a16'), zk=.1); q = R0[0] + .06; tube([(x, y0 + y, K.zc + q) for x, y in ((-.14, .05), (.14, .05), (.14, .25), (-.14, .25), (-.14, .05))], .025, goud)
        for a, f, s in ((-.55, .34, 1.), (.4, .42, .9), (-.15, .56, .8), (.7, .27, .8), (-.05, .32, 1.1), (.2, .70, .6)):  # sterren
            rr = np.interp(f, [0, .14, .32, .5, .67, .82, 1], [1, .93, .78, .6, .42, .25, 0]) * np.interp(a % 6.2832, th, R0); p0 = np.array([math.sin(a) * rr + .38 * float(sm(f, .45, 1.)) ** 1.6, y0 + f * h, K.zc + math.cos(a) * rr + .03]); pts = [(p0[0] + math.sin(i * math.pi / 5) * (.095 if i % 2 == 0 else .04) * s, p0[1] + math.cos(i * math.pi / 5) * (.095 if i % 2 == 0 else .04) * s, p0[2]) for i in range(10)]; mesh(np.array(pts + [tuple(p0 + [0, 0, .03])]), [(i, (i + 1) % 10, 10, 10) for i in range(10)], plain('#ffd75a', .3, .9), smooth=False)
    elif naam == 'kroon':
        n2 = 160; a = np.linspace(0, 2 * math.pi, n2, endpoint=False); rr = np.interp(a, th, R0, period=2 * math.pi) + .03; pt_ = np.abs((a * 8 / (2 * math.pi) + .5) % 1 - .5) * 2; hg = .30 + .62 * (1 - pt_) ** 1.25; vs = np.concatenate([np.stack([np.sin(a) * (rr + d), y0 + zak(a, 0, .12) + h, K.zc + np.cos(a) * (rr + d)], 1) for d, h in ((0, 0 * a), (.02, .14 + 0 * a), (.05, .3 + 0 * a), (.12, hg))]); g_ = plain('#e2ae34', .2, 1.)
        mesh(vs, [(i * n2 + j, i * n2 + (j + 1) % n2, (i + 1) * n2 + (j + 1) % n2, (i + 1) * n2 + j) for i in range(3) for j in range(n2)], g_, solid=.01); rondom(1., .05, .02, .045, g_, .12); rondom(1., .07, .28, .03, g_, .12); f = cloth('#7a1026', 'zijde'); schil([(.97, 0, .05), (.98, 0, .3), (.9, 0, dik * .8), (.6, 0, dik + .1), (.001, 0, dik + .16)], f, zk=.12)
        for i in range(8): x = i * math.pi / 4; q = np.interp(x, th, R0, period=2 * math.pi); ball(np.array([math.sin(x) * (q + .15), y0 + zak(x, 0, .12) + .97, K.zc + math.cos(x) * (q + .15)]), .07, g_); ball(np.array([math.sin(x) * (q + .08), y0 + zak(x, 0, .12) + .15, K.zc + math.cos(x) * (q + .08)]), .075, plain(['#b3122e', '#1c49b8'][i % 2], .05, 0, 1.), (1, 1.2, .6)); x += math.pi / 8; q = np.interp(x, th, R0, period=2 * math.pi); ball(np.array([math.sin(x) * (q + .08), y0 + zak(x, 0, .12) + .15, K.zc + math.cos(x) * (q + .08)]), .045, plain('#f1ede2', .12, 0, 1.))
