# Spillmusikk på gammel lydbrikke. Skrittene i bildet og musikken går i samme takt (4/9 sekund).
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); M = np.zeros((F.N, 2)); B = 4 / 9; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def tone(t, d, m, g, form=.25, p=0, vib=0, a=1.1):
    q = np.arange(int((d + .06) * SR)) / SR; f = hz(m) * (1 + vib * np.sin(q * 34) * np.clip((q - .12) * 6, 0, 1)); ph = np.cumsum(f) / SR % 1; x = (2 * np.abs(2 * ph - 1) - 1) * 1.5 if form == 'tri' else np.where(ph < form, 1., -1.) + (1 - 2 * form); x = np.round(x * 7) / 7 * np.interp(q, [0, .004, d * .9, d + .05], [0, 1, .55, 0]) * np.exp(-q * a); i = int(t * SR); n = min(len(x), F.N - i)
    if n > 0: M[i:i + n] += x[:n, None] * g * np.sqrt([(1 - p) / 2, (1 + p) / 2])
def lin(t, linje, g, **k):
    for w in linje.split():
        a, s = w.split(':'); s = float(s) * B
        if a != '-': tone(t, s * .92, T(a)[0], g, **k)
        t += s
def tromme(t, g, hi=False):
    n = int((.05 if hi else .13) * SR); x = np.repeat(F.r.choice([-1., 1.], n // (2 if hi else 7) + 1), 2 if hi else 7)[:n] * np.exp(-np.arange(n) / SR * (70 if hi else 28)); i = int(t * SR); m = min(n, F.N - i)
    if m > 0: M[i:i + m] += x[:m, None] * g
def dunk(t, g=.5): q = np.arange(int(.16 * SR)) / SR; i = int(t * SR); x = np.sign(np.sin(2 * np.pi * np.cumsum(150 * np.exp(-q * 22) + 45) / SR)) * np.exp(-q * 20); m = min(len(x), F.N - i); M[i:i + m] += x[:m, None] * g if m > 0 else 0
def takt(t, akk, g=1, tr=True):
    r, *a = T(akk)
    for k in range(4): tone(t + k * B, B * .8, r + (7 if k == 3 else 0), .34 * g, form='tri'); [tone(t + k * B + j * B / 4, B / 4, a[j % len(a)], .055 * g, form=.125, p=.4 if j % 2 else -.4) for j in range(4)]
    if tr: [dunk(t + k * B, .30 * g) for k in (0, 2)]; [tromme(t + k * B, .12 * g) for k in (1, 3, 3.5)]; [tromme(t + k * B / 2, .035 * g, True) for k in range(8)]
A = ['D2 D4 F4 A4', 'D2 D4 F4 A4', 'C2 C4 E4 G4', 'A1 C4 E4 A4', 'Bb1 D4 F4 Bb4', 'C2 E4 G4 C5']
for i, a in enumerate(A): (takt(i * 4 * B, a, min(1, .45 + i * .18)) if i * 4 * B < 9.5 else 0)
lin(4 * B, 'D4:1 A4:1.5 G4:.5 F4:1 E4:1 G4:2 E4:1 A4:3 -:1 Bb4:1 A4:1 G4:1 F4:1', .10, form=.25, vib=.006, p=-.1)
s = 9.62  # soldaten: lettere, hver ting plinger
for i, a in enumerate(['D2 F4 A4 D5', 'Bb1 F4 Bb4 D5', 'C2 G4 C5 E5']): takt(s + i * 4 * B, a, .62, i < 3)
lin(s + 6 * B, 'A4:1 D5:1.5 C5:.5 A4:1 G4:1 A4:1', .085, form=.5, vib=.006)
for i, k in enumerate([.35, .75, 1.15, 1.55, 1.95, 2.35]): m = T('D5 F5 A5 C6 D6 F6')[i]; [F.legg(9.55 + k + j * .055, np.sign(np.sin(2 * np.pi * hz(m + j * 12) * (q := np.arange(int(.16 * SR)) / SR))) * np.exp(-q * 20), .035, -.2 + i * .1) for j in (0, 1)]
s = 15.95  # krigerne: kaos, så bom stopp
for i in range(13): dunk(s + i * B / 2, .30); tromme(s + i * B / 2 + B / 4, .10); tone(s + i * B / 2, B / 2, [38, 39, 38, 41][i % 4], .30, form='tri'); tone(s + i * B / 2, B / 2, [62, 63, 65, 63][i % 4], .07, form=.125)
F.sus(250, 1400, .022, (15.8, 0), (16.5, 1), (18.85, 1.2), (18.95, 0), bob=6)
for t in (18.95, 19.1): F.legg(t, np.sign(np.sin(2 * np.pi * 98 * (q := np.arange(int(.3 * SR)) / SR))) * np.exp(-q * 7), .10)
s = 21.3  # brua: bygg opp, hamring
for i, a in enumerate(['F2 A4 C5 F5', 'C2 G4 C5 E5', 'D2 A4 D5 F5', 'Bb1 F4 Bb4 D5', 'C2 G4 C5 E5']): takt(s + i * 4 * B, a, .8)
lin(s + 4 * B, 'C5:1 E5:1 G5:1.5 E5:.5 F5:1 E5:1 D5:1 A4:1 Bb4:1 D5:1 F5:2 E5:2 G5:2', .085, form=.25, vib=.006)
for i in range(10):
    for j in (0, .11): F.legg(21.15 + .33 + i * .311 + j, F.slag(.09, 500, 3200, 60), .030, -.6 + i * .12)
F.sus(300, 2600, .010, (21, 0), (21.5, 1), (30.4, 1), (30.8, 0), bob=.6); F.legg(26.25, F.slag(.35, 2500, 9000, 14), .035)
s = 30.75  # legionen: fanfare
for i, a in enumerate(['Bb1 D4 F4 Bb4', 'C2 E4 G4 C5', 'D2 F#4 A4 D5', 'D2 F#4 A4 D5']): takt(s + i * 4 * B, a, 1.0 if i < 3 else .7, i < 3)
for o, g, p in ((0, .10, -.25), (-5, .055, .3), (-12, .05, 0)): lin(s, 'F4:1 F4:.5 Bb4:.5 D5:2 E5:1 C5:1 E5:1 G5:1 F#5:1 D5:.5 F#5:.5 A5:5', g, form=.25 if o == 0 else .5, vib=.007, p=p, **({} if o != -5 else {}))
F.sus(90, 500, .02, (30.6, 0), (32, 1), (37, 1), (39, 0), bob=2)
for t in np.arange(0, 15.9, B): v = .5 if t < 9.5 else .25; F.legg(t + .02, F.slag(.10, 180, 1500, 45), .05 * v * min(1, .3 + t / 3)); F.legg(t + .06, F.slag(.05, 2500, 8000, 70), .012 * v, .3)
for t in np.arange(24.6, 26.2, .33): F.legg(t, F.slag(.09, 180, 1300, 50), .02)
M = filt(M, 40, 7200, 1); M = M + romklang(M, .7, 5000) * .12; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .1, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.6
F.miks(M * ut, st, env, sys.argv[3], [('veien', 0, 9.5), ('soldat', 9.5, 15.9), ('kriger', 15.9, 21.1), ('bro', 21.1, 30.6), ('legion', 30.6, SL)])
