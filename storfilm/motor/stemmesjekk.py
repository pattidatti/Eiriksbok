"""Finner opptak der fortelleren høres ut som en annen person fra et sted og ut. python motor/stemmesjekk.py <opptak.mp3> <tider.json>
Hver replikk får et klangavtrykk (MFCC). Målet er hvor ulike replikkene før og etter det verste skillet er, i forhold til vanlig variasjon.
Stillehavet, der eieren hørte et bytte ved «I 1976 ble det prøvd», får 1,31. Alle andre opptak i desember 2026 (244 målt) lå på 0,79 eller lavere.
Grensen var 1,0 til «Datamaskinen og internettet» fikk 1,11 og eieren ikke syntes det gjorde noe. Den ble da hevet til 1,2 (27. desember 2026)."""
import json, subprocess, sys; import numpy as np
GRENSE = 1.2; SR, N = 16000, 1024
_mel = np.linspace(2595 * np.log10(1 + 100 / 700), 2595 * np.log10(1 + 6500 / 700), 30); _P = 700 * (10 ** (_mel / 2595) - 1); _f = np.fft.rfftfreq(N, 1 / SR)
_FB = np.array([np.interp(_f, _P[i:i + 3], [0, 1, 0]) for i in range(28)]); _DCT = np.cos(np.pi / 28 * np.outer(np.arange(1, 14), np.arange(28) + .5))
def skifte(mp3: bytes, replikker: list, ffmpeg='ffmpeg') -> tuple[float, int]:
    """(styrke, nummeret på første replikk etter skiftet). Styrke over GRENSE betyr at stemmen bytter."""
    r = subprocess.run([ffmpeg, '-loglevel', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], input=mp3, capture_output=True, check=True).stdout; x = np.frombuffer(r, np.int16) / 32768; V, nr = [], []
    for i, q in enumerate(replikker):
        y = x[int(q['start'] * SR):int(q['slutt'] * SR)]
        if len(y) < SR: continue
        f = np.lib.stride_tricks.sliding_window_view(y, N)[::256]; e = np.sqrt((f ** 2).mean(1)); f = f[e > np.percentile(e, 40)]
        V.append((np.log(np.abs(np.fft.rfft(f * np.hanning(N))) ** 2 @ _FB.T + 1e-7) @ _DCT.T / 28).mean(0)); nr.append(i)
    if len(V) < max(8, len(replikker) // 2): raise ValueError(f'Fant lyd i bare {len(V)} av {len(replikker)} replikker. Er fila lesbar? Gi den mp3 eller wav, ikke mp4.')
    M, best = np.array(V), (0.0, 0)
    for c in range(4, len(M) - 3):
        A, B = M[:c], M[c:]; sd = np.sqrt((A.var(0) * len(A) + B.var(0) * len(B)) / len(M)) + .02
        d = float(np.sqrt((((A.mean(0) - B.mean(0)) / sd) ** 2).mean()) * np.sqrt(len(A) * len(B)) / len(M) * 2)
        if d > best[0]: best = (round(d, 2), nr[c])
    return best
if __name__ == '__main__':
    import os; print(*skifte(open(sys.argv[1], 'rb').read(), json.load(open(sys.argv[2]))['replikker'], os.environ.get('FFMPEG', 'ffmpeg')))
