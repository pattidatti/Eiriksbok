"""Lager de ekte instrumentene i Studio av frie opptak.

Henter noen få toner per instrument, måler hvor rent de er stemt, klipper bort stillheten først,
gjør lange toner om til løkker uten hørbar skjøt og legger alt i én lydfil per instrument. Kartet
over hvor hver tone ligger, skrives til src/features/music/studio/sampleMap.ts.

    python scripts/lyd-instrumenter/lag.py <mappe for nedlastinger> <ffmpeg> [id ...]

Krever numpy, scipy og soundfile. Kilder og lisenser: public/audio/instrumenter/kilder.txt
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, lfilter, sosfiltfilt

ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
UT = os.path.join(ROT, 'public/audio/instrumenter')
KART = os.path.join(ROT, 'src/features/music/studio/sampleMap.ts')
LAGER, FFMPEG, BARE = sys.argv[1], sys.argv[2], sys.argv[3:]
RATE = 44100
LUFT = 0.06  # stillhet mellom tonene i fila

V = ('sgossner/VSCO-2-CE', 'master')
E = ('sfzinstruments/karoryfer.emilyguitar', 'master')
# id: (kilde, sti med {} for tonen, toner, oktaver opp, sekunder, løkke, stereo, varianter)
INSTR = {
    'gitar': (E, 'notes/{}_mp_rr*.wav', 'e2 gb2 a2 c3 eb3 gb3 a3 c4 eb4 gb4 a4 c5', 0, 3.5, 0, 0, 2),
    'nylon': (('freepats/spanish-classical-guitar', 'main'), 'samples/{}.flac', 'E2 A2 D3 G3 B3 E4 A4 D5', 0, 3.5, 0, 0, 1),
    'elgitar': (('freepats/electric-guitar-FSBS-clean', 'main'), 'samples/bridge/{}_s?_0*.flac', 'E2 A2 C3 E3 G3 B3 E4 G4 B4 D5 G#5', 0, 5, 0, 0, 2),
    'palm': (('sfzinstruments/karoryfer.black-and-green-guitars', 'main'), 'Samples/black/stac/staccato_{}_rr*.wav', 'e3 a3 d4 g4 b4 e5 a5', -1, 0.9, 0, 0, 3),
    'ukulele': (('freepats/ukulele1', 'main'), 'samples/{}.flac', 'D4 F#4 G4 C#5 A5 C6', 0, 2, 0, 0, 1),
    'bass': (('sfzinstruments/karoryfer.growlybass', 'master'), 'sustain/{}_f_rr*.wav', 'db2 e2 gb2 a2 c3 eb3 gb3 a3 c4 eb4 gb4', -1, 3.5, 0, 0, 2),
    'kontrabass': (('sfzinstruments/dsmolken.double-bass', 'master'), 'pizz/pizz_{}_f*.wav', 'eb1 g1 bb1 d2 f2 a2 c3 g3', 0, 2.5, 0, 0, 2),
    'strykere': (V, ['Strings/Cello Section/susvib/susvib_{}_v3_1.wav', 'Strings/Violin Section/susVib/VlnEns_susVib_{}_v2.wav'], ['C1 F2 A2', 'G2 C4 F#3 A3 E4 G4 B4'], 1, 0, 1, 1, 1),
    'cello': (V, 'Strings/Cello Section/susvib/susvib_{}_v3_1.wav', 'C1 G1 D2 A2 E3 B3', 1, 0, 1, 1, 1),
    'fiolin': (V, 'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_{}_f.wav', 'G3 C4 E4 A4 C5 G5 C6', 0, 0, 1, 0, 1),
    'staccato': (V, ['Strings/Cello Section/spic/spic_{}_v2_RR*.wav', 'Strings/Violin Section/Spic/VlnEns_Spic_{}_v2_rr*.wav'], ['C1 G1 D2 A2', 'B2 F#3 C4 G4 D5'], 1, 0.9, 0, 1, 2),
    'pizzicato': (V, ['Strings/Cello Section/pizzT/pizzT_{}_v2_RR*.wav', 'Strings/Violin Section/Pizz/VlnEns_Pizz_{}_v2_rr*.wav'], ['C1 G1 D2 A2', 'B2 F#3 C4 G4 D5'], 1, 1.1, 0, 1, 2),
    'harpe': (V, 'Strings/Harp/KSHarp_{}_mf.wav', 'D2 A2 E3 B3 F4 C5 G5 D6', 0, 3.2, 0, 0, 1),
    'floyte': (V, 'Woodwinds/Flute/susvib/LDFlute_susvib_{}_v1_1.wav', 'C3 E3 A3 C4 E4 A4 C5 E5 A5', 1, 0, 1, 0, 1),
    'klarinett': (V, 'Woodwinds/Clarinet/susLong/DCClar_susLong_{}_v2_rr1_sum.wav', 'D2 A#2 D3 A#3 D4 A#4', 1, 0, 1, 0, 1),
    'obo': (V, 'Woodwinds/Oboe/Vib/Oboe_Vib_{}_v3_Main.wav', 'A#2 D3 F3 A#3 D4 F4 A#4', 1, 0, 1, 0, 1),
    'trompet': (V, 'Brass/Trumpet/susvib/Sum_SHTrumpet_susvib_{}_v2_rr1.wav', 'F2 A2 C3 F3 A#3 D4 A4', 1, 0, 1, 0, 1),
    'messing': (V, ['Brass/Tenor Trombone/sus/tenortbn_sus_{}_v3_1.wav', 'Brass/Trumpet/sus/Sum_SHTrumpet_sus_{}_v3_rr1.wav'], ['F1 A#1 D2', 'F2 A2 C3 F3 A#3 D4'], 1, 0, 1, 0, 1),
    'horn': (V, 'Brass/F Horn/sus/MOHorn_sus_{}_v3_1.wav', 'C1 G1 D2 F2 A2 C3', 1, 0, 1, 0, 1),
    'tuba': (V, 'Brass/Tuba/sus/Tuba3_sus_{}_v3_rr1_Mid.wav', 'A#0 D#1 A#1 D2 A#2', 1, 0, 1, 0, 1),
    'saksofon': (('sfzinstruments/karoryfer.weresax', 'master'), 'Samples/alto/{}_f_rr1_dnm.wav', 'db2 f2 a2 c3 e3 ab3 c4 e4 g4', 1, 0, 1, 0, 1),
    'marimba': (V, 'Percussion/Marimba/Marimba_hit_Outrigger_{}_loud_01.wav', 'F1 C2 G2 B2 F3 C4 G4 B4 F5', 1, 1.6, 0, 0, 1),
    'xylofon': (V, 'Percussion/Xylo/Xylo_Medium_{}_ff_01_far.wav', 'G3 C4 G4 C5 G5 C6', 1, 1, 0, 0, 1),
    'elpiano': (('sfzinstruments/GregSullivan.E-Pianos', 'master'), 'Wurlitzer EP200/Samples/{}f.flac', 'c2 f2 b2 e3 ab3 db4 ab4 db5 g5 db6', 0, 3.5, 0, 0, 1),
    'kirkeorgel': (V, 'Keys/Organ/Loud/Rode_Man3Open_{}.wav', '01 07 13 19 25 31 37 43 49', 0, 0, 1, 1, 1),
}
R = ('sfzinstruments/karoryfer.big-rusty-drums', 'main')
# tromme: [(vekt, sti)], lag (svakt, hardt), varianter, sekunder
SETT = {
    0: ([(1, 'kick_24/kick/kick/k_vl{}_rr{}'), (.5, 'kick_24/kick/oh/k_oh_vl{}_rr{}')], (6, 12), 2, .7),
    1: ([(1, 'snare_14/center/top/'), (.55, 'snare_14/center/btm/'), (.9, 'snare_14/center/oh/')], (2, 5, 9), 3, .7),
    3: ([(1, 'snare_14/sidestick/top/'), (.8, 'snare_14/sidestick/oh/')], (3,), 2, .35),
    4: ([(1, 'hihat_14/tc/cl/'), (.8, 'hihat_14/tc/oh/')], (3, 6), 4, .3),
    5: ([(1, 'hihat_14/ho/cl/'), (.8, 'hihat_14/ho/oh/')], (4,), 2, 1.3),
    6: ([(1, 'tom_14/center/cl/'), (.8, 'tom_14/center/oh/')], (3, 5), 1, 1.2),
    8: ([(1, 'tom_18/center/cl/'), (.8, 'tom_18/center/oh/')], (4, 7), 1, 1.5),
    7: ([(1, 'crash_17/cr/oh/'), (.6, 'crash_17/cr/cl/')], (5,), 1, 3.2),
    9: ([(1, 'ride_22/rd/oh/'), (.7, 'ride_22/rd/cl/')], (6,), 3, 1.8),
}
# Hvor mye toppene presses sammen, så spisse lyder får kropp i miksen.
METNING = {'palm': 4, 'xylofon': 2.5, 'pizzicato': 2.5, 'bass': 1.8, 'kontrabass': 1.8, 'ukulele': 1.5}
# Behandling av trommene: [(frekvens, dB, bredde)] og metning.
STUDIO = {
    0: ([(62, 6, 0.9), (330, -7, 0.9), (3800, 7, 0.8)], 3.2),
    1: ([(190, 3, 1), (520, -3, 1), (5000, 3, 0.8)], 2.4),
    3: ([(1700, 2, 1)], 1.6),
    6: ([(130, 5, 1), (420, -5, 1), (4000, 4, 0.8)], 2.6),
    8: ([(85, 6, 1), (350, -5, 1), (3500, 4, 0.8)], 2.8),
}
TRINN = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
trær = {}


def filer(repo):
    if repo not in trær:
        ut = subprocess.run(['gh', 'api', f'repos/{repo[0]}/git/trees/{repo[1]}?recursive=1', '--jq', '.tree[].path'], capture_output=True, text=True, check=True)
        trær[repo] = ut.stdout.split('\n')
    return trær[repo]


def finn(repo, mønster):
    r = re.compile('^' + re.escape(mønster).replace(r'\*', '[^/]*').replace(r'\?', '.') + '$')
    treff = sorted(f for f in filer(repo) if r.match(f))
    if not treff:
        print(f'Fant ikke {mønster}')
    return treff


def hent(repo, sti):
    mål = os.path.join(LAGER, repo[0].replace('/', '_'), sti.replace('/', '_'))
    if not os.path.exists(mål):
        os.makedirs(os.path.dirname(mål), exist_ok=True)
        url = f'https://raw.githubusercontent.com/{repo[0]}/{repo[1]}/' + urllib.parse.quote(sti)
        with urllib.request.urlopen(url, timeout=60) as svar:
            data = svar.read()
        open(mål + '.del', 'wb').write(data)
        os.rename(mål + '.del', mål)
    x, sr = sf.read(mål, always_2d=True, dtype='float64')
    if sr != RATE:
        g = np.gcd(sr, RATE)
        x = resample_poly(x, RATE // g, sr // g, axis=0)
    return x


def tonehøyde(x, ventet=None):
    """Grunntonen i MIDI (YIN), målt litt ut i tonen. Med `ventet` letes det bare rundt den."""
    a = int(min(0.25, len(x) / RATE * 0.25) * RATE)
    y = x[a:a + int(0.35 * RATE)]
    y = y - y.mean()
    lo, hi = (25, 100) if ventet is None else (ventet - 0.9, ventet + 0.9)
    tmin, tmax = int(RATE / (440 * 2 ** ((hi - 69) / 12))), int(RATE / (440 * 2 ** ((lo - 69) / 12))) + 2
    n = len(y) - tmax - 1
    if n < 1000:
        return None, 1
    if ventet is None:
        tmin = max(tmin, 8)
    t = np.arange(1, tmax + 2)
    f = np.fft.rfft(y, 2 * len(y)); g = np.fft.rfft(y[:n], 2 * len(y))
    r = np.fft.irfft(f * np.conj(g))[1:tmax + 2]
    e = np.concatenate([[0], np.cumsum(y ** 2)])
    d = e[n] + e[t + n] - e[t] - 2 * r
    d = d * t / np.maximum(np.cumsum(d), 1e-12)
    omr = np.arange(max(1, tmin - 1), tmax - 1)
    if ventet is None:
        under = [i for i in omr if d[i] < 0.15 and d[i] <= d[i - 1] and d[i] <= d[i + 1]]
        i = under[0] if under else omr[np.argmin(d[omr])]
    else:
        i = omr[np.argmin(d[omr])]
    a0, b0, c0 = d[i - 1], d[i], d[i + 1]
    skift = 0.5 * (a0 - c0) / (a0 - 2 * b0 + c0 + 1e-12)
    return 69 + 12 * np.log2(RATE / (i + 1 + skift) / 440), d[i]


def trim(x, lang):
    m = np.abs(x).max(axis=1)
    if lang:
        i = np.argmax(m > m.max() * 0.03)
    else:
        i = np.argmax(m > m.max() * 0.04)
    return x[max(0, i - int(0.002 * RATE)):]


def styrke(x, sek):
    y = x[:int(sek * RATE)].mean(axis=1)
    sos = butter(2, 60, 'high', fs=RATE, output='sos')
    y = sosfiltfilt(sos, y)
    w = int(0.05 * RATE)
    p = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, max(1, len(y) - w), w // 2)])
    return np.sqrt(np.sort(p)[-max(1, len(p) // 2):].mean())


def løft(x, f, db, q):
    """Hever eller senker et område rundt en frekvens."""
    A, w = 10 ** (db / 40), 2 * np.pi * f / RATE
    a = np.sin(w) / (2 * q)
    b = np.array([1 + a * A, -2 * np.cos(w), 1 - a * A])
    c = np.array([1 + a / A, -2 * np.cos(w), 1 - a / A])
    return lfilter(b / c[0], c / c[0], x, axis=0)


def mett(x, k):
    x = x / np.abs(x).max()
    return np.tanh(k * x) / np.tanh(k)


def løkke(x):
    """Anslaget pluss en jevn del som kan gå i ring uten at skjøten høres."""
    m = x.mean(axis=1)
    w = int(0.12 * RATE)
    env = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, 'same'))
    topp = env.max()
    slutt = len(m) - 1 - np.argmax(env[::-1] > topp * 0.35)
    start = int(min(0.9 * RATE, slutt * 0.4))
    slutt = min(slutt - int(0.15 * RATE), start + int(2.3 * RATE))
    X = int(min(0.45 * RATE, (slutt - start) * 0.4, start * 0.9))
    # Jevn styrke i løkka, så den ikke pulserer.
    fra = start - X
    jevn = np.ones(len(m))
    ref = env[fra:slutt].mean()
    jevn[fra:] = np.clip(ref / np.maximum(env[fra:], 1e-6), 0.4, 2.5)
    inn = int(0.2 * RATE)
    a = max(0, fra - inn)
    jevn[a:fra] = np.linspace(1, jevn[fra], fra - a)
    y = x * jevn[:, None]
    m = y.mean(axis=1)
    # Finn slutten som ligner mest på starten av løkka.
    mal = m[start - X:start]
    best, bestv = slutt, -9
    for e in range(slutt - int(0.5 * RATE), slutt, 3):
        k = m[e - X:e]
        v = (mal @ k) / (np.linalg.norm(mal) * np.linalg.norm(k) + 1e-9)
        if v > bestv:
            best, bestv = e, v
    e = best
    t = np.linspace(0, 1, X)[:, None]
    c = np.clip(bestv, 0, 1)
    # Like toner krysses rett, ulike med lik effekt.
    p = 1 / np.sqrt(t ** 2 + (1 - t) ** 2 + 2 * c * t * (1 - t))
    y[e - X:e] = (y[e - X:e] * (1 - t) + y[start - X:start] * t) * p
    hale = int(0.03 * RATE)
    y = np.concatenate([y[:e], y[start:start + hale]])
    return y, start / RATE, e / RATE, bestv


def toner(id):
    repo, stier, navn, opp, sek, går, stereo, varianter = INSTR[id]
    stier = [stier] if isinstance(stier, str) else stier
    navn = [navn] if isinstance(navn, str) else navn
    jobber = [(n, f) for sti, liste in zip(stier, navn) for n in liste.split() for f in finn(repo, sti.replace('{}', n))[:varianter]]
    with ThreadPoolExecutor(8) as p:
        lyder = list(p.map(lambda j: hent(repo, j[1]), jobber))
    ut = []
    for (n, f), x in zip(jobber, lyder):
        x = trim(x, går)
        x = np.repeat(x, 2, axis=1) if x.shape[1] == 1 else x[:, :2]
        if not stereo:
            x = x.mean(axis=1, keepdims=True)
        if n.isdigit():
            ventet = 36 + int(n) - 1
        else:
            m = re.match(r'([A-Ga-g])(#|b)?(\d)?$', n)
            ventet = TRINN[m[1].lower()] + {'#': 1, 'b': -1, None: 0}[m[2]] + 12 * (int(m[3] or 0) + 1 + opp)
        fri, _ = tonehøyde(x.mean(axis=1))
        fin, q = tonehøyde(x.mean(axis=1), ventet)
        merk = '' if fri and abs(fri - ventet) < 0.7 else f'  << hører {fri and round(fri, 1)}'
        if fin is None or q > 0.35 or abs(fin - ventet) > 0.7:
            merk += f'  << usikker ({q:.2f})'
            fin = ventet
        l = None
        if går:
            x, a, b, v = løkke(x)
            l = (a, b)
            merk += f'  løkke {a:.2f}-{b:.2f} likhet {v:.2f}'
        else:
            x = x[:int(sek * RATE)]
            f0 = int(min(0.5, sek * 0.35) * RATE)
            x[-f0:] *= (np.linspace(1, 0, f0) ** 2)[:, None]
        if id in METNING:
            x = mett(x, METNING[id])
        x = x * (0.11 / styrke(x, 1.2 if går else 0.6))
        print(f'  {id} {n:4} {fin:6.2f}{merk}')
        ut.append((fin, x, l))
    return sorted(ut, key=lambda t: t[0])


def skriv(id, lyder):
    """Legger lydene etter hverandre og gir tilbake hvor hver av dem starter."""
    topp = max(np.abs(x).max() for x in lyder)
    luft = np.zeros((int(LUFT * RATE), lyder[0].shape[1]))
    biter, hvor, nå = [], [], 0
    for x in lyder:
        biter += [luft, x * 0.92 / topp]
        nå += len(luft)
        hvor.append((nå / RATE, len(x) / RATE))
        nå += len(x)
    wav = os.path.join(LAGER, id + '.wav')
    sf.write(wav, np.concatenate(biter + [luft]), RATE)
    kanaler = lyder[0].shape[1]
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '128k' if kanaler == 2 else '80k', '-map_metadata', '-1', os.path.join(UT, id + '.mp3')], check=True)
    print(f'{id}: {len(lyder)} lyder, {nå / RATE:.0f} s, {os.path.getsize(os.path.join(UT, id + ".mp3")) // 1024} kB')
    return hvor


def trommer():
    lyder, info = [], []
    for tromme, (mikrofoner, lag, varianter, sek) in SETT.items():
        for nr, vl in enumerate(lag):
            for rr in range(1, varianter + 1):
                deler = []
                for vekt, sti in mikrofoner:
                    mappe = 'Samples/' + os.path.dirname(sti)
                    f = [f for f in finn(R, f'{mappe}/*_vl{vl}_rr{rr}.flac')][0]
                    deler.append((vekt, hent(R, f)))
                n = min(len(d) for _, d in deler)
                x = sum(v * (np.repeat(d[:n], 2, axis=1) if d.shape[1] == 1 else d[:n, :2]) for v, d in deler)
                x = trim(x, 0)[:int(sek * RATE)]
                if tromme in STUDIO:
                    for b in STUDIO[tromme][0]:
                        x = løft(x, *b)
                    x = mett(x, STUDIO[tromme][1])
                f0 = int(len(x) * 0.4)
                x[-f0:] *= (np.linspace(1, 0, f0) ** 2)[:, None]
                lyder.append(x * 0.9 / np.abs(x).max())
                info.append((tromme, nr / max(1, len(lag) - 1) if len(lag) > 1 else 1))
    return [[t, round(l, 2), round(a, 4), round(b, 3)] for (t, l), (a, b) in zip(info, skriv('trommer', lyder))]


kart = {}
if os.path.exists(KART):
    kart = json.loads(re.search(r'/\* data \*/ (\{.*\})', open(KART).read(), re.S)[1])
for id in BARE or [*INSTR, 'trommer']:
    if id == 'trommer':
        kart[id] = trommer()
        continue
    ferdig = toner(id)
    hvor = skriv(id, [x for _, x, _ in ferdig])
    kart[id] = [[round(p, 3), round(a, 4), round(b, 3)] + ([round(l[0], 5), round(l[1], 5)] if l else []) for (p, _, l), (a, b) in zip(ferdig, hvor)]
with open(KART, 'w') as f:
    f.write('/* Laget av scripts/lyd-instrumenter/lag.py. Ikke rediger for hånd.\n   Toner: [tone, start, lengde, løkke fra, løkke til]. Trommer: [tromme, styrke, start, lengde]. Alt i sekunder. */\n\n')
    f.write('// prettier-ignore\nexport const SAMPLE_MAP: Record<string, number[][]> = /* data */ ' + json.dumps(kart, separators=(', ', ': ')) + ';\n')
