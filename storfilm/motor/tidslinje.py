"""Lager data/tidslinje.json fra den innspilte stemmen. python motor/tidslinje.py <fag/emne/artikkel> <film> [0-5,13-18]
Tallene er hvilke replikker som skal med (fra og med, til og med). Uten dem tas hele filmen."""
import json, sys, urllib.request; from pathlib import Path
LYD = 'https://eiriksbok-lyd.eiriksbok.workers.dev/film/'; START, HOPP, HALE = 2.0, 1.4, 3.5
def lag(kilde, valg=None):
    d = json.load(urllib.request.urlopen(urllib.request.Request(f'{LYD}{kilde}.json', headers={'User-Agent': 'storfilm'}), timeout=30)); R = d['replikker']
    ix = [i for v in valg.split(',') for i in range(int(v.split('-')[0]), int(v.split('-')[-1]) + 1)] if valg else range(len(R)); ut, t, forrige = [], START, None
    for i in ix:
        r = R[i]
        if forrige is not None: t += max(0, r['start'] - R[forrige]['slutt']) if i == forrige + 1 else HOPP
        L = r['slutt'] - r['start']; ut.append(dict(nr=i, si=r.get('si', r['tekst']), start=round(t, 3), slutt=round(t + L, 3), fra=r['start'], til=r['slutt'])); t += L; forrige = i
    return dict(lyd=d['lyd'], slutt=round(t + HALE, 2), replikker=ut)
if __name__ == '__main__':
    ut = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[2] / 'data/tidslinje.json'; tl = lag(sys.argv[1], *sys.argv[3:4]); ut.parent.mkdir(parents=True, exist_ok=True)
    ut.write_text(json.dumps(tl, ensure_ascii=False, indent=1) + '\n', encoding='utf8'); [print(i, r['start'], r['slutt'], r['si']) for i, r in enumerate(tl['replikker'])]; print('slutt', tl['slutt'])
