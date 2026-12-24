"""Leser inn manuset til en storfilm (filmer/<film>/manus.json) med samme stemme, regi og kvote som scripts/film-lyd/lag_lyd.py.
Legger film/storfilm/<film>.json og mp3-en i R2. Hopper over manus som alt er lest inn. python motor/stemme.py [--bare-telle]
Manus: {"tittel", "kilde": "/fag/emne/artikkel", "scener": [{"id", "replikker": [{"si", "uttale"?}]}]}"""
import json, sys, urllib.error, urllib.request; from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'scripts/film-lyd')); import lag_lyd as L
LYD = 'https://eiriksbok-lyd.eiriksbok.workers.dev/film/storfilm/'
def avtrykk(film):
    try: return json.load(urllib.request.urlopen(urllib.request.Request(f'{LYD}{film}.json', headers={'User-Agent': 'storfilm'}), timeout=30)).get('hash')
    except urllib.error.HTTPError as e:
        if e.code == 404: return None
        raise
M = [(p.parent.name, json.loads(p.read_text('utf8'))) for p in sorted((R / 'storfilm/filmer').glob('*/manus.json'))]; mangler = [(f, m) for f, m in M if avtrykk(f) != L.fingeravtrykk(L.replikker(m))]
if '--bare-telle' in sys.argv: print(len(mangler)); sys.exit()
lager = L.R2(); feil = []
for film, m in mangler:
    kvote = L.Kvote(lager); rs = L.replikker(m); print(film, len(L.filmtekst(rs)), 'tegn', kvote.brukt(), 'opptak brukt i dag', flush=True)
    try: pcm = L.tts(L.filmtekst(rs))
    except L.KvoteBrukt: kvote.noter(L.KVOTE); sys.exit('Dagens opptak er brukt opp. Kvoten nullstilles ved midnatt i California (08 UTC om vinteren). Kjør jobben på nytt da.')
    except L.UtenLyd as e: kvote.noter(kvote.brukt() + 1); feil.append(f'{film}: {e}'); continue
    kvote.noter(kvote.brukt() + 1); data, mp3 = L.lag_film(f'storfilm/{film}', m, pcm)
    for ut, r in zip(data['replikker'], (r for s in m['scener'] for r in s['replikker'])): ut['si'] = r['si']
    lager.skriv(f"film/storfilm/{data['lyd']}", mp3, 'audio/mpeg'); L.skriv_json(lager, f'film/storfilm/{film}.json', data); print('  ferdig:', round(data['varighet']), 's', flush=True)
if feil: sys.exit('Uten lyd: ' + '; '.join(feil))
