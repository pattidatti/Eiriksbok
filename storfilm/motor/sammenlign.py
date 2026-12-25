"""Sammenligner den ferdige videoen fra GitHub med bilder tegnet i denne økta, ett hvert andre sekund. Finner figurer som henger igjen, lag som mangler og andre feil som bare oppstår hos GitHub.
python motor/sammenlign.py <film> [video.mp4] [--ut avvik.png] [--hver 2]   Uten video hentes den fra nettsiden. UTEN_GPU=1 uten skjermkort. Rød (1) når et bilde avviker mer enn GRENSE.
Målet er det største avviket i lysstyrke (0-255) i en rute på 40 x 30 punkter, så korn i bildet og komprimering ikke teller."""
import json, os, subprocess, sys, tempfile; from concurrent.futures import ThreadPoolExecutor; from pathlib import Path; import numpy as np
M = Path(__file__).resolve().parent; FF = os.environ.get('FFMPEG', 'ffmpeg'); GRENSE = 18; W, H, R = 480, 270, 30
def flagg(k, d): return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
def raa(*inn): return np.frombuffer(subprocess.run([FF, '-loglevel', 'error', *inn, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, check=True).stdout, np.uint8)
if __name__ == '__main__':
    film = sys.argv[1]; hver = float(flagg('--hver', 2)); F = M.parent / 'filmer' / film; video = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else f'https://eiriksbok-lyd.eiriksbok.workers.dev/video/{film}/film.mp4'
    slutt = json.loads((F / 'data/tidslinje.json').read_text('utf8'))['slutt']; steg = round(hver * 24); nr = list(range(12, int(slutt * 24) - 12, steg)); n = json.loads((F / 'rendre.json').read_text('utf8')).get('n', 1)
    V = raa('-headers', 'User-Agent: storfilm\r\n', '-i', video, '-vf', f"select='gte(n,12)*not(mod(n-12,{steg}))',scale={W}:{H}:flags=area", '-fps_mode', 'passthrough') if video.startswith('http') else raa('-i', video, '-vf', f"select='gte(n,12)*not(mod(n-12,{steg}))',scale={W}:{H}:flags=area", '-fps_mode', 'passthrough')
    V = V.reshape(-1, H, W, 3)[:len(nr)]; nr = nr[:len(V)]
    def lag(del_):  # tegner noen av bildene. kol=1: ett bilde under det andre, med fire punkter mellom
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['node', str(M / 'render.mjs'), film, 'bilder', ','.join(str(i / 24) for i in del_), '--w', str(W), '--n', str(n), '--kol', '1', '--ut', f'{d}/a.png'], check=True, stdout=subprocess.DEVNULL)
            x = raa('-i', f'{d}/a.png').reshape(-1, W, 3); return np.stack([x[i * (H + 4):i * (H + 4) + H] for i in range(len(del_))])
    with ThreadPoolExecutor(3) as p: L = np.concatenate(list(p.map(lag, [nr[i:i + 40] for i in range(0, len(nr), 40)])))
    lys = lambda x: (x @ np.array([.299, .587, .114])).reshape(len(x), H // R, R, W // 40, 40).mean((2, 4)); avvik = np.abs(lys(V.astype(np.float32)) - lys(L.astype(np.float32))).max((1, 2)); verst = np.argsort(-avvik)[:8]
    print(len(nr), 'bilder. Avvik: median', round(float(np.median(avvik)), 1), 'størst', [(round(nr[i] / 24, 1), round(float(avvik[i]), 1)) for i in verst])
    ut = flagg('--ut', 'avvik.png'); par = np.concatenate([np.concatenate([V[i], L[i]], 1) for i in verst])
    subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W * 2}x{len(par)}', '-i', '-', '-frames:v', '1', ut], input=par.tobytes(), check=True); print('De åtte verste i', ut, '(videoen til venstre, denne økta til høyre)')
    if avvik.max() > GRENSE: sys.exit(f'AVVIK: {int((avvik > GRENSE).sum())} bilder er over {GRENSE}. Se på {ut}.')
