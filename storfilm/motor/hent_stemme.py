"""Henter opptaket av stemmen til en film. python hent_stemme.py <film> <ut>   Tom fil hvis filmen er uten stemme.
Er stemmen satt sammen av flere opptak, står resten i "lyd_mer" i tidslinja. De legges etter hverandre, og "fra"/"til" på replikkene regner fra starten av det første."""
import json, os, subprocess, sys, urllib.request; from pathlib import Path
F = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[1]; ut = Path(sys.argv[2]); tl = json.loads((F / 'data/tidslinje.json').read_text('utf8')); o = json.loads((F / 'rendre.json').read_text('utf8')) if (F / 'rendre.json').exists() else {}
def ffmpeg():
    if os.environ.get('FFMPEG'): return os.environ['FFMPEG']
    import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
def hent(navn):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(f"https://eiriksbok-lyd.eiriksbok.workers.dev/film/{o.get('stemme', 'storfilm')}/{navn}", headers={'User-Agent': 'storfilm'}), timeout=60).read()
        except OSError:
            if i == 3: raise
if not tl['lyd']: ut.write_bytes(b''); sys.exit()
deler = [hent(n) for n in [tl['lyd'], *tl.get('lyd_mer', [])]]
if len(deler) == 1: ut.write_bytes(deler[0])
else:
    pcm = b''.join(subprocess.run([ffmpeg(), '-loglevel', 'error', '-i', '-', '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], input=d, stdout=subprocess.PIPE, check=True).stdout for d in deler)
    subprocess.run([ffmpeg(), '-loglevel', 'error', '-y', '-f', 's16le', '-ac', '1', '-ar', '24000', '-i', '-', '-f', 'wav', str(ut)], input=pcm, check=True)
print(sys.argv[1], len(deler), 'opptak')
