"""Tidslinje til et klipp uten stemme. python motor/stum.py <film>   Bruker ikke stemmekvoten.
manus.json har "stum": true, "lengde": 45, og hver replikk har "si" (teksten under bildet, for eksempel «[bølger mot stranda]» eller «Hvem er de?»), "fra" og "til" i sekunder."""
import json, sys; from pathlib import Path
F = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[1]; m = json.loads((F / 'manus.json').read_text('utf8')); R = [r for s in m['scener'] for r in s['replikker']]
if not m.get('stum'): sys.exit('manus.json mangler "stum": true')
for a, b in zip(R, R[1:] + [{'fra': m['lengde']}]):
    if not 0 <= a['fra'] < a['til'] <= b['fra']: sys.exit(f"Tidene går ikke opp ved «{a['si']}»")
    if a['til'] - a['fra'] < max(1.2, len(a['si']) / 17): sys.exit(f"«{a['si']}» står for kort tid til å leses")
(F / 'data').mkdir(exist_ok=True); (F / 'data/tidslinje.json').write_text(json.dumps(dict(lyd='', slutt=m['lengde'], replikker=[dict(nr=i, si=r['si'], start=r['fra'], slutt=r['til'], fra=r['fra'], til=r['til']) for i, r in enumerate(R)]), ensure_ascii=False, indent=1) + '\n', 'utf8'); print(len(R), 'tekster,', m['lengde'], 's')
