"""Doggerland i leire. Tre lange innstillinger, 12 bilder i sekundet som i ekte stop-motion."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'stiler')); from bl import *
random.seed(5); FPS = 12; SLUTT = 35.6; KNAUS = []
def leire(h, ru=.52, klump=1., avtrykk=1., sss=.06):
    m = bpy.data.materials.new('l'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; c = hx(h); b.inputs['Roughness'].default_value = ru; b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .06, .04); b.inputs['Subsurface Scale'].default_value = .5
    tc = N.new('ShaderNodeTexCoord'); at = [N.new('ShaderNodeAttribute') for _ in range(2)]; k = N.new('ShaderNodeVectorMath'); k.operation = 'MULTIPLY_ADD'; L.new(tc.outputs['Object'], k.inputs[0])
    for i, (x, navn) in enumerate(zip(at, ('sk', 'of'))): x.attribute_type = 'OBJECT'; x.attribute_name = navn; L.new(x.outputs['Vector'], k.inputs[i + 1])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.4; n.inputs['Detail'].default_value = 3; L.new(k.outputs[0], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = (*(x * .80 for x in c), 1); r.color_ramp.elements[1].color = (*(min(1, x * 1.10) for x in c), 1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 5.5; n2.inputs['Detail'].default_value = 1.5; L.new(k.outputs[0], n2.inputs['Vector']); b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .55 * klump; b1.inputs['Distance'].default_value = .09; L.new(n2.outputs[0], b1.inputs['Height'])
    w = N.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.inputs['Scale'].default_value = 13; w.inputs['Distortion'].default_value = 5; w.inputs['Detail'].default_value = 0; w.inputs['Detail Scale'].default_value = .7; L.new(k.outputs[0], w.inputs['Vector']); n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 1.9; L.new(k.outputs[0], n3.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .52; mr.inputs['From Max'].default_value = .62; mr.inputs['To Max'].default_value = .34 * avtrykk; L.new(n3.outputs[0], mr.inputs[0]); b2 = N.new('ShaderNodeBump'); b2.inputs['Distance'].default_value = .014; L.new(mr.outputs[0], b2.inputs['Strength']); L.new(w.outputs[1], b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], b.inputs['Normal']); return m
tx = bpy.data.textures.new('kn', 'CLOUDS'); tx.noise_scale = .55; tx.noise_depth = 1
def kna(o, s=.05):
    if o.type != 'MESH': return o
    d = o.modifiers.new('kn', 'DISPLACE'); d.texture = tx; d.texture_coords = 'LOCAL'; d.strength = s; d.mid_level = .5; return o
HAV = [leire(h) for h in ('#1f5f86', '#2d7aa3', '#3d93b8', '#256a93')]; SKUM = leire('#eef3ee'); ROD = leire('#c2412d'); HVIT = leire('#efe8d8'); GUL = leire('#f0b323'); SVART = leire('#2a2a30', .35); SAND = leire('#b89a68'); HUD = leire('#e8b08a', sss=.15); BRUN = leire('#6d4a32'); GRA = leire('#8d979d'); TRE = leire('#a8703f'); OY = leire('#17120f', .12, 0, 0, 0); GLIM = leire('#ffffff', .2, 0, 0, 0); FISK = [leire(h, .34) for h in ('#a9b8be', '#7f9aa0', '#c9b48c', '#9db0a0', '#d0a49a')]; TAU = leire('#e07b34', klump=.3); GRESS = [leire(h) for h in ('#9a9a4e', '#b3a258', '#7f8a4a')]; HIMMEL = leire('#a9c9d8', .8, 1.6, .5); PELS = [leire(h) for h in ('#7a4a2c', '#8c5834', '#63391f')]; BEIN = leire('#f0e3c4', .3); TANN = leire('#8f6a41', .4); LIST = leire('#ecd9a8', .28, .5, 0); SNO = leire('#f4f7f8', .6)
def fisk(s, m, far=None, sted=(0, 0, 0), rot=(0, 0, 0)):
    o = tom(far, sted, rot); o.scale = (s, s, s); kna(ball(1, (0, 0, 0), m, o, (1, .34, .46)), .05); ball(1, (.05, 0, -.13), HVIT, o, (.82, .30, .34)); h = tom(o, (-.88, 0, 0)); o['h'] = 1
    for k in (-1, 1): ball(1, (-.22, 0, k * .22), m, h, (.34, .07, .15), (0, k * .7, 0)); ball(.105, (.62, k * .235, .10), GLIM, o); ball(.06, (.655, k * .315, .11), OY, o); ball(1, (.12, k * .33, -.10), m, o, (.22, .05, .10), (0, .5, k * .5))
    ball(1, (-.05, 0, .42), m, o, (.42, .06, .20), (0, .2, 0)); return o
# ---------------------------------------------------------------- A: havet i snitt
A = tom(); rader = []
def bolge(y, m, amp, lam, fase, topp, bunn, x0=-13, x1=13, tykk=.42):
    n = 170; P = [(x0 + (x1 - x0) * i / n) for i in range(n + 1)]; h = [topp + amp * abs(sin(x * pi / lam + fase)) ** .8 * (.8 + .35 * noise.noise((x * .4, y, 1))) for x in P]; v = [(x, -tykk / 2, z) for x, z in zip(P, h)] + [(x, tykk / 2, z) for x, z in zip(P, h)] + [(x, -tykk / 2, bunn) for x in P] + [(x, tykk / 2, bunn) for x in P]; q = n + 1
    f = [t for i in range(n) for t in ((i, i + 1, i + 1 + q, i + q), (i + 2 * q, i + 2 * q + 1, i + 1, i), (i + q, i + q + 1, i + 1 + 3 * q, i + 3 * q), (i + 3 * q, i + 3 * q + 1, i + 2 * q + 1, i + 2 * q))]; return fas(ny(mesh(v, f), m, A, (0, y, 0)), .10, 3)
for i in range(12):
    y = i * .62 - (.2 if i == 0 else 0); o = bolge(y, HAV[(i * 3) % 4], .26 - i * .006, 1.25 + (i % 3) * .2, i * 1.3, -.12 + i * .012, -.62 if i else -.75); rader.append((o, i))
    for k in range(5): ball(1, ((k - 2) * 4.4 + i % 3 * 1.3, -.22, .06), SKUM, o, (.34, .05, .06), (0, .2, 0))
ny(mesh([(-26, 0, -9), (26, 0, -9), (26, 0, 0), (-26, 0, 0)], [(0, 1, 2, 3)]), leire('#1c6288', .8, 1.8, .4), A, (0, 7.2, 0)); ny(mesh([(-40, 0, -4), (40, 0, -4), (40, 0, 22), (-40, 0, 22)], [(0, 1, 2, 3)]), HIMMEL, A, (0, 13, 0))
for x, z, s in ((-7, 5.6, 1.1), (5.5, 6.6, 1.4), (12, 4.6, .9)):
    for a, b, r in ((0, 0, .8), (.95, .1, .62), (-.95, 0, .58), (.25, .42, .6)): kna(ball(r * s, (x + a * s, 12.2, z + b * s), HVIT, A, (1.25, .4, .8)), .1)
kna(ball(1.0, (8.6, 12.4, 7.3), GUL, A, (1, .25, 1)), .08)
# bunnen glir forbi
BUNN = tom(A); v, f, nx, ny_ = [], [], 130, 14
for j in range(ny_ + 1):
    for i in range(nx + 1): x = -26 + 60 * i / nx; y = -3.4 + 10.6 * j / ny_; v.append((x, y, -5.1 + .32 * noise.noise((x * .35, y * .5, 0)) + .12 * noise.noise((x * 1.4, y * 1.4, 4))))
for j in range(ny_): f += [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for i in range(nx)]
ny(mesh(v, f), SAND, BUNN)
for i in range(60):
    x = random.uniform(-24, 32); y = random.uniform(-2.6, 5)
    if i % 3: kna(ball(random.uniform(.10, .34), (x, y, -4.95), random.choice((GRA, TRE, SVART)), BUNN, (1.2, 1, .7), (0, 0, x)), .06)
    else: [stav([(x + k * .13, y, -5.0), (x + k * .16 + .1, y, -4.6), (x + k * .2 - .05, y, -4.2 + .1 * k)], .055, leire('#4d7f4a') if i == 0 and k == 0 else GRESS[2], BUNN, (1, .8, .3)) for k in range(4)]
# båten
BAT = tom(A, (2.2, 2.3, .28)); sn, sn2 = [], []
for i in range(25):
    u = i / 24; x = -2.6 + 5.4 * u; b = .95 * (1 - max(0, (u - .52) / .48) ** 2.3) * (.86 + .14 * min(1, u * 5)); topp = .62 + .75 * max(0, u - .45) ** 1.6 + .12 * (1 - u) ** 3; x2 = x + .5 * max(0, u - .7)
    ring = lambda z0, z1, k0, k1: [(x2 + (z0 + (z1 - z0) * abs(w)) * .22 * max(0, u - .6), b * (k0 + (k1 - k0) * abs(w) ** .6) * (1 if w > 0 else -1) if w else 0, z0 + (z1 - z0) * abs(w)) for w in [j / 6 - 1 for j in range(13)]]
    sn.append(ring(-.85, .05, .1, .86)); sn2.append([(x2 + .02, b * (.86 + .14 * abs(w)) * (1 if w > 0 else -1), .03 + (topp - .03) * abs(w)) for w in [-1, -.75, -.5, -.25, -.01, .01, .25, .5, .75, 1]])
kna(loft(sn, ROD, BAT), .05); kna(loft([[(x, y, z) for x, y, z in s] for s in sn2], leire('#2f6f8f'), BAT), .05)
for k in (-1, 1): stav([(s[0 if k < 0 else -1][0], s[0 if k < 0 else -1][1], s[0][2] + .03) for s in sn2], .065, HVIT, BAT)
kna(kasse((4.5, 1.5, .10), (-.35, 0, .46), TRE, BAT), .02); kna(kasse((1.35, 1.15, 1.25), (.75, 0, 1.05), HVIT, BAT, f=.12), .06); kna(kasse((1.55, 1.35, .15), (.75, 0, 1.75), ROD, BAT, f=.07), .05)
for k in (.42, .78, 1.14): kna(kasse((.27, .10, .32), (k, -.58, 1.25), OY, BAT, f=.06), .02); stav([(k - .16, -.6, 1.07), (k + .16, -.6, 1.07), (k + .16, -.6, 1.43), (k - .16, -.6, 1.43)], .03, GUL, BAT, lukket=True, glatt=False)
kna(dreid([(.2, 0), (.22, .1), (.2, .6), (.24, .7)], GUL, BAT, (.45, .2, 1.8)), .03); dreid([(.215, 0), (.215, .16)], SVART, BAT, (.45, .2, 2.3)); stav([(1.2, 0, 1.8), (1.2, 0, 3.4)], .05, BRUN, BAT); stav([(1.2, 0, 3.3), (2.75, 0, 1.35)], .016, SVART, BAT)
for k in (-.55, .55): stav([(-2.25, k, .5), (-2.35, k, 2.35)], .075, GUL, BAT, glatt=False)
stav([(-2.35, -.62, 2.35), (-2.35, .62, 2.35)], .075, GUL, BAT, glatt=False); FLAGG = tom(BAT, (1.2, 0, 3.15)); kasse((.7, .05, .4), (-.36, 0, 0), ROD, FLAGG, f=.02); ROYK = [kna(ball(.15 + .05 * i, (0, 0, 0), HVIT, BAT), .05) for i in range(6)]
def fyr(far, sted, s=1., stor=False):
    o = tom(far, sted); o.scale = (s,) * 3; kna(dreid([(.40, 0), (.50, .10), (.50, .5), (.42, .95), (.26, 1.22), (.14, 1.30)], GUL, o), .05); H = tom(o, (0, 0, 1.55)); kna(ball(.36, (0, 0, 0), HUD, H, (1, .95, 1.05)), .03); kna(ball(.10, (0, -.37, -.02), leire('#e08d70', sss=.2), H, (1, 1, .9)), .02)
    b = [ball(1, (sin(a) * .30, -cos(a) * .27, -.21 - .10 * cos(a * .9)), BRUN, H, (.105, .10, .15), (0, 0, a)) for a in [(-1.35 + 2.7 * i / 10) for i in range(11)]]; [ball(1, (k * .10, -.355, -.13), BRUN, H, (.12, .05, .05), (0, k * .35, 0)) for k in (-1, 1)]
    ey = tom(H); oy = [(ball(.075, (k * .13, -.315, .08), GLIM, ey, (1, .5, 1.1)), ball(.04, (k * .13, -.355, .08), OY, ey)) for k in (-1, 1)]; br = [stav([(k * .06, -.35, .20), (k * .14, -.35, .235), (k * .23, -.31, .20)], .028, BRUN, H) for k in (-1, 1)]
    kna(dreid([(.60, -.02), (.58, .02), (.38, .07), (.36, .18), (.27, .34), (.02, .40)], GUL, H, (0, .06, .14), (-.16, 0, 0)), .03); munn = ball(1, (0, -.345, -.235), leire('#5e2018', avtrykk=0), H, (.055, .04, .02)); return dict(o=o, H=H, ey=ey, br=br, munn=munn)
F1 = fyr(BAT, (-.75, -.1, .48), .74); AR1 = [stav([(0, 0, 0)] * 3, .10, GUL, F1['o']) for _ in 'ab']; [boy(a, [(k * .42, 0, 1.0), (k * .66, -.2, .72), (k * .42, -.5, .72)]) for a, k in zip(AR1, (-1, 1))]; [ball(.11, (k * .42, -.52, .72), HUD, F1['o']) for k in (-1, 1)]
# trålen: en pose av tau
NETT = tom(A); n, r_ = 20, []
pose = [(1.45, 2.9), (1.32, 2.4), (1.12, 1.8), (1.0, 1.2), (.95, .6), (.98, 0), (.95, -.5), (.72, -.95), (.22, -1.2)]; me = mesh([(z, r * cos(2 * pi * (i + .5 * (j % 2)) / n), r * sin(2 * pi * (i + .5 * (j % 2)) / n) * .8) for j, (r, z) in enumerate(pose) for i in range(n)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pose) - 1) for i in range(n)]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=1, use_grid_fill=True); bm.to_mesh(me); bm.free(); garn = ny(me, TAU, NETT); w = garn.modifiers.new('w', 'WIREFRAME'); w.thickness = .045; w.use_even_offset = False
stav([(2.9, 1.45 * cos(a), 1.16 * sin(a)) for a in [2 * pi * i / 20 for i in range(20)]], .075, GUL, NETT, lukket=True); [ball(.14, (2.9, 1.45 * cos(a), 1.16 * sin(a)), ROD, NETT) for a in (.5, 1.05, 1.57, 2.1, 2.65)]
FANGST = [fisk(random.uniform(.34, .5), FISK[i % 5], NETT, (random.uniform(-.75, 1.1), random.uniform(-.55, .55), random.uniform(-.5, .4)), (random.uniform(-.5, .5), random.uniform(-.7, .7), random.uniform(-.6, .6))) for i in range(30)]
WIRE = [stav([(0, 0, 0)] * 3, .03, SVART, A) for _ in 'ab']; SVOM = [(fisk(random.uniform(.26, .42), FISK[i % 5], A), random.uniform(-10, 14), random.uniform(-.6, 4.5), random.uniform(-4.3, -1.9), random.uniform(.5, 1.0), i) for i in range(16)]
DR = [ball(random.uniform(.04, .09), (0, 0, 0), HAV[2], A, n=12) for _ in range(26)]
flatelys((-6, -9, 10), (0, 2, 0), 2300, 5, '#fff0d8', A); flatelys((9, -8, 5), (0, 2, 0), 650, 6, '#cfe4ff', A); flatelys((0, 6, 11), (0, 12, 4), 700, 7, '#ffffff', A); flatelys((-3, -5.2, -1.2), (0, 2, -4), 900, 3.4, '#9fdcff', A); flatelys((5, -4, -.9), (2, 3, -4), 520, 3, '#7fc7f0', A); flatelys((0, 4.6, -.9), (0, 7.2, -3.2), 420, 6, '#58b4e8', A)
def sA(t):
    gi = t * .9
    for o, i in rader: o.location.x = (sin(t * .9 + i * 1.7) * .35 + ((-gi * .55) % 1.25 if i % 2 else (gi * .25) % 1.25)); o.location.z = .05 * sin(t * 1.8 + i * 1.1)
    BUNN.location.x = 6 - gi * .62; BAT.location.z = .30 + .10 * sin(t * 1.9); BAT.rotation_euler = (.04 * sin(t * 1.3), .055 * sin(t * 1.9 + .8), 0); FLAGG.rotation_euler.z = .25 * sin(t * 6)
    for i, o in enumerate(ROYK): u = (t * .28 + i / 6) % 1; o.location = (.45 - u * 2.1, .2, 2.65 + u * 1.5); o.scale = [(.10 + .30 * u) * (1 if u < .8 else (1 - u) * 5)] * 3
    F1['H'].rotation_euler = (0, 0, .5 * sin(t * .7) if t < 9.6 else -.7)
    u = myk(10.2, 14.6, t); p = Vector(mix((-4.9, -.95, -3.9), (-1.55, -1.25, 1.10), u)); p.z += (.10 * sin(t * 2.2) + .04 * sin(t * 5)) * (1 - u); NETT.location = p; NETT.rotation_euler = (0, mix(-.12, -1.50, myk(10.4, 13.6, t)) + .05 * sin(t * 2.1), .06 * sin(t * 1.4)); NETT.scale = [mix(1, .80, u)] * 3; full = 6 + int(kl((t - 2) / 9) * 24)
    for i, o in enumerate(FANGST): skjul(o, i >= full); o.rotation_euler.y += 0; o.children[2].rotation_euler.z = .5 * sin(t * 9 + i) * (1 - .4 * u)
    bpy.context.view_layer.update(); topp = A.matrix_world @ BAT.matrix_world @ Vector((-2.35, 0, 2.35))
    for k, wr in zip((-1, 1), WIRE): a = BAT.matrix_world @ Vector((-2.35, k * .5, 2.35)); b = NETT.matrix_world @ Vector((2.9, k * 1.3 * (1 - u * .8), .3)); m = (a + b) / 2 + Vector((0, 0, -.35 * (1 - u))); boy(wr, [a, m, b])
    for o, x, y, z, v, i in SVOM: xx = (x + t * v * .75 - gi * .62 + 13) % 27 - 13; o.location = (xx, y + 1.2, z + .12 * sin(t * 1.4 + i)); o.rotation_euler = (0, .08 * sin(t * 1.4 + i), .10 * sin(t * 5 + i)); o.children[2].rotation_euler.z = .55 * sin(t * 8 + i)
    for i, o in enumerate(DR): q = (t * 1.5 + i * .137) % 1; o.location = (p.x + (random.Random(i).uniform(-.7, .7)), -1.25 + random.Random(i + 9).uniform(-.5, .5), p.z - .6 - q * q * 1.9); o.hide_render = not (12.4 < t) or o.location.z < -.1
    u2 = myk(9.3, 14.5, t); kamera(mix((-1.3 + t * .06, -15.0, 1.0), (.0, -11.6, 2.1), u2), mix((-.8 + t * .06, 1, -.75), (.0, 1, 1.75), u2), mix(35, 38, u2), (-.8, .3, -.5), 5.6); i3 = myk(14.7, 16.4, t)
    if i3: q3 = NETT.matrix_world @ Vector((-.35, 0, 0)); kamera(mix((.0, -11.6, 2.1), (q3.x, q3.y - 2.1, q3.z + .25), i3), mix((.0, 1, 1.75), (q3.x, q3.y, q3.z), i3), mix(38, 45, i3), mix((-.8, .3, -.5), (q3.x, q3.y - .5, q3.z), i3), 5.6)
# ---------------------------------------------------------------- C: på dekk
C = tom(None, (100, 0, 0)); ny(mesh([(-14, 0, -3), (14, 0, -3), (14, 0, 12), (-14, 0, 12)], [(0, 1, 2, 3)]), HIMMEL, C, (0, 7, 0)); [kna(ball(r, (x, 6.6, z), HVIT, C, (1.4, .3, .8)), .1) for x, z, r in ((-4.2, 4.6, .9), (-3.1, 4.8, .7), (4.6, 5.2, .9), (5.7, 5.1, .7))]
for i in range(6): o = bolge(0, HAV[i % 4], .22, 1.3, i, .3 + i * .10, -1); o.parent = C; o.location = (0, 3.1 + i * .6, 0); rader.append((o, i + 3))
kna(kasse((13, .28, .55), (0, 2.5, .75), leire('#2f6f8f'), C, f=.1), .05); kna(kasse((13, .42, .16), (0, 2.5, 1.08), HVIT, C, f=.07), .04)
for i in range(9): kna(kasse((13, .62, .22), (0, -3 + i * .64, -.12), TRE, C, f=.06), .03)
F2 = fyr(C, (0, 1.05, .1), 1.45); AR = [stav([(0, 0, 0)] * 4, .17, GUL, C) for _ in 'ab']; HA = []
for k in (-1, 1):
    h = tom(C); kna(ball(.23, (0, 0, 0), HUD, h, (1, .9, 1)), .03); HA.append((h, [ball(1, (x, -.17, .05 - .02 * abs(x) * 10), HUD, h, (.062, .10, .13)) for x in (-.15, -.05, .05, .15)], ball(1, (-k * .16, -.17, -.06), HUD, h, (.11, .07, .065), (0, k * .5, 0)), dreid([(.21, 0), (.23, .05), (.21, .10)], GUL, h, (0, .02, -.26))))
HAUG = [];
for i in range(74): a = random.uniform(0, 2 * pi); r = 2.5 * random.random() ** .6; z = .92 * (1 - (r / 2.7) ** 1.5); HAUG.append((fisk(random.uniform(.42, .60), FISK[i % 5], C, (r * cos(a) * 1.35, -1.05 + r * sin(a) * .62, .08 + z * random.uniform(.55, 1)), (random.uniform(-1.2, 1.2), random.uniform(-.35, .35) + .2 * (r / 2.5), a + random.uniform(-.8, .8))), i, r))
def tann(far, s=1.):
    o = tom(far); o.scale = (s,) * 3; kna(ny(mesh(*(lambda b: ([v.co[:] for v in b.verts], [[v.index for v in f.verts] for f in b.faces]))((lambda b: (bmesh.ops.create_uvsphere(b, u_segments=36, v_segments=24, radius=1), b.verts.index_update(), b.verts.ensure_lookup_table(), b)[-1])(bmesh.new()))), TANN, o, sk=(.62, .32, .40)), .06)
    for i in range(8): x = -.49 + i * .14; h = .30 * (1 - (x / .72) ** 2) ** .5; kna(stav([(x, -.23 * (1 - (x / .7) ** 2) ** .5, h * .62), (x + .02, -.12, h * 1.12 + .055), (x - .02, .12, h * 1.12 + .055), (x, .23 * (1 - (x / .7) ** 2) ** .5, h * .62)], .040, LIST, o), .01)
    for x, l in ((-.36, .42), (-.08, .55), (.24, .5), (.45, .32)): kna(dreid([(.13, 0), (.11, -l * .5), (.045, -l), (.01, -l - .03)][::-1], TANN, o, (x, 0, -.22), (0, x * .5, 0)), .04)
    return o
TC = tann(C, .46); flatelys((-4.5, -6, 6.5), (0, 0, 1.6), 900, 3.4, '#ffe6c2', C); flatelys((5, -5, 3), (0, 0, 1.5), 260, 4, '#bfdcff', C); flatelys((1.5, 5.2, 6), (0, 1, 2.6), 420, 3, '#ffffff', C)
def sC(t):
    q = t - 16.3; l = myk(18.9, 20.1, t); kn = myk(20.7, 21.6, t); vip = .03 * sin(t * 1.6)
    TC.location = mix((.25, -1.55, .86), (1.08, -.62, 2.18), l); TC.rotation_euler = mix((.5, .25, .5), (.12, -.05 + vip, -.15 + .5 * sin(max(0, t - 22.9) * .9)), l)
    for o, i, r in HAUG:
        d = Vector((o['x0'], o['y0'], o['z0'])) if 'x0' in o else o.location.copy()
        if 'x0' not in o: o['x0'], o['y0'], o['z0'] = d; o['r0'] = o.rotation_euler.z
        nar = math.hypot(d.x - .25, d.y + 1.6); u = myk(17.0, 18.4, t) * max(0, 1 - nar / 1.25); dx = d.x - .25; o.location = (d.x + (1 if dx > 0 else -1) * u * 1.15, d.y - u * .15, d.z - u * .25); spr = (max(0, sin(t * 3.1 + i * 2.4)) ** 12) if i % 9 == 0 else 0; o.location.z += spr * .16; o.rotation_euler.z = o['r0'] + spr * .35; o.children[2].rotation_euler.z = .5 * sin(t * 11 + i) * (spr > .05)
    hv = mix((1.10, -.55, .35), (1.08, -.42, 1.80), l); hv = mix((1.5, .2, 1.0), hv, myk(17.9, 18.7, t)); hk = mix((-1.25, .1, .9), (-.98, -.60, 2.16), kn)
    for (h, fi, tm, _), p, a, k, lu in zip(HA, (hk, hv), AR, (-1, 1), (1, .5)): h.location = p; h.rotation_euler = (0, k * -.1, 0); s = Vector((k * .56, 1.0, 1.72)); alb = Vector((k * 1.35, .35, 1.05 + .35 * (p[2] - 1))); boy(a, [s, alb, alb.lerp(Vector(p), .55), Vector(p) + Vector((0, .02, -.18))])
    H = F2['H']; ned = 1 - myk(18.9, 20.0, t); H.rotation_euler = (.32 * ned - .02, .05 * sin(t * .8), .22 * ned + .16 * (l - .4 * kn) * (1 - ned)); b = 0 if (t * 12) % 47 > 2 else 1; F2['ey'].scale = (1, 1, .12 if b and t > 17 else 1 + .18 * l * (t < 21)); F2['ey'].location.z = .07 * (b and t > 17)
    for x in F2['br']: x.location.z = .07 * l
    F2['munn'].scale = (.055 + .02 * l, .04, .02 + .055 * l * (1 - myk(22.6, 23.4, t)))
    [setattr(o.location, 'x', sin(t * .9 + i) * .4) for o, i in rader[12:]]; u = myk(16.3, 25.5, t); C.rotation_euler = (0, 0, 0); kamera(Vector((100, 0, 0)) + Vector(mix((.35, -7.6, 2.55), (.12, -5.9, 2.65), u)), Vector((100, 0, 0)) + Vector(mix((.1, 0, 1.45), (.05, 0, 2.02), myk(17.5, 21, t))), 42, (100.3, -.6, 2.0), 4); ut3, in3 = 1 - myk(16.3, 18.6, t), myk(24.2, 26.0, t); a3 = KAM.location.copy(); b3 = Vector((100.05, 0, mix(1.45, 2.02, myk(17.5, 21, t))))
    if ut3: kamera(a3.lerp(Vector((100.2, -4.0, 1.55)), ut3), b3.lerp(Vector((100.2, -1.6, .62)), ut3), 42, Vector((100.3, -.6, 2.0)).lerp(Vector((100.2, -2.0, .7)), ut3), 4)
    if in3: q3 = Vector((101.08, -.62, 2.22)); kamera(a3.lerp(q3 + Vector((0, -1.35, .12)), in3), b3.lerp(q3, in3), 42, Vector((100.3, -.6, 2.0)).lerp(q3 + Vector((0, -.12, 0)), in3), 4)
# ---------------------------------------------------------------- D: mammuten
D = tom(None, (200, 0, 0)); ny(mesh([(-40, 0, -3), (40, 0, -3), (40, 0, 24), (-40, 0, 24)], [(0, 1, 2, 3)]), leire('#dfc9a6', .8, 1.6, .5), D, (0, 16, 0)); kna(ball(1.5, (-6.2, 15.2, 7.2), leire('#f7e2a8', .7), D, (1, .2, 1)), .08)
for y, z, m, a in ((13, 2.3, SNO, 1.6), (10.5, 1.3, GRESS[2], .9), (8, .7, GRESS[1], .6)): v = [(x * .5, 0, z + a * noise.noise((x * .11, y, 2))) for x in range(-46, 47)]; w_ = len(v); fas(ny(mesh(v + [(x, 0, -2) for x, _, _ in v] + [(x, .8, h) for x, _, h in v], [(i, i + 1, i + 1 + 2 * w_, i + 2 * w_) for i in range(w_ - 1)] + [(i + w_, i + w_ + 1, i + 1, i) for i in range(w_ - 1)]), m, D, (0, y, 0)), .12)
v, f = [], []
for j in range(41):
    for i in range(61): x = -15 + i * .5; y = -8 + j * .42; v.append((x, y, .16 * noise.noise((x * .5, y * .5, 7)) + (.05 * noise.noise((x * 2, y * 2, 1)))))
for j in range(40): f += [(j * 61 + i, j * 61 + i + 1, (j + 1) * 61 + i + 1, (j + 1) * 61 + i) for i in range(60)]
ny(mesh(v, f), GRESS[0], D); STRA = []
for i in range(150):
    x, y = random.uniform(-9, 9), random.uniform(-3.6, 7.5)
    if abs(x + .6) < 1.9 and y < -.9: continue
    g = tom(D, (x, y, 0)); STRA.append(g); [stav([(k * .06, 0, -.05), (k * .10, 0, .22), (k * .19, 0, .42 + .1 * (k % 2))], .035, GRESS[(i + k) % 3], g, (1, .8, .25), n=2) for k in (-1, 0, 1)]
TD = tann(D, .92); TD.location = (-.55, -2.4, .26); TD.rotation_euler = (.12, 0, -.2); PF = fisk(.52, FISK[0], D)
M = tom(D, (1.75, 1.9, 0), (0, 0, .0)); DEL = []
def del_(o, t0): DEL.append((o, t0, tuple(o.scale))); return o
KR = tom(M, (0, 0, 2.55)); kna(del_(ball(1, (.1, 0, 0), PELS[0], KR, (1.75, 1.08, 1.22)), 0), .10); kna(del_(ball(1, (-.75, 0, .72), PELS[0], KR, (1.05, .92, .95)), .14), .10); kna(del_(ball(1, (1.35, 0, -.12), PELS[0], KR, (.85, .92, 1.0)), .08), .08)
for i, (x, y) in enumerate(((-1.05, -.62), (-.95, .62), (1.35, -.6), (1.45, .6))): b = tom(M, (x, y, 0)); kna(dreid([(.46, 0), (.47, .12), (.40, .5), (.44, 1.1), (.60, 1.9)], PELS[2], b), .07); [ball(.10, (cos(a) * .40, sin(a) * .40, .09), BEIN, b) for a in (2.4, 3.14, 3.9)]; del_(b, .25 + i * .07)
HO = tom(KR, (-1.95, 0, .72)); del_(HO, .55); kna(ball(1, (0, 0, 0), PELS[1], HO, (.82, .78, .92)), .08); kna(ball(1, (.08, 0, .72), PELS[2], HO, (.58, .56, .50)), .08)
for k in (-1, 1): kna(ball(1, (.35, k * .80, .05), PELS[1], HO, (.30, .10, .42), (0, .2, k * .5)), .03); ball(.115, (-.60, k * .47, .18), GLIM, HO); ball(.075, (-.685, k * .505, .19), OY, HO); stav([(-.78, k * .36, .36), (-.70, k * .52, .40), (-.52, k * .64, .34)], .045, PELS[2], HO)
STOT = [del_(stav([(-.35, k * .42, -.45), (-.85, k * .62, -1.0), (-1.75, k * .85, -1.15), (-2.35, k * .72, -.55), (-2.35, k * .45, .05)], .155, BEIN, HO, (1, 1, .85, .6, .18)), .95) for k in (-1, 1)]
SN = kna(stav([(0, 0, 0)] * 7, .27, PELS[1], HO, (1.15, 1.05, .9, .75, .62, .52, .42)), .05)
for i in range(400):  # pels i flak av leire
    a = random.uniform(0, 2 * pi); h = random.uniform(-.85, .9); x = random.uniform(-1.55, 2.15); sx = 1.75 if x < 1.0 else 1.9; r = max(0, 1 - (x / 2.28) ** 2) ** .5; y = cos(a) * 1.08 * r; z = sin(a) * 1.22 * r + (.55 * math.exp(-((x + .75) / .7) ** 2) if sin(a) > 0 else 0)
    if sin(a) < -.75: continue
    o = ball(1, (x, y * 1.03, z * 1.02 - .10), PELS[i % 3], KR, (.10, .055, .30 + .22 * (z < 0)), (cos(a) * .45 * (1 if z > 0 else -.2), .15 + random.uniform(-.25, .25), 0), n=12); del_(o, .75 + (x + 1.6) * .22 + random.uniform(0, .15))
for i in range(110): a = random.uniform(-2.4, 2.4); o = ball(1, (.05 + .5 * cos(a * .6) * .4, sin(a) * .56, .75 + random.uniform(-.1, .4)), PELS[i % 3], HO, (.07, .06, .28), (sin(a) * .5, .3, 0), n=12)
HALE = del_(stav([(2.1, 0, .2), (2.45, 0, -.2), (2.5, 0, -.9)], .10, PELS[2], KR, (1, .8, 1.3)), .8)
flatelys((-7, -7, 8), (0, 1, 2), 1700, 4, '#ffdcae', D); flatelys((8, -6, 4), (1, 1, 2), 420, 5, '#bcd6ff', D); flatelys((5, 8, 8), (1.5, 2, 3), 900, 3, '#fff2dc', D); flatelys((0, 11, 9), (0, 16, 5), 600, 6, '#ffe9c8', D)
def sD(t):
    u = myk(26, 27, t); nei = kl((t - 27.4) * 4) * kl((29.3 - t) * 4); bort = myk(29.2, 30.0, t); PF.location = (mix(-2.15, -7.5, bort * bort), -2.55, .42 + .10 * abs(sin(t * 7)) * (bort > 0) * (bort < 1)); PF.rotation_euler = (0, .03, .42 * sin((t - 27.4) * 7.5) * nei + pi * myk(29.0, 29.5, t)); PF.children[2].rotation_euler.z = .3 * sin(t * 5); TD.rotation_euler.z = -.2 + .03 * sin(t)
    b = t - 29.85
    for o, t0, s in DEL: k = sprett(t0, t0 + .55, b); o.scale = [max(1e-4, x * k) for x in s]
    skjul(M, b < 0); pust = .03 * sin(t * 1.7); KR.location.z = 2.55 + pust; opp = myk(32.0, 32.9, t); HO.rotation_euler = (.05 * sin(t * 1.1), .10 * sin(t * .8) + .30 * opp, .16 * sin(t * .7) - .22); SN.hide_render = b < 1.0; k = kl((b - 1.0) / .4)
    P = [(-.55, 0, -.10)]; v = mix(-1.45, -2.0, 0)
    for i in range(6): v += mix(.02 + .16 * i * .3 + .07 * sin(t * 1.5 - i * .6), -(.05 + .21 * i * .55) , opp); d = .52 * k + .001; P.append((P[-1][0] + d * cos(v) , .05 * sin(t + i), P[-1][2] + d * sin(v)))
    boy(SN, P); [setattr(g, 'rotation_euler', (0, .16 * sin(t * 2 + i), 0)) for i, g in enumerate(STRA)]
    u = myk(29.4, 32.6, t); kamera(Vector((200, 0, 0)) + Vector(mix((-1.05, -7.4, 1.35), (-.75 + (t - 32) * .05, -11.6, 2.0), u)), Vector((200, 0, 0)) + Vector(mix((-1.15, -2, .58), (.25, 0, 2.15), u)), mix(48, 38, u), Vector((200, 0, 0)) + Vector(mix((-.6, -2.5, .6), (.6, -.2, 1.8), u)), mix(3.2, 5.6, u)); ut3 = 1 - myk(26.0, 28.2, t)
    if ut3: q3 = Vector((199.45, -2.4, .38)); kamera(KAM.location.lerp(q3 + Vector((0, -2.9, .28)), ut3), Vector((198.85, -2, .58)).lerp(q3, ut3), 48, Vector((199.4, -2.5, .6)).lerp(q3 + Vector((0, -.2, 0)), ut3), 3.2)
def bilde(t):
    t = math.floor(t * FPS + .01) / FPS; n = 0 if t < 16.3 else 1 if t < 26 else 2
    for i, o in enumerate((A, C, D)):
        if o.get('syn') != (i == n): skjul(o, i != n); o['syn'] = i == n
    (sA, sC, sD)[n](t)
for i, o in enumerate(bpy.data.objects): r = random.Random(i); o['sk'] = [float(x) for x in o.scale]; o['of'] = [r.uniform(-40., 40.) for _ in range(3)]
oppsett('#9fb6cc', .42); rendr(bilde, FPS, SLUTT)
