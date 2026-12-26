"""Lydmotor for filmene: orkester (MuseScore General, MIT), syntetiserte effekter, stemme og miks. Hver film har sitt eget lyd.py."""
import json, subprocess, os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, tinysoundfont as tsf, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 48000; FF = os.environ.get('FFMPEG', 'ffmpeg')
PI, CEL, BAS, SLO, FI, KOR, HARPE, HORN, TREM, FELE, PIZZ, KLOKKE = 'piano cel bas slo fiolin kor harpe horn trem fele pizz klokke'.split()
PROG = {PI: 0, CEL: 42, BAS: 49, SLO: 49, FI: 49, KOR: 52, HARPE: 46, HORN: 60, TREM: 44, FELE: 40, PIZZ: 45, KLOKKE: 8}
NIV = {PI: 1.0, CEL: .55, BAS: .6, SLO: .62, FI: .5, KOR: .42, HARPE: .7, HORN: .4, TREM: .42, FELE: .5, PIZZ: .6, KLOKKE: .45}
PAN = {PI: -.1, CEL: .3, BAS: .35, SLO: -.05, FI: -.3, KOR: 0, HARPE: -.35, HORN: .2, TREM: .1, FELE: -.15, PIZZ: .15, KLOKKE: .3}
NAVN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def T(s):
    """'D4', 'F#3', 'Bb2' -> midi. 'D3 A3 F4' -> liste."""
    r = [12 * (int(x[-1]) + 1) + NAVN[x[0]] + (x.count('#') - x[1:].count('b')) for x in s.split()]; return r
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
class Film:
    def __init__(self, slutt, frø=4):
        self.slutt = slutt; self.N = int(slutt * SR); self.noter = []; self.fx = np.zeros((self.N, 2)); self.r = np.random.default_rng(frø); self.t = np.arange(self.N) / SR
    # ---- musikk
    def n(self, t, d, ins, toner, v=60):
        for x in (T(toner) if isinstance(toner, str) else toner): self.noter.append((t, d, ins, x, v))
    def mel(self, t, slag, ins, linje, v=50, opp=0, bind=1.25):
        """Melodi: 'A3:1 D4:1 -:1 E4:2'. Bindestrek er pause."""
        for w in linje.split():
            a, d = w.split(':'); d = float(d) * slag
            if a != '-': self.noter.append((t, d * bind, ins, T(a)[0] + opp, v))
            t += d
        return t
    def spill(self, ins, sf2):
        ev = []
        for t, d, i, x, v in self.noter:
            if i == ins: h = 0 if i in (PI, KLOKKE) else self.r.uniform(-.018, .018); ev += [(max(0, t + h), 1, x, int(min(127, v * 1.15))), (t + d, 0, x, 0)]
        ut = np.zeros((self.N, 2))
        if not ev: return ut
        s = tsf.Synth(samplerate=SR, gain=0); s.program_select(0, s.sfload(str(sf2)), 0, PROG[ins]); p = 0
        for t, paa, x, v in sorted(ev):
            q = min(self.N, max(p, int(t * SR)))
            if q > p: ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
            p = q; s.noteon(0, x, v) if paa else s.noteoff(0, x)
        if p < self.N: ut[p:] = np.frombuffer(bytes(s.generate(self.N - p)), np.float32).reshape(-1, 2)
        a = (PAN[ins] + 1) / 2; return ut * NIV[ins] * np.array([np.sqrt(1 - a), np.sqrt(a)]) * 1.4
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE)), 50, 5600, 1)
        return myk * .62 + pi * .8 + romklang(myk, 4.2) * .55 + romklang(pi, 5.0, 4200) * .7
    # ---- effekter
    def kurve(self, *p): return np.interp(self.t, [a for a, _ in p], [b for _, b in p])[:, None]
    def legg(self, t, x, g=1., p=0.):
        a = int(t * SR); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1); m = min(len(x), self.N - a)
        if m > 0: self.fx[a:a + m] += x[:m] * g
    def sus(self, lo, hi, g, *kurve, bob=None):
        x = filt(self.r.standard_normal((self.N, 2)), lo, hi, 1); x /= x.std()
        if bob: b = filt(self.r.standard_normal((self.N, 2)), None, bob); x *= 1 + .5 * b / b.std()
        self.fx += x * g * self.kurve(*kurve)
    def slag(self, d, lo, hi, dec): x = filt(self.r.standard_normal(int(d * SR)), lo, hi); return x / x.std() * np.exp(-np.arange(len(x)) / SR * dec)
    def dunk(self, t, g, f0=62, f1=28, d=2.6): q = np.arange(int(d * SR)) / SR; self.legg(t, np.sin(2 * np.pi * np.cumsum(np.interp(q, [0, .5, d], [f0, f1, f1 * .9])) / SR) * np.exp(-q * 1.8), g)
    def stonn(self, t, f, d, g, p=0): q = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(q * 2.1 + f) + .05 * np.sin(q * 7))) / SR; self.legg(t, (np.sin(ph) + .55 * np.sin(2.01 * ph) + .35 * np.sin(3.9 * ph) + .2 * np.sin(6.3 * ph)) * np.sin(np.pi * q / d) ** 1.5 * (1 + .4 * np.sin(q * 31)), g, p)
    def klokke(self, t, g=.055, p=0):
        q = np.arange(int(3.2 * SR)) / SR; self.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * d) for f, a, d in [(1046, 1, 1.8), (2114, .55, 2.6), (2815, .4, 3.4), (4180, .25, 5), (523, .35, 1.3)]), g, p)
    def klukk(self, a, b, ant):
        for _ in range(ant): f0 = self.r.uniform(260, 620); q = np.arange(int(.16 * SR)) / SR; self.legg(self.r.uniform(a, b), np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.2 * q)) / SR) * np.exp(-q * 26) * np.minimum(1, q * 300), self.r.uniform(.006, .02), self.r.uniform(-.5, .5))
    def maake(self, t, p=0, g=.006):
        for j in range(3): w = np.arange(int(.24 * SR)) / SR; self.legg(t + j * .33, np.sin(2 * np.pi * np.cumsum(1500 - 1900 * (w - .08) ** 2 * 18) / SR) * np.sin(np.pi * w / .24) ** 2, g, p)
    def floyte(self, t, g=.017, p=-.3): q = np.arange(int(3.6 * SR)) / SR; self.legg(t, filt((sum(np.sin(2 * np.pi * f * q + .3 * np.sin(q * 17)) * a for f, a in [(147, 1), (185, .8), (220, .6), (294, .4), (441, .2)]) * np.interp(q, [0, .25, 2.6, 3.6], [0, 1, .9, 0]))[:, None], None, 900)[:, 0], g, p)
    def morse(self, t, kode, g=.018, enhet=.085, f=610, p=0):
        for c in kode:
            if c == ' ': t += enhet * 2; continue
            d = enhet * (1 if c == '.' else 3); q = np.arange(int(d * SR)) / SR; self.legg(t, (np.sin(2 * np.pi * f * q) + .35 * np.sign(np.sin(2 * np.pi * f * .5 * q))) * np.minimum(1, np.minimum(q, d - q) * 250), g, p); t += d + enhet
        return t
    # ---- stemme og miks
    def stemme(self, kilde, replikker):
        if not os.path.getsize(kilde): return np.zeros((self.N, 2)), np.zeros(self.N)  # klipp uten stemme (motor/stum.py)
        raa = np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', str(kilde), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32).astype(float); st = np.zeros(self.N); fri = 0
        for i, k in enumerate(replikker):
            x = raa[int(max(0, k['fra'] - .06) * SR):int((k['til'] + .25) * SR)].copy(); a = int(max(0, k['start'] - min(.06, k['fra'])) * SR); f = int(.02 * SR)
            if i + 1 < len(replikker): b = replikker[i + 1]; x = x[:max(int((k['slutt'] + .02) * SR), int(max(0, b['start'] - min(.06, b['fra'])) * SR)) - a]  # tette replikker: halen går ikke inn i den neste
            x[:f] *= np.linspace(0, 1, f); x[-f * 5:] *= np.linspace(1, 0, f * 5)
            if a < fri: print('OVERLAPP', i)
            fri = a + len(x); st[a:a + len(x)] += x
        st = filt(st[:, None], 75)[:, 0]; st = st + filt(st[:, None], None, 190)[:, 0] * .18; env = np.sqrt(np.maximum(1e-9, filt((st ** 2)[:, None], None, 9, 1)[:, 0])); st *= np.minimum(1, (np.maximum(env, 1e-5) / .075) ** -.42); akt = np.abs(st) > .01; st *= .092 / np.sqrt((st[akt] ** 2).mean()); st += filt(st[:, None], 5200)[:, 0] * .2
        return np.stack([st, st], 1), env  # tørr stemme, uten romklang: eieren hørte klangen med en gang
    def miks(self, musikk, stem, env, ut, seksjoner, **nivå):
        v = {**NIVÅ, **{k: float(os.environ[k.upper()]) for k in NIVÅ if k.upper() in os.environ}, **nivå}; G = {k: 10 ** (x / 20) for k, x in v.items()}; print('nivåer (dB)', v)
        g = np.arange(0, self.slutt, .05); h = np.hanning(18); duk = np.interp(self.t, g, np.convolve(np.interp(g, self.t, (env > .012).astype(float)), h / h.sum(), 'same'))[:, None]
        akt = np.abs(musikk).max(1) > .002; mus = (musikk / np.sqrt((musikk[akt] ** 2).mean()) if akt.any() else musikk) * .052 * G['musikk']; fx = (self.fx + romklang(self.fx, 3.6, 3500) * .5) * G['effekt']; stem = stem * G['stemme']; md = mus * (1 - (1 - G['musikk_tale']) * duk); fd = fx * (1 - (1 - G['effekt_tale']) * duk); x = md + fd + stem
        tale = duk[:, 0] > .9; print('mens fortelleren snakker, under stemmen: musikk %.1f dB, effekter %.1f dB' % (db(stem[tale]) - db(md[tale]), db(stem[tale]) - db(fd[tale])))
        for n, a, b in seksjoner: s = slice(int(a * SR), int(b * SR)); print(f'{n:12} {a:5.0f}-{b:5.0f}  musikk {db(mus[s]):6.1f}  effekt {db(fx[s]):6.1f}  stemme {db(stem[s]):6.1f}')
        x = np.tanh(x * 1.55 / .95) * .95; print('topp', round(float(np.abs(x).max()), 3)); sf.write(ut, x.astype(np.float32), SR, subtype='PCM_16')
# Nivåene i dB. *_tale er ekstra demping mens fortelleren snakker. Kan overstyres per film i miks(..., musikk=-3) eller med miljøvariabel (MUSIKK=-3).
NIVÅ = dict(stemme=0, musikk=-4, effekt=-4, musikk_tale=-12, effekt_tale=-9)
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'hp', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'lp', fs=SR, output='sos'), x, axis=0)
    return x
def romklang(x, sek=4.5, hi=5200, lo=140, pre=.03, seed=1):
    r = np.random.default_rng(seed); n = int(sek * SR); t = np.arange(n) / SR; ir = r.standard_normal((n, 2)) * np.exp(-t * 6.9 / sek)[:, None] * np.minimum(1, t / .02)[:, None]; ir = filt(ir, lo, hi, 1); ir = np.vstack([np.zeros((int(pre * SR), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0)); return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
