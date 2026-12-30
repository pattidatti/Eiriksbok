"""Fotstegene i Tåkelandet, satt sammen av ekte opptak (kilder/steg/KILDER.md). Trenger numpy, scipy og ffmpeg.

    python scripts/spill-lyd/taakelandet_steg.py

Skriver public/audio/taakelandet/steg.mp3 og legger «steg» inn i lydplan.json. De andre lydene røres ikke.
Stegene høres flere ganger i sekundet, så de skal være myke: ett slag, ingen susing på toppen, og treffet
helt først så det kommer når foten lander. Treverk og stein får et lag til, for bare det dype dunket
forsvinner på høyttalerne i en Chromebook.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

ROT = Path(__file__).resolve().parents[2]
KILDER = Path(__file__).resolve().parent / 'kilder/steg'
UT = ROT / 'public/audio/taakelandet/steg.mp3'
PLAN = ROT / 'src/features/taakelandet/lydplan.json'
SR = 44100
# Hvor sterkt hvert steg er (K-vektet energi, i dB). Alle underlagene skal høres like sterke ut
STYRKE = -15.0


def les(navn):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(KILDER / f'{navn}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                       capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).astype(float)
    x = x / np.abs(x).max()
    # Begynn akkurat der treffet kommer
    i = np.flatnonzero(np.abs(x) > .08)[0]
    return x[max(0, i - 44):]


def filt(x, lo=None, hi=None, orden=2):
    if lo:
        x = sosfilt(butter(orden, lo, 'highpass', fs=SR, output='sos'), x)
    if hi:
        x = sosfilt(butter(orden, hi, 'lowpass', fs=SR, output='sos'), x)
    return x


def klipp(x, ms, hale=.6):
    """Kutter etter ms millisekunder. Den siste delen (hale) dør mykt ut."""
    n = int(ms / 1000 * SR)
    x = np.pad(x[:n], (0, max(0, n - len(x))))
    k = int(n * hale)
    x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    x[:30] *= np.linspace(0, 1, 30)
    return x


def legg(*lag):
    """(lyd, styrke i dB) oppå hverandre."""
    n = max(len(x) for x, _ in lag)
    return sum(np.pad(x, (0, n - len(x))) * 10 ** (g / 20) for x, g in lag)


def lauv(i):
    """Et lite utsnitt der det rasler mest, som blir til strå rundt støvlene."""
    x = les(f'lauv{i}')
    n = int(.13 * SR)
    e = np.convolve(x ** 2, np.ones(n), 'valid')
    y = x[int(e.argmax()):][:n].copy()
    y *= np.sin(np.linspace(0, np.pi, len(y))) ** .7
    return filt(y / np.abs(y).max(), 600, 3800)


def gress(i):
    g = les(f'gress{i}')
    g = g + filt(g, 500, 2500) * .9  # raslingen må fram på små høyttalere
    return klipp(filt(g, 90, 5500), 190), lauv(i)


def lag_gress(i):
    g, r = gress(i)
    r = np.concatenate([np.zeros(int(.012 * SR)), r])
    return filt(legg((g, 0), (r, -17)), 80)


def lag_jord(i):
    # Sko på grus. Noen av opptakene har et smell til etter det første, det kuttes bort
    s = klipp(les(f'sko{i}'), 75 if i in (0, 4) else 130, .7)
    return filt(s, 110, 4500)


def lag_stein(i):
    bunn = klipp(les(f'betong{i}'), 110)
    bunn = bunn + filt(bunn, 350, 2000) * 1.5
    klakk = klipp(filt(les(f'sko{(i + 2) % 5}'), 1100, 5000), 45, .8)
    # Det er lite igjen etter filteret, så begge løftes til full topp før de blandes
    return filt(legg((bunn / np.abs(bunn).max(), 0), (klakk / np.abs(klakk).max(), -9)), 110, 6000)


def lag_tre(i):
    dunk = klipp(les(f'tre{i}'), 170)
    planke = klipp(les(f'bank{i}'), 140)
    return filt(legg((dunk, -7), (planke, -2)), 110, 3500)


def k_vekt(x):
    """Øret hører lyse toner bedre enn dype. Det samme filteret som LUFS bruker (BS.1770)."""
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], x)


def jevn(x):
    """Lik styrke på alle stegene, uten at toppen slår i taket."""
    for _ in range(3):
        x = x * 10 ** ((STYRKE - 10 * np.log10((k_vekt(x) ** 2).sum() / SR * 10)) / 20)
        x = np.tanh(x / .8) * .8
    return x


def main():
    plan, biter, t = {}, [np.zeros(int(.1 * SR))], .1
    for navn, f in (('gress', lag_gress), ('jord', lag_jord), ('stein', lag_stein), ('tre', lag_tre)):
        for i in range(5):
            x = jevn(f(i))
            plan[f'steg_{navn}{i + 1}'] = [round(t, 3), round(len(x) / SR, 3)]
            pause = np.zeros(int(.06 * SR))
            biter += [x, pause]
            t += (len(x) + len(pause)) / SR
    x = np.concatenate(biter)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1',
                    '-ar', '32000', '-codec:a', 'libmp3lame', '-b:a', '64k', str(UT)], input=x.astype(np.float32).tobytes(), check=True)
    alle = json.loads(PLAN.read_text())
    alle['steg'] = plan
    PLAN.write_text(json.dumps(alle) + '\n')
    subprocess.run(['npx', 'prettier', '--write', str(PLAN)], cwd=ROT, check=True, capture_output=True)
    print(f'{len(plan)} steg, {t:.1f} s, {UT.stat().st_size // 1024} kB')


if __name__ == '__main__':
    main()
