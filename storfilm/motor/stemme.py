"""Leser inn manuset til en storfilm (filmer/<film>/manus.json) med samme stemme, regi og kvote som scripts/film-lyd/lag_lyd.py.
Legger film/storfilm/<film>.json og mp3-en i R2. Hopper over manus som alt er lest inn. python motor/stemme.py <film> [--bare-telle]. Bare den ene filmen: ellers kunne en endret regi lest inn alle filmene på nytt og brukt opp kvoten.
Bytter stemmen klang underveis (stemmesjekk.py), leses filmen inn én gang til, og det jevneste opptaket beholdes. Vil du ha et nytt opptak av samme manus: øk "opptak" (1, 2 ...) i manus.json.
Manus: {"tittel", "kilde": "/fag/emne/artikkel", "scener": [{"id", "replikker": [{"si", "uttale"?}]}]}"""
import json, sys, urllib.error, urllib.request; from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'scripts/film-lyd')); import lag_lyd as L; import stemmesjekk
LYD = 'https://eiriksbok-lyd.eiriksbok.workers.dev/film/storfilm/'
def lagret(film):
    try: return json.load(urllib.request.urlopen(urllib.request.Request(f'{LYD}{film}.json', headers={'User-Agent': 'storfilm'}), timeout=30))
    except urllib.error.HTTPError as e:
        if e.code == 404: return {}
        raise
M = [(p.parent.name, json.loads(p.read_text('utf8'))) for p in [R / 'storfilm/filmer' / sys.argv[1] / 'manus.json']]; G = {f: lagret(f) for f, _ in M}; mangler = [(f, m) for f, m in M if G[f].get('hash') != L.fingeravtrykk(L.replikker(m)) or G[f].get('opptak', 1) < m.get('opptak', 1)]
if '--bare-telle' in sys.argv: print(len(mangler)); sys.exit()
lager = L.R2(); feil = []
for film, m in mangler:
    kvote = L.Kvote(lager); rs = L.replikker(m); print(film, len(L.filmtekst(rs)), 'tegn', kvote.brukt(), 'opptak brukt i dag', flush=True)
    best = None
    for forsok in range(2):
        try: pcm = L.tts(L.filmtekst(rs))
        except L.KvoteBrukt:
            kvote.noter(L.KVOTE)
            if best: break
            sys.exit('Dagens opptak er brukt opp. Kvoten nullstilles ved midnatt i California (08 UTC om vinteren). Kjør jobben på nytt da.')
        except L.UtenLyd as e: kvote.noter(kvote.brukt() + 1); feil.append(f'{film}: {e}') if not best else None; break
        kvote.noter(kvote.brukt() + 1); data, mp3 = L.lag_film(f'storfilm/{film}', m, pcm); styrke, nr = stemmesjekk.skifte(mp3, data['replikker'], L.ffmpeg()); data['skifte'] = styrke; data['opptak'] = m.get('opptak', 1)
        print(f'  stemmeskifte {styrke} ved replikk {nr} (grense {stemmesjekk.GRENSE})', flush=True)
        if not best or styrke < best[0]['skifte']: best = (data, mp3)
        if styrke <= stemmesjekk.GRENSE or kvote.brukt() >= L.KVOTE: break
    if not best: continue
    data, mp3 = best
    if data['skifte'] > stemmesjekk.GRENSE: feil.append(f"{film}: stemmen bytter klang underveis ({data['skifte']}). Opptaket er lagret, men øk \"opptak\" i manus.json og prøv igjen")
    for ut, r in zip(data['replikker'], (r for s in m['scener'] for r in s['replikker'])): ut['si'] = r['si']
    lager.skriv(f"film/storfilm/{data['lyd']}", mp3, 'audio/mpeg'); L.skriv_json(lager, f'film/storfilm/{film}.json', data); print('  ferdig:', round(data['varighet']), 's', flush=True)
if feil: sys.exit('Feil med stemmen: ' + '; '.join(feil))
