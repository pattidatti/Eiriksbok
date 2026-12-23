"""Finner hopp i bildet: endringer mellom to bilder som er mye større enn rundt dem. python kontroll.py <mp4...>  (i rekkefølge)"""
import os, subprocess, sys, numpy as np
FF = os.environ.get('FFMPEG', 'ffmpeg'); d, forrige, n, lum = [], None, 0, []
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-i', f, '-vf', 'scale=160:90:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, check=True).stdout, np.uint8).reshape(-1, 90, 160).astype(np.int16)
    if forrige is not None: x = np.concatenate([forrige[None], x])
    d += list(np.abs(np.diff(x, axis=0)).mean((1, 2))); lum += list(x.mean((1, 2))); forrige = x[-1]
d = np.array(d); rundt = np.array([np.median(np.r_[d[max(0, i - 6):i], d[i + 1:i + 7]]) for i in range(len(d))]); print(len(d) + 1, 'bilder', round((len(d) + 1) / 24, 2), 's')
print('hopp:', [(round((i + 1) / 24, 2), round(float(d[i]), 1), round(float(rundt[i]), 2)) for i in np.where((d > 1.5) & (d > 4 * rundt + .5))[0]] or 'ingen')
print('mest bevegelse:', [(round((i + 1) / 24, 1), round(float(d[i:i + 24].mean()), 2)) for i in sorted(range(0, len(d) - 24, 24), key=lambda i: -d[i:i + 24].mean())[:8]])
