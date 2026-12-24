"""Hele «Roller» (7:36). Bygger på film.py (samme verden, folk og første scener) og legger til resten av manuset.
blender --background --python hel.py -- <utmappe> <tider eller fra:til> [bredde] [prøver] [i/n]"""
import os, sys, json, re, time; T00 = time.time()
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HER)
KODE = open(os.path.join(HER, 'film.py'), encoding='utf8').read(); FOR, RENDR = KODE.split('# ---------- rendring ----------')
exec(compile(FOR, 'film.py', 'exec'))
# full kveld gjorde huden til hovedpersonen mye mørkere enn om dagen: demp mykt mot .45
_LYS = lys
def lys(kveld=0., scene=0.): _LYS(.45 * np.tanh(kveld / .45) if 'np' in globals() else .45 * (1 - 2.718281828 ** (-2 * kveld / .45)) / (1 + 2.718281828 ** (-2 * kveld / .45)), scene)
REP = json.load(open(os.path.join(HER, 'data/hel.json'), encoding='utf8'))['replikker']; ORD = {}
if os.path.exists(os.path.join(HER, 'data/ord.txt')):
    for l in open(os.path.join(HER, 'data/ord.txt'), encoding='utf8'): i, _, *w = l.split(); ORD[int(i)] = [(float(a), b.lower()) for a, b in (x.split(':', 1) for x in w if ':' in x)]


def a_(i): return REP[i]['start']
def b_(i): return REP[i]['slutt']
def o_(i, ordet, del_):
    """Når ordet blir sagt. Finnes det ikke i talegjenkjenningen, brukes andelen del_ av replikken."""
    for t, w in ORD.get(i, ()):
        if w.startswith(ordet): return t
    return a_(i) + del_ * (b_(i) - a_(i))


from verden import bilde as VB  # film.py har sin egen bilde(t)


# ---------- flere folk ----------
P3, P4 = hovedperson(), hovedperson()
en('trener', hud='#dba67a', haar='#7a3f22', topp='#2f6c66', bukse='#26313a', skjegg='kort', h=1.12); en('sjef', hud='#e9b98c', haar='#4b2f1e', topp='#3a4660', bukse='#26313a', frisyre='bolle', h=1.06)
en('servitor', hud='#c98f62', haar='#1d1512', topp='#fbf7ec', bukse='#26313a', h=1.05); en('kokk', hud='#f0c7a0', haar='#7a3f22', topp='#ffffff', bukse='#8fa3b5', skjegg='kort', h=1.08); en('gjest', hud='#e9b98c', haar='#b9b3a8', topp='#8d3f4d', bukse='#5b3d63', frisyre='bolle', briller=True)
en('goff', hud='#f0c7a0', haar='#8d857b', topp='#6b5a48', bukse='#4a4038', h=1.06); en('date', hud='#8a5637', haar='#1d1512', topp='#e58fb0', bukse='#8d5a8c', frisyre='lang')
en('mor50', hud='#f0c7a0', haar='#a8622f', topp='#7fa7a0', bukse='#c9b48a', frisyre='bolle', h=1.05); en('far50', hud='#e9b98c', haar='#4b2f1e', topp='#7a6a55', bukse='#4a4038', h=1.1); en('jente50', hud='#f0c7a0', haar='#d99a45', topp='#c8786a', bukse='#c8786a', frisyre='lang'); en('liten', hud='#dba67a', haar='#7a3f22', topp='#f0c566', bukse='#4b86c4')
ALLE += [P3, P4, *X.values()]
x = X['goff']; [flate([(0, 0), (s * .12, .06), (s * .12, -.06)], .035, maling('#8d3f4d'), x.k, (0, -.222, .80), fas=.01) for s in (-1, 1)]
x = X['servitor']; [flate([(0, 0), (s * .12, .06), (s * .12, -.06)], .035, maling('#1d1512'), x.k, (0, -.222, .80), fas=.01) for s in (-1, 1)]; BRETT = tom(x.arm['H'], (0, 0, -.46)); syl(.27, .03, (0, 0, -.03), maling('#c9ced2', .2, metall=.9), BRETT); [syl(.05, .16, (a, b, -.13), maling(c, .2), BRETT) for a, b, c in ((-.1, .05, '#d8412f'), (.1, .02, '#f0c566'), (0, -.1, '#79ad58'))]
def paa_hode(p, *deler): t = tom(p.A, (0, 0, .17)); [setattr(q, 'parent', t) for q in deler]; return t
KOKKH = [paa_hode(X[n], dreid([(R * .95, .02), (R * .95, .22), (R * 1.2, .30), (R * 1.25, .42), (R * .9, .54), (R * .2, .57)], maling('#ffffff'))) for n in ('kokk',)]
FESTH = [paa_hode(p, dreid([(R * .72, .10), (.02, .62)], maling(c, stripe=('#fbf7ec', 9))), ball(.07, (0, 0, .62), maling('#f0c566'))) for p, c in ((X['v1'], '#8d5a8c'), (X['v2'], '#4b86c4'), (P, '#c8503c'))]
FLOYTE = [stav([(.2 * cos(a), -.2 - .06 * sin(a), .82 - .17 * sin(a)) for a in [pi * i / 12 for i in range(13)]], .012, maling('#d8412f'), X['trener'].k), ball(.05, (0, -.31, .63), maling('#e3ae45', .25, metall=.8), X['trener'].k)]
SKJERF = [stav([(.21 * cos(a), .2 * sin(a) + .01, .875) for a in [2 * pi * i / 24 for i in range(24)]], .07, maling('#d8412f'), X['liten'].k, True), syl(.016, .3, paa(.25, -.42, R * 1.3), maling('#fbf7ec', .2), X['liten'].A, (pi / 2 + .1, 0, .3)), ball(.03, paa(.32, -.45, R * 1.75), maling('#d8412f', .2), X['liten'].A)]
SYK = [ball(.10, paa(s * .62, -.22, R * .97), maling('#e2584a', .5, 0, 0), X['liten'].A, (1, .25, .85), (0, 0, s * .62)) for s in (-1, 1)]


# ---------- ting ----------
NYE = [BRETT, *FESTH, *FLOYTE, *SKJERF, *SYK, *KOKKH]
def ting(o): NYE.append(o); return o
def skilt(tekst, b, h, c='#fbf7ec', tc='#2b3a42', st=.24, stolpe=0):
    t = ting(tom()); kasse((b, .09, h), (0, 0, 0), maling(c, .35, .8, .9), t, fas=.03); L_ = tekst.split('\n'); [bokstaver(l, st, (0, -.055, ((len(L_) - 1) / 2 - i) * st * 1.24), maling(tc, .4, 0, 0), t, dyp=.02, feit=0) for i, l in enumerate(L_)]
    if stolpe: syl(.045, stolpe, (0, .05, -h / 2 - stolpe / 2), maling(TRE), t)
    return t
def hake(): t = ting(tom()); kasse((.5, .14, .5), (0, 0, 0), maling('#79ad58'), t, fas=.05); stav([(-.13, -.08, 0), (-.03, -.08, -.11), (.15, -.08, .13)], .035, maling('#fbf7ec', .3, 0, 0), t); return t
def bobler(p): t = ting(p); return t
def sky(b=1.25, h=.8):
    t = ting(tom()); m = maling('#fbf7ec', .4, .3, 0); [ball(.36, (b * .36 * cos(a), 0, h * .30 * sin(a)), m, t, (1, .16, .92)) for a in [2 * pi * i / 8 for i in range(8)]]; ball(.5, (0, 0, 0), m, t, (1, .13, .7)); ball(.09, (-b * .42, 0, -h * .75), m, t, (1, .5, 1)); ball(.055, (-b * .52, 0, -h * 1.0), m, t, (1, .5, 1)); return t
def bok(b=.62, h=.8, c='#4b86c4'):
    """Oppslått bok sett forfra."""
    t = ting(tom()); [kasse((b, .05, h + .06), (s * b / 2, .03, 0), maling(c), t, (0, 0, s * .22), .02) for s in (-1, 1)]; [kasse((b - .05, .06, h), (s * (b / 2 - .01), -.02, 0), maling('#fbf4e2', .6, .2, 0), t, (0, 0, s * .22), .015) for s in (-1, 1)]; return t
def lukket_bok(tittel, aar, c, st=.13):
    t = ting(tom()); kasse((1.25, .28, 1.7), (0, 0, 0), maling(c), t, fas=.05); kasse((1.18, .22, 1.62), (.05, .01, 0), maling('#fbf4e2', .6, .3, 0), t, fas=.02); L_ = tittel.split('\n'); [bokstaver(l, st, (-.02, -.15, .48 - i * st * 1.35), maling('#fbf0d0', .4, 0, 0), t, dyp=.02, feit=0) for i, l in enumerate(L_)]; bokstaver(aar, .36, (-.02, -.15, -.45), maling('#f0c566', .3, 0, 0), t, dyp=.04, feit=0); return t
def kake(far=None):
    t = tom(far); syl(.30, .2, (0, 0, .10), maling('#e58fb0'), t, fas=.04); syl(.2, .16, (0, 0, .28), maling('#fbf7ec'), t, fas=.04); [(syl(.016, .14, (.12 * cos(a), .12 * sin(a), .43), maling('#4b86c4'), t), ball(.026, (.12 * cos(a), .12 * sin(a), .53), maling('#ffcf4d', .3, 0, 0, lys=4), t, (1, 1, 1.5))) for a in [2 * pi * i / 5 for i in range(5)]]; return t
def fotball(far=None):
    t = tom(far)
    for q in BALL.children: k = q.copy(); S.collection.objects.link(k); k.parent = t
    return t
def tau(c='#d9b271', r_=.03): o = ting(stav([(i, 0, 0) for i in range(13)], r_, maling(c, .6, .4, 0))); return o
def strekk(o, a, b, heng=.1):
    vis([o], True); a, b = Vector(a), Vector(b)
    for i, p in enumerate(o.data.splines[0].points): u = i / 12; q = a.lerp(b, u); p.co = (q.x, q.y, q.z - heng * 4 * u * (1 - u), 1)
def haand(p, s): bpy.context.view_layer.update(); return p.arm[s].matrix_world @ Vector((0, 0, -.41))
def ark(rett=True): t = ting(tom()); kasse((.36, .02, .48), (0, 0, 0), maling('#fbf7ec', .5, 0, 0), t, fas=.006); [kasse((.24, .012, .02), (0, -.014, .15 - .06 * i), maling('#9fb0ba', .6, 0, 0), t, fas=.003) for i in range(3)]; stav([(-.08, -.02, -.10), (-.02, -.02, -.16), (.10, -.02, -.02)], .016, maling('#d8412f', .4, 0, 0), t); return t


# ---------- steder ved siden av karusellen ----------
LYSR = tom(); [setattr(o, 'parent', LYSR) for o in (L['hoved'][2], L['fyll'][2], L['kant'][2], so)]
for o in list(S.collection.objects):
    if o.type == 'MESH' and len(o.data.vertices) == 4 and abs(o.data.vertices[0].co.x) > 59: o.scale.x = 2.2
X0 = 0.
def sted(x_): global X0; X0 = x_; LYSR.location.x = x_


def tomt(x_, vegg, gulv, b=2.9, bak=True):
    """Rundt gulv med vegg, som et løst dukkehusrom."""
    r = tom(None, (x_, 0, 0)); dreid([(3.75, -.42), (3.9, -.38), (3.9, -.06), (3.8, -.03), (3.75, 0)], maling('#c8503c', .34, .8), r, (0, -5.9, 0), n=96); syl(3.72, .03, (0, -5.9, .002), maling(gulv, .4, 1.4, 0, retning=0), r, n=96)
    if bak: flate([(-b, 0), (b, 0), (b, 2.75), (b * .8, 3.05), (0, 3.25), (-b * .8, 3.05), (-b, 2.75)], .12, maling(vegg, .5, .9), r, (0, -3.95, 0)); kasse((2 * b, .05, .16), (0, -4.03, .09), maling('#f3ead6'), r)
    return r


KON, RES, KJK, BYG, GAR, BAK = 22., -22., -37., 37., -52., 90.
def bord(r, x_, y_, b=1.4, d=.7, h=.72, c=TRE, bein='#f3ead6'): kasse((b, d, .08), (x_, y_, h), maling(c), r); [syl(.045, h - .05, (x_ + i * (b / 2 - .12), y_ + j * (d / 2 - .1), h / 2), maling(bein), r) for i in (-1, 1) for j in (-1, 1)]
r = tomt(KON, '#8fa9b8', '#b98f62'); vindu(r, -1.7, 1.75, False); bord(r, .1, -5.25, 1.7, .75, .74); LAP = tom(r, (-.52, -5.22, .79), (0, 0, -1.05)); kasse((.56, .03, .36), (0, -.17, .20), maling('#26313a', .25, 0, 0), LAP, (.25, 0, 0)); kasse((.56, .36, .03), (0, .03, 0), maling('#8d979d', .3, 0, 0), LAP); kasse((.50, .01, .30), (0, -.15, .205), maling('#bfe6ff', .3, 0, 0, lys=1.2), LAP, (.25, 0, 0)); [kasse((.34, .26, .035), (.72, -5.3, .80 + .036 * i), maling(('#fbf7ec', '#e9dcc0')[i % 2], .6, 0, 0), r, (0, 0, .15 * sin(i * 2)), .006) for i in range(9)]
syl(.36, .1, (1.55, -4.08, 2.2), maling('#e3ae45', .3), r, (pi / 2, 0, 0)); syl(.31, .1, (1.55, -4.10, 2.2), maling('#fbf4e2', .5, .2, 0), r, (pi / 2, 0, 0)); KVIS = tom(r, (1.55, -4.17, 2.2)); kasse((.03, .016, .24), (0, 0, .11), maling('#c8503c', .4, 0, 0), KVIS, fas=.006); kasse((.95, .06, .85), (.2, -4.05, 2.15), maling('#fbf7ec', .5, .2, 0), r); kasse((.95, .07, .24), (.2, -4.06, 2.50), maling('#c8503c'), r); bokstaver('FRIST', .15, (.2, -4.11, 2.50), maling('#fbf7ec', .4, 0, 0), r, dyp=.01, feit=0); [kasse((.10, .02, .10), (-.12 + .16 * i, -4.09, 2.28 - .16 * j), maling('#c8503c' if (i, j) == (3, 1) else '#cfd8dc', .5, 0, 0), r, fas=.01) for i in range(5) for j in range(3)]; plante(r, 2.2, -4.7, 1.2)
r = tomt(RES, '#8d3f4d', '#8a5a34'); RL = lampe(r, -2.3, -4.6, 1.8); [VB(r, a, 2.2, .6, .75, c) for a, c in ((-1.0, '#e8c77f'), (1.3, '#cfe3dc'))]
def dukbord(far, x_, y_): t = tom(far, (x_, y_, 0)); dreid([(.60, .02), (.58, .3), (.56, .68), (.55, .72)], maling('#fbf7ec', .7, .2, 0), t); syl(.03, .22, (0, .1, .84), maling('#fbf7ec', .5), t); ball(.035, (0, .1, .99), maling('#ffcf4d', .3, 0, 0, lys=6), t, (1, 1, 1.7)); [syl(.15, .02, (s * .28, -.1, .74), maling('#7fb7d6', .3), t) for s in (-1, 1)]; return t
BORD1 = dukbord(r, 1.15, -5.7)
r = tomt(KJK, '#dfe7e4', '#a9b7b9'); kasse((3.4, .6, .9), (.3, -4.35, .46), maling('#8fa3b5'), r); kasse((3.5, .68, .07), (.3, -4.36, .94), maling('#c9ced2', .25, 0, .3), r); [stav([(-1.5 + .5 * i, -4.12, 2.35), (-1.5 + .5 * i, -4.16, 2.1)], .012, maling('#8d979d', .3), r) for i in range(6)]; [dreid([(.12, 0), (.17, .03), (.18, .16)], maling(('#c8503c', '#e3ae45', '#5f9ea0')[i % 3], .25), r, (-1.5 + .5 * i, -4.18, 1.92)) for i in range(6)]; stav([(-1.8, -4.12, 2.35), (1.3, -4.12, 2.35)], .025, maling(MORKT), r); dreid([(.28, 0), (.3, .02), (.3, .34)], maling('#c8503c', .25), r, (1.1, -4.45, .98)); syl(.31, .04, (1.1, -4.45, 1.34), maling('#b0432f', .25), r); [kasse((.5, .05, .62), (-1.0 + .62 * i, -4.67, .47), maling('#f6efdf'), r) for i in range(5)]
OPPV = [syl(.17, .022, (-1.0, -4.45, 1.0 + .026 * i), maling('#fbf7ec', .3), r) for i in range(9)]
r = tomt(GAR, '#7fb0a0', '#c9ced2'); [(kasse((.62, .42, 2.1), (-2.1 + .68 * i, -4.25, 1.08), maling(('#4b86c4', '#3a6a9e')[i % 2]), r), [kasse((.34, .03, .03), (-2.1 + .68 * i, -4.47, 1.8 - .08 * j), maling('#26313a', .5, 0, 0), r) for j in range(3)], ball(.03, (-1.9 + .68 * i, -4.48, 1.1), maling('#e3ae45', .3), r)) for i in range(7)]; kasse((3.2, .42, .09), (0, -5.2, .46), maling(TRE), r); [kasse((.09, .36, .42), (a, -5.2, .22), maling(MORKT), r) for a in (-1.35, 1.35)]; kasse((.5, .06, .7), (1.35, -4.98, .84), maling('#fbf7ec', .8, .2, 0), r, (.1, 0, 0), .03)
r = tomt(BAK, '#b98a5c', '#8a5a34'); [kasse((.12, .08, 3.0), (a, -4.06, 1.5), maling(TRE), r) for a in (-2.6, -1.3, 0, 1.3, 2.6)]; [kasse((5.4, .08, .12), (0, -4.07, z), maling(TRE), r) for z in (.5, 2.7)]; kasse((1.1, .06, 1.35), (1.45, -4.2, 1.6), maling('#bfd4dc', .06, 0, 0), r); [ball(.055, (1.45 + s * .62, -4.26, 1.0 + .3 * i), maling('#ffe2a0', .3, 0, 0, lys=5), r) for s in (-1, 1) for i in range(5)]; kasse((.9, .7, .42), (-.2, -5.4, .22), maling(TRE), r); [syl(.13, 2.9, (-2.5 + .2 * i, -4.6 + .06 * (i % 2), 1.5), maling('#b3282d', .55, .4, 0), r, n=20) for i in range(4)]; stav([(.0, -4.3, 2.2), (.75, -4.3, 2.2)], .02, maling('#8d979d'), r); [flate([(-.16, 0), (.16, 0), (.12, .55), (-.12, .55)], .05, maling(c), r, (.12 + .25 * i, -4.36, 1.6)) for i, c in enumerate(('#d8412f', '#4b86c4', '#f0c566'))]


# bygda og byen: modeller på et langt bord
r = tom(None, (BYG, 0, 0)); kasse((9.4, 3.6, .4), (0, -5.6, -.2), maling('#6aa457', .5, 1.0, .3), r, fas=.1); kasse((9.4, 3.6, .4), (12.2 - 2.8, -5.6, -.2), maling('#a9b1b5', .5, .8, .3), r, fas=.1)
def hus(x_, y_, c, s=1., tak='#8a5a34'): t = tom(r, (x_, y_, 0)); kasse((.8 * s, .7 * s, .62 * s), (0, 0, .31 * s), maling(c), t); flate([(-.5 * s, 0), (.5 * s, 0), (0, .42 * s)], .8 * s, maling(tak), t, (0, 0, .62 * s)); kasse((.16 * s, .04, .32 * s), (.12 * s, -.36 * s, .17 * s), maling('#fbf7ec'), t, fas=.01); kasse((.17 * s, .04, .17 * s), (-.18 * s, -.36 * s, .36 * s), maling('#ffe2a0', .3, 0, 0, lys=1), t, fas=.01)
for a in ((-3.4, -4.6, '#c8503c', 1.1), (-1.9, -4.35, '#f0c566', 1.0), (1.7, -4.4, '#fbf7ec', 1.05), (3.2, -4.7, '#5f9ea0', 1.1)): hus(*a)
hus(-.1, -4.25, '#fbf7ec', 1.35, '#3a4660'); kasse((.36, .36, 1.6), (-.1, -4.2, .8), maling('#fbf7ec'), r); dreid([(.27, 0), (.01, .75)], maling('#3a4660'), r, (-.1, -4.2, 1.6), n=4)
[(syl(.05, .3, (a, b, .15), maling(MORKT), r), dreid([(.30, 0), (.02, .8)], maling('#4f8a4a'), r, (a, b, .25))) for a, b in ((-2.7, -4.2), (.95, -4.15), (2.45, -4.2), (4.1, -4.4), (-4.2, -4.5))]
random.seed(11)
for i in range(9): h = 1.5 + 1.7 * random.random(); a = 5.6 + .95 * i; b = -4.3 - .35 * (i % 2); kasse((.78, .7, h), (a, b, h / 2), maling(('#8fa3b5', '#c8786a', '#d3c3a0', '#5f7f8f')[i % 4]), r); [kasse((.12, .03, .15), (a - .22 + .22 * u, b - .36, .35 + .32 * v), maling('#ffe2a0', .3, 0, 0, lys=1.2) if (u * 3 + v * 5 + i) % 4 else maling('#3a4660', .3, 0, 0), r, fas=.008) for u in range(3) for v in range(int((h - .3) / .32))]

# ting som brukes flere ganger
SK = {k: skilt(*v) for k, v in dict(oppgave=('OPPGAVE', 1.35, .36, '#e58a63', '#fff8ea', .20), gruppe=('GRUPPE', 1.2, .36, '#d8412f', '#fff8ea', .20), forhold=('FORHOLD', 1.35, .36, '#8d3f4d', '#fff8ea', .20), regler=('REGLER', 1.5, .42, '#4b86c4', '#fff8ea', .27), kamp=('KAMP\nLØRDAG', 1.35, .78, '#d8412f', '#fff8ea', .25), burs=('BURSDAG\nLØRDAG', 1.5, .78, '#8d5a8c', '#fff8ea', .25), konflikt=('ROLLEKONFLIKT', 3.7, .62, '#3a4660', '#ffd98a', .40), front=('FRONTSTAGE', 2.5, .52, '#c8503c', '#fff8ea', .34), back=('BACKSTAGE', 2.3, .52, '#3a4660', '#ffd98a', .34), norm=('NORM', 1.5, .52, '#79ad58', '#fff8ea', .36), forv=('FORVENTNING', 2.5, .52, '#e58a63', '#fff8ea', .32), sos=('SOSIALISERING', 3.0, .54, '#3f6f78', '#fff8ea', .34), rolle=('ROLLE', 1.6, .54, '#c8503c', '#fff8ea', .38), rk=('ROLLEN', 1.4, .44, '#3f6f78', '#fff8ea', .27), du=('DU', .9, .44, '#d9a02f', '#fff8ea', .29), goff=('ERVING GOFFMAN\n1922 - 1982', 2.5, .86, '#3a4660', '#ffd98a', .25), laerer=('LÆRER', 1.15, .4, '#e58a63', '#fff8ea', .24), nabo=('NABO', 1.05, .4, '#79ad58', '#fff8ea', .24), tren=('TRENER', 1.25, .4, '#2f6c66', '#fff8ea', .24), abc=('1951', 1.1, .46, '#8a5a34', '#fbf0d0', .32), bygd=('BYGD', 1.2, .42, '#4f8a4a', '#fff8ea', .27), by=('BY', .9, .42, '#5f7f8f', '#fff8ea', .27)).items()}
for k, p, z in (('laerer', 'larer', 0),): pass
BLANK = skilt('', 1.7, .95, '#fbf7ec'); HAKER = [hake() for _ in range(3)]; ARK = [ark() for _ in range(3)]; TAU = [tau() for _ in range(9)]
SPM = ting(tom()); bokstaver('?', 1.1, (0, 0, 0), maling('#d8412f', .3, .5, .6), SPM, dyp=.18, feit=0)
UTR = [ting(tom()) for _ in range(2)]; [bokstaver('!', .7, (0, 0, 0), maling(c, .3, .5, .6), t, dyp=.14, feit=0) for t, c in zip(UTR, ('#f0c566', '#4b86c4'))]
SKY = sky(1.7, 1.0); BLOMK = tom(SKY, (0, -.12, 0)); [ball(.10, (.15 * cos(a), 0, .04 + .15 * sin(a)), maling('#e58fb0', .4), BLOMK, (1, .4, 1)) for a in [2 * pi * i / 6 for i in range(6)]]; ball(.09, (0, -.03, .04), maling('#f0c566', .4), BLOMK, (1, .5, 1)); stav([(0, 0, -.1), (.03, 0, -.34)], .02, maling('#4f8a4a'), BLOMK)
BOKA = bok(); BOKL = [lukket_bok('The Presentation\nof Self in\nEveryday Life', '1959', '#3f6f78'), lukket_bok('Vårt rollespill\ntil daglig', '1974', '#c8503c', .15)]
KAKE = ting(kake()); FB = [ting(fotball()) for _ in range(2)]; FB[1].scale = (1, 1, 1)
STAT = [Folk(topp=a, bukse=b) for a, b in (('#e58a63', '#46536b'), ('#d8412f', '#fbf7ec'), ('#fbf7ec', '#8d3f4d'))]; ALLE += STAT; KNOTT = []
for p in STAT: KNOTT.append(ball(.07, (0, 0, 1.02), maling(TRE), p.k)); syl(.03, .2, (0, 0, .95), maling(TRE), p.k)
kasse((.14, .05, .20), (.12, -.27, .62), maling('#fbf7ec', .5), STAT[0].k); bokstaver('10', .19, (0, -.292, .56), maling('#fbf7ec', .4, 0, 0), STAT[1].k, (pi / 2 - .16, 0, 0), .012, 0); [flate([(0, 0), (s * .13, .065), (s * .13, -.065)], .035, maling('#c8503c'), STAT[2].k, (0, -.222, .80), fas=.01) for s in (-1, 1)]
def stativ(i, x_, y_, v=0., q=1.):
    p = STAT[i]; vis([p.rot], q > .01); vis([p.hode], False); p.rot.location = (X0 + x_, y_, 0); p.rot.rotation_euler = (0, 0, v); p.rot.scale = (max(.01, q),) * 3; p.pek('V', (-.55, -.1, -1)); p.pek('H', (.55, -.1, -1)); return p
RAMME = ting(tom()); [kasse(s, q, maling('#e3ae45', .3, .8), RAMME, fas=.05) for s, q in (((2.9, .2, .22), (0, 0, 2.28)), ((2.9, .2, .22), (0, 0, .11)), ((.22, .2, 2.3), (-1.36, 0, 1.2)), ((.22, .2, 2.3), (1.36, 0, 1.2)))]
random.seed(5); KONF = [ting(ball(.06, (0, 0, 0), maling(('#d8412f', '#f0c566', '#4b86c4', '#79ad58', '#e58fb0')[i % 5], .4), None, (1, .4, 1))) for i in range(34)]; KFART = [(random.uniform(-1.6, 1.6), random.uniform(-.7, .2), random.uniform(2.2, 4.2)) for _ in KONF]
def konfetti(a, t, x_, y_, z):
    w = t - a
    if 0 < w < 2.4: [(vis([o], True), setattr(o, 'location', (X0 + x_ + vx * w, y_ + vy * w, max(.05, z + vz * w - 2.6 * w * w))), setattr(o, 'rotation_euler', (w * 7, w * 5, 0))) for o, (vx, vy, vz) in zip(KONF, KFART)]
TRAPP = ting(tom()); [kasse((1.5, 1.2, h), (x_, 0, h / 2), maling(c), TRAPP, fas=.05) for x_, h, c in ((-1.75, 1.15, '#c8503c'), (0, .6, '#f0c566'), (1.75, .12, '#4b86c4'))]
MOB = ting(tom()); kasse((2.1, .16, 3.5), (0, .12, 1.75), maling('#263238', .2, 0, .3), MOB, fas=.12); kasse((1.86, .04, 3.1), (0, .02, 1.78), maling('#cfeaf5', .4, 0, 0, lys=.55), MOB, fas=.03); syl(.12, .04, (0, .02, .13), maling('#51606a', .3), MOB, (pi / 2, 0, 0))
HJERTE = [ting(tom()) for _ in range(6)]; [(ball(.11, (s * .07, 0, .04), maling('#e2475a', .3), h, (1, .5, 1)) and None, flate([(-.165, 0), (.165, 0), (0, -.21)], .10, maling('#e2475a', .3), h, fas=.03)) for h in HJERTE for s in (-1, 1)]
HEI = ting(boble('Hva skjer?', 1.4, .5, '#2f7fb8', '#fff8ea', st=.23, hale=1)); CHAT = [ting(boble(a, b, .46, c, tc, h_, .21)) for a, b, c, tc, h_ in (('Haha, sykt!', 1.4, '#2f7fb8', '#fff8ea', -1), ('Ikke si det\ntil noen', 1.4, '#c8503c', '#fff8ea', 1), ('Lover!', .9, '#79ad58', '#fff8ea', -1))]
MINI = [ting(telefon(None, (0, 0, 0), (0, 0, 0))) for _ in range(12)]
BLITS = ting(kasse((9, .02, 6), (0, 0, 0), maling('#ffffff', .5, 0, 0, lys=3)))
AVIS = ting(tom()); [kasse((.42, .02, .56), (s * .2, 0, 0), maling('#e9e2d0', .8, .2, 0), AVIS, (0, 0, s * .2), .005) for s in (-1, 1)]; [kasse((.30, .012, .022), (s * .2, -.03 - .0 * s, .16 - .07 * i), maling('#6b675e', .8, 0, 0), AVIS, (0, 0, s * .2), .003) for s in (-1, 1) for i in range(5)]; kasse((.62, .014, .07), (0, -.035, .235), maling('#3a3630', .8, 0, 0), AVIS, fas=.004)
BABY = ting(tom()); ball(.17, (0, 0, .30), maling(HUD, .4), BABY); dreid([(.05, -.12), (.17, -.02), (.16, .12), (.10, .20)], maling('#bfe0ea', stripe=('#ffffff', 12)), BABY); [ball(.02, (s * .06, -.155, .33), glans('#1a1310'), BABY) for s in (-1, 1)]; stav([(-.05, -.155, .25), (0, -.17, .235), (.05, -.155, .25)], .008, maling('#7d2f28'), BABY); stav([(0, -.03, .46), (.03, -.05, .52), (0, -.08, .53)], .014, maling('#7a3f22'), BABY)
DUKKE = ting(tom()); ball(.08, (0, 0, .18), maling('#f0c7a0', .4), DUKKE); dreid([(.10, -.08), (.03, .12)], maling('#d8412f'), DUKKE); ball(.085, (0, .02, .20), maling('#d99a45'), DUKKE, (1, .9, .95))
SYTOY = ting(tom()); kasse((.5, .06, .34), (0, 0, 0), maling('#e58fb0', .7), SYTOY, (.4, 0, 0), .03); NAAL = tom(SYTOY); syl(.008, .22, (0, -.06, .1), maling('#c9ced2', .2, metall=.9), NAAL, (.5, .4, 0))
SIDE = ting(tom()); kasse((5.6, .10, 3.6), (0, 1.0, 1.75), maling('#ecdcb4', .7, .6, .3), SIDE, fas=.04); kasse((5.8, 2.6, .12), (0, -.2, -.02), maling('#ecdcb4', .7, .6, .3), SIDE, fas=.04); kasse((5.9, .12, 3.75), (0, 1.09, 1.75), maling('#8a3a30'), SIDE, fas=.04); [bokstaver(b, .5, (-1.9 + .62 * i, .92, 3.05), maling(c, .4, .3, .3), SIDE, dyp=.05, feit=0) for i, (b, c) in enumerate(zip('ABC', ('#c8503c', '#3f6f78', '#d9a02f')))]
KANNE = ting(tom()); syl(.13, .24, (0, 0, 0), maling('#5f9ea0', .3), KANNE); stav([(-.1, 0, -.05), (-.3, 0, .16)], .025, maling('#5f9ea0', .3), KANNE)
ISPEIL = ting(tom()); stav([(.75 * cos(a), 0, 1.25 + 1.0 * sin(a)) for a in [2 * pi * i / 40 for i in range(40)]], .07, maling('#e3ae45', .3, .6), ISPEIL, True); [syl(.05, 1.0, (s * .5, .1, .35), maling(MORKT), ISPEIL, (0, s * .1, 0)) for s in (-1, 1)]
SPG = ny(mesh([(.72 * cos(a), .02, 1.25 + .97 * sin(a)) for a in [2 * pi * i / 40 for i in range(40)]], [tuple(reversed(range(40)))]), maling('#dfe9ee', .02, metall=1.), ISPEIL, glatt=False)
GHATT = [ting(paa_hode(p, ball(.40, (0, 0, .0), maling('#f0c566', .4), None, (1, 1, .42)), syl(.52, .03, (0, 0, .02), maling('#f0c566', .4)))) for p in (P, X['v1'], X['v2'], X['lag'], X['forelder'])]
VEKT = ting(tom()); dreid([(.5, 0), (.45, .08), (.08, .16), (.06, 1.95), (.12, 2.0)], maling('#8a5a34'), VEKT); ARMV = tom(VEKT, (0, 0, 2.0)); kasse((3.2, .12, .12), (0, 0, 0), maling('#e3ae45', .3, .6), ARMV, fas=.04); SKAAL = [tom(VEKT), tom(VEKT)]
for s in SKAAL: dreid([(.1, -.02), (.45, .02), (.52, .10)], maling('#e3ae45', .3, .6), s); [stav([(.48 * cos(a), .48 * sin(a), .1), (0, 0, .9)], .01, maling('#8d979d'), s) for a in (0, 2.1, 4.2)]
KLOKKEH = ting(tom()); syl(.13, .04, (0, 0, 0), maling('#e3ae45', .3), KLOKKEH, (pi / 2, 0, 0)); syl(.11, .05, (0, -.005, 0), maling('#fbf7ec', .4, 0, 0), KLOKKEH, (pi / 2, 0, 0)); kasse((.014, .01, .09), (0, -.035, .04), maling('#c8503c'), KLOKKEH, fas=.003)
DEK = ting(tom()); kasse((.95, .55, .26), (0, 0, .5), maling('#4b86c4', .7), DEK, fas=.1)


# ---------- små hjelpere ----------
EKSTRA = [*FESTH, *FLOYTE, *SKJERF, *SYK, *KOKKH, *GHATT, BRETT, *kopp]; fram0 = fram
def fram(p, drakt=None, *ting):
    """Hatter, fløyter og kopper henger fast i figurene, men vises bare når scenen ber om det."""
    fram0(p, drakt, *ting); vis([o for o in EKSTRA + TLFX if p.rot.name in OPP(o)], False)
def OPP(o, K={}):
    if o.name not in K:
        l, q = [], o
        while q: l.append(q.name); q = q.parent
        K[o.name] = l
    return K[o.name]
T = 0.; NEDV, NEDH = (-.3, -.04, -1), (.3, -.04, -1); OPPH, OPPV_ = (.42, -.2, 1), (-.42, -.2, 1)
def st(p, x_, y_, v=0., m='smil', b=.4, H=None, V=None, d=None, ting=(), z=0., lean=(0, 0), hode=(0, 0, 0), se=(0, 0), sur=0., q=1., bl=None):
    p = X[p] if isinstance(p, str) else p; fram(p, d or ('hjemme' if p in (P, Q, P3, P4) else None), *ting); f = ALLE.index(p) * 1.3; fr = lambda k: .5 * sin(T * k + f) + .5 * sin(T * k * .63 + 2 * f)
    p.staa(X0 + x_, y_, v, z, lean, (hode[0] + .02 * fr(1.6), hode[1] + .02 * fr(1.1), hode[2] + .035 * fr(.9)))
    if H: p.pek('H', H)
    if V: p.pek('V', V)
    p.uttrykk(('o' if sin(T * 15 + f) > .15 else 'smil') if m == 'snakk' else m, blunk(T, f) if bl is None else bl, b, sur, se)
    if q != 1: p.rot.scale = (max(.01, p.h * q),) * 3
    return p
def kam(a, b, p0, p1, m0, m1=None, mm=43, f=3.5, fokus=None): u = myk(a, b, T); k = lambda q: (q[0] + X0, q[1], q[2]); m = mix3(m0, m1 or m0, u); kamera(k(mix3(p0, p1, u)), k(m), mm, k(fokus or m), f)
def plass(o, p, q=1., rot=(0, 0, 0)): vis([o], q > .01); o.location = (X0 + p[0], p[1], p[2]); o.scale = (max(.01, q),) * 3; o.rotation_euler = rot
def rom(k): r = -k * pi / 3; KAR.rotation_euler = (0, 0, r); return r
def forheng(a=0., y=-5.75):
    vis([TEA], True); TEA.location = (X0, y, 0)
    for s, l in TEP.items():
        for i, o in enumerate(l): b = mix(.215, .085, a); o.location = (s * (1.80 - (b * i) - .05), .05 * (i % 2) + .02 * sin(T * 1.4 + i) * (1 - a), 1.42); o.scale = (mix(.86, .55, a), .8, 1)
def skift(plan, d0, t):
    """Klesbytte med snurr ved hver tid i plan."""
    d, v, z = d0, 0., 0.
    for a, dr in plan:
        if t > a: d, vv, zz = snurr(t, a, d, dr, .6); v += vv; z += zz
    return d, v, z


# ---------- nye scener ----------
def r8(t):  # rolle: normer og forventninger til en oppgave, en gruppe, et forhold
    rom(HJEM); forheng(); TI = [o_(8, 'oppgave', .55), o_(8, 'plass', .64), o_(8, 'forhold', .84)]; q = spr(a_(8) + .9, .6, t); plass(SK['rolle'], (0, -7.0, 2.62), q)
    for i, (k, x_) in enumerate(zip(('oppgave', 'gruppe', 'forhold'), (-1.75, 0, 1.75))): q = spr(TI[i] - .25, .6, t); stativ(i, x_, -7.0, -.12 * (i - 1) + 2 * pi * (1 - myk(TI[i] - .25, TI[i] + .5, t)), q); plass(SK[k], (x_, -7.75, .20), spr(TI[i] + .1, .5, t), (-.15, 0, 0))
    if t < TI[0]: u = myk(TI[0] - .8, TI[0] - .1, t); st(P, -3.6 * u, -7.3, -1.4 * myk(TI[0] - 1.1, TI[0] - .7, t) * (u < 1), H=(.5, -.6, .4 + .2 * sin(t * 5)), m='smil', z=.05 * abs(sin(t * 9)) * (0 < u < 1))
    kam(a_(8) - 1, b_(8), (0, -14.0, 2.0), (0, -13.1, 1.85), (0, -7, 1.32), mm=36, f=5)
def r9(t):  # en norm: ingen skilt, men alle vet det. køen i butikken
    r = rom(BUTIKK); folk_i_rom(t, r); s = o_(9, 'ofte', .55); plass(SK['norm'], (-.2, -5.3, 2.72), spr(a_(9) + .3, .6, t)); [st(n, x_, -6.15, 1.25, se=(.3, 0)) for n, x_ in (('v1', .10), ('v2', -.75))]; g = topp(a_(9) + 1.2, a_(9) + 4.2, t); st(P, -1.65 + 1.25 * g, -6.15 - .85 * g, 1.25 - .5 * g, 'rett' if g > .5 else 'smil', .3 + g, se=(.8 * g, 0), d='kunde', ting=('kurv',), z=.03 * abs(sin(t * 9)) * (0 < g < .97))
    if g > .55: X['v1'].hode.rotation_euler = (0, 0, -.9); X['v1'].uttrykk('rett', 0, 1.6); X['v2'].hode.rotation_euler = (0, 0, -.8); X['v2'].uttrykk('rett', 0, 1.6)
    if t > s: plass(BLANK, (-1.55, -5.7, 2.30), .8 * spr(s, .6, t), (0, .03 * sin(t * 2), .15)); P.hode.rotation_euler = (-.22, 0, -.5); P.uttrykk('skjev', blunk(t), 1.2)
    kam(a_(9), b_(9), (-.4, -12.4, 1.75), (-.5, -11.7, 1.7), (-.35, -5.8, 1.42), mm=41, f=4)
def r10(t):  # en forventning: bestemor håper på besøk
    r = rom(BESTEMOR); lys(.5); bm_stol(t, r, .05, hode=(-.08, .08, .25)); BM.uttrykk('smil', blunk(t), .9, se=(.7, .5)); q = spr(a_(10) + .2, .7, t); plass(SKY, (1.25, -5.4, 2.25 + .03 * sin(t * 1.7)), .95 * q); plass(SK['forv'], (0, -6.9, .32), spr(a_(10) + .7, .6, t), (-.2, 0, 0)); kam(a_(10) - .8, b_(10) + .6, (.35, -10.9, 1.72), (.25, -10.3, 1.7), (.3, -5.3, 1.45), mm=43, f=3.5)
def r11(t):  # læreren forklarer, retter, behandler likt
    r = rom(KLASSE); folk_i_rom(t, r); A, B = o_(11, 'retter', .48), o_(11, 'behandler', .66)
    if t < A - .2: p = st('larer', -1.75, -5.0, .25, 'snakk', .8, H=(.75, .5, .55 + .12 * sin(t * 4)), V=(-.3, -.8, -.2)); kam(a_(11) - .6, A, (.2, -10.3, 1.65), (-.1, -9.8, 1.6), (-.6, -5, 1.45), mm=43)
    elif t < B - .1: st('larer', .0, -6.2, .1, 'smil', .2, H=(-.25, -.95, .15 + .08 * sin(t * 9)), V=(-.35, -.9, .05), hode=(.25, 0, 0), se=(0, -.7)); plass(ARK[0], (-.10, -6.82, .72), 1.15, (-.75, 0, 0)); kam(A, B, (.45, -8.9, 1.9), (.3, -8.6, 1.85), (-.02, -6.3, 1.18), mm=48, f=2.6)
    else:
        u = spr(B + .5, .6, t); st('larer', 0, -5.75, 0, 'smil', .9, H=(.85, -.55, mix(-.4, .1, u)), V=(-.85, -.55, mix(-.4, .1, u))); [(st(n, s * 1.15, -6.25, -s * .55, 'smil', .8 * u, H=(.2, -.9, .1) if s > 0 else NEDH, V=(-.2, -.9, .1) if s < 0 else NEDV), plass(ARK[i], (s * .68, -6.65, 1.02), 1.1 * u, (-.15, 0, 0))) for i, (n, s) in enumerate((('v1', -1), ('v2', 1)))]; kam(B, b_(11) + .5, (0, -11.6, 1.6), (0, -11.0, 1.55), (0, -5.9, 1.15), mm=43)
def r12(t):  # eleven møter opp, hører etter, gjør leksene
    r = rom(KLASSE); folk_i_rom(t, r); vis([X['v1'].rot], False); A = [o_(12, 'møter', .42), o_(12, 'hører', .64), o_(12, 'gjør', .82)]; u = myk(a_(12) - .3, A[0] + .5, t); inne = A[0] + .5; st(P, mix(-3.0, -.2, u), -6.35, mix(1.3, 0, myk(A[0] + .1, A[0] + .7, t)), 'smil', .5 + .5 * (t > A[1]), d='elev', z=.05 * abs(sin(t * 9)) * (u < .98), hode=(0, .22 * topp(A[1], A[1] + 1.0, t), 0), H=mix3(NEDH, (.55, -.1, .95), topp(A[1] - .1, A[1] + 1.1, t)), V=NEDV)
    if t > A[2]: P.pek('H', (-.15, -.95, .05 + .06 * sin(t * 11))); P.pek('V', (.2, -.95, -.02)); plass(BOKA, (0 - .2, -6.92, .74), .62 * spr(A[2], .4, t), (-1.0, 0, 0)); P.hode.rotation_euler = (.22, 0, 0)
    [plass(h, (1.15 + .0 * i, -6.6, .52 + .50 * i), .85 * spr(a + .15, .45, t), (0, .05 * (i - 1), -.2)) for i, (h, a) in enumerate(zip(HAKER, A))]; kam(a_(12) - .4, b_(12) + .4, (.1, -11.3, 1.55), (.25, -10.6, 1.5), (.15, -6.1, 1.12), mm=43)
STOR = [.42, .60, .80, 1.]
def r13(t):  # ingen manual. sosialisering: vokse opp
    B = o_(13, 'du', .47);
    if t < B - .15: rom(HJEM); D['time'].rotation_euler = (0, rad(120), 0); st(P, 0, -6.1, 0, 'o' if t > a_(13) + 1.2 else 'smil', 1.0, d='elev', H=(.1, -1, .12), V=(-.1, -1, .12), hode=(.30 - .5 * topp(a_(13) + 2.3, a_(13) + 4.2, t), 0, .30 * sin((t - a_(13)) * 2.2) * (t > a_(13) + 1.8)), se=(0, -.8)); plass(BOKA, (0, -6.86, .66), .72, (-.95, 0, 0)); kam(a_(13) - .5, B, (.55, -9.9, 2.0), (.3, -9.2, 1.95), (0, -6.2, 1.16), mm=45, f=2.8)
    else:
        r = rom(BANE); lys(0); S1 = o_(13, 'sosialisering', .62); plass(SK['sos'], (0, -5.1, 2.62), spr(S1 - .1, .6, t))
        for i, (p, d, s) in enumerate(zip((P4, P3, Q, P), ('pysj', 'barnebarn', 'spiller', 'elev'), STOR)): a = B + .1 + .85 * i; q = spr(a, .5, t); st(p, -1.75 + 1.12 * i, -6.4, 0, 'smil', .6, d=d, q=s * q, z=.12 * topp(a, a + .4, t), H=(.5, -.3, .9 + .2 * sin(t * 9)) if t > a + .4 and t < a + 1.3 else None) if q > .01 else None
        E = o_(13, 'andre', .95) - .9
        for n, x_, a in (('forelder', -2.6, E - .6), ('v1', 2.55, E - .2)): q = spr(a, .5, t); st(n, x_, -6.0, .5 if x_ < 0 else -.5, 'smil', .8, q=q, H=(.9, -.4, -.1) if x_ < 0 else None, V=(-.9, -.4, -.1) if x_ > 0 else None) if q > .01 else None
        kam(B - .2, b_(13) + .6, (0, -13.4, 1.55), (0, -12.8, 1.5), (0, -6.2, 1.28), mm=41, f=5)
def r19(t):  # som elev
    r = rom(KLASSE); folk_i_rom(t, r); vis([X['v1'].rot], False); A, B = o_(19, 'rekker', .66), o_(19, 'gjør', .85); st(P, -.95, -4.80, .08, 'smil' if t < B else 'rett', .7, d='elev', hode=(mix(-.03, .25, myk(B - .1, B + .3, t)), 0, 0), H=mix3((.1, -.95, -.1), OPPH, myk(A - .2, A + .2, t) * (1 - myk(B - .2, B + .2, t))), V=(.1, -.95, -.15), se=(0, -.8 * (t > B)))
    if t > B: P.pek('H', (-.05, -.95, -.06 + .05 * sin(t * 12)))
    p = st('larer', .95, -6.5, 2.6, 'smil', .6, H=(.4, -.8, .1), hode=(.02, 0, .15)); kam(a_(19) - 1.2, b_(19), (1.35, -10.2, 1.75), (.55, -9.4, 1.62), (-.35, -5.0, 1.25), (-.7, -4.9, 1.2), mm=43, fokus=(-.9, -5.1, 1.2), f=2.8)
def r20(t):  # som venn
    rom(HJEM); lys(.4); B = o_(20, 'holder', .55); st(P, -.55, -5.55, .55, 'smil', .7, d='hjemme', ting=('tlf_hand',) if t < B else (), H=(-.1, -1, .05) if t < B else mix3((-.1, -1, .05), (-.42, -.75, .85), myk(B + .8, B + 1.3, t))); st('v1', .72, -5.55, -.62, 'snakk' if t > B - .3 else 'smil', .8, V=(-.75, -.3, .85) if t > B - .3 else (-.2, -.9, -.1), lean=(0, -.12 * myk(B - .4, B, t)))
    if t < B: q = spr(a_(20) + 1.0, .5, t); plass(HEI, (.02, -6.1, 1.93), .85 * q, (0, .04, 0))
    if t > B: P.uttrykk('o' if t < B + .8 else 'smil', blunk(t), 1.5)
    kam(a_(20) - .6, b_(20) + .4, (0, -10.4, 1.5), (0, -9.6, 1.42), (.05, -5.5, 1.28), mm=43, f=2.8)
def r21(t):  # som spiller
    r = rom(BANE); folk_i_rom(t, r); vis(FLOYTE, True); A, B = o_(21, 'presis', .52), o_(21, 'gir', .66); st('trener', 1.25, -5.5, -.5, 'rett' if t < A else 'smil', .5, V=(-.45, -.85, -.10), hode=(.2 * (t < A), 0, .1)); vis(FLOYTE, True); vis([KLOKKEH], True); KLOKKEH.location = haand(X['trener'], 'V') + Vector((0, -.09, .06)); KLOKKEH.rotation_euler = (0, 0, -.4); u = myk(a_(21) + .6, A + .2, t); st(P, mix(-3.4, .02, u), -6.3, mix(1.35, .15, myk(A - .1, A + .3, t)), 'smil', .6, d='spiller', z=.09 * abs(sin(t * 11)) * (.01 < u < .99), lean=(.12 * (u < .95), 0))
    if t > B - .1: h = abs(sin((t - B) * 5.2)); P.rot.location.z = .28 * h; P.pek('H', (.5, -.3, .8 * h)); P.pek('V', (-.5, -.3, .8 * h)); P.uttrykk('rop', 0, 1.0)
    kam(a_(21) - .4, b_(21) + .4, (-.2, -11.9, 1.45), (.1, -11.2, 1.4), (.1, -5.8, 1.2), mm=41, f=4)
def r22(t):  # som barnebarn
    r = rom(BESTEMOR); lys(.3); B = o_(22, 'høflig', .52); C_ = o_(22, 'forteller', .68); bk = topp(B - .1, B + .9, t); bm_stol(t, r, .05, hode=(.02, 0, -.35)); BM.uttrykk('smil', blunk(t), 1, se=(-.8, 0)); st(P, -1.35, -5.75, .85, 'snakk' if t > C_ else 'smil', .6, d='barnebarn', ting=('blomst',), lean=(.28 * bk, 0), hode=(.2 * bk, 0, 0), H=(.1, -1, -.15), V=(-.6, -.6, .15 + .2 * sin(t * 5)) if t > C_ else (.0, -.6, -.7)); kam(a_(22) - .4, b_(22) + .4, (.5, -10.3, 1.6), (.2, -9.7, 1.55), (-.7, -5.3, 1.25), mm=43, f=3)
def r23(t):  # som kunde
    r = rom(BUTIKK); folk_i_rom(t, r); B, C_ = o_(23, 'betaler', .55), o_(23, 'går', .75); u = myk(B - .5, B, t); w = myk(C_ + .1, b_(23) + .5, t); st(P, mix(.0, -2.6, w), -6.3, mix(.55, -1.35, myk(C_ - .1, C_ + .35, t)), 'smil', .6, d='kunde', ting=('kurv',), H=mix3(NEDH, (.75, -.65, .28), u * (1 - myk(C_ - .2, C_ + .1, t))), z=.05 * abs(sin(t * 9)) * (.02 < w < .98)); vis([MYNT], B - .4 < t < C_ - .1); X['kjopmann'].pek('H', OPPH if t > C_ else (-.35, -.9, .05)); kam(a_(23) - .5, b_(23) + .5, (-.1, -11.2, 1.65), (-.3, -11.0, 1.6), (.1, -5.7, 1.22), (-.35, -5.7, 1.2), mm=43)
def r25(t):  # kolleger, besteforeldre, første date
    A, B, C_ = o_(25, 'kolleger', .52), o_(25, 'med', .60) if False else o_(25, 'besteforeldre', .66), o_(25, 'første', .86)
    if t < B - .35: sted(KON); st(P, -.75, -6.3, .55, 'snakk', .5, d='elev', H=(.2, -.9, .2 + .1 * sin(t * 5)), V=(-.4, -.7, -.3)); st('forsker0', .85, -6.2, -.55, 'smil', .8, H=(-.1, -.9, .1)); vis(P.ting['drakt:elev'], False); kam(a_(25) - .5, B, (.1, -11.0, 1.6), (0, -10.4, 1.55), (.05, -5.9, 1.25), mm=43)
    elif t < C_ - .3: r = rom(BESTEMOR); lys(.3); bm_stol(t, r, .05, hode=(.02, 0, -.3)); st(P, -1.25, -5.85, .8, 'smil', .8, d='barnebarn', H=(.4, -.9, -.1), V=NEDV, lean=(.1, 0)); kam(B - .4, C_, (.3, -9.9, 1.55), (.15, -9.5, 1.5), (-.65, -5.4, 1.25), mm=43)
    else: sted(RES); lys(.35); st(P, .30, -5.55, .75, 'smil', 1.7, d='barnebarn', se=(.7 * sin(t * 2.2), -.3), H=(.35, -.85, .1), V=(-.3, -.5, .9)); st('date', 2.0, -5.55, -.75, 'smil', .8, hode=(.08, -.08, 0)); [plass(h, (1.15 + .22 * sin(t * 1.5 + 2 * i), -5.7, 1.35 + .42 * ((t - C_) * .55 + i * .5)), spr(C_ + .2 + .5 * i, .4, t)) for i, h in enumerate(HJERTE[:2])]; kam(C_ - .4, b_(25) + .7, (1.2, -9.6, 1.5), (1.17, -9.0, 1.45), (1.15, -5.6, 1.22), mm=43, f=2.6)
def r26(t):  # rollen, og hvordan du spiller den
    rom(HJEM); forheng(); A, B = o_(26, 'rollen', .45), o_(26, 'hvordan', .62); stativ(1, -1.05, -7.2, .15, spr(a_(26) + .1, .5, t)); plass(SK['rk'], (-1.05, -7.95, .24), spr(A - .1, .5, t), (-.15, 0, 0)); q = spr(B - .1, .5, t)
    if q > .01: d_ = t - B; st(P, 1.05, -7.2, -.12, 'rop' if sin(d_ * 3.1) > 0 else 'skjev', 1.1, d='spiller', q=q, H=mix3(OPPH, (.9, -.4, .1), .5 + .5 * sin(d_ * 3.1)), V=mix3((-.9, -.4, .1), OPPV_, .5 + .5 * sin(d_ * 3.1)), lean=(0, .10 * sin(d_ * 3.1)), z=.08 * abs(sin(d_ * 6.2))); plass(SK['du'], (1.05, -7.95, .24), spr(B + .3, .5, t), (-.15, 0, 0))
    kam(a_(26) - .4, b_(26) + .4, (0, -13.2, 1.7), (0, -12.6, 1.6), (0, -7, 1.02), mm=40, f=4)
def r27(t):  # to elever, samme rolle
    r = rom(KLASSE); folk_i_rom(t, r); A, B = o_(27, 'den', .42), o_(27, 'andre', .68); st('v1', -.95, -4.80, .05, 'rett' if t > A else 'smil', .2, H=(.05, -.95, -.10 + .05 * sin(t * 12)), V=(.15, -.95, -.15), hode=(.26, 0, 0), se=(0, -.8)); s = t > B - .2; st('v2', 1.05, -4.80, -.05, 'rop' if s and sin(t * 9) > .2 else 'smil', 1. if s else .4, H=(.8, -.4, .35 + .5 * sin(t * 6)) if s else (.1, -.95, -.1), V=(-.8, -.4, .35 + .5 * sin(t * 6 + 1.5)) if s else (-.1, -.95, -.1), hode=(-.05, .12 * sin(t * 5) * s, .25 * sin(t * 2.6) * s))
    vis([X['larer'].rot], False); u = myk(A - .5, A + .2, t); w = myk(B - .6, B + .2, t); kamera(mix3(mix3((.05, -11.0, 1.55), (-.7, -8.6, 1.45), u), (1.0, -8.5, 1.45), w), mix3(mix3((.05, -5, 1.2), (-.93, -4.8, 1.12), u), (1.05, -4.8, 1.2), w), 43, None, 3)
def r28(t):  # rammene fyller du selv
    rom(HJEM); forheng(); A = o_(28, 'rammene', .3); B = o_(28, 'fyller', .5); C_ = o_(28, 'personlighet', .85); plass(RAMME, (0, -7.2, 0), spr(a_(28) + .1, .6, t)); d, v, z = skift([(B + .1, 'hjemme'), (B + 1.1, 'barnebarn'), (C_ - .1, 'hjemme')], 'elev', t); w = t > B; st(P, 0, -6.62, v, 'smil' if t < C_ else 'rop', .8, d=d, z=z, V=mix3((-.9, -.3, .3), OPPV_, .5 + .5 * sin(t * 4)) if w else NEDV, H=mix3(OPPH, (.9, -.3, .3), .5 + .5 * sin(t * 4)) if w else NEDH); konfetti(C_, t, 0, -7.0, 1.2); kam(a_(28) - .5, b_(28) + .8, (0, -12.7, 1.6), (0, -11.9, 1.5), (0, -7, 1.22), mm=41, f=4)
def dra(t, a, y=-7.1, styrke=1., d='hjemme'):
    """Hovedpersonen dras i begge armer. Returnerer svaien."""
    s = styrke * (.16 * sin((t - a) * 2.3) + .05 * sin((t - a) * 5.1)); st(P, .55 * s, y, 0, 'rett', 1.2, d=d, sur=.8, lean=(0, .75 * s), hode=(0, -.5 * s, .9 * s), H=(1, -.12, .05), V=(-1, -.12, .05), se=(3 * s, 0)); return s
def r29(t):  # rollekonflikt
    rom(HJEM); forheng(); A = o_(29, 'rollekonflikt', .85); s = dra(t, a_(29)); st('lag', 2.35, -7.1, -1.2, 'rop' if s > .05 else 'rett', .6, V=(-.9, -.35, .05), H=(-.55, -.8, -.05), lean=(0, .16)); st('v1', -2.35, -7.1, 1.2, 'rop' if s < -.05 else 'rett', .6, H=(.9, -.35, .05), V=(.55, -.8, -.05), lean=(0, -.16)); strekk(TAU[0], haand(P, 'H'), haand(X['lag'], 'V'), .03); strekk(TAU[1], haand(P, 'V'), haand(X['v1'], 'H'), .03); plass(SK['konflikt'], (0, -8.3, .34 + 1.8 * (1 - myk(A - .35, A + .05, t))), 1. if t > A - .35 else 0, (-.15, 0, 0)); kam(a_(29) - .8, b_(29) + .3, (0, -14.3, 1.75), (0, -13.6, 1.6), (0, -7, 1.12), mm=41, f=5)
def r30(t):  # sjefen i midten
    rom(HJEM); forheng(); A, B = o_(30, 'lederen', .47), o_(30, 'ansatte', .72); plass(TRAPP, (0, -7.1, 0)); o, n = t > A and t < B - .2, t > B - .1; st('forsker0', -1.75, -7.1, .6, 'snakk' if o else 'rett', .4, z=1.15, H=(.75, -.6, .1 + .1 * sin(t * 6)) if o else NEDH, sur=.8 * o); lo = -1 if o else (1 if n else sin(t * 1.4)); st('sjef', 0, -7.1, .45 * lo, 'rett', 1.3, z=.60, hode=(-.12 if o else .14 * n, 0, .35 * lo), se=(lo * .5, .5 * o - .5 * n), H=(.5, -.6, -.2) , V=(-.5, -.6, -.2)); [st(m, x_, y_, -.7, 'snakk' if n else 'rett', .5, z=.12, V=(-.7, -.5, .5 + .2 * sin(t * 7 + i)) if n else NEDV) for i, (m, x_, y_) in enumerate((('v2', 1.45, -7.35), ('forelder', 2.1, -7.0)))]
    plass(UTR[0], (-.85, -7.6, 2.55), spr(A + .3, .5, t) if t < 999 else 0, (0, .1 * sin(t * 6) * o, 0)); plass(UTR[1], (.95, -7.6, 2.0), spr(B + .3, .5, t), (0, .1 * sin(t * 6) * n, 0)); kam(a_(30) - .5, b_(30) + .4, (0, -14.2, 2.1), (0, -13.2, 2.0), (0, -7, 1.55), mm=41, f=5)
def r31(t):  # forelder med frist
    sted(KON); KVIS.rotation_euler = (0, t * .9, 0); B = o_(31, 'frist', .72); w = myk(B - .3, B + .3, t); st('forelder', .18, -4.68, -.45, 'rett', 1.0 * w, H=(-.45, -.95, -.02 + .05 * sin(t * 17)), V=(-.25, -.95, -.02 + .05 * sin(t * 17 + 2)), hode=(mix(.18, -.10, w), 0, .95 * w * (t < B + 1.3)), sur=.4 * w, se=(0, -.6 + w)); kam(a_(31) - .4, b_(31) + .4, (-.9, -10.6, 1.9), (-.2, -9.3, 1.75), (.15, -4.9, 1.45), mm=43, f=3)
def r32(t):  # skolen ringer
    B = o_(32, 'barnet', .42)
    if t < B - .15: sted(KON); st('forelder', .1, -4.72, 0, 'o', 1.8, hode=(0, .08, .02), H=(.60, -.30, .74), V=(.15, -.95, -.05)); telefon_i_haand(t); kam(a_(32) - .4, B, (.7, -8.6, 1.65), (.55, -8.2, 1.6), (.12, -4.9, 1.38), mm=48, f=2.4)
    else: r = rom(KLASSE); folk_i_rom(t, r); vis([X['v1'].rot, X['v2'].rot], False); sk = .012 * sin(t * 31) * (sin(t * 1.9) > .2); st('liten', .15 + sk, -6.3, .05, 'rett', 1.4, q=.68, sur=-1, hode=(.16, .14, 0), bl=.55); vis(SKJERF + SYK, True); st('larer', -.85, -6.1, .55, 'snakk', 1.2, H=(.85, -.35, -.45), V=(-.60, -.30, .74)); telefon_v(X['larer']); kam(B - .2, b_(32) + .4, (.4, -9.9, 1.35), (.3, -9.4, 1.28), (-.22, -6, 1.0), mm=45, f=2.8)
TLFX = [ting(telefon(X['forelder'].arm['H'], (0, -.075, -.40), (0, 0, 0))), ting(telefon(X['larer'].arm['V'], (0, -.075, -.40), (0, 0, 0)))]
def telefon_i_haand(t): vis([TLFX[0]], True)
def telefon_v(p): vis([TLFX[1]], True)
def r33(t):  # arbeidstaker og forelder drar hver sin vei
    rom(HJEM); forheng(); s = .15 * sin((t - a_(33)) * 2.1); p = st('forelder', s * .6, -7.1, 0, 'rett', 1.4, sur=-.8, lean=(0, .8 * s), hode=(0, -.4 * s, 1.6 * s), H=(1, -.12, -.1), V=(-1, -.12, -.1)); st('sjef', -2.35, -7.0, 1.15, 'rett', .3, H=(.9, -.4, .1), sur=.4, lean=(0, -.12)); st('liten', 2.2, -7.2, -1.0, 'rett', 1.5, q=.68, sur=-1, V=(-.95, -.3, .35), bl=.4); vis(SKJERF + SYK, True); strekk(TAU[0], haand(p, 'V'), haand(X['sjef'], 'H'), .03); strekk(TAU[1], haand(p, 'H'), haand(X['liten'], 'V'), .04); kam(a_(33) - .5, b_(33) + .8, (0, -13.6, 1.6), (0, -12.9, 1.5), (0, -7, 1.08), mm=41, f=5)
def r34(t):  # bursdag på lørdag
    rom(HJEM); B = o_(34, 'bursdag', .7); q = spr(B - .1, .6, t); st(P, -.65, -5.75, .5, 'smil', .9, d='hjemme', H=(.25, -.9, .2) if t > B else NEDH); st('v1', .75, -5.75, -.5, 'snakk', 1., V=(-.35, -.9, .1), H=(.1, -.95, .05)); plass(KAKE, (.08, -6.5, .66), .8 * spr(B - .3, .5, t)); plass(SK['burs'], (0, -5.0, 2.22), q, (0, .02 * sin(t * 2), 0)); vis([FESTH[0]], t > B - .3); kam(a_(34) - .5, b_(34) + .4, (0, -11.0, 1.7), (0, -10.4, 1.62), (0, -5.6, 1.42), mm=41, f=3.5)
def r35(t):  # kamp samme dag
    r = rom(BANE); B = o_(35, 'kamp', .7); vis(FLOYTE, True); [st(n, x_, -6.0, 0, 'rop' if t > B else 'smil', .8, z=.14 * abs(sin(t * 6 + i)) * (t > B), H=OPPH if t > B else NEDH, V=OPPV_ if t > B else NEDV) for i, (n, x_) in enumerate((('lag', -1.0), ('trener', 1.1)))]; vis(FLOYTE, True); plass(SK['kamp'], (0, -5.0, 2.25), spr(B - .2, .6, t)); plass(FB[0], (.05, -6.6, .17), 1, (t, 0, 0)); kam(a_(35) - .4, b_(35) + .4, (0, -11.6, 1.5), (0, -11.0, 1.45), (0, -5.6, 1.38), mm=41, f=4)
def r36(t):  # vennen venter
    rom(HJEM); lys(.4); vis(FESTH[:2], True); st('v1', -.75, -5.6, .35, 'rett', 1.2, hode=(0, .05, .5 * sin(t * 1.2)), H=(.2, -.9, -.05), sur=-.4); st('v2', 1.35, -5.4, -.3, 'rett', .8, hode=(0, 0, -.3)); vis(FESTH[:2], True); plass(KAKE, (.35, -6.3, .02), 1.35); kam(a_(36) - .4, b_(36) + .4, (.3, -10.3, 1.5), (.2, -9.8, 1.42), (.2, -5.7, 1.05), mm=43, f=3)
def r37(t):  # laget venter
    r = rom(BANE); st('lag', -1.25, -6.0, .3, 'rett', 1.0, hode=(0, .04, .6 * sin(t * 1.3)), sur=-.4); st('trener', 1.3, -5.9, -.3, 'rett', 1.0, V=(-.45, -.85, -.10), hode=(.2, 0, 0)); vis(FLOYTE, True); vis([KLOKKEH], True); KLOKKEH.location = haand(X['trener'], 'V') + Vector((0, -.09, .06)); KLOKKEH.rotation_euler = (0, 0, -.2); plass(FB[0], (.02, -6.2, .17)); stativ(1, .02, -5.75, 0, .96); kam(a_(37) - .4, b_(37) + .4, (-.3, -11.3, 1.45), (-.2, -10.8, 1.4), (0, -5.8, 1.1), mm=42, f=4)
def r38(t):  # begge er rimelige: vekta står i vater
    rom(HJEM); forheng(); B = o_(38, 'vanskelige', .5); h = .20 * sin((t - a_(38)) * 1.7) * (1 - myk(B, B + 2.2, t)); plass(VEKT, (0, -7.6, 0)); ARMV.rotation_euler = (0, h, 0); [setattr(s, 'location', (sg * 1.5 * cos(h), 0, 2.0 - sg * 1.5 * sin(h) - .92)) for s, sg in zip(SKAAL, (-1, 1))]; z = [2.0 + 1.5 * sin(h) - .88, 2.0 - 1.5 * sin(h) - .88]; plass(KAKE, (-1.5 * cos(h), -7.6, z[0]), .85); plass(FB[0], (1.5 * cos(h), -7.6, z[1] + .17), 1.2); st(P, 0, -8.3, 0, 'rett', 1.4, d='hjemme', z=0, hode=(.05, 0, -2.4 * h if abs(h) > .03 else .45 * sin(t * 1.5)), se=(-4 * h, 0), H=(.8, -.5, .1), V=(-.8, -.5, .1), sur=-.6); kam(a_(38) - .4, b_(38) + .8, (0, -13.2, 1.75), (0, -12.3, 1.65), (0, -7.2, 1.3), mm=41, f=5)
def mini(p, x_, y_, v=0., q=.55, **k): return st(p, x_, y_, v, q=q, **k)
def r39(t):  # små samfunn: rollene floker seg
    sted(BYG); F_ = [('larer', -2.6, -5.9, .3), ('v1', -1.0, -6.5, .2), ('trener', .3, -5.7, 0), ('kjopmann', 1.5, -6.6, -.2), ('forelder', 2.8, -5.9, -.3)]; H_ = []
    for n, x_, y_, v in F_: p = mini(n, x_, y_, v); H_.append(Vector((X0 + x_, y_, .42 * p.h)))
    B = o_(39, 'floke', .6); k = 0
    for i in range(5):
        for j in range(i + 1, 5):
            if k < 9: u = myk(B - .9 + .2 * k, B - .3 + .2 * k, t); strekk(TAU[k], H_[i], H_[i].lerp(H_[j], max(.02, u)), .06) if u > .01 else None
            k += 1
    kam(a_(39) - .8, b_(39) + .4, (-1.5, -13.4, 3.6), (0, -12.4, 3.1), (0, -5.4, .55), mm=41, f=5)
def r40(t):  # lærer, nabo og trener
    sted(BYG); A, B, C_ = o_(40, 'lærer', .35), o_(40, 'naboen', .55), o_(40, 'fotballtreneren', .8); st(P, 1.35, -6.6, -.5, 'smil' if t < B else 'o', .5 + .5 * (t > B), d='elev', q=.8, hode=(-.05, 0, 0)); v = 2 * pi * (myk(B - .3, B + .3, t) + myk(C_ - .3, C_ + .3, t)); st('larer', -.55, -6.6, .25 + v, 'smil', .8, q=.85, z=.12 * (topp(B - .3, B + .3, t) + topp(C_ - .3, C_ + .3, t)), H=(.6, -.7, .1) if t < B else (.5, -.85, -.05)); hh = haand(X['larer'], 'H') - Vector((X0, 0, 0))
    if t < B: plass(BOKA, hh + Vector((.05, -.05, .1)), .45, (-.3, 0, .2))
    elif t < C_: plass(KANNE, hh, .9, (0, .5 * abs(sin(t * 2)), 2.6))
    else: plass(FB[0], hh + Vector((0, -.08, .1)), .75)
    [plass(SK[k], (-.55, -6.9, 1.85), spr(a, .5, t) if t < e else 0) for k, a, e in (('laerer', A - .1, B), ('nabo', B, C_), ('tren', C_, 999))]; kam(a_(40) - .4, b_(40) + .4, (.5, -12.0, 1.7), (.4, -11.3, 1.55), (.3, -6, 1.1), mm=43, f=4)
def r41(t):  # hvilken rolle gjelder i butikken?
    r = rom(BUTIKK); folk_i_rom(t, r); vis([X['kjopmann'].rot], False); B = o_(41, 'hvilken', .5); st(P, -1.0, -6.2, .7, 'smil' if t < B else 'skjev', 1.4, d='kunde', ting=('kurv',), H=mix3(NEDH, (.35, -.4, .9), topp(a_(41) + .3, B + .2, t))); st('larer', .55, -6.2, -.7, 'smil' if t < B else 'skjev', 1.4, V=(-.35, -.4, .9) if t < B else (-.3, -.6, .55)); plass(SPM, (-.2, -6.0, 2.12 + .04 * sin(t * 2.5)), .72 * spr(B, .6, t), (0, .12 * sin(t * 2), 0)); kam(a_(41) - .4, b_(41) + .4, (-.2, -11.1, 1.65), (-.2, -10.5, 1.6), (-.2, -5.8, 1.45), mm=42, f=3.5)
def r42(t):  # bygd og by
    sted(BYG); B = o_(42, 'i', .55) if False else o_(42, 'byen', .58); u = myk(B - 1.0, B + .8, t); F_ = [('larer', -2.0, -5.9, .2), ('v1', -.7, -6.5, .1), ('trener', .5, -5.8, 0), ('kjopmann', 1.7, -6.5, -.2)]; H_ = []
    for n, x_, y_, v in F_: p = mini(n, x_, y_, v, hode=(0, 0, .5 * sin(t + x_))); H_.append(Vector((X0 + x_, y_, .42)))
    [strekk(TAU[k], H_[i], H_[j], .05) for k, (i, j) in enumerate(((0, 1), (0, 2), (1, 2), (1, 3), (2, 3), (0, 3)))]; G = [('v2', 7.0, -6.4), ('forelder', 8.1, -5.9), ('sjef', 9.6, -6.4), ('servitor', 10.7, -5.9)]; H2 = []
    for n, x_, y_ in G: mini(n, x_, y_, .5 if len(H2) % 2 == 0 else -.5); H2.append(Vector((X0 + x_, y_, .42)))
    [strekk(TAU[6 + k], H2[i], H2[j], .04) for k, (i, j) in enumerate(((0, 1), (2, 3)))]; plass(SK['bygd'], (-.2, -7.05, .2), spr(a_(42) + .9, .5, t), (-.2, 0, 0)); plass(SK['by'], (8.85, -7.05, .2), 1, (-.2, 0, 0)); kam(B - 1.0, B + 1.2, (0, -13.0, 2.7), (8.85, -13.2, 2.8), (0, -5.4, .85), (8.85, -5.4, 1.15), mm=41, f=5)
def r43(t):  # Erving Goffman
    rom(HJEM); a = myk(a_(43) + .2, a_(43) + 1.6, t); forheng(a); lys(.35, .5 * a); spot.energy = 1500 * a; B = o_(43, 'erving', .8); g = topp(b_(43) - 1.0, b_(43) + 1.2, t); st('goff', -.9 if t > 0 else 0, -5.7 - 1.0 * myk(a_(43) + 1.2, a_(43) + 2.8, t), .15, 'smil', .6, lean=(.22 * g, 0), hode=(.15 * g, 0, 0), H=mix3(NEDH, (.8, -.6, .2), myk(B - .3, B + .2, t)), V=NEDV, z=.03 * abs(sin(t * 8)) * (a_(43) + 1.2 < t < a_(43) + 2.8)); plass(SK['goff'], (.62, -7.2, 1.35), .82 * spr(B - .1, .6, t), (0, 0, -.1)); kam(a_(43) - .8, b_(44) + .4, (0, -14.0, 1.9), (0, -11.9, 1.6), (0, -6, 1.45), (0, -6.4, 1.25), mm=41, f=4)
def r45(t):  # bøkene
    rom(HJEM); forheng(); B = a_(46) + .2; [plass(BOKL[i], (x_, -7.3, .87 + 1.6 * (1 - myk(a - .35, a, t))), 1. if t > a - .35 else 0, (0, 0, .18 * (1 - 2 * i))) for i, (x_, a) in enumerate(((mix(0, -1.0, myk(B - .6, B, t)), a_(45) + .5), (1.0, B + .3)))]; st('goff', mix(1.35, 0, myk(B - .6, B, t)) if t < 999 else 0, -6.55, -.1, 'smil', .8, V=(-.7, -.6, .1), H=(.7, -.6, .1) if t > B else NEDH, z=0); kam(a_(45) - .4, b_(46) + .7, (.2, -11.6, 1.45), (0, -12.0, 1.4), (.2, -7, 1.1), (0, -7, 1.1), mm=42, f=4)
def publikum(t, y=-9.6, l=(('forsker0', -1.95), ('date', -.68), ('gjest', .66), ('v2', 1.95))):
    for i, (p, x_) in enumerate(l): st(p, x_, y, pi, 'smil', .8, hode=(0, .06 * sin(t * 1.5 + i), .15 * sin(t * .8 + i)))
def r47(t):  # livet som teaterscene
    rom(HJEM); a = myk(a_(47) + 1.0, a_(47) + 2.3, t); forheng(a); lys(.35, .55 * a); spot.energy = 1700 * a; publikum(t); B = o_(47, 'opptrer', .75); st(P, 0, -5.45, 0, 'smil' if t < B else 'rop', .8, d='hjemme', H=mix3(NEDH, (.9, -.35, .45 + .15 * sin(t * 4)), myk(B - .5, B, t)), V=mix3(NEDV, (-.9, -.35, .45 - .15 * sin(t * 4)), myk(B - .5, B, t))) if a > .02 else None; kam(a_(47) - .8, b_(47) + .4, (0, -16.2, 2.6), (0, -14.8, 2.3), (0, -6, 1.45), mm=43, f=5)
def r48(t):  # frontstage
    rom(HJEM); forheng(1); lys(.35, .5); spot.energy = 1700; publikum(t, -9.3, (('gjest', -1.25), ('v2', 1.75))); B = o_(48, 'frontstage', .35); plass(SK['front'], (0, -6.4, 2.45), spr(B - .1, .6, t)); st(P, 0, -5.8, 0, 'smil', .9, d='barnebarn', H=(.85, -.4, .3), V=(-.85, -.4, .3), lean=(.18 * topp(B + 2.2, B + 3.8, t), 0)); kam(a_(48) - .4, b_(48) + .4, (.9, -12.9, 1.75), (.4, -12.3, 1.7), (0, -6, 1.45), mm=41, f=3.5, fokus=(0, -6, 1.2))
def r49(t):  # backstage
    sted(BAK); lys(.55, .15); B = o_(49, 'backstage', .02); C_ = o_(49, 'slappe', .5); plass(SK['back'], (-.55, -5.0, 2.55), spr(B + .1, .6, t)); u = myk(B + 1.2, C_, t); s = .02 * sin(t * 1.6); st(P, mix(1.5, -.2, u), mix(-5.8, -5.35, u), mix(-1.2, .12, myk(C_ - .5, C_, t)), 'smil', .2, d='barnebarn' if t < C_ - .3 else 'hjemme', z=.42 * myk(C_ - .6, C_, t) + .05 * abs(sin(t * 8)) * (.02 < u < .95), lean=(-.22 * myk(C_, C_ + .5, t), .06), hode=(-.12 * myk(C_, C_ + .5, t) + s, .12, 0), H=(.75, -.35, -.5), V=(-.75, -.35, -.5), bl=.85 if t > C_ + .5 and t < C_ + 2.2 else None); kam(a_(49) - .4, b_(49) + .8, (.6, -11.4, 1.6), (.2, -10.6, 1.5), (0, -5.3, 1.4), mm=42, f=3.2)
def r51(t):  # servitøren hos gjestene
    sted(RES); lys(.4); u = myk(a_(50) + .3, a_(51) + .8, t); B = o_(51, 'smilende', .75); bk = topp(B - .3, B + 1.3, t); st('gjest', 2.0, -5.6, -.65, 'smil', .6, hode=(0, 0, -.2)); st('forsker0', 1.15, -5.05, 0, 'smil', .5); st('servitor', mix(-2.4, -.15, u), -6.0, mix(1.3, .8, u), 'smil', 1., z=.03 * abs(sin(t * 9)) * (.02 < u < .98), lean=(.2 * bk, 0), hode=(.12 * bk, .04, 0), H=(.35, -.6, .75) if bk < .02 else mix3((.35, -.6, .75), (.4, -.8, .4), bk), V=(.0, -.75, -.5)); vis([BRETT], True); BRETT.rotation_mode = 'QUATERNION'; BRETT.rotation_quaternion = X['servitor'].arm['H'].rotation_quaternion.inverted() @ Quaternion((1, 0, 0), pi); kam(a_(50) - .6, b_(51) + .4, (-.2, -12.0, 1.75), (.35, -10.5, 1.55), (0, -5.6, 1.35), (.65, -5.6, 1.25), mm=42, f=3.4)
def r52(t):  # på kjøkkenet
    sted(KJK); A, B = a_(53), o_(53, 'tulle', .7); vis(KOKKH, True); s = 'snakk' if t < A else 'rett'; herm = A - .1 < t < B - .2; st('kokk', 1.05, -5.7, -.55, 'rop' if t > B else 'smil', .8, H=(.2, -.9, .1), V=(-.3, -.8, -.3), lean=(-.12 * abs(sin(t * 7)) * (t > B), 0)); vis(KOKKH, True); st('servitor', -.7, -5.8, .35, 'rop' if t > B else ('snakk' if herm else 'skjev'), .8, H=(.6, -.5, .6 + .3 * sin(t * 6)) if herm else (.6, -.6, -.3), V=(-.65, -.45, .55 - .3 * sin(t * 6)) if herm else (-.7, -.2, -.45), lean=(-.14, .10 * sin(t * 5) * herm), hode=(-.15 * herm, .16 * sin(t * 4) * herm, 0), sur=1.2 * herm, z=.05 * abs(sin(t * 9)) * (t > B)); kam(a_(52) - .4, b_(53) + .6, (.4, -11.4, 1.65), (.15, -9.9, 1.5), (.1, -5.6, 1.32), mm=42, f=3)
def r54(t):  # inntrykk: speilet
    sted(BAK); A = [o_(54, 'klær', .60), o_(54, 'ord', .67), o_(54, 'kroppsspråk', .74)]; B = o_(54, 'hvem', .85); d, v, z = skift([(a_(54) + 1.6, 'spiller'), (a_(54) + 3.2, 'elev'), (A[0] - .3, 'barnebarn')], 'hjemme', t); plass(ISPEIL, (1.35, -5.2, 0), 1, (0, 0, -.75)); snu = .95 * (1 - myk(B - .6, B, t)); st(P, -.35, -6.2, v + snu, 'snakk' if A[1] - .1 < t < A[2] else 'smil', .8, d=d, z=z, H=mix3((.4, -.7, -.3), OPPH, myk(A[2] - .1, A[2] + .3, t) * (1 - myk(B - .3, B, t))), V=(-.85, -.2, -.35)); [st(n, x_, -9.3, pi - .3 * s, 'smil', .5) for n, x_, s in (('v1', -1.28, 1), ('gjest', 1.32, -1))] if t > B - .7 else None; kam(a_(54) - .6, B, (-1.0, -11.0, 1.6), (0, -13.0, 1.9), (.35, -5.7, 1.25), (0, -6.2, 1.25), mm=42, f=3.6, fokus=(-.3, -6.4, 1.2))
def r55(t):  # klasserom og garderobe
    B = o_(55, 'garderoben', .5)
    if t < B - .3: r = rom(KLASSE); folk_i_rom(t, r); vis([X['v1'].rot], False); st(P, -.95, -4.80, .0, 'smil', .8, d='elev', H=(.12, -.95, -.12), V=(-.12, -.95, -.12), hode=(-.04, 0, 0)); st('larer', .85, -6.8, 2.6, 'smil', .4, H=(.3, -.8, -.3)); plass(SK['front'], (-.3, -5.6, 2.42), .8 * spr(o_(55, 'frontstage', .38) - .2, .5, t)); kam(a_(55) - .4, B, (.6, -10.9, 1.8), (.3, -10.3, 1.75), (-.2, -5, 1.45), mm=41, f=3.5)
    else: sted(GAR); lys(.15); lt = abs(sin(t * 6.5)); st(P, -.75, -5.2, .35, 'rop' if sin(t * 2.4) > -.2 else 'smil', .8, d='spiller', z=.46, lean=(-.14 * lt, .05), hode=(-.1 * lt, 0, .1), H=(.6, -.6, .25 + .3 * sin(t * 5)), V=(-.8, -.2, -.5)); st('lag', .55, -5.2, -.35, 'rop' if sin(t * 2.4 + .8) > -.2 else 'smil', .8, z=.46, lean=(-.14 * lt, -.05), H=(.8, -.2, -.5), V=(-.4, -.7, .1)); plass(FB[0], (1.5, -6.2, .17)); plass(SK['back'], (0, -5.6, 2.42), .8 * spr(o_(55, 'backstage', .92) - .3, .5, t)); kam(B - .4, b_(55) + .4, (-.2, -11.2, 1.65), (0, -10.6, 1.6), (0, -5.3, 1.45), mm=41, f=3.2)
def r56(t):  # bildet du legger ut
    rom(HJEM); forheng(); B = o_(56, 'bilde', .42); C_ = o_(56, 'nøye', .72); d, v, z = skift([(a_(56) + 1.6, 'spiller'), (a_(56) + 2.7, 'barnebarn')], 'hjemme', t); plass(MOB, (0, -7.2, 0)); i = int((t - a_(56)) / 1.05) % 4; pos = ((OPPH, (-.8, -.4, -.4)), ((.8, -.4, -.4), (-.5, -.3, .8)), ((.7, -.5, .5), (-.7, -.5, .5)), ((.3, -.6, .9), NEDV))[i if t < B else 2]; st(P, 0, -7.5, v, 'smil', 1., d=d, z=z + .24, H=pos[0], V=pos[1], hode=(0, .10, 0)); [plass(h, ((-.72, .75, -.62, .66, -.8, .8)[j], -7.75, 1.2 + .3 * j + .10 * sin(t * 2 + j)), spr(C_ + .25 * j, .4, t)) for j, h in enumerate(HJERTE)]; BLK = B < t < B + .10; plass(BLITS, (0, -9.0, 1.8), 1. if BLK else 0); kam(a_(56) - .4, b_(56) + .4, (.0, -13.9, 1.9), (0, -12.9, 1.85), (0, -7.2, 1.72), mm=41, f=5)
def r57(t):  # gruppechatten, og skjermdumpen
    B = o_(58, 'skjermdump', .55); C_ = o_(58, 'deler', .75); rom(HJEM); lys(.45); forheng(); plass(MOB, (0, -7.2, 0)); [plass(o, (x_, -7.42, z), spr(a, .5, t), (0, 0, 0)) for o, x_, z, a in zip(CHAT, (-.12, .12, -.30), (2.75, 2.0, 1.28), (a_(57) - .2, a_(57) + .9, a_(57) + 1.9))]; st(P, 1.85, -7.5, -.45, 'smil' if t < B else 'o', .6 if t < B else 2.0, d='hjemme', V=(-.3, -.8, -.2) if t < B else (-.5, -.35, .7), H=(.3, -.8, -.2) if t < B else (.5, -.35, .7)); st('v1', -1.85, -7.5, .45, 'smil' if t < B else 'o', .6 if t < B else 2.0); plass(BLITS, (0, -9.0, 1.8), 1. if B + .15 < t < B + .27 else 0)
    if t > C_: [plass(o, (mix(0, 3.3 * cos(1.1 * i + .4), u), -7.9 - .7 * u, mix(1.8, 1.9 + 1.25 * sin(1.1 * i + .4 + 2 * (i % 2)), u)), 1.9 * u, (0, .3 * sin(i * 2), .2)) for i, o in enumerate(MINI) for u in (spr(C_ + .07 * i, .6, t),)]
    kam(a_(57) - .4, b_(58) + .6, (0, -13.2, 1.8), (0, -14.2, 1.9), (0, -7.2, 1.72), mm=41, f=5)
def r59(t):  # roller endrer seg sakte: farsrollen
    B = o_(60, 'farsrollen', .55); C_ = o_(60, 'endret', .72); u = myk(C_ - .3, C_ + 1.0, t); r = mix(-BESTEMOR * pi / 3, -BESTEMOR * pi / 3 - 2 * pi / 3, u);
    if t < a_(60) - .3: r = -.10 * (t - a_(59)) - pi / 6; KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); bm_stol(t, r); kam(a_(59) - .7, a_(60), (3.0, -20.5, 5.6), (1.5, -19.5, 5.0), (0, -4, 1.1), mm=43, f=6); return
    KAR.rotation_euler = (0, 0, r); lys(.5 * (1 - u));
    if u < .5: a, b, v = i_rom(BESTEMOR, -.25, -4.92, r); fram(X['far50']); X['far50'].staa(a, b, v, .30, (.03, 0), (.12, 0, 0)); X['far50'].pek('H', (.12, -1, .05)); X['far50'].pek('V', (-.12, -1, .05)); X['far50'].uttrykk('rett', blunk(t)); h = Vector((-.25, -5.72, 1.0)); a, b, _ = i_rom(BESTEMOR, -.25, -5.62, r); plass(AVIS, (a, b, 1.02), 1.15, (-.15, 0, v))
    if u > .05: a, b, v = i_rom(KJOKKEN, -.35, -6.0, r); fram(X['forelder']); X['forelder'].staa(a, b, v, .02 * abs(sin(t * 3)), (0, .05 * sin(t * 2.4)), (.22, .1, .1)); X['forelder'].pek('H', (-.35, -.9, .02)); X['forelder'].pek('V', (.25, -.9, -.1)); X['forelder'].uttrykk('smil', blunk(t), .8, se=(0, -.8)); q = Vector((.0, -.52, .92)); a2, b2, _ = i_rom(KJOKKEN, -.35, -6.62, r); plass(BABY, (a2, b2, .60), 1.0, (0, .5 + .12 * sin(t * 2.4), v))
    kam(a_(60) - .4, b_(60) + .4, (.1, -10.6, 1.65), (0, -10.3, 1.6), (-.2, -5.6, 1.25), mm=42, f=3.6)
def r61(t):  # kjønnsroller
    rom(HJEM); forheng(); W_ = [o_(61, 'gutt', .72), o_(61, 'jente', .80), o_(61, 'mann', .87), o_(61, 'kvinne', .94)]
    for i, (n, x_, a) in enumerate(zip(('v2', 'v1', 'forelder', 'sjef'), (-2.0, -.7, .7, 2.05), W_)): e = a_(61) + .5 + .35 * i; q = spr(e, .5, t); k = topp(a - .15, a + .8, t); st(n, x_, -7.2, -.10 * (x_), 'smil', .5 + k, q=q * (.85 if i < 2 else 1), z=.16 * k, H=mix3(NEDH, OPPH, k)) if q > .01 else None
    b_x = (t - a_(61) - 2.2) / 3.2; plass(FB[0], (mix(-1.55, 1.6, kl(b_x)), -7.95, .17 + .0 * t), 1. if t > a_(61) + 1.8 else 0, (0, 9 * kl(b_x), 0)); kam(a_(61) - .4, b_(61) + .4, (0, -13.9, 1.7), (0, -13.1, 1.6), (0, -7.1, 1.18), mm=41, f=5)
def r62(t):  # ABC-boka fra 1951
    rom(HJEM); forheng(); lys(.25); plass(SIDE, (0, -7.2, .1)); A, B, C_ = o_(62, 'mor', .50), o_(62, 'far', .60), o_(62, 'datteren', .78); plass(SK['abc'], (1.75, -6.45, 2.82), spr(o_(62, 'nitten', .25), .5, t)); D_ = ((X['mor50'], -1.6, A), (X['far50'], .15, B), (X['jente50'], 1.75, C_))
    for i, (p, x_, a) in enumerate(D_): q = spr(a_(62) + .7 + .35 * i, .55, t); st(p, x_, -7.35, (.2, 0, -.2)[i], 'smil', .3, z=.14 + .10 * topp(a - .1, a + .4, t), q=q * (.72 if i == 2 else 1), hode=(.2, 0, 0), se=(0, -.8), H=(.1, -1, .02), V=(-.1, -1, .02)) if q > .01 else None
    if t > A: plass(SYTOY, (-1.45, -8.0, .84), spr(A, .4, t)); NAAL.location = (.1 * sin(t * 4), -.03, .08 * abs(cos(t * 4)))
    if t > B: plass(AVIS, (.15, -8.02, 1.0), 1.05 * spr(B, .4, t), (-.15, 0, 0))
    if t > C_: plass(DUKKE, (1.62, -7.85, .62), 1.1 * spr(C_, .4, t), (0, .15 * sin(t * 4), 0))
    kam(a_(62) - .4, b_(62) + .4, (0, -14.4, 2.0), (0, -13.6, 1.9), (0, -7, 1.62), mm=39, f=5)
def r63(t):  # fedre og barna deres i dag
    B = o_(63, 'største', .42); r = rom(KJOKKEN if t < B - .3 else BANE)
    if t < B - .3: lys(0); st('forelder', -.9, -5.9, .35, 'smil', .8, hode=(.16, 0, 0), H=(.2, -.9, -.05 + .08 * sin(t * 5)), V=(-.1, -.9, -.1)); st('sjef', .75, -5.9, -.35, 'snakk', .6, H=(.5, -.8, .1)); plass(BABY, (-.66, -6.58, .60), 1, (0, .1 * sin(t * 3), .2)); kam(a_(63) - .4, B, (.1, -10.9, 1.6), (0, -10.4, 1.55), (-.05, -5.7, 1.25), mm=42)
    else: f = (t - B) * .75; h = abs(sin(f * pi)); s = 1 if int(f) % 2 else -1; xb = (f % 1) * 2 - 1; st('forelder', -1.35, -6.0, .9, 'smil' if h < .5 else 'rop', .8, H=(.6, -.5, .2)); st('liten', 1.2, -6.1, -.9, 'rop' if h > .4 else 'smil', .8, q=.68, z=.10 * abs(sin(t * 6)), H=OPPH, V=OPPV_); plass(FB[0], (.95 * xb * s, -6.2, .2 + .8 * h), 1, (0, f * 5 * s, 0)); kam(B - .4, b_(63) + .5, (-.1, -11.7, 1.4), (0, -11.0, 1.35), (0, -5.9, 1.08), mm=42, f=4)
def r64(t):  # det nye blir vanlig: den gule hatten
    rom(HJEM); forheng(); B = o_(64, 'folk', .40); C_ = o_(64, 'nye', .82); TT = [B + .2, B + 1.6, B + 2.4, B + 3.0, B + 3.5]
    for i, (p, x_) in enumerate(((P, 0), ('v1', -1.05), ('v2', 1.05), ('lag', -2.1), ('forelder', 2.1))): h = t > TT[i]; k = topp(TT[i], TT[i] + .5, t); sd = 0 if x_ == 0 else (.55 if x_ < 0 else -.55); st(p, x_, -7.2, sd * (B < t < TT[i] + .6) * .8, 'smil' if h else ('o' if t > B + .5 and not h else 'rett'), 1.2 if h else .5, z=.13 * k + .05 * abs(sin(t * 6)) * (t > C_), H=mix3(NEDH, OPPH, max(k, .9 * (t > C_)))); vis([GHATT[i]], h); GHATT[i].location.z = .17 + .9 * (1 - myk(TT[i], TT[i] + .3, t))
    kam(a_(64) - .4, b_(64) + .8, (0, -13.8, 1.75), (0, -13.0, 1.65), (0, -7.1, 1.25), mm=41, f=5)
def r65(t):  # tilbake til spørsmålet
    r = rom(HJEM); lys(.35); A, B = o_(65, 'bestemor', .66), o_(65, 'chatten', .95) - 1.2; F_ = o_(65, 'falsk', .3)
    st(P, -.95, -6.2, .25, 'snakk' if A - .7 < t < B else 'smil', .8, d='barnebarn', ting=('tlf_øre',), H=(.60, -.30, .74), V=(-.2, -.4, -.8)); st(Q, 1.0, -6.2, -.25, 'smil' if t > B else 'rett', .5, d='hjemme', ting=('tlf_hand',), H=(-.35, -1, .02), V=(.35, -1, -.05), hode=(.25, 0, 0), se=(0, -.8)); u = spr(F_ - .1, .6, t); plass(SPM, (0, -6.3, 1.72 + .04 * sin(t * 2.2)), .8 * u if t < A - .4 else .8 * u * (1 - myk(A - .4, A, t))); q = spr(B + .5, .5, t); vis([BO['greit']], q > .01); BO['greit'].location = (.95, -6.0, 2.15); BO['greit'].scale = (max(.01, q * .8),) * 3; BO['greit'].rotation_euler = (0, 0, 0); kam(a_(65) - .7, b_(65) + .4, (0, -11.6, 1.7), (0, -10.8, 1.6), (0, -5.9, 1.38), mm=42, f=3.6)
def r66(t):  # nei
    A = o_(66, 'nei', 0); B = o_(66, 'du', .1); C_ = o_(66, 'tilpasser', .38);
    if t < C_ - .2: r = rom(HJEM); lys(.4); n = topp(A, A + 1.4, t); st(P, 0, -6.4, 0, 'smil', .8, d='hjemme', hode=(0, 0, .45 * sin((t - A) * 9) * n), H=mix3(NEDH, (.6, -.6, .15), myk(B, B + .5, t)), V=mix3(NEDV, (-.6, -.6, .15), myk(B, B + .5, t))); kam(a_(66) - .4, C_, (.2, -9.7, 1.4), (.1, -9.3, 1.36), (0, -6.3, 1.12), mm=48, f=2.4)
    else: f = t - C_; r = -pi / 3 - .30 * f; KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); bm_stol(t, r); d, v, z = skift([(C_ + .3, 'elev'), (C_ + 2.0, 'spiller'), (C_ + 3.7, 'kunde')], 'hjemme', t); st(P, 0, -6.6, v, 'smil', .8, d=d, z=z, H=(.75, -.4, .15), V=(-.75, -.4, .15)); kam(C_ - .3, b_(66) + .4, (0, -12.2, 1.75), (0, -11.6, 1.7), (0, -6, 1.22), mm=41, f=4)
def r67(t):  # rollene gjør hverdagen enklere: alt går som smurt
    r = -.16 * (t - a_(67)) - 2.2; KAR.rotation_euler = (0, 0, r); folk_i_rom(t, r); bm_stol(t, r); u = myk(a_(67) - .4, b_(67) + .4, t); a = mix(.22, -.12, u); kamera((17 * sin(a), -20.5 * cos(a), mix(6.2, 4.6, u)), (0, -4.2, 1.0), 42, (0, -7, 1), 6)
def r68(t):  # du bestemmer hvordan du spiller rollen
    B = o_(68, 'imot', .66); C_ = o_(68, 'eller', .72); E = o_(68, 'heier', .82); A = o_(68, 'elev', .50)
    if t < C_ - .1: r = rom(KLASSE); folk_i_rom(t, r); vis([X['v1'].rot], False); k = spr(A + .1, .5, t); st(P, -.95, -4.80 , .15, 'snakk' if t > A + .4 else 'smil', .4, d='elev', z=.16 * k, H=mix3((.1, -.95, -.1), (.55, -.65, .45 + .1 * sin(t * 5)), k), V=(-.5, -.5, -.6), sur=.5 * k); st('larer', 1.0, -6.6, 2.55, 'smil', 1.3, H=(-.2, -.6, .5)); kam(a_(68) - .4, C_, (.9, -10.4, 1.7), (.1, -9.2, 1.55), (-.5, -5, 1.32), mm=43, f=3, fokus=(-.9, -5.1, 1.3))
    else: r = rom(BANE); h = abs(sin(t * 6)); st('liten', .95, -6.1, -.15, 'smil' if t > E + .4 else 'rett', 1., q=.8, H=NEDH); vis(SKJERF + SYK, False); vis([X['liten'].rot], True); st(P, -.75, -6.1, .55, 'rop', .9, d='spiller', z=.16 * h, H=(.6, -.2, 1), V=(-.5, -.2, 1)); st('lag', 2.0, -5.7, -.5, 'rop' if t > E else 'smil', .8, V=OPPV_ if t > E else NEDV, H=OPPH if t > E else NEDH, z=.1 * abs(sin(t * 6 + 1)) * (t > E)); vis(SKJERF + SYK, False); plass(FB[0], (.35, -6.7, .17)); kam(C_ - .2, b_(68) + .7, (0, -11.6, 1.45), (.1, -11.0, 1.4), (.35, -5.9, 1.15), mm=42, f=4)
REKKE = [('BM', -3.3), ('trener', -2.45), ('v1', -1.62), ('larer', -.82), ('P', 0), ('lag', .82), ('v2', 1.62), ('kjopmann', 2.45), ('forelder', 3.3)]
def r69(t):  # alle spiller roller
    r = -.08 * (t - a_(69)); KAR.rotation_euler = (0, 0, r); B = o_(69, 'slik', .4)
    for i, (n, x_) in enumerate(REKKE):
        p = {'BM': BM, 'P': P}.get(n, X.get(n)); a = a_(69) - .4 + .09 * abs(i - 4); q = spr(a, .5, t); y = -9.35 + .09 * x_ * x_; k = topp(a_(69) + .5 + .12 * i, a_(69) + 1.4 + .12 * i, t); st(p, x_, y, .10 * -x_ * .8, 'smil', .8, z=-.42 + .14 * k, q=q, H=mix3(NEDH, OPPH, k)) if q > .01 else None
    kam(a_(69) - .7, b_(69) + .4, (0, -17.8, 2.0), (0, -17.1, 1.85), (0, -7, 1.0), mm=41, f=6, fokus=(0, -9.2, .8))
def r70(t):  # kjenne igjen når rollene drar i deg
    rom(HJEM); forheng(); lys(.3); B = o_(70, 'kjenne', .52); C_ = o_(70, 'krever', .72); ro = myk(B, B + 1.4, t); s = dra(t, a_(70), styrke=1 - .85 * ro); P.uttrykk('rett' if ro < .5 else 'smil', max(blunk(t), topp(B, B + 1.0, t)), 1.2 - .8 * ro); P.hode.rotation_euler = (0, 0, .55 * sin((t - C_) * 1.8) * (t > C_)); st('trener', 2.35, -7.1, -1.2, 'rett', .6, V=(-.9, -.35, .05)); vis(FLOYTE, True); st('v1', -2.35, -7.1, 1.2, 'rett', .6, H=(.9, -.35, .05)); vis([FESTH[0]], True); strekk(TAU[0], haand(P, 'H'), haand(X['trener'], 'V'), .02 + .22 * ro); strekk(TAU[1], haand(P, 'V'), haand(X['v1'], 'H'), .02 + .22 * ro); kam(a_(70) - .5, b_(70) + .2, (0, -13.6, 1.65), (0, -11.6, 1.45), (0, -7, 1.12), mm=41, f=4)
def r71(t):  # og så ta et bevisst valg
    B = o_(71, 'valg', .75); r = -.12 * (t - a_(71)); KAR.rotation_euler = (0, 0, r); u = myk(a_(71) + .9, a_(71) + 4.2, t); s = myk(453.9, 455.85, t); folk_i_rom(t, r); bm_stol(t, r); g = myk(a_(71) - .3, a_(71) + .9, t); w = topp(a_(71) + 2.0, a_(71) + 4.4, t); st(P, 0, mix(-6.2, -6.9, g), 0, 'smil', .8, d='hjemme', z=.04 * abs(sin(t * 8)) * (.02 < g < .98), H=mix3(NEDH, (.5 + .24 * sin(t * 11), -.2, 1), min(1, 1.8 * w))); lys(.75 * u, .55 * s); spot.energy = 1100 * myk(453.2, 454.8, t); kam(a_(71) + .6, 455.6, (0, -10.2, 1.5), (0, -18.6, 5.2), (0, -6.6, 1.12), (0, -4.6, 1.2), mm=45, f=4, fokus=(0, -7, 1.1))


# ---------- klippeliste: (start, scene, forskyvning) ----------
F1, F2 = 984 / 24, 1649 / 24   # hele bilder, så ferdige bilder fra prøvefilmen kan gjenbrukes
KL = [(a, f, 0) for a, f in KLIPP if a < 47] + [(47.0, r8, 0)]
for i, f in ((9, r9), (10, r10), (11, r11), (12, r12), (13, r13)): KL.append(((b_(i - 1) + a_(i)) / 2, f, 0))
KL += [(47.0 + F1, s8, F1), (54.45 + F1, s9, F1)]
for i, f in ((19, r19), (20, r20), (21, r21), (22, r22), (23, r23)): KL.append(((b_(i - 1) + a_(i)) / 2, f, 0))
KL.append((69.3 + F2, s10, F2))
for i, f in ((25, r25), (26, r26), (27, r27), (28, r28), (29, r29), (30, r30), (31, r31), (32, r32), (33, r33), (34, r34), (35, r35), (36, r36), (37, r37), (38, r38), (39, r39), (40, r40), (41, r41), (42, r42), (43, r43), (45, r45), (47, r47), (48, r48), (49, r49), (50, r51), (52, r52), (54, r54), (55, r55), (56, r56), (57, r57), (59, r59), (61, r61), (62, r62), (63, r63), (64, r64), (65, r65), (66, r66), (67, r67), (68, r68), (69, r69), (70, r70), (71, r71)): KL.append(((b_(i - 1) + a_(i)) / 2, f, 0))
assert KL == sorted(KL, key=lambda k: k[0]); null0 = nullstill
# raskere synlighet: barna slås opp én gang, og bare det som faktisk endrer seg, skrives til Blender
import verden as VE
UNDER, SYN, SATT = {}, {}, {}
for o in bpy.data.objects:
    if o.parent: UNDER.setdefault(o.parent.name, []).append(o)
def alle_under(o):
    l = [o]
    for b in UNDER.get(o.name, ()): l += alle_under(b)
    return l
FAM = {o.name: [b.name for b in alle_under(o)] for o in bpy.data.objects}; OBJ = {o.name: o for o in bpy.data.objects}
def vis(l, paa_):
    s = not paa_
    for o in l:
        for n in FAM[o.name]: SYN[n] = s
VE.vis = vis


def bilde(t):
    global T
    T = t; null0(); vis(NYE, False); sted(0.); f, d = [(f, d) for a, f, d in KL if a <= t + 1e-6][-1]; f(t - d)
    for n, s in SYN.items():
        if SATT.get(n) != s: OBJ[n].hide_render = s; SATT[n] = s


for m_ in bpy.data.materials:
    for n in (m_.node_tree.nodes if m_.use_nodes else ()):
        if n.type == 'BEVEL' and n.outputs[0].links: m_.node_tree.links.new(next(x for x in m_.node_tree.nodes if x.type == 'NEW_GEOMETRY').outputs['Normal'], n.outputs[0].links[0].to_node.inputs[0])


# små lysende ting (vinduer, stjerner, pærer) lyser fortsatt, men regnes ikke som lamper. Uten lystre: 1,8 -> 1,1 s/bilde, samme bilde
for x in bpy.data.materials: x.cycles.emission_sampling = 'NONE'
S.cycles.use_light_tree = False
if VALG == 'maal': RENDR = RENDR.split('os.makedirs(UT')[0] + '''
def m(navn, l=(60, 180, 285, 360)):
    q = 0
    for i, t in enumerate((50,) + l):
        bilde(t); a = time.time(); S.render.filepath = 'C:/Temp/roller/maal/' + navn + '%d.jpg' % t; bpy.ops.render.render(write_still=True); q += (time.time() - a) * (i > 0)
    print('MAAL', navn, round(q / len(l), 2), flush=True)
for x in bpy.data.materials: x.cycles.emission_sampling = 'NONE'
S.cycles.use_light_tree = False
m('J_16')
c.samples = 1; m('J_1'); c.samples = 16
c.use_adaptive_sampling = False; m('J_utenadaptiv'); c.use_adaptive_sampling = True
S.render.image_settings.quality = 95; c.denoiser = 'OPTIX'; c.denoising_input_passes = 'RGB_ALBEDO'; m('J_albedo')
'''
if VALG == 'tid':
    import time as tm; print('BYGGET', round(tm.time() - T00, 1), len(bpy.data.objects), flush=True)
    for q in (3, 23, 50, 60, 170, 230, 300, 450):
        a = tm.time(); null0(); b = tm.time(); vis(NYE, False); c_ = tm.time()
        try: bilde(q)
        except Exception as e: print(repr(e))
        print('TID', q, round(b - a, 2), round(c_ - b, 2), round(tm.time() - c_, 2), flush=True)
    VALG = '0:0'
if VALG == 'klipp': print('KLIPP', [(round(a, 2), f.__name__) for a, f, _ in KL]); VALG = '0:0'
if VALG == 'sjekk':  # kjør alle scenene uten å rendre, og vis alle feil
    import traceback; feil = {}
    for i in range(int(B / 480) - 1, 456 * 2, 2):
        try: bilde(i / 2)
        except Exception as e: feil.setdefault((traceback.extract_tb(e.__traceback__)[1].name if len(traceback.extract_tb(e.__traceback__)) > 1 else '?') + ': ' + repr(e), i / 2)
    [print('FEIL', t_, k) for k, t_ in feil.items()]; print('SJEKKET'); VALG = '0:0'
exec(compile(RENDR, 'film.py', 'exec'))
