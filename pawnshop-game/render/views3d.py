# De platte aanzichten: toonbank, vitrine, muur, opslag en gevel. Een eenheid hier is een eenheid in de tekening, op het vlak z = Z.
import math, random
import meer, bouw
def run(view, key, w, WN, g):
    box, tube, lathe, ball, area, surf, wallmat, lampset, props, warm, world, render = (g[k] for k in 'box tube lathe ball area surf wallmat lampset props warm world render'.split())
    g['U'] = u = .011; F = 520; Z = F * u; s = g['S'][key]; wc = warm(s['warm']); dark = s.get('dark'); fancy = key in ('veilinghuis', 'parijs', 'kerst', 'warenhuis', 'paleis') + meer.RIJK2; X0, X1, Y0, Y1 = -130, 530, -210, 330
    fase = g.get('FASE') or bouw.THUIS.get(key, 0); staart = f"-n{g['FASE']}" if g.get('FASE') else ''
    if view == 'titel': view, name0, Y1, fase = 'gevel', 'titel', 510, 0
    else: name0 = view
    wood, woodx = surf('wood', s['wood'], None, 'yz', h=1), surf('wood', s['wood'], None, 'xz'); gold = surf('gold', s.get('metal', '#c9a050')); steel = surf('steel', '#a9b0b8'); trim = surf('gold', s['trim']) if fancy else woodx; mw = wallmat(s, w, 'xz'); name = f'{name0}-{key}{staart}' + (f'-{WN}' if WN else ''); L = lambda x, y, z, sx, sy, e, c=None, aim=None: area(x, y, z, sx, sy, e, c or wc, aim)
    def cam(): g['camera'](F, X0, Y0, X1, Y1, 200, 165, (200 * u, 0, -165 * u))
    fill = lambda k=1.: (L(200, 60, .3, 3.5, 2.5, (60 if dark else 120) * k, (1, .96, .92), (200, 120, Z)), L(40, -150, Z - 2.6, 2.5, 1.2, (40 if dark else 90) * k, wc, (150, 200, Z)), world((.5, .5, .55), .12 if dark else .28))
    def wall(z, holes=(), y1=600):
        """Achterwand met gaten."""
        xs = sorted({-420, 820, *[a for h in holes for a in h[:2]]})
        for a, b in zip(xs, xs[1:]):
            hh = [h for h in holes if h[0] <= a and h[1] >= b]
            if hh: h = hh[0]; box(a, b, -420, h[2], z, z + .1, mw, 0); box(a, b, h[3], y1, z, z + .1, mw, 0)
            else: box(a, b, -420, y1, z, z + .1, mw, 0)
    if view == 'balie':  # achterwand met raam en twee kasten
        zz = Z + .22; wall(zz, [(122, 278, 14, 276)]); fr = trim
        for a, b, c, d in ((112, 122, 4, 280), (278, 288, 4, 280), (112, 288, 4, 14), (112, 288, 276, 284), (197, 203, 14, 276), (122, 278, 121, 126)): box(a, b, c, d, zz - .1, zz + .12, fr, .008)
        box(108, 292, -4, 6, zz - .16, zz + .05, fr, .02)
        for x in (4, 296):
            box(x - 7, x + 107, 2, 274, Z + .2, Z + .24, woodx, 0); [box(a, a + 7, 4, 272, Z - .02, Z + .24, wood, .012) for a in (x - 7, x + 100)]; box(x - 10, x + 110, -2, 10, Z - .06, Z + .24, woodx, .02)
            for y in (60, 128, 196): box(x, x + 100, y, y + 6, Z - .02, Z + .22, woodx, .01); box(x + 3, x + 97, y + 6, y + 7, Z + .03, Z + .05, surf('glow', '#ffe2b0' if s['warm'] >= 0 else '#e2f0ff', e=5.), 0); L(x + 50, y + 9, Z + .08, .95, .1, 5, wc, (x + 50, y + 60, Z + .14))
            box(x + 3, x + 97, 11, 12, Z + .03, Z + .05, surf('glow', '#ffe2b0' if s['warm'] >= 0 else '#e2f0ff', e=5.), 0); L(x + 50, 14, Z + .08, .95, .1, 5, wc, (x + 50, 60, Z + .14))
        rnd = random.Random(4)
        for x, ww, hh in ((-92, 58, 74), (-94, 50, 50), (424, 50, 50), (420, 60, 76), (6, 44, 40), (60, 38, 46), (302, 40, 46), (352, 46, 38)):
            y = -70 if 0 <= x < 400 else (40 if hh > 60 else -40); box(x, x + ww, y, y + hh, zz - .05, zz, trim, .012); box(x + 5, x + ww - 5, y + 5, y + hh - 5, zz - .055, zz - .04, surf('plaster', rnd.choice(['#b9a98a', '#7d8f94', '#a8795a', '#6e7f62', '#c9bda2'])), 0); box(x + 5, x + ww - 5, y + hh * rnd.uniform(.5, .65), y + hh - 5, zz - .058, zz - .04, surf('plaster', rnd.choice(['#5a4636', '#55603c', '#3f5560'])), 0); ball(x + ww * rnd.uniform(.3, .7), y + hh * .45, zz - .045, ww * .09, surf('plaster', rnd.choice(['#e6d9b0', '#6e4a30', '#8a4a3a'])), 1.3)
        if s.get('neon'): [tube([(-300, y, zz - .03), (111, y, zz - .03)], .9, surf('glow', c, e=9.)) or tube([(289, y, zz - .03), (700, y, zz - .03)], .9, surf('glow', c, e=9.)) for y, c in ((-84, s['neon'][0]), (-90, s['neon'][1]))]
        if s.get('vines'): [ball(rnd.uniform(-130, 530), -90 + rnd.random() ** 2 * 80 - (40 if i % 2 else 90), zz - rnd.uniform(.02, .12), rnd.uniform(4, 8), surf('leaf', rnd.choice(['#2f6b33', '#3f8040', '#255a2c'])), .6) for i in range(150)]
        old = s['lamp']; s['lamp'] = {'spots': 'dome', 'tubes': 'globes', 'chandelier': 'chandelier'}.get(old, old); s.setdefault('lampc', '#8f2f24'); lampset(s, 106 if s['lamp'] == 'chandelier' else 86, -60, Z - .45, 1.5); s['lamp'] = old
        fill(.8); L(200, 140, Z + .9, 1.6, 2.4, 40, (.9, .95, 1), (200, 150, 0)); cam(); return render(name, .3)
    if view == 'toog':  # de toonbank op de voorgrond
        top = surf('marble', '#d8d0c2', None, 'xy') if key in ('gracht', 'veilinghuis', 'parijs', 'snoep', 'warenhuis', 'paleis', 'bank', 'athene', 'venetie', 'theater') else surf('gloss', s['f'][0], None, 'xy') if key in ('tokio', 'neon', 'zee') + meer.GLAD2 else surf('steel', '#b8bec8') if key in ('haven', 'ruimte', 'berlijn') else surf('wood', s['wood'], None, 'xz')
        # het blad loopt naar achteren tot y = 264
        zb = Z * (280 - 165) / (264 - 165); box(-420, 820, 280, 287, Z - .03, zb, top, .02); box(-420, 820, 287, 420, Z + .02, Z + .06, woodx, 0)
        if fancy or key in ('gracht', 'winkelstraat'): box(-420, 820, 287, 289.5, Z - .02, Z + .06, surf('gold', '#c9a050'), .005)
        for i in range(17):
            x = -556 + i * 92; box(x, x + 74, 298, 420, Z + .0, Z + .03, surf('gold', '#c9a050') if fancy else steel, .01); box(x + 4, x + 70, 302, 420, Z - .004, Z + .02, surf('cloth', '#5f1830' if not dark else '#2a1c4a'), 0); box(x + 4, x + 70, 302, 304, Z - .012, Z, surf('glow', '#ffe9c4', e=5.), 0); box(x + 80, x + 86, 294, 420, Z - .01, Z + .03, wood, .01)
        fill(.9); L(200, 60, Z + .1, 3., .4, 60, wc, (200, 300, Z)); cam(); return render(name, .3)
    if view == 'vitrine':
        D = .42; box(-420, 820, -420, 14, Z, Z + .1, mw, 0); box(-420, 16, 14, 600, Z, Z + .1, mw, 0); box(384, 820, 14, 600, Z, Z + .1, mw, 0); box(10, 390, 340, 600, Z - .12, Z, surf('wood', s['wood'], None, 'xz'), 0); vel = surf('cloth', '#4f1226' if not dark else '#241844')
        box(34, 366, 34, 266, Z + D, Z + D + .02, vel, 0); [box(a, a + 3, 30, 270, Z, Z + D, vel, 0) for a in (31, 366)]; box(31, 369, 31, 34, Z, Z + D, woodx, 0); box(31, 369, 266, 270, Z - .02, Z + D, vel, 0)
        [box(a, a + 18, 14, 344, Z - .1, Z + .1, wood, .02) for a in (16, 366)]; box(10, 390, 10, 34, Z - .14, Z + .1, woodx, .03); box(16, 384, 266, 344, Z - .1, Z + .1, woodx, .02); [box(a, a + 150, 280, 330, Z - .13, Z - .05, woodx, .03) for a in (40, 210)]; [ball(a, 305, Z - .15, 4.5, gold) for a in (115, 285)]
        [box(a, b, c, d, Z - .115, Z - .09, gold, .004) for a, b, c, d in ((30, 34, 30, 270), (366, 370, 30, 270), (30, 370, 30, 34), (30, 370, 266, 270))]; box(40, 360, 35, 37, Z + .04, Z + .1, surf('glow', '#fff0d0', e=9.), 0); L(200, 40, Z + .12, 3.4, .2, 60, (1, .93, .8), (200, 200, Z + .3)); [L(a, 150, Z + .08, .1, 2.2, 9, (1, .93, .8), (200, 150, Z + .4)) for a in (38, 362)]
        fill(.75); cam(); return render(name, .3)
    if view == 'muur':
        zz = Z + .06; wall(zz); fy = 272; wn = surf('wood', s['wood'], None, 'xz')
        if s['wall'] == 'panel':
            for i in range(-2, 7): x = i * 120 - 96; [box(a, b, c, d, zz - .02, zz, trim, .004) for a, b, c, d in ((x, x + 112, 16, 18.5), (x, x + 112, 252, 254.5), (x, x + 2.5, 16, 254), (x + 109.5, x + 112, 16, 254))]
        box(-420, 820, fy, fy + 7, zz - .12, zz, trim, .02); box(-420, 820, fy + 7, 520, zz - .05, zz, wn, 0); [box(-560 + i * 96, -480 + i * 96, fy + 18, 520, zz - .085, zz - .03, wn, .025) for i in range(16)]; box(-420, 820, -46, -34, zz - .14, zz, trim, .025)
        if s.get('neon'): [tube([(-300, y, zz - .05), (700, y, zz - .05)], .9, surf('glow', c, e=9.)) for y, c in ((-22, s['neon'][0]), (268, s['neon'][1]))]
        for x in (80, 200, 320): tube([(x, -34, zz - .1), (x, 0, zz - .42)], 1.4, gold); lathe(x, 14, zz - .42, [(4, 14), (6, 13), (12, 0), (11, 0), (5, 11)], gold); ball(x, 11, zz - .42, 5, surf('glow', '#ffeec8', e=12.)); l = L(x, 18, zz - .42, .2, .2, 42, (1, .9, .74), (x, 230, zz))
        fill(.5); cam(); return render(name, .3)
    if view == 'vloer':  # het podium met twee treden rechts in de zaal, recht van voren. De horizon ligt op y = 100
        cam = lambda: g['camera'](F, X0, Y0, X1, Y1, 200, 100, (200 * u, 0, -100 * u)); z1, z2, zb = 1.12 * Z, 1.45 * Z, 1.88 * Z; wall(zb); lo = surf('cloth', '#6d1b2e' if not dark else '#2f2260'); fl = 330
        box(-900, 1300, fl, fl + 10, 0, z1 + .2, surf(s['floor'], *s['f'], 'xy'), 0)
        for za, y, y2 in ((z1, 285, fl), (z2, 220, 285)):
            box(-900, 1300, y, y2, za, zb, woodx, .02); box(-900, 1300, y - 1.6, y, za + .05, zb, lo, 0); box(-900, 1300, y - 2.4, y + 5, za - .05, za + .05, trim if fancy else gold, .015)
            n = 118 if za == z1 else 150; [box(200 + i * n + 5, 200 + i * n + n - 5, y + 13, y2 - 8, za - .035, za, surf('wood', s['wood'], None, 'xz'), .02) for i in range(-6, 6)]
        box(-900, 1300, fl - 5, fl, z1 - .04, z1, trim, .01); box(-900, 1300, 214, 220, zb - .05, zb, trim, .01)
        # de onderkant van de wandkast hangt erboven, net als in de zaal
        kb = -30; box(-900, 1300, kb - 12, kb, zb - .5, zb, woodx, .03); box(-900, 1300, kb, kb + 3, zb - .46, zb - .3, surf('glow', '#ffe2b0' if s['warm'] >= 0 else '#e2f0ff', e=6.), 0); box(-900, 1300, -420, kb - 12, zb - .42, zb, woodx, 0)
        d = surf('cloth', '#8a2440' if not dark else '#43348a'); box(-900, 1300, 10, 220, zb - .1, zb, d, 0); box(-900, 1300, 8, 14, zb - .3, zb - .12, gold, .02)
        for i in range(-30, 110): lathe(i * 11 + 2 * math.sin(i * 1.7), 216, zb - .12, [(6.6, 0), (5, 120), (6, 204)], d, 12)
        L(200, kb + 5, zb - .4, 9, .25, 130, wc, (200, 200, zb - .5)); L(200, -60, Z * .75, 6, 1.4, 190 if not dark else 90, wc, (200, 260, Z * 1.4)); L(200, 40, .3, 4, 2.5, 80 if not dark else 40, (1, .96, .92), (200, 240, z1)); world((.5, .5, .55), .14 if dark else .26); cam(); return render(name, .15)
    if view == 'glas':  # de toonbank recht van voren: links de houten balie voor de kassa, daarnaast de glazen kast met drie lagen
        zz = Z + .62; wall(zz); D = .4; vel = surf('cloth', '#5f1830' if not dark else '#2a1c4a'); staal = trim if fancy else surf('steel', '#b8bec6')
        if s['wall'] == 'panel':
            for i in range(-3, 7): x = i * 130 - 110; [box(a, b, c, d, zz - .03, zz, trim, .004) for a, b, c, d in ((x, x + 116, -20, -17), (x, x + 116, 170, 173), (x, x + 3, -20, 173), (x + 113, x + 116, -20, 173))]
        box(-420, 820, -70, -58, zz - .2, zz, woodx, .03); box(-420, 820, -420, -70, zz - .16, zz, woodx, 0); box(-420, 820, -58, -56, zz - .16, zz - .08, surf('glow', '#ffe2b0' if s['warm'] >= 0 else '#e2f0ff', e=6.), 0); L(200, -54, zz - .14, 7, .1, 60, wc, (200, 60, zz))
        if s.get('neon'): tube([(-300, 60, zz - .06), (700, 60, zz - .06)], 1.2, surf('glow', s['neon'][0], e=9.))
        # houten balie
        box(-420, 74, 124, 600, Z - .04, Z + D, woodx, .02); box(-420, 79, 118, 126, Z - .1, Z + D + .04, surf('wood', s['wood'], None, 'xz', h=1), .02); box(-420, 74, 126, 129, Z - .055, Z - .04, trim if fancy else gold, .004); [box(-200 + i * 92 + 4, -112 + i * 92, 144, 306, Z - .07, Z - .04, woodx, .025) for i in range(3)]
        # glazen kast
        box(76, 820, 262, 600, Z - .02, Z + D, woodx, .02); box(76, 820, 259, 265, Z - .05, Z + .02, trim if fancy else gold, .008); [box(92 + i * 106, 188 + i * 106, 278, 318, Z - .05, Z - .02, woodx, .02) for i in range(7)]; box(76, 820, 258, 262, Z, Z + D, vel, 0); box(76, 820, 128, 262, Z + D, Z + D + .03, vel, 0); box(76, 79, 128, 262, Z, Z + D, vel, 0); box(404, 407, 128, 262, Z, Z + D, vel, 0)
        for a in (76, 404): box(a, a + 4, 122, 262, Z - .02, Z + .02, staal, .004)
        box(76, 820, 122, 126, Z - .03, Z + D + .03, staal, .006); box(410, 820, 124, 262, Z, Z + D, vel, 0); L(240, 128, Z + .06, 3.4, .1, 42, (1, .94, .84), (240, 240, Z + .3)); box(84, 402, 127, 128.4, Z + .03, Z + .07, surf('glow', '#fff0d8', e=8.), 0); [L(a, 195, Z + .05, .08, 1.2, 5, (1, .94, .84), (240, 200, Z + .3)) for a in (82, 402)]
        fill(.7); cam(); return render(name, .3)
    if view == 'hoek':  # de houten balie met de kassa, links vooraan in de zaal. Zelfde camera en maten als rooms.zaal, dus hij past precies op elk zaalbeeld
        K, U_, FL, C, B, TOP = (g[n] for n in ('K', 'U', 'FL', 'C', 'B', 'TOP')); g['camera'](4 * K / U_, -130, 130, 90, 330, 200, 138); z0, z1 = .3 * K, 1.12 * K; top = TOP - 3
        side = surf('wood', s['wood'], None, 'yz'); blad = surf('wood', s['wood'], None, 'xz', h=1); goud = trim if fancy else gold
        box(-C, -B - 1, top + 2, FL, z0, z1, side, .01); box(-C + 2, -B - 3, top, top + 2.6, z0, z1 + .06, blad, .02); box(-C + .5, -C, top + 2.6, top + 3.8, z0, z1, goud, .004); box(-C + .7, -C, FL - 5, FL, z0, z1, side, .01); box(-C + .5, -C, FL - 6, FL - 5, z0, z1, goud, .004)
        z = z1 - .1
        while z > z0 + .8: box(-C + .8, -C, top + 8, FL - 10, z - .8, z, side, .02); box(-C + 1.5, -C, top + 12, FL - 14, z - .66, z - .14, side, .02); z -= .9
        g['area'](10, -50, 2.4, 2.4, 3, 46 if not dark else 26, (1, .86, .7) if s['wood'] != '#ffffff' and s['warm'] >= 0 else wc, (-44, 30, 1.8)); world((.55, .5, .46), .14 if dark else .26); return render(name, .75)
    if view == 'opslag':
        box(-420, 820, -420, 300, Z + .5, Z + .6, surf(*meer.WAND2[key], None, 'xz') if key in meer.WAND2 else surf('metal' if key == 'haven' else 'brick' if key in ('steeg', 'winkelstraat', 'newyork', 'cairo') else 'plaster', {'haven': '#8a4a35', 'steeg': '#83786a', 'winkelstraat': '#8d8278', 'gracht': '#8c949a', 'veilinghuis': '#9c8a80', 'warenhuis': '#7f8f90', 'paleis': '#8f8a78', 'parijs': '#9a8f96', 'tokio': '#4a436a', 'cairo': '#b99a68', 'newyork': '#7f4638'}[key]), 0)
        box(-420, 820, 286, 292, .3, Z + .6, surf(*(bouw.VLOER.get(fase) or ('concrete', '#7d7a76')), *(() if fase > 1 else (None,)), 'xy'), 0); st = surf('steel', '#5d646c'); bl = surf('wood', bouw.REK[2], None, 'xz') if fase == 2 else surf('enamel', bouw.REK.get(fase, '#8a4a22'))
        if fase: bouw.opslag(fase, Z, g)
        for x in (14, 271): [box(x, x + 9, 18, 286, z, z + .05, bl, .004) for z in (Z, Z + .42)]; [box(x + 2, x + 7, y, y + 4, Z + .03, Z + .45, st, 0) for y in (60, 140, 220)]
        for y in (26, 102, 182, 262): box(16, 278, y, y + 6, Z - .01, Z + .03, bl, .004); box(16, 278, y, y + 6, Z + .42, Z + .46, bl, .004); box(18, 276, y - .6, y + 1.5, Z - .005, Z + .46, surf('wood', '#8c6a44', None, 'xz'), 0)
        rnd = random.Random(9); card = [surf('card', c) for c in ('#a47a4a', '#8f6a40', '#b58a58')]; tape = surf('card', '#cbb48c')
        def kart(x, y, ww, hh, z, d=.3): m = rnd.choice(card); box(x, x + ww, y - hh, y, z, z + d, m, .006); box(x + ww * .42, x + ww * .58, y - hh - .2, y - hh * .7, z - .002, z + d, tape, 0)
        [kart(24 + i * 50 + rnd.uniform(0, 6), y, rnd.uniform(30, 42), rnd.uniform(20, 42), Z + .27, .15) for y in (102, 182, 262) for i in range(5)]
        # kluis
        sf = surf('gold', '#c9a050') if fase > 2 else surf('steel', '#767e88'); dk = surf('steel', '#4c535c'); box(292, 378, 150, 284, Z - .05, Z + .45, sf, .03); box(299, 371, 158, 274, Z - .09, Z, sf, .02); [box(296, 302, y, y + 16, Z - .1, Z - .04, dk, .01) for y in (170, 240)]; lathe(335, 208, Z - .12, [(.1, 0)], dk)
        ring = lambda r, th, z, m, n=24: tube([(335 + r * math.cos(i * 2 * math.pi / n), 208 + r * math.sin(i * 2 * math.pi / n), z) for i in range(n + 1)], th, m); ring(17, 2.2, Z - .2, surf('gold', '#c9a050')); [tube([(335, 208, Z - .19), (335 + 17 * math.cos(a), 208 + 17 * math.sin(a), Z - .2)], 1.6, surf('gold', '#c9a050')) for a in (.5, 2.6, 4.7)]; ball(335, 208, Z - .2, 5, surf('gold', '#c9a050')); box(312, 358, 248, 264, Z - .1, Z - .085, dk, .004)
        kart(298, 150, 62, 42, Z); kart(308, 108, 46, 32, Z); kart(-60, 286, 60, 46, Z); kart(-48, 240, 42, 32, Z); kart(404, 286, 66, 52, Z); kart(-110, 286, 44, 60, Z + .2)
        s2 = dict(s, lamp='dome', lampc='#3f5a4c', warm=.8); lampset(s2, 200, -16, Z - .5, 1.); L(200, 30, Z - .5, .4, .4, 60, (1, .86, .66), (170, 200, Z + .3)); L(200, -60, .4, 3, 2, 150, (1, .95, .9), (200, 160, Z)); world((.5, .5, .55), .22); cam(); return render(name, .3)
    # de stoep loopt door van de voorgevel naar de parkeerplaats
    stoep = meer.STOEP2.get(key) or {'haven': ('concrete', '#83898c'), 'cairo': ('sand', '#cda468'), 'west': ('sand', '#b98548'), 'zee': ('sand', '#d2b57c'), 'jungle': ('sand', '#6f6a3c'), 'neon': ('gloss', '#1d1740'), 'tokio': ('gloss', '#33323f'), 'ruimte': ('hull', '#6d758c'), 'snoep': ('tiles', '#e9b7d0'), 'kerst': ('sand', '#e6ecf4')}.get(key, ('stone', '#8d8a90'))
    if view == 'parkeer':  # de parkeerplaats naast de winkel, iets van boven gezien: de grond loopt van y = 330 (voor) naar y = 60 (horizon)
        cam = lambda: g['camera'](F, X0, Y0, X1, Y1, 200, 60, (200 * u, 0, -60 * u)); q = lambda sy: Z * 270 / (sy - 60); X = lambda sx, z: 200 + (sx - 200) * z / Z; back = q(166); rnd = random.Random(len(key))
        fac = meer.GEVEL2.get(key) or {'steeg': ('brick', '#8f4a35'), 'winkelstraat': ('brick', '#a5623c'), 'gracht': ('brick', '#74302f'), 'veilinghuis': ('stone', '#cbb68c'), 'warenhuis': ('stone', '#9fb0b2'), 'paleis': ('stone', '#ece2cc'), 'haven': ('metal', '#6a8592'), 'parijs': ('stone', '#d3c8b0'), 'tokio': ('tiles', '#3a3550'), 'cairo': ('brick', '#c9a062'), 'newyork': ('brick', '#7e3b2c'), 'west': ('planks', '#9c6235'), 'jungle': ('planks', '#4f7444'), 'snoep': ('stripes', '#e58fba'), 'zee': ('gloss', '#1d6d9c'), 'spook': ('brick', '#574680'), 'kerst': ('brick', '#9c2c34'), 'neon': ('gloss', '#2a1e60'), 'ruimte': ('hull', '#9aa3ba')}[key]; m = surf(*fac, None, 'xz'); cap = surf('plaster', '#cfc5b0') if key != 'haven' else steel
        pave = {'molen': ('sand', '#7f7450'), 'vuurtoren': ('sand', '#c2ab7a'), 'sydney': ('sand', '#d3b680'), 'lasvegas': ('concrete', '#33222e'), 'mumbai': ('sand', '#a97f52'), 'kasteel': ('stone', '#77736a'), 'athene': ('stone', '#cfc5b0'), 'venetie': ('stone', '#a8998a'), 'istanbul': ('stone', '#a5947a')}.get(key) or {'haven': ('concrete', '#83898c'), 'cairo': ('sand', '#cda468'), 'tokio': ('concrete', '#4a4852'), 'west': ('sand', '#a87842'), 'zee': ('sand', '#bfa36c'), 'jungle': ('sand', '#5f5a34'), 'neon': ('concrete', '#2c2846'), 'ruimte': ('concrete', '#7c8294'), 'snoep': ('concrete', '#b98aa6'), 'kerst': ('sand', '#cfd8e4'), 'spook': ('concrete', '#4a4456')}.get(key, ('concrete', '#6d6a68')); vloer = g.get('FASE') or 0
        # een garage staat vooraan: de grond achter de stoep ligt dan lager, waardoor het gebouw op het scherm tot aan de stoeprand komt
        from garage import garage, VOOR; zak = VOOR * back / Z if vloer else 0; grond = surf(*pave, None, 'xy')
        if vloer: box(-3000, 3400, 330 + zak, 350 + zak, q(300), back + 9, grond, 0)
        else: box(-3000, 3400, 330, 350, 0, back + 9, grond, 0)
        # achtermuur met pijlers, en links de zijkant van de winkel
        top = 330 - 250 + zak; delen = [(-1200, X(9, back)), (X(391, back), 1700)] if vloer else [(-1200, 1700)]; [(box(a, b, top, 332 + zak, back, back + .2, m, 0), box(a, b, top - 14, top, back - .07, back + .27, cap, .02)) for a, b in delen]; [box(X(x, back) - 18, X(x, back) + 18, top - 22, 332 + zak, back - .14, back + .1, m, .01) for x in ((-120, 520) if vloer else (-120, 40, 200, 360, 520))]; [box(X(x, back) - 24, X(x, back) + 24, top - 34, top - 20, back - .2, back + .16, cap, .02) for x in ((-120, 520) if vloer else (-120, 40, 200, 360, 520))]
        box(-1300, X(-52, back), -900, 332 + zak, back - 5.4, back + .3, surf(*fac, None, 'yz'), 0); box(-1300, X(-52, back) + 8, 300 + zak, 332 + zak, back - 5.42, back + .3, cap, .01)
        gl = surf('glow', '#ffe6b4' if s['warm'] >= 0 else '#dfeeff', e=7.); blk = surf('steel', '#22262c')
        for x in () if vloer else (120, 280):  # lantaarns tegen de muur
            a = X(x, back); tube([(a, top + 40, back), (a, top + 26, back - .5), (a, top + 34, back - .62)], 2.4, blk); lathe(a, top + 62, back - .62, [(3, 28), (14, 20), (18, 6), (17, 6), (3, 24)], blk); ball(a, top + 56, back - .62, 9, gl); L(a, top + 66, back - .7, .4, .4, 90, wc, (a, 330, back - 1.4))
        if key == 'haven' and not vloer: [box(X(x, back), X(x, back) + 210, top - 130 + d, top + 8, back + .8, back + 1.8, surf('metal', c, None, 'xz'), .01) for x, c, d in ((60, '#b04f22', 0), (190, '#226684', -30), (330, '#8a7a2a', 10))]
        elif key == 'tokio' and not vloer: [tube([(X(a, back), y, back - .06), (X(b, back), y, back - .06)], 1.6, surf('glow', c, e=9.)) for a, b, y, c in ((-40, 500, top + 14, s['neon'][0]), (-40, 500, top + 22, s['neon'][1]))]
        # stoep vooraan met een stoeprand; de aankleding staat in plein.py
        rand = q(285); box(-3000, 3400, 327.5, 332, 0, rand, surf(*stoep, ax='xy'), 0); [box(-3000 + i * 95, -3000 + i * 95 + 93, 326.6, 332, rand, rand + .17, surf('plaster', '#cfc5b0'), .008) for i in range(68)]
        from plein import kleed  # n2 tot en met n5: een garage met zoveel verdiepingen; dan staan er alleen vooraan nog bomen en spullen
        if vloer:
            ver = lambda f, i: lambda *a, **k: None if (a[0][0][2] if i < 0 else a[i]) > rand else f(*a, **k); g2 = dict(g, box=ver(box, 4), tube=ver(tube, -1), lathe=ver(lathe, 2), ball=ver(ball, 2), area=ver(area, 2), mesh=lambda v, *a, **k: None if v[0][1] > rand else g['mesh'](v, *a, **k)); kleed(key, s, back, X, q, Z, g2)
            box(X(128, rand), X(272, rand), 327.2, 327.6, 0, rand + .18, surf('plaster', '#56565a' if not dark else '#2c2b36'), 0)  # de uitrit over de stoep
            garage(vloer, key, back, Z, g, m, fac, dark)
        else: kleed(key, s, back, X, q, Z, g)
        L(-300, -500, 1.5, 4, 4, 2600 if not dark else 1500, (1, .93, .82), (250, 330, q(230))); L(500, -400, 4, 5, 3, 900, (.82, .9, 1), (200, 330, q(220))); world((.62, .74, .95), .55 if not dark else .3); cam(); return render(name, .25)
    if view == 'gevel':
        P = {'steeg': 0, 'winkelstraat': 1, 'gracht': 2, 'veilinghuis': 3}.get(key, 1); fac = meer.GEVEL2.get(key) or {'steeg': ('brick', '#8f4a35'), 'winkelstraat': ('brick', '#a5623c'), 'gracht': ('brick', '#74302f'), 'veilinghuis': ('stone', '#cbb68c'), 'warenhuis': ('stone', '#9fb0b2'), 'paleis': ('stone', '#ece2cc'), 'haven': ('metal', '#6a8592'), 'parijs': ('stone', '#d5c8ac'), 'tokio': ('gloss', '#3a3258'), 'cairo': ('stone', '#d3ad72'), 'newyork': ('brick', '#8a3d2f'), 'west': ('planks', '#9c6235'), 'jungle': ('planks', '#4f7444'), 'snoep': ('stripes', '#e58fba'), 'zee': ('gloss', '#1d6d9c'), 'spook': ('brick', '#574680'), 'kerst': ('brick', '#9c2c34'), 'neon': ('gloss', '#2a1e60'), 'ruimte': ('hull', '#9aa3ba')}[key]
        m = surf(*fac, None, 'xz'); stone = surf('plaster', '#cfc5b0'); glow = surf('glow', '#ffbe66', e=.9); inside = surf('plaster', '#c9a068'); ty = -92; aw = meer.LUIFEL2.get(key) or {'steeg': '#2f7d6c', 'winkelstraat': '#a5332a', 'gracht': '#2b4a5e', 'veilinghuis': '#7c1f30', 'warenhuis': '#1d6a72', 'paleis': '#4a2f7d', 'haven': '#d9ae1c', 'parijs': '#7a2740', 'tokio': '#a5281f', 'cairo': '#1c7d7a', 'newyork': '#2a6a44'}.get(key, s['wood'])
        for a in ((24, 40, ty, 288), (246, 266, ty, 288), (358, 376, ty, 288), (40, 246, 250, 288), (40, 246, ty, 92), (266, 358, ty, 92)): box(*a, Z, Z + .3, m, 0)
        # etalage en deuropening van binnen verlicht
        box(38, 248, 88, 252, Z + .55, Z + .6, inside, 0); box(38, 248, 250, 256, Z - .02, Z + .56, surf('wood', s['wood'], None, 'xy'), 0); box(38, 248, 86, 92, Z + .1, Z + .56, inside, 0); [box(a, a + 4, 88, 252, Z + .1, Z + .56, inside, 0) for a in (36, 246)]; L(143, 96, Z + .3, 2., .3, 34, (1, .83, .58), (143, 250, Z + .3)); box(40, 246, 165, 168.5, Z + .06, Z + .4, surf('wood', s['wood'], None, 'xz'), .004)
        box(262, 362, 88, 290, Z + .9, Z + .95, inside, 0); [box(a, a + 3, 88, 290, Z + .1, Z + .95, inside, 0) for a in (263, 358)]; box(262, 362, 286, 292, Z, Z + .95, surf(s['floor'], *s['f'], 'xy'), 0); L(312, 98, Z + .5, .8, .5, 22, (1, .83, .58), (312, 280, Z + .5))
        for a in ((34, 40, 88, 256), (246, 252, 88, 256), (34, 252, 86, 93), (260, 267, 88, 290), (357, 364, 88, 290), (260, 364, 86, 93)): box(*a, Z - .06, Z + .1, woodx, .01)
        box(30, 256, 250, 257, Z - .16, Z + .1, stone, .015); box(34, 252, 257, 286, Z - .05, Z, woodx, .01); [box(a, a + 62, 262, 281, Z - .08, Z - .03, woodx, .015) for a in (42, 112, 182)]
        # bord en luifel
        box(44, 356, 26, 66, Z - .16, Z, woodx, .02); [box(a, b, c, d, Z - .175, Z - .15, gold, .004) for a, b, c, d in ((47, 353, 29, 31), (47, 353, 61, 63), (47, 49, 29, 63), (351, 353, 29, 63))]
        import bpy; U = u; n = 18; cl = [surf('cloth', aw), surf('cloth', '#e6dcc8')]
        for i in range(n): x, x2 = 28 + i * 344 / n, 28 + (i + 1) * 344 / n; P3 = lambda x, y, z: (x * U, z, -y * U); g['mesh']([P3(x, 66, Z - .06), P3(x2, 66, Z - .06), P3(x2, 86, Z - .62), P3(x, 86, Z - .62), P3(x2, 96, Z - .63), P3((x + x2) / 2, 99, Z - .63), P3(x, 96, Z - .63)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], cl[i % 2])
        # bovenverdieping
        win = lambda x, y, ww, hh, lit: (box(x - 4, x + ww + 4, y - 5, y, Z - .08, Z, stone, .008), box(x - 5, x + ww + 5, y + hh, y + hh + 5, Z - .14, Z, stone, .008), box(x, x + ww, y, y + hh, Z - .012, Z, glow if lit else surf('gem', '#1a2a34'), 0), [box(a, b, c, d, Z - .04, Z, surf('enamel', '#e6e0d2') if key not in ('tokio', 'neon', 'spook') else woodx, .004) for a, b, c, d in ((x, x + 3, y, y + hh), (x + ww - 3, x + ww, y, y + hh), (x, x + ww, y, y + 3), (x, x + ww, y + hh - 3, y + hh), (x + ww / 2 - 1.2, x + ww / 2 + 1.2, y, y + hh), (x, x + ww, y + hh * .4, y + hh * .4 + 2))])
        if key in meer.GEVEL2: meer.gevel(key, s, Z, g)
        elif key == 'haven': box(44, 356, -64, -6, Z - .06, Z, surf('metal', '#4a606c', None, 'xz'), .01); [box(a, a + 84, -4, 18, Z - .3, Z, surf('metal', c, None, 'xz'), .01) for a, c in ((60, '#b04f22'), (256, '#226684'))]
        elif key == 'tokio' or key == 'neon':
            [(box(a, a + 40, -56, 18, Z - .22, Z, surf('gem', '#141026'), .02), tube([(a + 4, -52, Z - .24), (a + 36, -52, Z - .24), (a + 36, 14, Z - .24), (a + 4, 14, Z - .24), (a + 4, -52, Z - .24)], 1.1, surf('glow', c, e=9.))) for a, c in ((52, s['neon'][0]), (308, s['neon'][1]))]; [lampset(dict(s, lamp='lantern'), x, -52, Z - .25, 1.5) for x in (124, 162, 200, 238, 276)] if key == 'tokio' else [win(x, -46, 40, 54, 1) for x in (130, 230)]
        else: [win(x, -52, 46, 62, (i * 7 + len(key)) % 3 > 0) for i, x in enumerate((54, 122, 214, 282))]
        if key == 'warenhuis': [box(x - 4, x + 4, -92, 20, Z - .16, Z, gold, .02) for x in (32, 111, 191, 271, 340, 368)]; [box(200 - w, 200 + w, y, y + 14, Z - .1, Z + .4, m, .015) or box(200 - w, 200 + w, y, y + 2, Z - .14, Z + .4, gold, .01) for w, y in ((96, -118), (66, -132), (34, -146))]
        if key == 'paleis':
            for x in (33, 111, 191, 271, 340, 368): lathe(x, 18, Z - .16, [(7, 0), (7, 4), (5, 6), (4.6, 82), (7, 86), (7, 92)], stone)
            [lathe(x, -98, Z - .1, [(2, 0), (3.4, 5), (1.8, 11), (2.6, 14)], stone) for x in range(30, 378, 12)]; box(20, 380, -117, -112, Z - .2, Z + .05, stone, .01); [ball(x, -124, Z - .08, 7, gold) for x in (24, 200, 376)]
        if key in ('gracht', 'veilinghuis', 'parijs', 'warenhuis', 'paleis'): [box(24, 376, a, a + b, Z - c, Z, stone, .012) for a, b, c in ((-98, 8, .22), (18, 5, .1), (-68, 3, .06))]
        elif key in meer.GEVEL2: pass
        elif key == 'cairo': [box(24 + i * 32, 44 + i * 32, -108, -92, Z - .05, Z + .2, m, .01) for i in range(11)]
        else: box(18, 382, -104, -92, Z - .16, Z + .3, woodx if key != 'ruimte' else steel, .015)
        if key == 'parijs': [[box(x - 6, x + 52, 8, 11, Z - .3, Z, surf('steel', '#22262c'), 0), box(x - 6, x + 52, -14, -12, Z - .3, Z - .28, surf('steel', '#22262c'), 0)] + [tube([(x - 5 + i * 5.6, -13, Z - .29), (x - 5 + i * 5.6, 9, Z - .29)], .6, surf('steel', '#22262c')) for i in range(11)] for x in (54, 122, 214, 282)]
        if key == 'newyork': [box(100, 270, y, y + 2, Z - .5, Z, surf('steel', '#1d2024'), 0) for y in (14, -60)]; [tube([(x, 14, Z - .5), (x, -12, Z - .5)], .8, surf('steel', '#1d2024')) for x in range(100, 271, 10)]; [tube([(130 + d, 14, Z - .4), (186 + d, -60, Z - .4)], 1.2, surf('steel', '#1d2024')) for d in (0, 14)]; tube([(100, -12, Z - .5), (270, -12, Z - .5)], 1., surf('steel', '#1d2024'))
        # drie gouden bollen
        tube([(366, 30, Z), (366, 30, Z - .4), (404, 30, Z - .4)], 1.6, surf('steel', '#22262c')); bm = surf('gold', '#d9a432'); [(tube([(x, 30, Z - .4), (x, y - 8, Z - .4)], .6, surf('steel', '#22262c')), ball(x, y, Z - .4, 9.5, bm)) for x, y in ((374, 52), (396, 52), (385, 70))]
        [(tube([(x, 80, Z), (x, 74, Z - .2)], 1.2, gold), ball(x, 82, Z - .2, 6, surf('glow', '#ffdf9c', e=8.)), L(x, 92, Z - .24, .1, .1, 9, (1, .8, .52), (x, 250, Z - .1))) for x in (256, 368)] if not dark else 0
        if fase: bouw.gevel(fase, s, Z, g, m, woodx, stone, gold, aw, inside, dark)
        box(-700, 1100, 288, 296, .1, Z + 2.5, surf(*stoep, ax='xy'), 0); box(24, 376, 284, 289, Z - .22, Z, stone, .012)
        L(-260, -260, .5, 2.2, 2.2, 700 if not dark else 230, (1, .9, .76), (200, 80, Z)); L(200, 40, .3, 4, 2, 70 if not dark else 60, (.8, .88, 1), (200, 100, Z)); world((.62, .74, .95), .5 if not dark else .22); cam(); return render(name, .25)
