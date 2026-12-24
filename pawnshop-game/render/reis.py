# De auto, het vliegtuig en de boot voor de reisanimatie, de kassa op de toonbank en het hek met de slagboom voor de parkeerplaats.
# Gebruik: python3 reis.py <uitmap> [namen]     (maten in meters, de neus wijst naar -x)
import sys, os, math
HIER = os.path.dirname(os.path.abspath(__file__)); NAMEN = sys.argv[2].split(',') if len(sys.argv) > 2 else ['auto', 'vliegtuig', 'boot', 'kassa', 'poort']
exec(compile(open(HIER + '/autos.py').read().split('\nids = sys.argv')[0], 'autos.py', 'exec'))
def ring(x, r, zc, k=1.): return (x, r * k, zc - r, zc + r)
def rond(st, m, n=32):
    """Romp met ronde doorsnede: [(x, straal y, straal z, midden z)]."""
    vs = [(x, ry * math.sin(a * 2 * math.pi / n), zc + rz * math.cos(a * 2 * math.pi / n)) for x, ry, rz, zc in st for a in range(n)]
    return obj(vs, [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(st) - 1) for a in range(n)], m, 0, 1)
def vleugel(P, d, m):
    """Plat vlak uit vier hoekpunten met dikte d."""
    v = [(x, y, z + s * d) for s in (-1, 1) for x, y, z in P]; return obj(v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, d * .8)
def vliegtuig():
    wit = mat('romp', '#f3f1ea', .22, .05, .8); rood = mat('staart', '#b3262a', .25, .05, .8); goud = mat('bies', '#d9a93c', .3, .6); al = mat('alu', '#b9bec6', .28, 1.); g = mat('raam', '#16202b', .06, .2, 1.); dk = mat('donker', '#1a1b1f', .5)
    rond([(-17.6, .02, .02, -.5), (-17.4, .45, .42, -.45), (-16.6, 1., .95, -.32), (-15.2, 1.6, 1.55, -.12), (-13.2, 1.95, 1.95, 0), (-10, 2., 2., 0), (7, 2., 2., 0), (10, 1.8, 1.75, .2), (13.5, 1.15, 1.05, .8), (16.5, .5, .5, 1.3), (17.4, .12, .16, 1.45)], wit)
    both(lambda s: obj([(x, s * y, z) for x, y, z in ((-12.4, 2.0, -.35), (8, 2.02, -.35), (8, 2.03, -.12), (-12.4, 2.01, -.12))], [(0, 1, 2, 3)], rood, .02)); both(lambda s: obj([(x, s * y, z) for x, y, z in ((-12.4, 2.02, -.08), (8, 2.03, -.08), (8, 2.03, 0), (-12.4, 2.02, 0))], [(0, 1, 2, 3)], goud, .02))
    for i in range(24): x = -11.6 + i * .86; both(lambda s: box(x - .15, x + .15, s * 1.93 - .06, s * 1.93 + .06, .35, .85, g, .06))
    both(lambda s: [box(x - .42, x + .42, s * 1.97 - .03, s * 1.97 + .04, -.75, 1.05, mat('deur', '#e2dfd5', .3), .03) for x in (-12.9, 9.6)])
    obj([(-15.95, -1.1, .72), (-15.95, 1.1, .72), (-14.95, 1.35, 1.38), (-14.95, -1.35, 1.38)], [(0, 1, 2, 3)], g, .05); both(lambda s: obj([(-15.95, s * 1.15, .68), (-14.95, s * 1.45, 1.3), (-14.2, s * 1.62, 1.2), (-14.5, s * 1.78, .6)], [(0, 1, 2, 3)], g, .05))
    both(lambda s: vleugel([(-4.5, s * 1.4, -1.1), (4., s * 1.4, -1.1), (6.6, s * 16.5, .5), (4.6, s * 16.5, .5)], .16, al)); both(lambda s: vleugel([(4.6, s * 16.4, .5), (6.6, s * 16.4, .5), (7.5, s * 16.9, 2.2), (6.7, s * 16.9, 2.2)], .06, rood))
    both(lambda s: vleugel([(12.6, s * .7, 1.1), (15.8, s * .5, 1.3), (17.3, s * 6., 1.9), (15.7, s * 6., 1.9)], .1, wit))
    obj([(x, y * k, z) for y in (-1, 1) for x, k, z in ((9.8, .1, 1.7), (12.8, .16, 2.2), (15.6, .12, 7.3), (17.9, .06, 7.3), (16.6, .1, 1.7))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4)], rood, .05); both(lambda s: lathe((15.6, s * .13, 4.8), [(.001, s * .02), (.95, s * .02), (.95, -s * .1)], goud))
    def motor(s): lathe((-1.9, s * 5.6, -1.75), [(.02, .2), (.86, .2)], dk, 'x'); lathe((-1.9, s * 5.6, -1.75), [(.9, .3), (1., 0), (1.08, .25), (1.1, 1.2), (.95, 2.6), (.62, 3.3)], wit, 'x'); lathe((-1.9, s * 5.6, -1.75), [(.9, .28), (1.0, -.02), (1.1, .3)], al, 'x'); box(-1.2, 1.6, s * 5.6 - .12, s * 5.6 + .12, -1., -.5, wit, .05)
    both(motor); return dict(az=-118, el=7, D=110, mik=(0, 0, 1.2), licht=9)
def auto():
    CARS['a_station'](); return dict(az=-101, el=5, D=24, mik=(0, 0, .7), licht=3)
def boot():
    wit = mat('opbouw', '#f4f1e8', .35, 0, .5); romp = mat('kiel', '#1f3a5f', .35, .05, .5); rood = mat('water', '#8e2622', .5); g = mat('raam', '#1a2a38', .06, .2, 1.); hout = mat('dek', '#a97a4c', .6); goud = mat('bies', '#d9a93c', .3, .5); st = mat('staal', '#c9ced4', .3, .9); schoor = mat('schoorsteen', '#c0322a', .35, 0, .5); zw = mat('zwart', '#17181c', .4)
    # romp: doorsneden van boeg naar hek, naar boven toe breder
    X = [(-15.5, .05, .0, 4.6), (-14.2, .7, .1, 4.3), (-12, 1.7, .9, 3.95), (-8.5, 2.65, 2., 3.6), (-3, 3.05, 2.7, 3.4), (4, 3.1, 2.8, 3.35), (10, 2.95, 2.5, 3.45), (13.2, 2.4, 1.7, 3.65)]; bo = lambda x: float(np.interp(-x, [-q[0] for q in X][::-1], [q[3] for q in X][::-1]))
    n = 4; vs = [(x + (.0 if k else (1.9 if i == 0 else .7 if i == 1 else 0)), s * (w0 + (w1 - w0) * [0, .55, .92, 1.][k]), [-.6, 1., 2.6, t][k]) for i, (x, w1, w0, t) in enumerate(X) for s in (-1, 1) for k in range(n)]; f = []
    for i in range(len(X) - 1):
        for s in (0, 1):
            for k in range(n - 1): a = i * 8 + s * 4 + k; f.append((a, a + 1, a + 9, a + 8) if s else (a + 8, a + 9, a + 1, a))
        f.append((i * 8 + 3, i * 8 + 7, i * 8 + 15, i * 8 + 11))
    e = (len(X) - 1) * 8; f.append((e, e + 1, e + 2, e + 3, e + 7, e + 6, e + 5, e + 4)); obj(vs, f, romp, .03)
    both(lambda s: tube([(x + .02, s * (w + .02), t + .02) for x, w, _, t in X], .1, wit)); both(lambda s: tube([(x + .02, s * (w + .03) * .985, t - .45) for x, w, _, t in X], .05, goud)); tube([(13.2, -2.4, 3.67), (13.2, 2.4, 3.67)], .1, wit)
    dek = lambda x0, x1, w, z, h, m=wit: box(x0, x1, -w, w, z, z + h, m, .12)
    dek(-8.6, 11.2, 2.45, 3.3, 1.55); dek(-7.2, 9.4, 2.2, 4.9, 1.4); dek(-5.8, 4.2, 1.9, 6.35, 1.3); box(-9.2, 11.8, -2.75, 2.75, 4.82, 4.95, hout, .04); box(-7.8, 10., -2.5, 2.5, 6.28, 6.4, hout, .04); box(-6.4, 4.8, -2.2, 2.2, 7.62, 7.74, wit, .04)
    for i in range(20): both(lambda s: box(-7.9 + i * .96, -7.4 + i * .96, s * 2.45 - .04, s * 2.45 + .04, 3.95, 4.5, g, .05))
    for i in range(16): both(lambda s: box(-6.5 + i, -5.9 + i, s * 2.2 - .04, s * 2.2 + .04, 5.4, 6.0, g, .05))
    box(-5.85, -5.75, -1.65, 1.65, 6.85, 7.4, g, .03); both(lambda s: box(-5.6, 3.9, s * 1.9 - .03, s * 1.9 + .03, 6.85, 7.35, g, .03)); [both(lambda s: lathe((x, s * 2.93, 2.35), [(.001, s * .06), (.2, s * .06), (.24, s * .02)], g)) for x in range(-6, 11, 2)]
    for x, r in ((.3, .85), (6.6, .85)): z = 7.6 if x < 3 else 6.3; o = lathe((x, 0, z), [(r, 0), (r * .95, 2.2), (r * .8, 2.2), (r * .8, 1.9)], schoor, 'z'); lathe((x, 0, z), [(r * 1.0, 1.45), (r * .97, 2.22), (r * .8, 2.22)], zw, 'z'); lathe((x, 0, z), [(r * 1.01, 1.0), (r * .99, 1.4)], wit, 'z')
    reling = lambda x0, x1, y, z: ([tube([(x0, y, z + h), (x1, y, z + h)], .025, st) for h in (.3, .6)], [tube([(x0 + (x1 - x0) * i / 14, y, z), (x0 + (x1 - x0) * i / 14, y, z + .6)], .02, st) for i in range(15)])
    both(lambda s: (reling(-9.1, 11.7, s * 2.7, 4.95), reling(-7.7, 9.9, s * 2.45, 6.4))); both(lambda s: [tube([(x, s * (y + .0), z), (x, s * y, z + .7)], .025, st) for x, y, z in ((-14.4, .5, 4.4), (-13, 1.15, 4.15), (-11.6, 1.75, 3.95), (-10, 2.2, 3.8))]); both(lambda s: tube([(-15.2, 0, 5.25), (-14.4, s * .5, 5.1), (-13, s * 1.15, 4.85), (-11.6, s * 1.75, 4.65), (-10, s * 2.2, 4.5), (-8.8, s * 2.4, 4.45)], .03, st))
    both(lambda s: [(rond([(x - 1.1, .02, .02, 7.0), (x - .7, .34, .3, 7.), (x + .7, .34, .3, 7.), (x + 1.1, .02, .02, 7.)], mat('sloep', '#e8742a', .4)).__setattr__('location', (0, s * 2.35, .0))) for x in (6.5 - 9.5, 2.5, 8.5)]); tube([(-4.6, 0, 7.7), (-4.6, 0, 11.)], .07, wit); tube([(-4.6, -.9, 9.8), (-4.6, .9, 9.8)], .05, wit); tube([(-4.6, 0, 11.), (13.1, 0, 4.4)], .015, zw); tube([(-4.6, 0, 11.), (-15.3, 0, 5.3)], .015, zw)
    return dict(az=-112, el=9, D=100, mik=(-1, 0, 4.6), licht=8)
def kassa():
    me = mat('messing', '#c9973a', .24, 1.); dm = mat('brons', '#6a4420', .35, .9); h = mat('hout', '#4a2614', .35, 0, .6); wit = mat('wijzer', '#f4eeda', .4, 0, .4); zw = mat('zwart', '#17120e', .35, 0, .5); g = mat('ruitje', '#d8e6ea', .03, 0, 1.); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .18; rood = mat('rood', '#a31d24', .35, 0, .6)
    box(-1.45, 1.45, -1.25, 1.25, 0, .16, h, .04); box(-1.32, 1.32, -1.12, 1.12, .16, .78, me, .05); box(-1.16, 1.16, -1.17, -1.1, .26, .68, dm, .03); tube([(-.3, -1.2, .47), (-.3, -1.32, .47), (.3, -1.32, .47), (.3, -1.2, .47)], .04, me)
    obj([(x, y, z) for x in (-1.25, 1.25) for y, z in ((-1.05, .78), (-.98, 1.35), (-.35, 2.15), (.7, 2.15), (1.0, .78))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], me, .06)
    # krulwerk en een medaillon op de voorkant
    for s in (-1, 1): tube([(s * (.55 + .38 * math.cos(a) * (1 - a / 14)), -1.03 - .0 * a, 1.05 + .2 * math.sin(a) * (1 - a / 14)) for a in [i * .35 for i in range(30)]], .022, dm)
    lathe((0, -1.0, 1.06), [(.001, -.08), (.2, -.08), (.24, -.02)], rood); [box(x - .1, x + .1, -1.09, -1.05, 1.02, 1.1, me, .02) for x in ()]
    for r in range(3):
        for i in range(7): x = -.93 + i * .31; y = -.86 + r * .2; z = 1.5 + r * .25; lathe((x, y - .12, z + .06), [(.001, -.05), (.085, -.05), (.1, 0), (.09, .04)], wit if i < 5 else rood); tube([(x, y - .1, z + .05), (x, y + .12, z + .02)], .025, zw)
    box(-1.12, 1.12, -.3, .55, 2.15, 2.95, me, .06); box(-.98, .98, -.33, -.27, 2.28, 2.82, zw, .02); obj([(-.98, -.36, 2.28), (.98, -.36, 2.28), (.98, -.36, 2.82), (-.98, -.36, 2.82)], [(0, 1, 2, 3)], g, 0, 0, False)
    for i, x in enumerate((-.66, -.22, .22, .66)): box(x - .18, x + .18, -.35, -.33, 2.34, 2.76, wit, .02)
    for i, x in enumerate((-.66, -.22, .22, .66)):  # cijfers 1 2 5 0
        c = bpy.data.curves.new('t', 'FONT'); c.body = '1250'[i]; c.size = .42; c.align_x = 'CENTER'; c.extrude = .003; o = bpy.data.objects.new('t', c); c.materials.append(zw); sc.collection.objects.link(o); o.location = (x, -.36, 2.4); o.rotation_euler = (math.pi / 2, 0, 0)
    tube([(-1.12, 0, 3.02), (-.7, 0, 3.05), (-.35, 0, 3.22), (0, 0, 3.32), (.35, 0, 3.22), (.7, 0, 3.05), (1.12, 0, 3.02)], .055, me); lathe((0, 0, 3.3), [(.12, 0), (.09, .08), (.13, .16), (.001, .3)], me, 'z'); tube([(1.3, -.1, 1.3), (1.55, -.1, 1.3), (1.55, -.1, 1.3), (1.72, -.55, 1.75)], .045, me); lathe((1.72, -.55, 1.72), [(.001, -.05), (.11, .02), (.11, .16), (.001, .24)], h, 'z')
    return dict(plat=(-1.95, 1.95, -.12, 3.78), px=(560, 560), licht=1.6)
def poort():
    ij = mat('ijzer', '#20262b', .4, .7); st = mat('paal', '#33393f', .4, .7); wit = mat('wit', '#f2efe6', .35, 0, .5); rood = mat('rood', '#c4242a', .35, 0, .5); geel = mat('kast', '#e0b13a', .35, 0, .5); lamp = mat('lampje', '#ff5a3a', .2, 0, 0, 2.5); bk = mat('blok', '#5d5a57', .8); goud = mat('goud', '#c9973a', .3, 1.)
    def hek(x0, x1):
        n = round((x1 - x0) / .28); [tube([(x0, 0, z), (x1, 0, z)], .035, ij) for z in (.18, .95)]; [(tube([(x0 + i * (x1 - x0) / n, 0, .05), (x0 + i * (x1 - x0) / n, 0, 1.08)], .018, ij), lathe((x0 + i * (x1 - x0) / n, 0, 1.06), [(.035, 0), (.001, .13)], ij, 'z', 8)) for i in range(n + 1)]
    def paal(x, h=1.35): box(x - .13, x + .13, -.13, .13, 0, h, st, .02); lathe((x, 0, h), [(.17, 0), (.15, .06), (.06, .08), (.1, .2), (.001, .28)], goud, 'z')
    for a, b in ((-12., -7.2), (-7.2, -2.7), (3.0, 7.4), (7.4, 12.)): hek(a, b)
    for x in (-12, -7.2, -2.7, 3.0, 7.4, 12): paal(x)
    box(-2.45, -2.0, -.28, .22, 0, 1.12, geel, .04); box(-2.4, -2.05, -.31, -.27, .35, .7, st, .02); lathe((-2.22, -.03, 1.12), [(.09, 0), (.09, .1), (.001, .16)], lamp, 'z')
    for i in range(10): box(-2.05 + i * .47, -1.58 + i * .47, -.33, -.27, .82, .96, rood if i % 2 else wit, .012)
    lathe((.4, -.35, .88), [(.001, -.03), (.26, -.03), (.28, .02)], rood); box(.22, .58, -.4, -.375, .84, .92, wit, .005); box(2.62, 2.78, -.34, -.2, 0, .82, st, .02)
    return dict(plat=(-12.6, 12.6, -.05, 1.75), px=(1764, 126), licht=4)
for id in NAMEN:
    for a in (bpy.data.objects, bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.worlds):
        for o in list(a): a.remove(o)
    M.clear(); q = globals()[id](); L = q['licht']
    for e, rt, an, cl in ((3.4, (.75, 0, -.6), .3, (1, .95, .88)), (1.2, (1.15, 0, .9), .6, (.84, .92, 1)), (1.4, (-1.0, 0, .5), .3, (1, .93, .84))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = an; l.color = cl; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = rt
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .75; e = rp.color_ramp.elements; e[0].color = (.12, .11, .1, 1); e[1].color = (.75, .82, .92, 1)
    for p, c in ((.47, (.25, .22, .2)), (.53, (.6, .6, .6)), (.7, (.95, .96, 1))): rp.color_ramp.elements.new(p).color = (*c, 1)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; r = sc.render; r.resolution_x, r.resolution_y = q.get('px', (1100, 620)); c.clip_end = 500
    if 'plat' in q: x0, x1, z0, z1 = q['plat']; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; el = math.radians(7 if id == 'kassa' else 4); o.location = ((x0 + x1) / 2, -30 * math.cos(el), (z0 + z1) / 2 + 30 * math.sin(el)); o.rotation_euler = (math.pi / 2 - el, 0, 0)
    else: az, el, D = math.radians(q['az']), math.radians(q['el']), q['D']; m = Vector(q['mik']); c.lens = 85; o.location = (m.x + D * math.cos(el) * math.cos(az), D * math.cos(el) * math.sin(az), m.z + D * math.sin(el)); o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    r.engine = 'CYCLES'; k = sc.cycles; k.device = 'CPU'; k.samples = int(os.environ.get('SPP', 40)); k.use_denoising = True; k.max_bounces = 5; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
    r.filepath = f'{OUT}/{id}.png'; bpy.ops.render.render(write_still=True); im = Image.open(r.filepath)
    if 'plat' not in q: im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); im.save(r.filepath)
    print('klaar', id, im.size, flush=True)
