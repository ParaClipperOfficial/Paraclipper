# Maakt van een winkelzaal een echte 3D-ruimte voor de telefoon: alle vormen uit rooms.py samen, met het licht ingebakken in één beeld (zo hoeft de telefoon niets uit te rekenen).
# Gebruik: python3 drie.py <uitmap> <stijl> <diepte> <fase> [maat van het beeld]   Geeft kamer.webp en kamer.json (punten, uv en vlakken). Daarna driepak.py
import sys, os, json, math, base64
UIT, KEY, ZF, FASE_ = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]); MAAT = int(sys.argv[5]) if len(sys.argv) > 5 else 4096; sys.argv = ['rooms.py', UIT]
import numpy as np, bpy, rooms as R
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd
from PIL import Image
R.reset(); R.FASE = FASE_; R.GELIJK = 1; R.render = lambda *a, **k: None; R.sc = bpy.context.scene; s = R.S[KEY]; w = s['w'] or R.PAINT['groen']; R.zaal(KEY, ZF, w)
box, surf, area = R.box, R.surf, R.area; W, CE, FL, KB, KT, TOP, DECK, C, B = R.W, R.CE, R.FL, R.KB, R.KT, R.TOP, R.DECK, R.C, R.B; zb = ZF * R.K; U = R.U; houtx, houtz = surf('wood', s['wood'], None, 'xz'), surf('wood', s['wood'], None, 'yz'); muur = R.wallmat(s, w, 'xz'); lijst = surf('gold', '#c9a050')
# de muur achter je, die je in het gewone spel nooit ziet: lambrisering, een grote spiegel en een lamplijst
box(-W - 2, W + 2, CE, FL, -.2, 0, muur, 0); box(-W, W, KB + 2, FL, 0, .04, houtx, 0); box(-W, W, KB, KB + 2.4, 0, .1, houtx, .01); box(-W, W, FL - 5, FL, 0, .08, houtx, .01); [box(x, x + 26, KB + 7, FL - 9, .03, .07, houtx, .02) for x in (-72, -43, -14, 15, 44)]
box(-24, 24, -44, -2, 0, .05, lijst, .02); box(-22, 22, -42, -4, .04, .06, surf('cloth', '#2c4a5a'), 0); box(-W, W, CE, CE + 4, 0, .08, houtx, .01)
# dichte hoeken: de kasten sluiten aan op de eindmuur en op de muur ervoor, en de muur achter je loopt door tot in de zijmuren
za, ze, NVAK = R.VAK
for sd in (-1, 1):
    a, b = sorted((sd * (W - 1), sd * (W + 14))); box(a, b, KT - 4, KB + 3, ze - .05, zb + .25, houtx, 0); box(a, b, KT - 4, KB + 3, za - .08, za + .02, houtx, 0); a, b = sorted((sd * (W - 1.2), sd * (W + 3))); box(a, b, KB + 1, FL + 1, -.1, .16, houtz, 0); box(a, b, KB + 1, FL + 1, zb - .09, zb + .1, houtz, 0)
# de houten balie voor de kassa, aan het begin van de glazen toonbank
box(-B - 1, -C + 1, TOP + 1, FL, .14, 1.0, houtz, .01); box(-B - 2.5, -C + 2.5, TOP - 1.4, TOP + 1, .08, 1.06, houtz, .012); [box(-C + .6, -C + 1.5, TOP + 6, FL - 7, a, a + .36, houtz, .015) for a in (.18, .6)]
# deurstijlen
for a in (-24.6, -1, 23.2): box(a, a + 1.6, -17, FL, zb + .04, zb + .1, surf('steel', '#4a4038'), 0)
box(-25, 25, -17, -15.4, zb + .04, zb + .1, surf('steel', '#4a4038'), 0); area(0, 10, .4, 2.4, 1.6, 26, (1, .95, .88), (0, 10, 3)); area(0, 0, zb + 1.6, 3, 2.4, 60, (1, .97, .92), (0, 30, zb)); area(0, -20, 1.6, 2, 1, 30, R.warm(s['warm']), (0, 0, 0))
R.flush(); vl = bpy.context.view_layer
for m in bpy.data.materials:  # metaal wordt mat, anders is het zonder spiegelingen zwart; glas gaat eruit
    b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
    if b and not b.inputs['Metallic'].is_linked: b.inputs['Metallic'].default_value = 0
for o in list(bpy.data.objects):
    if o.type in ('MESH', 'CURVE') and o.data.materials and any(k[0] in ('glass', 'mirror') and v == o.data.materials[0] for k, v in R.MATS.items()): bpy.data.objects.remove(o); continue
    for m in o.modifiers: m.segments = 1
dg = bpy.context.evaluated_depsgraph_get(); V, F, M, SM, mats = [], [], [], [], []; n = 0
for o in list(bpy.data.objects):
    if o.type not in ('MESH', 'CURVE'): continue
    if o.type == 'CURVE': o.data.bevel_resolution = 1; o.data.resolution_u = 2
dg.update()
for o in list(bpy.data.objects):
    if o.type not in ('MESH', 'CURVE'): continue
    e = o.evaluated_get(dg); me = e.to_mesh(); mt = o.data.materials[0]; k = mats.index(mt) if mt in mats else (mats.append(mt), len(mats) - 1)[1]; V += [tuple(o.matrix_world @ v.co) for v in me.vertices]
    for p in me.polygons: F.append([i + n for i in p.vertices]); M.append(k); SM.append(p.use_smooth)
    n = len(V); e.to_mesh_clear(); bpy.data.objects.remove(o)
print(len(V), 'punten', len(F), 'vlakken', len(mats), 'materialen')
# alleen wat je vanuit de zaal kunt zien blijft over
va = np.array(V); bvh = BVHTree.FromPolygons(V, F); kijk = [Vector((x, y, z)) for y in np.linspace(.35, zb - .3, 9) for x in (-1., 0, 1., 1.9) for z in (-1.2, -.2, .9)]; hou = []
for i, f in enumerate(F):
    p = va[f]; c = p.mean(0); nr = np.cross(p[1] - p[0], p[2] - p[0]); nr = nr / (np.linalg.norm(nr) + 1e-12); gr = np.ptp(p, 0).max(); pts = [c] if gr < .25 else [c] + [c + (q - c) * a for q in p for a in (.96, .5)]; ok = False
    if gr > .8 and len(p) == 4:  # grote vlakken fijner aftasten, ook vlak langs de rand: anders valt een muur weg die je maar door een kier ziet
        us = [.004, .02, .1, .3, .5, .7, .9, .98, .996]; pts += [(p[0] * (1 - u) + p[1] * u) * (1 - v) + (p[3] * (1 - u) + p[2] * u) * v for u in us for v in us]
    for q in pts:
        q = Vector(q)
        for k in sorted(kijk, key=lambda a: (a - q).length_squared)[:14] + kijk[::7]:
            d = q - k; L = d.length; h = bvh.ray_cast(k, d / L, L + .01)
            if h[2] == i or h[3] is not None and abs(h[3] - L) < 2e-3: ok = True; break
        if ok: break
    if ok: hou.append(i)
print(len(hou), 'zichtbaar'); F = [F[i] for i in hou]; me = bpy.data.meshes.new('kamer'); me.from_pydata(V, [], F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', [M[i] for i in hou]); me.polygons.foreach_set('use_smooth', [SM[i] for i in hou]); ob = bpy.data.objects.new('kamer', me); R.sc.collection.objects.link(ob); vl.objects.active = ob; ob.select_set(True); me.uv_layers.new(name='u')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0006, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
sc = R.sc; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.max_bounces = 5; c.diffuse_bounces = 4; c.sample_clamp_indirect = 3; c.use_adaptive_sampling = False
def bak(naam, maat, spp, filt, type='DIFFUSE'):
    im = bpy.data.images.new(naam, maat, maat, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.generated_color = (0, 0, 0, 0)
    for m in mats: q = m.node_tree.nodes.new('ShaderNodeTexImage'); q.image = im; m.node_tree.nodes.active = q; [setattr(x, 'select', x == q) for x in m.node_tree.nodes]
    c.samples = spp; b = dict(type=type, margin=max(2, maat // 512), use_clear=False)
    if filt: b['pass_filter'] = filt
    bpy.ops.object.bake(**b); a = np.empty(maat * maat * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(maat, maat, 4)
kl = bak('kleur', MAAT, 4, {'COLOR'}); print('kleur', flush=True); li = bak('licht', MAAT // 2, int(os.environ.get('SPP', 160)), {'DIRECT', 'INDIRECT'}); print('licht', flush=True); gl = bak('gloed', MAAT // 2, 1, None, 'EMIT')
dek = (li[..., 3:] > .01).astype(np.float32); L = np.stack([nd.gaussian_filter(li[..., i] * dek[..., 0], 1.4) for i in range(3)], -1) / np.maximum(nd.gaussian_filter(dek[..., 0], 1.4), 1e-3)[..., None]; L = np.maximum(L, .07)  # nergens pikzwart
op = lambda a: a.repeat(2, 0).repeat(2, 1); Lg = np.stack([nd.zoom(L[..., i], 2, order=1) for i in range(3)], -1); uit = kl[..., :3] * Lg + np.minimum(op(gl[..., :3]), 6)
im = bpy.data.images.new('uit', MAAT, MAAT, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Linear Rec.709'; px = np.ones((MAAT, MAAT, 4), np.float32); px[..., :3] = uit; im.pixels.foreach_set(px.ravel()); im.update()
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .75; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'; os.makedirs(UIT, exist_ok=True); im.save_render(f'{UIT}/kamer.png', scene=sc)
Image.open(f'{UIT}/kamer.png').convert('RGB').save(f'{UIT}/kamer.webp', quality=82, method=6)
# punten splitsen op uv; x rechts, y omhoog, z naar de kijker toe (three.js)
me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); tr = np.array([t.loops[:] for t in me.loop_triangles]); co = np.array([v.co[:] for v in me.vertices])
al = np.concatenate([co[vi], uv], 1).round(4); q, inv = np.unique(al, axis=0, return_inverse=True); inv = inv.ravel(); P = np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); lo, hi = P.min(0), P.max(0); pq = ((P - lo) / (hi - lo) * 65535).round().astype('<u2'); uq = (np.clip(q[:, 3:], 0, 1) * 65535).round().astype('<u2'); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
json.dump(dict(lo=lo.tolist(), hi=hi.tolist(), p=b64(pq), u=b64(uq), i=b64(inv[tr].astype('<u4' if len(q) > 65535 else '<u2')), n=len(q), zf=ZF, zb=zb, za=za, ze=ze, nv=NVAK, vloer=-FL * U), open(f'{UIT}/kamer.json', 'w')); print(len(q), 'punten', len(tr), 'driehoeken', round(os.path.getsize(f'{UIT}/kamer.webp') / 1e6, 2), 'MB')
