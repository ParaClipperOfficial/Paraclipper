# De speler, in losse doorzichtige lagen die het spel op elkaar legt: huid, kleding, wenkbrauwen, baard, bril, haar en hoed.
# Elke laag komt uit een beeld van 840 x 2520 (twee keer 420 x 1260) en wordt later op zijn omtrek uitgesneden. Haar is lichtgrijs; het spel kleurt het. Gebruik: python3 speler.py <mpfb2-map> <uitmap> [m|v] [begin van naam]
import sys, os, json, math, tempfile
HIER = os.path.dirname(os.path.abspath(__file__)); DATA_, OUT_ = sys.argv[1:3]; WIE = sys.argv[3] if len(sys.argv) > 3 else 'mv'; ALLEEN = tuple(sys.argv[4].split(',')) if len(sys.argv) > 4 else ('',); os.makedirs(OUT_, exist_ok=True)
leeg = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); leeg.write('[]'); leeg.close(); sys.argv = ['mensen.py', DATA_, leeg.name, OUT_, '0/1']; exec(compile(open(HIER + '/mensen.py').read(), 'mensen.py', 'exec'))
TONEN = ['#e8b89c', '#d9a37e', '#bd875f', '#96623f', '#754a31', '#5a3a28']; HUID = ['#ffdcc4', '#f6c7a0', '#e0aa7c', '#bf8455', '#91593a', '#663c28']; GRIJS = '#c9c4bc'
# naam: (soort, kleur, tweede kleur)
KLEREN = {'tshirt': ('tshirt', '#3f6fb0', '#3a4560'), 'hoodie': ('hoodie', '#d9b13f', '#3d4b6b'), 'overhemd': ('overhemd', '#e8e2d6', '#3a4560'), 'trui': ('trui', '#8a3f3a', '#4a4a55'), 'jurk': ('jurk', '#3f8a78', '#2f6a5c'), 'streep': ('streep', '#2b3a5c', '#2b2f3a'),
          'tuinbroek': ('tuinbroek', '#4a6a9c', '#c7583f'), 'sport': ('sport', '#d8392c', '#23262c'), 'vest': ('vest', '#6d7d4a', '#5a4a3a'), 'regen': ('regen', '#f2c230', '#d9a81e'), 'leer': ('jas', '#2a2528', '#2f3f5c'), 'pak': ('pak', '#2f3a52', '#2f3a52'), 'galabia': ('galabia', '#8fb0c8', '#f2ead8'), 'kimono': ('kimono', '#33507a', '#e8dcc0'), 'bloes': ('overhemd', '#d98aa0', '#3a4560'), 'zomer': ('jurk', '#e3a83a', '#c98a24'), 'avond': ('jurk', '#a01c34', '#7a1428'), 'goud': ('pak', '#d9a02c', '#d9a02c')}
HAAR = {'m': ['kort', 'zij', 'fade', 'stekel', 'krul', 'knot', 'lang', 'vlechten', 'afro'], 'v': ['lang', 'golf', 'bob', 'staart', 'knot', 'krul', 'vlechten', 'afro', 'kort']}
HOED = {'pet': '#2f5fae', 'muts': '#b8503f', 'baret': '#2b2430', 'strohoed': '#e0c078', 'hoed': '#4a4450', 'kapitein': '#ffffff', 'helm': '#ffd23f', 'fez': '#b8322c', 'tulband': '#f2ead8', 'hoofddoek': '#6f8f9a', 'hoge': '', 'cowboy': '', 'tover': '', 'kroon': ''}
HEER, DAME = {'hoofddoek'}, {'tulband', 'fez'}; HEERK, DAMEK = {'jurk', 'avond', 'bloes', 'zomer'}, {'galabia', 'overhemd'}  # wat er bij wie niet bestaat
ONDER = {'m': ['kort', 'lang', 'krul', 'afro', 'vlechten'], 'v': ['kort', 'lang', 'golf', 'bob', 'krul', 'afro', 'vlechten']}
exec(compile(open(HIER + '/kapsel.py').read(), 'kapsel.py', 'exec'))
TRED = 120 / 60
def bouw(g):
    P = {'name': 'Speler', 'man': g == 'm', 'age': 0, 'skin': [HUID[1]], 'si': 1, 'cut': 'kaal', 'hair': GRIJS, 'wear': 'jurk', 'c': '#888888', 'c2': '#666666', 'cm': 180 if g == 'm' else 171, 'b': 1. if g == 'm' else .95, 'x': [], 'plek': 'thuis', 'id': 'Speler|' + g}
    v0, race = shape(P, np.random.default_rng(12 if g == 'm' else 5)); v0 = v0 + [0, B[ix('joint-head')].mean(0)[1] - v0[ix('joint-head')].mean(0)[1], 0]; voet = v0[BODY][:, 1].min()
    pose = {**arms((4, 14), (-3, 12), out=7.), **legs((2, 3, 0), (-2, 3, 0))}; pose['head'] = R('x', -2) @ R('y', 4); V = {m: skin_pose(express(v0, race, m) + (target(f'expression/units/{race}/mouth-corner-puller') * .22 if m != 'blij' else 0), pose)[0] for m in ('gewoon', 'blij', 'knipper')}; v = V['gewoon']
    lijf = skin_pose(express(v0, race, 'gewoon'), {**pose, **{k: w for o_, z in ((8., 'l'), (24., 'r')) for k, w in arms((2, 14), (-6, 6), out=o_).items() if k.endswith('_' + z)}})[0]  # van top tot teen op de rug gezien (opgravingen): armen iets van het lijf, zodat je beide handen ziet
    _, Rg, Jp = skin_pose(express(v0, race, 'gewoon'), pose); hR = Rg[bones.index('head')]; k = Jp[bones.index('head')]; terug = lambda q: (q - k) @ hR + k
    from mathutils import Matrix
    C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.]]); hb = C @ hR @ C.T; kop = Matrix.Translation(TO(k)) @ Matrix(hb.tolist()).to_4x4() @ Matrix.Translation(-Matrix.Translation(TO(k)).to_translation())
    def nieuw(f, hoofd=False):
        n0 = set(bpy.data.objects); f(); bpy.context.view_layer.update(); o = set(bpy.data.objects) - n0
        if hoofd:
            for q in o: q.matrix_world = kop @ q.matrix_world
        return o
    def mats(i): return {'huid': skinmat({**P, 'si': i, 'skin': [HUID[i]]}, TONEN[i]), 'oog': eyemat(['#4a6a7c', '#5a6a44', '#4a2f1e', '#4a2f1e', '#3a2418', '#3a2418'][i]), 'wimper': plain('#1a1210', .6, a=.75), 'tand': plain('#d8d0c0', .25, 0, .6), 'kop': hR}
    def begin(achter=False):
        """achter: we kijken over de schouder van de speler mee, schuin van achteren."""
        clear(); y0 = voet - .35; studio(840, 2520, -3.5, 3.5, y0, y0 + 21)
        if achter:
            D_ = Matrix.Rotation(math.radians(158), 4, 'Z'); bpy.context.view_layer.update()
            for o in list(bpy.data.objects): o.matrix_world = D_ @ o.matrix_world
    def foto(naam, gaten=(), kopje=0, deel=1.):
        """kopje: 0 = heel lichaam, 1 = hoofd, 2 = hoofd met ruimte voor hoed en lang haar, 3 = tot onder het middel."""
        for o in bpy.data.objects:
            if o.type not in ('LIGHT', 'CAMERA'): o.is_holdout = o in gaten
        r = sc.render; r.use_border = bool(kopje); r.use_crop_to_border = False; top = (v[BODY][:, 1].max() - voet + .35) / 21; r.resolution_percentage = round(100 * deel * float(os.environ.get('SCHAAL', 1)))
        if kopje: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = [(.25, .75), (.05, .95), (0., 1.)][kopje - 1] + (top - (.14, .31, .52)[kopje - 1], 1.)
        r.filepath = f'{OUT_}/ik-{g}-{naam}.png'; bpy.ops.render.render(write_still=True); print('klaar', g, naam, flush=True)
    wil = lambda n: n.startswith(ALLEEN) and not os.path.exists(f'{OUT_}/ik-{g}-{n}.png')
    huid = lambda q=v, w='jurk', i=1: nieuw(lambda: body_(q, {**P, 'wear': w}, mats(i), True)); kl = lambda n: {**P, 'wear': KLEREN[n][0], 'c': KLEREN[n][1], 'c2': KLEREN[n][2], 'robe': KLEREN[n][0] in ('kimono', 'galabia')}
    for i in range(6):
        if wil(f'huid{i}'): begin(); huid(v, 'jurk', i); foto(f'huid{i}', deel=.5)
        if wil(f'kop{i}'): begin(); huid(v, 'jurk', i); foto(f'kop{i}', (), 1)
        if wil(f'b-huid{i}'): begin(True); huid(lijf, 'jurk', i); foto(f'b-huid{i}', deel=.5)
        if wil(f'a-huid{i}'): begin(True); huid(v, 'jurk', i); foto(f'a-huid{i}', (), 3)
    for n in KLEREN:
        if n in (HEERK if g == 'm' else DAMEK): continue
        w = KLEREN[n][0]
        if wil('kleren-' + n): begin(); h = huid(v, w); nieuw(lambda: dress(v, kl(n), True)); foto('kleren-' + n, h, deel=.5)
        if wil('b-kleren-' + n): begin(True); h = huid(lijf, w); nieuw(lambda: dress(lijf, kl(n), True)); foto('b-kleren-' + n, h, deel=.5)
        if wil('a-kleren-' + n): begin(True); h = huid(v, w); nieuw(lambda: dress(v, kl(n), True)); foto('a-kleren-' + n, h, 3)
    if wil('brauw'): begin(); h = huid(); nieuw(lambda: brauwen(terug(v), P), True); foto('brauw', h, 1)
    if g == 'm':
        for n in ('baard', 'snor'):
            if wil('baard-' + n): begin(); h = huid(); nieuw(lambda: baard(terug(v), P, n), True); foto('baard-' + n, h, 1)
    def schaduw(naam, maak, extra=()):
        """Eerst het beeld zelf, dan los wat het aan schaduw op het gezicht geeft (-s)."""
        begin(); h = huid(); T = nieuw(lambda: dress(v, {**P, 'wear': 'tshirt'}, True)); ding = nieuw(maak, True); sc.cycles.samples = HS; sc.cycles.max_bounces = 8; foto(naam, h | T, 2)
        for o in ding: o.visible_camera = False
        sc.cycles.samples = 24; sc.cycles.max_bounces = 3; T_ = f'{OUT_}/ik-{g}-_{naam}'
        def licht(t): foto('_' + naam + t, T, 2, .5); u = f'{T_}{t}.png'; x = np.asarray(Image.open(u).convert('RGBA'), np.float32) / 255; os.remove(u); return x
        met = licht('a')
        if 'kaal' not in LICHT: [setattr(o, 'hide_render', True) for o in ding]; LICHT['kaal'] = licht('b')
        zonder = LICHT['kaal']; al = np.clip(1 - met[..., :3].mean(-1) / np.maximum(zonder[..., :3].mean(-1), .02), 0, .8) * (zonder[..., 3] > .5) * .85; al[al < .03] = 0
        Z = np.zeros(met.shape, np.float32); Z[..., :3] = [.10, .05, .04]; Z[..., 3] = al; Image.fromarray((Z * 255).round().astype(np.uint8)).save(f'{OUT_}/ik-{g}-{naam}-s.png')
    LICHT = {}; HS = int(os.environ.get('HSPP', 40))
    def rug(naam, maak): begin(True); h = huid() | nieuw(lambda: dress(v, {**P, 'wear': 'tshirt'}, True)); nieuw(maak, True); sc.cycles.samples = HS; sc.cycles.max_bounces = 8; foto('a-' + naam, h, 3)
    lagen = {}
    for n in HAAR[g]: lagen['haar-' + n] = lambda n=n: kapsel(terug(v), n, g, np.random.default_rng(3), haarstof())
    for n in ONDER[g]: lagen[f'haar-{n}-h'] = lambda n=n: kapsel(terug(v), n, g, np.random.default_rng(3), haarstof(), True)
    for n, c in HOED.items():
        if n not in (HEER if g == 'm' else DAME): lagen['hoed-' + n] = lambda n=n, c=c: headwear(terug(v), {**P, 'cut': n, 'hat': c}) if n == 'hoofddoek' else hoed(terug(v), n, c)
    for n, maak in lagen.items():
        if wil(n): schaduw(n, maak)
        if wil('a-' + n): rug(n, maak)
    for n in ('bril', 'zonnebril', 'oorbel', 'koptel'):
        maak = lambda: gear(terug(v), {**P, 'x': [n]}, True)
        if wil('extra-' + n): begin(); h = huid(); nieuw(maak, True); foto('extra-' + n, h, 1)
        if wil('a-extra-' + n): rug('extra-' + n, maak)
# hair() tekent haar, wenkbrauwen en baard in een keer. Hier willen we ze los, dus we zetten steeds de andere maskers uit.
_BROW, _SCALP, _JAW, _LIP = BROW.copy(), SCALP.copy(), JAW.copy(), LIPTOP.copy()
def alleen(b, s, j, l): BROW[:] = _BROW & b; SCALP[:] = _SCALP & s; JAW[:] = _JAW & j; LIPTOP[:] = _LIP & l
def kaalbrauw(): alleen(0, 1, 0, 0)
def brauwen(q, P): alleen(1, 0, 0, 0); hair(q, {**P, 'cut': 'kort'}, np.random.default_rng(3), True, haarstof())
def baard(q, P, n): alleen(0, 0, n == 'baard', 1); hair(q, {**P, 'cut': 'kort', 'x': [n]}, np.random.default_rng(3), True, haarstof())
for g in WIE: bouw(g)
