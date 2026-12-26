"""Målbare krav til en storfilm. python motor/porter.py <film> [video.mp4]   Uten video sjekkes bare manus og tidslinje. Prøver uten eget manus slipper kravet til lengde. Rødt gir feilkode.
Grensene kommer av eierens tilbakemeldinger: 3-5 minutter, lange innstillinger, driv, og aldri hvitt blink eller svart mellom scener.
Bevegelse under tale er målt på fire filmer: de to eieren syntes var trege, hadde median 1,1 og 2,8. Prøven eieren likte, hadde 10,7."""
import json, os, re, subprocess, sys; from pathlib import Path
F = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[1]; rodt = []; M = json.loads((F / 'manus.json').read_text('utf8')) if (F / 'manus.json').exists() else {}; NY = bool(M) and not (M.get('stum') or M.get('format') == 'klipp'); ROLIG = M.get('tone') == 'rolig'; STUM = (F / 'manus.json').exists() and json.loads((F / 'manus.json').read_text('utf8')).get('stum'); KLIPP = (F / 'manus.json').exists() and json.loads((F / 'manus.json').read_text('utf8')).get('format') == 'klipp'  # korte klipp (KANALRUTINE.md) har egne grenser
def port(ok, navn, verdi): print('OK  ' if ok else 'RØD ', navn, verdi); ok or rodt.append(navn)
if (F / 'manus.json').exists():
    R = [r for s in json.loads((F / 'manus.json').read_text('utf8'))['scener'] for r in s['replikker']]; tekst = ' '.join(r['si'] for r in R); n = len(tekst.split())
    port(n <= 90 if STUM else 60 <= n <= 230 if KLIPP else 400 <= n <= 580 if NY else 350 <= n <= 550, f"ord i manus ({'høyst 90' if STUM else '60-230' if KLIPP else '400-580' if NY else '350-550'}):", n); port(not re.search('[–—]', tekst), 'ingen tankestrek i manus', ''); port(max(len(r['si'].split()) for r in R) <= 30, 'lengste replikk (høyst 30 ord):', max(len(r['si'].split()) for r in R))
if (F / 'data/tidslinje.json').exists():
    d = json.loads((F / 'data/tidslinje.json').read_text('utf8')); R = d['replikker']; L = d['slutt']; tale = sum(r['slutt'] - r['start'] for r in R) / L; p = [b['start'] - a['slutt'] for a, b in zip(R, R[1:])]; lange = sum(x >= 3 for x in p)
    if (F / 'manus.json').exists(): port(30 <= L <= 110 if KLIPP else 180 <= L <= 300, f"lengde i sekunder ({'30-110' if KLIPP else '180-300'}):", round(L))
    if NY: lav = .65 if ROLIG else .72; port(lav <= tale <= .86, f'andel tale ({lav:.0%}-86%):', f'{tale:.0%}'); port(1 <= lange <= 6, 'pauser på minst 3 s (1-6 i hele filmen):', lange)
    else: port(tale <= (.85 if KLIPP else .70), f"andel tale (høyst {85 if KLIPP else 70} %):", f'{tale:.0%}'); KLIPP or port(lange >= L // 60, 'pauser på minst 3 s (én per minutt):', lange)
if len(sys.argv) > 2:
    import numpy as np
    r = subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-i', sys.argv[2], '-vf', 'fps=24,scale=64:36:flags=area,format=rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout; a = np.frombuffer(r, np.uint8).reshape(-1, 36 * 64, 3).astype(np.int16); T = len(a) / 24
    d = np.abs(np.diff(a, axis=0)).mean((1, 2)); lok = np.array([np.median(d[max(0, i - 6):i + 7]) for i in range(len(d))]); klipp = [(i + 1) / 24 for i in range(len(d)) if d[i] > 14 and d[i] > 4 * lok[i] + 3 and d[i] == d[max(0, i - 5):i + 6].max()]; s = np.diff([0, *klipp, T])
    port(T / len(s) >= (5 if KLIPP else 10), f"snitt per innstilling (minst {5 if KLIPP else 10} s):", f'{T / len(s):.1f} s, {len(klipp)} harde klipp ved {[round(x, 1) for x in klipp]}'); port(s.min() >= (2.5 if KLIPP else 4), f"korteste innstilling (minst {2.5 if KLIPP else 4} s):", f'{s.min():.1f} s')
    lys = a.max(2); midt = np.arange(len(a)); midt = (midt > 24 * 2) & (midt < len(a) - 24 * 4); lav, hoy = np.percentile(lys, 5, axis=1), np.percentile(lys, 98, axis=1); tid = lambda m: sorted({round(float(i) / 24) for i in np.where(m & midt)[0]})
    port(not tid(hoy < 28), 'svart bilde midt i filmen, ved sekund:', tid(hoy < 28)); port(not tid(lav > 235), 'hvitt bilde midt i filmen, ved sekund:', tid(lav > 235))
    if NY and (F / 'data/tidslinje.json').exists():
        b = a[::6]; e = np.abs(b[4:] - b[:-4]).mean((1, 2)); h = [x for r in R if len(x := e[int(r['start'] * 4):max(int(r['start'] * 4) + 1, int(r['slutt'] * 4) - 3)])]; topp = np.array([x.max() for x in h]); med = float(np.median(np.concatenate(h))); g, k = (1.5, .6) if ROLIG else (4, .85)
        andel = float((topp > 6).mean()); slakk = not ROLIG and (med >= g or andel >= k)  # ett av tallene kan være litt lavt, se KONTROLL.md
        port(med >= (3 if slakk else g), f'bevegelse i bildet mens stemmen snakker (minst {g}, eller 3 når det andre tallet er i orden):' if not ROLIG else f'bevegelse i bildet mens stemmen snakker (minst {g}):', f'{med:.1f}'); port(andel >= (.7 if slakk else k), f'replikker der noe tydelig skjer i bildet (minst {k:.0%}, eller 70% når det andre tallet er i orden):' if not ROLIG else f'replikker der noe tydelig skjer i bildet (minst {k:.0%}):', f'{andel:.0%}, for stille ved sekund {[round(r["start"]) for r, x in zip(R, topp) if x <= 6]}')
    st = m = 0
    for x in d: st = st + 1 if x < .02 else 0; m = max(m, st)
    port(m < 24 * 3, 'lengste helt stille bilde (under 3 s):', f'{m / 24:.1f} s')
if rodt: sys.exit('Ikke godkjent: ' + '; '.join(rodt))
