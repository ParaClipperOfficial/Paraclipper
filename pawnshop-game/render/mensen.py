# Bouwt elke klant als 3D-mens (lichaam, kleding, haar) en rendert een portretvel (5 gezichten) en een loopvel (36 houdingen).
# Het lichaam komt uit de vrije CC0-gegevens van MakeHuman/MPFB2 (pip download anny; map anny/data/mpfb2).
# Gebruik: python3 mensen.py <mpfb2-map> <volk.json> <uitmap> [deel/totaal | nummers] [p|l|s]
import sys, os, json, gzip, math, random, zlib, numpy as np, bpy
from functools import lru_cache
DATA, VOLK, OUT = sys.argv[1:4]; SEL = sys.argv[4] if len(sys.argv) > 4 else '0/1'; WHAT = sys.argv[5] if len(sys.argv) > 5 else 'pl'; SPP = int(os.environ.get('SPP', 20)); os.makedirs(OUT, exist_ok=True)
MOODS = os.environ.get('MOODS', 'boos,gewoon,blij,knipper').split(',')
sc = bpy.context.scene; lin = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def col(h, k=1.): h = h.lstrip('#'); h = ''.join(x * 2 for x in h) if len(h) == 3 else h; return tuple(min(1., lin(int(h[i:i + 2], 16) / 255) * k) for i in (0, 2, 4)) + (1.,)
def hx(h): h = h.lstrip('#'); h = ''.join(x * 2 for x in h) if len(h) == 3 else h; return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def tint(h, n): v = hx(h); return '#' + ''.join('%02x' % int(max(0, min(255, x + (255 - x) * n if n > 0 else x * (1 + n)))) for x in v)
def mute(h, a=.78): v = hx(h); g = sum(v) / 3; return '#' + ''.join('%02x' % int(g + (x - g) * a) for x in v)
# ---------- basislichaam ----------
V, UV, F, FT, FG = [], [], [], [], []; grp = ''
for l in open(DATA + '/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('vt '): UV.append([float(x) for x in l.split()[1:3]])
    elif l.startswith('g '): grp = l.split()[1]
    elif l.startswith('f '): q = [p.split('/') for p in l.split()[1:]]; F.append([int(p[0]) - 1 for p in q]); FT.append([int(p[1]) - 1 for p in q]); FG.append(grp)
B = np.array(V); UV = np.array(UV); FG = np.array(FG); G = json.load(open(DATA + '/mesh_metadata/basemesh_vertex_groups.json')); ix = lambda n: np.concatenate([np.arange(a, b + 1) for a, b in G[n]])
FQ = np.array([f if len(f) == 4 else f + [f[-1]] for f in F]); FC = B[FQ].mean(1)
rig = json.load(open(DATA + '/rigs/standard/rig.game_engine.json')); W = json.load(open(DATA + '/rigs/standard/weights.game_engine.json'))['weights']; bones = []
def order(p):
    for b in rig:
        if rig[b]['parent'] == p: bones.append(b); order(b)
order(''); PAR = [bones.index(rig[b]['parent']) if rig[b]['parent'] else -1 for b in bones]; WM = np.zeros((len(B), len(bones)), np.float32)
for i, b in enumerate(bones):
    if W.get(b): a = np.array(W[b]); WM[a[:, 0].astype(int), i] = a[:, 1]
WM /= np.maximum(WM.sum(1, keepdims=True), 1e-6); WM[WM.sum(1) < .5, bones.index('head')] = 1
JV = [ix(rig[b]['head']['cube_name']) if rig[b]['head'].get('cube_name') else np.array(rig[b]['head']['vertex_indices']) for b in bones]
@lru_cache(400)
def target(n):
    d = np.zeros_like(B)
    with gzip.open(f'{DATA}/targets/{n}.target.gz', 'rt') as f:
        for l in f:
            if l[0] != '#' and l.strip(): p = l.split(); d[int(p[0])] = [float(x) for x in p[1:4]]
    return d
bx, by, bz = B.T; ax = abs(bx); BODY = np.zeros(len(B), bool); BODY[ix('body')] = 1
# ---------- wie is dit ----------
def shape(P, rng):
    m = 'male' if P['man'] else 'female'; s = P['si']; pl = P['plek']; M = P['b']
    race = {'asian': 1.} if pl == 'tokio' or P['name'].split()[0] in ('Mei', 'Dewi', 'Chen') else {'african': 1.} if s >= 4 else {'african': .55, 'caucasian': .45} if s == 3 else {'caucasian': .8, 'african': .2} if s == 2 else {'caucasian': 1.}
    ages = [{'young': 1.}, {'young': .62, 'old': .38}, {'young': .12, 'old': .88}][P['age']]; v = B.copy(); heavy = np.clip((M - 1.02) / .24, 0, 1) * .8; slim = np.clip((1. - M) / .14, 0, 1) * .5
    for a, wa in ages.items():
        for r, wr in race.items(): v += target(f'macrodetails/{r}-{m}-{a}') * wa * wr
        mu = 'averagemuscle'
        for wt, ww in (('maxweight', heavy), ('minweight', slim), ('averageweight', 1 - heavy - slim)):
            if ww > 0: v += target(f'macrodetails/universal-{m}-{a}-{mu}-{wt}') * wa * ww
    pick = lambda f, k=.5: np.zeros(1) if rng.random() < .25 else target(f) * float(rng.random() ** 1.3 * k); two = lambda a, k=.5: pick(a + ('-decr' if rng.random() < .5 else '-incr'), k)
    for n, k in (('nose/nose-scale-horiz', .6), ('nose/nose-scale-vert', .5), ('nose/nose-hump', .6), ('nose/nose-scale-depth', .5), ('nose/nose-point-width', .6), ('chin/chin-width', .6), ('chin/chin-height', .5), ('chin/chin-prominent', .5), ('head/head-scale-horiz', .4), ('head/head-fat', .5), ('mouth/mouth-scale-horiz', .5), ('mouth/mouth-lowerlip-volume', .5), ('mouth/mouth-upperlip-volume', .5), ('forehead/forehead-scale-vert', .3)): v = v + two(n, k)
    for n in rng.permutation(['oval', 'round', 'square', 'rectangular', 'diamond', 'triangular'])[:2]: v = v + target('head/head-' + n) * float(rng.random() * .45)
    for a in ('cheek-bones', 'cheek-volume', 'eye-scale', 'eye-height2', 'ear-scale'): d = 'cheek' if 'cheek' in a else 'eyes' if 'eye' in a else 'ears'; w = '-decr' if rng.random() < .5 else '-incr'; k = float(rng.random() * .5); v = v + (target(f'{d}/l-{a}{w}') + target(f'{d}/r-{a}{w}')) * k
    if P['age'] == 2: v = v + (target('eyes/l-eye-bag-incr') + target('eyes/r-eye-bag-incr')) * .5
    v[:, 0] *= np.interp(v[:, 1], [5.0, 6.0], [.86, 1.]); hs = np.interp(v[:, 1], [5.75, 6.3], [1., 1.1]) * (B[:, 1] > 5.5) + (B[:, 1] <= 5.5); v = (v - [0, 5.9, .1]) * hs[:, None] + [0, 5.9, .1]
    return v, max(race, key=race.get)
def express(v, race, mood):
    e = lambda n, k: target(f'expression/units/{race}/{n}') * k; both = lambda a, b, k: e(f'{a}-left-{b}', k) + e(f'{a}-right-{b}', k)
    return v + {'boos': lambda: both('eyebrows', 'down', 1.) + e('mouth-depression', .7) + e('mouth-compression', .5) + both('eye', 'slit', .35), 'gewoon': lambda: e('mouth-corner-puller', .15), 'blij': lambda: e('mouth-corner-puller', .95) + e('mouth-part-later', .35) + both('eye', 'slit', .25) + both('eyebrows', 'up', .25), 'knipper': lambda: both('eye', 'closure', 1.) + e('mouth-corner-puller', .15), 'praat': lambda: e('mouth-open', .32) + e('mouth-corner-puller', .2) + both('eyebrows', 'up', .3)}[mood]()
R = lambda a, ang: (lambda c, s: np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[a]))(math.cos(math.radians(ang)), math.sin(math.radians(ang)))
def skin_pose(v, pose, up=0.):
    J = np.stack([v[j].mean(0) for j in JV]); Rg, Jp = [], []
    for i, b in enumerate(bones):
        r = pose.get(b, np.eye(3)); p = PAR[i]
        if p < 0: Rg.append(r); Jp.append(J[i] + [0, up, 0])
        else: Rg.append(Rg[p] @ r); Jp.append(Jp[p] + Rg[p] @ (J[i] - J[p]))
    Rg, Jp = np.stack(Rg), np.stack(Jp); T = Jp - np.einsum('bij,bj->bi', Rg, J); RR = np.einsum('vb,bij->vij', WM, Rg); return np.einsum('vij,vj->vi', RR, v) + WM @ T, Rg, Jp
def arms(l=(0, 0), r=(0, 0), out=5.):
    """Schouder- en elleboogzwaai in graden (naar voren is plus); de armen hangen naar beneden."""
    P = {}
    for s, sg, (a, e) in (('l', 1, l), ('r', -1, r)): P['upperarm_' + s] = R('x', -a) @ R('z', -sg * (34 - out)); U = R('z', -sg * (34 - out)); P['lowerarm_' + s] = U.T @ R('x', 34 - e) @ U @ R('y', sg * -14)
    for s in 'lr':
        for f in ('index', 'middle', 'ring', 'pinky'): P[f + '_01_' + s] = R('z', (-1 if s == 'l' else 1) * 18)
    return P
def legs(l, r): return {'thigh_l': R('x', -l[0]), 'calf_l': R('x', l[1]), 'foot_l': R('x', l[2]), 'thigh_r': R('x', -r[0]), 'calf_r': R('x', r[1]), 'foot_r': R('x', r[2])}
# ---------- materialen ----------
class M:
    def __init__(s): s.m = bpy.data.materials.new('m'); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes['Principled BSDF']
    def n(s, k, ins={}, **a):
        x = s.t.nodes.new(k)
        for q, v in a.items(): setattr(x, q, v)
        for q, v in ins.items(): s.set(x, q, v)
        return x
    def set(s, x, q, v): s.t.links.new(v, x.inputs[q]) if isinstance(v, bpy.types.NodeSocket) else setattr(x.inputs[q], 'default_value', v)
    def bs(s, **k):
        for q, v in k.items(): s.set(s.b, q.replace('_', ' '), v)
        return s.m
    def attr(s, n): return s.n('ShaderNodeAttribute', attribute_name=n)
    def mix(s, f, a, b, mode='MIX'): return s.n('ShaderNodeMix', {0: f, 6: a, 7: b}, data_type='RGBA', blend_type=mode).outputs[2]
    def ma(s, op, a, b=0., c=0.): return s.n('ShaderNodeMath', {0: a, 1: b, 2: c}, operation=op).outputs[0]
    def noise(s, v, sc, det=3): return s.n('ShaderNodeTexNoise', {'Vector': v, 'Scale': sc, 'Detail': det}).outputs[0]
def skinmat(P, tone):
    t = M(); a = t.attr('mask'); q = t.n('ShaderNodeSeparateColor', {0: a.outputs[0]}); rest = t.attr('rest').outputs[1]; k = P['si']; base = col(tone); red = tuple(np.clip(np.array(base[:3]) * ([1.05, .62, .56] if k < 3 else [1.1, .7, .62]), 0, 1)) + (1.,); lip = tuple(np.array(base[:3]) * ([.74, .42, .43] if k < 3 else [.7, .46, .45])) + (1.,)
    if not P['man']: lip = tuple(np.array(lip[:3]) * [1.05, .75, .8]) + (1.,)
    n1 = t.noise(rest, 1.6, 4); n2 = t.noise(rest, 22., 3); c = t.mix(t.ma('MULTIPLY', q.outputs[0], .55), base, red); c = t.mix(t.ma('MULTIPLY', t.ma('SUBTRACT', n1, .35), .5), c, red); c = t.mix(t.ma('MULTIPLY', t.ma('GREATER_THAN', n2, .64), .12 if k < 3 else .2), c, tuple(np.array(base[:3]) * .55) + (1.,)); c = t.mix(q.outputs[1], c, lip); c = t.mix(t.ma('MULTIPLY', q.outputs[2], .32 if P['man'] else 0.), c, tuple(np.array(col(P['hair'])[:3]) * .5 + np.array(base[:3]) * .3) + (1.,))
    b = t.n('ShaderNodeBump', {'Height': t.ma('ADD', t.noise(rest, 60., 3), t.ma('MULTIPLY', t.noise(rest, 9., 4), .9 if P['age'] == 2 else .25)), 'Distance': .0011, 'Strength': .5 + .3 * P['age']}).outputs[0]
    return t.bs(Base_Color=c, Roughness=t.ma('ADD', t.ma('MULTIPLY', n2, .2), .4), Subsurface_Weight=.22, Subsurface_Radius=(.012, .005, .0028), Subsurface_Scale=1., Normal=b, Specular_IOR_Level=.4)
def cloth(c, kind='stof', c2=None, name=''):
    """Kledingstof met plooien. kind bepaalt het weefsel, name een opdruk (strepen, hesje)."""
    t = M(); rest = t.attr('rest').outputs[1]; xyz = t.n('ShaderNodeSeparateXYZ', {0: rest}); C = col(mute(c)); n = t.noise(rest, 1.7, 4); mp = t.n('ShaderNodeMapping', {0: rest, 'Scale': (1., .42, 1.)}).outputs[0]; fold = t.noise(mp, 1.5, 2); wv = t.noise(rest, 34. if kind == 'brei' else 90., 2); base = C
    band = lambda y, lo, hi: t.ma('MULTIPLY', t.ma('GREATER_THAN', y, lo), t.ma('LESS_THAN', y, hi))
    if name == 'streep': base = t.mix(t.ma('GREATER_THAN', t.ma('FRACT', t.ma('MULTIPLY', xyz.outputs[1], 1.55)), .55), C, col('#eceae4'))
    if name == 'hesje': f = t.ma('MAXIMUM', t.ma('MAXIMUM', band(xyz.outputs[1], 2.2, 2.65), band(xyz.outputs[1], 3.3, 3.75)), t.ma('MULTIPLY', band(t.ma('ABSOLUTE', xyz.outputs[0]), .75, 1.12), t.ma('GREATER_THAN', xyz.outputs[1], 3.7))); base = t.mix(f, C, col('#e6eae0'))
    if name == 'revers':  # omgeslagen kraag langs de opening
        lp = t.ma('SUBTRACT', t.ma('ABSOLUTE', xyz.outputs[0]), t.ma('ADD', .1, t.ma('MULTIPLY', t.ma('SUBTRACT', xyz.outputs[1], 3.2), .17))); wd = t.ma('MINIMUM', .48, t.ma('MULTIPLY', t.ma('SUBTRACT', xyz.outputs[1], 3.1), .34)); on = t.ma('MULTIPLY', t.ma('GREATER_THAN', xyz.outputs[2], .1), t.ma('GREATER_THAN', xyz.outputs[1], 3.1)); f = t.ma('MULTIPLY', on, t.ma('LESS_THAN', lp, wd)); ln = t.ma('MULTIPLY', on, t.ma('LESS_THAN', t.ma('ABSOLUTE', t.ma('SUBTRACT', lp, wd)), .022)); base = t.mix(ln, t.mix(f, C, col(tint(mute(c), .07))), col(tint(c, -.7)))
    if name == 'ruit': f = t.ma('ADD', t.ma('MULTIPLY', t.ma('GREATER_THAN', t.ma('FRACT', t.ma('MULTIPLY', xyz.outputs[1], 1.5)), .5), .5), t.ma('MULTIPLY', t.ma('GREATER_THAN', t.ma('FRACT', t.ma('MULTIPLY', xyz.outputs[0], 1.9)), .5), .5)); base = t.mix(f, C, col(tint(c, -.45)))
    if name == 'bloem': f = t.n('ShaderNodeTexVoronoi', {'Vector': rest, 'Scale': 2.3}).outputs[0]; base = t.mix(t.ma('LESS_THAN', f, .23), C, col(tint(c, .55)))
    if kind == 'brei': fold = t.ma('ADD', fold, t.ma('MULTIPLY', t.ma('SINE', t.ma('MULTIPLY', xyz.outputs[0], 60.)), .06))
    if kind == 'denim': base = t.mix(t.ma('MULTIPLY', n, .5), base, col(tint(c, .22)))
    if name in ('ruit', 'knoop'):  # sluiting met knoopjes
        ax_ = t.ma('ABSOLUTE', t.ma('SUBTRACT', xyz.outputs[0], .13)); fr_ = t.ma('GREATER_THAN', xyz.outputs[2], .4); base = t.mix(t.ma('MULTIPLY', t.ma('LESS_THAN', ax_, .014), fr_), base, col(tint(c, -.6))); dy = t.ma('ABSOLUTE', t.ma('SUBTRACT', t.ma('FRACT', t.ma('MULTIPLY', xyz.outputs[1], 1.25)), .5)); d_ = t.ma('SQRT', t.ma('ADD', t.ma('MULTIPLY', t.ma('MULTIPLY', dy, .8), t.ma('MULTIPLY', dy, .8)), t.ma('MULTIPLY', xyz.outputs[0], xyz.outputs[0]))); base = t.mix(t.ma('MULTIPLY', t.ma('LESS_THAN', d_, .05), fr_), base, col('#efe9dc'))
    base = t.mix(t.ma('MULTIPLY', t.ma('SUBTRACT', .62, fold), .9), base, col(tint(c, -.5))); h = t.ma('ADD', t.ma('MULTIPLY', fold, 1.), t.ma('MULTIPLY', wv, .05)); b = t.n('ShaderNodeBump', {'Height': h, 'Distance': .045 if kind != 'glad' else .02, 'Strength': .75}).outputs[0]
    return t.bs(Base_Color=base, Roughness={'glad': .32, 'zijde': .42, 'leer': .38}.get(kind, .85), Normal=b, Sheen_Weight=.25 if kind in ('stof', 'brei') else 0., Coat_Weight=.4 if kind == 'glad' else 0.)
def plain(c, r=.5, m=0., coat=0., a=1.): return M().bs(Base_Color=col(c), Roughness=r, Metallic=m, Coat_Weight=coat, Alpha=a)
def hairmat(c, old=False):
    t = M(); h = t.n('ShaderNodeHairInfo'); k = np.array(col(c)[:3]); f = h.outputs['Random']; dk, lt = tuple(k * .45) + (1.,), tuple(np.minimum(1, k * 1.25 + .012)) + (1.,); return t.bs(Base_Color=t.mix(f, dk, lt), Roughness=.42, Specular_IOR_Level=.55, Anisotropic=.4)
def eyemat(c):
    t = M(); r = t.attr('oog').outputs[2]; n = t.noise(t.attr('rest').outputs[1], 40., 3); iris = t.mix(t.ma('MULTIPLY', n, .9), col(c), col(tint(c, .4))); iris = t.mix(t.ma('GREATER_THAN', r, .40), iris, col(tint(c, -.7))); w = t.mix(t.ma('GREATER_THAN', r, .46), iris, (.5, .45, .42, 1)); w = t.mix(t.ma('LESS_THAN', r, .19), w, (.004, .004, .005, 1)); return t.bs(Base_Color=w, Roughness=.25, Coat_Weight=1., Coat_Roughness=.02)
# ---------- vormen ----------
TO = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1) * .1
def mesh(v, f, m, rest=None, sub=0, solid=0., extra=None, smooth=True):
    me = bpy.data.meshes.new('m'); f = np.asarray(f); me.from_pydata(TO(np.asarray(v, float)).tolist(), [], [list(dict.fromkeys(q)) for q in f.tolist()]); me.materials.append(m); a = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(rest if rest is not None else v, np.float32).ravel())
    for n, x in (extra or {}).items():
        if x.ndim == 1: q = me.attributes.new(n, 'FLOAT', 'POINT'); q.data.foreach_set('value', x.astype(np.float32))
        else: q = me.attributes.new(n, 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', np.concatenate([x, np.ones((len(x), 1))], 1).astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o)
    if solid: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = solid; s.offset = 1
    if sub: s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def part(v, fsel, m, off=0., relax=0, edge=14, **k):
    """Knipt een stuk uit het lichaam en zet het iets naar buiten: zo ontstaat kleding."""
    f = FQ[fsel]; u, inv = np.unique(f, return_inverse=True); f = inv.reshape(f.shape); p = v[u].copy(); r = B[u]
    if relax:
        e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); e = e[e[:, 0] != e[:, 1]]; dg = np.zeros(len(p)); np.add.at(dg, e[:, 0], 1); np.add.at(dg, e[:, 1], 1)
        for _ in range(relax): s = np.zeros_like(p); np.add.at(s, e[:, 0], p[e[:, 1]]); np.add.at(s, e[:, 1], p[e[:, 0]]); p = p * .5 + s / np.maximum(dg, 1)[:, None] * .5
    if relax:  # randen netjes glad trekken
        E, ct = np.unique(np.sort(e, 1), axis=0, return_counts=True); E = E[ct == 1]
        if len(E):
            bd = np.zeros(len(p)); np.add.at(bd, E.ravel(), 1); ok = bd == 2
            for _ in range(edge): s = np.zeros_like(p); np.add.at(s, E[:, 0], p[E[:, 1]]); np.add.at(s, E[:, 1], p[E[:, 0]]); p = np.where(ok[:, None], p * .5 + s * .25, p)
    N = np.zeros_like(p); fn = np.cross(p[f[:, 2]] - p[f[:, 0]], p[f[:, 3]] - p[f[:, 1]]); [np.add.at(N, f[:, i], fn) for i in range(4)]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); o = off(r) if callable(off) else off; p = p + N * (o[:, None] if isinstance(o, np.ndarray) else o); return mesh(p, f, m, r, **k)
def strands(pts, rad, m, taper=.35):
    """pts: (n, k, 3). Echte haren als krommen."""
    n, k = pts.shape[:2]; c = bpy.data.hair_curves.new('h'); c.add_curves([k] * n); c.materials.append(m); c.attributes['position'].data.foreach_set('vector', TO(pts).astype(np.float32).ravel()); r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.tile(np.linspace(1, taper, k) * rad, n).astype(np.float32)); o = bpy.data.objects.new('h', c); sc.collection.objects.link(o); return o
def roots(v, mask, n, rng):
    f = FQ[mask]; p = v[f]; ar = np.linalg.norm(np.cross(p[:, 2] - p[:, 0], p[:, 3] - p[:, 1]), axis=1); i = rng.choice(len(f), n, p=ar / ar.sum()); a, b = rng.random((2, n, 1)); q = p[i]; nr = np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1]); nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9); lerp = lambda z: (z[:, 0] * (1 - a) + z[:, 1] * a) * (1 - b) + (z[:, 3] * (1 - a) + z[:, 2] * a) * b; return lerp(q), nr, lerp(B[f][i])
fx, fy, fz = abs(FC[:, 0]), FC[:, 1], FC[:, 2]; fb = FG == 'body'; hd = fb & (fy > 5.9); ear = (fx > .77) & (fz > -.02) & (fz < .68) & (fy > 6.7) & (fy < 7.5)
line = np.interp(fz, [-.4, .22, .3, .62, .8, 1.02, 1.2], [6.45, 6.62, 7.2, 7.3, 7.62, 7.82, 7.96]); SCALP = hd & (fy > line) & ~ear; SIDE = SCALP & (fy < 7.75)
JAW = hd & (fy < np.interp(fz, [.4, .75, 1.2], [7.05, 6.86, 6.82])) & (fy > 5.98) & (fz > .42) & ~((fx < .36) & (fy > 6.53) & (fy < 6.86) & (fz > 1.2)) & (fy > np.interp(fz, [.4, .8, 1.3], [6.5, 6.15, 6.0])); LIPTOP = hd & (fx < .42) & (fy > 6.83) & (fy < 7.0) & (fz > 1.3); STUB = JAW | LIPTOP
BROW = hd & (fx > .05) & (fx < .75) & (fy > 7.3) & (fy < 7.75) & (fz > .85); BROWP = lambda r: (lambda a: (a > .14) & (a < .53) & (abs(r[:, 1] - np.interp(a, [.15, .42, .6], [7.52, 7.55, 7.47])) < np.interp(a, [.15, .25, .45, .6], [.018, .028, .018, .003])))(abs(r[:, 0]))
sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); MASK = np.zeros((len(B), 3)); hv = BODY & (by > 5.9)
MASK[:, 0] = np.exp(-((ax - .5) ** 2 / .05 + (by - 6.98) ** 2 / .05)) * (bz > .8) + np.exp(-(ax ** 2 / .02 + (by - 7.0) ** 2 / .015)) * (bz > 1.45) * .9 + (ax > .8) * hv * .6 + (ax > 4.2) * .5
from PIL import Image
lipim = np.asarray(Image.open(DATA + '/textures/mpfb_lips.jpg').convert('L'), np.float32) / 255; uvv = np.zeros((len(B), 2)); [uvv.__setitem__(f, UV[t]) for f, t in zip(F, FT)]; MASK[:, 1] = lipim[np.clip(((1 - uvv[:, 1]) * lipim.shape[0]).astype(int), 0, lipim.shape[0] - 1), np.clip((uvv[:, 0] * lipim.shape[1]).astype(int), 0, lipim.shape[1] - 1)] * hv
st = np.zeros(len(B)); np.add.at(st, FQ[STUB].ravel(), .3); MASK[:, 2] = np.clip(st, 0, 1); MASK[:, 0] = np.clip(MASK[:, 0], 0, 1)
TI = FG == 'helper-tights'; SK = FG == 'helper-skirt'; ARM = (fy > .8) & (fx > np.interp(fy, [.8, 2, 4.6, 5.6], [2.6, 2.1, 1.95, 1.75]))
def bounds(v): h = v[BODY & (by > 6.9)]; return h.min(0), h.max(0)
def hair(v, P, rng, full, m, face_only=False):
    """Kapsel, baard en wenkbrauwen."""
    lo, hi = bounds(v); c = (lo + hi) / 2; e = (hi - lo) / 2; e = e * [.93, 1., 1.]; D = 1. if full else .12; rad = .00034 if full else .0011; cut = P['cut']; hat = cut in ('pet', 'muts', 'hoed', 'tulband', 'helm', 'zuidwester', 'kapitein', 'baret', 'fez', 'strohoed', 'politie'); under = P.get('under') or ('bob' if hat and not P['man'] else 'kort'); st = under if hat else cut
    if hat and st in ('afro', 'krul', 'stekel', 'knot', 'staart', 'vlechten'): st = 'bob' if not P['man'] else 'kort'
    def grow(mask, n, L, comb, up=.35, grav=.0, curl=0., cf=9., k=7, fuzz=.08, coll=1.02, lim=.2, pred=None):
        if not mask.any(): return
        n = int(n * D); p, nr, r = roots(v, mask, n * (3 if pred else 1), rng)
        if pred: g = np.flatnonzero(pred(r))[:n]; p, nr, r = p[g], nr[g], r[g]; n = len(g)
        d = nr * up + comb(r, nr); d += rng.normal(size=d.shape) * fuzz; d /= np.linalg.norm(d, axis=1, keepdims=True); L = (L(r) if callable(L) else np.full(n, L)) * rng.uniform(.8, 1.05, n); s = L / (k - 1); P_ = [p]; q = p.copy(); ph = rng.random(n) * 6.28; jit = rng.random(n); cl = np.floor(r * 5.5).sum(1) * 2.1
        for j in range(1, k):
            d = d + np.array([0, -grav, 0]); d /= np.linalg.norm(d, axis=1, keepdims=True); q = q + d * s[:, None]; w = (q - c) / (e * coll); l = np.linalg.norm(w, axis=1); ins = (l < 1) & (q[:, 1] > lo[1] - .2); q = np.where(ins[:, None], c + w / np.maximum(l, .2)[:, None] * e * coll, q); far = (l > 1 + lim) & (q[:, 1] > c[1] - .5 * e[1]); q = np.where(far[:, None], c + w / np.maximum(l, .2)[:, None] * (1 + lim * rng.uniform(.75, 1, n))[:, None] * e * coll, q)
            d = d + comb(r, nr) * .22 * (grav < .2)
            if grav > .1: low = q[:, 1] < lo[1] - .15; rr = np.hypot(q[:, 0], q[:, 2] - .2); need = np.interp(q[:, 1], [4.6, 5.5, 6.2], [1.5, 1.05, .62]); g = (rr < need) & low; q = np.where(g[:, None], np.stack([q[:, 0] / np.maximum(rr, .05) * need, q[:, 1], .2 + (q[:, 2] - .2) / np.maximum(rr, .05) * need], 1), q)
            if grav > .1: fr = (q[:, 2] > .45) & (q[:, 1] < c[1] + .22 * e[1]) & (abs(q[:, 0]) < e[0] * .8); q = np.where(fr[:, None], np.stack([np.sign(q[:, 0]) * e[0] * (.8 + .16 * jit), q[:, 1], np.minimum(q[:, 2], c[2] + e[2] * .62)], 1), q)
            off = 0 if not curl else np.stack([np.sin(cl + j * cf / k * 2), np.cos(cl * 1.7 + j * cf / k * 1.3), np.cos(cl + j * cf / k * 2)], 1) * curl * min(1, j / 2.5); P_.append(q + off)
        strands(np.stack(P_, 1), rad, m)
    back = lambda r, n: np.array([0, .1, -1.]) + n * .1; side = lambda r, n: np.stack([np.where(r[:, 0] > .28, 1., -1.), np.full(len(r), .05), np.full(len(r), .25)], 1); crown = lambda r, n: np.stack([r[:, 0] * .3, np.full(len(r), -.15), (r[:, 2] - .1)], 1); part2 = lambda r, n: np.stack([np.sign(r[:, 0]) * .9, np.full(len(r), -.1), np.where(r[:, 2] > .9, .1, -.35)], 1); radial = lambda r, n: n * 1.; none = lambda r, n: n * 0 + [0, -.4, .0]
    if not face_only and cut != 'hoofddoek':
        T = SCALP & (fy < 7.78) if hat else SCALP
        if st in ('kort', 'zij'): grow(T, 26000, lambda r: np.interp(r[:, 1], [6.6, 7.4, 8.1], [.07, .2, .55 if st == 'zij' else .36]), side if st == 'zij' else lambda r, n: np.stack([r[:, 0] * .5 + .35, np.full(len(r), -.12), (r[:, 2] - .3) * .8 + .35], 1), .1, .03)
        elif st == 'fade': grow(T, 26000, lambda r: np.interp(r[:, 1], [6.6, 7.5, 7.95], [.035, .06, .24]), crown, .7, 0, .03, fuzz=.2)
        elif st == 'stekel': grow(T, 20000, lambda r: np.interp(r[:, 1], [6.6, 7.5, 8.1], [.1, .3, .62]), lambda r, n: np.array([0, 1.1, .15]), .9, 0, fuzz=.13, lim=.5)
        elif st == 'krul': grow(T, 22000, lambda r: np.interp(r[:, 1], [6.6, 7.5, 8.1], [.35, .7, .85]) * (1 if P['man'] else 1.9), crown if P['man'] else part2, .5, .06 if P['man'] else .34, .11, 12, 14, .15, lim=.3 if P['man'] else .36)
        elif st == 'afro': grow(T, 36000, lambda r: np.interp(r[:, 1], [6.6, 7.4, 8.1], [.7, 1.05, 1.1]), radial, 1., 0, .07, 26, 14, .16, lim=.72)
        elif st == 'krans': grow(SCALP & (fy < 7.72) & (fz < .75), 9000, .22, lambda r, n: np.array([0, -.6, -.5]), .4)
        elif st in ('lang', 'golf', 'bob'): grow(T, 30000, {'lang': 3.5, 'golf': 3.0, 'bob': 1.75}[st], part2, .45, .34, {'lang': .02, 'golf': .13, 'bob': .02}[st], 7, 16, .05, 1.05, lim=.17)
        elif st in ('staart', 'knot', 'vlechten'):
            grow(T, 24000, (lambda r: np.interp(r[:, 1], [6.6, 7.3, 8.1], [.15, .45, 1.2])) if st == 'vlechten' and not P['man'] else lambda r: np.clip((r[:, 2] + .55) * .95 + .3, .3, 1.5), (lambda r, n: np.stack([-r[:, 0] * .45, np.where(r[:, 1] > 7.6, -.1, .4), np.full(len(r), -1.)], 1)) if st != 'vlechten' or P['man'] else lambda r, n: np.stack([np.sign(r[:, 0]) * .8, np.full(len(r), -.5), np.full(len(r), -.15)], 1), .04, 0, 0, fuzz=.02, k=9, lim=.09); a = np.array([0, hi[1] - .55, lo[2] - .02]); tie = plain('#2a2024', .6)
            if st == 'staart': n = int(5000 * D); t = np.linspace(0, 1, 12); o = rng.normal(size=(n, 3)) * .13; pa = np.stack([np.zeros(12), .1 + .25 * np.sin(t * 2.2) - 2.1 * t ** 1.6, -.1 - .75 * np.sin(np.minimum(1, t * 1.5) * 1.5)], 1); wd = np.interp(t, [0, .25, .8, 1], [.5, 1.25, 1., .5]); strands(a + pa[None] + o[:, None] * wd[None, :, None], rad, m)
            elif st == 'knot': n = int(7000 * D); u = rng.normal(size=(n, 3)); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(u, [0, .5, 1.] + rng.normal(size=(n, 3)) * .25); w /= np.linalg.norm(w, axis=1, keepdims=True); t = np.linspace(0, 1.9, 9)[None, :, None]; strands(np.array([0, hi[1] - .12, lo[2] + .28]) + (u[:, None] * np.cos(t) + w[:, None] * np.sin(t)) * (.42 + rng.random((n, 1, 1)) * .06), rad, m); ball(np.array([0, hi[1] - .12, lo[2] + .28]), .41, m)
            else:
                for sx in ((-1, 1) if not P['man'] else (-.55, 0, .55)):
                    A = np.array([sx * (e[0] * 1.02 if not P['man'] else .5), lo[1] + .25, .25 if not P['man'] else lo[2] + .12]); n = int(2600 * D); t = np.linspace(0, 1, 26); L = 2.3 if not P['man'] else 1.3
                    for q in range(3): ph = q * 2.09; ce = np.stack([A[0] + .13 * np.sin(t * L * 7 + ph) + sx * .18 * np.sin(t * 2.5), A[1] - L * t, A[2] + .08 * np.cos(t * L * 14 + ph * 2) + (.95 if not P['man'] else -.25) * np.sin(np.minimum(1, t * 1.3) * 1.4)], 1); o = rng.normal(size=(n, 3)) * .045; strands(ce[None] + o[:, None], rad * 1.2, m)
    bc = '#4a3728' if cut == 'kaal' and 'baard' not in P['x'] else P['hair']; g = P['hair'] in ('#e4e2e6', '#9d9ba6'); mb = hairmat('#8d8a90' if g else bc) if full else plain(tint(bc, -.35), .7)
    grow_m, m = m, mb; grow(BROW, 3600 if P['man'] else 2300, .075, lambda r, n: np.stack([np.sign(r[:, 0]), np.interp(abs(r[:, 0]), [.1, .5], [.5, -.25]), np.zeros(len(r))], 1), .25, fuzz=.1, k=4, pred=BROWP); m = grow_m if cut != 'kaal' else hairmat('#5a3a24')
    if 'baard' in P['x']: grow(JAW | LIPTOP, 15000, lambda r: np.interp(r[:, 1], [6., 6.4, 6.75, 7.], [.6, .45, .16, .08]), none, .3, .1, .03, 8, 7, .14, pred=lambda r: r[:, 1] < np.where(abs(r[:, 0]) < .45, 6.89, 6.93))
    if 'snor' in P['x']: grow(LIPTOP, 5500, .26, lambda r, n: np.stack([np.sign(r[:, 0]) * .9, np.full(len(r), -.45), np.zeros(len(r))], 1), .25, .06, fuzz=.06, pred=lambda r: r[:, 1] < 6.91)
def ball(p, r, m, s=(1, 1, 1), n=14):
    a, b = np.meshgrid(np.linspace(0, math.pi, n), np.linspace(0, 2 * math.pi, n * 2), indexing='ij'); v = np.stack([np.sin(a) * np.cos(b) * s[0], np.cos(a) * s[1], np.sin(a) * np.sin(b) * s[2]], -1).reshape(-1, 3) * r + p; i = np.arange((n - 1) * n * 2).reshape(n - 1, -1)[:, :-1].ravel(); w = n * 2; return mesh(v, np.stack([i, i + 1, i + w + 1, i + w], 1), m)
def tube(pts, r, m, res=3):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * .1; cu.bevel_resolution = res; s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3; P = TO(np.asarray(pts, float))
    for a, q in zip(s.points, P): a.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); return o
def rings(R_, m, n=36, solid=.008, sub=1, tilt=0., pivot=None):
    """Hoed- en sjaalvormen: een lijst ringen (x-straal, z-straal, middelpunt z, hoogte)."""
    t = np.linspace(0, 2 * math.pi, n, endpoint=False); v = np.concatenate([np.stack([np.sin(t) * a, np.full(n, y), np.cos(t) * b + c], 1) for a, b, c, y in R_])
    if tilt: p = np.array(pivot); v = (v - p) @ R('x', tilt).T + p
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(R_) - 1) for j in range(n)]; return mesh(v, f, m, sub=sub, solid=solid)
def headwear(v, P, m2=None):
    lo, hi = bounds(v); cx = (lo + hi) / 2; e = (hi - lo) / 2; rx, rz, cz, top = e[0] * .97, e[2] * 1.02, cx[2] - .02, hi[1]; cut = P['cut']; c = P.get('hat') or {'pet': tint(P['c'], -.22), 'muts': '#4f7a82', 'hoed': '#3f3a42', 'tulband': '#e8e4da', 'politie': '#1f3050', 'hoofddoek': '#6f8f9a'}.get(cut)
    if not c: return
    st = cloth(c); dome = lambda k, y0, h, n=7, pw=1.: [(rx * k * math.cos(a) ** .55 + .001, rz * k * math.cos(a) ** .55 + .001, cz, y0 + h * math.sin(a) ** pw) for a in np.linspace(0, math.pi / 2 * .995, n)]; pv = (0, top - .7, cz)
    peak = lambda y, L, m, w=1., dr=.25: mesh(np.concatenate([[(math.sin(a) * rx * (1.04 + s * .03) * w, y - dr * s * s - .1 * s * abs(math.sin(a)), cz + math.cos(a) * (rz * 1.04 + L * s * math.cos(a) ** .6)) for a in np.linspace(-1.25, 1.25, 17)] for s in np.linspace(0, 1, 5)]), [(i * 17 + j, i * 17 + j + 1, (i + 1) * 17 + j + 1, (i + 1) * 17 + j) for i in range(4) for j in range(16)], m, sub=1, solid=.006)
    if cut == 'pet': rings(dome(1.1, top - .82, .95), st, tilt=-6, pivot=pv); peak(top - .72, .75, cloth(tint(c, -.25)))
    elif cut == 'politie': rings([(rx * 1.07, rz * 1.07, cz, top - .8), (rx * 1.08, rz * 1.08, cz, top - .5)], plain('#10151f', .5)); rings([(rx * 1.08, rz * 1.08, cz, top - .5), (rx * 1.4, rz * 1.35, cz, top - .1), (rx * 1.3, rz * 1.25, cz, top + .1), (.01, .01, cz, top + .14)], st); peak(top - .72, .6, plain('#0c0f16', .15, 0, 1.), dr=.35); ball(np.array([0, top - .3, cz + rz * 1.25]), .13, plain('#c9a040', .25, 1.), (1, 1.2, .4))
    elif cut == 'muts': k = cloth(c, 'brei'); rings(dome(1.12, top - .7, 1.0), k, tilt=-8, pivot=pv); rings([(rx * 1.13, rz * 1.13, cz, top - .95), (rx * 1.2, rz * 1.2, cz, top - .85), (rx * 1.2, rz * 1.2, cz, top - .55), (rx * 1.12, rz * 1.12, cz, top - .48)], k, tilt=-8, pivot=pv, solid=.012)
    elif cut in ('hoed', 'strohoed'): y = top - .62; k = st if cut == 'hoed' else cloth('#d8bd84', 'brei'); w = 1.75 if cut == 'hoed' else 2.; rings([(rx * w, rz * w * .95, cz, y + .08), (rx * 1.35, rz * 1.35, cz, y - .02), (rx * 1.08, rz * 1.08, cz, y), (rx * 1.05, rz * 1.05, cz, y + .5), (rx * .95, rz * 1., cz, y + 1.), (rx * .7, rz * .8, cz, y + 1.12), (.01, .01, cz, y + .98)], k); rings([(rx * 1.1, rz * 1.1, cz, y + .03), (rx * 1.085, rz * 1.085, cz, y + .28)], cloth('#2a2228'))
    elif cut == 'tulband':
        k = cloth(c); rings(dome(1.12, top - .7, .95), k)
        for i in range(7): t = np.linspace(0, 2 * math.pi, 28); a = i * .9; y = top - .72 + i * .13; s = 1.13 - .035 * max(0, i - 2) ** 1.5; tube([(-math.sin(q) * rx * s, y + .13 * math.sin(q + a) * (1 if i % 2 else -1) - .1 * math.cos(q), cz - math.cos(q) * rz * s) for q in t], .15, k)
    elif cut == 'helm': k = plain(c, .28, 0, .6); rings(dome(1.2, top - .72, 1.0, 9), k, tilt=-4, pivot=pv); rings([(rx * 1.2, rz * 1.2, cz, top - .7), (rx * 1.34, rz * 1.34, cz + .06, top - .78)], k, tilt=-4, pivot=pv); peak(top - .72, .55, k, 1.1); [tube([(x, top - .7 + .98 * math.sin(a), cz + rz * 1.2 * math.cos(a)) for a in np.linspace(.3, 2.8, 12)], .06, k) for x in (-.18, .18)]
    elif cut == 'zuidwester': k = cloth(c, 'glad'); rings(dome(1.12, top - .62, .85), k); rings([(rx * 1.1, rz * 1.1, cz, top - .6), (rx * 1.5, rz * 1.35, cz, top - .85), (rx * 1.75, rz * 1.75, cz - .2, top - 1.15)], k)
    elif cut == 'kapitein': rings([(rx * 1.07, rz * 1.07, cz, top - .78), (rx * 1.08, rz * 1.08, cz, top - .45)], plain('#141c2e', .6)); rings([(rx * 1.08, rz * 1.08, cz, top - .45), (rx * 1.42, rz * 1.38, cz, top - .05), (rx * 1.3, rz * 1.25, cz, top + .15), (.01, .01, cz, top + .18)], cloth('#eeeae2')); peak(top - .72, .55, plain('#0c0f16', .15, 0, 1.), dr=.35); ball(np.array([0, top - .28, cz + rz * 1.25]), .13, plain('#c9a040', .25, 1.), (1, 1, .4))
    elif cut == 'baret': rings([(rx * 1.06, rz * 1.06, cz, top - .6), (rx * 1.1, rz * 1.1, cz, top - .45), (rx * 1.5, rz * 1.4, cz, top - .25), (rx * 1.35, rz * 1.25, cz, top + .05), (.01, .01, cz, top + .12)], st, tilt=-10, pivot=pv).rotation_euler = (0, .0, 0)
    elif cut == 'fez': rings([(rx * 1.06, rz * 1.04, cz, top - .74), (rx * .84, rz * .8, cz, top + .42), (.01, .01, cz, top + .44)], st, sub=0); tube([(0, top + .46, cz), (.5, top + .45, cz + .2), (.78, top - .25, cz + .25)], .03, plain('#1c1820', .8))
    elif cut == 'hoofddoek':
        n = 56; el = v[ix('helper-l-eye')].mean(0); u = np.linspace(0, 2 * math.pi, n, endpoint=False); ch = lo[1] - .72; c0 = np.array([0, (hi[1] + ch) / 2 - .04, cz]); S = np.array([rx * 1.17, (hi[1] - ch) * .55, rz * 1.12]); vs = []
        for q in np.linspace(0, 1, 13): p0 = .82 - .05 * np.cos(2 * u) - .1 * np.sin(u); ph = p0 + (math.pi - p0) * q; vs.append(c0 + np.stack([np.sin(ph) * np.cos(u), np.sin(ph) * np.sin(u), np.cos(ph) * (1 if q > .3 else 1.)], 1) * S + [0, 0, -.02])
        grid = lambda k: np.array([(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]); mesh(np.concatenate(vs), grid(13), st, sub=2, solid=.012); y0 = ch
        R2 = [(.80, .78, .28, .62), (.92, .92, .3, .25), (.98, .98, .28, -.15), (1.12, 1.02, .2, -.5), (1.45, 1.1, .15, -.85), (1.7, 1.18, .12, -1.25), (1.74, 1.22, .14, -1.7)]; vs = np.concatenate([np.stack([np.sin(u) * (a + .05 * np.sin(u * 7 + i) * min(1, i / 3)), np.full(n, y0 + h) + .06 * np.sin(u * 3 + i), np.cos(u) * (b + .05 * np.sin(u * 7 + i) * min(1, i / 3)) + c_], 1) for i, (a, b, c_, h) in enumerate(R2)]); mesh(vs, grid(len(R2)), st, sub=2, solid=.012)
def dress(v, P, full):
    """Trekt iemand aan: schoenen, broek of rok, bovenkleding en jas."""
    w, c, c2 = P['wear'], P['c'], P['c2']; sub = 1 if full else 0; short = w in ('tshirt', 'streep', 'jurk'); sleeve = 2.75 if w != 'hesje' else 9; neck = 5.62 if short or w == 'jurk' else 5.75; coat = w in ('jas', 'regen', 'pak', 'hesje', 'vest'); robe = P.get('robe'); fr = (fz > .3)
    up = TI & ((fy > .55) | ARM) & ((fy < neck) | (fx > .95)) & ~(((fx / .75) ** 2 + ((fy - 5.95) / .62) ** 2 < 1) & (fz > .1) & short); mx = 4.32
    mat = {'overhemd': lambda: cloth(c, 'stof', name='ruit' if zlib.crc32(P['id'].encode()) % 3 == 0 else 'knoop'), 'politie': lambda: cloth(c, name='knoop'), 'trui': lambda: cloth(c, 'brei'), 'streep': lambda: cloth(c, name='streep'), 'jurk': lambda: cloth(c, 'zijde', name='bloem' if zlib.crc32(P['id'].encode()) % 2 else ''), 'sport': lambda: cloth(c, 'glad'), 'kimono': lambda: cloth(c, 'zijde', name='bloem'), 'regen': lambda: cloth('#e9e2d2'), 'jas': lambda: cloth('#e4dccb', name='knoop'), 'pak': lambda: cloth('#f1efea', 'zijde', name='knoop'), 'hesje': lambda: cloth('#3d5570'), 'vest': lambda: cloth(tint(c, .5)), 'tuinbroek': lambda: cloth(c2), 'galabia': lambda: cloth(c), 'matroos': lambda: cloth(c)}.get(w, lambda: cloth(c))()
    loose = {'hoodie': .17, 'trui': .15, 'galabia': .16, 'kimono': .16, 'sport': .13, 'tshirt': .13, 'streep': .13}.get(w, .085); part(v, up & ~((fx > sleeve) & short) & (fx < mx), mat, loose, 8 if full else 5, sub=sub, solid=.007)
    leg = tint(c, -.12) if w == 'regen' else ('#3b557e' if c2 == '#c7583f' else '#4c6550') if w == 'tuinbroek' and P.get('plek') != 'staf' else c if w == 'tuinbroek' else '#4a3a34' if robe else c2; bare = w == 'jurk'
    hosen = TI & (fy < 1.35) & (fy > -7.45) & ~ARM
    if not bare: part(v, hosen, cloth(leg, 'denim' if w in ('hoodie', 'tshirt', 'overhemd', 'streep', 'hesje') else 'stof'), lambda r: np.interp(r[:, 1], [-7.5, -4, 0, 1.4], [.24, .17, .1, .06]), 14 if full else 8, sub=sub, solid=.006)
    shoe = {'sport': '#e4e2de', 'hoodie': '#e4e2de', 'streep': '#e0ddd6', 'pak': '#17130f', 'jurk': '#3a2320', 'hesje': '#8a6a3a', 'regen': '#2a3a2c'}.get(w, ['#2a2320', '#5a3a26'][P['cm'] % 2]); part(v, TI & (fy < (-6.4 if w == 'regen' else -7.42)), plain(shoe, .42, 0, .3), .07, 2, sub=sub, solid=.004); part(v, TI & (fy < -7.98), plain('#1a1614' if shoe[1] != 'e' else '#cfccc6', .7), .12, 2)
    if w == 'tuinbroek': lm = cloth(leg, 'denim'); part(v, TI & (fy < 4.35) & (fy > .8) & (fx < 1.05) & (fz > .2), lm, .2, 8, sub=sub, solid=.006); part(v, TI & (fy < 3.) & (fy > .8) & ~ARM, lm, .17, 8, sub=sub, solid=.006); part(v, TI & (fx > .72) & (fx < 1.12) & (fy > 2.8) & (fy < 5.8), lm, .2, 4, edge=4, sub=sub, solid=.006)
    if coat:
        cm = cloth(c, 'glad' if w == 'regen' else 'stof', name={'hesje': 'hesje', 'pak': 'revers', 'jas': 'revers'}.get(w, '')); gap = np.interp(fy, [.5, 3.2, 5.8], {'jas': [.4, .22, .5], 'pak': [.3, .04, .5], 'regen': [0, 0, .3], 'hesje': [.12, .1, .5], 'vest': [.3, .1, .6]}[w]); sel = TI & ((fy > .15) | ARM) & ((fy < 5.9) | (fx > .9)) & (fx < (4.36 if w != 'hesje' else 1.98)) & ~(fr & (fx < gap)); th = {'jas': .21, 'regen': .22, 'pak': .17, 'hesje': .2, 'vest': .17}[w]; part(v, sel, cm, th, 4, sub=sub, solid=.011)
        if w == 'pak':  # stropdas en revers
            if P['man']: tie = cloth(['#7c2430', '#23406a', '#3f5a3a', '#6a5a2a'][P['cm'] % 4], 'zijde'); part(v, TI & fr & (fx < .17) & (fy > 2.) & (fy < 5.75), tie, .13, 1, edge=1, sub=sub, solid=.006)
        if w in ('jas', 'regen'): part(v, SK & (fy > -2.6) & ~(fr & (fx < .4) & (w == 'jas')) & (fy < 1.4), cm, .12, 3, sub=sub, solid=.01)
    if w == 'jurk': part(v, SK & (fy > -3.4) & (fy < 1.84), mat, .1, 2, sub=sub, solid=.006)
    if robe: part(v, SK & (fy < 1.84), mat, .1, 2, sub=sub, solid=.008)
    if w == 'kimono': part(v, TI & (fy > 1.15) & (fy < 2.75) & ~ARM, cloth(c2, 'zijde'), .26, 6, sub=sub, solid=.012)
    J = v[ix('joint-neck')].mean(0); nk = lambda R_, m, **k: rings([(a, b, J[2] + z, J[1] + y) for a, b, z, y in R_], m, **k)
    NK = lambda a, b: fb & (fy > a) & (fy < b) & (fx < 1.15); open_ = ~(fr & (fx < np.interp(fy, [5.4, 6.2], [.03, .2])))
    if w in ('overhemd', 'politie', 'pak', 'vest', 'jas', 'tuinbroek'): k = mat if w != 'politie' else cloth('#c9d4e6'); part(v, NK(5.35, 6.12) & open_, k, .07, 3, sub=sub, solid=.006); part(v, NK(5.45, 6.05) & open_, k, lambda q: np.interp(q[:, 1], [5.4, 6.1], [.24, .13]), 3, sub=sub, solid=.008)
    if w == 'hoodie': part(v, NK(5.2, 5.9), mat, lambda q: np.interp(q[:, 1], [5.2, 5.7, 5.9], [.1, .3, .26]), 6, sub=sub, solid=.02)
    if w in ('trui', 'matroos', 'sport', 'regen', 'galabia', 'kimono'): part(v, NK(5.35, 5.9), cloth(tint(c, -.15 if w != 'sport' else .3), 'brei'), .11, 4, sub=sub, solid=.012)
    if 'sjaal' in P['x']: s = cloth('#cdb98e', 'brei'); [tube([(math.sin(a) * (.92 + .1 * i), J[1] - .12 + .2 * i + .12 * math.cos(a * 2 + i), J[2] + .15 + math.cos(a) * (.86 + .08 * i)) for a in np.linspace(0, 6.28, 20)], .22, s) for i in range(2)]; tube([(.35, J[1] - .1, J[2] + 1.1), (.45, J[1] - .9, J[2] + 1.42), (.5, J[1] - 2.2, J[2] + 1.4)], .24, s)
def gear(v, P, full):
    lo, hi = bounds(v); x = P['x']; el, er = v[ix('helper-l-eye')].mean(0), v[ix('helper-r-eye')].mean(0); J = v[ix('joint-neck')].mean(0)
    if 'bril' in x or 'zonnebril' in x:
        fr = plain(['#1d1a1c', '#5a3422', '#8a7a5a'][P['cm'] % 3], .25, 0, .6) if 'bril' in x else plain('#141214', .2, 0, 1.); fz_ = max(el[2], er[2]) + .36
        for e in (el, er):
            s = np.sign(e[0]); t = np.linspace(0, 2 * math.pi, 26); sq = lambda a, k: np.sign(math.cos(a)) * abs(math.cos(a)) ** .7 * .25 * k; tube([(e[0] + s * .05 + sq(a, 1), e[1] - .04 + .2 * np.sign(math.sin(a)) * abs(math.sin(a)) ** .75, fz_ - .1 * abs(sq(a, 1) * s > .1) * sq(a, 1) * s) for a in t], .028, fr)
            if 'zonnebril' in x: ball(np.array([e[0] + s * .05, e[1] - .04, fz_ - .02]), 1., plain('#120f12', .06, 0, 1.), (.25, .2, .04))
            tube([(e[0] + s * .3, e[1] + .05, fz_ - .03), (hi[0] * s * .93, e[1] + .05, fz_ - .45), (hi[0] * s * .93, e[1] - .02, .3)], .024, fr)
        tube([(er[0] + .2, el[1] + .02, fz_), (0, el[1] + .06, fz_ + .05), (el[0] - .2, el[1] + .02, fz_)], .028, fr)
    if 'oorbel' in x: g = plain('#d9a93f', .2, 1.); [ball(np.array([s * hi[0] * .93, 6.78 + (lo[1] - 6.9), .38]), .075, g) for s in (-1, 1)]
    if 'koptel' in x: k = plain('#26232a', .35, 0, .4); tube([(math.sin(a) * (hi[0] + .14), (hi[1] + lo[1]) / 2 - .1 + math.cos(a) * ((hi[1] - lo[1]) / 2 + .25), .3) for a in np.linspace(-1.5, 1.5, 16)], .09, k); [ball(np.array([s * (hi[0] + .06), 7.15, .36]), .36, plain('#b0412f', .4), (.42, 1.1, 1.)) for s in (-1, 1)]
def body_(v, P, mats, full):
    part(v, fb & ~(TI & False), mats['huid'], sub=1 if full else 0, extra=None) if False else None
    w_ = P['wear']; short = w_ in ('tshirt', 'streep', 'jurk'); arm_ = (fy > .8) & (fx > np.interp(fy, [.8, 2, 4.6, 5.6], [2.6, 2.1, 1.95, 1.75])); keep = (fy > 5.45) & (fx < 1.3) | arm_ & (fx > (2.25 if short else 4.05)) | (w_ == 'jurk') & (fy < -2.2) & ~arm_ | short & (fy > 5.0) & (fx < 1.4)
    f = FQ[fb & keep]; u, inv = np.unique(f, return_inverse=True); mesh(v[u], inv.reshape(f.shape), mats['huid'], B[u], 1 if full else 0, extra={'mask': MASK[u]})
    for s in 'lr':
        i = ix(f'helper-{s}-eye'); c = (v[i].min(0) + v[i].max(0)) / 2; r = (v[i].max(0) - v[i].min(0)).max() / 2 * .985; q = 26 if full else 10; a, b = np.meshgrid(np.linspace(0, math.pi, q), np.linspace(0, 2 * math.pi, q * 2), indexing='ij'); d = np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1).reshape(-1, 3); hR = mats['kop']; k = np.arange((q - 1) * q * 2).reshape(q - 1, -1)[:, :-1].ravel(); w = q * 2; mesh(d @ hR.T * r + c, np.stack([k, k + w, k + w + 1, k + 1], 1), mats['oog'], d * r, extra={'oog': np.sin(a).ravel() + (a.ravel() > 1.57) * 2.})
        if full:
            for n in (1, 2): part(v, FG == f'helper-{s}-eyelashes-{n}', mats['wimper'])
    if full: [part(v, FG == n, mats['tand']) for n in ('helper-upper-teeth', 'helper-lower-teeth')]
def clear():
    for a in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves, bpy.data.hair_curves, bpy.data.worlds):
        for o in list(a): a.remove(o)
def studio(w, h, x0, x1, y0, y1):
    """Rechte camera op x0..x1, y0..y1 (decimeters) met vast licht van linksboven."""
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; c.type = 'ORTHO'; c.ortho_scale = max(x1 - x0, y1 - y0) * .1; o.location = ((x0 + x1) / 20, -6, (y0 + y1) / 20); o.rotation_euler = (math.pi / 2, 0, 0); sc.render.resolution_x, sc.render.resolution_y = w, h
    for e, r, ang, cl in ((2.5, (.85, 0, -.65), .35, (1, .93, .84)), (1.1, (1.15, 0, .9), .6, (.84, .92, 1)), (1.7, (-1.0, 0, .5), .3, (1, .9, .78))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = ang; l.color = cl; q = bpy.data.objects.new('s', l); sc.collection.objects.link(q); q.rotation_euler = r
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; b = wd.node_tree.nodes['Background']; b.inputs[0].default_value = (.62, .6, .6, 1); b.inputs[1].default_value = .55
    r = sc.render; r.engine = 'CYCLES'; q = sc.cycles; q.device = 'CPU'; q.samples = SPP; q.use_denoising = True; q.max_bounces = 4; q.transparent_max_bounces = 6; q.use_adaptive_sampling = True; q.adaptive_threshold = .04; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
def make(v0, P, pose, mood, race, mats, rng, full, at, turn=0., up=0.):
    n0 = set(bpy.data.objects); v = express(v0, race, mood) if mood else v0; v, Rg, Jp = skin_pose(v, pose, up); hR = Rg[bones.index('head')]; mats['kop'] = hR
    # hoofdspullen worden rechtop gemaakt en met het hoofd meegedraaid
    k = Jp[bones.index('head')]; vh = (v - k) @ hR + k; body_(v, P, mats, full); dress(v, P, full); n1 = set(bpy.data.objects); hair(vh, P, rng, full, mats['haar']); headwear(vh, P); gear(vh, P, full); bpy.context.view_layer.update()
    from mathutils import Matrix
    C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.]]); hb = C @ hR @ C.T; Mh = Matrix.Translation(TO(k)) @ Matrix(hb.tolist()).to_4x4() @ Matrix.Translation(-Matrix.Translation(TO(k)).to_translation()); MT = Matrix.Translation((at[0] * .1, 0, at[1] * .1)) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    for o in set(bpy.data.objects) - n0: o.matrix_world = MT @ (Mh if o not in n1 else Matrix.Identity(4))
def person(P):
    clear(); rng = np.random.default_rng(zlib.crc32(P['id'].encode())); TONE = ['#ffdcc4', '#f6c7a0', '#e0aa7c', '#bf8455', '#91593a', '#663c28']; P['si'] = TONE.index(P['skin'][0]) if P['skin'][0] in TONE else 1; tone = ['#e8b89c', '#d9a37e', '#bd875f', '#96623f', '#754a31', '#5a3a28'][P['si']]; v0, race = shape(P, rng); irc = ['#4a2f1e', '#4a6a7c', '#5a6a44', '#6a4a2a'][P['cm'] % 4 if P['si'] < 2 and race == 'caucasian' else 0]
    sc_ = 1.; v0 = v0 - [0, v0[BODY][:, 1].min(), 0]; H = v0[BODY][:, 1].max(); global by_
    S0 = zlib.crc32(P['id'].encode())
    def mm(): return {'huid': skinmat(P, tone), 'oog': eyemat(irc), 'wimper': plain('#1a1210', .6, a=.75), 'tand': plain('#d8d0c0', .25, 0, .6), 'haar': hairmat(P['hair'])}
    if 'p' in WHAT:
        mats = mm(); dy = B[ix('joint-head')].mean(0)[1] - v0[ix('joint-head')].mean(0)[1]; vp = v0 + [0, dy, 0]
        for i, mood in enumerate(MOODS): p = arms(out=2.); p['head'] = R('x', 4 if mood == 'boos' else -2) @ R('y', 5); p['neck_01'] = R('x', 2); make(vp, P, p, mood, race, mats, np.random.default_rng(S0), True, (i * 7., 0))
        studio(1960, 470, -2.55, 2.55, 3.05, 9.55); s0 = sc.camera; r = sc.render; r.resolution_x, r.resolution_y = 392, 470; s0.data.sensor_fit = 'VERTICAL'; s0.data.ortho_scale = 6.5 * .1; ims = []; r.use_persistent_data = True
        for i in range(len(MOODS)): s0.location.x = i * .7; r.filepath = f'{OUT}/_{P["nr"]}_{i}.png'; bpy.ops.render.render(write_still=True); ims.append(Image.open(r.filepath).copy()); os.remove(r.filepath)
        r.use_persistent_data = False
        o = Image.new('RGBA', (1568, 470)); [o.paste(q, (i * 392, 0)) for i, q in enumerate(ims)]; o.save(f'{OUT}/kop-{P["nr"]}.png'); clear()
    if 'l' in WHAT:
        mats = mm(); mats['haar'] = plain(P['hair'], .55); mats['oog'] = eyemat(irc); k = 10. / H; robe = .5 if P.get('robe') else .75 if P['wear'] == 'jurk' else 1.; cw, ch = 6.4, 11.8; v = v0; n = 0
        def frame(pose, turn, up=0.):
            nonlocal n; make(v, P, pose, None, race, mats, np.random.default_rng(S0), False, ((n % 9) * cw * H / 10, -(n // 9) * ch * H / 10), turn, up); n += 1
        def walk(t):
            """Een stap in de loopcyclus; t van 0 tot 1."""
            f = lambda a: (math.sin(a) * 19 * robe, (7 + 40 * max(0, math.cos(a + .15)) ** 1.6 * robe + 8 * max(0, -math.sin(a))), -14 * max(0, math.sin(a)) * robe + 16 * max(0, -math.sin(a - .3))); a = t * 2 * math.pi; s = math.sin(a); return {**arms((-20 * s - 12, 10 + 10 * max(0, -s)), (20 * s - 12, 10 + 10 * max(0, s))), **legs(f(a), f(a + math.pi)), 'spine_01': R('x', 3) @ R('y', 3 * s), 'spine_03': R('y', -6 * s), 'head': R('y', 3 * s)}, -.07 * abs(s) * robe
        ZIJ, VOOR, ACHTER = 68, 0, 180
        for i in range(12): p, u_ = walk(i / 12); frame(p, ZIJ, u_)
        for t in (VOOR, ACHTER):
            for i in range(8): p, u_ = walk(i / 8); frame(p, t + (8 if t == VOOR else -8), u_)
        st = {**arms((-8, 8), (-11, 6)), **legs((3, 4, 1), (-3, 3, 0))}; [frame(st, t) for t in (ZIJ, 6, ACHTER - 6)]
        look = {**st, 'spine_03': R('x', 9), 'neck_01': R('x', 10), 'head': R('x', 14)}; frame(look, ZIJ); frame({**look, **{k_: q for k_, q in arms((3, 14), (18, 96)).items() if k_.endswith('_r')}}, ZIJ)
        for a in (150, 172): w_ = arms((3, 14), (0, 10)); w_['upperarm_r'] = R('z', -(a - 62)); w_['lowerarm_r'] = R('z', -(40 if a < 160 else 5)); frame({**st, **{k_: q for k_, q in w_.items() if k_.endswith('_r')}}, 4)
        frame({**st, 'neck_01': R('y', 14), 'head': R('y', 16)}, 6)
        X0, Y1 = -cw / 2 * H / 10, 11.1 * H / 10; studio(1152, 944, X0, X0 + 9 * cw * H / 10, Y1 - 4 * ch * H / 10, Y1); sc.camera.data.sensor_fit = 'HORIZONTAL'; sc.camera.data.ortho_scale = 9 * cw * H / 100; sc.render.filepath = f'{OUT}/loop-{P["nr"]}.png'; bpy.ops.render.render(write_still=True)
    if 's' in WHAT:  # een scherp figuur van top tot teen (3 keer zo groot als in het loopvel), voor mensen die dichtbij staan
        clear(); mats = mm(); cw, ch = 6.4, 11.8; st = {**arms((-8, 8), (-11, 6)), **legs((3, 4, 1), (-3, 3, 0))}; make(v0, P, st, 'gewoon', race, mats, np.random.default_rng(S0), True, (0, 0), 6)
        X0, Y1 = -cw / 2 * H / 10, 11.1 * H / 10; studio(384, 708, X0, X0 + cw * H / 10, Y1 - ch * H / 10, Y1); sc.camera.data.sensor_fit = 'HORIZONTAL'; sc.camera.data.ortho_scale = cw * H / 100; sc.render.filepath = f'{OUT}/sta-{P["nr"]}.png'; bpy.ops.render.render(write_still=True); clear()
V_ = json.load(open(VOLK)); [p.__setitem__('nr', i) for i, p in enumerate(V_)]
if '/' in SEL: a, b = map(int, SEL.split('/')); todo = V_[a::b]
else: todo = [V_[int(i)] for i in SEL.split(',')]
for P in todo:
    if not all(os.path.exists(f'{OUT}/{n}-{P["nr"]}.png') for q, n in (('p', 'kop'), ('l', 'loop'), ('s', 'sta')) if q in WHAT): person(P); print('klaar', P['nr'], P['id'], flush=True)
