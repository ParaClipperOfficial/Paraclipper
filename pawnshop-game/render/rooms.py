# Bouwt elke winkel als echte 3D-ruimte en rendert de achtergronden met Blender Cycles.
# De camera staat zo dat alles precies valt op de coordinaten die views.js en scene.js gebruiken.
# Gebruik: python3 rooms.py <uitmap> <beeld:stijl[:diepte|:muur]> ...   (zie alles.sh)
import sys, os, math, random, bpy, bmesh
from mathutils import Vector
OUT = sys.argv[1]; SPP = int(os.environ.get('SPP', 28)); RES = float(os.environ.get('RES', 1.5)); os.makedirs(OUT, exist_ok=True)
import meer
FANCY = ('veilinghuis', 'parijs', 'kerst', 'warenhuis', 'paleis') + meer.RIJK2
PAINT = {'groen': '#3f8f82', 'wijn': '#8f3346', 'paars': '#5f5290', 'oker': '#c08a3c'}
# muur, muurkleur, hout, vloer, vloerkleuren, plafond, plafondkleur, balken, lamp, lampkleur, lijst, extra
S = {
 'steeg':       dict(wall='planks', w=None, wood='#6b4a2f', floor='planks', f=('#5f4530', '#4a3524'), ceil='planks', c='#8a7354', beams='#4d3623', lamp='bulb', trim='#5a3f28', warm=1.0, props='steeg'),
 'winkelstraat':dict(wall='stripes', w=None, wood='#6a2c1f', floor='tiles', f=('#4b4048', '#574b54'), ceil='plaster', c='#e9dfcd', beams=None, lamp='spots', trim='#6a2c1f', warm=.6, props='plant'),
 'gracht':      dict(wall='panel', w=None, wood='#2b4a5e', floor='checker', f=('#e2ddd2', '#2a2f37'), ceil='plaster', c='#ece5d6', beams='#5a3d27', lamp='chandelier', trim='#2b4a5e', warm=.6, props='vase', metal='#c9972f'),
 'veilinghuis': dict(wall='panel', w=None, wood='#571c2b', floor='marble', f=('#e8dcc6', '#d8c9ae'), ceil='coffer', c='#f1e7d2', beams=None, lamp='chandelier', trim='#c9992f', warm=.7, props='bust', runner='#8f1a33', columns=1, metal='#d9a93b'),
 'warenhuis':   dict(wall='panel', w=None, wood='#3a2920', floor='marble', f=('#d9dcda', '#2c3a3c'), ceil='coffer', c='#e6ebe8', beams=None, lamp='globes', trim='#c79a45', warm=.45, props='vase', runner='#1f5f66', metal='#d0a552'),
 'paleis':      dict(wall='panel', w=None, wood='#1d4637', floor='herring', f=('#a06c38', '#855428'), ceil='coffer', c='#f6efdf', beams=None, lamp='chandelier', trim='#d9ae45', warm=.75, props='bust', runner='#3f2a6b', columns=1, metal='#e0b64d'),
 'haven':       dict(wall='metal', w='#7f97a2', wood='#8a4a2a', floor='concrete', f=('#85898a', '#777b7c'), ceil='metal', c='#7a868c', beams='#39444b', lamp='dome', lampc='#e0b020', trim='#39444b', warm=.35, props='crates', lines='#d9ae1c'),
 'parijs':      dict(wall='panel', w='#c3cedb', wood='#e9dfca', floor='herring', f=('#a8743f', '#8f6033'), ceil='plaster', c='#f6f0e4', beams=None, lamp='chandelier', trim='#c79a3a', warm=.6, props='flowers', metal='#d9ad45'),
 'tokio':       dict(wall='plaster', w='#2c2650', wood='#33285c', floor='gloss', f=('#1f1b38', '#26213f'), ceil='lattice', c='#1c1733', beams=None, lamp='lantern', lampc='#ff6a3d', trim='#3a2c5c', warm=.2, props='bamboo', neon=('#ff3d96', '#2fd0ea'), dark=1),
 'cairo':       dict(wall='stone', w='#d3ad72', wood='#87491f', floor='mosaic', f=('#e5cfa2', '#2f8f8b'), ceil='plaster', c='#e2cc9d', beams='#8f3a22', lamp='brass', trim='#1c7d7a', warm=1.0, props='rugs', runner='#9c2b22', metal='#c98a2a'),
 'newyork':     dict(wall='brick', w='#8f3f2f', wood='#2c2f36', floor='checker', f=('#dcd8cf', '#1d1d22'), ceil='plaster', c='#36363d', beams='#2a2a30', lamp='dome', lampc='#1f6a3f', trim='#22252b', warm=.8, props='hydrant', pipes=1),
 'west':        dict(wall='planks', w='#a86a38', wood='#6b3a1c', floor='planks', f=('#85572f', '#6b4524'), ceil='planks', c='#6f4524', beams='#4f2f17', lamp='brass', trim='#5a3218', warm=1.0, props='crates', metal='#8a6a3a'),
 'jungle':      dict(wall='planks', w='#4f7d4a', wood='#6b4f25', floor='planks', f=('#7a5f38', '#5f4a2a'), ceil='planks', c='#6d5a34', beams='#4a3a1e', lamp='bulb', trim='#5a4420', warm=.5, props='plant', vines=1),
 'snoep':       dict(wall='stripes', w='#eb8fbd', wood='#6fc4b2', floor='checker', f=('#fff4f8', '#f2a0c8'), ceil='plaster', c='#ffe9f3', beams=None, lamp='globes', trim='#fff2f7', warm=.4, props='flowers'),
 'zee':         dict(wall='gloss', w='#1c6f9f', wood='#a5743c', floor='sand', f=('#d9bf87', '#c9ab70'), ceil='plaster', c='#175d88', beams='#1a4f70', lamp='globes', trim='#c08e4e', warm=-.5, props='vase', metal='#c98e4a'),
 'spook':       dict(wall='brick', w='#54427a', wood='#2f2347', floor='planks', f=('#3d3350', '#2c243c'), ceil='planks', c='#2c2340', beams='#1f1830', lamp='chandelier', trim='#2b2140', warm=.9, props='bust', metal='#55506a', dark=1),
 'kerst':       dict(wall='panel', w='#a32635', wood='#1c6343', floor='planks', f=('#a5713f', '#8a5a30'), ceil='plaster', c='#f4ece0', beams='#5a3d27', lamp='chandelier', trim='#d9b45a', warm=1.0, props='tree', metal='#d9a93b'),
 'neon':        dict(wall='gloss', w='#241a52', wood='#1f1548', floor='gloss', f=('#171033', '#1e1540'), ceil='plaster', c='#140e2c', beams=None, lamp='tubes', trim='#2c2068', warm=-.3, props='bamboo', neon=('#ff2f92', '#33d8ff'), dark=1),
 'ruimte':      dict(wall='hull', w='#98a1b8', wood='#4c5674', floor='tiles', f=('#5c647c', '#6b748c'), ceil='hull', c='#7f88a2', beams=None, lamp='tubes', trim='#c8d0e4', warm=-.4, props='crates'),
}
S.update(meer.NIEUW)
lin = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def col(h, k=1.):
    h = h.lstrip('#'); h = ''.join(x * 2 for x in h) if len(h) == 3 else h; return tuple(min(1, lin(int(h[i:i + 2], 16) / 255) * k) for i in (0, 2, 4)) + (1,)
def mute(h, a=.72):
    c = [int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]; g = sum(c) / 3; return '#' + ''.join('%02x' % round(g + (x - g) * a) for x in c)
sc = bpy.context.scene
def reset():
    for a in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        for o in list(a): a.remove(o)
    MATS.clear()
MATS = {}
class T:  # klein hulpje om materiaalknopen te maken
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.n = s.m.node_tree; s.b = s.n.nodes['Principled BSDF']; s.p = s.node('ShaderNodeNewGeometry').outputs['Position']
    def node(s, t, **k):
        n = s.n.nodes.new(t)
        for a, v in k.items(): setattr(n, a, v)
        return n
    def put(s, n, i, v):
        if isinstance(v, bpy.types.NodeSocket): s.n.links.new(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    def scale(s, v, loc=(0, 0, 0), rot=(0, 0, 0)): n = s.node('ShaderNodeMapping'); s.put(n, 0, s.p); n.inputs['Scale'].default_value = v; n.inputs['Location'].default_value = loc; n.inputs['Rotation'].default_value = rot; return n.outputs[0]
    def swiz(s, order, vec=None):
        a = s.node('ShaderNodeSeparateXYZ'); s.put(a, 0, vec or s.p); c = s.node('ShaderNodeCombineXYZ')
        for i, o in enumerate(order): s.put(c, i, a.outputs[o]) if o is not None else None
        return c.outputs[0]
    def noise(s, vec, sc, det=4, rough=.55): n = s.node('ShaderNodeTexNoise'); s.put(n, 'Vector', vec); s.put(n, 'Scale', sc); s.put(n, 'Detail', det); s.put(n, 'Roughness', rough); return n.outputs[0]
    def math(s, op, a, b=0., c=0.): n = s.node('ShaderNodeMath', operation=op); s.put(n, 0, a); s.put(n, 1, b); s.put(n, 2, c); return n.outputs[0]
    def mix(s, f, a, b, mode='MIX'): n = s.node('ShaderNodeMix', data_type='RGBA', blend_type=mode); s.put(n, 0, f); s.put(n, 6, a); s.put(n, 7, b); return n.outputs[2]
    def ramp(s, f, a, b, lo=0., hi=1.): n = s.node('ShaderNodeMapRange'); s.put(n, 0, f); s.put(n, 1, lo); s.put(n, 2, hi); s.put(n, 3, a); s.put(n, 4, b); return n.outputs[0]
    def bricks(s, vec, w, h, mort, off=.5, c1=(0, 0, 0, 1), c2=(1, 1, 1, 1)):
        n = s.node('ShaderNodeTexBrick', offset=off); s.put(n, 'Vector', vec); s.put(n, 'Scale', 1.); s.put(n, 'Brick Width', w); s.put(n, 'Row Height', h); s.put(n, 'Mortar Size', mort); s.put(n, 'Mortar Smooth', .3); s.put(n, 'Color1', c1); s.put(n, 'Color2', c2); s.put(n, 'Mortar', (.5, .5, .5, 1)); return n.outputs[0], n.outputs[1]
    def bump(s, h, d, st=1.): n = s.node('ShaderNodeBump'); s.put(n, 'Strength', st); s.put(n, 'Distance', d); s.put(n, 'Height', h); s.n.links.new(n.outputs[0], s.b.inputs['Normal'])
    def out(s, c, r=.5, m=0., coat=0.): s.put(s.b, 'Base Color', c); s.put(s.b, 'Roughness', r); s.put(s.b, 'Metallic', m); s.put(s.b, 'Coat Weight', coat); s.put(s.b, 'Coat Roughness', .12); return s.m
def surf(kind, c, c2=None, ax='xz', **k):
    """kind = soort oppervlak, ax = het vlak waarin het patroon ligt (xz = achterwand, yz = zijmuur, xy = vloer)."""
    key = (kind, c, c2, ax, tuple(sorted(k.items())))
    if key in MATS: return MATS[key]
    t = T(kind); A = col(c); I = {'xz': (0, 2, 1), 'yz': (1, 2, 0), 'xy': (1, 0, 2)}[ax]; v = t.swiz(I)
    if kind == 'wood':
        g = t.node('ShaderNodeMapping'); t.put(g, 0, v); g.inputs['Scale'].default_value = (1.2, 14, 14) if k.get('h', 1) else (14, 1.2, 14); n = t.noise(g.outputs[0], 2.2, 6, .62); f = t.ramp(n, .55, 1.4, .25, .75); m = t.mix(1., A, t.node_rgb(f), 'MULTIPLY'); t.bump(n, .0015, .5); r = t.out(m, t.ramp(n, .32, .48), 0., .25)
    elif kind in ('planks', 'herring'):
        L, H = (1.6, .13) if ax == 'xy' else (9., .15); up = ax != 'xy'; vv = t.swiz((1, 0, 2), v) if up else v
        if kind == 'herring': mp = t.node('ShaderNodeMapping'); t.put(mp, 0, v); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 4); vv = mp.outputs[0]; L, H = .55, .11
        b, e = t.bricks(vv, L, H, .004, .37); g = t.node('ShaderNodeMapping'); t.put(g, 0, vv); g.inputs['Scale'].default_value = (1.1, 15, 15); ad = t.node('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); t.put(ad, 0, b); ad.inputs[1].default_value = (7, 13, 5); t.put(ad, 2, g.outputs[0])
        n = t.noise(ad.outputs[0], 2., 6, .6); m = t.mix(b, A, col(c2 or c, .62 if not c2 else 1)); m = t.mix(1., m, t.node_rgb(t.ramp(n, .5, 1.45, .25, .75)), 'MULTIPLY'); m = t.mix(e, m, (.012, .008, .006, 1)); t.bump(t.math('SUBTRACT', t.math('MULTIPLY', n, .25), e), .004, .7); r = t.out(m, t.ramp(n, .3, .5) if not up else .6, 0., .3 if not up else 0.)
    elif kind in ('brick', 'stone'):
        w, h, mo = (.23, .075, .009) if kind == 'brick' else (.62, .3, .008); b, e = t.bricks(v, w, h, mo); n = t.noise(t.p, 9, 6); n2 = t.noise(t.p, 60, 3); m = t.mix(b, col(c, .62), col(c, 1.25)); m = t.mix(1., m, t.node_rgb(t.ramp(n, .55, 1.4, .25, .75)), 'MULTIPLY'); m = t.mix(e, m, col('#b8aa98' if kind == 'brick' else '#a88a5c', .7)); t.bump(t.math('SUBTRACT', t.math('MULTIPLY', n2, .35), e), .009, .9); r = t.out(m, .85)
    elif kind in ('tiles', 'gloss', 'hull', 'marble', 'checker', 'mosaic'):
        q = {'tiles': .42, 'gloss': .5 if ax == 'xy' else .3, 'hull': .9, 'marble': .84, 'checker': .42, 'mosaic': .32}[kind]; b, e = t.bricks(v, q, q * (.6 if kind == 'hull' else 1), .004 if kind != 'hull' else .008, 0. if kind != 'hull' else .5); n = t.noise(t.p, 3, 7, .6); C2 = col(c2 or c, .8 if not c2 else 1)
        if kind in ('checker', 'mosaic'): ch = t.node('ShaderNodeTexChecker'); t.put(ch, 0, v); ch.inputs['Scale'].default_value = 1 / q; ch.inputs['Color1'].default_value = A; ch.inputs['Color2'].default_value = C2; m = ch.outputs[0]
        else: m = t.mix(b, A, C2)
        if kind in ('marble', 'checker'): wv = t.node('ShaderNodeTexWave'); t.put(wv, 'Vector', t.p); t.put(wv, 'Scale', .7); t.put(wv, 'Distortion', 14.); t.put(wv, 'Detail', 5.); m = t.mix(t.ramp(wv.outputs[1], 0., .32, .82, 1.), m, (.32, .29, .27, 1))
        else: m = t.mix(1., m, t.node_rgb(t.ramp(n, .75, 1.22, .25, .75)), 'MULTIPLY')
        m = t.mix(e, m, col('#8d857c' if kind != 'gloss' and kind != 'hull' else '#0c0a14', .5)); t.bump(e, .003, -1. if False else 1.); r = t.out(m, t.ramp(n, .12, .3) if kind != 'hull' else t.ramp(n, .28, .5), .85 if kind == 'hull' else 0., .3)
    elif kind == 'stripes':
        a = t.node('ShaderNodeSeparateXYZ'); t.put(a, 0, v); s = t.math('GREATER_THAN', t.math('FRACT', t.math('MULTIPLY', a.outputs[0], 4.6)), .5); n = t.noise(t.p, 90, 2); m = t.mix(s, A, col(c, 1.45)); t.bump(n, .0008, .5); r = t.out(m, t.math('SUBTRACT', .72, t.math('MULTIPLY', s, .2)))
    elif kind == 'metal':
        a = t.node('ShaderNodeSeparateXYZ'); t.put(a, 0, v); s = t.math('SINE', t.math('MULTIPLY', a.outputs[0], 42.)); n = t.noise(t.p, 2.5, 8, .65); rust = t.ramp(n, 0., .85, .6, .74); m = t.mix(rust, A, col('#6a3a20')); t.bump(s, .016, .9); r = t.out(m, t.ramp(rust, .38, .85), t.ramp(rust, .55, 0.))
    elif kind == 'concrete': n = t.noise(t.p, 2.2, 9, .7); n2 = t.noise(t.p, 24, 4); m = t.mix(1., A, t.node_rgb(t.ramp(n, .6, 1.3, .25, .75)), 'MULTIPLY'); t.bump(n2, .002, .5); r = t.out(m, t.ramp(n, .3, .7), 0., .1)
    elif kind == 'sand': n = t.noise(t.scale((1, 3, 1)), 5, 6); n2 = t.noise(t.p, 160, 2); m = t.mix(n, A, col(c2 or c)); t.bump(t.math('ADD', n, t.math('MULTIPLY', n2, .2)), .02, .8); r = t.out(m, .9)
    elif kind == 'cloth': n = t.noise(t.p, 120, 3); n2 = t.noise(t.p, 6, 3); m = t.mix(1., A, t.node_rgb(t.ramp(n2, .7, 1.25, .3, .7)), 'MULTIPLY'); t.bump(n, .002, .8); r = t.out(m, .95); t.put(t.b, 'Sheen Weight', .08)
    elif kind == 'gold': n = t.noise(t.p, 40, 3); r = t.out(col(c), t.ramp(n, .18, .34), 1.)
    elif kind == 'steel': n = t.noise(t.scale((2, 2, 60)), 6, 3); r = t.out(col(c), t.ramp(n, .22, .42), 1.)
    elif kind == 'glass': r = t.out(col(c), .02); t.put(t.b, 'Alpha', k.get('a', .1)); t.put(t.b, 'Coat Weight', 1.)
    elif kind == 'glow': t.put(t.b, 'Emission Color', A); t.put(t.b, 'Emission Strength', k.get('e', 4.)); r = t.out(A, .5)
    else: n = t.noise(t.p, 5, 7, .6); n2 = t.noise(t.p, 70, 4); m = t.mix(1., A, t.node_rgb(t.ramp(n, .84, 1.14, .25, .75)), 'MULTIPLY'); t.bump(n2, .0022, .5); r = t.out(m, .82 if kind == 'plaster' else .4)
    MATS[key] = r; return r
def node_rgb(s, f): n = s.node('ShaderNodeCombineColor'); [s.put(n, i, f) for i in range(3)]; return n.outputs[0]
T.node_rgb = node_rgb
U = .03
BATCH = None
def flush():
    """Voegt alle losse vormen per materiaal samen: duizenden ramen worden zo een handvol objecten."""
    global BATCH
    b, BATCH = BATCH, None
    for (m, sm), (vs, fs) in (b or {}).items(): mesh(vs, fs, bpy.data.materials[m], 0, sm)
def mesh(vs, fs, mat, bev=0, smooth=False):
    if BATCH is not None and not bev:
        V, F = BATCH.setdefault((mat.name, smooth), ([], [])); n = len(V); V.extend(vs); F.extend(tuple(i + n for i in f) for f in fs); return
    me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], fs); me.materials.append(mat); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return o
def box(x0, x1, y0, y1, z0, z1, mat, bev=.006):
    """x en y (omlaag) in tekeneenheden, z in meters van de kijker af."""
    a = [(x * U, z, -y * U) for x in (min(x0, x1), max(x0, x1)) for z in (z0, z1) for y in (max(y0, y1), min(y0, y1))]; return mesh(a, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, bev)
def lathe(cx, cy, z, prof, mat, n=28):
    """Draaivorm: prof = [(straal, hoogte)] in tekeneenheden, hoogte omhoog vanaf cy."""
    vs = [((cx + r * math.cos(a * 2 * math.pi / n)) * U, z + r * U * math.sin(a * 2 * math.pi / n), (h - cy) * U) for r, h in prof for a in range(n)]
    fs = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(prof) - 1) for a in range(n)]; return mesh(vs, fs, mat, 0, True)
def ball(x, y, z, r, mat, sq=1.): n = 9; return lathe(x, y, z, [(max(.01, r * math.sin(math.pi * i / n)), -r * sq * math.cos(math.pi * i / n)) for i in range(n + 1)], mat, 16)
def tube(pts, r, mat):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * U; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (q[0] * U, q[2], -q[1] * U, 1)
    cu.materials.append(mat); o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); return o
def area(x, y, z, sx, sy, e, c, aim=None):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = (x * U, z, -y * U); o.visible_camera = False; o.visible_glossy = sx < 1.2
    if aim: o.rotation_euler = (Vector((aim[0] * U, aim[2], -aim[1] * U)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o
def warm(w): return (1, .93 - .13 * max(0, w), .84 - .32 * max(0, w)) if w >= 0 else (.82, .92, 1)
def camera(fpx, x0, y0, x1, y1, cx, cy, loc=(0, 0, 0)):
    W, H = x1 - x0, y1 - y0; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; o.location = loc; o.rotation_euler = (math.pi / 2, 0, 0); m = max(W, H); c.sensor_fit = 'AUTO'; c.sensor_width = 36; c.lens = 36 * fpx / m; c.shift_x = ((x0 + x1) / 2 - cx) / m; c.shift_y = (cy - (y0 + y1) / 2) / m; c.clip_start = .02; c.clip_end = 200; sc.render.resolution_x = round(W * RES); sc.render.resolution_y = round(H * RES)
def world(c, e): w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*c, 1); b.inputs[1].default_value = e
MASKER = os.environ.get('MASKER'); MUUR = set()
def masker():
    """Zet de geverfde muur op wit en de rest op zwart; verf.py maakt daar de beelden mee die elke kleur aankunnen."""
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        n = m.node_tree; o = next((x for x in n.nodes if x.type == 'OUTPUT_MATERIAL'), None); b = n.nodes.get('Principled BSDF')
        if not o: continue
        a = b.inputs['Alpha'] if b else None; e = n.nodes.new('ShaderNodeBsdfTransparent' if a and not a.is_linked and a.default_value < .5 else 'ShaderNodeEmission')
        if e.type == 'EMISSION': e.inputs[0].default_value = (1, 1, 1, 1) if m.name in MUUR else (0, 0, 0, 1)
        n.links.new(e.outputs[0], o.inputs['Surface'])
        for l in list(o.inputs['Displacement'].links): n.links.remove(l)
LICHT = os.environ.get('LICHT', '')  # nacht = maanlicht met brandende lampen en ramen, dag = zon op een plek die normaal 's avonds open is
RUIT = {'#1c2a38', '#23323e', '#1a2a34', '#2a3a3a', '#2a3038'}  # ramen die overdag donker zijn
def ander_licht(kind, name):
    """Zet dezelfde scene in een ander licht. Kleine lampen en alles wat gloeit blijft branden; de zon en de grote vullampen worden maanlicht."""
    for o in bpy.data.objects:
        if o.type != 'LIGHT': continue
        l = o.data; groot = l.type == 'SUN' or max(l.size, l.size_y) >= 2
        if groot and kind == 'nacht': l.energy *= .16 if name.startswith('uit-') else .08; l.color = (.5, .66, 1)
        elif groot: l.energy *= 1.6 if l.type != 'SUN' else 3; l.color = (1, .94, .84)
    if kind == 'nacht':
        ver = name.startswith('uit-'); aan = surf('glow', '#ffcf87', e=1.5); rnd = random.Random(name); ruit = {m.name for k, m in MATS.items() if k[0] == 'gem' and k[1] in RUIT}
        for o in list(bpy.data.objects):  # achter ongeveer de helft van de ramen brandt licht; een raam is een doos van zes vlakken
            if o.type != 'MESH' or not o.data.materials or not o.data.materials[0] or o.data.materials[0].name not in ruit: continue
            o.data.materials.append(aan)
            for i in range(0, len(o.data.polygons), 6):
                if rnd.random() < (.5 if ver else .35):
                    for f in o.data.polygons[i:i + 6]: f.material_index = 1
        if ver: area(200, 262, 14, 7, .6, 2600, (1, .76, .46), (200, 150, 26)); area(40, 262, 14, 3, .6, 700, (1, .8, .55), (20, 170, 26)); area(360, 262, 14, 3, .6, 700, (1, .8, .55), (380, 170, 26))
        world((.2, .3, .62), .5 if ver else .34)
    else: world((.62, .74, .95), .8)
def render(name, exp=0., spp=SPP):
    flush()
    if LICHT: ander_licht(LICHT, name); name += '-' + LICHT
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 8; c.sample_clamp_indirect = 3; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    if os.environ.get('DRAAD'): r.threads_mode = 'FIXED'; r.threads = int(os.environ['DRAAD'])  # meer processen naast elkaar
    r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = exp
    if MASKER: masker(); c.samples = 16; c.use_denoising = False; c.max_bounces = 0; c.use_adaptive_sampling = False; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
    if os.environ.get('RAND'):  # alleen een deel van het beeld (x0,x1,y0,y1 in tekeneenheden); de rest blijft doorzichtig
        x0, x1, y0, y1 = map(float, os.environ['RAND'].split(',')); r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (x0 + 130) / 660, (x1 + 130) / 660, (330 - y1) / 540, (330 - y0) / 540
    r.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)

W, CE, FL, C, B, TOP, DECK, KT, KB, K = 74, -62, 52, 42, 64, 10, 36, -27, 6, 2.25
def wallmat(s, w, ax):
    k = s['wall']; m = surf({'panel': 'plaster'}.get(k, k), mute(w), None, ax); MUUR.add(m.name); return m
def lampset(s, x, y, z, k=1.):
    """Een hanglamp; geeft ook echt licht."""
    t = s['lamp']; wc = warm(s['warm']); g = surf('glow', '#ffe9c0' if s['warm'] >= 0 else '#dcecff', e=9.); dark = surf('steel', '#2a2624'); mt = surf('gold', s.get('metal', '#c9972f'))
    if t == 'bulb': tube([(x, y, z), (x, y + 17 * k, z)], .35, dark); lathe(x, y + 20 * k, z, [(1.2, 3), (1.6, 3), (1.6, 0)], mt); ball(x, y + 23 * k, z, 2.9 * k, g); h = 26
    elif t == 'dome': tube([(x, y, z), (x, y + 14 * k, z)], .4, dark); lathe(x, y + 27 * k, z, [(1, 13), (2.2, 12), (3, 9), (8, 6), (11, 0), (10.4, 0), (7.6, 5.4), (0.1, 8)], surf('enamel', s['lampc'])); ball(x, y + 23.5 * k, z, 2.6, g); h = 30
    elif t == 'chandelier':
        tube([(x, y, z), (x, y + 24 * k, z)], .5, mt); lathe(x, y + 27 * k, z, [(.1, 0), (2, 1), (2.8, 3), (1.2, 5), (1, 9), (2, 11), (.8, 13)], mt)
        for R, yy, n in ((15 * k, 22 * k, 10), (8.5 * k, 15 * k, 6)):
            for i in range(n):
                a = 2 * math.pi * i / n + .2; cx, cz = x + R * math.cos(a), z + R * U * math.sin(a); tube([(x, y + yy + 2, z), (x + R * .5 * math.cos(a), y + yy + 5, z + R * .5 * U * math.sin(a)), (cx, y + yy + 2, cz), (cx, y + yy, cz)], .35, mt); lathe(cx, y + yy, cz, [(.1, -.4), (1.5, 0), (1.6, .5), (.6, .6), (.6, 3)], mt, 12); ball(cx, y + yy - 4.4, cz, 1., g, 1.7); ball(cx, y + yy + 4, cz, .7, surf('gem', '#ffffff'), 1.6)
        h = 30
    elif t == 'lantern': tube([(x, y, z), (x, y + 10 * k, z)], .3, dark); lathe(x, y + 28 * k, z, [(2.5 * k, 18 * k)] + [((3 + 5.2 * math.sin(math.pi * i / 14)) * k + (.25 if i % 2 else 0), (17 - 15 * i / 14) * k) for i in range(15)] + [(2.5 * k, 1.5 * k)], surf('glow', '#ff5a30' if int(z * 10 + x) % 2 else '#ffb45a', e=1.1)); lathe(x, y + 28 * k, z, [(3, 19 * k), (3, 17 * k)], dark); lathe(x, y + 28 * k, z, [(3, 2 * k), (3, 0)], dark); h = 30
    elif t == 'brass': tube([(x, y, z), (x, y + 12 * k, z)], .35, mt); lathe(x, y + 30 * k, z, [(.6, 19), (1.2, 17), (4.5, 14), (6.5, 9), (5, 4), (2, 1), (.3, -2)], surf('glow', '#ffb454', e=1.6), 8); [lathe(x, y + 30 * k, z, p, mt, 8) for p in ([(4.7, 14.6), (4.8, 13.4)], [(6.7, 9.6), (6.7, 8.4)], [(5.2, 4.4), (5, 3.6)], [(1, 19), (2.4, 16.4), (4.6, 14.4)], [(5, 3.8), (2, .8), (.3, -3)])]; h = 34
    elif t == 'globes': tube([(x, y, z), (x, y + 14 * k, z)], .35, mt); ball(x, y + 19 * k, z, 6 * k, surf('glow', '#fff0dc' if s['warm'] > 0 else '#bfeaff', e=3.)); h = 28
    else: return
    area(x, y + h * k, z, .3, .3, 26 * k, wc, (x, 60, z))
def props(s, x, y, z, k=1.):
    p = s['props']; green = surf('leaf', '#2f6b38')
    if meer.rekwisiet(p, x, y, z, k, globals()): return
    if p == 'plant' or p == 'tree':
        lathe(x, y, z, [(.1, 0), (4, 0), (5.4, 9), (5.9, 9), (5.9, 11), (4.8, 11), (4.8, 9)], surf('plaster', '#b0603a')); rnd = random.Random(int(x))
        if p == 'tree':
            for i in range(5): lathe(x, y, z, [(12 - i * 2.2, 13 + i * 7), (.1, 24 + i * 7)], green, 14)
            for i in range(16): a = i * 2.4; ball(x + (11 - i * .55) * math.cos(a), y - 14 - i * 2.1, z - abs((11 - i * .55) * math.sin(a)) * U, .9, surf('gold', ['#d93a3a', '#e0b040'][i % 2]))
        else:
            for i in range(26):
                a, l, up = rnd.random() * 6.28, 9 + rnd.random() * 8, 12 + rnd.random() * 14; dx, dz = math.cos(a), math.sin(a); b = Vector((x, y - 10, z)); q = [(x + dx * l * t, y - 10 - up * math.sin(t * 2.1), z + dz * l * t * U) for t in (0, .35, .7, 1)]; n = (-dz, dx); wd = (0.3, 1.7, 1.4, .1); vs = [((p[0] + n[0] * w * sg) * U, p[2] + n[1] * w * sg * U, -p[1] * U) for p, w in zip(q, wd) for sg in (-1, 1)]; mesh(vs, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(3)], green, 0, True)
    elif p == 'vase': lathe(x, y, z, [(.1, 0), (4, 0), (4.6, 2), (7.6, 12), (7, 19), (3.6, 25), (3, 29), (4.6, 32), (4.2, 32), (2.4, 29)], surf('china', '#dfe8f2')); [lathe(x, y, z, [(r + .08, h), (r2 + .08, h2)], surf('china', '#234f94')) for r, h, r2, h2 in ((4.75, 2.4, 5.2, 3.8), (7.45, 11.4, 7.55, 13.4), (5.3, 22, 4.6, 23.4))]
    elif p == 'bust': m = surf('marblew', '#d9d3c6'); box(x - 6, x + 6, y - 24, y, z - .18, z + .18, surf('marblew', '#a89f90')); box(x - 7, x + 7, y - 26, y - 24, z - .21, z + .21, m); lathe(x, y - 26, z, [(3.4, 0), (3.2, 2), (2, 3)], m); lathe(x, y - 28, z, [(.1, 0), (5.6, 1), (6.2, 5), (4, 8), (1.9, 9), (1.8, 11.5)], m); ball(x, y - 43, z, 3.5, m, 1.28); ball(x, y - 42.6, z - 3.4 * U, .75, m, 1.5); ball(x, y - 45, z + .02, 3.9, m, .9)
    elif p == 'crates': [box(x - a, x + a, y - b - 2 * a, y - b, z - a * U, z + a * U, surf('wood', c, None, 'xz'), .01) for a, b, c in ((7, 0, '#8a6236'), (5.4, 14, '#9c7142'))]; [box(x - 7.3, x + 7.3, y - h - 1.6, y - h, z - 7.3 * U, z + 7.3 * U, surf('wood', '#6d4a28', None, 'xz')) for h in (0, 12.4)]
    elif p == 'flowers': lathe(x, y, z, [(.1, 0), (3.4, 0), (4.6, 6), (3.6, 13), (4.4, 15), (3.8, 15), (2.8, 13)], surf('china', '#f4efe6')); rnd = random.Random(3); [ball(x + rnd.uniform(-7, 7), y - 18 - rnd.uniform(0, 9), z + rnd.uniform(-5, 5) * U, 2.5, surf('petal', ['#c23a5c', '#e58ba0', '#f3d9de', '#4a7a3f'][i % 4]), .8) for i in range(26)]
    elif p == 'bamboo': box(x - 6, x + 6, y - 10, y, z - .16, z + .16, surf('gem', '#221c3c')); rnd = random.Random(5); [tube([(x + a, y - 9, z), (x + a * 1.3, y - 40 - a, z)], .7, surf('leaf', '#4f8a45')) for a in (-4, -1.5, 1, 3.6)]; [ball(x + rnd.uniform(-9, 9), y - rnd.uniform(24, 46), z + rnd.uniform(-5, 5) * U, 1.9, surf('leaf', '#3f7a3c'), .35) for _ in range(30)]
    elif p == 'rugs': [lathe(x + dx, y, z, [(.1, 0), (r, 0), (r, h), (r * .7, h + .1), (r * .7, h - .6), (r * .4, h - .6), (.1, h - .4)], surf('cloth', c)) for dx, r, h, c in ((-5, 3, 32, '#8f2a22'), (1.4, 3.2, 37, '#1c6f6c'), (7, 2.7, 28, '#b5802c'))]
    elif p == 'hydrant': m = surf('enamel', '#a82a20'); lathe(x, y, z, [(.1, 0), (6, 0), (6, 2), (4.4, 2.4), (4.4, 17), (5.4, 17.4), (5.4, 19), (4.4, 20), (3, 23.6), (1, 25), (1, 26.6), (.1, 27)], m); [ball(x + a, y - 13, z, 2.4, m) for a in (-5, 5)]; ball(x, y - 12, z - 5 * U, 2.8, m)
    else: lathe(x, y, z, [(.1, 0), (4.4, 0), (5.6, 11), (5.2, 11), (4.1, 1)], surf('steel', '#8a9096')); tube([(x + 9, y, z), (x + 6, y - 40, z + .15)], .8, surf('wood', '#8a5a30')); box(x + 6, x + 12, y - 6, y, z - .06, z + .06, surf('cloth', '#b08a45'))

def gordijn(X, y0, y1, z0, z1, dark):
    """Een fluwelen doek met plooien achter het podium, aan een gouden roede."""
    d = surf('cloth', '#4a0f20' if not dark else '#231a4a'); box(X - 1, X + 1, y0, y1, z0, z1, d, 0); z = z0; i = 0
    while z < z1: lathe(X - 1.2, y1, z, [(1.5, 0), (1.15, (y1 - y0) * .6), (1.4, y1 - y0)], d, 10); z += .088 + .02 * math.sin(i * 1.7); i += 1
    box(X - 3.6, X, y0 - 1.6, y0 + .4, z0, z1, surf('gold', '#c9a050'), .01)
def zaal(key, zf, w):
    s = S[key]; zb = zf * K; nb = .5; wood = surf('wood', s['wood'], None, 'yz'); woodx = surf('wood', s['wood'], None, 'xz'); trim = surf('gold', s['trim']) if key in FANCY else surf('wood', s['trim'], None, 'yz'); wc = warm(s['warm'])
    dark = s.get('dark'); mw, mb = wallmat(s, w, 'yz'), wallmat(s, w, 'xz')
    box(-W - 30, W + 30, FL, FL + 2, 0, zb + .3, surf(s['floor'], *s['f'], 'xy'), 0); fl = s.get('runner')
    if fl: box(-17, 17, FL - .35, FL, .2, zb, surf('cloth', '#c9992f'), .004); box(-15.4, 15.4, FL - .45, FL, .2, zb, surf('cloth', fl), .004)
    if s.get('lines'): [box(a, a + 3, FL - .08, FL, .2, zb - 1, surf('enamel', s['lines']), 0) for a in (-40, 37)]
    ck = s['ceil']; cm = surf({'coffer': 'plaster', 'lattice': 'plaster'}.get(ck, ck), s['c'], None, 'xy'); box(-W - 30, W + 30, CE - 2, CE, 0, zb + .3, cm, 0)
    if s['beams']: bm = surf('steel' if key in ('haven', 'newyork') else 'wood', s['beams'], None, 'xz'); [box(-W, W, CE, CE + 6, z, z + .2, bm, .012) for z in [1.2 + i * 1.35 for i in range(9)] if z < zb - .25]
    if ck in ('coffer', 'lattice'):
        q = surf('gold' if ck == 'coffer' else 'wood', s['trim'], None, 'yz'); st = 1.1 if ck == 'coffer' else .62; [box(-W, W, CE, CE + 3, z, z + .1, q) for z in [.4 + st * i for i in range(20)] if z < zb]; [box(a - 1.6, a + 1.6, CE, CE + 3, .2, zb, q) for a in ((-56, -28, 0, 28, 56) if ck == 'coffer' else (-60, -40, -20, 0, 20, 40, 60))]
    # achterwand met deuropening
    for a in ((-W - 2, -25, CE, FL), (25, W + 2, CE, FL), (-25, 25, CE, -17)): box(*a, zb, zb + .2, mb, 0)
    for a in (-1, 1): box(a * 25, a * 28, -20, FL, zb - .06, zb + .22, woodx, .01); box(a * 28, a * W, FL - 7, FL, zb - .04, zb, woodx, .008)
    box(-28, 28, -20, -17, zb - .06, zb + .22, woodx, .01); box(-W, W, CE, CE + 4, zb - .07, zb, trim if key in FANCY else woodx, .012); wd = 21 if key == 'haven' else 50
    # zijmuren met open wandkast: n vakken zoals in roomSvg
    n = {2.9: 1, 3.4: 2, 4.0: 2, 4.8: 3, 5.8: 4}[zf]; r0, r1 = 190, W * 4 / (zf - .08); cel = [(r0 * (r1 / r0) ** (i / n), r0 * (r1 / r0) ** ((i + 1) / n)) for i in range(n)]; za, ze = W * 4 / cel[0][0] * K, W * 4 / cel[-1][1] * K
    for sd in (-1, 1):
        X = sd * W; box(X, X + sd * 3, CE, KT - 1.5, 0, zb + .1, mw, 0); box(X, X + sd * 3, KB, FL, 0, zb + .1, mw, 0); box(X, X + sd * 3, KT - 1.5, KB, 0, za + .04, mw, 0)
        box(X + sd * 12, X + sd * 13, KT - 2, KB + 2, za, zb + .1, surf('wood', s['wood'], None, 'yz', h=1), 0); box(X - sd * 1.2, X + sd * 13, KB - .2, KB + 2.2, za, zb, wood, .01); box(X - sd * 1.2, X + sd * 13, KT - 3, KT, za, zb, wood, .01); box(X - sd * .6, X + sd * 2, KB + 2, FL, za, zb, wood, .006) if sd < 0 else gordijn(X, KB + 2, DECK, .15, zb, dark)
        for i, (a, b) in enumerate(cel):
            z1, z2 = W * 4 / a * K, W * 4 / b * K; [box(X - sd * 1.2, X + sd * 13, KT, KB, z, z + .05, wood, .008) for z in (z1, z2 - .05)]; m = max(1, round((z2 - z1) / .75)) if sd < 0 else 0; [box(X - sd * 1.5, X + sd * .2, KB + 7, FL - 6, z1 + (z2 - z1) * j / m + .07, z1 + (z2 - z1) * (j + 1) / m - .07, wood, .014) for j in range(m)]
            box(X + sd * 1, X + sd * 3, KT, KT + .8, z1 + .08, z2 - .08, surf('glow', '#ffe2b0' if s['warm'] >= 0 else '#e2f0ff', e=7.), 0); area(X + sd * 5, KT + 1.4, (z1 + z2) / 2, .22, z2 - z1 - .15, 5. * (z2 - z1), wc, (X + sd * 6, 60, (z1 + z2) / 2))
        box(X, X - sd * 1.6, CE, CE + 4, 0, zb, trim, .012); box(X, X - sd * .8, KT - 7, KT - 4.6, 0, zb, trim, .008)
        if s.get('neon'):
            for y, c in ((CE + 5, s['neon'][0]), (KT - 3.6, s['neon'][1])): tube([(X - sd * 1.6, y, .2), (X - sd * 1.6, y, zb)], .5, surf('glow', c, e=11.))
        if s.get('vines'):
            rnd = random.Random(sd + 4)
            for i in range(120): z = rnd.uniform(1., zb); ball(X - sd * rnd.uniform(0, 3), CE + rnd.random() ** 2 * 30, z, rnd.uniform(1.5, 3), surf('leaf', rnd.choice(['#2f6b33', '#3f8040', '#255a2c'])), .5)
        ce = (zf - .45) * K
        if sd > 0:  # rechts geen toonbank maar een podium met twee treden voor groot spul
            lo = surf('cloth', '#6d1b2e' if not dark else '#2f2260'); rnd_ = surf('gold', '#c9a050')
            for x0, x1, y in ((41, 56, 46), (56, 73, 36)): box(x0, x1, y, FL, .2, ce, wood, .01); box(x0 + .6, x1, y - .4, y, .2, ce, lo, 0); box(x0 - .3, x0 + 1, y - .7, y + .9, .2, ce + .01, rnd_, .006); box(x0 + .6, x1, y + .2, FL, ce, ce + .012, woodx, 0)
            z = .5
            while z < ce - .3: box(55.4, 56, 38.2, 44.8, z, min(z + .82, ce - .08), wood, .012); z += .9
            area(60, TOP - 8, ce / 2, .5, ce - .3, 9. * ce / 5, (1, .95, .86), (56, 46, ce / 2)); props(s, sd * 33, FL, zb - .3); continue
        # glazen toonbank: alleen kast, bodem en achterkant; het glas zelf tekent het spel
        box(sd * C, sd * (B + 1), DECK, FL, .2, ce, wood, .01); box(sd * (C - .6), sd * (C + 1), DECK - .8, DECK + 1.2, .2, ce, surf('gold', '#c9a050') if key in FANCY else surf('steel', '#a9b0b8'), .004); box(sd * (C + 1.5), sd * (B - 1.5), DECK - .5, DECK, .2, ce - .06, surf('cloth', '#5f1830' if not dark else '#2a1c4a'), .004); box(sd * (C - .4), sd * C, 49.5, FL, .2, ce, surf('steel', '#2a2624'), 0)
        z = .5
        while z < ce - .3: box(sd * (C - .7), sd * C, DECK + 4, 47.5, z, min(z + .82, ce - .08), wood, .016); z += .9
        ng = {2.9: 2, 3.4: 3, 4.0: 3, 4.8: 4, 5.8: 5}[zf]; g0, g1 = 188, C * 4 / (zf - .45); ms = surf('steel', '#b8bec6')
        for i in range(ng + 1): z = C * 4 / (g0 * (g1 / g0) ** (i / ng)) * K; [box(q, q + sd * .55, TOP, DECK, z - .012, z + .012, ms, 0) for q in (sd * C, sd * (B - .5))]; box(sd * C, sd * B, TOP, TOP + .5, z - .012, z + .012, ms, 0)
        box(sd * B, sd * (B + .4), TOP, DECK, .2, ce, surf('glass', '#1a2226', a=.05), 0); box(sd * (B - .8), sd * B, TOP, TOP + .8, .2, ce, ms, 0); area(sd * 53, TOP + .5, ce / 2, .3, ce - .3, 7. * ce / 5, (1, .95, .86), (sd * 53, 60, ce / 2))
        props(s, sd * 33, FL, zb - .3)
    if s['lamp'] == 'spots':
        for z in (3.8, 5.2, 7., 9.4):
            if z < zb - .2: [(lathe(a, CE + .6, z, [(.1, .1), (3, .1)], surf('glow', '#fff0d8', e=14.)), lathe(a, CE + .8, z, [(3, .8), (3.8, .8), (3.8, 0), (3, 0)], surf('steel', '#d8d8d8'))) for a in (-45, 45)]; area(0, CE + 2, z, 3., .4, 34, wc, (0, 60, z))
    elif s['lamp'] == 'tubes':
        for a in (-40, 0, 40): box(a - 1.6, a + 1.6, CE, CE + 1.6, 1., zb - .5, surf('glow', '#e8f2ff' if key == 'ruimte' else ('#ff4fa0' if a else '#8fe6ff'), e=6.), 0)
        area(0, CE + 3, zb / 2, 3.6, zb - 1, 14 * zb, (.85, .92, 1), (0, 60, zb / 2))
    elif s['lamp'] in ('lantern', 'brass', 'globes'):
        for z in (4.2, 5.6, 7.4, 9.4):
            if z < zb - .5: [lampset(s, a, CE, z, .85) for a in (-33, 33)]
    else:
        for z in (4.6, 7.4):
            if z < zb - .6 or z == 4.6: lampset(s, 0, CE, z)
    if s.get('pipes'): [tube([(a, CE + 7, .2), (a, CE + 7, zb)], 2.2, surf('gold' if a < 0 else 'steel', '#a5623a' if a < 0 else '#8a9098')) for a in (-55, -49, 54)]
    if key == 'tokio': t = tube([(-W, CE + 6, zb - .1), (W, CE + 6, zb - .1)], .5, surf('glow', s['neon'][0], e=10.))
    if key == 'haven': rg = surf('enamel', '#e8e4da'); [lathe(-52, -38, zb - .12, [(1, 0), (1, .1)], rg)]; tube([(52 + 9 * math.cos(i * math.pi / 12), -40 + 9 * math.sin(i * math.pi / 12), zb - .1) for i in range(25)], 2.4, rg); [tube([(52 + 9 * math.cos(i * math.pi / 12 + q), -40 + 9 * math.sin(i * math.pi / 12 + q), zb - .1) for i in range(4)], 2.6, surf('enamel', '#c23a28')) for q in (.4, 1.97, 3.54, 5.1)]
    if key in ('gracht', 'parijs'): [(box(a - 11, a + 11, -52, -14, zb - .06, zb, trim if key == 'parijs' else woodx, .02), box(a - 9, a + 9, -50, -16, zb - .075, zb - .05, surf('mirror', '#dfe6ea', m=1), 0)) for a in (-51, 51)]
    if key in meer.NIEUW: meer.zaalextra(key, zb, wc, globals())
    if FASE: __import__('bouw').zaal(FASE, s, zb, globals(), dark)
    # vullicht: zonder dit is de winkel te somber om de spullen te zien
    area(0, CE + 4, zb * .45, 3.4, zb * .7, (5. if dark else 12.) * zb, wc, (0, 60, zb * .45)); area(0, 20, .05, 3., 2., 14 if dark else 34, (1, .96, .92), (0, -30, zb)); area(0, 10, zb + .8, 1.4, 1.8, 10 if dark else 26, (.86, .93, 1), (0, 20, 2))
    world((.5, .5, .55), .14 if dark else .3); camera(4 * K / U, -130, -210, 530, 330, 200, 138); render(f'zaal-{key}-{zf}' + (f'-n{FASE}' if FASE else '') + (f'-{WN}' if WN else ''), .75)
WN = ''; FASE = 0  # n1, n2 en n3 achter een klus: een verbouwde winkel, zie bouw.py
if __name__ == '__main__':
    for job in sys.argv[2:]:
        reset(); MUUR.clear(); U = .03; p = job.split(':'); view, key = p[0], p[1]; WN = next((x for x in p[2:] if x in PAINT), ''); FASE = next((int(x[1]) for x in p[2:] if x[0] == 'n'), 0); w = PAINT[WN] if WN else S[key]['w'] or PAINT['groen']; zf = next((float(x) for x in p[2:] if x not in PAINT and x[0] != 'n'), 3.4)
        {'zaal': lambda: zaal(key, zf, w)}[view]() if view == 'zaal' else __import__('views3d').run(view, key, w, WN, globals())
