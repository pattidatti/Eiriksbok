"""Musikk og effekter til Folkemordet i Rwanda. Rolig, 76 slag i minuttet. En liten melodi på fem toner for de to naboene (harpe og klokkespill, som en myk tommelpiano-figur, G-dur).
Når pennen skriver, blir den kald (cello, e-moll). Under de hundre dagene er det nesten ingen musikk. Den samme melodien kommer tilbake til slutt, men mangler siste tone. Ingen trommer under drapene."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 23); n, mel, r, B = F.n, F.mel, F.r, 60 / 76
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
NAB = 'G4:.5 B4:.5 D5:1 E5:.5 D5:.5 B4:1 A4:.5 G4:.5 A4:1 G4:2'; SVAR = 'D5:.5 E5:.5 G5:1 E5:.5 D5:.5 B4:1 A4:.5 B4:.5 G4:2.5'; MOLL = 'E3:1 G3:1 B3:1.5 A3:.5 G3:1 F#3:1 E3:2.5'; APEN = 'G4:.5 B4:.5 D5:1 E5:.5 D5:.5 B4:1 A4:.5 G4:.5 A4:3'
A = {'G': ('G3 B3 D4', 'G2'), 'C': ('G3 C4 E4', 'C3'), 'D': ('F#3 A3 D4', 'D3'), 'e': ('G3 B3 E4', 'E2'), 'a': ('A3 C4 E4', 'A2'), 'b': ('F#3 B3 D4', 'B2')}
def teppe(t, til, aks, v=28, kor=0):
    L = max(.5, (til - t) / len(aks)); [(n(t + i * L, L * 1.08, SLO, A[a][0], v), n(t + i * L, L * 1.08, BAS, A[a][1], v - 2), kor and n(t + i * L, L * 1.08, KOR, A[a][0], kor)) for i, a in enumerate(aks)]
def vugge(t, til, aks, v=34):  # myk figur i 8-deler, som en tommelpiano
    k = 0
    while t < til - .2:
        ak = T(A[aks[(k // 8) % len(aks)]][0]); n(t, B * .9, HARPE, [ak[[0, 2, 1, 2, 0, 1, 2, 1][k % 8]] + 12], v + (5 if k % 4 == 0 else 0)); t += B / 2; k += 1
def penn(t, d_=.8, g=.010): [F.legg(t + i * .07, F.slag(.05, 2500, 8000, 50), g) for i in range(int(d_ / .07))]
def papir(t, g=.028, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def vaatt(t, g=.018): x = F.slag(.95, 250, 1500, 1.2); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), g); F.klukk(t + .1, t + .9, 5)
def tomt(t, k=8, dt=.16): [F.legg(t + i * dt, F.slag(.35, 900, 4200, 8), .008, r.uniform(-.6, .6)) for i in range(k)]
def steg(t, k=6, dt=.24, g=.016, p=0): [F.legg(t + i * dt, F.slag(.06, 220, 1300, 55), g * r.uniform(.8, 1.2), p) for i in range(k)]
def bank(t, g=1.): F.legg(t, F.slag(.14, 160, 2200, 30), .05 * g); F.dunk(t, .08 * g, 100, 52, .6)
def svisj(t, d_=.8, g=.02): x = F.slag(d_, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def ku(t, p=0): q = np.arange(int(1.1 * SR)) / SR; f = np.interp(q, [0, .25, 1.1], [150, 205, 165]); ph = 2 * np.pi * np.cumsum(f) / SR; F.legg(t, filt((np.sign(np.sin(ph)) * .5 + np.sin(ph))[:, None], 120, 900)[:, 0] * np.sin(np.pi * q / 1.1) ** .7, .018, p)
def fugl(t, p=0): [F.legg(t + i * .16, np.sin(2 * np.pi * np.cumsum(np.linspace(2600, 3300 - 200 * i, int(.09 * SR))) / SR) * np.hanning(int(.09 * SR)), .007, p) for i in range(3)]
def skrap(a, b, g=.012): F.sus(1400, 5200, g, (0, 0), (a - .1, 0), (a, 1), (b, 1), (b + .15, 0), (SL, 0), bob=14)  # radiosus
for t in (S(3) - .8, S(7) - .5, S(8) - .4, S(10) - .5, S(11) - .5, S(12) - .6, S(13) - .4, S(14) - .4, S(15) - .4, S(16) - .7, S(17) - .6, S(18) - .4, S(21) - .7, S(23) - .5, S(24) - .4, S(25) - .7, S(27) - .5): vaatt(t)
def natur(a, b, g=.007): F.sus(400, 2400, g, (0, 0), (a, 0), (a + 1, 1), (b - 1, 1), (b, 0), (SL, 0), bob=.4)
# 0-2 veisperringen
natur(.05, S(3), .008); teppe(.3, S(1), 'ee', 26); n(1.0, 4, CEL, 'E2 B2', 34); steg(1, 16, .3, .013, -.4); bank(O(0, 'sperrer') + .55, 1.7); steg(O(0, 'sperrer'), 6, .24, .02, .4); mel(O(0, 'gatene'), B, CEL, MOLL, 38); [papir(O(0, 'vise') + i * .12, .016, -.5 + .1 * i) for i in range(6)]
papir(O(1, 'kortet') - .3, .045); [(penn(O(1, w) - .1, .5, .014), n(O(1, w), 1.6, KLOKKE, x, 34)) for w, x in (('hutu', 'E5'), ('tutsi', 'G5'), ('twa', 'B5'))]; penn(O(1, 'ordet'), .6, .014); teppe(O(1, 'ordet'), S(2), 'e', 28); n(O(1, 'hvem') - .1, 3, TREM, 'E3 B3', 32)
teppe(S(2), O(2, 'for') + .2, 'ae', 28, 20); tomt(O(2, 'utrydde') - .2, 18); F.klokke(O(2, 'folkemord'), .026); tb = O(2, 'seksti') - .5; [F.legg(tb + i * .11, F.slag(.05, 1800, 6000, 60), .012) for i in range(20)]; mel(tb, B, HARPE, 'E5:.5 D5:.5 B4:.5 A4:.5 G4:1.5', 38)
# 3-6 åsen
natur(S(3) - .5, S(7), .008); vugge(S(3) - .2, S(7) - .9, 'GCGDGCeD', 36); teppe(S(3), S(7) - .5, 'GCGDGCeDG', 26); mel(S(3) + .3, B, FELE, NAB, 40); [fugl(S(3) + 1 + i * 4.6, (-1) ** i * .5) for i in range(7)]
F.sus(700, 4200, .009, (0, 0), (O(3, 'fortellingene') - .6, 0), (O(3, 'fortellingene'), 1), (S(4), 0), (SL, 0), bob=9); n(O(3, 'konge') - .3, 2.4, HORN, 'G3 D4', 34); [bank(O(4, 'hutuene') + .7 + i * 1.013, .7) for i in range(6)]; ku(O(4, 'tutsiene') + .4, -.5); ku(O(4, 'rikdom'), -.3); steg(O(4, 'tutsiene') - .4, 12, .2, .016, -.4); mel(S(4) + .5, B, HARPE, SVAR, 40)
mel(S(5), B, FELE, NAB, 44); g = O(5, 'gifter') - .6; [n(g + i * .09, 1.4, KLOKKE, x, 34) for i, x in enumerate('G5 B5 D6 G6'.split())]; n(g, 2.5, HORN, 'G3 B3 D4', 34); mel(S(6), B, HARPE, SVAR, 42); ku(O(6, 'opp') + .2, .3); mel(O(6, 'grensa'), B, FELE, NAB, 44); F.klukk(O(6, 'grensa'), E(6) + 2, 16)
# 7-11 pennen
teppe(S(7), S(8), 'ea', 28); mel(S(7) + .2, B, HORN, 'E3:1 B3:1 A3:.5 G3:.5 E3:2', 38); svisj(O(7, 'annet') - .2, 1.2, .024); bank(O(7, 'belgia'), 1); steg(O(7, 'bestemmer') - 1, 6, .22, .02, .5)
teppe(S(8), S(9), 'eba', 26); [n(O(8, w) - .1, .8, PIZZ, x, 44) for w, x in (('naboer', 'G3'), ('raser', 'E3'))]; svisj(O(8, 'raser') - .3, .5); penn(O(8, 'finere') - .3, .8, .016); tomt(O(8, 'oppspinn') - .4, 6, .08); mel(O(8, 'tror'), B, CEL, MOLL, 38)
teppe(S(9), S(10), 'eCab', 27); papir(O(9, 'skole') - .2, .04); [bank(O(9, 'makt') - .3 + i * .25, 1) for i in range(3)]; [F.dunk(O(9, 'naboene') - .2 + i * .15, .05, 80, 45, .7) for i in range(3)]; mel(O(9, 'derfor'), B, CEL, MOLL, 40)
teppe(S(10), S(11), 'eabe', 27); [(steg(S(10) + i * 1.55, 2, .2, .016, .3), penn(S(10) + i * 1.55 + .5, .7, .013)) for i in range(6)]; [bank(S(10) + 1.4 + i * 1.55, .8) for i in range(5)]; papir(O(10, 'kort') - .4, .045); penn(O(10, 'gruppa') - .3, .5, .015); mel(O(10, 'alle'), B, PIZZ, 'E3:1 G3:1 B3:1 G3:1 E3:1 G3:1 A3:1 F#3:1', 40)
n(S(11), 5, SLO, 'E3 B3', 26); steg(O(11, 'miste') - .1, 10, .13, .016, -.5); ku(O(11, 'miste') + .3, -.6); steg(O(11, 'flytte') - .2, 7, .18, .018); n(O(11, 'rik') - .3, 1.4, KLOKKE, 'G5 B5', 32); bank(O(11, 'ordet'), 1.3); gr = O(11, 'den') - .2; penn(gr, 2.8, .026); n(gr, 4.6, CEL, 'E2 B2', 48); n(gr, 4.8, SLO, 'E2 B2 F#3', 34); bank(gr + 2.8, 1.8); mel(gr + 3.2, B, HARPE, 'G4:.5 B4:.5 D5:3', 36)
# 12-15 makten snur
teppe(S(12), S(13), 'eaCb', 29); svisj(O(12, 'snur') - .3, 1.4, .03); bank(O(12, 'snur') + 1.2, 1.6); kr = O(12, 'mister') - .3; [n(kr + 1 + i * .3, .6, KLOKKE, x, 30) for i, x in enumerate('B5 G5 E5 B4'.split())]; bank(kr + 1, .7); mel(S(12) + .3, B, HORN, 'E3:1 G3:1 A3:1 B3:2', 36)
F.sus(500, 3400, .013, (0, 0), (S(13) - .2, 0), (S(13) + .6, 1), (O(13, 'aldri'), .6), (E(13), 0), (SL, 0), bob=8); steg(O(13, 'flykter') - 2.2, 34, .19, .014, -.2); teppe(S(13), S(14), 'eae', 30, 22); mel(S(13) + .4, B * 1.1, CEL, MOLL, 48); mel(O(13, 'barna') - .3, B, HARPE, 'G4:.5 B4:.5 D5:1 B4:1.5', 36)
teppe(S(14), S(15), 'eab', 30); steg(O(14, 'angrep') - 1.3, 26, .17, .02, .3); F.dunk(O(14, 'borgerkrig') - .4, .12, 62, 32, 2.4); mel(S(14) + .2, B, HORN, 'E3:.5 E3:.5 G3:1 B3:1 A3:.5 G3:.5 F#3:1 E3:2', 40); n(O(14, 'nå'), 2.2, TREM, 'E3 G3 B3', 34)
teppe(S(15), O(15, 'men') - .1, 'CG', 28); penn(O(15, 'dele') - .4, 1.4, .016); mel(S(15) + .3, B, HARPE, 'G4:.5 B4:.5 D5:1.5', 36); teppe(O(15, 'men'), S(16) - .3, 'eb', 30); steg(O(15, 'men') - .4, 9, .16, .02, .5); [penn(O(15, 'alle') - .1 + i * .3, .28, .017) for i in range(4)]; n(O(15, 'også') - .1, 2.2, CEL, 'E2 B2', 46); penn(O(15, 'også') + .15, .4, .02)
# 16-20 hundre dager. Nesten ingen musikk
F.sus(120, 700, .012, (0, 0), (S(16) - .6, 0), (S(16), 1), (O(16, 'skutt') - .2, 2.2), (O(16, 'skutt') + 1.2, 0), (SL, 0)); F.sus(3600, 5200, .0035, (0, 0), (S(16) - .4, 0), (S(16), 1), (S(17) - 1, .3), (S(17), 0), (SL, 0), bob=6); sk = O(16, 'skutt') - .2; F.dunk(sk, .15, 58, 28, 2.6); F.legg(sk, F.slag(1.4, 80, 900, 3.4), .04); F.dunk(sk + 1.7, .12, 48, 26, 2.8); n(sk + 2, 5, SLO, 'E2 B2', 28); n(O(16, 'neste') - .4, 4.6, SLO, 'E2 F#3 B3', 26); papir(O(16, 'planlagt') - .9, .045); penn(O(16, 'planlagt') - .6, 1.6, .014)
skrap(S(17) - .4, S(18) - .5, .013); [F.stonn(S(17) + i * .5, 200 + 40 * (i % 3), .4, .003) for i in range(11)]; penn(O(17, 'navn') - .3, 2.2, .014); n(S(17), 6, CEL, 'E2', 32)
F.sus(150, 900, .009, (0, 0), (S(18) - .4, 0), (S(18) + 1, 1), (S(19) - .3, 1), (S(20) - .2, .5), (S(20) + 3, 0), (SL, 0), bob=.5); n(S(18), 9.4, SLO, 'E2 B2', 24); [(F.legg(t, F.slag(.12, 500, 2600, 34), .02, r.uniform(-.7, .7)), n(t, 1.6, PI, x, 24)) for t, x in ((S(18) + .8, 'B4'), (S(18) + 1.5, 'G4'), (O(18, 'vanlige') + .3, 'E4'), (O(18, 'naboer'), 'D4'), (O(18, 'naboer') + .8, 'B3'), (O(18, 'familie') - 1.4, 'G3'), (O(18, 'familie') - .4, 'E3'))]
n(S(19) - .2, 3.2, CEL, 'G2 D3', 38); tomt(O(19, 'drept') - .3, 7); F.klokke(E(19) + .2, .022); tomt(O(20, 'mister') - .4, 26, .17); F.klokke(E(20) + .6, .032); F.klokke(E(20) + 3.1, .022)
# 21-24 FN
teppe(S(21) + .2, S(22), 'eae', 25); F.sus(60, 320, .02, (0, 0), (O(21, 'fn') - .6, 0), (O(21, 'fn') + .2, 1), (O(21, 'fn') + 1.3, 0), (SL, 0)); steg(O(21, 'fn') + .1, 14, .13, .014, -.3); steg(O(21, 'sjefen') - .3, 7, .2, .02, .4); mel(O(21, 'har'), B, HORN, 'E3:1 G3:1 A3:.5 B3:1.5 G3:2', 34)
teppe(S(22), S(23) - .4, 'ebe', 27); papir(O(22, 'januar') - .4, .035); svisj(O(22, 'januar') - .2, 1.3, .022); svisj(O(22, 'svaret') - .2, .9, .024); bank(O(22, 'nei') - .05, 2.0); n(O(22, 'nei') - .05, 2.2, CEL, 'E2 B2', 48); mel(S(22) + .4, B, CEL, MOLL, 38)
teppe(S(23), S(24), 'Cae', 28); steg(O(23, '5000') - .4, 30, .05, .012); n(O(23, '5000') - .3, 2.2, HORN, 'C4 E4 G4', 34); tomt(O(23, 'drept') - .3, 5); tomt(O(23, 'landene'), 22, .13); mel(O(23, 'men'), B, CEL, MOLL, 42); n(O(23, '450') - .6, 2, PI, 'E3 B3', 30)
teppe(S(24), S(25) - .5, 'eb', 27); [papir(O(24, 'ordet') - .3 + i * .74, .026, -.6 + .24 * i) for i in range(6)]; bank(O(24, 'folkemord'), .8); n(O(24, 'sier'), 3.8, TREM, 'E3 B3', 30); penn(O(24, 'må') - .2, .9, .02)
# 25-27 etterpå
natur(S(25), S(27) - .3, .008); steg(S(25) - .3, 20, .19, .016, -.2); teppe(S(25), S(26), 'eCGD', 28, 20); mel(O(25, 'åsene') - .1, B * 1.15, CEL, 'G3:.5 B3:.5 D4:1 E4:.5 D4:.5 B3:1 A3:2.5', 44); steg(O(25, 'drepte') - .4, 7, .28, .016, .4); steg(O(25, 'mistet') - .3, 6, .28, .016, -.4)
teppe(S(26), S(27) - .2, 'GCeD', 28); vugge(S(26), S(27) - .4, 'GCeD', 32); mel(S(26) + .2, B, FELE, NAB, 40); fugl(S(26) + 1, .4); fugl(O(26, 'i') + .6, -.4); bank(O(26, 'ikke') - .1, .9); penn(O(26, 'ikke') - .1, .5, .02)
F.klukk(O(27, 'borte') - .5, O(27, 'borte') + 1.8, 18); teppe(S(27), SL - .5, 'GCeCG', 28, 20); mel(S(27) + .3, B, HARPE, NAB, 38); n(O(27, 'men'), 2.4, CEL, 'E2 B2', 36); penn(O(27, 'skrev') - .2, .5, .008); mel(O(27, 'hvem'), B * 1.1, HARPE, APEN, 42); mel(O(27, 'hvem'), B * 1.1, FELE, APEN, 34)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.5
    F.miks(mus * u, st_, env, sys.argv[3], [('sperring', 0, S(3)), ('åsen', S(3), S(7)), ('pennen', S(7), S(12)), ('snur', S(12), S(16)), ('hundre', S(16), S(21)), ('FN', S(21), S(25)), ('etterpå', S(25), SL)])
