# De stad groeit mee met je winkel: hogere gebouwen erachter, lampjes, luchtballonnen en op het hoogste niveau vuurwerk.
# Alles staat in beeldcoordinaten: (x, y) is waar je het ziet, z hoe ver weg het staat.
import math, random
# muren, dak ('plat', 'spits' of 'koepel'), kleur van het dak, kleur van de ramen, hoeveel ramen branden
STIJL = {
    'stad0': (('#c9b8a4', '#9fb0bc', '#d8cfc0'), 'plat', '#8fa3b0', '#ffd28a', .15), 'stad1': (('#c99f84', '#b5785f', '#d6b89c'), 'plat', '#a5603f', '#ffcf87', .3),
    'stad2': (('#80657a', '#6d6290', '#8a5f62'), 'plat', '#5f5570', '#ffcf87', .5), 'stad3': (('#3a3c5c', '#2f3358', '#46406a'), 'plat', '#353a68', '#ffcf87', .55),
    'haven': (('#7f97a8', '#b8c4c8', '#a5563c'), 'plat', '#c97a1e', '#ffe0a0', .3), 'parijs': (('#d8ccb2', '#e2d8c4', '#c9bca0'), 'spits', '#5a6a7a', '#ffd28a', .3),
    'tokio': (('#2b2a44', '#353052', '#3a2f5c'), 'plat', '#ff5fa8', '#bfe6ff', .6), 'cairo': (('#d9b27a', '#c99a5e', '#e6c994'), 'koepel', '#2fa3a0', '#ffd28a', .3),
    'newyork': (('#8f7a6c', '#6e6a72', '#a0674c'), 'spits', '#b8b4ac', '#ffce84', .45), 'londen': (('#8fa0a8', '#a59a86', '#7f8f98'), 'spits', '#4a5a66', '#ffe0a0', .3),
    'berlijn': (('#a5a098', '#8f9aa0', '#b5a890'), 'plat', '#c9443a', '#ffe0a0', .3), 'venetie': (('#d98a62', '#ead2a4', '#c96a54'), 'koepel', '#7f8f94', '#ffce84', .4),
    'istanbul': (('#e6cfa0', '#d9b48c', '#c98a62'), 'koepel', '#5f8f9a', '#ffce84', .4), 'athene': (('#f1efe8', '#e6e2d6', '#f4f0e4'), 'koepel', '#2f6db5', '#ffe0a0', .3),
    'mumbai': (('#d8a07a', '#c98a90', '#e0c090'), 'koepel', '#d9a43a', '#ffce84', .4), 'sydney': (('#9fb8c4', '#c4d0d0', '#8aa4b0'), 'plat', '#f4efe2', '#ffe0a0', .25),
    'rio': (('#e8c23a', '#d8574a', '#4aa0b5'), 'plat', '#2f9a5c', '#ffe0a0', .3), 'lasvegas': (('#3a1a3c', '#4a1c30', '#2a2048'), 'plat', '#ffcf4a', '#ffb03a', .6),
    'west': (('#a5683c', '#8a5230', '#c08a54'), 'spits', '#6b3f24', '#ffce84', .4), 'jungle': (('#8a6a40', '#6f5534', '#9c7c4c'), 'spits', '#a59048', '#ffd28a', .4),
    'snoep': (('#f2a3c7', '#a8e2d0', '#f7dc9a'), 'koepel', '#d93a6c', '#fff3c0', .4), 'zee': (('#d9736a', '#4fa0a8', '#c98ac0'), 'koepel', '#e0a030', '#c8fff4', .5),
    'spook': (('#4a4066', '#3c3456', '#564a70'), 'spits', '#2a2440', '#ff9a3d', .4), 'kerst': (('#9c4f3c', '#7f3f34', '#b56a4c'), 'spits', '#f2f6ff', '#ffd060', .5),
    'neon': (('#1f1c3a', '#2a2050', '#181830'), 'plat', '#33d8ff', '#ff2f92', .6), 'ruimte': (('#c9d0e6', '#a5b0d0', '#8f9ac4'), 'koepel', '#5cc8ff', '#bfe6ff', .5)
}
VUUR = ('#ffd24a', '#ff5a6a', '#6ad0ff', '#8cff9a', '#ff9af0')
def groei(name, n, h, g):
    box, tube, lathe, ball, surf = (g[k] for k in 'box tube lathe ball surf'.split()); G, tower = h['G'], h['tower']
    muren, dak, dakk, raam, aan = STIJL[name]; rnd = random.Random(name + 'groei'); nacht = name in ('stad2', 'stad3', 'tokio', 'neon', 'lasvegas', 'spook', 'ruimte', 'zee')
    X = lambda x, z: 200 + (x - 200) * z / 25; Y = lambda y, z: 205 + (y - 205) * z / 25; glow = lambda c, e=6.: surf('glow', c, e=e)
    def gebouw(x, w, top, z):
        a, b, t, k = X(x, z), w * z / 25, Y(top, z), z / 25; w0 = rnd.choice(muren)
        tower(a, b, t, z, w0, aan, raam, 1.6 if nacht else 1., 3., None, 268); m, r = surf('metal' if dak == 'koepel' else 'plaster', dakk), a + b / 2
        if dak == 'spits': lathe(r, t, z + 1.5, [(b * .72, 0), (b * .1, b * 1.1), (.2, b * 1.7)], m, 4); ball(r, t - b * 1.7, z + 1.4, 2.4 * k, glow('#ffe6a0', 5))
        elif dak == 'koepel': lathe(r, t, z + 1.5, [(b * .5 * math.cos(i * .157), b * .55 * math.sin(i * .157)) for i in range(11)], m, 24); tube([(r, t - b * .5, z + 1.5), (r, t - b * .95, z + 1.5)], 1.2 * k, m)
        else: box(a - 2 * k, a + b + 2 * k, t - 4 * k, t, z - .2, z + 3.2, m, 0); tube([(r, t, z + 1), (r, t - b * .7, z + 1)], .9 * k, m); ball(r, t - b * .7, z + 1, 2.2 * k, glow('#ff5a4a', 7))
    # links en rechts van de winkel zie je vooral deze twee stroken; daar komt het hoogste te staan
    plekken = [(262, 26), (296, 30), (332, 24), (70, 28), (106, 26), (36, 24), (140, 22), (232, 22), (-6, 26), (372, 26)]; hoog = (0, 118, 84, 52)[n]
    for laag in range(n):
        z = 96 + laag * 8 if name in ('rio', 'sydney', 'ruimte') else 82 + laag * 8
        for i, (x, w) in enumerate(plekken):
            if n == 1 and i % 2: continue
            gebouw(x + rnd.uniform(-6, 6) + laag * 9, w, hoog + (n - 1 - laag) * 30 + rnd.uniform(-10, 22) + (i > 5) * 14, z)
    # een snoer lampjes over de hele breedte, en bij elke stap een tweede en derde
    for s in range(n):
        z, y0 = 21 + s * 1.5, 176 - s * 22
        for a in range(-60, 460, 65):
            pts = [(X(a + t * 6.5, z), Y(y0 + 13 * math.sin(t / 10 * math.pi), z), z) for t in range(11)]; tube(pts, .35, G('#2a2430')); [ball(*pts[t], 1.5, glow(('#ffe0a0', '#ffd24a', '#ff9a8a', '#9ae0ff')[(t // 2 + s) % 4], 5)) for t in range(1, 11, 2)]
    # luchtballonnen
    if n > 1:
        for i, (x, y, r) in enumerate(((282, 74, 13), (118, 60, 15)) if n == 2 else ((322, 66, 11), (84, 74, 12), (250, 92, 9))):
            z = 34; k = z / 25; c = surf('enamel', ('#d8413a', '#e8b52f', '#3a7ac0')[i]); bx, by = X(x, z), Y(y, z); r *= k
            lathe(bx, by, z, [(r * .22, -r * 1.35), (r * .7, -r * .7), (r, 0), (r * .92, r * .45), (r * .55, r * .85), (.1, r)], c, 20); lathe(bx, by, z - .02, [(r * 1.015, -r * .12), (r * 1.015, r * .14)], surf('enamel', '#f4efe2'), 20)
            box(bx - r * .2, bx + r * .2, by + r * 1.6, by + r * 1.95, z - r * .01, z + r * .01, G('#7a5230'), 0); [tube([(bx + s * r * .2, by + r * 1.3, z), (bx + s * r * .18, by + r * 1.6, z)], .4, G('#3a2a1c')) for s in (-1, 1)]
    # vuurwerk
    if n > 2:
        for i, (x, y, r) in enumerate(((292, 30, 21), (108, 28, 22), (340, 34, 15), (62, 40, 15), (200, 22, 18))):
            z = 32; c = VUUR[i]; r *= z / 25; bx, by = X(x, z), Y(y, z)
            for ring, q in ((14, 1.), (9, .58)):
                for t in range(ring): a = t * 2 * math.pi / ring + i; dx, dy = math.cos(a) * r * q, math.sin(a) * r * q; tube([(bx + dx * .3, by + dy * .3, z), (bx + dx, by + dy + r * .05, z)], .9, glow(c, 1.3)); ball(bx + dx, by + dy + r * .05, z, 1.5, glow(c, 2.2))
