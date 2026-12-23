"""Setter sammen bitene, lyden og tekstingen. python monter.py <film> <bit-mappe> <miks.wav> <ut-mappe>"""
import json, os, re, subprocess, sys; from pathlib import Path
import teksting
FF = os.environ.get('FFMPEG', 'ffmpeg'); film, biter, lyd, ut = sys.argv[1], Path(sys.argv[2]), sys.argv[3], Path(sys.argv[4]); ut.mkdir(parents=True, exist_ok=True)
tl = json.load(open(Path(__file__).parent.parent / 'filmer' / film / 'data/tidslinje.json')); teksting.skriv(tl, ut); t = ut / 'felt'; t.mkdir(exist_ok=True); liste = teksting.felt(tl, t)
b = sorted(biter.rglob('[0-9][0-9][0-9].mp4')); n = int(os.environ.get('ANTALL', len(b))); assert len(b) == n, f'{len(b)} av {n} biter'
(ut / 'biter.txt').write_text(''.join(f"file '{x.resolve()}'\n" for x in b)); H = lambda *a: subprocess.run([FF, '-loglevel', 'error', '-y', *map(str, a)], check=True)
F = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart']; inn = ['-f', 'concat', '-safe', 0, '-i', ut / 'biter.txt', '-i', lyd]
H(*inn, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', 21, '-maxrate', '4800k', '-bufsize', '9600k', '-tune', 'film', '-g', 96, *F, '-b:a', '192k', ut / 'film-1080.mp4')
H(*inn, '-f', 'concat', '-safe', 0, '-i', liste, '-filter_complex', '[0:v]scale=1280:720:flags=lanczos,split[a][b];[2:v]fps=24,scale=1280:112:flags=lanczos,format=yuv420p[c];[b][c]vstack=shortest=1[d]', '-map', '[a]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', 23, '-maxrate', '2800k', '-bufsize', '5600k', '-tune', 'film', '-g', 96, *F, '-b:a', '160k', ut / 'film-720.mp4', '-map', '[d]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', 23, '-maxrate', '2800k', '-bufsize', '5600k', '-tune', 'film', *F, '-b:a', '160k', ut / 'film-720-med-tekst.mp4')
for f in sorted(ut.glob('film-*.mp4')): r = subprocess.run([FF, '-i', f], capture_output=True, text=True).stderr; d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r); s = int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]); print(f.name, round(s, 2), 's', f.stat().st_size // 10**6, 'MB'); assert abs(s - tl['slutt']) < .3, 'feil lengde'
