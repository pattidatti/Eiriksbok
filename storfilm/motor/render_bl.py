"""Rendrer en bit av en Blender-film og lager mp4 av den. python motor/render_bl.py <film> <fra s> <til s> <ut.mp4> [bredde] [prøver]
BLENDER peker på programmet. UTEN_GPU=1 bruker prosessoren (skyen). FPS leses fra film.py; bildene holdes så filmen blir 24 b/s."""
import os, re, shutil, subprocess, sys, tempfile, time; from pathlib import Path
R = Path(__file__).resolve().parent.parent; film, fra, til, ut = sys.argv[1], round(float(sys.argv[2]) * 24), round(float(sys.argv[3]) * 24), sys.argv[4]; bredde, prover = (sys.argv[5:] + ['1920', '20'][len(sys.argv[5:]):])[:2]
kode = R / 'filmer' / film / 'film.py'; fps = int(re.search(r'\bFPS = (\d+)', kode.read_text())[1]); d = Path(tempfile.mkdtemp()); t = time.time()
r = subprocess.run([os.environ.get('BLENDER', 'blender'), '--background', '--factory-startup', '--python-exit-code', '1', '--python', str(kode), '--', str(d), f'{fra}:{til}', bredde, prover], capture_output=True, text=True); print(*[l for l in r.stdout.splitlines() if l.startswith('FERDIG')], sep='\n')
if r.returncode: sys.exit((r.stdout + r.stderr)[-3000:])
for i, j in enumerate(range(fra, til)): (d / f'{i:05}.jpg').symlink_to(d / f'b{j * fps // 24:05}.jpg')
subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-y', '-framerate', '24', '-i', str(d / '%05d.jpg'), '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-g', '48', ut], check=True); n = len(list(d.glob('b*.jpg'))); shutil.rmtree(d); print(film, fra, til, n, 'bilder', round(time.time() - t), 's i alt')
