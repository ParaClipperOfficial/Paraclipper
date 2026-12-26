# Het uitzicht achter het raam, per stad en per thema, met doorzichtige lucht. Gebruik: python3 uitzichten.py <uitmap> [namen]
import sys, math, random
A = sys.argv[:]; sys.argv = [A[0], A[1]]
import rooms as R, bpy, bmesh, meer, stadgroei
from rooms import *
def go(name):
    vol, _, n = name.partition('-n'); name = vol; n = int(n or 0)  # haven-n2: dezelfde plek, twee stappen gegroeid
    R.reset(); R.BATCH = {}; R.U = u = .05; F, Z = 500, 25.; rnd = random.Random(name); H = 214; day = (1, .93, .8); G = lambda c, r=.8: surf('plaster', c)
    def sun(e, c, x=-900, y=-700, z=2): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = .03; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = (Vector((0, 25, 0)) - Vector((x * u, z, -y * u))).to_track_quat('-Z', 'Y').to_euler()
    ground = lambda m, y=262, z0=6, z1=300: box(-6000, 6400, y, y + 40, z0, z1, m, 0)
    def tower(x, w, top, z, wall, lit=.5, glowc='#ffd28a', e=1.6, d=3., neon=None, base=275):
        box(x, x + w, top, base, z, z + d, G(wall), 0); n = max(2, int(w / 6)); gl, dk = surf('glow', glowc, e=e), surf('gem', '#1c2a38'); s = w / n
        for r in range(int((base - top - 8) / 9)):
            for c in range(n): box(x + s * c + s * .22, x + s * c + s * .78, top + 5 + r * 9, top + 10.5 + r * 9, z - .04, z, gl if rnd.random() < lit else dk, 0)
        if neon: tube([(x + w * .5, top + 8, z - .3), (x + w * .5, top + 8 + rnd.uniform(18, 40), z - .3)], 1.8, surf('glow', neon, e=8.))
    def tree(x, y, z, h, c='#3c6b35', trunk='#5a4030'): lathe(x, y, z, [(h * .05, 0), (h * .04, h * .5)], G(trunk)); [ball(x + rnd.uniform(-.22, .22) * h, y - h * rnd.uniform(.5, .9), z + rnd.uniform(-.2, .2) * h * u, h * rnd.uniform(.14, .22), surf('leaf', c)) for _ in range(9)]
    def palm(x, y, z, h):
        tube([(x, y, z), (x + h * .06, y - h * .5, z), (x + h * .14, y - h, z)], h * .025, G('#7a5a3a')); t = (x + h * .14, y - h)
        for i in range(11): a = i * 2 * math.pi / 11; dx, dz = math.cos(a), math.sin(a); P = [(t[0] + dx * h * .42 * k, t[1] - h * (.16 * math.sin(k * 2.6) - .22 * k * k), z + dz * h * .42 * k * u) for k in (0, .3, .6, 1)]; vs = [((q[0] - dz * w * sg) * u, q[2] + dx * w * sg * u, -q[1] * u) for q, w in zip(P, (h * .01, h * .06, h * .055, .1)) for sg in (-1, 1)]; mesh(vs, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)], surf('leaf', '#3f7a3a'), 0, True)
    def pine(x, y, z, h, c='#234d33', snow=False): lathe(x, y, z, [(h * .04, 0), (h * .04, h * .2)], G('#4a3426')); [lathe(x, y, z, [(h * (.27 - i * .055), h * (.14 + i * .19)), (.1, h * (.42 + i * .19))], surf('leaf', c), 14) for i in range(4)]; snow and [lathe(x, y, z, [(h * (.2 - i * .05), h * (.24 + i * .19)), (.1, h * (.435 + i * .19))], G('#eef3fa'), 14) for i in range(3, 4)]
    world((.6, .72, .95), .55); exp = .1
    if name.startswith('stad'):
        i = int(name[4]); W = [('#c9b8a4', '#9fa9b0', '#b58a70', '#d8cfc0'), ('#c99f84', '#a08a88', '#b5785f', '#d6b89c'), ('#80657a', '#5f5570', '#8a5f62', '#75607c'), ('#3a3c56', '#2f3350', '#46405a', '#353a58')][i]
        for layer, (z, lo, hi) in enumerate(((60, 40, 112), (38, 96, 146), (27, 146, 186))):
            x = -900 * z / 25
            while x < 1300 * z / 25: w = rnd.uniform(34, 62) * z / 30; X = 200 + (x - 200); tower(X, w, 200 - (200 - rnd.uniform(lo, hi)) * z / 25 * .9, z, rnd.choice(W), (.04, .1, .35, .45)[i], '#ffcf87', (.8, 1, 1.4, 1.8)[i]); x += w + rnd.uniform(0, 8)
        ground(surf('stone', '#8b8784', None, 'xy'), 268); [tree(x, 270, 22, 44, ('#4a7a3c', '#5f6a35', '#3a4a3c', '#1f3030')[i]) for x in range(-260, 700, 90)]
        sun((3.2, 3., 1.1, .25)[i], ((1, .95, .86), (1, .72, .46), (1, .5, .4), (.6, .7, 1))[i], (-900, -1600, -1800, -700)[i], (-900, -500, -150, -900)[i]); world(((.6, .72, .95), (.85, .62, .5), (.42, .3, .5), (.12, .14, .32))[i], (.6, .5, .4, .4)[i])
    elif name == 'haven':
        ground(surf('gloss', '#2f5a70', None, 'xy') if 0 else surf('sea', '#234a5e'), 250); [box(x, x + 500, 246, 290, 14, 21, surf('concrete', '#8a8d8e'), 0) for x in (-700,)]; m, w = G('#b03a28'), G('#e6e4dc'); z = 40
        box(20, 420, 226, 256, z, z + 5, G('#24333f'), .1); box(24, 416, 222, 227, z, z + 5, m, 0); box(340, 396, 160, 224, z + .5, z + 4.5, w, .1); [box(344 + i * 9, 350 + i * 9, 166, 171, z + .4, z + .6, surf('gem', '#1c2a38'), 0) for i in range(6)]
        [box(36 + i * 34, 68 + i * 34, 222 - (j + 1) * 15, 222 - j * 15, z + .4, z + 4, surf('metal', rnd.choice(['#b04f22', '#2a6484', '#3d7a52', '#b8962e', '#8a3030', '#b8bcc0'])), .02) for i in range(9) for j in range(rnd.randint(2, 4))]
        cr = surf('enamel', '#c97a1e')
        for X, zz in ((250, 30), (-10, 34), (480, 32)): [tube([(X + a, 262, zz + b), (X + a * .8, 70, zz + b)], 3, cr) for a in (-24, 24) for b in (0, 2)]; tube([(X - 150, 70, zz + 1), (X + 90, 70, zz + 1)], 4, cr); tube([(X, 30, zz + 1), (X - 130, 70, zz + 1)], 1.2, cr); tube([(X, 30, zz + 1), (X + 80, 70, zz + 1)], 1.2, cr); tube([(X - 20, 70, zz + 1), (X, 30, zz + 1), (X + 20, 70, zz + 1)], 2.4, cr); tube([(X - 90, 70, zz + 1), (X - 90, 130, zz + 1)], .7, G('#222')); box(X - 108, X - 72, 130, 146, zz + .4, zz + 1.6, surf('metal', '#2a6484'), .02)
        sun(3., (1, .92, .8))
    elif name == 'parijs':
        ground(surf('leaf', '#5f7f45'), 264); z = 60; ir = surf('steel', '#6b5442'); k = z / 25; P = lambda h: 88 * math.exp(-h * 3.1) * .55 + 4; T0, HT = 262, 440
        for a in range(4):
            sx, sy = ((-1, -1), (1, -1), (1, 1), (-1, 1))[a]; sx2, sy2 = ((1, -1), (1, 1), (-1, 1), (-1, -1))[a]; pts = [(200 + sx * P(h / 24) * k / 2.2, T0 - HT * h / 24, z + sy * P(h / 24) * k / 2.2 * u) for h in range(25)]; tube(pts, 2.6, ir)
            for h in range(24): p, q = P(h / 24) * k / 2.2, P((h + 1) / 24) * k / 2.2; (tube([(200 + sx * p, T0 - HT * h / 24, z + sy * p * u), (200 + sx2 * q, T0 - HT * (h + 1) / 24, z + sy2 * q * u)], 1.1, ir), tube([(200 + sx2 * p, T0 - HT * h / 24, z + sy2 * p * u), (200 + sx * q, T0 - HT * (h + 1) / 24, z + sy * q * u)], 1.1, ir)) if h > 3 else 0
        [box(200 - w, 200 + w, y, y + 7, z - w * u, z + w * u, ir, .1) for w, y in ((62, 176), (32, 96), (12, -168))]
        for sd in (-1, 1):
            for i in range(7): zz = 26 + i * 6; x = 200 + sd * (150 + i * 6); x2 = x + sd * 120; box(min(x, x2), max(x, x2), 130 - i * 9, 270, zz, zz + 5.8, surf('stone', '#d8ccb2', None, 'xz'), .02); box(min(x, x2) - 3, max(x, x2) + 3, 104 - i * 10, 130 - i * 9, zz + .3, zz + 5.6, G('#4a5560'), .3); [box(min(x, x2) + 8 + c * 19, min(x, x2) + 17 + c * 19, 140 - i * 9 + r * 26, 158 - i * 9 + r * 26, zz - .04, zz, surf('gem', '#23323e'), 0) for c in range(6) for r in range(4)]
        [tree(x, 268, 30 + abs(x - 200) * -.03, 46, '#4f7a3f') for x in (110, 135, 262, 290)]; sun(3.2, day)
    elif name == 'cairo':
        ground(surf('sand', '#d3a766', '#c2935a'), 246); [lathe(x, y, z, [(w, 0), (.5, w * 1.25)], surf('stone', '#cfa25e', None, 'xz'), 4) for x, y, z, w in ((130, 247, 60, 190), (430, 247, 80, 170), (-190, 247, 90, 150))]; [palm(x, 268, z, h) for x, z, h in ((150, 22, 92), (250, 24, 74), (-40, 22, 90), (380, 22, 104))]; [box(x, x + w, 236 - h, 262, 34, 37, surf('plaster', '#d9b98a'), .05) for x, w, h in ((20, 50, 24), (80, 40, 34), (290, 60, 28), (360, 44, 40))]; sun(4., (1, .86, .62), -1400, -500, 4)
    elif name == 'newyork':
        for z, lo, hi in ((60, 40, 110), (40, 90, 140), (29, 140, 180)):
            x = -900 * z / 25
            while x < 1300 * z / 25: w = rnd.uniform(38, 66) * z / 32; tower(x, w, 200 - (200 - rnd.uniform(lo, hi)) * z / 25 * .9, z, rnd.choice(['#8f7a6c', '#6e6a72', '#a0674c', '#58616e']), .4, '#ffce84', 1.4); x += w + rnd.uniform(0, 6)
        [tower(200 - w, w * 2, y, 52 + i * .2, '#a89a8c', .45, '#ffce84', 1.4, 6) for i, (w, y) in enumerate(((60, 60), (44, 0), (28, -50)))]; lathe(200, -50, 55, [(16, 0), (12, 26), (4, 34), (1, 90), (.2, 130)], surf('steel', '#b8b4ac')); ground(surf('sea', '#3a5564'), 266); sun(2.6, (1, .66, .42), -1700, -260)
    elif name == 'tokio' or name == 'neon':
        ne = ['#ff3d96', '#2fd0ea', '#ffb03a', '#7dff9a', '#ff5a3d'] if name == 'tokio' else ['#ff2f92', '#33d8ff', '#a45cff']
        for z, lo, hi in ((60, 20, 100), (40, 80, 136), (28, 136, 184)):
            x = -900 * z / 25
            while x < 1300 * z / 25: w = rnd.uniform(34, 60) * z / 32; tower(x, w, 200 - (200 - rnd.uniform(lo, hi)) * z / 25 * .9, z, rnd.choice(['#2b2a44', '#232238', '#353052']), .5, rnd.choice(['#ffd9a0', '#bfe6ff']) if name == 'tokio' else rnd.choice(ne), 1.5, neon=rnd.choice(ne)); x += w + rnd.uniform(0, 6)
        ground(surf('gloss', '#1c1a2c', None, 'xy'), 268); r = surf('enamel', '#b8301f')
        if name == 'tokio': [lathe(x, 276, 22, [(5.5, 0), (4.5, 96)], r) for x in (152, 248)]; box(128, 272, 170, 180, 21.8, 22.2, r, .05); box(140, 260, 194, 201, 21.85, 22.15, r, .03)
        sun(.3, (.7, .75, 1)); world((.2, .16, .4), .5); exp = .3
    elif name == 'west':
        ground(surf('sand', '#c98a4e', '#b5713a'), 240); [lathe(x, 246, z, [(w * 1.35, 0), (w * 1.1, h * .35), (w, h * .4), (w * .96, h * .95), (w * .85, h)], surf('concrete', c), 11) for x, z, w, h, c in ((90, 70, 110, 230, '#a5522f'), (330, 85, 90, 270, '#b05f38'), (-190, 80, 160, 200, '#a5522f'), (640, 75, 170, 210, '#a5522f'))]; cg = surf('leaf', '#4f7040')
        for x, z, h in ((165, 21, 92), (244, 26, 56), (-10, 24, 80), (400, 23, 100)): tube([(x, 272, z), (x, 272 - h, z)], h * .075, cg); ball(x, 272 - h, z, h * .075, cg); [(tube([(x, 272 - h * a, z), (x + s * h * .24, 272 - h * a, z), (x + s * h * .24, 272 - h * b, z)], h * .05, cg), ball(x + s * h * .24, 272 - h * a, z, h * .05, cg), ball(x + s * h * .24, 272 - h * b, z, h * .05, cg)) for s, a, b in ((-1, .4, .72), (1, .52, .86))]
        sun(3.6, (1, .74, .46), -1500, -420)
    elif name == 'jungle':
        ground(surf('sea', '#2f6a5c'), 262); rk = surf('concrete', '#5c5a4a'); [box(x, x2, y, 270, 45, 60, rk, 2.) for x, x2, y in ((-700, 150, -40), (252, 1100, -70), (100, 300, 10))]; wt = surf('glow', '#dff2f4', e=.55); box(172, 232, 8, 268, 44, 45, wt, .3); [ball(200 + rnd.uniform(-60, 60), 262 - rnd.uniform(0, 12), 43, rnd.uniform(6, 14), wt) for _ in range(20)]
        for _ in range(230): x = rnd.uniform(-420, 820); (abs(x - 200) > 46) and ball(x, rnd.uniform(20, 268), rnd.uniform(34, 43), rnd.uniform(9, 24), surf('leaf', rnd.choice(['#2f6a35', '#418046', '#24552b', '#55904a'])), .7)
        [palm(x, 280, 21, h) for x, h in ((136, 130), (262, 112), (20, 140), (400, 130))]; sun(2.8, (1, .97, .84))
    elif name == 'snoep':
        ground(surf('plaster', '#f2b9d3'), 262); [ball(x, 330, z, r, surf('plaster', c), .5) for x, z, r, c in ((60, 50, 240, '#f4c3da'), (380, 55, 270, '#b9e8d6'), (-260, 52, 250, '#c8e6f2'), (700, 52, 250, '#f7dcae'))]
        for x, z, h, c in ((160, 23, 120, '#d93a4c'), (232, 27, 150, '#7a56d8'), (196, 21, 70, '#f0b030'), (30, 25, 140, '#3aa88c'), (360, 24, 130, '#e8609a')): tube([(x, 278, z), (x, 278 - h, z)], 1.8, G('#fff')); R.flush(); o = lathe(0, 0, 0, [(.1, 5), (h * .2, 4.4), (h * .235, 0), (h * .2, -4.4), (.1, -5)], surf('gem', c)); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x * u, z, -(278 - h) * u); tube([(x + (4 + t * h * .0105) * math.cos(t * .5), 278 - h + (4 + t * h * .0105) * math.sin(t * .5), z - .3) for t in range(20)], 1.3, G('#fff6fa'))
        sun(2.6, (1, .95, .92))
    elif name == 'zee':
        ground(surf('sand', '#c9b483', '#b59f70'), 258); [ball(x, 268, z, r, surf('concrete', '#4a6670'), .7) for x, z, r in ((-60, 40, 60), (330, 44, 80), (520, 36, 50))]
        for x, z, h, c in ((150, 22, 70, '#c9506a'), (172, 24, 54, '#8a56c0'), (246, 22, 64, '#d9733a'), (20, 24, 80, '#c9506a'), (380, 24, 70, '#d9a03a')): [tube([(x, 276, z), (x + a * h * .12, 276 - h * .5, z), (x + a * h * .2 + rnd.uniform(-4, 4), 276 - h * (.75 + rnd.random() * .3), z + rnd.uniform(-.4, .4))], h * .035, surf('petal', c)) for a in range(-3, 4)]
        for x, y, z, r, c in ((160, 90, 24, 13, '#e0a030'), (232, 140, 22, 11, '#d9563a'), (196, 60, 30, 14, '#3a8ac0'), (40, 110, 24, 15, '#e0a030'), (350, 80, 26, 15, '#d9563a')): b = ball(x, y, z, r, surf('gem', c), .62); mesh([((x + r * .8) * u, z, -y * u), ((x + r * 1.8) * u, z, -(y - r * .6) * u), ((x + r * 1.8) * u, z, -(y + r * .6) * u)], [(0, 1, 2)], surf('gem', c)); ball(x - r * .6, y - r * .12, z - r * .45 * u, r * .1, surf('gem', '#0a0a10'))
        sun(1.8, (.6, .85, 1), 200, -1500, 20); world((.2, .5, .75), .7)
    elif name == 'spook':
        ground(G('#2a2436'), 262); [ball(200, 420, 48, 300, G('#2b2438'), .75)]; w = surf('stone', '#4c4462', None, 'xz'); g = surf('glow', '#ff9a3d', e=3.); box(140, 268, 140, 240, 44, 48, w, .05); [(lathe(x, 240, 44, [(r, 0), (r, h), (r * 1.2, h), (.2, h + r * 2.6)], w, 12), box(x - 3, x + 3, 240 - h + 12, 240 - h + 24, 44 - r * u - .1, 44, g, .05)) for x, r, h in ((130, 20, 150), (278, 18, 130), (204, 24, 190))]; [box(x, x + 9, 170, 188, 43.9, 44, g, 0) for x in (165, 185, 225, 243)]; ball(250, 20, 200, 180, surf('glow', '#f2e6bf', e=1.3))
        for x in (60, 330, 380, 10): [tube([(x, 276, 24), (x + a * 6, 200, 24), (x + a * 24, 160 - rnd.random() * 30, 24)], 2.2, G('#17131f')) for a in (-1.6, -.6, .5, 1.5)]
        sun(.8, (.6, .6, 1), 900, -900); world((.2, .15, .35), .5); exp = .3
    elif name == 'kerst':
        ground(G('#e9eff8'), 258); [ball(x, 420, 60, 300, G('#dde6f3'), .75) for x in (-200, 200, 640)]
        for x, z in ((-90, 40), (60, 44), (258, 42), (420, 40)): box(x, x + 90, 190, 264, z, z + 4, surf('brick', '#8a4a38', None, 'xz'), .03); mesh([((x - 8) * u, z - .3, -190 * u), ((x + 98) * u, z - .3, -190 * u), ((x + 45) * u, z - .3, -140 * u), ((x - 8) * u, z + 4, -190 * u), ((x + 98) * u, z + 4, -190 * u), ((x + 45) * u, z + 4, -140 * u)], [(0, 1, 2), (0, 2, 5, 3), (1, 4, 5, 2)], G('#f2f6fc')); [box(x + a, x + a + 14, 206, 226, z - .05, z, surf('glow', '#ffc873', e=3.), 0) for a in (12, 38, 64)]
        [pine(x, 274, z, h, snow=True) for x, z, h in ((150, 22, 110), (236, 25, 90), (10, 23, 120), (350, 23, 130), (190, 34, 90))]; [ball(150 + math.sin(t * 2.4) * (26 - t * 1.1), 256 - t * 4, 21.4, 1.5, surf('glow', rnd.choice(['#ff5a4a', '#ffd060', '#7ad0ff']), e=5.)) for t in range(20)]; sun(1.2, (.8, .86, 1)); world((.45, .55, .85), .6)
    elif name == 'ruimte':
        [ball(rnd.uniform(-1500, 1900), rnd.uniform(-1100, 1200), 100, rnd.uniform(1, 3), surf('glow', '#ffffff', e=4.)) for _ in range(220)]; ball(240, 120, 40, 60, surf('concrete', '#c08a5a')); R.flush(); rg = lathe(0, 0, 0, [(82, 0), (120, .5), (120, 0)], surf('plaster', '#d9c39a'), 64); rg.location = (240 * u, 40, -120 * u); rg.rotation_euler = (.35, .3, 0); ball(140, 220, 30, 22, surf('concrete', '#5a86b0')); ball(-150, 60, 60, 90, surf('concrete', '#6a5a9a')); ball(560, 240, 60, 110, surf('concrete', '#4a7a80')); sun(4.5, (1, .96, .9), -1600, -500, -4); world((.02, .02, .05), .3)
    else: exp = meer.uitzicht(name, dict(locals()), globals())
    if n: stadgroei.groei(name, n, dict(locals()), globals())
    camera(F, -20, -6, 420, 296, 200, 205, (200 * u, 0, -205 * u)); render('uit-' + name + (f'-n{n}' if n else ''), exp, 14)
_s = R.surf
def surf(k, c, *a, **q):
    if k == 'sea':
        if ('sea', c) not in R.MATS: t = T('sea'); n = t.noise(t.scale((.35, 1.2, 1)), 1.6, 5); t.bump(n, .35, .8); R.MATS[('sea', c)] = t.out(col(c), .12)
        return R.MATS[('sea', c)]
    return _s(k, c, *a, **q)
for n in A[2].split(',') if len(A) > 2 else 'stad0 stad1 stad2 stad3 haven parijs tokio cairo newyork west jungle snoep zee spook kerst neon ruimte'.split(): go(n)
