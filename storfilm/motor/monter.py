"""Setter sammen bitene, lyden og tekstingen. python monter.py <film> <bit-mappe> <miks.wav> <ut-mappe>"""
import json, os, re, subprocess, sys; from pathlib import Path
import teksting
FF = os.environ.get('FFMPEG', 'ffmpeg'); film, biter, lyd, ut = sys.argv[1], Path(sys.argv[2]), sys.argv[3], Path(sys.argv[4]); ut.mkdir(parents=True, exist_ok=True)
tl = json.load(open(Path(__file__).parent.parent / 'filmer' / film / 'data/tidslinje.json')); teksting.skriv(tl, ut)
b = sorted((x for x in biter.rglob('*.mp4') if re.fullmatch(r'\d{3}[a-h]?', x.stem)), key=lambda x: x.stem); nye = {x.stem[:3] for x in b if len(x.stem) > 3}; b = [x for x in b if len(x.stem) > 3 or x.stem not in nye]; n = int(os.environ.get('ANTALL', len(b))); assert len(b) == n, f'{len(b)} av {n} biter'
(ut / 'biter.txt').write_text(''.join(f"file '{x.resolve()}'\n" for x in b)); H = lambda *a: subprocess.run([FF, '-loglevel', 'error', '-y', *map(str, a)], check=True)
F = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart']; inn = ['-f', 'concat', '-safe', 0, '-i', ut / 'biter.txt', '-i', lyd]
# Én fil for alle skjermer. 2,5 Mbit/s i full HD er skarpere enn 720p på samme størrelse (målt 2026-12-25), og lett nok for en Chromebook.
H(*inn, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', 24, '-maxrate', '2500k', '-bufsize', '5000k', '-tune', 'film', '-g', 96, *F, '-b:a', '160k', ut / 'film.mp4')
o = json.load(open(Path(__file__).parent.parent / 'filmer' / film / 'rendre.json')); mini = Path(__file__).parent.parent / 'filmer' / film / 'miniatyr.jpg'
if mini.exists(): (ut / 'plakat.jpg').write_bytes(mini.read_bytes())  # tegnet miniatyrbilde (motor/miniatyr.js)
else: H('-ss', o.get('plakat', tl['slutt'] / 3), '-i', ut / 'film.mp4', '-frames:v', 1, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', 3, ut / 'plakat.jpg')
for f in sorted(ut.glob('film.mp4')): r = subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr; d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r); s = int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]); print(f.name, round(s, 2), 's', f.stat().st_size // 10**6, 'MB'); assert abs(s - tl['slutt']) < .3, 'feil lengde'
