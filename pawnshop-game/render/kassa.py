# De kassa's, van oud naar modern: vijf modellen met elk drie uitvoeringen, dus vijftien stuks. Wordt gelezen door reis.py.
# kassa-0 tot kassa-14 = zoals jij hem ziet (toetsen); met een a erachter = de achterkant, zoals de klant hem ziet (alleen het bedrag).
def cijfers(t, x, y, z, s, m, achter=0):
    """Tekst op de voorkant (-y) of op de achterkant (+y)."""
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = s; c.align_x = 'CENTER'; c.extrude = .003; o = bpy.data.objects.new('t', c); c.materials.append(m); sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, math.pi if achter else 0)
def blok(x0, x1, P, m, b=.06):
    """Een doorsnede P = [(y, z)] over de hele breedte."""
    n = len(P); return obj([(x, y, z) for x in (x0, x1) for y, z in P], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m, b)
def kassa(nr):
    model, k = divmod(nr, 3); zw = mat('zwart', '#17120e', .35, 0, .5); wit = mat('wit', '#f4eeda', .4, 0, .4); rood = mat('rood', '#a31d24', .35, 0, .6); q = dict(plat=(-1.95, 1.95, -.12, 3.78), px=(560, 560), licht=1.6)
    if model == 0:  # antiek: messing, nikkel of donker brons met krulwerk en een slinger
        me = mat('messing', ('#c9973a', '#b9bdc2', '#5a3a22')[k], .24, 1.); dm = mat('brons', ('#6a4420', '#5a5f66', '#d9a93c')[k], .35, .9); h = mat('hout', ('#4a2614', '#2a1a14', '#6a2a1c')[k], .35, 0, .6)
        box(-1.45, 1.45, -1.25, 1.25, 0, .16, h, .04); box(-1.32, 1.32, -1.12, 1.12, .16, .78, me, .05); box(-1.16, 1.16, -1.17, -1.1, .26, .68, dm, .03); tube([(-.3, -1.2, .47), (-.3, -1.32, .47), (.3, -1.32, .47), (.3, -1.2, .47)], .04, me)
        blok(-1.25, 1.25, ((-1.05, .78), (-.98, 1.35), (-.35, 2.15), (.7, 2.15), (1.0, .78)), me)
        for s in (-1, 1): tube([(s * (.55 + .38 * math.cos(a) * (1 - a / 14)), -1.03, 1.05 + .2 * math.sin(a) * (1 - a / 14)) for a in [i * .35 for i in range(30)]], .022, dm)
        lathe((0, -1.0, 1.06), [(.001, -.08), (.2, -.08), (.24, -.02)], rood)
        for r in range(3):
            for i in range(7): x = -.93 + i * .31; y = -.86 + r * .2; z = 1.5 + r * .25; lathe((x, y - .12, z + .06), [(.001, -.05), (.085, -.05), (.1, 0), (.09, .04)], wit if i < 5 else rood); tube([(x, y - .1, z + .05), (x, y + .12, z + .02)], .025, zw)
        # de achterkant: een paneel met krullen en een medaillon
        box(-1.16, 1.16, 1.1, 1.17, .26, .68, dm, .03); y1 = lambda z: 1.0 - (z - .78) * .3 / 1.37; obj([(x, y1(z) + .03, z) for x, z in ((-1.05, .92), (1.05, .92), (1.05, 2.02), (-1.05, 2.02))], [(0, 1, 2, 3)], dm, .03)
        for s in (-1, 1):
            for z0, d in ((1.2, 1), (1.72, -1)): tube([(s * (.62 + .3 * math.cos(a) * (1 - a / 14)), y1(z0) + .09, z0 + d * .2 * math.sin(a) * (1 - a / 14)) for a in [i * .35 for i in range(30)]], .03, me)
        lathe((0, y1(1.45) + .02, 1.45), [(.36, .02), (.36, .08), (.29, .1), (.001, .1)], me); lathe((0, y1(1.45) + .12, 1.45), [(.24, 0), (.2, .05), (.001, .06)], rood)
        box(-1.12, 1.12, -.3, .55, 2.15, 2.95, me, .06)
        for y, a in ((-.3, 0), (.55, 1)):
            e = 1 if a else -1; box(-.98, .98, y - .03, y + .03, 2.28, 2.82, zw, .02)
            for i, x in enumerate((-.66, -.22, .22, .66)): box(x - .18, x + .18, y + e * .04 - .01, y + e * .04 + .01, 2.34, 2.76, wit, .02); cijfers('1250'[i], -x if a else x, y + e * .06, 2.4, .42, zw, a)
        tube([(-1.12, 0, 3.02), (-.7, 0, 3.05), (-.35, 0, 3.22), (0, 0, 3.32), (.35, 0, 3.22), (.7, 0, 3.05), (1.12, 0, 3.02)], .055, me); lathe((0, 0, 3.3), [(.12, 0), (.09, .08), (.13, .16), (.001, .3)], me, 'z'); tube([(1.3, -.1, 1.3), (1.55, -.1, 1.3), (1.55, -.1, 1.3), (1.72, -.55, 1.75)], .045, me); lathe((1.72, -.55, 1.72), [(.001, -.05), (.11, .02), (.11, .16), (.001, .24)], h, 'z')
    elif model == 1:  # jaren vijftig: gelakt staal met chroom en ronde toetsen
        lak = mat('lak', ('#a8322c', '#5aa890', '#2f5f9a')[k], .22, 0, .9); cr = mat('creme', '#efe4c8', .3, 0, .7); ch = mat('chroom', '#d4d8dc', .12, 1.)
        box(-1.4, 1.4, -1.2, 1.2, 0, .72, lak, .12); box(-1.22, 1.22, -1.24, -1.16, .14, .58, cr, .05); tube([(-.35, -1.28, .4), (.35, -1.28, .4)], .05, ch); [box(-1.42, 1.42, -1.22, 1.22, z, z + .05, ch, .02) for z in (.72,)]
        blok(-1.3, 1.3, ((-1.12, .77), (-1.05, 1.05), (-.25, 1.95), (.1, 2.1), (.85, 2.0), (1.08, 1.5), (1.1, .77)), lak, .16)
        for r in range(4):
            for i in range(6): x = -.85 + i * .34; y = -.98 + r * .21; z = 1.2 + r * .235; lathe((x, y - .06, z + .05), [(.001, -.06), (.1, -.06), (.12, 0), (.11, .05)], cr if i < 4 else (zw if r < 3 else rood))
        box(-1.0, 1.0, -.12, .62, 2.0, 2.78, lak, .18); [box(-.86, .86, y - .03, y + .03, 2.2, 2.62, zw, .06) for y in (-.12, .62)]
        for a in (0, 1): cijfers('12.50', 0, .67 if a else -.17, 2.27, .4, wit, a)
        box(-1.04, 1.04, -.16, .66, 2.74, 2.8, ch, .02); [box(-1.1 + 0 * z, 1.1, 1.07, 1.13, z, z + .05, ch, .02) for z in (.98, 1.12, 1.26)]; lathe((0, 1.02, 1.62), [(.24, 0), (.24, .07), (.001, .08)], ch); lathe((0, 1.06, 1.62), [(.17, 0), (.17, .06), (.001, .07)], cr); tube([(1.28, .1, 1.3), (1.5, .1, 1.3), (1.62, -.3, 1.7)], .05, ch); lathe((1.62, -.3, 1.68), [(.001, -.04), (.12, .04), (.001, .2)], zw, 'z')
    elif model == 2:  # jaren tachtig: kunststof met een groen schermpje en een bonnetje
        ks = mat('kunststof', ('#d8ccb0', '#9aa0a6', '#2c2f34')[k], .5, 0, .2); dk = mat('donker', ('#5a5040', '#3a3e44', '#15171a')[k], .45, 0, .3); aan = mat('groen', '#5dffb0', .3, 0, 0, 5.); toets = mat('toets', ('#f2ecdc', '#e6e8ea', '#6a7078')[k], .4, 0, .3); blauw = mat('blauw', '#2f6fb5', .4, 0, .3)
        box(-1.5, 1.5, -1.25, 1.25, 0, .62, dk, .05); box(-1.36, 1.36, -1.28, -1.22, .1, .52, ks, .03); lathe((.0, -1.28, .32), [(.09, 0), (.09, -.04), (.001, -.04)], mat('slot', '#c9ced4', .2, 1.)); blok(-1.36, 1.36, ((-1.1, .62), (-1.1, .86), (.05, 1.4), (.3, 1.75), (1.05, 1.75), (1.12, .62)), ks, .07)
        for r in range(5):
            for i in range(8): x = -1.1 + i * .255 + (.12 if i > 4 else 0); y = -.93 + r * .2; z = .95 + r * .094; box(x - .1, x + .1, y - .08, y + .08, z, z + .07, toets if i < 5 else (rood if (r + i) % 4 == 0 else blauw), .02)
        blok(-.98, .5, ((.18, 1.75), (.02, 2.25), (.12, 2.32), (.5, 2.32), (.5, 1.75)), dk, .04); obj([(x, y, z) for x, y, z in ((-.88, .1, 1.84), (.4, .1, 1.84), (.4, -.02, 2.2), (-.88, -.02, 2.2))], [(0, 1, 2, 3)], zw, .02); cijfers('12.50', -.24, -.0, 1.88, .3, aan)
        lathe((-.2, .75, 1.7), [(.09, 0), (.09, .75)], dk, 'z'); box(-.85, .45, .6, .92, 2.4, 2.82, dk, .05); box(-.75, .35, .9, .95, 2.47, 2.75, zw, .02); cijfers('12.50', -.2, .97, 2.5, .28, aan, 1)
        box(.62, 1.24, .2, .95, 1.75, 1.98, dk, .05); obj([(x, y, z) for x in (.72, 1.14) for y, z in ((.45, 1.95), (.42, 2.3), (.3, 2.58), (.31, 2.58), (.44, 2.3), (.47, 1.95))], [(0, 1, 7, 6), (1, 2, 8, 7), (3, 4, 10, 9), (4, 5, 11, 10)], wit, 0); [box(-1.1 + i * .16, -1.02 + i * .16, 1.08, 1.14, .85, 1.45, dk, .01) for i in range(6)]
    elif model == 3:  # rond 2005: een dik aanraakscherm op een voet, met een bonprinter ernaast
        ks = mat('kast', ('#33373d', '#a9aeb4', '#e8e6e0')[k], .35, .1, .5); dk = mat('donker', ('#16181b', '#3a3e44', '#7a7c80')[k], .4, 0, .4); sch = mat('scherm', '#123a5c', .1, 0, .8, .7); aan = mat('cijfer', '#eaf6ff', .3, 0, 0, 3.)
        box(-1.55, 1.55, -1.2, 1.2, 0, .55, dk, .05); box(-1.45, 1.45, -1.23, -1.17, .08, .46, ks, .03); box(-.55, .55, -.4, .75, .55, .72, ks, .06); blok(-.3, .3, ((.0, .7), (-.05, 1.5), (.35, 1.6), (.5, .7)), ks, .06)
        S = lambda x, u, d: (x, -.62 + u * .55 + d * .92, 1.05 + u * 1.55 - d * .35)  # het scherm helt achterover
        plaat = lambda x0, x1, u0, u1, d0, d1, m, b=.03: obj([S(x, u, d) for d in (d0, d1) for x, u in ((x0, u0), (x1, u0), (x1, u1), (x0, u1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, b)
        plaat(-1.2, 1.2, 0, 1, 0, .3, ks, .07); plaat(-1.06, 1.06, .1, .92, -.02, .02, sch); kl = [mat('t%d' % i, c, .3, 0, .3, .8) for i, c in enumerate(('#e0554a', '#e8b23c', '#4aa86a', '#3f8fd0', '#8a6ac0', '#e8e4da'))]
        for r in range(3):
            for i in range(4): plaat(-.98 + i * .3, -.74 + i * .3, .18 + r * .2, .33 + r * .2, -.035, -.02, kl[(r * 2 + i) % 6], .008)
        plaat(.28, .98, .5, .84, -.035, -.02, zw, .008); p = S(.63, .58, -.05); cijfers('12.50', p[0], p[1] - .02, p[2], .24, aan); plaat(.28, .98, .18, .42, -.035, -.02, kl[2], .008)
        plaat(-.6, .6, .3, .72, .3, .36, dk); lathe((0, .85, .55), [(.06, 0), (.06, 2.25)], dk, 'z'); box(-.62, .62, .72, .92, 2.72, 3.16, ks, .05); box(-.54, .54, .9, .94, 2.79, 3.09, zw, .02); cijfers('12.50', 0, .96, 2.83, .28, aan, 1)
        box(.98, 1.5, .1, .9, .55, 1.05, ks, .06); box(1.08, 1.4, .3, .33, 1.05, 1.4, wit, .005)
    else:  # nu: een dun scherm op een aluminium voet, met een pinautomaat
        al = mat('alu', ('#c9ced4', '#1c1e22', '#d9a93c')[k], .22, 1.); la = mat('la', ('#f2f1ee', '#17181b', '#1d2430')[k], .25, 0, .8); rand = mat('rand', ('#f6f5f2', '#0f1012', '#0f1420')[k], .15, 0, .9); sch = mat('scherm', ('#f0f4f8', '#101a2c', '#101a2c')[k], .08, 0, .9, (.9, .6, .6)[k]); acc = mat('accent', ('#2f7de0', '#37d39a', '#ffc94a')[k], .3, 0, .3, 1.6); aan = mat('cijfer', ('#1a2a3c', '#f4f8ff', '#ffe6a8')[k], .3, 0, 0, (.1, 3., 3.)[k]); vlak = mat('tegel', ('#d5dde6', '#24344e', '#2a3448')[k], .3, 0, .3, .5)
        box(-1.5, 1.5, -1.05, 1.05, 0, .36, la, .08); box(-1.3, 1.3, -1.07, -1.04, .15, .18, al, .005); [box(-1.51, 1.51, -1.06, 1.06, .36, .39, al, .01)]
        lathe((-.15, .3, .39), [(.62, 0), (.62, .05), (.56, .08), (.001, .08)], al, 'z', 48); tube([(-.15, .5, .42), (-.15, .52, 1.1), (-.15, .5, 1.6)], .11, al)
        S = lambda x, u, d: (x - .15, -.28 + u * .62 + d * .93, 1.0 + u * 1.7 - d * .34)
        plaat = lambda x0, x1, u0, u1, d0, d1, m, b=.02: obj([S(x, u, d) for d in (d0, d1) for x, u in ((x0, u0), (x1, u0), (x1, u1), (x0, u1))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, b)
        plaat(-1.25, 1.25, 0, 1, 0, .07, rand, .03); plaat(-1.27, 1.27, -.012, 1.012, .04, .1, al, .03); plaat(-1.16, 1.16, .05, .95, -.012, .0, sch, .003)
        for r in range(3):
            for i in range(3): plaat(-1.04 + i * .37, -.73 + i * .37, .14 + r * .27, .35 + r * .27, -.022, -.012, acc if (r, i) == (1, 1) else vlak, .006)
        p = S(.62, .62, -.03); cijfers('12.50', p[0], p[1] - .01, p[2], .3, aan); plaat(.2, 1.04, .14, .36, -.022, -.012, acc, .006)
        # achterkant: het klantenscherm met het bedrag en een lichtlijn
        plaat(-.7, .7, .52, .92, .1, .13, zw, .02); p = S(0, .62, .15); a2 = mat('bedrag', '#eaf6ff', .3, 0, 0, 4.); cijfers('12.50', p[0], p[1] + .03, p[2] + .02, .4, a2, 1); plaat(-1.1, 1.1, .1, .13, .1, .12, acc, .004); box(-1.3, 1.3, 1.04, 1.07, .15, .18, acc, .005)
        box(1.18, 1.62, -.5, .25, .4, .5, al, .03); blok(1.2, 1.6, ((-.48, .5), (-.48, .62), (.22, .98), (.22, .5)), zw, .03); obj([(x, y, z) for x, y, z in ((1.26, -.1, .85), (1.54, -.1, .85), (1.54, .17, .99), (1.26, .17, .99))], [(0, 1, 2, 3)], acc, .005)
    return q
