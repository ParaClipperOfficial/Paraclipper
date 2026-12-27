# De werkbank in de opslag, in drie uitvoeringen: oud hout, stevig met bankschroef, en strak staal met lades. Wordt gelezen door reis.py. Maten in meters, de voorkant wijst naar -y.
def werkbank(n):
    ho = mat('hout', ('#8a5a34', '#9c6636', '#b98a52')[n], .6, 0, .2); po = mat('poot', ('#5e3b22', '#2f5f7a', '#3a4048')[n], .5, .0 if n < 2 else .6, .3); ij = mat('ijzer', '#4a4f55', .35, .9); st = mat('staal', '#c4c9ce', .25, 1.); rood = mat('rood', '#b3322a', .35, 0, .6); gl = mat('geel', '#e0a92c', .4, 0, .4); dk = mat('donker', '#241c16', .6); ms = mat('messing', '#c9973a', .28, 1.); licht = mat('lampje', '#ffe2a8', .3, 0, 0, 9.); gr = mat('groen', '#2f6a50', .35, 0, .6); bl = mat('blik', '#7a9aa8', .35, .4); T = .88
    box(-.66, .66, -.3, .3, T - .07, T, ho, .012)
    if n == 0:
        for x in (-.58, .58):
            for y in (-.24, .24): box(x - .045, x + .045, y - .045, y + .045, 0, T - .07, po, .008)
        box(-.6, .6, -.26, -.22, .68, .8, po, .006); box(-.6, .6, -.24, .24, .2, .235, ho, .006); box(-.35, -.05, -.18, .15, .235, .43, rood, .02); tube([(-.3, -.02, .43), (-.3, -.02, .5), (-.1, -.02, .5), (-.1, -.02, .43)], .012, ij); lathe((.3, 0, .235), [(.1, 0), (.1, .22), (.085, .24), (.001, .24)], bl, 'z')
    else:
        for s in (-1, 1): box(s * .6 - .04, s * .6 + .04, -.27, .27, 0, T - .07, po, .008)
        box(-.6, .6, .2, .24, .05, T - .07, po, .004); box(-.58, .58, -.25, .24, .1, .13, po, .004)
        for i in range(3 if n == 2 else 2):
            z = T - .1 - (i + 1) * .2; x0 = -.55 if n == 2 else .08; box(x0, .55, -.29, .2, z, z + .185, (rood if n == 2 else po), .01); box(x0 + .12, .43, -.315, -.3, z + .12, z + .135, st, .004)
        if n == 1: box(-.5, -.05, -.2, .15, .13, .36, rood, .02); tube([(-.42, -.02, .36), (-.42, -.02, .44), (-.13, -.02, .44), (-.13, -.02, .36)], .012, ij)
        # bankschroef
        box(-.56, -.36, -.3, -.02, T, T + .05, ij, .01); box(-.55, -.37, -.14, -.06, T + .05, T + .15, bl, .012); box(-.55, -.37, -.29, -.21, T + .05, T + .15, bl, .012); tube([(-.46, -.29, T + .08), (-.46, -.4, T + .08)], .014, st); tube([(-.54, -.39, T + .08), (-.38, -.39, T + .08)], .009, st)
    # potje met kwasten, blikje lijm, hamer, schroevendraaier en een radertje
    lathe((.26, .1, T), [(.05, 0), (.05, .11), (.043, .11), (.043, .02)], bl, 'z')
    for dx, dy, m in ((-.05, 0, ho), (.0, .02, rood), (.045, -.01, gl), (.02, .03, ho)): tube([(.26, .1, T + .02), (.26 + dx, .1 + dy, T + .23)], .008, m); lathe((.26 + dx, .1 + dy, T + .22), [(.012, 0), (.015, .02), (.004, .06)], dk, 'z')
    lathe((.13, -.12, T), [(.04, 0), (.04, .08), (.02, .1), (.02, .13), (.001, .13)], gl, 'z')
    tube([(-.22, -.2, T + .02), (.02, -.16, T + .02)], .013, ho); box(-.26, -.2, -.25, -.15, T, T + .045, ij, .008); tube([(-.28, .02, T + .012), (-.12, .04, T + .012)], .006, st); tube([(-.12, .04, T + .014), (-.03, .05, T + .014)], .014, rood)
    for x, y, r in ((.0, .02, .05), (.07, -.02, .03)): lathe((x, y, T), [(.001, .012), (r, .012), (r, 0)], ms, 'z', 14)
    # bureaulamp
    lathe((.5, .1, T), [(.075, 0), (.075, .02), (.001, .03)], gr, 'z'); tube([(.5, .1, T + .02), (.56, .12, T + .24), (.4, .06, T + .42)], .01, st if n else ms); lathe((.385, .055, T + .3), [(.1, 0), (.045, .1), (.02, .14), (.001, .14)], gr, 'z'); lathe((.385, .055, T + .3), [(.001, .0), (.08, .0), (.03, .06)], licht, 'z')
    return dict(plat=(-.8, .8, -.03, 1.37), px=(480, 420), licht=1.4)
def goudstaaf():
    """Een gegoten goudstaaf: schuine zijkanten, licht verzonken bovenkant en een keurmerk erin geslagen."""
    g = mat('goud', '#f0b429', .2, 1.); d = mat('stempel', '#a8700f', .38, 1.); n = g.node_tree if g.use_nodes else None
    P = lambda b, h, z: [(-b, -h, z), (b, -h, z), (b, h, z), (-b, h, z)]
    V = P(1.55, .62, 0) + P(1.32, .42, .52) + P(1.24, .345, .52) + P(1.22, .325, .475); F = [(3, 2, 1, 0), (12, 13, 14, 15)]
    for r in range(3): F += [(r * 4 + i, r * 4 + (i + 1) % 4, r * 4 + 4 + (i + 1) % 4, r * 4 + 4 + i) for i in range(4)]
    obj(V, F, g, .035)
    def slag(t, x, y, s):
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = s; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.bevel_depth = .003; o = bpy.data.objects.new('t', c); c.materials.append(d); sc.collection.objects.link(o); o.location = (x, y, .478)
    slag('999,9', .52, .1, .3); slag('1 KG', .52, -.17, .22); slag('Au', -.62, -.17, .26)
    tube([(-.62 + .13 * math.cos(a * math.pi / 12), .1 + .13 * math.sin(a * math.pi / 12), .478) for a in range(25)], .012, d); [tube([(-.62 + .07 * math.cos(q), .1 + .07 * math.sin(q), .478), (-.62 - .07 * math.cos(q), .1 - .07 * math.sin(q), .478)], .01, d) for q in (0, 1.05, 2.1)]
    return dict(az=-60, el=36, D=13, mik=(0, 0, .2), licht=1., px=(1000, 700))
