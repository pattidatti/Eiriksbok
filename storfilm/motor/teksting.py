"""Teksting av en film: .vtt og .srt, og et felt til å legge under bildet. python teksting.py <tidslinje.json> <ut-mappe>"""
import json, re, sys
from pathlib import Path
def biter(replikker, maks=84):
    """Én tekst om gangen, delt ved setning, så ved komma, med tid etter lengde."""
    ut = []
    for r in replikker:
        d = []
        for x in re.split(r'(?<=[.!?:]) (?=[A-ZÆØÅ])', r['si']):
            while len(x) > maks:
                k = [m.end() for m in re.finditer(r', | (?=og |men |som |hvis |så )', x) if 25 < m.end() < len(x) - 18]
                k = min(k, key=lambda q: abs(q - len(x) / 2)) if k else x.rfind(' ', 0, len(x) // 2 + 8) + 1
                d.append(x[:k].strip()); x = x[k:].strip()
            d.append(x)
        s = []
        for x in d: # korte setninger slås sammen
            if s and len(s[-1]) + len(x) < 60 and (len(x) < 16 or len(s[-1]) < 16): s[-1] += ' ' + x
            else: s.append(x)
        tot = sum(map(len, s)); t = r['start']; L = r['slutt'] - t
        for j, x in enumerate(s): e = t + L * len(x) / tot; ut.append([round(t, 3), round(e + (.3 if j == len(s) - 1 else 0), 3), x]); t = e
    for a, b in zip(ut, ut[1:]): a[1] = min(a[1], b[0])
    return ut
def tid(t, k): return f'{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02}{k}{min(999, int(round(t % 1 * 1000))):03}'
def skriv(tl, ut):
    b = biter(tl['replikker']); ut = Path(ut); ut.mkdir(parents=True, exist_ok=True)
    (ut / 'tekst.vtt').write_text('WEBVTT\n\n' + '\n'.join(f"{tid(a, '.')} --> {tid(c, '.')}\n{x}\n" for a, c, x in b), encoding='utf8'); (ut / 'tekst.srt').write_text('\n'.join(f"{i}\n{tid(a, ',')} --> {tid(c, ',')}\n{x}\n" for i, (a, c, x) in enumerate(b, 1)), encoding='utf8'); return b
def felt(tl, ut, B=1920, H=168):
    """Bilder av tekstfeltet pluss en ffmpeg-liste med varighet."""
    from PIL import Image, ImageDraw, ImageFont; from fontTools.ttLib import TTFont
    ut = Path(ut); f = TTFont(Path(__file__).parent / 'fonter/EBG-500.woff2'); f.flavor = None; f.save(ut / 'f.ttf'); fnt = ImageFont.truetype(str(ut / 'f.ttf'), 54); liste, sist, n = [], 0., 0
    def bilde(x, navn):
        im = Image.new('RGB', (B, H), (9, 11, 15)); d = ImageDraw.Draw(im); l = [x]
        if d.textlength(x, fnt) > B - 160: o = x.split(); k = min(range(1, len(o)), key=lambda q: abs(d.textlength(' '.join(o[:q]), fnt) - d.textlength(' '.join(o[q:]), fnt))); l = [' '.join(o[:k]), ' '.join(o[k:])]
        for i, q in enumerate(l): d.text((B / 2, H / 2 + (i - (len(l) - 1) / 2) * 64), q, font=fnt, fill=(246, 240, 228), anchor='mm')
        im.save(ut / navn)
    bilde('', 'tom.png')
    for a, c, x in biter(tl['replikker']):
        if a - sist > .001: liste.append(('tom.png', a - sist))
        bilde(x, f't{n:03}.png'); liste.append((f't{n:03}.png', c - a)); sist = c; n += 1
    liste.append(('tom.png', tl['slutt'] - sist)); (ut / 'felt.txt').write_text(''.join(f"file '{p}'\nduration {d:.3f}\n" for p, d in liste) + "file 'tom.png'\n"); return ut / 'felt.txt'
if __name__ == '__main__': [print(*x) for x in skriv(json.load(open(sys.argv[1])), sys.argv[2])]
