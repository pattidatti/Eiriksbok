"""Lekeverdenen til «Roller»: materialer, trefigurer og et dreieteater med seks rom. Bygges i Blender 4.5 (Cycles)."""
import bpy, bmesh, math, random
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Quaternion, Matrix

random.seed(7)
S = bpy.context.scene
NED = Vector((0, 0, -1))


# ---------- materialer ----------
def hexfarge(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]


MAT = {}


def maling(h, glans=.36, aare=1., slitt=1., retning=2, stripe=None, metall=0., lys=0.):
    """Malt tre: årer som skinner gjennom, små ujevnheter, og bart tre på kantene der malingen er slitt."""
    k = (h, glans, aare, slitt, retning, stripe, metall, lys)
    if k in MAT: return MAT[k]
    m = bpy.data.materials.new('m%d' % len(MAT)); MAT[k] = m; m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    c = hexfarge(h); b.inputs['Roughness'].default_value = glans; b.inputs['Metallic'].default_value = metall
    if lys: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = lys; b.inputs['Base Color'].default_value = (*c, 1); return m
    if metall: b.inputs['Base Color'].default_value = (*c, 1); return m
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); s = [9, 9, 9]; s[retning] = .7; mp.inputs['Scale'].default_value = s; L.new(tc.outputs['Object'], mp.inputs['Vector'])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; no.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], no.inputs['Vector'])
    ra = N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .32; ra.color_ramp.elements[1].position = .68; L.new(no.outputs['Fac'], ra.inputs[0])
    d = 1 - .20 * aare; ra.color_ramp.elements[0].color = (*(x * d for x in c), 1); ra.color_ramp.elements[1].color = (*(min(1, x * (1 + .06 * aare)) for x in c), 1); ut = ra.outputs[0]
    if stripe:
        h2, tetthet = stripe; se = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], se.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = tetthet; L.new(se.outputs[2], mu.inputs[0])
        fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(mu.outputs[0], fr.inputs[0]); gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .5; L.new(fr.outputs[0], gt.inputs[0])
        mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(gt.outputs[0], mi.inputs[0]); L.new(ut, mi.inputs[6]); mi.inputs[7].default_value = (*hexfarge(h2), 1); ut = mi.outputs[2]
    if slitt:
        be = N.new('ShaderNodeBevel'); be.samples = 4; be.inputs['Radius'].default_value = .022; ge = N.new('ShaderNodeNewGeometry'); do = N.new('ShaderNodeVectorMath'); do.operation = 'DOT_PRODUCT'; L.new(be.outputs[0], do.inputs[0]); L.new(ge.outputs['Normal'], do.inputs[1])
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 14; L.new(tc.outputs['Object'], n2.inputs['Vector']); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .16; L.new(n2.outputs['Fac'], a.inputs[0]); L.new(do.outputs['Value'], a.inputs[2])
        r2 = N.new('ShaderNodeMapRange'); r2.inputs['From Min'].default_value = 1.0; r2.inputs['From Max'].default_value = .93; L.new(a.outputs[0], r2.inputs[0]); sk = N.new('ShaderNodeMath'); sk.operation = 'MULTIPLY'; sk.inputs[1].default_value = .55 * slitt; L.new(r2.outputs[0], sk.inputs[0])
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; L.new(sk.outputs[0], m2.inputs[0]); L.new(ut, m2.inputs[6]); m2.inputs[7].default_value = (*hexfarge('#c99a63'), 1); ut = m2.outputs[2]
    L.new(ut, b.inputs['Base Color'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .10 * aare; bu.inputs['Distance'].default_value = .02; L.new(no.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .25
    return m


TRE, MORKT = '#d3a36a', '#8a5a34'
HUD = '#e9b98c'
glans = lambda h: maling(h, .12, 0, 0)


# ---------- former ----------
def ny(me, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0), glatt=True, fas=0., navn='o'):
    o = bpy.data.objects.new(navn, me); S.collection.objects.link(o)
    if m: me.materials.append(m)
    if glatt: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if fas:
        b = o.modifiers.new('fas', 'BEVEL'); b.width = fas; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = rad(40); b.harden_normals = True
    o.parent = far; o.location = sted; o.rotation_euler = rot; return o


def tom(far=None, sted=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new('t', None); S.collection.objects.link(o); o.parent = far; o.location = sted; o.rotation_euler = rot; return o


def mesh(v, f):
    me = bpy.data.meshes.new('g'); me.from_pydata(v, [], f); me.update(); return me


def kasse(s, sted, m, far=None, rot=(0, 0, 0), fas=.03):
    x, y, z = (a / 2 for a in s); v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    return ny(mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), m, far, sted, rot, fas=min(fas, min(s) * .45))


def dreid(profil, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0), n=48, fas=0., m2=None, skille=0):
    """Dreid form: profil = [(radius, høyde), ...] nedenfra og opp."""
    v, f = [], []
    for r, z in profil: v += [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)]
    for j in range(len(profil) - 1): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    f += [tuple(reversed(range(n))), tuple(range((len(profil) - 1) * n, len(profil) * n))]; me = mesh(v, f); o = ny(me, m, far, sted, rot, fas=fas)
    if m2:
        me.materials.append(m2)
        for p in me.polygons: p.material_index = int(p.center.z > skille)
    return o


def syl(r, h, sted, m, far=None, rot=(0, 0, 0), fas=.02, r2=None, n=40): return dreid([(r, -h / 2), (r if r2 is None else r2, h / 2)], m, far, sted, rot, n, min(fas, h * .4))


def ball(r, sted, m, far=None, sk=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=r); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o = ny(me, m, far, sted, rot); o.scale = sk; return o


def stav(p, r, m, far=None, lukket=False):
    """Rund list langs punktene p."""
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(p) - 1); s.use_smooth = True; s.use_cyclic_u = lukket
    for a, b in zip(s.points, p): a.co = (*b, 1)
    o = bpy.data.objects.new('s', c); S.collection.objects.link(o); c.materials.append(m); o.parent = far; return o


FONT = None


def bokstaver(t, h, sted, m, far=None, rot=(pi / 2, 0, 0), dyp=.05, feit=.012, midt='CENTER'):
    global FONT
    if FONT is None: import os; FONT = bpy.data.fonts.load(next(f for f in ('C:/Windows/Fonts/ARLRDBD.TTF', 'C:/Windows/Fonts/seguibl.ttf', os.path.join(bpy.utils.system_resource('DATAFILES'), 'fonts', 'Inter.woff2')) if os.path.exists(f)))
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.font = FONT; c.size = h; c.extrude = dyp / 2; c.offset = feit * h; c.bevel_depth = min(.012, h * .04); c.bevel_resolution = 2; c.space_character = 1.09; c.align_x = midt; c.align_y = 'CENTER'; c.materials.append(m)
    o = bpy.data.objects.new('t', c); S.collection.objects.link(o); o.parent = far; o.location = sted; o.rotation_euler = rot; return o


def flate(p, tykk, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0), fas=.02):
    """Utsagd plate: omrisset p i xz-planet."""
    n = len(p); v = [(x, -tykk / 2, z) for x, z in p] + [(x, tykk / 2, z) for x, z in p]; f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = mesh(v, f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return ny(me, m, far, sted, rot, fas=fas)


# ---------- folk ----------
R = .345  # hoderadius


def paa(u, v, r=R): return Vector((r * sin(u) * cos(v), -r * cos(u) * cos(v), r * sin(v)))


class Folk:
    """Dreid trefigur. Alt som kan skiftes ligger i `ting` og skjules til det blir bedt om."""
    def __init__(s, hud=HUD, haar='#4b2f1e', topp='#d9a02f', bukse='#44617d', far=None, h=1., frisyre='kort', briller=False, skjegg=None, oye='#1a1310'):
        s.rot = tom(far); s.k = tom(s.rot); s.hode = tom(s.k, (0, 0, .93)); s.ting = {}; H = maling(hud, .34, .8, .25); s.H = H; s.h = h
        s.kropp = dreid([(.30, 0), (.335, .03), (.345, .10), (.335, .30), (.30, .52), (.245, .72), (.185, .84), (.12, .89), (.115, .97)], maling(bukse), s.k, m2=maling(topp), skille=.30); s.kropp.data.set_sharp_from_angle(angle=rad(50))
        ball(R, (0, 0, .27), H, s.hode, (1, .97, 1)); s.A = tom(s.hode, (0, 0, .27)); A = s.A
        s.oyne = tom(A); s.oy = []; s.glimt = []; s.tuster = []
        for x in (-1, 1):
            o = ball(.043, paa(x * .36, .05, R * .985), glans(oye), s.oyne, (1, .5, 1.25), (0, 0, x * .36)); s.oy.append(o); s.glimt.append(ball(.012, paa(x * .36 + .035, .115, R * 1.06), maling('#ffffff', .2, 0, 0, lys=.6), s.oyne))
            ball(.062, paa(x * .66, -.24, R * .975), maling('#e58f77' if hud != '#8a5637' else '#a8553f', .5, 0, 0), A, (1, .22, .8), (0, 0, x * .66))
        ball(.044, paa(0, -.10, R * 1.02), H, A, (1, .8, .9))
        s.bryn = [tom(A), tom(A)]; hm = maling(haar, .42, 1.3, .3)
        for x, b in zip((-1, 1), s.bryn): stav([paa(x * (.24 + .045 * i), .31 + .05 * sin(pi * i / 5) , R * 1.012) for i in range(6)], .0125, hm, b)
        mm = maling('#7d2f28', .4, 0, 0); s.munn = {'smil': stav([paa(-.27 + .54 * i / 12, -.44 + .13 * ((i - 6) / 6) ** 2, R * 1.004) for i in range(13)], .0115, mm, A), 'rett': stav([paa(-.15 + .30 * i / 6, -.40, R * 1.004) for i in range(7)], .0115, mm, A), 'skjev': stav([paa(-.18 + .36 * i / 8, -.41 + .07 * sin((i - 4) / 4 * 1.4), R * 1.004) for i in range(9)], .0115, mm, A), 'o': ball(.06, paa(0, -.40, R * .97), glans('#5c1c1a'), A, (.8, .35, 1), (-.4, 0, 0)), 'rop': ball(.105, paa(0, -.40, R * .95), glans('#5c1c1a'), A, (1.05, .4, .95), (-.4, 0, 0))}
        if skjegg: s.haar(hm, skjegg, True)
        s.haar(hm, frisyre)
        if briller:
            g = maling('#7a3b2c', .25, 0, 0)
            for x in (-1, 1): c = paa(x * .36, .05, R * 1.12); stav([c + Vector((.095 * cos(a) * cos(x * .36), .095 * cos(a) * sin(x * .36), .095 * sin(a))) for a in [2 * pi * i / 28 for i in range(28)]], .011, g, A, True); stav([paa(x * .63, .06, R * 1.12), paa(x * .95, .07, R * 1.10), paa(x * 1.2, .06, R * 1.07)], .010, g, A)
            stav([paa(-.09, .07, R * 1.13), paa(0, .10, R * 1.14), paa(.09, .07, R * 1.13)], .010, g, A)
        s.arm = {}
        for n, x in (('V', -1), ('H', 1)):  # V og H er til venstre og høyre i bildet
            a = tom(s.k, (x * .235, 0, .73)); a.rotation_mode = 'QUATERNION'; e = dreid([(.052, 0), (.068, .02), (.066, .2), (.058, .36), (.05, .375)], maling(topp), a, rot=(pi, 0, 0), n=24); ball(.066, (0, 0, 0), maling(topp), a); ball(.066, (0, 0, -.405), H, a); s.arm[n] = a; a['erme'] = 1; s.__dict__['erme' + n] = [e, e]
        s.ermer = [o for a in s.arm.values() for o in a.children if o.location.z > -.3]; s.rot.scale = (h, h, h)

    def haar(s, m, form, skjegg=False):
        nu, nv = 72, 14; v, f = [], []
        def kant(u):
            a = abs(u)
            if skjegg: return (-1.35, -.30 + .28 * max(0, (a - .5)) - (.20 if a < .36 else 0))
            if form == 'lang': return ((.60 - .12 * cos(u * 2)) if a < .75 else max(-.75, .5 - 2.6 * (a - .75)), pi / 2)
            if form == 'bolle': return ((.52 + .10 * sin(u * 1.3)) if a < .8 else max(-.45, .5 - 1.9 * (a - .8)), pi / 2)
            if form == 'skallet': return (.02 if a > 1.5 else .02, .02)
            return ((.50 + .07 * sin(u * 2.2 + 1)) if a < .85 else max(-.5, .5 - 1.7 * (a - .85)), pi / 2)
        if form == 'skallet': return
        for j in range(nv + 1):
            for i in range(nu):
                u = -pi + 2 * pi * i / nu; lo, hi = kant(u); w = lo + (hi - lo) * j / nv; r = R * (1.075 + .022 * sin(u * 11 + 5 * w) * cos(w)) * (1 if not skjegg else 1.0 + .05 * sin(pi * j / nv)) - (R * .085 if j == 0 or (skjegg and j == nv) else 0); v.append(paa(u, w, r))
        for j in range(nv): f += [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for i in range(nu) if not (skjegg and abs(-pi + 2 * pi * (i + .5) / nu) > 1.5)]
        ny(mesh(v, f), m, s.A)
        if form == 'kort' and not skjegg: s.tuster += [stav([paa(.1 + .1 * i, 1.0 + .06 * i, R * 1.05), paa(.02 + .16 * i, 1.12, R * 1.17), paa(-.12 + .2 * i, 1.22, R * 1.24)], .03 - .004 * i, m, s.A) for i in range(3)]
        if form == 'bolle': ball(.15, paa(pi, 1.15, R * 1.35), m, s.A)

    def drakt(s, navn, topp, bukse, deler=()):
        s.__dict__.setdefault('drakter', {})[navn] = (topp, bukse)
        for d in deler: s.ting.setdefault('drakt:' + navn, []).append(d)

    def kle(s, navn):
        t, b = s.drakter[navn]; d = s.kropp.data
        if d.materials[0] != b: d.materials[0] = b
        if d.materials[1] != t: d.materials[1] = t
        for o in s.ermer:
            if o.data.materials[0] != t: o.data.materials[0] = t
        for k, l in s.ting.items():
            if k.startswith('drakt:'): vis(l, k == 'drakt:' + navn)

    def pek(s, side, d, rull=0.):
        q = NED.rotation_difference(Vector(d).normalized()); s.arm[side].rotation_quaternion = q @ Quaternion((0, 0, 1), rull)

    def uttrykk(s, munn='smil', blunk=0., bryn=0., sur=0., se=(0, 0)):
        for k, o in s.munn.items(): vis([o], k == munn)
        for o in s.oy: o.scale.z = 1.25 * (1 - .92 * blunk)
        vis(s.glimt, blunk < .45)
        for x, b in zip((-1, 1), s.bryn): b.rotation_euler = (-bryn * .16, -x * sur * .10, 0)
        s.oyne.rotation_euler = (-se[1] * .12, 0, se[0] * .14)

    def staa(s, x, y, vri=0., z=0., lean=(0, 0), hode=(0, 0, 0)):
        s.rot.location = (x, y, z); s.rot.rotation_euler = (0, 0, vri); s.k.rotation_euler = (lean[0], lean[1], 0); s.hode.rotation_euler = hode; s.pek('V', (-.30, -.04, -1)); s.pek('H', (.30, -.04, -1)); s.uttrykk()


def vis(l, paa_):
    for o in l:
        if o.hide_render == bool(paa_):
            o.hide_render = not paa_
        if o.children: vis(o.children, paa_)


def telefon(far, sted, rot, lys=1.):
    t = tom(far, sted, rot); kasse((.13, .022, .25), (0, 0, 0), maling('#263238', .2, 0, .3), t, fas=.018); kasse((.11, .006, .21), (0, -.011, 0), maling('#bfe6ff', .3, 0, 0, lys=1.6 * lys), t, fas=.002); return t


# ---------- dreieteateret ----------
KAR = tom()
ROM = [tom(KAR, rot=(0, 0, k * pi / 3)) for k in range(6)]
HJEM, KJOKKEN, KLASSE, BANE, BUTIKK, BESTEMOR = range(6)
TEMA = [('#3f6f78', '#a8744a'), ('#f0c566', '#e9dcc0'), ('#7fb0a0', '#c99b66'), ('#8ec3dc', '#5e9a4c'), ('#e58a63', '#e6d3b0'), ('#b9707a', '#9b6a48')]


def bygg_karusell():
    dreid([(7.55, -.42), (7.9, -.38), (7.9, -.10), (7.75, -.04), (7.7, -.03)], maling('#c8503c', .34, .8), KAR, n=128, fas=.02); gull = maling('#e3ae45', .3, .6)
    for i in range(48): a = 2 * pi * (i + .5) / 48; ball(.085, (7.92 * cos(a), 7.92 * sin(a), -.24), maling('#ffe2a0', .3, 0, 0, lys=2.2) if i % 2 else gull, KAR)
    dreid([(1.2, 0), (1.05, .1), (.95, 3.4), (1.2, 3.5), (1.3, 3.62), (.5, 4.0), (.12, 4.35), (.05, 4.5)], maling('#c8503c'), KAR, n=48); ball(.2, (0, 0, 4.62), gull, KAR)
    for k, r in enumerate(ROM):
        vegg, gulv = TEMA[k]; n = 14; A = [-pi / 2 - pi / 6 + pi / 3 * i / n for i in range(n + 1)]
        v = [(q * cos(a), q * sin(a), z) for z in (-.03, .015) for q in (1., 7.62) for a in A]; m = n + 1; f = []
        for i in range(n): f += [(2 * m + i, 3 * m + i, 3 * m + i + 1, 2 * m + i + 1), (m + i, m + i + 1, 3 * m + i + 1, 3 * m + i)]
        me = mesh(v, f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); ny(me, maling(gulv, .4, 1.4, 0, retning=0), r, glatt=False)
        w = 2.28; flate([(-w, 0), (w, 0), (w, 2.75), (w * .82, 3.0), (w * .4, 3.12), (0, 3.2), (-w * .4, 3.12), (-w * .82, 3.0), (-w, 2.75)], .12, maling(vegg, .5, .9), r, (0, -3.95, 0)); kasse((4.4, .05, .16), (0, -4.03, .09), maling('#f3ead6'), r)
        t = tom(r, rot=(0, 0, pi / 6)); flate([(0, 0), (1.25, 0), (1.25, 1.1), (1.05, 1.5), (.6, 2.3), (0, 2.6)], .09, maling('#f3ead6', .4), t, (0, -4.5, 0), (0, 0, -pi / 2)); ball(.09, (0, -5.72, 1.22), gull, t)


def vindu(r, x, z, natt, b=.95, h=1.05):
    kasse((b, .05, h), (x, -4.04, z), maling('#1f2f56' if natt else '#bfe3ee', .3, .3, 0, lys=.35 if not natt else 0), r); k = maling('#f3ead6')
    for dx in (-b / 2, 0, b / 2): kasse((.06, .10, h + .08), (x + dx, -4.08, z), k, r, fas=.012)
    for dz in (-h / 2, 0, h / 2): kasse((b + .08, .10, .06), (x, -4.08, z + dz), k, r, fas=.012)
    if natt: ball(.11, (x + b * .25, -4.08, z + h * .27), maling('#fff0c0', .3, 0, 0, lys=1.6), r, (1, .3, 1)); [ball(.016, (x - b * .5 + b * u, -4.075, z - h * .5 + h * w), maling('#fff0c0', .3, 0, 0, lys=2), r) for u, w in ((.12, .85), (.3, .66), (.2, .32), (.62, .30), (.85, .4))]


def lampe(r, x, y, h=1.65, farge='#ffd9a0'):
    syl(.2, .05, (x, y, .04), maling(MORKT), r); syl(.025, h - .2, (x, y, h / 2), maling('#e3ae45', .3), r); dreid([(.27, 0), (.17, .34)], maling('#f7dca4', .6, .2, 0, lys=1.1), r, (x, y, h - .2)); l = bpy.data.lights.new('l', 'POINT'); l.color = hexfarge(farge); l.shadow_soft_size = .16; l.energy = 60; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.parent = r; o.location = (x, y - .05, h - .28); return l


def plante(r, x, y, s=1.):
    dreid([(.12 * s, 0), (.17 * s, .26 * s), (.19 * s, .28 * s)], maling('#d5744a'), r, (x, y, .015), fas=.01)
    for i in range(9): a = i * 2.4; l = .42 * s * (1 + .25 * sin(i * 3)); g = maling(('#4f8a4a', '#6aa457')[i % 2]); ball(.5, (x + .13 * s * cos(a), y + .13 * s * sin(a), .3 * s + l * .5), g, r, (.16 * s, .05 * s, l), (.45 * sin(a) * -1, .45 * cos(a), a))


def bilde(r, x, z, b, h, bg='#f3ead6'):
    kasse((b + .12, .06, h + .12), (x, -4.05, z), maling(MORKT), r); kasse((b, .05, h), (x, -4.075, z), maling(bg, .5, .3, 0), r); return (x, -4.11, z)


def bygg_rom():
    ut = {}
    # hjemme: sofa, klokke, lampe, kveld i vinduet
    r = ROM[HJEM]; s = maling('#d8843f', .55, .5)
    kasse((1.9, .75, .34), (.15, -4.75, .26), s, r, fas=.09); kasse((1.9, .26, .82), (.15, -4.42, .62), s, r, fas=.10); [kasse((.26, .8, .60), (.15 + x, -4.75, .40), s, r, fas=.10) for x in (-1.02, 1.02)]; kasse((.42, .14, .40), (-.52, -4.68, .62), maling('#f2d388', .6), r, (-.25, .15, .1), .06)
    [syl(.05, .12, (.15 + x, -4.75 + y, .06), maling(MORKT), r) for x in (-.95, .95) for y in (-.28, .28)]
    vindu(r, -1.35, 1.72, True); ut['lampe'] = lampe(r, 1.72, -4.6); plante(r, -1.72, -4.65, 1.15); dreid([(1.35, 0), (1.35, .02)], maling('#efe0c0', .8, .3, 0), r, (.1, -5.75, .017), n=64)
    syl(.36, .1, (.25, -4.08, 2.13), maling('#e3ae45', .3), r, (pi / 2, 0, 0)); syl(.31, .1, (.25, -4.10, 2.13), maling('#fbf4e2', .5, .2, 0), r, (pi / 2, 0, 0)); [kasse((.022, .02, .06 if i % 3 else .09), (.25 + .25 * sin(i * pi / 6), -4.155, 2.13 + .25 * cos(i * pi / 6)), maling('#3a2a20', .4, 0, 0), r, (0, i * pi / 6, 0), .004) for i in range(12)]
    ut['time'] = tom(r, (.25, -4.17, 2.13)); kasse((.034, .016, .17), (0, 0, .075), maling('#3a2a20', .4, 0, 0), ut['time'], fas=.006); ut['min'] = tom(r, (.25, -4.185, 2.13)); kasse((.022, .016, .25), (0, 0, .11), maling('#c8503c', .4, 0, 0), ut['min'], fas=.006); ball(.028, (.25, -4.19, 2.13), maling('#e3ae45', .3), r)
    # kjøkken: frokostbord, komfyr
    r = ROM[KJOKKEN]; hv = maling('#f6efdf'); kasse((2.0, .6, .85), (-1.0, -4.32, .44), maling('#5f9ea0'), r); kasse((2.06, .68, .07), (-1.0, -4.34, .90), maling(TRE), r); [kasse((.42, .04, .6), (-1.65 + i * .5, -4.63, .45), hv, r) for i in range(3)]; [ball(.03, (-1.5 + i * .5, -4.67, .62), maling('#e3ae45', .3), r) for i in range(3)]
    vindu(r, .55, 1.75, False, 1.15); ball(.17, (.85, -4.07, 1.9), maling('#ffcf4d', .4, 0, 0, lys=1.5), r, (1, .25, 1)); kasse((1.5, .24, .05), (-1.25, -4.12, 1.75), maling(TRE), r)
    for i, (h, c) in enumerate((('#c8503c', .2), ('#3f6f78', .26), ('#f0c566', .18), ('#8bb36b', .24))): syl(.08, c, (-1.75 + i * .3, -4.14, 1.78 + c / 2), maling(h), r)
    dreid([(.17, 0), (.19, .06), (.17, .22), (.10, .27), (.03, .30)], maling('#c8503c', .25), r, (-1.3, -4.4, .94)); stav([(-1.13, -4.4, 1.12), (-1.0, -4.4, 1.2)], .025, maling('#c8503c', .25), r)
    kasse((1.35, .75, .08), (1.15, -5.0, .70), maling(TRE), r); [syl(.05, .66, (1.15 + x, -5.0 + y, .34), hv, r) for x in (-.55, .55) for y in (-.27, .27)]
    dreid([(.05, 0), (.15, .02), (.21, .10)], maling('#7fb7d6', .25), r, (.85, -5.12, .74)); ball(.17, (.85, -5.12, .80), maling('#fff6e0', .5), r, (1, 1, .3)); syl(.065, .15, (1.32, -5.18, .82), maling('#f6efdf', .25), r); kasse((.16, .16, .32), (1.6, -4.95, .91), maling('#ffffff', .4), r); kasse((.165, .165, .1), (1.6, -4.95, .88), maling('#4b86c4', .4), r)
    # klasserom
    r = ROM[KLASSE]; kasse((2.7, .07, 1.25), (-.25, -4.05, 1.78), maling(TRE), r); kasse((2.54, .06, 1.10), (-.25, -4.075, 1.78), maling('#2f5a48', .7, .5, 0), r); kr = maling('#f4f1e4', .8, .2, 0); bokstaver('2 + 2 = 4', .27, (-.72, -4.12, 1.98), kr, r, dyp=.01, feit=0); bokstaver('ROLLER', .19, (.52, -4.12, 1.52), kr, r, dyp=.01, feit=0); stav([(-1.3, -4.115, 1.42), (-1.0, -4.115, 1.72), (-.7, -4.115, 1.42), (-1.3, -4.115, 1.42)], .012, kr, r)
    kasse((.5, .1, .06), (.4, -4.12, 1.13), maling(TRE), r); ball(.24, (1.72, -4.5, 1.22), maling('#5a9bc4', .3), r); syl(.12, .06, (1.72, -4.5, .92), maling(MORKT), r); kasse((.55, .45, .88), (1.72, -4.45, .45), maling('#e58a63'), r); [ball(.12, (1.72 + a, -4.5 - b, 1.22 + c), maling('#79ad58', .4), r, (1, .6, 1.1)) for a, b, c in ((-.08, .16, .05), (.12, .13, -.08))]
    for x in (-.95, 1.05): kasse((.75, .45, .06), (x, -5.12, .60), maling(TRE), r); [syl(.035, .56, (x + a, -5.12 + b, .30), maling('#c8503c'), r) for a in (-.3, .3) for b in (-.15, .15)]; kasse((.26, .19, .035), (x + .1, -5.14, .65), maling('#f0c566'), r, (0, 0, .2), .01)
    # fotballbane
    r = ROM[BANE]; hv = maling('#fbf7ec', .35); [syl(.055, 1.55, (x, -4.75, .78), hv, r) for x in (-1.25, 1.25)]; syl(.055, 2.6, (0, -4.75, 1.55), hv, r, (0, pi / 2, 0)); nt = maling('#eef2ee', .6, 0, 0)
    [stav([(x, -4.76, 1.5), (x, -4.22, 1.15), (x, -4.15, .02)], .009, nt, r) for x in [-1.25 + 2.5 * i / 14 for i in range(15)]]; [stav([(-1.25, y, z), (1.25, y, z)], .009, nt, r) for y, z in ((-4.5, 1.33), (-4.22, 1.15), (-4.2, .95), (-4.18, .75), (-4.17, .55), (-4.16, .35), (-4.15, .16))]
    [ball(.3, (x, -4.08, z), maling('#ffffff', .6, .4), r, (q, .2, .55)) for x, z, q in ((-1.4, 2.55, 1.), (-1.05, 2.62, 1.2), (-.72, 2.52, .8), (1.0, 2.35, 1.), (1.35, 2.42, 1.1))]; ball(.2, (.2, -4.07, 2.65), maling('#ffcf4d', .4, 0, 0, lys=1.2), r, (1, .25, 1))
    ny(mesh([(x * q, y, .019) for y, q in ((-5.55, 1.), (-5.62, 1.)) for x in (-1.9, 1.9)], [(0, 1, 3, 2)]), hv, r)
    # butikk
    r = ROM[BUTIKK]; [kasse((3.3, .36, .05), (-.2, -4.22, z), maling(TRE), r) for z in (.75, 1.32, 1.88)]; [kasse((.07, .36, 1.95), (x, -4.22, .97), maling(MORKT), r) for x in (-1.88, 1.48)]; F = ['#c8503c', '#f0c566', '#4b86c4', '#79ad58', '#f6efdf', '#8d5a8c', '#e58a63']
    for j, z in enumerate((.78, 1.35)):
        for i in range(11): h = random.uniform(.24, .40); c = maling(F[(i * 3 + j * 2) % 7]); x = -1.68 + i * .295; (syl(.10, h, (x, -4.26, z + h / 2), c, r) if (i + j) % 3 else kasse((.2, .2, h), (x, -4.26, z + h / 2), c, r))
    for i in range(12): ball(.10, (-1.62 + .27 * (i % 6) + .1 * (i // 6), -4.24 - .1 * (i // 6), 2.0), maling(('#d8412f', '#f0a03c')[i % 6 > 2], .25), r)
    kasse((1.3, .55, .85), (1.15, -5.02, .44), maling('#3f8f86'), r); kasse((1.4, .64, .07), (1.15, -5.02, .90), maling(TRE), r); kasse((.38, .32, .26), (1.5, -5.0, 1.06), maling('#c8503c'), r); kasse((.3, .03, .14), (1.5, -5.05, 1.27), maling('#dff0d0', .3, 0, 0, lys=.7), r)
    for i in range(9): kasse((.31, .5, .05), (-1.24 + i * .31, -4.3, 2.72), maling('#fbf7ec' if i % 2 else '#c8503c'), r, (.5, 0, 0), .015)
    # bestemor
    r = ROM[BESTEMOR]; vindu(r, 1.25, 1.75, True, .85, .95); ut['lampe2'] = lampe(r, -1.72, -4.65, 1.75); x0, y0 = -.25, -4.85; g = maling(MORKT); ut['stol'] = tom(r, (x0, y0, 0)); st = ut['stol']; kasse((.95, .75, .10), (0, 0, .42), g, st); [kasse((.09, .08, 1.05), (x, .35, 1.0), g, st, (-.12, 0, 0)) for x in (-.40, -.2, 0, .2, .40)]; kasse((.98, .10, .16), (0, .41, 1.55), g, st, fas=.05); [stav([(x, -.6 + .15 * i, .03 + .011 * (i - 4) ** 2) for i in range(9)], .04, g, st) for x in (-.42, .42)]; [syl(.04, .4, (x, y, .24), g, st) for x in (-.42, .42) for y in (-.28, .28)]
    dreid([(1.35, 0), (1.35, .02)], maling('#e9cfa2', .8, .3, 0), r, (-.1, -5.6, .017), n=64); dreid([(1.0, 0), (1.0, .02)], maling('#c06a5a', .8, .3, 0), r, (-.1, -5.6, .022), n=64)
    syl(.38, .06, (.95, -4.95, .66), maling(TRE), r); syl(.05, .62, (.95, -4.95, .32), g, r); dreid([(.05, 0), (.10, .03), (.11, .12)], maling('#7fb7d6', .25), r, (.82, -5.08, .69)); syl(.17, .02, (1.08, -4.95, .70), maling('#fbf7ec', .3), r); [syl(.10, .025, (1.08, -4.95, .725 + .026 * i), maling('#d79a4e', .5), r, n=5 * 4) for i in range(3)]
    b = bilde(r, -.45, 2.35, .62, .62, '#cfe3dc'); ball(.15, (b[0], b[1], b[2] + .04), maling(HUD, .4), r, (1, .25, 1)); ball(.16, (b[0], b[1] + .005, b[2] + .10), maling('#4b2f1e'), r, (1, .22, .75)); ball(.2, (b[0], b[1], b[2] - .24), maling('#d9a02f'), r, (1, .2, .6)); [ball(.016, (b[0] + x, b[1] - .04, b[2] + .03), glans('#1a1310'), r) for x in (-.05, .05)]; bilde(r, .35, 2.45, .36, .46, '#e8c77f')
    return ut


def lys_opp():
    ut = {}
    def omr(n, sted, mot, stor, e, c):
        l = bpy.data.lights.new(n, 'AREA'); l.size = stor; l.energy = e; l.color = c; o = bpy.data.objects.new(n, l); S.collection.objects.link(o); o.location = sted; o.rotation_euler = (Vector(mot) - Vector(sted)).to_track_quat('-Z', 'Y').to_euler(); ut[n] = (l, e, o); return l
    omr('hoved', (-5.5, -12.5, 8.5), (0, -5, .8), 3.2, 1500, (1, .90, .76)); omr('fyll', (8, -12, 4.5), (0, -5, 1), 5, 380, (.80, .90, 1)); omr('kant', (4.5, 1.5, 7), (0, -6, 1), 2.5, 700, (1, .86, .70))
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; ut['verden'] = w.node_tree.nodes['Background']
    ny(mesh([(-60, -40, -.43), (60, -40, -.43), (60, 30, -.43), (-60, 30, -.43)], [(0, 1, 2, 3)]), maling('#b98a5c', .45, 1.2, 0, retning=0), glatt=False); bak = maling('#a9c8bb', .9, .2, 0); ut['bak'] = bak.node_tree.nodes['Principled BSDF']; ut['bak'].inputs['Emission Color'].default_value = (*hexfarge('#a9c8bb'), 1); ny(mesh([(-60, 22, -1), (60, 22, -1), (60, 22, 40), (-60, 22, 40)], [(0, 1, 2, 3)]), bak, glatt=False)
    return ut
