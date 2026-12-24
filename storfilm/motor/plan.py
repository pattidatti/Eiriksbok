"""Leser storfilm/rendre.json ("stemme" er mappa lyden ligger i, f.eks. historie/vikingtiden) og deler filmen i biter til GitHub Actions. --stemme skriver adressen til opptaket."""
import json, sys; from pathlib import Path
R = Path(__file__).resolve().parent.parent; o = json.load(open(R / 'rendre.json')); tl = json.load(open(R / 'filmer' / o['film'] / 'data/tidslinje.json'))
if '--stemme' in sys.argv: print(f"https://eiriksbok-lyd.eiriksbok.workers.dev/film/{o['stemme']}/{tl['lyd']}"); sys.exit()
k = o.get('biter', 128); N = round(tl['slutt'] * 24); g = [round(i * N / k) for i in range(k + 1)]; b = [(f'{i:03}', g[i], g[i + 1]) for i in range(k)]
# "gjenbruk": {"run": <id>, "mangler": [..], "del": 4} henter ferdige biter fra en tidligere kjøring og rendrer bare resten, delt finere.
j = o.get('gjenbruk') or {}; hentes = k - len(j['mangler']) if j else 0
if j: d = j.get('del', 4); b = [(f"{i:03}{'abcdefgh'[q]}", g[i] + round((g[i + 1] - g[i]) * q / d), g[i] + round((g[i + 1] - g[i]) * (q + 1) / d)) for i in j['mangler'] for q in range(d)]
print(f"film={o['film']}\nn={o.get('n', 10)}\nantall={len(b) + hentes}\ngjenbruk={j.get('run', '')}\nbiter=" + json.dumps([dict(nr=n, fra=x / 24, til=y / 24) for n, x, y in b]))
