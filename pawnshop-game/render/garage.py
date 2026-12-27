# De garage die op de plek van de parkeerplaats komt: beneden de in- en uitrit, daarboven 2 tot 5 verdiepingen met elk vijf open vakken. De spullen van de speler zet het spel er zelf in (GARAGE in views.js).
# Elke winkel heeft een eigen ontwerp: boog (vorm van de vakken), zuil, band (de vloerrand), kroon (wat er op het dak staat) en licht.
import math, random
V0, VH, X0, PW, VAK = 64, 46, 15, 74, 5  # op het scherm: vloer van verdieping 1, hoogte per verdieping, linkerrand, breedte per vak
P = lambda boog, zuil, band, kroon, dak, licht='#ffe0a8', muur=None: dict(boog=boog, zuil=zuil, band=band, kroon=kroon, dak=dak, licht=licht, muur=muur)
ONTWERP = {
    'gracht': P('rond', '#e6dcc8', '#e6dcc8', 'trapgevel', '#74302f'), 'veilinghuis': P('rond', '#f0e4ca', '#c9992f', 'fronton', '#cbb68c'), 'warenhuis': P('recht', '#3a4a50', '#d0a552', 'artdeco', '#1d6a72'),
    'paleis': P('rond', '#f6efdf', '#e0b64d', 'koepels', '#3f7a6a'), 'molen': P('schuin', '#6a4a2a', '#5a4024', 'molen', '#9a7a44'), 'station': P('rond', '#234a3c', '#c79a45', 'station', '#234a3c'), 'vuurtoren': P('recht', '#eee8da', '#a5372c', 'vuurtoren', '#a5372c'),
    'theater': P('rond', '#dcae48', '#a01c30', 'theater', '#a01c30'), 'bibliotheek': P('rond', '#d9c8a4', '#b98a3c', 'fronton', '#b9a57e'), 'bank': P('recht', '#eef0ec', '#dcae48', 'fronton', '#dfe0da'), 'kasteel': P('spits', '#8d8578', '#5a5348', 'kantelen', '#7a7468', '#ffb45a'),
    'sterrenwacht': P('recht', '#1d2b4a', '#b9924a', 'sterren', '#c4cbd8', '#bcd4ff'), 'wolkenkrabber': P('recht', '#17181c', '#e6bd55', 'toren', '#17181c'),
    'haven': P('recht', '#d9ae1c', '#39444b', 'haven', '#b04f22'), 'parijs': P('rond', '#e9dfca', '#d9ad45', 'mansarde', '#56677a'), 'tokio': P('recht', '#a5281f', '#a5281f', 'pagode', '#23304a', '#ffb46a'), 'cairo': P('ogief', '#e6c994', '#2f8f8b', 'cairo', '#2f8f8b', '#ffc878'),
    'newyork': P('recht', '#22252b', '#b8b4ac', 'watertoren', '#6a4a30'), 'londen': P('spits', '#d9cdb0', '#c79a3a', 'klok', '#4a5a66'), 'berlijn': P('recht', '#e2b31c', '#2a2c30', 'tvtoren', '#9aa0a4', '#e6f0ff'), 'venetie': P('ogief', '#f2e6cf', '#f2e6cf', 'venetie', '#7f8f94'),
    'istanbul': P('ogief', '#ecdcb8', '#1f8f8a', 'minaret', '#5f8f9a', '#ffc878'), 'athene': P('recht', '#f4f1ea', '#2a63a5', 'fronton', '#f0ede4', '#fff0d0'), 'mumbai': P('ogief', '#e0aa3a', '#8a2458', 'uien', '#e0aa3a', '#ffc878'), 'sydney': P('recht', '#f4efe2', '#7fc0c8', 'zeilen', '#f8f5ee', '#fff0d0'),
    'rio': P('rond', '#e08a2a', '#2f9a5c', 'rio', '#c23f5a'), 'lasvegas': P('recht', '#e6b83f', '#8a1230', 'casino', '#ffca3a', '#ff9ac0'), 'west': P('schuin', '#5a3218', '#6b3a1c', 'saloon', '#8a5230', '#ffc070'), 'jungle': P('schuin', '#6b4f25', '#4a3a1e', 'riet', '#a8904c', '#ffc878'),
    'snoep': P('rond', '#fff2f7', '#6fc4b2', 'snoep', '#d93a6c', '#fff0d8'), 'zee': P('rond', '#c98e4a', '#e07a6a', 'schelp', '#e8a0a8', '#a8f0ff'), 'spook': P('spits', '#2f2347', '#1f1830', 'spook', '#2a2440', '#ff9a3d'), 'kerst': P('rond', '#1c6343', '#d9b45a', 'sneeuw', '#6a3a26', '#ffd088'),
    'neon': P('recht', '#1f1548', '#33d8ff', 'neon', '#ff2f92', '#c86aff'), 'ruimte': P('rond', '#c8d0e4', '#5cc8ff', 'ruimte', '#9aa3ba', '#bfe6ff'),
}
VOOR = 106  # zoveel lager op het scherm dan de achtermuur van het open terrein: de garage staat vooraan, direct achter de stoep
def garage(n, key, back, Z, g, m, fac, dark):
    box, tube, lathe, ball, area, surf, mesh = (g[k] for k in 'box tube lathe ball area surf mesh'.split()); O = ONTWERP[key]; B = back - .3; s = B / Z
    x = lambda a: 200 + (a - 200) * s; y = lambda a: 60 + (a + VOOR - 60) * s; rnd = random.Random(key); glow = lambda c, e=6.: surf('glow', c, e=e); ijzer = surf('steel', '#22262c')
    def doos(a, b, c, d, z0, z1, mt, bev=.01): box(x(a), x(b), y(c), y(d), B + z0, B + z1, mt, bev)
    def buis(pts, r, mt, z=0.): tube([(x(p[0]), y(p[1]), B + (p[2] if len(p) > 2 else z)) for p in pts], r * s, mt)
    def draai(a, b, z, prof, mt, k=28): lathe(x(a), y(b), B + z, [(max(.05, r * s), h * s) for r, h in prof], mt, k)
    def bol(a, b, z, r, mt): ball(x(a), y(b), B + z, r * s, mt)
    def vlak(pts, z, mt, dik=.12):
        """Een platte vorm (veelhoek) met een beetje dikte."""
        u = g['U']; k = len(pts); v = [(x(a) * u, B + q, -y(b) * u) for q in (z, z + dik) for a, b in pts]; mesh(v, [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)], mt, 0)
    zuil, band, dak = surf('gloss' if key in ('neon', 'lasvegas', 'wolkenkrabber') else 'enamel' if key in ('snoep', 'haven', 'tokio', 'station', 'sterrenwacht') else 'wood' if O['boog'] == 'schuin' else 'plaster', O['zuil']), surf('gold' if O['band'] in ('#c9992f', '#d0a552', '#e0b64d', '#dcae48', '#e6bd55', '#b9924a', '#d9ad45', '#c79a3a', '#d9b45a', '#c79a45') else 'enamel', O['band']), surf('enamel', O['dak'])
    goud = surf('gold', '#d9a93b'); wit = surf('plaster', '#f2ece0'); bin_ = surf('plaster', '#4a4458' if dark else '#b8a88e'); beton = surf('plaster', '#5a5568' if dark else '#a89c8a'); X1 = X0 + PW * VAK; lamp = tuple(int(O['licht'][i:i + 2], 16) / 255 for i in (1, 3, 5)); lamp = tuple(c ** 1.6 for c in lamp)
    top = V0 - n * VH
    boog = {'recht': lambda t: 0, 'rond': lambda t: 11 * (1 - math.sqrt(max(0, 1 - (2 * t - 1) ** 2))), 'spits': lambda t: 15 * abs(2 * t - 1) ** 1.5, 'ogief': lambda t: 13 * (abs(2 * t - 1) ** .75 if abs(2 * t - 1) < .35 else .455 + .545 * ((abs(2 * t - 1) - .35) / .65) ** 2.4), 'schuin': lambda t: max(0, 9 - 40 * min(t, 1 - t))}[O['boog']]
    # de begane grond, zoals bij een echte garage: in het midden een brede in- en uitrit met een hellingbaan, links en rechts open vakken met roosters voor frisse lucht
    u = g['U']; asfalt = surf('plaster', '#33323d' if dark else '#4a4b4f'); lijn = surf('plaster', '#f6f4ec'); geel = surf('enamel', '#e9b51e'); zwart = surf('enamel', '#1b1c1f'); rood = surf('enamel', '#c9362c'); blauw = surf('enamel', '#1f4f9a'); staal = surf('steel', '#8b9197'); A0, A1, AT = 128, 272, 100
    def tekst(t, a, b, h, z, mt):
        import bpy; c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = h * s * u * 1.35; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; o = bpy.data.objects.new('t', c); c.materials.append(mt); bpy.context.scene.collection.objects.link(o); o.location = (x(a) * u, B + z, -y(b) * u); o.rotation_euler = (math.pi / 2, 0, 0)
    for a0, a1, c0, c1 in ((X0 - 5, 22, V0 + 2, 168), (118, A0, V0 + 2, 168), (22, 118, V0 + 2, 90), (22, 118, 151, 168)):
        for q0, q1 in ((a0, a1), (400 - a1, 400 - a0)): doos(q0, q1, c0, c1, 0, .35, m, 0)
    doos(A0, A1, V0 + 2, AT, 0, .35, m, 0); doos(X0 - 4, X1 + 4, V0 + 2, 168, 5.6, 5.7, bin_, 0); doos(X0 - 4, X1 + 4, V0 + 2, V0 + 5, .36, 5.6, beton, 0); [doos(a, a + 3, V0 + 2, 168, .3, 5.6, bin_, 0) for a in (X0 - 5, X1 + 2)]
    # de hellingbaan: glad asfalt dat rustig omhoog loopt, met pijlen en een geel-zwarte rand
    H = lambda a, t: (a, 168 - 11 * t, .15 + 5.2 * t)
    def baan(pts, mt, op=.0): mesh([(x(a) * u, B + z, -y(b) * u + op) for a, b, z in pts], [tuple(range(len(pts)))], mt, 0)
    baan([H(A0 + 3, 0), H(A1 - 3, 0), H(A1 - 3, 1), H(A0 + 3, 1)], asfalt)
    for a in (A0 + 5, A1 - 6.5): baan([H(a, 0), H(a + 1.5, 0), H(a + 1.5, 1), H(a, 1)], lijn, .012)
    for c, op in ((164, 1), (236, 0)):  # links omhoog naar binnen, rechts naar buiten
        P_ = [(-2.6, .17), (2.6, .17), (2.6, .27), (8, .27), (0, .4), (-8, .27), (-2.6, .27)]; baan([H(c + dx, t if op else .57 - t) for dx, t in (P_ if op else P_[::-1])], lijn, .014)
    for i in range(4): baan([H(199, .3 + i * .18), H(201, .3 + i * .18), H(201, .4 + i * .18), H(199, .4 + i * .18)], lijn, .014)  # streepjes tussen de rijstroken
    for r in range(6): doos(195, 205, 162.5 - r * .001, 168, .1 + r * .28, .38 + r * .28, geel if r % 2 else zwart, 0)  # het eilandje tussen de rijstroken
    for a in (A0 + 1.5, A1 - 1.5): [doos(a - 1.8, a + 1.8, 168 - (i + 1) * 5, 168 - i * 5, -.05, .06, geel if i % 2 else zwart, 0) for i in range(5)]
    # kaartjesautomaat en slagboom per rijstrook
    for c, kant in ((199, -1), (201, 1)):
        q = c + kant * 3; doos(q - 2.6, q + 2.6, 143, 163, .15, .4, geel, .02); doos(q - 1.6, q + 1.6, 146, 150, .12, .16, zwart, 0); doos(q - 1.2, q + 1.2, 153, 154.2, .12, .16, lijn, 0)
        n_ = 9; e0, e1 = q + kant * 2, (A0 + 6 if kant < 0 else A1 - 6); [doos(min(e0 + (e1 - e0) * i / n_, e0 + (e1 - e0) * (i + 1) / n_), max(e0 + (e1 - e0) * i / n_, e0 + (e1 - e0) * (i + 1) / n_), 147, 149.4, .02, .07, rood if i % 2 else lijn, 0) for i in range(n_)]
    # hoogtebalk aan kettingen en de borden erboven
    for c, w in ((164, 28), (236, 28)):
        [buis([(c + d, AT, .1), (c + d, 108, .1)], .35, staal) for d in (-22, 22)]; [doos(c - w + i * w / 4, c - w + (i + 1) * w / 4, 108, 111.5, .05, .15, rood if i % 2 else lijn, 0) for i in range(8)]
        doos(c - 11, c + 11, 105.6, 113.4, -.02, .05, lijn, .01); tekst('2,10 m', c, 109.5, 4.2, -.03, zwart)
    doos(A0 - 4, A1 + 4, AT - 3, AT, -.1, .3, band); [doos(a - 3, a + 3, AT, 168, -.07, .3, zuil) for a in (A0 - 1, A1 + 1)]
    doos(189, 211, 70, 92, -.14, 0, blauw, .03); w = glow('#ffffff', 4.); tekst('P', 200, 81, 16, -.16, w)
    doos(155, 173, 80, 94, -.1, 0, surf('enamel', '#1f7a45'), .02); buis([(164, 91.5, -.13), (164, 83.5, -.13)], 1., w); buis([(160.5, 86.5, -.13), (164, 82.8, -.13), (167.500, 86.5, -.13)], 1., w)
    draai_ = [(236 + 7.6 * math.cos(i * math.pi / 14), 87 + 7.6 * math.sin(i * math.pi / 14)) for i in range(28)]; vlak(draai_, -.1, rood, .1); doos(230.6, 241.4, 85.4, 88.6, -.14, -.1, lijn, 0)
    area(x(164), y(AT + 4), B + 2.2, 2., 1.6, 26, lamp, (x(164), y(160), B + 2.4)); area(x(236), y(AT + 4), B + 2.2, 2., 1.6, 26, lamp, (x(236), y(160), B + 2.4)); [doos(c - 12, c + 12, V0 + 5, V0 + 7, zz, zz + .25, glow(O['licht'], 7.), 0) for c in (164, 236) for zz in (1.6, 3.8)]
    # de open vakken opzij: lamellen, met de verlichte garage erachter
    for a in (70, 330):
        doos(a - 50, a + 50, 87, 90, -.06, .2, zuil); doos(a - 52, a + 52, 151, 154.5, -.1, .3, band); [doos(q - 2.4, q + 2.4, 88, 152, -.04, .3, zuil, .01) for q in (a - 48, a, a + 48)]
        for i in range(9): yy = 95 + i * 6.4; mesh([(x(a + e * 47) * u, B + zz, -y(yy + dy) * u) for zz, dy in ((.1, 0), (.24, -2.6), (.26, -2.2), (.12, .5)) for e in (-1, 1)], [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6), (6, 7, 1, 0)], staal, 0)
        if O['boog'] != 'recht': [doos(a + e - 22.800 + 45.6 * k_ / 20, a + e - 22.800 + 45.6 * (k_ + 1) / 20, 89, 90 + boog((k_ + .5) / 20) * .8, -.03, .2, zuil, 0) for e in (-24, 24) for k_ in range(20)]
        area(x(a), y(80), B + 1.6, 2.6, 1.2, 55, lamp, (x(a), y(150), B + 2.4)); doos(a - 30, a + 30, V0 + 5, V0 + 7, 2., 2.25, glow(O['licht'], 6.), 0)
    doos(X0 - 5, X1 + 5, top, V0, 3.1, 3.2, bin_, 0); [doos(a, a + 4, top, 168, .2, 3.2, bin_, 0) for a in (X0 - 5, X1 + 1)]
    for f in range(n):
        v = V0 - f * VH; d = v - VH + 6  # vloer en onderkant van de balk erboven
        doos(X0 - 5, X1 + 5, v, v + 7, -.12, 3.1, beton, 0); doos(X0 - 7, X1 + 7, v, v + 6, -.17, -.05, band); doos(X0 - 5, X1 + 5, d - 6, d + 1, 0, .3, m, 0)
        for i in range(VAK + 1): c = X0 + i * PW; doos(c - 3.6, c + 3.6, d - 6, v, -.09, .25, zuil, .015); doos(c - 5, c + 5, d - 1, d + 2.5, -.13, .1, band, .01); doos(c - 5, c + 5, v - 3, v, -.13, .1, band, .01); doos(c - 1.6, c + 1.6, d, v, 2.8, 3.1, beton, 0)
        for i in range(VAK):
            a, b = X0 + i * PW + 3.6, X0 + (i + 1) * PW - 3.6
            if O['boog'] != 'recht': [doos(a + (b - a) * j / 24, a + (b - a) * (j + 1) / 24, d, d + 1 + boog((j + .5) / 24), -.03, .22, m if O['boog'] != 'schuin' else zuil, 0) for j in range(24)]
            c = (a + b) / 2; doos(c - 14, c + 14, d + 1, d + 2.6, 1.1, 1.3, glow(O['licht'], 7.), 0)
        area(x(200), y(d + 3), B + 1., 7.6, 1.2, 150 if not dark else 190, lamp, (x(200), y(v), B + 1.5)); area(x(200), y(d + 3), B + 2.2, 7.6, .5, 60, lamp, (x(200), y(v - 14), B + 3.1))
        r0, r1 = (X0 + PW + 6, X1 - PW - 6) if f % 2 else (X1 - PW - 6, X0 + PW + 6)  # achterin loopt de hellingbaan naar de volgende verdieping
        if f < n - 1: mesh([(x(q) * u, B + zz, -y(b) * u) for zz in (2.62, 3.05) for q, b in ((r0, v), (r1, d + 4), (r1, d + 8), (r0, v + 1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], beton, 0); buis([(r0, v - 5, 2.6), (r1, d - 1, 2.6)], .55, geel)
        doos(X0 + PW - 4.2, X0 + PW + 4.2, d + 5, d + 14, -.14, -.08, blauw, .01); tekst(str(f + 1), X0 + PW, d + 9.5, 6.4, -.16, w)
        if f: doos(X0 - 7, X1 + 7, v + 6, v + 7.4, -.13, -.08, glow(O['licht'], 3.5), 0)
    L, R, T = X0 - 8, X1 + 8, top
    doos(L, R, T, T + 6, -.2, .3, band); doos(L + 3, R - 3, T, T + 6, .3, 3.2, beton, 0); doos(L + 2, R - 2, T - 5, T, -.12, 3.2, m, 0); doos(L, R, T - 7, T - 5, -.16, 3.2, zuil)
    T -= 7; k = O['kroon']; half = lambda r, h, e=1.: [(r * math.cos(i * .157) ** e, h * math.sin(i * .157)) for i in range(11)]
    ui = lambda r, h: [(r * .8, 0), (r, h * .16), (r * 1.04, h * .3), (r * .9, h * .48), (r * .55, h * .66), (r * .2, h * .82), (.4, h)]
    def lichtjes(p0, p1, zak, c=('#ffe2a0',), k=14): L_ = [(p0[0] + (p1[0] - p0[0]) * i / k, p0[1] + (p1[1] - p0[1]) * i / k + zak * (1 - (2 * i / k - 1) ** 2), -.25) for i in range(k + 1)]; buis(L_, .35, ijzer); [bol(p[0], p[1] + 1.5, -.25, 1.7, glow(c[i % len(c)], 7.)) for i, p in enumerate(L_[1:-1])]
    def vlag(a, b, h, c): buis([(a, b, .4), (a, b - h, .4)], .7, ijzer); doos(a, a + h * .55, b - h, b - h * .66, .38, .42, surf('cloth', c), 0)
    def fronton(w, h, mt, rand): vlak([(200 - w, T), (200 + w, T), (200, T - h)], 0, mt, .5); buis([(200 - w - 4, T - 1, -.06), (200, T - h - 3, -.06), (200 + w + 4, T - 1, -.06)], 2., rand); doos(200 - w - 4, 200 + w + 4, T - 2.4, T, -.1, .5, rand)
    if k == 'trapgevel':
        for a in (76, 200, 324):
            for i in range(5): doos(a - 30 + i * 6, a + 30 - i * 6, T - 7 * (i + 1), T - 7 * i, .1, .6, m, 0); doos(a - 31 + i * 6, a + 31 - i * 6, T - 7 * (i + 1) - 1.4, T - 7 * (i + 1), .04, .66, zuil)
            doos(a - 6, a + 6, T - 21, T - 8, .05, .1, zwart, 0); [doos(a - 7, a + 7, T - 21 + i * 3, T - 19.6 + i * 3, .0, .08, zuil, 0) for i in range(5)]  # ventilatierooster
    elif k == 'fronton':
        fronton(104, 32, surf('marblew', O['dak']), band); draai(200, T - 12, -.08, [(8, 0), (6, .5)], goud); bol(200, T - 12, -.02, 7, goud); [draai(a, T, .3, [(4, 0), (6, 3), (3, 6), (7, 12), (7, 15), (.1, 15)], goud if key != 'athene' else surf('enamel', '#c96a3c')) for a in (L + 10, 72, 328, R - 10)]; bol(200, T - 37, .1, 3.4, goud)
        if key == 'athene': [draai(a, T, 1.2, half(18, 18), surf('enamel', '#2a63a5')) for a in (46, 354)]
    elif k == 'artdeco':
        for i, (q, h) in enumerate(((90, 9), (62, 18), (36, 28), (14, 40))): doos(200 - q, 200 + q, T - h, T, .2 - i * .04, 1.4, dak); doos(200 - q - 1, 200 + q + 1, T - h - 1.6, T - h, .12 - i * .04, 1.5, band)
        [doos(200 + q - .8, 200 + q + .8, T - 38, T, .0, .1, goud, 0) for q in (-8, 0, 8)]; [vlag(a, T, 24, '#1d6a72') for a in (50, 340)]
    elif k == 'koepels':
        for a, r in ((60, 17), (200, 28), (340, 17)): draai(a, T, 1., [(r, 0), (r, 7)], wit); draai(a, T - 7, 1., half(r, r * 1.05), dak); [buis([(a + r * math.cos(t) * .98, T - 7, 1. - r * math.sin(t) * s * .011), (a + r * .7 * math.cos(t), T - 7 - r * .76, 1. - r * .7 * math.sin(t) * s * .011), (a, T - 7 - r * 1.05, 1.)], .5, goud) for t in (.5, 1.05, 1.57, 2.1, 2.64)]; draai(a, T - 7 - r * 1.03, 1., [(3, 0), (2, 5), (3, 6), (.1, 14)], goud)
        [doos(q, q + 2, T - 6, T, 0, .1, wit, 0) for q in range(12, 388, 6)]; doos(L, R, T - 8, T - 6, -.03, .13, wit)
    elif k == 'molen':
        vlak([(L - 2, T), (R + 2, T), (R - 26, T - 24), (L + 26, T - 24)], .1, surf('cloth', O['dak']), 1.8); [buis([(a, T - 1, .05), (26 + L + (a - L) * .87, T - 23, .05)], .5, surf('wood', '#7a6034')) for a in range(20, 390, 9)]
        draai(200, T - 4, .4, [(26, 0), (19, 30), (.1, 30)], m, 8); draai(200, T - 34, .4, half(20, 13), surf('cloth', '#6a5230')); h = surf('wood', '#4a3220')
        for i in range(4): a = .5 + i * math.pi / 2; c, z_ = math.cos(a), math.sin(a); buis([(200, T - 32, -.2), (200 + 40 * c, T - 32 - 40 * z_, -.2)], .9, h); vlak([(200 + r_ * c - e_ * z_, T - 32 - r_ * z_ - e_ * c) for r_, e_ in ((9, 0), (39, 0), (39, 9), (9, 9))], -.21, surf('cloth', '#e6dcc4'), .02)
    elif k == 'station':
        for i in range(22): t0, t1 = math.pi * i / 22, math.pi * (i + 1) / 22; vlak([(200 - 150 * math.cos(t0), T - 34 * math.sin(t0)), (200 - 150 * math.cos(t1), T - 34 * math.sin(t1)), (200 - 150 * math.cos(t1), T), (200 - 150 * math.cos(t0), T)], .5, glow('#ffe6b4', .45), .03)
        for z in (0., .4): buis([(200 - 152 * math.cos(i * math.pi / 30), T - 36 * math.sin(i * math.pi / 30), z) for i in range(31)], 2., zuil)
        [buis([(200 - 150 * math.cos(t), T, .1), (200 - 150 * math.cos(t), T - 34 * math.sin(t), .1)], .9, zuil) for t in [i * math.pi / 12 for i in range(1, 12)]]; doos(188, 212, T - 26, T - 2, -.1, .1, goud, .04); bol(200, T - 14, -.04, 9, glow('#fff6e0', 1.4)); buis([(200, T - 20, -.32), (200, T - 14, -.32), (205, T - 12, -.32)], .8, ijzer)
    elif k == 'vuurtoren':
        a = 330; [draai(a, T - i * 9, .8, [(17 - i * 1.6, 0), (15.4 - i * 1.6, 9)], surf('enamel', '#a5372c' if i % 2 else '#f2ece0')) for i in range(4)]; draai(a, T - 36, .8, [(14, 0), (14, 2), (8, 2), (8, 10), (.1, 10)], ijzer); draai(a, T - 38, .8, [(7.6, 0), (7.6, 8)], glow('#ffe6a0', 9.)); draai(a, T - 46, .8, half(10, 8), surf('enamel', '#a5372c')); [buis([(q, T), (q, T - 8)], .6, wit) for q in range(14, 306, 12)]; [buis([(L, T - h), (308, T - h)], .7, wit) for h in (4, 8)]; [draai(q, T - 4, -.1, [(5.5, -1), (5.5, 1)], surf('enamel', '#e07a2a')) for q in (60, 200)]
    elif k == 'theater':
        for i in range(20): t0, t1 = math.pi * i / 20, math.pi * (i + 1) / 20; vlak([(200 - 92 * math.cos(t0), T - 36 * math.sin(t0)), (200 - 92 * math.cos(t1), T - 36 * math.sin(t1)), (200 - 92 * math.cos(t1), T), (200 - 92 * math.cos(t0), T)], .1, dak, .4)
        buis([(200 - 93 * math.cos(i * math.pi / 30), T - 37 * math.sin(i * math.pi / 30)) for i in range(31)], 2, goud); [bol(200 - 85 * math.cos(i * math.pi / 22), T - 30 * math.sin(i * math.pi / 22), .02, 1.8, glow('#ffe2a0', 9.)) for i in range(1, 22)]; [bol(q, T - 3, -.14, 1.8, glow('#ffe2a0', 9.)) for q in range(16, 390, 11)]; [draai(a, T, .4, [(7, 0), (4, 4), (4, 16), (8, 20), (.1, 24)], goud) for a in (30, 370)]
        for d, h in ((-14, 1), (14, -1)): bol(200 + d, T - 15, .0, 8.5, wit if h > 0 else goud); buis([(200 + d - 4, T - 12 + 1.5 * h, -.27), (200 + d, T - 12 - 1.5 * -h * 1, -.29), (200 + d + 4, T - 12 + 1.5 * h, -.27)], .7, ijzer); [bol(200 + d + e, T - 18, -.24, 1.3, ijzer) for e in (-3, 3)]
    elif k in ('kantelen', 'spook'):
        [doos(q, q + 11, T - 9, T, 0, .4, m if k == 'kantelen' else zuil) for q in range(44, 350, 19)]
        for a in (26, 374): draai(a, V0 if n > 1 else T + 30, .2, [(17, 0), (17, V0 - T + 12 if n > 1 else 42), (20, V0 - T + 14 if n > 1 else 44), (20, V0 - T + 22 if n > 1 else 52), (.1, V0 - T + 22 if n > 1 else 52)], m, 16) if 0 else draai(a, T, .5, [(17, 0), (17, 12), (20, 14), (20, 20), (.1, 20)], m, 16); draai(a, T - 20, .5, [(21, 0), (.3, 26)], surf('enamel', '#5a2a2a' if k == 'kantelen' else '#2a2440'), 16); doos(a - 2.5, a + 2.5, T - 12, T - 4, -.32, -.22, glow('#ffb45a', 4.), 0); k == 'kantelen' and vlag(a, T - 44, 12, '#a5262c')
        if k == 'spook': fronton(44, 34, surf('brick', '#574680', None, 'xz'), zuil); [bol(200 + e, T - 13, -.02, 3.4, glow('#ff9a3d', 7.)) for e in (-9, 9)]; vlak([(188, T - 7), (212, T - 7), (208, T - 3), (204, T - 6), (200, T - 3), (196, T - 6), (192, T - 3)], -.06, glow('#ff9a3d', 6.), .04); [vlak([(a, T - 26), (a + 7, T - 31), (a + 14, T - 25), (a + 9, T - 27), (a + 7, T - 24), (a + 5, T - 27)], .2, ijzer, .02) for a in (90, 292)]
        elif k == 'kantelen': [buis([(a, T + 12, -.2), (a, T + 6, -.3)], 1., ijzer) or bol(a, T + 4, -.3, 2.6, glow('#ff9a3d', 9.)) for a in (89, 163, 237, 311)]
    elif k == 'sterren':
        draai(200, T, 1.2, [(38, 0), (38, 8)], zuil); draai(200, T - 8, 1.2, half(38, 34), surf('steel', '#c4cbd8')); vlak([(196, T - 41), (206, T - 41), (210, T - 12), (194, T - 12)], .1, glow('#1d2b4a', .5), .06); buis([(202, T - 20, .3), (214, T - 42, -.3)], 4., goud)
        for i in range(16): a, b = rnd.choice((rnd.uniform(16, 150), rnd.uniform(250, 384))), T - rnd.uniform(3, 14); buis([(a, T, .3), (a, b, .3)], .3, ijzer); bol(a, b, .3, rnd.uniform(1.2, 2.2), glow('#dfeaff', 8.))
    elif k == 'toren':
        for i, (q, h) in enumerate(((70, 14), (46, 26), (22, 38))): doos(200 - q, 200 + q, T - h, T, .3 - i * .05, 1.6, surf('gloss', '#1c2430')); doos(200 - q - 1, 200 + q + 1, T - h - 1.4, T - h, .22 - i * .05, 1.7, goud); [doos(200 + e, 200 + e + .9, T - h, T, .2 - i * .05, .3, goud, 0) for e in range(-q, q, 8)]
        buis([(200, T - 38, 1.), (200, T - 54, 1.)], .9, goud); bol(200, T - 54, 1., 2.2, glow('#ff5a4a', 9.))
        for a in (64, 336): draai(a, T, 1., [(24, 0), (24, 2), (.1, 2)], surf('enamel', '#3a4048')); buis([(a - 6, T - 3, .4), (a - 6, T - 8, .4)], .9, wit)
    elif k == 'haven':
        for a, b, h, c in ((24, 88, 0, '#b04f22'), (92, 156, 0, '#226684'), (52, 116, 15, '#8a7a2a'), (268, 332, 0, '#3f7a52')): doos(a, b, T - h - 15, T - h, .4, 1.6, surf('metal', c, None, 'xz'))
        y_ = surf('enamel', '#e0b020'); [buis([(q, T, .6), (q, T - 44, .6)], 1.4, y_) for q in (344, 354)]; [buis([(344, T - i * 9, .55), (354, T - i * 9 - 9, .55)], .7, y_) for i in range(5)]; [buis([(376, T - 44 - e, .6), (190, T - 44 - e, .6)], 1.2, y_) for e in (0, 7)]; [buis([(376 - i * 10, T - 44 - (i % 2) * 7, .55), (366 - i * 10, T - 44 - ((i + 1) % 2) * 7, .55)], .6, y_) for i in range(18)]; buis([(216, T - 44, .6), (216, T - 26, .6)], .5, ijzer); doos(200, 232, T - 26, T - 15, .4, 1., surf('metal', '#a5432a', None, 'xz')); doos(362, 376, T - 42, T - 32, .4, .9, ijzer)
    elif k == 'mansarde':
        dk = surf('steel', O['dak']); vlak([(L, T), (R, T), (R - 12, T - 26), (L + 12, T - 26)], .05, dk, 1.8); doos(L + 10, R - 10, T - 29, T - 26, 0, 1.9, goud)
        for a in (52, 126, 200, 274, 348): doos(a - 9, a + 9, T - 18, T, -.06, .5, wit); draai(a, T - 18, .2, half(11, 6), dk); doos(a - 6, a + 6, T - 16, T - 2, -.09, -.04, zwart, 0); [doos(a - 6, a + 6, T - 15.5 + i * 2.8, T - 14.1 + i * 2.8, -.13, -.07, staal, 0) for i in range(5)]  # ventilatieroosters
        [doos(a - 6, a + 6, T - 42, T - 28, .6, 1.2, m) or [draai(a + e, T - 42, .9, [(1.6, 0), (1.6, 5), (.1, 5)], surf('plaster', '#b5653c')) for e in (-3, 3)] for a in (90, 312)]; buis([(200 + e * 9, T - 29, .7) for e in (-1,)] + [(200 - 3, T - 44, .7), (200, T - 58, .7)], .9, ijzer); buis([(209, T - 29, .7), (203, T - 44, .7), (200, T - 58, .7)], .9, ijzer); buis([(194, T - 38, .7), (206, T - 38, .7)], .8, ijzer); buis([(196, T - 46, .7), (204, T - 46, .7)], .8, ijzer)
    elif k == 'pagode':
        dk = surf('enamel', O['dak'])
        def dakje(b, w, h, hoog): vlak([(200 - w - 9, b - 7), (200 - w, b), (200 + w, b), (200 + w + 9, b - 7), (200 + w - 12, b - h * .45), (200 + w * .72, b - h), (200 - w * .72, b - h), (200 - w + 12, b - h * .45)], -.35 if hoog else -.32, dk, .9); buis([(200 - w - 9, b - 7, -.37), (200 - w, b, -.37), (200 + w, b, -.37), (200 + w + 9, b - 7, -.37)], .9, goud); [draai(200 + e * (w + 6), b + 7, -.36, [(1, 9), (3.4, 7), (4, 3.5), (3, 0), (.1, 0)], glow('#ff6a3a', 4.)) for e in (-1, 1)]
        dakje(T + 5, 196, 18, 1); doos(130, 270, T - 26, T - 8, .3, 1.4, zuil); doos(138, 262, T - 24, T - 12, .26, .3, glow('#ffd8a0', 1.5), 0); [doos(q - .8, q + .8, T - 25, T - 10, .22, .3, zuil, 0) for q in range(138, 264, 12)]; dakje(T - 24, 84, 18, 1); draai(200, T - 41, .1, [(3, 0), (2, 4), (3, 6), (1, 10), (.1, 17)], goud)
        [buis([(L, V0 - f * VH + 8, -.2), (R, V0 - f * VH + 8, -.2)], .8, glow('#ff3d96' if f % 2 else '#2fd0ea', 9.)) for f in range(n)]
    elif k == 'cairo':
        [vlak([(q, T), (q + 12, T), (q + 12, T - 4), (q + 9, T - 4), (q + 9, T - 8), (q + 3, T - 8), (q + 3, T - 4), (q, T - 4)], .0, m, .3) for q in range(12, 380, 14) if abs(q - 194) > 36]
        draai(200, T, 1., [(30, 0), (30, 8)], m); [doos(200 + 26 * math.cos(t) - 2, 200 + 26 * math.cos(t) + 2, T - 6.5, T - 1.5, 1. - 30 * s * .011 * math.sin(t) - .04, 1.1 - 30 * s * .011 * math.sin(t), glow('#ffc878', 3.), 0) for t in (.7, 1.13, 1.57, 2., 2.44)]; draai(200, T - 8, 1., [(29 * math.cos(i * .157) ** .8, 34 * math.sin(i * .157)) for i in range(11)], dak); [buis([(200 + 29 * math.cos(t), T - 8, 1. - 29 * s * .011 * math.sin(t)), (200 + 21 * math.cos(t), T - 33, 1. - 21 * s * .011 * math.sin(t)), (200, T - 42, 1.)], .5, goud) for t in (.5, 1., 1.57, 2.1, 2.6)]; buis([(200, T - 42, 1.), (200, T - 50, 1.)], .8, goud); bol(200, T - 52, 1., 3, goud)
        for a in (34, 366): draai(a, T, .8, [(10, 0), (9, 18), (12, 20), (12, 23), (7, 23), (6, 34), (.1, 34)], m, 8); draai(a, T - 34, .8, ui(7, 13), dak)
        [doos(X0 - 5 + i * 9.5, X0 + 2 + i * 9.5, V0 - f * VH + 1.2, V0 - f * VH + 5, -.19, -.16, goud if i % 2 else surf('china', '#e8f0e6'), 0) for f in range(n) for i in range(41)]
    elif k == 'watertoren':
        h = surf('wood', O['dak'], None, 'yz')
        for a, q in ((90, 1.), (322, .8)): [buis([(a + e * 12 * q, T, .8 + d), (a + e * 10 * q, T - 18 * q, .8 + d)], 1., ijzer) for e in (-1, 1) for d in (-.25, .25)]; buis([(a - 11 * q, T - 3, .5), (a + 11 * q, T - 17 * q, .5)], .6, ijzer); draai(a, T - 18 * q, .8, [(15 * q, 0), (14 * q, 21 * q)], h); [draai(a, T - 18 * q - e * q, .8, [(15 * q, 0), (15 * q, 1)], ijzer) for e in (3, 10, 17)]; draai(a, T - 39 * q, .8, [(17 * q, 0), (.2, 11 * q)], surf('steel', '#5a5f66'))
        doos(160, 240, T - 20, T - 4, .1, .2, ijzer); [bol(q, h_, .06, 1.4, glow('#ffd24a', 9.)) for q in range(163, 240, 7) for h_ in (T - 18, T - 6)]; doos(172, 228, T - 15, T - 9, .05, .1, glow('#ff5a4a', 6.), 0); [buis([(q, T, .3), (q, T - 20, .3)], .8, ijzer) for q in (166, 234)]
    elif k == 'klok':
        [doos(q, q + 7, T - 7, T, 0, .3, zuil) for q in range(14, 380, 13) if abs(q - 196) > 30]
        doos(182, 218, T - 34, T, .1, 1.2, m, 0); [doos(200 + e - 2.4, 200 + e + 2.4, T - 38, T, .02, .3, zuil) for e in (-18, 18)]; doos(178, 222, T - 37, T - 34, 0, 1.3, band); bol(200, T - 19, .25, 13, glow('#fff4d8', 1.5)); doos(186, 214, T - 33, T - 5, .12, .16, goud); buis([(200, T - 28, -.12), (200, T - 19, -.12), (206, T - 16, -.12)], .9, ijzer); draai(200, T - 37, .6, [(24, 0), (10, 10), (8, 14), (.3, 26)], dak, 4); [draai(a, T, .4, [(6, 0), (6, 14), (8, 14), (.3, 32)], dak, 8) for a in (22, 378)]; [draai(a, T, .4, [(5, 0), (5, 8), (6, 8), (.3, 18)], dak, 8) for a in (120, 280)]
    elif k == 'tvtoren':
        [doos(q, q + 28, T - 13, T, 0, .2, surf('concrete', c, None, 'xz')) for q, c in ((14, '#a7a5a0'), (44, '#c9443a'), (74, '#a7a5a0'), (104, '#3a7aa5'), (240, '#e2b31c'), (270, '#a7a5a0'), (300, '#3f9a6a'), (330, '#a7a5a0'), (358, '#8a4a9a'))]
        [buis([(q + 6 * math.sin(t * 1.3 + q), T - 3 - 1.1 * t, -.04) for t in range(8)], .9, surf('enamel', c)) for q, c in ((28, '#e2553a'), (58, '#f2ece0'), (88, '#3a9ad0'), (118, '#f2c230'), (254, '#23262b'), (284, '#e2553a'), (314, '#f2ece0'), (344, '#8a4a9a'))]
        w_ = surf('concrete', '#c4c6c6'); draai(190, T, 1., [(7, 0), (3.4, 32), (3, 34)], w_); bol(190, T - 38, 1., 9, surf('steel', '#d0d6dc')); draai(190, T - 37, 1., [(9.3, -1), (9.3, 1)], glow('#ffe0a0', 5.)); [buis([(190, T - 46 - i * 6, 1.), (190, T - 52 - i * 6, 1.)], 1. - i * .25, surf('enamel', '#c9443a' if i % 2 == 0 else '#f2ece0')) for i in range(3)]
        [buis([(L, V0 - f * VH + 9, -.1), (R, V0 - f * VH + 9, -.1)], 1.4, surf('gold', '#a5623a')) for f in range(n)]
    elif k == 'venetie':
        for i in range(16): c = 23 + i * 23.6; vlak([(c - 8, T), (c - 8, T - 5), (c - 4, T - 8), (c, T - 15), (c + 4, T - 8), (c + 8, T - 5), (c + 8, T)], 0, wit, .15)
        for a, r in ((110, 16), (200, 25), (290, 16)): draai(a, T, 1.4, [(r, 0), (r, 10)], wit); draai(a, T - 10, 1.4, half(r * 1.05, r), surf('steel', O['dak'])); draai(a, T - 9 - r, 1.4, [(3, 0), (3, 4), (.1, 10)], goud)
        doos(346, 366, T - 40, T, .5, 1.3, m, 0); doos(343, 369, T - 43, T - 40, .44, 1.36, wit); [doos(q, q + 3, T - 38, T - 28, .46, .52, glow('#ffce84', 2.), 0) for q in (349, 354.500, 360)]; draai(356, T - 43, .9, [(13, 0), (.3, 17)], surf('metal', '#4f8a7a'), 4)
    elif k == 'minaret':
        for a in (28, 372): draai(a, T, .7, [(8, 0), (7, 24), (11, 27), (11, 30), (6, 30), (5.4, 42), (.1, 42)], wit); draai(a, T - 42, .7, [(7.4, 0), (.3, 17)], surf('steel', O['dak'])); draai(a, T - 27, .7, [(11.4, 0), (11.4, 1.4)], glow('#ffce84', 5.))
        for a, r in ((108, 18), (200, 32), (292, 18)): draai(a, T, 1.3, [(r, 0), (r, 6)], m); draai(a, T - 6, 1.3, half(r, r * .82), surf('steel', O['dak'])); buis([(a, T - 5 - r * .82, 1.3), (a, T - 13 - r * .82, 1.3)], .7, goud); bol(a, T - 14 - r * .82, 1.3, 1.8, goud)
        t_ = [surf('china', c) for c in ('#2f6f9a', '#ecdcb8', '#c23a3a')]; [doos(X0 - 5 + i * 9.5, X0 + 2 + i * 9.5, V0 - f * VH + 1.2, V0 - f * VH + 5, -.19, -.16, t_[i % 3], 0) for f in range(n) for i in range(41)]; lichtjes((36, T - 26), (168, T - 18), 8); lichtjes((232, T - 18), (364, T - 26), 8)
    elif k == 'uien':
        for a, r in ((44, 12), (118, 14), (200, 24), (282, 14), (356, 12)): draai(a, T, .9, [(r, 0), (r, 7), (r * 1.2, 8), (r * 1.2, 10), (.1, 10)], surf('plaster', '#c23a6a')); draai(a, T - 10, .9, ui(r, r * 1.6), goud); buis([(a, T - 10 - r * 1.55, .9), (a, T - 18 - r * 1.55, .9)], .7, goud)
        c_ = ('#ff9a3d', '#ffd24a', '#ff5a8a'); [[bol(X0 + i * PW + 8 + j * 7.25, V0 - f * VH + 8 + 4 * math.sin(j / 8 * math.pi), -.2, 2.2, surf('enamel', c_[j % 3])) for j in range(9)] for f in range(n) for i in range(VAK)]
    elif k == 'zeilen':
        for a, w, h, d in ((130, 40, 40, 1.4), (166, 36, 48, 1.1), (206, 34, 40, .8), (250, 30, 30, .6), (286, 22, 20, .4)): vlak([(a - w * .35, T)] + [(a - w * .35 + w * 1.25 * (i / 12), T - h * math.sin(i / 12 * math.pi * .5) ** .8) for i in range(1, 13)] + [(a + w * .9 - w * .5 * ((12 - i) / 12) ** 1.6 + 0, T - h * (12 - i) / 12) for i in range(1, 13)], d, surf('china', O['dak']), .1)
        p_ = [surf('enamel', c) for c in ('#e2553a', '#f2c230', '#2f9ac0')]; [vlak([(a, T), (a + 5, T - 5), (a + 6, T - 22), (a + 3, T - 30), (a, T - 22), (a - 1 + 1, T - 5)], .1, p_[i % 3], .05) for i, a in enumerate((30, 42, 54, 340, 352, 364))]
    elif k == 'rio':
        c_ = ['#2f9a5c', '#f2c230', '#c23f5a', '#2f8fc0', '#e08a2a']; [doos(18 + i * 73, 18 + i * 73 + 71, T - (13, 21, 30, 21, 13)[i], T, .1, 1., surf('plaster', c)) or doos(16 + i * 73, 20 + i * 73 + 71, T - (13, 21, 30, 21, 13)[i] - 2, T - (13, 21, 30, 21, 13)[i], .05, 1.1, wit) for i, c in enumerate(c_)]
        [doos(c + e - 5, c + e + 5, T - 11, T - 3, .06, .12, glow(O['licht'], 1.6), 0) for c in (54, 127, 200, 273, 346) for e in (-16, 16)]
        for f in range(n + 1): b = V0 - f * VH + 7.5; [vlak([(q, b), (q + 8, b), (q + 4, b + 7)], -.2, surf('cloth', c_[i % 5]), .01) for i, q in enumerate(range(12, 384, 9))] if f else None
        [buis([(200 + 10 * math.cos(t), T - 42 - 10 * math.sin(t), .5), (200 + 15 * math.cos(t), T - 42 - 15 * math.sin(t), .5)], 1., goud) for t in [i * math.pi / 6 for i in range(12)]]; draai(200, T - 42, .5, [(.1, 0)], goud); bol(200, T - 42, .5, 8, surf('enamel', '#ffca3a'))
    elif k == 'casino':
        r_ = ('#ff3f7a', '#ffca3a'); [buis([(200 + 34 * math.cos(a_), T - 22 - 24 * math.sin(a_), -.05) for a_ in [math.pi / 2 + i * math.pi * 2 / 5 * 2 for i in range(6)]], 1.4, glow('#ffca3a', 12.))]; doos(118, 282, T - 9, T, .1, .4, surf('gloss', '#8a1230')); [bol(q, T - 4.5, .05, 1.9, glow(r_[i % 2], 9.)) for i, q in enumerate(range(122, 282, 8))]; [buis([(a, T, .3), (a, T - 42, .3)], 1.8, glow('#ff3f7a', 10.)) for a in (100, 300)]
        for a in (52, 348): doos(a - 18, a + 18, T - 24, T - 2, .2, .8, surf('gloss', '#4a1230')); [doos(a - 15 + i * 10.500, a - 6 + i * 10.500, T - 20, T - 6, .14, .2, glow('#fff0d0', 1.4), 0) or bol(a - 10.500 + i * 10.500, T - 13, .12, 3., glow('#ff4a4a', 4.)) for i in range(3)]; buis([(a - 19, T - 25, .1), (a + 19, T - 25, .1), (a + 19, T - 1, .1), (a - 19, T - 1, .1), (a - 19, T - 25, .1)], .8, glow('#ffca3a', 9.))
        [bol(q, V0 - f * VH + 3, -.2, 1.5, glow(r_[(i + f) % 2], 8.)) for f in range(n + 1) for i, q in enumerate(range(12, 390, 9))]
    elif k == 'saloon':
        h = surf('planks', '#9c6235', None, 'xz'); vlak([(110, T), (290, T), (290, T - 18), (262, T - 18), (250, T - 30), (226, T - 30), (200, T - 40), (174, T - 30), (150, T - 30), (138, T - 18), (110, T - 18)], .1, h, .3); buis([(110, T - 19, .08), (138, T - 19, .08), (150, T - 31, .08), (174, T - 31, .08), (200, T - 41, .08), (226, T - 31, .08), (250, T - 31, .08), (262, T - 19, .08), (290, T - 19, .08)], 1.6, zuil); draai(200, T - 16, .02, [(9, -1), (9, 1)], goud); buis([(200 + 11 * math.cos(math.pi / 2 + i * math.pi * .8), T - 17 - 11 * math.sin(math.pi / 2 + i * math.pi * .8), -.02) for i in range(6)], 1.1, goud)
        [draai(a, T, .5, [(9, 0), (11, 6), (11, 12), (9, 18), (.1, 18)], surf('wood', '#8a5a30')) for a in (36, 58, 346)]; draai(368, T, .5, [(9, 0), (11, 6), (11, 12), (9, 18), (.1, 18)], surf('wood', '#8a5a30')); [buis([(X0 + i * PW + 5, V0 - f * VH - 6, -.05), (X0 + i * PW + 11, V0 - f * VH - 6, -.05)], .1, zuil) for f in range(n) for i in range(VAK)]; [buis([(L, V0 - f * VH + 2.6 + e, -.2), (R, V0 - f * VH + 2.6 + e, -.2)], .5, surf('wood', '#d9a86a')) for f in range(n) for e in (0,)]
    elif k == 'riet':
        r_ = surf('cloth', O['dak']); vlak([(L - 6, T + 4), (R + 6, T + 4), (R - 60, T - 34), (L + 60, T - 34)], -.2, r_, 1.8); [buis([(a, T + 5 + rnd.uniform(0, 5), -.24), (200 + (a - 200) * .7, T - 33, -.22)], .8, surf('cloth', rnd.choice(('#a8904c', '#8f7a3c', '#c2aa62')))) for a in range(4, 398, 5)]; buis([(L + 56, T - 35, 0), (R - 56, T - 35, 0)], 2.4, surf('wood', '#6b4f25'))
        for f in range(n):
            for q in (30, 112, 236, 330): b = V0 - f * VH + 6; buis([(q + 3 * math.sin(t), b + t * 3.2, -.2) for t in range(5)], .7, surf('leaf', '#3f7a35')); [bol(q + 3 * math.sin(t) + 2, b + t * 3.2, -.22, 2.4, surf('leaf', rnd.choice(('#4f8a3a', '#3f7a35')))) for t in range(5)]
    elif k == 'snoep':
        [bol(q, T - 1, .1, 9, surf('china', '#fff6fa')) for q in range(14, 392, 13)]; [bol(q + rnd.uniform(-3, 3), T - 9, -.08, 2., surf('enamel', rnd.choice(('#ff5a8a', '#5ac8f0', '#ffd24a', '#8cdf7a')))) for q in range(14, 392, 10)]
        draai(200, T - 6, .7, [(24, 0), (30, 6), (31, 12), (26, 18), (20, 22), (21, 26), (14, 32), (8, 38), (.2, 44)], surf('china', '#ffc4dc')); bol(200, T - 52, .7, 6, surf('enamel', '#d93a4c'))
        for a in (52, 348): buis([(a, T, .5), (a, T - 18, .5)], 1.4, wit); draai(a, T - 28, .5, [(.1, 0)], wit); [buis([(a + r_ * math.cos(t * .45), T - 28 - r_ * math.sin(t * .45), .45) for t in range(15)], 1.7, surf('enamel', '#d93a6c' if i % 2 else '#fff2f7')) for i, r_ in enumerate((2, 5, 8, 11))]
        [doos(X0 + i * PW - 3.8, X0 + i * PW + 3.8, V0 - f * VH - 6 - j * 9, V0 - f * VH - 2 - j * 9, -.11, .2, surf('enamel', '#e0486a'), 0) for f in range(n) for i in range(VAK + 1) for j in range(4)]
    elif k == 'schelp':
        for i in range(11): a_ = math.pi * (i + .5) / 11; buis([(200, T - 1, .3), (200 + 44 * math.cos(a_), T - 40 * math.sin(a_), .1)], 6.5, surf('china', '#f2b0a8' if i % 2 else '#f8dcd0'))
        bol(200, T - 8, -.1, 7, surf('china', '#f4f0ff')); c_ = ('#e07a6a', '#e8a040', '#c06ab0')
        for a, c in zip((34, 84, 318, 366), ('#e07a6a', '#c06ab0', '#e8a040', '#e07a6a')): [buis([(a, T, .5), (a + e * .5, T - 14, .5), (a + e, T - 26 + abs(e) * .5, .5)], 1.8, surf('enamel', c)) for e in (-13, -4, 6, 14)]
        [bol(rnd.uniform(20, 380), T - rnd.uniform(14, 44), .2, rnd.uniform(1.4, 3), surf('glass', '#bfefff', a=.5)) for i in range(16)]
    elif k == 'sneeuw':
        vlak([(L - 4, T + 2), (R + 4, T + 2), (R - 50, T - 30), (L + 50, T - 30)], -.1, surf('planks', O['dak'], None, 'xz'), 1.8); sn = surf('plaster', '#f4f8ff'); vlak([(L - 5, T + 1), (R + 5, T + 1), (R - 48, T - 33), (L + 48, T - 33)], -.13, sn, .06); [bol(q, T + 2, -.12, rnd.uniform(4, 6.5), sn) for q in range(8, 394, 8)]
        doos(296, 316, T - 42, T - 10, .3, .9, m); doos(293, 319, T - 45, T - 41, .2, 1., sn); [lichtjes((X0 + i * PW, V0 - f * VH + 7), (X0 + i * PW + PW, V0 - f * VH + 7), 4, ('#ff5a4a', '#ffd24a', '#5aff8a', '#5ab8ff'), 9) for f in range(n + 1) for i in range(VAK) if f]
        buis([(200 + 11 * math.cos(math.pi / 2 + i * math.pi * .8), T - 40 - 11 * math.sin(math.pi / 2 + i * math.pi * .8), -.1) for i in range(6)], 1.3, glow('#ffe28a', 10.))
    elif k == 'neon':
        for i in range(5): h = (14, 26, 38, 26, 14)[i]; c = 52 + i * 74; doos(c - 28, c + 28, T - h, T, .3, 1.4, surf('gloss', '#1c1446')); buis([(c - 28, T, .25), (c - 28, T - h, .25), (c + 28, T - h, .25), (c + 28, T, .25)], 1.1, glow(('#ff2f92', '#33d8ff')[i % 2], 11.)); [doos(c + e - 3, c + e + 3, T - h + 4, T - h + 8, .24, .3, glow('#ffe08a', 2.), 0) for e in (-18, -6, 6, 18)]
        [buis([(X0 + i * PW, V0 - f * VH, -.14), (X0 + i * PW, V0 - f * VH - VH + 8, -.14)], .8, glow(('#ff2f92', '#33d8ff')[(i + f) % 2], 10.)) for f in range(n) for i in range(VAK + 1)]; [doos(L, R, V0 - f * VH + 2, V0 - f * VH + 4, -.2, -.16, glow('#33d8ff' if f % 2 else '#ff2f92', 8.), 0) for f in range(n + 1)]
    elif k == 'ruimte':
        draai(200, T, 1.2, [(44, 0), (44, 6)], zuil); draai(200, T - 6, 1.2, half(42, 32), surf('glass', '#a8e0ff', a=.35)); [bol(200 + e, T - 9, 1.1, 7, surf('leaf', '#4f9a5a')) for e in (-22, -8, 9, 23)]; [buis([(200 + 42 * math.cos(t), T - 6, 1.2 - 42 * s * .011 * math.sin(t)), (200 + 30 * math.cos(t), T - 29, 1.2 - 30 * s * .011 * math.sin(t)), (200, T - 38, 1.2)], .6, zuil) for t in (.3, .95, 1.57, 2.2, 2.85)]
        for a in (72, 328): buis([(a, T, .5), (a, T - 16, .5)], 1.2, zuil); draai(a, T - 18, .5, [(2, 0), (9, 4), (14, 10), (13, 10), (7, 5), (.1, 2)], wit); buis([(a, T - 18, .5), (a, T - 34, .5)], .5, zuil); bol(a, T - 34, .5, 2., glow('#ff6a5a', 9.))
        [doos(L, R, V0 - f * VH + 2, V0 - f * VH + 3.6, -.2, -.16, glow('#5cc8ff', 8.), 0) for f in range(n + 1)]
