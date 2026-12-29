"""Effektene i Tåkelandet og lyden av landet rundt eleven. Musikken ligger i taakelandet.py.

    python scripts/spill-lyd/taakelandet_lyder.py mg.sf2 [effekter, miljo eller navnet på en løkke ...]

Lyder som kommer ofte, finnes i flere utgaver (hugg1, hugg2 ...), og spillet bytter mellom dem.
Effektene ligger etter hverandre i tre filer: «naer» trengs med en gang, «resten» hentes når det blir ro, og «vaer» når det tordner.
Alt med toner går i G og følger temaet (g, g-a-d), så det passer oppå musikken.
"""
import json

import numpy as np

import lag as V
from lag import KANT, ROT, RUNDE, SR, Stykke, bolge, filt, klang, lag, stoy, stoyslag, sus, tid
from taakelandet import FORSLAG, SPILL, UT, anslag, lufs, skriv

R = np.random.default_rng(7)
u = R.uniform

# ------------------------------------------------------------------ verktøy


def norm(x, topp=1.0):
    return x / (np.abs(x).max() + 1e-9) * topp


def rom(x, sek=.35, g=.18, hi=4500):
    """Litt klang, så lyden står i et landskap og ikke inne i øret."""
    n = int(sek * SR)
    ir = np.random.default_rng(3).standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sek)
    ir = filt(ir[:, None], 250, hi, 1)[:, 0]
    ir /= np.sqrt((ir ** 2).sum())
    from scipy.signal import fftconvolve
    return x + fftconvolve(x, np.concatenate([np.zeros(int(.012 * SR)), ir]))[:len(x)] * g


def dump(f0, f1, fall, d=.4):
    """Et dypt dunk som synker i tone."""
    q = tid(d)
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-q * 28)) / SR) * np.exp(-q * fall) * np.minimum(1, q * 900)


def biter(d, antall, lo, hi, kort=(.004, .02), styrke_=(.2, 1), form=1.5):
    """Mange små smell spredt ut i tid: kvister, grus, blader."""
    x = np.zeros(int(d * SR))
    for _ in range(antall):
        w = u(*kort)
        y = stoyslag(w * 5, u(lo, (lo + hi) / 2), u((lo + hi) / 2, hi), 1 / w, .0006)
        i = int(u(0, 1) ** form * (len(x) - len(y) - 1))
        x[max(i, 0):max(i, 0) + len(y)] += y[:len(x) - max(i, 0)] * u(*styrke_)
    return x


def ved(f, d=.35, tett=1.0):
    """En stokk som blir slått på: flere dempede svingninger som ikke er hele ganger av hverandre."""
    return klang([(f, 1, 26 * tett), (f * 1.83, .7, 34 * tett), (f * 3.1, .45, 50 * tett), (f * 4.7, .3, 75 * tett), (f * 7.2, .14, 110 * tett)], d)


def knirk(d, f0, f1, tetthet=(30, 70), fall=70):
    q = tid(d)
    y = np.zeros(len(q))
    t = 0
    while t < d:
        w = tid(.06)
        a = t / d
        f = (f0 + (f1 - f0) * a) * u(.95, 1.05)
        s = (np.sin(2 * np.pi * f * w) + .5 * np.sin(2 * np.pi * f * 2.37 * w)) * np.exp(-w * fall) * u(.5, 1)
        i = int(t * SR)
        s = s[:len(y) - i]
        y[i:i + len(s)] += s
        t += 1 / (tetthet[0] + (tetthet[1] - tetthet[0]) * a) * u(.7, 1.3)
    return y * np.sin(np.pi * np.minimum(1, q / d)) ** .6


def strupe(d, f, former, sus_=.3, vibb=.03, form=None, ru=28):
    """En stemme fra et dyr: ru grunntone gjennom to eller tre resonanser."""
    q = tid(d)
    fk = np.interp(q / d, np.linspace(0, 1, len(f)), f)
    ph = np.cumsum(fk * (1 + vibb * np.sin(2 * np.pi * 7 * q) + .06 * filt(R.standard_normal((len(q), 1)), None, 40)[:, 0] * 6)) / SR
    k = (2 * (ph % 1) - 1) * (1 + .5 * np.sign(np.sin(2 * np.pi * ph / 2))) * (1 - .4 + .4 * np.sin(2 * np.pi * ru * q)) + R.standard_normal(len(q)) * sus_
    y = sum(filt(k[:, None], a, b, 2)[:, 0] * g for a, b, g in former)
    e = np.interp(q / d, *zip(*(form or [(0, 0), (.12, 1), (.6, .8), (1, 0)])))
    return norm(y * e)


def spill(slag, d, bygg, klangtid=2.2, lys=.6):
    """Noter gjennom orkesteret, i mono."""
    s = Stykke(slag, d, 3)
    bygg(s)
    # Trege instrumenter setter an før lyden begynner, så den er der i samme øyeblikk som den skal
    n, f = int((d + FORSLAG) * SR), int(FORSLAG * SR)
    x = sum(V.SY.spill([(a + FORSLAG - anslag(ins, no), l, y, v) for a, l, y, v in no], ins, n, s.r) for ins, no in s.noter.items())[f:]
    x[:300] *= np.linspace(0, 1, 300)[:, None]
    x = filt(x, 60, 11000, 1) * .8 + V.romklang(x, klangtid, 5600) * .5
    x = x + filt(x, 1500, None, 1) * lys
    return x.mean(1) * np.minimum(1, np.arange(len(x), 0, -1) / SR / .6)


FEM = 'G4 A4 B4 D5 E5 G5 A5 B5 D6 E6 G6'.split()

# ------------------------------------------------------------------ effektene


def hugg(f):
    # Tyngden ligger i treverket (300-1500 Hz), ikke i bassen, så hugget når fram også på en telefon
    return rom(lag(.42, (0, dump(210, 120, 30), .5), (0, ved(f), 1), (0, stoyslag(.05, 700, 3600, 130, .0004), .5), (.004, stoyslag(.12, 300, 1500, 45), .45), (.03, biter(.3, 9, 1500, 7000), .1)))


def stein(f):
    # Spissen synger lyst, berget svarer med et tørt klakk, og så drysser det litt grus
    return rom(lag(.5, (0, klang([(f, 1, 34), (f * 1.52, .7, 42), (f * 2.63, .4, 65)], .3), .22), (0, klang([(f * .29, 1, 60), (f * .43, .9, 70), (f * .66, .7, 85)], .2), .6), (0, stoyslag(.06, 500, 5000, 100, .0003), .7), (0, dump(150, 95, 40), .55),
                   (.05, biter(.4, 12, 900, 5000, (.003, .012), (.1, .8), 2.2), .1)), .3, .15, 6000)


def steg_gress():
    return lag(.26, (0, stoyslag(.12, 90, 420, 42, .006), .5), (.0, biter(.16, 16, 900, 5200, (.004, .016), (.2, .8), 1), .32), (u(.05, .08), biter(.16, 12, 1200, 6000, (.004, .014), (.2, .7), 1), .22), (u(.05, .07), stoyslag(.12, 110, 500, 50, .008), .28))


def steg_stein(f):
    return rom(lag(.26, (0, stoyslag(.03, 1300, 5000, 190, .0004), .6), (0, dump(f, f * .6, 55, .15), .5), (0, klang([(f * 6, 1, 90), (f * 9.3, .5, 120)], .1), .16), (.055, stoyslag(.05, 1800, 6500, 120, .002), .2), (.02, biter(.18, 6, 2500, 8000, (.002, .008)), .1)), .22, .14)


def steg_tre(f):
    return rom(lag(.3, (0, ved(f, .28, 1.3), .9), (0, stoyslag(.025, 700, 3000, 160), .3), (.06, ved(f * 1.12, .2, 1.8), .35)), .2, .12)


def vinge(f, g=1.0):
    """Tøyet slår ut: et lite drag, et smell i duken, og så lufta som tar tak."""
    q = tid(.95)
    duk = stoyslag(.95, 160, 1300, 0, .02) * np.interp(q, [0, .06, .12, .3, .95], [0, .25, 1, .5, 0]) * (1 + .7 * np.sin(2 * np.pi * (f * q - 5 * q * q)))
    return lag(1.0, (0, sus(.16, 400, 2600, .9), .3), (.1, stoyslag(.09, 350, 2800, 42, .002), .9 * g), (.1, dump(150, 70, 20), .75 * g), (0, duk, .4), (.18, sus(.8, 500, 3800, .25), .16))


def plask(d, dybde, g=1.0):
    q = tid(d)
    x = stoyslag(d, 350, 5200, 6 / d, .008) * .6 + stoyslag(d, 120, 700, 9 / d, .004) * .6 * dybde
    for _ in range(int(90 * d)):
        f0, a = u(420, 2200), u(.02, d * .8)
        w = tid(u(.02, .07))
        y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + u(3, 8) * w)) / SR) * np.exp(-w * u(35, 70)) * np.minimum(1, w * 600)
        i = int(a * SR)
        y = y[:max(0, len(x) - i)]
        x[i:i + len(y)] += y * u(.06, .4) * (1 - a / d)
    return x * np.minimum(1, (d - q) * 9) * g


def fugl(slag):
    """Fire arter: hver sang er en rekke korte glidende fløytetoner."""
    ut = np.zeros(int(1.7 * SR))

    def pip(a, f0, f1, d, g, bue=0, trille=0):
        q = tid(d)
        f = f0 + (f1 - f0) * q / d + bue * np.sin(np.pi * q / d) + trille * np.sin(2 * np.pi * 26 * q)
        y = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .12 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * q / d) ** 1.3
        i = int(a * SR)
        y = y[:max(0, len(ut) - i)]
        ut[i:i + len(y)] += y * g
    if slag == 0:  # to lyse og en lang nedover
        b = u(2600, 2950)
        for i in range(3):
            pip(i * .16, b, b * 1.12, .1, .8)
        pip(.52, b * 1.25, b * .82, .34, 1)
    elif slag == 1:  # meisen: ti-ta ti-ta
        b = u(3050, 3350)
        for i in range(4):
            pip(i * .27, b, b, .11, 1)
            pip(i * .27 + .125, b * .78, b * .78, .12, .85)
    elif slag == 2:  # trille
        b = u(2300, 2600)
        pip(0, b, b * 1.05, .16, .7)
        pip(.2, b * 1.18, b * 1.18, .6, .9, 0, 260)
        pip(.86, b * 1.3, b * .95, .16, .8)
    else:  # svarttrosten: rolig og fløytende
        for a, f, d in ((0, 1900, .2), (.24, 2300, .16), (.44, 2050, .3), (.82, 2700, .1), (.95, 2450, .22)):
            pip(a, f * u(.97, 1.03), f * u(.93, 1.08), d, .9, u(-120, 160))
    return rom(ut, .9, .22, 6000)


def ugle(f):
    q = tid(2.4)
    x = np.zeros(len(q))
    for a, d, g in ((0, .34, .8), (.75, .13, .5), (.95, .13, .55), (1.15, .75, 1)):
        w = tid(d)
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + .035 * np.sin(np.pi * w / d) + (.012 * np.sin(2 * np.pi * 6 * w) if d > .5 else 0))) / SR)
        y = (y + .1 * np.sin(2 * np.pi * 2 * f * w)) * np.sin(np.pi * w / d) ** .8
        i = int(a * SR)
        x[i:i + len(y)] += y * g
    return rom(x, 1.8, .7, 2500)


def drypp(f):
    w = tid(.2)
    y = np.sin(2 * np.pi * np.cumsum(f * (1 + 2.6 * w)) / SR) * np.exp(-w * 32) * np.minimum(1, w * 900)
    return rom(lag(1.5, (0, stoyslag(.01, 2500, 8000, 400, .0003), .2), (.006, y, 1)), 1.4, .9, 5000)


def torden(d, naer):
    """Langt borte: et mykt brak, og så rulling mellom fjellene. Litt mellomtone, så den ikke forsvinner på små høyttalere."""
    q = tid(d)
    rull = np.interp(q, np.linspace(0, d, 24), np.concatenate([[0], u(.25, 1, 22) * np.linspace(1, .15, 22), [0]]))
    rull *= np.minimum(1, q / .9) ** 1.5
    return stoyslag(d, 60, 260, 0, .2) * rull + stoyslag(d, 260, 950, 0, .3) * rull ** 1.6 * naer


def bygg(tone):
    f = 440 * 2 ** ((V.T(tone)[0] - 69) / 12)
    return rom(lag(.5, (0, dump(200, 110, 34), .35), (0, klang([(f, 1, 20), (f * 2, .35, 30), (f * 2.76, .5, 42), (f * 5.4, .14, 80)], .4), .8), (0, stoyslag(.04, 500, 2600, 110), .35), (.085, klang([(f * 1.5, 1, 30), (f * 4.1, .3, 60)], .25), .22), (.05, biter(.3, 8, 900, 4000), .07)), .25, .14)


def treff(f):
    return lag(.42, (0, dump(f, f * .4, 17), 1), (0, stoyslag(.16, 250, 1700, 30, .0008), .75), (0, stoyslag(.03, 1500, 6000, 150, .0003), .4), (.02, biter(.2, 7, 400, 2200, (.006, .02)), .22))


def naer():
    """Det eleven hører i det første minuttet."""
    e = {}

    def flere(navn, *x):
        for i, y in enumerate(x):
            e[f'{navn}{i + 1}'] = y
    flere('hugg', *[hugg(f) for f in (294, 330, 268, 356)])
    flere('knak', *[rom(lag(.6, (0, knirk(.42, a, b, (20, 60)), .5), *[(u(.05, .4), stoyslag(.05, 900, 5000, 120, .0004), u(.3, 1)) for _ in range(5)], (.4, ved(a * .6), .4))) for a, b in ((420, 620), (360, 540), (480, 700))])
    # Treet treffer bakken: kvister knekker, stammen slår, og lauvet raser ferdig
    flere('tre', *[rom(lag(1.7, (0, stoyslag(.12, 700, 4500, 34, .004), .5), (0, biter(.3, 16, 800, 4500, form=.8), .4), (.05, dump(130, 52, 7.5, 1.1), .8), (.05, stoyslag(.6, 160, 1300, 10, .002), 1), (.07, ved(f, .4, .7), .6), (.2, ved(f * 1.3, .3), .25), (.08, biter(1.5, 80, 1300, 6500, (.004, .022), form=1.7), .32), (.06, sus(1.5, 900, 5000, .06), .22)), .7, .22) for f in (95, 112, 84)])
    flere('fall', *[lag(.8, (0, dump(110, 48, 12, .6), 1), (0, stoyslag(.4, 90, 800, 13, .002), .8), (.03, biter(.6, 20, 700, 4200, (.004, .018)), .22)) for _ in range(3)])
    flere('stein', *[stein(f) for f in (1650, 1480, 1840, 1570)])
    flere('steg_gress', *[steg_gress() for _ in range(5)])
    flere('steg_stein', *[steg_stein(f) for f in (150, 172, 138, 160)])
    flere('steg_tre', *[steg_tre(f) for f in (285, 320, 262, 300)])
    flere('bygg', *[bygg(t) for t in ('G4', 'A4', 'B4', 'D5')])
    flere('hopp', *[lag(.36, (0, stoyslag(.1, 150, 900, 40, .004), .5), (.0, sus(.3, 500, 2600, .3), .32), (0, biter(.12, 8, 900, 4200), .16)) for _ in range(3)])
    flere('lande', *[lag(.4, (0, dump(125, 62, 26), .9), (0, stoyslag(.16, 150, 1100, 32, .002), .6), (.02, biter(.3, 14, 800, 4500, (.004, .016)), .22)) for _ in range(3)])
    flere('dunk', *[lag(1.2, (0, dump(92, 34, 5.5, 1.1), 1.2), (0, stoyslag(.7, 60, 600, 8, .002), .9), (.02, biter(.9, 26, 500, 3200, (.006, .025), form=1.8), .25)) for _ in range(3)])
    flere('vinge', vinge(17), vinge(20), vinge(15))
    flere('inn', *[lag(.45, (0, sus(.4, 300, 1800, .25), .5), (.02, stoyslag(.08, 300, 1600, 60), .4)) for _ in range(2)])
    flere('rull', *[lag(.5, (0, sus(.42, 200, 1500, .45), .55), (.03, biter(.36, 16, 600, 3200), .2), (.2, stoyslag(.14, 90, 500, 30, .01), .4)) for _ in range(3)])
    flere('sving', *[lag(.34, (0, sus(d, lo, hi, .55), 1)) for d, lo, hi in ((.26, 500, 2600), (.24, 600, 3100), (.28, 430, 2300), (.25, 700, 3500))])
    flere('skvulp', plask(.9, .8), plask(.75, .5), plask(1.0, 1.0), plask(.6, .4))
    flere('klikk', lag(.12, (0, klang([(1180, 1, 70), (2380, .4, 110)], .1), .5)), lag(.12, (0, klang([(1320, 1, 70), (2700, .4, 110)], .1), .5)))
    e['nei'] = lag(.45, (0, ved(392, .25, .8), .8), (.12, ved(330, .3, .8), .9))
    # Kista: rister, låsen ryker, lokket går opp. Spillet slår til med fanfaren når lokket er oppe (0,75 s)
    gnist = spill(.05, 1.9, lambda s: [s.n(6 + i, 6, 'klang', x, 40 + 4 * i) for i, x in enumerate('D5 E5 G5 A5 B5 D6 E6 G6'.split())])
    flere('kiste', *[rom(lag(1.9, *[(i * .085 + u(0, .02), ved(u(290, 400), .15, 1.6), .25 + i * .07) for i in range(8)], (.68, stoyslag(.03, 1200, 6000, 160), .55), (.68, klang([(1650, 1, 45), (2700, .4, 60)], .2), .2), (.7, knirk(.42, a, a * 1.7, (24, 70)), .55), (1.14, ved(250, .3), .55), (0, norm(gnist), .22))) for a in (300, 340)])
    f = {}
    # Ringene klatrer oppover femtoneskalaen. Spillet låner den nærmeste tonen
    for i in (0, 2, 4, 6, 8):
        f[f'ring{i}'] = norm(spill(.1, 1.5, lambda s, i=i: (s.n(0, 9, 'harpe', FEM[i], 80), s.n(0, 9, 'klang', FEM[i], 60 - 3 * i), s.n(.6, 8, 'harpe', FEM[min(10, i + 2)], 56)))) + .16 * np.pad(sus(.5, 700, 3800, .25), (0, int(1.0 * SR)))[:int(1.5 * SR)]
        if i > 2:  # de høyeste skal klinge rundt, ikke stikke i ørene på en liten høyttaler
            f[f'ring{i}'] = V.filt(f[f'ring{i}'][:, None], 100, 2200, 1)[:, 0]
        f[f'plukk{i}'] = norm(spill(.1, .8, lambda s, i=i: (s.n(0, 5, 'kalimba', FEM[i], 96), s.n(0, 3, 'pizz', FEM[i], 60)), 1.0)) + .3 * np.pad(biter(.1, 6, 900, 4500), (0, int(.7 * SR)))[:int(.8 * SR)]
    f['fro'] = spill(.1, 2.3, lambda s: ([s.n(i, 9, 'celesta', x, 66 + 4 * i) for i, x in enumerate('D5 E5 A5 D6'.split())], [s.n(i + .5, 9, 'klang', x, 44) for i, x in enumerate('A5 D6 E6 A6'.split())], s.n(3, 10, 'oh', 'D4 A4', 40)))
    f['niva'] = spill(.125, 2.7, lambda s: ([s.n(i, 8, 'harpe', x, 84) for i, x in enumerate('G4 A4 D5 G5'.split())], [s.n(i, 8, 'klang', x, 56) for i, x in enumerate('G5 A5 D6 G6'.split())], s.n(3, 8, 'horn', 'G3 D4 B4', 66), s.n(3, 8, 'stryk', 'G3 D4 B4', 58), s.n(3, 6, 'pizz', 'G2', 84)))
    # Tilløpet og spranget fra temaet, og så helt hjem
    f['seier'] = spill(.19, 4.3, lambda s: (s.mel(0, 'horn', 'G3:1.5 G3:.5 A3:1 D4:4 E4:1 G4:9', 92), s.mel(0, 'rask', 'G4:1.5 G4:.5 A4:1 D5:4 E5:1 G5:9', 78), s.n(3, 5, 'stryk', 'G3 D4 B4', 62), s.n(8, 9, 'stryk', 'G3 D4 G4 B4', 70), s.n(3, 5, 'horn', 'B3', 64), s.n(8, 9, 'horn', 'B3 D4', 76),
                                           [s.n(8 + i * .33, 8, 'harpe', x, 80) for i, x in enumerate('G3 D4 G4 B4 D5 G5'.split())], [s.n(8 + i * .4, 8, 'klang', x, 56) for i, x in enumerate('D5 G5 B5 D6 G6'.split())], s.n(3, 1.5, 'pauke', 'G2', 86), [s.n(6 + i * .4, .4, 'pauke', 'D3', 54 + 6 * i) for i in range(5)], s.n(8, 5, 'pauke', 'G2', 100), s.n(8, 6, 'storslag', [49], 72)))
    flere('fugl', *[fugl(i % 4) for i in range(8)])
    return e, f


def resten():
    e = {}

    def flere(navn, *x):
        for i, y in enumerate(x):
            e[f'{navn}{i + 1}'] = y
    flere('treff', *[treff(f) for f in (150, 172, 136, 160)])
    flere('hardt', *[lag(.75, (0, treff(f), 1), (0, dump(96, 34, 9, .7), .9), (.01, biter(.4, 14, 500, 3000, (.006, .02)), .3), (0, stoyslag(.05, 1800, 7000, 90, .0003), .4)) for f in (128, 142, 118)])
    flere('spis', *[lag(.95, *[(i * .2 + u(0, .03), biter(.1, 9, 700, 4200, (.004, .012), form=1), u(.7, 1)) for i in range(3)], *[(i * .2, stoyslag(.06, 200, 800, 60, .004), .4) for i in range(3)]) for _ in range(2)])
    m = [2350, 2620, 2090]
    flere('mynt', *[lag(.55, (0, V.mynt(m[i]), .7), (.06 + i * .012, V.mynt(m[(i + 1) % 3] * 1.12), .6), (.13, V.mynt(m[(i + 2) % 3]), .3)) for i in range(3)])
    flere('sprett', *[lag(.6, (0, np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * tid(.45))) / SR) * np.exp(-tid(.45) * 7) * np.minimum(1, tid(.45) * 200), .8), (0, stoyslag(.15, 200, 900, 30), .4)) for f in (150, 172)])
    flere('au', *[lag(.5, (0, treff(f), .8), (.02, strupe(.26, [f * 1.5, f], [(420, 700, 1), (1000, 1400, .5)], .2, .01, ru=11), .35)) for f in (150, 165, 140)])
    flere('smi', *[rom(lag(1.2, (0, klang([(f, 1, 4.5), (f * 1.006, .5, 5), (f * 2.41, .7, 6), (f * 2.43, .4, 7), (f * 3.93, .5, 9), (f * 5.6, .3, 14)], 1.1), .5), (0, stoyslag(.03, 2500, 9000, 150, .0003), .6), (0, dump(160, 90, 30), .5)), .5, .2) for f in (1180, 1240, 1120)])
    flere('varsel', *[strupe(.7, [f, f * 1.35, f * .8], [(260, 520, 1), (800, 1300, .5)], .35) for f in (88, 98, 80)])
    flere('snubl', *[lag(.6, (0, dump(150, 70, 16), .9), (.02, strupe(.3, [f * 1.6, f], [(300, 600, 1), (900, 1300, .4)], .25), .4), (.1, biter(.4, 14, 600, 3000), .25)) for f in (120, 135)])
    flere('gurgl', *[lag(.85, *[(i * .13 + u(0, .03), strupe(u(.1, .16), [f * u(.9, 1.2), f * .7], [(250, 500, 1), (700, 1100, .5)], .2, ru=33), u(.6, 1)) for i in range(5)]) for f in (120, 105, 140)])
    flere('brol', *[rom(lag(2.0, (0, strupe(1.7, [62 * k, 92 * k, 84 * k, 52 * k], [(180, 420, 1), (550, 900, .7), (1300, 2100, .3)], .6, .04, [(0, 0), (.1, .8), (.3, 1), (.7, .7), (1, 0)], 19), 1), (.05, dump(70, 34, 2.4, 1.4), .5)), 1.0, .3) for k in (1, .88)])
    flere('knus', *[lag(.75, (0, stoyslag(.05, 1500, 8000, 90, .0003), .8), *[(u(0, .3) ** 1.4, klang([(u(1700, 4200), 1, u(25, 55)), (u(3000, 6500), .5, 60)], .2), u(.15, .5)) for _ in range(12)], (.05, biter(.6, 22, 1800, 8500, (.002, .01)), .25), (0, dump(160, 90, 35), .5)) for _ in range(3)])
    flere('brann', *[lag(1.3, (0, sus(1.2, 150, 1600, .2), .9), (.05, biter(1.1, 30, 1200, 6000, (.002, .01)), .22), (0, dump(90, 50, 8, .6), .5)) for _ in range(2)])
    e['frys'] = lag(1.5, *[(i * .035 + u(0, .02), klang([(1500 * 1.122 ** i, 1, 7), (1500 * 1.122 ** i * 2.76, .4, 12)], .9), .22) for i in range(9)], (0, sus(.9, 3000, 9000, .15), .3))
    e['damp'] = lag(1.5, (0, stoyslag(1.4, 1800, 9000, 3.2, .02), .8), (0, stoyslag(.4, 300, 1200, 12, .01), .4))
    flere('hammer', *[rom(lag(1.3, (0, klang([(f, 1, 7), (f * 2.41, .6, 9), (f * 3.9, .3, 14)], .9), .5), (0, stoyslag(.02, 2000, 6000, 160, .0003), .3)), 1.1, .7, 3500) for f in (1050, 1120, 980)])
    flere('drypp', *[drypp(f) for f in (780, 1040, 620, 1320, 900)])
    flere('ugle', ugle(392), ugle(349))
    f = {}
    f['tap'] = spill(.26, 3.2, lambda s: (s.mel(0, 'cello', 'D4:1.5 C4:.5 Bb3:1 A3:1 G3:5', 84, bind=1.08), s.n(4, 6, 'stryk', 'G3 Bb3 D4', 50), s.n(4, 4, 'pauke', 'G2', 60)))
    # Den åpnede kista: først det vanlige spranget, og så det store rett etterpå
    f['skatt'] = norm(spill(.14, 3.0, lambda s: (s.mel(0, 'horn', 'G3:1.5 G3:.5 A3:1 D4:3 A3:1 G4:8', 78), s.mel(0, 'floyte', 'G4:1.5 G4:.5 A4:1 D5:3 A4:1 G5:8', 84), s.mel(0, 'hakkebrett', 'G4:1.5 G4:.5 A4:1 D5:3 A4:1 G5:8', 92, 0, 1.6),
                                                s.n(3, 3.5, 'stryk', 'G3 D4 B4', 60), s.n(7, 8, 'stryk', 'G3 D4 B4', 72), s.n(3, 3, 'pizz', 'G2', 96), s.n(7, 3, 'pizz', 'G2 D3', 104), s.n(3, 5, 'tamburin', [54], 70), s.n(7, 5, 'tamburin', [54], 88),
                                                [s.n(7 + i * .45, 8, 'harpe', x, 82) for i, x in enumerate('G3 D4 G4 B4 D5 G5 B5'.split())], [s.n(7.5 + i * .6, 6, 'klang', x, 44) for i, x in enumerate('D5 G5 B5 D6'.split())]))) + np.pad(lag(1.4, *[(.98 + i * .05 + u(0, .02), V.mynt(u(1700, 2300)), u(.05, .12)) for i in range(7)]), (0, int(1.6 * SR)))
    f['lur'] = spill(.3, 3.6, lambda s: (s.mel(0, 'horn', 'G3:2 D4:6', 92), s.mel(0, 'trombone', 'G2:2 G3:6', 60)), 2.8)
    return e, f


def skriv_effekter(e, f, fil, kbit=48, rate=32000):
    """Alle effektene etter hverandre i én fil, og en plan som sier hvor hver av dem ligger."""
    plan, b, t = {}, [np.zeros(int(.1 * SR))], .1
    for navn, x in [*e.items(), *f.items()]:
        x = filt(np.asarray(x)[:, None], 45, 13500, 1)[:, 0]
        akt = np.flatnonzero(np.abs(x) > np.abs(x).max() * .006)
        x = x[:akt[-1] + 1]
        n = min(len(x), 500)
        x[-n:] *= np.linspace(1, 0, n)
        x[:24] *= np.linspace(0, 1, 24)
        m = np.sort(np.abs(x))[-max(1, len(x) // 500)]
        x = np.tanh(x / m * (.5 if navn in f else .62) / .9) * .9
        plan[navn] = [round(t, 3), round(len(x) / SR, 3)]
        pause = np.zeros(int(.06 * SR))
        b += [x, pause]
        t += (len(x) + len(pause)) / SR
    x = np.concatenate(b)
    skriv(UT / f'{fil}.mp3', x[:, None], kbit, rate)
    print(f'{fil:8} {len(plan)} lyder, {t:.1f} s, {(UT / (fil + ".mp3")).stat().st_size // 1024} kB, topp {20 * np.log10(np.abs(x).max()):.1f} dB')
    return plan


# ------------------------------------------------------------------ løkkene: går i ring uten skjøt

def lokke(navn):
    n = int(RUNDE * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(dict(vind=1, fart=2, bekk=3, foss=4, hav=5, natt=6, by=7, ild=8, hule=9, regn=10, tak=11)[navn])
    x = np.zeros(n)

    def legg(a, y, g):
        np.add.at(x, (int(a * SR) + np.arange(len(y))) % n, y * g)
    if navn == 'vind':  # gress og lauv i en lett bris
        x += stoy(r, n, 180, 800) * bolge(r, t, (2, 3, 5), .8) * .32 + stoy(r, n, 1500, 5200) * bolge(r, t, (3, 4, 7), .95) ** 2 * .2
    elif navn == 'fart':  # lufta forbi ørene når du svever, og duken som blafrer
        flapp = 1 + .25 * np.sin(2 * np.pi * np.cumsum(9 + 2 * (bolge(r, t, (3, 5), 1) - .5)) / SR)
        x += stoy(r, n, 220, 900) * bolge(r, t, (3, 5, 8), .5) * .5 * flapp + stoy(r, n, 900, 3600) * bolge(r, t, (4, 7, 9), .7) * .28 + stoy(r, n, 90, 220) * .22
    elif navn == 'bekk':  # små bobler i forskjellig størrelse gir klukkingen
        x += stoy(r, n, 500, 3600) * bolge(r, t, (5, 9, 14), .35) * .14 + stoy(r, n, 200, 700) * .07
        for _ in range(900):
            f0 = np.exp(r.uniform(np.log(380), np.log(1900)))
            q = tid(r.uniform(.03, .11))
            legg(r.uniform(0, RUNDE), np.sin(2 * np.pi * np.cumsum(f0 * (1 + r.uniform(.5, 5) * q)) / SR) * np.maximum(0, np.sin(np.pi * q / q[-1])) ** 1.5, r.uniform(.03, .3) ** 1.2)
    elif navn == 'foss':
        x += stoy(r, n, 70, 500) * bolge(r, t, (3, 5, 8), .25) * .5 + stoy(r, n, 400, 5000) * bolge(r, t, (4, 7, 11), .2) * .45
    elif navn == 'hav':  # tre bølger som ruller inn og trekker seg ut
        for a, d, g in ((0, 4.6, 1), (4.7, 4.4, .75), (9.3, 4.6, .9)):
            q = np.arange(int(d * SR)) / SR
            s = V.filt(r.standard_normal((len(q), 1)), 120, 900)[:, 0]
            h = V.filt(r.standard_normal((len(q), 1)), 1200, 6000)[:, 0]
            e = np.interp(q / d, [0, .3, .42, .7, 1], [0, .5, 1, .3, 0])
            legg(a, s / s.std() * e * .5 + h / h.std() * np.interp(q / d, [0, .35, .48, .85, 1], [0, .15, 1, .25, 0]) ** 1.4 * .3, g)
        x += stoy(r, n, 100, 500) * .12
    elif navn == 'natt':  # gresshopper, hver med sin egen tone og rytme
        x += stoy(r, n, 200, 700) * bolge(r, t, (2, 3), .6) * .04
        for f, takt, g, a0 in ((4250, .62, .5, 0), (4700, .84, .34, .2), (3900, 1.1, .22, .5), (5200, .5, .16, .1)):
            a = a0
            while a < RUNDE - .3:
                for j in range(3 if f != 5200 else 6):
                    q = tid(.045)
                    legg(a + j * .058, np.sin(2 * np.pi * f * q) * np.sin(np.pi * q / .045) ** 2 * (1 + .5 * np.sin(2 * np.pi * 190 * q)), g * r.uniform(.8, 1))
                a += takt * r.uniform(.94, 1.06) if r.random() > .12 else takt * 3
    elif navn == 'by':  # mange stemmer et stykke unna
        x += stoy(r, n, 150, 700) * .08
        for _ in range(170):
            d = r.uniform(.4, 1.4)
            q = tid(d)
            f0 = r.choice([r.uniform(95, 150), r.uniform(170, 260)])
            ph = np.cumsum(f0 * (1 + .1 * np.sin(q * r.uniform(4, 9)) - .12 * q / d)) / SR
            y = V.filt((2 * (ph % 1) - 1)[:, None], r.uniform(320, 560), r.uniform(850, 1700), 2)[:, 0]
            legg(r.uniform(0, RUNDE), y * np.clip(np.sin(2 * np.pi * r.uniform(2.5, 4.5) * q + r.random() * 6) + .45, 0, 1) * np.sin(np.pi * q / d), r.uniform(.1, .5))
        for _ in range(26):  # noe som settes ned, en dør, en bøtte
            legg(r.uniform(0, RUNDE), V.tre(r.uniform(180, 520), 36), r.uniform(.03, .13))
    elif navn == 'ild':
        x += stoy(r, n, 90, 420) * bolge(r, t, (5, 9, 13), .4) * .2 + stoy(r, n, 700, 3000) * bolge(r, t, (6, 11), .6) * .03
        for _ in range(210):
            q = tid(.03)
            legg(r.uniform(0, RUNDE), r.standard_normal(len(q)) * np.exp(-q * r.uniform(150, 600)), r.uniform(.03, .32) ** 1.3)
    elif navn == 'regn':  # et mykt teppe, og dråper som treffer lauv og jord
        x += stoy(r, n, 350, 1800) * bolge(r, t, (2, 3, 5), .35) * .2 + stoy(r, n, 1500, 6500) * bolge(r, t, (3, 5, 8), .3) * .1
        for _ in range(1500):
            q = tid(.02)
            legg(r.uniform(0, RUNDE), np.sin(2 * np.pi * np.exp(r.uniform(np.log(500), np.log(2600))) * q) * np.exp(-q * r.uniform(180, 420)) + r.standard_normal(len(q)) * np.exp(-q * 600) * .4, r.uniform(.05, .5) ** 1.8)
    elif navn == 'tak':  # det samme regnet hørt innenfra: dumpt, og med tromming på treverket
        x += stoy(r, n, 160, 750) * bolge(r, t, (2, 3, 5), .35) * .2
        for _ in range(900):
            legg(r.uniform(0, RUNDE), ved(r.uniform(330, 900), .1, 2.2), r.uniform(.05, .42) ** 1.6)
    elif navn == 'hule':  # luft som synger i dype ganger
        for f, g in ((98, .5), (147, .32), (196, .2), (294, .1)):
            x += stoy(r, n, f * .97, f * 1.03) * bolge(r, t, (1, 2, 3), .8) * g
        x += stoy(r, n, 120, 500) * bolge(r, t, (2, 3), .6) * .12
    x = np.fft.irfft(np.fft.rfft(x) * (1 / (1 + (70 / np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)) ** 4)), n)
    k = int(KANT * SR)
    x = np.concatenate([x[-k:], x, x[:k]])[:, None]
    x = x * 10 ** ((-23 - lufs(x)) / 20)
    x = np.tanh(x / .8) * .8
    skriv(UT / f'miljo-{navn}.mp3', x, 32)
    print(f'{navn:6} {lufs(x):.1f} LUFS, topp {20 * np.log10(np.abs(x).max()):.1f} dB, {(UT / f"miljo-{navn}.mp3").stat().st_size // 1024} kB')


if __name__ == '__main__':
    UT.mkdir(parents=True, exist_ok=True)
    if not V.BARE or 'effekter' in V.BARE:
        plan = {'naer': skriv_effekter(*naer(), 'naer'), 'resten': skriv_effekter(*resten(), 'resten')}
        plan['vaer'] = skriv_effekter({f'torden{i + 1}': torden(d, g) for i, (d, g) in enumerate(((5.5, .5), (6.5, .3), (4.5, .7)))}, {}, 'vaer', 32, 24000)
        (SPILL / 'lydplan.json').write_text(json.dumps(plan) + '\n')
    for navn in ('vind', 'fart', 'bekk', 'foss', 'hav', 'natt', 'by', 'ild', 'hule', 'regn', 'tak'):
        if not V.BARE or 'miljo' in V.BARE or navn in V.BARE:
            lokke(navn)
