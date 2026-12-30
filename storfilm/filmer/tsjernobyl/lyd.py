"""Musikk og effekter til Tsjernobyl. 76 slag i minuttet, c-moll, og Ess-dur når reglene forsvinner.
STØV er fem toner som faller, på celesta. Den er skyen, og den er med hver gang støvet er i bildet, også når alt ser fint ut. Telleren (små klikk) går fortere jo mer støv det er.
Reaktoren har et ostinat som blir tettere for hvert trinn i testen. Etter eksplosjonen stopper musikken. Pripjat har bare et piano. Fjellet har fele og horn. Til slutt faller STØV en siste gang, uten grunntonen."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 86); n, mel, r = F.n, F.mel, F.r; B = 60 / 76
S = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return S[i] + [s for o, s in W[i] if o.startswith(w)][k]
AK = {'c': ('C4 Eb4 G4', 'C3 G3', 'C2'), 'Ab': ('C4 Eb4 Ab4', 'Ab2 Eb3', 'Ab1'), 'f': ('C4 F4 Ab4', 'F2 C3', 'F2'), 'G': ('B3 D4 G4', 'G2 D3', 'G1'), 'Eb': ('Bb3 Eb4 G4', 'Eb3 Bb3', 'Eb2'), 'Bb': ('Bb3 D4 F4', 'Bb2 F3', 'Bb1'), 'Db': ('Db4 F4 Ab4', 'Db3 Ab3', 'Db2')}
STOV = 'G5:.5 Eb5:.5 D5:.5 C5:.5 Ab4:2'; STOV2 = 'G5:.5 F5:.5 D5:.5 B4:.5 G4:2'; FJELL = 'C4:1 Eb4:.5 G4:1.5 F4:.5 Eb4:.5 F4:2 G4:1 Bb4:.5 Ab4:1 G4:.5 F4:.5 Eb4:.5 D4:2'; HJEM = 'Eb4:1 G4:.5 Bb4:1.5 Ab4:.5 G4:.5 Ab4:2 Bb4:1 C5:.5 Bb4:1 G4:.5 F4:1 Eb4:3'; PIPJ = 'G4:1.5 Eb4:.5 D4:1 C4:2 Ab3:1 C4:1 B3:3'
def flate(t, d_, ak, v=28, bass=1): x = AK[ak]; n(t, d_, SLO, x[0], v); (n(t, d_, CEL, x[1], v), n(t, d_, BAS, x[2], v)) if bass else None
def gang(t, til, aks, v=34, ins=HARPE):
    aks = aks.split(); k = 0
    while t < til - .2:
        x = AK[aks[(k // 8) % len(aks)]]; T_ = x[1].split() + x[0].split(); n(t, B * .9, ins, T_[[0, 2, 3, 4, 3, 2, 1, 2][k % 8]], v - 4 * (k % 4 > 0))
        if k % 8 == 0: n(t, B * 4.1, SLO, x[0], 24); n(t, B * 4, CEL, x[1], 24)
        t += B / 2; k += 1
def driv(t, til, tone='C3', dt=B / 2, v=38):
    k = 0
    while t < til: n(t, .15, PIZZ, tone, v - 7 * (k % 2)); t += dt; k += 1
def stov(t, v=40, linje=STOV): mel(t, B, KLOKKE, linje, v); mel(t, B, HARPE, linje, v - 8)
def tell(a, b, tett, g=.011):
    """Telleren: tilfeldige, korte klikk. tett er klikk i sekundet i starten og slutten"""
    t = a
    while t < b: u = (t - a) / (b - a); t += r.exponential(1 / (tett[0] * (1 - u) + tett[1] * u)); (t < b) and F.legg(t, F.slag(.012, 1800, 7000, 320), g * r.uniform(.6, 1.1), r.uniform(-.35, .35))
def papir(t, g=.02, p=0): F.legg(t, F.slag(.24, 1800, 9000, 15), g, p)
def svisj(t, d_=1., g=.016, lo=300, hi=3000, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.): F.legg(t, F.slag(.15, 150, 1900, 28), .05 * g); F.dunk(t, .09 * g, 105, 52, .6)
def klikk(t, g=.03, p=.3): [F.legg(t + k, F.slag(.04, 900, 4500, 80), g * q, p) for k, q in ((0, 1), (.05, .5))]
def lapp(t, p=0): papir(t, .014, p); F.legg(t + .1, F.slag(.06, 300, 1800, 50), .018, p)
def steg(a, b, dt=.42, g=.010): [F.legg(t, F.slag(.09, 300, 2200, 38), g * r.uniform(.7, 1.1), r.uniform(-.3, .3)) for t in np.arange(a, b, dt)]
def alarm(t, f=620, g=.022): q = np.arange(int(.42 * SR)) / SR; F.legg(t, filt((np.sin(2 * np.pi * f * q) + .4 * np.sin(4 * np.pi * f * q))[:, None], None, 2200)[:, 0] * np.minimum(1, np.minimum(q, .42 - q) * 40), g)
def brum(a, b, f, g): q = np.arange(int((b - a) * SR)) / SR; F.legg(a, sum(np.sin(2 * np.pi * f * k * q) / k for k in (1, 2, 3)) * np.minimum(1, np.minimum(q, (b - a) - q) / 1.2), g)
v = lambda *p: [(0, 0), *p, (SL, 0)]
def regn(a, b, g=.012): F.sus(1200, 7500, g, *v((a, 0), (a + 1, 1), (b - .8, 1), (b, 0)), bob=3)
def vind(a, b, g=.012): F.sus(220, 900, g, *v((a, 0), (a + 1, 1), (b - 1, 1), (b, 0)), bob=.4)
# 0-1 Forsmark
regn(.01, S[2], .006); steg(1.2, O(0, 'strålings'), .4); al = O(0, 'strålings') - .1; gang(.4, al - .2, 'c Ab', 30); [alarm(al + i * .9, 620 if i % 2 else 520, .024 * (1 if i < 4 else .5)) for i in range(7)]; bank(al, .7); flate(al + .2, 3.4, 'f', 30)
flate(S[1], O(1, 'utenfra') - S[1], 'c', 26); tell(O(1, 'støv') - .3, S[2], (6, 14)); stov(O(1, 'støv') - .1, 42); flate(O(1, 'utenfra'), 4, 'Ab', 28); [n(O(1, 'hvor') + i * .45, .5, CEL, x, 46) for i, x in enumerate(('C4', 'Eb4', 'B3'))]
# 2-3 leting, vind, melding
steg(S[2], S[2] + 2.6); driv(S[2] - .1, O(2, 'følger') - .6, 'C3', B / 2, 34); tell(S[2], O(2, 'lekkasje'), (2, 2)); klikk(O(2, 'ingen'), .024); fo = O(2, 'følger') - .5; svisj(fo - .2, 1); vind(fo, S[3], .010); gang(fo, S[3] - .3, 'Ab f c', 36); mel(O(2, 'vinden'), B, FELE, 'Eb4:1 D4:.5 C4:.5 Bb3:.5 Ab3:.5 G3:2', 44); so = O(2, 'sovjet') - .1; bank(so, 1.2); flate(so, 2.2, 'c', 34)
brum(S[3] - .4, S[4] - .2, 100, .003); [klikk(S[3] - .35 + i * .1, .012, 0) for i in range(2)]; bank(O(3, 'nei'), 1.1); n(O(3, 'nei'), 1.2, HORN, 'C3 G3', 40); papir(O(3, 'kvelden') + .8, .016); flate(O(3, 'kvelden'), 5, 'Ab', 28); ts = O(3, 'tsjernobyl'); F.dunk(ts, .10, 60, 30, 2.4); stov(ts + .1, 38); [papir(O(3, 'over') + .35 + i * .85, .03, .4) for i in range(2)]; flate(O(3, 'over'), 4, 'c', 28)
# 4 natta
F.sus(3800, 5200, .0022, *v((E[3], 0), (S[4], 1), (E[4] + .3, 1), (S[5] + .4, 0)), bob=9); gang(S[4] - .4, S[5] - .5, 'c Ab f G', 32, PI); lapp(O(4, 'ukraina') - .2, -.4); svisj(O(4, 'i', 1), 1.6, .012); bank(O(4, 'sovjet') - .1, .8)
# 5-8 reaktoren: ostinatet blir tettere
brum(S[5] - .3, O(9, 'sprenges'), 50, .006); a = O(5, 'atomer') - .5 + .57; F.dunk(a, .08, 120, 40, 1.2); tell(a, S[6], (9, 7)); driv(S[5], S[6] - .1, 'C3', B, 34); F.sus(900, 5200, .006, *v((O(5, 'damp') - .3, 0), (O(5, 'damp') + .4, 1), (O(6, 'går'), .8), (O(6, 'går') + 2.5, 0))); [n(O(5, 'strøm') - .3 + i * .07, 1, KLOKKE, x, 34) for i, x in enumerate(('C5', 'Eb5', 'G5'))]; mel(O(5, 'hele'), B, CEL, 'C3:1 Eb3:1 D3:2', 38)
driv(S[6], S[7], 'C3', B / 2, 36); flate(S[6], 4, 'f', 26); klikk(O(6, 'går') - .15, .05, .5); [F.legg(O(6, 'ett') + i * .25, F.slag(.02, 2000, 6000, 150), .014, .4) for i in range(10)]
[klikk(O(7, 'slår') + .25 + i * .33, .045, .4) for i in range(4)]; svisj(O(7, 'trekker'), 2.2, .012, 150, 900); driv(S[7], S[8], 'C3', B / 4, 34); [n(S[7] + i * B * 2, B * 2.1, TREM, x, 28 + 3 * i) for i, x in enumerate(('C3 G3', 'C3 Ab3', 'Db3 Ab3', 'Db3 Ab3', 'D3 B3'))]; tell(O(7, 'stiger'), S[8], (10, 24))
pr = O(8, 'prøver'); bank(pr + .1, 1.3); alarm(pr + .4, 440, .014); svisj(O(8, 'går'), 1.6, .012, 150, 900); driv(S[8], O(9, '0123'), 'C3', B / 4, 38); fo = O(8, 'først') - .1; tell(S[8], S[9] + 1.5, (18, 60), .010); [n(fo + i * .5, .6, TREM, x, 34 + 4 * i) for i, x in enumerate(('C4 Eb4', 'D4 F4', 'Eb4 Gb4', 'F4 Ab4', 'Gb4 A4', 'Ab4 B4'))]; F.sus(60, 420, .02, *v((fo, 0), (S[9], .8), (O(9, 'sprenges'), 1), (O(9, 'sprenges') + .5, 0)), bob=12)
# 9 eksplosjonen: så er musikken borte
x = O(9, 'sprenges') - .05; F.dunk(x, .55, 70, 24, 3.6); F.legg(x, F.slag(2.6, 60, 1700, 2.4), .13); F.legg(x + .05, F.slag(.4, 900, 5000, 12), .04); [F.legg(x + .8 + r.uniform(0, 2.6), F.slag(.2, 200, 1800, 22), .02, r.uniform(-.5, .5)) for _ in range(13)]; F.sus(70, 700, .022, *v((x, 0), (x + .6, 1), (S[10] + 3, .6), (O(10, 'se', 1) - .2, .3), (O(10, 'se', 1) + .7, 0)), bob=5); stov(x + 3.1, 44); n(x + 3.1, 5, SLO, 'C3 G3', 24)
stov(O(10, 'stiger') + .6, 40, STOV2); tell(O(10, 'cellene') - 1, O(10, 'se', 1), (16, 16)); [n(O(10, 'se', 1), 5, SLO, 'C4 G4', 20)]; tell(O(10, 'lukte'), S[11], (5, 14))
# 11 de som gikk inn
F.sus(70, 700, .018, *v((S[11] - .7, 0), (S[11], 1), (O(11, 'tjueåtte') - .3, 0)), bob=5); steg(S[11] - .4, O(11, 'tjueåtte') - .5, .36, .013); tell(S[11], O(11, 'tjueåtte'), (12, 22)); flate(S[11] - .2, 4.2, 'c', 28); k = O(11, 'tjueåtte') - .35; flate(k, 5, 'Ab', 24); mel(k + .3, B * 1.3, CEL, 'C4:1 Bb3:1 Ab3:1 G3:3', 44); [F.legg(k + i * .045, F.slag(.05, 700, 2600, 60), .006, -.4 + .8 * (i % 7) / 6) for i in range(28)]
# 12-13 Pripjat: bare piano
mel(S[12] - .3, B * 1.15, PI, PIPJ, 42); steg(S[12] - .5, O(13, 'aldri'), .31, .010); [F.legg(O(12, 'ta') - .2 + i * .6, filt(F.slag(.35, 500, 1700, 3)[:, None], 500, 1700)[:, 0], .008, .1) for i in range(4)]; brum(S[12], O(13, 'aldri'), 62, .005); y = O(13, 'aldri') - .4; F.sus(70, 420, .020, *v((y, 0), (y + .8, 1), (y + 2.6, .3), (y + 3.4, 0)), bob=9); vind(y + 1, S[14] + .4, .014); mel(y + 1.4, B * 1.4, PI, 'G4:1.5 Eb4:.5 D4:1 C4:3', 36); tell(y + 2, S[14] - .3, (5, 5))
# 14 trappa
driv(S[14], O(14, 'men') - .1, 'C3', B, 34); flate(S[14], 3.4, 'f', 26); [lapp(O(14, 'dårlige') - .2 + i, -.3 + .3 * i) for i in range(2)]; sk = O(14, 'stoppet'); bank(sk + .5, 1.2); papir(sk + .1, .02); flate(O(14, 'nyheter'), 3, 'c', 28); y = O(14, 'skyen') - .3; svisj(y, 2.4, .022, 200, 1800); stov(y, 46); tell(y, S[15], (12, 24)); flate(y, 3.4, 'Ab', 32)
# 15-16 vind og regn
vind(S[15] - .5, O(16, 'regner'), .013); gang(S[15] - .2, S[16] - .2, 'c Ab', 36); mel(S[15], B, FELE, 'G4:1 Eb4:.5 D4:.5 C4:1 Eb4:1 D4:2', 46); regn(O(15, 'regne') - .9, S[16] + .1, .012); regn(O(16, 'regner') - .4, S[17] - .4, .015); gang(S[16], S[17] - .4, 'Ab Eb f c', 34); stov(O(16, 'vaskes'), 44); tell(O(16, 'vaskes'), S[17], (8, 18)); [bank(O(16, w) - .05, .5) for w in ('valdres', 'jotunheimen', 'trøndelag')]; mel(O(16, 'derfor'), B, HORN, 'Eb4:1 D4:.5 C4:1.5 Bb3:1 Ab3:2', 38)
# 17-18 stua og fjellet
brum(S[17] - .3, O(17, 'oppe') - .3, 100, .0025); regn(S[17] - .3, O(17, 'oppe') - .2, .005); [n(S[17] + .2 + i * B * 2, B * 2, PIZZ, x, 34) for i, x in enumerate(('Eb3 Bb3', 'Ab3 C4', 'Bb3 D4', 'Eb3 G3'))]; tell(S[17], O(17, 'oppe') - .3, (2, 3), .008); lapp(O(17, 'målt') - .3, .4)
f = O(17, 'oppe') - .3; vind(f, S[19] - .3, .010); mel(f + .2, B * 1.1, FELE, FJELL, 46); [flate(f + i * B * 4.4, B * 4.5, a, 24) for i, a in enumerate(('c', 'f', 'Ab'))]; [F.legg(f + 1.2 + i * .9 + r.uniform(0, .3), F.slag(.09, 500, 2200, 34), .012, r.uniform(-.3, .3)) for i in range(9)]; stov(O(18, 'lav', 1) - .2, 44); tell(S[18], S[19], (5, 20)); gang(O(18, 'uten'), S[19] - .3, 'Ab G', 32)
# 19 målingen
driv(S[19], O(19, '40') - .3, 'C3', B, 34); lapp(O(19, 'grensen') - .1, -.4); [F.legg(O(19, '600') - .5 + i * .11, F.slag(.04, 900, 3500, 70), .02, -.4) for i in range(6)]; q = O(19, '40') - .2; tell(q, q + 1.25, (40, 140), .010); [n(q + i * .16, .4, TREM, x, 30 + 2 * i) for i, x in enumerate(('C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'B4'))]; bank(q + 1.2, 1.5); flate(q + 1.15, 2.2, 'c', 34)
# 20 sørsamene
vind(S[20] - .4, S[21] - .2, .009); mel(S[20] - .2, B * 1.1, HORN, FJELL, 40); gang(S[20], O(20, 'nå') - .2, 'c f', 34); ka = O(20, 'kastes') - .8; [bank(ka + .3 + i * .16, .55) for i in range(6)]; flate(ka, 2, 'f', 30); g_ = O(20, 'reindriften') - .2; mel(g_, B * 1.2, FELE, 'G4:.5 Eb4:.5 D4:.5 C4:2', 40); [F.legg(g_ + .13 * i, F.slag(.3, 1500, 5000, 9), .005, -.3 + .05 * i) for i in range(14)]
# 21-22 grensen
gang(S[21] - .3, O(21, 'flytter') - .2, 'Ab', 34); fl, s6 = O(21, 'flytter') - .2, O(21, '6000'); [F.legg(t, F.slag(.05, 400, 2400, 60), .02, .1) for t in np.arange(fl, s6, .11)]; [n(fl + i * (s6 - fl) / 8, .3, PIZZ, [48 + [0, 2, 3, 5, 7, 8, 11, 12][i]], 42) for i in range(8)]; bank(s6 + .1, 1.4); [n(S[22] + i * B * 2, B * 2, PIZZ, x, 34) for i, x in enumerate(('Eb3 Bb3', 'Ab3 C4'))]; [F.legg(t, F.slag(.05, 2500, 8000, 60), .006, r.uniform(-.4, .4)) for t in np.arange(S[22] + .2, O(22, 'men') - .3, .43)]; [lapp(O(22, 'men') - .1 + x, p) for x, p in ((0, -.5), (.5, -.1), (.8, .2), (1.1, .5))]; flate(O(22, 'men') - .1, 3.6, 'G', 30); [n(O(22, 'hvem') + i * .4, .5, CEL, x, 42) for i, x in enumerate(('D4', 'F4', 'B3'))]
# 23-24 rent fôr, og grinda
gang(S[23] - .3, S[24] - .5, 'c Ab Eb Bb', 36); mel(S[23], B, FELE, 'Eb4:1 F4:.5 G4:1.5 F4:.5 Eb4:.5 C4:2 D4:1 Eb4:1 F4:2', 42); tell(S[23], S[24], (12, 1)); [F.legg(S[23] + .6 + i * .87, F.slag(.22, 1200, 5000, 14), .014, -.3) for i in range(9)]
gr = O(24, 'forsvinner') - .5; papir(gr + .1, .03); klikk(gr + .1, .04, .5); gang(gr, S[25] - .6, 'Eb Ab Bb', 40); mel(gr + .1, B, FI, HJEM, 48); mel(gr + .1, B, FELE, HJEM, 44); [F.legg(t, F.slag(.05, 350, 1500, 60), .014, r.uniform(-.2, .5)) for t in np.arange(gr + .5, S[25], .17)]
# 25 stasjonene
st = O(25, 'stasjoner') - .4; F.sus(300, 1400, .007, *v((S[25] - .6, 0), (S[25], 1), (O(25, 'og'), .6), (O(25, 'og') + 1, 0)), bob=.5); [n(st + i * .1, 1.2, KLOKKE, [72 + [0, 3, 7, 10, 12, 15][i % 6]], 24) for i in range(12)]; gang(S[25] - .2, S[26] - .5, 'Eb Ab f G', 36); tell(S[25], O(25, 'og'), (2, 2)); y = O(25, 'varsle') - .3; svisj(y, 1.3, .014); [n(y + 1.2 + i * .06, 1.3, KLOKKE, x, 32) for i, x in enumerate(('G5', 'Bb5', 'Eb6'))]
# 26 grensa: STØV en siste gang, uten grunntone
b = S[26] - .4; vind(b, SL - .4, .013); steg(b, O(26, 'det') + .3, .37, .009); flate(b, 3, 'c', 30); stov(O(26, 'skyen'), 46); ny = O(26, 'nyheten') - .1; bank(ny, 1.4); n(ny, 5.5, SLO, 'Ab2 Eb3 C4', 32); mel(E[26] + .5, B * 1.25, KLOKKE, 'G5:.5 Eb5:.5 D5:.5 C5:2.5', 44); mel(E[26] + .5, B * 1.25, PI, 'G4:.5 Eb4:.5 D4:.5 C4:2.5', 36); tell(b, SL - 1, (14, 1))
F.fx *= 1.9
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - 1, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st_, env, sys.argv[3], [('alarmen', 0, S[4]), ('natta', S[4], S[9]), ('smellet', S[9], S[11]), ('byen', S[11], S[15]), ('regnet', S[15], S[18]), ('reinen', S[18], S[23]), ('etterpå', S[23], SL)])
