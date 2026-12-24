"""Legger pustepauser inn i tidslinja uten å endre manus eller opptak. python motor/pust.py <film> 1:2.6,3:2.8  (sekunder etter replikk nr). Kan kjøres på nytt."""
import json, sys; from pathlib import Path
p = Path(__file__).parent.parent / 'filmer' / sys.argv[1] / 'data/tidslinje.json'; d = json.load(open(p)); gml = {int(k): v for k, v in d.get('pust', {}).items()}; ny = {int(k): float(v) for k, v in (x.split(':') for x in sys.argv[2].split(','))}; s = 0
for r in d['replikker']: r['start'] = round(r['start'] + s, 3); r['slutt'] = round(r['slutt'] + s, 3); s += ny.get(r['nr'], 0) - gml.get(r['nr'], 0)
d['slutt'] = round(d['slutt'] + s, 3); d['pust'] = ny; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1); tale = sum(r['slutt'] - r['start'] for r in d['replikker']); print(sys.argv[1], d['slutt'], 's, tale', round(tale / d['slutt'] * 100), '%', [(r['nr'], r['start'], r['slutt']) for r in d['replikker']])
