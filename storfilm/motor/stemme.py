"""Leser inn manuset til en storfilm (filmer/<film>/manus.json) med samme stemme, regi og kvote som scripts/film-lyd/lag_lyd.py.
Legger film/storfilm/<film>.json og mp3-en i R2. Hopper over manus som alt er lest inn. python motor/stemme.py <film> [--bare-telle]. Bare den ene filmen: ellers kunne en endret regi lest inn alle filmene på nytt og brukt opp kvoten.
Bytter stemmen klang underveis (stemmesjekk.py), leses filmen inn én gang til, og det jevneste opptaket beholdes.
Hele Eiriksbok har høyst EKSTRA slike omtak i døgnet, så de åtte andre opptakene alltid er til nye filmer. Alt som ikke er en films første opptak, er et omtak. Vil du ha et nytt opptak av samme manus: øk "opptak" (1, 2 ...) i manus.json.
Manus: {"tittel", "kilde": "/fag/emne/artikkel", "scener": [{"id", "replikker": [{"si", "uttale"?}]}]}"""
import json, sys, urllib.error, urllib.request; from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'scripts/film-lyd')); import lag_lyd as L; import stemmesjekk
# En youtuber har egen stemme og regi i manus.json. Uten dem brukes fortellerstemmen.
_m = json.loads((R / 'storfilm/filmer' / sys.argv[1] / 'manus.json').read_text('utf8')); 
if _m.get('stum'): print(0 if '--bare-telle' in sys.argv else 'Stumt klipp: ingen stemme og ingen kvote. Kjør motor/stum.py.'); sys.exit()
L.STEMME, L.REGI = _m.get('stemme', L.STEMME), _m.get('regi', L.REGI)
# To som snakker sammen (klipp): "stemmer": {"vert": {"stemme", "regi"}, "gjest": {...}} i manus.json, og "hvem": "vert" på hver replikk. Alt leses inn i ett opptak. Gemini tar høyst to stemmer.
S = _m.get('stemmer')
if S:
    if len(S) != 2: sys.exit('"stemmer" må ha nøyaktig to navn. Er det bare én som snakker, bruk "stemme" og "regi".')
    hvem = [r.get('hvem') for s in _m['scener'] for r in s['replikker']]; ukjent = set(hvem) - set(S)
    if ukjent or set(hvem) != set(S): sys.exit(f'Hver replikk må ha "hvem", og begge må si noe: {sorted(S)}. Fant {sorted(map(str, set(hvem)))}')
    L.STEMME = ' og '.join(v['stemme'] for v in S.values()); L.REGI = json.dumps([S, hvem], ensure_ascii=False, sort_keys=True)
def les_inn(rs):
    if not S: return L.tts(L.filmtekst(rs))
    return L.tts('', [{'type': 'text', 'text': r['tekst'], 'annotations': [{'type': 'speech_metadata', 'speaker': h, 'style': S[h]['regi']}]} for r, h in zip(rs, hvem)], {'speakers': [{'speaker': k, 'voice': v['stemme']} for k, v in S.items()]})
def skifte(mp3, rs):
    # Hver stemme sjekkes for seg. Med færre enn ti replikker er det for lite å måle på.
    ut = [(0.0, 0)]
    for k in S or [None]:
        nr = [i for i in range(len(rs)) if not S or hvem[i] == k]
        if S or _m.get('format') == 'klipp':
            if len(nr) < 10 or sum(rs[i]['slutt'] - rs[i]['start'] >= 1 for i in nr) < 8: continue
        d, i = stemmesjekk.skifte(mp3, [rs[i] for i in nr], L.ffmpeg()); ut.append((d, nr[i]))
    return max(ut)
LYD = 'https://eiriksbok-lyd.eiriksbok.workers.dev/film/storfilm/'
EKSTRA = 2
# Kanalvideoer og klipp får til sammen KANAL opptak i døgnet, medregnet omtak. De åtte andre er til artikkelfilmene. Eieren har bestemt det.
KANAL = 2
def kanalbruk(lager, kvote, pluss=0):
    d = L.les_json(lager, 'film/storfilm/kanalbruk.json', {}); n = (d.get('antall', 0) if d.get('dag') == kvote._dag() else 0) + pluss
    if pluss: L.skriv_json(lager, 'film/storfilm/kanalbruk.json', {'dag': kvote._dag(), 'antall': n})
    return n
def omtak(lager, kvote, pluss=0):
    d = L.les_json(lager, 'film/storfilm/omtak.json', {}); n = (d.get('antall', 0) if d.get('dag') == kvote._dag() else 0) + pluss
    if pluss: L.skriv_json(lager, 'film/storfilm/omtak.json', {'dag': kvote._dag(), 'antall': n})
    return n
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
    if m.get('kanal') and kanalbruk(lager, kvote) >= KANAL: feil.append(f'{film}: kanalene har brukt sine {KANAL} opptak i dag. Resten er til artikkelfilmene. Kjør jobben på nytt etter 08 UTC'); continue
    if G[film] and not m.get('kanal') and omtak(lager, kvote) >= EKSTRA: feil.append(f'{film}: dagens {EKSTRA} omtak er brukt, så resten av kvoten er til nye filmer. Kjør jobben på nytt etter 08 UTC'); continue
    for forsok in range(2):
        if forsok and m.get('kanal'): break  # et omtak ville tatt opptaket til neste klipp
        if forsok and omtak(lager, kvote) >= EKSTRA: print('  dagens omtak er brukt', flush=True); break
        if m.get('kanal'): kanalbruk(lager, kvote, 1)  # telles før kallet, så et feilet forsøk også teller
        try: pcm = les_inn(rs)
        except L.KvoteBrukt:
            kvote.noter(L.KVOTE)
            if best: break
            sys.exit('Dagens opptak er brukt opp. Kvoten nullstilles ved midnatt i California (08 UTC om vinteren). Kjør jobben på nytt da.')
        except L.UtenLyd as e: kvote.noter(kvote.brukt() + 1); m.get('kanal') or omtak(lager, kvote, 1); feil.append(f'{film}: {e}') if not best else None; break
        kvote.noter(kvote.brukt() + 1)
        if (forsok or G[film]) and not m.get('kanal'): omtak(lager, kvote, 1)
        data, mp3 = L.lag_film(f'storfilm/{film}', m, pcm); styrke, nr = skifte(mp3, data['replikker']); data['skifte'] = styrke; data['opptak'] = m.get('opptak', 1)
        print(f'  stemmeskifte {styrke} ved replikk {nr} (grense {stemmesjekk.GRENSE})', flush=True)
        if not best or styrke < best[0]['skifte']: best = (data, mp3)
        if styrke <= stemmesjekk.GRENSE or kvote.brukt() >= L.KVOTE: break
    if not best: continue
    data, mp3 = best
    if data['skifte'] > stemmesjekk.GRENSE and m.get('kanal'): print('  Stemmen bytter klang underveis. Kanaler har ikke omtak, så opptaket brukes. Skriv det i rapporten.')
    elif data['skifte'] > stemmesjekk.GRENSE: feil.append(f"{film}: stemmen bytter klang underveis ({data['skifte']}). Opptaket er lagret, men øk \"opptak\" i manus.json og prøv igjen")
    for ut, r in zip(data['replikker'], (r for s in m['scener'] for r in s['replikker'])): ut['si'] = r['si']
    lager.skriv(f"film/storfilm/{data['lyd']}", mp3, 'audio/mpeg'); L.skriv_json(lager, f'film/storfilm/{film}.json', data); print('  ferdig:', round(data['varighet']), 's', flush=True)
if feil: sys.exit('Feil med stemmen: ' + '; '.join(feil))
