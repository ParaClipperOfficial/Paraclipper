"""De zaal waar je zelf iets laat veilen, en de kisten uit de containers. Gebruik: python3 veilzaal.py <uitmap> zaal,zuil,doos,krat,zeil,kist [breedte] [samples]
Maten in meters. De zaal is 6 meter breed op y = 0; het draaiplateau staat op x = PX0 (zie web/veil.js)."""
import bpy, sys, math, random
from mathutils import Vector
UIT, WAT = sys.argv[1], sys.argv[2].split(','); BR = int(sys.argv[3]) if len(sys.argv) > 3 else 1128; SMP = int(sys.argv[4]) if len(sys.argv) > 4 else 48; PX0 = .75
lin = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
def begin():
    global sc, S; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; S = {}
def m(k, ruw=.6, metaal=0., gloei=0., hout=0., richting=(1, 1, 8)):
    q = (k, ruw, metaal, gloei, hout, richting)
    if q in S: return S[q]
    x = bpy.data.materials.new('m'); x.use_nodes = True; n = x.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(k); b.inputs['Roughness'].default_value = ruw; b.inputs['Metallic'].default_value = metaal
    if gloei: b.inputs['Emission Color'].default_value = lin(k); b.inputs['Emission Strength'].default_value = gloei
    if hout:
        c = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = richting; t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3; t.inputs['Detail'].default_value = 7; h = n.nodes.new('ShaderNodeMix'); h.data_type = 'RGBA'; a = lin(k); h.inputs[6].default_value = tuple(v * (1 - hout) for v in a[:3]) + (1,); h.inputs[7].default_value = tuple(min(1, v * (1 + hout)) for v in a[:3]) + (1,)
        n.links.new(c.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs[0]); n.links.new(t.outputs[0], h.inputs[0]); n.links.new(h.outputs[2], b.inputs['Base Color'])
    S[q] = x; return x
def vorm(vs, fs, mt, bev=0., glad=False):
    me = bpy.data.meshes.new('o'); me.from_pydata(vs, [], fs); me.materials.append(mt); o = bpy.data.objects.new('o', me); sc.collection.objects.link(o)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2
    if glad: [setattr(p, 'use_smooth', True) for p in me.polygons]
    return o
def doos(x0, x1, y0, y1, z0, z1, mt, bev=.01): return vorm([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mt, bev)
def draai(x, y, prof, mt, n=64):
    v = [(x + r * math.cos(a * 6.28319 / n), y + r * math.sin(a * 6.28319 / n), z) for r, z in prof for a in range(n)]; o = vorm(v, [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(prof) - 1) for a in range(n)], mt, 0, True); q = o.modifiers.new('e', 'EDGE_SPLIT'); q.split_angle = .6; return o
def buis(p, r, mt):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(p) - 1)
    for q, v in zip(s.points, p): q.co = (*v, 1)
    o = bpy.data.objects.new('c', c); c.materials.append(mt); sc.collection.objects.link(o); return o
def gordijn(x0, x1, y, z0, z1, mt, pl=.24, diep=.09, bind=None):
    """Een zwaar gordijn; bind = (hoogte, x) trekt het daar opzij."""
    n, k = round((x1 - x0) / pl) * 10, 26; v = []
    for j in range(k):
        z = z0 + (z1 - z0) * j / (k - 1); t = 0 if not bind else (max(0, 1 - abs(z - bind[0]) / 1.5) ** 1.5 if z > bind[0] else max(0, 1 - abs(z - bind[0]) / 1.2) ** 1.2)
        for i in range(n + 1): u = i / n; x = x0 + (x1 - x0) * u; x = x + (bind[1] - x) * .72 * t if bind else x; a = u * (x1 - x0) / pl * 6.28319; v.append((x, y - diep * (math.sin(a) + .3 * math.sin(a * 2.3 + z)), z))
    return vorm(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k - 1) for i in range(n)], mt, 0, True)
def licht(p, naar, e, maat=.4, kleur=(1, .86, .64), hoek=None):
    l = bpy.data.lights.new('l', 'SPOT' if hoek else 'AREA'); l.energy = e; l.color = kleur
    if hoek: l.spot_size = math.radians(hoek); l.spot_blend = .5; l.shadow_soft_size = maat
    else: l.size = maat
    o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(naar) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
def neem(naam, w, h, beeld, afst, oog, midden, door=False, bel=.2):
    k = bpy.data.cameras.new('k'); k.sensor_width = 36; k.sensor_fit = 'HORIZONTAL'; k.lens = 36 * afst / beeld; k.shift_y = (midden - oog) / beeld; o = bpy.data.objects.new('k', k); o.location = (0, -afst, oog); o.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = SMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; r.film_transparent = door; r.resolution_x, r.resolution_y = w, h; r.image_settings.color_mode = 'RGBA' if door else 'RGB'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = bel; r.filepath = f'{UIT}/{naam}.png'; bpy.ops.render.render(write_still=True)
def wereld(k, s): w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(k); b.inputs[1].default_value = s
def zaal(zuil):
    begin(); goud = m('#d9a441', .28, 1.); rood = m('#8c1420', .75); hout = m('#5a3018', .35, 0, 0, .45, (.6, 7, 7)); lam = m('#4a2814', .4, 0, 0, .4, (7, 7, .7)); donker = m('#2a1710', .5)
    [doos(-4, 4, -.6 + i * .3, -.6 + i * .3 + .294, -.1, 0, hout, .004) for i in range(16)]; doos(-4, 4, -.75, -.6, -.55, .02, lam, .02); buis([(-4, -.76, -.02), (4, -.76, -.02)], .03, goud); [doos(-3.2 + i * .8, -2.55 + i * .8, -.775, -.75, -.42, -.12, donker, .01) for i in range(9)]
    gordijn(-3.4, 3.4, 3.0, 0, 5.2, m('#7a101c', .8), .3, .1)
    for s in (-1, 1):  # zijwanden met lambrisering, zuilen en opgebonden gordijnen
        doos(s * 3.0 - .22, s * 3.0 + .22, 1.2, 1.5, 0, 5, lam, .02); [draai(s * 3.0, 1.12, [(.17, .0), (.17, .12), (.12, .18), (.11, 3.1), (.16, 3.18), (.18, 3.3), (.001, 3.3)], m('#c9b48c', .4), 40)]; draai(s * 3.0, 1.12, [(.185, 3.18), (.2, 3.24), (.185, 3.3)], goud); draai(s * 3.0, 1.12, [(.175, .1), (.19, .14), (.175, .18)], goud)
        gordijn(min(s * 2.8, s * 1.55), max(s * 2.8, s * 1.55), 1.7, 0, 5, rood, .2, .07, (1.45, s * 2.75)); buis([(s * 2.85, 1.6, 1.45), (s * 2.6, 1.5, 1.38), (s * 2.38, 1.55, 1.5)], .03, goud)
    n = 40; v = []  # de draperie bovenaan, met franje
    for i in range(n * 4 + 1):
        x = -3.4 + 6.8 * i / (n * 4); u = (x + 3.4) / 1.36 % 1; laag = 3.62 - .34 * math.sin(math.pi * u); v += [(x, 1.45 - .1 * abs(math.sin(math.pi * u * 5)) * math.sin(math.pi * u), z) for z in (5, 4.1, laag + .1, laag)]
    q = vorm(v, [(i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k) for i in range(n * 4) for k in range(3)], rood, 0, True); buis([(v[i * 4 + 3][0], v[i * 4 + 3][1] - .02, v[i * 4 + 3][2]) for i in range(n * 4 + 1)], .035, goud)
    draai(PX0, .95, [(1.5, 0), (1.5, .1), (1.46, .13), (.001, .13)], m('#1f1a1c', .25)); draai(PX0, .95, [(1.51, .03), (1.525, .06), (1.51, .09)], goud); draai(PX0, .95, [(1.3, .131), (1.3, .14), (.001, .14)], m('#a81c2a', .85))
    if zuil:
        w = m('#efe8d8', .35, 0, 0, .1, (1, 1, 2)); draai(PX0, .95, [(.34, .14), (.34, .22), (.27, .26), (.25, .32), (.235, .95), (.27, .99), (.33, 1.03), (.33, 1.1), (.001, 1.1)], w); draai(PX0, .95, [(.27, .26), (.285, .285), (.265, .31)], goud); draai(PX0, .95, [(.335, 1.05), (.35, 1.075), (.335, 1.1)], goud); draai(PX0, .95, [(.29, 1.1), (.29, 1.12), (.001, 1.12)], m('#4a1030', .9))
    for x in range(6):  # stoelen op de voorste rij
        X = -2.75 + x * 1.1; doos(X - .33, X + .33, -2.3, -2.22, -.35, .2, m('#6d101a', .8), .05); buis([(X - .37, -2.26, -1), (X - .37, -2.26, .18), (X - .3, -2.26, .27), (X + .3, -2.26, .27), (X + .37, -2.26, .18), (X + .37, -2.26, -1)], .032, goud)
    wereld('#3a2418', .35); licht((PX0 - 1.6, -3.5, 4.8), (PX0, .95, .8), 620, .25, (1, .9, .74), 34); licht((PX0 + 1.8, -3., 4.8), (PX0, .95, .8), 420, .25, (1, .84, .6), 34); licht((-1.9, -3.4, 4.5), (-1.95, .4, 1.1), 380, .3, (1, .88, .7), 36); licht((0, -1, 5), (0, 2.6, 1.5), 130, 3.); licht((0, -5, 3), (0, 0, 0), 60, 3.)
    neem('veilzaal-zuil' if zuil else 'veilzaal', BR, BR * 322 // 376, 6., 9., 1.5, 2.0, False, .75)
def kisten(w):
    begin(); r = random.Random(w); wereld('#cfd6de', .55); licht((-2.4, -3.6, 3.4), (0, 0, .4), 210, 1.4, (1, .95, .86)); licht((2.4, -3, 1.5), (0, 0, .4), 40, 1.5, (.9, .95, 1)); rand = 1.0
    if w == 'doos':
        k = m('#b98a55', .85, 0, 0, .08, (2, 2, 2)); doos(-.48, .48, -.4, .4, 0, .78, k, .012); tp = m('#d8c08a', .35); doos(-.055, .055, -.404, .404, .775, .784, tp, 0); doos(-.055, .055, -.406, -.4, .56, .78, tp, 0); d = m('#5a3a1e', .9)
        [doos(.2 + i * .1, .26 + i * .1, -.405, -.4, .1, .2, d, 0) for i in (0, 1)]; [vorm([(.2 + i * .1 - .02, -.406, .2), (.26 + i * .1 + .02, -.406, .2), (.23 + i * .1, -.406, .27)], [(0, 1, 2)], d) for i in (0, 1)]; doos(-.4, -.1, -.405, -.4, .12, .3, m('#f0ece0', .7), 0); [doos(-.37, -.14 - r.random() * .08, -.408, -.405, .15 + i * .04, .165 + i * .04, d, 0) for i in range(3)]
    if w == 'krat':
        h = m('#a8763f', .8, 0, 0, .35, (.8, 6, 6)); h2 = m('#8a5c2e', .8, 0, 0, .35, (6, 6, .8)); doos(-.45, .45, -.38, .4, .02, .8, m('#2b1a0d', .9), 0); [doos(-.48, .48, -.42, -.38, .01 + i * .165, .155 + i * .165, h, .008) for i in range(5)]; [doos(x - .055, x + .055, -.45, -.42, 0, .84, h2, .008) for x in (-.43, .43)]; o = doos(-.5, .5, -.445, -.42, -.05, .05, h2, .008); o.location = (0, 0, .42); o.rotation_euler = (0, -.69, 0); [doos(-.5, .5, -.42 + i * .168, -.262 + i * .168, .82, .85, h, .006) for i in range(5)]
        st = m('#c9ccd0', .3, .9); [draai(x, -.455, [(.001, 0)], st) for x in ()]; [doos(x - .012, x + .012, -.456, -.45, z - .012, z + .012, st, .004) for x in (-.46, -.4, .4, .46) for z in (.08, .245, .41, .575, .74)]
    if w == 'kist':
        h = m('#4f6b3c', .7, 0, 0, .15, (1, 6, 6)); st = m('#3a3d40', .45, .7); doos(-.62, .62, -.36, .36, 0, .46, h, .015); doos(-.635, .635, -.375, .375, .47, .6, h, .02); [doos(x - .045, x + .045, -.385, .385, 0, .61, st, .01) for x in (-.4, .4)]; [doos(x - .05, x + .05, -.41, -.375, .4, .53, st, .012) for x in (0,)]; doos(.06, .3, -.363, -.36, .1, .25, m('#e8dcc0', .8), 0)
    if w == 'zeil':  # iets hoogs onder een dekzeil
        rand = 1.9; k = m('#6b7580', .9); v = []; n, l = 72, 18
        for j in range(l):
            t = j / (l - 1); z = 1.75 * (1 - t) ** .9
            for i in range(n): a = i * 6.28319 / n; R = (.42 + .16 * t ** 1.5) * (1 + .13 * abs(math.cos(a * 2)) ** 3) * min(1, (j / 2.4) ** .5 if j else 0); p = .045 * t * math.sin(a * 11 + 1.3 * math.sin(a * 3)); v.append((math.cos(a) * (R + p) * 1.02, math.sin(a) * (R + p) * .8, z + .05 * math.sin(a * 2 + 1) * (1 - t)))
        vorm(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(l - 1) for i in range(n)], k, 0, True); tw = m('#c9b07a', .9)
        for z, R in ((.62, .56), (1.2, .5)): buis([(math.cos(a) * R * 1.02, math.sin(a) * R * .82, z + .03 * math.sin(a * 3)) for a in [i * 6.28319 / 48 for i in range(49)]], .016, tw)
    s = 1.9 if w == 'zeil' else 1.32; q = BR // 2; neem('kist-' + w, q, q, s, 9, 1.62, s / 2 - .1, True, .15)
for w in WAT: zaal(w == 'zuil') if w in ('zaal', 'zuil') else kisten(w)
