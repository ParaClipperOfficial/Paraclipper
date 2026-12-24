# De speler, in losse doorzichtige lagen die het spel op elkaar legt: huid, kleding, wenkbrauwen, baard, bril, haar en hoed.
# Elke laag is een heel lichaam van 420 x 1260. Haar is lichtgrijs; het spel kleurt het. Gebruik: python3 speler.py <mpfb2-map> <uitmap> [m|v] [begin van naam]
import sys, os, json, math, tempfile
HIER = os.path.dirname(os.path.abspath(__file__)); DATA_, OUT_ = sys.argv[1:3]; WIE = sys.argv[3] if len(sys.argv) > 3 else 'mv'; ALLEEN = sys.argv[4] if len(sys.argv) > 4 else ''; os.makedirs(OUT_, exist_ok=True)
leeg = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); leeg.write('[]'); leeg.close(); sys.argv = ['mensen.py', DATA_, leeg.name, OUT_, '0/1']; exec(compile(open(HIER + '/mensen.py').read(), 'mensen.py', 'exec'))
TONEN = ['#e8b89c', '#d9a37e', '#bd875f', '#96623f', '#754a31', '#5a3a28']; HUID = ['#ffdcc4', '#f6c7a0', '#e0aa7c', '#bf8455', '#91593a', '#663c28']; GRIJS = '#c9c4bc'
# naam: (soort, kleur, tweede kleur)
KLEREN = {'tshirt': ('tshirt', '#3f6fb0', '#3a4560'), 'hoodie': ('hoodie', '#d9b13f', '#3d4b6b'), 'overhemd': ('overhemd', '#e8e2d6', '#3a4560'), 'trui': ('trui', '#8a3f3a', '#4a4a55'), 'jurk': ('jurk', '#3f8a78', '#2f6a5c'), 'streep': ('streep', '#2b3a5c', '#2b2f3a'),
          'tuinbroek': ('tuinbroek', '#4a6a9c', '#c7583f'), 'sport': ('sport', '#d8392c', '#23262c'), 'vest': ('vest', '#6d7d4a', '#5a4a3a'), 'regen': ('regen', '#f2c230', '#d9a81e'), 'leer': ('jas', '#2a2528', '#2f3f5c'), 'pak': ('pak', '#2f3a52', '#2f3a52'), 'galabia': ('galabia', '#8fb0c8', '#f2ead8'), 'kimono': ('kimono', '#33507a', '#e8dcc0'), 'avond': ('jurk', '#a01c34', '#7a1428'), 'goud': ('pak', '#d9a02c', '#d9a02c')}
HAAR = {'m': ['kort', 'zij', 'fade', 'stekel', 'krul', 'knot', 'lang', 'vlechten', 'afro'], 'v': ['lang', 'golf', 'bob', 'staart', 'knot', 'krul', 'vlechten', 'afro', 'kort']}
HOED = {'pet': '#2f5fae', 'muts': '#b8503f', 'baret': '#2b2430', 'strohoed': '#e0c078', 'hoed': '#4a4450', 'kapitein': '#ffffff', 'helm': '#ffd23f', 'fez': '#b8322c', 'tulband': '#f2ead8', 'hoofddoek': '#6f8f9a', 'hoge': '', 'cowboy': '', 'tover': '', 'kroon': ''}
def extra_hoed(v, naam):
    lo, hi = bounds(v); cx = (lo + hi) / 2; e = (hi - lo) / 2; rx, rz, cz, top = e[0] * .97, e[2] * 1.02, cx[2] - .02, hi[1]; R4 = lambda r, m, **k: rings([(rx * a, rz * a, cz, top + y) for a, y in r], m, **k)
    if naam == 'hoge': k = cloth('#1c1a22', 'zijde'); R4([(1.62, -.52), (1.4, -.6), (1.1, -.58), (1.08, 1.05), (1.02, 1.12), (.01, 1.12)], k, sub=0); R4([(1.115, -.52), (1.11, -.2)], cloth('#8a2030', 'zijde'))
    if naam == 'cowboy':
        k = cloth('#8a5a32', 'glad'); o = R4([(2.05, -.42), (1.55, -.56), (1.1, -.55), (1.06, .3), (.8, .55), (.01, .42)], k, tilt=-4, pivot=(0, top - .7, cz)); R4([(1.12, -.5), (1.11, -.3)], cloth('#3a2418', 'glad'), tilt=-4, pivot=(0, top - .7, cz))
        for q in o.data.vertices: r = abs(q.co.x) * 10 / rx; q.co.z += max(0, r - 1.15) ** 1.6 * .075
    if naam == 'tover':
        R4([(1.95, -.6), (1.4, -.6), (1.1, -.52), (.86, .35), (.55, 1.05), (.28, 1.6), (.01, 1.95)], cloth('#3a2f7a', 'zijde')); R4([(1.12, -.54), (1.06, -.28)], plain('#e0b040', .25, 1.)); g = plain('#ffd75a', .3, 1.)
        for a, y, s in ((-.5, .05, 1.), (.35, .35, 1.), (-.1, .8, 1.), (.75, -.05, 1.)): w = 1.02 - .33 * (y + .1); ball(np.array([math.sin(a) * rx * w, top + y, cz + math.cos(a) * rz * w]), .09, g)
    if naam == 'kroon':
        g = plain('#e8b53a', .18, 1.); n = 80; t = np.linspace(0, 2 * math.pi, n, endpoint=False); hoogte = .28 + .5 * np.abs((t * 8 / (2 * math.pi)) % 1 - .5) * 2; k = 1.1
        vs = np.concatenate([np.stack([np.sin(t) * rx * (k + d), np.full(n, top - .62) + h, np.cos(t) * rz * (k + d) + cz], 1) for d, h in ((0, 0), (.02, .2), (.08, hoogte))]); mesh(vs, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(2) for j in range(n)], g, solid=.008); R4([(k + .03, -.62), (k + .06, -.54), (k + .03, -.46)], g)
        for i in range(8): a = (i + .0) * math.pi / 4; ball(np.array([math.sin(a) * rx * 1.19, top + .18, cz + math.cos(a) * rz * 1.19]), .085, g); ball(np.array([math.sin(a + .39) * rx * 1.13, top - .42, cz + math.cos(a + .39) * rz * 1.13]), .075, plain(['#c0203a', '#2050c0', '#1f9a55'][i % 3], .08, 0, 1.))
def bouw(g):
    P = {'name': 'Speler', 'man': g == 'm', 'age': 0, 'skin': [HUID[1]], 'si': 1, 'cut': 'kaal', 'hair': GRIJS, 'wear': 'jurk', 'c': '#888888', 'c2': '#666666', 'cm': 180 if g == 'm' else 171, 'b': 1. if g == 'm' else .95, 'x': [], 'plek': 'thuis', 'id': 'Speler|' + g}
    v0, race = shape(P, np.random.default_rng(12 if g == 'm' else 5)); v0 = v0 + [0, B[ix('joint-head')].mean(0)[1] - v0[ix('joint-head')].mean(0)[1], 0]; voet = v0[BODY][:, 1].min()
    pose = {**arms((4, 14), (-3, 12), out=7.), **legs((2, 3, 0), (-2, 3, 0))}; pose['head'] = R('x', -2) @ R('y', 4); V = {m: skin_pose(express(v0, race, m), pose)[0] for m in ('gewoon', 'blij', 'knipper')}; v = V['gewoon']
    _, Rg, Jp = skin_pose(express(v0, race, 'gewoon'), pose); hR = Rg[bones.index('head')]; k = Jp[bones.index('head')]; terug = lambda q: (q - k) @ hR + k
    from mathutils import Matrix
    C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.]]); hb = C @ hR @ C.T; kop = Matrix.Translation(TO(k)) @ Matrix(hb.tolist()).to_4x4() @ Matrix.Translation(-Matrix.Translation(TO(k)).to_translation())
    def nieuw(f, hoofd=False):
        n0 = set(bpy.data.objects); f(); bpy.context.view_layer.update(); o = set(bpy.data.objects) - n0
        if hoofd:
            for q in o: q.matrix_world = kop @ q.matrix_world
        return o
    def mats(i): return {'huid': skinmat({**P, 'si': i, 'skin': [HUID[i]]}, TONEN[i]), 'oog': eyemat(['#4a6a7c', '#5a6a44', '#4a2f1e', '#4a2f1e', '#3a2418', '#3a2418'][i]), 'wimper': plain('#1a1210', .6, a=.75), 'tand': plain('#d8d0c0', .25, 0, .6), 'kop': hR}
    def begin(): clear(); y0 = voet - .35; studio(420, 1260, -3.5, 3.5, y0, y0 + 21)
    def foto(naam, gaten=(), kopje=False):
        for o in bpy.data.objects:
            if o.type not in ('LIGHT', 'CAMERA'): o.is_holdout = o in gaten
        r = sc.render; r.use_border = bool(kopje); r.use_crop_to_border = False; top = (v[BODY][:, 1].max() - voet + .35) / 21
        if kopje: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .1, .9, top - (.31 if kopje == 2 else .14), 1.
        r.filepath = f'{OUT_}/ik-{g}-{naam}.png'; bpy.ops.render.render(write_still=True); print('klaar', g, naam, flush=True)
    wil = lambda n: n.startswith(ALLEEN) and not os.path.exists(f'{OUT_}/ik-{g}-{n}.png')
    huid = lambda q=v, w='jurk', i=1: nieuw(lambda: body_(q, {**P, 'wear': w}, mats(i), True))
    for i in range(6):
        for m in V:
            n = f'huid{i}-{m}'
            if wil(n): begin(); huid(V[m], 'jurk', i); foto(n, (), 0 if m == 'gewoon' else 1)
    for n, (w, c, c2) in KLEREN.items():
        if wil('kleren-' + n): begin(); Q = {**P, 'wear': w, 'c': c, 'c2': c2, 'robe': w in ('kimono', 'galabia')}; h = huid(v, w); nieuw(lambda: dress(v, Q, True)); foto('kleren-' + n, h)
    for n in ('gewoon', 'blij'):
        if wil('brauw-' + n): begin(); h = huid(V[n]); nieuw(lambda: hair(terug(V[n]), {**P, 'x': ['baard'], 'cut': 'hoofddoek'}, np.random.default_rng(3), True, hairmat(GRIJS)), True) if False else nieuw(lambda: brauwen(terug(V[n]), P), True); foto('brauw-' + n, h, 1)
    if g == 'm':
        for n in ('baard', 'snor'):
            if wil('baard-' + n): begin(); h = huid(); nieuw(lambda: baard(terug(v), P, n), True); foto('baard-' + n, h, 1)
    for n in HAAR[g]:
        for onder in (0, 1):
            nm = f'haar-{n}' + ('-h' if onder else '')
            if onder and n in ('afro', 'krul', 'stekel', 'knot', 'staart', 'vlechten', 'zij', 'fade'): continue
            if not wil(nm): continue
            begin(); Q = {**P, 'hair': GRIJS, 'cut': 'muts' if onder else n, 'under': n}; h = huid() | nieuw(lambda: dress(v, {**P, 'wear': 'trui'}, True)); kaalbrauw(); nieuw(lambda: hair(terug(v), Q, np.random.default_rng(3), True, hairmat(GRIJS)), True); foto(nm, h, 2)
    for n, c in HOED.items():
        if wil('hoed-' + n): begin(); h = huid(); nieuw(lambda: headwear(terug(v), {**P, 'cut': n, 'hat': c}) if c else extra_hoed(terug(v), n), True); foto('hoed-' + n, h, 2)
    for n in ('bril', 'zonnebril', 'oorbel', 'koptel'):
        if wil('extra-' + n): begin(); h = huid(); nieuw(lambda: gear(terug(v), {**P, 'x': [n]}, True), True); foto('extra-' + n, h, 1)
# hair() tekent haar, wenkbrauwen en baard in een keer. Hier willen we ze los, dus we zetten steeds de andere maskers uit.
_BROW, _SCALP, _JAW, _LIP = BROW.copy(), SCALP.copy(), JAW.copy(), LIPTOP.copy()
def alleen(b, s, j, l): BROW[:] = _BROW & b; SCALP[:] = _SCALP & s; JAW[:] = _JAW & j; LIPTOP[:] = _LIP & l
def kaalbrauw(): alleen(0, 1, 0, 0)
def brauwen(q, P): alleen(1, 0, 0, 0); hair(q, {**P, 'cut': 'kort'}, np.random.default_rng(3), True, hairmat(GRIJS))
def baard(q, P, n): alleen(0, 0, n == 'baard', 1); hair(q, {**P, 'cut': 'kort', 'x': [n]}, np.random.default_rng(3), True, hairmat(GRIJS))
for g in WIE: bouw(g)
