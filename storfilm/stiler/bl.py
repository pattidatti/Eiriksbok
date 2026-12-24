"""Felles Blender-verktøy for stilfilmene: former, kamera, lys og rendring. Kjøres i Blender 4.5 (Cycles)."""
import bpy, bmesh, math, random, sys, os
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix, noise
S = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def hx(h): return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]
def ny(me, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0), sk=(1, 1, 1), glatt=True):
    o = bpy.data.objects.new('o', me); S.collection.objects.link(o); (me.materials.append(m) if m and not len(me.materials) else None); o.parent = far; o.location = sted; o.rotation_euler = rot; o.scale = sk
    if glatt and hasattr(me, 'polygons'): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def tom(far=None, sted=(0, 0, 0), rot=(0, 0, 0)): o = bpy.data.objects.new('t', None); S.collection.objects.link(o); o.parent = far; o.location = sted; o.rotation_euler = rot; return o
def mesh(v, f): me = bpy.data.meshes.new('g'); me.from_pydata([tuple(x) for x in v], [], f); me.update(); return me
KULE = {}
def ball(r, sted, m, far=None, sk=(1, 1, 1), rot=(0, 0, 0), n=32):
    k = (m.name, n)
    if k not in KULE: bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n * 2 // 3, radius=1); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); KULE[k] = me
    return ny(KULE[k], m, far, sted, rot, [r * x for x in sk])
def fas(o, b=.04, n=3): x = o.modifiers.new('fas', 'BEVEL'); x.width = b; x.segments = n; x.limit_method = 'ANGLE'; x.angle_limit = rad(35); return o
def kasse(s, sted, m, far=None, rot=(0, 0, 0), f=.05, n=3): x, y, z = (a / 2 for a in s); return fas(ny(mesh([(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), m, far, sted, rot, glatt=n > 1), min(f, min(s) * .45), n)
def dreid(p, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0), n=40, f=0., sk=(1, 1, 1)):
    v = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for r, z in p for i in range(n)]; q = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(p) - 1) for i in range(n)] + [tuple(reversed(range(n))), tuple(range((len(p) - 1) * n, len(p) * n))]
    me = mesh(v, q); o = ny(me, m, far, sted, rot, sk); me.set_sharp_from_angle(angle=rad(50)); return fas(o, f) if f else o
def stav(p, r, m, far=None, radier=None, lukket=False, glatt=True, n=4):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = n; c.use_fill_caps = True; s = c.splines.new('NURBS' if glatt else 'POLY'); s.points.add(len(p) - 1); s.use_cyclic_u = lukket
    if glatt: s.order_u = 3; s.use_endpoint_u = not lukket; s.resolution_u = 6
    s.use_smooth = True; o = bpy.data.objects.new('s', c); S.collection.objects.link(o); c.materials.append(m); o.parent = far; boy(o, p, radier); return o
def boy(o, p, radier=None):
    for i, (a, b) in enumerate(zip(o.data.splines[0].points, p)): a.co = (*b, 1); a.radius = radier[i] if radier else a.radius
def loft(snitt, m, far=None, **k):
    n = len(snitt[0]); v = [p for s in snitt for p in s]; f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(snitt) - 1) for i in range(n - 1)] + [tuple(range(n)), tuple(reversed(range((len(snitt) - 1) * n, len(snitt) * n)))]
    me = mesh(v, f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return ny(me, m, far, **k)
def flatelys(sted, mot, w, st, f='#ffffff', far=None):
    l = bpy.data.lights.new('l', 'AREA'); l.size = st; l.energy = w; l.color = hx(f); o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = sted; o.rotation_euler = (Vector(mot) - Vector(sted)).to_track_quat('-Z', 'Y').to_euler(); o.parent = far; return o
cd = bpy.data.cameras.new('k'); KAM = bpy.data.objects.new('k', cd); S.collection.objects.link(KAM); S.camera = KAM; cd.sensor_width = 36; cd.dof.use_dof = True; KAM.rotation_mode = 'QUATERNION'
def kamera(pos, mot, mm=45, fokus=None, f=2.8): KAM.location = pos; KAM.rotation_quaternion = (Vector(mot) - Vector(pos)).to_track_quat('-Z', 'Y'); cd.lens = mm; cd.dof.focus_distance = (Vector(fokus or mot) - Vector(pos)).length; cd.dof.aperture_fstop = f
kl = lambda x, a=0., b=1.: min(b, max(a, x))
def myk(a, b, x): x = kl((x - a) / (b - a)); return x * x * (3 - 2 * x)
def mix(a, b, u): return a + (b - a) * u if not isinstance(a, (tuple, list, Vector)) else tuple(mix(x, y, u) for x, y in zip(a, b))
def sprett(a, b, x): x = kl((x - a) / (b - a)); return 1 - (1 - x) ** 2 * cos(x * 7.5) if x < 1 else 1.
def skjul(o, ja):
    o.hide_render = ja
    for b in o.children: skjul(b, ja)
def oppsett(verden='#8fa6bd', styrke=.5, look='AgX - Medium High Contrast', prover=16):
    S.render.engine = 'CYCLES'; c = S.cycles; p = bpy.context.preferences.addons['cycles'].preferences; gpu = not os.environ.get('UTEN_GPU')
    if gpu:
        p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = d.type == 'OPTIX'
    c.device = 'GPU' if gpu else 'CPU'; c.samples = prover; c.use_denoising = True; c.denoiser = 'OPTIX' if gpu else 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transmission_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.use_light_tree = False
    S.render.use_persistent_data = True; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*hx(verden), 1); b.inputs[1].default_value = styrke; S.view_settings.view_transform = 'AgX'; S.view_settings.look = look
    for m in bpy.data.materials: m.cycles.emission_sampling = 'NONE'
def rendr(bilde, fps, slutt):
    """argumenter: <utmappe> <tider t1,t2 | alt | fra:til (bilder ved 24 b/s)> [bredde] [prøver] [i/n]"""
    import time; a = sys.argv[sys.argv.index('--') + 1:]; ut, valg, w = a[0], a[1], int(a[2]) if len(a) > 2 else 960; S.cycles.samples = int(a[3]) if len(a) > 3 else 16; i, n = map(int, (a[4] if len(a) > 4 else '0/1').split('/')); os.makedirs(ut, exist_ok=True)
    S.render.resolution_x = w; S.render.resolution_y = w * 9 // 16; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 96
    if ':' in valg: fra, til = map(int, valg.split(':')); L = [(k / fps, 'b%05d.jpg' % k) for k in sorted({j * fps // 24 for j in range(fra, til)})]
    else: L = [(k / fps, 'b%05d.jpg' % k) for k in range(math.ceil(slutt * fps))][i::n] if valg == 'alt' else [(float(x), 'p%06.2f.jpg' % float(x)) for x in valg.split(',')]
    t0 = time.time(); k = 0
    for t, navn in L:
        f = os.path.join(ut, navn)
        if valg == 'alt' and os.path.exists(f): continue
        bilde(t); S.render.filepath = f; bpy.ops.render.render(write_still=True); k += 1
        if k == 1: t1 = time.time()
    print('FERDIG', k, 'bilder', round((time.time() - t1) / max(1, k - 1), 2) if k else 0, 's/bilde')
