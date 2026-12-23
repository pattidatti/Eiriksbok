"""Leser storfilm/rendre.json og deler filmen i biter til GitHub Actions. --stemme skriver adressen til opptaket."""
import json, sys; from pathlib import Path
R = Path(__file__).resolve().parent.parent; o = json.load(open(R / 'rendre.json')); tl = json.load(open(R / 'filmer' / o['film'] / 'data/tidslinje.json'))
if '--stemme' in sys.argv: print(f"https://eiriksbok-lyd.eiriksbok.workers.dev/film/{o['stemme']}/{tl['lyd']}"); sys.exit()
k = o.get('biter', 48); N = round(tl['slutt'] * 24); g = [round(i * N / k) for i in range(k + 1)]
print(f"film={o['film']}\nn={o.get('n', 10)}\nantall={k}\nbiter=" + json.dumps([dict(nr=f'{i:03}', fra=g[i] / 24, til=g[i + 1] / 24) for i in range(k)]))
