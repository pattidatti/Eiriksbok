"""Verktøyene til den dynamiske musikken i spillene. Selve musikken står i kjopmannen_musikk.py og feltherren.py.

Hvert spill har ett tema, som går igjen i alle stykkene i ny drakt. Hvert stykke er delt i biter på åtte takter,
og hver bit i fire lag som passer oppå hverandre:
    bunn   akkompagnementet, går alltid
    tema   melodien
    svar   den samme melodien på et annet instrument
    fyll   orkesteret: strykere, motstemme og trommer
Spillet (src/lib/spillyd/dirigent.ts) setter bitene sammen på takten og blander lagene etter det som skjer.
Hver bit har en hale med klang som ligger over begynnelsen på den neste, så skjøten ikke høres.
"""
import json
import subprocess

import numpy as np

import lag
from lag import SR, Stykke, L, lysere
from lyd import T, db

HALE = 3.2
RATE = 32000

RYTME = {
    6: {(2, 2): (3, 3), (1, 1, 2): (2, 1, 3), (2, 1, 1): (3, 2, 1), (1, 1, 1, 1): (2, 1, 2, 1), (4,): (6,),
        (1.5, .5, 1, 1): (2, 1, 2, 1), (1.5, .5, 2): (2, 1, 3)},
    3: {(2, 2): (2, 1), (1, 1, 2): (1, 1, 1), (2, 1, 1): (2, .5, .5), (1, 1, 1, 1): (1, .5, 1, .5), (4,): (3,),
        (1.5, .5, 1, 1): (1, .5, .5, 1), (1.5, .5, 2): (1, .5, 1.5)},
}


def rytme(linje, takt):
    """Flytter temaet fra firedelt takt til tredelt eller seksdelt."""
    if takt == 4:
        return linje
    ut = []
    for t in linje.split('|'):
        n = [w.split(':') for w in t.split()]
        ut.append(' '.join(f'{a}:{d}' for (a, _), d in zip(n, RYTME[takt][tuple(float(d) for _, d in n)])))
    return ' | '.join(ut)


def motstemme(akkorder, fra, hopp=0):
    """En rolig stemme som går til den nærmeste tonen i hver akkord. `hopp` velger en annen inngang."""
    ut, x = [], fra
    for a in akkorder.split():
        toner = [t + 12 * o for t in T(lag.AK[a]) for o in range(-3, 4)]
        x = min(toner, key=lambda t: (abs(t - x) + abs(t - fra) * .3 + hopp * (t == x) * 2))
        ut.append(x)
    return ut


# ------------------------------------------------------------------ stykkene

SKINN, HARD = 41, 54


class Suite:
    """takt: slag i takten. slag: lengden på ett slag. deler: (navn, melodi, akkorder)."""

    def __init__(self, takt, slag, deler, bunn, fyll, tema, svar, klang=2.4, fyllstyrke=1.0, maal=None, drakt=None):
        self.takt, self.slag, self.deler = takt, slag, deler
        self.bunn, self.fyll, self.tema, self.svar = bunn, fyll, tema, svar
        self.klang, self.fyllstyrke = klang, fyllstyrke
        self.maal = maal or {}  # egne forhold mellom lagene
        self.drakt = drakt or {}  # del -> egne bunn, fyll, tema, svar og kurve

    def lag(self, nr, hva):
        navn, mel, ak = self.deler[nr]
        egen = self.drakt.get(navn, {})
        s = Stykke(self.slag, 8 * self.takt * self.slag + HALE, 20 + nr)
        if hva == 'bunn':
            egen.get('bunn', self.bunn)(s, ak, self.takt)
        elif hva == 'fyll':
            egen.get('fyll', self.fyll)(s, ak, self.takt)
        else:
            for ins, opp, v, bind in egen.get(hva, self.tema if hva == 'tema' else self.svar):
                s.mel(0, ins, mel, v, opp, bind)
        return s


def tema_deler(farge, takt):
    a, ka, b, kb = farge
    return [('tema-a', rytme(a, takt), ka), ('tema-b', rytme(b, takt), kb)]


def plukk(*lag_):
    """Brutte akkorder: (instrument, mønster, styrke, steg, opp)"""
    def f(s, ak, takt):
        for ins, m, v, steg, opp in lag_:
            s.plukk(0, ak, m, ins, v, steg, opp)
    return f


def orkester(teppe=(), guide=(), tromme=None, ekstra=None):
    """teppe: (instrument, styrke, opp), guide: (instrument, startnote, styrke), tromme: (mønster, styrke)"""
    def f(s, ak, takt):
        for ins, v, opp in teppe:
            s.teppe(0, takt, ak, ins, v, opp)
        for i, (ins, fra, v) in enumerate(guide):
            for k, x in enumerate(motstemme(ak, fra, i)):
                s.n(k * takt, takt * 1.04, ins, [x], v)
        if tromme:
            s.tromme(0, 8, takt, tromme[0], v=tromme[1])
        if ekstra:
            ekstra(s, ak, takt)
    return f


def driv(ins, v, steg=.5):
    """Gjentatte toner på grunntonen og kvinten, som hjelper en alvorlig scene framover."""
    def f(s, ak, takt):
        for k, a in enumerate(ak.split()):
            for i in range(int(takt / steg)):
                s.n(k * takt + i * steg, steg * .84, ins, T(lag.AK[a])[:2], v + (8 if i % 4 == 0 else 0))
    return f


def begge(*f):
    def g(s, ak, takt):
        for x in f:
            x(s, ak, takt)
    return g


TAMMER = {'1': ('D2', 41), '2': ('A2', 45), '3': ('D3', 48), '4': ('F3', 50)}


def korps(skarp='', tam='', bass='', bekken='', felt='', v=1.0):
    """Trommekorpset. Hver stemme er takter skilt med |, og hvert tegn er like langt. Rekka går om igjen til åtte takter.

    skarp: X hardt, x lett, o så vidt, r virvel. tam: 1 til 4 fra dyp til lys, og med strek under (a b c d) spilles de svakt.
    bass, felt og bekken: X hardt, x lett.
    """
    def f(s, ak, takt):
        def gaa(linje):
            takter = [t.strip() for t in linje.split('|')]
            for k in range(8):
                m = takter[k % len(takter)]
                for i, c in enumerate(m):
                    if c != '.':
                        yield k * takt + i * takt / len(m), takt / len(m), c
        sterk = {'X': 112, 'x': 70, 'o': 42}
        if skarp:
            for t, d, c in gaa(skarp):
                if c == 'r':
                    for j in range(3):
                        for ins in ('skarp', 'skarp2'):
                            s.n(t + j * d / 3, .2, ins, [60], int(v * (52 + 7 * j)))
                else:
                    for ins, g in (('skarp', 1), ('skarp2', .86)):
                        s.n(t, .3, ins, [55 if c == 'X' and ins == 'skarp' else 60], int(v * sterk[c] * g))
        if tam:
            for t, d, c in gaa(tam):
                svak = c in 'abcd'
                tone, nr = TAMMER[str('abcd'.index(c) + 1) if svak else c]
                g = v * (.62 if svak else 1)
                s.n(t, 1, 'tam', tone, int(108 * g))
                s.n(t, 1, 'tam2', [nr], int(104 * g))
        for ins, linje, note in (('storbass', bass, 49), ('felt', felt, 36), ('bekken', bekken, 70)):
            if linje:
                for t, d, c in gaa(linje):
                    s.n(t, 2, ins, [note], int(v * sterk[c]))
    return f


def klokker(tider, tone='D4', v=36, ins='klokke'):
    return lambda s, ak, takt: [s.n(t * takt, 6, ins, tone, v) for t in tider]


LAG = ('bunn', 'tema', 'svar', 'fyll')


def lyd(s, klang):
    """Som i lag.py, men uten nedtoning: bitene går over i hverandre."""
    n = int(s.slutt * SR)
    torr, vaat, korps = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2))
    for ins, no in s.noter.items():
        x = lag.SY.spill(no, ins, n, s.r)
        if ins in lag.KORPS:
            korps += x
            continue
        torr += x
        vaat += x * (.35 if ins in lag.TORR else 1)
    x = lysere(lag.filt(torr, 32, 9500, 1) * .8 + lag.romklang(vaat, klang, 5200) * .5)
    if korps.any():
        # Trommene beholder kroppen sin. Litt metning gjør at de høres også i små høyttalere
        k = lag.filt(korps, 45, 11000, 1)
        k = np.tanh(k * 2.2) / 2.2 + lag.filt(k, 160, 900, 1) * .35
        x = x + k * .8 + lag.romklang(k, 1.1, 4200) * .22
    return x * np.minimum(1, (s.slutt - np.arange(n) / SR) / .8)[:, None]


def styrke(x):
    akt = np.abs(x).max(1) > .003
    return np.sqrt((x[akt] ** 2).mean())


def kurve(tekst, takt, n):
    """Hvor sterkt det spilles i hver av de åtte taktene, fra 0 til 9. «2-6» vokser gjennom takten."""
    t, v = [], []
    for k, ledd in enumerate(tekst.split()):
        a, b = (float(x) for x in (ledd.split('-') if '-' in ledd else (ledd, ledd)))
        t += [k * takt + .02, (k + 1) * takt - .02]
        v += [a, b]
    assert len(t) == 16, tekst
    return ((np.interp(np.arange(n) / SR, t, v) / 9) ** 1.5 * 1.25)[:, None]


def demp_topper(b, g, tak=.92):
    """Trommeslag er høye og korte. Her senkes hele biten et øyeblikk når de blir for høye, så resten kan låte fullt."""
    x = np.abs(sum(b.values()) * g).max(1)
    steg = SR // 200
    n = len(x) // steg + 1
    topp = np.pad(x, (0, n * steg - len(x))).reshape(n, steg).max(1)
    topp = np.max([np.roll(topp, k) for k in (-2, -1, 0, 1)], axis=0)
    ned = np.minimum(1, tak / np.maximum(topp, 1e-6))
    for i in range(1, n):  # rett ned, og mykt opp igjen
        ned[i] = min(ned[i], ned[i - 1] + (1 - ned[i - 1]) * .06)
    k = g * np.interp(np.arange(len(x)), (np.arange(n) + .5) * steg, ned)[:, None]
    return {h: y * k for h, y in b.items()}


def lag_suite(navn, su, ut):
    runde = 8 * su.takt * su.slag
    biter = [{h: lyd(su.lag(i, h), su.klang) for h in LAG} for i in range(len(su.deler))]
    # Lagene skal være i samme forhold til hverandre i alle stykkene, uansett hvilke instrumenter som spiller
    maal = dict(bunn=.6, tema=1.0, svar=1.0, fyll=.85 * su.fyllstyrke) | su.maal
    if su.drakt:  # Alle bitene er like sterke først, så er det kurven som bestemmer
        for (del_, *_), b in zip(su.deler, biter):
            for h in LAG:
                k = kurve(su.drakt[del_]['kurve'], su.takt * su.slag, len(b[h]))
                b[h] = b[h] * (maal[h] / max(styrke(b[h]), .004)) * k ** (1 if h in ('bunn', 'fyll') else .6)
    else:
        for h in LAG:
            g = maal[h] / np.mean([styrke(b[h]) for b in biter])
            for b in biter:
                b[h] = b[h] * g
    alt = np.mean([styrke(b['bunn'] + b['tema'] + b['fyll']) for b in biter])
    topp = max(np.abs(sum(b.values())).max() for b in biter)
    g = min(.115 / alt, .95 / topp)
    if su.drakt:
        biter = [demp_topper(b, .115 / alt) for b in biter]
        g, topp = 1, max(np.abs(sum(b.values())).max() for b in biter)
    for (del_, *_), b in zip(su.deler, biter):
        for h, x in b.items():
            x = x * g
            mono = h in ('tema', 'svar')
            if mono:
                x = x.mean(1, keepdims=True)
            fil = ut / f'{navn}-{del_}-{h}.mp3'
            subprocess.run([L.FF, '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1',
                            '-ar', str(RATE), '-codec:a', 'libmp3lame', '-b:a', '40k' if mono else '56k', str(fil)], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{navn:9} {len(biter)} biter à {runde:4.1f} s', ' '.join(f'{h} {np.mean([db(b[h] * g) for b in biter]):.0f}' for h in LAG), f'topp {topp * g:.2f}')


def lag_alt(suiter, ut, plansti):
    ut.mkdir(parents=True, exist_ok=True)
    for navn, su in suiter.items():
        if not lag.BARE or navn in lag.BARE:
            lag_suite(navn, su, ut)
    plansti.write_text(json.dumps({n: dict(takt=round(s.takt * s.slag, 4), deler=[d[0] for d in s.deler]) for n, s in suiter.items()}, indent=4) + '\n')
