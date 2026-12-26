# De andere huisdieren: hond, hamster, schildpad, koala, chinchilla en papegaai. Gebruik: python3 dieren.py <uitmap> [namen]
# Elk dier kijkt in zijn eigen stelsel naar -y. Zittend (kat-<naam>-0..2) draait het naar de kijker, lopend (katloop-<naam>-0..7) opzij.
# De vacht krijgt de kleur van het dichtstbijzijnde bolletje; V zijn vlekken die alleen kleuren en geen vorm hebben.
import math, os, sys, numpy as np, bpy, mathutils
from klein import OUT, sc, col, clear, mat, ball, cone, tube, studio
Mx = mathutils.Matrix; T = Mx.Translation; R = lambda g, as_: Mx.Rotation(math.radians(g), 4, as_)
class Dier:
    def __init__(s, vacht, dik=1., k=70000, hang=.55): s.vorm = []; s.blob = []; s.vlek = []; s.los = []; s.vacht = vacht; s.dik = dik; s.k = k; s.hang = hang; s.M = Mx.Identity(4)
    def _zet(s, o): bpy.context.view_layer.update(); o.matrix_world = s.M @ o.matrix_world; return o
    def _blob(s, p, r, c, lijst): lijst.append((np.array(s.M.inverted()), np.array(p, float), np.array(r if hasattr(r, '__len__') else (r,) * 3, float), col(c)))
    def B(s, p, r, c): s.vorm.append(s._zet(ball(p, r))); s._blob(p, r, c, s.blob)
    def V(s, p, r, c): s._blob(p, r, c, s.vlek)
    def S(s, pts, r, c, c2=None, bij=99):
        s.vorm.append(s._zet(tube(pts, r)))
        for a, b in zip(pts, pts[1:]):
            for q in np.linspace(0, 1, 4): u = [a[i] + (b[i] - a[i]) * q for i in range(3)]; s._blob(u, r * ((a[3] if len(a) > 3 else 1) * (1 - q) + (b[3] if len(b) > 3 else 1) * q), c2 if c2 and u[2] < bij else c, s.blob)
    def D(s, o): s.los.append(s._zet(o)); return o
    def kleur(s, P):
        P1 = np.c_[P, np.ones(len(P))]; beste = np.full(len(P), 1e9); C = np.zeros((len(P), 3))
        for I, p, r, c in s.blob: d = np.linalg.norm(((P1 @ I.T)[:, :3] - p) / r, axis=1); d = (d - 1) * r.min(); w = d < beste; beste[w] = d[w]; C[w] = c
        for I, p, r, c in s.vlek: w = np.linalg.norm(((P1 @ I.T)[:, :3] - p) / r, axis=1) < 1; C[w] = c
        return C
    def klaar(s, G, voxel=.07, glad=6):
        parts = s.vorm; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts]; bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; q = o.modifiers.new('s', 'SMOOTH'); q.iterations = glad; q.factor = .6; bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth(); me = o.data; me.materials.clear()
        n = len(me.vertices); P = np.empty(n * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); at = me.attributes.new('kl', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[s.kleur(P), np.ones(n)].astype(np.float32).ravel()); me.materials.append(s.verf(.6 if s.vacht else .42)); o.matrix_world = G @ o.matrix_world
        if s.vacht:
            rng = np.random.default_rng(7); n = len(me.polygons); P = np.empty(n * 3); me.polygons.foreach_get('center', P); P = P.reshape(-1, 3); N = np.empty(n * 3); me.polygons.foreach_get('normal', N); N = N.reshape(-1, 3); A = np.empty(n); me.polygons.foreach_get('area', A); i = rng.choice(n, s.k, p=A / A.sum()); p = P[i] + rng.normal(size=(s.k, 3)) * .025; nr = N[i]; c = s.kleur(p); L = np.full(s.k, float(s.vacht)); ok = np.ones(s.k, bool)
            for I, m, straal, f in s.kort: d = np.linalg.norm((np.c_[p, np.ones(len(p))] @ I.T)[:, :3] - m, axis=1) < straal; (ok.__iand__(~d) if f == 0 else L.__setitem__(d, L[d] * f))
            p, nr, c, L = p[ok], nr[ok], c[ok], L[ok]; g = nr * (1 - s.hang) + np.array([0, .45, -.9]) * s.hang + rng.normal(size=p.shape) * .12; g -= nr * np.minimum(0, (g * nr).sum(1) - .12)[:, None]; g /= np.linalg.norm(g, axis=1, keepdims=True); L = L * rng.uniform(.7, 1.2, len(p)); c = c * rng.uniform(.74, 1.12, (len(p), 1)); st = np.stack([p, p + g * (L * .5)[:, None], p + g * L[:, None] + np.array([0, 0, -.12]) * L[:, None]], 1)
            cu = bpy.data.hair_curves.new('h'); cu.add_curves([3] * len(p)); cu.attributes['position'].data.foreach_set('vector', st.astype(np.float32).ravel()); ra = cu.attributes.get('radius') or cu.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', (np.tile([.0135, .011, .004], len(p)) * s.dik).astype(np.float32)); at = cu.attributes.new('kl', 'FLOAT_COLOR', 'CURVE'); at.data.foreach_set('color', np.c_[c, np.ones(len(p))].astype(np.float32).ravel()); cu.materials.append(s.verf(.6)); h = bpy.data.objects.new('h', cu); sc.collection.objects.link(h); h.matrix_world = G
        bpy.context.view_layer.update()
        for q in s.los: q.matrix_world = G @ q.matrix_world
    def verf(s, ruw):
        m = bpy.data.materials.new('v'); m.use_nodes = True; t = m.node_tree; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'kl'; b = t.nodes['Principled BSDF']; t.links.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = ruw; return m
    kort = ()
    def oog(s, x, y, z, r, iris, dicht, huid):
        for q in (-1, 1):
            if dicht: s.D(ball((q * x, y + .02, z), (r * 1.05, r * .8, r * 1.05), mat(huid, .8))); s.D(tube([(q * x - r, y - r * .55, z + .03), (q * x, y - r * .95, z - r * .3), (q * x + r, y - r * .55, z + .03)], .025, mat('#1a1214', .6))); continue
            s.D(ball((q * x, y, z), r, mat(iris, .08, 0, 1.)))
            if iris != '#120c0a': s.D(ball((q * x, y - r * .62, z), (r * .55, r * .45, r * .6), mat('#050406', .05, 0, 1.)))
            s.D(ball((q * x - r * .3, y - r * .98, z + r * .38), r * .2, mat('#ffffff', .2, glow=1.5)))
    def kaal(s, *q): s.kort = [*s.kort, *[(np.array(s.M.inverted()), np.array(p, float), r, f) for p, r, f in q]]
    def snor(s, y, z, n=3, lang=1.):
        w = mat('#f4f1ea', .4)
        for q in (-1, 1):
            for j in range(n): s.D(tube([(q * .22, y, z + .04 * j), (q * .8 * lang, y - .02, z + .05 + .12 * (j - 1)), (q * 1.45 * lang, y + .28, z - .03 + .26 * (j - 1))], .009, w))
def poten(d, plek, w, hoog, dik, stap, c, voet):
    """Vier poten die in kruisgang lopen; w is het moment in de pas, None is stilstaan."""
    for x, y, fase in plek:
        s = 0 if w is None else stap * math.cos(w + fase); z = 0 if w is None else stap * .55 * max(0, math.sin(w + fase)); ac = 1 if y > 0 else -1
        d.S([(x, y, hoog, 1.35), (x, y - s * .35 + .12 * ac, hoog * .6 + z * .4, 1.), (x, y - s * .85 - .08 * ac, hoog * .3 + z * .8, .82), (x, y - s, .25 + z, .85)], dik, c); d.B((x, y - s - dik * .35, .2 + z), (dik * .95, dik * 1.35, .21), voet)
# ---------- de koppen: het midden van de kop ligt op 0 ----------
def kophond(d, dicht):
    d.B((0, 0, 0), (1.08, 1.02, 1.0), '#b8793e'); d.B((0, -.95, -.32), (.56, .72, .42), '#f6efe2'); d.B((0, -.8, -.62), (.42, .55, .24), '#f6efe2'); d.V((0, -.7, .5), (.24, 1.2, .9), '#f6efe2')
    for q in (-1, 1): d.S([(q * .72, .05, .72, .8), (q * 1.12, 0, .4, 1.15), (q * 1.28, -.08, -.25, 1.35), (q * 1.2, -.12, -.85, 1.)], .3, '#6d3c1c')
    d.D(ball((0, -1.66, -.12), (.24, .15, .17), mat('#16100f', .25, 0, .6))); d.D(ball((.05, -1.36, -.72), (.2, .34, .06), mat('#e06a78', .35, 0, .5))); d.oog(.44, -.86, .24, .19, '#4a2a14', dicht, '#b8793e'); d.kaal(((.44, -.95, .24), .27, 0), ((-.44, -.95, .24), .27, 0), ((0, -1.7, -.12), .22, 0), ((0, -.7, 0), 1., .6))
def kophamster(d, dicht):
    d.B((0, 0, 0), (1.32, 1.15, 1.08), '#d99a4e')
    for q in (-1, 1): d.B((q * .68, -.68, -.38), (.68, .6, .56), '#fff4e2'); d.B((q * .92, .12, .98), (.4, .16, .44), '#c98a5a'); d.V((q * .92, -.05, .98), (.28, .2, .3), '#e8a898')
    d.B((0, -1.0, -.25), (.42, .4, .34), '#fff4e2'); d.D(ball((0, -1.38, -.12), (.13, .08, .09), mat('#d9808a', .35, 0, .5))); d.oog(.6, -.92, .28, .22, '#120c0a', dicht, '#d99a4e'); d.snor(-1.25, -.3, 3, .85); d.kaal(((.6, -1., .28), .3, 0), ((-.6, -1., .28), .3, 0), ((0, -1.4, -.12), .14, 0), ((.92, .1, 1.), .5, .35), ((-.92, .1, 1.), .5, .35))
def kopkoala(d, dicht):
    d.B((0, 0, 0), (1.3, 1.1, 1.14), '#8f939c'); d.B((0, -.75, -.5), (.72, .5, .42), '#c9cad0')
    for q in (-1, 1): d.B((q * 1.42, .1, .72), (.72, .36, .68), '#83878f'); d.V((q * 1.42, -.2, .66), (.5, .4, .46), '#f1eeea')
    d.D(ball((0, -1.18, -.08), (.31, .24, .47), mat('#1b1718', .3, 0, .5))); d.D(tube([(-.3, -1.16, -.72), (0, -1.24, -.8), (.3, -1.16, -.72)], .028, mat('#3a2f30', .6))); d.oog(.58, -.92, .26, .165, '#120c0a', dicht, '#8f939c'); d.kaal(((.58, -.98, .26), .25, 0), ((-.58, -.98, .26), .25, 0), ((0, -1.2, .05), .3, 0), ((0, -1.2, -.25), .28, 0), ((1.5, .1, .75), .8, 1.7), ((-1.5, .1, .75), .8, 1.7))
def kopchinchilla(d, dicht):
    d.B((0, 0, 0), (1.12, 1.08, 1.0), '#8d95a8'); d.B((0, -.85, -.28), (.6, .55, .46), '#b9bfcc')
    for q in (-1, 1): d.B((q * 1.0, .25, 1.08), (.74, .15, .76), '#7d8597'); d.V((q * 1.0, .05, 1.06), (.54, .22, .56), '#d7a7a8')
    d.D(ball((0, -1.38, -.14), (.13, .08, .09), mat('#c98088', .35, 0, .5))); d.oog(.68, -.78, .22, .24, '#120c0a', dicht, '#8d95a8'); d.snor(-1.25, -.3, 3, 1.35); d.kaal(((.68, -.86, .22), .32, 0), ((-.68, -.86, .22), .32, 0), ((0, -1.4, -.14), .14, 0), ((1.0, .2, 1.3), .85, .3), ((-1.0, .2, 1.3), .85, .3))
def kopschildpad(d, dicht):
    d.B((0, 0, 0), (.72, .82, .66), '#8aa84e'); d.B((0, -.5, -.12), (.52, .5, .42), '#9cb85c'); d.V((0, -.3, .75), (.5, .8, .35), '#6b8a38')
    d.D(tube([(-.42, -.86, -.22), (-.2, -1.0, -.28), (0, -1.04, -.26), (.2, -1.0, -.28), (.42, -.86, -.22)], .026, mat('#3d4a20', .6))); [d.D(ball((q * .12, -.99, .04), .035, mat('#2c3518', .6))) for q in (-1, 1)]; d.oog(.42, -.56, .2, .2, '#120c0a', dicht, '#8aa84e')
def koppapegaai(d, dicht):
    d.B((0, 0, 0), (.82, .88, .84), '#d6202a'); wit = '#f7f1ea'
    for q in (-1, 1): d.V((q * .62, -.5, -.02), (.42, .46, .38), wit)
    b = mat('#20191a', .28, 0, .6); d.D(tube([(0, -.55, .22, 1.35), (0, -1.05, .16, 1.15), (0, -1.38, -.18, .75), (0, -1.4, -.58, .14)], .34, b)); d.D(tube([(0, -.6, -.32, 1.1), (0, -.95, -.42, .9), (0, -1.12, -.4, .4)], .22, b)); d.oog(.6, -.56, .12, .16, '#e0c23a', dicht, wit); d.kaal(((.62, -.62, .02), .34, .25), ((-.62, -.62, .02), .34, .25), ((.6, -.6, .12), .2, 0), ((-.6, -.6, .12), .2, 0), ((0, -.9, -.05), .42, 0))
def schild(d, y, z, s=1.):
    """Het pantser: een koepel met platen, de naden zijn donkere lijnen."""
    m = mat('#7a5a2c', .32, 0, .35); t = m.node_tree; b = t.nodes['Principled BSDF']; v = t.nodes.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = .95; v.inputs['Randomness'].default_value = .35; g = t.nodes.new('ShaderNodeTexCoord'); r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .03; e[0].color = (*col('#3a2812'), 1); e[1].position = .42; e[1].color = (*col('#c79a4c'), 1); q = e.new(.1); q.color = (*col('#7d5a28'), 1); u = t.nodes.new('ShaderNodeBump'); u.inputs['Distance'].default_value = .16; h = t.nodes.new('ShaderNodeMapRange'); h.inputs[2].default_value = .14
    mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.9, 1.3); t.links.new(g.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], v.inputs['Vector']); t.links.new(v.outputs['Distance'], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color']); t.links.new(v.outputs['Distance'], h.inputs[0]); t.links.new(h.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    k = ball((0, y, z), (2.0 * s, 2.3 * s, 1.75 * s), m, 64); import bmesh; q = bmesh.new(); q.from_mesh(k.data); bmesh.ops.delete(q, geom=[v for v in q.verts if v.co.z < -.05], context='VERTS'); q.to_mesh(k.data); q.free(); d.D(k); bpy.ops.mesh.primitive_torus_add(major_radius=1.98 * s, minor_radius=.2 * s, major_segments=64, location=(0, y, z - .02)); o = bpy.context.object; o.scale = (1, 1.16, 1); bpy.ops.object.shade_smooth(); o.data.materials.append(mat('#a37b38', .35, 0, .3)); d.D(o)
def halsband(d, p, r, g=0): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.1, major_segments=48, location=p, rotation=(math.radians(g), 0, 0)); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat('#c22c34', .4)); d.D(o)
# ---------- de lijven: f None is zittend, anders stap f van 8 ----------
def hond(f, w, dicht, kwispel):
    d = Dier(.17, k=75000); tan, zw, wit = '#b8793e', '#3a2a22', '#f6efe2'
    if f is None:
        d.B((0, .55, 1.3), (1.35, 1.3, 1.25), tan); d.B((0, .15, 2.4), (1.02, .95, 1.35), tan); d.B((0, -.25, 2.5), (.72, .62, 1.05), wit); d.B((0, -.1, 3.5), (.75, .75, .75), tan); d.V((0, 1.3, 2.4), (1.3, .9, 1.7), zw)
        for q in (-1, 1): d.B((q * 1.0, .2, .9), (.62, 1.0, .85), tan); d.B((q * 1.1, -.85, .24), (.38, .62, .25), wit); d.S([(q * .5, -.35, 2.3, 1.2), (q * .5, -.75, 1.4, .95), (q * .48, -.85, .3, .9)], .36, wit); d.B((q * .48, -1.1, .22), (.36, .46, .23), wit)
        d.S([(.9, 1.2, .7), (1.7 + kwispel * .2, 1.2, .9), (2.4 + kwispel * .4, 1.0, 1.7), (2.6 + kwispel * .7, .9, 2.5, .6)], .24, tan); d.V((2.6 + kwispel * .7, .9, 2.6), (.5, .5, .6), wit); halsband(d, (0, -.08, 3.45), .82, 12); d.D(ball((0, -.98, 3.15), (.16, .07, .18), mat('#e0ac3c', .25, 1.))); d.M = T((0, -.35, 4.6)) @ R(kwispel * 5, 'Y'); kophond(d, dicht)
    else:
        z = 2.75 + .06 * math.sin(2 * w); d.B((0, -1.15, z), (.88, 1.05, .98), tan); d.B((0, .2, z), (.8, 1.6, .84), tan); d.B((0, 1.4, z), (.84, .98, .9), tan); d.V((0, .5, z + .7), (1.2, 1.7, .85), zw); d.V((0, -1.6, z - .55), (.8, .9, .7), wit); d.V((0, .3, z - .9), (.7, 1.6, .4), wit); d.S([(0, -1.4, z + .3, 1.1), (0, -1.9, z + .85), (0, -2.2, z + 1.25)], .66, tan)
        poten(d, [(-.48, -1.35, 0), (.48, -1.35, math.pi), (-.48, 1.55, math.pi), (.48, 1.55, 0)], w, 2.5, .36, .75, wit, wit); d.S([(0, 2.1, z + .4), (.1 * math.sin(2 * w), 2.7, z + 1.), (.4 * math.sin(2 * w), 3.0, z + 1.8), (.6 * math.sin(2 * w), 2.9, z + 2.5, .6)], .22, tan); d.V((.6 * math.sin(2 * w), 2.9, z + 2.6), (.5, .5, .6), wit); halsband(d, (0, -1.98, z + .92), .78, 48); d.M = T((0, -2.45, z + 1.75)) @ R(-22, 'Z') @ Mx.Scale(.95, 4); kophond(d, dicht)
    return d
def hamster(f, w, dicht, kw):
    d = Dier(.24, k=75000); g, wit = '#d99a4e', '#fff4e2'
    if f is None:
        d.B((0, .2, 1.65), (1.75, 1.55, 1.65), g); d.B((0, -.5, 1.55), (1.3, 1.0, 1.35), wit)
        for q in (-1, 1): d.B((q * .85, -1.15, .2), (.36, .6, .2), '#e8b0a0'); d.S([(q * 1.0, -.9, 2.1), (q * .7, -1.45, 1.85), (q * .32, -1.62, 1.95)], .24, wit)
        s = ball((0, -1.85, 2.0), (.24, .15, .42), mat('#3a3230', .4)); d.D(s); d.D(ball((.09, -1.97, 2.0), (.04, .05, .36), mat('#d8cfc0', .5))); d.M = T((0, -.25, 3.45 + .05 * kw)); kophamster(d, dicht)
    else:
        z = 1.62 + .06 * math.sin(2 * w); d.B((0, .5, z), (1.3, 1.75, 1.3), g); d.B((0, -.6, z), (1.1, 1.2, 1.1), g); d.V((0, 0, z - 1.1), (1.2, 2.2, .75), wit); poten(d, [(-.7, -1.0, 0), (.7, -1.0, math.pi), (-.75, 1.3, math.pi), (.75, 1.3, 0)], w, 1.0, .27, .5, wit, '#e8b0a0'); d.B((0, 2.3, z - .2), (.18, .3, .18), '#e8b0a0'); d.M = T((0, -1.75, z + .55)) @ R(-22, 'Z') @ Mx.Scale(.92, 4); kophamster(d, dicht)
    return d
def koala(f, w, dicht, kw):
    d = Dier(.27, k=80000); g, wit = '#8f939c', '#e9e6e2'
    if f is None:
        d.B((0, .3, 1.6), (1.5, 1.35, 1.6), g); d.B((0, 0, 2.5), (1.15, 1.0, 1.2), g); d.V((0, -1.1, 2.1), (.95, .9, 1.2), wit)
        for q in (-1, 1): d.S([(q * 1.0, 0, 1.0, 1.3), (q * 1.35, -.9, .75, 1.1), (q * 1.25, -1.5, .5)], .42, g); d.B((q * 1.25, -1.72, .55), (.36, .28, .46), '#6d7078'); d.S([(q * 1.05, -.1, 2.9, 1.2), (q * 1.35, -.8, 2.2), (q * .75, -1.4, 1.95)], .38, g); d.B((q * .62, -1.5, 1.95), (.32, .28, .28), '#6d7078')
        blad = mat('#5f8f4a', .5); d.D(tube([(.2, -1.75, 1.2), (.45, -1.8, 2.2), (.85, -1.8, 3.0)], .05, mat('#6b4a2c', .7)))
        for x, z, h in ((.35, 2.6, 60), (.75, 2.45, -25), (.6, 3.05, 40), (1.05, 3.1, -20)): o = ball((0, 0, 0), (.13, .05, .42), blad); o.matrix_world = T((x, -1.85, z)) @ R(h, 'Y') @ o.matrix_world; d.los.append(o)
        d.M = T((0, -.3, 4.25)) @ R(5 * kw, 'Y'); kopkoala(d, dicht)
    else:
        z = 2.0 + .06 * math.sin(2 * w); d.B((0, .7, z), (1.15, 1.55, 1.2), g); d.B((0, -.7, z), (1.0, 1.2, 1.05), g); d.V((0, -.6, z - .95), (.9, 1.8, .6), wit); d.V((0, 2.3, z - .2), (.8, .5, .7), wit); poten(d, [(-.68, -1.15, 0), (.68, -1.15, math.pi), (-.7, 1.45, math.pi), (.7, 1.45, 0)], w, 1.7, .42, .6, g, '#6d7078'); d.M = T((0, -1.95, z + .85)) @ R(-26, 'Z') @ Mx.Scale(.95, 4); kopkoala(d, dicht)
    return d
def chinchilla(f, w, dicht, kw):
    d = Dier(.3, k=95000); g, wit = '#8d95a8', '#f3f1ee'
    if f is None:
        d.B((0, .4, 1.6), (1.55, 1.5, 1.6), g); d.B((0, -.1, 2.3), (1.1, 1.0, 1.1), g); d.V((0, -1.2, 1.7), (1.0, 1.1, 1.35), wit)
        for q in (-1, 1): d.B((q * .75, -1.2, .2), (.32, .72, .2), '#d9b8b4'); d.S([(q * .75, -.8, 2.3), (q * .55, -1.35, 2.0), (q * .3, -1.5, 2.1)], .19, g)
        d.S([(1.0, 1.0, .8, .8), (2.0, 1.0, .9, 1.1), (2.7 + .1 * kw, .9, 1.7, 1.35), (2.7 + .3 * kw, .8, 2.7, 1.1)], .4, '#6d7487'); d.M = T((0, -.35, 3.75)); kopchinchilla(d, dicht)
    else:
        h = .35 * abs(math.sin(w)); z = 1.75 + h; d.B((0, .8, z), (1.2, 1.5, 1.35), g); d.B((0, -.5, z), (1.0, 1.15, 1.1), g); d.V((0, 0, z - 1.15), (1.0, 2.1, .7), wit); poten(d, [(-.6, -.9, 0), (.6, -.9, .5), (-.75, 1.3, math.pi), (.75, 1.3, math.pi + .4)], w, 1.2, .24, .6, g, '#d9b8b4'); d.S([(0, 2.1, z - .2, .8), (0, 2.9, z + .2, 1.1), (0, 3.4, z + 1.1, 1.35), (0, 3.2, z + 2.1, 1.1)], .38, '#6d7487'); d.M = T((0, -1.55, z + .75)) @ R(-22, 'Z') @ Mx.Scale(.92, 4); kopchinchilla(d, dicht)
    return d
def schildpad(f, w, dicht, kw):
    d = Dier(0); g = '#8aa84e'; z = 1.42 + (0 if w is None else .05 * math.sin(2 * w)); d.B((0, .2, z), (1.75, 2.05, .62), '#cdb878'); kruip = 0 if w is None else .1 * math.sin(2 * w)
    poten(d, [(-1.45, -1.2, 0), (1.45, -1.2, math.pi), (-1.4, 1.6, math.pi), (1.4, 1.6, 0)], w, 1.3, .46, .45, g, '#77934a'); d.S([(0, 2.1, z - .1), (0, 2.7, z - .35, .4)], .24, g); d.S([(0, -1.4, z + .1, 1.1), (0, -2.0 - kruip, z + .45), (0, -2.35 - kruip, z + 1.0, .95)], .45, g); schild(d, .2, z + .28)
    d.M = T((0, -2.6 - kruip, z + 1.35 + .1 * kw)) @ R(0 if f is None else -24, 'Z') @ Mx.Scale(1.15, 4); kopschildpad(d, dicht); return d
def papegaai(f, w, dicht, kw):
    d = Dier(.3, 1.9, 60000, .72); r, bl, ge = '#d6202a', '#1f5fc0', '#f2b81e'; poot = mat('#6e6660', .6)
    if f is None:
        d.B((0, .1, 2.6), (1.05, .98, 1.6), r); d.B((0, -.05, 3.7), (.8, .82, .9), r)
        for q in (-1, 1): d.B((q * .98, .35, 2.75), (.38, .8, 1.5), r); d.V((q * 1.2, .4, 2.55), (.6, 1.0, .42), ge); d.V((q * 1.2, .5, 1.6), (.7, 1.1, .75), bl); d.S([(q * .85, .7, 1.7), (q * .5, 1.2, .9, .8), (q * .3, 1.5, .3, .5)], .3, bl); d.D(tube([(q * .4, -.1, 1.2), (q * .42, -.2, .3)], .12, poot)); [d.D(tube([(q * .42, -.2, .25), (q * .42 + x, -.55, .14), (q * .42 + x * 1.5, -.85, .08)], .09, poot)) for x in (-.2, 0, .2)]
        d.S([(0, .9, 1.6), (0, 1.6, .9, .9), (.2 * kw, 2.3, .35, .6)], .34, r); d.M = T((0, -.15, 4.75)) @ R(8 * kw, 'Y'); koppapegaai(d, dicht)
    else:
        z = 3.6 - .25 * math.sin(w); h = 38 * math.sin(w) + 14; d.B((0, 0, z), (.9, 1.5, .85), r); d.B((0, -1.0, z + .3), (.78, .85, .78), r); d.S([(0, 1.2, z, 1.1), (0, 2.4, z - .3, .8), (0, 3.9, z - .5, .35)], .42, r); d.V((0, 3.3, z - .45), (.6, .9, .5), bl)
        for q in (-1, 1):
            d.M = T((q * .6, -.1, z + .45)) @ R(-h * q, 'Y') @ R(8 * q, 'Z')
            for x, y, a, c in ((.8, 0, .95, r), (1.6, .3, .9, r), (2.3, .75, .85, bl)): d.B((q * x, y, 0), (a, .85, .14), c)
            for j in range(5): d.B((q * (.7 + .5 * j), 1.0 + .12 * j, -.03), (.3, .95, .07), ge if j < 2 else bl)
            d.M = Mx.Identity(4); d.D(tube([(q * .3, .6, z - .7), (q * .3, 1.1, z - .85)], .1, poot))
        d.M = T((0, -1.75, z + .75)) @ R(-18, 'Z'); koppapegaai(d, dicht)
    return d
DIEREN = dict(hond=(hond, 1.05, .92), hamster=(hamster, .8, .72), schildpad=(schildpad, .92, .86), koala=(koala, 1.02, .98), chinchilla=(chinchilla, .84, .8), papegaai=(papegaai, 1., .84))
def plaat(naam, f, loop):
    clear(); bouw, k1, k2 = DIEREN[naam]; w = f / 8 * 2 * math.pi if loop else None; d = bouw(f if loop else None, w, not loop and f == 2, 1 if not loop and f == 1 else 0)
    if loop: d.klaar(R(76, 'Z') @ Mx.Scale(k2, 4)); studio(330, 250, -4.9, 4.9, -.35, 7.07, f'katloop-{naam}-{f}')
    else: d.klaar(T((2, 0, 0)) @ R({'schildpad': 32, 'papegaai': 24}.get(naam, 10), 'Z') @ Mx.Scale(k1, 4)); studio(300, 360, -1.6, 7.4, -.6, 10.2, f'kat-{naam}-{f}')
J = {**{f'kat-{k}-{f}': (k, f, 0) for k in DIEREN for f in range(3)}, **{f'katloop-{k}-{f}': (k, f, 1) for k in DIEREN for f in range(8)}}
if __name__ == '__main__':
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else J):
        if not os.path.exists(f'{OUT}/{n}.png'): plaat(*J[n])
