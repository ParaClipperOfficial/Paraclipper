"""Maakt het app-icoon: de drie ballen van een pandjeshuis, met de aarde als onderste. Gebruik: python3 icoon.py <map met earth-blue-marble.jpg> uit.png [formaat] [samples]
Daarna maakt icoonpak.py er de bestanden voor Android en de Play Store van."""
import bpy, sys, math
D, UIT = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 1024; SMP = int(sys.argv[4]) if len(sys.argv) > 4 else 64; DRAAI = int(sys.argv[5]) if len(sys.argv) > 5 else 250
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def stof(naam, kleur, metaal=0, ruw=.3):
    m = bpy.data.materials.new(naam); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*kleur, 1); b.inputs['Metallic'].default_value = metaal; b.inputs['Roughness'].default_value = ruw; return m, b
goud, _ = stof('goud', (1, .56, .1), 1, .2)
aarde, b = stof('aarde', (1, 1, 1), 0, .6); t = aarde.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(D + '/earth-blue-marble.jpg')
h = aarde.node_tree.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1.35; h.inputs['Value'].default_value = 3; aarde.node_tree.links.new(t.outputs[0], h.inputs['Color']); aarde.node_tree.links.new(h.outputs[0], b.inputs['Base Color']); b.inputs['Coat Weight'].default_value = .15; b.inputs['Coat Roughness'].default_value = .25
def bol(x, z, r, m, y=0, draai=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=(x, y, z)); o = bpy.context.object; o.rotation_euler = (math.radians(18), 0, math.radians(draai)); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def buis(p, r=.12):
    c = bpy.data.curves.new('b', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; s = c.splines.new('BEZIER'); s.bezier_points.add(len(p) - 1)
    for q, v in zip(s.bezier_points, p): q.co = v; q.handle_left_type = q.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('b', c); c.materials.append(goud); sc.collection.objects.link(o)
bol(-1.4, .5, 1.05, goud); bol(1.4, .5, 1.05, goud); bol(0, -1.05, 1.45, aarde, -.6, DRAAI)
buis([(-1.4, 0, 1.45), (-1.15, 0, 2.05), (0, 0, 2.3), (1.15, 0, 2.05), (1.4, 0, 1.45)], .19); buis([(0, 0, 2.3), (0, -.1, .2)], .17)
for x, z in ((-1.4, 1.5), (1.4, 1.5), (0, .4)):
    bpy.ops.mesh.primitive_cylinder_add(radius=.36, depth=.22, location=(x, -.3 if x == 0 else 0, z)); bpy.ops.object.modifier_add(type='BEVEL'); bpy.context.object.modifiers[0].width = .06; bpy.context.object.modifiers[0].segments = 4; bpy.context.object.data.materials.append(goud); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_torus_add(major_radius=.32, minor_radius=.13, location=(0, 0, 2.72), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(goud)
def lamp(loc, e, g, k=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = g; l.color = k; o = bpy.data.objects.new('l', l); o.location = loc; sc.collection.objects.link(o); c = o.constraints.new('TRACK_TO'); c.target = doel; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
doel = bpy.data.objects.new('d', None); doel.location = (0, 0, .2); sc.collection.objects.link(doel)
lamp((-5, -6, 6), 900, 4, (1, .95, .85)); lamp((6, -5, 1), 350, 3, (.75, .8, 1)); lamp((0, 5, 6), 500, 3); lamp((0, -8, -3), 160, 5)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .42, .6, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
k = bpy.data.cameras.new('k'); k.lens = 85; ko = bpy.data.objects.new('k', k); ko.location = (0, -15.5, .35); ko.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(ko); sc.camera = ko
sc.render.engine = 'CYCLES'; sc.cycles.samples = SMP; sc.cycles.use_denoising = True; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = N; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = UIT; bpy.ops.render.render(write_still=True)
