# De ondergrondse plekken van de opgravingen: per plek een zaal met drie gangen, het diepe deel daaronder (met lichtgevende kristallen) en een schatkamer.
# Gebruik: python3 graf.py <uitmap> [gang:romeins diep:maya schat:verzonken ...]
import sys, math, random
A = sys.argv[:]; sys.argv = [A[0], A[1]]
import rooms as R
from rooms import *
# muur, vloer, plafond, licht, lichtkleur van de fakkels
SITE = {
 'romeins': dict(muur=('stone', '#a89474'), vloer=('mosaic', '#d9c8a4', '#7a3a2c'), dak=('stone', '#8a7a60'), licht=(1, .74, .44), vlam='#ffb050', waas=(.5, .42, .34)),
 'viking':  dict(muur=('planks', '#6a4a2e'), vloer=('sand', '#5a4632', '#4a3a2a'), dak=('planks', '#4a3420'), licht=(1, .66, .36), vlam='#ff9a3c', waas=(.36, .36, .42)),
 'jungle':  dict(muur=('stone', '#6f7a58'), vloer=('stone', '#6a6f52'), dak=('stone', '#4f5a42'), licht=(.86, 1, .66), vlam='#e8e060', waas=(.3, .46, .34)),
 'egypte':  dict(muur=('stone', '#d0a562'), vloer=('sand', '#d8b272', '#c49a5a'), dak=('stone', '#b08a50'), licht=(1, .78, .42), vlam='#ffb848', waas=(.56, .42, .26)),
 'stonehenge': dict(muur=('concrete', '#8d8a7a'), vloer=('sand', '#7d7a5e', '#5f6a44'), dak=('concrete', '#6a6656'), licht=(1, .8, .56), vlam='#ffc060', waas=(.34, .4, .46)),
 'maya':    dict(muur=('stone', '#cdbf9c'), vloer=('stone', '#b5a684'), dak=('stone', '#a89a7a'), licht=(1, .72, .44), vlam='#ff8a3c', waas=(.46, .4, .32)),
 'verzonken':    dict(muur=('marble', '#5f8f9a'), vloer=('sand', '#6f8f8a', '#5a7a7a'), dak=('stone', '#3a5f6a'), licht=(.5, .92, 1), vlam='#5ff0ff', waas=(.16, .42, .52)),
}
KRISTAL = {'romeins': '#ff9a4a', 'viking': '#7ad8ff', 'stonehenge': '#b58aff', 'jungle': '#7aff9a', 'maya': '#3affd0', 'egypte': '#ffd23f', 'verzonken': '#ff7ad8'}
donker = lambda s, f=.62: {**s, **{q: (s[q][0], *['#' + ''.join('%02x' % int(int(c[i:i + 2], 16) * f) for i in (1, 3, 5)) for c in s[q][1:]]) for q in ('muur', 'vloer', 'dak')}}
def zaal2(soort, k):
    R.reset(); R.U = u = .011; F, Z = 520, 5.72; diep = soort == 'diep'; s = donker(SITE[k]) if diep else SITE[k]; rnd = random.Random(k); goud = surf('gold', '#d9a432'); muur = surf(*s['muur'], None, 'xz'); zij = surf(*s['muur'], None, 'yz'); vlam = surf('glow', s['vlam'], e=9.); ijz = surf('steel', '#2a2624')
    ring = lambda x, y, z, r, d, m, n=24: tube([(x + r * math.cos(i * 6.2832 / n), y - r * math.sin(i * 6.2832 / n), z) for i in range(n + 1)], d, m)
    L = lambda x, y, z, sx, sy, e, c=None, aim=None: area(x, y, z, sx, sy, e, c or s['licht'], aim)
    box(-520, 920, 288, 300, .3, Z + 5, surf(s['vloer'][0], *s['vloer'][1:], ax='xy'), 0); box(-520, 920, -300, -170, .3, Z + 5, surf(*s['dak'], None, 'xy'), 0)
    X = (66, 200, 334) if soort != 'schat' else ()
    deur = [(x - 40, x + 40) for x in X]; a = -520
    for b0, b1 in deur + [(920, 920)]: box(a, b0, -300, 290, Z, Z + .5, muur, 0); a = b1
    for i, (b0, b1) in enumerate(deur):
        box(b0, b1, -300, 118, Z, Z + .5, muur, 0); [box(q, q + 3, 100, 290, Z + .4, Z + 4.5, zij, 0) for q in (b0 - 3, b1)]; box(b0, b1, 100, 104, Z + .4, Z + 4.5, muur, 0); box(b0, b1, 100, 290, Z + 4.4, Z + 4.5, muur, 0)
        L((b0 + b1) / 2, 112, Z + 2.6, .5, .5, (26, 34, 20)[i], None if i < 2 else (1, .4, .3), ((b0 + b1) / 2, 290, Z + 2.4))
    [box(q, q + 4, -300, 292, .3, Z + .2, zij, 0) for q in (-212, 608)]
    def fakkel(x, y, z=Z, e=52):
        tube([(x, y + 30, z - .1), (x, y + 6, z - .22)], 3.4, surf('wood', '#4a3018') if k != 'verzonken' else goud); lathe(x, y + 8, z - .22, [(4, 0), (7, 8), (6, 8)], ijz if k != 'verzonken' else goud); [ball(x + a, y - b, z - .22, r, vlam, 1.5) for a, b, r in ((0, 6, 6.5), (-3, 2, 4.4), (3, 1, 4.4), (1, 15, 3.4))]; L(x, y - 8, z - .5, .25, .25, e, None, (x, 200, z - 1.4))
    fx = ((133, 150), (267, 150), (-20, 140), (420, 140)) if X else ((20, 120), (380, 120)); [fakkel(x, y, Z - (.3 if k == 'viking' and X else 0), 90 if k == 'viking' else 52) for x, y in fx]
    puin = lambda x, z, n, c: [ball(x + rnd.uniform(-34, 34), 288 - rnd.uniform(0, 8), z + rnd.uniform(-.3, .3), rnd.uniform(4, 13), surf('concrete', c), .75) for _ in range(n)]
    def munten(x, z, r, n): [lathe(x + rnd.gauss(0, r * .45), 288 - max(0, (1 - rnd.random() ** .5)) * r * .55, z + rnd.gauss(0, r * .4) * u, [(.1, 0), (3.6, 0), (3.6, 1.2), (.1, 1.2)], goud, 10) for _ in range(n)]; ball(x, 294, z, r * .8, goud, .5)
    if k == 'romeins':
        st = surf('stone', '#c9b48c', None, 'xz'); [lathe(x, 290, Z - .5, [(20, 0), (20, 8), (13, 14), (12, 200), (20, 212), (22, 226)], surf('marblew', '#d9cbb0')) for x in ((-2, 133 - 0, 267, 402) if not X else (-4, 404))]
        for b0, b1 in deur: [box(b0 + 40 + 46 * math.cos(a) - 7, b0 + 40 + 46 * math.cos(a) + 7, 122 - 34 * math.sin(a) - 8, 122 - 34 * math.sin(a) + 8, Z - .1, Z + .05, st, .02) for a in [i * .3927 for i in range(9)]]
        box(-210, 606, 70, 78, Z - .08, Z, st, .01); [box(-206 + i * 24, -194 + i * 24, 54, 66, Z - .04, Z, surf('gem', '#7a2a24' if i % 2 else '#c9a45a'), .004) for i in range(34)]; puin(-60, Z - 1.1, 9, '#a08e70'); puin(460, Z - .9, 9, '#a08e70'); lathe(450, 290, Z - 1.7, [(.1, 0), (12, 0), (26, 40), (22, 66), (9, 80), (13, 90)], surf('plaster', '#b5633a')); lathe(-52, 290, Z - 1.9, [(.1, 0), (10, 0), (22, 34), (18, 56), (8, 68), (11, 76)], surf('plaster', '#b5633a'))
    elif k == 'viking':
        h = surf('wood', '#5a3a1e', None, 'xz'); [box(-210, 606, y, y + 16, z, z + .3, h, .02) for y, z in ((-168, Z - 1.2), (-168, Z - 2.6))]; [box(x - 9, x + 9, -170, 290, Z - .3, Z - .02, surf('wood', '#5a3a1e', None, 'yz', h=0), .02) for x in ((133, 267, -6, 406) if X else (-6, 60, 340, 406))]
        for i, x in enumerate((66, 334) if X else (110, 290)): c = surf('enamel', ('#a5322a', '#2b5f8a')[i]); lathe(0, 0, 0, [(.01, 0), (.01, .01)], ijz); y = 40; ball(x, y, Z + .32, 38, c); ring(x, y, Z - .06, 37, 3.4, ijz); ball(x, y, Z - .1, 9, surf('steel', '#b9bec4')); [tube([(x, y, Z - .1), (x + 34 * math.cos(a), y + 34 * math.sin(a), Z - .06)], 2.2, surf('enamel', '#e6d9b4')) for a in (0, 1.57, 3.14, 4.71)]
        [ball(rnd.uniform(-200, 600), rnd.uniform(-170, -150), rnd.uniform(3, Z), rnd.uniform(5, 14), surf('concrete', '#4a3a2a')) for _ in range(40)]; [tube([(x, -168, z), (x + rnd.uniform(-14, 14), -130 + rnd.uniform(0, 34), z)], 1.5, surf('wood', '#3a2a1a')) for x, z in [(rnd.uniform(-190, 590), rnd.uniform(3.4, Z)) for _ in range(30)]]; puin(-70, Z - 1., 8, '#5a4a3a'); puin(470, Z - 1., 8, '#5a4a3a')
        lathe(452, 290, Z - 1.8, [(.1, 0), (22, 0), (26, 24), (26, 40), (22, 62), (.1, 62)], surf('wood', '#7a5230', None, 'yz')); [ring(452, 290 - q, Z - 1.8, .1, .1, ijz) for q in (12,)]
    elif k == 'jungle':
        for i, x in enumerate((133, 267) if X else (96, 304)):  # stenen gezichten
            m = surf('concrete', '#7f8a66'); y = 40; box(x - 30, x + 30, y - 40, y + 44, Z - .2, Z, m, .05); [box(x + d - 9, x + d + 9, y - 16, y - 4, Z - .23, Z - .1, surf('gem', '#1c2a1e'), .01) for d in (-13, 13)]; [ball(x + d, y - 10, Z - .23, 3.4, vlam) for d in (-13, 13)]; box(x - 6, x + 6, y - 4, y + 14, Z - .3, Z - .1, m, .02); box(x - 20, x + 20, y + 22, y + 34, Z - .23, Z - .1, surf('gem', '#1c2a1e'), .01); [box(x - 17 + j * 9, x - 11 + j * 9, y + 22, y + 29, Z - .24, Z - .2, surf('plaster', '#cfd0a8'), .004) for j in range(4)]; box(x - 38, x + 38, y - 54, y - 40, Z - .24, Z, m, .03)
        kl = ('#2f6b33', '#3f8040', '#255a2c', '#5a9440'); [ball(rnd.uniform(-210, 610), -168 + rnd.random() ** 2 * 190, Z - rnd.uniform(0, .12), rnd.uniform(4, 11), surf('leaf', rnd.choice(kl)), .6) for _ in range(330)]
        for _ in range(26): x, z, l = rnd.uniform(-190, 590), rnd.uniform(3.2, Z - .1), rnd.uniform(60, 190); tube([(x, -168, z), (x + 5, -168 + l * .5, z), (x - 3, -168 + l, z)], 1.6, surf('leaf', '#3a6a34')); [ball(x + rnd.uniform(-5, 5), -168 + l * q, z, rnd.uniform(3, 6), surf('leaf', rnd.choice(kl)), .6) for q in (.3, .5, .7, .85, 1.)]
        puin(-60, Z - 1., 12, '#6a7258'); puin(462, Z - 1., 12, '#6a7258'); [ball(rnd.uniform(-200, 600), 288, rnd.uniform(3.2, Z), rnd.uniform(5, 12), surf('leaf', rnd.choice(kl)), .5) for _ in range(46)]
    elif k == 'stonehenge':
        st = surf('concrete', '#a3a090'); d2 = surf('gem', '#4a4a40')
        for b0, b1 in deur or [(150, 250)]:  # staande stenen met een dekstuk
            if X: [box(q - 11, q + 11, 112, 291, Z - .28, Z + .1, st, .07) for q in (b0 - 9, b1 + 9)]; box(b0 - 26, b1 + 26, 86, 116, Z - .34, Z + .1, st, .08)
        for x, y, r in ((133, 20, 30), (267, 20, 30), (200, 44, 20)) if X else ((70, 90, 40), (330, 90, 40), (200, 60, 34)): [tube([(x + (2 + t * r * .0245) * math.cos(t * .42), y + (2 + t * r * .0245) * math.sin(t * .42), Z - .02) for t in range(40)], 2.2, d2)]
        ball(200, -50, Z + .1, 26, surf('glow', '#ffe6a0', e=3.), 1); [tube([(200 + 34 * math.cos(a), -50 + 34 * math.sin(a), Z - .02), (200 + 50 * math.cos(a), -50 + 50 * math.sin(a), Z - .02)], 2.6, surf('gold', '#d9a432')) for a in [i * .5236 for i in range(12)]]
        [tube([(x, -168, z), (x + rnd.uniform(-16, 16), -120 + rnd.uniform(0, 40), z)], 1.7, surf('wood', '#4a3a24')) for x, z in [(rnd.uniform(-190, 590), rnd.uniform(3.4, Z)) for _ in range(34)]]; [ball(rnd.uniform(-200, 600), 288, rnd.uniform(3.2, Z), rnd.uniform(5, 13), surf('leaf', rnd.choice(('#5f7a3c', '#4a6a34', '#7a8a4a'))), .4) for _ in range(46)]
        [box(x - 16, x + 16, 290 - h, 290, Z - q - .3, Z - q + .3, st, .12) for x, h, q in ((-60, 130, 1.), (-120, 90, .6), (462, 140, 1.), (520, 100, .6))]
    elif k == 'maya':
        rd, jd, kz = surf('gem', '#a5322a'), surf('gem', '#1f8f78'), surf('stone', '#d8cba8', None, 'xz'); gt = surf('gem', '#2a2018')
        for y0, y1, m in ((62, 74, rd), (-104, -92, rd), (-84, -76, jd)): box(-210, 606, y0, y1, Z - .06, Z, m, .01)
        for b0, b1 in deur:  # trapgevelboog
            [box(b0 - 16 + i * 8, b1 + 16 - i * 8, 112 - i * 9, 121 - i * 9, Z - .22 + i * .04, Z + .02, kz, .02) for i in range(4)]; [box(q, q + 9, 118, 290, Z - .16, Z + .02, kz, .02) for q in (b0 - 9, b1)]
        for x in (-150, -60, 460, 550) + (() if X else (60, 340)):  # tekensteen
            for r in range(5): y = -46 + r * 22; box(x - 10, x + 10, y, y + 19, Z - .08, Z, kz, .03); t = rnd.randrange(4); [tube([(x - 5, y + 6 + j * 4, Z - .09), (x + 5, y + 6 + j * 4, Z - .09)], 1.1, gt) for j in range(2 + t % 2)] if t < 2 else ring(x, y + 10, Z - .09, 5, 1.4, gt); t == 3 and ball(x, y + 10, Z - .09, 2.4, jd)
        for x in ((133, 267) if X else (110, 290)):  # regengod met krulneus
            y = 14; box(x - 34, x + 34, y - 34, y + 36, Z - .16, Z, kz, .04); box(x - 40, x + 40, y - 48, y - 34, Z - .2, Z, rd, .03); [(ring(x + d, y - 12, Z - .18, 9, 2.6, jd), ball(x + d, y - 12, Z - .18, 5, vlam)) for d in (-16, 16)]; tube([(x, y - 2, Z - .18), (x, y + 6, Z - .4), (x + 6, y + 12, Z - .52), (x + 11, y + 6, Z - .52)], 4.4, kz); box(x - 22, x + 22, y + 18, y + 30, Z - .19, Z - .1, gt, .01); [box(x - 19 + j * 10, x - 13 + j * 10, y + 18, y + 26, Z - .22, Z - .17, surf('plaster', '#efe6cc'), .01) for j in range(4)]
        ball(200, -62, Z, 30, surf('gold', '#d9a432'), 1); [tube([(200 + 32 * math.cos(a), -62 + 32 * math.sin(a), Z - .03), (200 + 48 * math.cos(a), -62 + 48 * math.sin(a), Z - .03)], 4, surf('gold', '#d9a432')) for a in [i * .7854 for i in range(8)]]
        [box(x - w, x + w, 290 - (i + 1) * 13, 290 - i * 13, Z - 1.3 - i * 0, Z - .5, kz, .02) for x in (-90, 490) for i, w in enumerate((52, 40, 28))]; [(ball(x, 238, Z - .9, 11, surf('plaster', '#e6dcc0'), 1.1), [ball(x + d, 236, Z - .9 - .1, 3, gt) for d in (-4, 4)]) for x in (-90, 490)]
        kl = ('#2f6b33', '#3f8040', '#5a9440'); [ball(rnd.uniform(-210, 610), -168 + rnd.random() ** 3 * 90, Z - rnd.uniform(0, .12), rnd.uniform(4, 9), surf('leaf', rnd.choice(kl)), .6) for _ in range(70)]
    elif k == 'egypte':
        kl = ('#1f4f9a', '#a5322a', '#1f8f86', '#d9a432', '#2a2018')
        for x0 in ([-170, -96, 122 - 4, 256 - 4, 398, 472] if X else [-170, -96, 398, 472, 60, 316]):  # beeldschrift
            box(x0, x0 + 24, -60, 240 if x0 not in (118, 252, 60, 316) else 116, Z - .02, Z, surf('plaster', '#e2c284'), .004)
            for r in range(16 if x0 not in (118, 252, 60, 316) else 9):
                y = -48 + r * 18; c = surf('gem', rnd.choice(kl)); t = rnd.randrange(5)
                if t == 0: ring(x0 + 12, y, Z - .03, 5, 1.3, c); 
                elif t == 1: [box(x0 + 5, x0 + 19, y + j * 5 - 5, y + j * 5 - 3, Z - .035, Z - .02, c, 0) for j in range(3)]
                elif t == 2: ball(x0 + 12, y, Z - .02, 5.4, c, .6); tube([(x0 + 6, y + 6, Z - .03), (x0 + 18, y + 6, Z - .03)], 1.1, c)
                elif t == 3: tube([(x0 + 12, y - 7, Z - .03), (x0 + 12, y + 7, Z - .03)], 1.6, c); tube([(x0 + 6, y - 2, Z - .03), (x0 + 18, y - 2, Z - .03)], 1.6, c)
                else: tube([(x0 + 5 + j * 2.4, y + (2.6 if j % 2 else -2.6), Z - .03) for j in range(7)], 1.2, c)
        box(-210, 606, -92, -70, Z - .06, Z, surf('gold', '#d9a432'), .01); [box(-204 + i * 26, -192 + i * 26, -89, -73, Z - .08, Z - .05, surf('gem', kl[i % 3]), .004) for i in range(32)]
        for b0, b1 in deur: box(b0 - 10, b1 + 10, 100, 118, Z - .16, Z + .02, surf('stone', '#dcb878', None, 'xz'), .02); ball(b0 + 40, 109, Z - .18, 6, goud); [tube([(b0 + 40 + d * 6, 109, Z - .18), (b0 + 40 + d * 32, 104, Z - .18)], 3, goud) for d in (-1, 1)]; [box(q, q + 9, 118, 290, Z - .12, Z + .02, surf('stone', '#dcb878', None, 'xz'), .02) for q in (b0 - 9, b1)]
        zw = surf('gem', '#1d1a1c')
        for x, d in ((-40, 1), (440, -1)): m = Z - 1.4; box(x - 26, x + 26, 262, 290, m - .3, m + .3, surf('stone', '#c99a56', None, 'xz'), .02); lathe(x, 262, m, [(16, 0), (14, 20), (20, 44), (17, 62), (6, 70)], zw); ball(x, 184, m, 13, zw, 1.1); tube([(x + d * 6, 184, m), (x + d * 25, 190, m)], 5, zw); [tube([(x + q, 174, m), (x + q * 1.5, 146, m)], 3.4, zw) for q in (-7, 7)]; ring(x, 204, m, .1, .1, goud); lathe(x, 206, m, [(19, 0), (13, 8)], goud); ball(x + d * 8, 181, m - .13, 1.9, surf('glow', '#ffd23f', e=5.))
    elif k == 'verzonken':
        kl = ('#e0675a', '#f0a04a', '#c95a9a', '#e8d06a', '#7a5ac0'); [lathe(x, 290, Z - .5, [(22, 0), (22, 10), (15, 16), (13, 210), (22, 224), (24, 240)], surf('marblew', '#a9cdd0')) for x in (-4, 404)]
        def koraal(x, z, h, c):
            def tak(p, a, l, d, n): e = (p[0] + math.cos(a) * l, p[1] - math.sin(a) * l, p[2] + rnd.uniform(-.05, .05)); tube([p, e], d, surf('enamel', c)); ball(*e, d * 1.2, surf('enamel', c)); n and [tak(e, a + t, l * .76, d * .8, n - 1) for t in (.5, -.45)]
            tak((x, 290, z), 1.57, h, h * .12, 3)
        [koraal(x, Z - d, h, kl[i % 5]) for i, (x, d, h) in enumerate(((-70, 1.2, 40), (-120, .6, 50), (460, 1.1, 42), (510, .5, 52), (-30, 1.9, 24), (430, 2., 26), (133, .3, 20), (267, .3, 20)))]
        for x, z, h in ((-100, Z - 1.6, 170), (490, Z - 1.7, 190), (-150, Z - .4, 220), (540, Z - .4, 200)): [tube([(x + d + 9 * math.sin(i * .9 + d), 290 - i * h / 9, z) for i in range(10)], 4, surf('leaf', '#2f8a5a')) for d in (-12, 0, 12)]
        [ball(rnd.uniform(-200, 600), rnd.uniform(-160, 280), rnd.uniform(3, Z - .2), rnd.uniform(1.4, 4.4), surf('glass', '#cff4ff', a=.35)) for _ in range(70)]
        for x, y, z, c in ((90, 40, Z - 1., '#f0a030'), (310, 10, Z - .8, '#e0563a'), (250, 66, Z - 1.6, '#5ab0f0')): ball(x, y, z, 11, surf('gem', c), .62); R.mesh([((x + 8) * u, z, -y * u), ((x + 20) * u, z, -(y - 8) * u), ((x + 20) * u, z, -(y + 8) * u)], [(0, 1, 2)], surf('gem', c)); ball(x - 6, y - 2, z - .1, 1.8, surf('gem', '#0a0a10'))
        [(box(-206 + i * 40, -178 + i * 40, 74, 78, Z - .04, Z, goud, .004), tube([(-206 + i * 40 + j * 4, 66 + 6 * math.sin(j * .9), Z - .03) for j in range(8)], 1.6, goud)) for i in range(21)]
    if diep:  # kristallen langs de wand en op de vloer, met hun eigen licht
        kr = surf('glow', KRISTAL[k], e=.75); lk = tuple(int(KRISTAL[k][i:i + 2], 16) / 255 for i in (1, 3, 5))
        for x, y, z, h in ((-70, 290, Z - .7, 70), (470, 290, Z - .7, 78), (133, 290, Z - .3, 34), (267, 290, Z - .3, 30), (-30, 290, Z - 1.7, 40), (430, 290, Z - 1.6, 36)):
            for a, q in ((-.52, .5), (-.24, .82), (.04, 1.), (.3, .66), (.56, .42)): lathe(x + a * h * .62, y, z - .05 * (a * 7 % 1), [(h * .1, 0), (h * .125, h * q * .72), (.1, h * q)], kr, 6)
        for x in (-150, -20, 90, 310, 420, 560):
            for d, q in ((-7, .6), (0, 1.), (7, .7)): h = rnd.uniform(34, 62) * q; lathe(x + d, -170, Z - .25, [(5, 0), (5.6, -h * .6), (.1, -h)], kr, 6)
        for x, y in ((-60, 220), (460, 220), (200, -60)): L(x, y, Z - 1.4, .5, .5, 60, lk, (x, y + 20, Z))
    if soort == 'schat':
        m = {'stonehenge': ('concrete', '#a3a090'), 'maya': ('stone', '#d8cba8'), 'romeins': ('marblew', '#e2d6bd'), 'viking': ('wood', '#6b4726'), 'jungle': ('stone', '#8a9470'), 'egypte': ('gold', '#d0a040'), 'verzonken': ('marblew', '#bfe0e2')}[k]; m = surf(*m, None, 'xz'); z = Z - 1.5
        for i, (w, y) in enumerate(((104, 290), (82, 276), (60, 262))): box(200 - w, 200 + w, y - 14, y, z - .7 + i * .16, z + .9 - i * .1, m, .02)
        lathe(200, 248, z, [(30, 0), (30, 6), (20, 12), (18, 26), (32, 36), (34, 42), (.1, 42)], m); lathe(200, 206, z, [(27, 0), (30, 4), (.1, 5)], surf('cloth', '#7a1c30'))
        [munten(x, Z - d, r, n) for x, d, r, n in ((54, 1., 44, 260), (350, 1., 46, 270), (8, 1.8, 30, 130), (396, 1.8, 32, 140))]
        for x, d in ((86, .6), (318, .6)): h = surf('wood', '#6b3f20', None, 'xz'); a = Z - d; box(x - 34, x + 34, 248, 288, a - .25, a + .25, h, .02); box(x - 34, x + 34, 218, 224, a + .1, a + .5, h, .02); [box(x + q - 3, x + q + 3, 246, 289, a - .27, a + .27, goud, .006) for q in (-22, 22)]; ball(x, 250, a, 30, goud, .4); [ball(x + rnd.uniform(-24, 24), 244 - rnd.uniform(0, 6), a - rnd.uniform(0, .18), rnd.uniform(3, 5), surf('gem', rnd.choice(('#c0223a', '#1f6fd0', '#1f9a5a', '#e6e6f0')))) for _ in range(12)]
        [lathe(x, 288, Z - .5, [(.1, 0), (8, 0), (15, 20), (12, 38), (5, 46), (8, 54)], goud) for x in (140, 262)]; L(200, -160, z, .5, .5, 210, (1, .93, .76), (200, 210, z)); L(200, 60, 1., 1.6, .8, 70, (1, .9, .74), (200, 230, z))
    L(200, -40, .6, 3.6, 2.4, (190 if k == 'viking' else 105) if soort == 'gang' else 44 if diep else 60, (1, .95, .88) if k != 'verzonken' else (.6, .92, 1), (200, 190, Z)); world(s['waas'], .34); g = R.camera(F, -130, -210, 530, 330, 200, 165, (200 * u, 0, -165 * u)); render(f'{soort}-{k}', .25)
for j in A[2:] or [f'{a}:{b}' for b in SITE for a in ('gang', 'diep', 'schat')]: zaal2(*j.split(':'))
