# Verbouwingen: hoe een winkel groeit. fase 0 = zoals gekocht, 1 = opgeknapt met een zijvleugel, 2 = twee vleugels, 3 = het vlaggenschip.
# De steden en de thema's hebben elk vier beelden (naam + -n1, -n2, -n3); thuis zit de fase al in het beeld van het niveau zelf.
import math
THUIS = dict(steeg=0, winkelstraat=0, gracht=1, veilinghuis=1, warenhuis=1, paleis=2, molen=2, station=2, vuurtoren=2, theater=3, bibliotheek=3, bank=3, kasteel=3, sterrenwacht=3, wolkenkrabber=3)

def gevel(f, s, Z, g, m, woodx, stone, gold, aw, inside, dark):
    """Zijvleugels links en rechts van de voorgevel, in de steen en de kleuren van de winkel zelf."""
    box, tube, lathe, ball, area, surf = (g[k] for k in 'box tube lathe ball area surf'.split()); u = g['U']; ijzer = surf('steel', '#22262c'); glow = surf('glow', '#ffbe66', e=.9); D = Z + .12
    cl = [surf('cloth', aw), surf('cloth', '#e6dcc8')]; blad = surf('leaf', '#3f6b35')
    def vleugel(x0, x1, hoog):
        ty, a, b = (-62 if hoog else 72), x0 + 14, x1 - 14; c = (a + b) / 2
        for q in ((x0, a, ty, 288), (b, x1, ty, 288), (a, b, ty, 112), (a, b, 246, 288)): box(*q, D, D + .3, m, 0)
        # etalage met een plank, verlicht van binnen
        box(a - 2, b + 2, 108, 252, D + .5, D + .55, inside, 0); box(a - 2, b + 2, 246, 252, D, D + .5, surf('wood', s['wood'], None, 'xy'), 0); [box(q, q + 3, 108, 250, D + .1, D + .5, inside, 0) for q in (a - 3, b)]; box(a, b, 178, 181, D + .1, D + .45, woodx, .004)
        for q in ((a - 5, a, 107, 250), (b, b + 5, 107, 250), (a - 5, b + 5, 106, 113), (c - 1.5, c + 1.5, 112, 246)): box(*q, D - .06, D + .08, woodx, .01)
        box(a - 8, b + 8, 246, 253, D - .16, D + .08, stone, .012); box(x0, x1, 284, 289, D - .12, D, stone, .012); area(c * 1., 116, D + .4, .9, .4, 16, (1, .83, .58), (c, 240, D + .4))
        n = 8
        for i in range(n):
            p, q = a - 6 + i * (b - a + 12) / n, a - 6 + (i + 1) * (b - a + 12) / n; P = lambda x, y, z: (x * u, z, -y * u); g['mesh']([P(p, 92, D - .05), P(q, 92, D - .05), P(q, 108, D - .42), P(p, 108, D - .42), P(q, 116, D - .43), P((p + q) / 2, 119, D - .43), P(p, 116, D - .43)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], cl[i % 2])
        rij = gold if f == 3 else stone
        if hoog:
            box(x0 - 3, x1 + 3, 66, 72, D - .12, D, rij, .01)
            for q in (a + 2, c + 8):
                box(q - 4, q + 38, -40, -35, D - .08, D, stone, .008); box(q - 6, q + 40, 34, 39, D - .13, D, stone, .008); box(q, q + 34, -35, 34, D - .012, D, glow, 0); [box(w, w + 2, -35, 34, D - .04, D, woodx, 0) for w in (q, q + 16, q + 32)]; box(q, q + 34, -2, 0, D - .04, D, woodx, 0)
                box(q - 2, q + 36, 28, 35, D - .24, D - .08, woodx, .01); [ball(q + 3 + i * 4, 27, D - .17, 3.6, blad if i % 2 else surf('leaf', '#c23a4a'), .9) for i in range(8)]
        box(x0 - 5, x1 + 5, ty - 8, ty, D - .2, D + .3, rij, .015)
        if not hoog:  # dakterras
            [box(q, q + 1.6, ty - 30, ty - 8, D, D + .02, ijzer, 0) for q in [x0 + 2 + i * (x1 - x0 - 6) / 11 for i in range(12)]]; box(x0, x1, ty - 32, ty - 29, D - .01, D + .03, ijzer, .004)
            for q in (x0 + 26, x1 - 26): box(q - 13, q + 13, ty - 22, ty - 8, D + .1, D + .3, woodx, .01); [ball(q - 10 + i * 4, ty - 26 - (i % 3) * 3, D + .2, 7, blad, 1.) for i in range(6)]
        else:
            q = c; tube([(q, ty - 8, D), (q, ty - 74, D)], 1.4, ijzer); ball(q, ty - 76, D, 3, gold); P = lambda x, y, z: (x * u, z, -y * u); g['mesh']([P(q + 1 + i * 7, ty - 72 + 3 * math.sin(i * .9) + d, D + .02 * math.sin(i)) for i in range(7) for d in (0, 26)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(6)], cl[0])
        for q in (x0 + 7, x1 - 7): tube([(q, 128, D), (q, 122, D - .16)], 1.2, gold); ball(q, 131, D - .16, 5.5, surf('glow', '#ffdf9c', e=8.)); area(q, 140, D - .2, .1, .1, 6, (1, .8, .52), (q, 250, D - .1)) if not dark else 0
    vleugel(-122, 18, f == 3)
    if f > 1: vleugel(384, 524, f == 3)
    # op de stoep
    if f > 1:
        for x in ((252, 372) if f == 2 else (30, 252, 372)): lathe(x, 292, Z - .5, [(.1, 0), (6, 0), (8, 14), (8.6, 14), (8.6, 17), (.1, 17)], surf('plaster', '#4a4a4e')); [ball(x, 292 - 23 - i * 11, Z - .5, 9.5 - i * 2.2, blad, 1.) for i in range(3)]
    if f > 2:
        box(276, 349, 287.4, 288.4, .2, Z, surf('cloth', '#8a1c2e'), 0); [box(q, q + 2, 287.2, 288.4, .2, Z, gold, 0) for q in (274, 349)]
        for x in (268, 357): lathe(x, 289, Z - .95, [(.1, 0), (5, 0), (5, 2), (1.4, 3), (1.4, 30), (.1, 30)], gold); ball(x, 257, Z - .95, 3.2, gold)
        for x, d in ((268, -1), (357, 1)): tube([(x, 262, Z - .95), (x + d * 6, 268, Z - .7), (x + d * 2, 262, Z - .42)], 1.6, surf('cloth', '#8a1c2e'))
        [ball(24 + i * 352 / 21, 23, Z - .17, 3, surf('glow', '#ffe2a0', e=9.)) for i in range(22)]

def zaal(f, s, zb, g, dark):
    """Plafond, vloer en deur: de muren en kasten blijven vrij, daar hangen en liggen de spullen."""
    box, tube, lathe, ball, area, surf, lampset, warm = (g[k] for k in 'box tube lathe ball area surf lampset warm'.split()); W, CE, FL, U = g['W'], g['CE'], g['FL'], g['U']; gold = surf('gold', '#d0a040')
    licht = surf('glow', '#ffe0a8' if s['warm'] >= 0 else '#cfeaff', e=6.)
    if not s.get('runner'): box(-17, 17, FL - .35, FL, .2, zb, gold, .004); box(-15.4, 15.4, FL - .45, FL, .2, zb, surf('cloth', {1: '#2f5a6e', 2: '#5a2a5e', 3: '#8a1c2e'}[f]), .004)
    elif f > 1: [box(q - 1.2, q + 1.2, FL - .5, FL, .2, zb, gold, .004) for q in (-18.5, 18.5)]
    for sd in (-1, 1):
        box(sd * (W - 6), sd * W, CE + 4, CE + 5.5, .2, zb, gold, .01); box(sd * (W - 5.6), sd * (W - 4), CE + 2.4, CE + 4, .2, zb, licht, 0)  # lichtlijst langs het plafond
        if f > 1: [box(sd * q, sd * (q + 1), FL - .12, FL, .2, zb - .3, gold, 0) for q in (26, 36)]
    if f > 1:
        [box(q - .9, q + .9, CE, CE + 2.6, .2, zb, gold, .008) for q in (-46, -23, 23, 46)]; z = 1.
        while z < zb - .2: box(-W, W, CE, CE + 2.6, z, z + .09, gold, .008); z += .95
    if f == 2 and s['lamp'] in ('bulb', 'dome', 'spots', 'tubes'): [lampset(dict(s, lamp='globes'), a, CE, z, .8) for z in (4.4, 6.4, 8.6) if z < zb - .6 for a in (-34, 34)]
    if f == 3:
        [lampset(dict(s, lamp='chandelier', metal='#d9a93b'), 0, CE, z, 1.) for z in (3.7, 5.7, 8., 10.4) if z < zb - .6]; st = surf('marblew', '#e2dccf')
        for sd in (-1, 1): lathe(sd * 31, FL, zb - .22, [(5, 0), (5, 3), (3.6, 5), (3.2, 64), (5, 67), (5, 70)], st); ball(sd * 31, FL - 74, zb - .22, 4, gold)
        box(-37, 37, -24, -20, zb - .4, zb, gold, .015); tube([(27 * math.cos(math.pi * i / 16), -24 - 15 * math.sin(math.pi * i / 16), zb - .15) for i in range(17)], 1.5, gold); [tube([(0, -24, zb - .15), (25 * math.cos(a), -24 - 13 * math.sin(a), zb - .15)], .7, gold) for a in (.5, 1.05, 1.57, 2.1, 2.64)]

def parkeer(f, key, s, back, X, q, Z, g, m, fac, dark):
    """Achter de muur groeit een garage; de rijen zelf blijven vrij."""
    box, tube, lathe, ball, area, surf = (g[k] for k in 'box tube lathe ball area surf'.split()); ijzer = surf('steel', '#22262c'); gold = surf('gold', '#d0a040'); steen = surf('plaster', '#cfc5b0'); warm = surf('glow', '#ffd9a0', e=1.5); top = 80; B = back + .5
    # lichtsnoer over het terrein, aan palen bij de muur
    palen = [X(x, back) for x in (-40, 90, 210, 330, 450)]
    for p in palen: tube([(p, 330, back - .35), (p, top - 90, back - .35)], 4, ijzer if f < 3 else gold); ball(p, top - 94, back - .35, 8, gold)
    for a, b in zip(palen, palen[1:]):
        L = [(a + (b - a) * i / 10, top - 88 + 34 * (1 - (i / 5 - 1) ** 2), back - .35) for i in range(11)]; tube(L, 1, ijzer); [ball(p[0], p[1] + 7, p[2], 8, surf('glow', '#ffe2a0', e=9.)) for p in L[1:-1]]
    x0, x1 = X(-50, back), X(590, back)
    def laag(y0, y1, z):
        """Een verdieping: open vakken met licht en daarin een auto."""
        box(x0, x1, y0, y0 + 26, z, z + .4, m, 0); box(x0, x1, y0 - 8, y0, z - .12, z + .4, gold if f == 3 else steen, .015); box(x0 - 900, x1 + 900, y0, y1 + 200, z + 3., z + 3.1, surf('plaster', '#8a7a64'), 0); box(x0, x1 + 900, y0, y0 + 8, z, z + 3.1, surf('plaster', '#8a7a64'), 0); box(x0, x0 + 6, y0, y1, z, z + 3., m, 0); box(x0, x1, y1 - 34, y1, z, z + .3, m, 0); n = 7
        for i in range(n + 1): c = x0 + (x1 - x0) * i / n; box(c - 13, c + 13, y0, y1, z - .05, z + .4, m, .01)
        for i in range(n):
            a, b = x0 + (x1 - x0) * i / n + 13, x0 + (x1 - x0) * (i + 1) / n - 13; c = (a + b) / 2; box(a + 20, b - 20, y0 + 30, y0 + 34, z + 1.2, z + 1.3, warm, 0); area(c, y0 + 34, z + 1., 1.2, .8, 60, (1, .85, .62), (c, y1, z + 1.4))
            k = surf('enamel', ('#a5332a', '#2b5a7a', '#d9ae1c', '#e6dcc8', '#2f6b4a')[(i * 3 + len(key)) % 5]); gl = surf('gem', '#1a2a34'); w = min(62, (b - a) * .4); box(c - w, c + w, y1 - 66, y1 - 36, z + .7, z + 1.6, k, .06); box(c - w * .62, c + w * .62, y1 - 94, y1 - 64, z + .8, z + 1.5, gl, .06); box(c - w * .66, c + w * .66, y1 - 97, y1 - 92, z + .78, z + 1.52, k, .03); [ball(c + e * w * .8, y1 - 54, z + .68, 5, surf('glow', '#fff0c0', e=6.)) for e in (-1, 1)]
    if f > 1: laag(top - 130, top + 10, B)
    if f > 2: laag(top - 280, top - 130, B + .05)
    if f > 1:  # het bord met de P
        t = top - (130 if f == 2 else 280); c = X(200, back); r = 46; box(c - r, c + r, t - 104, t - 12, B - .1, B + .05, surf('enamel', '#1f4f9a'), .04); box(c - r - 5, c + r + 5, t - 109, t - 7, B - .06, B + .1, gold, .03); w = surf('glow', '#ffffff', e=5.)
        tube([(c - 14, t - 26, B - .16), (c - 14, t - 90, B - .16), (c + 6, t - 90, B - .16), (c + 18, t - 82, B - .16), (c + 20, t - 72, B - .16), (c + 16, t - 61, B - .16), (c + 6, t - 56, B - .16), (c - 14, t - 56, B - .16)], 6, w)

VLOER = {1: ('concrete', '#5f6f7a'), 2: ('checker', '#d8d2c4', '#4a3a30'), 3: ('checker', '#efe9dc', '#23252b')}; REK = {1: '#2f5f86', 2: '#7a4a28', 3: '#1f2126'}
def opslag(f, Z, g):
    """Lambrisering, lichtlijsten boven elke plank en een belijning op de vloer; het rek en de kluis kleuren mee in views3d."""
    box, tube, ball, area, surf = (g[k] for k in 'box tube ball area surf'.split()); gold = surf('gold', '#d0a040'); gl = surf('glow', '#ffe6b4', e=7.)
    if f == 1: [box(-420, 820, 285.6, 286.2, z, z + .07, surf('enamel', '#d9ae1c'), 0) for z in (Z - .45, Z - .3)]
    if f > 1:
        lam = surf('wood', REK[f] if f == 2 else '#3a2a22', None, 'xz'); box(-420, 820, 170, 286, Z + .47, Z + .5, lam, 0); box(-420, 820, 165, 171, Z + .43, Z + .5, gold if f == 3 else lam, .008); [box(x, x + 3, 171, 286, Z + .45, Z + .5, gold if f == 3 else lam, .004) for x in range(-400, 800, 62)]
        for y in (32, 108, 188): box(20, 274, y, y + 2, Z + .03, Z + .06, gl, 0); area(147, y + 3, Z + .1, 2.4, .15, 13, (1, .87, .66), (147, y + 70, Z + .3))
    if f > 2:
        for y in (26, 102, 182, 262): box(14, 280, y - .5, y + 1, Z - .025, Z - .005, gold, 0); box(14, 280, y + 5, y + 6.5, Z - .025, Z - .005, gold, 0)
        [ball(x, 14, Z + .03, 5, gold) for x in (18, 276)]
