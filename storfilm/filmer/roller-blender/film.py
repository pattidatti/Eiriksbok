"""«Roller» som treleketeater. Kjøres i Blender:
blender --background --python film.py -- <utmappe> <tider eller fra:til> [bredde] [prøver] [steg]
Tider er sekunder («3,8.5,12»), eller et spenn («0:78») som gir 24 bilder i sekundet. Bilder som finnes fra før, hoppes over."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verden import *

UT, VALG, *resten = sys.argv[sys.argv.index('--') + 1:]
B = int(resten[0]) if resten else 960; PROV = int(resten[1]) if len(resten) > 1 else 32; STEG = resten[2] if len(resten) > 2 else '0/1'

# ---------- bevegelse ----------
kl = lambda x: max(0., min(1., x))
def myk(a, b, t): x = kl((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10)
def spr(a, d, t):
    """Fjær: 0 før a, spretter litt forbi 1 og lander."""
    x = (t - a) / d; return 0. if x <= 0 else 1 - math.exp(-6.4 * x) * cos(9.5 * x)
def mix(a, b, u): return a + (b - a) * u
def mix3(a, b, u): return tuple(mix(x, y, u) for x, y in zip(a, b))
def topp(a, b, t): return sin(pi * kl((t - a) / (b - a)))
def blunk(t, f=0.): x = (t + f) % 3.7; return kl(1 - abs(x - .1) / .09)

# ---------- verden og folk ----------
bygg_karusell(); D = bygg_rom(); L = lys_opp()
glad = maling


def hovedperson():
    p = Folk(); k, h, A = p.k, p.hode, p.A; hette = lambda c: stav([(.215 * cos(a), .19 * sin(a) + .03, .86 + .05 * sin(a)) for a in [2 * pi * i / 24 for i in range(24)]], .062, maling(c), k, True)
    p.drakt('hjemme', maling('#d9a02f'), maling('#44617d'), [hette('#d9a02f')] + [stav([(x, -.215, .80), (x * 1.1, -.262, .66)], .011, maling('#fbf7ec'), k) for x in (-.06, .06)])
    p.drakt('pysj', maling('#a8cfe6', stripe=('#ffffff', 9)), maling('#a8cfe6', stripe=('#ffffff', 9)), [stav([paa(.5 * i - .5, 1.05, R * 1.03), paa(.7 * i - .7, 1.0, R * 1.32), paa(1.0 * i - 1.0, .9, R * 1.52)], .026, maling('#4b2f1e', .42, 1.3, .3), A) for i in range(3)])
    sekk = [kasse((.40, .22, .48), (0, .33, .62), maling('#3f8f86'), k, (-.12, 0, 0), .08), kasse((.28, .08, .2), (0, .46, .52), maling('#f0c566'), k, (-.12, 0, 0), .03)] + [stav([(x, .20, .84), (x, .02, .885), (x * 1.05, -.18, .80), (x * 1.15, -.27, .60), (x * 1.3, -.22, .42)], .022, maling('#2f6c66'), k) for x in (-.13, .13)]
    p.drakt('elev', maling('#4b86c4'), maling('#3a4660'), sekk)
    p.drakt('spiller', maling('#d8412f'), maling('#fbf7ec'), [bokstaver('10', .19, (0, -.292, .56), maling('#fbf7ec', .4, 0, 0), k, (pi / 2 - .16, 0, 0), .012, 0), stav([paa(2 * pi * i / 40, .47 - .04 * cos(2 * pi * i / 40), R * 1.085) for i in range(40)], .034, maling('#fbf7ec'), A, True)])
    g = '#4f8a5a'; p.drakt('kunde', maling(g), maling('#6b4f3a'), [dreid([(R * 1.10, .10), (R * 1.13, .17), (R * 1.06, .26), (R * .72, .37), (R * .2, .43)], maling('#c8503c'), A, m2=None), ball(.07, (0, .0, .45), maling('#fbf7ec'), A), stav([(.21 * cos(a), .2 * sin(a) + .01, .875) for a in [2 * pi * i / 24 for i in range(24)]], .055, maling('#f0c566'), k, True), kasse((.11, .05, .3), (.10, -.27, .70), maling('#f0c566'), k, (-.2, .08, 0), .02)])
    p.drakt('barnebarn', maling('#fbf7ec'), maling('#8d3f4d'), [ball(.034, (0, -.222, .80), maling('#c8503c'), k)] + [flate([(0, 0), (x * .13, .065), (x * .13, -.065)], .035, maling('#c8503c'), k, (0, -.222, .80), fas=.01) for x in (-1, 1)] + [ball(.016, (0, -.262 - .02 * i, .66 - .11 * i), maling('#e3ae45', .3), k) for i in range(3)])
    # løse ting
    p.ting['tlf_øre'] = [telefon(p.arm['H'], (0, -.075, -.40), (0, 0, 0))]; p.ting['tlf_hand'] = [telefon(p.arm['H'], (-.02, 0, -.47), (-pi / 2, 0, 0))]
    p.ting['maske'] = maske(k); p.ting['solbriller'] = [stav([paa(-1.4 + 2.8 * i / 16, .07, R * 1.10) for i in range(17)], .013, glans('#15161c'), A)] + [ball(.10, paa(x * .36, .03, R * 1.03), glans('#15161c'), A, (1, .28, .82), (0, 0, x * .36)) for x in (-1, 1)]
    ku = maling('#d7a25c', .6); p.ting['kurv'] = [dreid([(.13, -.75), (.19, -.56), (.20, -.55)], ku, p.arm['V']), stav([(-.17, 0, -.56), (-.12, 0, -.45), (0, 0, -.40), (.12, 0, -.45), (.17, 0, -.56)], .016, ku, p.arm['V']), ball(.075, (-.06, 0, -.54), maling('#d8412f', .25), p.arm['V']), syl(.045, .26, (.07, 0, -.50), maling('#e9c98c'), p.arm['V'], (0, .4, 0))]
    st = maling('#4f8a4a'); p.ting['blomst'] = [stav([(0, 0, -.36), (.0, -.10, -.42), (a * .10, -.28, -.42 + abs(a) * .02)], .010, st, p.arm['H']) for a in (-1, 0, 1)] + [ball(.055, (a * .10, -.30, -.42 + abs(a) * .02), maling(c, .4), p.arm['H']) for a, c in ((-1, '#f0c566'), (0, '#d8412f'), (1, '#e58fb0'))]
    return p


def maske(far):
    t = tom(far); g = maling('#fbf4e2', .22, .3, .4); syl(.017, .40, (0, 0, .10), maling(TRE), t); m = tom(t, (0, -.20, .47)); o = ball(.30, (0, .16, 0), g, m, (.92, .55, 1.08)); r = maling('#c8503c', .3, 0, 0); bl = glans('#1a1310')
    F = lambda x, z: (x, .16 - .165 * math.sqrt(max(0, 1 - (x / .276) ** 2 - (z / .324) ** 2)) - .004, z)
    stav([F(-.15 + .30 * i / 14, -.10 - .07 * cos((i - 7) / 7 * pi / 2)) for i in range(15)], .020, r, m); [stav([F(x + .055 * cos(a), .045 + .04 * sin(a)) for a in [pi * i / 10 for i in range(11)]], .014, bl, m) for x in (-.11, .11)]; [ball(.045, F(x, -.06), maling('#ec9a84', .4, 0, 0), m, (1, .3, 1)) for x in (-.17, .17)]; return [t]


P = hovedperson(); Q = hovedperson(); X = {}
BM = Folk(haar='#d9d6d0', topp='#8d5a8c', bukse='#5b3d63', frisyre='bolle', briller=True, h=.98); BM.drakt('v', maling('#8d5a8c'), maling('#5b3d63'), [stav([(.24 * cos(a), .21 * sin(a) + .01, .80 - .05 * sin(a)) for a in [2 * pi * i / 24 for i in range(24)]], .06, maling('#e9c7d2'), BM.k, True), ball(.03, (0, -.27, .80), maling('#e3ae45', .3), BM.k)]); BM.kle('v')
BM.ting['tlf_øre'] = [telefon(BM.arm['H'], (0, -.075, -.40), (0, 0, 0))]; BM.ting['tlf_hand'] = [telefon(BM.arm['H'], (-.02, 0, -.47), (-pi / 2, 0, 0))]
def en(navn, **k): p = Folk(**k); p.drakt('v', maling(k['topp']), maling(k['bukse'])); p.kle('v'); X[navn] = p; return p
en('forelder', hud='#dba67a', haar='#7a3f22', topp='#5b8f7b', bukse='#46536b', skjegg='kort', h=1.12); en('larer', hud='#8a5637', haar='#1d1512', topp='#e58a63', bukse='#46536b', frisyre='lang', briller=True, h=1.12); en('v1', hud='#c98f62', haar='#1d1512', topp='#f0c566', bukse='#4b86c4', frisyre='lang'); en('v2', hud='#f0c7a0', haar='#d99a45', topp='#79ad58', bukse='#46536b')
en('lag', hud='#8a5637', haar='#1d1512', topp='#d8412f', bukse='#fbf7ec'); en('kjopmann', hud='#f0c7a0', haar='#b9b3a8', topp='#4b86c4', bukse='#46536b', skjegg='kort', h=1.1)
for i, k in enumerate((dict(hud='#e9b98c', haar='#b9b3a8', skjegg='kort'), dict(hud='#8a5637', haar='#1d1512', frisyre='bolle'))): f = en('forsker%d' % i, topp='#ffffff', bukse='#ffffff', h=1.05, briller=True, **k); f.ting['blokk'] = [kasse((.26, .03, .34), (0, -.05, -.46), maling(TRE), f.arm['H'], (-1.2, 0, 0)), kasse((.22, .035, .28), (0, -.055, -.45), maling('#fbf7ec', .5, 0, 0), f.arm['H'], (-1.2, 0, 0))]
kopp = [syl(.06, .13, (0, -.07, -.42), maling('#c8503c', .25), X['forelder'].arm['H'], (pi / 2, 0, 0))]
ALLE = [P, Q, BM, *X.values()]

BALL = tom(); ball(.17, (0, 0, 0), maling('#fbf7ec', .3, .2, 0), BALL)
for a in range(12):
    f = (1 + 5 ** .5) / 2; v = [Vector(q) for q in [(0, s, u * f) for s in (-1, 1) for u in (-1, 1)] + [(s, u * f, 0) for s in (-1, 1) for u in (-1, 1)] + [(u * f, 0, s) for s in (-1, 1) for u in (-1, 1)]][a].normalized(); o = syl(.058, .02, v * .164, maling('#26313a', .3, 0, 0), BALL, n=5, fas=.006); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = v.to_track_quat('Z', 'Y')


def boble(tekst, b, h, c='#fbf7ec', tc='#2b3a42', hale=-1, st=.2):
    """Snakkeboble i tre på en pinne."""
    t = tom(); n = 7; r = min(h, b) * .42; P_ = []
    for x, z, a0 in ((b / 2 - r, h / 2 - r, 0), (-b / 2 + r, h / 2 - r, pi / 2), (-b / 2 + r, -h / 2 + r, pi)): P_ += [(x + r * cos(a0 + pi / 2 * i / n), z + r * sin(a0 + pi / 2 * i / n)) for i in range(n + 1)]
    hx = hale * b * .22; P_ += [(hx - .09, -h / 2), (hx + hale * .13, -h / 2 - .17), (hx + .09, -h / 2)]; P_ += [(b / 2 - r + r * cos(-pi / 2 + pi / 2 * i / n), -h / 2 + r + r * sin(-pi / 2 + pi / 2 * i / n)) for i in range(n + 1)]
    flate(P_, .07, maling(c, .35, .7, .8), t, fas=.02); linjer = tekst.split('\n'); [bokstaver(l, st, (0, -.045, (len(linjer) - 1) * st * .62 - i * st * 1.24), maling(tc, .4, 0, 0), t, dyp=.02, feit=0) for i, l in enumerate(linjer)]; return t


BO = {'greit': boble('Prøven gikk\ngreit, lol', 1.72, .74, '#2f7fb8', '#fff8ea', st=.225, hale=1), 'her': boble('HER!', 1.0, .56, '#f0c566', st=.31, hale=1), 'skyt': boble('SKYT!', 1.2, .56, '#d8412f', '#fff6e0', st=.31, hale=1), 'takk': boble('Takk!', .86, .46, st=.23, hale=1), 'hei': boble('Hva skjer?', 1.25, .46, '#7fc4e8', st=.21, hale=1)}
SMIL = tom(); ball(.24, (0, 0, 0), maling('#ffcf4d', .3, .5, 0), SMIL, (1, .3, 1)); [ball(.03, (x, -.075, .05), glans('#1a1310'), SMIL, (1, .4, 1.5)) for x in (-.08, .08)]; stav([(.13 * cos(a), -.062, -.02 + .13 * sin(a)) for a in [pi + pi * i / 12 for i in range(13)]], .014, glans('#1a1310'), SMIL)
TIT = tom(); BOK = []
for i, b in enumerate('ROLLER'): t = tom(TIT); t.rotation_mode = 'XYZ'; bokstaver(b, 2.5, (0, 0, .88), maling(('#d8412f', '#f0c566', '#4b86c4', '#79ad58', '#e58a63', '#8d5a8c')[i], .3, .9, .9), t, dyp=.42, feit=0); BOK.append(t)
# teateret
TEA = tom(); rd = maling('#b3282d', .55, .4, 0); gu = maling('#e3ae45', .3, .6); hv = maling('#f3ead6')
for x in (-1.95, 1.95): kasse((.36, .36, 2.75), (x, 0, 1.39), hv, TEA, fas=.04); kasse((.46, .46, .14), (x, 0, 2.8), gu, TEA); kasse((.46, .46, .18), (x, 0, .10), gu, TEA)
flate([(-2.3, 0), (2.3, 0), (2.3, .34), (1.3, .52), (.5, .92), (0, 1.02), (-.5, .92), (-1.3, .52), (-2.3, .34)], .3, maling('#c8503c'), TEA, (0, 0, 2.86), fas=.04)
for x, r in ((-.13, 1), (.13, -1)): m = maling('#fbf4e2', .3, .3, .4); ball(.2, (x * 1.5, -.17, 3.33), m, TEA, (.85, .3, 1.05), (0, r * .15, 0)); [ball(.024, (x * 1.5 + a, -.235, 3.37), glans('#1a1310'), TEA, (1, .5, 1.3)) for a in (-.06, .06)]; stav([(x * 1.5 - .08 + .16 * i / 8, -.235, 3.27 + r * .04 * (((i - 4) / 4) ** 2 - .5)) for i in range(9)], .012, glans('#1a1310'), TEA)
TEP = {s: [syl(.155, 2.7, (0, .05 * (i % 2), 1.42), rd, TEA, n=20) for i in range(9)] for s in (-1, 1)}; [syl(.12, .35, (x, -.02, 2.72), rd, TEA, n=20) for x in [-1.72 + .215 * i for i in range(17)]]
HATT = tom(); hatter = {}
def hatt(n, *o): t = tom(HATT); [setattr(q, 'parent', t) for q in o]; hatter[n] = t
hatt('caps', dreid([(R * 1.12, 0), (R * 1.10, .12), (R * .8, .24), (R * .2, .30)], maling('#4b86c4')), ball(.28, (0, -.32, .02), maling('#3a6a9e'), None, (1, .9, .12)), ball(.035, (0, 0, .30), maling('#f0c566')))
hatt('lue', dreid([(R * 1.13, 0), (R * 1.15, .09), (R * 1.03, .18), (R * .7, .31), (R * .2, .37)], maling('#c8503c')), ball(.085, (0, 0, .40), maling('#fbf7ec')))
hatt('fest', dreid([(R * .72, .10), (.02, .62)], maling('#8d5a8c', stripe=('#f0c566', 9))), ball(.07, (0, 0, .62), maling('#f0c566')))
hatt('kokk', dreid([(R * .95, .02), (R * .95, .22), (R * 1.2, .30), (R * 1.25, .42), (R * .9, .54), (R * .2, .57)], maling('#ffffff')))
HODETLF = [stav([paa(-1.5 + 3 * i / 20, 1.57 - abs(-1.5 + 3 * i / 20), R * 1.16) for i in range(0)] or [(R * 1.17 * cos(a), 0, R * 1.17 * sin(a)) for a in [pi * i / 20 for i in range(21)]], .03, maling('#26313a', .3, 0, .2), P.A)] + [syl(.12, .10, (x * R * 1.10, 0, 0), maling('#79ad58', .3), P.A, (0, pi / 2, 0)) for x in (-1, 1)]
MYNT = syl(.07, .02, (0, -.05, -.46), maling('#e3ae45', .25, metall=.9), P.arm['H'], (pi / 2, 0, 0)); VAFFEL = tom()

cd = bpy.data.cameras.new('k'); KAM = bpy.data.objects.new('k', cd); S.collection.objects.link(KAM); S.camera = KAM; cd.sensor_width = 36; cd.dof.use_dof = True; KAM.rotation_mode = 'QUATERNION'


def kamera(pos, mot, mm=45, fokus=None, f=2.8):
    KAM.location = pos; d = Vector(mot) - Vector(pos); KAM.rotation_quaternion = d.to_track_quat('-Z', 'Y'); cd.lens = mm; cd.dof.focus_distance = (Vector(fokus or mot) - Vector(pos)).length; cd.dof.aperture_fstop = f


def lys(kveld=0., scene=0.):
    for n, dag, natt, fd, fk in (('hoved', 1, .30, (1, .90, .76), (1, .78, .56)), ('fyll', 1, .55, (.80, .90, 1), (.45, .58, 1)), ('kant', 1, .75, (1, .86, .70), (.62, .70, 1))): l, e, _ = L[n]; l.energy = e * mix(dag, natt, kveld) * (1 - .86 * scene); l.color = mix3(fd, fk, kveld)
    L['verden'].inputs[0].default_value = (*mix3((.80, .86, .90), (.16, .20, .36), kveld), 1); L['verden'].inputs[1].default_value = mix(.42, .30, kveld) * (1 - .75 * scene); D['lampe'].energy = D['lampe2'].energy = mix(12, 95, kveld) * (1 - scene * .8); L['bak'].inputs['Emission Strength'].default_value = mix(.42, .03, kveld) * (1 - .9 * scene)


spot = bpy.data.lights.new('spot', 'SPOT'); spot.spot_size = .42; spot.spot_blend = .35; spot.shadow_soft_size = .15; spot.color = (1, .9, .7); so = bpy.data.objects.new('spot', spot); S.collection.objects.link(so); so.location = (-1.5, -12.5, 6.5); so.rotation_euler = (Vector((0, -6.1, .7)) - so.location).to_track_quat('-Z', 'Y').to_euler()


def i_rom(k, x, y, rot):
    """Fra stedet i et rom til verden når karusellen er vridd rot."""
    a = rot + k * pi / 3; return x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), a


def nullstill():
    vis([p.rot for p in ALLE], False); vis([BALL, TIT, TEA, HATT, SMIL, *BO.values(), *HODETLF, MYNT, *kopp], False); KAR.rotation_euler = (0, 0, 0); D['time'].rotation_euler = (0, rad(210), 0); D['min'].rotation_euler = (0, 0, 0); lys(); spot.energy = 0; D['stol'].rotation_euler = (0, 0, 0)


def fram(p, drakt=None, *ting):
    vis([p.rot], True)
    for k, l in p.ting.items(): vis(l, k in ting)
    if drakt: p.kle(drakt)
    elif hasattr(p, 'drakter'): p.kle('v')
    p.rot.scale = (p.h,) * 3
    if p is P: vis([*HODETLF, MYNT], False)
    if p in (P, Q): vis(p.tuster, drakt != 'kunde')


def hjemme(k, rot, navn, x, y, vri=0., z=0., **o): p = X[navn] if isinstance(navn, str) else navn; fram(p, None, *o.pop('ting', ())); a, b, v = i_rom(k, x, y, rot); p.staa(a, b, v + vri, z, **o); return p


def folk_i_rom(t, rot):
    """Alle som hører til i rommene."""
    p = hjemme(KJOKKEN, rot, 'forelder', 1.75, -4.45, -.25, hode=(.05 * sin(t * 2), 0, -.2)); p.pek('H', (-.35, -.8, .15 + .15 * sin(t * 1.7))); vis(kopp, True); p.uttrykk('smil', blunk(t, 1))
    p = hjemme(KLASSE, rot, 'larer', -1.98, -4.62, .35, hode=(0, 0, -.1 + .1 * sin(t * 1.3))); p.pek('H', (.75, .1, .45 + .08 * sin(t * 4))); p.uttrykk('smil', blunk(t, .4))
    p = hjemme(KLASSE, rot, 'v1', -.95, -4.80, .1, hode=(.1, 0, .1 * sin(t))); p.uttrykk('smil', blunk(t, 2)); p = hjemme(KLASSE, rot, 'v2', 1.05, -4.80, -.1, hode=(.02, 0, .15 * sin(t * .8 + 2))); p.uttrykk('rett', blunk(t, 3))
    p = hjemme(BANE, rot, 'lag', -1.15, -5.35, .35, .05 * abs(sin(t * 5))); p.uttrykk('smil', blunk(t, 1.4)); p.pek('V', (-.8, -.2, .35)); p.pek('H', (.7, -.3, -.4))
    p = hjemme(BUTIKK, rot, 'kjopmann', 1.02, -4.55, -.15, hode=(.06, 0, -.15)); p.uttrykk('smil', blunk(t, 2.2)); p.pek('H', (-.2, -1, -.15))


def bm_stol(t, rot, gynge=.06, **o):
    g = gynge * sin(t * 1.9); D['stol'].rotation_euler = (g, 0, 0); fram(BM, None, *o.pop('ting', ())); a, b, v = i_rom(BESTEMOR, -.25, -4.92, rot); BM.staa(a, b, v, .30, (g, 0), **o); BM.uttrykk('smil', blunk(t, .8))


# ---------- scenene ----------
def tlf(p, side='H'): p.pek(side, (.60, -.30, .74) if side == 'H' else (-.6, -.3, .74))


def s1a(t):  # klokka er sju
    lys(1); D['time'].rotation_euler = (0, rad(210), 0); m = -6 * (1 - spr(2.35, .5, t)); D['min'].rotation_euler = (0, rad(m), 0); u = myk(0, 4.4, t); kamera(mix3((.55, -8.3, 2.25), (.42, -7.3, 2.18), u), (.22, -4.1, mix(2.0, 2.06, u)), 48, (.25, -4.15, 2.13), 2.2)


def s1b(t):  # bestemor ringer
    r = pi / 3; KAR.rotation_euler = (0, 0, r); lys(1); u = myk(3.8, 5.0, t); bm_stol(t, r, .04, ting=('tlf_hand',) if t < 5.0 else ('tlf_øre',), hode=(mix(.28, .02, u), .10 * u, .04)); a = (-.12, -.95, .12)
    if t < 5.0: BM.pek('H', mix3(a, (.60, -.30, .74), myk(4.8, 5.2, t)), 0); BM.pek('V', (.55, -.8, .02 + .05 * kl(topp(4.45, 4.75, t)))); BM.uttrykk('rett', blunk(t), .5, se=(0, -.8))
    else: BM.pek('H', mix3(a, (.60, -.30, .74), myk(4.8, 5.2, t))); BM.pek('V', (-.2, -.5, -.8)); BM.uttrykk('smil', blunk(t), .6 + .4 * sin(t * 3))
    kamera(mix3((.75, -8.55, 1.75), (.55, -8.0, 1.62), myk(3, 7, t)), (-.15, -4.9, 1.38), 50, (-.25, -5.2, 1.45), 2.4)


def s1c(t):  # du svarer i hele setninger, takk
    lys(1); bukk = topp(10.1, 11.0, t); fram(P, 'hjemme', 'tlf_øre'); P.staa(-.15, -5.75, .12, .012 * abs(sin(t * 6)), (.20 * bukk, 0), (.16 * bukk + .02 * sin(t * 5), .09, -.03)); tlf(P); P.pek('V', (-.22, -.12, -1)); P.uttrykk('o' if 6.95 < t < 8.7 and sin(t * 17) > .1 else 'smil', max(blunk(t, 1), bukk > .75), .7)
    kamera(mix3((.9, -9.35, 1.42), (.65, -8.95, 1.36), myk(6.5, 11.2, t)), (.02, -5.7, 1.06), 52, (-.1, -6.05, 1.2), 2.2)


def s1d(t):  # samtalen: to rom, én telefon
    r = pi / 6; KAR.rotation_euler = (0, 0, r); lys(1); a, b, v = i_rom(HJEM, -.72, -5.55, r); fram(P, 'hjemme', 'tlf_øre'); s = sin(t * 15) > .2
    P.staa(a, b, v - .75, 0, (0, 0), (.04 + .03 * sin(t * 3), .09, -.12)); tlf(P); P.uttrykk('o' if t < 12.3 and s else 'smil', blunk(t), .8); g = .05 * sin(t * 1.9)
    a, b, v = i_rom(BESTEMOR, .95, -5.70, r); fram(BM, None, 'tlf_øre'); BM.staa(a, b, v + .65, 0, (0, .02 * sin(t * 2)), (.05 + .06 * topp(12.4, 13.1, t), .08, .12)); tlf(BM); BM.uttrykk('o' if t > 12.4 and s else 'smil', blunk(t, 1.6), .5)
    u = myk(11.0, 13.4, t); kamera(mix3((0, -13.0, 2.0), (0, -12.4, 1.85), u), (0, -5.6, 1.22), 43, (0, -6.0, 1.2), 4)


def s2(t):  # gruppechatten
    lys(1); fram(P, 'hjemme', 'tlf_hand'); vis(HODETLF, True); u = 0; P.staa(.35, -4.98, .22, .30, (-.34, .20), (.42, -.16, .02 + .03 * sin(t * 2.4))); P.pek('H', (-.50, -1.0, -.02)); P.pek('V', (.62, -1.0, -.12 + .05 * (sin(t * 23) > 0) * (t < 15.8))); P.uttrykk('smil' if t > 15.9 else 'rett', blunk(t, .3), 0, se=(0, -.8))
    if t > 15.85: vis([BO['greit']], True); q = spr(15.85, .55, t); BO['greit'].location = (-.98, -5.25, mix(.4, 1.66, q)); BO['greit'].rotation_euler = (-.05, .06 * (1 - q) - .04, .16); BO['greit'].scale = (max(.01, q),) * 3
    if t > 17.2: vis([SMIL], True); q = spr(17.2, .5, t); SMIL.location = (-1.62, -5.42, 1.30 + .02 * sin(t * 4)); SMIL.scale = (max(.01, q * .85),) * 3; SMIL.rotation_euler = (0, .14 * sin(t * 7) * math.exp(-(t - 17.2)), .1)
    v = myk(13.0, 18, t); kamera(mix3((-.65, -9.2, 1.55), (-.50, -8.75, 1.62), v), (mix(.1, -.25, myk(14.8, 15.95, t)), -5.0, mix(1.15, 1.42, myk(14.8, 15.95, t))), mix(50, 38, myk(14.8, 15.95, t)), (.3, -5.3, 1.3), 2.4)


def snurr(t, a, fra, til, d=.62):
    """Hovedpersonen snurrer én gang og har nye klær når ansiktet kommer fram igjen."""
    u = myk(a, a + d, t); return (til if u > .5 else fra), 2 * pi * u, .16 * sin(pi * u)


def s3a(t):  # over til fotballbanen
    r = mix(0, -pi, myk(18.1, 20.25, t)); KAR.rotation_euler = (0, 0, r); lys(1 - myk(18.4, 19.8, t)); folk_i_rom(t, r); vis([X[k].rot for k in ('larer', 'v1', 'v2', 'kjopmann', 'forelder')] + kopp, False); d, v, z = snurr(t, 18.8, 'hjemme', 'spiller', .85); fram(P, d); P.staa(0, -6.55, v, z, hode=(-.04, 0, 0)); u = myk(20.0, 20.5, t); P.pek('V', mix3((-.4, -.05, -1), (-.75, -.25, .1), u)); P.pek('H', mix3((.4, -.05, -1), (.75, -.25, .1), u)); P.uttrykk('smil', blunk(t, .5), .5)
    kamera(mix3((0, -14.4, 3.1), (.15, -12.4, 2.1), myk(18.1, 21, t)), (0, -5.8, mix(1.15, 1.05, myk(18, 21, t))), 42, (0, -6.6, 1), 4)


SKYT = 23.05
def s3b(t):  # her! skyt!
    r = -pi; KAR.rotation_euler = (0, 0, r); fram(P, 'spiller'); h = topp(22.1, 22.55, t) + topp(22.68, 23.25, t); rop = 22.12 < t < 22.55 or 22.68 < t < 23.7; vift = sin(t * 13) * (rop or t < 22.1)
    P.staa(1.12, -6.15, -.42, .22 * h, (0, .05 * vift), (-.12 if rop else -.02, 0, -.12)); P.pek('H', (.42 + .2 * vift, -.15, 1)); P.pek('V', (-.9, -.35, .35) if t > 22.6 else (-.6, -.2, -.4)); P.uttrykk('rop' if rop else 'smil', blunk(t, .9), 1.3 if rop else .6)
    k = topp(SKYT - .28, SKYT + .22, t); p = hjemme(BANE, r, 'lag', -.95, -6.0 + 0, .25, .10 * k, lean=(.22 * k, .30 * k)); p.pek('V', (-.9, 0, -.1)); p.pek('H', (.9, 0, -.1)); p.uttrykk('o' if k > 0 else 'smil', blunk(t, 1.4), .6); vis([BALL], True); a = Vector((-.55, -6.35, .19)); m = Vector((.42, -4.40, .98)); u = kl((t - SKYT) / .42)
    if u < 1: b = a.lerp(m, u) + Vector((0, 0, .35 * sin(pi * u)))
    else: w = t - SKYT - .42; b = m + Vector((.05 * w, .02 * sin(w * 9) * math.exp(-w * 4), 0)); b.z = max(.19, m.z - 2.2 * w * w)
    BALL.location = b; BALL.rotation_euler = (-6 * u, 2 * u, 0)
    for n, a, q in (('her', 22.12, (1.55, -6.2, 2.12)), ('skyt', 22.68, (1.45, -6.2, 2.15))):
        if a < t < (22.66 if n == 'her' else 99): vis([BO[n]], True); w = spr(a, .3, t); BO[n].location = q; BO[n].scale = (max(.01, w),) * 3; BO[n].rotation_euler = (0, -.07, -.10)
    if t > SKYT + .45: P.pek('V', (-.45, -.2, 1)); p.pek('V', (-.45, -.2, 1)); p.pek('H', (.45, -.2, 1)); j = .16 * abs(sin((t - SKYT) * 7)); P.rot.location.z = j; p.rot.location.z = .13 * abs(sin((t - SKYT) * 7 + .8)); p.uttrykk('rop', 0, 1.2)
    kamera(mix3((-.35, -11.0, 1.05), (-.1, -10.5, 1.10), myk(20.9, 25, t)), (.28, -5.7, 1.32), 38, (.3, -6.1, 1.1), 4)


def s4a(t):  # bestemor leser chatten
    r = pi / 3; KAR.rotation_euler = (0, 0, r); lys(1); sj = spr(26.55, .5, t); bm_stol(t, r, .02, ting=('tlf_hand',), hode=(mix(.30, .16, sj) + .02 * sin(t * 2), 0, .05)); BM.pek('H', (-.16, -.95, mix(-.02, .10, sj))); BM.pek('V', (.5, -.85, -.12)); BM.uttrykk('o' if t > 26.6 else 'rett', blunk(t, .1) if t < 26.4 else 0, 2.2 * sj, se=(.6 * sin(t * 4) * (t < 26.5), -.9 + .5 * sj))
    kamera(mix3((.55, -7.6, 1.72), (.35, -7.05, 1.66), myk(24.9, 28.1, t)), (-.22, -5.0, 1.42), 52, (-.25, -5.25, 1.45), 2.2)


def s4b(t):  # to helt ulike utgaver
    r = pi / 3; KAR.rotation_euler = (0, 0, r); lys(.55); se = sin((t - 28.1) * 2.3); bm_stol(t, r, .02, hode=(.06, 0, .42 * se)); BM.uttrykk('rett', blunk(t, .1), 1.4, se=(se, 0)); BM.pek('H', (.3, -.9, -.5)); BM.pek('V', (-.3, -.9, -.5))
    a = spr(28.15, .55, t); b = spr(29.15, .55, t); fram(P, 'barnebarn', 'blomst'); P.staa(-1.40, -6.4, .30, 0, hode=(.03, .05, 0)); P.pek('H', (-.15, -.9, -.15)); P.pek('V', (-.15, -.1, -1)); P.uttrykk('smil', blunk(t, 2), .8); P.rot.scale = (max(.01, a),) * 3
    if t > 29.15: fram(Q, 'hjemme', 'solbriller', 'tlf_hand'); Q.staa(1.30, -6.4, -.28, 0, (-.12, .14), (-.05 + .05 * sin(t * 7), .12, 0)); Q.pek('H', (.35, -.85, .1)); Q.pek('V', (-.75, -.35, .55)); Q.uttrykk('skjev', 0, 1); Q.rot.scale = (max(.01, b),) * 3
    kamera(mix3((0, -12.9, 1.75), (0, -12.4, 1.7), myk(28, 31.4, t)), (-.03, -5.7, 1.12), 46, (0, -6.3, 1.1), 4.5)


def s5(t):  # tittel
    r = -.45 * (t - 31.4); KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); u = myk(31.4, 35.4, t); vis([TIT], True); fram(P, 'hjemme'); P.staa(0, -9.6, 0, 0, hode=(0, 0, 0)); z0 = -.42; P.rot.location.z = z0; v = topp(33.1, 34.6, t); P.pek('H', mix3((.3, -.04, -1), (.5 + .22 * sin(t * 12), -.15, 1), min(1, v * 1.6))); P.uttrykk('smil', blunk(t), .6)
    for i, b in enumerate(BOK): q = spr(31.75 + i * .16, .6, t); b.location = (-4.30 + i * 1.72, -9.9 + .16 * abs(i - 2.5), z0); b.rotation_euler = (mix(1.5, 0, q), 0, .05 * (2.5 - i)); vis([b], t > 31.75 + i * .16)
    P.rot.location.y = -9.3; P.rot.location.x = 0; vis([P.rot], False); a = mix(-.16, .16, u); kamera((18 * sin(a), -22 * cos(a), mix(5.6, 4.9, u)), (0, -6.4, 1.15), 42, (0, -9.9, .6), 5.6)


def s6(t):  # falsk?
    r = -4 * pi / 3 - .06 * (t - 35.3); KAR.rotation_euler = (0, 0, r); fram(P, 'hjemme', 'maske'); u = myk(36.3, 36.95, t); w = myk(37.9, 38.4, t); d = mix3((-.52, -.80, .05), (.80, -.55, -.20), u); g = Vector(d).normalized() * .41; m_ = P.ting['maske'][0]; m_.location = Vector((.235, 0, .73)) + g; m_.rotation_euler = (0, .32 * u, -.25 * u); P.staa(0, -6.35, 0, 0, (0, -.03 * w), (.03, -.13 * w, .30 * w * cos((t - 38) * 1.4))); P.pek('H', d); P.pek('V', mix3((-.3, -.04, -1), (-.7, -.6, -.1), topp(38.5, 40.2, t)))
    P.uttrykk('smil' if u < .5 else ('rett' if t < 38.9 else 'skjev'), blunk(t, 1.1) * (u > .9), .2 if t < 38 else 1.1, .9 if .5 < u and t < 38 else 0, se=(.9 * w * (t < 39.2), -.2 * w)); kamera(mix3((.10, -9.4, 1.34), (.10, -9.0, 1.30), myk(35.3, 40.3, t)), (mix(0, .26, u), -6.4, 1.10), 50, (0, -6.68, 1.2), 2.2)


def s7(t):  # sosiologer og teateret
    KAR.rotation_euler = (0, 0, 0); a = myk(43.9, 45.1, t); lys(.35, .55 * myk(43.6, 44.5, t)); vis([TEA], True); TEA.location = (0, -5.75, 0); spot.energy = 1500 * a; r = -.0
    for s, l in TEP.items():
        for i, o in enumerate(l): b = mix(.215, .085, a); o.location = (s * (1.80 - (b * i) - .05), .05 * (i % 2) + .02 * sin(t * 2 + i) * (1 - a), 1.42); o.scale = (mix(.86, .55, a), .8, 1)
    for i, (x, v) in enumerate(((-1.15, -.18), (1.2, .2))): p = X['forsker%d' % i]; fram(p, None, 'blokk'); y = -9.0; u = myk(43.6 + .15 * i, 44.5 + .15 * i, t); p.staa(x, y, mix(.35 if i == 0 else -.4, pi + (.32 if i else -.32), u), 0, hode=(.12 * topp(41 + i, 42.5 + i, t), 0, 0)); p.pek('H', (-.35, -.85, -.05)); p.pek('V', (.45, -.85, -.05 + .04 * sin(t * 19) * (40.8 < t < 43.6))); p.uttrykk('smil', blunk(t, i), .6)
    if t > 43.7: fram(P, 'hjemme'); q = topp(45.75, 46.75, t); P.staa(0, -5.35, 0, 0, (.30 * q, 0), (.25 * q, 0, 0)); g = myk(44.4, 45.0, t); P.pek('H', mix3((.3, -.04, -1), (.95, -.35, .35), g * (1 - q * .7))); P.pek('V', mix3((-.3, -.04, -1), (-.95, -.35, .35), g * (1 - q * .7))); P.uttrykk('smil', blunk(t), .8)
    kamera(mix3((.0, -14.8, 2.15), (0, -13.2, 1.95), myk(40.2, 47, t)), (0, -6, 1.50), 41, (0, mix(-9, -5.6, myk(43.7, 44.4, t)), 1.2), 3.5)


BYTTER = [(48.0, 'caps', 'elev'), (49.75, 'lue', 'kunde2'), (51.25, 'kokk', 'hjemme'), (52.7, 'fest', 'barnebarn')]
def s8(t):  # mange roller
    r = -pi / 3 * (t - 47) * .28 - .5; KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); nr = [b for b in BYTTER if t > b[0] - .05]; navn = nr[-1] if nr else None; dr = (navn[2] if navn else 'hjemme').replace('kunde2', 'spiller'); fram(P, dr); vis([o for o in P.ting.get('drakt:' + dr, []) if o.parent == P.A], False); hopp = topp(navn[0] + .1, navn[0] + .42, t) if navn else 0
    P.staa(0, -6.5, 0, .05 * hopp, hode=(.02, .03 * sin(t * 2), .05 * sin(t * 1.4))); P.uttrykk(('rett' if not navn else {'caps': 'smil', 'lue': 'o', 'kokk': 'smil', 'fest': 'rop'}[navn[1]]), max(blunk(t, 2), hopp > .5), .5 + hopp, se=(0, .9 if not hopp else 0)); k = navn[1] if navn else ''
    if k == 'caps': P.pek('H', (.35, -.7, .75))
    if k == 'lue': P.pek('H', (.7, -.6, .1)); P.pek('V', (-.7, -.6, .1))
    if k == 'kokk': P.pek('H', (.5, -.8, -.1 + .2 * sin(t * 9)))
    if k == 'fest': P.pek('H', (.45, -.2, 1)); P.pek('V', (-.45, -.2, 1))
    vis(P.tuster, not navn or navn[1] == 'caps' and t < 48.0)
    vis([HATT], True)
    for a, n, _ in BYTTER:
        h = hatter[n]; ny_ = [b for b in BYTTER if b[0] > a]; slutt = ny_[0][0] if ny_ else 99; paa_ = a - .5 < t < slutt + .4; vis([h], paa_)
        if paa_:
            H0 = P.rot.location.z + 1.20 + .17; u = kl((t - (a - .42)) / .42); z = H0 + 2.0 * (1 - u * u); h.rotation_euler = (0, 0, 0); h.location = (0, -6.5, z)
            if t > slutt - .12: w = t - slutt + .12; h.location = (3.4 * w, -6.5 + .3 * w, H0 + 2.6 * w - 3.5 * w * w); h.rotation_euler = (0, 5 * w, 0)
    kamera(mix3((-.35, -10.7, 1.72), (.35, -10.2, 1.62), myk(47, 54.8, t)), (0, -6.4, 1.24), 45, (0, -6.7, 1.25), 2.8)


#   rom, start på dreiningen, drakt
TUR = [(KJOKKEN, 54.55, 'pysj'), (KLASSE, 57.55, 'elev'), (BANE, 60.45, 'spiller'), (BUTIKK, 62.65, 'kunde'), (BESTEMOR, 65.55, 'barnebarn')]
def s9(t):  # én dag, fem roller, uten klipp
    r = 0.; v = z = 0.; d = 'pysj'; nr = -1
    for i, (k, a, dr) in enumerate(TUR):
        r -= pi / 3 * myk(a, a + .85, t)
        if t > a: q, vv, zz = snurr(t, a + .08, d, dr, .72); d = q; v += vv; z += zz; nr = i
    KAR.rotation_euler = (0, 0, r); lys(.9 * (1 - myk(54.5, 55.2, t)) * 0 + .8 * myk(65.6, 66.4, t)); folk_i_rom(t, r); k, a, _ = TUR[max(0, nr)]; w = t - a - .7; inne = myk(a + .6, a + .95, t); ting = {KJOKKEN: (), KLASSE: (), BANE: (), BUTIKK: ('kurv',), BESTEMOR: ('blomst',)}[k] if w > -.35 else (); fram(P, d, *ting); x, y = 0, -6.5; hode = [0, 0, 0]; m, b, sm = 'smil', .5, blunk(t, .6)
    if k != BESTEMOR: bm_stol(t, r, .04)
    if k == KJOKKEN and w > 0: g = topp(a + .9, a + 2.5, t); P.staa(x, y, v + .25, z); hode = [-.22 * g, 0, .1]; P.pek('H', mix3((.3, -.04, -1), (.55, -.15, 1), g)); P.pek('V', mix3((-.3, -.04, -1), (-.8, -.1, .6), g)); m = 'rop' if g > .35 else 'smil'; sm = max(sm, g > .4); b = 1.2 * g
    elif k == KLASSE and w > 0: g = spr(a + 1.1, .4, t); P.staa(.12, y, v - .15, z + .03 * abs(sin(t * 9)) * (w > .5)); P.pek('H', mix3((.3, -.04, -1), (.42, -.15, 1), kl(g))); P.pek('V', (-.35, -.5, -.6)); b = 1.0
    elif k == BANE and w > 0:
        P.staa(x, y, v, z, hode=(0, 0, 0)); vis([BALL], True); f = (t - a - .75) / .46; h = abs(f % 1 - .5) * 2; BALL.location = (0, -6.62, 1.53 + .17 + .62 * (1 - h * h)); BALL.rotation_euler = (t * 5, t * 3, 0); hode = [-.30, 0, 0]; P.rot.location.z += .05 * h * h; P.pek('V', (-.9, -.2, .1)); P.pek('H', (.9, -.2, .1))
    elif k == BUTIKK and w > 0: P.staa(.05, -6.35, v + mix(0, .35, inne), z); g = myk(a + .95, a + 1.5, t); P.pek('H', mix3((.3, -.04, -1), (.75, -.65, .28), g)); P.pek('V', (-.45, -.25, -.9)); vis([MYNT], True); b = .8
    elif k == BESTEMOR:
        g = myk(a + .7, a + 1.5, t); P.staa(mix(0, .52, g), mix(-6.5, -6.25, g), v - .72 * g, z, (.05 * g, 0)); P.pek('H', mix3((.3, -.04, -1), (-.12, -1, -.28), g)); hode = [.05, 0, .1]; b = .9; q = myk(a + .5, a + 1.4, t); xx, yy, vv = i_rom(BESTEMOR, mix(-.25, -.50, q), mix(-4.92, -5.95, q), r); fram(BM); BM.staa(xx, yy, vv + .75 * q, mix(.30, 0, q), hode=(.05, 0, .05 * q)); BM.pek('H', (.15, -1, .12)); BM.pek('V', (-.05, -1, .05)); BM.uttrykk('smil', blunk(t, 1), 1.1)
    else: P.staa(x, y, v, z)
    P.hode.rotation_euler = hode; P.uttrykk(m, sm, b); u = myk(54.5, 69.3, t); kamera(mix3((-.25, -11.5, 1.75), (.25, -11.0, 1.7), u), (0, -5.9, 1.22), 41, (0, -6.6, 1.15), 4)


def s10(t):  # du bytter også måten du er på
    f = t - 69.3; sp = .16 + .52 * myk(69.4, 71, t) * (1 - myk(73.8, 75.6, t)); r = -(.16 * f + .52 * sum(myk(69.4, 71, 69.3 + f * (i + .5) / 24) * (1 - myk(73.8, 75.6, 69.3 + f * (i + .5) / 24)) for i in range(24)) * f / 24) - 5 * pi / 3; KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); bm_stol(t, r)
    plan = [(69.8, 'hjemme'), (71.65, 'spiller'), (73.05, 'barnebarn'), (74.85, 'hjemme')]; d, v, z = 'barnebarn', 0., 0.
    for a, dr in plan:
        if t > a: d, vv, zz = snurr(t, a, d, dr, .55); v += vv; z += zz
    fram(P, d); P.staa(0, -6.55, v, z, hode=(0, .03 * sin(t * 2), 0)); P.uttrykk('smil', blunk(t, .2), .6); L_ = 'spiller' if 72.1 < t < 73.15 else 'barnebarn' if 73.65 < t < 74.8 else 'hjemme'
    if L_ == 'spiller': P.pek('H', (.42, -.2, 1)); P.pek('V', (-.42, -.2, 1)); P.uttrykk('rop', 0, 1.2)
    elif L_ == 'barnebarn': P.staa(0, -6.55, v, z, (.18, 0), (.12, 0, 0)); P.pek('H', (-.35, -.8, -.45)); P.pek('V', (.35, -.8, -.45)); P.uttrykk('smil', 1, .8)
    elif t > 75.3: g = topp(75.4, 77.6, t); P.pek('H', mix3((.3, -.04, -1), (.5 + .24 * sin(t * 11), -.2, 1), min(1, 1.8 * g)))
    u = myk(74.4, 77.5, t); s = myk(76.4, 77.9, t); lys(max(.75 * u, .8 * (1 - myk(69.3, 71.2, t))), .55 * s); spot.energy = 1100 * myk(75.6, 77, t); kamera(mix3((0, -10.1, 1.55), (0, -18.6, 5.2), u), mix3((0, -6.4, 1.12), (0, -4.6, 1.2), u), mix(48, 44, u), (0, -6.7, 1.1), mix(2.6, 5.6, u))


KLIPP = [(0, s1a), (3.55, s1b), (6.55, s1c), (11.05, s1d), (13.1, s2), (18.05, s3a), (20.95, s3b), (24.95, s4a), (28.05, s4b), (31.4, s5), (35.3, s6), (40.2, s7), (47.0, s8), (54.45, s9), (69.3, s10)]


def bilde(t):
    nullstill(); [f for a, f in KLIPP if a <= t + 1e-6][-1](t)


# ---------- rendring ----------
S.render.engine = 'CYCLES'; pr = bpy.context.preferences; bpy.ops.preferences.addon_enable(module='cycles'); cp = pr.addons['cycles'].preferences; cp.compute_device_type = 'OPTIX'; cp.get_devices()
for d in cp.devices: d.use = d.type == 'OPTIX'
c = S.cycles; c.device = 'GPU'; c.samples = PROV; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPTIX'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 3
S.render.resolution_x = B; S.render.resolution_y = B * 9 // 16; S.render.use_persistent_data = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .25; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95
os.makedirs(UT, exist_ok=True); i0, n0 = map(int, STEG.split('/'))
if ':' in VALG: a, b = map(float, VALG.split(':')); J = [(i / 24, 'b%05d.jpg' % i) for i in range(round(a * 24), round(b * 24))]
else: J = [(float(x), 'p%06.2f.jpg' % float(x)) for x in VALG.split(',')]
t0 = time.time(); ant = 0
for j, (t, navn) in enumerate(J):
    f = os.path.join(UT, navn)
    if j % n0 != i0 or (':' in VALG and os.path.exists(f)): continue
    bilde(t); S.render.filepath = f; bpy.ops.render.render(write_still=True); ant += 1; print('BILDE', navn, round(time.time() - t0, 1), flush=True)
print('FERDIG', ant, 'bilder,', round((time.time() - t0) / max(1, ant), 2), 's/bilde', flush=True)
