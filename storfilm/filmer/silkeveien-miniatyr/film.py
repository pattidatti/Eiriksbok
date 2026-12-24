"""Silkeveien som miniatyrby på et bord. Én modell, tre lange kamerabevegelser. 0 havna, 13 dekket med krukker, 20 torget, 32 silke og pepper."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'stiler')); from bl import *
random.seed(11); FPS = 24; SLUTT = 34.3; INST = {}
def mal(h, ru=.6, korn=.12, sk=6., bump=.12, metall=0., h2=None, stripe=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = ru; b.inputs['Metallic'].default_value = metall; c = hx(h); tc = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sk; n.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], n.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*(x * (1 - korn * 2) for x in c), 1); r.color_ramp.elements[1].color = (*(hx(h2) if h2 else (min(1, x * (1 + korn)) for x in c)), 1); L.new(n.outputs[0], r.inputs[0]); ut = r.outputs[0]
    if stripe: se = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], se.inputs[0]); w = N.new('ShaderNodeMath'); w.operation = 'MULTIPLY_ADD'; w.inputs[1].default_value = stripe[1]; w.inputs[2].default_value = 100.25; L.new(se.outputs[stripe[2]], w.inputs[0]); fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(w.outputs[0], fr.inputs[0]); gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .5; L.new(fr.outputs[0], gt.inputs[0]); mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(gt.outputs[0], mi.inputs[0]); L.new(ut, mi.inputs[6]); mi.inputs[7].default_value = (*hx(stripe[0]), 1); ut = mi.outputs[2]
    L.new(ut, b.inputs['Base Color'])
    if bump: bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump * 3; bu.inputs['Distance'].default_value = .012; L.new(n.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    return m
STEIN = mal('#d8c4a0', .8, .12, 9); STEIN2 = mal('#c4a97e', .85, .14, 7); PUSS = [mal(h, .8, .10, 5) for h in ('#efe0c2', '#e6c593', '#dda06c', '#f3e9d6', '#cf8358')]; TAK = mal('#b9532f', .7, .22, 8); TRE = mal('#8a5a34', .6, .2, 5); TRE2 = mal('#b98350', .6, .16, 6); MORK = mal('#3b2a20', .6, .2, 8); LEIR = mal('#c0683c', .55, .14, 7); LEIR2 = mal('#a4532f', .55, .14, 7); GULL = mal('#d9a441', .3, .06, 9, .03, 1.); ROD = mal('#b3261e', .55, .1, 5); BLA = mal('#2c5f8f', .6, .1, 5); GRONN = mal('#4d7a3a', .8, .25, 9); SYP = mal('#2f5434', .85, .3, 14, .3); HUD = [mal(h, .5, .04, 9, 0) for h in ('#d9a077', '#a9704a', '#75482f')]; HVIT = mal('#f4ecdc', .7, .05, 7); SEIL = mal('#efe0bd', .75, .06, 6, .1, stripe=('#b8402c', .55, 0)); KORN = mal('#e0b04a', .7, .2, 40, .3); OLJE = mal('#a88a12', .06, .05, 3, 0); PEPPER = mal('#241a16', .5, .4, 60, .4); DUK = [mal(a, .8, .05, 8, .05, stripe=(b, 2.4, 0)) for a, b in (('#f1e6cf', '#c23b2a'), ('#f1e6cf', '#2f6f9a'), ('#f3e4bf', '#d99a2b'), ('#efe6d2', '#4f8a52'))]; KLE = [mal(h, .75, .08, 9) for h in ('#efe6d4', '#c9563a', '#4e7fa3', '#d8a63c', '#7c5a86', '#7d9a5b', '#e9d3a9')]
def silke(h): m = mal(h, .22, .05, 3, 0); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value = .5; b.inputs['Specular IOR Level'].default_value = .9; b.inputs['Anisotropic'].default_value = .6; return m
SILKE = [silke(h) for h in ('#b0143c', '#e2b13c', '#12766f', '#6a2f8f', '#e8e0f0')]
VANN = bpy.data.materials.new('v'); VANN.use_nodes = True; N, L_ = VANN.node_tree.nodes, VANN.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*hx('#0f7f92'), 1); b.inputs['Roughness'].default_value = .07; g = N.new('ShaderNodeNewGeometry'); ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; L_.new(g.outputs[0], ad.inputs[0]); VT = ad.inputs[1]; pr = None
for sc, st in ((.9, .35), (3.2, .22)): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 3; L_.new(ad.outputs[0], n.inputs[0]); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = st; bu.inputs['Distance'].default_value = .10; L_.new(n.outputs[0], bu.inputs['Height']); (L_.new(pr, bu.inputs['Normal']) if pr else None); pr = bu.outputs[0]
L_.new(pr, b.inputs['Normal'])
def inst(navn, bygg):
    if navn not in INST: k = bpy.data.collections.new(navn); f = set(bpy.data.objects); r = tom(); bygg(r); [(k.objects.link(o), S.collection.objects.unlink(o)) for o in set(bpy.data.objects) - f]; INST[navn] = k
    return INST[navn]
def sett(navn, bygg, sted, rot=0., s=1., far=None): k = inst(navn, bygg); o = bpy.data.objects.new('i', None); S.collection.objects.link(o); o.instance_type = 'COLLECTION'; o.instance_collection = k; o.location = sted; o.rotation_euler = (0, 0, rot); o.scale = (s,) * 3; o.parent = far; return o
def amfora(m): return lambda r: (dreid([(.02, 0), (.05, .05), (.15, .30), (.185, .52), (.17, .66), (.08, .76), (.065, .92), (.09, .97), (.09, 1.0), (.055, 1.0), (.05, .9)], m, r, n=28), [stav([(k * .07, 0, .93), (k * .20, 0, .88), (k * .17, 0, .66)], .022, m, r, n=2) for k in (-1, 1)], dreid([(.055, .98), (.05, 1.03)], TRE2, r, n=16))
AMF = lambda *a, **k: sett('amf%d' % random.randint(0, 1), amfora(random.choice((LEIR, LEIR2))), *a, **k)
def korg(inn): return lambda r: (dreid([(.20, 0), (.27, .22), (.29, .24), (.25, .25), (.24, .2)], TRE2, r, n=24), [stav([(rr * cos(a), rr * sin(a), z) for a in [2 * pi * i / 20 for i in range(20)]], .014, MORK, r, lukket=True, n=1) for rr, z in ((.225, .07), (.25, .14), (.28, .22))], ball(.25, (0, 0, .2), inn, r, (1, 1, .42)))
def frukt(h, r0, n): m = mal(h, .4, .15, 9, .03); return lambda r: (korg(MORK)(r), [ball(r0, (.17 * random.random() ** .5 * cos(i * 2.4), .17 * random.random() ** .5 * sin(i * 2.4), .28 + .10 * random.random()), m, r, n=12) for i in range(n)])
VARE = [('kkorn', korg(KORN)), ('kpep', korg(PEPPER)), ('kap', frukt('#e08a24', .06, 22)), ('kfik', frukt('#5c2f52', .05, 26)), ('kolv', frukt('#6f7a2c', .036, 40)), ('kgra', frukt('#b3282d', .065, 18))]
def mannr(k, h, m2=None, arm=0): # hele figuren 1 høy
    def f(r):
        kl_ = KLE[k]; dreid([(.15, 0), (.17, .02), (.14, .35), (.115, .58), (.13, .74), (.10, .80), (.05, .83)], kl_, r, n=20, sk=(1, .78, 1)); ball(.088, (0, 0, .915), HUD[h], r, (1, 1, 1.12), n=20); ball(.094, (0, .018, .945), MORK if (k + h) % 3 else TRE, r, (1, 1, .92), n=20); stav([(-.10, -.07, .78), (.03, -.13, .55), (.13, -.02, .42)], .035, KLE[(k + 2) % 7] if not m2 else m2, r, n=2)
        for x in (-1, 1): ball(.045, (x * .06, -.05, .015), HUD[h], r, (1, 1.6, .6), n=12); a = [(x * .12, 0, .74), (x * .17, -.03, .56), (x * .13, -.16, .50)] if not (arm and x > 0) else [(.12, 0, .74), (.22, -.06, .82), (.21, -.10, 1.03)]; stav(a, .034, kl_, r, (1.2, 1, .8), n=2); ball(.034, a[-1], HUD[h], r, n=12)
    return f
def folk(sted, rot=0., k=None, far=None, s=.62, arm=0): k = random.randrange(7) if k is None else k; h = random.randrange(3); return sett('f%d%d%d' % (k, h, arm), mannr(k, h, arm=arm), sted, rot, s, far)
def takflate(w, d, h, m, far, z):  # saltak med takstein
    a = math.atan2(h, d / 2); l = math.hypot(d / 2, h) + .10
    for k in (-1, 1):
        t = tom(far, (0, k * d / 4, z + h / 2), (-k * a, 0, 0)); kasse((w + .16, l, .05), (0, 0, 0), m, t, f=.01, n=1); nn = int((w + .1) / .12); [stav([(-w / 2 - .02 + i * (w + .04) / nn, -l / 2, .03), (-w / 2 - .02 + i * (w + .04) / nn, l / 2, .03)], .032, m, t, n=1, glatt=False) for i in range(nn + 1)]
    stav([(-w / 2 - .09, 0, z + h + .05), (w / 2 + .09, 0, z + h + .05)], .05, m, far, n=1, glatt=False)
def hus(w, d, h, p, etg=2, butikk=False):
    def f(r):
        kasse((w, d, h), (0, 0, h / 2), PUSS[p], r, f=.02, n=2); kasse((w + .06, d + .06, .14), (0, 0, .07), STEIN2, r, f=.02, n=2); takflate(w, d + .2, .34 * d, TAK, r, h); [ny(mesh([(x, -d / 2, h), (x, d / 2, h), (x, 0, h + .34 * d - .03)], [(0, 1, 2)]), PUSS[p], r) for x in (-w / 2, w / 2)]
        for e in range(etg):
            z = .42 + e * (h - .3) / etg; nn = max(1, int(w / .55))
            for i in range(nn):
                x = (i + .5) * w / nn - w / 2
                if e == 0 and i == nn // 2: kasse((.30, .06, .58), (x, -d / 2, .30), MORK, r, f=.03); kasse((.40, .09, .07), (x, -d / 2 - .01, .62), STEIN, r, f=.01, n=1); continue
                kasse((.20, .05, .27), (x, -d / 2, z + .08), MORK, r, f=.02); [kasse((.09, .03, .28), (x + k * .15, -d / 2 - .02, z + .08), (BLA, GRONN, ROD, TRE)[p % 4], r, (0, 0, k * .25), f=.008, n=1) for k in (-1, 1)]; kasse((.28, .10, .04), (x, -d / 2 - .02, z - .08), STEIN, r, f=.01, n=1)
    return f
def soyle(h): return lambda r: (dreid([(.15, 0), (.15, .05), (.12, .07), (.13, .11), (.10, .14), (.095, h * .5), (.085, h - .16), (.12, h - .10), (.12, h - .06)], HVIT, r, n=20), kasse((.27, .27, .06), (0, 0, h - .03), HVIT, r, f=.01, n=1))
def tempel(r):
    for i in range(4): kasse((3.9 - i * .24, 2.7 - i * .24, .10), (0, 0, .05 + i * .10), HVIT, r, f=.015, n=1)
    kasse((2.3, 1.5, 1.5), (0, .2, 1.1), PUSS[3], r, f=.02, n=1); kasse((.5, .1, 1.05), (0, -.56, .92), MORK, r, f=.03); [soyle(1.55)(tom(r, (x, y, .4))) for x in [-1.35 + i * .54 for i in range(6)] for y in (-.95, .95)]; [soyle(1.55)(tom(r, (x, y, .4))) for x in (-1.35, 1.35) for y in (-.32, .32)]; kasse((3.05, 2.2, .20), (0, 0, 2.04), HVIT, r, f=.02, n=1); kasse((3.15, 2.3, .06), (0, 0, 2.17), GULL, r, f=.01, n=1); t = tom(r, (0, 0, 0), (0, 0, pi / 2)); takflate(2.25, 3.2, .62, TAK, t, 2.20); fas(ny(mesh([(-1.5, -1.08, 2.2), (1.5, -1.08, 2.2), (0, -1.08, 2.76)], [(0, 1, 2)]), HVIT, r), .01); ball(.12, (0, -1.10, 2.40), GULL, r, (1, .4, 1), n=16)
def sypress(r): dreid([(.03, 0), (.03, .2)], TRE, r, n=8); o = dreid([(.05, .15), (.17, .4), (.19, .8), (.13, 1.4), (.05, 1.85), (.01, 2)], SYP, r, n=18); d = o.modifiers.new('d', 'DISPLACE'); d.strength = .10; tt = bpy.data.textures.new('s', 'CLOUDS'); tt.noise_scale = .10; d.texture = tt; o.modifiers.new('s', 'SUBSURF').render_levels = 1; o.modifiers.move(1, 0)
def pinje(r): stav([(0, 0, 0), (.05, 0, .7), (-.02, .02, 1.4)], .07, TRE, r, (1.2, .8, .6), n=2); [ball(rr, (x, y, z), GRONN, r, (1.2, 1.2, .5), n=16) for x, y, z, rr in ((0, 0, 1.55, .50), (.42, .1, 1.45, .36), (-.4, -.1, 1.48, .38), (.05, -.35, 1.45, .34), (0, .38, 1.5, .34))]
def kiste(r): kasse((.42, .30, .26), (0, 0, .13), TRE2, r, f=.01, n=1); [kasse((.05, .32, .28), (x, 0, .13), MORK, r, f=.005, n=1) for x in (-.15, .15)]
def sekk(r): dreid([(.10, 0), (.17, .05), (.18, .18), (.13, .32), (.05, .37), (.09, .42)], KLE[6], r, n=20)
# ---- landet
def bod(d, varer):
    def f(r):
        [stav([(x, y, 0), (x, y, 1.0 if y < 0 else 1.22)], .03, TRE, r, n=1, glatt=False) for x in (-.62, .62) for y in (-.42, .42)]; n = 20; v = [(-.72 + 1.44 * i / n, y, 1.0 + (y + .5) * .24 + .015 * sin(i * 1.9) - .03 * (1 - abs(y) * 2)) for y in (-.55, 0, .52) for i in range(n + 1)]; v += [(-.72 + 1.44 * i / n, -.56, .87 + .035 * (i % 2)) for i in range(n + 1)]; q = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(2) for i in range(n)] + [(i, 3 * (n + 1) + i, 3 * (n + 1) + i + 1, i + 1) for i in range(n)]; o = ny(mesh(v, q), DUK[d], r); o.modifiers.new('s', 'SOLIDIFY').thickness = .012
        kasse((1.24, .55, .05), (0, -.12, .42), TRE2, r, f=.01, n=1); [kasse((.05, .45, .4), (x, -.12, .2), TRE, r, f=.01, n=1) for x in (-.5, .5)]
        for i, w in enumerate(varer):
            t = tom(r, (-.40 + i * .40, -.14, .45)); t.scale = (.62,) * 3
            if w == 'silke': [stav([(-.22, -.1 + k * .17, .07 + (.13 if k == 2 else 0) - (.0)), (.24, -.1 + (k % 2) * .17, .07 + (.13 if k == 2 else 0))], .078, SILKE[(k + i) % 5], t, n=3, glatt=False) for k in range(3)]
            else: dict(VARE)[w](t)
    return f
def grunn(pkt, z0, z1, m): n = len(pkt); return fas(ny(mesh([(x, y, z0) for x, y in pkt] + [(x, y, z1) for x, y in pkt], [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]), m, glatt=False), .04, 2)
ny(mesh([(-30, -16, 0), (30, -16, 0), (30, 26, 0), (-30, 26, 0)], [(0, 1, 2, 3)]), VANN)
grunn([(-14, 1.2), (13, 1.2), (13, 22), (-14, 22)], -.6, .40, STEIN2); random.seed(4)
for i in range(46): kasse((.56, .34, .13), (-13.5 + i * .58, 1.32, .42), STEIN, f=.03, n=2)
for x in range(34):
    for y in range(8): random.random() < .93 and kasse((.40 + random.random() * .05, .40, .05), (-8 + x * .47, 1.8 + y * .46, .40 + random.random() * .012), (STEIN, STEIN2, PUSS[1])[random.randrange(3) if random.random() < .3 else 0], rot=(0, 0, random.uniform(-.04, .04)), f=.015, n=1)
for x in range(25):
    for y in range(14): kasse((.50, .50, .05), (-3.2 + x * .53, 5.7 + y * .53, .41), STEIN if (x + y) % 2 else PUSS[4], f=.012, n=1)
kasse((1.3, 4.2, .22), (-2.2, -.6, .36), TRE2, f=.03); [dreid([(.09, -.8), (.09, .62)], TRE, None, (-2.2 + k * .66, -2.6 + i * 1.3, 0), n=12) for k in (-1, 1) for i in range(4)]
H = [(-7.4, 6.4, 1.7, 1.3, 1.9, 0, 0), (-5.5, 6.6, 1.4, 1.2, 1.5, 2, 0), (-7.0, 9.0, 1.5, 1.3, 2.3, 1, .1), (-5.0, 9.4, 1.9, 1.3, 1.8, 4, 0), (-9.6, 7.0, 1.8, 1.4, 1.6, 1, .1), (-9.4, 9.9, 1.6, 1.4, 2.1, 3, 0), (11.2, 6.4, 1.7, 1.3, 1.9, 1, -.2), (11.4, 8.8, 1.9, 1.4, 1.6, 2, -.1), (-2.6, 14.6, 1.8, 1.3, 1.9, 1, 0), (-.4, 15.0, 1.5, 1.2, 1.5, 4, 0), (7.4, 14.8, 1.8, 1.3, 2.0, 0, 0), (9.6, 14.4, 1.6, 1.3, 1.6, 2, 0), (-5.2, 12.8, 1.8, 1.3, 2.2, 0, .1), (-8.2, 13.4, 1.8, 1.4, 1.7, 2, 0), (12.0, 12.0, 1.8, 1.4, 2.0, 3, 0), (-11.8, 12, 1.8, 1.4, 1.9, 0, 0)]
for i, (x, y, w, d, h, p, r) in enumerate(H): sett('hus%d' % i, hus(w, d, h, p, 2 if h < 2.1 else 3), (x, y, .40), r)
sett('tempel', tempel, (3.4, 15.2, .4), 0, 1.25); o = grunn([(-14, 17), (-8, 18.4), (0, 18), (7, 18.8), (13, 17.4), (13, 22), (-14, 22)], .3, 1.0, GRONN)
for i in range(46): x = random.uniform(-13, 12.6); y = random.uniform(16.4, 21); (abs(x - 3.4) > 2.9 or y > 17.8) and sett('syp' if i % 3 else 'pin', sypress if i % 3 else pinje, (x, y, .5 + .4 * (y > 18.4)), i, random.uniform(.8, 1.3))
for x, y in ((-4.0, 5.6), (-8.6, 5.3), (10.2, 4.9), (-3.4, 11.6), (10.2, 11.4), (-1.0, 13.3), (8.2, 13.2)): sett('syp' if x < 0 else 'pin', sypress if x < 0 else pinje, (x, y, .42), x, .95)
for x0 in (-3.0, 9.6): [sett('soy', soyle(1.7), (x0, 5.8 + i * .85, .43)) for i in range(9)]; kasse((.34, 7.3, .16), (x0, 9.2, 2.2), HVIT, f=.02); kasse((.42, 7.4, .06), (x0, 9.2, 2.31), GULL, f=.01, n=1)
BO = [(.0, 7.2, .25, 0, ('kap', 'kfik', 'kgra')), (2.1, 6.9, .05, 1, ('kkorn', 'kolv', 'kfik')), (4.4, 6.9, -.05, 2, ('silke', 'silke', 'silke')), (6.7, 7.3, -.25, 3, ('kpep', 'kkorn', 'kpep')), (-.9, 9.7, .5, 2, ('kolv', 'kgra', 'kap')), (7.7, 9.8, -.5, 0, ('kfik', 'silke', 'kap')), (2.0, 10.2, 0, 3, ('kgra', 'kpep', 'kkorn')), (4.8, 10.2, 0, 1, ('kap', 'silke', 'kolv'))]
for i, (x, y, r, d, w) in enumerate(BO): sett('bod%d' % i, bod(d, w), (x, y, .43), r, 1.05); folk((x - .1, y + .36, .43), 0); [sett(*VARE[(i + k) % 6], (x - .5 + k * .5, y - .85, .43), 0, .72) for k in range(3) if i not in (2, 3)]
fo = tom(None, (3.4, 8.6, .43)); [dreid(p, m, fo, n=40) for p, m in (([(.70, 0), (.74, .08), (.66, .10), (.66, .30), (.72, .34), (.60, .34), (.58, .2)], HVIT), ([(.59, .27), (.01, .275)], VANN), ([(.10, .1), (.07, .5), (.28, .62), (.30, .66), (.05, .64), (.05, .8), (.01, .82)], HVIT))]
GA = [(folk((0, 0, .43)), random.uniform(0, 6.28), random.uniform(1.1, 3.6), random.uniform(.10, .19) * random.choice((-1, 1)), i) for i in range(26)]
for i in range(11): x = -7 + i * 1.5 + random.uniform(-.3, .3); abs(x + 2.2) > .9 and (folk((x, random.uniform(2.6, 4.6), .43), random.uniform(-3, 3)), [AMF((x + .5 + k * .33, 1.95 + random.random() * .15, .43), k, .62) for k in range(random.randint(1, 3))], sett('kis' if i % 2 else 'sek', kiste if i % 2 else sekk, (x - .4, 2.0, .43), i * .4, .95))
VINK = [folk((-1.95, -1.2, .47), 1.2, 1, arm=1), folk((-2.5, -.1, .47), .9, 3)]
# ---- skipet, baugen mot +x
SK = tom(); sn = []; de = []
for i in range(31):
    u = i / 30; x = -3.4 + 6.8 * u; b_ = 1.18 * max(.02, 1 - abs(2 * u - 1.0) ** 2.7) ** .75; sh = .95 + .95 * abs(2 * u - 1) ** 2.6; k0 = -.75 + 1.05 * abs(2 * u - 1) ** 3; sn.append([(x + (.35 if u > .5 else -.2) * abs(w) * abs(2 * u - 1) ** 3, b_ * (abs(w) ** .48) * (1 if w > 0 else -1), k0 + (sh - k0) * abs(w) ** 1.5) for w in [j / 8 - 1 for j in range(17)]])
SKR = mal('#7a4526', .5, .18, 5, .1); o = ny(mesh([p for s in sn for p in s], [(j * 17 + i, j * 17 + i + 1, (j + 1) * 17 + i + 1, (j + 1) * 17 + i) for j in range(30) for i in range(16)]), SKR, SK); o.modifiers.new('s', 'SOLIDIFY').thickness = .09
for w, m, r in ((0, GULL, .05), (1, TRE2, .035), (2, MORK, .028), (3, TRE2, .026)): [stav([Vector(s[w if k < 0 else 16 - w]) + Vector((0, k * .03, .02 if not w else 0)) for s in sn], r, m, SK, n=2) for k in (-1, 1)]
ny(mesh([(x_, k * b2, .52) for x_, b2 in [(s[8][0], abs(s[3][1]) * .97) for s in sn[2:29]] for k in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(26)]), TRE2, SK); [kasse((5.4, .015, .02), (0, y, .53), MORK, SK, f=.002, n=1) for y in [-.9 + i * .15 for i in range(13)]]
stav([(-3.5, 0, 1.6), (-3.9, 0, 2.2), (-3.75, 0, 2.75), (-3.3, 0, 2.85), (-3.25, 0, 2.6)], .10, GULL, SK, (1.3, 1.1, .8, .5, .3)); stav([(3.5, 0, 1.55), (3.9, 0, 1.95), (4.0, 0, 2.3)], .09, GULL, SK, (1.2, .9, .5)); [ball(.10, (3.05, k * .52, 1.42), HVIT, SK, (1, .4, 1), n=16) for k in (-1, 1)]; [ball(.055, (3.07, k * .56, 1.42), MORK, SK, (1, .4, 1), n=16) for k in (-1, 1)]
kasse((1.0, 1.1, .62), (-2.35, 0, .95), PUSS[1], SK, f=.03); t = tom(SK, (-2.35, 0, 0), (0, 0, 0)); takflate(1.0, 1.25, .28, TAK, t, 1.27); kasse((.28, .05, .4), (-1.84, 0, .8), MORK, SK, (0, 0, pi / 2), f=.02); stav([(.35, 0, .5), (.35, 0, 5.1)], .075, TRE, SK, (1.2, .7), glatt=False)
SE = tom(SK, (.35, 0, 0), (0, 0, .30)); stav([(0, -1.9, 4.45), (0, 1.9, 4.45)], .055, TRE, SE, glatt=False); v = []; n, m_ = 24, 14
for j in range(m_ + 1):
    for i in range(n + 1): a, c_ = i / n * 2 - 1, j / m_; v.append((.10 + .62 * (1 - a * a * .8) * sin(pi * (.12 + .80 * c_)), a * (1.80 - .12 * sin(pi * c_)), 4.38 - 2.65 * c_ + .16 * (1 - a * a) * c_))
sm = ny(mesh(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m_) for i in range(n)]), mal('#efe0bd', .75, .06, 6, .1, stripe=('#b8402c', .72, 1)), SE); sm.modifiers.new('s', 'SOLIDIFY').thickness = .02
for a, b_ in (((.35, 0, 5.0), (3.3, 0, 1.6)), ((.35, 0, 5.0), (-3.2, 0, 1.7)), ((.35, 0, 4.7), (-.4, 1.1, 1.0)), ((.35, 0, 4.7), (-.4, -1.1, 1.0)), ((.35, 0, 4.7), (.1, 1.15, 1.0)), ((.35, 0, 4.7), (.1, -1.15, 1.0))): stav([a, b_], .014, MORK, SK, glatt=False, n=1)
kasse((.26, .03, .5), (.18, 0, 5.05), ROD, SK, (0, 0, .2), f=.01, n=1); random.seed(9)
LUKK = []
for i in range(15):
    for j in range(5):
        x, y = -1.45 + i * .31 + (j % 2) * .1, (j - 2) * .34
        if abs(x - .35) < .22 and abs(y) < .2 or abs(y) > 1.0 * (1 - (x / 3.6) ** 2) or x > 2.6 or (.72 < x < 1.68 and y < -.4): continue
        AMF((x, y, .55), random.uniform(0, 3), .86, SK)
AP = [tom(SK, (.98, -.74, .56), (0, 0, 0)), tom(SK, (1.42, -.72, .56), (0, 0, 0))]  # to åpne krukker foran: korn og olje
for r_, inn in zip(AP, (KORN, OLJE)): dreid([(.10, 0), (.17, .08), (.235, .30), (.22, .46), (.15, .54), (.165, .58), (.185, .60), (.16, .60), (.14, .55), (.13, .50)], LEIR, r_, n=40); ball(.15, (0, 0, .545), inn, r_, (1, 1, .28 if inn is KORN else .04)); r_.scale = (.86,) * 3
KD = [ball(random.uniform(.010, .017), (0, 0, 0), KORN, SK, (1, 1, 1.5), n=8) for _ in range(40)]
MA = [folk((-1.55, .35, .55), 1.2, 2, SK), folk((2.75, .0, .62), 1.5, 0, SK, arm=1), folk((-2.9, .55, .75), 1.3, 4, SK)]; STY = stav([(-3.1, -.75, 1.6), (-3.5, -1.0, .3), (-3.7, -1.1, -.6)], .06, TRE, SK, (.8, 1, 2.2)); SKUM = [ball(.1, (0, 0, 0), HVIT, SK, (2.2, .5, .16), n=12) for _ in range(20)]
# småbåter
def jolle(r): loft([[(x, .26 * (1 - abs(x / .72) ** 2.4) * w_ + .001 * w_, .02 + .20 * abs(w_) ** 1.6 + .12 * abs(x) ** 3) for w_ in (-1, -.8, -.5, 0, .5, .8, 1)] for x in [-.7 + i * .1 for i in range(15)]], BLA, r); kasse((.12, .40, .03), (0, 0, .2), TRE2, r, f=.005, n=1)
JO = [sett('jol', jolle, p, r) for p, r in (((-6.6, .4, .02), .3), ((4.6, .5, .02), -.2), ((6.2, .55, .02), .1), ((-9.4, -2.0, .02), .8))]; folk((-9.4, -2.0, .18), .8, 5, s=.5)
MAAKE = []
for i in range(4): t = tom(); ball(.07, (0, 0, 0), HVIT, t, (1.6, .7, .7), n=12); vg = [tom(t), tom(t)]; [ny(mesh([(-.05, 0, 0), (.07, 0, 0), (.02, k * .20, .04), (-.05, k * .34, 0), (-.04, k * .18, .03)], [(0, 1, 2, 4), (4, 2, 3)]), HVIT, w_) for k, w_ in zip((-1, 1), vg)]; MAAKE.append((t, vg, i))
# ---- romeren i silke, foran silkeboden
RO = tom(None, (4.05, 5.35, .43), (0, 0, .12)); RO.scale = (.34,) * 3; k_ = 1.0; n, m_ = 64, 20; v = []
for j in range(m_ + 1):
    z = 1.52 * (1 - j / m_); r_ = mix(.16, .43, (j / m_) ** .8) + .03 * exp if (exp := 0) else mix(.17, .42, (j / m_) ** 1.1)
    for i in range(n): a = 2 * pi * i / n; f_ = 1 + (.10 * sin(a * 11 + j * .12) + .05 * sin(a * 5)) * (j / m_) ** .7; v.append((r_ * f_ * cos(a), r_ * f_ * .78 * sin(a), z))
ny(mesh(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m_) for i in range(n)]), SILKE[0], RO); ball(.20, (0, 0, 1.48), SILKE[0], RO, (1.15, .8, .55)); RH = tom(RO, (0, 0, 1.82)); ball(.165, (0, 0, 0), HUD[0], RH, (.95, 1, 1.15)); dreid([(.07, -.28), (.065, -.08)], HUD[0], RH, n=20); HA_ = mal('#6b452a', .6, .2, 12, .2); ball(.175, (0, .03, .055), HA_, RH, (.99, 1, 1.02)); [ball(.05, (.155 * sin(a), -.155 * cos(a) + .01, .125), HA_, RH, n=12) for a in (-1.1, -.7, -.3, .1, .5, .9, 1.25)]
for k in (-1, 1): ball(.028, (k * .06, -.150, .015), HVIT, RH, (1, .5, .8), n=16); ball(.017, (k * .06, -.164, .015), MORK, RH, (1, .5, 1), n=12); stav([(k * .03, -.168, .065), (k * .065, -.166, .078), (k * .10, -.145, .06)], .009, HA_, RH, n=2); ball(.035, (k * .16, 0, -.01), HUD[0], RH, (.5, 1, 1.3), n=12)
ball(.030, (0, -.172, -.025), HUD[0], RH, (.8, 1, 1.3), n=16); stav([(-.055, -.145, -.085), (0, -.160, -.098), (.055, -.145, -.082)], .009, ROD, RH, n=2)
v = []; n = 40  # silkesjal over skulderen
def sjal(t):
    v = []
    for i in range(61):
        u = i / 60; a = mix(-2.3, 1.1, u); z = 1.50 - .55 * abs(u - .5) * 1.4 - .30 * u
        for j in range(9): q = j / 8 - .5; r_ = .24 + .12 * abs(u - .5) + .015 * sin(j * 2.4 + u * 9) + .10 * max(0, u - .75) * (1 + sin(t * 2 + u * 9)); v.append((r_ * 1.18 * sin(a), -r_ * cos(a) * .95, z + q * .26 + .02 * sin(u * 14 + j)))
    return v
SJ = ny(mesh(sjal(0), [(i * 9 + j, i * 9 + j + 1, (i + 1) * 9 + j + 1, (i + 1) * 9 + j) for i in range(60) for j in range(8)]), SILKE[1], RO); SJ.modifiers.new('s', 'SOLIDIFY').thickness = .012; SJ.modifiers.new('ss', 'SUBSURF').render_levels = 1
AR = [stav([(0, 0, 0)] * 4, .062, SILKE[0], RO, (1.25, 1.1, .95, .85)) for _ in 'ab']; HN = [tom(RO), tom(RO)]
for k, h in zip((-1, 1), HN): ball(.052, (0, 0, 0), HUD[0], h, (.9, 1.2, .8), n=16); [ball(.018, (x, -.055, -.005), HUD[0], h, (.9, 2.0, .9), n=10) for x in (-.030, -.010, .012, .032)]; stav([(.05 * cos(a), .045 + .01 * sin(a), .045 * sin(a)) for a in [i * .5 for i in range(13)]], .011, GULL, h, n=2)
FAT = tom(RO, (.62, -.52, .82)); dreid([(.10, 0), (.24, .05), (.27, .09), (.255, .09), (.22, .06)], GULL, FAT, n=40); [ball(random.uniform(.030, .040), (.17 * random.random() ** .5 * cos(i * 2.4), .17 * random.random() ** .5 * sin(i * 2.4), .085), HVIT, FAT, (1.4, 1, .7), n=12) for i in range(18)]; bord = tom(RO, (.62, -.52, 0)); dreid([(.36, .74), (.38, .77), (.38, .80), (.36, .82)], HVIT, bord, n=48); dreid([(.20, 0), (.20, .04), (.06, .09), (.05, .7), (.16, .75)], HVIT, bord, n=32); PSK = tom(RO, (.90, -.40, .82)); dreid([(.05, 0), (.10, .03), (.12, .09), (.10, .09), (.06, .05)], LEIR, PSK, n=32); ball(.095, (0, 0, .07), PEPPER, PSK, (1, 1, .5), n=20)
PK = [ball(random.uniform(.007, .012), (0, 0, 0), PEPPER, RO, n=8) for _ in range(46)]
flatelys((-14, -12, 17), (1, 5, 0), 9500, 2.6, '#ffdca8'); flatelys((14, -8, 12), (2, 5, 0), 1700, 9, '#a9cdf5'); flatelys((2, 24, 12), (2, 6, 1), 2600, 8, '#ffe8c8'); rl = flatelys((3.3, 4.4, 1.55), (4.1, 5.3, .95), 9, .5, '#ffe6c4')
kasse((60, .2, 34), (0, 30, 8), mal('#a8cfd8', .9, .05, .2, 0), f=.01, n=1)
TUR = [(-.6, (-4.4, -14.2, 4.3), (-3.6, 2.2, 1.85), (-3, -3, 1.4), 40, .9), (8.6, (.6, -13.2, 3.4), (1.7, 1.4, 2.25), (2.6, -2, 1.4), 42, .9), (14.6, (4.62, -3.85, 2.20), (4.12, -2.0, .97), (4.2, -2.1, 1.05), 48, .8), (17.2, (4.70, -3.80, 2.24), (4.16, -1.98, .98), (4.2, -2.1, 1.05), 48, .8), (19.6, (6.2, -1.6, 3.7), (4.3, 5.2, .9), (4.2, 5.6, .8), 40, .8), (21.6, (4.7, .9, 4.1), (3.7, 8.2, .5), (3.8, 7.6, .8), 36, .9), (24.6, (3.9, 2.9, 2.35), (4.0, 6.7, .85), (4.1, 6.2, .9), 38, 1.0), (28.0, (4.06, 4.12, 1.04), (4.15, 5.38, .905), (4.10, 5.27, .95), 45, 2.0), (34.6, (4.12, 4.20, 1.03), (4.16, 5.38, .905), (4.10, 5.27, .95), 46, 2.0)]
def tur(t):
    """Myk kurve gjennom alle punktene, uten å skyte over og uten stopp der det ikke er meningen."""
    K = [[k[0], *k[1], *k[2], *k[3], k[4], k[5]] for k in TUR]; i = max(0, min(len(K) - 2, sum(k[0] <= t for k in K) - 1)); ut = []
    for c in range(1, 12):
        d = [(K[a + 1][c] - K[a][c]) / (K[a + 1][0] - K[a][0]) for a in range(len(K) - 1)]; sl = lambda a: 0 if a in (0, len(K) - 1) or d[a - 1] * d[a] <= 0 else 2 * d[a - 1] * d[a] / (d[a - 1] + d[a]); h = K[i + 1][0] - K[i][0]; u = (t - K[i][0]) / h
        ut.append((2 * u ** 3 - 3 * u ** 2 + 1) * K[i][c] + (u ** 3 - 2 * u ** 2 + u) * h * sl(i) + (3 * u ** 2 - 2 * u ** 3) * K[i + 1][c] + (u ** 3 - u ** 2) * h * sl(i + 1))
    return ut[0:3], ut[3:6], ut[6:9], ut[9:11]
def bilde(t):
    VT.default_value = (t * .10, t * .16, t * .12)
    u = kl(t / 12.5); inn = 1 - (1 - u) ** 2.2; kai = Vector((3.0, -1.35, -.02)); SK.location = Vector((-11.5, -4.4, 0)).lerp(kai, inn); fart = (1 - u) ** 1.2; SK.location.z = .02 * sin(t * 1.3) - .05; SK.rotation_euler = (.022 * sin(t * 1.0), .014 * sin(t * 1.3 + 1), .16 * (1 - inn) ** 1.2 * 1.6)
    for i, o in enumerate(SKUM): s_ = i % 2 * 2 - 1; q = (i // 2 / 10 + t * .35 * (fart + .02)) % 1; o.location = (3.2 - q * 7.4, s_ * (.35 + .95 * min(1, q * 2.2) + .3 * q), .05); r_ = fart * .11 * (1 - q * .7) + .0001; o.scale = (r_ * 2.6, r_ * .7, r_ * .3)
    for i, o in enumerate(JO): o.location.z = .02 + .02 * sin(t * 1.5 + i); o.rotation_euler.x = .05 * sin(t * 1.2 + i * 2)
    for t_, vg, i in MAAKE: a = t * .35 + i * 1.7; t_.location = (-1 + 5.5 * cos(a), 1.2 + 3.4 * sin(a), 3.9 + .5 * i + .3 * sin(t * .8 + i)); t_.rotation_euler = (0, 0, a + pi / 2); [setattr(w_, 'rotation_euler', (k * .5 * sin(t * 7 + i * 2), 0, 0)) for k, w_ in zip((-1, 1), vg)]
    for o in VINK[:1] + MA[1:2]: o.rotation_euler.y = .07 * sin(t * 5)
    for o, a0, r_, v_, i in GA:
        a = a0 + t * v_; st = abs(sin(t * 6 + i)) * .025; x, y = 3.4 + r_ * 1.25 * cos(a), 8.6 + r_ * .62 * sin(a)
        if r_ < 1.2: x, y = 3.4 + 1.3 * cos(a), 8.6 + 1.1 * sin(a)
        o.location = (x, y, .43 + st); o.rotation_euler = (0, .05 * sin(t * 6 + i), math.atan2(cos(a) * .62 * v_, -sin(a) * 1.25 * v_) + pi / 2); o.hide_render = abs(x - 4.0) < 1.3 and y < 7.4
    for i, o in enumerate(KD): q = (t * 1.1 + i / 40) % 1; o.location = (.98 + .03 * sin(i * 5), -.74 + .03 * cos(i * 3), 2.05 - q * q * 1.02); o.hide_render = not 12.6 < t < 16.6
    # romeren
    hv = kl((t - 24.6) / .1); RH.rotation_euler = (.14 * myk(27.2, 28.0, t) + .02 * sin(t), .03 * sin(t * .9), mix(-.35, .42, myk(27.0, 28.0, t))); RO.rotation_euler.z = .12 + mix(-.35, .06, myk(25.0, 27.2, t)) + .02 * sin(t * .7)
    if t > 24: [setattr(a, 'co', b_) for a, b_ in zip(SJ.data.vertices, sjal(t))]; SJ.data.update()
    str_ = myk(28.0, 28.8, t); sk_ = sin((t - 29) * 13) * .035 * kl(t - 28.9) * kl((31.6 - t) * 2); hh = Vector(mix((.34, -.38, 1.02), (.62, -.52, 1.36), str_)) + Vector((sk_, 0, abs(sk_) * .5)); vh = Vector(mix((-.22, -.36, 1.12), (-.24, -.36, 1.08), str_))
    for a, h, p, k in zip(AR, HN, (vh, hh), (-1, 1)): s_ = Vector((k * .20, 0, 1.47)); al = Vector((k * .38, -.10, 1.08 + .12 * (k > 0) * str_)); boy(a, [s_, al, al.lerp(p, .6), p]); h.location = p; h.rotation_euler = (-.2, 0, k * -.3)
    for i, o in enumerate(PK): q = ((t - 28.9) * 1.25 + i / 46) ; p_ = q % 1; o.location = hh + Vector((.035 * sin(i * 7) + .02, -.06 + .03 * cos(i * 5), -.05 - p_ * p_ * .42)); o.hide_render = not (0 < q and 28.9 < t < 32.2)
    # kamera
    p, m, fo_, (mm, f) = tur(t)
    kamera(p, m, mm, fo_, f); rl.data.energy = 9 * myk(23, 26, t)
oppsett('#bfe0f0', .55); rendr(bilde, FPS, SLUTT)
