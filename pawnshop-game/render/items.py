# Maakt van de vormen van masks.js echte 3D-voorwerpen (bolling, materiaal, licht) en rendert ze met Blender Cycles.
# Gebruik: python3 items.py <maskermap> <uitmap> [ids]
# SCHUIN=<json uit schuin.py> maakt van groot spul een massief stuk dat schuin naar het gangpad staat (de showvloer in de zaal)
import sys, os, json, colorsys, math, zlib, numpy as np, bpy
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = sys.argv[1:3]; ids = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.json'))
N, G, SIZE, SPP = 384, 260, int(os.environ.get('SIZE', 288)), 20
Image.MAX_IMAGE_PIXELS = None
METAL = {'sieraad', 'horloge', 'munt', 'antiek', 'wapen', 'artefact', 'legende', 'muziek', 'kunst', 'gereed', 'vlieg', 'spul', 'elektro', 'bagage', 'opgraving', 'speel', 'sport', 'film', 'mode', 'drank', 'ruimte', 'boek', 'stad', 'wonder', 'zee'}
GOLDCAT = {'sieraad', 'horloge', 'munt', 'antiek', 'wapen', 'artefact', 'legende', 'muziek', 'kunst', 'opgraving', 'sport', 'film', 'mode', 'drank', 'ruimte', 'boek', 'stad', 'wonder', 'zee'}
LEATHER = {'horloge', 'sieraad', 'bagage', 'vlieg', 'mode', 'boek'}; CLOTH = {'shirt', 'sok', 'teddy', 'trouwjurk', 'pophandschoen', 'mascotte', 'zwemvest', 'jack', 'nekkussen', 'gordel', 'parachute', 'pet', 'bandje', 'mo_sjaal', 'mo_kimono', 'mo_keizer', 'mo_showpak', 'mo_tiarabruid', 'st_fiets', 'fi_vampier', 'fi_jurk', 'fi_hoed', 'fi_mummie', 'fi_pruik', 'sp_beer1903', 'sp_aapje', 'ru_pak', 'ru_vlag', 'ru_parachute', 'ru_embleem', 'x_istanbul2', 'x_londen2', 'x_lasvegas1'}
FLAT = {'affiche', 'contract', 'honkbal', 'postzegel', 'vkaart', 'graffiti', 'booster', 'lp', 'kaart', 'spuugzakje', 'labelvlucht', 'mozaiek', 'shirt', 'reisgids', 'fi_poster', 'fi_kaartje', 'fi_schrijf', 'bo_ansicht', 'bo_toneel', 'ru_kaart', 'x_cairo1', 'r_mozaiek', 'wo_kaart'}
PEOPLE = {'kabouter', 'poes', 'teddy', 'mascotte', 'e_buste', 'sp_pop', 'sp_matroes', 'x_haven3', 'fi_pruik', 'x_tokio1', 'e_shabti'}
STONE = {'runensteen', 'steenbijl', 'pijlpunt', 'meteoriet', 'maansteen', 'kleitablet', 'potscherf', 'romlamp', 'ammoniet', 'trilobiet', 'marmerhand', 'dinoschedel', 'tand', 'haaientand', 'kleipijp', 'canope', 'koningszwaard', 'j_fluit', 'r_dobbel', 'fo_schelp', 'fo_blad', 'fo_hout', 'fo_vis', 'fo_poep', 'fo_ei', 'fo_vogel', 'fo_skelet', 'fo_zeemonster', 'x_berlijn1', 'x_athene3', 'x_athene1', 'ru_marsrots', 'fi_ster', 'fi_beeldje'}
# uitzonderingen per voorwerp: geen goud, bruin als koper, leer of gekleurd glas; WARM = crèmekleur is papier of been en geen staal
NOGOLD = {'fi_popcorn', 'mo_klomp', 'x_cairo1', 'x_sydney1', 'wo_kaart', 'x_venetie1', 'bo_ansicht', 'bo_strip', 'bo_spoor', 'bo_atlas', 'fi_lantaarn', 'fi_hoverboard', 'mo_plateau', 'st_rolschaats', 'st_racehelm', 'wo_zon', 'wo_feniks', 'x_rio1', 'ru_ijs', 'fi_poster', 'x_istanbul1', 'fi_ufo'}
COPPER = {'dr_samovar', 'st_medaille', 'x_mumbai1', 'fi_schild', 'r_spiegel', 'r_gladius', 'x_parijs1'}
HIDE = {'st_voetbal', 'fi_zweep', 'st_honkbal'}; GLASS = {'dr_whisky', 'x_istanbul1', 'fo_mug'}
WARM = ('sp_', 'st_', 'fi_', 'mo_', 'dr_', 'ru_', 'bo_', 'fo_', 'x_', 'wo_', 'e_', 'ro_', 'ju_', 'n_')
# de laatste vierhonderd (items7.js)
CLOTH |= set('n_borstel n_hangmat n_parasol n_macrame n_clown n_zwembroek n_marionet n_poezen n_pantoffels n_pet n_uniform n_supercape n_wolfpak n_sokophouders n_droomjurk n_laarsgoud x_haven4 x_parijs4 x_rio5 x_cairo6 x_mumbai4 n_schermen n_maanlaars x_venetie6 n_popuil n_vlinderdas n_waterkruik'.split())
FLAT |= set('n_naaldwerk n_boardingpas n_koptelefoontje n_handtekening n_dagvlucht n_viool2 n_grondwet n_stamboek n_wereldkrant n_atlaszee n_partituur n_hofkroniek x_parijs5 x_lasvegas4 x_tokio4 n_poezie n_globeboek n_vogelgids n_detective n_maanboek n_sterrenlamp n_onderzetters n_rallyhandschoen n_kleifiguur n_vakantieboek'.split())
PEOPLE |= set('n_kermis n_automaton n_smokkel n_marionet n_popuil n_schaakturk n_modelspoorbrug n_eerstepop n_oerbeeld n_paard x_lasvegas6 n_aapraket n_kleifiguur'.split())
STONE |= set('n_loodje n_wervel n_vuist n_mozaiekbeest n_paaskop n_calen n_oerbeeld n_paard n_nepsteen ju_masker vz_amfoor n_vuursteen n_zeeegel n_slakhuis n_krabfossiel n_dinospoor n_vleugel n_trexhart n_sabeltand n_komeet x_parijs6 x_athene5 x_athene6 n_curling n_baard vi_speelstuk n_kaviaar n_kubist n_eerstepop wo_poort'.split())
NOGOLD |= set('n_badeend n_dienblad n_popcorn n_kermis n_polaroid n_faxen n_maracas n_diaproj n_hologram n_macrame n_houtmasker n_ijsvogel n_strooien n_drone n_didgfles n_zwembroek n_pinda n_gitaarbrand n_springtouw n_blokken n_kleifiguur n_poppenkast n_grijper n_fluit n_springschans n_smeerolie n_supercape n_boterham n_piratenkist n_sokophouders n_pet n_vlinderdas n_wafelijzer n_onderzetters n_ijsemmer n_kaasstolp n_kruidenrek n_vakantieboek n_poezie n_barnsteenhagedis n_seinlamp n_schietstoel n_stuurknuppel n_tafelzaag n_plamuur n_rolmops n_werpster n_waaier n_stoomboot n_poppenhuiswinkel n_waterpistool x_newyork4 x_newyork5 x_tokio4 x_tokio6 x_rio4 x_rio5 x_rio6 x_mumbai6 x_parijs5 x_sydney6 x_lasvegas6 x_berlijn6 wo_bliksem wo_appel wo_schild n_viool2 n_koptelefoontje n_modelspoorbrug n_oscar2 n_blaaslamp n_eierwekker n_schilder n_naaidoos n_alienei n_reuzenvoet n_wolfpak n_hoogmuiter'.split())
COPPER |= set('n_stijgbeugel n_bidet n_blaaslamp n_stoommachine n_kookboek x_istanbul6 vz_oricha n_raketmotor n_maanwagen n_naakt x_haven6'.split())
HIDE |= set('n_paardrij n_masker n_toverhoed x_athene4 n_racewagenstuur x_mumbai4'.split()); GLASS |= {'n_cognac', 'n_barnsteenhagedis'}
NOGOLD |= {'x_athene4', 'n_geel'}; HIDE |= {'x_sydney4'}; CLEAR = {'n_cognac', 'n_flessenschip'}  # helder glas, geen staal
# de vondsten van items8.js
STONE |= set('gs_bal gs_vuur gs_kalender gs_kompas gm_kalender gm_vleermuis gr_venus gr_lampje gs_schaaltje gm_mais gm_vaas gj_urn gj_ratel gv_drakenei gm_bal ge_sfinx'.split()); FLAT |= {'gr_dolfijn', 'gm_boek', 'gz_kaart'}; PEOPLE |= {'gj_slinger'}
NOGOLD |= set('gs_gewei gs_hond gr_olifant gm_inkt gv_schaats gs_barnsteen gs_vuur gm_mais gj_ratel gm_vaas gj_papegaai gr_lampje gs_schaaltje gj_urn gm_boek gj_kano gj_kompas gj_pijl ge_sfinx gj_schild'.split()); COPPER |= {'gz_helm', 'gj_toren'}; HIDE |= {'gj_kompas', 'gm_bal'}; CLEAR |= {'gs_kristal', 'gm_schedel'}
WARM += tuple('gr_ gv_schaats gs_gewei gs_hond gs_schaaltje gs_kroonherder gs_dolk gj_ gm_ ge_ gz_'.split())
# de containervondsten van items9.js
STONE |= {'co_moai', 'co_boeddha', 'co_ijsbeer'}; CLOTH |= {'co_koffie', 'co_vlieger', 'co_tapijt', 'co_duik'}; PEOPLE |= {'co_voetbal'}; COPPER |= {'co_espresso', 'co_gong', 'co_bel', 'co_duik'}; WARM += ('co_',)
NOGOLD |= set('co_vlieger co_sinaas co_giraf co_koi co_slang co_pauw co_koffie co_fris co_tiki co_schild co_leeuw co_mate co_scherm'.split())
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def rgb(h):
    h = h.lstrip('#'); h = ''.join(x * 2 for x in h) if len(h) == 3 else h[:6]; return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def noise(rng, sy, sx):
    a = nd.gaussian_filter(rng.standard_normal((N, N)), (sy, sx), mode='wrap'); return a / (a.std() + 1e-9)
def grain(m, rng):
    ys, xs = np.nonzero(m > .5)
    if len(ys) < 30: return np.zeros((N, N))
    ev, v = np.linalg.eigh(np.cov(np.stack([xs, ys]))); ang = math.degrees(math.atan2(v[1, 1], v[0, 1]))
    if ev[1] / (ev[0] + 1e-6) < 1.6: ang = 0
    a = noise(rng, 1.2, 60) * .55 + noise(rng, 5, 90) * .6; b = nd.rotate(np.tile(a, (2, 2)), -ang, reshape=False, order=1, mode='wrap'); s = N // 2; return b[s:s + N, s:s + N]
def build(id):
    meta = json.load(open(f'{SRC}/{id}.json')); im = np.asarray(Image.open(f'{SRC}/{id}.png').convert('L'), np.float32) / 255; cat = meta['cat']; rng = np.random.default_rng(zlib.crc32(id.encode()))
    H = np.zeros((N, N)); C = np.zeros((N, N, 3)); M = np.zeros((N, N)); Ro = np.full((N, N), .5); Co = np.zeros((N, N)); A = np.zeros((N, N)); B = np.zeros((N, N)); prev = []
    painting = cat == 'schilderij'; flat = id in FLAT or cat == 'kaart'; soft = id in CLOTH; stone = id in STONE
    for i, s in enumerate(meta['cols']):
        a = im[i * N:(i + 1) * N]; m = a > .5; area = m.sum()
        if area < 6: continue
        h8 = s['c'].lstrip('#'); alpha = int(h8[6:8], 16) / 255 if len(h8) == 8 else 1
        c = rgb(s['c']); h, sa, v = colorsys.rgb_to_hsv(*c); cover = (A[m] > .5).mean(); d = nd.distance_transform_edt(m)
        # Een donkerder vlak dat langs de rand van dezelfde kleur loopt was getekende schaduw: het echte licht doet dat nu.
        shade = False
        if cover > .9 and not s['line'] and area > 250 and not painting and not flat:
            for c0, m0, a0 in reversed(prev):
                if (m & m0).sum() > .85 * area:
                    h0, s0, v0 = colorsys.rgb_to_hsv(*c0); dh = min(abs(h - h0), 1 - abs(h - h0)); edge = m & ~nd.binary_erosion(m, iterations=3); near = nd.binary_dilation(~m0, iterations=5)
                    if (dh < .07 or min(sa, s0) < .22) and abs(sa - s0) < .4 and v < v0 + .02 and v > v0 * .5 and (edge & near).sum() > .22 * edge.sum() and area > .1 * a0: shade = True
                    break
        if shade: continue
        white = h8[:6].lower() in ('fff', 'ffffff')
        if alpha < 1 and white: continue  # getekende glans
        if s['line'] and white and cover > .95 and not flat and not painting and s['w'] >= 3 and area < 900: continue
        prev.append((c, m, area)); hue = h * 360
        # materiaal
        metal, ro, coat, wood, bump, cc = 0., .42, .25, 0, .0, c.copy()
        gold = 36 <= hue <= 53 and sa > (.3 if cat in GOLDCAT else .45) and v > .55; brown = 8 <= hue <= 40 and sa > .38 and .28 < v <= .86 and not gold; steel = sa < .3 and .3 < v < .94 or cat in ('wapen', 'gereed', 'muziek') and sa < .2 and v > .3 and not white
        if id in NOGOLD and not (id == 'n_geel' and hue < 46): gold = False
        if id in CLEAR and v > .8: steel = False
        if id.startswith(WARM) and sa > .1 and not 190 < hue < 260: steel = False
        if cat == 'munt' and id not in ('wagenmunt', 'piaster', 'herdenk'): metal, ro, coat = 1, .33, 0; cc = c * .5 + (np.array([.92, .66, .28]) if gold else c) * .5
        elif stone: ro, coat, bump = .85, 0, 1.4; cc = c * .92
        elif soft: ro, coat, bump = .92, 0, .35
        elif gold and cat in GOLDCAT and not painting: metal, ro, coat = 1, .24, 0; cc = np.array([1., .74, .32]) * (.62 + .38 * v)
        elif gold and painting and i < 4: metal, ro, coat, bump = 1, .36, 0, .6; cc = np.array([.93, .67, .3]) * (.55 + .45 * v)
        elif brown and painting and i < 4: metal, ro, coat, bump = .8, .42, 0, .6; cc = c * .9
        elif brown and id in COPPER: metal, ro, coat = 1, .3, 0; cc = c * .35 + np.array([.93, .5, .27]) * (.35 + .5 * v)
        elif brown and id in HIDE: ro, coat, bump = .55, .1, .6; cc = c * .85
        elif (brown or 8 <= hue <= 40) and id in GLASS and sa > .5: ro, coat = .05, 1; cc = c * .95
        elif steel and cat in METAL and not flat and id not in PEOPLE: metal, ro, coat = 1, .27, 0; cc = np.full(3, .35 + .6 * v) * np.array([.98, 1, 1.03]) * .92
        elif brown and cat in LEATHER: ro, coat, bump = .55, .1, .5; cc = c * .85
        elif brown and not flat and not painting and id not in PEOPLE: ro, coat, wood = .38, .35, 1; cc = c * np.array([.95, .9, .82])
        elif v < .34: ro, coat = .34, .3; cc = c * .42 + .012
        elif cat in ('sieraad', 'legende') and sa > .4: ro, coat = .06, 1; cc = c * .9
        elif white or v > .94 and sa < .12: ro, coat = .3, .4; cc = np.array([.9, .89, .86])
        if not metal and not white: g = cc.mean(); cc = g + (cc - g) * 1.06; cc = np.clip(cc * .93, 0, 1)
        # bolling
        top = d.max(); base = cover < .8; k = N / 384
        if painting: hh = np.minimum(d, 7) * 1.1 if i < 3 else np.zeros_like(d)
        elif flat: hh = np.minimum(d, 3) * .8 if i == 0 else np.minimum(d, 1.5) * .25
        else:
            r = min(top, (30 if base else 11) * k); r = max(r, 1); q = np.clip(d / r, 0, 1); hh = r * np.sqrt(np.clip(1 - (1 - q) ** 2, 0, 1)) * (.95 if base else .6)
            s_ = 7 if base else 2.5; w_ = nd.gaussian_filter(m.astype(float), s_); sm = nd.gaussian_filter(hh, s_) / np.maximum(w_, .05); f_ = np.clip(d / (r * .9), 0, 1); hh = hh * (1 - f_) + sm * f_
        und = H[m]; lvl = np.median(und[und > 0]) if (und > 0).any() else 0
        if painting and i >= 3: new = np.full_like(H, 3.)
        elif painting: new = (12 if i == 0 else 16 if i == 1 else 6) + hh if i < 3 else H
        elif cover > .8 or flat: new = nd.gaussian_filter(H, 3) * .3 + H * .7 + hh + .8
        else: new = np.maximum(lvl * .55 + hh, H + 1)
        H = np.where(m, new, H); e = np.clip(a * alpha, 0, 1)[..., None]
        tex = np.zeros((N, N))
        if wood: tex = grain(m, rng); cm = np.clip(cc * (1 + .17 * tex[..., None]), 0, 1); B = np.where(m, tex * .3, B)
        else:
            sp = noise(rng, 14, 14) * .025 + (noise(rng, .7, .7) * .05 if bump else 0); cm = np.clip(cc * (1 + sp[..., None]), 0, 1)
            fine = noise(rng, 1.1, 1.1) * bump
            if painting and i >= 3: fine = grain(m, rng) * .9; cm = np.clip(cc * (1 + .07 * fine[..., None]), 0, 1); ro = .5
            B = np.where(m, fine, B)
        C = C * (1 - e) + cm * e; M = M * (1 - e[..., 0]) + metal * e[..., 0]; Ro = Ro * (1 - e[..., 0]) + ro * e[..., 0]; Co = Co * (1 - e[..., 0]) + coat * e[..., 0]; A = np.maximum(A, a)
    if metal_any(M): Ro = np.clip(Ro + noise(rng, 9, 9) * .03 * M, .04, 1)
    return H, C, M, Ro, Co, A, B
metal_any = lambda M: M.max() > .5

sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .55; sc.render.use_persistent_data = False
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'PERSP'; cam.data.lens = 85; cam.data.sensor_width = 36; cam.location = (0, -.12, 4.72 / 2); cam.rotation_euler = (.0508, 0, 0)
def light(loc, size, e, col=(1, 1, 1), sy=None):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (-__import__('mathutils').Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
light((-1.3, 1.5, 1.5), .9, 38, (1, .96, .9)); light((1.7, .5, .9), .5, 13, (.86, .93, 1), 1.6); light((0, -1.7, .8), 1.4, 6, (1, .9, .8))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB'); mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Y'], mp.inputs[0]); nt.links.new(mp.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .75
cr = ramp.color_ramp; cr.elements[0].color = (.05, .04, .035, 1); cr.elements[1].color = (.62, .66, .72, 1)
for p, c in ((.44, (.16, .13, .11)), (.52, (.4, .37, .34)), (.7, (.85, .85, .85)), (.78, (.25, .26, .3))): cr.elements.new(p).color = (*c, 1)
# het vlak dat de vorm aanneemt
u = np.linspace(-.5, .5, G); X, Y = np.meshgrid(u, -u); verts = np.stack([X.ravel(), Y.ravel(), np.zeros(G * G)], 1); q = np.arange((G - 1) * G).reshape(G - 1, G)[:, :-1].ravel(); faces = np.stack([q, q + G, q + G + 1, q + 1], 1)
me = bpy.data.meshes.new('m'); me.from_pydata(verts.tolist(), [], faces.tolist()); uv = me.uv_layers.new(); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); uv.data.foreach_set('uv', (verts[vi, :2] + .5).ravel()); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); ob = bpy.data.objects.new('m', me); sc.collection.objects.link(ob)
mat = bpy.data.materials.new('m'); mat.use_nodes = True; t = mat.node_tree; bs = t.nodes['Principled BSDF']; me.materials.append(mat)
def tex(name, non):
    im = bpy.data.images.new(name, N, N, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; n = t.nodes.new('ShaderNodeTexImage'); n.image = im; n.interpolation = 'Cubic'; return im, n
ic, nc = tex('c', 1); ip, np_ = tex('p', 1); ib, nb = tex('b', 1); sp = t.nodes.new('ShaderNodeSeparateColor'); sb = t.nodes.new('ShaderNodeSeparateColor'); bm = t.nodes.new('ShaderNodeBump'); bm.inputs['Distance'].default_value = .0016; bm.inputs['Strength'].default_value = .7
t.links.new(nc.outputs[0], bs.inputs['Base Color']); t.links.new(np_.outputs[0], sp.inputs[0]); t.links.new(sp.outputs[0], bs.inputs['Metallic']); t.links.new(sp.outputs[1], bs.inputs['Roughness']); t.links.new(sp.outputs[2], bs.inputs['Coat Weight']); t.links.new(nb.outputs[0], sb.inputs[0]); t.links.new(sb.outputs[0], bs.inputs['Alpha']); t.links.new(sb.outputs[1], bm.inputs['Height']); t.links.new(bm.outputs[0], bs.inputs['Normal']); bs.inputs['Coat Roughness'].default_value = .08
SCHUIN = json.load(open(os.environ['SCHUIN'])) if os.environ.get('SCHUIN') else {}
if SCHUIN:  # langs de rand van het bolle vlak loopt een zijwand naar achteren: zo krijgt een stuk echte dikte
    from skimage.measure import find_contours; import mathutils as ym
    mz = bpy.data.materials.new('zij'); mz.use_nodes = True; tz = mz.node_tree; bz = tz.nodes['Principled BSDF']; bz.inputs['Roughness'].default_value = .5
    def nz(im): n = tz.nodes.new('ShaderNodeTexImage'); n.image = im; return n
    c_, p_ = nz(ic), nz(ip); mu = tz.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; mu.inputs[7].default_value = (.7, .68, .66, 1); s1 = tz.nodes.new('ShaderNodeSeparateColor')
    tz.links.new(c_.outputs[0], mu.inputs[6]); tz.links.new(mu.outputs[2], bz.inputs['Base Color']); tz.links.new(p_.outputs[0], s1.inputs[0]); tz.links.new(s1.outputs[0], bz.inputs['Metallic'])
def zijwand(id, A):
    for o in [o for o in bpy.data.objects if o.name.startswith('zij')]: bpy.data.objects.remove(o)
    dik = SCHUIN[id]['dik']; V, F, UV = [], [], []; smal = nd.gaussian_filter(nd.maximum_filter(nd.distance_transform_edt(np.pad(A, 1) > .5), 13), 5) * 2.4 / N  # een punt loopt ook in de dikte spits toe
    veld = np.pad(nd.gaussian_filter(A, .8), 1); xy = lambda c: np.stack([(c[:, 1] - .5) / N - .5, .5 - (c[:, 0] - .5) / N], 1)
    for c in find_contours(veld, .55):
        if len(c) < 12: continue
        c = nd.gaussian_filter1d(c[:-1], 1.2, axis=0, mode='wrap')[::2]; n_ = np.stack(np.gradient(nd.gaussian_filter(veld, 2)), -1); r_ = n_[c[:, 0].astype(int), c[:, 1].astype(int)]; r_ = r_ / np.maximum(np.linalg.norm(r_, axis=1, keepdims=True), 1e-6)
        q, kl, k, b = xy(c), xy(c + r_ * 3), len(c), len(V); bin_ = xy(c + r_ * 2)
        ds = np.minimum(dik, smal[c[:, 0].astype(int), c[:, 1].astype(int)])
        for ring_, z in ((xy(c + r_ * 1.3), .012 + 0 * ds), (q, 0 * ds), (q, -ds * .92), (bin_, -ds)): V += [(*w_, z_) for w_, z_ in zip(ring_, z)]; UV += [tuple(w_ + .5) for w_ in kl]
        for a in (0, k, 2 * k): F += [(b + a + i, b + a + (i + 1) % k, b + a + k + (i + 1) % k, b + a + k + i) for i in range(k)]
    q = bpy.data.meshes.new('zij'); q.from_pydata(V, [], F); l_ = q.uv_layers.new(); vi_ = np.empty(len(q.loops), int); q.loops.foreach_get('vertex_index', vi_); l_.data.foreach_set('uv', np.array(UV)[vi_].ravel()); q.polygons.foreach_set('use_smooth', np.ones(len(q.polygons), bool)); q.materials.append(mz); o = bpy.data.objects.new('zij', q); sc.collection.objects.link(o)
    gier, val = math.radians(SCHUIN[id].get('gier', 27)), math.radians(13); M_ = ym.Matrix.Rotation(val, 4, 'X') @ ym.Matrix.Rotation(-gier, 4, 'Y') @ ym.Matrix.Translation((0, 0, dik / 2)); ob.matrix_world = M_; o.matrix_world = M_
    cam.location = (0, 0, 4.72 / 2 * 1.12); cam.rotation_euler = (0, 0, 0)
def put(im, a): b = np.ones((N, N, 4), np.float32); b[..., :3] = a[::-1]; im.pixels.foreach_set(b.ravel()); im.update()
os.makedirs(OUT, exist_ok=True)
for id in ids if __name__ == '__main__' else ():
    H, C, M, Ro, Co, A, B = build(id)
    if SCHUIN:
        H = H * SCHUIN[id].get('bol', 1)
        if SCHUIN[id].get('om'): H, C, M, Ro, Co, A, B = (a[:, ::-1].copy() for a in (H, C, M, Ro, Co, A, B))
        zijwand(id, A)
    inner = nd.distance_transform_edt(A > .5) > 1; near = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    H = np.where(A > .5, H, H[tuple(near)] * .0); C = C / np.maximum(A, .02)[..., None]; C = np.where((A > .6)[..., None], C, C[tuple(near)])
    Hs = nd.gaussian_filter(H, .9) / N; z = nd.map_coordinates(Hs, np.meshgrid(np.linspace(0, N - 1, G), np.linspace(0, N - 1, G), indexing='ij'), order=1); co = verts.copy(); co[:, 2] = z.ravel(); me.vertices.foreach_set('co', co.ravel()); me.update()
    put(ic, lin(np.clip(C, 0, 1))); put(ip, np.stack([M, Ro, Co], -1)); put(ib, np.stack([np.clip((A - .35) / .5, 0, 1), B * .5 + .5, A], -1))
    sc.render.filepath = f'{OUT}/{id}.png'; bpy.ops.render.render(write_still=True)
