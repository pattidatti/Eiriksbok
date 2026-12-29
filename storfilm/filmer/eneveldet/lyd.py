"""Musikk og effekter til Eneveldet. En stolt, litt for høytidelig hoffmarsj i d-moll for kongen, og en liten NEI-figur på tre toner for dem som kan si nei.
NEI-figuren blir borte når plakatene faller. Den kommer tilbake til slutt, i dur, når ungdommene løfter dem igjen. Hendelsene følger ordene i data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 17); mel, r = F.mel, F.r; B = 60 / 112
n = lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
KM = 'D4:1 F4:.5 G4:.5 A4:1.5 G4:.5 F4:.5 E4:.5 F4:1 D4:2'; KM2 = 'A4:1 Bb4:.5 A4:.5 G4:1 F4:1 E4:.5 F4:.5 G4:1 A4:2'; DM = 'D4:1 F#4:.5 G4:.5 A4:1.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:2'; BY = 'G4:.5 A4:.5 B4:1 D5:.5 B4:.5 A4:1 G4:.5 A4:.5 B4:.5 A4:.5 G4:2'
A = {'d': ('A3 D4 F4', 'D2'), 'g': ('Bb3 D4 G4', 'G2'), 'A': ('A3 C#4 E4', 'A2'), 'F': ('A3 C4 F4', 'F2'), 'C': ('G3 C4 E4', 'C3'), 'Bb': ('Bb3 D4 F4', 'Bb2'), 'D': ('A3 D4 F#4', 'D2'), 'G': ('B3 D4 G4', 'G2'), 'e': ('B3 E4 G4', 'E2')}
def puls(t, til, aks, v=38, tromme=1, flate=24):
    aks = aks.split(); k = 0
    while t < til - .1:
        a, b = A[aks[(k // 8) % len(aks)]]; q = k % 8; tr = T(a)
        if q in (0, 3, 4): n(t, B * .55, PIZZ, b, v + (6 if q == 0 else 0))
        if q in (2, 6): n(t, B * .35, PIZZ, a, v - 8)
        n(t, B * .4, HARPE, tr[[0, 2, 1, 2][k % 4]] + 12, v - 11)
        if flate and q == 0: n(t, B * 4.1, SLO, a, flate); n(t, B * 4, BAS, b, flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .03, 90, 46, .3)
            if q in (2, 5, 6): F.legg(t, F.slag(.07, 900, 5200, 42), .009)
        t += B / 2; k += 1
def marsj(t, til, g=1.0):
    k = 0
    while t < til: F.legg(t, F.slag(.09, 700, 5000, 34), (.026 if k % 4 == 0 else .013) * g, .15); (k % 4 == 0) and F.dunk(t, .05 * g, 88, 46, .35); t += B / 2; k += 1
def plopp(t, h=460, g=.022, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.8, g=.018): x = F.slag(d_, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def treff(t, ak, v=54): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t, v=32, tn='A5 D6 F6'): [n(t + i * .06, 1.0, KLOKKE, x, v) for i, x in enumerate(tn.split())]
def opp(t, dt=.07, v=36, tn='D4 F4 A4 D5 F5 A5'): [n(t + i * dt, .4, HARPE, x, v + i) for i, x in enumerate(tn.split())]
def ned(t, v=42): [n(t + i * .16, .3, CEL, x, v) for i, x in enumerate('F3 E3 Eb3 D3'.split())]
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def steg(t, k=5, dt=.17, p=0): [F.legg(t + i * dt, F.slag(.05, 250, 1300, 60), .014, p) for i in range(k)]
def penger(t, k=6, dt=.17): [F.legg(t + i * dt, F.slag(.09, 3200, 9000, 38), .014, r.uniform(-.4, .4)) for i in range(k)]
def nei(t, v=50, dur=0): [n(t + i * .19, .3 if i < 2 else .8, HORN, x, v) for i, x in enumerate(('A3 A3 F#4' if dur else 'A3 A3 F3').split())]; bank(t, .5)
ku = lambda t: F.legg(t, np.sin(2 * np.pi * np.cumsum(np.interp(np.arange(int(1.1 * SR)) / SR, [0, .3, 1.1], [105, 150, 118])) / SR) * np.sin(np.pi * np.linspace(0, 1, int(1.1 * SR))) * (1 + .5 * np.sin(np.arange(int(1.1 * SR)) / SR * 190)), .014, -.2)
# 0-1 porten
F.sus(200, 900, .008, (0, 0), (.6, 1), (O(0, 'smeller'), 1), (O(0, 'smeller') + .3, .15), (E(1), 0), (SL, 0), bob=2); F.klokke(.5, .03, -.4); F.klokke(2.0, .02, .4); puls(.4, O(0, 'smeller'), 'd g', 38); mel(.5, B, FI, KM, 46); steg(.4, 16, .24, -.3); s = O(0, 'smeller') + .1; bank(s, 3); F.dunk(s, .16, 80, 34, 1.6); treff(s, 'A', 62); svisj(s + .1, .9, .024); steg(s + .4, 6, .14); b = O(0, 'ingen'); [F.legg(b + x, F.slag(.2, 2500, 9000, 18), .022, p) for x, p in ((.1, -.3), (.16, .3))]; n(b, 2.0, TREM, 'D3 A3', 34)
k = O(1, 'kongen') - .2; F.stonn(k, 60, 1.4, .035); puls(k, O(1, 'uten') - .2, 'd Bb F A', 42, 1, 30); mel(O(1, 'mer') - .1, B, HORN, 'D4:1 F4:.5 G4:.5 A4:2', 56); steg(O(1, 'uten') - .7, 4, .1, .5); q = O(1, 'eneste'); plopp(q, 300, .04, .4); blinke(q + .15, 34); [n(O(1, 'hvordan') + i * B / 2, .2, PIZZ, x, 44) for i, x in enumerate('D3 F3 A3 G#3 A3'.split())]; plopp(O(1, 'hvordan') - .1, 520, .024)
# 2-6 slottet
puls(S(2) - .7, S(3) - .3, 'd F g A', 40); mel(S(2) - .3, B, FELE, KM, 48); blinke(S(2) + .4); bank(O(2, 'danmark'), .8); bank(O(2, 'norge'), .8); treff(O(2, 'norge'), 'F', 48); i_ = O(2, 'ikke') - .1; [n(i_ + j * .06, .2, KLOKKE, x, 34) for j, x in enumerate('D5 F5 A5 D6 F6'.split())]; n(i_, 1.6, TREM, 'E4 Bb4', 28)
puls(S(3), S(4) - .3, 'g C F A', 40); steg(O(3, 'valgt') - .5, 7, .15, .4); mel(S(3) + .3, B, HORN, KM2, 42); ned(O(3, 'gratis') - .3); puls(S(4), S(5) - .3, 'd g A d', 40); papir(O(4, 'kontrakt') - .4, .05); svisj(O(4, 'kontrakt') - .4, .9, .024); [F.legg(O(4, 'håndfestning') + .2 + j * .07, F.slag(.05, 2500, 8000, 50), .009) for j in range(11)]; [plopp(O(4, 'ikke') - .1 + j * .2, 300 - 12 * j, .022) for j in range(6)]; bank(O(4, 'ikke') + .65, 1); papir(O(4, 'ikke') + 1.1, .05)
fg = O(5, 'fengsel') + .1; n(S(5), 1.7, TREM, 'D3 G#3', 32); bank(fg, 2.2); F.legg(fg, F.slag(.5, 900, 6000, 9), .035); nei(O(5, 'uten') - .1, 56); svisj(O(5, 'uten') + .1, .5); puls(O(5, 'vil'), S(6) - .2, 'F g', 40); plopp(O(5, 'skatt') - .2, 420); nei(O(5, 'må') - .2, 50); blinke(O(5, 'si') - .1, 38, 'A5 C6 F6'); puls(S(6), E(6) + 1.2, 'd F', 40, 1, 22); penger(S(6) + .3, 12); mel(O(6, 'adelen') - .1, B, FELE, 'A4:.5 C5:.5 F5:1 E5:.5 F5:1.5', 50); plopp(O(6, 'adelen') - .2, 560, .026)
# 7 kassa
a, b = O(7, '35') - .1, O(7, 'slutt'); svisj(E(6) + .3, 1.6, .02); n(S(7), 1.6, SLO, 'D3 A3 D4', 30); marsj(a, b, 1.5); mel(a, B, HORN, 'D4:1 C4:1 Bb3:1 A3:1 G3:1 F3:1 E3:1', 50); n(a, b - a, TREM, 'D3 F3', 30); [(bank(a + .35 + j * (b - a - .2) / 7, 1.8), F.stonn(a + .3 + j * (b - a - .2) / 7, 55, .8, .03), penger(a + .4 + j * (b - a - .2) / 7, 5, .06)) for j in range(7)]; tm = O(7, 'kassa'); svisj(tm - .3, .7, .03); bank(tm + .4, 1.6); ned(tm + .1, 48); [F.legg(tm + .5 + j * .07, F.slag(.03, 1500, 5000, 60), .005) for j in range(18)]
# 8-11 møtet
[F.klokke(S(8) - .1 + j * .32, .02) for j in range(3)]; puls(S(8), S(9) - .2, 'F C g A', 42); mel(S(8) + .3, B, FI, KM2, 46); bank(O(8, 'møte') + .1, 1.4); [steg(O(8, w) - .3, 5, .13, p) for w, p in (('adelen', -.6), ('prestene', 0), ('borgerne', .6))]; [plopp(O(8, w) - .1, h) for w, h in (('adelen', 500), ('prestene', 400), ('borgerne', 330))]
puls(S(9), S(10) - .2, 'd g', 38, 1, 20); [papir(O(9, 'skatt') - .1 + j * .1, .022) for j in range(6)]; [papir(O(9, 'nye') + j * .13, .022) for j in range(6)]; [svisj(O(9, 'adelen') + .2 + j * .25, .4, .024) for j in range(2)]; mel(O(9, 'adelen'), B, FELE, 'A4:.5 C5:.5 F5:1', 48)
f = O(10, 'arve') - .3; n(S(10), f - S(10), TREM, 'A3 C4', 28); [n(S(10) + .2 + j * B / 2, .15, PIZZ, x, 40) for j, x in enumerate('F3 A3 C4 A3 Bb3 D4 C4 E4 C4 E4'.split())]; svisj(f, .6, .03); papir(f, .05); puls(f + .1, S(11) - .2, 'F Bb C F', 46, 1, 34); mel(f + .1, B, HORN, 'F4:1 A4:.5 Bb4:.5 C5:2', 58); treff(f + .1, 'F', 62); opp(f + .2, .06, 42, 'F4 A4 C5 F5 A5 C6'); [F.legg(x, F.slag(.04, 900, 4500, 60), .014, r.uniform(-.6, .6)) for x in r.uniform(f + .2, f + 1.6, 26)]
svisj(S(11) - .1, .7); puls(S(11), O(11, 'arves') - .2, 'd A', 38, 1, 22); mel(O(11, 'adelen') - .1, B, CEL, 'D3:1 F3:1 A3:1 G3:1 F3:1 E3:1', 48); ku_ = O(11, 'arves'); F.legg(ku_, F.slag(.08, 3000, 9500, 40), .06); F.legg(ku_ + .09, F.slag(.08, 3000, 9500, 40), .05); svisj(ku_ + .1, .5); bank(ku_ + .7, 1.2); treff(ku_ + .7, 'F', 56); bank(O(11, 'mister') + .3, 2)
# 12 dagene
p = O(12, 'nøler') - .1; q = O(12, 'stenger') - .4; [n(x, .15, PIZZ, 'D3' if j % 2 else 'A3', 42) for j, x in enumerate(np.arange(p, q, B / 2))]; [papir(p + (q - p) * j / 4, .04) for j in (1, 2, 3)]; steg(p, 9, .3); s = O(12, 'stenger') - .1; [bank(s + .1 + j * .16, 2) for j in range(4)]; treff(s + .1, 'A', 60); m = O(12, 'soldatene') - .4; marsj(m, O(12, 'gir'), 1.6); steg(m, 14, .13, .3); n(m, O(12, 'gir') - m, TREM, 'D3 A3 D4', 36); mel(O(12, 'presset') - .2, B * .8, HORN, 'D4:1 Eb4:1 E4:1 F4:1', 52); g = O(12, 'gir'); treff(g, 'd', 50); mel(g + .1, B, CEL, 'A3:1 G3:1 F3:1 D3:2', 48)
# 13-14 hyllingen, og plakatene som faller
h = O(13, 'hyllet') - .3; svisj(S(13) + .2, 2, .02); puls(S(13), O(13, 'kontrakten') - .2, 'D G A D', 46, 1, 36); mel(S(13) + .3, B, HORN, DM, 58); mel(h, B, FI, DM, 50); F.sus(400, 2600, .016, (0, 0), (h - .2, 0), (h + .4, 1), (O(13, 'videre'), .6), (O(13, 'kontrakten'), 0), (SL, 0), bob=6); [F.klokke(h + j * .7, .028, .3 * (-1) ** j) for j in range(4)]; blinke(O(13, 'videre') + .2, 38, 'A5 D6 F#6'); papir(O(13, 'kontrakten'), .08); F.legg(O(13, 'kontrakten'), F.slag(.4, 1500, 7000, 9), .04); n(O(13, 'kontrakten'), 3.2, SLO, 'G3 Bb3 D4', 30); nei(O(13, 'riksrådet') - .1, 46); ned(O(13, 'slutter'), 50)
n(S(14), 3.2, SLO, 'D3 A3 D4', 28); x = O(14, 'nei') - .15; [(nei(x + j * .4, 44 - 9 * j) if j < 2 else None, bank(x + .5 + j * .32, 1.2), F.legg(x + .5 + j * .32, F.slag(.15, 500, 3000, 22), .03)) for j in range(4)]; mel(E(14) + .3, B * 1.3, CEL, 'A3:1 F3:1 D3:3', 44)
# 15-17 eneveldet og loven
e = O(15, 'enevelde') - .2; bank(e + .1, 2); treff(e + .1, 'd', 62); puls(e, S(16) - .2, 'd Bb g A', 44, 1, 32); mel(e + .2, B, HORN, KM, 56); [F.legg(O(15, 'bestemmer') - .1 + j * .63, F.slag(.09, 300, 1800, 30), .03) for j in range(4)]; n(O(15, 'svarer'), 2.8, KOR, 'D4 F4 A4', 40); blinke(O(15, 'gud') - .1, 36)
puls(S(16), O(16, 'over') - .3, 'F C d A', 40); mel(S(16) + .2, B, FI, KM2, 46); bank(O(16, 'kongeloven') - .3, 1); blinke(O(16, 'kongeloven') - .2, 34); [bank(O(16, 'over') - .2 + j * .2, 1.1) for j in range(4)]; opp(O(16, 'over') - .2, .13, 42); n(O(16, 'over'), 3.4, SLO, 'D4 F4 A4', 32); n(O(16, 'over'), 3.4, KOR, 'D4 A4', 30)
x = O(17, 'hemmelig') - .5; [n(S(17) + j * B / 2, .14, PIZZ, y, 42) for j, y in enumerate('D3 F3 E3 G#3 A3 F3 D3'.split())]; svisj(x, .5); bank(x + .45, 2.2); bank(x + .62, 1.4); papir(x + .6, .04); puls(O(17, 'fem') - .3, O(17, 'trykt') - .2, 'd g', 36, 0, 20); [F.legg(y, F.slag(.03, 1500, 6000, 90), .014) for y in np.linspace(O(17, 'fem') - .2, O(17, 'trykt'), 34)]; plopp(O(17, 'lest') - .1, 440); y = O(17, 'trykt') - .1; [(bank(y + j * .63, .9), papir(y + .1 + j * .3, .024)) for j in range(6)]; puls(y, E(17) + 1.2, 'F C', 40); mel(y, B, FELE, 'F4:.5 A4:.5 C5:1 Bb4:.5 A4:.5 G4:1', 48)
# overfarten til Norge
o = E(17) + 1.0; F.sus(180, 1300, .02, (0, 0), (o, 0), (o + 1.2, 1), (S(18) + .6, .6), (S(18) + 2, 0), (SL, 0), bob=.5); [F.maake(o + z, q) for z, q in ((.8, -.3), (2.2, .4))]; mel(o + .4, B * 1.1, FELE, 'D4:.5 G4:.5 A4:.5 B4:1 A4:.5 G4:1 D4:1.5', 46); n(o + .3, 4, SLO, 'G3 B3 D4', 26)
# 18-22 bygda
puls(S(18) + .2, O(18, 'flytter') - .4, 'G C', 38, 0, 22); mel(S(18) + .2, B, FELE, BY, 46); ku(S(18) + 1.2); u = O(18, 'flytter') - .3; bank(u + .3, 2); treff(u + .3, 'd', 54); v = O(18, 'ikke'); plopp(v, 260, .04); svisj(v, .7, .03); [n(v + j * .07, .2, HARPE, 60 + 2 * j, 40) for j in range(10)]; puls(O(18, 'staten') - .2, S(19) - .2, 'g A', 40, 1, 26); [bank(O(18, 'staten') - .1 + j * .3, .5 + .2 * j) for j in range(5)]
puls(S(19), S(20) - .3, 'F Bb C F g', 38, 1, 22); bank(S(19) + .4, 1.2); mel(O(19, 'lensherrer') - .1, B, HORN, 'F3:1 A3:.5 Bb3:.5 C4:1 A3:1 F3:2', 46); [F.legg(O(19, 'langt') - .3 + j * .08, F.slag(.03, 1500, 6000, 90), .012) for j in range(17)]; [plopp(O(19, 'styrte', 1) - .1 + j * .17, 380 + 40 * j, .026, -.5 + .16 * j) for j in range(7)]
y = O(20, 'byttet'); svisj(y, .7, .026); [papir(y + j * .1, .02) for j in range(7)]; puls(S(20), S(21) - .3, 'd F g A', 42, 1, 28); mel(y + .2, B, HORN, KM, 48); bank(O(20, 'lønn') + .3, 1.4); penger(O(20, 'lønn') + .3, 5, .06); steg(O(20, 'fogdene') - .4, 9, .16, -.3); penger(O(20, 'krever') + .3, 5, .22)
puls(S(21), O(21, 'kongen') - .2, 'G', 36, 0, 20); plopp(O(21, 'noe') - .1, 520, .02); n(O(21, 'kongen') - .2, 2.6, TREM, 'D4 A4', 30); F.stonn(O(21, 'kongen') - .2, 70, 1, .025); w = O(21, 'adelsmann') + .1; bank(w, 1.6); svisj(w, .9, .034); [n(w + j * .06, .2, HARPE, 82 - 3 * j, 40) for j in range(14)]; z = O(21, 'flinkeste') - .4; puls(z, E(22) + 1.2, 'G D C G', 44, 1, 32); mel(z, B, FI, BY + ' ' + BY, 50); blinke(z + .5, 42, 'B5 D6 G6'); [(plopp(O(22, 'viktige') - .3 + j * .28, 440 + 80 * j, .026), papir(O(22, 'viktige') - .1 + j * .15, .024)) for j in range(3)]; steg(S(22), 8, .14, .4)
# 23 makten kommer nedenfra
svisj(E(22) + 1, 2, .018); n(S(23) - .6, 6.6, SLO, 'D3 A3 D4', 28); n(S(23), 6, KOR, 'D4 F4', 26); [F.legg(y, F.slag(.03, 1500, 6000, 90), .014) for y in np.linspace(S(23) + 1.9, O(23, 'år') + .7, 26)]; mel(O(23, 'begynner') - .1, B, PIZZ, 'D4:.5 E4:.5 F#4:.5 A4:.5 G4:.5 F#4:.5 A4:1', 46); [plopp(O(23, 'nytt') - .2 + j * .13, 380 + 60 * j, .024, -.5 + .2 * j) for j in range(6)]; f = O(23, 'folket') - .4; opp(f, .07, 46, 'D4 F#4 A4 D5 F#5 A5 D6'); treff(f + .1, 'D', 62); puls(f, S(24) - .1, 'D', 44, 1, 34); n(f, 2.6, KOR, 'D4 F#4 A4', 42)
# 24-26 Eidsvoll
puls(S(24), S(25) - .2, 'D G A D G', 44, 1, 30); mel(S(24) + .3, B, HORN, DM, 52); steg(S(24) + .4, 10, .15); svisj(O(24, 'skriver') - .2, .6); papir(O(24, 'skriver') - .1, .05); [F.legg(O(24, 'skriver') + .2 + j * .09, F.slag(.05, 2500, 8000, 50), .008) for j in range(24)]; q = O(24, 'deles') - .2; [n(q + j * .15, .6, KLOKKE, x, 38) for j, x in enumerate('D6 F#6 A6'.split())]; papir(q, .05); mel(q, B, FI, DM, 48); steg(O(24, 'kongen') - .3, 7, .13, -.4); bank(O(24, 'følge') - .1, 1)
puls(S(25), O(25, 'egne') - .3, 'e A', 38, 1, 20); [plopp(O(25, w) - .15, h, .028, p) for w, h, p in (('prester', 380, -.5), ('dommere', 450, -.2), ('amtmenn', 540, .4))]; [bank(O(25, w), .8) for w in ('prester', 'dommere', 'amtmenn')]; e = O(25, 'egne') - .3; [plopp(e + j * .1, 620 + 40 * j, .024) for j in range(4)]; treff(e, 'D', 54); mel(e, B, HORN, 'D4:1 F4:.5 G4:.5 A4:1.5', 46)
[bank(S(26) - .1 + j * .4, 1.4) for j in range(3)]; puls(S(26), O(26, 'menn') - .2, 'd A', 42, 1, 28); mel(S(26) + .1, B, HORN, KM, 52); steg(O(26, 'menn') - .1, 6, .15); x = O(26, 'dele') - .3; [n(x + j * .13, .6, KLOKKE, y, 40) for j, y in enumerate('D6 F#6 A6'.split())]; svisj(x, .7, .03); bank(x + .65, 1.6); puls(x, S(27) - .2, 'D G', 44, 1, 32); mel(x + .1, B, FI, 'D4:.5 F#4:.5 A4:1 B4:.5 A4:.5 F#4:1', 52)
# 27 plakatene løftes igjen
n(S(27) - .3, 4, SLO, 'D3 A3 D4', 28); mel(S(27), B * 1.3, CEL, 'A3:1 F3:1 D3:2', 42); [plopp(O(27, 'ingen') - .1 + j * .12, 240, .02, -.5 + .3 * j) for j in range(4)]; v = O(27, 'hvem') - .5; steg(v, 9, .14); puls(v + .4, SL - 1.6, 'D G A D', 46, 1, 36); l = O(27, 'nei', 1) - .2; [nei(l + j * B * 2, 58 - 4 * j, 1) for j in range(3)]; mel(l, B, FI, DM, 56); mel(l, B, HARPE, DM, 44); n(SL - 2.4, 2.2, SLO, 'D3 A3 D4 F#4', 40); blinke(SL - 2.3, 40, 'A5 D6 F#6')
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st_, env, sys.argv[3], [('porten', 0, S(2)), ('slottet', S(2), S(7)), ('møtet', S(7), S(13)), ('plassen', S(13), S(18)), ('bygda', S(18), S(23)), ('eidsvoll', S(23), SL)])
