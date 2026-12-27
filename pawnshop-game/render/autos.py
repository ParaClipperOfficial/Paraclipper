# De auto's voor op de parkeerplaats: echte 3D-modellen, opgebouwd uit een koets, een cabine, wielen en losse onderdelen.
# Gebruik: python3 autos.py <uitmap> [ids]     (maten in meters, de neus wijst naar -x, y = breedte); met NEUS=1 van voren, voor in een container
import sys, os, math, bpy, numpy as np
from mathutils import Vector
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
lin = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
col = lambda h: tuple(lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
sc = bpy.context.scene; M = {}
def mat(name, c, r=.4, m=0., coat=0., e=0.):
    if name in M: return M[name]
    k = bpy.data.materials.new(name); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = col(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .05
    if e: b.inputs['Emission Color'].default_value = col(c); b.inputs['Emission Strength'].default_value = e
    M[name] = k; return k
def paint(a, b=None, split=None, stripe=None, rust=0., metal=.15, r=.3, vuil='#7a4423'):
    """Autolak; b = tweede kleur boven split (hoogte) of als strepen over het midden, rust = roestplekken."""
    k = bpy.data.materials.new('lak'); k.use_nodes = True; t = k.node_tree; s = t.nodes['Principled BSDF']; s.inputs['Roughness'].default_value = r; s.inputs['Metallic'].default_value = metal; s.inputs['Coat Weight'].default_value = 1 - rust; s.inputs['Coat Roughness'].default_value = .04
    g = t.nodes.new('ShaderNodeNewGeometry'); x = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], x.inputs[0]); out = None
    def m(op, p, q):
        n = t.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((p, q)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: t.links.new(v, n.inputs[i])
        return n.outputs[0]
    def mix(f, p, q):
        n = t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; t.links.new(f, n.inputs[0])
        for i, v in ((6, p), (7, q)):
            if isinstance(v, tuple): n.inputs[i].default_value = v
            else: t.links.new(v, n.inputs[i])
        return n.outputs[2]
    if b and split: out = mix(m('GREATER_THAN', x.outputs[2], split), col(a), col(b))
    if b and stripe: y = m('ABSOLUTE', x.outputs[1], 0.); out = mix(m('MULTIPLY', m('GREATER_THAN', y, stripe[0]), m('LESS_THAN', y, stripe[1])), col(a), col(b))
    if rust:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.6; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .68; t.links.new(g.outputs['Position'], n.inputs[0]); f = m('MULTIPLY', m('SUBTRACT', n.outputs[0], .62 - .1 * rust), 14.); f = m('MINIMUM', m('MAXIMUM', f, 0.), 1.); out = mix(f, out or col(a), col(vuil))
    if out: t.links.new(out, s.inputs['Base Color'])
    else: s.inputs['Base Color'].default_value = col(a)
    return k
def obj(vs, fs, m, bev=0, sub=0, smooth=True, seg=3):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); me.validate(); me.materials.append(m); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); 
    if bev and smooth: w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return o
CUBE = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def box(x0, x1, y0, y1, z0, z1, m, bev=.015): return obj([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], CUBE, m, bev)
def both(f): f(1); f(-1)
def tube(pts, r, m, closed=False):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); return o
def lathe(c, prof, m, axis='y', n=40, sub=0):
    vs = []
    for r, h in prof:
        for a in range(n):
            p, q = r * math.cos(a * 2 * math.pi / n), r * math.sin(a * 2 * math.pi / n); v = {'y': (p, h, q), 'x': (h, p, q), 'z': (p, q, h)}[axis]; vs.append((c[0] + v[0], c[1] + v[1], c[2] + v[2]))
    return obj(vs, [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(prof) - 1) for a in range(n)], m, 0, sub)
def wheel(x, y, r, w, rim='alu', white=0):
    s = 1 if y > 0 else -1; ty = mat('band', '#16161a', .75); R = r * (.66 if rim != 'spaak' else .74); o = y
    lathe((x, o, r), [(R, -w / 2), (r * .93, -w / 2), (r, -w * .32), (r, w * .32), (r * .93, w / 2), (R, w / 2)], ty)
    if white: lathe((x, o, r), [(R * 1.02, s * (w / 2 + .004)), (r * .9, s * (w / 2 + .004))], mat('wit', '#ece7da', .6))
    al = mat('chroom', '#d9dde2', .12, 1.) if rim in ('chroom', 'spaak') else mat('alu', '#b9bec6', .28, 1.) if rim == 'alu' else mat('staal', '#8d9299', .45, .8) if rim == 'staal' else mat('goudvelg', '#c9a24a', .25, 1.)
    dk = mat('wieldiep', '#1a1b1f', .6); lathe((x, o, r), [(.01, s * w * .12), (R, s * w * .12)], dk); lathe((x, o, r), [(R, -w / 2), (R, s * w * .5), (R * .93, s * w * .5), (R * .9, s * w * .2)], al)
    if rim == 'chroom' or rim == 'staal': lathe((x, o, r), [(.01, s * w * .56), (R * .35, s * w * .54), (R * .5, s * w * .4), (R * .8, s * w * .36), (R * .93, s * w * .46)], al)
    else:
        n = 18 if rim == 'spaak' else 5
        for i in range(n): a = i * 2 * math.pi / n + .3; tube([(x + R * .12 * math.cos(a), o + s * w * .42, r + R * .12 * math.sin(a)), (x + R * .95 * math.cos(a), o + s * w * .4, r + R * .95 * math.sin(a))], R * (.025 if rim == 'spaak' else .1), al)
        lathe((x, o, r), [(.01, s * w * .52), (R * .18, s * w * .5), (R * .22, s * w * .34)], al)
def loft(st, m, arches=(), sub=2):
    """st = [(x, halve breedte, onderkant, bovenkant, bolling)]. Doorsnede met een taille en ronde schouders."""
    vs = []; prof = lambda w, b, t, c: [(0, b), (w * .8, b), (w * .97, b + (t - b) * .2), (w, b + (t - b) * .52), (w * .965, b + (t - b) * .84), (w * .84, t - c * .25), (w * .45, t + c * .55), (0, t + c * .7)]
    for x, w, b, t, c in st: p = prof(w, b, t, c); vs += [(x, y, z) for y, z in p] + [(x, -y, z) for y, z in p[-2:0:-1]]
    n = 14; fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(st) - 1) for a in range(n)] + [tuple(range(n)), tuple(range(len(vs) - n, len(vs)))]
    o = obj(vs, fs, m, 0, sub)
    for x, r in arches:
        c = lathe((x, 0, r * .92), [(.001, -2), (r * 1.13, -2), (r * 1.13, 2), (.001, 2)], mat('kuip', '#0d0d10', .9), 'y', 48); c.hide_render = True; b = o.modifiers.new('a', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    return o
def cabin(x0, x1, r0, r1, w0, w1, z0, z1, lak, posts=(.5,), glass='#10161c', roof=True, crown=.05):
    """Ruiten als glad glas, met stijlen en een dak in de kleur van de auto. x0/x1 = voet, r0/r1 = dak."""
    g = mat('glas' + glass, glass, .04, 0., 1.); q = lambda e, f, z, w: [(e, -w, z), (e, w, z), (f, -w, z), (f, w, z)]
    v = [(x0, -w0, z0), (x0, -w1, z1), (x0, w0, z0), (x0, w1, z1), (x1, -w0, z0), (x1, -w1, z1), (x1, w0, z0), (x1, w1, z1)]; v[1] = (r0, -w1, z1); v[3] = (r0, w1, z1); v[5] = (r1, -w1, z1); v[7] = (r1, w1, z1); obj(v, CUBE, g, .05)
    if not roof: return
    L = r1 - r0; st = [(r0 - .05, w1 * .99, 0), (r0 + L * .06, w1 * 1.02, .5), (r0 + L * .3, w1 * 1.05, .95), (r0 + L * .7, w1 * 1.05, 1), (r1 - L * .06, w1 * 1.02, .6), (r1 + .05, w1 * .99, .05)]; vs = []
    for x, w, c in st: vs += [(x, -w, z1 - .03), (x, -w * .96, z1 + .015 + crown * c * .4), (x, -w * .5, z1 + .02 + crown * c), (x, w * .5, z1 + .02 + crown * c), (x, w * .96, z1 + .015 + crown * c * .4), (x, w, z1 - .03)]
    obj(vs, [(i * 6 + a, i * 6 + (a + 1) % 6, i * 6 + 6 + (a + 1) % 6, i * 6 + 6 + a) for i in range(5) for a in range(6)] + [(0, 1, 2, 3, 4, 5), tuple(range(30, 36))], lak, 0, 2)
    def side(s):
        a = lambda t: ((x0 + (x1 - x0) * t, s * (w0 + .004), z0 - .02), (r0 + (r1 - r0) * t, s * (w1 + .004), z1))
        for t, r in ((0, .032), (1, .045), *((p, .03) for p in posts)): tube(a(t), r, lak)
    both(side)
CH = lambda: mat('chroom', '#d9dde2', .12, 1.)
def lamps(x, y, z, r, kind='rond', ring=True):
    lens = mat('koplamp', '#f4f3ea', .08, .0, 1., .5)
    def f(s):
        if kind == 'rond': lathe((x, s * y, z), [(.001, -r * .5), (r * .6, -r * .42), (r, -r * .05), (r, r * .8)], lens, 'x'); ring and lathe((x, s * y, z), [(r, -r * .12), (r * 1.18, -r * .02), (r * 1.18, r * .9)], CH(), 'x')
        else: box(x - .02, x + .12, s * y - r * 1.5, s * y + r * 1.5, z - r * .55, z + r * .55, lens, .03)
    both(f)
def bumper(x, w, z, m, h=.07, d=.07): obj([(x + abs(t) ** 3 * .22 + k * d, t * w, z + j * h) for t in (-1, -.8, -.4, 0, .4, .8, 1) for k, j in ((0, -1), (0, 1), (1, 1), (1, -1))], [(i * 4 + a, i * 4 + (a + 1) % 4, i * 4 + 4 + (a + 1) % 4, i * 4 + 4 + a) for i in range(6) for a in range(4)] + [(0, 1, 2, 3), (24, 25, 26, 27)], m, 0, 2)
def plate(x, z, c='#e8c63a'): box(x - .012, x + .02, -.24, .24, z - .055, z + .055, mat('plaat' + c, c, .4), .008)
def grille(x, w, z0, z1, bars=4, c=None, vert=False):
    box(x, x + .1, -w, w, z0, z1, mat('grildiep', '#121317', .6), .02); b = c or CH()
    for i in range(bars):
        t = (i + .5) / bars
        if vert: tube([(x - .005, -w + 2 * w * t, z0), (x - .005, -w + 2 * w * t, z1)], .009, b)
        else: tube([(x - .005, -w, z0 + (z1 - z0) * t), (x - .005, w, z0 + (z1 - z0) * t)], .01, b)
    tube([(x, -w, z0), (x, w, z0), (x, w, z1), (x, -w, z1)], .014, b, True)
def seams(xs, w, z0, z1, grips=True):
    dk = mat('naad', '#0c0c0f', .8)
    def f(s):
        for x in xs: tube([(x, s * (w * .985), z0), (x, s * (w + .003), (z0 + z1) / 2), (x, s * (w * .968), z1)], .006, dk)
        if grips: [box(x - .19, x - .05, s * w - .012, s * w + .022, z1 - .13, z1 - .1, CH(), .008) for x in xs[1:]]
    both(f)
def mirrors(x, w, z, m): both(lambda s: box(x, x + .09, s * (w + .03), s * (w + .19), z, z + .12, m, .03))
def sill(x0, x1, w, z, m): both(lambda s: tube([(x0, s * w, z), (x1, s * w, z)], .014, m))
BLK = lambda: mat('zwart', '#1b1c20', .5)

def basis(p):
    """Een gewone auto uit een handvol maten."""
    L, w, r = p['L'] / 2, p['w'] / 2, p.get('r', .32); hb, hh, ht = p['belt'], p['hood'], p.get('trunk', p['belt']); g = p.get('gnd', .2); lak = paint(*p['lak'], **p.get('lk', {})); f, b = p['wielen']; x0, x1, r0, r1 = p['cab']; n = p.get('neus', .1); c = p.get('bol', .05)
    loft([(-L, w * .78, g + .12, hh - n - .06, .02), (-L + .06, w * .88, g + .03, hh - n, c), (-L + .32, w * .97, g, hh - n * .4, c), (x0 - .05, w, g, hh + (hb - hh) * .6, c), (x0 + .25, w, g, hb, .02), ((x0 + x1) / 2, w, g, hb, .02), (x1 - .15, w, g, hb, .02), (x1 + .12, w * .995, g, (hb + ht) / 2 if x1 < L - .3 else ht, c * .6), (L - .3, w * .96, g + .02, ht, c), (L - .06, w * .88, g + .06, ht - .05, c), (L, w * .8, g + .14, ht - .11, .02)] if x1 < L - .35 else [(-L, w * .8, g + .12, hh - n - .06, .02), (-L + .06, w * .9, g + .03, hh - n, c), (-L + .32, w * .97, g, hh - n * .4, c), (x0 - .05, w, g, hh + (hb - hh) * .6, c), (x0 + .25, w, g, hb, .02), ((x0 + x1) / 2, w, g, hb, .02), (L - .15, w * .98, g, hb, .02), (L - .03, w * .93, g + .04, hb - .02, .02), (L, w * .88, g + .1, hb - .06, .01)], lak, [(f, r), (b, r)])
    if p.get('dak', True): cabin(x0, x1, r0, r1, w * .93, w * p.get('taps', .76), hb - .03, p['H'], lak, p.get('stijl', (.52,)))
    for x in (f, b): both(lambda s: wheel(x, s * (w - .1), r, p.get('band', .2), p.get('velg', 'staal'), p.get('wit', 0)))
    box(-L + .3, L - .3, -w * .8, w * .8, g - .02, g + .3, mat('kuip', '#0d0d10', .9), 0)
    chrome = p.get('chroom', 0); bm = CH() if chrome else BLK() if p.get('bump', 1) == 1 else lak; bumper(-L - .06, w * .93, g + .17, bm, .05 if chrome else .085)
    z = hh - n - .14; lamps(-L - .01, w * .68, p.get('lz', z), p.get('lr', .1), p.get('lamp', 'vak'), chrome)
    if p.get('gril', 1): grille(-L - .012, w * p.get('gw', .42), z - .07, z + .07, p.get('gn', 3), None if chrome else BLK())
    plate(-L - .085, g + .17, p.get('plaat', '#e8c63a')); seams(p.get('naad', [x0 + .28, x0 + .28 + (x1 - x0) * .42, x1 - .2]), w, g + .12, hb - .03)
    mirrors(x0 + .3, w * .95, hb + .02, BLK() if not chrome else CH()); both(lambda s: box(-L + .03, -L + .2, s * w * .86, s * w * .945, z - .04, z + .03, mat('knipper', '#e8862a', .2, 0, 1), .02))
    if p.get('lijst'): sill(-L + .35, L - .3, w + .004, g + (hb - g) * .5, CH() if chrome else BLK())
    return lak
CARS = {}
def car(f): CARS[f.__name__] = f; return f
hatch = dict(L=3.7, w=1.6, H=1.42, belt=.88, hood=.84, trunk=.88, cab=(-.72, 1.78, .02, 1.35), wielen=(-1.18, 1.2), r=.29)
sedan = dict(L=4.5, w=1.74, H=1.42, belt=.9, hood=.86, trunk=.92, cab=(-.78, 1.42, -.02, .92), wielen=(-1.36, 1.36), r=.31)
@car
def a_deuk(): basis({**hatch, 'lak': ('#5f7f9a',), 'lk': dict(rust=.7, r=.5, metal=0), 'L': 3.35, 'wielen': (-1.05, 1.08), 'cab': (-.7, 1.62, 0, 1.2), 'H': 1.44, 'lamp': 'rond', 'lr': .095})
@car
def a_hatch(): l = basis({**hatch, 'lak': ('#a3262c',), 'velg': 'alu', 'lijst': 1, 'lr': .11}); box(1.35, 1.78, -.6, .6, 1.44, 1.48, l, .02)
@car
def a_station(): basis({**sedan, 'lak': ('#3f5a45',), 'L': 4.6, 'cab': (-.8, 2.2, -.05, 1.95), 'H': 1.46, 'stijl': (.36, .68), 'lijst': 1}); both(lambda s: tube([(.05, s * .55, 1.56), (1.85, s * .55, 1.56)], .018, CH())); [tube([(x, -.55, 1.56), (x, .55, 1.56)], .014, CH()) for x in (.4, 1.4)]
@car
def a_bestel():
    l = basis(dict(L=4.7, w=1.9, H=1.95, belt=1.12, hood=1.02, cab=(-1.6, -.45, -1.0, -.5), wielen=(-1.5, 1.45), r=.33, lak=('#e9e9e6',), taps=.84, stijl=(), naad=[-1.25, -.42], neus=.12, lr=.13, gw=.45)); w = .95
    obj([(x, y, z) for x, a in ((-.55, 0), (2.33, 0)) for y in (-w * .97, w * .97) for z in (1.0, 2.02)], CUBE, l, .1, 0, True, 5); seams([.5, 1.5], w * .985, .4, 1.85, False)
@car
def a_les(): basis({**hatch, 'lak': ('#e6e9ec',), 'velg': 'alu', 'L': 3.9, 'lr': .12}); box(.35, .72, -.34, .34, 1.5, 1.76, mat('lesblauw', '#1f5fb0', .35), .03); box(.33, .345, -.05, .0, 1.56, 1.71, mat('leswit', '#ffffff', .4, 0, 0, .4), .002); box(.33, .345, -.05, .09, 1.56, 1.605, mat('leswit', '#ffffff'), .002)
@car
def a_sedan(): basis({**sedan, 'lak': ('#8f979f',), 'lk': dict(metal=.7), 'velg': 'alu', 'lijst': 1, 'lr': .12, 'bump': 0})
def bak(l, x0, x1, w, z0, z1): d = mat('laadbak', '#2a2622', .8); box(x0 + .06, x1 - .08, -w + .1, w - .1, z1 - .1, z1 + .012, d, 0); both(lambda s: box(x0, x1, s * w * .93, s * w * .99, z1 - .05, z1 + .06, l, .02)); box(x1 - .08, x1, -w * .95, w * .95, z1 - .05, z1 + .06, l, .02)
@car
def a_pickup(): l = basis(dict(L=5.0, w=1.86, H=1.66, belt=1.06, hood=1.04, trunk=1.0, cab=(-.85, .62, -.38, .48), wielen=(-1.5, 1.5), r=.37, gnd=.32, lak=('#4f7f86',), lk=dict(rust=1., r=.55, metal=0), stijl=(), chroom=1, lamp='rond', lr=.11, gw=.5, gn=5, naad=[-.5, .55], velg='staal')); bak(l, .75, 2.42, .93, .5, 1.0)
@car
def a_taxi(): basis({**sedan, 'lak': ('#eeb211',), 'L': 4.9, 'w': 1.84, 'belt': .95, 'hood': .93, 'trunk': .96, 'H': 1.46, 'chroom': 1, 'gw': .55, 'gn': 5, 'velg': 'chroom', 'lamp': 'rond'}); box(.3, .6, -.36, .36, 1.54, 1.72, mat('taxibord', '#fff2c4', .4, 0, 0, .8), .04); bk, wt = BLK(), mat('wit', '#ece7da', .6); [both(lambda s: box(-1.0 + i * .12, -.88 + i * .12, s * .921, s * .931, .56 + j * .07, .63 + j * .07, bk if (i + j) % 2 else wt, 0)) for i in range(20) for j in range(2)]
@car
def a_kever():
    l = paint('#6fa8a0'); w = .62
    loft([(-1.98, .34, .3, .5, .02), (-1.86, .5, .26, .66, .1), (-1.5, .62, .24, .86, .1), (-.8, .7, .22, .98, .06), (-.3, .74, .22, 1.0, .02), (.6, .74, .22, 1.0, .02), (1.2, .7, .24, .96, .08), (1.65, .58, .28, .76, .1), (1.9, .4, .34, .54, .04)], l)
    cabin(-.72, 1.3, -.28, .72, .67, .5, .95, 1.44, l, (.45,), crown=.09); both(lambda s: tube([(-.1, s * .75, .3), (.8, s * .75, .3)], .06, BLK()))
    for x in (-1.22, 1.2):
        both(lambda s: (wheel(x, s * .66, .33, .17, 'chroom', 1), obj([(x + math.cos(a) * R, s * y, .33 + math.sin(a) * R * .98) for a in [math.pi * i / 10 - .25 * (i == 0) + .25 * (i == 10) for i in range(11)] for R, y in ((.36, .5), (.44, .53), (.45, .72), (.4, .82), (.35, .82))], [(i * 5 + k, i * 5 + k + 1, i * 5 + 6 + k, i * 5 + 5 + k) for i in range(10) for k in range(4)], l, 0, 2)))
    both(lambda s: lathe((-1.6, s * .67, .72), [(.001, -.06), (.08, -.05), (.115, 0), (.115, .05), (.07, .22)], mat('koplamp', '#f4f3ea', .08, 0, 1, .5), 'x')); both(lambda s: lathe((-1.6, s * .67, .72), [(.115, -.015), (.13, 0), (.12, .07)], CH(), 'x')); bumper(-2.1, .72, .42, CH(), .04, .05); seams([-.32, .52], .745, .34, .97); plate(-2.12, .5); mirrors(-.4, .7, 1.02, CH()); tube([(-1.9, 0, .72), (-1.4, 0, .97), (-.8, 0, 1.03)], .012, CH())
@car
def a_jeep():
    l = basis(dict(L=3.9, w=1.72, H=1.82, belt=1.14, hood=1.14, cab=(-.62, 1.88, -.42, 1.8), wielen=(-1.2, 1.2), r=.42, band=.26, gnd=.45, neus=.02, bol=.02, lak=('#5d6b3a',), lk=dict(metal=0, r=.55), taps=.9, stijl=(.4, .72), lamp='rond', lr=.11, gw=.38, gn=7, naad=[-.35, .45, 1.3])); lathe((2.06, 0, .98), [(.2, -.1), (.38, -.1), (.4, .1), (.2, .1)], mat('band', '#16161a', .75), 'x'); [tube([(-.2 + i * .45, -.66, 1.92), (-.2 + i * .45, .66, 1.92)], .02, BLK()) for i in range(5)]; both(lambda s: tube([(-.25, s * .66, 1.94), (1.7, s * .66, 1.94)], .025, BLK())); both(lambda s: box(-1.72, -.75, s * .82, s * .98, .9, .95, BLK(), .03)); tube([(-2.02, -.5, .6), (-2.1, -.5, 1.0), (-2.1, .5, 1.0), (-2.02, .5, .6)], .03, BLK())
@car
def a_politie(): basis({**sedan, 'lak': ('#f1f2f3',), 'L': 4.6, 'velg': 'alu', 'lamp': 'rond', 'lr': .1, 'chroom': 1, 'gn': 4}); rd, bl = mat('pr', '#d8432e', .4), mat('pb', '#1f4fa8', .4); both(lambda s: [box(-1.0 + i * .24, -.86 + i * .24, s * .871, s * .884, .52, .68, bl if i % 2 else rd, 0) for i in range(9)]); box(.15, .5, -.6, .6, 1.5, 1.55, BLK(), .02); both(lambda s: lathe((.32, s * .4, 1.55), [(.12, 0), (.12, .1), (.08, .17), (.001, .19)], mat('zwaai', '#1c55ff', .1, 0, 1, 1.6), 'z'))
@car
def a_busje():
    l = paint('#e8dcc0', '#d9772f', .0); l = paint('#d9772f', '#efe5cd', 1.02); w = .86
    loft([(-2.1, .7, .3, 1.0, .02), (-2.08, .8, .26, 1.12, .02), (-1.95, .85, .24, 1.2, .02), (-1.4, w, .24, 1.2, .02), (0, w, .24, 1.2, .02), (1.5, w, .24, 1.2, .02), (1.98, .84, .26, 1.2, .02), (2.08, .74, .34, 1.12, .02)], l, [(-1.25, .32), (1.25, .32)]); cabin(-2.0, 2.0, -1.72, 1.86, .84, .73, 1.18, 1.76, l, (.2, .4, .6, .8), crown=.1)
    for x in (-1.25, 1.25): both(lambda s: wheel(x, s * (w - .1), .32, .18, 'chroom', 1))
    box(-1.8, 1.8, -.7, .7, .22, .5, mat('kuip', '#0d0d10', .9), 0); lamps(-2.1, .54, .78, .12, 'rond'); bumper(-2.2, .84, .42, mat('crb', '#efe5cd', .35, 0, 1), .06, .06); seams([-1.0, -.3, .6], w, .36, 1.14); both(lambda s: tube([(-2.02, s * .62, 1.03), (-1.9, s * .84, 1.03), (1.95, s * .855, 1.03)], .013, CH())); mirrors(-1.75, .84, 1.24, CH()); plate(-2.22, .42)
    obj([(x, y, z) for x, a in ((-1.3, .05), (-1.0, .2), (-.2, .27), (.8, .26), (1.5, .12), (1.7, .03)) for y, z in ((-a, 2.0), (a, 2.0), (a, 2.05), (-a, 2.05))], [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(5) for k in range(4)] + [(0, 1, 2, 3), (20, 21, 22, 23)], paint('#3fa7a0', '#f6efdc', None, (.0, .035)), 0, 2); [tube([(x, -.66, 1.94), (x, .66, 1.94)], .018, CH()) for x in (-.7, .9)]
def open_(w, x0, x1, z, leer, stuur=True):
    d = mat('leer' + leer, leer, .55); box(x0 + .1, x1, -w + .1, w - .1, z - .3, z + .015, mat('vloerdonker', '#1a1512', .9), .02)
    both(lambda s: [obj([(a + c, s * .36 + y, zz) for a, zz in ((x0 + .75, z - .15), (x0 + .95, z + .3)) for c in (0, .16) for y in (-.25, .25)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], d, .07)]); both(lambda s: box(x0 + .3, x0 + .85, s * .36 - .25, s * .36 + .25, z - .2, z - .02, d, .06))
    if x1 - x0 > 1.6: obj([(a + c, y, zz) for a, zz in ((x1 - .3, z - .1), (x1 - .16, z + .16)) for c in (0, .14) for y in (-w + .16, w - .16)], CUBE and [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], d, .06)
    c = [(x0 + .34 + .04 * math.sin(a), .36 + .17 * math.cos(a), z + .1 + .17 * math.sin(a)) for a in [i * 2 * math.pi / 24 for i in range(24)]]; tube(c, .015, BLK(), True)
def ruit(x, w, z, h, lean=.35):
    g = mat('ruitje', '#a9c4cf', .03, 0., 1.); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .28; obj([(x, -w, z), (x, w, z), (x + lean, w * .86, z + h), (x + lean, -w * .86, z + h)], [(0, 1, 2, 3)], g, 0, 0, False); tube([(x, -w, z), (x + lean, -w * .86, z + h), (x + lean, w * .86, z + h), (x, w, z)], .02, CH())
@car
def a_cabrio(): basis({**sedan, 'lak': ('#79b7c4',), 'lk': dict(metal=.1), 'L': 4.7, 'w': 1.78, 'belt': .86, 'hood': .86, 'trunk': .86, 'cab': (-.55, 1.1, 0, 1), 'dak': False, 'chroom': 1, 'lamp': 'rond', 'lr': .1, 'gw': .62, 'gn': 4, 'velg': 'chroom', 'wit': 1, 'lijst': 1, 'naad': [-.35, .75]}); open_(.89, -.55, 1.15, .87, '#b9402f'); ruit(-.5, .76, .86, .4); [box(1.18, 1.42, -.72, .72, .9, .99, mat('kap', '#efe6d2', .85), .05)]
@car
def a_brand():
    l = basis(dict(L=6.0, w=2.1, H=2.05, belt=1.32, hood=1.3, cab=(-2.75, -1.1, -2.55, -1.15), wielen=(-1.95, 1.55), r=.44, band=.28, gnd=.42, neus=.02, bol=.02, lak=('#c0251c',), taps=.9, stijl=(.5,), chroom=1, lamp='rond', lr=.13, gw=.5, gn=6, naad=[-2.4, -1.75, -1.1], velg='chroom')); box(-.95, 2.95, -1.02, 1.02, 1.0, 1.95, l, .05); wt = mat('wit', '#ece7da', .6); both(lambda s: box(-2.95, 2.9, s * 1.035, s * 1.056, .92, 1.02, wt, 0)); rl = mat('rolluik', '#aeb4bb', .35, .9); both(lambda s: [box(-.8 + i * 1.2, .25 + i * 1.2, s * 1.0, s * 1.03, 1.08, 1.8, rl, .01) for i in range(3)]); both(lambda s: [tube([(-.8 + i * 1.2, s * 1.034, z), (.25 + i * 1.2, s * 1.034, z)], .006, BLK()) for i in range(3) for z in (1.2, 1.32, 1.44, 1.56, 1.68)])
    al = mat('alu', '#b9bec6', .28, 1.); [tube([(-2.4, y, 2.3), (2.9, y, 2.3)], .035, al) for y in (-.62, -.2)]; [tube([(-2.3 + i * .3, -.62, 2.3), (-2.3 + i * .3, -.2, 2.3)], .02, al) for i in range(18)]; [tube([(x, -.4, 1.95), (x, -.4, 2.3)], .03, al) for x in (-1.0, 2.6)]; both(lambda s: lathe((-1.9, s * .6, 2.12), [(.13, 0), (.13, .11), (.08, .19), (.001, .21)], mat('zwaai', '#1c55ff', .1, 0, 1, 1.6), 'z')); lathe((-3.12, 0, 1.2), [(.001, -.14), (.09, -.12), (.13, .0), (.05, .1)], CH(), 'x')
@car
def a_muscle(): basis({**sedan, 'lak': ('#1c1d22', '#d8d4ca'), 'lk': dict(stripe=(.1, .32), metal=.3), 'L': 4.75, 'w': 1.88, 'H': 1.3, 'belt': .9, 'hood': .9, 'trunk': .95, 'cab': (-.35, 1.65, .4, 1.05), 'stijl': (), 'chroom': 1, 'lamp': 'rond', 'lr': .1, 'gw': .62, 'gn': 3, 'velg': 'alu', 'r': .34, 'band': .27, 'gnd': .19, 'neus': .06, 'naad': [-.05, 1.1]}); box(-1.55, -.75, -.3, .3, .93, 1.0, BLK(), .05)
@car
def a_limo(): basis({**sedan, 'lak': ('#f3f2ee',), 'lk': dict(metal=.05), 'L': 6.9, 'w': 1.86, 'H': 1.46, 'belt': .94, 'hood': .92, 'trunk': .95, 'cab': (-2.0, 2.45, -1.4, 1.95), 'wielen': (-2.5, 2.5), 'r': .34, 'stijl': (.2, .4, .6, .8), 'chroom': 1, 'gw': .36, 'gn': 9, 'velg': 'chroom', 'lijst': 1, 'lr': .1, 'naad': [-1.7, -.85, 1.1, 2.0]})
@car
def a_hotrod():
    l = paint('#5a1a7a', '#ef7a1c', None, (.0, .09)); w = .6; loft([(-1.55, .3, .42, .86, .02), (-1.45, .34, .38, .93, .05), (-.6, .46, .36, .98, .05), (-.35, .58, .34, 1.0, .02), (.6, .66, .34, 1.02, .02), (1.3, .64, .36, 1.0, .06), (1.75, .5, .44, .82, .06), (1.85, .36, .5, .72, .02)], l); cabin(-.35, 1.0, -.2, .75, .58, .5, .98, 1.42, l, (), crown=.05); grille(-1.62, .24, .44, .9, 9, None, True)
    for x, r, b, y in ((-1.45, .33, .17, .78), (1.2, .43, .34, .84)): both(lambda s: wheel(x, s * y, r, b, 'alu'))
    tube([(-1.45, -.78, .33), (-1.45, .78, .33)], .04, CH()); eng = mat('alu', '#b9bec6', .28, 1.); box(-1.25, -.6, -.2, .2, .95, 1.12, eng, .03); [lathe((x, y, 1.12), [(.05, 0), (.05, .12), (.085, .2), (.001, .18)], CH(), 'z') for x in (-1.1, -.92, -.74) for y in (-.1, .1)]; both(lambda s: [tube([(-1.2 + i * .17, s * .3, .85), (-1.15 + i * .17, s * .52, .7), (-.95 + i * .17, s * .56, .5)], .028, CH()) for i in range(4)]); both(lambda s: tube([(-.95, s * .57, .47), (.6, s * .74, .36), (.75, s * .75, .36)], .05, CH())); lamps(-1.5, .46, .72, .1, 'rond'); seams([-.22, .6], .625, .45, .98, False); box(-1.75, -1.7, -.2, .2, .3, .38, CH(), .02)
@car
def a_sport():
    l = paint('#c4161c'); w = .98; loft([(-2.15, .62, .24, .4, .01), (-2.08, .8, .16, .48, .03), (-1.75, .94, .13, .62, .05), (-1.25, w, .12, .75, .04), (-.7, .97, .12, .77, .03), (0, .95, .12, .8, .02), (.7, .97, .12, .87, .02), (1.25, 1.0, .13, .93, .03), (1.8, .97, .18, .88, .03), (2.1, .88, .28, .8, .01)], l, [(-1.3, .34), (1.25, .36)]); cabin(-.8, 1.35, .0, .55, .82, .58, .77, 1.14, l, (.62,), crown=.03)
    for x, r in ((-1.3, .34), (1.25, .36)): both(lambda s: wheel(x, s * .87, r, .28, 'alu'))
    box(-1.7, 1.7, -.75, .75, .13, .4, mat('kuip', '#0d0d10', .9), 0); both(lambda s: obj([(-1.98, s * .52, .5), (-1.95, s * .82, .5), (-1.5, s * .86, .72), (-1.6, s * .66, .71)], [(0, 1, 2, 3)], mat('koplamp', '#f4f3ea', .08, 0, 1, .5), 0)); bk = BLK(); both(lambda s: box(-2.13, -2.0, s * .42 - .18, s * .42 + .18, .22, .36, bk, .03)); both(lambda s: obj([(.35, s * .966, .38), (.75, s * .99, .34), (.8, s * 1.0, .72), (.55, s * .985, .7)], [(0, 1, 2, 3)], bk, 0, 0, False)); both(lambda s: tube([(1.7, s * .6, .88), (1.8, s * .6, 1.1)], .03, l)); box(1.68, 2.02, -.9, .9, 1.1, 1.14, l, .02); seams([-.62, .3], .963, .25, .78, False); mirrors(-.45, .88, .84, l); both(lambda s: tube([(-1.0, s * .93, .17), (.95, s * .95, .17)], .03, bk))
@car
def a_race():
    l = paint('#1d4f9e', '#f0c330', None, (.0, .05)); loft([(-2.3, .08, .2, .3, .01), (-2.0, .14, .18, .36, .02), (-1.2, .25, .16, .52, .04), (-.5, .36, .15, .62, .03), (.1, .4, .14, .64, .02), (.7, .36, .15, .8, .05), (1.4, .24, .18, .6, .04), (1.95, .12, .24, .44, .02)], l); both(lambda s: loft([(-.35, .02, .16, .3, .0), (-.25, .2, .14, .5, .02), (.5, .22, .14, .5, .03), (1.2, .1, .15, .34, .01)], l, (), 2).__setattr__('location', (0, s * .52, 0))); bk = BLK(); box(-.42, .25, -.26, .26, .52, .665, mat('kuip', '#0d0d10', .9), .04)
    lathe((.12, 0, .74), [(.001, .14), (.09, .12), (.13, .02), (.12, -.08), (.09, -.12)], mat('helm', '#f0f0ec', .15, 0, 1), 'z'); box(-.02, .03, -.1, .1, .72, .78, bk, .02); tube([(-.45, 0, .62), (-.2, 0, .86), (.1, .0, .94), (.35, .24, .86), (.45, .3, .66)], .02, bk); tube([(.1, 0, .94), (.35, -.24, .86), (.45, -.3, .66)], .02, bk)
    for x, r, b, y in ((-1.45, .33, .3, .78), (1.4, .34, .38, .74)): both(lambda s: (wheel(x, s * y, r, b, 'goud'), tube([(x - .2, s * .2, .34), (x, s * y * .85, .34)], .018, bk), tube([(x + .25, s * .22, .44), (x, s * y * .85, .42)], .018, bk)))
    box(-2.42, -2.12, -.9, .9, .12, .15, l, .01); box(-2.3, -2.1, -.9, .9, .2, .22, l, .01); both(lambda s: box(-2.45, -2.05, s * .9, s * .92, .1, .32, l, .01)); box(1.75, 2.05, -.55, .55, .92, .95, l, .01); box(1.9, 2.12, -.55, .55, 1.0, 1.03, l, .01); both(lambda s: box(1.7, 2.14, s * .55, s * .57, .5, 1.06, l, .01)); wt = mat('wit', '#ece7da', .6); both(lambda s: lathe((.3, s * .74, .33), [(.001, 0), (.12, 0)], wt, 'y'))
@car
def a_vleugel():
    l = paint('#b9bfc6', None, None, None, 0., .95, .2); loft([(-2.25, .5, .28, .5, .02), (-2.15, .66, .22, .64, .06), (-1.75, .8, .2, .8, .08), (-1.2, .87, .18, .86, .07), (-.4, .86, .18, .88, .05), (.2, .84, .18, .9, .02), (.9, .86, .18, .92, .04), (1.45, .86, .2, .86, .07), (1.95, .68, .28, .68, .07), (2.2, .4, .38, .54, .03)], l, [(-1.35, .34), (1.3, .34)]); cabin(-.35, 1.25, .1, .72, .72, .5, .88, 1.26, l, (.0,), crown=.05)
    for x in (-1.35, 1.3): both(lambda s: wheel(x, s * .77, .34, .19, 'spaak'))
    box(-1.7, 1.7, -.65, .65, .2, .5, mat('kuip', '#0d0d10', .9), 0); grille(-2.28, .4, .4, .6, 1); lamps(-2.05, .6, .66, .11, 'rond'); bumper(-2.34, .72, .34, CH(), .04, .05); rd = mat('rood', '#a01f22', .5)
    def deur(s):
        # de deur scharniert in het dak: omhoog en naar buiten
        P = [(-.05, .16, 1.33), (.68, .16, 1.33), (.72, .52, 1.72), (-.12, .52, 1.72), (.78, .98, 1.82), (-.2, .98, 1.82)]; v = [(x, s * y, z + k) for k in (0, .05) for x, y, z in P]
        obj(v, [(0, 1, 2, 3), (3, 2, 4, 5), (6, 9, 8, 7), (9, 11, 10, 8), (0, 6, 7, 1), (1, 7, 8, 2), (2, 8, 10, 4), (4, 10, 11, 5), (5, 11, 9, 3), (3, 9, 6, 0)], l, .02); obj([(x * .8 + .06, s * y, z - .012) for x, y, z in P[2:]], [(1, 0, 2, 3)], rd, 0, 0, False); tube([(.1, s * .3, 1.3), (.12, s * .62, 1.68)], .012, CH())
    both(deur); both(lambda s: [box(-1.0 + i * .09, -.95 + i * .09, s * .855, s * .885, .55, .72, CH(), .005) for i in range(5)])

# ---------- de tien uit de containers (items9.js) ----------
def bank(x0, x1, w, z, c, h=.42, y=0.): d = mat('leer' + c, c, .55); box(x0, x1, y - w, y + w, z - .1, z + .02, d, .05); obj([(x, y + q, a) for x, a in ((x1 - .1, z), (x1 + .04, z + h)) for x in (x, x + .11) for q in (-w, w)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], d, .05)
def stuur(x, y, z, r=.17): tube([(x + r * .35 * math.sin(a), y + r * math.cos(a), z + r * .92 * math.sin(a)) for a in [i * 2 * math.pi / 24 for i in range(24)]], .016, BLK(), True); tube([(x, y, z), (x - .22, y, z - .3)], .02, BLK())
def spatbord(x, y, r, b, m, a0=.1, a1=.9): lathe_ = [math.pi * (a0 + (a1 - a0) * i / 10) for i in range(11)]; obj([(x + math.cos(a) * R, y + q, r + math.sin(a) * R) for a in lathe_ for R, q in ((r * 1.1, -b / 2), (r * 1.17, -b / 2), (r * 1.17, b / 2), (r * 1.1, b / 2))], [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(10) for k in range(4)] + [(0, 1, 2, 3), (40, 41, 42, 43)], m, .01)
@car
def a_golf():
    l = paint('#f0ede2', None, None, None, 0., .05); w = .56; loft([(-1.18, .42, .3, .62, .04), (-1.05, .52, .24, .8, .06), (-.72, w, .22, .86, .03), (-.55, w, .22, .42, 0), (.1, w, .22, .4, 0), (.2, w, .22, .7, 0), (1.05, w, .24, .72, .02), (1.18, .48, .32, .64, .02)], l, [(-.82, .23), (.82, .23)])
    for x in (-.82, .82): both(lambda s: wheel(x, s * .5, .23, .17, 'staal'))
    bank(.12, .62, .5, .82, '#a8713f', .4); [tube([(x, s * .53, z), (x2, s * .5, 1.78)], .018, CH()) for s in (-1, 1) for x, x2, z in ((-.8, -.62, .8), (.85, .8, .7))]; box(-.86, 1.0, -.6, .6, 1.76, 1.83, l, .04); ruit(-.78, .5, .86, .75, .13); stuur(-.42, .22, .95, .15); lamps(-1.13, .33, .6, .075, 'rond'); bumper(-1.22, .5, .36, BLK(), .05, .05)
    bag = mat('golftas', '#2f5a8c', .6); both(lambda s: lathe((1.02, s * .25, .7), [(.001, 0), (.12, .01), (.13, .6), (.1, .62)], bag, 'z')); [tube([(1.02 + dx, s * .25 + dy, 1.2), (1.05 + dx * 1.6, s * .25 + dy * 1.6, 1.55)], .012, CH()) for s in (-1, 1) for dx, dy in ((-.05, -.04), (.04, .05), (.05, -.05))]; box(-.7, .1, -.5, .5, .38, .425, mat('mat', '#23211f', .9), 0)
@car
def a_kei():
    l = paint('#e8e6da', None, None, None, .55, .05, .4); w = .7; loft([(-1.62, .6, .34, .92, .02), (-1.56, .67, .3, 1.02, .02), (-1.4, w, .28, 1.04, 0), (-.5, w, .28, 1.04, 0), (-.46, w * .98, .3, 1.02, 0)], l, [(-1.12, .27)]); cabin(-1.56, -.47, -1.26, -.52, .67, .58, 1.02, 1.68, l, (.12,), crown=.04)
    box(-1.2, 1.55, -.42, .42, .34, .5, mat('kuip', '#0d0d10', .9), 0); bl = mat('bakblauw', '#3d6f9a', .5); box(-.42, 1.62, -.71, .71, .62, .68, bl, .01); both(lambda s: box(-.42, 1.62, s * .7 - .015, s * .7 + .015, .66, .95, bl, .01)); box(-.42, -.39, -.7, .7, .66, 1.15, bl, .01); box(1.59, 1.62, -.7, .7, .66, .95, bl, .01); both(lambda s: [tube([(x, s * .72, .66), (x, s * .72, .94)], .014, bl) for x in (-.1, .3, .7, 1.1)])
    for x in (-1.12, 1.02): both(lambda s: wheel(x, s * .6, .27, .15, 'staal'))
    lamps(-1.6, .47, .68, .085, 'rond'); bumper(-1.7, .66, .42, BLK(), .05, .04); plate(-1.72, .52, '#f3f1ea'); seams([-1.3, -.55], w, .4, 1.0); mirrors(-1.5, .66, 1.12, BLK()); d = mat('krat', '#8a5a30', .8); [box(x, x + .5, y, y + .55, .68, 1.0, d, .015) for x, y in ((-.3, -.6), (.3, -.6), (-.3, .05))]
@car
def a_tuktuk():
    l = paint('#1f5fb8', '#f0c02a', .62); gl = mat('geel', '#f0c02a', .3, 0, 1); rd = mat('dakrood', '#c0302a', .5); w = .62; loft([(-1.0, .2, .42, .78, .04), (-.92, .34, .36, 1.0, .04), (-.62, .52, .3, 1.02, .02), (-.52, .6, .28, .42, 0), (.3, w, .28, .42, 0), (.36, w, .28, .72, 0), (1.18, w, .3, .8, .02), (1.3, .56, .36, .74, .02)], l, [(.88, .25)])
    wheel(-1.02, -.001, .25, .13, 'chroom', 1); spatbord(-1.02, 0, .25, .2, l); both(lambda s: tube([(-1.02, s * .1, .27), (-.84, s * .1, .8)], .025, CH())); both(lambda s: wheel(.88, s * .56, .25, .14, 'chroom', 1)); box(-.5, .4, -.55, .55, .4, .43, mat('mat', '#23211f', .9), 0)
    bank(-.28, .0, .3, .74, '#2a2522', .25); bank(.42, .92, .55, .8, '#c0302a', .5); ruit(-.74, .5, 1.02, .66, .16); [tube([(x, s * .57, z), (x2, s * .56, 1.7)], .022, CH()) for s in (-1, 1) for x, x2, z in ((.36, .36, .7), (1.2, 1.18, .78))]
    obj([(x, y, 1.68 + h + k) for x, h in ((-.72, 0), (-.55, .07), (.4, .1), (1.2, .07), (1.32, 0)) for y, k in ((-.68, 0), (-.6, .05), (.6, .05), (.68, 0), (.6, 0), (-.6, 0))], [(i * 6 + a, i * 6 + (a + 1) % 6, i * 6 + 6 + (a + 1) % 6, i * 6 + 6 + a) for i in range(4) for a in range(6)] + [tuple(range(6)), tuple(range(24, 30))], rd, 0, 1); both(lambda s: [box(-.6 + i * .2, -.5 + i * .2, s * .68 - .01, s * .68 + .01, 1.6, 1.71, gl if i % 2 else rd, .01) for i in range(9)])
    lamps(-1.0, .0, .86, .1, 'rond'); lamps(-.8, .42, .86, .06, 'rond'); tube([(-.72, -.36, 1.08), (-.62, 0, 1.12), (-.72, .36, 1.08)], .018, CH()); both(lambda s: tube([(-.5, s * .63, .44), (.36, s * .64, .44)], .02, CH())); mirrors(-.7, .56, 1.2, CH())
@car
def a_trekker():
    l = paint('#2f6b3a', None, None, None, .7, .05, .45); bk = BLK(); gd = mat('velggeel', '#d8a52a', .4); obj([(x, y, z) for x in (-1.32, -.1) for y in (-.27, .27) for z in (.72, 1.2)], CUBE, l, .09, 0, True, 5); grille(-1.35, .2, .76, 1.12, 7, None, True); box(-1.2, .9, -.16, .16, .5, .8, mat('blok', '#3a3d40', .55, .6), .03)
    both(lambda s: (wheel(.72, s * .68, .68, .3, 'staal'), wheel(-1.08, s * .56, .3, .14, 'staal'), spatbord(.72, s * .68, .7, .36, l, .12, .8))); both(lambda s: [obj([(.72 + math.cos(a + d) * R, s * (.68 + q), .68 + math.sin(a + d) * R) for R in (.62, .72) for q, d in ((-.15, 0), (.15, .12)) for d in (d, d + .06)], [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)], mat('band', '#16161a', .75), 0) for a in [i * math.pi / 11 for i in range(22)]])
    tube([(-1.08, -.56, .3), (-1.08, .56, .3)], .045, bk); lamps(-1.42, 0, 1.0, .14, 'rond'); tube([(-.75, .12, 1.2), (-.75, .12, 1.75), (-.82, .12, 1.82)], .035, bk); stuur(.12, 0, 1.36, .2); tube([(.55, 0, .8), (.62, 0, 1.08)], .03, bk); lathe((.62, 0, 1.08), [(.001, 0), (.2, .02), (.24, .1), (.22, .1), (.001, .05)], mat('zadel', '#8a2f22', .5, .4), 'z'); tube([(-1.34, 0, .6), (-1.5, 0, .5), (-1.5, .16, .5)], .015, bk); box(-.05, .5, -.5, .5, .5, .53, bk, .01)
@car
def a_buggy():
    l = paint('#e8701f', None, None, None, 0., .2); w = .62; loft([(-1.6, .24, .4, .56, .03), (-1.45, .42, .34, .68, .06), (-.95, .56, .32, .82, .06), (-.45, w, .32, .84, 0), (-.35, w, .32, .8, 0), (.62, w, .32, .8, 0), (1.05, .5, .4, .86, .04), (1.25, .34, .46, .78, .02)], l, [(-1.12, .34), (1.05, .4)]); open_(.62, -.45, .6, .82, '#23211f'); al = mat('alu', '#b9bec6', .28, 1.)
    both(lambda s: (wheel(-1.12, s * .7, .33, .22, 'alu'), wheel(1.05, s * .74, .4, .34, 'alu'), spatbord(-1.12, s * .7, .33, .26, l, .15, .85), spatbord(1.05, s * .74, .4, .36, l, .1, .8))); tube([(-1.12, -.7, .33), (-1.12, .7, .33)], .04, BLK()); ruit(-.5, .52, .84, .42, .16); both(lambda s: tube([(-.36, s * .5, 1.26), (.35, s * .5, 1.42), (.6, s * .48, 1.36), (.95, s * .46, .82)], .032, al)); [tube([(x, -.5, z), (x, .5, z)], .032, al) for x, z in ((-.36, 1.26), (.35, 1.42), (.6, 1.36))]
    lamps(-1.5, .34, .86, .1, 'rond'); [lamps(.32, y, 1.52, .075, 'rond') for y in (.18, .42)]; bumper(-1.72, .4, .5, al, .035, .035); box(1.0, 1.4, -.2, .2, .62, .9, al, .04); both(lambda s: tube([(1.1, s * .2, .7), (1.5, s * .3, .62), (1.62, s * .3, .95)], .04, CH()))
@car
def a_zijspan():
    l = paint('#7a1f26', None, None, None, 0., .2); bk = BLK(); yy = .42; al = mat('alu', '#b9bec6', .28, 1.)
    def w(x, y, r=.33): wheel(x, y, r, .1, 'spaak'); spatbord(x, y, r, .13, l, .05, .85)
    w(-.76, yy); w(.7, yy); w(.32, -.86, .3); [tube([(-.76, yy + q, .33), (-.5, yy + q * .9, .98)], .024, CH()) for q in (-.09, .09)]; tube([(-.42, yy - .36, 1.06), (-.5, yy - .15, 1.08), (-.5, yy + .15, 1.08), (-.42, yy + .36, 1.06)], .018, CH()); lathe((-.62, yy, .9), [(.001, -.05), (.07, -.04), (.11, 0), (.11, .06), (.05, .16)], mat('koplamp', '#f4f3ea', .08, .0, 1., .5), 'x'); lathe((-.62, yy, .9), [(.11, -.01), (.13, 0), (.125, .08), (.05, .2)], CH(), 'x')
    o = loft([(-.42, .07, .78, .92, .02), (-.3, .14, .72, .98, .03), (.0, .13, .72, .96, .03), (.16, .07, .74, .88, .02)], l); o.location.y = yy; z = mat('leerzw', '#201c1a', .5); obj([(x, yy + y, h) for x, b, a in ((.1, .1, .82), (.5, .15, .84), (.78, .1, .9)) for y, h in ((-b, a), (b, a), (b, a + .08), (-b, a + .08))], [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(2) for k in range(4)] + [(0, 1, 2, 3), (8, 9, 10, 11)], z, 0, 2)
    box(-.24, .22, yy - .13, yy + .13, .3, .5, al, .05); [lathe((x, yy, .48), [(.09, 0), (.1, .04), (.08, .05), (.1, .09), (.08, .1), (.1, .14), (.08, .15), (.1, .19), (.05, .24)], al, 'z') for x in (-.1, .12)]; tube([(-.2, yy + .16, .55), (-.1, yy + .18, .28), (.95, yy + .18, .3)], .035, CH()); tube([(-.45, yy, .85), (-.3, yy, .3), (.7, yy, .33)], .025, bk); tube([(.16, yy, .82), (.7, yy, .33)], .025, bk)
    o = loft([(-.95, .1, .42, .56, .03), (-.8, .2, .34, .7, .05), (-.4, .27, .3, .78, .03), (-.1, .29, .3, .8, .0), (.45, .29, .3, .84, .02), (.75, .2, .36, .74, .04), (.86, .1, .44, .62, .02)], l); o.location.y = -.42; box(-.1, .42, -.62, -.22, .8, .845, z, .02); bank(.02, .36, .19, .86, '#8a5a34', .22, -.42); g = mat('ruitje', '#a9c4cf', .03, 0., 1.); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .28; obj([(-.18, -.62, .8), (-.18, -.22, .8), (-.06, -.26, 1.04), (-.06, -.58, 1.04)], [(0, 1, 2, 3)], g, 0, 0, False); tube([(-.18, -.62, .8), (-.06, -.58, 1.04), (-.06, -.26, 1.04), (-.18, -.22, .8)], .012, CH())
    [tube([(x, yy, z1), (x, -.86 if x > .3 else -.4, .32)], .025, bk) for x, z1 in ((-.25, .35), (.32, .33))]; lathe((-.62, -.42, .82), [(.001, -.04), (.05, -.03), (.07, 0), (.05, .1)], CH(), 'x')
@car
def a_boot():
    k = bpy.data.materials.new('mahonie'); k.use_nodes = True; t = k.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .25; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03; q = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.5, 9, 9); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 6; c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].color = col('#4a1c0e'); c.color_ramp.elements[1].color = col('#a8502a'); c.color_ramp.elements[0].position = .32; c.color_ramp.elements[1].position = .7; t.links.new(q.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs[0]); t.links.new(n.outputs[0], c.inputs[0]); t.links.new(c.outputs[0], b.inputs['Base Color'])
    Z = .42; st = [(-2.35, .03, .62, .98), (-2.1, .24, .42, .97), (-1.6, .5, .24, .94), (-.9, .74, .14, .9), (0, .84, .1, .87), (1.2, .84, .1, .84), (2.25, .76, .12, .82)]; vs = []
    for x, w, z0, z1 in st: vs += [(x, -w, z1 + Z), (x, -w * .93, (z0 + z1) / 2 + Z), (x, -w * .62, z0 + .09 + Z), (x, 0, z0 + Z), (x, w * .62, z0 + .09 + Z), (x, w * .93, (z0 + z1) / 2 + Z), (x, w, z1 + Z), (x, w * .5, z1 + .05 + Z), (x, 0, z1 + .07 + Z), (x, -w * .5, z1 + .05 + Z)]
    obj(vs, [(i * 10 + a, i * 10 + (a + 1) % 10, i * 10 + 10 + (a + 1) % 10, i * 10 + 10 + a) for i in range(6) for a in range(10)] + [tuple(range(10)), tuple(range(60, 70))], k, 0, 1); cr = mat('creme', '#efe2c4', .5); both(lambda s: tube([(x, s * w * 1.0, z1 + Z) for x, w, _, z1 in st], .022, CH())); [tube([(x, y * w, z1 + Z + .055 + .015 * (1 - abs(y))) for x, w, _, z1 in st[1:4]], .006, cr) for y in (-.5, -.25, 0, .25, .5)]
    box(-.55, .5, -.62, .62, .93 + Z, .955 + Z, mat('kuipz', '#1a1210', .9), .02); bank(-.2, .3, .56, 1.0 + Z, '#c8322a', .2); box(.95, 1.55, -.62, .62, .92 + Z, .95 + Z, mat('kuipz', '#1a1210', .9), .02); bank(1.05, 1.45, .56, .97 + Z, '#c8322a', .16); ruit(-.72, .64, .95 + Z, .26, .16); lathe((-2.0, 0, 1.08 + Z), [(.001, -.05), (.05, -.03), (.06, .02), (.02, .1)], CH(), 'x')
    fr = mat('trailer', '#3d4249', .5, .5); both(lambda s: (tube([(-2.75, 0, .42), (-1.9, s * .5, .4), (2.2, s * .62, .4)], .04, fr), wheel(.75, s * .86, .28, .17, 'staal'), spatbord(.75, s * .86, .28, .21, fr, .08, .92))); [tube([(x, -.6, .4), (x, 0, .4 + d), (x, .6, .4)], .035, fr) for x, d in ((-1.3, .16), (.1, .1), (1.6, .1))]; tube([(-2.75, 0, .42), (-2.62, 0, .42), (-2.62, 0, .06)], .035, fr); lathe((-2.8, 0, .42), [(.001, -.08), (.05, -.06), (.05, .08)], CH(), 'x'); tube([(-2.4, 0, .42), (-2.4, 0, 1.0 + Z * .5)], .035, fr)
@car
def a_cuba():
    l = basis(dict(L=5.35, w=1.94, H=1.5, belt=.98, hood=.95, trunk=.98, cab=(-.85, 1.4, -.2, .95), wielen=(-1.6, 1.5), r=.35, gnd=.24, neus=.05, bol=.06, lak=('#2fb0a6', '#f3efe0', 1.02), taps=.8, stijl=(.5,), chroom=1, lamp='rond', lr=.13, gw=.62, gn=6, naad=[-.55, .35, 1.1], velg='chroom', wit=1, lijst=1)); rd = mat('achter', '#b0201c', .2, 0, 1)
    both(lambda s: obj([(x, s * (.9 + y), z) for x, z in ((.9, .9), (2.5, 1.14), (2.66, .74), (1.2, .7)) for y in (-.09, .0)], [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6), (6, 7, 1, 0), (0, 2, 4, 6), (1, 3, 5, 7)], l, .025)); both(lambda s: lathe((2.6, s * .855, .95), [(.06, -.02), (.05, .05), (.001, .16)], rd, 'x')); both(lambda s: tube([(-2.4, s * .955, .78), (-.6, s * .985, .74), (.4, s * .985, .62), (2.5, s * .95, .8)], .018, CH())); tube([(-2.55, 0, 1.02), (-2.3, 0, 1.1), (-1.9, 0, 1.03)], .025, CH()); both(lambda s: lathe((-2.86, s * .45, .5), [(.001, -.1), (.07, -.06), (.1, .06)], CH(), 'x'))
@car
def a_drift():
    l = basis(dict(L=4.4, w=1.8, H=1.28, belt=.84, hood=.78, trunk=.9, cab=(-.75, 1.5, .1, .85), wielen=(-1.32, 1.28), r=.33, band=.25, gnd=.15, neus=.12, bol=.03, lak=('#e8e9ec',), lk=dict(metal=.1), taps=.74, stijl=(.62,), velg='goud', lr=.13, gw=.6, gn=2, bump=0, naad=[-.35, .75])); bk = BLK(); bl = mat('driftblauw', '#2d4fc0', .3, 0, 1); both(lambda s: box(-1.6, 1.7, s * .9, s * .906, .42, .5, bl, 0)); both(lambda s: box(1.7, 1.78, s * .5 - .03, s * .5 + .03, .85, 1.28, bk, .01)); box(1.62, 2.12, -.92, .92, 1.26, 1.3, bk, .012); both(lambda s: box(1.55, 2.15, s * .92, s * .94, 1.16, 1.38, bk, .01)); box(-2.26, -1.8, -.76, .76, .1, .15, bk, .02); box(-1.35, -.95, -.22, .22, .8, .88, l, .04); box(-1.37, -1.34, -.17, .17, .82, .865, bk, 0); both(lambda s: box(-1.05, 1.0, s * .88 - .04, s * .88 + .04, .12, .2, bk, .02)); box(-2.29, -2.22, -.5, .5, .22, .36, bk, .02)
@car
def a_schuur():
    l = paint('#5c1a1e', None, None, None, 1.15, .1, .5, '#9c8c70'); loft([(-2.2, .3, .34, .5, .04), (-2.1, .52, .26, .62, .06), (-1.7, .72, .22, .8, .08), (-1.1, .8, .2, .88, .08), (-.2, .8, .2, .9, .05), (.5, .8, .2, .9, .02), (1.1, .84, .22, .92, .05), (1.6, .74, .26, .82, .08), (2.05, .5, .38, .62, .04), (2.2, .3, .44, .54, .02)], l, [(-1.35, .34), (1.18, .34)]); cabin(-.3, 1.42, .18, .8, .68, .52, .86, 1.24, l, (.5,), '#39342c', crown=.05)
    for x in (-1.35, 1.18): both(lambda s: wheel(x, s * .72, .33, .17, 'spaak'))
    box(-1.7, 1.6, -.6, .6, .2, .45, mat('kuip', '#0d0d10', .9), 0); lamps(-1.85, .54, .66, .1, 'rond'); obj([(-2.24, .3 * math.cos(a), .46 + .09 * math.sin(a)) for a in [i * 2 * math.pi / 20 for i in range(20)]], [tuple(range(20))], mat('grildiep', '#121317', .6), 0, 0, False); tube([(-2.25, .31 * math.cos(a), .46 + .1 * math.sin(a)) for a in [i * 2 * math.pi / 20 for i in range(20)]], .016, CH(), True); both(lambda s: bumper(-2.2, .3, .34, CH(), .025, .03)); seams([-.2, .7], .805, .3, .86); tube([(-1.9, 0, .86), (-1.0, 0, .99), (-.3, 0, .98)], .012, CH()); stro = mat('stro', '#c9a552', .9); import random as R_; R_.seed(4); [tube([(x, y, z), (x + R_.uniform(-.12, .12), y + R_.uniform(-.12, .12), z + .02)], .004, stro) for x, y, z in [(R_.uniform(-1.5, -.6), R_.uniform(-.5, .5), .975) for _ in range(26)] + [(R_.uniform(.3, .8), R_.uniform(-.4, .4), 1.31) for _ in range(16)]]
@car
def zeil():
    # een auto onder een dekzeil: alleen de vorm en de wielen verraden iets
    z = mat('dekzeil', '#7d8471', .85); loft([(-2.15, .7, .3, .66, .04), (-2.0, .82, .26, .84, .08), (-1.2, .9, .24, 1.0, .08), (-.6, .9, .24, 1.12, .1), (0, .84, .24, 1.4, .1), (.9, .84, .24, 1.42, .1), (1.5, .9, .24, 1.12, .1), (2.0, .84, .26, 1.0, .06), (2.15, .7, .3, .8, .04)], z); tw = mat('touw', '#c9b68a', .9)
    for x in (-1.3, 1.3): both(lambda s: wheel(x, s * .74, .31, .2, 'staal'))
    [tube([(x, -.95, .4), (x, -.86, h - .08), (x, -.4, h + .05), (x, .4, h + .05), (x, .86, h - .08), (x, .95, .4)], .012, tw) for x, h in ((-1.45, 1.0), (.2, 1.46))]; [tube([(-2.19 + abs(y) * .1, y, .3), (-2.16 + abs(y) * .1, y * .97, .62)], .03, z) for y in (-.6, -.35, -.1, .15, .4, .62)]

def light(loc, size, e, c, sy=None, glans=True):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; o.visible_glossy = glans; o.rotation_euler = (Vector((0, 0, .6)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
ids = sys.argv[2].split(',') if len(sys.argv) > 2 else [c for c in CARS if c != 'zeil']; S = 560
for id in ids:
    for a in (bpy.data.objects, bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        for o in list(a): a.remove(o)
    M.clear(); CARS[id]()
    light((-5, -5, 6), 4, 900, (1, .96, .9)); light((4, -5, 3), 3, 200, (.86, .93, 1), glans=False); light((-6, 3, 3), 3, 300, (1, .97, .92)); light((0, 0, 7), 5, 420, (1, 1, 1))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .7; e = rp.color_ramp.elements; e[0].color = (.05, .045, .04, 1); e[1].color = (.75, .82, .92, 1)
    for p, c in ((.47, (.12, .1, .09)), (.53, (.55, .55, .55)), (.7, (.95, .96, 1))): rp.color_ramp.elements.new(p).color = (*c, 1)
    # een onzichtbare vloer vangt het licht onder de auto
    f = bpy.data.objects.new('v', bpy.data.meshes.new('v')); f.data.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)]); f.data.materials.append(mat('vloer', '#55524e', .8)); sc.collection.objects.link(f); f.visible_camera = False
    if os.environ.get('NEUS'):  # recht van voren, zoals hij in de container van haven.py staat: zelfde camera, neus 35 cm achter de deuren
        for o in list(bpy.data.objects):
            if o.type == 'LIGHT': bpy.data.objects.remove(o)
        bpy.context.view_layer.update(); vm = [(o.matrix_world @ Vector(q)).x for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and o != f and not o.hide_render for q in o.bound_box]; x0 = min(vm) - .35; f.is_shadow_catcher = True; f.visible_camera = True; bg.inputs[1].default_value = .32
        light((x0 - 3, -2.5, 4.2), 2.2, 330, (1, .95, .86)); light((x0 - 3.5, 2, 2.2), 2, 70, (.9, .95, 1), glans=False); light((x0 + 1.6, 0, 2.5), 1.4, 26, (1, .9, .72), glans=False)
        c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.lens = 36 * 8 / 5; c.shift_y = (1.57 - 1.62) / 5; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; o.location = (x0 - 8, 0, 1.62 - .163); o.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
        r = sc.render; r.engine = 'CYCLES'; k = sc.cycles; k.device = 'CPU'; k.samples = 40; k.use_denoising = True; k.max_bounces = 5; r.film_transparent = True; r.resolution_x, r.resolution_y = 1128, 966; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .1; r.filepath = f'{OUT}/_neus-{id}.png'; bpy.ops.render.render(write_still=True)
        im = Image.open(r.filepath); P = 1128 / 5; im.crop((round(564 - 1.25 * P), round(483 - (2.9 - 1.57) * P), round(564 + 1.25 * P), round(483 + 1.57 * P))).save(f'{OUT}/neus-{id}.png'); continue
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; c.lens = 90; az, el, D = math.radians(-128), math.radians(15), 17.5; o.location = (D * math.cos(el) * math.cos(az), D * math.cos(el) * math.sin(az), D * math.sin(el) + .6); o.rotation_euler = (Vector((0, 0, .6)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    r = sc.render; r.engine = 'CYCLES'; k = sc.cycles; k.device = 'CPU'; k.samples = 40; k.use_denoising = True; k.max_bounces = 5; r.film_transparent = True; r.resolution_x = 900; r.resolution_y = 560; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -.2; r.filepath = f'{OUT}/_ruw-{id}.png'; bpy.ops.render.render(write_still=True)
    im = Image.open(r.filepath); bb = im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox(); im = im.crop(bb); q = min(S * .95 / im.width, S * .86 / im.height); im = im.resize((round(im.width * q), round(im.height * q)), Image.LANCZOS); t = Image.new('RGBA', (S, S)); t.paste(im, ((S - im.width) // 2, round(S * .93) - im.height)); t.save(f'{OUT}/{id}.png')
