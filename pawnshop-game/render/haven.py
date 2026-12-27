"""De containerveiling: een container op de kade, dicht en open, in vier havens. Gebruik: python3 haven.py <uitmap> <haven>-<open|dicht>[,...] [breedte] [samples]
Maten in meters. De voorkant van de container ligt op y = 0; daar is het beeld BEELD meter breed (zie ook web/haven.js, dat zet er de spullen in)."""
import bpy, sys, math, random
from mathutils import Vector
UIT, WAT = sys.argv[1], sys.argv[2].split(','); PX = int(sys.argv[3]) if len(sys.argv) > 3 else 1128; SMP = int(sys.argv[4]) if len(sys.argv) > 4 else 48
BEELD, AFST, OOG, B, H, L = 5., 8., 1.62, 2.44, 2.9, 6.06  # breedte van het beeld, afstand en hoogte van de camera, en de container
HAVEN = {'rotterdam': ('#2a5583', '#dfe9f2', '#7fa9cf'), 'newyork': ('#97382a', '#ffd9b0', '#6f8fc0'), 'singapore': ('#2c6b50', '#ffe6bf', '#5fb2d8'), 'kaapstad': ('#b97a28', '#ffe9cc', '#4f9ad8')}
lin = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
def maak(haven, open_):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(haven); kleur, laag, hoog = HAVEN[haven]; S = {}
    def m(naam, k, ruw=.6, metaal=0., gloei=0., roest=0.):
        if naam in S: return S[naam]
        x = bpy.data.materials.new(naam); x.use_nodes = True; n = x.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(k); b.inputs['Roughness'].default_value = ruw; b.inputs['Metallic'].default_value = metaal
        if gloei: b.inputs['Emission Color'].default_value = lin(k); b.inputs['Emission Strength'].default_value = gloei
        if roest:
            t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.2; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .68; r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .56 + .1 * (1 - roest); r.color_ramp.elements[1].position = .7 + .1 * (1 - roest)
            c = n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'], t.inputs['Vector']); mx = n.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin(k); mx.inputs[7].default_value = lin('#6d3a1e'); n.links.new(t.outputs['Fac'], r.inputs[0]); n.links.new(r.outputs[0], mx.inputs[0]); n.links.new(mx.outputs[2], b.inputs['Base Color'])
        S[naam] = x; return x
    def vorm(vs, fs, mt, bev=0.):
        me = bpy.data.meshes.new('o'); me.from_pydata(vs, [], fs); me.materials.append(mt); o = bpy.data.objects.new('o', me); sc.collection.objects.link(o)
        if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2
        return o
    def doos(x0, x1, y0, y1, z0, z1, mt, bev=.01):
        v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; return vorm(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mt, bev)
    def buis(p, r, mt):
        c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(p) - 1)
        for q, v in zip(s.points, p): q.co = (*v, 1)
        o = bpy.data.objects.new('c', c); c.materials.append(mt); sc.collection.objects.link(o); return o
    def golf(a, b, z0, z1, diep, mt, n=None):
        """Een golfplaat van a naar b (twee punten op de grond), met de golf haaks erop."""
        a, b = Vector((*a, 0)), Vector((*b, 0)); d = b - a; le = d.length; d.normalize(); h = Vector((-d.y, d.x, 0)); n = n or max(2, round(le / .28)); s = le / n; P = []
        for i in range(n):
            for t, u in ((0, 0), (.3, 0), (.5, 1), (.8, 1)): P.append(a + d * (s * (i + t)) + h * (diep * u))
        P.append(b); v = [(p.x, p.y, z) for z in (z0, z1) for p in P]; k = len(P); return vorm(v, [(i, i + 1, i + 1 + k, i + k) for i in range(k - 1)], mt)
    def bak(x, y, z, k, le=L, dicht=True, naam=None):
        """Een gesloten container verderop, met de korte kant naar ons toe."""
        mt = m(naam or 'bak' + k, k, .5, .1, 0, .3); golf((x - B / 2, y + le), (x - B / 2, y), z, z + H, .04, mt); golf((x + B / 2, y), (x + B / 2, y + le), z, z + H, .04, mt); doos(x - B / 2, x + B / 2, y, y + le, z + H - .06, z + H, mt, 0)
        doos(x - B / 2 + .05, x + B / 2 - .05, y + .02, y + .08, z + .1, z + H - .1, mt); [doos(x + q - .06, x + q + .06, y - .04, y + .1, z, z + H, mt) for q in (-B / 2 + .06, B / 2 - .06)]; [doos(x - B / 2, x + B / 2, y - .04, y + .1, z + q, z + q + .14, mt) for q in (0, H - .14)]
        [buis([(x + q, y - .03, z + .1), (x + q, y - .03, z + H - .1)], .022, m('staaf', '#c9ccd0', .35, .8)) for q in (-.85, -.35, .35, .85)]
    verf = m('verf', kleur, .42, .15, 0, .85); binnen = m('binnen', '#6f7a80', .7, .1, 0, .7); staaf = m('staaf', '#c9ccd0', .35, .8); rubber = m('rubber', '#17181a', .8); hout = m('vloer', '#7a5636', .75); wit = m('wit', '#f1efe8', .6)
    # de container zelf
    golf((-B / 2, L), (-B / 2, .0), 0.16, H - .1, .045, verf); golf((B / 2, 0), (B / 2, L), .16, H - .1, .045, verf)
    golf((-B / 2 + .06, .05), (-B / 2 + .06, L - .05), .16, H - .1, .04, binnen); golf((B / 2 - .06, L - .05), (B / 2 - .06, .05), .16, H - .1, .04, binnen); golf((-B / 2, L - .06), (B / 2, L - .06), .16, H - .1, -.045, binnen)
    doos(-B / 2, B / 2, 0, L, .02, .16, hout, 0); [doos(-B / 2 + .05, B / 2 - .05, y, y + .012, .16, .163, rubber, 0) for y in [i * .3 for i in range(1, 20)]]; doos(-B / 2, B / 2, 0, L, H - .1, H, verf, .01); doos(-B / 2 + .04, B / 2 - .04, .03, L, H - .125, H - .1, binnen, 0)
    for s in (-1, 1): doos(s * B / 2 - (.11 if s > 0 else 0), s * B / 2 + (0 if s > 0 else .11), -.04, .12, 0, H, verf, .012); [doos(s * (B / 2 - .08) - .09, s * (B / 2 - .08) + .09, -.055, .12, z, z + .12, m('hoek', '#3a3d40', .5, .5), .02) for z in (0, H - .12)]
    doos(-B / 2, B / 2, -.04, .12, H - .14, H, verf, .012); doos(-B / 2, B / 2, -.04, .12, 0, .15, verf, .012)
    def deur(s, hoek):
        """Eén deur, scharnierend op de hoekstijl; hoek 0 is dicht."""
        voor = set(bpy.data.objects); w = B / 2 - .12; e = bpy.data.objects.new('e', None); sc.collection.objects.link(e)
        doos(0, w, -.035, .025, .17, H - .16, verf, .008); [doos(.1 + i * (w - .2) / 5 + .03, .1 + (i + 1) * (w - .2) / 5 - .03, -.06, -.03, .3, H - .3, verf, .015) for i in range(5)]; doos(-.005, w + .005, -.02, .035, .155, .185, rubber, 0)
        for x in (.28, .78): buis([(x, -.1, .14), (x, -.1, H - .14)], .021, staaf); [doos(x - .055, x + .055, -.125, -.03, z, z + .09, staaf, .012) for z in (.2, .75, 1.75, H - .32)]; buis([(x, -.115, 1.18), (x + (.26 if x < .5 else -.26), -.13, 1.16)], .016, staaf); doos(x + (.2 if x < .5 else -.28), x + (.28 if x < .5 else -.2), -.12, -.04, 1.09, 1.2, staaf, .01)
        [doos(-.07, .07, -.07, .0, z, z + .12, m('hoek', '#3a3d40', .5, .5), .01) for z in (.4, 1.05, 1.7, 2.35)]
        if s > 0: doos(.14, w - .1, -.066, -.061, 2.02, 2.36, wit, 0); [doos(.18 + i * .075, .18 + i * .075 + rnd.uniform(.03, .055), -.069, -.066, 2.2, 2.31, rubber, 0) for i in range(9)]; [doos(.18 + i * .06, .18 + i * .06 + .04, -.069, -.066, 2.07, 2.14, rubber, 0) for i in range(6)]
        for o in set(bpy.data.objects) - voor - {e}: o.parent = e
        e.location = (s * (B / 2 - .1), -.05, 0); e.scale = (-s, 1, 1); e.rotation_euler = (0, 0, s * math.radians(hoek))
    deur(-1, 112 if open_ else 0); deur(1, 112 if open_ else 0)
    if not open_:  # hangslot en verzegeling
        goud = m('slot', '#e0a52a', .25, .9); doos(-.1, .1, -.24, -.15, 1.02, 1.2, goud, .025); buis([(-.06, -.195, 1.2), (-.06, -.195, 1.29), (-.03, -.195, 1.33), (.03, -.195, 1.33), (.06, -.195, 1.29), (.06, -.195, 1.2)], .017, staaf); doos(-.17, .17, -.15, -.1, 1.24, 1.3, staaf, .01)
    # de kade
    g = m('kade', '#8d8b86', .55); n = g.node_tree; b = n.nodes['Principled BSDF']; t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.4; t.inputs['Detail'].default_value = 8; c = n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'], t.inputs['Vector']); r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = lin('#6b6964'); r.color_ramp.elements[1].color = lin('#b5b1a8'); n.links.new(t.outputs['Fac'], r.inputs[0]); n.links.new(r.outputs[0], b.inputs['Base Color'])
    doos(-60, 60, -30, 26, -.4, 0, g, 0); geel = m('lijn', '#e8b923', .6); doos(-60, 60, -.62, -.5, 0, .004, geel, 0); [doos(-60, 60, y, y + .02, 0, .003, rubber, 0) for y in (-2.4, 7, 14)]
    doos(-4000, 4000, 26, 6000, -3, -2.5, m('zee', '#2f5f78' if haven != 'singapore' else '#2f7f86', .12, .1), 0); [(doos(x - .2, x + .2, 25.1, 25.5, 0, .5, rubber, .06), doos(x - .3, x + .3, 25., 25.6, .45, .6, rubber, .06)) for x in range(-22, 23, 4)]
    K = ['#335d85', '#8f3b2e', '#3b6b55', '#a97a3a', '#5b5a66', '#bdb8aa', '#3f7a80', '#743541']; rij = [k for k in K if k != kleur]; rnd.shuffle(rij)
    for i, (x, y, z) in enumerate(((-4.7, 9.5, 0), (-7.3, 9.9, 0), (-7.3, 9.9, H), (4.9, 14, 0), (7.6, 13.6, 0), (10.3, 13.8, 0), (10.3, 13.8, H))): bak(x, y, z, rij[i % len(rij)])
    def kraan(x, y, k, s=1.):
        mt = m('kraan' + k, k, .5, .2); p = lambda *q: [(x + a * s, y + b_ * s, c_ * s) for a, b_, c_ in q]
        for a in (-7, 7):
            for q in (0, 14): buis(p((a, q, 0), (a, q, 34)), .75 * s, mt)
            buis(p((a, 0, 12), (a, 14, 12)), .55 * s, mt); buis(p((a, 0, 34), (a, 14, 34)), .7 * s, mt); buis(p((a, 0, 34), (0, 4, 56)), .5 * s, mt)
        buis(p((-7, 0, 13), (7, 0, 13)), .6 * s, mt); buis(p((-7, 0, 34), (7, 0, 34)), .7 * s, mt); [buis(p((a, -40, 36), (a, 34, 36)), .8 * s, mt) for a in (-2.5, 2.5)]; buis(p((0, 4, 56), (0, -36, 37)), .25 * s, mt); buis(p((0, 4, 56), (0, 32, 37)), .25 * s, mt); doos(x - 3 * s, x + 3 * s, y - 14 * s, y - 9 * s, 30 * s, 34 * s, m('cabine', '#e9e6dc', .5), .1)
    gl = m('raam', '#ffdf9e', .4, 0, 1.1); don = m('raamd', '#3d5266', .2, .4)
    def toren(x, y, w, h, k, d=20, lit=.35):
        h *= .74; doos(x - w / 2, x + w / 2, y, y + d, 0, h, m('t' + k, k, .7), 0); n = max(3, int(w / 5)); q = w / n
        for r_ in range(int(h / 6)): [doos(x - w / 2 + q * (i + .22), x - w / 2 + q * (i + .78), y - .15, y, r_ * 6 + 2, r_ * 6 + 4.6, gl if rnd.random() < lit else don, 0) for i in range(n)]
    if haven == 'rotterdam':
        kraan(-52, 190, '#2f6fb3'); wit2 = m('brug', '#eef3f7', .4); X, Y = 118, 430  # de Erasmusbrug
        pts = [(X + 10, Y, 0), (X + 2, Y, 45), (X + 5, Y, 82), (X + 24, Y, 128)]; [buis([(a, b_ + q, c_) for a, b_, c_ in pts], 3., wit2) for q in (-4, 4)]; buis([(X - 420, Y, 14), (X + 160, Y, 14)], 2.4, wit2)
        for i in range(17): t = i / 16; buis([(X + 6 + 17 * t, Y, 88 + 38 * t), (X - 28 - 215 * t, Y, 15)], .42, wit2)
        buis([(X + 24, Y, 127), (X + 74, Y, 15)], 1.1, wit2); [toren(x, 520, w, h, k) for x, w, h, k in ((-190, 40, 150, '#8fa0ad'), (-130, 50, 118, '#b9b2a4'), (-60, 44, 165, '#a4b0b8'), (0, 46, 130, '#c2b7a3'), (60, 40, 176, '#8d99a6'), (190, 50, 140, '#b4aca0'))]
    if haven == 'newyork':
        kraan(-52, 190, '#c0392b'); [toren(x, 560, w, h, k, 30, .5) for x, w, h, k in ((-160, 34, 150, '#a48f7c'), (-112, 30, 190, '#8f7c70'), (-72, 36, 132, '#b59d86'), (-28, 30, 205, '#93806f'), (14, 34, 150, '#a6978a'), (58, 32, 176, '#8a7a72'), (104, 34, 210, '#a18c78'), (148, 34, 150, '#b7a28c'), (190, 30, 180, '#8f7f74'))]
        doos(-34, -22, 560, 575, 150, 172, m('t#93806f', '#93806f'), 0); buis([(-28, 566, 172), (-28, 566, 200)], 1.2, staaf); kp = m('koper', '#5fa08a', .7); X, Y = 63, 232; doos(X - 7, X + 7, Y - 7, Y + 7, 0, 22, m('sokkel', '#b9a98c'), .5)  # het Vrijheidsbeeld
        bpy.ops.mesh.primitive_cone_add(radius1=5.4, radius2=2.4, depth=24, location=(X, Y, 34)); bpy.context.object.data.materials.append(kp); bpy.ops.mesh.primitive_uv_sphere_add(radius=2.2, location=(X, Y, 48.4)); bpy.context.object.data.materials.append(kp); buis([(X - 2, Y, 44), (X - 5, Y, 50), (X - 5.4, Y, 59)], 1.05, kp); bpy.ops.mesh.primitive_uv_sphere_add(radius=1.5, location=(X - 5.4, Y, 61.6)); bpy.context.object.data.materials.append(m('toorts', '#ffcf5a', .3, 0, 2.)); [buis([(X, Y - .5, 49.6), (X + 4 * math.sin(a), Y - .5, 49.6 + 4 * math.cos(a))], .24, kp) for a in (-1.1, -.7, -.35, 0, .35, .7, 1.1)]; buis([(X + 3, Y - 2, 42), (X + 4, Y - 3.4, 36)], 1.3, kp)
    if haven == 'singapore':
        kraan(-52, 190, '#e0a02a'); X, Y = 116, 455; wm = m('mbs', '#e9e4d8', .5)  # Marina Bay Sands
        for i in range(3): q = X - 40 + i * 34; toren(q, Y, 20, 112 / .74, '#d9d2c2', 14, .5)
        o = doos(X - 62, X + 52, Y - 6, Y + 22, 112, 119, wm, 2.); doos(X - 58, X + 48, Y - 4, Y + 20, 119, 121, m('groen', '#4f8a4a'), 0); [toren(x, 520, w, h, k, 25, .45) for x, w, h, k in ((-170, 40, 190, '#8fa9b8'), (-118, 36, 150, '#c6cdd0'), (-66, 40, 176, '#7f97a8'), (-14, 36, 140, '#b9c4c9'), (34, 38, 168, '#93a8b4'), (190, 38, 160, '#a9b8c0'))]
        def palm(x, y, h):
            buis([(x, y, 0), (x + .3, y, h * .5), (x + .9, y, h)], .16, m('stam', '#7a5a3a'))
            for i in range(11): a = i * .571; buis([(x + .9, y, h), (x + .9 + math.cos(a) * 1.3, y + math.sin(a) * 1.3, h + .55), (x + .9 + math.cos(a) * 2.7, y + math.sin(a) * 2.7, h - .5)], .13, m('blad', '#3f7f3a'))
        palm(8.2, 17, 5.2); palm(6.4, 21, 4.6)
    if haven == 'kaapstad':
        kraan(-52, 190, '#2f8f9a'); r1 = random.Random(5); mt = m('berg', '#7d7a6c', .95); X0, X1, Y = -1150, 1500, 3400; vs, fs, n, k = [], [], 90, 9  # de Tafelberg
        for i in range(n):
            t = i / (n - 1); x = X0 + (X1 - X0) * t; top = 830 * min(1, max(0, t * 5.2) ** 1.4) * min(1, max(0, (1 - t) * 4.6) ** 1.3) + r1.uniform(-9, 9)
            for j in range(k): u = j / (k - 1); vs.append((x + r1.uniform(-12, 12), Y - 620 * (1 - u) ** 1.7 + (r1.uniform(-45, 45) if 0 < j < k - 1 else 0), top * u ** (1.5 if u < .72 else 1.15)))
        fs = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n - 1) for j in range(k - 1)]; vorm(vs, fs, mt)
        gr = m('heuvel', '#5d7a48', .95); [(bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(x, 1500, -30)), setattr(bpy.context.object, 'scale', (w, 180, h)), bpy.context.object.data.materials.append(gr)) for x, w, h in ((-620, 420, 190), (0, 480, 140), (560, 420, 230))]; [toren(x, 620, w, h, k, 20, .2) for x, w, h, k in ((-205, 40, 80, '#e6dfd2'), (-150, 30, 120, '#cfd6d8'), (150, 34, 110, '#e4dccd'), (200, 40, 86, '#d2c4ae'))]
    # licht en lucht
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; bg = n.nodes['Background']; c = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); r = n.nodes.new('ShaderNodeValToRGB'); n.links.new(c.outputs['Generated'], sp.inputs[0]); n.links.new(sp.outputs['Z'], r.inputs[0]); n.links.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = lin(laag); r.color_ramp.elements[0].position = .0; r.color_ramp.elements[1].color = lin(hoog); r.color_ramp.elements[1].position = .42; bg.inputs[1].default_value = .85
    l = bpy.data.lights.new('zon', 'SUN'); l.energy = 3.4; l.angle = .02; l.color = (1, .92, .78); o = bpy.data.objects.new('zon', l); sc.collection.objects.link(o); o.rotation_euler = Vector((.55, 1., -.72)).to_track_quat('-Z', 'Y').to_euler()
    if open_: l = bpy.data.lights.new('lamp', 'AREA'); l.energy = 38; l.size = 1.4; l.color = (1, .9, .72); o = bpy.data.objects.new('lamp', l); o.location = (0, 1.2, H - .2); sc.collection.objects.link(o)
    k = bpy.data.cameras.new('k'); k.sensor_width = 36; k.lens = 36 * AFST / BEELD; k.clip_end = 9000; h = PX * 322 // 376; k.shift_y = (1.57 - OOG) / BEELD; ko = bpy.data.objects.new('k', k); ko.location = (0, -AFST, OOG); ko.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(ko); sc.camera = ko
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.resolution_x, sc.render.resolution_y = PX, h; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
    sc.render.filepath = f'{UIT}/haven-{haven}-{"open" if open_ else "dicht"}.png'; bpy.ops.render.render(write_still=True)
for q in WAT: a, b = q.split('-'); maak(a, b == 'open')
