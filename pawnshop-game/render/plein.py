# De aankleding van de parkeerplaats: elk pand, elke stad en elk thema heeft eigen bomen, zitplekken en spullen.
import math, random
import meer
def kleed(key, s, back, X, q, Z, g):
    """Zet spullen neer. X(sx, z) = plek op het scherm naar tekeneenheden, q(sy) = diepte van een punt op de grond."""
    box, tube, lathe, ball, area, surf, warm = (g[k] for k in 'box tube lathe ball area surf warm'.split()); u = g['U']; r = random.Random(7); Y = 330
    ijzer = surf('steel', '#22262c'); steen = surf('plaster', '#cfc5b0')
    glow = lambda c, e=6.: surf('glow', c, e=e)
    def licht(x, y, z, e, c): area(x, y, z, .3, .3, e, c, (x, Y, z - .4))
    def kroon(x, y, z, w, h, c, n=420, kl=(7, 13), k=1.):
        for i in range(n):
            a, b, v = r.random() * 6.283, r.uniform(-1, 1), r.uniform(.45, 1.); d = math.sqrt(1 - b * b) * v; ball(x + w * k * d * math.cos(a), y - h * k * b * v, z + w * k * d * math.sin(a) * u, r.uniform(*kl) * k, surf('leaf', r.choice(c)), .8)
    GROEN = ('#3f6b35', '#48743a', '#557f42', '#345c2e')
    def boom(x, z, k, c=GROEN, w=78, h=72, bast='#5b4632', n=420):
        b = surf('wood', bast, None, 'yz', h=0); lathe(x, Y, z, [(30 * k, 0), (30 * k, 3), (27 * k, 5), (.1, 5)], surf('plaster', '#5a4a3a')); tube([(x, Y, z), (x + 3 * k, Y - 80 * k, z), (x, Y - 170 * k, z)], 7 * k, b)
        [tube([(x, Y - 130 * k, z), (x + dx * k, Y - 200 * k, z + dz * k)], 3.5 * k, b) for dx, dz in ((-45, .3), (48, -.2), (10, .5))]; kroon(x, Y - 232 * k, z, w, h, c, n, k=k)
    def kaal(x, z, k):
        b = surf('wood', '#2f2734', None, 'yz', h=0)
        def tak(p, a, l, d, n):
            e = (p[0] + math.cos(a) * l, p[1] - math.sin(a) * l, p[2] + r.uniform(-.1, .1)); tube([p, e], d, b)
            if n: [tak(e, a + t, l * .7, d * .6, n - 1) for t in (r.uniform(.3, .6), -r.uniform(.3, .7))]
        tak((x, Y, z), 1.6, 105 * k, 9 * k, 5)
    def palm(x, z, k):
        tube([(x, Y, z), (x + 14 * k, Y - 290 * k, z + .1)], 9 * k, surf('wood', '#8a6236')); t = (x + 14 * k, Y - 290 * k)
        [tube([(t[0], t[1], z + .1), (t[0] + 60 * k * math.cos(a), t[1] - (14 - 8 * abs(math.cos(a))) * k, z + .1 + .7 * k * math.sin(a)), (t[0] + 110 * k * math.cos(a), t[1] + 34 * k, z + .1 + 1.3 * k * math.sin(a))], 5 * k, surf('leaf', '#4f7a35')) for a in [i * .7 for i in range(9)]]
    def kegel(x, z, k, c, lagen=5, pot=None):
        if pot: lathe(x, Y, z, [(.1, 0), (22 * k, 0), (30 * k, 42 * k), (33 * k, 42 * k), (33 * k, 50 * k), (.1, 50 * k)], surf('plaster', pot))
        o = 46 * k if pot else 0; tube([(x, Y, z), (x, Y - o - 30 * k, z)], 6 * k, surf('wood', '#5b4632', None, 'yz', h=0)); [lathe(x, Y, z, [((62 - i * 10) * k, o + (22 + i * 36) * k), (.1, o + (82 + i * 36) * k)], surf('leaf', c), 18) for i in range(lagen)]
    def bol(x, z, k, pot): lathe(x, Y, z, [(.1, 0), (22 * k, 0), (30 * k, 42 * k), (33 * k, 42 * k), (33 * k, 50 * k), (.1, 50 * k)], surf('plaster', pot)); kroon(x, Y - 82 * k, z, 36, 36, GROEN, 200, (6, 10), k)
    def bank(x, z, k=1.15, hout='#8a5c34', poot=None):
        h, p = surf('wood', hout, None, 'xz'), poot or ijzer
        [box(x - 62 * k, x + 62 * k, Y - 40 * k, Y - 36 * k, z + a * k, z + (a + .1) * k, h, .008) for a in (-.4, -.27, -.14)]; [box(x - 62 * k, x + 62 * k, Y - (56 + 14 * i) * k, Y - (46 + 14 * i) * k, z + .02 * k, z + .06 * k, h, .008) for i in range(3)]
        for a in (-50, 50): tube([(x + a * k, Y, z - .36 * k), (x + a * k, Y - 36 * k, z - .36 * k), (x + a * k, Y - 36 * k, z), (x + a * k, Y - 88 * k, z + .08 * k)], 2.4 * k, p); tube([(x + a * k, Y, z + .06 * k), (x + a * k, Y - 40 * k, z)], 2.4 * k, p)
    def steenbank(x, z, m, k=1.15): box(x - 66 * k, x + 66 * k, Y - 44 * k, Y - 34 * k, z - .42, z, m, .015); [box(x + a - 9, x + a + 9, Y - 35 * k, Y, z - .36, z - .05, m, .01) for a in (-46 * k, 46 * k)]
    def bak(x0, x1, z, c, bloem=None, m='wood'):
        box(x0, x1, 290, 332, z - .39, z, surf(m, c, None, 'xz'), .02); [ball(r.uniform(x0 + 8, x1 - 8), 286 - r.uniform(0, 24), z - .2 + r.uniform(-.14, .1), r.uniform(11, 18), surf('leaf', r.choice(GROEN))) for i in range(24)]
        if bloem: [ball(r.uniform(x0 + 4, x1 - 4), 272 - r.uniform(0, 22), z - .34 + r.uniform(-.06, .1), 7, surf('enamel', r.choice(bloem))) for i in range(26)]
    def ton(x, z, k, c, m='enamel'): lathe(x, Y, z, [(.1, 0), (24 * k, 0), (28 * k, 22 * k), (28 * k, 48 * k), (24 * k, 70 * k), (.1, 70 * k)], surf(m, c)); [lathe(x, Y, z, [(29 * k, h * k), (29 * k, (h + 4) * k)], ijzer) for h in (18, 48)]
    def kist(x, z, k, y=0, c='#9a7040'): m = surf('wood', c, None, 'xz'); box(x - 34 * k, x + 34 * k, Y - y - 56 * k, Y - y, z - .34 * k, z + .34 * k, m, .02); [box(x - 36 * k, x + 36 * k, Y - y - h * k - 7 * k, Y - y - h * k, z - .37 * k, z - .33 * k, surf('wood', '#6e4c28', None, 'xz'), .01) for h in (2, 24, 47)]
    def paal(x, z, k, c, kap=None): lathe(x, Y, z, [(8 * k, 0), (8 * k, 6 * k), (5 * k, 8 * k), (4 * k, 46 * k), (6 * k, 50 * k), (.1, 56 * k)], surf('enamel', c)); kap and ball(x, Y - 58 * k, z, 7 * k, kap)
    def lantaarn(x, z, k, c='#1f3a30', l='#ffe2a4'):
        m = surf('enamel', c); lathe(x, Y, z, [(16 * k, 0), (16 * k, 12 * k), (8 * k, 20 * k), (5 * k, 40 * k), (4 * k, 190 * k), (12 * k, 196 * k), (.1, 198 * k)], m); lathe(x, Y - 198 * k, z, [(9 * k, 0), (15 * k, 32 * k), (.1, 32 * k)], glow(l, 5.)); lathe(x, Y - 230 * k, z, [(19 * k, 0), (8 * k, 12 * k), (.1, 20 * k)], m); licht(x, Y - 180 * k, z, 26, warm(.6))
    def beeld(x, z, k): m = surf('marblew', '#d9d3c6'); box(x - 24 * k, x + 24 * k, Y - 84 * k, Y, z - .24 * k, z + .24 * k, surf('marblew', '#a89f90'), .01); box(x - 28 * k, x + 28 * k, Y - 90 * k, Y - 84 * k, z - .28 * k, z + .28 * k, m, .01); lathe(x, Y - 90 * k, z, [(12 * k, 0), (8 * k, 8 * k), (24 * k, 18 * k), (26 * k, 34 * k), (9 * k, 48 * k), (7 * k, 56 * k)], m); ball(x, Y - 160 * k, z, 15 * k, m, 1.25)
    A, B, V, M = [(X(x, back - .5), back - .5) for x in (38, 200, 362)], [(X(x, back - .6), back - .6) for x in (160, 321)], [(X(x, q(300)), q(300)) for x in (-40, 438)], back - .16
    bakken = lambda c, bl=None, m='wood', L=((52, 112), (212, 272), (374, 434)): [bak(X(a, back), X(b, back), M, c, bl, m) for a, b in L]
    paaltjes = lambda c, kap=None: [paal(X(x, q(172)), q(172), 1., c, kap) for x in (24, 118, 206, 280, 368)]
    P = lambda x, d=.5: (X(x, back - d), back - d)
    if key in meer.NIEUW: meer.plein(key, dict(locals()), g)
    elif key == 'steeg':  # armoedig: vuilnisbakken, kisten, één dun boompje
        for x in (56, 74): ton(*P(x), .95, '#5f6a6e'); lathe(P(x)[0], Y - 66, P(x)[1], [(31, 0), (28, 8), (6, 14), (.1, 16)], surf('steel', '#7d878b'))
        boom(*P(200), .85, ('#5d7040', '#6b7a45', '#4c5f36'), 58, 60, n=170); bank(*B[0], 1.05, '#6f5a44'); kist(*P(262, .5), .9); kist(*P(288, .5), .85, 0, '#83603a'); kist(*P(273, .5), .75, 51); kist(*P(366), 1.); lathe(*P(108)[:1], Y, P(108)[1], [(20, 0), (32, 10), (32, 22), (18, 30), (.1, 30)], surf('cloth', '#23262b')); boom(*V[1], .5, ('#5d7040', '#6b7a45', '#4c5f36'), 58, 60, n=170); ton(*V[0], .55, '#5f6a6e')
    elif key == 'winkelstraat': [boom(*p, k) for p, k in zip(A, (1.3, 1.2, 1.35))]; [bank(*p) for p in B]; bakken('#5a4630', ('#d8574a', '#e8b23c')); paaltjes('#c9a02c'); [boom(*p, .62) for p in V]
    elif key == 'gracht':  # amsterdammertjes, tulpen en een oude fiets tegen de muur
        [boom(*p, k, ('#6d8f3c', '#7d9c46', '#587c34'), 66, 92) for p, k in zip((A[0], A[2]), (1.25, 1.3))]; [bank(*p, 1.15, '#2f5a45') for p in B]; bakken('#6b3a30', ('#d83a34', '#f2c230', '#e76a9a', '#f2efe6')); paaltjes('#7a2a26'); [lantaarn(*p, .62) for p in V]
        x, z = P(196, .3)
        for d in (-40, 40): tube([(x + d + 30 * math.cos(a * .3142), Y - 31 - 30 * math.sin(a * .3142), z) for a in range(21)], 2.4, ijzer)
        f = surf('enamel', '#2b5f8a'); [tube(p, 2.6, f) for p in ([(x - 40, Y - 31, z), (x - 16, Y - 76, z), (x + 28, Y - 72, z), (x - 6, Y - 31, z), (x - 40, Y - 31, z)], [(x - 6, Y - 31, z), (x - 18, Y - 88, z)], [(x + 40, Y - 31, z), (x + 26, Y - 92, z), (x + 12, Y - 94, z)])]; box(x - 30, x - 6, Y - 94, Y - 88, z - .06, z + .06, surf('leather', '#3a2a20'), .01)
    elif key == 'veilinghuis': [bol(*P(x), 1.25, '#b9a57e') for x in (66, 128, 236, 292, 392)]; [beeld(*P(x), 1.05) for x in (97, 200, 346)]; [steenbank(*p, steen) for p in B]; [bol(*p, .7, '#b9a57e') for p in V]
    elif key == 'warenhuis':  # strak en modern
        [(bak(p[0] - 50, p[0] + 50, back - .3, '#3a4a50', None, 'enamel'), kegel(p[0], back - .5, 1.15, '#3f7a52', 6)) for p in A]; [bank(*p, 1.2, '#c79a62', surf('steel', '#c9d2d6')) for p in B]
        for x in (80, 240): a, z = P(x, .3); tube([(a, Y, z), (a, 40, z)], 4, surf('steel', '#c9d2d6')); box(a + 4, a + 62, 48, 168, z - .02, z, surf('cloth', '#1d6a72'), 0); lathe(a + 33, 118, z - .06, [(14, 0), (14, 1)], surf('gold', '#d9b04a'))
        [(bak(p[0] - 34, p[0] + 34, p[1], '#3a4a50', None, 'enamel')) for p in V]
    elif key == 'paleis':  # kegels in potten, beelden en een fontein
        [kegel(*P(x), 1.2, '#2f6b3a', 6, '#e3d8bf') for x in (44, 118, 282, 366)]; [beeld(*P(x), 1.1) for x in (82, 324)]; m = surf('marblew', '#e6dfd0'); w = surf('china', '#9cc9dc'); x, z = P(200, 1.); lathe(x, Y, z, [(.1, 0), (92, 0), (98, 34), (88, 34), (86, 26), (.1, 26)], m); lathe(x, Y - 27, z, [(86, 0), (.1, 1)], w); lathe(x, Y - 26, z, [(14, 0), (9, 40), (50, 62), (46, 64), (.1, 60)], m); lathe(x, Y - 86, z, [(8, 0), (6, 30), (28, 44), (.1, 44)], m); [tube([(x, Y - 134, z), (x + 40 * math.cos(a), Y - 150, z + 40 * u * math.sin(a)), (x + 66 * math.cos(a), Y - 30, z + 66 * u * math.sin(a))], 2., w) for a in [i * .785 for i in range(8)]]; ball(x, Y - 142, z, 10, surf('gold', '#d9a432')); [lantaarn(*p, .62, '#b98a2e') for p in V]
    elif key == 'haven':  # meerpalen, tonnen, touw en een anker
        [ton(*P(x), 1.05, c) for x, c in ((52, '#a5432a'), (74, '#2a5f86'), (396, '#a5432a'))]; [kist(*P(x), 1., y) for x, y in ((104, 0), (292, 0), (320, 0))]; kist(*P(305), .9, 57)
        for x in (150, 236): a, z = P(x, .9); lathe(a, Y, z, [(24, 0), (24, 6), (14, 10), (14, 44), (24, 50), (24, 60), (.1, 66)], surf('enamel', '#d9ae1c'))
        for i in range(5): a, z = P(262, .9); tube([(a + (30 - i * 2) * math.cos(t * .3142), Y - 5 - i * 8, z + (30 - i * 2) * u * math.sin(t * .3142)) for t in range(21)], 5, surf('cloth', '#b99a63'))
        a, z = P(194, .3); f = surf('steel', '#3b4a55'); tube([(a, Y - 8, z), (a, Y - 150, z)], 8, f); tube([(a - 36, Y - 122, z), (a + 36, Y - 122, z)], 6, f); tube([(a + 66 * math.cos(t), Y - 78 - 68 * math.sin(t), z) for t in [3.3 + i * .21 for i in range(15)]], 8, f); tube([(a + 15 * math.cos(t * .628), Y - 165 - 15 * math.sin(t * .628), z) for t in range(11)], 4, f); bank(*P(361, .9), 1.1, '#7b6a52'); ton(*V[0], .6, '#2a5f86'); lathe(*V[1][:1], Y, V[1][1], [(15, 0), (9, 6), (9, 28), (15, 32), (.1, 40)], surf('enamel', '#d9ae1c'))
    elif key == 'parijs':  # groene banken, lantaarns, een aanplakzuil en een terrasje
        gr = '#1f4a38'; [boom(*p, k) for p, k in zip((A[0], A[2]), (1.3, 1.35))]; bank(*P(112), 1.15, gr); x, z = P(200, .5); lathe(x, Y, z, [(40, 0), (40, 24), (34, 28), (34, 178), (44, 184), (44, 196), (34, 204), (16, 236), (.1, 252)], surf('enamel', gr)); [lathe(x, Y - 44, z, [(35, 0 + i * 64), (35, 54 + i * 64)], surf('plaster', c)) for i, c in enumerate(('#c9573c', '#e6d9b4'))]
        x, z = P(286, .9); lathe(x, Y, z, [(16, 0), (3, 4), (3, 56), (34, 58), (34, 61), (.1, 62)], ijzer); tube([(x, Y, z + .1), (x, Y - 170, z + .1)], 3, surf('wood', '#d9c9a8')); [lathe(x, Y, z + .1, [(84 - 0 * i, 132), (.1, 178)], surf('cloth', '#8e2f44'), 10) for i in range(1)]
        for d in (-56, 56): box(x + d - 17, x + d + 17, Y - 38, Y - 34, z - .17, z + .17, surf('leather', '#a5472f'), .02); [tube([(x + d + a, Y, z + b), (x + d + a, Y - (86 if a * d > 0 else 36), z + b)], 2, surf('wood', '#6b4426')) for a in (-15, 15) for b in (-.15, .15)]; tube([(x + d + math.copysign(15, d), Y - 84, z - .15), (x + d + math.copysign(15, d), Y - 84, z + .15)], 3, surf('wood', '#6b4426'))
        paaltjes(gr, surf('gold', '#c9a050')); [lantaarn(*p, .62, gr) for p in V]
    elif key == 'tokio':  # kersenbloesem, stenen lantaarns en een automaat
        roze = ('#f2a9c4', '#f7c3d6', '#e88fb2', '#fbdbe6'); [boom(*p, k, roze, 86, 62, '#3f2f30') for p, k in zip((A[0], A[2]), (1.25, 1.3))]; [bank(*p, 1.1, '#a5432a') for p in B]
        for x, c in ((92, '#c9302c'), (114, '#2d6fd0')): a, z = P(x, .4); box(a - 26, a + 26, Y - 138, Y, z - .26, z + .2, surf('enamel', c), .02); box(a - 20, a + 14, Y - 128, Y - 62, z - .275, z - .262, glow('#dff2ff', 2.6), 0); [lathe(a - 14 + 11 * i, Y - 100 + 28 * j, z - .29, [(3.4, 0), (3.4, 14), (.1, 15)], surf('enamel', cc)) for j in (0, 1) for i, cc in enumerate(('#e0503a', '#3fae62', '#f0c23c'))]; licht(a, Y - 90, z - .5, 14, (.8, .92, 1))
        for x in (200, 262): a, z = P(x, .6); g1 = surf('concrete', '#8d8d92', None, 'xz'); lathe(a, Y, z, [(26, 0), (26, 10), (10, 16), (10, 62), (28, 72), (28, 78), (.1, 78)], g1); box(a - 15, a + 15, Y - 104, Y - 78, z - .16, z + .16, glow('#ffc46a', 4.), .01); lathe(a, Y - 104, z, [(40, 0), (24, 16), (6, 24), (6, 32), (.1, 38)], g1, 6)
        [boom(*p, .58, roze, 86, 62, '#3f2f30') for p in V]
    elif key == 'cairo':  # palmen, kruiken en een schaduwdoek
        [palm(X(x, back), back - .5, 1.) for x in (0, 410)]; palm(*P(196), .9)
        for x, k in ((60, 1.2), (82, .9), (240, 1.1), (262, .8), (372, 1.15)): lathe(*P(x)[:1], Y, P(x)[1], [(.1, 0), (18 * k, 0), (36 * k, 30 * k), (34 * k, 58 * k), (14 * k, 78 * k), (18 * k, 88 * k), (12 * k, 88 * k)], surf('plaster', '#b5673c'))
        k = surf('stripes', '#1c7d7a', None, 'xz'); x, z = P(136, .9); [tube([(x + a, Y, z + b), (x + a, Y - 170, z + b)], 4, surf('wood', '#7a5230')) for a in (-92, 92) for b in (-.4, .4)]; box(x - 100, x + 100, Y - 176, Y - 170, z - .5, z + .5, k, 0); box(x - 100, x + 100, Y - 170, Y - 146, z - .52, z - .5, k, 0); steenbank(x, z + .1, surf('plaster', '#d3ad72')); [lathe(x + a, Y - 44, z, [(.1, 0), (18, 2), (18, 14), (.1, 18)], surf('cloth', c)) for a, c in ((-40, '#a5321f'), (0, '#d9a432'), (40, '#1c5f7d'))]; steenbank(*B[1], surf('plaster', '#d3ad72')); lathe(*V[1][:1], Y, V[1][1], [(.1, 0), (14, 0), (26, 22), (24, 40), (10, 54), (13, 60), (8, 60)], surf('plaster', '#b5673c'))
    elif key == 'newyork':  # brandkraan, krantenkast, vuilnisbak en boom met hekje
        for p, k in zip(A, (1.25, 1.2, 1.3)): boom(*p, k); [tube([(p[0] + a, Y, p[1] - .4), (p[0] + a, Y - 34, p[1] - .4)], 1.8, ijzer) for a in range(-40, 41, 10)]; tube([(p[0] - 42, Y - 34, p[1] - .4), (p[0] + 42, Y - 34, p[1] - .4)], 2.2, ijzer)
        [bank(*p, 1.15, '#3f5a3a') for p in B]
        for (x, z), k in ((P(238, .8), 1.15), (V[1], .62)): m = surf('enamel', '#c9302c'); lathe(x, Y, z, [(18 * k, 0), (18 * k, 6 * k), (12 * k, 8 * k), (12 * k, 46 * k), (16 * k, 48 * k), (16 * k, 53 * k), (10 * k, 64 * k), (4 * k, 70 * k), (.1, 72 * k)], m); tube([(x - 21 * k, Y - 38 * k, z), (x + 21 * k, Y - 38 * k, z)], 7 * k, m)
        for x, c in ((76, '#2d5fa8'), (98, '#d9ae1c')): a, z = P(x); box(a - 22, a + 22, Y - 100, Y - 26, z - .2, z + .2, surf('enamel', c), .015); box(a - 16, a + 16, Y - 92, Y - 62, z - .215, z - .2, surf('plaster', '#e9e4d6'), 0); [box(a + b - 3, a + b + 3, Y - 27, Y, z - .15, z - .1, ijzer, 0) for b in (-16, 16)]
        ton(*P(290), 1., '#2f4a3a'); lantaarn(*V[0], .62, '#22262c')
    elif key == 'west':  # cactussen, tonnen, karrenwiel en een bindpaal
        def cactus(x, z, k): m = surf('leaf', '#4f7a45'); tube([(x, Y, z), (x, Y - 150 * k, z)], 17 * k, m); ball(x, Y - 150 * k, z, 17 * k, m); [(tube([(x, Y - h * k, z), (x + d * 44 * k, Y - h * k, z), (x + d * 44 * k, Y - (h + 52) * k, z)], 11 * k, m), ball(x + d * 44 * k, Y - (h + 52) * k, z, 11 * k, m), ball(x + d * 44 * k, Y - h * k, z, 11 * k, m)) for d, h in ((-1, 54), (1, 76))]
        [cactus(*p, k) for p, k in zip(A, (1.2, 1., 1.3))]; h = surf('wood', '#7a5230', None, 'xz'); [ton(*P(x), 1., '#8a5a30', 'wood') for x in (72, 94, 386)]; bank(*B[0], 1.15, '#8a5a30', h); a, z = P(300, .7); [tube([(a + b, Y, z), (a + b, Y - 74, z)], 6, h) for b in (-80, 0, 80)]; tube([(a - 92, Y - 62, z), (a + 92, Y - 62, z)], 5, h)
        a, z = P(244, .3); tube([(a + 48 * math.cos(t * .3142), Y - 50 - 48 * math.sin(t * .3142), z) for t in range(21)], 5, h); [tube([(a, Y - 50, z), (a + 47 * math.cos(t * .785), Y - 50 - 47 * math.sin(t * .785), z)], 3, h) for t in range(8)]; ball(a, Y - 50, z, 9, h); [cactus(*p, .55) for p in V]
    elif key == 'jungle':  # palmen, varens, bamboe en een stenen beeld
        [palm(*p, k) for p, k in zip(A, (1.05, .95, 1.1))]; [bank(*p, 1.1, '#8a7a3a', surf('wood', '#8a7a3a')) for p in B]
        def varen(x, z, k): [tube([(x, Y, z), (x + 34 * k * math.cos(a), Y - r.uniform(50, 80) * k, z + 34 * u * k * math.sin(a)), (x + 74 * k * math.cos(a), Y - 22 * k, z + 74 * u * k * math.sin(a))], 4.5 * k, surf('leaf', r.choice(('#3f7a35', '#5a9440', '#2f6332')))) for a in [i * .48 for i in range(13)]]
        [varen(*P(x), 1.2) for x in (64, 120, 232, 284, 384)]; [varen(*p, .75) for p in V]; [(tube([(a, Y, back - .2), (a + r.uniform(-8, 8), r.uniform(0, 90), back - .2)], 5, surf('enamel', r.choice(('#7fa044', '#96b255'))))) for a in [X(84 + 2.2 * i, back) for i in range(10)]]; m = surf('concrete', '#7d8570', None, 'xz'); a, z = P(258, .3); box(a - 34, a + 34, Y - 150, Y, z - .25, z + .25, m, .04); box(a - 42, a + 42, Y - 118, Y - 104, z - .33, z, m, .02); box(a - 9, a + 9, Y - 104, Y - 66, z - .36, z, m, .03); box(a - 22, a + 22, Y - 48, Y - 38, z - .31, z, m, .02)
    elif key == 'snoep':  # lolly's, zuurstokken en gomballen
        def lolly(x, z, k, c): tube([(x, Y, z), (x, Y - 170 * k, z)], 5 * k, surf('enamel', '#ffffff')); [tube([(x + (62 - i * 13) * k * math.cos(t * .3142), Y - (215 + (62 - i * 13) * math.sin(t * .3142)) * k, z) for t in range(21)], 8 * k, surf('enamel', c if i % 2 else '#fff4fa')) for i in range(5)]
        def stok(x, z, k):
            for i in range(9): tube([(x, Y - i * 17 * k, z), (x, Y - (i + 1) * 17 * k, z)], 8 * k, surf('enamel', '#e8405a' if i % 2 else '#ffffff'))
            for i in range(6): tube([(x + (24 - 24 * math.cos(t)) * k, Y - (153 + 24 * math.sin(t)) * k, z) for t in (i * .55, (i + 1) * .55)], 8 * k, surf('enamel', '#ffffff' if i % 2 else '#e8405a'))
        [lolly(*p, k, c) for p, k, c in zip(A, (1.2, 1.1, 1.25), ('#e0508f', '#4fb8c9', '#8a5fd0'))]; [stok(*P(x), 1.05) for x in (92, 246, 276, 388)]; [bank(*p, 1.15, '#f08fb8', surf('enamel', '#ffffff')) for p in B]; [lathe(*P(x)[:1], Y, P(x)[1], [(30, 0), (28, 18), (16, 36), (.1, 42)], surf('enamel', c)) for x, c in ((66, '#6fcf6a'), (116, '#f2b63c'), (224, '#e8405a'), (296, '#8a5fd0'), (366, '#4fb8c9'))]; lolly(*V[0], .58, '#4fb8c9'); lolly(*V[1], .58, '#e0508f')
    elif key == 'zee':  # koraal, wier, schelpen en een schatkist
        def koraal(x, z, k, c):
            def tak(p, a, l, d, n): e = (p[0] + math.cos(a) * l, p[1] - math.sin(a) * l, p[2] + r.uniform(-.12, .12)); tube([p, e], d, surf('enamel', c)); ball(*e, d * 1.15, surf('enamel', c)); n and [tak(e, a + t, l * .78, d * .8, n - 1) for t in (.45, -.45)]
            tak((x, Y, z), 1.57, 56 * k, 10 * k, 4)
        def wier(x, z, k): [tube([(x + d + 9 * k * math.sin(i * .9 + d), Y - i * 26 * k, z + d * .004) for i in range(int(5 + (d * 7) % 5))], 5 * k, surf('leaf', '#2f8a5a')) for d in (-22, -11, 0, 11, 22)]
        [koraal(*P(x), k, c) for x, k, c in ((40, 1.25, '#e8604f'), (200, 1.1, '#f0a03c'), (366, 1.3, '#d9509a'))]; [wier(*P(x), 1.2) for x in (78, 116, 238, 286, 396)]; [steenbank(*p, surf('plaster', '#d9c49a')) for p in B]
        a, z = P(262, .5); kist(a, z, 1.1, 0, '#7a4a26'); [ball(a + r.uniform(-28, 28), Y - 62 - r.uniform(0, 8), z + r.uniform(-.25, .25), 7, surf('gold', '#e0b040')) for i in range(30)]; [lathe(*P(x, .9)[:1], Y, P(x, .9)[1], [(26, 0), (22, 14), (10, 26), (.1, 30)], surf('china', c), 9) for x, c in ((96, '#f2c9b0'), (222, '#f7e6d0'))]; koraal(*V[0], .55, '#d9509a'); koraal(*V[1], .55, '#e8604f')
    elif key == 'spook':  # kale bomen, grafstenen en pompoenen
        [kaal(*p, k) for p, k in zip(A, (1.2, 1.05, 1.25))]; m = surf('concrete', '#77747f', None, 'xz')
        for x in (68, 94, 236, 262, 392): a, z = P(x); box(a - 24, a + 24, Y - 62, Y, z - .08, z + .06, m, .02); [box(a - w, a + w, Y - h, Y - 60, z - .08 + d, z + .06 - d, m, .01) for w, h, d in ((21, 72, .006), (15, 79, .012), (8, 83, .018))]
        def pompoen(x, z, k): c = surf('enamel', '#d9721c'); [ball(x + 14 * k * math.cos(t), Y - 22 * k, z + 14 * k * u * math.sin(t), 19 * k, c, 1.05) for t in [i * .785 for i in range(8)]]; tube([(x, Y - 40 * k, z), (x + 4 * k, Y - 54 * k, z)], 4 * k, surf('leaf', '#4a5a2a')); [ball(x + d * k, Y - 27 * k, z - 32 * k * u, 5 * k, glow('#ffcf5a', 9.)) for d in (-11, 11)]; ball(x, Y - 14 * k, z - 32 * k * u, 7 * k, glow('#ffcf5a', 9.), .5); licht(x, Y - 30 * k, z - .7, 5, (1, .6, .2))
        [pompoen(*P(x, .8), 1.05) for x in (116, 210, 286, 372)]; [bank(*p, 1.15, '#4a3d52') for p in B]; pompoen(*V[1], .75); lantaarn(*V[0], .62, '#241c2c', '#b9ff9a')
    elif key == 'kerst':  # kerstbomen met lichtjes, een sneeuwpop en pakjes
        def kerstboom(x, z, k): kegel(x, z, k, '#2a6b3c', 6); [ball(x + (62 - i * .82) * k * math.cos(i * 2.4), Y - (26 + i * 3.5) * k, z - abs((62 - i * .82) * k * math.sin(i * 2.4)) * u, 4.5 * k, glow(('#ffd36a', '#ff5a4a', '#6ac8ff')[i % 3], 5.)) for i in range(62)]; ball(x, Y - 268 * k, z, 11 * k, glow('#ffe08a', 7.))
        [kerstboom(*p, k) for p, k in zip(A, (1.25, 1.1, 1.3))]; sn = surf('plaster', '#f2f6fb')
        for p in B: bank(*p, 1.15, '#8e2f34'); box(p[0] - 70, p[0] + 70, Y - 52, Y - 46, p[1] - .45, p[1] - .02, sn, .03)
        a, z = P(254, .7); [ball(a, Y - h, z, w, sn) for h, w in ((32, 36), (82, 26), (120, 18))]; lathe(a, Y - 132, z, [(24, 0), (24, 4), (14, 5), (14, 30), (.1, 30)], surf('cloth', '#22262c')); lathe(a, Y - 98, z, [(20, 0), (20, 9)], surf('cloth', '#b0282e')); [ball(a + d, Y - 124, z - 17 * u, 2.6, ijzer) for d in (-6, 6)]; ball(a, Y - 117, z - 22 * u, 4, surf('enamel', '#e0762a'))
        for x, k, c, l in ((74, .8, '#b0282e', '#f0d08a'), (96, .6, '#2a5f86', '#f2f6fb'), (386, .8, '#2a6b3c', '#c9302c')): a, z = P(x, .7); box(a - 34 * k, a + 34 * k, Y - 60 * k, Y, z - .34 * k, z + .34 * k, surf('enamel', c), .02); box(a - 6 * k, a + 6 * k, Y - 61 * k, Y, z - .35 * k, z + .35 * k, surf('enamel', l), 0)
        [kerstboom(*p, .55) for p in V]
    elif key == 'neon':  # bomen van licht en zwevende banken
        def lichtboom(x, z, k, c): tube([(x, Y, z), (x, Y - 130 * k, z)], 5 * k, glow(c, 3.)); [tube([(x + (72 - i * 13) * k * math.cos(t * .3142), Y - (120 + i * 38) * k, z + (72 - i * 13) * k * u * math.sin(t * .3142)) for t in range(21)], 3 * k, glow(c, 7.)) for i in range(5)]; licht(x, Y - 150 * k, z - .3, 18, tuple(max(.25, int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)))
        [lichtboom(*p, k, c) for p, k, c in zip(A, (1.2, 1.1, 1.25), ('#ff3d9a', '#3fe0ff', '#9a5cff'))]; m = surf('gloss', '#2a2450', None, 'xz')
        for p, c in zip(B, ('#3fe0ff', '#ff3d9a')): steenbank(*p, m); tube([(p[0] - 74, Y - 30, p[1] - .4), (p[0] + 74, Y - 30, p[1] - .4)], 3, glow(c, 9.))
        for x, c in ((88, '#3fe0ff'), (252, '#ffd23f')): a, z = P(x, .4); box(a - 32, a + 32, Y - 150, Y, z - .3, z + .2, m, .02); box(a - 25, a + 25, Y - 138, Y - 70, z - .32, z - .3, glow(c, 3.), 0); tube([(a - 32, Y - 150, z - .3), (a + 32, Y - 150, z - .3), (a + 32, Y, z - .3)], 2.4, glow('#ff3d9a', 8.))
        [lichtboom(*p, .55, c) for p, c in zip(V, ('#3fe0ff', '#ff3d9a'))]
    elif key == 'ruimte':  # plantkoepels, een schotel en een kleine raket
        st = surf('hull', '#c3cad8', None, 'xz')
        def koepel(x, z, k): lathe(x, Y, z, [(56 * k, 0), (56 * k, 22 * k), (50 * k, 26 * k), (.1, 26 * k)], st); kroon(x, Y - 48 * k, z, 34, 24, ('#3fae72', '#58c98a', '#2f8a5a'), 150, (6, 10), k); lathe(x, Y - 26 * k, z, [(48 * k * math.cos(i * .196), 62 * k * math.sin(i * .196)) for i in range(9)], surf('glass', '#cfeeff', a=.16)); tube([(x + 57 * k * math.cos(t * .3142), Y - 22 * k, z + 57 * k * u * math.sin(t * .3142)) for t in range(21)], 2.4 * k, glow('#5cc8ff', 7.))
        [koepel(*P(x), k) for x, k in ((44, 1.25), (116, 1.), (366, 1.3))]; [steenbank(*p, st) for p in B]; a, z = P(204, .5); w = surf('enamel', '#e9edf5'); rd = surf('enamel', '#c9402f'); lathe(a, Y - 26, z, [(22, 0), (32, 30), (34, 90), (24, 140), (.1, 180)], w); lathe(a, Y - 166, z, [(24, 0), (.1, 42)], rd); ball(a, Y - 112, z - 28 * u, 13, glow('#7dd8ff', 2.)); [box(a + d - 5, a + d + 5, Y - 74, Y, z - .05, z + .05, rd, .02) for d in (-36, 36)]
        a, z = P(272, .5); tube([(a, Y, z), (a, Y - 90, z)], 6, st); lathe(a, Y - 90, z, [(4, 0), (34, 14), (54, 38), (50, 38), (.1, 12)], w); tube([(a, Y - 100, z), (a, Y - 146, z)], 2, ijzer); ball(a, Y - 148, z, 6, glow('#ff5a4a', 9.)); [koepel(*p, .62) for p in V]
